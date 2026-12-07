import { addUnder, json } from '../lib/files.mjs';
import { describe, readme } from '../lib/package.mjs';
import { packageSkills } from '../lib/skills.mjs';

/**
 * Portable Agent Plugins 1.0.0 package (Copilot, VS Code, Kiro and others): skills only.
 *
 * The format forbids placeholders in a remote URL and secrets in the package, so it cannot
 * carry a per-store connection. Each client adds the store in its own MCP settings.
 *
 * @param {object} config Manifest.
 * @param {string} id     Platform id.
 * @return {Map<string, Buffer|string>} Files keyed by repository-relative path.
 */
export default function generate( config, id ) {
	const { app } = config;
	const dir = `${ config.platforms[ id ].package }/${ app.name }`;
	const files = new Map();
	const plugin = new Map();
	// Clients that install this package get their own section in the connect skill.
	const clients = Object.entries( config.platforms )
		.filter( ( [ , platform ] ) => platform.status === 'covered' && platform.uses === id )
		.map( ( [ key ] ) => key );

	plugin.set(
		'plugin.json',
		json( {
			$schema: 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json',
			name: app.name,
			version: app.version,
			description: describe( config, null ),
			author: app.author,
			homepage: app.homepage,
			repository: app.repository,
			license: app.license,
			keywords: app.keywords,
		} )
	);
	plugin.set( 'README.md', readme( config, id, { title: `${ app.displayName } (Agent Plugins)` } ) );
	addUnder( plugin, 'skills', packageSkills( config, [ ...clients, id ] ) );
	addUnder( files, dir, plugin );

	// Copilot CLI looks for a marketplace here.
	files.set(
		'.github/plugin/marketplace.json',
		json( {
			name: app.name,
			owner: { name: app.author.name },
			metadata: { description: app.tagline, version: app.version },
			plugins: [ { name: app.name, description: describe( config, null ), version: app.version, source: `./${ dir }` } ],
		} )
	);
	return files;
}
