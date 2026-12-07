import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

/**
 * Open an MCP session from a server entry shaped like the ones the packages ship:
 * `{command, args, env}` for a local server or `{url, headers}` for a remote one.
 *
 * @param {object} server Server entry with real values in place of placeholders.
 * @return {Promise<Client>} Connected client.
 */
export async function connect( server, attempts = 4 ) {
	try {
		return await open( server );
	} catch ( error ) {
		// A store that was just reconfigured can drop the first connection.
		if ( attempts > 1 && server.url && /fetch failed|socket|ECONNRESET/i.test( `${ error.message } ${ error.cause?.code ?? '' }` ) ) {
			await new Promise( ( resolve ) => setTimeout( resolve, 2000 ) );
			return connect( server, attempts - 1 );
		}
		throw error;
	}
}

async function open( server ) {
	const client = new Client( { name: 'woocommerce-agent-apps-e2e', version: '0.0.0' } );
	const transport = server.command
		? new StdioClientTransport( {
				command: server.command,
				args: server.args ?? [],
				env: { PATH: process.env.PATH, HOME: process.env.HOME, ...server.env },
				stderr: 'pipe',
		  } )
		: new StreamableHTTPClientTransport( new URL( server.url ), { requestInit: { headers: server.headers ?? {} } } );
	await client.connect( transport );
	return client;
}

/**
 * Call a tool and return its parsed result. Tool errors are returned, not thrown.
 *
 * @param {Client} client Connected client.
 * @param {string} name   Tool name.
 * @param {object} args   Arguments.
 * @return {Promise<{ok: boolean, data: any, text: string}>} Result.
 */
export async function call( client, name, args = {} ) {
	const result = await client.callTool( { name, arguments: args } );
	const text = ( result.content ?? [] ).filter( ( part ) => part.type === 'text' ).map( ( part ) => part.text ).join( '\n' );
	let data = result.structuredContent;
	if ( data === undefined ) {
		try {
			data = JSON.parse( text );
		} catch {
			data = text;
		}
	}
	return { ok: ! result.isError && data?.success !== false, data, text };
}

export const basic = ( username, password ) => `Basic ${ Buffer.from( `${ username }:${ password }` ).toString( 'base64' ) }`;
