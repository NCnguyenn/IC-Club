import { lazy, useEffect, useEffectEvent, useState } from "react";
import type { ClubData } from "../../../shared/club";
import { api, contentPage, type AccountInfo, type showAccount } from "../auth/client";
import { Account } from "../pages/Account";
import { Home } from "../pages/Home";
import { Footer, Header } from "./Header";

function unavailable() {
  return <div className="p-8 text-center">
    <p role="alert">Chưa tải được trang. Kiểm tra kết nối và thử lại.</p>
    <button type="button" className="primary mt-4" onClick={() => location.reload()}>Tải lại trang</button>
  </div>;
}

const failedPage = () => ({ default: unavailable });
const Dashboard = lazy(() => import("../admin/Dashboard").then(m => ({ default: m.Dashboard }), failedPage));
const Customers = lazy(() => import("../admin/Customers").then(m => ({ default: m.Customers }), failedPage));
const Products = lazy(() => import("../admin/Products").then(m => ({ default: m.Products }), failedPage));
const Orders = lazy(() => import("../admin/Orders").then(m => ({ default: m.Orders }), failedPage));
const Requests = lazy(() => import("../admin/Requests").then(m => ({ default: m.Requests }), failedPage));
const Shop = lazy(() => import("../pages/Shop").then(m => ({ default: m.Shop }), failedPage));
const CustomRequest = lazy(() => import("../pages/CustomRequest").then(m => ({ default: m.CustomRequest }), failedPage));
const Support = lazy(() => import("../pages/Support").then(m => ({ default: m.Support }), failedPage));
const MyRequests = lazy(() => import("../pages/MyRequests").then(m => ({ default: m.MyRequests }), failedPage));

type StudioProps = {
  user: AccountInfo;
  page: ReturnType<typeof showAccount>;
  onLogout: () => void;
  onDenied: () => void;
  onNavigate: (path: string) => void;
};

const anchorsByPage: Partial<Record<StudioProps["page"], string>> = {
  about: "article, #doi-ngu, #hanh-trinh",
  achievements: "#bang-vinh-danh, #giai-tap-the",
  products: "#ban-dan",
};

export function Studio({ user, page, onLogout, onDenied, onNavigate }: StudioProps) {
  const admin = page === "adminProducts" || page === "adminOrders" || page === "dashboard"
    || page === "adminRequests" || page === "customers";
  const personal = admin || page === "account" || page === "blocked"
    || page === "tickets" || page === "custom" || page === "support";
  const [data, setData] = useState<ClubData>();
  const [failed, setFailed] = useState(false);
  const deny = useEffectEvent(onDenied);
  const ready = !!data;
  const shop = page === "shop";

  useEffect(() => {
    if (personal || failed) return;
    const controller = new AbortController();
    const { signal } = controller;
    let timer: number;
    async function load() {
      try {
        const result: ClubData | null = await api("/api/club", signal);
        if (signal.aborted) return;
        if (!result) return deny();
        setData(result);
        // Làm mới trước khi URL hết hạn sau 15 phút. Khi tab ẩn, toàn bộ Studio được gỡ.
        if (!shop) timer = window.setTimeout(load, 13 * 60000);
      } catch {
        if (!signal.aborted) {
          setData(undefined);
          setFailed(true);
        }
      }
    }
    timer = window.setTimeout(load, 0);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [personal, failed, shop]);

  useEffect(() => {
    if (!ready) return;
    const anchors = anchorsByPage[page];
    if (!anchors) return;
    const target = document.getElementById(location.hash.slice(1));
    if (target?.matches(anchors)) {
      target.focus({ preventScroll: true });
      target.scrollIntoView();
    }
  }, [page, ready]);

  if (page === "dashboard") return <Dashboard account={user} onDenied={onDenied} onLogout={onLogout} />;
  if (page === "adminOrders") return <Orders account={user} onDenied={onDenied} onLogout={onLogout} />;
  if (page === "adminProducts") return <Products account={user} onDenied={onDenied} onLogout={onLogout} />;
  if (page === "adminRequests") return <Requests user={user} onDenied={onDenied} onLogout={onLogout} />;
  if (page === "customers") return <Customers user={user} onDenied={onDenied} onLogout={onLogout} />;

  const content = () => {
    if (page === "custom") return <CustomRequest user={user} onDenied={onDenied} />;
    if (page === "support") return <Support user={user} onDenied={onDenied} />;
    if (page === "tickets") return <MyRequests user={user} onDenied={onDenied} />;
    if (page === "shop") return <Shop user={user} pickupAddress={data?.pickupAddress} onDenied={onDenied} />;
    if (page === "account" || page === "blocked") return <Account user={user} blocked={page === "blocked"} onLogout={onLogout} />;
    if (failed) return (
      <div className="mx-auto max-w-lg px-5 py-20 text-center" role="alert">
        <p>Chưa thể tải thông tin CLB. Vui lòng kiểm tra kết nối.</p>
        <button className="primary mt-4" onClick={() => setFailed(false)}>Thử lại</button>
      </div>
    );
    return <Home page={page} data={data} />;
  };

  return (
    <div className="studio" onClick={event => {
      // Chỉ đổi cách trình bày cùng dữ liệu CLB đang có trong phiên này.
      if (!ready || shop || document.hidden || event.defaultPrevented || event.button !== 0
        || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return;
      const link = (event.target as Element).closest("a[href]");
      if (!(link instanceof HTMLAnchorElement) || link.target || link.hasAttribute("download")
        || link.origin !== location.origin || link.pathname === location.pathname || link.search
        || !contentPage(link.pathname)) return;
      event.preventDefault();
      onNavigate(link.pathname + link.hash);
    }}>
      <Header key={page} page={page} user={user} onLogout={onLogout} hasContact={!!data} />
      <main id="noi-dung" tabIndex={-1}>{content()}</main>
      <Footer data={data} />
    </div>
  );
}
