/* Тарифы в разделе «Оплата участия» (#pay / #tariffs).
   Тестовая игра: открытые тарифы ведут в анкеты Chatium.
   Закрытые тарифы показывают неактивную кнопку «Билетов уже нет».
   Цены, подписи и ссылки меняются только в PAY_CONFIG. */
var PAY_CONFIG = {
  startFormUrl: 'https://wtpflp.chatium.ru/ot-idei-do-deneg/anketa?tariff=start',
  proFormUrl: 'https://wtpflp.chatium.ru/ot-idei-do-deneg/anketa-pro',
  tariffs: [
    { id: 'charity', crmKey: 'blagotvoritelny', tickets: 'Билетов уже нет', remaining: 0, closed: true, lockClosed: true, name: 'Гостевой', price: 'Гостевой', per: 'закрытый тариф', href: '' },
    { id: 'start', crmKey: 'novichok', tickets: 'Осталось 30 билетов', remaining: 30, closed: false, lockClosed: false, name: 'Начинающий', price: '3 000 ₽', per: 'ориентир на будущие платные игры', href: 'https://wtpflp.chatium.ru/ot-idei-do-deneg/anketa?tariff=start' },
    { id: 'pro', crmKey: 'prodvinuty', tickets: 'Осталось 2 билета', remaining: 2, closed: false, lockClosed: false, pinRemaining: 2, name: 'Продвинутый', price: '10 000 ₽', per: 'ориентир на будущие платные игры', href: 'https://wtpflp.chatium.ru/ot-idei-do-deneg/anketa-pro' },
    { id: 'corp', crmKey: 'ekspert', tickets: 'Билетов уже нет', remaining: 0, closed: true, lockClosed: true, name: 'Корпоративный', price: '100 000 ₽', per: 'ориентир на будущие платные игры', href: '' }
  ],
  features: [
    ['Участие в игре «От идеи до денег»', [1, 1, 1, 1]],
    ['Работа в команде', [1, 1, 1, 1]],
    ['Участие в обсуждении и принятии решений', [1, 1, 1, 1]],
    ['Возможность проявить себя и показать свои способности', [1, 1, 1, 1]],
    ['Возможность получить задание для дальнейшей работы', [1, 1, 1, 1]],
    ['Возможность представить свою идею', [0, 0, 1, 1]],
    ['Возможность собрать команду для реализации идеи', [0, 0, 1, 1]],
    ['Выявление своих слабых мест', [0, 0, 1, 1]],
    ['Новые инсайты', [0, 0, 1, 1]],
    ['Новые идеи и решения', [0, 0, 1, 1]],
    ['Новые возможности', [0, 0, 1, 1]],
    ['Возможность привлечь клиентов', [0, 0, 1, 1]],
    ['Личное сопровождение эксперта', [0, 0, 0, 1]],
    ['Выявление слабых мест проекта и команды', [0, 0, 0, 1]],
    ['Подбор недостающих специалистов', [0, 0, 0, 1]],
    ['Сопровождение до полного формирования команды', [0, 0, 0, 1]],
    ['1 000 игровых монет для голосования', [1, 1, 1, 1]]
  ]
};

