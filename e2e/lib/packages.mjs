import { readFileSync } from 'node:fs';
import path from 'node:path';
import { ROOT, pluginName, proxyLauncher } from '../../src/lib/config.mjs';
import { basic } from './mcp.mjs';

const readJson = ( rel ) => JSON.parse( readFileSync( path.join( ROOT, rel ), 'utf8' ) );

/**
 * Fill a package's placeholders the way the platform would after the merchant fills in its form.
 * Each platform writes placeholders its own way; a value is accepted under any of them.
 */
function fill( node, values ) {
	if ( typeof node === 'string' ) {
		return node.replace( /\$\{(?:user_config\.)?([\w]+)\}/g, ( match, key ) => ( key in values ? values[ key ] : match ) );
	}
	if ( Array.isArray( node ) ) {
		return node.map( ( item ) => fill( item, values ) );
	}
	if ( node && typeof node === 'object' ) {
		return Object.fromEntries( Object.entries( node ).map( ( [ key, value ] ) => [ key, fill( value, values ) ] ) );
	}
	return node;
}

const normalize = ( { serverUrl, httpUrl, variables, type, ...server } ) => ( { ...server, ...( serverUrl || httpUrl ? { url: serverUrl ?? httpUrl } : {} ) } );

/**
 * Every way a generated package (or its connect guide) reaches a store in one mode,
 * with real values in place of placeholders.
 *
 * @param {object} config  Manifest.
 * @param {string} mode    'hosted' or 'self-hosted'.
 * @param {object} secrets Values the merchant would type: per field key, plus `token` for hosted.
 * @param {object} options `mcpbStage`: folder of the staged Claude Desktop bundle, if built.
 * @return {{label: string, covers: string[], server: object}[]} Connections.
 */
export function connections( config, mode, secrets, options = {} ) {
	const name = pluginName( config, mode );
	const fields = config.modes[ mode ].fields;
	const values = {};
	for ( const field of fields ) {
		values[ field.key ] = secrets[ field.key ];
		values[ field.env ] = secrets[ field.key ];
	}
	const first = ( servers ) => normalize( fill( Object.values( servers )[ 0 ], values ) );
	const out = [
		{ label: `platforms/claude/${ name }/.mcp.json`, covers: [ 'claude' ], server: first( readJson( `platforms/claude/${ name }/.mcp.json` ).mcpServers ) },
		{ label: `platforms/cursor/${ name }/mcp.json`, covers: [ 'cursor' ], server: first( readJson( `platforms/cursor/${ name }/mcp.json` ).mcpServers ) },
		{ label: `platforms/gemini-cli/${ name }/gemini-extension.json`, covers: [ 'gemini-cli' ], server: first( readJson( `platforms/gemini-cli/${ name }/gemini-extension.json` ).mcpServers ) },
		{ label: `platforms/antigravity/${ name }/mcp_config.json`, covers: [ 'antigravity' ], server: first( readJson( `platforms/antigravity/${ name }/mcp_config.json` ).mcpServers ) },
	];

	if ( mode === 'self-hosted' ) {
		const launcher = proxyLauncher( config );
		const env = Object.fromEntries( fields.map( ( field ) => [ field.env, secrets[ field.key ] ] ) );
		out.push( {
			label: `${ launcher.command } ${ launcher.args.join( ' ' ) } (the command the connect guides give)`,
			covers: [ 'grok-build', 'openai', 'agent-plugins', 'copilot', 'vscode', 'kiro', 'muse-code', 'skills-cli' ],
			server: { command: launcher.command, args: launcher.args, env: { ...env, OAUTH_ENABLED: 'false' } },
		} );
		out.push( {
			label: 'Store connection URL with an Authorization header (custom connector)',
			covers: [ 'custom-connector', 'mcp-registry', 'claude', 'duet', 'copilot' ],
			server: { url: secrets.store_url, headers: { Authorization: basic( secrets.username, secrets.app_password ) } },
		} );
		if ( options.mcpbStage ) {
			const manifest = readJson( `platforms/claude-desktop/${ name }/manifest.json` );
			const server = fill( manifest.server.mcp_config, values );
			out.push( {
				label: `platforms/claude-desktop/${ name }/manifest.json (staged bundle)`,
				covers: [ 'claude-desktop' ],
				server: { ...server, args: server.args.map( ( arg ) => arg.replace( '${__dirname}', options.mcpbStage ) ) },
			} );
		}
	} else {
		// A platform holds the OAuth token after sign-in and sends it as a bearer header; the run does the same.
		const headers = { Authorization: `Bearer ${ secrets.token }` };
		for ( const connection of out ) {
			connection.server = { ...connection.server, headers };
		}
		const openai = Object.values( readJson( `platforms/openai/${ config.app.name }/mcp.json` ).mcpServers )[ 0 ];
		const template = openai.extensions[ 'com.openai' ].urlTemplates?.[ 0 ];
		out.push(
			template
				? {
						label: `platforms/openai/${ config.app.name }/mcp.json (per-store URL template)`,
						covers: [ 'openai', 'dots' ],
						template,
						server: { url: secrets.mcp_url, headers },
				  }
				: {
						// One address for every store. Its tools differ from the per-store server's, and a per-store token is not valid on it.
						label: `platforms/openai/${ config.app.name }/mcp.json (fixed address)`,
						covers: [ 'openai', 'dots' ],
						fixed: true,
						server: { url: openai.url },
				  }
		);
		out.push( {
			label: 'Store connection URL added by hand (connect guides)',
			covers: [ 'grok-build', 'agent-plugins', 'copilot', 'vscode', 'kiro', 'muse-code', 'skills-cli', 'custom-connector', 'duet', 'mcp-registry' ],
			server: { url: secrets.mcp_url, headers },
		} );
	}
	return out;
}
