#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { ROOT, loadConfig } from './lib/config.mjs';
import { syncTree } from './lib/files.mjs';
import { connectGuide, guideIds, platformsDoc, submissionKit } from './lib/docs.mjs';

// Directories this build owns completely: anything in them that it did not produce is removed.
const OWNED = [ 'platforms', 'docs/connect', 'docs/submission' ];

/**
 * Produce every generated file, keyed by repository-relative path.
 *
 * @param {object} config Manifest.
 * @return {Promise<Map<string, Buffer|string>>} Files.
 */
export async function generateAll( config ) {
	const files = new Map();
	for ( const [ id, platform ] of Object.entries( config.platforms ) ) {
		if ( platform.status !== 'ready' ) {
			continue;
		}
		const { default: generate } = await import( `./generators/${ platform.generator }.mjs` );
		for ( const [ rel, content ] of generate( config, id ) ) {
			if ( files.has( rel ) ) {
				throw new Error( `Two generators wrote ${ rel }` );
			}
			files.set( rel, content );
		}
	}
	// Each package folder and standalone skill is downloaded or installed on its own, so each carries the license text.
	// The registry entry is one metadata file that the registry stores as a record; no folder of it is distributed.
	const license = readFileSync( path.join( ROOT, 'LICENSE' ) );
	for ( const rel of [ ...files.keys() ] ) {
		const parts = rel.split( '/' );
		if ( parts[ 0 ] === 'platforms' && parts.length > 3 ) {
			files.set( `${ parts.slice( 0, 3 ).join( '/' ) }/LICENSE`, license );
		} else if ( parts[ 0 ] === 'skills' && parts.length >= 3 ) {
			files.set( `skills/${ parts[ 1 ] }/LICENSE`, license );
		}
	}
	for ( const id of guideIds( config ) ) {
		files.set( `docs/connect/${ id }.md`, connectGuide( config, id ) );
	}
	for ( const [ id, platform ] of Object.entries( config.platforms ) ) {
		if ( platform.status === 'ready' ) {
			files.set( `docs/submission/${ id }.md`, submissionKit( config, id, files ) );
		}
	}
	files.set( 'docs/platforms.md', platformsDoc( config, files ) );
	return files;
}

/**
 * Write (or, in check mode, compare) the generated files.
 *
 * @param {boolean} check Compare only.
 * @return {Promise<string[]>} Differences found.
 */
export async function build( check = false ) {
	const files = await generateAll( loadConfig() );
	const diffs = [];
	for ( const owned of OWNED ) {
		const subset = new Map();
		for ( const [ rel, content ] of files ) {
			if ( rel.startsWith( `${ owned }/` ) ) {
				subset.set( rel.slice( owned.length + 1 ), content );
			}
		}
		diffs.push( ...syncTree( path.join( ROOT, owned ), subset, check ).map( ( d ) => d.replace( `${ ROOT }/`, '' ) ) );
	}
	for ( const [ rel, content ] of files ) {
		if ( OWNED.some( ( owned ) => rel.startsWith( `${ owned }/` ) ) ) {
			continue;
		}
		const target = path.join( ROOT, rel );
		const wanted = Buffer.isBuffer( content ) ? content : Buffer.from( content );
		const current = existsSync( target ) ? readFileSync( target ) : null;
		if ( ! current || ! current.equals( wanted ) ) {
			diffs.push( `${ current ? 'changed' : 'missing' }: ${ rel }` );
			if ( ! check ) {
				mkdirSync( path.dirname( target ), { recursive: true } );
				writeFileSync( target, wanted );
			}
		}
	}
	return { diffs, count: files.size };
}

if ( process.argv[ 1 ] && realpathSync( process.argv[ 1 ] ) === realpathSync( path.join( ROOT, 'src', 'build.mjs' ) ) ) {
	const check = process.argv.includes( '--check' );
	try {
		const { diffs, count } = await build( check );
		if ( check && diffs.length ) {
			console.error( `Generated files are out of date. Run \`pnpm build:all\` and commit the result.\n${ diffs.join( '\n' ) }` );
			process.exit( 1 );
		}
		console.log( check ? `Up to date: ${ count } generated files.` : `Built ${ count } files, ${ diffs.length } written or removed.` );
	} catch ( error ) {
		console.error( error.message );
		process.exit( 1 );
	}
}
