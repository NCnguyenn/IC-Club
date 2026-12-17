import { useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import type { Credentials } from "../auth/client";

type LoginProps = {
  message?: string;
  onSubmit: (credentials: Credentials) => Promise<void>;
};

type Field = "name" | "email" | "password" | "confirm";

const labels = { name: "Họ và tên", email: "Email", password: "Mật khẩu", confirm: "Nhập lại mật khẩu" };
const paths = {
  name: "M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2 M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
  email: "M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2 M3 6l9 7 9-7",
  password: "M7 10V7a5 5 0 0 1 10 0v3 M6 10h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2 M12 15v2",
};

function Input({ field, register, error }: { field: Field; register: boolean; error?: string }) {
  const [visible, setVisible] = useState(false);
  const secret = field === "password" || field === "confirm";
  const autoComplete = secret ? (register ? "new-password" : "current-password") : field;
  const hint = register && field === "password";
  return (
    <div>
      <label className="mb-1.5 block text-sm font-semibold" htmlFor={field}>{labels[field]}</label>
      <div className="relative">
        <svg aria-hidden="true" className="absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" viewBox="0 0 24 24">
          <path d={paths[field === "confirm" ? "password" : field]} />
        </svg>
        <input
          className="w-full rounded-xl border border-[#c7bfb4] bg-surface py-3 pr-4 pl-12 text-base placeholder:text-stone-500 aria-invalid:border-red-700"
          id={field} name={field} autoComplete={autoComplete} required
          type={secret && !visible ? "password" : field === "email" ? "email" : "text"}
          minLength={secret ? 15 : undefined} maxLength={secret ? 128 : field === "email" ? 254 : 120}
          aria-invalid={Boolean(error)} aria-describedby={error || hint ? field + "-help" : undefined}
          placeholder={field === "email" ? "ban@example.com" : field === "name" ? "Nguyễn Văn An" : undefined}
          style={secret ? { paddingRight: "3.5rem" } : undefined}
        />
        {secret && (
          <button type="button" className="absolute inset-y-0 right-0 w-12 rounded-lg text-muted hover:text-ink"
            aria-label={(visible ? "Ẩn " : "Hiện ") + labels[field].toLowerCase()}
            onClick={() => setVisible(!visible)}>
            <svg className="mx-auto size-5" aria-hidden="true" viewBox="0 0 24 24">
              <path d="M2 12Q12-4 22 12 12 28 2 12Z" />
              <circle cx="12" cy="12" r="3" />
              {visible && <path d="M3 3l18 18" />}
            </svg>
          </button>
        )}
      </div>
      {(error || hint) && <p id={field + "-help"} className={error ? "mt-1 text-sm text-red-800" : "mt-1 text-sm text-muted"}
        role={error ? "alert" : undefined}>{error || "Dùng ít nhất 15 ký tự."}</p>}
    </div>
  );
}

export function Login({ message, onSubmit }: LoginProps) {
  const [register, setRegister] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [invalid, setInvalid] = useState<{ field: Field; error: string }>();
  const [error, setError] = useState("");
  const title = register ? "Tạo tài khoản" : "Đăng nhập";
  const fields: Field[] = register ? ["name", "email", "password", "confirm"] : ["email", "password"];

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");
    const fail = (field: Field, error: string) => {
      setInvalid({ field, error });
      document.getElementById(field)?.focus();
    };
    setError("");
    setInvalid(undefined);
    if (register && !name) return fail("name", "Vui lòng nhập họ và tên.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("email", "Vui lòng nhập email hợp lệ.");
    if ([...password].length < 15) return fail("password", "Mật khẩu cần ít nhất 15 ký tự.");
    if (register && password !== data.get("confirm")) return fail("confirm", "Mật khẩu nhập lại không khớp.");

    setSubmitting(true);
    try {
      await onSubmit(register ? { action: "register", name, email, password } : { action: "login", email, password });
      setRegister(false);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Chưa thể thực hiện. Vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <h1>{title}</h1>
      <p className="mt-2 text-base text-muted">{register
        ? "Dùng email và mật khẩu để tạo tài khoản khách."
        : "Xem thông tin CLB, cửa hàng và yêu cầu của bạn."}</p>
      {message && !register && <p role="status" className="mt-4 rounded-lg bg-accent/15 p-3 text-sm">{message}</p>}
      <form key={title} onSubmit={submit} noValidate aria-busy={submitting} className="mt-7 space-y-4">
        {fields.map(field => <Input key={field} field={field} register={register}
          error={invalid?.field === field ? invalid.error : undefined} />)}
        {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
        <button className="primary mt-2" type="submit" disabled={submitting}>
          {submitting ? "Đang xử lý…" : title}
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5"><path d="M4 12h16m-7-7 7 7-7 7" /></svg>
        </button>
      </form>
      <p className="mt-4 text-center text-[0.95rem] text-muted">
        {register ? "Đã có tài khoản?" : "Chưa có tài khoản?"}{" "}
        <button type="button" className="min-h-11 font-bold text-burnt hover:underline" disabled={submitting}
          onClick={() => {
            setInvalid(undefined);
            setError("");
            // Đặt tiêu điểm ngay khi đổi form, trước khi người dùng có thể nhập vào ô khác.
            flushSync(() => setRegister(!register));
            document.getElementById(register ? "email" : "name")?.focus();
          }}>
          {register ? "Đăng nhập" : "Đăng ký"}
        </button>
      </p>
      <p className="mt-5 border-t border-line pt-4 text-center text-sm text-muted">
        Bản dùng thử · Chỉ sử dụng thông tin thử nghiệm.
      </p>
    </>
  );
}
