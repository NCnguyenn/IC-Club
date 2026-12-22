import { useEffect, useRef, useState } from "react";
import team from "../../../assets/landing/team.jpg";
import board from "../../../assets/landing/board.jpg";
import scope from "../../../assets/landing/scope.jpg";
import chip from "../../../assets/landing/chip.svg";
import light from "../../../assets/landing/light.jpg";
import bridge from "../../../assets/landing/bridge.svg";
import "./landing.css";

const logo = "/assets/btec-ic-logo.png";
export const hero = import.meta.env.PROD ? "/assets/hero-1536.webp" : "/assets/hero.jpg";
export const heroSet = import.meta.env.PROD ? "/assets/hero-800.webp 800w, /assets/hero-1536.webp 1536w" : undefined;
export const heroSizes = "(max-width: 767px) 100vw, 75vw";

const activities = [
  {
    image: board,
    alt: "Bảng cắm thử với đèn LED, đồng hồ đo điện và dây nối",
    title: "Đọc sơ đồ và lắp mạch",
    description: "Tìm điện trở, đèn LED và đường cấp nguồn trên sơ đồ, rồi nối từng linh kiện trên bảng cắm thử.",
  },
  {
    image: scope,
    alt: "Sóng hình sin và sóng vuông trên máy hiện sóng",
    title: "Đo tín hiệu, tìm lỗi",
    description: "Quan sát dạng sóng trên máy hiện sóng. So sánh với dự đoán để tìm ra chỗ mạch chạy sai.",
  },
  {
    image: chip,
    alt: "Minh họa các đường dẫn nối với chân vi mạch",
    title: "Thiết kế vi mạch",
    description: "Cùng nhóm vẽ sơ đồ logic, mô phỏng và kiểm tra từng trường hợp trước khi chỉnh lại thiết kế.",
  },
];

const questions = [
  ["Chưa biết điện tử thì bắt đầu từ đâu?",
    "Hãy thử một mạch đèn LED đơn giản. Bạn sẽ học cách đọc ký hiệu, phân biệt hai chân đèn và kiểm tra từng điểm nối khi đèn chưa sáng."],
  ["Tôi cần tạo mật khẩu trước khi đăng nhập không?",
    "Không. Bạn chỉ cần chọn Google hoặc nhập email để nhận mã OTP."],
  ["Tôi chưa nhận được mã OTP thì làm gì?",
    "Hãy kiểm tra địa chỉ email và thư mục thư rác. Khi hết thời gian chờ, bạn có thể yêu cầu gửi lại mã."],
  ["Tôi nên chọn mục nào khi đăng nhập?",
    "Chọn Khách hàng để dùng Google hoặc email. Mục Ban Chủ nhiệm dành cho người đã được cấp quyền quản trị."],
];

function Arrow({ className = "-rotate-45" }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} width="1.3em" height="1.3em" viewBox="0 0 24 24">
      <path d="M3 12h18m-9-8 9 8-9 8" />
    </svg>
  );
}

function LandingHeader() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  return (
    <header id="dau-trang" tabIndex={-1} className="relative z-10 bg-surface"
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={event => {
        if (open && event.key === "Escape") {
          setOpen(false);
          toggle.current?.focus();
        }
      }}>
      <div className="landing-wrap flex min-h-18 items-center gap-2 lg:min-h-23 lg:justify-between">
        <div className="landing-brand mr-auto flex items-center font-black lg:mr-0">
          <img src={logo} width="78" height="58" alt="" />
          <span>BTEC IC Club<span className="block font-bold tracking-[.22em] text-muted uppercase">Cần Thơ</span></span>
        </div>
        <button ref={toggle} type="button" aria-label={open ? "Đóng menu" : "Mở menu"}
          aria-expanded={open} aria-controls="muc-luc" onClick={() => setOpen(!open)}
          className="order-last -mr-2 grid size-11 shrink-0 place-items-center lg:hidden">
          <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24">
            <path d={open ? "M5 5l14 14M5 19 19 5" : "M3 5h18M3 12h18M3 19h12"} />
          </svg>
        </button>
        <nav id="muc-luc" aria-label="Giới thiệu CLB" onClick={() => setOpen(false)}
          className={`${open ? "grid" : "hidden"} landing-nav lg:flex`}>
          <a href="#ve-clb">Về CLB</a>
          <a href="#hoat-dong">Hoạt động</a>
          <a href="#goc-thuc-hanh">Góc thực hành</a>
          <a href="#tham-gia">Tham gia</a>
          <a href="#hoi-dap">Hỏi đáp</a>
        </nav>
        <a className="landing-cta" href="/dang-nhap">Đăng nhập <Arrow /></a>
      </div>
    </header>
  );
}

