import { lesson, spring } from './_chung.mjs';

export default lesson(import.meta.url, [
  { ...spring(
    "Một lần đổi phiên~One refresh per token",
    "Quầy nhận hai yêu cầu đổi cùng cookie R1. Cả hai đều được chấp nhận dù lượt đầu đã cấp mã mới. Nhân viên muốn trình duyệt giữ mã mới ngoài tầm đọc của JavaScript.~Two desk requests refresh the same R1 cookie. Both succeed despite the first issuing a new token. Staff want the browser to keep the new value out of JavaScript’s reach.",
    "Sửa Desk để dùng R1 một lần, cấp mã mới cho U1 và trả 401 khi dùng lại. Đặt HttpOnly, Secure, SameSite=Lax và Path=/api/auth. Chạy mvn test và đối chiếu 3 test.~Fix Desk to consume R1 once, issue a new value for U1 and return 401 on reuse. Set HttpOnly, Secure, SameSite=Lax and Path=/api/auth. Run mvn test and check all three tests.",
    ["R1 lần đầu nhận 200, lần sau nhận 401 vì mã cũ đã bị xóa.~R1 gets 200 once and then 401 because the old entry is gone.","DeskTest kiểm thuộc tính cookie, dùng lại mã cũ và thử mã mới.~DeskTest checks cookie attributes, replay and use of the new value."],
    "Chỉ đọc bằng get khiến R1 còn dùng được lần hai.~Using get leaves R1 valid for another request.",
    "Cập nhật có điều kiện trong kho chung hỗ trợ nhiều máy nhưng cần giao dịch và xử lý tranh chấp.~A conditional write in shared storage supports multiple servers but needs transactional conflict handling.", /^OBS /, "lab"),
    concept: "Cookie HttpOnly ngăn JavaScript đọc giá trị, còn SameSite giới hạn việc gửi cookie giữa các site.~HttpOnly prevents JavaScript from reading a cookie. SameSite restricts cross-site delivery.",
    guide: ["Quầy nhận hai yêu cầu đổi cùng cookie R1. Cả hai đều được chấp nhận dù lượt đầu đã cấp mã mới. Nhân viên muốn trình duyệt giữ mã mới ngoài tầm đọc của JavaScript.~Two desk requests refresh the same R1 cookie. Both succeed despite the first issuing a new token. Staff want the browser to keep the new value out of JavaScript’s reach.","Lần thứ hai dùng R1 còn tìm được chủ phiên không?~Can a second use of R1 still find the owner?","DeskTest kiểm thuộc tính cookie, dùng lại mã cũ và thử mã mới.~DeskTest checks cookie attributes, replay and use of the new value.","Trong Desk, tìm thao tác lấy chủ phiên và đoạn tạo ResponseCookie.~In Desk, locate the owner lookup and ResponseCookie builder.","R1 lần đầu nhận 200, lần sau nhận 401 vì mã cũ đã bị xóa.~R1 gets 200 once and then 401 because the old entry is gone."],
    secondMistake: "Đặt Secure mà thiếu HttpOnly vẫn cho phép JavaScript đọc cookie.~Secure alone still lets JavaScript read the cookie.",
    projectKey: "215" },
  { ...spring(
    "Nguồn của màn hình quầy~Origin of the desk page",
    "Màn hình ở https://desk.test cần đọc danh sách phiếu kèm cookie. Máy chủ trả dữ liệu nhưng trình duyệt không cho React đọc. Một trang khác phải tiếp tục bị từ chối.~The page at https://desk.test needs to read loans with cookies. The server returns data but the browser blocks React from reading it. Other sites must remain blocked.",
    "Sửa cấu hình Desk để cho phép thông tin xác thực chỉ từ https://desk.test. Chạy mvn test và kiểm GET hợp lệ, OPTIONS và GET từ https://other.test.~Adjust Desk to allow credentials only from https://desk.test. Run mvn test and check the permitted GET, OPTIONS and a GET from https://other.test.",
    ["GET hợp lệ trả 200 và Mic, còn nguồn khác nhận 403 vì không được phép.~The permitted GET returns 200 and Mic. Another origin gets 403 because it is disallowed.","DeskTest dùng cấu hình MVC để kiểm cả yêu cầu trước và yêu cầu chính.~DeskTest uses MVC configuration to check both preflight and actual requests."],
    "Chỉ đặt origin khiến phản hồi thiếu quyền gửi thông tin xác thực.~Setting only the origin omits permission for credentials.",
    "Cấu hình chung cho nhóm tuyến giúp tránh lặp nhưng phạm vi cần được giới hạn rõ.~Shared route configuration reduces duplication but needs a narrow scope.", /^OBS /, "lab"),
    concept: "CORS quy định origin nào được phép đọc phản hồi qua trình duyệt.~CORS defines which origins may read a response in a browser.",
    guide: ["Màn hình ở https://desk.test cần đọc danh sách phiếu kèm cookie. Máy chủ trả dữ liệu nhưng trình duyệt không cho React đọc. Một trang khác phải tiếp tục bị từ chối.~The page at https://desk.test needs to read loans with cookies. The server returns data but the browser blocks React from reading it. Other sites must remain blocked.","Cùng mã 200 thì thiếu tiêu đề nào vẫn khiến trình duyệt chặn?~Which missing header can block a browser even with a 200 response?","DeskTest dùng cấu hình MVC để kiểm cả yêu cầu trước và yêu cầu chính.~DeskTest uses MVC configuration to check both preflight and actual requests.","Đọc thuộc tính allowCredentials trên tuyến GET trong Desk.~Read allowCredentials on the GET route in Desk.","GET hợp lệ trả 200 và Mic, còn nguồn khác nhận 403 vì không được phép.~The permitted GET returns 200 and Mic. Another origin gets 403 because it is disallowed."],
    secondMistake: "Đổi sang dấu sao xung đột với yêu cầu cho phép cookie ở Spring.~A wildcard origin conflicts with credentialed access in Spring.",
    projectKey: "215b" }
]);
