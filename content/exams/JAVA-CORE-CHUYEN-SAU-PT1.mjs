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
 "loai": "PT",
 "thuTu": 1,
 "ma": "PT1",
 "tu": 0,
 "den": 4,
 "tenEn": "Java Core · JVM, values and collections",
 "tenVi": "Java Core · JVM, giá trị và collection",
 "moTaEn": "Section 0 – Chapter 4. 24 multiple-choice questions and two coding tasks. Java 21, standard library only",
 "moTaVi": "Mục 0 – Chương 4. 24 câu trắc nghiệm và hai bài lập trình. Java 21, chỉ thư viện chuẩn",
 "cau": [
  {
   "ch": 0,
   "nguon": "jvc-0-1-doc-ma-nguon-jdk",
   "en": "<p><b>Section 0</b> · A blog quotes JDK 8 to explain HashMap buckets. How do you check the layout on your JDK 21 build?</p>",
   "vi": "<p><b>Mục 0</b> · Blog trích JDK 8 để giải thích bucket của HashMap. Kiểm tra cấu trúc trên bản JDK 21 đang dùng thế nào?</p>",
   "pa": [
    [
     "Read that build’s source",
     "Đọc mã nguồn đúng bản"
    ],
    [
     "Read the Map contract",
     "Đọc hợp đồng Map"
    ],
    [
     "Print one map’s keys",
     "In khoá của một map"
    ],
    [
     "Check the target flag",
     "Kiểm tra cờ target"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Read that build’s source</b> Layout is implementation detail.<br><b>Read the Map contract</b> It specifies behavior.<br><b>Print one map’s keys</b> Iteration hides links.<br><b>Check the target flag</b> It controls class output.",
   "gtVi": "<b>Đọc mã nguồn đúng bản</b> Cấu trúc phụ thuộc bản cài đặt.<br><b>Đọc hợp đồng Map</b> Hợp đồng quy định hành vi.<br><b>In khoá của một map</b> Duyệt khoá không cho thấy liên kết.<br><b>Kiểm tra cờ target</b> Cờ này chi phối tệp class đầu ra."
  },
  {
   "ch": 0,
   "nguon": "jvc-0-8-bat-dau-tai-day",
   "en": "<p><b>Section 0</b> · A team builds with JDK 21. Its container runs prebuilt classes with a matching runtime image and no javac. Which change makes that image insufficient?</p>",
   "vi": "<p><b>Mục 0</b> · Nhóm build bằng JDK 21. Container chạy class đã build bằng runtime tương thích, không có javac. Thay đổi nào khiến runtime đó không đủ?</p>",
   "pa": [
    [
     "Compile new source at startup",
     "Biên dịch mã mới lúc khởi động"
    ],
    [
     "Load a precompiled plugin class",
     "Tải class plugin đã biên dịch"
    ],
    [
     "Read a package resource stream",
     "Đọc stream tài nguyên trong package"
    ],
    [
     "Invoke an existing static method",
     "Gọi hàm static đã có"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Compile new source at startup</b> The image needs compiler support for that step.<br><b>Load a precompiled plugin class</b> The runtime can load compatible bytecode.<br><b>Read a package resource stream</b> Reading data needs no compiler.<br><b>Invoke an existing static method</b> Its bytecode is already present.",
   "gtVi": "<b>Biên dịch mã mới lúc khởi động</b> Bước này cần hỗ trợ biên dịch.<br><b>Tải class plugin đã biên dịch</b> Runtime tải được bytecode tương thích.<br><b>Đọc stream tài nguyên trong package</b> Đọc dữ liệu không cần biên dịch.<br><b>Gọi hàm static đã có</b> Bytecode của hàm đã có."
  },
  {
   "ch": 0,
   "nguon": "jvc-0-9-bat-dau-khi-khong-co",
   "en": "<p><b>Section 0</b> · A sample succeeds once. Which follow-up checks whether every conforming implementation must behave that way?</p>",
   "vi": "<p><b>Mục 0</b> · Ví dụ chạy đúng một lần. Làm gì để biết mọi bản cài đặt đúng chuẩn đều phải xử lý như vậy?</p>",
   "pa": [
    [
     "Compare the specification",
     "Đối chiếu đặc tả"
    ],
    [
     "Repeat the same input",
     "Lặp lại cùng đầu vào"
    ],
    [
     "Read a private method",
     "Đọc phương thức private"
    ],
    [
     "Compare two timings",
     "So hai lần đo thời gian"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Compare the specification</b> It defines the guarantee.<br><b>Repeat the same input</b> That samples one case.<br><b>Read a private method</b> Other builds can differ.<br><b>Compare two timings</b> Timing measures cost.",
   "gtVi": "<b>Đối chiếu đặc tả</b> Đặc tả nêu cam kết.<br><b>Lặp lại cùng đầu vào</b> Bạn vẫn chỉ thử một ca.<br><b>Đọc phương thức private</b> Bản khác có thể làm khác.<br><b>So hai lần đo thời gian</b> Thời gian chỉ đo chi phí."
  },
  {
   "ch": 0,
   "nguon": "jvc-0-1-doc-ma-nguon-jdk",
   "en": "<p><b>Section 0</b> · A colleague links to a newer OpenJDK commit. How can you check which invocation your deployed class actually contains?</p>",
   "vi": "<p><b>Mục 0</b> · Đồng nghiệp dẫn commit OpenJDK mới hơn. Làm sao kiểm tra lệnh gọi thực tế trong class đã triển khai?</p>",
   "pa": [
    [
     "Disassemble that class",
     "Dịch ngược class đó"
    ],
    [
     "Inspect a heap histogram",
     "Xem biểu đồ heap"
    ],
    [
     "List build dependencies",
     "Liệt kê dependency"
    ],
    [
     "Trace a different build",
     "Theo dõi bản build khác"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Disassemble that class</b> Bytecode records the call site.<br><b>Inspect a heap histogram</b> Counts omit instructions.<br><b>List build dependencies</b> The tree omits method bodies.<br><b>Trace a different build</b> The compiler output may differ.",
   "gtVi": "<b>Dịch ngược class đó</b> Bytecode ghi vị trí gọi.<br><b>Xem biểu đồ heap</b> Số lượng không chứa lệnh.<br><b>Liệt kê dependency</b> Cây phụ thuộc thiếu thân hàm.<br><b>Theo dõi bản build khác</b> Đầu ra biên dịch có thể khác."
  },
  {
   "ch": 1,
   "nguon": "jvc-1-1-bytecode-javap",
   "en": "<p><b>Chapter 1</b> · An instance method takes a long then a String. Which local slot holds the String on entry?</p>",
   "vi": "<p><b>Chương 1</b> · Hàm instance nhận long rồi String. Khi vào hàm, String ở slot nào?</p>",
   "pa": [
    [
     "Slot 3",
     "Slot 3"
    ],
    [
     "Slot 2",
     "Slot 2"
    ],
    [
     "Slot 1",
     "Slot 1"
    ],
    [
     "Slot 4",
     "Slot 4"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Slot 3</b> <code>this</code> takes 0 and long takes 1–2.<br><b>Slot 2</b> That ends the long.<br><b>Slot 1</b> That starts the long.<br><b>Slot 4</b> There is no padding.",
   "gtVi": "<b>Slot 3</b> <code>this</code> chiếm 0, long chiếm 1–2.<br><b>Slot 2</b> Đó là slot cuối của long.<br><b>Slot 1</b> Đó là slot đầu của long.<br><b>Slot 4</b> Không có slot đệm."
  },
  {
   "ch": 1,
   "nguon": "jvc-1-2-classloader",
   "en": "<p><b>Chapter 1</b> · Two plugins define separate copies of the same interface. A cast fails. What should both delegate to the parent loader?</p>",
   "vi": "<p><b>Chương 1</b> · Hai plugin tự định nghĩa hai bản cùng interface. Ép kiểu thất bại. Cả hai nên giao việc tải gì cho loader cha?</p>",
   "pa": [
    [
     "The shared API types",
     "Các kiểu API dùng chung"
    ],
    [
     "Only plugin resources",
     "Chỉ tài nguyên plugin"
    ],
    [
     "Only implementation classes",
     "Chỉ lớp cài đặt"
    ],
    [
     "Only configuration files",
     "Chỉ tệp cấu hình"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The shared API types</b> One defining loader gives a common type.<br><b>Only plugin resources</b> Resources do not define types.<br><b>Only implementation classes</b> The interfaces still conflict.<br><b>Only configuration files</b> Settings cannot unify classes.",
   "gtVi": "<b>Các kiểu API dùng chung</b> Cùng loader định nghĩa thì cùng kiểu.<br><b>Chỉ tài nguyên plugin</b> Tài nguyên không định nghĩa kiểu.<br><b>Chỉ lớp cài đặt</b> Hai interface vẫn xung đột.<br><b>Chỉ tệp cấu hình</b> Cấu hình không hợp nhất lớp."
  },
  {
   "ch": 1,
   "nguon": "jvc-1-3-vung-nho-doi-tuong",
   "en": "<p><b>Chapter 1</b> · A tiny queue retains gigabytes. Which metric estimates the memory freed if its last root path disappears?</p>",
   "vi": "<p><b>Chương 1</b> · Hàng đợi nhỏ giữ hàng GB. Số nào ước tính bộ nhớ được giải phóng khi mất đường cuối từ root tới nó?</p>",
   "pa": [
    [
     "Queue retained size",
     "Retained size của hàng đợi"
    ],
    [
     "Queue shallow size",
     "Shallow size của hàng đợi"
    ],
    [
     "Total heap capacity",
     "Tổng dung lượng heap"
    ],
    [
     "Live thread count",
     "Số thread còn sống"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Queue retained size</b> It includes dominated objects.<br><b>Queue shallow size</b> This counts the queue alone.<br><b>Total heap capacity</b> It includes unrelated space.<br><b>Live thread count</b> It omits ownership.",
   "gtVi": "<b>Retained size của hàng đợi</b> Số này tính cả đối tượng chỉ tới được qua hàng đợi.<br><b>Shallow size của hàng đợi</b> Số này chỉ tính chính hàng đợi.<br><b>Tổng dung lượng heap</b> Dung lượng gồm cả vùng khác.<br><b>Số thread còn sống</b> Số thread không cho biết ai giữ dữ liệu."
  },
  {
   "ch": 1,
   "nguon": "jvc-1-4-gc-chuyen-sau",
   "en": "<p><b>Chapter 1</b> · At a fixed allocation rate, what could increase G1 evacuation work?</p>",
   "vi": "<p><b>Chương 1</b> · Giữ nguyên tốc độ cấp phát, thay đổi nào có thể tăng việc sao chép của G1 khi evacuation?</p>",
   "pa": [
    [
     "Hold batches longer",
     "Giữ lô dữ liệu lâu hơn"
    ],
    [
     "Drop references early",
     "Bỏ tham chiếu sớm"
    ],
    [
     "Shorten object lifetimes",
     "Rút ngắn vòng đời"
    ],
    [
     "Discard each batch at once",
     "Bỏ từng lô ngay lập tức"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Hold batches longer</b> More objects can survive.<br><b>Drop references early</b> Dead objects need no copy.<br><b>Shorten object lifetimes</b> Fewer objects survive.<br><b>Discard each batch at once</b> This favors reclamation.",
   "gtVi": "<b>Giữ lô dữ liệu lâu hơn</b> Nhiều đối tượng có thể sống sót hơn.<br><b>Bỏ tham chiếu sớm</b> Đối tượng chết không cần sao chép.<br><b>Rút ngắn vòng đời</b> Ít đối tượng sống sót hơn.<br><b>Bỏ từng lô ngay lập tức</b> Cách này giúp thu hồi sớm."
  },
  {
   "ch": 1,
   "nguon": "jvc-1-5-jit",
   "en": "<p><b>Chapter 1</b> · The first request is slower than later ones. How do you isolate steady-state throughput?</p>",
   "vi": "<p><b>Chương 1</b> · Request đầu chậm hơn các request sau. Đo riêng throughput khi đã ổn định thế nào?</p>",
   "pa": [
    [
     "Warm up then repeat",
     "Làm nóng rồi đo nhiều lần"
    ],
    [
     "Restart before each run",
     "Khởi động lại mỗi lượt"
    ],
    [
     "Time the first call only",
     "Chỉ đo lần gọi đầu"
    ],
    [
     "Include startup each time",
     "Luôn tính cả khởi động"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Warm up then repeat</b> Hot code can compile first.<br><b>Restart before each run</b> Cold costs recur.<br><b>Time the first call only</b> That measures cold behavior.<br><b>Include startup each time</b> Startup mixes in extra work.",
   "gtVi": "<b>Làm nóng rồi đo nhiều lần</b> JIT có thời gian biên dịch mã chạy nhiều.<br><b>Khởi động lại mỗi lượt</b> Chi phí ban đầu lặp lại.<br><b>Chỉ đo lần gọi đầu</b> Đó là trạng thái chưa làm nóng.<br><b>Luôn tính cả khởi động</b> Khởi động gộp thêm việc khác."
  },
  {
   "ch": 2,
   "nguon": "jvc-2-1-primitive-wrapper",
   "en": "<p><b>Chapter 2</b> · What is printed?</p><pre><code>int n = 1_500_000_000;\nSystem.out.println((long)(n + n));</code></pre>",
   "vi": "<p><b>Chương 2</b> · Kết quả in ra là gì?</p><pre><code>int n = 1_500_000_000;\nSystem.out.println((long)(n + n));</code></pre>",
   "pa": [
    [
     "-1294967296",
     "-1294967296"
    ],
    [
     "3000000000",
     "3000000000"
    ],
    [
     "1500000000",
     "1500000000"
    ],
    [
     "1500000001",
     "1500000001"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>-1294967296</b> The int sum wraps before widening.<br><b>3000000000</b> This needs a cast before addition.<br><b>1500000000</b> Both operands contribute.<br><b>1500000001</b> No increment occurs.",
   "gtVi": "<b>-1294967296</b> Tổng int tràn trước khi mở rộng kiểu.<br><b>3000000000</b> Muốn vậy phải ép kiểu trước khi cộng.<br><b>1500000000</b> Cả hai toán hạng đều tham gia.<br><b>1500000001</b> Không có phép tăng."
  },
  {
   "ch": 2,
   "nguon": "jvc-2-2-string-ben-trong",
   "en": "<p><b>Chapter 2</b> · What does the log contain?</p><pre><code>StringBuilder s = new StringBuilder(\"ab\");\nString old = s.toString();\ns.setCharAt(0, 'x');\nSystem.out.println(old + \"/\" + s);</code></pre>",
   "vi": "<p><b>Chương 2</b> · Log chứa gì?</p><pre><code>StringBuilder s = new StringBuilder(\"ab\");\nString old = s.toString();\ns.setCharAt(0, 'x');\nSystem.out.println(old + \"/\" + s);</code></pre>",
   "pa": [
    [
     "ab/xb",
     "ab/xb"
    ],
    [
     "xb/xb",
     "xb/xb"
    ],
    [
     "ab/ab",
     "ab/ab"
    ],
    [
     "xb/ab",
     "xb/ab"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>ab/xb</b> The String is a snapshot.<br><b>xb/xb</b> The old String cannot change.<br><b>ab/ab</b> The builder is mutable.<br><b>xb/ab</b> The write targets the builder.",
   "gtVi": "<b>ab/xb</b> String giữ nội dung lúc tạo.<br><b>xb/xb</b> String cũ không thể đổi.<br><b>ab/ab</b> Builder có thể sửa được.<br><b>xb/ab</b> Lệnh ghi tác động lên builder."
  },
  {
   "ch": 2,
   "nguon": "jvc-2-3-hop-dong-doi-tuong",
   "en": "<p><b>Chapter 2</b> · Two records hold distinct byte arrays with identical contents. Why can generated equality return false?</p>",
   "vi": "<p><b>Chương 2</b> · Hai record chứa hai mảng byte khác nhau nhưng cùng nội dung. Vì sao equals sinh tự động có thể trả false?</p>",
   "pa": [
    [
     "Arrays compare by identity",
     "Mảng so theo danh tính"
    ],
    [
     "Records ignore components",
     "Record bỏ qua thành phần"
    ],
    [
     "Array lengths vary by caller",
     "Độ dài mảng tuỳ bên gọi"
    ],
    [
     "Records compare hashes only",
     "Record chỉ so hash"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Arrays compare by identity</b> The arrays are distinct objects.<br><b>Records ignore components</b> Generated equality checks them.<br><b>Array lengths vary by caller</b> Each length is fixed.<br><b>Records compare hashes only</b> A hash alone cannot prove equality.",
   "gtVi": "<b>Mảng so theo danh tính</b> Hai mảng là hai đối tượng riêng.<br><b>Record bỏ qua thành phần</b> Equals sinh tự động xét các thành phần.<br><b>Độ dài mảng tuỳ bên gọi</b> Độ dài mỗi mảng cố định.<br><b>Record chỉ so hash</b> Chỉ hash không đủ chứng minh bằng nhau."
  },
  {
   "ch": 2,
   "nguon": "jvc-2-1-primitive-wrapper",
   "en": "<p><b>Chapter 2</b> · Which assignment preserves the value of every int n?</p>",
   "vi": "<p><b>Chương 2</b> · Phép gán nào giữ nguyên giá trị với mọi int n?</p>",
   "pa": [
    [
     "<code>double d = n;</code>",
     "<code>double d = n;</code>"
    ],
    [
     "<code>float f = n;</code>",
     "<code>float f = n;</code>"
    ],
    [
     "<code>short s = (short)n;</code>",
     "<code>short s = (short)n;</code>"
    ],
    [
     "<code>byte b = (byte)n;</code>",
     "<code>byte b = (byte)n;</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b><code>double d = n;</code></b> Double has enough precision.<br><b><code>float f = n;</code></b> Float rounds some large integers.<br><b><code>short s = (short)n;</code></b> Short drops high bits.<br><b><code>byte b = (byte)n;</code></b> Byte keeps only eight bits.",
   "gtVi": "<b><code>double d = n;</code></b> Double đủ độ chính xác.<br><b><code>float f = n;</code></b> Float làm tròn một số int lớn.<br><b><code>short s = (short)n;</code></b> Short bỏ các bit cao.<br><b><code>byte b = (byte)n;</code></b> Byte chỉ giữ tám bit."
  },
  {
   "ch": 2,
   "nguon": "jvc-2-2-string-ben-trong",
   "en": "<p><b>Chapter 2</b> · A search checks <code>text.indexOf(term) &gt; 0</code>. Which test would expose a false negative?</p>",
   "vi": "<p><b>Chương 2</b> · Tìm kiếm dùng <code>text.indexOf(term) &gt; 0</code>. Ca nào phát hiện kết quả âm tính giả?</p>",
   "pa": [
    [
     "Search for ab in abcd",
     "Tìm ab trong abcd"
    ],
    [
     "Search for cd in abcd",
     "Tìm cd trong abcd"
    ],
    [
     "Search for d in abcd",
     "Tìm d trong abcd"
    ],
    [
     "Search for bc in abcd",
     "Tìm bc trong abcd"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Search for ab in abcd</b> Zero fails the test.<br><b>Search for cd in abcd</b> Index two passes.<br><b>Search for d in abcd</b> Index three passes.<br><b>Search for bc in abcd</b> Index one passes.",
   "gtVi": "<b>Tìm ab trong abcd</b> Số 0 không qua điều kiện.<br><b>Tìm cd trong abcd</b> Chỉ số 2 qua điều kiện.<br><b>Tìm d trong abcd</b> Chỉ số 3 qua điều kiện.<br><b>Tìm bc trong abcd</b> Chỉ số 1 qua điều kiện."
  },
  {
   "ch": 3,
   "nguon": "jvc-3-1-arraylist-iterator",
   "en": "<p><b>Chapter 3</b> · What is printed?</p><pre><code>var xs = new ArrayList&lt;&gt;(List.of(1, 2, 1));\nxs.remove(1);\nSystem.out.println(xs);</code></pre>",
   "vi": "<p><b>Chương 3</b> · Kết quả in ra là gì?</p><pre><code>var xs = new ArrayList&lt;&gt;(List.of(1, 2, 1));\nxs.remove(1);\nSystem.out.println(xs);</code></pre>",
   "pa": [
    [
     "[1, 1]",
     "[1, 1]"
    ],
    [
     "[2, 1]",
     "[2, 1]"
    ],
    [
     "[1, 2]",
     "[1, 2]"
    ],
    [
     "[2, 2]",
     "[2, 2]"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>[1, 1]</b> The int selects the index overload.<br><b>[2, 1]</b> Removing the first value needs an Integer.<br><b>[1, 2]</b> The last element is at index 2.<br><b>[2, 2]</b> Remove never duplicates an entry.",
   "gtVi": "<b>[1, 1]</b> Đối số int chọn overload xoá theo chỉ số.<br><b>[2, 1]</b> Muốn xoá giá trị đầu tiên cần truyền Integer.<br><b>[1, 2]</b> Phần tử cuối ở chỉ số 2.<br><b>[2, 2]</b> Remove không nhân đôi phần tử."
  },
  {
   "ch": 3,
   "nguon": "jvc-3-2-hashmap-ben-trong",
   "en": "<p><b>Chapter 3</b> · A map permits null values. Which operation distinguishes a missing key from a stored null?</p>",
   "vi": "<p><b>Chương 3</b> · Map cho phép giá trị null. Thao tác nào phân biệt khoá vắng với khoá đã lưu null?</p>",
   "pa": [
    [
     "<code>map.containsKey(k)</code>",
     "<code>map.containsKey(k)</code>"
    ],
    [
     "<code>map.get(k) != null</code>",
     "<code>map.get(k) != null</code>"
    ],
    [
     "<code>map.containsValue(null)</code>",
     "<code>map.containsValue(null)</code>"
    ],
    [
     "<code>map.keySet().isEmpty()</code>",
     "<code>map.keySet().isEmpty()</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b><code>map.containsKey(k)</code></b> It checks membership directly.<br><b><code>map.get(k) != null</code></b> Both cases return null from get.<br><b><code>map.containsValue(null)</code></b> Another key could hold null.<br><b><code>map.keySet().isEmpty()</code></b> Other entries may exist.",
   "gtVi": "<b><code>map.containsKey(k)</code></b> Nó kiểm tra sự hiện diện của khoá.<br><b><code>map.get(k) != null</code></b> Cả hai đều trả null khi gọi get.<br><b><code>map.containsValue(null)</code></b> Khoá khác có thể chứa null.<br><b><code>map.keySet().isEmpty()</code></b> Map có thể chứa mục khác."
  },
  {
   "ch": 3,
   "nguon": "jvc-3-3-linkedhashmap-treemap",
   "en": "<p><b>Chapter 3</b> · A report needs first insertion order even after replacing values. Which map fits?</p>",
   "vi": "<p><b>Chương 3</b> · Báo cáo cần thứ tự thêm khoá lần đầu kể cả khi thay giá trị. Chọn map nào?</p>",
   "pa": [
    [
     "Insertion-order LinkedHashMap",
     "LinkedHashMap theo thứ tự thêm"
    ],
    [
     "Access-order LinkedHashMap",
     "LinkedHashMap theo thứ tự truy cập"
    ],
    [
     "Natural-order TreeMap",
     "TreeMap theo thứ tự tự nhiên"
    ],
    [
     "HashMap with default settings",
     "HashMap với cấu hình mặc định"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Insertion-order LinkedHashMap</b> Replacement keeps position.<br><b>Access-order LinkedHashMap</b> Access can move entries.<br><b>Natural-order TreeMap</b> Keys sort by comparison.<br><b>HashMap with default settings</b> Order is unspecified.",
   "gtVi": "<b>LinkedHashMap theo thứ tự thêm</b> Thay giá trị giữ nguyên vị trí.<br><b>LinkedHashMap theo thứ tự truy cập</b> Truy cập có thể chuyển vị trí.<br><b>TreeMap theo thứ tự tự nhiên</b> Khoá được sắp theo phép so sánh.<br><b>HashMap với cấu hình mặc định</b> Thứ tự duyệt không được cam kết."
  },
  {
   "ch": 3,
   "nguon": "jvc-3-4-concurrenthashmap",
   "en": "<p><b>Chapter 3</b> · Which call atomically increments a count in a ConcurrentHashMap, starting at one?</p>",
   "vi": "<p><b>Chương 3</b> · Lệnh nào tăng nguyên tử bộ đếm trong ConcurrentHashMap, bắt đầu từ một?</p>",
   "pa": [
    [
     "<code>m.merge(k, 1, Integer::sum)</code>",
     "<code>m.merge(k, 1, Integer::sum)</code>"
    ],
    [
     "<code>m.put(k, m.getOrDefault(k, 0) + 1)</code>",
     "<code>m.put(k, m.getOrDefault(k, 0) + 1)</code>"
    ],
    [
     "<code>m.putIfAbsent(k, Integer.valueOf(1))</code>",
     "<code>m.putIfAbsent(k, Integer.valueOf(1))</code>"
    ],
    [
     "<code>m.replace(k, 0, Integer.valueOf(1))</code>",
     "<code>m.replace(k, 0, Integer.valueOf(1))</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b><code>m.merge(k, 1, Integer::sum)</code></b> Merge updates the mapping atomically.<br><b><code>m.put(k, m.getOrDefault(k, 0) + 1)</code></b> Two reads can see the same count.<br><b><code>m.putIfAbsent(k, Integer.valueOf(1))</code></b> Existing counts stay unchanged.<br><b><code>m.replace(k, 0, Integer.valueOf(1))</code></b> This only replaces an existing zero.",
   "gtVi": "<b><code>m.merge(k, 1, Integer::sum)</code></b> Merge cập nhật nguyên tử trên khoá.<br><b><code>m.put(k, m.getOrDefault(k, 0) + 1)</code></b> Hai lượt đọc có thể thấy cùng số cũ.<br><b><code>m.putIfAbsent(k, Integer.valueOf(1))</code></b> Số đã có giữ nguyên.<br><b><code>m.replace(k, 0, Integer.valueOf(1))</code></b> Lệnh chỉ thay số 0 đã có."
  },
  {
   "ch": 3,
   "nguon": "jvc-3-1-arraylist-iterator",
   "en": "<p><b>Chapter 3</b> · Which changes reduce repeated copying when appending a known batch to an empty ArrayList? Choose TWO.</p>",
   "vi": "<p><b>Chương 3</b> · Thay đổi nào giúp giảm số lần sao chép khi thêm lô đã biết kích thước vào ArrayList rỗng? Chọn HAI.</p>",
   "pa": [
    [
     "Set capacity at construction",
     "Đặt capacity khi tạo"
    ],
    [
     "Reserve with ensureCapacity",
     "Cấp chỗ bằng ensureCapacity"
    ],
    [
     "Trim after every append",
     "Thu gọn sau mỗi lần thêm"
    ],
    [
     "Create an iterator per append",
     "Tạo iterator mỗi lần thêm"
    ]
   ],
   "so_dung": 2,
   "gtEn": "<b>Set capacity at construction</b> The array can fit the batch.<br><b>Reserve with ensureCapacity</b> One reservation avoids repeated growth.<br><b>Trim after every append</b> Trimming removes spare room.<br><b>Create an iterator per append</b> Iteration does not reserve space.",
   "gtVi": "<b>Đặt capacity khi tạo</b> Mảng bên dưới có thể chứa cả lô.<br><b>Cấp chỗ bằng ensureCapacity</b> Cấp chỗ một lần tránh tăng nhiều lần.<br><b>Thu gọn sau mỗi lần thêm</b> Thu gọn làm mất chỗ trống.<br><b>Tạo iterator mỗi lần thêm</b> Iterator không cấp thêm chỗ."
  },
  {
   "ch": 4,
   "nguon": "jvc-4-1-generics-chuyen-sau",
   "en": "<p><b>Chapter 4</b> · A method only reads numbers from lists of Integer or Double. Which parameter accepts both?</p>",
   "vi": "<p><b>Chương 4</b> · Hàm chỉ đọc số từ list Integer hoặc Double. Tham số nào nhận được cả hai?</p>",
   "pa": [
    [
     "<code>List&lt;? extends Number&gt; items</code>",
     "<code>List&lt;? extends Number&gt; items</code>"
    ],
    [
     "<code>List&lt;? super Number&gt; items</code>",
     "<code>List&lt;? super Number&gt; items</code>"
    ],
    [
     "<code>List&lt;Number&gt; items</code>",
     "<code>List&lt;Number&gt; items</code>"
    ],
    [
     "<code>List&lt;Number[]&gt; items</code>",
     "<code>List&lt;Number[]&gt; items</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b><code>List&lt;? extends Number&gt; items</code></b> Both extend Number.<br><b><code>List&lt;? super Number&gt; items</code></b> The lower bound goes the other way.<br><b><code>List&lt;Number&gt; items</code></b> Generic lists are invariant.<br><b><code>List&lt;Number[]&gt; items</code></b> The elements would be arrays.",
   "gtVi": "<b><code>List&lt;? extends Number&gt; items</code></b> Cả hai kiểu đều kế thừa Number.<br><b><code>List&lt;? super Number&gt; items</code></b> Cận dưới yêu cầu kiểu ở chiều ngược lại.<br><b><code>List&lt;Number&gt; items</code></b> List generic không tự đổi theo quan hệ kế thừa.<br><b><code>List&lt;Number[]&gt; items</code></b> Phần tử sẽ là mảng."
  },
  {
   "ch": 4,
   "nguon": "jvc-4-1-generics-chuyen-sau",
   "en": "<p><b>Chapter 4</b> · Which insertion type-checks for every <code>List&lt;? super Integer&gt;</code>?</p>",
   "vi": "<p><b>Chương 4</b> · Phép thêm nào hợp lệ về kiểu với mọi <code>List&lt;? super Integer&gt;</code>?</p>",
   "pa": [
    [
     "<code>list.add(7)</code>",
     "<code>list.add(7)</code>"
    ],
    [
     "<code>list.add(7L)</code>",
     "<code>list.add(7L)</code>"
    ],
    [
     "<code>list.add(7.0)</code>",
     "<code>list.add(7.0)</code>"
    ],
    [
     "<code>list.add(\"7\")</code>",
     "<code>list.add(\"7\")</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b><code>list.add(7)</code></b> Integer fits every permitted type.<br><b><code>list.add(7L)</code></b> Long fails for a list of Integer.<br><b><code>list.add(7.0)</code></b> Double is a different wrapper.<br><b><code>list.add(\"7\")</code></b> The list need not accept String.",
   "gtVi": "<b><code>list.add(7)</code></b> Integer phù hợp mọi kiểu được phép.<br><b><code>list.add(7L)</code></b> Long không phù hợp list Integer.<br><b><code>list.add(7.0)</code></b> Double là wrapper khác.<br><b><code>list.add(\"7\")</code></b> List có thể không nhận String."
  },
  {
   "ch": 4,
   "nguon": "jvc-4-2-reflection-methodhandle",
   "en": "<p><b>Chapter 4</b> · Which lookup finds a private no-arg method declared directly on type, before invocation checks?</p>",
   "vi": "<p><b>Chương 4</b> · Lệnh nào tìm phương thức private không tham số khai báo ngay trong type, trước bước kiểm tra quyền khi gọi?</p>",
   "pa": [
    [
     "<code>type.getDeclaredMethod(name)</code>",
     "<code>type.getDeclaredMethod(name)</code>"
    ],
    [
     "<code>type.getMethod(name)</code>",
     "<code>type.getMethod(name)</code>"
    ],
    [
     "<code>type.getSuperclass()</code>",
     "<code>type.getSuperclass()</code>"
    ],
    [
     "<code>type.getDeclaredConstructor()</code>",
     "<code>type.getDeclaredConstructor()</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b><code>type.getDeclaredMethod(name)</code></b> Declared lookup includes private methods.<br><b><code>type.getMethod(name)</code></b> Public lookup misses private members.<br><b><code>type.getSuperclass()</code></b> The parent is the wrong owner.<br><b><code>type.getDeclaredConstructor()</code></b> Constructors are separate.",
   "gtVi": "<b><code>type.getDeclaredMethod(name)</code></b> Tra khai báo có cả phương thức private.<br><b><code>type.getMethod(name)</code></b> Tra public bỏ sót thành viên private.<br><b><code>type.getSuperclass()</code></b> Lớp cha không phải nơi khai báo.<br><b><code>type.getDeclaredConstructor()</code></b> Constructor thuộc nhóm riêng."
  },
  {
   "ch": 4,
   "nguon": "jvc-4-3-annotation-proxy",
   "en": "<p><b>Chapter 4</b> · A runtime scanner reads an annotation directly on a method. Which choices support this? Choose TWO.</p>",
   "vi": "<p><b>Chương 4</b> · Bộ quét lúc chạy đọc annotation trực tiếp trên phương thức. Lựa chọn nào hỗ trợ việc đó? Chọn HAI.</p>",
   "pa": [
    [
     "Use RUNTIME retention",
     "Dùng retention RUNTIME"
    ],
    [
     "Allow the METHOD target",
     "Cho phép target METHOD"
    ],
    [
     "Use SOURCE retention",
     "Dùng retention SOURCE"
    ],
    [
     "Restrict target to TYPE",
     "Giới hạn target ở TYPE"
    ]
   ],
   "so_dung": 2,
   "gtEn": "<b>Use RUNTIME retention</b> Reflection can see it.<br><b>Allow the METHOD target</b> The declaration is legal on methods.<br><b>Use SOURCE retention</b> Compilation discards it.<br><b>Restrict target to TYPE</b> Only type declarations qualify.",
   "gtVi": "<b>Dùng retention RUNTIME</b> Reflection đọc được annotation.<br><b>Cho phép target METHOD</b> Khai báo hợp lệ trên phương thức.<br><b>Dùng retention SOURCE</b> Biên dịch loại bỏ annotation này.<br><b>Giới hạn target ở TYPE</b> Chỉ khai báo kiểu phù hợp."
  },
  {
   "ch": 4,
   "nguon": "jvc-4-3-annotation-proxy",
   "en": "<p><b>Chapter 4</b> · A proxy handler calls <code>method.invoke(proxy, args)</code> for every call. What should it change?</p>",
   "vi": "<p><b>Chương 4</b> · Handler của proxy gọi <code>method.invoke(proxy, args)</code> cho mọi lượt. Nên sửa gì?</p>",
   "pa": [
    [
     "Invoke on the real delegate",
     "Gọi trên đối tượng đích thật"
    ],
    [
     "Invoke on the proxy twice",
     "Gọi hai lần trên proxy"
    ],
    [
     "Pass an empty argument array",
     "Truyền mảng đối số rỗng"
    ],
    [
     "Mark the method accessible",
     "Đặt phương thức accessible"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Invoke on the real delegate</b> This breaks recursive dispatch.<br><b>Invoke on the proxy twice</b> Each call re-enters the handler.<br><b>Pass an empty argument array</b> Arguments cannot fix the receiver.<br><b>Mark the method accessible</b> Access is unrelated to recursion.",
   "gtVi": "<b>Gọi trên đối tượng đích thật</b> Gọi đích thật cắt vòng gọi đệ quy.<br><b>Gọi hai lần trên proxy</b> Mỗi lần gọi lại vào handler.<br><b>Truyền mảng đối số rỗng</b> Đối số không sửa được đối tượng nhận.<br><b>Đặt phương thức accessible</b> Quyền truy cập không giải quyết đệ quy."
  }
 ],
 "lap_trinh": [
  {
   "id": "PT1-A",
   "ch": 2,
   "nguon": "jvc-2-2-string-ben-trong",
   "points": 4,
   "en": "<p><b>Chapter 2</b> · <code>clip</code></p><p>Implement <code>static String clip(String text, int limit)</code>. Keep at most limit Unicode code points, then append … only if truncated. Inputs are non-null and limit is nonnegative. Do not split surrogate pairs.</p>",
   "vi": "<p><b>Chương 2</b> · <code>clip</code></p><p>Viết <code>static String clip(String text, int limit)</code>. Giữ tối đa limit Unicode code point, chỉ thêm … khi cắt. Đầu vào khác null, limit không âm. Không tách đôi cặp surrogate.</p>",
   "cho": "import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\nimport java.util.function.*;\nimport java.util.stream.*;\nclass Main {\n    // text, limit",
   "viet": "// clip",
   "chay": "    public static void main(String[] args) throws Exception {\n        for (String text : List.of(\"A🚲B\", \"🚲🚲\", \"ab\", \"\")) {\n            System.out.println(\"[\" + clip(text, 2) + \"] [\" + clip(text, 0) + \"]\");\n        }\n    }\n}",
   "giai": "    static String clip(String text, int limit) {\n        int count = text.codePointCount(0, text.length());\n        if (count <= limit) return text;\n        return text.substring(0, text.offsetByCodePoints(0, limit)) + \"…\";\n    }",
   "ket_qua": "[A🚲…] […]\n[🚲🚲] […]\n[ab] […]\n[] []",
   "rubric": [
    [
     "part1",
     "Count code points",
     "Đếm code point",
     1
    ],
    [
     "part2",
     "Find the UTF-16 boundary",
     "Tìm biên UTF-16",
     1
    ],
    [
     "part3",
     "Keep short text intact",
     "Giữ nguyên chuỗi ngắn",
     1
    ],
    [
     "part4",
     "Mark only truncation",
     "Chỉ đánh dấu khi cắt",
     1
    ]
   ],
   "sai": [
    [
     "Sai điều kiện",
     "count <= limit",
     "count < limit"
    ]
   ],
   "dung": [
    [
     "Cách khác",
     "text.substring(0, text.offsetByCodePoints(0, limit))",
     "new String(text.codePoints().limit(limit).toArray(), 0, limit)"
    ]
   ]
  },
  {
   "id": "PT1-B",
   "ch": 3,
   "nguon": "jvc-3-3-linkedhashmap-treemap",
   "points": 4,
   "en": "<p><b>Chapter 3</b> · <code>lanes</code></p><p>Implement <code>static Map&lt;String,List&lt;String&gt;&gt; lanes(List&lt;Job&gt; jobs)</code>. Group job IDs by lane in first encounter order. Keep each ID only once per lane, in first encounter order. Do not change the input. Return a map whose iteration preserves the lane order.</p>",
   "vi": "<p><b>Chương 3</b> · <code>lanes</code></p><p>Viết <code>static Map&lt;String,List&lt;String&gt;&gt; lanes(List&lt;Job&gt; jobs)</code>. Nhóm ID theo tuyến theo thứ tự gặp lần đầu. Mỗi ID chỉ xuất hiện một lần trong từng tuyến, theo thứ tự gặp đầu. Giữ nguyên đầu vào. Thứ tự duyệt map phải giữ thứ tự tuyến.</p>",
   "cho": "import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\nimport java.util.function.*;\nimport java.util.stream.*;\nclass Main {\n    record Job(String lane, String id) {}",
   "viet": "// lanes",
   "chay": "    public static void main(String[] args) throws Exception {\n        var jobs = List.of(new Job(\"Z\",\"x\"), new Job(\"A\",\"x\"), new Job(\"Z\",\"y\"),\n            new Job(\"Z\",\"x\"), new Job(\"A\",\"b\"), new Job(\"Z\",\"a\"));\n        System.out.println(lanes(jobs));\n        System.out.println(lanes(List.of()));\n        System.out.println(jobs.size());\n    }\n}",
   "giai": "    static Map<String,List<String>> lanes(List<Job> jobs) {\n        var groups = new LinkedHashMap<String,LinkedHashSet<String>>();\n        for (var job : jobs) {\n            groups.computeIfAbsent(job.lane(), key -> new LinkedHashSet<>()).add(job.id());\n        }\n        var result = new LinkedHashMap<String,List<String>>();\n        groups.forEach((lane, ids) -> result.put(lane, List.copyOf(ids)));\n        return result;\n    }",
   "ket_qua": "{Z=[x, y, a], A=[x, b]}\n{}\n6",
   "rubric": [
    [
     "part1",
     "Group by lane",
     "Nhóm theo tuyến",
     1
    ],
    [
     "part2",
     "Keep lane order",
     "Giữ thứ tự tuyến",
     1
    ],
    [
     "part3",
     "Deduplicate locally",
     "Loại trùng trong từng tuyến",
     1
    ],
    [
     "part4",
     "Preserve input and ID order",
     "Giữ đầu vào và thứ tự ID",
     1
    ]
   ],
   "sai": [
    [
     "Sai điều kiện",
     "new LinkedHashMap<String,List<String>>()",
     "new TreeMap<String,List<String>>()"
    ]
   ],
   "dung": [
    [
     "Cách khác",
     "new LinkedHashSet<>()",
     "new LinkedHashSet<String>(jobs.size())"
    ]
   ]
  }
 ]
});
