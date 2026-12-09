import { pluginName, proxyLauncher } from '../lib/config.mjs';
import { addUnder, json } from '../lib/files.mjs';
import { MODES, describe, displayName, icons, proxyEnv, readme } from '../lib/package.mjs';
import { packageSkills } from '../lib/skills.mjs';

/**
 * Cursor plugins, which are also what Grok Bot installs: one plugin per mode.
 *
 * @param {object} config Manifest.
 * @param {string} id     Platform id.
 * @return {Map<string, Buffer|string>} Files keyed by repository-relative path.
 */
export default function generate( config, id ) {
	const { app } = config;
	const base = config.platforms[ id ].package;
	const files = new Map();
	const ref = ( field ) => `\${${ field.env }}`;

	for ( const mode of MODES ) {
		const name = pluginName( config, mode );
		const fields = config.modes[ mode ].fields;
		const plugin = new Map();
		const properties = {};
		for ( const field of fields ) {
			properties[ field.env ] = {
				type: 'string',
				title: field.title,
				description: field.description,
				// Not in the documented keyword list, but what official marketplace plugins use to mask a secret.
				...( field.secret ? { writeOnly: true, format: 'password' } : {} ),
			};
		}
		plugin.set(
			'.cursor-plugin/plugin.json',
			json( {
				name,
				displayName: displayName( config, mode ),
				description: describe( config, mode ),
				version: app.version,
				author: { name: app.author.name },
				publisher: app.publisher,
				homepage: app.homepage,
				repository: app.repository,
				license: app.license,
				logo: 'assets/logo.svg',
				keywords: app.keywords,
				category: 'productivity',
				tags: [ 'ecommerce', 'woocommerce' ],
				...( fields.length ? { variables: { type: 'object', properties, required: fields.map( ( field ) => field.env ) } } : {} ),
			} )
		);
		const server =
			mode === 'hosted'
				? { url: config.modes.hosted.server.url }
				: { command: proxyLauncher( config ).command, args: proxyLauncher( config ).args, env: proxyEnv( config, ref ) };
		plugin.set( 'mcp.json', json( { mcpServers: { [ config.modes[ mode ].server.name ]: server } } ) );
		plugin.set( 'README.md', readme( config, id, { title: `${ displayName( config, mode ) } for Cursor and Grok Bot`, modes: [ mode ] } ) );
		addUnder( plugin, '', icons( config, [ 'svg' ], 'logo' ) );
		addUnder( plugin, 'skills', packageSkills( config, [ id ], mode ) );
		addUnder( files, `${ base }/${ name }`, plugin );
	}

	files.set(
		'.cursor-plugin/marketplace.json',
		json( {
			name: app.name,
			owner: { name: app.author.name },
			metadata: { description: app.tagline },
			plugins: MODES.map( ( mode ) => ( {
				name: pluginName( config, mode ),
				source: `${ base }/${ pluginName( config, mode ) }`,
				description: describe( config, mode ),
			} ) ),
		} )
	);
	return files;
}
