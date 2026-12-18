import { useState } from "react";
import { MemberProfile } from "./MemberProfile";
import { customersPath, type AccountInfo, type MemberChanges } from "../auth/client";

const roles = { CUSTOMER: "Khách hàng", SUB_ADMIN: "Phó Admin", ADMIN: "Admin chính" };

export function Account({ user, blocked, pending, onSave, onLogout }: {
  user: AccountInfo;
  blocked: boolean;
  pending: boolean;
  onSave: (changes: MemberChanges) => Promise<void>;
  onLogout: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const member = user.accountType === "MEMBER";
  if (editing || pending) {
    return <MemberProfile user={user} pending={pending} onCancel={() => setEditing(false)} onSave={onSave} />;
  }
  return (
    <>
      <div className="flex items-center gap-4">
        <a href="/tai-khoan" aria-label="Tài khoản của tôi" className="rounded-full bg-accent/20 p-3 text-burnt hover:bg-accent/35">
          <svg aria-hidden="true" className="size-7" viewBox="0 0 24 24">
            <circle cx="12" cy="7" r="4" /><path d="M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2" />
          </svg>
        </a>
        <h1>Tài khoản</h1>
      </div>
      {blocked && <p role="alert" className="mt-4 text-burnt">Bạn không có quyền truy cập trang này.</p>}
      <dl className="mt-7 space-y-4 border-y border-line py-6 wrap-anywhere">
        <div><dt>Họ và tên</dt><dd>{user.fullName}</dd></div>
        <div><dt>Email</dt><dd>{user.email}</dd></div>
        <div><dt>Tư cách</dt><dd>{member ? "Thành viên CLB" : "Khách hàng"}</dd></div>
        {member && <>
          <div><dt>Chuyên ngành</dt><dd>{user.major}</dd></div>
          <div><dt>MSSV</dt><dd>{user.studentId}</dd></div>
        </>}
        <div><dt>Vai trò</dt><dd>{roles[user.role]}</dd></div>
      </dl>
      {user.role === "CUSTOMER" && (
        <button type="button" className="mt-2 min-h-11 font-semibold text-burnt underline underline-offset-4"
          onClick={() => setEditing(true)}>
          {member ? "Cập nhật hồ sơ Thành viên" : "Trở thành Thành viên CLB"}
        </button>
      )}
      <section className="my-7">
        <h2 className="text-xl font-bold">Yêu cầu của tôi</h2>
        <p className="mt-2 text-muted">Bạn chưa có yêu cầu nào.</p>
      </section>
      {user.role === "ADMIN" && (
        <a href={customersPath} className="mb-3 flex min-h-13 items-center justify-center rounded-xl border border-burnt font-bold text-burnt hover:bg-accent/10">
          Danh sách khách hàng
        </a>
      )}
      <button type="button" className="primary" onClick={onLogout}>
        Đăng xuất
        <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24">
          <path d="M10 3H4v18h6m-1-9h12m-5-5 5 5-5 5" />
        </svg>
      </button>
    </>
  );
}
