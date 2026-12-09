import { pluginName, proxyLauncher } from '../lib/config.mjs';
import { addUnder, json } from '../lib/files.mjs';
import { MODES, describe, displayName, icons, proxyEnv, readme } from '../lib/package.mjs';
import { packageSkills } from '../lib/skills.mjs';

const SERVER_NAME = 'woo';

/**
 * Antigravity plugins: one per mode.
 *
 * @param {object} config Manifest.
 * @param {string} id     Platform id.
 * @return {Map<string, Buffer|string>} Files keyed by repository-relative path.
 */
export default function generate( config, id ) {
	const { app } = config;
	const files = new Map();
	const ref = ( field ) => `\${${ field.env }}`;

	for ( const mode of MODES ) {
		const name = pluginName( config, mode );
		const fields = config.modes[ mode ].fields;
		const plugin = new Map();
		plugin.set(
			'plugin.json',
			json( {
				$schema: 'https://antigravity.google/schemas/v1/plugin.json',
				name,
				displayName: displayName( config, mode ),
				description: describe( config, mode ),
				version: app.version,
				logo: 'assets/logo.svg',
				suggestedPrompts: app.starterPrompts,
				author: app.author,
				homepage: app.homepage,
				repository: app.repository,
				license: app.license,
				keywords: app.keywords,
			} )
		);
		const variables = fields.map( ( field ) => ( { name: field.env, title: field.title, description: field.description } ) );
		const server =
			mode === 'hosted'
				? { serverUrl: config.modes.hosted.server.url }
				: { command: proxyLauncher( config ).command, args: proxyLauncher( config ).args, env: proxyEnv( config, ref ), variables };
		// Antigravity prefixes tool names with `mcp_<plugin>_<server>_` and drops tools whose full
		// name passes 64 characters, so the server name is kept short here.
		plugin.set( 'mcp_config.json', json( { mcpServers: { [ SERVER_NAME ]: server } } ) );
		plugin.set( 'README.md', readme( config, id, { title: `${ displayName( config, mode ) } for Antigravity`, modes: [ mode ] } ) );
		addUnder( plugin, '', icons( config, [ 'svg' ], 'logo' ) );
		addUnder( plugin, 'skills', packageSkills( config, [ id ], mode ) );
		addUnder( files, `${ config.platforms[ id ].package }/${ name }`, plugin );
	}
	return files;
}
