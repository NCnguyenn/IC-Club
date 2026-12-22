import { api, safeDestination } from "./client";

export const hero = import.meta.env.PROD ? "/assets/hero-1536.webp" : "/assets/hero.jpg";
export const heroSet = import.meta.env.PROD ? "/assets/hero-800.webp 800w, /assets/hero-1536.webp 1536w" : undefined;
export const heroSizes = "(max-width: 767px) 100vw, 75vw";

function prepare() {
  if (!import.meta.env.PROD || typeof document === "undefined" || document.hidden || !navigator.onLine) return;
  const path = location.pathname;
  if (path !== "/dang-nhap" && path !== "/dang-nhap.html" && safeDestination(path) !== path) return;

  if (path === "/" || path === "/index.html") {
    const link = document.createElement("link");
    link.rel = "preload";
    link.as = "image";
    link.imageSrcset = heroSet ?? "";
    link.imageSizes = heroSizes;
    link.href = hero;
    link.fetchPriority = "high";
    document.head.append(link);
  }

  // Bỏ kết quả nếu người dùng rời tab hoặc phiên đổi trước khi React gắn xong.
  const controller = new AbortController();
  const events = new BroadcastChannel("btec-auth");
  const cancel = () => {
    pending = undefined;
    controller.abort();
  };
  const cleanup = () => {
    events.close();
    window.removeEventListener("pagehide", cancel);
    document.removeEventListener("visibilitychange", cancel);
    clearTimeout(timer);
  };
  const timer = window.setTimeout(cancel, 5000);
  events.onmessage = cancel;
  window.addEventListener("pagehide", cancel);
  document.addEventListener("visibilitychange", cancel);
  controller.signal.addEventListener("abort", cleanup, { once: true });
  const result = api("/api/me", controller.signal).catch(() => undefined);
  return { controller, result, cleanup };
}

let pending = prepare();

export function takeInitialSession(signal: AbortSignal) {
  const first = pending;
  pending = undefined;
  if (!first || first.controller.signal.aborted) return;
  first.cleanup();
  signal.addEventListener("abort", () => first.controller.abort(), { once: true });
  return first.result.then(value => {
    if (value === undefined) throw new Error("Chưa thể kiểm tra phiên.");
    return value;
  });
}
