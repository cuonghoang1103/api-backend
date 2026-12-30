import { incidents } from './_su-co.mjs';
import { moduleOf } from './_chung.mjs';
import { exercise as ex, quiz, check } from './_mau.mjs';

export default moduleOf(import.meta.url, '12.3 Dấu vết luồng', 'Dấu vết luồng', [
  ex("c",
    17,
    "Điểm gọi trong dấu vết~Application caller in a trace",
    "Người trực thấy mọi yêu cầu chậm đều được gắn nhãn getStackTrace. Nhóm sửa nhầm lớp theo dõi và bỏ qua nơi tạo yêu cầu.~Every slow request is labeled getStackTrace. Staff edit the monitoring layer and miss the actual caller.",
    "Bạn nhập A, B hoặc C để chọn nhánh nhập liệu. Main chụp dấu vết của luồng hiện tại. Hãy tìm phương thức của Main gọi capture và trả tên phương thức đó.~Enter A, B or C to choose an import path. Main captures the current thread stack. Find the Main method that called capture and return its name.",
    ["A","B","C"],
    {"Frame":"thực hiện caller cho dữ liệu đã nhập~implements caller for the submitted data"},
    {"Main.java":"import java.util.Scanner;\n\npublic class Main {\n    static String capture() throws Exception {\n        return Frame.caller(Thread.currentThread().getStackTrace());\n    }\n\n    static String importCsv() throws Exception {\n        return capture();\n    }\n\n    static String importText() throws Exception {\n        return capture();\n    }\n\n    static String importBatch() throws Exception {\n        return capture();\n    }\n\n    public static void main(String[] args) throws Exception {\n        Scanner in = new Scanner(System.in);\n        System.out.println(switch (in.next()) {\n            case \"A\" -> importCsv();\n            case \"B\" -> importText();\n            default -> importBatch();\n        });\n    }\n}","Frame.java":"final class Frame {\n    static String caller(StackTraceElement[] frames) throws Exception {\n        //>> return frames[0].getMethodName();\n        for (int i = 0; i + 1 < frames.length; i++) {\n            if (frames[i].getMethodName().equals(\"capture\")) {\n                return frames[i + 1].getMethodName();\n            }\n        }\n        return \"UNKNOWN\";\n        //<<\n    }\n}"},
    ["Frame","frames[i + 1].getMethodName()","frames[i].getMethodName()"],
    "Nhánh A đi qua importCsv rồi mới tới capture. Vì thế nhãn cần tìm là importCsv.~Path A enters importCsv before capture, so the required label is importCsv.",
    ["Xem lời gọi trong Main.~Read the calls in Main.","Tìm khung capture thay vì đoán chỉ số.~Locate capture instead of guessing an index.","Đọc khung của bên gọi ngay sau đó.~Read the next caller frame.","Ở nhánh A, khung sau capture mang tên importCsv.~For A, the frame after capture is importCsv."],
    "Đọc chính khung capture gắn sai nhãn cho mọi nhánh.~Reading capture itself mislabels every path.",
    "Dùng StackWalker khi muốn lọc khung mà không tạo cả mảng.~Use StackWalker when filtering without allocating a full array.",
    "Mỗi dấu vết được lấy bằng API thật khi chạy, số dòng có thể đổi.~The actual API captures each stack at runtime. Line numbers may vary.",
    {probe:"output"}),
  incidents['12-3'],
]);
