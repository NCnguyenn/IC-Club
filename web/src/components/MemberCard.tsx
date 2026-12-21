import { useState } from "react";
import type { ClubMember } from "../../../shared/club";

export function Portrait({ member, award }: { member: ClubMember; award?: string }) {
  const [failed, setFailed] = useState<string[]>([]);
  const src = [award, member.image].find(url => url && !failed.includes(url));
  return src ? (
    <img className="studio-portrait" loading="lazy" src={src} alt={member.imageAlt || member.fullName}
      onError={() => setFailed(previous => [...previous, src])} />
  ) : (
    <span className="studio-portrait" role="img" aria-label={`Chưa có ảnh của ${member.fullName}`}>
      {member.initials}
    </span>
  );
}

export function MemberCard({ member }: { member: ClubMember }) {
  const [open, setOpen] = useState(false);
  const nameId = `name-${member.id}`;
  const listId = `awards-${member.id}`;
  return (
    <article className={open ? "person expanded" : "person"} id={member.id} tabIndex={-1} aria-labelledby={nameId}>
      <div className="portrait"><Portrait member={member} /></div>
      <div className="bio">
        <h4 id={nameId}>{member.fullName}</h4>
        <p className="role">{member.title}</p>
        <button className="details" type="button" aria-expanded={open} aria-controls={listId} onClick={() => setOpen(!open)}>
          Thành tích
          <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
            <path d={open ? "M5 12h14" : "M5 12h14M12 5v14"} />
          </svg>
        </button>
      </div>
      <ul className="detail" id={listId} hidden={!open}>
        {member.achievements.length
          ? member.achievements.map(item => <li key={item}>{item}</li>)
          : <li>Đang cập nhật.</li>}
      </ul>
    </article>
  );
}
