import Requests from "../tables/requests.table";
import { TARIFFS, ticketsLeft, ticketsText, type TariffId } from "./tariffs";

export type TicketsState = Record<
  TariffId,
  { left: number | null; text: string }
>;

/** Сколько заявок тарифа отмечено «оплачено». */
export async function countPaid(ctx: any, tariff: TariffId): Promise<number> {
  return Requests.countBy(ctx, { tariff, paidAt: { $gte: new Date(0) } });
}

/** Остаток билетов по всем тарифам. Без личных данных: только числа. */
export async function ticketsState(ctx: any): Promise<TicketsState> {
  const state = {} as TicketsState;
  for (const t of TARIFFS) {
    const left = ticketsLeft(t.id, await countPaid(ctx, t.id));
    state[t.id] = { left, text: t.id === "expert" && left === 0 ? "Билетов уже нет" : ticketsText(left) };
  }
  return state;
}
