import { useEffect, useRef, useState } from "react";
import type { ClubData } from "../../../shared/club";
import bridge from "../../../assets/landing/bridge.svg";
import { adminOrdersPath, adminProductsPath, adminRequestsPath, canManageShop, dashboardPath, customersPath, type AccountInfo } from "../auth/client";
import { SnowToggle, useSnow } from "../components/SnowToggle";
import { Logout, PersonIcon, roles } from "../pages/Account";
import "./studio.css";

type HeaderProps = { user: AccountInfo; onLogout: () => void; page: string; hasContact?: boolean };

const links = [
  ["home", "/", "Trang chủ"], ["about", "/ve-clb", "Về CLB"],
  ["products", "/san-pham", "Sản phẩm"], ["achievements", "/thanh-tich", "Thành tích"],
  ["shop", "/cua-hang", "Cửa hàng"],
];

export function Header({ user, onLogout, page, hasContact = true }: HeaderProps) {
  const [panel, setPanel] = useState<"account" | "menu" | null>(null);
  const actions = useRef<HTMLDivElement>(null);
  const account = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLButtonElement>(null);
  const snow = useSnow();
  const content = links.some(([key]) => page === key);
  const requests = page === "custom" || page === "support" || page === "tickets" || page === "adminRequests";
  const navigation = (
    <nav className="studio-nav" aria-label="Điều hướng chính">
      {links.map(([key, href, label]) => (
        <a key={key} href={href} aria-current={page === key ? "page" : undefined}>{label}</a>
      ))}
      <a href={content && hasContact ? "#lien-he" : "/#lien-he"} onClick={() => setPanel(null)}>Liên hệ</a>
    </nav>
  );

  useEffect(() => {
    if (!panel) return;
    function closeOutside(event: Event) {
      if (!actions.current?.contains(event.target as Node)) setPanel(null);
    }
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
    };
  }, [panel]);

  return (
    <header className={content || requests ? "studio-header" : "studio-header studio-personal"}>
      <div className="studio-bar">
        <a className="studio-brand" href="/">
          <img src="/assets/btec-ic-logo.png" alt="" width="80" height="60" />
          <span>BTEC IC Club<small>Cần Thơ</small></span>
        </a>
        {navigation}
        <SnowToggle snow={snow} />
        <div className="studio-actions" ref={actions} onKeyDown={event => {
          if (event.key === "Escape" && panel) {
            (panel === "menu" ? menu : account).current?.focus();
            setPanel(null);
          }
        }}>
          <button className="studio-avatar" type="button" aria-label="Tài khoản" ref={account}
            aria-expanded={panel === "account"} aria-controls={panel === "account" ? "studio-panel" : undefined}
            onClick={() => setPanel(panel === "account" ? null : "account")}>
            <PersonIcon />
            <svg aria-hidden="true" viewBox="0 0 16 16"><path d="m2 5 6 6 6-6" /></svg>
          </button>
          <button className="studio-menu" type="button" ref={menu} aria-expanded={panel === "menu"}
            aria-label={panel === "menu" ? "Đóng menu" : "Mở menu"}
            aria-controls={panel === "menu" ? "studio-panel" : undefined}
            onClick={() => setPanel(panel === "menu" ? null : "menu")}>
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d={panel === "menu" ? "M4 4l16 16M4 20 20 4" : "M2 5h20M2 12h20M2 19h20"} />
            </svg>
          </button>
          {panel && (
            <div id="studio-panel" className={panel === "menu" ? "studio-panel studio-wide" : "studio-panel"}>
              {panel === "menu" && <>{navigation}<SnowToggle snow={snow} menu /></>}
              <nav className="studio-account-links" aria-label="Tài khoản">
                <span className="studio-role">{roles[user.role]}</span>
                {content && <p className="mt-2 text-base wrap-anywhere">{user.email}</p>}
                <a href="/tai-khoan"><PersonIcon />Tài khoản</a>
                <a href="/yeu-cau">
                  <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 4h16v13H9l-5 4V4ZM8 9h8m-8 4h5"/></svg>
                  Yêu cầu của tôi
                </a>
                {canManageShop(user.role) && <>
                  <a href={dashboardPath}>
                    <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/></svg>
                    Tổng quan
                  </a>
                  <a href={adminRequestsPath}>
                    <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 3h18v14H9l-6 5V3ZM7 8h10m-10 4h7"/></svg>
                    Quản lý phiếu
                  </a>
                  <a href={adminOrdersPath}>
                    <svg aria-hidden="true" viewBox="0 0 24 24">
                      <path d="M5 2h14v20l-3-2-4 2-4-2-3 2ZM9 7h6M9 11h6M9 15h4" />
                    </svg>
                    Quản lý đơn hàng
                  </a>
                  <a href={adminProductsPath}>
                    <svg aria-hidden="true" viewBox="0 0 24 24">
                      <path d="M2 6 12 1 22 6v12l-10 5-10-5ZM2 6l10 5 10-5M12 11v12M7 3.5l10 5" />
                    </svg>
                    Quản lý sản phẩm
                  </a>
                </>}
                {user.role === "ADMIN" && (
                  <a href={customersPath}>
                    <svg aria-hidden="true" viewBox="0 0 24 24">
                      <circle cx="8" cy="7" r="4" />
                      <path d="M1 21a7 7 0 0 1 14 0ZM15 4a4 4 0 1 1 0 8m3 3q5 0 5 6h-4" />
                    </svg>
                    Danh sách khách hàng
                  </a>
                )}
                <Logout onLogout={onLogout} />
              </nav>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export function Footer({ data }: { data?: ClubData }) {
  const ready = !!data;
  useEffect(() => {
    if (ready && location.hash === "#lien-he") document.getElementById("lien-he")?.scrollIntoView();
  }, [ready]);

  return (
    <footer className="studio-footer">
      {data && (
        <section id="lien-he" className="studio-contact" tabIndex={-1}>
          <div className="studio-contact-inner">
            <img src={bridge} alt="" />
            <h2>Liên hệ</h2>
            <address>
              <svg aria-hidden="true" viewBox="0 0 30 38">
                <path d="M15 37S1 23 1 15a14 14 0 1 1 28 0c0 8-14 22-14 22Z" />
                <circle cx="15" cy="15" r="5" />
              </svg>
              <strong>BTEC FPT Cần Thơ</strong>
              {data.address}
            </address>
            <div className="studio-calls">
              {data.members.filter(member => member.groupCode === "LEADERSHIP" && member.phone)
                .slice(0, 2).map(member => (
                  <a href={"tel:" + member.phone} key={member.id}>
                    <svg aria-hidden="true" viewBox="0 0 24 24">
                      <path d="M5 2 2 5C1 12 12 23 19 22l3-3q1-1 0-2l-4-3-3 2q-5-2-7-7l2-3-3-4q-1-1-2 0Z" />
                    </svg>
                    Gọi {member.title}
                  </a>
                ))}
            </div>
          </div>
        </section>
      )}
      <div className="studio-end">
        <div><strong>BTEC IC Club</strong><span aria-hidden="true">/</span>Cần Thơ</div>
        <a href="#" onClick={event => {
          event.preventDefault();
          document.getElementById("noi-dung")?.focus({ preventScroll: true });
          window.scrollTo(0, 0);
        }}>Về đầu trang
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 22V2m-8 8 8-8 8 8" /></svg>
        </a>
      </div>
    </footer>
  );
}
