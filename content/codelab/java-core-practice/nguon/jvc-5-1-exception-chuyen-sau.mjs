import { moduleOf } from './_chung.mjs';
import { exercise as ex, quiz, check } from './_mau.mjs';
export default moduleOf(import.meta.url, '5.1 Ngoại lệ', 'Ngoại lệ', [

  quiz("Lỗi khi đóng~Close failure",
    "Một trình ghi lỗi ở cả phần xử lý và lúc đóng. Dự đoán ngoại lệ mà bên gọi thấy.~A writer fails during work and close. Predict the caller’s exception.",
    "try (var resource = new Broken()) {\n    throw new IllegalStateException(\"work\");\n} catch (Exception e) {\n    System.out.println(e.getMessage() + \" \" + e.getSuppressed().length);\n}",
    ["close 1","work 0","close 0"],
    "System.out.println(new Exception().getSuppressed().length);",
    "Lỗi trong thân là lỗi chính.~The body failure is primary.",
    "Lỗi đóng được giữ trong danh sách suppressed.~The close failure is retained as suppressed.",
    "Lỗi thứ hai không thay lỗi đầu.~The second failure does not replace the first.",
    "Ghi cả nguyên nhân và lỗi phụ khi chẩn đoán.~Log both primary and suppressed failures.",
    "static class Broken implements AutoCloseable {\n    public void close() {\n        throw new IllegalStateException(\"close\");\n    }\n}"),

  quiz("Lệnh trả về cuối~Final return",
    "Hàm cũ trả kết quả từ try và finally. Dự đoán giá trị thực tế.~A legacy method returns from both try and finally. Predict the actual result.",
    "System.out.println(read());",
    ["1","3","Lỗi biên dịch~Compilation error"],
    "System.out.println(1);",
    "try chuẩn bị trả 1.~The try block prepares to return 1.",
    "finally chạy trước và thay kết quả bằng 2.~finally runs first and replaces the result with 2.",
    "Không cộng hai kết quả.~The values are not added.",
    "Chỉ dọn tài nguyên trong finally để giữ kết quả.~Reserve finally for cleanup to preserve results.",
    "static int read() {\n    try {\n        return 1;\n    } finally {\n        return 2;\n    }\n}"),

  ex("c",
    8,
    "Nguyên nhân gốc~Root cause",
    "Nhóm trực chỉ thấy thông báo lỗi ngoài cùng. Lỗi dữ liệu bên dưới bị che.~On-call staff see only the outer message. The underlying input failure is hidden.",
    "Bạn nhập một số từ 0 đến 5 trên một dòng. Số này cho biết Main bọc ngoại lệ gốc bao nhiêu lần. Trả thông báo của nguyên nhân sâu nhất.~Read 0–5 wrapping layers. Return the deepest cause message.",
    ["2","0","1","5"],
    {"Cause":"tìm nguyên nhân sâu nhất~finds the deepest cause"},
    {"Main.java":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Scanner in = new Scanner(System.in);\n        Throwable failure = new IllegalArgumentException(\"input\");\n        int n = in.nextInt();\n        for (int i = 0; i < n; i++) failure = new Exception(\"layer\", failure);\n        System.out.println(Cause.describe(failure));\n    }\n}","Cause.java":"final class Cause {\n    static String describe(Throwable failure) {\n        //>> return failure.getMessage();\n        while (failure.getCause() != null) {\n            failure = failure.getCause();\n        }\n        return failure.getMessage();\n        //<<\n    }\n}"},
    ["Cause","while (failure.getCause() != null)","if (failure.getCause() != null)"],
    "Hai lớp bọc đều dẫn tới input.~Both layers lead to input.",
    ["Đọc chuỗi nguyên nhân.~Inspect the cause chain.","Đi tiếp khi còn nguyên nhân.~Advance while a cause exists.","Trả thông báo ở nút cuối.~Return the last message.","failure đi qua hai layer rồi tới input.~failure traverses two layers before input."],
    "Dùng if dừng quá sớm ở ca đầu.~Using if stops early in case one.",
    "In toàn bộ dấu vết nếu cần vị trí lỗi.~Print a full trace for locations.",
    "Chuỗi nguyên nhân không có vòng.~The cause chain has no cycle.",
    {probe:"output"}),
  ex("c",
    12,
    "Đơn hàng biến thành số 0~Orders becoming zero",
    "Nhóm bán hàng thấy đơn lỗi được ghi thành giá trị 0. Dòng dữ liệu sai không xuất hiện trong sổ lỗi.~Sales sees malformed orders recorded as zero. Invalid rows never appear in the error report.",
    "Bạn nhập một từ trên một dòng. Nếu từ đó biểu diễn một số nguyên kiểu int, hãy trả số đó. Nếu không, hãy để Main bắt NumberFormatException và in INVALID. Không đổi Main.~Read a token. Return a valid int or let Main catch NumberFormatException and print INVALID. Keep Main unchanged.",
    ["bad","0","100","-2"],
    {"Importer":"chuyển dữ liệu nhập~parses input"},
    {"Main.java":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Scanner in = new Scanner(System.in);\n        try {\n            System.out.println(Importer.parse(in.next()));\n        } catch (NumberFormatException e) {\n            System.out.println(\"INVALID\");\n        }\n    }\n}","Importer.java":"final class Importer {\n    static int parse(String data) {\n        //>> try { ⏎     return Integer.parseInt(data); ⏎ } catch (NumberFormatException e) { ⏎     return 0; ⏎ }\n        int value = Integer.parseInt(data);\n        return value;\n        //<<\n    }\n}"},
    ["Importer","Integer.parseInt(data)","Integer.parseUnsignedInt(data)"],
    "bad không phải số, nên Main báo lỗi.~bad is not numeric, so Main reports failure.",
    ["Đọc kết quả bản đầu với bad.~Inspect the initial output for bad.","Tìm catch đang thay ngoại lệ bằng số hợp lệ.~Find the catch that substitutes a valid number.","Để ngoại lệ tới nơi quyết định cách báo lỗi.~Let the caller decide how to report failure.","data là bad nên phép gán value không hoàn tất, Main chạy catch.~With bad, value is never assigned and Main enters catch."],
    "Dùng parseUnsignedInt loại -2 trong ca ẩn.~Unsigned parsing rejects -2 in a hidden case.",
    "Dùng kiểu kết quả riêng nếu muốn giữ nhiều lỗi cùng lúc.~Use a result type to collect multiple errors.",
    "Số âm hợp lệ.~Negative values are valid.",
    {probe:'output'}),

  ex("f",
    19,
    "Lỗi tác vụ nền~Background task failures",
    "Tác vụ nhập chạy trên luồng riêng. Trạng thái thành công được báo dù tác vụ ném lỗi.~An import runs in a worker thread. The system reports success even after a failure.",
    "Thêm báo lỗi từ Future. Khi bạn hỏi lỗi nào được phép chuyển thành BAD, người phụ trách chỉ chọn IllegalArgumentException. Bạn nhập một số nguyên thuộc kiểu int trên một dòng. Giữ kết quả khi không âm, in BAD khi âm.~Report failures from Future. Which failures become BAD? The owner chooses IllegalArgumentException. Read an int. Preserve successful results and print BAD for negative inputs.",
    ["-1","5","0","-2"],
    {"Jobs":"nhận kết quả tác vụ~retrieves job results"},
    {"Main.java":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Scanner in = new Scanner(System.in);\n        int n = in.nextInt();\n        var task = new java.util.concurrent.FutureTask<Integer>(() -> {\n            if (n < 0) throw new IllegalArgumentException();\n            return n;\n        });\n        Thread.ofVirtual().start(task);\n        try {\n            System.out.println(Jobs.read(task));\n        } catch (IllegalArgumentException e) {\n            System.out.println(\"BAD\");\n        }\n    }\n}","Jobs.java":"final class Jobs {\n    static int read(java.util.concurrent.Future<Integer> job) throws Exception {\n        //>> return 0;\n        try {\n            return job.get();\n        } catch (java.util.concurrent.ExecutionException e) {\n            if (e.getCause() instanceof IllegalArgumentException bad) throw bad;\n            throw e;\n        }\n        //<<\n    }\n}"},
    ["Jobs","throw bad;","return 0;"],
    "Tác vụ từ chối -1 nên Main báo BAD.~The task rejects -1 so Main prints BAD.",
    ["Đọc Future.get để nhận lỗi luồng nền.~Use Future.get to receive worker failures.","Kiểm nguyên nhân trong ExecutionException.~Inspect the cause of ExecutionException.","Chỉ chuyển lỗi đã thống nhất.~Translate only the agreed failure.","Khi n âm, bad giữ lỗi gốc và Main bắt nó.~For negative n, bad holds the cause caught by Main."],
    "Trả 0 làm ca âm giống một kết quả hợp lệ.~Returning zero disguises the negative case as success.",
    "Dùng CompletableFuture nếu cần nối nhiều bước.~Use CompletableFuture for chained stages.",
    "Không nuốt InterruptedException.~Do not swallow interruption.",
    {extra:['Đọc Future.~Read the future.','Giữ lỗi gốc.~Preserved the cause.','Giữ số 0 hợp lệ.~Preserved valid zero.','Thử tác vụ lỗi.~Checked failure.']}),

  check('Lỗi đóng tài nguyên~Resource closure tests',
    'Nhóm kiểm thử phát hiện tệp vẫn mở khi tác vụ thất bại. Một bản vá lại làm mất lỗi gốc.~A team finds open files after failed work. A patch then loses the original failure.',
    'Viết Checks.accept. Mỗi bản nhận tài nguyên R. Khi work ném IllegalStateException, phải gọi close đúng một lần và giữ lỗi gốc. Main đọc số nguyên làm mã kiểm, chạy bốn bản.~Write Checks.accept. Each version receives an R resource. When work throws IllegalStateException, close exactly once and preserve the original failure. Main reads a test ID and runs four versions.',
    ['1','0','2','-1'],'Action','void run(Main.R r)',
    `    static final class R implements AutoCloseable {
        int closed;
        final IllegalStateException failure = new IllegalStateException();

        void work() {
            throw failure;
        }

        public void close() {
            closed++;
        }
    }

    static void good(R r) {
        try (r) {
            r.work();
        }
    }

    static void first(R r) {
        r.work();
    }

    static void second(R r) {
        try (r) {
            r.work();
        } catch (IllegalStateException ignored) {
            return;
        }
    }

    static void third(R r) {
        try (r) {
            r.work();
        } finally {
            r.close();
        }
    }`,
    `        Main.R resource = new Main.R();
        try {
            candidate.run(resource);
            return false;
        } catch (IllegalStateException ex) {
            return ex == resource.failure && resource.closed == 1;
        }`,
    ['resource.closed == 1','resource.closed >= 1'],
    'Chỉ bản đầu vừa giữ ngoại lệ gốc vừa đóng đúng một lần.~Only the first preserves the failure and closes exactly once.',
    ['Dùng tài nguyên mới cho từng bản.~Use a fresh resource per version.','Nếu không có lỗi, trả false.~Reject a normal return.','Kiểm danh tính ngoại lệ và số lần đóng.~Check exception identity and close count.','Bản cuối làm closed tăng hai lần nên bị loại.~The last version increments closed twice and fails.'],
    'Chấp nhận đóng ít nhất một lần làm bản cuối qua nhầm.~Accepting at least one close lets the last version pass.',
    'Dùng tài nguyên thật khi cần kiểm tác dụng trên hệ tệp.~Use real files for filesystem effects.',
    'Không gọi close trong phép kiểm.~Do not close the resource in the test.'),
]);
