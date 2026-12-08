# Contributing

## Ground rules

- **One source.** `app.config.yaml` is the only place app copy, modes and platform facts live. `platforms/`, `docs/platforms.md`, `docs/connect/` and `docs/submission/` are generated. Edit the source, run `pnpm build:all`, commit both.
- **Never fork an ability.** Skills name WordPress abilities to look for and how to use them safely. They do not define tools, and neither do the packages. If an ability is missing, file an issue with WooCommerce rather than working around it here (see `docs/upstream-gaps.md`).
- **No guessing.** A platform goes in `app.config.yaml` with links to its official documentation and the date it was read. If the documentation does not say, the entry lists it under `unverified`. If there is no public spec, the status is `blocked` and `blockers` says what is missing.
- **No secrets.** Not in code, tests, fixtures, docs or commit messages. End-to-end credentials come from environment variables only.
- **Small pull requests.** One platform or one concern at a time.

## Adding or changing a platform

1. Read the platform's current official documentation: package format, auth (OAuth, secrets, stdio or HTTP), limits, validator, submission.
2. Add or update its entry under `platforms:` in `app.config.yaml`, with `sources` and today's date in `researched`.
3. If it has a package format, add `src/generators/<name>.mjs`. A generator takes the manifest and returns a map of file paths to contents. Keep it thin: no copy, no logic that belongs in the manifest.
4. Add `src/templates/connect/<id>.md` with four sections (`install`, `hosted`, `self-hosted`, `notes`), written for a store owner. It feeds the connect guide, the package README and the connect skill's platform steps.
5. Wire the platform's official validator into `src/validate.mjs`.
6. `pnpm build:all && pnpm test && pnpm validate`, then the end-to-end run for each mode the platform supports.

## Changing a skill

Skills follow the [Agent Skills specification](https://agentskills.io/specification): only `name`, `description`, `license`, `compatibility`, `metadata` and `allowed-tools` in the frontmatter, and the folder name equals `name`. Rules shared by every skill live in `src/shared/references/store-tools.md` and are copied into each skill at build time, so a skill folder works on its own.

Write for an agent helping a non-technical merchant. If you change the diagnosis table in `skills/connect-store/SKILL.md`, change `e2e/lib/diagnose.mjs` to match: the end-to-end run breaks a real store one step at a time and checks the table against what the store actually answers.

## Validators

`pnpm validate` runs every validator it can find and skips the ones whose tool is not installed. CI installs all of them and requires every one, so nothing is skipped there. The Grok Build (`grok`), Antigravity (`agy`) and Muse Code (`muse`) CLIs come from their vendors' install scripts; only Grok Build's can be pinned to a version, so a new Antigravity or Muse Code release can change a result without a change here.

## Commits and pull requests

Conventional Commits, one logical change per commit. Explain why in the body. A pull request says what it does, why, and how to try it.

## Releases

Before tagging, run the signed-in Hosted checks by hand (`e2e/README.md`, Hosted section); CI cannot run them. Then bump `app.version` in `app.config.yaml`, run `pnpm build:all`, merge, and tag `vX.Y.Z` on a commit that is on `trunk`; the release workflow refuses any other. After changing the bridge version, also run `pnpm lock:mcpb` and commit `src/mcpb/package-lock.json`: the Claude Desktop bundle is built from that lockfile. The release workflow attaches the `.mcpb` and ZIP packages and updates the Gemini CLI extension branches. Submitting to marketplaces is done by a person, from `docs/submission/`.
