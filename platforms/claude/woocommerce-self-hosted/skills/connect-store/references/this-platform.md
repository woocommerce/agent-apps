# Where to enter the connection in this app

You are running from the **woocommerce-self-hosted** package, which is the Self-hosted one. If the merchant needs Hosted instead, they install **woocommerce** and remove this one; the steps for both are below.

## Hosted

**Claude Code**

1. Install **woocommerce** above. There is no store URL to enter.
2. Type `/mcp`, choose **woocommerce**, then **Authenticate**. Your browser opens the WordPress.com approval page. After approving, tell Claude which store to work on in conversation.

**Claude on the web, Claude Desktop and Cowork**

1. Go to https://claude.ai/customize/connectors and choose **Add > Add custom connector**.
2. Name: `WooCommerce`. URL: `https://public-api.wordpress.com/wpcom/v2/woo-chatgpt-mcp/v1`. Choose **Add**.
3. Choose **Connect** on the new connector and approve on the WordPress.com page. Tell Claude which store to work on in conversation.

## Self-hosted

**Claude Code** (needs Node.js 18 or newer on your computer)

When you install **woocommerce-self-hosted** from `/plugin`, Claude Code shows a form. Fill in:

- **Store connection URL**: your store address followed by `/wp-json/mcp/mcp-adapter-default-server`
- **WordPress username**: the user you created for the assistant
- **Application password**: the one WordPress showed you for that user

The application password is hidden as you type and kept in your computer's secure storage.

**Claude Desktop**

Use the WooCommerce extension file instead; it has the same form. See the Claude Desktop guide in `docs/connect/claude-desktop.md`.

**Claude on the web and Cowork**

Your store must be reachable from the internet.

1. Go to https://claude.ai/customize/connectors and choose **Add > Add custom connector**.
2. Name: `WooCommerce`. URL: your store address followed by `/wp-json/mcp/mcp-adapter-default-server`.
3. Open the request headers section, choose **Authorization (no prefix)**, and enter the header value.

The header value is the word `Basic`, a space, and then your username and application password joined by a colon and base64-encoded. Make it on your own computer, never in a chat. The commands below ask for the pair without showing it, so it is not left in your terminal's history.

- macOS or Linux, in Terminal (bash or zsh): paste the line below and press Enter. Then type `USERNAME:APPLICATION PASSWORD` (nothing shows while you type) and press Enter again. Ctrl-C cancels and leaves the terminal as it was.

  ```sh
  (trap 'stty echo' EXIT; trap 'exit 130' INT; stty -echo; IFS= read -r pair; printf '%s' "$pair" | base64 | tr -d '\n'; echo)
  ```

- Windows, in PowerShell: paste the line below and press Enter. Then type `USERNAME:APPLICATION PASSWORD` and press Enter again.

  ```powershell
  $pair = Read-Host -AsSecureString; [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes([Net.NetworkCredential]::new('', $pair).Password)); Remove-Variable pair
  ```

The value to enter is `Basic ` followed by what that prints.

## Notes

After connecting in Claude Code, start a new session so the store tools load. On the web, start a new chat.
