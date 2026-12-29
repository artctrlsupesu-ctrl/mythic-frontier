# Telegram bot setup

1. Create a dedicated bot with BotFather for MYTHIC FRONTIER.
2. Configure the Mini App URL after the web app is deployed.
3. Add BOT_TOKEN as a secret in the Cloudflare Pages project. Never commit it or send it in chat.
4. Create a separate D1 database named mythic-frontier-db and apply migrations/0001_init.sql.
5. Set the new database ID in wrangler.toml.
6. Implement the bot webhook and persistent Web App menu button after the deployment URL is known.

The /api/auth endpoint verifies Telegram initData on the server and stores player identity/progression in this game's own D1 database. Do not trust initDataUnsafe on the client for authentication.
