# Upstream gaps

Last updated: 2026-12-08

Things this repository cannot fix, because they belong to WooCommerce core, the hosted WordPress.com MCP server, the MCP Adapter or the stdio bridge. Each is written as a draft issue.

Gaps 1 to 9 were found on 2026-12-06, and 10 to 12 on 2026-12-07, while building and testing against WooCommerce 11.3.1, MCP Adapter 0.7.2 and `@automattic/mcp-wordpress-remote` 0.5.6. Hosted mode was switched on 2026-12-08 from the per-store WooCommerce AI address to the fixed WordPress.com MCP server (`https://public-api.wordpress.com/wpcom/v2/mcp/v1`), resolving or superseding gaps 1, 2, 10 and 11 while leaving gap 3 open.

## 1. Resolved: one fixed MCP address for all stores

**Status:** resolved for Hosted on 2026-12-08 by switching to `https://public-api.wordpress.com/wpcom/v2/mcp/v1`.

**Where:** WordPress.com MCP server.

**Note.** Hosted now uses one fixed address for every store, so merchants no longer enter a per-store URL during setup and directory listings no longer need per-store URL templates. Sign-in covers the whole WordPress.com account rather than a single store, and the store is selected in conversation via `wpcom_site`. Curated directory listings are still blocked on tool shape (see gap 3).

## 2. Superseded: a mistyped store address looks like a permissions error

**Status:** superseded for Hosted on 2026-12-08.

**Where:** Previous per-store WooCommerce AI hosted endpoint (`/sites/{site}/woocommerce-ai-mcp/v1`).

**Note.** With one fixed Hosted address (`https://public-api.wordpress.com/wpcom/v2/mcp/v1`), merchants no longer type a per-store URL during setup. Store selection happens in conversation through `wpcom_site`.

## 3. Hosted: one tool per operation, with read and write hints

**Where:** WordPress.com MCP server (`https://public-api.wordpress.com/wpcom/v2/mcp/v1`).

**Problem.** Directory rules reject a tool that selects the real operation through a parameter (OpenAI plugin guideline 6.2b; Claude connector review criteria), and both require every tool to declare whether it only reads or can destroy. The WordPress.com MCP exposes four tools (`search`, `describe`, `execute`, `docs`) where `execute` is a catch-all tool, so switching to the fixed address resolves gap 1 but does not resolve this directory obstacle.

**Ask.** A reviewable mode in which each operation is its own tool with a title, `readOnlyHint` and `destructiveHint`, and read and write are never the same tool. Refund tools (such as `remote:woocommerce/order-refund-create`) need a policy check first: Claude's directory does not accept connectors that move money.

## 4. Same operation, different names on the two servers

**Where:** WordPress.com MCP server and WooCommerce core abilities.

**Problem.** Core registers abilities such as `woocommerce/products-query`. On the WordPress.com MCP server, store abilities use a `remote:` prefix (for example `remote:woocommerce/products-query`, `remote:woocommerce/orders-query`, `remote:woocommerce/get-stock-health`), and the available set still depends on the store's WooCommerce version. The skills therefore tell the agent to discover what is offered (`search` on Hosted, `mcp-adapter-discover-abilities` on Self-hosted) rather than hardcoding guaranteed IDs.

**Ask.** Keep ability names aligned across core and Hosted (aside from the `remote:` namespace prefix) and publish stable aliases where names differ.

## 5. A Shop manager cannot read the store's name

**Where:** WooCommerce core abilities (11.3.1).

**Observed.** With a Shop manager, `core/get-site-info` answers "Permission denied", and 11.3.1 has no WooCommerce ability that returns the store's name.

**Effect here.** The connect skill is meant to confirm "Connected to *Store name*: N products". With the recommended Shop manager user it can only confirm the store address.

**Ask.** A read-only store identity ability (name, address, currency) that Shop managers can run. If `woocommerce/store-settings-get` in a later release covers this, this gap closes on upgrade.

## 6. Abilities a user cannot run are still listed

**Where:** MCP Adapter / Abilities API.

