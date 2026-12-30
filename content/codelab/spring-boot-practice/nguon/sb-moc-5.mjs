import { lesson, spring } from './_chung.mjs';

export default lesson(import.meta.url, [
spring(
    "Lượt thứ hai trong ca~Second loan of the shift",
    "Hai biên nhận cùng id xuất hiện tại quầy.~Two receipts share an ID at the desk.",
    "Giữ phiếu trong bộ nhớ để đọc lại. Tạo hai lần và đối chiếu id 1, 2. Kiểm GET /loans/3 trả 404.~Store tickets in memory for retrieval. Create twice and verify IDs 1 and 2. Check GET /loans/3 returns 404.",
    ["size luôn bằng 0 khi thiếu thao tác ghi.~size stays zero without a write.","Ghi ticket theo id trước khi trả. Lần sau size bằng 1 nên id mới là 2.~Store the ticket by ID before returning. The next size is 1, giving ID 2."],
    "Chỉ tăng bộ đếm giải quyết trùng id nhưng GET vẫn 404.~Incrementing a counter fixes duplicate IDs but GET still returns 404.",
    "Sequence cấp id độc lập với số dòng, cần thêm cơ chế lưu trữ.~A sequence decouples IDs from row counts but needs storage support.",
    /^OBS (201|200)/,
    "lab"),
]);
