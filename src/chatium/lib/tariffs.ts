// @shared
/*
 * Тарифы игры и ссылки на оплату — всё в одном месте.
 *
 * Как вписать настоящую ссылку: вставьте адрес между кавычками в нужную
 * строку PAYMENT_LINKS. Пустая строка = ссылки пока нет, участник увидит
 * «ссылку на оплату пришлём письмом». Анкета ничего не списывает
 * и данных карт не собирает.
 */

export type TariffId = "start" | "pro" | "expert";
export type PayMethod = "ru" | "foreign" | "bank";

export const TARIFFS: { id: TariffId; title: string; price: string }[] = [
  { id: "start", title: "Новичок", price: "3 000 ₽" },
  { id: "pro", title: "Продвинутый", price: "10 000 ₽" },
  { id: "expert", title: "Эксперт", price: "100 000 ₽" },
];

export const PAY_METHODS: { id: PayMethod; title: string }[] = [
  { id: "ru", title: "Российской картой" },
  { id: "foreign", title: "Зарубежной картой" },
  { id: "bank", title: "Банковским переводом" },
];

/* 9 ссылок: тариф × способ. Пока пустые — платёжная система не подключена. */
export const PAYMENT_LINKS: Record<TariffId, Record<PayMethod, string>> = {
  start: { ru: "", foreign: "", bank: "" },
  pro: { ru: "", foreign: "", bank: "" },
  expert: { ru: "", foreign: "", bank: "" },
};

export const PAY_HELP_TELEGRAM = "https://t.me/otideidodenegBot";

export function toTariffId(value: unknown): TariffId | "" {
  return TARIFFS.some((t) => t.id === value) ? (value as TariffId) : "";
}

export function toPayMethod(value: unknown): PayMethod | "" {
  return PAY_METHODS.some((m) => m.id === value) ? (value as PayMethod) : "";
}

export function tariffLabel(id: unknown): string {
  const t = TARIFFS.find((x) => x.id === id);
  return t ? `${t.title} · ${t.price}` : "";
}

export function payMethodLabel(id: unknown): string {
  return PAY_METHODS.find((m) => m.id === id)?.title ?? "";
}

/*
 * Билеты: сколько всего мест у тарифа. null — без ограничения («Билеты есть»).
 * Билет считается проданным, когда организатор отметил заявку «оплачено».
 */
export const TICKET_LIMITS: Record<TariffId, number | null> = {
  start: 30,
  pro: 3,
  expert: 0,
};

/** Остаток билетов; null — без ограничения. Никогда не меньше нуля. */
export function ticketsLeft(id: TariffId, paid: number): number | null {
  const limit = TICKET_LIMITS[id];
  if (limit === null) return null;
  return Math.max(0, limit - Math.max(0, Math.floor(paid)));
}

/** «Остался 1 билет», «Осталось 3 билета», «Осталось 29 билетов». */
export function ticketsText(left: number | null): string {
  if (left === null) return "Билеты есть";
  if (left <= 0) return "Билеты закончились";
  const n10 = left % 10;
  const n100 = left % 100;
  const one = n10 === 1 && n100 !== 11;
  const few = n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14);
  const word = one ? "билет" : few ? "билета" : "билетов";
  return `${one ? "Остался" : "Осталось"} ${left} ${word}`;
}
