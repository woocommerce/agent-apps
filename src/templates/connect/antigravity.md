<!-- section: install -->
In a terminal run one of these (install only one):

```sh
# Hosted: store connected to WordPress.com
agy plugin install {{repo.url}}/tree/trunk/platforms/antigravity/{{hosted.plugin}}

# Self-hosted: any store
agy plugin install {{repo.url}}/tree/trunk/platforms/antigravity/{{selfHosted.plugin}}
```

The plugin installs switched off until you fill in its connection details.

<!-- section: hosted -->
1. Open the plugin's settings and paste the URL you copied from your store into **Store connection URL**.
2. Switch the plugin on. Your browser opens the WordPress.com approval page.

<!-- section: self-hosted -->
You need Node.js 18 or newer. Open the plugin's settings and fill in:

{{> three-values}}

Antigravity may show the application password as you type it, so fill this in where nobody else can see your screen.

Then switch the plugin on. The connection runs on your computer, so it is not available to Remote Agents.

<!-- section: notes -->
Start a new conversation after switching the plugin on so the store tools load.
