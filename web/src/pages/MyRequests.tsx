import { useMemo, useState } from "react";
import { listTickets, readTicket } from "../auth/client";
import { useCatalog } from "../components/useCatalog";
import { CopyLink, Icon, NewBadge, ticketDate, ticketPath, Title, type TicketProps } from "./TicketParts";

const options = { resource: "yêu cầu", reconnect: true };

function Loading({ error, retry }: { error?: string; retry: () => void }) {
  return <div className="rq-message">
    {error ? <><p role="alert">{error}</p><button className="rq-btn" onClick={retry}>Thử lại</button></>
      : <p role="status">Đang tải yêu cầu…</p>}
  </div>;
}

function Missing() {
  return <div className="rq-message rq-missing" role="alert">
    <div aria-hidden="true"><i className="rq-lines"/><Icon name="lock"/><i className="rq-lines"/></div>
    <h1>Không thể mở phiếu<span aria-hidden="true">.</span></h1>
    <p>Kiểm tra lại liên kết hoặc tài khoản đang đăng nhập.</p>
    <a className="rq-btn hot" href="/yeu-cau">Về yêu cầu của tôi →</a>
  </div>;
}

function Detail({ user, onDenied, code, tracking }: TicketProps & {code: string; tracking: string}) {
  const query = useMemo(()=>({ id:user.id, code, key:tracking }),[user.id, code, tracking]);
  const { data, error, retry } = useCatalog(query, readTicket, onDenied, 0, options);
  if (!data) return <Loading error={error} retry={retry}/>;
  if (data === "missing") return <Missing/>;
  const custom = data.type === "CUSTOM";
  return <>
    <Title back={<a href="/yeu-cau">← Yêu cầu của tôi</a>} badge>Phiếu {data.code}</Title>
    <div className="rq-grid rq-custom">
      <section className="rq-card rq-content">
        <h2><Icon name="box"/>{data.subject}</h2>
        <small>{data.topic ?? "Đặt làm riêng"}</small>
        <h3>Nội dung đã gửi</h3>
        {custom && <p>Số lượng <strong>{data.quantity}</strong></p>}
        <p>{data.description}</p>
        {data.reference && <a href={data.reference} rel="noopener noreferrer" target="_blank">Xem liên kết tham khảo ↗</a>}
        <div><Icon name="headset"/>CLB đã nhận phiếu của bạn.</div>
      </section>
      <section className="rq-card rq-info">
        <h2><Icon name="info"/>Thông tin phiếu</h2>
        <dl>
          <div><dt>Loại</dt><dd>{custom ? "Đặt làm riêng" : "Hỗ trợ kỹ thuật"}</dd></div>
          <div><dt>Thời gian gửi</dt><dd>{ticketDate(data.createdAt)}</dd></div>
          <div><dt>Họ và tên</dt><dd>{data.name}</dd></div>
          <div><dt>Email liên hệ</dt><dd>{data.email}</dd></div>
        </dl>
        <CopyLink ticket={data} primary/>
        <button className="rq-btn" onClick={retry}><Icon name="refresh"/>Làm mới</button>
      </section>
    </div>
  </>;
}

function List({ user, onDenied }: TicketProps) {
  const [page, setPage] = useState(1);
  const query = useMemo(()=>({id:user.id,page}),[user.id,page]);
  const { data, error, retry } = useCatalog(query, listTickets, onDenied, 0, options);
  const pages = data ? Math.ceil(data.total / data.pageSize) : 0;
  return <>
    <Title back={<a href="/tai-khoan">← Tài khoản</a>}>Yêu cầu của tôi</Title>
    <div className="rq-actions">
      <a className="rq-btn hot" href="/dat-lam-rieng"><span aria-hidden="true">＋</span>Đặt làm riêng</a>
      <a className="rq-btn" href="/ho-tro-ky-thuat"><Icon name="headset"/>Hỗ trợ kỹ thuật</a>
      <button disabled={!data && !error} onClick={retry}><Icon name="refresh"/>Làm mới</button>
    </div>
    {!data ? <Loading error={error} retry={retry}/> : data.total === 0
      ? <p role="status" className="rq-message">Bạn chưa có yêu cầu nào.</p>
      : <ul className="rq-list">
        {data.tickets.map(ticket=><li key={ticket.code}>
          <a href={ticketPath(ticket)}>
            <Icon name={ticket.type === "CUSTOM" ? "box" : ticket.topic === "Thông tin và giá sản phẩm" ? "tag" : "chip"}/>
            <div><strong>{ticket.subject}</strong>{ticket.type === "CUSTOM" ? "Đặt làm riêng" : "Hỗ trợ kỹ thuật"}</div>
            <span>{ticket.code}</span>
            <time dateTime={ticket.createdAt}>{ticketDate(ticket.createdAt, false)}</time>
            <NewBadge/>
            <span aria-hidden="true">→</span>
          </a>
        </li>)}
      </ul>}
    {data && pages > 1 && <nav className="studio-pagination" aria-label="Phân trang">
      <button disabled={data.page<=1} onClick={()=>setPage(data.page-1)}>← Trang trước</button>
      <span>{data.page} / {pages}</span>
      <button disabled={data.page>=pages} onClick={()=>setPage(data.page+1)}>Trang sau →</button>
    </nav>}
  </>;
}

export function MyRequests(props: TicketProps) {
  const query = new URLSearchParams(location.search);
  const hash = new URLSearchParams(location.hash.slice(1));
  const detail = query.has("ma") || hash.has("khoa") || location.pathname === "/theo-doi-yeu-cau.html";
  return <div className="requests">
    {detail ? <Detail {...props} code={query.get("ma") ?? ""} tracking={hash.get("khoa") ?? ""}/> : <List {...props}/>}
  </div>;
}
