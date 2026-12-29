// Живой счётчик билетов CRM: запасной режим и закреплённые статусы тестовой игры.
// Запуск: node tests/crm-tickets.cjs
const { chromium } = require('playwright-core');
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.resolve(__dirname, '..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(b); } });
}).listen(0);

const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type,accept' };
function ticketsBody(counts) {
  const keys = ['novichok', 'prodvinuty', 'ekspert', 'blagotvoritelny'];
  const tariffs = {};
  keys.forEach((k) => {
    const remaining = counts[k];
    tariffs[k] = { remaining, total: remaining, available: remaining > 0 };
  });
  return JSON.stringify({ siteCrm: true, status: 200, data: { game_id: 'default', tariffs } });
}

(async () => {
  const launch = { executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox'] };
  const b = await chromium.launch(launch);
  try {
    for (const width of [1280, 390]) {
      const origin = 'http://127.0.0.1:' + srv.address().port;

      {
        const p = await b.newPage({ viewport: { width, height: width === 390 ? 844 : 900 } });
        await p.route('https://xn------lddcbbeeazc4edh0d.xn--p1ai/**', (route) => route.abort());
        await p.goto(origin + '/#tariffs');
        await p.locator('#tariffs .tariff').first().waitFor();
        assert.equal(await p.locator('#tariffs .tariff').count(), 4);
        assert.equal(await p.locator('#tariffs .tariff--charity .tariff__tickets').textContent(), 'Билетов уже нет');
        assert.equal(await p.locator('#tariffs .tariff--start .tariff__tickets').textContent(), 'Осталось 30 билетов');
        assert.equal(await p.locator('#tariffs .tariff--pro .tariff__tickets').textContent(), 'Осталось 2 билета');
        assert.equal(await p.locator('#tariffs .tariff--corp .tariff__tickets').textContent(), 'Билетов уже нет');
        assert.equal(await p.locator('#tariffs .tariff--charity .tariff__btn').isDisabled(), true);
        assert.equal(await p.locator('#tariffs .tariff--corp .tariff__btn').isDisabled(), true);
        await p.close();
      }

      {
        const p = await b.newPage({ viewport: { width, height: width === 390 ? 844 : 900 } });
        await p.route('https://xn------lddcbbeeazc4edh0d.xn--p1ai/**', async (route) => {
          if (route.request().url().includes('/site-crm/tickets')) {
            await route.fulfill({ status: 200, contentType: 'application/json', headers: cors, body: ticketsBody({ novichok: 21, prodvinuty: 3, ekspert: 1, blagotvoritelny: 5 }) });
          } else {
            await route.fulfill({ status: 204, headers: cors });
          }
        });
        await p.goto(origin + '/#tariffs');
        await p.locator('#tariffs .tariff--start .tariff__tickets').waitFor();
        await p.waitForFunction(() => document.querySelector('#tariffs .tariff--start .tariff__tickets').textContent === 'Остался 21 билет');
        assert.equal(await p.locator('#tariffs .tariff--pro .tariff__tickets').textContent(), 'Осталось 2 билета');
        assert.equal(await p.locator('#tariffs .tariff--charity .tariff__btn').isDisabled(), true);
        assert.equal(await p.locator('#tariffs .tariff--corp .tariff__btn').isDisabled(), true);
        assert.equal(await p.locator('#tariffs .tariff--charity .tariff__btn').textContent(), 'Билетов уже нет');
        assert.equal(await p.locator('#tariffs .tariff--corp .tariff__btn').textContent(), 'Билетов уже нет');
        await p.close();
      }
    }
    console.log('crm tickets OK');
  } finally {
    await b.close();
    srv.close();
  }
})().catch((e) => { console.error(e); process.exitCode = 1; });
