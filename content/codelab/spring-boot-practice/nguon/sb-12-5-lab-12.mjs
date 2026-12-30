import { lesson, spring } from './_chung.mjs';

export default lesson(import.meta.url, [
  { ...spring(
    "Hai phiếu cùng hạn~Tied deadlines",
    "Giao diện quầy hiển thị hai phiếu mỗi trang. Khi hai phiếu cùng hạn, người trực muốn thấy mã nhỏ trước.~The desk shows two loans per page. Staff want the smaller ID first when deadlines tie.",
    "Sửa page để sắp theo due tăng dần rồi id tăng dần. Giữ after là số dòng bỏ qua. Chạy mvn test.~Fix page to sort by ascending due then ascending ID. Keep after as the number of rows to skip. Run mvn test.",
    ["after=0 trả [7,8] vì cả hai có hạn 4.~after=0 returns [7,8] because both have deadline 4.","DeskTest kiểm trang đầu, trang kế và trang rỗng.~DeskTest checks the first, next and empty pages."],
    "Chỉ sắp hạn giữ thứ tự [8,7].~Sorting by deadline alone retains [8,7].",
    "Phân trang theo con trỏ tránh lệch khi thêm dòng trước mốc nhưng khó nhảy trang.~Cursor paging resists earlier inserts but makes jumps harder.", /^OBS /, "lab"),
    concept: "Thứ tự phụ giúp phân trang ổn định trên dữ liệu cố định.~A tie-breaker stabilizes pagination on unchanged data.",
    guide: ["Giao diện quầy hiển thị hai phiếu mỗi trang. Khi hai phiếu cùng hạn, người trực muốn thấy mã nhỏ trước.~The desk shows two loans per page. Staff want the smaller ID first when deadlines tie.","Phiếu 2 có lên đầu không?~Does loan 2 appear first?","DeskTest kiểm trang đầu, trang kế và trang rỗng.~DeskTest checks the first, next and empty pages.","Desk cần so mã khi hai hạn bằng nhau.~Desk needs an ID comparison for tied dates.","after=0 trả [7,8] vì cả hai có hạn 4.~after=0 returns [7,8] because both have deadline 4."] }
]);
