Ask your assistant "Why can't you reach my store?" and it will work out which step failed. The usual causes:

| What you see | What to do |
| --- | --- |
| The assistant says it has no WooCommerce tools | The connection was not saved, or the app needs a restart or a new chat. Repeat step 3. |
| Hosted: WordPress.com refuses your account right after sign-in | This connection is in limited testing and does not accept every account yet. It is not something you did wrong. Where this app offers Self-hosted, you can use that instead. |
| Hosted: your store is not in the list the assistant shows | Check **WooCommerce > Settings > AI tools** in the store (or its Jetpack connection), that it runs WooCommerce 11.4 or newer, and that you signed in with the WordPress.com account that manages it. |
| Hosted: the assistant can read but every change is refused | One possible cause is that you chose **Read only** when signing in, or in WordPress.com under **Preferences > AI and MCP**. Another is that your role on the store does not allow the change. Before you change the setting, know that it applies to every AI app connected to your account. |
| "Not found" (404) | Hosted: if you typed the server URL by hand, check it is `{{hosted.url}}`; otherwise note the exact error, since this connection is in limited testing and may have moved. Self-hosted: check the MCP Adapter plugin is active, permalinks are not **Plain**, and the URL ends with `{{selfHosted.endpointPath}}`. |
| "Not allowed" or a sign-in error (401) | Hosted: sign in again with the WordPress.com account that manages the store. Self-hosted: check the username, and that you entered the application password, not the account password. |
| "Permission denied" (403) | Hosted: possibly the WordPress.com account you signed in with does not have permission for that action on the store; if every request is refused, see the limited-testing row above. Self-hosted: the user's role is too low; set the assistant's user to **Shop manager**. |
| "Application passwords are not available" | The store needs `https://`, or a security plugin has turned application passwords off. |
| Timeout or "could not connect" | The store is not reachable from the app, for example a store on a private network. |
