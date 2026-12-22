import { useState } from "react";
import { subjectLimit, topics } from "../../../shared/requests";
import type { ProductInfo } from "../../../shared/catalog";
import { fetchProduct } from "../auth/client";
import { productInquiry } from "../components/ProductDetail";
import { useCatalog } from "../components/useCatalog";
import { Icon, Title, type TicketProps } from "./TicketParts";
import { Contact, Description, RequestForm } from "./RequestForm";

const guides = [
  ["chip", "Bắt đầu từ sơ đồ", "Nêu linh kiện bạn muốn tìm hiểu, ký hiệu trên sơ đồ và phần bạn còn thắc mắc."],
  ["lab", "Cách mô tả lỗi", "Ghi rõ mạch đang dùng, kết quả mong đợi và lỗi bạn gặp."],
  ["box", "Chuẩn bị tài liệu", "Nêu mục tiêu, tiến độ và phần cần góp ý. Gửi kèm liên kết đề bài, sơ đồ hoặc ảnh mô hình."],
  ["tag", "Hỏi về sản phẩm", "Ghi tên mẫu, số lượng dự kiến và thông tin bạn cần như giá hoặc thời gian nhận."],
] as const;

function Guide({ topic, choose }: { topic: string; choose: (value: string) => void }) {
  const [open, setOpen] = useState(false);
  return <section className="rq-card rq-guide">
    <h2><Icon name="book"/>Hướng dẫn nhanh</h2>
    <button type="button" aria-expanded={open} aria-controls="rq-guides" onClick={()=>setOpen(!open)}>
      <Icon name="book"/>Hướng dẫn nhanh<span aria-hidden="true">{open ? "−" : "+"}</span>
    </button>
    <div id="rq-guides" className={open ? "open" : ""}>
      {topics.map((title, i)=>{
        const [icon, heading, text] = guides[i];
        const active = topic === title;
        return <div key={title}>
          <button type="button" aria-pressed={active} onClick={()=>choose(title)}>
            <Icon name={icon}/>{title}<span aria-hidden="true">{active ? "⌄" : "›"}</span>
          </button>
          {active && <div className="rq-tip"><strong>{heading}</strong><p>{text}</p></div>}
        </div>;
      })}
    </div>
  </section>;
}

function ProductSummary({ product }: {product:ProductInfo}) {
  const [failed, setFailed] = useState(false);
  return <section className="rq-card rq-quote">
    {product.image && !failed && <img src={product.image} alt={product.altText} onError={()=>setFailed(true)}/>}
    <div>
      <small>Sản phẩm CLB</small>
      <h2>{product.name}</h2>
      {product.price === null ? <p>Gửi phiếu để hỏi giá và thông tin sản phẩm.</p>
        : <p role="status">Sản phẩm đã có giá trong cửa hàng. Bạn vẫn có thể gửi câu hỏi.</p>}
    </div>
  </section>;
}

function SupportForm({ product, ...props }: TicketProps & {product?:ProductInfo}) {
  const [inquiry, setInquiry] = useState(() => product && productInquiry(product));
  const [topic, setTopic] = useState(inquiry?.topic ?? topics[0]);
  // Chỉ khởi tạo lúc sản phẩm cần báo giá. Lần đổi giá sau không được gỡ bản nháp.
  if (product && !inquiry) {
    const available = productInquiry(product);
    if (!available) return <div className="requests rq-message">
      <p role="alert">Sản phẩm đã có giá. Vui lòng xem lại trong cửa hàng.</p>
      <a href={"/cua-hang?id="+encodeURIComponent(product.id)}>← Về cửa hàng</a>
    </div>;
    setInquiry(available);
    setTopic(available.topic);
  }
  const heading = product
    ? <Title back={<a href={"/cua-hang?id="+encodeURIComponent(product.id)}>← Về cửa hàng</a>}>Hỏi báo giá</Title>
    : <Title>Hỗ trợ kỹ thuật</Title>;
  return <RequestForm {...props} heading={heading} side={product ? <ProductSummary product={product}/>
    : <Guide topic={topic} choose={setTopic}/>}>
    <h2><Icon name={product ? "file" : "headset"}/>{product ? "Thông tin phiếu" : "Gửi phiếu hỗ trợ"}</h2>
    <Contact user={props.user}/>
    <label>Chủ đề<select name="topic" required value={topic} onChange={e=>setTopic(e.target.value)}>
      {topics.map(value=><option key={value}>{value}</option>)}
    </select></label>
    <label>Tiêu đề<input name="subject" maxLength={subjectLimit(topic)} required defaultValue={inquiry?.subject} placeholder="Tên môn, đồ án hoặc câu hỏi"/></label>
    <Description/>
  </RequestForm>;
}

function Inquiry({ id, ...props }: TicketProps & {id:string}) {
  const { data, previous, error, retry } = useCatalog(id, fetchProduct, props.onDenied);
  // Giữ nguyên form và mã lần gửi nếu mất mạng sau khi đã tải đúng sản phẩm.
  const product = data ?? (previous?.id === id ? previous : undefined);
  if (product) return <SupportForm key={product.id} product={product} {...props}/>;
  return <div className="requests rq-message">
    {error ? <>
      <p role="alert">{error}</p>
      <button className="rq-btn" onClick={retry}>Thử lại</button>
      <a href="/cua-hang">← Về cửa hàng</a>
    </> : <p role="status">Đang tải sản phẩm…</p>}
  </div>;
}

export function Support(props: TicketProps) {
  const id = new URLSearchParams(location.search).get("san-pham");
  return id ? <Inquiry id={id} {...props}/> : <SupportForm {...props}/>;
}
