import type { ClubData } from "../../../shared/club";
import { About } from "./About";
import { Achievements } from "./Achievements";
import { Products } from "./Products";
import "./studio-pages.css";

function Arrow() {
  return (
    <svg width="1.15em" height="1.15em" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 20 20 4M5 4h15v15" />
    </svg>
  );
}

function Overview({ images, showcase }: ClubData) {
  return (
    <>
      <section className="studio-hero studio-dark">
        <div aria-hidden="true">
          <img src="/assets/hero.jpg" alt="" fetchPriority="high" />
          <span>Vi mạch</span><span>Chân IC</span>
        </div>
        <p className="studio-label">BTEC FPT Cần Thơ</p>
        <h1>Câu lạc bộ <span>Vi mạch BTEC</span></h1>
        <p>Từ linh kiện đầu tiên đến sản phẩm của cả nhóm.</p>
        <div>
          <a href="/ve-clb">Khám phá CLB <Arrow /></a>
          <a href="#lien-he">Liên hệ <Arrow /></a>
        </div>
      </section>
      <section className="studio-practice">
        <div>
          <i className="studio-trace" />
          <h2>Học bằng<br />cách làm.<span>Lớn lên qua<br />từng lần thử.</span></h2>
          <p>Cùng đọc sơ đồ, thử mạch và tìm cách sửa khi kết quả chưa như dự tính.</p>
          <i className="studio-trace" />
        </div>
        <img src={images.team} alt="Nhóm sinh viên cùng xem kết quả trên máy tính" />
      </section>
      <section className="studio-solder">
        <div>
          <i className="studio-trace" />
          <h2>Từ sơ đồ <span>đến mối hàn</span></h2>
          <ol className="studio-steps"><li>Hàn linh kiện</li><li>Lắp thử</li></ol>
        </div>
        <img src={images.solder} alt="Sinh viên tập trung hàn linh kiện" loading="lazy" />
        <img src={images.track} alt="Thử nghiệm robot trên đường đua" loading="lazy" />
      </section>
      <section className="studio-fields studio-dark">
        <h2>Lĩnh vực<br />chuyên môn</h2>
        <i className="studio-trace" />
        <ol className="studio-steps">
          <li>Điện tử ứng dụng</li><li>Bán dẫn và vi mạch</li><li>Đo kiểm và xử lý lỗi</li>
          <li>Thiết kế PCB</li><li>Chế tạo sản phẩm</li>
        </ol>
      </section>
      <div className="studio-highlights">
        <section>
          <img src={images.model} alt={showcase.room.alt} loading="lazy" />
          <h2>{showcase.room.name}</h2>
          <a href="/san-pham">Xem sản phẩm <Arrow /></a>
        </section>
        <section>
          <img src={images.prize} alt="Đội thi robot nhận giải" loading="lazy" />
          <h2>Giải Ba cuộc thi robot 2025</h2>
          <a href="/thanh-tich">Xem thành tích <Arrow /></a>
        </section>
      </div>
    </>
  );
}

const pages = { home: Overview, about: About, products: Products, achievements: Achievements };

export function Home({ page, data }: {
  page: "home" | "about" | "products" | "achievements";
  data: ClubData;
}) {
  const Page = pages[page];
  return <div className="studio-page"><Page {...data} /></div>;
}
