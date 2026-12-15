// Счётчик билетов на карточках тарифов: ответ Chatium подменяется, сеть не нужна.
// Запуск: node tests/bilety.cjs [папка сайта]
const { chromium } = require('playwright-core');
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png' };
const srv = http.createServer((q, r) => {
  const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(b); } });
}).listen(0);
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
    await p.route('**/wtpflp.chatium.ru/**', (r) => r.abort());
    await p.route('**/ot-idei-do-deneg/api/bilety*', (r) => r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ ok: true, tickets: {
      start: { left: 29, text: 'Осталось 29 билетов' }, pro: { left: 0, text: 'Билеты закончились' }, expert: { left: null, text: 'Билеты есть' } } }) }));
    await p.goto('http://localhost:' + srv.address().port + '/');
    const t = (id) => p.locator('#pay .tariff--' + id);
    await t('start').locator('.tariff__tickets', { hasText: '29' }).waitFor({ timeout: 10000 });
    assert.equal(await t('start').locator('.tariff__tickets').textContent(), 'Осталось 29 билетов');
    assert.equal(await t('start').locator('a.tariff__btn').count(), 1, 'у Новичка кнопка осталась');
    assert.equal(await t('pro').locator('.tariff__tickets').textContent(), 'Билеты закончились');
    assert.equal(await t('pro').locator('a.tariff__btn').count(), 0, 'у Продвинутого ссылки на анкету нет');
    assert.equal(await t('pro').locator('.tariff__btn--off').textContent(), 'Билеты закончились');
    assert.equal(await t('expert').locator('.tariff__tickets').textContent(), 'Билетов уже нет');
    assert(await t('expert').locator('button:disabled').count() === 1);
    await p.locator('#pay .tariffs').screenshot({ path: path.join(process.env.SHOT_DIR || __dirname, 'bilety-' + path.basename(root) + '.png') });
    // Без ответа Chatium остаются подписи из pay.js
    const p2 = await b.newPage();
    await p2.route('**/wtpflp.chatium.ru/**', (r) => r.abort());
    await p2.goto('http://localhost:' + srv.address().port + '/');
    await p2.waitForTimeout(800);
    assert.equal(await p2.locator('#pay .tariff--start .tariff__tickets').textContent(), 'Всего 30 билетов');
    assert.equal(await p2.locator('#pay a.tariff__btn').count(), 2);
    console.log('bilety OK', path.basename(root));
  } finally { await b.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
