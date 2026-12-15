import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import YAML from 'yaml';

export const ROOT = path.resolve( path.dirname( fileURLToPath( import.meta.url ) ), '..', '..' );

const STATUSES = [ 'ready', 'covered', 'guide', 'blocked' ];

// Listing copy has to pass every store's review, so it is held to the tightest limit of each field.
const COPY_LIMITS = { displayName: 30, tagline: 200, shortDescription: 30, registryDescription: 100, description: 2000, longDescription: 2000 };
const PROMPT_LIMIT = 128;
// Words the stores reject in listing copy: claims of status, protocol jargon, assistant names, superlatives and pricing.
const COPY_BANNED = [
	[ /\bofficial(ly)?\b/i, '"official"' ],
	[ /\bMCP\b/i, '"MCP"' ],
	[ /\b(claude|anthropic|chatgpt|openai|codex|cursor|gemini|copilot|grok)\b/i, 'the name of an assistant or its maker' ],
	[ /\b(best|fastest|leading|most powerful|number one)\b|#1/i, 'a superlative' ],
	[ /\b(free|discount|cheap(er|est)?)\b|\d\s?% off/i, 'pricing or a promotion' ],
];

/**
 * Check the listing copy against the limits and wording rules the stores share.
 *
 * @param {object} app The `app` block of the manifest.
 * @return {string[]} One message per problem.
 */
export function checkListingCopy( app = {} ) {
	const errors = [];
	const fields = Object.keys( COPY_LIMITS ).map( ( key ) => [ `app.${ key }`, app[ key ] ?? '', COPY_LIMITS[ key ] ] );
	( app.starterPrompts ?? [] ).forEach( ( prompt, index ) => fields.push( [ `app.starterPrompts[${ index }]`, prompt, PROMPT_LIMIT ] ) );
	for ( const [ name, text, limit ] of fields ) {
		if ( text.length > limit ) {
			errors.push( `${ name } must be ${ limit } characters or fewer` );
		}
		for ( const [ pattern, what ] of COPY_BANNED ) {
			if ( pattern.test( text ) ) {
				errors.push( `${ name } must not contain ${ what }; see docs/brand.md` );
			}
		}
	}
	return errors;
}

const PLATFORM_KEYS = [ 'name', 'vendor', 'surfaces', 'status', 'modes', 'format', 'auth', 'limits', 'validator', 'submission', 'sources', 'unverified', 'blockers' ];

/**
 * Load app.config.yaml and fail loudly on anything a generator would otherwise guess at.
 *
 * @param {string} file Path to the manifest.
 * @return {object} The parsed manifest.
 */
export function loadConfig( file = path.join( ROOT, 'app.config.yaml' ) ) {
	const config = YAML.parse( readFileSync( file, 'utf8' ) );
	const errors = [];

	if ( config.schema !== 1 ) {
		errors.push( 'schema must be 1' );
	}
	if ( ! /^[a-z0-9]+(-[a-z0-9]+)*$/.test( config.app?.name ?? '' ) ) {
		errors.push( 'app.name must be lowercase kebab-case' );
	}
	if ( ! /^\d+\.\d+\.\d+$/.test( config.app?.version ?? '' ) ) {
		errors.push( 'app.version must be a plain semver (1.2.3)' );
	}
	errors.push( ...checkListingCopy( config.app ) );
	// Listing copy is assembled from these too, so they are held to the same wording rules, and none may be missing.
	const limitedCopy = config.modes?.hosted?.limited ?? {};
	const fixedCopy = config.modes?.hosted?.fixed;
	const pieces = {
		'app.promise': config.app?.promise,
		'app.longPromise': config.app?.longPromise,
		'modes.hosted.works': config.modes?.hosted?.works,
		'modes.self-hosted.works': config.modes?.[ 'self-hosted' ]?.works,
		...( config.modes?.hosted?.limited ? { 'modes.hosted.limited.merchant': limitedCopy.merchant, 'modes.hosted.limited.description': limitedCopy.description, 'modes.hosted.limited.longDescription': limitedCopy.longDescription, 'modes.hosted.limited.shortDescription': limitedCopy.shortDescription } : {} ),
		...( fixedCopy ? { 'modes.hosted.fixed.summary': fixedCopy.summary, 'modes.hosted.fixed.works': fixedCopy.works } : {} ),
		...( fixedCopy?.limited ? { 'modes.hosted.fixed.limited.merchant': fixedCopy.limited.merchant, 'modes.hosted.fixed.limited.description': fixedCopy.limited.description, 'modes.hosted.fixed.limited.longDescription': fixedCopy.limited.longDescription, 'modes.hosted.fixed.limited.shortDescription': fixedCopy.limited.shortDescription } : {} ),
	};
	for ( const [ name, text ] of Object.entries( pieces ) ) {
		if ( typeof text !== 'string' || ! text.trim() ) {
			errors.push( `${ name } is required: listing copy is built from it` );
			continue;
		}
		for ( const [ pattern, what ] of COPY_BANNED ) {
			if ( pattern.test( text ) ) {
				errors.push( `${ name } must not contain ${ what }; see docs/brand.md` );
			}
		}
	}
	if ( ( limitedCopy.shortDescription ?? '' ).length > COPY_LIMITS.shortDescription ) {
		errors.push( `modes.hosted.limited.shortDescription must be ${ COPY_LIMITS.shortDescription } characters or fewer` );
	}
	if ( ( fixedCopy?.limited?.shortDescription ?? '' ).length > COPY_LIMITS.shortDescription ) {
		errors.push( `modes.hosted.fixed.limited.shortDescription must be ${ COPY_LIMITS.shortDescription } characters or fewer` );
	}
	if ( ( config.app?.starterPrompts ?? [] ).length > 3 ) {
		errors.push( 'app.starterPrompts allows at most 3 entries' );
	}
	for ( const mode of [ 'hosted', 'self-hosted' ] ) {
		if ( ! config.modes?.[ mode ] ) {
			errors.push( `modes.${ mode } is required` );
		}
	}
	const limited = config.modes?.hosted?.limited;
	if ( limited !== undefined && ! [ 'since', 'reason', 'merchant', 'description', 'longDescription', 'shortDescription' ].every( ( key ) => typeof limited?.[ key ] === 'string' && limited[ key ].trim() ) ) {
		errors.push( 'modes.hosted.limited needs since, reason, merchant, description, longDescription and shortDescription as text; delete the key when Hosted has caught up' );
	}
	const phases = config.phases;
	if ( phases !== undefined && ! ( typeof phases?.one === 'string' && typeof phases?.two?.summary === 'string' && Array.isArray( phases.two.waits_on ) && phases.two.waits_on.length ) ) {
		errors.push( 'phases needs one, two.summary and at least one entry in two.waits_on; delete the key when phase 2 is done' );
	}
	const fixed = config.modes?.hosted?.fixed;
	// The ChatGPT and dots guides and the ChatGPT package are written for the fixed address only.
	for ( const id of [ 'openai', 'dots' ] ) {
		if ( config.platforms?.[ id ] && ! fixed?.platforms?.includes( id ) ) {
			errors.push( `modes.hosted.fixed.platforms must list ${ id }: its package and guide have no per-store form` );
		}
	}
	if ( fixed !== undefined ) {
		if ( typeof fixed.url !== 'string' || ! /^https:\/\/[^\s{}]+$/.test( fixed.url ) ) {
			errors.push( 'modes.hosted.fixed.url must be a fixed https URL without placeholders' );
		}
		if ( ! Array.isArray( fixed.platforms ) || ! fixed.platforms.length || fixed.platforms.some( ( id ) => ! config.platforms?.[ id ] ) ) {
			errors.push( 'modes.hosted.fixed.platforms must list platform ids' );
		}
		if ( ! [ 'summary', 'works' ].every( ( key ) => typeof fixed[ key ] === 'string' && fixed[ key ].trim() ) ) {
			errors.push( 'modes.hosted.fixed needs summary and works as text' );
		}
		if ( fixed.limited !== undefined && ! [ 'since', 'label', 'reason', 'merchant', 'description', 'longDescription', 'shortDescription' ].every( ( key ) => typeof fixed.limited?.[ key ] === 'string' && fixed.limited[ key ].trim() ) ) {
			errors.push( 'modes.hosted.fixed.limited needs since, label, reason, merchant, description, longDescription and shortDescription as text' );
		}
	}
	const proxy = config.modes?.[ 'self-hosted' ]?.server?.proxy;
	if ( ! /^\d+\.\d+\.\d+$/.test( proxy?.version ?? '' ) ) {
		errors.push( 'modes.self-hosted.server.proxy.version must be pinned to an exact version' );
	}
	for ( const [ id, platform ] of Object.entries( config.platforms ?? {} ) ) {
		for ( const key of PLATFORM_KEYS ) {
			if ( platform[ key ] === undefined ) {
				errors.push( `platforms.${ id }.${ key } is required` );
			}
		}
		if ( platform.phase_2 !== undefined && ! ( typeof platform.phase_2 === 'string' && platform.phase_2.trim() && phases ) ) {
			errors.push( `platforms.${ id }.phase_2 must be text, and needs the top-level phases key` );
		}
		if ( ! STATUSES.includes( platform.status ) ) {
			errors.push( `platforms.${ id }.status must be one of ${ STATUSES.join( ', ' ) }` );
		}
		if ( platform.status === 'ready' && ! ( platform.generator && platform.package ) ) {
			errors.push( `platforms.${ id } is ready, so it needs generator and package` );
		}
		if ( platform.status === 'covered' && ! config.platforms[ platform.uses ] ) {
			errors.push( `platforms.${ id }.uses must name another platform` );
		}
		if ( platform.status === 'blocked' && ! platform.blockers?.length ) {
			errors.push( `platforms.${ id } is blocked, so it must say what is missing in blockers` );
		}
		if ( ! platform.sources?.length ) {
			errors.push( `platforms.${ id }.sources needs at least one official link` );
		}
	}
	if ( errors.length ) {
		throw new Error( `app.config.yaml is invalid:\n- ${ errors.join( '\n- ' ) }` );
	}
	return config;
}

/**
 * The manifest as one platform sees it. Platforms listed under `modes.hosted.fixed.platforms`
 * reach Hosted through one fixed address, with its own copy and limits; every other platform
 * gets the manifest unchanged.
 *
 * @param {object} config Manifest.
 * @param {string} id     Platform id.
 * @return {object} Manifest whose `modes.hosted` is the Hosted mode of that platform.
 */
export function forPlatform( config, id ) {
	const { fixed, ...hosted } = config.modes.hosted;
	if ( hosted.isFixed || ! fixed?.platforms?.includes( id ) ) {
		return config;
	}
	const { urlTemplate, urlExample, urlPattern, ...server } = hosted.server;
	return {
		...config,
		modes: {
			...config.modes,
			hosted: {
				...hosted,
				isFixed: true,
				summary: fixed.summary,
				works: fixed.works,
				limited: fixed.limited,
				unverified: fixed.unverified ?? [],
				server: { ...server, url: fixed.url },
				fields: [],
			},
		},
	};
}

/**
 * The plugin name for a mode: `woocommerce` for hosted, `woocommerce-self-hosted` for self-hosted.
 *
 * @param {object} config Manifest.
 * @param {string} mode   Mode key.
 * @return {string} Plugin name.
 */
export function pluginName( config, mode ) {
	return config.app.name + config.modes[ mode ].pluginSuffix;
}

/**
 * The pinned launcher arguments for the stdio bridge.
 *
 * @param {object} config Manifest.
 * @return {{command: string, args: string[], spec: string}} Launcher.
 */
export function proxyLauncher( config ) {
	const { proxy } = config.modes[ 'self-hosted' ].server;
	const spec = `${ proxy.package }@${ proxy.version }`;
	return { command: proxy.command, args: [ '-y', spec ], spec };
}
