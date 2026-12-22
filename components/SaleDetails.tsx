import { type SaleDetails as Sale } from "../lib/model";
import { articles, date, rub } from "./format";

export function SaleDetails({ sales }: { sales: Sale[] }) {
  return (
    <>
      {!sales.length && <p>Нет продаж за период</p>}
      {sales.map((s) => (
        <article key={s.id}>
          <b>
            {date(s.date)} · {s.market} · {s.product}
          </b>
          <p>
            {s.qty} шт. × {rub(s.price)} = {rub(s.revenue)}
          </p>
          <b>Себестоимость FIFO · {rub(s.cost)}</b>
          {s.lots.map((l) => (
            <div key={l.lot}>
              Партия №{l.lot} от {date(l.date)}
              <span>
                {l.qty} шт. × {rub(l.price)}
              </span>
            </div>
          ))}
          <b>Расходы МП · {rub(s.expenses)}</b>
          {articles.map((a, i) => (
            <div key={a}>
              {a}
              <span>{rub([s.commission, s.logistics, s.ads][i])}</span>
            </div>
          ))}
          <b>Прибыль · {rub(s.profit)}</b>
        </article>
      ))}
    </>
  );
}
