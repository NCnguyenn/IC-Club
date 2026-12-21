import { useState } from "react";
import type { ClubData } from "../../../shared/club";
import { MemberCard } from "../components/MemberCard";
import "./about.css";

type Photos = ClubData["images"];

function Trace() {
  return (
    <svg className="ic trace" viewBox="0 0 63 24" aria-hidden="true">
      <path d="M1 14h27L38 4h18M16 20h15l8-8h8" />
      <circle cx="59" cy="4" r="2.6" /><circle cx="50" cy="12" r="2.6" />
    </svg>
  );
}

function Down() {
  return <svg className="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v17m-7-7 7 7 7-7" /></svg>;
}

function ChartIcon() {
  return (
    <svg className="ic graph" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="9" y="2" width="6" height="5" rx="1" />
      <path d="M12 7v5m-9 5v-5h18v5m-9-5v5" />
      {[1, 10, 19].map(x => <rect key={x} x={x} y="17" width="4" height="4" rx=".8" />)}
    </svg>
  );
}

function SectionTitle({ children }: { children: string }) {
  return (
    <div className="section-h">
      <h2>{children}<em>.</em></h2>
      <i className="rule" />
      <svg className="ic line" viewBox="0 0 33 24" aria-hidden="true"><path d="M1 12h7l4-9 6 18 4-9h10" /></svg>
    </div>
  );
}

function Introduction({ images }: { images: Photos }) {
  return (
    <section className="topstory">
      <div className="pattern" />
      <div className="frame">
        <div className="hero-copy">
          <div className="kicker"><Trace />Về CLB Vi mạch BTEC</div>
          <h1>Một mạch điện.<br /><span>Nhiều góc nhìn.</span></h1>
          <p>Người đọc sơ đồ, người đo tín hiệu. Ở BTEC Cần Thơ, sinh viên và giảng viên cùng tìm cách đưa một mạch điện từ bản vẽ lên bàn thực hành.</p>
          <div className="actions">
            <a href="#doi-ngu">Gặp gỡ đội ngũ <Down /></a>
            <a href="#hanh-trinh">Xem hành trình
              <svg className="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 5 14 14M5 19h14V5" /></svg>
            </a>
          </div>
        </div>
      </div>
      <div className="hero-pic">
        <div className="shade" />
        <img src={images.mentor} alt="Hai sinh viên BTEC cùng kiểm tra linh kiện trên bàn thực hành" />
        <svg className="wires" viewBox="0 0 900 580" preserveAspectRatio="none" aria-hidden="true">
          <g>
            <path d="M216 -1v86L65 236v126L-2 429M-4 475l94-94v-98" />
            <circle cx="90" cy="280" r="5" /><circle cx="65" cy="362" r="4" />
          </g>
          <path className="mobile-wire" d="M0 70h171L241 0" />
        </svg>
      </div>
    </section>
  );
}

const milestones = [
  ["30.05.2025", "teamOk", "Ba sinh viên đội OK", "Đội OK dự thi",
    "Ba sinh viên BTEC cùng thử sức tại cuộc thi Electro Design Challenge."],
  ["Mùa giải 2025", "prize", "Đội thi trên bục nhận giải Ba", "Robot trên đường đua",
    "Đội thi của sinh viên BTEC giành giải Ba tại Robot Bứt phá đường đua 2025."],
  ["13.12.2026", "founders", "Ảnh tập thể Mentor và Ban Chủ nhiệm", "Đề án thành lập CLB",
    "7 sinh viên khóa 8 và 9 cùng 3 Mentor có tên trong đề án CLB Vi mạch BTEC."],
];

const activities = [
  ["team", "Nhóm sinh viên xem thiết kế trên máy tính", "Đọc sơ đồ",
    "Lần theo đường đi của tín hiệu và chọn linh kiện cho từng phần của mạch."],
  ["hands", "Thực hành hàn linh kiện", "Lắp và hàn linh kiện",
    "Đặt linh kiện đúng chiều, hàn từng chân rồi đổi mạch cho nhau để kiểm tra từng mối nối."],
  ["solder", "Sinh viên kiểm tra mạch tại bàn thực hành", "Đo kiểm và tìm lỗi",
    "So sánh kết quả đo với dự tính. Nếu mạch chưa chạy, cả nhóm kiểm tra lại từng phần."],
];

