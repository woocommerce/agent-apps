import { json } from '../lib/files.mjs';

/**
 * MCP Registry entry: one server with two remotes, one per mode.
 *
 * @param {object} config Manifest.
 * @param {string} id     Platform id.
 * @return {Map<string, Buffer|string>} Files keyed by repository-relative path.
 */
export default function generate( config, id ) {
	const { app } = config;
	const hosted = config.modes.hosted.server;
	const selfHosted = config.modes[ 'self-hosted' ].server;
	const domain = new URL( app.homepage ).hostname.split( '.' ).reverse().join( '.' );
	const files = new Map();

	files.set(
		`${ config.platforms[ id ].package }/server.json`,
		json( {
			$schema: 'https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json',
			name: `${ domain }/${ app.name }`,
			title: app.displayName,
			description: app.registryDescription,
			version: app.version,
			websiteUrl: app.homepage,
			repository: { url: app.repository, source: 'github' },
			remotes: [
				{
					type: 'streamable-http',
					url: hosted.urlTemplate,
					variables: {
						site: {
							description: `Hosted (store connected to WordPress.com${ config.modes.hosted.limited ? ', read-only today' : '' }): your store address without https://, for example example.com.`,
							isRequired: true,
						},
					},
				},
				{
					type: 'streamable-http',
					url: `https://{store_domain}${ selfHosted.endpointPath }`,
					variables: {
						store_domain: {
							description: 'Self-hosted: your store address without https://, for example example.com.',
							isRequired: true,
						},
					},
					headers: [
						{
							name: 'Authorization',
							description: 'The word Basic, a space, then base64 of "username:application password" for the WordPress user you created for your assistant.',
							isRequired: true,
							isSecret: true,
						},
					],
				},
			],
		} )
	);
	return files;
}
