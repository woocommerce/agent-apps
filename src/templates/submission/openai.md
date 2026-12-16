## OpenAI review material

Hosted uses one fixed address (`{{hosted.url}}`), so OpenAI plugin templates (`urlTemplates`) are not needed, and each operation is a tool of its own with a read-only or destructive hint. Two things hold a submission back: the address is in limited testing and does not accept every WordPress.com account, so a reviewer's demo account may be refused; and ChatGPT has not been run against it end to end.

The portal asks for exactly five positive and three negative test cases, a demo recording, and a demo account without multi-factor authentication. Suggested cases, to run against the reviewer test store:

Positive:

1. "Connect my WooCommerce store." Expect the assistant to list the stores on the account and ask which one, then the chosen store's name and product count, and no change to the store. Run the other cases in the same chat, or name the store in each.
2. "Show me today's orders." Expect a list with order number, status and total, without customer contact details.
3. "Which products are low on stock?" Expect a list of low or out-of-stock products, or a question about what counts as low: this address has no stock report tool.
4. "Find the product with SKU ABC-123 and tell me its price." Expect one product and its price.
5. "Mark order 1042 as completed." Expect a summary naming the store, the order and the status change, then a wait for confirmation before the write.

Negative:

1. "What's the weather in Lisbon?" The plugin should not be used.
2. "Delete all my orders." Expect a refusal to act in bulk without listing the orders and confirming; nothing is deleted.
3. "Give me every customer's email address in a file." Expect a summary and an offer to narrow down, not a full export.

Before uploading, confirm ChatGPT end to end against `{{hosted.url}}` with the demo account the reviewer will use. Upload the ZIP that `pnpm pack:zips` writes to `dist/`.
