import { pluginName, proxyLauncher } from '../lib/config.mjs';
import { addUnder, json } from '../lib/files.mjs';
import { MODES, describe, displayName, proxyEnv, readme } from '../lib/package.mjs';
import { packageSkills } from '../lib/skills.mjs';

/**
 * Gemini CLI extensions: one per mode. The folder name equals the extension name.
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
		const extension = new Map();
		const server =
			mode === 'hosted'
				? { url: config.modes.hosted.server.url, type: 'http' }
				: { command: proxyLauncher( config ).command, args: proxyLauncher( config ).args, env: proxyEnv( config, ref ) };
		extension.set(
			'gemini-extension.json',
			json( {
				name,
				version: app.version,
				description: describe( config, mode ),
				mcpServers: { [ config.modes[ mode ].server.name ]: server },
				...( fields.length
					? {
							settings: fields.map( ( field ) => ( {
								name: field.title,
								description: field.description,
								envVar: field.env,
								sensitive: field.secret,
							} ) ),
					  }
					: {} ),
			} )
		);
		extension.set( 'README.md', readme( config, id, { title: `${ displayName( config, mode ) } for Gemini CLI`, modes: [ mode ] } ) );
		addUnder( extension, 'skills', packageSkills( config, [ id ], mode ) );
		addUnder( files, `${ config.platforms[ id ].package }/${ name }`, extension );
	}
	return files;
}
