import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { Ticket, TicketStatus } from "../../../shared/requests";
import type { AccountInfo } from "../auth/client";
import "./requests.css";

export type TicketProps = { user: AccountInfo; onDenied: () => void };

const icons = {
  chat: "M22 11a10 9 0 1 0-17 6l-2 5 7-2a10 9 0 0 0 12-9Z",
  check: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7 12l3 3 7-7",
  plane: "M2 9 22 2l-7 20-4-9-9-4ZM11 13 22 2",
  trash: "M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7",
  box: "M2 7l10-5 10 5v10l-10 5-10-5V7L12 12 22 7M12 12v10",
  user: "M18 7a6 6 0 1 1-12 0 6 6 0 0 1 12 0M2 22a10 8 0 0 1 20 0",
  book: "M12 6Q7 2 1 4v16q6-2 11 2 5-4 11-2V4Q17 2 12 6v16",
  headset: "M2 13v-2a10 10 0 0 1 20 0v6h-5v-7h5m-20 0h5v7H2v-7m18 7q0 5-9 5",
  tag: "M2 13 13 2h9v9L11 22 2 13ZM18 6a1 1 0 1 0-2 0 1 1 0 1 0 2 0",
  chip: "M5 5h14v14H5zM8 2v3m4-3v3m4-3v3M8 19v3m4-3v3m4-3v3M2 8h3m-3 4h3m-3 4h3m14-8h3m-3 4h3m-3 4h3",
  lab: "M8 3h8M10 3v6L3 20q0 1 1 1h16q1 0 1-1L14 9V3M7 14h10",
  lock: "M6 10V7a6 6 0 1 1 12 0v3M3 10h18v12H3zM12 15v3",
  copy: "M8 8h13v14H8zM4 16H2V2h13v2",
  link: "M10 14a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-2 2m2 5a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l2-2",
  refresh: "M3 10a9 9 0 0 1 16-4l2 2m0-5v5h-5M21 14a9 9 0 0 1-16 4l-2-2m0 5v-5h5",
  info: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10v.2",
  clock: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2",
  file: "M4 2h11l5 5v15H4zM14 2v6h6M8 12h8m-8 4h8",
};

export function Icon({ name }: { name: keyof typeof icons }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24"><path d={icons[name]}/></svg>;
}

export function Title({ children, back, badge, action }: {
  children: ReactNode; back?: ReactNode; badge?: TicketStatus; action?: ReactNode;
}) {
  return <div className="rq-heading">
    {back ?? <span className="rq-label">Yêu cầu</span>}
    <div><h1>{children}<span aria-hidden="true">.</span></h1>
      {badge && <StatusBadge status={badge}/>}<i className="rq-lines" aria-hidden="true" />{action}
    </div>
  </div>;
}

export const statusNames = { NEW:"Mới", IN_PROGRESS:"Đang trao đổi", COMPLETED:"Hoàn tất" };

export function StatusBadge({ status }: { status: TicketStatus }) {
  return <span className="rq-new" data-status={status}>
    <Icon name={status === "NEW" ? "clock" : status === "COMPLETED" ? "check" : "chat"}/>{statusNames[status]}
  </span>;
}

export function ticketDate(date: string, time = true) {
  const value = new Date(date);
  const timeZone = "Asia/Ho_Chi_Minh";
  const hour = value.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", hourCycle:"h23", timeZone });
  return (time ? hour + " · " : "") + value.toLocaleDateString("vi-VN", {
    day:"2-digit", month:"2-digit", year:"numeric", timeZone,
  });
}

export function ticketPath({ code, key }: Pick<Ticket, "code" | "key">) {
  return "/yeu-cau?ma=" + encodeURIComponent(code) + "#khoa=" + encodeURIComponent(key);
}

export function CopyLink({ ticket, primary }: { ticket: Pick<Ticket, "code" | "key">; primary?: boolean }) {
  const [status, setStatus] = useState<"copied" | "manual">();
  const link = location.origin + ticketPath(ticket);
  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setStatus("copied");
    } catch {
      setStatus("manual");
    }
  }
  return <div className="rq-copy">
    <button className={"rq-btn" + (primary ? " hot" : "")} onClick={copy}><Icon name="copy"/>Sao chép liên kết</button>
    {status && <small role="status">{status === "copied" ? "Đã sao chép liên kết." : "Hãy chọn và sao chép liên kết bên dưới."}</small>}
    {status === "manual" && <input aria-label="Liên kết theo dõi" value={link} readOnly onFocus={e=>e.target.select()} />}
  </div>;
}

export function Received({ ticket }: { ticket: Ticket }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    heading.current?.focus({ preventScroll:true });
    window.scrollTo(0, 0);
  }, []);
  return <div className="requests">
    <section className="rq-card rq-received">
      <div className="rq-success" aria-hidden="true">
        <i className="rq-lines"/><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="22"/><path d="m13 24 8 8 14-17" strokeWidth="4"/></svg><i className="rq-lines"/>
      </div>
      <h1 tabIndex={-1} ref={heading}>Đã nhận yêu cầu<span aria-hidden="true">.</span></h1>
      <h2>{ticket.subject}</h2>
      <dl>
        <div><dt>Mã yêu cầu</dt><dd>{ticket.code}</dd></div>
        <div><dt>Trạng thái</dt><dd><StatusBadge status={ticket.status}/></dd></div>
        <div><dt>Thời gian gửi</dt><dd>{ticketDate(ticket.createdAt)}</dd></div>
      </dl>
      <div className="rq-links">
        <a className="rq-btn hot" href={ticketPath(ticket)}>Theo dõi yêu cầu →</a>
        <CopyLink ticket={ticket}/>
      </div>
      <p className="rq-hint"><Icon name="lock"/>Đăng nhập đúng tài khoản để mở liên kết.</p>
      <a href="/yeu-cau" className="underline">Yêu cầu của tôi ↗</a>
    </section>
  </div>;
}
