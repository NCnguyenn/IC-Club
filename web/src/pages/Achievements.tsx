import { useEffect, useRef, useState } from "react";
import type { ClubData } from "../../../shared/club";
import { Portrait } from "../components/MemberCard";
import "./achievements.css";

const terms = ["Tất cả", "Fall 2025", "Spring 2026", "Summer 2026"];

function awardsInTerm(achievements: string[], selected: string) {
  // Một dòng cho mỗi danh hiệu, mỗi học kỳ đạt danh hiệu vẫn tính một lượt.
  const awards = new Map<string, string[]>();
  for (const term of terms.slice(1)) {
    if (selected !== terms[0] && selected !== term) continue;
    for (const entry of achievements) {
      const [title, semester] = entry.split(" · ");
      if (!title || semester !== term) continue;
      const earned = awards.get(title) ?? [];
      if (!earned.includes(term)) awards.set(title, [...earned, term]);
    }
  }
  return [...awards].map(([title, semesters]) => ({ title, semesters }));
}

function Arrow() {
  return <svg className="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="M5 19 19 5M5 5h14v14" /></svg>;
}

function Medal() {
  return (
    <i aria-hidden="true">
      <svg className="ico" viewBox="0 0 24 24">
        <path d="m9.5 10-5-8H10l2 3.5L14 2h5.5l-5 8.2M12 5.5l-2.3 4.3" />
        <circle cx="12" cy="15.3" r="6.5" />
        <path strokeWidth="1" fill="currentColor" d="m12 12.3.9 1.8 2 .3-1.4 1.5.3 1.9-1.8-.9-1.8.9.3-1.9-1.4-1.5 2-.3Z" />
      </svg>
    </i>
  );
}

function Cover({ images }: Pick<ClubData, "images">) {
  return (
    <section className="cover">
      <div className="frame">
        <div className="lead">
          <div className="kicker">
            <svg className="ico wire" viewBox="0 0 63 24" aria-hidden="true">
              <path d="M1 14h27L38 4h18M16 20h15l8-8h8" />
              <circle cx="59" cy="4" r="2.6" /><circle cx="50" cy="12" r="2.6" />
            </svg>
            Thành tích BTEC IC Club
          </div>
          <h1>Khi nỗ lực<br /><span>được gọi tên.</span></h1>
          <p>Từ đường đua robot đến lễ vinh danh, cùng nhìn lại những dấu mốc đáng tự hào của sinh viên BTEC Cần Thơ.</p>
          <div className="acts">
            <a href="#bang-vinh-danh">Bảng vinh danh
              <svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v17m-7-7 7 7 7-7" /></svg>
            </a>
            <a href="#giai-tap-the">Giải tập thể
              <svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 5 14 14M5 19h14V5" /></svg>
            </a>
          </div>
        </div>
        <div className="hero-image">
          <svg className="board" viewBox="0 0 910 540" preserveAspectRatio="none" aria-hidden="true">
            <g stroke="#ff902c" strokeWidth="2">
              <path id="honor-traces" d="M0 138h52l48-48h86m-149 23h14l44-44h59m596 320h42l56-56h65m-160 79h50l55-55h55M668 543v-25l81-81h55l50-50h60M610 518v-15l80-80M638 521v-12l88-88" />
              <circle cx="33" cy="113" r="4" /><circle cx="6" cy="138" r="4" />
              <circle cx="610" cy="523" r="4" /><circle cx="638" cy="525" r="4" />
              <use href="#honor-traces" className="signal" />
            </g>
          </svg>
          <div className="backpaper" />
          <div className="snap"><img src={images.graduation} alt="Sinh viên BTEC nhận giấy khen tại lễ tốt nghiệp" /></div>
          <img className="prize-pin" src={new URL("./honor-trophy.svg", import.meta.url).href} alt="" />
          <svg className="sparks" viewBox="0 0 62 65" aria-hidden="true">
            <path fill="#ff8726" d="M29 22Q50 22 50 1Q50 22 71 22Q50 22 50 43Q50 22 29 22M0 43Q13 43 13 30Q13 43 26 43Q13 43 13 56Q13 43 0 43Z" />
          </svg>
        </div>
      </div>
    </section>
  );
}

