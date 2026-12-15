// Проверка анкеты в Chatium без записи данных: все не-GET запросы блокируются.
const { chromium } = require('playwright-core');
const assert = require('assert');
const BASE = 'https://wtpflp.chatium.ru/ot-idei-do-deneg/anketa';
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  try {
    for (const [width, tariff] of [[375, ''], [1280, 'pro']]) {
      const p = await b.newPage({ viewport: { width, height: 870 }, reducedMotion: 'reduce' });
      p.setDefaultTimeout(15000);
      let blocked = 0;
      await p.route('**/*', (r) => (r.request().method() === 'GET' ? r.continue() : (blocked++, r.abort())));
      p.on('pageerror', (e) => console.log('pageerror', e.message));
      await p.goto(BASE + '?tariff=' + (tariff || 'expert'));
      const l = (s) => p.locator('.an-wrap').locator(s), next = () => l('.an-primary').click();
      await l('.charter').waitFor();
      assert.equal(await l('.charter li').count(),18);
      assert(await l('.charter button').isDisabled());
      await l('.charter input').check(); await next();
      await l('.an-input').first().waitFor();
      const initialBlocked = blocked;
      for (const [i, x] of ['Тестов', 'Тест', '+10000000000', 'test@example.org', '', '1990-01-01'].entries()) await l('input').nth(i).fill(x);
      for (let i = 0; i < 4; i++) await l('input[type=checkbox]').nth(i).press('Space');
      await next();
      await l('textarea').first().fill('Тестовая проверка формы');
      await l('input[type=checkbox]').first().press('Space');
      await l('input[type=checkbox]').last().press('Space');
      const roles = l('.an-choice');
      await roles.nth(0).click(); await roles.nth(2).click(); assert.equal(await l('[name=selfRole]:checked').count(), 2);
      await next();
      for (const x of await l('.an-ws__range').all()) await x.press('End');
      await next();
      for (const x of await l('.an-ws__range').all()) await x.press('End');
      // шаг 5: тариф и способ оплаты
      assert.equal(await l('#plan').inputValue(), tariff, 'тариф из ссылки');
      await next(); // «Отправить» без способа
      const errs = await l('.an-err').allTextContents();
      if (!tariff) assert(errs.some((e) => e.includes('Выберите тариф')), 'нет ошибки тарифа');
      assert(errs.some((e) => e.includes('Выберите способ оплаты')), 'нет ошибки способа');
      assert.equal(blocked, initialBlocked, 'при ошибках проверки ничего не отправлено');
      assert(await l('#plan option[value=expert]').isDisabled());
      assert((await l('#plan option[value=expert]').innerText()).includes('Билетов уже нет'));
      if (!tariff) await l('#plan').selectOption('start');
      await l('.payment .an-choice').nth(1).click(); assert.equal(await l('[name=payMethod]:checked').inputValue(), 'foreign');
      await l('.payment').screenshot({ path: __dirname + '/chatium-' + width + '-pay.png' });
      await next(); // отправка — запрос будет заблокирован
      await l('.an-err[role=alert]').filter({ hasText: 'ответы остались' }).waitFor();
      assert.equal(await l('#plan').count(), 1, 'остались на шаге 5'); assert(await l('.an-primary').isEnabled(), 'кнопка снова доступна'); await l('nav button').nth(1).click(); assert.equal(await l('.an-input').first().inputValue(), 'Тестов', 'ответы сохранились');
      assert(blocked > initialBlocked, 'отправка была перехвачена');
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width);
      console.log('OK', width, 'tariff=' + (tariff || 'выбран вручную'), 'blocked=' + blocked);
      await p.close();
    }
  } finally { await b.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
