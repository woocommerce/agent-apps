import { readFileSync } from 'node:fs';
import path from 'node:path';
import { ROOT, forPlatform, pluginName, proxyLauncher } from './config.mjs';
import { connectSections } from './templates.mjs';

export const MODES = [ 'hosted', 'self-hosted' ];

// Said in place of the promise to ask first, by packages that carry no skills to make the assistant ask.
const CONNECTION_ONLY = 'This package is the connection only. Nothing in it tells your assistant to ask before a change, so check each change it proposes.';

/**
 * The description of one plugin variant: what it does, whether it asks first, and which stores it is for.
 *
 * @param {object}      config  Manifest.
 * @param {string|null} mode    Mode key, or null for a package that offers both modes.
 * @param {object}      options Set `skills` to false for a package that carries no skills.
 * @return {string} Description.
 */
export function describe( config, mode, { skills = true } = {} ) {
	const { app, modes } = config;
	const { limited } = modes.hosted;
	if ( mode === 'hosted' && limited ) {
		return `${ limited.description.trim() } ${ limited.merchant.trim() } ${ modes.hosted.summary }`;
	}
	const lead = `${ app.description } ${ skills ? app.promise : CONNECTION_ONLY }`;
	return mode ? `${ lead } ${ modes[ mode ].summary }` : lead;
}

/**
 * The long description of a package, naming only the modes it offers.
 *
 * @param {object} config  Manifest.
 * @param {object} options The modes the package offers, `skills: false` for a package without skills, and `note: false` where the Hosted limit is said next to it.
 * @return {string} Long description.
 */
export function describeLong( config, { modes = MODES, skills = true, note = true } = {} ) {
	const { app } = config;
	const { limited } = config.modes.hosted;
	if ( limited && modes.length === 1 && modes[ 0 ] === 'hosted' ) {
		return `${ limited.longDescription.trim() } ${ limited.merchant.trim() }`;
	}
	const works = modes.map( ( mode ) => config.modes[ mode ].works ).join( ' and with ' );
	// A package that offers both modes still has to say that one of them cannot write yet.
	return `${ app.longDescription } It works with ${ works }. ${ skills ? app.longPromise : CONNECTION_ONLY }${ note && modes.includes( 'hosted' ) ? hostedNote( config ) : '' }`;
}

/**
 * The short description of a package: read-only wording for a Hosted-only package while Hosted is limited.
 *
 * @param {object}   config Manifest.
 * @param {string[]} modes  The modes the package offers.
 * @return {string} Short description.
 */
export function describeShort( config, modes = MODES ) {
	const { limited } = config.modes.hosted;
	return limited && modes.length === 1 && modes[ 0 ] === 'hosted' ? limited.shortDescription : config.app.shortDescription;
}

/**
 * Whether a platform's package holds connection settings. Some hold the skills only, and the merchant adds the connection by hand.
 *
 * @param {object} config Manifest.
 * @param {string} id     Platform id.
 * @return {boolean} True when the package itself configures the connection.
 */
export function carriesConnection( config, id ) {
	return ! [ 'agent-plugins', 'grok', 'muse', 'skills' ].includes( config.platforms[ id ].generator );
}

/**
 * The modes a platform's package can connect with. A Claude Desktop bundle is a local server, so Self-hosted only.
 *
 * @param {object} config Manifest.
 * @param {string} id     Platform id.
 * @return {string[]} Mode keys.
 */
export function packageModes( config, id ) {
	return config.platforms[ id ].generator === 'mcpb' ? [ 'self-hosted' ] : MODES;
}

/**
 * The modes of the package a platform's store lists. ChatGPT's directory plugin is Hosted only.
 *
 * @param {object} config Manifest.
 * @param {string} id     Platform id.
 * @return {string[]} Mode keys.
 */
export function listingModes( config, id ) {
	return config.platforms[ id ].generator === 'openai' ? [ 'hosted' ] : packageModes( config, id );
}

/**
 * What a Hosted-only package has to add to its copy while Hosted offers less than Self-hosted.
 *
 * @param {object} config Manifest.
 * @return {string} The merchant note with a leading space, or an empty string.
 */
export function hostedNote( config ) {
	const { limited } = config.modes.hosted;
	return limited ? ` ${ limited.merchant.trim() }` : '';
}

/**
 * Whether a platform's package carries the skills. A bundle or a registry entry is a connection only.
 *
 * @param {object} config Manifest.
 * @param {string} id     Platform id.
 * @return {boolean} True when the assistant loads the skills with this package.
 */
export function carriesSkills( config, id ) {
	const platform = config.platforms[ id ];
	return platform.status !== 'guide' && ! [ 'mcpb', 'mcp-registry' ].includes( platform.generator );
}

