import { useEffect, useEffectEvent, useState } from "react";
import { fetchCustomers } from "../auth/client";
import { AccountTitle, Logout } from "../pages/Account";

type Customer = { fullName: string; email: string; createdAt: string };
type Result = { customers: Customer[]; page: number; pageSize: number; total: number };
const date = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Ho_Chi_Minh",
});

export function Customers({ onDenied, onLogout }: { onDenied: () => void; onLogout: () => void }) {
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

  return (
    <section className="customers">
      <nav className="studio-trail" aria-label="Đường dẫn">
        <a href="/">
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m2 11 10-9 10 9M4 10v12h6v-7h4v7h6V10" /></svg>
          Trang chủ
        </a>
        <span aria-hidden="true">/</span>
        <a href="/tai-khoan">
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M21 12H3m7-7-7 7 7 7" /></svg>
          Tài khoản
        </a>
        <Logout onLogout={onLogout} />
      </nav>
      <AccountTitle>Danh sách khách hàng</AccountTitle>
      <div className="studio-refresh">
        {updated && <p>Cập nhật lần cuối lúc {updated}</p>}
        <button disabled={loading || result === "offline"} onClick={() => load(request.page)}>
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M22 8a10 10 0 1 0-1 10M22 2v6h-6" />
          </svg>
          Làm mới
        </button>
        {loading && <p role="status">Đang tải danh sách…</p>}
        {result && typeof result === "object" && (
          <p role="status">{result.total ? result.total + " khách hàng" : "Chưa có khách hàng."}</p>
        )}
      </div>
      {result === "offline" && <p role="alert">Mất kết nối mạng. Danh sách sẽ tự tải lại khi có mạng.</p>}
      {result === "error" && (
        <div role="alert">
          <p>Chưa thể tải danh sách khách hàng.</p>
          <button className="mt-3" disabled={loading} onClick={() => load(request.page)}>Thử lại</button>
        </div>
      )}
      {result && typeof result === "object" && result.customers.length > 0 && (
        <CustomerTable data={result} loading={loading} load={load} />
      )}
    </section>
  );
}

function CustomerTable({ data, loading, load }: { data: Result; loading: boolean; load: (page: number) => void }) {
  const { page, customers, total, pageSize } = data;
  const pages = Math.ceil(total / pageSize);
  return (
    <>
      <table className="w-full table-fixed text-left wrap-anywhere" aria-label="Danh sách khách hàng">
        <thead className="max-sm:sr-only">
          <tr>
            <th scope="col" className="w-[31%]">Họ và tên</th>
            <th scope="col" className="w-[36%]">Email</th>
            <th scope="col">Ngày đăng ký</th>
          </tr>
        </thead>
        <tbody>
          {customers.map(({ fullName, email, createdAt }) => (
            <tr key={email} className="max-sm:grid">
              <th scope="row">{fullName}</th>
              <td>{email}</td>
              <td>
                <span className="sm:hidden" aria-hidden="true">Đăng ký </span>
                <time dateTime={createdAt}>{date.format(new Date(createdAt))}</time>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {(pages > 1 || page > 1) && (
        <nav className="studio-pagination" aria-label="Phân trang">
          <button disabled={loading || page === 1} onClick={() => load(page - 1)}>
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m15 5-7 7 7 7" /></svg>
            Trang trước
          </button>
          <span>{page} / {pages}</span>
          <button disabled={loading || page >= pages} onClick={() => load(page + 1)}>
            Trang sau
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7" /></svg>
          </button>
        </nav>
      )}
    </>
  );
}
