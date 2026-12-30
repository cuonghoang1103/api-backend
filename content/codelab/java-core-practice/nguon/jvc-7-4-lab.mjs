import { moduleOf } from './_chung.mjs';
import { exercise as ex, quiz } from './_mau.mjs';

export default moduleOf(import.meta.url, '7.4 Lab · Kiểm kê module', 'Lab · Kiểm kê module', [
  ex("lab",
    75,
    "Kiểm kê thư viện khi nâng cấp~Migration inventory",
    "Nhóm phát hành cần biết ứng dụng dùng module nền tảng nào. Một bản kê ghi trùng module khiến số thư viện cần kiểm bị phóng đại.~A release team needs a platform module inventory. Duplicate entries inflate the number of dependencies under review.",
    "Bước 1 đọc các mã S, L, D, M tương ứng String, List, java.sql.Date và Main trên một dòng. Bước 2 gom lớp theo module, dùng APP cho lớp không tên. Bước 3 in tên module và số lớp khác nhau, theo thứ tự tên.~Read S, L, D and M for String, List, java.sql.Date and Main on one line. Group classes by module, using APP for unnamed classes. Print module names and distinct class counts in name order.",
    ["S L S D M","D D","S M","L S"],
    {"Catalog":"chọn lớp~selects classes","Inventory":"gom lớp theo module~groups types by module","Report":"in thống kê~prints totals"},
    {"Main.java":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        var input = new Scanner(System.in);\n        var inventory = new Inventory();\n        while (input.hasNext()) inventory.add(Catalog.lookup(input.next()));\n        Report.print(inventory);\n    }\n}","Catalog.java":"final class Catalog {\n    static Class<?> lookup(String code) {\n        return switch (code) {\n            case \"S\" -> String.class;\n            case \"L\" -> java.util.List.class;\n            case \"D\" -> java.sql.Date.class;\n            default -> Main.class;\n        };\n    }\n}","Inventory.java":"import java.util.*;\n\nfinal class Inventory {\n    final Map<String, Set<Class<?>>> groups = new TreeMap<>();\n\n    void add(Class<?> type) {\n        //>> // TODO\n        Module module = type.getModule();\n        String name = module.isNamed() ? module.getName() : \"APP\";\n        groups.computeIfAbsent(name, k -> new HashSet<>()).add(type);\n        //<<\n    }\n}","Report.java":"final class Report {\n    static void print(Inventory inventory) {\n        //>> System.out.println(\"EMPTY\");\n        inventory.groups.forEach((name, set) -> System.out.println(name + \" \" + set.size()));\n        //<<\n    }\n}"},
    ["Inventory","type.getModule()","String.class.getModule()"],
    "S và L đều thuộc java.base. S lặp lại không tăng số lớp. D thuộc java.sql và M thuộc APP.~S and L belong to java.base. Repeated S does not increase the count. D maps to java.sql and M to APP.",
    ["Đổi mã thành Class để lấy thông tin thật.~Translate each ID into a real Class.","Dùng tập hợp theo từng module để loại trùng.~Use a set per module for deduplication.","Sắp tên theo bảng cây trước khi in.~Use a tree map for ordered reporting.","Với S lần hai, tập java.base vẫn có hai lớp.~The second S leaves two types in java.base."],
    "Dùng module của String cho mọi lớp làm mất APP và java.sql ở ca đầu.~Using String’s module for all types loses APP and java.sql.",
    "Dùng jdeps khi cần theo dõi phụ thuộc trong tệp JAR.~Use jdeps for JAR dependencies.",
    "Không giả định mọi lớp đều có tên module.~Some classes belong to unnamed modules."),]);
