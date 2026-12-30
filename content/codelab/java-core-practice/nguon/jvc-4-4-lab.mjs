import { moduleOf } from './_chung.mjs';
import { exercise as ex } from './_mau.mjs';
export default moduleOf(import.meta.url, '4.4 Lab · Ghi vết dịch vụ', 'Lab · Ghi vết dịch vụ', [

  ex("lab",
    85,
    "Bảng kiểm toán dịch vụ~Service audit board",
    "Dịch vụ kho có thao tác đọc và ghi. Nhóm hỗ trợ cần đếm thao tác ghi theo tên nghiệp vụ nhưng không muốn sửa lớp kho.~A warehouse service reads and writes stock. Support needs counts by business action without modifying the store.",
    "Bước 1 kiểm nhãn trên giao diện Stock. Bước 2 tạo proxy chuyển lời gọi và đếm theo nhãn. Bước 3 in báo cáo theo tên tăng dần. Bạn nhập các lệnh trên một dòng, cách nhau bằng dấu cách. Sau ADD và TAKE, bạn ghi số lượng. Các lệnh GET và REPORT không có tham số. Số từ 0–100. In số dư sau mỗi lệnh nghiệp vụ. REPORT in bảng số lượt, kể cả lượt lấy thất bại. Chạy lần lượt từng bước với Main.~First inspect Stock interface labels. Build a forwarding proxy that counts by label. Finally report counts by ascending name. Enter ADD n, TAKE n, GET or REPORT. Amounts are 0–100. Print the balance after each business call. REPORT prints counts including unsuccessful withdrawals. Run each stage with Main.",
    ["ADD 3 GET TAKE 4 REPORT","GET REPORT","ADD 1 ADD 2 TAKE 1 REPORT","REPORT TAKE 1 REPORT"],
    {"Stock":"khai báo thao tác~declares operations","Warehouse":"giữ số dư~stores the balance","Audit":"tạo đại diện~creates the proxy","Ledger":"ghi lượt gọi~records calls"},
    {
"Main.java":`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        var in = new Scanner(System.in);
        var ledger = new Ledger();
        Stock stock = Audit.wrap(new Warehouse(), ledger);
        while (in.hasNext()) {
            switch (in.next()) {
                case "ADD" -> System.out.println(stock.add(in.nextInt()));
                case "TAKE" -> System.out.println(stock.take(in.nextInt()));
                case "GET" -> System.out.println(stock.get());
                case "REPORT" -> System.out.println(ledger.report());
            }
        }
    }
}`,
"Label.java":`@java.lang.annotation.Retention(java.lang.annotation.RetentionPolicy.RUNTIME)
@interface Label {
    String value();
}`,
"Stock.java":`interface Stock {
    @Label("in")
    int add(int n);

    @Label("out")
    int take(int n);

    int get();
}`,
"Warehouse.java":`final class Warehouse implements Stock {
    private int balance;

    public int add(int n) {
        balance += n;
        return balance;
    }

    public int take(int n) {
        if (n <= balance) balance -= n;
        return balance;
    }

    public int get() {
        return balance;
    }
}`,
"Audit.java":`import java.lang.reflect.Proxy;

final class Audit {
    static Stock wrap(Stock target, Ledger ledger) {
        //>> return target;
        return (Stock) Proxy.newProxyInstance(Stock.class.getClassLoader(),
            new Class<?>[]{Stock.class}, (proxy, method, args) -> {
                if (method.isAnnotationPresent(Label.class)) {
                    ledger.add(method.getAnnotation(Label.class).value());
                }
                return method.invoke(target, args);
            });
        //<<
    }
}`,
"Ledger.java":`import java.util.TreeMap;

final class Ledger {
    private final TreeMap<String, Integer> counts = new TreeMap<>();

    void add(String name) {
        //>> // TODO
        counts.merge(name, 1, Integer::sum);
        //<<
    }

    String report() {
        return counts.toString();
    }
}`
},
    ["Audit","method.isAnnotationPresent(Label.class)","true"],
    "ADD và TAKE đều được đếm. GET chỉ đọc. Lấy 4 thất bại nên số dư vẫn là 3.~ADD and TAKE count, while GET only reads. The failed withdrawal leaves the balance at 3.",
    ["Tìm nhãn trên giao diện. Phương thức được proxy nhận là phương thức của Stock.~Inspect interface labels. The proxy receives Stock methods.","Tách số lượt khỏi kết quả nghiệp vụ. Ghi lượt trước khi chuyển lời gọi.~Separate attempt counts from outcomes. Record before forwarding.","Dùng bảng cây để tên luôn có thứ tự. REPORT đọc bảng mà không thay đổi nó.~Use a tree map for ordered names. REPORT reads without modifying the counts.","Khi TAKE 4 chạy, balance vẫn là 3 nhưng số lượt out tăng lên 1.~On TAKE 4, balance remains 3 while out rises to one."],
    "Đếm mọi hàm khiến GET gây lỗi khi đọc nhãn ở ca đầu.~Counting every method crashes on GET in the first case.",
    "Dùng lớp bọc nếu muốn kiểm kiểu ngay khi biên dịch.~Choose a wrapper for compile-time checking.",
    "Chỉ ghi thao tác có nhãn, kể cả khi không đổi số dư.~Count annotated calls even when balance stays unchanged."),

]);
