import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { call } from './mcp.mjs';

/**
 * How to run a store operation on each kind of server (see src/shared/references/store-tools.md).
 */
const dialects = {
	'self-hosted': {
		async operations( client ) {
			const { data } = await call( client, 'mcp-adapter-discover-abilities' );
			return ( data.abilities ?? [] ).map( ( ability ) => ability.name );
		},
		async schema( client, name ) {
			const { ok, data, text } = await call( client, 'mcp-adapter-get-ability-info', { ability_name: name } );
			if ( ! ok ) {
				throw new Error( `No schema for ${ name }: ${ text }` );
			}
			return data.input_schema;
		},
		run: ( client, name, parameters ) => call( client, 'mcp-adapter-execute-ability', { ability_name: name, parameters } ),
	},
	hosted: {
		async operations( client, { site } = {} ) {
			const args = site ? { query: '', wpcom_site: site } : { query: '' };
			const { ok, data, text } = await call( client, 'search', args );
			if ( ! ok ) {
				throw new Error( `Hosted search failed: ${ text }` );
			}
			const found = new Set();
			const walk = ( node ) => {
				if ( typeof node === 'string' ) {
					for ( const match of node.matchAll( /remote:[a-z0-9_-]+\/[a-z0-9_-]+/g ) ) {
						found.add( match[ 0 ] );
					}
				} else if ( Array.isArray( node ) ) {
					node.forEach( walk );
				} else if ( node && typeof node === 'object' ) {
					if ( typeof node.name === 'string' && node.name.startsWith( 'remote:' ) ) {
						found.add( node.name );
					}
					Object.values( node ).forEach( walk );
				}
			};
			walk( data );
			walk( text );
			return [ ...found ];
		},
		async schema( client, name, { site } = {} ) {
			const args = site ? { names: [ name ], wpcom_site: site } : { names: [ name ] };
			const { ok, data, text } = await call( client, 'describe', args );
			if ( ! ok ) {
				throw new Error( `No schema for ${ name }: ${ text }` );
			}
			const list = Array.isArray( data ) ? data : data?.abilities ?? data?.tools ?? data?.results ?? [ data ];
			const entry = list.find( ( item ) => item?.name === name ) ?? list[ 0 ] ?? {};
			return entry.input_schema ?? entry.inputSchema ?? entry.schema ?? {};
		},
		run: ( client, name, input, { site } = {} ) => call( client, 'execute', site ? { name, input, wpcom_site: site } : { name, input } ),
	},
};

const pick = ( names, patterns ) => {
	for ( const pattern of patterns ) {
		const found = names.find( ( name ) => pattern.test( name ) );
		if ( found ) {
			return found;
		}
	}
	return null;
};

// Send only fields the store's schema lists. A search tool (hosted) takes `limit` and needs a term; a
// list tool takes `per_page`.
const SEARCH_TERM = process.env.E2E_PRODUCT_SEARCH ?? 'a';
const pageOf = ( schema, size ) => {
	const fields = schema?.properties ?? {};
	const args = {};
	if ( fields.per_page ) {
		args.per_page = size;
	} else if ( fields.limit ) {
		args.limit = size;
		if ( fields.search ) {
			args.search = SEARCH_TERM;
		}
	}
	return args;
};

// A search tool only counts what matched the term, so the store total comes from the stock report.
async function countProducts( client, dialect, operations, productsOp, productsSchema, options = {} ) {
	const count = await dialect.run( client, productsOp, pageOf( productsSchema, 1 ), options );
	if ( ! count.ok ) {
		return count;
	}
	const totals = unwrap( count.data );
	let total = totals.total ?? totals.total_pages ?? totals.total_found ?? rows( count.data, 'products' ).length;
	const stockOp = pick( operations, [ /get-stock-health$/ ] );
	if ( ! productsSchema?.properties?.per_page && stockOp ) {
		const stock = await dialect.run( client, stockOp, {}, options );
		total = stock.data?.totals?.products ?? total;
	}
	return { ...count, total };
}

// Self-hosted answers are `{data: {products, total_pages}}`; hosted ones are `{result: {data, total}}`.
const unwrap = ( data ) => data?.result ?? data?.data ?? data ?? {};

const rows = ( data, key ) => {
	const body = unwrap( data );
	if ( Array.isArray( body ) ) {
		return body;
	}
	return [ body[ key ], body.data, body.items, body.results ].find( Array.isArray ) ?? [];
};

