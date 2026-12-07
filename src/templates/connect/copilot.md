<!-- section: install -->
In a terminal run:

```sh
copilot plugin install {{repo.slug}}:platforms/agent-plugins/{{app.name}}
```

This adds the WooCommerce skills. The store itself is added with one more command below.

<!-- section: hosted -->
Run this once, with the URL you copied from your store:

```sh
copilot mcp add --transport http {{app.name}} "PASTE-YOUR-STORE-CONNECTION-URL"
```

Then start `copilot` and type `/mcp auth {{app.name}}`. Your browser opens the WordPress.com approval page.

The Copilot cloud agent cannot sign in to a store this way; use Self-hosted there.

<!-- section: self-hosted -->
**Copilot CLI** (needs Node.js 18 or newer)

1. Put the three values in your shell profile (for example `~/.zshrc`), so the password is not saved in Copilot's settings:

   ```sh
   export WP_API_URL="https://YOUR-STORE{{selfHosted.endpointPath}}"
   export WP_API_USERNAME="YOUR-ASSISTANT-USERNAME"
   export WP_API_PASSWORD="YOUR APPLICATION PASSWORD"
   ```

2. Add this server to `~/.copilot/mcp-config.json`, inside `"mcpServers"`:

   ```json
   "{{app.name}}": {
     "type": "stdio",
     "command": "npx",
     "args": ["-y", "{{proxy.spec}}"],
     "env": {
       "WP_API_URL": "${WP_API_URL}",
       "WP_API_USERNAME": "${WP_API_USERNAME}",
       "WP_API_PASSWORD": "${WP_API_PASSWORD}",
       "OAUTH_ENABLED": "false"
     },
     "tools": ["*"]
   }
   ```

**Copilot cloud agent**

Your store must be reachable from the internet. In the repository's settings, create an Agents secret named `COPILOT_MCP_WOOCOMMERCE_AUTH` holding the header value, then add this to the MCP configuration:

```json
"{{app.name}}": {
  "type": "http",
  "url": "https://YOUR-STORE{{selfHosted.endpointPath}}",
  "headers": { "Authorization": "$COPILOT_MCP_WOOCOMMERCE_AUTH" },
  "tools": ["*"]
}
```

{{> basic-header}}

<!-- section: notes -->
Restart Copilot after connecting so the store tools load.
