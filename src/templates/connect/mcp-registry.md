<!-- section: install -->
Apps that read the MCP Registry (VS Code, GitHub Copilot, Devin, Zed) list **WooCommerce** in their MCP server browser once the entry is published. Choose it and follow the app's prompts.

<!-- section: hosted -->
Choose the connection whose address starts with `https://public-api.wordpress.com/`. When asked for `site`, enter your store's address without `https://` (for example `example.com`). Sign in when the WordPress.com approval page opens.

<!-- section: self-hosted -->
Choose the connection whose address ends with `{{selfHosted.endpointPath}}`. When asked for `store_domain`, enter your store's address without `https://`. When asked for the `Authorization` header, enter the header value.

{{> basic-header}}

<!-- section: notes -->
Registry entries carry the connection only. Install the skills as well with `npx skills add {{repo.slug}}`.
