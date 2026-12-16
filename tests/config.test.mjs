import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import YAML from 'yaml';
import { ROOT, forPlatform, loadConfig, pluginName, proxyLauncher } from '../src/lib/config.mjs';

const source = () => YAML.parse( readFileSync( path.join( ROOT, 'app.config.yaml' ), 'utf8' ) );

function loadEdited( edit ) {
	const config = source();
	edit( config );
	const file = path.join( mkdtempSync( path.join( tmpdir(), 'agent-apps-' ) ), 'app.config.yaml' );
	writeFileSync( file, YAML.stringify( config ) );
	return loadConfig( file );
}

test( 'the manifest loads and names both plugin variants', () => {
	const config = loadConfig();
	assert.equal( pluginName( config, 'hosted' ), 'woocommerce' );
	assert.equal( pluginName( config, 'self-hosted' ), 'woocommerce-self-hosted' );
} );

test( 'the stdio bridge is always pinned to an exact version', () => {
	const launcher = proxyLauncher( loadConfig() );
	assert.match( launcher.spec, /^@automattic\/mcp-wordpress-remote@\d+\.\d+\.\d+$/ );
	assert.throws( () => loadEdited( ( config ) => ( config.modes[ 'self-hosted' ].server.proxy.version = 'latest' ) ), /pinned to an exact version/ );
} );

test( 'a blocked platform must say what is missing', () => {
	assert.throws( () => loadEdited( ( config ) => ( config.platforms.instinct.blockers = [] ) ), /must say what is missing/ );
} );

test( 'a platform without an official source link is rejected', () => {
	assert.throws( () => loadEdited( ( config ) => ( config.platforms.claude.sources = [] ) ), /at least one official link/ );
} );

test( 'listing copy over a directory limit is rejected', () => {
	assert.throws( () => loadEdited( ( config ) => ( config.app.shortDescription = 'x'.repeat( 31 ) ) ), /30 characters/ );
	assert.throws( () => loadEdited( ( config ) => ( config.app.registryDescription = 'x'.repeat( 101 ) ) ), /100 characters/ );
} );

test( 'every target the goal names is listed with a status and both modes', () => {
	const { platforms } = loadConfig();
	for ( const id of [ 'cursor', 'duet', 'dots', 'muse', 'instinct', 'claude', 'openai', 'gemini-cli', 'copilot' ] ) {
		assert.ok( platforms[ id ], `${ id } is missing` );
		assert.ok( platforms[ id ].modes.hosted && platforms[ id ].modes[ 'self-hosted' ] );
	}
} );

test( 'listing copy is held to the wording the stores accept', () => {
	assert.throws( () => loadEdited( ( config ) => ( config.app.tagline = 'The official WooCommerce app.' ) ), /app\.tagline must not contain "official"/ );
	assert.throws( () => loadEdited( ( config ) => ( config.app.description = 'A WooCommerce MCP server.' ) ), /"MCP"/ );
	assert.throws( () => loadEdited( ( config ) => ( config.app.longDescription = 'Run your store from ChatGPT.' ) ), /name of an assistant/ );
	assert.throws( () => loadEdited( ( config ) => ( config.app.shortDescription = 'The best store manager' ) ), /superlative/ );
	assert.throws( () => loadEdited( ( config ) => ( config.app.starterPrompts[ 0 ] = 'x'.repeat( 129 ) ) ), /starterPrompts\[0\] must be 128 characters/ );
	assert.throws( () => loadEdited( ( config ) => ( config.app.displayName = 'x'.repeat( 31 ) ) ), /displayName must be 30 characters/ );
} );

test( 'forPlatform swaps in the fixed Hosted address only for the platforms listed, and its copy is held to the same rules', () => {
	const config = loadConfig();
	assert.equal( forPlatform( config, 'claude' ), config );
	const openai = forPlatform( config, 'openai' );
	assert.equal( openai.modes.hosted.server.url, config.modes.hosted.fixed.url );
	assert.equal( openai.modes.hosted.server.urlTemplate, undefined );
	assert.equal( forPlatform( openai, 'openai' ), openai );
	assert.equal( config.modes.hosted.server.url, undefined, 'the manifest itself is not changed' );
	assert.throws( () => loadEdited( ( edited ) => ( edited.modes.hosted.fixed.limited.merchant = 'The best connection.' ) ), /modes\.hosted\.fixed\.limited\.merchant must not contain/ );
	assert.throws( () => loadEdited( ( edited ) => ( edited.modes.hosted.fixed.limited.shortDescription = 'x'.repeat( 31 ) ) ), /fixed\.limited\.shortDescription must be 30/ );
	assert.throws( () => loadEdited( ( edited ) => ( edited.modes.hosted.fixed.platforms = [ 'openai' ] ) ), /must list dots/ );
} );
