export class Invalid extends Error {}
export function date(value: unknown) {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d\d-\d\d$/.test(value) ||
    !Number.isFinite(Date.parse(value)) ||
    new Date(value).toISOString().slice(0, 10) !== value
  )
    throw new Invalid("Проверьте дату");
  return value;
}
export function money(n: unknown) {
  if (
    typeof n !== "number" ||
    !Number.isFinite(n) ||
    n < 0 ||
    n > 10000000 ||
    Math.abs(n * 100 - Math.round(n * 100)) > 0.000001
  )
    throw new Invalid("Укажите сумму в рублях с точностью до копеек");
  return Math.round(n * 100);
}
