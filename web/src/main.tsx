import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { SessionProvider } from "./auth/SessionProvider";
import "./styles.css";
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/500.css";
import "@fontsource/be-vietnam-pro/600.css";
import "@fontsource/be-vietnam-pro/700.css";
import "@fontsource/be-vietnam-pro/800.css";
import "@fontsource/be-vietnam-pro/900.css";

export function EntryPage() {
  return (
    <>
      <a href="#noi-dung"
        onClick={event => {
          event.preventDefault();
          document.getElementById("noi-dung")?.focus();
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2">
        Đến nội dung chính
      </a>
      <SessionProvider />
    </>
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
