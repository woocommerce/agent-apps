<!-- section: install -->
In Kiro open **Powers**, choose **Import power from a repository URL**, and enter `{{repo.url}}/tree/trunk/platforms/agent-plugins/{{app.name}}`.

This adds the WooCommerce skills. The store itself is added in the next step.

<!-- section: hosted -->
Add this to `~/.kiro/settings/mcp.json`, with the URL you copied from your store:

```json
{
  "mcpServers": {
    "{{app.name}}": {
      "url": "PASTE-YOUR-STORE-CONNECTION-URL"
    }
  }
}
```

Kiro opens the WordPress.com approval page the first time the store is used.

<!-- section: self-hosted -->
You need Node.js 18 or newer.

1. Put the three values in your shell profile (for example `~/.zshrc`):

   ```sh
   export WP_API_URL="https://YOUR-STORE{{selfHosted.endpointPath}}"
   export WP_API_USERNAME="YOUR-ASSISTANT-USERNAME"
   export WP_API_PASSWORD="YOUR APPLICATION PASSWORD"
   ```

2. In Kiro's settings add `WP_API_URL`, `WP_API_USERNAME` and `WP_API_PASSWORD` to **Mcp Approved Env Vars**.
3. Add this to `~/.kiro/settings/mcp.json`:

   ```json
   {
     "mcpServers": {
       "{{app.name}}": {
         "command": "npx",
         "args": ["-y", "{{proxy.spec}}"],
         "env": {
           "WP_API_URL": "${WP_API_URL}",
           "WP_API_USERNAME": "${WP_API_USERNAME}",
           "WP_API_PASSWORD": "${WP_API_PASSWORD}",
           "OAUTH_ENABLED": "false"
         }
       }
     }
   }
   ```

<!-- section: notes -->
Restart Kiro after connecting so the store tools load.
