import { addUnder, json } from '../lib/files.mjs';
import { describe, icons, readme } from '../lib/package.mjs';
import { packageSkills } from '../lib/skills.mjs';

/**
 * Grok Build terminal plugin: skills only.
 *
 * The format has no settings form, and expansion of `${VAR}` inside a plugin's bundled
 * `.mcp.json` is undocumented, so the store is added with `grok mcp add` (see the connect skill).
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

	plugin.set(
		'.grok-plugin/plugin.json',
		json( {
			name: app.name,
			version: app.version,
			description: describe( config, null ),
			author: app.author,
			homepage: app.homepage,
			repository: app.repository,
			license: app.license,
			keywords: app.keywords,
			logo: 'assets/logo.svg',
		} )
	);
	plugin.set( 'README.md', readme( config, id, { title: `${ app.displayName } for Grok Build` } ) );
	addUnder( plugin, '', icons( config, [ 'svg' ], 'logo' ) );
	addUnder( plugin, 'skills', packageSkills( config, [ id ] ) );
	addUnder( files, dir, plugin );

	files.set(
		'.grok-plugin/marketplace.json',
		json( {
			name: app.name,
			description: app.tagline,
			owner: { name: app.author.name },
			plugins: [
				{
					name: app.name,
					description: describe( config, null ),
					category: 'productivity',
					source: { type: 'local', path: `./${ dir }` },
					homepage: app.homepage,
					keywords: app.keywords,
					domains: [ 'woocommerce.com' ],
				},
			],
		} )
	);
	return files;
}
