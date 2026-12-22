import { useState } from "react";
import { ticketStatuses } from "../../../shared/requests";
import { adminRequestsPath, adminTickets } from "../auth/client";
import { Icon, StatusBadge, statusNames, ticketDate } from "../pages/TicketParts";
import { AdminPage, AdminPagination, type AdminPageProps } from "./AdminList";
import { TicketDetails } from "./TicketDetails";
import { PollMessage, PollNotice } from "./NotificationToggle";
import { useAdminPolling } from "./useAdminPolling";

function Queue({user, onLogout, onDenied}: AdminPageProps) {
  const [filter, setFilter] = useState(() => {
    const status = new URLSearchParams(location.search).get("status");
    return {id:user.id, page:1, type:"", status:status === "WAITING" || status === "NEW" ? status : ""};
  });
  const {data, error, offline, busy, updated, notice, refresh, dismiss} =
    useAdminPolling("tickets", user.id, filter, adminTickets, onDenied);
  const filtered = filter.type || filter.status;
  return <AdminPage user={user} onLogout={onLogout} busy={busy} offline={offline} error={error}
    refresh={refresh} notice={notice} queue>
    <div className="admin-list-head">
      <div>
        <h1>Quản lý phiếu<span aria-hidden="true">.</span></h1>
        {data && <p><strong role="status">{data.total} phiếu</strong><span>Cập nhật {updated}</span></p>}
      </div>
      <div className="ticket-filters">
        <label>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 6q0-2 2-2h5l2 3h9q2 0 2 2v9q0 2-2 2H4q-2 0-2-2ZM2 10h20"/></svg>
          <select aria-label="Loại phiếu" value={filter.type}
            onChange={e=>setFilter({...filter,type:e.target.value,page:1})}>
            <option value="">Tất cả loại phiếu</option>
            <option value="CUSTOM">Đặt làm riêng</option>
            <option value="SUPPORT">Hỗ trợ kỹ thuật</option>
          </select>
        </label>
        <label>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h8m4 0h4M4 17h4m4 0h8M16 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0M12 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0"/></svg>
          <select aria-label="Trạng thái" value={filter.status}
            onChange={e=>setFilter({...filter,status:e.target.value,page:1})}>
            <option value="">Tất cả trạng thái</option>
            <option value="WAITING">Chờ CLB trả lời</option>
            {ticketStatuses.map(status=><option key={status} value={status}>{statusNames[status]}</option>)}
          </select>
        </label>
      </div>
    </div>
    {notice && <PollNotice text={notice.text} dismiss={dismiss}/>}
    {error || offline ? <PollMessage offline={offline} error={error} resource="phiếu" updated={updated} retry={refresh}/>
      : !data ? <p role="status">Đang tải phiếu…</p>
      : !data.total ? <div className="admin-empty" role="status">
        <Icon name="chat"/><h2>{filtered ? "Không có phiếu phù hợp." : "Chưa có phiếu."}</h2>
        {filtered && <><p>Thử chọn loại phiếu hoặc trạng thái khác.</p>
          <button onClick={()=>setFilter({...filter,type:"",status:"",page:1})}>Bỏ bộ lọc</button></>}
      </div>
      : <>
        <div className="ticket-list">
          <div aria-hidden="true"><span>Mã phiếu</span><span>Nội dung</span><span>Loại phiếu</span><span>Cập nhật</span><span>Trạng thái</span></div>
          {data.tickets.map(row=><a key={row.code} data-type={row.type} href={adminRequestsPath+"?ma="+row.code}>
            <span>{row.code}{notice?.codes.has(row.code) && <span className="poll-dot" role="img" aria-label="Vừa cập nhật"/>}</span>
            <strong>{row.subject}</strong>
            <span className="ticket-type">{row.type==="SUPPORT" ? <><Icon name="headset"/>Hỗ trợ kỹ thuật</> : <><Icon name="box"/>Đặt làm riêng</>}</span>
            <time dateTime={row.updatedAt}>{ticketDate(row.updatedAt).replace(/\/\d{4}$/,"")}</time>
            <StatusBadge status={row.status}/>
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg>
          </a>)}
        </div>
        <AdminPagination data={data} unit="phiếu" busy={busy} change={page=>setFilter({...filter,page})}/>
      </>}
  </AdminPage>;
}

export function Requests(props: AdminPageProps) {
  const code = new URLSearchParams(location.search).get("ma");
  return code === null ? <Queue {...props}/> : <TicketDetails key={code} {...props} code={code}/>;
}
