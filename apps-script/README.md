# Cài phần nhận đơn hoa Tết

Làm một lần, trên máy tính, bằng tài khoản **elanorchids@gmail.com**.

1. Mở https://script.google.com và kiểm tra ảnh đại diện góc phải đúng là elanorchids@gmail.com. Bấm **Dự án mới**.
2. Xóa hết chữ có sẵn, dán toàn bộ nội dung file `dat-hoa-tet.gs`, rồi bấm biểu tượng **Lưu**.
3. Ở ô chọn hàm phía trên, chọn **chayThu**, bấm **Chạy**.
4. Google hỏi quyền: bấm **Xem xét quyền**, chọn elanorchids@gmail.com. Nếu hiện "Google chưa xác minh ứng dụng này" thì bấm **Nâng cao** → **Đi tới dự án**, rồi **Cho phép**. Cảnh báo này hiện vì script do chính bạn tạo, chưa qua Google duyệt.
5. Kiểm tra: Drive có thư mục **Đơn hoa Tết 2027** gồm một Sheet và một PDF; hộp thư hathanhorchids@gmail.com có thông báo "Có khách đặt hoa lan Tết: ĐƠN THỬ", hộp thư elanorchids@gmail.com có bản gửi cho khách.
6. Bấm **Triển khai** → **Tùy chọn triển khai mới** → bánh răng → **Ứng dụng web**. Chọn:
   - Thực thi dưới tên: **Tôi**
   - Ai có quyền truy cập: **Bất kỳ ai** (không phải "Bất kỳ ai có Tài khoản Google")
7. Bấm **Triển khai**, chép **URL ứng dụng web** (kết thúc bằng `/exec`).
8. Dán URL đó vào `ORDER_URL` trong `src/components/sites/thtfarm/OrderPage.tsx`.

"Bất kỳ ai" chỉ cho phép gửi đơn tới script. Người ngoài không xem được Drive, Sheet hay email.

Khi sửa script sau này: dán lại toàn bộ `dat-hoa-tet.gs`, bấm **Lưu**, rồi **Triển khai** → **Quản lý các bản triển khai** → bút chì → Phiên bản: **Phiên bản mới**. Làm vậy thì URL giữ nguyên.

Không đổi tên hay đổi chỗ các cột trong Sheet; thêm cột riêng ở bên phải thì được.
