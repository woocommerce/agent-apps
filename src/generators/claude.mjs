import { pluginName, proxyLauncher } from '../lib/config.mjs';
import { addUnder, json } from '../lib/files.mjs';
import { MODES, describe, displayName, icons, proxyEnv, readme } from '../lib/package.mjs';
import { packageSkills } from '../lib/skills.mjs';

/**
 * Claude plugins (Claude Code, Cowork, claude.ai chat, Claude Desktop): one plugin per mode.
 *
 * @param {object} config Manifest.
 * @param {string} id     Platform id.
 * @return {Map<string, Buffer|string>} Files keyed by repository-relative path.
 */
export default function generate( config, id ) {
	const { app } = config;
	const base = config.platforms[ id ].package;
	const files = new Map();
	const ref = ( field ) => `\${user_config.${ field.key }}`;

	for ( const mode of MODES ) {
		const name = pluginName( config, mode );
		const plugin = new Map();
		const fields = config.modes[ mode ].fields;
		const userConfig = {};
		for ( const field of fields ) {
			userConfig[ field.key ] = {
				type: 'string',
				title: field.title,
				description: field.description,
				required: true,
				...( field.secret ? { sensitive: true } : {} ),
			};
		}
		plugin.set(
			'.claude-plugin/plugin.json',
			json( {
				name,
				displayName: displayName( config, mode ),
				version: app.version,
				description: describe( config, mode ),
				author: app.author,
				homepage: app.homepage,
				repository: app.repository,
				license: app.license,
				keywords: app.keywords,
				icon: './assets/icon.png',
				documentationUrl: app.urls.documentation,
				supportUrl: app.urls.support,
				privacyPolicyUrl: app.urls.privacy,
				termsOfServiceUrl: app.urls.terms,
				// What the plugin reaches. A self-hosted store's own address is not known in advance.
				network: { hosts: mode === 'hosted' ? [ new URL( config.modes.hosted.server.url ).hostname ] : [ 'registry.npmjs.org' ] },
				...( fields.length ? { userConfig } : {} ),
			} )
		);
		const server =
			mode === 'hosted'
				? { type: 'http', url: config.modes.hosted.server.url }
				: { command: proxyLauncher( config ).command, args: proxyLauncher( config ).args, env: proxyEnv( config, ref ) };
		plugin.set( '.mcp.json', json( { mcpServers: { [ config.modes[ mode ].server.name ]: server } } ) );
		plugin.set( 'README.md', readme( config, id, { title: `${ displayName( config, mode ) } for Claude`, modes: [ mode ] } ) );
		addUnder( plugin, '', icons( config, [ 'png' ] ) );
		addUnder( plugin, 'skills', packageSkills( config, [ id ], mode ) );
		addUnder( files, `${ base }/${ name }`, plugin );
	}

	files.set(
		'.claude-plugin/marketplace.json',
		json( {
			name: app.name,
			owner: { name: app.author.name, url: app.author.url },
			metadata: { description: app.tagline, version: app.version },
			plugins: MODES.map( ( mode ) => ( {
				name: pluginName( config, mode ),
				source: `./${ base }/${ pluginName( config, mode ) }`,
				description: describe( config, mode ),
			} ) ),
		} )
	);
	return files;
}
