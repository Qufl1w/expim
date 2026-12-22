import { type SaleDetails } from "../lib/model";
import { rub, date } from "./format";

import { ChevronRight } from "lucide-react";
import { Table, badge, detailRow, type ShowDetails } from "./Table";
export function SalesTable({
  sales,
  onDetails,
}: {
  sales: SaleDetails[];
  onDetails: ShowDetails;
}) {
  return (
    <section className="tablebox">
      <Table
        headers={[
          "Дата",
          "Площадка",
          "Товар",
          "Кол-во",
          "Цена",
          "Выручка",
          "FIFO",
          "Расходы",
          "Прибыль",
          "",
        ]}
      >
        {sales.map((s) => (
          <tr key={s.id} {...detailRow(onDetails, "Продажа №" + s.id, [s])}>
            <td>{date(s.date)}</td>
            <td>{badge(s.market)}</td>
            <td>{s.product}</td>
            <td>{s.qty}</td>
            <td>{rub(s.price)}</td>
            <td>{rub(s.revenue)}</td>
            <td>{rub(s.cost)}</td>
            <td>{rub(s.expenses)}</td>
            <td>{rub(s.profit)}</td>
            <td>
              <ChevronRight />
            </td>
          </tr>
        ))}
      </Table>
      {!sales.length && <p>Нет продаж за период</p>}
    </section>
  );
}
