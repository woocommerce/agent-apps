# Security

## Reporting a problem

Please do not open a public issue or pull request for a security problem.

Report it through Automattic's HackerOne programme: https://hackerone.com/automattic. Say that it concerns `woocommerce/agent-apps`, and include the platform, the connection mode (Hosted or Self-hosted) and the steps to reproduce.

## What is in scope here

This repository holds instructions for assistants (skills), connection settings and the code that generates them. It runs no service and stores no data. Problems that belong here include:

- a package, guide or skill that leads a merchant to expose a password or token, for example by asking for it in a chat;
- a skill that lets an assistant change a store without the merchant's confirmation;
- a generated package that starts a program that is not pinned to an exact version;
- a credential committed to the repository.

Problems in the servers the apps connect to belong with those projects, and the same HackerOne programme takes them: WooCommerce, the MCP Adapter plugin, the WooCommerce AI hosted service and `@automattic/mcp-wordpress-remote`.

## If you pasted a secret somewhere by mistake

Delete the WordPress application password under **Users > Profile > Application Passwords** in your store's dashboard and create a new one. Deleting the message is not enough.
