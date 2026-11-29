# TOOL ROBOT BETVIP · Premium Web Suite V4 Smooth

Bản nâng cấp giao diện V4 tông trắng–xanh sang trọng, menu trượt ba gạch, tab riêng, hiệu ứng cuộn hiện dần, đăng ký/đăng nhập, tài khoản, kích hoạt key, cửa hàng key, ví giao dịch và bảng quản trị. Phần lõi robot TXHU/MD5, iframe BETVIP, logic lấy dữ liệu, bảng kết quả và nhạc nền gốc được giữ lại trong `index.html`.

## Chạy local

1. Cần Node.js 18 trở lên.
2. Giải nén ZIP, mở terminal tại thư mục dự án.
3. Chạy `npm install` rồi `npm start`.
4. Mở `http://localhost:3000`.

## Cấu hình bắt buộc trước khi bán key / nhận nạp tiền

Sao chép `.env.example` thành `.env` khi chạy local, hoặc nhập các biến tương ứng trong phần Environment của hosting:

- `ADMIN_USERNAME`, `ADMIN_PASSWORD`: tạo tài khoản admin web ở lần khởi động đầu tiên. Mật khẩu admin được chuyển thành hash scrypt trong database.
- `TELEGRAM_BOT_TOKEN`, `TELEGRAM_ADMIN_ID`: bật bot quản trị. Chỉ Telegram user ID đã cấu hình mới được dùng lệnh quản trị.
- `BANK_NAME`, `BANK_ACCOUNT`, `BANK_OWNER`: thông tin chuyển khoản hiển thị cho người dùng.
- `DATA_DIR`: thư mục lưu database JSON. Mặc định là `./data`.

**Bảo mật bot:** token bot từng được dán trong cuộc trò chuyện nên cần thu hồi token cũ qua BotFather và tạo token mới. Chỉ đặt token mới ở biến môi trường; không ghi token vào HTML, JavaScript, GitHub hoặc ZIP.

## Quản trị Telegram

Nhắn `/start` hoặc `/help` cho bot từ tài khoản admin đã cấu hình.

- `/status`, `/ping`: số người dùng online gần đây, số key còn, số yêu cầu nạp chờ và thời gian phản hồi.
- `/users`, `/user USER`: danh sách / thông tin tài khoản. Mật khẩu không thể xem vì hệ thống chỉ lưu hash một chiều.
- `/lock USER`, `/unlock USER`: khóa / mở khóa tài khoản.
- `/credit USER 50000`, `/debit USER 50000`: cộng / trừ số dư.
- `/addkey 1d KEY`, `/addkey 3d KEY`, `/addkey 7d KEY`, `/addkey 1m KEY`, `/addkey life KEY`: thêm key vào kho theo từng gói.
- `/deposits`, `/approve MÃ_NẠP`, `/reject MÃ_NẠP`: xem và duyệt yêu cầu nạp ngân hàng.
- `/maintenance on`, `/maintenance off` hoặc `/baotri on|off`: bật / tắt bảo trì.
- `/dongweb`, `/moweb`: khóa / mở chức năng website.
- `/announce Nội dung` hoặc `/thongbao Nội dung`: cập nhật thông báo dạng cửa sổ nổi có nút đóng.
- `/menu`: mở danh sách lệnh quản trị tiếng Việt. Các lệnh `/thongke`, `/danhsach`, `/taikhoan`, `/khoa`, `/mokho`, `/congtien`, `/trutien`, `/themkey`, `/yeucau`, `/duyet`, `/tuchoi`, `/kiemtra` có mô tả tiếng Việt trong menu Telegram.
- Gửi file `.mp3` trực tiếp cho bot để thay nhạc nền `nhac.mp3` (tối đa 20 MB).

Giá bán trong giao diện: 1 ngày 15.000₫ · 3 ngày 35.000₫ · 7 ngày 60.000₫ · 1 tháng 230.000₫ · vĩnh viễn 350.000₫. Key chỉ bán được khi admin đã nạp key hợp lệ vào kho; key cần được máy chủ bản quyền hiện tại chấp nhận khi kích hoạt.

## Nạp tiền và thanh toán

