import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkOpenAiServer, checkOpenAiTemplate, checkPinnedLaunchers, checkPlaceholders, checkSkill, checkSkills, scanSecrets } from '../src/lib/checks.mjs';

const skill = ( frontmatter, body = 'Do the thing.' ) => `---\n${ frontmatter }\n---\n\n${ body }\n`;

test( 'a valid skill passes', () => {
	assert.deepEqual( checkSkill( 'orders', skill( 'name: orders\ndescription: Reads orders.' ) ), [] );
} );

test( 'skill problems are reported', () => {
	assert.match( checkSkill( 'orders', skill( 'name: Orders\ndescription: x' ) )[ 0 ], /lowercase/ );
	assert.match( checkSkill( 'orders', skill( 'name: other\ndescription: x' ) )[ 0 ], /must equal the folder name/ );
	assert.match( checkSkill( 'orders', skill( 'name: orders\ndescription: x\nversion: 1' ) )[ 0 ], /not in the specification/ );
	assert.match( checkSkill( 'orders', skill( 'name: orders\ndescription: Reads: writes' ) )[ 0 ], /not valid YAML/ );
	assert.match( checkSkill( 'orders', skill( `name: orders\ndescription: ${ 'x'.repeat( 1025 ) }` ) )[ 0 ], /1 to 1024/ );
} );

test( 'a skill that points at a reference file it does not carry is reported', () => {
	const files = new Map( [ [ 'orders/SKILL.md', skill( 'name: orders\ndescription: x', 'Read `references/store-tools.md`.' ) ] ] );
	assert.match( checkSkills( files )[ 0 ], /references\/store-tools.md/ );
	files.set( 'orders/references/store-tools.md', 'x' );
	assert.deepEqual( checkSkills( files ), [] );
} );

test( 'undeclared placeholders are reported', () => {
	assert.deepEqual( checkPlaceholders( { url: '${A}', env: { B: '${B}' } }, [ 'A', 'B' ] ), [] );
	assert.match( checkPlaceholders( { url: '${A}/${C}' }, [ 'A' ] )[ 0 ], /\$\{C\}/ );
	assert.match( checkPlaceholders( { url: '${user_config.site}' }, [], /\$\{user_config\.(\w+)\}/g )[ 0 ], /site/ );
} );

test( 'unpinned launchers are reported', () => {
	assert.deepEqual( checkPinnedLaunchers( { s: { command: 'npx', args: [ '-y', '@a/b@1.2.3' ] } } ), [] );
	assert.equal( checkPinnedLaunchers( { s: { command: 'npx', args: [ '-y', '@a/b@latest' ] } } ).length, 1 );
	assert.equal( checkPinnedLaunchers( { s: { command: 'npx', args: [ '-y', '@a/b' ] } } ).length, 1 );
} );

test( 'credential-shaped text is caught, placeholders are not', () => {
	const clean = new Map( [ [ 'a.md', 'export WP_API_PASSWORD="YOUR APPLICATION PASSWORD"\nAuthorization: Basic ${VAR}' ] ] );
	assert.deepEqual( scanSecrets( clean ), [] );
	assert.equal( scanSecrets( new Map( [ [ 'a.md', 'abcd EFGH ijkl MNOP qrst UVWX' ] ] ) ).length, 1 );
	assert.equal( scanSecrets( new Map( [ [ 'a.json', '"Authorization": "Basic YWktYXNzaXN0YW50OmFiY2QgZWZnaA=="' ] ] ) ).length, 1 );
} );

test( 'an OpenAI plugin template must be OAuth and match its example URL', () => {
	const server = { url: 'https://h.example/sites/shop.example/mcp', extensions: { 'com.openai': { urlTemplates: [ 'https://h.example/sites/{site}/mcp' ], auth: { type: 'oauth' } } } };
	assert.deepEqual( checkOpenAiTemplate( server ), [] );
	assert.equal( checkOpenAiTemplate( { ...server, url: 'https://other.example/mcp' } ).length, 1 );
	server.extensions[ 'com.openai' ].auth.type = 'api_key';
	assert.match( checkOpenAiTemplate( server )[ 0 ], /oauth/ );
} );

test( 'an OpenAI fixed remote server must use OAuth and a concrete https URL', () => {
	const server = { url: 'https://h.example/mcp/v1', extensions: { 'com.openai': { auth: { type: 'oauth', client: { mode: 'dcr' } } } } };
	assert.deepEqual( checkOpenAiServer( server ), [] );
	assert.match( checkOpenAiServer( { ...server, url: 'https://h.example/sites/{site}/mcp' } )[ 0 ], /fixed https URL/ );
	assert.match( checkOpenAiServer( { ...server, extensions: { 'com.openai': { auth: { type: 'api_key' } } } } )[ 0 ], /oauth/ );
} );
