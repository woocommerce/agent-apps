# Where to enter the connection in this app

You are running from the **woocommerce-self-hosted** package, which is the Self-hosted one. If the merchant needs Hosted instead, they install **woocommerce** and remove this one; the steps for both are below.

## Hosted

1. Open the plugin's settings and paste the URL you copied from your store into **Store connection URL**.
2. Switch the plugin on. Your browser opens the WordPress.com approval page.

## Self-hosted

You need Node.js 18 or newer. Open the plugin's settings and fill in:

- **Store connection URL**: your store address followed by `/wp-json/mcp/mcp-adapter-default-server`
- **WordPress username**: the user you created for the assistant
- **Application password**: the one WordPress showed you for that user

Antigravity may show the application password as you type it, so fill this in where nobody else can see your screen.

Then switch the plugin on. The connection runs on your computer, so it is not available to Remote Agents.

## Notes

Start a new conversation after switching the plugin on so the store tools load.
