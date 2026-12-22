import { type Receipt } from "../lib/model";
import { rub, date } from "./format";

import { Table } from "./Table";
export function ReceiptsTable({ receipts }: { receipts: Receipt[] }) {
  return (
    <section className="tablebox">
      <Table
        headers={["Дата", "Партия", "Товар", "Кол-во", "Цена закупки", "Сумма"]}
      >
        {receipts.map((receipt) => (
          <tr key={receipt.id}>
            <td>{date(receipt.date)}</td>
            <td>№{receipt.id}</td>
            <td>{receipt.product}</td>
            <td>{receipt.qty}</td>
            <td>{rub(receipt.price)}</td>
            <td>{rub(receipt.price * receipt.qty)}</td>
          </tr>
        ))}
      </Table>
      {!receipts.length && <p>Нет поступлений за период</p>}
    </section>
  );
}
