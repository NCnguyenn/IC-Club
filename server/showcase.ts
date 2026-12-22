import type { ClubData } from "../shared/club";

// Nội dung trưng bày Studio V3 do CLB cung cấp, độc lập với danh mục bán hàng.
export const showcase: ClubData["showcase"] = {
  room: {
    name: "Phòng sạch quang khắc",
    description: "Nhìn từ trên cao, bạn có thể thấy cách bố trí buồng thổi khí và các trạm xử lý wafer trong phòng sạch thu nhỏ.",
    alt: "Mô hình phòng sạch với buồng thổi khí và các trạm xử lý wafer",
    detailAlt: "Mô hình phòng sạch trên bàn thực hành",
    steps: ["Rửa và phủ lót", "Phủ quay", "Nung mềm", "Phơi UV"],
  },
  loader: {
    name: "Robot xe xúc mini",
    description: "Chiếc xe xúc quen thuộc ở công trường nay nằm gọn trên bàn thực hành.",
    alt: "Robot bốn bánh với gầu xúc màu vàng",
  },
  figures: {
    name: "Hiệp sĩ", subtitle: "BTEC & Koala",
    description: "Từ một bức ảnh 2D, cái bắt tay giữa hiệp sĩ và Koala được dựng lại thành mô hình ba chiều",
    detail: "sẵn sàng để in thử",
    formats: "STL / 3MF", alt: "Thiết kế 3D hiệp sĩ BTEC bắt tay Koala",
  },
};
