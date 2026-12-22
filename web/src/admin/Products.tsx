import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { AdminProductRow, Category } from "../../../shared/catalog";
import { fetchAdminProduct, fetchAdminProducts, saveProduct } from "../auth/client";
import { useCatalog } from "../components/useCatalog";
import { AdminWorkspace, type WorkspaceProps } from "./AdminWorkspace";
import { PollActions } from "./NotificationToggle";
import { Dialog, HideProduct, ProductForm, ProductIdentity, priceLabel } from "./ProductForm";
import "./products.css";

const initial = { q: "", category: "", status: "all", page: 1, delay: 0 };
type Editor = { id?: string; categories: Category[] };
type Access = { onDenied: () => void };
type FormProps = Access & { workspace: WorkspaceProps; categories: Category[]; onClose: (saved?: boolean) => void };

function readPage({ q, category, status, page }: typeof initial, signal: AbortSignal) {
  return fetchAdminProducts(new URLSearchParams({
    q: q.trim(), category, status, page: String(page), pageSize: "5",
  }), signal);
}

export function Products({ onDenied, account, onLogout }: Access & Pick<WorkspaceProps, "account" | "onLogout">) {
  const [collapsed, setCollapsed] = useState(false);
  const workspace = { account, onLogout, collapsed, toggle: () => setCollapsed(value => !value) };
  const [filters, setFilters] = useState(() => {
    const params = new URLSearchParams(location.search);
    return params.get("status") === "quote"
      ? {...initial, status:"quote", q:(params.get("q") ?? "").slice(0,100)} : initial;
  });
  const [editor, setEditor] = useState<Editor>();
  const [notice, setNotice] = useState("");
  const [returnTo, setReturnTo] = useState("");

  function close(saved = false) {
    setReturnTo(editor?.id ?? "add");
    setEditor(undefined);
    if (saved) setNotice(editor?.id ? "Đã lưu thay đổi." : "Đã thêm sản phẩm.");
  }

  if (editor) {
    const props = { workspace, categories: editor.categories, onClose: close, onDenied };
    return editor.id ? <EditProduct {...props} id={editor.id} /> : <ProductForm {...props} />;
  }

  return <ProductList workspace={workspace} filters={filters} change={setFilters} onDenied={onDenied}
    notice={notice} notify={setNotice} returnTo={returnTo}
    edit={value => { setNotice(""); setEditor(value); }} />;
}

function EditProduct({ id, ...props }: FormProps & { id: string }) {
  const { previous, error, retry } = useCatalog(id, fetchAdminProduct, props.onDenied);
  if (previous) return <ProductForm {...props} product={previous} />;
  return <AdminWorkspace {...props.workspace} online={!error} controls={null}>
    <div className="shop-message">
      {error ? <><p role="alert">{error}</p><button onClick={retry}>Thử lại</button></>
        : <p role="status">Đang tải sản phẩm…</p>}
      <button onClick={() => props.onClose()}>Hủy</button>
    </div>
  </AdminWorkspace>;
}

