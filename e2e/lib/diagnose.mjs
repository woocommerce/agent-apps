/**
 * The connect-store skill's "find the failing step" table, as code.
 *
 * The end-to-end run breaks the store one step at a time and checks that what the store
 * really answers leads to the right row. If WordPress or the MCP Adapter changes an answer,
 * this fails and the table in skills/connect-store/SKILL.md needs the same change.
 */

/**
 * Send the first request an MCP client sends and describe the answer.
 *
 * @param {string} url     MCP endpoint.
 * @param {object} headers Request headers.
 * @return {Promise<{status: number, code: string, json: boolean, challenge: string}>} What came back.
 */
export async function probe( url, headers = {}, attempts = 5 ) {
	let response;
	try {
		response = await fetch( url, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', ...headers },
			body: JSON.stringify( { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'probe', version: '0' } } } ),
			redirect: 'manual',
		} );
	} catch ( error ) {
		// A web server that is restarting (for example right after a plugin was activated) drops the connection.
		if ( attempts > 1 ) {
			await new Promise( ( resolve ) => setTimeout( resolve, 2000 ) );
			return probe( url, headers, attempts - 1 );
		}
		return { status: 0, code: error.cause?.code ?? error.message, json: false, challenge: '' };
	}
	const text = await response.text();
	let code = '';
	let json = false;
	try {
		const body = JSON.parse( text );
		json = true;
		code = body.code ?? body.error ?? '';
	} catch {}
	return { status: response.status, code: String( code ), json, challenge: response.headers.get( 'www-authenticate' ) ?? '' };
}

/**
 * Map a probe result to the failing onboarding step.
 *
 * @param {'hosted'|'self-hosted'} mode   Connection mode.
 * @param {object}                 result From probe().
 * @return {string} Step id, or 'connected'.
 */
export function diagnose( mode, result ) {
	const { status, code, json } = result;
	if ( status >= 200 && status < 300 ) {
		return 'connected';
	}
	if ( status === 0 ) {
		return 'unreachable';
	}
	if ( mode === 'self-hosted' ) {
		if ( status === 404 ) {
			return json && code === 'rest_no_route' ? 'adapter-plugin' : 'permalinks';
		}
		if ( status === 401 || [ 'incorrect_password', 'invalid_username', 'rest_forbidden' ].includes( code ) ) {
			return 'credentials';
		}
		if ( status === 403 ) {
			return 'role';
		}
		if ( status === 410 ) {
			return 'old-address';
		}
	} else {
		if ( status === 404 ) {
			// WordPress.com does not know the address at all, or it does and the store's MCP server is not running.
			return code === 'invalid_site' ? 'not-a-connected-store' : 'mcp-server-off';
		}
		if ( status === 401 ) {
			return 'sign-in';
		}
		if ( status === 403 ) {
			// `unauthorized` before sign-in: not a connected store. After sign-in: the sign-in was for another store or account.
			return code === 'unauthorized' ? 'not-a-connected-store' : 'account';
		}
	}
	return 'unknown';
}

/**
 * Map a failed store call on a working connection to the failing step.
 *
 * @param {string} text Error text of the call.
 * @return {string} Step id.
 */
export function diagnoseCall( text ) {
	return /permission denied|not allowed|forbidden|insufficient/i.test( text ) ? 'role' : 'unknown';
}