/**
 * The read-only checks every connection must pass, plus a write that is prepared but never sent.
 *
 * @param {object} client MCP client.
 * @param {string} mode   'hosted' or 'self-hosted'.
 * @return {Promise<object>} What was observed, for the report.
 */
export async function runScenario( client, mode, options = {} ) {
	const dialect = dialects[ mode ];
	const operations = await dialect.operations( client, options );
	const report = { operations: operations.length };

	// 1. Verify, as the connect-store skill does: product count from a one-row query, then the store name.
	const productsOp = pick( operations, [ /products-query$/, /products-list$/, /search-products$/ ] );
	if ( ! productsOp ) {
		throw new Error( `No product read operation among: ${ operations.join( ', ' ) }` );
	}
	const productsSchema = await dialect.schema( client, productsOp, options );
	const count = await countProducts( client, dialect, operations, productsOp, productsSchema, options );
	if ( ! count.ok ) {
		throw new Error( `Verify failed on ${ productsOp }: ${ count.text }` );
	}
	report.productCount = count.total;
	report.storeName = null;
	for ( const nameOp of [ pick( operations, [ /store-settings-get$/ ] ), pick( operations, [ /get-site-info$/ ] ) ].filter( Boolean ) ) {
		const info = await dialect.run( client, nameOp, {}, options );
		const name = info.data?.data?.name ?? info.data?.name ?? info.data?.data?.store_name;
		if ( info.ok && name ) {
			report.storeName = name;
			break;
		}
	}

	// 2. List products.
	const list = await dialect.run( client, productsOp, pageOf( productsSchema, 5 ), options );
	const products = rows( list.data, 'products' );
	if ( ! list.ok || ! products.length ) {
		throw new Error( `Listing products returned nothing: ${ list.text.slice( 0, 300 ) }` );
	}
	report.listedProducts = products.length;

	// 3. Read an order.
	const ordersOp = pick( operations, [ /orders-query$/, /orders-list$/, /orders?-get$/ ] );
	if ( ! ordersOp ) {
		throw new Error( `No order read operation among: ${ operations.join( ', ' ) }` );
	}
	const orders = await dialect.run( client, ordersOp, pageOf( await dialect.schema( client, ordersOp, options ), 1 ), options );
	const order = rows( orders.data, 'orders' )[ 0 ];
	if ( ! orders.ok || ! order?.id || ! order.status ) {
		throw new Error( `Reading an order failed: ${ orders.text.slice( 0, 300 ) }` );
	}
	report.order = { id: order.id, status: order.status };

	// 4. Dry-run a write: read first, build the change, check it against the live schema, send nothing.
	const writeOp = pick( operations, [ /product-update$/, /products-update$/ ] );
	if ( ! writeOp ) {
		throw new Error( `No product update operation among: ${ operations.join( ', ' ) }` );
	}
	const schema = await dialect.schema( client, writeOp, options );
	const target = products[ 0 ];
	const payload = { id: target.id, name: `${ target.name } (dry run)` };
	const ajv = new Ajv( { strict: false, allErrors: true } );
	addFormats( ajv );
	const validate = ajv.compile( schema );
	if ( ! validate( payload ) ) {
		throw new Error( `The prepared change does not match the store's schema for ${ writeOp }: ${ JSON.stringify( validate.errors ) }` );
	}
	const after = await dialect.run( client, productsOp, pageOf( productsSchema, 5 ), options );
	const unchanged = rows( after.data, 'products' ).find( ( product ) => product.id === target.id );
	if ( unchanged?.name !== target.name ) {
		throw new Error( 'The product changed during a dry run' );
	}
	report.dryRun = { operation: writeOp, product: target.id, before: target.name, proposed: payload.name, sent: false };
	return report;
}

/**
 * Run the verify call only, and say whether the store allowed it.
 *
 * @param {object} client  MCP client.
 * @param {string} mode    'hosted' or 'self-hosted'.
 * @param {object} options Optional `{ site }` for Hosted mode.
 * @return {Promise<{ok: boolean, text: string}>} Outcome of the one-row product query.
 */
export async function verifyOnly( client, mode, options = {} ) {
	const dialect = dialects[ mode ];
	const operations = await dialect.operations( client, options );
	const productsOp = pick( operations, [ /products-query$/, /products-list$/, /search-products$/ ] );
	if ( ! productsOp ) {
		return { ok: false, text: 'no product read operation is offered' };
	}
	const { ok, text } = await dialect.run( client, productsOp, pageOf( await dialect.schema( client, productsOp, options ), 1 ), options );
	return { ok, text };
}
