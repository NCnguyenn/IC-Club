import { useLayoutEffect, useRef, useState } from "react";
import type { ThreadTicket, TicketStatus } from "../../../shared/requests";
import { adminRequestsPath } from "../auth/client";
import { Conversation, Missing } from "../components/RequestThread";
import { useThread } from "../components/useThread";
import { Icon, StatusBadge, statusNames, ticketDate } from "../pages/TicketParts";
import { AdminPage, Avatar, type AdminPageProps } from "./AdminList";
import "./ticket-details.css";

type Thread = ReturnType<typeof useThread>;

function RemoveDialog({ ticket, busy, close, confirm }: {
  ticket: ThreadTicket; busy: boolean; close: () => void; confirm: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(()=>{
    const current = dialog.current!;
    current.showModal();
    return () => current.close();
  },[]);
  return <dialog className="rq-remove" ref={dialog} onCancel={close}
    aria-labelledby="remove-title" aria-describedby="remove-note">
    <div><Icon name="trash"/></div>
    <h2 id="remove-title">Xóa phiếu {ticket.code}?</h2>
    <strong>{ticket.subject}</strong>
    <p id="remove-note">Phiếu sẽ bị ẩn khỏi danh sách. Liên kết cũ sẽ ngừng hoạt động và không ai có thể gửi thêm tin nhắn.</p>
    <footer>
      <button className="rq-btn" onClick={close}>Hủy</button>
      <button className="rq-btn" disabled={busy} onClick={confirm}><Icon name="trash"/>Xóa phiếu</button>
    </footer>
  </dialog>;
}

function StatusEditor({ticket, remove, thread}: {ticket:ThreadTicket; remove:boolean; thread:Thread}) {
  const [choice, setChoice] = useState<TicketStatus>(ticket.status);
  const [confirming, setConfirming] = useState(false);
  const {busy,run}=thread;
  return <section className="ticket-editor">
    <h2><Icon name="info"/>Đổi trạng thái</h2>
    <label><select aria-label="Trạng thái" value={choice} disabled={!!busy}
      onChange={e=>setChoice(e.target.value as TicketStatus)}>
      {ticket.status==="NEW" && <option value="NEW" disabled>Mới</option>}
      <option value="IN_PROGRESS">{statusNames.IN_PROGRESS}</option>
      <option value="COMPLETED">{statusNames.COMPLETED}</option>
    </select></label>
    <button className="rq-btn" disabled={!!busy || choice===ticket.status}
      onClick={()=>void run({type:"status",version:ticket.version,status:choice})}>Cập nhật trạng thái</button>
    {remove && <button className="rq-btn rq-danger" disabled={!!busy} onClick={()=>setConfirming(true)}>
      <Icon name="trash"/>Xóa phiếu
    </button>}
    {remove && confirming && <RemoveDialog ticket={ticket} busy={!!busy} close={()=>setConfirming(false)} confirm={()=>{
      setConfirming(false);
      void run({type:"delete",version:ticket.version});
    }}/>}
  </section>;
}

function TicketInfo({thread, remove}: {thread: Thread; remove: boolean}) {
  const {ticket} = thread.data!;
  const panel = useRef<HTMLDetailsElement>(null);
  useLayoutEffect(()=>{
    const wide = matchMedia("(min-width: 901px)");
    const update = () => {
      const details = panel.current!;
      if (!details.querySelector("dialog[open]")) details.open = wide.matches;
    };
    update();
    wide.addEventListener("change", update);
    return () => wide.removeEventListener("change", update);
  },[]);
  return <details ref={panel} className="ticket-info">
    <summary><Icon name="info"/>Thông tin và trạng thái</summary>
    <div className="ticket-panel">
      <h2><Icon name="info"/>Thông tin phiếu</h2>
      <div className="ticket-owner">
        <Avatar name={ticket.name}/>
        <div><strong>{ticket.name}</strong><span>{ticket.email}</span></div>
      </div>
      <dl>
        <div><dt>Loại phiếu</dt><dd>{ticket.type==="CUSTOM" ? "Đặt làm riêng" : "Hỗ trợ kỹ thuật"}</dd></div>
        {ticket.topic && <div><dt>Chủ đề</dt><dd>{ticket.topic}</dd></div>}
        {ticket.type==="CUSTOM" && <div><dt>Số lượng</dt><dd>{ticket.quantity}</dd></div>}
        {ticket.reference && <div><dt>Tham khảo</dt><dd><a href={ticket.reference} target="_blank" rel="noopener noreferrer">Xem mẫu ↗</a></dd></div>}
        <div><dt>Ngày gửi</dt><dd><time dateTime={ticket.createdAt}>{ticketDate(ticket.createdAt)}</time></dd></div>
      </dl>
      <StatusEditor key={ticket.version} ticket={ticket} remove={remove} thread={thread}/>
    </div>
  </details>;
}

export function TicketDetails({user, code, onDenied, onLogout}: AdminPageProps & {code:string}) {
  const thread = useThread({admin:true,id:user.id,code},onDenied);
  const {data,missing,error,busy,run} = thread;
  const ticket = data?.ticket;
  return <AdminPage user={user} onLogout={onLogout} busy={!!busy} offline={!navigator.onLine}
    refresh={()=>void run({type:"read"})}>
    {missing ? <div className="requests"><Missing admin/></div> : <>
      <div className="ticket-crumb">
        <a href={adminRequestsPath}>← Quản lý phiếu</a>{ticket && <> / <strong>{ticket.code}</strong></>}
      </div>
      {error && <p role="alert" className="rq-error">{error}</p>}
      {ticket ? <>
        <div className="rq-heading ticket-subject">
          <h1>{ticket.subject}<span aria-hidden="true">.</span></h1>
          <StatusBadge status={ticket.status}/>
        </div>
        <div className="ticket-detail" data-type={ticket.type}>
          <TicketInfo thread={thread} remove={user.role==="ADMIN"}/>
          <Conversation thread={thread} admin/>
        </div>
      </> : !error && <p role="status">Đang tải phiếu…</p>}
    </>}
  </AdminPage>;
}
