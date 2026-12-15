# Where to enter the connection in this app

You are running from the **woocommerce-self-hosted** package, which is the Self-hosted one. If the merchant needs Hosted instead, they install **woocommerce** and remove this one; the steps for both are below.

## Hosted

1. During install, paste the URL you copied from your store when asked for **Store connection URL**.
2. Start `gemini` and type `/mcp auth woocommerce`. Your browser opens the WordPress.com approval page.

## Self-hosted

You need Node.js 18 or newer. During install, Gemini CLI asks for:

- **Store connection URL**: your store address followed by `/wp-json/mcp/mcp-adapter-default-server`
- **WordPress username**: the user you created for the assistant
- **Application password**: the one WordPress showed you for that user

The application password is kept in your system keychain.

## Notes

To change a value later run `gemini extensions config woocommerce`. Restart Gemini CLI after installing.
