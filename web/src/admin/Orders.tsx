import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { orderStatuses, type AdminOrderPage, type OrderStatus } from "../../../shared/orders";
import { adminOrder, listOrders, type AccountInfo, type OrderFilter } from "../auth/client";
import { useCatalog } from "../components/useCatalog";
import { currency } from "../components/ShoppingControls";
import { statusLabels } from "../orders/status";
import { OrderDetail } from "./OrderDetail";
import { OrderBadge } from "./OrderBadge";
import { useAdminPolling } from "./useAdminPolling";
import { PollActions, PollMessage, PollNotice, PollStatus } from "./NotificationToggle";
import "./admin-orders.css";

type Access = { account: AccountInfo; onDenied: () => void };
const orderOptions = { resource: "đơn hàng", reconnect: true };
const initial: OrderFilter = { q: "", page: 1, status: "" };

export function Orders({ account, onDenied }: Access) {
  const [filters, setFilters] = useState(initial);
  const [code, setCode] = useState("");
  const [previous, setPrevious] = useState("");
  function open(value: string) {
    setPrevious(value);
    setCode(value);
  }
  return <section className={"shop staff-orders" + (code ? "" : " poll-list")}>
    {code ? <SelectedOrder account={account} onDenied={onDenied} code={code} back={() => setCode("")} />
      : <OrderList account={account} onDenied={onDenied} filters={filters} change={setFilters}
        open={open} returnTo={previous} />}
  </section>;
}

