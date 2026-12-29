/* Ненавязчивый cookie-баннер — запоминает выбор в localStorage */
(function () {
  "use strict";
  var KEY = "ot_idei_cookie_consent";
  var VERSION = "accepted|2026-12-29";

  function isAccepted() {
    try { return Boolean(window.localStorage && window.localStorage.getItem(KEY)); }
    catch (e) { return false; }
  }
  function markAccepted() {
    try { if (window.localStorage) window.localStorage.setItem(KEY, VERSION); }
    catch (e) {}
  }
  function resolvePolicyHref() {
    var base = document.documentElement.getAttribute("data-docs-base");
    if (base) return base + "privacy.html#cookies";
    var p = (window.location && window.location.pathname) || "/";
    if (p.indexOf("/docs/") !== -1) return "privacy.html#cookies";
    if (p.indexOf("/opros/") !== -1 || p.indexOf("/golosovanie/") !== -1) return "../docs/privacy.html#cookies";
    return "docs/privacy.html#cookies";
  }
  function mountBanner() {
    if (isAccepted() || document.getElementById("cookieBar")) return;
    var bar = document.createElement("aside");
    bar.id = "cookieBar";
    bar.className = "cookie-bar";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "Уведомление о файлах cookie");

    var p = document.createElement("p");
    p.className = "cookie-bar__text";
    p.appendChild(document.createTextNode("Мы используем служебные файлы cookie (в том числе идентификатор сессии платформы Chatium) для корректной работы сайта и записи на игру. Подробнее — в "));
    var link = document.createElement("a");
    link.href = resolvePolicyHref();
    link.textContent = "Политике обработки ПДн";
    p.appendChild(link);
    p.appendChild(document.createTextNode("."));

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cookie-bar__btn";
    btn.textContent = "Принять";
    btn.addEventListener("click", function () {
      markAccepted();
      bar.hidden = true;
      bar.remove();
    });

    bar.appendChild(p);
    bar.appendChild(btn);
    document.body.appendChild(bar);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountBanner);
  else mountBanner();
})();
