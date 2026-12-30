import { lesson, spring } from './_chung.mjs';

export default lesson(import.meta.url, [
spring(
    "Hai ô cùng báo lỗi~Two highlighted fields",
    "Giao diện chỉ đánh dấu một ô cho phiếu có hai lỗi.~The UI highlights only one field on a two-error ticket.",
    "Sửa advice để trả đủ lỗi cho device và days, giữ mã Max khi ngày quá dài. Kiểm lại trường hợp tạo hợp lệ.~Fix advice to return both device and days errors. Preserve Max for excessive duration and retest valid creation.",
    ["BindingResult đã có danh sách. Vòng lặp dừng sau lỗi đầu vì break.~BindingResult already contains the list. The break stops after one error.","Duyệt hết field errors. TreeMap giúp thứ tự trường ổn định dù validator đổi thứ tự.~Visit all field errors. TreeMap stabilizes field order across validator order changes."],
    "Đổi sang HashMap mà giữ break vẫn bỏ một trường.~Switching to HashMap while retaining break still loses a field.",
    "Danh sách theo trường giữ nhiều mã cùng lúc nhưng cần đổi giao diện nhận lỗi.~Per-field lists retain multiple codes but require a client contract change.",
    /^OBS 400/,
    "lab"),
]);
