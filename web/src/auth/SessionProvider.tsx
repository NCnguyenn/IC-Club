import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Account } from "../pages/Account";
import { Login } from "../pages/Login";
import { api, showAccount, showLogin, type AccountInfo, type Credentials } from "./client";

type Session =
  | { state: "checking" | "unavailable" | "signingOut" | "signOutError" }
  | { state: "guest"; message?: string }
  | { state: "active"; user: AccountInfo; expires: number };

export function SessionProvider() {
  const [session, setSession] = useState<Session>({ state: "checking" });
  const pending = useRef<AbortController | null>(null);
  const channel = useRef<BroadcastChannel | null>(null);
  const leaving = useRef(false);
  const hadSession = useRef(false);

  const begin = useCallback(() => {
    pending.current?.abort();
    pending.current = new AbortController();
    return pending.current.signal;
  }, []);

  const clear = useCallback(() => {
    pending.current?.abort();
    leaving.current = false;
    hadSession.current = false;
    showLogin(true);
    setSession({ state: "guest" });
  }, []);

  const check = useCallback(async () => {
    if (leaving.current) return;
    const signal = begin();
    setSession({ state: "checking" });
    if (document.hidden) return;
    try {
      const data = await api("/api/me", signal);
      if (signal.aborted) return;
      const expires = Date.parse(data?.expiresAt);
      if (!data || expires <= Date.now()) {
        if (hadSession.current) channel.current?.postMessage("expired");
        hadSession.current = false;
        showLogin();
        setSession({ state: "guest" });
        return;
      }
      if (!data.user || !Number.isFinite(expires)) throw new Error();
      hadSession.current = true;
      showAccount();
      setSession({ state: "active", user: data.user, expires });
    } catch {
      if (!signal.aborted) setSession({ state: "unavailable" });
    }
  }, [begin]);

  async function authenticate(credentials: Credentials) {
    const signal = begin();
    try {
      const data = await api("/api/auth", signal, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });
      if (signal.aborted) return;
      if (data.verificationRequired || data.loginRequired) {
        setSession({ state: "guest", message: data.verificationRequired
          ? "Vui lòng xác minh email trước khi đăng nhập."
          : "Đã tiếp nhận đăng ký. Bạn có thể đăng nhập bằng mật khẩu vừa tạo." });
        return;
      }
      channel.current?.postMessage("changed");
      await check();
    } catch (error) {
      if (signal.aborted) return;
      if (error instanceof Error && error.name === "Error") throw error;
      throw new Error("Chưa kết nối được máy chủ. Kiểm tra mạng và thử lại.", { cause: error });
    }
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

  const guestForm = useEffectEvent(() => session.state === "guest");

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
      if (data === "changed") {
        leaving.current = false;
        void check();
      }
      if (data === "expired" && !guestForm()) {
        hadSession.current = false;
        void check();
      }
    };

    // Xóa DOM trước khi trình duyệt có thể lưu trang vào bfcache.
    const hide = () => {
      if (leaving.current) return;
      pending.current?.abort();
      flushSync(() => setSession({ state: "checking" }));
    };
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) void check();
    };
    const visibility = () => {
      if (guestForm()) return;
      if (document.hidden) hide();
      else void check();
    };
    window.addEventListener("pagehide", hide);
    window.addEventListener("pageshow", restore);
    window.addEventListener("popstate", check);
    document.addEventListener("visibilitychange", visibility);
    // Chỉ kiểm tra phiên của lần gắn còn hiệu lực khi StrictMode gắn lại component.
    const initial = window.setTimeout(check, 0);
    return () => {
      window.clearTimeout(initial);
      pending.current?.abort();
      events.close();
      window.removeEventListener("pagehide", hide);
      window.removeEventListener("pageshow", restore);
      window.removeEventListener("popstate", check);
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

  if (session.state === "active") return <Account user={session.user} onLogout={logout} />;
  if (session.state === "guest") {
    return <Login message={session.message} onSubmit={authenticate} />;
  }
  if (session.state === "unavailable" || session.state === "signOutError") {
    const retryLogout = session.state === "signOutError";
    return (
      <div role="alert">
        <p>{retryLogout ? "Chưa đăng xuất được. Hãy thử lại trước khi rời máy." : "Chưa thể kiểm tra phiên đăng nhập."}</p>
        <button className="primary mt-4" onClick={retryLogout ? logout : check}>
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
