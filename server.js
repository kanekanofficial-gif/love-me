import http from 'node:http';
import { readFile } from 'node:fs/promises';

const token = process.env.BOT_TOKEN;
const publicUrl = (process.env.PUBLIC_URL || 'https://love-me-wlzb.onrender.com').replace(/\/$/, '');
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
    console.log('Business connection:', c.is_enabled ? 'enabled' : 'disabled', 'reply:', Boolean(c.rights?.can_reply));
    return;
  }
  const m = update.business_message || update.edited_business_message;
  if (!m?.business_connection_id || m.chat?.type !== 'private') return;
  if (!/^\.?люблю[.!?]*$/iu.test((m.text || '').trim())) return;
  const c = await telegram('getBusinessConnection', { business_connection_id: m.business_connection_id });
  const own = String(m.from?.id) === String(c.user.id) && !m.sender_business_bot;
  console.log('Love message:', JSON.stringify({
    enabled: c.is_enabled, can_reply: Boolean(c.rights?.can_reply),
    own, rights_present: Boolean(c.rights)
  }));
  if (!c.is_enabled || !c.rights?.can_reply || !own) return;
  await telegram('editMessageText', {
    business_connection_id: m.business_connection_id,
    chat_id: m.chat.id, message_id: m.message_id,
    text: '🌷 Для тебя',
    reply_markup: { inline_keyboard: [[{ text: 'Открыть', url: publicUrl }]] }
  });
}

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
async function poll() {
  if (!token) { console.error('BOT_TOKEN is missing'); return; }
  try {
    const me = await telegram('getMe', {});
    console.log('Bot connected to Telegram:', me.username);
  } catch (error) { console.error('Bot startup:', error.message); }
  let offset = 0;
  while (true) {
    try {
      const updates = await telegram('getUpdates', {
        offset, timeout: 25,
        allowed_updates: ['business_connection', 'business_message', 'edited_business_message']
      });
      for (const update of updates) {
        try { await handle(update); }
        catch (error) { console.error('Update:', error.message); }
        offset = update.update_id + 1;
      }
    } catch (error) {
      console.error('Polling:', error.message);
      await delay(5000);
    }
  }
}

http.createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  if (req.method === 'GET' && path === '/health') { res.writeHead(200).end('ok'); return; }
  const file = files.get(path);
  if (req.method === 'GET' && file) {
    try {
      const data = await readFile(new URL(`./public/${file[0]}`, import.meta.url));
      res.writeHead(200, { 'content-type': file[1] }).end(data);
    } catch { res.writeHead(500).end(); }
    return;
  }
  res.writeHead(404).end();
}).listen(Number(process.env.PORT || 3000), '0.0.0.0', () => { void poll(); });
