# Upstream gaps

Last updated: 2026-12-15

Things this repository cannot fix, because they belong to WooCommerce core, the hosted WordPress.com service, the MCP Adapter or the stdio bridge. Each is written as a draft issue.

Gaps 1 to 9 were found on 2026-12-06, and 10 to 12 on 2026-12-07, while building and testing against WooCommerce 11.3.1, MCP Adapter 0.7.2 and `@automattic/mcp-wordpress-remote` 0.5.6. On 2026-12-15 Hosted mode moved from the per-store WooCommerce AI address to one fixed address (`https://public-api.wordpress.com/wpcom/v2/woo-chatgpt-mcp/v1`). That resolves or supersedes gaps 1, 2, 3, 10 and 11, and adds gaps 14 to 16.

## 1. Resolved: one fixed MCP address for all stores

**Status:** resolved for Hosted on 2026-12-15 by switching to `https://public-api.wordpress.com/wpcom/v2/woo-chatgpt-mcp/v1`.

**Note.** Hosted now uses one address for every store, so merchants no longer enter a per-store URL and directory listings no longer need per-store URL templates. The sign-in covers the whole WordPress.com account, not one store: the server lists the account's stores and every store call names one in `wpcom_site`. See gap 15.

## 2. Superseded: a mistyped store address looks like a permissions error

**Status:** superseded for Hosted on 2026-12-15.

**Where:** the previous per-store WooCommerce AI hosted address (`/sites/{site}/woocommerce-ai-mcp/v1`).

**Note.** With one fixed address there is no store URL to mistype.

## 3. Resolved: one tool per operation, with read and write hints

**Status:** resolved for Hosted on 2026-12-15.

**Note.** The fixed address lists each operation as a tool of its own. On 2026-12-11 it listed 47 tools: one that lists the account's stores and 46 store tools, every one with a title and a `readOnlyHint` (19 read-only), and 16 marked `destructiveHint`. It includes a refund tool, which Claude's directory needs a policy check for: that directory does not accept connectors that move money.

## 4. Same operation, different names on the two servers

**Where:** the hosted WordPress.com service and WooCommerce core abilities.

**Problem.** Core registers abilities such as `woocommerce/products-query`. On the hosted address the same ability is the tool `remote-woocommerce-products-query`, and Self-hosted reaches it by its ability ID through the MCP Adapter's three tools. The skills therefore explain both forms.

**Ask.** Keep the names aligned across core and Hosted, apart from the prefix.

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

**Status:** superseded for Hosted on 2026-12-15.

**Note.** This applied to the previous per-store WooCommerce AI hosted server on WooCommerce 11.3.1. The fixed address needs WooCommerce 11.4 or newer on the store. On 2026-12-11, against a WordPress.com-connected store on a WooCommerce 11.4 beta, its product and order query tools answered with the store's data.

## 11. Superseded for Hosted: no tool changes anything

**Status:** superseded for Hosted on 2026-12-15.

**Note.** This applied to the previous per-store WooCommerce AI hosted server. The fixed address lists 28 tools that change the store (products, coupons, orders, refunds, settings, shipping, tax, payment gateways). None of them was run from this repository; see the unverified list in docs/platforms.md.

## 12. Withdrawn: turning the MCP server off did not stop it

**Status:** withdrawn on 2026-12-07. This was a mistake in the check, not a gap.

The check turned off the wrong setting. With the switch in **WooCommerce AI > Advanced**, the store's MCP route disappears and comes back as expected. Signed out, the hosted address answers the same `401` challenge whether the switch is on or off, so the switch can only be observed after sign-in.

## 13. Personal agents (Muse, and possibly Instinct) need a file and a sign-in the store does not have

**Where:** WooCommerce core or the hosted WordPress.com service. Found on 2026-12-07.

**Problem.** Meta's Muse reads the Personal Agent Protocol ("Poppy") 1.0: a company publishes `https://{domain}/.well-known/poppy.json`, which can name a remote MCP server, and the agent signs the person in with OAuth, identifying itself with a Client ID Metadata Document and a signed client assertion. A WooCommerce store serves no such file. A self-hosted store has no OAuth sign-in at all (application passwords only), and the hosted server registers clients dynamically instead. So a merchant's store cannot be reached from Muse, and this repository has nothing to package: the file has to come from the store's own domain.

**Ask.** Serve `poppy.json` from the store (listing the store's MCP endpoint and, where it applies, the protocol's commerce extension), and accept Client ID Metadata Documents on the sign-in that protects that endpoint.

**Not verified.** Whether Instinct reads the file yet; it is named only as a design partner of the protocol.

## 14. Hosted: the fixed address is not open to every account

**Where:** the hosted WordPress.com service. Found on 2026-12-15.

**Problem.** The fixed address is in limited testing. WordPress.com does not accept every account on it, and its name may change before it opens. A merchant who follows the Hosted steps may be refused after signing in, and a directory reviewer's demo account may be refused too.

**Effect here.** Hosted is marked limited in `app.config.yaml`, the guides and the connect skill say so, and no listing can be submitted for it.

**Ask.** Open the address to every WordPress.com account at its final name, and announce a name change before it happens.

## 15. Hosted: the sign-in covers the whole account, and the access level covers every app

**Where:** the hosted WordPress.com service. Found on 2026-12-15.

**Problem.** A hosted connection can reach every store on the merchant's WordPress.com account; the merchant cannot connect one store only. In ChatGPT and Claude the approval page offers **Full access** or **Read only**, but that choice is stored for the account: it changes what every connected AI app can do, on WordPress.com tools as well as WooCommerce ones. Other apps get no choice on the page.

**Effect here.** The skills list the account's stores, ask which one, name the store before every change, and never switch stores on their own. That is an instruction to the assistant, not a limit the server enforces.

**Ask.** A connection limited to the stores the merchant picks, and an access level stored per connection.

## 16. Hosted: no sales or stock reports

**Where:** the hosted WordPress.com service. Found on 2026-12-15.

**Problem.** The fixed address has no report tools (revenue, top products, stock health, coupon performance). The previous per-store address had them.

**Effect here.** The reports skill adds up orders for short periods and sends the merchant to **Analytics** for anything longer.

**Ask.** The report tools on the fixed address.
