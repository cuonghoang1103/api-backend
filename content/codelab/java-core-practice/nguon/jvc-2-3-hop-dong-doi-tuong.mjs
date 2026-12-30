import { lesson } from './_bai.mjs';
import { moduleOf, q } from './_chung.mjs';

import { quick } from './_mau.mjs';
export default moduleOf(import.meta.url, '2.3 Hợp đồng đối tượng', 'Equality · Ordering', [
  q('Bản ghi nhị phân~Binary records',
    'Một bộ nhớ đệm dùng record chứa mảng byte làm khóa.~A cache uses records with byte arrays as keys.',
    'var a = new Key(new byte[]{1});\nvar b = new Key(new byte[]{1});\nSystem.out.println(a.equals(b)+" "+Arrays.equals(a.data(),b.data()));',
    ['true true','false false','true false'],
    'record dùng quy tắc equals của thành phần tham chiếu.~A record uses the equality rule of its reference component. / Hai mảng riêng có cùng nội dung. Arrays.equals đọc từng ô.~The arrays are distinct but have equal contents. Arrays.equals checks their elements.',
    'record không tự sinh so sánh sâu cho mảng.~Records do not generate deep array comparisons.',
    'Dùng List.copyOf để có so nội dung, nhưng mỗi byte phải đóng hộp.~List.copyOf gives content equality but boxes individual bytes.',
    {members:'record Key(byte[] data) {}',sample:"byte[] a={1}; System.out.println(new Key(a).equals(new Key(a)));"}),
  q('Cú đổi chiều~Reversing a comparison',
    'Một đồng nghiệp so mã bằng phép trừ. Hãy dự đoán hai chiều so sánh.~A colleague compares IDs by subtraction. Predict the two directions.',
    'int a=Integer.MIN_VALUE, b=0;\nSystem.out.println(Integer.signum(a-b)+" "+Integer.signum(b-a));',
    ['-1 1','1 -1','0 0'],
    'a-b vẫn là số âm nhỏ nhất.~a-b is the smallest negative int. / b-a vượt miền int và quay về cùng số âm. Hai chiều đều âm.~b-a overflows to the same negative value. Both signs are negative.',
    'Đổi dấu số nhỏ nhất không tạo được số dương tương ứng trong int.~Negating the smallest int cannot produce its positive counterpart.',
    'Integer.compare tránh tràn nhưng chỉ cho thứ tự, không cho khoảng cách.~Integer.compare avoids overflow but gives order rather than distance.',
    {sample:"System.out.println(Integer.signum(3-1)+\" \"+Integer.signum(1-3));"}),
  quick("Hai bản sao con dấu~Two stamp copies",
    "Kho lưu hai bản quét của cùng một con dấu. So sánh mảng trực tiếp làm hệ thống báo khác dù nội dung giống nhau.~A store receives two copies of a stamp. Direct array comparison flags equal contents as different.",
    "Bạn nhập hai mã ASCII trên cùng một dòng, cách nhau bằng dấu cách. Main tạo hai mảng byte riêng. Hoàn thiện Stamp.same để so đúng nội dung theo thứ tự.~Read two ASCII tokens. Main builds separate byte arrays. Implement Stamp.same to compare ordered contents.",
    ["abc abc","abc cba","a b","a aa"],
    "Stamp",
    "so hai bản quét~compares scans",
    "        byte[] a = in.next().getBytes(java.nio.charset.StandardCharsets.US_ASCII);\n        byte[] b = in.next().getBytes(java.nio.charset.StandardCharsets.US_ASCII);\n        System.out.println(Stamp.same(a, b));",
    "final class Stamp {\n    static boolean same(byte[] a, byte[] b) {\n        //>> return a == b;\n        if (a.length != b.length) return false;\n        for (int i = 0; i < a.length; i++) {\n            if (a[i] != b[i]) return false;\n        }\n        return true;\n        //<<\n    }\n}",
    ["a[i] != b[i]","a[i] == b[i]"],
    "Hai mảng khác đối tượng nhưng ba byte đều khớp.~The arrays are distinct objects but all three bytes match.",
    ["Kiểm độ dài trước khi đọc từng ô.~Check lengths before accessing elements.","Dừng ở byte khác đầu tiên.~Stop at the first mismatch.","Chỉ chấp nhận sau khi duyệt hết.~Accept only after the full scan.","i đi qua 0, 1, 2 mà không gặp khác biệt.~i visits 0, 1 and 2 without a mismatch."],
    "Đảo điều kiện làm ca đầu trả false ở ô 0.~Reversing the test rejects the first case at index zero.",
    "Arrays.equals gọn hơn khi chỉ cần cờ bằng nhau.~Arrays.equals is shorter for a simple equality flag.",
    "Hai mã có thể khác độ dài.~The tokens may differ in length.", {kind:'r'}),
  lesson("a",
    25,
    "Khóa báo giá~Quote keys",
    "Kho giá cần khóa dùng được trong HashMap và TreeMap. Hoàn thiện MoneyKey bất biến. Mã tiền là chữ ASCII, không phân biệt hoa thường. Số tiền là BigDecimal, bỏ số 0 cuối. Sắp theo mã rồi theo giá trị số. Bạn nhập các cặp trên một dòng. Mỗi cặp gồm mã tiền tệ và một số thập phân biểu diễn giá. Main in số khóa theo hai bảng và thứ tự của bảng cây. Kiểm cả hợp đồng equals, hashCode và compareTo.~Build an immutable MoneyKey for a quote store using HashMap and TreeMap. Currency codes are ASCII letters and case-insensitive. Normalize BigDecimal amounts by removing trailing zeros. Sort by code then numeric value. Enter code and amount pairs. Main prints both key counts and tree order. It also checks equals, hashCode and compareTo.",
    ["usd 2.0 USD 2.00 usd 10","eur 0.00 usd 0","a 10 a 1 a 1.000","x -1.2 x -1.20 x 1000"],
    {
"Main.java":`import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Scanner;
import java.util.TreeMap;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        var hash = new HashMap<MoneyKey, Integer>();
        var tree = new TreeMap<MoneyKey, Integer>();
        while (in.hasNext()) {
            MoneyKey key = new MoneyKey(in.next(), new BigDecimal(in.next()));
            for (MoneyKey old : hash.keySet()) {
                if (key.equals(old) != (key.compareTo(old) == 0)) {
                    throw new AssertionError();
                }
                if (key.equals(old) && key.hashCode() != old.hashCode()) {
                    throw new AssertionError();
                }
            }
            hash.merge(key, 1, Integer::sum);
            tree.merge(key, 1, Integer::sum);
        }
        System.out.println(hash.size() + " " + tree.size());
        for (MoneyKey key : tree.keySet()) {
            System.out.println(key.code() + " " + key.amount().toPlainString());
        }
    }
}`,
"MoneyKey.java":`import java.math.BigDecimal;
import java.util.Locale;

record MoneyKey(String code, BigDecimal amount) implements Comparable<MoneyKey> {
    MoneyKey {
        //>> // TODO
        code = code.toUpperCase(Locale.ROOT);
        amount = amount.stripTrailingZeros();
        //<<
    }

    public int compareTo(MoneyKey other) {
        //>> return 0;
        int order = code.compareTo(other.code);
        return order != 0 ? order : amount.compareTo(other.amount);
        //<<
    }
}`
},
    ["MoneyKey.java","amount.stripTrailingZeros()","amount"],
    ["Xem cách hai bảng nhận diện khóa. HashMap dùng mã băm rồi equals. TreeMap dùng kết quả so thứ tự bằng 0. Hai cách cần phân cùng một nhóm.~Inspect key identity in both maps. HashMap uses a hash then equals. TreeMap uses a zero comparison result. Both must partition the data identically.","Chuẩn hóa ngay khi tạo. Locale.ROOT tránh phụ thuộc ngôn ngữ máy. stripTrailingZeros loại khác biệt về số chữ số lẻ, kể cả số không.~Normalize at construction. Locale.ROOT avoids machine language settings. stripTrailingZeros removes scale differences, including for zero.","Record tự sinh equals và hashCode trên hai thành phần đã chuẩn hóa. So mã trước để tách đơn vị tiền, rồi dùng compareTo của BigDecimal để so giá trị.~The record generates equals and hashCode over the two normalized components. Compare currencies first, then use BigDecimal.compareTo for numeric order."],
    "Giữ nguyên amount khiến hai biểu diễn USD đầu tiên khác nhau trong bảng băm. Ca đầu phát hiện chênh lệch dù bảng cây vẫn gộp đúng.~Keeping the original amount separates the first two USD entries in the hash map. The first case catches the discrepancy even though the tree still merges them.",
    "Có thể lưu số đơn vị nhỏ nhất bằng long nếu mọi loại tiền có quy tắc làm tròn cố định. Cách đó cần kiểm tràn và xử lý số lẻ vượt độ chính xác.~Store minor units in long when every currency has a fixed rounding rule. This needs overflow checks and a policy for excess precision.",
    {focus:'stripTrailingZeros\namount.compareTo'}),
  lesson("d",
    18,
    "Phiếu đã khóa~Sealed dispatch",
    "Dịch vụ chuyển hàng cần bảo vệ danh sách mã trên phiếu. Giữ thứ tự và mã lặp. Main đọc các mã rồi tạo Dispatch, sửa danh sách gốc và thử sửa danh sách trả về. Cả hai thao tác phải không làm đổi phiếu. Giữ lớp final, mọi trường private final và kết quả codes không cho sửa.~Protect a dispatch list of item codes. Preserve order and duplicates. Main reads codes, creates a Dispatch, edits the source and tries to modify the returned list. Neither operation may change the dispatch. Keep the class final, all fields private final and codes unmodifiable.",
    ["a b a","x","z z","m n o"],
    {
"Main.java":`import java.lang.reflect.Modifier;
import java.util.ArrayList;

public class Main {
    public static void main(String[] args) {
        var in = new java.util.Scanner(System.in);
        var source = new ArrayList<String>();
        while (in.hasNext()) source.add(in.next());
        var dispatch = new Dispatch(source);
        System.out.println(dispatch.codes());
        source.clear();
        try {
            dispatch.codes().add("extra");
            System.out.println("editable");
        } catch (UnsupportedOperationException expected) {
            System.out.println("locked");
        }
        System.out.println(dispatch.codes());
        for (var field : Dispatch.class.getDeclaredFields()) {
            int flags = field.getModifiers();
            if (!Modifier.isPrivate(flags) || !Modifier.isFinal(flags)) {
                throw new AssertionError();
            }
        }
    }
}`,
"Dispatch.java":`import java.util.List;
import java.util.Collections;

final class Dispatch {
    private final List<String> codes;

    Dispatch(List<String> codes) {
        //>> this.codes = codes;
        this.codes = List.copyOf(codes);
        //<<
    }

    List<String> codes() {
        return codes;
    }
}`
},
    ["Dispatch.java","List.copyOf(codes)","Collections.unmodifiableList(codes)"],
    ["Theo dõi hai đường sửa dữ liệu. Danh sách đầu vào còn thuộc bên gọi. Danh sách trả ra cũng có thể bị giữ và sửa sau đó.~Trace both mutation paths. The input still belongs to the caller. The returned list can also be retained and edited later.","Đặt trường private final để ngăn gán lại. Quy tắc đó chỉ bảo vệ tham chiếu. Nội dung danh sách vẫn cần được cô lập lúc tạo phiếu.~Use a private final field to prevent reassignment. This protects only the reference. Isolate the contents when constructing the dispatch.","List.copyOf tạo bản chụp không cho sửa và giữ thứ tự. Mã kiểu String vốn bất biến nên không cần chép từng phần tử. Kiểm cả kết quả và khai báo trong Main.~List.copyOf makes an unmodifiable snapshot in order. String elements are immutable, so individual copies are unnecessary. Main checks both behavior and declarations."],
    "Bọc danh sách gốc bằng unmodifiableList trượt ca a b a. Khi Main xóa nguồn, góc nhìn cũng rỗng dù thao tác add đã bị chặn.~Wrapping the original with unmodifiableList fails on a b a. Clearing the source empties the view even though add is blocked.",
    "Có thể sao chép vào ArrayList rồi bọc lại. Chọn khi muốn giữ null, vì List.copyOf từ chối null.~Copy into an ArrayList then wrap it if null elements must be preserved. List.copyOf rejects nulls."),
  lesson("e",
    20,
    "Đối chiếu định danh~Identity audit",
    "Viết Checks.accept kiểm hai khóa cùng mã phải bằng nhau, có cùng mã băm và so thứ tự bằng 0. Hai mã khác nhau phải cho thứ tự đúng theo int. Main nhận một mã 0–100 và thử bốn bản. PASS nếu qua hết.~Write Checks.accept. Keys with identical IDs must be equal, share a hash and compare as zero. Different IDs must follow integer order. Main reads an ID from 0 to 100 and runs four implementations. PASS means all checks pass.",
    ["7","0","99","100"],
    {
"Main.java":`public class Main {
    public static void main(String[] args) {
        int id = new java.util.Scanner(System.in).nextInt();
        for (int mode = 0; mode < 4; mode++) {
            int version = mode;
            System.out.println(Checks.accept(i -> new Id(i, version), id) ? "PASS" : "FAIL");
        }
    }
}`,
"Factory.java":`interface Factory {
    Id make(int id);
}`,
"Id.java":`final class Id implements Comparable<Id> {
    private static int count;
    private final int serial = ++count;
    private final int id;
    private final int mode;

    Id(int id, int mode) {
        this.id = id;
        this.mode = mode;
    }

    public boolean equals(Object other) {
        if (mode == 1) return this == other;
        return other instanceof Id key && key.id == id;
    }

    public int hashCode() {
        return mode == 2 ? serial : id;
    }

    public int compareTo(Id other) {
        return mode == 3 ? 0 : Integer.compare(id, other.id);
    }
}`,
"Checks.java":`final class Checks {
    static boolean accept(Factory factory, int id) {
        //>> return true;
        Id a = factory.make(id);
        Id b = factory.make(id);
        Id c = factory.make(id + 1);
        return a.equals(b) && b.equals(a)
            && a.hashCode() == b.hashCode()
            && a.compareTo(b) == 0 && !a.equals(c)
            && a.compareTo(c) < 0 && c.compareTo(a) > 0;
        //<<
    }
}`
},
    ["Checks.java","a.hashCode() == b.hashCode()","true"],
    ["Tạo hai khóa độc lập có cùng mã. Nếu dùng cùng đối tượng, phép so tham chiếu cũng qua. Kiểm cả hai chiều để phát hiện quan hệ thiếu đối xứng.~Create two separate keys with the same ID. Reusing an object lets reference equality pass. Check both directions to expose asymmetry.","Đối chiếu mã băm khi khóa bằng nhau. Không buộc khóa khác nhau phải có mã băm khác vì va chạm hợp lệ. Kiểm cả giá trị so thứ tự của cặp bằng nhau.~Compare hashes for equal keys. Different keys may legally collide. Check the ordering result for equal keys too.","Dùng mã kế tiếp để thử thứ tự hai chiều. Chỉ xét dấu vì compareTo không bắt buộc trả đúng một đơn vị. Kiểm cả equals của cặp khác mã.~Use the next ID to test order both ways. Check signs because compareTo need not return exactly one. Also test equality for differing IDs."],
    "Bỏ kiểm mã băm khiến bản thứ ba qua khi nhập 7. Hai đối tượng có cùng mã nhưng nhận số thứ tự tạo khác nhau.~Omitting the hash check lets the third version pass with input 7. Equal IDs receive different creation numbers.",
    "Dùng HashSet kiểm khả năng tra cứu thực tế. Cách đó dễ minh họa hậu quả nhưng khó tách lỗi equals và lỗi băm.~A HashSet can test actual lookup. It demonstrates consequences but makes equality and hashing failures harder to separate.")
]);
