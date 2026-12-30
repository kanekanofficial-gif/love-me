const { BOT_TOKEN, PUBLIC_URL, WEBHOOK_SECRET } = process.env;
if (!BOT_TOKEN || !PUBLIC_URL?.startsWith('https://') || !WEBHOOK_SECRET) {
  throw new Error('Set BOT_TOKEN, PUBLIC_URL (HTTPS) and WEBHOOK_SECRET first');
}
const response = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/setWebhook`, {
  method: 'POST', headers: { 'content-type': 'application/json' },
  body: JSON.stringify({
    url: `${PUBLIC_URL.replace(/\/$/, '')}/telegram/webhook`,
    secret_token: WEBHOOK_SECRET,
    allowed_updates: ['business_connection', 'business_message', 'edited_business_message']
  })
});
const result = await response.json();
if (!result.ok) throw new Error(result.description);
console.log('Webhook configured');
