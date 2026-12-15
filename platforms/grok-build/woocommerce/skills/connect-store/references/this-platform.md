# Where to enter the connection in this app

## Hosted

Run this once:

```sh
grok mcp add --transport http woocommerce "https://public-api.wordpress.com/wpcom/v2/woo-chatgpt-mcp/v1"
```

The first time Grok uses WooCommerce, your browser opens the WordPress.com approval page. Choose which store to work on in conversation.

## Self-hosted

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

2. Open a new terminal and run this once, exactly as written (the single quotes matter):

   ```sh
   grok mcp add woocommerce -e 'WP_API_URL=${WP_API_URL}' -e 'WP_API_USERNAME=${WP_API_USERNAME}' -e 'WP_API_PASSWORD=${WP_API_PASSWORD}' -e OAUTH_ENABLED=false -- npx -y @automattic/mcp-wordpress-remote@0.5.6
   ```

## Notes

Run `grok mcp doctor woocommerce` to check the connection, then start a new session.
