import { moduleOf } from './_chung.mjs';
import { exercise as ex } from './_mau.mjs';
export default moduleOf(import.meta.url, '0.2 Lab · Kiểm chứng', 'JDK · Class files', [

  ex("lab",
    65,
    "Kiểm kê tệp lớp~Class inventory",
    "Nhóm phát hành muốn biết tệp nào có thể chạy trên máy cũ. Một bản dựng dùng thư viện mới hơn khiến dịch vụ dừng khi nạp lớp.~A release team needs to identify files that run on older hosts. A newer dependency stops the service during class loading.",
    "Bước 1 đọc phần đầu của tệp lớp thật qua Class.getResourceAsStream. Kiểm dấu CAFEBABE và đọc hai số phiên bản không dấu. Bước 2 nhập bản Java đích 8–21 rồi các tên String, Main, Entry. In tên, bản chính, bản phụ và OK nếu bản chính không vượt đích cộng 44, NEW nếu vượt. Bước 3 in số tệp NEW.~First read real class headers through Class.getResourceAsStream. Check CAFEBABE and read unsigned versions. Then enter a target release from 8–21 followed by String, Main or Entry. Print name, major, minor and OK if major is at most target plus 44, NEW otherwise. Finally print the NEW count.",
    ["17 String Main","21 Entry","8 Main String Entry","21 Main"],
    {"Header":"đọc phần đầu~reads class headers","Catalog":"chọn lớp~selects classes","Report":"đếm tệp mới~counts newer files"},
    {
"Main.java":`import java.util.Scanner;

public class Main {
    public static void main(String[] args) throws Exception {
        Scanner in = new Scanner(System.in);
        Report report = new Report(in.nextInt());
        while (in.hasNext()) {
            String name = in.next();
            report.add(name, Header.read(Catalog.lookup(name)));
        }
        System.out.println(report.count);
    }
}`,
"Catalog.java":`final class Catalog {
    static Class<?> lookup(String name) {
        return switch (name) {
            case "String" -> String.class;
            case "Entry" -> java.util.Map.Entry.class;
            default -> Main.class;
        };
    }
}`,
"Header.java":`import java.io.DataInputStream;
import java.io.IOException;

record Header(int major, int minor) {
    static Header read(Class<?> type) throws IOException {
        String name = "/" + type.getName().replace('.', '/') + ".class";
        try (var input = new DataInputStream(type.getResourceAsStream(name))) {
            if (input.readInt() != 0xCAFEBABE) throw new IOException();
            //>> return new Header(0, 0);
            int minor = input.readUnsignedShort();
            int major = input.readUnsignedShort();
            return new Header(major, minor);
            //<<
        }
    }
}`,
"Report.java":`final class Report {
    private final int limit;
    int count;

    Report(int release) {
        limit = release + 44;
    }

    void add(String name, Header header) {
        //>> System.out.println(name);
        boolean newer = header.major() > limit;
        if (newer) count++;
        System.out.println(name + " " + header.major() + " " + header.minor()
            + " " + (newer ? "NEW" : "OK"));
        //<<
    }
}`
},
    ["Header","new Header(major, minor)","new Header(minor, major)"],
    "Các lớp trên máy thử dùng định dạng 65. Java 17 chỉ hỗ trợ đến 61.~These classes use major 65 on this machine. Java 17 supports up to 61.",
    ["Dùng tên nhị phân để tìm đúng tài nguyên lớp lồng.~Use binary names to locate nested classes.","Đọc bốn byte dấu, rồi bản phụ trước bản chính.~Read the four-byte marker, then minor before major.","So với giới hạn đích và cập nhật bộ đếm.~Compare against the target and update the counter.","Ở ca đầu, limit là 61 và count tăng hai lần.~In the first case limit is 61 and count increases twice."],
    "Đọc hai trường ngược khiến bản chính thành 0 ở ca đầu.~Reversing the version fields gives major zero in case one.",
    "Dùng javap -v khi cần xem thêm bảng hằng.~Use javap -v to inspect the constant pool too.",
    "Tệp đang chạy được biên dịch bằng JDK 21. Chỉ kiểm định dạng, chưa kiểm phụ thuộc.~Use JDK 21. The check covers format alone, not dependencies.",
    {focus:'readUnsignedShort'}),

]);
