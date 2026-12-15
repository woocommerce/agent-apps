# Where to enter the connection in this app

This package runs in several apps. Use the section for the app you are running in.

## GitHub Copilot

### Hosted

Run this once:

```sh
copilot mcp add --transport http woocommerce "https://public-api.wordpress.com/wpcom/v2/woo-chatgpt-mcp/v1"
```

Then start `copilot` and type `/mcp auth woocommerce`. Your browser opens the WordPress.com approval page. Choose which store to work on in conversation.

The Copilot cloud agent cannot sign in to a store this way; use Self-hosted there.

### Self-hosted

**Copilot CLI** (needs Node.js 18 or newer)

1. Keep the three values in a folder that only you can open. In a terminal run:

   ```sh
   mkdir -p ~/.woocommerce-assistant && chmod 700 ~/.woocommerce-assistant
   ```

   In a text editor, create the file `~/.woocommerce-assistant/values` and put these three lines in it:

   ```sh
   export WP_API_URL="https://YOUR-STORE/wp-json/mcp/mcp-adapter-default-server"
   export WP_API_USERNAME="YOUR-ASSISTANT-USERNAME"
   export WP_API_PASSWORD="YOUR APPLICATION PASSWORD"
   ```

   Nobody else can open that folder, so the file in it stays private however your editor saves it.

   Then add this line to your shell profile (for example `~/.zshrc`) and open a new terminal:

   ```sh
   . ~/.woocommerce-assistant/values
   ```

   Do not put the password in the shell profile itself: profiles are often backed up or shared between computers. Programs you start from that terminal can read the three values, so use this on your own computer only.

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

The header value is the word `Basic`, a space, and then your username and application password joined by a colon and base64-encoded. Make it on your own computer, never in a chat. The commands below ask for the pair without showing it, so it is not left in your terminal's history.

- macOS or Linux, in Terminal (bash or zsh): paste the line below and press Enter. Then type `USERNAME:APPLICATION PASSWORD` (nothing shows while you type) and press Enter again. Ctrl-C cancels and leaves the terminal as it was.

  ```sh
  (trap 'stty echo' EXIT; trap 'exit 130' INT; stty -echo; IFS= read -r pair; printf '%s' "$pair" | base64 | tr -d '\n'; echo)
  ```

- Windows, in PowerShell: paste the line below and press Enter. Then type `USERNAME:APPLICATION PASSWORD` and press Enter again.

  ```powershell
  $pair = Read-Host -AsSecureString; [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes([Net.NetworkCredential]::new('', $pair).Password)); Remove-Variable pair
  ```

The value to enter is `Basic ` followed by what that prints.

### Notes

Restart Copilot after connecting so the store tools load.

## VS Code

### Hosted

Add this to `.mcp.json` at the root of your workspace (or to `~/.copilot/mcp-config.json` for every workspace):

```json
{
  "mcpServers": {
    "woocommerce": {
      "type": "http",
      "url": "https://public-api.wordpress.com/wpcom/v2/woo-chatgpt-mcp/v1",
      "tools": ["*"]
    }
  }
}
```

VS Code opens the WordPress.com approval page the first time WooCommerce is used. Choose which store to work on in conversation.

### Self-hosted

You need Node.js 18 or newer.

1. Keep the three values in a folder that only you can open. In a terminal run:

   ```sh
   mkdir -p ~/.woocommerce-assistant && chmod 700 ~/.woocommerce-assistant
   ```

   In a text editor, create the file `~/.woocommerce-assistant/values` and put these three lines in it:

   ```sh
   export WP_API_URL="https://YOUR-STORE/wp-json/mcp/mcp-adapter-default-server"
   export WP_API_USERNAME="YOUR-ASSISTANT-USERNAME"
   export WP_API_PASSWORD="YOUR APPLICATION PASSWORD"
   ```

   Nobody else can open that folder, so the file in it stays private however your editor saves it.

   Then add this line to your shell profile (for example `~/.zshrc`) and open a new terminal:

   ```sh
   . ~/.woocommerce-assistant/values
   ```

   Do not put the password in the shell profile itself: profiles are often backed up or shared between computers. Programs you start from that terminal can read the three values, so use this on your own computer only.

   Quit VS Code completely and open it again so it sees the values. If the connection still says a value is missing, start VS Code from that new terminal with `code`, not from the Dock or the Start menu.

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

Add this to `~/.kiro/settings/mcp.json`:

```json
{
  "mcpServers": {
    "woocommerce": {
      "url": "https://public-api.wordpress.com/wpcom/v2/woo-chatgpt-mcp/v1"
    }
  }
}
```

Kiro opens the WordPress.com approval page the first time WooCommerce is used. Choose which store to work on in conversation.

### Self-hosted

You need Node.js 18 or newer.

1. Keep the three values in a folder that only you can open. In a terminal run:

   ```sh
   mkdir -p ~/.woocommerce-assistant && chmod 700 ~/.woocommerce-assistant
   ```

   In a text editor, create the file `~/.woocommerce-assistant/values` and put these three lines in it:

   ```sh
   export WP_API_URL="https://YOUR-STORE/wp-json/mcp/mcp-adapter-default-server"
   export WP_API_USERNAME="YOUR-ASSISTANT-USERNAME"
   export WP_API_PASSWORD="YOUR APPLICATION PASSWORD"
   ```

   Nobody else can open that folder, so the file in it stays private however your editor saves it.

   Then add this line to your shell profile (for example `~/.zshrc`) and open a new terminal:

   ```sh
   . ~/.woocommerce-assistant/values
   ```

   Do not put the password in the shell profile itself: profiles are often backed up or shared between computers. Programs you start from that terminal can read the three values, so use this on your own computer only.

   Quit Kiro completely and open it again so it sees the values. If the connection still says a value is missing, start Kiro from that new terminal, not from the Dock or the Start menu.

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

In your app's MCP settings add a remote (HTTP) server named `woocommerce` with the URL `https://public-api.wordpress.com/wpcom/v2/woo-chatgpt-mcp/v1`, and sign in when the WordPress.com approval page opens. Choose which store to work on in conversation.

### Self-hosted

You need Node.js 18 or newer. In your app's MCP settings add a local server named `woocommerce` that runs `npx -y @automattic/mcp-wordpress-remote@0.5.6` with these environment variables. Set them in the app's settings where it has a place for secrets:

| Variable | Value |
| --- | --- |
| `WP_API_URL` | Your store address followed by `/wp-json/mcp/mcp-adapter-default-server` |
| `WP_API_USERNAME` | The assistant's WordPress username |
| `WP_API_PASSWORD` | The application password |
| `OAUTH_ENABLED` | `false` |

If the app has no place for secrets and reads the values from your environment instead:

1. Keep the three values in a folder that only you can open. In a terminal run:

   ```sh
   mkdir -p ~/.woocommerce-assistant && chmod 700 ~/.woocommerce-assistant
   ```

   In a text editor, create the file `~/.woocommerce-assistant/values` and put these three lines in it:

   ```sh
   export WP_API_URL="https://YOUR-STORE/wp-json/mcp/mcp-adapter-default-server"
   export WP_API_USERNAME="YOUR-ASSISTANT-USERNAME"
   export WP_API_PASSWORD="YOUR APPLICATION PASSWORD"
   ```

   Nobody else can open that folder, so the file in it stays private however your editor saves it.

   Then add this line to your shell profile (for example `~/.zshrc`) and open a new terminal:

   ```sh
   . ~/.woocommerce-assistant/values
   ```

   Do not put the password in the shell profile itself: profiles are often backed up or shared between computers. Programs you start from that terminal can read the three values, so use this on your own computer only.
