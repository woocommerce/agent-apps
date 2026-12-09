<!-- section: install -->
**Claude Code**

Start Claude Code and type one of these (install only one of the two):

```text
/plugin install {{hosted.plugin}} --marketplace {{repo.slug}}
/plugin install {{selfHosted.plugin}} --marketplace {{repo.slug}}
```

The first is for Hosted, the second for Self-hosted.

**Claude on the web, Claude Desktop and Cowork**

1. Open the plugins screen, choose **Add > Add marketplace**, and enter `{{repo.url}}`.
2. Install **{{hosted.plugin}}**. This adds the WooCommerce skills; the store itself is added as a connector in the next step.

<!-- section: hosted -->
**Claude Code**

1. Install **{{hosted.plugin}}** above. There is no store URL to enter.
2. Type `/mcp`, choose **woocommerce**, then **Authenticate**. Your browser opens the WordPress.com approval page. After approving, tell Claude which store to work on in conversation.

**Claude on the web, Claude Desktop and Cowork**

1. Go to https://claude.ai/customize/connectors and choose **Add > Add custom connector**.
2. Name: `WooCommerce`. URL: `{{hosted.url}}`. Choose **Add**.
3. Choose **Connect** on the new connector and approve on the WordPress.com page. Tell Claude which store to work on in conversation.

<!-- section: self-hosted -->
**Claude Code** (needs Node.js 18 or newer on your computer)

When you install **{{selfHosted.plugin}}** from `/plugin`, Claude Code shows a form. Fill in:

{{> three-values}}

The application password is hidden as you type and kept in your computer's secure storage.

**Claude Desktop**

Use the WooCommerce extension file instead; it has the same form. See the Claude Desktop guide in `docs/connect/claude-desktop.md`.

**Claude on the web and Cowork**

Your store must be reachable from the internet.

1. Go to https://claude.ai/customize/connectors and choose **Add > Add custom connector**.
2. Name: `WooCommerce`. URL: your store address followed by `{{selfHosted.endpointPath}}`.
3. Open the request headers section, choose **Authorization (no prefix)**, and enter the header value.

{{> basic-header}}

<!-- section: notes -->
After connecting in Claude Code, start a new session so the store tools load. On the web, start a new chat.
