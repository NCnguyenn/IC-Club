import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

type Photo = { src: string; alt: string; caption: string };
type GalleryProps = {
  title: string;
  photos: [Photo, ...Photo[]];
  children?: ReactNode;
};

function Arrow({ next, turn }: { next?: boolean; turn: () => void }) {
  return (
    <button type="button" className="round" aria-label={next ? "Ảnh tiếp theo" : "Ảnh trước"} onClick={turn}>
      <svg className="sm" viewBox="0 0 24 24" aria-hidden="true">
        <path d={next ? "M4 12h16m-7-7 7 7-7 7" : "M20 12H4m7-7-7 7 7 7"} />
      </svg>
    </button>
  );
}

export function ModelPhotos({ title, photos, children }: GalleryProps) {
  const [index, setIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [failed, setFailed] = useState<string>();
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const photo = photos[index];
  const available = photo.src && failed !== photo.src;
  const multiple = photos.length > 1;
  const current = String(index + 1).padStart(2, "0");
  const total = String(photos.length).padStart(2, "0");

  useLayoutEffect(() => {
    const viewer = dialog.current;
    if (!viewer) return;
    viewer.showModal();
    return () => viewer.close();
  }, [expanded]);

  function turn(step: number) {
    setIndex(i => (i + step + photos.length) % photos.length);
  }

  function close() {
    dialog.current?.close();
    opener.current?.focus({ preventScroll: true });
    setExpanded(false);
  }

  const navigation = {
    onTouchStart(event: React.TouchEvent) {
      const touch = event.touches[0];
      start.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
    },
    onTouchEnd(event: React.TouchEvent) {
      if (!start.current || !multiple) return;
      const touch = event.changedTouches[0];
      const dx = touch.clientX - start.current.x;
      const dy = touch.clientY - start.current.y;
      start.current = null;
      if (Math.abs(dx) > Math.max(42, Math.abs(dy))) turn(dx < 0 ? 1 : -1);
    },
    onTouchCancel() {
      start.current = null;
    },
    onKeyDown(event: React.KeyboardEvent) {
      if (!multiple || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
      event.preventDefault();
      turn(event.key === "ArrowRight" ? 1 : -1);
    },
  };

  const picture = available
    ? <img key={photo.src} src={photo.src} alt={photo.alt} data-angle={index} loading="lazy" onError={() => setFailed(photo.src)} />
    : <span className="unavailable">Ảnh đang cập nhật</span>;

  return (
    <>
      <div className="photo" {...navigation}>
        {available ? (
          <button ref={opener} className="enlarge" type="button" aria-label={`Phóng to ảnh ${title}`}
            aria-haspopup="dialog" onClick={() => setExpanded(true)}>
            {picture}
            <span className="ex">
              <svg className="sm" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 10V4h6M14 4h6v6M20 14v6h-6M10 20H4v-6" />
              </svg>
            </span>
          </button>
        ) : picture}
        {multiple && (
          <div className="photoset">
            <span aria-live="polite" aria-atomic="true"><b>{current}</b> / {total}</span>
            <Arrow turn={() => turn(-1)} />
            <Arrow next turn={() => turn(1)} />
          </div>
        )}
        {available && children}
      </div>
      {expanded && (
        <dialog className="viewer" ref={dialog} aria-label={title} {...navigation}
          onCancel={event => { event.preventDefault(); close(); }}
          onClick={event => { if (event.target === event.currentTarget) close(); }}>
          <div className="focus">
            <div className="focushead">
              <h3>{title}<span>.</span></h3>
              <button className="round" type="button" aria-label="Đóng ảnh" onClick={close}>
                <svg className="sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
              </button>
            </div>
            {picture}
            <div className="focusbar">
              {multiple && <Arrow turn={() => turn(-1)} />}
              <div aria-live="polite"><strong>{photo.caption}</strong>{multiple && <span>{current} / {total}</span>}</div>
              {multiple && <Arrow next turn={() => turn(1)} />}
            </div>
          </div>
        </dialog>
      )}
    </>
  );
}
