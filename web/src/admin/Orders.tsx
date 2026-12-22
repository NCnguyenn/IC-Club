import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { orderStatuses, type AdminOrderPage, type OrderStatus } from "../../../shared/orders";
import { adminOrder, listOrders, type AccountInfo, type OrderFilter } from "../auth/client";
import { useCatalog } from "../components/useCatalog";
import { currency } from "../components/ShoppingControls";
import { statusLabels } from "../orders/status";
import { OrderDetail } from "./OrderDetail";
import { OrderBadge } from "./OrderBadge";
import { useAdminPolling } from "./useAdminPolling";
import { PollActions, PollMessage, PollNotice } from "./NotificationToggle";
import { AdminWorkspace, type WorkspaceProps } from "./AdminWorkspace";
import "./admin-orders.css";

type Access = { account: AccountInfo; onDenied: () => void; onLogout: () => void };
type OrderView = WorkspaceProps & Pick<Access, "onDenied">;
const orderOptions = { resource: "đơn hàng", reconnect: true };
const initial: OrderFilter = { q: "", page: 1, status: "" };

export function Orders(props: Access) {
  const [collapsed, setCollapsed] = useState(false);
  const workspace = { ...props, collapsed, toggle: () => setCollapsed(value => !value) };
  const [filters, setFilters] = useState<OrderFilter>(() =>
    new URLSearchParams(location.search).get("status") === "PENDING" ? {...initial, status:"PENDING"} : initial);
  const [code, setCode] = useState(() => {
    const value = new URLSearchParams(location.search).get("ma") ?? "";
    return /^DH-\d{4,10}$/.test(value) ? value : "";
  });
  const [previous, setPrevious] = useState("");
  function open(value: string) {
    setPrevious(value);
    setCode(value);
  }
  return code ? <SelectedOrder {...workspace} code={code} back={() => {
    const url = new URL(location.href);
    url.searchParams.delete("ma");
    history.replaceState(null, "", url);
    setCode("");
  }} />
    : <OrderList {...workspace} filters={filters} change={setFilters} open={open} returnTo={previous} />;
}

function SelectedOrder({ code, back, onDenied, ...workspace }: OrderView & { code: string; back: () => void }) {
  const { account } = workspace;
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
  return <AdminWorkspace {...workspace} online={!!order} controls={
    <PollActions orderView="detail" account={account.id} busy={saving || (!order && !result.error)} offline={!navigator.onLine} refresh={reload} />
  }>
    {!order ? <div className="shop-message">
      {result.error ? <><p role="alert">{result.error}</p><button onClick={reload}>Thử lại</button></>
        : <p role="status">Đang tải đơn hàng…</p>}
      <button className="ml-2" onClick={back}>Danh sách đơn hàng</button>
    </div> : <OrderDetail key={order.status} order={order} busy={saving} error={error} conflict={conflict}
      back={back} reload={reload} update={update} />}
  </AdminWorkspace>;
}

