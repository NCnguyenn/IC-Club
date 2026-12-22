import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import type { AdminChange, AdminChanges } from "../../../shared/changes";
import { adminChanges } from "../auth/client";
import { useSync } from "./AdminSync";

type Resource = "orders" | "tickets" | "overview";
type Notice = { cursor: number; text: string; codes: Set<string> };

export function schedulePolling(
  run: (manual: boolean, signal: AbortSignal) => Promise<boolean>,
  pause: () => void,
  delay = 0,
) {
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  let timer: number;
  let pending: AbortController | undefined;
  let paused = false;
  const available = () => !document.hidden && navigator.onLine;

  function cancel() {
    window.clearTimeout(timer);
    pending?.abort();
    pending = undefined;
  }
  function dispose() {
    listeners.abort();
    cancel();
  }
  async function load(manual = false) {
    if (!available() || pending || listeners.signal.aborted) return;
    window.clearTimeout(timer);
    const controller = new AbortController();
    pending = controller;
    const keep = await run(manual, controller.signal);
    if (controller.signal.aborted) return;
    pending = undefined;
    if (!keep) dispose();
    else if (available()) timer = window.setTimeout(load, 60000);
  }
  function availability() {
    if (!available()) {
      paused = true;
      cancel();
      pause();
    } else if (paused) {
      paused = false;
      timer = window.setTimeout(load, 0);
    }
  }
  document.addEventListener("visibilitychange", availability, options);
  window.addEventListener("offline", availability, options);
  window.addEventListener("online", availability, options);
  if (available()) timer = window.setTimeout(load, delay);
  else availability();
  return { refresh: () => void load(true), dispose };
}

function summarize(changes: AdminChange[]): Notice | undefined {
  let cursor = 0;
  const deleted = new Set(changes.filter(item => item.kind === "delete").map(item => item.code));
  const codes = new Set<string>();
  const counts = { order: 0, ticket: 0, message: 0 };
  for (const { id, kind, code } of changes) {
    if (deleted.has(code) || !(kind === "order" || kind === "ticket" || kind === "message")) continue;
    cursor = id;
    counts[kind]++;
    codes.add(code);
  }
  const text = [
    counts.order && counts.order + " đơn hàng mới",
    counts.ticket && counts.ticket + " phiếu mới",
    counts.message && counts.message + " tin nhắn mới",
  ].filter(Boolean).join(" · ");
  return text ? { text, cursor, codes } : undefined;
}

// Chỉ chuyển mốc sau khi lấy đủ thay đổi và trang đang xem. Ghi trong lúc tải
// trang sẽ được xử lý ở lượt kế tiếp, kể cả khi trang đã nhìn thấy dữ liệu đó.
export async function syncAdminPage<T extends { cursor: number }>(
  resource: Resource, after: number | undefined, cached: T | undefined,
  read: () => Promise<T | null>, feed: (after: number) => Promise<AdminChanges | null>,
) {
  const changes: AdminChange[] = [];
  // Giá và trạng thái ẩn của sản phẩm không có trong luồng thông báo. Tổng quan
  // đọc dữ liệu mỗi lượt và chỉ hỏi thêm danh sách sự kiện nếu mốc đã đổi.
  const overview = resource === "overview" ? await read() : undefined;
  if (overview === null) return null;
  let cursor = after;
  while (cursor !== undefined && cursor !== overview?.cursor) {
    const batch = await feed(cursor);
    if (!batch) return null;
    for (const event of batch.changes) {
      if (!Number.isSafeInteger(event.id) || event.id <= cursor) throw new Error();
      changes.push(event);
      cursor = event.id;
    }
    if (cursor !== batch.cursor || (batch.more && !batch.changes.length)) throw new Error();
    if (!batch.more) break;
  }
  const stale = changes.some(({kind}) => (kind === "order" || kind === "order-status") === (resource === "orders"));
  const data = overview ?? (!cached || stale ? await read() : cached);
  if (!data) return null;
  cursor ??= data.cursor;
  if (!Number.isSafeInteger(cursor) || cursor < 0) throw new Error();
  return { data, cursor, notice: summarize(changes) };
}

type Snapshot<K, T> = {
  key?: K;
  data?: T;
  updated: string;
  error: boolean;
  offline: boolean;
  busy: boolean;
  notice?: Notice;
};

export function useAdminPolling<K, T extends { cursor: number }>(
  resource: Resource, account: string, key: K, read: (key: K, signal: AbortSignal) => Promise<T | null>,
  onDenied: () => void, delay = 0,
) {
  const [state, setState] = useState<Snapshot<K,T>>({
    updated: "", error: false, offline: !navigator.onLine, busy: true,
  });
  const clock = useRef<ReturnType<typeof schedulePolling> | null>(null);
  const cursor = useRef<number | undefined>(undefined);
  const {setUpdated} = useSync();
  const deny = useEffectEvent(onDenied);
  const current = useEffectEvent(() => state.key === key ? state.data : undefined);

  // Ẩn ngay dữ liệu cũ khi Activity tạm ngưng. Chỉ khởi động lịch sau
  // khi React hoàn tất lượt gắn thử trong StrictMode.
  useLayoutEffect(() => () => {
    clock.current?.dispose();
    setState(old => ({ updated: old.updated, busy: true, error: false, offline: !navigator.onLine }));
  }, [key]);

  useEffect(() => {
    function reset(error: boolean) {
      setState(old => ({ key, updated: old.updated, error, offline: !navigator.onLine, busy: false }));
    }
    const poll = schedulePolling(async (manual, signal) => {
      const cached = manual ? undefined : current();
      setState(old => ({ ...old, busy: true, error: false, offline: false }));
      try {
        const result = await syncAdminPage(resource, cursor.current, cached,
          () => read(key, signal), after => adminChanges(account, after, signal));
        if (signal.aborted) return false;
        if (!result) {
          reset(false);
          deny();
          return false;
        }
        cursor.current = result.cursor;
        const updated = new Date().toLocaleTimeString("vi-VN", {
          hour:"2-digit", minute:"2-digit", hourCycle:"h23", timeZone:"Asia/Ho_Chi_Minh",
        });
        setUpdated(updated);
        setState(old => ({
          key, data:result.data, updated, busy:false, offline:false, error:false,
          notice: result.notice ?? (result.data === cached ? old.notice : undefined),
        }));
      } catch {
        if (!signal.aborted) reset(true);
      }
      return true;
    }, () => reset(false), delay);
    clock.current = poll;
    return () => {
      clock.current = null;
      poll.dispose();
    };
  }, [resource, account, key, read, delay, setUpdated]);

  return {
    ...state,
    data:state.key === key ? state.data : undefined,
    refresh: () => clock.current?.refresh(),
    dismiss: () => setState(old => ({ ...old, notice: undefined })),
  };
}
