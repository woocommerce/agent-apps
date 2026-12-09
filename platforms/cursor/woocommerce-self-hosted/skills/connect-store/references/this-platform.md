# Where to enter the connection in this app

You are running from the **woocommerce-self-hosted** package, which is the Self-hosted one. If the merchant needs Hosted instead, they install **woocommerce** and remove this one; the steps for both are below.

## Hosted

1. Install **woocommerce** above. There is no store URL to fill in.
2. Connect. Your browser opens the WordPress.com approval page. After approving, tell your assistant which store to work on in conversation.

## Self-hosted

Open **Plugins**, choose **Configure** on WooCommerce (Self-hosted) (in Grok Bot: open the app's page), and fill in:

- **Store connection URL**: your store address followed by `/wp-json/mcp/mcp-adapter-default-server`
- **WordPress username**: the user you created for the assistant
- **Application password**: the one WordPress showed you for that user

In Cursor the connection runs on your computer and needs Node.js 18 or newer. In Grok Bot it runs on the Bot's cloud computer, so your store must be reachable from the internet.

## Notes

Start a new chat after connecting so the store tools load.
