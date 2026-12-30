import { lesson, spring } from './_chung.mjs';

export default lesson(import.meta.url, [
  { ...spring(
    "Phiếu không công khai~Private ticket lookup",
    "Quầy chỉ có phiếu 1 của U1. Người trực muốn U2 nhận cùng phản hồi như khi thiếu phiếu.~Only U1 owns ticket 1. Staff want U2 to see the same response as for a missing ticket.",
    "Sửa read để chỉ U1 đọc phiếu 1. Giữ 404 rỗng cho cả hai trường hợp còn lại.~Fix read so only U1 sees ticket 1. Return empty 404 for both other cases.",
    ["U1 nhận 200 Mic vì đúng chủ.~U1 gets 200 Mic as the owner.","DeskTest dùng MockMvc gắn danh tính cho từng lượt.~DeskTest uses MockMvc to attach each identity."],
    "Bỏ kiểm chủ khiến U2 cũng nhận Mic.~Skipping ownership exposes Mic to U2.",
    "Lọc ở repository giảm dữ liệu tải nhưng cần kiểm truy vấn.~Repository filtering reduces data transfer but needs query tests.", /^OBS /, "lab"),
    concept: "Principal cho biết danh tính đã xác thực trong yêu cầu.~Principal identifies the authenticated caller.",
    guide: ["Quầy chỉ có phiếu 1 của U1. Người trực muốn U2 nhận cùng phản hồi như khi thiếu phiếu.~Only U1 owns ticket 1. Staff want U2 to see the same response as for a missing ticket.","U2 xem phiếu 1 sẽ nhận gì?~What should U2 see for loan 1?","DeskTest dùng MockMvc gắn danh tính cho từng lượt.~DeskTest uses MockMvc to attach each identity.","Desk kiểm mã trước rồi kiểm tên người gọi.~Desk checks the ID then the caller name.","U1 nhận 200 Mic vì đúng chủ.~U1 gets 200 Mic as the owner."] }
]);
