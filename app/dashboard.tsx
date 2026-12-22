"use client";
import { useState } from "react";
import {
  ChartNoAxesColumn,
  LayoutDashboard,
  ShoppingCart,
  PackageOpen,
  RotateCcw,
  Plus,
  ArrowDownToLine,
} from "lucide-react";
import type { Report } from "../lib/model";
import { Overview } from "../components/Overview";
import { DashboardDialog, type Modal } from "../components/DashboardDialog";
import { PeriodFilter } from "../components/PeriodFilter";
import { SalesTable } from "../components/SalesTable";
import { ReceiptsTable } from "../components/ReceiptsTable";
const tabs = ["Обзор", "Продажи", "Поступления"];
export default function Dashboard({ initial }: { initial: Report }) {
  const [report, setReport] = useState(initial),
    [tab, setTab] = useState(0),
    [modal, setModal] = useState<Modal | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [start, setStart] = useState(""),
    [end, setEnd] = useState("");
  function open(m: Modal | null) {
    setError("");
    setModal(m);
  }
  async function update(a = start, b = end, body?: object) {
    setBusy(true);
    setError("");
    try {
      if (body) {
        const res = await fetch("/api", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error((await res.json()).error);
        setModal(null);
      }
      const res = await fetch("/api?start=" + a + "&end=" + b, {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setReport(data);
      setStart(a);
      setEnd(b);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось обновить отчёт");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <header>
        <div className="wrap flex items-center">
          <strong>
            <ChartNoAxesColumn />
            EXPIM
          </strong>
          <nav>
            {[LayoutDashboard, ShoppingCart, PackageOpen].map((Icon, i) => (
              <button
                key={i}
                className={tab === i ? "active" : ""}
                onClick={() => setTab(i)}
              >
                <Icon />
                {tabs[i]}
              </button>
            ))}
          </nav>
          <button className="quiet ml-auto" onClick={() => open("reset")}>
            <RotateCcw />
            Сбросить данные к исходным
          </button>
        </div>
      </header>
      <main className="wrap">
        <div className="flex gap-3 items-center flex-wrap">
          <h1 className="mr-auto">{tab ? tabs[tab] : "Обзор бизнеса"}</h1>
          <button onClick={() => open("receipt")}>
            <ArrowDownToLine />
            Добавить поступление
          </button>
          <button className="primary" onClick={() => open("sale")}>
            <Plus />
            Добавить продажу
          </button>
        </div>

        <PeriodFilter start={start} end={end} busy={busy} onChange={update} />
        {error && !modal && <p role="alert">{error}</p>}
        {tab === 0 && <Overview report={report} onDetails={open} />}
        {tab === 1 && <SalesTable sales={report.sales} onDetails={open} />}
        {tab === 2 && <ReceiptsTable receipts={report.receipts} />}
      </main>
      <DashboardDialog
        modal={modal}
        error={error}
        busy={busy}
        end={end}
        onClose={() => open(null)}
        onSave={(body) => update(start, end, body)}
        onReset={() => update("", "", { type: "reset" })}
      />
    </>
  );
}
