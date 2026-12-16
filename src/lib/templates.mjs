import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { ROOT, forPlatform, proxyLauncher } from './config.mjs';

const TEMPLATES = path.join( ROOT, 'src', 'templates' );

/**
 * Values every template can use.
 *
 * @param {object} config   Manifest.
 * @param {object} platform Platform entry (optional).
 * @return {object} Template context.
 */
export function context( config, platform = {} ) {
	const hosted = config.modes.hosted;
	const selfHosted = config.modes[ 'self-hosted' ];
	const launcher = proxyLauncher( config );
	return {
		app: config.app,
		platform,
		hosted: { ...hosted.server, label: hosted.label, plugin: config.app.name + hosted.pluginSuffix },
		selfHosted: { ...selfHosted.server, label: selfHosted.label, plugin: config.app.name + selfHosted.pluginSuffix },
		proxy: { ...selfHosted.server.proxy, spec: launcher.spec },
		repo: {
			url: config.app.repository,
			slug: config.app.repository.replace( 'https://github.com/', '' ),
		},
	};
}

/**
 * Replace `{{dotted.path}}` with values from the context. An unknown path is an error, never an empty string.
 *
 * @param {string} text Template text.
 * @param {object} ctx  Context.
 * @return {string} Rendered text.
 */
export function render( text, ctx ) {
	return text.replace( /\{\{\s*([\w.]+)\s*\}\}/g, ( match, key ) => {
		const value = key.split( '.' ).reduce( ( acc, part ) => ( acc === undefined || acc === null ? undefined : acc[ part ] ), ctx );
		if ( value === undefined || value === null || typeof value === 'object' ) {
			throw new Error( `Template uses unknown value ${ match }` );
		}
		return String( value );
	} );
}

/**
 * Read a template and inline its partials (`{{> name}}` includes src/templates/partials/name.md).
 *
 * @param {string} rel Path under src/templates.
 * @return {string} Template text with partials inlined.
 */
export function readTemplate( rel ) {
	const text = readFileSync( path.join( TEMPLATES, rel ), 'utf8' );
	return text.replace( /\{\{>\s*([\w-]+)\s*\}\}/g, ( match, name ) => readTemplate( `partials/${ name }.md` ).trim() );
}

export function hasTemplate( rel ) {
	return existsSync( path.join( TEMPLATES, rel ) );
}

/**
 * Split a connect template into its named sections.
 * Sections start with `<!-- section: name -->` on its own line.
 *
 * @param {string} text Template text.
 * @return {Record<string, string>} Section name to trimmed body.
 */
export function sections( text ) {
	const out = {};
	let current = null;
	for ( const line of text.split( '\n' ) ) {
		const marker = line.match( /^<!--\s*section:\s*([\w-]+)\s*-->$/ );
		if ( marker ) {
			current = marker[ 1 ];
			out[ current ] = [];
		} else if ( current ) {
			out[ current ].push( line );
		}
	}
	for ( const key of Object.keys( out ) ) {
		out[ key ] = out[ key ].join( '\n' ).trim();
	}
	return out;
}

/**
 * The connect sections for a platform, rendered.
 *
 * @param {object} config Manifest.
 * @param {string} id     Platform id.
 * @return {Record<string, string>} Sections: install, hosted, self-hosted, notes (any may be missing).
 */
export function connectSections( config, id ) {
	const rel = `connect/${ id }.md`;
	if ( ! hasTemplate( rel ) ) {
		throw new Error( `Missing connect template src/templates/${ rel }` );
	}
	return sections( render( readTemplate( rel ), context( forPlatform( config, id ), config.platforms[ id ] ) ) );
}
