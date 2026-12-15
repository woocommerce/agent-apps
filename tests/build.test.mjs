import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { build, generateAll } from '../src/build.mjs';
import { ROOT, loadConfig, pluginName } from '../src/lib/config.mjs';
import { checkPinnedLaunchers, scanSecrets } from '../src/lib/checks.mjs';

const config = loadConfig();
const files = await generateAll( config );
const json = ( rel ) => JSON.parse( files.get( rel ).toString() );

test( 'the committed output matches what the manifest generates', async () => {
	const { diffs } = await build( true );
	assert.deepEqual( diffs, [], 'run `pnpm build:all` and commit the result' );
} );

test( 'generation is deterministic', async () => {
	const again = await generateAll( config );
	assert.deepEqual( [ ...again.keys() ], [ ...files.keys() ] );
	for ( const [ rel, content ] of files ) {
		assert.equal( again.get( rel ).toString(), content.toString(), rel );
	}
} );

test( 'every ready platform has a package, a connect guide and a submission kit', () => {
	for ( const [ id, platform ] of Object.entries( config.platforms ) ) {
		if ( platform.status === 'ready' ) {
			assert.ok( [ ...files.keys() ].some( ( rel ) => rel.startsWith( platform.package ) ), `${ id } generated nothing` );
			assert.ok( files.has( `docs/submission/${ id }.md` ), id );
		}
		assert.equal( files.has( `docs/connect/${ id }.md` ), platform.status !== 'blocked', id );
	}
} );

test( 'every package folder carries the license text', () => {
	const folders = new Set( [ ...files.keys() ].filter( ( rel ) => rel.startsWith( 'platforms/' ) && rel.split( '/' ).length > 3 ).map( ( rel ) => rel.split( '/' ).slice( 0, 3 ).join( '/' ) ) );
	assert.ok( folders.size >= 10 );
	for ( const folder of folders ) {
		assert.match( files.get( `${ folder }/LICENSE` ).toString(), /GNU GENERAL PUBLIC LICENSE/, folder );
	}
	const standalone = [ ...files.keys() ].filter( ( rel ) => /^skills\/[^/]+\/SKILL\.md$/.test( rel ) ).map( ( rel ) => rel.slice( 0, -'/SKILL.md'.length ) );
	assert.ok( standalone.length >= 7 );
	for ( const folder of standalone ) {
		assert.ok( files.has( `${ folder }/LICENSE` ), folder );
	}
} );

test( 'docs/platforms.md lists every target with its status', () => {
	const doc = files.get( 'docs/platforms.md' );
	for ( const platform of Object.values( config.platforms ) ) {
		assert.ok( doc.includes( `## ${ platform.name }` ), platform.name );
	}
} );

test( 'the Hosted limits show in the guides and kits only while they are set', async () => {
	const limited = structuredClone( config );
	limited.modes.hosted.limited = { since: '2026-01-01', reason: 'Reason.', merchant: 'Merchant note.', description: 'Read copy.', longDescription: 'Long read copy.', shortDescription: 'Short read copy.' };
	const lifted = structuredClone( config );
	delete lifted.modes.hosted.limited;
	const on = await generateAll( limited );
	const off = await generateAll( lifted );
	for ( const rel of [ 'docs/platforms.md', 'docs/connect/cursor.md', 'docs/submission/cursor.md' ] ) {
		assert.match( on.get( rel ).toString(), /limited since 2026-01-01|has limits today/, rel );
		assert.doesNotMatch( off.get( rel ).toString(), /limited since|has limits today|Read-only for now/, rel );
	}
} );

