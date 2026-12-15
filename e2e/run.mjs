#!/usr/bin/env node
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { ROOT, loadConfig } from '../src/lib/config.mjs';
import { stageMcpb } from '../src/pack.mjs';
import { diagnose, diagnoseCall, probe } from './lib/diagnose.mjs';
import { basic, connect } from './lib/mcp.mjs';
import { connections } from './lib/packages.mjs';
import { runScenario, verifyOnly } from './lib/scenario.mjs';
import { ASSISTANT, LOW_USER, STORE_URL, resetToZero, seed, steps } from './lib/store.mjs';

const argv = process.argv.slice( 2 );
const modeArg = argv.find( ( arg ) => arg.startsWith( '--mode=' ) )?.slice( 7 );
const modes = modeArg ? [ modeArg ] : [ 'self-hosted', 'hosted' ];
const requireHosted = argv.includes( '--require-hosted' );
const config = loadConfig();
const results = [];

function record( mode, name, status, detail = '' ) {
	results.push( { mode, name, status, detail } );
	console.log( `${ status.padEnd( 7 ) } [${ mode }] ${ name }${ detail ? `\n          ${ String( detail ).replace( /\n/g, '\n          ' ) }` : '' }` );
}

async function check( mode, name, fn ) {
	try {
		const detail = await fn();
		record( mode, name, 'PASS', detail ?? '' );
		return true;
	} catch ( error ) {
		record( mode, name, 'FAIL', error.message );
		return false;
	}
}

async function expectStep( mode, name, url, headers, wanted ) {
	return check( mode, name, async () => {
		const result = await probe( url, headers );
		const step = diagnose( mode, result );
		if ( ! [].concat( wanted ).includes( step ) ) {
			throw new Error( `Expected the failing step to be "${ wanted }", got "${ step }" (HTTP ${ result.status } ${ result.code })` );
		}
		return `HTTP ${ result.status }${ result.code ? ` ${ result.code }` : '' } -> ${ step }`;
	} );
}

async function scenario( mode, connection ) {
	return check( mode, `${ connection.label } [${ connection.covers.join( ', ' ) }]`, async () => {
		const client = await connect( connection.server );
		try {
			const report = await runScenario( client, mode );
			const dry = typeof report.dryRun === 'string' ? report.dryRun : `prepared ${ report.dryRun.operation } for product ${ report.dryRun.product }, not sent`;
			return `store: ${ report.storeName ?? '(name not readable by this user; address used)' }; products: ${ report.productCount }; listed ${ report.listedProducts }; order ${ report.order.id } is ${ report.order.status }; dry run: ${ dry }`;
		} finally {
			await client.close().catch( () => {} );
		}
	} );
}

async function selfHosted() {
	const mode = 'self-hosted';
	const url = `${ STORE_URL }${ config.modes[ mode ].server.endpointPath }`;

	console.log( '\n== Self-hosted: onboarding a fresh merchant from zero ==' );
	resetToZero();
	seed();
	await expectStep( mode, 'Step 2 not done (Plain permalinks): diagnosis points at permalinks', url, {}, 'permalinks' );
	steps.permalinks();
	await expectStep( mode, 'Step 3 not done (no MCP Adapter): diagnosis points at the plugin', url, {}, 'adapter-plugin' );
	steps.adapter();
	await expectStep( mode, 'Steps 4-6 not done (no credentials): diagnosis points at credentials', url, {}, 'credentials' );
	steps.user();
	const password = steps.applicationPassword();
	await expectStep( mode, 'Wrong application password: diagnosis points at credentials', url, { Authorization: basic( ASSISTANT, 'wrong wrong wrong wrong' ) }, 'credentials' );
	steps.user( 'subscriber', LOW_USER );
	const lowPassword = steps.applicationPassword( LOW_USER );
	await check( mode, 'User with too low a role: the connection opens, the verify call is refused, diagnosis points at the role', async () => {
		const client = await connect( { url, headers: { Authorization: basic( LOW_USER, lowPassword ) } } );
		try {
			const { ok, text } = await verifyOnly( client, mode );
			const step = ok ? 'connected' : diagnoseCall( text );
			if ( step !== 'role' ) {
				throw new Error( `Expected the failing step to be "role", got "${ step }" (${ text.slice( 0, 200 ) })` );
			}
			return `"${ text.slice( 0, 80 ) }" -> role`;
		} finally {
			await client.close().catch( () => {} );
		}
	} );
	await expectStep( mode, 'All steps done: connected', url, { Authorization: basic( ASSISTANT, password ) }, 'connected' );

	console.log( '\n== Self-hosted: verify, list products, read an order, dry-run a write, per package ==' );
	let mcpbStage = null;
	await check( mode, 'Stage the Claude Desktop bundle with its bridge installed', () => {
		mcpbStage = stageMcpb( config );
		return path.relative( ROOT, mcpbStage );
	} );
	const secrets = { store_url: url, username: ASSISTANT, app_password: password };
	for ( const connection of connections( config, mode, secrets, { mcpbStage } ) ) {
		await scenario( mode, connection );
	}
}

