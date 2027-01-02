import http from 'node:http';
import { createReadStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { readFile, stat } from 'node:fs/promises';
import { createBot, fileStore } from './bot.js';

const token = process.env.BOT_TOKEN;
const files = new Map([
  ['/',['index.html','text/html; charset=utf-8']],
  ['/scenes.js',['scenes.js','text/javascript; charset=utf-8']],
  ['/flower.mp4',['flower.mp4','video/mp4']],
  ['/style.css',['style.css','text/css; charset=utf-8']],
  ['/heart.js',['heart.js','text/javascript; charset=utf-8']],
  ['/love_1080x1920.mp4',['love_1080x1920.mp4','video/mp4']],
  ['/love_1280x720.mp4',['love_1280x720.mp4','video/mp4']]
]);

async function telegram(method, data) {
  let body = JSON.stringify(data);
  let headers = { 'content-type': 'application/json' };
  if (method === 'editMessageMedia' && data.media?.media === 'attach://kiss') {
    const form = new FormData();
    for (const [key,value] of Object.entries(data)) {
      form.append(key,typeof value === 'object' ? JSON.stringify(value) : String(value));
    }
    const clip = await readFile(new URL('./public/bunny-kiss.mp4',import.meta.url));
    form.append('kiss',new Blob([clip],{type:'video/mp4'}),'bunny-kiss.mp4');
    body = form;
    headers = undefined;
  }
  const res = await fetch('https://api.telegram.org/bot' + token + '/' + method, {
    method: 'POST', signal: AbortSignal.timeout(method==='getUpdates'?40000:12000), headers, body
  });
  const result = await res.json();
  if (!result.ok) throw new Error(result.description || ('Telegram ' + res.status));
  return result.result;
}

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
async function poll() {
  if (!token) { console.error('BOT_TOKEN is missing'); return; }
  let me;
  while (!me) {
    try { me = await telegram('getMe', {}); }
    catch (error) {
      console.error('Bot startup:', error.message);
      await delay(5000);
    }
  }
  const store = await fileStore(process.env.LOVE_STATE_FILE || './love-state.json');
  const app = process.env.MINI_APP_URL?.trim() || 'https://t.me/'+me.username+'?startapp=love';
  const handle = createBot(telegram,store,me.username,app);
  let offset = 0;
  while (true) {
    try {
      const updates = await telegram('getUpdates', {
        offset, timeout: 25,
        allowed_updates: ['message', 'callback_query', 'business_connection', 'business_message', 'edited_business_message']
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
