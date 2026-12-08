import path from 'node:path';
import { ROOT } from './config.mjs';
import { readTree } from './files.mjs';
import { connectSections } from './templates.mjs';

const SHARED = path.join( ROOT, 'src', 'shared' );

/**
 * The skills as a file map rooted at `skills/`, with the shared references copied into every skill.
 *
 * @param {object} config Manifest.
 * @return {Map<string, Buffer|string>} Files, keyed like `orders/SKILL.md`.
 */
export function sourceSkills( config ) {
	const files = new Map();
	const shared = readTree( SHARED );
	for ( const name of config.skills ) {
		const tree = readTree( path.join( ROOT, 'skills', name ) );
		if ( ! tree.has( 'SKILL.md' ) ) {
			throw new Error( `skills/${ name }/SKILL.md is missing` );
		}
		for ( const [ rel, content ] of tree ) {
			// The build writes the license into each standalone skill; a package has one copy at its own root.
			if ( rel !== 'LICENSE' ) {
				files.set( `${ name }/${ rel }`, content );
			}
		}
		for ( const [ rel, content ] of shared ) {
			files.set( `${ name }/${ rel }`, content );
		}
	}
	return files;
}

/**
 * The skills for one package: the shared skills plus that platform's own "where to enter the connection" steps.
 *
 * @param {object}   config Manifest.
 * @param {string[]} ids    Platform ids whose connect steps go into the package (first one names the app).
 * @param {string|null} variant Mode of this package when it is one of a hosted/self-hosted pair.
 * @return {Map<string, Buffer|string>} Files, keyed like `orders/SKILL.md`.
 */
export function packageSkills( config, ids, variant = null ) {
	const files = sourceSkills( config );
	files.set( 'connect-store/references/this-platform.md', thisPlatform( config, ids, variant ) );
	return files;
}

function thisPlatform( config, ids, variant ) {
	const modes = [ 'hosted', 'self-hosted' ];
	const labels = { hosted: config.modes.hosted.label, 'self-hosted': config.modes[ 'self-hosted' ].label };
	const out = [ '# Where to enter the connection in this app', '' ];
	if ( variant ) {
		const other = modes.find( ( mode ) => mode !== variant );
		out.push(
			`You are running from the **${ config.app.name + config.modes[ variant ].pluginSuffix }** package, which is the ${ labels[ variant ] } one. If the merchant needs ${ labels[ other ] } instead, they install **${ config.app.name + config.modes[ other ].pluginSuffix }** and remove this one; the steps for both are below.`,
			''
		);
	}
	if ( ids.length > 1 ) {
		out.push( 'This package runs in several apps. Use the section for the app you are running in.', '' );
	}
	for ( const id of ids ) {
		const platform = config.platforms[ id ];
		const parts = connectSections( config, id );
		const level = ids.length > 1 ? '###' : '##';
		if ( ids.length > 1 ) {
			out.push( `## ${ platform.name }`, '' );
		}
		for ( const mode of [ 'hosted', 'self-hosted' ] ) {
			out.push( `${ level } ${ labels[ mode ] }`, '' );
			if ( modes.includes( mode ) && parts[ mode ] ) {
				out.push( parts[ mode ], '' );
			} else {
				out.push( parts[ `${ mode }-unavailable` ] ?? `Not available in ${ platform.name }.`, '' );
			}
		}
		if ( parts.notes ) {
			out.push( `${ level } Notes`, '', parts.notes, '' );
		}
	}
	return out.join( '\n' ).replace( /\n{3,}/g, '\n\n' ).trimEnd() + '\n';
}
