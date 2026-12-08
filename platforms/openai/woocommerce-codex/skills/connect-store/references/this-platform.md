# Where to enter the connection in this app

## Hosted

**ChatGPT**

When you turn the plugin on, ChatGPT asks for your store's URL. Paste the URL you copied from your store, then approve on the WordPress.com page.

If WooCommerce is not in the plugin list yet: open https://chatgpt.com/plugins, choose the plus button, then **Add custom MCP server**. Name: `WooCommerce`. Server URL: the URL you copied from your store. Authentication: **OAuth**. Choose **Create as a plugin** and approve on the WordPress.com page.

**Codex**

Run these once, with the URL you copied from your store:

```sh
codex mcp add woocommerce --url "PASTE-YOUR-STORE-CONNECTION-URL"
codex mcp login woocommerce
```

## Self-hosted

**ChatGPT**

Not available. ChatGPT can only sign in to a store through WordPress.com; it has no place to enter an application password. ChatGPT uses Hosted, which can only read for now (see the note at the top). To change things, use Codex with Self-hosted.

**Codex** (needs Node.js 18 or newer)

1. Keep the three values in a file that only you can read. In a terminal run:

   ```sh
   touch ~/.woocommerce-assistant && chmod 600 ~/.woocommerce-assistant
   ```

   Open `~/.woocommerce-assistant` in a text editor and put these three lines in it:

   ```sh
   export WP_API_URL="https://YOUR-STORE/wp-json/mcp/mcp-adapter-default-server"
   export WP_API_USERNAME="YOUR-ASSISTANT-USERNAME"
   export WP_API_PASSWORD="YOUR APPLICATION PASSWORD"
   ```

   Save the file and run `chmod 600 ~/.woocommerce-assistant` once more: some editors replace the file when they save, and the new one may be readable by others.

   Then add this line to your shell profile (for example `~/.zshrc`) and open a new terminal:

   ```sh
   . ~/.woocommerce-assistant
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
