import { useId, useState } from "react";
import type { Product } from "../../../shared/catalog";
import { Bag, Favorite, type Actions } from "./ShoppingControls";

export function ProductPrice({ price, isSample, samplePhoto }: Product & { samplePhoto?: boolean }) {
  if (price === null) return <p className="shop-price shop-quote">Hỏi báo giá</p>;
  return (
    <p className="shop-price">
      <strong>{price.toLocaleString("vi-VN")} ₫</strong>
      {isSample && <span>{samplePhoto ? "Ảnh và giá minh họa" : "Giá minh họa"}</span>}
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
  const combined = !!image && image !== failed && isIllustrative && product.isSample && product.price !== null;
  return (
    <article className="shop-card">
      <h2>
        <button type="button" aria-label={name} aria-haspopup="dialog"
          aria-describedby={description + "-category " + description} onClick={event => onOpen(event.currentTarget)}>
          <span className={isIllustrative ? "shop-photo sample" : "shop-photo"} id={description}>
            {image && image !== failed ? (
              <>
                <img src={image} alt={altText} loading="lazy" onError={() => setFailed(image)}
                  onLoad={({ currentTarget: photo }) => {
                    const ratio = photo.naturalWidth / photo.naturalHeight;
                    photo.classList.toggle("shop-landscape", ratio >= 6 / 5 && ratio <= 4 / 3);
                  }} />
                {isIllustrative && !combined && <span>Ảnh minh họa</span>}
              </>
            ) : image ? "Không tải được ảnh" : "Chưa có ảnh"}
          </span>
          <span className="shop-category" id={description + "-category"}>{category}</span>
          <span className="shop-name">{name}</span>
        </button>
      </h2>
      <p>{product.summary}</p>
      <Favorite product={product} actions={actions} />
      <div className="shop-card-end">
        <ProductPrice {...product} samplePhoto={combined} />
        {product.price === null
          ? <button aria-label="Xem chi tiết" title="Xem chi tiết" aria-haspopup="dialog"
              onClick={event => onOpen(event.currentTarget)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14" /></svg>
          </button>
          : <button className="shop-add" aria-label="Thêm vào giỏ" title="Thêm vào giỏ"
              disabled={actions.adding} onClick={() => actions.add(product.id, 1)}>
            <Bag add />
          </button>}
      </div>
    </article>
  );
}
