import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { AdminProduct, AdminProductRow, Category } from "../../../shared/catalog";
import { fetchAdminProduct, saveProduct } from "../auth/client";

export function priceLabel(price: number | null) {
  return price === null ? "Báo giá" : price.toLocaleString("vi-VN") + " ₫";
}

function parsePrice(value: string) {
  const raw = value.trim();
  if (!raw) return null;
  if (!/^(?:\d+|[1-9]\d{0,2}(?:\.\d{3})+)$/.test(raw)) return NaN;
  const number = Number(raw.replaceAll(".", ""));
  return number <= 2147483647 ? number : NaN;
}

function Dialog({ title, cancel, children }: { title: string; cancel: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return <dialog className="product-dialog" ref={ref} aria-label={title}
    onCancel={event => { event.preventDefault(); cancel(); }}>
    <button type="button" className="product-dismiss" aria-label="Đóng" onClick={cancel}>×</button>
    <h2>{title}</h2>
    {children}
  </dialog>;
}

export function HideProduct({ item, cancel, accept }: { item: AdminProductRow; cancel: () => void; accept: () => void }) {
  return <Dialog title="Ẩn sản phẩm?" cancel={cancel}>
    <strong>{item.image && <img src={item.image} alt="" />}{item.name}</strong>
    <p>Khách hàng sẽ không còn thấy sản phẩm này trong cửa hàng. Bạn có thể hiện lại bất cứ lúc nào.</p>
    <div className="product-actions">
      <button type="button" onClick={cancel}>Hủy</button>
      <button type="button" className="product-primary" onClick={accept}>Ẩn sản phẩm</button>
    </div>
  </Dialog>;
}

type Props = {
  product?: AdminProduct;
  categories: Category[];
  onClose: (saved?: boolean) => void;
  onDenied: () => void;
};

type Errors = Record<string, string>;
const imageRules = "JPG, PNG, WebP · Tối đa 2 MB";

function checkImage(file: File) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return "Chỉ nhận ảnh JPG, PNG hoặc WebP.";
  if (file.size > 2 * 1024 * 1024) return "Ảnh vượt quá 2 MB. Vui lòng chọn ảnh khác.";
  if (!file.size) return "Tệp ảnh trống. Vui lòng chọn ảnh khác.";
  return "";
}

