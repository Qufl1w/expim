import { CalendarDays } from "lucide-react";
type Props = {
  start: string;
  end: string;
  busy: boolean;
  onChange: (start: string, end: string) => void;
};
export function PeriodFilter({ start, end, busy, onChange }: Props) {
  return (
    <div className="filter flex items-center gap-3 flex-wrap">
      <div>
        <CalendarDays />
        <input
          type="date"
          aria-label="С даты"
          disabled={busy}
          value={start}
          max={end || "9999-12-31"}
          onChange={(e) => onChange(e.target.value, end)}
        />{" "}
        —{" "}
        <input
          type="date"
          aria-label="По дату"
          disabled={busy}
          value={end}
          min={start}
          max="9999-12-31"
          onChange={(e) => onChange(start, e.target.value)}
        />
      </div>
      <button
        className="quiet"
        disabled={busy}
        onClick={() => onChange("", "")}
      >
        Сбросить фильтр
      </button>
    </div>
  );
}
