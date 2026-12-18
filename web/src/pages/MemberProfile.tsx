import { useState, type FormEvent } from "react";
import type { AccountInfo, MemberChanges } from "../auth/client";

const fields = [
  { name: "fullName", label: "Họ và tên", icon: "M5 21a7 7 0 0 1 14 0M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0" },
  { name: "major", label: "Chuyên ngành", icon: "M2 8l10-5 10 5-10 5L2 8v8m4-6v7q6 5 12 0v-7" },
  { name: "studentId", label: "MSSV", icon: "M2 4h20v16H2zM14 10h5m-5 4h4M5 16q3-5 6 0M10 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0" },
] as const;

export function MemberProfile({ user, pending, onCancel, onSave }: {
  user: AccountInfo;
  pending: boolean;
  onCancel: () => void;
  onSave: (changes: MemberChanges) => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ field?: string; message: string }>();

  async function save(changes: MemberChanges) {
    setBusy(true);
    setError(undefined);
    try {
      await onSave(changes);
    } catch (reason) {
      setError({ message: reason instanceof Error && reason.name === "Error"
        ? reason.message : "Chưa thể cập nhật. Vui lòng kiểm tra kết nối và thử lại." });
      setBusy(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "").trim();
    const changes = { fullName: value("fullName"), major: value("major"), studentId: value("studentId") };
    for (const { name, label } of fields) {
      if (!changes[name] || (name === "fullName" && changes[name] === "Khách hàng")) {
        setError({ field: name, message: "Vui lòng nhập " + label + " của bạn." });
        document.getElementById(name)?.focus();
        return;
      }
    }
    void save(changes);
  }

  return (
    <>
      <h1>Hồ sơ Thành viên</h1>
      <p className="mt-2 text-lg text-muted">
        {user.accountType === "MEMBER" ? "Cập nhật thông tin của bạn." : "Điền thông tin để tham gia CLB."}
      </p>
      <form method="post" onSubmit={submit} noValidate aria-busy={busy}>
        <fieldset disabled={busy} className="mt-6 space-y-5">
          {fields.map(({ name, label, icon }) => (
            <div key={name}>
              <label htmlFor={name} className="mb-1.5 block font-bold">{label}</label>
              <div className="relative">
                <svg className="absolute top-1/2 left-4 size-6 -translate-y-1/2" aria-hidden="true" viewBox="0 0 24 24">
                  <path d={icon} />
                </svg>
                <input id={name} name={name} required maxLength={name === "studentId" ? 40 : 120}
                  autoComplete={name === "fullName" ? "name" : "off"}
                  placeholder={"Nhập " + (name === "studentId" ? label : label.toLowerCase())}
                  defaultValue={name === "fullName" && user.fullName === "Khách hàng" ? "" : user[name] ?? ""}
                  aria-invalid={error?.field === name} aria-describedby={error?.field === name ? "profile-error" : undefined}
                  onInput={() => setError(undefined)}
                  className="w-full rounded-lg border border-muted bg-surface py-3 pr-4 pl-13 aria-invalid:border-red-700" />
              </div>
            </div>
          ))}
          {error && <p id="profile-error" role="alert" className="text-red-800">{error.message}</p>}
          <button className="primary mt-7 text-lg" type="submit">
            {busy ? "Đang cập nhật…" : "Lưu và tiếp tục"}
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5"><path d="M4 12h16m-7-7 7 7-7 7" /></svg>
          </button>
          <button className="mx-auto block min-h-11 max-w-xs font-medium underline underline-offset-4 hover:text-burnt"
            type="button" onClick={pending ? () => save({ skip: true }) : onCancel}>
            {pending ? "Bỏ qua, tiếp tục với tư cách Khách hàng" : "Hủy"}
          </button>
        </fieldset>
      </form>
    </>
  );
}
