import { useState } from "react";
import type { ClubData } from "../../../shared/club";
import { Portrait } from "../components/MemberCard";

const terms = ["Tất cả", "Fall 2025", "Spring 2026", "Summer 2026"];

function awardsInTerm(achievements: string[], selected: string) {
  const awards = new Map<string, { title: string; seasons: string[]; year: string }>();
  for (const entry of achievements) {
    const [title, term] = entry.split(" · ");
    if (!term || !terms.includes(term) || (selected !== terms[0] && term !== selected)) continue;
    const [season, year] = term.split(" ");
    const key = `${title} ${year}`;
    const award = awards.get(key);
    if (award) award.seasons.push(season);
    else awards.set(key, { title, seasons: [season], year });
  }
  return [...awards.values()].map(({ title, seasons, year }) => `${title} · ${seasons.join(" & ")} ${year}`);
}

export function Achievements({ images, members }: ClubData) {
  const [term, setTerm] = useState(terms[0]);
  const winners = members.map(member => ({ member, awards: awardsInTerm(member.achievements, term) }))
    .filter(({ awards }) => awards.length > 0);

  return (
    <>
      <section className="studio-graduation studio-dark">
        <div>
          <i className="studio-trace" />
          <p className="studio-label">BTEC IC Club / Cần Thơ</p>
          <h1>Thành tích.</h1>
          <p>Những dấu ấn đáng tự hào.</p>
        </div>
        <img src={images.graduation} alt="Thành viên CLB nhận giấy khen tại lễ tốt nghiệp" />
      </section>
      <section className="studio-prize">
        <img src={images.prize} alt="Đội thi và mẫu robot đạt giải Ba" />
        <div>
          <p className="studio-label">Thành tích tập thể</p>
          <h2>Giải Ba <span>Robot Bứt phá đường đua <b>2025</b></span></h2>
          <i className="studio-trace" />
        </div>
      </section>
      <section className="studio-awards studio-dark">
        <i className="studio-trace" />
        <h2>Hành trình vinh danh</h2>
        <div role="group" aria-label="Lọc theo học kỳ">
          {terms.map(item => (
            <button key={item} type="button" aria-pressed={item === term} onClick={() => setTerm(item)}>
              {item}
            </button>
          ))}
        </div>
        <div className="studio-cards" aria-live="polite">
          {winners.length === 0 && <p>Chưa có thành tích trong kỳ này.</p>}
          {winners.map(({ member, awards }) => (
            <article key={member.id}>
              <Portrait member={member} award={images[member.id]} />
              <div>
                <h3><a href={`/ve-clb#${member.id}`}>{member.fullName}</a></h3>
                <ul>{awards.map(award => <li key={award}>{award}</li>)}</ul>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="studio-moments">
        <h2>Khoảnh khắc<br />đáng nhớ</h2>
        <figure><img src={images.ceremony} alt="Sinh viên nhận giải thưởng" loading="lazy" /><figcaption>Trao giải robot</figcaption></figure>
        <figure><img src={images.competition} alt="Nhóm sinh viên tại cuộc thi" loading="lazy" /><figcaption>Thiết kế mạch ứng dụng cơ bản</figcaption></figure>
      </section>
    </>
  );
}
