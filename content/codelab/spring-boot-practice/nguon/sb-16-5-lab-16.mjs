import { lesson, spring } from './_chung.mjs';

export default lesson(import.meta.url, [
  { ...spring(
    "Kết nối bị giữ lại~Borrowed connection left open",
    "Quầy thử có đúng một kết nối HikariCP. Lần đếm đầu thành công, nhưng lần thứ hai hết thời gian chờ dù không có khách khác.~The test desk has one HikariCP connection. The first count succeeds but the second times out with no other callers.",
    "Đọc stack trace của twice rồi sửa count để trả kết nối sau mỗi lần dùng. Giữ nguyên pool một kết nối. Chạy mvn test, kiểm kết quả đếm khi có hai phiếu và khi bảng rỗng.~Read the stack trace from twice and fix count to return the connection after every use. Keep the single-connection pool. Run mvn test and check counts for two loans and an empty table.",
    ["first=2 và second=2 vì lần sau mượn lại được kết nối.~first=2 and second=2 because the second call can borrow the connection again.","DeskTest tạo bảng H2, chạy hai lần liên tiếp và kiểm số kết nối đang mượn.~DeskTest creates the H2 table, calls twice and checks active connections."],
    "Tăng pool chỉ dời lỗi sang lần gọi sau vì mỗi lượt vẫn giữ lại một kết nối.~Increasing pool size only postpones failure.",
    "JdbcTemplate tự quản lý vòng đời kết nối nhưng cần đổi API.~JdbcTemplate manages connection lifetimes but changes the API.", /^OBS /, "lab"),
    concept: "Try-with-resources tự đóng tài nguyên khai báo trong ngoặc khi rời khối, kể cả khi có ngoại lệ.~Try-with-resources closes declared resources on exit, even on exceptions.",
    guide: ["Quầy thử có đúng một kết nối HikariCP. Lần đếm đầu thành công, nhưng lần thứ hai hết thời gian chờ dù không có khách khác.~The test desk has one HikariCP connection. The first count succeeds but the second times out with no other callers.","Lần đầu đã trả số 2 thì tài nguyên nào vẫn còn mở?~After returning 2, which resource remains open?","DeskTest tạo bảng H2, chạy hai lần liên tiếp và kiểm số kết nối đang mượn.~DeskTest creates the H2 table, calls twice and checks active connections.","Desk khai báo connection ngoài danh sách tài nguyên tự đóng.~Desk declares connection outside the automatic resource list.","first=2 và second=2 vì lần sau mượn lại được kết nối.~first=2 and second=2 because the second call can borrow the connection again."] }
]);
