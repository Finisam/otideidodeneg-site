/* Тарифы в разделе «Оплата участия» (#pay).
   Тестовая игра: запись виртуальная, деньги не списываются, данные карт не собираются.
   На карточках — оформление и рублёвые цены как на живом сайте.
   В CRM уходят пакеты $30 / $100 / $1000. Адрес CRM — в site-config.js. */
var PAY_CONFIG = {
  tariffs: [
    { id: 'start', tickets: 'Осталось 30 билетов', name: 'Новичок', price: '3 000 ₽', tier: '$30' },
    { id: 'pro', tickets: 'Осталось 3 билета', name: 'Продвинутый', price: '10 000 ₽', tier: '$100' },
    { id: 'expert', tickets: 'Билетов уже нет', closed: true, name: 'Эксперт', price: '100 000 ₽', tier: '$1000' }
  ],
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
    var btn, note;
    if (t.closed) {
      card.classList.add('tariff--soldout');
      card.setAttribute('aria-disabled', 'true');
      btn = el('button', 'tariff__btn tariff__btn--off', 'Записаться на игру');
      btn.type = 'button';
      btn.disabled = true;
      btn.setAttribute('aria-disabled', 'true');
      btn.setAttribute('aria-label', 'Тариф «' + t.name + '» закрыт, билетов уже нет');
      note = 'Выберите другой тариф';
      card.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); });
    } else {
      btn = el('button', 'tariff__btn', 'Записаться на игру');
      btn.type = 'button';
      btn.setAttribute('aria-haspopup', 'dialog');
      btn.setAttribute('aria-label', 'Записаться на игру, тариф «' + t.name + '», ' + t.price);
      btn.addEventListener('click', function () { openLead(btn, t); });
      note = 'Запись виртуальная';
    }
    var foot = el('div', 'tariff__foot');
    foot.appendChild(btn);
    foot.appendChild(el('p', 'tariff__soon', note));
    card.appendChild(head); card.appendChild(price); card.appendChild(list); card.appendChild(foot);
    box.appendChild(card);
  });
  box.removeAttribute('hidden');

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
      if (spinning) return;
      spinning = true;
      coin.classList.remove('is-spin');
      void coin.offsetWidth;
      coin.classList.add('is-spin');
      window.setTimeout(function () {
        coin.classList.remove('is-spin');
        spinning = false;
      }, 1200);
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

  function cfg() { return window.siteConfig || {}; }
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
    submitBtn.disabled = sending || !consentEl.checked;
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

    sending = true;
    setSubmitState();
    formError.hidden = true;
    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(function (r) { return r.json().then(function (data) { return { okHttp: r.ok, data: data }; }, function () { return { okHttp: r.ok, data: null }; }); })
      .then(function (res) {
        var data = res.data || {};
        if (res.okHttp && data.ok === true && typeof data.client_code === 'string' && /^CL-[A-Z0-9]+$/i.test(data.client_code)) {
          codeEl.textContent = data.client_code;
          okTier.textContent = packageLabel(current);
          var codeNote = document.getElementById('payLeadCodeNote');
          if (codeNote) codeNote.textContent = data.client_code;
          copyBtn.textContent = 'Скопировать код';
          showView('ok');
          copyBtn.focus();
        } else {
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
