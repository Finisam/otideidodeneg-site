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

  /* Идентификатор игры в CRM. Для следующей посадки достаточно сменить эту строку. */
  gameId: 'default',

  /* Заявки тестовой игры и живой счётчик билетов. Эндпоинты публичные, ключей здесь нет. */
  crmLeadEndpoint: 'https://svoya-crm.apps.grok.bot/api/public/game-lead',
  crmTicketsEndpoint: 'https://svoya-crm.apps.grok.bot/api/public/tickets',
  gameStream: 'Тестовая игра',

  /* Источник визита: сайт и публичный ping. Ключей здесь нет. */
  sourceSite: 'ot-idei-do-deneg.com',
  visitEndpoint: 'https://svoya-crm.apps.grok.bot/api/public/visit'
};
