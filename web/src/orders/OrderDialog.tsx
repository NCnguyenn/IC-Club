import { useLayoutEffect, useRef } from "react";
import type { OrderIssue, OrderRequest } from "../../../shared/orders";
import type { CartLine } from "../../../shared/shopping";
import { Bag, currency } from "../components/ShoppingControls";

type Props = {
  body: OrderRequest;
  issue?: OrderIssue;
  items: CartLine[];
  send: (body: OrderRequest) => void;
  close: () => void;
  back: () => void;
  cancel: () => void;
};

export function OrderDialog({ body, issue, items, send, close, back, cancel }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  const changes = new Map(issue?.changes?.map(row => [row.productId, row]));
  const price = issue?.reason === "price" && changes.size > 0 &&
    [...changes.values()].every(row => row.price !== null && row.priceVersion !== null);
  const mixed = changes.size > 1 && issue?.reason === "unavailable";
  const quote = issue?.reason === "unavailable" && issue.changes?.every(row => row.priceVersion !== null);
  const updated = body.items.map(item => {
    const change = changes.get(item.productId);
    return { ...item, price: change?.price ?? item.price, priceVersion: change?.priceVersion ?? item.priceVersion };
  });
  const title = !issue ? "Mất kết nối" : price ? "Giá đã thay đổi"
    : mixed ? "Kiểm tra lại sản phẩm"
    : issue.reason === "unavailable" ? (quote ? "Sản phẩm cần báo giá" : "Sản phẩm tạm ngừng bán")
    : issue.reason === "cart" ? "Giỏ hàng đã thay đổi" : "Cần kiểm tra lại đơn";
  function dismiss() {
    dialog.current?.close();
    close();
  }
  return <dialog ref={dialog} className="shop-dialog order-dialog" aria-labelledby="order-title"
    onCancel={event => { event.preventDefault(); dismiss(); }}>
    <div className="buy-row">
      <span className="order-warning">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4a2.3 2.3 0 0 1 4 0l8 14a2 2 0 0 1-2 3H4a2 2 0 0 1-2-3Z M12 9v5m0 3v.2" /></svg>
        {issue ? "Chưa tạo đơn" : "Chưa rõ kết quả"}
      </span>
      <button aria-label="Đóng" className="order-close" onClick={dismiss}>×</button>
    </div>
    <h2 id="order-title">{title}<span aria-hidden="true">.</span></h2>
    {!issue ? <>
      <p>Chưa rõ đơn đã được lưu chưa. Thử lại để kiểm tra đúng lần đặt này.</p>
      <p>Thông tin nhận hàng vẫn được giữ.</p>
      <button className="buy-btn solid" onClick={() => send(body)}>Kiểm tra lại đơn</button>
    </> : <>
      {price && <p>Kiểm tra giá mới trước khi đặt hàng.</p>}
      {body.items.map((line, i) => {
        const change = changes.get(line.productId);
        if (!change) return null;
        const item = items[i];
        const delta = updated[i].price - line.price;
        return <div className="order-change" key={line.productId}>
          <div className="receive-item">
            {item.image ? <img src={item.image} alt="" /> : <Bag />}
            <div><h3>{item.name}</h3>Số lượng {line.quantity}</div>
          </div>
          {change.price === null ? <b>{change.priceVersion === null ? "Tạm ngừng bán" : "Cần báo giá"}</b>
          : <div className="order-prices">
            <div>Giá đã xem<strong>{currency(line.price)}</strong></div>
            <span aria-hidden="true">→</span>
            <div>Giá hiện tại<strong>{currency(updated[i].price)}</strong></div>
            <b>{delta ? (delta > 0 ? "Tăng " : "Giảm ") + currency(Math.abs(delta)) : "Đã cập nhật giá"}</b>
          </div>}
        </div>;
      })}
      {price ? <>
        <div className="buy-row order-total">Tổng mới
          <strong>{currency(updated.reduce((total, line) => total + line.quantity * line.price, 0))}</strong>
        </div>
        {body.method === "delivery" && <small>Chưa bao gồm phí giao hàng.</small>}
        <button className="buy-btn solid" onClick={() => send({ ...body, items: updated, requestId: crypto.randomUUID() })}>
          Đồng ý giá mới và đặt hàng thử
        </button>
      </> : <p>{issue.reason === "unavailable" ? body.source === "cart" ?
        "Hãy bỏ sản phẩm không thể đặt khỏi giỏ trước khi tiếp tục." : "Vui lòng chọn sản phẩm khác." : issue.error}</p>}
      <div className="order-actions">
        <button className={price ? "" : "buy-btn solid"} onClick={back}>
          {body.source === "direct" ? "Quay lại sản phẩm" : price ? "Sửa giỏ" : "Quay lại giỏ hàng"}
        </button>
        <button onClick={cancel}>Bỏ đặt</button>
      </div>
    </>}
  </dialog>;
}
