import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import logo from "../../assets/btec-ic-logo.png";
import { SessionProvider } from "./auth/SessionProvider";
import "./styles.css";

export function EntryPage() {
  return (
    <div className="grid min-h-dvh md:grid-cols-[42%_1fr] lg:grid-cols-[48%_1fr] has-[.customers]:grid-cols-1 has-[.customers]:[&>aside]:hidden">
      <a href="#noi-dung"
        onClick={event => {
          event.preventDefault();
          document.getElementById("noi-dung")?.focus();
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2">
        Đến nội dung chính
      </a>
      <aside className="club-cover hidden flex-col justify-end p-[5vw] text-paper md:flex">
        <p className="flex items-center gap-3 text-sm font-semibold tracking-[0.16em] uppercase">
          <span className="h-0.5 w-10 bg-accent" /> BTEC FPT · Cần Thơ
        </p>
        <p className="mt-5 text-[4.25vw] leading-[1.12] font-bold tracking-tight">
          Câu lạc bộ<br /><span className="text-accent">Vi mạch BTEC</span>
        </p>
      </aside>
      <main id="noi-dung" tabIndex={-1} className="mx-auto flex w-full max-w-[30rem] min-w-0 flex-col justify-center px-6 py-9 sm:px-10 has-[.customers]:max-w-5xl has-[.customers]:justify-start">
        <div className="mb-9 flex items-center gap-3">
          <img className="w-16 mix-blend-multiply" src={logo} width="64" height="48" alt="" />
          <div>
            <p className="text-xl font-bold tracking-tight">BTEC IC Club</p>
            <p className="text-xs font-semibold tracking-[0.16em] text-muted uppercase">Cần Thơ</p>
          </div>
        </div>
        <SessionProvider />
      </main>
    </div>
  );
}

const rootElement = typeof document !== "undefined" ? document.getElementById("root") : null;
if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <EntryPage />
    </StrictMode>,
  );
}