function ProductList({ workspace, filters, change, onDenied, edit, notify, notice, returnTo }: Access & {
  workspace: WorkspaceProps;
  notice: string;
  returnTo: string;
  filters: typeof initial;
  change: (filters: typeof initial) => void;
  edit: (editor: Editor) => void;
  notify: (notice: string) => void;
}) {
  const { data, previous, error, retry, updated } = useCatalog(filters, readPage, onDenied, filters.delay, { poll: true });
  const [menu, setMenu] = useState<AdminProductRow>();
  const [confirm, setConfirm] = useState<AdminProductRow>();
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState("");
  const pending = useRef<AbortController | null>(null);
  const count = useRef<HTMLHeadingElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const restore = useRef(returnTo);
  const table = useRef<HTMLTableElement>(null);
  const add = useRef<HTMLButtonElement>(null);
  const categories = previous?.categories ?? [];
  const pages = data ? Math.ceil(data.total / data.pageSize) : 0;
  useEffect(() => () => pending.current?.abort(), []);

  useLayoutEffect(() => {
    if (!restore.current || (!data && !error)) return;
    const row = Array.from(table.current?.rows ?? []).find(row => row.dataset.id === restore.current);
    const button = restore.current === "add" ? add.current : row?.querySelector("button");
    const target = button?.offsetWidth ? button : row?.querySelector<HTMLButtonElement>(".product-more");
    (target && !target.disabled ? target : count.current)?.focus();
    restore.current = "";
  }, [data, error]);

  function filter(values: Partial<typeof filters>) {
    notify("");
    setFailure("");
    change({ ...filters, page: 1, delay: 0, ...values });
  }

  function paginate(page: number) {
    count.current?.focus();
    count.current?.scrollIntoView();
    filter({ page });
  }

  async function toggle(item: AdminProductRow) {
    if (pending.current) return;
    pending.current = new AbortController();
    const { signal } = pending.current;
    setSaving(true);
    setConfirm(undefined);
    setFailure("");
    notify("");
    const body = new FormData();
    body.set("id", item.id);
    body.set("version", String(item.version));
    body.set("isVisible", String(!item.isVisible));
    try {
      const result = await saveProduct(body, signal);
      if (signal.aborted) return;
      if (result === null) return onDenied();
      if (result === "conflict") setFailure("Sản phẩm đã thay đổi. Hãy kiểm tra bản mới trước khi thao tác lại.");
      else if (result === "saved") notify("Đã lưu thay đổi.");
      else setFailure(result.error);
      count.current?.focus();
      retry();
    } catch {
      if (!signal.aborted) setFailure("Không thể lưu sản phẩm. Hãy làm mới và thử lại.");
    } finally {
      if (!signal.aborted) { pending.current = null; setSaving(false); }
    }
  }

  function actions(item: AdminProductRow, mobile = false) {
    const action = item.isVisible ? "Ẩn" : "Hiện lại";
    return <>
      <button disabled={saving} aria-label={mobile ? undefined : "Sửa " + item.name}
        onClick={() => edit({ categories, id: item.id })}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m2 22 1-6L17 2q2-2 5 1 2 2 0 4L8 21ZM14 5l5 5M3 16l5 5"/></svg>
        {mobile ? "Sửa sản phẩm" : "Sửa"}
      </button>
      <button disabled={saving} aria-label={mobile ? undefined : action + " " + item.name}
        onClick={() => {
          setMenu(undefined);
          if (item.isVisible) setConfirm(item);
          else void toggle(item);
        }}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M2 12Q12-2 22 12 12 26 2 12Z"/><circle cx="12" cy="12" r="3"/>
          {item.isVisible && <path d="M2 2l20 20"/>}
        </svg>
        {mobile ? action + " sản phẩm" : item.isVisible ? "Ẩn" : "Hiện"}
      </button>
    </>;
  }

  const category = (item: AdminProductRow) => categories.find(cat => cat.id === item.categoryId)?.name;
  const start = data ? (data.page - 1) * data.pageSize : 0;
  const loading = !data && !error;
  return <AdminWorkspace {...workspace} online={!error && navigator.onLine} controls={
    <PollActions account={workspace.account.id} orderView="detail" busy={saving || loading} offline={!navigator.onLine}
      refresh={() => filter({ page: filters.page })}/>
  }>
    <section className="admin-products">
      <div className="product-heading">
        <div>
          <h1 tabIndex={-1} ref={count}>Sản phẩm<span aria-hidden="true">.</span></h1>
          <p>{updated && "Cập nhật lúc " + updated}{previous?.products.some(item => item.isSample) && <span>Dữ liệu mẫu</span>}</p>
        </div>
        <button ref={add} className="product-primary" aria-label="Thêm sản phẩm" disabled={saving || !data}
          onClick={() => edit({ categories })}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
          <span>Thêm<span className="product-wide"> sản phẩm</span></span>
        </button>
      </div>
      <div className="product-filters" role="search" aria-label="Tìm và lọc sản phẩm">
        <label>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
          <input ref={search} type="search" aria-label="Tìm sản phẩm" placeholder="Tìm sản phẩm" maxLength={100}
            value={filters.q} onChange={event => filter({ q: event.target.value, delay: 250 })} />
        </label>
        <label>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 6a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2ZM2 10h20"/></svg>
          <select aria-label="Danh mục" value={filters.category} onChange={event => filter({ category: event.target.value })}>
            <option value="">Tất cả danh mục</option>
            {categories.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <label>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h8m4 0h4M4 17h4m4 0h8M16 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M12 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0"/></svg>
          <select aria-label="Trạng thái" value={filters.status} onChange={event => filter({ status: event.target.value })}>
            <option value="all">Tất cả trạng thái</option>
            <option value="visible">Đang hiện</option>
            <option value="quote">Cần báo giá</option>
            <option value="hidden">Đã ẩn</option>
          </select>
        </label>
      </div>
      {notice && <div className="product-notice" role="status">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 12 5 5L20 6"/></svg>
        <strong>{notice}</strong>
        <button aria-label="Đóng thông báo" onClick={() => notify("")}>×</button>
      </div>}
      {failure && <p role="alert" className="product-notice">{failure}</p>}
      {error && <div className="shop-message" role="alert">
        <p>{error}</p><button onClick={retry}>Thử lại</button>
      </div>}
      {loading && <p className="shop-message" role="status">Đang tải sản phẩm…</p>}
      {data && (!data.products.length ? <div className="product-empty">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
        <h2 role="status">Không tìm thấy sản phẩm.</h2>
        <p>Thử từ khóa khác hoặc bỏ bớt bộ lọc.</p>
        <button onClick={() => { filter(initial); search.current?.focus(); }}>Bỏ lọc</button>
      </div> :
        <table ref={table} aria-label="Danh sách sản phẩm">
          <thead><tr>
            <th scope="col">Sản phẩm <small>{data.total}</small></th><th scope="col">Danh mục</th><th scope="col">Giá bán</th>
            <th scope="col">Hiển thị</th><th scope="col">Thao tác</th>
          </tr></thead>
          <tbody>{data.products.map(item => (
            <tr key={item.id} data-id={item.id}>
              <th scope="row">
                <div><span className="product-thumb">{item.image ? <img src={item.image} alt="" /> : "Chưa có ảnh"}</span>{item.name}</div>
              </th>
              <td>{category(item)}</td>
              <td className={item.price === null ? "product-quote" : "product-cost"}>{priceLabel(item.price)}</td>
              <td><span className={item.isVisible ? "is-visible" : ""}>{item.isVisible ? "Đang hiện" : "Đã ẩn"}</span></td>
              <td>
                <div className="product-tools">{actions(item)}</div>
                <button className="product-more" disabled={saving} aria-haspopup="dialog" aria-label={"Thao tác với " + item.name}
                  onClick={() => setMenu(item)}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth="3.5"/></svg>
                </button>
              </td>
            </tr>
          ))}</tbody>
        </table>)}
      {data && <div className="product-pages">
        <span role="status">{data.products.length > 0 && <>Hiển thị <b>{start + 1}–{start + data.products.length}</b> trong </>}<b>{data.total}</b> sản phẩm</span>
        {(pages > 1 || data.page > 1) && <nav aria-label="Phân trang">
          <button aria-label="Trang trước" disabled={data.page === 1 || saving} onClick={() => paginate(data.page - 1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 12H2m8-8-8 8 8 8" /></svg>
            <span className="product-wide">Trang trước</span>
          </button>
          <b>{data.page} / {Math.max(pages, data.page)}</b>
          <button aria-label="Trang sau" disabled={data.page >= pages || saving} onClick={() => paginate(data.page + 1)}>
            <span className="product-wide">Trang sau</span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12h20m-8-8 8 8-8 8" /></svg>
          </button>
        </nav>}
      </div>}
      {menu && <Dialog title={"Thao tác với " + menu.name} sheet cancel={() => setMenu(undefined)}>
        <ProductIdentity item={menu} category={category(menu)}/>
        {actions(menu, true)}
      </Dialog>}
      {confirm && <HideProduct item={confirm} category={category(confirm)} cancel={() => setConfirm(undefined)} accept={() => toggle(confirm)} />}
    </section>
  </AdminWorkspace>;
}
