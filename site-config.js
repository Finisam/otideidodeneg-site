/* Настройки сайта ot-idei-do-deneg.com — один в один с от-идеи-до-денег.рф.
   Заявки и контакты уходят на сервер Chatium. Секреты сюда не писать: файл виден всем. */
window.siteConfig = {
  formUrl: "https://wtpflp.chatium.ru/ot-idei-do-deneg/anketa?tariff=start",
  telegramUrl: "https://t.me/otideidodenegBot",
  organizer: "",
  gameId: "default",
  crmLeadEndpoint: "https://xn------lddcbbeeazc4edh0d.xn--p1ai/site-crm/game-lead",
  crmTicketsEndpoint: "https://xn------lddcbbeeazc4edh0d.xn--p1ai/site-crm/tickets",
  gameStream: "Тестовая игра",
  sourceSite: "ot-idei-do-deneg.com",
  visitEndpoint: "https://xn------lddcbbeeazc4edh0d.xn--p1ai/site-crm/visit"
};
/* Запросы к /site-crm на .рф.
   POST с другого домена отправляется «простым» запросом: Content-Type text/plain;charset=UTF-8,
   тело — JSON-строка. Так браузер не делает предварительный OPTIONS, в ответе которого
   Chatium не разрешает POST. Ответ Chatium приходит конвертом { siteCrm, status, data };
   обёртка отдаёт pay.js и script.js только data и сохраняет статус. */
(function () {
  var originalFetch = window.fetch;
  if (!originalFetch) return;
  var BASE = "https://xn------lddcbbeeazc4edh0d.xn--p1ai/site-crm/";
  function isCrm(url) {
    return typeof url === "string" && url.indexOf(BASE) === 0;
  }
  window.fetch = function (input, init) {
    var url = typeof input === "string" ? input : (input && input.url) || "";
    if (!isCrm(url)) return originalFetch.apply(this, arguments);
    var nextInit = init;
    var method = String((init && init.method) || (input && input.method) || "GET").toUpperCase();
    if (method === "POST" && init && typeof init.body === "string") {
      nextInit = Object.assign({}, init);
      var headers = new Headers(init.headers || {});
      headers.set("Content-Type", "text/plain;charset=UTF-8");
      nextInit.headers = headers;
    }
    return originalFetch.call(this, input, nextInit).then(function (response) {
      return response.text().then(function (text) {
        var envelope = null;
        try { envelope = JSON.parse(text); } catch (e) { envelope = null; }
        if (!envelope || envelope.siteCrm !== true || typeof envelope.status !== "number") {
          return new Response(text, { status: response.status, headers: { "Content-Type": response.headers.get("content-type") || "application/json" } });
        }
        return new Response(JSON.stringify(envelope.data), {
          status: envelope.status,
          headers: { "Content-Type": "application/json" }
        });
      });
    });
  };
})();
