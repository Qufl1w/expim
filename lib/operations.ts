import { type DB, seed } from "./db";
import { Invalid, date, money } from "./validation";
import { markets, products } from "./model";
export function change(db: DB, input: Record<string, unknown>) {
  db.transaction(() => {
    if (!input) throw new Invalid("Нет данных");
    const { type, product, market, qty } = input;
    if (type === "reset") return seed(db);
    if (product !== "Товар А" && product !== "Товар Б")
      throw new Invalid("Выберите товар");
    if (
      typeof qty !== "number" ||
      !Number.isInteger(qty) ||
      qty < 1 ||
      qty > 1000000
    )
      throw new Invalid("Проверьте количество");
    const values = [date(input.date), product, qty, money(input.price)];
    if (type === "receipt") {
      db.prepare("INSERT INTO receipts VALUES(NULL,?,?,?,?)").run(...values);
      return;
    }
    if (
      type !== "sale" ||
      typeof market !== "string" ||
      !markets.includes(market)
    )
      throw new Invalid("Выберите площадку");
    db.prepare("INSERT INTO sales VALUES(NULL,?,?,?,?,?,?,?,?)").run(
      ...values,
      market,
      money(input.commission),
      money(input.logistics),
      money(input.ads),
    );
    // Backdated sales can invalidate a later sale. Check the whole timeline before committing.
    const deficit = db
      .prepare(
        `SELECT date FROM sales s WHERE qty>coalesce((SELECT sum(a.qty) FROM allocations a WHERE a.sale=s.id),0) ORDER BY date,id LIMIT 1`,
      )
      .get() as { date: string } | undefined;
    if (deficit)
      throw new Invalid(
        "Недостаточно товара для продажи за " +
          deficit.date.split("-").reverse().join("."),
      );
  }).immediate();
}
