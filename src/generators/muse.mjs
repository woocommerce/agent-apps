import { addUnder, json } from '../lib/files.mjs';
import { describe, readme } from '../lib/package.mjs';
import { packageSkills } from '../lib/skills.mjs';

/**
 * Muse Code plugin: skills only.
 *
 * A plugin's MCP entry cannot carry headers, environment or sign-in, so the store is added
 * to the person's own settings with `muse mcp add` (see the connect skill).
 *
 * @param {object} config Manifest.
 * @param {string} id     Platform id.
 * @return {Map<string, Buffer|string>} Files keyed by repository-relative path.
 */
export default function generate( config, id ) {
	const { app } = config;
	const files = new Map();
	const plugin = new Map();

	plugin.set(
		'.muse-plugin/plugin.json',
		json( {
			schemaVersion: 1,
			name: app.name,
			displayName: app.displayName,
			version: app.version,
			description: describe( config, null ),
			compat: { source: 'native', manifestDir: '.muse-plugin' },
			capabilities: {
				skills: config.skills.map( ( skill ) => ( { id: skill, path: `skills/${ skill }/SKILL.md`, enabledDefault: true } ) ),
				commands: [],
				hooks: [],
				mcpServers: [],
				reminders: [],
			},
		} )
	);
	plugin.set( 'README.md', readme( config, id, { title: `${ app.displayName } for Muse Code` } ) );
	addUnder( plugin, 'skills', packageSkills( config, [ id ] ) );
	addUnder( files, `${ config.platforms[ id ].package }/${ app.name }`, plugin );
	return files;
}
