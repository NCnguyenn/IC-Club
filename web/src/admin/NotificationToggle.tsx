import { useLayoutEffect, useRef } from "react";
import { Icon } from "../pages/TicketParts";
import { body, title, useNotifications } from "./notifications";
import "./admin-poll.css";

function Bell({on, muted}: {on?: boolean; muted?: boolean}) {
  return <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 10a7 7 0 0 1 14 0q0 5 2 7v1H3v-1q2-2 2-7M10 21q2 2 4 0M12 2v1"/>
    {on && <path d="M4 3q-3 3-3 7m19-7q3 3 3 7"/>}
    {muted && <path d="M2 2l20 20"/>}
  </svg>;
}

function Close({label, close}: {label: string; close: () => void}) {
  return <button className="poll-close" aria-label={label} onClick={close}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 5 14 14M19 5 5 19"/></svg>
  </button>;
}

export function PollActions({account, busy, offline, refresh, notice, orderView}: {
  account: string; busy: boolean; offline: boolean; refresh: () => void;
  notice?: {cursor: number; text: string};
  orderView?: "list" | "detail";
}) {
  const modal = useRef<HTMLDialogElement>(null);
  const bell = useRef<HTMLButtonElement>(null);
  const {enabled, reason, hint, setHint, enable, disable} = useNotifications(account, notice?.cursor);
  const label = reason ? "Thông báo" : enabled ? "Tắt thông báo" : "Bật thông báo";
  useLayoutEffect(() => {
    const dialog = modal.current!;
    return () => dialog.close();
  }, []);
  function close() {
    modal.current?.close();
  }
  function toggle() {
    if (reason) setHint(true);
    else if (enabled) disable();
    else modal.current?.showModal();
  }
  return <>
    <div className="poll-actions">
      <button className="poll-btn" ref={bell} onClick={toggle} title={orderView ? label : undefined}
        aria-haspopup={!reason && !enabled ? "dialog" : undefined} aria-expanded={reason ? hint : undefined}>
        <Bell on={enabled} muted={!!reason}/>
        <span>{label}</span>
      </button>
      <button className="poll-btn" aria-label="Làm mới" aria-busy={busy && !offline} disabled={busy || offline} onClick={refresh}>
        <Icon name="refresh"/><span>{busy && !offline ? "Đang cập nhật…" : "Làm mới"}</span>
      </button>
    </div>
    <dialog className="poll-dialog" ref={modal} aria-labelledby="poll-title" aria-describedby="poll-description">
      <Close label="Đóng" close={close}/>
      <div className="poll-bell"><Bell/></div>
      <h2 id="poll-title">Bật thông báo?</h2>
      <p id="poll-description">{orderView
        ? "Nhận tin khi có đơn hàng, phiếu hoặc tin nhắn mới trong lúc mở danh sách đơn hàng hoặc phiếu."
        : "Nhận tin khi có đơn hàng, phiếu hoặc tin nhắn mới trong lúc mở trang quản trị."}</p>
      <div className="poll-preview">
        <img src="/assets/btec-ic-logo.png" alt=""/>
        <div><strong>{title}</strong>{body}</div>
      </div>
      <small><Icon name="lock"/>Không hiện thông tin khách hàng.</small>
      <div className="poll-decide">
        <button className="poll-btn" onClick={close}>Để sau</button>
        <button className="poll-btn poll-primary" onClick={()=>{ close(); void enable(); }}>Tiếp tục</button>
      </div>
    </dialog>
    {hint && <div className="poll-hint">
      <Bell muted/>
      <div role="status"><strong>{reason}</strong>{orderView === "detail" ? "Quay lại danh sách để xem cập nhật." : "Bạn vẫn nhận cập nhật tại đây."}</div>
      <Close label="Đóng hướng dẫn" close={()=>{ setHint(false); bell.current?.focus(); }}/>
    </div>}
  </>;
}

export function PollStatus({updated}: {updated: string}) {
  return <small className="poll-status"><strong>Trực tuyến</strong>
    <span>{updated && "Cập nhật " + updated + " · "}Mỗi 60 giây</span>
  </small>;
}

export function PollNotice({text, dismiss}: {text: string; dismiss: () => void}) {
  return <div className="poll-notice">
    <Bell/><strong role="status">{text}</strong>
    <Close label="Đóng thông báo" close={dismiss}/>
  </div>;
}

export function PollMessage({offline, error, updated, retry, resource}: {
  offline: boolean; error: boolean; updated: string; retry: () => void; resource: "phiếu" | "đơn hàng" | "tổng quan";
}) {
  if (!offline && !error) return null;
  return <>
    {!offline && <div className="poll-status"><strong>Trực tuyến</strong>
      {updated && <span>Cập nhật lần cuối {updated}</span>}
    </div>}
    <section className="poll-message" role="alert">
      {offline ? <>
        <div className="poll-offline" aria-hidden="true">
          <i className="rq-lines"/>
          <svg viewBox="0 0 24 24">
            <path d="M2 9Q8 3 16 6m3 1 3 2M5 12q4-4 8-3m3 1 3 2M8 15l2-1m3-1 3 2M12 19v-.1M4 21 21 4"/>
          </svg>
          <i className="rq-lines"/>
        </div>
        <h2>Mất kết nối mạng</h2>
        {updated && <p>Cập nhật lần cuối lúc {updated}</p>}
        <p>Danh sách sẽ tự cập nhật khi có mạng trở lại.</p>
      </> : <>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M2 11a10 10 0 0 1 18-5l2 2m0-5v5h-5M22 13a10 10 0 0 1-18 5l-2-2m0 5v-5h5M12 7v6m0 4v.1"/>
        </svg>
        <h2>Chưa thể cập nhật {resource}</h2>
        {resource !== "tổng quan" && <p>Bộ lọc của bạn vẫn được giữ.</p>}
        <button className="poll-btn poll-primary" onClick={retry}><Icon name="refresh"/>Thử lại</button>
      </>}
    </section>
  </>;
}
