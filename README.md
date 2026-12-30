# LOVE.ME

Telegram Business automation + Telegram Mini App.

## What it does

When a connected Telegram Business account sends exactly `.люблю` or `.люблю тебя`, the webhook attempts to edit that outgoing business message to:

♡  
Это для тебя

with an **Открыть** URL button pointing to the configured Mini App link.

The Mini App is a hosted HTTPS web page opened inside Telegram. It is not a conventional public-facing website, but it does need an HTTPS origin.

## Environment

- `BOT_TOKEN` — token from BotFather; store only as a secret.
- `WEBHOOK_SECRET` — optional secret used to validate Telegram webhook requests.
- `MINI_APP_LINK` — Telegram Mini App deep link, for example `https://t.me/YourBot/your_app`.

## Run locally

```bash
npm install
BOT_TOKEN=... MINI_APP_LINK=https://t.me/YourBot/your_app npm start
```

## Telegram setup

1. Create a bot with BotFather.
2. Configure a Mini App for the bot and point it at the deployed HTTPS origin.
3. Connect the bot in Telegram Business settings and grant the required message-management permissions.
4. Deploy this Node.js service and configure the webhook URL as `https://YOUR-HOST/telegram/webhook`.
5. Subscribe to the `business_message` update type. If using a webhook secret, configure the same value with Telegram.

## Important

This is an initial implementation, not a verified production integration. Telegram Business permissions and Bot API behavior must be confirmed with the connected account. If Telegram rejects editing a message, the service logs the error and does not send a duplicate or silently replace the original message. The translation list is a starter set, not a claim of exhaustive world-language coverage; some languages need native-speaker review and context-specific grammatical variants.