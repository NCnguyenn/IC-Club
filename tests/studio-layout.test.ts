import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import { afterEach, expect, test, vi } from "vitest";
import type { ClubMember } from "../shared/club";
import { showcase } from "../server/showcase";
import { Customers } from "../web/src/admin/Customers";
import { AdminSync } from "../web/src/admin/AdminSync";
import { customersPath, type AccountInfo } from "../web/src/auth/client";
import { Account } from "../web/src/pages/Account";
import { Footer, Header } from "../web/src/layout/Header";

const user: AccountInfo = {
  id: "example", fullName: "Khách thử", email: "demo@example.test", role: "CUSTOMER", emailVerified: true,
};
const onLogout = () => {};
afterEach(() => vi.unstubAllGlobals());

test("Điều hướng giữ thứ tự, chỉ đánh dấu trang hiện tại và đổi đích liên hệ ngoài trang CLB", () => {
  const header = (page: string) => render(h(Header, { user, page, onLogout }));
  const html = header("products");
  expect(html).toContain("/assets/btec-ic-logo.png");
  expect(html).toMatch(/Trang chủ.*Về CLB.*Sản phẩm.*Thành tích.*Liên hệ/);
  expect(html.match(/aria-current="page"/g)).toHaveLength(1);
  expect(html).toMatch(/<a [^>]*aria-current="page"[^>]*>Sản phẩm/);
  expect(html).toContain('href="#lien-he"');
  expect(header("shop")).toMatch(/<a [^>]*href="\/cua-hang"[^>]*aria-current="page"[^>]*>Cửa hàng/);
  expect(header("customers")).toContain('href="/#lien-he"');
  expect(header("account")).not.toContain("Đăng xuất");
});

test("Tuyết mặc định tắt, khôi phục đúng tuỳ chọn và không cần thông tin tài khoản", () => {
  const header = () => render(h(Header, { user, page: "home", onLogout }));
  expect(header()).toContain("Bật tuyết");
  vi.stubGlobal("localStorage", { getItem: (key: string) => key === "btec-snow" ? "on" : null });
  expect(header()).toContain("Tắt tuyết");
  expect(header()).not.toContain(user.email);
  vi.stubGlobal("localStorage", { getItem: () => { throw new Error(); } });
  expect(header()).toContain("Bật tuyết");
});

test("Chân trang chỉ gọi hai số Ban Chủ nhiệm đã cung cấp và ẩn liên hệ khi không có dữ liệu CLB", () => {
  const member: ClubMember = {
    id: "a", groupCode: "LEADERSHIP", phone: "0101", fullName: "Một", title: "Trưởng CLB",
    initials: "M", image: null, imageAlt: null, achievements: [],
  };
  const data = {
    address: "Địa chỉ mẫu", images: {}, showcase,
    members: [
      { ...member, id: "mentor", groupCode: "MENTOR" as const, phone: "0999" },
      member,
      { ...member, id: "b", title: "Phó CLB", phone: "0202" },
      { ...member, id: "c", phone: null },
    ],
  };
  const footer = render(h(Footer, { data }));
  expect(footer).toContain('id="lien-he"');
  expect(footer).toContain(data.address);
  expect(footer.match(/tel:\d+/g)).toEqual(["tel:0101", "tel:0202"]);
  expect(footer).toContain("Gọi Trưởng CLB");
  expect(footer).toContain("Gọi Phó CLB");
  expect(render(h(Footer))).not.toMatch(/lien-he|tel:/);
});

test.each(["CUSTOMER", "SUB_ADMIN", "ADMIN"] as const)("Tài khoản %s có hai phần và đúng lối vào quản trị", role => {
  const html = render(h(Account, { user: { ...user, role }, blocked: false, onLogout }));
  expect(html).toContain('href="/"');
  expect(html).toContain("Thông tin cá nhân");
  expect(html).toContain(user.fullName);
  expect(html).toContain(user.email);
  expect(html).toContain("Yêu cầu của tôi");
  expect(html).toContain('href="/yeu-cau"');
  expect(html).not.toContain("Bạn chưa có yêu cầu nào.");
  expect(html.includes(customersPath)).toBe(role === "ADMIN");
  expect(html.includes('href="/admin/phieu"')).toBe(role !== "CUSTOMER");
  expect(html.match(/Đăng xuất/g)).toHaveLength(1);
});

test("Danh sách có đường về trang chủ và tài khoản khi đang tải, không hiện số lượng", () => {
  vi.stubGlobal("location", { pathname: customersPath });
  const html = render(h(AdminSync, {
    account: user.id, suspended: null, retry: () => {},
    children: h(Customers, { user: {...user,role:"ADMIN"}, onDenied: () => {}, onLogout }),
  }));
  expect(html).toContain('href="/"');
  expect(html).toContain('href="/tai-khoan"');
  expect(html).toContain("Đang tải danh sách");
  expect(html).not.toContain("<table");
  expect(html).not.toMatch(/\d+ khách hàng/);
});
