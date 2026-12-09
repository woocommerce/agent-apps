<!-- section: install -->
Install the package from this repository in your app. It is in `platforms/agent-plugins/{{app.name}}`. This adds the WooCommerce skills; the store itself is added in your app's MCP settings.

<!-- section: hosted -->
In your app's MCP settings add a remote (HTTP) server named `{{app.name}}` with the URL `{{hosted.url}}`, and sign in when the WordPress.com approval page opens. Choose which store to work on in conversation.

<!-- section: self-hosted -->
You need Node.js 18 or newer. In your app's MCP settings add a local server named `{{app.name}}` that runs `npx -y {{proxy.spec}}` with these environment variables. Set them in the app's settings where it has a place for secrets:

| Variable | Value |
| --- | --- |
| `WP_API_URL` | Your store address followed by `{{selfHosted.endpointPath}}` |
| `WP_API_USERNAME` | The assistant's WordPress username |
| `WP_API_PASSWORD` | The application password |
| `OAUTH_ENABLED` | `false` |

If the app has no place for secrets and reads the values from your environment instead:

{{> shell-values}}
