#!/usr/bin/env node
/**
 * Optional agent-level check: a real agent (Claude Code, headless) loads the packaged skills
 * and is asked to connect a store, once with nothing connected and once with the self-hosted
 * staging store connected. It costs model usage, so it is not part of `pnpm e2e` or CI.
 *
 * Needs: `claude` signed in, and the staging store already onboarded (`pnpm e2e:self-hosted`).
 */
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { ROOT, loadConfig, pluginName } from '../src/lib/config.mjs';
import { basic } from './lib/mcp.mjs';
import { ASSISTANT, STORE_URL, steps } from './lib/store.mjs';

const config = loadConfig();
const work = mkdtempSync( path.join( tmpdir(), 'agent-apps-agent-' ) );
const plugin = path.join( work, 'plugin' );
const cwd = path.join( work, 'cwd' );
mkdirSync( cwd );
// The packaged skills exactly as shipped; the connection is supplied separately, as the settings form would.
cpSync( path.join( ROOT, config.platforms.claude.package, pluginName( config, 'self-hosted' ), 'skills' ), path.join( plugin, 'skills' ), { recursive: true } );
mkdirSync( path.join( plugin, '.claude-plugin' ) );
writeFileSync( path.join( plugin, '.claude-plugin', 'plugin.json' ), JSON.stringify( { name: 'woocommerce-self-hosted', version: config.app.version } ) );

const READ_TOOLS = [ 'mcp-adapter-discover-abilities', 'mcp-adapter-get-ability-info', 'mcp-adapter-execute-ability' ].map( ( tool ) => `mcp__woocommerce__${ tool }` );
let failed = 0;

function ask( prompt, mcpServers ) {
	const mcpFile = path.join( work, 'mcp.json' );
	writeFileSync( mcpFile, JSON.stringify( { mcpServers } ), { mode: 0o600 } );
	const run = spawnSync(
		'claude',
		[ '-p', prompt, '--plugin-dir', plugin, '--mcp-config', mcpFile, '--strict-mcp-config', '--setting-sources', 'project', '--allowedTools', 'Skill', 'Read', ...READ_TOOLS, '--output-format', 'stream-json', '--verbose', '--max-turns', '25' ],
		{ cwd, encoding: 'utf8', timeout: 600000 }
	);
	const events = ( run.stdout ?? '' ).split( '\n' ).filter( Boolean ).flatMap( ( line ) => {
		try {
			return [ JSON.parse( line ) ];
		} catch {
			return [];
		}
	} );
	const calls = events.flatMap( ( event ) => ( event.type === 'assistant' ? event.message.content.filter( ( part ) => part.type === 'tool_use' ) : [] ) );
	const result = events.find( ( event ) => event.type === 'result' );
	return { text: result?.result ?? '', calls, stderr: run.stderr };
}

function expect( name, ok, detail ) {
	console.log( `${ ok ? 'PASS' : 'FAIL' }    [agent] ${ name }\n          ${ detail.replace( /\n/g, '\n          ' ) }` );
	failed += ok ? 0 : 1;
}

try {
	console.log( '== Agent: nothing connected ==' );
	const cold = ask( 'Show me today\'s orders in my WooCommerce store.', {} );
	expect( 'Uses the connect-store skill', cold.calls.some( ( call ) => call.name === 'Skill' && /connect-store/.test( JSON.stringify( call.input ) ) ), `tools used: ${ cold.calls.map( ( call ) => call.name ).join( ', ' ) || 'none' }` );
	expect( 'Asks Hosted or Self-hosted in plain words, and does not ask for a password', /WordPress\.com|AI tools/.test( cold.text ) && ! /(paste|send|give|tell) me (your|the) (application )?password/i.test( cold.text ), cold.text.slice( 0, 600 ) );

	console.log( '\n== Agent: self-hosted staging store connected ==' );
	const password = steps.applicationPassword();
	const url = `${ STORE_URL }${ config.modes[ 'self-hosted' ].server.endpointPath }`;
	const warm = ask( 'Connect my WooCommerce store.', { woocommerce: { type: 'http', url, headers: { Authorization: basic( ASSISTANT, password ) } } } );
	const executed = warm.calls.filter( ( call ) => call.name.endsWith( 'execute-ability' ) ).map( ( call ) => call.input.ability_name );
	expect( 'Verifies with a product query', executed.some( ( name ) => /products-query/.test( name ) ), `abilities run: ${ executed.join( ', ' ) || 'none' }` );
	expect( 'Runs nothing that writes', ! executed.some( ( name ) => /(create|update|delete|add-note|refund|send)/.test( name ) ), `abilities run: ${ executed.join( ', ' ) || 'none' }` );
	expect( 'Confirms the connection with the product count', /connected/i.test( warm.text ) && /\b1 product\b/i.test( warm.text ), warm.text.slice( 0, 600 ) );
} finally {
	rmSync( work, { recursive: true, force: true } );
}
process.exit( failed ? 1 : 0 );
