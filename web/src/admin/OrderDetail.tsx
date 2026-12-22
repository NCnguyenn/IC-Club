import { useLayoutEffect, useRef, useState } from "react";
import type { Order } from "../../../shared/orders";
import { currency } from "../components/ShoppingControls";
import { OrderBadge } from "./OrderBadge";
import "./order-detail.css";

type Props = {
  order: Order;
  busy: boolean;
  conflict: boolean;
  error: string;
  back: () => void;
  reload: () => void;
  update: (status: Order["status"]) => void;
};
type Change = Exclude<Order["status"], "PENDING">;

const phoneIcon = <svg viewBox="0 0 24 24" aria-hidden="true">
  <path d="M4 3c1-1 2-1 3 0l3 4q.7 1-.5 2l-1.3 1.2a16 16 0 0 0 5.6 5.6l1.2-1.3q1-1.2 2-.5l4 3c1 1 1 2 0 3l-1 1C16 25-1 8 3 4Z"/>
</svg>;
const cancelIcon = <svg viewBox="0 0 24 24" aria-hidden="true">
  <circle cx="12" cy="12" r="10"/><path d="m9 9 6 6m0-6-6 6"/>
</svg>;
const decisions = {
  CONFIRMED: { title: "Xác nhận đơn", label: "Xác nhận đơn", icon: phoneIcon,
    message: "Bạn đã liên hệ với khách và thống nhất cách nhận hàng?" },
  COMPLETED: { title: "Hoàn thành đơn", label: "Hoàn thành",
    icon: <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m7 12 3 3 7-7"/></svg>,
    message: "Chỉ hoàn thành khi khách đã nhận hàng. Sau đó không thể đổi trạng thái." },
  CANCELLED: { title: "Hủy đơn", label: "Xác nhận hủy", icon: cancelIcon,
    message: "Đơn vẫn được lưu để tra cứu. Bạn không thể hoàn tác sau khi hủy." },
  CONFLICT: { title: "Đơn đã thay đổi.", label: "Tải lại đơn",
    icon: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4a2.3 2.3 0 0 1 4 0l8 14a2 2 0 0 1-2 3H4a2 2 0 0 1-2-3Z M12 9v5m0 3v.2"/></svg>,
    message: "Người khác vừa cập nhật đơn này. Hãy xem lại trước khi tiếp tục." },
};

function OrderDecision({ action, code, busy, close, apply }: {
  action: keyof typeof decisions; code: string; busy: boolean; close: () => void; apply: () => void;
}) {
  const modal = useRef<HTMLDialogElement>(null);
  const keep = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    const node = modal.current!;
    node.showModal();
    keep.current?.focus();
    return () => node.close();
  }, []);
  function dismiss() {
    modal.current?.close();
    close();
  }
  function submit() {
    if (busy || !modal.current?.open) return;
    dismiss();
    apply();
  }
  const { title, label, icon, message } = decisions[action];
  const cancel = action === "CANCELLED";
  const conflict = action === "CONFLICT";
  return <dialog ref={modal} className="order-decision" aria-labelledby="decision-title"
    aria-describedby="decision-message" onCancel={event => { event.preventDefault(); dismiss(); }}>
    <button className="decision-close" aria-label="Đóng" onClick={dismiss}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 5 14 14M19 5 5 19"/></svg>
    </button>
    <div className="decision-icon" data-action={action}>{icon}</div>
    <h2 id="decision-title">{title}{!conflict && " " + code + "?"}</h2>
    <p id="decision-message">{message}</p>
    <div className="decision-buttons">
      {!conflict && <button className="detail-button" ref={keep} onClick={dismiss}>{cancel ? "Giữ đơn" : "Quay lại"}</button>}
      <button className={cancel ? "detail-button decision-cancel" : "detail-button detail-primary"} disabled={busy} onClick={submit}>
        {conflict && <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 11a9 9 0 0 1 16-5l2 2m0-5v5h-5M21 13a9 9 0 0 1-16 5l-2-2m0 5v-5h5"/>
        </svg>}
        {label}
      </button>
    </div>
  </dialog>;
}

