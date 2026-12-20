// Проверка тестовой воронки: 3 тарифа, лента, модалка, согласие, подтверждение.
// Запуск: node tests/pay-funnel.cjs
const { chromium } = require('playwright-core');
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.resolve(__dirname, '..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(b); } });
}).listen(0);

(async () => {
  const launch = { executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox'] };
  const b = await chromium.launch(launch);
  const errors = [];
  try {
    for (const width of [1280, 1440, 390]) {
      const p = await b.newPage({ viewport: { width, height: width === 390 ? 844 : 900 } });
      p.on('pageerror', (e) => errors.push(width + ': ' + e.message));
      p.on('console', (m) => { if (m.type() === 'error') errors.push(width + ' console: ' + m.text()); });
      await p.route('https://svoya-crm.apps.grok.bot/**', async (route) => {
        const req = route.request();
        if (req.method() === 'POST' && req.url().includes('/api/public/visit')) {
          await route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type,accept' } });
        } else if (req.method() === 'POST') {
          const body = JSON.parse(req.postData() || '{}');
          assert.equal(body.payment_mode, 'virtual_test');
          assert.equal(body.game_stream, 'Тестовая игра');
          assert.equal(body.game_id, 'default');
          assert.equal(body.consent, true);
          assert.equal(body.website, '');
          assert.ok(['$30', '$100'].includes(body.package_tier));
          assert.ok(['novichok', 'prodvinuty'].includes(body.tariff));
          await route.fulfill({
            status: 201,
            contentType: 'application/json',
            headers: { 'access-control-allow-origin': '*' },
            body: JSON.stringify({
              ok: true,
              client_code: 'CL-TEST',
              tariffs: {
                novichok: { remaining: 29, total: 30, available: true },
                prodvinuty: { remaining: 3, total: 3, available: true },
                ekspert: { remaining: 0, total: 0, available: false },
                blagotvoritelny: { remaining: 0, total: 0, available: false }
              }
            })
          });
        } else if (req.url().includes('/api/public/tickets')) {
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            headers: { 'access-control-allow-origin': '*' },
            body: JSON.stringify({
              game_id: 'default',
              tariffs: {
                novichok: { remaining: 30, total: 30, available: true },
                prodvinuty: { remaining: 3, total: 3, available: true },
                ekspert: { remaining: 0, total: 0, available: false },
                blagotvoritelny: { remaining: 0, total: 0, available: false }
              }
            })
          });
        } else {
          await route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*' } });
        }
      });
      await p.goto('http://127.0.0.1:' + srv.address().port + '/#pay');
      await p.locator('#pay .tariff').first().waitFor();
      assert.equal(await p.locator('#pay .tariff').count(), 3);
      assert.deepEqual(await p.locator('#pay .tariff__name').evaluateAll((ns) => ns.map((n) => n.childNodes[0].textContent.trim())), ['Новичок', 'Продвинутый', 'Эксперт']);
      assert.deepEqual(await p.locator('#pay .tariff__sum').allTextContents(), ['3 000 ₽', '10 000 ₽', '100 000 ₽']);
      assert.deepEqual(await p.locator('#pay .tariff__btn').allTextContents(), ['Записаться на игру', 'Записаться на игру', 'Записаться на игру']);
      assert.equal(await p.locator('#pay .tariff--expert .tariff__btn').isDisabled(), true);
      assert.equal(await p.locator('#charityTicket').count(), 1);
      assert.equal(await p.locator('#charityTicket .charity__badge').textContent(), 'Билетов нет');
      assert.equal(await p.locator('#charityCoin').getAttribute('aria-label'), 'Покрутить монету 1$');
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true);

      await p.locator('#pay .tariff--expert').click({ force: true });
      await p.locator('#charityTicket .charity__art').click({ force: true });
      await p.locator('#charityCoin').click({ force: true });
      assert.equal(await p.locator('#charityCoin').evaluate((n) => n.classList.contains('is-spin')), true);
      assert.equal(await p.locator('#payLead').isVisible(), false);

      await p.locator('#pay .tariff--pro .tariff__btn').click();
      await p.locator('#payLead').waitFor({ state: 'visible' });
      assert.equal(await p.locator('#payLeadTier').textContent(), '$100 (10 000 ₽, ПРОДВИНУТЫЙ)');
      await p.locator('.paylead__close').click();
      await p.locator('#payLead').waitFor({ state: 'hidden' });

      await p.locator('#pay .tariff--start .tariff__btn').click();
      await p.locator('#payLead').waitFor({ state: 'visible' });
      assert.equal(await p.locator('#payLeadTier').textContent(), '$30 (3 000 ₽, НОВИЧОК)');
      assert.match(await p.locator('#payLeadText').textContent(), /оплата виртуальная, деньги не списываются/);
      assert.equal(await p.locator('#payLeadSubmit').isDisabled(), true);

      await p.locator('#payLeadName').fill('Тестовый участник');
      await p.locator('#payLeadContact').fill('@preview_user');
      await p.locator('#payLeadSubmit').click({ force: true });
      assert.equal(await p.locator('#payLeadOk').isVisible(), false);

      await p.locator('#payLeadConsent').check();
      assert.equal(await p.locator('#payLeadSubmit').isDisabled(), false);
      await p.locator('#payLeadSubmit').click();
      await p.locator('#payLeadOk').waitFor({ state: 'visible' });
      assert.equal(await p.locator('#payLeadCode').textContent(), 'CL-TEST');
      assert.equal(await p.locator('#payLeadOkTier').textContent(), '$30 (3 000 ₽, НОВИЧОК)');
      assert.equal(await p.locator('#pay .tariff--start .tariff__tickets').textContent(), 'Осталось 29 билетов');
      await p.locator('#payLeadDone').click();
      await p.close();
    }

    const pErr = await b.newPage({ viewport: { width: 1280, height: 900 } });
    pErr.on('pageerror', (e) => errors.push('err: ' + e.message));
    await pErr.route('https://svoya-crm.apps.grok.bot/**', (route) => route.abort());
    await pErr.goto('http://127.0.0.1:' + srv.address().port + '/#pay');
    await pErr.locator('#pay .tariff--start .tariff__btn').click();
    await pErr.locator('#payLeadName').fill('Тест');
    await pErr.locator('#payLeadEmail').fill('preview@example.com');
    await pErr.locator('#payLeadConsent').check();
    await pErr.locator('#payLeadSubmit').click();
    await pErr.locator('#payLeadErr').waitFor({ state: 'visible' });
    assert.match(await pErr.locator('#payLeadErr').innerText(), /Telegram/);
    await pErr.close();

    assert.deepEqual(errors, []);
    console.log('pay funnel OK');
  } finally {
    await b.close();
    srv.close();
  }
})().catch((e) => { console.error(e); process.exitCode = 1; });
