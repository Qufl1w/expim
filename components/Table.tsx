import type { ReactNode } from "react";
import { type SaleDetails } from "../lib/model";
export function badge(n: string) {
  return <span className={"badge " + n}>{n}</span>;
}
export function Table({
  headers,
  children,
}: {
  headers: string[];
  children: ReactNode;
}) {
  return (
    <div className="overflow-auto">
      <table>
        <thead>
          <tr>
            {headers.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export type ShowDetails = (details: {
  title: string;
  sales: SaleDetails[];
}) => void;
export function detailRow(
  open: ShowDetails,
  title: string,
  sales: SaleDetails[],
) {
  const onClick = () => open({ title, sales });
  return {
    tabIndex: 0,
    onClick,
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "Enter") onClick();
    },
  };
}
