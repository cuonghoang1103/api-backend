import { lesson, spring } from './_chung.mjs';

export default lesson(import.meta.url, [
  { ...spring(
    "Phiếu sau nâng cấp~Post-upgrade checkout",
    "Dữ liệu cũ đã nâng cấp đúng. Phiếu mới lại hiện trạng thái khác phiếu cũ.~Legacy records migrate correctly. New tickets show a different status.",
    "Giữ V1 và V2. Sửa lệnh thêm phiếu để cả phiếu cũ và mới đều có trạng thái OPEN.~Preserve V1 and V2. Correct insertion so old and new tickets all have status OPEN.",
    ["Hai phiếu cũ nhận OPEN từ V2. Phiếu thứ ba cũng cần OPEN từ lệnh INSERT.~V2 gives both old tickets OPEN. The third needs OPEN from INSERT.","legacy kiểm phiếu cũ. newLoan đọc lại phiếu 3.~legacy checks existing loans. newLoan reloads ticket 3."],
    "Sửa V1 không đổi giá trị mà Desk.add ghi sau đó.~Editing V1 cannot change future values written by Desk.add.",
    "DEFAULT trong migration mới giảm lặp nhưng chỉ có tác dụng khi bỏ qua cột lúc ghi.~A later DEFAULT reduces repetition but only works when the insert omits the column.",
    /^OBS /,
    "lab"),
    concept: "Migration thay đổi dữ liệu đã có, còn thao tác ghi mới thuộc ứng dụng.~A migration changes existing data. The application owns subsequent writes.",
    guide: ["Dữ liệu cũ đã nâng cấp đúng. Phiếu mới lại hiện trạng thái khác phiếu cũ.~Legacy records migrate correctly. New tickets show a different status.","Ai gán trạng thái cho phiếu 3?~Who sets ticket 3’s state?","legacy kiểm phiếu cũ. newLoan đọc lại phiếu 3.~legacy checks existing loans. newLoan reloads ticket 3.","Desk.add truyền giá trị cho cột state.~Desk.add supplies the state column.","Hai phiếu cũ nhận OPEN từ V2. Phiếu thứ ba cũng cần OPEN từ lệnh INSERT.~V2 gives both old tickets OPEN. The third needs OPEN from INSERT."] }
]);
