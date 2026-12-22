import { createContext, useContext, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { adminProductsPath, adminRequestsPath } from "../auth/client";

type Sync = {
  seenRef: {current: number};
  eventsRef: {current: BroadcastChannel | null};
  setUpdated: (time: string) => void;
};

const SyncContext = createContext<Sync | null>(null);
export function useSync() {
  const sync = useContext(SyncContext);
  if (!sync) throw new Error("Thiếu ngữ cảnh đồng bộ quản trị");
  return sync;
}

// Đặt ngoài Activity để tab ẩn nhận được mốc đã báo từ tab khác.
// Chỉ giữ trong RAM tới khi rời trang, mất quyền hoặc đổi phiên.
export function AdminSync({account, children, suspended, retry}: {
  account: string; children: ReactNode;
  suspended: "checking" | "offline" | "unavailable" | null;
  retry: () => void;
}) {
  const seenRef = useRef(0);
  const eventsRef = useRef<BroadcastChannel | null>(null);
  const [updated, setUpdated] = useState("");
  const value = useMemo(() => ({seenRef, eventsRef, setUpdated}), []);
  useLayoutEffect(() => {
    const channel = new BroadcastChannel("btec-bell:" + account);
    eventsRef.current = channel;
    channel.onmessage = ({data}) => {
      if (data === null && seenRef.current) channel.postMessage(seenRef.current);
      else if (Number.isSafeInteger(data)) seenRef.current = Math.max(seenRef.current, data);
    };
    channel.postMessage(null);
    return () => {
      eventsRef.current = null;
      channel.close();
    };
  }, [account]);
  return <SyncContext value={value}>
    {children}
    {suspended && <div className="shop-message" role="status">
      {suspended === "checking" ? "Đang kiểm tra phiên…" : <>
        <p>{suspended === "offline" ? "Mất kết nối mạng." : "Chưa kiểm tra được phiên."}</p>
        {(location.pathname === adminProductsPath || (location.pathname === adminRequestsPath &&
          new URLSearchParams(location.search).has("ma"))) && <p>Bản nháp vẫn được giữ trên tab này.</p>}
        {updated && <p>Cập nhật lần cuối lúc {updated}</p>}
        <button onClick={retry}>Thử lại</button>
      </>}
    </div>}
  </SyncContext>;
}
