import { adminOrdersPath, adminProductsPath, adminRequestsPath, canManageShop, dashboardPath, customersPath, type AccountInfo } from "../auth/client";

export const roles = { CUSTOMER: "Khách hàng", SUB_ADMIN: "Phó Admin", ADMIN: "Admin chính" };

export function PersonIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <circle cx="12" cy="6.5" r="5.1" />
      <path d="M3 22a9 9 0 0 1 18 0" />
    </svg>
  );
}

export function Logout({ onLogout }: { onLogout: () => void }) {
  return (
    <button className="studio-logout" type="button" onClick={onLogout}>
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <path d="M15 6V4q0-2-2-2H4Q2 2 2 4v16q0 2 2 2h9q2 0 2-2v-2M8 12h14m-5-5 5 5-5 5" />
      </svg>
      Đăng xuất
    </button>
  );
}

export function AccountTitle({ children }: { children: string }) {
  return (
    <div className="studio-title">
      <h1>{children}</h1>
      <svg aria-hidden="true" viewBox="0 0 360 74">
        <path d="M15 61h185l29-28h60M88 42h102l30-30h124" />
        <circle cx="9" cy="61" r="6" /><circle cx="295" cy="33" r="6" />
        <circle cx="82" cy="42" r="6" /><circle cx="350" cy="12" r="6" />
      </svg>
    </div>
  );
}

function Inbox() {
  return (
    <svg aria-hidden="true" viewBox="0 0 54 48">
      <path d="M2 23 10 8q1-3 5-3h24q4 0 5 3l8 15v12q0 6-6 6H8q-6 0-6-6zM2 23h13q2 0 3 2l2 3q1 1 3 1h8q2 0 3-1l2-3q1-2 3-2h13" />
    </svg>
  );
}

export function Account({ user, blocked, onLogout }: { user: AccountInfo; blocked: boolean; onLogout: () => void }) {
  return (
    <div className="studio-account">
      <nav className="studio-trail" aria-label="Đường dẫn">
        <a href="/">Trang chủ</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Tài khoản</span>
      </nav>
      <AccountTitle>Tài khoản</AccountTitle>
      {blocked && <p role="alert" className="mt-4 text-burnt">Bạn không có quyền truy cập trang này.</p>}
      <div className="studio-profile">
        <section>
          <h2><span aria-hidden="true">01</span><PersonIcon />Thông tin cá nhân</h2>
          <dl>
            <div><dt>Họ và tên</dt><dd>{user.fullName}</dd></div>
            <div><dt>Email</dt><dd>{user.email}</dd></div>
            <div><dt>Vai trò</dt><dd><span className="studio-role">{roles[user.role]}</span></dd></div>
          </dl>
        </section>
        <section>
          <h2><span aria-hidden="true">02</span><Inbox />Yêu cầu của tôi</h2>
          <div className="studio-empty">
            <div>
              <svg aria-hidden="true" viewBox="0 0 500 145">
                <path d="M18 47h70l23 24h50m-106 3h47l21 21h35M480 26h-90l-30 31h-30m103-10h-37l-30 32h-32" />
                <circle cx="12" cy="47" r="6" /><circle cx="49" cy="74" r="6" />
                <circle cx="486" cy="26" r="6" /><circle cx="439" cy="47" r="6" />
                <path strokeWidth="5" d="M250 4v20m-30-12 10 14m50-14-10 14" />
              </svg>
              <Inbox />
            </div>
            <a className="font-bold underline underline-offset-4" href="/yeu-cau">Xem danh sách và tạo phiếu →</a>
          </div>
        </section>
        {canManageShop(user.role) && <>
          <a href={dashboardPath}>
            Tổng quan
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13" /></svg>
          </a>
          <a href={adminRequestsPath}>
            Quản lý phiếu
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13" /></svg>
          </a>
          <a href={adminOrdersPath}>
            Quản lý đơn hàng
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13" /></svg>
          </a>
          <a href={adminProductsPath}>
            Quản lý sản phẩm
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13" /></svg>
          </a>
        </>}
        {user.role === "ADMIN" && (
          <a href={customersPath}>
            Danh sách khách hàng
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13" /></svg>
          </a>
        )}
        <Logout onLogout={onLogout} />
      </div>
    </div>
  );
}
