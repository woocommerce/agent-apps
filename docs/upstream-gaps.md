# Upstream gaps

Last updated: 2026-12-15

Things this repository cannot fix, because they belong to WooCommerce core, the hosted WooCommerce AI service, the MCP Adapter or the stdio bridge. Each is written as a draft issue. Gaps 10 and 11 have been filed; the rest have not.

Gaps 1 to 9 were found on 2026-12-06, and 10 to 12 on 2026-12-07, while building and testing against WooCommerce 11.3.1, MCP Adapter 0.7.2 and `@automattic/mcp-wordpress-remote` 0.5.6.

## 1. Hosted: one fixed MCP address for all stores

**Where:** WooCommerce AI hosted service.

**Problem.** The hosted address contains the store (`/sites/{site}/woocommerce-ai-mcp/v1`). Most curated directories list exactly one server address per app:

- Claude connectors directory: one URL, or a URL pattern that only Verified publishers get.
- ChatGPT plugin directory: one URL, or "plugin templates", offered only to developers OpenAI has a relationship with.
- Microsoft 365 Copilot and the Docker MCP Catalog: one static URL, no per-user value.
- Agent Plugins (Copilot, VS Code, Kiro): placeholders in a remote URL are forbidden.

**Effect here.** Those listings are blocked or ship without a bundled connection, and the merchant pastes a URL by hand.

**Ask.** One fixed address (for example an account-level endpoint that resolves the store from the signed-in user, with a store picker when there are several), next to the per-store one.

**Update, 2026-12-15.** One fixed address now exists for ChatGPT and Codex, `https://public-api.wordpress.com/wpcom/v2/woo-chatgpt-mcp/v1`, and the OpenAI package uses it. It serves the fixed tool list ChatGPT's directory needs, so it is not the address for other assistants: Claude, Copilot, the MCP Registry and the rest still wait for a general one. See gaps 14 to 16 for what the fixed address lacks.

## 2. Hosted: a mistyped store address looks like a permissions error

**Where:** WooCommerce AI hosted service.

**Observed.** A connected store answers a signed-out request correctly: `401` with `WWW-Authenticate: Bearer resource_metadata=...`, whether its MCP server is on or off. Other addresses were not consistent between two days of checks (2026-12-06 and 2026-12-07): an existing site that is not a connected store answered `403 unauthorized` with no challenge on the first day and the same `401` challenge as a real store on the second; a name WordPress.com does not know answers `404 invalid_site`. After sign-in, a token used on another store's address answers `403 rest_forbidden` ("Token is not scoped to this site").

**Why it matters.** The client never shows a sign-in page and reports "forbidden", which reads as a permissions problem rather than a wrong address. The connect skill covers it, but a `404` with a message naming the cause would let any client explain it.

**Also.** Because a signed-out request gets `401` even when the store's MCP server is turned off, "the server is off" can only be told apart after sign-in.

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

## 10. Hosted: WooCommerce 11.3 leaves the hosted server without its store tools

**Status:** reported to the WooCommerce AI team on 2026-12-07.

**Where:** WooCommerce AI (hosted server), with WooCommerce 11.3.0 or newer.

**Seen on:** a staging store with WooCommerce AI 0.9.0, 2026-12-07.

