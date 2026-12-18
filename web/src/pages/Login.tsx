import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { api, googleUrl, type AccountInfo, type Credentials } from "../auth/client";
import { StaffPassword } from "./StaffPassword";

type LoginProps = {
  message?: string;
  onSubmit: (credentials: Credentials, signal: AbortSignal) => Promise<void>;
};

type Step = "guest" | "verify" | "staff" | "request" | "reset";
type Field = "email" | "otp" | "password" | "confirm";
type AccountType = AccountInfo["accountType"];
const tabs = { guest: "Khách / Thành viên", staff: "Ban Chủ nhiệm" };
const actions = {
  guest: "Gửi mã OTP", verify: "Xác minh", staff: "Đăng nhập", request: "Gửi mã OTP", reset: "Lưu mật khẩu",
};
const textButton = "mx-auto flex min-h-11 items-center justify-center gap-2 text-center font-medium underline underline-offset-4 hover:text-burnt";

function GuestOptions({ accountType, onChange, busy }: {
  accountType: AccountType;
  onChange: (value: AccountType) => void;
  busy: boolean;
}) {
  return (
    <>
      <fieldset className="grid grid-cols-2 gap-2 sm:gap-3">
        <legend className="sr-only">Tư cách đăng nhập</legend>
        {(["CUSTOMER", "MEMBER"] as const).map(type => (
          <label key={type} className="flex min-h-12 cursor-pointer items-center gap-2 rounded-lg border border-muted/60 bg-surface p-2 text-sm leading-tight font-bold has-checked:border-accent has-checked:bg-accent/15 min-[360px]:p-3 min-[360px]:text-base">
            <input type="radio" className="size-5 shrink-0 accent-burnt" name="accountType" value={type}
              checked={accountType === type} onChange={() => onChange(type)} />
            {type === "CUSTOMER" ? "Khách hàng" : "Thành viên CLB"}
          </label>
        ))}
      </fieldset>
      <a className="flex min-h-13 items-center justify-center gap-3 rounded-lg border border-ink bg-white text-lg font-bold hover:bg-surface"
        href={busy ? undefined : googleUrl(accountType)} aria-disabled={busy}>
        <svg className="size-6 stroke-none" viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#4285f4" d="M22.6 12.25q0-1.05-.2-2H12v4.1h5.95a5 5 0 0 1-2.2 3.3l3.45 2.7c2.1-1.95 3.4-4.8 3.4-8.1" />
          <path fill="#34a853" d="M12 23q4.4 0 7.2-2.65l-3.45-2.7a6.7 6.7 0 0 1-10-3.55l-3.6 2.75A11 11 0 0 0 12 23" />
          <path fill="#fbbc05" d="M5.75 14.1a6.6 6.6 0 0 1 0-4.2l-3.6-2.75a11 11 0 0 0 0 9.7z" />
          <path fill="#ea4335" d="M12 5.3q2.5 0 4.25 1.7l3.2-3A11 11 0 0 0 2.15 7.15l3.6 2.75A6.6 6.6 0 0 1 12 5.3" />
        </svg>
        Tiếp tục với Google
      </a>
      <div className="flex items-center gap-4 text-muted">
        <span className="h-px grow bg-muted/50" />hoặc<span className="h-px grow bg-muted/50" />
      </div>
    </>
  );
}

