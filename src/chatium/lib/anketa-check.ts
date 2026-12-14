/* Проверки ответов анкеты, общие для сервера и тестов. Без зависимостей. */

export const SELF_ROLES = ["Креатор", "Архитектор", "Энергет", "Монетизатор"];

const ROLES_ERROR = "Выберите от одной до четырёх ролей из списка.";

/** 1–4 разные роли из списка; возвращает их в порядке списка. */
export function checkRoles(value: unknown): string[] {
  if (!Array.isArray(value) || value.length < 1 || value.length > 4) {
    throw new Error(ROLES_ERROR);
  }
  const roles = value.map((r) => (typeof r === "string" ? r.trim() : ""));
  if (new Set(roles).size !== roles.length) throw new Error(ROLES_ERROR);
  if (roles.some((r) => !SELF_ROLES.includes(r))) throw new Error(ROLES_ERROR);
  return SELF_ROLES.filter((r) => roles.includes(r));
}
