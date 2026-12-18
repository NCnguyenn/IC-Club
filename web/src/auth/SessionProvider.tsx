import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Customers } from "../admin/Customers";
import { AccountLayout } from "./AccountLayout";
import { Landing } from "../pages/Landing";
import { Account } from "../pages/Account";
import { Login } from "../pages/Login";
import { api, customersPath, showAccount, showLogin, type AccountInfo, type Credentials, type MemberChanges } from "./client";

const isHome = () => location.pathname === "/" || location.pathname === "/index.html";

type Session =
  | { state: "landing" | "checking" | "offline" | "unavailable" | "signingOut" | "signOutError" }
  | { state: "guest"; message?: string }
  | { state: "active"; user: AccountInfo; profileTag: string | null; needsMemberProfile: boolean; expires: number; page: ReturnType<typeof showAccount> };

export function SessionProvider() {
  const [session, setSession] = useState<Session>({ state: "checking" });
  const pending = useRef<AbortController | null>(null);
  const channel = useRef<BroadcastChannel | null>(null);
  const leaving = useRef(false);

  const begin = useCallback(() => {
    pending.current?.abort();
    pending.current = new AbortController();
    return pending.current.signal;
  }, []);

  const clear = useCallback(() => {
    pending.current?.abort();
    leaving.current = false;
    showLogin(true);
    setSession({ state: "guest" });
  }, []);

  const check = useCallback(async function checkSession(source: "local" | "broadcast" | "denied" = "local") {
    if (leaving.current) return;
    const signal = begin();
    setSession({ state: "checking" });
    if (document.hidden) return;
    function waitForNetwork() {
      if (location.pathname !== customersPath || navigator.onLine) return false;
      setSession({ state: "offline" });
      window.addEventListener("online", () => void checkSession(source), { once: true, signal });
      return true;
    }
    if (waitForNetwork()) return;
    try {
      const data = await api("/api/me", signal);
      if (signal.aborted) return;
      const expires = Date.parse(data?.expiresAt);
      if (!data || data.user?.emailVerified !== true || expires <= Date.now()) {
        if (source !== "broadcast") channel.current?.postMessage("expired");
        if (isHome()) {
          document.title = "BTEC IC Club · Cần Thơ";
          setSession({ state: "landing" });
          return;
        }
        const reason = location.pathname === "/dang-nhap" && new URLSearchParams(location.search).get("loi");
        const message = reason === "google" ? "Chưa thể đăng nhập bằng Google. Vui lòng thử lại."
          : reason === "mat-khau" ? "Hãy đăng nhập bằng mật khẩu qua tab Ban Chủ nhiệm." : undefined;
        showLogin();
        setSession({ state: "guest", message });
        return;
      }
      if (!data.user || !Number.isFinite(expires)) throw new Error();
      const needsMemberProfile = data.needsMemberProfile === true && data.user.role === "CUSTOMER" && data.user.accountType !== "MEMBER";
      const page = needsMemberProfile ? "account" : showAccount(data.user.role, source === "denied");
      if (needsMemberProfile) document.title = "Hồ sơ Thành viên · BTEC IC Club";
      setSession({ state: "active", user: data.user, profileTag: data.profileTag, needsMemberProfile, expires, page });
    } catch {
      if (!signal.aborted && !waitForNetwork()) setSession({ state: isHome() ? "landing" : "unavailable" });
    }
  }, [begin]);

  async function authenticate(credentials: Credentials, formSignal: AbortSignal) {
    const signal = AbortSignal.any([formSignal, begin()]);
    await api("/api/auth", signal, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });
    if (signal.aborted) return;
    channel.current?.postMessage("changed");
    await check();
  }

  async function updateMember(changes: MemberChanges) {
    if (session.state !== "active") return;
    const signal = begin();
    const result = await api("/api/me", signal, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", ...(session.profileTag && { "If-Match": session.profileTag }) },
      body: JSON.stringify(changes),
    });
    if (signal.aborted) return;
    channel.current?.postMessage(result ? "changed" : "expired");
    await check("broadcast");
  }

  async function logout() {
    leaving.current = true;
    const signal = begin();
    setSession({ state: "signingOut" });
    channel.current?.postMessage("leaving");
    try {
      await api("/api/me", signal, { method: "DELETE" });
      if (signal.aborted) return;
      clear();
      channel.current?.postMessage("logout");
    } catch {
      if (signal.aborted) return;
      setSession({ state: "signOutError" });
      channel.current?.postMessage("signOutError");
    }
  }

  const guestForm = useEffectEvent(() => session.state === "guest" || session.state === "landing");

  useEffect(() => {
    const events = new BroadcastChannel("btec-auth");
    channel.current = events;
    events.onmessage = ({ data }) => {
      if (data === "logout") clear();
      if (data === "leaving" || data === "signOutError") {
        pending.current?.abort();
        leaving.current = true;
        setSession({ state: data === "leaving" ? "signingOut" : "signOutError" });
      }
      if (data === "changed" || (data === "expired" && !guestForm())) {
        if (data === "changed") leaving.current = false;
        void check("broadcast");
      }
    };

    // Xóa DOM trước khi trình duyệt có thể lưu trang vào bfcache.
    const hide = () => {
      if (leaving.current) return;
      pending.current?.abort();
      flushSync(() => setSession({ state: "checking" }));
    };
    const recheck = () => void check();
    const navigate = () => {
      if (!(isHome() && guestForm())) recheck();
    };
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) recheck();
    };
    const visibility = () => {
      if (guestForm()) return;
      if (document.hidden) hide();
      else recheck();
    };
    window.addEventListener("pagehide", hide);
    window.addEventListener("pageshow", restore);
    window.addEventListener("popstate", navigate);
    document.addEventListener("visibilitychange", visibility);
    // Chỉ kiểm tra phiên của lần gắn còn hiệu lực khi StrictMode gắn lại component.
    const initial = window.setTimeout(check, 0);
    return () => {
      window.clearTimeout(initial);
      pending.current?.abort();
      events.close();
      window.removeEventListener("pagehide", hide);
      window.removeEventListener("pageshow", restore);
      window.removeEventListener("popstate", navigate);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [check, clear]);

  useEffect(() => {
    // Tab gửi DELETE có thể đóng trước khi kịp thông báo kết quả.
    if (session.state === "signingOut") {
      const timeout = window.setTimeout(() => setSession({ state: "signOutError" }), 21000);
      return () => window.clearTimeout(timeout);
    }
    if (session.state !== "active") return;
    const delay = Math.min(session.expires - Date.now(), 2147483647);
    const timer = window.setTimeout(check, delay);
    return () => window.clearTimeout(timer);
  }, [session, check]);

  if (session.state === "landing") return <Landing />;

  return <AccountLayout>{content()}</AccountLayout>;

  function content() {
    if (session.state === "active") {
      if (session.page === "customers") return <Customers onDenied={() => check("denied")} onLogout={logout} />;
      return <Account user={session.user} blocked={session.page === "blocked"} pending={session.needsMemberProfile}
        onSave={updateMember} onLogout={logout} />;
    }
    if (session.state === "guest") {
      return <Login message={session.message} onSubmit={authenticate} />;
    }
    if (session.state === "offline") {
      return <p role="alert">Mất kết nối mạng. Phiên đăng nhập sẽ được kiểm tra lại khi có mạng.</p>;
    }
    if (session.state === "unavailable" || session.state === "signOutError") {
      const retryLogout = session.state === "signOutError";
      return (
        <div role="alert">
          <p>{retryLogout ? "Chưa đăng xuất được. Hãy thử lại trước khi rời máy." : "Chưa thể kiểm tra phiên đăng nhập."}</p>
          <button className="primary mt-4" onClick={retryLogout ? logout : () => check()}>
            {retryLogout ? "Thử đăng xuất lại" : "Thử lại"}
          </button>
        </div>
      );
    }
    return (
      <p className="text-muted" role="status">
        {session.state === "signingOut" ? "Đang đăng xuất…" : "Đăng nhập · Đang kiểm tra phiên…"}
      </p>
    );
  }
}
