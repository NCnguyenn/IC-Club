import { Activity, Suspense, useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Studio } from "../layout/Studio";
import { AdminSync } from "../admin/AdminSync";
import { AccountLayout } from "./AccountLayout";
import { Landing } from "../pages/Landing";
import { takeInitialSession } from "./start";
import { Login } from "../pages/Login";
import { adminOrdersPath, adminProductsPath, adminRequestsPath, api, contentPage, customersPath, dashboardPath, showAccount, showLogin, type AccountInfo, type Credentials } from "./client";

const isHome = () => location.pathname === "/" || location.pathname === "/index.html";

function discardDemoShopping() {
  try {
    for (const key of Object.keys(localStorage)) {
      if (/^btec-ic-shop-(?:(?:cart|buyer)-v1$|favorite:)/.test(key)) localStorage.removeItem(key);
    }
  } catch {
    // Trình duyệt chặn bộ nhớ cục bộ. Ứng dụng chỉ đọc giỏ và yêu thích qua API.
  }
}

type Session =
  | { state: "landing" | "checking" | "offline" | "unavailable" | "signingOut" | "signOutError" }
  | { state: "guest"; message?: string }
  | { state: "active"; user: AccountInfo; expires: number; page: ReturnType<typeof showAccount> };

export function SessionProvider() {
  const [session, setSession] = useState<Session>({ state: "checking" });
  const [suspended, setSuspended] = useState<"checking" | "offline" | "unavailable" | null>(null);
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

  const check = useCallback(async function checkSession(source: "initial" | "local" | "broadcast" | "denied" | "resume" = "local") {
    if (leaving.current) return;
    const signal = begin();
    if (source !== "resume") setSession({ state: "checking" });
    if (document.hidden) return;
    function waitForNetwork() {
      if (![dashboardPath, customersPath, adminProductsPath, adminOrdersPath, adminRequestsPath].includes(location.pathname) || navigator.onLine) return false;
      if (source === "resume") setSuspended("offline");
      else setSession({ state: "offline" });
      window.addEventListener("online", () => void checkSession(source), { once: true, signal });
      return true;
    }
    if (waitForNetwork()) return;
    try {
      const initial = source === "initial" ? takeInitialSession(signal) : undefined;
      const data = await (initial ?? api("/api/me", signal));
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
      const page = showAccount(data.user.role, source === "denied");
      setSuspended(null);
      setSession({ state: "active", user: data.user, expires, page });
    } catch {
      if (!signal.aborted && !waitForNetwork()) {
        if (source === "resume") setSuspended("unavailable");
        else setSession({ state: isHome() ? "landing" : "unavailable" });
      }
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
  const editing = useEffectEvent(() => session.state === "active" && (
    session.page === "dashboard" || session.page === "adminRequests" ||
    (session.page === "tickets" && new URLSearchParams(location.search).has("ma")) ||
    session.page === "adminOrders" || session.page === "custom" || session.page === "support" ||
    (session.page === "adminProducts" && (suspended || document.querySelector(".product-editor"))) ||
    (session.page === "shop" && (suspended || document.querySelector(".receive, .order-complete")))
  ));
  const onSamePage = useEffectEvent(() => session.state === "active"
    && contentPage(location.pathname) === session.page);

  useEffect(() => {
    discardDemoShopping();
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
      if (location.pathname === "/cua-hang" && editing()) {
        flushSync(() => setSuspended("checking"));
        void check("resume");
        return;
      }
      if (!onSamePage() && !(isHome() && guestForm())) recheck();
    };
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) recheck();
    };
    const visibility = () => {
      if (guestForm()) return;
      // Giữ bản nháp trong bộ nhớ khi đổi tab. pagehide và thay đổi phiên vẫn gỡ toàn bộ Studio.
      if (editing()) {
        if (document.hidden) {
          pending.current?.abort();
          flushSync(() => setSuspended("checking"));
        } else void check("resume");
        return;
      }
      if (document.hidden) hide();
      else recheck();
    };
    window.addEventListener("pagehide", hide);
    window.addEventListener("pageshow", restore);
    window.addEventListener("popstate", navigate);
    document.addEventListener("visibilitychange", visibility);
    // Chỉ kiểm tra phiên của lần gắn còn hiệu lực khi StrictMode gắn lại component.
    const initial = window.setTimeout(() => check("initial"), 0);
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
    // Biểu mẫu không tải danh sách định kỳ. Kiểm tra lại quyền mà không đổi phiên bản đang sửa.
    const refresh = () => {
      if (editing() && !suspended && !document.hidden && navigator.onLine) void check("resume");
    };
    const interval = session.page === "adminProducts" ? window.setInterval(refresh, 60000) : undefined;
    if (interval) window.addEventListener("online", refresh);
    const delay = Math.min(session.expires - Date.now(), 2147483647);
    const timer = window.setTimeout(check, delay);
    return () => {
      window.clearTimeout(timer);
      window.clearInterval(interval);
      window.removeEventListener("online", refresh);
    };
  }, [session, check, suspended]);

  if (session.state === "landing") return <Landing />;
  if (session.state === "checking" && typeof location !== "undefined" && contentPage(location.pathname)) {
    return <p id="noi-dung" role="status" className="p-8 text-center">BTEC IC Club · Đang kiểm tra phiên…</p>;
  }
  if (session.state === "active") {
    const studio = <Suspense fallback={<p id="noi-dung" role="status" className="p-8 text-center">Đang tải trang…</p>}>
      <Studio key={session.user.id + ":" + session.user.role} user={session.user}
        page={session.page} onLogout={logout} onDenied={() => check("denied")}
        onNavigate={path => {
          history.pushState(null, "", path);
          if (session.expires <= Date.now()) return void check();
          setSession({ ...session, page: showAccount(session.user.role, false) });
          document.getElementById("noi-dung")?.focus({ preventScroll: true });
          window.scrollTo({ top: 0, behavior: "instant" });
        }} />
    </Suspense>;
    const admin = ["dashboard", "adminProducts", "adminOrders", "adminRequests", "customers"].includes(session.page);
    if (!admin && !["shop", "custom", "support", "tickets"].includes(session.page)) return studio;
    const key = session.user.id + ":" + session.user.role;
    const activity = session.page === "customers" ? studio :
      <Activity key={key} mode={suspended ? "hidden" : "visible"}>{studio}</Activity>;
    if (admin) {
      return <AdminSync key={key} account={session.user.id} suspended={suspended} retry={() => check("resume")}>
        {activity}
      </AdminSync>;
    }
    return <>{activity}
      {suspended && <div className="shop-message" role="status">
        {suspended === "checking" ? "Đang kiểm tra phiên…" : <>
          <p>{suspended === "offline" ? "Mất kết nối mạng." : "Chưa kiểm tra được phiên."} Bản nháp vẫn được giữ trên tab này.</p>
          <button onClick={() => check("resume")}>Thử lại</button>
        </>}
      </div>}
    </>;
  }

  return <AccountLayout>{content()}</AccountLayout>;

  function content() {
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
