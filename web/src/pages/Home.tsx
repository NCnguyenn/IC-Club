import { useState } from "react";
import type { ClubData } from "../../../shared/club";
import { About } from "./About";
import { Achievements } from "./Achievements";
import { Moments } from "./Moments";
import { Products } from "./Products";
import circuit from "./home-circuit.webp";
import "./studio-pages.css";
import "./home.css";

function Arrow() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13" /></svg>;
}

function Trace() {
  return (
    <svg viewBox="0 0 63 24" className="home-trace" aria-hidden="true">
      <path d="M1 14h27L38 4h18M16 20h15l8-8h8" />
      <circle cx="59" cy="4" r="2.6" /><circle cx="50" cy="12" r="2.6" />
    </svg>
  );
}

function Hero() {
  return (
    <section className="home-cover">
      <svg className="home-circuit" aria-hidden="true" viewBox="0 0 2022 778" preserveAspectRatio="xMidYMid slice">
        <image href={circuit} width="2022" height="778" />
        <path d="M662 726 905 624 960 551 1076 503" />
        <path d="M2022 162 1804 233 1753 293 1696 312" />
        <path d="M2022 526 1914 498 1873 459 1778 433" />
      </svg>
      <div className="home-stage">
        <h1>
          <span className="home-ident"><Trace />Câu lạc bộ Vi mạch BTEC</span>
          Từ ý tưởng nhỏ.<br /><span>Đến những mạch lớn.</span>
        </h1>
        <p>Cùng sinh viên BTEC Cần Thơ khám phá điện tử, bán dẫn và hành trình tạo nên những sản phẩm công nghệ từ chính đôi tay mình.</p>
        <div className="home-buttons">
          <a className="home-solid" href="/ve-clb">Khám phá CLB <Arrow /></a>
          <a className="home-outline" href="/san-pham">Xem sản phẩm
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 12h18m-8-8 8 8-8 8" /></svg>
          </a>
        </div>
      </div>
    </section>
  );
}

const fields = [
  ["Điện tử ứng dụng", "Lắp linh kiện, đo tín hiệu và tìm lỗi trên mạch.",
    "Bắt đầu bằng cách đọc sơ đồ, chọn linh kiện và thử từng phần của mạch trước khi hàn."],
  ["Thiết kế vi mạch", "Khám phá cách các cổng logic hoạt động trong chip.",
    "Thử thay đổi từng tín hiệu đầu vào và dự đoán kết quả ở đầu ra của một mạch logic."],
  ["Robotics và tự động hóa", "Dùng cảm biến để điều khiển chuyển động của robot.",
    "Từ tín hiệu cảm biến, tìm cách điều chỉnh tốc độ từng bánh để xe đi theo vạch."],
  ["Thiết kế và chế tạo mô hình", "Dựng hình 3D, in thử và lắp ráp các chi tiết.",
    "Từ bản phác thảo đến tệp in 3D, kiểm tra kích thước và độ khớp của các bộ phận."],
];

function Fields() {
  const [active, setActive] = useState<number>();
  return (
    <section className="home-skills" aria-labelledby="home-fields">
      <div className="home-stage">
        <div className="home-sethead">
          <h2 id="home-fields">Chúng tôi làm gì<span>?</span></h2>
          <i className="home-line" />
          <svg viewBox="0 0 33 24" className="home-pulse" aria-hidden="true"><path d="M1 12h7l4-9 6 18 4-9h10" /></svg>
        </div>
        <div className="home-groups">
          {fields.map(([name, description, detail], i) => (
            <article key={name}>
              <div className="home-top" aria-hidden="true">
                <small>0{i + 1}</small>
                <svg viewBox="0 0 24 24"><path d="M5 12h14M12 5v14" /></svg>
              </div>
              <div className="home-art" />
              <h3>
                <button type="button" aria-expanded={active === i} aria-controls={"field-" + i}
                  onClick={() => setActive(active === i ? undefined : i)}>{name}</button>
              </h3>
              <p>{description}</p>
              <p id={"field-" + i} hidden={active !== i}>{detail}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Overview({ images, showcase: { room } }: ClubData) {
  return (
    <>
      <section className="home-intro home-stage">
        <div className="home-mosaic">
          <img src={images.team} alt="Nhóm sinh viên cùng xem kết quả trên máy tính" />
          <img src={images.hands} alt="Thực hành hàn mạch" />
          <img src={images.group} alt="Mentor và Ban Chủ nhiệm CLB" />
        </div>
        <div>
          <Trace />
          <h2>Bên trong <br />BTEC IC Club<em>.</em></h2>
          <p>Ở bàn thực hành, sinh viên và giảng viên cùng đọc sơ đồ, hàn linh kiện và đo từng tín hiệu. Khi mạch chưa chạy, cả nhóm lần theo từng kết nối để tìm lời giải.</p>
          <a className="home-more" href="/ve-clb#doi-ngu">Gặp gỡ đội ngũ <Arrow /></a>
        </div>
      </section>
      <Fields />
      <section className="home-featured">
        <div className="home-stage">
          <div className="home-feature-title">
            <div className="home-ident"><Trace />Sáng tạo nổi bật</div>
            <h2>{room.name}<em>.</em></h2>
          </div>
          <div className="home-product">
            <img src={images.model} alt={room.alt} loading="lazy" />
            <img src={images.lab} alt={room.detailAlt} loading="lazy" />
          </div>
          <div className="home-feature-info">
            <p>Mô hình thu nhỏ giúp bạn theo dõi từng bước xử lý tấm wafer, từ lúc làm sạch bề mặt đến khi phơi dưới tia UV.</p>
            <ol className="home-process">
              {room.steps.map(step => <li key={step}>{step}</li>)}
            </ol>
            <a className="home-solid" href="/san-pham">Khám phá mô hình <Arrow /></a>
          </div>
        </div>
      </section>
      <Moments images={images} />
      <section className="home-award">
        <div className="home-stage">
          <img src={images.prize} alt="Đội thi robot và mô hình trên bục nhận giải Ba" loading="lazy" />
          <div>
            <div className="home-ident">
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M6.5 3h11v4c0 5-2 8-5.5 8s-5.5-3-5.5-8V3Zm0 2H2v1a6 6 0 0 0 5.8 6m9.7-7H22v1a6 6 0 0 1-5.8 6M12 15v3m-4 3h8m-7 0v-1.5c0-.83.67-1.5 1.5-1.5h3c.83 0 1.5.67 1.5 1.5V21" />
              </svg>
              Dấu ấn BTEC IC Club
            </div>
            <h2>Giải Ba cuộc thi<br />Robot Bứt phá <span>đường đua 2025<em>.</em></span></h2>
            <p>Từ những lần chạy thử đến bục nhận giải, chiếc robot nhỏ ghi dấu công sức của cả đội.</p>
            <a className="home-more" href="/thanh-tich">Xem các thành tích <Arrow /></a>
          </div>
        </div>
      </section>
    </>
  );
}

export function Home({ page, data }: {
  page: "home" | "about" | "products" | "achievements";
  data?: ClubData;
}) {
  const loading = <p role="status" className="py-20 text-center">Đang tải thông tin CLB…</p>;
  if (page === "home") return (
    <div className="club-home">
      <Hero />
      {data ? <Overview {...data} /> : loading}
    </div>
  );
  if (!data) return loading;
  if (page === "about") return <About {...data} />;
  if (page === "achievements") return <Achievements {...data} />;
  return <Products {...data} />;
}
