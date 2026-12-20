import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ThreadMessage, ThreadTicket, TicketStatus } from "../../../shared/requests";
import { adminRequestsPath, type ThreadAccess } from "../auth/client";
import { CopyLink, Icon, statusNames, ticketDate, Title, type TicketProps } from "../pages/TicketParts";
import { useThread } from "./useThread";
import "./thread.css";

type Thread = ReturnType<typeof useThread>;

function Missing({ admin }: { admin:boolean }) {
  return <div className="rq-message rq-missing" role="alert">
    <div aria-hidden="true"><i className="rq-lines"/><Icon name="lock"/><i className="rq-lines"/></div>
    <h1>Không thể mở phiếu<span aria-hidden="true">.</span></h1>
    <p>Kiểm tra lại liên kết hoặc tài khoản đang đăng nhập.</p>
    <a className="rq-btn hot" href={admin ? adminRequestsPath : "/yeu-cau"}>
      {admin ? "Về quản lý phiếu" : "Về yêu cầu của tôi"} →
    </a>
  </div>;
}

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
  return <section className="rq-card rq-editor">
    <h2><Icon name="info"/>Trạng thái</h2>
    <select aria-label="Trạng thái" value={choice} disabled={!!busy}
      onChange={e=>setChoice(e.target.value as TicketStatus)}>
      {ticket.status==="NEW" && <option value="NEW" disabled>Mới</option>}
      <option value="IN_PROGRESS">{statusNames.IN_PROGRESS}</option>
      <option value="COMPLETED">{statusNames.COMPLETED}</option>
    </select>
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

function Info({ticket, access}: {ticket:ThreadTicket;access:ThreadAccess}) {
  const {subject,topic,quantity,description,reference,createdAt,name,email}=ticket;
  const custom=ticket.type==="CUSTOM";
  const product=topic==="Thông tin và giá sản phẩm";
  const [wide,setWide]=useState(()=>matchMedia("(min-width: 901px)").matches);
  useEffect(()=>{
    const screen=matchMedia("(min-width: 901px)");
    const resize=()=>setWide(screen.matches);
    screen.addEventListener("change",resize);
    return ()=>screen.removeEventListener("change",resize);
  },[]);
  return <section className="rq-card rq-summary">
    <h2><Icon name={custom?"box":product?"tag":"chip"}/>{subject}</h2>
    <small>{topic ?? "Đặt làm riêng"}</small>
    {custom && <p>Số lượng <strong>{quantity}</strong></p>}
    {!access.admin && <p>{description}</p>}
    {reference && <a href={reference} target="_blank" rel="noopener noreferrer">Xem mẫu ↗</a>}
    <details open={access.admin || wide}>
      <summary>Thông tin phiếu</summary>
      <div>
        <span><Icon name="user"/>{name}</span>
        <span><Icon name="file"/>{email}</span>
        <time dateTime={createdAt}><Icon name="clock"/>{ticketDate(createdAt)}</time>
        {!access.admin && <CopyLink ticket={{code:ticket.code,key:access.tracking}}/>}
      </div>
    </details>
  </section>;
}

function Message({message,admin,name}: {message:ThreadMessage;admin:boolean;name:string}) {
  const outgoing=admin===message.staff;
  return <div className={outgoing?"rq-bubble outgoing":"rq-bubble"}>
    <small><strong>{message.staff?"BTEC IC Club":admin?name:"Bạn"}</strong>
      {" · "}<time dateTime={message.createdAt}>{ticketDate(message.createdAt)}</time></small>
    <p>{message.body}</p>
  </div>;
}

