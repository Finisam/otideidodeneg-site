// Предпросмотр тестовой воронки: четыре тарифа, без счётчика Chatium.
// Запуск: node tests/bilety.cjs [папка сайта]
const { chromium } = require('playwright-core');
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(b); } });
}).listen(0);
(async () => {
  const launch = process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH, args: ['--no-sandbox'] }
    : { executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] };
  const b = await chromium.launch(launch);
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
    await p.route('https://xn------lddcbbeeazc4edh0d.xn--p1ai/**', (route) => route.abort());
    await p.goto('http://localhost:' + srv.address().port + '/');
    await p.locator('#tariffs .tariff').first().waitFor({ timeout: 10000 });
    assert.equal(await p.locator('#tariffs .tariff').count(), 4);
    assert.deepEqual(await p.locator('#tariffs .tariff__sum').allTextContents(), ['Гостевой', '3 000 ₽', '10 000 ₽', '100 000 ₽']);
    assert.equal(await p.locator('#tariffs .tariff--start .tariff__tickets').textContent(), 'Осталось 30 билетов');
    assert.equal(await p.locator('#tariffs .tariff--pro .tariff__tickets').textContent(), 'Осталось 2 билета');
    assert.equal(await p.locator('#tariffs .tariff--charity .tariff__btn').isDisabled(), true);
    assert.equal(await p.locator('#tariffs .tariff--corp .tariff__btn').isDisabled(), true);
    assert.equal(await p.locator('#tariffs .tariff--start .tariff__btn').getAttribute('href'), 'https://wtpflp.chatium.ru/ot-idei-do-deneg/anketa?tariff=start');
    assert.equal(await p.locator('#tariffs .tariff--pro .tariff__btn').getAttribute('href'), 'https://wtpflp.chatium.ru/ot-idei-do-deneg/anketa-pro');
    console.log('test packages OK', path.basename(root));
  } finally { await b.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
