import { lesson, spring } from './_chung.mjs';

export default lesson(import.meta.url, [
  { ...spring(
    "Hai phiếu cũ~Two legacy tickets",
    "Quầy đã có hai phiếu. Bản mới cần thêm trạng thái cho cả hai trước khi nhận khách.~The desk has two tickets. The new release needs a status on both before opening.",
    "Đọc V1 và V2. Sửa cấu hình Flyway để áp dụng cả hai. Chạy mvn test và kiểm trạng thái phiếu mới.~Read V1 and V2. Fix Flyway configuration to apply both. Run mvn test and verify the new ticket.",
    ["V2 thêm cột, điền OPEN rồi đặt NOT NULL. Hai dòng cũ trả [OPEN, OPEN].~V2 adds the column, fills OPEN and sets NOT NULL. The old rows return [OPEN, OPEN].","legacy đọc hai phiếu cũ, newLoan thử thêm phiếu thứ ba.~legacy reads two existing tickets. newLoan inserts a third."],
    "Chỉ chạy V1 khiến truy vấn state thất bại.~Running V1 alone leaves state missing.",
    "Giới hạn phiên bản hữu ích cho thử nâng cấp nhưng cần bỏ khi phát hành.~A target helps upgrade tests but must be removed for release.",
    /^OBS /,
    "lab"),
    concept: "Flyway chạy các tệp SQL theo phiên bản và ghi lịch sử đã áp dụng.~Flyway applies versioned SQL scripts and records their history.",
    guide: ["Quầy đã có hai phiếu. Bản mới cần thêm trạng thái cho cả hai trước khi nhận khách.~The desk has two tickets. The new release needs a status on both before opening.","Vì sao bảng có sẵn nhưng thiếu state?~Why does the table exist without state?","legacy đọc hai phiếu cũ, newLoan thử thêm phiếu thứ ba.~legacy reads two existing tickets. newLoan inserts a third.","Desk chọn phiên bản đích trước khi gọi migrate.~Desk selects a target before migrate.","V2 thêm cột, điền OPEN rồi đặt NOT NULL. Hai dòng cũ trả [OPEN, OPEN].~V2 adds the column, fills OPEN and sets NOT NULL. The old rows return [OPEN, OPEN]."] }
]);
