import { useState, type ReactNode } from "react";
import type { AccountInfo } from "../auth/client";
import { AdminWorkspace, initials } from "./AdminWorkspace";
import { PollActions } from "./NotificationToggle";
import "./admin-list.css";

export type AdminPageProps = { user: AccountInfo; onDenied: () => void; onLogout: () => void };

export function AdminPage({ user, onLogout, busy, offline, refresh, notice, children, error, queue }: {
  user: AccountInfo; onLogout: () => void;
  busy: boolean; offline: boolean; error?: boolean; refresh: () => void;
  notice?: {cursor: number; text: string}; children: ReactNode; queue?: boolean;
}) {
  const [collapsed, setCollapsed] = useState(false);
  return <AdminWorkspace account={user} onLogout={onLogout} collapsed={collapsed}
    toggle={() => setCollapsed(value => !value)} online={!offline && !error} controls={
      <PollActions account={user.id} busy={busy} offline={offline} refresh={refresh}
        orderView={queue ? "list" : "detail"} notice={notice}/>
    }>
    {children}
  </AdminWorkspace>;
}

export function Avatar({name}: {name:string}) {
  return <span className="admin-avatar" aria-hidden="true">{initials(name)}</span>;
}

export function AdminPagination({data, unit, change, busy}: {
  data: {page: number; pageSize: number; total: number};
  unit: "phiếu" | "khách hàng"; change: (page: number) => void; busy: boolean;
}) {
  const {page, pageSize, total} = data;
  const pages = Math.ceil(total / pageSize);
  if (pages <= 1) return null;
  return <nav className="admin-pages" aria-label="Phân trang">
    <p>Hiển thị <b>{(page-1)*pageSize+1}–{Math.min(page*pageSize,total)}</b> trong <b>{total}</b> {unit}</p>
    <button aria-label="Trang trước" disabled={page <= 1 || busy} onClick={()=>change(page-1)}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 12H2m8-8-8 8 8 8"/></svg><span>Trang trước</span>
    </button>
    <b>{page} / {pages}</b>
    <button aria-label="Trang sau" disabled={page >= pages || busy} onClick={()=>change(page+1)}>
      <span>Trang sau</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12h20m-8-8 8 8-8 8"/></svg>
    </button>
  </nav>;
}
