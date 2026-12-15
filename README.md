# WooCommerce agent apps

WooCommerce apps for AI assistants: Claude, ChatGPT and Codex, Cursor, Gemini CLI, GitHub Copilot and others. Every package in this repository is generated from one manifest, `app.config.yaml`.

With the app installed and a store connected, a merchant can ask their assistant about orders, products, stock, coupons, customers and sales reports. The assistant reads by default. Before it changes anything it names the store, shows the change and waits for a yes.

## Status

- **Version 0.1.0.** Nothing here is listed in a marketplace or directory yet. Packages are installed from this repository; each connect guide says how.
- **Self-hosted** connections work on every platform that has a package. CI connects to a real store with each package's connection settings and runs the onboarding checks; it does not run the assistant apps themselves.
- **Hosted** connections (through WordPress.com, with the per-store address) work, but are read-only for now, and on WooCommerce 11.3 or newer they only show sales and stock reports. See [Two ways to connect](#two-ways-to-connect).
- **Hosted in ChatGPT and Codex** uses one fixed address for every store, with no URL to paste. The sign-in covers the merchant's whole WordPress.com account. The address offers tools that change the store, but no change has been run through it yet, and neither ChatGPT nor Codex has been connected to it end to end. It is in limited testing: WordPress.com does not accept every account on it yet, and it has no sales or stock reports. [docs/platforms.md](docs/platforms.md) lists what is not verified.

The work is in two phases. Phase 1 is everything above: the merchant gives the store's address once during setup (except Hosted in ChatGPT and Codex, which has no address to give). Phase 2 adds one-click listings in the directories that accept only one server address for all stores, and it waits on the WooCommerce AI hosted service. [docs/platforms.md](docs/platforms.md#phases) says what each platform gains.

## For merchants

Open the guide for your assistant in [docs/connect](docs/connect). Each guide walks through installing the app, getting the store ready and checking that the connection works. You do not need to be technical.

For example, in Claude Code a self-hosted store starts with one line, and the assistant walks you through the rest:

```text
/plugin install woocommerce-self-hosted --marketplace woocommerce/agent-apps
```

Then say "Connect my WooCommerce store."

If your assistant is not listed, [docs/connect/custom-connector.md](docs/connect/custom-connector.md) covers assistants that accept a custom MCP connector.

## Two ways to connect

Store operations are [WordPress Abilities](https://developer.wordpress.org/apis/abilities-api/) that WooCommerce registers. An assistant reaches them over [MCP](https://modelcontextprotocol.io) through one of two servers, with one exception described below the table. This repository does not define or change any ability.

| Mode | For | Server | Sign-in |
| --- | --- | --- | --- |
| **Hosted** | Stores connected to WordPress.com | `https://public-api.wordpress.com/wpcom/v2/sites/{site}/woocommerce-ai-mcp/v1` | OAuth through WordPress.com |
| **Self-hosted** | Any store | `{store}/wp-json/mcp/mcp-adapter-default-server`, from the [MCP Adapter](https://wordpress.org/plugins/mcp-adapter/) plugin | A WordPress application password for a dedicated Shop manager user |

What Hosted can do today is less than Self-hosted:

- It has no tool that changes anything.
- On WooCommerce 11.3 or newer it needs the MCP Adapter plugin, and then offers sales and stock reports only: no product, order, customer or coupon lookups.

Both limits above are reported to the WooCommerce AI team ([docs/upstream-gaps.md](docs/upstream-gaps.md), gaps 10 and 11). The guides and the connect skill tell merchants this before they choose a mode.

ChatGPT and Codex are the exception. Their directory takes one address for every merchant, so those packages use `https://public-api.wordpress.com/wpcom/v2/woo-chatgpt-mcp/v1`: the merchant signs in with WordPress.com, the assistant lists the stores on the account, and the merchant says which one. Each operation there is a tool of its own, marked read-only or not, including tools that change the store (no change has been run through it yet). The sign-in covers the whole WordPress.com account, not one store. It needs WooCommerce 11.4 or newer on the store, has no report tools, and is in limited testing. Its limits are gaps 14 to 16 in [docs/upstream-gaps.md](docs/upstream-gaps.md). Every other assistant keeps the per-store address until a general fixed one exists.

Assistants that can only start a local server reach a self-hosted store through [`@automattic/mcp-wordpress-remote`](https://www.npmjs.com/package/@automattic/mcp-wordpress-remote), pinned to an exact version.

## Platforms

[docs/platforms.md](docs/platforms.md) lists every target with its status, what each mode looks like there, its limits, where to submit, and the official documentation the entry was built from.

[docs/brand.md](docs/brand.md) has the name, icon and colour every listing uses, and the wording rules the build enforces on listing copy.

| Status | Platforms |
| --- | --- |
| Package generated here | Claude (Code, Cowork, chat), Claude Desktop extension, Cursor and Grok Bot, Grok Build terminal, ChatGPT and Codex, Gemini CLI, Antigravity, Agent Plugins, Muse Code, MCP Registry, Agent Skills installers |
| Covered by one of those packages | Claude Duet, OpenAI dots, GitHub Copilot, VS Code, Kiro |
| Guide only | Assistants that take a custom MCP connector and have nothing to package |
| Blocked | Claude connectors directory, Microsoft 365 Copilot, Docker MCP Catalog, Muse, Instinct |

A blocked entry says what is missing and who would have to change it. Nothing in the list is guessed: a claim without an official source is marked unverified.

## What is in the repository

```text
app.config.yaml        the source manifest: app copy, the two modes, every platform
skills/                Agent Skills shared by all packages: connect-store, orders, products,
                       inventory, coupons, customers, reports
src/templates/         per-platform connect steps, written for merchants
src/generators/        one adapter per package format
platforms/<name>/      generated packages (do not edit by hand)
docs/platforms.md      generated: every target, its status, modes and sources
docs/connect/          generated: one merchant guide per platform
docs/submission/       generated: listing copy, assets checklist, privacy notes, where to submit
docs/upstream-gaps.md  what other projects would need to change
e2e/                   end-to-end checks against a real store, per mode
validators/            schemas for the formats that have no official validator CLI
```

## Working on it

Requires Node 20 or newer (CI runs 22) and pnpm 12; `corepack enable` picks up the exact version pinned in `package.json`.

```sh
pnpm install
pnpm build:all        # regenerate every package and document from app.config.yaml
pnpm check:generated  # fail if the committed output is stale
pnpm test             # unit tests
pnpm validate         # run each platform's validator; a validator that is not installed is skipped
pnpm pack:all         # dist/*.mcpb and dist/*.zip for upload forms
```

End-to-end checks need Docker for the local store:

```sh
pnpm e2e:store:start  # start a local WooCommerce store
pnpm e2e:self-hosted  # onboarding from zero, list products, read an order, prepare a write without sending it
pnpm e2e:hosted       # the same against a WordPress.com-connected store; see e2e/README.md
```

To change anything, edit `app.config.yaml`, a skill in `skills/` or a template in `src/templates/`, run `pnpm build:all`, and commit the generated output with your change. [CONTRIBUTING.md](CONTRIBUTING.md) has the details.

## Rules the apps follow

- **Read-only by default.** A write needs a yes to that exact change, after the assistant has read the record, named the store and shown the before and after. This is a rule in the skills, not a lock: nothing outside the assistant enforces it, and an assistant that connects without the skills ([custom connectors](docs/connect/custom-connector.md), the Claude Desktop extension, the registry entry) does not have it.
- **Minimal customer data.** Counts and order numbers before names and emails. No bulk exports into the conversation.
- **No secrets in the repository.** Passwords go into the platform's own secret field where it has one, otherwise into a file on the merchant's own computer that only they can read; never into a chat. CI scans every tracked file for anything that looks like a credential, except the made-up samples in `tests/checks.test.mjs` that the scanner is tested with.
- **Nothing is submitted from here.** The submission kits are for a person to use.

## Help and security

- A guide is wrong, or a package does not install or connect: [open an issue](https://github.com/woocommerce/agent-apps/issues). Never paste a password, token or customer data into an issue.
- Help with your store itself: [WooCommerce support](https://woocommerce.com/contact-us/).
- A security problem: do not open an issue. See [SECURITY.md](SECURITY.md).

## License

[GPL-3.0-or-later](LICENSE). The licence covers the code. WooCommerce and Woo are trademarks: a fork must use its own name and icon (see [docs/brand.md](docs/brand.md)).