**Observed.** A Subscriber with an application password connects, and discovery lists every ability, including ones that then answer "Permission denied".

**Effect here.** An agent sees tools it cannot use, and the merchant only finds out on the first call. The connect skill handles it (it names the role as the failing step), but filtering discovery by permission would be clearer.

## 7. Coupons, customers and reports need a newer WooCommerce

**Where:** WooCommerce core abilities.

**Observed.** 11.3.1 registers order and product abilities only. The coupons, customers and reports skills depend on abilities that arrive later.

**Effect here.** On 11.3.1 those skills say plainly that the store does not offer the operation and stop. Not a defect; listed so reviewers testing on a stable release are not surprised.

## 8. The stdio bridge cannot be listed in the MCP Registry

**Where:** `@automattic/mcp-wordpress-remote`.

**Problem.** The registry verifies an npm package through an `mcpName` field in its `package.json`. Version 0.5.6 has none, so the registry entry here can only list the remote addresses, not the local bridge.

**Ask.** Publish the package with an `mcpName`.

## 9. Self-hosted in web assistants needs a hand-made header

**Where:** MCP Adapter.

**Problem.** Web assistants cannot start a local bridge. They can only send a header, and none can build HTTP Basic from a username and a password, so the merchant has to base64-encode the pair on their own computer.

**Ask.** OAuth on the adapter's default server (WordPress already has the application password approval screen to build on), so a self-hosted store can be connected with a sign-in click.

## 10. Superseded for Hosted: WooCommerce 11.3 left the previous hosted server without its store tools

**Status:** superseded for Hosted on 2026-12-08 by switching to `https://public-api.wordpress.com/wpcom/v2/mcp/v1`.

**Note.** This applied to the previous per-store WooCommerce AI hosted server on WooCommerce 11.3.1. Tested on 2026-12-08 against `https://public-api.wordpress.com/wpcom/v2/mcp/v1` with a WordPress.com-connected store on WooCommerce 11.4.0-beta.2, `search` returned 82 read-only and 34 writing WooCommerce abilities (including `remote:woocommerce/products-query` and `remote:woocommerce/orders-query`).

## 11. Superseded for Hosted: no tool changes anything

**Status:** superseded for Hosted on 2026-12-08 by switching to `https://public-api.wordpress.com/wpcom/v2/mcp/v1`.

**Note.** This applied to the previous per-store WooCommerce AI hosted server. On `https://public-api.wordpress.com/wpcom/v2/mcp/v1`, writing abilities (products, coupons, orders, settings, shipping, tax, `order-refund-create`, `payment-gateway-update`) are exposed through `execute` with built-in confirmation (`"Approval required. Nothing was changed."` until repeated with `user_confirmed: true`).

## 12. Withdrawn: turning the MCP server off did not stop it

**Status:** withdrawn on 2026-12-07. This was a mistake in the check, not a gap.

The check turned off the wrong setting. With the switch in **WooCommerce AI > Advanced**, the store's MCP route disappears and comes back as expected. Signed out, the hosted address answers the same `401` challenge whether the switch is on or off, so the switch can only be observed after sign-in.

## 13. Personal agents (Muse, and possibly Instinct) need a file and a sign-in the store does not have

**Where:** WooCommerce core or the WordPress.com MCP server. Found on 2026-12-07.

**Problem.** Meta's Muse reads the Personal Agent Protocol ("Poppy") 1.0: a company publishes `https://{domain}/.well-known/poppy.json`, which can name a remote MCP server, and the agent signs the person in with OAuth, identifying itself with a Client ID Metadata Document and a signed client assertion. A WooCommerce store serves no such file. A self-hosted store has no OAuth sign-in at all (application passwords only), and the hosted server registers clients dynamically instead. So a merchant's store cannot be reached from Muse, and this repository has nothing to package: the file has to come from the store's own domain.

**Ask.** Serve `poppy.json` from the store (listing the store's MCP endpoint and, where it applies, the protocol's commerce extension), and accept Client ID Metadata Documents on the sign-in that protects that endpoint.

**Not verified.** Whether Instinct reads the file yet; it is named only as a design partner of the protocol.
