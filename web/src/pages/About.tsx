import { useState } from "react";
import type { ClubData } from "../../../shared/club";
import { MemberCard } from "../components/MemberCard";

function Organization({ members }: Pick<ClubData, "members">) {
  const [open, setOpen] = useState(false);
  const groups = [
    { title: "Mentor", people: members.filter(person => person.groupCode === "MENTOR") },
    { title: "Ban Chủ nhiệm", people: members.filter(person => person.groupCode === "LEADERSHIP") },
  ];
  if (!members.length) return <p role="status">Chưa có hồ sơ thành viên.</p>;

  return (
    <>
      <div className="studio-chart">
        <button id="doi-ngu" type="button" aria-expanded={open} aria-controls="so-do" onClick={() => setOpen(!open)}>
          <svg aria-hidden="true" viewBox="0 0 40 40">
            <path d="M20 10v5L8 29m12-14 12 14" />
            <circle cx="20" cy="6" r="4" /><circle cx="7" cy="33" r="4" /><circle cx="33" cy="33" r="4" />
          </svg>
          Sơ đồ tổ chức
          <span aria-hidden="true">Chọn tên để xem hồ sơ</span>
        </button>
        <nav id="so-do" hidden={!open} aria-label="Sơ đồ tổ chức">
          {groups.map(({ title, people }) => (
            <div key={title}>
              <strong>{title}</strong>
              {people.map(person => <a key={person.id} href={`#${person.id}`}>{person.fullName}</a>)}
            </div>
          ))}
        </nav>
      </div>
      {groups.map(({ title, people }, index) => (
        <section className="studio-people" key={title}>
          <h2><span aria-hidden="true">0{index + 1}</span>{title}<i className="studio-trace" /></h2>
          <div className="studio-cards">
            {people.map(person => <MemberCard key={person.id} member={person} />)}
          </div>
        </section>
      ))}
    </>
  );
}

export function About({ images, members }: ClubData) {
  return (
    <>
      <section className="studio-about">
        <p className="studio-label">BTEC FPT / Cần Thơ</p>
        <h1>Về CLB<span>.</span></h1>
        <img src={images.group} alt="Mentor và Ban Chủ nhiệm CLB Vi mạch BTEC" />
        <h2>Chung một niềm đam mê<span>.</span></h2>
        <p><span>Từ sơ đồ đầu tiên đến một mô hình hoạt động, </span>sinh viên cùng thử nghiệm, tìm lỗi và học hỏi lẫn nhau.</p>
        <i className="studio-trace" />
      </section>
      <section className="studio-history">
        <h2>Hành trình<i className="studio-trace" /></h2>
        <ol className="studio-timeline">
          <li>
            <strong>2025</strong>Trải nghiệm thi đấu
            <img src={images.competition} alt="Sinh viên tại cuộc thi thiết kế mạch ứng dụng cơ bản" loading="lazy" />
          </li>
          <li>
            <strong>2025 – 2026</strong>Học và thực hành
            <img src={images.hands} alt="Thực hành với mỏ hàn tại bàn làm việc" loading="lazy" />
          </li>
          <li><strong>13.12.2026</strong>Lập đề án CLB Vi mạch BTEC<i className="studio-trace" /></li>
        </ol>
      </section>
      <section className="studio-skills studio-dark">
        <div>
          <h2>Biến kiến thức<br />thành <span>kỹ năng.</span></h2>
          <p>Cùng thực hành, nhận góp ý từ Mentor và đưa ý tưởng vào dự án.</p>
          <i className="studio-trace" />
        </div>
        <img src={images.mentor} alt="Thành viên CLB cùng thực hành điện tử" loading="lazy" />
      </section>
      <Organization members={members} />
      <section className="studio-benefits">
        <h2 className="studio-label">Quyền lợi thành viên</h2>
        <ul>
          <li><svg aria-hidden="true" viewBox="0 0 32 32"><path d="m9 8-7 8 7 8m14-16 7 8-7 8M19 5l-6 22" /></svg>Học qua thực hành</li>
          <li><svg aria-hidden="true" viewBox="0 0 32 32"><circle cx="12" cy="10" r="7" /><path d="M2 29v-2a10 10 0 0 1 20 0v2m-2-26a7 7 0 0 1 0 14c6 0 10 5 10 10v2" /></svg>Nhận góp ý từ Mentor</li>
          <li><svg aria-hidden="true" viewBox="0 0 32 32"><path d="m16 2 14 7-14 7L2 9ZM2 16l14 7 14-7M2 23l14 7 14-7" /></svg>Đề xuất dự án</li>
        </ul>
      </section>
    </>
  );
}
