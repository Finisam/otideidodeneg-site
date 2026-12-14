# От идеи до денег — Стиль 01

Открытая демонстрация на https://ot-idei-do-deneg.com/ с 14 декабря 2026 года. Сайт без дефисов оставлен для сравнения. CNAME унаследован от старого сайта и не входит в сборку Cloudflare.

- Главная и тарифы — index.html, certificate.css, pay.js, pay.css и site-config.js.
- Анкета участника — opros/index.html. Исходники в src/AnketaPage.vue и src/WheelScore.vue. Команда npm ci, затем npm run build пересобирает opros/preview.js. Для npm test нужны Windows и Edge. Тест использует вымышленные данные только для демонстрации.
- Анкета голосования — golosovanie/index.html с 21 кадром в runway-fill. Это автономная демонстрация.
- Анкета участника в Chatium — копия src/chatium из ветки claude/anketa-oplata аккаунта wtpflp (анкета, страница оплаты oplata/, тарифы и счётчик билетов lib/, api/bilety.ts). Требует серверных модулей аккаунта; рабочий код живёт в Chatium. Демо без отправки — opros/. Анкета голосования — golosovanie/. Старые версии анкет — archive/forms/.
- Прежние версии 2, 5 и рабочая анкета — archive/forms. Открывать из репозитория с сохранённой структурой папок.

Для хостинга брать только index.html, _redirects, корневые CSS и JS, assets, fonts, opros и golosovanie. Архив, исходники, задания и node_modules не выкладывать на сайт. Публикация только после согласования.

Задание на продолжение — [TASK-CLAUDE.md](TASK-CLAUDE.md).
