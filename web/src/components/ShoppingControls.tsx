import type { Product } from "../../../shared/catalog";
import type { CartLine } from "../../../shared/shopping";

export const currency = (amount: number) => amount.toLocaleString("vi-VN") + " ₫";
export const subtotal = (items: CartLine[]) => items.reduce((sum, item) =>
  sum + (item.available && item.price !== null ? item.quantity * item.price : 0), 0);

export function Heart() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 3.6 12.4a5.9 5.9 0 0 1 8.4-8.3 5.9 5.9 0 0 1 8.4 8.3Z" /></svg>;
}

export function Bag({ add = false }: { add?: boolean }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M8 8V6a4 4 0 0 1 8 0v2M14 21H3L5 6h14l1 7" />
    <path d={add ? "M19 15v7m-3.5-3.5h7" : "M20 13l1 8h-7"} />
  </svg>;
}

export type Actions = {
  saved: string[] | undefined;
  saving: boolean;
  adding: boolean;
  toggle: (id: string) => void;
  add: (id: string, quantity: number) => void;
};

export function Favorite({ product, actions }: { product: Product; actions: Actions }) {
  const active = !!actions.saved?.includes(product.id);
  return <button className="save-product" aria-pressed={active} disabled={actions.saving}
    aria-label={(active ? "Bỏ yêu thích " : "Lưu vào yêu thích ") + product.name}
    onClick={() => actions.toggle(product.id)}><Heart /></button>;
}

export function Quantity({ name, value, disabled, change }: {
  name: string; value: number; disabled?: boolean; change: (n: number) => void;
}) {
  return <div className="buy-quantity" role="group" aria-label={"Số lượng " + name}>
    <button type="button" disabled={disabled || value <= 1} aria-label={"Giảm số lượng " + name}
      onClick={() => change(value - 1)}>−</button>
    <span aria-live="polite">{value}</span>
    <button type="button" disabled={disabled || value >= 99} aria-label={"Tăng số lượng " + name}
      onClick={() => change(value + 1)}>+</button>
  </div>;
}

export function EmptyShopping({ cart = false, onBack }: { cart?: boolean; onBack: () => void }) {
  return <div className="empty-shopping">
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path d={cart ? "M30 38V26a20 20 0 0 1 40 0v12M20 27h60q6 0 7 8l7 50q1 8-8 8H14q-9 0-8-8l7-50q1-8 7-8Z"
        : "M50 89 12 50A25 25 0 0 1 50 17 25 25 0 0 1 88 50Z"}/>
      <g stroke="var(--color-accent)" transform={cart ? "translate(0,12)" : undefined}>
        <path d="M32 55h17l13-14h8"/><circle cx="29" cy="55" r="3"/><circle cx="73" cy="41" r="3"/>
      </g>
    </svg>
    <h2>{cart ? "Giỏ hàng đang trống" : "Chưa có sản phẩm yêu thích"}</h2>
    <p>{cart ? "Chọn sản phẩm để thêm vào giỏ." : "Chạm vào biểu tượng trái tim để lưu sản phẩm."}</p>
    <button className={cart ? "buy-btn solid" : "buy-btn"} onClick={onBack}>
      {cart ? "Về cửa hàng" : "Xem tất cả sản phẩm"}<span aria-hidden="true">→</span>
    </button>
  </div>;
}