async function hosted() {
	const mode = 'hosted';
	const server = config.modes.hosted.server;
	const example = new URL( server.urlExample );
	const pattern = new RegExp( server.urlPattern );

	console.log( '\n== Hosted: what can be checked without a store ==' );
	await check( mode, 'Sign-in can be discovered (protected resource metadata, dynamic registration, PKCE)', async () => {
		const prm = await ( await fetch( `${ example.origin }/.well-known/oauth-protected-resource${ example.pathname }` ) ).json();
		const issuer = prm.authorization_servers?.[ 0 ];
		if ( ! issuer ) {
			throw new Error( 'No authorization server in the protected resource metadata' );
		}
		const as = await ( await fetch( `${ issuer.replace( /\/$/, '' ) }/.well-known/oauth-authorization-server` ) ).json();
		if ( ! as.registration_endpoint || ! ( as.code_challenge_methods_supported ?? [] ).includes( 'S256' ) ) {
			throw new Error( 'The authorization server lacks dynamic registration or S256' );
		}
		return `authorization server ${ issuer }`;
	} );
	// A reserved `.invalid` name can never be a store, so WordPress.com must refuse it as an unknown site.
	const unknown = server.urlExample.replace( example.pathname.split( '/' )[ 4 ], 'no-such-store.invalid' );
	await expectStep( mode, 'An address WordPress.com does not know: diagnosis points at the URL', unknown, {}, 'not-a-connected-store' );
	await check( mode, 'Every hosted package takes a URL of the documented shape', () => {
		const sample = connections( config, mode, { mcp_url: server.urlExample, token: 'x' } );
		for ( const connection of sample ) {
			if ( connection.fixed ) {
				if ( connection.server.url !== config.modes.hosted.fixed?.url ) {
					throw new Error( `${ connection.label } resolves to ${ connection.server.url }` );
				}
				continue;
			}
			if ( ! pattern.test( connection.server.url ) ) {
				throw new Error( `${ connection.label } resolves to ${ connection.server.url }` );
			}
			if ( connection.template && connection.template !== server.urlTemplate ) {
				throw new Error( `${ connection.label } uses template ${ connection.template }` );
			}
		}
		return `${ sample.length } connections`;
	} );

	const fixed = config.modes.hosted.fixed?.url;
	if ( fixed ) {
		console.log( '\n== Hosted, fixed address: what can be checked without signing in ==' );
		await check( mode, 'Fixed address, not signed in: the server answers 401 and says where to sign in', async () => {
			const result = await probe( fixed );
			if ( diagnose( mode, result ) !== 'sign-in' || ! /resource_metadata=/.test( result.challenge ) ) {
				throw new Error( `HTTP ${ result.status } ${ result.code }, challenge: ${ result.challenge || 'none' }` );
			}
			return `HTTP 401 ${ result.code }, WWW-Authenticate points at the protected resource metadata`;
		} );
		await expectStep( mode, 'Fixed address, a token that is not valid: diagnosis points at sign-in', fixed, { Authorization: 'Bearer not-a-token' }, 'sign-in' );
		record( mode, 'Fixed address, signed in: list stores, list products, read an order, dry-run a write', 'NOT RUN', 'This suite has no signed-in scenario for the fixed address yet. See e2e/README.md.' );
	}

	console.log( '\n== Hosted: onboarding and store checks against a staging store ==' );
	const url = process.env.E2E_HOSTED_MCP_URL;
	const token = process.env.E2E_HOSTED_TOKEN;
	if ( ! url ) {
		record( mode, 'Onboarding, list products, read an order, dry-run a write', requireHosted ? 'FAIL' : 'NOT RUN', 'Set E2E_HOSTED_MCP_URL (the store connection URL of a WordPress.com-connected staging store) and E2E_HOSTED_TOKEN (an OAuth access token for it). See e2e/README.md.' );
		return;
	}
	if ( ! pattern.test( url ) ) {
		record( mode, 'E2E_HOSTED_MCP_URL has the documented shape', 'FAIL', 'The value does not match the documented store connection URL. It is not printed here because it is a secret in CI.' );
		return;
	}
	// Signed out: the store must send the client to sign in. This needs the URL only.
	await check( mode, 'Not signed in: the store answers 401 and says where to sign in', async () => {
		const result = await probe( url );
		if ( diagnose( mode, result ) !== 'sign-in' || ! /resource_metadata=/.test( result.challenge ) ) {
			throw new Error( `HTTP ${ result.status } ${ result.code }, challenge: ${ result.challenge || 'none' }` );
		}
		return `HTTP 401 ${ result.code }, WWW-Authenticate points at the protected resource metadata`;
	} );
	await expectStep( mode, 'A token that is not valid: diagnosis points at sign-in', url, { Authorization: 'Bearer not-a-token' }, 'sign-in' );
	if ( ! token ) {
		record( mode, 'Signed in: verify, list products, read an order, dry-run a write', requireHosted ? 'FAIL' : 'NOT RUN', 'Set E2E_HOSTED_TOKEN to an OAuth access token for the staging store (approve the WordPress.com screen once with any MCP client). See e2e/README.md.' );
		return;
	}
	await expectStep( mode, 'Signed in: connected', url, { Authorization: `Bearer ${ token }` }, 'connected' );
	for ( const connection of connections( config, mode, { mcp_url: url, token } ).filter( ( entry ) => ! entry.fixed ) ) {
		await scenario( mode, connection );
	}
}

for ( const mode of modes ) {
	if ( mode === 'self-hosted' ) {
		await selfHosted();
	} else if ( mode === 'hosted' ) {
		await hosted();
	} else {
		console.error( `Unknown mode ${ mode }` );
		process.exit( 2 );
	}
}

const tally = ( status ) => results.filter( ( result ) => result.status === status ).length;
const out = path.join( ROOT, 'e2e', '.results' );
mkdirSync( out, { recursive: true } );
writeFileSync( path.join( out, 'results.json' ), JSON.stringify( { date: new Date().toISOString(), results }, null, 2 ) );
console.log( `\n${ tally( 'PASS' ) } passed, ${ tally( 'FAIL' ) } failed, ${ tally( 'WARN' ) } warnings, ${ tally( 'NOT RUN' ) } not run. Details: e2e/.results/results.json` );
process.exit( tally( 'FAIL' ) ? 1 : 0 );
