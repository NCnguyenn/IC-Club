import { useLayoutEffect, useRef, useState } from "react";
import type { CartLine } from "../../../shared/shopping";
import type { Order, OrderIssue, OrderRequest } from "../../../shared/orders";
import { placeOrder } from "../auth/client";
import { OrderDialog } from "../orders/OrderDialog";
import { OrderSuccess } from "./OrderSuccess";
import { Bag, currency, subtotal } from "../components/ShoppingControls";
import "./orders.css";

type CheckoutProps = {
  items: CartLine[];
  direct: boolean;
  cartCount?: number;
  fullName: string;
  pickupAddress?: string;
  account: string;
  onDenied: () => void;
  cancel: () => void;
  back: () => void;
};
type Submission =
  | { state: "sending" }
  | { state: "unknown"; body: OrderRequest; dismissed?: boolean }
  | { state: "blocked"; body: OrderRequest; issue: OrderIssue }
  | { state: "review"; message: string }
  | { state: "invalid"; message: string }
  | { state: "saved"; order: Order };
const isPlaceholder = (name: string) =>
  name.normalize("NFC").trim().replace(/\s+/g, " ").toLowerCase() === "khách hàng";

const pin = <svg viewBox="0 0 24 24" aria-hidden="true">
  <path d="M12 22C8 16 4 12 4 9a8 8 0 0 1 16 0c0 3-4 7-8 13Z"/><circle cx="12" cy="9" r="3"/>
</svg>;

