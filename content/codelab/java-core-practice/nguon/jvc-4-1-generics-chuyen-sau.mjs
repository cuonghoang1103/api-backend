import { moduleOf } from './_chung.mjs';
import { exercise as ex, quiz, check } from './_mau.mjs';
export default moduleOf(import.meta.url, '4.1 Generics', 'Generics', [

  quiz("Dấu vết kiểu~Type traces",
    "Nhóm lưu hai danh sách khác kiểu phần tử. So sánh lớp thực tế khi chạy.~A team stores lists with different element types. Compare runtime classes.",
    "var a = new ArrayList<String>();\nvar b = new ArrayList<Integer>();\nSystem.out.println(a.getClass() == b.getClass());",
    ["false","ClassCastException","Không biên dịch~Compilation fails"],
    "System.out.println(new ArrayList<String>().size());",
    "Kiểu tham số bị xóa khi biên dịch.~Type arguments are erased during compilation.",
    "Cả hai đối tượng cùng lớp ArrayList.~Both objects have class ArrayList.",
    "Không thể lấy kiểu phần tử từ getClass.~getClass cannot recover element types.",
    "Giữ Class riêng nếu cần kiểm từng giá trị.~Retain a Class token to validate values."),

  quiz("Lời gọi qua kiểu thô~Calling through a raw type",
    "Một thư viện cũ trả List chưa ghi kiểu. Theo dõi lỗi khi đọc.~An older library returns a raw List. Trace the read failure.",
    "List raw = new ArrayList();\nraw.add(3);\nList<String> names = raw;\ntry {\n    System.out.println(names.get(0).length());\n} catch (ClassCastException e) {\n    System.out.println(\"cast\");\n}",
    ["3","0","add"],
    "System.out.println(List.of(\"a\").get(0).length());",
    "List thô cho phép thêm Integer.~The raw list accepts an Integer.",
    "Lệnh đọc cần String nên javac chèn phép ép kiểu.~Reading as String triggers a compiler-inserted cast.",
    "Gán danh sách không kiểm mọi phần tử.~Assignment does not validate every element.",
    "Dùng List<?> khi chưa biết kiểu.~Use List<?> for unknown element types."),

  ex("a",
    7,
    "Kiểm kiểu lúc nhập~Runtime type check",
    "Bộ nhập nhận đối tượng từ nhiều nguồn. Một số bản ghi số lại được đưa vào cột văn bản.~An importer receives objects from several sources. Numeric records sometimes enter a text column.",
    "Nhập S hoặc I để chọn kiểu mong đợi rồi S chữ hoặc I số. Trả true nếu giá trị là thể hiện của kiểu đó.~Read S or I for the expected type, then S text or I number. Return true if the value is an instance of that type.",
    ["S I 1","I I 4","S S abc","I S 2"],
    {"Typed":"so kiểu với giá trị~checks a value against its type token"},
    {"Main.java":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Scanner in = new Scanner(System.in);\n        Class<?> type = in.next().equals(\"S\") ? String.class : Integer.class;\n        Object value = in.next().equals(\"S\") ? in.next() : Integer.valueOf(in.nextInt());\n        System.out.println(Typed.accepts(type, value));\n    }\n}","Typed.java":"final class Typed {\n    static boolean accepts(Class<?> type, Object value) {\n        //>> return false;\n        Class<?> actual = value.getClass();\n        boolean ok = type.isAssignableFrom(actual);\n        return ok;\n        //<<\n    }\n}"},
    ["Typed","type.isAssignableFrom(actual)","actual.isAssignableFrom(Object.class)"],
    "Cột String nhận Integer nên bị từ chối.~The String column rejects an Integer.",
    ["Xác định Class bên yêu cầu.~Identify the requested Class.","Lấy lớp của giá trị.~Read the runtime class.","Hỏi kiểu đích có nhận kiểu nguồn không.~Check whether the target accepts the source.","actual là Integer còn type là String, nên ok sai.~actual is Integer and type is String, so ok is false."],
    "So với Object chấp nhận sai ca đầu.~Comparing against Object admits case one.",
    "type.isInstance ngắn hơn và hỗ trợ null.~type.isInstance is shorter and handles null.",
    "Giá trị luôn khác null.~Values are non-null."),

  ex("a",
    16,
    "Danh sách hỗn hợp~Mixed input",
    "Bộ nhập nhận danh sách có nhiều kiểu. Ép nguyên danh sách khiến báo cáo lỗi khi đọc phần tử sai.~An importer receives mixed types. Casting the whole list breaks reports on the first wrong element.",
    "Nhập các cặp S chữ, I số. Viết select trả danh sách kiểu T chỉ chứa phần tử hợp kiểu, giữ thứ tự. Main gọi hai lần.~Enter S text and I number pairs. Return a typed list containing matching elements in order. Main calls select twice.",
    ["S a I 2 S b","I 1","S x","I 2 I 2"],
    {"Filter":"lọc theo kiểu~filters by type"},
    {"Main.java":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Scanner in = new Scanner(System.in);\n        var data = new java.util.ArrayList<Object>();\n        while (in.hasNext()) {\n            if (in.next().equals(\"S\")) data.add(in.next());\n            else data.add(in.nextInt());\n        }\n        System.out.println(Filter.select(data, String.class));\n        System.out.println(Filter.select(data, Integer.class));\n    }\n}","Filter.java":"final class Filter {\n    static <T> java.util.List<T> select(java.util.List<?> data, Class<T> type) {\n        //>> return java.util.List.of();\n        var result = new java.util.ArrayList<T>();\n        for (Object item : data) {\n            if (type.isInstance(item)) result.add(type.cast(item));\n        }\n        return result;\n        //<<\n    }\n}"},
    ["Filter","type.isInstance(item)","item != null"],
    "Hai chữ vào danh sách đầu, số 2 vào danh sách sau.~Two strings enter the first list and 2 enters the second.",
    ["Đọc kiểu nhận từ Class<T>.~Read the token Class<T>.","Kiểm từng giá trị trước khi ép.~Check each element before casting.","Thêm đúng kiểu T vào danh sách mới.~Append matching T values to a new list.","Lượt String bỏ qua số 2, result còn a và b.~The String pass skips 2, leaving a and b."],
    "Kiểm khác null vẫn ép số 2 thành String ở ca đầu.~A null check still tries casting 2 to String in case one.",
    "Dùng stream khi kết hợp thêm bước chuyển đổi.~Use a stream to compose more transformations.",
    "Không dùng ép kiểu không kiểm tra.~Avoid unchecked casts."),

  ex("c",
    22,
    "Lỗi ở điểm đọc~Failure at the read site",
    "Nhóm nâng cấp thư viện nhập liệu. Lỗi ép kiểu xuất hiện sau khi dữ liệu đã vào danh sách.~A team upgrades an import library. A cast fails after data enters a list.",
    "Đọc S chữ hoặc I số. Trả chữ nếu hàng đầu là String, còn lại trả SKIP. Giữ danh sách kiểu List<?>.~Read S text or I number. Return the text for a String first entry, otherwise SKIP. Keep List<?>.",
    ["I 1","S abc","I -1","S 7"],
    {"Slot":"đọc giá trị đầu~reads the first element"},
    {"Main.java":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Scanner in = new Scanner(System.in);\n        Object value = in.next().equals(\"S\") ? in.next() : Integer.valueOf(in.nextInt());\n        System.out.println(Slot.get(java.util.List.of(value)));\n    }\n}","Slot.java":"final class Slot {\n    static String get(java.util.List<?> rows) {\n        //>> return (String) rows.getFirst();\n        Object value = rows.getFirst();\n        if (value instanceof String text) return text;\n        return \"SKIP\";\n        //<<\n    }\n}"},
    ["Slot","value instanceof String text","value instanceof String text && text.length() > 1"],
    "Số nguyên không phải chuỗi.~The integer is not a string.",
    ["Tìm dòng ép kiểu trong dấu vết lỗi.~Find the cast in the trace.","List<?> chỉ đảm bảo có Object.~List<?> guarantees only Object here.","Dùng biến mẫu để lấy chuỗi đã kiểm.~Use a pattern variable for checked text.","value giữ Integer 1 nên nhánh trả SKIP chạy.~value holds Integer 1 so SKIP is returned."],
    "Lọc độ dài làm mất chuỗi 7 trong ca ẩn.~A length check loses 7 in the hidden case.",
    "Dùng Class.cast khi kiểu được truyền lúc chạy.~Use Class.cast for dynamic types.",
    "Danh sách luôn có một phần tử.~The list has one element.",
    {probe:'trace'}),

  check('Hợp đồng kiểu phần tử~Element type contract',
    'Kho tài liệu chọn phần tử đúng kiểu từ một danh sách lẫn lộn. Bản mới bỏ mất mã lặp và báo cáo thiếu mục.~A document store selects typed elements from mixed data. A new build drops repeated IDs from reports.',
    'Viết Checks.accept cho phép lọc String giữ thứ tự và phần tử lặp. Main nhập số int và chạy bốn bản. Bắt ngoại lệ như lỗi.~Test String filtering with preserved order and duplicates. Main reads an int and runs four versions. Treat exceptions as failures.',
    ['4','0','-1','7'],'Pick','java.util.List<String> run(java.util.List<?> data)',
    `    static java.util.List<String> good(java.util.List<?> data) {
        return data.stream().filter(String.class::isInstance).map(String.class::cast).toList();
    }

    static java.util.List<String> first(java.util.List<?> data) {
        return good(data).stream().distinct().toList();
    }

    static java.util.List<String> second(java.util.List<?> data) {
        return good(data).reversed();
    }

    static java.util.List<String> third(java.util.List<?> data) {
        return data.stream().map(String::valueOf).toList();
    }`,
    `        try {
            var data = java.util.List.of("a", seed, "a", "b");
            return candidate.run(data).equals(java.util.List.of("a", "a", "b"));
        } catch (RuntimeException failure) {
            return false;
        }`,
    ['"a", seed, "a", "b"','"a", seed, "c", "b"'],
    'Chỉ bản đầu giữ đúng hai chữ a rồi b.~Only the first keeps both a values followed by b.',
    ['Đặt số giữa hai mã giống nhau.~Place a number between duplicate IDs.','Dùng mã cuối khác để phát hiện đảo thứ tự.~Use a different final ID to expose reversal.','So danh sách bằng equals để kiểm cả thứ tự.~Compare lists with equals to check order too.','Với seed 4, bản thứ tư thêm chữ 4 vào kết quả.~With seed 4 the fourth version adds the text 4.'],
    'Đổi a thứ hai thành c mà không đổi mong đợi làm bản đúng trượt.~Changing the second a to c without updating the expectation rejects the correct version.',
    'So từng ô giúp tìm vị trí sai khi dữ liệu dài.~Compare individual slots to locate failures in long inputs.',
    'Không dùng Set để so kết quả.~Do not compare through sets.'),
]);
