# Telegram bot setup

1. Create the dedicated bot `@mythic_frontier_bot` with BotFather.
2. Deploy this repository as a separate Cloudflare Pages project named `mythic-frontier`. Do not reuse ASTERION's project, Worker, or database.
3. Create a separate Cloudflare D1 database named `mythic-frontier-db`, apply `migrations/0001_init.sql`, and replace the placeholder `database_id` in `wrangler.toml` with the new database ID.
4. Add these Pages environment variables/secrets:
   - `BOT_TOKEN` — BotFather token (secret).
   - `TELEGRAM_WEBHOOK_SECRET` — long random secret (secret).
   - `APP_URL` — deployed HTTPS Mini App URL.
5. Set the Telegram webhook to `https://YOUR_DEPLOYMENT/api/telegram` and pass the same `TELEGRAM_WEBHOOK_SECRET` as Telegram's `secret_token`.
6. In BotFather, configure the bot's menu button to open the same HTTPS Mini App URL.

The Pages Function `POST /api/auth` validates Telegram `initData` on the server and stores player identity/progression in this game's own D1 database. The client-side `initDataUnsafe` is display-only and is never trusted for authentication.

The Pages Function `POST /api/telegram` checks Telegram's `X-Telegram-Bot-Api-Secret-Token` header and replies to `/start` with an in-chat Web App launch button.

Never commit tokens, webhook secrets, or database credentials to Git. The token previously pasted into chat must be revoked in BotFather before production use.
