import { test, expect } from "vitest";
import { open, report, change } from "./store";
const sale = {
  type: "sale",
  product: "Товар А",
  market: "WB",
  date: "2026-12-08",
  qty: 2,
  price: 2000,
  commission: 0,
  logistics: 0,
  ads: 0,
};
test("FIFO and totals in kopecks", () => {
  const r = report(open(":memory:"));
  expect(
    r.lots.filter((l) => l.sale === 1).map((l) => l.qty * l.price),
  ).toEqual([80000, 100000]);
  expect(r.sales.find((s) => s.id === 1)).toMatchObject({
    cost: 180000,
    expenses: 55000,
    revenue: 300000,
    profit: 65000,
  });
  expect(r.sales.reduce((sum, s) => sum + s.profit, 0)).toBe(161000);
  expect(r.rows.find((x) => x.kind === "total")).toMatchObject({
    profit: 161000,
    revenue: 690000,
    cost: 400000,
    expenses: 129000,
  });
  expect(r.stock.reduce((s, x) => s + x.value, 0)).toBe(280000);
});
test("backdated receipt changes FIFO and permits another sale", () => {
  const db = open(":memory:");
  change(db, { ...sale, type: "receipt", date: "2026-11-30", price: 500 });
  change(db, sale);
  const r = report(db);
  expect(r.lots.find((x) => x.sale === 1)).toMatchObject({
    qty: 2,
    price: 50000,
  });
  expect(r.stock[0]).toMatchObject({ qty: 1, value: 100000 });
});
test("reject shortages including later deficits and roll back", () => {
  const db = open(":memory:");
  for (const date of ["2026-12-08", "2026-12-01", "2026-12-04"])
    expect(() => change(db, { ...sale, date })).toThrow(/Недостаточно/);
  expect(report(db).sales).toHaveLength(3);
});
test("period preserves earlier allocations and excludes later sales", () => {
  const r = report(open(":memory:"), "2026-12-06", "2026-12-06");
  expect(r.rows.find((x) => x.kind === "total")).toMatchObject({
    cost: 100000,
    profit: 20000,
  });
  expect(r.stock.map((x) => x.value)).toEqual([100000, 300000]);
});
