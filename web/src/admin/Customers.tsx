import { useEffect, useEffectEvent, useState } from "react";
import { fetchCustomers } from "../auth/client";
import { Icon } from "../pages/TicketParts";
import { AdminPage, AdminPagination, Avatar, type AdminPageProps } from "./AdminList";

type Customer = { fullName: string; email: string; createdAt: string };
type Result = { customers: Customer[]; page: number; pageSize: number; total: number };
const date = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Ho_Chi_Minh",
});

export function Customers({ user, onDenied, onLogout }: AdminPageProps) {
  const [request, setRequest] = useState({ page: 1 });
  const [result, setResult] = useState<Result | "offline" | "error" | null>(null);
  const [loading, setLoading] = useState(true);
  const [updated, setUpdated] = useState("");
  const deny = useEffectEvent(onDenied);

  function load(page: number) {
    setLoading(true);
    setResult(null);
    setRequest({ page });
  }

  useEffect(() => {
    let pending: AbortController | undefined;
    let snapshot: { etag: string; data: Result } | undefined;
    let timer: number;
    async function read() {
      if (document.hidden || pending) return;
      if (!navigator.onLine) return stop();
      pending = new AbortController();
      const { signal } = pending;
      setLoading(true);
      try {
        const response = await fetchCustomers(request.page, signal, snapshot?.etag ?? null);
        if (signal.aborted) return;
        if (response === null) {
          snapshot = undefined;
          setResult(null);
          deny();
          return;
        }
        if (response === "unchanged") {
          if (!snapshot) throw new Error();
          setResult(snapshot.data);
        } else {
          const { data } = response;
          if (!Array.isArray(data.customers) || data.page !== request.page || data.pageSize !== 10
            || !Number.isSafeInteger(data.total) || data.total < 0 || data.customers.length > data.pageSize
            || !data.customers.every((row: Customer) => typeof row?.fullName === "string"
              && typeof row.email === "string" && typeof row.createdAt === "string"
              && Number.isFinite(Date.parse(row.createdAt)))) throw new Error();
          const lastPage = Math.max(1, Math.ceil(data.total / data.pageSize));
          if (request.page > lastPage) return load(lastPage);
          snapshot = response.etag ? { etag: response.etag, data } : undefined;
          setResult(data);
        }
        setUpdated(new Date().toLocaleTimeString("vi-VN", {
          hour: "2-digit", minute: "2-digit", timeZone: "Asia/Ho_Chi_Minh",
        }));
      } catch {
        if (signal.aborted) return;
        setResult("error");
      }
      pending = undefined;
      setLoading(false);
      timer = window.setTimeout(read, 60000);
    }
    function cancel() {
      window.clearTimeout(timer);
      pending?.abort();
      pending = undefined;
    }
    function stop() {
      cancel();
      setResult("offline");
      setLoading(false);
      window.addEventListener("online", read, { once: true });
    }
    timer = window.setTimeout(read, 0);
    window.addEventListener("offline", stop);
    return () => {
      cancel();
      snapshot = undefined;
      window.removeEventListener("offline", stop);
      window.removeEventListener("online", read);
    };
  }, [request]);

  const data = typeof result === "object" ? result : null;
  const offline = result === "offline";
  return <AdminPage user={user} onLogout={onLogout} busy={loading} offline={offline} refresh={() => load(request.page)}>
    <div className="admin-list-head directory-head">
      <div>
        <h1>Danh sách khách hàng<span aria-hidden="true">.</span></h1>
        <p>
          {loading ? <span role="status">Đang tải danh sách…</span>
            : data && data.total > 0 && <strong role="status">{data.total} khách hàng</strong>}
          {updated && <span>Cập nhật lúc {updated}</span>}
        </p>
      </div>
      <span><Icon name="lock"/>Chỉ Admin chính</span>
    </div>
    {offline && <div className="admin-empty" role="alert">
      <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 3l18 18M2 9l3-2m3-2q7-2 14 4M5 13q2-2 5-2m4 0 5 2M9 16q3-2 6 0m-3 4h.1"/></svg>
      <h2>Mất kết nối mạng</h2><p>Danh sách sẽ tự tải lại khi có mạng.</p>
    </div>}
    {result === "error" && <div className="admin-empty" role="alert">
      <Icon name="info"/><h2>Chưa thể tải danh sách khách hàng.</h2>
      <button disabled={loading} onClick={()=>load(request.page)}><Icon name="refresh"/>Thử lại</button>
    </div>}
    {data && (data.total === 0 ?
      <div className="admin-empty" role="status"><Icon name="user"/><h2>Chưa có khách hàng.</h2>
        <p>Khách hàng sẽ xuất hiện tại đây sau khi đăng ký.</p>
      </div> : <>
        <table className="admin-directory" aria-label="Danh sách khách hàng">
          <thead><tr><th scope="col">Họ và tên</th><th scope="col">Email</th><th scope="col">Ngày đăng ký</th></tr></thead>
          <tbody>{data.customers.map(({fullName, email, createdAt}) =>
            <tr key={email}>
              <th scope="row"><Avatar name={fullName}/><span>{fullName}</span></th>
              <td>{email}</td>
              <td>
                <svg aria-hidden="true" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4m8-4v4M3 10h18"/></svg>
                <time dateTime={createdAt}>{date.format(new Date(createdAt))}</time>
              </td>
            </tr>)}</tbody>
        </table>
        <AdminPagination data={data} change={load} busy={loading} unit="khách hàng"/>
      </>)}
  </AdminPage>;
}
