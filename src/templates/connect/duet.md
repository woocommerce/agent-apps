<!-- section: install -->
Claude Duet uses the plugins, skills and connectors already set up in your Claude account. Set up WooCommerce in Claude first (see `docs/connect/claude.md`), then open Duet.

<!-- section: hosted -->
Add WooCommerce as a connector in Claude:

1. Go to https://claude.ai/customize/connectors and choose **Add > Add custom connector**.
2. Name: `WooCommerce`. URL: `{{hosted.url}}`. Choose **Add**.
3. Choose **Connect** and approve on the WordPress.com page. Tell Claude which store to work on in conversation.

<!-- section: self-hosted -->
Your store must be reachable from the internet.

1. Go to https://claude.ai/customize/connectors and choose **Add > Add custom connector**.
2. Name: `WooCommerce`. URL: your store address followed by `{{selfHosted.endpointPath}}`.
3. Open the request headers section, choose **Authorization (no prefix)**, and enter the header value.

{{> basic-header}}

<!-- section: notes -->
Anthropic has not documented which custom connectors and plugin parts Duet loads while it is in research preview. If Duet does not see your store, use Claude chat, where the same connector works.
