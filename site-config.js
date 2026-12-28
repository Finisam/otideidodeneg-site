/* Настройки сайта: всё, что чаще всего меняется, собрано здесь.
   Секреты сюда не писать: этот файл виден всем посетителям. */
window.siteConfig = {
  /* Ссылка на анкету для участников. Пусто: анкета на сайте не показывается.
     Включена по решению Alex 5 ноября 2026. Ссылку редактирования сюда не вставлять. */
  formUrl: 'https://wtpflp.chatium.ru/ot-idei-do-deneg/anketa?tariff=start',

  /* Telegram. Контакт из старого черновика, ждёт подтверждения Alex. */
  telegramUrl: 'https://t.me/otideidodenegBot',

  /* Организатор для подвала. Пусто: строка скрыта. */
  organizer: '',

  /* Игра в CRM. Для «Игра №2» / «Игра №3» достаточно сменить эту строку. */
  gameId: 'default',

  /* Заявки тестовой игры и живой остаток билетов. Эндпоинты публичные, ключей здесь нет. */
  crmLeadEndpoint: 'https://svoya-crm.apps.grok.bot/api/public/game-lead',
  crmTicketsEndpoint: 'https://svoya-crm.apps.grok.bot/api/public/tickets',
  gameStream: 'Тестовая игра',

  /* Источник визита: сайт и публичный ping. Ключей здесь нет. */
  sourceSite: 'otideidodeneg.com',
  visitEndpoint: 'https://svoya-crm.apps.grok.bot/api/public/visit'
};

/* Первое касание сессии и один ping визита. sessionStorage в try/catch:
   строгий режим приватности не должен ронять страницу. */
(function () {
  'use strict';
  var ATTR_KEY = 'otidei_attr';
  var VISIT_KEY = 'otidei_visit';
  var memoryAttr = null;
  var memoryVisit = false;

  function ssGet(key) {
    try { return window.sessionStorage.getItem(key); } catch (err) { return null; }
  }
  function ssSet(key, value) {
    try { window.sessionStorage.setItem(key, value); } catch (err) {}
  }
  function clean(value) {
    if (value == null) return '';
    return String(value).replace(/^\s+|\s+$/g, '');
  }
  function queryValue(name) {
    try {
      if (window.URLSearchParams) {
        return clean(new URLSearchParams(window.location.search).get(name));
      }
    } catch (err) {}
    try {
      var search = String(window.location.search || '');
      if (search.charAt(0) === '?') search = search.slice(1);
      var parts = search.split('&');
      for (var i = 0; i < parts.length; i++) {
        var pair = parts[i].split('=');
        var key = pair[0] || '';
        try { key = decodeURIComponent(key.replace(/\+/g, ' ')); } catch (e1) {}
        if (key !== name) continue;
        var raw = pair.length > 1 ? pair.slice(1).join('=') : '';
        try { return clean(decodeURIComponent(raw.replace(/\+/g, ' '))); } catch (e2) { return clean(raw); }
      }
    } catch (err) {}
    return '';
  }
  function readStored() {
    var raw = ssGet(ATTR_KEY);
    if (!raw) return null;
    try {
      var data = JSON.parse(raw);
      return data && typeof data === 'object' ? data : null;
    } catch (err) {
      return null;
    }
  }
  function captureFromPage() {
    var attr = {};
    var source = queryValue('utm_source');
    var medium = queryValue('utm_medium');
    var campaign = queryValue('utm_campaign');
    var referrer = '';
    try { referrer = clean(document.referrer); } catch (err) { referrer = ''; }
    if (source) attr.utm_source = source;
    if (medium) attr.utm_medium = medium;
    if (campaign) attr.utm_campaign = campaign;
    if (referrer) attr.referrer = referrer;
    return attr;
  }
  function getAttribution() {
    if (memoryAttr) return memoryAttr;
    var stored = readStored();
    if (stored) {
      memoryAttr = stored;
      return stored;
    }
    var attr = captureFromPage();
    memoryAttr = attr;
    ssSet(ATTR_KEY, JSON.stringify(attr));
    return attr;
  }
  function copyPresent(target, attr, keys) {
    for (var i = 0; i < keys.length; i++) {
      var key = keys[i];
      if (attr && attr[key]) target[key] = attr[key];
    }
    return target;
  }

  window.siteAttribution = {
    get: getAttribution,
    attachToLead: function (payload) {
      var cfg = window.siteConfig || {};
      var attr = getAttribution();
      payload.source_site = cfg.sourceSite || 'otideidodeneg.com';
      return copyPresent(payload, attr, ['utm_source', 'utm_medium', 'utm_campaign', 'referrer']);
    }
  };

  var attr = getAttribution();
  if (memoryVisit || ssGet(VISIT_KEY) === '1') return;
  memoryVisit = true;
  ssSet(VISIT_KEY, '1');

  var cfg = window.siteConfig || {};
  var endpoint = cfg.visitEndpoint;
  if (!endpoint || !window.fetch) return;

  var payload = {
    site: cfg.sourceSite || 'otideidodeneg.com',
    path: window.location.pathname || '/'
  };
  copyPresent(payload, attr, ['utm_source', 'utm_medium', 'utm_campaign', 'referrer']);

  try {
    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true
    }).catch(function () {});
  } catch (err) {}
})();
