# Upstream gaps

Last updated: 2026-12-07 00:15

Things this repository cannot fix, because they belong to WooCommerce core, the hosted WooCommerce AI service, the MCP Adapter or the stdio bridge. Each is written as a draft issue. None has been filed yet.

Found on 2026-12-06 while building and testing against WooCommerce 11.3.1, MCP Adapter 0.7.2 and `@automattic/mcp-wordpress-remote` 0.5.6.

## 1. Hosted: one fixed MCP address for all stores

**Where:** WooCommerce AI hosted service.

**Problem.** The hosted address contains the store (`/sites/{site}/woocommerce-ai-mcp/v1`). Most curated directories list exactly one server address per app:

- Claude connectors directory: one URL, or a URL pattern that only Verified publishers get.
- ChatGPT plugin directory: one URL, or "plugin templates", offered only to developers OpenAI has a relationship with.
- Microsoft 365 Copilot and the Docker MCP Catalog: one static URL, no per-user value.
- Agent Plugins (Copilot, VS Code, Kiro): placeholders in a remote URL are forbidden.

**Effect here.** Those listings are blocked or ship without a bundled connection, and the merchant pastes a URL by hand.

**Ask.** One fixed address (for example an account-level endpoint that resolves the store from the signed-in user, with a store picker when there are several), next to the per-store one.

## 2. Hosted: signed-out requests should get a 401 challenge

**Where:** WooCommerce AI hosted service.

**Observed.** A signed-out `initialize` request to the per-store address for a site that is not a connected store answered `403 unauthorized`, without a `WWW-Authenticate` header. The protected resource metadata and authorization server metadata are published correctly.

**Why it matters.** MCP clients start sign-in from a `401` with `WWW-Authenticate: Bearer resource_metadata=...`. A `403` reads as "signed in, not allowed", and a client may show an error instead of the sign-in page.

**Not verified.** Whether a connected store answers `401`. `pnpm e2e:hosted` reports this as a warning until it has been run against one.

## 3. Hosted: one tool per operation, with read and write hints

**Where:** WooCommerce AI hosted service.

**Problem.** Directory rules reject a tool that selects the real operation through a parameter (OpenAI plugin guideline 6.2b; Claude connector review criteria), and both require every tool to declare whether it only reads or can destroy. A server that offers a generic "load" and "execute" pair cannot be reviewed.

**Ask.** A reviewable mode in which each operation is its own tool with a title, `readOnlyHint` and `destructiveHint`, and read and write are never the same tool. Refund tools need a policy check first: Claude's directory does not accept connectors that move money.

## 4. Same operation, different names on the two servers

**Where:** WooCommerce AI hosted service and WooCommerce core abilities.

**Problem.** Core registers abilities such as `woocommerce/products-query`. The hosted server offers some operations under other names. The skills therefore cannot name one ID per task; they tell the agent to discover what is offered and choose by description, which is slower and less reliable.

**Ask.** The same ability IDs on both servers, or published aliases.

## 5. A Shop manager cannot read the store's name

**Where:** WooCommerce core abilities (11.3.1).

**Observed.** With a Shop manager, `core/get-site-info` answers "Permission denied", and 11.3.1 has no WooCommerce ability that returns the store's name.

**Effect here.** The connect skill is meant to confirm "Connected to *Store name*: N products". With the recommended low-capability user it can only confirm the store address.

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
