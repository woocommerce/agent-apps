## OpenAI review material

ChatGPT is Hosted only, and Hosted is read-only for now (see docs/platforms.md). The cases below cannot all pass until that changes: case 5 needs a write, and cases 1, 2 and 4 need product and order tools that Hosted does not offer on WooCommerce 11.3 or newer. Wait for the upstream release before sending this to review.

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

Before uploading, confirm with OpenAI that plugin templates (a per-store URL) are enabled for the publisher, and that the hosted server is reviewed in its one-tool-per-operation mode. Upload the ZIP that `pnpm pack:zips` writes to `dist/`.
