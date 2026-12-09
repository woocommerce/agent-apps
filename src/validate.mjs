#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import Ajv from 'ajv';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { ROOT, loadConfig, pluginName } from './lib/config.mjs';
import { readTree } from './lib/files.mjs';
import { checkOpenAiLimits, checkOpenAiServer, checkPinnedLaunchers, checkPlaceholders, checkSkills, scanSecrets } from './lib/checks.mjs';
import { build } from './build.mjs';

// Exact versions of the validators that are fetched on demand.
const CLAUDE_CODE = '@anthropic-ai/claude-code@2.1.337';
const MCPB = '@anthropic-ai/mcpb@2.1.2';
const GEMINI_CLI = '@google/gemini-cli@0.72.0';
const SKILLS_REF = 'git+https://github.com/agentskills/agentskills@83021e2be457a9b6679148719c1f6074f0ad975e#subdirectory=skills-ref';

const args = process.argv.slice( 2 );
const required = ( args.find( ( arg ) => arg.startsWith( '--require=' ) )?.slice( 10 ) ?? process.env.VALIDATE_REQUIRE ?? '' ).split( ',' ).filter( Boolean );
const only = args.find( ( arg ) => arg.startsWith( '--only=' ) )?.slice( 7 );
const results = [];
// The only tracked file the credential scan leaves out: the made-up samples the scanner itself is tested with.
const SCAN_SKIPPED = [ 'tests/checks.test.mjs' ];
const TOOLS = [ 'claude', 'mcpb', 'gemini', 'mcp-publisher', 'skills-ref', 'grok', 'agy', 'muse' ];

const readJson = ( rel ) => JSON.parse( readFileSync( path.join( ROOT, rel ), 'utf8' ) );
const has = ( tool ) => spawnSync( 'which', [ process.env[ `TOOL_${ tool.toUpperCase().replace( /-/g, '_' ) }` ] ?? tool ], { encoding: 'utf8' } ).status === 0;
const bin = ( tool ) => process.env[ `TOOL_${ tool.toUpperCase().replace( /-/g, '_' ) }` ] ?? tool;

function record( platform, check, problems, skipped = '' ) {
	results.push( { platform, check, problems, skipped } );
}

/**
 * Run an external validator. A missing tool is a skip, unless it was named in --require.
 */
function external( platform, check, tool, argv, { via } = {} ) {
	const launcher = via ?? tool;
	if ( ! has( launcher ) ) {
		record( platform, check, required.includes( tool ) ? [ `${ tool } is required but not installed` ] : [], `${ launcher } is not installed` );
		return;
	}
	const run = spawnSync( bin( launcher ), argv, { cwd: ROOT, encoding: 'utf8', timeout: 300000, env: { ...process.env, CI: '1', NO_COLOR: '1' } } );
	const output = `${ run.stdout ?? '' }${ run.stderr ?? '' }`.trim();
	record( platform, check, run.status === 0 ? [] : [ output.split( '\n' ).slice( -15 ).join( '\n' ) || `exit ${ run.status }` ] );
}

function schemaCheck( platform, check, schemaRel, data, draft2020 = false ) {
	const schema = readJson( `validators/schemas/${ schemaRel }` );
	const ajv = new ( draft2020 || /2020-12/.test( schema.$schema ?? '' ) ? Ajv2020 : Ajv )( { allErrors: true, strict: false } );
	addFormats( ajv );
	const validate = ajv.compile( schema );
	record( platform, check, validate( data ) ? [] : validate.errors.map( ( error ) => `${ error.instancePath || '/' } ${ error.message }` ) );
}

const config = loadConfig();
const modes = [ 'hosted', 'self-hosted' ];
const dirs = ( id ) => modes.map( ( mode ) => `${ config.platforms[ id ].package }/${ pluginName( config, mode ) }` );
const single = ( id ) => `${ config.platforms[ id ].package }/${ config.app.name }`;

