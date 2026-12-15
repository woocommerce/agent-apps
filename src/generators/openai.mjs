import { forPlatform } from '../lib/config.mjs';
import { addUnder, json } from '../lib/files.mjs';
import { MODES, describe, describeLong, describeShort, icons, readme } from '../lib/package.mjs';
import { packageSkills } from '../lib/skills.mjs';

const PLUGIN_SCHEMA = 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json';
const MCP_SCHEMA = 'https://agent-plugins.org/schemas/1.0.0/mcp.schema.json';

/**
 * ChatGPT and Codex plugins.
 *
 * `woocommerce` is the directory plugin: one remote server with OAuth. Its URL is the fixed Hosted
 * address when the manifest lists this platform under `modes.hosted.fixed`, otherwise a plugin
 * template with a per-store URL.
 * `woocommerce-codex` is skills only, for Codex, where the server is added with `codex mcp add`
 * (Codex has no install-time prompt for a secret).
 *
 * @param {object} config Manifest.
 * @param {string} id     Platform id.
 * @return {Map<string, Buffer|string>} Files keyed by repository-relative path.
 */
export default function generate( config, id ) {
	config = forPlatform( config, id );
	const { app } = config;
	const base = config.platforms[ id ].package;
	const hosted = config.modes.hosted.server;
	const files = new Map();

	// The directory plugin has the Hosted connection only, so its copy and capabilities follow Hosted's limits.
	const manifest = ( name, hostedOnly = false ) => ( {
		$schema: PLUGIN_SCHEMA,
		name,
		version: app.version,
		description: describe( config, hostedOnly ? 'hosted' : null ),
		author: app.author,
		homepage: app.homepage,
		repository: app.repository,
		license: app.license,
		keywords: app.keywords,
		extensions: {
			'com.openai': {
				onboardingSkill: './skills/connect-store/SKILL.md',
				interface: {
					displayName: app.displayName,
					shortDescription: describeShort( config, hostedOnly ? [ 'hosted' ] : MODES ),
					longDescription: describeLong( config, { modes: hostedOnly ? [ 'hosted' ] : MODES } ),
					developerName: app.publisher,
					category: app.category,
					capabilities: hostedOnly && config.modes.hosted.limited && ! config.modes.hosted.limited.writes ? [ 'Read' ] : [ 'Read', 'Write' ],
					websiteURL: app.homepage,
					supportURL: app.urls.support,
					privacyPolicyURL: app.urls.privacy,
					termsOfServiceURL: app.urls.terms,
					defaultPrompt: app.starterPrompts,
					brandColor: app.brandColor,
					composerIcon: './assets/icon.png',
					logo: './assets/icon.png',
				},
			},
		},
	} );

	const directory = new Map();
	directory.set( 'plugin.json', json( manifest( app.name, true ) ) );
	directory.set(
		'mcp.json',
		json( {
			$schema: MCP_SCHEMA,
			mcpServers: {
				[ hosted.name ]: {
					type: 'streamable-http',
					// Without a fixed address: a concrete example that matches the template; each merchant supplies their own on activation.
					url: hosted.url ?? hosted.urlExample,
					extensions: {
						'com.openai': {
							...( hosted.url ? {} : { urlTemplates: [ hosted.urlTemplate ] } ),
							auth: { type: 'oauth', client: { mode: 'dcr' } },
						},
					},
				},
			},
		} )
	);
	directory.set( 'README.md', readme( config, id, { title: `${ app.displayName } for ChatGPT`, modes: [ 'hosted' ] } ) );
	addUnder( directory, '', icons( config, [ 'png' ] ) );
	addUnder( directory, 'skills', packageSkills( config, [ id ] ) );
	addUnder( files, `${ base }/${ app.name }`, directory );

	const codexName = `${ app.name }-codex`;
	const codex = new Map();
	codex.set( 'plugin.json', json( manifest( codexName ) ) );
	codex.set( 'README.md', readme( config, id, { title: `${ app.displayName } for Codex` } ) );
	addUnder( codex, '', icons( config, [ 'png' ] ) );
	addUnder( codex, 'skills', packageSkills( config, [ id ] ) );
	addUnder( files, `${ base }/${ codexName }`, codex );

	files.set(
		'.agents/plugins/marketplace.json',
		json( {
			name: app.name,
			interface: { displayName: app.displayName },
			plugins: [
				{
					name: codexName,
					source: { source: 'local', path: `./${ base }/${ codexName }` },
					policy: { installation: 'AVAILABLE', authentication: 'ON_USE' },
					category: app.category,
				},
			],
		} )
	);
	return files;
}
