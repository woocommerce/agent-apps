import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadConfig } from '../src/lib/config.mjs';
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
		assert.match( guide, /WooCommerce > Settings > WooCommerce AI/, id );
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
	}
} );
