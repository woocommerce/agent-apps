# Where to enter the connection in this app

You are running from the **woocommerce-self-hosted** package, which is the Self-hosted one. If the merchant needs Hosted instead, they install **woocommerce** and remove this one; the steps for both are below.

## Hosted

1. Install **woocommerce** above. No store URL is needed.
2. When Antigravity connects to WooCommerce, your browser opens the WordPress.com approval page. Sign in and approve, then tell your assistant which store to work on in conversation.

## Self-hosted

You need Node.js 18 or newer. Open the plugin's settings and fill in:

- **Store connection URL**: your store address followed by `/wp-json/mcp/mcp-adapter-default-server`
- **WordPress username**: the user you created for the assistant
- **Application password**: the one WordPress showed you for that user

Antigravity may show the application password as you type it, so fill this in where nobody else can see your screen.

Then switch the plugin on. The connection runs on your computer, so it is not available to Remote Agents.

## Notes

Start a new conversation after switching the plugin on so the store tools load.
