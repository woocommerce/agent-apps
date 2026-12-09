// Signs in to the WordPress.com MCP server the way an MCP client does (dynamic registration, PKCE,
// browser approval) and saves the access token to a file outside the repository.
// Usage: node e2e/hosted-login.mjs <token file>
//    or: node e2e/hosted-login.mjs <resource URL> <token file>
import http from 'node:http';
import crypto from 'node:crypto';
import { rmSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { loadConfig } from '../src/lib/config.mjs';
const AS = 'https://public-api.wordpress.com/oauth2-1';
const defaultResource = loadConfig().modes.hosted.server.url;
const hasUrl = /^https:\/\//.test( process.argv[ 2 ] ?? '' );
const resource = hasUrl ? process.argv[ 2 ] : defaultResource;
const out = hasUrl ? process.argv[ 3 ] : process.argv[ 2 ];
if ( ! /^https:\/\//.test( resource ?? '' ) || ! out ) { console.error( 'Usage: node e2e/hosted-login.mjs [<resource URL>] <token file>' ); process.exit( 2 ); }
const port = 8765;
const redirect = `http://127.0.0.1:${ port }/callback`;
const reg = await ( await fetch( `${ AS }/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify( { client_name: 'WooCommerce agent apps e2e', redirect_uris: [ redirect ], grant_types: [ 'authorization_code', 'refresh_token' ], response_types: [ 'code' ], token_endpoint_auth_method: 'none' } ) } ) ).json();
if ( ! reg.client_id ) { console.error( 'registration failed', JSON.stringify( reg ).slice( 0, 300 ) ); process.exit( 1 ); }
const verifier = crypto.randomBytes( 48 ).toString( 'base64url' );
const challenge = crypto.createHash( 'sha256' ).update( verifier ).digest( 'base64url' );
const state = crypto.randomBytes( 12 ).toString( 'hex' );
const url = `${ AS }/authorize?` + new URLSearchParams( { response_type: 'code', client_id: reg.client_id, redirect_uri: redirect, code_challenge: challenge, code_challenge_method: 'S256', state, resource } );
const server = http.createServer( async ( req, res ) => {
	let u;
	try {
		u = new URL( req.url, redirect );
	} catch {
		res.end();
		return;
	}
	if ( u.pathname !== '/callback' ) { res.end(); return; }
	// A request that is not our own callback is ignored, so a stray local request cannot end the sign-in.
	if ( u.searchParams.get( 'state' ) !== state ) { res.end(); return; }
	if ( ! u.searchParams.get( 'code' ) ) { res.end( 'Sign-in was not approved. You can close this tab.' ); console.error( 'denied:', u.searchParams.get( 'error' ) ?? 'no code' ); process.exit( 1 ); }
	const tok = await ( await fetch( `${ AS }/token`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams( { grant_type: 'authorization_code', code: u.searchParams.get( 'code' ), redirect_uri: redirect, client_id: reg.client_id, code_verifier: verifier, resource } ) } ) ).json();
	res.end( tok.access_token ? 'Approved. You can close this tab.' : 'Token exchange failed.' );
	if ( ! tok.access_token ) { console.error( 'token failed', JSON.stringify( tok ).slice( 0, 300 ) ); process.exit( 1 ); }
	// Always a new file, created owner-only: an existing one would keep its old permissions while the token is written.
	rmSync( out, { force: true } );
	writeFileSync( out, tok.access_token, { mode: 0o600, flag: 'wx' } );
	console.log( 'token saved' );
	process.exit( 0 );
} ).listen( port, '127.0.0.1', () => { console.log( `Waiting for approval in the browser. If it does not open, visit:\n${ url }` ); spawn( 'open', [ url ], { stdio: 'ignore' } ).on( 'error', () => {} ); } );
setTimeout( () => { console.error( 'timed out waiting for approval' ); process.exit( 2 ); }, 9 * 60 * 1000 );
