<!-- section: install -->
In a terminal run one of these (install only one):

```sh
# Hosted: store connected to WordPress.com
agy plugin install {{repo.url}}/tree/trunk/platforms/antigravity/{{hosted.plugin}}

# Self-hosted: any store
agy plugin install {{repo.url}}/tree/trunk/platforms/antigravity/{{selfHosted.plugin}}
```

The Self-hosted plugin installs switched off until you fill in its connection details. The Hosted plugin installs ready to sign in with no URL to enter.

<!-- section: hosted -->
1. Install **{{hosted.plugin}}** above. No store URL is needed.
2. When Antigravity connects to WooCommerce, your browser opens the WordPress.com approval page. Sign in and approve, then tell your assistant which store to work on in conversation.

<!-- section: self-hosted -->
You need Node.js 18 or newer. Open the plugin's settings and fill in:

{{> three-values}}

Antigravity may show the application password as you type it, so fill this in where nobody else can see your screen.

Then switch the plugin on. The connection runs on your computer, so it is not available to Remote Agents.

<!-- section: notes -->
Start a new conversation after switching the plugin on so the store tools load.
