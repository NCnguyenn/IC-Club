import type { ReactNode } from "react";
import { hero } from "../pages/Landing";
const logo = "/assets/btec-ic-logo.png";

export function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh md:grid-cols-[39%_1fr] lg:grid-cols-[43%_1fr] has-[.customers]:grid-cols-1 has-[.customers]:[&>aside]:hidden">
      <aside className="club-cover hidden flex-col justify-end p-[5vw] text-paper md:flex"
        style={{ backgroundImage: `linear-gradient(transparent 32%, rgb(16 10 5 / 94%)), url("${hero}")` }}>
        <p className="flex items-center gap-2 text-xs font-semibold tracking-widest uppercase lg:gap-3 lg:text-sm lg:tracking-[0.16em]">
          <span className="h-0.5 w-6 bg-accent lg:w-10" /> BTEC FPT · Cần Thơ
        </p>
        <p className="mt-5 text-[4.25vw] leading-[1.12] font-bold tracking-tight">
          Câu lạc bộ<br /><span className="text-accent">Vi mạch BTEC</span>
        </p>
      </aside>
      <main id="noi-dung" tabIndex={-1} className="mx-auto flex w-full max-w-xl min-w-0 flex-col justify-center px-6 py-9 sm:px-10 has-[.customers]:max-w-5xl has-[.customers]:justify-start">
        <div className="mb-7 flex items-center justify-center gap-4">
          <img className="w-20 mix-blend-multiply sm:w-24" src={logo} width="64" height="48" alt="" />
          <div className="border-l border-muted/60 pl-4 text-[#102d48]">
            <p className="text-xl font-black tracking-tight italic sm:text-2xl">BTEC IC Club</p>
            <p className="text-sm font-extrabold tracking-wide uppercase">Cần Thơ</p>
          </div>
        </div>
        {children}
      </main>
    </div>
  );
}
