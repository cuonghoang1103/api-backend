import { lesson, spring } from './_chung.mjs';

export default lesson(import.meta.url, [
  { ...spring(
    "Số phiếu trên màn hình~Dashboard total",
    "Màn hình U1 hiện cả phiếu của U2. Nhóm cần sửa câu đếm trước ca sáng.~U1 sees U2’s loans in the total. The team needs a fix before opening.",
    "Sửa count để chỉ đếm phiếu của owner. Dùng dấu ? và truyền owner riêng. Chạy ba test.~Fix count to count only the owner’s loans. Bind owner with ?. Run all three tests.",
    ["U1 nhận 2 vì chỉ hai dòng khớp.~U1 sees 2 because two rows match.","DeskTest tạo hai phiếu U1 và một phiếu U2.~DeskTest inserts two U1 rows and one U2 row."],
    "Đếm cả bảng cho U3 số 3.~Counting all rows gives U3 three.",
    "Tham số có tên rõ hơn nhưng đổi API gọi.~Named parameters improve readability but change the API.", /^OBS /, "lab"),
    concept: "JdbcTemplate chuyển giá trị riêng cho trình điều khiển SQL.~JdbcTemplate passes values separately to the SQL driver.",
    guide: ["Màn hình U1 hiện cả phiếu của U2. Nhóm cần sửa câu đếm trước ca sáng.~U1 sees U2’s loans in the total. The team needs a fix before opening.","U3 chưa mượn gì sẽ thấy bao nhiêu?~What should U3 see with no loans?","DeskTest tạo hai phiếu U1 và một phiếu U2.~DeskTest inserts two U1 rows and one U2 row.","Desk cần thêm điều kiện WHERE vào câu đếm.~Desk needs a WHERE predicate in the count.","U1 nhận 2 vì chỉ hai dòng khớp.~U1 sees 2 because two rows match."] }
]);