/**
 * The display name of one plugin variant.
 *
 * @param {object}      config Manifest.
 * @param {string|null} mode   Mode key.
 * @return {string} Display name.
 */
export function displayName( config, mode ) {
	return mode === 'self-hosted' ? `${ config.app.displayName } (${ config.modes[ mode ].label })` : config.app.displayName;
}

/**
 * Icon files for a package.
 *
 * @param {object}   config Manifest.
 * @param {string[]} kinds  Any of 'svg', 'png'.
 * @param {string}   stem   File name without extension, under assets/.
 * @return {Map<string, Buffer>} Files.
 */
export function icons( config, kinds, stem = 'icon' ) {
	const files = new Map();
	for ( const kind of kinds ) {
		files.set( `assets/${ stem }.${ kind }`, readFileSync( path.join( ROOT, config.app.icon[ kind ] ) ) );
	}
	return files;
}

/**
 * The stdio launcher environment for the self-hosted bridge.
 *
 * @param {object}   config Manifest.
 * @param {Function} ref    Maps a field to the platform's placeholder for it.
 * @return {Record<string, string>} Environment.
 */
export function proxyEnv( config, ref ) {
	const env = {};
	for ( const field of config.modes[ 'self-hosted' ].fields ) {
		env[ field.env ] = ref( field );
	}
	// The bridge would otherwise start its own WordPress.com sign-in.
	env.OAUTH_ENABLED = 'false';
	return env;
}

/**
 * README for a generated package.
 *
 * @param {object}   config  Manifest.
 * @param {string}   id      Platform id whose connect steps are shown.
 * @param {object}   options Title, the modes this folder offers, and an optional note.
 * @return {string} Markdown.
 */
export function readme( config, id, { title, modes = MODES, note = '' } ) {
	config = forPlatform( config, id );
	const platform = config.platforms[ id ];
	const parts = connectSections( config, id );
	const hostedLimited = modes.length === 1 && modes[ 0 ] === 'hosted' && config.modes.hosted.limited;
	const through = { hosted: 'through WordPress.com (Hosted)', 'self-hosted': 'directly (Self-hosted)' };
	const out = [
		`# ${ title }`,
		'',
		'<!-- Generated by `pnpm build:all` from app.config.yaml. Do not edit. -->',
		'',
		hostedLimited ? config.modes.hosted.limited.longDescription.trim() : describeLong( config, { modes, skills: carriesSkills( config, id ), note: false } ),
		'',
	];
	if ( note ) {
		out.push( note, '' );
	}
	if ( modes.includes( 'hosted' ) && config.modes.hosted.limited ) {
		out.push( `**${ config.modes.hosted.label } has limits today.**${ hostedNote( config ) }`, '' );
	}
	out.push( '## Install', '', parts.install, '' );
	for ( const mode of modes ) {
		if ( parts[ mode ] ) {
			out.push( `## Connect: ${ config.modes[ mode ].label }`, '', config.modes[ mode ].summary, '', parts[ mode ], '' );
		}
	}
	out.push(
		'## Full guide',
		'',
		`The step-by-step guide, including how to get your store ready, is at ${ config.app.repository }/blob/trunk/docs/connect/${ id }.md.`,
		'',
		'## What it can reach',
		'',
		`${ carriesConnection( config, id ) ? 'This package connects your assistant to your own store' : 'This package holds the skills only. You add the connection to your own store yourself' }, ${ modes.map( ( mode ) => through[ mode ] ).join( ' or ' ) }. ${ modes.includes( 'hosted' ) && config.modes.hosted.isFixed ? 'The Hosted sign-in covers your whole WordPress.com account, so the assistant can reach every store on it. ' : '' }It has no analytics and sends nothing to its publisher.`,
		'',
		...( modes.includes( 'self-hosted' ) ? [ `Self-hosted uses a small bridge program, \`${ proxyLauncher( config ).spec }\`. Unless it is already inside the package, the computer that runs the connection downloads it from registry.npmjs.org the first time.`, '' ] : [] ),
		'What you ask and what your store answers pass through your assistant, under that assistant\'s own data policy.',
		'',
		carriesSkills( config, id )
			? 'The skills in this package tell your assistant to read by default and to ask before every change.'
			: 'This package carries no skills, so nothing in it tells your assistant to ask before a change. Check each change it proposes.',
		'',
		'## License',
		'',
		`${ config.app.license }. Source: ${ config.app.repository }. Works in: ${ platform.surfaces }.`,
		''
	);
	return out.join( '\n' );
}

export { pluginName };
