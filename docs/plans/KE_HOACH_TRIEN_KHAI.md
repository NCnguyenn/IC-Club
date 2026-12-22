# Kế hoạch triển khai website BTEC IC Club Cần Thơ

**Căn cứ duy nhất về phạm vi** — [Đặc tả sản phẩm hoàn thiện · Bản 1.2 (Đã chốt)](../MO_TA_SAN_PHAM_HOAN_THIEN.md).

**Trạng thái kế hoạch** — Đang triển khai P0 trên nhánh `develop`. **Phase 1, Phase 2 và Phase 3 đã hoàn thành và được chủ dự án duyệt (2026-12-17)**. [Deploy Preview](https://deploy-preview-1--btec-ic-club.netlify.app) của [PR #1](https://github.com/NCnguyenn/IC-Club/pull/1) đang hoạt động, chưa gộp vào `main`. Ngày 2026-12-19, chủ dự án **duyệt Phase 4** và **duyệt có điều kiện Phase 4B**. Bốn mục chưa chốt chuyển sang [kiểm tra trước Go-Live tại Phase 14](#bo-sung-4b). Ngày 2026-12-19, chủ dự án duyệt [Phase 5](#phase-5), cho triển khai [Phase 6](#phase-6) và bổ sung [Phase 13B](#phase-13b) trước nghiệm thu tổng thể. Ngày 2026-12-20, chủ dự án duyệt Phase 6 và cho chuyển sang [Phase 7](#phase-7). Chủ dự án đã duyệt mockup quản lý sản phẩm ngày 2026-12-20. Cùng ngày, chủ dự án duyệt Phase 7 và cho chuyển sang [Phase 8](#phase-8). Chủ dự án đã duyệt mockup Phase 8 trên máy tính và điện thoại ngày 2026-12-20. Chủ dự án đã duyệt [Phase 8](#phase-8) và cho chuyển sang [Phase 9](#phase-9) ngày 2026-12-20. Chủ dự án đã duyệt mockup Phase 9. Ngày 2026-12-20, chủ dự án duyệt kết quả [Phase 9](#phase-9) và cho chuyển sang [Phase 10](#phase-10). Chủ dự án đã duyệt mockup Phase 10 trên máy tính và điện thoại. Sau kiểm thử cục bộ và trên Preview, chủ dự án duyệt Phase 10 ngày 2026-12-20 và cho chuyển sang [Phase 11](#phase-11). Chủ dự án đã duyệt 7 cặp mockup Phase 11 trên máy tính và điện thoại. Đã kiểm thử Phase 11 cục bộ và trên Preview ngày 2026-12-20. Chủ dự án đã duyệt 6 cặp mockup [Phase 12](#phase-12). Đã triển khai và kiểm thử cục bộ ngày 2026-12-20. Trên Preview đã kiểm chứng Guest và chủ phiếu, còn thiếu bằng chứng với khách khác và hai vai trò quản trị. Ngày 2026-12-20, chủ dự án duyệt có điều kiện Phase 12 và gộp [các ca Preview còn thiếu](#bo-sung-12) vào Phase 14. Chủ dự án đã duyệt 6 cặp mockup [Phase 13](#phase-13) và cho phép triển khai. Đã triển khai Phase 13 trên Preview và kiểm tra Guest, Customer ngày 2026-12-20. Hai vai trò quản trị còn chờ kiểm chứng thực tế. Ngày 2026-12-21, chủ dự án duyệt có điều kiện Phase 13 và gộp [các ca quản trị chưa chạy](#bo-sung-13) vào lượt Preview Phase 14. Phase 13B bắt đầu bằng mockup giao diện Khách hàng sau đăng nhập.

## Bảng tổng hợp tiến độ các Phase

**P0 trước, P1 sau.** Chọn số Phase để tới nội dung chi tiết. Chỉ cập nhật tiến độ theo kết quả thực tế và quyết định của chủ dự án. P2 được tách khỏi kế hoạch này.

### Cụm Phase P0 · Hoàn thành và vận hành online

| Phase | Kết quả cần bàn giao | Mã yêu cầu chính | Tiến độ | Chủ dự án duyệt |
|---|---|---|---|---|
| [Phase 1](#phase-1) | Kho GitHub mới, nhánh `develop` và bộ khung | A01, B01 | Hoàn thành | Đã duyệt (2026-12-17) |
| [Phase 2](#phase-2) | Deploy Preview và PostgreSQL sạch | A02, B01, B02, C01 | Hoàn thành | Đã duyệt (2026-12-17) |
| [Phase 3](#phase-3) | Đăng ký, đăng nhập và phiên cá nhân | A01, A02, A03 | Hoàn thành | Đã duyệt (2026-12-17) |
| [Phase 4](#phase-4) | Admin đầu tiên, phân quyền và danh sách khách | A03, G05 | Hoàn thành | Đã duyệt (2026-12-19) |
| [Phase 4B](#phase-4b) | Trang giới thiệu công khai và xác thực hai nhóm | A01–A03, A05, B01, G05 | Hoàn thành có điều kiện, 4 mục chuyển Phase 14 | Đã duyệt có điều kiện (2026-12-19) |
| [Phase 5](#phase-5) | Trang chủ nội bộ, hồ sơ CLB và giao diện chung | B01, B02, B03 | Hoàn thành | Đã duyệt (2026-12-19) |
| [Phase 6](#phase-6) | Cửa hàng, tìm kiếm và chi tiết sản phẩm | C01, C02 | Hoàn thành | Đã duyệt (2026-12-20) |
| [Phase 7](#phase-7) | Thêm, sửa, đổi giá và ẩn sản phẩm | G02, C01, C02 | Hoàn thành | Đã duyệt (2026-12-20) |
| [Phase 8](#phase-8) | Giỏ hàng, yêu thích và cách ly tài khoản | A03, C03, C04, C05, D01 | Hoàn thành | Đã duyệt (2026-12-20) |
| [Phase 9](#phase-9) | Chốt giá, tạo đơn và xuất PDF tiếng Việt | D01, D02, D03, G01 (đọc chi tiết) | Hoàn thành | Đã duyệt (2026-12-20) |
| [Phase 10](#phase-10) | Tiếp nhận và xử lý đơn hàng | D04, G01 | Hoàn thành | Đã duyệt (2026-12-20) |
| [Phase 11](#phase-11) | Đặt làm riêng và tạo phiếu hỗ trợ | A01, A03, C02, E01, F01, F02 | Đã kiểm thử | Chủ dự án yêu cầu chuyển sang Phase 12 (2026-12-20) |
| [Phase 12](#phase-12) | Trao đổi, trạng thái và xóa phiếu | E02, F03, G03 | Đã triển khai | Duyệt có điều kiện (2026-12-20) · [Kiểm tra bù tại Phase 14](#bo-sung-12) |
| [Phase 13](#phase-13) | Làm mới, polling 60 giây và thông báo | G04, G01, G03 | Đã triển khai trên Preview | Duyệt có điều kiện (2026-12-21) · [Kiểm tra bù tại Phase 14](#bo-sung-13) |
| [Phase 13B](#phase-13b) | Rà soát và hoàn thiện giao diện P0 | A–G trong phạm vi P0 và riêng G06 được duyệt làm sớm | Hoàn thành | Đã duyệt (2026-12-22) · [Kiểm tra tích hợp bằng phiên thật tại Phase 14](#kiem-thu-chung-14) |
| [Phase 14](#phase-14) | Kiểm thử nghiệp vụ, bảo mật, sao lưu và phục hồi trên Preview | Toàn bộ P0, gồm G06 đã làm sớm | [Hoàn thành có điều kiện, còn việc trước phát hành](#chot-14) | Duyệt có điều kiện (2026-12-22) |
| [Phase 14B](#phase-14b) | Tối ưu yêu cầu phi chức năng | Hiệu năng, trải nghiệm và hạn mức | Tạm đóng sau đợt 4, còn chỉ tiêu chưa đạt | Chủ dự án cho phép sang 14C (2026-12-22) |
| [Phase 14C](#phase-14c) | Khách hàng dùng thử và nghiệm thu thay đổi | Phản hồi, quy trình nghiệp vụ và hồi quy P0 | Đang tiếp nhận phản hồi về Cửa hàng | Chờ chốt phạm vi 14C-01 |
| [Phase 15](#phase-15) | Phát hành P0 và xác nhận chạy ổn định | Hồi quy P0 và vận hành | Chưa bắt đầu | Chưa duyệt |

### Cụm Phase P1 · Chỉ sau khi P0 ổn định và được duyệt

| Phase | Kết quả cần bàn giao | Mã yêu cầu chính | Tiến độ | Chủ dự án duyệt |
|---|---|---|---|---|
| [Phase 16](#phase-16) | Nhật ký và giao diện cấp quyền Phó Admin | G10, G11 | Chưa bắt đầu | Chưa duyệt |
| [Phase 17](#phase-17) | Quản lý danh mục | G07, C01, G02 | Chưa bắt đầu | Chưa duyệt |
| [Phase 18](#phase-18) | Thành viên CLB, thành tích và liên hệ | B04, G08, G09 | Chưa bắt đầu | Chưa duyệt |
| [Phase 19](#phase-19) | Hồ sơ cá nhân và đổi mật khẩu Ban Chủ nhiệm | A04, A05 | Chưa bắt đầu | Chưa duyệt |
| [Phase 20](#phase-20) | Tài khoản đa thiết bị, lịch sử đơn và tải lại PDF | A06, C06, D05 | Chưa bắt đầu | Chưa duyệt |
| [Phase 21](#phase-21) | Dashboard và các bước giao nhận | G06, D06 | Chưa bắt đầu | Chưa duyệt |
| [Phase 22](#phase-22) | Nghiệm thu P1 và chuẩn bị mở bán | A04–A06, B04, C06, D05–D06, G06–G11 | Chưa bắt đầu | Chưa duyệt |

## Cách thực hiện và ghi nhận nghiệm thu

- **Phạm vi** — Làm từng Phase theo thứ tự. Các đường dẫn dự kiến tính từ `D:\Personal_Project\wedclb`. Mỗi Phase dùng kết quả đã duyệt của Phase trước, bộ dữ liệu thử riêng có thể tạo lại và một tập kiểm tra chạy độc lập. Không sửa bản đã phát hành để thử tính năng.
- **Công nghệ** — React, Vite, TypeScript, Tailwind CSS, Node.js trên Netlify Functions, Drizzle và Neon PostgreSQL, Neon Auth, Neon Object Storage và jsPDF. Phía quản trị dùng API ngắn. Không triển khai Neon Realtime Beta hoặc SSE.
- **Người thực hiện** — Đọc đúng Phase đã được chủ dự án duyệt. Khi thực hiện bằng Codex, dùng `executing-plans` để theo dõi từng bước trong Phase đó. Viết kiểm thử tái hiện trước khi triển khai logic, xác nhận kiểm thử bắt được trường hợp sai, thực hiện thay đổi nhỏ rồi chạy lại. Ghi nhận từng thay đổi cục bộ trên `develop`. Chỉ đưa mã lên kho mới sau khi chủ dự án đã thêm đích và cho phép.
- **Đánh giá** — Kiểm tra tự động và kiểm tra theo vai trò đều bắt buộc. Các script npm ghi trong kế hoạch sẽ được định nghĩa ở Phase 1. `npm run vitest` chạy Vitest một lượt và nhận đường dẫn sau `--`. Lệnh `npm run test:e2e` dùng Playwright cho các hành trình tích hợp. Chỉ chạy trên dữ liệu và môi trường đã cho phép. Không ghi PASS khi chưa có kết quả thật.
- **Bằng chứng** — Mỗi lệnh và kịch bản có một dòng riêng trong bảng của Phase. Sao chép thêm dòng trống khi cần. Ghi ngày, môi trường, commit, kết quả mong đợi và thực tế, đường dẫn log hoặc ảnh đã che thông tin cá nhân. Không đưa khóa, mật khẩu, mã xác minh, URL đặt lại mật khẩu, dữ liệu đơn hoặc bản sao DB vào Git.
- **Điểm dừng** — Thiếu cấu hình, chưa kiểm tra hoặc còn FAIL đều phải dừng. Khi sửa, giữ lịch sử thất bại và thêm kết quả chạy lại cho bản sửa. Báo cáo phạm vi đã làm, bằng chứng, lỗi còn lại và yêu cầu duyệt rõ Phase tiếp theo. Không tự chuyển Phase, kể cả khi tất cả kiểm tra đã PASS.

### Mốc nghiệm thu ba lỗi bắt buộc ở Mục 6.2

| Điều kiện | Phase nghiệm thu dứt điểm P0 | Bằng chứng quyết định | Kiểm tra lại |
|---|---|---|---|
| 6.2(1) · Hai tài khoản cùng trình duyệt | **Phase 8** | A → đăng xuất → B, gồm tab cũ, giỏ, yêu thích, tên, điện thoại và địa chỉ. B chỉ thấy dữ liệu B. | 14, 15, 19, 20, 22 |
| 6.2(2) · Giá đổi lúc đặt | **Phase 9** | 120.000đ → 160.000đ. Trước xác nhận 0 đơn mới, sau xác nhận đúng 1 đơn. Giá dòng, tổng, dữ liệu quản trị và PDF trùng nhau. | 10, 14, 15, 20, 22 |
| 6.2(3) · Chủ phiếu | **Phase 12** · [Chốt các ca Preview ở Phase 14](#bo-sung-12) | Cả YC và HT. Khách khác không đọc hoặc nhắn được. Phó Admin trả lời được khi còn quyền, không được xóa. Chỉ Admin chính xóa sau xác nhận. | 14, 15, 16, 22 |

### Môi trường, chi phí và dữ liệu

| Hạng mục | Áp dụng |
|---|---|
| GitHub và Netlify | Dùng kho GitHub mới của chủ dự án. Làm việc trên `develop`. Dùng PR vào `main` để tạo [Deploy Preview](https://docs.netlify.com/deploy/deploy-types/deploy-previews/). Kiểm tra đúng commit đã duyệt trước khi gộp. Nếu chủ dự án chưa thêm URL kho mới, không được thay bằng kho cũ. |
| Ngân sách | [Netlify Free](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/how-credits-work/) có 300 credits/tháng. Deploy Preview dùng 0 credits cho lần triển khai, các lượt truy cập, Functions và băng thông vẫn được tính. Mỗi lần phát hành chính thức thành công dùng 15 credits. Không phát hành để thử hay bật nâng cấp tự động. |
| Neon Free | Ưu tiên Singapore. Theo dõi [100 CU-giờ/tháng, 1 GB PostgreSQL, 5 GB Object Storage và 5 GB egress/tháng](https://neon.com/docs/introduction/plans). Nén WebP, ảnh nhỏ và cache theo phiên bản. Chỉ polling trên tab quản trị đang hiển thị và có mạng. |
| Ranh giới dữ liệu | Tạo sạch bằng Drizzle. Chỉ đọc mẫu từ `catalog.js`, `index.html` và `assets/`. Không lấy dữ liệu từ `data/shop.sqlite`. Tách dữ liệu Preview, P0 chạy thử và dữ liệu vận hành thật. Không ghi đè môi trường đang phục vụ khi nạp lại mẫu hoặc thử phục hồi. |
| Đội kiểm thử | Phase 4 và 4B chỉ cần ba tài khoản thử riêng trên Preview. A dùng Google, dự kiến Admin chính. B dùng OTP email, dự kiến Phó Admin. C dùng OTP email hoặc Google, giữ vai trò Khách hàng. Guest là trình duyệt không có phiên. Các ca hai khách ở Phase sau phải dùng hai danh tính độc lập khi nghiệm thu. |

### Cấu hình gửi email trên Neon Auth Free

Trong Neon Console, kiểm tra **Settings → Better Auth** theo đúng môi trường. Gói Free có hạn mức người dùng, không đồng nghĩa có hạn mức gửi thư sản xuất không giới hạn.

| Mốc và mục đích | Thiết lập cần làm và cách xác nhận |
|---|---|
| Phase 3 · Lịch sử | Đăng ký mật khẩu demo thuộc bản 1.0. Giữ nguyên bằng chứng cũ. Khi chuyển sang 1.1, đóng đăng ký mật khẩu tại giao diện và API, chỉ chấp nhận phiên có `emailVerified === true`. |
| P0 · Phase 4B.1–4B.3 | Chỉ dùng Google và SMTP chung để thử nội bộ. Giữ chức năng tạo tài khoản qua email để OTP có thể tạo danh tính mới. Không cho phép bỏ xác minh khi lỗi thư. Bật và kiểm tra thu hồi phiên sau đặt lại mật khẩu trên Preview trước khi thử hai loại tài khoản. |
| P0 · Phase 4 và 4B.5 | Chỉ khởi tạo Admin cho danh tính đã xác minh và được chủ dự án đối chiếu độc lập. Không tự cấp quyền theo email. Dùng OTP đặt mật khẩu Ban Chủ nhiệm, sau đó đăng nhập lại bằng mật khẩu. |
| P0 · Phase 14–15 | Trước phục vụ người dùng thật cần Google OAuth Client riêng, origin và callback đúng môi trường. Ưu tiên đánh giá Brevo Free, sau đó Resend Free cho SMTP riêng. Kiểm tra miền, người gửi, TLS, hạn mức, chi phí, thư đến, lỗi gửi và khôi phục. Tắt localhost trên môi trường thật. Không sao chép khóa hay tài khoản thử. |
| P1 · Phase 19 và 22 | Kiểm tra lại hồ sơ, đổi mật khẩu khi Ban Chủ nhiệm đã đăng nhập và hồi quy các luồng P0 trước mở bán. |

Đối chiếu [xác minh email](https://neon.com/docs/auth/guides/email-verification), [cấu hình SMTP và tên miền](https://neon.com/docs/auth/production-checklist) và [đặt lại mật khẩu](https://neon.com/docs/auth/guides/password-reset) khi thiết lập. Chi phí dịch vụ ngoài và khả năng gửi thực tế phải được xác nhận bằng cấu hình sử dụng.

## Chi tiết các Phase P0

<a id="phase-1"></a>

### Phase 1 — Kho GitHub mới, nhánh `develop` và bộ khung

#### 1) Mục tiêu & mã yêu cầu liên kết

**Liên kết** — A01, B01 · Mục 2.1–2.2 và quyết định 2 ở Mục 7.

Tách dự án khỏi kho khách hàng, chuẩn bị giao diện đăng nhập và điểm kiểm tra API có thể chạy thử độc lập. Đây là nền tảng của A01 và B01, chưa mở nội dung CLB.

#### 2) Phạm vi file/module dự kiến tạo hoặc sửa

- Dự kiến tạo `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `eslint.config.js`, `vitest.config.ts`, `netlify.toml` và `.env.example`. Bổ sung quy tắc loại trừ vào `.gitignore`.
- Tạo `web/index.html`, `web/src/main.tsx`, `web/src/styles.css` và `netlify/functions/health.ts`. Vite dùng gốc `web/` và xuất `dist/` ở gốc dự án, tách khỏi tệp HTML demo cũ.
- Kiểm thử tự động tại `tests/foundation.test.ts`.

#### 3) Các bước triển khai cụ thể

- [x] **Gỡ remote GitHub cũ `origin` sau khi được duyệt bắt đầu Phase 1.** Tại `D:\Personal_Project\wedclb` đối chiếu `git remote -v`. Chỉ khi `origin` trỏ đúng kho cũ `Khanglm0802/wedclb` mới chạy `git remote remove origin`. Xác nhận địa chỉ cũ không còn ở cả chiều fetch và push. Nếu đã gỡ, ghi nhận và bỏ qua. Nếu trỏ nơi khác, giữ nguyên và báo chủ dự án. Không push lên kho cũ.
- [x] **Tạo nhánh `develop`** từ `main` hiện tại bằng `git switch -c develop`. Nếu đã có nhánh này, kiểm tra đúng lịch sử trước khi dùng, không tạo lại hay ghi đè.
- [x] **Dừng chờ chủ dự án thêm URL GitHub mới.** Không tự suy đoán URL, không thêm lại remote cũ. Sau khi chủ dự án thêm, xác nhận cả URL đọc và ghi của `origin` thuộc đúng kho mới (`https://github.com/NCnguyenn/IC-Club.git`). Chỉ dùng kho mới cho PR và Netlify.
- [x] Giữ bản demo làm đối chiếu. Thiết lập React, TypeScript, Vite, Tailwind CSS và Functions. Chỉ xuất bản `dist/`. Loại `.env`, dữ liệu cục bộ, bản sao lưu và tệp bí mật khỏi kho.
- [x] Thiết lập `typecheck` để kiểm tra TypeScript, `lint` để kiểm tra quy tắc mã, `build` để dựng giao diện, `vitest` để chạy `vitest run` và `test:e2e` để chạy `playwright test`. Viết ca kiểm tra trang vào và API trước, ghi nhận lỗi ban đầu rồi tạo khung có chỉ dẫn đăng nhập và `GET /api/health` chỉ trả trạng thái dịch vụ.
- [x] Đối chiếu bản dựng, các tệp được theo dõi và phần thay đổi trên `develop`. Chỉ đưa mã lên kho mới khi đã có đúng địa chỉ và được phép. Kiểm tra kho mới có nhánh đích `main` và nhánh làm việc `develop` cùng lịch sử trước khi mở PR. Không gộp vào `main`. *(Đã push `main` `4686437` và `develop` `d16deca` lên `https://github.com/NCnguyenn/IC-Club.git` sau khi xác thực `gh auth login`; chưa gộp vào `main`.)*

#### 4) Tiêu chí & kịch bản kiểm thử bắt buộc để qua Phase (Phase Exit Gate)

- **Tự động** — Chạy `npm run typecheck`, `npm run lint`, `npm run build` và `npm run vitest -- tests/foundation.test.ts`. Tất cả phải kết thúc thành công, không bỏ qua ca bắt buộc.
- **Vitest và API** — Kiểm tra `/api/health` trả 200, không chứa biến môi trường. Gói `dist/` không có `server.js` cũ, SQLite, `.env` hay nội dung riêng. Không có luồng đăng nhập giả cấp quyền.
- **Chủ dự án** đối chiếu `git branch --show-current` và `git remote -v` sau khi thêm kho mới. Kết quả phải là `develop` và chỉ kho mới làm đích. Xác nhận không có thao tác đẩy lên kho cũ.
- **Guest** mở bản dựng trên máy, thấy lối vào đăng nhập và không có dữ liệu hội viên, đơn hoặc phiếu.

#### 5) Bảng ghi nhận kết quả test

| Ngày chạy | Hạng mục test | Lệnh / Kịch bản | Kết quả (PASS/FAIL) | Bằng chứng (log/commit) | Ghi chú |
|---|---|---|---|---|---|
| 2026-12-17 | TDD RED (trước khi tạo mã nguồn) | `npm run vitest -- tests/foundation.test.ts` | FAIL (kỳ vọng) | Trước `a76a2ee` — exit 1, `Cannot find module '../netlify/functions/health'` | Xác nhận test bắt được trường hợp thiếu module |
| 2026-12-17 | Typecheck (lần 1) | `npm run typecheck` | FAIL | Trước `a76a2ee` — exit 2, `TS2882` import `./styles.css` | Đã sửa bằng thêm `vite/client` vào `tsconfig.json` |
| 2026-12-17 | UI Guest `320×568` (lần 1) | Mở `http://127.0.0.1:4173/` (`vite preview`), `mouse.wheel(200, 0)` | FAIL | Tràn ngang ~15,33 px (`html=304.67`, `body=320`) | Do `body { min-width: 320px }` + thanh cuộn dọc Windows; đã gỡ dòng này |
| 2026-12-17 | Typecheck (lần chạy cuối) | `npm run typecheck` | PASS | `a76a2ee` — exit 0, 0 lỗi | Môi trường Windows, Node `v24.15.0` |
| 2026-12-17 | Lint | `npm run lint` | PASS | `a76a2ee` — exit 0, 0 lỗi, 0 cảnh báo | ESLint `10.17.0` flat config ESM |
| 2026-12-17 | Build | `npm run build` | PASS | `a76a2ee` — exit 0, 119 ms (`dist/index.html`, `dist/assets/index-Cuiu1Ukk.css`, `dist/assets/index-CbP2A2av.js`) | Chỉ xuất 3 tệp, không có file demo/SQLite/`.env` |
| 2026-12-17 | Vitest & API `/api/health` | `npm run vitest -- tests/foundation.test.ts` | PASS | `a76a2ee` — exit 0, 6/6 test pass (33 ms) | Kiểm tra GET 200 không lộ env, POST 405, Guest UI, `netlify.toml`, `.gitignore`, `dist/` |
| 2026-12-17 | Playwright CLI (`test:e2e`) | `npx playwright --version` | PASS | `a76a2ee` — `Version 1.66.0` | Script `test:e2e` đã sẵn sàng (chưa tải binary trình duyệt cho tới Phase 14) |
| 2026-12-17 | Git branch & remote | `git branch --show-current` & `git remote -v` | PASS | `develop`; `origin` = `https://github.com/NCnguyenn/IC-Club.git` (fetch/push) | Đã gỡ kho cũ `Khanglm0802/wedclb.git`; chưa push, chờ duyệt |
| 2026-12-17 | UI Guest `1366×768`, `390×844` & SPA fallback | Mở `/`, `/admin`, `/san-pham` trên `http://127.0.0.1:4173/` | PASS | `a76a2ee` — `final_step_12.png`, HTTP 200, 0 lỗi console, 0 form/input/button | Hiện đúng chỉ dẫn đăng nhập tiếng Việt, nền `#F8F6F1`, không lộ dữ liệu riêng |
| 2026-12-17 | UI Guest `320×568` (lần chạy cuối) | Reload `http://127.0.0.1:4173/` với `index-Cuiu1Ukk.css` | PASS | `a76a2ee` — `final_step_18.png`, `html=body=main=304.67px`, `regionBox.x` giữ nguyên `16` | Hết tràn ngang hoàn toàn |
| 2026-12-17 | Push `main` và `develop` lên kho mới | `git push -u origin main` & `git push -u origin develop` | FAIL (chặn xác thực) | `d97f269` — exit 128, `Cannot prompt because user interactivity has been disabled` | Máy chưa có credential GitHub (`gh` chưa đăng nhập); cần chủ dự án tự push hoặc đăng nhập `gh auth login` |
| 2026-12-17 | Push `main` và `develop` lên kho mới (lần 2) | `gh auth status`, `git push -u origin main`, `git push -u origin develop`, `git ls-remote --heads origin` | PASS | `main`=`4686437ba8f78dae62b9185ea69f037ac186340f`, `develop`=`d16deca6cc6614ec13fc935e297c4cadd0dfcb55` | Sau khi chủ dự án đăng nhập `NCnguyenn` qua `gh auth login`; exit 0, không push lên kho cũ |
| 2026-12-17 | Đối chiếu Git | `git status -sb`, `git branch --show-current`, `git remote -v` | PASS | `2cb9921` trước sửa, cây làm việc sạch, `develop` cùng mốc `origin/develop`, `main` ở `4686437` | Chỉ có NCnguyenn/IC-Club cho cả fetch và push. Hai tài liệu được theo dõi, `.env` bị bỏ qua |
| 2026-12-17 | Kiểm tra bổ sung header trên Preview | GET và POST `/api/health` | FAIL | PR #1 tại `2cb9921`, HTTP 200 và 405 nhưng cả hai thiếu `Referrer-Policy` | Trang HTML có header, phản hồi Function thiếu |
| 2026-12-17 | TDD RED cho header | `npm run vitest -- tests/foundation.test.ts` | FAIL (kỳ vọng) | Trên nền `2cb9921`, 6 đạt, 3 lỗi GET/HEAD/POST, exit 1 | Handler trực tiếp thiếu nosniff và same-origin |
| 2026-12-17 | TDD GREEN cho header | `npm run vitest -- tests/foundation.test.ts` | PASS | Bản sửa `server/http.ts` trên nền `2cb9921`, 9/9, exit 0 | GET/HEAD/POST có nosniff, no-store, same-origin. HEAD không trả nội dung |
| 2026-12-17 | Kiểm tra kiểu | `npm run typecheck` | PASS | Windows, Node 24.15.0, trước và sau sửa header, exit 0 | Không có lỗi |
| 2026-12-17 | Kiểm tra quy tắc mã | `npm run lint` | PASS | Trước và sau sửa header, exit 0 | Không có lỗi |
| 2026-12-17 | Dựng giao diện | `npm run build` | PASS | Trước và sau sửa header, exit 0, 3 tệp | Chỉ HTML, CSS, JS của Vite |
| 2026-12-17 | Hồi quy Phase 1–2 | `npm run vitest` | PASS | `2cb9921` đạt 14/14, sau sửa đạt 17/17, 2 tệp, exit 0 | Gồm 8 ca PostgreSQL trên PGlite |
| 2026-12-17 | Hồi quy header trên Deploy Preview | PR #1, GET và POST `/api/health` sau khi push | PASS | `34fd8f8`, Netlify `6b2383ccd51dbc92857af534`, GET 200, POST 405 | Cả hai có `nosniff`, `no-store`, `same-origin`. `/` 200, API lạ 404, các tệp demo và `.env` không lộ |

#### 6) Điều kiện qua Phase (Stop Gate)

100% hạng mục kiểm thử bắt buộc phải PASS. Cập nhật kết quả thật và bằng chứng vào bảng trên. Nếu còn lỗi hoặc thiếu bằng chứng, dừng, khắc phục và kiểm tra lại. **Dừng lại, báo cáo và chờ chủ dự án duyệt mới được sang Phase 2.**

<a id="phase-2"></a>

### Phase 2 — Deploy Preview và PostgreSQL sạch

#### 1) Mục tiêu & mã yêu cầu liên kết

**Liên kết** — A02, B01, B02, C01 · Mục 2, 6.1, 6.4.

Có môi trường thử riêng trên Netlify và Neon cùng bộ dữ liệu mẫu có thể nạp lặp an toàn.

#### 2) Phạm vi file/module dự kiến tạo hoặc sửa

- Tạo `drizzle.config.ts`, `server/db/client.ts`, `server/db/schema.ts`, `drizzle/`, `scripts/seed-demo.ts` và `scripts/fixtures/club.ts`. Cập nhật `netlify.toml`, `.env.example` và cấu hình môi trường Netlify.
- Đối chiếu `catalog.js`, `index.html`, `assets/`. Bước này chỉ lập danh sách ảnh và khóa tương ứng. Phase 5 và 7 xử lý tệp.
- Kiểm thử tự động tại `tests/database-preview.test.ts`.

#### 3) Các bước triển khai cụ thể

- [x] Khi có kho mới và được phép kết nối, cấu hình `main` là nhánh phát hành, mở PR `develop` vào `main` để có Deploy Preview. Kiểm tra thiết lập xuất bản trước khi kết nối, tránh đưa bản demo cũ hoặc cả thư mục gốc lên mạng. *(Đã kết nối Netlify project `btec-ic-club` với `Build: npm run build`, `Publish: dist`, `Functions: netlify/functions`; PR #1 `https://github.com/NCnguyenn/IC-Club/pull/1` giữ `OPEN`, Deploy Preview thành công tại `https://deploy-preview-1--btec-ic-club.netlify.app`; production `https://btec-ic-club.netlify.app/` trả `404`, không lộ bản demo cũ.)*
- [x] Tạo môi trường Neon Free mới, ưu tiên Singapore. Tách biến môi trường, danh tính, PostgreSQL và vùng ảnh thử khỏi bản phát hành. Không truyền khóa thật cho bản xem trước hay PR chưa tin cậy. *(Đã tạo project `btec-ic-club` vùng `aws-ap-southeast-1` Singapore, tách nhánh `preview` khỏi `production`; lưu `DATABASE_URL`/`DATABASE_URL_DIRECT` nhánh `preview` vào `.env` cục bộ ngoài Git và gắn riêng vào scope **Deploy Previews** trên Netlify ở chế độ secret, bỏ trống `Production`.)*
- [x] Viết kiểm tra cấu trúc trống. Dùng Drizzle tạo cấu trúc ban đầu cho `roles`, `users`, `members`, `achievements`, `settings`, `categories`, `products`, `product_images`. Bổ sung bảng khác tại Phase sử dụng. *(Đã sinh `drizzle/0000_init_core_tables.sql` kèm FK, UNIQUE, CHECK và chỉ mục.)*
- [x] Nạp ba vai trò, nội dung và danh mục mẫu từ nguồn dự án với mã ổn định. Không mở, nhập, sửa hay xóa `data/shop.sqlite`. Không nhập khách, đơn, giá ghi đè, phiên hoặc phiếu từ máy cũ. *(Đã tạo `scripts/fixtures/club.ts`, `scripts/seed-demo.ts` dùng `ON CONFLICT DO NOTHING` và lập `clubImageManifest`.)*
- [x] Chạy lại bước nạp trên môi trường thử sau khi sửa một giá mẫu. Đối chiếu số bản ghi và bảo toàn chỉnh sửa. Kiểm tra bản Preview không đọc dữ liệu phát hành. *(Đã kiểm chứng trên cả PGlite cục bộ và nhánh `preview` của Neon thật: sửa `esp32` `125000` → `199000`, seed lần 2 giữ nguyên `199000` và toàn bộ số bản ghi, sau đó khôi phục về `125000`; sẽ đối chiếu lại biến môi trường Preview trên Netlify khi kết nối.)*

#### 4) Tiêu chí & kịch bản kiểm thử bắt buộc để qua Phase (Phase Exit Gate)

- **Tự động** — Chạy `npm run typecheck`, `npm run lint`, `npm run build` và `npm run vitest -- tests/database-preview.test.ts`. Tất cả phải kết thúc thành công, không bỏ qua ca bắt buộc.
- **Vitest và API** — Tạo cấu trúc từ database rỗng rồi nạp mẫu hai lần. Còn đúng 4 danh mục, 10 sản phẩm, 6 hồ sơ, ba vai trò và 0 tài khoản nhập từ demo. Ràng buộc khóa và quan hệ hợp lệ, giá vừa sửa không bị đặt lại. Thiếu biến môi trường phải dừng an toàn.
- **Chủ dự án** mở đúng URL Deploy Preview của PR trong kho mới, kiểm tra cấu hình môi trường và xác nhận `main` chưa được gộp.
- **Guest** chỉ thấy giao diện vào và trạng thái dịch vụ. Người vận hành kiểm tra qua công cụ quản trị rằng không có dữ liệu khách thật và việc nạp mẫu không cần tệp SQLite.

#### 5) Bảng ghi nhận kết quả test

| Ngày chạy | Hạng mục test | Lệnh / Kịch bản | Kết quả (PASS/FAIL) | Bằng chứng (log/commit) | Ghi chú |
|---|---|---|---|---|---|
| 2026-12-17 | TDD RED (trước khi tạo mã nguồn) | `npm run vitest -- tests/database-preview.test.ts` | FAIL (kỳ vọng) | Trước `c27b56b` — exit 1, `Cannot find module '../scripts/fixtures/club'` | Xác nhận test bắt được trường hợp thiếu module |
| 2026-12-17 | Sinh migration Drizzle | `npm run db:generate -- --name init_core_tables` | PASS | `c27b56b` — `drizzle/0000_init_core_tables.sql` (8 bảng, 4 FK, 7 index) | `schemaFilter: ["public"]`, không chạm `neon_auth` |
| 2026-12-17 | Typecheck | `npm run typecheck` | PASS | `c27b56b` — exit 0, 0 lỗi | Bao gồm `server/`, `scripts/`, `drizzle.config.ts` |
| 2026-12-17 | Lint | `npm run lint` | PASS | `c27b56b` — exit 0, 0 lỗi, 0 cảnh báo | ESLint `10.17.0` |
| 2026-12-17 | Build | `npm run build` | PASS | `c27b56b` — exit 0, 137 ms | `dist/` vẫn chỉ có 3 tệp, không lộ mã DB/fixture |
| 2026-12-17 | Vitest toàn bộ (gồm Phase 1 & 2) | `npm run vitest` | PASS | `c27b56b` — exit 0, 14/14 test pass (`foundation`: 6, `database-preview`: 8) | Chạy migration + seed 2 lần + kiểm tra FK/UNIQUE/CHECK/giữ giá `esp32=199000` trên PostgreSQL rỗng qua `@electric-sql/pglite` (dev-only) |
| 2026-12-17 | Dừng an toàn khi thiếu env | `npm run db:seed` (không có `.env`) | PASS | `c27b56b` — exit 1, báo `Thiếu biến môi trường DATABASE_URL_DIRECT hoặc DATABASE_URL` | Không kết nối hay rơi về SQLite |
| 2026-12-17 | Migration & seed trên Neon Free thật (`preview`) | Kiểm tra DB rỗng, `npm run db:migrate`, `npm run db:seed` × 2 (sửa `esp32` `125000` → `199000` giữa 2 lần, rồi khôi phục) | PASS | `c27b56b` — exit 0, nhánh `preview` (`ap-southeast-1` Singapore); `tables before: []`; `roles=3, users=0, members=6, achievements=7, settings=13, categories=4, products=10, product_images=10` | Kiểm tra được cả `DATABASE_URL_DIRECT` (migrate) và `DATABASE_URL` pooled (truy vấn); seed lần 2 bảo toàn `esp32=199000/v2`, đã khôi phục `125000/v1` |
| 2026-12-17 | Mở PR `develop` → `main` | `gh pr create --base main --head develop` | PASS | `https://github.com/NCnguyenn/IC-Club/pull/1` | Trạng thái OPEN (DO NOT MERGE), sẵn sàng cho Deploy Preview |
| 2026-12-17 | Deploy Preview trên Netlify (PR #1) | Kiểm tra `gh pr view 1`, mở `https://deploy-preview-1--btec-ic-club.netlify.app/` trên trình duyệt và kiểm tra HTTP `/`, `/api/health` (GET/POST), `/api/does-not-exist`, `/server.js`, `/catalog.js`, `/.env`, `/assets/profile-luong-minh-khang.jpg` | PASS | Commit `c1d32d9`, deploy `6b237c4773d1eb3af053af95` (`SUCCESS`); `GET /api/health` → 200 `{"status":"ok","service":"btec-ic-club"}` (`no-store`); `POST` → 405; `/api/does-not-exist` → 404; `/server.js`, `/catalog.js`, `/.env`, `/assets/profile-*` đều trả SPA HTML 859 B (`hasLeak: false`) | Header `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: same-origin` hoạt động; trình duyệt xác nhận chỉ hiện giao diện Guest |
| 2026-12-17 | Kiểm tra an toàn nhánh `main` / Production | `GET https://btec-ic-club.netlify.app/` & trạng thái PR #1 | PASS | HTTP 404 (`hasDemo: false`); PR #1 trạng thái `OPEN`, `main` giữ nguyên `4686437` | Không xuất bản nhầm thư mục demo cũ, không tốn 15 credits |
| 2026-12-17 | Chủ dự án xác nhận Deploy Preview & duyệt Phase 2 | Mở `https://deploy-preview-1--btec-ic-club.netlify.app/`, đối chiếu PR #1 (`OPEN`) và biến env Netlify `Deploy Previews` | PASS | Ảnh chụp trực tiếp từ chủ dự án; PR #1 commit `64d6686` (`deploy-preview: SUCCESS`, `Header rules: SUCCESS`, `Redirect rules: SUCCESS`) | Chủ dự án duyệt chốt Phase 2, giữ `@electric-sql/pglite` trong `devDependencies` cho test cục bộ |
| 2026-12-17 | Kiểm tra độc lập nhánh Preview | `gh pr view 1` và HTTP trên URL PR | PASS | `2cb9921`, PR OPEN, Netlify SUCCESS. GET / 200, health GET 200 chỉ status và service, POST 405, API chưa tồn tại 404 | `/server.js`, `/catalog.js`, `/.env` và ảnh chân dung trả cùng HTML như /, không lộ nội dung tệp. Thiếu header Function ghi riêng ở Phase 1 |
| 2026-12-17 | Đối chiếu Neon Preview | SELECT chỉ đọc số lượng và giá mẫu | PASS | `2cb9921`, roles 3, users 0, members 6, achievements 7, settings 13, categories 4, products 10, product_images 10 | ESP32 125.000 ₫, phiên bản giá 1. Không chạy lại migration hoặc seed trên Neon |

#### 6) Điều kiện qua Phase (Stop Gate)

100% hạng mục kiểm thử bắt buộc phải PASS. Cập nhật kết quả thật và bằng chứng vào bảng trên. Nếu còn lỗi hoặc thiếu bằng chứng, dừng, khắc phục và kiểm tra lại. **Dừng lại, báo cáo và chờ chủ dự án duyệt mới được sang Phase 3.**

<a id="phase-3"></a>

### Phase 3 — Đăng ký, đăng nhập và phiên cá nhân

> Kết quả lịch sử bản 1.0 đã được duyệt. Từ khi chuyển sang 1.1, các tiêu chí đăng ký mật khẩu demo và truy cập `/` được thay thế bằng [Phase 4B](#phase-4b).

#### 1) Mục tiêu & mã yêu cầu liên kết

**Liên kết** — A01, A02, A03 · Mục 2.5, 5.a, 6.3.

Cho phép khách đăng ký demo không phụ thuộc việc nhận email, đăng nhập và đăng xuất an toàn.

#### 2) Phạm vi file/module dự kiến tạo hoặc sửa

- Tạo `server/auth/session.ts`, `netlify/functions/me.ts`, `web/src/auth/client.ts`, `web/src/auth/SessionProvider.tsx`, `web/src/pages/Login.tsx` và `web/src/pages/Account.tsx`.
- Cập nhật `web/src/main.tsx`, cấu hình Neon Auth và URL theo môi trường. Đối chiếu hành vi `account.js` và `account-icon.js`.
- Kiểm thử tự động tại `tests/session.test.ts`.

#### 3) Các bước triển khai cụ thể

- [x] Viết kiểm tra phiên chưa đăng nhập, hết hạn và chuyển tiếp sau đăng nhập. Chỉ lưu URL nội bộ hợp lệ, gồm cả đích theo dõi phiếu. Không chuyển ra trang ngoài.
- [x] Cấu hình đăng ký email và mật khẩu cho demo theo bảng email ở đầu kế hoạch. Kiểm tra tình huống không có SMTP riêng trước khi bật quy trình gửi thư.
- [x] Liên kết một ID Neon Auth với đúng một hồ sơ Customer. Không nhận vai trò từ form. Áp dụng giới hạn tần suất và bảo vệ thao tác ghi theo phiên.
- [x] Tạo màn hình đăng ký, đăng nhập, biểu tượng tài khoản, tên, email, vai trò và đăng xuất. Mục “Yêu cầu của tôi” hiển thị trạng thái trống cho đến Phase 11. Chặn dữ liệu riêng ở cả giao diện lẫn API.
- [x] Khi đổi phiên, hủy truy vấn cũ và xóa dữ liệu riêng. Đồng bộ đăng xuất với tab khác và kiểm tra lại phiên khi dùng nút Quay lại.

**Cấu hình Phase 3** — Chủ dự án ban đầu chốt mật khẩu tối thiểu 15 ký tự ngày 2026-12-17, sau đó điều chỉnh sang **8–128 ký tự** (khớp mặc định của Neon Auth) cùng ngày 2026-12-17 trước bước tạo tài khoản Admin thử ở Phase 4. Netlify Functions chuyển tiếp các thao tác được phép tới Managed Better Auth, dùng cookie phiên HttpOnly, Secure và SameSite=Lax. Hai biến phía máy chủ là `NEON_AUTH_BASE_URL` của nhánh `preview` và `NEON_AUTH_REQUIRE_EMAIL_VERIFICATION` khớp với **Verify at Sign-up** (demo đặt `false`). Khi chạy cục bộ, khởi động lại Vite sau khi cập nhật `.env`. Trên Netlify chỉ đặt trong **Deploy Previews**. [Quy tắc Netlify](https://docs.netlify.com/manage/security/secure-access-to-sites/rate-limiting/) cho `/api/auth` dùng chung 10 yêu cầu mỗi 60 giây theo IP và tên miền. Không thêm bảng. Đã xác nhận HTTP 429 trên Preview ở hai bản triển khai.

#### 4) Tiêu chí & kịch bản kiểm thử bắt buộc để qua Phase (Phase Exit Gate)

- **Tự động** — Chạy `npm run typecheck`, `npm run lint`, `npm run build` và `npm run vitest -- tests/session.test.ts`. Tất cả phải kết thúc thành công, không bỏ qua ca bắt buộc.
- **Vitest và API** — Kiểm tra Guest bị từ chối dữ liệu riêng, một danh tính không tạo hai hồ sơ, người mới luôn là Customer. Kiểm tra hai cấu hình xác minh email. Khi demo tắt xác minh, lỗi nhà cung cấp thư không chặn đăng ký. Khi bật xác minh, chưa xác minh không được bỏ qua bước này.
- **Guest** tạo tài khoản thử khi chưa cài SMTP riêng, đăng nhập và mở lại trang đích. Đăng ký sai hoặc trùng có hướng dẫn phù hợp.
- **Customer** xem đúng hồ sơ, đăng xuất rồi mở lại bằng lịch sử và tab thứ hai. Không còn dữ liệu riêng. Tài khoản đăng ký bằng email giống biến khởi tạo cũng không tự được cấp Admin.

#### 5) Bảng ghi nhận kết quả test

| Ngày chạy | Hạng mục test | Lệnh / Kịch bản | Kết quả (PASS/FAIL) | Bằng chứng (log/commit) | Ghi chú |
|---|---|---|---|---|---|
| 2026-12-17 | TDD RED khởi đầu | `npm run vitest -- tests/session.test.ts` | FAIL (kỳ vọng) | Nền `34fd8f8`, exit 1 khi nạp bộ kiểm thử, chưa có Function auth | 0 ca chạy. Tạo hàm rỗng để xác nhận hành vi thiếu |
| 2026-12-17 | TDD RED với hàm rỗng | `npm run vitest -- tests/session.test.ts` | FAIL (kỳ vọng) | Nền `34fd8f8`, 30 lỗi, 3 đạt trong 33 ca, exit 1 | Chưa triển khai A01–A03 |
| 2026-12-17 | Kiểm tra kiểu khi đang viết | `npm run typecheck` | FAIL | Bản tạm, tham số target chưa dùng trong client.ts | Đã triển khai kiểm tra đích |
| 2026-12-17 | Playwright trước khi có giao diện | `npm run test:e2e -- --timeout=4500 --reporter=list` | FAIL (kỳ vọng) | 3/3 lỗi. Guest nhận HTML 200, chưa có nút đăng ký và ô email | Vite cần gọi đúng Function tại máy |
| 2026-12-17 | TDD RED các ca vòng đời phiên | Playwright lọc đổi tài khoản, hết phiên và mất mạng | FAIL (kỳ vọng) | 3/3 hết thời gian khi chưa có màn hình | Kiểm tra lại trong bộ đầy đủ |
| 2026-12-17 | Giới hạn tần suất | Vitest nhóm A02 và A03 trước khi thêm path | FAIL | 15/16 đạt, `config.path` chưa xác định | Đã thêm đường dẫn /api/auth, chạy lại 16/16 |
| 2026-12-17 | Đăng ký khi tắt tự đăng nhập | Vitest nhóm A02 và A03 với token null | FAIL | 18/19 đạt. Demo hiển thị nhầm hướng dẫn chờ thư | Đổi thành loginRequired, chạy lại 19/19 |
| 2026-12-17 | ESLint bản đầu | `npm run lint` | FAIL | 2 lỗi tại SessionProvider, thiếu cause và gọi setState đồng bộ khi gắn | Giữ nguyên nguyên nhân lỗi và hủy lần kiểm tra thừa |
| 2026-12-17 | Hết phiên trong Chrome | Playwright 6 ca | FAIL | 5/6 đạt. StrictMode tải /api/me hai lần, lần sau đã nhận 401 | Sau sửa quan sát một lần gọi, 6/6 đạt |
| 2026-12-17 | Chuyển tab khi đăng ký | Playwright lọc đăng xuất lỗi và giữ biểu mẫu | FAIL | 1/2 đạt. Chuyển tab xóa dữ liệu nhập | Giữ biểu mẫu khi ẩn tạm, xóa khi rời trang |
| 2026-12-17 | Phím tắt tới nội dung chính | Playwright Tab, Enter trước đăng nhập | FAIL | Đích đổi từ hash thử thành #noi-dung | Chỉ chuyển tiêu điểm, giữ địa chỉ |
| 2026-12-17 | Đóng tab giữa lúc đăng xuất | Playwright giữ DELETE và đóng tab gửi | FAIL | Tab còn lại kẹt khi chờ kết quả | Cho phép thử lại sau 21 giây, vẫn ẩn hồ sơ |
| 2026-12-17 | Đăng ký lần hai cùng phản hồi | Playwright lọc đăng ký kiểm lỗi | FAIL | 0/1, không hiện lại hướng dẫn xác minh | Đã chuyển về đăng nhập sau mỗi lần thành công, 1/1 khi chạy lại |
| 2026-12-17 | Kiểu tĩnh | `npm run typecheck` | PASS | `cefe606`, tsc --noEmit, exit 0 | Windows cục bộ |
| 2026-12-17 | ESLint | `npm run lint` | PASS | `cefe606`, exit 0, không còn lỗi | Gồm Functions, web và test |
| 2026-12-17 | Bản dựng | `npm run build` | PASS | `cefe606`, Vite 8.4.4, 5 tệp, JS gzip 72,85 kB, exit 0 | Hai ảnh công khai là logo và ảnh vi mạch |
| 2026-12-17 | Rà bí mật cục bộ | Đối chiếu dist và diff đã stage với chuỗi kết nối, không in giá trị | PASS | `cefe606`, 5 tệp, checkedStaged true, leaked false | .env được Git bỏ qua |
| 2026-12-17 | Phiên | `npm run vitest -- tests/session.test.ts` | PASS | `cefe606`, 36/36, exit 0 lúc 13:56 | 17 ca A01 và 19 ca A02–A03, mô phỏng HTTP Neon Auth |
| 2026-12-17 | Hồi quy | `npm run vitest` | PASS | `cefe606`, 53/53, 3 tệp, exit 0 | Gồm 17 ca Phase 1–2 |
| 2026-12-17 | Phân quyền | Vitest, 3 GET đồng thời với cùng ID, email khởi tạo và quyền giả | PASS | `cefe606`, PGlite lưu 1 Customer, emailVerified false. Cập nhật vai trò rồi đọc lại đúng | Không dùng quyền từ biểu mẫu, email hay Neon |
| 2026-12-17 | Xác minh email | Vitest, hai cấu hình và lỗi nhà cung cấp | PASS | `cefe606`, demo nhận phiên chưa xác minh. Bật xác minh chặn phiên chưa xác minh, không cấp cookie khi lỗi | Mô phỏng, chưa có bằng chứng SMTP thật |
| 2026-12-17 | Luồng trình duyệt | `npm run test:e2e` | PASS | `cefe606`, Chrome, 9/9 trong 8,9 giây, exit 0 | Vite tại localhost:5173, kiểm tra API cục bộ và 8 ca giao diện mô phỏng HTTP |
| 2026-12-17 | Guest cục bộ | GET /api/me, POST /api/auth sai dữ liệu, API lạ | PASS | `cefe606`, Function qua Vite trả 401 no-store, 400, 404 | Không gọi nhà cung cấp |
| 2026-12-17 | Biểu mẫu | Xác nhận mật khẩu, tối thiểu 15, đăng ký lặp, đổi tab | PASS | `cefe606`, không gửi ô nhập lại, hiển thị hướng dẫn và xóa mật khẩu | Giữ nội dung khi mất mạng và chuyển tab tạm thời |
| 2026-12-17 | Chuyển hướng và lịch sử | Bàn phím, query/hash, đăng xuất hai tab, Quay lại | PASS | `cefe606`, giữ nguyên đích theo dõi, sau đăng xuất không còn tên và email | Thử Quay lại trong Chrome. Sự kiện pageshow với persisted được mô phỏng riêng |
| 2026-12-17 | Đổi tài khoản và hết phiên | Trả phản hồi A sau B, 401 khi hết hạn | PASS | `cefe606`, vẫn thấy B sau khi trả A, khi hết hạn chỉ hiện đăng nhập | Đã thử giữ hash đích |
| 2026-12-17 | Gián đoạn đăng xuất | Mất mạng và đóng tab giữa DELETE | PASS | `cefe606`, cả hai tab ẩn dữ liệu, có thể thử lại | Không báo thành công khi không thể thu hồi phiên |
| 2026-12-17 | Kích thước màn hình | Đăng nhập khi mạng lỗi ở 320, 390, 768, 1366 px | PASS | `cefe606`, không cuộn ngang và nút đăng nhập khả dụng | Chrome cục bộ |
| 2026-12-17 | Kiểm tra môi trường | Đối chiếu hostname Auth và DB, kiểm tra schema chỉ đọc | PASS | `2706ca1`, nhánh preview có `neon_auth.user`, 0 hồ sơ trước thử, Auth có cell số, cấu hình demo khớp | Không xuất URL, mật khẩu hoặc giá trị bí mật |
| 2026-12-17 | TDD RED cho ba điều chỉnh | `npm run vitest -- tests/session.test.ts` | FAIL | Nền `2706ca1`, 37 đạt, 4 lỗi, exit 1 lúc 15:31 | Cell hợp lệ bị từ chối 503, email chưa chuẩn hóa, đăng xuất 401 và 403 cùng thành 502 |
| 2026-12-17 | TDD GREEN cho ba điều chỉnh | `npm run vitest -- tests/session.test.ts` | PASS | `9ef0ba5`, 41/41, exit 0 lúc 15:31 và 15:32 | Nhận cả hai dạng hostname, từ chối cell sai và hậu tố lạ, lưu email chữ thường, xóa cookie khi gặp 401 hoặc 403 |
| 2026-12-17 | Kiểu tĩnh | `npm run typecheck` | PASS | `9ef0ba5`, exit 0 | Windows cục bộ |
| 2026-12-17 | ESLint | `npm run lint` | PASS | `9ef0ba5`, exit 0 | Không còn lỗi |
| 2026-12-17 | Bản dựng | `npm run build` | PASS | `9ef0ba5`, 5 tệp, exit 0 | Đối chiếu dist và diff, không phát hiện chuỗi kết nối hoặc URL Auth thật |
| 2026-12-17 | Hồi quy Vitest | `npm run vitest` | PASS | `9ef0ba5`, 58/58, 3 tệp, exit 0 | Gồm 17 ca nền tảng và 41 ca phiên |
| 2026-12-17 | Hồi quy trình duyệt | `npm run test:e2e` | PASS | `9ef0ba5`, Chrome 9/9, 10,2 giây, exit 0 | API cục bộ và luồng mô phỏng |
| 2026-12-17 | Neon thật qua localhost | Guest, sai Origin, mật khẩu 14 ký tự | PASS | `9ef0ba5`, GET 401, POST khác nguồn 403, POST không hợp lệ 400 | DELETE khác nguồn cũng trả 403 |
| 2026-12-17 | Neon thật qua localhost | Đăng ký thử với email trùng biến khởi tạo Admin cục bộ, gửi cả quyền và cờ xác minh giả | PASS | `9ef0ba5`, đăng ký 200, 3 GET đồng thời đều 200. JOIN theo UUID ở Neon trả 1 hồ sơ CUSTOMER, email chữ thường, chưa xác minh | Biến khởi tạo chỉ đặt trong tiến trình thử. Không tạo quyền quản trị |
| 2026-12-17 | Kiểm tra cờ xác minh | Bật yêu cầu xác minh chỉ trong tiến trình thử với phiên thật chưa xác minh | PASS | `9ef0ba5`, GET 401. Chế độ demo trả 200 cho cùng danh tính | Không đổi cấu hình trên Neon. Đường gửi thư khi bắt buộc xác minh kiểm tra bằng Vitest |
| 2026-12-17 | Neon thật qua localhost | Đăng xuất, đăng ký trùng, sai mật khẩu, đăng nhập lại | PASS | `9ef0ba5`, DELETE 200, cookie cũ 401, Neon từ chối trùng 422, API trả 400. Sai mật khẩu 401, đúng 200 | Hồ sơ giữ nguyên ID, lần đăng xuất cuối trả 200 |
| 2026-12-17 | Triển khai PR #1 | Kiểm tra GitHub và Netlify | PASS | `9ef0ba5`, [Deploy 6b239e6a606202f9c533ee96](https://app.netlify.com/projects/btec-ic-club/deploys/6b239e6a606202f9c533ee96) SUCCESS | PR OPEN, main ở `4686437` |
| 2026-12-17 | HTTP Preview | Trang chính, health, API lạ, Guest, tệp nhạy cảm | PASS | `9ef0ba5`, / 200, health 200 và 405, API lạ 404, GET /api/me 401. API JSON có đủ header bảo vệ | server.js, catalog.js, .env chỉ trả trang HTML của ứng dụng |
| 2026-12-17 | Định tuyến Preview | GET và POST JSON rỗng tới /api/auth, thử đường dẫn Function mặc định | PASS | `9ef0ba5`, GET 405, POST 400, POST /.netlify/functions/auth 404 | Quy tắc /api/* không tạo đường đăng ký thay thế |
| 2026-12-17 | Giới hạn tần suất thật | POST {} tuần tự cùng IP và tên miền tới /api/auth, dừng ngay khi gặp 429 | PASS | `9ef0ba5`, 11 lần 400 rồi 429 trong 9,766 giây. Mã yêu cầu Netlify `01MA1J77FZ6TRX3YYX3825YBMN` | Dữ liệu sai bị chặn trước Neon. [Netlify đếm bất đồng bộ](https://docs.netlify.com/manage/security/secure-access-to-sites/rate-limiting/#enforcement-timing), có thể trễ đến 10 giây |
| 2026-12-17 | Chrome trên Preview | Đăng ký tài khoản A không cần SMTP riêng, quay về đích theo dõi | PASS | `9ef0ba5`, POST 200, giữ query và hash. Cookie HttpOnly, Secure, SameSite=Lax, Path=/ | Đúng tên, email, Khách hàng và danh sách yêu cầu trống. 3 GET trả cùng ID chưa xác minh |
| 2026-12-17 | Chrome trên Preview | Tài khoản ở 320, 390, 768 và 1366 px | PASS | `9ef0ba5`, cả 4 kích thước không tràn ngang | Trang tài khoản thật |
| 2026-12-17 | Chrome trên Preview | Đăng xuất từ tab thứ hai, kiểm tra cookie và dữ liệu tab cũ | PASS | `9ef0ba5`, DELETE 200, cookie bị xóa, thử lại cookie cũ 401 | Không còn dữ liệu A trong giao diện hoặc Web Storage |
| 2026-12-17 | Chrome trên Preview | Đăng ký trùng, sai mật khẩu rồi đăng nhập đúng | PASS | `9ef0ba5`, lần lượt 400, 401 và 200. Có hướng dẫn trên form | Tab còn lại nhận phiên mới |
| 2026-12-17 | Chrome trên Preview | Đăng xuất khi tab kia đã rời trang, Quay lại và tải lại | PASS | `9ef0ba5`, quay lại và tải lại đều chỉ có form đăng nhập | Chrome tải lại trang trong lần thử này, pageshow.persisted=false |
| 2026-12-17 | Chrome trên Preview | Đăng ký B sau khi đăng xuất A trong cùng trình duyệt | PASS | `9ef0ba5`, cả hai tab chỉ có B. Neon xác nhận 2 ID riêng, đều Customer chưa xác minh. Đăng xuất xong API 401 | Không có lỗi JavaScript. Kiểm tra giỏ và yêu thích theo kế hoạch Phase 8 |
| 2026-12-17 | TDD RED sau rà soát | `npm run test:e2e -- -g A01 --timeout=8000 --reporter=list` | FAIL | `9ef0ba5`, 3/3 ca mới lỗi, exit 1 | Mất hash trang gốc, phản hồi đến sau khi phiên hết hạn chưa về đăng nhập, tab khác giữ email khi phát hiện thu hồi |
| 2026-12-17 | Kiểu tĩnh sau sửa | `npm run typecheck` | PASS | `4ece532`, exit 0 | Windows cục bộ |
| 2026-12-17 | ESLint sau sửa | `npm run lint` | PASS | `4ece532`, exit 0 | Không có lỗi |
| 2026-12-17 | Bản dựng sau sửa | `npm run build` | PASS | `4ece532`, Vite 8.4.4, 5 tệp, exit 0 | index-CyTxhxsO.js, gzip 72,90 kB |
| 2026-12-17 | Phiên sau sửa | `npm run vitest -- tests/session.test.ts` | PASS | `4ece532`, 41/41, exit 0 lúc 15:39 | Hai cấu hình email, Guest, Customer, cookie và chuyển hướng |
| 2026-12-17 | Hồi quy sau sửa | `npm run vitest` | PASS | `4ece532`, 58/58, 3 tệp, exit 0 | Không bỏ qua ca nào |
| 2026-12-17 | TDD GREEN và hồi quy giao diện | `npm run test:e2e` | PASS | `4ece532`, Chrome 12/12, 11,9 giây, exit 0 | Giữ hash trang gốc, xử lý phản hồi hết hạn, tab khác ẩn dữ liệu trước khi GET trả kết quả |
| 2026-12-17 | Hồi quy trên Preview | Kiểm tra PR và các đường dẫn thật sau khi sửa | PASS | `4ece532`, [Deploy 6b239fe5e4d29eb41394930d](https://app.netlify.com/projects/btec-ic-club/deploys/6b239fe5e4d29eb41394930d) SUCCESS, đúng JS. Guest 401, GET /api/auth 405, POST rỗng 400, đường dẫn Function mặc định 404 | Không lộ tệp cục bộ hay biến môi trường |
| 2026-12-17 | Quay lại từ bfcache thật | Chrome cho phép bfcache, đăng ký C, rời trang, thu hồi qua DELETE ngoài giao diện rồi history.back() | PASS | `4ece532`, pageshow.persisted=true, số phần tử dd chứa hồ sơ ngay tại pageshow là 0, sau đó hiện đăng nhập | Cookie cũ trả 401. Không có tên hoặc email trong DOM và Web Storage |
| 2026-12-17 | Đồng bộ phiên bị thu hồi trên Preview | Đăng nhập từ /#muc, mở hai tab, thu hồi ngoài giao diện, kích hoạt kiểm tra bằng sự kiện pageshow tại một tab | PASS | `4ece532`, giữ hash, tab còn lại tự kiểm tra và nhận HTTP 401 thật, cả hai không còn hồ sơ | Đăng nhập lại và đăng xuất qua tab thứ hai thành công. Không lỗi JavaScript |
| 2026-12-17 | TDD RED khi tải lại toàn trang | `npm run test:e2e -- -g "A01 thu" --timeout=8000 --reporter=list` | FAIL | `4ece532`, 1/2 đạt, exit 1 | pageshow đạt nhưng khi tải lại, tab A mất cờ từng có phiên nên tab B vẫn hiển thị email |
| 2026-12-17 | TDD GREEN khi tải lại toàn trang | `npm run test:e2e` | PASS | Sau sửa trên nền `4ece532`, 13/13, 12,5 giây | Cả pageshow và reload đều ẩn hồ sơ B trong khi chờ. Mỗi tab kiểm tra đúng một lần |
| 2026-12-17 | Hồi quy trước khi sửa tiêu điểm | `npm run test:e2e` | FAIL | Lần chạy lại trên nền `4ece532` đạt 12/13, exit 1 lúc 15:42 | Ô mật khẩu trống khi nhập nhanh nên báo độ dài thay vì nhập lại không khớp |
| 2026-12-17 | TDD RED cho tiêu điểm | Playwright lọc giành lại | FAIL | Trước sửa, 0/1. Sau khi chọn ô mật khẩu, tiêu điểm bị trả về ô họ tên ở khung hình kế tiếp | Tái hiện được thao tác nhập nhanh |
| 2026-12-17 | TDD GREEN cho tiêu điểm | Playwright lặp 5 lần từng ca đổi form và đăng ký kiểm lỗi với 1 worker | PASS | 10/10 trong 11,2 giây, exit 0 | Chuyển tiêu điểm ngay khi đổi form, không đặt lại ở khung hình tiếp theo |
| 2026-12-17 | Kiểu tĩnh bản nghiệm thu | `npm run typecheck` | PASS | `f9ec572`, tsc --noEmit, exit 0 | Windows cục bộ |
| 2026-12-17 | ESLint bản nghiệm thu | `npm run lint` | PASS | `f9ec572`, exit 0 | Không còn lỗi |
| 2026-12-17 | Bản dựng nghiệm thu | `npm run build` | PASS | `f9ec572`, Vite 8.4.4, 5 tệp, exit 0 | index-BXO02Z1i.js, gzip 72,88 kB |
| 2026-12-17 | Kiểm tra bí mật | So khớp chuỗi kết nối và URL Auth thật trong dist và toàn bộ diff kể từ 34fd8f8 | PASS | `f9ec572`, checkedDiff true, 5 tệp, leaked false | Không xuất giá trị thật |
| 2026-12-17 | Phiên bản nghiệm thu | `npm run vitest -- tests/session.test.ts` | PASS | `f9ec572`, 41/41, exit 0 lúc 15:43 | 17 ca đích nội bộ và 24 ca API |
| 2026-12-17 | Vitest bản nghiệm thu | `npm run vitest` | PASS | `f9ec572`, 58/58, 3 tệp, exit 0 lúc 15:43 | Gồm hồi quy Phase 1–2 |
| 2026-12-17 | Playwright bản nghiệm thu | `npm run test:e2e` | PASS | `f9ec572`, Chrome 14/14 trong 12,7 giây, exit 0 | Bao gồm đổi form, thu hồi phiên khi pageshow và tải lại, mỗi tab chỉ kiểm tra một lần |
| 2026-12-17 | Netlify Preview bản nghiệm thu | Đối chiếu HEAD, trạng thái PR và tệp JS do Netlify phục vụ | PASS | `f9ec572`, [Deploy 6b23a0efb556b2efc5e9fa76](https://app.netlify.com/projects/btec-ic-club/deploys/6b23a0efb556b2efc5e9fa76) SUCCESS, đúng index-BXO02Z1i.js | PR #1 OPEN, main vẫn ở `4686437` |
| 2026-12-17 | HTTP bản nghiệm thu | GET /, GET và POST health, GET API lạ, GET /api/me | PASS | `f9ec572`, lần lượt 200, 200, 405, 404, 401. Phản hồi API JSON có nosniff, no-store và same-origin | Tệp demo và .env chỉ trả cùng HTML SPA |
| 2026-12-17 | Chrome và Neon thật | Đăng ký D trên Preview không yêu cầu nhận thư, đăng nhập lại và kiểm tra chuyển hướng | PASS | `f9ec572`, đăng ký 200, trùng 400, sai mật khẩu 401, đăng nhập đúng 200. Cookie HttpOnly, Secure, SameSite=Lax và Path=/ | Đúng tên, email, Khách hàng và danh sách yêu cầu trống. Giữ query, hash theo dõi và hash trang gốc |
| 2026-12-17 | Bộ nhớ lịch sử trình duyệt | Rời trang tài khoản, thu hồi phiên qua API, quay lại bằng lịch sử Chrome | PASS | `f9ec572`, pageshow.persisted=true, 0 trường hồ sơ ở thời điểm khôi phục, hiện đăng nhập. Cookie trước thu hồi trả 401 | Không có dữ liệu riêng trong DOM hoặc Web Storage |
| 2026-12-17 | Thu hồi khi tải lại toàn trang | Hai tab đang hiển thị hồ sơ. Thu hồi phiên thật ngoài giao diện, chỉ tải lại tab đầu | PASS | `f9ec572`, DELETE 200, tab thứ hai tự GET /api/me và nhận 401. Không còn dữ liệu ở cả hai tab | Đăng nhập lại 200 rồi đăng xuất từ tab thứ hai 200, xóa cookie. Guest 401, không lỗi JavaScript |
| 2026-12-17 | Rate limit trên bản nghiệm thu | Sau hành trình Chrome, kiểm tra GET và POST /api/auth, đường dẫn mặc định, sau đó gửi JSON rỗng tới /api/auth và dừng ở 429 | PASS | `f9ec572`, GET 405, POST rỗng 400, POST /.netlify/functions/auth 404. Loạt tiếp theo có 7 lần 400 rồi 429 trong 5,239 giây, mã Netlify `01MA1JW5WP5VNA7K8EK69Q5F8K` | Đã có lượt gọi trong cửa sổ 60 giây. Không đặt cookie ở 429, không dùng thông tin đăng nhập cho loạt thử giới hạn |
| 2026-12-17 | Đối chiếu Neon Preview cuối đợt | SELECT đối chiếu public.users với neon_auth.user và đếm phiên thử còn hạn | PASS | `f9ec572`, 5 hồ sơ thử, 5 ID khác nhau, cả 5 là Customer, email chữ thường và chưa xác minh. Không còn phiên thử hoạt động | Giữ lại dữ liệu thử riêng trên preview. Mật khẩu ngẫu nhiên chỉ dùng trong tiến trình thử, không lưu vào Git |
| 2026-12-17 | TDD RED đổi mật khẩu 8–128 | `npm run vitest -- tests/session.test.ts` sau khi đổi ca thử sang 7/8 ký tự | FAIL (kỳ vọng) | Trên nền `d5d531f`, 39 đạt, 2 lỗi (`register`/`login` với mật khẩu 8 ký tự), exit 1 lúc 17:00 | Xác nhận API cũ vẫn chặn mật khẩu 8 ký tự trước khi cập nhật |
| 2026-12-17 | TDD GREEN & hồi quy mật khẩu 8–128 | `npm run typecheck`, `lint`, `build`, `vitest`, `test:e2e` | PASS | Trên nền `d5d531f` → cập nhật `auth.ts`, `Login.tsx`, `session.test.ts`, `session.spec.ts`: `typecheck`/`lint`/`build` (`index-DJ8cBHjs.js`, 74,66 kB gzip) exit 0; `vitest` 95/95 (4 tệp); `test:e2e` 31/31 (19,4 giây) | Chặn 7 ký tự, chấp nhận 8–128 ký tự cả giao diện lẫn API; giữ nguyên 128 ký tự tối đa |

#### 6) Điều kiện qua Phase (Stop Gate)

100% hạng mục kiểm thử bắt buộc phải PASS. Cập nhật kết quả thật và bằng chứng vào bảng trên. Nếu còn lỗi hoặc thiếu bằng chứng, dừng, khắc phục và kiểm tra lại. **Dừng lại, báo cáo và chờ chủ dự án duyệt mới được sang Phase 4.**

**Kết quả ngày 2026-12-17** — Các ca bắt buộc A01–A05 (phần P0) đạt sau sửa, bản mã nguồn cuối là `f9ec572`. Các dòng FAIL được giữ lại để đối chiếu. Chủ dự án đã bật đăng ký và đăng nhập bằng email trên Neon `preview`, cho phép localhost và đúng tên miền Deploy Preview, tắt xác minh lúc đăng ký. Đã kiểm tra cả hai chế độ ở API và từ chối phiên thật chưa xác minh khi bật yêu cầu phía máy chủ cục bộ. Không bật gửi thư thật, không thay đổi Production hoặc Realtime. Phần giỏ hàng, giá và quyền truy cập phiếu tại mục 6.2 vẫn theo các mốc nghiệm thu riêng. **Chủ dự án đã đối chiếu độc lập và duyệt Phase 3 ngày 2026-12-17.**

<a id="phase-4"></a>

### Phase 4 — Admin đầu tiên, phân quyền và danh sách khách

> Chủ dự án duyệt thay đổi ngày 2026-12-18. Các kết quả dưới đây mô tả bản đã kiểm tra. Ba ca Preview chưa chạy được nghiệm thu tại 4B.5. Mọi thay đổi vai trò sẽ làm mất hiệu lực phiên cũ, gồm cả khi tạo Admin lần đầu.

#### 1) Mục tiêu & mã yêu cầu liên kết

**Liên kết** — A03, G05 · Mục 4, 5.a, 6.3.

Thiết lập quyền máy chủ dùng chung và kiểm tra bốn vai trò. Giao diện cấp quyền G10 thuộc P1.

#### 2) Phạm vi file/module dự kiến tạo hoặc sửa

- Tạo `scripts/initial-admin.ts`, `server/auth/permissions.ts`, `server/auth/roles.ts`, `netlify/functions/admin-customers.ts` và `web/src/admin/Customers.tsx`.
- Cập nhật `.env.example`, `web/src/pages/Account.tsx` và `netlify.toml`. Đối chiếu vai trò ở `database.js`, không dùng luồng tạo mã trong `server.js`.
- Kiểm thử tự động tại `tests/roles.test.ts`.

#### 3) Các bước triển khai cụ thể

- [x] Viết ma trận kiểm tra quyền theo mục 4. Mặc định từ chối. API đọc quyền hiện hành theo ID đã xác thực cho từng lần gọi.
- [ ] Chuẩn bị tài khoản do chủ dự án kiểm soát, bắt buộc xác minh email và đối chiếu ID độc lập. Chạy bước khởi tạo một lần trên máy chủ với `INITIAL_ADMIN_EMAIL` đúng môi trường. Không có màn hình tự nhận quyền, không in `setupCode`.
- [ ] Chỉ gán khi duy nhất một danh tính tin cậy khớp và chưa có Admin. Khóa thao tác đồng thời, kiểm tra chạy lại không đổi quyền và gỡ biến sau khi hoàn thành.
- [ ] Cho phép duy nhất Admin chính cấp hoặc thu hồi quyền Phó Admin qua thao tác máy chủ có xác thực ở P0, không cho tự nâng quyền. Dùng ba tài khoản thử A, B và C theo bảng môi trường.
- [x] Bổ sung trang danh sách khách phân trang, chỉ trả tên, email và ngày đăng ký cho Admin chính. Áp dụng giới hạn quyền cho dữ liệu và chỉ số đếm.

**Triển khai P0** — Trang `/admin/khach-hang` đọc 10 khách mỗi trang. API chỉ trả dữ liệu sau khi xác thực phiên và kiểm tra quyền hiện hành. Chu kỳ 60 giây dùng ETag để tránh gửi lại trang không đổi. Nút Làm mới tải lại ngay. Khi tab ẩn, hết phiên hoặc mất quyền, giao diện hủy yêu cầu và xóa dữ liệu. Khi mất mạng, bảng bị ẩn, chỉ hiện lại sau khi máy chủ xác nhận. Không dùng Realtime hoặc thêm bảng.

**Thao tác giới hạn phía máy chủ** — Trước khi khởi tạo, chủ dự án đối chiếu UUID ở Neon Auth với UUID liên kết hồ sơ đúng nhánh. Chỉ truyền thông tin đã xác nhận cho tiến trình khởi tạo, gỡ ngay sau khi chạy. Script kiểm tra môi trường, mã nhánh, khóa giao dịch, email và ID duy nhất ở cả hai nguồn. Không tạo API khởi tạo. Với phiên Admin chính, POST `/api/admin-roles` chỉ nhận hành động cấp hoặc thu hồi, ID hồ sơ và mốc cập nhật đã đối chiếu trên máy chủ. Phiên bản cũ trả 409. Không có giao diện G10 trong P0.

#### 4) Tiêu chí & kịch bản kiểm thử bắt buộc để qua Phase (Phase Exit Gate)

- **Tự động** — Chạy `npm run typecheck`, `npm run lint`, `npm run build` và `npm run vitest -- tests/roles.test.ts`. Tất cả phải kết thúc thành công, không bỏ qua ca bắt buộc.
- **Vitest và API** — Thử thiếu email, sai ID, chưa xác nhận chủ sở hữu, chạy hai lần và chạy đồng thời. Mỗi môi trường có đúng một Admin khởi tạo. Guest nhận 401, Customer và Phó Admin nhận 403 ở API danh sách khách. Chỉ Admin chính có quyền quản lý Phó Admin.
- **Admin chính** đăng nhập bằng mật khẩu, xem danh sách khách, cấp và thu hồi Phó Admin thử. Phiên cũ bị từ chối ở lần gọi kế tiếp, chỉ phiên mới với phương thức phù hợp mới nhận quyền hiện hành.
- **Phó Admin** không thấy danh sách hoặc số lượng khách và không thể cấp quyền. **Customer** không vào được trang quản trị. **Guest** phải đăng nhập.

#### 5) Bảng ghi nhận kết quả test

| Ngày chạy | Hạng mục test | Lệnh / Kịch bản | Kết quả (PASS/FAIL) | Bằng chứng (log/commit) | Ghi chú |
|---|---|---|---|---|---|
| 2026-12-17 | Nền tảng | Kiểm tra Git, PR và truy vấn chỉ đọc trước triển khai | PASS | `27b6e12`, develop đồng bộ, main `4686437`, PR #1 OPEN. Neon Preview có 8 bảng nghiệp vụ, 5 Customer và 0 Admin | Giữ nguyên dữ liệu Phase 3. Đã cập nhật duyệt Phase 3 trong `4e43197` |
| 2026-12-17 | TDD RED ban đầu | `npm run vitest -- tests/roles.test.ts` | FAIL | Nền `4e43197`, chưa nạp được admin-customers, 0 ca chạy | Bộ thử được viết trước phần triển khai |
| 2026-12-17 | TDD RED với hàm rỗng | `npm run vitest -- tests/roles.test.ts` | FAIL | 29 lỗi, 2 đạt trong 31 ca, exit 1 lúc 16:15 | Chưa có quyền và API thực |
| 2026-12-17 | TDD RED giao diện | Playwright customers.spec.ts, timeout 8 giây | FAIL | 10/10 ca lỗi lúc 16:15–16:16, chưa có đích, thông báo chặn hoặc bảng | Sau triển khai đầu đạt 10/10 trong 7,3 giây |
| 2026-12-17 | TDD RED đổi quyền | Vitest lọc Origin và cấp quyền đồng thời | FAIL | 2/2 lỗi, nhận 501 khi chỉ có hàm rỗng | Sau sửa kiểm tra nguồn, dung lượng, khóa và tự đổi quyền đạt 3/3 |
| 2026-12-17 | TDD GREEN bước đầu | Vitest cho khởi tạo và ma trận, sau đó toàn bộ tệp roles | PASS | 15/15 ca khởi tạo và ma trận, 33/33 ca roles lúc 16:18 | PostgreSQL trong bộ nhớ PGlite |
| 2026-12-17 | TDD RED phiên đang hoạt động | Vitest lọc đăng nhập chồng | FAIL | 0/1, gọi tiếp nhà cung cấp và nhận 503 thay vì 403 | Chỉ Guest được vào luồng đăng ký và đăng nhập |
| 2026-12-17 | TDD GREEN API | `npm run vitest -- tests/roles.test.ts tests/session.test.ts` | PASS | 75/75 lúc 16:19 | Không gọi đăng ký hay đăng nhập khi đang có phiên |
| 2026-12-17 | TDD RED bổ sung giao diện | Playwright lọc ngày đăng ký và chu kỳ làm mới | FAIL | Hai ca lỗi, ngày sai làm hỏng bảng và sự kiện online lặp gây 5 lượt đọc thay vì 4 | Đã kiểm tra dữ liệu trước khi hiển thị và tránh đăng ký lặp |
| 2026-12-17 | Hồi quy bước đầu | `npm run test:e2e` | PASS | 25/25, gồm 11 ca danh sách khách, 14 ca phiên lúc 16:20 | Dữ liệu giao diện mô phỏng trên Chrome |
| 2026-12-17 | Hồi quy bước đầu | Typecheck, lint, build, Vitest nhóm quyền và toàn bộ | PASS | 16:20, cả 5 lệnh exit 0, 34/34 ca quyền, 92/92 toàn bộ | Bản trước khi bổ sung kiểm tra sau rà soát |
| 2026-12-17 | TDD RED khi mở lại tab | Playwright ẩn tab, mất mạng, hiện tab, có mạng | FAIL | 16:22, không tự kiểm tra phiên và tải lại danh sách | Sau sửa kiểm tra đúng một lần |
| 2026-12-17 | TDD RED thay đổi số khách | Playwright mô phỏng 11 khách giảm còn 10 | FAIL | 16:22, đang ở trang 2 hiện 2 / 1 | Sau sửa tự tải trang hợp lệ cuối cùng |
| 2026-12-17 | TDD RED API sau rà soát | Vitest lọc phát lại, tạo hồ sơ muộn, trả 304 | FAIL | 3 lỗi lúc 16:23, yêu cầu có phiên bản trả 400, ngày đăng ký sai và chưa trả ETag | Đã bổ sung kiểm tra dữ liệu nguồn, phiên bản và mốc theo trang |
| 2026-12-17 | TDD RED phát lại lệnh | Vitest cấp, thu hồi rồi gửi lại lệnh cấp cũ | FAIL | Sau khi nhận trường phiên bản, trả 200 thay vì 409 | Kiểm tra thời điểm cập nhật dưới khóa hàng, không để lệnh cũ cấp lại quyền |
| 2026-12-17 | TDD GREEN API sau rà soát | `npm run vitest -- tests/roles.test.ts tests/session.test.ts` | PASS | 78/78 lúc 16:23 | Phiên bản cũ bị chặn, đối chiếu ngày tạo danh tính và quyền trước khi trả 304 |
| 2026-12-17 | TDD RED kiểm tra thay đổi | Playwright kiểm tra ETag và mất quyền | FAIL | Hai ca thiếu If-None-Match lúc 16:23 | Đã giữ mốc trong bộ nhớ theo trang, kết quả không đổi dùng 304 |
| 2026-12-17 | TDD GREEN giao diện | Playwright customers.spec.ts | PASS | 15/15 lúc 16:24, gồm hai ca 304 rồi bị từ chối 401 hoặc 403 | Không cho phép dùng mốc bỏ qua đăng nhập |
| 2026-12-17 | TDD RED lỗi mạng giữa lúc kiểm tra | Playwright ngắt mạng trong lúc chờ GET /api/me | FAIL | 0/1, không tự tải khi có lại mạng | Sửa để chờ sự kiện online đúng một lần, chạy lại 1/1 |
| 2026-12-17 | Bộ thử trước push | Typecheck, lint, build, Vitest và Playwright | PASS | `8246bfb`, 37/37 ca quyền, 95/95 Vitest, 30/30 Playwright, exit 0 lúc 16:28 | Kiểm tra bí mật trong diff và dist đạt |
| 2026-12-17 | HTTP Preview lần đầu | GET đường dẫn Function mặc định cho danh sách | FAIL | `8246bfb`, dự kiến 404 nhưng nhận 200 | Đối chiếu lại bên dưới để xác định loại phản hồi |
| 2026-12-17 | Phân biệt HTML và API | So sánh toàn văn phản hồi GET với trang chủ | PASS | `8246bfb`, 3 đường dẫn mặc định cho danh sách, đổi quyền và khởi tạo đều chỉ trả HTML giống hệt trang chủ | Điều chỉnh phép kiểm tra theo fallback SPA. Không có API tự nhận Admin |
| 2026-12-17 | TDD RED giữ mốc ngoại tuyến | Playwright lọc mốc cũ | FAIL | `8246bfb`, 0/1, thiếu If-None-Match sau khi kết nối lại | Ẩn bảng, giữ mốc và dữ liệu trong bộ nhớ phiên đến khi API kiểm tra quyền lại. Sau sửa 1/1 |
| 2026-12-17 | Kiểu tĩnh | `npm run typecheck` | PASS | `49cabf9`, exit 0 | Windows cục bộ |
| 2026-12-17 | ESLint | `npm run lint` | PASS | `49cabf9`, exit 0 | Không còn lỗi |
| 2026-12-17 | Bản dựng | `npm run build` | PASS | `49cabf9`, Vite 8.4.4, index-CUN_KVPF.js, gzip 74,66 kB, exit 0 | 5 tệp |
| 2026-12-17 | Phân quyền | `npm run vitest -- tests/roles.test.ts` | PASS | `49cabf9`, 37/37, exit 0 lúc 16:31 | PGlite và HTTP Neon Auth mô phỏng |
| 2026-12-17 | Khởi tạo một lần | Thiếu email hoặc bằng chứng, sai ID, khác nhánh, trùng, chạy lặp, hai lời gọi cùng lúc | PASS | `49cabf9`, giả lập trong bộ nhớ. Chỉ một Admin khi có bằng chứng hợp lệ. Xóa biến tạm | Một PGlite tuần tự hóa giao dịch. Chưa chứng minh đồng thời giữa hai kết nối Neon |
| 2026-12-17 | Quyền và phiên | Kiểm tra ma trận 4 vai trò, cấp và thu hồi bằng cùng cookie | PASS | `49cabf9`, 401 Guest, 403 Customer và Phó Admin. Admin xem đúng 3 trường, cấp và thu hồi, quyền mới có hiệu lực ở lần gọi kế tiếp | Chặn tự đổi, hạ Admin, sai nguồn và ghi đè khi đã đổi phiên bản |
| 2026-12-17 | Hồi quy | `npm run vitest` | PASS | `49cabf9`, 95/95, 4 tệp, exit 0 | Bao gồm 58 ca của Phase 1–3 |
| 2026-12-17 | Trình duyệt | `npm run test:e2e` | PASS | `49cabf9`, 31/31 trong 13,2 giây, exit 0 | 17 ca giao diện khách hàng mô phỏng và 14 ca hồi quy phiên |
| 2026-12-17 | Hiển thị | Kiểm tra 320, 390, 768, 1366 px | PASS | Playwright không tràn ngang, kiểm tra trực quan ở 320 và 1366 px bằng dữ liệu giả | Dạng danh sách trên màn hình nhỏ, bảng 3 cột trên máy tính |
| 2026-12-17 | Kiểm tra bí mật | Kiểm tra Git, diff từ 27b6e12 và 5 tệp dist | PASS | `49cabf9`, không phát hiện giá trị bí mật, tệp môi trường thật không được Git theo dõi | Không ghi giá trị vào log |
| 2026-12-17 | Deploy Preview | GitHub PR #1 và Netlify | PASS | `49cabf9`, [Deploy 6b23abffa328ed37cc2c7878](https://app.netlify.com/projects/btec-ic-club/deploys/6b23abffa328ed37cc2c7878) SUCCESS | PR OPEN, main vẫn ở 4686437 |
| 2026-12-17 | Đường dẫn Preview | GET trang quản trị, GET health, POST đường dẫn khởi tạo và kiểm tra phương thức | PASS | `49cabf9`, HTML quản trị 200 no-store và noindex, health 200, POST khởi tạo 404. Phương thức sai 405 | Không có dữ liệu riêng trong HTML |
| 2026-12-17 | Guest thật | GET /api/admin-customers và POST /api/admin-roles | PASS | `49cabf9`, cả hai 401, chỉ trường lỗi, đủ no-store, nosniff và same-origin | URL quản trị về đăng nhập, giữ query và hash |
| 2026-12-17 | Customer thật | Đăng ký riêng A và B bằng Chrome trên Preview, truy cập thẳng và thử cả hai API | PASS | `49cabf9`, cả hai tài khoản đều nhận 403, không lộ tổng, không có nút, không gọi dữ liệu từ trang bị chặn | Thử lại đăng nhập khi đang có phiên cũng nhận 403. Đăng xuất cả hai trả 200 |
| 2026-12-17 | Đối chiếu Neon Preview | SELECT kiểm tra ngày đăng ký, vai trò và số bảng | PASS | 7 Customer gồm 5 hồ sơ cũ và 2 hồ sơ thử mới, 0 Admin, 8 bảng nghiệp vụ | Ngày đăng ký theo giờ Việt Nam trùng ngày tạo danh tính cho cả hai tài khoản mới. Không xóa dữ liệu cũ |
| 2026-12-17 | Đối chiếu nhánh trước khi khởi tạo | `BEGIN READ ONLY`, `current_setting('neon.branch_id', true)`, `ROLLBACK` | PASS | `79c6df8`, cả kết nối trực tiếp và qua pool đều ở chế độ chỉ đọc, trả cùng mã đúng dạng `br-…`. Điểm kết nối Auth tương ứng | 8 bảng nghiệp vụ, 0 Admin, 0 Phó Admin. Không ghi mã nhánh hay thông tin đối chiếu |
| 2026-12-17 | Kiểm tra tài khoản trước khi cấp quyền | Đếm hồ sơ và đối chiếu danh tính Neon Auth bằng truy vấn chỉ đọc | FAIL | Lần kiểm tra đầu chỉ có 7 hồ sơ thử cũ, gồm 5 ở Phase 3 và 2 ở Phase 4. Chưa thấy hồ sơ mới để đối chiếu | Chủ dự án đã xác nhận quyền sở hữu. Tạm dừng khởi tạo, không dùng thứ tự tạo hoặc email để suy đoán danh tính |
| 2026-12-17 | Hồi quy kiểu tĩnh | `npm run typecheck` | PASS | `79c6df8`, exit 0 | Giữ quyết định mật khẩu 8–128 ký tự |
| 2026-12-17 | Hồi quy ESLint | `npm run lint` | PASS | `79c6df8`, exit 0 | Windows cục bộ |
| 2026-12-17 | Hồi quy bản dựng | `npm run build` | PASS | `79c6df8`, Vite 673 ms, exit 0 | 5 tệp trong dist |
| 2026-12-17 | Hồi quy phân quyền | `npm run vitest -- tests/roles.test.ts` | PASS | `79c6df8`, 37/37, exit 0 | PGlite cục bộ |
| 2026-12-17 | Hồi quy toàn bộ | `npm run vitest` | PASS | `79c6df8`, 95/95 trong 4 tệp, exit 0 | Không bỏ qua ca nào |
| 2026-12-17 | Hồi quy trình duyệt | `npm run test:e2e` | PASS | `79c6df8`, 31/31 trong 14,3 giây, exit 0 | Chrome cục bộ, dữ liệu mô phỏng |
| 2026-12-17 | Rà soát bí mật | Đối chiếu giá trị cấu hình và mẫu bí mật trong Git và dist | PASS | `79c6df8`, 65 tệp văn bản, lịch sử thay đổi từ `27b6e12` và 5 tệp bản dựng đều không có kết quả khớp | Tệp môi trường thật được bỏ qua |
| 2026-12-17 | Kiểm tra Preview sau đổi mật khẩu tối thiểu | PR #1 và 8 yêu cầu HTTP không có phiên | PASS | `79c6df8`, Netlify SUCCESS. Trang chủ và đường dẫn quản trị 200, health GET 200 và POST 405. Hai API quản trị 401 chỉ trả lỗi, đủ 3 header bảo vệ. API không tồn tại và POST khởi tạo đều 404 | PR OPEN, main `4686437` |
| 2026-12-18 | Hồi quy quyền theo đặc tả 1.1 | c75e36d, roles.test.ts và API Guest Preview | PASS | 52/52 cục bộ. Preview trả 401 cho danh sách và thay đổi quyền, không có dữ liệu khách, URL bảo vệ giữ cả query và hash | Xem bằng chứng và các lần FAIL tại 4B.5 |
| 2026-12-18 | Khởi tạo và vai trò thật | Kiểm tra điều kiện chỉ đọc trên hai kết nối | Chưa chạy | 7 hồ sơ, 0 đã xác minh, 0 quản trị. Chủ dự án tự cấu hình và thử tài khoản sau | Không chạy script, các ca thật dưới đây vẫn mở |
| 2026-12-18 | Vai trò thật · Đối chiếu A và B | Chủ dự án đối chiếu độc lập trên máy, xác nhận hai danh tính. Kiểm tra hai kết nối trên nhánh Preview | PASS | Hai UUID phân biệt, email và UUID duy nhất khớp với Neon Auth và hồ sơ đã xác minh. A có Google, B chưa liên kết Google, cả hai chưa có mật khẩu. Ban đầu 0 quản trị | Không lưu giá trị nhận diện trong biên bản |
| 2026-12-18 | Vai trò thật · Khởi tạo A | Gọi `initializeAdmin` trong `scripts/initial-admin.ts` đồng thời trên hai kết nối thật, kiểm tra DB rồi gọi lại | PASS | 1 lần tạo thành công, 1 lần bị từ chối. Đúng 1 ADMIN. Phiên bản xác thực của A tăng 1. Chạy lại bị từ chối và giữ nguyên phiên bản | Có 1 phiên nhà cung cấp còn hạn của A trước khi đặt mật khẩu. B chưa có phiên còn hạn |
| 2026-12-18 | Vai trò thật · Đăng nhập A | Mở tab Ban Chủ nhiệm và mục đặt mật khẩu bằng OTP trên PR #1 | FAIL | Bộ kiểm tra Chrome hết thời gian chờ 15 phút tại bước đăng nhập A. Chưa ghi nhận yêu cầu gửi OTP, chưa có mật khẩu cho A. Kiểm tra lại có đúng 1 ADMIN và 0 SUB_ADMIN | Hết thời gian chờ tương tác. Chưa đủ bằng chứng kết luận lỗi gửi OTP hoặc lỗi đăng nhập. Đã đóng trình duyệt và kết thúc tiến trình, không lưu thông tin đối chiếu |
| 2026-12-19 | Vai trò thật · Admin A · Danh sách | Đăng nhập Ban Chủ nhiệm trên Preview bằng mật khẩu rồi xem danh sách qua giao diện và API | PASS | Nút quản trị hiển thị. HTTP 200 với đủ no-store, nosniff và same-origin. Trang 1 và 2 với cỡ trang 1 khác nhau. Đúng ba trường tên, email và thời điểm tạo. If-None-Match trả 304 | Bảng thật có ba cột, số hàng khớp tổng. Không ghi dữ liệu khách |
| 2026-12-19 | Vai trò thật · Khách hàng B | Phiên B trước cấp quyền, thử ETag của Admin, API đổi quyền và URL trực tiếp | PASS | Hai API đều 403, không lộ tổng hoặc dữ liệu. Không có nút hay bảng. URL trả về Tài khoản và báo từ chối | Kiểm thử trước khi thay đổi vai trò |
| 2026-12-19 | Vai trò thật · A cấp Phó Admin B | POST quản lý quyền từ phiên Admin chính, đối chiếu B và mốc cập nhật khớp trước thao tác | PASS | 200, B chuyển sang SUB_ADMIN, phiên bản tăng 1. Phiên OTP cũ bị 401 cả GET phiên và danh sách. Tải lại tới đăng nhập và xóa hồ sơ cũ | Một phiên ở Neon còn hạn trước khi đặt mật khẩu, quyền cũ đã mất hiệu lực ở ứng dụng |
| 2026-12-19 | Vai trò thật · Phó Admin B · Phân quyền | Thử xem danh sách khách với ETag đã có, thử đổi quyền và vào trực tiếp URL quản trị | PASS | Cả hai API 403. Không lộ tổng số hoặc khách. Không có nút hay bảng. Đi thẳng URL trở về Tài khoản và báo từ chối | Kiểm tra trên phiên đúng SUB_ADMIN sau đặt mật khẩu |
| 2026-12-19 | Vai trò thật · Thu hồi và cấp lại B | A dùng API trên cùng phiên quản trị. Kiểm tra quyền, mốc cập nhật và phiên cũ giữa các lượt và ngay sau cấp lại | PASS | Thu hồi trả 200, B là CUSTOMER. Cấp lại trả 200, B trở về SUB_ADMIN. Phiên bản tăng 1 ở từng lần, phiên cũ trả 401 cho phiên và danh sách ở cả hai trạng thái | Mật khẩu đặt trước lần cấp cuối không còn đáp ứng mốc cấp quyền. Không thao tác trên tài khoản khác |
| 2026-12-19 | Vai trò thật · Guest · Hồi quy | GET phiên và danh sách, POST quản lý quyền khi chưa đăng nhập | PASS | Ba API đều 401, có no-store, không trả dữ liệu hay tổng số. GET health 200 | Cùng Preview với kiểm tra CUSTOMER, ADMIN và SUB_ADMIN |
| 2026-12-19 | Vai trò thật · Khách hàng C độc lập | C có Google và đăng nhập OTP, thử API danh sách với ETag, API đổi quyền và đi thẳng URL quản trị | PASS | Vai trò CUSTOMER. Cả hai API 403, không lộ danh sách và tổng. Không có nút hay bảng, về Tài khoản kèm thông báo | A và B đã đăng xuất. Giữ nguyên vai trò C |
|  | Đối chiếu và khởi tạo thật | Đăng nhập tài khoản chủ dự án, xác nhận ID độc lập, hai kết nối và chạy lại | Chưa chạy | Chờ đối chiếu trong phiên cục bộ | Không đưa dữ liệu đối chiếu vào Git |
|  | Admin thật | Đăng nhập, danh sách phân trang, ETag, cấp và thu hồi | Chưa chạy | Cần phiên của Admin đã xác nhận | Không chia sẻ thông tin đăng nhập |
|  | Phó Admin thật | Giữ phiên cũ khi đổi quyền, kiểm tra API và URL, không xem được dữ liệu khách | Chưa chạy | Cần Admin cấp quyền cho tài khoản thử riêng | Chưa đạt Stop Gate |

#### 6) Điều kiện qua Phase (Stop Gate)

**Chủ dự án đã duyệt Phase 4 ngày 2026-12-19.** Đã đối chiếu độc lập việc khởi tạo một Admin, phân quyền, thu hồi phiên, cấp và thu hồi quyền Phó Admin, danh sách khách và bốn vai trò trên Preview. Giữ nguyên các dòng FAIL và các dòng chờ từ lần kiểm tra trước.

<a id="phase-4b"></a>

### Phase 4B — Trang giới thiệu công khai và xác thực hai nhóm tài khoản

**Liên kết** — A01–A03, A05, B01, G05 · Đặc tả v1.2, mục 1.1, 2.2–2.5, 3.a, 3.b, 3.g, 4, 5.a, 6.1–6.4 và 7.

Ngày 2026-12-18, chủ dự án duyệt 12 quyết định thiết kế, bổ sung 6 yêu cầu và cho phép thực hiện trước **4B.1**. Tạm dừng khởi tạo Admin thật. Giữ nguyên lịch sử Phase 1–4 và hoàn tất phần nghiệm thu quyền còn thiếu tại 4B.5. Chỉ sửa mã của từng chặng sau khi được phép. Ghi riêng từng lần chạy và giữ cả các dòng FAIL.

**Điều chỉnh theo chỉ đạo tiếp theo ngày 2026-12-18.** Chủ dự án cho phép làm tới ảnh mockup và tự thực hiện các ca cần tài khoản sau. Tiếp tục 4B.2 và phần máy chủ 4B.3 trong khi giữ mở các ca tương tác 4B.1. Sau khi duyệt mockup mới làm 4B.4 và 4B.5 để hoàn tất Phase 4. Không tự chuyển Phase 5.

**Điều chỉnh theo bản 1.2 ngày 2026-12-18.** Bỏ chọn tư cách, biểu mẫu Thành viên và API cập nhật tương ứng trong P0. Giữ nguyên 8 bảng và migration 0001, không xóa dữ liệu hoặc sửa vai trò. Giữ thiết kế V2, cập nhật các hướng dẫn không còn đúng. Log Post-processing tại `3c328f3` do chủ dự án cung cấp báo quá giới hạn hai quy tắc. Tách gửi mã, gom các thao tác xác thực còn lại và kiểm tra HTTP 429 trên Preview trước khi chủ dự án tạo tài khoản.

**Ghi nhận P2 · A07.** Chỉ xem xét khi đủ tài nguyên miễn phí và được duyệt riêng. Khách hàng chưa đăng ký mở mục **Đăng ký thành viên CLB**, điền chuyên ngành, MSSV và thông tin liên quan rồi gửi đơn để Admin chính hoặc Phó Admin xem và phê duyệt. Chưa tạo bảng, API hay giao diện cho P2. Hồ sơ công bố của CLB ở B04 là phạm vi khác.

| Chặng | Kết quả cần bàn giao | Trạng thái |
|---|---|---|
| 4B.1 | Đặc tả 1.2, kế hoạch, bằng chứng và kiểm tra Neon Preview | Đã kiểm tra tài khoản thật, phần còn lại chuyển Phase 14 |
| 4B.2 | Migration bổ sung trường trên `public.users` | Đã áp dụng Preview và đối chiếu 7/7 hồ sơ |
| 4B.3 | API cùng miền, phiên và phân quyền theo phương thức đăng nhập | Đã kiểm tra quyền và phiên trên Preview. Xem các ca bổ sung tại Phase 14 |
| Trước 4B.4 | Chủ dự án duyệt ảnh mockup máy tính và điện thoại | Đã duyệt mockup V2 ngày 2026-12-18 |
| 4B.4 | Landing Page, đăng nhập, hồ sơ và danh sách khách | Đã triển khai, kiểm thử tự động đạt |
| 4B.5 | Nghiệm thu thật cả Phase 4 và 4B trên PR #1 | Đạt bốn vai trò, G2/O2, G3/O3 và L1. Chủ dự án duyệt có điều kiện và chuyển bốn mục sang Phase 14 |

#### 4B.1 — Tài liệu và kiểm chứng khả năng của Neon Preview

- [x] Cập nhật hai tài liệu, đối chiếu mã trên `develop` và giữ lịch sử kiểm thử kể cả thay đổi cục bộ chưa commit.
- [x] Đọc cấu hình, số lượng và schema trên nhánh thử trong giao dịch chỉ đọc. Đối chiếu [OpenAPI của từng nhánh](https://neon.com/docs/auth/guides/plugins/openapi) và [hướng dẫn OTP](https://neon.com/docs/auth/guides/plugins/email-otp). Phân biệt API được công bố với kết quả giao dịch thực.
- [x] Chủ dự án xác nhận đã bật **Revoke sessions on password reset** trên `preview` và giữ đăng ký qua email. Kiểm tra thu hồi phiên cũ thật vẫn thuộc G2/O2 và G3/O3.
- [x] Kiểm chứng độc lập **hai lần đặt mật khẩu đầu tiên** cho danh tính chỉ dùng Google và danh tính chỉ dùng Email OTP. Chỉ thử liên kết hai phương thức sau khi chứng minh từng trạng thái ban đầu. G2 và O2 đã kiểm tra trên Preview ngày 2026-12-19.
- [ ] Đo giới hạn OTP có sẵn, thời hạn phiên và gia hạn. Xác định được giới hạn nào theo IP, email và mục đích. Chốt cách tách đường gửi OTP ở 4B.3 trước khi cân nhắc lưu trạng thái bổ sung. Không thêm bảng trong phạm vi đã duyệt.

**Cách chủ dự án tự kiểm thử trên Preview**

Dùng các danh tính thử theo bảng môi trường. Trước khi thiết lập mật khẩu, giữ A chỉ dùng Google và B chỉ dùng OTP. Các ca sau kiểm chứng qua BFF, ghi riêng kết quả nhà cung cấp và ứng dụng. Không nhập bí mật vào URL, lệnh, chat hoặc biên bản. Chỉ ghi nhãn ca, ngày, môi trường, HTTP, thời gian và kết quả so khớp.

| Ca | Thao tác trên đúng nhánh thử | Điều kiện đạt |
|---|---|---|
| G1 | A mở tab Khách hàng và chọn Google trên Preview. BFF tạo yêu cầu đăng nhập, chuyển về callback đã định, kiểm tra state và đổi verifier cùng cookie challenge | Xác thực thành công, email đã xác minh, chỉ có Google, chưa có mật khẩu. Giữ phiên cũ để thử G2 |
| G2 | Sau khi chủ dự án đối chiếu A và khởi tạo Admin chính, với A chưa từng dùng OTP đăng nhập, thực hiện quy trình đặt mật khẩu lần đầu bên dưới | Đặt thành công, phiên Google cũ mất hiệu lực, đăng nhập mật khẩu thành công với cùng danh tính |
| O1 | B mở tab Khách hàng, nhập email mới và mã OTP nhận được. BFF gửi mã với mục đích đăng nhập, sau đó xác minh mã | Nhận mã 6 chữ số, giữ cả số 0 đầu. B chưa dùng Google và chưa có mật khẩu. Giữ phiên cũ để thử O2 |
| O2 | Sau khi Admin chính cấp quyền Phó Admin cho B chỉ từng dùng OTP, thực hiện cùng quy trình đặt mật khẩu lần đầu | Đặt thành công, phiên OTP cũ mất hiệu lực, đăng nhập mật khẩu thành công với cùng danh tính |
| G3 và O3 | Sau G2 và O2, giữ phiên vừa đăng nhập bằng mật khẩu. Thử quên mật khẩu riêng cho từng danh tính, dùng OTP mới để đổi sang mật khẩu thử khác rồi đăng nhập lại | Mật khẩu trước đó và phiên cũ hết hiệu lực. Mật khẩu mới vào đúng ID, mã đặt lại chỉ dùng một lần |
| L1 | C đăng nhập lần lượt Google → OTP → Google hoặc OTP → Google → OTP trên cùng địa chỉ. Đăng xuất giữa hai lượt. Không dùng A hoặc B cho ca này | Mỗi email giữ cùng ID Neon Auth. Không hợp nhất nếu ID khác. Kiểm tra duy nhất một hồ sơ ứng dụng ở 4B.3 |
| S1 | Đọc `expiresAt`, thời điểm tạo, thuộc tính thời hạn cookie ở lần đầu và sau mốc gia hạn, kiểm tra lại sau khi đóng và mở trình duyệt | Ghi thời lượng thực và hành vi gia hạn hoặc xoay phiên. Không suy ra 7 hay 30 ngày từ cấu hình mặc định của thư viện |
| R1 | Chỉ với hộp thư thử do mình quản lý, kiểm tra gửi lại có giới hạn, mã cũ, mã sai, mã hết hạn và dùng lại. Dừng khi bị giới hạn, ghi HTTP, thời gian chờ và số thư thực nhận | Phân biệt chặn ở Neon và chặn ở Netlify. Không coi HTTP 200 là bằng chứng có thư. Nếu chưa quan sát được ngưỡng, ghi chưa xác định, không gửi dồn để tìm ngưỡng |
| R2 | Thử liên kết sai đích, state hoặc challenge thiếu, verifier hết hạn và gửi lại callback trong phạm vi môi trường thử | Không tạo phiên BFF trái phép. Kiểm tra hợp đồng OAuth trước, chạy lại qua BFF tại 4B.3 |

**Quy trình chung G2 và O2.** Xác nhận tài khoản chưa có thông tin đăng nhập mật khẩu, kiểm tra phiên ban đầu còn hiệu lực. Gửi `POST /email-otp/request-password-reset` với `email`. Nhận mã cho mục đích `forget-password`. Gửi `POST /email-otp/reset-password` với `email`, `otp` và `password` mới 8–128 ký tự. Không dùng mã đăng nhập thay mã đặt mật khẩu. Kiểm tra `GET /get-session` bằng phiên cũ không còn trả danh tính hợp lệ. Dùng phiên trình duyệt sạch gọi `POST /sign-in/email` với `email`, `password`, xác nhận cùng danh tính đã xác minh và mã cũ không dùng lại được. Đăng xuất các phiên thử. Ghi riêng G2 và O2 dù kết quả giống nhau. Tham khảo [thu hồi phiên khi đặt lại mật khẩu](https://neon.com/docs/auth/guides/password-reset).

**Ghi kết quả.** Tách kết quả kiểm tra nhà cung cấp khỏi kiểm thử giao diện ứng dụng. Dùng tab Khách hàng để tạo cả ba tài khoản. G và O trong biên bản cũ tương ứng với các kịch bản Google của A và OTP của B. Chủ dự án thao tác qua giao diện, BFF gọi các API nhà cung cấp. Nếu chưa có công cụ kiểm thử OAuth an toàn, để ca đó ở trạng thái chưa chạy. Không nhập mã hoặc mật khẩu vào URL, lịch sử lệnh hoặc chat. Chỉ cần báo theo mẫu “G2 · ngày thử · tình trạng đăng nhập mới · phiên cũ còn / hết hiệu lực · mã cũ còn / hết hiệu lực · kết quả”.

**Điểm dừng 4B.1.** Đã báo cáo phần kiểm chứng cơ bản. Theo điều chỉnh ngày 2026-12-18, các ca còn thiếu phải được đối chiếu trước khi nghiệm thu 4B.5. Không xem việc tiếp tục đến mockup là đã đạt kiểm thử thật.

#### 4B.2 — Migration Drizzle

- [x] Viết ca RED trong `tests/database-preview.test.ts` trên PGlite, cả DB rỗng và DB đã có dữ liệu từ `0000`. Giữ nguyên `drizzle/0000_init_core_tables.sql`, tạo `drizzle/0001_*.sql` và metadata, cập nhật `server/db/schema.ts`. Chỉ sửa `public.users`, giữ 8 bảng, giữ `neon_auth` do Neon quản lý.
- [x] Bổ sung `account_type text NOT NULL DEFAULT 'CUSTOMER'` nhận `CUSTOMER` hoặc `MEMBER`, `major text`, `student_id text` và `auth_version integer NOT NULL DEFAULT 0` không âm. CHECK thành viên có đầy đủ ba trường sau khi cắt khoảng trắng, từ chối cả NULL và chuỗi rỗng. Giữ số 0 đầu MSSV, chưa đặt UNIQUE vì đây là thông tin tự khai.
- [x] Kiểm tra giữ nguyên ID, vai trò, liên kết, mốc thời gian và cờ xác minh của 7 hồ sơ cũ. Kiểm tra backup, cách khôi phục, phạm vi migration và xác nhận nhánh trước khi áp dụng Preview. Không sửa dữ liệu cũ để vượt qua xác minh.

#### 4B.3 — API cùng miền và bằng chứng phiên

**TDD.** Viết kiểm thử trước trong `tests/roles.test.ts` (quyền), `tests/oauth.test.ts`, `tests/dev-api.test.ts` và các nhóm OTP, hồ sơ trong `tests/session.test.ts`. Lưu kết quả RED, sau đó triển khai tối thiểu, kiểm tra GREEN và hồi quy. Dùng PGlite cho ràng buộc, dữ liệu đối chiếu và đổi quyền. Mô phỏng nhà cung cấp cho ca lỗi, kiểm tra thật trên Preview trước nghiệm thu.

| Đường dẫn BFF | Thao tác và ranh giới quyền |
|---|---|
| `POST /api/auth-otp-send` | Tách riêng gửi OTP đăng nhập và gửi OTP thiết lập/khôi phục mật khẩu. Nhận mục đích trong danh sách cho phép. Kiểm tra vai trò trước khi gọi Neon, ngăn gửi mã đăng nhập cho Ban Chủ nhiệm và ngăn gửi mã khôi phục quản trị cho khách. Dùng phản hồi chung |
| `POST /api/auth` | Chỉ chấp nhận `verify-otp`, `staff-login`, `staff-reset-password`. Gỡ đăng ký mật khẩu công khai và đường đăng nhập mật khẩu cũ. Kiểm tra lại danh tính, loại mã, quyền hiện tại và mục đích trước khi cấp phiên. Sau đặt mật khẩu, yêu cầu đăng nhập lại |
| `GET /api/auth-google` và `GET /api/auth-google/callback` | Khởi tạo, xác minh state ngắn hạn gắn với trình duyệt, đổi `neon_auth_session_verifier` kèm challenge, xóa dữ liệu tạm và làm sạch URL. Từ chối phát lại. Kiểm tra vai trò sau callback, đăng xuất ngay phiên Google của Admin hoặc Phó Admin, không cấp cookie ứng dụng. Chỉ giữ `tiep` nội bộ cùng query và hash ở phía ứng dụng |
| `GET/DELETE /api/me` | Đọc phiên, hồ sơ cá nhân tối thiểu hoặc đăng xuất. Không trả dữ liệu đăng ký thành viên. PATCH trả 405 trong P0. |
| `GET /api/admin-customers` | Chỉ Admin chính nhận tên, email, ngày tạo và phân trang. Kiểm tra quyền trước ETag, phân trang và tổng số khách. |
| `POST /api/admin-roles` | Chỉ Admin chính được cấp/thu hồi Phó Admin. Khóa hàng, kiểm tra phiên bản cập nhật và đổi quyền trong giao dịch. Không hạ Admin cuối, không tự cấp. Không mở API tự nhận Admin |

- [x] Cập nhật `server/auth/session.ts`, `permissions.ts`, `roles.ts`, thêm `server/auth/otp.ts` và `oauth.ts`, cập nhật `scripts/initial-admin.ts`, `netlify/functions/{auth,me,admin-customers,admin-roles}.ts` và tạo `auth-otp-send.ts`. Gom Google vào Function `auth.ts` theo bản 1.2. Kiểm tra định tuyến `netlify.toml`, `scripts/dev-api.ts` cho callback, từ chối PATCH và nhiều header Set-Cookie. Giữ kiểm tra Origin khi ghi, chống giả mạo callback, giới hạn JSON, no-store và lỗi chung trước xác thực.
- [x] Chỉ kê tên trống `AUTH_PROOF_SECRET` trong `.env.example`. Dùng bí mật ngẫu nhiên riêng phía máy chủ, khác nhau giữa Deploy Previews và Production, độc lập với cấu hình DB và URL Auth. Không đưa vào Vite, Git, trình duyệt hoặc log. Khi thiếu hay sai bí mật phải từ chối. Không cài SDK xác thực ở frontend.
- [x] Ký bằng chứng liên kết ID đã xác thực, phiên Neon cụ thể, phương thức thực sự đã dùng, `auth_version` và hạn dùng. Xác minh chữ ký, thời hạn, `emailVerified === true` từ Neon và quyền hiện hành từ DB trên từng API bảo vệ. Chặn cookie cũ không có bằng chứng, hoán đổi giữa hai phiên, bằng chứng giả mạo và cả 7 hồ sơ cũ nếu chưa xác minh. Không tin cờ xác minh do trình duyệt khai.
- [x] `scripts/initial-admin.ts` và `changeDeputyRole()` tăng `auth_version` trong cùng giao dịch với mỗi lần đổi quyền thành công. Không tăng khi lệnh bị từ chối, phát lại hoặc rollback. Kiểm thử hai kết nối, thu hồi rồi cấp lại, phiên cũ bị từ chối ngay lần gọi tiếp theo. Phiên OTP/Google không được dùng quyền quản trị. Tài khoản mới được nâng quyền phải thiết lập mật khẩu đã kiểm chứng trước khi sử dụng cổng quản trị, kể cả nếu có mật khẩu cũ chưa tin cậy. Sau thu hồi dùng lại Google/OTP.
- [ ] Giữ `__Host-btec-session`, HttpOnly, Secure, SameSite=Lax, Path=/. Khách hàng dùng cookie lâu dài tối đa đến hạn phiên thật, đồng bộ khi gia hạn hoặc xoay phiên. Ban Chủ nhiệm dùng phiên ngắn có giới hạn máy chủ. Đăng xuất xóa cookie và bằng chứng, thu hồi phiên, kiểm tra hết phiên, Back, đổi tab, đổi tài khoản và thiết bị mới. Email đơn lẻ không tạo phiên.
- [x] Bản `08623d7` trả 429 thật ở cả đường gửi OTP và nhóm đăng nhập. Hai đường phụ gửi OTP trả 404. Đăng xuất và API danh sách khách vẫn trả mã đúng khi bị giới hạn gửi.
- [ ] Đối chiếu hạn mức của Neon theo mục đích, thời gian gửi lại và số lần thử. Kiểm tra hạn mức gửi không chặn xác minh, đăng xuất hoặc polling. Không dùng biến bộ nhớ Function để giả lập giới hạn dùng chung. Chỉ đề xuất bảng kỹ thuật nếu đã chứng minh còn thiếu sau cả hai lớp và phải xin duyệt riêng.

**Hợp đồng P0 bản 1.2.** `POST /api/auth-otp-send` nhận `email` và `purpose` là `sign-in` hoặc `forget-password`. Giới hạn 3 yêu cầu mỗi 60 giây theo IP và tên miền. HTTP 202 chỉ xác nhận tiếp nhận. Function `auth` dùng một quy tắc chung 10 yêu cầu mỗi 60 giây cho xác minh OTP 6 chữ số, đăng nhập và đặt mật khẩu Ban Chủ nhiệm, khởi tạo Google và callback. Không nhận `accountType`, không tạo `MEMBER`. Hồ sơ mới dùng mặc định `CUSTOMER`.

**Điều kiện cần thử thật.** Người quản trị dùng cookie phiên với giới hạn máy chủ tối đa 1 giờ. BFF kiểm tra mốc cập nhật thông tin mật khẩu do Neon quản lý so với mốc cấp quyền, yêu cầu đặt lại nếu còn mật khẩu cũ. Phải kiểm tra mốc này trên Neon khi chạy G2/O2. Sau reset thành công, ứng dụng tăng phiên bản nếu ID, quyền và phiên bản vẫn khớp. Bật thu hồi ở Neon để kết thúc cả các phiên nhà cung cấp. Chỉ khai báo khóa ký trống trong tệp mẫu, dùng khóa tạm khi kiểm thử. Chủ dự án đã đặt khóa riêng cho Deploy Previews. Giữ nguyên Production.

#### Điểm dừng bắt buộc trước 4B.4 — Duyệt ảnh mockup

- [x] Đã duyệt bộ mockup và Landing Page V2. Các ảnh về bước nhập hồ sơ chỉ là lịch sử bản 1.1, không áp dụng trong P0 bản 1.2.
- [x] Dùng logo BTEC IC Club, nền vi mạch và bộ màu `#F8F6F1`, `#FFFDFA`, `#1C1814`, `#FF8726`. Đặt ảnh tạm ngoài kho mã và `dist/`, không commit. Gửi chủ dự án xem trực tiếp và ghi nhận phiên bản, ngày, phạm vi được duyệt.
- [x] **Dừng và chờ duyệt rõ ràng trước khi viết bất kỳ mã giao diện 4B.4 nào.** Duyệt kế hoạch hoặc API không thay thế duyệt ảnh. Nếu yêu cầu sửa, gửi lại ảnh rồi chờ duyệt.

#### 4B.4 — Giao diện sau duyệt mockup

Chủ dự án duyệt V2 ngày 2026-12-18 và yêu cầu tiếp tục tới hết Phase 4. Landing Page công khai có bảy phần, không dùng ảnh ghép đã yêu cầu bỏ. Ảnh hoạt động và ví dụ đèn là minh họa. Màn đăng nhập, OTP, mật khẩu dùng bộ khung đã trình cùng Landing. Giao diện hiển thị Tài khoản sau đăng nhập ở trang gốc trong thời gian chờ Phase 5. Các mục đánh dấu dưới đây ghi nhận giao diện và kiểm thử có mô phỏng, tách khỏi kiểm chứng nhà cung cấp tại 4B.5.

- [x] Viết Playwright RED cho `tests/e2e/{landing,session,login-flow,customers}.spec.ts`. Kiểm tra 320, 390, 768, 1366 px, điều hướng bàn phím, thông báo lỗi và trạng thái tải. Sửa `web/src/main.tsx`, `pages/landing.css`, `auth/AccountLayout.tsx`, `auth/client.ts`, `auth/SessionProvider.tsx`, `pages/Login.tsx`, `pages/Account.tsx`, `admin/Customers.tsx`. Thêm `pages/Landing.tsx`, `pages/StaffPassword.tsx`.
- [x] Guest tại `/` thấy logo, banner, mục tiêu, hoạt động, địa chỉ cơ sở và Đăng nhập. Không tải ảnh chân dung, liên hệ cá nhân, sản phẩm hoặc dữ liệu nội bộ qua HTML, API, JS hay tệp công khai. Các trang bảo vệ giữ đích nội bộ hợp lệ cả query và hash qua Google/OTP, chặn chuyển hướng ngoài.
- [x] Xác thực xong vào thẳng đích nội bộ. OTP lần đầu thiếu tên dùng **Khách hàng**. Không hỏi tư cách, không thu thập dữ liệu thành viên, không ghi đè tên cũ. Kiểm thử cả giao diện và API. Đã kiểm tra cục bộ, nghiệm thu với nhà cung cấp tại 4B.5.
- [x] Ban Chủ nhiệm chỉ vào bằng mật khẩu, có lối đặt lần đầu và quên mật khẩu. Hủy yêu cầu cũ, xóa dữ liệu khi mất quyền, đổi tài khoản, hết phiên, đồng bộ giữa các tab. Kiểm tra ETag 304, Làm mới và một chu kỳ 60 giây khi tab quản trị hiển thị và có mạng.

#### 4B.5 — Nghiệm thu Phase 4 và 4B

- [x] Chạy `npm run typecheck`, `npm run lint`, `npm run build`, nhóm Vitest liên quan, toàn bộ `npm run vitest` và `npm run test:e2e`. Kiểm tra Git, bản dựng, log, callback và đường dẫn không lộ dữ liệu. Ghi từng lệnh, lần thất bại và lần chạy lại.
- [x] Trên Preview PR #1, đối chiếu độc lập A và B, kiểm tra nhánh, khởi tạo A đồng thời trên hai kết nối, kiểm tra lại một lần. Không tự chuyển quyền theo email. Dữ liệu đối chiếu chỉ dùng trong tiến trình thử.
- [x] Kiểm tra Guest và ba tài khoản A, B, C trên Preview. Đối chiếu hai phương thức, L1, cấp và thu hồi quyền, kiểm tra các API và giao diện danh sách khách phân trang. Ghi riêng bằng chứng kiểm tra trên tài khoản đã có và lần tạo ban đầu.
- [ ] Hoàn tất S1 và R1–R2. Đo gia hạn phiên thật, giới hạn OTP của Neon và các trường hợp mã cũ, sai, hết hạn, dùng lại. Kiểm tra các ca callback còn thiếu trong môi trường thử được kiểm soát. Tách kết quả cục bộ khỏi bằng chứng Preview.
- [x] Thử từ chối đặt mật khẩu khi còn là khách. Sau đối chiếu độc lập, A được khởi tạo làm Admin chính và dùng A05 để đặt mật khẩu lần đầu (G2). A cấp B quyền Phó Admin, B thực hiện O2. Kiểm tra quên mật khẩu (G3/O3), thu hồi phiên, cấp và thu hồi quyền B. C vẫn là Khách hàng. Không cấp quyền theo email hay từ biểu mẫu. Đã kiểm tra trên Preview ngày 2026-12-19.

#### Bảng kết quả kiểm chứng 4B

| Ngày chạy | Hạng mục | Kịch bản | Kết quả | Bằng chứng đã lược dữ liệu nhạy cảm | Ghi chú |
|---|---|---|---|---|---|
| 2026-12-18 | 4B.1 · Cấu hình | Đọc `neon_auth.project_config` trong giao dịch chỉ đọc | PASS | `79c6df8`, email và đăng ký bật, Google dùng chung, SMTP dùng chung, localhost và origin PR #1 được phép | Chỉ xác nhận cấu hình |
| 2026-12-18 | 4B.1 · Thu hồi phiên | Đối chiếu điều kiện bắt buộc trước G2 và O2 | FAIL | Preview đang tắt Revoke sessions on password reset | Cần bật trước khi thử G2 và O2. Giữ dòng này và thêm dòng kiểm tra lại |
| 2026-12-18 | 4B.1 · Dữ liệu ban đầu | Đếm hồ sơ, vai trò và phiên bằng truy vấn chỉ đọc | PASS | 7 hồ sơ, 0 đã xác minh, 0 quản trị, 0 phiên đang hoạt động | Không đổi hay xóa tài khoản |
| 2026-12-18 | 4B.1 · Hợp đồng API | GET `/open-api/generate-schema` của Preview | PASS | HTTP 200, có gửi và xác minh OTP, yêu cầu đặt lại, đổi mật khẩu OTP, social, email và get-session | OpenAPI không mô tả đủ challenge/verifier. Chưa xác nhận giao dịch thật |
| 2026-12-18 | 4B.1 · Định dạng tài liệu | `git diff --check` | FAIL | Có khoảng trắng cuối dòng tiêu đề tham chiếu bản 1.1 | Đã tách đoạn văn |
| 2026-12-18 | 4B.1 · Định dạng tài liệu | Chạy lại `git diff --check` | PASS | Không còn lỗi khoảng trắng | Git cảnh báo chuẩn hóa LF và CRLF trên Windows |
| 2026-12-18 | 4B.1 · Bảo toàn lịch sử | So sánh với bản cục bộ trước cập nhật sau khi mở rộng liên kết hồi quy A04–A05 | FAIL | Một dòng lịch sử bị thay đổi phạm vi mã yêu cầu | Đã khôi phục nguyên văn |
| 2026-12-18 | 4B.1 · Bảo toàn lịch sử | So sánh lại nội dung và thứ tự các hàng kết quả Phase 1–4 | PASS | Khớp 168/168 hàng, giữ đủ 41 hàng FAIL kể cả các hàng có ghi chú trong cột kết quả | Bao gồm kết quả chưa commit của Phase 4 |
| 2026-12-18 | 4B.1 · Cấu trúc | Kiểm tra mã tính năng, bảng Markdown, khối sơ đồ và liên kết Phase | PASS | 43 mã giữ nguyên thứ tự, 21 bảng đặc tả và 32 bảng kế hoạch cùng số cột trong mỗi bảng, 5 khối Mermaid đủ dấu mở/đóng, 23 Phase có đích liên kết | Chưa kết xuất sơ đồ thành ảnh |
|  | G1 | Google lần đầu | Chưa chạy | Chờ chủ dự án |  |
|  | G2 | Mật khẩu đầu tiên cho Google-only và thu hồi phiên | Chưa chạy | Chờ chủ dự án |  |
|  | O1 | OTP đăng nhập lần đầu | Chưa chạy | Chờ chủ dự án |  |
|  | O2 | Mật khẩu đầu tiên cho OTP-only và thu hồi phiên | Chưa chạy | Chờ chủ dự án |  |
|  | G3 | Khôi phục sau khi đã đặt mật khẩu cho G | Chưa chạy | Chờ chủ dự án |  |
|  | O3 | Khôi phục sau khi đã đặt mật khẩu cho O | Chưa chạy | Chờ chủ dự án |  |
|  | L1 | Liên kết hai chiều | Chưa chạy | Chờ chủ dự án |  |
|  | S1 | Thời hạn và gia hạn phiên | Chưa chạy | Chờ chủ dự án |  |
|  | R1 | Chống spam và vòng đời mã tại Neon | Chưa chạy | Chờ chủ dự án |  |
|  | R2 | Trao đổi OAuth và xử lý callback không hợp lệ | Chưa chạy | Chờ chủ dự án |  |
|  | 4B.3 | Giới hạn riêng của đường gửi OTP trên Netlify | Chưa chạy trên Preview | Đã tách Function cục bộ | Không suy từ 429 của API cũ |
| 2026-12-18 | 4B.2 · RED | `npm run vitest -- tests/database-preview.test.ts` | FAIL | 3 lỗi mới, 8 đạt. Thiếu 4 cột và mặc định, lỗi 42703 khi kiểm tra cột chưa có | Trước khi sửa schema |
| 2026-12-18 | 4B.2 · Sinh migration | `npm run db:generate -- --name user_account_profiles` | PASS | `60ef853`, 4 ADD COLUMN và 3 CHECK trên users | Snapshot giữ nguyên phần cũ. Không sửa 0000 |
| 2026-12-18 | 4B.2 · Kiểu dữ liệu bài thử | TypeScript nhóm DB | FAIL | TS2554, TS2345, TS2698 trong kiểm tra nâng cấp | Chuyển sang đọc migration theo journal và khai báo kiểu kết quả |
| 2026-12-18 | 4B.2 · GREEN | `npm run vitest -- tests/database-preview.test.ts` và đối chiếu kiểu dữ liệu | PASS | `60ef853`, 11/11. Dữ liệu cũ giữ nguyên, từ chối thiếu trường, thông tin trống và phiên bản âm | PGlite, kiểm tra riêng TypeScript và ESLint đạt |
| 2026-12-18 | 4B.2 · Sao lưu trước migration | pg_dump cục bộ | FAIL | Client 17 từ chối máy chủ PostgreSQL 18 | Chưa chạy migration khi xảy ra lỗi. Cần pg_dump tương thích trước diễn tập Phase 14 |
| 2026-12-18 | 4B.2 · Bản sao cục bộ | Snapshot JSON trong giao dịch repeatable read chỉ đọc, mã hóa Windows DPAPI bên ngoài Git | PASS | Giải mã khớp từng byte. Đọc lại theo kiểu dữ liệu PostgreSQL của 8 bảng public và nhật ký Drizzle. Gồm SQL 0000 và 7 hồ sơ | Bản sao trước 0001 chỉ dùng được với tài khoản Windows hiện tại. Chưa diễn tập khôi phục toàn hệ thống. Không sao chép neon_auth |
| 2026-12-18 | 4B.2 · Neon Preview | Drizzle migrator qua kết nối trực tiếp sau khi kiểm tra nhánh, origin, hash 0000 và 7 lệnh ALTER | PASS | `60ef853`, cùng nhánh trước và sau, 2 migration, 8 bảng, users từ 10 lên 14 cột. Cả 7 hồ sơ khớp toàn bộ giá trị cũ, mặc định CUSTOMER, phiên bản 0 và 2 trường NULL | Không chạy lại seed. Không đụng Production |
| 2026-12-18 | 4B.3 · RED quyền | `npm run vitest -- tests/roles.test.ts` | FAIL | 16/47 lỗi gồm chưa xác minh, phiên cũ còn đọc được 200/304 và thiếu tăng phiên bản | Kiểm tra lại quyền trong giao dịch |
| 2026-12-18 | 4B.3 · RED phiên | `npm run vitest -- tests/session.test.ts` | FAIL | Không nạp được auth-otp-send trước khi có Function | Chưa chạy ca nào |
| 2026-12-18 | 4B.3 · RED phiên với hàm tạm | Chạy lại nhóm session | FAIL | 31 lỗi, 17 đạt trong 48 ca | Còn luồng cũ, thiếu chữ ký và cập nhật thành viên |
| 2026-12-18 | 4B.3 · RED OAuth | `npm run vitest -- tests/oauth.test.ts` | FAIL | Ban đầu thiếu cấu hình 1/1, khi có hàm rỗng 10/11 lỗi | Có lần chưa nạp được proof.ts trong khi tích hợp |
| 2026-12-18 | 4B.3 · RED OAuth bổ sung | Kiểm tra điều hướng, callback và bảo mật | FAIL | Các lần mở rộng còn 4/12 rồi 3/12 lỗi | Sau khi sửa đạt 12/12, gồm hai tên cookie challenge |
| 2026-12-18 | 4B.3 · Tích hợp xác thực | Vitest roles khi đã có phiên | FAIL | 49/50 đạt, API cũ trả 400 thay vì 403 | Sau thay API đạt 50/50 |
| 2026-12-18 | 4B.3 · RED thời gian cấp quyền | Vitest lọc mốc cấp | FAIL | 1/2 lỗi khi đồng hồ khác nhau | Sử dụng đồng hồ DB, mốc tăng tối thiểu 1 ms |
| 2026-12-18 | 4B.3 · GREEN quyền | `npm run vitest -- tests/roles.test.ts` | PASS | 52/52 gồm khởi tạo, chống tự cấp, thu hồi, tăng phiên bản và chặn phiên cũ trước 304 | PGlite một kết nối. Thử hai kết nối Neon thật còn chờ 4B.5 |
| 2026-12-18 | 4B.3 · Khởi tạo Google thật | POST social với origin PR #1, không đăng nhập tài khoản | FAIL | Neon trả 200 có challenge nhưng URL đầu tiên là bước init cùng máy chủ Neon. Bộ lọc cũ chỉ chấp nhận đích trực tiếp của Google | Xác định bước trung gian chuyển 302 sang Google |
| 2026-12-18 | 4B.3 · RED định tuyến | Vitest oauth và dev-api | FAIL | 2 lỗi trên 14 ca. Đích init bị từ chối. Vite thiếu tiền tố API và body PATCH | Sửa ánh xạ callback và chuyển tiếp nhiều cookie |
| 2026-12-18 | 4B.3 · GREEN định tuyến | `npm run vitest -- tests/oauth.test.ts tests/dev-api.test.ts` | PASS | 14/14, kiểm tra đúng nhánh, tham số, đích, cookie, PATCH và các đường mới | Kiểm tra URL bằng dữ liệu giả |
| 2026-12-18 | 4B.3 · RED sau rà soát | `npm run vitest -- tests/session.test.ts` | FAIL | 10 lỗi trên 56 ca, gồm mất phiên xoay, lộ nhóm qua mã lỗi, thiếu khóa, email trùng, thay đổi quyền giữa yêu cầu và phiên cũ sau reset | Bổ sung kiểm tra trước tác động, so khớp phiên bản và đồng nhất lỗi |
| 2026-12-18 | 4B.3 · GREEN sau rà soát | Vitest nhóm session, roles, oauth và dev-api | PASS | 122/122 qua 4 tệp | Dùng khóa tạm và mô phỏng Neon trong Vitest |
| 2026-12-18 | 4B.3 · Kiểm tra Google thật sau sửa | Gọi Function cục bộ với Neon Preview và origin PR #1, dừng trước màn đăng nhập | PASS | BFF trả 303 kèm challenge bảo vệ 300 giây, bước init đúng máy chủ Neon trả 302 tới Google | Chỉ xác nhận khởi tạo. Chưa hoàn tất G1 hoặc kiểm chứng verifier một lần |
| 2026-12-18 | 4B.3 · ESLint | `npm run lint` | FAIL | no-unsafe-finally trong thu hồi phiên | Tách xử lý lỗi ra ngoài finally |
| 2026-12-18 | 4B.3 · Playwright trước sửa | `npm run test:e2e` | FAIL | 30/31, POST rỗng trả 503 khi thiếu khóa thay vì 400 | Kiểm tra cấu trúc đầu vào trước cấu hình ký, vẫn chặn trước khi gọi dịch vụ |
| 2026-12-18 | 4B.3 · Kiểu tĩnh | `npm run typecheck` | PASS | `672da39`, exit 0 | Toàn bộ dự án |
| 2026-12-18 | 4B.3 · ESLint chạy lại | `npm run lint` | PASS | `672da39`, exit 0 | Không còn lỗi |
| 2026-12-18 | 4B.3 · Bản dựng | `npm run build` | PASS | `672da39`, exit 0, 397 ms | Giao diện cũ, không chứa mockup |
| 2026-12-18 | 4B.3 · Vitest toàn bộ | `npm run vitest` | PASS | `672da39`, 142/142 trong 6 tệp, 12,80 giây | Kiểm tra OTP và cập nhật thành viên dùng chung bộ dữ liệu trong session.test.ts |
| 2026-12-18 | 4B.3 · Playwright chạy lại | `npm run test:e2e` | PASS | `672da39`, 31/31, 20,6 giây | Hồi quy giao diện hiện có và Vite, chưa kiểm tra giao diện 4B.4 |
| 2026-12-18 | 4B.3 · Rà soát bí mật | Kiểm tra giá trị cấu hình và mẫu bí mật trong tệp văn bản, Git và dist | PASS | 74 tệp văn bản và 5 tệp dist, không phát hiện giá trị khớp. Tệp môi trường thật được Git bỏ qua | Không có thay đổi trong web/ |
| 2026-12-18 | Trước 4B.4 | Bộ mockup 01 gồm 5 ảnh, 9 khung hình | Chờ duyệt | 3 màn hình trên máy tính và điện thoại, thêm OTP lỗi, Ban Chủ nhiệm và đặt mật khẩu | Ảnh nằm ngoài dự án, chưa viết giao diện |
| 2026-12-18 | Trước 4B.4 · V2 | Chủ dự án duyệt và yêu cầu tiếp tục đến hết Phase 4 | Đã duyệt | Landing dài trên máy tính và điện thoại, bỏ cả hai phần ảnh ghép được chỉ định | Ảnh mockup, tệp PDF và ảnh kiểm tra nằm ngoài Git và dist |
| 2026-12-18 | 4B.4 · RED Landing | Playwright landing, dừng ngay lỗi đầu | FAIL | Chưa có tiêu đề CLB, một lỗi và 5 ca chưa chạy | Trước khi triển khai Landing |
| 2026-12-18 | 4B.4 · RED đăng nhập | Playwright login-flow, dừng ngay lỗi đầu | FAIL | Thiếu tab Khách / Thành viên, một lỗi và 3 ca chưa chạy | Trước thay luồng cũ |
| 2026-12-18 | 4B.4 · RED phiên, hồ sơ và khách | Playwright 6 ca qua ba tệp | FAIL | 6 lỗi khi các biểu mẫu đang thay đổi, gồm timeout | Chạy lại riêng khi đủ module |
| 2026-12-18 | 4B.4 · RED đã cô lập | Playwright 4 ca | FAIL | Thiếu thông báo Google và hồ sơ, chưa chặn email chưa xác minh, bảng chỉ có 3 cột | Thêm tư cách, chuyên ngành và MSSV |
| 2026-12-18 | 4B.4 · Lỗi OTP | Playwright login-flow | FAIL | 1 đạt, một lỗi, 2 ca chưa chạy. Lỗi OTP bị hiển thị như lỗi mạng | Chuyển đúng lỗi cho biểu mẫu |
| 2026-12-18 | 4B.4 · Vị trí OTP | Playwright lọc OTP giữ số 0 đầu | FAIL | Chữ số cuối làm ô nhập dịch 35 px | Sửa phần hiển thị sáu chữ số |
| 2026-12-18 | 4B.4 · GREEN đăng nhập | Playwright login-flow | PASS | 4/4 trong 2,7 giây, sau đó bổ sung ca đổi email giữa lúc xác minh | Mô phỏng OTP, không gửi thư |
| 2026-12-18 | 4B.4 · Kiểu tĩnh | npm run typecheck trong lúc tích hợp | FAIL | Truy cập naturalWidth trên phần tử chưa xác định kiểu | Khai báo HTMLImageElement trong bài thử |
| 2026-12-18 | 4B.4 · Tài nguyên Landing | Playwright landing sau khi nối định tuyến | FAIL | Một lỗi và 5 ca chưa chạy. Vite có tiền tố /@fs/ và nhúng SVG | Chuẩn hóa đường dẫn khi so với danh sách cho phép |
| 2026-12-18 | 4B.4 · GREEN Landing | Playwright landing | PASS | 6/6 trong 4,0 giây | Điều hướng bàn phím, 4 kích thước, hỏi đáp và tài nguyên công khai |
| 2026-12-18 | 4B.4 · Tích hợp | Playwright customers, member-profile và session | FAIL | 33/34 trong 19,1 giây. Ca khôi phục trang gốc chờ đăng nhập như bản cũ | Theo B01, Guest tại / thấy trang giới thiệu. Giữ kiểm tra xóa dữ liệu cũ |
| 2026-12-18 | 4B.4 · RED sau rà soát | Vitest lọc đối chiếu và cập nhật đồng thời | FAIL | 4 lỗi. Ba ca danh tính quản trị lệch vẫn có thể đặt mật khẩu trong mô phỏng. PATCH thiếu điều kiện vẫn ghi được | Dùng lại kiểm tra danh tính Neon và thêm điều kiện nguyên tử |
| 2026-12-18 | 4B.4 · RED trình duyệt | Playwright hai ca hồ sơ | FAIL | Đích quản trị bị thay trước A04, thiếu If-Match | Chỉ kiểm tra đích sau hoàn tất hoặc bỏ qua |
| 2026-12-18 | 4B.4 · GREEN sau rà soát | Vitest session, roles, oauth, dev-api và Playwright member-profile, session | PASS | 126/126 trong 2,46 giây và 19/19 trong 13,8 giây | Mô phỏng nhà cung cấp và PGlite |
| 2026-12-18 | 4B.5 · Hồi quy trước push | npm run typecheck, lint, build, vitest, test:e2e | PASS | f7d9c1d, 5 lệnh exit 0. Vitest 146/146 trong 6,20 giây, Playwright 47/47 trong 14,9 giây | 6 tệp Vitest và 5 tệp Playwright |
| 2026-12-18 | 4B.5 · Kiểm tra nhánh | Hai kết nối Neon chỉ đọc | PASS | Cùng mã nhánh hợp lệ, 8 bảng, 7 hồ sơ, 0 đã xác minh, 0 Admin, 0 Phó Admin | Không chạy khởi tạo, không thay đổi dữ liệu |
| 2026-12-18 | 4B.5 · Đối chiếu SQL | Chạy phép kiểm tra danh tính và mốc cập nhật với Drizzle | FAIL | Đoạn kiểm tra ngoài dự án đọc sai cấu trúc kết quả truy vấn | Sửa cách lấy thuộc tính rows |
| 2026-12-18 | 4B.5 · Đối chiếu SQL chạy lại | Neon READ ONLY bằng Drizzle | PASS | 7/7 có mốc cập nhật, chưa có danh tính đủ điều kiện | Không xuất địa chỉ, ID hoặc mốc cá nhân |
| 2026-12-18 | 4B.5 · Điều kiện cấu hình | Neon Preview và PR #1 | FAIL | Thu hồi phiên khi đặt mật khẩu còn tắt. Yêu cầu thử đúng cấu trúc với dữ liệu vô danh trả 503, Google về trang báo lỗi. Chủ dự án xác nhận sẽ cấu hình khóa sau | Chưa thử luồng đăng nhập thật, không tự bỏ kiểm tra khóa |
| 2026-12-18 | 4B.5 · Netlify PR #1 | f7d9c1d, Chrome không mô phỏng | PASS | Deploy SUCCESS. 320, 390, 768 và 1366 px đều đủ 7 phần, 8 hình, không tràn ngang. Mở hai cổng, màn đặt mật khẩu, liên kết quản trị giữ query và hash, không tải bảng | Chỉ kiểm tra Guest |
| 2026-12-18 | 4B.5 · API Guest | f7d9c1d, HTTP thật | PASS | Health GET 200 và POST 405. GET và PATCH me, hai API quản trị trả 401 chỉ gồm lỗi, đủ header. Callback không có state trả 303 về đăng nhập và không cấp phiên | API lạ và API tự nhận Admin trả 404. Đường dẫn demo và tệp môi trường chỉ trả HTML của SPA |
| 2026-12-18 | 4B.5 · Giới hạn gửi mã | f7d9c1d, POST JSON rỗng, không gửi thư | FAIL | 4 lần 400, sau chờ vẫn 400. Thử lại 8 lần có chờ 10,5 giây đều 400. Chrome 7 lần trong 14,265 giây và HTTPS một kết nối 6 lần trong 13 giây vẫn 400 | Chưa quan sát 429. API xác minh trả 400 với JSON rỗng, đăng xuất 200, danh sách 401. Không suy ra hạn mức Neon |
| 2026-12-18 | 4B.5 · Đường dẫn phụ | f7d9c1d, Preview | FAIL | Đường dẫn mặc định của Functions trả 404 nhưng đường gửi mã thêm dấu / cuối trả 400 | Giới hạn ở đúng đường khai báo |
| 2026-12-18 | 4B.5 · RED đường phụ | Vitest session lọc đường dẫn phụ | FAIL | Nhận 400 thay 404 | Chặn trước khi đọc dữ liệu hoặc gọi Neon |
| 2026-12-18 | 4B.5 · GREEN đường phụ | npm run vitest -- tests/session.test.ts | PASS | 61/61 trong 1,76 giây | Cả gửi mã và xác thực |
| 2026-12-18 | 4B.5 · Hồi quy sau chặn đường phụ | npm run typecheck, lint, build và vitest | FAIL | 3 lệnh đầu đạt, Vitest 146/147. Bài thử đăng nhập chồng dùng nhầm URL đổi quyền, nhận 404 thay 403 | Sửa URL của bài thử, giữ yêu cầu nhận 403 |
| 2026-12-18 | 4B.5 · Kiểm tra quyền | npm run vitest -- tests/roles.test.ts | PASS | 52/52 trước sửa trong 2,32 giây và sau sửa trong 2,22 giây | Gồm kiểm tra phiên cũ và không đăng nhập chồng |
| 2026-12-18 | 4B.5 · Bản sửa c75e36d | npm run typecheck, npm run lint, npm run build | PASS | Cả ba exit 0, build 205 ms, JS nén 82,29 kB | Không có mockup trong bản dựng |
| 2026-12-18 | 4B.5 · Vitest toàn bộ | npm run vitest | PASS | c75e36d, 147/147 qua 6 tệp, 6,67 giây | Không bỏ qua ca nào |
| 2026-12-18 | 4B.5 · Playwright toàn bộ | npm run test:e2e | PASS | c75e36d, 47/47 qua 5 tệp, 15,0 giây | Chrome cục bộ, gồm mô phỏng phiên, OTP, quyền, 304 và đồng hồ polling |
| 2026-12-18 | 4B.5 · Kiểm tra bí mật | So khớp 4 giá trị cấu hình và mẫu nhạy cảm với Git, thay đổi đã chọn và dist | PASS | 114 tệp được Git theo dõi, 9 tệp dist, 92 đầu vào quét, không có kết quả khớp | Tệp cục bộ được Git bỏ qua. Không truy cập nhật ký riêng của Netlify |
| 2026-12-18 | 4B.5 · PR #1 sau sửa | c75e36d, kiểm tra HTTP và Chrome không mô phỏng | PASS | Deploy SUCCESS. Hai đường dẫn mặc định của Functions và hai đường dẫn có dấu / cuối đều 404. Health 200/405, API Guest riêng 401, callback không hợp lệ 303 về đăng nhập. Lặp lại kiểm tra giao diện 4 kích thước đều đạt | Không cấp phiên, không gửi thư |
| 2026-12-18 | 4B.5 · Giới hạn sau sửa | c75e36d, cùng một kết nối HTTPS, POST {} tới /api/auth-otp-send | FAIL | 6 phản hồi 400 trong 13 giây, chưa quan sát 429. Gọi xác thực với JSON rỗng, đăng xuất và danh sách khách lần lượt 400, 200, 401 | Chưa kiểm chứng giới hạn. Kiểm tra bước Post processing trong deploy log trước khi thử lại. Không thêm bảng hoặc dùng bộ đếm trong bộ nhớ |
| 2026-12-18 | 4B.5 · Nhật ký Preview | PR #1, `3c328f3`, Post-processing dòng 130 | FAIL | Chủ dự án cung cấp lỗi Too many rules defined, max for your account tier is 2 | Ba khai báo giới hạn vượt mức của gói Free |
| 2026-12-18 | 4B.5 · Bản 1.2 RED | `npm run vitest` trước sửa | FAIL | 22 lỗi, 126/148 đạt trên 6 tệp | Định tuyến Google, 3 quy tắc, trường thừa, PATCH và dữ liệu khách |
| 2026-12-18 | 4B.5 · Bản 1.2 RED | `npm run test:e2e -- --workers=4 --timeout=9000 --reporter=list` trước sửa | FAIL | 22 lỗi, 20/42 đạt | Giao diện cũ, yêu cầu OTP, URL Google, nội dung và bảng khách |
| 2026-12-18 | 4B.5 · Bản 1.2 | `npm run typecheck`, `npm run lint`, `npm run build` | PASS | Cả ba lệnh trả mã 0, 9 tệp trong dist | Không đổi schema, dữ liệu hoặc migration |
| 2026-12-18 | 4B.5 · Bản 1.2 GREEN | `npm run vitest` | PASS | 148/148, 6 tệp, 8,24 giây | Hai Function có giới hạn, từ chối tham số cũ và PATCH, danh sách ba trường |
| 2026-12-18 | 4B.5 · Bản 1.2 GREEN | `npm run test:e2e` | PASS | Chrome 42/42, 4 tệp, 17,1 giây | Bỏ các ca nhập hồ sơ đã chuyển P2, có mô phỏng phiên, quyền và OTP |
| 2026-12-18 | 4B.5 · Quét bí mật | Lần đầu trước khi đưa thay đổi vào Git index | FAIL | ENOENT khi đọc auth-google.ts đã gỡ | Danh sách tệp trong index chưa cập nhật, chạy lại sau git add |
| 2026-12-18 | 4B.5 · Quét bí mật và lịch sử | So khớp cấu hình cục bộ, mẫu nhạy cảm, bản dựng, Git và diff với `3c328f3` | PASS | 111 tệp được theo dõi, 9 tệp dist, 86 đầu vào, 0 kết quả khớp. Giữ đủ 381 dòng kết quả cũ theo thứ tự | Không in giá trị. Không có mã chọn tư cách trong bản dựng |
| 2026-12-18 | 4B.5 · Triển khai v1.2 | PR #1, `develop@08623d7` | PASS | Trạng thái deploy-preview, Header rules và Redirect rules đều SUCCESS. Trang gốc trả 200 và khớp tệp JS/CSS của bản dựng | PR mở, `main` giữ `4686437` |
| 2026-12-18 | 4B.5 · Giới hạn gửi | Đo lần đầu bằng HTTPS | FAIL | Lỗi kết nối, chưa thu được kết quả hoàn chỉnh | Chạy lại với xử lý kết nối bị ngắt |
| 2026-12-18 | 4B.5 · Giới hạn riêng gửi OTP | `08623d7`, POST `{}` đến `/api/auth-otp-send` trên Preview | PASS | HTTP 400 × 5 rồi **429** từ Netlify sau 11,36 giây, đuôi mã yêu cầu `3GZ4SKEK`. Trong lúc bị giới hạn, POST `{}` xác thực 400, DELETE phiên 200, danh sách khách 401 | Cấu hình 3/60 giây theo IP và tên miền. Đường có dấu / cuối và đường Function mặc định đều 404. Không gửi email, chưa đo hạn mức của Neon |
| 2026-12-18 | 4B.5 · Giới hạn chung | `08623d7`, POST `{}` đến `/api/auth` | PASS | 11 phản hồi 400 rồi **429** trong 33,11 giây, có kết nối lại. Cùng lúc Google và callback cũng 429, gửi OTP rỗng 400, GET phiên 401 | Cấu hình 10/60 giây. Hai hạn mức hoạt động độc lập. Số phản hồi quan sát không phải ngưỡng cấu hình |
| 2026-12-18 | 4B.5 · Kiểm tra HTTP | Health, API, xác thực và quyền Guest trên `08623d7` | PASS | Health GET 200, POST 405. API lạ 404. GET phiên 401, PATCH 405. Danh sách 401, no-store, không trả dữ liệu hoặc tổng. Hai đường phụ xác thực 404 | Không gọi Production |
| 2026-12-18 | 4B.5 · Khởi tạo Google | GET từ cùng nguồn, thử tham số cũ và callback không hợp lệ | PASS | Khởi tạo trả 303, chuyển đến đích nhà cung cấp hợp lệ và đặt challenge Secure, HttpOnly. Có accountType trả 400. Callback thiếu state trả 303 về đăng nhập báo lỗi | Chưa đăng nhập Google thật, G1 và R2 còn mở |
| 2026-12-18 | 4B.5 · Chrome Preview | Tải lại từng cỡ màn hình, hai lần thử | FAIL | Lần đầu kiểm tra sai chữ hoa ở nút quên mật khẩu, sau đó hết thời gian tải. Lần kế tiếp cũng TimeoutError | Sửa bộ đo để tìm đúng tên nút và đổi kích thước trên trang đã tải |
| 2026-12-18 | 4B.5 · Chrome Preview | Không mô phỏng, `08623d7`, 320, 390, 768, 1366 px | PASS | Landing V2 đủ 7 phần, 0 radio, có Google, nút gửi OTP, ô mật khẩu và nút đặt lần đầu hoặc quên mật khẩu. Cả ba giao diện không tràn ngang, không lỗi JS | Chưa tạo tài khoản, chưa cấp quyền. Các ca đăng nhập và thu hồi phiên thật còn chờ A, B, C |
| 2026-12-18 | 4B.5 · Tài khoản thử | Chủ dự án báo đã tạo A/B/C và xác nhận thêm một tài khoản thử. Đối chiếu tổng hợp Preview trong giao dịch chỉ đọc | PASS | 4 hồ sơ CUSTOMER đã xác minh khớp 4 danh tính, 3 có liên kết Google, 0 có mật khẩu, 0 quản trị. 7 hồ sơ chưa xác minh được giữ nguyên | Chỉ xác nhận hiện trạng. Chưa quy kết từng danh tính cho A/B/C, chưa cấp quyền hoặc kết luận G2/O2 |
| 2026-12-18 | 4B.5 · Đổi tài khoản Google | Chủ dự án báo tự vào lại tài khoản Google cũ sau đăng xuất. Chrome mở nút đăng nhập trên `c16543f`, quan sát yêu cầu đi đến Google | FAIL | 303 của ứng dụng, 302 tại bước init Neon, URL Google có state và PKCE nhưng thiếu `prompt` | Dừng trước khi đăng nhập. Hành vi tự vào lại tài khoản do chủ dự án quan sát |
| 2026-12-18 | 4B.5 · Kiểm tra tham số trên Preview | Đọc OpenAPI của nhánh. Thử `prompt` cấp gốc, `additionalParams.prompt` và query `prompt` tại bước init với `select_account` | FAIL | Cả ba cách đều thiếu `prompt` trong Location cuối đến Google. Bước init trả hai cookie. Không chuyển tiếp tham số từ ứng dụng tới đích cuối với cấu hình Shared keys đang thử | Không bỏ qua bước init. Chưa xác nhận hành vi với khóa Google riêng |
| 2026-12-18 | 4B.5 · Google OAuth riêng · Kết nối | Đọc thông tin dự án qua tích hợp Neon và thử yêu cầu chuyển hướng đầu tiên | FAIL | Tích hợp chưa đăng nhập. Yêu cầu đầu tiên chưa trả đủ kết quả | Dùng CLI với hồ sơ DEFAULT và truy vấn chỉ đọc, kiểm tra lại từng đường dẫn |
| 2026-12-18 | 4B.5 · Google OAuth riêng · Đối chiếu cấu hình | So khớp nhánh preview từ CLI với mã nhánh trong DB, kiểm tra nhà cung cấp và chuỗi chuyển hướng của PR #1 | FAIL | Hai lượt kiểm tra cùng nhánh cho thấy CLI vẫn trả shared. Cấu hình DB có isShared=true. Google Cloud xác nhận dự án có trạng thái ACTIVE, nhưng đích Google của Preview không khớp dự án vừa kiểm tra | Chủ dự án đã báo đổi khóa. Cần đối chiếu khác biệt. Chưa kết luận về khả năng chọn tài khoản với khóa riêng |
| 2026-12-18 | 4B.5 · Google OAuth riêng · Đường chuyển hướng | Trên `c16543f`, gọi qua Preview và thử riêng `prompt` cùng `additionalParams.prompt` bằng Neon | FAIL | Cả ba tới Google qua bước init có cookie, giữ state và PKCE, đều thiếu select_account. Cấu hình đang quan sát vẫn là shared | Chưa thử đăng nhập bằng khóa riêng. DB còn 4 khách đã xác minh, 7 hồ sơ cũ chưa xác minh, 0 quản trị. Không cấp quyền |
| 2026-12-18 | 4B.5 · Hồi quy cục bộ | `npm run vitest -- tests/oauth.test.ts tests/roles.test.ts tests/session.test.ts` | PASS | 126/126 ca qua 3 tệp, 4,25 giây, mã thoát 0 | Kiểm thử mô phỏng, chưa thay cho xác minh OAuth riêng và tài khoản thật |
| 2026-12-18 | 4B.5 · Google OAuth riêng · Kiểm tra lại sau khi lưu | Neon CLI DEFAULT, cấu hình nhánh, đối chiếu Google Cloud với PR #1 tại `c16543f` | PASS | Cùng nhánh Preview, CLI báo standard, DB xác nhận isShared=false, định danh dự án Google khớp và callback trỏ đúng nhánh | Giữ nguyên dữ liệu, không ghi khóa hoặc thông tin đối chiếu |
| 2026-12-18 | 4B.5 · Google OAuth riêng · Chọn tài khoản | Gọi qua Preview, thử prompt cấp gốc, additionalParams.prompt và tham số ở URL init | FAIL | Đã dùng khóa riêng. Yêu cầu của ứng dụng và cả ba cách thử vẫn thiếu select_account ở đích Google. Bước init đặt cookie, giữ state và PKCE | Chưa thể cam kết luôn hiện màn chọn tài khoản. Không bỏ qua init hoặc thay đổi kiến trúc |
| 2026-12-18 | 4B.5 · Google OAuth riêng · Chrome | Bấm Tiếp tục với Google trên Preview và quan sát tới trước khi tải trang nhà cung cấp | FAIL | 303 tại ứng dụng, 302 ở init, sang đúng Google và callback riêng. Yêu cầu đi không có prompt | Chỉ kiểm tra URL. Chưa chứng minh chuyển tài khoản trong một hồ sơ Chrome đang đăng nhập Google |
| 2026-12-18 | 4B.5 · Hồi quy sau khi đổi khóa | `npm run typecheck`, `npm run lint`, `npm run build`, `npm run vitest`, `npm run test:e2e` | PASS | Cả năm lệnh trả 0. Vitest 148/148 qua 6 tệp trong 5,84 giây. Playwright 42/42 trong 15,3 giây | Kiểm thử cục bộ, có mô phỏng |
| 2026-12-18 | 4B.5 · Guest · Preview | Truy cập trang gốc, đăng nhập, health và API bảo vệ | PASS | Trang gốc, đăng nhập và health trả 200. GET phiên, GET danh sách khách và POST quản lý quyền đều trả 401 và no-store | Không trả danh sách hoặc số lượng khách |
| 2026-12-18 | 4B.5 · G2 và O2 · Tình trạng thực tế | Kiểm tra sau khi kết thúc phiên thao tác cục bộ | Chưa hoàn tất | A đã có quyền nhưng chưa có mật khẩu. B còn là CUSTOMER. Chưa đổi quyền B, chưa kiểm tra phiên cũ sau đặt mật khẩu, chưa nghiệm thu G3/O3, L1, S1, R1 và R2 đầy đủ | Tiếp tục với A tại tab Ban Chủ nhiệm. Cần xác thực lại đúng tài khoản B trước khi cấp qua API từ phiên A. Không chạy lại khởi tạo Admin |
| 2026-12-18 | 4B.5 · Rà soát bí mật, lịch sử và thay đổi | So sánh giá trị cấu hình và dấu hiệu bí mật với Git, bản dựng, diff và các hàng nghiệm thu trước đó | PASS | 111 tệp theo dõi, 9 tệp dist, 86 đầu vào quét, 0 kết quả khớp. Giữ nguyên 397 hàng kết quả ở c16543f theo thứ tự | Chỉ cập nhật kế hoạch. PR mở và chưa sang Phase 5 |
| 2026-12-19 | 4B.5 · Kiểm thử trình duyệt · Khởi động | Nạp Playwright qua mô-đun ES, thử tự tìm Chrome | FAIL | Mô-đun không xuất mặc định, sau đó không tìm thấy Chrome tại vị trí mặc định của tiến trình | Dùng bản Playwright trong dự án và vị trí Chrome thực tế trên Windows |
| 2026-12-19 | 4B.5 · G2 · Tài khoản A | Nhánh preview xác nhận qua CLI và truy vấn chỉ đọc. Mở đúng PR #1 `885a0b7`. Chủ dự án đặt mật khẩu lần đầu và đăng nhập A | PASS | Trước thử A liên kết Google, chưa có mật khẩu, 1 phiên còn hạn. Gửi mã 202, đặt mật khẩu 200, đăng nhập 200, phiên 200 cùng hồ sơ ADMIN đã xác minh. Phiên bản tăng 1, 0 phiên trước cấp quyền còn hạn ở Neon | 1 phiên mới, hạn phiên ứng dụng không quá một giờ. Chủ dự án tự nhập mã và mật khẩu |
| 2026-12-19 | 4B.5 · Hồi quy cục bộ | `npm run typecheck`, `npm run lint`, `npm run build`, `npm run vitest`, `npm run test:e2e` | PASS | Cả năm lệnh trả 0. Vitest 148/148 trong 6,58 giây. Chrome 42/42 trong 14,4 giây | Tách kết quả mô phỏng khỏi các ca Preview thật |
| 2026-12-19 | 4B.5 · O1 · Đăng nhập khách bằng OTP | Chủ dự án xác nhận đúng B và tự nhập mã trong cửa sổ riêng của Preview | PASS | Gửi mã 202, đăng nhập 200, GET phiên 200 cùng hồ sơ CUSTOMER đã xác minh. Chưa có mật khẩu hoặc liên kết Google. 1 phiên thật trước đổi quyền | Kiểm tra lần đăng nhập lại của tài khoản đã tạo, không tạo thêm tài khoản |
| 2026-12-19 | 4B.5 · Từ chối đặt mật khẩu khi còn là khách | Dùng phiên Guest sạch yêu cầu đặt mật khẩu cho B trước khi cấp | PASS | Phản hồi chung 202. Không có mã còn hiệu lực trước và sau yêu cầu, không tạo thông tin đăng nhập bằng mật khẩu | Chỉ đọc thống kê, không đọc nội dung mã |
| 2026-12-19 | 4B.5 · O2 · Tài khoản B | Chủ dự án nhận mã đặt mật khẩu riêng, nhập mật khẩu lần đầu và đăng nhập B tại tab Ban Chủ nhiệm | PASS | Gửi mã 202, đặt mật khẩu 200, đăng nhập 200 và GET phiên 200. Cùng hồ sơ SUB_ADMIN, phiên bản tăng 1. Từ 1 phiên OTP cũ còn hạn tại Neon trước khi đặt mật khẩu xuống 0 phiên cũ sau khi đặt. 1 phiên mới | Chưa liên kết Google, mật khẩu mới đáp ứng mốc cấp quyền. Chủ dự án tự nhập bí mật |
| 2026-12-19 | 4B.5 · Phiên Ban Chủ nhiệm A và B | Đọc cờ cookie và thời gian hết hạn của cả hai phiên trên Preview | PASS | Secure, HttpOnly, SameSite=Lax, Path=/, cookie phiên, hạn máy chủ dương và không quá 1 giờ. Bảng của A đã nhận 200, 304 và 200 sau khi B được cấp quyền | Không lưu cookie hoặc nội dung bảng |
| 2026-12-19 | 4B.5 · R2 · Callback thiếu tham số | Truy cập đường về Google không có state, challenge và verifier | PASS | HTTP 303 về đăng nhập báo lỗi Google, no-store, xóa challenge và không cấp cookie đăng nhập | Đây là một trường hợp của R2, không đại diện cho luồng Google thành công hoặc phát lại |
| 2026-12-19 | 4B.5 · O3 · Khôi phục B | Giữ phiên trước thu hồi, gửi OTP khôi phục sau khi cấp lại, chủ dự án thử lần lượt mật khẩu cũ và mới | PASS | Gửi mã 202, đặt lại 200, mật khẩu cũ 401, mật khẩu mới 200 và phiên 200. Cùng hồ sơ SUB_ADMIN, phiên bản tăng 1, không còn phiên cũ tại Neon và mã sau dùng không còn hiệu lực trong bảng xác minh | Đã quan sát mã được tiêu thụ. Không giữ mã để thử phát lại. Phiên cũ cũng bị chặn bởi thay đổi quyền trước đó |
| 2026-12-19 | 4B.5 · G3 · Khôi phục A | Yêu cầu OTP khôi phục ở cửa sổ riêng trong lúc phiên Admin cũ còn mở danh sách. Thử mật khẩu cũ, sau đó mật khẩu mới | PASS | Gửi mã 202, đặt lại 200. Mật khẩu cũ 401, mới 200, phiên 200 cùng ADMIN. 0 phiên cũ còn hạn tại Neon, mã đã tiêu thụ, phiên bản tăng 1 | Không lưu bí mật hay gửi lại mã đã sử dụng |
| 2026-12-19 | 4B.5 · G3 · Cửa sổ quản trị cũ | Kiểm tra API ngay sau khi đổi mật khẩu A rồi quan sát lượt polling tự động | PASS | GET phiên và danh sách bằng phiên cũ đều 401, không lộ dữ liệu. Lượt polling của cửa sổ cũ nhận 401 và kiểm tra phiên nhận 401. Bảng và dữ liệu cá nhân biến mất | Cửa sổ cũ thuộc ngữ cảnh trình duyệt riêng, còn hiển thị bảng đã tải trước khi nhận phản hồi polling. Không có đồng bộ tức thời giữa các thiết bị |
| 2026-12-19 | 4B.5 · Đăng xuất A và B | Với từng tài khoản, mở hai trang cùng phiên, đăng xuất từ trang thứ hai. Kiểm tra lại trang đầu và API. Riêng A thử Làm mới trước đó và quay lại trang quản trị sau khi đăng xuất | PASS | A và B nhận DELETE 200, cookie bị xóa, GET phiên 401. Cả hai trang không còn dữ liệu riêng, A bấm Back không hiện bảng. Mỗi tài khoản còn 0 phiên ở Neon. Danh sách A làm mới bằng HTTP 200 | Chủ động kết thúc các phiên do bộ kiểm thử tạo |
| 2026-12-19 | 4B.5 · Đo trạng thái tab ẩn | Thử tạo thêm trang trong cùng ngữ cảnh Playwright để đo xóa dữ liệu khi tab ẩn | FAIL | Cả hai trang báo visible và focus cùng lúc. Trang đầu vẫn được hiển thị cho đến khi đăng xuất | Phép thử chưa tạo được trạng thái hidden thật. Tách khỏi ca đăng xuất và Back, chưa kết luận lỗi ứng dụng |
| 2026-12-19 | 4B.5 · L1 · Google → OTP | Chủ dự án nhập email C và xác minh OTP trong cửa sổ sạch trên PR #1 | PASS | C đã liên kết Google trước thử. Gửi mã 202, xác minh 200, GET phiên 200. Khớp ID hồ sơ, UUID và email đã xác minh của C. Có 4 hồ sơ đã xác minh trước và sau, không trùng. Đăng xuất 200, xóa cookie và hồ sơ khỏi màn hình | Chỉ kết luận chiều Google sang OTP |
| 2026-12-19 | 4B.5 · S1 · Hạn phiên Khách hàng | Đo chênh lệch thời điểm tạo và hết hạn tại Neon. So với hạn trả cho C và cookie ứng dụng | PASS | Phiên đo được 604.800 giây, gần 10.080 phút còn lại ngay sau đăng nhập. Cookie Secure, HttpOnly có hạn khớp trong sai số đo dưới 2 phút | Đây là thời hạn của phiên này. Chưa quan sát gia hạn tự nhiên qua nhiều ngày |
| 2026-12-19 | 4B.5 · Tab ẩn · Đo lại với C | Tắt giữ tiêu điểm qua phiên kiểm tra trình duyệt, dùng newPage và mở tab trắng trong cùng cửa sổ | FAIL | document.hidden vẫn false trong hai cách, không có yêu cầu kiểm tra lại lúc quay về | Chưa tạo được tình huống thật, không xác nhận đạt qua mô phỏng |
| 2026-12-19 | 4B.5 · L1 · OTP → Google, Chrome kiểm thử | Sau khi đăng xuất C, thử Tiếp tục với Google với cùng địa chỉ trong Chrome do Playwright mở | FAIL | Trình duyệt đến Google. Chủ dự án báo bị chặn trước khi quay lại ứng dụng | Không xác định nguyên nhân từ thông báo chung. Đóng ngữ cảnh kiểm thử, không can thiệp cơ chế kiểm tra của Google |
| 2026-12-19 | 4B.5 · L1 · Chuyển sang Chrome cá nhân | Thử mở cửa sổ ẩn danh bằng PowerShell | FAIL | Chính sách môi trường chặn lệnh khởi động trình duyệt ngoài qua Start-Process | Chủ dự án có thể mở cửa sổ Chrome ẩn danh thủ công. Không thay đổi cấu hình Google hoặc Neon |
| 2026-12-19 | 4B.5 · L1 · OTP → Google, Chrome thông thường | Sau khi đăng xuất phiên OTP, chủ dự án đăng nhập lại đúng C bằng Google ở cửa sổ cá nhân và xác nhận vào Tài khoản | PASS | Neon có 1 phiên mới của cùng C sau mốc kiểm tra, khớp email đã xác minh, UUID và ID hồ sơ. Duy nhất 1 hồ sơ khớp, tổng vẫn 4 đã xác minh. C vẫn là CUSTOMER | C đã dùng Google → OTP → Google. Xác nhận đăng nhập bằng khóa riêng trên Chrome thông thường, không suy ra màn chọn tài khoản luôn xuất hiện |
| 2026-12-19 | 4B.5 · R2 · Preview, nhánh lỗi khi hủy Google | Bắt đầu giao dịch với đích ngoài, hủy khi thiếu state, thử callback không có challenge và lặp callback đã hủy | PASS | Cả ba trả 303 về đăng nhập nội bộ kèm lỗi Google. Đều no-store, xóa challenge, không cấp cookie phiên. GET phiên trước và sau đều 401 | Không sử dụng verifier thật. Chưa kiểm tra hết hạn và phát lại giao dịch thành công trên nhà cung cấp |
| 2026-12-19 | 4B.5 · Bảo toàn lịch sử và quét bí mật | Git, bản dựng và phần thay đổi dựa trên `885a0b7` | PASS | 111 tệp theo dõi, 9 tệp dist, 86 đầu vào quét. Không phát hiện mẫu khóa, giá trị cấu hình cục bộ hoặc thông tin nhận diện trong phần thêm. Giữ đúng thứ tự 414 dòng kết quả trước đó | Không đưa ảnh, dữ liệu phiên, OTP hoặc thông tin đối chiếu vào kho |

#### Kết quả Preview và quyết định ngày 2026-12-19

1. Chủ dự án đã thêm khóa riêng cho **Deploy Previews**, triển khai lại PR #1 tại `3c328f3` lúc 11:28 và bật thu hồi phiên sau đặt mật khẩu trên Neon Preview. Không thay đổi Production.
2. Netlify đã trả HTTP 429 trên Preview cho cả hai quy tắc. Lần thử dùng JSON rỗng, không phát sinh thư. Phần còn lại là kiểm tra vòng đời mã và giới hạn của Neon với tài khoản do chủ dự án kiểm soát, không gửi dồn vào hộp thư.
3. A khởi đầu bằng Google và B bằng Email OTP. C đã qua luồng Google → OTP → Google trên cùng hồ sơ, giữ CUSTOMER. Giữ nguyên tài khoản thử thứ tư và bảy hồ sơ cũ chưa xác minh.
4. Ngày 2026-12-19 đã xác thực A và B, kiểm tra quyền với Guest, phiên B còn là Khách hàng, Admin chính A và Phó Admin B. A đã cấp, thu hồi và cấp lại B qua API thật. Hai tài khoản đã đặt mật khẩu lần đầu, khôi phục, từ chối mật khẩu cũ, đăng nhập với mật khẩu mới và đăng xuất thành công. Xem các dòng ngày 2026-12-19 trong bảng Phase 4 và 4B. Giữ các dòng ghi nhận chưa chạy trước đây để đối chiếu.
5. Dùng khóa Google riêng thành công trên Chrome thông thường. Chưa ép được màn chọn tài khoản. Giữ bằng chứng ở các bảng trên và [kiểm tra lại tại Phase 14](#bo-sung-4b).
6. S1 đã đo hạn phiên C lúc cấp. R1 chưa xác định ngưỡng riêng của Neon và chưa thử đủ vòng đời mã. R2 đã từ chối callback thiếu tham số và lặp giao dịch hủy. Kết quả mô phỏng cho hết hạn hoặc phát lại chưa chứng minh được hành vi của nhà cung cấp.

**Chủ dự án duyệt có điều kiện Phase 4B ngày 2026-12-19**, cho phép mở Phase 5. Bốn mục còn lại được theo dõi tại Phase 14 trước Go-Live. Giữ trạng thái lịch sử, chưa đánh dấu đạt các ca chưa có bằng chứng thực tế.

<a id="phase-5"></a>

### Phase 5 — Trang chủ nội bộ, hồ sơ CLB và giao diện chung

#### 1) Mục tiêu & mã yêu cầu liên kết

**Liên kết** — B01, B02, B03 · Mục 1.3, 2.3, 3.b.

Hiển thị nhận diện và sáu hồ sơ mẫu sau đăng nhập, chuẩn bị cơ chế lưu ảnh dùng chung. Dùng lại phần nhận diện công khai đã duyệt ở 4B.4. Giữ chân dung, liên hệ cá nhân và dữ liệu nội bộ sau kiểm tra quyền. Giữ nguyên Landing Page V2 công khai. Các điều chỉnh dưới đây chỉ áp dụng cho khu vực sau đăng nhập.

#### Studio V3 được duyệt ngày 19/12/2026

Sáu trang dùng chung một khung, tương ứng 12 bố cục chính tại 1366 và 390 px. Các trạng thái bên dưới có thể cùng xuất hiện. Liên hệ cuộn đến chân trang. Không tạo trang Đội ngũ riêng.

| Khu vực | Số trạng thái minh họa hoặc cần kiểm tra | Bố cục và hành vi dự kiến |
|---|---:|---|
| Điều hướng chung | 6 | Thu gọn, mở menu điện thoại, mở tài khoản, bật tuyết, tắt tuyết, giảm chuyển động. Giữ logo và chân trang. Menu theo thứ tự Trang chủ, Về CLB, Sản phẩm, Thành tích, Liên hệ. Dừng tuyết khi tab ẩn. |
| Trang chủ | 1 | Giữ banner vi mạch. Dùng ảnh thực hành nhóm, hàn mạch, các lĩnh vực chuyên môn và hai liên kết đến sản phẩm, giải thưởng. Nút Về CLB dẫn đến phần giới thiệu. Chân trang có địa chỉ và hai số bấm gọi sau đăng nhập. |
| Về CLB | 6 | Giới thiệu, mục tiêu, ảnh nhóm. Sơ đồ đóng hoặc mở. Thẻ thành tích đóng hoặc mở độc lập. Hồ sơ được chọn có tiêu điểm. Ảnh thiếu dùng chữ viết tắt. Giữ 3 Mentor trước 3 Ban Chủ nhiệm, NPN và hai mục “Đang cập nhật.” |
| Sản phẩm | 1 | Trưng bày phòng sạch quang khắc, robot xe xúc mini, hiệp sĩ BTEC và Koala. Không tải danh mục hoặc hiển thị dữ liệu bán hàng. Cửa hàng, tìm kiếm và chi tiết vẫn thuộc Phase 6. |
| Thành tích | 4 | Đang tải, có dữ liệu, trống, lỗi kèm Thử lại. Giải Ba robot 2025 và danh hiệu cá nhân lọc theo Fall 2025, Spring 2026, Summer 2026. Dùng chung dữ liệu thành tích của hồ sơ, bấm tên để đến đúng thẻ trong Về CLB. Không tính các mục đang cập nhật vào thành tích. |
| Tài khoản | 3 | Khách hàng, Phó Admin và Admin chính. Chỉ Admin chính có lối vào Danh sách khách hàng. Giữ trạng thái trống của Yêu cầu của tôi. |
| Danh sách khách hàng | 6 | Đang tải, có dữ liệu phân trang, trống, lỗi kèm Thử lại, mất mạng, mất quyền. Bảng trên máy tính, xếp dọc trên điện thoại. Không để lộ dữ liệu hoặc tổng số khi mất quyền. |

Khi tải dữ liệu CLB, dùng chung các trạng thái tải, trống và lỗi có nút Thử lại. Với Guest, giữ ranh giới công khai và yêu cầu đăng nhập khi mở liên kết nội bộ. Đặt riêng và Hỗ trợ chỉ xuất hiện khi đã hoạt động. Không mở rộng nghiệp vụ hay thêm bảng cho mockup.

#### Điểm dừng trước lập trình giao diện

- [x] Trình 11 ảnh mockup Studio V2 cho hai chiều rộng mục tiêu 1366 px và 390 px. Ảnh 01–06 trình bày bốn trang nội dung, ảnh 07–09 trình bày điều hướng, tài khoản và quản trị, ảnh 10–11 minh họa các trạng thái và sơ đồ. Dùng chân dung minh họa, che số điện thoại và dùng khách giả lập. Lưu ngoài Git và `dist/`. Ảnh là bản thiết kế tham khảo, chưa xác minh bố cục bằng trình duyệt.
- [x] Chủ dự án chọn 12 ảnh Studio V3 với ảnh thật, thay bản nháp V2. Duyệt cả trang trưng bày ba mô hình. Thực hiện kiểm thử trước mã thực thi, xác nhận RED, triển khai và kiểm tra Chrome ở 320, 390, 768 và 1366 px.
- [x] Kiểm tra chỉ đọc Neon Preview. API trạng thái Storage trả `enabled=true`, danh sách bucket trống. Chưa thấy biến Storage trong cấu hình cục bộ và danh sách biến dự án Netlify. Chưa thử ghi hay đọc ảnh.
- [x] Sau khi duyệt, chuẩn bị bucket riêng tư và kiểm tra quyền truy cập trên Preview. Tách quyền đọc để ký URL và quyền ghi của tác vụ nạp ảnh. Chỉ logo và nền được bổ sung vào `web/public/assets/`. Không đưa ảnh chân dung hay số cá nhân vào gói tĩnh. Giữ nguyên `assets/`, dùng WebP, bản thu nhỏ, khóa phiên bản, URL có hạn và `Cache-Control: private`.

#### 2) Phạm vi file/module dự kiến tạo hoặc sửa

- Tạo `web/src/layout/Header.tsx`, `web/src/pages/Home.tsx`, `web/src/components/MemberCard.tsx`, `web/src/components/SnowToggle.tsx`, `netlify/functions/club.ts`, `server/storage/images.ts` và `scripts/seed-images.ts`.
- Cập nhật `web/src/styles.css` và `web/public/assets/`. Đọc logo, ảnh nền và ảnh thành viên từ `assets/`, giữ nguyên bản gốc.
- Kiểm thử tự động tại `tests/club-home.test.ts`.

#### 3) Các bước triển khai cụ thể

- [x] Viết kiểm tra thứ tự nhóm, liên kết tên và ảnh thay thế. Đối chiếu dữ liệu đã nạp với ảnh thật CLB cung cấp.
- [x] Bố trí logo, banner vi mạch, giới thiệu, địa chỉ, số bấm gọi và điều hướng bằng tiếng Việt. Kiểm tra mọi liên kết gồm trang trưng bày Sản phẩm, Về CLB và Thành tích theo phương án được duyệt.
- [x] Hiển thị Mentor trước Ban Chủ nhiệm. Bấm tên đến đúng hồ sơ. Đóng mở thành tích độc lập. Dùng chữ NPN nếu chân dung Phó CLB lỗi và giữ hai mục “Đang cập nhật”.
- [x] Đưa logo và ảnh nền được duyệt công khai vào gói tĩnh. Chuyển ảnh hồ sơ sang WebP, tạo ảnh nhỏ, lưu vào Object Storage theo khóa phiên bản và cấp quyền xem có hạn.
- [x] Kiểm tra chế độ giảm chuyển động, nút tuyết, bàn phím, tiêu điểm và cách bố trí trên điện thoại.

#### 4) Tiêu chí & kịch bản kiểm thử bắt buộc để qua Phase (Phase Exit Gate)

- **Tự động** — Chạy `npm run typecheck`, `npm run lint`, `npm run build` và `npm run vitest -- tests/club-home.test.ts`. Tất cả phải kết thúc thành công, không bỏ qua ca bắt buộc.
- **Vitest và API** — API bảo vệ dữ liệu CLB. Kiểm tra 3 Mentor rồi 3 thành viên Ban Chủ nhiệm, 5 ảnh gốc và ảnh Phó CLB bổ sung từ bộ vinh danh, kèm ca dự phòng NPN. Thay ảnh làm đổi khóa cache. Tùy chọn tuyết không lưu thông tin khách.
- **Customer** thử bấm tên cả sáu người, xem chức vụ, bấm mở và đóng thành tích bằng bàn phím. Tắt tuyết, tải lại và kiểm tra lựa chọn.
- **Guest** mở liên kết hồ sơ phải đăng nhập. **Ban Chủ nhiệm** kiểm tra trang ở 320, 390, 768 và 1366 px, đúng màu kem–cam và địa chỉ demo Cần Thơ.

#### 5) Bảng ghi nhận kết quả test

| Ngày chạy | Hạng mục test | Lệnh / Kịch bản | Kết quả (PASS/FAIL) | Bằng chứng (log/commit) | Ghi chú |
|---|---|---|---|---|---|
| 2026-12-19 | RED hồ sơ và quyền | `vitest -- tests/club-home.test.ts` | FAIL | Trước 1336335, 22:01 | Thiếu Function club. Vitest chưa nạp được bộ test. |
| 2026-12-19 | RED nội dung Studio | `vitest -- tests/studio-pages.test.ts` | FAIL | Trước 1336335 | 5 ca thất bại khi phần nội dung còn trống. |
| 2026-12-19 | RED khung chung | `vitest -- tests/studio-layout.test.ts` | FAIL | Trước 1336335 | Đầu tiên 4 ca thiếu điều hướng, sau đó 3 ca mới thiếu nhận diện, nút tuyết và liên hệ. |
| 2026-12-19 | RED xử lý ảnh | `vitest -- tests/seed-images.test.ts` | FAIL | Trước 1336335 | Ba ca đầu chưa có chuyển đổi, phát hiện trùng và tải ảnh. |
| 2026-12-19 | RED truy cập trực tiếp | `test:e2e -- club-home.spec.ts --max-failures=1` | FAIL | Trước 1336335 | Guest chưa nhận 401 khi chưa có API. Dừng ở ca đầu. |
| 2026-12-19 | Menu tài khoản | Chrome, trang nội dung | FAIL | Trước 1336335 | Chưa hiển thị email khi mở menu. Đã sửa và kiểm tra ở 390, 1366 px. |
| 2026-12-19 | Responsive | Chrome với ảnh đủ và khi thiếu ảnh | FAIL | Trước 1336335 | Tiêu đề chạm đường trang trí ở 768 px, trùng nút đăng xuất khi mở menu, có trường hợp tràn ngang khi thiếu ảnh. |
| 2026-12-19 | Hồi quy Chrome lần 1 | `npm run test:e2e -- --workers=3` | FAIL | first-e2e.log | 47/50. Hai ca giả lập thiếu API mới tại `/`, một ca thử lại vấp lần gắn thứ hai của StrictMode. |
| 2026-12-19 | Hồi quy Chrome lần 2 | `npm run test:e2e -- --workers=4` | FAIL | second-e2e.log | 49/50. Hết thời gian khi trở về Tài khoản từ bảng khách trong ca đồng hồ giả. |
| 2026-12-19 | Kiểm tra lại chu kỳ làm mới | Ca vừa lỗi, 1 worker, `--repeat-each=4` | PASS | 4/4 Chrome | Chưa tái hiện khi chạy riêng. Các lượt toàn bộ tiếp theo cũng đạt. |
| 2026-12-19 | Hiệu chỉnh giao diện | Đo RGB các khung V3 lần đầu | FAIL | Trước 1336335 | Trang chủ điện thoại 79,54%, Sản phẩm điện thoại 79,55%, Thành tích điện thoại 80,09%. Đã căn lại chiều cao, vị trí ảnh, chữ và khoảng cách. |
| 2026-12-19 | Danh hiệu đã sửa | Thay nội dung một dòng và xóa một dòng cũ | FAIL | 6/7 Vitest CLB | Ánh xạ theo ID che nội dung mới. Đã thêm so khớp cả người và nội dung mẫu. |
| 2026-12-19 | Ranh giới Vite | Truy cập tệp gốc qua `/@fs/` | FAIL | Playwright, trước 1336335 | Có đường dẫn trả 200. Đã thu hẹp phạm vi tệp phục vụ. |
| 2026-12-19 | Dữ liệu sản phẩm | Kiểm tra gói tĩnh và phản hồi API ba vai trò | FAIL | 13/17 Vitest trước sửa | Tên mô hình còn nằm trong JS. Đã chuyển nội dung sang API nội bộ. |
| 2026-12-19 | Biến Storage | Tạo secret bằng tích hợp Netlify | FAIL | Chỉ Deploy Previews | Không tạo được với phạm vi chỉ Functions hoặc mặc định, lần sau nhận 422. Đã thu hồi thông tin xác thực không sử dụng. |
| 2026-12-19 | Biến Storage | Đọc lại cờ bí mật và ngữ cảnh triển khai | PASS | Netlify, chỉ deploy-preview | Phạm vi builds, functions, runtime giống các secret hiện tại. Không thêm giá trị cho Production. Tài khoản máy chủ chỉ được đọc. |
| 2026-12-19 | Tải ảnh Preview | Nạp ảnh thật bằng tác vụ `images:seed` | PASS | Neon Preview, bucket private | 23 ảnh và 23 bản thu nhỏ, 2.967.740 byte. Đã thu hồi quyền ghi tạm. Không ghi DB. |
| 2026-12-19 | Đọc ảnh | GET có và không có chữ ký | PASS | 46/46 có kiểu image/webp, cache private | Khớp 23 mã phiên bản tính trên cả hai bản. Đường dẫn bỏ chữ ký trả 403. |
| 2026-12-19 | Hạn chữ ký lần đầu | URL thử 3 giây | FAIL | 403 cả hai lần | Lệch giờ giữa máy và Storage khoảng 14 giây. Chưa chứng minh được lần đọc trước hạn. |
| 2026-12-19 | Hạn chữ ký lần hai | URL thử 12 giây theo giờ phản hồi Storage | PASS | 200 trước hạn, 403 sau 15,5 giây | URL ứng dụng giữ thời hạn 900 giây. Tab đang hiển thị lấy lại sau 13 phút. |
| 2026-12-19 | TypeScript | `npm run typecheck` | PASS | 1336335 · typecheck.log | Mã thoát 0. |
| 2026-12-19 | ESLint | `npm run lint` | PASS | 1336335 · lint.log | Mã thoát 0. |
| 2026-12-19 | Vite | `npm run build` | PASS | 1336335 · build.log | Mã thoát 0, 45 tệp trong dist. |
| 2026-12-19 | Vitest CLB | `npm run vitest -- tests/club-home.test.ts` | PASS | 1336335 · 7/7 | PGlite, quyền Guest và ba vai trò, thứ tự, hai mục chờ, ẩn hồ sơ, sửa thành tích và chữ ký. |
| 2026-12-19 | Hồi quy Vitest | `npm run vitest` | PASS | 1336335 · vitest.log | 171/171 trong 10 tệp. Gồm ảnh thay đổi khóa, ảnh dự phòng, điều hướng và trưng bày. |
| 2026-12-19 | Hồi quy Chrome | `npm run test:e2e -- --workers=2` | PASS | 1336335 · test-e2e.log | 55/55, hai lần liên tiếp. Đã gồm cả 7 đường dẫn tệp demo, 401 Guest và thử tải lại. |
| 2026-12-19 | Customer | `club-home.spec.ts`, phiên giả lập | PASS | 1336335 · Chrome | Đến đúng sáu hồ sơ bằng Enter, mở cùng lúc, đóng riêng bằng Space, NPN khi ảnh lỗi, hai mục đang cập nhật, ghi nhớ tuyết và ưu tiên giảm chuyển động. |
| 2026-12-19 | Ban Chủ nhiệm | `club-home.spec.ts`, `customers.spec.ts`, phiên giả lập | PASS | 1336335 · Chrome | 320/390/768/1366 px. Kiểm tra menu, sáu trang, liên hệ Cần Thơ, bộ lọc, quyền Admin và Phó Admin, không tràn ngang. |
| 2026-12-19 | Bí mật và dữ liệu riêng | Kiểm tra Git, dist và `npm audit --omit=dev` | PASS | 1336335 · 135 tệp theo dõi, 45 tệp tĩnh | Không thấy giá trị bí mật đã cấu hình, dữ liệu hồ sơ hoặc liên hệ trong dist. Audit production 0. Không đưa ảnh nguồn mới hay ảnh mockup vào Git. |
| 2026-12-19 | Netlify PR #1 | Kiểm tra GitHub và Guest trên Preview | PASS | 1336335 · deploy-preview SUCCESS | `/` hiển thị Landing V2. Năm URL riêng về đăng nhập. `/api/club` trả 401 JSON chỉ có lỗi và no-store. |
| 2026-12-19 | Kiểm tra bản dựng Preview | Chrome 1366 và 390 px | PASS | 1336335 · 12 ảnh đối chiếu ngoài kho | Dùng phiên và bảng khách giả lập. Đọc hồ sơ thật chỉ đọc từ Neon Preview, cấp URL thật và tải trực tiếp ảnh Storage. Không có lỗi trang hoặc ảnh hỏng. Phép đo bên dưới. |
| 2026-12-19 | Phiên C trực tiếp | Cửa sổ Chrome kiểm thử sau khi triển khai | CHƯA XÁC MINH | Chủ dự án báo trình duyệt chặn | Chưa hoàn tất xác thực trong cửa sổ tự động. Tách riêng kiểm tra trình duyệt thường. |
| 2026-12-19 | Phiên C trên Chrome thường | Chủ dự án thử trực tiếp trên Deploy Preview sau đăng nhập | PASS | Chủ dự án xác nhận ngày 19/12/2026 trên 1336335 | C vào được, bốn trang và ảnh đều hoạt động. Kết quả do chủ dự án xác nhận, tách riêng lần trình duyệt kiểm thử bị chặn. |

#### Đối chiếu hình ảnh Studio V3

Đo trên ảnh chụp Chrome từ bản Preview của `1336335` ở tỉ lệ 1 CSS px trên 1 điểm ảnh. Tên trước và sau dấu gạch chéo là tệp máy tính và điện thoại. Lưu bộ 12 ảnh và log ngoài kho tại thư mục `BTEC-Phase5-Studio-V3-browser`, bên cạnh thư mục mockup. Dùng tài khoản minh họa và bảng khách giả lập. Không lưu ảnh có thông tin đăng nhập thật.

| Trang | Tệp ảnh | 1366 px | 390 px |
|---|---|---:|---:|
| Trang chủ | H.png / Hm.png | 92,89% | 90,97% |
| Về CLB | B.png / Bm.png | 91,44% | 92,15% |
| Sản phẩm | P.png / Pm.png | 94,08% | 93,17% |
| Thành tích | G.png / Gm.png | 90,54% | 91,70% |
| Tài khoản | A.png / Am.png | 91,80% | 90,68% |
| Danh sách khách hàng | D.png / Dm.png | 91,71% | 91,66% |

Điểm bằng `100 × (1 − sai lệch tuyệt đối trung bình RGB / 255)` tại cùng tọa độ, nhân tỷ lệ chiều cao ngắn/dài để trừ phần vượt hoặc thiếu. Máy tính dùng toàn trang. Bốn mockup nội dung điện thoại là các khung trích ở nhiều vị trí cuộn. Phép đo dùng khung đầu bên trái theo chiều rộng 390 px, lần lượt cao 883, 946, 610 và 876 px. Tài khoản dùng khung Admin bên phải. Bảng khách dùng toàn khung. Tọa độ cắt theo thứ tự bảng, theo quy ước trái, trên, phải, dưới là `(60,1,512,1024)`, `(34,1,478,1078)`, `(115,0,646,830)`, `(55,7,504,1016)`, `(1028,16,1498,1003)`, `(0,0,780,1798)`. Điểm chỉ phản ánh mức gần nhau về màu và vị trí trong vùng đo. Những đoạn cuộn điện thoại còn lại được kiểm tra bằng trình duyệt, chưa chấm điểm RGB. Khác biệt chính nằm ở khung cắt ảnh, nét chữ và chiều cao chân trang chung.

#### Vận hành ảnh nội bộ

- Chỉ dùng `CLUB_STORAGE` phía máy chủ, dạng JSON gồm `endpoint`, `region`, `bucket`, `accessKeyId`, `secretAccessKey` của tài khoản có quyền đọc. Preview có khóa riêng cho máy cục bộ và Deploy Previews. Không dùng tiền tố `VITE_`. Chưa thiết lập Production.
- Khi cần thay ảnh, kiểm tra lại vùng cắt ảnh vinh danh và quyền sử dụng ảnh. Dùng ba thư mục nguồn riêng đã bỏ qua trong Git, giữ nguyên tệp gốc. Chỉ chạy `npm run images:seed` cho Preview khi đã đối chiếu nhánh. Truyền `APP_ENV=preview` và `CLUB_STORAGE_WRITE` tạm trong tiến trình với cùng endpoint, bucket và quyền ghi riêng. Thu hồi quyền ghi sau khi nạp. Xem lại `server/storage/versions.ts` và kiểm tra đọc ảnh trước khi triển khai. Không tải ảnh từ DB cũ, không sao chép thư mục nguồn vào gói tĩnh.
- API đọc người đang hiển thị từ Neon. Danh hiệu theo kỳ chỉ thay nội dung tổng hợp nếu ID, hồ sơ và nội dung gốc đều khớp mẫu. Chưa sửa dữ liệu trong bảng thành tích. URL đã cấp có thể dùng đến lúc hết hạn, cần giữ kín như dữ liệu nội bộ.

#### 6) Điều kiện qua Phase (Stop Gate)

100% hạng mục kiểm thử bắt buộc phải PASS. Cập nhật kết quả thật và bằng chứng vào bảng trên. Nếu còn lỗi hoặc thiếu bằng chứng, dừng, khắc phục và kiểm tra lại. **Dừng lại, báo cáo và chờ chủ dự án duyệt mới được sang Phase 6.**

<a id="phase-6"></a>

### Phase 6 — Cửa hàng, tìm kiếm và chi tiết sản phẩm

#### 1) Mục tiêu & mã yêu cầu liên kết

**Liên kết** — C01, C02 · Mục 2.3, 3.c.

Khách phân biệt sản phẩm bán theo giá với hàng cần báo giá và tìm được sản phẩm phù hợp.

#### 2) Phạm vi file/module dự kiến tạo hoặc sửa

- Tạo `server/catalog/read.ts`, `netlify/functions/products.ts`, `web/src/pages/Shop.tsx`, `web/src/components/ProductCard.tsx` và `web/src/components/ProductDetail.tsx`.
- Cập nhật `scripts/seed-images.ts`, `web/src/layout/Header.tsx` và tuyến vào cửa hàng. Đối chiếu `app.js`, `catalog.js` và `assets/`.
- Kiểm thử tự động tại `tests/catalog.test.ts`.

#### 3) Các bước triển khai cụ thể

- [x] Viết kiểm tra bộ lọc, thứ tự, sản phẩm bị ẩn và giá trống. Nạp ảnh sản phẩm mẫu đã tối ưu, phân biệt ảnh minh họa.
- [x] Tạo API danh sách có tham số tìm tên, danh mục, thứ tự, phân trang và tổng kết quả. API chi tiết chỉ trả sản phẩm khách được xem.
- [x] Dựng lưới thẻ, tìm kiếm, lọc, đặt lại, giá tăng/giảm và tên tiếng Việt. Để sản phẩm cần báo giá ở cuối khi sắp theo giá.
- [x] Hiện mô tả, giá và ảnh lớn khi chọn sản phẩm. Xác định hành động phù hợp cho hàng bán và hàng cần báo giá. Kiểm thử thông tin chuyển sang F02 bằng dữ liệu giả lập, nối biểu mẫu thật ở Phase 11.
- [x] Thu gọn banner trên điện thoại, thêm trạng thái đang tải, trống, mất mạng và thử lại.

#### 4) Tiêu chí & kịch bản kiểm thử bắt buộc để qua Phase (Phase Exit Gate)

- **Tự động** — Chạy `npm run typecheck`, `npm run lint`, `npm run build` và `npm run vitest -- tests/catalog.test.ts`. Tất cả phải kết thúc thành công, không bỏ qua ca bắt buộc.
- **Vitest và API** — Kiểm tra bốn danh mục, sáu sản phẩm chưa có giá và bốn giá minh họa trên dữ liệu mẫu gốc. Hàng ẩn không có trong danh sách hay chi tiết khách. Giá trống không hiển thị 0 ₫, không cho đặt mua.
- **Customer** tìm ESP32, chọn Bo mạch, đổi thứ tự theo giá và tên, mở ảnh lớn rồi đóng bằng bàn phím. Từ khóa không khớp có nút bỏ lọc.
- **Guest** bị chặn khi mở đường dẫn sản phẩm. **Customer** ở 390 px phân biệt được giá minh họa và mục hỏi báo giá, không tràn ngang.

#### 5) Bảng ghi nhận kết quả test

| Ngày chạy | Hạng mục test | Lệnh / Kịch bản | Kết quả (PASS/FAIL) | Bằng chứng (log/commit) | Ghi chú |
|---|---|---|---|---|---|
| 2026-12-19 | RED API | `npm run vitest -- tests/catalog.test.ts tests/product-images.test.ts` | FAIL | Trước 6b6a461 | Chưa có Function products và hàm chuẩn bị ảnh. Vitest chưa tải được bộ catalog. |
| 2026-12-19 | RED giao diện | `npm run vitest -- tests/shop.test.ts` | FAIL | 7/7 chưa đạt lúc chỉ có khung rỗng | Chưa hiển thị bộ lọc, nhãn, ảnh lớn và dữ liệu chuyển F02. |
| 2026-12-19 | RED thứ tự và đích đăng nhập | `npm run vitest -- tests/catalog.test.ts` | FAIL | 21/23 | PGlite thiếu quy tắc sắp xếp vi-x-icu, trả 503. Đích đăng nhập về cửa hàng bị đổi thành trang chủ. |
| 2026-12-19 | RED thứ tự và menu | Vitest catalog và studio-layout | FAIL | 28/30 | PGlite có ICU rút gọn xếp Đ như D. Menu chưa có Cửa hàng. Sau khi sửa cả hai, đạt 30/30. |
| 2026-12-19 | API và phân quyền | `npm run vitest -- tests/catalog.test.ts` | PASS | 6b6a461 · catalog.log · 23/23 | PGlite và phiên giả lập. Guest bị chặn trước khi truy vấn. Ba vai trò đã xác thực chỉ đọc hàng đang hiển thị. Lọc cả sản phẩm và danh mục ẩn, giá null, phân trang, tham số sai, thứ tự tiếng Việt, ảnh thiếu và khóa ngoài phạm vi. |
| 2026-12-19 | Chuẩn bị ảnh | Kiểm tra 20 khóa bằng quyền đọc rồi chạy `npm run images:seed -- --products` | PASS | Neon Preview · không có khóa nào trước khi chạy | 6 ảnh thật, 4 góc ảnh minh họa và 10 bản nhỏ. Không sửa PostgreSQL, ảnh CLB hoặc tệp gốc. Thu hồi quyền ghi tạm. |
| 2026-12-19 | Kiểm chứng Storage | Đọc lại bằng URL ký và so byte | PASS | 20/20 WebP riêng tư, 516.646 byte | Đường dẫn không ký trả 403. API danh sách cấp bản thu nhỏ, chi tiết cấp ảnh lớn. Hạn chữ ký 900 giây. |
| 2026-12-19 | Dữ liệu thật | Kiểm tra chỉ đọc Neon sau khi đối chiếu nhánh | PASS | Preview · 4 danh mục, 10 sản phẩm, 10 ảnh chính | 6 hàng chưa có giá, 4 giá và ảnh minh họa. ESP32 thuộc Bo mạch, tìm không dấu và thứ tự giá hai chiều, tên tiếng Việt đúng dữ liệu. |
| 2026-12-19 | Hành trình đầu tiên | `npm run test:e2e -- shop.spec.ts` | PASS | shop-first.log · 8/8 | Chrome với dữ liệu PGlite. Tìm, lọc, bỏ lọc, phân trang, phóng ảnh, Escape, mất mạng, đường dẫn trực tiếp, hết phiên và bốn chiều rộng. |
| 2026-12-19 | RED ảnh lỗi | Chrome thử lại với cùng URL | FAIL | Trước 6b6a461 | Phát hiện trạng thái ảnh lỗi còn giữ sau khi tải lại. Một lần E2E chặn cả ảnh thu nhỏ nên không tìm thấy nút thử lại ở chi tiết. Đã tách URL giả lập ảnh lớn. |
| 2026-12-19 | RED giới hạn đọc định kỳ | Chrome với đồng hồ giả lập 14 phút | FAIL | Trước 6b6a461 | Khung CLB còn gọi lại dữ liệu khi cửa hàng đang mở. Đã tắt đọc định kỳ cả trang danh sách, chi tiết và chân trang cửa hàng. |
| 2026-12-19 | RED nạp ảnh lặp | Kiểm thử ảnh đã tồn tại với phản hồi 412 | FAIL | Vitest ảnh sản phẩm 1/2 | Tác vụ ngừng trước bản thu nhỏ còn thiếu. Đã bỏ qua riêng 412 khi tạo mới, không bỏ qua 403. |
| 2026-12-19 | TypeScript | `npm run typecheck` | PASS | 6b6a461 · typecheck.log | Mã thoát 0. |
| 2026-12-19 | ESLint | `npm run lint` | PASS | 6b6a461 · lint.log | Mã thoát 0. |
| 2026-12-19 | Bản dựng | `npm run build` | PASS | 6b6a461 · build.log | Mã thoát 0. Không đưa danh mục, ảnh sản phẩm và thông tin riêng vào gói tĩnh. |
| 2026-12-19 | Vitest hồi quy | `npm run vitest` | PASS | 6b6a461 · vitest.log | 205/205 trong 13 tệp. Gồm 23 ca catalog, 9 ca giao diện và dữ liệu giả lập F02, 2 ca ảnh sản phẩm. |
| 2026-12-19 | Playwright hồi quy | `npm run test:e2e -- --workers=2` | PASS | 6b6a461 · test-e2e.log | 66/66 trên Chrome, gồm 11 ca cửa hàng. Kiểm tra thêm ảnh lớn sau thử lại, kết quả cũ khi đổi lọc, không đọc định kỳ và phóng ảnh thực sự lớn hơn. |
| 2026-12-19 | Bí mật và gói phụ thuộc | Kiểm tra Git, dist, `git diff --cached --check` và `npm audit --omit=dev` | PASS | 146 tệp Git, 45 tệp dist | Không khớp giá trị bí mật cục bộ trong Git hoặc dist. Không có nội dung, ảnh sản phẩm, dữ liệu hồ sơ riêng trong dist. Audit production 0. |
| 2026-12-19 | Khách chưa đăng nhập | Chrome và HTTP trên Deploy Preview PR #1 | PASS | 6b6a461 · Netlify SUCCESS | Trang chủ 200, đúng gói JS. Ba URL nội bộ chuyển sang đăng nhập và giữ đích. Bốn GET API trả 401 no-store, POST trả 405. Không lấy được ảnh gốc, WebP hoặc catalog.js từ đường tĩnh. |
| 2026-12-19 | Chrome với ảnh thật | Đối chiếu bản dựng PR #1 tại 320, 390, 768, 1024 và 1366 px | PASS | 6b6a461 · 25 ảnh tại BTEC-Phase6-Shop | Phiên mô phỏng, dữ liệu lấy qua hàm đọc Neon Preview, ảnh tải trực tiếp từ Storage. Không tràn ngang, không lỗi ảnh, thẻ đầu ở 328 px trên điện thoại 390 px. Tách khỏi kiểm thử phiên đăng nhập thật. |
| 2026-12-19 | Customer với phiên thật | Đăng nhập bằng tài khoản C trong Chrome thường trên Preview | CHỜ XÁC NHẬN | Kiểm tra bổ sung của chủ dự án | Tìm ESP32, mở và phóng ảnh, bỏ lọc rồi xem một robot báo giá. Chưa tính kết quả này vào các ca PASS tự động. |
| 2026-12-20 | Customer với phiên thật, hoàn tất mục chờ ngày 19/12 | Chủ dự án đăng nhập C trong Chrome kiểm thử riêng. Playwright kiểm tra trực tiếp Deploy Preview PR #1, không giả lập API. | PASS | e7ab494 · GET /api/me 200, CUSTOMER, email đã xác minh | 4 danh mục, 10 sản phẩm, 6 báo giá, 4 giá và ảnh minh họa. Khớp thứ tự tên tiếng Việt và giá hai chiều. Chi tiết ESP32 đúng 125.000 ₫. ID không tồn tại trả 404, trang 0 trả 400. |
| 2026-12-20 | Cửa hàng trên máy tính và điện thoại | Chrome với cùng phiên C ở 1366 và 390 px | PASS | e7ab494 · 10/10 ảnh ở mỗi chiều rộng, thẻ đầu ở 445 và 328 px | Tìm ESP32, lọc Bo mạch, phóng ảnh, dùng Escape và kiểm tra tiêu điểm, đổi thứ tự, tìm không có kết quả, bỏ lọc, xem robot báo giá, chuyển trang rồi quay lại. Không tràn ngang. |
| 2026-12-20 | Dùng lại phiên sau khi mở lại trình duyệt | Đóng Chrome, mở lại hồ sơ kiểm thử Customer riêng và vào thẳng chi tiết ESP32 | PASS | e7ab494 · /api/me 200, ảnh lớn tải được, tìm “dong ho” cho đúng một kết quả | Không cần xác minh lại trong lần mở này. Không xuất cookie, OTP hay thông tin tài khoản. Kiểm tra chu kỳ gia hạn tự nhiên 7 ngày vẫn thuộc Phase 14. |

#### Ghi chú vận hành Phase 6

- Khi kiểm thử các Phase sau trên Preview PR #1, ưu tiên dùng lại hồ sơ Chrome riêng cho Customer tại `%LOCALAPPDATA%\BTEC-IC-Club\Preview-Customer` qua Playwright. Mở bằng `launchPersistentContext` với kênh Chrome, kiểm tra phiên và vai trò trước khi thao tác. Không xuất cookie, không dùng hồ sơ cá nhân. Chỉ yêu cầu chủ dự án xác minh trên trang khi chưa có phiên hợp lệ. Dùng ngữ cảnh riêng cho các ca đăng xuất và đổi quyền.
- `/san-pham` giữ ba mô hình Studio V3. `/cua-hang` hiển thị danh mục sau đăng nhập. `/cua-hang?id=esp32` là ví dụ mở chi tiết trực tiếp. Liên kết đi qua đăng nhập bằng OTP hoặc Google phải giữ đích nội bộ hợp lệ.
- `GET /api/products` nhận `q`, `category`, `sort`, `page`, `pageSize`. Mỗi trang mặc định 8, tối đa 50 mục. Tìm từng từ không dấu theo tên, danh mục và tóm tắt. Có thứ tự mặc định, tên tiếng Việt, giá tăng hoặc giảm. `GET /api/products?id=…` chỉ đọc một mặt hàng đang hiển thị. Bản ẩn hoặc không tồn tại đều trả 404 cho người đã đăng nhập.
- Cửa hàng chỉ xem thử. Thẻ có giá phân biệt giá minh họa với báo giá, nhãn ảnh dựa trên cờ riêng. Không nhận đơn hoặc gửi phiếu. C03–C05 thuộc Phase 8. F02 chỉ có dữ liệu bàn giao giả lập gồm ID, tên, chủ đề và tiêu đề, nối biểu mẫu ở Phase 11.
- Ảnh sản phẩm dùng khóa phiên bản `v1` đã ghi trong dữ liệu Phase 2. Chỉ truyền quyền ghi tạm vào tiến trình nạp ảnh đã đối chiếu Preview. `npm run images:seed -- --products` dùng điều kiện tạo mới. Khi chạy lại, khóa đã tồn tại được giữ nguyên. Nếu thay ảnh, cần dùng khóa mới. Không dùng khóa đọc của ứng dụng để ghi.
- Bằng chứng Chrome và nhật ký lưu ngoài Git trong thư mục `BTEC-Phase6-Shop`, cùng cấp thư mục ảnh Studio V3. Tên ảnh theo chiều rộng và trạng thái `shop`, `quote`, `filter`, `detail`, `zoom`. Không dùng ảnh chụp tài khoản thật làm bằng chứng công khai.

#### 6) Điều kiện qua Phase (Stop Gate)

100% hạng mục kiểm thử bắt buộc phải PASS. Cập nhật kết quả thật và bằng chứng vào bảng trên. Nếu còn lỗi hoặc thiếu bằng chứng, dừng, khắc phục và kiểm tra lại. **Dừng lại, báo cáo và chờ chủ dự án duyệt mới được sang Phase 7.**

<a id="phase-7"></a>

### Phase 7 — Thêm, sửa, đổi giá và ẩn sản phẩm

#### 1) Mục tiêu & mã yêu cầu liên kết

**Liên kết** — G02, C01, C02 · Mục 5.d, 6.3.

Admin và Phó Admin vận hành cửa hàng qua giao diện. Chỉ chọn được danh mục đã có trong P0.

#### Duyệt mockup trước khi lập trình giao diện

Ngày 2026-12-20, gửi 5 ảnh trong bộ `BTEC-Phase7-Quan-ly-san-pham`, lưu ngoài Git và `dist/`. Ba màn hình gồm danh sách, thêm và sửa sản phẩm trên máy tính và điện thoại. Ảnh cuối minh họa xác nhận ẩn, xung đột khi lưu, lỗi nhập liệu, lưu thành công và thử lại. Các giá và trạng thái hiện/ẩn trên ảnh là ví dụ.

- [x] Ngày 2026-12-20, chủ dự án duyệt bố cục và đề xuất mặc định ẩn sản phẩm mới trước khi viết giao diện. Giá trống hiển thị báo giá. Khi hai người cùng sửa, người lưu sau được đối chiếu với bản mới và giữ nội dung đang nhập trong biểu mẫu.

#### 2) Phạm vi file/module dự kiến tạo hoặc sửa

- Tạo `server/catalog/write.ts`, `netlify/functions/admin-products.ts`, `web/src/admin/Products.tsx` và `web/src/admin/ProductForm.tsx`.
- Cập nhật `server/storage/images.ts` và `web/src/pages/Shop.tsx`. Dùng lại các quyền sẵn có trong `server/auth/permissions.ts`. Xử lý tải ảnh tại `server/storage/product-upload.ts`.
- Kiểm thử tự động tại `tests/product-editor.test.ts`.

#### 3) Các bước triển khai cụ thể

- [x] Viết ca sửa đồng thời và lỗi lưu ảnh. Yêu cầu tên, danh mục hợp lệ, ảnh khi tạo mới, mô tả, giá nguyên không âm hoặc để trống để báo giá.
- [x] Kiểm tra loại tệp thực JPG, PNG, WebP, tối đa 2 MB. Nén WebP, tạo ảnh nhỏ, lưu khóa mới. Lỗi cập nhật giữ ảnh cũ và dọn tệp tạm chưa dùng.
- [x] Lưu nội dung và phiên bản giá có kiểm tra xung đột. Đổi giá không tải lại ảnh hay thay khóa ảnh. Cho phép ẩn và hiện lại sản phẩm.
- [x] Bảo vệ cả giao diện lẫn API. Phó Admin chỉ được chọn danh mục đã công bố, không sửa danh mục.
- [x] Kiểm tra cửa hàng đọc đúng bản mới sau làm mới mà không cần phát hành lại website.

#### 4) Tiêu chí & kịch bản kiểm thử bắt buộc để qua Phase (Phase Exit Gate)

- **Tự động** — Chạy `npm run typecheck`, `npm run lint`, `npm run build` và `npm run vitest -- tests/product-editor.test.ts`. Tất cả phải kết thúc thành công, không bỏ qua ca bắt buộc.
- **Vitest và API** — Vitest/API kiểm tra giá trống, giá âm, tệp sai loại, ảnh quá lớn và ghi phiên bản cũ. Hai phiên sửa cùng bản chỉ một lần ghi thành công. Đối chiếu phản hồi ảnh và cache theo phiên bản.
- **Phó Admin** tạo mặt hàng thử, đổi giá, thay ảnh rồi ẩn. **Customer** thấy giá và ảnh mới sau tải lại, không thể xem hàng đã ẩn.
- **Admin chính** mở lại sản phẩm rồi cùng Phó Admin sửa từ một phiên bản. Người lưu sau được yêu cầu kiểm tra lại. Customer bị chặn thao tác quản trị.

#### 5) Bảng ghi nhận kết quả test

| Ngày chạy | Hạng mục test | Lệnh / Kịch bản | Kết quả (PASS/FAIL) | Bằng chứng (log/commit) | Ghi chú |
|---|---|---|---|---|---|
| 2026-12-20 | RED đường dẫn | Vitest dev-api, oauth | FAIL | 14/16 trước 9c0bb1f | Vite trả 404 cho PATCH, OAuth trả về trang chủ. |
| 2026-12-20 | RED API | Vitest product-editor | FAIL | Chưa có Function, sau đó 0/19 với điểm vào rỗng | Chưa kiểm tra quyền, ghi dữ liệu hay trả trạng thái đúng. |
| 2026-12-20 | RED ảnh | Vitest product-upload | FAIL | 0/8 trước triển khai | Chưa xử lý định dạng, phiên bản, nén và dọn tệp. |
| 2026-12-20 | RED quyền kho | Vitest product-upload | FAIL | 7/9 trước khi bổ sung kiểm tra | Chưa đối chiếu kho đọc và ghi, chưa cảnh báo khi dọn tệp lỗi. |
| 2026-12-20 | RED giao diện | Playwright admin-products | FAIL | 0/6 trước giao diện | Thiếu đường dẫn, danh sách, biểu mẫu và nút làm mới. |
| 2026-12-20 | Kiểm tra kiểu ban đầu | npm run typecheck | FAIL | Đang hoàn thiện API, Products và E2E | Thiếu module, Buffer trong mẫu thử chưa khớp BodyInit. |
| 2026-12-20 | Kiểm tra API tích hợp | Vitest product-editor, catalog, dev-api, oauth | FAIL | 57/58 và một lỗi luồng đọc | Thiếu thông tin trường isVisible. Hủy luồng multipart quá cỡ khi Node đang cấp dữ liệu gây lỗi. |
| 2026-12-20 | Chạy lại nhóm API và ảnh | Vitest năm bộ liên quan | PASS | 67/67 trước bổ sung ca biên | Giới hạn theo byte nhận được, trả 413, lỗi trạng thái trả tên trường. |
| 2026-12-20 | RED gửi lại, thu hồi quyền và cache | Vitest product-editor | FAIL | 5/21 | Chưa hỗ trợ createId, chưa kiểm tra lại người đọc trong giao dịch, URL ảnh đổi khi chỉ sửa giá. |
| 2026-12-20 | RED kiểm tra trước khi tải ảnh | Vitest product-editor | FAIL | 2 lần gọi tải lên thay vì 0 | Bản cũ và ID không tồn tại vẫn sử dụng kho ảnh. |
| 2026-12-20 | RED duy trì bản nháp | Playwright admin-products | FAIL | Ca đổi tab và mất mạng trước khi xử lý | Khi mất mạng hoặc đổi tab, biểu mẫu chưa giữ đủ dữ liệu. |
| 2026-12-20 | Hồi quy lần đầu | Vitest và Playwright với 2 worker | PASS | 237/237, 75/75 | Trước khi thêm kiểm thử mất phản hồi COMMIT, quyền khi mở biểu mẫu và chuyển tab giữa lúc lưu. |
| 2026-12-20 | RED đổi tab đang lưu và mất mạng | Playwright tình huống kết hợp | FAIL | Không còn trường tên sau khi nối mạng | Giữ bản nháp trong bộ nhớ, kiểm tra lại phiên trước khi cho xem. |
| 2026-12-20 | RED mất quyền từ thiết bị khác | Playwright, đồng hồ mô phỏng | FAIL | Biểu mẫu vẫn tồn tại | Bổ sung kiểm tra quyền trong khi mở biểu mẫu. |
| 2026-12-20 | RED mất kết nối khi COMMIT | Vitest product-editor | FAIL | Hàm dọn tệp bị gọi một lần | Không đủ bằng chứng giao dịch đã thất bại để xóa ảnh. |
| 2026-12-20 | Kiểm tra kiểu E2E | npm run typecheck | FAIL | TS2550 | Thay Promise.withResolvers bằng Promise tương thích ES2023. |
| 2026-12-20 | TypeScript | npm run typecheck | PASS | 9c0bb1f · typecheck.log | Mã thoát 0. |
| 2026-12-20 | ESLint | npm run lint | PASS | 9c0bb1f · lint.log | Mã thoát 0. |
| 2026-12-20 | Bản dựng | npm run build | PASS | 9c0bb1f · build.log | Vite xuất dist. Sharp được đóng gói riêng cho Function quản trị. |
| 2026-12-20 | G02 | npm run vitest -- tests/product-editor.test.ts | PASS | 9c0bb1f · editor.log · 23/23 | PGlite, mô phỏng phiên và kho ảnh. Kiểm tra hai lượt sửa, giá trống và 0, sai kiểu, ảnh quá cỡ, thu hồi quyền, rollback, phiên bản và POST lặp. |
| 2026-12-20 | Hồi quy | npm run vitest | PASS | 9c0bb1f · vitest.log · 238/238 trong 15 tệp | Gồm 9 ca Sharp và mô phỏng S3, kiểm tra loại tệp thực, giới hạn, khóa mới và dọn ảnh lỗi. |
| 2026-12-20 | Chrome | npm run test:e2e -- --workers=2 | PASS | 9c0bb1f · test-e2e.log · 77/77 | Gồm 11 ca quản lý sản phẩm với API mô phỏng, bốn chiều rộng 320/390/768/1366 px, bàn phím, đổi tab, mạng, giữ bản nháp, mất quyền và đối chiếu. |
| 2026-12-20 | Kiểm tra bí mật và phụ thuộc | So sánh giá trị cục bộ, git diff --cached --check, npm audit --omit=dev | PASS | 156 tệp Git và 45 tệp dist | Không khớp giá trị bí mật trong phạm vi quét, không phát hiện nội dung sản phẩm trong gói tĩnh, audit production 0. |
| 2026-12-20 | Kho ảnh thật | Ghi, đọc và dọn một cặp WebP thử trên Neon preview | PASS | 2 GET 200 rồi 2 GET 404 | Ảnh lớn và nhỏ khớp byte, private max-age=300. Khóa ghi riêng chỉ trên Deploy Previews, chưa cấu hình Production. |
| 2026-12-20 | Quyền xem và ghi trên Preview | PR #1, Guest và phiên thật C, không giả lập | PASS | 9c0bb1f · Netlify SUCCESS | GET, POST, PATCH lần lượt trả 401 cho Guest và 403 cho Customer, chỉ có trường error và no-store. Guest giữ đích đăng nhập, C bị chặn khi vào thẳng URL, cửa hàng có 8 thẻ ở trang đầu và nút Làm mới. |
| 2026-12-20 | Phó Admin tạo bằng giao diện | PR #1, Chrome và phiên B thật | PASS | 9c0bb1f · POST 201, đọc độc lập phiên bản 1 | Tạo một mặt hàng thử riêng. Mặc định ẩn, giá null, có ảnh. C nhận 404 khi xem trực tiếp. Hiện lại bằng PATCH 200, C làm mới thấy Hỏi báo giá và WebP 16.314 byte. |
| 2026-12-20 | Sửa giá | Phó Admin nhập 125.000 ₫, Customer làm mới | PASS | 9c0bb1f · PATCH 200, version 3, priceVersion 2 | Khách thấy 125.000 ₫, khóa ảnh lớn và thu nhỏ đều không đổi. |
| 2026-12-20 | Thay ảnh | Phó Admin thay ảnh, Customer làm mới | PASS | 9c0bb1f · PATCH 200, version 4, priceVersion 2 | Khách tải đúng WebP mới 20.176 byte, cả hai khóa thay đổi, giá giữ nguyên. Không triển khai lại. |
| 2026-12-20 | Ẩn và hiện lại | Phó Admin ẩn, C làm mới, Admin chính mở lại | PASS | 9c0bb1f · hai PATCH 200, C nhận 404 | C không thấy khi tìm kiếm hoặc xem chi tiết lúc ẩn. Hai phiên quản trị cùng đọc lại bản 6, giá 125.000 ₫, đang hiện. |
| 2026-12-20 | Hai phiên sửa cùng bản | Admin chính lưu 140.000 ₫, Phó Admin lưu 135.000 ₫ từ bản 6 | PASS | 9c0bb1f · 200 rồi 409, conflict-1366.png | Hộp thoại hiển thị cả hai giá. Sau khi chọn Xem bản mới, bản nháp vẫn là 135.000 ₫. Khách thấy giá 140.000 ₫ của lần lưu thành công. |
| 2026-12-20 | Kết thúc ca thử | Phó Admin ẩn lại mặt hàng vừa tạo, C kiểm tra lần cuối | PASS | 9c0bb1f · PATCH 200, version 8, priceVersion 3 | Một sản phẩm thử duy nhất ở trạng thái ẩn. C nhận 404, danh sách công bố còn đúng 10 sản phẩm. Không sửa dữ liệu mẫu cũ. |
| 2026-12-20 | Giao diện thật | Chrome trên PR #1 ở 320, 390, 768, 1366 px | PASS | 9c0bb1f · list-ready-*.png, create-1366.png, edit-390.png, edit-1366.png | Danh sách không tràn ngang, 5/5 ảnh trên trang tải thành công ở mỗi chiều rộng. Thu gọn Netlify Drawer khi chụp danh sách. |

#### Vận hành quản lý sản phẩm

Đã đăng xuất cả hai phiên Ban Chủ nhiệm sau khi kiểm tra (DELETE 200, hai lượt kiểm tra tiếp theo đều là Guest). C vẫn dùng hồ sơ Chrome kiểm thử riêng. Khi chạy lại, luôn đối chiếu vai trò qua phiên thực trước khi ghi, kể cả khi tên cửa sổ chỉ khác nhau ở ký hiệu A/B.

- Tại menu tài khoản chọn **Quản lý sản phẩm** (`/admin/san-pham`). Dùng lại quyền `products.manage` và `productImages.manage`. Không cấp quyền sửa danh mục. Sản phẩm mới mặc định ẩn, giá trống là cần báo giá. Bấm lưu mới công bố thay đổi. Lượt lưu thứ hai từ cùng phiên bản nhận 409.
- `PRODUCT_STORAGE_WRITE` là secret riêng cho máy chủ, cùng cấu trúc, endpoint và bucket với `CLUB_STORAGE` nhưng dùng quyền ghi riêng của đúng nhánh. Chỉ đặt trên Netlify Deploy Previews. Khi phát hành phải dùng thông tin riêng của môi trường đích. Không ghi khóa vào Git. Ảnh đầu vào tối đa 2 MiB, 25 triệu pixel và 8.192 px mỗi cạnh. Ảnh WebP tối đa 1.280 px và bản nhỏ tối đa 400 px.
- Dọn cặp tệp mới khi chắc chắn lưu thất bại. Nếu mất phản hồi ngay khi COMMIT hoặc khi dọn tệp lỗi, kiểm tra cảnh báo và đối chiếu khóa với bảng product_images trước khi xử lý tệp dư. Không tự xóa ảnh cũ. Bản nháp biểu mẫu chỉ giữ trong bộ nhớ tab. Gửi lại cùng createId không tạo sản phẩm thứ hai.
- Nhật ký hồi quy cục bộ ở thư mục `BTEC-Phase7-Verification` ngoài Git, cạnh thư mục mockup. Các ca Chrome mô phỏng không thay thế nghiệm thu bằng phiên A, B và C trên Preview.

#### 6) Điều kiện qua Phase (Stop Gate)

100% hạng mục kiểm thử bắt buộc phải PASS. Cập nhật kết quả thật và bằng chứng vào bảng trên. Nếu còn lỗi hoặc thiếu bằng chứng, dừng, khắc phục và kiểm tra lại. **Dừng lại, báo cáo và chờ chủ dự án duyệt mới được sang Phase 8.**

<a id="phase-8"></a>

### Phase 8 — Giỏ hàng, yêu thích và cách ly tài khoản

#### 1) Mục tiêu & mã yêu cầu liên kết

**Liên kết** — A03, C03, C04, C05, D01 · Mục 6.2(1).

Nghiệm thu dứt điểm lỗi thứ nhất. Cả dữ liệu đã lưu và thông tin nhận hàng đang nhập phải tách giữa hai tài khoản trên cùng trình duyệt.

**Điểm dừng duyệt giao diện ngày 2026-12-20**

- [x] Chủ dự án duyệt mockup máy tính và điện thoại trước khi viết mã Phase 8. Bộ ảnh `BTEC-Phase8-Mockup` lưu ngoài Git và `dist/`.
- Đặt bộ lọc Yêu thích và nút Giỏ hàng cạnh tiêu đề Cửa hàng trên máy tính, dưới tiêu đề trên điện thoại. Số trên giỏ là tổng số đơn vị. Giỏ trượt từ bên phải trên máy tính và chiếm toàn màn hình trên điện thoại.
- Ví dụ trong mockup dùng 2 ESP32 và 1 Arduino, tạm tính 395.000 ₫. Mua ngay 2 ESP32 chỉ tính 250.000 ₫ và giữ nguyên giỏ. Sản phẩm cần báo giá có thể lưu yêu thích và xem chi tiết.
- Cả hai luồng đều cho chọn giao tận nơi hoặc nhận tại CLB. Phase 8 dừng ở bước kiểm tra thông tin. Chốt giá, tạo đơn và xuất PDF thuộc Phase 9.

#### 2) Phạm vi file/module dự kiến tạo hoặc sửa

- Thêm `favorites`, `cart_items` vào `server/db/schema.ts` và bản cập nhật trong `drizzle/`. Tạo `netlify/functions/cart.ts`, `netlify/functions/favorites.ts`, `web/src/components/CartDrawer.tsx` và `web/src/pages/Checkout.tsx`.
- Cập nhật `web/src/auth/SessionProvider.tsx`, `web/src/pages/Shop.tsx` và `web/src/components/ProductDetail.tsx`. Đối chiếu các khóa cũ trong `app.js`.
- Kiểm thử tự động tại `tests/account-isolation.test.ts`.

#### 3) Các bước triển khai cụ thể

- [x] Dùng hai tài khoản `CUSTOMER` độc lập theo đặc tả 1.2. Viết ca A đăng xuất rồi B đăng nhập cùng trình duyệt. Kiểm tra cả phản hồi chậm của A đến sau khi B đã vào. Lặp lại với phiên Google/OTP lâu dài sau khi đóng và mở lại trình duyệt.
- [x] Lưu theo ID từ phiên, ràng buộc duy nhất cho từng cặp người dùng và sản phẩm. Bỏ các khóa giỏ, yêu thích và người mua dùng chung của demo trên cùng nguồn web. Không nhập dữ liệu cũ cho người đăng nhập kế tiếp.
- [x] Thêm hoặc bỏ yêu thích, lọc đã lưu, gộp dòng trùng, đổi số lượng, xóa dòng và tính tổng tạm. Tạo giỏ trượt cạnh phải có thể thao tác bằng bàn phím.
- [x] Tạo lối “Mua ngay” giữ nguyên giỏ. Kiểm tra họ tên, điện thoại 9–15 chữ số, giao tận nơi cần địa chỉ, nhận tại CLB hiện địa điểm và ghi chú phí chưa chốt. Chỉ dùng dữ liệu tạm của phiên hiện tại.
- [x] Dừng yêu cầu cũ và xóa biểu mẫu, dữ liệu tạm, bộ nhớ đệm của tài khoản khi hết phiên hoặc đăng xuất. Bắt buộc kiểm tra phiên khi hiện lại tab hay quay lại lịch sử.

#### 4) Tiêu chí & kịch bản kiểm thử bắt buộc để qua Phase (Phase Exit Gate)

- **Tự động** — Chạy `npm run typecheck`, `npm run lint`, `npm run build` và `npm run vitest -- tests/account-isolation.test.ts`. Tất cả phải kết thúc thành công, không bỏ qua ca bắt buộc.
- **Vitest và API** — Kiểm tra đọc/ghi đúng chủ, gộp hàng, giới hạn 1–99 đơn vị/dòng và tối đa 50 dòng. Mua ngay không xóa giỏ. Phản hồi chậm, dữ liệu lưu cũ và đổi phiên không điền thông tin A vào giao diện B.
- **Mục 6.2(1) · Customer A** lưu một món, một yêu thích, nhập tên, số điện thoại và địa chỉ ở bước nhận hàng. Giữ một tab cũ, đăng xuất rồi đăng nhập **Customer B** trong cùng trình duyệt.
- **Customer B** kiểm tra giỏ, yêu thích, cả hai hình thức nhận, nút Quay lại, tải lại và chuyển sang tab cũ. Không thấy bất kỳ thông tin nào của A. Đăng nhập lại **A** phải còn giỏ và yêu thích của A. Ghi bằng chứng riêng cho hai tài khoản.

#### 5) Bảng ghi nhận kết quả test

| Ngày chạy | Hạng mục test | Lệnh / Kịch bản | Kết quả (PASS/FAIL) | Bằng chứng (log/commit) | Ghi chú |
|---|---|---|---|---|---|
| 2026-12-20 | RED phiên cũ | Vitest account-isolation | FAIL | Trước f0bef49 · task-8-report.md | Bộ lọc đã lưu trả 400 thay vì 403 khi tab và phiên khác chủ. |
| 2026-12-20 | RED cơ sở dữ liệu và máy chủ cục bộ | Vitest database-preview, dev-api | FAIL | Trước f0bef49 | Thiếu hai bảng và tuyến Vite trả 404. |
| 2026-12-20 | RED API | Vitest account-isolation | FAIL | 1/13 trước f0bef49 | Chưa có hai Function và bộ lọc theo chủ. |
| 2026-12-20 | RED giao diện | Playwright shopping | FAIL | 0/7 · red-ui.log | Chưa có chức năng giỏ, yêu thích và nhận hàng. |
| 2026-12-20 | RED thẻ, chi tiết và địa điểm | Vitest shop, club-home | FAIL | 11/16 · red-view.log | Thiếu nút thêm vào giỏ và pickup_address từ cấu hình. |
| 2026-12-20 | Kiểm tra kiểu khi tích hợp | npm run typecheck | FAIL | Khi đang thêm tham số Shop | Sau khi nối dữ liệu tài khoản, kiểm tra kiểu thành công. |
| 2026-12-20 | Kiểm tra mã lần đầu | npm run lint | FAIL | lint-1.log · ENOENT | Playwright đang dọn test-results. Loại thư mục kết quả khỏi ESLint. |
| 2026-12-20 | Hai bộ kiểm thử giao diện | Vitest shop, club-home | PASS | 16/16 · views-1.log | Thẻ, hộp thoại, thông tin CLB và địa điểm nhận hàng. |
| 2026-12-20 | Đổi tài khoản cùng trình duyệt | Playwright shop, shopping | FAIL | 17/18 · ui-1.log | Thiếu dữ liệu trang chủ trong mô phỏng sau đăng nhập. |
| 2026-12-20 | Đổi tài khoản sau khi thêm dữ liệu trang chủ | Playwright shopping | FAIL | isolation-2.log · dbg-ui.log | Quay lại đúng URL chi tiết làm hộp thoại chặn thao tác lên header. Kiểm thử cần đóng hộp thoại bằng Escape. |
| 2026-12-20 | Hai khách và phản hồi chậm | Playwright shopping | PASS | 1/1 · isolation-3.log | Tab nhận đăng xuất, khách thứ hai có giỏ và biểu mẫu riêng, khách cũ còn dữ liệu đã lưu. |
| 2026-12-20 | Hồi quy song song trình duyệt | npm run vitest | FAIL | 252/253 · vitest-1.log | Khởi tạo PGlite từ rỗng vượt 5 giây. Chạy lại tuần tự, giữ nguyên giới hạn. |
| 2026-12-20 | Hồi quy giao diện lần đầu | npm run test:e2e -- --workers=2 | PASS | 84/84 · e2e-1.log | Trước khi thêm các ca biên. |
| 2026-12-20 | RED các ca bổ sung | Playwright shopping | FAIL | 1/4 · red-extra.log | Back cùng trang chưa kiểm tra lại phiên, hàng ẩn vẫn tính 0, mở bộ lọc trước khi ghi xong. |
| 2026-12-20 | Lượt kiểm tra sửa ca biên | Playwright shopping | FAIL | 8/9 · e2e-rc.log | Hai bộ chặn mạng mô phỏng cùng xử lý một lượt gọi. Chuyển trì hoãn vào chính bộ xử lý yêu thích. |
| 2026-12-20 | Bộ lọc và hồi quy Chrome | Playwright | PASS | 1/1 · saved-fixed.log và 86/86 · e2e-final.log | Chặn lọc trong khi ghi. Tái xác thực khi Back, chờ phản hồi muộn và kiểm tra tab cũ trước điều hướng mới. |
| 2026-12-20 | Migration 0002 trên Neon Preview | Đối chiếu CLI với neon.branch_id, so hash và thời điểm hai bản cũ, chạy Drizzle migrator | PASS | f0bef49 · 2 → 3 migration | Chỉ tạo cart_items và favorites trong public. Hai bảng có 0 dòng ngay sau khi tạo. Không nạp lại mẫu. |
| 2026-12-20 | Guest trên Deploy Preview | GET giỏ, yêu thích, lọc saved, POST giỏ, PUT yêu thích | PASS | 54a97a8 · PR #1 | 5/5 trả 401, chỉ có error và Cache-Control no-store. |
| 2026-12-20 | Phiên C thật, ID không khớp | GET giỏ, yêu thích, danh sách đã lưu | PASS | 54a97a8 · preview.log | 3/3 trả 403, không trả dữ liệu khách. |
| 2026-12-20 | Giới hạn ghi trên Preview | Từ 98 ESP32 gửi hai POST đồng thời, thử PUT từ số lượng cũ | PASS | 54a97a8 · preview.log | Trả 200 và 409, giỏ có 99. PUT cũ trả 409. Xóa dòng thử trước khi chạy UI. |
| 2026-12-20 | C03–C05, D01 trên Preview | Chrome C thật, thêm hai ESP32 và một Arduino, lưu hai yêu thích, Mua ngay hai ESP32 | PASS | 54a97a8 · preview.log | Giỏ 2 dòng, 3 đơn vị, 395.000 ₫. Mua ngay 250.000 ₫, giữ nguyên giỏ. Xác nhận tên, địa điểm CLB và phí giao chưa tính. |
| 2026-12-20 | RED mất phản hồi sau khi bỏ lưu | Playwright shopping | FAIL | red-retry.log | Số đếm về 0 nhưng còn 1 thẻ khi tải lại. |
| 2026-12-20 | Tải lại khi mất phản hồi | Playwright shopping | PASS | green-retry.log · 1/1 | Tải lại cả bộ lọc và ID đã lưu. |
| 2026-12-20 | Đối chiếu giỏ và ảnh ở 390 px | Playwright shopping | FAIL | red-fit.log | Thành tiền xuống dòng. Ảnh rộng bị cắt trong thẻ hoặc hộp thoại. |
| 2026-12-20 | Giỏ và ảnh sau căn chỉnh | Playwright shopping | PASS | green-fit.log · 1/1 | Thành tiền nằm cùng hàng, giữ toàn bộ ảnh. |
| 2026-12-20 | TypeScript | npm run typecheck | PASS | 3b36f70 · types-release.log | Mã thoát 0. |
| 2026-12-20 | ESLint | npm run lint | PASS | 3b36f70 · lint-release.log | Mã thoát 0, không cảnh báo. |
| 2026-12-20 | Bản dựng | npm run build | PASS | 3b36f70 · build-release.log | Vite xuất dist, không đóng gói dữ liệu giỏ riêng. |
| 2026-12-20 | API cách ly tài khoản | npm run vitest -- tests/account-isolation.test.ts | PASS | 3b36f70 · isolation-release.log · 15/15 | PGlite với phiên mô phỏng. Kiểm tra đúng chủ, quyền, Origin, giới hạn 50 dòng, 1–99 đơn vị, trùng, xung đột, ẩn sản phẩm/danh mục và giá trống. |
| 2026-12-20 | Hồi quy toàn bộ | npm run vitest | PASS | 3b36f70 · vitest-release.log · 253/253 | 16 tệp, không bỏ qua ca nào. |
| 2026-12-20 | Chrome cục bộ | npm run test:e2e -- --workers=2 | PASS | 3b36f70 · e2e-release.log · 87/87 | Gồm 10 ca shopping, cả hai phương thức nhận, dữ liệu chậm, hai tab, đổi khách, Back, tải lại, bàn phím và các cỡ 320, 390, 768, 1366 px. |
| 2026-12-20 | Kiểm tra bí mật và Git | So khớp nội dung tệp Git, tệp mới và dist với giá trị cấu hình cục bộ dài từ 20 ký tự, kiểm tra tên tệp, git diff --check | PASS | 3b36f70 · 214 tệp, 0 khớp | Không in giá trị. Kiểm thử foundation xác nhận hai quy tắc hạn mức và gói tĩnh không chứa mã demo hoặc dữ liệu riêng đã liệt kê. |
| 2026-12-20 | Khách thứ nhất (C) trên Preview | Mở lại Chrome, vào giỏ, nhập đủ bốn trường, đổi cách nhận rồi đăng xuất | PASS | 3b36f70 · preview.log | 3 đơn vị và 2 yêu thích được giữ sau khi mở lại. Dữ liệu nhận hàng thử không lưu trong localStorage hay sessionStorage. Đăng xuất trả 200. |
| 2026-12-20 | Lần đầu chờ khách thứ hai (D) | C đăng xuất, chờ D nhập OTP | FAIL | Cửa sổ kiểm thử đóng khi chờ đăng nhập | Mở lại đúng hồ sơ Chrome kiểm thử. Lượt này chưa chứng minh được tab cũ xuyên suốt C → D. |
| 2026-12-20 | Khách thứ hai (D) trên Preview | Đăng nhập OTP cùng hồ sơ Chrome, kiểm tra hai cách nhận | PASS | 3b36f70 · preview.log | Giỏ 0, yêu thích 0. Không hiện tên thử, số điện thoại, địa chỉ và ghi chú của C. |
| 2026-12-20 | Quay lại và tải lại lần đầu với D | Chờ bộ đếm khi quay lại từ trang tài khoản | FAIL | Chrome hết thời gian chờ | Chưa xác định nguyên nhân trong lượt này. Kiểm tra lại riêng với URL cửa hàng và URL chi tiết. |
| 2026-12-20 | D mở lại Chrome và hai tab | Quay lại cửa hàng, tải lại, mở tab thứ hai, điền dữ liệu thử của D, đăng xuất | PASS | 3b36f70 · preview.log | Phiên D còn hiệu lực sau khi mở lại. Hai tab đều có giỏ và yêu thích rỗng. Cả hai cách nhận đều sạch. Đăng xuất trả 200. |
| 2026-12-20 | D → C với hai tab đang mở | C vào lại bằng OTP, kiểm tra phiên, chuyển sang tab cũ của D và kiểm tra hai cách nhận | PASS | 3b36f70 · preview.log | Hai ID Customer khác nhau. Phiên C gửi ID D đến API giỏ bị từ chối 403. Cả hai tab có 3 đơn vị và 2 yêu thích của C, tạm tính 395.000 ₫. Không còn bản nháp D. C và D là hai khách tương ứng với A và B trong kịch bản, không dùng tài khoản quản trị. |
| 2026-12-20 | RED phân trang khi bỏ yêu thích | Bỏ mục duy nhất trên trang 2, máy chủ đã xử lý nhưng mất phản hồi, bấm Tải lại | FAIL | red-pagination.log | Mong đợi 8 thẻ, thực tế 0. Cần tải trang đầu khi đồng bộ lại bộ lọc. |
| 2026-12-20 | Hồi quy sau sửa phân trang | npm run vitest | FAIL | 252/253 · vitest-gate.log | Ca tạo 10 bảng trên PGlite vượt 5 giây khi đang kiểm tra Chrome thật. Chạy lại sau khi đóng trình duyệt, giữ nguyên giới hạn và toàn bộ kiểm tra. |
| 2026-12-20 | Kiểm tra mã và đóng gói | npm run typecheck, npm run lint, npm run build | PASS | 2a886ef · types-accept.log, lint-accept.log, build-accept.log | Cả ba lệnh trả 0. Vite xuất index-ibfxnMnr.js. |
| 2026-12-20 | Cách ly tài khoản và hồi quy | npm run vitest -- tests/account-isolation.test.ts và npm run vitest | PASS | 2a886ef · isolation-accept.log, vitest-accept.log | 15/15 ca riêng, 253/253 ca toàn bộ trong 16 tệp, không bỏ qua ca nào. |
| 2026-12-20 | E2E sau sửa phân trang | npm run test:e2e -- --workers=2 | PASS | 2a886ef · e2e-accept.log · 88/88 | 11 ca shopping. Sau khi mất phản hồi bỏ mục cuối trang 2, Tải lại hiển thị đủ 8 thẻ, không còn trang 2/1. Ca hai khách, hai tab và phản hồi muộn cũng đạt. |
| 2026-12-20 | Deploy Preview và Guest sau sửa | Đối chiếu gói JS, GET giỏ, yêu thích, danh sách lưu, POST giỏ, PUT yêu thích | PASS | 2a886ef · Netlify SUCCESS trên PR #1 | Gói JS đúng bản dựng cục bộ. 5/5 yêu cầu trả 401, chỉ có trường error và Cache-Control no-store. |
| 2026-12-20 | C sau khi khởi động lại Chrome | Kiểm tra lại dữ liệu sau OTP, nhận tại CLB với Mua ngay và giao tận nơi từ giỏ | PASS | 2a886ef · preview.log · 17 ảnh | 3 đơn vị và 2 yêu thích sau khi mở lại. Giỏ và biểu mẫu vừa khung 320, 390, 768, 1366 px. Ảnh trong vùng nhìn đều tải được. Mua ngay 250.000 ₫ giữ nguyên 2 dòng giỏ. |
| 2026-12-20 | Điều hướng từ liên kết chi tiết | Vào Mua ngay từ URL có ID sản phẩm, đi đến tài khoản, Quay lại rồi đóng hộp thoại và tải lại | PASS | 2a886ef · Chrome C trên Preview | Đúng hộp thoại chi tiết, đóng bằng Escape, số lượng vẫn là 3 sau tải lại. |
| 2026-12-20 | Cập nhật và dọn dữ liệu thử của C | Kiểm tra đúng 2 dòng và 2 yêu thích đã tạo, giảm và tăng số lượng, xóa bằng giao diện điện thoại | PASS | 2a886ef · preview.log | Tạm tính 395.000 → 270.000 → 395.000 ₫. Hai PUT và bốn DELETE trả 200. Đọc lại API xác nhận giỏ 0 và yêu thích 0 như ban đầu. Không tạo đơn. |
| 2026-12-20 | RED đối chiếu mockup | Kiểm tra vị trí giỏ máy tính và trạng thái yêu thích trống trên điện thoại | FAIL | red-mockup.log · 0/2 | Giỏ che một phần thanh điều hướng ở 1366 px. Bộ lọc vẫn hiện khi chưa có yêu thích ở 390 px. |
| 2026-12-20 | Căn chỉnh theo mockup | Chạy lại hai ca giao diện | PASS | green-mockup.log · 2/2 | Giỏ nằm ngay dưới thanh điều hướng ở 1366 × 844, đóng bằng nền và trả tiêu điểm. Khi yêu thích trống trên điện thoại, ẩn bộ lọc và cho nút quay lại chiếm chiều rộng khung. |
| 2026-12-20 | Toàn bộ mã sau căn chỉnh | npm run typecheck, npm run lint, npm run build | PASS | ed86d3f · types-layout.log, lint-layout.log, build-layout.log | Cả ba lệnh trả 0. Vite xuất index-xPm8qkZc.js và index-CZKwPSUM.css. |
| 2026-12-20 | Vitest sau căn chỉnh | npm run vitest -- tests/account-isolation.test.ts và npm run vitest | PASS | ed86d3f · isolation-layout.log, vitest-layout.log | 15/15 riêng, 253/253 toàn bộ trên 16 tệp. |
| 2026-12-20 | Playwright sau căn chỉnh | npm run test:e2e -- --workers=2 | PASS | ed86d3f · e2e-layout.log | 90/90, gồm 13 ca shopping. Bộ thử cục bộ dùng dữ liệu mô phỏng để tái hiện mất phản hồi và chuyển tài khoản. |
| 2026-12-20 | Xác nhận bản mới trên Deploy Preview | Guest và C sau khi đóng, mở lại Chrome | PASS | ed86d3f · PR #1 OPEN, Netlify SUCCESS · preview.log | JS trùng bản dựng. Guest trả 401 và no-store cả 5 yêu cầu. C xem được giỏ. Đáy thanh điều hướng và đỉnh giỏ cùng ở 89 px trên máy tính. Đóng từ vùng nền trả tiêu điểm về nút Giỏ hàng. |
| 2026-12-20 | Giao diện và trạng thái cuối của C | Chụp giỏ trống, yêu thích trống, thử lại đúng 2 dòng mẫu, kiểm tra ảnh và dọn dữ liệu thử | PASS | ed86d3f · BTEC-Phase8-Verification.zip · 20 PNG | Giỏ tạm tính 395.000 ₫. Chỉ dọn 2 dòng thử vừa tạo. Đọc lại 2 API đều trả danh sách trống, không tạo đơn. 15 ảnh ở 2a886ef và 5 ảnh ở ed86d3f. Ảnh và log nằm ngoài Git, trường tên người nhận đã được che khi chụp. |
| 2026-12-20 | Kiểm tra bí mật sau căn chỉnh | Quét tệp Git, tệp mới và dist với giá trị cấu hình cục bộ dài từ 20 ký tự và kiểm tra tên tệp | PASS | ed86d3f · 214 tệp, 0 khớp | Không in giá trị. Không đưa ảnh kiểm thử, hồ sơ Chrome hoặc log vào kho. |

#### 6) Điều kiện qua Phase (Stop Gate)

100% hạng mục kiểm thử bắt buộc phải PASS. Cập nhật kết quả thật và bằng chứng vào bảng trên. Nếu còn lỗi hoặc thiếu bằng chứng, dừng, khắc phục và kiểm tra lại. **Dừng lại, báo cáo và chờ chủ dự án duyệt mới được sang Phase 9.**

<a id="phase-9"></a>

### Phase 9 — Chốt giá, tạo đơn và xuất PDF tiếng Việt

#### 1) Mục tiêu & mã yêu cầu liên kết

**Liên kết** — D01, D02, D03, G01 (đọc chi tiết) · Mục 5.b, 6.2(2).

Nghiệm thu dứt điểm lỗi thứ hai. Mức giá khách đồng ý phải khớp từng dòng trên đơn đã lưu và PDF.

**Điểm dừng duyệt giao diện trước khi triển khai**

- [x] Chủ dự án duyệt mockup máy tính, điện thoại và mẫu phiếu A4. Lưu bộ ảnh `BTEC-Phase9-Mockup` ngoài Git và `dist/`. Ảnh dùng dữ liệu minh họa, không phải bằng chứng kiểm thử.
- Bộ duyệt ngày 2026-12-20 gồm 8 ảnh. Ảnh 01–03 thể hiện luồng đặt qua giỏ trên máy tính, ảnh 04–05 là luồng chính và lỗi trên điện thoại, ảnh 06 là phiếu A4, ảnh 07 là Mua ngay và nhận tại CLB trên hai kích thước, ảnh 08 là các thông báo lỗi trên máy tính.
- Giữ biểu mẫu nhận hàng của Phase 8 cho giỏ và Mua ngay. Ghi rõ đây là bản dùng thử, CLB sẽ liên hệ để xác nhận. Hiển thị phí giao chưa chốt riêng ngoài tổng tiền hàng.
- Nếu giá thay đổi, hiển thị từng dòng chênh lệch, giá cũ, giá mới và tổng mới. Cho sửa giỏ, bỏ đặt hoặc xác nhận giá mới. Với Mua ngay, cho quay lại sản phẩm. Nếu hàng bị ẩn hoặc cần báo giá, chặn gửi cho đến khi loại hàng không hợp lệ.
- Khi chưa nhận được phản hồi, giữ thông tin đã nhập trong phiên và kiểm tra lại cùng mã lần đặt. Sau khi lưu, hiển thị mã đơn, thời điểm, **Chờ xác nhận** và nút tải phiếu. Lỗi PDF chỉ cho thử tạo lại tệp từ dữ liệu đã lưu.
- Phiếu ghi rõ chưa chứng minh thanh toán. Chỉ che thông tin cá nhân trên ảnh minh họa và bằng chứng. Phiếu tải về của chủ đơn phải có đủ thông tin theo D03. Phase 9 đối chiếu với API đọc chi tiết của Admin và Phó Admin. Giao diện xử lý đơn thuộc Phase 10.

#### 2) Phạm vi file/module dự kiến tạo hoặc sửa

- Bổ sung `orders` và `order_items` trong `server/db/schema.ts` và `drizzle/`. Tạo `server/orders/create.ts`, `netlify/functions/orders.ts`, phần đọc đơn của `netlify/functions/admin-orders.ts` và `web/src/orders/receipt.ts`.
- Cập nhật `web/src/pages/Checkout.tsx`. Tạo `web/src/pages/OrderSuccess.tsx` và thêm phông hỗ trợ tiếng Việt tại `web/src/orders/fonts/`.
- Kiểm thử tự động tại `tests/order-price.test.ts`.

#### 3) Các bước triển khai cụ thể

- [x] Viết kiểm thử giá thay đổi giữa lúc xem và lúc gửi, hàng bị ẩn, mất mạng sau khi ghi và bấm hai lần.
- [x] Kiểm tra độc lập mọi trường nhận hàng, mã sản phẩm và số lượng. Tra lại giá và phiên bản trong giao dịch, khóa dòng hoặc kiểm tra phiên bản lúc ghi. Không dùng tổng tiền do trình duyệt quyết định.
- [x] Nếu thay đổi, hiển thị giá cũ, giá mới và tổng mới, để khách bỏ đặt hoặc xác nhận lại. Hàng ẩn hay cần báo giá phải được loại khỏi đơn trước khi tiếp tục.
- [x] Lưu một đơn `PENDING` và các dòng hàng cùng giao dịch. Cố định tên, giá nguyên theo đồng, số lượng, ghi chú và thông tin nhận hàng. Khóa lần gửi theo tài khoản. Chỉ dọn các dòng thực sự mua từ giỏ sau khi lưu.
- [x] Dùng jsPDF tạo phiếu từ đúng phản hồi đã lưu, gồm mã, thời điểm, thông tin CLB, người nhận, cách nhận, từng dòng, ghi chú và tổng. Nhúng phông tiếng Việt. Cho thử tải lại nếu lỗi tạo tệp, không gửi lại đơn.
- [x] Cho nhân sự quản trị đọc chi tiết đã lưu để đối chiếu với PDF. Chưa yêu cầu trang lịch sử của P1.

#### 4) Tiêu chí & kịch bản kiểm thử bắt buộc để qua Phase (Phase Exit Gate)

- **Tự động** — Chạy `npm run typecheck`, `npm run lint`, `npm run build` và `npm run vitest -- tests/order-price.test.ts`. Tất cả phải kết thúc thành công, không bỏ qua ca bắt buộc.
- **Vitest và API** — Kiểm tra không tạo đơn hay dòng mồ côi khi xung đột, giao dịch lỗi hoặc giá cũ. Gửi lại cùng mã và nội dung trả cùng đơn, mã trùng khác nội dung bị từ chối. Kiểm tra dữ liệu đưa vào PDF giống bản lưu. API khách từ chối đọc phiếu của người khác.
- **Mục 6.2(2) · Customer A** chọn một món giá **120.000 ₫**. **Phó Admin** đổi thành **160.000 ₫** khi A đang nhập thông tin. A gửi lần đầu, phải thấy giá chênh và **0 đơn mới**. Hủy lần xác nhận cũng để nguyên 0 đơn.
- **A** đồng ý giá mới, gửi hai lần hoặc thử lại sau gián đoạn. Chỉ có **1 mã đơn**, giá dòng, tổng, dữ liệu API **Admin** và PDF đều là **160.000 ₫**. Kiểm tra cả giao hàng và nhận tại CLB, tên có dấu, ký hiệu ₫, nhiều trang, không lộ số điện thoại trong tên tệp.

#### 5) Bảng ghi nhận kết quả test

| Ngày chạy | Hạng mục test | Lệnh / Kịch bản | Kết quả (PASS/FAIL) | Bằng chứng (log/commit) | Ghi chú |
|---|---|---|---|---|---|
| 2026-12-20 | RED API và định tuyến | Vitest đơn, schema và máy chủ cục bộ | FAIL | api-red.txt, api-red-routes.txt | Lần đầu 3 lỗi trên 13 ca, sau đó 10 lỗi trên 21 ca khi chưa có đủ bảng, hàm và đường dẫn. |
| 2026-12-20 | RED dữ liệu không hợp lệ | Thử ký tự không hiển thị | FAIL | api-red-invisible.txt · 9/10 | API từng trả 201 thay vì 400. |
| 2026-12-20 | Giao dịch và phân quyền | Chạy lại bộ đơn hàng và các nhóm liên quan | PASS | b896c78 · api-green-orders.txt, api-green.txt | 10/10 riêng và 89/89 trên 5 nhóm. Kiểm tra giá, phiên bản, khóa theo chủ, giỏ, đơn trùng, giao dịch lỗi và quyền đọc. |
| 2026-12-20 | RED hạn mức và điểm nhận | Đặt khi thiếu điểm nhận, 16 lần xung đột trong một phút | FAIL | api-review-red.txt · 9/11 | Phản hồi 503 thay vì 422 và 409 thay vì 429. |
| 2026-12-20 | Hạn mức dùng chung | Chạy lại khi sửa kiểm tra điểm nhận và đếm lần gửi trong PostgreSQL | PASS | 8196e38 · api-review-green-orders.txt, api-review-green.txt | 11/11 và 149/149. Mỗi tài khoản tối đa 15 lần gửi hợp lệ về cấu trúc trong cửa sổ 60 giây và 5 đơn mới trong 60 giây. Gửi lại đúng đơn đã lưu được đọc lại. Netlify giữ hai quy tắc xác thực. |
| 2026-12-20 | RED PDF | Kiểm tra nội dung trước khi tạo module, kiểm tra kết xuất và ngắt trang | FAIL | receipt-red.log, receipt-render-red.log, receipt-boundary-red.log | 0/3 khi thiếu module. Sau đó phát hiện chữ trùng màu nền và ghi chú ngắn bị tách trang với tên sản phẩm dài. |
| 2026-12-20 | Phiếu A4 và phân trang | Đọc PDF và kiểm tra tệp tải bởi trình duyệt | PASS | 2d22f2f · receipt-final.log, receipt-render-green.log, receipt-browser.log, receipt-browser-check.log | 4/4. Năm phiếu mẫu có 36 trang A4, gồm phiếu 50 dòng dài có 28 trang. jsPDF và phông được tải khi cần xuất tệp. |
| 2026-12-20 | RED ký hiệu linh kiện | Trích chữ từ PDF | FAIL | receipt-symbols-red.log · 4/6 | Mất ký hiệu ngoài bộ chữ. |
| 2026-12-20 | Ký hiệu linh kiện | Đọc lại PDF bằng unpdf | PASS | 95090aa · receipt-symbols-green.log · 6/6 | In µ và Ohm cho hai đơn vị, ký tự khác nếu phông thiếu thì in mã Unicode. |
| 2026-12-20 | RED giao diện ban đầu | Playwright đặt qua giỏ và Mua ngay | FAIL | red-orders-ui.log, red-ui-rerun.log, green-ui.log | 0/8 do thiếu dữ liệu giả lập ở chân trang, 0/2 khi chưa có nút đặt, sau đó 17/21 do nút kiểm tra lặp, chờ PDF và phần tử bị thay khi tải lại. |
| 2026-12-20 | Thử lại và giữ phiên | Playwright đơn hàng và mua sắm | PASS | ui-2.log · 21/21 | Đã sửa các lỗi ban đầu và xác nhận thử tải lại PDF không tạo thêm đơn. |
| 2026-12-20 | RED giỏ hỗn hợp | Hàng đổi giá cùng hàng ẩn, báo giá và lỗi khi đổi cách nhận | FAIL | red-ui-mixed.log · 0/2 | Thông báo chưa phân biệt từng dòng và còn giữ lỗi cũ. |
| 2026-12-20 | Sửa hiển thị và đổi cách nhận | Chạy lại nhóm đơn | PASS | rc-0.log · 10/10 | Hiển thị theo từng dòng, chặn xác nhận khi không đủ giá, xóa lỗi cũ khi đổi cách nhận. |
| 2026-12-20 | Hồi quy Vitest lần đầu | npm run vitest | FAIL | rc-5.log · 267/268 | Một ca khởi động PostgreSQL cục bộ vượt 5 giây khi nhiều tiến trình chạy đồng thời. |
| 2026-12-20 | Giới hạn đồng thời | Vitest dùng 3 worker, giữ nguyên thời hạn từng ca | PASS | verify-4.log, verify-5.log, final-5.log, final-6.log | 268/268 rồi 270/270 Vitest, hai lần 100/100 Playwright. |
| 2026-12-20 | RED sau rà soát | Kiểm tra Esc, nút đóng, bỏ đặt, Back cùng tài liệu, đổi điểm nhận, hủy tải logo | FAIL | dismiss-red-0.log, review-red-unit.log, review-red-ui.log | 0/2 khi đóng cảnh báo, 14/18 Vitest và 8/13 Playwright. Có thể bấm gửi giỏ lỗi lần nữa hoặc mất mã lần đặt khi Back. |
| 2026-12-20 | Hồi quy sau sửa | Chạy lại đơn, phiếu và mua sắm | FAIL | review-green-2.log, review-green-3.log | 18/18 Vitest, 22/26 Playwright. Bốn ca cũ còn kỳ vọng gửi địa chỉ rỗng khi chọn nhận tại CLB. Đã chuyển sang so sánh địa điểm khách thấy với cấu hình máy chủ đang khóa. |
| 2026-12-20 | Kiểm tra tĩnh và đóng gói | npm run typecheck, npm run lint, npm run build | PASS | d0f6ad0 · gate-0.log đến gate-2.log | Ba lệnh kết thúc với mã 0. |
| 2026-12-20 | Đơn, PDF và toàn bộ Vitest | npm run vitest -- tests/order-price.test.ts, npm run vitest -- tests/receipt.test.ts, npm run vitest | PASS | d0f6ad0 · gate-3.log đến gate-5.log | 11/11, 7/7 và 271/271 trên 18 tệp. |
| 2026-12-20 | Hồi quy trình duyệt | npm run test:e2e -- --workers=2 | PASS | d0f6ad0 · gate-6.log | 103/103. Gồm 13 ca đơn hàng, các chiều rộng 320, 390, 768, 1366 px, đổi giá, mất phản hồi, chuyển chủ, quay lại và tải lại PDF. |
| 2026-12-20 | An toàn bản dựng | Quét 187 tệp trong kho và 50 tệp dist, npm audit --omit=dev | PASS | d0f6ad0 · 237 tệp, 0 khớp, 0 cảnh báo production | So tên tệp và giá trị cấu hình cục bộ dài từ 20 ký tự. Không ghi giá trị vào log. |
| 2026-12-20 | Neon Preview | Đối chiếu CLI và nhánh kết nối trực tiếp, sao lưu mã hóa trước migration, kiểm tra lịch sử Drizzle | PASS | 0003, 0004 · PostgreSQL 18 | Khớp mã băm và mốc thời gian 3 migration cũ rồi cả 5 sau khi áp dụng. 12 bảng public, 0 đơn và 0 dòng hàng trước nghiệm thu. |
| 2026-12-20 | Deploy Preview và Guest | GET /cua-hang, GET và POST /api/orders, GET /api/admin-orders | PASS | d0f6ad0 · PR #1 OPEN, Netlify SUCCESS | Bản JS trùng bản dựng. Trang trả 200. Ba yêu cầu API trả 401, no-store, nosniff, same-origin, không trả đơn. |
| 2026-12-20 | Preview · giá khi đang nhập | C chọn từ giỏ giá 120.000 ₫, Phó Admin đổi thành 160.000 ₫ bằng API quản trị | PASS | d0f6ad0 · preview.log, preview-form và preview-change | 409. Màn hình ghi giá cũ, giá mới, tăng 40.000 ₫ và tổng 160.000 ₫. Đóng bằng Esc rồi truy vấn Neon Preview thấy 0 đơn, 0 dòng. |
| 2026-12-20 | Preview · mô phỏng mất phản hồi | Gửi đồng thời khi C đồng ý giá mới, chủ động ngắt phản hồi về trình duyệt | FAIL | preview.log · không thu đủ hai mã HTTP ở lần đầu | Công cụ thử dừng ở bước kiểm tra kết quả cặp yêu cầu. Neon có đúng 1 đơn PENDING, 1 dòng giá 160.000 ₫. Không kết luận cặp mã 201 và 200 từ lần này. |
| 2026-12-20 | Preview · khôi phục sau gián đoạn | C dùng Kiểm tra lại đơn, cùng lúc gửi lại cùng nội dung và mã lần đặt | PASS | preview.log · HTTP 200 và 200 | Hai phản hồi cùng một đơn, giao diện hiển thị Chờ xác nhận và 160.000 ₫. Giỏ trở về trống. |
| 2026-12-20 | Preview · kiểm tra giao tận nơi | Đếm sau khi khôi phục đơn, đối chiếu chi tiết và phiếu | PASS | d0f6ad0 · preview.log, đối chiếu trực tiếp Neon | Đúng 1 mã đơn và 1 dòng sau mọi lượt thử lại. Đơn giá, thành tiền và tổng trên phiếu đều là 160.000 ₫. |
| 2026-12-20 | Preview · Mua ngay và nhận tại CLB | Hai POST đồng thời cùng mã lần đặt và nội dung | PASS | d0f6ad0 · preview.log · HTTP 201 và 200 | Hai phản hồi trả cùng đơn thứ hai, đúng địa điểm đã xem. Giỏ C vẫn trống. |
| 2026-12-20 | Preview · đọc và tải PDF hai cách nhận | C đọc đơn của mình, A và B đọc chi tiết quản trị, A đọc với tư cách khách khác, C vào API quản trị | PASS | preview.log · 200, 200, 200, 404, 403 cho cả hai đơn | Ba bản trả về trùng nội dung. Tệp tải chỉ mang mã đơn. Đọc lại 8 trường trên mỗi phiếu, tiếng Việt đủ dấu, ký hiệu ₫ và ba vị trí số tiền trùng bản lưu. |
| 2026-12-20 | Kiểm tra trước khôi phục dữ liệu mẫu | So phiên bản lưu trong công cụ thử | FAIL | preview.log · kiểm tra cục bộ dừng trước khi ghi | Biến kiểm thử còn mang phiên bản 1. Đọc lại API, xác nhận đang ở phiên bản 3 và giá 160.000 ₫ rồi mới tiếp tục. |
| 2026-12-20 | Preview · khôi phục mẫu và kiểm tra giá đã chốt | B trả giá về 125.000 ₫, khôi phục nhãn mẫu trên đúng dòng và phiên bản, đọc lại API và PDF | PASS | preview.log · 2 mã, 2 dòng, 2 đơn PENDING | ESP32 là dữ liệu mẫu, phiên bản sản phẩm và giá đều tăng từ 1 lên 4. Hai đơn mỗi đơn một sản phẩm giá 160.000 ₫. Phiếu nhận tại CLB tải lại sau khi khôi phục vẫn giữ giá đã chốt. Giữ hai đơn thử để đối chiếu, không gửi yêu cầu giao hàng. |
| 2026-12-20 | Preview · bố cục | Chrome ở 320, 390, 768, 1366 px | PASS | preview.log · BTEC-Phase9-Verification.zip | Biểu mẫu giao tận nơi, hộp thoại đổi giá, xác nhận đơn và nhận tại CLB đều không tràn ngang. Bộ gửi kèm ngoài Git gồm 8 ảnh chụp 390 và 1366 px đã ẩn biểu tượng tài khoản và mã đơn, cùng 2 PDF minh họa từ dữ liệu thử cục bộ. |

#### 6) Điều kiện qua Phase (Stop Gate)

100% hạng mục kiểm thử bắt buộc phải PASS. Cập nhật kết quả thật và bằng chứng vào bảng trên. Nếu còn lỗi hoặc thiếu bằng chứng, dừng, khắc phục và kiểm tra lại. **Dừng lại, báo cáo và chờ chủ dự án duyệt mới được sang Phase 10.**

<a id="phase-10"></a>

### Phase 10 — Tiếp nhận và xử lý đơn hàng

#### 1) Mục tiêu & mã yêu cầu liên kết

**Liên kết** — D04, G01 · Mục 3.d, 5.b, 6.2(2).

Hai vai trò quản trị tra cứu, xác nhận và kết thúc đơn theo quy trình P0.

**Điểm dừng duyệt giao diện trước khi lập trình**

- [x] Chủ dự án đã duyệt bộ 7 ảnh ngày 2026-12-20 trong `BTEC-Phase10-Mockup`, lưu ngoài Git và `dist/`. Tên, số liên hệ, mã đơn và giá trong ảnh là dữ liệu minh họa. Bộ ảnh không dùng để chứng minh kết quả kiểm thử.
- Ảnh 01–02 và 03–04 lần lượt minh họa danh sách và chi tiết đơn trên máy tính và điện thoại. Máy tính dùng bảng, điện thoại dùng thẻ. Hiển thị 5 đơn mỗi trang, tìm theo mã, tên, điện thoại hoặc địa chỉ kết hợp bộ lọc trạng thái. Khi quay lại danh sách hoặc bấm **Làm mới**, giữ bộ lọc và trang đang xem nếu còn hợp lệ.
- Mở chi tiết để xem số điện thoại, cách nhận, địa điểm và ghi chú. **Gọi điện** hoặc **Sao chép số** để liên hệ Zalo thủ công. Giữ trạng thái chờ nếu chưa liên hệ được. Giá và tổng lấy từ đơn đã chốt ở Phase 9.
- Ảnh 05–06 minh họa xác nhận đơn, hoàn thành, hủy và cảnh báo khi người khác đã cập nhật đơn. Tải lại dữ liệu trước khi thao tác tiếp, không ghi đè thay đổi mới.
- Ảnh 07 minh họa thao tác sau xác nhận và hai trạng thái kết thúc. Đơn đang chờ hoặc đã xác nhận có thể hủy sau bước xác nhận thao tác. Đơn hoàn thành hoặc đã hủy chỉ cho xem lại. Không sửa tiền hoặc xóa đơn.
- Đã kiểm tra thêm lúc tải, danh sách trống, không có kết quả, lỗi mạng và mất quyền. Phase 10 dùng nút **Làm mới**. Lịch kiểm tra 60 giây thuộc Phase 13.

#### 2) Phạm vi triển khai

- Tạo `server/orders/status.ts`, `web/src/admin/Orders.tsx` và `web/src/admin/OrderDetail.tsx`.
- Mở rộng `netlify/functions/admin-orders.ts` và cập nhật `server/auth/permissions.ts`. Dùng dữ liệu chốt ở Phase 9.
- Mở rộng ràng buộc trạng thái qua `drizzle/0005_order_status.sql`. Đồng bộ nhãn trạng thái trên trang đặt hàng, PDF và giao diện quản trị.
- Kiểm thử tại `tests/order-operations.test.ts`, các nhóm giá, PDF, OAuth và Playwright trong `tests/e2e/`.

#### 3) Các bước triển khai cụ thể

- [x] Viết ca kiểm tra chuyển trạng thái, lọc kết hợp và thao tác cạnh tranh giữa hai người trực.
- [x] Phân trang và lọc trên máy chủ theo mã, tên, điện thoại, địa chỉ và trạng thái. Hiện thông tin cần liên hệ, mặt hàng, tổng và cách nhận.
- [x] Cho phép chờ xác nhận → đã xác nhận → hoàn thành, hoặc hủy đơn chưa hoàn thành sau xác nhận. Giữ chờ khi chưa liên hệ được, khóa trạng thái kết thúc.
- [x] Mô tả bước gọi hoặc nhắn Zalo thủ công. Không gửi tới người thật trong buổi thử. Từ chối sửa tiền, xóa đơn hoặc ghi đè phiên bản mới.
- [x] Bổ sung **Làm mới** để tải lại dữ liệu theo bộ lọc. Phase 13 dùng cùng cơ chế đọc cho lịch 60 giây.

#### 4) Tiêu chí & kịch bản kiểm thử bắt buộc để qua Phase (Phase Exit Gate)

- **Tự động** — Chạy `npm run typecheck`, `npm run lint`, `npm run build` và `npm run vitest -- tests/order-operations.test.ts`. Tất cả phải kết thúc thành công, không bỏ qua ca bắt buộc.
- **Vitest và API** — Kiểm thử API bằng đơn nhiều trang, trạng thái hợp lệ và không hợp lệ, quyền Customer, bỏ qua cập nhật cũ, chặn thay giá sau chốt. Chạy lại ca giá Phase 9 và so cả giao diện quản trị.
- **Phó Admin** tìm đơn bằng số liên hệ giả, mô phỏng xác nhận qua điện thoại hoặc Zalo. **Admin chính** bấm Làm mới, xem tổng và hoàn thành đơn.
- **Admin chính** hủy một đơn khác và mở lại để xác nhận lịch sử còn nguyên. **Customer** không thấy danh sách đơn quản trị. Kiểm tra hai người thao tác cùng lúc không làm mất thay đổi.

#### 5) Bảng ghi nhận kết quả test

| Ngày chạy | Hạng mục test | Lệnh / Kịch bản | Kết quả (PASS/FAIL) | Bằng chứng (log/commit) | Ghi chú |
|---|---|---|---|---|---|
| 2026-12-20 | RED · nâng cấp và API | Vitest đơn và giá | FAIL | api-red-01.log · 10/13 | Ràng buộc cũ chỉ cho phép chờ, POST chưa được hỗ trợ và một kỳ vọng cũ về phương thức cần cập nhật. |
| 2026-12-20 | Nâng cấp cục bộ | Vitest chọn riêng ca nâng từ 0004 | PASS | api-green-migration.log · 1/1 được chọn | Dòng hàng và đơn còn nguyên. Ca danh sách ngoài bộ lọc được chạy trong bộ đầy đủ. |
| 2026-12-20 | RED · tìm và quyền | Vitest danh sách, dữ liệu đầu vào và phiên | FAIL | api-red-02.log · 1/6 | Thiếu lọc, phân trang và kiểm tra POST, PATCH. |
| 2026-12-20 | RED · chuyển trạng thái | Vitest xử lý đơn | FAIL | api-red-03.log · 1/12 | Chưa có đủ thao tác xác nhận, hoàn thành, hủy, khóa và chống ghi đè. |
| 2026-12-20 | Giao dịch | Vitest xử lý đơn và giá | PASS | api-run-04.log · 23/23 | Đọc giá chốt. Một lần cập nhật thành công khi hai người cùng dùng trạng thái ban đầu. |
| 2026-12-20 | RED · tìm theo điện thoại | Tìm một phần số có dấu phân cách | FAIL | api-red-05.log · 11/12 | Chuỗi có gạch nối không tìm đúng đơn. |
| 2026-12-20 | Tìm kiếm | Chạy lại hai nhóm đơn và giá | PASS | b66be4a · api-green-06.log · 23/23 | Chuẩn hóa số nhập, giữ tìm kiếm văn bản và lọc theo trạng thái. |
| 2026-12-20 | Hồi quy máy chủ | Vitest bốn nhóm liên quan | PASS | api-green-regression.log · 98/98 | Kiểm tra lại quyền và hành vi cũ cùng luồng mới. |
| 2026-12-20 | Kiểm tra migration | Drizzle kiểm tra lịch sử cục bộ | PASS | api-checks.log · mã thoát 0 | Migration 0005 chỉ mở rộng ràng buộc trạng thái của bảng orders. |
| 2026-12-20 | RED · định tuyến | Vitest OAuth | FAIL | route-red.log · 15/16 | Mất đích quản lý đơn sau xác thực. |
| 2026-12-20 | RED · danh sách | Playwright quản lý đơn | FAIL | list-red.log · 0/3 | Chưa có trang danh sách và đường vào theo vai trò. |
| 2026-12-20 | RED · chi tiết | Playwright chi tiết đơn | FAIL | detail-red.log · 0/10 | Chưa có màn hình chi tiết và thao tác. |
| 2026-12-20 | Chi tiết | Playwright chi tiết đơn | PASS | detail-green.log · 10/10 | Kiểm tra giá, cách nhận, xác nhận, hoàn thành, hủy, xung đột và sao chép. |
| 2026-12-20 | RED · khôi phục | Playwright đóng cảnh báo và lỗi khi lưu | FAIL | detail-red-recovery.log · 0/2 | Thiếu chuyển tiêu điểm và khóa thao tác khi kết quả lưu chưa rõ. |
| 2026-12-20 | Khôi phục | Chạy lại nhóm chi tiết | PASS | 87b5311 · detail-green-recovery.log · 10/10 | Đưa tiêu điểm về cảnh báo, buộc tải lại trước khi tiếp tục. |
| 2026-12-20 | RED · PDF | Vitest đọc PDF sau đổi trạng thái | FAIL | pdf-red.log · 7/10 | Phiếu vẫn ghi chờ xác nhận. |
| 2026-12-20 | RED · chủ đơn | Playwright tải lại phiếu | FAIL | customer-red.log · 0/1 | Màn hình còn hiển thị trạng thái cũ. |
| 2026-12-20 | PDF và đích đăng nhập | Vitest phiếu và OAuth | PASS | receipt-green-0.log · 26/26 | Đích quản trị hợp lệ, trạng thái và nội dung phiếu theo bản lưu. |
| 2026-12-20 | Chủ đơn | Playwright tải lại PDF | PASS | receipt-green-1.log · 1/1 | Cập nhật nhãn và ẩn hướng dẫn chờ xác nhận khi đơn đã đổi. |
| 2026-12-20 | Kiểm tra kiểu lần đầu | npm run typecheck | FAIL | list-static-0.log · TS2345 | Kiểu đối tượng header trong ca thử không khớp. |
| 2026-12-20 | Kiểm tra lint lần đầu | npm run lint | FAIL | ui-0.log | Đọc ref trong lúc React kết xuất. |
| 2026-12-20 | RED · quay lại tab | Playwright danh sách | FAIL | list-1-0.log · 3/4 | Kết quả lưu cũ che mất thay đổi của người trực khác. |
| 2026-12-20 | Tích hợp danh sách và chi tiết | Playwright mất mạng rồi thu hồi quyền | FAIL | integrated-3.log · 13/14 | Ca thử bấm Làm mới trước khi trang khôi phục xong. Đã đợi dữ liệu và nút sẵn sàng. |
| 2026-12-20 | RED · thu hồi quyền | Vitest xung đột khóa của người trực | FAIL | permission-red.log · 12/13 | Lỗi PostgreSQL 40001 khi đọc danh sách từng trả 503. Đã đọc lại trong giao dịch mới tối đa một lần, trả 401 khi mất quyền. |
| 2026-12-20 | RED · bố cục | Playwright danh sách ở bốn chiều rộng | FAIL | layout-red.log · 3/4 | Tiêu đề xuống dòng. Đã chỉnh quy tắc CSS của trang. |
| 2026-12-20 | Hồi quy trước rà soát | npm run test:e2e -- --workers=2 | PASS | gate-5.log · 118/118 | Các ca lỗi trước đó đã qua. Sau đó bổ sung kiểm tra phản hồi chậm và thay đổi số trang. |
| 2026-12-20 | RED · phản hồi chậm | Mở lại tab trong khi chờ GET mới | FAIL | resume-red-0.log · 0/1 | Chi tiết và nút cũ còn hiện khi xác minh lại. Đã ẩn đến khi nhận dữ liệu mới. |
| 2026-12-20 | RED · số trang thay đổi | Quay lại sau khi số trang giảm rồi tăng | FAIL | page-red-0.log · 0/1 | Quay về số trang cũ. Đã lưu trang máy chủ thực trả khi mở chi tiết. |
| 2026-12-20 | Kiểu dữ liệu | npm run typecheck | PASS | final-0.log | TypeScript không báo lỗi. |
| 2026-12-20 | Quy tắc mã | npm run lint | PASS | final-1.log | ESLint không báo lỗi. |
| 2026-12-20 | Bản dựng | npm run build | PASS | final-2.log | Vite dựng thành công. Mô-đun PDF tải riêng. |
| 2026-12-20 | Xử lý đơn | npm run vitest -- tests/order-operations.test.ts | PASS | 01bb234 · final-3.log · 13/13 | Kiểm tra phân trang, lọc, phân quyền, kiểm tra lại khi xung đột, chuyển trạng thái, giá chốt và hai người cùng xử lý. |
| 2026-12-20 | Hồi quy Phase 9 | npm run vitest -- tests/order-price.test.ts tests/receipt.test.ts | PASS | final-4.log · 21/21 | Giá và phiên bản, gửi lại, PDF tiếng Việt và trạng thái. |
| 2026-12-20 | Hồi quy toàn bộ | npm run vitest | PASS | final-5.log · 288/288 | 19 tệp, không bỏ qua ca nào. |
| 2026-12-20 | Kiểm thử trình duyệt | npm run test:e2e -- --workers=2 | PASS | final-6.log · 119/119 | Gồm 5 ca danh sách và 10 ca chi tiết. Thử vai trò, đổi tab, mất mạng, dữ liệu trễ, phân trang, hủy và sao chép số khi trình duyệt cho phép hoặc từ chối. |
| 2026-12-20 | Bố cục | Chrome cục bộ với dữ liệu minh họa | PASS | BTEC-Phase10-Verification.zip · 12 ảnh | Danh sách, chi tiết và hộp thoại ở 320, 390, 768, 1366 px. Bảng trên máy tính, thẻ trên điện thoại. Không tràn ngang. |
| 2026-12-20 | Giới hạn và bí mật | Quét tệp Git và dist, đếm quy tắc Netlify | PASS | 4c60688 · 199 tệp Git và 50 tệp dist | Không khớp tên tệp nhạy cảm hoặc giá trị cấu hình cục bộ từ 20 ký tự. Hai quy tắc rate limit. |
| 2026-12-20 | Phụ thuộc chạy thật | npm audit --omit=dev | PASS | audit.json · mã thoát 0 | 0 cảnh báo trong nhóm phụ thuộc production. |
| 2026-12-20 | Sao lưu trước migration | Khởi tạo bản sao mã hóa trên máy | FAIL | Thiếu thư mục đích ngoài Git | Dừng trước khi thay đổi Neon. |
| 2026-12-20 | Sao lưu Preview | Đối chiếu nhánh CLI với kết nối, sao lưu và đọc lại bằng DPAPI | PASS | PostgreSQL 18 · 12 bảng public và lịch sử Drizzle | Tạo thư mục đích, kiểm tra bản giải mã khớp trước khi nâng cấp. Bản sao nằm ngoài kho. |
| 2026-12-20 | Neon Preview | Áp dụng 0005_order_status.sql | PASS | b66be4a · lịch sử Drizzle 5 → 6 | Đối chiếu migration và giữ nguyên hai đơn chờ từ Phase 9. |
| 2026-12-20 | Preview · lần đầu | Đọc trang rồi thử API khách chưa đăng nhập | FAIL | 4c60688 · TypeError trong công cụ thử | Trang 200, chưa thu được đủ phản hồi API. Chạy lại độc lập. |
| 2026-12-20 | Preview · Guest | GET /admin/don-hang và GET, POST, PATCH /api/admin-orders | PASS | 4c60688 · Netlify SUCCESS · PR #1 OPEN | Trang 200, tệp JS khớp bản dựng. Ba API đều trả 401, chỉ có lỗi, no-store, nosniff, same-origin. |
| 2026-12-20 | Preview · Customer C | Mở trực tiếp trang, kiểm tra menu và ba phương thức API | PASS | preview.log · 403, 403, 403 | Không có lối quản trị hoặc dữ liệu đơn, kể cả tổng số. |
| 2026-12-20 | Preview · hai vai trò | A ở 1366 px và B ở 390 px tìm theo số giả và lọc đơn chờ | PASS | preview.log · 2 đơn khớp dữ liệu Phase 9 | Danh sách không trả điện thoại, địa chỉ. Mỗi chi tiết có đúng liên kết gọi và 160.000 ₫. Mô phỏng đã liên hệ, không gọi, nhắn Zalo hoặc giao hàng thật. |
| 2026-12-20 | Preview · đối chiếu sau xác nhận | B xác nhận đơn giao tận nơi | FAIL | preview.log · PATCH 200 rồi AssertionError | Công cụ thử dừng ở phép so đối tượng. Đọc lại đơn trước khi tiếp tục, không lặp thao tác. |
| 2026-12-20 | Preview · xác nhận | Đọc lại chi tiết và so dữ liệu JSON với đơn gốc | PASS | preview.log · CONFIRMED | Chỉ thay đổi trạng thái. A vẫn mở bản đang chờ. |
| 2026-12-20 | Preview · thu phản hồi cũ | A thử hủy từ bản đang chờ | FAIL | preview.log · PATCH 409 rồi lỗi đọc phản hồi | Không thu được thân phản hồi trong công cụ thử. Kiểm tra tiếp giao diện rồi đối chiếu 409 bằng yêu cầu độc lập. |
| 2026-12-20 | Preview · xử lý xung đột | A đóng cảnh báo, bấm Làm mới rồi hoàn thành | PASS | preview.log · 409, sau đó 200 | Có cảnh báo và khóa thao tác cũ. Làm mới thấy đã xác nhận, tổng 160.000 ₫. Sau khi hoàn thành chỉ xem lại. |
| 2026-12-20 | Preview · Giữ đơn | A mở hộp thoại hủy đơn nhận tại CLB rồi chọn Giữ đơn | PASS | preview.log · PENDING | Trạng thái và toàn bộ dữ liệu vẫn như trước. |
| 2026-12-20 | Preview · cập nhật đồng thời | A bấm xác nhận hủy, B gửi cùng thao tác khi yêu cầu A đang chờ | PASS | preview.log · A 200, B 409, overlap true | Hai phiên quản trị độc lập. Chỉ một lần ghi thành công. Đơn nhận tại CLB chuyển sang CANCELLED. |
| 2026-12-20 | Preview · tra cứu lại | A quay lại danh sách, lọc đã hủy, mở lại. B bấm Làm mới | PASS | preview.log · cả hai chỉ xem | Bộ lọc cũ còn nguyên, không còn đơn thử đang chờ. Có thể xem lại đơn đã hủy. |
| 2026-12-20 | Preview · bảo vệ đơn | Thử lùi trạng thái, thêm trường tiền, DELETE và gửi bản cũ | PASS | preview.log · 400, 400, 405, 409 | Không thay đổi đơn đã kết thúc. |
| 2026-12-20 | Preview · đối chiếu giá | So danh sách, chi tiết A, B và API chủ đơn C với bản trước khi thử | PASS | preview.log · COMPLETED và CANCELLED | Giữ nguyên mọi trường ngoài trạng thái. Mỗi đơn một dòng và 160.000 ₫ dù giá mẫu đã về 125.000 ₫ từ Phase 9. |
| 2026-12-20 | Preview · PDF hai trạng thái cuối | Dùng mô-đun PDF đang triển khai và dữ liệu do C đọc, trích chữ trong bộ nhớ | PASS | preview.log · 2 phiếu, mỗi phiếu 1 trang | Đúng Hoàn thành và Đã hủy, không còn nhãn chờ, đủ ba vị trí 160.000 ₫ và lưu ý về thanh toán. |
| 2026-12-20 | Preview · kết thúc thử | Đăng xuất riêng hai phiên A, B và đọc lại phiên | PASS | preview.log · 200 rồi 401 cho mỗi phiên | Đóng cửa sổ kiểm thử, giữ hai đơn mẫu cho đối chiếu. |

Bằng chứng của bản `4c60688` lưu ngoài Git trong `BTEC-Phase10-Verification`. Bộ ảnh kèm theo dùng dữ liệu giả lập cục bộ. Các dòng Preview ghi kết quả trên PR #1 với phiên thật. Hai đơn thử đã kết thúc và được giữ lại để đối chiếu.

#### 6) Điều kiện qua Phase (Stop Gate)

**Ngày 2026-12-20** — Đã kiểm thử đủ các mục bắt buộc. Chủ dự án đã duyệt Phase 10 và cho chuyển sang bước duyệt giao diện Phase 11.

100% hạng mục kiểm thử bắt buộc phải PASS. Cập nhật kết quả thật và bằng chứng vào bảng trên. Nếu còn lỗi hoặc thiếu bằng chứng, dừng, khắc phục và kiểm tra lại. **Dừng lại, báo cáo và chờ chủ dự án duyệt mới được sang Phase 11.**

<a id="phase-11"></a>

### Phase 11 — Đặt làm riêng và tạo phiếu hỗ trợ

#### 1) Mục tiêu & mã yêu cầu liên kết

**Liên kết** — A01, A03, C02, E01, F01, F02 · Mục 5.c, 6.2(3).

Khách gửi được hai loại yêu cầu, có mã riêng, liên kết theo dõi và danh sách của mình ngay trong P0.

**Điểm dừng duyệt giao diện trước khi lập trình**

- [x] Chủ dự án duyệt bộ 7 ảnh gửi ngày 2026-12-20 trong `BTEC-Phase11-Mockup`. Mỗi ảnh ghép bản máy tính bên trái và điện thoại bên phải. Ảnh dùng dữ liệu minh họa, lưu ngoài Git và `dist/`. Chủ dự án đã duyệt trước khi lập trình.
- **01 · Đặt làm riêng** — Tên sản phẩm, số lượng từ 1 đến 999, mô tả và liên kết mẫu tùy chọn. Điền sẵn họ tên và email liên hệ. Phiếu thuộc tài khoản gửi dù khách sửa email.
- **02 · Hỗ trợ kỹ thuật** — Chọn một trong bốn chủ đề để xem hướng dẫn và điền phiếu. Trên điện thoại có thể thu gọn hướng dẫn để dành chỗ cho biểu mẫu.
- **03 · Hỏi báo giá** — Từ chi tiết sản phẩm cần hỏi giá, mở biểu mẫu hỗ trợ với ảnh, tên sản phẩm và chủ đề đã chọn. Đây là phiếu hỗ trợ `HT`. Không tạo đơn hàng.
- **04 · Đã nhận yêu cầu** — Mẫu xác nhận dùng chung cho `YC` và `HT`. Hiển thị mã, thời điểm gửi, trạng thái Mới, nút theo dõi và sao chép liên kết.
- **05 · Yêu cầu của tôi** — Từ Tài khoản, xem danh sách riêng, mở từng phiếu, đặt làm riêng hoặc tạo phiếu hỗ trợ. Giữ điều hướng chính hiện có. Khách chủ động bấm Làm mới.
- **06 · Chi tiết phiếu** — Chủ phiếu xem nội dung đã gửi, thông tin liên hệ, trạng thái và liên kết. Với yêu cầu làm riêng, hiển thị cả số lượng và liên kết mẫu nếu có. Nhắn tin và xử lý phiếu của quản trị viên thuộc Phase 12.
- **07 · Không thể mở phiếu** — Sau đăng nhập, liên kết sai hoặc không thuộc chủ đều hiện thông báo chung, không tiết lộ dữ liệu phiếu. Guest đi qua trang đăng nhập hiện có trước khi kiểm tra quyền.
- Đã kiểm tra thêm danh sách trống, tải chậm, lỗi nhập liệu, gửi lặp, mất mạng và chuyển tài khoản. Giữ nội dung hợp lệ khi thử lại trong cùng phiên, xóa dữ liệu riêng khi đổi tài khoản.

#### 2) Phạm vi file/module dự kiến tạo hoặc sửa

- Thêm `requests` và khóa chủ sở hữu trong `server/db/schema.ts`, `drizzle/`. Tạo `server/requests/ownership.ts`, `netlify/functions/requests.ts`, `web/src/pages/CustomRequest.tsx`, `web/src/pages/Support.tsx` và `web/src/pages/MyRequests.tsx`.
- Cập nhật `web/src/pages/Account.tsx`, `web/src/components/ProductDetail.tsx`, điều hướng và URL trở về sau đăng nhập.
- Kiểm thử tự động tại `tests/request-intake.test.ts`.

#### 3) Các bước triển khai cụ thể

- [x] Viết ca hai loại phiếu cùng một chủ và yêu cầu bị gửi hai lần. Dùng ID từ phiên để gắn chủ. Email liên hệ chỉ phục vụ trao đổi. Giữ liên kết nội bộ gồm query và hash qua cả hai phương thức đăng nhập, không chuyển khóa theo dõi sang nhà cung cấp.
- [x] Biểu mẫu đặt làm riêng nhận tên sản phẩm, 1–999 đơn vị, mô tả và liên kết mẫu tùy chọn. Chỉ chấp nhận liên kết HTTP hoặc HTTPS hợp lệ.
- [x] Tạo hướng dẫn nhanh và form hỗ trợ đủ điện tử, bài thực hành, đồ án, thông tin và giá sản phẩm. Kết nối nút hỏi báo giá với tên sản phẩm có sẵn.
- [x] Trả mã theo từng loại, ví dụ `YC-0001` hoặc `HT-0002` cùng liên kết. Giữ nội dung hợp lệ nếu gặp lỗi. Lần gửi lại cùng khóa trả đúng kết quả đã lưu.
- [x] Đưa cả hai loại vào “Yêu cầu của tôi”. Mở liên kết sau đăng nhập phải kiểm tra lại chủ trước khi hiển thị. Khách không có polling 60 giây.

#### 4) Tiêu chí & kịch bản kiểm thử bắt buộc để qua Phase (Phase Exit Gate)

- **Tự động** — Chạy `npm run typecheck`, `npm run lint`, `npm run build` và `npm run vitest -- tests/request-intake.test.ts`. Tất cả phải kết thúc thành công, không bỏ qua ca bắt buộc.
- **Vitest và API** — Kiểm tra dữ liệu thiếu, số lượng ngoài giới hạn, tham chiếu không hợp lệ, nhập email khác, trùng lần gửi và danh sách theo chủ. Hai loại lưu đúng trạng thái NEW. Liên kết sai hay không thuộc chủ không tiết lộ nội dung.
- **Customer A** gửi yêu cầu số lượng 2 có ảnh mẫu dạng liên kết và phiếu hỏi giá từ cửa hàng. Kiểm tra hai mã, dữ liệu và URL theo dõi đúng loại trong tài khoản.
- **Guest** mở liên kết được yêu cầu đăng nhập. Đăng nhập **A** mở đúng phiếu. **B** không thấy phiếu này trong danh sách hay ở cùng URL. Phase 12 kiểm tra tiếp quyền nhắn tin và xóa.

#### 5) Bảng ghi nhận kết quả test

| Ngày chạy | Hạng mục test | Lệnh / Kịch bản | Kết quả (PASS/FAIL) | Bằng chứng (log/commit) | Ghi chú |
|---|---|---|---|---|---|
| 2026-12-20 | Cơ sở dữ liệu, đường dẫn API | Vitest trước khi có bảng và hàm tiếp nhận | FAIL | server-red.log · 6 lỗi/16 ca, requests-red.log · 10 lỗi/11 ca | Chưa có bảng, quyền truy cập và xử lý phiếu. |
| 2026-12-20 | Gắn chủ và tiếp nhận | PostgreSQL cục bộ, quyền, API, hồi quy đơn hàng | PASS | requests-green.log · 11/11, server-green.log · 86/86 | Cùng email liên hệ không làm đổi chủ. Kiểm tra gửi đồng thời, khóa lặp, phân trang, giới hạn và lỗi chung khi khác chủ. |
| 2026-12-20 | Điều hướng và cửa hàng | Kiểm thử trước khi nối các màn hình | FAIL | route-red-0.log · 5 lỗi/26, quote-red-0.log · 1 lỗi/9, ui-red-0.log · 5 lỗi/5 | Thiếu liên kết hỏi giá, trang cá nhân, form và đường dẫn trở về sau đăng nhập. |
| 2026-12-20 | Tích hợp giao diện | Hồi quy cửa hàng, liên kết và Tài khoản | FAIL | integration-red-0.log · 1 lỗi/35, ui-run-0.log · 2 lỗi/30 | Kỳ vọng cũ chỉ xem thử, kiểm tra URL chứa dấu hỏi bằng biểu thức sai và hai liên kết trùng tên. Đã đối chiếu URL chính xác và làm rõ tên liên kết. |
| 2026-12-20 | Dữ liệu biên | Mất phản hồi rồi mất mạng, tên sản phẩm dài, email sai | FAIL | draft-red-0.log · 1 lỗi/4, long-subject-red-0.log và email-red-0.log · mỗi lượt 1 lỗi/12 | Form hỏi giá mất mã thử lại, tiêu đề cắt tên dài và email sai tên miền lọt qua. |
| 2026-12-20 | Kiểm tra lại sau sửa | Biểu mẫu, cửa hàng, điều hướng và tài khoản | PASS | focused-2.log · 47/47, focused-3.log · 33/33, final-3.log · 12/12 | Giữ bản nháp theo phiên, dùng giới hạn 160 ký tự cho tên sản phẩm khi hỏi giá, kiểm tra email chung ở trình duyệt và API. Kiểm tra OTP và Google bằng mô phỏng, gồm cả query và hash. |
| 2026-12-20 | Hồi quy ban đầu | TypeScript, ESLint, Vite, Vitest, Playwright | PASS | gate-0…5.log và final-0…5.log · 303/303, 127/127 | Chạy lại sau chỉnh khoảng cách và điều hướng. |
| 2026-12-20 | Bảo vệ trước migration | Kiểm tra SQL trước khi ghi trên Preview | FAIL | Kiểm tra lệnh SQL dừng ở lịch sử 6 migration | Bộ lọc nhầm ràng buộc ON DELETE RESTRICT với lệnh xóa. Dừng trước khi thay đổi dữ liệu. |
| 2026-12-20 | Neon Preview | Đối chiếu nhánh, sao lưu và áp dụng 0006_requests.sql | PASS | 4f18d3f · Drizzle 6 → 7, 12 → 13 bảng public | Xác nhận nhánh preview không phải nhánh chính. Sao lưu mã hóa cục bộ, giải mã đối chiếu khớp. Đã kiểm tra lại SQL và lịch sử bằng giá trị băm. Bảng requests ban đầu rỗng, hai đơn cũ và các dòng hàng giữ nguyên. |
| 2026-12-20 | Deploy Preview #1 | GET /yeu-cau, GET và POST /api/requests khi chưa đăng nhập | PASS | 9bd36a0 · Netlify SUCCESS, 200 / 401 / 401 | Trang dùng đúng bản dựng. Hai phản hồi API chỉ có lỗi chung, no-store, nosniff và same-origin. |
| 2026-12-20 | Gửi hai loại phiếu | Chrome Preview, C từ Tài khoản và chi tiết Robot mini vỏ xám | PASS | 9bd36a0 · preview.log · hai POST 201 | Ban đầu danh sách trống. Đặt riêng số lượng 2 kèm liên kết ảnh, sửa email liên hệ. Hỏi báo giá điền đúng tên và chủ đề. Mã YC và HT riêng, trạng thái NEW, liên kết khớp nội dung, không tạo đơn. |
| 2026-12-20 | Gửi lại và kiểm tra dữ liệu | Lặp cùng mã, đổi số lượng trên mã cũ, liên kết tệp cục bộ | PASS | preview.log · 200, 409, 400 | Kết quả lặp giống phiếu gốc, danh sách chỉ có hai phiếu và hai liên kết đúng. |
| 2026-12-20 | Kiểm tra sai khóa | Đối chiếu đối tượng JSON trong trình chạy Preview | FAIL | preview.log · AssertionError | Bộ kiểm tra so sánh cả prototype giữa hai ngữ cảnh JavaScript. Đã kiểm tra riêng trạng thái và nội dung phản hồi. |
| 2026-12-20 | Sai khóa và khác chủ | So sánh dữ liệu JSON sau chuẩn hóa, kiểm tra cả YC và HT | PASS | preview.log · sai khóa 404, C 200/200, D 404/404 | Với D, cùng phản hồi chung như sai khóa dù dùng đúng liên kết. Danh sách C có 2 phiếu, D có 0. |
| 2026-12-20 | Từ Guest đăng nhập lại | Hai cửa sổ Chrome riêng, chủ dự án xác minh OTP của C và D trên Preview | PASS | 9bd36a0 · preview.log · URL + privacy OK | Cả hai giữ đúng đường dẫn, query và hash. C vào đúng phiếu, D thấy thông báo chung. Mở chéo cả hai liên kết, đối chiếu UI và API. C và D là hai khách tương ứng A và B trong kịch bản, không dùng tài khoản quản trị. |
| 2026-12-20 | Rà soát cuối | Đổi giá khi đang chờ thử lại, dán đoạn mã vào mô tả | FAIL | review-red-0.log · 1 lỗi/13, review-red-1.log · 1 lỗi/1 | Đổi giá lúc tab ẩn gây mất phiếu đang soạn. Mô tả chứa ký tự tab bị từ chối. |
| 2026-12-20 | Kiểm tra lại hai lỗi | Thêm giá khi ẩn tab và dán mã có thụt dòng | PASS | review-green-0.log · 13/13, review-green-1.log · 1/1 | Giữ biểu mẫu đang mở, mã lần gửi và xác nhận, báo có giá mới. Chỉ cho phép tab ở mô tả nhiều dòng. |
| 2026-12-20 | Gỡ giá lúc tab ẩn | Mở liên kết khi đã có giá, sau đó gỡ giá và quay lại tab | FAIL | reverse-red-0.log · 1 lỗi/1 | Màn hình vẫn báo đã có giá và chưa mở được biểu mẫu. |
| 2026-12-20 | Đổi giá hai chiều | Mô phỏng trong Chrome, không chỉnh giá Preview | PASS | acceptance-0.log · 1/1 | Khi gỡ giá, điền lại tên và chủ đề. Khi thêm giá, giữ nguyên mã thử lại và xác nhận của phiếu đang mở. |
| 2026-12-20 | Kiểm tra mã và bản dựng | npm run typecheck, npm run lint, npm run build | PASS | acceptance-1.log đến acceptance-3.log | Cả ba lệnh kết thúc với mã 0. |
| 2026-12-20 | API tiếp nhận và hồi quy | npm run vitest -- tests/request-intake.test.ts, npm run vitest | PASS | acceptance-4.log · 13/13, acceptance-5.log · 304/304 trong 20 tệp | Kiểm tra chủ phiếu theo phiên, không nhận chủ từ biểu mẫu, giới hạn dữ liệu và thu hồi phiên. Tối đa 5 phiếu mới mỗi 60 giây cho một tài khoản. Gửi lại đúng cùng mã không tính thêm. |
| 2026-12-20 | Hồi quy Chrome | npm run test:e2e -- --workers=2 | PASS | acceptance-6.log · 128/128 | Hai loại biểu mẫu, bốn chủ đề, hỏi giá, hiển thị và thử lại, phân trang, liên kết qua đăng nhập và đổi tài khoản. |
| 2026-12-20 | Giao diện | Đối chiếu 7 màn hình trên Chrome cục bộ ở 320, 390, 768, 1366 px | PASS | BTEC-Phase11-Verification.zip · 28 ảnh | Dùng dữ liệu minh họa, không tràn ngang. Trên điện thoại thu gọn hướng dẫn và chuyển hai cột thành một. |
| 2026-12-20 | Kiểm tra rò rỉ và giới hạn dịch vụ | Quét 212 tệp Git, 50 tệp dist và npm audit --omit=dev | PASS | 0 mục bị đánh dấu, audit.json · 0 lỗ hổng production | So khớp giá trị cấu hình dài từ 20 ký tự, tên tệp nhạy cảm và mẫu bí mật trong gói công khai. Netlify giữ 2 quy tắc rate limit. |
| 2026-12-20 | Kiểm tra lại sau triển khai bản sửa | PR #1, đúng bản dựng, mã fb6a9f2 | PASS | Netlify SUCCESS, preview.log · Final post-deploy recheck OK | Guest GET và POST 401. Hỏi giá điền đúng, phát lại cùng lần gửi 200. C xem hai phiếu 200, D nhận 404 cả hai, danh sách tương ứng 2 và 0. Không gửi thêm phiếu mới. |
| 2026-12-20 | Kết thúc phiên thử | Đăng xuất C và D trong hai cửa sổ tạm | PASS | preview.log · DELETE /api/me 200, GET /api/me 401 ở từng cửa sổ | Đã đóng trình duyệt kiểm thử. |

Nhật ký và bộ ảnh kiểm tra cục bộ lưu ngoài Git trong `BTEC-Phase11-Verification`. Hai phiếu thử có ghi chú kiểm thử được giữ lại trên Preview. Không ghi email, mã OTP, khóa hay liên kết theo dõi thật vào tài liệu.

**Ngày 2026-12-20** — Đã kiểm thử các mục bắt buộc. Chờ chủ dự án duyệt Phase 11. Chưa triển khai trao đổi, xử lý trạng thái hoặc xóa phiếu của Phase 12.

#### 6) Điều kiện qua Phase (Stop Gate)

100% hạng mục kiểm thử bắt buộc phải PASS. Cập nhật kết quả thật và bằng chứng vào bảng trên. Nếu còn lỗi hoặc thiếu bằng chứng, dừng, khắc phục và kiểm tra lại. **Dừng lại, báo cáo và chờ chủ dự án duyệt mới được sang Phase 12.**

<a id="phase-12"></a>

### Phase 12 — Trao đổi, trạng thái và xóa phiếu

#### 1) Mục tiêu & mã yêu cầu liên kết

**Liên kết** — E02, F03, G03 · Mục 4, 5.c, 6.2(3).

Nghiệm thu dứt điểm lỗi thứ ba. Mỗi hội thoại chỉ mở cho chủ phiếu và nhân sự còn quyền. Chỉ Admin chính được xóa.

**Điểm dừng duyệt giao diện trước khi lập trình**

- [x] Chủ dự án duyệt bộ 6 cặp mockup trong `BTEC-Phase12-Mockup`, mỗi ảnh có bản máy tính bên trái và điện thoại bên phải. Chỉ dùng dữ liệu minh họa. Ảnh và bản nén nằm ngoài Git và `dist/`.
- **01 · Yêu cầu của tôi** — Giữ bố cục Phase 11. Dùng chữ, biểu tượng và màu để phân biệt Mới, Đang trao đổi và Hoàn tất. Khách mở lại từng phiếu từ danh sách hoặc liên kết đã lưu.
- **02 · Khách trao đổi** — Hiển thị người gửi, giờ gửi và nội dung theo thứ tự. Đặt hội thoại và thông tin yêu cầu gốc cạnh nhau trên máy tính. Trên điện thoại có thể thu gọn thông tin để nhường chỗ cho lịch sử và ô soạn. Làm mới khi mở, quay lại, gửi hoặc bấm Làm mới. Không polling trên trang khách.
- **03 · Gửi tiếp và thử lại** — Phiếu đã hoàn tất vẫn nhận tin của chủ phiếu. Nếu gửi lỗi, giữ bản nháp trong phiên và cho thử lại bằng cùng mã gửi. Chỉ chuyển lại sang Đang trao đổi khi đã lưu được tin của khách.
- **04 · Quản lý phiếu** — Cả hai vai trò quản trị lọc theo loại và trạng thái, có nút Làm mới và giờ cập nhật. Máy tính dùng bảng, điện thoại dùng thẻ. Chỉ hiển thị dữ liệu liên hệ cần thiết trong chi tiết.
- **05 · Phản hồi của Ban Chủ nhiệm** — Admin chính và Phó Admin xem hội thoại, trả lời và cập nhật trạng thái. Phản hồi đầu tiên chuyển phiếu Mới sang Đang trao đổi. Phó Admin không có nút xóa.
- **06 · Xác nhận xóa** — Chỉ Admin chính thấy thao tác xóa trong chi tiết. Hộp thoại hiện đúng mã, nội dung tóm tắt và hậu quả. Ưu tiên nút Hủy khi mở, cho phép thoát bằng phím Escape. Nếu quyền hoặc phiên bản đã thay đổi, dừng thao tác và kiểm tra lại.
- Khi mất quyền, phiếu bị xóa hoặc liên kết không hợp lệ, xóa nội dung cũ và dùng lại màn hình “Không thể mở phiếu” của Phase 11. Không để lộ mã, tiêu đề, thông tin liên hệ hay lịch sử trao đổi. Xem xét cả gửi trùng, nhiều tab và phản hồi đến muộn khi kiểm thử ở 320, 390, 768 và 1366 px.
- Cột `requests.deleted_at` đã có trong migration `0006_requests.sql` của Phase 11. Dùng lại cột này. Chưa bổ sung tải tệp, phân công, thông báo trình duyệt hoặc chuyển phiếu thành đơn.

#### 2) Phạm vi file/module dự kiến tạo hoặc sửa

- Thêm bảng `messages`, mở rộng trạng thái và thêm phiên bản cho `requests` trong `server/db/schema.ts`, `drizzle/`. Mở rộng `server/requests/ownership.ts`.
- Tạo `netlify/functions/messages.ts`, `netlify/functions/admin-requests.ts`, `web/src/components/RequestThread.tsx` và `web/src/admin/Requests.tsx`. Nối `web/src/pages/MyRequests.tsx`.
- Kiểm thử tự động tại `tests/thread-owner.test.ts`.

#### 3) Các bước triển khai cụ thể

- [x] Viết ca kiểm tra cả CUSTOM và SUPPORT với Guest, hai khách độc lập, Phó Admin và Admin chính. Dùng lại một quy tắc truy cập cho danh sách, chi tiết và gửi tin. Đã thử cùng URL khi đổi người dùng và sau khi thu hồi quyền trong bộ kiểm thử cục bộ mô phỏng xác thực.
- [x] Kiểm tra chủ hoặc quyền quản trị, phiên và tình trạng chưa xóa tại mỗi lượt đọc và ghi. Tác giả lấy từ phiên. Chống gửi trùng và giữ thứ tự tin.
- [x] Bổ sung lọc theo loại và trạng thái, lịch sử hai chiều. Phản hồi đầu của CLB chuyển sang đang trao đổi. Cho hoàn tất và mở lại khi khách nhắn tiếp.
- [x] Dành nút xóa và API xóa riêng cho Admin chính. Hiện mã và hậu quả, cho hủy. Kiểm tra lại quyền và phiên bản khi xác nhận. Xóa mềm bằng `deleted_at` và chặn liên kết cũ.
- [x] Xử lý phiếu bị xóa hoặc tài khoản vừa mất quyền từ một tab khác. Không khôi phục dữ liệu đã thu hồi khi đồng bộ.

- [ ] [Chuyển sang Phase 14](#bo-sung-12) theo duyệt có điều kiện. Xác minh trên Preview khi chuyển tài khoản Google/OTP cùng liên kết, xử lý bằng hai vai trò quản trị, thu hồi quyền và xóa phiếu thử.

#### 4) Tiêu chí & kịch bản kiểm thử bắt buộc để qua Phase (Phase Exit Gate)

- **Tự động** — Chạy `npm run typecheck`, `npm run lint`, `npm run build` và `npm run vitest -- tests/thread-owner.test.ts`. Tất cả phải kết thúc thành công, không bỏ qua ca bắt buộc.
- **Vitest và API** — Chạy kiểm tra đọc, nhắn, đổi trạng thái và xóa cho cả hai loại. Ma trận gồm chủ, người khác, Guest, Phó Admin, người bị thu hồi quyền và Admin chính. Phó Admin gọi API xóa bị từ chối. Phiếu đã xóa không nhận thêm tin hoặc lộ tiêu đề.
- **Mục 6.2(3) · A** tạo cả YC và HT. **Guest** bị yêu cầu đăng nhập. **B** có liên kết nhưng không đọc hoặc gửi được. **A** đọc và nhắn qua cả danh sách lẫn liên kết.
- **Phó Admin** nhận, phản hồi và đổi trạng thái. Kiểm tra gửi tiếp sau hoàn tất. Không có nút xóa, API từ chối xóa. Sau khi **Admin chính** thu hồi quyền, tab cũ của Phó Admin không thể đọc hoặc nhắn tiếp trong phiếu của A.
- **Admin chính** thử hủy hộp thoại rồi xác nhận xóa đúng mã. Cả danh sách, liên kết và tab đang mở đều bị chặn ở lần đọc hoặc gửi tiếp. Không có tin mới được ghi.

#### 5) Bảng ghi nhận kết quả test

| Ngày chạy | Hạng mục test | Lệnh / Kịch bản | Kết quả (PASS/FAIL) | Bằng chứng (log/commit) | Ghi chú |
|---|---|---|---|---|---|
| 2026-12-20 | RED · dữ liệu, API | `npm run vitest -- tests/thread-owner.test.ts` và nhóm DB | FAIL | `backend-red*.log`, `backend-red-db.log`, `backend-red-api.log` | Ban đầu thiếu module. Trước khi hoàn thiện migration và API có 3/13 ca DB và 14/14 ca API thất bại. |
| 2026-12-20 | GREEN · dữ liệu, API | Chạy lại hai nhóm trên PGlite, kèm hồi quy tiếp nhận phiếu | PASS | `backend-green-db.log` 26/26, `backend-green-api-1.log` 27/27 | Cả CUSTOM và SUPPORT, chủ phiếu, khách khác, Guest, hai quyền quản trị, chuyển trạng thái và xóa mềm. |
| 2026-12-20 | RED · phiên hết hạn | Giữ khóa phiếu đến khi hết phiên rồi nhả khóa | FAIL | `backend-red-expiry.log` 1/15 lỗi | Thiếu kiểm tra hạn phiên sau thời gian chờ khóa. |
| 2026-12-20 | GREEN · phiên hết hạn | Kiểm tra lại ngay trước khi kết thúc giao dịch | PASS | `backend-green-expiry.log` 28/28 cả nhóm | Hết phiên trả 401 và hoàn tác thay đổi. |
| 2026-12-20 | RED · điều hướng và UI | Chuyển tiếp sau xác thực, menu, hội thoại, trạng thái | FAIL | `web-red-0.log` 1/20 lỗi, `routes-red-0.log` 2/7 lỗi, `web-red-1.log` 6 lỗi | Thiếu đường dẫn quản trị, thao tác và nhãn trạng thái. |
| 2026-12-20 | RED · tải và bố cục | Mở phiếu, đo số lượt GET và vị trí thông tin gốc ở màn hình hẹp | FAIL | `web-integration-1.log` 1/12 lỗi, `layout-red-0.log` 4 lỗi | Tải thừa khi khởi tạo và thứ tự khối chưa đúng trên điện thoại. |
| 2026-12-20 | GREEN · điều hướng và bố cục | Kiểm tra lại liên kết, thứ tự khối và số lượt tải | PASS | `web-integration-0.log` 27/27, `web-green-3.log` 12/12 | Tóm tắt có thể thu gọn nằm trước hội thoại trên điện thoại. |
| 2026-12-20 | RED · lỗi mạng, xóa và gửi lại | Xác nhận trong lúc tải, mất phản hồi xóa, GET cũ khi có mạng lại, thử lại sau 429 | FAIL | `review-red-0.log` 3/4 lỗi, `retry-red-0.log` 1 lỗi | Có thể mất thao tác, giữ nội dung cũ hoặc thay mã gửi khi thử lại. |
| 2026-12-20 | GREEN · lỗi mạng, xóa và gửi lại | Kiểm tra lại cùng các tình huống trên | PASS | `review-green-0.log` 16/16 | Chặn xác nhận khi đang tải, bỏ phản hồi cũ, ẩn dữ liệu chưa kiểm chứng và giữ mã gửi khi thử lại. |
| 2026-12-20 | Kiểm tra mã nguồn | `npm run typecheck`, `npm run lint`, `npm run build` | PASS | `verified-0.log` đến `verified-2.log` | Cả ba lệnh kết thúc với mã 0. |
| 2026-12-20 | Vitest | `npm run vitest -- tests/thread-owner.test.ts` và `npm run vitest` | PASS | `verified-3.log` 15/15, `verified-4.log` 321/321 trong 21 tệp | Bao gồm kiểm tra liên kết đúng nhưng sai chủ, thu hồi quyền, thứ tự và chống gửi trùng. |
| 2026-12-20 | Playwright và responsive | `npm run test:e2e -- --workers=2` và đối chiếu 6 giao diện ở 320, 390, 768, 1366 px | PASS | `verified-5.log` 138/138, `shots-2.log` 10/10, 24 ảnh PNG | Dữ liệu minh họa. Đối chiếu tệp trong ZIP với ảnh gốc, cả 24 mã băm khớp. |
| 2026-12-20 | Tích hợp cục bộ · Mục 6.2(3) | Chrome chạy bản build, Functions và Drizzle trên PGlite. Mô phỏng Neon Auth với Guest, hai khách, Phó Admin và Admin chính | PASS | `bridge-first.log` 2/2, mỗi loại phiếu một lượt | Thử cùng liên kết, trả lời, hoàn tất, khách mở lại bằng tin mới, mất quyền trong tab cũ, hủy rồi xác nhận xóa và chặn lần gửi tiếp. Không đổi quyền thật. |
| 2026-12-20 | An toàn · mã và gói phát hành | `npm audit --omit=dev --json`, quét tệp Git, thay đổi từ `83bdcf5` và `dist/` | PASS | `audit.json`, 224 tệp Git, 50 tệp build, 0 khớp | 0 cảnh báo phụ thuộc production tại lần chạy. Kiểm tra giá trị dài từ môi trường và mẫu nhạy cảm. Giữ 2 quy tắc rate limit Netlify. |
| 2026-12-20 | Kiểm tra trước migration | Đối chiếu bản sao dữ liệu Preview | FAIL | Bước kiểm tra trước `0007` dừng trước khi ghi | Công cụ đối chiếu dùng nhầm khóa đơn cho `order_items`. Sửa phép so sánh theo cặp `order_id` và `product_id`. |
| 2026-12-20 | Neon Preview · migration | Xác minh đúng nhánh Preview, sao lưu mã hóa cục bộ, kiểm tra dữ liệu và áp dụng `0007_messages.sql` | PASS | `359bf09`, nhật ký Drizzle 7 → 8, bảng public 13 → 14 | Đối chiếu băm và thời điểm migration. Giữ nguyên 2 đơn, 2 dòng hàng và 2 phiếu cũ. Phiếu cũ có phiên bản 1, thời điểm cập nhật ban đầu bằng ngày tạo. Bảng tin nhắn ban đầu rỗng. |
| 2026-12-20 | Preview · lượt kiểm tra Guest đầu tiên | GET `/admin/phieu` và gọi API | FAIL | `359bf09` · trang 200 đúng bản build, lệnh fetch gặp TypeError | Lượt này chưa đủ kết quả HTTP cho API. Chạy lại độc lập. |
| 2026-12-20 | Preview · Guest | GET và POST `/api/messages`, GET, PATCH và DELETE `/api/admin-requests` | PASS | PR #1 `359bf09`, trang 200 đúng bản build, 5/5 trả 401 | Chỉ trả trường lỗi, có `no-store`, `nosniff`, `same-origin`. |
| 2026-12-20 | Preview · liên kết khi chưa đăng nhập | Mở hai liên kết hợp lệ trong trình duyệt không có phiên | PASS | `preview.log` · 2/2 chuyển tới `/dang-nhap` | Không hiển thị tiêu đề phiếu. |
| 2026-12-20 | Preview · chủ phiếu C | Tạo hai phiếu thử, mở từ danh sách, nhắn bằng giao diện, gửi lại cùng mã, mở liên kết trực tiếp và bấm Làm mới | PASS | `preview.log` · CUSTOM và SUPPORT đều tạo phiếu 201, gửi tin 201, gửi lặp 200 | Mỗi phiếu có đúng 1 tin, phiên bản 2, vẫn ở trạng thái Mới. Không trả khóa theo dõi trong phản hồi tin nhắn và không đặt khóa vào URL API. |
| 2026-12-20 | Preview · giới hạn quyền của C | Đọc và gửi với khóa sai, mở hội thoại theo quyền quản trị, gọi GET, PATCH, DELETE quản trị | PASS | `preview.log` · 4 lần 404, 2 lần 403 ở hội thoại và 3 lần 403 ở API quản trị | Khách không được đọc danh sách quản trị, đổi trạng thái hoặc xóa. |
| 2026-12-20 | Preview · đối chiếu sau thử | Giao dịch chỉ đọc kiểm tra lại dữ liệu gốc và số bản ghi mới | PASS | Nhật ký Drizzle 8/8 khớp. 2 đơn, 2 dòng hàng, 2 phiếu cũ nguyên vẹn | Giữ hai phiếu thử Phase 12, mỗi phiếu một tin, tổng số phiếu của C từ 2 lên 4. |
| 2026-12-20 | Preview · khách thứ hai và quản trị | Mở đúng liên kết dưới tài khoản khách khác, trao đổi và chuyển trạng thái bằng Phó Admin, thu hồi quyền trong tab đang mở, hủy rồi xác nhận xóa bằng Admin chính | CHƯA CHẠY | Chưa có phiên thật của các vai trò này cho lượt kiểm tra Phase 12 | Chỉ có bằng chứng cục bộ cho các ca này. Không thay đổi quyền hay mật khẩu trên Preview. |

Bằng chứng cục bộ lưu ngoài Git và `dist/` trong `BTEC-Phase12-Verification`. Bản ZIP chỉ chứa ảnh giao diện với dữ liệu minh họa. Với tài khoản thử trên Preview, C là chủ phiếu và D là khách khác, tương ứng vai A và B trong kịch bản Mục 6.2(3). Hai tài khoản quản trị thử là Admin chính và Phó Admin. Khi kết thúc lượt thử này, chưa có đủ bằng chứng đa vai trò trên Preview.

#### 6) Điều kiện qua Phase (Stop Gate)

100% hạng mục kiểm thử bắt buộc phải PASS. Cập nhật kết quả thật và bằng chứng vào bảng trên. Nếu còn lỗi hoặc thiếu bằng chứng, dừng, khắc phục và kiểm tra lại. **Dừng lại, báo cáo và chờ chủ dự án duyệt mới được sang Phase 13.**

**Quyết định ngày 2026-12-20** — Chủ dự án duyệt có điều kiện Phase 12 và cho chuyển sang Phase 13. Gộp phần Preview còn thiếu vào [một lượt kiểm tra tại Phase 14](#bo-sung-12) trước khi phát hành. Giữ nguyên kết quả cục bộ và dòng CHƯA CHẠY ở bảng trên.

<a id="phase-13"></a>

### Phase 13 — Làm mới, polling 60 giây và thông báo

#### 1) Mục tiêu & mã yêu cầu liên kết

**Liên kết** — G04, G01, G03 · Mục 2.4, 5.b–5.c, 6.3.

Đơn và phiếu mới xuất hiện trên trang quản trị theo lịch đã chốt, không giữ kết nối dài hay tiêu tài nguyên ở nền.

**Điểm dừng duyệt giao diện trước khi lập trình**

- [x] Chủ dự án duyệt 6 cặp mockup trong `BTEC-Phase13-Mockup`. Mỗi ảnh đặt máy tính bên trái và điện thoại bên phải. Dùng dữ liệu minh họa. Ảnh và tệp ZIP nằm ngoài Git và `dist/`.
- **01 · Quản lý đơn hàng** — Đặt nút chuông cạnh **Làm mới**. Dòng tổng số đơn hiển thị trạng thái mạng, giờ cập nhật thành công gần nhất và chu kỳ 60 giây. Giữ ô tìm kiếm và bộ lọc, cho phép thông tin xuống dòng trên điện thoại.
- **02 · Quản lý phiếu** — Sau đồng bộ, gộp thay đổi thành một thông báo ngay trong trang, ví dụ “1 phiếu mới · 1 tin nhắn mới”. Cho đóng thông báo, đánh dấu dòng vừa đổi bằng tín hiệu có nhãn dễ tiếp cận. Không tự chuyển trang hoặc thay bộ lọc. Áp dụng cùng cách báo khi có đơn mới.
- **03 · Bật thông báo** — Người trực bấm nút chuông để xem trước. Hộp thoại ở giữa trên máy tính, mở từ cạnh dưới trên điện thoại. Chỉ yêu cầu quyền trình duyệt sau khi bấm **Tiếp tục**. Cho phép **Để sau**, đóng bằng bàn phím và trả tiêu điểm. Mẫu thông báo hệ thống chỉ có tên CLB và “Có cập nhật mới.”, không chứa dữ liệu khách, mã, liên kết riêng hoặc nội dung phiếu.
- **04 · Thông báo trong trang** — Nếu bị chặn hoặc không được hỗ trợ, giải thích ngắn gọn đúng nguyên nhân. Vẫn báo thay đổi trong trang và cho làm mới. Không liên tục hỏi quyền. Tắt thông báo trình duyệt không dừng đồng bộ.
- **05 · Mất kết nối** — Tạm ẩn danh sách, dừng lịch, vô hiệu hóa **Làm mới**, giữ bộ lọc và hiển thị giờ cập nhật thành công gần nhất nếu có. Khi có mạng và tab hiển thị, kiểm tra quyền trước khi hiện lại dữ liệu, đồng bộ bù đúng một lần.
- **06 · Lỗi khi còn mạng** — Giữ bộ lọc và mốc thành công, cho **Thử lại**. Khi đang cập nhật, báo trạng thái và chặn yêu cầu chồng nhau. Nếu mất quyền, xóa dữ liệu quản trị và dừng lịch.
- Hai trang dùng chung cách hiển thị cho Admin chính và Phó Admin. Khi triển khai, đối chiếu bản máy tính 1366 px, điện thoại 390 px và kiểm tra thêm 320, 768 px. Chưa mở Phase 13B.

#### 2) Phạm vi file/module dự kiến tạo hoặc sửa

- Tạo `notifications` và chỉ mục theo mốc thay đổi trong `server/db/schema.ts`, `drizzle/`. Tạo `netlify/functions/admin-changes.ts`, `web/src/admin/useAdminPolling.ts` và `web/src/admin/NotificationToggle.tsx`.
- Cập nhật thao tác ghi đơn, yêu cầu, tin nhắn, `web/src/admin/Orders.tsx` và `web/src/admin/Requests.tsx`.
- Kiểm thử tự động tại `tests/admin-poll.test.ts`.

#### 3) Các bước triển khai cụ thể

- [x] Viết kiểm thử bằng đồng hồ giả cho mốc 0, 59, 60 và 120 giây, khi ẩn tab, mất mạng, quay lại và đăng xuất.
- [x] Ghi mốc thay đổi cùng giao dịch. API xác minh quyền hiện hành, trả phần đã đổi sau mốc gần nhất. Phản hồi không đổi phải nhỏ. Xử lý được nhiều thay đổi cùng thời điểm, gồm cả xóa phiếu.
- [x] Tải một lần khi vào trang. Chỉ đặt một lịch 60 giây/lần nếu đang ở trang Admin, tab hiển thị, có mạng và phiên có quyền. **Làm mới** đồng bộ ngay và đặt lại chu kỳ. Không có Neon Realtime Beta, SSE hay lịch nền trên trang khách.
- [x] Hủy lịch khi ẩn, mất mạng, rời trang hoặc hết quyền. Khi trở lại, hợp nhất các sự kiện thành một lượt đồng bộ, không chồng yêu cầu. Lỗi giữ mốc cũ, báo giờ đồng bộ cuối. Không lặp thông báo đã nhận.
- [x] Cho người trực chủ động bật thông báo trình duyệt. Từ chối hoặc thiếu hỗ trợ vẫn hiện cảnh báo trong trang. Không đưa thông tin cá nhân vào thông báo.

#### 4) Tiêu chí & kịch bản kiểm thử bắt buộc để qua Phase (Phase Exit Gate)

- **Tự động** — Chạy `npm run typecheck`, `npm run lint`, `npm run build` và `npm run vitest -- tests/admin-poll.test.ts`. Tất cả phải kết thúc thành công, không bỏ qua ca bắt buộc.
- **Vitest và API** — Sau lần đầu, trước giây 60 không có truy vấn định kỳ, đến giây 60 có đúng một. Qua 120 giây ẩn hoặc offline có 0 lần gọi mới. Quay lại chỉ đồng bộ một lần. Kiểm tra chu kỳ sau bấm tay, đáp ứng chậm, thu hồi quyền, lấy bù sau lỗi và loại trùng.
- **Admin chính** mở tab hiển thị. **A** tạo đơn và phiếu. Chờ một chu kỳ, ghi thời gian nhận. **Phó Admin** bấm Làm mới để thấy thay đổi ngay và kiểm tra bộ lọc còn nguyên.
- Ẩn tab và thử mất mạng trên **Phó Admin** trong hai chu kỳ. Quan sát mạng, quay lại và kiểm tra đủ dữ liệu không trùng. Thử cấp và từ chối quyền thông báo. **Customer** ở trang theo dõi không gọi API polling quản trị.

#### 5) Bảng ghi nhận kết quả test

| Ngày chạy | Hạng mục test | Lệnh / Kịch bản | Kết quả (PASS/FAIL) | Bằng chứng (log/commit) | Ghi chú |
|---|---|---|---|---|---|
| 2026-12-20 | Giao dịch · TDD | Ghi mốc cùng đơn, phiếu, tin và thay đổi trạng thái | FAIL | `feed-red.log` 12/41 lỗi, `feed-red-writes.log` 9/41 lỗi | Các lần đầu chưa có đủ mốc và dữ liệu danh sách. |
| 2026-12-20 | Giao dịch · kiểm tra lại | Chạy lại 4 tệp sau khi bổ sung bảng và lệnh ghi | PASS | `feed-green-writes.log` 41/41 | Gửi lại, không đổi và hoàn tác không sinh mốc thừa. |
| 2026-12-20 | API · TDD | Đường dẫn, quyền, mốc đầu vào và phân trang | FAIL | `feed-red-api-route.log` thiếu module, `feed-red-api.log` 7/8 lỗi | Kiểm tra cả tài khoản cũ. |
| 2026-12-20 | API · kiểm tra lại | Đọc thay đổi theo ID, qua 100 bản ghi cùng thời điểm, xử lý xóa | PASS | `feed-green-api.log` 186/186, `feed-green-final.log` 187/187 | Mỗi lượt tối đa 100 thay đổi. Khi không đổi, trả mốc, mảng trống và cờ hết trang. |
| 2026-12-20 | Đối chứng âm | Chạy với biến thể cố ý làm sai kiểm tra phiên và thứ tự mốc | FAIL | `feed-red-negative.log` 2/9 lỗi như dự kiến | Chỉ dùng để kiểm tra khả năng phát hiện lỗi của bộ test. Không đưa biến thể vào bản phát hành. |
| 2026-12-20 | Quyền và tính nhất quán | Đổi quyền, xung đột, hết phiên lúc chờ khóa | FAIL | `feed-review-red.log` 6/35 lỗi | Danh sách và mốc cần cùng một ảnh chụp dữ liệu. Phải kiểm tra lại hạn phiên trước khi chốt giao dịch. |
| 2026-12-20 | Giao dịch sau rà soát | Đọc danh sách ở mức repeatable read, kiểm tra hạn phiên trước và sau thao tác | PASS | `da51327`, `feed-review-green.log` 193/193, `review-2.log` 68/68 | Chỉ đọc lại danh sách một lần nếu xung đột 40001. Không tự thử lại lệnh ghi. |
| 2026-12-20 | Lịch · TDD | Đồng hồ giả, hủy yêu cầu chậm, bù thay đổi | FAIL | `poll-red.log` thiếu module, `poll-red-behaviour.log` 13/13 lỗi | Chạy trước khi hoàn thiện lịch. |
| 2026-12-20 | Lịch · kiểm tra lại | Mốc 0, 59, 60, 120 giây, bấm tay, tab ẩn, mất mạng, mất quyền, rời trang | PASS | `poll-green.log` 13/13 | Không có hai lượt chạy chồng nhau. Khi trả lỗi giữ mốc cũ. |
| 2026-12-20 | Danh sách · TDD | Đơn, phiếu và trang khách | FAIL | `list-red.log` 3/4 lỗi, `list-initial.log` 18/19 lỗi | Lần ghép bộ test gặp cả lỗi máy chủ dev và lượt gọi dư. |
| 2026-12-20 | Danh sách · chạy lại | Mở, ẩn rồi hiện lại, giữ bộ lọc và thử lại | FAIL | `list-run2.log` 2/19 lỗi, `list-run3.log` 2/19 lỗi | Phát hiện lượt gọi trùng khi StrictMode gắn lại. Lần sau có hai ca hết thời gian chờ giao diện. |
| 2026-12-20 | Danh sách sau sửa | Khởi động lịch ở useEffect và hủy ngay khi ẩn | PASS | `list-run4.log` 19/19 | Tab ẩn kết hợp mất mạng trong 120 giây giả lập không đọc mới. Quay lại chỉ bù một lần. |
| 2026-12-20 | Chuông · TDD | Hộp thoại, hai tab, cấp quyền và từ chối | FAIL | `ui-red.log` 7/7 lỗi | Chưa có nút chuông. |
| 2026-12-20 | Chuông · kiểm tra lần đầu | Xin quyền sau Tiếp tục, Để sau, Escape và trả tiêu điểm | PASS | `ui-initial.log` 7/7 | Kiểm tra nội dung không có thông tin khách. |
| 2026-12-20 | Chuông và bố cục · ca bổ sung | Tab đến muộn, đổi phiên khi chờ quyền, lỗi bất đồng bộ, tổng đơn trên điện thoại | FAIL | `ui-red-late.log`, `ui-red-delayed.log`, `ui-red-async.log`, `ui-red-layout.log` | Mỗi lần có một lỗi. Giữ các ca này để kiểm thử hồi quy. |
| 2026-12-20 | Chuông sau sửa | Đóng thông báo, từ chối, thiếu hỗ trợ, lưu tùy chọn riêng và bộ nhớ bị chặn | PASS | `ui-green-delayed.log` 9/9, `ui-green.log` 11/11, `ui-views.log` 4/4 | Vẫn thông báo trên trang khi trình duyệt không thể hiển thị. |
| 2026-12-20 | Kiểm tra tĩnh lần đầu | Typecheck và lint khi ghép các phần | FAIL | `integrate-0.log` TS2345, `integrate-1.log` thiếu phụ thuộc fallback | Đã sửa kiểu dữ liệu trong test và cảnh báo React. |
| 2026-12-20 | Đổi tab · hồi quy | Tab nhận thêm trạng thái, hai tab thay phiên ẩn, hiện lại lúc offline hoặc /api/me trả 503 | FAIL | `dup-red.log` 1/14 lỗi, `tab-red.log` 3/3 lỗi | Có thể báo lại cùng phiếu hoặc mất giờ đồng bộ cuối. |
| 2026-12-20 | Đổi tab sau sửa | Tách mốc thông báo khỏi mốc đồng bộ, giữ mốc trong RAM ngoài vùng tạm ẩn | PASS | `dup-green.log` 14/14, `tab-green.log` 14/14 | Chỉ hiện giờ và trạng thái khi chưa kiểm tra lại được phiên. Không ghi nội dung hay mốc vào localStorage. |
| 2026-12-20 | Quy tắc React | Lint sau khi tách ngữ cảnh đồng bộ | FAIL | `tab-lint.log` 2 lỗi | Làm rõ biến tham chiếu React. Chạy lại `tab-lint-fix.log` hết lỗi. |
| 2026-12-20 | Tích hợp Chrome cục bộ | Thử 121 giây mất mạng bằng đồng hồ giả | FAIL | `bridge-1.log`, `bridge-2.log` hết thời gian chờ | Phiên mô phỏng ngắn hơn khoảng mất mạng. Chỉ tăng thời hạn trong bộ thử cục bộ. |
| 2026-12-20 | Tích hợp Chrome cục bộ | Bản build, Functions và Drizzle trên PGlite với phiên thử mô phỏng, một chu kỳ thật | PASS | `bridge-3.log` và `bridge-final.log` 1/1 mỗi lần | Lần cuối Admin đọc thay đổi sau 60.026 ms, nhận đủ đơn, phiếu và tin. Phó Admin làm mới giữ bộ lọc, không gọi khi offline 121 giây giả lập, bù đúng một lần, bị chặn sau thu hồi. Khách không gọi API quản trị. |
| 2026-12-20 | Kiểm tra tĩnh và build | npm run typecheck, npm run lint, npm run build | PASS | `verified-0.log` đến `verified-2.log`, mã thoát 0 | Bản giao diện `7ee021a`. |
| 2026-12-20 | Kiểm thử tự động | npm run vitest -- tests/admin-poll.test.ts và npm run vitest | PASS | `verified-3.log` 14/14, `verified-4.log` 351/351 trong 23 tệp | Bao gồm phân trang 102 sự kiện có cùng thời điểm và đối chiếu mã quyền. |
| 2026-12-20 | Playwright toàn bộ | npm run test:e2e -- --workers=2 | PASS | `verified-5.log` 156/156, 1,6 phút | Các ca có đồng hồ giả, quyền mô phỏng, lỗi mạng, phản hồi muộn, đổi phiên và bù sau lỗi. |
| 2026-12-20 | Đối chiếu giao diện | 6 trạng thái × 320, 390, 768, 1366 px | PASS | 24 ảnh `ui-*.png` ngoài kho, so khớp SHA-256 từng tệp ZIP với ảnh gốc | Đối chiếu trực quan và kiểm tra không tràn ngang. Màn hình nhỏ cho xuống dòng, dòng phiếu giữ cả ngày và giờ. Không quy đổi thành tỷ lệ khớp điểm ảnh. |
| 2026-12-20 | Quyền thông báo Chrome | Bản build cục bộ, dữ liệu giả, hai trạng thái quyền do CDP đặt trong hồ sơ tạm | PASS | `chrome-permission.log` granted và denied | Bật rồi tắt khi được cấp. Khi bị chặn vẫn nhận thông báo trên trang. Không thay đổi quyền trình duyệt của người dùng hay kiểm chứng thông báo hệ điều hành thật. |
| 2026-12-20 | Bảo mật và tài nguyên | Quét tệp Git, bản build và các commit mới, npm audit --omit=dev | PASS | 239 tệp Git, 50 tệp build, 0 khớp giá trị bí mật đã quét. `audit.json` 0 cảnh báo sản xuất | Giữ hai quy tắc rate limit đăng nhập và OTP. Không bật Realtime hoặc thêm SSE. |
| 2026-12-20 | Neon Preview · sao lưu và migration | Xác nhận nhánh không phải Production, đọc lại bản lưu mã hóa, áp dụng 0008 | PASS | 14 bảng public và 3 bộ đếm trước khi chạy. Nhật ký Drizzle từ 8 lên 9, đối chiếu đủ hash và thời điểm, sau đó có 15 bảng public | Bảng notifications ban đầu rỗng. Bản sao mã hóa cục bộ ngoài Git. |
| 2026-12-20 | Neon Preview · đồng thời | Hai kết nối PostgreSQL ghi mốc thử trong hai giao dịch | PASS | Kiểm tra pg_blocking_pids xác nhận lượt sau chờ lượt trước. Đọc đồng thời vẫn thấy 0 sự kiện đã chốt | Hoàn tác cả hai, mốc có thể dùng lại và còn 0 sự kiện. Không thay đổi vai trò. |
| 2026-12-20 | Deploy Preview · Guest | PR #1 tại `7ee021a`, tải hai trang, gọi GET admin-changes, admin-orders, admin-requests và POST admin-changes | PASS | Netlify SUCCESS. Hai trang trả 200 với đúng tên tệp JS đã build. Các API GET trả 401, POST trả 405 | Phản hồi chỉ có error. Đủ no-store, nosniff, same-origin. |
| 2026-12-20 | Kiểm tra Guest bằng trình duyệt | Mở Chrome tạm theo tên kênh trong tiến trình kiểm thử Preview | FAIL | `preview.log` lỗi browserType.launch | Chưa mở được trình duyệt bằng cách này. Kiểm tra lại với tệp Chrome đã cài. |
| 2026-12-20 | Deploy Preview · truy cập trực tiếp | Guest và C mở /admin/don-hang và /admin/phieu | PASS | `preview.log` 4 lượt, 0 yêu cầu danh sách hoặc mốc từ giao diện | Guest về Đăng nhập, C về Tài khoản. Gọi trực tiếp API thay đổi bằng phiên C nhận 403 chỉ có error. |
| 2026-12-20 | Deploy Preview · tạo và gửi lại | C gửi một đơn mua ngay, một phiếu hỗ trợ và một tin thử. Lặp lại từng yêu cầu với cùng mã gửi | PASS | `preview.log` cả 3 lượt đầu 201, cả 3 lượt lặp 200. Neon có 1 order, 1 ticket, 1 message trong notifications | Giữ mẫu Phase 13 trên Preview, không liên hệ hay giao hàng. Đơn mua ngay không dùng giỏ. |
| 2026-12-20 | Neon Preview · đối chiếu sau thử | Đọc trong giao dịch chỉ đọc và so từng bản ghi cũ với bản sao trước 0008 | PASS | 2 đơn, 2 dòng hàng, 4 phiếu và 2 tin cũ còn nguyên. Tổng mới lần lượt 3, 3, 5 và 3 | Đối chiếu lại đủ 9 migration. |
| 2026-12-20 | Deploy Preview · phía khách | C mở trang Yêu cầu của tôi, tab hiển thị hơn hai chu kỳ thật | PASS | `preview.log` 121.718 ms, 0 lần giao diện gọi admin-changes | Tách riêng lệnh gọi API chủ động để kiểm tra 403. |
| 2026-12-20 | Deploy Preview · hai người trực | Admin chính nhận đơn và phiếu sau một chu kỳ thật. Phó Admin bấm Làm mới, kiểm tra bộ lọc, ẩn tab và mất mạng hai chu kỳ, quay lại và kiểm tra thông báo | CHƯA CHẠY | Không có phiên quản trị thật còn hiệu lực cho lượt kiểm tra này. Chrome chạy ẩn cục bộ vẫn trả visible khi chuyển tab | Chưa xác nhận ẩn tab thật, cấp hoặc từ chối quyền và nhận thông báo hệ thống trên Preview. Không thay quyền hay yêu cầu đăng nhập lại. |

Bằng chứng lưu ngoài Git và `dist/` trong `BTEC-Phase13-Verification`. Tệp ZIP chỉ chứa ảnh với dữ liệu minh họa. Bộ thử Chrome cục bộ dùng Functions thật, PGlite và phiên mô phỏng. Phần Preview dùng đúng Netlify PR #1 và Neon nhánh `preview`. Các phép thử cục bộ không thay thế việc nghiệm thu bằng hai phiên quản trị thật.

#### 6) Điều kiện qua Phase (Stop Gate)

100% hạng mục kiểm thử bắt buộc phải PASS. Cập nhật kết quả thật và bằng chứng vào bảng trên. Nếu còn lỗi hoặc thiếu bằng chứng, dừng, khắc phục và kiểm tra lại. **Dừng lại, báo cáo và chờ chủ dự án duyệt mới được sang Phase 13B.**

**Dừng tại Phase 13** — Đã triển khai trên Preview và kiểm thử cục bộ. Chưa đủ bằng chứng với hai vai trò quản trị trên Preview. Chưa mở Phase 13B.

**Quyết định ngày 2026-12-21** — Chủ dự án duyệt có điều kiện Phase 13. Giữ nguyên tổng kết và lịch sử kiểm thử phía trên. [Các ca Preview còn thiếu](#bo-sung-13) sẽ chạy cùng Phase 12 trong đợt kiểm thử Phase 14.

<a id="phase-13b"></a>

### Phase 13B — Rà soát và hoàn thiện giao diện P0

#### 1) Mục tiêu và phạm vi

Chủ dự án bổ sung ngày 19/12/2026. Thực hiện sau khi duyệt Phase 13 và trước Phase 14. Dùng Landing V2 và Studio V3 làm cơ sở để đánh giá toàn bộ hành trình P0 với dữ liệu thử. Trong Phase 6–13 vẫn sửa ngay lỗi cản trở thao tác, khả năng tiếp cận, phân quyền hoặc sử dụng trên điện thoại.

**Lượt đầu ngày 2026-12-21** — Rà soát trải nghiệm Khách hàng sau khi đăng nhập. Ưu tiên ảnh hero phủ hết chiều ngang, lề và trục căn thống nhất, chữ và ảnh có giới hạn kích thước, phản hồi chuyển động nhẹ và tùy chọn giảm chuyển động. Giữ nhận diện, nội dung và chức năng đã duyệt. Gửi mockup máy tính và điện thoại cho chủ dự án duyệt trước khi sửa mã giao diện. Trang công khai, đăng nhập và quản trị nằm ngoài lượt này.

#### 2) Khu vực rà soát

Trang giới thiệu công khai, đăng nhập, hồ sơ và nội dung CLB, cửa hàng, giỏ hàng, yêu thích, đặt hàng, PDF, yêu cầu, trao đổi, thông báo và các trang quản trị đã hoàn thành. Giữ nguyên ranh giới dữ liệu và nghiệp vụ đã duyệt.

#### 3) Các bước thực hiện

- [ ] Đối chiếu ảnh trước khi chỉnh, lập danh sách vấn đề theo trang và vai trò. Thống nhất với chủ dự án các thay đổi nhận diện hoặc bố cục lớn.
- [ ] Đồng bộ màu, chữ tiếng Việt, lưới, khoảng cách, nút, biểu mẫu, hộp thoại và trạng thái tải, trống, lỗi, mất mạng. Rà nội dung và ảnh thật đã được phép sử dụng.
- [ ] Tinh chỉnh chuyển động và phản hồi tương tác. Hỗ trợ bàn phím, giảm chuyển động, thiết bị cảm ứng, bàn phím ảo và màn hình hẹp.
- [ ] Đo tải trang và chi phí tài nguyên trước và sau chỉnh sửa. Tối ưu ảnh, phông chữ và tài nguyên giao diện trong hạn mức miễn phí.

#### Rà soát mockup Khách hàng ngày 2026-12-21

Đo bản build hiện tại ở 1.680 và 390 px với dữ liệu mẫu. Thư mục cục bộ `BTEC-Khach-hang-13B` nằm ngoài Git và `dist/`. Chỉ dùng nội bộ vì có ảnh CLB. Không dùng tệp xem thử làm tài sản công khai.

| Khu vực | Quan sát và phương án chờ duyệt |
|---|---|
| Trang chủ, header và liên hệ | Ở 1.680 px, logo cách trái 210 px, nền hero cách trái 72 px và tiêu đề gần 100 px. Đề xuất hero sát hai mép, chữ 62 px cùng trục logo, thanh đầu 72 px. Điện thoại 390 px dùng tiêu đề khoảng 35 px và thanh đầu 60 px. |
| Về CLB, Sản phẩm và Thành tích | Các tiêu đề trên bản hiện tại khoảng 123, 161 và 108 px ở 1.680 px. Đề xuất cùng cỡ khoảng 52 px, ảnh nhóm sát mép phải, chia lại ảnh hoạt động và các mốc, giữ thứ tự sáu hồ sơ. |
| Cửa hàng và mua hàng | Giảm kích thước tiêu đề và ảnh. Đặt tìm kiếm gần bộ lọc, 2 cột ở 390 px. Bao gồm yêu thích, chi tiết, báo giá, giỏ, mua ngay, giao nhận, giá thay đổi và xác nhận đơn thử. |
| Tài khoản và phiếu | Thống nhất lề và tiêu đề. Nhóm thông tin liên hệ, hướng dẫn, đặt riêng, hỗ trợ, danh sách và trao đổi. Giữ trống, tải, lỗi và mất mạng dưới dạng màn hình minh họa. |

**Kiểm tra riêng bản thiết kế** — Ảnh hiện tại trong `Hien-tai/`. Bản xem thử `Xem-thu.html`, video `Chuyen-dong.mp4` và 48 ảnh máy tính, điện thoại trong `BTEC-24-mockup.zip`. Dùng dữ liệu mẫu và liên kết mô phỏng. Không có kết nối tới API hay thao tác đặt hàng thật.

| Ngày chạy | Hạng mục test | Lệnh / Kịch bản | Kết quả (PASS/FAIL) | Bằng chứng (log/commit) | Ghi chú |
|---|---|---|---|---|---|
| 2026-12-21 | Mockup · lần đầu | Mở Chromium mặc định | FAIL | Thiếu binary headless build 1259 | Dùng Chrome đã cài, không cài thêm package. |
| 2026-12-21 | Mockup · bố cục lần đầu | 22 màn hình × 7 độ rộng | FAIL | Trang Sản phẩm tràn ở 320, 390, 768, 1.024, 1.366 và 1.680 px | Tỷ lệ ảnh của khối khác tác động sang robot và mô hình 3D. Đã tách quy tắc trong bản xem thử. |
| 2026-12-21 | Mockup · sau sửa | 24 màn hình × 320, 390, 768, 1.024, 1.366, 1.680 và 2.560 px | PASS | `check.json` 168 lượt, 0 lỗi chiều ngang hoặc ảnh hỏng | Hero phủ toàn chiều ngang, trục trái tiêu đề và logo trùng nhau. Đối chiếu SHA-256 đủ 48 ảnh ZIP. |
| 2026-12-21 | Mockup · điều hướng | Bài thử chọn nhầm liên kết trong menu duyệt ẩn | FAIL | Lệnh bấm giỏ hàng hết thời gian | Giới hạn bộ chọn trong nội dung chính. |
| 2026-12-21 | Mockup · kiểm tra lại | Chuyển bản 390 px, đổi trang, lọc học kỳ, trở lại máy tính, mở giỏ rồi xem giao nhận | PASS | Chrome không ghi lỗi JavaScript, 8 chuyển động lúc mở và 0 khi giảm chuyển động | Kiểm tra trình diễn. Chưa nghiệm thu mã website trên Preview. |

#### Trang chủ sau đăng nhập · 2026-12-21

Chủ dự án chỉ duyệt cặp mockup Trang chủ nền sáng trong `BTEC-13B-Home-Studio-02` (1.440 và 390 px), bổ sung dải ảnh “Khoảnh khắc đáng nhớ” nối vòng. Bản thử 24 màn hình phía trên được giữ làm lịch sử. Giữ nguyên header, liên hệ, cầu Cần Thơ và footer của website. Các màn hình khác tiếp tục chờ duyệt riêng.

- [x] Hero phủ ngang, hai lối khám phá, ảnh ghép hoạt động, bốn lĩnh vực có thể mở chi tiết, phòng sạch quang khắc, thư viện ảnh và giải Ba robot. Nút gặp gỡ đội ngũ đưa đến sơ đồ tại `/ve-clb#doi-ngu`.
- [x] Dải năm ảnh chạy liên tục khoảng 10 giây mỗi ảnh, có dừng và phát tiếp, rê chuột, vuốt, phím mũi tên và hai nút chuyển. Tắt tự chạy khi giảm chuyển động hoặc ngoài vùng xem. Tải đủ năm ảnh khi đến thư viện, dùng lại URL có hạn từ API cho phần nối vòng.
- [x] Hai ảnh minh họa kỹ thuật mới ở dạng WebP (143.384 và 89.474 byte). Ảnh chip cũ 359.434 byte vẫn dành cho giao diện công khai. Ảnh người, sản phẩm và giải thưởng tiếp tục qua API. CSS chính từ 149.818 lên khoảng 155.280 byte và JS chính từ 393.926 lên khoảng 401.080 byte trước nén. Các số này chỉ so sánh tệp build, chi phí truyền ảnh riêng phụ thuộc phiên và thao tác cuộn.
- [ ] Nghiệm thu trọn Phase 13B và các vai trò thật trên Preview sau các lượt duyệt giao diện tiếp theo.

Mã giao diện `618b8db` trên `develop`. Bằng chứng nội bộ đặt tại `BTEC-13B-Home-Verify`, cùng cấp thư mục mockup và nằm ngoài Git, `dist/`. Dữ liệu ảnh thực tế ghép với phiên mẫu khi kiểm tra bản build cục bộ. Không xuất bản video hay ảnh chụp nội bộ.

#### Về CLB sau đăng nhập · 2026-12-21

Chủ dự án đã duyệt Trang chủ và cặp mockup Về CLB trong `BTEC-13B-About-Studio`. Lượt này chỉ triển khai `/ve-clb` theo mẫu 1.440 và 390 px, giữ nguyên header, khối liên hệ và footer. Bằng chứng trong `BTEC-13B-About-Verify` nằm ngoài Git và `dist/`. Mã giao diện `4871fce` trên `develop`.

- [x] Ảnh thực hành phủ ngang, tín hiệu chạy trên đường mạch và hành trình theo cuộn. Ngày 13/12/2026 là ngày lập đề án. Ba bước thực hành đổi ảnh chính theo mục đang mở.
- [x] Sơ đồ tổ chức có liên kết đến hồ sơ, ba Mentor trước Ban Chủ nhiệm. Giữ thành tích độc lập, ảnh chữ cái dự phòng, hai mục “Đang cập nhật.” và ba quyền lợi. Tôn trọng giảm chuyển động.
- [x] Ảnh 01 và 21 qua kho riêng Preview, thêm tổng cộng 398.584 byte cho hai WebP và hai bản nhỏ. Dùng tác vụ tạm gọi `prepareImages` và `uploadImages` riêng cho hai khóa mới với điều kiện chỉ tạo mới. Không ghi đè 23 phiên bản cũ. Đã thu hồi quyền ghi tạm. CSS chính từ 155.282 lên 164.665 byte, JS chính từ 401.084 lên 405.527 byte trước nén.
- [ ] Chờ chủ dự án duyệt trang đã triển khai. Kiểm tra lại phiên thật cho các vai trò trong lượt nghiệm thu chung. Các trang khác chờ duyệt mockup riêng.

#### Thành tích sau đăng nhập · 2026-12-21

Chủ dự án duyệt mockup máy tính và điện thoại trong `BTEC-13B-Thanh-tich`. Triển khai riêng `/thanh-tich` tại `6ecd76b` trên `develop`. Giữ nguyên header, khối liên hệ, cầu Cần Thơ và footer. Ảnh trước và sau, video, phép đo và nhật ký của lượt này nằm trong `BTEC-13B-Thanh-tich-Verify`, ngoài Git và `dist/`. Chỉ dùng nội bộ.

- [x] Ảnh lễ vinh danh phủ phần bên phải trên máy tính, xuống dưới nội dung trên điện thoại. Cúp và tín hiệu đường mạch chạy hai nhịp rồi dừng. Hai liên kết đến bảng vinh danh và giải tập thể dùng được sau khi tải lại.
- [x] Tính số lượt theo học kỳ từ dữ liệu hồ sơ. Gộp cùng danh hiệu của một người trên một dòng, giữ từng kỳ và liên kết về đúng hồ sơ ở Về CLB. Bố cục thích ứng khi còn một, hai hoặc ba người. Có trạng thái trống, ảnh dự phòng và thông báo số lượt khi lọc bằng bàn phím.
- [x] Phóng nhẹ chân dung khi rê chuột hoặc chọn bằng bàn phím. Khi cuộn, đường mạch chạy đến cờ đích ở giải Ba robot và ba ảnh “Qua ống kính” xuất hiện lần lượt. Tắt chuyển động khi thiết bị yêu cầu giảm chuyển động.
- [x] Dùng lại ảnh riêng qua API CLB, không thêm ảnh sinh viên vào tài nguyên công khai. CSS chính từ 164.665 lên 175.173 byte, JS chính từ 405.527 lên 414.409 byte trước nén. Đây là dung lượng tệp build. Lượng truyền ảnh thực tế còn phụ thuộc phiên, bộ nhớ đệm và vị trí cuộn.
- [x] Chủ dự án duyệt trang Thành tích và chuyển sang Sản phẩm. Các phiên thật sau đăng nhập vẫn chờ kiểm tra chung.

#### Sản phẩm CLB sau đăng nhập · 2026-12-21

Chủ dự án đã duyệt trang Thành tích và chọn lại mockup “Từ bản vẽ đến mô hình” trong `BTEC-13B-San-pham`. Bản thẻ dừng ở bước thử bố cục. Mã `b32f5c6` trên `develop` chỉ làm mới phần trưng bày ở `/san-pham`. Giữ nguyên header, liên hệ, cầu Cần Thơ, footer và Cửa hàng. Ảnh, video và nhật ký kiểm tra đặt trong `BTEC-13B-San-pham-Verify` ngoài Git và `dist/`, chỉ dùng nội bộ.

- [x] Hình minh họa xe xúc hiện từ nét vẽ đến màu và chú thích. Liên kết `#ban-dan` đưa đến mô hình đầu tiên kể cả sau tải lại. Bốn công đoạn xử lý wafer, hai điểm chú thích trên xe và ba bước từ ảnh đến tệp in xuất hiện theo cuộn. Tôn trọng giảm chuyển động.
- [x] Đổi góc nhìn phòng sạch bằng nút, phím mũi tên hoặc vuốt. Phóng to cả ba mô hình, đóng bằng nút hoặc Esc và trả tiêu điểm. Ảnh lỗi có nội dung thay thế. Gỡ cả hộp thoại khi đăng xuất từ tab khác.
- [x] Dùng lại bốn ảnh qua API CLB với URL có hạn. Bản vẽ xe là SVG riêng 52.074 byte. CSS chính từ 175.173 lên 181.650 byte, JS chính từ 414.409 lên 424.156 byte trước nén. Dung lượng tệp build chưa phản ánh lưu lượng ảnh theo phiên.
- [x] Chủ dự án đã duyệt trang Sản phẩm CLB ngày 2026-12-21.

#### Cửa hàng sau đăng nhập · 2026-12-21

Chủ dự án duyệt mockup máy tính và điện thoại trong `BTEC-13B-Cua-hang`. Lượt này chỉ làm mới danh mục, bộ lọc yêu thích và chi tiết tại `/cua-hang` trên `develop` (`48dcb67`, `51fee32`). Bằng chứng lưu ngoài Git và `dist/` trong `BTEC-13B-Cua-hang-Verify`.

- [x] Giữ thứ tự mặc định từ API. Chọn “Giá tăng dần” để xem hàng có giá trước như ảnh minh họa. Bốn cột trên máy tính, hai cột trên điện thoại. Bộ lọc danh mục giữ lựa chọn khi thay đổi kích thước. Thẻ hiện tối đa hai dòng mô tả và phân biệt hàng có giá, ảnh hoặc giá minh họa và hàng cần báo giá.
- [x] Chi tiết mở giữa màn hình máy tính và trượt lên từ cạnh dưới điện thoại. Xem trọn ảnh, mô tả đầy đủ, chọn số lượng, thêm giỏ, mua ngay hoặc gửi phiếu hỏi báo giá. Giữ nguyên xử lý giỏ hàng, nhận hàng, phân quyền, API và dữ liệu.
- [x] Tín hiệu trên mạch ở màn hình rộng, nâng thẻ và phóng nhẹ ảnh khi rê chuột, phản hồi tim và túi hàng, chuyển động khi lọc và mở chi tiết. Tôn trọng tùy chọn giảm chuyển động. Giữ nguyên header, liên hệ, cầu Cần Thơ và footer.
- [ ] Chờ chủ dự án duyệt kết quả Cửa hàng. Các phiên thật sau đăng nhập chờ lượt nghiệm thu chung. Phase 13B còn mở.

#### Quản lý đơn hàng · 2026-12-22

Chủ dự án duyệt mockup G01 cho Admin chính và Phó Admin. Tạm gác Dashboard. Giữ luồng đơn hiện tại trong khi chờ khách hàng chốt yêu cầu. Ảnh duyệt nằm trong `BTEC-13B-Admin-02-Don-hang`, bằng chứng nằm trong `BTEC-13B-Admin-02-Don-hang-Verification` ngoài Git và `dist/`. Dùng dữ liệu minh họa, không tạo hay sửa đơn thật.

- [x] Thanh bên, menu điện thoại, tìm kiếm, lọc trạng thái, 5 đơn mỗi trang. Chỉ Admin chính có lối vào danh sách khách. Giữ nguyên phân quyền và kiểm tra phiên.
- [x] Chi tiết trên máy tính đặt sản phẩm bên trái và người nhận bên phải. Điện thoại ưu tiên liên hệ. Hiển thị số điện thoại từ đơn cho người có quyền. Xác nhận, hoàn thành, hủy và tải lại khi có xung đột theo Phase 10.
- [x] Dấu gạch dưới chuyển theo bộ lọc, làm nổi đơn vừa cập nhật, hiệu ứng hộp thoại và giảm chuyển động. Danh sách giữ lịch 60 giây khi tab hiển thị. Chi tiết có Làm mới và tùy chọn chuông, không mở thêm lịch kiểm tra.
- [ ] Chờ duyệt kết quả G01. Nghiệm thu phiên thật cùng các ca đã gom ở Phase 14. Chưa chuyển Phase.

#### Tổng quan Ban Chủ nhiệm · 2026-12-22

Khách hàng chốt phương án A và chủ dự án yêu cầu triển khai. Thực hiện sớm riêng G06 ở `/admin/tong-quan` trong đợt 13B, commit `f463468`. Giữ nguyên trạng thái đơn, quy trình giao nhận và lịch nghiệm thu D06 ở Phase 21. Không thay đổi cấu trúc dữ liệu.

- [x] Dùng chung khung quản trị với Đơn hàng. Hero tràn chiều ngang, ảnh ATmega32U4 theo mẫu, lời chào theo giờ Việt Nam, 4 chỉ số, danh sách phiếu, đơn và dải sản phẩm. Nguồn ảnh và giấy phép đi kèm tại `web/src/admin/ATmega32U4.txt`.
- [x] Bốn chỉ số dẫn tới danh sách đã lọc. Đơn chờ xác nhận có trạng thái `PENDING`. Phiếu mới là `NEW`. Bộ lọc “Chờ CLB trả lời” lấy phiếu `IN_PROGRESS` còn tồn tại mà tin cuối do khách gửi hoặc CLB chưa gửi tin nào. Sản phẩm cần báo giá có giá trống, đang hiện và thuộc danh mục đang hiện.
- [x] API chỉ đọc theo phiên, tài khoản và quyền hiện tại. Phó Admin không nhận số khách hay liên kết danh sách khách. Dùng lịch 60 giây, dừng khi ẩn tab hoặc mất mạng và có nút Làm mới.
- [ ] Duyệt kết quả giao diện và đối chiếu dữ liệu qua hai phiên quản trị thật tại Phase 14. Giữ bộ ảnh duyệt `BTEC-13B-Tong-quan-Admin-V3-AB` và bằng chứng `BTEC-13B-Tong-quan-Admin-V3-Verification` ngoài Git và dist.

#### Quản lý sản phẩm · 2026-12-22

Chủ dự án duyệt bộ mẫu G02 máy tính và điện thoại trong `BTEC-13B-Admin-03-San-pham`. Mã `9a33eca` trên `develop` cập nhật `/admin/san-pham` cho Admin chính và Phó Admin. Ảnh trước và sau, phép đo và nhật ký ở `BTEC-13B-Admin-03-San-pham-Verification` ngoài Git và `dist/`.

- [x] Dùng khung quản trị chung với G01 và G06, giữ menu theo vai trò, chuông tùy chọn và nút Làm mới. Danh sách 5 sản phẩm mỗi trang, có tìm kiếm, lọc danh mục, trạng thái và lối vào đã lọc từ Tổng quan. Điện thoại có menu thao tác từ cạnh dưới và khôi phục tiêu điểm sau khi đóng.
- [x] Ảnh, trạng thái hiển thị, đếm ký tự, giá tùy chọn và xác nhận ẩn. Hàng mới mặc định ẩn. Khi làm mới biểu mẫu, chỉ đọc danh mục hoặc đối chiếu phiên bản đang sửa. Nếu có xung đột, giữ bản nháp để người dùng kiểm tra và chủ động lưu lại. Giữ nguyên API, lịch kiểm tra 60 giây và điều kiện kiểm tra quyền.
- [x] Chỉ dùng dữ liệu mẫu để kiểm tra giao diện. Không ghi sản phẩm thật. Gợi ý tên sản phẩm dùng câu chung để giữ dữ liệu danh mục ngoài gói tĩnh. Khi nhiều trường cùng lỗi, hiển thị tất cả lỗi tại từng trường.
- [x] Chủ dự án duyệt kết quả G02 ngày 2026-12-22. Các ca phiên thật với hai quản trị viên gom cùng lượt Phase 14.

#### Quản lý phiếu và Danh sách khách hàng · 2026-12-22

Chủ dự án duyệt cả hai bộ mockup máy tính và điện thoại. Mã `610f2ba` trên `develop` cập nhật `/admin/phieu` và `/admin/khach-hang`. Lưu ảnh trước và sau, nhật ký và công cụ đối chiếu ở `BTEC-13B-Admin-04-05-Verification` ngoài Git và `dist/`.

- [x] **G03** · Lọc theo loại, trạng thái và lượt chờ CLB trả lời. Xem trao đổi, yêu cầu đặt làm riêng, nhập phản hồi có bộ đếm và xử lý trạng thái. Trên màn hình hẹp có thể thu gọn thông tin phiếu. Chỉ Admin chính có thao tác xóa kèm xác nhận mã phiếu và hậu quả.
- [x] **G04** · Dùng chung khung điều hướng, thông báo và Làm mới. Giữ lịch đồng bộ 60 giây khi tab hiện, có mạng và còn quyền. Giữ kiểm tra phiên, phiên bản phiếu và bản nháp khi có xung đột.
- [x] **G05** · Chỉ Admin chính có danh sách 10 khách mỗi trang. Giữ ba trường họ tên, email, ngày đăng ký và kiểm tra ETag. Không đổi API, cơ sở dữ liệu hay quyền máy chủ.
- [ ] Chờ chủ dự án xem kết quả G03 và G05. Giữ các ca phiên quản trị thật tại Phase 14. Phase 13B vẫn mở.

#### 4) Tiêu chí nghiệm thu

Chạy typecheck, lint, build, Vitest và Playwright hồi quy. Kiểm tra Preview ở 320, 390, 768 và 1366 px cho Guest, Customer, Phó Admin và Admin chính. Đính kèm bằng chứng trước và sau, kiểm tra không tràn ngang, mất nút, mất tiêu điểm, lộ dữ liệu riêng hoặc sai nghiệp vụ, gồm ba điều kiện Mục 6.2. Chạy lại các luồng bị tác động trước khi chuyển sang nghiệm thu tổng thể.

#### 5) Bảng ghi nhận kết quả test

| Ngày chạy | Hạng mục test | Lệnh / Kịch bản | Kết quả (PASS/FAIL) | Bằng chứng (log/commit) | Ghi chú |
|---|---|---|---|---|---|
| 2026-12-21 | Trang chủ · RED | `npm run vitest -- tests/studio-pages.test.ts` | FAIL | `red-vitest.log` | Thiếu tiêu đề mới và dải ảnh, 2 ca lỗi. |
| 2026-12-21 | Trang chủ · RED trình duyệt | Playwright kiểm tra hero và dải ảnh | FAIL | `red-browser.log` | Cả 2 ca bắt được giao diện cũ. |
| 2026-12-21 | Trang chủ · nội dung và bố cục chung | `npm run vitest -- tests/studio-pages.test.ts tests/studio-layout.test.ts` | PASS | `green-unit.log` | 13/13 ca. |
| 2026-12-21 | Trang chủ · điểm đến và chuyển ảnh | Playwright hai ca mới | PASS | `green-e2e.log` | Đến đúng sơ đồ, lùi và tiến qua điểm nối, tắt chuyển động tự động. |
| 2026-12-21 | Trang chủ · chụp bản build lần đầu | Chrome với dữ liệu giả lập | FAIL | `check.cjs` | Bộ dữ liệu chụp cũ thiếu các bước xử lý wafer. Bổ sung dữ liệu đúng hợp đồng API. |
| 2026-12-21 | Trang chủ · chú thích trên điện thoại | Playwright ở 390 px | FAIL | `red-caption.log` | Ảnh kế bên chỉ lộ một phần vẫn hiện chữ bị cắt. |
| 2026-12-21 | Trang chủ · sau sửa chú thích | Playwright ba ca Trang chủ | PASS | `green-caption.log` | Ẩn chú thích thiếu chỗ, chuyển ảnh qua cảm ứng và bàn phím. |
| 2026-12-21 | Trang chủ · ghi hình lần đầu | Đợi giải mã toàn bộ ảnh kể cả ảnh ngoài màn hình | FAIL | `video.cjs` | Dừng lần chờ ảnh tải lười. Đổi cách đo sang quan sát trực tiếp từng khung. |
| 2026-12-21 | Trang chủ · vòng tự chạy cũ | Chrome ở 1.366 px | FAIL | `loop-fail.json` | 2 khung hình có ảnh chưa tải, bao gồm thời điểm ảnh đi vào vùng xem. |
| 2026-12-21 | Trang chủ · kiểm thử tải ảnh | Playwright kiểm tra ảnh khi cuộn tới thư viện | FAIL | `red-reel-load.log` | Ảnh cuối vẫn chưa tải sau 2 giây. |
| 2026-12-21 | Trang chủ · tải khi tới thư viện | Playwright hai ca Khoảnh khắc | PASS | `green-reel.log` | Đủ năm ảnh và phần nối, vuốt và giảm chuyển động. |
| 2026-12-21 | Trang chủ · vòng tự chạy sau sửa | Chrome 1.366 px, khoảng 55 giây | PASS | `loop.json`, `Khoanh-khac.mp4` | 12.782 lần đo, 0 khung thiếu ảnh, chênh vị trí qua điểm nối 0,16 px. Video trích 12 giây ở tốc độ thật. |
| 2026-12-21 | Trang chủ · biên dịch kiểu | `npm run typecheck` | PASS | `typecheck-final.log` | Không lỗi TypeScript. |
| 2026-12-21 | Trang chủ · quy tắc mã | `npm run lint` | PASS | `lint-final.log` | Không lỗi ESLint. |
| 2026-12-21 | Trang chủ · đóng gói | `npm run build` | PASS | `build-final.log` | Đã tạo bản Vite và hai ảnh WebP. |
| 2026-12-21 | Trang chủ · hồi quy | `npm run vitest` | PASS | `vitest-final.log` | 352/352 ca, 23 tệp. |
| 2026-12-21 | Trang chủ · bố cục | Chrome từ 320 đến 2.560 px | PASS | `measurements.json`, `Home-1440.png`, `Home-390.png` | 11 độ rộng, hero sát hai mép, không tràn ngang, không ảnh lỗi. Giữ component header và footer. Chiều cao toàn trang máy tính khớp 3.628 px, điện thoại dài hơn mẫu 4 px. |
| 2026-12-21 | Trang chủ · hồi quy trình duyệt sau sửa tải ảnh | `npm run test:e2e` | FAIL | `e2e-final.log` | 158/159 ca. `admin-products.spec.ts` chờ đóng biểu mẫu khi đổi quyền trong lúc ghi hình. Chưa xác định nguyên nhân. |
| 2026-12-21 | Trang quản trị · kiểm tra lại | Playwright lặp riêng ca đổi quyền 8 lần | PASS | `retry-admin.log` | 8/8 lần, không sửa mã hoặc kiểm thử quản trị. |
| 2026-12-21 | Trang chủ · chạy lại toàn bộ | `npm run test:e2e` | PASS | `e2e-recheck.log` | 159/159 ca sau khi dừng ghi hình. Theo dõi thêm ca quản trị ở Phase 14. |
| 2026-12-21 | Trang chủ · an toàn đóng gói | `git diff --cached --check` và `safety.cjs` | PASS | Kiểm tra tên tệp, mẫu bí mật và phần thay đổi | Không theo dõi .env cục bộ, không phát hiện mẫu bí mật trong diff đã chọn hay 52 tệp dist. Không có ảnh chụp thử. |
| 2026-12-21 | Preview PR #1 · Guest | Chrome mới, GET / và GET /api/club | PASS | `9563f26`, `preview.log` | Landing công khai trả 200, không có Trang chủ nội bộ. API trả 401. |
| 2026-12-21 | Preview PR #1 · giao diện với API mô phỏng | Chrome 320, 390, 768 và 1.366 px với 3 vai trò mẫu | PASS | `deploy.cjs`, `preview.log`, `index-DLMaZajT.js` | Hai WebP trả 200. Hero kín chiều ngang, trang không tràn. Kiểm tra tự chạy, dừng và chuyển ở 1.366 px. Chưa kiểm tra phiên đăng nhập thật trong lượt này. |
| 2026-12-21 | Về CLB · RED | Vitest trang, ảnh và API | FAIL | `red-vitest.log` | 5/18 ca lỗi do thiếu tiêu đề, hai ảnh mới và URL có hạn cho ba vai trò. |
| 2026-12-21 | Về CLB · RED trình duyệt | Playwright 320, 390, 768, 1.440 px | FAIL | `red-browser.log` | 4/4 ca nhận diện giao diện cũ. |
| 2026-12-21 | Về CLB · ảnh thật Neon Preview | Đối chiếu dự án, nhánh, bucket riêng và quyền đọc, nạp phần bổ sung rồi đọc lại | PASS | `storage-precheck.log`, `storage.log`, `signed-images.log` | Cả bốn tệp khớp từng byte. Hai ảnh lớn ký 900 giây trả 200 với cache riêng, bỏ chữ ký trả 403. Đã kiểm tra thu hồi quyền ghi. |
| 2026-12-21 | Về CLB · nội dung và tương tác | Vitest ba tệp và Playwright `club-home.spec.ts` | PASS | `green-vitest.log`, `green-browser.log` | 18/18 Vitest và 20/20 Playwright trước khi bổ sung hai ca dưới. |
| 2026-12-21 | Về CLB · hiệu ứng điện thoại | Kiểm tra chuyển động ở 390 px | FAIL | `red-motion.log` | Đường mạch trên điện thoại còn tĩnh. |
| 2026-12-21 | Về CLB · mở liên kết trực tiếp | `/ve-clb#hanh-trinh` ở 390 × 600 | FAIL | `hash.log` | Sau khi API trả dữ liệu, trang chưa cuộn đến hành trình. |
| 2026-12-21 | Về CLB · kiểm tra lại | Playwright 6 ca mới | PASS | `green-motion.log` | Tín hiệu trên điện thoại, giảm chuyển động, mở lại hành trình, điều hướng và đổi ảnh. |
| 2026-12-21 | Về CLB · trước và sau | Bản build Chrome, ảnh thật và phiên mẫu | PASS | `Truoc-*.png`, `Ve-CLB-*.png`, `So-do-*.png`, `metrics.json`, `compare.log` | 13 độ rộng 320–2.560 px × 2 trạng thái. Không tràn ngang, không lỗi giải mã ảnh. 1.440 px cao 3.676 px như mẫu. 390 px cao 3.475 px, dài hơn 1 px. |
| 2026-12-21 | Về CLB · biên dịch và hồi quy | `npm run typecheck`, `lint`, `build`, `vitest`, `test:e2e` | PASS | Năm log `*-final.log` tương ứng | 353/353 Vitest, 165/165 Playwright. |
| 2026-12-21 | Về CLB · an toàn đóng gói | `git diff --cached --check`, `safety.cjs` và đối chiếu giá trị bí mật cục bộ | PASS | `4871fce` | Không phát hiện bí mật trong thay đổi hoặc 52 tệp dist. Không thêm ảnh riêng vào gói tĩnh. |
| 2026-12-21 | Về CLB · Preview PR #1 | Guest thật, sau đó API mô phỏng với Customer, Phó Admin, Admin chính | PASS | `preview.cjs`, `preview.log`, `index-C4jz1-tA.js` | Guest về đăng nhập trước khi tải dữ liệu CLB, API trả 401. Ba vai trò mẫu × 320, 390, 768, 1.366, 1.440 px kiểm tra ảnh, liên kết, sơ đồ, hồ sơ và liên hệ. Chưa nghiệm thu phiên thật đã đăng nhập. |
| 2026-12-21 | Thành tích · kiểm thử trước triển khai | Vitest trang Studio và 5 ca Playwright mới | FAIL | `red-unit.log`, `red-browser.log` | Bản cũ trượt 3/9 ca Vitest và 5/5 ca trình duyệt mới. Thiếu bố cục, số lượt, liên kết và hiệu ứng theo mẫu. |
| 2026-12-21 | Thành tích · tương tác | Playwright trang CLB lần đầu sau chỉnh | FAIL | `green-browser.log`, `debug-motion.log` | 26/27 qua. Liên kết hồ sơ phủ thẻ nhận con trỏ thay cho ảnh, khiến thao tác rê chuột vào ảnh hết hạn. |
| 2026-12-21 | Thành tích · hiệu ứng | Rê chuột trên thẻ, đo phóng ảnh, ghi nhận lúc bắt đầu chuyển động và bật giảm chuyển động | PASS | `motion.log` | Đạt 3/3 lượt lặp. Kiểm tra cúp, tín hiệu, đổi kỳ, đường về đích và ảnh khi cuộn. |
| 2026-12-21 | Thành tích · hồi quy Guest | `npm run test:e2e` lần đầu | FAIL | `e2e-final.log` | 169/170 qua. Vite tải thêm mô-đun SVG cúp khi mở trang công khai. Đổi sang URL tài nguyên khi dựng trang Thành tích, giữ nguyên danh sách tài nguyên Guest được phép. |
| 2026-12-21 | Thành tích · sau sửa | Guest và 5 ca mới, sau đó typecheck, lint, build, Vitest và Playwright toàn bộ | PASS | `retry-target.log`, `typecheck-verified.log`, `lint-verified.log`, `build-verified.log`, `vitest-verified.log`, `e2e-verified.log` | 6/6 ca liên quan, 355/355 Vitest và 170/170 Playwright. `git diff --cached --check` đạt, quét thay đổi và 52 tệp build không phát hiện giá trị bí mật. |
| 2026-12-21 | Thành tích · bố cục | Chrome với API mẫu, 18 độ rộng 320–2.560 px × 4 trạng thái lọc | PASS | `before.log`, `metrics.json`, `measure-final.log`, `Hieu-ung.mp4`, `Hieu-ung-390.mp4` | 72/72 lượt đúng số thẻ, ảnh tải được, nền phủ ngang, không tràn. Chiều cao ở 1.440 px từ 3.061 xuống 2.901 px và ở 390 px từ 2.636 xuống 2.564 px. |
| 2026-12-21 | Thành tích · đối chiếu mockup | So RGB cùng tọa độ khi tắt chuyển động, cùng bộ ảnh, 2 ảnh toàn trang và 6 ảnh bảng lọc | PASS | `compare.json`, `compare-final.log`, `Thanh-tich-1440.png`, `Thanh-tich-390.png` | Kích thước khớp cả 8 ảnh. Tỷ lệ điểm ảnh trùng cả ba kênh trên toàn trang là 99,614% và 99,533%. Sáu ảnh theo học kỳ đạt từ 94,052%. Đo trên Chrome với dữ liệu mẫu. |
| 2026-12-21 | Thành tích · Preview PR #1 | Guest thật, sau đó API và ảnh mô phỏng cục bộ cho ba vai trò trên bản JS/CSS đã triển khai | PASS | `preview.cjs`, `preview.log`, `index-yxdhpRPd.js`, `index-9TVayrE0.css` | Guest về đăng nhập trước khi tải dữ liệu CLB, gọi trực tiếp `/api/club` nhận 401. Customer, Phó Admin và Admin chính × 320, 390, 768, 1.366, 1.440 px × 4 bộ lọc. Kiểm tra ảnh, số thẻ, chiều ngang, nút liên hệ và tiêu điểm đúng hồ sơ sau chuyển trang. Chưa thử bằng phiên thật đã đăng nhập. |
| 2026-12-21 | Sản phẩm · trước triển khai | Vitest Studio và 6 ca Playwright mới | FAIL | `red-unit.log`, `red-browser.log` | Trang cũ trượt 2/11 ca đơn vị và 6/6 ca trình duyệt mới. Thiếu phần đầu, xem ảnh, thao tác và chuyển động theo mẫu. |
| 2026-12-21 | Sản phẩm · trả tiêu điểm | Đóng bằng Esc ở 320, 390, 768, 1.440 px | FAIL | `green-browser.log` | 4/6 ca thất bại. Hộp thoại bị gỡ trước khi trả tiêu điểm. Đóng hộp thoại và đưa tiêu điểm về nút mở trước khi gỡ. |
| 2026-12-21 | Sản phẩm · đo lần đầu | 20 độ rộng × 5 trạng thái | FAIL | `layout1.log`, `compare.log` | Hai vùng chạm dùng phần tử giả rộng hơn nút ở 100/100 phép đo. Trang không tràn ngang nhưng bản 390 px ngắn hơn mẫu 12 px, tiêu đề mô hình 3D ngắt dòng sai trên máy tính. Đổi sang nút 44 px, chỉnh chiều cao dòng, độ rộng tiêu đề và khung ảnh lớn. |
| 2026-12-21 | Sản phẩm · sau sửa | Typecheck, lint, build, Vitest và Playwright | PASS | `typecheck-final.log`, `lint-final.log`, `build-final.log`, `vitest-final.log`, `focus-final.log`, `e2e-final.log` | 357/357 Vitest, 6/6 ca mới và 176/176 Playwright toàn bộ. `git diff --cached --check` đạt. Quét thay đổi và 53 tệp build không phát hiện giá trị bí mật. |
| 2026-12-21 | Sản phẩm · hành vi | Chrome mô phỏng cảm ứng 390 px và kiểm tra chuyển động | PASS | `touch.log`, `focus-final.log`, `Hieu-ung.mp4`, `Hieu-ung-390.mp4` | Vuốt tại trang và trong ảnh lớn, chạm thay đổi điểm chú thích, kiểm tra hiệu ứng theo cuộn và tắt khi giảm chuyển động. |
| 2026-12-21 | Sản phẩm · responsive | 320–2.560 px, hai góc nhìn và ba hộp thoại | PASS | `before.log`, `metrics.json`, `measure-final.log` | 100/100 lượt không tràn ngang, ảnh tải được và hộp thoại vừa vùng xem. Chiều cao trang ở 1.440 px từ 3.462 xuống 2.932 px, ở 390 px từ 1.918 lên 2.862 px. |
| 2026-12-21 | Sản phẩm · đối chiếu mockup | So tám ảnh cùng kích thước, vị trí, dữ liệu mẫu và tắt chuyển động trên Chrome | PASS | `compare-final.log`, `compare.json`, `San-pham-1440.png`, `San-pham-390.png` | Toàn trang trùng RGB tuyệt đối 96,753% và 97,835%. Ảnh phóng to trên điện thoại trùng tuyệt đối 86,717%, đạt 99,559% nếu mỗi kênh lệch tối đa 1/255. |
| 2026-12-21 | Sản phẩm · Preview PR #1 | Guest thật và ba vai trò dùng API mẫu trên bản đã triển khai | PASS | `preview.cjs`, `preview.log`, `index-C61rWdfM.js`, `index-Bsuu_r_e.css` | Guest về đăng nhập trước khi tải dữ liệu riêng, gọi trực tiếp `/api/club` trả 401. Customer, Phó Admin và Admin chính × 320, 390, 768, 1.366, 1.440 px kiểm tra ảnh, hộp thoại, bàn phím, điểm chú thích, quy trình và liên hệ. Chưa thử với phiên thật đã đăng nhập. |
| 2026-12-21 | Cửa hàng · RED | Playwright, bốn ca trước sửa | FAIL | `red.log` | Thiếu nút danh mục, chỉ một cột ở 390 px, thiếu hướng dẫn báo giá và hiệu ứng ảnh. |
| 2026-12-21 | Cửa hàng · lần chạy đầu | Hai bộ Playwright Cửa hàng và mua hàng | FAIL | `shop-green.log`, 28/29 đạt | Đo đáy hộp thoại ở 857 px trong lúc trượt. Đợi vị trí cuối đúng 844 px. |
| 2026-12-21 | Cửa hàng · căn biểu tượng | Kiểm tra tâm tim và nút lưu | FAIL | `red-heart.log` | Lệch 10 px do kiểu flex dùng chung. Đã tách nút lưu khỏi nhóm này. |
| 2026-12-21 | Cửa hàng · mô tả | Kiểm tra hàng dài trên điện thoại | FAIL | `red-summary.log` | Ba dòng làm tăng chiều cao thẻ. Giới hạn hai dòng trên thẻ và kiểm tra mô tả đầy đủ trong hộp thoại. |
| 2026-12-21 | Cửa hàng · bản đầu | Toàn bộ kiểm thử và Deploy Preview | PASS | `48dcb67`, `e2e-final.log`, `final-vitest.log`, `preview-48dcb67.log` | 357/357 Vitest, 178/178 Playwright. Guest thật và 15 bố cục với API mẫu. |
| 2026-12-21 | Cửa hàng · ảnh ngang | Thẻ ảnh 4:3 trên điện thoại | FAIL | `red-photo.log` | Ảnh còn khoảng trống. Ảnh ngang tỷ lệ 6:5 đến 4:3 nay lấp đầy thẻ, ảnh rộng hơn và ảnh chi tiết vẫn hiển thị trọn vẹn. |
| 2026-12-21 | Cửa hàng · hồi quy cuối | Typecheck, lint, build, Vitest, Playwright Chrome | PASS | `photo-typecheck.log`, `photo-lint.log`, `final-build.log`, `photo-vitest.log`, `e2e-photo.log` | 357/357 Vitest, 179/179 Playwright. CSS chính 188.775 byte và JS chính 429.162 byte trước nén. |
| 2026-12-21 | Cửa hàng · bố cục và chuyển động | Chrome với API mẫu ở 320, 390, 768, 1.366 và 1.440 px | PASS | `before.log`, `final.log`, `check.cjs`, `Thao-tac-1440.mp4`, `Thao-tac-390.mp4` | Không tràn ngang. HTML của header và footer trùng trước và sau ở từng kích thước. Đáy hàng đầu theo giá tăng ở 1.366 px từ 906 xuống 747 px, ở 390 px từ 901 xuống 629 px. |
| 2026-12-21 | Cửa hàng · đối chiếu ảnh | Năm trạng thái × 1.440 và 390 px, Chrome tắt chuyển động | PASS | `compare.cjs`, `compare.json`, `final-*.png` | 10/10 cặp khớp kích thước. Trên toàn ảnh, 92,63–98,36% điểm ảnh lệch tối đa 10/255 mỗi kênh RGB, 64,62–91,23% trùng tuyệt đối. Có khác biệt do mô tả từ API, vùng lấy ảnh, biểu tượng và tiêu điểm. |
| 2026-12-21 | Cửa hàng · Preview PR #1 | Guest thật và ba vai trò với API mẫu, năm độ rộng | PASS | `preview.cjs`, `preview.log`, `index-boOXpWBC.js`, `index-BxbDnpQg.css` | Guest chuyển sang đăng nhập trước khi đọc dữ liệu riêng, `GET /api/products` trả 401. 15 lượt kiểm tra cột, xem ảnh, số lượng, tạm tính và hỏi báo giá. Kiểm tra thêm bộ lọc yêu thích cho cả ba vai trò. Chưa xác nhận phiên đăng nhập thật. |
| 2026-12-22 | Đơn hàng · RED | Playwright trước khi sửa menu và chi tiết | FAIL | `list-red.log`, `admin-orders.spec.ts`, `order-detail.spec.ts` | 2 ca thiếu menu quản trị. 4 ca bố cục chi tiết chưa đạt thứ tự và kích thước mong đợi. |
| 2026-12-22 | Đơn hàng · tích hợp | Typecheck và các ca biên Playwright | FAIL | `type-1.log`, `long-1.log`, `probe.log`, `bell-red.log` | TypeScript chưa thu hẹp kiểu trang sau khi tách khung quản trị. Mũi tên chi tiết tràn ô 4 px ở 320 px. Hộp thoại chuông chưa nêu rõ thông báo đến lúc mở danh sách. |
| 2026-12-22 | Đơn hàng · chi tiết và xung đột | Bổ sung kiểm tra vùng chạm và cảnh báo 409 | FAIL | `order-detail.spec.ts` | Ghi nhận vùng chạm dưới 44 px và cảnh báo trùng phía sau hộp thoại. Đã chỉnh và kiểm tra lại tiêu điểm khi đóng. |
| 2026-12-22 | Đơn hàng · căn chỉnh ảnh | So ảnh với bản duyệt | FAIL | `after.log`, `after-07-Xung-dot-390.png` | Hộp thoại xung đột ở 390 px đạt 84,38% theo phép so màu. Sau đó phát hiện khoảng cách quanh thông báo đẩy dòng đơn đầu xuống 32 px trên ảnh đã lọc. |
| 2026-12-22 | Đơn hàng · hồi quy | `npm run typecheck`, `lint`, `build`, `vitest`, `test:e2e` | PASS | `final-typecheck.log`, `final-lint.log`, `final-build.log`, `final-vitest.log`, `final-e2e.log`, `scan.log` | 357/357 Vitest và 184/184 Playwright. CSS chính 188.775 → 202.553 byte, JS chính 429.162 → 434.950 byte trước nén. Không thêm gói. Không phát hiện giá trị bí mật trong các tệp đã kiểm tra. |
| 2026-12-22 | Đơn hàng · giao diện | Chrome với API mẫu và giảm chuyển động, 320, 390, 768, 1.366 và 1.440 px | PASS | `check.cjs`, `before.log`, `final.log`, `before-*.png`, `final-*.png` | Không tràn ngang. 10 trạng thái ở 1.366 và 390 px, thêm danh sách và chi tiết ở ba độ rộng còn lại. 26 cặp ảnh có 92,20–98,38% điểm ảnh lệch tối đa 10/255 mỗi kênh RGB. Đo trên toàn ảnh, tính phần lệch chiều cao là không khớp. Đây là so sánh kỹ thuật, còn chờ chủ dự án đánh giá. |
| 2026-12-22 | Đơn hàng · Preview PR #1 lần đầu | Kiểm tra HTML, JS và CSS sau khi đẩy `f45e9a5` | FAIL | `deploy-first.log`, [lượt triển khai](https://app.netlify.com/projects/btec-ic-club/deploys/6b29e9aa977aa2589b3bbc6e) | GitHub và Netlify báo sẵn sàng. Cả URL PR và URL theo mã triển khai vẫn trả `index-boOXpWBC.js` và `index-BxbDnpQg.css` của bản trước. Chưa thấy khung quản trị mới. |
| 2026-12-22 | Đơn hàng · Preview PR #1 lần hai | Đối chiếu tài nguyên sau khi đẩy `f22ebe2` | PASS | `deploy-second.log`, [lượt triển khai](https://app.netlify.com/projects/btec-ic-club/deploys/6b29ebe8b376105d5641b58f) | Cả URL PR và URL riêng đều trả HTTP 200. Hai tệp `index-BFYaWfnI.js` và `index-SxtFMsiw.css` trùng bản build cục bộ và có khung quản trị mới. |
| 2026-12-22 | Đơn hàng · Chrome trên Preview | 4 vai trò × 5 độ rộng, chụp giao diện với dữ liệu mẫu | PASS | `roles.cjs`, `preview.log`, `previewUI.log`, `G01-Don-hang.zip` | 20/20 lượt. Guest thật về đăng nhập và không gọi API quản trị. Mô phỏng API cho Customer, Phó Admin và Admin chính để kiểm tra giới hạn giao diện, menu, bộ lọc, chi tiết và đóng hộp thoại. Không tràn ngang, không lỗi trang. 26 cặp ảnh so với mockup đạt 92,20–98,36% theo phép đo trên. |
| 2026-12-22 | Đơn hàng · phiên quản trị thật | Hai người cùng xử lý một đơn trên Preview sau khi đổi giao diện | Chưa chạy | Chuyển Phase 14 | Chưa thử bằng hai phiên quản trị thật trong đợt này. Ca xung đột giao diện dùng phản hồi 409 mô phỏng. |
| 2026-12-22 | Tổng quan · kiểm thử trước triển khai | Vitest và Playwright | FAIL | `api-red.log`, `ui-red.log` | Chưa có Function, Vite trả 404. Cả 4 ca trình duyệt ban đầu chưa có màn hình và điều hướng tương ứng. |
| 2026-12-22 | Tổng quan · dữ liệu | PostgreSQL cục bộ qua PGlite, phiên Neon Auth mô phỏng, Vite | PASS | `api-green.log` | 13/13 ca của hai tệp. Kiểm tra quyền, sai tài khoản, thu hồi quyền, phiếu mới, tin cuối, hoàn tất, xóa, giá, hàng ẩn, đơn và giới hạn số dòng. |
| 2026-12-22 | Tổng quan · căn ảnh lần đầu | Chrome, 5 độ rộng | FAIL | `first.log`, `first-*.png` | 83,85–89,74% điểm ảnh trong ngưỡng. Thẻ sản phẩm cắt lệch ảnh, chiều cao ở máy tính bảng dư 35 px. |
| 2026-12-22 | Tổng quan · đồng bộ | Vitest kiểm tra số lần đọc thay đổi | FAIL | `poll-red.log` | Mốc không đổi vẫn gọi luồng thông báo. Sau sửa chỉ đọc thêm khi có thay đổi, vẫn tải lại số sản phẩm cần báo giá. |
| 2026-12-22 | Tổng quan · bàn phím | Playwright toàn bộ lần đầu | FAIL | `final-e2e.log` | 188/189. Khi chuyển sản phẩm bằng Enter, chỉ 14% thẻ mới nằm trong màn hình. Đã cuộn dải ảnh vào vùng nhìn thấy. |
| 2026-12-22 | Tổng quan · hồi quy sau sửa | Typecheck, lint, build, Vitest, Playwright 4 worker và rà soát tệp | PASS | `rail-fix.log`, `verified-*.log`, `scan.log` | 361/361 Vitest, 189/189 Playwright. Kiểm tra 27 tệp đã chọn và 55 tệp trong dist, không phát hiện bí mật theo phép rà soát. Ảnh chip khớp tệp nguồn của mẫu A. |
| 2026-12-22 | Tổng quan · ảnh sau sửa | Chrome, dữ liệu mô phỏng, 320, 390, 768, 1.366 và 1.440 px | PASS | `local.log`, `local-*.png`, `shot.cjs` | Không tràn ngang. Năm cặp ảnh có 92,18–96,93% điểm ảnh lệch tối đa 10/255 mỗi kênh RGB, tính cả phần lệch chiều cao. Kiểm tra thêm tên dài và menu Phó Admin. |
| 2026-12-22 | Tổng quan · Preview lần đầu | Đối chiếu HTML, JS, CSS và GET API ẩn danh trên URL PR và URL riêng | FAIL | `first-preview.log`, [lượt triển khai](https://app.netlify.com/projects/btec-ic-club/deploys/6b29f52b566632c54aa8a974) | Sau `f463468`, GitHub và Netlify báo sẵn sàng nhưng hai URL đều trả JS và CSS cũ, API trả 404. Đã đối chiếu mã Git trên GitHub của Dashboard và Function đúng với máy cục bộ. |
| 2026-12-22 | Tổng quan · Preview lần hai | Kiểm tra lại hai URL sau khi đẩy `978d4c0` | PASS | `second-preview.log`, [lượt triển khai](https://app.netlify.com/projects/btec-ic-club/deploys/6b29f5831676226cde69aa49) | HTML trả 200. JS và CSS trùng bản build cục bộ. Guest gọi GET `/api/admin-overview` thật nhận 401, chỉ có lỗi và `Cache-Control: no-store`. |
| 2026-12-22 | Tổng quan · Chrome trên Preview | 4 vai trò × 5 độ rộng, chụp ảnh theo mẫu A | PASS | `roles-preview.log`, `preview.log`, `preview-top.log`, `BTEC-Tong-quan.zip` | 20/20 lượt. Guest thật về đăng nhập và giữ đích. Dùng API mô phỏng cho Customer, Phó Admin và Admin chính để kiểm tra chặn truy cập, menu và liên kết lọc chờ phản hồi. Ảnh dùng dữ liệu mẫu. Không tràn ngang, không lỗi trang. Kết quả so ảnh 92,18–96,93%. |
| 2026-12-22 | Tổng quan · nghiệm thu phiên thật | Đối chiếu số liệu với danh sách, hai người xử lý và thu hồi quyền khi đang mở trang | Chưa chạy | Gom tại Phase 14 | Chưa sử dụng phiên thật của hai quản trị viên trong đợt này. Không ghi đơn hoặc phiếu thật khi kiểm tra giao diện. |
| 2026-12-22 | G02 · kiểm thử trước khi sửa | Playwright lọc G02 | FAIL | `red.log` | 3 ca bắt được thiếu mục đang chọn trong menu, thao tác ba chấm và bộ đếm mô tả. |
| 2026-12-22 | G02 · đối chiếu bản mới | Playwright danh sách và biểu mẫu | FAIL | `green1.log` | 13/14. Mô tả mới xuất hiện cả trong khung đối chiếu và ô nhập. Đã kiểm tra riêng hai vị trí. |
| 2026-12-22 | G02 · ảnh và màu nút | Chrome trên bản build và kiểm tra màu nền | FAIL | `layout-1.log`, `contrast-red.log` | Kiểu chung làm mất nền cam của nút Thêm và nền đậm của nút Ẩn. Sửa ưu tiên CSS, lề điện thoại và cách đặt ảnh. |
| 2026-12-22 | G02 · kiểm tra phiên bản ảnh | Playwright đổi giá và gia hạn URL | FAIL | `price-red.log` | Chữ ký mới của cùng ảnh khiến giao diện mở đối chiếu toàn bộ. Khi so sánh dùng đường dẫn ảnh có phiên bản, vẫn hiển thị URL mới. |
| 2026-12-22 | G02 · rà soát gói tĩnh | Vitest lần đầu | FAIL | `vitest-1.log` | 360/361. Tên sản phẩm mẫu nằm trong gợi ý. Đổi lời nhắc sang “Nhập tên sản phẩm”, giữ nguyên kiểm thử gói phát hành. |
| 2026-12-22 | G02 · hiệu chỉnh màn hình nhỏ | So ảnh 320 và 390 px | FAIL | `layout-2.log`, `layout-3.log` | Độ khớp dưới 90% trên một số màn hình, gồm thông báo lưu và báo lỗi. Đã tinh chỉnh khoảng cách, giữ thông báo lỗi của từng ô. |
| 2026-12-22 | G02 · hồi quy sau sửa | `npm run typecheck`, `npm run lint`, `npm run build`, `npm run vitest`, `npm run test:e2e -- --workers=4` | PASS | `final-typecheck.log`, `final-lint.log`, `build.log`, `final-vitest.log`, `final-e2e.log` | 361/361 Vitest và 194/194 Playwright, gồm 16 ca trong admin-products. JS chính tăng từ 444.358 lên 449.857 byte, CSS từ 214.078 lên 220.501 byte chưa nén. |
| 2026-12-22 | G02 · giao diện cục bộ | Chrome với API giả lập tại 320, 390, 768, 1.366, 1.440 px | PASS | `before.log`, `local.log`, `shot.cjs`, 15 ảnh trước và 32 ảnh sau | 3 màn hình chính × 5 độ rộng, 17 ảnh trạng thái bổ sung. 91,36–98,78% điểm ảnh lệch không quá 10/255 mỗi kênh RGB, tính cả chiều cao chênh lệch. Đây là phép so bố cục, không phải tỷ lệ đạt chức năng. |
| 2026-12-22 | G02 · tương tác, giới hạn và đóng gói | Kiểm tra hover, menu, công tắc, giảm chuyển động, tên dài, thiếu ảnh, giá lớn, diff đã chọn và dist | PASS | `motion.log`, `scan.log`, `git diff --cached --check` | 14 độ rộng từ 320 đến 1.920 px không tràn. Giảm chuyển động tắt chuyển cảnh. Không phát hiện mẫu bí mật trong phần thêm và 55 tệp dist. |
| 2026-12-22 | G02 · Preview lần đầu | So tệp trên URL PR #1 và URL riêng sau `9a33eca` | FAIL | `preview-version.log`, `preview-probe.log`, [lượt triển khai](https://app.netlify.com/projects/btec-ic-club/deploys/6b29fd833de8c328e2635697) | Trạng thái triển khai thành công nhưng hai URL vẫn trả JS `index-VmLRJmOZ.js` và CSS `index-BvbQrnja.css` của bản trước. GitHub có đủ 8 tệp đã sửa. Guest gọi API thật nhận 401. |
| 2026-12-22 | G02 · Preview lần hai | GET HTML, JS, CSS và API thật khi chưa đăng nhập sau `85499f0` | PASS | `preview-version-2.log`, [lượt triển khai](https://app.netlify.com/projects/btec-ic-club/deploys/6b29fdf11676226cde6d982d) | JS `index-Di4FgtIt.js` và CSS `index-DwaII6sS.css` trùng từng byte với bản build cục bộ. GET /api/admin-products trả 401, chỉ có trường lỗi, kèm no-store, nosniff và same-origin. |
| 2026-12-22 | G02 · Chrome trên Preview | 4 vai trò × 5 độ rộng. So 32 ảnh chụp với mẫu duyệt | PASS | `preview.log`, `shot.cjs`, `BTEC-G02-Preview.zip` | 20/20 lượt đúng quyền hiển thị và không tràn ngang. Guest thật về đăng nhập. Customer, Phó Admin, Admin chính và dữ liệu sản phẩm dùng API mô phỏng. Độ khớp theo phép so điểm ảnh 91,36–98,78%. Sáu lần gửi ghi đều được chặn và mô phỏng trong trình duyệt. |
| 2026-12-22 | G02 · nghiệm thu bằng phiên thật | Thêm, sửa, ẩn, hiện, xung đột giữa hai người và thu hồi quyền | Chưa chạy | Gom tại Phase 14 | Không thay dữ liệu Neon trong lượt làm mới giao diện này. |
| 2026-12-22 | G03, G05 · kiểm thử trước khi sửa | Playwright hai trang quản trị | FAIL | `red.log` | 2/2 ca chưa đạt do thiếu điều hướng chung và trạng thái mục đang chọn. |
| 2026-12-22 | G03, G05 · tích hợp | TypeScript và Playwright lần đầu | FAIL | `typecheck-1.log`, `green-1.log` | Bổ sung người dùng và ngữ cảnh đồng bộ cho kiểm thử dựng trang. Playwright đạt 46/47 do tổng khách xuất hiện ở tiêu đề và phân trang. Đã kiểm tra riêng từng vị trí. |
| 2026-12-22 | G03 · điện thoại | Kiểm tra tiêu đề xác nhận xóa và nút gửi | FAIL | `layout-1.log`, `red-mobile.log` | CSS dùng chung làm ẩn tiêu đề hộp thoại và lệch nút gửi. Giới hạn phạm vi quy tắc tiêu đề, sửa lưới phản hồi. |
| 2026-12-22 | G03, G05 · kiểm tra lại | Playwright sau khi sửa điện thoại | PASS | `green-2.log` | 47/47 ca. |
| 2026-12-22 | G03 · máy tính bảng | Đối chiếu phần thông tin đặt làm riêng ở 768 px | FAIL | `layout-2.log`, `red-tablet.log`, `layout-3.log` | Khối thông tin mở rộng sai vị trí. Điều chỉnh lưới cho phần thu gọn và khoảng cách thông báo, chụp lại trong `layout-4.log`. |
| 2026-12-22 | G05 · dữ liệu dài | Đo tràn ngang lần đầu | FAIL | `stress.log`, `diagnose.log` | Bộ đo tính cả tiêu đề bảng ẩn trực quan rộng 1 px ở 8 cỡ nhỏ. Trang không tràn. Sửa phép đo hàng hiển thị và kiểm tra riêng tiêu đề cột trong cây trợ năng. |
| 2026-12-22 | G03, G05 · bố cục | 21 độ rộng từ 320 đến 1.920 px × 3 màn hình, tên, email và tiêu đề dài | PASS | `stress-final.log` | 63/63 bố cục. Có đủ ba tiêu đề cột, kiểm tra rê chuột và tùy chọn giảm chuyển động. |
| 2026-12-22 | G03–G05 · hồi quy | `npm run typecheck`, `npm run lint`, `npm run build`, `npm run vitest`, `npm run test:e2e -- --workers=4` | PASS | `full-typecheck.log`, `full-lint.log`, `full-build.log`, `full-vitest.log`, `full-e2e.log` | Vitest 361/361 trong 23 tệp. Playwright 196/196. |
| 2026-12-22 | G03, G05 · rà soát bí mật | Kiểm tra mẫu khóa trong bản build lần đầu | FAIL | `scan-review.log` | Sáu cảnh báo giả khớp chuỗi mã hóa trong thư viện do so tiền tố không phân biệt chữ hoa và thường. Đã rà soát định dạng, không ghi giá trị ra nhật ký. |
| 2026-12-22 | G03, G05 · kiểm tra lại | Quét thay đổi và gói phát hành theo đúng định dạng, kiểm tra khoảng trắng | PASS | `scan.log`, `git diff --cached --check` | Không phát hiện mẫu bí mật trong thay đổi của 15 tệp và 55 tệp dist. |
| 2026-12-22 | G03, G05 · Chrome cục bộ | Hai đường dẫn × 4 vai trò × 5 độ rộng với dữ liệu mẫu | PASS | `before.log`, `local.log`, `shot.cjs` | 40/40 lượt, không lỗi trang, không ghi dữ liệu. 36 ảnh khớp 90,79–99,06% theo phép đo điểm ảnh, tính cả chênh lệch chiều cao. |
| 2026-12-22 | G03, G05 · Preview lần đầu | Kiểm tra tệp phát hành sau `610f2ba` | FAIL | `preview-version.log`, `preview-version-2.log` | Netlify báo thành công nhưng cả hai URL còn tải `index-Di4FgtIt.js` và `index-DwaII6sS.css` của G02. Một lần thử lại gặp lỗi mạng. Chưa dùng bản này để nghiệm thu. |
| 2026-12-22 | G03, G05 · Preview sau `1d86e96` | Đối chiếu phản hồi HTTP và nội dung tệp với bản build cục bộ | PASS | `preview-version-3.log` | Tệp `index-CNGHfwod.js` và `index-DJglV5wy.css` trùng từng byte. Guest thật gọi GET `/api/admin-requests` và `/api/admin-customers` đều nhận 401, chỉ có trường `error` cùng các header no-store, nosniff và same-origin. |
| 2026-12-22 | G03, G05 · Chrome trên Preview | Hai trang × 4 vai trò × 320, 390, 768, 1366 và 1440 px | PASS | `preview.log`, `shot.cjs`, `BTEC-G03-G05-Preview.zip` | 40/40 lượt đúng quyền hiển thị, không tràn ngang, không lỗi trang, không ghi dữ liệu. Guest thật về đăng nhập. Customer, Phó Admin và Admin chính dùng API mô phỏng. 36 ảnh khớp 90,79–99,04% với mẫu theo tỷ lệ điểm ảnh lệch tối đa 10/255 trên từng kênh màu, tính cả phần chênh chiều cao. |
| 2026-12-22 | G03–G05 · phiên quản trị thật | Hai quản trị viên cùng xử lý, thông báo, thay đổi quyền khi trang đang mở và kiểm tra dữ liệu khách | Chưa chạy | Gom tại Phase 14 | Dùng dữ liệu mẫu cho các màn hình đã đăng nhập trong đợt chỉnh giao diện. |

#### 6) Điều kiện qua Phase (Stop Gate)

Các ca bắt buộc phải đạt và có bằng chứng. Dừng, báo cáo và chờ chủ dự án duyệt giao diện hoàn thiện trước Phase 14. Giữ nguyên bốn mục còn mở từ Phase 4B tại Phase 14.

<a id="phase-14"></a>

### Phase 14 — Kiểm thử nghiệp vụ, bảo mật, sao lưu và phục hồi trên Preview

**Quyết định ngày 2026-12-22.** Chủ dự án duyệt Phase 13B, gồm giao diện khách và Ban Chủ nhiệm, giữ lịch sử kiểm thử và các ca phiên thật còn thiếu ở trên. Bắt đầu Phase 14. Chuỗi duyệt trước phát hành là 14 → 14B → 14C → 15. Không gộp PR #1 hoặc thay đổi Production trong ba bước đầu.

#### 1) Mục tiêu & mã yêu cầu liên kết

**Liên kết** — A01–A03, A05 (phần P0), B01–B03, C01–C05, D01–D04, E01–E02, F01–F03, G01–G05 · Mục 6.2–6.5.

Chốt phiên bản P0 để kiểm thử cùng bằng chứng trước phát hành. Phase này dừng ở bản xem trước và chưa gộp nhánh.

<a id="kiem-thu-chung-14"></a>

#### Một đợt kiểm thử chung trên Preview · Khách hàng và Ban Chủ nhiệm

Ngày 2026-12-22, chủ dự án yêu cầu gộp các luồng liên quan vào cùng đợt Phase 14. Phase 11 đã kiểm tra với C và D trên bản `fb6a9f2`, cần chạy lại trên bản dự kiến phát hành. Các ca còn thiếu của Phase 12, 13 và 13B cần phiên thật. Dùng lịch dưới đây cho cả đợt, đối chiếu các kịch bản chi tiết bên dưới và dùng chung bằng chứng cho các bước trùng nhau. Không tính kết quả mô phỏng thay cho phiên thật.

Chuẩn bị trước dữ liệu thử, kiểm thử tự động, công cụ đối chiếu và xác nhận đúng bản Preview. Tận dụng phiên hợp lệ trong từng hồ sơ trình duyệt riêng. A là Admin chính, B là Phó Admin, C là khách tạo đơn và phiếu, D là khách khác. Guest dùng cửa sổ chưa đăng nhập. Giữ cửa sổ đang dùng cho đến khi xong các ca cần phiên đó. Không yêu cầu gửi thông tin đăng nhập qua chat.

| Thứ tự | Phạm vi | Thao tác và kết quả cần đối chiếu |
|---|---|---|
| 01 | Phase 13B · Tổng quan và danh sách khách | A đối chiếu số liệu với các danh sách và bộ lọc. Chỉ A xem được khách hàng. B, C, D và Guest không thấy danh sách hoặc tổng khách ở giao diện, API hay dữ liệu lưu tạm. Ghi mốc ban đầu trước khi C tạo dữ liệu. |
| 02 | Phase 13B · Sản phẩm, đơn hàng và PDF | A và B thử thêm, sửa, ẩn, hiện sản phẩm mẫu và xử lý cùng một đơn. C đối chiếu cửa hàng, giỏ, đặt hàng và PDF. Thử đổi giá 120.000 ₫ sang 160.000 ₫ lúc đặt theo Mục 6.2. Chưa xác nhận lại thì không tạo đơn, gửi lại không tạo trùng, dữ liệu cũ không ghi đè thay đổi mới. Đối chiếu giá cuối ở cả hai phía. |
| 03 | Phase 11 · Tạo phiếu | C gửi phiếu đặt làm riêng và hỗ trợ kỹ thuật, gồm lối hỏi giá từ sản phẩm. Kiểm tra thử lại sau lỗi mạng, danh sách, chi tiết và liên kết qua đăng nhập. A và B nhận đúng từng phiếu một lần. D và Guest không đọc hoặc gửi tin được bằng liên kết của C. |
| 04 | [Phase 12](#bo-sung-12) và Phase 13B · Trao đổi | B trả lời, C đọc và gửi tiếp, B hoàn tất, C nhắn lại thì phiếu mở lại. Kiểm tra hạn chế xóa của B. A thử hủy rồi xác nhận xóa đúng một phiếu thử riêng. Kiểm tra liên kết, tab cũ và API sau xóa. Giữ một phiếu còn hiệu lực để thử thu hồi quyền. |
| 05 | [Phase 13](#bo-sung-13) và Phase 13B · Đồng bộ | Theo dõi ngay từ bước 01 và dùng đơn, tin nhắn ở các bước trên để kiểm tra chu kỳ 60 giây, Làm mới, bộ lọc, tab ẩn, mất mạng và thông báo thật. Kiểm tra không lặp, không bỏ sót và không lộ nội dung riêng trên màn hình khóa. |
| 06 | [Phase 4B](#bo-sung-4b) và Mục 6.2 · Đổi phiên | Sau các ca cần phiên C và D, thử đổi C → D trên cùng trình duyệt, Quay lại, tải lại và tab cũ. Kiểm tra giỏ, yêu thích, địa chỉ, đơn, PDF, liên kết phiếu và bản nháp. Tách phiên khách theo dõi gia hạn 7 ngày khỏi phiên dùng để đăng xuất. |
| 07 | Phase 12, 13 và 13B · Thu hồi quyền cuối lượt | Sau khi hoàn tất mọi ca cần B, A thu hồi quyền B theo kịch bản đã thống nhất. Kiểm tra tab B đang mở, lần gọi kế tiếp, làm mới, phản hồi đang chờ và dữ liệu cũ. Khôi phục quyền thử theo thỏa thuận và xác nhận phiên cũ vẫn bị từ chối. |

Thực hiện các ca làm hết phiên như đặt lại mật khẩu sau khi hoàn tất phần cần phiên tương ứng. Thử đổi quyền theo thứ tự trên. Các mốc chờ hết hạn thực tế được theo dõi riêng trong cùng đợt, không rút ngắn thời gian rồi ghi đạt. Nếu phải xác thực lại, chỉ mở lại phiên cần thiết. Giữ nguyên dữ liệu cũ và khôi phục các thay đổi thử đã thỏa thuận.

#### Kiểm tra bảo mật và riêng tư trong cùng đợt

- [ ] **Mật khẩu Ban Chủ nhiệm.** Dùng tài khoản thử để kiểm tra đăng nhập, đăng nhập lỗi, đặt lại mật khẩu và thu hồi phiên. Xác nhận ứng dụng không lưu mật khẩu trong hồ sơ, không trả lại mật khẩu hoặc mã băm qua API, không để mật khẩu, OTP, mã phiên hay khóa riêng xuất hiện trong URL, nhật ký, bộ nhớ lưu trữ của trang, Git, gói công khai, ảnh hoặc tệp bằng chứng. Không ghi nội dung yêu cầu đăng nhập vào bằng chứng. Kiểm tra mật khẩu cũ và phiên cũ bị từ chối sau khi đặt lại.
- [ ] **Quyền máy chủ và dữ liệu riêng.** Đối chiếu vai trò, chủ sở hữu, phương thức đăng nhập và phiên bản quyền trên từng luồng, kể cả ảnh riêng, PDF, phản hồi 304 và thông báo. Kiểm tra cookie phiên theo Mục 6.3, kiểm tra nguồn yêu cầu ghi, giới hạn tần suất, đầu vào, ảnh tải lên và phản hồi lỗi. Không lộ dữ liệu khi đổi tài khoản, mất quyền hoặc dùng bộ nhớ đệm.
- [x] **HTTPS và chứng chỉ TLS.** Trên đúng tên miền Preview, kiểm tra chuỗi tin cậy, tên miền, thời hạn, chuyển hướng HTTP sang HTTPS, tài nguyên tải qua HTTPS và các tiêu đề bảo vệ. Ghi nhận chính sách HSTS, CSP, chống nhúng trang, loại nội dung, nguồn giới thiệu và cache dữ liệu riêng. Phân biệt kết quả kết nối HTTPS với kết quả kiểm tra mật khẩu. Kiểm tra lại tên miền phát hành tại Phase 15.
- [ ] **Bằng chứng và sao lưu.** Kiểm tra quyền đọc bản sao lưu, mã hóa, phục hồi ở môi trường biệt lập và giới hạn thông tin xuất ra khi gặp lỗi. Ghi kết quả từng luồng vào bảng Phase 14, kèm commit, thời điểm, vai trò, thiết bị và bằng chứng đã che thông tin. Giữ lịch sử FAIL, ghi rõ ca chưa chạy hoặc chưa đủ bằng chứng. Nếu phát hiện rò rỉ, dừng phát hành, xử lý phạm vi ảnh hưởng và kiểm tra lại.

<a id="bo-sung-13"></a>

#### Kiểm tra Preview bổ sung từ Phase 13 · G04

Theo phê duyệt có điều kiện ngày 2026-12-21, dùng cùng phiên A, B, C và dữ liệu thử với [lượt kiểm tra Phase 12](#bo-sung-12). Chạy trước thao tác thu hồi quyền B. Không cần mở thêm đợt đăng nhập riêng.

- [ ] **A là Admin chính.** Giữ tab quản trị hiển thị, để C gửi đơn và phiếu thử. Đo thời gian tới lượt cập nhật tự động đầu tiên, đối chiếu từng thay đổi và kiểm tra không báo trùng.
- [ ] **B là Phó Admin.** Giữ bộ lọc khi bấm Làm mới. Thử riêng ẩn tab thật và mất mạng trong hai chu kỳ mỗi trường hợp. Kiểm tra không có truy vấn khi dừng, mỗi lần quay lại chỉ bù một lượt, không bỏ sót hay lặp tin.
- [ ] **Thông báo thật.** Kiểm tra cấp và từ chối trên trình duyệt của người trực. Xác nhận thông báo hệ thống chỉ hiển thị nội dung chung, khi bị chặn vẫn báo trong trang. Ghi bằng chứng đã che dữ liệu vào bảng Phase 14.

<a id="bo-sung-12"></a>

#### Một lượt kiểm tra Preview bổ sung từ Phase 12 · Mục 6.2(3)

Theo phê duyệt có điều kiện ngày 2026-12-20, gộp các ca sau vào đợt hồi quy P0 trên cùng bản Preview của Phase 14. Dùng dữ liệu thử riêng cho cả phiếu đặt làm riêng (YC) và hỗ trợ kỹ thuật (HT). Giữ nguyên các phiên thử còn hợp lệ, dùng các hồ sơ trình duyệt tách biệt. Hoàn tất việc cần quyền Phó Admin trước khi thử thu hồi để hạn chế đăng nhập lại.

- [ ] **C là chủ phiếu, D là khách khác.** C mở và gửi được qua danh sách lẫn liên kết. Khi đổi sang D qua Google hoặc OTP, đúng liên kết cũ không cho xem hoặc nhắn. Kiểm tra cả tab cũ, nút Quay lại và API, không lộ tiêu đề hoặc nội dung.
- [x] **B là Phó Admin.** Trả lời và kiểm tra chuyển từ Mới sang Đang trao đổi, đánh dấu Hoàn tất, xác nhận C gửi tiếp thì phiếu mở lại. B không thấy nút xóa và API xóa từ chối.
- [x] **A là Admin chính.** Trên phiếu thử riêng, hủy hộp thoại rồi kiểm tra phiếu vẫn còn. Xác nhận xóa đúng mã. Kiểm tra danh sách, liên kết và tab cũ không còn truy cập được, không ghi thêm tin.
- [x] **Thu hồi quyền trên phiếu còn hiệu lực.** Dùng phiếu chưa xóa để phân biệt mất quyền với mất phiếu. A thu hồi quyền Phó Admin trong kịch bản thử. Tab cũ của B không được đọc, gửi hoặc giữ dữ liệu riêng. Đối chiếu và khôi phục quyền thử sau ca theo thỏa thuận với chủ dự án.

Ghi kết quả từng ca vào bảng Phase 14 cùng commit, thời điểm và bằng chứng đã che thông tin. Không ghi liên kết chứa khóa theo dõi. Chưa chạy thật thì giữ nguyên trạng thái chờ.

<a id="bo-sung-4b"></a>

#### Bốn mục kiểm tra bổ sung trước Go-Live từ Phase 4B

Theo quyết định ngày 2026-12-19, kiểm tra trên Preview, ghi phiên bản, trình duyệt, thời điểm, kết quả thật và bằng chứng đã che thông tin. Mỗi mục dưới đây còn mở. Báo cáo các hạn chế chưa giải quyết cho chủ dự án trước khi xét phát hành.

- [ ] **Google chọn tài khoản.** Với một tài khoản Google đang đăng nhập, đăng xuất khỏi website rồi thử đổi sang tài khoản khác. Kiểm tra `prompt=select_account` ở đích Google và hành vi thực tế. Neon Managed Auth trên Preview chưa chuyển tham số dù đã dùng khóa riêng. Giữ nguyên init, cookie, state và PKCE. Nếu vẫn bị giới hạn, trình phương án để duyệt.
- [ ] **Tab ẩn trên Chrome thật.** Chuyển tab, xác nhận `document.hidden`, xóa dữ liệu riêng và dừng polling, tuyết. Khi trở lại, xác thực lại trước khi hiển thị. Thử đăng xuất hoặc thu hồi quyền từ tab khác và nút Quay lại.
- [ ] **S1 · Gia hạn phiên khách.** Đã đo hạn ban đầu 604.800 giây. Theo dõi phiên thật qua đóng và mở lại trình duyệt, mốc gia hạn, xoay phiên và hết hạn. Đối chiếu thời gian máy chủ, cookie và giao diện mà không ghi giá trị cookie.
- [ ] **R1 và R2 · OTP và callback OAuth.** Thử mã sai, mã cũ sau gửi lại, hết hạn và dùng lại, phân biệt giới hạn Neon với HTTP 429 của Netlify. Dừng khi bị giới hạn, không gửi dồn. Thử callback thiếu hoặc sai state, challenge, verifier hết hạn và phát lại sau giao dịch thành công. Kiểm tra từ chối, làm sạch URL và không cấp phiên trái phép.

#### 2) Phạm vi file/module dự kiến tạo hoặc sửa

- Dự kiến tạo `scripts/backup.ts`, `scripts/verify-backup.ts`, `tests/e2e/p0.spec.ts`, `tests/e2e/p0-online.spec.ts` và `tests/p0-online.test.ts`. Rà soát cấu hình Netlify, kết nối Neon và quyền của tài khoản vận hành.
- Dùng kho lưu sao lưu riêng ngoài Git. Ghi thông tin kiểm tra đã che dữ liệu trong bảng Phase này, không đính kèm bản dump.
- Kiểm thử tự động tại `tests/p0-restore.test.ts`.

#### Vận hành sao lưu theo Mục 6.5

1. Hằng ngày và trước thay đổi lớn, người vận hành do chủ dự án chỉ định đối chiếu dự án, nhánh Preview không phải nhánh chính và kết nối trực tiếp. Nạp tên môi trường, mã nhánh từ CLI và đường dẫn pg_dump đúng phiên bản trong tiến trình chạy. Chạy `npm run backup:preview`. Công cụ chỉ đọc nhánh đã khớp, xuất dữ liệu public tại cùng mốc và lấy các phiên bản ảnh tương ứng. Giữ bản tốt trước đó nếu thiếu tệp, lỗi TLS hoặc không đối chiếu được nhánh.
2. Bản thử mã hóa nằm trong `%LOCALAPPDATA%/BTEC-IC-Club/Backups/Phase14`. Trên máy kiểm tra, đặt `P0_ARCHIVE` thành tên tệp vừa tạo rồi chạy `npm run backup:verify`. Ghi giờ, phiên bản, dung lượng, số dòng, kết quả đối chiếu và thời gian khôi phục. Báo chủ dự án nếu lỗi và chạy lại sau khi xử lý. Không đính kèm tệp sao lưu hay dữ liệu liên hệ vào báo cáo.
3. Trước phát hành, trước mở bán và hằng tháng, người vận hành phục hồi biệt lập, Admin chính kiểm tra độc lập số đơn, tổng tiền, tiếng Việt trên PDF, quyền, chủ phiếu và ảnh. Kiểm tra riêng khả năng lấy lại quyền quản lý Neon Auth qua tài khoản quản trị nhà cung cấp, đối chiếu cấu hình xác minh, OAuth và thu hồi phiên. Chưa phục hồi danh tính từ bản public.
4. Hai lần chạy ngày 22/12 là diễn tập thủ công. [DPAPI CurrentUser](https://learn.microsoft.com/en-us/dotnet/api/system.security.cryptography.dataprotectionscope) phụ thuộc tài khoản Windows tương ứng. Trước vận hành cần chốt người phụ trách và người đối soát, lịch tự động, nơi lưu ngoài máy và cách phục hồi khi mất máy, kiểm soát quyền truy cập cùng chi phí. Không tự chạy công cụ Preview trên Production.

**Cập nhật sau kiểm tra ngày 22/12.** Chủ dự án chọn chuẩn bị tự động hóa và thử phục hồi cục bộ trước. Chưa chọn nơi lưu ngoài máy hoặc người giữ khóa. Không tạo lịch chạy nền hay gửi dữ liệu ra ngoài.

- Dùng Windows PowerShell với Node, npm, Neon CLI đã xác thực, pg_dump phù hợp phiên bản PostgreSQL và cấu hình Preview cục bộ. Đặt `PG_DUMP_PATH` cho tiến trình chạy đến tệp thực thi pg_dump đã kiểm tra. Từ thư mục dự án chạy `npm run backup:cycle`. [Tập lệnh điều phối](../../scripts/backup-preview.ps1) tự tìm đúng một dự án và nhánh Preview không phải nhánh chính. Khi xuất dữ liệu, [backup.ts](../../scripts/backup.ts) còn so mã nhánh đang kết nối với mã từ CLI.
- Mỗi lần chạy xác minh đúng tệp vừa ghi, kể cả khi môi trường còn chọn bản cũ. Chỉ ghi nhận thành công khi lệnh trả mã 0 và có dòng `BTEC_VERIFIED`. Nếu lỗi, kiểm tra bước được báo và giữ nguyên các bản tốt. Không tự xóa bản cũ hoặc lấy bản mới nhất theo thời gian sửa tệp.
- Khi có người vận hành và nơi lưu đã duyệt, lập lịch mỗi ngày, chạy bổ sung trước thay đổi lớn và ngăn hai lượt chạy chồng nhau. Kiểm tra dung lượng, thông báo lỗi và bản tốt gần nhất. Lệnh hiện tại cần máy Windows đang chạy và tài khoản có thể dùng DPAPI. Việc phục hồi độc lập khi mất máy còn cần một bản sao mở được trên máy khác và quy trình giữ khóa riêng, sau đó diễn tập trên máy độc lập.

#### 3) Các bước triển khai cụ thể

- [x] Viết kiểm thử phát hiện bản thiếu ảnh, sai mã kiểm tra, mất chủ phiếu hoặc sai tổng. Chạy diễn tập ở nơi biệt lập, không phục hồi đè bản đang chạy.
- [ ] Thiết lập lịch, người chịu trách nhiệm và người đối soát theo quy trình dưới đây. Tạo bản sao SQL và tệp ảnh từ đúng cùng một mốc thử, mã hóa và kiểm tra tính toàn vẹn.
- [x] Khôi phục sang PGlite rỗng và kho ảnh thử riêng trong bộ nhớ. Đối chiếu số lượng, quyền, liên kết, tổng tiền, PDF, ảnh, hội thoại và các mốc đồng bộ. Còn bước người vận hành và Admin chính đối soát độc lập.
- [ ] Chạy toàn bộ hồi quy P0 trên Deploy Preview ứng với đúng commit dự kiến phát hành. Lưu bằng chứng ba ca mục 6.2, quyền xóa phiếu, lịch polling và kiểm thử trên điện thoại. Chuẩn bị và chạy thử bộ kiểm tra sau phát hành của Phase 15 ngay ở Preview. Hồi quy riêng Phase 4B gồm xác minh email, hai lần đặt mật khẩu đầu tiên, thời hạn, thay đổi quyền, OTP và cấu hình OAuth/SMTP.
- [ ] Hoàn thành phần trước khi gộp của checklist Go-Live P0. Nếu có sửa, kiểm tra lại đúng commit mới. Trình chủ dự án kết quả và phương án quay lui, chờ phê duyệt phát hành riêng.

#### 4) Tiêu chí & kịch bản kiểm thử bắt buộc để qua Phase (Phase Exit Gate)

- **Tự động** — Chạy `npm run typecheck`, `npm run lint`, `npm run build` và `npm run vitest -- tests/p0-restore.test.ts`. Tất cả phải kết thúc thành công, không bỏ qua ca bắt buộc.
- **Vitest và API** — Chạy toàn bộ Vitest, API và `npm run test:e2e -- tests/e2e/p0.spec.ts`. Bản tốt phục hồi thành công, bản hỏng bị phát hiện. Ba lỗi 6.2 không tái xuất. Kiểm chứng cache WebP, phân trang và không phát sinh truy vấn khi tab Admin bị ẩn.
- **Guest, hai Customer, Admin và Phó Admin** chạy lại hành trình đặt hàng, nhận PDF, hai loại phiếu và kiểm tra quyền. Chụp bằng chứng đã che thông tin ở 320, 390, 768 và 1366 px.
- **Người vận hành và Admin chính** đối soát bản phục hồi, kiểm tra tài khoản thử, phông PDF, số đơn, giá và danh sách ảnh. **Chủ dự án** đối chiếu URL Preview, mã commit và bảng kết quả trước khi quyết định cho gộp.

#### 5) Bảng ghi nhận kết quả test

Đợt trình duyệt 22/12/2026 dùng [Deploy Preview PR #1](https://deploy-preview-1--btec-ic-club.netlify.app) tại `dcfc71f`, mã ứng dụng `fa186d2`, Chrome 158.0.8127.110 trên Windows. Tệp bằng chứng nằm ngoài Git tại thư mục cục bộ `BTEC-Phase14-Verification`. Thời gian trong `live-14.log` là UTC, cộng 7 giờ để đối chiếu giờ Việt Nam. Các dòng mở cửa sổ và sự kiện phiên dùng nhãn cửa sổ ban đầu. Hai cửa sổ quản trị đăng nhập chéo nhãn. Khi chạy nghiệp vụ, công cụ ánh xạ theo vai trò thực tế từ máy chủ, A là ADMIN và B là SUB_ADMIN. Đã đối chiếu bốn ID khác nhau trước khi đổi quyền, không lưu các ID vào bảng.

| Ngày chạy | Hạng mục test | Lệnh / Kịch bản | Kết quả (PASS/FAIL) | Bằng chứng (log/commit) | Ghi chú |
|---|---|---|---|---|---|
| 2026-12-22 | Khôi phục · TDD | Vitest trước khi cài đặt | FAIL | `restore-red.log`, `restore-red-behavior.log` | Lần đầu thiếu module, sau đó 4/4 ca phát hiện thiếu kiểm soát nhánh, toàn vẹn, mã hóa và quan hệ dữ liệu. |
| 2026-12-22 | Admin · CSP | Kiểm tra cấu hình Netlify | FAIL | `admin-csp-red.log` | Thiếu chính sách giới hạn mã thực thi và nhúng trang. 2/3 ca qua. |
| 2026-12-22 | Admin · CSP | Kiểm tra lại sau khi thêm quy tắc | PASS | `admin-csp-green.log` | 3/3 ca cấu hình. Cần đối chiếu phản hồi HTTPS thật. |
| 2026-12-22 | Admin · hợp đồng phiên | Vitest PGlite và Neon Auth mô phỏng | PASS | `admin-p0-final.log` | 9/9 ca. Kiểm tra trường JSON, URL, log ứng dụng, cookie, thay mật khẩu, từ chối email chưa xác minh và thời hạn quản trị tối đa 60 phút hoặc ngắn hơn theo nhà cung cấp. |
| 2026-12-22 | Sao lưu · lượt đầu | Kết nối trực tiếp Neon Preview, pg_dump 18.7 | FAIL | `backup-1.log`, `backup-2.log` | libpq độc lập chưa xác minh được chứng chỉ với kho mặc định. Chuyển sang bộ CA của Node, giữ verify-full và channel binding. |
| 2026-12-22 | Sao lưu · danh sách ảnh | SQL đã đọc, đối chiếu khóa ảnh | FAIL | `backup-3.log`, `red-images.log` | Mã teamOk hợp lệ có chữ hoa, bộ kiểm tra cũ từ chối. Bổ sung kiểm thử và giữ nguyên mã. |
| 2026-12-22 | Sao lưu · bản thử | pg_dump theo snapshot đã đối chiếu với Preview | PASS | `backup-4.log` | 15 bảng public và 72 tệp, 3.923.318 byte sau khi nén và bảo vệ bằng DPAPI. Không sao chép schema neon_auth. |
| 2026-12-22 | Phục hồi | npm run backup:verify | PASS | `restore-1.log`, `restore-2.log` | 6/6 ca. So khớp từng bảng, 5 phiếu, đọc và tạo lại 3 PDF, kiểm tra 72 ảnh WebP trong bộ nhớ. Bản hỏng bị từ chối. |
| 2026-12-22 | Chrome · kiểm thử tích hợp ban đầu | Playwright P0 | FAIL | `browser-red.log`, `browser-retry-red.log`, `browser-admin-red.log`, `browser-invalid-red.log`, `browser-admin-green.log` | Chưa nối đủ phiên thử, chưa mô phỏng mất phản hồi, có tranh cổng khi chạy song song, biến URL sai bị bỏ qua, Chrome không giữ thân phản hồi Guest. Đã sửa bộ kiểm tra và dùng GET độc lập. |
| 2026-12-22 | Chrome · chạy lại | Playwright P0 và Guest cục bộ | PASS | `browser-final-parallel.log`, `browser-final.log` | 4/4 ca, Functions thật chạy cục bộ với PGlite và danh tính mô phỏng. Giá 120.000 → 160.000 ₫, thử lại sau mất phản hồi, PDF, xung đột 409, mở lại và xóa cả YC lẫn HT, khách khác nhận 404. |
| 2026-12-22 | Kiểm tra kiểu và lint ban đầu | TypeScript và ESLint trong lúc tích hợp | FAIL | `admin-lint-types-final.log`, `lint-1.log` | Phần sao lưu chưa xong, bắt lỗi có thể đưa chi tiết PostgreSQL vào log. Đã sửa kiểu và chỉ báo bước thất bại. |
| 2026-12-22 | Kiểm tra kiểu | npm run typecheck | PASS | `fa186d2`, `full-status.log` | Mã thoát 0. |
| 2026-12-22 | Kiểm tra quy tắc | npm run lint | PASS | `full-lint.log`, `full-status.log` | Mã thoát 0. |
| 2026-12-22 | Đóng gói | npm run build | PASS | `full-build.log` | Build thành công. |
| 2026-12-22 | Hồi quy API và dữ liệu | npm run vitest có chọn bản sao thật | PASS | `full-vitest.log` | 376/376 trong 25 tệp. |
| 2026-12-22 | Hồi quy trình duyệt | npm run test:e2e -- --workers=4 | PASS | `full-test-e2e.log` | 200/200 trên Chrome cục bộ. |
| 2026-12-22 | Rò rỉ và phụ thuộc | Quét tệp Git, dist, log và npm audit --omit=dev | PASS | `scan-first.log`, `audit-public.log` | Không khớp mẫu bí mật hoặc giá trị đã so trong 270 tệp Git, 55 tệp dist và 39 log. npm không báo lỗ hổng phụ thuộc chạy thật. Không bao gồm log nhà cung cấp. |
| 2026-12-22 | Preview · Guest lần đầu | Playwright trực tiếp sau fa186d2 | FAIL | `online-1.log` | Netlify báo thành công, trình duyệt chưa nhận CSP trên trang chủ. Giữ ca chờ kiểm tra lại. |
| 2026-12-22 | Preview · Guest và CSP | Playwright online trên PR #1 sau dcfc71f | PASS | `online-2.log` | 1/1. Trang công khai tải được ảnh, kiểm tra TLS và các tiêu đề bảo vệ. Guest vào danh sách khách phải đăng nhập, API trả 401 chỉ có lỗi. |
| 2026-12-22 | Preview · HTTPS | Chuyển hướng và kiểm tra tên miền PR #1 | PASS | `public-check.log` | HTTP 301 về đúng HTTPS. TLS 1.3, chuỗi tin cậy và tên khớp, chứng chỉ tới 19/03/2027 UTC. Trang chủ, đăng nhập và hai trang Admin có HSTS, CSP, chống nhúng, nosniff và chính sách nguồn giới thiệu. Hai trang Admin có no-store. |
| 2026-12-22 | Chrome cục bộ · P0 | npm run test:e2e -- tests/e2e/p0.spec.ts | PASS | `local-p0-final.log` | 3/3. Đổi giá, xung đột đơn, PDF, đổi khách và tab cũ trên cả hai loại phiếu. Phiên cục bộ mô phỏng. |
| 2026-12-22 | Preview · màn hình khách | C mở Cửa hàng ở 320, 390, 768 và 1366 px | PASS | `live-14.log` 06:02–06:03 UTC, `guest-after-login-*.png` | Bốn khung Chrome không tràn ngang, không ghi nhận vi phạm CSP. Ảnh đã che vùng thông tin cá nhân. Đây là kích thước giả lập. |
| 2026-12-22 | Preview · 304 | Kiểm tra cùng bộ tiêu đề như phản hồi JSON | FAIL | `live-14.log` 06:04:06 và 06:04:30 | Chrome thấy no-store và ETag trên 304, không thấy nosniff và Referrer-Policy. Giữ riêng khác biệt này khi đối chiếu cấu hình Netlify. Không tính ca đủ ba tiêu đề trên 304 là đạt. |
| 2026-12-22 | Preview · danh sách khách | Phân quyền trước khi xử lý ETag | PASS | `live-14.log` 06:04, 06:10, 06:20–06:21, 06:25 | A nhận 200 phân trang với ba trường từng khách, 304 không có JSON khi còn quyền. Cùng ETag, B/C/D nhận 403, Guest nhận 401. Không có số lượng hoặc hồ sơ trong lỗi. Vào thẳng URL ở B/C/D không hiện bảng. |
| 2026-12-22 | Preview · Tổng quan và ảnh | A, B đối chiếu bộ lọc, C xem ảnh sản phẩm | PASS | `live-14.log` 06:05 và 06:10 | 4 số liệu khớp danh sách. Chrome 1366 và 768 px không tràn ngang trên Tổng quan. Kiểm tra mẫu WebP có cache riêng, thời hạn liên kết 900 giây. |
| 2026-12-22 | Preview · giá và đơn | A tạo mẫu ẩn, B hiện và đổi giá, C xác nhận, B và A xử lý cùng đơn | PASS | `live-14.log` 06:05–06:07 | Ghi sản phẩm cũ trả 409. Giá 120.000 → 160.000 ₫ trả 409 lúc đặt, chưa xác nhận không tăng số đơn. Sau đồng ý có đúng một đơn kể cả gửi lại. A, B, C và PDF thống nhất 160.000 ₫. B xác nhận, A dùng trạng thái cũ nhận 409. D đọc đơn nhận 404. Đã ẩn lại mẫu, C nhận 404. |
| 2026-12-22 | Preview · tab ẩn lần đầu | Chuyển tab dưới Playwright | FAIL | `live-14.log` 06:07–06:08 | Chrome vẫn báo tab hiện. Không dùng khoảng đo này để kết luận về polling. |
| 2026-12-22 | Preview · hai loại phiếu | C tạo YC và HT, thử lại, D dùng đúng liên kết của C | PASS | `live-14.log` 06:08, 06:21 và 06:25 | Mỗi mã xuất hiện một lần. C đọc được, D đọc và gửi đều 404 trên hai loại phiếu. Giao diện D chặn liên kết HT cả khi Quay lại và tải lại. Guest nhận 401 với phiếu HT, đơn, Tổng quan và danh sách khách. Kiểm tra C và D trong hai hồ sơ Chrome riêng. |
| 2026-12-22 | Preview · thông báo và đồng bộ | A cho phép thông báo, B từ chối, đo lượt cập nhật | PASS | `live-14.log` 06:07–06:11, 06:15 và 06:20 | Quyền trình duyệt do Playwright đặt. Chrome nhận nội dung chung, B có thông báo trong trang. Có sự kiện đơn, YC và HT với dữ liệu tối thiểu. Sáu khoảng giữa các lần bắt đầu tải tự động là 64, 69, 65, 68, 68, 65 giây, gồm thời gian chờ phản hồi. Phiếu hỏi giá có một thông báo sau khoảng 21 giây. Chưa quan sát màn hình khóa Windows. |
| 2026-12-22 | Preview · dừng và bù | B làm mới, ẩn tab 122 giây, mất mạng 122 giây | PASS | `live-14.log` 06:07, 06:09–06:11 và 06:14–06:17 | Đã tắt ép tiêu điểm, Chrome xác nhận tab ẩn. Không gọi danh sách hay luồng thay đổi khi ẩn. Tab hiện nhưng ngoại tuyến không gọi API. Mỗi lần trở lại có một lượt lấy thay đổi và một lượt tải danh sách, giữ bộ lọc hỗ trợ. |
| 2026-12-22 | Preview · hội thoại | B trả lời, hoàn tất, C gửi tiếp, B đọc lại | PASS | `live-14.log` 06:10–06:11, 06:22 | Cả YC và HT chuyển Mới → Đang trao đổi → Hoàn tất → Đang trao đổi. B không có nút xóa trên phiếu đã mở và API xóa trả 403 cho cả hai. |
| 2026-12-22 | Preview · thao tác xóa lần đầu | A tìm nút xóa khi khung thông tin đang gập | FAIL | `live-14.log` 06:15:44 | Cửa sổ 636 px cần mở mục thông tin trước. Công cụ chờ hết hạn, chưa xóa phiếu. |
| 2026-12-22 | Preview · xóa thử | A mở thông tin, hủy rồi xác nhận đúng mã YC thử | PASS | `live-14.log` 06:16 và 06:20 | Hủy vẫn đọc được. Sau xóa mềm, API C đọc và gửi đều 404, A đọc 404, danh sách C không còn mã, tab cũ tải lại không còn tiêu đề. Giữ HT để thử đổi quyền. |
| 2026-12-22 | Preview · phiên | Kiểm tra bốn danh tính riêng, cờ cookie và phản hồi | PASS | `live-14.log` 06:17 và 06:20 | HttpOnly, Secure, SameSite=Lax, đúng host và đường dẫn gốc. A/B dùng cookie phiên. C/D có hạn lưu. Không thấy khóa đăng nhập trong các tên khóa lưu trữ đã so hoặc trường bí mật trong JSON đã kiểm. Không thu giá trị mật khẩu. |
| 2026-12-22 | Preview · hỏi báo giá | C từ Cửa hàng mở hỗ trợ, giả lập mất phản hồi sau 201, gửi lại | PASS | `live-14.log` 06:19 | Có sẵn tiêu đề và chủ đề. Lần thử lại cùng bản nháp và mã yêu cầu nhận 200 đúng phiếu, C có một dòng, A và B mỗi bên một sự kiện. |
| 2026-12-22 | Preview · gửi từ danh sách | Đọc từ B ngay khi ô soạn của C còn chứa nội dung | FAIL | `live-14.log` 06:20:34 | Lần đối chiếu đầu chưa thấy đúng một tin. Điều kiện chờ của công cụ chưa phân biệt ô soạn với tin đã gửi. |
| 2026-12-22 | Preview · gửi từ danh sách | Đọc lại mà không gửi thêm | PASS | `live-14.log` 06:20:57 | Ô soạn C rỗng, B nhận đúng một bản tin từ luồng danh sách → chi tiết HT. |
| 2026-12-22 | Preview · chuẩn bị đổi quyền | Dùng lại tab phụ đã đóng sau ca ẩn | FAIL | `live-14.log` 06:21:53 | Chưa thay đổi quyền. Mở tab phụ cùng phiên và đối chiếu lại cả hai vai trò. |
| 2026-12-22 | Preview · thu hồi cuối lượt | A thu hồi rồi cấp lại B trên phiếu HT còn hiệu lực | PASS | `live-14.log` 06:22:37–06:23:22 | Xác nhận nhánh Preview và danh tính bằng giao dịch chỉ đọc. Phiên bản tăng 1 khi thu hồi. Tab B đang mở gửi 401, đọc và gửi API 401. Tab ẩn không hiện lại phản hồi 200 đã giữ chậm, cả hai tab sạch. Sau cấp lại, xác nhận SUB_ADMIN và phiên bản tăng tổng cộng 2. Phiên cũ vẫn 401, A đọc đúng phiếu, không có tin bị từ chối. Chủ dự án đặt lại mật khẩu B sau. |
| 2026-12-22 | Preview · Chrome thật | Ẩn bảng khách của A, ẩn Trang chủ của C, quay lại | PASS | `live-14.log` 06:25 | Bảng biến mất khi ẩn, tuyết dừng. Khi trở lại, /api/me trả 200 và nội dung hiển thị lại. |
| 2026-12-22 | Preview · Google | Bấm Tiếp tục với Google trong cửa sổ thử cô lập | FAIL | `live-14.log` 06:26:25 | Đã tới Google, không có prompt=select_account. Dừng trước khi đăng nhập. Chưa xác nhận đổi tài khoản trên Chrome đang có phiên Google. Không sửa giao dịch OAuth. |
| 2026-12-22 | Preview · sao lưu sau lượt thử | npm run backup:preview và đối chiếu quyền tệp | PASS | `backup-after.log`, `backup-acl.log` | 15 bảng public, 74 ảnh, 3.952.870 byte đã nén và bảo vệ bằng DPAPI. Không có mục Allow cho Everyone, Authenticated Users hay Users trên tệp thử. Không sao chép neon_auth. |
| 2026-12-22 | Phục hồi sau lượt thử | npm run backup:verify và npm run vitest -- tests/p0-restore.test.ts | PASS | `restore-after.log`, `restore-time.log`, `vitest-restore-after.log` | 6/6 mỗi lần. Trong môi trường biệt lập đối chiếu 15 bảng, 74 ảnh WebP, 4 PDF và 8 phiếu kể cả bản đã ẩn. Lần chạy backup:verify khoảng 6 giây tính cả khởi động. Chưa diễn tập mất máy. |
| 2026-12-22 | Quét lại sau lượt thật | Kiểm tra tệp, bằng chứng và lịch sử tới dcfc71f | PASS | `history14.log`, `scan-after.log` | 0 kết quả khớp trên 831 đối tượng nội dung và commit có thể truy cập từ HEAD, 270 tệp Git, 55 tệp dist và 53 log cục bộ. So giá trị cấu hình hiện có cùng mẫu khóa đã chọn. Phạm vi này chưa bao gồm nhật ký bên nhà cung cấp. |
| 2026-12-22 | 304 · đối chứng | Kiểm tra cùng một ảnh công khai trên Netlify bằng HTTPS và ETag | PASS | `follow-public.log` | 200 có đủ tiêu đề. 304 không có thân và khớp ETag. Hai tiêu đề thiếu trên 304 của danh sách khách cũng vắng trên 304 của tài nguyên tĩnh. Không dùng kết quả này thay cho ca đủ ba tiêu đề từng FAIL. |
| 2026-12-22 | Giới hạn · phương thức | Thử GET tới hai đường xử lý POST trước bản sửa | FAIL | `follow-public.log` | 4 và 11 phản hồi 405, chưa quan sát 429. Kiểm tra lại với phương thức thực tế và JSON rỗng, không gửi thư. |
| 2026-12-22 | Giới hạn · bản trước | POST {} trên Preview | PASS | `follow-rate.log` | Gửi mã nhận 429 ở lượt 7, xác thực ở lượt 13. Dừng từng nhóm khi có 429. GET phiên Guest vẫn trả 401. |
| 2026-12-22 | Xác thực · TDD | Chờ Neon và đọc danh sách khách tại ranh giới hết hạn | FAIL | `follow-time-red.log`, `follow-red-2.log` | Hai lượt cùng tái hiện 4 lỗi. Hết hạn khi chờ vẫn có 200, 304 hoặc chuyển hướng thành công. Lượt sau dùng cả Function và xử lý phiên thật cục bộ, chỉ mô phỏng dịch vụ Neon. |
| 2026-12-22 | Xác thực · sửa | Chạy lại 3 tệp phiên, vai trò và OAuth | PASS | `follow-time-green.log`, `32fcd4e` | 141/141. Chặn cookie và ETag quá hạn, thu hồi phiên mới nếu giao dịch Google hết hạn khi đổi mã. Thử lại URL khi cookie giao dịch đã xóa, không cấp phiên mới. Mã OTP bị dịch vụ từ chối trả cùng lỗi, không cấp phiên hay đổi quyền. |
| 2026-12-22 | Quản trị · TDD | Hết hạn lúc giao dịch cấp quyền hoặc tải ảnh đang chạy | FAIL | `follow-admin-red.log` | 2 ca lỗi. Trước sửa, cập nhật quyền trả 200, tạo sản phẩm trả 201 sau hạn. |
| 2026-12-22 | Quản trị · sửa | 4 tệp hồi quy bảo mật và sản phẩm | PASS | `follow-admin-green.log`, `32fcd4e` | 167/167. Kiểm tra hạn trong giao dịch, 401 khi hết phiên, không đổi quyền, không tạo sản phẩm, dọn ảnh mới chưa dùng. |
| 2026-12-22 | Kiểm tra kiểu sau sửa | npm run typecheck | FAIL | `follow-types.log` | Dữ liệu mô phỏng Phó Admin trong ca đổi giá thiếu expiresAt. Đã bổ sung. |
| 2026-12-22 | Chu kỳ sao lưu · TDD | Vitest trước khi có lệnh điều phối | FAIL | `follow-cycle-red.log` | Chưa thể xác nhận đúng tên tệp vừa tạo. |
| 2026-12-22 | Chu kỳ sao lưu · kiểm tra | Mô phỏng CLI trên Windows, kiểm tra đúng tệp | PASS | `follow-cycle-green.log`, `ff2c6ed` | Từ chối Production, nhánh chính, thiếu tên tệp và lỗi phục hồi. Không lấy tên bản cũ từ môi trường. |
| 2026-12-22 | Sao lưu thật và phục hồi cục bộ | npm run backup:cycle rồi npm run backup:verify | PASS | `follow-cycle-real.log`, `follow-restore.log` | Bản Preview ngày 22/12 lúc 06:51:22 UTC, 3.981.382 byte. Kiểm tra lại 6/6 ca, 15 bảng, 74 WebP, 4 PDF, 8 phiếu. Chưa bật lịch hoặc sao chép ra ngoài máy. |
| 2026-12-22 | Hồi quy sau sửa | TypeScript, ESLint, build và Vitest | PASS | `follow-full-typecheck.log`, `follow-full-lint.log`, `follow-build.log`, `follow-full-vitest.log` | Cả bốn lệnh kết thúc 0. 390/390 ca trong 26 tệp. Chu kỳ 604.800 giây dùng đồng hồ thử và Neon mô phỏng, gồm hạn ban đầu, gia hạn, xoay và hết hạn. |
| 2026-12-22 | Hồi quy trình duyệt | Playwright toàn bộ và chạy riêng nhóm P0 | PASS | `follow-e2e.log`, `follow-local.log` | 200/200, gồm Guest trên PR #1 trước khi đẩy bản sửa và các ca cục bộ. Chạy riêng P0 cục bộ 4/4. Phiên A/B và đổi C sang D trong nhóm này là mô phỏng. |
| 2026-12-22 | Neon Preview | Đọc cấu hình nhánh không phải nhánh chính | PASS | `follow-config.log` | Google standard, đăng nhập email và thu hồi phiên sau đặt lại mật khẩu đều bật. Email dùng shared, Verify at Sign-up tắt, ứng dụng vẫn yêu cầu email đã xác minh. Xuất log Auth đang bật. Không sửa cấu hình. |
| 2026-12-22 | Preview sau sửa · Guest và C | Chrome, HTTPS và khởi động lại hồ sơ thử của C | PASS | `ff2c6ed`, `follow-online-ff2c6ed.log`, `follow-roles-ff2c6ed.log`, `follow-https-ff2c6ed.log` | Guest 1/1. Chrome mở lại hồ sơ C nhận 200 từ /api/me, còn 10.025 phút. API khách hàng, quản trị sản phẩm và Tổng quan trả 403 chỉ có lỗi, đủ ba tiêu đề. URL trực tiếp không hiện bảng. HTTPS, chuyển hướng và no-store trên hai trang Admin đạt. |
| 2026-12-22 | Preview sau sửa · Google | Bắt đầu Google bằng Guest trong phiên cô lập | FAIL | `follow-roles-ff2c6ed.log` | URL tới Google có state và PKCE nhưng thiếu select_account. Chưa đăng nhập Google, không thay đổi cấu hình hoặc luồng chuyển hướng. |
| 2026-12-22 | Preview sau sửa · HTTP 429 | POST {} không có thông tin tài khoản | PASS | `follow-rate-ff2c6ed.log` | Gửi mã nhận 429 ở lượt 6, đăng nhập ở lượt 14. GET phiên riêng vẫn trả 401. Đạt tiêu chí quan sát 429, chưa chứng minh chặn chính xác ngay lượt 4 và 11. Không có OTP thật được gửi. |
| 2026-12-22 | Netlify · chặn ngay tại ngưỡng | POST JSON rỗng trên Preview `0d4efae` | FAIL | `closing-rate-timed.log` | Lượt 4 gửi mã và 11 đăng nhập vẫn nhận 400. Không kết luận có gửi được thêm mã hay vượt hạn mức riêng của Neon. |
| 2026-12-22 | Netlify · chặn trễ và mở lại | Cùng lượt kiểm tra, chờ sau yêu cầu vượt ngưỡng | PASS | `closing-rate-timed.log` | Cả hai trả 429 ở lượt kiểm tra tiếp theo sau khoảng 11 giây. Dừng và đợi 73 giây, cả hai lại trả 400. Không gửi thư hay dùng thông tin tài khoản. |
| 2026-12-22 | Nhật ký Preview · Neon | Đếm và so khớp mẫu trong bộ nhớ | PASS | `closing-neon-counts.log`, `closing-neon-week.log` | Trong 347 bản ghi Storage 24 giờ và 597 bản ghi PostgreSQL 7 ngày không khớp mẫu thông tin xác thực hoặc địa chỉ email đã kiểm tra. Không lưu bản ghi thô. Chỉ áp dụng cho mẫu này. |
| 2026-12-22 | Nhật ký Preview · Auth và Functions | Kiểm tra khả năng đọc và đối chiếu | FAIL | `closing-neon-week.log`, `closing-netlify-counts.log` | Neon Auth không trả bản ghi trong 7 ngày. CLI Netlify lỗi EXDEV khi khởi tạo cấu hình, cơ chế duyệt tự động chặn phương án cấu hình tạm. Chưa kết luận về nội dung hay quyền truy cập nhật ký hai dịch vụ. |
| 2026-12-22 | Biểu mẫu · TDD | Playwright chặn đường gọi ở trình duyệt, chỉ dùng dữ liệu thử | FAIL | `closing-forms-red.log` | Cả hai ca tái hiện 4 và 11 lượt gọi thay vì tối đa 3 và 10. |
| 2026-12-22 | Biểu mẫu · kiểm tra lại | Chạy nhóm đăng nhập | PASS | `closing-forms-green.log`, `closing-e2e.log` | 7/7 ca. Giữ mã đã nhập khi bị giới hạn gửi lại, vẫn cho xác minh, gửi lại được sau 60 giây. Đổi tab đăng nhập vẫn tính chung lượt xác minh và mật khẩu. |
| 2026-12-22 | Đơn mới · tự cập nhật cục bộ | Chrome, Functions thật, PGlite, phiên mô phỏng, không bấm Làm mới trước khi nhận đơn | PASS | `closing-notice.log`, `closing-notice-liveclock.log` | Chạy với đồng hồ mô phỏng rồi chạy lại bằng thời gian thực. Từ lúc chặn phản hồi 201 tới khi thấy đơn là 58.985 ms với A và 58.986 ms với B. Thử lại đơn cũ, mỗi bên chỉ có một đơn. Một thông báo trình duyệt chung, B từ chối quyền vẫn thấy trên trang. Làm mới không báo lặp. Chưa đo trên Preview với đơn mới hoặc quan sát màn hình khóa. |
| 2026-12-22 | API Admin · dữ liệu kiểm thử | Sáu API cho từng vai trò | FAIL | `closing-admin.log` | Hai ca dùng GET thiếu mã đơn nên nhận 400. Sửa ca kiểm thử để gọi danh sách bằng POST có bộ lọc đúng như giao diện. |
| 2026-12-22 | API Admin · kiểm tra lại | Phiên ký cục bộ, PGlite và dịch vụ Neon Auth mô phỏng | PASS | `closing-admin-ok.log`, `closing-admin-rechecked.log` | 11/11 ca. A và B đọc Tổng quan, thay đổi, sản phẩm, đơn và phiếu. Danh sách khách chỉ A đọc được, B nhận 403. A có thể nhận 304 khi còn quyền. Khi dịch vụ lỗi cả sáu trả 503 không lộ cookie thử, khi tăng phiên bản cả sáu trả 401, không trả ETag. Không ghi ra console trong các ca đã chạy. |
| 2026-12-22 | ESLint | npm run lint | FAIL | `closing-lint.log` | Quy tắc React báo lỗi đọc đồng hồ trong thành phần. Đã tách hàm ghi nhận lượt gửi khi người dùng thao tác. |
| 2026-12-22 | Kiểm tra bản sửa | TypeScript, ESLint, build và Playwright | PASS | `closing-typecheck.log`, `closing-lint2.log`, `closing-build.log`, `closing-e2e.log` | Ba lệnh đầu trả 0. 203/203 ca trình duyệt, gồm kiểm tra Guest trên Preview trước khi đẩy và các ca cục bộ. |
| 2026-12-22 | Hồi quy đồng thời | Chạy Vitest cùng Playwright | FAIL | `closing-vitest.log` | 391/392. Ca tạo ảnh WebP vượt 5.000 ms. |
| 2026-12-22 | Hồi quy tuần tự | Chạy lại nhóm ảnh rồi toàn bộ Vitest | PASS | `closing-vitest-image.log`, `closing-vitest-alone.log` | 4/4 và 392/392 ca, 26 tệp. Không đổi giới hạn thời gian hoặc bỏ ca. |
| 2026-12-22 | Preview · Guest sau sửa | PR #1 tại `ebd11a4` | PASS | `closing-preview-ebd11a4.log` | 1/1. Guest bị chặn khi truy cập trang và API quản trị. Ca này không xác nhận phiên bản biểu mẫu. |
| 2026-12-22 | Preview · phiên bản biểu mẫu | Chrome chặn toàn bộ POST bằng phản hồi thử | FAIL | `closing-preview-form-ebd11a4.log`, `closing-preview-form2-ebd11a4.log` | Chờ thông báo giới hạn quá hạn. Lần hai đếm được 4 lượt gửi. URL riêng của bản triển khai và URL PR cùng trả index-CNGHfwod.js, thiếu phần chặn gửi dồn. GitHub có bản sửa, mã cục bộ là index-Bxfbe8qk.js. Trạng thái triển khai thành công chưa đủ bằng chứng. |
| 2026-12-22 | Preview · đối chiếu sau triển khai lại | PR #1 tại `1499df2`, mã ứng dụng `ebd11a4` | PASS | `closing-bundle-1499df2.log`, `closing-preview-1499df2.log` | Tệp index-Bxfbe8qk.js ở cả URL bản triển khai và URL PR trùng nội dung bản dựng cục bộ. Guest 1/1. Không xác định được nguyên nhân bản trước phục vụ tệp cũ. |
| 2026-12-22 | Preview · biểu mẫu sau triển khai lại | Chrome tải trang thật, chặn POST tại trình duyệt | PASS | `closing-preview-form-1499df2.log` | 4 lần bấm gửi mã chỉ phát 3 yêu cầu, 11 lần xác minh chỉ phát 10 yêu cầu. Không gửi dữ liệu đăng nhập lên máy chủ. Đây là kiểm tra biểu mẫu, không thay thế kết quả giới hạn Netlify. |
| 2026-12-22 | Quét mẫu bí mật tại `1499df2` | Đối chiếu Git, dist và log kiểm tra cục bộ | PASS | `scan.cjs`, `git14.cjs` | Không khớp mẫu trong 272 tệp theo dõi, 55 tệp dist, 107 tệp log và 861 đối tượng lịch sử đã quét. Không kết luận thay cho nhật ký nhà cung cấp. |

#### 6) Điều kiện qua Phase (Stop Gate)

100% hạng mục kiểm thử bắt buộc phải PASS, có bằng chứng và kết quả thật. Nếu còn lỗi hoặc thiếu bằng chứng, dừng, khắc phục và kiểm tra lại. **Dừng, báo cáo và chờ chủ dự án duyệt Phase 14 trước khi sang Phase 14B.** Chưa được gộp nhánh.

**Kết luận ngày 22/12/2026 — Phase 14 đang triển khai, chưa đủ điều kiện phát hành.** Các kết quả đạt ở trên chỉ áp dụng cho kịch bản và phiên bản đã nêu. Các việc còn mở gồm

- Phiên thật trên cùng hồ sơ trình duyệt khi C đăng xuất rồi đổi sang D, bao gồm Quay lại, bản nháp, giỏ, yêu thích, địa chỉ và PDF. Đã có hồi quy tự động và kiểm tra chéo ở hai hồ sơ riêng. Giữ phiên khách còn hiệu lực để theo dõi mốc 7 ngày.
- Kiểm tra lại mật khẩu cũ, đặt lại qua OTP và thu hồi phiên sau đặt lại trên bản hiện hành, các ca OTP và OAuth hết hạn, dùng lại, đổi tài khoản Google, cấu hình SMTP và quyền xem log tại nhà cung cấp. B đã được cấp lại quyền, chủ dự án chọn tự đặt lại mật khẩu website sau. Kết quả cũ của Phase 4B vẫn nằm tại đợt kiểm tra gốc.
- Đối chiếu thông báo trên màn hình khóa, chu kỳ tự động riêng cho đơn mới, soát các giới hạn gửi và đối chiếu khác biệt tiêu đề ở 304. [Phản hồi 304](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/304) không có thân. Mã nguồn gắn tiêu đề tại `server/http.ts` nhưng phép đo hiện tại chưa xác định tầng nào loại bỏ hai tiêu đề đó. Quyền đọc dữ liệu đã được kiểm tra riêng.
- Hoàn tất đối soát độc lập của Admin chính và người vận hành, thiết lập lịch sao lưu, thử phục hồi khi mất máy, xác nhận cấu hình khôi phục Auth và checklist trước phát hành. Trước bước phát hành, chạy lại các ca ảnh hưởng trên bản cuối.

Không mở thêm lượt đăng nhập chỉ để lặp các ca đã đạt. Giữ sản phẩm thử ở trạng thái ẩn, đơn thử đã xác nhận, YC thử đã ẩn và hai HT thử. Không dọn dữ liệu cũ.

#### Đối chiếu sau sửa trên Preview ngày 22/12/2026

- **Hạn phiên.** `32fcd4e` kiểm tra hạn khi Neon trả về, khi đọc hồ sơ, trong giao dịch danh sách, khi đổi quyền và lưu sản phẩm. Đã chạy lại kiểm thử tự động. Trên Preview `ff2c6ed` đã kiểm tra Guest và phiên C mở lại. Các ca thành công dùng A và B trong đợt trước thuộc `dcfc71f`. Gộp đối chiếu A/B trên bản mới vào lượt nghiệm thu tiếp theo.
- **Phản hồi 304.** Theo [RFC 9110, mục 15.4.5](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.4.5), 304 không có thân và không bắt buộc lặp hai tiêu đề nosniff và Referrer-Policy. Tiếp tục kiểm tra đủ hai tiêu đề ở phản hồi JSON có thân, kiểm tra phiên, ETag, no-store và không có thân ở 304. Kiểm thử Function vẫn yêu cầu cả ba tiêu đề. Kết quả đối chứng tệp tĩnh phù hợp với việc lược tiêu đề khi phân phối 304. Chưa xác định được chính xác tầng lược. [Quy tắc tiêu đề Netlify](https://docs.netlify.com/manage/routing/headers/) không áp dụng trực tiếp cho đầu ra Functions. Giữ nguyên lịch sử FAIL và không đổi 304 thành 200 để làm đẹp số liệu.
- **Giới hạn và nhật ký.** Hai quy tắc Netlify cùng hoạt động, chưa bảo đảm giới hạn chính xác theo từng lượt trên Preview. Chưa kết luận giới hạn riêng của Neon từ các lần gửi JSON rỗng. CLI đọc được cấu hình xuất nhật ký Auth nhưng truy vấn theo dịch vụ trên Preview không trả bản ghi trong sáu giờ đã kiểm tra (`follow-neon-logs.log`). Chưa đủ bằng chứng để đánh giá nội dung hoặc quyền đọc nhật ký của nhà cung cấp, kể cả Netlify.
- **Google và email.** [Better Auth](https://better-auth.com/docs/authentication/google) hỗ trợ chọn tài khoản ở cấu hình nhà cung cấp. CLI Neon đang dùng chưa có tùy chọn này cho Google. Giữ nguyên bước trung gian, cookie, state và PKCE. Đề xuất hướng dẫn khách dùng mã email khi muốn chuyển tài khoản trong lúc chờ tính năng tương ứng ở Neon. Chưa thay đổi UI. Kiểm tra điều kiện gửi thư thật và kênh khôi phục trước phát hành.
- **Chưa đủ bằng chứng.** Vẫn chờ các mốc thời gian thực và kiểm tra hộp thư, đổi tài khoản trong cùng hồ sơ, xác minh màn hình khóa, thời gian tự báo đơn mới, kiểm tra độc lập của người vận hành và phục hồi khi mất máy. Không dùng thử nghiệm đồng hồ giả hoặc hai hồ sơ tách biệt để kết luận cho các ca này. Chưa duyệt Phase 14, chưa bắt đầu Phase 14B.

#### Đợt kiểm tra bổ sung trước khi xét duyệt có điều kiện

Chủ dự án chốt xử lý bốn mục ưu tiên trước, gom các ca đăng nhập A/B/C/D còn thiếu vào một lượt nghiệm thu cuối 14C. Giữ nguyên yêu cầu kiểm tra bảo mật, khôi phục và phê duyệt riêng trước Phase 15. Không dùng kết quả cục bộ để kết luận đạt trên Preview.

- **Giới hạn.** Giữ hai quy tắc ở Netlify. [Tài liệu Netlify về thời điểm chặn](https://docs.netlify.com/manage/security/secure-access-to-sites/rate-limiting/#enforcement-timing) mô tả độ trễ đến 10 giây sau khi vượt ngưỡng. Mẫu đo không xác định chính xác giây bắt đầu chặn. Từ `ebd11a4`, biểu mẫu đếm các lần gửi hợp lệ trong 60 giây gần nhất bằng thời gian trong RAM. Gửi mã tối đa 3 lần, xác minh, đăng nhập bằng mật khẩu và đặt mật khẩu dùng chung 10 lần. Không lưu thông tin nhập. Tải lại trang, đổi cửa sổ, Google và gọi API trực tiếp vẫn phụ thuộc giới hạn máy chủ. Chưa có bảo đảm chặn tức thì giữa các máy chủ. Nếu cần giới hạn cứng dùng chung, trình riêng phương án sau khi đối chiếu hạn mức Neon.
- **Nhật ký.** Trước phát hành, dùng quyền vận hành có sẵn để xem [Function logs](https://docs.netlify.com/build/functions/logs/) của đúng Deploy Preview PR #1 và Neon Auth Preview trong khung giờ kiểm thử A/B. Kiểm tra người có quyền xem, thời hạn lưu và mẫu dữ liệu nhạy cảm trong URL, lỗi và nội dung. Chỉ ghi số liệu đã che. Không dán nhật ký thô vào tài liệu.
- **Phiên Admin và thông báo.** Lặp lại trên bản cuối với A/B đăng nhập thật. Cho A nhận thông báo, B từ chối. Khi C đặt đơn thử, ghi mốc nhận đơn và đồng bộ tự động ở hai tab đang hiển thị trước khi làm mới. Đối chiếu số đơn, số lần báo, nội dung trên màn hình khóa và quyền đọc sau khi đổi phiên. Để thao tác làm mất phiên ở cuối. Chạy lại ca thời gian thực cục bộ bằng biến tiến trình `P0_REAL_POLL=1` với `npm run test:e2e -- tests/e2e/p0.spec.ts -g "Một đơn mới"`.

<a id="chot-14"></a>

#### Chốt Phase 14 ngày 22/12/2026

Chủ dự án cho phép chuyển sang 14B có điều kiện. Quyết định này chỉ mở bước tối ưu. Giữ nguyên toàn bộ kết quả theo từng phiên bản ở trên, bao gồm các dòng FAIL. Chưa cho phép phát hành, gộp PR #1 hoặc thay đổi Production.

**Đã hoàn thành và có bằng chứng**

| Phần | Phạm vi đã kiểm tra |
|---|---|
| Liên thông trên Preview | Đợt A/B/C/D tại `dcfc71f` đã đối chiếu giá, tạo và xử lý cùng đơn, hai loại phiếu, chặn khách khác đọc phiếu, trả lời, mở lại, xóa phiếu, cấp lại quyền B sau khi thu hồi. Đã kiểm tra dừng và đồng bộ bù khi ẩn tab hoặc mất mạng. |
| Xác thực và bảo mật | Đã sửa kiểm tra hạn phiên trong lúc đọc, ghi và đổi quyền. Sáu API quản trị đã được kiểm tra cục bộ cho cả A và B, kể cả phiên bị vô hiệu, lỗi dịch vụ và ETag. Guest và C đã thử bị chặn trên Preview. Đã kiểm tra HTTPS, quét gói tĩnh và lịch sử Git, lấy mẫu log PostgreSQL và Storage. |
| Hạn mức và thông báo | Preview trả 429 cho hai nhóm yêu cầu nhưng có độ trễ. Biểu mẫu tự chặn lượt 4 và 11 trong cùng màn hình. Chrome cục bộ dùng thời gian thật nhận một đơn sau khoảng 59 giây, không báo trùng khi phản hồi đặt đơn bị mất. |
| Sao lưu | Đã tạo bản sao Preview mã hóa, chạy quy trình tự kiểm tra bản vừa tạo và phục hồi biệt lập 6/6 với 15 bảng public, 74 WebP, 4 PDF, 8 phiếu. |
| Hồi quy | TypeScript, lint, build, 392/392 Vitest và 203/203 Playwright. Tại `eecf519` đã đối chiếu lại gói JS của PR #1 với bản dựng cục bộ, Guest 1/1 và biểu mẫu 3/10 với POST mô phỏng. |

**Chưa hoàn thành, bắt buộc đối chiếu trước Phase 15**

- [ ] **Một lượt A/B/C/D cuối 14C.** Khôi phục mật khẩu website B theo thỏa thuận. Kiểm tra lại mật khẩu cũ và phiên cũ bị từ chối, cấp quyền, thu hồi, API quản trị, ETag, hai loại phiếu, giá và PDF trên bản cuối. Đo thời gian tự báo đơn thật, nội dung trên màn hình khóa. Thử C đăng xuất rồi D đăng nhập cùng hồ sơ Chrome, kiểm tra tab cũ, Quay lại, giỏ, địa chỉ, bản nháp, PDF và liên kết phiếu. Đặt ca thu hồi quyền ở cuối lượt.
- [ ] **Định danh.** Kiểm tra mốc 7 ngày thật, OTP sai, gửi lại, hết hạn và dùng lại, callback OAuth hết hạn và phát lại, đổi tài khoản Google, SMTP và kênh khôi phục. Neon chưa chuyển `prompt=select_account`.
- [ ] **Giới hạn và nhật ký.** Đối chiếu chống spam phía Neon, độ trễ 429 của Netlify, quyền đọc, thời hạn lưu và mẫu log Netlify Functions, Neon Auth. Chưa xác nhận giới hạn tức thì trên nhiều máy chủ. Không coi bộ đếm trong biểu mẫu là hàng rào bảo mật.
- [ ] **Khôi phục ngoài máy.** Chủ dự án chọn nơi lưu, người giữ khóa và người vận hành. Cần đặt lịch, thử mất máy, phục hồi độc lập, kiểm tra quyền quản lý Neon Auth và để Admin chính đối soát. Bản DPAPI hiện phụ thuộc tài khoản Windows, bản public không sao lưu danh tính Neon Auth.
- [ ] **Phê duyệt phát hành riêng.** Chạy lại hồi quy chức năng, bảo mật, phục hồi và checklist Go-Live trên đúng commit cuối. Xác nhận phương án quay lui và chờ chủ dự án duyệt.

<a id="phase-14b"></a>

### Phase 14B — Tối ưu yêu cầu phi chức năng

**Mục tiêu.** Đo và cải thiện trải nghiệm P0 trên Preview trong hạn mức miễn phí. Giữ nguyên quyền truy cập, nghiệp vụ và phạm vi dữ liệu riêng. Có thể cho khách hàng dùng thử song song khi được phép.

- [x] Chủ dự án đã chốt điều kiện đo, số lần lặp và mục tiêu trước khi sửa ngày 22/12/2026.
- [ ] Tách lần tải đầu, tải lại, lưu đệm, Neon vừa thức dậy và máy chủ đã sẵn sàng. Ghi riêng thời gian chờ Google, nhận OTP và thao tác nhập mã.
- [ ] Đo từ khi xác thực xong đến màn hình đúng vai trò sử dụng được, chuyển trang, tải ảnh, API đọc và tương tác trên điện thoại lẫn máy tính. Ghi số mẫu và p95 khi đủ dữ liệu. Phân biệt số đo phòng thử và dữ liệu người dùng thực tế.
- [ ] Rà soát gói JS, phông chữ, ảnh, truy vấn, số yêu cầu, công việc trùng lặp, lỗi mạng, phản hồi chậm và trạng thái chờ. Đối chiếu Netlify credits, Neon CU-giờ, lưu trữ và lưu lượng. Chỉ thử tải có kiểm soát trong ngân sách đã duyệt.
- [x] Tối ưu theo kết quả đo. Chạy lại kiểm thử chức năng và bảo mật bị tác động, kiểm tra quyền trước khi dùng cache và kiểm tra giảm chuyển động.

**Mục tiêu đã chốt.** LCP ≤ 2,5 giây, INP ≤ 200 ms, CLS ≤ 0,1, chuyển trang có dữ liệu sẵn ≤ 500 ms, API đọc khi đã sẵn sàng p95 ≤ 800 ms, sau xác thực ≤ 2 giây. Lighthouse Performance máy tính ≥ 90, điện thoại ≥ 85 và Accessibility ≥ 90. Không thay INP bằng điểm Lighthouse. Ghi rõ chỉ số chưa đủ dữ liệu.

**Cách đo trước và sau**

- Bản gốc `eecf519`. Trong bảng kiểm thử, các cặp thiết bị theo thứ tự máy tính / điện thoại. Chrome 1366 × 768 px dùng mạng máy thử và 390 × 844 px giả lập 4G, tải xuống 4 Mbps, tải lên 1,5 Mbps, trễ 80 ms, CPU chậm 4 lần. Tách bản dựng cục bộ nén gzip với API giả lập 100 ms và Deploy Preview PR #1. Mỗi URL Guest có 3 phiên trình duyệt độc lập cho mỗi cấu hình, mỗi phiên tải đầu rồi tải lại. Báo trung vị từng nhóm và CLS lớn nhất. Chạy Lighthouse riêng trên trang công khai 3 lượt cho mỗi cấu hình.
- Trên Preview, dùng phiên Customer C đã có, chỉ đọc. Đo riêng từ lúc API phiên phản hồi, thời gian chờ nội dung CLB và thời gian từ kích hoạt liên kết Trang chủ → Về CLB đến khung hình sau khi có tiêu đề mới. Đo API tuần tự sau một cặp làm nóng, 20 lần mỗi API, p95 lấy giá trị thứ 19 khi sắp tăng dần. Không suy ra Neon vừa thức dậy từ một lần đọc chậm.
- Bằng chứng cục bộ trong thư mục `BTEC-Phase14B` cạnh `BTEC-Phase14-Verification`, ngoài Git. Không lưu nội dung phản hồi riêng hoặc thông tin đăng nhập trong bảng đo.

| Ngày | Kịch bản, thiết bị và commit | Số mẫu | Trước | Sau | Mục tiêu đã chốt | Kết quả và bằng chứng |
|---|---|---|---|---|---|---|
| 2026-12-22 | TDD trước sửa | 3 Vitest, 2 Playwright | Gói JS 135.137 B gzip, thiếu WebP và đường đọc HTTP. Trang chủ chờ dữ liệu, chuyển trang mất tiêu điểm | Chưa sửa | Phát hiện đúng điểm cần tối ưu | FAIL · `red.log`, `home-red.log`, `nav-red.log`. |
| 2026-12-22 | TypeScript lần đầu | 1 | Kiểu trả về hai trình điều khiển khác nhau | Lỗi biên dịch | Typecheck | FAIL · `types1.log`. Đã dùng kiểu cơ sở dữ liệu chung của dự án. |
| 2026-12-22 | Thử đọc trực tiếp Preview | 2 lần lỗi | CLB đọc được | Danh mục cần giao dịch tương tác | Bảo toàn giao dịch | FAIL · `http-smoke.log`, `http-smoke2.log`. Giữ Pool cho danh mục và lệnh ghi. |
| 2026-12-22 | Đọc lại sau khi đối chiếu đúng nhánh | 1 lần kiểm tra, 4 cặp đo riêng | Truy vấn đơn qua Pool 1040/134/135/128 ms | HTTP 154/36/37/36 ms | Đọc đúng dữ liệu | PASS · `compare.log`, `http-smoke3.log`. CLB và danh mục đều có dữ liệu. Đây là thời gian truy vấn từ máy thử, chưa phải p95 API. |
| 2026-12-22 | Hồi quy `7b69dce` | 27 tệp Vitest và 205 ca E2E | 5 ca mới từng đỏ | 394/394 Vitest, 205/205 Playwright, phục hồi riêng 6/6 | Giữ nghiệp vụ và quyền | PASS · `nav-typecheck.log`, `nav-lint.log`, `nav-build.log`, `nav-vitest.log`, `nav-test.log`, `verify.log`. Bản sao phục hồi cục bộ có 15 bảng, 74 ảnh, 4 PDF, 8 phiếu. |
| 2026-12-22 | Preview `7b69dce` | 2 URL | Netlify báo thành công, Guest 1/1 | Cả hai còn trả index-Bxfbe8qk.js của bản cũ | Trùng gói index-5ksjIV5n.js | FAIL · `preview-deploy.log`, `closing-bundle-7b69dce.log`. Chưa dùng bản này để kết luận hiệu năng sau tối ưu. |

| 2026-12-22 | Preview `f1cc43c`, mã `7b69dce` | 2 URL + 1 E2E | Gói cũ | Cùng index-5ksjIV5n.js, trùng toàn bộ nội dung bản dựng | Đúng bản | PASS · `closing-bundle-f1cc43c.log`, `preview-f1cc43c.log`. Guest 1/1, không đọc được trang và API quản trị. Chưa xác định nguyên nhân bản triển khai trước trả mã cũ. |
| 2026-12-22 | Gói ban đầu | 2 bản dựng | JS 135,1 kB, CSS 48,4 kB, JPEG 359.434 B | JS 100,1 kB, CSS 23,4 kB, WebP 89.292 B hoặc 227.790 B | JS gzip dưới 105.000 B, WebP dưới 105.000/255.000 B | PASS · `nav-build.log`, `tests/performance.test.ts`. Tải riêng phần quản trị, cửa hàng và phiếu theo trang. Giữ ảnh gốc. Phông hệ thống, không thêm phông tải qua mạng. |
| 2026-12-22 | Lighthouse cục bộ, trang công khai | 3 × 2 mỗi bản | Hiệu năng 99/83 | 100/94 | 90/85 | PASS · `before-lh-local.log`, `after-lh-local.log`. Accessibility 100/100 ở cả hai bản. |
| 2026-12-22 | Lighthouse Preview, trang công khai | 3 × 2 mỗi bản | Hiệu năng 100/90 | 99/99 | 90/85 | PASS · `before-lh-preview.log`, `after-lh-preview.log`. Accessibility 100/100 ở cả hai bản. |
| 2026-12-22 | Cục bộ sau phản hồi xác thực mô phỏng → tiêu đề Trang chủ | 3 × 2 mỗi bản | 724/1175 ms | 206/344 ms | ≤ 2000 ms | PASS trong mô phỏng · `before-local-*.log`, `after-local-*.log`. Không có bước nhận mã thật. |
| 2026-12-22 | C trên Preview, đủ dữ liệu rồi chuyển Trang chủ → Về CLB | 3 × 2 mỗi bản | 5317/5266 ms | 19/105 ms, tối đa 44/107 ms | ≤ 500 ms | PASS · `before-nav.log`, `after-nav.log`. Mốc cuối là hai khung hình sau khi có tiêu đề mới. Không tính thời gian tải mọi ảnh ngoài màn hình. |
| 2026-12-22 | C trên Preview, mở lại Trang chủ khi đã có phiên | 3 × 2 mỗi bản | Tiêu đề 7229/5855 ms, dữ liệu CLB 7225/5841 ms | Tiêu đề 2113/2032 ms, dữ liệu CLB 4601/4351 ms | Theo dõi riêng | ĐÃ ĐO · Tiêu đề xuất hiện sau khi `/api/me` trả thành công 4/20 ms. Vẫn có thời gian chờ máy chủ. Chưa kết luận cho đăng nhập mới. |
| 2026-12-22 | Preview C, p95 GET `/api/me` và `/api/club` | 20 mỗi API mỗi bản | 2299/3191 ms | 2167/2818 ms | Mỗi API ≤ 800 ms | FAIL · `before-api.log`, `after-api.log`. Trung vị 1851 → 759 ms và 2914 → 1106 ms. Lượt sau có bài đo Guest chạy cùng lúc. Cả hai API đều yêu cầu phiên và trả no-store. |
| 2026-12-22 | Lượt API Preview riêng, cùng C, chỉ đọc | Thêm 20 cặp sau làm nóng | Mục tiêu mỗi API ≤ 800 ms | p95 phiên 1037 ms, CLB 1623 ms. Trung vị 721/994 ms | p95 ≤ 800 ms | FAIL · `solo-api.log`. Đã chờ các lượt Lighthouse và Guest kết thúc. Giữ cả hai đợt. |
| 2026-12-22 | INP mô phỏng, Preview | 3 phiên × 2 trang × 2 thiết bị | Chưa đo INP gốc | Trang công khai 88/32 ms, đăng nhập 16/64 ms, lấy lớn nhất | ≤ 200 ms | PASS trong mẫu phòng thử · `inp-preview.log`. 4 đến 6 tương tác mỗi trang gồm menu, hỏi đáp và đổi tab đăng nhập. |
| 2026-12-22 | INP mô phỏng, cục bộ | 2 đợt, mỗi đợt 12 lượt | Bấm ngay khi mở Chrome máy tính | Lượt đầu trang công khai 384 ms, lặp lại 344 ms | ≤ 200 ms | FAIL · `inp-local.log`, `inp-check.log`. Chẩn đoán `inp-delay.log` cho 352 ms, đợi xử lý 1–2 ms, xử lý sự kiện dưới 1 ms, chậm ở bước hiển thị. |
| 2026-12-22 | Chẩn đoán hiển thị | 2 cấu hình phụ | Bấm ngay trên máy thử | Chờ 1,2 giây được 80 ms, tắt GPU trong lần chạy thử được 32 ms | Khoanh vùng | `delay-wait.log`, `delay-cpu.log`. Giữ nguyên ca FAIL khi bấm ngay. Không thay cấu hình của người dùng. Chưa đủ bằng chứng quy nguyên nhân cho GPU. |
| 2026-12-22 | Xác thực mô phỏng cục bộ → Dashboard có danh sách đơn | 3 × 2 thiết bị × 2 vai trò | Chưa đo gốc | Admin chính 531/845 ms, Phó Admin 535/731 ms. Lớn nhất 1178 ms | ≤ 2000 ms | PASS với dữ liệu giả lập · `staff.log`. Chưa đo lại A/B thật. |
| 2026-12-22 | Chạy đầy đủ kèm bản sao mã hóa cục bộ | 27 tệp | 394 ca thường | 395/395 khi có thêm ca phục hồi | Không hồi quy | PASS · `full-archive.log`. Đã quét 273 tệp Git, 86 tệp dist, 878 đối tượng nội dung lịch sử tới `7b69dce`, không phát hiện mẫu bí mật trong phạm vi bộ quét. |

#### Chi tiết đo tốc độ tải

Đơn vị thời gian là ms. Cặp số trong bảng này theo thứ tự **tải đầu / tải lại**. Cột dung lượng ghi số byte truyền khi tải đầu, gồm HTML và tài nguyên ghi nhận tại thời điểm lấy mẫu. Bằng chứng theo mẫu tên `{before,after}-{local,preview}-{desktop,mobile}.log`. Các hàng có 3 lượt cho mỗi loại tải ở mỗi bản. CLS là giá trị lớn nhất sau tối ưu.

| Môi trường | Trang | LCP trước | LCP sau | Byte trước → sau | CLS | Đánh giá trung vị |
|---|---|---|---|---|---|---|
| Cục bộ 1366 | Công khai | 328 / 168 | 308 / 188 | 862.261 → 669.609 | 0 | Đạt |
| Cục bộ 390 | Công khai | 2500 / 476 | 1312 / 460 | 862.261 → 531.111 | 0 | Đạt |
| Cục bộ 1366 | Đăng nhập | 124 / 44 | 112 / 48 | 583.051 → 390.399 | 0,0104 | Đạt |
| Cục bộ 390 | Đăng nhập | 1264 / 456 | 1032 / 408 | 223.317 → 162.309 | 0,0303 | Đạt |
| Preview 1366 | Công khai | 2616 / 560 | 2468 / 584 | 913.864 → 724.315 | 0 | Sát ngưỡng |
| Preview 390 | Công khai | 4432 / 836 | 2496 / 996 | 854.745 → 526.562 | 0 | Sát ngưỡng |
| Preview 1366 | Đăng nhập | 1904 / 208 | 1808 / 256 | 575.242 → 385.862 | 0,0104 | Đạt |
| Preview 390 | Đăng nhập | 2420 / 776 | 2068 / 716 | 215.613 → 157.793 | 0,0303 | Đạt |

- Máy tính và điện thoại đều có 1/3 lượt tải đầu trang công khai trên Preview vượt mốc 2500 ms, lần lượt 2796 và 2644 ms. LCP tải lại trang này chậm thêm 24 và 160 ms, vẫn trong ngưỡng. Không dùng trung vị 3 lần để suy ra phân vị của người dùng thực. Lighthouse dùng cách mô phỏng riêng, LCP điện thoại trong báo cáo Lighthouse cục bộ là 3156 ms, Preview 2015 ms.
- Preview có 9/8 tài nguyên theo Resource Timing ở trang công khai và 5/4 ở trang đăng nhập. Dữ liệu truyền khi tải lại tương ứng 3000/2700 B và 1800/1500 B. Không mở rộng bộ nhớ đệm dữ liệu riêng. Chỉ dùng dữ liệu đang hiển thị trong cùng phiên của bốn trang CLB. Kiểm tra lại phiên khi Quay lại giữa các trang, gỡ nội dung khi đổi phiên và giữ lịch cấp lại URL ảnh.
- Lượt đầu gọi `/api/me` trong bài đo API giảm từ 6555 xuống 2702 ms. Chưa có bằng chứng compute đã ngủ trước lượt đó. Không chủ động dừng dịch vụ. Đã giữ Pool cho giao dịch, dùng [Neon HTTP](https://neon.com/docs/serverless/serverless-driver) cho các truy vấn đọc độc lập, vẫn kiểm tra phiên và quyền trong API. Cần tách thời gian mạng, xác thực, truy vấn và ký URL ảnh khi phân tích tiếp. [Netlify](https://docs.netlify.com/build/functions/configuration/) giới hạn tùy chọn vùng Functions theo gói. Chưa xác nhận vùng thực của dự án, chưa đổi cấu hình hoặc nâng gói.

#### Đợt 2 ngày 22/12/2026 — Tải lại và tương tác đầu tiên

- Đã đối chiếu lại bản `524625c`. Cả URL của lần triển khai và PR #1 đều trả gói index-5ksjIV5n.js khớp nội dung cục bộ (`closing-bundle-524625c.log`). Phông hệ thống dùng cho phần công khai. Trong ứng dụng có thêm Be Vietnam Pro tự lưu trữ cho các màn hình nội bộ.
- Trang HTML đối chứng chỉ có bốn câu hỏi và không có ảnh cũng ghi nhận lần bấm 272 ms khi vừa mở Chrome. Cùng bài thử trên website sau khi trình duyệt khởi động trước 800 ms được 104/96/104 ms. Thử nghiệm loại bỏ mặt nạ ảnh hoặc thay bằng lớp phủ không cải thiện ổn định. Giữ giao diện đã duyệt, giữ nguyên kết quả FAIL khi tương tác ngay (`control.log`, `isolate.log`, `overlay.log`).
- Bản cũ yêu cầu xác nhận lại cả JS và CSS đã có mã phiên bản. Vite nay tạo [tệp _headers của Netlify](https://docs.netlify.com/manage/routing/headers/) trong thư mục xuất bản. Liệt kê chính xác 80 đường dẫn có mã phiên bản, không áp dụng mẫu toàn thư mục. Giữ nguyên quy tắc cho HTML, logo, ảnh bìa tên cố định, URL ảnh riêng và API.

| Ngày | Kịch bản, thiết bị và commit | Số mẫu | Trước | Sau | Mục tiêu đã chốt | Kết quả và bằng chứng |
|---|---|---|---|---|---|---|
| 2026-12-22 | TDD lưu tệp có mã phiên bản | 2 lần | Thiếu tệp quy tắc | Lượt tiếp theo thiếu WOFF2 | Chỉ lưu tài nguyên tĩnh có phiên bản | FAIL · `cache-red.log`, `font-red.log`. |
| 2026-12-22 | Hồi quy `620b39a` | 27 tệp Vitest | Thiếu quy tắc | 4/4 ca hiệu năng, 396/396 Vitest có phục hồi, 205/205 Playwright | Giữ nghiệp vụ | PASS · `font-typecheck.log`, `font-lint.log`, `font-build.log`, `font-vitest.log`, `font-full.log`, `cache-test.log`. Gói JS và CSS không đổi. |
| 2026-12-22 | Preview `620b39a` | 2 URL | Netlify báo thành công | JS, CSS và WOFF2 vẫn trả max-age=0, must-revalidate | immutable cho tệp có phiên bản | FAIL · `headers-620b39a.log`. Nội dung đúng, CSP và no-store của API giữ nguyên. |
| 2026-12-22 | Preview `9dee490` | URL bản dựng và URL PR #1 | 3 tệp mẫu chưa có chính sách | JS, CSS, WOFF2 khớp bản dựng, đều trả max-age=31536000, immutable | Chỉ tệp tĩnh có mã phiên bản | PASS · `headers-9dee490.log`. HTML giữ CSP, logo và ảnh bìa vẫn xác nhận lại. API phiên Guest trả 401 và no-store, giữ nosniff và same-origin. Không xác định được vì sao hai lần đẩy mã đầu trả kết quả cũ. |
| 2026-12-22 | Lượng dữ liệu khi tải lại trang công khai và đăng nhập trên Preview | 3 × 2 trang × 2 thiết bị | JS và CSS 600 B/lượt kể cả xác nhận lại | 0 B ở 12/12 lượt. Tổng cả trang công khai 1200/1200 B, đăng nhập 1200/900 B | Tránh xác nhận lại các tệp có mã phiên bản | PASS · `cached-preview-desktop.log`, `cached-preview-mobile.log`. Chỉ tính lượt tải lại bình thường trong cùng phiên trình duyệt. |
| 2026-12-22 | LCP tải lại Preview | 3 lượt mỗi trang và thiết bị | Công khai 584/996 ms, đăng nhập 256/716 ms | Công khai 428/776 ms, đăng nhập 144/688 ms | ≤ 2500 ms | PASS · Tất cả 12 lượt tải lại đạt. Thứ tự máy tính / điện thoại. |
| 2026-12-22 | LCP tải đầu Preview, bộ nhớ đệm trống | 3 lượt mỗi trang và thiết bị | Công khai 2468/2496 ms, đăng nhập 1808/2068 ms | Công khai 2060/3388 ms, đăng nhập 2064/3012 ms | ≤ 2500 ms | FAIL · Điện thoại vượt mốc 3/3 lượt công khai, 2/3 lượt đăng nhập. Máy tính vượt 1/3 lượt công khai. CLS tối đa 0,0303. |

**Nhận xét sau đợt 2.** Trung vị tải lại tốt hơn ở cả bốn trường hợp. Tốc độ tải đầu trên điện thoại chưa ổn định. Trên trang công khai, trung vị thời gian tới byte đầu của HTML tăng từ 781 lên 1149 ms giữa hai đợt. Kích thước gói JS, CSS và ảnh bìa giữ nguyên. Chưa đủ bằng chứng quy thay đổi LCP cho một nguyên nhân. Hai lần đo chẩn đoán riêng ghi nhận trình duyệt bắt đầu tải ảnh bìa ở 1980 và 1110 ms. Guest chờ phản hồi kiểm tra phiên 637 ms trên trang công khai và 591 ms trên trang đăng nhập trong lần có đo phản hồi (`timing.log`, `timing2.log`). Không cộng các khoảng chạy song song. Bước tiếp theo là thử cho trình duyệt phát hiện ảnh sớm hơn chỉ ở trang công khai và đo riêng thời gian từng bước phía máy chủ trên Preview. Giữ kiểm tra phiên và quyền ở mọi API.

#### Đợt 3 ngày 22/12/2026 — Tải đầu, kiểm tra phiên và thời gian chờ Neon

Chủ dự án duyệt đợt 3 sau `5b102d8`. Giữ thiết bị, mạng, số mẫu và ngưỡng đã chốt. So với đợt 2 cho tải trang Preview và lượt đo riêng `solo-api.log` cho API. Không yêu cầu đăng nhập mới, không reset mật khẩu, không đổi vùng hoặc gói dịch vụ.

- Bản dựng cho trình duyệt tải mô-đun khởi động cùng ứng dụng. Trên `/` hoặc `/dang-nhap` đang hiển thị, bắt đầu đọc phiên sớm. Chỉ trang công khai yêu cầu tải sớm ảnh bìa phù hợp màn hình. Khi React tiếp nhận, dùng kết quả một lần. Hủy lượt chờ trước khi tiếp nhận nếu đổi phiên, rời trang, ẩn tab hoặc quá 5 giây. Không ghi hồ sơ vào bộ nhớ lưu trữ của trình duyệt.
- Với GET `/api/me` và `/api/club`, sau khi đối chiếu chữ ký và hạn của bằng chứng phiên khách, máy chủ có thể đọc hồ sơ theo ID đã ký cùng lúc với Neon Auth. Phải thỏa mãn cả hai kết quả, đúng ID, email, xác minh, phương thức, quyền, phiên bản và hạn trước khi sử dụng hồ sơ. Không cấp quyền từ cookie. Với phiên quản trị và thao tác ghi, tiếp tục xác thực rồi mới tra quyền. Không lưu kết quả qua các yêu cầu.
- Chỉ phản hồi thành công đã xác thực trên địa chỉ Preview PR #1 mới có `Server-Timing` cho hai đường dẫn này. Chỉ gửi thời lượng làm tròn theo ms. Hai bước `auth` và `profile` có thể chạy đồng thời, không cộng lại. Chỉ số `club` gồm đọc nội dung, ký URL và đóng gói JSON sau khi có quyền. Không lưu nội dung tài khoản trong số liệu. Giữ nguyên phản hồi no-store.

| Ngày | Kịch bản, thiết bị và commit | Số mẫu | Trước | Sau | Mục tiêu đã chốt | Kết quả và bằng chứng |
|---|---|---|---|---|---|---|
| 2026-12-22 | TDD phần máy chủ | 2 lượt | Chưa có thời lượng | Chưa chạy song song | Đo riêng, vẫn xác minh danh tính | FAIL · `r3-red-back.log`, `r3-red-back2.log`. |
| 2026-12-22 | TDD bản dựng, giữ lại tệp JS chính | 2 trang | Phải chờ React mới đọc phiên | Chưa sửa | Khởi động sớm | FAIL · `r3-red-web.log`. |
| 2026-12-22 | Kiểm tra đợt 3 | 3 ca trình duyệt, 136 ca Vitest chọn lọc | 2 kịch bản tải bị chặn | Chỉ gọi 1 lần mỗi lượt thường. Khi nhận đăng xuất thì bỏ dữ liệu cũ và xác nhận lại | Không dùng nhầm hồ sơ | PASS · `r3-start3.log`, `r3-vitest.log`. Khi phiên sai không đọc nội dung CLB. |
| 2026-12-22 | Hồi quy `db64ce0` | 27 tệp Vitest, 208 Playwright | 396 Vitest và 205 Playwright | 398/398 Vitest có phục hồi, 208/208 Playwright | Giữ đúng nghiệp vụ | PASS · `r3-full-typecheck.log`, `r3-full-lint.log`, `r3-full-build.log`, `r3-full-vitest.log`, `r3-full-test.log`. Ba tệp JS đầu có tổng khoảng 101,2 kB gzip, CSS 23,4 kB. Không thêm thư viện. |
| 2026-12-22 | Kiểm tra phiên bản `db64ce0` | 2 URL | Netlify báo thành công | Cùng trả index-5ksjIV5n.js của đợt 2 | index-DAsHBlFw.js và mô-đun khởi động | FAIL · `headers-db64ce0.log`. Loại lượt này khỏi phép đo sau thay đổi. |
| 2026-12-22 | Preview `25cc871` với mã `db64ce0` | 2 URL | Còn bản cũ | Trùng bản dựng cục bộ gồm mô-đun khởi động, JS chính, runtime, CSS và các tệp mẫu | Xác minh đúng mã | PASS · `headers-25cc871.log`. HTML giữ CSP, tệp có phiên bản giữ immutable. Khách chưa đăng nhập nhận 401 và no-store cho API phiên. |
| 2026-12-22 | LCP cục bộ trên 4G giả lập | 3 cặp mỗi trang | Tải đầu 1312/1032 ms, tải lại 460/408 ms | Tải đầu 1176/852 ms, tải lại 340/280 ms | ≤ 2500 ms | PASS · `r3-local-mobile.log`. Thứ tự trang công khai / đăng nhập. Ảnh bìa bắt đầu ở trung vị 256 ms, JS chính tải xong ở 612 ms. |
| 2026-12-22 | LCP cục bộ 1366 px | 3 cặp mỗi trang | Tải đầu 308/112 ms | Tải đầu 236/100 ms, tải lại 152/48 ms | ≤ 2500 ms | PASS · `r3-local-desktop.log`. Thứ tự trang công khai / đăng nhập. |
| 2026-12-22 | Cục bộ sau xác thực mô phỏng | 3 × 2 mỗi bản | 206/344 ms | 204/304 ms | ≤ 2000 ms | PASS trong mô phỏng. Mục tiêu áp dụng sau phản hồi xác thực. Chưa phải lượt đăng nhập thật. |
| 2026-12-22 | LCP tải đầu trên Preview PR #1, bộ nhớ đệm trống | 3 lượt × 2 trang × 2 thiết bị | Công khai 2060/3388 ms, đăng nhập 2064/3012 ms | Công khai 1732/2228 ms, đăng nhập 1420/2128 ms | ≤ 2500 ms | PASS · `r3-preview-desktop.log`, `r3-preview-mobile.log`. Cả 12 lượt đạt, chậm nhất 2476 ms. Thứ tự máy tính / điện thoại. |
| 2026-12-22 | LCP tải lại trên Preview | 3 lượt × 2 trang × 2 thiết bị | Công khai 428/776 ms, đăng nhập 144/688 ms | Công khai 408/564 ms, đăng nhập 144/484 ms | ≤ 2500 ms | PASS · 12/12 lượt. Cùng bộ log Preview. |
| 2026-12-22 | Dịch chuyển bố cục | 24 lượt mỗi môi trường | Tối đa 0,0303 trên Preview | Tối đa 0,0104 cục bộ, 0,0303 trên Preview | CLS ≤ 0,1 | PASS · Gồm cả tải đầu và tải lại hai trang. |
| 2026-12-22 | Mở Trang chủ với phiên C sẵn có trên Preview | 3 × 2 | Tiêu đề 2113/2032 ms, API CLB trả xong 4601/4351 ms | Tiêu đề 987/803 ms, API CLB trả xong 1968/1612 ms | Tách thời gian chờ dữ liệu | Đã đo · `r3-nav.log`. Từ lúc nhận phản hồi phiên tới tiêu đề là 4/14 ms. Chưa đo đăng nhập mới hoặc thời gian tải hết ảnh riêng. |
| 2026-12-22 | C chuyển Trang chủ → Về CLB khi có dữ liệu | 3 × 2 | 19/105 ms | 17/89 ms, lớn nhất 42/90 ms | ≤ 500 ms | PASS · `r3-nav.log`. Chờ hai khung hình sau khi hiện tiêu đề, cả sáu lượt giữ nguyên tài liệu. |
| 2026-12-22 | API phiên đã làm nóng, Preview, C | 20 lượt | Trung vị 721 ms, p95 1037 ms | Trung vị 530 ms, p95 949 ms | p95 ≤ 800 ms | FAIL · `r3-api.log`. 3/20 lượt trên 800 ms, cao nhất 1156 ms. |
| 2026-12-22 | API CLB đã làm nóng, Preview, C | 20 lượt | Trung vị 994 ms, p95 1623 ms | Trung vị 772 ms, p95 1200 ms | p95 ≤ 800 ms | FAIL · `r3-api.log`. 8/20 lượt trên 800 ms, cao nhất 1340 ms. |
| 2026-12-22 | Lighthouse cục bộ và Preview | 3 × 2 mỗi môi trường | Hiệu năng 100/94 và 99/99 | Hiệu năng 100/95 và 100/100, Accessibility 100 ở cả 12 lượt | ≥ 90/85 và ≥ 90 | PASS · `r3-lh-local.log`, `r3-lh-preview.log`. LCP di động của Lighthouse dùng mô phỏng riêng, cục bộ 2932 ms, Preview 1838 ms. |
| 2026-12-22 | Guest trên Preview `25cc871` | 1 E2E trực tuyến | Đã hồi quy trước khi triển khai | Trang công khai, HTTPS, phiên và giới hạn trang quản trị | Đúng quyền | PASS · `guest-25cc871.log` 1/1 trên mã đã đối chiếu. |
| 2026-12-22 | Đo riêng yêu cầu phiên Guest trên 4G | 3 lượt mỗi trang | Mẫu đơn 637/591 ms | Trung vị công khai 535 ms, đăng nhập 393 ms | Một lần kiểm tra mỗi trang | PASS · `r3-timing3.log`. Sáu lần mở trang, mỗi lần đúng một phản hồi 401. Đo từ lúc phát yêu cầu đến khi nhận tiêu đề phản hồi. |
| 2026-12-22 | LCP tải đầu trong lượt đo riêng trên 4G | 3 lượt mỗi trang | Bộ chính có 6/6 đạt trên 4G | Công khai 2248, 2680, 1696 ms và đăng nhập 1248, 1568, 1512 ms | ≤ 2500 ms | FAIL · `r3-timing3.log`. 1/6 lượt vượt ngưỡng. Lần này tệp JS chính tải xong ở 2016 ms. Không bỏ mẫu chậm. |
| 2026-12-22 | INP mô phỏng, điện thoại | 3 × 2 trang mỗi môi trường | Preview tối đa 32/64 ms | Cục bộ và Preview tối đa 32/56 ms, công khai / đăng nhập | ≤ 200 ms | PASS trong mẫu phòng thử · `r3-inp-local.log`, `r3-inp-preview.log`. |
| 2026-12-22 | INP mô phỏng, máy tính, mở Chrome rồi thao tác ngay | 3 × 2 trang mỗi môi trường | Tối đa công khai 384 ms cục bộ, 88 ms Preview | Công khai cục bộ 432/8/8 ms, Preview 480/8/8 ms. Đăng nhập tối đa 16 ms cục bộ, 8 ms Preview | ≤ 200 ms | FAIL · Hai lần đầu ở mục hỏi đáp đều vượt ngưỡng. Giữ các mẫu trong hai tệp INP trên. |

**Thời gian chờ giữa Netlify và Neon trên Preview**

| API | Neon Auth | Đọc hồ sơ | Đọc nội dung, ký ảnh và tạo JSON | Phần còn lại của lượt gọi |
|---|---:|---:|---:|---:|
| `/api/me` | 225 / 643 | 201 / 614 | — | 302 / 574 |
| `/api/club` | 215 / 276 | 209 / 221 | 242 / 255 | 310 / 626 |

- Mỗi ô ghi trung vị / p95 tính bằng ms trên 20 lượt đã làm nóng. Tính phần còn lại ở từng lượt bằng tổng thời gian trừ bước lâu hơn giữa xác thực và đọc hồ sơ, sau đó trừ thời gian xử lý nội dung nếu có. Phần này gồm đường truyền, hàng đợi và công việc chưa gắn mốc. Không cộng các p95. Chưa xác định được riêng độ trễ mạng thuần hoặc vùng Functions đang chạy.
- Lượt `/api/club` 1200 ms dành 672 ms cho nội dung. Lượt 1340 ms chỉ dành 241 ms cho nội dung và còn 884 ms ngoài các bước đã đo. Nên đối chiếu vùng Functions và nhật ký thời lượng yêu cầu của Netlify trước khi đề xuất thay đổi hạ tầng. Không bỏ kiểm tra quyền hoặc lưu dữ liệu riêng qua các phiên để rút thời gian.
- Lần đầu đọc phiên mất 2555 ms, sau đó cặp làm nóng mất 781/4263 ms. Báo riêng ba số này, chưa xác nhận trạng thái ngủ của Neon. Không có lượt đăng nhập mới hoặc thay đổi dịch vụ.
- Trên 4G giả lập, thời gian đến byte đầu HTML của trang công khai cũng giảm từ 1149 xuống 913 ms. Ảnh bìa bắt đầu tải ở trung vị 1323 ms, trước khi tải xong JS chính ở 1592 ms. Không quy toàn bộ mức giảm LCP cho mã mới. Trong bộ đo chính, lượt chậm nhất chỉ cách ngưỡng 24 ms. Tính cả lượt đo riêng, 5/6 lần tải đầu trang công khai trên 4G đạt ngưỡng và 6/6 lần tải đầu trang đăng nhập đạt ngưỡng.
- Trong phép đo bổ sung `r3-preview-delay.log`, lần bấm đầu ở mục hỏi đáp mất 344 ms, gồm 1 ms chờ xử lý và dưới 1 ms chạy sự kiện. Phần lớn thời gian trôi qua trước khi trình duyệt hiển thị khung hình. Khi đợi thêm 1200 ms trước thao tác, kết quả lần đầu là 72 ms (`r3-preview-wait.log`). Cùng máy thử, tệp HTML đối chứng chỉ có bốn câu hỏi cũng mất 272 ms (`r3-control.log`). Chưa đủ bằng chứng quy nguyên nhân cho một thành phần giao diện. Không thêm thời gian chờ vào trang để cải thiện số đo.

#### Đợt 4 ngày 22/12/2026 — Thời gian kiểm tra phiên, đọc CLB và lần bấm đầu

Chủ dự án duyệt tiếp tục 14B sau `e69001f`. Mục tiêu vẫn là p95 tối đa 800 ms cho mỗi API đã làm nóng và INP tối đa 200 ms. Giữ thiết bị, mạng, số mẫu cùng cách tính của đợt 3. Chỉ đo trên máy thử và Preview PR #1, không chuyển vùng, tăng gói, bật Realtime hoặc chạy tác vụ định kỳ giữ máy chủ thức.

- Kiểm tra chỉ đọc cho thấy Functions của dự án Netlify Free đặt tại `us-east-2` và Neon ở `aws-ap-southeast-1` (`r4-regions.log`). Các lượt đầu dùng Netlify CLI gặp lỗi EXDEV khi CLI ghi cấu hình. Đã dùng thư mục cấu hình tạm với hồ sơ hiện hành để đọc lại. [Tùy chọn vùng Functions](https://docs.netlify.com/build/functions/configuration/#region) yêu cầu gói Pro hoặc Enterprise.
- Trước khi sửa, thời gian ngoài hai bước xác thực và hồ sơ của `/api/me` có p95 924 ms. Với `/api/club`, thời gian còn lại sau khi trừ cả phần nội dung có p95 873 ms. Các số này gồm cả thời gian ngoài truy vấn, chưa tách riêng thời gian truyền mạng. Không dùng cache hồ sơ, bỏ kiểm tra phiên hoặc bỏ các mẫu chậm.
- `/api/club` gửi hai câu SELECT trong một yêu cầu HTTP của Drizzle sau khi cấp quyền đọc nội dung. Giữ kiểm tra tài khoản trên từng API, lọc hồ sơ ẩn và ký URL ảnh sau truy vấn. Chỉ thay đổi thời điểm bắt đầu `/api/me` trên các đường dẫn nội bộ hợp lệ để giảm thời gian đợi JS khi mở trực tiếp. Cách xác minh phiên phía máy chủ của `/api/me` giữ nguyên.
- Cho Chrome hoãn bố trí và vẽ các phần dưới trang công khai bằng `content-visibility: auto`. Chừa chỗ theo kích cỡ từng vùng và ghi nhớ chiều cao khi đã hiển thị. Không thêm độ trễ trước thao tác, không tắt tăng tốc đồ họa khi nghiệm thu.
- Đối chứng Chrome máy tính mở mới trên máy thử (`r4-probe.log`, `r4-probe2.log`, `r4-probe3.log`). Bản trước sửa có lần bấm đầu 552/608/360 ms, HTML tối giản 368/192/224 ms. Khi thử tắt GPU riêng để chẩn đoán, ba lượt trên bản cũ là 32/32/24 ms. Kết quả phụ thuộc cả môi trường vẽ của Chrome. Không thay đổi cấu hình trình duyệt người dùng. Việc hoãn vẽ có thể thay đổi lúc Chrome cho phép tự động cuộn tới câu hỏi. INP tính từ sự kiện đầu vào, không bao gồm thời gian đợi cuộn trước đó.

| Ngày | Kịch bản, thiết bị và commit | Số mẫu | Trước | Sau | Mục tiêu đã chốt | Kết quả và bằng chứng |
|---|---|---|---|---|---|---|
| 2026-12-22 | Mốc đối chiếu Preview trước sửa `e69001f` | 20 cặp sau làm nóng | Đợt 3 p95 949/1200 ms | Đo lại p95 1288/1536 ms, trung vị 628/1003 ms | p95 ≤ 800 ms | FAIL · `r4-before-api.log`. Thứ tự phiên / CLB. Thời gian dao động dù cùng mã. |
| 2026-12-22 | TDD số lượt gọi Neon | 1 | Hai yêu cầu cho nội dung | Chưa gộp | Một yêu cầu sau khi có quyền | FAIL · `r4-red-back.log`. |
| 2026-12-22 | TDD khởi động trực tiếp và Hỏi đáp | 4 | Đường dẫn nội bộ chờ tải React, Hỏi đáp được vẽ ngay | Chưa sửa | Đọc phiên sớm, hoãn phần ngoài màn hình | FAIL · `r4-red-web.log`. |
| 2026-12-22 | Kiểm tra chọn lọc sau sửa | 81 Vitest và 13 Playwright | 5 ca đỏ | 81/81 và 13/13 | Giữ đúng quyền, điều hướng bàn phím, bỏ phản hồi cũ | PASS · `r4-tests1.log`, `r4-e2e1.log`. |
| 2026-12-22 | Hồi quy với mẫu Neon có dữ liệu | 399 Vitest | Đã thử hàng rỗng | 398/399 | Đọc được địa chỉ và thành tích | FAIL · `r4-full-vitest.log`. Thiếu khai báo kiểu dữ liệu cho cột của hàng giả lập trong bài thử. |
| 2026-12-22 | Bổ sung kiểu cột văn bản cho dữ liệu thử | 5 Vitest | Lỗi bộ đọc Neon | 5/5 | Đúng nội dung, no-store, chặn chuyển hướng và có hạn chờ | PASS · `r4-batch2.log`. |
| 2026-12-22 | Hồi quy bản dựng đợt 4 | 27 tệp Vitest | Lỗi trong dữ liệu giả lập | 399/399, có thử phục hồi | Không thay đổi nghiệp vụ | PASS · `r4-green-typecheck.log`, `r4-green-lint.log`, `r4-green-build.log`, `r4-green-vitest.log`. JS đầu 101,25 kB gzip, CSS 23,49 kB. |
| 2026-12-22 | Playwright với một ca trực tuyến trước khi push | 212 | 208 ca đợt 3 | 211/212 | Không để lộ dữ liệu | FAIL · `r4-green-test-e2e.log`. Kết nối tới API danh sách khách trên Preview đợt 3 bị ngắt (ECONNRESET). Chưa có phản hồi HTTP cho bước này. |
| 2026-12-22 | Cuộn, chiều cao và độ rộng trang tại 320/390/768/1366 px | 7 vùng × 4 | Vẽ toàn bộ ngay | Sau cuộn, 28/28 vùng đúng vị trí, không tràn ngang | Giữ bố cục | PASS · `r4-layout.log`. Chênh lệch chiều cao tổng sau cuộn so với buộc trình duyệt vẽ toàn trang là 0 px. |
| 2026-12-22 | INP cục bộ, ba lượt mỗi trang và thiết bị | 12 lượt | Công khai 432/32 ms, đăng nhập 16/56 ms | Lớn nhất công khai 168/48 ms, đăng nhập 16/56 ms | ≤ 200 ms | PASS trong phòng thử · `r4-inp-local.log`. Thứ tự máy tính / điện thoại. |
| 2026-12-22 | Chạy lại ca Guest độc lập trên Preview trước khi push | 1 | ECONNRESET | Đúng HTTPS, không hiện bảng, API khách hàng trả 401 và no-store | Không rò dữ liệu | PASS · `r4-retry-guest.log`, giữ nguyên ca thử và hạn chờ. |
| 2026-12-22 | LCP cục bộ `9f9e1ce` | 3 cặp × 2 trang × 2 thiết bị | Tải đầu công khai 236/1176 ms, đăng nhập 100/852 ms | Công khai 216/1096 ms, đăng nhập 112/896 ms. Tải lại lần lượt 152/360 và 56/312 ms | ≤ 2500 ms | PASS · `r4-local-desktop.log`, `r4-local-mobile.log`. CLS cao nhất 0,0104. |
| 2026-12-22 | Cục bộ sau phản hồi xác thực mô phỏng và chuyển trang | 3 × 2 | 204/304 ms và 50/266 ms | 206/300 ms và 60/282 ms | ≤ 2000 và 500 ms | PASS trong mô phỏng. Chưa đo lần đăng nhập mới trên Preview. |
| 2026-12-22 | Deploy Preview `9f9e1ce` | 2 lần | GitHub báo triển khai thành công | URL theo bản dựng trả JS cũ, URL PR lỗi kết nối lần đầu. Lần hai cả hai URL trả index-DAsHBlFw.js | index-CD5-DvMj.js | FAIL · `headers-9f9e1ce.log`, `r4-recheck-9f9e1ce.log`. Chưa dùng các lượt này để đo hiệu năng sau sửa. |
| 2026-12-22 | Preview `b4e97aa` dùng mã `9f9e1ce` | URL bản dựng và PR #1 | Gói đợt 3 | Cả hai khớp JS, CSS, phông chữ và ảnh mẫu cục bộ | Kiểm tra đúng phiên bản | PASS · `headers-b4e97aa.log`. Guest nhận 401, no-store. Giữ CSP và giới hạn lưu đệm. |
| 2026-12-22 | `/api/me` Preview với C đã đăng nhập | 20 lượt sau làm nóng | Trung vị 628 ms, p95 1288 ms | Trung vị 548 ms, p95 1751 ms | p95 ≤ 800 ms | FAIL · `r4-api.log`. 7/20 lượt vượt ngưỡng, tối đa 1802 ms. |
| 2026-12-22 | `/api/club` Preview với C đã đăng nhập | 20 lượt sau làm nóng | Trung vị 1003 ms, p95 1536 ms | Trung vị 822 ms, p95 1628 ms | p95 ≤ 800 ms | FAIL · `r4-api.log`. 13/20 lượt vượt ngưỡng, tối đa 1714 ms. |
| 2026-12-22 | Kiểm tra dữ liệu đi cùng phép đo API | 1 cặp làm nóng, 20 cặp chính | Mẫu dữ liệu đợt 3 | Đủ địa chỉ, điểm nhận, 6 hồ sơ, Mentor đứng đầu, có ảnh và trưng bày | Giữ dữ liệu và no-store | PASS · `r4-api.log`. Kiểm tra nội dung trong bộ nhớ sau khi đo, chỉ giữ số byte và thời lượng. |
| 2026-12-22 | Đối chứng `/api/health` không đọc Neon | 20 lượt sau làm nóng | Chưa tách | Trung vị 373 ms, p95 725 ms, lớn nhất 1523 ms | Xác định biến động ngoài Neon | Đã đo · `r4-health.log`. Khác Function và thời điểm, không dùng phép trừ hai phân vị để suy ra thời gian truy vấn. |
| 2026-12-22 | Mở trực tiếp `/tai-khoan` trên Preview 4G với Guest | 3 lần trước, 3 lần sau | Phát yêu cầu phiên sau khi JS chính tải xong 181/361/198 ms | Phát trước 4380/41/230 ms | 1 lần đọc phiên, không chờ JS chính | PASS về thứ tự tải · `r4-before-early.log`, `r4-early.log`. Trung vị tới khi có ô email tăng từ 5811 lên 7136 ms. Không suy ra API nhanh hơn từ thời điểm bắt đầu. |
| 2026-12-22 | Mở Trang chủ khi đã có phiên C | 3 × 2 | Tiêu đề 987/803 ms, dữ liệu CLB 1968/1612 ms | Tiêu đề 1398/1350 ms, dữ liệu CLB 2911/2254 ms | Đo tách phiên và dữ liệu | Đã đo · `r4-nav.log`. Từ lúc nhận phiên tới tiêu đề 4/20 ms. Chưa phải thời gian từ đăng nhập mới. |
| 2026-12-22 | Chuyển Trang chủ → Về CLB đã có dữ liệu | 3 × 2 | 17/89 ms | 16/117 ms, lớn nhất 48/131 ms | ≤ 500 ms | PASS · `r4-nav.log`. Cả sáu lượt giữ nguyên tài liệu. |
| 2026-12-22 | Guest trực tuyến `b4e97aa` | 1 | Đã đối chiếu gói | 1/1 | Giữ HTTPS và chặn trang quản trị | PASS · `r4-guest.log`. |
| 2026-12-22 | LCP Preview 4G, công khai / đăng nhập | 3 cặp mỗi trang | Tải đầu 2228/2128 ms, tải lại 564/484 ms | Tải đầu 4268/3964 ms, tải lại 1016/488 ms | ≤ 2500 ms | FAIL · `r4-preview-mobile.log`. 4/6 lần tải đầu và 1/6 lần tải lại vượt ngưỡng. Chậm nhất 6156 ms, tệp JS chính tải xong ở 5799 ms. CLS tối đa 0,0305. |
| 2026-12-22 | LCP Preview 1366 px | 2/3 cặp mỗi trang | 1732/1420 ms | Bốn lần tải đầu đều trên 2500 ms, có lần tải lại tới 17760 ms | ≤ 2500 ms | FAIL · `r4-preview-desktop.log`. Lần tải lại 17760 ms mất 9205 ms chờ byte đầu HTML. Công cụ dừng với lỗi trước khi đủ mẫu. |
| 2026-12-22 | INP Preview lần đầu | Chưa đủ | Mở trang | Quá hạn khi điều hướng | ≤ 200 ms | FAIL khi chạy phép đo · `r4-inp-preview.log`. Không có giá trị INP, không gán thời gian chờ trang cho lần bấm. |
| 2026-12-22 | Lighthouse cục bộ, hiệu năng / khả năng tiếp cận | 3 lượt mỗi thiết bị | Hiệu năng 100 và 95 | Hiệu năng 100 và 96, Accessibility 100 | ≥ 90 máy tính và ≥ 85 điện thoại, Accessibility ≥ 90 | PASS · `r4-lh-local.log`. LCP theo mô phỏng riêng của Lighthouse là 687 và 2707 ms. |
| 2026-12-22 | Lighthouse Preview, trang công khai | 3 lượt mỗi thiết bị | Hiệu năng 100 và 100 | Máy tính 98/100/78, điện thoại 99/91/87, Accessibility 100 cả sáu lượt | ≥ 90 máy tính và ≥ 85 điện thoại, Accessibility ≥ 90 | FAIL ở một lượt máy tính · `r4-lh-preview.log`. Trung vị hiệu năng 98 và 91. Trung vị LCP theo Lighthouse là 706 và 1819 ms. |
| 2026-12-22 | Hồi quy toàn bộ Playwright sau triển khai | 212 | 211/212 trước khi đẩy mã | 212/212, gồm Guest trên Preview | Giữ đúng chức năng và bảo mật | PASS · `r4-final-e2e.log`. Mọi ca khác trong bộ này chạy cục bộ. |
| 2026-12-22 | API phiên C đo riêng sau khi kết thúc Lighthouse và Playwright | 20 sau làm nóng | p95 1751 ms trong lượt đầu | Trung vị 595 ms, p95 1613 ms, cao nhất 1760 ms | p95 ≤ 800 ms | FAIL · `r4-solo-api.log`. 8/20 vượt ngưỡng. |
| 2026-12-22 | API CLB đo riêng cùng phiên C | 20 sau làm nóng | p95 1628 ms trong lượt đầu | Trung vị 848 ms, p95 1120 ms, cao nhất 1154 ms | p95 ≤ 800 ms | FAIL · `r4-solo-api.log`. 17/20 vượt ngưỡng. Không gộp hai lượt để báo kết quả tốt hơn. |
| 2026-12-22 | Chạy lại LCP máy tính Preview, công khai / đăng nhập | 3 cặp mỗi trang | Lần đầu thiếu mẫu | Trung vị tải đầu 1836/2304 ms, tải lại 1352/288 ms | ≤ 2500 ms | FAIL · `r4-repeat-preview-desktop.log`. Một lần tải đầu đăng nhập 3808 ms, 11/12 lượt còn lại trong ngưỡng. |
| 2026-12-22 | Chạy lại INP máy tính trên Preview | 3 lượt × 2 trang | Công khai 480/8/8 ms đợt 3 | Công khai 8/80/8 ms, đăng nhập 8/8/8 ms | ≤ 200 ms | PASS trong mẫu phòng thử · `r4-repeat-inp-preview.log`. Kết quả cục bộ và Preview đều dưới ngưỡng ở bộ đủ mẫu trên máy tính. |
| 2026-12-22 | Chạy lại INP điện thoại trên Preview | 5/6 lượt | Lần đầu lỗi tải | Công khai 32/16/16 ms, đăng nhập 56/16 ms | Đủ 6 lượt | FAIL · `r4-repeat-inp-preview.log`. Quá hạn ở bước đổi tab của lần đăng nhập thứ ba, không điền thay kết quả còn thiếu. |
| 2026-12-22 | Chạy lại LCP 4G Preview, công khai / đăng nhập | 3 cặp mỗi trang | Tải đầu 4268/3964 ms | Tải đầu 1936/2760 ms, tải lại 832/548 ms | ≤ 2500 ms | FAIL · `r4-repeat-preview-mobile.log`. Một lượt tải đầu công khai và ba lượt đăng nhập vượt ngưỡng. CLS tối đa 0,0303. |
| 2026-12-22 | Đo lại riêng INP 4G trên Preview | 3 lượt × 2 trang | Thiếu một mẫu | Công khai 40/16/16 ms, đăng nhập 40/16/24 ms | ≤ 200 ms | PASS trong mẫu phòng thử · `r4-inp-mobile.log`. Cùng thao tác menu, hỏi đáp và chuyển tab. |

**Phân tích API khách hàng**

| Thời lượng đo trên Preview, ms | Phiên trước → sau | CLB trước → sau |
|---|---:|---:|
| p95 chờ Neon Auth | 637 → 648 | 379 → 242 |
| p95 đọc hồ sơ | 668 → 624 | 275 → 216 |
| p95 đọc nội dung, ký ảnh và tạo JSON | — | 688 → 242 |
| p95 phần còn lại | 924 → 1527 | 873 → 1171 |

- Đọc riêng từng lượt như đợt 3. Không cộng các phân vị hoặc gán toàn bộ phần còn lại cho Netlify. Việc gộp truy vấn giúp giảm từ hai yêu cầu HTTP xuống một cho phần nội dung sau phân quyền. Mức thay đổi thời gian còn phụ thuộc đường truyền. Trước và sau sửa, số lượt API từ trình duyệt trong phép đo giữ nguyên.
- Hai lượt chậm nhất của phiên và CLB là 1802 và 1714 ms. Ở các lượt tương ứng, phần ngoài mốc đo là 1564 và 1263 ms. Chưa có cơ sở để đạt p95 toàn lượt ≤ 800 ms chỉ bằng cách giảm thời gian truy vấn. Giữ ngưỡng đã duyệt.
- Trên phiên C, lần đọc đầu là 2991 ms, cặp làm nóng 667/3840 ms. Chưa chứng minh Neon đang ngủ ở lần đầu. Phần đầu buổi đo API có trùng thời gian chạy Lighthouse cục bộ trên cùng máy.
- Lần đo riêng không chạy đồng thời với Lighthouse và bộ E2E, lượt đọc phiên đầu 5823 ms và cặp làm nóng 570/3779 ms. p95 phần ngoài các mốc đo là 1141 ms cho phiên và 658 ms cho CLB. Riêng xử lý nội dung CLB có p95 244 ms. So với đợt 3 (949/1200 ms), p95 phiên tăng và p95 CLB giảm, cả hai vẫn vượt 800 ms. Chưa chứng minh cải thiện ổn định từ đầu tới cuối.
- Lượt đọc bổ sung `r4-meter.log` trên nhánh Preview ghi nhận 34.193.408 B dữ liệu logic, bộ đếm truyền dữ liệu 125.209.148 B và `compute_time_seconds` 11.993 giây. Đây là số tích lũy, chưa phân tách riêng chi phí đợt 4. Netlify trả về loại tài khoản Free, chưa đọc được số credit còn lại. Không nâng gói hoặc bật thêm dịch vụ.
- Giữ cả các lượt chậm, lỗi mạng và lần đo chưa đủ mẫu. Trên 4G, thời gian tới byte đầu HTML trang đăng nhập ở bộ đo lại có trung vị 1383 ms. Tốc độ tải ban đầu trên Preview còn dao động. Chưa có dữ liệu INP thực địa, chưa đo Google hoặc OTP mới.
- **Kết luận đợt 4.** Giảm yêu cầu tới Neon sau phân quyền, đưa bước đọc phiên lên sớm trên đường dẫn nội bộ và đạt ngưỡng INP trong bộ đo máy tính. Hai API vẫn chưa đạt p95, tải đầu chưa ổn định. Nên đối chiếu trên một đường truyền khác với cùng bản dựng và ghi kèm thời gian nhận HTML, JS, API và thời lượng xử lý Function. Giữ nguyên ngưỡng, gói miễn phí và phạm vi Phase 14B.

#### Hạn mức và việc còn mở

- Neon CLI chỉ đọc nhánh Preview. Mẫu `meter.log` cho 34.193.408 B dữ liệu logic, bộ đếm truyền 77.275.844 B và `compute_time_seconds` 10.821 giây, tương đương khoảng 3,01 giờ theo bộ đếm. Các số này chưa tách riêng chi phí buổi thử, chưa đối soát CU-giờ tính phí, dung lượng Object Storage hay hạn mức cả tài khoản. Chưa đọc được số credits thật của Netlify. Giữ nguyên hai quy tắc giới hạn, không bật Realtime, không đổi Production.
- INP đo bằng [web-vitals](https://github.com/GoogleChrome/web-vitals) 5.3.0 cài ngoài kho cho trình duyệt thử. Các số trong phòng thử chưa đại diện cho [phân vị 75 của người dùng thực](https://web.dev/articles/inp). Chưa có dữ liệu thực địa. Cần kiểm tra lại lần tương tác đầu trên thiết bị thật.
- Gom kiểm tra đăng nhập A/B/C/D thật vào lượt chung đã lên lịch trước phát hành. Đo riêng thời gian Google, chờ email, nhập OTP và từ lúc xác thực thành công đến khi thao tác được trên đúng trang theo vai trò. Chưa có số đo các bước này trên Preview. Cần đo lại khi Neon thực sự thức dậy, phân tích phần chậm ở API, đối chiếu hạn mức và xác nhận gói đang phục vụ trên cả hai URL mỗi lần phát hành.

#### Tạm đóng Phase 14B ngày 22/12/2026

Chủ dự án cho phép tạm dừng tối ưu sau bốn đợt và mở 14C để tiếp nhận phản hồi. **Chưa nghiệm thu toàn bộ 14B.** Giữ ngưỡng đã duyệt, mọi dòng FAIL và các mẫu thiếu ở trên. Quyết định này chưa cho phép phát hành hay gộp PR #1.

**Điều kiện nghiệm thu còn hiệu lực.** Có báo cáo trước và sau, đạt các tiêu chí đã thống nhất, giữ đúng chức năng, kiểm tra quyền và xóa dữ liệu riêng khi đổi phiên.

**Đã tối ưu trên mã ứng dụng đến `9f9e1ce`**

- Tách mã theo trang, chọn WebP theo kích thước màn hình. Từ bản gốc đến đợt 4, JS tải đầu giảm từ 135,1 xuống 101,25 kB gzip, CSS từ 48,4 xuống 23,49 kB. Ảnh bìa JPEG 359.434 B có hai bản WebP 89.292 và 227.790 B.
- Chỉ lưu đệm dài hạn tài nguyên tĩnh có mã phiên bản. Cho trình duyệt phát hiện ảnh và yêu cầu kiểm tra phiên sớm hơn, hoãn vẽ nội dung ngoài màn hình, điều hướng giữa các trang CLB có dữ liệu sẵn trong cùng phiên.
- Dùng HTTP cho các lần đọc độc lập phù hợp, giữ Pool cho giao dịch. Với hai API đọc của khách đủ điều kiện, kiểm tra phiên và đọc hồ sơ song song, chỉ dùng kết quả khi cả hai hợp lệ. Gộp hai truy vấn nội dung CLB sau phân quyền vào một yêu cầu HTTP. p95 phần đọc nội dung, ký ảnh và tạo JSON giảm từ 688 xuống 242 ms trong phép so sánh đợt 4. API riêng vẫn dùng `no-store`.

**Kết quả đối chiếu khi tạm đóng** · Các cặp thiết bị theo thứ tự máy tính / điện thoại. Số liệu lấy từ các lượt đã ghi ở trên, không cộng hoặc chọn lại mẫu để đổi kết luận.

| Tiêu chí | Bằng chứng và kết quả | Kết luận |
|---|---|---|
| Hồi quy và bố cục | Typecheck, lint, build thành công. Vitest 399/399 gồm phục hồi, Playwright 212/212 sau lượt 211/212 lỗi mạng. 28/28 vùng ở 320/390/768/1366 px. `r4-green-*.log`, `r4-final-e2e.log`, `r4-layout.log` | Đạt trên bản đã thử. Chỉ ca Guest của bộ Playwright chạy trên Preview. |
| Chuyển trang có dữ liệu ≤ 500 ms | Trang chủ → Về CLB trên Preview với C, trung vị từ 5317/5266 xuống 16/117 ms, lớn nhất đợt 4 là 48/131 ms. `before-nav.log`, `r4-nav.log` | Đạt trong 6 lượt cuối. |
| CLS ≤ 0,1 và INP ≤ 200 ms | CLS tối đa ghi nhận trên Preview đợt 4 là 0,0305. INP lớn nhất của bộ đo lại đủ mẫu là 80/40 ms. `r4-repeat-inp-preview.log`, `r4-inp-mobile.log` | Đạt trong phòng thử. Chưa có INP thực địa. |
| Sau xác thực ≤ 2 giây | 206/300 ms sau phản hồi xác thực giả lập cục bộ | Đạt trong mô phỏng. Chưa đo đăng nhập mới qua Google, OTP và mật khẩu trên Preview. |
| LCP ≤ 2,5 giây | Đo lại trên Preview, trung vị tải đầu trang công khai 1836/1936 ms, đăng nhập 2304/2760 ms. 4/6 lần tải đầu 4G vượt ngưỡng, gồm cả 3 lần đăng nhập. `r4-repeat-preview-*.log` | Chưa đạt ổn định. |
| API đọc ấm p95 ≤ 800 ms | Đo riêng 20 lượt mỗi API với C trên Preview. `/api/me` 1613 ms, `/api/club` 1120 ms. `r4-solo-api.log` | Cả hai chưa đạt. |
| Lighthouse ≥ 90/85 và Accessibility ≥ 90 | Trang công khai Preview có trung vị hiệu năng 98/91, một lượt máy tính 78. Accessibility 100 cả 6 lượt. `r4-lh-preview.log` | Đạt về khả năng tiếp cận. Hiệu năng còn một lượt dưới ngưỡng. |

**Cần đối chiếu cuối 14C trước khi xét phát hành**

- [ ] Đo lại đúng bản dự kiến phát hành trên hai đường truyền, tách lượt ấm và lần Neon thức dậy có bằng chứng. Ghi LCP, INP, CLS, Lighthouse, p95 hai API và thời gian chờ HTML, JS, Function. Kiểm tra trên điện thoại thật.
- [ ] Gộp đo sau đăng nhập thật vào một lượt A/B/C/D cùng các ca còn mở của Phase 14. Kiểm tra lại quyền, đổi phiên, dữ liệu riêng và khả năng phục hồi.
- [ ] Đối soát mức dùng thực của Netlify và Neon gồm credits, CU-giờ, dung lượng và lưu lượng. Ghi rõ sai lệch còn lại để chủ dự án quyết định trước Phase 15.

<a id="phase-14c"></a>

### Phase 14C — Khách hàng dùng thử, phản hồi và nghiệm thu nghiệp vụ

- [ ] Chuẩn bị hướng dẫn ngắn và tài khoản thử tách vai trò trên Preview. Không dùng đơn thật hoặc thông tin đăng nhập gửi qua chat.
- [ ] Chủ dự án tổng hợp phản hồi về đăng nhập, nội dung, mua hàng, giá, giao nhận, xác nhận đơn, đặt riêng, hỗ trợ, thông báo, Tổng quan và quản trị. Xác nhận rõ quy trình đặt và xử lý đơn với khách hàng.
- [ ] Phân loại sự cố bảo mật, mất dữ liệu, sai nghiệp vụ, cải thiện trải nghiệm và tính năng mới. Dừng phát hành nếu có lỗi nghiêm trọng. Chủ dự án duyệt phạm vi sửa cụ thể, tách đề xuất P1/P2. Cập nhật đặc tả và kế hoạch trước khi triển khai phần thay đổi đã duyệt.
- [ ] Kiểm thử trước khi sửa, giữ lịch sử lỗi, xác nhận lại với khách hàng. Trên đúng commit cuối, chạy lại hồi quy P0, kiểm tra bảo mật, phục hồi, quy trình liên vai trò, đo lại chỉ số 14B và rà soát danh sách trước phát hành. Không dùng kết quả của bản cũ thay cho bản đã sửa.

| Mã | Vai trò, kịch bản và phản hồi | Ưu tiên | Quyết định và phạm vi | Commit | Kết quả và bằng chứng | Khách xác nhận |
|---|---|---|---|---|---|---|
| 14C-01 | Khách chọn sản phẩm trong Cửa hàng và gửi lời nhắn đặt mua. Ban Chủ nhiệm thấy đơn kèm lời nhắn. | Luồng mua hàng P0 | Tiếp nhận 2026-12-22. Không yêu cầu quét QR hoặc thanh toán trực tuyến. Chờ chốt cách trả lời và giao nhận. | — | Mới đối chiếu mã và hạn mức, chưa triển khai hoặc kiểm thử luồng mới. | Chờ xác nhận chi tiết |

#### 14C-01 · Nhắn tin đặt hàng trong Cửa hàng

**Nhu cầu đã nhận.** Hiện ảnh, mã sản phẩm, tên, thông tin và giá. Khách bấm sản phẩm rồi chủ động gửi tin cho Ban Chủ nhiệm. Đơn và lời nhắn xuất hiện cùng nhau ở Quản lý đơn hàng. Giữ riêng trang trưng bày Sản phẩm CLB. P0 hiện có phiếu đặt hàng PDF, chưa tích hợp thanh toán trực tuyến.

**Đề xuất chờ duyệt**

1. Mỗi lần gửi cho một sản phẩm, số lượng mặc định 1. Xem chi tiết chưa tạo đơn. Khi bấm **Nhắn tin đặt hàng**, máy chủ xác thực, đối chiếu mã, trạng thái hiển thị, giá và phiên bản giá. Nếu giá đổi, khách xác nhận lại. Hàng chưa có giá giữ luồng hỏi báo giá, không tạo đơn 0 đồng.
2. Lưu đơn chờ xác nhận, dòng hàng theo giá lúc gửi và tin đầu trong cùng giao dịch. Gửi lại cùng yêu cầu sau lỗi mạng chỉ trả một mã `DH-…`. Mỗi tin tiếp theo gắn đúng đơn đó. Chốt thông tin nhận hàng sau khi trao đổi, trước khi xác nhận đơn.
3. Admin chính và Phó Admin mở đơn để đọc và trả lời. Khách mở lại cuộc trao đổi của mình từ Tài khoản. Kiểm tra chủ đơn hoặc quyền xử lý ở từng lần đọc, gửi và đổi trạng thái. Không đưa nội dung riêng vào thông báo ngoài màn hình hoặc nhật ký.
4. Nếu chỉ cần một lời nhắn một chiều, có thể dùng `orders.note` (tối đa 1.000 ký tự). Nếu cần trả lời trong web, đề xuất mở rộng `messages` trên Neon PostgreSQL. Mỗi tin thuộc đúng một đơn hoặc một phiếu, có người gửi lấy từ phiên, vai trò, thời điểm và nội dung văn bản tối đa 1.600 ký tự. Phân trang theo đơn, chống gửi lặp và hạn chế tần suất. Tin vẫn còn khi đóng trình duyệt hoặc đăng xuất. Cần thống nhất thời hạn lưu và cách xóa trước khi áp dụng.
5. Tận dụng lượt đồng bộ Admin 60 giây khi tab hiển thị, có mạng và còn quyền. Chỉ lấy phần thay đổi, tải hội thoại khi mở đơn hoặc bấm **Làm mới**. Khách xem lại khi mở hoặc làm mới cuộc trao đổi. Không bật Realtime, không thêm dịch vụ nhắn tin hay tệp đính kèm.

**Khả năng đáp ứng gói miễn phí.** Ví dụ 100 đơn × 10 tin × 500 byte UTF-8 ≈ 0,5 MB nội dung, chưa tính dòng đơn, siêu dữ liệu, chỉ mục và bản sao. [Neon Free](https://neon.com/docs/introduction/plans) công bố 1 GB PostgreSQL mỗi dự án, 100 CU-giờ và 5 GB truyền ra mỗi tháng cho mỗi dự án. [Netlify Free](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/how-credits-work/) có 300 credits/tháng dùng chung trong nhóm. Một tab kiểm tra mỗi phút, 8 giờ/ngày trong 30 ngày tạo 14.400 lượt kiểm tra. Tránh mở thêm vòng hỏi máy chủ cho từng đơn. Đo mức dùng chung với các tính năng khác trước khi kết luận chi phí.

Ví dụ nếu cơ sở dữ liệu chạy liên tục ở 0,25 CU trong 8 giờ/ngày × 30 ngày thì dùng 60 CU-giờ. Nếu duy trì 24 giờ/ngày ở cùng mức thì dùng 180 CU-giờ, vượt hạn mức. Đây là giả định cho toàn bộ thời gian máy chủ chạy, không phải chi phí riêng của tin nhắn hay số đo dự án. Cần dừng đồng bộ khi tab ẩn, mất mạng hoặc phiên hết hiệu lực.

**Điểm cần chốt trước khi đổi đặc tả và dựng mockup**

- [ ] Lời nhắn một chiều hay hội thoại hai chiều theo đơn. Xác nhận quyền của Phó Admin và thời điểm đóng hội thoại.
- [ ] Chốt thời điểm nhập thông tin giao nhận và cách xử lý hàng chưa có giá. Quyết định giữ hay thay giỏ hàng, mua ngay và PDF cho đơn mới. Bảo toàn đơn, phiếu, tin và dữ liệu cũ.
- [ ] Hiện `orders` bắt buộc tên, điện thoại, cách nhận, địa chỉ. `messages.ticketId` bắt buộc trỏ tới phiếu. Nếu chốt nhập thông tin sau và trả lời hai chiều, cần duyệt thay đổi ràng buộc, API, thông báo, sao lưu và cách quay lui. Không điền dữ liệu giả. Đối chiếu mục 3.c–3.d, 4.2 và 6.3, cập nhật đặc tả rồi duyệt mockup máy tính và điện thoại trước khi viết giao diện.
- [ ] Khi được duyệt, kiểm thử gửi lặp, lỗi giữa giao dịch, thay đổi giá hoặc ẩn hàng, phân quyền chéo C/D, quyền A/B, đổi phiên, chống spam, hiển thị an toàn nội dung, cập nhật khi tab ẩn/hiện, bảo toàn dữ liệu cũ và phục hồi.

**Điều kiện qua Phase.** Khách hàng xác nhận các luồng cuối, toàn bộ kiểm tra bắt buộc đạt trên bản dự kiến phát hành và có phương án quay lui. Dừng và chờ chủ dự án duyệt Phase 14C cùng quyền phát hành riêng trước Phase 15.

<a id="phase-15"></a>

### Phase 15 — Phát hành P0 và xác nhận chạy ổn định

#### 1) Mục tiêu & mã yêu cầu liên kết

**Liên kết** — A01–A03, A05 (phần P0), B01–B03, C01–C05, D01–D04, E01–E02, F01–F03, G01–G05 · Mục 1.2, 2.4, 6.2–6.5 và 7.

Đưa P0 lên Netlify sau khi được duyệt, kiểm tra vận hành bằng dữ liệu mẫu và lấy xác nhận ổn định trước P1.

#### 2) Phạm vi file/module dự kiến tạo hoặc sửa

- Đối chiếu `netlify.toml`, `.env.example`, `drizzle/`, `scripts/seed-demo.ts` và `scripts/initial-admin.ts` với bản đã duyệt. Dùng lại `tests/e2e/p0-online.spec.ts` từ Phase 14. Phase này chỉ cấu hình vận hành và kiểm tra, không thêm tệp nguồn.
- Thao tác ở kho GitHub mới, Netlify và Neon của bản P0. Không chỉnh mã trực tiếp trên `main`.
- Dùng lại bộ kiểm tra đã duyệt ở Phase 14 tại `tests/p0-online.test.ts`.

#### 3) Các bước triển khai cụ thể

- [ ] Xác nhận chủ dự án duyệt rõ việc phát hành, kiểm tra lại checklist và commit cuối của Phase 14C. Nếu khác commit, quay lại Preview để kiểm thử, không gộp khi còn sai lệch.
- [ ] Chuẩn bị môi trường phát hành P0 sạch, tách biệt. Kiểm tra Google Client, OTP, SMTP, URL tin cậy, callback, khóa ký riêng và thu hồi phiên. Kiểm tra quy trình khởi tạo Admin có đối chiếu riêng cho môi trường phát hành, không dùng script chỉ cho Preview với Production. Chỉ gộp PR `develop` vào `main` khi đã được duyệt và đủ điều kiện.
- [ ] Xác nhận Netlify phát hành đúng bản, HTTPS, dấu hiệu dữ liệu mẫu và khả năng truy cập khi máy lập trình tắt. Ghi URL thật, commit, thời gian và trạng thái triển khai.
- [ ] Chạy phần sau phát hành của checklist Go-Live. Kiểm tra từ phiên mới, mạng khác, sau khi database nghỉ và lúc kết nối lại. Đối chiếu dữ liệu bảo toàn bằng lần triển khai lại đã kiểm tra ở Preview, tránh phát hành thừa.
- [ ] Đo logs lỗi, số lượt API, credits, CU-giờ và egress qua các ca sử dụng mẫu, khoảng không hoạt động và lần sao lưu theo lịch. Lỗi nghiêm trọng phải xử lý theo phương án sự cố, không tiếp nhận đơn thật.
- [ ] Gửi báo cáo vận hành thực tế. P1 chưa được khởi động nếu chủ dự án chưa xác nhận P0 online ổn định và cho phép sang Phase 16.

#### 4) Tiêu chí & kịch bản kiểm thử bắt buộc để qua Phase (Phase Exit Gate)

- **Tự động** — Chạy `npm run typecheck`, `npm run lint`, `npm run build` và `npm run vitest -- tests/p0-online.test.ts`. Tất cả phải kết thúc thành công, không bỏ qua ca bắt buộc.
- **Vitest và API** — Chạy lại bộ Vitest/API trên môi trường thử từ đúng phiên bản phát hành. Dùng `npm run test:e2e -- tests/e2e/p0-online.spec.ts` với dữ liệu mẫu kiểm soát trên URL P0. Không chạy thao tác xóa dữ liệu hàng loạt hoặc phục hồi trên môi trường đang phục vụ.
- **Guest** mở Landing Page qua HTTPS từ điện thoại. **A và B** thử Google và OTP, đổi phiên, đặt đơn, nhận PDF và mở phiếu. **Admin và Phó Admin** thấy đúng dữ liệu qua Làm mới và chu kỳ tự động. Xác nhận Phó Admin không xóa phiếu hay xem danh sách khách.
- **Người vận hành** kiểm tra dữ liệu còn sau khi trở lại, sao lưu thành công, không có lỗi chặn luồng hoặc vượt hạn mức. **Chủ dự án** duyệt kết quả ổn định và quyết định riêng việc bắt đầu P1.

#### 5) Bảng ghi nhận kết quả test

| Ngày chạy | Hạng mục test | Lệnh / Kịch bản | Kết quả (PASS/FAIL) | Bằng chứng (log/commit) | Ghi chú |
|---|---|---|---|---|---|
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |

#### 6) Điều kiện qua Phase (Stop Gate)

100% hạng mục kiểm thử bắt buộc phải PASS. Cập nhật kết quả thật và bằng chứng vào bảng trên. Nếu còn lỗi hoặc thiếu bằng chứng, dừng, khắc phục và kiểm tra lại. **Dừng lại, báo cáo và chờ chủ dự án xác nhận P0 online ổn định và duyệt trước khi sang Phase 16 (P1).**

## Chi tiết các Phase P1

<a id="phase-16"></a>

### Phase 16 — Nhật ký và giao diện cấp quyền Phó Admin

#### 1) Mục tiêu & mã yêu cầu liên kết

**Liên kết** — G10, G11 · Mục 4, 5.a, 6.2(3), 6.3.

Sau khi P0 chạy ổn định và được duyệt, đưa thao tác quản lý Phó Admin lên giao diện của Admin chính và ghi nhận các thay đổi quan trọng.

#### 2) Phạm vi file/module dự kiến tạo hoặc sửa

- Bổ sung `audit_logs` vào `server/db/schema.ts` và `drizzle/`. Tạo `server/audit/write.ts`, `netlify/functions/admin-roles.ts`, `netlify/functions/admin-audit.ts`, `web/src/admin/Roles.tsx` và `web/src/admin/Audit.tsx`.
- Cập nhật `server/auth/roles.ts`, `web/src/admin/useAdminPolling.ts` và các nghiệp vụ ghi đã có. Giữ nguyên cách khởi tạo một lần ở P0.
- Kiểm thử tự động tại `tests/roles-audit.test.ts`.

#### 3) Các bước triển khai cụ thể

- [ ] Kiểm tra biên bản chủ dự án đã duyệt P0 ổn định. Tiếp tục làm trên `develop` của kho mới, dùng Preview riêng cho P1.
- [ ] Viết kiểm tra không thể cấp quyền cho chính mình, thay quyền Admin cuối cùng, cấp cho danh tính chưa đối chiếu hoặc cho Phó Admin xem nhật ký.
- [ ] Ghi nhật ký cùng thao tác đổi giá, trạng thái, xóa phiếu, thay đổi quyền và công bố nội dung. Giới hạn trường lưu để loại mật khẩu, mã phiên, mã theo dõi và toàn văn tin nhắn.
- [ ] Tạo giao diện chọn tài khoản, hiển thị vai trò hiện tại, yêu cầu xác nhận cấp/thu hồi. Dùng cùng quy tắc phía máy chủ ở Phase 4B, tăng `auth_version` và buộc xác thực lại. Không cấp quyền khi sửa hồ sơ CLB.
- [ ] Bổ sung lọc nhật ký theo người, thời gian và thao tác. Chỉ cho Admin chính đọc. Không có chức năng tự sửa hoặc xóa nhật ký.

#### 4) Tiêu chí & kịch bản kiểm thử bắt buộc để qua Phase (Phase Exit Gate)

- **Tự động** — Chạy `npm run typecheck`, `npm run lint`, `npm run build` và `npm run vitest -- tests/roles-audit.test.ts`. Tất cả phải kết thúc thành công, không bỏ qua ca bắt buộc.
- **Vitest và API** — Kiểm thử quyền theo phiên hiện hành, thay đổi đồng thời, từ chối người không đủ quyền và bảo toàn quyền Admin cuối cùng. Đối chiếu mỗi thao tác thành công với đúng một nhật ký đã loại dữ liệu nhạy cảm. Chạy lại ca thu hồi ở Phase 12.
- **Admin chính** cấp quyền cho một Customer đã xác minh. Người đó xử lý một phiếu mẫu. Thu hồi quyền khi tab vẫn mở, kiểm tra lần gọi kế tiếp bị chặn, polling dừng và dữ liệu quản trị bị gỡ.
- **Phó Admin** không thể cấp quyền, xem nhật ký hoặc xóa phiếu. **Admin chính** tra được người thực hiện, hành động và thời điểm, không thấy bí mật.

#### 5) Bảng ghi nhận kết quả test

| Ngày chạy | Hạng mục test | Lệnh / Kịch bản | Kết quả (PASS/FAIL) | Bằng chứng (log/commit) | Ghi chú |
|---|---|---|---|---|---|
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |

#### 6) Điều kiện qua Phase (Stop Gate)

100% hạng mục kiểm thử bắt buộc phải PASS. Cập nhật kết quả thật và bằng chứng vào bảng trên. Nếu còn lỗi hoặc thiếu bằng chứng, dừng, khắc phục và kiểm tra lại. **Dừng lại, báo cáo và chờ chủ dự án duyệt mới được sang Phase 17.**

<a id="phase-17"></a>

### Phase 17 — Quản lý danh mục

#### 1) Mục tiêu & mã yêu cầu liên kết

**Liên kết** — G07, C01, G02 · Mục 4, 5.d.

Admin chính sửa danh mục độc lập với sản phẩm và giữ nguyên lịch sử các đơn đã tạo.

#### 2) Phạm vi file/module dự kiến tạo hoặc sửa

- Tạo `netlify/functions/admin-categories.ts`, `server/catalog/categories.ts` và `web/src/admin/Categories.tsx`.
- Cập nhật `web/src/admin/ProductForm.tsx`, `server/catalog/read.ts`, `web/src/pages/Shop.tsx` và `server/audit/write.ts`.
- Kiểm thử tự động tại `tests/categories.test.ts`.

#### 3) Các bước triển khai cụ thể

- [ ] Viết ca danh mục trống, còn hàng đang bán, bị sửa đồng thời và người không đủ quyền.
- [ ] Cho Admin chính thêm tên, sửa, sắp xếp, ẩn hoặc hiện. Kiểm tra dữ liệu hợp lệ và phiên bản khi lưu.
- [ ] Nếu còn hàng đang bán, yêu cầu chuyển hàng hoặc xác nhận ẩn cùng danh mục. Áp dụng trong một giao dịch. Không sửa đơn cũ.
- [ ] Cập nhật tùy chọn khi chỉnh sản phẩm, bộ lọc cửa hàng và nhật ký ở lần đọc sau.

#### 4) Tiêu chí & kịch bản kiểm thử bắt buộc để qua Phase (Phase Exit Gate)

- **Tự động** — Chạy `npm run typecheck`, `npm run lint`, `npm run build` và `npm run vitest -- tests/categories.test.ts`. Tất cả phải kết thúc thành công, không bỏ qua ca bắt buộc.
- **Vitest và API** — Kiểm tra quyền đọc công khai sau đăng nhập khác quyền ghi danh mục. Xác nhận không có sản phẩm bị bỏ liên kết, giao dịch bị hủy không thay đổi dữ liệu và giá lịch sử giữ nguyên.
- **Admin chính** tạo, đổi thứ tự, thử ẩn một nhóm đang có hàng, hủy rồi xác nhận phương án chuyển hàng. **Customer** thấy đúng bộ lọc mới khi tải lại.
- **Phó Admin** chỉ chọn danh mục có sẵn khi sửa sản phẩm. API từ chối thêm, sửa hoặc ẩn danh mục. Nhật ký ghi đúng thay đổi của Admin.

#### 5) Bảng ghi nhận kết quả test

| Ngày chạy | Hạng mục test | Lệnh / Kịch bản | Kết quả (PASS/FAIL) | Bằng chứng (log/commit) | Ghi chú |
|---|---|---|---|---|---|
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |

#### 6) Điều kiện qua Phase (Stop Gate)

100% hạng mục kiểm thử bắt buộc phải PASS. Cập nhật kết quả thật và bằng chứng vào bảng trên. Nếu còn lỗi hoặc thiếu bằng chứng, dừng, khắc phục và kiểm tra lại. **Dừng lại, báo cáo và chờ chủ dự án duyệt mới được sang Phase 18.**

<a id="phase-18"></a>

### Phase 18 — Thành viên CLB, thành tích và liên hệ

#### 1) Mục tiêu & mã yêu cầu liên kết

**Liên kết** — B04, G08, G09 · Mục 3.b, 5.d, quyết định 4 ở Mục 7.

Ban Chủ nhiệm cập nhật hồ sơ, ảnh, thành tích và nơi nhận hàng qua tài khoản Admin chính, không sửa mã.

#### 2) Phạm vi file/module dự kiến tạo hoặc sửa

- Tạo `netlify/functions/admin-members.ts`, `netlify/functions/admin-settings.ts`, `web/src/admin/Members.tsx` và `web/src/admin/Settings.tsx`.
- Cập nhật `server/storage/images.ts`, `netlify/functions/club.ts`, `web/src/pages/Home.tsx`, `web/src/layout/Header.tsx` và `web/src/pages/Checkout.tsx`.
- Kiểm thử tự động tại `tests/club-editor.test.ts`.

#### 3) Các bước triển khai cụ thể

- [ ] Viết ca ẩn hồ sơ, nội dung dài, đổi ảnh thất bại, chuyển nhóm và thay địa chỉ sau khi đã có đơn.
- [ ] Cho Admin chính chỉnh sửa, sắp thứ tự, xem trước và công bố hồ sơ. Cho thêm hoặc gỡ thành tích. Đồng bộ trạng thái thẻ với danh sách tên trong sơ đồ.
- [ ] Dùng lại quy tắc WebP, khóa phiên bản, ảnh thay thế và quyền xem. Ghi nhật ký thay đổi.
- [ ] Cập nhật giới thiệu, liên hệ và địa điểm nhận hàng tại một nguồn. Lần đọc mới lấy cấu hình mới. Đơn đã chốt giữ địa điểm cũ.
- [ ] Diễn tập thay ảnh Phó CLB, hai mục thành tích Mentor và số liên hệ bằng dữ liệu thử. Nội dung thật do Admin chính cập nhật trước mở bán.

#### 4) Tiêu chí & kịch bản kiểm thử bắt buộc để qua Phase (Phase Exit Gate)

- **Tự động** — Chạy `npm run typecheck`, `npm run lint`, `npm run build` và `npm run vitest -- tests/club-editor.test.ts`. Tất cả phải kết thúc thành công, không bỏ qua ca bắt buộc.
- **Vitest và API** — Kiểm tra quyền Admin ở tất cả thao tác quản lý thành viên và liên hệ, thứ tự nhóm, hồ sơ ẩn không có liên kết, kiểm tra khóa ảnh mới và giữ ảnh cũ khi ghi lỗi. Chức vụ CLB không làm thay đổi quyền tài khoản.
- **Admin chính** sửa một hồ sơ, thành tích và nơi nhận. **Customer** xem nội dung mới ở trang chủ, liên hệ và bước nhận hàng. Kiểm tra PDF đơn cũ giữ nguyên.
- **Phó Admin** không thấy trình chỉnh sửa và không thể thay nội dung qua API. **Ban Chủ nhiệm** kiểm tra bằng điện thoại và máy tính, xác nhận Mentor luôn ở trước.

#### 5) Bảng ghi nhận kết quả test

| Ngày chạy | Hạng mục test | Lệnh / Kịch bản | Kết quả (PASS/FAIL) | Bằng chứng (log/commit) | Ghi chú |
|---|---|---|---|---|---|
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |

#### 6) Điều kiện qua Phase (Stop Gate)

100% hạng mục kiểm thử bắt buộc phải PASS. Cập nhật kết quả thật và bằng chứng vào bảng trên. Nếu còn lỗi hoặc thiếu bằng chứng, dừng, khắc phục và kiểm tra lại. **Dừng lại, báo cáo và chờ chủ dự án duyệt mới được sang Phase 19.**

<a id="phase-19"></a>

### Phase 19 — Hồ sơ cá nhân và đổi mật khẩu Ban Chủ nhiệm

#### 1) Mục tiêu & mã yêu cầu liên kết

**Liên kết** — A04, A05 · Mục 2.5, 5.a, 6.2(1).

Khách tự cập nhật thông tin giao hàng mặc định. Ban Chủ nhiệm đổi mật khẩu khi đang đăng nhập. Thiết lập lần đầu và khôi phục tài khoản quản trị qua OTP đã thuộc P0, kiểm tra hồi quy theo 4B.

#### 2) Phạm vi file/module dự kiến tạo hoặc sửa

- Cập nhật `netlify/functions/me.ts`, `web/src/auth/client.ts` và `web/src/pages/Account.tsx`. Tái sử dụng `web/src/pages/StaffPassword.tsx` cho Ban Chủ nhiệm.
- Kiểm tra cấu hình gửi thư, miền tin cậy và thu hồi phiên ở Neon Auth theo từng môi trường. Không lưu thông tin đăng nhập SMTP trong Git.
- Kiểm thử tự động tại `tests/profile-recovery.test.ts`.

#### 3) Các bước triển khai cụ thể

- [ ] Viết kiểm tra quyền cập nhật hồ sơ, xác thực lại khi đổi mật khẩu và trường hợp đổi tài khoản trên cùng thiết bị.
- [ ] Cho cập nhật tên, số điện thoại, địa chỉ mặc định và xóa thông tin mặc định. Chỉ cho người sở hữu thao tác. Dùng để điền đơn mới, giữ nguyên các đơn cũ.
- [ ] Chỉ cho phép Ban Chủ nhiệm đổi mật khẩu sau xác thực lại. Thu hồi phiên cũ và yêu cầu đăng nhập lại. Kiểm tra khách không có chức năng đổi mật khẩu.
- [ ] Hồi quy đặt lần đầu và khôi phục qua OTP. Kiểm tra hạn mức thư, mã hết hạn, mã đã dùng và tình huống nhà cung cấp từ chối. Không bỏ qua xác minh.

#### 4) Tiêu chí & kịch bản kiểm thử bắt buộc để qua Phase (Phase Exit Gate)

- **Tự động** — Chạy `npm run typecheck`, `npm run lint`, `npm run build` và `npm run vitest -- tests/profile-recovery.test.ts`. Tất cả phải kết thúc thành công, không bỏ qua ca bắt buộc.
- **Vitest và API** — Thử hồ sơ không thuộc tài khoản, email sai, mã OTP không hợp lệ, hết hạn, đã dùng, phiên cũ sau đặt lại và trường hợp thư gửi lỗi. Kiểm tra không lộ tài khoản hay mã khôi phục ở URL báo cáo và log ứng dụng. Chạy lại mục 6.2(1).
- **Customer A** sửa địa chỉ và tạo đơn mới. Đơn cũ giữ nguyên địa chỉ. **B** không tìm thấy thông tin A ở tài khoản hay lúc nhận hàng.
- **Ban Chủ nhiệm** thử đổi mật khẩu và khôi phục qua OTP. Chỉ mật khẩu mới đăng nhập được, phiên cũ hết hiệu lực. **Khách hàng** tiếp tục đăng nhập bằng Google hoặc OTP.

#### 5) Bảng ghi nhận kết quả test

| Ngày chạy | Hạng mục test | Lệnh / Kịch bản | Kết quả (PASS/FAIL) | Bằng chứng (log/commit) | Ghi chú |
|---|---|---|---|---|---|
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |

#### 6) Điều kiện qua Phase (Stop Gate)

100% hạng mục kiểm thử bắt buộc phải PASS. Cập nhật kết quả thật và bằng chứng vào bảng trên. Nếu còn lỗi hoặc thiếu bằng chứng, dừng, khắc phục và kiểm tra lại. **Dừng lại, báo cáo và chờ chủ dự án duyệt mới được sang Phase 20.**

<a id="phase-20"></a>

### Phase 20 — Tài khoản đa thiết bị, lịch sử đơn và tải lại PDF

#### 1) Mục tiêu & mã yêu cầu liên kết

**Liên kết** — A06, C06, D05 · Mục 5.b, 6.2(1)–(2).

Khách dùng thiết bị thứ hai để tiếp tục mua sắm, đọc yêu cầu, xem lịch sử và nhận lại đúng phiếu đã chốt.

#### 2) Phạm vi file/module dự kiến tạo hoặc sửa

- Tạo `web/src/pages/MyOrders.tsx` và `web/src/pages/MyOrderDetail.tsx`. Mở rộng `netlify/functions/orders.ts` và `web/src/pages/Account.tsx`.
- Cập nhật `netlify/functions/cart.ts`, `netlify/functions/favorites.ts`, `web/src/components/CartDrawer.tsx` và `web/src/orders/receipt.ts`.
- Kiểm thử tự động tại `tests/customer-history.test.ts`.

#### 3) Các bước triển khai cụ thể

- [ ] Viết ca hai thiết bị cập nhật cùng giỏ, tải PDF sau đổi giá hoặc ẩn sản phẩm, thử đọc đơn khác chủ. Xác thực độc lập thiết bị mới và kiểm tra đổi quyền làm mất hiệu lực phiên ở cả hai thiết bị.
- [ ] Tổ chức “Đơn hàng của tôi”, “Yêu thích” và “Yêu cầu của tôi” trong tài khoản. Phân trang theo chủ và ưu tiên dữ liệu mới nhất. Có trạng thái trống.
- [ ] Lấy phiên bản giỏ và yêu thích từ máy chủ khi đăng nhập hay quay lại trang. Phát hiện thay đổi đồng thời và cho khách đối chiếu trước khi ghi đè. Không chạy polling trên trang khách.
- [ ] Lịch sử hiển thị mã, ngày, tiền và trạng thái. Dùng lại dữ liệu đơn đã chốt và bộ tạo PDF ở Phase 9. Lỗi tải chỉ thử lại thao tác tải.

#### 4) Tiêu chí & kịch bản kiểm thử bắt buộc để qua Phase (Phase Exit Gate)

- **Tự động** — Chạy `npm run typecheck`, `npm run lint`, `npm run build` và `npm run vitest -- tests/customer-history.test.ts`. Tất cả phải kết thúc thành công, không bỏ qua ca bắt buộc.
- **Vitest và API** — Kiểm tra giới hạn theo chủ ở danh sách, chi tiết và dữ liệu cấp cho PDF. Chạy các ca 6.2(1) và 6.2(2) với phiên thứ hai, kiểm tra chống ghi đè và không sinh đơn khi tải lại.
- **Customer A** thêm hàng và yêu thích trên máy tính, đăng nhập điện thoại, kiểm tra và cập nhật. Quay lại máy tính để thấy bản mới. **B** trên cùng máy chỉ thấy dữ liệu B.
- **Phó Admin** đổi giá hoặc ẩn mặt hàng sau ca 120.000 ₫ → 160.000 ₫. **A** tải lại PDF trên thiết bị khác, vẫn đúng 160.000 ₫ và cùng mã đơn. **B** bị chặn ở liên kết riêng của A.

#### 5) Bảng ghi nhận kết quả test

| Ngày chạy | Hạng mục test | Lệnh / Kịch bản | Kết quả (PASS/FAIL) | Bằng chứng (log/commit) | Ghi chú |
|---|---|---|---|---|---|
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |

#### 6) Điều kiện qua Phase (Stop Gate)

100% hạng mục kiểm thử bắt buộc phải PASS. Cập nhật kết quả thật và bằng chứng vào bảng trên. Nếu còn lỗi hoặc thiếu bằng chứng, dừng, khắc phục và kiểm tra lại. **Dừng lại, báo cáo và chờ chủ dự án duyệt mới được sang Phase 21.**

<a id="phase-21"></a>

### Phase 21 — Dashboard và các bước giao nhận

**Cập nhật 22/12/2026.** G06 đã được triển khai sớm theo mẫu A trong Phase 13B. Khi đến Phase 21, kiểm tra lại số liệu, bộ lọc và quyền trên dữ liệu giao nhận mới. D06 chưa triển khai.

#### 1) Mục tiêu & mã yêu cầu liên kết

**Liên kết** — G06, D06 · Mục 3.d, 3.g, 4.

Cho người trực mở đúng danh sách việc cần xử lý và cập nhật tiến độ theo hình thức nhận.

#### 2) Phạm vi file/module dự kiến tạo hoặc sửa

- Tạo `netlify/functions/admin-overview.ts` và `web/src/admin/Dashboard.tsx`. Cập nhật `server/orders/status.ts`, `web/src/admin/Orders.tsx`, `web/src/admin/Requests.tsx`, `web/src/admin/useAdminPolling.ts` và `web/src/pages/MyOrderDetail.tsx`.
- Nếu cần, mở rộng ràng buộc trạng thái trong `server/db/schema.ts` và `drizzle/`, giữ dữ liệu P0.
- Kiểm thử tự động tại `tests/dashboard-delivery.test.ts`.

#### 3) Các bước triển khai cụ thể

- [ ] Viết kiểm tra số lượng sau đơn mới, tin khách, xóa phiếu và đổi trạng thái. Không đưa tổng khách hàng hay liên kết riêng của Admin chính vào dữ liệu Phó Admin.
- [ ] Tạo thẻ chờ xác nhận, phiếu mới, chờ CLB trả lời và hàng cần báo giá. Bấm thẻ mở danh sách đã lọc. Tận dụng cùng lịch đồng bộ 60 giây.
- [ ] Bổ sung PROCESSING sau xác nhận. Giao tận nơi đi qua SHIPPING. Nhận tại CLB đi qua READY_FOR_PICKUP. Chặn nhầm nhánh hoặc thay đổi đơn đã hoàn thành hay hủy.
- [ ] Đồng bộ nhãn tiến độ trong lịch sử khách, lưu người cập nhật và kiểm tra số liệu khi hai người cùng trực.

#### 4) Tiêu chí & kịch bản kiểm thử bắt buộc để qua Phase (Phase Exit Gate)

- **Tự động** — Chạy `npm run typecheck`, `npm run lint`, `npm run build` và `npm run vitest -- tests/dashboard-delivery.test.ts`. Tất cả phải kết thúc thành công, không bỏ qua ca bắt buộc.
- **Vitest và API** — So số lượng trên thẻ với truy vấn đã lọc theo vai trò. Phiếu đã xóa không bị tính lại. Kiểm thử tất cả chuyển trạng thái hợp lệ, sai nhánh và dữ liệu P0 có sẵn. Không khởi tạo bộ hẹn giờ thứ hai.
- **Admin chính và Phó Admin** mở từng thẻ để đối chiếu danh sách. Phó Admin vẫn không xem khách hàng, nhật ký hoặc xóa phiếu.
- **Customer** có hai đơn khác cách nhận. Nhân sự quản trị xử lý qua hai nhánh. Khách thấy đúng tiến độ khi xem lại. Kiểm tra màn hình nhỏ và trường hợp hai quản trị viên sửa cùng lúc.

#### 5) Bảng ghi nhận kết quả test

| Ngày chạy | Hạng mục test | Lệnh / Kịch bản | Kết quả (PASS/FAIL) | Bằng chứng (log/commit) | Ghi chú |
|---|---|---|---|---|---|
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |

#### 6) Điều kiện qua Phase (Stop Gate)

100% hạng mục kiểm thử bắt buộc phải PASS. Cập nhật kết quả thật và bằng chứng vào bảng trên. Nếu còn lỗi hoặc thiếu bằng chứng, dừng, khắc phục và kiểm tra lại. **Dừng lại, báo cáo và chờ chủ dự án duyệt mới được sang Phase 22.**

<a id="phase-22"></a>

### Phase 22 — Nghiệm thu P1 và chuẩn bị mở bán

#### 1) Mục tiêu & mã yêu cầu liên kết

**Liên kết** — A04–A06, B04, C06, D05–D06, G06–G11 · Mục 6.2–6.5, 7.

Xác nhận P1 không làm hỏng P0 và Admin chính có thể chuẩn bị nội dung thật. Nghiệm thu kỹ thuật và quyết định mở bán là hai việc riêng.

#### 2) Phạm vi file/module dự kiến tạo hoặc sửa

- Dự kiến tạo `tests/e2e/p1.spec.ts`. Rà soát `netlify.toml`, `drizzle/`, `scripts/backup.ts`, `scripts/verify-backup.ts`, các màn hình G02 và G06–G11.
- Thay nội dung thật qua giao diện trong môi trường vận hành được phép. Không ghi thông tin khách, mật khẩu hoặc bản sao dữ liệu vào kho mã.
- Kiểm thử tự động tại `tests/p1-acceptance.test.ts`.

#### 3) Các bước triển khai cụ thể

- [ ] Chạy hồi quy P0 và P1 trên Preview, đối chiếu 4 vai trò, 3 ca mục 6.2, toàn bộ màn hình di động và hạn mức. Kiểm tra nâng cấp từ cấu trúc P0 cùng phương án quay lui.
- [ ] Tạo bản sao mới và diễn tập phục hồi riêng. Báo cáo kết quả Preview, dừng chờ duyệt bản phát hành P1 trước bất kỳ lần gộp nào vào `main`.
- [ ] Chỉ sau duyệt phát hành P1, đối chiếu commit, đưa P1 lên môi trường được phép và kiểm tra lại. Không đưa đơn, tài khoản hoặc phiếu thử vào dữ liệu vận hành thật. Kiểm tra Google, OTP và ngân sách gửi trước mở bán.
- [ ] Admin chính đăng nhập, dùng G02, G07, G08 và G09 để thay giá và ảnh thật, bổ sung ảnh Phó CLB và thành tích Mentor, duyệt danh mục, liên hệ, nơi nhận và ghi chú phí. Ẩn nội dung chưa được phép công bố.
- [ ] Kiểm tra lại kênh gửi email, tài khoản quản trị, sao lưu, hạn mức và liên hệ bàn giao. Trình danh sách nội dung đã duyệt cho chủ dự án. Không tự mở bán hay bắt đầu P2.

#### 4) Tiêu chí & kịch bản kiểm thử bắt buộc để qua Phase (Phase Exit Gate)

- **Tự động** — Chạy `npm run typecheck`, `npm run lint`, `npm run build` và `npm run vitest -- tests/p1-acceptance.test.ts`. Tất cả phải kết thúc thành công, không bỏ qua ca bắt buộc.
- **Vitest và API** — Chạy toàn bộ Vitest/API cùng `npm run test:e2e -- tests/e2e/p0.spec.ts tests/e2e/p1.spec.ts` trên môi trường thử. Kiểm chứng dữ liệu lịch sử, quyền sau nâng cấp, quy trình tách mẫu và khôi phục. Không đưa minh chứng chứa dữ liệu thật vào Git.
- **Admin chính và Ban Chủ nhiệm** đối chiếu giá, ảnh, sáu hồ sơ, thành tích, số liên hệ và địa điểm nhận với nội dung đã duyệt. **Phó Admin** thao tác đúng giới hạn.
- **Guest và hai Customer thử** chạy lại hành trình trên môi trường thử, gồm đăng nhập, cả hai cách nhận, PDF, đặt riêng, hỗ trợ và lịch sử. **Người vận hành** xác nhận dữ liệu thật tách biệt và có bằng chứng khôi phục trước khi xin phép mở bán.

#### 5) Bảng ghi nhận kết quả test

| Ngày chạy | Hạng mục test | Lệnh / Kịch bản | Kết quả (PASS/FAIL) | Bằng chứng (log/commit) | Ghi chú |
|---|---|---|---|---|---|
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |

#### 6) Điều kiện qua Phase (Stop Gate)

100% hạng mục kiểm thử bắt buộc phải PASS. Cập nhật kết quả thật và bằng chứng vào bảng trên. Nếu còn lỗi hoặc thiếu bằng chứng, dừng, khắc phục và kiểm tra lại. **Dừng lại, báo cáo và chờ chủ dự án duyệt kết thúc P1.** Không tự mở bán, chuyển sang Phase kế tiếp hoặc triển khai P2.

## Quy trình sao lưu và phục hồi dùng tại Phase 14, 15 và 22

| Thời điểm | Người chịu trách nhiệm và thao tác | Bằng chứng cần giữ |
|---|---|---|
| Trước lần phát hành đầu | Chủ dự án chỉ định người thực hiện, người kiểm tra và nơi lưu mã hóa độc lập. Chọn lịch hằng ngày theo giờ Việt Nam, thời gian lưu giữ và kênh báo lỗi. Kiểm tra dung lượng và hạn mức truyền ra. | Lịch thực tế, người phụ trách, phạm vi được truy cập và lần chạy thử đầu. |
| Hằng ngày và ngay trước thay đổi lớn | Người vận hành dùng [`pg_dump` qua kết nối trực tiếp, không qua pool](https://neon.com/docs/manage/backup-pg-dump) để xuất nhất quán các bảng nghiệp vụ. Ghi phiên bản cấu trúc, thời điểm, môi trường và mốc đối soát. Lưu riêng hướng dẫn khôi phục quyền Neon Auth. | Tệp mã hóa bên ngoài Git, mã kiểm tra, số dòng, số đơn, tổng tiền và số phiếu. Không lưu mật khẩu hoặc mã phiên trong biên bản. |
| Cùng kỳ với SQL | Chụp danh sách khóa và phiên bản ảnh mà bản SQL tham chiếu. Sao chép ảnh mới hoặc thay đổi, giữ các bản được mốc phục hồi cũ tham chiếu. Đối chiếu tệp, tránh tải lặp toàn bộ kho hết 5 GB egress. | Danh mục phiên bản, số tệp, dung lượng, kết quả kiểm tra toàn vẹn và vị trí bản tốt gần nhất. |
| Trước lên mạng, trước mở bán và hằng tháng | Khôi phục vào database và kho ảnh thử trống. Kiểm tra liên kết tài khoản, quyền, một PDF, giá trên đơn, một ảnh, một hội thoại và đủ hai loại phiếu. Tách email và thông báo khỏi người thật. | Biên bản so trước/sau, thời gian phục hồi, kết quả đối soát của cả hai người và đường dẫn bằng chứng đã che dữ liệu. |
| Sao lưu lỗi hoặc có sự cố | Báo người phụ trách, giữ bản tốt, sửa và chạy bù. Khi có rủi ro mất dữ liệu, tạm ngừng ghi, giữ hiện trạng, phục hồi sang môi trường riêng và đối soát giao dịch phát sinh. Chờ chủ dự án duyệt chuyển lại. | Thời gian, dữ liệu ảnh hưởng, mốc phục hồi, sai lệch và quyết định xử lý. |

## Checklist Go-Live P0

**Mốc bắt buộc** — Hoàn tất phần A ở Phase 14 trước khi gộp `develop` vào `main`. Phần B chỉ thực hiện ở Phase 15 sau duyệt phát hành. Phần C là điều kiện để đề nghị bắt đầu P1. Ghi bằng chứng tương ứng vào bảng kiểm thử của Phase 14 và 15. Đánh dấu khi thực sự đã đạt.

### A. Trước khi gộp nhánh · Phase 14

- [ ] Đúng kho GitHub mới, đúng PR `develop` → `main` và commit cần phát hành. Không có đích đẩy về kho cũ. Preview hiển thị đúng bản, chỉ xuất bản thư mục giao diện đã dựng.
- [ ] Phase 1–13, bao gồm 4B, đã có bảng kiểm thử và duyệt. Toàn bộ kiểm tra tự động, kiểm thử thực tế, hồi quy P0 và khôi phục tại Phase 14 đều đạt trên cùng bản. Không tự ghi PASS cho lần phát hành chưa chạy.
- [ ] Hoàn tất [các ca Preview còn mở từ Phase 12](#bo-sung-12) cho cả YC và HT, đối chiếu kết quả trước khi đề nghị phát hành.
- [ ] Ba ca **6.2(1), 6.2(2), 6.2(3)** có bằng chứng A/B, đổi giá 120.000đ → 160.000đ với đúng một đơn và PDF, quyền đọc/nhắn YC và HT.
- [ ] Guest chỉ xem Landing Page, tài nguyên công khai và màn hình xác thực. Kiểm tra trang nội bộ bắt buộc đăng nhập. Chỉ Admin chính xem danh sách khách và xóa phiếu sau xác nhận. Phó Admin không xóa được, không quản lý danh mục, thành viên, liên hệ, cấp quyền hay xem nhật ký. Không đưa màn hình P1 vào điều kiện hoàn thành P0.
- [ ] Kiểm tra đủ bốn vai trò, hai kiểu nhận, giỏ và Mua ngay, PDF tiếng Việt, thử lại sau gián đoạn, đổi trạng thái, xóa phiếu và chặn gửi trùng.
- [ ] Kiểm tra giao diện màu kem–cam, hồ sơ Mentor trước, thẻ, tìm kiếm, lọc, tuyết, giỏ bên cạnh, điều hướng bàn phím và các chiều rộng 320/390/768/1366 px.
- [ ] Nút **Làm mới** hoạt động. Mỗi tab quản trị hiển thị và có mạng chỉ có một lịch 60 giây. Ẩn tab, rời trang, mất mạng và mất quyền đều dừng. Quay lại đồng bộ ngay, không trùng. Không có kết nối Realtime, SSE hay lịch nền của khách.
- [ ] PostgreSQL sạch trên Neon Free, ưu tiên Singapore. Đủ khóa ngoại và chỉ mục, không chuyển SQLite. Cấu hình Auth, API và Storage của Preview tách khỏi môi trường phát hành.
- [ ] Biến kết nối và quyền máy chủ không lộ qua Git, gói giao diện hoặc log. Đã diễn tập khởi tạo Admin an toàn và gỡ `INITIAL_ADMIN_EMAIL` sau khi dùng. Không dùng mã thiết lập ở console.
- [ ] Google và OTP xác minh được email, khách mới không đăng ký mật khẩu. Hai nhóm dùng đúng cổng. Ban Chủ nhiệm đặt mật khẩu được, phiên cũ không dùng lại được. OAuth, SMTP, miền tin cậy và khóa ký riêng đã được kiểm tra cho đúng môi trường.
- [ ] Ảnh mẫu nén WebP, cache theo phiên bản, quyền đọc và lỗi thay ảnh đã kiểm tra. Khách biết rõ đây là dữ liệu mẫu. Không có quy trình giao hàng thật khi thử.
- [ ] Kiểm tra hạn mức 300 credits/tháng, 100 CU-giờ/tháng và 5 GB egress/tháng trên tài khoản thực. Đủ ngân sách cho lần phát hành và kiểm thử sau phát hành. Không bật trả phí tự động.
- [ ] Có bản sao mã hóa và diễn tập khôi phục SQL, tệp ảnh thành công. Đã thử triển khai lại trên Preview để xác nhận đơn, thông tin giá và hội thoại không mất.
- [ ] Có người trực và phương án quay lui. Xác định bản ổn định tương thích, hoặc phương án tạm dừng nhận dữ liệu nếu chưa có bản trước. Báo cáo kết quả và dừng ở Stop Gate Phase 14.

### B. Phát hành có phê duyệt · Phase 15

- [ ] Ghi nhận chủ dự án đã duyệt Phase 14 và cho phép phát hành đúng commit. Nếu PR đã thay đổi, quay lại Phase 14. Chưa có phê duyệt thì không gộp.
- [ ] Kiểm tra cấu hình phát hành, dữ liệu mẫu tách biệt và quyền Admin chính. Gộp duy nhất PR được duyệt vào `main` trên kho mới. Theo dõi Netlify và đối chiếu phiên bản, mã triển khai, URL HTTPS.
- [ ] Thử từ điện thoại và trình duyệt mới khi máy phát triển tắt. Kiểm tra liên kết sâu sau đăng nhập, hồ sơ, ảnh, giá, giỏ, đặt hàng, PDF, cả hai loại phiếu, trả lời và nút Làm mới.
- [ ] Xác nhận không có thông báo gửi người thật. Kiểm tra phân quyền, mốc cập nhật sau 60 giây, phục hồi sau gián đoạn, đơn và hội thoại đã lưu.
- [ ] Nếu có sự cố nghiêm trọng, dừng phát hành tiếp, bảo toàn bản ghi, báo chủ dự án và áp dụng phương án quay lui đã duyệt. Không ghi đè database để quay lại giao diện.

### C. Xác nhận ổn định trước P1 · Cuối Phase 15

- [ ] Ghi khoảng quan sát, kết quả khi đang có người dùng, khi tab bị ẩn và khi truy cập lại sau thời gian nghỉ. Không còn lỗi chặn đăng nhập, đặt trùng, sai tiền, sai quyền hay mất dữ liệu.
- [ ] Có số liệu credits, CU-giờ, egress, nhật ký lỗi đã che dữ liệu và kết quả lần sao lưu định kỳ. Đối chiếu các mốc với ngân sách Free.
- [ ] Điền bảng kết quả thật, báo cáo URL và trạng thái bản P0. Chờ chủ dự án xác nhận P0 online ổn định và cho phép bắt đầu Phase 16. Việc này không thay thế quyết định mở bán sau khi có dữ liệu thật.
