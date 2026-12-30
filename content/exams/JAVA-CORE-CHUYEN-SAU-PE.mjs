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
   "en": "<p><b>Chapter 3</b> · <code>routes</code></p><p>A dispatcher receives route edits in order. Implement <code>static List&lt;String&gt; routes(List&lt;Edit&gt; edits, String prefix)</code>. Each edit sets a path’s destination or removes that exact path if destination is null. Return surviving paths starting with prefix, as path=destination, in order of first insertion since the last deletion. Updating a path keeps its position. Empty prefix matches all. Paths and prefixes are case-sensitive. Do not mutate edits.</p>",
   "vi": "<p><b>Chương 3</b> · <code>routes</code></p><p>Bộ điều phối nhận các lần sửa tuyến theo thứ tự. Viết <code>static List&lt;String&gt; routes(List&lt;Edit&gt; edits, String prefix)</code>. Mỗi edit đặt đích cho path hoặc xoá đúng path đó nếu destination là null. Trả các path còn tồn tại bắt đầu bằng prefix dưới dạng path=destination, theo thứ tự thêm lần đầu kể từ lần xoá gần nhất. Đổi đích giữ nguyên vị trí. Prefix rỗng khớp tất cả. Phân biệt hoa thường. Không sửa edits.</p>",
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
   "en": "<p><b>Chapter 4</b> · <code>audit</code></p><p>Build a JDK proxy with <code>static Desk audit(Desk target, List&lt;String&gt; log)</code>. Forward all Desk calls exactly once with the original arguments and return their results. For methods marked Trace, append methodName:ok on success or methodName:fail on failure, after the call. Preserve the original throwable, including checked exceptions. Leave unmarked calls unlogged. Object methods are outside grading. The log is mutable and calls are sequential.</p>",
   "vi": "<p><b>Chương 4</b> · <code>audit</code></p><p>Tạo JDK proxy bằng <code>static Desk audit(Desk target, List&lt;String&gt; log)</code>. Chuyển mọi lời gọi Desk đúng một lần với đối số gốc và trả kết quả. Với phương thức đánh dấu Trace, thêm methodName:ok khi thành công hoặc methodName:fail khi lỗi, sau lời gọi. Giữ nguyên throwable gốc, kể cả checked exception. Không ghi log hàm không đánh dấu. Không chấm phương thức Object. Log sửa được, các lời gọi tuần tự.</p>",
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
   "en": "<p><b>Chapter 5</b> · <code>replay</code></p><p>Implement <code>static Summary replay(Reader source) throws IOException</code> for a counter journal. Read one line at a time without closing source. Ignore blank lines. Each other line has two whitespace-separated tokens, a case-sensitive ID and a signed decimal long accepted by Long.parseLong. Count malformed rows as rejected. A valid ID applies only on its first valid row. Count later valid rows for that ID as duplicates. Reject a row if adding it would overflow long and do not reserve its ID. Return the sum, duplicate count and rejection count. Propagate read failures.</p>",
   "vi": "<p><b>Chương 5</b> · <code>replay</code></p><p>Viết <code>static Summary replay(Reader source) throws IOException</code> cho nhật ký bộ đếm. Đọc từng dòng, không đóng source. Bỏ qua dòng trắng. Mỗi dòng còn lại có hai token cách nhau bằng khoảng trắng, ID phân biệt hoa thường và số long thập phân có dấu theo Long.parseLong. Đếm dòng sai định dạng vào rejected. ID chỉ áp dụng ở dòng hợp lệ đầu tiên. Dòng hợp lệ sau đó cùng ID tính là duplicate. Từ chối dòng gây tràn long và không giữ ID của nó. Trả tổng, số dòng trùng và số bị từ chối. Truyền lỗi đọc ra ngoài.</p>",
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
   "en": "<p><b>Chapter 8</b> · <code>tickets</code></p><p>Implement <code>static class Tickets</code> with constructor <code>Tickets(int capacity)</code>, <code>int take(int amount)</code> and <code>int left()</code>. Capacity is nonnegative. A valid request for 1 to the remaining count atomically reserves a contiguous range and returns its first ticket number, starting at 1. Reject other requests with -1 and no change. All calls must be thread-safe and linearizable. Do not serialize callers with a lock or synchronized. Use an atomic counter.</p>",
   "vi": "<p><b>Chương 8</b> · <code>tickets</code></p><p>Viết <code>static class Tickets</code> với constructor <code>Tickets(int capacity)</code>, <code>int take(int amount)</code> và <code>int left()</code>. Capacity không âm. Yêu cầu từ 1 đến số còn lại đặt nguyên tử một dải liên tiếp, trả số vé đầu, bắt đầu từ 1. Yêu cầu khác trả -1 và giữ nguyên số vé. Mọi lời gọi phải an toàn đa luồng và có thể tuyến tính hoá. Không dùng lock hay synchronized để tuần tự hoá. Dùng bộ đếm atomic.</p>",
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
   "en": "<p><b>Chapter 14</b> · <code>expire</code></p><p>Implement <code>static List&lt;String&gt; expire(List&lt;Event&gt; events)</code>. Process a cache trace with nondecreasing nonnegative times. A put replaces the key and sets its expiry to now + ttl, with ttl positive and the sum fitting long. A drop removes the key. A tick changes nothing. Before each event, report all still-current keys due at or before its time, in expiry order then key order, as expiry:key. Remove each reported key. Ignore obsolete deadlines after replacement or deletion. Stop after the last event. Aim for O(n log n) time.</p>",
   "vi": "<p><b>Chương 14</b> · <code>expire</code></p><p>Viết <code>static List&lt;String&gt; expire(List&lt;Event&gt; events)</code>. Xử lý log cache có thời gian không âm, không giảm. Put thay mục cùng khoá và đặt hạn now + ttl, ttl dương và tổng nằm trong long. Drop xoá khoá. Tick không thay đổi gì. Trước mỗi sự kiện, báo mọi khoá còn hiệu lực trong cache có hạn tới hoặc trước thời điểm đó, theo hạn rồi theo thứ tự khoá, dạng expiry:key. Xoá từng khoá đã báo. Bỏ qua hạn cũ sau khi thay hoặc xoá. Dừng sau sự kiện cuối. Hướng tới O(n log n).</p>",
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
