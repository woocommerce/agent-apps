<!-- section: install -->
In a terminal run:

```sh
grok plugin install {{repo.slug}}#platforms/grok-build/{{app.name}}
```

This adds the WooCommerce skills. The store itself is added with one more command below.

<!-- section: hosted -->
Run this once, with the URL you copied from your store:

```sh
grok mcp add --transport http {{app.name}} "PASTE-YOUR-STORE-CONNECTION-URL"
```

The first time Grok uses the store, your browser opens the WordPress.com approval page.

<!-- section: self-hosted -->
You need Node.js 18 or newer.

1. Put the three values in your shell profile (for example `~/.zshrc`), so the password is not saved in Grok's settings:

   ```sh
   export WP_API_URL="https://YOUR-STORE{{selfHosted.endpointPath}}"
   export WP_API_USERNAME="YOUR-ASSISTANT-USERNAME"
   export WP_API_PASSWORD="YOUR APPLICATION PASSWORD"
   ```

2. Open a new terminal and run this once, exactly as written (the single quotes matter):

   ```sh
   grok mcp add {{app.name}} -e 'WP_API_URL=${WP_API_URL}' -e 'WP_API_USERNAME=${WP_API_USERNAME}' -e 'WP_API_PASSWORD=${WP_API_PASSWORD}' -e OAUTH_ENABLED=false -- npx -y {{proxy.spec}}
   ```

<!-- section: notes -->
Run `grok mcp doctor {{app.name}}` to check the connection, then start a new session.
