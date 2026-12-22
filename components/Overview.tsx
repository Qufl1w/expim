import { type Report, type Summary, products, markets } from "../lib/model";
import { rub, articles, percent } from "./format";

import { Box, ChevronRight } from "lucide-react";
import { Table, badge, detailRow, type ShowDetails } from "./Table";
import { SalesChart, ExpenseChart } from "./Charts";
import { KpiCards } from "./KpiCards";
type Props = { report: Report; onDetails: ShowDetails };
function summary(report: Report, kind: string, name = "all"): Summary {
  return (
    report.rows.find((x) => x.kind === kind && x.name === name) ?? {
      kind,
      name,
      units: 0,
      revenue: 0,
      cost: 0,
      profit: 0,
      expenses: 0,
      commission: 0,
      logistics: 0,
      ads: 0,
      margin: null,
    }
  );
}
export function Overview({ report, onDetails }: Props) {
  const total = summary(report, "total");
  return (
    <>
      <KpiCards total={total} stock={report.stock} />
      <div className="charts">
        <SalesChart days={report.rows.filter((row) => row.kind === "day")} />
        <ExpenseChart total={total} />
      </div>
      <SummaryTable report={report} onDetails={onDetails} kind="product" />
      <SummaryTable report={report} onDetails={onDetails} kind="market" />
    </>
  );
}
function SummaryTable({
  report,
  onDetails,
  kind,
}: Props & { kind: "market" | "product" }) {
  const isMarket = kind === "market";
  return (
    <section className="tablebox" key={kind}>
      <h2>{isMarket ? "По маркетплейсам" : "По товарам"}</h2>
      <Table
        headers={[
          isMarket ? "Площадка" : "Товар",
          "Выручка",
          "Себестоимость",
          ...(isMarket ? articles : ["Расходы МП"]),
          "Прибыль",
          "Маржа",
          ...(isMarket ? [] : ["Остаток, шт.", "Остаток, ₽"]),
          "",
        ]}
      >
        {(isMarket ? markets : products).map((name) => {
          const metrics = summary(report, kind, name),
            stock = report.stock.find((y) => y.product === name);
          return (
            <tr
              key={name}
              {...detailRow(
                onDetails,
                name,
                report.sales.filter((sale) => sale[kind] === name),
              )}
            >
              <td>
                {isMarket ? (
                  badge(name)
                ) : (
                  <>
                    <Box />
                    {name}
                  </>
                )}
              </td>
              <td>{rub(metrics.revenue)}</td>
              <td>{rub(metrics.cost)}</td>
              {isMarket ? (
                <>
                  <td>{rub(metrics.commission)}</td>
                  <td>{rub(metrics.logistics)}</td>
                  <td>{rub(metrics.ads)}</td>
                </>
              ) : (
                <td>{rub(metrics.expenses)}</td>
              )}
              <td className={metrics.profit >= 0 ? "green" : "loss"}>
                {rub(metrics.profit)}
              </td>
              <td>{percent(metrics.margin)}</td>
              {!isMarket && (
                <>
                  <td>{stock?.qty || 0}</td>
                  <td>{rub(stock?.value || 0)}</td>
                </>
              )}
              <td>
                <ChevronRight />
              </td>
            </tr>
          );
        })}
      </Table>
    </section>
  );
}
