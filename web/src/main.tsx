import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

export function EntryPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <a
        href="#noi-dung"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink focus:shadow"
      >
        Đến nội dung chính
      </a>

      <div className="bg-ink text-paper/90">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-2 text-xs font-medium">
          <span>BTEC FPT · Cần Thơ</span>
          <span className="text-paper/75">BTEC IC Club</span>
        </div>
      </div>

      <main id="noi-dung" className="mx-auto flex w-full max-w-md flex-1 items-center px-4 py-10">
        <section
          aria-labelledby="entry-title"
          className="w-full rounded-2xl border border-line bg-surface p-6 shadow-sm sm:p-8"
        >
          <p className="inline-flex items-center gap-2 rounded-full bg-accent/15 px-3 py-1 text-xs font-semibold text-burnt">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />
            BTEC IC Club · Cần Thơ
          </p>

          <h1 id="entry-title" className="mt-4 text-2xl font-bold tracking-tight text-ink">
            Đăng nhập BTEC IC Club
          </h1>

          <p className="mt-2 text-sm leading-relaxed text-muted">
            Bạn cần đăng nhập để xem thông tin câu lạc bộ, cửa hàng linh kiện, đặt hàng và theo dõi
            yêu cầu hỗ trợ.
          </p>

          <div
            role="status"
            className="mt-6 rounded-xl border border-line bg-paper p-4 text-sm leading-relaxed text-ink"
          >
            <p className="font-semibold">Cổng đăng nhập đang được chuẩn bị</p>
            <p className="mt-1 text-muted">
              Chức năng đăng ký và đăng nhập chính thức qua Neon Auth sẽ được kích hoạt ở bước tiếp
              theo. Toàn bộ nội dung CLB, đơn hàng và phiếu yêu cầu hiện chưa hiển thị cho khách
              chưa xác thực.
            </p>
          </div>
        </section>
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
