import { useState } from "react";
import { Contact, Description, RequestForm } from "./RequestForm";
import { Icon, Title, type TicketProps } from "./TicketParts";

function Product() {
  const [quantity, setQuantity] = useState("1");
  const adjust = (amount: number) => setQuantity(String(Math.min(999, Math.max(1, Math.trunc(Number(quantity)) + amount))));
  return <section className="rq-card rq-fields">
    <h2><Icon name="box"/>Sản phẩm</h2>
    <div className="rq-product">
      <label>Tên sản phẩm<input name="subject" placeholder="Ví dụ Móc khóa vi mạch" required maxLength={120}/></label>
      <div className="rq-quantity">
        <label htmlFor="rq-qty">Số lượng</label>
        <div>
          <button type="button" aria-label="Giảm số lượng" disabled={Number(quantity)<=1} onClick={()=>adjust(-1)}>−</button>
          <input id="rq-qty" type="number" inputMode="numeric" required min={1} max={999} step={1} name="quantity"
            value={quantity} onChange={e=>setQuantity(e.target.value)} aria-describedby="rq-limit"/>
          <button type="button" aria-label="Tăng số lượng" disabled={Number(quantity)>=999} onClick={()=>adjust(1)}>+</button>
        </div>
        <small id="rq-limit">1–999</small>
      </div>
    </div>
    <Description custom/>
  </section>;
}

export function CustomRequest(props: TicketProps) {
  return <RequestForm {...props} custom heading={<Title>Đặt làm riêng</Title>} side={<Product/>}>
    <h2><Icon name="user"/>Liên hệ</h2>
    <Contact user={props.user}/>
    <p className="rq-hint"><Icon name="lock"/>Phiếu lưu trong tài khoản đang đăng nhập.</p>
  </RequestForm>;
}
