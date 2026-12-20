import type { OrderStatus } from "../../../shared/orders";
import { statusLabels } from "../orders/status";

export function OrderBadge({ status }: { status: OrderStatus }) {
  return <span className={"order-badge " + status.toLowerCase()}>
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {status !== "CONFIRMED" && <circle cx="12" cy="12" r="10" />}
      <path d={status === "PENDING" ? "M12 5v7l5 3" : status === "CANCELLED" ? "M8 8l8 8m0-8-8 8"
        : status === "CONFIRMED" ? "m3 12 6 6L21 5" : "m7 12 3 3 7-7"} />
    </svg>
    {statusLabels[status]}
  </span>;
}

export function RefreshOrders({ busy, reload }: { busy: boolean; reload: () => void }) {
  return <button type="button" className="order-refresh" disabled={busy} onClick={reload}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 8a10 10 0 0 0-19 1m-1 7a10 10 0 0 0 19-1M22 2v6h-6M2 22v-6h6" /></svg>
    Làm mới
  </button>;
}
