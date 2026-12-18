import { useEffect, useEffectEvent, useState } from "react";
import { fetchCustomers } from "../auth/client";

type Customer = { fullName: string; email: string; createdAt: string } & (
  | { accountType: "CUSTOMER" }
  | { accountType: "MEMBER"; major: string; studentId: string }
);
type Result = { customers: Customer[]; page: number; pageSize: number; total: number };
const date = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Ho_Chi_Minh",
});
const button = "min-h-11 rounded-xl border border-line bg-surface px-3 font-semibold enabled:hover:border-burnt disabled:opacity-50";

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
              && (row.accountType === "CUSTOMER" || (row.accountType === "MEMBER" && typeof row.major === "string" && typeof row.studentId === "string"))
              && Number.isFinite(Date.parse(row.createdAt)))) throw new Error();
          const lastPage = Math.max(1, Math.ceil(data.total / data.pageSize));
          if (request.page > lastPage) return load(lastPage);
          snapshot = response.etag ? { etag: response.etag, data } : undefined;
          setResult(data);
        }
        setUpdated(new Date().toLocaleTimeString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" }));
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
      <nav className="mb-3 flex justify-between font-semibold text-burnt" aria-label="Tài khoản">
        <a href="/tai-khoan" className="py-3 hover:underline">Tài khoản</a>
        <button type="button" className="py-3 hover:underline" onClick={onLogout}>Đăng xuất</button>
      </nav>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1>Danh sách khách hàng</h1>
          {updated && <p className="mt-2 text-sm text-muted">Cập nhật lần cuối lúc {updated}</p>}
        </div>
        <button className="primary min-h-11 w-auto px-5" disabled={loading || result === "offline"}
          onClick={() => load(request.page)}>Làm mới</button>
      </div>
      {loading && <p role="status">Đang tải danh sách…</p>}
      {result === "offline" && <p role="alert">Mất kết nối mạng. Danh sách sẽ tự tải lại khi có mạng.</p>}
      {result === "error" && (
        <div role="alert">
          <p>Chưa thể tải danh sách khách hàng.</p>
          <button className={button + " mt-3"} disabled={loading} onClick={() => load(request.page)}>Thử lại</button>
        </div>
      )}
      {result && typeof result === "object" && (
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
      <p role="status" className="mb-3 font-semibold">{total ? total + " khách hàng" : "Chưa có khách hàng."}</p>
      {customers.length > 0 && (
        <div className="rounded-2xl border border-line bg-surface">
          <table className="w-full table-fixed text-left wrap-anywhere" aria-label="Danh sách khách hàng">
            <thead className="text-sm text-muted max-sm:sr-only">
              <tr>
                <th scope="col" className="w-[22%] p-4">Họ và tên</th>
                <th scope="col" className="p-4">Email</th>
                <th scope="col" className="w-[27%] p-4">Tư cách</th>
                <th scope="col" className="w-32 p-4">Ngày đăng ký</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line sm:border-t sm:border-line">
              {customers.map(row => (
                <tr key={row.email} className="max-sm:grid max-sm:gap-1 max-sm:p-4">
                  <th scope="row" className="font-semibold sm:p-4">{row.fullName}</th>
                  <td className="sm:p-4">{row.email}</td>
                  <td className="sm:p-4">
                    {row.accountType === "MEMBER" ? <>
                      <span className="font-semibold text-burnt">Thành viên CLB</span>
                      <span className="block text-sm">{row.major}</span>
                      <span className="block text-sm text-muted">MSSV {row.studentId}</span>
                    </> : "Khách hàng"}
                  </td>
                  <td className="text-muted tabular-nums max-sm:text-sm sm:p-4">
                    <span className="sm:hidden" aria-hidden="true">Đăng ký </span>
                    <time dateTime={row.createdAt}>{date.format(new Date(row.createdAt))}</time>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {(pages > 1 || page > 1) && (
        <nav className="mt-5 flex flex-wrap items-center justify-between gap-2 text-sm" aria-label="Phân trang">
          <button className={button} disabled={loading || page === 1} onClick={() => load(page - 1)}>Trang trước</button>
          <span className="tabular-nums">{page} / {pages}</span>
          <button className={button} disabled={loading || page >= pages} onClick={() => load(page + 1)}>Trang sau</button>
        </nav>
      )}
    </>
  );
}
