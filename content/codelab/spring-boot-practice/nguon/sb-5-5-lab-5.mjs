import { lesson, spring } from './_chung.mjs';

export default lesson(import.meta.url, [
spring(
    "Phiếu sai tại quầy~Invalid desk ticket",
    "API của bài 4.6 nhận cả phiếu sai. Giữ preview và Location, thêm phản hồi lỗi cho khách sửa form.~The 4.6 API accepts invalid tickets. Preserve preview and Location while giving clients enough detail to correct the form.",
    "Bật validation cho Form. Thử ngày 15, rồi gửi tên rỗng và ngày 0. Đối chiếu hai mã lỗi trong ProblemDetail và xác nhận GET /loans/1 chưa có dữ liệu. Chạy mvn spring-boot:run để thử curl trên phiên mới.~Enable validation for Form. Try 15 days, then a blank device with zero days. Check both ProblemDetail codes and verify GET /loans/1 remains absent. Run mvn spring-boot:run for curl on a fresh instance.",
    ["Bản đầu trả 201 vì chỉ khai báo constraint trên record. Advice chưa nhận ngoại lệ.~The starter returns 201 because the record constraints alone do not trigger validation. Advice receives no exception.","@Valid kích hoạt kiểm trước khi vào issue. Dữ liệu sai không tăng id, lỗi Min và NotBlank cùng xuất hiện.~@Valid triggers validation before issue. Invalid data consumes no ID and both Min and NotBlank appear."],
    "Chỉ kiểm days trong issue sẽ bỏ qua tên và khó gom đủ lỗi.~Checking days inside issue misses the name and makes error aggregation harder.",
    "Tách luật nghiệp vụ vào service hỗ trợ nhiều điểm vào nhưng cần thống nhất kiểu lỗi.~A service policy supports multiple entry points but requires a shared error contract.",
    /^OBS (400|201)/,
    "lab"),
]);
