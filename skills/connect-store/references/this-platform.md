# Where to enter the connection in this app

This copy is the general one, used when the skills were installed on their own. Packaged apps replace it with the exact steps for that app.

Find the app you are running in below. If it is not listed, look for a settings screen named **MCP servers**, **Connectors**, **Tools** or **Integrations** and add a server there.

## Hosted (store connected to WordPress.com)

Add a remote (HTTP) MCP server with the URL `https://public-api.wordpress.com/wpcom/v2/woo-chatgpt-mcp/v1`. Choose OAuth or "sign in" when asked. No password or per-store URL is needed; after signing in, the assistant lists the stores on the account and the merchant says which one.

## Self-hosted

If the app can send a request header, add a remote (HTTP) MCP server with the store connection URL and an `Authorization` header. The header value is `Basic ` followed by the base64 form of `username:application-password`; the merchant produces it on their own computer, not in the chat.

If the app starts local servers instead, add one that runs `npx -y @automattic/mcp-wordpress-remote@0.5.6` with these environment variables, set by the merchant in the app's settings or in a private file on their own computer, never in the chat:

| Variable | Value |
| --- | --- |
| `WP_API_URL` | Store address followed by `/wp-json/mcp/mcp-adapter-default-server` |
| `WP_API_USERNAME` | The assistant's WordPress username |
| `WP_API_PASSWORD` | The application password |
| `OAUTH_ENABLED` | `false`, so the bridge uses the application password and does not start a WordPress.com sign-in |

Per-app guides are in `docs/connect/` of https://github.com/woocommerce/agent-apps.
