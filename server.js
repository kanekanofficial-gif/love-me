import http from 'node:http';
import { readFile } from 'node:fs/promises';

const token = process.env.BOT_TOKEN;
const publicUrl = (process.env.PUBLIC_URL || '').replace(/\/$/, '');
const secret = process.env.WEBHOOK_SECRET;
const ownerId = process.env.OWNER_ID;
const connections = new Map();
const files = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/heart.js', ['heart.js', 'text/javascript; charset=utf-8']],
  ['/style.css', ['style.css', 'text/css; charset=utf-8']]
]);

async function telegram(method, data) {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify(data)
  });
  const result = await res.json();
  if (!result.ok) throw new Error(result.description || `Telegram ${res.status}`);
  return result.result;
}

async function handle(update) {
  if (update.business_connection) {
    const c = update.business_connection;
    connections.set(c.id, c);
    return;
  }
  const m = update.business_message || update.edited_business_message;
  if (!m?.business_connection_id || !m.from || !token || !publicUrl || !ownerId) return;
  if (String(m.from.id) !== String(ownerId) || m.chat?.type !== 'private') return;
  if (!/^\.люблю[.!?]*$/iu.test((m.text || '').trim())) return;
  let c = connections.get(m.business_connection_id);
  if (!c) {
    c = await telegram('getBusinessConnection', { business_connection_id: m.business_connection_id });
    connections.set(c.id, c);
  }
  if (!c.is_enabled || String(c.user.id) !== String(ownerId) || !c.rights?.can_reply) return;
  await telegram('editMessageText', {
    business_connection_id: m.business_connection_id,
    chat_id: m.chat.id, message_id: m.message_id,
    text: '🌷 Для тебя',
    reply_markup: { inline_keyboard: [[{ text: 'Открыть', url: publicUrl }]] }
  });
}

http.createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  if (req.method === 'GET' && path === '/health') {
    res.writeHead(200).end('ok'); return;
  }
  if (req.method === 'POST' && path === '/telegram/webhook') {
    if (!secret || req.headers['x-telegram-bot-api-secret-token'] !== secret) {
      res.writeHead(403).end(); return;
    }
    try {
      let body = '';
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 1000000) { res.writeHead(413).end(); return; }
      }
      await handle(JSON.parse(body));
      res.writeHead(200).end('ok');
    } catch (error) {
      console.error('Webhook:', error.message);
      res.writeHead(500).end('error');
    }
    return;
  }
  const file = files.get(path);
  if (req.method === 'GET' && file) {
    try {
      const data = await readFile(new URL(`./public/${file[0]}`, import.meta.url));
      res.writeHead(200, { 'content-type': file[1] }).end(data);
    } catch { res.writeHead(500).end(); }
    return;
  }
  res.writeHead(404).end();
}).listen(Number(process.env.PORT || 3000), '0.0.0.0');