test( 'a Hosted-only package says it is read-only and claims no write while Hosted is limited', async () => {
	const limited = structuredClone( config );
	limited.modes.hosted.limited = { since: '2026-01-01', reason: 'Reason.', merchant: 'Merchant note.', description: 'Read copy.', longDescription: 'Long read copy.', shortDescription: 'Short read copy.' };
	// The ChatGPT package is on the fixed address, so it follows that address's limits.
	limited.modes.hosted.fixed.limited = { ...limited.modes.hosted.limited, label: 'Limited.' };
	const lifted = structuredClone( config );
	delete lifted.modes.hosted.limited;
	delete lifted.modes.hosted.fixed.limited;
	const on = await generateAll( limited );
	const off = await generateAll( lifted );
	const chatgpt = ( files ) => JSON.parse( files.get( `platforms/openai/${ config.app.name }/plugin.json` ).toString() );
	const ui = ( files ) => chatgpt( files ).extensions[ 'com.openai' ].interface;
	assert.deepEqual( ui( on ).capabilities, [ 'Read' ] );
	assert.match( ui( on ).longDescription, /^Long read copy\. Merchant note\.$/ );
	assert.match( chatgpt( on ).description, /^Read copy\. Merchant note\./ );
	assert.doesNotMatch( chatgpt( on ).description + ui( on ).longDescription, /update products|create coupons|set up a coupon|self-hosted store/ );
	assert.equal( ui( on ).shortDescription, 'Short read copy.' );
	assert.equal( ui( off ).shortDescription, config.app.shortDescription );
	assert.doesNotMatch( on.get( 'docs/submission/openai.md' ).toString(), /application password|Manage orders/ );
	assert.match( on.get( 'platforms/agent-plugins/woocommerce/README.md' ).toString(), /has limits today.*Merchant note\./ );
	assert.match( on.get( 'docs/submission/grok-build.md' ).toString(), /instructions \(skills\) only/ );
	const bundle = `platforms/claude-desktop/${ pluginName( config, 'self-hosted' ) }`;
	assert.doesNotMatch( JSON.parse( on.get( `${ bundle }/manifest.json` ).toString() ).long_description, /waits for your yes/ );
	assert.doesNotMatch( on.get( `${ bundle }/README.md` ).toString(), /WordPress\.com \(Hosted\)|waits for you to confirm/ );
	assert.doesNotMatch( on.get( 'docs/submission/claude-desktop.md' ).toString(), /Hosted/ );
	assert.deepEqual( ui( off ).capabilities, [ 'Read', 'Write' ] );
	for ( const rel of [ `platforms/claude/${ pluginName( config, 'hosted' ) }/.claude-plugin/plugin.json`, `platforms/claude/${ pluginName( config, 'hosted' ) }/README.md` ] ) {
		assert.match( on.get( rel ).toString(), /Merchant note\./, rel );
		assert.doesNotMatch( off.get( rel ).toString(), /Merchant note\./, rel );
	}
	assert.doesNotMatch( on.get( `platforms/claude/${ pluginName( config, 'self-hosted' ) }/.claude-plugin/plugin.json` ).toString(), /Merchant note\./ );
} );

test( 'privacy notes describe what each package holds', () => {
	const kit = ( id ) => files.get( `docs/submission/${ id }.md` ).toString();
	assert.match( kit( 'claude' ), /instructions \(skills\) and connection settings/ );
	assert.match( kit( 'claude-desktop' ), /bundle contains connection settings and the bridge program/ );
	assert.match( kit( 'mcp-registry' ), /connection settings only/ );
	for ( const id of [ 'claude', 'claude-desktop', 'mcp-registry' ] ) {
		assert.match( kit( id ), /Shop manager role/, id );
		assert.doesNotMatch( kit( id ), /low-capability/, id );
	}
} );

