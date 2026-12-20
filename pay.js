/* Тарифы в разделе «Оплата участия» (#pay).
   Тестовая игра: запись виртуальная, деньги не списываются, данные карт не собираются.
   На карточках — оформление и рублёвые цены как на живом сайте.
   В CRM уходят пакеты $30 / $100 / $1000 / $1. Адреса CRM и gameId — в site-config.js. */
var PAY_CONFIG = {
  tariffs: [
    { id: 'start', crmId: 'novichok', remaining: 30, name: 'Новичок', price: '3 000 ₽', tier: '$30' },
    { id: 'pro', crmId: 'prodvinuty', remaining: 3, name: 'Продвинутый', price: '10 000 ₽', tier: '$100' },
    { id: 'expert', crmId: 'ekspert', remaining: 0, name: 'Эксперт', price: '100 000 ₽', tier: '$1000' }
  ],
  charity: { id: 'charity', crmId: 'blagotvoritelny', remaining: 0, name: 'Благотворительный', price: '1 $', tier: '$1' },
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
    ['Выявление слабых мест проекта и команды', [0, 0, 1]],
    ['Подбор недостающих специалистов', [0, 0, 1]],
    ['Сопровождение до полного формирования команды', [0, 0, 1]],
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
  function isTariffOpen(info) {
    if (!info) return false;
    var remaining = Number(info.remaining);
    if (!isFinite(remaining) || remaining <= 0) return false;
    if (info.available === false) return false;
    return true;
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
    t.closed = !isTariffOpen({ remaining: t.remaining, available: t.remaining > 0 });
    var card = el('article', 'tariff tariff--' + t.id);
    card.setAttribute('aria-labelledby', 'tariff-' + t.id);
    card.setAttribute('data-crm', t.crmId);
    var head = el('h3', 'tariff__name', t.name); head.id = 'tariff-' + t.id;
    var tk = el('span', 'tariff__tickets', '');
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
    var btn = el('button', 'tariff__btn', 'Записаться на игру');
    btn.type = 'button';
    var note = el('p', 'tariff__soon', '');
    btn.addEventListener('click', function () { openLead(btn, t); });
    var foot = el('div', 'tariff__foot');
    foot.appendChild(btn);
    foot.appendChild(note);
    card.appendChild(head); card.appendChild(price); card.appendChild(list); card.appendChild(foot);
    box.appendChild(card);
    cards[t.crmId] = { tariff: t, card: card, tickets: tk, btn: btn, note: note };
  });
  box.removeAttribute('hidden');

  var charityTariff = PAY_CONFIG.charity;
  var charityBadge = document.querySelector('#pay .charity__badge');
  var charityCoin = document.getElementById('charityCoin');

  function applyCard(crmId, info) {
    var ui = cards[crmId];
    if (!ui) return;
    var t = ui.tariff;
    var remaining = Number(info && info.remaining);
    if (!isFinite(remaining) || remaining < 0) remaining = 0;
    t.remaining = remaining;
    t.closed = !isTariffOpen({ remaining: remaining, available: info ? info.available : remaining > 0 });
    if (t.closed) {
      ui.card.classList.add('tariff--soldout');
      ui.card.setAttribute('aria-disabled', 'true');
      ui.tickets.textContent = 'Билетов уже нет';
      ui.btn.className = 'tariff__btn tariff__btn--off';
      ui.btn.disabled = true;
      ui.btn.setAttribute('aria-disabled', 'true');
      ui.btn.removeAttribute('aria-haspopup');
      ui.btn.setAttribute('aria-label', 'Тариф «' + t.name + '» закрыт, билетов уже нет');
      ui.note.textContent = 'Выберите другой тариф';
    } else {
      ui.card.classList.remove('tariff--soldout');
      ui.card.removeAttribute('aria-disabled');
      ui.tickets.textContent = openTicketLabel(remaining);
      ui.btn.className = 'tariff__btn';
      ui.btn.disabled = false;
      ui.btn.removeAttribute('aria-disabled');
      ui.btn.setAttribute('aria-haspopup', 'dialog');
      ui.btn.setAttribute('aria-label', 'Записаться на игру, тариф «' + t.name + '», ' + t.price);
      ui.note.textContent = 'Запись виртуальная';
    }
  }

  function applyCharity(info) {
    var remaining = Number(info && info.remaining);
    if (!isFinite(remaining) || remaining < 0) remaining = 0;
    charityTariff.remaining = remaining;
    charityTariff.closed = !isTariffOpen({ remaining: remaining, available: info ? info.available : remaining > 0 });
    if (!charityBadge) return;
    if (charityTariff.closed) {
      charityBadge.textContent = 'Билетов нет';
      charityBadge.classList.remove('is-open');
      if (charityCoin) charityCoin.setAttribute('aria-label', 'Покрутить монету 1$');
    } else {
      charityBadge.textContent = openTicketLabel(remaining);
      charityBadge.classList.add('is-open');
      if (charityCoin) charityCoin.setAttribute('aria-label', 'Покрутить монету 1$ и записаться на благотворительный билет');
    }
  }

  function applyTariffs(tariffs) {
    if (!tariffs || typeof tariffs !== 'object') return;
    if (tariffs.novichok) applyCard('novichok', tariffs.novichok);
    if (tariffs.prodvinuty) applyCard('prodvinuty', tariffs.prodvinuty);
    if (tariffs.ekspert) applyCard('ekspert', tariffs.ekspert);
    if (tariffs.blagotvoritelny) applyCharity(tariffs.blagotvoritelny);
  }

  function lockTariff(crmId) {
    if (crmId === 'blagotvoritelny') applyCharity({ remaining: 0, available: false });
    else applyCard(crmId, { remaining: 0, available: false });
  }

  applyTariffs({
    novichok: { remaining: 30, available: true },
    prodvinuty: { remaining: 3, available: true },
    ekspert: { remaining: 0, available: false },
    blagotvoritelny: { remaining: 0, available: false }
  });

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
        applyTariffs(data.tariffs);
      })
      .catch(function () { /* CRM недоступна: оставляем запасные 30 / 3 / 0 / 0 */ });
  }
  loadTickets();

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

  (function () {
    var coin = document.getElementById('charityCoin');
    var body = document.getElementById('charityCoin3d');
    if (!coin || !body) return;
    for (var i = -12; i <= 12; i++) {
      var edge = document.createElement('i');
      edge.className = 'edge';
      edge.style.transform = 'translateZ(' + i + 'px)';
      body.insertBefore(edge, body.firstChild);
    }
    var spinning = false;
    coin.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      if (!spinning) {
        spinning = true;
        coin.classList.remove('is-spin');
        void coin.offsetWidth;
        coin.classList.add('is-spin');
        window.setTimeout(function () {
          coin.classList.remove('is-spin');
          spinning = false;
        }, 1200);
      }
      if (!charityTariff.closed) openLead(coin, charityTariff);
    });
  })();

  var modal = document.getElementById('payLead');
  if (!modal) return;
  document.body.appendChild(modal);

  var boxEl = modal.querySelector('.paylead__box');
  var closeBtn = modal.querySelector('.paylead__close');
  var formView = document.getElementById('payLeadFormView');
  var okView = document.getElementById('payLeadOk');
  var errView = document.getElementById('payLeadErr');
  var form = document.getElementById('payLeadForm');
  var tierEl = document.getElementById('payLeadTier');
  var submitBtn = document.getElementById('payLeadSubmit');
  var consentEl = document.getElementById('payLeadConsent');
  var formError = document.getElementById('payLeadFormError');
  var codeEl = document.getElementById('payLeadCode');
  var copyBtn = document.getElementById('payLeadCopy');
  var okTier = document.getElementById('payLeadOkTier');
  var tgLink = document.getElementById('payLeadTelegram');
  var lastFocus = null;
  var current = null;
  var sending = false;

  function telegramHref() { return cfg().telegramUrl || 'https://t.me/keysgenius'; }
  if (tgLink) tgLink.href = telegramHref();

  function packageLabel(t) {
    return t.tier + ' (' + t.price + ', ' + t.name.toUpperCase() + ')';
  }
  function focusables() {
    return Array.prototype.filter.call(
      modal.querySelectorAll('a[href],button,input,textarea,select'),
      function (n) { return !n.disabled && n.tabIndex !== -1 && n.offsetParent !== null && n.type !== 'hidden'; }
    );
  }
  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); closeLead(); }
    else if (e.key === 'Tab') {
      var f = focusables();
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }
  function showView(view) {
    formView.hidden = view !== 'form';
    okView.hidden = view !== 'ok';
    errView.hidden = view !== 'err';
  }
  function setSubmitState() {
    submitBtn.disabled = sending || !consentEl.checked || !!(current && current.closed);
    submitBtn.textContent = current
      ? 'Подтвердить участие (виртуально ' + current.tier + ')'
      : 'Подтвердить участие';
  }
  function resetForm() {
    form.reset();
    formError.hidden = true;
    formError.textContent = '';
    sending = false;
    setSubmitState();
  }
  function openLead(from, t) {
    if (!t || t.closed) return;
    lastFocus = from;
    current = t;
    tierEl.textContent = packageLabel(t);
    resetForm();
    showView('form');
    modal.hidden = false;
    document.addEventListener('keydown', onKey);
    var name = document.getElementById('payLeadName');
    (name || closeBtn).focus();
  }
  function closeLead() {
    if (modal.hidden) return;
    modal.hidden = true;
    document.removeEventListener('keydown', onKey);
    sending = false;
    if (lastFocus) lastFocus.focus();
  }

  function looksLikePhone(v) {
    var digits = v.replace(/[^\d]/g, '');
    return digits.length >= 7 && /^[+0-9()\-\s]+$/.test(v);
  }
  function splitContact(raw) {
    var v = (raw || '').trim();
    if (!v) return { telegram: '', phone: '' };
    if (looksLikePhone(v)) return { telegram: '', phone: v };
    return { telegram: v, phone: '' };
  }
  function validEmail(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  }
  function showFormError(text) {
    formError.hidden = false;
    formError.textContent = text;
  }

  consentEl.addEventListener('change', setSubmitState);
  closeBtn.addEventListener('click', closeLead);
  var doneBtn = document.getElementById('payLeadDone');
  if (doneBtn) doneBtn.addEventListener('click', closeLead);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeLead(); });
  boxEl.addEventListener('click', function (e) { e.stopPropagation(); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (sending || !current || current.closed) return;
    var name = document.getElementById('payLeadName').value.trim();
    var contact = document.getElementById('payLeadContact').value.trim();
    var email = document.getElementById('payLeadEmail').value.trim();
    var comment = document.getElementById('payLeadComment').value.trim();
    var website = document.getElementById('payLeadWebsite').value;
    var split = splitContact(contact);

    if (!consentEl.checked) {
      showFormError('Чтобы отправить заявку, отметьте согласие на обработку контактов.');
      consentEl.focus();
      return;
    }
    if (name.length < 2) {
      showFormError('Напишите, как к вам обращаться.');
      document.getElementById('payLeadName').focus();
      return;
    }
    if (!contact && !email) {
      showFormError('Укажите Telegram, телефон или email — нужен хотя бы один способ связи.');
      document.getElementById('payLeadContact').focus();
      return;
    }
    if (email && !validEmail(email)) {
      showFormError('Проверьте адрес email.');
      document.getElementById('payLeadEmail').focus();
      return;
    }
    if (website) {
      showView('err');
      return;
    }

    var endpoint = cfg().crmLeadEndpoint;
    if (!endpoint || !window.fetch) {
      showView('err');
      return;
    }

    var payload = {
      game_id: cfg().gameId || 'default',
      tariff: current.crmId,
      package_tier: current.tier,
      payment_mode: 'virtual_test',
      game_stream: cfg().gameStream || 'Тестовая игра',
      consent: true,
      website: '',
      contacts: {
        name: name,
        telegram: split.telegram,
        phone: split.phone,
        email: email,
        comment: comment
      }
    };
    if (window.siteAttribution && typeof window.siteAttribution.attachToLead === 'function') {
      window.siteAttribution.attachToLead(payload);
    } else {
      payload.source_site = cfg().sourceSite || 'otideidodeneg.com';
    }

    sending = true;
    setSubmitState();
    formError.hidden = true;
    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(readJson)
      .then(function (res) {
        var data = res.data || {};
        if (data.tariffs) applyTariffs(data.tariffs);
        if (res.status === 409 && data.error === 'sold_out') {
          if (current) lockTariff(current.crmId);
          showView('form');
          showFormError('Билетов на этот тариф уже нет');
          setSubmitState();
          return;
        }
        if (res.status === 201 && data.tariffs) applyTariffs(data.tariffs);
        if ((res.status === 201 || res.okHttp) && data.ok === true && typeof data.client_code === 'string' && /^CL-[A-Z0-9]+$/i.test(data.client_code)) {
          codeEl.textContent = data.client_code;
          okTier.textContent = packageLabel(current);
          var codeNote = document.getElementById('payLeadCodeNote');
          if (codeNote) codeNote.textContent = data.client_code;
          copyBtn.textContent = 'Скопировать код';
          showView('ok');
          copyBtn.focus();
        } else if (!(res.status === 409 && data.error === 'sold_out')) {
          showView('err');
        }
      })
      .catch(function () { showView('err'); })
      .then(function () {
        sending = false;
        setSubmitState();
      });
  });

  copyBtn.addEventListener('click', function () {
    var code = codeEl.textContent;
    function done() { copyBtn.textContent = 'Код скопирован'; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(done, function () { fallbackCopy(code, done); });
    } else fallbackCopy(code, done);
  });
  function fallbackCopy(text, done) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', '');
    ta.style.position = 'fixed'; ta.style.left = '-9999px';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); done(); } catch (err) {}
    document.body.removeChild(ta);
  }

  var retryBtn = document.getElementById('payLeadRetry');
  if (retryBtn) retryBtn.addEventListener('click', function () {
    showView('form');
    setSubmitState();
    document.getElementById('payLeadName').focus();
  });
})();
