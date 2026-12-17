# Đặc tả sản phẩm hoàn thiện – Website BTEC IC Club Cần Thơ

**Bản 1.0 (Đã chốt) · 16/12/2026**

| Thông tin | Nội dung |
|---|---|
| Đơn vị sử dụng | Câu lạc bộ Vi mạch BTEC IC Club, BTEC FPT Cần Thơ |
| Người đọc | Ban Chủ nhiệm, người phụ trách cửa hàng và hỗ trợ kỹ thuật, nhóm phát triển và kiểm thử |
| Mốc đối chiếu | Bản demo `4686437` và kết quả chạy thử tại máy với dữ liệu giả. Kho phát triển sẽ là kho GitHub mới của chủ dự án. |
| Mục đích | Thống nhất sản phẩm cần bàn giao, quyền của từng người và cách kiểm tra trước khi nhận đơn thật |

**Hướng dẫn đọc** — Mục 7 ghi sáu quyết định đã chốt. Mục 1–6 quy định sản phẩm, phân quyền và điều kiện nghiệm thu. [Kế hoạch triển khai](plans/KE_HOACH_TRIEN_KHAI.md) chia các bước thực hiện và những lần dừng duyệt. Số 1.0 là phiên bản tài liệu. Việc duyệt tài liệu chưa phải là nghiệm thu phần mềm hay cho phép phát hành.

## 1. Tổng quan sản phẩm hoàn thiện

### 1.1. Bài toán và kết quả mong muốn

Một sinh viên có thể tìm đúng người phụ trách CLB, chọn mua linh kiện, đặt làm một sản phẩm riêng hoặc gửi câu hỏi về bài thực hành. Mỗi đơn hoặc yêu cầu có mã đối chiếu. CLB tiếp nhận công việc ở một nơi, biết việc nào còn chờ xử lý và xem lại được các trao đổi khi đổi người phụ trách.

Website có đường dẫn HTTPS để truy cập từ điện thoại hoặc máy tính. Người chưa đăng nhập chỉ vào được các màn hình xác thực. Sau đăng nhập, hệ thống mở trang đã yêu cầu nếu tài khoản có quyền. CLB xác nhận đơn qua điện thoại hoặc Zalo. Bản đầu chưa thu tiền trực tuyến.

| Khía cạnh | Bản demo trên máy | Sản phẩm đích |
|---|---|---|
| Truy cập | Chạy Node.js trên `127.0.0.1:3000` | Một đường dẫn dùng chung trên Netlify. Tắt máy lập trình vẫn tiếp nhận được yêu cầu trong hạn mức dịch vụ. |
| Nội dung CLB | Hồ sơ và liên hệ nằm trong HTML | P0 hiển thị dữ liệu mẫu theo thứ tự Mentor rồi Ban Chủ nhiệm. P1 bổ sung giao diện để Admin chính thay nội dung trước khi mở bán. |
| Dữ liệu | Chín bảng SQLite trong `data/shop.sqlite`, danh mục gốc ở `catalog.js` | PostgreSQL mới hoàn toàn, chỉ khởi tạo nội dung mẫu. Ảnh lưu riêng. Có quy trình sao lưu và phục hồi. |
| Mua hàng | Có giỏ, Mua ngay, giao hàng, nhận tại CLB và phiếu TXT | Xác nhận lại khi giá thay đổi, sinh PDF tiếng Việt từ đơn đã lưu. P1 có lịch sử đơn và tải lại phiếu. |
| Quyền riêng tư | Một số dữ liệu lưu chung trong trình duyệt. Liên kết trao đổi chưa kiểm tra đầy đủ chủ sở hữu. | Tách dữ liệu từng tài khoản. Máy chủ kiểm tra quyền mỗi lần đọc, sửa hoặc tải tệp. |
| Theo dõi công việc | Máy chủ giữ kết nối liên tục với trang quản trị | Nút **Làm mới** và truy vấn nhẹ mỗi 60 giây khi tab quản trị hiển thị, tự đồng bộ khi quay lại. |

**Điểm xuất phát.** Đã thử đăng ký, mua theo cả hai phương thức nhận hàng, gửi hai loại phiếu, trao đổi và cập nhật giữa Admin và Phó Admin. Khi thử trên máy, tài khoản sau nhìn thấy thông tin người mua trước và có trường hợp phiếu ghi đơn giá khác tổng đơn. Phần 6.2 quy định cách nghiệm thu cả hai lỗi cùng quyền xem hội thoại. Hiệu năng và chi phí trên môi trường trực tuyến chưa được đo.

### 1.2. Phạm vi và điều kiện bàn giao

| Mức | Việc cần hoàn thành | Khi nào được coi là đạt |
|---|---|---|
| **P0 – Hoàn thành và chạy online trước** | Đăng nhập, phân quyền, giới thiệu CLB, cửa hàng, giỏ và yêu thích riêng, đặt hàng và PDF, hai loại phiếu, trao đổi, quản trị nghiệp vụ, cập nhật 60 giây, bảo vệ dữ liệu và sao lưu. | Toàn bộ P0 đạt trên Deploy Preview, ba ca mục 6.2 đạt, chủ dự án duyệt phát hành. Sau khi lên Netlify, xác nhận lại bằng dữ liệu thử, theo dõi lỗi, lưu lượng và khả năng lưu giữ dữ liệu. |
| **P1 – Chỉ bắt đầu sau khi P0 online ổn định và được duyệt** | Sửa hồ sơ, khôi phục mật khẩu, đồng bộ giỏ và yêu thích giữa thiết bị, lịch sử đơn, tải lại PDF, bảng tổng quan, quản lý danh mục, thành viên, liên hệ, quyền Phó Admin và nhật ký. | Ban Chủ nhiệm tự quản lý nội dung và quyền qua giao diện. Khách dùng lại dữ liệu riêng trên thiết bị khác. Hoàn thành kiểm tra nội dung thật trước khi mở bán. |
| **P2 – Mở rộng sau** | Quản lý tồn kho, đặt trước, nhiều ảnh, tải tệp trao đổi, báo giá và chuyển thành đơn, phân công hỗ trợ, thống kê, xuất Excel, tích hợp gửi tin và thanh toán. | Từng hạng mục có xác nhận nhu cầu, quy trình, quyền và chi phí riêng trước khi phát triển. Không dùng P2 làm điều kiện nghiệm thu P0/P1. |

**Hai mốc độc lập**

1. **Đưa P0 lên mạng để chạy thử.** Có URL HTTPS và đủ nghiệp vụ P0. Hiển thị rõ đang dùng dữ liệu mẫu. Đơn và phiếu thử không được dùng để giao hàng hoặc liên hệ khách thật. Chỉ chuyển sang P1 sau khi chủ dự án xác nhận P0 ổn định.
2. **Mở bán chính thức.** Dùng G02 và các màn hình nội dung P1 để Admin chính cập nhật ảnh, thành tích, giá, nơi nhận và liên hệ thật. Chỉ nhận đơn thật sau khi rà soát dữ liệu, email, phân quyền và bản sao khôi phục. Việc có URL hoặc gộp nhánh không tự mở bán.

### 1.3. Nhận diện và nguyên tắc giao diện

- Giữ logo BTEC IC Club, ảnh vi mạch, nền kem `#F8F6F1`, thẻ sáng `#FFFDFA`, chữ nâu đen `#1C1814` và cam chủ đạo `#FF8726`. Nút cam dùng chữ tối. Dùng chữ hoặc biểu tượng kèm màu để phân biệt trạng thái.
- **Máy tính** có thanh điều hướng đầu trang, biểu tượng tài khoản, liên hệ, lưới thẻ sản phẩm và hồ sơ. Giỏ trượt từ phải. Khu quản trị P1 có thanh bên và vùng làm việc riêng cho từng mục.
- **Điện thoại** ưu tiên ô tìm kiếm, bộ lọc và sản phẩm. Thu gọn banner cửa hàng vì ở chiều rộng 390 px, thẻ đầu của demo bắt đầu khoảng 788 px từ đầu trang. Giỏ có thể mở hết chiều rộng. Tổng tiền và nút xác nhận luôn dễ tìm, không che ô nhập.
- Bấm tên để đến đúng hồ sơ, mở hoặc thu gọn thành tích bằng bàn phím hoặc chạm. Hộp thoại có nút đóng và trả tiêu điểm về nút đã mở. Nút bật/tắt tuyết có nhãn rõ, tôn trọng cài đặt giảm chuyển động, dừng hiệu ứng khi ẩn trang.
- Mỗi danh sách có trạng thái đang tải, trống, lỗi và thử lại. Mỗi biểu mẫu báo lỗi cạnh trường liên quan, giữ nội dung hợp lệ khi mất mạng và tránh gửi lặp. Dùng tiếng Việt có dấu, tiền đồng dạng **125.000 ₫**, ngày giờ Việt Nam.
- Khi nghiệm thu, kiểm tra ít nhất chiều rộng 320, 390, 768 và 1366 px, dùng được bàn phím, không tràn ngang, không mất nút thao tác. Kiểm tra cả hộp thoại, bàn phím ảo và trang quản trị.

## 2. Công nghệ và kiến trúc hệ thống

### 2.1. Thành phần đã chọn

