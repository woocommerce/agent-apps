# End-to-end checks

`pnpm e2e` runs the same four checks in each mode, against a real store, through the same connection settings each generated package ships:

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

Hosted points every store at one fixed address (`https://public-api.wordpress.com/wpcom/v2/woo-chatgpt-mcp/v1`). With no environment variables set, `pnpm e2e:hosted` runs the signed-out checks (protected resource metadata discovery, dynamic client registration and PKCE support, verifying every hosted package uses the fixed URL, a signed-out `401` with `WWW-Authenticate: Bearer resource_metadata=...`, and rejecting an invalid token) and reports the signed-in checks as `NOT RUN`.

To also run the signed-in checks against a WordPress.com-connected staging store running WooCommerce 11.4 or newer:

```sh
E2E_HOSTED_SITE="example.com" \
E2E_HOSTED_TOKEN="<WordPress.com OAuth access token>" \
pnpm e2e:hosted
```

Add `-- --require-hosted` to fail when `E2E_HOSTED_TOKEN` or `E2E_HOSTED_SITE` is missing.

The signed-in checks have not been run since Hosted moved to this address, and WordPress.com does not accept every account on it yet. The staging store needs WooCommerce 11.4 or newer connected to WordPress.com (under **WooCommerce > Settings > AI tools**, or already connected through the Jetpack plugin), with at least one product and one order. Get a token with `pnpm e2e:hosted:login ~/.woo-e2e-token`, which opens the WordPress.com approval page in your browser and saves the token to that file (then `export E2E_HOSTED_TOKEN="$(cat ~/.woo-e2e-token)"`). Keep both values in your shell. Never commit them.

The token lasts one hour. WordPress.com also issues a refresh token, but each one works once and is replaced when used, so CI runs only the credential-free signed-out checks; run the signed-in checks by hand before a release.

The browser approval itself cannot be automated here. The run checks everything on either side of it: that a signed-out client is told where to sign in, and that a signed-in client can verify, list, read and prepare a write.

Results are written to `e2e/.results/results.json`.

## With a real agent (optional)

```sh
pnpm e2e:self-hosted   # leaves the staging store onboarded
pnpm e2e:agent
```

This starts Claude Code headless with the packaged skills and asks it to connect a store, once with nothing connected (it must use the connect-store skill, ask Hosted or Self-hosted, and not ask for a password) and once with the staging store connected (it must verify with a product query, run nothing that writes, and report the product count). It uses model credits and needs `claude` signed in, so it is not part of `pnpm e2e` or CI.
