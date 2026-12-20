import { useLayoutEffect, useRef, useState } from "react";
import type { CartLine } from "../../../shared/shopping";
import { Bag, currency, subtotal } from "../components/ShoppingControls";

type CheckoutProps = {
  items: CartLine[];
  direct: boolean;
  cartCount?: number;
  fullName: string;
  pickupAddress?: string;
  back: () => void;
};
const isPlaceholder = (name: string) =>
  name.normalize("NFC").trim().replace(/\s+/g, " ").toLowerCase() === "khách hàng";

const pin = <svg viewBox="0 0 24 24" aria-hidden="true">
  <path d="M12 22C8 16 4 12 4 9a8 8 0 0 1 16 0c0 3-4 7-8 13Z"/><circle cx="12" cy="9" r="3"/>
</svg>;

export function Checkout({ items, direct, cartCount, fullName, pickupAddress, back }: CheckoutProps) {
  const [pickup, setPickup] = useState(false);
  const [reviewed, setReviewed] = useState(false);
  const [name, setName] = useState(isPlaceholder(fullName) ? "" : fullName);
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const form = useRef<HTMLFormElement>(null);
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
  }, []);
  function validation(key: keyof typeof errors) {
    return reviewed && errors[key] ? { "aria-invalid": true, "aria-describedby": key + "-error" } : {};
  }
  function hint(key: keyof typeof errors) {
    return reviewed && errors[key] && <span id={key + "-error"} className="receive-error">{errors[key]}</span>;
  }

  return <section className="shop receive">
    <button className="cart-back" onClick={back}>
      <span aria-hidden="true">←</span> {direct ? "Quay lại sản phẩm" : "Quay lại giỏ hàng"}
    </button>
    <div className="shop-heading">
      <h1 ref={heading} tabIndex={-1}>Thông tin nhận hàng<span aria-hidden="true">.</span></h1>
      <i className="studio-trace" />
    </div>
    <form ref={form} noValidate autoComplete="off" method="post" onSubmit={event => {
      event.preventDefault();
      setReviewed(true);
      requestAnimationFrame(() => {
        form.current?.querySelector<HTMLElement>(valid ? '[role="status"]' : '[aria-invalid="true"]')?.focus();
      });
    }}>
      <div className="receive-fields">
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
          <textarea id="recipient-note" rows={3} maxLength={1000} />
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
          {!direct && <button type="button" onClick={back}>Sửa giỏ</button>}
        </div>
        {items.map(item => <div className="receive-item" key={item.id}>
          {item.image ? <img src={item.image} alt="" /> : <Bag />}
          <div><h3>{item.name}</h3>{item.quantity} × {currency(item.price!)}</div>
          <strong>{currency(item.price! * item.quantity)}</strong>
        </div>)}
        <div className="buy-row">Tạm tính <strong>{currency(subtotal(items))}</strong></div>
        {!pickup && <p><span aria-hidden="true">ⓘ</span> Phí giao hàng chưa tính vào tổng. CLB sẽ xác nhận sau.</p>}
        {direct && !!cartCount && <p><Bag />{cartCount} sản phẩm trong giỏ vẫn được giữ nguyên.</p>}
        <button className="buy-btn solid" type="submit">Kiểm tra thông tin <span aria-hidden="true">→</span></button>
        {reviewed && valid && <p tabIndex={-1} role="status">Thông tin nhận hàng hợp lệ.</p>}
        <small>Bản dùng thử · Chưa tạo đơn hàng</small>
      </aside>
    </form>
  </section>;
}
