<!-- section: install -->
Apps that read the MCP Registry (VS Code, GitHub Copilot, Devin, Zed) list **WooCommerce** in their MCP server browser once the entry is published. Choose it and follow the app's prompts.

<!-- section: hosted -->
Choose the connection for `{{hosted.url}}` (no URL variable to fill in). Sign in when the WordPress.com approval page opens, then tell your assistant which store to work on in conversation.

<!-- section: self-hosted -->
Choose the connection whose address ends with `{{selfHosted.endpointPath}}`. When asked for `store_domain`, enter your store's address without `https://`. When asked for the `Authorization` header, enter the header value.

{{> basic-header}}

<!-- section: notes -->
Registry entries carry the connection only. Install the skills as well with `npx skills add {{repo.slug}}`.
