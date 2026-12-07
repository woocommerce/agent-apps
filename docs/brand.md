# Brand and listing copy

Every listing uses the same name, icon, colour and copy. They live in the `app` block of [`app.config.yaml`](../app.config.yaml); `pnpm build:all` copies them into every package and every [submission kit](submission/).

## Name, icon and colour

| | Value | Where it comes from |
| --- | --- | --- |
| Name | WooCommerce | `app.displayName` |
| Self-hosted variant | WooCommerce (Self-hosted) | built from the name and the mode label |
| Icon, vector | [`assets/icon.svg`](../assets/icon.svg) | `app.icon.svg` |
| Icon, 512x512 PNG | [`assets/icon.png`](../assets/icon.png) | `app.icon.png` |
| Brand colour | `#873EFF` | `app.brandColor` |

The icon is the Woo mark in white on the brand colour, square with rounded corners. One 512x512 PNG covers every store that asks for a square icon of 48px or more. Do not redraw, recolour or crop it; if a store needs another size or a single-colour version, ask the WooCommerce brand team for the file and add it to `assets/`.

WooCommerce and Woo are trademarks. The licence of this repository covers the code, not the name or the mark: a fork must use its own name and icon.

## Copy rules

Store reviewers reject listings for the same handful of reasons, so the build refuses copy that breaks these rules:

| Rule | Why |
| --- | --- |
| Name and short description: 30 characters or fewer | The tightest store limit |
| Tagline: 200 or fewer. Descriptions: 2,000 or fewer | The tightest store limits |
| Up to 3 starter prompts, 128 characters or fewer each | The tightest store limit |
| No "official" | The store shows who published it; the copy must not claim status |
| No "MCP" | Merchants do not know the word, and stores ask for plain language |
| No assistant or vendor names | A listing must not name the store it is listed in, or its competitors |
| No superlatives, no pricing, no promotions | Banned by every store's listing rules |

These the build cannot check, so check them by hand before a submission:

- The description says four things: the problem it solves, what it is used for, what the merchant needs in order to connect, and that it reads by default and confirms before it writes.
- The copy describes only what the app does **in that store**. Where Hosted is limited, the listing says so (the kit carries the wording).
- No instructions to the assistant in listing copy. Those belong in the skills.
- Every starter prompt works on the reviewer test store, signed in as a normal merchant.
- Links go to help pages (the connect guides), not to marketing pages.

## Who signs off

Nothing here is approved by being in this repository. Before any submission, the person submitting confirms the name and icon with the WooCommerce brand team and the support, privacy and terms URLs with Legal and Marketing. Each submission kit has the checklist.
