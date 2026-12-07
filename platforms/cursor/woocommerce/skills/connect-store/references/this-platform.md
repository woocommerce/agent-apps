# Where to enter the connection in this app

You are running from the **woocommerce** package, which is the Hosted one. If the merchant needs Self-hosted instead, they install **woocommerce-self-hosted** and remove this one; the steps for both are below.

## Hosted

1. Open **Plugins**, choose **Configure** on WooCommerce (in Grok Bot: open the app's page), and paste the URL you copied from your store into **Store connection URL**.
2. Connect. Your browser opens the WordPress.com approval page.

If Grok Bot says **Finish setting up**, the URL is still empty: fill it in on the app's page and connect again.

## Self-hosted

Open **Plugins**, choose **Configure** on WooCommerce (Self-hosted) (in Grok Bot: open the app's page), and fill in:

- **Store connection URL**: your store address followed by `/wp-json/mcp/mcp-adapter-default-server`
- **WordPress username**: the user you created for the assistant
- **Application password**: the one WordPress showed you for that user

In Cursor the connection runs on your computer and needs Node.js 18 or newer. In Grok Bot it runs on the Bot's cloud computer, so your store must be reachable from the internet.

## Notes

Start a new chat after connecting so the store tools load.
