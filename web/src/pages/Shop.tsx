import { useEffect, useEffectEvent, useRef, useState } from "react";
import { fetchProduct, fetchProducts } from "../auth/client";
import { ProductCard } from "../components/ProductCard";
import { ProductDetail } from "../components/ProductDetail";
import "./shop.css";

const initial = { q: "", category: "", sort: "default", page: 1, delay: 0 };

function readPage({ q, category, sort, page }: typeof initial, signal: AbortSignal) {
  return fetchProducts(new URLSearchParams({
    q: q.trim(), category, sort, page: String(page), pageSize: "8",
  }), signal);
}

function useCatalog<K, T>(key: K, read: (key: K, signal: AbortSignal) => Promise<T | null>,
  onDenied: () => void, delay = 0) {
  const [result, setResult] = useState<{ key?: K; data?: T; error?: string }>();
  const [attempt, setAttempt] = useState(0);
  const deny = useEffectEvent(onDenied);

  function retry() {
    setResult(previous => ({ data: previous?.data }));
    setAttempt(value => value + 1);
  }

  useEffect(() => {
    const pending = new AbortController();
    const { signal } = pending;
    function fail(error: string) {
      setResult(previous => ({ key, data: previous?.data, error }));
    }
    function offline() {
      pending.abort();
      window.clearTimeout(timer);
      fail("Mất kết nối mạng. Hãy kiểm tra kết nối rồi thử lại.");
    }
    async function load() {
      if (!navigator.onLine) return offline();
      try {
        const data = await read(key, signal);
        if (signal.aborted) return;
        if (data === null) return deny();
        setResult({ key, data });
      } catch (error) {
        if (signal.aborted) return;
        fail(error instanceof Error && error.name === "NotFoundError"
          ? "Không tìm thấy sản phẩm." : "Chưa thể tải sản phẩm. Vui lòng thử lại.");
      }
    }
    const timer = window.setTimeout(load, delay);
    window.addEventListener("offline", offline);
    return () => {
      pending.abort();
      window.clearTimeout(timer);
      window.removeEventListener("offline", offline);
    };
  }, [key, read, attempt, delay]);

  return {
    data: result?.key === key && !result?.error ? result?.data : undefined,
    error: result?.key === key ? result?.error : undefined,
    previous: result?.data,
    retry,
  };
}

function SelectedProduct({ id, onDenied, onClose }: { id: string; onDenied: () => void; onClose: () => void }) {
  const { data, error, retry } = useCatalog(id, fetchProduct, onDenied);
  return <ProductDetail product={data} error={error} onClose={onClose} onRetry={retry} />;
}

export function Shop({ onDenied }: { onDenied: () => void }) {
  const [filters, setFilters] = useState(initial);
  const [selected, setSelected] = useState(() => typeof location === "undefined"
    ? null : new URLSearchParams(location.search).get("id"));
  const { data, error, previous, retry } = useCatalog(filters, readPage, onDenied, filters.delay);
  const opener = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const count = useRef<HTMLParagraphElement>(null);
  const categories = previous?.categories ?? [];
  const pages = data ? Math.ceil(data.total / data.pageSize) : 0;
  const filtered = !!(filters.q || filters.category || filters.sort !== "default" || filters.page !== 1);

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

  return (
    <section className="shop">
      <div className="shop-heading">
        <h1>Cửa hàng<span aria-hidden="true">.</span></h1>
        <p>Dữ liệu mẫu · Chỉ xem thử</p>
        <i className="studio-trace" />
      </div>
      <div className="shop-controls" role="search" aria-label="Tìm và lọc sản phẩm">
        <label>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
          <input ref={search} type="search" aria-label="Tìm sản phẩm" placeholder="Tìm sản phẩm"
            value={filters.q} maxLength={100}
            onChange={event => setFilters({ ...filters, q: event.target.value, page: 1, delay: 250 })} />
        </label>
        <select aria-label="Danh mục" value={filters.category}
          onChange={event => setFilters({ ...filters, category: event.target.value, page: 1, delay: 0 })}>
          <option value="">Tất cả danh mục</option>
          {categories.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
        </select>
        <select aria-label="Sắp xếp" value={filters.sort}
          onChange={event => setFilters({ ...filters, sort: event.target.value, page: 1, delay: 0 })}>
          <option value="default">Mặc định</option>
          <option value="price-asc">Giá tăng dần</option>
          <option value="price-desc">Giá giảm dần</option>
          <option value="name">Tên A – Z</option>
        </select>
      </div>
      <div className="shop-results">
        <p role="status" tabIndex={-1} ref={count}>
          {data ? data.total + " sản phẩm" : !error && "Đang tải sản phẩm…"}
        </p>
        <button disabled={!filtered} onClick={() => {
          setFilters({ ...initial });
          search.current?.focus();
        }}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10a8 8 0 1 1 1 7M4 4v6h6" /></svg>
          Bỏ lọc
        </button>
      </div>
      {error && (
        <div className="shop-message" role="alert">
          <p>{error}</p>
          <button onClick={() => { count.current?.focus(); retry(); }}>Thử lại</button>
        </div>
      )}
      {data && !data.products.length && <p className="shop-message">Không tìm thấy sản phẩm.</p>}
      {data && (
        <div className="shop-grid">
          {data.products.map(product => (
            <ProductCard key={product.id} product={product}
              category={categories.find(item => item.id === product.categoryId)?.name ?? ""}
              onOpen={button => {
                opener.current = button;
                select(product.id);
              }} />
          ))}
        </div>
      )}
      {data && (pages > 1 || data.page > 1) && (
        <nav className="studio-pagination" aria-label="Phân trang">
          <button disabled={data.page === 1} onClick={() => paginate(data.page - 1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>
            Trang trước
          </button>
          <span>{data.page} / {pages}</span>
          <button disabled={data.page >= pages} onClick={() => paginate(data.page + 1)}>
            Trang sau
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
          </button>
        </nav>
      )}
      {selected && <SelectedProduct id={selected} onDenied={onDenied} onClose={() => {
        select(null);
        (opener.current?.isConnected ? opener.current : search.current)?.focus({ preventScroll: true });
      }} />}
    </section>
  );
}
