import { lesson, spring } from './_chung.mjs';

export default lesson(import.meta.url, [
  { ...spring(
    "Phiếu của người khác~Another borrower’s ticket",
    "U1 đã đăng nhập và muốn xem phiếu 2. Phiếu đó thuộc U2 nên quầy phải từ chối.~U1 is authenticated and requests ticket 2. It belongs to U2, so the desk must deny access.",
    "Sửa kiểm tra chủ phiếu trong Api. Giữ danh mục công khai và mã 401 khi thiếu thông tin xác thực. Decoder mẫu chỉ dùng chuỗi demo.~Fix ownership in Api. Keep the catalogue public and return 401 for missing credentials. The fixture decoder uses demo only.",
    ["U1 đọc phiếu 1 nhận 200, đọc phiếu 2 nhận 403.~U1 gets 200 for ticket 1 and 403 for ticket 2.","owner và other dùng cùng danh tính nhưng khác id.~owner and other use one identity with different IDs."],
    "Chỉ kiểm đăng nhập cho phép U1 đọc phiếu của U2.~Authentication alone lets U1 read U2’s ticket.",
    "Lọc theo chủ trong repository tránh tải dữ liệu ngoài quyền nhưng cần thống nhất cách trả lỗi.~Filtering by owner in the repository limits access but requires consistent error handling.",
    /^OBS /,
    "lab"),
    concept: "Principal là danh tính do Spring xác lập sau khi xác thực.~Principal is the identity established by Spring after authentication.",
    guide: ["U1 đã đăng nhập và muốn xem phiếu 2. Phiếu đó thuộc U2 nên quầy phải từ chối.~U1 is authenticated and requests ticket 2. It belongs to U2, so the desk must deny access.","U1 có quyền đọc mọi phiếu không?~Can U1 read every ticket?","owner và other dùng cùng danh tính nhưng khác id.~owner and other use one identity with different IDs.","Api lấy tên từ Principal rồi so với chủ phiếu.~Api reads Principal and compares the owner.","U1 đọc phiếu 1 nhận 200, đọc phiếu 2 nhận 403.~U1 gets 200 for ticket 1 and 403 for ticket 2."] }
]);
