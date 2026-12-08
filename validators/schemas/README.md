# Vendored schemas

These JSON Schemas are copies of files other projects publish. They are here so `pnpm validate` works offline. They are used to check the generated packages and are not part of any package.

They are not covered by this repository's license. Each stays under the terms of the project that publishes it.

| Folder | File | Published at | Copied |
| --- | --- | --- | --- |
| `agent-plugins` | `plugin.schema.json` | https://agent-plugins.org/schemas/1.0.0/plugin.schema.json | 2026-12-07 |
| `agent-plugins` | `mcp.schema.json` | https://agent-plugins.org/schemas/1.0.0/mcp.schema.json | 2026-12-07 |
| `antigravity` | `plugin.schema.json` | https://antigravity.google/schemas/v1/plugin.json | 2026-12-07 |
| `cursor` | `plugin.schema.json` | https://github.com/cursor/plugins/blob/main/schemas/plugin.schema.json | 2026-12-07 |
| `cursor` | `marketplace.schema.json` | https://github.com/cursor/plugins/blob/main/schemas/marketplace.schema.json | 2026-12-07 |
| `mcp-registry` | `server.schema.json` | https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json | 2026-12-07 |
| `mcpb` | `manifest.schema.json` | https://github.com/anthropics/mcpb (the manifest schema that `mcpb validate` uses) | 2026-12-07 |

The license of each upstream project has not been confirmed here. Confirm it, and add any notice it requires to this file, before a release that redistributes these files outside this repository.

To update a schema, replace the file with the published one and change its date in the table.
