import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ClubData, ClubMember } from "../shared/club";
import { showcase } from "../server/showcase";
import { Home } from "../web/src/pages/Home";

const members = Array.from({ length: 6 }, (_, index): ClubMember => ({
  id: `profile-${index}`,
  fullName: `Hồ sơ ${index}`,
  groupCode: index < 3 ? "MENTOR" : "LEADERSHIP",
  title: `Vai trò ${index}`,
  initials: `HS${index}`,
  phone: null,
  image: index === 4 ? null : `/private/${index}.webp`,
  imageAlt: index === 4 ? null : `Chân dung ${index}`,
  achievements: [
    ["Tham gia hoạt động chuyên môn."],
    ["Đang cập nhật."],
    ["Đang cập nhật."],
    ["Knight · Fall 2025", "Excellent Student · Spring 2026"],
    ["Outstanding Student · Fall 2025", "Excellent Student · Spring 2026"],
    ["Outstanding Active Student · Spring 2026", "Outstanding Active Student · Summer 2026", "Knight · Summer 2026"],
  ][index],
}));

const data: ClubData = {
  showcase,
  address: "",
  members,
  images: { team: "/private/team.webp", model: "/private/model.webp", "profile-4": "/private/award.webp" },
};

function render(page: Parameters<typeof Home>[0]["page"], club = data) {
  return renderToStaticMarkup(createElement(Home, { page, data: club }));
}