export function Checkout({ items, direct, cartCount, fullName, pickupAddress, back, cancel, account, onDenied }: CheckoutProps) {
  const [pickup, setPickup] = useState(false);
  const [reviewed, setReviewed] = useState(false);
  const [name, setName] = useState(isPlaceholder(fullName) ? "" : fullName);
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const [submission, setSubmission] = useState<Submission>();
  const pending = useRef<AbortController | null>(null);
  const busy = submission?.state === "sending";
  const uncertain = submission?.state === "unknown";
  const digits = phone.trim().replace(/[\s.()-]/g, "");
  const errors = {
    name: (!name.trim() || isPlaceholder(name)) && "Nhập họ tên người nhận.",
    phone: !/^\+?\d{9,15}$/.test(digits) && "Nhập từ 9 đến 15 chữ số.",
    address: !pickup && !address.trim() && "Nhập địa chỉ giao hàng.",
    confirm: !confirmed && "Vui lòng xác nhận họ tên.",
  };
  const valid = !Object.values(errors).some(Boolean) && (!pickup || !!pickupAddress);
  const [site, location] = (pickupAddress ?? "").replace(/\)$/, "").split(" (");
  useLayoutEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    return () => pending.current?.abort();
  }, []);

  async function send(body: OrderRequest) {
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setSubmission({ state: "sending" });
    try {
      const result = await placeOrder(account, body, controller.signal);
      controller.signal.throwIfAborted();
      if (!result) return onDenied();
      if ("order" in result) setSubmission({ state: "saved", order: result.order });
      else if (result.reason) setSubmission({ state: "blocked", body, issue: result });
      else setSubmission({ state: "invalid", message: result.error });
    } catch {
      // Một lần gửi bị ngắt có thể đã ghi đơn. Chỉ cho phép thử lại đúng nội dung và mã cũ.
      setSubmission({ state: "unknown", body });
    } finally {
      pending.current = null;
    }
  }
  function validation(key: keyof typeof errors) {
    return reviewed && errors[key] ? { "aria-invalid": true, "aria-describedby": key + "-error" } : {};
  }
  function hint(key: keyof typeof errors) {
    return reviewed && errors[key] && <span id={key + "-error"} className="receive-error">{errors[key]}</span>;
  }

  if (submission?.state === "saved") return <OrderSuccess order={submission.order}
    items={items} account={account} onDenied={onDenied} />;
  return <section className="shop receive">
    <button className="cart-back" disabled={busy || uncertain} onClick={back}>
      <span aria-hidden="true">←</span> {direct ? "Quay lại sản phẩm" : "Quay lại giỏ hàng"}
    </button>
    <div className="shop-heading">
      <h1 ref={heading} tabIndex={-1}>Thông tin nhận hàng<span aria-hidden="true">.</span></h1>
      <i className="studio-trace" />
    </div>
    <form ref={form} noValidate autoComplete="off" method="post"
      onChange={() => { if (submission?.state === "invalid") setSubmission(undefined); }}
      onSubmit={event => {
      event.preventDefault();
      if (submission && submission.state !== "invalid") return;
      setReviewed(true);
      if (!valid) {
        requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
        return;
      }
      void send({
        requestId: crypto.randomUUID(), source: direct ? "direct" : "cart",
        name: name.trim(), confirmed: true, phone: digits, method: pickup ? "pickup" : "delivery",
        address: pickup ? pickupAddress! : address.trim(), note: String(new FormData(event.currentTarget).get("note") ?? "").trim(),
        items: items.map(item => ({ productId: item.id, price: item.price!, priceVersion: item.priceVersion,
          quantity: item.quantity })),
      });
    }}>
      <div className="receive-fields" inert={busy || uncertain}>
        <div className="buy-pair">
          <div>
            <label htmlFor="recipient">Họ tên người nhận <b>*</b></label>
            <input id="recipient" required value={name} maxLength={120} {...validation("name")}
              onChange={event => { setName(event.target.value); setConfirmed(false); }} />
            {hint("name")}
          </div>
          <div>
            <label htmlFor="recipient-phone">Số điện thoại <b>*</b></label>
            <input type="tel" id="recipient-phone" value={phone} placeholder="9–15 chữ số" required
              maxLength={32} {...validation("phone")} onChange={event => setPhone(event.target.value)} />
            {hint("phone")}
          </div>
        </div>
        <fieldset>
          <legend>Cách nhận hàng</legend>
          <div className="buy-pair">
            <label>
              <input type="radio" name="method" value="ship" checked={!pickup} onChange={() => setPickup(false)} />
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 17H1V5h13v12H8m6-9h5l4 5v4h-2m-7 0h2"/>
                <circle cx="5.5" cy="17.5" r="2.5"/><circle cx="18.5" cy="17.5" r="2.5"/>
              </svg>
              Giao tận nơi
            </label>
            <label>
              <input type="radio" name="method" value="pickup" checked={pickup} onChange={() => setPickup(true)} />
              {pin} Nhận tại CLB
            </label>
          </div>
        </fieldset>
        {pickup ? <div className="receive-site">{pin}
          {pickupAddress ? <div><strong>{site}</strong>{location}</div>
            : <p role="alert">Chưa tải được địa điểm nhận tại CLB. Vui lòng tải lại trang.</p>}
        </div> : <div>
          <label htmlFor="recipient-address">Địa chỉ giao hàng <b>*</b></label>
          <input id="recipient-address" value={address} required maxLength={300} {...validation("address")}
            placeholder="Số nhà, đường, phường, tỉnh hoặc thành phố" onChange={event => setAddress(event.target.value)} />
          {hint("address")}
        </div>}
        <div>
          <label htmlFor="recipient-note">Ghi chú <span>(không bắt buộc)</span></label>
          <textarea id="recipient-note" name="note" rows={3} maxLength={1000} />
        </div>
        <div>
          <label className="receive-confirm">
            <input type="checkbox" checked={confirmed} required {...validation("confirm")}
              onChange={event => setConfirmed(event.target.checked)} />
            Tôi xác nhận họ tên người nhận là chính xác.
          </label>
          {hint("confirm")}
        </div>
      </div>
      <aside className="receive-summary">
        <div className="buy-row">
          <h2>{direct ? "Mua ngay" : "Sản phẩm trong giỏ"}<span aria-hidden="true">.</span></h2>
          {!direct && <button type="button" disabled={busy || uncertain} onClick={back}>Sửa giỏ</button>}
        </div>
        {items.map(item => <div className="receive-item" key={item.id}>
          {item.image ? <img src={item.image} alt="" /> : <Bag />}
          <div><h3>{item.name}</h3>{item.quantity} × {currency(item.price!)}</div>
          <strong>{currency(item.price! * item.quantity)}</strong>
        </div>)}
        <div className="buy-row">Tạm tính <strong>{currency(subtotal(items))}</strong></div>
        {!pickup && <p><span aria-hidden="true">ⓘ</span> Phí giao hàng chưa tính vào tổng.</p>}
        {direct && !!cartCount && <p><Bag />{cartCount} sản phẩm trong giỏ vẫn được giữ nguyên.</p>}
        <p className="order-contact">CLB sẽ liên hệ để xác nhận {pickup ? "giờ nhận" : "đơn và phí giao hàng"}.</p>
        {submission?.state === "invalid" && <p role="alert">{submission.message}</p>}
        {submission?.state === "review" ? <>
          <p role="alert">{submission.message}</p>
          <button className="buy-btn solid" type="button" onClick={back}>
            {direct ? "Kiểm tra lại sản phẩm" : "Kiểm tra lại giỏ"}
          </button>
        </> : uncertain ? submission.dismissed && <>
          <p role="alert">Chưa rõ đơn đã được lưu chưa. Kiểm tra lại trước khi tiếp tục.</p>
          <button className="buy-btn solid" type="button" onClick={() => send(submission.body)}>Kiểm tra lại đơn</button>
        </> : <button className="buy-btn solid" type="submit" disabled={busy}>
          {busy ? "Đang gửi đơn…" : "Đặt hàng thử"} <span aria-hidden="true">→</span>
        </button>}
        <small>Bản dùng thử · Không giao hàng thật</small>
      </aside>
    </form>
    {(submission?.state === "blocked" || (uncertain && !submission.dismissed)) &&
      <OrderDialog body={submission.body} issue={submission.state === "blocked" ? submission.issue : undefined}
        items={items} send={send} back={back} cancel={cancel}
        close={() => {
          if (uncertain) setSubmission({ ...submission, dismissed: true });
          else if (submission.issue.reason === "unavailable" || submission.issue.reason === "cart") {
            setSubmission({ state: "review", message: submission.issue.error });
          } else setSubmission(undefined);
          requestAnimationFrame(() => form.current?.querySelector<HTMLButtonElement>(".buy-btn")?.focus());
        }} />}
  </section>;
}
