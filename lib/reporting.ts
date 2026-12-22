import { type DB, query } from "./db";
import { Invalid, date } from "./validation";
import type { Sale, Receipt, Lot, Summary, Report } from "./model";

function saleDetails(sales: Sale[], lots: Lot[]) {
  const bySale = new Map<number, Lot[]>();
  for (const lot of lots) {
    const group = bySale.get(lot.sale) ?? [];
    group.push(lot);
    bySale.set(lot.sale, group);
  }
  return sales.map((sale) => {
    const batches = bySale.get(sale.id) ?? [];
    const cost = batches.reduce(
      (sum, batch) => sum + batch.qty * batch.price,
      0,
    );
    const expenses = sale.commission + sale.logistics + sale.ads;
    const revenue = sale.qty * sale.price;
    return {
      ...sale,
      lots: batches,
      cost,
      expenses,
      revenue,
      profit: revenue - cost - expenses,
    };
  });
}
export function report(
  db: DB,
  start = "0001-01-01",
  end = "9999-12-31",
): Report {
  if (date(start) > date(end)) throw new Invalid("Проверьте период");
  return db.transaction(() => {
    const rows = db.prepare(query).all({ start, end }) as Summary[];
    const stock = db
      .prepare(
        `WITH used AS (SELECT lot,sum(a.qty) qty FROM allocations a JOIN sales s ON a.sale=s.id WHERE s.date<=@end GROUP BY lot)
 SELECT product,sum(r.qty-coalesce(u.qty,0)) qty,sum((r.qty-coalesce(u.qty,0))*price) value
 FROM receipts r LEFT JOIN used u ON r.id=u.lot WHERE date<=@end GROUP BY product`,
      )
      .all({ end }) as { product: string; qty: number; value: number }[];
    const receipts = db
      .prepare(
        "SELECT * FROM receipts WHERE date BETWEEN ? AND ? ORDER BY date DESC,id DESC",
      )
      .all(start, end) as Receipt[];
    const sales = db
      .prepare(
        "SELECT * FROM sales WHERE date BETWEEN ? AND ? ORDER BY date DESC,id DESC",
      )
      .all(start, end) as Sale[];
    const lots = db
      .prepare(
        "SELECT a.* FROM allocations a JOIN sales s ON s.id=a.sale WHERE s.date BETWEEN ? AND ? ORDER BY a.date,lot",
      )
      .all(start, end) as Lot[];
    return { rows, stock, receipts, sales: saleDetails(sales, lots), lots };
  })();
}
