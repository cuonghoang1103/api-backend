import { lesson, spring } from './_chung.mjs';

export default lesson(import.meta.url, [
  { ...spring(
    "Biên nhận khi phát lại~Receipt replay",
    "Quầy nhận lại tin E1 sau khi xử lý. Người mượn thấy hai biên nhận cho cùng lần cấp máy.~The desk receives E1 again after processing it. The borrower sees two receipts for one checkout.",
    "Sửa receive để mỗi eventId chỉ thêm một biên nhận trong vòng đời Desk. Giữ hai biên nhận khi hai sự kiện khác nhau cùng dùng M.~Fix receive to append one receipt per eventId during the Desk lifetime. Preserve both receipts when distinct events use M.",
    ["E1 rồi E1 cho [M] vì lượt sau đã có mã.~E1 followed by E1 gives [M] because the ID is already present.","DeskTest so hai lượt E1 với lượt E1 rồi E2.~DeskTest compares repeated E1 with E1 followed by E2."],
    "Dùng mã máy làm khóa bỏ sót E2.~Using the device key misses E2.",
    "Lưu mã trong bảng có ràng buộc duy nhất chịu được khởi động lại nhưng cần giao dịch.~A unique database key survives restarts but requires a transaction.", /^OBS /, "lab"),
    concept: "Khóa chống trùng nhận diện cùng sự kiện qua các lần giao lại.~A deduplication key identifies the same event across deliveries.",
    guide: ["Quầy nhận lại tin E1 sau khi xử lý. Người mượn thấy hai biên nhận cho cùng lần cấp máy.~The desk receives E1 again after processing it. The borrower sees two receipts for one checkout.","Hai lượt cùng máy có phải cùng sự kiện?~Does the same device imply the same event?","DeskTest so hai lượt E1 với lượt E1 rồi E2.~DeskTest compares repeated E1 with E1 followed by E2.","Desk có tập processed để ghi mã đã nhận.~Desk keeps a processed set of received IDs.","E1 rồi E1 cho [M] vì lượt sau đã có mã.~E1 followed by E1 gives [M] because the ID is already present."] }
]);
