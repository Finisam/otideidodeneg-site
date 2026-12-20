// Источник визита: first-touch UTM, один ping за сессию, поля в заявке.
// Запуск: node tests/source-tracking.cjs
const { chromium } = require('playwright-core');
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.resolve(__dirname, '..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(b); } });
}).listen(0);

const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type,accept' };
const REFERRER = 'https://www.youtube.com/watch?v=igra';
const UTM_QUERY = '?utm_source=youtube&utm_medium=social&utm_campaign=igra';

function ticketsBody() {
  return JSON.stringify({
    game_id: 'default',
    tariffs: {
      novichok: { remaining: 30, total: 30, available: true },
      prodvinuty: { remaining: 3, total: 3, available: true },
      ekspert: { remaining: 0, total: 0, available: false },
      blagotvoritelny: { remaining: 0, total: 0, available: false }
    }
  });
}

async function fillAndSubmit(p) {
  await p.locator('#payLeadName').fill('Тестовый участник');
  await p.locator('#payLeadContact').fill('@preview_user');
  await p.locator('#payLeadConsent').check();
  await p.locator('#payLeadSubmit').click();
}

function readAttr(p) {
  return p.evaluate(() => {
    try { return JSON.parse(sessionStorage.getItem('ot-idei-attr') || 'null'); }
    catch (e) { return null; }
  });
}

(async () => {
  const launch = { executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox'] };
  const b = await chromium.launch(launch);
  try {
    for (const width of [1280, 390]) {
      const origin = 'http://127.0.0.1:' + srv.address().port;
      const errors = [];
      const visits = [];
      const leads = [];

      const p = await b.newPage({ viewport: { width, height: width === 390 ? 844 : 900 } });
      p.on('pageerror', (e) => errors.push(e.message));
      p.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
      await p.route('https://svoya-crm.apps.grok.bot/**', async (route) => {
        const req = route.request();
        if (req.method() === 'POST' && req.url().includes('/api/public/visit')) {
          visits.push(JSON.parse(req.postData() || '{}'));
          await route.fulfill({ status: 204, headers: cors });
          return;
        }
        if (req.method() === 'POST' && req.url().includes('/api/public/game-lead')) {
          leads.push(JSON.parse(req.postData() || '{}'));
          await route.fulfill({
            status: 201,
            contentType: 'application/json',
            headers: cors,
            body: JSON.stringify({ ok: true, client_code: 'CL-SRC1', tariffs: JSON.parse(ticketsBody()).tariffs })
          });
          return;
        }
        if (req.url().includes('/api/public/tickets')) {
          await route.fulfill({ status: 200, contentType: 'application/json', headers: cors, body: ticketsBody() });
          return;
        }
        await route.fulfill({ status: 204, headers: cors });
      });

      const firstVisit = p.waitForRequest((r) => r.method() === 'POST' && r.url().includes('/api/public/visit'));
      await p.goto(origin + '/' + UTM_QUERY, { referer: REFERRER });
      await firstVisit;
      await p.locator('#pay .tariff').first().waitFor();
      assert.equal(visits.length, 1, width + ': first load should ping visit once');
      assert.deepEqual(visits[0], {
        site: 'ot-idei-do-deneg.com',
        utm_source: 'youtube',
        utm_medium: 'social',
        utm_campaign: 'igra',
        referrer: REFERRER,
        path: '/'
      });
      const firstAttr = await readAttr(p);
      assert.equal(firstAttr.utm_source, 'youtube');
      assert.equal(firstAttr.utm_medium, 'social');
      assert.equal(firstAttr.utm_campaign, 'igra');
      assert.equal(firstAttr.referrer, REFERRER);

      await p.reload();
      await p.locator('#pay .tariff').first().waitFor();
      await p.waitForTimeout(300);
      assert.equal(visits.length, 1, width + ': reload must not ping visit again');
      assert.deepEqual(await readAttr(p), firstAttr);

      if (width === 390) await p.locator('.burger').click();
      await p.locator('#nav a[href="#about"]').click();
      await p.waitForTimeout(200);
      assert.equal(visits.length, 1, width + ': anchor click must not ping visit again');
      assert.deepEqual(await readAttr(p), firstAttr);

      await p.goto(origin + '/?utm_source=telegram&utm_medium=social&utm_campaign=other#pay');
      await p.locator('#pay .tariff').first().waitFor();
      assert.equal(visits.length, 1, width + ': later UTM visit in the same session must not ping again');
      assert.deepEqual(await readAttr(p), firstAttr);

      await p.locator('#pay .tariff--start .tariff__btn').click();
      await fillAndSubmit(p);
      await p.locator('#payLeadOk').waitFor({ state: 'visible' });
      assert.equal(leads.length, 1);
      assert.equal(leads[0].source_site, 'ot-idei-do-deneg.com');
      assert.equal(leads[0].utm_source, 'youtube');
      assert.equal(leads[0].utm_medium, 'social');
      assert.equal(leads[0].utm_campaign, 'igra');
      assert.equal(leads[0].referrer, REFERRER);
      assert.equal(leads[0].game_id, 'default');
      assert.equal(leads[0].tariff, 'novichok');
      assert.equal(leads[0].package_tier, '$30');
      assert.equal(leads[0].consent, true);
      assert.equal(leads[0].payment_mode, 'virtual_test');
      assert.equal(await p.locator('#pay .tariff--start .tariff__tickets').textContent(), 'Осталось 30 билетов');
      await p.close();

      // Visit fails: no uncaught errors, tickets and 1$ coin still work
      for (const fail of ['abort', 401, 403]) {
        const q = await b.newPage({ viewport: { width, height: width === 390 ? 844 : 900 } });
        q.on('pageerror', (e) => errors.push(String(fail) + ': ' + e.message));
        await q.route('https://svoya-crm.apps.grok.bot/**', async (route) => {
          const req = route.request();
          if (req.url().includes('/api/public/visit')) {
            if (fail === 'abort') await route.abort();
            else await route.fulfill({ status: fail, contentType: 'application/json', headers: cors, body: '{"error":"private"}' });
            return;
          }
          if (req.url().includes('/api/public/tickets')) {
            await route.fulfill({
              status: 200,
              contentType: 'application/json',
              headers: cors,
              body: JSON.stringify({
                game_id: 'default',
                tariffs: {
                  novichok: { remaining: 21, total: 30, available: true },
                  prodvinuty: { remaining: 2, total: 3, available: true },
                  ekspert: { remaining: 0, total: 0, available: false },
                  blagotvoritelny: { remaining: 0, total: 0, available: false }
                }
              })
            });
            return;
          }
          await route.fulfill({ status: 204, headers: cors });
        });
        await q.goto(origin + '/' + UTM_QUERY + '#pay', { referer: REFERRER });
        await q.locator('#pay .tariff--start .tariff__tickets').waitFor();
        await q.waitForFunction(() => document.querySelector('#pay .tariff--start .tariff__tickets').textContent === 'Остался 21 билет');
        assert.equal(await q.locator('#pay .tariff--pro .tariff__tickets').textContent(), 'Осталось 2 билета');
        await q.locator('#charityCoin').click({ force: true });
        assert.equal(await q.locator('#charityCoin').evaluate((n) => n.classList.contains('is-spin')), true);
        await q.close();
      }

      assert.deepEqual(errors, [], width + ': ' + errors.join(' | '));
    }
    console.log('source tracking OK');
  } finally {
    await b.close();
    srv.close();
  }
})().catch((e) => { console.error(e); process.exitCode = 1; });
