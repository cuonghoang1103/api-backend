import { moduleOf } from './_chung.mjs';
import { exercise as ex, quiz, check } from './_mau.mjs';

export default moduleOf(import.meta.url, '13.1 Câu hỏi nhập môn', 'Câu hỏi nhập môn', [
  ex("r",
    8,
    "Mã đọc từ bàn phím~IDs from console input",
    "Ứng viên thử hai chuỗi viết sẵn và thấy so sánh thành công. Khi người dùng nhập mã, quầy lại tạo hai hồ sơ cho một khách.~A candidate succeeds with two string literals. When a user types the ID, the desk creates duplicate profiles for one customer.",
    "Bạn nhập hai mã trên một dòng. Hãy trả true khi hai mã có cùng nội dung, phân biệt chữ hoa và chữ thường.~Enter two IDs on one line. Return true for equal contents, with case-sensitive comparison.",
    ["AB AB","AB ab","11 12"],
    {"Label":"thực hiện same cho dữ liệu đã nhập~implements same for the submitted data"},
    {"Main.java":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Scanner in = new Scanner(System.in);\n        System.out.println(Label.same(in.next(), in.next()));\n    }\n}","Label.java":"final class Label {\n    static boolean same(String a, String b) throws Exception {\n        //>> return a == b;\n        boolean matches = a.equals(b);\n        return matches;\n        //<<\n    }\n}"},
    ["Label","a.equals(b)","a == b"],
    "Hai mã đều là AB nên kết quả là true.~Both IDs are AB, so the result is true.",
    ["Xem cách Scanner tạo chuỗi.~Check how Scanner supplies strings.","Phân biệt cùng đối tượng và cùng nội dung.~Distinguish identity from content.","Chọn phép so sánh theo yêu cầu.~Choose the comparison that matches the contract.","matches bằng true khi hai mã đều là AB.~matches is true when both IDs read AB."],
    "So tham chiếu có thể trả false cho hai chuỗi mới cùng chữ.~Reference comparison can return false for newly created strings with equal text.",
    "Dùng Objects.equals nếu đầu vào có thể null.~Use Objects.equals when either input might be null.",
    "Hai mã luôn có mặt trong bài này.~Both IDs are always present here."),
  quiz("Hai chuỗi cùng nội dung~Equal string contents",
    "Người phỏng vấn thay một literal bằng đối tượng mới.~An interviewer replaces a literal with a new object.",
    "String a = \"ID\";\nString b = new String(a);\nSystem.out.println((a == b) + \" \" + a.equals(b));",
    ["true true","false false","true false"],
    "System.out.println(\"ID\".equals(\"ID\"));",
    "new tạo đối tượng riêng.~new creates a distinct object.",
    "equals so nội dung chuỗi.~equals compares string contents.",
    "Hai chuỗi cùng chữ không nhất thiết cùng tham chiếu.~Matching characters do not imply identical references.",
    "Dùng Objects.equals khi có thể gặp null.~Use Objects.equals for nullable inputs.",
    ""),
]);
