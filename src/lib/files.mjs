import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';

/**
 * Read every file under a directory into a map of relative POSIX path to Buffer.
 *
 * @param {string} dir Directory to read.
 * @return {Map<string, Buffer>} Files.
 */
export function readTree( dir ) {
	const files = new Map();
	if ( ! existsSync( dir ) ) {
		return files;
	}
	const walk = ( current ) => {
		for ( const entry of readdirSync( current, { withFileTypes: true } ) ) {
			const full = path.join( current, entry.name );
			if ( entry.isDirectory() ) {
				if ( entry.name !== 'node_modules' ) {
					walk( full );
				}
			} else if ( entry.isFile() ) {
				files.set( path.relative( dir, full ).split( path.sep ).join( '/' ), readFileSync( full ) );
			}
		}
	};
	walk( dir );
	return files;
}

export const json = ( value ) => JSON.stringify( value, null, 2 ) + '\n';

/**
 * Write a file map into a directory so that the directory holds exactly those files.
 * In check mode nothing is written; differences are returned instead.
 *
 * @param {string}                       dir   Target directory.
 * @param {Map<string, Buffer|string>}   files Wanted files.
 * @param {boolean}                      check Compare only.
 * @return {string[]} Human-readable differences (empty when in sync).
 */
export function syncTree( dir, files, check = false ) {
	const diffs = [];
	const existing = readTree( dir );
	for ( const [ rel, content ] of files ) {
		const wanted = Buffer.isBuffer( content ) ? content : Buffer.from( content );
		const current = existing.get( rel );
		if ( ! current || ! current.equals( wanted ) ) {
			diffs.push( `${ current ? 'changed' : 'missing' }: ${ path.join( dir, rel ) }` );
			if ( ! check ) {
				const target = path.join( dir, rel );
				mkdirSync( path.dirname( target ), { recursive: true } );
				writeFileSync( target, wanted );
			}
		}
	}
	for ( const rel of existing.keys() ) {
		if ( ! files.has( rel ) ) {
			diffs.push( `stale: ${ path.join( dir, rel ) }` );
			if ( ! check ) {
				rmSync( path.join( dir, rel ) );
			}
		}
	}
	if ( ! check ) {
		pruneEmptyDirs( dir );
	}
	return diffs;
}

function pruneEmptyDirs( dir ) {
	if ( ! existsSync( dir ) || ! statSync( dir ).isDirectory() ) {
		return;
	}
	for ( const entry of readdirSync( dir, { withFileTypes: true } ) ) {
		if ( entry.isDirectory() && entry.name !== 'node_modules' ) {
			pruneEmptyDirs( path.join( dir, entry.name ) );
		}
	}
	if ( readdirSync( dir ).length === 0 ) {
		rmSync( dir, { recursive: true } );
	}
}

/**
 * Copy a file map under a path prefix.
 *
 * @param {Map<string, Buffer|string>} into   Destination map.
 * @param {string}                     prefix Prefix without trailing slash, or ''.
 * @param {Map<string, Buffer|string>} from   Source map.
 */
export function addUnder( into, prefix, from ) {
	for ( const [ rel, content ] of from ) {
		into.set( prefix ? `${ prefix }/${ rel }` : rel, content );
	}
}
