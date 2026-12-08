<!-- section: install -->
In a terminal, from a copy of this repository, run:

```sh
muse plugins install platforms/muse-code/{{app.name}}
```

This adds the WooCommerce skills. The store itself is added with one more command below.

<!-- section: hosted -->
Run these once, with the URL you copied from your store:

```sh
muse mcp add {{app.name}} --url "PASTE-YOUR-STORE-CONNECTION-URL" --user
muse mcp login {{app.name}}
```

Your browser opens the WordPress.com approval page.

<!-- section: self-hosted -->
You need Node.js 18 or newer.

{{> shell-values}}

2. Open a new terminal and run this once:

   ```sh
   muse mcp add {{app.name}} --env-var WP_API_URL --env-var WP_API_USERNAME --env-var WP_API_PASSWORD -e OAUTH_ENABLED=false --user -- npx -y {{proxy.spec}}
   ```

<!-- section: notes -->
Start a new session after connecting so the store tools load.
