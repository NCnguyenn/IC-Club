import { useEffect, useRef, useState } from "react";
import type { ClubData } from "../../../shared/club";
import { ModelPhotos } from "./ModelPhotos";
import { ModelSteps } from "./ModelSteps";
import "./products.css";

function Blueprint() {
  return (
    <section className="open">
      <div className="shell">
        <div className="intro">
          <div className="mast">
            <svg width="59" height="23" viewBox="0 0 63 24" fill="none" stroke="#ff7900" strokeWidth="2" aria-hidden="true">
              <path d="M1 14h27L38 4h18M16 20h15l8-8h8" />
              <circle cx="59" cy="4" r="2.6" /><circle cx="50" cy="12" r="2.6" />
            </svg>
            Sản phẩm BTEC IC Club
          </div>
          <h1>Từ bản vẽ<br /><span>đến mô hình.</span></h1>
          <p>Trên bàn thực hành của sinh viên BTEC Cần Thơ, mỗi mô hình là một cách khám phá công nghệ.</p>
          <a href="#ban-dan">Khám phá 3 mô hình
            <svg className="sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18m-7-7 7 7 7-7" /></svg>
          </a>
        </div>
        <div className="draw" aria-hidden="true">
          <img src={new URL("./mini-loader.svg", import.meta.url).href} width="760" height="510" alt="" />
          <svg className="measure" viewBox="0 0 760 510" fill="none" stroke="#e97417" strokeWidth="1.55">
            <g className="sketch">
              <path pathLength="1" d="M62 292 141 194 165 199 241 146 241 141 326 115 323 94 490 42 622 136V214L657 252" />
              <path pathLength="1" d="M241 141 352 216 452 185 452 251M241 141V233L315 288 381 247 431 251M323 94 456 188 622 136" />
              <path pathLength="1" d="M62 292 249 425Q343 398 343 336L140 192M322 319 353 265 434 254" />
              <ellipse pathLength="1" cx="438" cy="326" rx="63" ry="46" transform="rotate(-40 438 326)" />
              <ellipse pathLength="1" cx="590" cy="275" rx="63" ry="46" transform="rotate(-40 590 275)" />
            </g>
            <path className="leader" pathLength="1" d="M115 271L65 221V133H36M569 279l81 81h61" />
            <circle cx="115" cy="271" r="6" fill="#fffaf4" /><circle cx="569" cy="279" r="6" fill="#fffaf4" />
            <circle cx="115" cy="271" r="2.4" fill="#f7800a" /><circle cx="569" cy="279" r="2.4" fill="#f7800a" />
            <path d="M151 54h14m-7-7v14M684 117h14m-7-7v14M618 423h14m-7-7v14M56 373h14m-7-7v14" strokeWidth="1.3" />
          </svg>
          <b className="label bucket">Gầu xúc</b><b className="label wheel">Bánh xe</b>
        </div>
      </div>
    </section>
  );
}

function Label({ number, name }: { number: string; name: string }) {
  return <div className="print-label"><b>{number}</b><i />{name}</div>;
}

const parts = [
  { title: "Gầu xúc và tay nâng", text: "Hai tay nâng nối gầu với khớp xoay ở hai bên thân xe." },
  { title: "Khung xe bốn bánh", text: "Hai cặp bánh cùng đỡ thân xe và cụm gầu phía trước." },
];

function Loader({ loader, src }: { loader: ClubData["showcase"]["loader"]; src: string }) {
  const [selected, select] = useState<number | null>(null);
  return (
    <section className="part mech">
      <div className="shell">
        <div className="copy">
          <Label number="02" name="Robot và cơ khí" />
          <h2>{loader.name}<span>.</span></h2>
          <p>{loader.description}</p>
          <div className="points">
            {parts.map(({ title, text }, i) => (
              <div key={title} className={selected === i ? "active" : undefined}>
                <b aria-hidden="true">{i + 1}</b>
                <div><h3>{title}</h3><p id={`part-${i}`}>{text}</p></div>
              </div>
            ))}
          </div>
        </div>
        <ModelPhotos title={loader.name} photos={[{ src, alt: loader.alt, caption: loader.name }]}>
          {parts.map(({ title }, i) => (
            <button key={title} className={`pin tip${i + 1}`} type="button" aria-label={title}
              aria-describedby={`part-${i}`} aria-pressed={selected === i}
              onClick={() => select(selected === i ? null : i)}><b>{i + 1}</b></button>
          ))}
        </ModelPhotos>
      </div>
    </section>
  );
}

export function Products({ images, showcase: { room, loader, figures } }: ClubData) {
  const page = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!page.current || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("in-view");
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.35 });
    page.current.querySelectorAll(".series, .mech .photo").forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="expo" ref={page}>
      <Blueprint />
      <section className="part room" id="ban-dan" tabIndex={-1}>
        <div className="shell">
          <ModelPhotos title={room.name} photos={[
            { src: images.model, alt: room.alt, caption: "Toàn cảnh phòng sạch" },
            { src: images.lab, alt: room.detailAlt, caption: "Góc nhìn từ bàn thực hành" },
          ]} />
          <div className="copy">
            <Label number="01" name="Công nghệ bán dẫn" />
            <h2>{room.name}<span>.</span></h2>
            <p>{room.description}</p>
            <ModelSteps kind="wafer" title="Các bước xử lý wafer" steps={room.steps} />
          </div>
        </div>
      </section>
      <Loader loader={loader} src={images.loader} />
      <section className="part character">
        <div className="shell">
          <ModelPhotos title={`${figures.name} ${figures.subtitle}`}
            photos={[{ src: images.knight, alt: figures.alt, caption: "Bản dựng 3D" }]} />
          <div className="copy">
            <Label number="03" name="Thiết kế và in 3D" />
            <h2>{figures.name} {figures.subtitle}<span>.</span></h2>
            <p>{figures.description}, {figures.detail}.</p>
            <ModelSteps kind="print" title="Từ hình ảnh đến tệp in" steps={["Ảnh 2D", "Dựng khối 3D", figures.formats]} />
          </div>
        </div>
      </section>
    </div>
  );
}
