# Where to enter the connection in this app

## Hosted

Run these once, with the URL you copied from your store:

```sh
muse mcp add woocommerce --url "PASTE-YOUR-STORE-CONNECTION-URL" --user
muse mcp login woocommerce
```

Your browser opens the WordPress.com approval page.

## Self-hosted

You need Node.js 18 or newer.

1. Put the three values in your shell profile (for example `~/.zshrc`), so the password is not saved in Muse Code's settings:

   ```sh
   export WP_API_URL="https://YOUR-STORE/wp-json/mcp/mcp-adapter-default-server"
   export WP_API_USERNAME="YOUR-ASSISTANT-USERNAME"
   export WP_API_PASSWORD="YOUR APPLICATION PASSWORD"
   ```

2. Open a new terminal and run this once:

   ```sh
   muse mcp add woocommerce --env-var WP_API_URL --env-var WP_API_USERNAME --env-var WP_API_PASSWORD -e OAUTH_ENABLED=false --user -- npx -y @automattic/mcp-wordpress-remote@0.5.6
   ```

## Notes

Start a new session after connecting so the store tools load.