describe("Studio V3 sau đăng nhập", () => {
  it("trang chủ dùng ảnh hoạt động từ API và dẫn đến các mục nội bộ", () => {
    const html = render("home");
    expect(html).toContain('src="/private/team.webp"');
    for (const url of ["/ve-clb", "/san-pham", "/thanh-tich"]) {
      expect(html).toContain(`href="${url}"`);
    }
    expect(html).toContain("Từ ý tưởng nhỏ.");
    expect(html).toContain("Đến những mạch lớn.");
    expect(html).toContain("Gặp gỡ đội ngũ");
    expect(html).toContain("Khám phá mô hình");
    expect(html.match(/<h2\b/g)).toHaveLength(5);
    expect(html).toContain("Thiết kế vi mạch");
    for (const step of showcase.room.steps) expect(html).toContain(step);
  });

  it("dải ảnh chỉ đọc ảnh hoạt động do máy chủ cung cấp", () => {
    const html = render("home", { ...data, images: {
      solder: "/private/solder.webp", competition: "/private/competition.webp",
      track: "/private/track.webp", mentor: "/private/mentor.webp", graduation: "/private/graduation.webp",
    } });
    expect(html).toContain("Khoảnh khắc đáng nhớ");
    expect(html).toContain('src="/private/solder.webp"');
    expect(html).toContain('src="/private/graduation.webp"');
    expect(html).not.toContain("/assets/Anh-");
  });

  it("Về CLB dùng ảnh riêng và phân biệt ngày lập đề án với các cuộc thi", () => {
    const keys = ["mentor", "teamOk", "prize", "founders", "team", "hands", "solder"];
    const images = Object.fromEntries(keys.map(key => [key, "/private/" + key + ".webp"]));
    const html = render("about", { ...data, images });
    expect(html).toContain("Một mạch điện.");
    expect(html).toContain("Nhiều góc nhìn.");
    expect(html).toContain("30.05.2025");
    expect(html).toContain("13.12.2026");
    expect(html).toContain("Đề án thành lập CLB");
    expect(html).toContain("Quyền lợi thành viên");
    for (const src of Object.values(images)) expect(html).toContain('src="' + src + '"');
    expect(html).not.toContain("/assets/Anh-");
  });

  it("sơ đồ nối từng tên với thẻ nhận tiêu điểm, Mentor trước Ban Chủ nhiệm", () => {
    const html = render("about");
    expect(html).toContain("Sơ đồ tổ chức");
    expect(html.match(/aria-expanded="false" aria-controls="(?:awards-[^"]+|so-do)"/g)).toHaveLength(7);
    let last = -1;
    for (const member of members) {
      expect(html).toContain(`href="#${member.id}"`);
      const position = html.indexOf(`id="${member.id}"`);
      expect(position).toBeGreaterThan(last);
      last = position;
      expect(html).toContain(member.fullName);
      expect(html).toContain(member.title);
      expect(html).toContain(member.imageAlt ?? member.initials);
    }
    expect(html.match(/<article [^>]*tabindex="-1"/gi)).toHaveLength(6);
    expect(html.match(/Đang cập nhật\./g)).toHaveLength(2);
  });

  it("chỉ trưng bày ba mô hình, không có thao tác bán hàng", () => {
    const html = render("products");
    expect(html.match(/<h2\b/g)).toHaveLength(3);
    expect(html).toContain("Phòng sạch quang khắc");
    expect(html).toContain("Robot xe xúc mini");
    expect(html.replace(/<[^>]+>/g, "")).toContain("Hiệp sĩ BTEC &amp; Koala");
    expect(html).toContain('src="/private/model.webp"');
    expect(html).not.toMatch(/<form|giỏ hàng|đặt mua|mua ngay|báo giá|₫|href="\/cua-hang/i);
  });

  it("Sản phẩm dùng ảnh riêng, giải thích các bước xử lý wafer, cấu tạo xe và tệp in", () => {
    const html = render("products", {
      ...data, images: { ...data.images, loader: "/private/xe.webp", knight: "/private/in.webp" },
    });
    expect(html).toContain("Từ bản vẽ");
    expect(html).toContain("đến mô hình.");
    expect(html).toContain('href="#ban-dan"');
    expect(html).toContain('id="ban-dan"');
    for (const step of showcase.room.steps) expect(html).toContain(step);
    expect(html).toContain("Gầu xúc và tay nâng");
    expect(html).toContain("Khung xe bốn bánh");
    expect(html).toContain(showcase.figures.formats);
    for (const key of ["model", "xe", "in"]) expect(html).toContain('src="/private/' + key + '.webp"');
    expect(html).not.toContain("/assets/Anh-");
  });

  it("Sản phẩm không mở trình xem ảnh nếu thiếu ảnh riêng", () => {
    const html = render("products", { ...data, images: {} });
    expect(html.match(/Ảnh đang cập nhật/g)).toHaveLength(3);
    expect(html).not.toContain("Phóng to");
    expect(html).toContain(showcase.loader.name);
  });

  it("Thành tích tách giải đội khỏi bảng cá nhân, dùng ảnh riêng đúng từng mục", () => {
    const keys = ["graduation", "prize", "teamOk", "competition", "ceremony"];
    const images = Object.fromEntries(keys.map(key => [key, "/private/" + key + ".webp"]));
    const html = render("achievements", { ...data, images });
    expect(html).toContain("Khi nỗ lực");
    expect(html).toContain("được gọi tên.");
    expect(html).toContain('href="#bang-vinh-danh"');
    expect(html).toContain('href="#giai-tap-the"');
    expect(html).toContain("Qua ống kính");
    expect(html.match(/<figure\b/g)).toHaveLength(4);
    for (const src of Object.values(images)) expect(html).toContain('src="' + src + '"');
    expect(html).not.toContain("/assets/Anh-");
  });

  it("đếm từng lượt theo kỳ, gộp danh hiệu trùng và bỏ qua dữ liệu không có học kỳ", () => {
    const html = render("achievements");
    expect(html).toContain("7 lượt vinh danh · 3 sinh viên · 3 học kỳ");
    expect(html.match(/Outstanding Active Student/g)).toHaveLength(1);
    expect(html).toContain("Spring 2026 · Summer 2026");
    const subset = render("achievements", { ...data, members: [members[0], members[3]] });
    expect(subset).toContain("2 lượt vinh danh · 1 sinh viên · 2 học kỳ");
  });

  it("vinh danh đúng hồ sơ có kỳ, dùng ảnh vinh danh hoặc chân dung dự phòng", () => {
    const html = render("achievements");
    expect(html).toContain('aria-pressed="true"');
    expect(html.match(/aria-pressed="false"/g)).toHaveLength(3);
    for (const member of members.slice(3)) {
      expect(html).toContain(`href="/ve-clb#${member.id}"`);
      expect(html).toContain(member.fullName);
    }
    expect(html).toContain("<strong>Knight</strong><small>Fall 2025</small>");
    expect(html).toContain("Outstanding Active Student");
    expect(html).toContain("<strong>Knight</strong><small>Summer 2026</small>");
    expect(html).toContain('src="/private/award.webp"');
    expect(html).toContain('src="/private/3.webp"');
    expect(html).not.toMatch(/Đang cập nhật|Tham gia hoạt động|Hồ sơ [012]/);
  });

  it("báo trống khi chưa có danh hiệu theo kỳ", () => {
    const html = render("achievements", { ...data, members: members.slice(0, 3) });
    expect(html).toContain("Chưa có thành tích");
    expect(html).not.toContain("/ve-clb#");
  });
});
