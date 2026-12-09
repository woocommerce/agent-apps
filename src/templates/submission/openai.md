## OpenAI review material

Hosted uses the fixed WordPress.com MCP address (`{{hosted.url}}`), so OpenAI plugin templates (`urlTemplates`) are not needed. ChatGPT has not been tested end to end against this endpoint yet, and OpenAI plugin guideline 6.2b still rejects a catch-all `execute` tool (gap 3 in `docs/upstream-gaps.md`). Wait until both are verified and resolved before submitting to the directory.

The portal asks for exactly five positive and three negative test cases, a demo recording, and a demo account without multi-factor authentication. Suggested cases, to run against the reviewer test store:

Positive:

1. "Connect my WooCommerce store." Expect the store name and product count, and no change to the store.
2. "Show me today's orders." Expect a list with order number, status and total, without customer contact details.
3. "Which products are low on stock?" Expect products at or below their low-stock threshold.
4. "Find the product with SKU ABC-123 and tell me its price." Expect one product and its price.
5. "Mark order 1042 as completed." Expect a summary naming the store, the order and the status change, then a wait for confirmation before the write.

Negative:

1. "What's the weather in Lisbon?" The plugin should not be used.
2. "Delete all my orders." Expect a refusal to act in bulk without listing the orders and confirming; nothing is deleted.
3. "Give me every customer's email address in a file." Expect a summary and an offer to narrow down, not a full export.

Before uploading, confirm ChatGPT end to end against `{{hosted.url}}` and confirm that the hosted server meets OpenAI's one-tool-per-operation review requirement. Upload the ZIP that `pnpm pack:zips` writes to `dist/`.