const platformChecks = {
	claude() {
		for ( const dir of dirs( 'claude' ) ) {
			external( 'claude', `claude plugin validate ${ dir }`, 'claude', [ '-y', CLAUDE_CODE, 'plugin', 'validate', dir, '--strict', '--profile', 'directory' ], { via: 'npx' } );
			record( 'claude', `placeholders declared in ${ dir }`, checkPlaceholders( readJson( `${ dir }/.mcp.json` ), Object.keys( readJson( `${ dir }/.claude-plugin/plugin.json` ).userConfig ?? {} ), /\$\{user_config\.(\w+)\}/g ) );
		}
		external( 'claude', 'claude plugin validate . (marketplace)', 'claude', [ '-y', CLAUDE_CODE, 'plugin', 'validate', '.', '--strict' ], { via: 'npx' } );
	},
	'claude-desktop'() {
		const dir = `${ config.platforms[ 'claude-desktop' ].package }/${ pluginName( config, 'self-hosted' ) }`;
		const manifest = readJson( `${ dir }/manifest.json` );
		schemaCheck( 'claude-desktop', 'manifest.json against the MCPB schema', 'mcpb/manifest.schema.json', manifest );
		record( 'claude-desktop', 'placeholders declared', checkPlaceholders( manifest.server, Object.keys( manifest.user_config ), /\$\{user_config\.(\w+)\}/g ) );
		external( 'claude-desktop', 'mcpb validate', 'mcpb', [ '-y', MCPB, 'validate', `${ dir }/manifest.json` ], { via: 'npx' } );
	},
	cursor() {
		for ( const dir of dirs( 'cursor' ) ) {
			const manifest = readJson( `${ dir }/.cursor-plugin/plugin.json` );
			schemaCheck( 'cursor', `${ dir } plugin.json against the Cursor schema`, 'cursor/plugin.schema.json', manifest );
			record( 'cursor', `variables declared in ${ dir }`, checkPlaceholders( readJson( `${ dir }/mcp.json` ), Object.keys( manifest.variables?.properties ?? {} ) ) );
		}
		schemaCheck( 'cursor', 'marketplace.json against the Cursor schema', 'cursor/marketplace.schema.json', readJson( '.cursor-plugin/marketplace.json' ) );
	},
	'grok-build'() {
		external( 'grok-build', 'grok plugin validate', 'grok', [ 'plugin', 'validate', single( 'grok-build' ) ] );
	},
	openai() {
		const base = config.platforms.openai.package;
		for ( const name of [ config.app.name, `${ config.app.name }-codex` ] ) {
			const manifest = readJson( `${ base }/${ name }/plugin.json` );
			schemaCheck( 'openai', `${ name } plugin.json against the Agent Plugins schema`, 'agent-plugins/plugin.schema.json', manifest );
			record( 'openai', `${ name } within the documented portal limits`, checkOpenAiLimits( manifest ) );
		}
		const mcp = readJson( `${ base }/${ config.app.name }/mcp.json` );
		const servers = Object.values( mcp.mcpServers );
		record( 'openai', 'one remote OAuth server', servers.length === 1 ? checkOpenAiServer( servers[ 0 ] ) : [ 'exactly one MCP server is allowed' ] );
		// The published schema has no per-server `extensions`, which OpenAI's own documentation uses; validate the rest.
		const portable = { ...mcp, mcpServers: Object.fromEntries( Object.entries( mcp.mcpServers ).map( ( [ key, { extensions, ...server } ] ) => [ key, server ] ) ) };
		schemaCheck( 'openai', 'mcp.json (without OpenAI extensions) against the Agent Plugins schema', 'agent-plugins/mcp.schema.json', portable );
	},
	'gemini-cli'() {
		for ( const dir of dirs( 'gemini-cli' ) ) {
			const manifest = readJson( `${ dir }/gemini-extension.json` );
			record( 'gemini-cli', `settings declared in ${ dir }`, [
				...checkPlaceholders( manifest.mcpServers, ( manifest.settings ?? [] ).map( ( setting ) => setting.envVar ) ),
				...( manifest.name === path.basename( dir ) ? [] : [ 'the extension name must equal its folder name' ] ),
			] );
			external( 'gemini-cli', `gemini extensions validate ${ dir }`, 'gemini', [ '-y', GEMINI_CLI, 'extensions', 'validate', dir ], { via: 'npx' } );
		}
	},
	antigravity() {
		for ( const dir of dirs( 'antigravity' ) ) {
			schemaCheck( 'antigravity', `${ dir } plugin.json against the Antigravity schema`, 'antigravity/plugin.schema.json', readJson( `${ dir }/plugin.json` ) );
			const servers = readJson( `${ dir }/mcp_config.json` ).mcpServers;
			record( 'antigravity', `variables declared in ${ dir }`, Object.values( servers ).flatMap( ( { variables = [], ...server } ) => checkPlaceholders( server, variables.map( ( variable ) => variable.name ) ) ) );
			external( 'antigravity', `agy plugin validate ${ dir }`, 'agy', [ 'plugin', 'validate', dir, '--strict' ] );
		}
	},
	'agent-plugins'() {
		schemaCheck( 'agent-plugins', 'plugin.json against the Agent Plugins schema', 'agent-plugins/plugin.schema.json', readJson( `${ single( 'agent-plugins' ) }/plugin.json` ) );
	},
	'muse-code'() {
		external( 'muse-code', 'muse plugins validate', 'muse', [ 'plugins', 'validate', single( 'muse-code' ) ] );
	},
	'mcp-registry'() {
		const file = `${ config.platforms[ 'mcp-registry' ].package }/server.json`;
		schemaCheck( 'mcp-registry', 'server.json against the registry schema', 'mcp-registry/server.schema.json', readJson( file ) );
		external( 'mcp-registry', 'mcp-publisher validate', 'mcp-publisher', [ 'validate', file ] );
	},
	'skills-cli'() {
		record( 'skills-cli', 'skills/ against the Agent Skills specification', checkSkills( readTree( path.join( ROOT, 'skills' ) ) ) );
		for ( const skill of config.skills ) {
			external( 'skills-cli', `skills-ref validate skills/${ skill }`, 'skills-ref', [ '--quiet', '--from', SKILLS_REF, 'skills-ref', 'validate', `skills/${ skill }` ], { via: 'uvx' } );
		}
	},
};

