// Живой счётчик билетов CRM: запасной режим, склонение, лента, 201 и 409.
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
  return JSON.stringify({ game_id: 'default', tariffs });
}

async function fillAndSubmit(p) {
  await p.locator('#payLeadName').fill('Тестовый участник');
  await p.locator('#payLeadContact').fill('@preview_user');
  await p.locator('#payLeadConsent').check();
  await p.locator('#payLeadSubmit').click();
}

(async () => {
  const launch = { executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox'] };
  const b = await chromium.launch(launch);
  try {
    for (const width of [1280, 390]) {
      const origin = 'http://127.0.0.1:' + srv.address().port;

      // 1. CRM недоступна: страница жива, запасные 30 / 3 / 0 / 0
      {
        const p = await b.newPage({ viewport: { width, height: width === 390 ? 844 : 900 } });
        await p.route('https://svoya-crm.apps.grok.bot/**', (route) => route.abort());
        await p.goto(origin + '/#pay');
        await p.locator('#pay .tariff').first().waitFor();
        assert.equal(await p.locator('#pay .tariff--start .tariff__tickets').textContent(), 'Осталось 30 билетов');
        assert.equal(await p.locator('#pay .tariff--pro .tariff__tickets').textContent(), 'Осталось 3 билета');
        assert.equal(await p.locator('#pay .tariff--expert .tariff__tickets').textContent(), 'Билетов уже нет');
        assert.equal(await p.locator('#pay .tariff--expert .tariff__btn').isDisabled(), true);
        assert.equal(await p.locator('#charityTicket .charity__badge').textContent(), 'Билетов нет');
        assert.equal(await p.locator('#payLead').isVisible(), false);
        await p.close();
      }

      // 2–3. Живые числа, склонение, эксперт открыт, благотворительный 0 и > 0
      {
        const p = await b.newPage({ viewport: { width, height: width === 390 ? 844 : 900 } });
        await p.route('https://svoya-crm.apps.grok.bot/**', async (route) => {
          if (route.request().url().includes('/api/public/tickets')) {
            await route.fulfill({ status: 200, contentType: 'application/json', headers: cors, body: ticketsBody({ novichok: 21, prodvinuty: 2, ekspert: 1, blagotvoritelny: 0 }) });
          } else {
            await route.fulfill({ status: 204, headers: cors });
          }
        });
        await p.goto(origin + '/#pay');
        await p.locator('#pay .tariff--start .tariff__tickets').waitFor();
        await p.waitForFunction(() => document.querySelector('#pay .tariff--start .tariff__tickets').textContent === 'Остался 21 билет');
        assert.equal(await p.locator('#pay .tariff--pro .tariff__tickets').textContent(), 'Осталось 2 билета');
        assert.equal(await p.locator('#pay .tariff--expert .tariff__tickets').textContent(), 'Остался 1 билет');
        assert.equal(await p.locator('#pay .tariff--expert .tariff__btn').isDisabled(), false);
        assert.equal(await p.locator('#charityTicket .charity__badge').textContent(), 'Билетов нет');
        await p.locator('#charityCoin').click({ force: true });
        assert.equal(await p.locator('#charityCoin').evaluate((n) => n.classList.contains('is-spin')), true);
        assert.equal(await p.locator('#payLead').isVisible(), false);
        await p.close();
      }

      {
        const p = await b.newPage({ viewport: { width, height: width === 390 ? 844 : 900 } });
        await p.route('https://svoya-crm.apps.grok.bot/**', async (route) => {
          if (route.request().url().includes('/api/public/tickets')) {
            await route.fulfill({ status: 200, contentType: 'application/json', headers: cors, body: ticketsBody({ novichok: 5, prodvinuty: 4, ekspert: 0, blagotvoritelny: 5 }) });
          } else {
            await route.fulfill({ status: 204, headers: cors });
          }
        });
        await p.goto(origin + '/#pay');
        await p.waitForFunction(() => document.querySelector('#charityTicket .charity__badge').textContent === 'Осталось 5 билетов');
        assert.equal(await p.locator('#pay .tariff--start .tariff__tickets').textContent(), 'Осталось 5 билетов');
        assert.equal(await p.locator('#pay .tariff--pro .tariff__tickets').textContent(), 'Осталось 4 билета');
        assert.equal(await p.locator('#charityTicket .charity__badge').evaluate((n) => n.classList.contains('charity__badge--open')), true);
        await p.locator('#charityCoin').click({ force: true });
        await p.locator('#payLead').waitFor({ state: 'visible' });
        assert.equal(await p.locator('#payLeadTier').textContent(), '$1 (БЛАГОТВОРИТЕЛЬНЫЙ)');
        await p.close();
      }

      // 4. POST 201 обновляет все бейджи без перезагрузки
      {
        const p = await b.newPage({ viewport: { width, height: width === 390 ? 844 : 900 } });
        await p.route('https://svoya-crm.apps.grok.bot/**', async (route) => {
          const req = route.request();
          if (req.method() === 'POST' && req.url().includes('/api/public/visit')) {
            await route.fulfill({ status: 204, headers: cors });
          } else if (req.method() === 'POST') {
            const body = JSON.parse(req.postData() || '{}');
            assert.equal(body.game_id, 'default');
            assert.equal(body.tariff, 'novichok');
            assert.equal(body.package_tier, '$30');
            await route.fulfill({
              status: 201,
              contentType: 'application/json',
              headers: cors,
              body: JSON.stringify({
                ok: true,
                client_code: 'CL-LIVE',
                tariffs: {
                  novichok: { remaining: 29, total: 30, available: true },
                  prodvinuty: { remaining: 3, total: 3, available: true },
                  ekspert: { remaining: 0, total: 0, available: false },
                  blagotvoritelny: { remaining: 1, total: 1, available: true }
                }
              })
            });
          } else if (req.url().includes('/api/public/tickets')) {
            await route.fulfill({ status: 200, contentType: 'application/json', headers: cors, body: ticketsBody({ novichok: 30, prodvinuty: 3, ekspert: 0, blagotvoritelny: 0 }) });
          } else {
            await route.fulfill({ status: 204, headers: cors });
          }
        });
        await p.goto(origin + '/#pay');
        await p.locator('#pay .tariff--start .tariff__btn').click();
        await fillAndSubmit(p);
        await p.locator('#payLeadOk').waitFor({ state: 'visible' });
        assert.equal(await p.locator('#pay .tariff--start .tariff__tickets').textContent(), 'Осталось 29 билетов');
        assert.equal(await p.locator('#charityTicket .charity__badge').textContent(), 'Остался 1 билет');
        await p.close();
      }

      // 5. POST 409 sold_out: сообщение и мгновенное закрытие карточки
      {
        const p = await b.newPage({ viewport: { width, height: width === 390 ? 844 : 900 } });
        await p.route('https://svoya-crm.apps.grok.bot/**', async (route) => {
          const req = route.request();
          if (req.method() === 'POST' && req.url().includes('/api/public/visit')) {
            await route.fulfill({ status: 204, headers: cors });
          } else if (req.method() === 'POST') {
            await route.fulfill({
              status: 409,
              contentType: 'application/json',
              headers: cors,
              body: JSON.stringify({ error: 'sold_out' })
            });
          } else if (req.url().includes('/api/public/tickets')) {
            await route.fulfill({ status: 200, contentType: 'application/json', headers: cors, body: ticketsBody({ novichok: 30, prodvinuty: 3, ekspert: 0, blagotvoritelny: 0 }) });
          } else {
            await route.fulfill({ status: 204, headers: cors });
          }
        });
        await p.goto(origin + '/#pay');
        await p.locator('#pay .tariff--pro .tariff__btn').click();
        await fillAndSubmit(p);
        await p.locator('#payLeadFormError').waitFor({ state: 'visible' });
        assert.equal(await p.locator('#payLeadFormError').textContent(), 'Билетов на этот тариф уже нет');
        assert.equal(await p.locator('#pay .tariff--pro .tariff__tickets').textContent(), 'Билетов уже нет');
        assert.equal(await p.locator('#pay .tariff--pro .tariff__btn').isDisabled(), true);
        await p.close();
      }
    }
    console.log('crm tickets OK');
  } finally {
    await b.close();
    srv.close();
  }
})().catch((e) => { console.error(e); process.exitCode = 1; });
