/* Тарифы в разделе «Оплата участия» (#pay).
   Тестовая игра: четыре карточки. Открытые тарифы ведут в анкеты Chatium.
   Закрытые тарифы показывают неактивную кнопку «Билетов уже нет». */
var PAY_CONFIG = {
  startFormUrl: 'https://wtpflp.chatium.ru/ot-idei-do-deneg/anketa?tariff=start',
  proFormUrl: 'https://wtpflp.chatium.ru/ot-idei-do-deneg/anketa-pro',
  tariffs: [
    {
      id: 'charity',
      crmId: 'blagotvoritelny',
      remaining: 0,
      closed: true,
      name: 'Благотворительный',
      price: '$1',
      tickets: 'Билетов уже нет'
    },
    {
      id: 'start',
      crmId: 'novichok',
      remaining: 30,
      closed: false,
      name: 'Начинающий',
      price: '$30 / 3 000 ₽',
      formUrl: 'https://wtpflp.chatium.ru/ot-idei-do-deneg/anketa?tariff=start'
    },
    {
      id: 'pro',
      crmId: 'prodvinuty',
      remaining: 2,
      closed: false,
      name: 'Продвинутый',
      price: 'от $100 / 10 000 ₽',
      tickets: 'Осталось 2 билета',
      formUrl: 'https://wtpflp.chatium.ru/ot-idei-do-deneg/anketa-pro'
    },
    {
      id: 'expert',
      crmId: 'ekspert',
      remaining: 0,
      closed: true,
      name: 'Корпоративный',
      price: '$1 000 / 100 000 ₽',
      tickets: 'Билетов уже нет'
    }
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
  var box = document.getElementById('payTariffs');
  if (!box) return;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function cfg() { return window.siteConfig || {}; }
  function ticketWord(n) {
    var n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return 'билет';
    if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return 'билета';
    return 'билетов';
  }
  function openTicketLabel(n) {
    var verb = (n % 10 === 1 && n % 100 !== 11) ? 'Остался' : 'Осталось';
    return verb + ' ' + n + ' ' + ticketWord(n);
  }
  function readJson(response) {
    return response.text().then(function (text) {
      var data = null;
      try { data = text ? JSON.parse(text) : null; } catch (err) { data = null; }
      return { status: response.status, okHttp: response.ok, data: data };
    }, function () {
      return { status: response.status, okHttp: response.ok, data: null };
    });
  }

  var cards = {};
  PAY_CONFIG.tariffs.forEach(function (t, ti) {
    var card = el('article', 'tariff tariff--' + t.id);
    card.setAttribute('aria-labelledby', 'tariff-' + t.id);
    card.setAttribute('data-crm', t.crmId);
    var head = el('h3', 'tariff__name', t.name); head.id = 'tariff-' + t.id;
    var tk = el('span', 'tariff__tickets', t.tickets || openTicketLabel(t.remaining));
    head.appendChild(tk);
    var price = el('p', 'tariff__price');
    price.appendChild(el('span', 'tariff__sum', t.price));
    price.appendChild(el('span', 'tariff__per', 'за участие'));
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
    var note = el('p', 'tariff__soon', '');
    if (t.closed) {
      btn = el('button', 'tariff__btn tariff__btn--off', 'Билетов уже нет');
      btn.type = 'button';
      btn.disabled = true;
      btn.setAttribute('aria-disabled', 'true');
      btn.setAttribute('aria-label', 'Тариф «' + t.name + '» закрыт, билетов уже нет');
      card.classList.add('tariff--soldout');
      card.setAttribute('aria-disabled', 'true');
      note.textContent = 'Выберите другой тариф';
    } else {
      btn = el('a', 'tariff__btn', 'Записаться на игру');
      btn.href = t.formUrl;
      btn.target = '_blank';
      btn.rel = 'noopener noreferrer';
      btn.setAttribute('aria-label', 'Записаться на игру, тариф «' + t.name + '», ' + t.price);
      note.textContent = 'Сначала анкета';
    }
    var foot = el('div', 'tariff__foot');
    foot.appendChild(btn);
    foot.appendChild(note);
    card.appendChild(head); card.appendChild(price); card.appendChild(list); card.appendChild(foot);
    box.appendChild(card);
    cards[t.crmId] = { tariff: t, card: card, tickets: tk, btn: btn, note: note };
  });
  box.removeAttribute('hidden');

  function applyStartRemaining(remaining) {
    var ui = cards.novichok;
    if (!ui || ui.tariff.closed) return;
    var n = Number(remaining);
    if (!isFinite(n) || n < 0) return;
    if (n <= 0) return;
    ui.tariff.remaining = n;
    ui.tickets.textContent = openTicketLabel(n);
  }

  function ticketsUrl() {
    var base = cfg().crmTicketsEndpoint;
    if (!base) return '';
    var gameId = cfg().gameId || 'default';
    return base + (base.indexOf('?') >= 0 ? '&' : '?') + 'game_id=' + encodeURIComponent(gameId);
  }
  function loadTickets() {
    var url = ticketsUrl();
    if (!url || !window.fetch) return;
    fetch(url, { cache: 'no-store', headers: { Accept: 'application/json' } })
      .then(readJson)
      .then(function (res) {
        var data = res.data;
        if (!res.okHttp || !data || typeof data !== 'object' || !data.tariffs) return;
        if (data.tariffs.novichok) applyStartRemaining(data.tariffs.novichok.remaining);
      })
      .catch(function () { /* CRM недоступна: оставляем запасной остаток «Начинающий» */ });
  }
  loadTickets();

  function alignRows() {
    var lists = box.querySelectorAll('.tariff__list');
    var rows = PAY_CONFIG.features.length, i, j, h;
    for (j = 0; j < lists.length; j++) for (i = 0; i < rows; i++) lists[j].children[i].style.height = '';
    if (window.innerWidth <= 1100) return;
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
})();
