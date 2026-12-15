<!-- section: install -->
These assistants have no app to install. You add your store on the assistant's own "connectors" or "integrations" screen.

<!-- section: hosted -->
Add a custom connector (also called a custom MCP server) with the URL you copied from your store, and sign in when the WordPress.com approval page opens.

| Assistant | Where |
| --- | --- |
| Grok (grok.com) | **Settings > Connectors > New Connector > Custom** |
| Gemini app | **Settings > Connected Apps**, add a custom app (personal Google accounts in the US only) |
| Mistral Work | **Connectors > Add Connector > Custom MCP Connector** (workspace admins) |
| Notion agents | **Add connection > Custom MCP server** (Business and Enterprise) |
| Manus | **Settings > Integrations > Custom MCP Servers** |
| Replit Agent | **Integrations**, add a custom MCP server |
| Lovable | Chat connectors, add a custom MCP server |
| Dust | **Spaces > Tools > Add tools > Add MCP server** (admins) |
| n8n | An **MCP Client Tool** node with OAuth2 |
| Copilot Studio | **Tools > Add a tool > New tool > Model Context Protocol** |

<!-- section: self-hosted -->
Only assistants that let you add a request header can use an application password, and your store must be reachable from the internet. Add a custom connector with your store address followed by `{{selfHosted.endpointPath}}` and an `Authorization` header.

| Assistant | Where the header goes |
| --- | --- |
| Mistral Work | Authentication: **HTTP Bearer Token / Basic Auth** |
| Replit Agent | Custom headers on the MCP server |
| Dust | Custom headers on the MCP server |
| n8n | **MCP Client Tool** node, header authentication |

{{> basic-header}}

Grok, the Gemini app, Notion, Manus and Lovable only document sign-in, so only Hosted works there, and for now that means reading only (see the note at the top).

<!-- section: notes -->
These assistants do not load the WooCommerce skills. They can still use the store, but without the step-by-step guidance and the confirm-before-writing habits the skills add, so check each change they propose with extra care.
