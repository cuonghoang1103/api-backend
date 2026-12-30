import { moduleOf, q } from './_chung.mjs';
import { exercise as ex } from './_mau.mjs';
export default moduleOf(import.meta.url, '0.9 Bộ công cụ JDK', 'Toolchain', [
  q('Mã nguồn trong thư mục tạm~Source in a temporary folder',
    'Bạn chạy java Main.java trên JDK 21 để thử một đoạn mã. Chọn nhận định đúng về bước biên dịch.~You run java Main.java on JDK 21 to try a snippet. Identify what happens during compilation.',
    'System.out.println(Main.class.getName());',
    ['Luôn ghi Main.class cạnh mã nguồn.~It always writes Main.class beside the source.','Chạy trực tiếp từng dòng Java.~It interprets Java source line by line.','Phải chạy javac trước.~You must run javac first.'],
    'Nhìn đuôi .java. Trình chạy chọn chế độ chạy mã nguồn.~The .java suffix selects source-file mode. / Trình chạy biên dịch trong bộ nhớ rồi nạp lớp Main.~The launcher compiles in memory and loads Main.',
    'Thấy lớp Main đang chạy không chứng minh có tệp Main.class trên đĩa.~Seeing Main run does not prove Main.class exists on disk.',
    'Dùng javac riêng nếu cần xem mã máy ảo bằng javap. Cần thêm bước dọn tệp.~Use javac separately to inspect bytecode with javap. You have extra files to clean up.',
    {kind:'log',ask:'Lệnh java Main.java làm gì?~What does java Main.java do?',answer:'Biên dịch trong bộ nhớ rồi chạy.~Compile in memory and run.'}),
  q('Thư mục đầu ra~The output directory',
    'Một đồng nghiệp chạy javac -d out Main.java rồi dùng java -cp out Main. Lớp có khai báo package tools. Hãy tìm lỗi từ lần chạy này.~A colleague runs javac -d out Main.java and then java -cp out Main. The class declares package tools. Diagnose the launch.',
    'System.out.println(Main.class.getName());',
    ['Đổi -cp thành out/tools.~Use out/tools as the class path.','Đổi tên tệp sang tools.java.~Rename the source to tools.java.','Bỏ -d khi biên dịch.~Omit -d during compilation.'],
    'Gốc tìm lớp là out. Tên đầy đủ của lớp là tools.Main.~The class path root is out. The qualified class name is tools.Main. / JVM tìm tools/Main.class dưới gốc đó.~The JVM looks for tools/Main.class under that root.',
    'Dùng out/tools làm gốc làm mất phần tên gói.~Using out/tools as the root drops the package component.',
    'Có thể đóng gói thành JAR có lớp chạy khai báo sẵn. Cần thêm bước đóng gói.~An executable JAR can declare the entry point. It adds a packaging step.',
    {kind:'log',pkg:'tools',ask:'Chọn lệnh chạy đúng.~Select the correct launch command.',answer:'java -cp out tools.Main'}),
  ex("a",
    8,
    "Đường đến tệp lớp~Class resource path",
    "Người mới cần tìm tệp lớp để xem mã JVM. Lớp lồng làm họ tìm sai thư mục. Trước khi dùng jcmd với tiến trình riêng, họ xem cú pháp bằng jcmd -h.~A new developer needs class files for inspection. Nested types send them to the wrong directory. Before diagnosing a local process, they check syntax with jcmd -h.",
    "Bạn nhập một số trên một dòng để chọn lớp. Số 1 chọn String, số 2 chọn Map.Entry, số 3 chọn Main. Trả đường dẫn tài nguyên tuyệt đối với dấu / và đuôi .class. Main kiểm tài nguyên thật.~Enter 1, 2 or 3 to select a class. Return its absolute resource path with slash separators and a .class suffix. Main checks the actual resource.",
    ["2","1","3"],
    {"Tools":"tìm tài nguyên lớp~locates class resources"},
    {"Main.java":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Scanner in = new Scanner(System.in);\n        Class<?> type = switch (in.nextInt()) {\n            case 1 -> String.class;\n            case 2 -> java.util.Map.Entry.class;\n            default -> Main.class;\n        };\n        String path = Tools.path(type);\n        System.out.println(path);\n        System.out.println(type.getResource(path) != null);\n    }\n}","Tools.java":"final class Tools {\n    static String path(Class<?> type) {\n        //>> return \"\";\n        String binary = type.getName();\n        String path = binary.replace('.', '/');\n        return \"/\" + path + \".class\";\n        //<<\n    }\n}"},
    ["Tools","getName()","getCanonicalName()"],
    "Tên nhị phân của Entry có dấu $ giữa hai lớp.~Entry’s binary name uses a dollar sign between the two types.",
    ["Xem tên do Class trả về.~Inspect the name returned by Class.","Đổi dấu phân cách gói.~Convert package separators.","Thêm gốc và đuôi tệp.~Add the root and suffix.","binary là java.util.Map$Entry nên path giữ dấu $.~binary is java.util.Map$Entry, so path retains the dollar sign."],
    "Tên chuẩn dùng dấu chấm cho lớp lồng, làm ca đầu tra hụt.~The canonical name uses a dot for nesting, breaking the first lookup.",
    "Dùng ClassLoader.getResource khi cần đường dẫn tương đối.~Use ClassLoader.getResource for relative paths.",
    "Đường dẫn luôn dùng / trên mọi hệ điều hành.~Resource paths always use slashes.",
    {reading:["Trích jcmd -h trên JDK 21.0.9. Xem cách hỏi trợ giúp của một JVM đã biết PID. Bài này chỉ dùng tệp lớp của tiến trình đang chạy.~Excerpt from jcmd -h on JDK 21.0.9. Identify how to ask a known JVM for help. This task only uses class resources from the current process.",`Usage: jcmd <pid | main class> <command ...|PerfCounter.print|-f file>
   or: jcmd -l
   or: jcmd -h

  command must be a valid jcmd command for the selected jvm.
  Use the command "help" to see which commands are available.`]}),

  ex("c",
    18,
    "Kiểu phép tính trong javap~Arithmetic in javap",
    "Nhóm phát hành thấy hàm tính phí trả số âm khi số lượng lớn. Bản tháo mã cho thấy phép nhân diễn ra trước phép chia.~A release team sees negative fees for large quantities. Disassembly shows multiplication before division.",
    "Bạn nhập một số nguyên không âm thuộc kiểu int trên một dòng. Hãy nhân số đó với 3 rồi chia cho 2, bỏ phần lẻ. Main in kết quả kiểu long. Giữ chữ ký read và sửa phép tính.~Read a nonnegative int. Multiply by three then halve, discarding fractions. Print the long result. Keep the read signature and repair the arithmetic.",
    ["1000000000","9","2147483647","0"],
    {"Inspect":"tính phí theo số lượng~calculates a quantity fee"},
    {"Main.java":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Scanner in = new Scanner(System.in);\n        System.out.println(Inspect.read(in.nextInt()));\n    }\n}","Inspect.java":"final class Inspect {\n    static long read(int value) {\n        //>> return value * 3 / 2;\n        return (long) value * 3 / 2;\n        //<<\n    }\n}"},
    ["Inspect","(long) value","value"],
    "Một tỷ nhân ba rồi chia hai cho một tỷ rưỡi.~A billion times three divided by two gives one and a half billion.",
    ["Xem imul trước phép chia.~Look for imul before division.","Đổi kiểu trước phép nhân.~Widen before multiplying.","Giữ phép chia nguyên.~Keep integer division.","Với một tỷ, tích cần long dù kết quả cuối vừa int.~At one billion the product needs long even though the result fits int."],
    "Nhân int tràn ngay ca đầu.~Int multiplication overflows in case one.",
    "Dùng multiplyExact nếu cần chặn tràn.~Use multiplyExact when overflow must be rejected.",
    "Kiểm cả số lẻ.~Test odd values.",
    {probe:'Inspect'}),

]);