function SelectedOrder({ account, code, back, onDenied }: Access & { code: string; back: () => void }) {
  const [conflict, setConflict] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const pending = useRef<AbortController | null>(null);
  // Mỗi lần xác minh lại phiên có đối tượng tài khoản mới. Chờ dữ liệu của lần đó trước khi mở thao tác.
  const read = useCallback(async (actor: AccountInfo, signal: AbortSignal) => {
    const order = await adminOrder(actor.id, code, signal);
    if (order === "conflict") throw new Error();
    return order;
  }, [code]);
  const result = useCatalog(account, read, onDenied, 0, orderOptions);
  useLayoutEffect(() => () => pending.current?.abort(), []);
  const order = result.data;
  function reload() {
    setConflict(false);
    setError("");
    result.retry();
  }
  async function update(status: OrderStatus) {
    if (!order || conflict || error || pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setSaving(true);
    setError("");
    try {
      const changed = await adminOrder(account.id, code, controller.signal, { expectedStatus: order.status, status });
      if (controller.signal.aborted) return;
      if (!changed) return onDenied();
      if (changed === "conflict") setConflict(true);
      else result.replace(changed);
    } catch {
      if (!controller.signal.aborted) setError("Chưa rõ kết quả. Hãy làm mới đơn trước khi tiếp tục.");
    } finally {
      pending.current = null;
      setSaving(false);
    }
  }
  if (!order) return <div className="shop-message">
    {result.error ? <><p role="alert">{result.error}</p><button onClick={reload}>Thử lại</button></>
      : <p role="status">Đang tải đơn hàng…</p>}
    <button className="ml-2" onClick={back}>Danh sách đơn hàng</button>
  </div>;
  return <OrderDetail key={order.status} order={order} busy={saving} error={error} conflict={conflict}
    back={back} reload={reload} update={update} />;
}

function OrderList({ account, filters, change, open, onDenied, returnTo }: Access & {
  filters: OrderFilter; change: (value: OrderFilter) => void; open: (value: string) => void; returnTo: string;
}) {
  const [delay, setDelay] = useState(0);
  const query = useMemo(() => ({ id: account.id, filters }), [account.id, filters]);
  const read = useCallback((key: typeof query, signal: AbortSignal) => listOrders(key.id, key.filters, signal), []);
  const { data, error, offline, busy, updated, notice, refresh, dismiss } =
    useAdminPolling("orders", account.id, query, read, onDenied, delay);
  const count = useRef<HTMLParagraphElement>(null);
  const restore = useRef(returnTo);
  useEffect(() => {
    if (!data || !restore.current) return;
    const row = document.getElementById("order-" + restore.current);
    (row ?? count.current)?.focus();
    restore.current = "";
  }, [data]);
  function filter(values: Partial<OrderFilter>, wait = 0) {
    setDelay(wait);
    change({ ...filters, page: 1, ...values });
  }
  function paginate(page: number) {
    count.current?.focus();
    filter({ page });
  }
  const pages = data && Math.ceil(data.total / data.pageSize);
  const active = !!(filters.q || filters.status);
  return <>
    <div className="staff-order-head">
      <div className="shop-heading">
        <p>Ban Chủ nhiệm</p>
        <h1>Quản lý đơn hàng<span aria-hidden="true">.</span></h1>
      </div>
      <PollActions account={account.id} busy={busy} offline={offline} refresh={refresh} notice={notice}/>
      <div className="shop-controls">
        <label>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
          <input type="search" aria-label="Tìm đơn hàng" autoComplete="off" maxLength={300} value={filters.q}
            placeholder="Tìm mã đơn, tên, điện thoại, địa chỉ" onChange={e => filter({q: e.target.value}, 350)} />
        </label>
        <select value={filters.status} aria-label="Trạng thái"
          onChange={e => filter({ status: e.target.value as OrderFilter["status"] })}>
          <option value="">Tất cả trạng thái</option>
          {orderStatuses.map(key => <option key={key} value={key}>{statusLabels[key]}</option>)}
        </select>
      </div>
    </div>
    {notice && <PollNotice text={notice.text} dismiss={dismiss}/>}
    {error || offline ? <PollMessage offline={offline} error={error} resource="đơn hàng" updated={updated} retry={refresh}/> :
    <div className="shop-results">
      <p ref={count} tabIndex={-1} role="status">{data ? data.total + " đơn hàng" : !error && "Đang tải đơn hàng…"}</p>
      {active && <button onClick={() => filter(initial)}>Xóa bộ lọc</button>}
      {data && <PollStatus updated={updated}/>}
    </div>}
    {data && (data.orders.length
      ? <OrderTable rows={data.orders} changed={notice?.codes} open={code => {
          if (filters.page !== data.page) change({ ...filters, page: data.page });
          open(code);
        }} />
      : <p className="shop-message">{active ? "Không tìm thấy đơn hàng." : "Chưa có đơn hàng."}</p>)}
    {data && pages && pages > 1 ? <nav className="studio-pagination" aria-label="Phân trang">
      <button disabled={data.page === 1} onClick={() => paginate(data.page - 1)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 12H2m8-8-8 8 8 8" /></svg>Trang trước
      </button>
      <span>{data.page} / {pages}</span>
      <button disabled={data.page >= pages} onClick={() => paginate(data.page + 1)}>Trang sau
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12h20m-8-8 8 8-8 8" /></svg>
      </button>
    </nav> : null}
  </>;
}

const placed = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

function OrderTable({ rows, open, changed }: { rows: AdminOrderPage["orders"]; open: (code: string) => void; changed?: Set<string> }) {
  return <table className="order-table" aria-label="Đơn hàng">
    <thead><tr>
      <th>Mã đơn</th><th>Người nhận</th><th>Cách nhận</th><th>Tiền hàng</th><th>Trạng thái</th>
      <th><span className="sr-only">Thao tác</span></th>
    </tr></thead>
    <tbody>{rows.map(row => {
      const parts = Object.fromEntries(placed.formatToParts(new Date(row.createdAt)).map(x => [x.type, x.value]));
      return <tr key={row.code}>
        <th scope="row">{row.code}{changed?.has(row.code) && <span className="poll-dot" role="img" aria-label="Vừa cập nhật"/>}
          <time dateTime={row.createdAt}>{parts.day}.{parts.month} · {parts.hour}:{parts.minute}</time>
        </th>
        <td>{row.name}</td>
        <td>{row.method === "delivery" ? "Giao tận nơi" : "Nhận tại CLB"}</td>
        <td>{currency(row.total)}</td>
        <td><OrderBadge status={row.status} /></td>
        <td><button id={"order-" + row.code} aria-label={"Chi tiết " + row.code} onClick={() => open(row.code)}>
          <span>Chi tiết</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12h20m-8-8 8 8-8 8" /></svg>
        </button></td>
      </tr>;
    })}</tbody>
  </table>;
}
