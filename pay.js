/* Тарифы в разделе «Оплата участия» (#pay).
   ЗАГЛУШКА: онлайн-оплата не подключена, деньги не списываются, данные карт не собираются.
   Чтобы поменять цены, состав или ссылки — правьте только PAY_CONFIG ниже. */
var PAY_CONFIG = {
  tariffs: [
    { id: 'start', tickets:'Всего 30 билетов',  name: 'Новичок',  price: '3 000 ₽',    },
    { id: 'pro', tickets:'Всего 3 билета',    name: 'Продвинутый', price: '10 000 ₽',   },
    { id: 'expert', tickets:'Билетов уже нет', closed:true, name: 'Эксперт',     price: '100 000 ₽',  }
  ],
  /* Каждая строка: текст и в каких тарифах она входит (порядок как в tariffs). */
  features: [
    ['Участие в игре «От идеи до денег»', [1, 1, 1]],
    ['Работа в команде', [1, 1, 1]],
    ['Участие в обсуждении и принятии решений', [1, 1, 1]],
    ['Возможность проявить себя и показать свои способности', [1, 1, 1]],
    ['Возможность получить задание для дальнейшей работы', [1, 1, 1]],
    ['Возможность представить свою идею', [0, 1, 1]],
    ['Возможность собрать команду для реализации идеи', [0, 1, 1]],
    ['Выявление своих слабых мест', [0, 1, 1]],
    ['Новые инсайты', [0, 1, 1]],
    ['Новые идеи и решения', [0, 1, 1]],
    ['Новые возможности', [0, 1, 1]],
    ['Возможность привлечь клиентов', [0, 1, 1]],
    ['Личное сопровождение эксперта', [0, 0, 1]],
    ['Введение проекта эксперта в игру', [0, 0, 1]],
    ['Выявление слабых мест проекта и команды', [0, 0, 1]],
    ['Подбор недостающих специалистов', [0, 0, 1]],
    ['Сопровождение до полного формирования команды', [0, 0, 1]],
    ['Подключение ИИ-ботов для решения конкретных задач', [0, 0, 1]],
    ['Один персональный ИИ-помощник', [0, 0, 1]],
    ['1 000 игровых монет для голосования', [1, 1, 1]]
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

  var refs = {};
  PAY_CONFIG.tariffs.forEach(function (t, ti) {
    var card = el('article', 'tariff tariff--' + t.id);
    card.setAttribute('aria-labelledby', 'tariff-' + t.id);
    var head = el('h3', 'tariff__name', t.name); head.id = 'tariff-' + t.id;
    var tk = el('span', 'tariff__tickets', t.tickets);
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
    var btn, note = 'Онлайн-оплата пока недоступна';
    /* Порядок (решение Alex 14.12.2026): «Оплатить» → анкета → после анкеты ссылка на оплату. */
    var formUrl = (window.siteConfig || {}).formUrl;
    var target = (formUrl ? formUrl + (formUrl.indexOf('?') < 0 ? '?' : '&') + 'tariff=' + t.id : '');
    if (t.closed) {
      card.classList.add('tariff--soldout');
      btn = el('button', 'tariff__btn tariff__btn--off', 'Оплатить');
      btn.type = 'button';
      btn.disabled = true;
      note = 'Выберите другой тариф';
    } else if (target) {
      btn = el('a', 'tariff__btn', 'Оплатить');
      btn.href = target; btn.target = '_blank'; btn.rel = 'noopener noreferrer';
      btn.setAttribute('aria-label', 'Оплатить тариф «' + t.name + '», ' + t.price + ' — сначала откроется анкета');
      note = 'Сначала анкета, затем оплата';
    } else {
      btn = el('button', 'tariff__btn', 'Оплатить');
      btn.type = 'button';
      btn.setAttribute('aria-haspopup', 'dialog');
      btn.setAttribute('aria-label', 'Оплатить тариф «' + t.name + '», ' + t.price);
      btn.addEventListener('click', function () { openSoon(btn, t); });
    }
    var foot = el('div', 'tariff__foot');
    foot.appendChild(btn);
    var noteEl = el('p', 'tariff__soon', note);
    foot.appendChild(noteEl);
    if (!t.closed) refs[t.id] = { card: card, tickets: tk, btn: btn, note: noteEl };
    card.appendChild(head); card.appendChild(price); card.appendChild(list); card.appendChild(foot);
    box.appendChild(card);
  });
  box.removeAttribute('hidden');

  /* Остаток билетов из Chatium: падает, когда организатор отмечает заявку «оплачено».
     Нет связи — остаются подписи из PAY_CONFIG. */
  var cfg = window.siteConfig || {};
  var ticketsUrl = cfg.ticketsUrl || (cfg.formUrl ? cfg.formUrl.replace(/\/anketa\/?(\?.*)?$/, '/api/bilety') : '');
  if (ticketsUrl && window.fetch) {
    fetch(ticketsUrl, { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        var all = data && data.tickets;
        if (!all) return;
        Object.keys(refs).forEach(function (id) {
          var s = all[id], r = refs[id];
          if (!s || typeof s.text !== 'string') return;
          r.tickets.textContent = s.text;
          if (s.left === 0) {
            var off = el('span', 'tariff__btn tariff__btn--off', 'Билеты закончились');
            off.setAttribute('aria-disabled', 'true');
            r.btn.parentNode.replaceChild(off, r.btn);
            r.btn = off;
            r.note.textContent = 'Выберите другой тариф';
            r.card.classList.add('tariff--soldout');
          }
        });
        alignRows();
      })
      .catch(function () {});
  }

  /* На компьютере выравниваем высоту одинаковых строк во всех карточках */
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

  /* Окно «Оплата скоро будет доступна» */
  var modal = document.getElementById('paySoon');
  var closeBtn = modal && modal.querySelector('.paysoon__close');
  var tName = modal && modal.querySelector('#paySoonTariff');
  var lastFocus = null;

  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); closeSoon(); }
    else if (e.key === 'Tab') { // фокус не уходит из окна
      var f = modal.querySelectorAll('a[href],button');
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }
  function openSoon(from, t) {
    if (!modal) return;
    lastFocus = from;
    tName.textContent = '«' + t.name + '» — ' + t.price;
    modal.hidden = false;
    document.addEventListener('keydown', onKey);
    closeBtn.focus();
  }
  function closeSoon() {
    if (modal.hidden) return;
    modal.hidden = true;
    document.removeEventListener('keydown', onKey);
    if (lastFocus) lastFocus.focus();
  }
  if (modal) {
    document.body.appendChild(modal); // поверх шапки и любых слоёв секции
    closeBtn.addEventListener('click', closeSoon);
    Array.prototype.forEach.call(modal.querySelectorAll('a'), function (a) {
      a.addEventListener('click', function () { lastFocus = null; closeSoon(); });
    });
    modal.addEventListener('click', function (e) { if (e.target === modal) closeSoon(); });
  }
})();
