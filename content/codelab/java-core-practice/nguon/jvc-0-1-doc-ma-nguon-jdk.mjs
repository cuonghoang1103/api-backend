import { moduleOf, q } from './_chung.mjs';
import { exercise as ex, check } from './_mau.mjs';
export default moduleOf(import.meta.url, '0.1 Đọc đặc tả và mã nguồn', 'JLS · JVMS', [
  q('Giới hạn của một phép thử~Limits of a probe',
    'Trong buổi góp ý mã, có người muốn dùng thứ tự duyệt HashMap để xuất báo cáo. Hãy đánh giá bằng chứng.~A reviewer wants to rely on HashMap iteration order for a report. Assess the evidence.',
    'var map = new HashMap<Integer,String>();\nmap.put(2, "b");\nmap.put(1, "a");\nSystem.out.println(map.keySet());',
    ['Luôn theo thứ tự thêm.~Always insertion order.','Luôn tăng theo khóa số.~Always ascending for numeric keys.','Ổn định khi không xóa khóa.~Stable whenever keys are never removed.'],
    'Đọc hợp đồng của HashMap trước khi suy từ một lần chạy.~Read the HashMap contract before generalizing from a run. / Tài liệu API không hứa thứ tự. Kết quả chỉ mô tả lần chạy này.~The API promises no order. The result describes this run alone.',
    'Chạy lại nhiều lần vẫn không biến hành vi thành cam kết.~Repeated runs cannot turn an observation into a guarantee.',
    'TreeMap cho thứ tự khóa, đổi lại chi phí tìm kiếm theo logarit.~TreeMap orders keys at logarithmic lookup cost.',
    {kind:'log',ask:'Kết quả này đảm bảo gì cho lần chạy sau?~What does this run guarantee about future order?',answer:'Không đảm bảo thứ tự.~No order guarantee.'}),
  q('Thứ tự đối số~Argument order',
    'Một hàm ghi nhật ký nhận hai đối số có tác dụng phụ. Phỏng vấn viên hỏi quy tắc của ngôn ngữ Java.~A logging method takes two arguments with side effects. An interviewer asks about the Java language rule.',
    'int n = 4;\nSystem.out.printf(Locale.ROOT, "%d %d %d%n", n++, ++n, n);',
    ['4 5 6','6 5 4','5 6 6'],
    'Theo JLS 15.12.4.2, Java tính đối số từ trái sang phải.~JLS 15.12.4.2 evaluates arguments left to right. / n++ lấy 4 rồi tăng lên 5. ++n tăng lên 6 rồi trả về 6. Lần đọc cuối vẫn là 6.~n++ yields 4 then increments to 5. ++n increments to 6 and yields 6. The final read still gives 6.',
    'Đọc cả ba giá trị trước khi tăng bỏ qua tác dụng phụ giữa các đối số.~Reading all three values before incrementing ignores side effects.',
    'Đặt từng phép tăng ở một dòng riêng dễ đọc hơn nhưng cần biến tạm.~Separate statements are clearer but need temporary variables.',
    {sample:"int n=1; System.out.println(n++ + \" \" + n);"}),
  ex("a",
    8,
    "Đối chiếu nhãn có thể thiếu~Nullable labels",
    "Dịch vụ nhập hai nhãn tùy chọn. Khi cả hai đều trống, phép đối chiếu hiện làm hỏng cả lô.~An importer compares optional labels. Two missing labels currently crash the batch.",
    "Bạn nhập hai từ trên cùng một dòng. Dấu - thay cho giá trị null. Dùng hợp đồng Objects.equals để so nội dung kể cả null.~Enter two tokens, with - representing null. Compare contents including null using the Objects.equals contract.",
    ["- -","a a","- a","a -"],
    {"Equal":"so nhãn~compares labels"},
    {"Main.java":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Scanner in = new Scanner(System.in);\n        String a = in.next();\n        String b = in.next();\n        System.out.println(Equal.matches(a.equals(\"-\") ? null : a, b.equals(\"-\") ? null : b));\n    }\n}","Equal.java":"final class Equal {\n    static boolean matches(String a, String b) {\n        //>> return false;\n        if (a == b) return true;\n        if (a == null) return false;\n        return a.equals(b);\n        //<<\n    }\n}"},
    ["Equal","a.equals(b)","a == b"],
    "Hai giá trị null được coi là bằng nhau.~Two null values compare equal.",
    ["Đọc nhánh if_acmpeq trong javap -c java.util.Objects.~Inspect if_acmpeq in javap -c java.util.Objects.","Tìm nhánh ifnull trước lời gọi equals.~Find ifnull before the equals call.","Giữ phép so nội dung khi khác tham chiếu.~Keep content comparison for distinct references.","a và b cùng null nên nhánh đầu trả true.~Both references are null so the first branch returns true."],
    "So tham chiếu trượt ca hai với hai từ a.~Reference equality fails the second case with two a tokens.",
    "Dùng trực tiếp Objects.equals trong mã ứng dụng.~Call Objects.equals directly in production.",
    "Không biến null thành chuỗi rỗng.~Do not convert null to an empty string.",
    {reading:["Đọc đoạn javap -c java.util.Objects trên JDK 21.0.9. Tìm nhánh so tham chiếu và kiểm null.~Read this excerpt from javap -c java.util.Objects on JDK 21.0.9. Locate the reference and null checks.",`public static boolean equals(java.lang.Object, java.lang.Object);
    Code:
       0: aload_0
       1: aload_1
       2: if_acmpeq     17
       5: aload_0
       6: ifnull        21
       9: aload_0
      10: aload_1
      11: invokevirtual #14                 // Method java/lang/Object.equals:(Ljava/lang/Object;)Z`]} ),

  check('Bộ kiểm quy tắc chia~Division contract checks',
    'Một nhóm chia số dòng thành các trang. Khi dùng số âm làm mốc, phép chia về 0 đưa người đọc tới trang sai.~A team assigns rows to pages. Truncation toward zero sends negative offsets to the wrong page.',
    'Viết Checks.accept cho phép chia lấy sàn với mẫu dương. Main đọc số dương 1–100, gọi lần lượt một bản đúng và ba bản sai. Trả true khi bản đang thử thỏa mọi ca.~Write Checks.accept for floor division with a positive divisor. Main reads a positive seed from 1 to 100 and tests one correct and three faulty versions. Return true when the version passes every check.',
    ['4','1','100','7'],'Page','int run(int n, int d)',
    `    static int good(int n, int d) {
        return Math.floorDiv(n, d);
    }

    static int first(int n, int d) {
        return n / d;
    }

    static int second(int n, int d) {
        return n < 0 ? n / d - 1 : n / d;
    }

    static int third(int n, int d) {
        return n == 0 ? 1 : good(n, d);
    }`,
    `        if (candidate.run(0, seed) != 0) return false;
        if (candidate.run(-seed, seed) != -1) return false;
        return candidate.run(-1, seed + 1) == -1;`,
    ['if (candidate.run(0, seed) != 0) return false;', ''],
    'Ba bản sai lần lượt trượt ở số âm có dư, số âm chia hết và số 0.~The faults appear on a negative remainder, an exact negative quotient and zero.',
    ['Kiểm mốc 0 trước để tách lỗi giá trị mặc định.~Check zero first to isolate default-value errors.','Chia số âm cho chính trị tuyệt đối để kiểm trường hợp chia hết.~Divide a negative number by its magnitude to test exact division.','Dùng mẫu lớn hơn 1 để thương của -1 nằm giữa -1 và 0.~Use a divisor above one so the quotient of -1 lies between -1 and zero.','Với seed 4, lượt cuối thử -1 chia 5. Bản dùng / trả 0 thay vì -1.~With seed 4, the last test divides -1 by 5. Truncation yields zero instead of -1.'],
    'Bỏ ca 0 khiến bản thứ tư lọt ở ca đầu.~Skipping zero lets the fourth version pass on the first seed.',
    'Đối chiếu với Math.floorDiv khi sinh nhiều đầu vào. Ca nhỏ giúp xác định lỗi nhanh hơn.~Compare with Math.floorDiv for generated inputs. Small cases isolate faults more quickly.',
    'Chỉ dùng mẫu dương.~Use positive divisors only.'),
]);
