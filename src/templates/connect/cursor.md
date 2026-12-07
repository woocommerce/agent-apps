<!-- section: install -->
**Cursor**

Open the marketplace at https://cursor.com/marketplace, find **WooCommerce**, and choose **Add to Cursor**. Pick **{{hosted.plugin}}** (Hosted) or **{{selfHosted.plugin}}** (Self-hosted); install only one of the two.

Until the listing is live, a team admin can import this repository under **Dashboard > Plugins & MCPs**, or you can copy the plugin folder from `platforms/cursor/` into `~/.cursor/plugins/local/` and reload.

**Grok Bot**

Open **Connect apps**, find **WooCommerce**, and add it.

<!-- section: hosted -->
1. Open **Plugins**, choose **Configure** on WooCommerce (in Grok Bot: open the app's page), and paste the URL you copied from your store into **Store connection URL**.
2. Connect. Your browser opens the WordPress.com approval page.

If Grok Bot says **Finish setting up**, the URL is still empty: fill it in on the app's page and connect again.

<!-- section: self-hosted -->
Open **Plugins**, choose **Configure** on WooCommerce (Self-hosted) (in Grok Bot: open the app's page), and fill in:

{{> three-values}}

In Cursor the connection runs on your computer and needs Node.js 18 or newer. In Grok Bot it runs on the Bot's cloud computer, so your store must be reachable from the internet.

<!-- section: notes -->
Start a new chat after connecting so the store tools load.
