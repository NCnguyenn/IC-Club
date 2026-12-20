import { useId, useState } from "react";
import type { Product } from "../../../shared/catalog";
import { Bag, Favorite, type Actions } from "./ShoppingControls";

export function ProductPrice({ price, isSample }: Product) {
  if (price === null) return (
    <p className="shop-price shop-quote">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h18v13H10l-6 4v-4H3ZM8 10h8" /></svg>
      Hỏi báo giá
    </p>
  );
  return (
    <p className="shop-price">
      <strong>{price.toLocaleString("vi-VN")} ₫</strong>
      {isSample && <span>Giá minh họa</span>}
    </p>
  );
}

export function ProductCard({ product, category, onOpen, actions }: {
  product: Product;
  actions: Actions;
  category: string;
  onOpen: (button: HTMLButtonElement) => void;
}) {
  const [failed, setFailed] = useState<string>();
  const description = useId();
  const { name, image, altText, isIllustrative } = product;
  return (
    <article className="shop-card">
      <h2>
        <button type="button" aria-label={name} aria-haspopup="dialog"
          aria-describedby={description + "-category " + description} onClick={event => onOpen(event.currentTarget)}>
          <span className="shop-photo" id={description}>
            {image && image !== failed ? (
              <>
                <img src={image} alt={altText} loading="lazy" onError={() => setFailed(image)} />
                {isIllustrative && <span>Ảnh minh họa</span>}
              </>
            ) : image ? "Không tải được ảnh" : "Chưa có ảnh"}
          </span>
          <span className="shop-category" id={description + "-category"}>{category}</span>
          <span className="shop-name">{name}</span>
        </button>
      </h2>
      <p>{product.summary}</p>
      <ProductPrice {...product} />
      <Favorite product={product} actions={actions} />
      {product.price === null
        ? <button className="buy-btn" aria-haspopup="dialog" onClick={event => onOpen(event.currentTarget)}>
          Xem chi tiết <span aria-hidden="true">↗</span>
        </button>
        : <button disabled={actions.adding} className="buy-btn solid" onClick={() => actions.add(product.id, 1)}>
          <Bag add /> Thêm vào giỏ
        </button>}
    </article>
  );
}