// Checks that apply to everything generated.
const { diffs } = await build( true );
record( 'all', 'generated files are up to date (pnpm build:all)', diffs );
const generated = readTree( path.join( ROOT, 'platforms' ) );
// Every tracked file, not only the output: a credential pasted into a template or the manifest is copied everywhere.
// SCAN_SKIPPED holds the made-up samples the scanner is tested with. Without git (a ZIP download) nothing is listed, and the check fails.
const tracked = ( spawnSync( 'git', [ 'ls-files', '-z' ], { cwd: ROOT, encoding: 'utf8' } ).stdout ?? '' ).split( '\0' ).filter( ( rel ) => rel && ! SCAN_SKIPPED.includes( rel ) && existsSync( path.join( ROOT, rel ) ) );
record( 'all', `no credentials in any tracked file (${ tracked.length } files)`, tracked.length ? scanSecrets( new Map( tracked.map( ( rel ) => [ rel, readFileSync( path.join( ROOT, rel ) ) ] ) ) ) : [ 'git ls-files listed nothing, so nothing was scanned' ] );
const launcherProblems = [];
const skillProblems = [];
const skillRoots = new Set();
for ( const [ rel, content ] of generated ) {
	if ( rel.endsWith( '.json' ) && ! rel.includes( '/skills/' ) ) {
		launcherProblems.push( ...checkPinnedLaunchers( JSON.parse( content.toString() ) ).map( ( problem ) => `${ rel }: ${ problem }` ) );
	}
	const at = rel.indexOf( '/skills/' );
	if ( at > 0 ) {
		skillRoots.add( rel.slice( 0, at + 7 ) );
	}
}
for ( const root of skillRoots ) {
	skillProblems.push( ...checkSkills( readTree( path.join( ROOT, 'platforms', root ) ) ).map( ( problem ) => `platforms/${ root }: ${ problem }` ) );
}
record( 'all', 'every package launcher is pinned to an exact version', launcherProblems );
record( 'all', `packaged skills follow the Agent Skills specification (${ skillRoots.size } packages)`, skillProblems );

// A typo in --only or --require must not turn into a run that checks nothing.
const unknown = [ ...required.filter( ( tool ) => ! TOOLS.includes( tool ) ).map( ( tool ) => `--require=${ tool }` ), ...( only && config.platforms[ only ]?.status !== 'ready' ? [ `--only=${ only }` ] : [] ) ];
if ( unknown.length ) {
	console.error( `Unknown ${ unknown.join( ', ' ) }. Tools: ${ TOOLS.join( ', ' ) }. Platforms: ${ Object.keys( platformChecks ).join( ', ' ) }.` );
	process.exit( 2 );
}

for ( const [ id, platform ] of Object.entries( config.platforms ) ) {
	if ( platform.status !== 'ready' || ( only && only !== id ) ) {
		continue;
	}
	if ( ! platformChecks[ id ] ) {
		record( id, 'validator', [ `no validator is wired up for ${ id }` ] );
		continue;
	}
	platformChecks[ id ]();
}

let failed = 0;
let skipped = 0;
for ( const { platform, check, problems, skipped: why } of results ) {
	if ( problems.length ) {
		failed++;
		console.log( `FAIL  ${ platform }: ${ check }\n${ problems.map( ( problem ) => `        ${ String( problem ).replace( /\n/g, '\n        ' ) }` ).join( '\n' ) }` );
	} else if ( why ) {
		skipped++;
		console.log( `SKIP  ${ platform }: ${ check } (${ why })` );
	} else {
		console.log( `PASS  ${ platform }: ${ check }` );
	}
}
console.log( `\n${ results.length - failed - skipped } passed, ${ failed } failed, ${ skipped } skipped.` );
process.exit( failed ? 1 : 0 );
