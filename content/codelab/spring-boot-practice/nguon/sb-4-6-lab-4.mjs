import { lesson, spring } from './_chung.mjs';

export default lesson(import.meta.url, [
spring(
    "Đường dẫn trên biên nhận~Receipt address",
    "Counter của bài 3.8 đã nối vào GET /loans/preview?days=2. Kiểm preview dùng cùng đồng hồ cố định. Nhóm giao diện muốn nhận URL để đọc phiếu mới.~Counter from 3.8 now powers GET /loans/preview?days=2. The preview test uses the same fixed clock. The UI needs a URL for each new ticket.",
    "Chạy preview trước, giữ nguyên ngày trả. Kiểm POST /loans, sửa mã 201 và Location tương đối, rồi sửa GET thiếu id thành 404. Khởi động với mvn spring-boot:run và thử hai lệnh dưới đây trên phiên mới.~Run preview first and preserve the due date. Check POST /loans, restore 201 and relative Location, then fix missing GET to return 404. Start with mvn spring-boot:run and try the commands below on a fresh instance.",
    ["POST trả phiếu nhưng Location=null. Client không biết URL vừa tạo.~POST returns a ticket but Location is null. The client lacks the new resource URL.","created gắn /loans/1. ResponseEntity.of chuyển Optional rỗng thành 404.~created attaches /loans/1. ResponseEntity.of maps an empty Optional to 404."],
    "ok(null) trả 200 rỗng cho /loans/3.~ok(null) returns an empty 200 for /loans/3.",
    "Địa chỉ tuyệt đối hữu ích cho client ngoài hệ thống nhưng phải cấu hình proxy đúng.~An absolute URL helps external clients but requires correct proxy configuration.",
    /^OBS (201|404|Location)/,
    "lab"),
]);
