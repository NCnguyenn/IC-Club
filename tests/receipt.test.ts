import { readFileSync } from "node:fs";
import { extractText } from "unpdf";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Order } from "../shared/orders";

const order: Order = {
  code: "DH-0001", createdAt: "2026-12-19T17:30:00.000Z", status: "PENDING",
  name: "Nguyễn Phước Nghĩa", phone: "0000000123", method: "delivery",
  address: "12 Đường Mẫu, Cái Răng, Cần Thơ", note: "Gọi trước khi giao.",
  items: [{ productId: "kit", name: "ESP32 DevKit V1", price: 160000, quantity: 1 }],
  total: 160000,
};

async function receiptPages(snapshot: Order) {
  const { createReceipt } = await import("../web/src/orders/receipt");
  vi.stubGlobal("fetch", async (url: string) => {
    expect(url).toBe("/assets/btec-ic-logo.png");
    return new Response(readFileSync("web/public/assets/btec-ic-logo.png"));
  });
  const pdf = await createReceipt(snapshot);
  expect(pdf.type).toBe("application/pdf");
  const { text } = await extractText(new Uint8Array(await pdf.arrayBuffer()));
  return text.map(page => page.replace(/\s+/g, " "));
}

describe("Phiếu đặt hàng PDF", () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each([["CONFIRMED", "Đã xác nhận"], ["COMPLETED", "Hoàn thành"], ["CANCELLED", "Đã hủy"]] as const)(
    "tải lại phiếu %s giữ giá cũ và hiển thị đúng trạng thái", async (status, label) => {
      const [page] = await receiptPages({ ...order, status });
      expect(page).toContain(label);
      expect(page).not.toMatch(/chờ (CLB )?xác nhận/i);
      expect(page).toContain("không chứng minh đã thanh toán");
      expect(page).toContain("160.000 ₫");
    });

  it("ngừng tải logo khi đóng phiếu", async () => {
    const { createReceipt } = await import("../web/src/orders/receipt");
    vi.stubGlobal("fetch", async (_url: string, options?: RequestInit) => {
      options?.signal?.throwIfAborted();
      return new Response(readFileSync("web/public/assets/btec-ic-logo.png"));
    });
    await expect(createReceipt(order, AbortSignal.abort())).rejects.toMatchObject({ name: "AbortError" });
  });

  it("in giá đã chốt ở đơn giá, thành tiền và tổng, giữ dấu tiếng Việt và dùng giờ Việt Nam", async () => {
    const pages = await receiptPages(order);
    expect(pages).toHaveLength(1);
    const [page] = pages;
    for (const field of [
      "BTEC IC Club Cần Thơ", "BẢN DÙNG THỬ", order.code, "20/12/2026", "00:30", "Chờ xác nhận",
      order.name, order.phone, "Giao tận nơi", order.address, order.items[0].name, order.note,
      "Phí giao hàng chưa tính vào tổng", "không chứng minh đã thanh toán", "Trang 1 / 1",
    ]) expect(page).toContain(field);
    expect(page.match(/160\.000 ₫/g)).toHaveLength(3);
    expect(page).not.toContain("120.000");
  });

  it("in địa điểm nhận đã lưu tại CLB và không kèm thông báo phí giao hàng", async () => {
    const address = "Cơ sở mẫu BTEC Cần Thơ";
    const [page] = await receiptPages({ ...order, method: "pickup", address, note: "" });
    expect(page).toContain("Nhận tại CLB");
    expect(page).toContain(address);
    expect(page).not.toContain("Phí giao hàng");
  });

  it("giữ đơn vị điện tử trong tên hàng và ghi chú với cả hai cách ghi micro và ohm", async () => {
    const [page] = await receiptPages({
      ...order, items: [{ ...order.items[0], name: "Tụ 10 μF, điện trở 220 Ω" }],
      note: "Thêm tụ 47 µF và điện trở 1 kΩ.",
    });
    expect(page).toMatch(/Tụ 10 [μµ]F, điện trở 220 Ohm/);
    expect(page).toMatch(/Thêm tụ 47 [μµ]F và điện trở 1 kOhm\./);
  });

  it("ghi mã Unicode của ký tự thiếu trong phông và giữ phần chữ phía sau", async () => {
    const [page] = await receiptPages({ ...order, note: "Đo ΔV 🔋 trước khi giao." });
    expect(page).toContain("Đo [U+0394]V [U+1F50B] trước khi giao.");
  });

  it("giữ ghi chú ngắn cùng tổng tiền khi tên sản phẩm 160 ký tự xuống nhiều dòng", async () => {
    const item = { ...order.items[0], name: "WWWWWWWW ".repeat(18).slice(0, 160) };
    const pages = await receiptPages({ ...order, items: [item] });
    expect(pages.at(-1)).toContain("Tổng tiền hàng");
    expect(pages.at(-1)).toContain(order.note);
  });

  it("phân trang đủ 50 mặt hàng, tên không có khoảng trắng, địa chỉ dài và ghi chú 1.000 ký tự", async () => {
    const items = Array.from({ length: 50 }, (_, i) => ({
      productId: String(i), name: `Bộ thử #${String(i + 1).padStart(2, "0")} ` + "W".repeat(140),
      price: 2147483647, quantity: 99,
    }));
    const pages = await receiptPages({
      ...order, code: "DH-2147483647", address: "Đ".repeat(300), name: "Ư".repeat(120),
      note: "Ễ".repeat(1000), items, total: 2147483647 * 99 * 50,
    });
    expect(pages.length).toBeGreaterThan(1);
    pages.forEach((page, i) => expect(page).toContain(`Trang ${i + 1} / ${pages.length}`));
    const text = pages.join(" ");
    expect(text.match(/Bộ thử #\d+/g)).toEqual(items.map(item => item.name.slice(0, 10)));
    expect(text.match(/2\.147\.483\.647 ₫/g)).toHaveLength(50);
    expect(text.match(/212\.600\.881\.053 ₫/g)).toHaveLength(50);
    expect(text).toContain("10.630.044.052.650 ₫");
    expect(text.replaceAll(" ", "")).toContain("Đ".repeat(300));
    expect(text.match(/W/g)).toHaveLength(140 * 50);
    expect(text.match(/Ễ/g)).toHaveLength(1000);
  });
});