function Honors({ members, images }: Pick<ClubData, "members" | "images">) {
  const [term, setTerm] = useState(terms[0]);
  const winners = members.map(member => ({ member, awards: awardsInTerm(member.achievements, term) }))
    .filter(({ awards }) => awards.length > 0);
  const earned = winners.flatMap(({ awards }) => awards.flatMap(award => award.semesters));
  const summary = `${earned.length} lượt vinh danh · ${winners.length} sinh viên`;
  const single = winners.length === 1;

  return (
    <section className="hall frame" id="bang-vinh-danh" tabIndex={-1} aria-labelledby="honor-title">
      <div className="halltop">
        <div>
          <h2 id="honor-title">Bảng vinh danh<span className="dot">.</span></h2>
          <p role="status">
            {!winners.length ? "Chưa có thành tích trong kỳ này." :
              summary + (term === terms[0] ? ` · ${new Set(earned).size} học kỳ` : "")}
          </p>
        </div>
        <div className="terms" role="group" aria-label="Lọc theo học kỳ">
          {terms.map(item => (
            <button key={item} type="button" aria-pressed={item === term} onClick={() => setTerm(item)}>{item}</button>
          ))}
        </div>
      </div>
      <div className="wall" data-count={winners.length} key={term}>
        {winners.map(({ member, awards }) => (
          <article className="honoree" key={member.id}>
            <div className="portrait"><Portrait member={member} award={images[member.id]} /></div>
            <div className="info">
              <div className="name">
                <h3><a href={`/ve-clb#${member.id}`}>{member.fullName}</a></h3>
                {!single && <i><Arrow /></i>}
              </div>
              <ul>
                {awards.map(({ title, semesters }) => (
                  <li key={title}>
                    <Medal />
                    <div><strong>{title}</strong><small>{semesters.join(" · ")}</small></div>
                  </li>
                ))}
              </ul>
              {single && <span className="go" aria-hidden="true">Xem hồ sơ <Arrow /></span>}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

const photos = [
  ["teamOk", "Electro Design Challenge", "Đội OK tại cuộc thi thiết kế mạch"],
  ["competition", "Thiết kế mạch ứng dụng cơ bản", "Cùng đồng đội sau phần thi"],
  ["ceremony", "Khoảnh khắc nhận giải", "Robot Bứt phá đường đua 2025"],
];

function Highlights({ images }: Pick<ClubData, "images">) {
  return (
    <>
      <section className="collective" id="giai-tap-the" tabIndex={-1} aria-labelledby="prize-title">
        <div className="frame">
          <figure><img src={images.prize} alt="Đội thi và mẫu robot đạt giải Ba" loading="lazy" /></figure>
          <div className="story">
            <div className="kicker">
              <svg className="ico trophy" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 3h12v5a6 6 0 0 1-12 0ZM6 5H2v1q.6 5.4 5 5M18 5h4v1q-.6 5.4-5 5M12 14v4m-3 0h6l2 3H7Z" />
              </svg>
              Thành tích tập thể
            </div>
            <h2 id="prize-title"><span>Giải Ba</span>Robot Bứt phá<br />đường đua 2025<span className="dot">.</span></h2>
            <p>Hai sinh viên BTEC mang chiếc robot từ đường đua lên sân khấu, cùng chia sẻ niềm vui sau những buổi lắp ráp và chạy thử.</p>
            <svg className="finish" viewBox="0 0 396 53" aria-hidden="true">
              <path pathLength="1" d="M2 35h145l17-17h98l9-9h49m-296 39h132l19-19h101l9-9h56" stroke="#ff912e" strokeWidth="2" />
              <g stroke="#ff912e" fill="#fff8ee" strokeWidth="2">
                <circle cx="4" cy="35" r="3" /><circle cx="24" cy="48" r="3" />
                <circle cx="321" cy="9" r="3" /><circle cx="341" cy="20" r="3" />
              </g>
              <g transform="translate(365 2) skewX(-13)" stroke="#aa4709" strokeWidth="2">
                <path d="M0 35V0H27V20H0" />
                <path fill="#f87914" stroke="none" d="M1 0H9V10H1ZM18 0H27V10H18ZM9 10H18V20H9Z" />
              </g>
            </svg>
          </div>
        </div>
      </section>
      <section className="gallery frame">
        <div className="gallerytop">
          <h2>Qua ống kính<span className="dot">.</span></h2><i />
          <svg className="ico pulse" viewBox="0 0 33 24" aria-hidden="true"><path d="M1 12h7l4-9 6 18 4-9h10" /></svg>
        </div>
        <div className="gridpics">
          {photos.map(([key, title, description]) => (
            <figure key={key}>
              <img src={images[key]} alt="" loading="lazy" />
              <figcaption><h3>{title}</h3><p>{description}</p></figcaption>
            </figure>
          ))}
        </div>
      </section>
    </>
  );
}

export function Achievements({ images, members }: ClubData) {
  const page = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!page.current || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("in-view");
        observer.unobserve(entry.target);
      }
    });
    page.current.querySelectorAll(".finish, .gridpics figure").forEach(item => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="honor" ref={page}>
      <Cover images={images} />
      <Honors members={members} images={images} />
      <Highlights images={images} />
    </div>
  );
}
