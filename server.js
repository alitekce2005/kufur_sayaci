// Yerelde denemek için sunucu: node server.js
// Yayında kullanılmaz. Orada aynı işi Firebase yapar; bu dosya onun kullandığımız
// kısmını (PUT, DELETE, canlı akış ve firebase-rules.json kuralları) taklit eder.
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');

const PORT = Number(process.env.PORT) || 3131;
const DATA = process.env.DATA_FILE || path.join(__dirname, 'data.json');
const PLAYERS = ['Tunahan', 'Çağrı', 'Ali'];
const UNDO_MS = 10 * 60 * 1000;

// Dosya bozuksa bilerek hata verip dururuz; skorların üstüne boş veri yazılmasın.
let db = fs.existsSync(DATA) ? JSON.parse(fs.readFileSync(DATA, 'utf8')) : { start: Date.now(), events: {} };
if (Array.isArray(db.events)) {
  // İlk sürümün kayıtlarında hangi küfür olduğu yoktu
  db.events = Object.fromEntries(db.events.map(({ id, ...e }) => [id, { ...e, word: 'belirtilmedi' }]));
}

function save(next) {
  fs.writeFileSync(DATA + '.tmp', JSON.stringify(next, null, 1));
  fs.renameSync(DATA + '.tmp', DATA);
  db = next;
}

const clients = new Set();
function send(event, data) {
  for (const res of clients) res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}
setInterval(() => send('keep-alive', null), 25000);

function json(res, code, body) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}

async function readBody(req) {
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > 2000) throw new Error('too large');
    chunks.push(c);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

async function handle(req, res) {
  const url = req.url.split('?')[0];

  if (req.method === 'GET' && url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
    return res.end(fs.readFileSync(path.join(__dirname, 'index.html')));
  }

  if (req.method === 'GET' && url === '/db.json') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache' });
    res.write(`event: put\ndata: ${JSON.stringify({ path: '/', data: db })}\n\n`);
    clients.add(res);
    return req.on('close', () => clients.delete(res));
  }

  const id = (url.match(/^\/db\/events\/([\w-]+)\.json$/) || [])[1];
  const old = id && Object.hasOwn(db.events, id) ? db.events[id] : null;

  if (id && req.method === 'PUT') {
    let e;
    try { e = await readBody(req); } catch { e = null; }
    const ok = e && !old && PLAYERS.includes(e.by) && PLAYERS.includes(e.to) && e.by !== e.to
      && typeof e.word === 'string' && e.word.length >= 1 && e.word.length <= 40;
    if (!ok) return json(res, 401, { error: 'Permission denied' });
    const event = { by: e.by, to: e.to, word: e.word, at: Date.now() };
    save({ ...db, events: { ...db.events, [id]: event } });
    send('put', { path: `/events/${id}`, data: event });
    return json(res, 200, event);
  }

  if (id && req.method === 'DELETE') {
    if (!old || Date.now() - old.at > UNDO_MS) return json(res, 401, { error: 'Permission denied' });
    const { [id]: _, ...rest } = db.events;
    save({ ...db, events: rest });
    send('put', { path: `/events/${id}`, data: null });
    return json(res, 200, null);
  }

  json(res, 404, { error: 'Bulunamadı.' });
}

http.createServer((req, res) => {
  handle(req, res).catch((err) => {
    console.error(err);
    if (!res.headersSent) json(res, 500, { error: 'Sunucu hatası.' });
  });
}).listen(PORT, () => {
  console.log(`\nKüfür çetelesi açık:\n  Bu bilgisayar : http://localhost:${PORT}`);
  for (const list of Object.values(os.networkInterfaces())) {
    for (const a of list) {
      if (a.family === 'IPv4' && !a.internal) console.log(`  Aynı Wi-Fi    : http://${a.address}:${PORT}`);
    }
  }
  console.log('\nKapatmak için Ctrl+C\n');
});
