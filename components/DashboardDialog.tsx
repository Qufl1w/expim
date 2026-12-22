import { type SaleDetails as Sale } from "../lib/model";
import { useRef, useEffect } from "react";
import { X } from "lucide-react";
import { SaleDetails } from "./SaleDetails";
import { OperationForm } from "./OperationForm";
export type Modal =
  "sale" | "receipt" | "reset" | { title: string; sales: Sale[] };
const titles = {
  sale: "Новая продажа",
  receipt: "Новое поступление",
  reset: "Сбросить данные к исходным?",
};

type Props = {
  modal: Modal | null;
  busy: boolean;
  error: string;
  end: string;
  onClose: () => void;
  onSave: (body: object) => void;
  onReset: () => void;
};
export function DashboardDialog({
  modal,
  busy,
  error,
  end,
  onClose,
  onSave,
  onReset,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (modal) dialog.current?.showModal();
    else dialog.current?.close();
  }, [modal]);
  return (
    <dialog
      ref={dialog}
      onCancel={() => onClose()}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const { left, right, top, bottom } =
          event.currentTarget.getBoundingClientRect();
        const { clientX, clientY } = event;
        if (
          clientX < left ||
          clientX > right ||
          clientY < top ||
          clientY > bottom
        ) {
          onClose();
        }
      }}
    >
      <div className="flex justify-between items-center">
        <h2>{typeof modal === "string" ? titles[modal] : modal?.title}</h2>
        <button
          className="quiet"
          aria-label="Закрыть"
          onClick={() => onClose()}
        >
          <X />
        </button>
      </div>
      {modal &&
        (typeof modal === "object" ? (
          <SaleDetails sales={modal.sales} />
        ) : modal === "reset" ? (
          <>
            <p>
              Все добавленные операции будут удалены. Останутся только исходные
              данные.
            </p>
            <button className="primary" disabled={busy} onClick={onReset}>
              Сбросить данные
            </button>
          </>
        ) : (
          <OperationForm
            key={modal}
            type={modal}
            end={end}
            busy={busy}
            onSave={onSave}
          />
        ))}
      {modal && error && <p role="alert">{error}</p>}
    </dialog>
  );
}