| Thành phần | Lựa chọn | Lý do và trách nhiệm |
|---|---|---|
| Giao diện | React, Vite, TypeScript, Tailwind CSS | Dùng lại nội dung và nhận diện demo. Chia thẻ sản phẩm, giỏ hàng, biểu mẫu, hội thoại và bảng quản trị thành các thành phần dùng chung. |
| API và nghiệp vụ | Node.js, TypeScript, Netlify Functions | Tiếp nhận yêu cầu qua HTTPS, kiểm tra phiên, quyền, giá và dữ liệu nhập. Mỗi lần gọi có thể chạy ở tiến trình khác nên dữ liệu cần giữ phải nằm ngoài bộ nhớ của hàm. |
| Cơ sở dữ liệu | Neon PostgreSQL và Drizzle ORM | Ràng buộc quan hệ tài khoản, đơn, dòng hàng và tin nhắn. Ghi trọn vẹn một đơn trong một giao dịch. Quản lý thay đổi cấu trúc bằng các bản cập nhật có phiên bản. |
| Xác thực | Neon Auth (Managed Better Auth) | Xác thực danh tính và phiên. P0 hỗ trợ đăng ký demo độc lập với email. P1 bổ sung quên và đổi mật khẩu. API tra vai trò hiện hành từ hồ sơ CLB. |
| Tệp ảnh | Neon Object Storage | Quản lý ảnh tải lên độc lập với các lần phát hành website. PostgreSQL chỉ giữ thông tin mô tả và khóa tệp. |
| Cập nhật quản trị P0 | Làm mới thủ công và polling 60 giây/lần | Khi tab Admin đang mở, hiển thị và có mạng, trình duyệt hỏi API xem có thay đổi. Chỉ tải lại phần cần thiết. Không dùng Neon Realtime Beta. |
| Hosting và mã nguồn | Netlify Free, Neon Free, kho GitHub mới | Netlify phục vụ giao diện và API. Ưu tiên [vùng Singapore của Neon](https://neon.com/docs/introduction/regions). Phát triển trên `develop`, kiểm thử qua Deploy Preview, dành `main` cho bản phát hành được duyệt. |
| Phiếu đơn hàng | jsPDF kèm phông chữ có đủ ký tự tiếng Việt | Trình duyệt dựng PDF theo dữ liệu đã được máy chủ chốt. Chỉ tải thư viện và phông khi cần xuất phiếu, giảm dung lượng truy cập cửa hàng. |

### 2.2. Sơ đồ tổng thể P0

```mermaid
flowchart TD
    G["Kho GitHub mới của chủ dự án"]
    V["Deploy Preview · dữ liệu thử riêng"]
    H["Netlify Free · giao diện và API của bản phát hành"]
    U["Trình duyệt khách hoặc quản trị viên"]
    A["Netlify Functions · kiểm tra phiên, quyền và nghiệp vụ"]
    N["Neon Auth · danh tính và phiên"]
    D[("Neon PostgreSQL · dữ liệu mới")]
    O["Neon Object Storage · WebP theo phiên bản"]
    M["Tab quản trị hiển thị, có mạng và còn quyền"]
    P["jsPDF · phiếu trên thiết bị"]
    G -->|Pull request từ develop| V
    G -->|main sau duyệt phát hành| H
    V -->|Kiểm thử| U
    H -->|HTTPS| U
    U <-->|Đăng ký hoặc đăng nhập| N
    U <-->|API cùng môi trường| A
    U -->|Admin hoặc Phó Admin| M
    M -->|Làm mới, quay lại tab hoặc mỗi 60 giây| A
    A -->|Xác minh danh tính| N
    A <-->|Drizzle và giao dịch SQL| D
    A <-->|Kiểm tra quyền đọc và ghi ảnh| O
    U -->|Dữ liệu đơn đã lưu| P
```

Sơ đồ mô tả cùng một kiến trúc ở hai môi trường. Deploy Preview và bản phát hành có cấu hình, dữ liệu, xác thực và vùng lưu tệp tách biệt. Mỗi trình duyệt chỉ truy cập API của môi trường đang mở. Chỉ máy chủ giữ khóa kết nối và thông tin quản trị dịch vụ. API bảo vệ dữ liệu CLB kể cả khi người dùng mở đường dẫn trực tiếp.

**Quy trình kho mã.** Khi được phép bắt đầu Phase 1, việc đầu tiên tại `D:\Personal_Project\wedclb` là gỡ liên kết `origin` cũ ở máy, tạo nhánh `develop` và chờ chủ dự án thêm URL kho GitHub mới. Không đẩy lên kho cũ. Chỉ kết nối Netlify sau khi xác nhận địa chỉ kho mới. Mở pull request từ `develop` vào `main` để [Netlify tạo Deploy Preview](https://docs.netlify.com/deploy/deploy-types/deploy-previews/). Giữ yêu cầu gộp ở trạng thái chờ trong thời gian kiểm thử. Chỉ gộp khi đã chốt bản phát hành.

### 2.3. Quy tắc lưu dữ liệu

| Nơi lưu | Nội dung | Quy tắc vận hành |
|---|---|---|
| PostgreSQL | Hồ sơ, quyền, thông tin CLB, danh mục, giá, khóa ảnh, giỏ, yêu thích, đơn, phiếu, tin nhắn, thông báo và nhật ký | Lưu quan hệ bằng ID. Tách giá tại thời điểm mua khỏi giá đang bán. Dùng phân trang, chỉ mục và truy vấn theo quyền. |
| Neon Auth | Danh tính, thông tin xác thực, phiên, quy trình khôi phục | Bảng nghiệp vụ lưu mã liên kết danh tính duy nhất. Không sao chép mật khẩu vào hồ sơ. |
| Neon Object Storage | Ảnh hàng hóa và hồ sơ ban đầu lấy từ `assets/`, sau đó thay qua quản trị. Tệp trao đổi thuộc P2. | Nén ảnh sang WebP, tạo bản thu nhỏ, đặt khóa theo mã ảnh và phiên bản hoặc hàm băm nội dung. Đặt bộ nhớ đệm theo phiên bản, ảnh mới dùng khóa mới. Ảnh giới hạn quyền dùng bộ nhớ đệm riêng tư và quyền đọc có hạn. |
| `public/assets/` dự kiến | Logo `btec-ic-logo.png`, ảnh nền `hero.jpg` và biểu tượng trang trí dùng chung đã duyệt công khai | Tối ưu và lưu đệm theo phiên bản. Chỉ đặt ở đây tài nguyên có thể xem khi chưa đăng nhập. Ảnh chân dung, hàng hóa cần bảo vệ và ảnh chỉ dùng thử không đưa vào thư mục công khai. |
| Thiết bị người dùng | Tùy chọn tuyết, dữ liệu tạm của phiên hiện hành và PDF người dùng tải | Xóa dữ liệu tài khoản trong ứng dụng khi đổi phiên. P0 lưu giỏ và yêu thích riêng qua API. P1 nghiệm thu thêm đồng bộ giữa thiết bị. |
| Kho GitHub mới | Mã nguồn, cấu trúc dữ liệu, tài nguyên tĩnh và mẫu đã duyệt | Loại trừ dữ liệu khách, SQLite, bản sao lưu, khóa dịch vụ và biến môi trường bí mật. Không chuyển kho thử nghiệm cũ thành nơi triển khai. |

Giữ logo và ảnh nền nhỏ trên Netlify giúp giảm lưu lượng tải từ Neon nhưng vẫn tiêu tốn băng thông Netlify. Dùng danh mục từ `catalog.js`, thông tin từ `index.html` và ảnh sẵn có trong `assets/` để dựng bản mẫu. Chỉ tải ảnh gốc khi xem chi tiết. Giữ nguyên tệp nguồn, chỉ chuyển bản đã tối ưu lên Storage. Việc thay đổi giá không làm đổi khóa của ảnh chưa thay.

### 2.4. Điều kiện duy trì mục tiêu 0 đồng/tháng

Hạn mức tham chiếu ngày 16/12/2026. CLB cần kiểm tra lại gói thực tế khi mở tài khoản và trước khi phát hành. Các ví dụ dưới đây là phép tính minh họa, chưa phải số đo lưu lượng của CLB.

| Dịch vụ | Căn cứ lựa chọn và giới hạn | Hệ quả với CLB |
|---|---|---|
| Netlify Free | [300 credits/tháng](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/how-credits-work/). Một lần phát hành chính thức thành công dùng 15, mỗi GB truyền đi dùng 20, 10.000 lượt yêu cầu dùng 2, một GB-giờ Functions dùng 10. | Ví dụ 4 lần phát hành và 5 GB truyền đi dùng 160 credits, còn 140 cho các mục khác. Hết hạn mức có thể [tạm dừng toàn bộ dự án của nhóm](https://docs.netlify.com/manage/billing/resume-paused-projects/). Bản xem trước không mất phí phát hành nhưng lưu lượng vẫn được tính. |
| Vercel Hobby | [Điều khoản Hobby](https://vercel.com/legal/terms) giới hạn ở mục đích cá nhân hoặc phi thương mại. [Netlify Free](https://www.netlify.com/solutions/web-applications/) cho phép dùng cho sản phẩm thương mại trong hạn mức. | Vì CLB nhận đơn bán sản phẩm, ưu tiên Netlify. Dùng tên phụ như `btec-ic-club.netlify.app` nếu còn trống. Đây là tên dự kiến. |
| Neon Free | [Hạn mức mỗi dự án](https://neon.com/docs/introduction/plans) gồm 100 CU-giờ xử lý/tháng, 1 GB PostgreSQL, 5 GB lưu tệp và 5 GB truyền ra/tháng dùng chung giữa các dịch vụ của dự án. | 5 GB lưu ảnh và 5 GB truyền ra là hai chỉ số khác nhau. [Sau 5 phút không hoạt động](https://neon.com/docs/introduction/scale-to-zero), bộ xử lý có thể nghỉ và tự chạy lại khi có truy vấn mới. |
| Cập nhật Admin P0 | Loại [Neon Realtime Beta](https://neon.com/docs/realtime/overview) khỏi P0 vì rủi ro bản thử nghiệm và giới hạn truy vấn trên bảng có bảo mật theo hàng (RLS). | Không bật dịch vụ, không cài luồng đăng ký, không duy trì SSE của demo. Dùng API ngắn có phân quyền và nút **Làm mới**. |

**Tác động của polling đến 100 CU-giờ.** Một CU-giờ là một đơn vị năng lực xử lý chạy trong một giờ. Ở mức 0,25 CU cố định, 100 CU-giờ tương đương 400 giờ hoạt động.

- Một tab Admin hiển thị liên tục 8 giờ phát sinh khoảng 480 lần kiểm tra định kỳ, chưa tính lần mở, quay lại và bấm **Làm mới**. Nhiều tab làm tăng số lần gọi API. Không tải toàn bộ danh sách mỗi phút.
- Truy vấn mỗi 60 giây có thể giữ PostgreSQL hoạt động vì thời gian nghỉ mặc định là 5 phút. Ở mức 0,25 CU, 8 giờ/ngày trong 30 ngày dùng khoảng **60 CU-giờ**. Nếu để trang quản trị hiển thị cả ngày trong 30 ngày thì có thể dùng **180 CU-giờ**, vượt Free. Đây là ví dụ về tổng thời gian xử lý, không phải mức phí cố định trên mỗi tab.
- Kiểm tra sử dụng credits, CU-giờ và **5 GB egress/tháng** (dữ liệu truyền ra) mỗi tuần trong thời gian đầu. Đóng hoặc ẩn trang quản trị khi không trực. Giảm ảnh lớn, truy vấn trùng và số lần phát hành. Báo chủ dự án khi có nguy cơ vượt hạn mức. Không tự nâng cấp trả phí.

### 2.5. Email của Neon Auth theo môi trường

| Tình huống | Cấu hình và hành vi cần có |
|---|---|
| P0 dùng dữ liệu mẫu, chưa gắn SMTP riêng | Trong Neon Console, vào **Settings → Better Auth** của môi trường demo. Bật **Sign-up with Email**, tắt **Verify at Sign-up** khi chưa có kênh gửi ổn định. Đăng ký và đăng nhập bằng mật khẩu không phải đợi thư. Không đánh dấu email đã xác minh và không cấp quyền quản trị dựa trên email tự khai. |
| Thử chức năng gửi thư | Nhà cung cấp dùng chung của Neon phục vụ phát triển và kiểm thử, có giới hạn gửi. Mã xác minh bằng số dùng được với kênh chung hoặc riêng. Liên kết xác minh email yêu cầu nhà cung cấp riêng. Khôi phục mật khẩu có thể thử với cả hai. Hạn mức người dùng Free không phải số email được bảo đảm gửi. |
| P1 và trước mở bán | Ưu tiên SMTP do CLB kiểm soát khi vận hành thật. Kiểm tra tên miền, người gửi, giới hạn miễn phí và URL chuyển về. Thử xác minh, gửi lại, đặt lại mật khẩu và thu hồi phiên sau khi đặt lại. Cấu hình demo không áp dụng tự động sang môi trường thật. Nếu đã yêu cầu xác minh, lỗi gửi chỉ cho phép thử lại, không tự bỏ qua xác minh. |

Tham chiếu chính thức cho [xác minh email](https://neon.com/docs/auth/guides/email-verification), [SMTP và cấu hình khi vận hành](https://neon.com/docs/auth/production-checklist) và [đặt lại mật khẩu](https://neon.com/docs/auth/guides/password-reset). Chi phí SMTP hoặc tên miền bên ngoài cần kiểm tra riêng trước khi lựa chọn.

## 3. Danh sách tính năng chi tiết theo module

Các mã ở cột đầu liên kết yêu cầu với luồng và tiêu chí kiểm thử. “Nhân sự quản trị” gồm Admin và Phó Admin, trừ khi có ghi rõ quyền riêng. Mã đơn và phiếu dưới đây chỉ là ví dụ.

### 3.a. Đăng nhập và tài khoản cá nhân

| Mã · Mức | Tính năng và đầu vào | Kết quả và trạng thái |
|---|---|---|
| A01 · P0 | Mở trang hoặc liên kết theo dõi khi chưa có phiên | Chuyển đến đăng nhập. Giữ đích nội bộ hợp lệ để quay lại, gồm cả mã theo dõi. Phiên hết hạn cũng xử lý như vậy. |
| A02 · P0 | Đăng ký bằng họ tên, email, mật khẩu và nhập lại mật khẩu | Mặc định tạo Customer. Khi P0 demo chưa dùng SMTP riêng, không bắt buộc nhận thư mới được đăng nhập. Nếu môi trường bật xác minh, phải hoàn tất bước đó. Xem mục 2.5. |
| A03 · P0 | Đăng nhập, bấm biểu tượng tài khoản, đăng xuất | Xem tên, email, vai trò, “Yêu cầu của tôi” và lối vào quản trị nếu có quyền. Đăng xuất kết thúc phiên, dừng polling, xóa dữ liệu riêng khỏi giao diện và mở trang đăng nhập. |
| A04 · P1 | Cập nhật họ tên, số điện thoại, địa chỉ nhận hàng mặc định | Lưu theo người sở hữu, có thể xóa thông tin mặc định. Đơn cũ giữ nguyên thông tin khi đặt. |
| A05 · P1 | Quên mật khẩu bằng email hoặc đổi mật khẩu từ tài khoản đã xác thực | Gửi hướng dẫn đặt lại theo cấu hình nhà cung cấp. Liên kết chỉ dùng một lần, có hạn. Báo kết quả chung, không công khai email nào đã đăng ký. |
| A06 · P1 | Mở “Đơn hàng của tôi”, “Yêu thích” hoặc “Yêu cầu của tôi” | Hiện dữ liệu của tài khoản đang dùng, ưu tiên bản ghi mới nhất, có thông báo khi danh sách trống. |

### 3.b. Trang chủ và hồ sơ CLB

| Mã · Mức | Tính năng và đầu vào | Kết quả và trạng thái |
|---|---|---|
| B01 · P0 | Mở trang chủ sau đăng nhập | Hiển thị banner, mục tiêu CLB, hoạt động điện tử và vi mạch, địa chỉ BTEC FPT Cần Thơ, số liên hệ bấm gọi, lối vào cửa hàng, đặt riêng và hỗ trợ. |
| B02 · P0 | Chọn tên trong sơ đồ tổ chức | Cuộn đến đúng thẻ hồ sơ có ảnh, tên, chức vụ và thành tích. Mentor ở nhóm đầu, Ban Chủ nhiệm ở dưới. Thành tích mở hoặc thu gọn độc lập. |
| B03 · P0 | Bật hoặc tắt tuyết trên thanh điều hướng | Ghi nhớ tùy chọn giao diện trên thiết bị, không ảnh hưởng thao tác mua hàng hay đọc tin. |
| B04 · P1 | Chỉ Admin chính sửa nhóm, thứ tự, ảnh, thành tích hoặc thông tin liên hệ | Hiện hồ sơ đã công bố. Bản ẩn biến mất ở cả danh sách tên và thẻ chi tiết. Thông tin liên hệ dùng chung cho đầu trang, chân trang và nơi hướng dẫn nhận hàng. |

**Dữ liệu khởi đầu** — P0 giữ nội dung mẫu trong dự án với ba Mentor và ba thành viên Ban Chủ nhiệm. Hồ sơ Phó CLB còn thiếu ảnh, hai Mentor còn mục “Đang cập nhật”. Địa chỉ demo là Đường số 22, phường Cái Răng, thành phố Cần Thơ. Dùng ảnh thay thế rõ ràng khi thiếu. Trước mở bán, Admin chính bổ sung ảnh, chức vụ, thành tích và kiểm tra địa chỉ, số liên hệ trên giao diện G08–G09.

### 3.c. Cửa hàng, sản phẩm, yêu thích và giỏ hàng

| Mã · Mức | Tính năng và đầu vào | Kết quả và trạng thái |
|---|---|---|
| C01 · P0 | Nhập từ khóa, chọn danh mục, sắp xếp theo tên hoặc giá tăng/giảm | Danh sách thẻ có ảnh, tên, mô tả ngắn, giá hoặc nhãn báo giá. Hàng chưa có giá nằm sau hàng có giá khi sắp theo giá. Có số kết quả và nút bỏ lọc. |
| C02 · P0 | Chọn ảnh hoặc tên sản phẩm | Mở chi tiết kèm mô tả và ảnh lớn. Sản phẩm đang bán có giá được mua. Hàng cần báo giá mở phiếu hỏi sản phẩm với tên điền sẵn. Hàng ẩn không thể mua. |
| C03 · P0 | Bấm yêu thích, bỏ yêu thích hoặc mở bộ lọc đã lưu | Thay đổi danh sách và số lượng yêu thích của đúng tài khoản. Không tạo bản ghi trùng khi bấm lại. |
| C04 · P0 | Thêm hàng, tăng/giảm số lượng, xóa dòng hoặc mở giỏ | Giỏ trượt từ cạnh phải, gộp sản phẩm trùng, hiển thị tiền từng dòng và tổng tạm tính. Giỏ trống có đường về cửa hàng. Hàng vừa ẩn hoặc đổi giá cần xử lý trước khi đặt. |
| C05 · P0 | Chọn “Mua ngay” và số lượng | Mở bước nhận hàng cho riêng sản phẩm đó. Không làm mất các mặt hàng khác đang ở giỏ. |
| C06 · P1 | Đăng nhập cùng tài khoản trên thiết bị khác | Lấy lại giỏ và yêu thích đã lưu. Đối chiếu thay đổi mới nhất khi quay lại trang để tránh ghi đè dữ liệu mới. |
| C07 · P2 | Xem nhiều ảnh, tồn kho và điều kiện đặt trước | Phân biệt còn hàng, hết hàng và nhận đặt trước. Chỉ mở lựa chọn được CLB cho phép. |

P0 dùng bốn danh mục **Sản phẩm CLB, Bo mạch, Bộ kit, Dụng cụ**. Sáu sản phẩm CLB chưa có giá, bốn sản phẩm còn lại dùng giá và ảnh minh họa. Gắn nhãn dữ liệu mẫu trong giai đoạn chạy thử. Giá trống nghĩa là cần báo giá, không tự quy đổi thành 0 đồng. Trước khi mở bán, Admin chính thay ảnh và giá qua G02, duyệt hoặc ẩn từng mặt hàng.

### 3.d. Đặt hàng và xuất, tải lại phiếu PDF tiếng Việt

| Mã · Mức | Tính năng và đầu vào | Kết quả và trạng thái |
|---|---|---|
| D01 · P0 | Nhập họ tên, số điện thoại, phương thức nhận, địa chỉ và ghi chú tùy chọn | Giao tận nơi bắt buộc địa chỉ. Nhận tại CLB hiện địa điểm do CLB duyệt. Tổng tạm tính chỉ gồm các khoản đã công bố, phí giao chưa xác định được ghi rõ để CLB xác nhận. |
| D02 · P0 | Gửi mã sản phẩm, số lượng, phiên bản giá đã xem, thông tin nhận và mã chống gửi lặp | Máy chủ kiểm tra lại hàng và giá. Khi có thay đổi, trả bảng so sánh để người mua duyệt lại. Khi hợp lệ, lưu đơn và chi tiết cùng giao dịch, trả mã như `DH-0001`, tổng tiền và trạng thái chờ xác nhận. |
| D03 · P0 | Chọn “Tải phiếu PDF” trên trang thành công | Phiếu có tên CLB, mã, thời điểm đặt, người nhận, điện thoại, nơi nhận, từng dòng hàng, đơn giá, số lượng, thành tiền, tổng và ghi chú. Đây là phiếu đặt hàng chờ CLB xác nhận, không chứng minh đã thanh toán. |
| D04 · P0 | Nhân sự quản trị xem đơn và liên hệ bằng điện thoại hoặc Zalo | Ghi nhận xác nhận, hoàn tất hoặc hủy. Khách được thông báo ở bước đặt rằng CLB sẽ liên hệ. Nếu chưa liên hệ được, giữ trạng thái chờ. |
| D05 · P1 | Khách chọn đơn trong lịch sử, xem tiến độ hoặc tải lại PDF | Xem đúng đơn của mình. Phiếu tái tạo dùng giá và thông tin lúc đặt. Lỗi tạo PDF cho phép thử lại mà không phát sinh đơn mới. |
| D06 · P1 | Nhân sự quản trị cập nhật bước chuẩn bị và bàn giao | Tách đang giao khỏi sẵn sàng nhận tại CLB. Chỉ hiện bước phù hợp với phương thức nhận. |
| D07 · P2 | Thanh toán trực tuyến hoặc gửi Zalo/email tự động khi có phương án được duyệt | Theo dõi kết quả gửi hoặc thanh toán riêng với trạng thái xử lý đơn. |

**Vòng đời P0** là `PENDING` (chờ xác nhận) → `CONFIRMED` (đã xác nhận) → `COMPLETED` (hoàn thành). Đơn chưa hoàn thành có thể chuyển `CANCELLED` (đã hủy) sau xác nhận thao tác. **P1** thêm `PROCESSING` (đang chuẩn bị) sau khi xác nhận, tiếp theo là `SHIPPING` (đang giao) hoặc `READY_FOR_PICKUP` (sẵn sàng nhận tại CLB). Hoàn thành và đã hủy là trạng thái kết thúc. Không xóa đơn để thể hiện việc hủy.

Nghiệm thu PDF bằng tên tiếng Việt như “Nguyễn Phước Nghĩa”, ký hiệu ₫, địa chỉ dài và đơn nhiều trang. Nhúng [phông chữ đủ ký tự cho jsPDF](https://github.com/parallax/jsPDF#use-of-unicode-characters--utf-8), kiểm tra dấu, xuống dòng, ngắt trang và tổng tiền. Không đưa số điện thoại vào tên tệp.

### 3.e. Đặt làm riêng

| Mã · Mức | Tính năng và đầu vào | Kết quả và trạng thái |
|---|---|---|
| E01 · P0 | Tên sản phẩm, số lượng nguyên dương, mô tả, họ tên và email liên hệ điền sẵn, liên kết mẫu tùy chọn | Kiểm tra trường bắt buộc và định dạng liên kết. Lưu một yêu cầu làm riêng, trả mã như `YC-0001` cùng liên kết theo dõi. |
| E02 · P0 | Mở liên kết hoặc “Yêu cầu của tôi”, đọc và nhắn lại | Hiển thị nội dung, trạng thái, người gửi và thời gian từng tin. Phản hồi đầu tiên của CLB chuyển sang đang trao đổi. Báo gửi thất bại và cho gửi lại an toàn. |
| E03 · P2 | Đính kèm ảnh, nhận báo giá kèm số lượng, thời hạn và giá trị | Trạng thái báo giá dự kiến gồm chờ duyệt, đồng ý, từ chối hoặc hết hạn. Khách đồng ý mới chuyển thành một đơn liên kết với yêu cầu gốc. |

### 3.f. Hỗ trợ kỹ thuật

| Mã · Mức | Tính năng và đầu vào | Kết quả và trạng thái |
|---|---|---|
| F01 · P0 | Mở hướng dẫn nhanh, chọn chủ đề | Xem hướng dẫn nhập môn, cách mô tả lỗi và tài liệu cần chuẩn bị cho đồ án. Có thể mở ngay biểu mẫu theo chủ đề. |
| F02 · P0 | Họ tên, email, chủ đề, tiêu đề, mô tả, liên kết ảnh hoặc tài liệu tùy chọn | Chọn điện tử, bài thực hành, đồ án hoặc thông tin và giá sản phẩm. Nhận mã như `HT-0002`, liên kết theo dõi và mục tương ứng trong tài khoản. |
| F03 · P0 | Khách và nhân sự quản trị gửi tin nhắn trong phiếu | Cùng xem lịch sử được phép truy cập và trạng thái xử lý. Khách cập nhật khi mở, bấm làm mới, gửi tin hoặc quay lại. Chỉ màn hình quản trị dùng polling. |
| F04 · P2 | Gửi ảnh lỗi hoặc giao phiếu cho một người phụ trách | Tệp đi theo quyền của phiếu. Người được phân công có danh sách việc cần xử lý. |

**Vòng đời chung E và F** — `NEW` (mới) → `IN_PROGRESS` (đang trao đổi) → `COMPLETED` (hoàn tất). Admin và Phó Admin có thể đổi trạng thái. Khách nhắn tiếp vào phiếu hoàn tất thì phiếu trở lại đang trao đổi. Chỉ **Admin chính** có quyền xác nhận xóa. Hệ thống đánh dấu `deleted_at`, loại phiếu khỏi danh sách và dừng đọc, nhắn hoặc tải tệp qua liên kết cũ. Hủy hộp thoại xóa giữ nguyên dữ liệu.

### 3.g. Quản trị và vận hành CLB

| Mã · Mức | Tính năng và đầu vào | Kết quả và trạng thái |
|---|---|---|
| G01 · P0 | Tìm đơn theo mã, tên, điện thoại, địa chỉ hoặc lọc trạng thái | Danh sách phân trang, chi tiết dòng hàng, tổng tiền, cách nhận và thao tác trạng thái hợp lệ. Có nút **Làm mới**. |
| G02 · P0 | Tạo hoặc sửa sản phẩm bằng tên, danh mục có sẵn, ảnh, mô tả, giá tùy chọn, trạng thái hiện/ẩn | Ảnh mới được kiểm tra trước khi lưu. Hàng được công bố, chờ báo giá hoặc ẩn. Hai người cùng sửa phải phát hiện bản đã thay đổi. |
| G03 · P0 | Lọc phiếu theo loại và trạng thái, xem chi tiết, trả lời, đổi trạng thái, xóa có xác nhận | Cả hai vai trò quản trị được xử lý phiếu. Chỉ Admin chính có nút xóa, thấy mã và hậu quả trước khi xác nhận. API từ chối Phó Admin xóa. |
| G04 · P0 | Mở khu quản trị, bấm **Làm mới** hoặc cho phép thông báo trình duyệt | Đọc lần đầu, sau đó polling nhẹ **60 giây/lần** chỉ khi tab Admin hiển thị, có mạng và còn quyền. Dừng khi ẩn hoặc mất mạng, đồng bộ ngay khi trở lại. Hiện thời điểm cập nhật và trạng thái mạng. Thông báo tùy chọn sau lần đồng bộ, tránh trùng. Từ chối thông báo vẫn xem được trên trang. |
| G05 · P0 | Admin chính xem danh sách tài khoản khách | Hiển thị thông tin cơ bản và ngày đăng ký theo trang. Phó Admin chỉ thấy liên hệ cần xử lý bên trong từng đơn hoặc phiếu. |
| G06 · P1 | Mở bảng tổng quan và chọn một chỉ số | Thẻ đơn chờ xác nhận, yêu cầu mới, yêu cầu chờ CLB trả lời và sản phẩm cần báo giá dẫn đến danh sách đã lọc. |
| G07 · P1 | Admin chính quản lý tên, thứ tự và trạng thái danh mục | Thêm, sửa, ẩn. Khi ẩn danh mục còn hàng đang bán, yêu cầu chuyển hàng sang nhóm khác hoặc xác nhận ẩn đồng thời. |
| G08 · P1 | Admin chính quản lý thành viên, ảnh, chức vụ, nhóm, thứ tự và thành tích | Xem trước rồi công bố hoặc ẩn. Thay đổi hồ sơ CLB không tự cấp quyền quản trị website. |
| G09 · P1 | Admin chính sửa giới thiệu, địa chỉ nhận hàng, số điện thoại và kênh liên hệ | Hiển thị thông tin mới trên toàn website. Giữ nguyên thông tin đã chốt ở đơn cũ. |
| G10 · P1 | Admin chính chọn đúng tài khoản và xác nhận cấp hoặc thu hồi quyền Phó Admin | Quyền có hiệu lực với lần gọi API tiếp theo. Dừng polling nếu mất quyền, ghi nhận người thay đổi và thời điểm. |
| G11 · P1 | Chỉ Admin chính tra nhật ký theo thời gian, người thực hiện và loại thao tác | Xem lịch sử đổi giá, trạng thái, xóa phiếu, công bố nội dung và thay đổi quyền. Chỉ hệ thống ghi. Không cho sửa hoặc xóa từ giao diện. |
| G12 · P2 | Chọn thời gian, danh mục, phân công hoặc xuất báo cáo | Thống kê đơn, tồn kho và xuất Excel theo quyền. Chỉ gọi là doanh thu khi CLB có quy tắc xác nhận đã thu tiền. |

## 4. Vai trò và ma trận phân quyền

### 4.1. Bốn vai trò

| Vai trò | Phạm vi và trách nhiệm |
|---|---|
| Khách chưa đăng nhập (Guest) | Trạng thái chưa có phiên hợp lệ. Chỉ tiếp cận màn hình xác thực, trợ giúp đăng nhập và tài nguyên công khai cần cho các màn hình đó. |
| Khách hàng/Sinh viên (Customer) | Người có tài khoản. Đọc nội dung đã công bố, đặt hàng, theo dõi công việc và trao đổi trong phạm vi của mình. |
| Phó Admin (Deputy Admin) | Xử lý đơn, thêm/sửa/ẩn sản phẩm, chọn danh mục có sẵn, đọc, trả lời và đổi trạng thái phiếu. Chỉ thấy liên hệ cần cho từng việc. Không được xóa phiếu hay thực hiện bất kỳ quyền riêng nào của Admin chính. |
| Admin chính (Admin) | Có các quyền nghiệp vụ. Độc quyền xóa phiếu sau xác nhận, xem danh sách khách, quản lý danh mục, hồ sơ và thành tích CLB, cài đặt liên hệ, cấp/thu hồi quyền Phó Admin và xem nhật ký. |

### 4.2. Ma trận phân quyền đã chốt

**X** = xem, **T** = tạo, **S** = sửa, **Xóa** = gỡ theo quy tắc ghi ở từng dòng, **—** = bị chặn. “Riêng” là bản ghi thuộc tài khoản đang đăng nhập. “Ẩn” là thay đổi trạng thái hiển thị và vẫn giữ lịch sử. Quyền không liệt kê mặc định bị chặn.

| Chức năng | Guest | Customer | Phó Admin | Admin chính |
|---|---|---|---|---|
| Đăng ký và đăng nhập P0 | X, T tài khoản khách | — | — | — |
| Khôi phục mật khẩu P1 | T yêu cầu | — | — | — |
| Hồ sơ cá nhân P0, cập nhật và đổi mật khẩu P1 | — | X, S riêng | X, S riêng | X, S riêng |
| Đăng xuất P0 | — | Kết thúc phiên riêng | Kết thúc phiên riêng | Kết thúc phiên riêng |
| Trang chủ, thành viên và hàng đã công bố P0 | — | X | X | X |
| Yêu thích và giỏ P0, đồng bộ P1 | — | X, T, S, Xóa riêng | X, T, S, Xóa riêng | X, T, S, Xóa riêng |
| Đặt hàng và nhận PDF P0, lịch sử và tải lại P1 | — | T, X riêng | T, X riêng | T, X riêng |
| Gửi phiếu và theo dõi P0 | — | T, X riêng | T, X riêng | T, X riêng |
| Tin nhắn P0 | — | X, T trong phiếu riêng | X, T theo quyền phiếu | X, T theo quyền phiếu |
| Quản trị đơn hàng P0 | — | — | X, S trạng thái | X, S trạng thái |
| Quản trị sản phẩm và ảnh P0 | — | — | X, T, S, ẩn | X, T, S, ẩn |
| Xử lý phiếu P0 | — | — | X, S trạng thái | X, S trạng thái |
| Xóa phiếu làm riêng hoặc hỗ trợ P0 | — | — | — | Xóa mềm sau xác nhận |
| Làm mới, polling và thông báo P0 | — | — | X, S tùy chọn riêng | X, S tùy chọn riêng |
| Danh sách tài khoản khách P0 | — | — | — | X |
| Dashboard P1 | — | — | X số liệu nghiệp vụ | X toàn bộ chỉ số được phép |
| Quản trị danh mục P1 | — | — | — | X, T, S, ẩn |
| Quản trị thành viên và thành tích P1 | — | — | — | X, T, S, ẩn, gỡ thành tích |
| Cài đặt website P1 | — | — | — | X, S |
| Quyền Phó Admin (P0 qua thao tác máy chủ, P1 có giao diện) | — | — | — | X, S cấp hoặc thu hồi |
| Nhật ký hoạt động P1 | — | — | — | X |
| Báo giá và đơn từ báo giá P2 | — | X, duyệt riêng | X, T, S bản nháp | X, T, S bản nháp |
| Ảnh đính kèm P2 | — | X, T trong phiếu riêng | X, T theo quyền phiếu | X, T theo quyền phiếu |
| Tồn kho, đặt trước P2 | — | X trạng thái, T đơn riêng | X, S tồn | X, S tồn |
| Phân công hỗ trợ P2 | — | — | X việc được giao | X, S phân công |
| Thống kê và xuất dữ liệu P2 | — | — | — | X, T bản xuất |

**Giới hạn quyền** — Chọn danh mục đã công bố cho sản phẩm không cho phép thay đổi danh mục. Khi dùng khu khách hàng, nhân sự quản trị chỉ xem dữ liệu mua sắm riêng. Khi phản hồi ở khu quản trị, hệ thống ghi người thực hiện và tư cách CLB. Cả hai không được sửa giá trên đơn đã chốt, sửa tin nhắn của khách hay xem mật khẩu. Mọi giới hạn được thi hành ở API và giao diện. Các quyền P1 chưa có màn hình trong P0 vẫn dành riêng cho Admin chính.

## 5. Cách hệ thống hoạt động và luồng tương tác

### 5.a. Truy cập, xác thực và thay đổi quyền

```mermaid
flowchart TD
    A["Mở website hoặc liên kết theo dõi"] --> B{"Phiên còn hiệu lực?"}
    B -->|Có| C["API kiểm tra vai trò và quyền trên dữ liệu"]
    B -->|Chưa| D["Ghi nhớ đích nội bộ và mở đăng nhập"]
    D -->|Đăng ký P0| E["Neon Auth tạo danh tính khách"]
    E --> V{"Môi trường bắt buộc xác minh?"}
    V -->|Demo chưa bật| F["Tạo hồ sơ Customer duy nhất"]
    V -->|Có| T["Hoàn tất xác minh theo cấu hình"]
    T --> F
    F --> G["Thiết lập phiên hợp lệ"]
    D -->|Đăng nhập P0| H{"Thông tin hợp lệ?"}
    H -->|Sai| D
    H -->|Đúng| G
    D -->|Quên mật khẩu P1| I["Gửi hướng dẫn tới email hợp lệ"]
    I --> J{"Liên kết còn hiệu lực?"}
    J -->|Hết hạn, xin gửi lại| I
    J -->|Có| K["Đặt mật khẩu mới và kết thúc phiên cũ"]
    K --> D
    G --> C
    C -->|Được phép| L["Mở trang đã yêu cầu"]
    C -->|Bị chặn| M["Thông báo phù hợp và trở về trang được phép"]
    L -->|Admin chính P1| N["Chọn tài khoản và xác nhận cấp hoặc thu hồi"]
    N --> O["Ghi quyền và nhật ký, kiểm tra lại ở API"]
    O --> C
```

1. **Guest** mở liên kết. Hệ thống chỉ ghi nhớ đường dẫn nội bộ an toàn và mã theo dõi cần thiết. Người đăng nhập thành công vẫn phải qua bước kiểm tra quyền.
2. **Người đăng ký** tạo danh tính. Luồng demo không đợi email nếu cấu hình ở mục 2.5 đã tắt xác minh bắt buộc. API liên kết đúng một hồ sơ Customer. Không nhận vai trò từ biểu mẫu hoặc tự cấp Admin cho một email chưa xác minh.
3. **Người quên mật khẩu (P1)** yêu cầu email, đặt lại bằng liên kết hợp lệ và đăng nhập lại. Liên kết hết hạn cho phép chủ động xin liên kết mới.
4. **Admin chính đầu tiên (P0)** do người quản lý hệ thống khởi tạo một lần bằng thao tác phía máy chủ đọc `INITIAL_ADMIN_EMAIL`. Đối chiếu danh tính tin cậy theo mục 6.3, sau đó vô hiệu hóa bước khởi tạo. Trước khi có G10, chỉ Admin chính được cấp hoặc thu hồi quyền Phó Admin qua thao tác quản trị giới hạn ở máy chủ. P1 đưa thao tác này vào giao diện có xác nhận và nhật ký.
5. **Sau thu hồi**, người đó trở về Customer, giữ lịch sử cá nhân và mất quyền xử lý của CLB. API chặn quyền cũ ở lần gọi tiếp theo. Trình duyệt dừng polling, xóa phần dữ liệu quản trị khi nhận thay đổi và yêu cầu đăng nhập lại nếu cần. Không cho tự thăng quyền hoặc xóa quyền Admin cuối cùng.

### 5.b. Mua hàng từ lúc chọn đến lúc tải lại phiếu

```mermaid
sequenceDiagram
    actor K as Khách
    participant W as Website
    participant A as API
    participant D as PostgreSQL
    actor Q as Admin hoặc Phó Admin
    K->>W: Chọn giỏ hàng hoặc Mua ngay, nhập thông tin nhận
    W->>A: Gửi mã hàng, số lượng, phiên bản giá và mã lần đặt
    A->>D: Kiểm tra phiên, lần đặt trước và giá hiện hành
    alt Đã lưu đúng lần đặt này
        A-->>W: Trả đơn đã lưu, không tạo đơn mới
    else Giá đổi hoặc sản phẩm dừng bán
        A-->>W: Trả thay đổi, chưa tạo đơn
        W-->>K: Hiện chênh lệch hoặc yêu cầu bỏ hàng
        K->>W: Chỉnh giỏ và xác nhận lại từ bước gửi
    else Dữ liệu hợp lệ và giá khớp
        A->>D: Lưu đơn, chi tiết và mốc thay đổi cùng giao dịch
        D-->>A: Xác nhận lưu thành công
        A-->>W: Mã đơn và dữ liệu chốt
        W-->>K: Hiện thành công và tải PDF tiếng Việt
        Q->>A: Làm mới hoặc kiểm tra theo chu kỳ 60 giây khi tab hiện
        A->>D: Đọc thay đổi theo quyền và mốc gần nhất
        D-->>A: Trả phần đơn đã thay đổi
        A-->>Q: Cập nhật danh sách và thông báo nếu đã cho phép
        Q->>K: Liên hệ qua điện thoại hoặc Zalo
        Q->>A: Xác nhận, hoàn tất hoặc hủy theo trạng thái hợp lệ
        A->>D: Lưu trạng thái hợp lệ
    end
    opt P1 khi đã có đơn
        K->>W: Mở Đơn hàng của tôi
        W->>A: Yêu cầu chi tiết đơn riêng
        A->>D: Kiểm tra chủ sở hữu rồi lấy bản đã lưu
        A-->>W: Trạng thái mới và thông tin gốc
        W-->>K: Theo dõi đơn và tải lại PDF
    end
```

1. **Khách** kiểm tra số lượng, giá, phương thức giao và thông tin liên hệ. “Mua ngay” không thay đổi giỏ hiện có.
2. **API** tính lại bằng dữ liệu đang bán. Nếu giá khác, hiện giá cũ, giá mới, tổng mới và nút xác nhận lại. Không tự chấp nhận thay khách.
3. **Khi giao dịch thành công**, chỉ bỏ dòng đã mua từ giỏ. “Mua ngay” giữ nguyên giỏ. Khi mất mạng sau lúc ghi, gửi lại cùng mã lần đặt để nhận lại đúng đơn.
4. **Khách và CLB** nhận kết quả độc lập. Lỗi PDF hoặc thông báo không làm mất đơn. Nhân sự quản trị có thể bấm **Làm mới** ngay. Nếu chờ tự động, lần kiểm tra diễn ra mỗi 60 giây trong lúc tab quản trị hiển thị và có mạng. Sau gián đoạn, ứng dụng đồng bộ bù một lần rồi tính lại chu kỳ.
5. **Admin hoặc Phó Admin** gọi hoặc nhắn Zalo thủ công, xác nhận cách nhận và cập nhật trạng thái. P1 cho khách xem lịch sử và tải lại PDF ngay cả khi sản phẩm đã được đổi tên, đổi giá hoặc ẩn.

### 5.c. Đặt làm riêng và hỗ trợ kỹ thuật

```mermaid
flowchart TD
    A{"Khách cần gì?"} -->|Đặt làm riêng| B["Tên sản phẩm, số lượng, mô tả, liên kết mẫu"]
    A -->|Hỗ trợ| C["Chủ đề, tiêu đề, nội dung, liên kết tham khảo"]
    B --> D["API kiểm tra dữ liệu và gắn tài khoản đang đăng nhập"]
    C --> D
    D --> E["Lưu phiếu mới, trả mã YC hoặc HT và liên kết"]
    E --> F["Admin hoặc Phó Admin tiếp nhận sau khi đồng bộ"]
    F --> G["Mở phiếu để phản hồi hoặc đổi trạng thái"]
    E --> H["Khách mở liên kết hoặc Yêu cầu của tôi"]
    G --> I{"Phiếu còn hiệu lực và người dùng được phép truy cập?"}
    H --> I
    I -->|Không| J["Từ chối đọc và gửi tin"]
    I -->|Có| K["Xem hội thoại và gửi tin, CLB trả lời thì chuyển sang đang trao đổi"]
    K -->|Cần thêm thông tin| I
    K -->|CLB đã giải quyết| L["Hoàn tất"]
    L -->|Khách nhắn tiếp| I
    F -->|Đề nghị xóa| X{"API xác nhận Admin chính?"}
    X -->|Không| Y["Từ chối xóa, giữ nguyên phiếu"]
    X -->|Có| M{"Xác nhận xóa đúng mã phiếu?"}
    M -->|Hủy| F
    M -->|Xác nhận| N["Kiểm tra lại quyền, đánh dấu xóa và vô hiệu liên kết"]
```

1. **Khách** gửi một trong hai biểu mẫu. Hệ thống phân loại phiếu, lưu chủ sở hữu từ phiên, nhận diện lần gửi lặp và trả mã cùng liên kết riêng.
2. **Admin hoặc Phó Admin** nhận phiếu sau lần đồng bộ, mở nội dung, hỏi thêm hoặc trả lời. Hệ thống ghi thời gian, tác giả, loại người gửi và thứ tự tin.
3. **Khách** có thể đi từ tài khoản hoặc liên kết. Cả hai đường đều kiểm tra quyền khi tải và khi gửi. Nếu đang đăng xuất, khách đăng nhập rồi quay lại đúng phiếu. Không chạy bộ hẹn giờ Admin trên trang khách.
4. **Nhân sự quản trị** có thể đánh dấu hoàn tất. Khách nhắn tiếp được mở lại một phiếu còn hiệu lực. Chỉ **Admin chính** xác nhận xóa. Phó Admin bị chặn cả ở giao diện lẫn API. Sau xóa, hệ thống từ chối đọc và gửi, kể cả từ tab đã mở. Phiếu đã xóa không tự mở lại.

### 5.d. Cập nhật giá, danh mục, thành viên và thông tin liên hệ

```mermaid
sequenceDiagram
    actor Q as Người quản trị
    participant A as API
    participant O as Kho ảnh
    participant D as PostgreSQL
    participant W as Trang khách
    Q->>A: Gửi thay đổi và phiên bản đang sửa
    A->>A: Kiểm tra quyền, dữ liệu và mục tiêu cập nhật
    alt Sai quyền hoặc dữ liệu không hợp lệ
        A-->>Q: Từ chối và báo lý do phù hợp
    else Được phép
        opt Có ảnh mới
            A->>O: Kiểm tra, lưu ảnh mới và nhận khóa tệp
        end
        A->>D: Cập nhật đúng phiên bản và ghi sự kiện
        alt Đã có người sửa trước
            D-->>A: Từ chối ghi đè
            A-->>Q: Yêu cầu tải bản mới để đối chiếu
        else Lưu thành công
            A-->>Q: Trả nội dung và phiên bản mới
            W->>A: Đọc lại khi mở, quay lại trang hoặc làm mới
            A-->>W: Giá, danh mục, hồ sơ hoặc liên hệ mới
        end
    end
```

1. **Admin hoặc Phó Admin** cập nhật sản phẩm và giá từ P0. **Chỉ Admin chính** quản lý danh mục, thành viên, thành tích và liên hệ qua giao diện P1.
2. **API** từ chối nếu sai quyền, ảnh không đạt, phiên bản đã cũ hoặc thao tác tạo quan hệ dữ liệu không hợp lệ. Nếu không lưu được, giữ nội dung đã công bố và dọn ảnh mới chưa được dùng.
3. **Sau khi lưu**, dữ liệu mới có hiệu lực ở lần đọc tiếp theo. Trang khách tải lại khi mở, quay lại hoặc bấm làm mới. Chỉ tab quản trị hiển thị và có mạng mới kiểm tra định kỳ 60 giây/lần. Không cần sửa mã hay triển khai lại.
4. **Nếu khách đang đặt hàng**, hiển thị thay đổi và yêu cầu xác nhận lại theo luồng 5.b. Giá của đơn đã tạo không thay đổi.

## 6. Mô hình dữ liệu và các quy tắc bảo mật, logic bắt buộc

### 6.1. Các nhóm dữ liệu chính

Mô hình đích gồm 16 bảng nghiệp vụ sau hai đợt P0 và P1, ngoài các bảng xác thực do Neon Auth quản lý. Khởi tạo PostgreSQL sạch, chỉ bổ sung cấu trúc cho đợt đang triển khai. Guest là trạng thái chưa xác thực, ba quyền lưu trong dữ liệu là `CUSTOMER`, `SUB_ADMIN` (Phó Admin) và `ADMIN`.

| Nhóm | Bảng dự kiến | Quan hệ và ràng buộc chính |
|---|---|---|
| Tài khoản | `roles`, `users` | Một vai trò gắn nhiều người. Mỗi người có một quyền hiện hành và một ID Neon Auth duy nhất. Không dùng email nhập trong đơn để xác định người sở hữu. |
| Giới thiệu CLB | `members`, `achievements`, `settings` | Một thành viên có nhiều thành tích được sắp thứ tự. Hồ sơ thành viên độc lập tài khoản. Cấu hình dùng khóa duy nhất cho từng thông tin công bố. |
| Danh mục | `categories`, `products`, `product_images` | Một danh mục có nhiều sản phẩm, mỗi sản phẩm có một ảnh chính và có thể mở rộng nhiều ảnh ở P2. Lưu giá nguyên theo đồng, phiên bản, trạng thái và khóa ảnh. |
| Mua sắm cá nhân | `favorites`, `cart_items` | Cặp người dùng và sản phẩm là duy nhất trong từng bảng. Số lượng giỏ phải là số nguyên dương. |
| Đơn hàng | `orders`, `order_items` | Một người có nhiều đơn. Một đơn gồm một hoặc nhiều dòng ghi cố định tên hàng, đơn giá và số lượng. Lưu người nhận, nơi nhận, tổng, trạng thái và thời điểm đặt. Mã công khai duy nhất. |
| Phiếu và trao đổi | `requests`, `messages` | Mỗi phiếu có một chủ, loại `CUSTOM` hoặc `SUPPORT`, mã, khóa theo dõi, trạng thái và thời điểm xóa nếu có. Mỗi tin thuộc đúng một phiếu, có tác giả và vai trò lúc gửi. |
| Thông báo và nhật ký | `notifications`, `audit_logs` | P0 lưu mốc thay đổi và đối tượng nhận để đồng bộ theo quyền. P1 thêm nhật ký người thao tác, hành động, đối tượng và thời điểm, chỉ Admin chính được xem. Loại trừ mật khẩu, mã phiên, khóa theo dõi, toàn văn tin nhắn. |

Các mối quan hệ thiết yếu gồm `users → orders → order_items`, `users → requests → messages`, `categories → products → product_images`, `members → achievements`. Giỏ và yêu thích liên kết người dùng với sản phẩm. Ẩn một sản phẩm hoặc thay danh mục không được xóa dòng hàng lịch sử.

### 6.2. Ba điều kiện phải đạt trước khi nhận dữ liệu thật

#### 1. Cách ly tài khoản trên cùng một trình duyệt

**Đã tái hiện.** Trong demo, sau khi A đăng xuất, B vẫn thấy tên, số điện thoại, giỏ và yêu thích của A. `app.js` dùng các khóa lưu trữ chung.

**Quy tắc P0**

- API lấy ID người dùng từ phiên đã xác minh. Mọi lượt đọc hoặc cập nhật giỏ, yêu thích, địa chỉ, đơn và phiếu đều có điều kiện chủ sở hữu.
- Dữ liệu mua sắm được lưu riêng trên máy chủ. Loại bỏ các khóa dùng chung cũ khi chuyển đổi. Không tự gán giỏ cũ cho tài khoản đăng nhập kế tiếp.
- Khi đăng xuất, hết phiên hoặc đổi tài khoản, hủy yêu cầu đang chờ, bỏ qua phản hồi thuộc phiên cũ, dừng polling và hủy dữ liệu chờ hiển thị, xóa dữ liệu cá nhân và bản nháp khỏi bộ nhớ giao diện. Không tự điền họ tên, điện thoại, địa chỉ từ `localStorage`. Tab khác và trang mở lại bằng nút Quay lại phải xác minh phiên trước khi hiển thị.
- **Cách kiểm tra** — A lưu hàng, đánh dấu yêu thích và nhập số điện thoại. A đăng xuất, B đăng nhập ở cùng trình duyệt. B chỉ thấy dữ liệu B kể cả khi quay lại, tải lại hoặc mở tab cũ. Đăng nhập lại A vẫn truy xuất được giỏ riêng. P1 lặp lại trên thiết bị thứ hai.

#### 2. Đồng nhất giá khách xác nhận, giá đơn và phiếu PDF

**Đã tái hiện.** Khách thấy một món giá 120.000 ₫. Phó Admin đổi thành 160.000 ₫ trong lúc đặt. Phiếu demo dùng đơn giá cũ trên dòng hàng và tổng mới từ máy chủ.

**Quy tắc P0**

- Trình duyệt gửi mã hàng, số lượng, phiên bản và giá đang hiển thị để đối chiếu. Máy chủ tự tra sản phẩm còn bán và tính giá, không nhận tổng do trình duyệt quyết định.
- Kiểm tra giá và ghi đơn trong cùng giao dịch, có khóa dòng hoặc kiểm tra phiên bản ngay khi ghi. Nếu có thay đổi, không tạo đơn. Hiện rõ mức cũ, mức mới và tổng mới. Khách có quyền sửa giỏ, bỏ đặt hoặc xác nhận lại.
- Chốt tên, đơn giá và số lượng của từng dòng khi ghi thành công. Thành tiền bằng đơn giá nhân số lượng. Tổng bằng tổng các dòng cộng các khoản đã được khách xác nhận. Ở bản đầu, phí chưa chốt phải ghi riêng ngoài tổng.
- Dùng mã lần đặt duy nhất trong phạm vi tài khoản. Gửi lại cùng nội dung sau lỗi mạng trả đúng đơn đã lưu. Nếu cùng mã nhưng khác nội dung, yêu cầu xác nhận lại. Trang thành công, quản trị, lịch sử và PDF đều đọc bản đã chốt.
- **Cách kiểm tra** — Lặp lại ca 120.000 ₫ → 160.000 ₫. Trước khi đồng ý phải có **0 đơn mới**. Sau xác nhận một món, dòng hàng, tổng, quản trị và PDF đều là **160.000 ₫**. Gửi lại không tạo đơn thứ hai. Đổi giá tiếp rồi tải lại PDF ở P1 vẫn thấy 160.000 ₫.

#### 3. Kiểm soát chủ sở hữu khi xem và nhắn tin

**Phát hiện khi đọc mã.** Danh sách “Yêu cầu của tôi” lọc theo người dùng nhưng nhánh đọc và nhắn qua liên kết của demo tìm phiếu theo khóa riêng. Cần áp dụng cùng quy tắc cho mọi đường vào.

**Quy tắc P0**

- Liên kết và mã là cách tìm phiếu. Mỗi lần mở chi tiết, tải lịch sử, gửi tin hoặc nhận cập nhật đều phải có phiên còn hiệu lực. Khách chỉ được truy cập phiếu chưa xóa có `user_id` trùng người đang đăng nhập. Nhân sự CLB dùng quyền quản trị đã kiểm tra trên máy chủ.
- Xác định tác giả từ phiên. Kiểm tra lại quyền và trạng thái chưa xóa ngay khi lưu tin. Áp dụng cùng quy tắc cho tệp P2. Nếu sai quyền hoặc phiếu đã xóa, trả thông báo chung, không lộ tiêu đề, chủ phiếu hay tin nhắn.
- **Cách kiểm tra** — Với cả hai loại phiếu, A tạo phiếu và mở đúng liên kết. Guest phải đăng nhập. B có liên kết vẫn không đọc hay gửi được. Phó Admin được trả lời khi còn quyền, luôn bị chặn xóa. Sau thu hồi quyền, Phó Admin cũ không được xử lý phiếu của A. Sau khi Admin chính xác nhận xóa, mọi lượt đọc và gửi tiếp theo bị từ chối, kể cả ở tab đã mở.

### 6.3. Quy tắc vận hành và bảo vệ dữ liệu khác

| Nội dung | Yêu cầu nghiệm thu |
|---|---|
| Xác thực và quyền P0 | Kiểm tra phiên, vai trò hiện hành và quyền trên dữ liệu trong mỗi API, gồm PDF, ảnh, **Làm mới** và polling. Hạn chế tần suất đăng nhập, biểu mẫu và tin nhắn bằng cơ chế dùng chung giữa các lần gọi Functions. Bảo vệ thao tác ghi theo cơ chế phiên đã chọn. |
| Khởi tạo Admin chính P0 | Chạy một lần phía máy chủ khi chưa có Admin. Đọc `INITIAL_ADMIN_EMAIL` ở đúng môi trường. Chỉ gán cho một ID Neon Auth do chủ dự án xác nhận quyền sở hữu, qua email đã xác minh hoặc tài khoản được cấp riêng và đối chiếu độc lập. Nếu thiếu, trùng, chưa đủ bằng chứng hoặc đã có Admin thì dừng mà không đổi quyền. Không tin email do người dùng tự nhập. Không in `setupCode`, không mở API tự nhận Admin. Gỡ biến sau khi xong. |
| Phân quyền P0 và P1 | Trong P0, chỉ Admin chính được xóa mềm phiếu, xem danh sách khách và quản lý quyền Phó Admin. P1 bổ sung giao diện quản lý quyền, danh mục, hồ sơ thành viên, cài đặt liên hệ và xem nhật ký cho Admin chính. Từ chối từ API dù người gọi dùng đường dẫn trực tiếp. |
| Dữ liệu nhập P0 | Kiểm tra ở máy chủ. Áp dụng giới hạn demo gồm 1–99 đơn vị mỗi dòng, tối đa 50 dòng đơn, 1–999 đơn vị cho một yêu cầu làm riêng, điện thoại 9–15 chữ số sau chuẩn hóa. Chỉ nhận liên kết HTTP hoặc HTTPS hợp lệ. |
| Tệp P0 | Kiểm tra quyền, loại tệp thực và dung lượng. Giữ ngưỡng ảnh 2 MB của demo, nhận JPG, PNG, WebP. Nén WebP và tạo ảnh nhỏ có phiên bản. Không làm mất ảnh cũ nếu thay ảnh thất bại. |
| Cập nhật đồng thời P0 | Từ chối ghi đè khi phiên bản cũ. Chống trùng đơn, phiếu, tin và thông báo. Chỉ Admin chính được xóa phiếu sau kiểm tra quyền, phiên bản và xác nhận đúng mã. |
| Polling P0 | Chỉ chạy khi đang ở trang quản trị, vai trò hợp lệ, tab đang mở và hiển thị, thiết bị có mạng. Đọc lần đầu, rồi hỏi thay đổi mỗi **60 giây**. Nút **Làm mới** gọi ngay và đặt lại chu kỳ. Không tạo bộ định giờ thứ hai hay chạy chồng yêu cầu. Trang khách không polling. |
| Mất mạng, ẩn tab và hết phiên P0 | Dừng bộ hẹn giờ khi ẩn tab, rời trang, mất mạng, hết phiên hoặc mất quyền. Khi quay lại hoặc có mạng trở lại, kiểm tra điều kiện rồi đồng bộ ngay một lần, kể cả khi hai sự kiện đến cùng lúc. Chỉ tiến mốc sau khi xử lý thành công. Lỗi mạng giữ mốc cũ và hiện thời điểm cập nhật cuối. Hết quyền phải xóa dữ liệu quản trị cũ. |
| Riêng tư và hạn mức P0 | API chỉ trả phần thay đổi theo mốc và quyền, kể cả bản ghi đã ẩn hoặc xóa. Giữ kiểm soát truy cập từng dòng (RLS khi áp dụng). Không dùng Neon Realtime Beta hoặc SSE. Trên màn hình khóa chỉ báo có cập nhật, không lộ tên, điện thoại, địa chỉ hoặc nội dung phiếu. |
| Sao lưu và bàn giao P0 | Chủ dự án quản lý kho GitHub mới, tài khoản Netlify, Neon và kênh khôi phục. Chỉ định người phụ trách, sao lưu SQL và tệp riêng, kiểm chứng khả năng phục hồi theo mục 6.5 trước khi vận hành. |

Tham khảo nguyên tắc [kiểm tra quyền trên từng yêu cầu](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) và [hạn chế dữ liệu nhạy cảm trong bộ nhớ trình duyệt](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html) của OWASP.

### 6.4. Khởi tạo mới và tách hai mốc phát hành

1. **Tạo cơ sở dữ liệu sạch.** Tạo cấu trúc PostgreSQL mới bằng Drizzle. Không đọc, nhập, chuyển đổi, sao chép hay xóa `data/shop.sqlite`. Không mang tài khoản, phiên, giá chỉnh trên máy, đơn, phiếu, khóa theo dõi hoặc tin nhắn của demo cũ sang hệ thống mới.
2. **Nạp mẫu có kiểm soát.** Dùng danh mục và sản phẩm từ `catalog.js`, thông tin CLB từ `index.html` và ảnh từ `assets/`. Dùng mã ổn định để chạy lại không nhân đôi hoặc ghi đè nội dung Admin đã sửa. Chỉ dùng danh tính thử ở môi trường thử. Kiểm tra bảng nghiệp vụ trống trước khi tạo giao dịch thử đầu tiên.
3. **Nghiệm thu P0 online.** Deploy Preview dùng dữ liệu tách biệt. Sau khi đạt checklist và có duyệt phát hành, gộp `develop` vào `main` ở kho mới. Xác minh HTTPS, đăng nhập demo, lưu đơn, PDF, phiếu, quyền, đồng bộ, khôi phục và hạn mức. Chỉ bắt đầu P1 khi P0 online ổn định và được duyệt.
4. **Trước mở bán.** Admin chính thay thông tin thật qua G02, G08, G09 và kiểm tra G07. Dùng dữ liệu vận hành tách khỏi dữ liệu thử. Không tính đơn mẫu là đơn thật, không sao chép người dùng thử sang dữ liệu thật. Kiểm tra lại quyền, kênh email, giá, ảnh, thông tin nhận hàng và khả năng phục hồi. Chờ chủ dự án duyệt mở bán.

### 6.5. Quy trình sao lưu định kỳ và khôi phục

**Trách nhiệm** — Chủ dự án giao một người vận hành và một người kiểm tra. Lịch dưới đây là mốc thực hiện đề xuất để thiết lập trước vận hành. Kiểm tra chi phí truyền dữ liệu khi xác định nơi lưu và lịch thực tế.

1. **Mỗi ngày và trước thay đổi lớn**, xuất nhất quán các bảng nghiệp vụ bằng [`pg_dump` qua kết nối trực tiếp của Neon](https://neon.com/docs/manage/backup-pg-dump), dùng tài khoản có quyền phù hợp. Ghi môi trường, ngày giờ, phiên bản cấu trúc, số đơn, tổng tiền và số phiếu. Không ghi bí mật vào log.
2. **Cùng kỳ**, lập danh sách khóa ảnh và phiên bản tương ứng bản SQL. Sao chép ảnh mới hoặc đã thay, giữ phiên bản cũ cần cho các mốc còn hiệu lực. Đối chiếu số tệp và mã kiểm tra toàn vẹn. Ghi cấu hình Auth cần phục hồi và quy trình lấy lại quyền quản lý, không xuất mật khẩu hoặc phiên người dùng vào báo cáo.
3. **Bảo quản** bản sao đã mã hóa ngoài môi trường chạy, không đưa lên Git. Hạn chế quyền đọc. Ghi kết quả, dung lượng và thời điểm bản tốt gần nhất. Nếu có lỗi, báo người phụ trách, giữ bản tốt trước đó và chạy bù.
4. **Trước lần lên mạng, trước mở bán và định kỳ hằng tháng**, thử khôi phục sang môi trường rỗng, biệt lập. So số dòng, khóa liên kết, tổng tiền, PDF, ảnh, chủ phiếu và quyền. Thử bằng tài khoản kiểm tra, tránh gửi email hay thông báo cho khách thật. Ghi bằng chứng và thời gian phục hồi.
5. **Khi xảy ra sự cố**, dừng ghi nếu có nguy cơ mất dữ liệu, bảo toàn trạng thái hiện tại, chọn bản tốt và phục hồi riêng. Đối soát giao dịch phát sinh, xác minh phạm vi dữ liệu bị ảnh hưởng. Chỉ chuyển lại môi trường phục vụ sau khi chủ dự án duyệt. Không ghi đè trực tiếp dữ liệu đang chạy khi diễn tập.

## 7. Sáu quyết định đã chốt

| Trạng thái | Nội dung | Quyết định áp dụng |
|---|---|---|
| ✅ Đã chốt 1 | Phạm vi | Hoàn thành và đưa P0 lên mạng ổn định trước. Chờ duyệt rồi mới triển khai P1. P2 là đợt riêng. |
| ✅ Đã chốt 2 | Nền tảng và GitHub | Netlify Free + Neon Free, ưu tiên Singapore. Đầu Phase 1 gỡ `origin` cũ ở máy, tạo `develop` và chờ chủ dự án thêm URL GitHub mới. Không push lên kho cũ. Dùng Deploy Preview để thử, chỉ gộp vào `main` khi chốt phát hành trong ngân sách 300 credits/tháng. |
| ✅ Đã chốt 3 | Cập nhật Admin | P0 bỏ Neon Realtime Beta. Có **Làm mới** và polling 60 giây/lần khi tab quản trị hiển thị và có mạng. Tạm dừng khi ẩn hoặc mất mạng, đồng bộ ngay lúc quay lại. |
| ✅ Đã chốt 4 | Sản phẩm và hồ sơ | Dùng mẫu trong dự án và ảnh `assets/`, nén WebP, cache theo phiên bản trên Neon Object Storage để tiết kiệm 5 GB egress/tháng. Admin chính bổ sung ảnh, thành tích và giá thật qua giao diện trước khi mở bán. |
| ✅ Đã chốt 5 | Tài khoản và quyền | Chỉ Admin chính quản lý danh mục, thành viên CLB, liên hệ, quyền Phó Admin, xem danh sách khách, nhật ký và xóa phiếu. Khởi tạo một lần bằng `INITIAL_ADMIN_EMAIL` ở máy chủ. Đăng ký demo không bị chặn vì chưa có SMTP riêng. Xem mục 2.5 và 6.3. |
| ✅ Đã chốt 6 | Dữ liệu và sao lưu | Tạo PostgreSQL sạch, không di chuyển dữ liệu từ `data/shop.sqlite`. Thiết lập sao lưu định kỳ và diễn tập khôi phục theo mục 6.5. |
