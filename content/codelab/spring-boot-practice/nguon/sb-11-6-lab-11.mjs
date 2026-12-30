import { lesson, spring } from './_chung.mjs';

export default lesson(import.meta.url, [
  { ...spring(
    "Hết hạn đúng giây~Expiry at the boundary",
    "Một phiếu truy cập hết hạn đúng lúc người dùng mở danh mục. Nhóm cần test chạy ổn định dù máy đổi giờ.~A pass expires as the borrower opens the catalogue. The test must be stable regardless of wall-clock time.",
    "Sửa active để chỉ nhận phiếu còn thời hạn. Giữ đồng hồ cố định và kiểm cả ba ca.~Fix active so only unexpired passes qualify. Keep the fixed clock and check all three cases.",
    ["Lúc hết hạn, active trả false. Một giây trước hạn vẫn hợp lệ.~At expiry, active returns false. One second before expiry remains valid.","boundary kiểm đúng mốc, valid và old kiểm hai phía.~boundary checks equality, valid and old check either side."],
    "Dùng phép so bao gồm mốc cuối cho true sai.~An inclusive comparison gives a false positive at expiry.",
    "Truyền Instant trực tiếp dễ thử nhưng bên gọi phải tự lấy giờ.~Passing Instant directly simplifies testing but shifts time acquisition to callers.",
    /^OBS /,
    "lab"),
    concept: "Clock.fixed cung cấp cùng một thời điểm cho mọi lần kiểm.~Clock.fixed supplies the same instant for each run.",
    guide: ["Một phiếu truy cập hết hạn đúng lúc người dùng mở danh mục. Nhóm cần test chạy ổn định dù máy đổi giờ.~A pass expires as the borrower opens the catalogue. The test must be stable regardless of wall-clock time.","Bạn đoán điều gì xảy ra khi hai mốc bằng nhau?~What happens at equality?","boundary kiểm đúng mốc, valid và old kiểm hai phía.~boundary checks equality, valid and old check either side.","Desk dùng Clock để so giờ hiện tại với thời hạn.~Desk compares clock time to expiry.","Lúc hết hạn, active trả false. Một giây trước hạn vẫn hợp lệ.~At expiry, active returns false. One second before expiry remains valid."] }
]);
