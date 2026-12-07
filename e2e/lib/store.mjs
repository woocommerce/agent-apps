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
	// Plain PHP instead of `wp wc …`: those commands go through the REST API, which is not
	// ready on a store that was installed seconds ago.
	const php = [
		`$id = wc_get_product_id_by_sku( '${ SKU }' );`,
		'if ( ! $id ) {',
		'$product = new WC_Product_Simple();',
		`$product->set_props( array( 'name' => 'E2E Mug', 'sku' => '${ SKU }', 'regular_price' => '12.50', 'manage_stock' => true, 'stock_quantity' => 3, 'status' => 'publish' ) );`,
		'$id = $product->save();',
		'}',
		"$orders = wc_get_orders( array( 'limit' => 1, 'return' => 'ids', 'type' => 'shop_order' ) );",
		'if ( $orders ) {',
		'$order_id = $orders[0];',
		'} else {',
		'$order = wc_create_order();',
		'$order->add_product( wc_get_product( $id ), 1 );',
		'$order->calculate_totals();',
		"$order->update_status( 'processing' );",
		'$order_id = $order->get_id();',
		'}',
		'echo "seed:$id:$order_id";',
	].join( ' ' );
	const out = wp( `wp eval ${ JSON.stringify( php ).replace( /\$/g, '\\$' ) } --user=1` );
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