function Practice({ images }: { images: Photos }) {
  const [active, setActive] = useState<number | null>(1);
  const featured = active ?? 1;
  const order = [featured, ...activities.map((_, i) => i).filter(i => i !== featured)];
  return (
    <section className="work" aria-labelledby="practice-heading">
      <div className="frame">
        <div className="workhead">
          <div className="kicker"><Trace />Góc thực hành</div>
          <h2 id="practice-heading">Một buổi ở CLB<em>.</em></h2>
        </div>
        <div className="photos">
          {order.map(i => (
            <img key={activities[i][0]} src={images[activities[i][0]]} loading="lazy"
              alt={activities[i][1]} className={i === featured ? "hero-work" : undefined} />
          ))}
        </div>
        <div className="steps">
          {activities.map(([key, , name, text], i) => (
            <div key={key} className={active === i ? "step chosen" : "step"}>
              <h3>
                <button type="button" className="steptitle" aria-expanded={active === i}
                  aria-controls={"practice-" + key} onClick={() => setActive(active === i ? null : i)}>
                  <small aria-hidden="true">0{i + 1}</small>{name}
                  <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
                    <path d={active === i ? "M5 12h14" : "M5 12h14M12 5v14"} />
                  </svg>
                </button>
              </h3>
              <p id={"practice-" + key} hidden={active !== i}>{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Organization({ members }: Pick<ClubData, "members">) {
  const [open, setOpen] = useState(false);
  const groups = [
    { title: "Mentor", people: members.filter(person => person.groupCode === "MENTOR") },
    { title: "Ban Chủ nhiệm", people: members.filter(person => person.groupCode === "LEADERSHIP") },
  ];
  if (!members.length) return <p id="doi-ngu" tabIndex={-1} className="directory frame" role="status">Chưa có hồ sơ thành viên.</p>;

  return (
    <section className="directory frame">
      <div className="section-h who">
        <h2>Đội ngũ CLB<em>.</em></h2>
        <button className="treebtn" id="doi-ngu" type="button" aria-expanded={open}
          aria-controls="so-do" onClick={() => setOpen(!open)}>
          <ChartIcon />Sơ đồ tổ chức
          <svg className="ic more" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
        </button>
      </div>
      <nav className="org" id="so-do" hidden={!open} aria-label="Sơ đồ tổ chức">
        <div className="root"><ChartIcon />BTEC IC Club</div>
        <div className="branches">
          {groups.map(({ title, people }) => (
            <div key={title}>
              <strong>{title}</strong>
              <div>
                {people.map(person => (
                  <a className="leaf" key={person.id} href={`#${person.id}`}>
                    {person.image && <img src={person.image} alt="" loading="lazy"
                      onError={event => { event.currentTarget.hidden = true; }} />}
                    {person.fullName}<Down />
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </nav>
      {groups.map(({ title, people }) => (
        <section key={title}>
          <div className="grouptitle"><h3>{title}</h3><i className="rule" /><Trace /></div>
          <div className="team">
            {people.map(person => <MemberCard key={person.id} member={person} />)}
          </div>
        </section>
      ))}
    </section>
  );
}

const benefits = [
  { title: "Học qua thực hành", text: "Tiếp cận tài liệu và thử ngay kiến thức mới trên mạch thật.",
    icon: <><rect x="5" y="5" width="14" height="14" rx="2" /><path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3" /><rect x="9" y="9" width="6" height="6" rx=".7" /></> },
  { title: "Nhận góp ý từ Mentor", text: "Cùng giảng viên xem lại thiết kế và cách xử lý lỗi.",
    icon: <><circle cx="9" cy="8" r="3.5" /><path d="M2 20a7 7 0 0 1 14 0m-1-15.5a3.5 3.5 0 1 1 0 7M18 14a6.5 6.5 0 0 1 4 6" /></> },
  { title: "Đề xuất dự án", text: "Đưa ra ý tưởng, tìm bạn cùng làm và đăng ký dự án qua CLB.",
    icon: <path d="M9 17a9 9 0 0 0-2.4-4.4 7 7 0 1 1 10.8 0A9 9 0 0 0 15 17zm.5 3h5M11 22h2m-1-5v-6m-2-2 2 2 2-2" /> },
];

export function About({ images, members }: ClubData) {
  return (
    <div className="club-about">
      <Introduction images={images} />
      <section className="pathway frame" id="hanh-trinh" tabIndex={-1}>
        <SectionTitle>Hành trình của CLB</SectionTitle>
        <ol className="timeline">
          {milestones.map(([date, key, alt, heading, text]) => (
            <li key={key}>
              <div className="date"><b>{date}</b></div>
              <img src={images[key]} alt={alt} loading="lazy" />
              <div><h3>{heading}</h3><p>{text}</p></div>
            </li>
          ))}
        </ol>
      </section>
      <Practice images={images} />
      <Organization members={members} />
      <section className="perks">
        <div className="frame">
          <SectionTitle>Quyền lợi thành viên</SectionTitle>
          <div className="benefits">
            {benefits.map(({ title, icon, text }) => (
              <div key={title}>
                <i><svg className="ic" viewBox="0 0 24 24" aria-hidden="true">{icon}</svg></i>
                <div><h3>{title}</h3><p>{text}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
