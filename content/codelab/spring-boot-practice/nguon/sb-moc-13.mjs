import { lesson, spring } from './_chung.mjs';

export default lesson(import.meta.url, [
  { ...spring(
    "Giới hạn số dòng~Page size contract",
    "Giao diện cần đánh dấu ô size khi người trực nhập quá nhiều dòng. API hiện chỉ trả văn bản Invalid.~The UI needs to highlight size when staff request too many rows. The API only returns Invalid.",
    "Sửa page để trả đối tượng Failure với code RANGE và field size khi size ngoài 1 đến 20. Giữ mã 400. Chạy bốn test.~Fix page to return Failure with code RANGE and field size outside 1 through 20. Keep status 400. Run all four tests.",
    ["size=0 trả 400 với RANGE vì thấp hơn 1.~size=0 returns 400 with RANGE because it falls below 1.","DeskTest kiểm cả hai đầu khoảng và hai giá trị ngoài khoảng.~DeskTest covers both endpoints and two values outside the range."],
    "Dùng >= 20 từ chối cả giá trị hợp lệ.~Using >= 20 rejects an allowed value.",
    "ProblemDetail cho định dạng chuẩn nhưng cần thêm trường mở rộng.~ProblemDetail offers a standard format but needs an extension field.", /^OBS /, "lab"),
    concept: "Hợp đồng lỗi thống nhất giúp giao diện xác định trường cần sửa.~A consistent error contract identifies the field to correct.",
    guide: ["Giao diện cần đánh dấu ô size khi người trực nhập quá nhiều dòng. API hiện chỉ trả văn bản Invalid.~The UI needs to highlight size when staff request too many rows. The API only returns Invalid.","Giá trị 20 có hợp lệ không?~Is 20 allowed?","DeskTest kiểm cả hai đầu khoảng và hai giá trị ngoài khoảng.~DeskTest covers both endpoints and two values outside the range.","Desk đã có kiểu Failure cho thân lỗi.~Desk defines the Failure response type.","size=0 trả 400 với RANGE vì thấp hơn 1.~size=0 returns 400 with RANGE because it falls below 1."] }
]);
