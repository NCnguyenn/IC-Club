import { useEffect, useState } from "react";

const key = "btec-snow";
const reducedMotion = "(prefers-reduced-motion: reduce)";

export function useSnow() {
  const [enabled, setEnabled] = useState(() => {
    try {
      return localStorage.getItem(key) === "on";
    } catch {
      return false;
    }
  });
  const [reduced, setReduced] = useState(() => typeof window !== "undefined" && window.matchMedia(reducedMotion).matches);
  const [hidden, setHidden] = useState(() => typeof document !== "undefined" && document.hidden);

  useEffect(() => {
    const media = window.matchMedia(reducedMotion);
    const updateMotion = () => setReduced(media.matches);
    const updateVisibility = () => setHidden(document.hidden);
    media.addEventListener("change", updateMotion);
    document.addEventListener("visibilitychange", updateVisibility);
    return () => {
      media.removeEventListener("change", updateMotion);
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  function toggle() {
    setEnabled(!enabled);
    try {
      localStorage.setItem(key, enabled ? "off" : "on");
    } catch {
      // Vẫn cho bật/tắt trong trang hiện tại khi trình duyệt chặn lưu trữ.
    }
  }

  return { active: enabled && !reduced, hidden, reduced, toggle };
}

export function SnowToggle({ snow, menu = false }: { snow: ReturnType<typeof useSnow>; menu?: boolean }) {
  const { active, reduced, hidden, toggle } = snow;
  const label = active ? "Tắt tuyết" : "Bật tuyết";
  const reason = "Đã tắt theo cài đặt giảm chuyển động.";
  return (
    <>
      <button className={menu ? "studio-snow-switch" : "studio-snow-button"} type="button"
        aria-label={menu ? "Tuyết" : label} title={reduced ? reason : label}
        aria-describedby={reduced ? "snow-reason" : undefined} disabled={reduced} onClick={toggle}
        {...(menu ? { role: "switch", "aria-checked": active } : { "aria-pressed": active })}>
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M12 1v22M8.5 3 12 6l3.5-3m-7 18 3.5-3 3.5 3M2.5 6.5l19 11m-19 0 19-11M3 10.5l4-1.4L6 5m12 14-1-4.1 4-1.4M3 13.5l4 1.4L6 19M18 5l-1 4.1 4 1.4" />
        </svg>
        <span>{menu ? "Tuyết" : label}</span>
      </button>
      {reduced && <p className={menu ? "studio-snow-reason" : "sr-only"} id={menu ? undefined : "snow-reason"}>{reason}</p>}
      {!menu && active && !hidden && (
        <div className="studio-snow" aria-hidden="true">
          {Array.from({ length: 34 }, (_, i) => (
            <i key={i} style={{ left: (i * 37 % 100) + "%", animationDuration: (10 + i % 7) + "s",
              animationDelay: -(i * 7 % 17) + "s" }} />
          ))}
        </div>
      )}
    </>
  );
}
