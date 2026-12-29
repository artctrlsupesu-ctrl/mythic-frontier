# Telegram bot setup

1. Create a dedicated bot with BotFather for MYTHIC FRONTIER.
2. Configure the Mini App URL after the web app is deployed.
3. Add BOT_TOKEN as a secret in the Cloudflare Pages project. Never commit it or send it in chat.
4. Create a separate D1 database named mythic-frontier-db and apply migrations/0001_init.sql.
5. Set the new database ID in wrangler.toml.
6. Implement the bot webhook and persistent Web App menu button after the deployment URL is known.

The /api/auth endpoint verifies Telegram initData on the server and stores player identity/progression in this game's own D1 database. Do not trust initDataUnsafe on the client for authentication.

## Webhook endpoint

The Pages Function `POST /api/bot` handles Telegram `/start` updates and replies with a Web App launch button.

Configure these Cloudflare Pages secrets/environment variables:
- `BOT_TOKEN`: token from the dedicated BotFather bot.
- `BOT_WEBHOOK_SECRET`: a long random secret used as Telegram's webhook secret token.
- `APP_URL`: the deployed HTTPS Mini App URL.

After deploying, set the Telegram webhook to `https://YOUR_DEPLOYMENT/api/bot` and pass the same `BOT_WEBHOOK_SECRET` as Telegram's `secret_token`. Keep all credentials in hosting secrets, never in Git.
