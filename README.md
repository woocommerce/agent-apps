# WooCommerce agent apps

Official WooCommerce apps for AI agent platforms, all generated from one manifest.

A merchant installs the app for the assistant they already use (Claude, ChatGPT, Cursor and Grok Bot, Gemini CLI, Copilot and more), connects their store once, and can then ask about orders, products, stock, coupons, customers and reports. The assistant reads by default. Before it changes anything it names the store, shows the change and waits for a yes.

Merchants: start with the guide for your assistant in [docs/connect](docs/connect). Everything else on this page is for contributors.

## How it fits together

Store operations are [WordPress Abilities](https://developer.wordpress.org/apis/abilities-api/) that WooCommerce registers. They reach an assistant over MCP through one of two servers, and this repository never defines or forks an ability:

| Mode | For | Server | Sign-in |
| --- | --- | --- | --- |
| **Hosted** (BLOCKED for now, see below) | Stores connected to WordPress.com | `https://public-api.wordpress.com/wpcom/v2/sites/{site}/woocommerce-ai-mcp/v1` | OAuth through WordPress.com |
| **Self-hosted** | Any store | `{store}/wp-json/mcp/mcp-adapter-default-server` ([MCP Adapter](https://wordpress.org/plugins/mcp-adapter/) plugin) | WordPress application password for a dedicated Shop manager user |

Hosted is blocked since 2026-12-07: the hosted server offers no tool that changes anything, and on WooCommerce 11.3 or newer it offers only sales and stock reports. The packages keep their Hosted configuration, and the guides and the connect skill send merchants to Self-hosted until that is fixed upstream (gaps 10 and 11 in [docs/upstream-gaps.md](docs/upstream-gaps.md)).

Clients that can only start local servers reach a self-hosted store through [`@automattic/mcp-wordpress-remote`](https://www.npmjs.com/package/@automattic/mcp-wordpress-remote), pinned to an exact version.

What this repository adds is the part around the connection:

```text
app.config.yaml        the ONE source manifest: app copy, the two modes, every platform
skills/                shared Agent Skills: connect-store, orders, products, inventory,
                       coupons, customers, reports
src/templates/         per-platform connect steps, written for merchants
src/generators/        one thin adapter per package format
platforms/<name>/      generated packages (do not edit)
docs/platforms.md      generated: every target, its status, modes and sources
docs/connect/          generated: one merchant guide per platform
docs/submission/       generated: listing copy, assets checklist, privacy notes, where to submit
docs/upstream-gaps.md  what other projects would need to change for a fuller listing
e2e/                   end-to-end checks against a staging store, per mode
```

## Platforms

[docs/platforms.md](docs/platforms.md) is the full list with status, modes, limits and the official documentation each entry was built from. In short:

- **Packages generated here:** Claude (Code, Cowork, chat), Claude Desktop extension, Cursor and Grok Bot, Grok Build terminal, ChatGPT and Codex, Gemini CLI, Antigravity, Agent Plugins (Copilot, VS Code, Kiro and others), Muse Code, the MCP Registry, and the plain skills folder for `npx skills add`.
- **Covered by another package:** Claude Duet, OpenAI dots, GitHub Copilot, VS Code, Kiro.
- **Guide only:** assistants that take a custom MCP connector and have nothing to package.
- **Blocked:** platforms with no public spec, or with a rule we cannot meet today. Each says exactly what is missing. Nothing is guessed.

## Commands

```sh
pnpm install
pnpm build:all        # regenerate every package and document from app.config.yaml
pnpm check:generated  # fail if the committed output is stale
pnpm test             # unit tests
pnpm validate         # official validators for every package
pnpm pack:all         # dist/*.mcpb and dist/*.zip for upload forms

pnpm e2e:store:start  # local staging store (Docker), then:
pnpm e2e:self-hosted  # onboarding from zero, list products, read an order, dry-run a write
pnpm e2e:hosted       # same against a WordPress.com-connected staging store (see e2e/README.md)
```

To change anything, edit `app.config.yaml`, a skill in `skills/`, or a template in `src/templates/`, then run `pnpm build:all` and commit the result with your change. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Rules the apps follow

- **Read-only by default.** A write needs an explicit yes to that exact change, after the assistant has read the record, named the store and shown before and after.
- **Minimal customer data.** Counts and order numbers before names and emails; no bulk exports into the conversation.
- **No secrets here.** Passwords are typed into the platform's own secret field, never into a chat and never into this repository. CI scans the output for anything credential-shaped.
- **Nothing is submitted from here.** The submission kits are for a person to use.

## License

[GPL-3.0-or-later](LICENSE).
