import { useLayoutEffect, useRef } from "react";
import type { CartLine } from "../../../shared/shopping";
import type { useShopping } from "./useShopping";
import { Bag, currency, EmptyShopping, Quantity, subtotal } from "./ShoppingControls";

export function CartDrawer({ shopping, close, checkout }: {
  shopping: ReturnType<typeof useShopping>;
  close: () => void;
  checkout: (items: CartLine[]) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { cart, count, updateCart } = shopping;
  const items = cart.values;
  const unavailable = items?.some(item => !item.available || item.price === null);
  useLayoutEffect(() => {
    const drawer = dialog.current!;
    drawer.showModal();
    return () => drawer.close();
  }, []);
  return <dialog ref={dialog} aria-label="Giỏ hàng" className="shop-dialog cart-drawer"
    onCancel={event => { event.preventDefault(); close(); }}
    onClick={event => {
      if (event.target !== event.currentTarget) return;
      const panel = event.currentTarget.getBoundingClientRect();
      if (event.clientX < panel.left || event.clientY < panel.top) close();
    }}>
    <header className="shop-heading">
      <div className="buy-row">
        <h2><Bag /> Giỏ hàng<span aria-hidden="true">.</span></h2>
        <button aria-label="Đóng giỏ hàng" onClick={close}>×</button>
      </div>
      <p aria-live="polite">{items ? count + " sản phẩm" + (items.length ? " · " + items.length + " loại" : "")
        : cart.busy ? "Đang tải giỏ hàng…" : "Chưa tải được giỏ hàng"}</p>
    </header>
    {cart.error && <div className="shop-feedback" role="alert">{cart.error}
      <button onClick={() => updateCart()}>Tải lại giỏ</button>
    </div>}
    {items && (items.length === 0 ? <EmptyShopping cart onBack={close} /> : <>
      <div className="cart-content">
        {items.map(({ id, image, name, price, available, quantity }) => <div key={id} className="cart-line">
          {image ? <img src={image} alt="" /> : <Bag />}
          <div>
            <h3>{name}</h3>
            {available && price !== null ? currency(price) : <span className="unavailable">
              Sản phẩm không còn bán theo giá cũ. Hãy xóa khỏi giỏ.
            </span>}
            <div className="cart-actions">
              {available && <Quantity name={name} value={quantity} disabled={cart.busy}
                change={next => updateCart({ method: "PUT", productId: id, expectedQuantity: quantity, quantity: next })} />}
              <button className="cart-remove" disabled={cart.busy} aria-label={"Xóa " + name}
                onClick={() => updateCart({ method: "DELETE", productId: id, expectedQuantity: quantity })}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/></svg>
              </button>
              {available && price !== null && <strong>{currency(price * quantity)}</strong>}
            </div>
          </div>
        </div>)}
        <button className="cart-back" onClick={close}><span aria-hidden="true">←</span> Tiếp tục mua sắm</button>
      </div>
      <footer>
        <div className="buy-row" aria-live="polite">Tạm tính <strong>{unavailable ? "Chưa thể tính" : currency(subtotal(items))}</strong></div>
        <p>Chưa bao gồm phí giao hàng.</p>
        <button className="buy-btn solid" disabled={cart.busy || unavailable}
          onClick={() => checkout(items)}>Thông tin nhận hàng <span aria-hidden="true">→</span></button>
        <small>Dữ liệu mẫu · Chỉ đặt hàng thử</small>
      </footer>
    </>)}
  </dialog>;
}
