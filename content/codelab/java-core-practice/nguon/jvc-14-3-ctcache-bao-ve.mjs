import { incidents } from './_su-co.mjs';
import { moduleOf } from './_chung.mjs';
import { exercise as ex, quiz, check } from './_mau.mjs';

export default moduleOf(import.meta.url, '14.3 Bằng chứng kiểm thử', 'Bằng chứng kiểm thử', [
  check("Bằng chứng khi tăng bộ đếm~Evidence for counter updates",
    "Nhóm trình bày rằng lệnh tăng giữ hạn cũ. Người duyệt cần ca thử chứng minh điều này và kiểm tra khóa mới.~A team claims increments preserve expiry. Reviewers need evidence for that claim and for new keys.",
    "Bạn nhập giá trị ban đầu từ 0 đến 100. Trong mảng hai số, ô đầu là giá trị, ô sau là hạn. Hãy kiểm rằng lệnh tăng thêm một và giữ hạn 17. Với mảng null, lệnh phải tạo giá trị 1 và hạn 0. Main in PASS cho bản đúng và FAIL cho từng bản lỗi.~Enter an initial value from 0 to 100. A two-number array holds value and deadline. Check that increment adds one and preserves deadline 17. A null entry must produce value 1 and deadline 0. Main prints PASS for the correct implementation and FAIL for each mutant.",
    ["3","0","90"],
    "Increment",
    "int[] apply(int[] entry)",
    "    static int[] good(int[] entry) {\n        return entry == null ? new int[]{1, 0} : new int[]{entry[0] + 1, entry[1]};\n    }\n\n    static int[] first(int[] entry) {\n        return entry == null ? new int[]{1, 0} : new int[]{entry[0] + 1, 0};\n    }\n\n    static int[] second(int[] entry) {\n        return entry == null ? new int[]{0, 0} : new int[]{entry[0] + 1, entry[1]};\n    }\n\n    static int[] third(int[] entry) {\n        return entry == null ? new int[]{1, 0} : entry;\n    }",
    "        int[] saved = candidate.apply(new int[]{seed, 17});\n        int[] fresh = candidate.apply(null);\n        return java.util.Arrays.equals(saved, new int[]{seed + 1, 17})\n                && java.util.Arrays.equals(fresh, new int[]{1, 0});",
    ["seed + 1, 17","seed + 1, saved[1]"],
    "Giá trị 3 tăng thành 4 và vẫn hết hạn ở mốc 17. Khóa mới có giá trị 1 và không có hạn.~Value 3 becomes 4 with deadline 17. A new key has value 1 and no deadline.",
    ["Chọn hạn khác 0 để nhận ra việc xóa hạn.~Choose a nonzero deadline to detect expiry loss.","Tạo riêng trường hợp khóa thiếu.~Create a separate missing-key case.","So cả hai ô với giá trị mong đợi.~Compare both fields with independent expectations.","Bản đầu trả mảng 4, 0 nên phải trượt.~The first mutant returns 4, 0 and must fail."],
    "Dùng saved[1] làm giá trị mong đợi khiến phép thử tự xác nhận chính nó.~Using saved[1] as the expected deadline makes the check self-confirming.",
    "Dùng record để đọc tên trường thay vì chỉ số nếu có quyền sửa mô hình.~Use a record for named fields if the model can change.",
    "Đây là kiểm thử đơn vị, không kết nối đến máy chủ.~This is a unit test with no server connection."),  incidents['14-3'],
]);
