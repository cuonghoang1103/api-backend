import { moduleOf } from './_chung.mjs';
import { exercise as ex, quiz, check } from './_mau.mjs';

export default moduleOf(import.meta.url, '12.2 JFR', 'JFR', [
  ex("r",
    14,
    "Trường trong sự kiện JFR~JFR event fields",
    "Nhóm trực đọc bản ghi JFR nhưng bảng hiển thị lẫn trường thời gian vào dữ liệu nghiệp vụ. Họ khó phân biệt số lượng kiện với thời lượng xử lý.~Operators inspect a JFR recording, but the table mixes timing fields with business data. They struggle to distinguish package counts from duration.",
    "Bạn nhập A, B hoặc C để chọn kiểu sự kiện. Hãy đọc mô tả trường do JFR cung cấp, loại các trường mặc định và trả tên còn lại theo thứ tự chữ cái. Main in danh sách đó.~Enter A, B or C to choose an event type. Read the JFR field descriptors, omit built-in fields and return the remaining names alphabetically. Main prints the list.",
    ["A","B","C"],
    {"Fields":"thực hiện names cho dữ liệu đã nhập~implements names for the submitted data"},
    {"Main.java":"import java.util.Scanner;\n\npublic class Main {\n    static final class Parcel extends jdk.jfr.Event {\n        String zone;\n        int count;\n    }\n\n    static final class Return extends jdk.jfr.Event {\n        int units;\n    }\n\n    static final class Delay extends jdk.jfr.Event {\n        int reason;\n        int code;\n    }\n\n    public static void main(String[] args) throws Exception {\n        Scanner in = new Scanner(System.in);\n        Class<? extends jdk.jfr.Event> kind = switch (in.next()) {\n            case \"A\" -> Parcel.class;\n            case \"B\" -> Return.class;\n            default -> Delay.class;\n        };\n        System.out.println(Fields.names(jdk.jfr.EventType.getEventType(kind)));\n    }\n}","Fields.java":"final class Fields {\n    static java.util.List<String> names(jdk.jfr.EventType type) throws Exception {\n        //>> return type.getFields().stream().map(f -> f.getName()).toList();\n        var builtIn = java.util.Set.of(\"startTime\", \"duration\", \"eventThread\", \"stackTrace\");\n        return type.getFields().stream()\n                .map(f -> f.getName())\n                .filter(name -> !builtIn.contains(name))\n                .sorted()\n                .toList();\n        //<<\n    }\n}"},
    ["Fields",".filter(name -> !builtIn.contains(name))",".filter(name -> builtIn.contains(name))"],
    "Sự kiện A khai báo zone và count. Sau khi sắp, count đứng trước zone.~Event A declares zone and count. Sorting puts count first.",
    ["Xem lớp con của Event trong Main.~Inspect the Event subclasses in Main.","So tên trường khai báo với danh sách mặc định.~Compare declared names with built-ins.","Lọc trước khi sắp xếp.~Filter before sorting.","Với A, danh sách chỉ giữ count và zone.~For A, only count and zone remain."],
    "Đảo điều kiện lọc chỉ giữ thông tin hệ thống.~Inverting the predicate keeps only system metadata.",
    "Có thể dùng danh sách cho phép khi giao diện chỉ hỗ trợ một số trường cố định.~Use an allowlist when the interface supports only fixed fields.",
    "Bài này đọc siêu dữ liệu JFR trên JDK 21. Không cần mở phiên ghi.~This reads JFR metadata on JDK 21. No recording is needed."),
]);
