import { moduleOf } from './_chung.mjs';
import { exercise as ex, quiz, check } from './_mau.mjs';

export default moduleOf(import.meta.url, '12.4 Giữ tham chiếu', 'Giữ tham chiếu', [
  ex("c",
    8,
    "Phiên đã đóng còn giữ ảnh~Closed sessions retaining images",
    "Máy chủ giữ ảnh xem trước của khách đã đăng xuất. Nhóm vận hành thấy số phiên mở giảm nhưng bộ nhớ dành cho ảnh không giảm theo.~The server retains previews after logout. Operators see fewer open sessions but no decline in retained preview data.",
    "Bạn nhập số phiên từ 1 đến 8 và mã phiên cần đóng, đánh số từ 1. Main lưu một mảng cho mỗi phiên. Hãy bỏ đúng mục đã đóng và trả số mục còn lại. Main in thêm việc mã đó còn tồn tại hay không.~Enter 1–8 sessions and the ID to close, numbered from 1. Main stores a byte array per session. Remove only the closed entry and return the remaining count. Main also prints whether that ID is still present.",
    ["3 2","1 1","5 4"],
    {"Sessions":"thực hiện active cho dữ liệu đã nhập~implements active for the submitted data"},
    {"Main.java":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Scanner in = new Scanner(System.in);\n        var cache = new java.util.HashMap<Integer, byte[]>();\n        int n = in.nextInt();\n        int id = in.nextInt();\n        for (int i = 1; i <= n; i++) {\n            cache.put(i, new byte[1024]);\n        }\n        System.out.println(Sessions.active(cache, id) + \" \" + cache.containsKey(id));\n    }\n}","Sessions.java":"final class Sessions {\n    static int active(java.util.Map<Integer,byte[]> cache, int id) throws Exception {\n        //>> cache.get(id); ⏎ return cache.size();\n        cache.remove(id);\n        return cache.size();\n        //<<\n    }\n}"},
    ["Sessions","cache.remove(id);","cache.get(id);"],
    "Phiên 2 bị đóng. Hai phiên 1 và 3 còn lại nên Main in 2 và false.~Session 2 closes. Sessions 1 and 3 remain, so Main prints 2 and false.",
    ["Theo dõi đường từ cache tới mảng.~Trace the reference from cache to the array.","Kiểm lời gọi khi đóng phiên.~Inspect the close action.","Bỏ đúng liên kết của phiên đó.~Remove only that session reference.","Sau remove, mã 2 không còn trong cache.~After removal, ID 2 is absent."],
    "Chỉ lấy ảnh bằng get vẫn giữ mục 2 trong bản đồ.~Reading with get leaves entry 2 in the map.",
    "Chọn bộ nhớ đệm có giới hạn khi ảnh được phép tải lại.~Choose a bounded cache when previews can be regenerated.",
    "Bài kiểm số tham chiếu trong bản đồ. Thời điểm GC thu hồi bộ nhớ tùy JVM.~The check counts map entries. GC timing depends on the JVM.",
    {probe:"output"}),
]);
