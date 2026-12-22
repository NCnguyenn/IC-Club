import { useEffect, useRef, useState } from "react";
import type { AdminProductRow, Category } from "../../../shared/catalog";
import { fetchAdminProduct, fetchAdminProducts, saveProduct } from "../auth/client";
import { useCatalog } from "../components/useCatalog";
import { HideProduct, ProductForm, priceLabel } from "./ProductForm";
import "./products.css";

const initial = { q: "", category: "", status: "all", page: 1, delay: 0 };
type Editor = { id?: string; categories: Category[] };
type Access = { onDenied: () => void };
type FormProps = Access & { editor: Editor; onClose: (saved?: boolean) => void };

function readPage({ q, category, status, page }: typeof initial, signal: AbortSignal) {
  return fetchAdminProducts(new URLSearchParams({
    q: q.trim(), category, status, page: String(page), pageSize: "5",
  }), signal);
}

export function Products({ onDenied }: Access) {
  const [filters, setFilters] = useState(() => {
    const params = new URLSearchParams(location.search);
    return params.get("status") === "quote"
      ? {...initial, status:"quote", q:(params.get("q") ?? "").slice(0,100)} : initial;
  });
  const [editor, setEditor] = useState<Editor>();
  const [notice, setNotice] = useState("");
  const title = useRef<HTMLHeadingElement>(null);

  function close(saved = false) {
    setEditor(undefined);
    if (saved) setNotice(editor?.id ? "Đã lưu thay đổi." : "Đã thêm sản phẩm.");
    requestAnimationFrame(() => title.current?.focus());
  }

  if (editor) {
    const props = { editor, onClose: close, onDenied };
    return <section className="shop admin-products">
      {editor.id ? <EditProduct {...props} id={editor.id} />
        : <ProductForm categories={editor.categories} onClose={close} onDenied={onDenied} />}
    </section>;
  }

  return <section className="shop admin-products">
    <div className="shop-heading product-heading">
      <div>
        <p>Ban Chủ nhiệm</p>
        <h1 tabIndex={-1} ref={title}>Quản lý sản phẩm<span aria-hidden="true">.</span></h1>
        <p>Quản trị cửa hàng CLB</p>
      </div>
    </div>
    <ProductList filters={filters} change={setFilters} onDenied={onDenied} notify={setNotice}
      edit={value => { setNotice(""); setEditor(value); }} />
    {notice && <div className="product-notice" role="status">
      <strong>{notice}</strong>
      <button aria-label="Đóng thông báo" onClick={() => setNotice("")}>×</button>
    </div>}
  </section>;
}

function EditProduct({ id, editor, onClose, onDenied }: FormProps & { id: string }) {
  const { previous: data, error, retry } = useCatalog(id, fetchAdminProduct, onDenied);
  if (data) return <ProductForm product={data} categories={editor.categories} onClose={onClose} onDenied={onDenied} />;
  return <div className="shop-message">
    {error ? <><p role="alert">{error}</p><button onClick={retry}>Thử lại</button></>
      : <p role="status">Đang tải sản phẩm…</p>}
    <button onClick={() => onClose()}>Hủy</button>
  </div>;
}

