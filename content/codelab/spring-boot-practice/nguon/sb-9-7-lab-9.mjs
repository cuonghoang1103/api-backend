import { lesson, spring } from './_chung.mjs';

export default lesson(import.meta.url, [
  { ...spring(
    "Danh mục và phiếu riêng~Public catalogue and private tickets",
    "Khách cần xem tên thiết bị trước khi đăng nhập. Phiếu mượn chỉ dành cho người đã xác thực.~Visitors need the catalogue before login. Loan tickets require authentication.",
    "Cho phép khách đọc /catalogue. Giữ 401 cho phiếu thiếu hoặc sai token và 403 khi khác chủ. Bộ giải mã mẫu chỉ nhận chuỗi demo, không xác minh chữ ký JWT.~Allow guests to read /catalogue. Preserve 401 for missing or invalid credentials and 403 for a different owner. The fixture decoder accepts demo only and does not verify JWT signatures.",
    ["Khách đọc danh mục nhận 200 Mic. Cùng khách gọi phiếu nhận 401.~A guest receives 200 Mic for the catalogue and 401 for a ticket.","guest gọi danh mục. anonymous và rejected thử phiếu không có thông tin hợp lệ.~guest calls the catalogue. anonymous and rejected try tickets without valid credentials."],
    "Mở mọi tuyến khiến controller nhận người dùng rỗng.~Opening every route lets an anonymous request reach the controller.",
    "Tách chuỗi cho danh mục giúp phân nhóm nhưng phải chú ý thứ tự.~A separate catalogue chain groups rules but needs careful ordering.",
    /^OBS /,
    "lab"),
    concept: "SecurityFilterChain quyết định yêu cầu nào đi qua và yêu cầu nào cần danh tính.~SecurityFilterChain decides which requests require an identity.",
    guide: ["Khách cần xem tên thiết bị trước khi đăng nhập. Phiếu mượn chỉ dành cho người đã xác thực.~Visitors need the catalogue before login. Loan tickets require authentication.","Khách chưa đăng nhập cần xem đường nào?~Which route should guests see?","guest gọi danh mục. anonymous và rejected thử phiếu không có thông tin hợp lệ.~guest calls the catalogue. anonymous and rejected try tickets without valid credentials.","Desk khai báo chuỗi filter. Api kiểm người sở hữu.~Desk defines the filter chain. Api checks ownership.","Khách đọc danh mục nhận 200 Mic. Cùng khách gọi phiếu nhận 401.~A guest receives 200 Mic for the catalogue and 401 for a ticket."] }
]);
