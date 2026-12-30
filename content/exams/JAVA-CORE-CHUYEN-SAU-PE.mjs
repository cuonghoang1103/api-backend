import { khoaExam } from './_lib/khoa-exam-kit.mjs';

export default khoaExam({
 "slug": "java-core-chuyen-sau",
 "ten": [
  "Java Core",
  "Java Core"
 ],
 "ngon": "java",
 "may": [
  "Java 21, standard library only",
  "Java 21, chỉ thư viện chuẩn"
 ],
 "duoi": ".java",
 "lenh": "java Q1.java",
 "loai": "PE",
 "thuTu": 10,
 "ma": "PE",
 "tu": 0,
 "den": 14,
 "tenEn": "Java Core · Practical exam",
 "tenVi": "Java Core · Thi thực hành",
 "moTaEn": "Java 21, standard library only",
 "moTaVi": "Java 21, chỉ thư viện chuẩn",
 "cau": [],
 "lap_trinh": [
  {
   "id": "PE-A",
   "ch": 3,
   "nguon": "jvc-3-3-linkedhashmap-treemap",
   "points": 2,
   "en": "<p>A gateway keeps a table that maps URL paths to servers. Administrators send edits one after another. Replay the edits and print the part of the table under a prefix.</p><p>Implement <code>static List&lt;String&gt; routes(List&lt;Edit&gt; edits, String prefix)</code>:</p><ul><li>Process the edits in order. If <code>destination</code> is not <code>null</code>, set the destination of <code>path</code>.</li><li>If <code>destination</code> is <code>null</code>, remove exactly that path. Removing a path that does not exist does nothing.</li><li>Return the remaining paths that start with <code>prefix</code>, each as <code>path=destination</code>.</li><li>The order is the order of insertion. Changing the destination of an existing path keeps its place. A path that was removed and added again goes to the <b>end</b>.</li><li>An empty prefix matches everything. Upper and lower case are different. Do not change <code>edits</code>.</li></ul><p><b>Example.</b> Edits: <code>/x→1</code>, <code>/y→2</code>, <code>/x→3</code>, remove <code>/y</code>, <code>/k→4</code>, <code>/y→5</code>. With the prefix <code>\"\"</code> the result is <code>[/x=3, /k=4, /y=5]</code>.</p><ul><li><code>/x</code> was changed, not re-inserted, so it stays first.</li><li><code>/y</code> was removed and added again after <code>/k</code>, so it is now last.</li></ul><p><b>Grading (10 parts):</b> updates and removals 3, order after re-insertion 3, prefix filter 2, output format with the input unchanged 2. Think about which <code>Map</code> in the JDK already has exactly this order rule.</p>",
   "vi": "<p>Một gateway giữ bảng nối đường dẫn URL với máy chủ. Quản trị viên gửi từng lần sửa, lần này sau lần kia. Hãy chạy lại các lần sửa và in phần của bảng nằm dưới một tiền tố.</p><p>Viết <code>static List&lt;String&gt; routes(List&lt;Edit&gt; edits, String prefix)</code>:</p><ul><li>Xử lý các lần sửa theo thứ tự. <code>destination</code> khác <code>null</code> thì đặt đích cho <code>path</code>.</li><li><code>destination</code> là <code>null</code> thì xoá đúng path đó. Xoá một path không có thì không làm gì.</li><li>Trả các path còn lại bắt đầu bằng <code>prefix</code>, mỗi cái dạng <code>path=destination</code>.</li><li>Thứ tự là thứ tự thêm vào. Đổi đích của path đang có thì giữ nguyên chỗ. Path đã bị xoá rồi thêm lại thì xuống <b>cuối</b>.</li><li>Tiền tố rỗng khớp tất cả. Phân biệt chữ hoa, chữ thường. Không sửa <code>edits</code>.</li></ul><p><b>Ví dụ.</b> Các lần sửa: <code>/x→1</code>, <code>/y→2</code>, <code>/x→3</code>, xoá <code>/y</code>, <code>/k→4</code>, <code>/y→5</code>. Với tiền tố <code>\"\"</code>, kết quả là <code>[/x=3, /k=4, /y=5]</code>.</p><ul><li><code>/x</code> chỉ đổi đích chứ không thêm lại, nên vẫn đứng đầu.</li><li><code>/y</code> bị xoá rồi thêm lại sau <code>/k</code>, nên giờ đứng cuối.</li></ul><p><b>Cách chấm (10 phần):</b> cập nhật và xoá 3, thứ tự sau khi thêm lại 3, lọc tiền tố 2, định dạng đầu ra và giữ nguyên đầu vào 2. Hãy nghĩ xem <code>Map</code> nào trong JDK vốn đã có đúng luật thứ tự này.</p>",
   "cho": "import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\nimport java.util.function.*;\nimport java.util.stream.*;\nclass Main {\n    record Edit(String path, String destination) {}",
   "viet": "// routes",
   "chay": "    public static void main(String[] args) throws Exception {\n        var edits = List.of(new Edit(\"/z\",\"1\"), new Edit(\"/a\",\"2\"), new Edit(\"/Z\",\"3\"),\n            new Edit(\"/z\",\"4\"), new Edit(\"/absent\",null), new Edit(\"/a\",null),\n            new Edit(\"/z/b\",\"5\"), new Edit(\"/a\",\"6\"), new Edit(\"/x\",null));\n        for (var prefix : List.of(\"\", \"/z\", \"/x\", \"/Z\")) {\n            System.out.println(routes(edits, prefix));\n        }\n        System.out.println(routes(List.of(), \"\"));\n    }\n}",
   "giai": "    static List<String> routes(List<Edit> edits, String prefix) {\n        var live = new LinkedHashMap<String,String>();\n        for (var e : edits) {\n            if (e.destination() == null) live.remove(e.path());\n            else live.put(e.path(), e.destination());\n        }\n        var result = new ArrayList<String>();\n        live.forEach((path, target) -> {\n            if (path.startsWith(prefix)) result.add(path + \"=\" + target);\n        });\n        return result;\n    }",
   "ket_qua": "[/z=4, /Z=3, /z/b=5, /a=6]\n[/z=4, /z/b=5]\n[]\n[/Z=3]\n[]",
   "rubric": [
    [
     "part1",
     "Apply updates and deletions",
     "Áp dụng cập nhật và xoá",
     3
    ],
    [
     "part2",
     "Preserve insertion order after reinsertion",
     "Giữ thứ tự khi thêm lại",
     3
    ],
    [
     "part3",
     "Filter by exact prefix",
     "Lọc theo tiền tố chính xác",
     2
    ],
    [
     "part4",
     "Format results without input edits",
     "Định dạng kết quả, giữ đầu vào",
     2
    ]
   ],
   "sai": [
    [
     "Sai điều kiện",
     "new LinkedHashMap<String,String>()",
     "new TreeMap<String,String>()"
    ]
   ],
   "dung": [
    [
     "Cách khác",
     "path.startsWith(prefix)",
     "path.indexOf(prefix) == 0"
    ]
   ]
  },
  {
   "id": "PE-B",
   "ch": 4,
   "nguon": "jvc-4-3-annotation-proxy",
   "points": 2,
   "en": "<p>A booking desk needs an audit log, and nobody wants to add logging code to every class. Build a proxy that wraps any <code>Desk</code> and logs only the methods marked with <code>@Trace</code>.</p><p>Implement <code>static Desk audit(Desk target, List&lt;String&gt; log)</code> with a JDK dynamic proxy:</p><ul><li>Forward every call to <code>target</code> <b>exactly once</b>, with the original arguments, and return its result.</li><li>After a call to a <code>@Trace</code> method, add <code>methodName:ok</code> if it returned, or <code>methodName:fail</code> if it threw.</li><li>Calls to unmarked methods leave the log alone.</li><li>When the target throws, the caller must receive <b>that same exception</b>, also when it is a checked one.</li><li><code>log</code> can be modified and calls arrive one at a time. Calls such as <code>toString()</code> are not graded.</li></ul><p><b>Example.</b> With 4 places, <code>reserve(2)</code> returns 2 and adds <code>reserve:ok</code>. Then <code>reserve(5)</code> throws <code>IOException</code>; the log gets <code>reserve:fail</code> and the caller can write <code>catch (IOException e)</code>. <code>left()</code> returns 2 and logs nothing.</p><p><b>Grading (10 parts):</b> a working proxy 3, arguments and results forwarded once 3, only marked calls logged 2, original exception kept 2. If the caller sees <code>UndeclaredThrowableException</code>, look at what <code>Method.invoke</code> throws when the target fails.</p>",
   "vi": "<p>Quầy đặt chỗ cần nhật ký kiểm toán, mà không ai muốn chèn mã ghi log vào từng lớp. Hãy dựng một proxy bọc được mọi <code>Desk</code> và chỉ ghi các hàm có đánh dấu <code>@Trace</code>.</p><p>Viết <code>static Desk audit(Desk target, List&lt;String&gt; log)</code> bằng dynamic proxy của JDK:</p><ul><li>Chuyển mọi lời gọi tới <code>target</code> <b>đúng một lần</b>, với đối số gốc, và trả lại kết quả.</li><li>Sau lời gọi tới hàm có <code>@Trace</code>, thêm <code>methodName:ok</code> nếu hàm trả về, hoặc <code>methodName:fail</code> nếu hàm ném lỗi.</li><li>Lời gọi tới hàm không đánh dấu thì không ghi gì.</li><li>Khi đối tượng đích ném lỗi, nơi gọi phải nhận <b>đúng ngoại lệ đó</b>, kể cả khi nó là loại checked.</li><li><code>log</code> sửa được và các lời gọi tới lần lượt. Các hàm như <code>toString()</code> không chấm.</li></ul><p><b>Ví dụ.</b> Có 4 chỗ, <code>reserve(2)</code> trả 2 và thêm <code>reserve:ok</code>. Sau đó <code>reserve(5)</code> ném <code>IOException</code>; log có thêm <code>reserve:fail</code> và nơi gọi viết được <code>catch (IOException e)</code>. <code>left()</code> trả 2 và không ghi gì.</p><p><b>Cách chấm (10 phần):</b> proxy chạy được 3, chuyển đối số và kết quả đúng một lần 3, chỉ ghi lời gọi có đánh dấu 2, giữ ngoại lệ gốc 2. Nếu nơi gọi thấy <code>UndeclaredThrowableException</code>, hãy xem <code>Method.invoke</code> ném gì khi đối tượng đích bị lỗi.</p>",
   "cho": "import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\nimport java.util.function.*;\nimport java.util.stream.*;\nclass Main {\n    @java.lang.annotation.Retention(java.lang.annotation.RetentionPolicy.RUNTIME)\n    @java.lang.annotation.Target(java.lang.annotation.ElementType.METHOD)\n    @interface Trace {}\n    interface Desk {\n        @Trace int reserve(int n) throws java.io.IOException;\n        int left();\n        @Trace void cancel(int n);\n    }",
   "viet": "// audit",
   "chay": "    public static void main(String[] args) throws Exception {\n        var log = new ArrayList<String>();\n        Desk desk = audit(new Desk() {\n            int stock = 4;\n            public int reserve(int n) throws java.io.IOException {\n                if (n > stock) throw new java.io.IOException(\"full\");\n                return stock -= n;\n            }\n            public int left() { return stock; }\n            public void cancel(int n) {\n                if (n < 0) throw new IllegalArgumentException(\"negative\");\n                stock += n;\n            }\n        }, log);\n        System.out.println(desk.reserve(2));\n        try { desk.reserve(5); } catch (Exception ex) { System.out.println(ex.getClass().getSimpleName()); }\n        desk.cancel(1);\n        try { desk.cancel(-1); } catch (Exception ex) { System.out.println(ex.getClass().getSimpleName()); }\n        System.out.println(desk.left());\n        System.out.println(log);\n    }\n}",
   "giai": "    static Desk audit(Desk target, List<String> log) {\n        return (Desk) java.lang.reflect.Proxy.newProxyInstance(\n            Desk.class.getClassLoader(), new Class<?>[]{Desk.class}, (proxy, method, args) -> {\n                boolean trace = method.isAnnotationPresent(Trace.class);\n                try {\n                    Object value = method.invoke(target, args);\n                    if (trace) log.add(method.getName() + \":ok\");\n                    return value;\n                } catch (java.lang.reflect.InvocationTargetException ex) {\n                    if (trace) log.add(method.getName() + \":fail\");\n                    throw ex.getCause();\n                }\n            });\n    }",
   "ket_qua": "2\nIOException\nIllegalArgumentException\n3\n[reserve:ok, reserve:fail, cancel:ok, cancel:fail]",
   "rubric": [
    [
     "part1",
     "Build a working proxy",
     "Tạo proxy hoạt động",
     3
    ],
    [
     "part2",
     "Forward arguments and results exactly once",
     "Chuyển đối số và trả kết quả đúng một lần",
     3
    ],
    [
     "part3",
     "Log only marked calls",
     "Chỉ ghi log lệnh có đánh dấu",
     2
    ],
    [
     "part4",
     "Propagate original failures",
     "Truyền lỗi gốc",
     2
    ]
   ],
   "sai": [
    [
     "Sai điều kiện",
     "method.isAnnotationPresent(Trace.class)",
     "true"
    ]
   ],
   "dung": [
    [
     "Cách khác",
     "throw ex.getCause();",
     "throw ex.getTargetException();"
    ]
   ]
  },
  {
   "id": "PE-C",
   "ch": 5,
   "nguon": "jvc-5-2-io-serialization",
   "points": 2,
   "en": "<p>A counter service writes every change to a journal. After a restart the journal is read again, and some lines may be damaged or written twice. Rebuild the total without trusting the file.</p><p>Implement <code>static Summary replay(Reader source) throws IOException</code>:</p><ul><li>Read line by line. Skip blank lines; they count as nothing. Do <b>not</b> close <code>source</code>. If reading fails, let the <code>IOException</code> through.</li><li>A valid row has exactly two tokens separated by whitespace: an ID (case-sensitive) and a number accepted by <code>Long.parseLong</code>. Any other row counts as <b>rejected</b>.</li><li>The first valid row of an ID is added to the sum. Every later valid row with that ID counts as a <b>duplicate</b> and is not added.</li><li>If adding a row would overflow <code>long</code>, count it as rejected and leave the sum as it was. Its ID is then <b>not</b> used up: a later row with it may still be accepted.</li><li>Return the sum, the number of duplicates and the number of rejected rows.</li></ul><p><b>Example.</b> Input:</p><pre><code>k 5\nK 1\nk 9\nm two</code></pre><p>The result is <code>Summary[sum=6, duplicates=1, rejected=1]</code>. <code>k</code> and <code>K</code> are different IDs, so 5 + 1 = 6. The second <code>k</code> is a duplicate. <code>two</code> is not a number, so that row is rejected and <code>m</code> is still free.</p><p><b>Grading (10 parts):</b> reading and leaving the reader open 3, validation 3, duplicates 2, overflow 2. Decide the order of the checks before you write code: is a damaged row with a known ID a duplicate or a rejection?</p>",
   "vi": "<p>Dịch vụ bộ đếm ghi mọi thay đổi vào nhật ký. Khởi động lại thì đọc lại nhật ký, trong đó có thể có dòng hỏng hoặc dòng ghi hai lần. Hãy dựng lại tổng mà không tin tệp một cách mù quáng.</p><p>Viết <code>static Summary replay(Reader source) throws IOException</code>:</p><ul><li>Đọc từng dòng. Bỏ qua dòng trắng, không tính vào đâu. <b>Không</b> đóng <code>source</code>. Đọc lỗi thì để <code>IOException</code> đi ra ngoài.</li><li>Dòng hợp lệ có đúng hai phần cách nhau bằng khoảng trắng: một ID (phân biệt hoa thường) và một số mà <code>Long.parseLong</code> nhận. Dòng khác đều tính là <b>bị từ chối</b>.</li><li>Dòng hợp lệ đầu tiên của một ID được cộng vào tổng. Mỗi dòng hợp lệ về sau cùng ID tính là <b>trùng</b> và không cộng.</li><li>Nếu cộng một dòng làm tràn <code>long</code> thì tính là bị từ chối và giữ nguyên tổng. ID của nó khi đó <b>chưa</b> bị dùng: dòng sau cùng ID vẫn có thể được nhận.</li><li>Trả tổng, số dòng trùng và số dòng bị từ chối.</li></ul><p><b>Ví dụ.</b> Đầu vào:</p><pre><code>k 5\nK 1\nk 9\nm two</code></pre><p>Kết quả là <code>Summary[sum=6, duplicates=1, rejected=1]</code>. <code>k</code> và <code>K</code> là hai ID khác nhau nên 5 + 1 = 6. Dòng <code>k</code> thứ hai là trùng. <code>two</code> không phải số nên dòng đó bị từ chối, và <code>m</code> vẫn chưa bị dùng.</p><p><b>Cách chấm (10 phần):</b> đọc và để reader mở 3, kiểm định dạng 3, xử lý trùng 2, tràn số 2. Chốt thứ tự các phép kiểm trước khi viết mã: dòng hỏng mà mang ID đã biết thì là trùng hay bị từ chối?</p>",
   "cho": "import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\nimport java.util.function.*;\nimport java.util.stream.*;\nclass Main {\n    record Summary(long sum, int duplicates, int rejected) {}",
   "viet": "// replay",
   "chay": "    public static void main(String[] args) throws Exception {\n        for (String input : List.of(\"a 3\\n a -1\\nb bad\\nb 2\\nA +4\\n\\nq 1 2\\n\",\n                \"x 9223372036854775807\\ny 1\\nz -2\\ny 1\\nx bad\\n\", \"\", \"a\\t-4\\r\\nb 4\")) {\n            var source = new java.io.StringReader(input);\n            System.out.println(replay(source));\n            System.out.println(source.read());\n        }\n    }\n}",
   "giai": "    static Summary replay(java.io.Reader source) throws java.io.IOException {\n        var reader = new java.io.BufferedReader(source);\n        var accepted = new HashSet<String>();\n        long sum = 0;\n        int duplicates = 0, rejected = 0;\n        for (String line; (line = reader.readLine()) != null;) {\n            if (line.isBlank()) continue;\n            String[] parts = line.strip().split(\"\\\\p{javaWhitespace}+\");\n            if (parts.length != 2) {\n                rejected++;\n                continue;\n            }\n            try {\n                long delta = Long.parseLong(parts[1]);\n                if (accepted.contains(parts[0])) {\n                    duplicates++;\n                    continue;\n                }\n                sum = Math.addExact(sum, delta);\n                accepted.add(parts[0]);\n            } catch (NumberFormatException | ArithmeticException ex) {\n                rejected++;\n            }\n        }\n        return new Summary(sum, duplicates, rejected);\n    }",
   "ket_qua": "Summary[sum=9, duplicates=1, rejected=2]\n-1\nSummary[sum=9223372036854775806, duplicates=0, rejected=2]\n-1\nSummary[sum=0, duplicates=0, rejected=0]\n-1\nSummary[sum=0, duplicates=0, rejected=0]\n-1",
   "rubric": [
    [
     "part1",
     "Read lines and preserve reader ownership",
     "Đọc dòng và giữ quyền sở hữu reader",
     3
    ],
    [
     "part2",
     "Validate and count malformed rows",
     "Kiểm tra và đếm dòng sai",
     3
    ],
    [
     "part3",
     "Deduplicate accepted IDs only",
     "Chỉ loại trùng ID đã nhận",
     2
    ],
    [
     "part4",
     "Detect overflow without losing state",
     "Phát hiện tràn và giữ state",
     2
    ]
   ],
   "sai": [
    [
     "Sai điều kiện",
     "Math.addExact(sum, delta)",
     "sum + delta"
    ]
   ],
   "dung": [
    [
     "Cách khác",
     "new HashSet<String>()",
     "new TreeSet<String>()"
    ]
   ]
  },
  {
   "id": "PE-D",
   "ch": 8,
   "nguon": "jvc-8-5-atomic-cas",
   "points": 2,
   "en": "<p>Tickets for a concert are sold by many threads at once. A group must get neighbouring numbers, no ticket may be sold twice, and buyers must not queue behind a lock.</p><p>Implement <code>static class Tickets</code>:</p><ul><li><code>Tickets(int capacity)</code>: <code>capacity</code> is not negative. Tickets are numbered from 1.</li><li><code>int take(int amount)</code>: if <code>amount</code> lies between 1 and the number of tickets left, reserve that many consecutive tickets in one atomic step and return the <b>first</b> number.</li><li>For any other <code>amount</code> return <code>-1</code> and change nothing.</li><li><code>int left()</code>: the number of tickets still available.</li><li>All methods must be thread-safe, and each call must appear to happen at one single moment (linearizable). Use an atomic counter. <code>synchronized</code> and locks are not allowed.</li></ul><p><b>Example.</b> With <code>new Tickets(10)</code>, <code>take(4)</code> returns 1 and reserves 1 to 4. <code>take(7)</code> returns <code>-1</code> because only 6 are left, and <code>left()</code> is still 6. <code>take(6)</code> returns 5 and reserves 5 to 10.</p><p><b>Grading (10 parts):</b> checking before reserving 3, an atomic retry under contention 3, the right first number and rest 2, no overflow or half-done change 2. Reading the counter and then changing it in a second step lets two threads pass the same check.</p>",
   "vi": "<p>Vé hoà nhạc được nhiều luồng bán cùng lúc. Một nhóm phải nhận các số liền nhau, không vé nào bán hai lần, và người mua không phải xếp hàng sau một cái khoá.</p><p>Viết <code>static class Tickets</code>:</p><ul><li><code>Tickets(int capacity)</code>: <code>capacity</code> không âm. Vé đánh số từ 1.</li><li><code>int take(int amount)</code>: nếu <code>amount</code> nằm trong khoảng từ 1 tới số vé còn lại thì giữ từng đó vé liên tiếp trong một bước nguyên tử và trả số <b>đầu tiên</b>.</li><li>Với <code>amount</code> khác thì trả <code>-1</code> và không đổi gì.</li><li><code>int left()</code>: số vé còn bán được.</li><li>Mọi hàm phải an toàn đa luồng, và mỗi lời gọi phải như xảy ra tại một thời điểm duy nhất (linearizable). Dùng bộ đếm nguyên tử. Không được dùng <code>synchronized</code> và khoá.</li></ul><p><b>Ví dụ.</b> Với <code>new Tickets(10)</code>, <code>take(4)</code> trả 1 và giữ vé 1 tới 4. <code>take(7)</code> trả <code>-1</code> vì chỉ còn 6, và <code>left()</code> vẫn là 6. <code>take(6)</code> trả 5 và giữ vé 5 tới 10.</p><p><b>Cách chấm (10 phần):</b> kiểm trước khi giữ vé 3, thử lại nguyên tử khi tranh chấp 3, đúng số đầu và số còn lại 2, không tràn số và không đổi dở dang 2. Đọc bộ đếm rồi mới sửa ở bước thứ hai là để hai luồng cùng qua một phép kiểm.</p>",
   "cho": "import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\nimport java.util.function.*;\nimport java.util.stream.*;\nclass Main {\n    // Ticket numbers are one-based.",
   "viet": "// tickets",
   "chay": "    public static void main(String[] args) throws Exception {\n        var tickets = new Tickets(5);\n        for (int n : List.of(0, -1, 3, 4, 2, 1)) {\n            System.out.println(tickets.take(n) + \"/\" + tickets.left());\n        }\n        var large = new Tickets(Integer.MAX_VALUE);\n        System.out.println(large.take(Integer.MAX_VALUE) + \"/\" + large.left());\n        var shared = new Tickets(300);\n        var ranges = new ConcurrentLinkedQueue<Integer>();\n        try (var pool = Executors.newFixedThreadPool(8)) {\n            var tasks = new ArrayList<Future<?>>();\n            for (int i = 0; i < 8; i++) tasks.add(pool.submit(() -> {\n                for (int k = 0; k < 30; k++) {\n                    int start = shared.take(3);\n                    if (start != -1) ranges.add(start);\n                }\n            }));\n            for (var task : tasks) task.get();\n        }\n        var sorted = ranges.stream().sorted().toList();\n        System.out.println(sorted.equals(IntStream.range(0,100).map(i -> 3*i+1).boxed().toList()));\n        System.out.println(shared.left());\n    }\n}",
   "giai": "    static class Tickets {\n        private final int capacity;\n        private final AtomicInteger remaining;\n        Tickets(int capacity) {\n            this.capacity = capacity;\n            this.remaining = new AtomicInteger(capacity);\n        }\n        int left() { return remaining.get(); }\n        int take(int amount) {\n            while (true) {\n                int before = remaining.get();\n                if (amount <= 0 || amount > before) return -1;\n                if (remaining.compareAndSet(before, before - amount)) {\n                    return capacity - before + 1;\n                }\n            }\n        }\n    }",
   "ket_qua": "-1/5\n-1/5\n1/2\n-1/2\n4/0\n-1/0\n1/0\ntrue\n0",
   "rubric": [
    [
     "part1",
     "Check range before reserving",
     "Kiểm tra phạm vi trước khi đặt",
     3
    ],
    [
     "part2",
     "Retry atomically on contention",
     "Thử lại nguyên tử khi tranh chấp",
     3
    ],
    [
     "part3",
     "Return first ticket and remaining count",
     "Trả vé đầu và số còn lại",
     2
    ],
    [
     "part4",
     "Avoid overflow and partial writes",
     "Tránh tràn và ghi dở",
     2
    ]
   ],
   "sai": [
    [
     "Sai điều kiện",
     "amount > before",
     "amount >= before"
    ]
   ],
   "dung": [
    [
     "Cách khác",
     "capacity - before + 1",
     "capacity - (before - amount) - amount + 1"
    ]
   ]
  },
  {
   "id": "PE-E",
   "ch": 14,
   "nguon": "jvc-14-1-ctcache-de-bai",
   "points": 2,
   "en": "<p>You replay the log of a cache and report which keys expired and when. Replacing or deleting a key makes its old deadline worthless, and that is the difficult part.</p><p>Implement <code>static List&lt;String&gt; expire(List&lt;Event&gt; events)</code>. Event times are not negative and never decrease. For each event do two things in this order:</p><ul><li><b>First</b> report every key whose expiry time is less than or equal to <code>event.now()</code>, and remove it. Report by expiry time, then by key, in the form <code>expiry:key</code>.</li><li><b>Then</b> apply the event. <code>put</code> stores the key, replacing an older entry, with expiry <code>now + ttl</code>. <code>drop</code> removes the key. <code>tick</code> does nothing.</li><li>Only the <b>latest</b> deadline of a key counts. Deadlines of replaced or dropped entries must not be reported.</li><li>Stop after the last event. Keys that are still alive are not reported. <code>ttl</code> is positive and <code>now + ttl</code> fits into a <code>long</code>.</li><li>Aim for O(n log n) for n events; scanning all keys at every event is too slow for full marks.</li></ul><p><b>Example.</b> Events: <code>0 put a ttl 5</code>, <code>1 put b ttl 2</code>, <code>2 put a ttl 9</code>, <code>6 tick</code>. The result is <code>[3:b]</code>.</p><ul><li><code>b</code> was due at 3 and is reported when the event at time 6 arrives, with its own expiry time 3.</li><li><code>a</code> was due at 5 at first, but it was replaced at time 2 and now lives until 11.</li></ul><p><b>Grading (10 parts):</b> deadlines in the right order 3, old deadlines ignored 3, expiry before the event is applied 2, output format and O(n log n) 2. Consider a <code>put</code> that arrives exactly when the old entry of the same key expires.</p>",
   "vi": "<p>Bạn chạy lại nhật ký của một cache và báo khoá nào hết hạn, lúc nào. Thay hoặc xoá một khoá làm hạn cũ của nó mất giá trị, và đó là phần khó.</p><p>Viết <code>static List&lt;String&gt; expire(List&lt;Event&gt; events)</code>. Thời gian của các sự kiện không âm và không bao giờ giảm. Với mỗi sự kiện, làm hai việc theo thứ tự này:</p><ul><li><b>Trước hết</b> báo mọi khoá có hạn nhỏ hơn hoặc bằng <code>event.now()</code> rồi xoá nó. Báo theo thời điểm hết hạn, sau đó theo khoá, dạng <code>expiry:key</code>.</li><li><b>Sau đó</b> áp sự kiện. <code>put</code> lưu khoá, thay mục cũ nếu có, với hạn <code>now + ttl</code>. <code>drop</code> xoá khoá. <code>tick</code> không làm gì.</li><li>Chỉ hạn <b>mới nhất</b> của một khoá có hiệu lực. Hạn của mục đã bị thay hoặc bị xoá thì không được báo.</li><li>Dừng sau sự kiện cuối. Khoá còn sống thì không báo. <code>ttl</code> dương và <code>now + ttl</code> nằm trong <code>long</code>.</li><li>Hướng tới O(n log n) với n sự kiện; quét mọi khoá ở mỗi sự kiện là quá chậm để được trọn điểm.</li></ul><p><b>Ví dụ.</b> Các sự kiện: <code>0 put a ttl 5</code>, <code>1 put b ttl 2</code>, <code>2 put a ttl 9</code>, <code>6 tick</code>. Kết quả là <code>[3:b]</code>.</p><ul><li><code>b</code> tới hạn lúc 3 và được báo khi sự kiện ở thời điểm 6 tới, với đúng hạn của nó là 3.</li><li><code>a</code> ban đầu tới hạn lúc 5, nhưng bị thay ở thời điểm 2 nên giờ sống tới 11.</li></ul><p><b>Cách chấm (10 phần):</b> hạn đúng thứ tự 3, bỏ qua hạn cũ 3, xử lý hết hạn trước khi áp sự kiện 2, định dạng đầu ra và O(n log n) 2. Hãy nghĩ tới lần <code>put</code> rơi đúng lúc mục cũ của cùng khoá hết hạn.</p>",
   "cho": "import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\nimport java.util.function.*;\nimport java.util.stream.*;\nclass Main {\n    record Event(long now, String op, String key, long ttl) {}\n    record Deadline(long at, String key) {}",
   "viet": "// expire",
   "chay": "    public static void main(String[] args) throws Exception {\n        System.out.println(expire(List.of(new Event(0,\"put\",\"z\",3), new Event(0,\"put\",\"a\",3),\n            new Event(1,\"put\",\"b\",2), new Event(2,\"put\",\"b\",4), new Event(2,\"put\",\"q\",3),\n            new Event(3,\"drop\",\"z\",0), new Event(4,\"drop\",\"q\",0), new Event(6,\"put\",\"b\",10))));\n        System.out.println(expire(List.of(new Event(1,\"put\",\"m\",1), new Event(1,\"put\",\"m\",1),\n            new Event(2,\"tick\",\"\",0), new Event(3,\"tick\",\"\",0))));\n        System.out.println(expire(List.of()));\n    }\n}",
   "giai": "    static List<String> expire(List<Event> events) {\n        var pending = new PriorityQueue<>(Comparator.comparingLong(Deadline::at)\n            .thenComparing(Deadline::key));\n        var active = new HashMap<String,Deadline>();\n        var result = new ArrayList<String>();\n        for (var event : events) {\n            while (!pending.isEmpty() && pending.peek().at() <= event.now()) {\n                var d = pending.remove();\n                if (active.remove(d.key(), d)) result.add(d.at() + \":\" + d.key());\n            }\n            if (event.op().equals(\"drop\")) active.remove(event.key());\n            if (event.op().equals(\"put\")) {\n                var d = new Deadline(event.now() + event.ttl(), event.key());\n                active.put(event.key(), d);\n                pending.add(d);\n            }\n        }\n        return result;\n    }",
   "ket_qua": "[3:a, 3:z, 6:b]\n[2:m]\n[]",
   "rubric": [
    [
     "part1",
     "Schedule and order deadlines",
     "Lập lịch và sắp hạn",
     3
    ],
    [
     "part2",
     "Cancel obsolete deadlines",
     "Huỷ hạn cũ",
     3
    ],
    [
     "part3",
     "Process boundaries before each event",
     "Xử lý mốc biên trước từng sự kiện",
     2
    ],
    [
     "part4",
     "Format results in O(n log n) time",
     "Định dạng kết quả trong O(n log n)",
     2
    ]
   ],
   "sai": [
    [
     "Sai điều kiện",
     "pending.peek().at() <= event.now()",
     "pending.peek().at() < event.now()"
    ]
   ],
   "dung": [
    [
     "Cách khác",
     "pending.remove()",
     "pending.poll()"
    ]
   ]
  }
 ]
});
