<!-- section: install -->
In a terminal run:

```sh
npx skills add {{repo.slug}}
```

Pick your app when asked. This adds the WooCommerce skills; the store itself is added in your app's MCP settings.

<!-- section: hosted -->
Add a remote (HTTP) MCP server named `{{app.name}}` whose URL is the one you copied from your store. Sign in when the WordPress.com approval page opens.

| App | Where |
| --- | --- |
| Amp | `amp mcp add {{app.name}} PASTE-YOUR-STORE-CONNECTION-URL` |
| OpenCode | In `opencode.json`, a server of type `remote` with that `url`; then `opencode mcp auth {{app.name}}` |
| Goose | **Extensions > Add custom extension**, type **Streamable HTTP**, with that URL |
| Zed | **Settings > AI > MCP Servers > Add Remote Server** |
| Cline | **MCP Servers > Configure**, a server with `"type": "streamableHttp"` and that `url` |
| Junie | In `~/.junie/mcp/mcp.json`, a server with that `url`; authorize from `/mcp` |
| Warp | **MCP servers > Add**, a URL server |
| Devin | **Customize > MCPs > New MCP**, type HTTP |
| Factory Droid | `droid mcp add {{app.name}} PASTE-YOUR-STORE-CONNECTION-URL --type http` |

<!-- section: self-hosted -->
You need Node.js 18 or newer. Add a local MCP server named `{{app.name}}` that runs `npx -y {{proxy.spec}}` with these environment variables. Set them in the app's settings where it has a place for secrets:

| Variable | Value |
| --- | --- |
| `WP_API_URL` | Your store address followed by `{{selfHosted.endpointPath}}` |
| `WP_API_USERNAME` | The assistant's WordPress username |
| `WP_API_PASSWORD` | The application password |
| `OAUTH_ENABLED` | `false` |

If the app has no place for secrets and reads the values from your environment instead:

{{> shell-values}}

<!-- section: notes -->
Each app names these settings a little differently. If yours is not listed, look for **MCP servers**, **Extensions**, **Tools** or **Connectors** in its settings.
