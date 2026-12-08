<!-- section: install -->
In a terminal run one of these (install only one):

```sh
# Hosted: store connected to WordPress.com
gemini extensions install {{repo.url}} --ref gemini-{{hosted.plugin}}

# Self-hosted: any store
gemini extensions install {{repo.url}} --ref gemini-{{selfHosted.plugin}}
```

Gemini CLI asks for the connection details during install.

Those two branches are published with each release. If the command says the branch does not exist, there is no release yet: download this repository and install the folder instead, for example `gemini extensions install ./platforms/gemini-cli/{{hosted.plugin}}`.

<!-- section: hosted -->
1. During install, paste the URL you copied from your store when asked for **Store connection URL**.
2. Start `gemini` and type `/mcp auth {{app.name}}`. Your browser opens the WordPress.com approval page.

<!-- section: self-hosted -->
You need Node.js 18 or newer. During install, Gemini CLI asks for:

{{> three-values}}

The application password is kept in your system keychain.

<!-- section: notes -->
To change a value later run `gemini extensions config {{app.name}}`. Restart Gemini CLI after installing.
