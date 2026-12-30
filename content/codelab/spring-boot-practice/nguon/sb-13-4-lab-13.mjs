import { lesson, spring } from './_chung.mjs';

export default lesson(import.meta.url, [
  { ...spring(
    "Tên thiết bị đọc lại~Repeated label lookup",
    "Quầy đọc tên Mic hai lần trong một lượt. Nhân viên muốn lần thứ hai dùng bộ đệm của Spring.~The desk reads Mic twice in one visit. Staff want Spring to reuse the first result.",
    "Thêm cấu hình lưu kết quả cho label vào cache gear. Giữ khóa mặc định theo id. Chạy mvn test.~Cache label results in gear. Keep the default key based on id. Run mvn test.",
    ["Đọc M hai lần cho reads=1 vì lần sau dùng lại Mic.~Reading M twice gives reads=1 because Mic is reused.","DeskTest gọi bean qua Spring và kiểm readCount.~DeskTest calls the Spring bean and checks readCount."],
    "Khóa cố định khiến L nhận tên Mic.~A constant key gives L the label Mic.",
    "Redis chia sẻ dữ liệu giữa máy nhưng cần thêm dịch vụ.~Redis shares data across hosts but requires another service.", /^OBS /, "lab"),
    concept: "@Cacheable lưu kết quả theo khóa và cho phép bỏ qua lần chạy hàm kế tiếp.~@Cacheable stores a result by key and can skip the next method execution.",
    guide: ["Quầy đọc tên Mic hai lần trong một lượt. Nhân viên muốn lần thứ hai dùng bộ đệm của Spring.~The desk reads Mic twice in one visit. Staff want Spring to reuse the first result.","Đọc M rồi L cần mấy lần tải?~How many loads do M and L need?","DeskTest gọi bean qua Spring và kiểm readCount.~DeskTest calls the Spring bean and checks readCount.","Desk đã bật cache trong bộ nhớ bằng ConcurrentMapCacheManager.~Desk enables an in-memory cache using ConcurrentMapCacheManager.","Đọc M hai lần cho reads=1 vì lần sau dùng lại Mic.~Reading M twice gives reads=1 because Mic is reused."] }
]);