- WooCommerce 11.3.1, no MCP Adapter plugin: after sign-in every request answers `404 rest_no_route`. The settings screen still shows the MCP server as on and still shows the connection URL.
- WooCommerce 11.3.1 with the MCP Adapter plugin active: the connection works, but `load-provider` and `execute-tool` list no tools. Only the report tools are offered, so an assistant cannot list products or read an order.
- That second result is with everything switched on: the MCP Adapter plugin (0.7.2) active, the WooCommerce AI abilities master switch enabled, no ability disabled, and the MCP server on. The store itself has the abilities (`woocommerce/products-query`, `woocommerce/get-order`, `woocommerce/product-update` are registered and work through the MCP Adapter's own endpoint, which is the Self-hosted mode). They are just not offered through the hosted address.
- WooCommerce 11.2.2, same store, no MCP Adapter plugin: the connection works and the product, order, coupon and settings tools are all listed.

**Why it matters:** a merchant on current WooCommerce follows the Hosted steps exactly and gets "not found", or a connection that cannot do the basics. The connect-store skill now tells them to install the MCP Adapter plugin and offers Self-hosted for product and order work, but that is a workaround.

**To reproduce:** connect a store on WooCommerce 11.3.1 with WooCommerce AI 0.9.0 to WordPress.com, turn the MCP server on, sign in from any MCP client with the URL from Setup, and list tools. Then activate the MCP Adapter plugin and list tools again. Then install WooCommerce 11.2.2 and list tools a third time.

**Ask:** make the hosted server work on WooCommerce 11.3 and newer without a second plugin, and keep its product, order, customer and coupon tools there.

## 11. Hosted: no tool changes anything

**Status:** reported to the WooCommerce AI team on 2026-12-07, as a question.

**Where:** WooCommerce AI (hosted server).

**Seen on:** the same store on WooCommerce 11.2.2. The tool list has list and get tools and reports, and nothing that creates or updates. The store's own tool catalog lists no write tool either.

**Why it matters:** the two modes are meant to reach the same abilities. Today Hosted is read-only, so "update this price" or "create a coupon" only works Self-hosted. The skills say so when no write tool is offered.

**Ask:** expose the confirm-before-write tools over the hosted server, or document that Hosted is read-only.

## 12. Withdrawn: turning the MCP server off did not stop it

**Status:** withdrawn on 2026-12-07. This was a mistake in the check, not a gap.

The check turned off the wrong setting. With the switch in **WooCommerce AI > Advanced**, the store's MCP route disappears and comes back as expected. Signed out, the hosted address answers the same `401` challenge whether the switch is on or off, so the switch can only be observed after sign-in.

## 13. Personal agents (Muse, and possibly Instinct) need a file and a sign-in the store does not have

**Where:** WooCommerce core or the hosted WooCommerce AI service. Found on 2026-12-07.

**Problem.** Meta's Muse reads the Personal Agent Protocol ("Poppy") 1.0: a company publishes `https://{domain}/.well-known/poppy.json`, which can name a remote MCP server, and the agent signs the person in with OAuth, identifying itself with a Client ID Metadata Document and a signed client assertion. A WooCommerce store serves no such file. A self-hosted store has no OAuth sign-in at all (application passwords only), and the hosted server registers clients dynamically instead. So a merchant's store cannot be reached from Muse, and this repository has nothing to package: the file has to come from the store's own domain.

**Ask.** Serve `poppy.json` from the store (listing the store's MCP endpoint and, where it applies, the protocol's commerce extension), and accept Client ID Metadata Documents on the sign-in that protects that endpoint.

**Not verified.** Whether Instinct reads the file yet; it is named only as a design partner of the protocol.

## 14. Hosted, fixed address: not open to every account

**Where:** the hosted WordPress.com service. Found on 2026-12-15.

**Problem.** The fixed address ChatGPT and Codex use is in limited testing. WordPress.com does not accept every account on it, and its name may change before it opens. A merchant who follows the ChatGPT steps may be refused after signing in, and a directory reviewer's demo account may be refused too.

**Effect here.** The fixed address is marked limited in `app.config.yaml`, the ChatGPT guide and the connect skill say so, and no listing can be submitted for it.

**Ask.** Open the address to every WordPress.com account at its final name, and announce a name change before it happens.

## 15. Hosted, fixed address: the sign-in covers the whole account, and the access level covers every app

**Where:** the hosted WordPress.com service. Found on 2026-12-15.

**Problem.** A connection through the fixed address can reach every store on the merchant's WordPress.com account; the merchant cannot connect one store only. The approval page offers **Full access** or **Read only**, but that choice is stored for the account: it changes what every connected AI app can do, on WordPress.com tools as well as WooCommerce ones.

**Effect here.** The skills list the account's stores, ask which one, name the store before every change, and never switch stores on their own. That is an instruction to the assistant, not a limit the server enforces.

**Ask.** A connection limited to the stores the merchant picks, and an access level stored per connection.

## 16. Hosted, fixed address: no sales or stock reports, and no general variant

**Where:** the hosted WordPress.com service. Found on 2026-12-15.

**Problem.** The fixed address has no report tools (revenue, top products, stock health, coupon performance); the per-store address has them. And the fixed address serves the tool list reviewed for ChatGPT, so there is no fixed address meant for other assistants.

**Effect here.** In ChatGPT and Codex the reports skill adds up orders for short periods and sends the merchant to **Analytics** for anything longer. Every other package stays on the per-store address and its limits (gaps 10 and 11).

**Ask.** The report tools on the fixed address, and a general fixed address for assistants that do not need a reviewed tool list.
