import { lesson, spring } from './_chung.mjs';

export default lesson(import.meta.url, [
  { ...spring(
    "Đổi tên tại quầy~Renaming a cached device",
    "Quầy đổi tên M từ Mic sang Studio. Lần đọc tiếp theo vẫn hiện Mic dù kho đã sửa.~The desk renames M from Mic to Studio. The next lookup still returns Mic after the update.",
    "Sửa khóa của rename để chỉ xóa mục theo id. Giữ mục L và chạy ba test.~Fix the rename key to evict by ID only. Preserve L and run all three tests.",
    ["Studio reads=3 vì chỉ M cần tải lại.~Studio reads=3 because only M needs reloading.","DeskTest đọc M và L trước rồi sau khi đổi M.~DeskTest reads M and L before and after renaming M."],
    "Xóa tất cả khiến số lượt đọc lên 4.~Clearing everything raises the count to four.",
    "Cập nhật cache trực tiếp giảm lượt tải nhưng cần đồng bộ giá trị mới.~Updating the cache directly saves a load but needs synchronization.", /^OBS /, "lab"),
    concept: "@CacheEvict xóa mục theo khóa sau khi hàm hoàn tất thành công theo mặc định.~By default @CacheEvict removes a key after successful completion.",
    guide: ["Quầy đổi tên M từ Mic sang Studio. Lần đọc tiếp theo vẫn hiện Mic dù kho đã sửa.~The desk renames M from Mic to Studio. The next lookup still returns Mic after the update.","Tên mới có phải khóa dùng lúc đọc?~Is the new name the lookup key?","DeskTest đọc M và L trước rồi sau khi đổi M.~DeskTest reads M and L before and after renaming M.","Desk nhận id ở vị trí 0 và name ở vị trí 1.~Desk receives id at index 0 and name at index 1.","Studio reads=3 vì chỉ M cần tải lại.~Studio reads=3 because only M needs reloading."] }
]);