export function Login({ message, onSubmit }: LoginProps) {
  const [step, setStep] = useState<Step>("guest");
  const [accountType, setAccountType] = useState<AccountType>("CUSTOMER");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<{ field?: Field; text: string }>();
  const [notice, setNotice] = useState(message);
  const [busy, setBusy] = useState("");
  const pending = useRef<AbortController | null>(null);
  const code = useRef<HTMLInputElement>(null);
  const entry = step === "guest" || step === "staff";
  const setup = step === "request" || step === "reset";
  const title = setup ? "Đặt mật khẩu" : step === "verify" ? "Xác minh email" : "Đăng nhập";

  useEffect(() => () => pending.current?.abort(), []);

  function move(next: Step, focus: string, status = "") {
    pending.current?.abort();
    pending.current = null;
    flushSync(() => {
      setBusy("");
      setError(undefined);
      setNotice(status);
      setStep(next);
    });
    document.getElementById(focus)?.focus();
  }

  function selectTab(tab: keyof typeof tabs) {
    if (step === tab) return;
    setEmail("");
    move(tab, tab);
  }

  function fail(text: string, field?: Field) {
    setError({ text, field });
    if (field) document.getElementById(field)?.focus();
  }

  async function submit(form?: FormData) {
    if (pending.current) return;
    const resend = !form;
    const sending = resend || step === "guest" || step === "request";
    const password = String(form?.get("password") ?? "");
    const otp = String(form?.get("otp") ?? "");
    setNotice("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Vui lòng nhập email hợp lệ.", "email");
    if (!sending && !entry && !/^[0-9]{6}$/.test(otp)) return fail("Mã OTP cần đủ 6 chữ số.", "otp");
    if (!sending && (step === "staff" || step === "reset")) {
      if ([...password].length < 8 || password.length > 128) return fail("Mật khẩu cần từ 8 đến 128 ký tự.", "password");
      if (step === "reset" && password !== form.get("confirm")) return fail("Mật khẩu nhập lại không khớp.", "confirm");
    }

    const controller = new AbortController();
    pending.current = controller;
    const { signal } = controller;
    setError(undefined);
    setBusy(sending ? "Đang gửi mã…" : "Đang xử lý…");
    try {
      if (sending) {
        await api("/api/auth-otp-send", signal, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, purpose: setup ? "forget-password" : "sign-in" }),
        });
        if (signal.aborted) return;
        if (code.current) code.current.value = "";
        move(setup ? "reset" : "verify", "otp", resend ? "Đã tiếp nhận yêu cầu gửi lại mã." : "");
      } else if (step === "reset") {
        await api("/api/auth", signal, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "staff-reset-password", email, otp, password }),
        });
        if (!signal.aborted) move("staff", "password", "Đã lưu mật khẩu. Vui lòng đăng nhập lại.");
      } else if (step === "staff") {
        await onSubmit({ action: "staff-login", email, password }, signal);
      } else {
        await onSubmit({ action: "verify-otp", email, otp, accountType }, signal);
      }
    } catch (reason) {
      if (signal.aborted) return;
      flushSync(() => setBusy(""));
      if (reason instanceof Error && reason.name === "OtpError") fail(reason.message, "otp");
      else if (reason instanceof Error && reason.name === "Error") fail(reason.message);
      else fail("Chưa kết nối được máy chủ. Kiểm tra mạng và thử lại.");
    } finally {
      if (!signal.aborted) {
        setBusy("");
        pending.current = null;
      }
    }
  }

  const resend = <button type="button" className={textButton} onClick={() => submit()} disabled={!!busy}>Gửi lại mã</button>;
  return (
    <>
      <h1 className="text-4xl font-extrabold sm:text-5xl">{title}</h1>
      {setup && <p className="mt-2 text-lg font-medium text-muted">Ban Chủ nhiệm CLB</p>}
      {entry && (
        <div role="tablist" aria-label="Nhóm đăng nhập" className="mt-4 grid grid-cols-[1.1fr_1fr] border-b border-muted/40">
          {(["guest", "staff"] as const).map(tab => (
            <button key={tab} id={tab} role="tab" aria-selected={step === tab} tabIndex={step === tab ? 0 : -1}
              aria-controls="login-panel" onClick={() => selectTab(tab)}
              onKeyDown={event => {
                if (event.key === "Home") selectTab("guest");
                else if (event.key === "End") selectTab("staff");
                else if (event.key === "ArrowLeft" || event.key === "ArrowRight") selectTab(tab === "guest" ? "staff" : "guest");
                else return;
                event.preventDefault();
              }}
              className="min-h-12 border-b-4 border-transparent text-sm font-semibold text-muted aria-selected:border-accent aria-selected:font-bold aria-selected:text-ink min-[360px]:text-base lg:text-lg">
              {tabs[tab]}
            </button>
          ))}
        </div>
      )}
      {notice && <p role={notice === message ? "alert" : "status"} className="mt-4 rounded-lg bg-accent/15 p-3 text-sm">{notice}</p>}
      <div id="login-panel" role={entry ? "tabpanel" : undefined} aria-labelledby={entry ? step : undefined}>
        <form key={step} method="post" aria-label={title} noValidate aria-busy={!!busy}
          onInput={() => setError(undefined)}
          onSubmit={event => { event.preventDefault(); void submit(new FormData(event.currentTarget)); }}>
          <fieldset disabled={!!busy} className="mt-5 min-w-0 space-y-4">
            {step === "guest" && <GuestOptions accountType={accountType} onChange={setAccountType} busy={!!busy} />}
            {entry || step === "request" ? (
              <div>
                <label className="mb-1.5 block font-bold" htmlFor="email">Email</label>
                <div className="relative">
                  <svg aria-hidden="true" className="absolute top-1/2 left-4 size-5 -translate-y-1/2" viewBox="0 0 24 24">
                    <path d="M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2 M3 6l9 7 9-7" />
                  </svg>
                  <input className="w-full rounded-lg border border-muted bg-surface py-3 pr-4 pl-12 placeholder:text-muted aria-invalid:border-red-700"
                    id="email" name="email" type="email" autoComplete="email" placeholder="ban@example.com" maxLength={254}
                    required value={email} onChange={event => setEmail(event.target.value)}
                    aria-invalid={error?.field === "email"} aria-describedby={error?.field === "email" ? "error" : undefined} />
                </div>
                {error?.field === "email" && <p role="alert" id="error" className="mt-1 text-sm text-red-800">{error.text}</p>}
              </div>
            ) : (
              <div>
                <label htmlFor="otp" className={setup ? "font-bold" : "sr-only"}>Mã OTP</label>
                <p id="otp-help" className={setup ? "sr-only" : "text-lg wrap-anywhere"}>Nhập mã 6 chữ số từ email <strong>{email}</strong>.</p>
                {/* Dùng một ô để dán cả mã, chừa nửa ô cho khoảng cách sau chữ số cuối. */}
                <div className="relative mt-3 grid grid-cols-6 overflow-clip rounded-lg [container-type:inline-size] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-burnt">
                  <input id="otp" name="otp" ref={code} type="text" inputMode="numeric" autoComplete="one-time-code"
                    pattern="[0-9]{6}" maxLength={6} required aria-invalid={error?.field === "otp"}
                    aria-describedby={error?.field === "otp" ? "otp-help error" : "otp-help"}
                    className="peer absolute inset-0 h-full w-[calc(100%+100cqw/12)] font-mono text-2xl font-bold outline-none [text-indent:calc((100cqw/6-1ch)/2)] [letter-spacing:calc(100cqw/6-1ch)]" />
                  {Array.from({ length: 6 }, (_, i) => <span key={i} aria-hidden="true"
                    className="mx-1 h-13 rounded-lg border border-muted bg-surface peer-aria-invalid:border-red-700" />)}
                </div>
                {error?.field === "otp" && <p role="alert" id="error" className="mt-2 text-red-800">{error.text}</p>}
                {setup && resend}
              </div>
            )}
            {(step === "staff" || step === "reset") && <StaffPassword reset={setup} error={error} />}
            {error && !error.field && <p role="alert" className="text-red-800">{error.text}</p>}
            <button type="submit" className="primary text-xl" disabled={!!busy}>
              {busy || actions[step]}
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5"><path d="M4 12h16m-7-7 7 7-7 7" /></svg>
            </button>
          </fieldset>
          <div className="mt-3">
            {step === "verify" && resend}
            {step === "staff" && <button type="button" className={textButton} onClick={() => move("request", "email")}>
              Đặt mật khẩu lần đầu hoặc quên mật khẩu
            </button>}
            {(step === "verify" || step === "reset") && <button type="button" className={textButton}
              onClick={() => move(setup ? "request" : "guest", "email")}><span aria-hidden="true">←</span> Đổi email</button>}
            {setup && <button type="button" className={textButton} onClick={() => move("staff", "email")}>Quay lại đăng nhập</button>}
            {entry && <a href="/" className={textButton + " text-muted"}><span aria-hidden="true">←</span> Về trang giới thiệu</a>}
          </div>
        </form>
      </div>
    </>
  );
}
