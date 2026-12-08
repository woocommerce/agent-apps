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

2. Open a new terminal and run this once:

   ```sh
   muse mcp add woocommerce --env-var WP_API_URL --env-var WP_API_USERNAME --env-var WP_API_PASSWORD -e OAUTH_ENABLED=false --user -- npx -y @automattic/mcp-wordpress-remote@0.5.6
   ```

## Notes

Start a new session after connecting so the store tools load.
