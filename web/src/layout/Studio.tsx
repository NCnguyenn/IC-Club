import { useEffect, useEffectEvent, useState } from "react";
import type { ClubData } from "../../../shared/club";
import { Dashboard } from "../admin/Dashboard";
import { Customers } from "../admin/Customers";
import { Products } from "../admin/Products";
import { Orders } from "../admin/Orders";
import { Requests } from "../admin/Requests";
import { api, type AccountInfo, type showAccount } from "../auth/client";
import { Account } from "../pages/Account";
import { Home } from "../pages/Home";
import { Shop } from "../pages/Shop";
import { CustomRequest } from "../pages/CustomRequest";
import { Support } from "../pages/Support";
import { MyRequests } from "../pages/MyRequests";
import { Footer, Header } from "./Header";

type StudioProps = {
  user: AccountInfo;
  page: ReturnType<typeof showAccount>;
  onLogout: () => void;
  onDenied: () => void;
};

const anchorsByPage: Partial<Record<StudioProps["page"], string>> = {
  about: "article, #doi-ngu, #hanh-trinh",
  achievements: "#bang-vinh-danh, #giai-tap-the",
  products: "#ban-dan",
};

export function Studio({ user, page, onLogout, onDenied }: StudioProps) {
  const managingShop = page === "adminProducts" || page === "adminOrders" || page === "dashboard";
  const personal = page === "customers" || managingShop || page === "account" || page === "blocked"
    || page === "tickets" || page === "adminRequests" || page === "custom" || page === "support";
  const [data, setData] = useState<ClubData>();
  const [failed, setFailed] = useState(false);
  const deny = useEffectEvent(onDenied);
  const ready = !!data;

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
        if (page !== "shop") timer = window.setTimeout(load, 13 * 60000);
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
  }, [personal, failed, page]);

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

  const content = () => {
    if (page === "custom") return <CustomRequest user={user} onDenied={onDenied} />;
    if (page === "support") return <Support user={user} onDenied={onDenied} />;
    if (page === "tickets") return <MyRequests user={user} onDenied={onDenied} />;
    if (page === "adminRequests") return <Requests user={user} onDenied={onDenied} />;
    if (page === "shop") return <Shop user={user} pickupAddress={data?.pickupAddress} onDenied={onDenied} />;
    if (page === "customers") return <Customers onDenied={onDenied} onLogout={onLogout} />;
    if (page === "account" || page === "blocked") return <Account user={user} blocked={page === "blocked"} onLogout={onLogout} />;
    if (failed) return (
      <div className="mx-auto max-w-lg px-5 py-20 text-center" role="alert">
        <p>Chưa thể tải thông tin CLB. Vui lòng kiểm tra kết nối.</p>
        <button className="primary mt-4" onClick={() => setFailed(false)}>Thử lại</button>
      </div>
    );
    if (!data) return <p role="status" className="py-20 text-center">Đang tải thông tin CLB…</p>;
    return <Home page={page} data={data} />;
  };

  return (
    <div className="studio">
      <Header page={managingShop ? "shop" : page} user={user} onLogout={onLogout} hasContact={!!data} />
      <main id="noi-dung" tabIndex={-1}>{content()}</main>
      <Footer data={data} />
    </div>
  );
}
