<!-- section: install -->
1. Run **Chat: Install Plugin from Source** from the Command Palette.
2. Enter `{{repo.url}}` and choose **{{app.name}}**.

This adds the WooCommerce skills. The store itself is added in the next step.

<!-- section: hosted -->
Add this to `.mcp.json` at the root of your workspace (or to `~/.copilot/mcp-config.json` for every workspace), with the URL you copied from your store:

```json
{
  "mcpServers": {
    "{{app.name}}": {
      "type": "http",
      "url": "PASTE-YOUR-STORE-CONNECTION-URL",
      "tools": ["*"]
    }
  }
}
```

VS Code opens the WordPress.com approval page the first time the store is used.

<!-- section: self-hosted -->
You need Node.js 18 or newer.

1. Put the three values in your shell profile (for example `~/.zshrc`) and restart VS Code, so the password is not saved in a settings file:

   ```sh
   export WP_API_URL="https://YOUR-STORE{{selfHosted.endpointPath}}"
   export WP_API_USERNAME="YOUR-ASSISTANT-USERNAME"
   export WP_API_PASSWORD="YOUR APPLICATION PASSWORD"
   ```

2. Add this to `~/.copilot/mcp-config.json`:

   ```json
   {
     "mcpServers": {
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
     }
   }
   ```

<!-- section: notes -->
Do not put this in `.vscode/mcp.json`: that older format is no longer read by agent sessions. Start a new chat after connecting.