function Recipient({ order }: { order: Order }) {
  const [feedback, setFeedback] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(order.phone);
      setFeedback("Đã sao chép số.");
    } catch {
      setFeedback("Hãy chọn số ở trên để sao chép thủ công.");
    }
  }
  return <section className="detail-recipient">
    <h2>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="7" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>
      </svg>Người nhận
    </h2>
    <strong>{order.name}</strong>
    <div className="detail-phone">{order.phone.replace(/^(\d{4})(\d{3})(\d{3})$/, "$1 $2 $3")}</div>
    <div className="detail-contact">
      <a className="detail-button" href={"tel:" + order.phone}>{phoneIcon}Gọi điện</a>
      <button className="detail-button" onClick={copy}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="8" y="8" width="13" height="14" rx="2"/><path d="M15 8V5q0-2-2-2H5Q3 3 3 5v10q0 2 2 2h3"/>
        </svg>Sao chép số
      </button>
    </div>
    <small role="status">{feedback || "Dùng số này để nhắn Zalo."}</small>
    <div className="detail-info">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3 17H2V5h12v12H7m7-8h4l4 5v3h-2m-4 0h-2"/>
        <circle cx="5" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>
      </svg>
      <div><h3>{order.method === "pickup" ? "Nhận tại CLB" : "Giao tận nơi"}</h3>{order.address}</div>
    </div>
    {order.note && <div className="detail-info">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 3H4v18h10l6-6ZM14 21v-6h6M8 8h8m-8 4h5"/></svg>
      <div><h3>Ghi chú</h3>{order.note}</div>
    </div>}
  </section>;
}

function OrderItems({ order }: { order: Order }) {
  return <section className="detail-items">
    <h2 id="detail-items-title">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="m12 2 9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5"/>
      </svg>Sản phẩm
    </h2>
    <div className="detail-invoice">
      <table aria-labelledby="detail-items-title">
        <thead><tr>
          <th scope="col">Tên sản phẩm</th><th scope="col" aria-label="Số lượng">SL</th>
          <th scope="col">Đơn giá</th><th scope="col">Thành tiền</th>
        </tr></thead>
        <tbody>{order.items.map(item => <tr key={item.productId}>
          <th scope="row">{item.name}</th>
          <td>{item.quantity}<span aria-hidden="true"> × </span></td>
          <td>{currency(item.price)}</td>
          <td>{currency(item.quantity * item.price)}</td>
        </tr>)}</tbody>
      </table>
      <div className="detail-total">
        <div>Tổng tiền hàng{order.method === "delivery" && <small>Chưa bao gồm phí giao hàng.</small>}</div>
        <strong>{currency(order.total)}</strong>
      </div>
    </div>
  </section>;
}

export function OrderDetail({ order, busy, conflict, error, back, reload, update }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  const warning = useRef<HTMLParagraphElement>(null);
  const [change, setChange] = useState<Change>();
  const action = conflict ? "CONFLICT" : change;
  const locked = busy || conflict || !!error;
  const pending = order.status === "PENDING";
  const next = pending ? "CONFIRMED" : "COMPLETED";
  const date = new Date(order.createdAt);
  const timeZone = "Asia/Ho_Chi_Minh";
  useLayoutEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, []);
  return <div className="order-detail">
    <div className="detail-heading">
      <button className="detail-back" aria-label="Danh sách đơn hàng" onClick={back} disabled={busy}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12H3m7-7-7 7 7 7"/></svg>Danh sách đơn hàng
      </button>
      <div className="detail-title">
        <h1 tabIndex={-1} ref={heading}>Đơn {order.code}<span aria-hidden="true">.</span></h1>
        <OrderBadge status={order.status}/>
      </div>
      <time dateTime={order.createdAt}>Đặt lúc {date.toLocaleTimeString("vi-VN", {
        hour: "2-digit", minute: "2-digit", hour12: false, timeZone,
      })} <span>·</span> {date.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", timeZone })}</time>
    </div>
    <div className="detail-columns">
      <OrderItems order={order}/>
      <Recipient order={order}/>
    </div>
    {(error || conflict) && <p role="alert" className="detail-warning" ref={warning} tabIndex={-1}>
      {error || "Đơn đã thay đổi. Hãy làm mới để xem lại trước khi tiếp tục."}
    </p>}
    {pending || order.status === "CONFIRMED" ?
      <div className="detail-actions">
        <p>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 11v6m0-10v.1"/></svg>
          {pending ? "Chưa liên hệ được? Giữ đơn ở trạng thái chờ." : "Chỉ hoàn thành khi khách đã nhận hàng."}
        </p>
        <div>
          <button className="detail-button detail-cancel" disabled={locked}
            onClick={() => setChange("CANCELLED")}>{cancelIcon}Hủy đơn</button>
          <button className="detail-button detail-primary" disabled={locked} onClick={() => setChange(next)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 12 6 6 12-12"/></svg>{decisions[next].label}
          </button>
        </div>
      </div> :
      <p className="detail-closed">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="4" y="10" width="16" height="12" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0v3"/>
        </svg>
        <span>
          <strong>{order.status === "COMPLETED" ? "Khách đã nhận hàng." : "Đơn đã hủy."}</strong>{" "}
          {order.status === "COMPLETED" ? "Không thể đổi trạng thái." : "Chỉ xem lại thông tin đơn."}
        </span>
      </p>}
    {action && <OrderDecision key={action} action={action} code={order.code} busy={busy}
      close={() => { setChange(undefined); warning.current?.focus(); }}
      apply={() => action === "CONFLICT" ? reload() : update(action)}/>}
  </div>;
}
