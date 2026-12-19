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
    <article className="studio-member" id={member.id} tabIndex={-1} aria-labelledby={nameId}>
      <Portrait member={member} />
      <div>
        <h3 id={nameId}>{member.fullName}</h3>
        <p>{member.title}</p>
        <button type="button" aria-expanded={open} aria-controls={listId} onClick={() => setOpen(!open)}>
          Thành tích <span aria-hidden="true">{open ? "−" : "+"}</span>
        </button>
      </div>
      <ul id={listId} hidden={!open}>
        {member.achievements.length
          ? member.achievements.map(item => <li key={item}>{item}</li>)
          : <li>Đang cập nhật.</li>}
      </ul>
    </article>
  );
}
