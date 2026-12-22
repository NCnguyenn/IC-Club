import { useLayoutEffect, useRef, type ReactNode } from "react";
import bridge from "../../../assets/landing/bridge.svg";
import { adminOrdersPath, adminProductsPath, adminRequestsPath, customersPath, dashboardPath, type AccountInfo } from "../auth/client";
import { Footer } from "../layout/Header";
import { Logout, PersonIcon, roles } from "../pages/Account";
import "./order-workspace.css";

export type WorkspaceProps = {
  account: AccountInfo;
  onLogout: () => void;
  collapsed: boolean;
  toggle: () => void;
};

const links = [
  [adminOrdersPath, "Đơn hàng", "M4 7h16l1 12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM8 10V6a4 4 0 0 1 8 0v4"],
  [adminProductsPath, "Sản phẩm", "M12 2 3 7v10l9 5 9-5V7L12 2ZM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5v4"],
  [adminRequestsPath, "Quản lý phiếu", "M20 3H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3v3l4-3h9a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2ZM7 8h10M7 13h6"],
  [customersPath, "Khách hàng", "M15 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M8.5 11a4 4 0 1 1 .01 0M16 3a4 4 0 0 1 0 8M17 14a5 5 0 0 1 5 5v1"],
];

export function initials(name: string) {
  return name.trim().split(/\s+/).slice(-2).map(word => word[0]).join("").toUpperCase();
}

export function AdminWorkspace({ account, onLogout, collapsed, toggle, controls, online, children, dashboard }: WorkspaceProps & {
  controls: ReactNode; online: boolean; children: ReactNode; dashboard?: boolean;
}) {
  const drawer = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const menu = drawer.current!;
    const desktop = matchMedia("(min-width: 1151px)");
    const close = () => menu.close();
    desktop.addEventListener("change", close);
    return () => {
      desktop.removeEventListener("change", close);
      close();
    };
  }, []);
  const monogram = initials(account.fullName);
  const navigation = <>
    <div className="ow-brand">
      <a href="/"><img alt="" src="/assets/btec-ic-logo.png" width="53" height="40" />
        <span>BTEC IC Club<small>Cần Thơ</small></span></a>
      <button type="button" aria-label="Đóng menu" onClick={() => drawer.current?.close()}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M6 18 18 6"/></svg>
      </button>
    </div>
    <nav aria-label="Quản lý">
      <p>Không gian làm việc</p>
      <a href={dashboardPath} aria-current={dashboard ? "page" : undefined}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/></svg>
        Tổng quan
      </a>
      <p>Quản lý</p>
      {links.map(([href, label, path]) => href === customersPath && account.role !== "ADMIN" ? null :
        <a key={href} href={href} aria-current={!dashboard && href === adminOrdersPath ? "page" : undefined}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={path}/></svg>{label}
        </a>)}
    </nav>
    <div className="ow-links">
      <img alt="" src={bridge}/>
      <a href="/"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M14 3h7v7M21 3 11 13M19 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5"/></svg>Xem website</a>
      <Logout onLogout={onLogout}/>
      <a className="ow-user" href="/tai-khoan">
        <span className="ow-initials" aria-hidden="true">{monogram}</span>
        <span>{account.fullName}<small>{roles[account.role]}</small></span>
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>
      </a>
    </div>
  </>;
  return <div className={"order-admin-shell poll-list" + (dashboard ? " dashboard" : "")}>
    <aside className="ow-sidebar" hidden={collapsed}>{navigation}</aside>
    <dialog ref={drawer} aria-label="Menu quản trị" className="ow-drawer"
      onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      <div>{navigation}</div>
    </dialog>
    <div className="order-workspace">
      <header className="ow-header">
        <button className="ow-toggle" aria-label={collapsed ? "Mở menu" : "Thu gọn menu"}
          aria-expanded={!collapsed} onClick={toggle}>
          <svg aria-hidden="true" viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M9 4v16M6 8v.3M6 12v.3"/></svg>
        </button>
        <button className="ow-open" aria-label="Mở menu" aria-haspopup="dialog" onClick={() => drawer.current?.showModal()}>
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18"/></svg>
        </button>
        <strong>{dashboard ? "Tổng quan" : "Ban Chủ nhiệm"}</strong>
        {online && <span className="ow-online">Trực tuyến</span>}
        {controls}
        <a className="ow-account" aria-label="Tài khoản" href="/tai-khoan">
          <PersonIcon/><span className="ow-initials" aria-hidden="true">{monogram}</span>
        </a>
      </header>
      <main id="noi-dung" tabIndex={-1}>{children}</main>
      <Footer />
    </div>
  </div>;
}
