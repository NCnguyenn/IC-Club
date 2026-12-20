import { useMemo, useState } from "react";
import { listTickets } from "../auth/client";
import { useCatalog } from "../components/useCatalog";
import { Icon, StatusBadge, ticketDate, ticketPath, Title, type TicketProps } from "./TicketParts";

import { RequestThread } from "../components/RequestThread";

const options = { resource: "yêu cầu", reconnect: true };

function Loading({ error, retry }: { error?: string; retry: () => void }) {
  return <div className="rq-message">
    {error ? <><p role="alert">{error}</p><button className="rq-btn" onClick={retry}>Thử lại</button></>
      : <p role="status">Đang tải yêu cầu…</p>}
  </div>;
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
            <StatusBadge status={ticket.status}/>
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
    {detail ? <RequestThread {...props} code={query.get("ma") ?? ""} tracking={hash.get("khoa") ?? ""}/> : <List {...props}/>}
  </div>;
}
