import { useLayoutEffect, useRef, useState } from "react";
import type { Order } from "../../../shared/orders";
import type { CartLine } from "../../../shared/shopping";
import { readOrder } from "../auth/client";
import { statusLabels } from "../orders/status";
import { Bag, currency } from "../components/ShoppingControls";

type Props = { order: Order; items: CartLine[]; account: string; onDenied: () => void };

export function OrderSuccess({ order, items, account, onDenied }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  const pending = useRef<AbortController | null>(null);
  const [download, setDownload] = useState<"ready" | "loading" | "failed">("ready");
  const pickup = order.method === "pickup";
  const [status, setStatus] = useState(order.status);
  const date = new Date(order.createdAt);
  const timeZone = "Asia/Ho_Chi_Minh";
  useLayoutEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    return () => pending.current?.abort();
  }, []);

  async function save() {
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setDownload("loading");
    try {
      const stored = await readOrder(account, order.code, controller.signal);
      if (controller.signal.aborted) return;
      if (!stored) return onDenied();
      setStatus(stored.status);
      const { createReceipt } = await import("../orders/receipt");
      if (controller.signal.aborted) return;
      const file = await createReceipt(stored, controller.signal);
      if (controller.signal.aborted) return;
      const link = document.createElement("a");
      const url = URL.createObjectURL(file);
      link.href = url;
      link.download = stored.code + ".pdf";
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 30000);
      setDownload("ready");
    } catch {
      setDownload("failed");
    } finally {
      if (controller.signal.aborted) setDownload("ready");
      pending.current = null;
    }
  }

  return <section className="shop order-complete">
    <div className="order-receipt">
      <svg className="order-check" viewBox="0 0 420 60" aria-hidden="true">
        <path d="M9 42h155l14-14h183M173 54h20l12-12h42" />
        <circle cx="5" cy="42" r="4"/><circle cx="251" cy="42" r="4"/><circle cx="390" cy="30" r="28"/>
        <path stroke="currentColor" strokeWidth="4" d="m379 30 7 7 15-15"/>
      </svg>
      <h1 tabIndex={-1} ref={heading}>Đã nhận đơn thử<span aria-hidden="true">.</span></h1>
      <div className="order-meta">
        <strong><small>Mã đơn</small> {order.code}</strong>
        <span aria-live="polite">{status === "PENDING" && <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>}{statusLabels[status]}</span>
        <time dateTime={order.createdAt}>{date.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", timeZone })} · {date.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone })}</time>
      </div>
      {status === "PENDING" && <p>CLB sẽ liên hệ để xác nhận {pickup ? "giờ nhận" : "đơn và phí giao hàng"}.</p>}
      {download === "failed" && <div role="alert"><strong>Chưa tải được PDF.</strong> Đơn đã được lưu. Bạn không cần đặt lại.</div>}
      <button className="buy-btn solid" disabled={download === "loading"} onClick={save}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v14m-6-6 6 6 6-6M3 16v5h18v-5"/></svg>
        {download === "loading" ? "Đang tạo phiếu…" : download === "failed" ? "Thử tải lại PDF" : "Tải phiếu PDF"}
      </button>
    </div>
    <aside className="receive-summary">
      <h2>Chi tiết đơn hàng<span aria-hidden="true">.</span></h2>
      {order.items.map(item => {
        const image = items.find(line => line.id === item.productId)?.image;
        return <div className="receive-item" key={item.productId}>
          {image ? <img src={image} alt="" /> : <Bag />}
          <div><h3>{item.name}</h3>{item.quantity} × {currency(item.price)}</div>
          <strong>{currency(item.quantity * item.price)}</strong>
        </div>;
      })}
      <div className="buy-row">Tổng tiền hàng <strong>{currency(order.total)}</strong></div>
      {!pickup && <p>Chưa bao gồm phí giao hàng.</p>}
      <section><h3>{pickup ? "Nhận tại CLB" : "Giao tận nơi"}</h3>
        <div>{order.name} · {order.phone}</div><div>{order.address}</div></section>
      {order.note && <section><h3>Ghi chú</h3><div>{order.note}</div></section>}
    </aside>
    <div className="order-end">
      <a className="cart-back" href="/cua-hang"><span aria-hidden="true">←</span> Về cửa hàng</a>
      <small>Bản dùng thử · Không giao hàng thật</small>
    </div>
  </section>;
}