- Nạp ngân hàng tối thiểu 5.000₫. Website tạo mã tham chiếu ngẫu nhiên; người dùng chuyển đúng số tiền và nội dung, sau đó admin đối soát và duyệt qua Telegram hoặc bảng Quản Trị.
- Đặt ảnh QR tên `nganhang.png` cạnh `server.js` và `index.html`.
- Tự động xác nhận tiền vào ngân hàng **chưa được bật** vì ZIP gốc không có API ngân hàng / cổng thanh toán / webhook. Hiện tại yêu cầu ở trạng thái “Đang xử lý” cho đến khi admin duyệt. Muốn tự động đối soát cần tích hợp nhà cung cấp có API chính thức.
- Nạp thẻ: người dùng chọn nhà mạng, mệnh giá, nhập serial và mã thẻ tại hai ô riêng. Yêu cầu được gửi về Telegram để admin kiểm tra tại cổng nhà cung cấp rồi duyệt/từ chối. Serial/PIN được gửi vào chat riêng của Telegram admin để đối soát và không được ghi vào JSON database. Dữ liệu này có thể quy đổi thành giá trị; Telegram Bot chat không mã hóa đầu-cuối, vì vậy chỉ dùng với admin đáng tin cậy và xóa tin nhắn sau xử lý.

## Lưu trữ dữ liệu và triển khai

Dữ liệu tài khoản, session, key kho, số dư, lịch sử giao dịch được lưu trong `DATA_DIR/betvip-store.json`. Trên hosting cần gắn persistent disk hoặc dùng database ngoài và đặt `DATA_DIR` vào đường dẫn bền vững. Gói Render Free thường dùng filesystem tạm; dữ liệu có thể mất khi instance bị thay thế/redeploy nếu không có lưu trữ bền vững. Không nên vận hành cửa hàng thật trên filesystem tạm.

## Giới hạn bảo mật cần hiểu rõ

- Mật khẩu người dùng chỉ lưu hash scrypt; admin không thể xem mật khẩu gốc. Đây là chủ đích bảo mật, không có màn hình xem mật khẩu.
- Mã HTML/JavaScript chạy trong trình duyệt luôn có thể được người dùng tải/xem. Không có cách mã hóa frontend để vừa chạy trên thiết bị người dùng vừa bảo đảm không thể trích xuất. Bí mật phải nằm ở backend / biến môi trường; ứng dụng không nhúng token bot vào client.
- Session dùng cookie HttpOnly, SameSite=Lax và Secure khi chạy HTTPS. Hãy luôn triển khai qua HTTPS.
- Số online là ước lượng dựa trên hoạt động API trong 120 giây gần nhất; ping là thời gian phản hồi của endpoint ứng dụng, không phải phép đo mạng tổng quát.
- Autoplay nhạc có thể bị trình duyệt chặn cho đến khi người dùng chạm vào trang.

## Lưu ý kiểm thử

Cú pháp JavaScript frontend và Node.js đã được kiểm tra tĩnh. Môi trường tạo ZIP không có sẵn gói `express` và không tải được dependency từ npm trong phiên kiểm tra, vì vậy chưa thể xác nhận chạy end-to-end với API bản quyền bên ngoài, Telegram thật, ngân hàng hoặc hosting thật. Cần chạy `npm install` và cấu hình các biến môi trường trước khi đưa vào sử dụng.


## Cấu hình bằng file `config.js` (cách đơn giản)

Trong cùng thư mục với `server.js` đã có file `config.js`. Mở file bằng trình soạn thảo văn bản và điền:

- `TELEGRAM_BOT_TOKEN`: token bot mới lấy từ `@BotFather`.
- `TELEGRAM_ADMIN_ID`: ID số của tài khoản Telegram quản trị.
- `ADMIN_USERNAME` và `ADMIN_PASSWORD`: tùy chọn để tạo tài khoản admin web ở lần chạy đầu tiên; mật khẩu tối thiểu 12 ký tự. Để trống cả hai nếu không muốn tự tạo tài khoản admin.
- `BANK_NAME`, `BANK_ACCOUNT`, `BANK_OWNER`: tùy chọn, dùng để hiển thị thông tin nhận chuyển khoản.

Lưu file rồi khởi động lại máy chủ. Không cần thêm dấu ngoặc kép bên ngoài giá trị; chỉ thay nội dung giữa hai dấu nháy đơn có sẵn. Không dán token vào `index.html`.

**Trên Render:** nếu bạn triển khai từ GitHub, `config.js` phải có trong repository để máy chủ đọc được file. Hãy dùng repository **Private** và chỉ cấp quyền cho người đáng tin cậy, vì người có quyền đọc repository cũng có thể đọc token. An toàn hơn là để token và ID trong Render → service → **Environment** dưới đúng tên `TELEGRAM_BOT_TOKEN` và `TELEGRAM_ADMIN_ID`; các biến trên Render được ưu tiên hơn nội dung `config.js`. Sau khi thay đổi, lưu và redeploy/restart service. Không gửi token cho người khác hoặc đưa vào repository công khai.