test( 'the phases section lists what phase 2 adds, and goes away with the key', async () => {
	const doc = files.get( 'docs/platforms.md' ).toString();
	assert.match( doc, /## Phases/ );
	for ( const platform of Object.values( config.platforms ) ) {
		if ( platform.phase_2 ) {
			assert.ok( doc.includes( platform.phase_2 ), platform.name );
		}
	}
	assert.match( doc, /In neither phase:\*\* .*Muse.*Instinct/ );
	const done = structuredClone( config );
	delete done.phases;
	for ( const platform of Object.values( done.platforms ) ) {
		delete platform.phase_2;
	}
	assert.doesNotMatch( ( await generateAll( done ) ).get( 'docs/platforms.md' ).toString(), /## Phases|Phase 2/ );
} );

test( 'no generated file carries a credential, and every launcher is pinned', () => {
	assert.deepEqual( scanSecrets( files ), [] );
	for ( const [ rel, content ] of files ) {
		if ( rel.endsWith( '.json' ) ) {
			assert.deepEqual( checkPinnedLaunchers( JSON.parse( content.toString() ) ), [], rel );
		}
	}
} );

test( 'only the platforms listed for the fixed Hosted address use it, with its own limits', () => {
	const { fixed, server } = config.modes.hosted;
	const mcp = Object.values( json( `platforms/openai/${ config.app.name }/mcp.json` ).mcpServers )[ 0 ];
	assert.equal( mcp.url, fixed.url );
	assert.equal( mcp.extensions[ 'com.openai' ].urlTemplates, undefined );
	const ui = json( `platforms/openai/${ config.app.name }/plugin.json` ).extensions[ 'com.openai' ].interface;
	assert.deepEqual( ui.capabilities, [ 'Read', 'Write' ] );
	assert.match( ui.longDescription, /limited testing/ );
	for ( const [ rel, content ] of files ) {
		const uses = content.toString().includes( fixed.url );
		const allowed = /^(platforms\/openai\/|docs\/(connect|submission)\/(openai|dots)\.md$|docs\/platforms\.md$)/.test( rel );
		assert.ok( ! uses || allowed, `${ rel } names the fixed address` );
	}
	assert.equal( Object.values( json( 'platforms/mcp-registry/server.json' ).remotes )[ 0 ].url, server.urlTemplate );
	assert.ok( files.get( 'docs/connect/dots.md' ).toString().includes( fixed.url ) );
	assert.doesNotMatch( files.get( 'docs/platforms.md' ).toString(), /mentions Hosted has to say/ );
	assert.match( files.get( 'docs/submission/openai.md' ).toString(), /Any write through the fixed address/ );
	assert.match( files.get( 'docs/connect/openai.md' ).toString(), /WooCommerce > Settings > AI tools/ );
	assert.match( files.get( 'docs/platforms.md' ).toString(), /Limited testing\. Plugin with one fixed address/ );
} );

test( 'both modes point at the same two servers everywhere, never at a fork', () => {
	const hosted = config.modes.hosted.server;
	const endpoint = config.modes[ 'self-hosted' ].server.endpointPath;
	for ( const [ rel, content ] of files ) {
		const text = content.toString();
		for ( const url of text.match( /https:\/\/public-api\.wordpress\.com\/wpcom\/v2\/[^\s"'`)]+/g ) ?? [] ) {
			assert.ok( url === config.modes.hosted.fixed.url || url.replace( /\/sites\/[^/]+\//, '/sites/{site}/' ).startsWith( hosted.urlTemplate ), `${ rel }: ${ url }` );
		}
		for ( const path of text.match( /\/wp-json\/mcp\/[\w-]+/g ) ?? [] ) {
			assert.equal( path, endpoint, rel );
		}
	}
} );

test( 'secrets are collected through each platform\'s secret field', () => {
	const name = pluginName( config, 'self-hosted' );
	assert.equal( json( `platforms/claude/${ name }/.claude-plugin/plugin.json` ).userConfig.app_password.sensitive, true );
	assert.equal( json( `platforms/claude-desktop/${ name }/manifest.json` ).user_config.app_password.sensitive, true );
	assert.equal( json( `platforms/cursor/${ name }/.cursor-plugin/plugin.json` ).variables.properties.WP_API_PASSWORD.format, 'password' );
	assert.equal( json( `platforms/gemini-cli/${ name }/gemini-extension.json` ).settings.find( ( s ) => s.envVar === 'WP_API_PASSWORD' ).sensitive, true );
} );

test( 'every package carries all the skills, with its own connect steps', () => {
	const roots = new Set( [ ...files.keys() ].filter( ( rel ) => rel.includes( '/skills/connect-store/SKILL.md' ) && rel.startsWith( 'platforms/' ) ).map( ( rel ) => rel.replace( '/connect-store/SKILL.md', '' ) ) );
	assert.ok( roots.size >= 10 );
	for ( const root of roots ) {
		for ( const skill of config.skills ) {
			assert.ok( files.has( `${ root }/${ skill }/SKILL.md` ), `${ root }/${ skill }` );
			assert.ok( files.has( `${ root }/${ skill }/references/store-tools.md` ), `${ root }/${ skill }` );
		}
		const steps = files.get( `${ root }/connect-store/references/this-platform.md` ).toString();
		assert.match( steps, /Hosted/ );
		assert.match( steps, /Self-hosted/ );
		assert.doesNotMatch( steps, /general one/, `${ root } still has the generic connect steps` );
	}
} );

test( 'the Claude Desktop bundle is built from a lockfile that matches the pinned bridge', () => {
	const lock = JSON.parse( readFileSync( path.join( ROOT, 'src', 'mcpb', 'package-lock.json' ), 'utf8' ) );
	const wanted = json( `platforms/claude-desktop/${ pluginName( config, 'self-hosted' ) }/server/package.json` ).dependencies;
	assert.deepEqual( lock.packages[ '' ].dependencies, wanted, 'run `pnpm lock:mcpb` and commit src/mcpb/package-lock.json' );
	for ( const [ name, entry ] of Object.entries( lock.packages ) ) {
		if ( name ) {
			assert.ok( entry.integrity, `${ name } has no integrity hash` );
			assert.ok( entry.resolved.startsWith( 'https://registry.npmjs.org/' ), `${ name } does not resolve from the public npm registry` );
		}
	}
} );
