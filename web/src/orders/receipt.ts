import type { Order } from "../../../shared/orders";
import { statusLabels } from "./status";
import { currency } from "../components/ShoppingControls";
import regular from "./fonts/BeVietnamPro-Regular.ttf?inline";
import bold from "./fonts/BeVietnamPro-Bold.ttf?inline";

const club = "BTEC IC Club Cần Thơ";
const ink = "#191512", accent = "#e45300", border = "#938b84", cream = "#faf6ef";
const left = 10, right = 200, bottom = 253;
const alignRight = { align: "right" } as const;

export async function createReceipt(order: Order, signal?: AbortSignal): Promise<Blob> {
  const timeout = AbortSignal.timeout(15000);
  const [{ jsPDF }, logo] = await Promise.all([import("jspdf"), fetch("/assets/btec-ic-logo.png", {
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  })]);
  if (!logo.ok) throw new Error("Không tải được logo CLB.");
  const pdf = new jsPDF({ format: "a4", unit: "mm", compress: true, putOnlyUsedFonts: true });
  for (const [style, data] of [["normal", regular], ["bold", bold]]) {
    const file = `BeVietnamPro-${style}.ttf`;
    pdf.addFileToVFS(file, data.split(",")[1]);
    pdf.addFont(file, "BeVietnamPro", style);
  }
  function font(size: number, weight = "normal") {
    return pdf.setFont("BeVietnamPro", weight).setFontSize(size).setTextColor(ink);
  }
  function fit(text: string, width: number, size: number, weight = "normal") {
    const actual = font(size, weight).getTextWidth(text);
    return pdf.setFontSize(Math.min(size, size * width / actual));
  }
  function wrap(value: string, width: number, size: number, weight = "normal"): string[] {
    const { metadata } = font(size, weight).getFont();
    // jsPDF bỏ ký tự thiếu trong phông. Thay trước khi đo dòng để giữ đúng đơn vị.
    const text = value.normalize("NFC").replace(/\s+/g, " ").trim().replace(/./gu, char => {
      if (char === "μ") return "µ";
      if (char === "Ω") return "Ohm";
      const code = char.codePointAt(0)!;
      return metadata.characterToGlyph(code) ? char : `[U+${code.toString(16).toUpperCase().padStart(4, "0")}]`;
    });
    return pdf.splitTextToSize(text, width);
  }

  pdf.addImage(new Uint8Array(await logo.arrayBuffer()), "PNG", 12, 14, 21, 15.6);
  pdf.setDrawColor(border).line(36, 16, 36, 29);
  font(19, "bold").text("BTEC IC Club", 39, 21);
  font(11).text("C Ầ N   T H Ơ", 39, 29);
  pdf.setDrawColor(accent).setLineWidth(0.35)
    .lines([[24, 0], [4.5, -4.5], [24, 0]], 101, 27)
    .lines([[4, 0], [3.5, -3.5], [6, 0]], 125, 29)
    .circle(100, 27, 1).circle(154.5, 22.5, 1).circle(139.5, 25.5, 1);
  pdf.setDrawColor(ink).setLineWidth(0.2).setFillColor(cream).roundedRect(161, 20, 38, 8, 1, 1, "FD");
  font(11, "bold").text("BẢN DÙNG THỬ", 180, 25.5, { align: "center" });
  font(48, "bold").text("Phiếu đặt hàng", left, 61);
  pdf.setFillColor(accent).circle(left + pdf.getTextWidth("Phiếu đặt hàng") + 3, 59.4, 1.9, "F");

  const timeZone = "Asia/Ho_Chi_Minh";
  const placed = new Date(order.createdAt);
  const date = placed.toLocaleDateString("vi-VN", { timeZone, day: "2-digit", month: "2-digit", year: "numeric" });
  const time = placed.toLocaleTimeString("vi-VN", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  font(12).text("Mã đơn", left, 79).text("Thời điểm đặt", 69, 79);
  fit(order.code, 33, 15, "bold").text(order.code, 29, 79);
  font(13, "bold").text(`${date} · ${time}`, 102, 79);
  pdf.setFillColor(cream).roundedRect(156, 73, 44, 10, 1, 1, "FD");
  pdf.setLineWidth(0.35).circle(162, 78, 2.7).line(162, 76, 162, 78).line(162, 78, 163, 79);
  font(12).text(statusLabels[order.status], 168, 79.5);
  pdf.setDrawColor(border).setLineWidth(0.2).line(64, 74, 64, 82).line(151, 74, 151, 82)
    .line(left, 92, right, 92);

  const delivery = order.method === "delivery";
  font(16, "bold").text("Người nhận", left, 105).text(delivery ? "Giao tận nơi" : "Nhận tại CLB", 98, 105);
  const name = [...wrap(order.name, 74, 14), order.phone];
  const address = wrap(order.address, 102, 14);
  const rows = Math.max(name.length, address.length);
  const step = Math.min(8, 131 / rows);
  font(Math.min(14, step * 2));
  name.forEach((line, i) => pdf.text(line, left, 115 + i * step));
  address.forEach((line, i) => pdf.text(line, 98, 115 + i * step));
  let y = 117 + rows * step;
  pdf.line(90, 100, 90, y - 8).line(left, y, right, y);

  function nextPage() {
    pdf.addPage();
    font(18, "bold").text("Phiếu đặt hàng", left, 20);
    font(13, "bold").text(order.code, right, 20, alignRight);
    pdf.line(left, 27, right, 27);
    y = 27;
  }

  function row(names: string[], quantity: string, price: string, amount: string, height: number, header = false) {
    const size = header ? 14 : 13;
    const weight = header ? "bold" : "normal";
    pdf.setFillColor(cream).rect(left, y, right - left, height, header ? "FD" : "S");
    for (const x of [88, 109, 151]) pdf.line(x, y, x, y + height);
    const spacing = (height - 8) / names.length;
    font(Math.min(size, spacing * 2), "bold");
    names.forEach((line, i) => pdf.text(line, 14, y + 9.5 + spacing * i));
    font(size, weight).text(quantity, 98.5, y + 9.5, { align: "center" });
    fit(price, 35, size, weight).text(price, 147, y + 9.5, alignRight);
    fit(amount, 41, size, weight).text(amount, 196, y + 9.5, alignRight);
    y += height;
  }

  order.items.forEach((item, i) => {
    const lines = wrap(item.name, 70, 13, "bold");
    // Giữ tổng tiền và đầu phần ghi chú cùng dòng hàng cuối.
    const summary = i === order.items.length - 1 ? (delivery ? 36 : 25) + (order.note ? 21 : 0) : 0;
    const height = Math.min(8 + 7 * lines.length, bottom - 27 - 41 - summary);
    const newPage = y + (i === 0 ? 41 : 0) + height + summary > bottom;
    if (newPage) nextPage();
    if (i === 0 || newPage) {
      font(22, "bold").text("Chi tiết đơn hàng", left, y + 16);
      y += 26;
      row(["Sản phẩm"], "SL", "Đơn giá", "Thành tiền", 15, true);
    }
    row(lines, String(item.quantity), currency(item.price), currency(item.price * item.quantity), height);
  });

  const total = currency(order.total);
  font(21, "bold").text(total, right, y + 16, alignRight);
  const labelEnd = right - pdf.getTextWidth(total) - 14;
  font(16, "bold").text("Tổng tiền hàng", labelEnd, y + 16, alignRight);
  y += 25;
  if (delivery) {
    const fee = "Phí giao hàng chưa tính vào tổng. CLB sẽ xác nhận sau.";
    font(11).text(fee, right, y + 2, alignRight);
    const x = right - pdf.getTextWidth(fee) - 5;
    pdf.setDrawColor(ink).circle(x, y + 0.5, 2.5).setDrawColor(border);
    font(10).text("i", x, y + 1.8, { align: "center" });
    y += 11;
  }
  if (order.note) {
    const notes = order.note.split(/\r?\n/).flatMap(line => wrap(line, 190, 13));
    pdf.line(left, y, right, y);
    font(14, "bold").text("Ghi chú", left, y + 12);
    y += 21;
    for (const line of notes) {
      if (y > bottom) {
        nextPage();
        font(14, "bold").text("Ghi chú (tiếp)", left, y + 12);
        y += 21;
      }
      font(13).text(line, left, y);
      y += 7;
    }
  }

  const pages = pdf.getNumberOfPages();
  for (let page = 1; page <= pages; page++) {
    pdf.setPage(page);
    pdf.setFillColor(accent).roundedRect(left, 261, 1, 7, 0.5, 0.5, "F");
    const message = order.status === "PENDING" ? "Phiếu đặt hàng chờ CLB xác nhận. " : "";
    font(13, "bold").setTextColor(accent)
      .text(message + "Phiếu này không chứng minh đã thanh toán.", 14, 266);
    pdf.line(left, 277, right, 277);
    font(11).text(club, left, 285).text(`Trang ${page} / ${pages}`, right, 285, alignRight);
  }
  return pdf.output("blob");
}
