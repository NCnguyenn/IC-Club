import { useCallback, useEffect, useRef, useState } from "react";
import type { CartLine } from "../../../shared/shopping";
import { useCatalog } from "../components/useCatalog";
import { fetchProduct, fetchProducts, type AccountInfo } from "../auth/client";
import { ShopChip } from "../components/ShopChip";
import { ProductCard } from "../components/ProductCard";
import { ProductDetail } from "../components/ProductDetail";
import { CartDrawer } from "../components/CartDrawer";
import { Bag, EmptyShopping, Heart, type Actions } from "../components/ShoppingControls";
import { useShopping } from "../components/useShopping";
import { Checkout } from "./Checkout";
import "./shop.css";
import "./shopping.css";

const initial = { q: "", category: "", sort: "default", page: 1, delay: 0, saved: false };

function SelectedProduct({ id, onDenied, categories, ...props }: {
  id: string; onDenied: () => void; categories: { id: string; name: string }[];
} & Pick<React.ComponentProps<typeof ProductDetail>, "actions" | "onClose" | "onBuy" | "feedback">) {
  const { data, error, retry } = useCatalog(id, fetchProduct, onDenied);
  return <ProductDetail product={data} error={error} onRetry={retry}
    category={categories.find(c => c.id === data?.categoryId)?.name} {...props} />;
}

function GridIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true">
    <rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" />
  </svg>;
}

