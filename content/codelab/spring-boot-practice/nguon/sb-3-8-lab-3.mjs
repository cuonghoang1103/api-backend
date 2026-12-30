import { lesson, spring } from './_chung.mjs';

export default lesson(import.meta.url, [
spring(
    "Lịch trả ở quầy thiết bị~Equipment desk calendar",
    "Quầy mượn thiết bị muốn tính ngày trả từ đồng hồ của ca và số ngày tối đa trong cấu hình.~The equipment desk needs due dates based on its shift clock and configured maximum.",
    "Bước một kiểm lịch với Clock cố định. Bước hai áp hạn mức được tiêm. Bước ba chạy ba test, ghi lại phản hồi khi mượn quá hạn. Giữ quy tắc từ 1 tới giới hạn.~First check the fixed clock. Then apply the injected limit. Run all three tests and record the over-limit behavior. Keep the range from 1 to the configured maximum.",
    ["Ngày 27 tháng 2 năm 2030 cộng hai ngày qua ngày 28 tới ngày 1 tháng 3. Đồng hồ hệ thống làm phép thử phụ thuộc ngày chạy.~Two days after February 27, 2030 is March 1. The system clock makes the test date-dependent.","LocalDate.now(clock) cố định ngày gốc. Với giới hạn 2, yêu cầu 3 ngày phải ném IllegalArgumentException trước khi tính.~LocalDate.now(clock) fixes the base. With a limit of 2, a three-day request must throw IllegalArgumentException before calculation."],
    "Giữ số 7 trong mã cho phép 3 ngày ở quầy chỉ cho mượn 2.~Hardcoding 7 allows three days at a two-day desk.",
    "Tiêm Supplier<LocalDate> dễ giả lập nhưng mất thông tin múi giờ từ Clock.~A Supplier<LocalDate> is easy to stub but loses Clock's zone information.",
    /^OBS /,
    "lab"),
]);
