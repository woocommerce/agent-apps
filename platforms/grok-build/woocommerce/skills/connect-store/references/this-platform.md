# Where to enter the connection in this app

## Hosted

Run this once, with the URL you copied from your store:

```sh
grok mcp add --transport http woocommerce "PASTE-YOUR-STORE-CONNECTION-URL"
```

The first time Grok uses the store, your browser opens the WordPress.com approval page.

## Self-hosted

You need Node.js 18 or newer.

1. Put the three values in your shell profile (for example `~/.zshrc`), so the password is not saved in Grok's settings:

   ```sh
   export WP_API_URL="https://YOUR-STORE/wp-json/mcp/mcp-adapter-default-server"
   export WP_API_USERNAME="YOUR-ASSISTANT-USERNAME"
   export WP_API_PASSWORD="YOUR APPLICATION PASSWORD"
   ```

2. Open a new terminal and run this once, exactly as written (the single quotes matter):

   ```sh
   grok mcp add woocommerce -e 'WP_API_URL=${WP_API_URL}' -e 'WP_API_USERNAME=${WP_API_USERNAME}' -e 'WP_API_PASSWORD=${WP_API_PASSWORD}' -e OAUTH_ENABLED=false -- npx -y @automattic/mcp-wordpress-remote@0.5.6
   ```

## Notes

Run `grok mcp doctor woocommerce` to check the connection, then start a new session.