export function Shop({ user, pickupAddress, onDenied }: {
  user: Pick<AccountInfo, "id" | "fullName">; pickupAddress?: string; onDenied: () => void;
}) {
  const shopping = useShopping(user.id, onDenied);
  const { saved, cart, notice, setNotice, updateCart, updateSaved } = shopping;
  const [drawer, setDrawer] = useState(false);
  const [checkout, setCheckout] = useState<CartLine[]>();
  const readPage = useCallback(({ q, category, sort, page, saved }: typeof initial, signal: AbortSignal) => {
    const params = new URLSearchParams({ q: q.trim(), category, sort, page: String(page), pageSize: "8" });
    if (saved) params.set("saved", "1");
    return fetchProducts(params, signal, saved ? user.id : undefined);
  }, [user.id]);
  const [filters, setFilters] = useState(initial);
  const [selected, setSelected] = useState(() => typeof location === "undefined"
    ? null : new URLSearchParams(location.search).get("id"));
  const { data, error, previous, retry } = useCatalog(filters, readPage, onDenied, filters.delay);
  const opener = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const count = useRef<HTMLParagraphElement>(null);
  const categories = previous?.categories ?? [];
  const pages = data ? Math.ceil(data.total / data.pageSize) : 0;
  const filtered = !!(filters.saved || filters.q || filters.category || filters.sort !== "default" || filters.page !== 1);
  const actions: Actions = {
    saved: saved.values, saving: !!saved.busy || !saved.values, adding: !!cart.busy || !cart.values,
    add: (productId, quantity) => void updateCart({ method: "POST", productId, quantity }),
    async toggle(id) {
      const result = await updateSaved(id);
      if (result && filters.saved) {
        if (!selected) count.current?.focus();
        setFilters(old => ({ ...old, page: data?.products.length === 1 ? Math.max(old.page - 1, 1) : old.page }));
      }
    },
  };
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 2400);
    return () => clearTimeout(timer);
  }, [notice, setNotice]);
  const feedback = <>
    {notice && <p className="shop-toast" role="status">{notice}</p>}
    {(cart.error || saved.error) && <div className="shop-feedback" role="alert">
      {cart.error || saved.error}
      <button onClick={() => {
        if (filters.saved && saved.error) setFilters(old => ({ ...old, page: 1, delay: 0 }));
        if (cart.error) void updateCart();
        if (saved.error) void updateSaved();
      }}>Tải lại</button>
    </div>}
  </>;

  function chooseCategory(category: string) {
    setFilters({ ...filters, category, page: 1, delay: 0 });
  }

  function openCart() {
    setDrawer(true);
    void updateCart();
  }

  function select(id: string | null) {
    const url = new URL(location.href);
    if (id) url.searchParams.set("id", id);
    else url.searchParams.delete("id");
    history.replaceState(history.state, "", url);
    setSelected(id);
  }

  function paginate(page: number) {
    count.current?.focus();
    count.current?.scrollIntoView();
    setFilters({ ...filters, page, delay: 0 });
  }

  if (checkout) return <Checkout items={checkout} direct={!!selected} fullName={user.fullName}
    account={user.id} onDenied={onDenied} cancel={() => { setCheckout(undefined); setDrawer(false); select(null); }}
    pickupAddress={pickupAddress} cartCount={shopping.count}
    back={() => { setCheckout(undefined); if (!selected) openCart(); }} />;

  return (
    <section className="shop storefront">
      <div className="shop-banner">
        <div>
          <h1>Cửa hàng<span aria-hidden="true">.</span></h1>
          <p>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M8.5 3h7M10 3v6l-6 9a2 2 0 0 0 1.8 3h12.4a2 2 0 0 0 1.8-3l-6-9V3M7.2 13.5h9.6" />
            </svg>
            Dữ liệu mẫu · Chỉ đặt hàng thử
          </p>
        </div>
        <ShopChip />
        <div className="shop-actions">
          <button aria-pressed={filters.saved} disabled={saved.busy}
            aria-label={`Yêu thích (${saved.values?.length ?? "…"})`}
            onClick={() => setFilters({ ...filters, saved: !filters.saved, page: 1, delay: 0 })}>
            <Heart /><span>Yêu thích</span><b>{saved.values?.length ?? "…"}</b>
          </button>
          <button className="shop-bag" aria-label={`Giỏ hàng (${shopping.count ?? "…"})`}
            onClick={openCart} aria-haspopup="dialog" data-added={!!notice}>
            <Bag /><span>Giỏ hàng</span><b>{shopping.count ?? "…"}</b>
          </button>
        </div>
      </div>
      {!selected && !drawer && feedback}
      <div className="shop-controls" role="search" aria-label="Tìm và lọc sản phẩm">
        <label>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
          <input ref={search} type="search" aria-label="Tìm sản phẩm" placeholder="Tìm sản phẩm"
            value={filters.q} maxLength={100}
            onChange={event => setFilters({ ...filters, q: event.target.value, page: 1, delay: 250 })} />
        </label>
        <div className="shop-categories" role="group" aria-label="Danh mục">
          {[{ id: "", name: "Tất cả" }, ...categories].map(({ id, name }) => (
            <button key={id} aria-pressed={filters.category === id} onClick={() => chooseCategory(id)}>
              {!id && <GridIcon />}{name}
            </button>
          ))}
        </div>
        <label className="shop-select shop-mobile-category">
          <GridIcon />
          <select aria-label="Danh mục" value={filters.category} onChange={event => chooseCategory(event.target.value)}>
            <option value="">Danh mục</option>
            {categories.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <label className="shop-select">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 20V4M3 8l4-4 4 4M17 4v16m-4-4 4 4 4-4" /></svg>
          <select aria-label="Sắp xếp" value={filters.sort}
            onChange={event => setFilters({ ...filters, sort: event.target.value, page: 1, delay: 0 })}>
            <option value="default">Mặc định</option>
            <option value="price-asc">Giá tăng dần</option>
            <option value="price-desc">Giá giảm dần</option>
            <option value="name">Tên A – Z</option>
          </select>
        </label>
      </div>
      <div className="shop-results">
        <p role="status" tabIndex={-1} ref={count}>
          {data ? data.total + (filters.saved ? " sản phẩm đã lưu" : " sản phẩm") : !error && "Đang tải sản phẩm…"}
        </p>
        <button className="shop-clear" disabled={!filtered} onClick={() => {
          setFilters({ ...initial });
          search.current?.focus();
        }}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          Bỏ lọc
        </button>
        <button disabled={!data && !error} onClick={() => { retry(); void updateCart(); void updateSaved(); }}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 8a10 10 0 1 0-1 10M22 2v6h-6" /></svg>
          Làm mới
        </button>
      </div>
      {error && (
        <div className="shop-message" role="alert">
          <p>{error}</p>
          <button onClick={() => { count.current?.focus(); retry(); }}>Thử lại</button>
        </div>
      )}
      {data && !data.products.length && (filters.saved && saved.values?.length === 0
        ? <EmptyShopping onBack={() => setFilters({ ...initial })} />
        : <p className="shop-message">Không tìm thấy sản phẩm.</p>)}
      {data && (
        <div className="shop-grid">
          {data.products.map(product => (
            <ProductCard key={product.id} product={product} actions={actions}
              category={categories.find(item => item.id === product.categoryId)?.name ?? ""}
              onOpen={button => {
                opener.current = button;
                select(product.id);
              }} />
          ))}
        </div>
      )}
      {data && (pages > 1 || data.page > 1) && (
        <nav className="shop-pages" aria-label="Phân trang">
          <button aria-label="Trang trước" disabled={data.page === 1} onClick={() => paginate(data.page - 1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>
          </button>
          {Array.from({ length: Math.min(pages, 3) }, (_, i) => {
            const number = Math.max(1, Math.min(data.page - 1, pages - 2)) + i;
            return <button key={number} aria-label={`Trang ${number}`}
              aria-current={data.page === number ? "page" : undefined}
              onClick={() => paginate(number)}>{number}</button>;
          })}
          <button aria-label="Trang sau" disabled={data.page >= pages} onClick={() => paginate(data.page + 1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
          </button>
        </nav>
      )}
      {drawer && <CartDrawer shopping={shopping} close={() => setDrawer(false)} checkout={setCheckout} />}
      {selected && <SelectedProduct id={selected} onDenied={onDenied} actions={actions}
        categories={categories} feedback={feedback}
        onBuy={(item, quantity) => setCheckout([{ ...item, quantity, available: true }])}
        onClose={() => {
          setNotice("");
          select(null);
          (opener.current?.isConnected ? opener.current : search.current)?.focus({ preventScroll: true });
        }} />}
    </section>
  );
}
