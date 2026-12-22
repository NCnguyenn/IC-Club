import { useEffect, useEffectEvent, useState } from "react";

export function useCatalog<K, T>(key: K, read: (key: K, signal: AbortSignal) => Promise<T | null>,
  onDenied: () => void, delay = 0, options: { poll?: boolean; resource?: string; reconnect?: boolean } = {}) {
  const { poll = false, resource = "sản phẩm", reconnect = poll } = options;
  const [result, setResult] = useState<{ key?: K; data?: T; error?: string; updated?: string }>();
  const [attempt, setAttempt] = useState(0);
  const deny = useEffectEvent(onDenied);

  function retry() {
    setResult(previous => ({ data: previous?.data, updated: previous?.updated }));
    setAttempt(value => value + 1);
  }

  useEffect(() => {
    const pending = new AbortController();
    const { signal } = pending;
    let timer: number;
    function fail(error: string) {
      setResult(previous => ({ key, data: previous?.data, updated: previous?.updated, error }));
    }
    function onReconnect() {
      if (!document.hidden) setAttempt(value => value + 1);
    }
    function offline() {
      pending.abort();
      window.clearTimeout(timer);
      if (reconnect) window.addEventListener("online", onReconnect, { once: true });
      fail("Mất kết nối mạng. Hãy kiểm tra kết nối rồi thử lại.");
    }
    async function load() {
      if (document.hidden) return;
      if (!navigator.onLine) return offline();
      try {
        const data = await read(key, signal);
        if (signal.aborted) return;
        if (data === null) return deny();
        const updated = new Date().toLocaleTimeString("vi-VN", {
          hour: "2-digit", minute: "2-digit", timeZone: "Asia/Ho_Chi_Minh",
        });
        setResult({ key, data, updated });
      } catch (error) {
        if (signal.aborted) return;
        fail(error instanceof Error && error.name === "NotFoundError"
          ? `Không tìm thấy ${resource}.` : `Chưa thể tải ${resource}. Vui lòng thử lại.`);
      }
      if (poll) timer = window.setTimeout(load, 60000);
    }
    timer = window.setTimeout(load, delay);
    window.addEventListener("offline", offline);
    return () => {
      pending.abort();
      window.clearTimeout(timer);
      window.removeEventListener("offline", offline);
      window.removeEventListener("online", onReconnect);
    };
  }, [key, read, attempt, delay, poll, resource, reconnect]);

  return {
    data: result?.key === key && !result?.error ? result?.data : undefined,
    error: result?.key === key ? result?.error : undefined,
    previous: result?.data,
    updated: result?.updated,
    replace: (data: T) => setResult({ key, data }),
    retry,
  };
}
