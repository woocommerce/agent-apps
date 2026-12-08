#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, realpathSync, rmSync } from 'node:fs';
import path from 'node:path';
import { ROOT, loadConfig, pluginName } from './lib/config.mjs';

const MCPB = '@anthropic-ai/mcpb@2.1.2';
const DIST = path.join( ROOT, 'dist' );
// The bundle's dependency tree, locked. It lives outside platforms/ because the build removes what it did not generate there.
const MCPB_LOCK = path.join( ROOT, 'src', 'mcpb', 'package-lock.json' );

function run( command, argv, cwd ) {
	const result = spawnSync( command, argv, { cwd, stdio: 'inherit' } );
	if ( result.status !== 0 ) {
		throw new Error( `${ command } ${ argv.join( ' ' ) } failed` );
	}
}

/**
 * Stage the Claude Desktop extension with its bridge installed, the way the packed bundle holds it.
 *
 * @param {object} config Manifest.
 * @return {string} Staged folder.
 */
export function stageMcpb( config ) {
	const name = pluginName( config, 'self-hosted' );
	const source = path.join( ROOT, config.platforms[ 'claude-desktop' ].package, name );
	const stage = path.join( DIST, 'stage', 'mcpb', name );
	rmSync( stage, { recursive: true, force: true } );
	mkdirSync( path.dirname( stage ), { recursive: true } );
	cpSync( source, stage, { recursive: true } );
	// Install exactly what the lockfile names, and fail if it no longer matches package.json.
	// Scripts stay off: the bundle only needs the files.
	copyFileSync( MCPB_LOCK, path.join( stage, 'server', 'package-lock.json' ) );
	run( 'npm', [ 'ci', '--omit=dev', '--ignore-scripts', '--no-audit', '--no-fund' ], path.join( stage, 'server' ) );
	return stage;
}

/**
 * Rewrite the bundle's lockfile from the generated server/package.json. Run it after changing the bridge version.
 */
export function lockMcpb() {
	const config = loadConfig();
	const work = path.join( DIST, 'stage', 'mcpb-lock' );
	rmSync( work, { recursive: true, force: true } );
	mkdirSync( work, { recursive: true } );
	copyFileSync( path.join( ROOT, config.platforms[ 'claude-desktop' ].package, pluginName( config, 'self-hosted' ), 'server', 'package.json' ), path.join( work, 'package.json' ) );
	run( 'npm', [ 'install', '--package-lock-only', '--omit=dev', '--ignore-scripts', '--no-audit', '--no-fund', '--registry=https://registry.npmjs.org/', '--@automattic:registry=https://registry.npmjs.org/' ], work );
	mkdirSync( path.dirname( MCPB_LOCK ), { recursive: true } );
	copyFileSync( path.join( work, 'package-lock.json' ), MCPB_LOCK );
	console.log( `Wrote ${ path.relative( ROOT, MCPB_LOCK ) }` );
}

/**
 * Build the distributable archives into dist/.
 *
 * @param {string} what 'mcpb', 'zips' or 'all'.
 */
export function pack( what = 'all' ) {
	const config = loadConfig();
	const { version } = config.app;
	mkdirSync( DIST, { recursive: true } );
	if ( what === 'mcpb' || what === 'all' ) {
		const stage = stageMcpb( config );
		run( 'npx', [ '-y', MCPB, 'pack', stage, path.join( DIST, `${ pluginName( config, 'self-hosted' ) }-${ version }.mcpb` ) ], ROOT );
	}
	if ( what === 'zips' || what === 'all' ) {
		// Upload portals take one ZIP per plugin, with the plugin folder as the only root entry.
		for ( const id of [ 'openai', 'claude', 'gemini-cli' ] ) {
			const base = path.join( ROOT, config.platforms[ id ].package );
			for ( const name of readdirSync( base ) ) {
				const target = path.join( DIST, `${ id }-${ name }-${ version }.zip` );
				if ( existsSync( target ) ) {
					rmSync( target );
				}
				run( 'zip', [ '-r', '-q', '-X', target, name ], base );
				console.log( `Packed ${ path.relative( ROOT, target ) }` );
			}
		}
	}
}

if ( process.argv[ 1 ] && realpathSync( process.argv[ 1 ] ) === realpathSync( path.join( ROOT, 'src', 'pack.mjs' ) ) ) {
	try {
		if ( process.argv[ 2 ] === 'lock' ) {
			lockMcpb();
		} else {
			pack( process.argv[ 2 ] ?? 'all' );
		}
	} catch ( error ) {
		console.error( error.message );
		process.exit( 1 );
	}
}
