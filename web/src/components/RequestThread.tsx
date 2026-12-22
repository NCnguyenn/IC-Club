import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ThreadMessage, ThreadTicket } from "../../../shared/requests";
import { adminRequestsPath, type ThreadAccess } from "../auth/client";
import { Avatar } from "../admin/AdminList";
import { CopyLink, Icon, ticketDate, Title, type TicketProps } from "../pages/TicketParts";
import { useThread } from "./useThread";
import "./thread.css";

type Thread = ReturnType<typeof useThread>;

export function Missing({ admin }: { admin:boolean }) {
  return <div className="rq-message rq-missing" role="alert">
    <div aria-hidden="true"><i className="rq-lines"/><Icon name="lock"/><i className="rq-lines"/></div>
    <h1>Không thể mở phiếu<span aria-hidden="true">.</span></h1>
    <p>Kiểm tra lại liên kết hoặc tài khoản đang đăng nhập.</p>
    <a className="rq-btn hot" href={admin ? adminRequestsPath : "/yeu-cau"}>
      {admin ? "Về quản lý phiếu" : "Về yêu cầu của tôi"} →
    </a>
  </div>;
}

function Info({ticket, tracking}: {ticket:ThreadTicket;tracking:string}) {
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
    <p>{description}</p>
    {reference && <a href={reference} target="_blank" rel="noopener noreferrer">Xem mẫu ↗</a>}
    <details open={wide}>
      <summary>Thông tin phiếu</summary>
      <div>
        <span><Icon name="user"/>{name}</span>
        <span><Icon name="file"/>{email}</span>
        <time dateTime={createdAt}><Icon name="clock"/>{ticketDate(createdAt)}</time>
        <CopyLink ticket={{code:ticket.code,key:tracking}}/>
      </div>
    </details>
  </section>;
}

function Message({message,admin,name,previous}: {
  message:ThreadMessage; admin:boolean; name:string; previous?:string;
}) {
  if (admin) {
    const date = ticketDate(message.createdAt,false);
    return <>
      {(!previous || date !== ticketDate(previous,false)) &&
        <div className="ticket-day">{new Date(message.createdAt).toLocaleDateString("vi-VN",{
          timeZone:"Asia/Ho_Chi_Minh",day:"numeric",month:"long",year:"numeric",
        })}</div>}
      <div className={message.staff ? "ticket-bubble staff" : "ticket-bubble"}>
        {message.staff ? <img src="/assets/btec-ic-logo.png" alt=""/> : <Avatar name={name}/>}
        <div>
          <small><strong>{message.staff ? "BTEC IC Club" : name}</strong>
            <time dateTime={message.createdAt}>{ticketDate(message.createdAt).split(" · ")[0]}</time>
          </small>
          <p>{message.body}</p>
        </div>
      </div>
    </>;
  }
  const outgoing=!message.staff;
  return <div className={outgoing?"rq-bubble outgoing":"rq-bubble"}>
    <small><strong>{message.staff?"BTEC IC Club":"Bạn"}</strong>
      {" · "}<time dateTime={message.createdAt}>{ticketDate(message.createdAt)}</time></small>
    <p>{message.body}</p>
  </div>;
}

export function Conversation({thread,admin}: {thread:Thread;admin:boolean}) {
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
      {messages.map((message,i)=><Message key={message.id}
        previous={i ? messages[i-1].createdAt : hasOlder ? undefined : ticket.createdAt} message={message} admin={admin} name={ticket.name}/>)}
    </div>
    <form className={admin || uncertain ? "stacked":""} onSubmit={e=>{e.preventDefault();send()}}>
      {!admin && complete && <p className="rq-reopen"><Icon name="check"/>Phiếu đã hoàn tất. Gửi tin mới để mở lại.</p>}
      <textarea aria-label="Tin nhắn" autoComplete="off" placeholder="Nhập tin nhắn…" maxLength={1600}
        rows={2} value={draft} onChange={e=>setDraft(e.target.value)} readOnly={!!retry}/>
      {uncertain ? <p role="alert">Chưa gửi được tin nhắn.</p> : admin && <small>{draft.length} / 1.600</small>}
      <button className="rq-btn hot" type="submit" disabled={!!busy || !draft.trim()}>
        <Icon name={uncertain?"refresh":"plane"}/>
        {busy==="send"?"Đang gửi…":uncertain?"Thử gửi lại":admin?"Gửi phản hồi":"Gửi tin"}
      </button>
    </form>
    {admin && !uncertain && ticket.status==="NEW" &&
      <small className="ticket-hint"><Icon name="info"/>Phản hồi đầu tiên sẽ chuyển phiếu sang Đang trao đổi.</small>}
  </section>;
}

function ThreadView({access,onDenied}: TicketProps & {access:ThreadAccess & {admin:false}}) {
  const thread=useThread(access,onDenied);
  const {data,missing,error,busy,run}=thread;
  if (missing) return <Missing admin={access.admin}/>;
  const refresh=<button className="rq-btn" disabled={!!busy} onClick={()=>void run({type:"read"})}>
    <Icon name="refresh"/>Làm mới
  </button>;
  if (!data) return error ? <div className="rq-message"><p role="alert">{error}</p>{refresh}</div>
    : <p className="rq-message" role="status">Đang tải phiếu…</p>;
  const { ticket }=data;
  const back= <a href="/yeu-cau">← Yêu cầu của tôi</a>;
  return <>
    <Title back={back} badge={ticket.status} action={refresh}>Phiếu {ticket.code}</Title>
    {error && <p role="alert" className="rq-error">{error}</p>}
    <div className="rq-grid rq-thread">
      <Info ticket={ticket} tracking={access.tracking}/>
      <Conversation thread={thread} admin={access.admin}/>
    </div>
  </>;
}

export function RequestThread({code,tracking,...props}:TicketProps & {code:string;tracking:string}) {
  const id=props.user.id;
  const access:ThreadAccess={admin:false,id,code,tracking};
  return <ThreadView key={code+":"+tracking} {...props} access={access}/>;
}