(function () {
  var box = document.getElementById('tariffs') || document.getElementById('payTariffs');
  if (!box) return;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function cfg() { return window.siteConfig || {}; }
  function ticketsWord(n) {
    var n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return { verb: 'Остался', word: 'билет' };
    if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return { verb: 'Осталось', word: 'билета' };
    return { verb: 'Осталось', word: 'билетов' };
  }
  function ticketsText(n) {
    var d = ticketsWord(n);
    return d.verb + ' ' + n + ' ' + d.word;
  }
  function isClosed(info) {
    if (!info) return true;
    var remaining = Number(info.remaining);
    if (!isFinite(remaining) || remaining <= 0) return true;
    if (info.available === false) return true;
    return false;
  }

  var cardRefs = {};

  PAY_CONFIG.tariffs.forEach(function (t, ti) {
    var card = el('article', 'tariff tariff--' + t.id);
    card.setAttribute('aria-labelledby', 'tariff-' + t.id);
    var head = el('h3', 'tariff__name', t.name); head.id = 'tariff-' + t.id;
    var tk = el('span', 'tariff__tickets', t.tickets);
    head.appendChild(tk);
    var price = el('p', 'tariff__price');
    var sum = el('span', 'tariff__sum', t.price);
    if (t.id !== 'charity') sum.className = 'tariff__sum tariff__sum--later';
    price.appendChild(sum);
    price.appendChild(el('span', 'tariff__per', t.per));
    if (t.id !== 'charity') price.appendChild(el('span', 'tariff__free', 'В тестовый период — бесплатно'));
    var list = el('ul', 'tariff__list');
    PAY_CONFIG.features.forEach(function (f) {
      var on = !!f[1][ti];
      var li = el('li', on ? 'is-on' : 'is-off');
      if (on) {
        var ic = el('span', 'tariff__ic'); ic.setAttribute('aria-hidden', 'true');
        li.appendChild(ic);
      }
      li.appendChild(el('span', 'tariff__txt', f[0]));
      li.appendChild(el('span', 'visually-hidden', on ? ' — входит' : ' — не входит'));
      list.appendChild(li);
    });
    var btn;
    if (t.closed) {
      btn = el('button', 'tariff__btn tariff__btn--off', 'Билетов уже нет');
      btn.type = 'button';
      btn.disabled = true;
    } else {
      btn = el('a', 'tariff__btn', 'Записаться на игру');
      btn.href = t.href;
      btn.target = '_blank';
      btn.rel = 'noopener noreferrer';
    }
    var note = el('p', 'tariff__soon', t.closed ? 'Выберите другой тариф' : 'Анкета Chatium');
    var foot = el('div', 'tariff__foot');
    foot.appendChild(btn);
    foot.appendChild(note);
    card.appendChild(head); card.appendChild(price); card.appendChild(list); card.appendChild(foot);
    card.addEventListener('click', function (e) {
      if (!t.closed) return;
      e.preventDefault();
      e.stopPropagation();
    });
    box.appendChild(card);
    cardRefs[t.crmKey] = { card: card, tickets: tk, btn: btn, note: note, tariff: t };
  });
  box.removeAttribute('hidden');

  function setClosedButton(ref, t) {
    var btn = ref.btn;
    if (btn.tagName !== 'BUTTON') {
      var next = el('button', 'tariff__btn tariff__btn--off', 'Билетов уже нет');
      next.type = 'button';
      btn.parentNode.replaceChild(next, btn);
      ref.btn = next;
      btn = next;
    }
    btn.className = 'tariff__btn tariff__btn--off';
    btn.disabled = true;
    btn.textContent = 'Билетов уже нет';
    btn.removeAttribute('href');
    btn.removeAttribute('target');
    btn.removeAttribute('rel');
    btn.setAttribute('aria-disabled', 'true');
    btn.setAttribute('aria-label', 'Тариф «' + t.name + '» закрыт, билетов уже нет');
  }

  function setOpenButton(ref, t) {
    var btn = ref.btn;
    if (btn.tagName !== 'A') {
      var next = el('a', 'tariff__btn', 'Записаться на игру');
      btn.parentNode.replaceChild(next, btn);
      ref.btn = next;
      btn = next;
    }
    btn.className = 'tariff__btn';
    btn.removeAttribute('disabled');
    btn.removeAttribute('aria-disabled');
    btn.href = t.href;
    btn.target = '_blank';
    btn.rel = 'noopener noreferrer';
    btn.textContent = 'Записаться на игру';
    btn.setAttribute('aria-label', 'Записаться на игру, тариф «' + t.name + '», ' + t.price);
  }

  function applyCard(t) {
    var ref = cardRefs[t.crmKey];
    if (!ref) return;
    if (t.closed) {
      t.tickets = 'Билетов уже нет';
      ref.card.classList.add('tariff--soldout');
      ref.card.setAttribute('aria-disabled', 'true');
      ref.tickets.textContent = t.tickets;
      setClosedButton(ref, t);
      ref.note.textContent = 'Выберите другой тариф';
    } else {
      t.tickets = ticketsText(t.remaining);
      ref.card.classList.remove('tariff--soldout');
      ref.card.removeAttribute('aria-disabled');
      ref.tickets.textContent = t.tickets;
      setOpenButton(ref, t);
      ref.note.textContent = 'Анкета Chatium';
    }
  }

  function applyTariffs(tariffs) {
    if (!tariffs || typeof tariffs !== 'object') return;
    PAY_CONFIG.tariffs.forEach(function (t) {
      if (t.lockClosed) {
        t.remaining = 0;
        t.closed = true;
        applyCard(t);
        return;
      }
      if (t.pinRemaining != null) {
        t.remaining = t.pinRemaining;
        t.closed = t.remaining <= 0;
        applyCard(t);
        return;
      }
      var info = tariffs[t.crmKey];
      if (!info) return;
      var remaining = Number(info.remaining);
      t.remaining = isFinite(remaining) ? remaining : 0;
      t.closed = isClosed(info);
      applyCard(t);
    });
  }

  PAY_CONFIG.tariffs.forEach(applyCard);

  function ticketsUrl() {
    var base = cfg().crmTicketsEndpoint;
    if (!base) return '';
    var gameId = cfg().gameId || 'default';
    return base + (base.indexOf('?') < 0 ? '?' : '&') + 'game_id=' + encodeURIComponent(gameId);
  }
  function loadTickets() {
    var url = ticketsUrl();
    if (!url || !window.fetch) return;
    fetch(url, { cache: 'no-store', headers: { Accept: 'application/json' } })
      .then(function (r) {
        if (!r.ok) return null;
        return r.json();
      })
      .then(function (data) {
        if (data && data.tariffs) applyTariffs(data.tariffs);
      })
      .catch(function () { /* CRM недоступна: оставляем запасные подписи тестовой игры */ });
  }

  function alignRows() {
    var lists = box.querySelectorAll('.tariff__list');
    var rows = PAY_CONFIG.features.length, i, j, h;
    for (j = 0; j < lists.length; j++) for (i = 0; i < rows; i++) lists[j].children[i].style.height = '';
    if (window.innerWidth <= 860) return;
    for (i = 0; i < rows; i++) {
      h = 0;
      for (j = 0; j < lists.length; j++) h = Math.max(h, lists[j].children[i].offsetHeight);
      for (j = 0; j < lists.length; j++) lists[j].children[i].style.height = h + 'px';
    }
  }
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(alignRows, 120); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(alignRows);
  alignRows();
  var fb = document.getElementById('payFallback'); if (fb) fb.hidden = true;

  loadTickets();
})();
