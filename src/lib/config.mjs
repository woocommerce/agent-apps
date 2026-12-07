import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import YAML from 'yaml';

export const ROOT = path.resolve( path.dirname( fileURLToPath( import.meta.url ) ), '..', '..' );

const STATUSES = [ 'ready', 'covered', 'guide', 'blocked' ];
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
	if ( ( config.app?.shortDescription ?? '' ).length > 30 ) {
		errors.push( 'app.shortDescription must be 30 characters or fewer' );
	}
	if ( ( config.app?.registryDescription ?? '' ).length > 100 ) {
		errors.push( 'app.registryDescription must be 100 characters or fewer' );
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
	if ( limited !== undefined && ! [ 'since', 'reason', 'merchant' ].every( ( key ) => typeof limited?.[ key ] === 'string' && limited[ key ].trim() ) ) {
		errors.push( 'modes.hosted.limited needs since, reason and merchant as text; delete the key when Hosted has caught up' );
	}
	const phases = config.phases;
	if ( phases !== undefined && ! ( typeof phases?.one === 'string' && typeof phases?.two?.summary === 'string' && Array.isArray( phases.two.waits_on ) && phases.two.waits_on.length ) ) {
		errors.push( 'phases needs one, two.summary and at least one entry in two.waits_on; delete the key when phase 2 is done' );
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
