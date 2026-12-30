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
 "loai": "FE",
 "thuTu": 4,
 "ma": "FE",
 "tu": 0,
 "den": 14,
 "tenEn": "Java Core · Final exam",
 "tenVi": "Java Core · Thi cuối khoá",
 "moTaEn": "Section 0 – Chapter 14. 50 multiple-choice questions",
 "moTaVi": "Mục 0 – Chương 14. 50 câu trắc nghiệm",
 "cau": [
  {
   "ch": 0,
   "nguon": "jvc-0-1-doc-ma-nguon-jdk",
   "en": "<p><b>Section 0</b> · A trace names a JDK method. What best connects the stack frame to source lines?</p>",
   "vi": "<p><b>Mục 0</b> · Trace nêu phương thức JDK. Cách nào nối stack frame với dòng nguồn chính xác nhất?</p>",
   "pa": [
    [
     "Match the exact runtime build",
     "Khớp đúng bản runtime"
    ],
    [
     "Use any LTS source tree",
     "Dùng nguồn LTS bất kỳ"
    ],
    [
     "Read the caller’s imports",
     "Đọc import của bên gọi"
    ],
    [
     "Use the dependency lockfile",
     "Dùng tệp khoá dependency"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Match the exact runtime build</b> Line numbers follow that build.<br><b>Use any LTS source tree</b> Lines can move across releases.<br><b>Read the caller’s imports</b> Imports omit the method body.<br><b>Use the dependency lockfile</b> It need not identify the runtime.",
   "gtVi": "<b>Khớp đúng bản runtime</b> Số dòng theo bản build đó.<br><b>Dùng nguồn LTS bất kỳ</b> Dòng có thể đổi giữa các bản.<br><b>Đọc import của bên gọi</b> Import thiếu thân hàm.<br><b>Dùng tệp khoá dependency</b> Tệp có thể không xác định runtime."
  },
  {
   "ch": 0,
   "nguon": "jvc-0-8-bat-dau-tai-day",
   "en": "<p><b>Section 0</b> · A colleague says every class is loaded when the application starts. What observation would refute this?</p>",
   "vi": "<p><b>Mục 0</b> · Đồng nghiệp nói mọi class đều tải khi ứng dụng khởi động. Quan sát nào bác bỏ được?</p>",
   "pa": [
    [
     "First load during a later request",
     "Lần tải đầu ở request sau"
    ],
    [
     "A large application archive",
     "Tệp ứng dụng lớn"
    ],
    [
     "A fast startup on one host",
     "Khởi động nhanh trên một máy"
    ],
    [
     "Many source files in the repo",
     "Nhiều tệp nguồn trong repo"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>First load during a later request</b> This is a direct counterexample.<br><b>A large application archive</b> Packaging says nothing about timing.<br><b>A fast startup on one host</b> Timing alone proves little.<br><b>Many source files in the repo</b> Sources may be unused.",
   "gtVi": "<b>Lần tải đầu ở request sau</b> Đây là phản ví dụ trực tiếp.<br><b>Tệp ứng dụng lớn</b> Đóng gói không cho biết thời điểm.<br><b>Khởi động nhanh trên một máy</b> Chỉ thời gian chưa đủ chứng minh.<br><b>Nhiều tệp nguồn trong repo</b> Mã nguồn có thể không dùng."
  },
  {
   "ch": 0,
   "nguon": "jvc-0-9-bat-dau-khi-khong-co",
   "en": "<p><b>Section 0</b> · A demo passes with assertions disabled. What should a reviewer check before relying on the result?</p>",
   "vi": "<p><b>Mục 0</b> · Demo chạy qua khi tắt assertion. Người review nên kiểm tra gì trước khi tin kết quả?</p>",
   "pa": [
    [
     "Whether the checks ran at all",
     "Các phép kiểm có chạy không"
    ],
    [
     "Whether the output looks normal",
     "Output trông có bình thường không"
    ],
    [
     "Whether the class was compiled",
     "Class có được biên dịch không"
    ],
    [
     "Whether the test ran twice",
     "Test có chạy hai lần không"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Whether the checks ran at all</b> Disabled assertions skip evaluation.<br><b>Whether the output looks normal</b> Normal output can hide a failed invariant.<br><b>Whether the class was compiled</b> Compilation does not enable runtime checks.<br><b>Whether the test ran twice</b> Both runs can skip the same checks.",
   "gtVi": "<b>Các phép kiểm có chạy không</b> Assertion bị tắt bỏ qua đánh giá.<br><b>Output trông có bình thường không</b> Output bình thường có thể che bất biến bị vi phạm.<br><b>Class có được biên dịch không</b> Biên dịch không bật kiểm tra lúc chạy.<br><b>Test có chạy hai lần không</b> Cả hai lượt có thể bỏ qua cùng phép kiểm."
  },
  {
   "ch": 1,
   "nguon": "jvc-1-1-bytecode-javap",
   "en": "<p><b>Chapter 1</b> · What does this code print?</p><pre><code>int x = 3;\nint y = x++;\nSystem.out.println(y + \":\" + x);</code></pre>",
   "vi": "<p><b>Chương 1</b> · Đoạn mã in ra gì?</p><pre><code>int x = 3;\nint y = x++;\nSystem.out.println(y + \":\" + x);</code></pre>",
   "pa": [
    [
     "3:4",
     "3:4"
    ],
    [
     "4:4",
     "4:4"
    ],
    [
     "3:3",
     "3:3"
    ],
    [
     "4:3",
     "4:3"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>3:4</b> Postfix returns the old value.<br><b>4:4</b> This needs a prefix increment.<br><b>3:3</b> The increment still executes.<br><b>4:3</b> The write targets x.",
   "gtVi": "<b>3:4</b> Hậu tố trả giá trị cũ.<br><b>4:4</b> Muốn vậy phải tăng tiền tố.<br><b>3:3</b> Lệnh tăng vẫn chạy.<br><b>4:3</b> Lệnh ghi tác động lên x."
  },
  {
   "ch": 1,
   "nguon": "jvc-1-2-classloader",
   "en": "<p><b>Chapter 1</b> · What does this code print?</p><pre><code>class Config { static { System.out.print(\"init\"); } }\nSystem.out.print(Config.class.getSimpleName());</code></pre>",
   "vi": "<p><b>Chương 1</b> · Đoạn mã in ra gì?</p><pre><code>class Config { static { System.out.print(\"init\"); } }\nSystem.out.print(Config.class.getSimpleName());</code></pre>",
   "pa": [
    [
     "Config",
     "Config"
    ],
    [
     "initConfig",
     "initConfig"
    ],
    [
     "Configinit",
     "Configinit"
    ],
    [
     "Config!",
     "Config!"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Config</b> A class literal does not initialize Config.<br><b>initConfig</b> No active use triggers initialization.<br><b>Configinit</b> Printing the name does not trigger it.<br><b>Config!</b> No exclamation is printed.",
   "gtVi": "<b>Config</b> Class literal không khởi tạo Config.<br><b>initConfig</b> Không có sử dụng chủ động kích hoạt khởi tạo.<br><b>Configinit</b> In tên không kích hoạt việc đó.<br><b>Config!</b> Không in dấu chấm than."
  },
  {
   "ch": 1,
   "nguon": "jvc-1-3-vung-nho-doi-tuong",
   "en": "<p><b>Chapter 1</b> · A recursive parser overflows its stack on deep input. Which change addresses the cause?</p>",
   "vi": "<p><b>Chương 1</b> · Parser đệ quy tràn stack với đầu vào sâu. Cách nào xử lý nguyên nhân?</p>",
   "pa": [
    [
     "Use an explicit work stack",
     "Dùng stack công việc riêng"
    ],
    [
     "Raise the heap limit only",
     "Chỉ tăng giới hạn heap"
    ],
    [
     "Intern every input string",
     "Intern mọi chuỗi đầu vào"
    ],
    [
     "Add more parser threads",
     "Thêm thread parse"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Use an explicit work stack</b> Depth no longer creates one frame per level.<br><b>Raise the heap limit only</b> Call frames use thread stacks.<br><b>Intern every input string</b> String sharing leaves recursion intact.<br><b>Add more parser threads</b> Each still recurses deeply.",
   "gtVi": "<b>Dùng stack công việc riêng</b> Mỗi tầng không còn tạo thêm frame.<br><b>Chỉ tăng giới hạn heap</b> Frame dùng stack của thread.<br><b>Intern mọi chuỗi đầu vào</b> Chia sẻ chuỗi không giảm đệ quy.<br><b>Thêm thread parse</b> Mỗi thread vẫn đệ quy sâu."
  },
  {
   "ch": 1,
   "nguon": "jvc-1-5-jit",
   "en": "<p><b>Chapter 1</b> · A hot method becomes slow right after an uncommon input. What evidence would support a JIT explanation?</p>",
   "vi": "<p><b>Chương 1</b> · Hàm nóng chậm đi ngay sau đầu vào hiếm. Bằng chứng nào hỗ trợ giả thuyết về JIT?</p>",
   "pa": [
    [
     "A deoptimization at that call",
     "Deoptimization tại lời gọi đó"
    ],
    [
     "A larger source file",
     "Tệp nguồn lớn hơn"
    ],
    [
     "A higher class count at startup",
     "Nhiều class hơn khi khởi động"
    ],
    [
     "An unchanged heap maximum",
     "Heap tối đa giữ nguyên"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>A deoptimization at that call</b> A speculation may have failed.<br><b>A larger source file</b> Size does not show runtime events.<br><b>A higher class count at startup</b> Startup misses the change.<br><b>An unchanged heap maximum</b> This says nothing about compiled code.",
   "gtVi": "<b>Deoptimization tại lời gọi đó</b> Một giả định tối ưu có thể đã sai.<br><b>Tệp nguồn lớn hơn</b> Kích thước không cho thấy sự kiện runtime.<br><b>Nhiều class hơn khi khởi động</b> Khởi động bỏ qua thay đổi đó.<br><b>Heap tối đa giữ nguyên</b> Thông tin này không nói về mã đã biên dịch."
  },
  {
   "ch": 2,
   "nguon": "jvc-2-1-primitive-wrapper",
   "en": "<p><b>Chapter 2</b> · What does this code print?</p><pre><code>int x = -1;\nSystem.out.println(x &gt;&gt;&gt; 28);</code></pre>",
   "vi": "<p><b>Chương 2</b> · Đoạn mã in ra gì?</p><pre><code>int x = -1;\nSystem.out.println(x &gt;&gt;&gt; 28);</code></pre>",
   "pa": [
    [
     "15",
     "15"
    ],
    [
     "-1",
     "-1"
    ],
    [
     "31",
     "31"
    ],
    [
     "16",
     "16"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>15</b> Four high bits remain after zero fill.<br><b>-1</b> Sign extension needs >>.<br><b>31</b> That would shift by 27.<br><b>16</b> Four bits can hold at most 15.",
   "gtVi": "<b>15</b> Còn bốn bit cao sau khi điền 0.<br><b>-1</b> Muốn mở rộng dấu cần >>.<br><b>31</b> Kết quả này cần dịch 27 bit.<br><b>16</b> Bốn bit chứa tối đa 15."
  },
  {
   "ch": 2,
   "nguon": "jvc-2-2-string-ben-trong",
   "en": "<p><b>Chapter 2</b> · What does this code print?</p><pre><code>String s = \"north\";\ns.replace(\"n\", \"N\");\nSystem.out.println(s);</code></pre>",
   "vi": "<p><b>Chương 2</b> · Đoạn mã in ra gì?</p><pre><code>String s = \"north\";\ns.replace(\"n\", \"N\");\nSystem.out.println(s);</code></pre>",
   "pa": [
    [
     "north",
     "north"
    ],
    [
     "North",
     "North"
    ],
    [
     "NORTH",
     "NORTH"
    ],
    [
     "nortH",
     "nortH"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>north</b> The returned String is ignored.<br><b>North</b> That needs assignment.<br><b>NORTH</b> Replace targets just n.<br><b>nortH</b> The last letter is untouched.",
   "gtVi": "<b>north</b> Chuỗi trả về bị bỏ qua.<br><b>North</b> Cần gán lại mới được vậy.<br><b>NORTH</b> Replace chỉ nhắm chữ n.<br><b>nortH</b> Chữ cuối không bị tác động."
  },
  {
   "ch": 2,
   "nguon": "jvc-2-3-hop-dong-doi-tuong",
   "en": "<p><b>Chapter 2</b> · What does this code print?</p><pre><code>var a = new int[]{2, 4};\nvar b = a.clone();\nSystem.out.println(a.equals(b) + \"/\" + Arrays.equals(a, b));</code></pre>",
   "vi": "<p><b>Chương 2</b> · Đoạn mã in ra gì?</p><pre><code>var a = new int[]{2, 4};\nvar b = a.clone();\nSystem.out.println(a.equals(b) + \"/\" + Arrays.equals(a, b));</code></pre>",
   "pa": [
    [
     "false/true",
     "false/true"
    ],
    [
     "true/true",
     "true/true"
    ],
    [
     "false/false",
     "false/false"
    ],
    [
     "true/false",
     "true/false"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>false/true</b> Identity differs but contents match.<br><b>true/true</b> Clone creates a separate array.<br><b>false/false</b> Arrays.equals compares elements.<br><b>true/false</b> Both comparisons are reversed here.",
   "gtVi": "<b>false/true</b> Khác đối tượng nhưng cùng nội dung.<br><b>true/true</b> Clone tạo mảng riêng.<br><b>false/false</b> Arrays.equals so phần tử.<br><b>true/false</b> Cả hai phép so đều bị đảo."
  },
  {
   "ch": 3,
   "nguon": "jvc-3-3-linkedhashmap-treemap",
   "en": "<p><b>Chapter 3</b> · What does this code print?</p><pre><code>var m = new TreeMap&lt;Integer, String&gt;();\nm.put(4, \"x\"); m.put(8, \"y\");\nSystem.out.println(m.floorKey(6) + \"/\" + m.ceilingKey(6));</code></pre>",
   "vi": "<p><b>Chương 3</b> · Đoạn mã in ra gì?</p><pre><code>var m = new TreeMap&lt;Integer, String&gt;();\nm.put(4, \"x\"); m.put(8, \"y\");\nSystem.out.println(m.floorKey(6) + \"/\" + m.ceilingKey(6));</code></pre>",
   "pa": [
    [
     "4/8",
     "4/8"
    ],
    [
     "8/4",
     "8/4"
    ],
    [
     "4/4",
     "4/4"
    ],
    [
     "8/8",
     "8/8"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>4/8</b> The keys bracket 6.<br><b>8/4</b> Floor selects the lower side.<br><b>4/4</b> Ceiling needs a key at least 6.<br><b>8/8</b> Floor needs a key at most 6.",
   "gtVi": "<b>4/8</b> Hai khoá kẹp hai phía của 6.<br><b>8/4</b> Floor chọn phía thấp.<br><b>4/4</b> Ceiling cần khoá từ 6 trở lên.<br><b>8/8</b> Floor cần khoá tối đa 6."
  },
  {
   "ch": 3,
   "nguon": "jvc-3-2-hashmap-ben-trong",
   "en": "<p><b>Chapter 3</b> · What does this code print?</p><pre><code>var m = new HashMap&lt;String,Integer&gt;();\nm.put(\"a\", null);\nSystem.out.println(m.getOrDefault(\"a\", 100) + \"/\" + m.getOrDefault(\"b\", 100));</code></pre>",
   "vi": "<p><b>Chương 3</b> · Đoạn mã in ra gì?</p><pre><code>var m = new HashMap&lt;String,Integer&gt;();\nm.put(\"a\", null);\nSystem.out.println(m.getOrDefault(\"a\", 100) + \"/\" + m.getOrDefault(\"b\", 100));</code></pre>",
   "pa": [
    [
     "null/100",
     "null/100"
    ],
    [
     "100/100",
     "100/100"
    ],
    [
     "0/100",
     "0/100"
    ],
    [
     "null/null",
     "null/null"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>null/100</b> The mapping exists.<br><b>100/100</b> The default is for absence.<br><b>0/100</b> No numeric conversion occurs.<br><b>null/null</b> The second key is absent.",
   "gtVi": "<b>null/100</b> Ánh xạ đã tồn tại.<br><b>100/100</b> Mặc định dành cho khoá vắng.<br><b>0/100</b> Không có chuyển đổi số.<br><b>null/null</b> Khoá thứ hai vắng."
  },
  {
   "ch": 3,
   "nguon": "jvc-3-1-arraylist-iterator",
   "en": "<p><b>Chapter 3</b> · What does this code print?</p><pre><code>var list = new ArrayList&lt;&gt;(List.of(\"a\", \"b\", \"c\"));\nvar view = list.subList(1, 3);\nview.set(0, \"x\");\nSystem.out.println(list);</code></pre>",
   "vi": "<p><b>Chương 3</b> · Đoạn mã in ra gì?</p><pre><code>var list = new ArrayList&lt;&gt;(List.of(\"a\", \"b\", \"c\"));\nvar view = list.subList(1, 3);\nview.set(0, \"x\");\nSystem.out.println(list);</code></pre>",
   "pa": [
    [
     "[a, x, c]",
     "[a, x, c]"
    ],
    [
     "[x, b, c]",
     "[x, b, c]"
    ],
    [
     "[a, b, c]",
     "[a, b, c]"
    ],
    [
     "[a, b, x]",
     "[a, b, x]"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>[a, x, c]</b> The view starts at index one.<br><b>[x, b, c]</b> Index zero is relative to the view.<br><b>[a, b, c]</b> The view shares storage.<br><b>[a, b, x]</b> The last element is at view index one.",
   "gtVi": "<b>[a, x, c]</b> View bắt đầu ở chỉ số một.<br><b>[x, b, c]</b> Chỉ số 0 tính theo view.<br><b>[a, b, c]</b> View dùng chung vùng lưu trữ.<br><b>[a, b, x]</b> Phần tử cuối ở chỉ số một trong view."
  },
  {
   "ch": 3,
   "nguon": "jvc-3-4-concurrenthashmap",
   "en": "<p><b>Chapter 3</b> · A concurrent map holds mutable lists. Two workers append to the same list after get. What needs protection?</p>",
   "vi": "<p><b>Chương 3</b> · Map đồng thời chứa list mutable. Hai worker thêm vào cùng list sau get. Cần bảo vệ gì?</p>",
   "pa": [
    [
     "The list updates themselves",
     "Chính các lượt cập nhật list"
    ],
    [
     "Only the map constructor",
     "Chỉ constructor của map"
    ],
    [
     "Only the key’s hash function",
     "Chỉ hàm hash của khoá"
    ],
    [
     "Only the map reference",
     "Chỉ tham chiếu map"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The list updates themselves</b> Map safety stops at its mappings.<br><b>Only the map constructor</b> Construction precedes the appends.<br><b>Only the key’s hash function</b> Hashing does not serialize appends.<br><b>Only the map reference</b> A stable reference leaves values mutable.",
   "gtVi": "<b>Chính các lượt cập nhật list</b> Map chỉ bảo vệ các ánh xạ.<br><b>Chỉ constructor của map</b> Khởi tạo xảy ra trước khi thêm.<br><b>Chỉ hàm hash của khoá</b> Hash không tuần tự hoá việc thêm.<br><b>Chỉ tham chiếu map</b> Tham chiếu ổn định vẫn cho phép sửa giá trị."
  },
  {
   "ch": 4,
   "nguon": "jvc-4-1-generics-chuyen-sau",
   "en": "<p><b>Chapter 4</b> · A method copies items from List of T into another list. Which destination also accepts supertypes of T?</p>",
   "vi": "<p><b>Chương 4</b> · Hàm chép phần tử từ list T sang list khác. Kiểu đích nào nhận cả list của kiểu cha T?</p>",
   "pa": [
    [
     "<code>List&lt;? super T&gt; destination</code>",
     "<code>List&lt;? super T&gt; destination</code>"
    ],
    [
     "<code>List&lt;? extends T&gt; destination</code>",
     "<code>List&lt;? extends T&gt; destination</code>"
    ],
    [
     "<code>List&lt;T&gt; destination</code>",
     "<code>List&lt;T&gt; destination</code>"
    ],
    [
     "<code>List&lt;?&gt; destination</code>",
     "<code>List&lt;?&gt; destination</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b><code>List&lt;? super T&gt; destination</code></b> It permits writes of T.<br><b><code>List&lt;? extends T&gt; destination</code></b> The actual type may be narrower.<br><b><code>List&lt;T&gt; destination</code></b> Invariance excludes wider lists.<br><b><code>List&lt;?&gt; destination</code></b> The element type is unknown.",
   "gtVi": "<b><code>List&lt;? super T&gt; destination</code></b> Kiểu này cho phép ghi T.<br><b><code>List&lt;? extends T&gt; destination</code></b> Kiểu thực có thể hẹp hơn.<br><b><code>List&lt;T&gt; destination</code></b> Tính bất biến loại list rộng hơn.<br><b><code>List&lt;?&gt; destination</code></b> Kiểu phần tử chưa biết."
  },
  {
   "ch": 4,
   "nguon": "jvc-4-2-reflection-methodhandle",
   "en": "<p><b>Chapter 4</b> · What does this code print?</p><pre><code>class Item { public int stock; }\nvar a = new Item(); var b = new Item();\nvar f = Item.class.getField(\"stock\");\nf.setInt(a, 7);\nSystem.out.println(a.stock + \":\" + b.stock);</code></pre>",
   "vi": "<p><b>Chương 4</b> · Đoạn mã in ra gì?</p><pre><code>class Item { public int stock; }\nvar a = new Item(); var b = new Item();\nvar f = Item.class.getField(\"stock\");\nf.setInt(a, 7);\nSystem.out.println(a.stock + \":\" + b.stock);</code></pre>",
   "pa": [
    [
     "7:0",
     "7:0"
    ],
    [
     "7:7",
     "7:7"
    ],
    [
     "0:7",
     "0:7"
    ],
    [
     "0:0",
     "0:0"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>7:0</b> The field belongs to each instance.<br><b>7:7</b> Stock is not static.<br><b>0:7</b> The receiver is a.<br><b>0:0</b> Reflection writes the actual field.",
   "gtVi": "<b>7:0</b> Mỗi instance có trường riêng.<br><b>7:7</b> Stock không phải static.<br><b>0:7</b> Đối tượng nhận là a.<br><b>0:0</b> Reflection ghi vào trường thật."
  },
  {
   "ch": 4,
   "nguon": "jvc-4-3-annotation-proxy",
   "en": "<p><b>Chapter 4</b> · A proxy measures calls. The target throws a declared checked exception through Method.invoke. What should the handler propagate?</p>",
   "vi": "<p><b>Chương 4</b> · Proxy đo lời gọi. Đích ném checked exception đã khai báo qua Method.invoke. Handler nên truyền lỗi nào ra?</p>",
   "pa": [
    [
     "The wrapped target cause",
     "Cause gốc được bọc"
    ],
    [
     "The reflection wrapper itself",
     "Chính lớp bọc reflection"
    ],
    [
     "A newly created null result",
     "Kết quả null mới tạo"
    ],
    [
     "A generic access failure",
     "Lỗi truy cập chung"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The wrapped target cause</b> Unwrapping preserves the API contract.<br><b>The reflection wrapper itself</b> The interface may not declare it.<br><b>A newly created null result</b> This hides the failure.<br><b>A generic access failure</b> The call already reached the target.",
   "gtVi": "<b>Cause gốc được bọc</b> Mở lớp bọc giữ hợp đồng API.<br><b>Chính lớp bọc reflection</b> Interface có thể không khai báo lỗi này.<br><b>Kết quả null mới tạo</b> Cách này che lỗi.<br><b>Lỗi truy cập chung</b> Lời gọi đã tới đích."
  },
  {
   "ch": 5,
   "nguon": "jvc-5-1-exception-chuyen-sau",
   "en": "<p><b>Chapter 5</b> · What does this code print?</p><pre><code>System.out.print(\"start/\");\ntry { throw new IOException(\"disk\"); }\ncatch (IOException e) { System.out.print(\"caught\"); }\nfinally { System.out.print(\"/done\"); }</code></pre>",
   "vi": "<p><b>Chương 5</b> · Đoạn mã in ra gì?</p><pre><code>System.out.print(\"start/\");\ntry { throw new IOException(\"disk\"); }\ncatch (IOException e) { System.out.print(\"caught\"); }\nfinally { System.out.print(\"/done\"); }</code></pre>",
   "pa": [
    [
     "start/caught/done",
     "start/caught/done"
    ],
    [
     "start/caught",
     "start/caught"
    ],
    [
     "start/done",
     "start/done"
    ],
    [
     "start/done/caught",
     "start/done/caught"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>start/caught/done</b> Catch handles the error and finally runs.<br><b>start/caught</b> Finally still runs.<br><b>start/done</b> The matching catch runs first.<br><b>start/done/caught</b> Cleanup follows handling.",
   "gtVi": "<b>start/caught/done</b> Catch xử lý lỗi rồi finally chạy.<br><b>start/caught</b> Finally vẫn chạy.<br><b>start/done</b> Catch khớp chạy trước.<br><b>start/done/caught</b> Dọn dẹp diễn ra sau xử lý."
  },
  {
   "ch": 5,
   "nguon": "jvc-5-2-io-serialization",
   "en": "<p><b>Chapter 5</b> · What does this code print?</p><pre><code>var in = new ByteArrayInputStream(new byte[]{65, 66, 67});\nin.mark(3); in.read(); in.reset();\nSystem.out.println(in.read());</code></pre>",
   "vi": "<p><b>Chương 5</b> · Đoạn mã in ra gì?</p><pre><code>var in = new ByteArrayInputStream(new byte[]{65, 66, 67});\nin.mark(3); in.read(); in.reset();\nSystem.out.println(in.read());</code></pre>",
   "pa": [
    [
     "65",
     "65"
    ],
    [
     "66",
     "66"
    ],
    [
     "67",
     "67"
    ],
    [
     "-1",
     "-1"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>65</b> Reset restores the marked position.<br><b>66</b> That would skip reset.<br><b>67</b> Only one byte was consumed before reset.<br><b>-1</b> There is data at the mark.",
   "gtVi": "<b>65</b> Reset đưa về vị trí đã đánh dấu.<br><b>66</b> Kết quả này cần bỏ reset.<br><b>67</b> Chỉ đọc một byte trước reset.<br><b>-1</b> Tại mốc vẫn còn dữ liệu."
  },
  {
   "ch": 5,
   "nguon": "jvc-5-3-nio-selector",
   "en": "<p><b>Chapter 5</b> · What does this code print?</p><pre><code>var b = ByteBuffer.allocate(8);\nb.putInt(5).putInt(9).flip();\nSystem.out.println(b.getInt(4) + \"/\" + b.position());</code></pre>",
   "vi": "<p><b>Chương 5</b> · Đoạn mã in ra gì?</p><pre><code>var b = ByteBuffer.allocate(8);\nb.putInt(5).putInt(9).flip();\nSystem.out.println(b.getInt(4) + \"/\" + b.position());</code></pre>",
   "pa": [
    [
     "9/0",
     "9/0"
    ],
    [
     "9/4",
     "9/4"
    ],
    [
     "5/0",
     "5/0"
    ],
    [
     "5/4",
     "5/4"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>9/0</b> Absolute get reads offset four without advancing.<br><b>9/4</b> Absolute reads leave position unchanged.<br><b>5/0</b> Offset four selects the second int.<br><b>5/4</b> This would be a relative read.",
   "gtVi": "<b>9/0</b> Get tuyệt đối đọc offset 4 mà không tiến.<br><b>9/4</b> Đọc tuyệt đối giữ nguyên position.<br><b>5/0</b> Offset 4 chọn int thứ hai.<br><b>5/4</b> Đây là kết quả đọc tương đối."
  },
  {
   "ch": 6,
   "nguon": "jvc-6-1-lambda-ben-trong",
   "en": "<p><b>Chapter 6</b> · What does this code print?</p><pre><code>var box = new int[]{2};\nIntSupplier read = () -&gt; box[0];\nbox[0] = 8;\nSystem.out.println(read.getAsInt());</code></pre>",
   "vi": "<p><b>Chương 6</b> · Đoạn mã in ra gì?</p><pre><code>var box = new int[]{2};\nIntSupplier read = () -&gt; box[0];\nbox[0] = 8;\nSystem.out.println(read.getAsInt());</code></pre>",
   "pa": [
    [
     "8",
     "8"
    ],
    [
     "2",
     "2"
    ],
    [
     "0",
     "0"
    ],
    [
     "6",
     "6"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>8</b> The captured reference still points to the array.<br><b>2</b> The lambda does not copy the element.<br><b>0</b> The array was explicitly updated.<br><b>6</b> The lambda reads the value directly.",
   "gtVi": "<b>8</b> Tham chiếu bắt được vẫn trỏ tới mảng.<br><b>2</b> Lambda không chép phần tử.<br><b>0</b> Mảng đã được cập nhật.<br><b>6</b> Lambda đọc trực tiếp giá trị."
  },
  {
   "ch": 6,
   "nguon": "jvc-6-2-stream-ben-trong",
   "en": "<p><b>Chapter 6</b> · What does this code print?</p><pre><code>var s = Stream.of(1, 2, 3).map(n -&gt; n * 3);\nSystem.out.println(s.skip(1).findFirst().orElse(-1));</code></pre>",
   "vi": "<p><b>Chương 6</b> · Đoạn mã in ra gì?</p><pre><code>var s = Stream.of(1, 2, 3).map(n -&gt; n * 3);\nSystem.out.println(s.skip(1).findFirst().orElse(-1));</code></pre>",
   "pa": [
    [
     "6",
     "6"
    ],
    [
     "3",
     "3"
    ],
    [
     "9",
     "9"
    ],
    [
     "0",
     "0"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>6</b> The first mapped item is skipped.<br><b>3</b> Skip removes the first result.<br><b>9</b> FindFirst stops before the last item.<br><b>0</b> A result remains.",
   "gtVi": "<b>6</b> Phần tử đầu sau map bị bỏ.<br><b>3</b> Skip bỏ kết quả đầu.<br><b>9</b> FindFirst dừng trước phần tử cuối.<br><b>0</b> Vẫn còn kết quả."
  },
  {
   "ch": 6,
   "nguon": "jvc-6-2-stream-ben-trong",
   "en": "<p><b>Chapter 6</b> · What does this code print?</p><pre><code>var empty = List.&lt;String&gt;of();\nSystem.out.println(empty.stream().allMatch(s -&gt; s.isBlank()) + \"/\" + empty.stream().anyMatch(s -&gt; s.isBlank()));</code></pre>",
   "vi": "<p><b>Chương 6</b> · Đoạn mã in ra gì?</p><pre><code>var empty = List.&lt;String&gt;of();\nSystem.out.println(empty.stream().allMatch(s -&gt; s.isBlank()) + \"/\" + empty.stream().anyMatch(s -&gt; s.isBlank()));</code></pre>",
   "pa": [
    [
     "true/false",
     "true/false"
    ],
    [
     "false/false",
     "false/false"
    ],
    [
     "true/true",
     "true/true"
    ],
    [
     "false/true",
     "false/true"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>true/false</b> No counterexample and no match exist.<br><b>false/false</b> That would need a nonblank value.<br><b>true/true</b> AnyMatch needs a match.<br><b>false/true</b> Both conditions are reversed.",
   "gtVi": "<b>true/false</b> Không có phản ví dụ và cũng không có kết quả khớp.<br><b>false/false</b> Cần có giá trị không trắng.<br><b>true/true</b> AnyMatch cần kết quả khớp.<br><b>false/true</b> Cả hai điều kiện đều bị đảo."
  },
  {
   "ch": 6,
   "nguon": "jvc-6-2-stream-ben-trong",
   "en": "<p><b>Chapter 6</b> · What does this code print?</p><pre><code>var words = List.of(\"a\", \"b\", \"a\", \"c\");\nSystem.out.println(words.stream().distinct().collect(Collectors.joining(\"-\")));</code></pre>",
   "vi": "<p><b>Chương 6</b> · Đoạn mã in ra gì?</p><pre><code>var words = List.of(\"a\", \"b\", \"a\", \"c\");\nSystem.out.println(words.stream().distinct().collect(Collectors.joining(\"-\")));</code></pre>",
   "pa": [
    [
     "a-b-c",
     "a-b-c"
    ],
    [
     "a-b-a-c",
     "a-b-a-c"
    ],
    [
     "b-a-c",
     "b-a-c"
    ],
    [
     "a-b-a",
     "a-b-a"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>a-b-c</b> Distinct keeps first occurrences.<br><b>a-b-a-c</b> The duplicate is removed.<br><b>b-a-c</b> Ordered streams keep encounter order.<br><b>a-b-a</b> The value c also survives.",
   "gtVi": "<b>a-b-c</b> Distinct giữ lần xuất hiện đầu.<br><b>a-b-a-c</b> Phần tử lặp bị bỏ.<br><b>b-a-c</b> Stream có thứ tự giữ thứ tự duyệt.<br><b>a-b-a</b> Giá trị c cũng còn."
  },
  {
   "ch": 7,
   "nguon": "jvc-7-1-tung-phien-ban",
   "en": "<p><b>Chapter 7</b> · What does this code print?</p><pre><code>var xs = new ArrayList&lt;&gt;(List.of(\"a\", \"b\"));\nvar rev = xs.reversed();\nrev.addFirst(\"c\");\nSystem.out.println(xs);</code></pre>",
   "vi": "<p><b>Chương 7</b> · Đoạn mã in ra gì?</p><pre><code>var xs = new ArrayList&lt;&gt;(List.of(\"a\", \"b\"));\nvar rev = xs.reversed();\nrev.addFirst(\"c\");\nSystem.out.println(xs);</code></pre>",
   "pa": [
    [
     "[a, b, c]",
     "[a, b, c]"
    ],
    [
     "[c, a, b]",
     "[c, a, b]"
    ],
    [
     "[a, b]",
     "[a, b]"
    ],
    [
     "[c, b, a]",
     "[c, b, a]"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>[a, b, c]</b> The reversed front is the original end.<br><b>[c, a, b]</b> That adds at the original front.<br><b>[a, b]</b> The view writes through.<br><b>[c, b, a]</b> That is the view’s order.",
   "gtVi": "<b>[a, b, c]</b> Đầu view đảo là cuối list gốc.<br><b>[c, a, b]</b> Cách này thêm ở đầu list gốc.<br><b>[a, b]</b> View ghi xuyên vào list gốc.<br><b>[c, b, a]</b> Đó là thứ tự của view."
  },
  {
   "ch": 7,
   "nguon": "jvc-7-2-jpms-module",
   "en": "<p><b>Chapter 7</b> · A library hides its implementation package. A framework needs deep reflection into that package only. Which directive limits exposure?</p>",
   "vi": "<p><b>Chương 7</b> · Thư viện ẩn package cài đặt. Framework cần reflection sâu chỉ trong package đó. Chỉ thị nào giới hạn phạm vi?</p>",
   "pa": [
    [
     "<code>opens impl to framework;</code>",
     "<code>opens impl to framework;</code>"
    ],
    [
     "<code>exports impl to framework;</code>",
     "<code>exports impl to framework;</code>"
    ],
    [
     "<code>opens impl to other;</code>",
     "<code>opens impl to other;</code>"
    ],
    [
     "<code>requires transitive framework;</code>",
     "<code>requires transitive framework;</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b><code>opens impl to framework;</code></b> It grants targeted reflective access.<br><b><code>exports impl to framework;</code></b> Export does not open private members.<br><b><code>opens impl to other;</code></b> This opens to the wrong module.<br><b><code>requires transitive framework;</code></b> Readability goes the other way.",
   "gtVi": "<b><code>opens impl to framework;</code></b> Chỉ cấp quyền reflection cho đích.<br><b><code>exports impl to framework;</code></b> Export không mở thành viên private.<br><b><code>opens impl to other;</code></b> Cách này mở cho sai module.<br><b><code>requires transitive framework;</code></b> Quyền đọc theo chiều ngược lại."
  },
  {
   "ch": 7,
   "nguon": "jvc-7-3-nang-cap-java",
   "en": "<p><b>Chapter 7</b> · A migration replaces mutable lists with Stream.toList. What should tests exercise?</p>",
   "vi": "<p><b>Chương 7</b> · Đợt nâng cấp thay list mutable bằng Stream.toList. Test nên thử gì?</p>",
   "pa": [
    [
     "Downstream attempts to sort in place",
     "Bên nhận thử sort tại chỗ"
    ],
    [
     "Only the number of source files",
     "Chỉ số lượng tệp nguồn"
    ],
    [
     "Only the JVM vendor string",
     "Chỉ chuỗi nhà cung cấp JVM"
    ],
    [
     "Only successful read access",
     "Chỉ truy cập đọc thành công"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Downstream attempts to sort in place</b> The returned list is unmodifiable.<br><b>Only the number of source files</b> That misses mutation.<br><b>Only the JVM vendor string</b> The API contract applies across vendors.<br><b>Only successful read access</b> Reads can still succeed.",
   "gtVi": "<b>Bên nhận thử sort tại chỗ</b> List trả về không sửa được.<br><b>Chỉ số lượng tệp nguồn</b> Số lượng bỏ qua hành vi sửa.<br><b>Chỉ chuỗi nhà cung cấp JVM</b> Hợp đồng API áp dụng giữa các hãng.<br><b>Chỉ truy cập đọc thành công</b> Đọc vẫn có thể thành công."
  },
  {
   "ch": 8,
   "nguon": "jvc-8-1-thread-vong-doi",
   "en": "<p><b>Chapter 8</b> · What does this code print?</p><pre><code>var t = new Thread(() -&gt; {});\nt.start(); t.join();\nSystem.out.println(t.getState());</code></pre>",
   "vi": "<p><b>Chương 8</b> · Đoạn mã in ra gì?</p><pre><code>var t = new Thread(() -&gt; {});\nt.start(); t.join();\nSystem.out.println(t.getState());</code></pre>",
   "pa": [
    [
     "TERMINATED",
     "TERMINATED"
    ],
    [
     "RUNNABLE",
     "RUNNABLE"
    ],
    [
     "WAITING",
     "WAITING"
    ],
    [
     "BLOCKED",
     "BLOCKED"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>TERMINATED</b> Join returns after termination.<br><b>RUNNABLE</b> The task has finished.<br><b>WAITING</b> The caller did the waiting.<br><b>BLOCKED</b> The thread has already finished.",
   "gtVi": "<b>TERMINATED</b> Join trả về sau khi thread kết thúc.<br><b>RUNNABLE</b> Task đã xong.<br><b>WAITING</b> Bên gọi mới là bên chờ.<br><b>BLOCKED</b> Thread đã kết thúc."
  },
  {
   "ch": 8,
   "nguon": "jvc-8-4-lock-aqs",
   "en": "<p><b>Chapter 8</b> · What does this code print?</p><pre><code>var lock = new java.util.concurrent.locks.ReentrantLock();\nlock.lock(); lock.lock();\nlock.unlock();\nSystem.out.println(lock.isHeldByCurrentThread() + \"/\" + lock.getHoldCount());\nlock.unlock();</code></pre>",
   "vi": "<p><b>Chương 8</b> · Đoạn mã in ra gì?</p><pre><code>var lock = new java.util.concurrent.locks.ReentrantLock();\nlock.lock(); lock.lock();\nlock.unlock();\nSystem.out.println(lock.isHeldByCurrentThread() + \"/\" + lock.getHoldCount());\nlock.unlock();</code></pre>",
   "pa": [
    [
     "true/1",
     "true/1"
    ],
    [
     "false/0",
     "false/0"
    ],
    [
     "true/2",
     "true/2"
    ],
    [
     "false/1",
     "false/1"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>true/1</b> One acquisition remains.<br><b>false/0</b> One unlock releases only one hold.<br><b>true/2</b> One hold was released.<br><b>false/1</b> The remaining hold belongs to this thread.",
   "gtVi": "<b>true/1</b> Còn một lượt giữ khoá.<br><b>false/0</b> Một unlock chỉ nhả một lượt.<br><b>true/2</b> Đã nhả một lượt.<br><b>false/1</b> Lượt giữ còn lại thuộc thread này."
  },
  {
   "ch": 8,
   "nguon": "jvc-8-5-atomic-cas",
   "en": "<p><b>Chapter 8</b> · What does this code print?</p><pre><code>var n = new AtomicInteger(4);\nSystem.out.println(n.getAndAdd(3) + \"/\" + n.get());</code></pre>",
   "vi": "<p><b>Chương 8</b> · Đoạn mã in ra gì?</p><pre><code>var n = new AtomicInteger(4);\nSystem.out.println(n.getAndAdd(3) + \"/\" + n.get());</code></pre>",
   "pa": [
    [
     "4/7",
     "4/7"
    ],
    [
     "7/7",
     "7/7"
    ],
    [
     "4/4",
     "4/4"
    ],
    [
     "7/4",
     "7/4"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>4/7</b> The first call returns the old value.<br><b>7/7</b> That needs addAndGet.<br><b>4/4</b> The addition persists.<br><b>7/4</b> The read follows the update.",
   "gtVi": "<b>4/7</b> Lệnh đầu trả giá trị cũ.<br><b>7/7</b> Muốn vậy cần addAndGet.<br><b>4/4</b> Phép cộng được lưu lại.<br><b>7/4</b> Đọc diễn ra sau cập nhật."
  },
  {
   "ch": 9,
   "nguon": "jvc-9-3-completablefuture",
   "en": "<p><b>Chapter 9</b> · What does this code print?</p><pre><code>var f = CompletableFuture.completedFuture(3);\nvar g = f.thenApply(x -&gt; x + 2);\nSystem.out.println(f.join() + \"/\" + g.join());</code></pre>",
   "vi": "<p><b>Chương 9</b> · Đoạn mã in ra gì?</p><pre><code>var f = CompletableFuture.completedFuture(3);\nvar g = f.thenApply(x -&gt; x + 2);\nSystem.out.println(f.join() + \"/\" + g.join());</code></pre>",
   "pa": [
    [
     "3/5",
     "3/5"
    ],
    [
     "5/5",
     "5/5"
    ],
    [
     "3/3",
     "3/3"
    ],
    [
     "5/3",
     "5/3"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>3/5</b> The transformation creates a dependent stage.<br><b>5/5</b> The original value stays intact.<br><b>3/3</b> The dependent stage adds two.<br><b>5/3</b> The two stages are reversed.",
   "gtVi": "<b>3/5</b> Biến đổi tạo stage phụ thuộc.<br><b>5/5</b> Giá trị gốc giữ nguyên.<br><b>3/3</b> Stage phụ thuộc cộng hai.<br><b>5/3</b> Hai stage bị đảo."
  },
  {
   "ch": 9,
   "nguon": "jvc-9-4-dong-bo-hoa",
   "en": "<p><b>Chapter 9</b> · What does this code print?</p><pre><code>var q = new ArrayBlockingQueue&lt;Integer&gt;(1);\nq.add(4);\nSystem.out.println(q.offer(9) + \"/\" + q.peek());</code></pre>",
   "vi": "<p><b>Chương 9</b> · Đoạn mã in ra gì?</p><pre><code>var q = new ArrayBlockingQueue&lt;Integer&gt;(1);\nq.add(4);\nSystem.out.println(q.offer(9) + \"/\" + q.peek());</code></pre>",
   "pa": [
    [
     "false/4",
     "false/4"
    ],
    [
     "true/9",
     "true/9"
    ],
    [
     "true/4",
     "true/4"
    ],
    [
     "false/9",
     "false/9"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>false/4</b> Offer fails immediately on a full queue.<br><b>true/9</b> Offer does not overwrite.<br><b>true/4</b> The queue has no free slot.<br><b>false/9</b> Failure leaves the old head.",
   "gtVi": "<b>false/4</b> Offer thất bại ngay khi queue đầy.<br><b>true/9</b> Offer không ghi đè.<br><b>true/4</b> Queue không còn chỗ.<br><b>false/9</b> Thất bại giữ nguyên đầu hàng."
  },
  {
   "ch": 9,
   "nguon": "jvc-9-1-threadpoolexecutor",
   "en": "<p><b>Chapter 9</b> · A pool rejects requests when saturated. Which failure mode can CallerRunsPolicy introduce on an event loop?</p>",
   "vi": "<p><b>Chương 9</b> · Pool từ chối request khi bão hoà. CallerRunsPolicy có thể gây vấn đề gì trên event loop?</p>",
   "pa": [
    [
     "The submitting loop blocks on work",
     "Vòng lặp gửi bị bận xử lý"
    ],
    [
     "The task always runs on a new worker",
     "Task luôn chạy trên worker mới"
    ],
    [
     "The queue doubles automatically",
     "Queue tự tăng gấp đôi"
    ],
    [
     "The task always vanishes silently",
     "Task luôn biến mất âm thầm"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The submitting loop blocks on work</b> The caller executes the task.<br><b>The task always runs on a new worker</b> The pool is saturated.<br><b>The queue doubles automatically</b> The policy does not resize it.<br><b>The task always vanishes silently</b> A running pool invokes the caller policy.",
   "gtVi": "<b>Vòng lặp gửi bị bận xử lý</b> Bên gửi tự chạy task.<br><b>Task luôn chạy trên worker mới</b> Pool đã bão hoà.<br><b>Queue tự tăng gấp đôi</b> Chính sách không đổi kích thước.<br><b>Task luôn biến mất âm thầm</b> Pool đang chạy sẽ cho bên gọi xử lý."
  },
  {
   "ch": 10,
   "nguon": "jvc-10-2-virtual-thread-ben-trong",
   "en": "<p><b>Chapter 10</b> · A virtual-thread service exits before a background task finishes. What ensures the result is available before main returns?</p>",
   "vi": "<p><b>Chương 10</b> · Dịch vụ dùng virtual thread thoát trước khi task nền xong. Làm sao đảm bảo có kết quả trước khi main trả về?</p>",
   "pa": [
    [
     "Join the background thread",
     "Join thread nền"
    ],
    [
     "Give it a longer name",
     "Đặt tên dài hơn"
    ],
    [
     "Increase the task priority",
     "Tăng ưu tiên task"
    ],
    [
     "Start it without retaining a handle",
     "Chạy mà không giữ handle"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Join the background thread</b> Main waits for completion.<br><b>Give it a longer name</b> Names do not extend lifetime.<br><b>Increase the task priority</b> Virtual threads have fixed priority.<br><b>Start it without retaining a handle</b> Main loses its way to join.",
   "gtVi": "<b>Join thread nền</b> Main chờ hoàn thành.<br><b>Đặt tên dài hơn</b> Tên không kéo dài vòng đời.<br><b>Tăng ưu tiên task</b> Virtual thread có ưu tiên cố định.<br><b>Chạy mà không giữ handle</b> Main mất cách join."
  },
  {
   "ch": 10,
   "nguon": "jvc-10-1-deadlock-livelock",
   "en": "<p><b>Chapter 10</b> · A task takes one lock and times out acquiring a second. What prevents other workers from waiting forever on the first?</p>",
   "vi": "<p><b>Chương 10</b> · Task giữ một khoá rồi timeout khi lấy khoá thứ hai. Làm sao tránh worker khác chờ mãi khoá đầu?</p>",
   "pa": [
    [
     "Release the first in finally",
     "Nhả khoá đầu trong finally"
    ],
    [
     "Release only the second lock",
     "Chỉ nhả khoá thứ hai"
    ],
    [
     "Retry with the first held indefinitely",
     "Thử lại và giữ khoá đầu vô hạn"
    ],
    [
     "Discard the first lock reference",
     "Bỏ tham chiếu tới khoá đầu"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Release the first in finally</b> Every exit releases ownership.<br><b>Release only the second lock</b> It was never acquired.<br><b>Retry with the first held indefinitely</b> This preserves the blockage.<br><b>Discard the first lock reference</b> Dropping a reference does not unlock.",
   "gtVi": "<b>Nhả khoá đầu trong finally</b> Mọi đường thoát đều nhả khoá.<br><b>Chỉ nhả khoá thứ hai</b> Khoá đó chưa lấy được.<br><b>Thử lại và giữ khoá đầu vô hạn</b> Cách này giữ tình trạng tắc.<br><b>Bỏ tham chiếu tới khoá đầu</b> Bỏ tham chiếu không nhả khoá."
  },
  {
   "ch": 10,
   "nguon": "jvc-10-3-kiem-thu-dong-thoi",
   "en": "<p><b>Chapter 10</b> · Several workers pass a test even though a worker threw an exception. What change exposes failures from submitted tasks?</p>",
   "vi": "<p><b>Chương 10</b> · Test nhiều worker vẫn xanh dù một worker ném lỗi. Thay đổi nào làm lộ lỗi task đã submit?</p>",
   "pa": [
    [
     "Read each Future with get",
     "Đọc từng Future bằng get"
    ],
    [
     "Just call shutdown",
     "Chỉ gọi shutdown"
    ],
    [
     "Check the queue size",
     "Kiểm tra độ dài queue"
    ],
    [
     "Wait for the first worker only",
     "Chỉ chờ worker đầu"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Read each Future with get</b> Get surfaces task failure.<br><b>Just call shutdown</b> Shutdown does not report task exceptions.<br><b>Check the queue size</b> An empty queue says nothing about success.<br><b>Wait for the first worker only</b> Other failures can escape detection.",
   "gtVi": "<b>Đọc từng Future bằng get</b> Get đưa lỗi task ra ngoài.<br><b>Chỉ gọi shutdown</b> Shutdown không báo exception của task.<br><b>Kiểm tra độ dài queue</b> Queue rỗng không cho biết thành công.<br><b>Chỉ chờ worker đầu</b> Lỗi khác có thể bị bỏ sót."
  },
  {
   "ch": 11,
   "nguon": "jvc-11-1-pattern-khoi-tao",
   "en": "<p><b>Chapter 11</b> · What does this code print?</p><pre><code>var b = new StringBuilder(\"a\");\nString first = b.toString();\nb.append(\"b\");\nSystem.out.println(first + \"/\" + b.length());</code></pre>",
   "vi": "<p><b>Chương 11</b> · Đoạn mã in ra gì?</p><pre><code>var b = new StringBuilder(\"a\");\nString first = b.toString();\nb.append(\"b\");\nSystem.out.println(first + \"/\" + b.length());</code></pre>",
   "pa": [
    [
     "a/2",
     "a/2"
    ],
    [
     "ab/2",
     "ab/2"
    ],
    [
     "a/1",
     "a/1"
    ],
    [
     "ab/1",
     "ab/1"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>a/2</b> The built string stays fixed while the builder grows.<br><b>ab/2</b> The previous String is immutable.<br><b>a/1</b> Append adds one character.<br><b>ab/1</b> The new text belongs to the builder.",
   "gtVi": "<b>a/2</b> Chuỗi đã tạo giữ nguyên khi builder dài thêm.<br><b>ab/2</b> String trước đó bất biến.<br><b>a/1</b> Append thêm một ký tự.<br><b>ab/1</b> Chữ mới thuộc builder."
  },
  {
   "ch": 11,
   "nguon": "jvc-11-2-pattern-cau-truc-hanh-vi",
   "en": "<p><b>Chapter 11</b> · A design replaces a shipping rule with a function argument. Which change is now easiest?</p>",
   "vi": "<p><b>Chương 11</b> · Thiết kế thay quy tắc giao hàng bằng tham số hàm. Thay đổi nào nay dễ nhất?</p>",
   "pa": [
    [
     "Swap pricing rules per call",
     "Đổi quy tắc giá mỗi lượt"
    ],
    [
     "Persist all orders automatically",
     "Tự lưu mọi đơn hàng"
    ],
    [
     "Make the caller thread-safe",
     "Làm bên gọi an toàn đa luồng"
    ],
    [
     "Remove all validation",
     "Bỏ mọi kiểm tra"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Swap pricing rules per call</b> The caller supplies the strategy.<br><b>Persist all orders automatically</b> A function adds no storage.<br><b>Make the caller thread-safe</b> A strategy may still mutate state.<br><b>Remove all validation</b> Inputs still need a contract.",
   "gtVi": "<b>Đổi quy tắc giá mỗi lượt</b> Bên gọi cung cấp chiến lược.<br><b>Tự lưu mọi đơn hàng</b> Hàm không thêm lưu trữ.<br><b>Làm bên gọi an toàn đa luồng</b> Chiến lược vẫn có thể sửa state.<br><b>Bỏ mọi kiểm tra</b> Đầu vào vẫn cần hợp đồng."
  },
  {
   "ch": 11,
   "nguon": "jvc-11-2-pattern-cau-truc-hanh-vi",
   "en": "<p><b>Chapter 11</b> · A decorator adds caching around a read-only service. Which problem appears if the key omits locale?</p>",
   "vi": "<p><b>Chương 11</b> · Decorator thêm cache quanh dịch vụ chỉ đọc. Lỗi gì xảy ra nếu khoá bỏ locale?</p>",
   "pa": [
    [
     "Different languages share an entry",
     "Nhiều ngôn ngữ dùng chung mục"
    ],
    [
     "Every request becomes a miss",
     "Mọi request đều thành miss"
    ],
    [
     "The delegate becomes immutable",
     "Đối tượng đích thành bất biến"
    ],
    [
     "The interface gains a method",
     "Interface có thêm phương thức"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Different languages share an entry</b> The key merges distinct requests.<br><b>Every request becomes a miss</b> The reduced key can match more often.<br><b>The delegate becomes immutable</b> Caching cannot freeze the delegate.<br><b>The interface gains a method</b> The wrapper preserves the interface.",
   "gtVi": "<b>Nhiều ngôn ngữ dùng chung mục</b> Khoá gộp các request khác nhau.<br><b>Mọi request đều thành miss</b> Khoá rút gọn có thể khớp nhiều hơn.<br><b>Đối tượng đích thành bất biến</b> Cache không làm đích bất biến.<br><b>Interface có thêm phương thức</b> Wrapper giữ nguyên interface."
  },
  {
   "ch": 12,
   "nguon": "jvc-12-1-do-hieu-nang-dung",
   "en": "<p><b>Chapter 12</b> · A benchmark compares two parsers using different input sizes. What change isolates parser cost?</p>",
   "vi": "<p><b>Chương 12</b> · Benchmark so hai parser trên đầu vào khác kích thước. Thay đổi nào tách riêng chi phí parser?</p>",
   "pa": [
    [
     "Use identical representative inputs",
     "Dùng cùng đầu vào đại diện"
    ],
    [
     "Compare only the best run",
     "Chỉ so lượt tốt nhất"
    ],
    [
     "Run one parser at night",
     "Chạy một parser ban đêm"
    ],
    [
     "Round both times to seconds",
     "Làm tròn cả hai về giây"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Use identical representative inputs</b> Workloads become comparable.<br><b>Compare only the best run</b> Selection cannot remove input bias.<br><b>Run one parser at night</b> The inputs still differ.<br><b>Round both times to seconds</b> Rounding hides detail.",
   "gtVi": "<b>Dùng cùng đầu vào đại diện</b> Tải có thể so sánh.<br><b>Chỉ so lượt tốt nhất</b> Chọn lượt không loại lệch đầu vào.<br><b>Chạy một parser ban đêm</b> Đầu vào vẫn khác.<br><b>Làm tròn cả hai về giây</b> Làm tròn che chi tiết."
  },
  {
   "ch": 12,
   "nguon": "jvc-12-2-jfr-jmc",
   "en": "<p><b>Chapter 12</b> · JFR shows allocation spikes in one endpoint. Which next step locates the responsible code?</p>",
   "vi": "<p><b>Chương 12</b> · JFR cho thấy cấp phát tăng đột biến ở một endpoint. Bước nào tìm mã gây ra?</p>",
   "pa": [
    [
     "Inspect allocation stack traces",
     "Xem stack trace cấp phát"
    ],
    [
     "Read only process uptime",
     "Chỉ xem thời gian chạy"
    ],
    [
     "Compare thread names alone",
     "Chỉ so tên thread"
    ],
    [
     "Count installed modules",
     "Đếm module đã cài"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Inspect allocation stack traces</b> Frames connect allocations to callers.<br><b>Read only process uptime</b> Uptime lacks call sites.<br><b>Compare thread names alone</b> Names omit allocation paths.<br><b>Count installed modules</b> Module count is unrelated.",
   "gtVi": "<b>Xem stack trace cấp phát</b> Frame nối cấp phát với nơi gọi.<br><b>Chỉ xem thời gian chạy</b> Thời gian chạy thiếu vị trí gọi.<br><b>Chỉ so tên thread</b> Tên thiếu đường cấp phát.<br><b>Đếm module đã cài</b> Số module không liên quan."
  },
  {
   "ch": 12,
   "nguon": "jvc-12-4-heap-dump-ro-ri",
   "en": "<p><b>Chapter 12</b> · A process uses more resident memory but live heap after GC is flat. Which investigation fits?</p>",
   "vi": "<p><b>Chương 12</b> · Bộ nhớ resident tăng nhưng heap sống sau GC ổn định. Nên điều tra gì?</p>",
   "pa": [
    [
     "Native memory and direct buffers",
     "Bộ nhớ native và direct buffer"
    ],
    [
     "Only retained Java strings",
     "Chỉ String Java còn giữ"
    ],
    [
     "Only the number of JAR files",
     "Chỉ số tệp JAR"
    ],
    [
     "Only the source line count",
     "Chỉ số dòng nguồn"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Native memory and direct buffers</b> They can grow outside the heap.<br><b>Only retained Java strings</b> Heap alone may miss the growth.<br><b>Only the number of JAR files</b> File count does not identify usage.<br><b>Only the source line count</b> Code length cannot explain residency.",
   "gtVi": "<b>Bộ nhớ native và direct buffer</b> Chúng có thể tăng ngoài heap.<br><b>Chỉ String Java còn giữ</b> Chỉ xem heap có thể bỏ sót.<br><b>Chỉ số tệp JAR</b> Số tệp không xác định mức dùng.<br><b>Chỉ số dòng nguồn</b> Độ dài mã không giải thích bộ nhớ resident."
  },
  {
   "ch": 13,
   "nguon": "jvc-13-1-cau-hoi-fresher",
   "en": "<p><b>Chapter 13</b> · An interviewer asks why final List does not imply immutable contents. Which answer is precise?</p>",
   "vi": "<p><b>Chương 13</b> · Người phỏng vấn hỏi vì sao List final chưa chắc có nội dung bất biến. Câu nào chính xác?</p>",
   "pa": [
    [
     "Final prevents reference reassignment",
     "Final ngăn gán lại tham chiếu"
    ],
    [
     "Final makes all entries constant",
     "Final biến mọi mục thành hằng"
    ],
    [
     "Final copies the backing array",
     "Final chép mảng bên dưới"
    ],
    [
     "Final prevents concurrent access",
     "Final ngăn truy cập đồng thời"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Final prevents reference reassignment</b> The list may still allow writes.<br><b>Final makes all entries constant</b> It does not freeze elements.<br><b>Final copies the backing array</b> No copy is implied.<br><b>Final prevents concurrent access</b> It adds no exclusion lock.",
   "gtVi": "<b>Final ngăn gán lại tham chiếu</b> List vẫn có thể cho phép ghi.<br><b>Final biến mọi mục thành hằng</b> Nó không đóng băng phần tử.<br><b>Final chép mảng bên dưới</b> Không có phép chép ngầm.<br><b>Final ngăn truy cập đồng thời</b> Nó không thêm khoá loại trừ."
  },
  {
   "ch": 13,
   "nguon": "jvc-13-2-cau-hoi-junior",
   "en": "<p><b>Chapter 13</b> · A candidate claims a Set always keeps insertion order. Which example refutes this contract claim?</p>",
   "vi": "<p><b>Chương 13</b> · Ứng viên nói Set luôn giữ thứ tự thêm. Ví dụ nào bác bỏ nhận định về hợp đồng này?</p>",
   "pa": [
    [
     "TreeSet with reverse ordering",
     "TreeSet sắp thứ tự ngược"
    ],
    [
     "LinkedHashSet with distinct keys",
     "LinkedHashSet có khoá khác nhau"
    ],
    [
     "A set with just one element",
     "Set chỉ có một phần tử"
    ],
    [
     "An empty set before insertion",
     "Set rỗng trước khi thêm"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>TreeSet with reverse ordering</b> Comparator order can differ from insertion.<br><b>LinkedHashSet with distinct keys</b> It preserves insertion order.<br><b>A set with just one element</b> There is no competing order.<br><b>An empty set before insertion</b> It has no elements to compare.",
   "gtVi": "<b>TreeSet sắp thứ tự ngược</b> Thứ tự comparator có thể khác thứ tự thêm.<br><b>LinkedHashSet có khoá khác nhau</b> Nó giữ thứ tự thêm.<br><b>Set chỉ có một phần tử</b> Không có thứ tự khác để so.<br><b>Set rỗng trước khi thêm</b> Không có phần tử để so."
  },
  {
   "ch": 13,
   "nguon": "jvc-13-3-cau-hoi-3-4-nam",
   "en": "<p><b>Chapter 13</b> · A candidate suggests synchronizing every read to fix a race. What follow-up checks the design?</p>",
   "vi": "<p><b>Chương 13</b> · Ứng viên đề xuất đồng bộ mọi lượt đọc để sửa race. Hỏi tiếp gì để kiểm tra thiết kế?</p>",
   "pa": [
    [
     "Do writers use the same lock?",
     "Bên ghi dùng cùng khoá không?"
    ],
    [
     "Are all field names short?",
     "Tên trường đều ngắn không?"
    ],
    [
     "Is the object allocated once?",
     "Đối tượng chỉ cấp phát một lần?"
    ],
    [
     "Is the getter public?",
     "Getter có public không?"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Do writers use the same lock?</b> The ordering needs a shared monitor.<br><b>Are all field names short?</b> Naming does not synchronize writes.<br><b>Is the object allocated once?</b> Lifetime alone gives no exclusion.<br><b>Is the getter public?</b> Access control differs from ordering.",
   "gtVi": "<b>Bên ghi dùng cùng khoá không?</b> Thứ tự cần monitor chung.<br><b>Tên trường đều ngắn không?</b> Tên không đồng bộ lượt ghi.<br><b>Đối tượng chỉ cấp phát một lần?</b> Vòng đời không tự tạo loại trừ.<br><b>Getter có public không?</b> Quyền truy cập khác thứ tự đồng bộ."
  },
  {
   "ch": 14,
   "nguon": "jvc-14-1-ctcache-de-bai",
   "en": "<p><b>Chapter 14</b> · A cache accepts values containing newlines. A new protocol uses a byte count before each value. What must the sender count?</p>",
   "vi": "<p><b>Chương 14</b> · Cache nhận giá trị chứa xuống dòng. Giao thức mới ghi số byte trước mỗi giá trị. Bên gửi phải đếm gì?</p>",
   "pa": [
    [
     "Encoded payload bytes",
     "Byte sau khi mã hoá payload"
    ],
    [
     "Java String length",
     "Độ dài String Java"
    ],
    [
     "Visible characters only",
     "Chỉ ký tự nhìn thấy"
    ],
    [
     "Number of text lines",
     "Số dòng văn bản"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Encoded payload bytes</b> The decoder consumes that many bytes.<br><b>Java String length</b> It counts UTF-16 units.<br><b>Visible characters only</b> Line breaks still occupy bytes.<br><b>Number of text lines</b> Lines have variable lengths.",
   "gtVi": "<b>Byte sau khi mã hoá payload</b> Bộ đọc lấy đúng số byte đó.<br><b>Độ dài String Java</b> Số này đếm đơn vị UTF-16.<br><b>Chỉ ký tự nhìn thấy</b> Xuống dòng vẫn chiếm byte.<br><b>Số dòng văn bản</b> Dòng có độ dài thay đổi."
  },
  {
   "ch": 14,
   "nguon": "jvc-14-2-ctcache-lam-mau",
   "en": "<p><b>Chapter 14</b> · A cache snapshot records remaining TTL. Downtime must count toward expiry. What else is needed at recovery?</p>",
   "vi": "<p><b>Chương 14</b> · Snapshot cache lưu TTL còn lại. Thời gian tắt máy phải tính vào hạn. Khi phục hồi cần thêm gì?</p>",
   "pa": [
    [
     "The snapshot time and current time",
     "Thời điểm snapshot và giờ hiện tại"
    ],
    [
     "The current key count",
     "Số khoá hiện tại"
    ],
    [
     "The original capacity limit",
     "Giới hạn dung lượng gốc"
    ],
    [
     "The order of client connections",
     "Thứ tự client kết nối"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The snapshot time and current time</b> Subtract the elapsed downtime.<br><b>The current key count</b> Count does not measure time.<br><b>The original capacity limit</b> Capacity does not determine expiry.<br><b>The order of client connections</b> Order provides no elapsed duration.",
   "gtVi": "<b>Thời điểm snapshot và giờ hiện tại</b> Trừ thời gian đã trôi qua.<br><b>Số khoá hiện tại</b> Số khoá không đo thời gian.<br><b>Giới hạn dung lượng gốc</b> Dung lượng không quyết định hết hạn.<br><b>Thứ tự client kết nối</b> Thứ tự không cho biết thời gian trôi qua."
  },
  {
   "ch": 14,
   "nguon": "jvc-14-3-ctcache-bao-ve",
   "en": "<p><b>Chapter 14</b> · A client times out after sending an increment. Why is blind retry risky?</p>",
   "vi": "<p><b>Chương 14</b> · Client timeout sau khi gửi lệnh tăng. Vì sao thử lại ngay có rủi ro?</p>",
   "pa": [
    [
     "The first increment may have committed",
     "Lượt tăng đầu có thể đã hoàn tất"
    ],
    [
     "A timeout always cancels the server",
     "Timeout luôn huỷ xử lý máy chủ"
    ],
    [
     "TCP removes all duplicate commands",
     "TCP loại mọi lệnh trùng"
    ],
    [
     "Increment always returns the same value",
     "Lệnh tăng luôn trả cùng giá trị"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>The first increment may have committed</b> A retry can apply it twice.<br><b>A timeout always cancels the server</b> Client timeout does not prove cancellation.<br><b>TCP removes all duplicate commands</b> Application retries send new bytes.<br><b>Increment always returns the same value</b> Each execution changes the count.",
   "gtVi": "<b>Lượt tăng đầu có thể đã hoàn tất</b> Thử lại có thể tăng hai lần.<br><b>Timeout luôn huỷ xử lý máy chủ</b> Timeout phía client không chứng minh đã huỷ.<br><b>TCP loại mọi lệnh trùng</b> Lượt thử lại ở ứng dụng gửi byte mới.<br><b>Lệnh tăng luôn trả cùng giá trị</b> Mỗi lần chạy đổi số đếm."
  },
  {
   "ch": 8,
   "nguon": "jvc-8-2-jmm-happens-before",
   "en": "<p><b>Chapter 8</b> · A writer publishes one immutable snapshot through a shared field. Which changes can establish visibility for readers? Choose TWO.</p>",
   "vi": "<p><b>Chương 8</b> · Bên ghi công bố snapshot bất biến qua trường chung. Thay đổi nào đảm bảo bên đọc thấy giá trị? Chọn HAI.</p>",
   "pa": [
    [
     "Make the field volatile",
     "Đặt trường volatile"
    ],
    [
     "Guard both accesses with one lock",
     "Khoá cả hai lượt bằng cùng khoá"
    ],
    [
     "Sleep before each read",
     "Sleep trước mỗi lượt đọc"
    ],
    [
     "Lock on separate instances",
     "Khoá trên hai instance riêng"
    ]
   ],
   "so_dung": 2,
   "gtEn": "<b>Make the field volatile</b> A read can observe the published reference.<br><b>Guard both accesses with one lock</b> Unlock orders later acquisition.<br><b>Sleep before each read</b> Delay gives no happens-before.<br><b>Lock on separate instances</b> Different monitors do not synchronize.",
   "gtVi": "<b>Đặt trường volatile</b> Lượt đọc có thể thấy tham chiếu đã công bố.<br><b>Khoá cả hai lượt bằng cùng khoá</b> Nhả khoá tạo thứ tự với lượt lấy sau.<br><b>Sleep trước mỗi lượt đọc</b> Độ trễ không tạo happens-before.<br><b>Khoá trên hai instance riêng</b> Monitor khác nhau không đồng bộ."
  },
  {
   "ch": 14,
   "nguon": "jvc-14-3-ctcache-bao-ve",
   "en": "<p><b>Chapter 14</b> · Which evidence helps defend a cache’s latency claim in a review? Choose TWO.</p>",
   "vi": "<p><b>Chương 14</b> · Bằng chứng nào giúp bảo vệ nhận định về độ trễ cache khi review? Chọn HAI.</p>",
   "pa": [
    [
     "Report latency by operation",
     "Báo độ trễ theo thao tác"
    ],
    [
     "Record workload and concurrency",
     "Ghi tải và mức đồng thời"
    ],
    [
     "Show only a single fastest hit",
     "Chỉ đưa hit nhanh nhất"
    ],
    [
     "Report the size of the codebase",
     "Báo kích thước mã nguồn"
    ]
   ],
   "so_dung": 2,
   "gtEn": "<b>Report latency by operation</b> Reads and writes can differ.<br><b>Record workload and concurrency</b> The run becomes reproducible.<br><b>Show only a single fastest hit</b> A best case hides the distribution.<br><b>Report the size of the codebase</b> Size gives no timing evidence.",
   "gtVi": "<b>Báo độ trễ theo thao tác</b> Đọc và ghi có thể khác nhau.<br><b>Ghi tải và mức đồng thời</b> Lượt đo có thể tái hiện.<br><b>Chỉ đưa hit nhanh nhất</b> Ca tốt nhất che phân bố.<br><b>Báo kích thước mã nguồn</b> Kích thước không chứng minh thời gian."
  }
 ],
 "lap_trinh": []
});
