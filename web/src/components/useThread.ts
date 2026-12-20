import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import type { ThreadData } from "../../../shared/requests";
import { threadRequest, type ThreadAccess, type ThreadAction } from "../auth/client";

// Không nối hai đoạn rời nhau nếu có quá một trang tin mới kể từ lần đọc trước.
function combine(current: ThreadData | undefined, incoming: ThreadData, older: boolean): ThreadData {
  if (!current) return incoming;
  if (older) {
    return { ...current, messages: [...incoming.messages, ...current.messages], hasOlder: incoming.hasOlder };
  }
  const start = current.messages.findIndex(m => m.id === incoming.messages[0]?.id);
  if (start <= 0) return incoming;
  return { ...incoming, messages: [...current.messages.slice(0,start), ...incoming.messages], hasOlder: current.hasOlder };
}

export function useThread(access: ThreadAccess, onDenied: () => void) {
  const [data, setData] = useState<ThreadData>();
  const [missing, setMissing] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<ThreadAction["type"]>();
  const [draft, setDraft] = useState("");
  const [retry, setRetry] = useState<{body:string; requestId:string}>();
  const lastAttempt = useRef<{body:string; requestId:string} | undefined>(undefined);
  const pending = useRef<AbortController | null>(null);

  async function run(action: ThreadAction, background = false) {
    if (pending.current || missing || document.hidden) return;
    const controller = new AbortController();
    pending.current = controller;
    const { signal } = controller;
    setBusy(action.type);
    if (!background) setError("");
    if (action.type === "send") setRetry(action.message);
    try {
      let result;
      try {
        result = await threadRequest(access, action, signal);
      } catch (error) {
        if (signal.aborted || action.type !== "delete") throw error;
        // Có thể máy chủ đã xóa. Không để lộ dữ liệu cũ hoặc tự động gửi lại DELETE.
        setData(undefined);
        setError("Chưa xác nhận được kết quả xóa. Hãy kiểm tra lại phiếu.");
        result = await threadRequest(access, {type:"read"}, signal);
      }
      if (signal.aborted) return;
      if (result && result !== "missing" && "error" in result && result.conflict && action.type !== "send") {
        setError("Phiếu đã thay đổi. Hãy kiểm tra lại trước khi xác nhận.");
        setData(undefined);
        result = await threadRequest(access, {type:"read"}, signal);
        if (signal.aborted) return;
      }
      if (!result || result === "missing") {
        setData(undefined);
        lastAttempt.current = undefined;
        setDraft("");
        setRetry(undefined);
        setMissing(true);
        if (!result) onDenied();
        return;
      }
      if (action.type === "send") setRetry(undefined);
      if ("error" in result) {
        setError(result.error);
        return;
      }
      if (action.type === "send") {
        lastAttempt.current = undefined;
        setDraft("");
      }
      const response = result;
      setData(old => combine(old, response, action.type === "read" && !!action.before));
      if (background) setError("");
    } catch {
      if (signal.aborted) return;
      if (action.type !== "send") setError("Chưa thể cập nhật phiếu. Vui lòng thử lại.");
    } finally {
      if (!signal.aborted) {
        pending.current = null;
        setBusy(undefined);
      }
    }
  }

  const refresh = useEffectEvent(() => {
    if (!document.hidden && navigator.onLine) void run({type:"read"},true);
  });

  useEffect(() => {
    if (missing) return;
    function offline() {
      pending.current?.abort();
      pending.current = null;
      setBusy(undefined);
      setData(undefined);
      setError("Mất kết nối mạng. Hãy kiểm tra kết nối rồi thử lại.");
    }
    const start = window.setTimeout(refresh, 0);
    window.addEventListener("offline", offline);
    window.addEventListener("online", refresh);
    return () => {
      window.clearTimeout(start);
      window.removeEventListener("offline", offline);
      window.removeEventListener("online", refresh);
    };
  }, [missing]);

  // Activity giữ bản nháp cùng chủ, nhưng phải đọc lại phiếu trước khi hiện nội dung.
  useLayoutEffect(() => () => {
    pending.current?.abort();
    pending.current = null;
    setData(undefined);
    setBusy(undefined);
  }, []);

  useEffect(() => {
    if (!access.admin || busy || missing) return;
    const timer = window.setTimeout(refresh, 60000);
    return () => window.clearTimeout(timer);
  }, [access.admin, busy, missing, data]);

  function send() {
    const body = draft.trim();
    if (!body || pending.current) return;
    if (lastAttempt.current?.body !== body) lastAttempt.current = {requestId:crypto.randomUUID(), body};
    void run({type:"send",message:lastAttempt.current});
  }
  return { data, missing, busy, error, run, draft, setDraft, retry, send };
}
