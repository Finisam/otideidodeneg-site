import { jsx } from "@app/html-jsx";
import { Styles } from "./styles";
import AnketaPage from "./AnketaPage.vue";
import { findRequestByToken, tokenProblem } from "../lib/anketa-token";
import { prefillFromRequest, type ContactPrefill } from "../lib/anketa-prefill";

const PROBLEM_TEXT: Record<string, string> = {
  missing: "В ссылке нет токена анкеты. Откройте ссылку из письма.",
  not_found: "Ссылка не подходит: токен не найден. Попросите новую ссылку.",
  used: "Эта ссылка уже использована. Ответы отправлены один раз.",
  expired: "Срок ссылки истёк. Попросите новую ссылку у организатора.",
  closed: "Заявка закрыта. Напишите организатору, если хотите участвовать.",
};

type Prefill = ContactPrefill;

/**
 * Анкета участника. Ссылка из письма несёт одноразовый токен: контакты уже
 * есть в заявке, поэтому не спрашиваем их заново — подставляем из заявки.
 * Без токена (вход с сайта) контакты нужны, чтобы создать заявку.
 */
export const anketaPage = app
  .get("/")
  .query((s) => ({ token: s.string().max(256).optional() }))
  .handle(async (ctx, req) => {
    const token = String(req.query.token ?? "").trim();
    let prefill: Prefill | null = null;
    let problem = "";

    if (token) {
      const request = await findRequestByToken(ctx, token);
      const found = tokenProblem(request, new Date());
      if (found) {
        problem = PROBLEM_TEXT[found] ?? "Ссылка анкеты не подходит.";
      } else {
        /* Подставляем, только если заявка действительно содержит контакты. */
        prefill = prefillFromRequest(request);
      }
    }

    return (
      <html lang="ru">
        <head>
          <title>Анкета участника — «От идеи до денег»</title>
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <meta name="robots" content="noindex, nofollow" />
          <meta name="theme-color" content="#FAF2DF" />
          <meta
            name="description"
            content="Анкета участника игры «От идеи до денег»: опыт, навыки, команда и согласия. 8–10 минут."
          />
          <Styles />
        </head>
        <body class="an-body">
          <AnketaPage token={token} prefill={prefill} problem={problem} />
        </body>
      </html>
    );
  });
