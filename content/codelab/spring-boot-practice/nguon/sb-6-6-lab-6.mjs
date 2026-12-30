import { lesson, spring } from './_chung.mjs';

export default lesson(import.meta.url, [
spring(
    "Một lượt cho một thiết bị~One loan per device",
    "Quầy chuyển từ bản đồ trong RAM sang repository. Form và lỗi days từ 5.5 vẫn dùng được. Bài này tập trung vào POST và GET phiếu, tạm bỏ preview.~The desk moves from an in-memory map to repositories. It retains Form and the days error from 5.5. This stage covers creating and reading tickets and leaves out preview.",
    "Lần theo issued, sửa trạng thái thiết bị trong giao dịch, xác nhận GET /loans/1 trả days=2, rồi kiểm duplicate trả 409 và invalid trả 400. Đối chiếu số dòng loan và SQL UPDATE trong log.~Trace issued, change device state within the transaction, confirm GET /loans/1 returns days=2, then test duplicate for 409 and invalid for 400. Compare loan counts and the SQL UPDATE.",
    ["Ca đầu tạo phiếu nhưng available vẫn true, khiến lượt thứ hai cũng được cấp.~The first call creates a ticket but leaves available true, so the second also succeeds.","Gán false trên entity đang quản lý. Hibernate flush lúc commit. Lần đọc tiếp thấy false và handler trả 409.~Set false on the managed entity. Hibernate flushes at commit. The next read sees false and the handler returns 409."],
    "Chỉ kiểm 201 sẽ bỏ sót việc thiếu UPDATE.~Checking only 201 misses the absent UPDATE.",
    "Ràng buộc unique riêng phần chặn tranh chấp đồng thời trên PostgreSQL nhưng cần dịch lỗi ràng buộc sang HTTP.~A PostgreSQL partial unique index protects concurrent writers but requires translating constraint errors.",
    /^OBS |^Hibernate: update/,
    "lab"),
]);
