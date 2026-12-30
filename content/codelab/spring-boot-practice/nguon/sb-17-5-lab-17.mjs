import { lesson, spring } from './_chung.mjs';

export default lesson(import.meta.url, [
  { ...spring(
    "Một gói cho hai môi trường~One package, two environments",
    "Quầy thử dùng kho stock-test, quầy thật dùng stock. Đồng nghiệp ghi cứng localhost trong mã nên cả hai đều tìm nhầm máy.~Staging uses stock-test and production uses stock. A hardcoded localhost sends both desks to the wrong host.",
    "Sửa address để đọc desk.catalogue và báo IllegalStateException nếu thiếu. Chạy mvn test. Bài kiểm dùng MockEnvironment, không dựng container.~Fix address to read desk.catalogue and throw IllegalStateException when missing. Run mvn test. The lab uses MockEnvironment without containers.",
    ["Môi trường thử trả stock-test vì đã cấp thuộc tính đó.~Staging returns stock-test from its supplied property.","DeskTest cấp hai tên và thử cả trường hợp không cấp.~DeskTest supplies two names and tests the missing case."],
    "Ghi cứng stock làm hỏng môi trường thử.~Hardcoding stock breaks staging.",
    "ConfigurationProperties gom nhiều trường nhưng cần thêm lớp.~ConfigurationProperties groups fields but requires a class.", /^OBS /, "lab"),
    concept: "Environment của Spring cho phép đọc thuộc tính do môi trường cung cấp.~Spring Environment reads properties supplied by the deployment.",
    guide: ["Quầy thử dùng kho stock-test, quầy thật dùng stock. Đồng nghiệp ghi cứng localhost trong mã nên cả hai đều tìm nhầm máy.~Staging uses stock-test and production uses stock. A hardcoded localhost sends both desks to the wrong host.","Thiếu cấu hình có được tự chọn máy không?~May the app choose a host when configuration is absent?","DeskTest cấp hai tên và thử cả trường hợp không cấp.~DeskTest supplies two names and tests the missing case.","Desk nhận Environment từ bên gọi.~Desk receives Environment from its caller.","Môi trường thử trả stock-test vì đã cấp thuộc tính đó.~Staging returns stock-test from its supplied property."],
    secondMistake: "Đặt mặc định localhost che lỗi thiếu cấu hình.~Defaulting to localhost hides missing configuration.",
    projectKey: "175" }
]);
