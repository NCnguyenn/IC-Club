import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ProductInfo } from "../shared/catalog";
import { ProductCard } from "../web/src/components/ProductCard";
import { ProductDetail, productInquiry } from "../web/src/components/ProductDetail";
import { Shop } from "../web/src/pages/Shop";

const model: ProductInfo = {
  id: "model-1", name: "Mô hình A & B", categoryId: "models",
  summary: "Mô hình trưng bày.", details: "Kích thước theo yêu cầu.",
  price: null, priceVersion: 1, isSample: false, isIllustrative: false,
  image: "/private/model.webp", altText: "Mặt trước mô hình",
};
const sample = { ...model, price: 125000, isSample: true, isIllustrative: true };
const actions = { saved: [], saving: false, adding: false, toggle() {}, add() {} };

function card(product: ProductInfo) {
  return renderToStaticMarkup(createElement(ProductCard, { product, actions, category: "Mô hình", onOpen: () => {} }));
}

function detail(product: ProductInfo) {
  return renderToStaticMarkup(createElement(ProductDetail, { product, actions, onBuy() {}, onClose: () => {}, onRetry: () => {} }));
}

describe("Cửa hàng", () => {
  it("hiện bộ lọc và trạng thái đang tải trước khi nhận dữ liệu riêng", () => {
    const html = renderToStaticMarkup(createElement(Shop, { user: { id: "a", fullName: "Khách hàng" }, onDenied: () => {} }));
    expect(html).toContain("Tìm sản phẩm");
    expect(html).toContain("Danh mục");
    expect(html).toContain("Sắp xếp");
    expect(html).toContain("Đang tải");
    expect(html).toContain("Dữ liệu mẫu");
    expect(html).not.toMatch(/<article|<img|₫/);
  });

  it("mở chi tiết từ cùng một nút chứa ảnh và tên, chỉ đưa mô tả ngắn lên thẻ", () => {
    const html = card(model);
    expect(html).toMatch(/<button[^>]+aria-haspopup="dialog"[^>]*>.*<img .*Mô hình A &amp; B.*<\/button>/);
    expect(html).toContain('alt="Mặt trước mô hình"');
    expect(html).toContain(model.summary);
    expect(html).not.toContain(model.details);
  });

  it("chi tiết có mô tả đầy đủ, ảnh phóng to được và nút đóng", () => {
    const html = detail(model);
    expect(html).toContain("<dialog");
    expect(html).toContain(model.details);
    expect(html).toContain('src="/private/model.webp"');
    expect(html).toContain("Phóng to ảnh");
    expect(html).toContain("Đóng chi tiết");
    expect(html).toContain("Hỏi báo giá");
    expect(html).not.toContain("chưa nhận yêu cầu báo giá");
  });

  it("vẫn đọc được thông tin khi chưa có ảnh, không hiện nút phóng to vô dụng", () => {
    const html = detail({ ...model, image: null });
    expect(html).toContain("Chưa có ảnh");
    expect(html).toContain(model.details);
    expect(html).not.toMatch(/<img|Phóng to ảnh/);
  });

  for (const render of [card, detail]) {
    it(`${render.name} giữ mô tả ảnh cho nút đã đặt tên truy cập riêng`, () => {
      const html = render(sample);
      const ids = html.match(/<button[^>]+aria-describedby="([^"]+)"/)?.[1].split(" ") ?? [];
      expect(ids.length).toBeGreaterThan(0);
      for (const id of ids) expect(html).toContain(`id="${id}"`);
    });

    it(`${render.name} phân biệt báo giá, giá minh họa và ảnh minh họa độc lập`, () => {
      const quote = render(model);
      expect(quote).toContain("Hỏi báo giá");
      expect(quote).not.toMatch(/₫|Giá minh họa|Ảnh minh họa/);
      const preview = render(sample);
      expect(preview).toContain("125.000 ₫");
      if (render === detail) {
        expect(preview).toContain("Giá minh họa");
        expect(preview).toContain("Ảnh minh họa");
      } else {
        expect(preview).toContain("Ảnh và giá minh họa");
      }
      const imageOnly = render({ ...sample, isSample: false });
      expect(imageOnly).toContain("Ảnh minh họa");
      expect(imageOnly).not.toMatch(/giá minh họa/i);
      expect(preview).not.toContain("Hỏi báo giá");
      const photo = render({ ...sample, isIllustrative: false });
      expect(photo).toContain("Giá minh họa");
      expect(photo).not.toContain("Ảnh minh họa");
    expect(quote).not.toMatch(/Mua ngay|Thêm vào giỏ|<form/i);
    if (render === detail) expect(quote).toContain('href="/ho-tro-ky-thuat?san-pham=' + model.id);
    expect(preview).toContain("Thêm vào giỏ");
    expect(preview).toContain("yêu thích");
    if (render === detail) expect(preview).toContain("Mua ngay");
    });
  }

  it("chuẩn bị đúng thông tin cho F02 chỉ khi cần báo giá, không mang theo URL ảnh riêng", () => {
    expect(productInquiry(model)).toEqual({
      productId: "model-1", productName: "Mô hình A & B",
      topic: "Thông tin và giá sản phẩm", subject: "Mô hình A & B",
    });
    expect(productInquiry(sample)).toBeNull();
  });
});
