import { lesson, spring } from './_chung.mjs';

export default lesson(import.meta.url, [
spring(
    "Quy định từng cơ sở~Branch policies",
    "Mỗi cơ sở đặt thời hạn khác nhau. Quầy mẫu cần nhận quy định khi khởi động.~Each branch sets its own loan duration. The sample desk needs policy at startup.",
    "Dùng Limits từ cấu hình để tạo Counter. Chặn desk.days=0 khi bind. Thử hai cơ sở 2 và 9 ngày rồi ghi lại kết quả.~Wire Counter with bound Limits. Reject desk.days=0 during binding. Try branches with 2 and 9 days and record the outcome.",
    ["policy cho thấy limit=7 dù tệp đặt 2. Lần theo đối số truyền vào constructor Counter.~policy reports limit=7 despite a value of 2. Follow the argument passed into Counter.","Truyền limits đã bind và đặt @Min(1) trên record. Với 9, yêu cầu 8 ngày hợp lệ.~Pass the bound limits and apply @Min(1) to the record. Eight days is valid with a limit of 9."],
    "Chỉ sửa factory vẫn để cấu hình 0 khởi động được.~Fixing only the factory still permits startup with zero.",
    "Dùng @Value gọn cho một trường nhưng khó nhóm các ràng buộc liên quan.~@Value is concise for one field but makes related constraints harder to group.",
    /^OBS /,
    "lab"),
]);
