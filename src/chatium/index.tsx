import { jsx } from "@app/html-jsx";
import { Styles } from "./styles";
import AnketaPage from "./AnketaPage.vue";

export const anketaPage = app.get("/", async () => (
  <html lang="ru">
    <head>
      <title>Анкета участника — «От идеи до денег»</title>
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="robots" content="noindex, nofollow" />
      <meta name="theme-color" content="#07130E" />
      <meta
        name="description"
        content="Анкета участника игры «От идеи до денег»: опыт, навыки, команда и согласия. 5–7 минут."
      />
      <Styles />
    </head>
    <body class="an-body">
      <AnketaPage />
    </body>
  </html>
));
