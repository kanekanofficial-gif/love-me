import http from 'node:http';
import { createReadStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { readFile, stat } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const wasmRoot = resolve(fileURLToPath(new URL('./public/wasm/', import.meta.url)));
const wasmTypes = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.wasm':'application/wasm', '.data':'application/octet-stream', '.zip':'application/zip', '.apk':'application/octet-stream', '.json':'application/json; charset=utf-8', '.png':'image/png', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.ico':'image/x-icon', '.woff2':'font/woff2', '.txt':'text/plain; charset=utf-8' };

const token = process.env.BOT_TOKEN;
const miniAppUrl = (process.env.MINI_APP_URL || 'https://t.me/I_LOVE_YOU_ANIMBOT?startapp=love').trim();
function flowerLink() {
  const url = new URL(miniAppUrl);
  url.searchParams.set('startapp', 'flower');
  return url.href;
}

const files = new Map([
  ['/',['index.html','text/html; charset=utf-8']],
  ['/flower.mp4',['flower.mp4','video/mp4']],
  ['/style.css',['style.css','text/css; charset=utf-8']],
  ['/heart.js',['heart.js','text/javascript; charset=utf-8']],
  ['/love_1080x1920.mp4',['love_1080x1920.mp4','video/mp4']],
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
  const command = (m.text || '').trim();
  const flower = /^\.цветок[.!?]*$/iu.test(command);
  if (!flower && !/^\.?люблю[.!?]*$/iu.test(command)) return;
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
    reply_markup: { inline_keyboard: [[flower
      ? { text: 'Для тебя 🌹', url: flowerLink() }
      : { text: 'Для тебя ❤️', url: miniAppUrl }
    ]] }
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
    res.writeHead(302, { location: '/' + new URL(req.url, 'http://localhost').search }).end();
    return;
  }
  const file = files.get(path);
  if (req.method === 'GET' && file) {
    try {
      const source = new URL('./public/' + file[0], import.meta.url);
      if (file[1] !== 'video/mp4') {
        const data = await readFile(source);
        res.writeHead(200, { 'content-type': file[1] }).end(data);
        return;
      }

      // Stream only the requested bytes, including Safari's initial range probe.
      const { size } = await stat(source);
      const range = req.headers.range;
      let start = 0, end = size - 1;
      const headers = { 'content-type': file[1], 'accept-ranges': 'bytes' };
      if (range) {
        const match = /^bytes=(\d*)-(\d*)$/.exec(range);
        if (match?.[1]) {
          start = Number(match[1]);
          if (match[2]) end = Math.min(end, Number(match[2]));
        } else if (match?.[2]) {
          start = Math.max(0, size - Number(match[2]));
        } else {
          start = size;
        }
        if (start > end) {
          res.writeHead(416, { 'content-range': 'bytes */' + size }).end();
          return;
        }
        headers['content-range'] = 'bytes ' + start + '-' + end + '/' + size;
      }
      headers['content-length'] = end - start + 1;
      res.writeHead(range ? 206 : 200, headers);
      await pipeline(createReadStream(source, { start, end }), res);
    } catch {
      if (!res.headersSent) res.writeHead(500).end();
      else res.destroy();
    }
    return;
  }
  res.writeHead(404).end();
});

server.listen(Number(process.env.PORT || 3000), '0.0.0.0', () => { void poll(); });
