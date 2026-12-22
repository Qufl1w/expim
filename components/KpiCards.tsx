import { type Summary, type Report } from "../lib/model";
import { rub, num, percent } from "./format";
import { Wallet, Layers, ReceiptText, TrendingUp, Boxes } from "lucide-react";
export function KpiCards({
  total,
  stock,
}: {
  total: Summary;
  stock: Report["stock"];
}) {
  const value = stock.reduce((sum, x) => sum + x.value, 0);
  const qty = stock.reduce((sum, x) => sum + x.qty, 0);
  const cards = [
    {
      label: "Выручка",
      Icon: Wallet,
      amount: total.revenue,
      hint: total.units + " шт. продано",
    },
    {
      label: "Себестоимость",
      Icon: Layers,
      amount: total.cost,
      hint: "Метод FIFO",
    },
    {
      label: "Расходы МП",
      Icon: ReceiptText,
      amount: total.expenses,
      hint: total.revenue
        ? num((100 * total.expenses) / total.revenue) + "% от выручки"
        : "—",
    },
    {
      label: "Чистая прибыль",
      Icon: TrendingUp,
      amount: total.profit,
      hint: "Маржа " + percent(total.margin),
      style: total.profit >= 0 ? "green" : "loss",
    },
    {
      label: "Остатки на складе",
      Icon: Boxes,
      amount: value,
      hint: qty + " шт. в наличии",
    },
  ];
  return (
    <div className="cards">
      {cards.map(({ label, Icon, amount, hint, style }) => (
        <section key={label}>
          <div>
            <Icon />
            {label}
          </div>
          <b className={style}>{rub(amount)}</b>
          <small>{hint}</small>
        </section>
      ))}
    </div>
  );
}
