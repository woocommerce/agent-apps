import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { ROOT, loadConfig } from '../src/lib/config.mjs';
import { connectGuide, guideIds } from '../src/lib/docs.mjs';
import { connectSections, context, render, sections } from '../src/lib/templates.mjs';

const config = loadConfig();

test( 'render fills dotted paths and refuses unknown ones', () => {
	assert.equal( render( 'Run {{ proxy.spec }}', context( config ) ), 'Run @automattic/mcp-wordpress-remote@0.5.6' );
	assert.throws( () => render( '{{nope.nothing}}', context( config ) ), /unknown value/ );
} );

test( 'sections splits on markers', () => {
	assert.deepEqual( sections( '<!-- section: a -->\none\n\n<!-- section: b-c -->\ntwo\n' ), { a: 'one', 'b-c': 'two' } );
} );

test( 'every platform that is not blocked has install, hosted and self-hosted steps', () => {
	for ( const id of guideIds( config ) ) {
		const parts = connectSections( config, id );
		for ( const key of [ 'install', 'hosted', 'self-hosted' ] ) {
			assert.ok( parts[ key ]?.length > 20, `src/templates/connect/${ id }.md lacks a "${ key }" section` );
		}
	}
} );

test( 'connect guides walk the merchant through the store-side steps and a read-only check', () => {
	for ( const id of guideIds( config ) ) {
		const guide = connectGuide( config, id );
		assert.match( guide, /WooCommerce > Settings > AI tools/, id );
		assert.match( guide, /https:\/\/public-api\.wordpress\.com\/wpcom\/v2\/woo-chatgpt-mcp\/v1/, id );
		assert.match( guide, /MCP Adapter/, id );
		assert.match( guide, /Shop manager/, id );
		assert.match( guide, /Application Passwords/, id );
		assert.match( guide, /Connected to \*\*Example Store\*\*: 42 products/, id );
		assert.doesNotMatch( guide, /\{\{|\}\}/, `${ id } has an unrendered placeholder` );
	}
} );

test( 'no guide tells a merchant to put a password in a chat or on a command line', () => {
	for ( const id of guideIds( config ) ) {
		const guide = connectGuide( config, id );
		assert.doesNotMatch( guide, /-e ['"]?WP_API_PASSWORD=[^$'\s]/, `${ id } passes the password as a literal argument` );
		assert.doesNotMatch( guide, /--env WP_API_PASSWORD=[^$]/, id );
		assert.doesNotMatch( guide, /['"]USERNAME:APPLICATION PASSWORD['"]\s*(\||\))/, `${ id } puts the password inside a command, where shell history keeps it` );
		assert.doesNotMatch( guide, /(in|or) your own shell/, `${ id } sends the password to the shell profile` );
		if ( /export WP_API_PASSWORD=|shell profile/.test( guide ) ) {
			assert.match( guide, /chmod 700 ~\/\.woocommerce-assistant/, `${ id } stores the password in a file without making it private` );
			assert.doesNotMatch( guide, /Put the three values in your shell profile/, id );
		}
	}
} );

test( 'the general connect steps name the same bridge and settings as the packages', () => {
	const general = readFileSync( path.join( ROOT, 'skills', 'connect-store', 'references', 'this-platform.md' ), 'utf8' );
	assert.ok( general.includes( context( config ).proxy.spec ), 'skills/connect-store/references/this-platform.md names another bridge version' );
	assert.match( general, /OAUTH_ENABLED/ );
} );
