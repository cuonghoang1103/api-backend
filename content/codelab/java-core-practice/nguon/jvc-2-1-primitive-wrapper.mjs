import { lesson, tests } from './_bai.mjs';
import { moduleOf, q } from './_chung.mjs';

import { quick } from './_mau.mjs';
export default moduleOf(import.meta.url, '2.1 Kiểu nguyên thủy và lớp bọc', 'Numeric conversions', [
  q('Tín hiệu đặc biệt~Special readings',
    'Một cảm biến trả NaN khi không có số đo. Dịch vụ dùng hai cách so sánh.~A sensor returns NaN for a missing reading. The service uses two comparisons.',
    'double x = Double.NaN;\nSystem.out.println((x==x)+" "+Double.valueOf(x).equals(x));',
    ['true true','false false','true false'],
    'Phép == trên double coi NaN khác mọi giá trị.~Primitive double equality treats NaN as unequal to everything. / Double.equals coi các NaN bằng nhau để giữ hợp đồng equals.~Double.equals treats NaN values as equal to preserve the equality contract.',
    'Lớp bọc không dùng cùng quy tắc với == trên số thực.~Wrapper equality differs from primitive equality.',
    'Dùng Double.isNaN để kiểm tra trực tiếp. Cần tách xử lý số thường.~Use Double.isNaN for an explicit check. Ordinary numbers need separate handling.',
    {sample:"double x=1.5; System.out.println(x==x);"}),
  q('Số không của bộ đo~Signed zero',
    'Nhóm thấy hai khóa số không trong báo cáo HashSet. Hãy giải thích.~A report shows two zero keys in a HashSet. Explain why.',
    'double a = -0.0, b = 0.0;\nvar values = new HashSet<Double>();\nvalues.add(a); values.add(b);\nSystem.out.println((a==b)+" "+values.size());',
    ['true 1','false 2','false 1'],
    'Hai số không bằng nhau theo phép == của double.~Primitive double equality equates both zeros. / Double.equals phân biệt bit dấu của số không, nên tập giữ hai phần tử.~Double.equals distinguishes the sign bit of zero, so the set retains both.',
    'HashSet không áp dụng == trên double.~HashSet does not apply primitive double equality.',
    'Chuẩn hóa cả hai về 0.0 trước khi thêm nếu không cần biết hướng.~Normalize both to 0.0 before insertion if direction is irrelevant.',
    {sample:"System.out.println(Double.compare(-0.0,0.0));"}),
  quick("Số đo thiếu~Absent readings",
    "Cảm biến gửi ô trống khi mất tín hiệu. Bộ đếm hiện dừng cả lô khi gặp ô đó.~A sensor sends a missing reading on signal loss. The counter currently stops the whole batch.",
    "Bạn nhập một dòng gồm các số nguyên hoặc ký hiệu NA, cách nhau bằng dấu cách. Đếm số giá trị dương trong mảng Integer, bỏ qua null. In số đếm.~Read ints or NA. Count positive elements in the Integer array, skipping nulls. Print the count.",
    ["NA 4 -2 0 8","0 NA","-1 -2","NA 1"],
    "Readings",
    "đếm mẫu dương~counts positive samples",
    "        var data = new java.util.ArrayList<Integer>();\n        while (in.hasNext()) {\n            String value = in.next();\n            data.add(value.equals(\"NA\") ? null : Integer.valueOf(value));\n        }\n        System.out.println(Readings.count(data.toArray(Integer[]::new)));",
    "final class Readings {\n    static int count(Integer[] data) {\n        //>> int hits = 0; ⏎ for (Integer value : data) { ⏎     if (value > 0) hits++; ⏎ } ⏎ return hits;\n        int hits = 0;\n        for (Integer value : data) {\n            if (value != null && value > 0) hits++;\n        }\n        return hits;\n        //<<\n    }\n}",
    ["value > 0","value >= 0"],
    "Chỉ 4 và 8 dương, nên có hai mẫu.~Only 4 and 8 are positive, giving two samples.",
    ["Xem cách Main biến NA thành null.~See how Main maps NA to null.","Dùng Integer để giữ ô trống khi duyệt.~Iterate with Integer to preserve missing slots.","Kiểm null trước phép so số.~Check for null before comparing numerically.","hits tăng ở 4 và 8, đứng yên ở 0.~hits increases at 4 and 8 and stays unchanged at zero."],
    "Dùng >= đếm cả 0 ở ca đầu.~Using >= counts zero in the first case.",
    "Có thể lọc bằng stream khi đã có chuỗi xử lý.~A stream filter fits an existing pipeline.",
    "Mảng có thể toàn ô thiếu.~All slots may be missing.", {kind:'c',probe:'trace'}),
  lesson('a', 18, 'Số dư hạn mức~Rate limiter balance',
    'Bộ giới hạn bắt đầu đầy. Hoàn thiện Budget. take trừ và trả true nếu đủ, kể cả 0. Nếu thiếu giữ nguyên và trả false. refill nạp tới trần. Nhập sức chứa rồi các cặp T hoặc R và số lượng. Tất cả là long không âm. Main in trạng thái và số dư sau mỗi lệnh.~Complete Budget for a rate limiter starting full. take deducts and returns true if affordable, including zero. Otherwise leave it alone and return false. refill adds up to capacity. Input is capacity followed by T or R and amount pairs. All numbers are nonnegative longs. Main prints status and balance after each command.',
    ['10 T 7 T 5 R 9','0 T 0 R 3','9223372036854775807 T 2 R 8','1 T 1 T 1 R 0'],
    {'Main.java':`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Budget budget = new Budget(in.nextLong());
        while (in.hasNext()) {
            String op = in.next();
            long amount = in.nextLong();
            boolean ok = true;
            if (op.equals("T")) {
                ok = budget.take(amount);
            } else {
                budget.refill(amount);
            }
            System.out.println(ok + " " + budget.remaining());
        }
    }
}`,
     'Budget.java':`final class Budget {
    private final long capacity;
    private long left;

    Budget(long capacity) {
        this.capacity = capacity;
        left = capacity;
    }

    boolean take(long amount) {
        //>> return false;
        if (amount > left) return false;
        left -= amount;
        return true;
        //<<
    }

    void refill(long amount) {
        //>> // TODO
        left += Math.min(amount, capacity - left);
        //<<
    }

    long remaining() {
        return left;
    }
}`},
    ['Budget.java','left += Math.min(amount, capacity - left);','left = Math.min(capacity, left + amount);'],
    ['Đọc hàm tạo. Số dư khởi đầu bằng sức chứa. Đặt bất biến cho lớp, tức điều luôn đúng sau mỗi lời gọi. Số dư nằm giữa 0 và sức chứa.~Read the constructor. The balance starts at capacity. Establish an invariant, a condition true after every call. The balance must stay between zero and capacity.',
     'Kiểm tra trước khi trừ. Khi thiếu, lần nạp tiếp theo vẫn phải thấy số dư trước yêu cầu bị từ chối. Phép trừ chỉ chạy khi kết quả không âm.~Check before deducting. On failure the next refill must see the balance from before the rejected request. Subtract only when the result is nonnegative.',
     'Tính chỗ trống trước khi cộng. Phần nạp tối đa bằng khoảng trống nên tổng mới luôn vừa long. Khi sức chứa bằng 0, chỉ yêu cầu lấy 0 mới thành công.~Compute spare capacity before adding. The refill cannot exceed that space, so the new total fits in long. With zero capacity only a zero withdrawal succeeds.'],
    'Chặn sau khi cộng trượt ca ẩn Long.MAX_VALUE. Sau khi dùng 2, nạp 8 làm tổng tạm tràn âm trước khi Math.min chạy.~Clamping after addition fails the hidden Long.MAX_VALUE case. After spending two, adding eight wraps negative before Math.min runs.',
    'Có thể so amount với khoảng trống và gán thẳng capacity khi đủ. Nhánh riêng hợp khi cần đếm số lần chạm trần.~Compare amount with spare capacity and assign capacity directly when full. An explicit branch helps when counting saturation events.',
    {focus:'amount > left\nleft += Math.min'}),
  lesson('e', 20, 'Điểm chưa nhập~Missing scores',
    'Viết Checks.accept để kiểm tổng long của Integer[]. Bỏ null, mảng rỗng cho 0, không sửa mảng. Main đọc một int làm điểm thử, gọi bộ kiểm với một bản đúng và ba bản lỗi. PASS nghĩa là bản đó qua mọi phép thử. Coi ngoại lệ là lỗi.~Write Checks.accept to test a long sum of Integer[]. Skip null, return zero for empty arrays and preserve input. Main reads one int as a test score and runs your suite against one correct and three faulty implementations. PASS means all checks passed. Treat exceptions as failures.',
    ['9','-8','0','2147483647'],
    tests('Total','long run(Integer[] values)',[
      'long total = 0;\n        for (Integer x : values) if (x != null) total += x;\n        return total;',
      'long total = 0;\n        for (int x : values) total += x;\n        return total;',
      'int total = 0;\n        for (Integer x : values) if (x != null) total += x;\n        return total;',
      'return values.length == 0 ? -1 : version0(values);'
    ],`        try {
            if (candidate.run(new Integer[0]) != 0) return false;
            Integer[] data = {seed, null, 2};
            if (candidate.run(data) != (long) seed + 2) return false;
            if (!java.util.Arrays.equals(data, new Integer[]{seed, null, 2})) return false;
            return candidate.run(new Integer[]{Integer.MAX_VALUE, 1}) == 2147483648L;
        } catch (RuntimeException failure) {
            return false;
        }`, null),
    ['Checks.java','if (candidate.run(new Integer[0]) != 0) return false;',''],
    ['Đọc hợp đồng trước khi xem các bản cài đặt. Chọn đầu vào cho từng quy tắc. Mảng rỗng kiểm giá trị khởi đầu của tổng.~Start from the contract before inspecting implementations. Pick an input for each rule. An empty array tests the initial value of the accumulator.',
     'Đặt null giữa hai điểm để phát hiện dừng sớm và lỗi tự mở hộp. Vòng lặp int tự lấy số từ Integer. Ô trống khiến thao tác này ném ngoại lệ.~Place null between two scores to catch early termination and unboxing. An int loop extracts numbers from Integer objects. A missing slot makes that conversion throw.',
     'So dữ liệu sau lần gọi với mảng mới. Sau đó cộng số lớn nhất với một để buộc kết quả vượt giới hạn int. Bắt ngoại lệ quanh toàn bộ phép thử để Main còn chạy tiếp.~Compare the array after the call against fresh data. Then add one to the maximum int to exceed the int range. Catch exceptions around the suite so Main can continue.'],
    'Bỏ ca rỗng làm bản thứ tư qua nhầm ngay với đầu vào 9. Nó chỉ sai khi không có phần tử.~Skipping the empty case lets the fourth version pass even with input 9. It fails only on empty arrays.',
    'Sinh nhiều mảng và so với tổng BigInteger để mở rộng độ phủ. Giữ các ca nhỏ để dễ xác định nguyên nhân.~Generate arrays and compare with BigInteger sums for broader coverage. Retain small cases for quick diagnosis.',
    {focus:'candidate.run(data)\nInteger.MAX_VALUE'}),
  lesson('c', 16, 'Dung lượng âm~Negative storage totals',
    'Dịch vụ lưu trữ báo tổng âm. Đọc javap, bản tháo mã JVM của Charge. Mỗi dòng nhập là số khối và số byte mỗi khối, hai int không âm. In tổng byte long của cả lô. Tổng vừa long. Sửa phép tính trong Charge.~A storage service reports negative totals. Inspect javap, the JVM disassembly of Charge. Each line supplies two nonnegative ints, block count and bytes per block. Print the batch total as a long. The total fits in long. Repair Charge.',
    ['50000 50000\n1 7','2 16\n3 4','2147483647 2','0 9\n65536 65536'],
    {'Main.java':`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Ledger ledger = new Ledger();
        while (in.hasNextInt()) {
            ledger.add(new Charge(in.nextInt(), in.nextInt()));
        }
        System.out.println(ledger.total());
    }
}`,
     'Ledger.java':`final class Ledger {
    private long total;

    void add(Charge charge) {
        total += charge.bytes();
    }

    long total() {
        return total;
    }
}`,
     'Charge.java':`record Charge(int blocks, int width) {
    long bytes() {
        //>> return blocks * width;
        return (long) blocks * width;
        //<<
    }
}`},
    ['Charge.java','(long) blocks * width','(long) (blocks * width)'],
    ['Theo đường đi từ Ledger.add đến Charge.bytes. Biến tổng đã là long. Xem kiểu của phép nhân trước khi đọc kiểu trả về.~Follow Ledger.add into Charge.bytes. The accumulator is already long. Inspect the multiplication before looking at the return type.',
     'Tìm imul trong javap. Lệnh này nhân hai số 32 bit. i2l đứng sau nên chỉ mở rộng kết quả đã bị cắt. Hai số 50000 tạo tích lớn hơn giới hạn int.~Find imul in the disassembly. It multiplies two 32-bit values. The following i2l widens the already truncated result. Two factors of 50000 exceed the int limit.',
     'Đổi một toán hạng trước khi nhân. Java nâng toán hạng còn lại lên long. Biên dịch lại và tìm lmul để kiểm chứng. Sau đó xem Ledger có cộng đúng khoản nhỏ cuối cùng không.~Widen one operand before multiplication. Java promotes the other operand to long. Recompile and look for lmul to confirm the change. Then check that Ledger adds the final small charge.'],
    'Ép cả biểu thức trong ngoặc sang long vẫn trượt ca đầu. Hai số 65536 còn cho tích int bằng 0, làm mất cả khoản.~Casting the parenthesized product fails the first case. Two factors of 65536 even produce zero in int arithmetic, losing an entire charge.',
    'Math.multiplyExact phù hợp khi cần phát hiện tràn và hủy giao dịch. Phải chọn bản nhận long. Ở đây hai int không âm luôn có tích vừa long.~Math.multiplyExact suits transactions that must abort on overflow. Select the long overload. Here two nonnegative ints always have a product that fits in long.',
    {probe:'Charge'})
]);
