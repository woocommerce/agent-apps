<!-- section: install -->
**ChatGPT**

Open https://chatgpt.com/plugins, find **WooCommerce**, and install it.

**Codex**

In a terminal run:

```sh
codex plugin marketplace add {{repo.slug}}
codex plugin add {{app.name}}-codex
```

This adds the WooCommerce skills. The store itself is added with one more command below.

<!-- section: hosted -->
**ChatGPT**

Hosted here uses one fixed address and no store URL. The WordPress.com sign-in covers your whole account, so the assistant can reach every store on it; you choose which store to work on in conversation. No change to a store has been tested through this address yet. When you turn the plugin on, approve on the WordPress.com page.

If WooCommerce is not in the plugin list yet: open https://chatgpt.com/plugins, choose the plus button, then **Add custom MCP server**. Name: `WooCommerce`. Server URL: `{{hosted.url}}`. Authentication: **OAuth**. Choose **Create as a plugin** and approve on the WordPress.com page. A server added this way comes without the WooCommerce skills, which are what tell the assistant to ask which store and to show a change and wait for your yes. Until the plugin is in the list, name the store yourself in each chat and check every change it proposes. Do that even if you choose **Read only** when you sign in: it has not been verified that Read only blocks every change.

**Codex**

Run these once. The sign-in covers your whole WordPress.com account:

```sh
codex mcp add {{app.name}} --url "{{hosted.url}}"
codex mcp login {{app.name}}
```

Then tell Codex which store to work on in conversation.

<!-- section: self-hosted -->
**ChatGPT**

Not available. ChatGPT can only sign in through WordPress.com; it has no place to enter an application password. For Self-hosted, use Codex.

**Codex** (needs Node.js 18 or newer)

{{> shell-values}}

2. Add this to `~/.codex/config.toml`:

   ```toml
   [mcp_servers.{{app.name}}]
   command = "npx"
   args = ["-y", "{{proxy.spec}}"]
   env_vars = ["WP_API_URL", "WP_API_USERNAME", "WP_API_PASSWORD"]

   [mcp_servers.{{app.name}}.env]
   OAUTH_ENABLED = "false"
   ```

<!-- section: notes -->
Start a new chat or session after connecting so the store tools load.
