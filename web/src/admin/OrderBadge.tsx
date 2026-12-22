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
