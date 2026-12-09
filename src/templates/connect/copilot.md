<!-- section: install -->
In a terminal run:

```sh
copilot plugin install {{repo.slug}}:platforms/agent-plugins/{{app.name}}
```

This adds the WooCommerce skills. The store itself is added with one more command below.

<!-- section: hosted -->
Run this once:

```sh
copilot mcp add --transport http {{app.name}} "{{hosted.url}}"
```

Then start `copilot` and type `/mcp auth {{app.name}}`. Your browser opens the WordPress.com approval page. Choose which store to work on in conversation.

The Copilot cloud agent cannot sign in to a store this way; use Self-hosted there.

<!-- section: self-hosted -->
**Copilot CLI** (needs Node.js 18 or newer)

{{> shell-values}}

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
