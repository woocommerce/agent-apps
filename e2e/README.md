# End-to-end checks

`pnpm e2e` runs the same four checks in each mode (Hosted has limits, see the Hosted section), against a real store, through the same connection settings each generated package ships:

1. **Onboarding from zero.** The connect-store skill's steps, in order, with a check after each that a merchant who stopped there gets pointed at the right step.
2. **List products.**
3. **Read an order.**
4. **Dry-run a write.** Read a product, prepare a change, check it against the store's live input schema, send nothing, and confirm nothing changed.

Nothing here writes to a store through the assistant's connection.

## Self-hosted

```sh
pnpm e2e:store:start   # WordPress + WooCommerce in Docker, http://localhost:8891
pnpm e2e:self-hosted
```

The run first puts the store back to zero (Plain permalinks, no MCP Adapter plugin, no assistant user), then performs each merchant step with WP-CLI and probes the store in between:

| State of the store | What the store answers | Step the skill names |
| --- | --- | --- |
| Plain permalinks | `404`, not JSON | Permalinks |
| MCP Adapter not installed | `404 rest_no_route` | Install the plugin |
| No credentials | `401` | User and application password |
| Wrong application password | `401 incorrect_password` | User and application password |
| User with too low a role | Connects; calls say "Permission denied" | Role |
| Everything done | `200` | Connected |

It then connects once per package, with the placeholders in that package's own MCP settings filled in as the platform would fill them, and runs checks 2 to 4.

To run against another store, set `E2E_STORE_URL`. The onboarding part needs WP-CLI access through wp-env, so it only works with the local store.

## Hosted

ChatGPT and Codex reach Hosted through one fixed address (`modes.hosted.fixed.url` in `app.config.yaml`). The run checks that address signed out only: it must answer `401` and say where to sign in. This suite has no signed-in scenario for it yet (two reads were run once by hand with a script client); its tools differ from the per-store server's, and a per-store token is not valid on it. The rest of this section is about the per-store address every other package uses.

Hosted is read-only for now (see `docs/platforms.md`): it has no write tools, so the write check is skipped. The signed-in checks need a store whose hosted server offers a product tool and an order tool; Not every WooCommerce and WooCommerce AI version does (gap 10 in `docs/upstream-gaps.md`). Where the product tool is a search tool, the run searches for `a`; set `E2E_PRODUCT_SEARCH` to a term that matches products on your store.

```sh
E2E_HOSTED_MCP_URL="https://public-api.wordpress.com/wpcom/v2/sites/<site>/woocommerce-ai-mcp/v1" \
E2E_HOSTED_TOKEN="<OAuth access token for that site>" \
pnpm e2e:hosted
```

Without those two variables the run still checks what needs no store (sign-in discovery, the shape of every hosted package's URL) and reports the rest as `NOT RUN`. With only `E2E_HOSTED_MCP_URL` it also checks the signed-out half of onboarding: the store answers `401` and tells the client where to sign in. Add `-- --require-hosted` to fail instead.

The staging store needs WooCommerce AI with its MCP server turned on, at least one product and one order. The token is what an assistant platform holds after the merchant approves the WordPress.com screen; get one with `pnpm e2e:hosted:login "$E2E_HOSTED_MCP_URL" ~/.woo-e2e-token`, which opens the approval page in your browser and saves the token to that file (then `export E2E_HOSTED_TOKEN="$(cat ~/.woo-e2e-token)"`). Keep both values in your shell. Never commit them.

The token lasts one hour. WordPress.com also issues a refresh token, but each one works once and is replaced when used, so a stored secret cannot renew itself. For that reason CI holds only `E2E_HOSTED_MCP_URL` and runs the signed-out half; run the signed-in checks by hand before a release.

The browser approval itself cannot be automated here. The run checks everything on either side of it: that a signed-out client is told where to sign in, and that a signed-in client can verify, list, read and prepare a write.

Results are written to `e2e/.results/results.json`.

## With a real agent (optional)

```sh
pnpm e2e:self-hosted   # leaves the staging store onboarded
pnpm e2e:agent
```

This starts Claude Code headless with the packaged skills and asks it to connect a store, once with nothing connected (it must use the connect-store skill, ask Hosted or Self-hosted, and not ask for a password) and once with the staging store connected (it must verify with a product query, run nothing that writes, and report the product count). It uses model credits and needs `claude` signed in, so it is not part of `pnpm e2e` or CI.
