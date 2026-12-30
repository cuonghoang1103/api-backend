import { lesson, spring } from './_chung.mjs';

export default lesson(import.meta.url, [
  { ...spring(
    "Khóa tại quầy nhận~Checkout lock",
    "Hai quầy cùng muốn nhận Mic. Nhóm cần bảo đảm thao tác đọc thiết bị yêu cầu khóa ghi.~Two desks want Mic. The team must ensure the lookup requests a write lock.",
    "Sửa chế độ khóa của Devices.locked. Giữ kiểm tra danh sách và từ chối phiếu trùng.~Correct the lock mode on Devices.locked. Preserve the list and duplicate checks.",
    ["Hibernate báo PESSIMISTIC_WRITE khi đọc Mic. Hai lần mượn tuần tự chỉ tạo một phiếu.~Hibernate reports PESSIMISTIC_WRITE for Mic. Two sequential attempts create one ticket.","lockMode xem khóa trên đối tượng trong giao dịch. page kiểm số SELECT.~lockMode inspects the entity in a transaction. page counts SELECTs."],
    "Khóa đọc không đáp ứng yêu cầu khóa ghi. Test này chưa mô phỏng hai kết nối đồng thời.~A read lock fails the write-lock contract. This test does not simulate concurrent connections.",
    "@Version cho phép phát hiện xung đột khi ghi nhưng có thể cần thử lại.~@Version detects write conflicts but may require retries.",
    /^OBS /,
    "lab"),
    concept: "Khóa bi quan giữ quyền sửa dòng đến cuối giao dịch.~A pessimistic lock reserves the row until transaction completion.",
    guide: ["Hai quầy cùng muốn nhận Mic. Nhóm cần bảo đảm thao tác đọc thiết bị yêu cầu khóa ghi.~Two desks want Mic. The team must ensure the lookup requests a write lock.","Đọc kiểu khóa nào cho phép cập nhật?~Which lock mode fits an update?","lockMode xem khóa trên đối tượng trong giao dịch. page kiểm số SELECT.~lockMode inspects the entity in a transaction. page counts SELECTs.","Desk dùng locked trước khi đổi available.~Desk calls locked before changing available.","Hibernate báo PESSIMISTIC_WRITE khi đọc Mic. Hai lần mượn tuần tự chỉ tạo một phiếu.~Hibernate reports PESSIMISTIC_WRITE for Mic. Two sequential attempts create one ticket."] }
]);
