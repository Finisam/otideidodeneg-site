import { ticketsState } from "../lib/tickets";

/* Сайты игры, которым можно читать остаток билетов из браузера. */
const SITES = ["https://ot-idei-do-deneg.com", "https://otideidodeneg.com"];

/**
 * Остаток билетов по тарифам — открыто, только числа и подписи.
 * Читают анкета и оба сайта (карточки тарифов).
 */
export const biletyRoute = app.get("/").handle(async (ctx) => {
  const origin = String((ctx.req as any)?.headers?.origin ?? "");
  if (SITES.includes(origin)) {
    ctx.resp.setHeader("access-control-allow-origin", origin);
    ctx.resp.setHeader("vary", "origin");
  }
  ctx.resp.setHeader("cache-control", "no-store");
  return { ok: true as const, tickets: await ticketsState(ctx) };
});
