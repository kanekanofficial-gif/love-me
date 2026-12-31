import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const wasmRoot = resolve(fileURLToPath(new URL('./public/wasm/', import.meta.url)));
const wasmTypes = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.wasm':'application/wasm', '.data':'application/octet-stream', '.zip':'application/zip', '.apk':'application/octet-stream', '.json':'application/json; charset=utf-8', '.png':'image/png', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.ico':'image/x-icon', '.woff2':'font/woff2', '.txt':'text/plain; charset=utf-8' };

const token = process.env.BOT_TOKEN;
const miniAppUrl = (process.env.MINI_APP_URL || 'https://t.me/I_LOVE_YOU_ANIMBOT?startapp=love').trim();
const files = new Map([
  ['/',['index.html','text/html; charset=utf-8']],
  ['/style.css',['style.css','text/css; charset=utf-8']],
  ['/heart.js',['heart.js','text/javascript; charset=utf-8']],
  ['/love_720x1280.mp4',['love_720x1280.mp4','video/mp4']],
  ['/love_1280x720.mp4',['love_1280x720.mp4','video/mp4']]
]);

async function telegram(method, data) {
  const res = await fetch('https://api.telegram.org/bot' + token + '/' + method, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify(data)
  });
  const result = await res.json();
  if (!result.ok) throw new Error(result.description || ('Telegram ' + res.status));
  return result.result;
}

async function handle(update) {
  if (update.business_connection) {
    const c = update.business_connection;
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
    text: '\u2063',
    reply_markup: { inline_keyboard: [[{ text: 'Для тебя ❤️', url: miniAppUrl }]] }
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

const server = http.createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  if (req.method === 'GET' && path === '/health') { res.writeHead(200).end('ok'); return; }

  if (req.method === 'GET' && (path === '/wasm' || path.startsWith('/wasm/'))) {
    try {
      const relative = path === '/wasm' || path === '/wasm/' ? 'index.html' : decodeURIComponent(path.slice('/wasm/'.length));
      const target = resolve(wasmRoot, relative);
      if (target !== wasmRoot && !target.startsWith(wasmRoot + sep)) { res.writeHead(403).end(); return; }
      const data = await readFile(target);
      res.writeHead(200, {
        'content-type': wasmTypes[extname(target).toLowerCase()] || 'application/octet-stream',
        'cache-control': target.endsWith('.html') ? 'no-cache' : 'public, max-age=31536000, immutable'
      }).end(data);
    } catch { res.writeHead(404).end(); }
    return;
  }
  const file = files.get(path);
  if (req.method === 'GET' && file) {
    try {
      const data = await readFile(new URL('./public/' + file[0], import.meta.url));
      const range = req.headers.range;
      if (file[0].endsWith('.mp4') && range) {
        const match = /^bytes=(\d*)-(\d*)$/.exec(range);
        if (!match) { res.writeHead(416).end(); return; }
        const start = match[1] ? Number(match[1]) : 0;
        const end = match[2] ? Math.min(Number(match[2]), data.length - 1) : data.length - 1;
        if (start > end || start >= data.length) { res.writeHead(416).end(); return; }
        res.writeHead(206, {
          'content-type': file[1], 'accept-ranges': 'bytes',
          'content-length': end - start + 1,
          'content-range': 'bytes ' + start + '-' + end + '/' + data.length
        });
        res.end(data.subarray(start, end + 1));
        return;
      }
      res.writeHead(200, {
        'content-type': file[1],
        ...(file[0].endsWith('.mp4') ? { 'accept-ranges': 'bytes' } : {})
      }).end(data);
    } catch { res.writeHead(500).end(); }
    return;
  }
  res.writeHead(404).end();
});

server.listen(Number(process.env.PORT || 3000), '0.0.0.0', () => { void poll(); });
