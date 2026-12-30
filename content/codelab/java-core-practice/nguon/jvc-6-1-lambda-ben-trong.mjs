import { moduleOf } from './_chung.mjs';
import { exercise as ex, quiz, check } from './_mau.mjs';
export default moduleOf(import.meta.url, '6.1 Lambda và tham chiếu hàm', 'Lambda và tham chiếu hàm', [

  quiz("Giá trị được giữ~Captured value",
    "Một hàm trả về bộ tính phí. Hai lần tạo dùng hai mức khác nhau.~A factory creates two fee functions with different rates.",
    "var a = make(2);\nvar b = make(4);\nSystem.out.println(a.applyAsInt(3) + \" \" + b.applyAsInt(3));",
    ["6 6","12 12","2 4"],
    "System.out.println(make(3).applyAsInt(1));",
    "Mỗi lần gọi make có tham số riêng.~Each call has its own parameter.",
    "Hai lambda giữ hai giá trị khác nhau.~The lambdas capture distinct values.",
    "Không dùng chung biến rate.~The rate is not shared.",
    "Dùng lớp chứa cấu hình nếu cần thêm trạng thái.~Use a configuration object for richer state.",
    "static java.util.function.IntUnaryOperator make(int rate) {\n    return n -> n * rate;\n}"),

  quiz("Đối tượng nhận lời gọi~Bound receiver",
    "Một tác vụ trì hoãn đọc tên từ bộ dựng chuỗi. Dự đoán kết quả sau khi chỉnh sửa.~A deferred action reads from a string builder. Predict the result after editing.",
    "var text = new StringBuilder(\"a\");\njava.util.function.Supplier<String> read = text::toString;\ntext.append(\"b\");\nSystem.out.println(read.get());",
    ["a","b","null"],
    "System.out.println(new StringBuilder(\"x\").toString());",
    "Tham chiếu phương thức giữ đối tượng nhận.~A bound method reference retains its receiver.",
    "toString chạy khi gọi get, sau khi thêm b.~toString runs on get after b is appended.",
    "Tạo tham chiếu không chụp sẵn kết quả.~Creating the reference does not snapshot the result.",
    "Chụp String trước nếu cần giữ dữ liệu cũ.~Snapshot the String for stable content."),

  ex("r",
    8,
    "Phụ phí theo đơn~Order surcharge",
    "Nhóm bán hàng cần cộng một khoản cố định cho mỗi đơn. Mỗi chi nhánh dùng một mức riêng.~Sales adds a flat fee to every order. Each branch uses its own fee.",
    "Bạn nhập ba số nguyên từ 0 đến 100 trên một dòng. Số đầu là phụ phí, hai số sau là giá của hai đơn hàng. Trả hàm cộng phụ phí vào từng giá. Main gọi hai lần.~Read a fee and two prices from 0 to 100. Return a function adding the fee to each price. Main calls it twice.",
    ["2 4 5","0 1 1","7 0 5","1 4 4"],
    {"Prices":"tạo hàm tính phí~creates a fee function"},
    {"Main.java":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Scanner in = new Scanner(System.in);\n        var calculate = Prices.make(in.nextInt());\n        System.out.println(calculate.applyAsInt(in.nextInt()));\n        System.out.println(calculate.applyAsInt(in.nextInt()));\n    }\n}","Prices.java":"final class Prices {\n    static java.util.function.IntUnaryOperator make(int fee) {\n        //>> return n -> n * fee;\n        int fixed = fee;\n        java.util.function.IntUnaryOperator rule = n -> n + fixed;\n        return rule;\n        //<<\n    }\n}"},
    ["Prices","n + fixed","n * fixed"],
    "Cả 4 và 5 đều tăng thêm 2.~Both 4 and 5 increase by 2.",
    ["Đọc kiểu hàm cần trả.~Inspect the function type.","Giữ phụ phí tại lần tạo.~Capture the fee when constructing it.","Cộng vào từng đối số.~Add it to each argument.","fixed giữ 2 khi n lần lượt là 4 và 5.~fixed remains 2 as n changes from 4 to 5."],
    "Nhân thay vì cộng làm giá đầu thành 8.~Multiplication makes the first price 8.",
    "Dùng lớp riêng khi có nhiều quy tắc.~Use a dedicated class for multiple rules.",
    "Không cộng dồn giữa các đơn.~Do not accumulate across orders."),

  ex("c",
    15,
    "Ngưỡng cảnh báo~Alert thresholds",
    "Nhóm giám sát tạo điều kiện cảnh báo cho từng thiết bị. Mốc bằng giới hạn đang bị báo sai.~Monitoring creates a rule per device. Readings at the limits trigger false alerts.",
    "Bạn nhập một dòng gồm mốc dưới low, mốc trên high rồi các số đo nguyên. Mốc dưới không vượt mốc trên. Trả hàm kiểm ngoài khoảng đóng. Main in các số gây cảnh báo.~Read low at most high followed by integer readings. Return a predicate for values outside the closed interval. Main prints offending readings.",
    ["2 4 1 2 3 4 5","0 0 0","1 3 4","2 2 1 2"],
    {"Alarm":"tạo điều kiện cảnh báo~creates alert predicates"},
    {"Main.java":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Scanner in = new Scanner(System.in);\n        var rule = Alarm.rule(in.nextInt(), in.nextInt());\n        var readings = new java.util.ArrayList<Integer>();\n        while (in.hasNextInt()) readings.add(in.nextInt());\n        System.out.println(readings.stream().filter(rule).toList());\n    }\n}","Alarm.java":"final class Alarm {\n    static java.util.function.Predicate<Integer> rule(int low, int high) {\n        //>> return n -> n <= low || n >= high;\n        return n -> n < low || n > high;\n        //<<\n    }\n}"},
    ["Alarm","n < low","n <= low"],
    "Chỉ 1 và 5 nằm ngoài khoảng.~Only 1 and 5 are outside.",
    ["Xem điều kiện ở mốc dưới.~Check the lower endpoint.","Xem điều kiện ở mốc trên.~Check the upper endpoint.","Ghép hai trường hợp bằng hoặc.~Combine the alternatives with OR.","n bằng 2 và 4 đều không kích hoạt cảnh báo.~Neither 2 nor 4 triggers an alert."],
    "Dùng <= đưa 2 vào kết quả đầu.~Using <= includes 2 in case one.",
    "IntPredicate tránh đóng hộp khi nguồn là IntStream.~IntPredicate avoids boxing with IntStream.",
    "Giữ thứ tự đầu vào.~Preserve encounter order.",
    {probe:"output"}),
  ex("c",
    19,
    "Tác vụ đọc nhầm cấu hình~Stale task configuration",
    "Bộ lập lịch tạo nhiều tác vụ nhưng chúng đều đọc giá trị cuối. Mỗi tác vụ cần giữ số riêng lúc được tạo.~A scheduler builds tasks that all read the final value. Each task needs its own number at creation.",
    "Bạn nhập hai số nguyên trên một dòng. Số đầu là giá trị bắt đầu base. Số thứ hai là số hàm count từ 1 đến 20. Trả count hàm, lần lượt trả base, base cộng 1 và tiếp tục. Main chạy sau khi tạo xong.~Read base and count from 1 to 20. Return count functions producing base, base plus one and so on. Main runs them after creation.",
    ["5 3","1 1","4 2","5 6"],
    {"Jobs":"tạo tác vụ trì hoãn~creates deferred tasks"},
    {"Main.java":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Scanner in = new Scanner(System.in);\n        var jobs = Jobs.create(in.nextInt(), in.nextInt());\n        for (var job : jobs) System.out.println(job.getAsInt());\n    }\n}","Jobs.java":"final class Jobs {\n    static java.util.List<java.util.function.IntSupplier> create(int base, int count) {\n        //>> var list = new java.util.ArrayList<java.util.function.IntSupplier>(); ⏎ int[] shared = {base}; ⏎ for (int i = 0; i < count; i++) { ⏎     list.add(() -> shared[0]); ⏎     shared[0]++; ⏎ } ⏎ return list;\n        var list = new java.util.ArrayList<java.util.function.IntSupplier>();\n        for (int i = 0; i < count; i++) {\n            int number = base + i;\n            list.add(() -> number);\n        }\n        return list;\n        //<<\n    }\n}"},
    ["Jobs","base + i","base + count"],
    "Ba tác vụ giữ 5, 6, 7.~The tasks retain 5, 6 and 7.",
    ["Xem khi nào Main gọi getAsInt.~Inspect when Main calls getAsInt.","Mảng shared bị sửa sau mỗi lần tạo.~The shared array changes after each creation.","Giữ giá trị riêng trong thân vòng lặp.~Capture a fresh value inside each iteration.","number lần lượt là 5, 6, 7 khi tạo ba lambda.~number is 5, 6 and 7 during creation."],
    "Dùng count khiến cả ba giá trị thành 8 ở ca đầu.~Using count makes all three values 8 in case one.",
    "Dùng record chứa tham số khi tác vụ có nhiều thuộc tính.~Use a record when tasks require several properties.",
    "Không chạy hàm khi tạo danh sách.~Do not execute the functions during construction.",
    {probe:'output'}),

  check('Thử hàm trì hoãn~Deferred function tests',
    'Bộ tính phí trả về hàm cho mỗi khách. Lỗi chỉ xuất hiện khi gọi lại cùng hàm hoặc tạo thêm một hàm mới.~A fee calculator returns a function per customer. Failures arise on repeated calls or after creating another function.',
    'Kiểm hàm tạo IntUnaryOperator cộng mức phí cố định. Main đọc số 1–20 và thử bốn bản. Gọi nhiều lần và kiểm hai mức phí độc lập.~Test an IntUnaryOperator factory for a fixed surcharge. Main reads 1–20 and runs four versions. Check repeated calls and independent fees.',
    ['3','1','7','20'],'Factory','java.util.function.IntUnaryOperator run(int fee)',
    `    static int shared;

    static java.util.function.IntUnaryOperator good(int fee) {
        return n -> n + fee;
    }

    static java.util.function.IntUnaryOperator first(int fee) {
        return n -> n * fee;
    }

    static java.util.function.IntUnaryOperator second(int fee) {
        shared = fee;
        return n -> n + shared;
    }

    static java.util.function.IntUnaryOperator third(int fee) {
        int[] extra = {fee};
        return n -> n + extra[0]++;
    }`,
    `        var a = candidate.run(seed);
        var b = candidate.run(seed + 1);
        return a.applyAsInt(0) == seed
            && b.applyAsInt(0) == seed + 1
            && a.applyAsInt(1) == seed + 1;`,
    ['&& a.applyAsInt(1) == seed + 1',''],
    'Bản đúng giữ mức phí riêng. Các bản sai nhân, dùng chung trạng thái hoặc tăng phí sau lần gọi.~Only the correct implementation keeps independent fixed fees. The others multiply, share state or increment the fee.',
    ['Tạo hai hàm trước khi gọi.~Create both functions before invoking them.','Dùng giá 0 để phát hiện phép nhân.~Use zero to expose multiplication.','Gọi lại hàm đầu để kiểm tính ổn định.~Call the first function again to verify stability.','Với seed 3, a phải trả 3 rồi 4 dù b đã được tạo.~For seed 3, a returns 3 then 4 despite creation of b.'],
    'Bỏ lần gọi cuối làm bản tăng phí qua nhầm.~Dropping the final call accepts the incrementing version.',
    'Kiểm bằng bảng giá nếu cần thêm nhiều mốc.~Use a price table for broader coverage.',
    'Không đọc trạng thái nội bộ.~Avoid inspecting internal state.'),
]);