function Annotation({ label }: { label: string }) {
  return (
    <span className="landing-note" aria-hidden="true">
      <svg viewBox="0 0 140 122">
        <path d="M24 98 104 18h36" />
        <circle cx="14" cy="108" r="13" />
        <circle cx="14" cy="108" r="5.5" className="fill-accent stroke-none" />
      </svg>
      <span>{label}</span>
    </span>
  );
}

export function Landing() {
  useEffect(() => {
    // Trình duyệt có thể tìm điểm cuộn trước khi kiểm tra phiên xong.
    const target = document.getElementById(location.hash.slice(1));
    if (target?.matches(".landing section")) target.scrollIntoView();
  }, []);

  return (
    <div className="landing">
      <LandingHeader />
      <main id="noi-dung" tabIndex={-1}>
        <section className="landing-banner landing-hero">
          <div className="landing-photo">
            <img src={hero} srcSet={heroSet} sizes={heroSizes} alt="Vi mạch trên bảng mạch điện tử" fetchPriority="high" />
            <Annotation label="Vi mạch" />
          </div>
          <div className="landing-wrap relative">
            <p className="landing-label">BTEC FPT Cần Thơ</p>
            <h1>Câu lạc bộ <span className="block text-accent">Vi mạch BTEC</span></h1>
            <p className="max-w-[20em]">Cùng học điện tử từ chiếc đèn LED đầu tiên đến bản thiết kế vi mạch của cả nhóm.</p>
            <div className="landing-actions flex flex-wrap items-center font-semibold">
              <a href="#ve-clb" className="landing-cta">Khám phá CLB <Arrow className="rotate-90" /></a>
              <a href="#tham-gia" className="inline-flex min-h-11 items-center gap-3 hover:underline">
                Cách tham gia <Arrow className="rotate-45" />
              </a>
            </div>
          </div>
        </section>

        <section id="ve-clb" className="landing-wrap landing-about grid">
          <div className="md:self-end">
            <p className="landing-label">Về câu lạc bộ</p>
            <h2>Từ sơ đồ trên giấy <br />đến mạch chạy thật.</h2>
          </div>
          <div className="landing-team relative md:col-start-1 md:row-span-2 md:row-start-1 md:self-center">
            <img src={team} alt="Sinh viên cùng lắp mạch điện trên bàn thực hành" loading="lazy" />
            <svg aria-hidden="true" viewBox="0 0 140 70">
              <path d="M16 46h16V24h22v22h23V24h23v22h19" />
              <circle cx="119" cy="46" r="3" className="fill-current" />
            </svg>
          </div>
          <div className="space-y-4 text-muted">
            <p>Ở BTEC IC Club, sinh viên BTEC FPT Cần Thơ cùng học điện tử qua thực hành. Bạn có thể bắt đầu
              <span className="md:hidden"> từ những linh kiện đơn giản.</span>
              <span className="hidden md:inline"> bằng việc nhận diện linh kiện và đọc những ký hiệu đầu tiên.</span>
            </p>
            <p>Mục tiêu<span className="hidden md:inline"> của mỗi buổi học</span> là tự tay lắp thử, hiểu vì sao mạch hoạt động và cùng nhóm tìm cách sửa khi gặp lỗi.</p>
          </div>
        </section>

        <section id="hoat-dong" className="landing-section bg-surface">
          <div className="landing-wrap">
            <p className="landing-label">Hoạt động</p>
            <div className="flex items-end justify-between">
              <h2>Bạn sẽ làm gì ở CLB?</h2>
              <svg aria-hidden="true" className="hidden w-[16%] text-accent md:block" viewBox="0 0 200 48">
                <path d="M1 33h91l23-23h67M29 44h67l22-21h37" />
                <circle cx="189" cy="10" r="7" /><circle cx="160" cy="23" r="5" />
              </svg>
            </div>
            <ol className="landing-cards grid gap-x-[2.25%] gap-y-16 md:grid-cols-3">
              {activities.map(({ title, image, alt, description }) => (
                <li key={title} className="relative">
                  <img src={image} alt={alt} loading="lazy" />
                  <h3>{title}</h3>
                  <p className="text-muted">{description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="goc-thuc-hanh" className="landing-banner landing-example">
          <div className="landing-photo">
            <img src={light} alt="Đèn LED nối với quang trở trên bảng cắm thử" loading="lazy" />
            <Annotation label="Quang trở" />
          </div>
          <div className="landing-wrap relative">
            <p className="landing-label">Góc thực hành <span>/</span> Ví dụ</p>
            <h2>Đèn tự sáng <span className="block text-accent">khi trời tối</span></h2>
            <p className="max-w-[25em]">Vì sao đèn đường biết lúc nào cần bật? Thử dùng quang trở để cảm nhận ánh sáng và điều khiển một đèn LED.</p>
            <ol className="grid gap-4 font-semibold">
              <li>Thử che quang trở để mô phỏng trời tối.</li>
              <li>Điều chỉnh ngưỡng bật đèn.</li>
              <li>Chiếu sáng trở lại và quan sát đèn tắt.</li>
            </ol>
          </div>
        </section>

        <section id="tham-gia" className="landing-wrap landing-section landing-join grid">
          <div>
            <p className="landing-label">Cách tham gia</p>
            <h2>Cùng thử mạch <br />đầu tiên nhé!</h2>
            <p className="max-w-[24em] text-muted">Bạn có thể khám phá CLB ngay tại đây. Khi cần vào tài khoản, hãy làm theo ba bước sau.</p>
          </div>
          <ol className="grid gap-8 md:col-start-2 md:row-span-2 md:row-start-1 md:self-center">
            <li><h3>Mở trang đăng nhập</h3><p>Nhấn Đăng nhập và giữ tab Khách hàng.</p></li>
            <li><h3>Chọn cách đăng nhập</h3><p>Tiếp tục với Google hoặc nhập email để nhận mã OTP.</p></li>
            <li><h3>Xác nhận tài khoản</h3><p>Chọn tài khoản Google của bạn hoặc nhập mã 6 chữ số trong email.</p></li>
          </ol>
          <a href="/dang-nhap" className="landing-cta md:justify-self-start">Đăng nhập <Arrow /></a>
        </section>

        <section id="hoi-dap" className="landing-section bg-surface">
          <div className="landing-wrap landing-faq grid items-start gap-y-7 md:grid-cols-[40%_60%]">
            <div>
              <p className="landing-label">Hỏi đáp</p>
              <h2>Bạn còn <br className="hidden md:block" />thắc mắc?</h2>
            </div>
            <div className="border-b border-line">
              {questions.map(([question, answer], index) => (
                <details key={question} name="hoi-dap" open={index === 0} className="border-t border-line">
                  <summary>{question}</summary>
                  <p className="text-muted">{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-accent">
          <div className="landing-wrap landing-location grid items-center gap-y-6 md:grid-cols-[54%_46%]">
            <div>
              <p className="flex items-center gap-4 text-[.77em] font-bold uppercase">
                <svg aria-hidden="true" width="24" height="26" viewBox="0 0 24 26">
                  <path d="M12 25 5 16a9 9 0 1 1 14 0Z" /><circle cx="12" cy="10.5" r="3" />
                </svg>
                Địa điểm
              </p>
              <h2>BTEC FPT Cần Thơ</h2>
              <p className="font-semibold">Đường số 22, phường Cái Răng, thành phố Cần Thơ</p>
            </div>
            <img src={bridge} alt="" loading="lazy" />
          </div>
        </section>
      </main>
      <footer className="bg-ink text-surface">
        <div className="landing-wrap flex min-h-21 items-center justify-between md:min-h-26">
          <p className="flex items-center gap-4 font-black">
            BTEC IC Club <span className="hidden text-[.8em] font-semibold whitespace-pre text-line md:inline">/    Cần Thơ</span>
          </p>
          <a className="flex min-h-11 items-center gap-3 font-semibold hover:underline md:gap-6" href="#dau-trang">
            Về đầu trang <Arrow className="-rotate-90 text-accent" />
          </a>
        </div>
      </footer>
    </div>
  );
}
