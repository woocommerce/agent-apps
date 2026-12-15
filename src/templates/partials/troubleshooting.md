Ask your assistant "Why can't you reach my store?" and it will work out which step failed. The usual causes:

| What you see | What to do |
| --- | --- |
| The assistant says it has no WooCommerce tools | The connection was not saved, or the app needs a restart or a new chat. Repeat step 3. |
| "Not found" (404) | Hosted: check the server URL is `{{hosted.url}}`, or if your store is missing after sign-in check **WooCommerce > Settings > AI tools** (or your existing Jetpack connection) and your WooCommerce version (11.4 or newer). Self-hosted: check the MCP Adapter plugin is active, permalinks are not **Plain**, and the URL ends with `{{selfHosted.endpointPath}}`. |
| "Not allowed" or a sign-in error (401) | Hosted: sign in again with the WordPress.com account that manages the store. Self-hosted: check the username, and that you entered the application password, not the account password. |
| Hosted: WordPress.com refuses your account right after sign-in | Hosted is in limited testing and does not accept every account yet. Use Self-hosted for now. |
| "Permission denied" (403) | Hosted: check that you signed in with a WordPress.com account that has permission on the store and that MCP access is enabled under WordPress.com **Preferences > AI and MCP**. Self-hosted: the user's role is too low; set the assistant's user to **Shop manager**. |
| "Application passwords are not available" | The store needs `https://`, or a security plugin has turned application passwords off. |
| Timeout or "could not connect" | The store is not reachable from the app, for example a store on a private network. |
