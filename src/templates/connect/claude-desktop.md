<!-- section: install -->
1. Download `{{selfHosted.plugin}}-{{app.version}}.mcpb` from the latest release at {{repo.url}}/releases.
2. In Claude Desktop open **Settings > Extensions > Advanced settings > Install Extension…** and choose the file. Double-clicking the file also works.

<!-- section: hosted -->
The extension file is for self-hosted stores. For a store connected to WordPress.com, add it as a connector instead:

1. Go to https://claude.ai/customize/connectors and choose **Add > Add custom connector**.
2. Name: `WooCommerce`. URL: `{{hosted.url}}`. Choose **Add**.
3. Choose **Connect** and approve on the WordPress.com page. Tell Claude which store to work on in conversation.

<!-- section: self-hosted -->
After installing, Claude Desktop shows the extension's settings. Fill in:

{{> three-values}}

Save, and make sure the extension is switched on. The application password is hidden as you type and kept in your computer's secure storage.

<!-- section: notes -->
Start a new chat after saving so the store tools load.
