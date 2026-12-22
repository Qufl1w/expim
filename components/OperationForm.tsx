import { products, markets } from "../lib/model";
import { articles } from "./format";
import type { FormEvent } from "react";
type Props = {
  type: "sale" | "receipt";
  end: string;
  busy: boolean;
  onSave: (data: object) => void;
};
export function OperationForm({ type, end, busy, onSave }: Props) {
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.currentTarget));
    const body = Object.fromEntries(
      Object.entries(values).map(([k, v]) => [
        k,
        ["date", "product", "market"].includes(k) ? v : Number(v),
      ]),
    );
    onSave({ ...body, type });
  }
  return (
    <form key={type} onSubmit={submit}>
      <label>
        Дата
        <input
          required
          type="date"
          name="date"
          max="9999-12-31"
          defaultValue={
            end ||
            new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
              .toISOString()
              .slice(0, 10)
          }
        />
      </label>
      <label>
        Товар
        <select name="product">
          {products.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
      </label>
      {type === "sale" && (
        <label>
          Площадка
          <select name="market">
            {markets.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>
      )}
      {[
        "qty",
        "price",
        ...(type === "sale" ? ["commission", "logistics", "ads"] : []),
      ].map((k, i) => (
        <label key={k}>
          {i === 0
            ? "Количество, шт."
            : (i === 1
                ? type === "sale"
                  ? "Цена продажи"
                  : "Цена закупки"
                : articles[i - 2]) + ", ₽"}
          <input
            name={k}
            type="number"
            min={i ? 0 : 1}
            step={i ? "0.01" : 1}
            defaultValue={i > 1 ? 0 : i ? undefined : 1}
            required
          />
        </label>
      ))}
      <button className="primary col-span-2" disabled={busy}>
        Сохранить
      </button>
    </form>
  );
}