Nếu token cũ từng được chia sẻ công khai, hãy thu hồi token cũ bằng `@BotFather` và chỉ dùng token mới.


## Giao diện V3

- Menu ba gạch dạng trượt, tab riêng; thanh thao tác nhanh dưới màn hình điện thoại.
- Thẻ nội dung xuất hiện theo vùng cuộn với hiệu ứng nhẹ và tôn trọng cài đặt giảm chuyển động.
- Mua key yêu cầu xác nhận lần hai trước khi trừ số dư.
- QR và thông tin ngân hàng chỉ hiển thị sau khi tạo yêu cầu nạp.
- Thông báo quản trị hiển thị dạng cửa sổ nổi có nút đóng.
- Bot Telegram có menu mô tả lệnh bằng tiếng Việt và bí danh lệnh tiếng Việt.

## Hành vi thanh toán ở V3

Thông tin QR/ngân hàng chỉ xuất hiện sau khi người dùng tạo yêu cầu nạp. Nạp thẻ nhận nhà mạng, mệnh giá và mã giao dịch đối soát từ cổng nạp; admin phải kiểm tra trên hệ thống nhà cung cấp trước khi duyệt. Serial và mã thẻ được nhận ở hai ô riêng, gửi vào Telegram Admin để đối soát và không lưu trong JSON database. Telegram Bot chat không phải kênh mã hóa đầu-cuối; xóa tin nhắn chứa mã sau khi xử lý. Mua key luôn có bước xác nhận lần hai trước khi trừ tiền.


## Bản V4 - tối ưu độ mượt và thời hạn key

- Menu drawer không khóa cuộn trang phía sau; lớp phủ chỉ làm mờ, không chặn sự kiện cảm ứng.
- Giảm blur, shadow và thời lượng hiệu ứng; ưu tiên opacity/transform. Canvas particle của màn xác thực cũ (đang bị ẩn) không còn chạy nền.
- Khóa/bảo trì là toàn cục, gồm cả admin web. Trình duyệt chỉ hiển thị trang thông báo; admin mở lại bằng lệnh Telegram `/moweb`.
- Kiểm tra lại key mỗi 30 giây khi tool đang mở và khi người dùng quay lại tab. Key hết hạn/thu hồi sẽ tự thoát tool và yêu cầu nhập key lại. Lỗi kết nối upstream tạm thời không tự kết luận key hết hạn.
- Hỗ trợ các trường hạn phổ biến như `exp`, `expires_at`, `valid_until`, `end_date` và biến thể camelCase.
- Autoplay nhạc tùy chính sách trình duyệt; website thử tự phát, nhưng trình duyệt có thể yêu cầu người dùng chạm lần đầu.
- Chưa thể xác nhận giao dịch/xác thực end-to-end nếu chưa deploy Render với API, Telegram và thông tin ngân hàng thật.


### Cập nhật tinh chỉnh V4 (gói Smooth)
- QR ngân hàng trong cửa sổ tạo yêu cầu được hiển thị theo toàn bộ tỷ lệ ảnh gốc; nếu ảnh dọc dài, cuộn bên trong cửa sổ để xem hết, không cắt ảnh.
- Menu trượt vẫn cuộn độc lập, đồng thời vùng trang bên ngoài menu không bị khóa cuộn; lớp phủ chỉ có tác dụng làm tối nền và không chặn cảm ứng.
- Trình duyệt có thể từ chối tự phát nhạc có âm thanh; nút điều khiển duy nhất nằm trên thanh đầu trang, người dùng có thể chạm để bật/tắt.
- Gói mua qua cửa hàng sẽ có hạn cục bộ tính từ lần kích hoạt đầu tiên: 1 ngày, 3 ngày, 7 ngày hoặc 1 tháng; gói vĩnh viễn không bị giới hạn bởi bộ đếm cục bộ. Nếu máy chủ bản quyền trả hạn cụ thể sớm hơn, hệ thống dùng hạn sớm hơn.


## DVK V5 update
- Added `anhvip.png` (brand artwork) and `shin-avatar.png` (drawer profile image). Keep both beside `server.js` and `index.html`.
- Login session remains in an HttpOnly, Secure-on-HTTPS cookie for 30 days; passwords are not stored in browser storage.
- Wallet approvals/credits and admin announcements are pushed to logged-in browsers through Server-Sent Events (`/api/events`), with a short polling fallback.
- The activation page no longer displays device/HWID details. Device identification remains internal to the existing license check.