function OrderList({ filters, change, open, onDenied, returnTo, ...workspace }: OrderView & {
  filters: OrderFilter; change: (value: OrderFilter) => void; open: (value: string) => void; returnTo: string;
}) {
  const { account } = workspace;
  const [delay, setDelay] = useState(0);
  const query = useMemo(() => ({ id: account.id, filters }), [account.id, filters]);
  const read = useCallback((key: typeof query, signal: AbortSignal) => listOrders(key.id, key.filters, signal), []);
  const { data, error, offline, busy, updated, notice, refresh, dismiss } =
    useAdminPolling("orders", account.id, query, read, onDenied, delay);
  const count = useRef<HTMLParagraphElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const bar = tabs.current!;
    const current = bar.querySelector<HTMLButtonElement>('[aria-pressed="true"]')!;
    const measure = () => {
      bar.style.setProperty("--tab-x", current.offsetLeft + "px");
      bar.style.setProperty("--tab-w", current.offsetWidth + "px");
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(bar);
    observer.observe(current);
    return () => observer.disconnect();
  }, [filters.status]);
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
  return <AdminWorkspace {...workspace} online={!offline && !error} controls={
    <PollActions orderView="list" account={account.id} busy={busy} offline={offline} refresh={refresh} notice={notice}/>
  }>
    <div className="order-heading">
      <div>
        <h1>Đơn hàng<span aria-hidden="true">.</span></h1>
        {!offline && !error && <p>{updated && "Cập nhật lúc " + updated + " · "}Mỗi 60 giây</p>}
      </div>
      <label className="order-search">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
        <input type="search" aria-label="Tìm đơn hàng" autoComplete="off" maxLength={300} value={filters.q}
          placeholder="Tìm mã đơn, tên, điện thoại, địa chỉ" onChange={e => filter({q: e.target.value}, 350)} />
      </label>
    </div>
    <div className="order-filters">
      <div className="order-tabs" ref={tabs} role="group" aria-label="Trạng thái">
        {(["", ...orderStatuses] as const).map(status =>
          <button key={status} aria-pressed={filters.status === status} onClick={() => filter({status})}>
            {status ? statusLabels[status] : "Tất cả"}
          </button>)}
      </div>
      <label className="order-select">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h6m5 0h7M3 17h10m5 0h3"/><circle cx="11" cy="8" r="2"/><circle cx="16" cy="17" r="2"/></svg>
        <select value={filters.status} aria-label="Trạng thái"
          onChange={e => filter({ status: e.target.value as OrderFilter["status"] })}>
          <option value="">Tất cả trạng thái</option>
          {orderStatuses.map(key => <option key={key} value={key}>{statusLabels[key]}</option>)}
        </select>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
      </label>
      <div className="order-count">
        <p ref={count} tabIndex={-1} role="status">{data ? data.total + " đơn hàng" : !error && !offline && "Đang tải…"}</p>
        {active && <button onClick={() => filter(initial)}>Xóa bộ lọc</button>}
      </div>
    </div>
    {notice && <PollNotice text={notice.text} dismiss={dismiss}/>}
    <PollMessage offline={offline} error={error} resource="đơn hàng" updated={updated} retry={refresh}/>
    {data && (data.orders.length
      ? <OrderTable rows={data.orders} changed={notice?.codes} open={code => {
          if (filters.page !== data.page) change({ ...filters, page: data.page });
          open(code);
        }} />
      : <p className="shop-message">{active ? "Không tìm thấy đơn hàng." : "Chưa có đơn hàng."}</p>)}
    {data && pages && pages > 1 ? <nav className="order-pagination" aria-label="Phân trang">
      <p>Hiển thị {(data.page - 1) * data.pageSize + 1}–{Math.min(data.total, data.page * data.pageSize)} trong {data.total} đơn hàng</p>
      <button disabled={data.page === 1} onClick={() => paginate(data.page - 1)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 12H2m8-8-8 8 8 8" /></svg>Trang trước
      </button>
      <span>{data.page} / {pages}</span>
      <button disabled={data.page >= pages} onClick={() => paginate(data.page + 1)}>Trang sau
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12h20m-8-8 8 8-8 8" /></svg>
      </button>
    </nav> : null}
  </AdminWorkspace>;
}

const placed = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

function OrderTable({ rows, open, changed }: { rows: AdminOrderPage["orders"]; open: (code: string) => void; changed?: Set<string> }) {
  return <div className="order-sheet"><table className="order-table" aria-label="Đơn hàng">
    <thead><tr>
      <th>Mã đơn</th><th>Người nhận</th><th>Cách nhận</th><th>Tiền hàng</th><th>Trạng thái</th>
      <th><span className="sr-only">Thao tác</span></th>
    </tr></thead>
    <tbody>{rows.map(row => {
      const parts = Object.fromEntries(placed.formatToParts(new Date(row.createdAt)).map(x => [x.type, x.value]));
      return <tr key={row.code}>
        <th scope="row"><span>{row.code}{changed?.has(row.code) && <span className="poll-dot" role="img" aria-label="Vừa cập nhật"/>}</span>
          <time dateTime={row.createdAt}>{parts.day}.{parts.month} · {parts.hour}:{parts.minute}</time>
        </th>
        <td>{row.name}</td>
        <td><span className="order-method">{row.method === "delivery" ?
          <><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 17H2V5h12v12H8M14 9h4l4 5v3h-2m-5 0h-1"/><circle cx="5.5" cy="17.7" r="2.3"/><circle cx="17.5" cy="17.7" r="2.3"/></svg>Giao tận nơi</>
          : <><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/></svg>Nhận tại CLB</>}
        </span></td>
        <td>{currency(row.total)}</td>
        <td><OrderBadge status={row.status} /></td>
        <td><button id={"order-" + row.code} aria-label={"Chi tiết " + row.code} onClick={() => open(row.code)}>
          <span>Chi tiết</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
        </button></td>
      </tr>;
    })}</tbody>
  </table></div>;
}
