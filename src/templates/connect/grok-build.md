<!-- section: install -->
In a terminal run:

```sh
grok plugin install {{repo.slug}}#platforms/grok-build/{{app.name}}
```

This adds the WooCommerce skills. The store itself is added with one more command below.

<!-- section: hosted -->
Run this once:

```sh
grok mcp add --transport http {{app.name}} "{{hosted.url}}"
```

The first time Grok uses WooCommerce, your browser opens the WordPress.com approval page. Choose which store to work on in conversation.

<!-- section: self-hosted -->
You need Node.js 18 or newer.

{{> shell-values}}

2. Open a new terminal and run this once, exactly as written (the single quotes matter):

   ```sh
   grok mcp add {{app.name}} -e 'WP_API_URL=${WP_API_URL}' -e 'WP_API_USERNAME=${WP_API_USERNAME}' -e 'WP_API_PASSWORD=${WP_API_PASSWORD}' -e OAUTH_ENABLED=false -- npx -y {{proxy.spec}}
   ```

<!-- section: notes -->
Run `grok mcp doctor {{app.name}}` to check the connection, then start a new session.
