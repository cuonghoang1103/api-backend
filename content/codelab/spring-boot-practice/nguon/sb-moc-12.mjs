import { lesson, spring } from './_chung.mjs';

export default lesson(import.meta.url, [
  { ...spring(
    "Đổi thứ tự kiểm quyền~Authorization in reverse order",
    "Bộ test quầy cần kiểm cả khi đọc phiếu của người khác trước. Một lần từ chối không được làm hỏng lần đọc hợp lệ.~The desk must test a foreign ticket first. A denial should not prevent a valid read.",
    "Giữ nguyên sáu test. Sửa kiểm chủ sở hữu để U1 chỉ đọc được phiếu 1. Decoder thử nghiệm nhận demo thay cho JWT thật.~Keep all six tests. Correct ownership so U1 can read only ticket 1. The fixture decoder accepts demo instead of a signed JWT.",
    ["Phiếu 2 trả 403, sau đó phiếu 1 trả 200. Mỗi yêu cầu được kiểm riêng.~Ticket 2 returns 403, then ticket 1 returns 200. Each request is checked independently.","secondLookup thử 2 rồi 1. owner và other chạy riêng.~secondLookup tries 2 then 1. owner and other run separately."],
    "Chỉ kiểm token hợp lệ khiến cả hai trả 200.~Checking token validity alone gives two 200 responses.",
    "Kiểm qua cổng thật có thêm đường mạng nhưng cần chạy máy chủ.~A real port covers networking but requires a running server.",
    /^OBS /,
    "lab"),
    concept: "MockMvc kiểm phản hồi HTTP bằng yêu cầu mô phỏng trong ứng dụng.~MockMvc checks HTTP responses using simulated requests in the application.",
    guide: ["Bộ test quầy cần kiểm cả khi đọc phiếu của người khác trước. Một lần từ chối không được làm hỏng lần đọc hợp lệ.~The desk must test a foreign ticket first. A denial should not prevent a valid read.","Nếu đảo thứ tự, hai mã có đổi không?~Does reversing the order change either status?","secondLookup thử 2 rồi 1. owner và other chạy riêng.~secondLookup tries 2 then 1. owner and other run separately.","Api quyết định quyền từ Principal ở mỗi lần gọi.~Api checks Principal for each call.","Phiếu 2 trả 403, sau đó phiếu 1 trả 200. Mỗi yêu cầu được kiểm riêng.~Ticket 2 returns 403, then ticket 1 returns 200. Each request is checked independently."] }
]);
