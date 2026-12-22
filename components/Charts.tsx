import { type Report, type Summary } from "../lib/model";
import { num, date, rub, articles } from "./format";
const colors = ["var(--accent)", "#ffcb79", "#99938d"];
export function SalesChart({ days }: { days: Report["rows"] }) {
  const peak = Math.max(
    100,
    ...days.flatMap((d) => [d.revenue, Math.abs(d.profit)]),
  );
  const unit = 10 ** Math.floor(Math.log10(peak / 4));
  const tick = Math.ceil(peak / 4 / unit) * unit;
  const negative = days.some((d) => d.profit < 0)
    ? Math.ceil(Math.max(...days.map((d) => -d.profit)) / tick)
    : 0;
  const pct = (n: number) => (100 * n) / (4 + negative) + "%";
  return (
    <section>
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2>Динамика продаж</h2>
        <div className="legend">
          <i />
          Выручка
          <i />
          Прибыль
        </div>
      </div>
      {!days.length ? (
        <p>Нет продаж за период</p>
      ) : (
        <div className="plot">
          <div style={{ minWidth: days.length * 68 }}>
            {Array.from({ length: 5 + negative }, (_, i) => (
              <div key={i} style={{ bottom: pct(i) }} className="gridline">
                <span>{num(((i - negative) * tick) / 100)}</span>
              </div>
            ))}
            {days.map((d) => (
              <div key={d.name} className="groupbar" tabIndex={0}>
                {[d.revenue, d.profit].map((n, i) => (
                  <div
                    key={i}
                    style={{
                      height: pct(Math.abs(n) / tick),
                      bottom: pct(negative + Math.min(0, n) / tick),
                      background: i === 0 ? "var(--accent)" : "var(--profit)",
                    }}
                  />
                ))}
                <small>{date(d.name).slice(0, 5)}</small>
                <aside>
                  {date(d.name)}
                  <br />
                  Выручка {rub(d.revenue)}
                  <br />
                  Прибыль {rub(d.profit)}
                </aside>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
export function ExpenseChart({ total: t }: { total: Summary }) {
  const amounts = [t.commission, t.logistics, t.ads],
    share = (n: number) => (t.expenses ? (100 * n) / t.expenses : 0);
  return (
    <section>
      <h2>Структура расходов</h2>
      <div className="breakdown">
        <div
          className="ring"
          style={{
            background: t.expenses
              ? `conic-gradient(${colors[0]} ${share(t.commission)}%,${colors[1]} 0 ${100 - share(t.ads)}%,${colors[2]} 0)`
              : "var(--line)",
          }}
        >
          <div>
            <small>Всего</small>
            <b>{rub(t.expenses)}</b>
          </div>
        </div>
        <div className="grow">
          {articles.map((a, i) => (
            <div className="article" key={a}>
              <i style={{ background: colors[i] }} />
              {a}
              <b>{rub(amounts[i])}</b>
              <small>{num(Math.round(share(amounts[i])))}%</small>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
