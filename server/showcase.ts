import type { ClubData } from "../shared/club";

// Nội dung trưng bày Studio V3 do CLB cung cấp, độc lập với danh mục bán hàng.
export const showcase: ClubData["showcase"] = {
  room: {
    name: "Phòng sạch quang khắc",
    description: "Mô hình minh họa các công đoạn xử lý wafer trong phòng sạch.",
    alt: "Mô hình phòng sạch với buồng thổi khí và các trạm xử lý wafer",
    detailAlt: "Mô hình phòng sạch trên bàn thực hành",
    steps: ["Rửa và phủ lót", "Phủ quay", "Nung mềm", "Phơi UV"],
  },
  loader: {
    name: "Robot xe xúc mini",
    description: "Cơ cấu gầu xúc trên khung xe bốn bánh.",
    alt: "Robot bốn bánh với gầu xúc màu vàng",
  },
  figures: {
    name: "Hiệp sĩ", subtitle: "BTEC & Koala",
    description: "Từ hình ảnh 2D đến mô hình 3D", detail: "sẵn sàng cho in thử",
    formats: "STL / 3MF", alt: "Thiết kế 3D hiệp sĩ BTEC bắt tay Koala",
  },
};