function Conversation({thread,admin}: {thread:Thread;admin:boolean}) {
  const {data,busy,draft,retry,send,setDraft,run}=thread;
  const {ticket,messages,hasOlder}=data!;
  const log = useRef<HTMLDivElement>(null);
  const anchor = useRef<number>(0);
  const last = messages.at(-1)?.id;
  useLayoutEffect(()=>{
    const node=log.current!;
    node.scrollTop=node.scrollHeight;
  },[last]);
  useLayoutEffect(()=>{
    const node=log.current!;
    if (anchor.current) node.scrollTop+=node.scrollHeight-anchor.current;
    anchor.current=0;
  },[messages]);
  const uncertain=retry && busy!=="send";
  const complete=ticket.status==="COMPLETED";
  return <section className="rq-card rq-conversation">
    <h2><Icon name="chat"/>Trao đổi</h2>
    <div className="rq-log" role="log" aria-label="Lịch sử trao đổi" ref={log} tabIndex={0}>
      {hasOlder ? <button disabled={!!busy} onClick={()=>{
        anchor.current=log.current!.scrollHeight;
        void run({type:"read",before:messages[0].id});
      }}>Xem tin trước</button> : admin && <Message name={ticket.name} admin message={{
        id:0,staff:false,body:ticket.description,createdAt:ticket.createdAt,
      }}/>}
      {!admin && !messages.length && <p>CLB đã nhận phiếu của bạn.</p>}
      {messages.map(message=><Message key={message.id} message={message} admin={admin} name={ticket.name}/>)}
    </div>
    <form className={admin || uncertain ? "stacked":""} onSubmit={e=>{e.preventDefault();send()}}>
      {!admin && complete && <p className="rq-reopen"><Icon name="check"/>Phiếu đã hoàn tất. Gửi tin mới để mở lại.</p>}
      <textarea aria-label="Tin nhắn" autoComplete="off" placeholder="Nhập tin nhắn…" maxLength={1600}
        rows={admin?3:2} value={draft} onChange={e=>setDraft(e.target.value)} readOnly={!!retry}/>
      {uncertain ? <p role="alert">Chưa gửi được tin nhắn.</p> : admin && ticket.status==="NEW"
        ? <small>Phản hồi đầu tiên sẽ chuyển phiếu sang Đang trao đổi.</small> : null}
      <button className="rq-btn hot" type="submit" disabled={!!busy || !draft.trim()}>
        <Icon name={uncertain?"refresh":"plane"}/>
        {busy==="send"?"Đang gửi…":uncertain?"Thử gửi lại":admin?"Gửi phản hồi":"Gửi tin"}
      </button>
    </form>
  </section>;
}

function ThreadView({access,user,onDenied}: TicketProps & {access:ThreadAccess}) {
  const thread=useThread(access,onDenied);
  const {data,missing,error,busy,run}=thread;
  if (missing) return <Missing admin={access.admin}/>;
  const refresh=<button className="rq-btn" disabled={!!busy} onClick={()=>void run({type:"read"})}>
    <Icon name="refresh"/>Làm mới
  </button>;
  if (!data) return error ? <div className="rq-message"><p role="alert">{error}</p>{refresh}</div>
    : <p className="rq-message" role="status">Đang tải phiếu…</p>;
  const { ticket }=data;
  const back=access.admin ? <a href={adminRequestsPath}>← Quản lý phiếu</a> : <a href="/yeu-cau">← Yêu cầu của tôi</a>;
  return <>
    <Title back={back} badge={ticket.status} action={refresh}>Phiếu {ticket.code}</Title>
    {error && <p role="alert" className="rq-error">{error}</p>}
    <div className="rq-grid rq-thread">
      <Info ticket={ticket} access={access}/>
      <Conversation thread={thread} admin={access.admin}/>
      {access.admin && <StatusEditor key={ticket.version} ticket={ticket} remove={user.role==="ADMIN"} thread={thread}/>}
    </div>
  </>;
}

export function RequestThread({code,tracking,...props}:TicketProps & {code:string;tracking?:string}) {
  const id=props.user.id;
  const access:ThreadAccess=tracking===undefined ? {admin:true,id,code} : {admin:false,id,code,tracking};
  return <ThreadView key={code+":"+tracking} {...props} access={access}/>;
}
