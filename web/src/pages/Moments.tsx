import { useEffect, useRef, useState } from "react";
import type { ClubData } from "../../../shared/club";

const photos = [
  ["solder", "Thực hành hàn linh kiện"],
  ["competition", "Thiết kế mạch ứng dụng cơ bản"],
  ["track", "Thử robot trên đường đua"],
  ["mentor", "Cùng kiểm tra mạch"],
  ["graduation", "Ngày tốt nghiệp tại BTEC"],
];
const count = photos.length;
const wrap = (n: number) => ((n % count) + count) % count;

export function Moments({ images }: Pick<ClubData, "images">) {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const step = useRef<(direction: number) => void>(() => {});
  const setHold = useRef<(hold: boolean) => void>(() => {});
  const swipe = useRef<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [seen, setSeen] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    const area = section.current!;
    const strip = track.current!;
    const meter = progress.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let hold = false;
    let position = 0;
    let frame = 0;
    let lastTime = 0;
    let slide: { start: number; from: number; to: number } | undefined;

    // Một đơn vị là khoảng cách giữa hai ảnh, nên đổi chiều rộng không làm lệch điểm nối.
    function draw(value: number) {
      position = wrap(value);
      strip.style.transform = `translate3d(${-100 * position}%,0,0)`;
      meter.style.transform = `scaleX(${0.29 + 0.71 * position / count})`;
    }

    function tick(now: number) {
      if (slide) {
        const t = reduced.matches ? 1 : Math.min(1, Math.max(0, now - slide.start) / 380);
        draw(slide.from + (slide.to - slide.from) * (1 - (1 - t) ** 3));
        if (t === 1) slide = undefined;
      } else if (lastTime) {
        draw(position + Math.min(now - lastTime, 64) / 10000);
      }
      lastTime = now;
      frame = 0;
      schedule();
    }

    function schedule() {
      const play = visible && !document.hidden && !hold && !reduced.matches;
      if (slide || play) {
        if (!frame) frame = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(frame);
        frame = lastTime = 0;
      }
    }

    setHold.current = value => {
      hold = value;
      schedule();
    };
    step.current = direction => {
      const from = position;
      const to = Math.round(from) + direction;
      slide = { from, to, start: performance.now() };
      setAnnouncement(photos[wrap(to)][1]);
      schedule();
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      // Ảnh ở cuối dải bị cắt ngang nên trình duyệt có thể chờ tới khi ảnh lộ ra mới tải.
      if (visible) setSeen(true);
      schedule();
    });
    observer.observe(area);
    const captions = new IntersectionObserver(entries => {
      for (const entry of entries) {
        entry.target.classList.toggle("home-readable", entry.intersectionRatio >= 0.93);
      }
    }, { root: strip.parentElement, threshold: 0.93 });
    for (const caption of strip.querySelectorAll("figcaption")) captions.observe(caption);
    reduced.addEventListener("change", schedule);
    document.addEventListener("visibilitychange", schedule);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      captions.disconnect();
      reduced.removeEventListener("change", schedule);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, []);

  useEffect(() => { setHold.current(paused || hover); }, [paused, hover]);

  return (
    <section className="home-memories" ref={section} aria-labelledby="home-moments"
      onKeyDown={event => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          step.current(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}>
      <div className="home-stage">
        <div className="home-sethead">
          <h2 id="home-moments">Khoảnh khắc đáng nhớ<em>.</em></h2>
          <div className="home-arrows">
            <button className="home-play" type="button" aria-label={paused ? "Tiếp tục" : "Tạm dừng"}
              onClick={() => setPaused(!paused)}>
              <svg aria-hidden="true" viewBox="0 0 24 24"><path d={paused ? "M7 4l12 8-12 8Z" : "M8 5v14M16 5v14"} /></svg>
            </button>
            <button type="button" aria-label="Ảnh trước" onClick={() => step.current(-1)}>
              <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20 12H4l7 7M4 12l7-7" /></svg>
            </button>
            <button type="button" aria-label="Ảnh sau" onClick={() => step.current(1)}>
              <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12h16l-7 7m7-7-7-7" /></svg>
            </button>
          </div>
        </div>
        <div className="home-reel"
          onPointerEnter={event => { if (event.pointerType === "mouse") setHover(true); }}
          onPointerLeave={() => setHover(false)}
          onPointerDown={event => {
            setHover(true);
            swipe.current = event.clientX;
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerCancel={() => { swipe.current = null; setHover(false); }}
          onPointerUp={event => {
            if (event.pointerType !== "mouse") setHover(false);
            const delta = (swipe.current ?? event.clientX) - event.clientX;
            if (Math.abs(delta) > 32) step.current(Math.sign(delta));
            swipe.current = null;
          }}>
          <div className="home-film" ref={track}>
            {[...photos, ...photos].map(([name, caption], index) => (
              <figure key={index} aria-hidden={index >= count}>
                <img src={images[name]} alt="" loading={seen ? "eager" : "lazy"} draggable={false} />
                <figcaption>{caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
        <div className="home-progress" aria-hidden="true"><div ref={progress} /></div>
        <span className="sr-only" aria-live="polite">{announcement}</span>
      </div>
    </section>
  );
}
