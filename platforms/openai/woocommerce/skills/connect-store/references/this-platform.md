# Where to enter the connection in this app

## Hosted

**ChatGPT**

Hosted here uses one fixed address and no store URL. The WordPress.com sign-in covers your whole account, so the assistant can reach every store on it; you choose which store to work on in conversation. No change to a store has been tested through this address yet. When you turn the plugin on, approve on the WordPress.com page.

If WooCommerce is not in the plugin list yet: open https://chatgpt.com/plugins, choose the plus button, then **Add custom MCP server**. Name: `WooCommerce`. Server URL: `https://public-api.wordpress.com/wpcom/v2/woo-chatgpt-mcp/v1`. Authentication: **OAuth**. Choose **Create as a plugin** and approve on the WordPress.com page. A server added this way comes without the WooCommerce skills, which are what tell the assistant to ask which store and to show a change and wait for your yes. Until the plugin is in the list, name the store yourself in each chat and check every change it proposes. Do that even if you choose **Read only** when you sign in: it has not been verified that Read only blocks every change.

**Codex**

Run these once. The sign-in covers your whole WordPress.com account:

```sh
codex mcp add woocommerce --url "https://public-api.wordpress.com/wpcom/v2/woo-chatgpt-mcp/v1"
codex mcp login woocommerce
```

Then tell Codex which store to work on in conversation.

## Self-hosted

**ChatGPT**

Not available. ChatGPT can only sign in through WordPress.com; it has no place to enter an application password. For Self-hosted, use Codex.

**Codex** (needs Node.js 18 or newer)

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

2. Add this to `~/.codex/config.toml`:

   ```toml
   [mcp_servers.woocommerce]
   command = "npx"
   args = ["-y", "@automattic/mcp-wordpress-remote@0.5.6"]
   env_vars = ["WP_API_URL", "WP_API_USERNAME", "WP_API_PASSWORD"]

   [mcp_servers.woocommerce.env]
   OAUTH_ENABLED = "false"
   ```

## Notes

Start a new chat or session after connecting so the store tools load.
