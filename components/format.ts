export const num = (n: number) =>
  n.toLocaleString("ru-RU", { maximumFractionDigits: 2 });
export const rub = (n: number) => num(n / 100) + " ₽";
export const date = (s: string) => s.split("-").reverse().join(".");
export const articles = ["Комиссия", "Логистика", "Реклама"];

export function percent(value: number | null) {
  return value === null ? "—" : num(value) + "%";
}
