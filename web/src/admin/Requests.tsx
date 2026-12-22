import { useState } from "react";
import { ticketStatuses } from "../../../shared/requests";
import { adminRequestsPath, adminTickets } from "../auth/client";
import { RequestThread } from "../components/RequestThread";
import { useAdminPolling } from "./useAdminPolling";
import { PollActions, PollMessage, PollNotice, PollStatus } from "./NotificationToggle";
import { StatusBadge, statusNames, ticketDate, Title, type TicketProps } from "../pages/TicketParts";

function Queue({ user, onDenied }: TicketProps) {
  const [filter, setFilter] = useState(() => {
    const status = new URLSearchParams(location.search).get("status");
    return {id:user.id, page:1, type:"", status:status === "WAITING" || status === "NEW" ? status : ""};
  });
  const {data, error, offline, busy, updated, notice, refresh, dismiss} =
    useAdminPolling("tickets", user.id, filter, adminTickets, onDenied);
  const pages = data ? Math.ceil(data.total / data.pageSize) : 0;
  return <>
    <Title back={<span className="rq-label">Ban Chủ nhiệm</span>} action={
      <PollActions account={user.id} busy={busy} offline={offline} refresh={refresh} notice={notice}/>
    }>Quản lý phiếu</Title>
    <div className="rq-filters">
      <select aria-label="Loại phiếu" value={filter.type}
        onChange={e=>setFilter({...filter,type:e.target.value,page:1})}>
        <option value="">Tất cả loại phiếu</option>
        <option value="CUSTOM">Đặt làm riêng</option>
        <option value="SUPPORT">Hỗ trợ kỹ thuật</option>
      </select>
      <select aria-label="Trạng thái" value={filter.status}
        onChange={e=>setFilter({...filter,status:e.target.value,page:1})}>
        <option value="">Tất cả trạng thái</option>
        <option value="WAITING">Chờ CLB trả lời</option>
        {ticketStatuses.map(status=><option key={status} value={status}>{statusNames[status]}</option>)}
      </select>
    </div>
    {notice && <PollNotice text={notice.text} dismiss={dismiss}/>}
    {data && <div className="rq-tally">
      <strong>{data.total} phiếu</strong>
      <PollStatus updated={updated}/>
    </div>}
    {error || offline ? <PollMessage offline={offline} error={error} resource="phiếu" updated={updated} retry={refresh}/>
      : !data ? <p role="status">Đang tải phiếu…</p>
      : !data.total ? <p role="status" className="rq-message">Không có phiếu phù hợp.</p>
      : <div className="rq-table">
        <div aria-hidden="true"><span>Mã phiếu</span><span>Nội dung</span><span>Cập nhật</span><span>Trạng thái</span></div>
        {data.tickets.map(row=><a key={row.code} href={adminRequestsPath+"?ma="+row.code}>
          <span>{row.code}{notice?.codes.has(row.code) && <span className="poll-dot" role="img" aria-label="Vừa cập nhật"/>}</span>
          <div><strong>{row.subject}</strong><small>{row.type==="SUPPORT"?"Hỗ trợ kỹ thuật":"Đặt làm riêng"}</small></div>
          <time dateTime={row.updatedAt}>{ticketDate(row.updatedAt).replace(/\/\d{4}$/,"")}</time>
          <StatusBadge status={row.status}/><span aria-hidden="true">→</span>
        </a>)}
      </div>}
    {data && pages > 1 && <nav className="studio-pagination" aria-label="Phân trang">
      <button disabled={data.page<=1} onClick={()=>setFilter({...filter,page:data.page-1})}>← Trang trước</button>
      <span>{data.page} / {pages}</span>
      <button disabled={data.page>=pages} onClick={()=>setFilter({...filter,page:data.page+1})}>Trang sau →</button>
    </nav>}
  </>;
}

export function Requests(props: TicketProps) {
  const code = new URLSearchParams(location.search).get("ma");
  return <div className={"requests rq-staff" + (code === null ? " poll-list" : "")}>
    {code === null ? <Queue {...props}/> : <RequestThread {...props} code={code}/>}
  </div>;
}
