# Where to enter the connection in this app

This package runs in several apps. Use the section for the app you are running in.

## GitHub Copilot

### Hosted

Run this once, with the URL you copied from your store:

```sh
copilot mcp add --transport http woocommerce "PASTE-YOUR-STORE-CONNECTION-URL"
```

Then start `copilot` and type `/mcp auth woocommerce`. Your browser opens the WordPress.com approval page.

The Copilot cloud agent cannot sign in to a store this way; use Self-hosted there.

### Self-hosted

**Copilot CLI** (needs Node.js 18 or newer)

1. Put the three values in your shell profile (for example `~/.zshrc`), so the password is not saved in Copilot's settings:

   ```sh
   export WP_API_URL="https://YOUR-STORE/wp-json/mcp/mcp-adapter-default-server"
   export WP_API_USERNAME="YOUR-ASSISTANT-USERNAME"
   export WP_API_PASSWORD="YOUR APPLICATION PASSWORD"
   ```

2. Add this server to `~/.copilot/mcp-config.json`, inside `"mcpServers"`:

   ```json
   "woocommerce": {
     "type": "stdio",
     "command": "npx",
     "args": ["-y", "@automattic/mcp-wordpress-remote@0.5.6"],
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
"woocommerce": {
  "type": "http",
  "url": "https://YOUR-STORE/wp-json/mcp/mcp-adapter-default-server",
  "headers": { "Authorization": "$COPILOT_MCP_WOOCOMMERCE_AUTH" },
  "tools": ["*"]
}
```

The header value is the word `Basic`, a space, and then your username and application password joined by a colon and base64-encoded. Make it on your own computer, never in a chat:

- macOS or Linux, in Terminal: `printf '%s' 'USERNAME:APPLICATION PASSWORD' | base64`
- Windows, in PowerShell: `[Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes('USERNAME:APPLICATION PASSWORD'))`

The value to enter is `Basic ` followed by what that prints.

### Notes

Restart Copilot after connecting so the store tools load.

## VS Code

### Hosted

Add this to `.mcp.json` at the root of your workspace (or to `~/.copilot/mcp-config.json` for every workspace), with the URL you copied from your store:

```json
{
  "mcpServers": {
    "woocommerce": {
      "type": "http",
      "url": "PASTE-YOUR-STORE-CONNECTION-URL",
      "tools": ["*"]
    }
  }
}
```

VS Code opens the WordPress.com approval page the first time the store is used.

### Self-hosted

You need Node.js 18 or newer.

1. Put the three values in your shell profile (for example `~/.zshrc`) and restart VS Code, so the password is not saved in a settings file:

   ```sh
   export WP_API_URL="https://YOUR-STORE/wp-json/mcp/mcp-adapter-default-server"
   export WP_API_USERNAME="YOUR-ASSISTANT-USERNAME"
   export WP_API_PASSWORD="YOUR APPLICATION PASSWORD"
   ```

2. Add this to `~/.copilot/mcp-config.json`:

   ```json
   {
     "mcpServers": {
       "woocommerce": {
         "type": "stdio",
         "command": "npx",
         "args": ["-y", "@automattic/mcp-wordpress-remote@0.5.6"],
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

### Notes

Do not put this in `.vscode/mcp.json`: that older format is no longer read by agent sessions. Start a new chat after connecting.

## Kiro

### Hosted

Add this to `~/.kiro/settings/mcp.json`, with the URL you copied from your store:

```json
{
  "mcpServers": {
    "woocommerce": {
      "url": "PASTE-YOUR-STORE-CONNECTION-URL"
    }
  }
}
```

Kiro opens the WordPress.com approval page the first time the store is used.

### Self-hosted

You need Node.js 18 or newer.

1. Put the three values in your shell profile (for example `~/.zshrc`):

   ```sh
   export WP_API_URL="https://YOUR-STORE/wp-json/mcp/mcp-adapter-default-server"
   export WP_API_USERNAME="YOUR-ASSISTANT-USERNAME"
   export WP_API_PASSWORD="YOUR APPLICATION PASSWORD"
   ```

2. In Kiro's settings add `WP_API_URL`, `WP_API_USERNAME` and `WP_API_PASSWORD` to **Mcp Approved Env Vars**.
3. Add this to `~/.kiro/settings/mcp.json`:

   ```json
   {
     "mcpServers": {
       "woocommerce": {
         "command": "npx",
         "args": ["-y", "@automattic/mcp-wordpress-remote@0.5.6"],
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

### Notes

Restart Kiro after connecting so the store tools load.

## Agent Plugins (portable)

### Hosted

In your app's MCP settings add a remote (HTTP) server named `woocommerce` whose URL is the one you copied from your store, and sign in when the WordPress.com approval page opens.

### Self-hosted

You need Node.js 18 or newer. In your app's MCP settings add a local server named `woocommerce` that runs `npx -y @automattic/mcp-wordpress-remote@0.5.6` with these environment variables, set in the app's settings or your own shell:

| Variable | Value |
| --- | --- |
| `WP_API_URL` | Your store address followed by `/wp-json/mcp/mcp-adapter-default-server` |
| `WP_API_USERNAME` | The assistant's WordPress username |
| `WP_API_PASSWORD` | The application password |
| `OAUTH_ENABLED` | `false` |
