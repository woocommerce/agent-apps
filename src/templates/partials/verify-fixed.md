Start a new chat and ask:

> Connect my WooCommerce store.

On Hosted, with the WooCommerce plugin or skills installed, your assistant first lists the stores on your WordPress.com account and asks which one to check, even if there is only one. Then it reads that store's name and counts its products. On Self-hosted there is one store and no list: it goes straight to the name and the count. It should answer with something like:

> Connected to **Example Store**: 42 products.

It may show your store's address instead of its name.

The skills tell it to only read at this point, so nothing in your store should change.

If you added the Hosted address by hand as a custom MCP server, the skills are not there to tell it any of this. Ask instead:

> List my WooCommerce stores and wait for me to choose one. Then tell me that store's name and how many products it has. Do not change anything.
