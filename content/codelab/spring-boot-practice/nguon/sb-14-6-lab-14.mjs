import { lesson, spring } from './_chung.mjs';

export default lesson(import.meta.url, [
  { ...spring(
    "Biên nhận sau giao dịch~Receipt after commit",
    "Quầy phát sự kiện Issued khi cấp máy M. Một giao dịch bị hủy vẫn tạo biên nhận trong danh sách.~The desk publishes Issued for device M. A rolled-back transaction still creates a receipt.",
    "Sửa giai đoạn của notify để chỉ ghi sau commit. Chạy mvn test với cả hai kết quả giao dịch.~Fix the phase on notify to record only after commit. Run mvn test for both transaction outcomes.",
    ["rollback=true cho receipts=[] vì không có phiếu được lưu.~rollback=true gives receipts=[] because the loan was cancelled.","DeskTest dùng TransactionTemplate và kết nối H2 để tạo giao dịch.~DeskTest uses TransactionTemplate and an H2 connection to create transactions."],
    "AFTER_COMPLETION xử lý cả lần hủy.~AFTER_COMPLETION includes rollbacks.",
    "Lưu vào outbox giữ việc qua lần khởi động lại nhưng cần thêm bảng.~An outbox survives restart but requires an extra table.", /^OBS /, "lab"),
    concept: "TransactionalEventListener có thể đợi một giai đoạn cụ thể của giao dịch.~TransactionalEventListener can wait for a particular transaction phase.",
    guide: ["Quầy phát sự kiện Issued khi cấp máy M. Một giao dịch bị hủy vẫn tạo biên nhận trong danh sách.~The desk publishes Issued for device M. A rolled-back transaction still creates a receipt.","Khi hủy thì danh sách còn gì?~What remains after rollback?","DeskTest dùng TransactionTemplate và kết nối H2 để tạo giao dịch.~DeskTest uses TransactionTemplate and an H2 connection to create transactions.","Desk đăng ký hàm nhận Issued và lưu mã trong bộ nhớ.~Desk subscribes to Issued and records IDs in memory.","rollback=true cho receipts=[] vì không có phiếu được lưu.~rollback=true gives receipts=[] because the loan was cancelled."] }
]);
