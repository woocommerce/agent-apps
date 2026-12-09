# Where to enter the connection in this app

You are running from the **woocommerce** package, which is the Hosted one. If the merchant needs Self-hosted instead, they install **woocommerce-self-hosted** and remove this one; the steps for both are below.

## Hosted

1. Install **woocommerce** above. There is no store URL to enter.
2. Start `gemini` and type `/mcp auth woocommerce`. Your browser opens the WordPress.com approval page. After approving, tell Gemini which store to work on in conversation.

## Self-hosted

You need Node.js 18 or newer. During install, Gemini CLI asks for:

- **Store connection URL**: your store address followed by `/wp-json/mcp/mcp-adapter-default-server`
- **WordPress username**: the user you created for the assistant
- **Application password**: the one WordPress showed you for that user

The application password is kept in your system keychain.

## Notes

To change a value later run `gemini extensions config woocommerce`. Restart Gemini CLI after installing.
