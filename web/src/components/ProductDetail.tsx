import { useId, useLayoutEffect, useRef, useState } from "react";
import type { Product, ProductInfo } from "../../../shared/catalog";
import { ProductPrice } from "./ProductCard";
import { Bag, currency, Favorite, Quantity, type Actions } from "./ShoppingControls";

export function productInquiry({ id, name, price }: Product) {
  if (price !== null) return null;
  return { productId: id, productName: name, topic: "Thông tin và giá sản phẩm", subject: name };
}

export function ProductDetail({ product, error, onClose, onRetry, actions, onBuy, feedback, category }: {
  actions: Actions;
  onBuy: (item: ProductInfo, quantity: number) => void;
  feedback?: React.ReactNode;
  category?: string;
  product?: ProductInfo;
  error?: string;
  onClose: () => void;
  onRetry: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const dismiss = useRef<HTMLButtonElement>(null);
  const canvas = useRef<HTMLSpanElement>(null);
  const description = useId();
  const [zoom, setZoom] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [failed, setFailed] = useState<string>();
  const image = product?.image;
  const enlarged = zoom && image && image !== failed;

  useLayoutEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    return () => modal.close();
  }, []);

  function close() {
    dialog.current?.close();
    onClose();
  }

  function retry() {
    dismiss.current?.focus();
    setFailed(undefined);
    onRetry();
  }

  return (
    <dialog className={enlarged ? "shop-dialog shop-product shop-zoom" : "shop-dialog shop-product"} ref={dialog}
      aria-label={product?.name ?? "Chi tiết sản phẩm"}
      onCancel={event => {
        event.preventDefault();
        if (enlarged) setZoom(false);
        else close();
      }}>
      <div className="shop-dialog-bar">
        <span>{enlarged ? product.name : "Chi tiết sản phẩm"}</span>
        <button type="button" ref={dismiss} aria-label="Đóng chi tiết" onClick={close}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" /></svg>
        </button>
      </div>
      {error ? (
        <div className="shop-message" role="alert">
          <p>{error}</p>
          <button onClick={retry}>Thử lại</button>
        </div>
      ) : !product ? <p className="shop-message" role="status">Đang tải chi tiết…</p> : (
        <div className="shop-detail">
          {image && image !== failed ? (
            <button type="button" className={product.isIllustrative ? "shop-photo sample" : "shop-photo"}
              aria-label={enlarged ? "Thu nhỏ ảnh" : "Phóng to ảnh"}
              aria-describedby={product.isIllustrative ? description + " " + description + "-sample" : description}
              onKeyDown={event => {
                if (!enlarged || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
                event.preventDefault();
                canvas.current?.scrollBy(event.key === "ArrowRight" ? 80 : -80, 0);
              }}
              onClick={() => setZoom(!enlarged)}>
              <span className="shop-image" ref={canvas}>
                <img id={description} src={image} alt={product.altText} onError={() => {
                  setZoom(false);
                  setFailed(image);
                }} />
              </span>
              {product.isIllustrative && <span id={description + "-sample"}>Ảnh minh họa</span>}
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={enlarged ? "M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5" : "M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5"} />
              </svg>
            </button>
          ) : (
            <div className="shop-message">
              {image ? <><p>Không tải được ảnh.</p><button onClick={retry}>Thử lại</button></> : "Chưa có ảnh"}
            </div>
          )}
          {!enlarged && (
            <div className="shop-description">
              {category && <span className="shop-category">{category}</span>}
              <h2>{product.name}</h2>
              <Favorite product={product} actions={actions} />
              {product.price !== null && <ProductPrice {...product} />}
              <p className="shop-copy">{product.summary} {product.details}</p>
              {product.price === null
                ? <>
                  <div className="shop-inquiry">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h18v13H10l-6 4v-4H3ZM8 10h8" /></svg>
                    <p><strong>Chưa có giá niêm yết</strong>Gửi yêu cầu để CLB tư vấn và báo giá cho bạn.</p>
                  </div>
                  <a className="buy-btn solid" href={"/ho-tro-ky-thuat?san-pham=" + encodeURIComponent(product.id)}>
                    Hỏi báo giá <span aria-hidden="true">→</span>
                  </a>
                </>
                : <>
                  <div className="buy-row line">Số lượng
                    <Quantity name={product.name} value={quantity} change={setQuantity} />
                  </div>
                  <div className="buy-row line">Tạm tính <strong>{currency(product.price * quantity)}</strong></div>
                  <div className="buy-pair">
                    <button className="buy-btn" disabled={actions.adding} onClick={() => actions.add(product.id, quantity)}>
                      <Bag add /> Thêm vào giỏ
                    </button>
                    <button className="buy-btn solid" disabled={actions.adding} onClick={() => onBuy(product, quantity)}>
                      Mua ngay <span aria-hidden="true">→</span>
                    </button>
                  </div>
                  <p className="shop-preview">Mua ngay chỉ áp dụng cho sản phẩm này.</p>
                </>}
              {feedback}
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}