export function ProductForm({ product, categories, onClose, onDenied }: Props) {
  const [base, setBase] = useState(product);
  const [createId] = useState(() => product ? "" : crypto.randomUUID());
  const [duplicate, setDuplicate] = useState(false);
  const [price, setPrice] = useState(product?.price?.toLocaleString("vi-VN") ?? "");
  const [visible, setVisible] = useState(product?.isVisible ?? false);
  const [preview, setPreview] = useState<File>();
  const [errors, setErrors] = useState<Errors>({});
  const [failure, setFailure] = useState(false);
  const [busy, setBusy] = useState(false);
  const [hide, setHide] = useState(false);
  const [conflict, setConflict] = useState<AdminProduct>();
  const [comparing, setComparing] = useState(false);
  const pending = useRef<AbortController | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const previewImage = useRef<HTMLImageElement>(null);
  const image = preview || base?.image;
  const amount = parsePrice(price);

  useEffect(() => {
    title.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    return () => { pending.current?.abort(); };
  }, []);
  useLayoutEffect(() => {
    if (!preview || !previewImage.current) return;
    const url = URL.createObjectURL(preview);
    previewImage.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [preview]);

  function field(name: string) {
    return { id: name, name, "aria-invalid": !!errors[name], "aria-describedby": name + "-hint" };
  }
  function hint(name: string, fallback?: string) {
    return <small id={name + "-hint"} className={errors[name] ? "field-error" : ""}>{errors[name] || fallback}</small>;
  }
  function invalid(messages: Errors) {
    setErrors(messages);
    requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
  }

  async function submit(confirmed = false) {
    if (pending.current || duplicate) return;
    setHide(false);
    setFailure(false);
    const body = new FormData(form.current!);
    const photo = file.current?.files?.[0];
    const problems: Errors = {};
    if (!String(body.get("name")).trim()) problems.name = "Nhập tên sản phẩm.";
    if (!categories.some(item => item.id === body.get("categoryId"))) problems.categoryId = "Chọn danh mục.";
    if (Number.isNaN(amount)) problems.price = "Nhập số nguyên không âm hoặc để trống.";
    if (!String(body.get("summary")).trim()) problems.summary = "Nhập mô tả ngắn.";
    if (!String(body.get("details")).trim()) problems.details = "Nhập mô tả chi tiết.";
    if (!photo && !base) problems.image = "Chọn ảnh sản phẩm.";
    const imageError = photo && checkImage(photo);
    if (imageError) problems.image = imageError;
    if (Object.keys(problems).length) return invalid(problems);
    setErrors({});
    if (base?.isVisible && !visible && !confirmed) return setHide(true);
    if (base) {
      body.set("id", base.id);
      body.set("version", String(base.version));
    } else body.set("createId", createId);
    if (!photo) body.delete("image");
    body.set("price", amount === null ? "" : String(amount));
    body.set("isVisible", String(visible));
    setBusy(true);
    pending.current = new AbortController();
    const { signal } = pending.current;
    try {
      const result = await saveProduct(body, signal);
      if (signal.aborted) return;
      if (result === null) return onDenied();
      if (result === "saved") return onClose(true);
      if (result === "conflict") {
        if (!base) return setDuplicate(true);
        const latest = await fetchAdminProduct(base.id, signal);
        if (signal.aborted) return;
        if (!latest) return onDenied();
        setConflict(latest);
        return;
      }
      invalid({ [result.field]: result.error });
    } catch {
      if (!signal.aborted) setFailure(true);
    } finally {
      if (signal.aborted) setFailure(true);
      setBusy(false);
      pending.current = null;
    }
  }

  function compare(latest: AdminProduct) {
    // Giữ phần đang sửa, cập nhật các trường người dùng chưa thay đổi.
    if (!base) return;
    for (const key of ["name", "categoryId", "summary", "details"] as const) {
      const input = form.current!.elements.namedItem(key) as HTMLInputElement;
      if (input.value === base[key]) input.value = latest[key];
    }
    if (amount === base.price) setPrice(latest.price?.toLocaleString("vi-VN") ?? "");
    if (visible === base.isVisible) setVisible(latest.isVisible);
    setBase(latest);
    setConflict(undefined);
    setComparing(true);
    window.scrollTo(0, 0);
    title.current?.focus({ preventScroll: true });
  }

  return <>
    <button className="product-back" disabled={busy} onClick={() => onClose()}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12h20M10 4l-8 8 8 8" /></svg>Quản lý sản phẩm
    </button>
    <div className="shop-heading">
      <h1 tabIndex={-1} ref={title}>{base ? "Sửa" : "Thêm"} sản phẩm<span aria-hidden="true">.</span></h1>
      <p>{base ? "Cập nhật thông tin sản phẩm" : "Tạo sản phẩm mới cho cửa hàng CLB"}</p>
      <i className="studio-trace" />
    </div>
    {comparing && base && <aside className="product-latest" aria-label="Bản mới">
      {base.image && <img src={base.image} alt={base.altText} />}
      <h2>Bản mới · {base.name}</h2>
      <p>{categories.find(item => item.id === base.categoryId)?.name} · {priceLabel(base.price)} · {base.isVisible ? "Đang hiện" : "Đã ẩn"}</p>
      <p>{base.summary}</p><p>{base.details}</p>
      <strong>Đã giữ phần bạn sửa. Hãy kiểm tra trước khi lưu lại.</strong>
    </aside>}
    <form ref={form} className="product-editor" autoComplete="off" noValidate onSubmit={event => { event.preventDefault(); void submit(); }}>
      <fieldset disabled={busy || duplicate}>
        <div className="product-fields">
          <div>
            <label htmlFor="name">Tên sản phẩm</label>
            <input {...field("name")} required maxLength={160} defaultValue={product?.name} />
            {hint("name")}
          </div>
          <div>
            <label htmlFor="categoryId">Danh mục</label>
            <select {...field("categoryId")} required defaultValue={product?.categoryId ?? ""}>
              <option value="">Chọn danh mục</option>
              {categories.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
            {hint("categoryId")}
          </div>
          <div>
            <label htmlFor="price">Giá bán (₫)</label>
            <input {...field("price")} inputMode="numeric" value={price}
              onChange={event => setPrice(event.target.value)}
              onBlur={() => { if (amount !== null && !Number.isNaN(amount)) setPrice(amount.toLocaleString("vi-VN")); }} />
            {hint("price", "Để trống nếu cần báo giá.")}
          </div>
          <div>
            <label htmlFor="summary">Mô tả ngắn</label>
            <textarea {...field("summary")} required maxLength={500} rows={1} defaultValue={product?.summary} />
            {hint("summary")}
          </div>
          <div>
            <label htmlFor="details">Mô tả chi tiết</label>
            <textarea {...field("details")} required maxLength={5000} rows={3} defaultValue={product?.details} />
            {hint("details")}
          </div>
        </div>
        <div className="product-media">
          <h2>Ảnh sản phẩm</h2>
          <div className={image ? "product-preview" : "product-upload"}>
            {image ? <figure>
              {preview ? <img key="preview" ref={previewImage} alt="Ảnh vừa chọn" />
                : <img src={base?.image ?? undefined} alt={base?.altText} />}
              {!preview && base?.isIllustrative && <figcaption>Ảnh minh họa</figcaption>}
            </figure> : <svg viewBox="0 0 40 32" aria-hidden="true">
              <rect x="1" y="1" width="38" height="30" rx="3"/><circle cx="29" cy="10" r="4"/>
              <path d="m1 28 14-13 9 8 6-5 9 9"/>
            </svg>}
            <div>
              <label>
                <input {...field("image")} ref={file} type="file" className="sr-only" required={!base}
                  accept="image/jpeg,image/png,image/webp" onChange={event => {
                    const photo = event.target.files?.[0];
                    const message = photo ? checkImage(photo) : "";
                    setErrors({ ...errors, image: message });
                    setPreview(message ? undefined : photo);
                  }} />
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V2m-6 6 6-6 6 6M2 14v7h20v-7"/></svg>
                {image ? "Thay ảnh" : "Chọn ảnh"}
              </label>
              {hint("image", imageRules)}
              {base && (preview || errors.image) && <button type="button" onClick={() => {
                file.current!.value = "";
                setPreview(undefined);
                setErrors({ ...errors, image: "" });
              }}>Giữ ảnh cũ</button>}
            </div>
          </div>
          <label className="product-switch">
            <input type="checkbox" role="switch" checked={visible} onChange={event => setVisible(event.target.checked)} />
            Hiện trên cửa hàng
          </label>
          {!visible && <small>Chỉ Ban Chủ nhiệm thấy sản phẩm đang ẩn.</small>}
        </div>
      </fieldset>
      {failure && <div role="alert" className="product-notice">
        <div><strong>Không thể lưu sản phẩm.</strong><p>Nội dung bạn nhập vẫn được giữ lại.</p></div>
        <button type="submit">Thử lại</button>
        <button type="button" aria-label="Đóng thông báo" onClick={() => setFailure(false)}>×</button>
      </div>}
      {duplicate && <div role="alert" className="product-notice">
        <p>Yêu cầu này đã được lưu. Kiểm tra danh sách trước khi thêm sản phẩm khác.</p>
        <button type="button" onClick={() => onClose()}>Về danh sách</button>
      </div>}
      <div className="product-actions form-actions">
        <button type="button" disabled={busy} onClick={() => onClose()}>Hủy</button>
        <button className="product-primary" type="submit" disabled={busy || duplicate}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={base ? "m3 13 6 6 12-14" : "M12 2v20M2 12h20"} /></svg>
          {busy ? "Đang lưu…" : base ? "Lưu thay đổi" : "Thêm sản phẩm"}
        </button>
      </div>
    </form>
    {hide && base && <HideProduct item={base} cancel={() => setHide(false)} accept={() => submit(true)} />}
    {conflict && <Dialog title="Sản phẩm đã thay đổi" cancel={() => setConflict(undefined)}>
      <p>Một người khác đã lưu trước bạn. Thay đổi của bạn chưa được lưu.</p>
      <dl>
        <div><dt>Giá bạn nhập</dt><dd>{priceLabel(amount)}</dd></div>
        <div><dt>Giá hiện tại</dt><dd>{priceLabel(conflict.price)}</dd></div>
      </dl>
      <div className="product-actions">
        <button onClick={() => setConflict(undefined)}>Giữ bản nháp</button>
        <button className="product-primary" onClick={() => compare(conflict)}>Xem bản mới</button>
      </div>
    </Dialog>}
  </>;
}