function ProductList({ filters, change, onDenied, edit, notify }: Access & {
  filters: typeof initial;
  change: (filters: typeof initial) => void;
  edit: (editor: Editor) => void;
  notify: (notice: string) => void;
}) {
  const { data, previous, error, retry, updated } = useCatalog(filters, readPage, onDenied, filters.delay, { poll: true });
  const [confirm, setConfirm] = useState<AdminProductRow>();
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState("");
  const pending = useRef<AbortController | null>(null);
  const count = useRef<HTMLParagraphElement>(null);
  const categories = previous?.categories ?? [];
  const pages = data ? Math.ceil(data.total / data.pageSize) : 0;
  useEffect(() => () => pending.current?.abort(), []);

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

  return <>
    <div className="product-actions list-actions">
      <button disabled={saving || (!data && !error)} onClick={() => filter({ page: filters.page })}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 8a10 10 0 0 0-19 1m-1 7a10 10 0 0 0 19-1M22 2v6h-6M2 22v-6h6" /></svg>
        Làm mới
      </button>
      <button className="product-primary" disabled={saving || !data} onClick={() => edit({ categories })}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M2 12h20" /></svg>
        Thêm sản phẩm
      </button>
    </div>
    <div className="shop-controls" role="search" aria-label="Tìm và lọc sản phẩm">
      <label>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
        <input type="search" aria-label="Tìm sản phẩm" placeholder="Tìm sản phẩm" maxLength={100}
          value={filters.q} onChange={event => filter({ q: event.target.value, delay: 250 })} />
      </label>
      <select aria-label="Danh mục" value={filters.category} onChange={event => filter({ category: event.target.value })}>
        <option value="">Tất cả danh mục</option>
        {categories.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
      </select>
      <select aria-label="Trạng thái" value={filters.status} onChange={event => filter({ status: event.target.value })}>
        <option value="all">Tất cả trạng thái</option>
        <option value="visible">Đang hiện</option>
        <option value="quote">Cần báo giá</option>
        <option value="hidden">Đã ẩn</option>
      </select>
    </div>
    <div className="shop-results">
      <p tabIndex={-1} role="status" ref={count}>{data ? data.total + " sản phẩm" : !error && "Đang tải sản phẩm…"}</p>
      {updated && <small>Cập nhật lúc {updated}</small>}
      {data?.products.some(item => item.isSample) && <small>Dữ liệu mẫu</small>}
    </div>
    {failure && <p role="alert" className="text-burnt">{failure}</p>}
    {error && <div className="shop-message" role="alert">
      <p>{error}</p><button onClick={retry}>Thử lại</button>
    </div>}
    {data && (!data.products.length ? <p className="shop-message">Không tìm thấy sản phẩm.</p> :
      <table aria-label="Danh sách sản phẩm">
        <thead><tr>
          <th scope="col">Sản phẩm</th><th scope="col">Danh mục</th><th scope="col">Giá</th>
          <th scope="col">Trạng thái</th><th scope="col">Thao tác</th>
        </tr></thead>
        <tbody>{data.products.map(item => (
          <tr key={item.id}>
            <th scope="row">
              <div>{item.image ? <img src={item.image} alt="" /> : <span>Chưa có ảnh</span>}{item.name}</div>
            </th>
            <td>{categories.find(cat => cat.id === item.categoryId)?.name}</td>
            <td>{priceLabel(item.price)}</td>
            <td><span className={item.isVisible ? "is-visible" : ""}>{item.isVisible ? "Đang hiện" : "Đã ẩn"}</span></td>
            <td><div>
              <button disabled={saving} aria-label={"Sửa " + item.name} onClick={() => edit({ categories, id: item.id })}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m2 22 1-6L17 2q2-2 5 1 2 2 0 4L8 21ZM14 5l5 5M3 16l5 5"/></svg>
                Sửa
              </button>
              <button disabled={saving} aria-label={(item.isVisible ? "Ẩn " : "Hiện lại ") + item.name}
                onClick={() => item.isVisible ? setConfirm(item) : void toggle(item)}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M1 12Q12-4 23 12 12 28 1 12Z"/><circle cx="12" cy="12" r="3"/>
                  {item.isVisible && <path d="M2 2l20 20"/>}
                </svg>
                {item.isVisible ? "Ẩn" : "Hiện lại"}
              </button>
            </div></td>
          </tr>
        ))}</tbody>
      </table>)}
    {data && (pages > 1 || data.page > 1) && (
      <nav className="studio-pagination" aria-label="Phân trang">
        <button disabled={data.page === 1 || saving} onClick={() => paginate(data.page - 1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>
          Trang trước
        </button>
        <span>{data.page} / {Math.max(pages, data.page)}</span>
        <button disabled={data.page >= pages || saving} onClick={() => paginate(data.page + 1)}>Trang sau
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12h20m-8-8 8 8-8 8" /></svg>
        </button>
      </nav>
    )}
    {confirm && <HideProduct item={confirm} cancel={() => setConfirm(undefined)} accept={() => toggle(confirm)} />}
  </>;
}
