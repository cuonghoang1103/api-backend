import { lesson, spring } from './_chung.mjs';

export default lesson(import.meta.url, [
  { ...spring(
    "Trang trước của lịch sử~Earlier history page",
    "Quầy hiển thị lịch sử mới nhất trước. Khi hai lần có cùng thời điểm, trang tiếp theo bỏ mất một dòng.~The desk shows newest history first. A record disappears from the next page when timestamps tie.",
    "Sửa previous để lấy tối đa hai mã đứng sau mốc theo time giảm rồi id giảm. Không lấy lại chính mốc. Chạy mvn test cho ba trang.~Fix previous to return up to two IDs after the cursor in descending time then descending ID order. Exclude the cursor itself. Run mvn test for all three pages.",
    ["Mốc 7,3 cho [2, 1] vì mã 2 cùng giờ nhưng nhỏ hơn.~Cursor 7,3 yields [2, 1] because ID 2 shares the time but is smaller.","DeskTest kiểm mốc trùng giờ, trang đầu và trang rỗng.~DeskTest checks a tied timestamp, first page and empty page."],
    "Chỉ so thời gian làm mất mã 2.~Comparing time alone loses ID 2.",
    "Phân trang theo số dòng dễ nhảy trang nhưng dễ lệch khi thêm bản ghi.~Offset paging supports jumps but can shift on inserts.", /^OBS /, "lab"),
    concept: "Bài Maven này mô phỏng truy vấn MongoDB bằng danh sách Java trong bộ nhớ.~This Maven exercise models a MongoDB query using an in-memory Java list.",
    guide: ["Quầy hiển thị lịch sử mới nhất trước. Khi hai lần có cùng thời điểm, trang tiếp theo bỏ mất một dòng.~The desk shows newest history first. A record disappears from the next page when timestamps tie.","Với mốc 7,3 thì 7,2 có được lấy không?~Does 7,2 qualify after 7,3?","DeskTest kiểm mốc trùng giờ, trang đầu và trang rỗng.~DeskTest checks a tied timestamp, first page and empty page.","Desk đã sắp thứ tự và giới hạn hai dòng.~Desk already sorts and limits the results.","Mốc 7,3 cho [2, 1] vì mã 2 cùng giờ nhưng nhỏ hơn.~Cursor 7,3 yields [2, 1] because ID 2 shares the time but is smaller."],
    secondMistake: "Dùng <= cho mã lấy lại dòng mốc.~Using <= for ID repeats the cursor.",
    projectKey: "205" }
]);
