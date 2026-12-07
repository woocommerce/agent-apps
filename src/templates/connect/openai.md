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

When you turn the plugin on, ChatGPT asks for your store's URL. Paste the URL you copied from your store, then approve on the WordPress.com page.

If WooCommerce is not in the plugin list yet: open https://chatgpt.com/plugins, choose the plus button, then **Add custom MCP server**. Name: `WooCommerce`. Server URL: the URL you copied from your store. Authentication: **OAuth**. Choose **Create as a plugin** and approve on the WordPress.com page.

**Codex**

Run these once, with the URL you copied from your store:

```sh
codex mcp add {{app.name}} --url "PASTE-YOUR-STORE-CONNECTION-URL"
codex mcp login {{app.name}}
```

<!-- section: self-hosted -->
**ChatGPT**

Not available. ChatGPT can only sign in to a store through WordPress.com; it has no place to enter an application password. ChatGPT uses Hosted, which can only read for now (see the note at the top). To change things, use Codex with Self-hosted.

**Codex** (needs Node.js 18 or newer)

1. Put the three values in your shell profile (for example `~/.zshrc`), so the password is not saved in Codex's settings:

   ```sh
   export WP_API_URL="https://YOUR-STORE{{selfHosted.endpointPath}}"
   export WP_API_USERNAME="YOUR-ASSISTANT-USERNAME"
   export WP_API_PASSWORD="YOUR APPLICATION PASSWORD"
   ```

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
