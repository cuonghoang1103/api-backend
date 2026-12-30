import { moduleOf } from './_chung.mjs';
import { exercise as ex } from './_mau.mjs';
export default moduleOf(import.meta.url, '1.6 Lab · JVM', 'JVM · Diagnostics', [

  ex("lab",
    70,
    "Bộ dò lớp tiện ích~Plugin class probe",
    "Nhóm triển khai cần biết lớp nào được nạp và lúc nào bắt đầu khởi tạo. Chạy thử tất cả tiện ích lúc khởi động gây tác dụng phụ ngay cả với lớp chưa dùng.~A deployment team needs to distinguish class loading from initialization. Starting every plugin triggers side effects even for unused classes.",
    "Bước 1 dùng Class.forName để dò lớp không khởi tạo. Bước 2 thêm START để khởi tạo. Bước 3 báo bộ nạp và số lần khởi tạo. Bạn nhập các cặp trên một dòng. Mỗi cặp gồm lệnh PROBE hoặc START và một tên lớp trong số Main, Plugin, java.lang.String hoặc missing.X. In BOOT, APP hoặc MISSING sau mỗi lệnh, cuối cùng in số lần Plugin chạy khối static.~First probe with Class.forName without initializing. Add START to initialize, then report loader and initialization count. Read PROBE or START paired with Main, Plugin, java.lang.String or missing.X. Print BOOT, APP or MISSING after each command, then the number of Plugin static initializations.",
    ["PROBE Plugin START Plugin START Plugin","PROBE java.lang.String PROBE missing.X","PROBE Plugin PROBE Main","START missing.X START Plugin"],
    {"Probe":"nạp lớp~loads classes","Origin":"phân loại bộ nạp~classifies loaders","Plugin":"ghi nhận khởi tạo~records initialization","Counter":"đếm số lần~counts initializations"},
    {
"Main.java":`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        while (in.hasNext()) {
            boolean start = in.next().equals("START");
            System.out.println(Probe.inspect(in.next(), start));
        }
        System.out.println(Counter.runs);
    }
}`,
"Probe.java":`final class Probe {
    static String inspect(String name, boolean start) {
        //>> return "MISSING";
        try {
            Class<?> type = Class.forName(name, start, Probe.class.getClassLoader());
            return Origin.of(type);
        } catch (ClassNotFoundException missing) {
            return "MISSING";
        }
        //<<
    }
}`,
"Origin.java":`final class Origin {
    static String of(Class<?> type) {
        //>> return "APP";
        return type.getClassLoader() == null ? "BOOT" : "APP";
        //<<
    }
}`,
"Plugin.java":`final class Plugin {
    static {
        Counter.runs++;
    }
}`,
"Counter.java":`final class Counter {
    static int runs;
}`
},
    ["Probe","name, start","name, true"],
    "Plugin được dò một lần, khởi tạo một lần dù có hai lệnh START.~Plugin is probed once and initialized just once despite two START commands.",
    ["Dùng cờ boolean để phân biệt hai tác vụ.~Use a boolean to distinguish operations.","Bắt riêng lỗi thiếu lớp để lệnh sau vẫn chạy.~Catch missing classes so later commands continue.","Đếm trong khối static để thấy hành vi JVM thật.~Count inside the static block to observe JVM behavior.","Counter.runs còn 0 sau PROBE, tăng lên 1 ở START đầu rồi giữ nguyên.~Counter.runs stays zero after PROBE, rises to one at the first START and stays there."],
    "Luôn khởi tạo làm ca chỉ dò Plugin báo 1 thay vì 0.~Always initializing yields one instead of zero in the probe-only case.",
    "Nạp bằng bộ nạp riêng nếu cần cô lập tiện ích. Khi đó cùng tên có thể có nhiều danh tính.~Use separate loaders for isolation. The same name can then identify different classes.",
    "Không truy cập trường static của Plugin khi chỉ dò.~Avoid accessing Plugin static fields during probing."),

]);
