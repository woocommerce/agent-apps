import { pluginName } from '../lib/config.mjs';
import { addUnder, json } from '../lib/files.mjs';
import { describe, displayName, icons, proxyEnv, readme } from '../lib/package.mjs';

/**
 * Claude Desktop extension (.mcpb) for the self-hosted mode.
 *
 * Bundles are local servers only, and their dependencies must be inside the bundle, so the
 * stdio bridge is installed into server/node_modules by `pnpm pack:mcpb` rather than run with npx.
 *
 * @param {object} config Manifest.
 * @param {string} id     Platform id.
 * @return {Map<string, Buffer|string>} Files keyed by repository-relative path.
 */
export default function generate( config, id ) {
	const { app } = config;
	const mode = 'self-hosted';
	const name = pluginName( config, mode );
	const { proxy } = config.modes[ mode ].server;
	const entry = `server/node_modules/${ proxy.package }/dist/proxy.js`;
	const files = new Map();
	const bundle = new Map();

	const userConfig = {};
	for ( const field of config.modes[ mode ].fields ) {
		userConfig[ field.key ] = {
			type: 'string',
			title: field.title,
			description: field.description,
			required: true,
			...( field.secret ? { sensitive: true } : {} ),
		};
	}

	bundle.set(
		'manifest.json',
		json( {
			manifest_version: '0.3',
			name,
			display_name: displayName( config, mode ),
			version: app.version,
			description: app.shortDescription,
			long_description: describe( config, mode, { skills: false } ),
			author: app.author,
			repository: { type: 'git', url: app.repository },
			homepage: app.homepage,
			documentation: app.urls.documentation,
			support: app.urls.support,
			icon: 'assets/icon.png',
			server: {
				type: 'node',
				entry_point: entry,
				mcp_config: {
					command: 'node',
					args: [ `\${__dirname}/${ entry }` ],
					env: proxyEnv( config, ( field ) => `\${user_config.${ field.key }}` ),
				},
			},
			user_config: userConfig,
			keywords: app.keywords,
			license: app.license,
			privacy_policies: [ app.urls.privacy ],
			compatibility: { platforms: [ 'darwin', 'win32' ], runtimes: { node: '>=18.0.0' } },
		} )
	);
	bundle.set(
		'server/package.json',
		json( {
			name: `${ name }-server`,
			version: app.version,
			private: true,
			description: 'Pins the stdio bridge that is bundled into the extension.',
			license: app.license,
			dependencies: { [ proxy.package ]: proxy.version },
		} )
	);
	bundle.set( '.mcpbignore', [ 'README.md', 'server/package-lock.json', '' ].join( '\n' ) );
	bundle.set(
		'README.md',
		readme( config, id, {
			title: `${ displayName( config, mode ) } for Claude Desktop`,
			modes: [ mode ],
			note: 'To build the `.mcpb` file from this folder run `pnpm pack:mcpb` at the repository root. It installs the pinned bridge into `server/node_modules` and packs the bundle into `dist/`.',
		} )
	);
	addUnder( bundle, '', icons( config, [ 'png' ] ) );
	addUnder( files, `${ config.platforms[ id ].package }/${ name }`, bundle );
	return files;
}
