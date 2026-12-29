// Проверка тестовой воронки: 4 тарифа, ссылки Chatium, закрытые кнопки.
// Запуск: node tests/pay-funnel.cjs
const { chromium } = require('playwright-core');
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.resolve(__dirname, '..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(b); } });
}).listen(0);

const START = 'https://wtpflp.chatium.ru/ot-idei-do-deneg/anketa?tariff=start';
const PRO = 'https://wtpflp.chatium.ru/ot-idei-do-deneg/anketa-pro';

(async () => {
  const launch = { executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox'] };
  const b = await chromium.launch(launch);
  const errors = [];
  try {
    for (const width of [1280, 1440, 390]) {
      const p = await b.newPage({ viewport: { width, height: width === 390 ? 844 : 900 } });
      p.on('pageerror', (e) => errors.push(width + ': ' + e.message));
      p.on('console', (m) => { if (m.type() === 'error') errors.push(width + ' console: ' + m.text()); });
      await p.route('https://xn------lddcbbeeazc4edh0d.xn--p1ai/**', async (route) => {
        const req = route.request();
        if (req.url().includes('/site-crm/tickets')) {
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            headers: { 'access-control-allow-origin': '*' },
            body: JSON.stringify({
              siteCrm: true,
              status: 200,
              data: {
                game_id: 'default',
                tariffs: {
                  novichok: { remaining: 29, total: 30, available: true },
                  prodvinuty: { remaining: 3, total: 3, available: true },
                  ekspert: { remaining: 0, total: 0, available: false },
                  blagotvoritelny: { remaining: 0, total: 0, available: false }
                }
              }
            })
          });
        } else {
          await route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*' } });
        }
      });
      await p.goto('http://127.0.0.1:' + srv.address().port + '/#tariffs');
      await p.locator('#tariffs .tariff').first().waitFor();
      assert.equal(await p.locator('#tariffs .tariff').count(), 4);
      assert.deepEqual(await p.locator('#tariffs .tariff__name').evaluateAll((ns) => ns.map((n) => n.childNodes[0].textContent.trim())), ['Гостевой', 'Начинающий', 'Продвинутый', 'Корпоративный']);
      assert.deepEqual(await p.locator('#tariffs .tariff__sum').allTextContents(), ['Гостевой', '3 000 ₽', '10 000 ₽', '100 000 ₽']);
      assert.deepEqual(await p.locator('#tariffs .tariff__per').allTextContents(), ['закрытый тариф', 'ориентир на будущие платные игры', 'ориентир на будущие платные игры', 'ориентир на будущие платные игры']);
      assert.equal(await p.locator('#tariffs .tariff--charity .tariff__btn').textContent(), 'Билетов уже нет');
      assert.equal(await p.locator('#tariffs .tariff--charity .tariff__btn').isDisabled(), true);
      assert.equal(await p.locator('#tariffs .tariff--corp .tariff__btn').textContent(), 'Билетов уже нет');
      assert.equal(await p.locator('#tariffs .tariff--corp .tariff__btn').isDisabled(), true);
      assert.equal(await p.locator('#tariffs .tariff--start .tariff__btn').getAttribute('href'), START);
      assert.equal(await p.locator('#tariffs .tariff--pro .tariff__btn').getAttribute('href'), PRO);
      assert.equal(await p.locator('#tariffs .tariff--pro .tariff__tickets').textContent(), 'Осталось 2 билета');
      assert.equal(await p.locator('#joinCoin').getAttribute('href'), START);
      assert.equal(await p.locator('#charityTicket').count(), 0);
      assert.equal(await p.locator('#join .roomreq').count(), 1);
      assert.equal(await p.locator('#pay .roomreq').count(), 1);
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true);

      await p.locator('#tariffs .tariff--charity').click({ force: true });
      await p.locator('#tariffs .tariff--corp').click({ force: true });
      assert.equal(await p.locator('#payLead').isVisible(), false);
      await p.close();
    }
    assert.deepEqual(errors, []);
    console.log('pay funnel OK');
  } finally {
    await b.close();
    srv.close();
  }
})().catch((e) => { console.error(e); process.exitCode = 1; });
