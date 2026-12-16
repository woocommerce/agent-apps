<!-- section: install -->
Dots use the plugins installed and switched on in your ChatGPT account. Set up WooCommerce in ChatGPT first (see `docs/connect/openai.md`), then allow your dot to use it in ChatGPT's app controls.

<!-- section: hosted -->
In ChatGPT, turn on the WooCommerce plugin (or add `{{hosted.url}}` as a custom MCP server, which comes without the WooCommerce skills: see the note in `docs/connect/openai.md`) and approve on the WordPress.com page. If WooCommerce then shows in your dot's app controls, the dot uses the same connection; tell it which store to work on in conversation.

<!-- section: self-hosted -->
Not available. Dots sign in the same way ChatGPT does, through WordPress.com only. For Self-hosted, use an assistant that supports application passwords.

<!-- section: notes -->
OpenAI has not said which plugins count as "supported" for dots. If your dot does not see the store, try the connection in ChatGPT itself, which uses the same plugin.
