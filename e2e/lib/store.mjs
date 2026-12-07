import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { ROOT } from '../../src/lib/config.mjs';

const CONFIG = path.join( ROOT, 'e2e', 'store', '.wp-env.json' );

export const STORE_URL = process.env.E2E_STORE_URL ?? 'http://localhost:8891';
export const ASSISTANT = 'ai-assistant';
export const LOW_USER = 'e2e-subscriber';
export const SKU = 'E2E-MUG-1';

/**
 * Run a shell snippet inside the staging store's WP-CLI container.
 *
 * @param {string}  script     Shell commands (wp is on the PATH).
 * @param {boolean} allowFail  Return output instead of throwing on a non-zero exit.
 * @return {string} Trimmed stdout.
 */
export function wp( script, allowFail = false ) {
	const run = spawnSync( 'npx', [ 'wp-env', 'run', 'cli', `--config=${ CONFIG }`, '--', 'bash', '-c', script ], { cwd: ROOT, encoding: 'utf8' } );
	if ( run.status !== 0 && ! allowFail ) {
		throw new Error( `wp-env command failed: ${ script }\n${ run.stdout }${ run.stderr }` );
	}
	return ( run.stdout ?? '' ).trim();
}

/**
 * Put the store back to what a merchant has before they have done anything:
 * plain permalinks, no MCP Adapter plugin, no assistant user.
 */
export function resetToZero() {
	wp(
		[
			'wp plugin is-installed mcp-adapter && wp plugin uninstall mcp-adapter --deactivate',
			`wp user get ${ ASSISTANT } --field=ID >/dev/null 2>&1 && wp user delete ${ ASSISTANT } --yes`,
			`wp user get ${ LOW_USER } --field=ID >/dev/null 2>&1 && wp user delete ${ LOW_USER } --yes`,
			"wp option update permalink_structure ''",
			'wp rewrite flush --hard',
			'true',
		].join( '; ' )
	);
}

/**
 * Make sure the store has one known product and one order, so reads have something to return.
 *
 * @return {{productId: number, orderId: number}} Seeded records.
 */
export function seed() {
	const out = wp(
		[
			`ID=$(wp wc product list --sku=${ SKU } --field=id --user=1 | head -n1)`,
			`[ -z "$ID" ] && ID=$(wp wc product create --name="E2E Mug" --type=simple --regular_price=12.50 --sku=${ SKU } --manage_stock=true --stock_quantity=3 --user=1 --porcelain)`,
			'ORDER=$(wp wc shop_order list --field=id --per_page=1 --user=1 | head -n1)',
			`[ -z "$ORDER" ] && ORDER=$(wp wc shop_order create --status=processing --line_items="[{\\"product_id\\":$ID,\\"quantity\\":1}]" --user=1 --porcelain)`,
			'echo "seed:$ID:$ORDER"',
		].join( '; ' )
	);
	const match = out.match( /seed:(\d+):(\d+)/ );
	if ( ! match ) {
		throw new Error( `Could not seed the store: ${ out }` );
	}
	return { productId: Number( match[ 1 ] ), orderId: Number( match[ 2 ] ) };
}

// The merchant-side steps of self-hosted onboarding, in the order the connect-store skill gives them.
export const steps = {
	permalinks: () => wp( "wp rewrite structure '/%postname%/' --hard" ),
	adapter: () => wp( 'wp plugin install mcp-adapter --activate' ),
	user: ( role = 'shop_manager', name = ASSISTANT ) => wp( `wp user create ${ name } ${ name }@example.com --role=${ role } --porcelain` ),
	applicationPassword: ( name = ASSISTANT ) => wp( `wp user application-password create ${ name } e2e --porcelain` ).split( '\n' ).pop().trim(),
};

export const productName = ( id ) => wp( `wp post get ${ id } --field=post_title` );
