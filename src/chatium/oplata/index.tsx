import { jsx } from "@app/html-jsx";
import Requests from "../tables/requests.table";
import { findRequestByPayKey } from "../lib/anketa-token";
import {
  PAY_HELP_TELEGRAM,
  PAY_METHODS,
  PAYMENT_LINKS,
  TICKET_LIMITS,
  payMethodLabel,
  tariffLabel,
  toPayMethod,
  toTariffId,
} from "../lib/tariffs";

const SITE = "https://ot-idei-do-deneg.com/";
const ANKETA = "/ot-idei-do-deneg/anketa";

const CSS = `
body{margin:0;background:#faf2df;color:#123d2b;font:17px/1.5 "PT Sans","Segoe UI",Arial,sans-serif}
main{max-width:620px;margin:0 auto;padding:32px 16px 48px}
.card{background:#fff8e9;border:3px double #536c4c;padding:clamp(18px,4vw,36px);display:grid;gap:14px}
h1{font:bold clamp(26px,5vw,34px)/1.15 Georgia,serif;margin:0}
h2{font:bold 22px Georgia,serif;margin:0}
p{margin:0}
.kicker{text-transform:uppercase;letter-spacing:.12em;font-size:13px;color:#536c4c}
.chosen{background:#f4e6c2;padding:16px;border:3px double #8b6920}
.btn{display:block;text-align:center;padding:14px 10px;border-radius:5px;background:#113f2b;color:#fff8e9;font-weight:600;text-decoration:none}
.alt{display:grid;gap:8px}
.alt a{color:#164b36;font-weight:bold;text-underline-offset:3px}
.help{text-align:center;padding-top:14px;border-top:1px solid #c2b693}
.help a{color:#164b36;font-weight:bold}
`;

/* Обёртка — обычная функция: html-jsx Chatium не передаёт вложенное содержимое в компоненты. */
function page(parts: any[]) {
  return (
    <html lang="ru">
      <head>
        <title>Оплата участия — «От идеи до денег»</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content="noindex, nofollow" />
        <meta name="referrer" content="no-referrer" />
        <style>{CSS}</style>
      </head>
      <body>
        <main>
          <div class="card">
            {parts}
            <p class="help">
              Вопросы по оплате?{" "}
              <a
                href={PAY_HELP_TELEGRAM}
                target="_blank"
                rel="noopener noreferrer"
              >
                Напишите в Telegram
              </a>
            </p>
          </div>
        </main>
      </body>
    </html>
  );
}

/**
 * Страница оплаты. Открывается только по ключу, который сервер выдал
 * после сохранённой анкеты. Без ключа — отправляет к анкете.
 * Ничего не списывает и не показывает имя, контакты и код.
 */
export const oplataPage = app
  .get("/")
  .query((s) => ({
    key: s.string().max(64).optional(),
    method: s.string().max(20).optional(),
  }))
  .handle(async (ctx, req) => {
    const key = String(req.query.key ?? "");
    const request = key ? await findRequestByPayKey(ctx, key) : null;
    const tariff = toTariffId(request?.tariff);

    if (!request || !request.anketaSubmittedAt || !tariff) {
      return page([
        <p class="kicker">Оплата участия</p>,
        <h1>Сначала заполните анкету</h1>,
        <p>
          Оплата открывается только после анкеты: по ней мы собираем команды.
          Анкета займёт 8–10 минут.
        </p>,
        <a class="btn" href={ANKETA}>
          Перейти к анкете
        </a>,
        <div class="alt">
          <a href={SITE}>Вернуться на сайт игры</a>
        </div>,
      ]);
    }

    if (TICKET_LIMITS[tariff] === 0) {
      return page([
        <p class="kicker">{tariffLabel(tariff)}</p>,
        <h1>Билетов уже нет</h1>,
        <a class="btn" href={SITE + "#pay"}>Посмотреть другие тарифы</a>,
      ]);
    }

    let method = toPayMethod(request.payMethod);
    const wanted = toPayMethod(req.query.method);
    if (wanted && wanted !== method) {
      await Requests.update(ctx, { id: request.id, payMethod: wanted });
      method = wanted;
    }

    const link = method ? PAYMENT_LINKS[tariff][method] : "";
    const base = `?key=${encodeURIComponent(key)}`;

    return page([
      <p class="kicker">Анкета сохранена · оплата участия</p>,
      <h1>{tariffLabel(tariff)}</h1>,
      <div class="chosen">
        <p>
          Способ оплаты: <b>{payMethodLabel(method) || "не выбран"}</b>
        </p>
      </div>,
      link ? (
        <a class="btn" href={link} rel="noopener noreferrer">
          Перейти к оплате
        </a>
      ) : (
        <p>
          Приём оплаты пока не подключён. Ссылку на оплату пришлём письмом на
          адрес из анкеты. Сейчас ничего не списано.
        </p>
      ),
      <div class="alt">
        <p>Другой способ оплаты:</p>
        {PAY_METHODS.filter((m) => m.id !== method).map((m) => (
          <a href={`${base}&method=${m.id}`}>{m.title}</a>
        ))}
        <a href={SITE}>Вернуться на сайт игры</a>
      </div>,
    ]);
  });
