import { lesson, spring } from './_chung.mjs';

export default lesson(import.meta.url, [
spring(
    "Biên giao dịch của quầy~Desk transaction boundary",
    "Nhân viên ghi phiếu thành công nhưng thiết bị vẫn rảnh ở lần đọc kế tiếp.~An attendant records a loan successfully but the next read still shows availability.",
    "Khôi phục ranh giới giao dịch quanh toàn bộ Counter.issue. Kiểm một lượt thành công, một lượt trùng và một đầu vào sai. Giải thích vì sao test tuần tự chưa chứng minh an toàn đồng thời.~Restore the transaction around all of Counter.issue. Test success, duplicate and invalid input. Explain why sequential tests cannot prove concurrency safety.",
    ["Mỗi lần gọi repository riêng có thể kết thúc context trước khi sửa device.~Individual repository calls can close the context before the device changes.","@Transactional trên service giữ device được quản lý tới lúc lưu loan và commit. Cả hai thay đổi cùng nằm trong giao dịch.~Service @Transactional keeps device managed through the loan save and commit. Both changes share a transaction."],
    "Chỉ gọi save cho device tạo hai lần ghi độc lập, có thể mất tính nguyên tử.~Saving device separately creates independent writes and can lose atomicity.",
    "Khóa bi quan bảo vệ truy cập đồng thời nhưng khiến các quầy phải chờ nhau.~Pessimistic locking protects concurrent access at the cost of waiting.",
    /^OBS |^Hibernate: update/,
    "lab"),
]);
