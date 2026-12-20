import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

export const title = "BTEC IC Club";
export const body = "Có cập nhật mới.";

function unavailable() {
  if (typeof Notification !== "function" || !Notification.requestPermission) return "Trình duyệt chưa hỗ trợ thông báo";
  return Notification.permission === "denied" ? "Trình duyệt đã chặn thông báo" : "";
}

export function useNotifications(account: string, cursor?: number) {
  const [enabled, setEnabled] = useState(false);
  const [reason, setReason] = useState(unavailable);
  const [hint, setHint] = useState(false);
  const session = useRef<{events: BroadcastChannel; key: string; asking: boolean} | null>(null);
  const seen = useRef(cursor ?? 0);

  useLayoutEffect(() => {
    const controller = new AbortController();
    const {signal} = controller;
    const events = new BroadcastChannel("btec-bell:" + account);
    const active = {events, key:"", asking:false};
    session.current = active;
    // Đồng bộ mốc trong RAM, kể cả khi một tab đã đóng thanh thông báo.
    events.onmessage = ({data}) => {
      if (data === null && seen.current) events.postMessage(seen.current);
      else if (Number.isSafeInteger(data)) seen.current = Math.max(seen.current, data);
    };
    events.postMessage(null);
    // Chỉ lưu lựa chọn bật theo tài khoản. Không lưu ID, mốc hay nội dung thay đổi.
    void crypto.subtle?.digest("SHA-256", new TextEncoder().encode(account)).then(hash => {
      if (signal.aborted) return;
      active.key = "btec-bell-" + btoa(String.fromCharCode(...new Uint8Array(hash)));
      function read() {
        try {
          setEnabled(localStorage.getItem(active.key) === "on" && window.Notification?.permission === "granted");
        } catch { /* Khi bộ nhớ bị chặn, chỉ dùng lựa chọn trên tab hiện tại. */ }
      }
      read();
      window.addEventListener("storage", e => {
        if (!e.key || e.key === active.key) read();
      }, {signal});
    }).catch(() => { /* Không có khóa riêng cho tài khoản thì không lưu. */ });
    return () => {
      session.current = null;
      events.close();
      controller.abort();
    };
  }, [account]);

  const choose = useCallback((value: boolean) => {
    setEnabled(value);
    const key = session.current?.key;
    if (!key) return;
    try {
      if (value) localStorage.setItem(key, "on");
      else localStorage.removeItem(key);
    } catch { /* Không yêu cầu quyền truy cập bộ nhớ cục bộ. */ }
  }, []);

  const fallback = useCallback(() => {
    choose(false);
    setReason(unavailable() || "Không thể hiển thị thông báo trình duyệt");
    setHint(true);
  }, [choose]);

  async function enable() {
    const active = session.current;
    if (!active || active.asking) return;
    active.asking = true;
    try {
      const permission = Notification.permission === "default"
        ? await Notification.requestPermission() : Notification.permission;
      if (session.current !== active) return;
      if (permission === "granted") choose(true);
      else if (permission === "denied") fallback();
    } catch {
      if (session.current === active) fallback();
    } finally {
      active.asking = false;
    }
  }

  useEffect(() => {
    if (!cursor || cursor <= seen.current) return;
    seen.current = cursor;
    if (!enabled) return;
    const controller = new AbortController();
    const {signal} = controller;
    function show() {
      const active = session.current;
      if (!active || signal.aborted || document.hidden || !navigator.onLine) return;
      if (window.Notification?.permission !== "granted") return fallback();
      try {
        const notification = new Notification(title, {body, tag:"btec-updates"});
        notification.onerror = () => {
          if (!signal.aborted && active === session.current) fallback();
        };
        active.events.postMessage(cursor);
      } catch {
        return fallback();
      }
      // Giữ khóa cho mốc hiện tại để các tab đang mở không báo trùng.
      return new Promise<void>(resolve => signal.addEventListener("abort", () => resolve(), {once:true}));
    }
    if (navigator.locks) {
      void navigator.locks.request("btec-bell:" + account + ":" + cursor, {ifAvailable:true},
        lock => lock ? show() : undefined).catch(()=>{ if (!signal.aborted) fallback(); });
    } else void show();
    return () => controller.abort();
  }, [account, cursor, enabled, fallback]);

  return {enabled, reason, hint, setHint, enable, disable: () => choose(false)};
}
