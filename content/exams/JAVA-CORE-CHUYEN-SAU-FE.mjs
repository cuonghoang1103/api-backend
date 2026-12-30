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
   "en": "A production stack trace points to <code>java.base/java.util.ArrayList</code> line 1013. You open that line in the JDK 21.0.9 source on your laptop and find a comment. The server runs 17.0.12. What do you do to see the code that really ran?",
   "vi": "Stack trace trên production chỉ vào <code>java.base/java.util.ArrayList</code> dòng 1013. Bạn mở dòng đó trong mã nguồn JDK 21.0.9 trên máy mình thì thấy một dòng chú thích. Máy chủ chạy 17.0.12. Làm gì để thấy đúng đoạn mã đã chạy?",
   "pa": [
    [
     "Open the same file in the <code>src.zip</code> of a JDK 17.0.12 build",
     "Mở cùng tệp đó trong <code>src.zip</code> của bản JDK 17.0.12"
    ],
    [
     "Search JDK 21 for the method name and use the nearest line",
     "Tìm tên hàm trong JDK 21 rồi lấy dòng gần nhất"
    ],
    [
     "Rebuild your service with <code>-g</code>, so that JDK lines are mapped again",
     "Build lại dịch vụ với <code>-g</code> để ánh xạ lại số dòng của JDK"
    ],
    [
     "Set your compiler to <code>--release 17</code> and open the file once more",
     "Đặt trình biên dịch là <code>--release 17</code> rồi mở lại tệp"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Line numbers were stored in the class file when that JDK was built. They only fit the source of the same build, so you need the 17.0.12 source.<br>• The nearest method in 21 may contain other statements. You could end up explaining a failure with code that was never there.<br>• <code>-g</code> adds debug information to <b>your</b> classes. The JDK's classes arrive already compiled.<br>• <code>--release 17</code> limits which API your code may call. Your IDE still shows the 21 source.<br>In an IDE, register the server's JDK version as a project SDK and \"go to line\" works again.",
   "gtVi": "Số dòng được ghi vào tệp class lúc JDK đó được build. Nó chỉ khớp với mã nguồn của đúng bản ấy, nên bạn cần mã nguồn 17.0.12.<br>• Hàm gần nhất trong bản 21 có thể gồm câu lệnh khác. Bạn dễ giải thích sự cố bằng đoạn mã chưa từng có ở đó.<br>• <code>-g</code> thêm thông tin gỡ lỗi cho lớp <b>của bạn</b>. Lớp của JDK tới tay bạn đã biên dịch sẵn.<br>• <code>--release 17</code> giới hạn API mã bạn được gọi. IDE vẫn hiện mã nguồn bản 21.<br>Trong IDE, khai báo đúng phiên bản JDK của máy chủ làm SDK thì \"đi tới dòng\" lại chính xác."
  },
  {
   "ch": 0,
   "nguon": "jvc-0-8-bat-dau-tai-day",
   "en": "With <code>-Xlog:class+load</code>, a service prints a line for <code>ReportExporter</code> 40 minutes after startup, at the moment of the first call to <code>/export</code>. That first call is slower than the next ones. What explains the log line?",
   "vi": "Bật <code>-Xlog:class+load</code>, dịch vụ in dòng của <code>ReportExporter</code> 40 phút sau khi khởi động, đúng lúc có lời gọi đầu tiên tới <code>/export</code>. Lời gọi đó chậm hơn các lời gọi sau. Vì sao có dòng log này?",
   "pa": [
    [
     "The JVM loads a class when it is first needed, not at startup",
     "JVM nạp lớp khi cần tới lần đầu, không phải lúc khởi động"
    ],
    [
     "The class was removed by the GC and had to be loaded again",
     "Lớp đã bị GC dọn mất nên phải nạp lại"
    ],
    [
     "The JIT compiler loads a class again before compiling it",
     "Trình biên dịch JIT nạp lại lớp trước khi biên dịch nó"
    ],
    [
     "The jar is read to the end only after about 40 minutes",
     "Jar chỉ được đọc tới cuối sau khoảng 40 phút"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Loading is lazy. Until some code actually uses <code>ReportExporter</code>, the JVM has no reason to read it. The first call pays for loading, linking and the static initialiser, and that is part of why it is slow.<br>• The GC can unload a class only together with its whole class loader. For classes of the application itself that does not happen while it runs.<br>• The JIT works on classes that are already loaded and logs under a different tag.<br>• A jar has an index, so a class can be read directly. Its position does not matter.<br>A practical consequence: a missing dependency may stay hidden until the first user reaches that feature. Exercise rare endpoints in a smoke test after each deployment.",
   "gtVi": "Việc nạp lớp là lười. Chừng nào chưa có mã nào thật sự dùng <code>ReportExporter</code> thì JVM không có lý do đọc nó. Lời gọi đầu trả chi phí nạp, liên kết và khởi tạo static, nên một phần chậm là vì vậy.<br>• GC chỉ gỡ được một lớp cùng với cả class loader của nó. Với lớp của chính ứng dụng, chuyện đó không xảy ra khi đang chạy.<br>• JIT làm việc trên lớp đã nạp và ghi log dưới nhãn khác.<br>• Jar có mục lục nên đọc thẳng được từng lớp, nằm ở đâu cũng vậy.<br>Hệ quả khi đi làm: thiếu một thư viện có thể không lộ ra tới khi người dùng đầu tiên chạm vào tính năng đó. Hãy gọi thử cả các endpoint ít dùng sau mỗi lần triển khai."
  },
  {
   "ch": 0,
   "nguon": "jvc-0-9-bat-dau-khi-khong-co",
   "en": "<code>balance</code> is -5, yet <code>java Demo.java</code> finishes without any error, and the author concludes that the invariant holds. What went wrong with this check?<pre><code>int balance = 20 - 25;\nassert balance &gt;= 0 : \"negative balance\";\nSystem.out.println(\"done\");</code></pre>",
   "vi": "<code>balance</code> đang là -5, vậy mà <code>java Demo.java</code> chạy xong không báo lỗi gì, và tác giả kết luận điều kiện bất biến vẫn đúng. Phép kiểm này hỏng ở đâu?<pre><code>int balance = 20 - 25;\nassert balance &gt;= 0 : \"negative balance\";\nSystem.out.println(\"done\");</code></pre>",
   "pa": [
    [
     "Assertions are off by default, so the line never ran",
     "Assertion mặc định bị tắt, nên dòng đó không hề chạy"
    ],
    [
     "Assertions only log a warning, which the console hides",
     "Assertion chỉ ghi cảnh báo, và console đã ẩn nó đi"
    ],
    [
     "<code>main</code> catches the <code>AssertionError</code> and exits normally",
     "<code>main</code> bắt <code>AssertionError</code> rồi thoát bình thường"
    ],
    [
     "<code>assert</code> compares the types only, and <code>int</code> is a match",
     "<code>assert</code> chỉ so kiểu dữ liệu, mà <code>int</code> thì khớp"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The JVM skips <code>assert</code> statements unless it is started with <code>-ea</code>. The program printed <code>done</code> because nothing was checked. With <code>java -ea Demo.java</code> it stops with <code>AssertionError: negative balance</code>.<br>• A failed assertion throws an <code>Error</code>. It never merely logs.<br>• Nothing in this program catches anything; an uncaught error in <code>main</code> prints a stack trace and exits with code 1.<br>• The condition is an ordinary boolean expression.<br>The lesson is wider than <code>assert</code>: before trusting a green result, make the check fail once on purpose. Build tools such as Maven Surefire enable assertions for tests, so the same code can behave differently there. For input from users, use <code>if</code> and throw.",
   "gtVi": "JVM bỏ qua câu lệnh <code>assert</code> trừ khi khởi động với <code>-ea</code>. Chương trình in <code>done</code> vì chẳng có gì được kiểm. Chạy <code>java -ea Demo.java</code> thì nó dừng với <code>AssertionError: negative balance</code>.<br>• Assertion sai thì ném <code>Error</code>, không bao giờ chỉ ghi log.<br>• Chương trình này không bắt gì cả; lỗi không bắt trong <code>main</code> sẽ in stack trace và thoát với mã 1.<br>• Điều kiện là một biểu thức boolean bình thường.<br>Bài học rộng hơn chuyện <code>assert</code>: trước khi tin một kết quả xanh, hãy cố tình làm phép kiểm đỏ một lần. Công cụ như Maven Surefire bật sẵn assertion khi chạy test, nên cùng đoạn mã ở đó có thể hành xử khác. Dữ liệu người dùng nhập thì dùng <code>if</code> rồi ném ngoại lệ."
  },
  {
   "ch": 1,
   "nguon": "jvc-1-1-bytecode-javap",
   "en": "A queue system hands out ticket numbers. What does this code print?<pre><code>int next = 3;\nint ticket = next++;\nSystem.out.println(ticket + \":\" + next);</code></pre>",
   "vi": "Một hệ thống xếp hàng phát số thứ tự. Đoạn mã in ra gì?<pre><code>int next = 3;\nint ticket = next++;\nSystem.out.println(ticket + \":\" + next);</code></pre>",
   "pa": [
    [
     "<code>3:4</code>",
     "<code>3:4</code>"
    ],
    [
     "<code>4:4</code>",
     "<code>4:4</code>"
    ],
    [
     "<code>4:3</code>",
     "<code>4:3</code>"
    ],
    [
     "<code>3:3</code>",
     "<code>3:3</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "In bytecode, <code>next++</code> as an expression first pushes the current value 3, then increments the variable. The pushed 3 is stored in <code>ticket</code>, and <code>next</code> ends as 4.<br>• <code>4:4</code> is what <code>++next</code> gives: increment first, then use the value.<br>• <code>4:3</code> would hand out a new number without moving the counter.<br>• <code>3:3</code> forgets that the increment happens at all.<br>A classic follow-up is <code>n = n++</code>. The old value is pushed, the variable is incremented, then the old value is stored back, so <code>n</code> does not change. <code>javap -c</code> shows this as <code>iload</code>, <code>iinc</code>, <code>istore</code>.",
   "gtVi": "Ở mức bytecode, <code>next++</code> khi dùng như biểu thức sẽ đẩy giá trị hiện tại là 3 lên trước rồi mới tăng biến. Số 3 đó được cất vào <code>ticket</code>, còn <code>next</code> thành 4.<br>• <code>4:4</code> là kết quả của <code>++next</code>: tăng trước rồi mới lấy giá trị.<br>• <code>4:3</code> là phát số mới mà bộ đếm đứng yên.<br>• <code>3:3</code> là quên mất có phép tăng.<br>Câu hỏi nối tiếp kinh điển là <code>n = n++</code>. Giá trị cũ được đẩy lên, biến được tăng, rồi giá trị cũ bị ghi trở lại, nên <code>n</code> không đổi. <code>javap -c</code> cho thấy đúng chuỗi <code>iload</code>, <code>iinc</code>, <code>istore</code>."
  },
  {
   "ch": 1,
   "nguon": "jvc-1-2-classloader",
   "en": "A startup log should list the available modules by name without initialising them. What does this code print?<pre><code>class Config {\n    static { System.out.print(\"init \"); }\n}\nSystem.out.println(Config.class.getSimpleName());</code></pre>",
   "vi": "Log khởi động cần liệt kê tên các module mà không khởi tạo chúng. Đoạn mã in ra gì?<pre><code>class Config {\n    static { System.out.print(\"init \"); }\n}\nSystem.out.println(Config.class.getSimpleName());</code></pre>",
   "pa": [
    [
     "<code>Config</code>",
     "<code>Config</code>"
    ],
    [
     "<code>init Config</code>",
     "<code>init Config</code>"
    ],
    [
     "<code>Config init</code>",
     "<code>Config init</code>"
    ],
    [
     "<code>init</code>",
     "<code>init</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "A class literal such as <code>Config.class</code> gives you the <code>Class</code> object. The class is loaded, but its static initialiser waits for the first active use: creating an instance, calling a static method, or reading a static field that is not a constant.<br>• <code>init Config</code> confuses loading with initialisation, two separate steps. Your listing would then start every module.<br>• <code>Config init</code> assumes the initialiser is caught up later. If nothing uses the class, it never runs.<br>• <code>init</code> alone would mean the name is not printed.<br>Compare <code>Class.forName(\"Config\")</code>, which <b>does</b> initialise. The three-argument form with <code>false</code> does not. Old JDBC code used the first form on purpose, to make the driver register itself.",
   "gtVi": "Viết <code>Config.class</code> cho bạn đối tượng <code>Class</code>. Lớp được nạp, còn khối khởi tạo static chờ tới lần dùng chủ động đầu tiên: tạo đối tượng, gọi hàm static, hoặc đọc trường static không phải hằng số.<br>• <code>init Config</code> là lẫn việc nạp với việc khởi tạo, hai bước riêng. Nếu vậy thì chỉ liệt kê tên cũng đã khởi động mọi module.<br>• <code>Config init</code> cho rằng khối khởi tạo sẽ chạy bù về sau. Không ai dùng lớp thì nó không bao giờ chạy.<br>• Chỉ có <code>init</code> nghĩa là tên không được in.<br>So với <code>Class.forName(\"Config\")</code>, cách này <b>có</b> khởi tạo. Bản ba tham số truyền <code>false</code> thì không. Mã JDBC cũ cố ý dùng cách đầu để driver tự đăng ký."
  },
  {
   "ch": 1,
   "nguon": "jvc-1-3-vung-nho-doi-tuong",
   "en": "A recursive JSON parser throws <code>StackOverflowError</code> on a document nested 200,000 levels deep. Such documents are legal in your system. Which change removes the cause?",
   "vi": "Bộ đọc JSON đệ quy ném <code>StackOverflowError</code> với một tài liệu lồng 200.000 tầng. Hệ thống của bạn cho phép tài liệu như vậy. Thay đổi nào xử lý tận gốc?",
   "pa": [
    [
     "Loop with an <code>ArrayDeque</code> that holds the open levels",
     "Dùng vòng lặp với <code>ArrayDeque</code> giữ các tầng đang mở"
    ],
    [
     "Raise <code>-Xmx</code>, so that more recursive calls fit in memory",
     "Tăng <code>-Xmx</code> để bộ nhớ chứa được nhiều lời gọi đệ quy hơn"
    ],
    [
     "Parse in a virtual thread, whose stack has no limit at all",
     "Đọc trong virtual thread, loại luồng có stack không giới hạn"
    ],
    [
     "Catch the error and parse again from the last good position",
     "Bắt lỗi này rồi đọc tiếp từ vị trí tốt gần nhất"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Each nested level costs one frame on the thread's stack, and that stack is small and fixed. An <code>ArrayDeque</code> keeps the same bookkeeping on the heap, where 200,000 small entries are nothing special.<br>• <code>-Xmx</code> sizes the heap. Thread stacks lie outside it; the flag for them is <code>-Xss</code>, and even that only moves the limit.<br>• The stack of a virtual thread grows on demand, but it has a maximum too. Deep recursion overflows there as well.<br>• After the error, the deep part is still ahead. Retrying needs the same depth.<br>If deep documents were <b>not</b> legal, the right answer would be a depth limit with a clear error message. That also stops an attacker who sends a megabyte of <code>[</code>.",
   "gtVi": "Mỗi tầng lồng tốn một khung trên stack của luồng, mà stack thì nhỏ và cố định. <code>ArrayDeque</code> giữ đúng phần ghi nhớ đó trên heap, nơi 200.000 mục nhỏ chẳng đáng gì.<br>• <code>-Xmx</code> là kích thước heap. Stack của luồng nằm ngoài heap; cờ dành cho nó là <code>-Xss</code>, và cờ này cũng chỉ dời giới hạn.<br>• Stack của virtual thread nở theo nhu cầu nhưng cũng có mức tối đa. Đệ quy sâu thì ở đó cũng tràn.<br>• Sau khi lỗi, phần lồng sâu vẫn còn ở phía trước. Đọc lại vẫn cần độ sâu ấy.<br>Nếu tài liệu lồng sâu là <b>không</b> hợp lệ thì câu trả lời đúng lại là đặt giới hạn độ sâu kèm thông báo rõ ràng. Cách đó còn chặn kẻ phá hoại gửi cả megabyte ký tự <code>[</code>."
  },
  {
   "ch": 1,
   "nguon": "jvc-1-5-jit",
   "en": "<code>price()</code> has run in 3 ms for hours. When the first order in a foreign currency arrives, it takes 40 ms for a few seconds and then recovers. You suspect the JIT threw away its compiled code. Which JFR event at that moment supports this?",
   "vi": "<code>price()</code> chạy 3 ms suốt nhiều giờ. Khi đơn đầu tiên bằng ngoại tệ tới, nó mất 40 ms trong vài giây rồi trở lại bình thường. Bạn nghi JIT đã bỏ mã đã biên dịch. Sự kiện JFR nào đúng lúc đó ủng hộ giả thuyết này?",
   "pa": [
    [
     "<code>jdk.Deoptimization</code>, naming <code>price()</code> as the method",
     "<code>jdk.Deoptimization</code>, ghi <code>price()</code> là hàm liên quan"
    ],
    [
     "<code>jdk.GarbageCollection</code>, with a long pause in that second",
     "<code>jdk.GarbageCollection</code>, có một lần dừng dài trong giây đó"
    ],
    [
     "<code>jdk.JavaMonitorEnter</code>, with <code>price()</code> in the stack trace",
     "<code>jdk.JavaMonitorEnter</code>, có <code>price()</code> trong stack trace"
    ],
    [
     "<code>jdk.ClassLoad</code>, naming the class of the foreign currency",
     "<code>jdk.ClassLoad</code>, ghi tên lớp của loại ngoại tệ đó"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The JIT compiles for what it has seen so far. If only domestic orders ever arrived, the other branch may be compiled as a trap. The first foreign order hits it, the method falls back to the interpreter, gets profiled again and is recompiled. JFR records that as a deoptimization.<br>• A long GC pause would slow every method at once, and only for the length of the pause.<br>• <code>JavaMonitorEnter</code> shows a thread waiting for a lock. That is a different hypothesis.<br>• Loading one class costs a few milliseconds, once. It can trigger a deoptimization but does not explain several slow seconds by itself.<br>A deoptimization is normal behaviour, not a JVM bug. Worry only if the same method keeps bouncing.",
   "gtVi": "JIT biên dịch theo những gì nó đã thấy. Nếu từ trước tới nay chỉ có đơn nội tệ, nhánh còn lại có thể được biên dịch thành cái bẫy. Đơn ngoại tệ đầu tiên giẫm vào, hàm rơi về trình thông dịch, được thu thập lại rồi biên dịch lại. JFR ghi việc đó là deoptimization.<br>• Một lần dừng GC dài làm chậm mọi hàm cùng lúc, và chỉ chậm trong đúng khoảng dừng.<br>• <code>JavaMonitorEnter</code> cho thấy luồng đang chờ khoá. Đó là giả thuyết khác.<br>• Nạp một lớp tốn vài mili giây, một lần. Nó có thể kéo theo deoptimization nhưng tự nó không giải thích được mấy giây chậm.<br>Deoptimization là hành vi bình thường, không phải lỗi JVM. Chỉ đáng lo khi cùng một hàm cứ bật đi bật lại."
  },
  {
   "ch": 2,
   "nguon": "jvc-2-1-primitive-wrapper",
   "en": "A router picks one of 16 shards from the top four bits of a hash. What does this code print?<pre><code>int hash = -1;\nSystem.out.println(hash &gt;&gt;&gt; 28);</code></pre>",
   "vi": "Một bộ định tuyến chọn một trong 16 shard từ bốn bit cao nhất của mã băm. Đoạn mã in ra gì?<pre><code>int hash = -1;\nSystem.out.println(hash &gt;&gt;&gt; 28);</code></pre>",
   "pa": [
    [
     "<code>15</code>",
     "<code>15</code>"
    ],
    [
     "<code>-1</code>",
     "<code>-1</code>"
    ],
    [
     "<code>16</code>",
     "<code>16</code>"
    ],
    [
     "<code>0</code>",
     "<code>0</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>-1</code> has all 32 bits set. <code>&gt;&gt;&gt;</code> shifts right and fills with zeros, so four ones remain: binary 1111, which is 15.<br>• <code>-1</code> is the result of <code>&gt;&gt; 28</code>. That operator copies the sign bit into the free places, so a negative number stays negative. As an array index it would throw.<br>• <code>16</code> is the number of shards. The indexes run from 0 to 15.<br>• <code>0</code> would need a shift by 32 or more places, and Java does not even do that: for <code>int</code> the distance is taken modulo 32, so <code>hash &gt;&gt;&gt; 32</code> is just <code>hash</code>.<br><code>HashMap</code> uses the same operator when it mixes the upper bits into the lower ones: <code>h ^ (h &gt;&gt;&gt; 16)</code>.",
   "gtVi": "<code>-1</code> có cả 32 bit bằng 1. <code>&gt;&gt;&gt;</code> dịch phải và lấp bằng số 0, nên còn lại bốn số 1: nhị phân 1111, tức 15.<br>• <code>-1</code> là kết quả của <code>&gt;&gt; 28</code>. Toán tử này chép bit dấu vào chỗ trống nên số âm vẫn âm. Dùng làm chỉ số mảng thì ném lỗi.<br>• <code>16</code> là số lượng shard. Chỉ số chạy từ 0 tới 15.<br>• <code>0</code> thì phải dịch từ 32 chỗ trở lên, mà Java còn không làm vậy: với <code>int</code>, khoảng dịch được lấy phần dư cho 32, nên <code>hash &gt;&gt;&gt; 32</code> chính là <code>hash</code>.<br><code>HashMap</code> dùng đúng toán tử này khi trộn các bit cao xuống bit thấp: <code>h ^ (h &gt;&gt;&gt; 16)</code>."
  },
  {
   "ch": 2,
   "nguon": "jvc-2-2-string-ben-trong",
   "en": "A form should normalise a voucher code before looking it up. What does this code print?<pre><code>String code = \" vn-07 \";\ncode.trim().toUpperCase();\ncode.replace(\"-\", \"\");\nSystem.out.println(\"[\" + code + \"]\");</code></pre>",
   "vi": "Một biểu mẫu cần chuẩn hoá mã giảm giá trước khi tra. Đoạn mã in ra gì?<pre><code>String code = \" vn-07 \";\ncode.trim().toUpperCase();\ncode.replace(\"-\", \"\");\nSystem.out.println(\"[\" + code + \"]\");</code></pre>",
   "pa": [
    [
     "<code>[ vn-07 ]</code>",
     "<code>[ vn-07 ]</code>"
    ],
    [
     "<code>[VN07]</code>",
     "<code>[VN07]</code>"
    ],
    [
     "<code>[VN-07]</code>",
     "<code>[VN-07]</code>"
    ],
    [
     "<code>[ vn07 ]</code>",
     "<code>[ vn07 ]</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>String</code> is immutable. <code>trim</code>, <code>toUpperCase</code> and <code>replace</code> each return a new string, and here nobody keeps it. <code>code</code> still refers to the original.<br>• <code>[VN07]</code> is what the author meant: <code>code = code.trim().toUpperCase().replace(\"-\", \"\")</code>.<br>• <code>[VN-07]</code> assumes the first line took effect. Chaining makes it look like one object being modified step by step.<br>• <code>[ vn07 ]</code> assumes only the last call counts.<br>The compiler does not complain, but static analysis does (SpotBugs reports an ignored return value). The same trap waits in <code>BigDecimal.add</code> and <code>LocalDate.plusDays</code>.",
   "gtVi": "<code>String</code> bất biến. <code>trim</code>, <code>toUpperCase</code> và <code>replace</code> mỗi hàm trả về một chuỗi mới, mà ở đây không ai giữ lại. <code>code</code> vẫn trỏ vào chuỗi gốc.<br>• <code>[VN07]</code> là điều tác giả muốn: <code>code = code.trim().toUpperCase().replace(\"-\", \"\")</code>.<br>• <code>[VN-07]</code> là nghĩ dòng đầu đã có hiệu lực. Viết nối nhau trông như một đối tượng được sửa từng bước.<br>• <code>[ vn07 ]</code> là nghĩ chỉ lời gọi cuối có tác dụng.<br>Trình biên dịch không than phiền, nhưng công cụ phân tích tĩnh thì có (SpotBugs báo giá trị trả về bị bỏ qua). Bẫy tương tự nằm ở <code>BigDecimal.add</code> và <code>LocalDate.plusDays</code>."
  },
  {
   "ch": 2,
   "nguon": "jvc-2-3-hop-dong-doi-tuong",
   "en": "A sync job compares two copies of the same data. What does this code print?<pre><code>int[] local = {2, 4};\nint[] remote = local.clone();\nSystem.out.println(local.equals(remote) + \"/\" + Arrays.equals(local, remote));</code></pre>",
   "vi": "Tác vụ đồng bộ so hai bản sao của cùng dữ liệu. Đoạn mã in ra gì?<pre><code>int[] local = {2, 4};\nint[] remote = local.clone();\nSystem.out.println(local.equals(remote) + \"/\" + Arrays.equals(local, remote));</code></pre>",
   "pa": [
    [
     "<code>false/true</code>",
     "<code>false/true</code>"
    ],
    [
     "<code>true/true</code>",
     "<code>true/true</code>"
    ],
    [
     "<code>false/false</code>",
     "<code>false/false</code>"
    ],
    [
     "<code>true/false</code>",
     "<code>true/false</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>clone()</code> creates a second array with the same numbers. Arrays inherit <code>equals</code> from <code>Object</code>, which only asks \"is it the same object?\", so the first result is <code>false</code>. <code>Arrays.equals</code> compares length and elements and gives <code>true</code>.<br>• <code>true/true</code> expects arrays to behave like <code>ArrayList</code>, which does compare its contents.<br>• <code>false/false</code> would mean the clone holds other values.<br>• <code>true/false</code> has the two methods swapped.<br>For an array of arrays, <code>Arrays.equals</code> is not enough, because it calls <code>equals</code> on the inner arrays. Use <code>Arrays.deepEquals</code>. In JUnit, <code>assertArrayEquals</code> saves you from this trap.",
   "gtVi": "<code>clone()</code> tạo mảng thứ hai với cùng các số. Mảng kế thừa <code>equals</code> của <code>Object</code>, chỉ hỏi \"có phải cùng một đối tượng không?\", nên kết quả đầu là <code>false</code>. <code>Arrays.equals</code> so độ dài và từng phần tử nên cho <code>true</code>.<br>• <code>true/true</code> là mong mảng hành xử như <code>ArrayList</code>, lớp này thì có so nội dung.<br>• <code>false/false</code> nghĩa là bản sao mang giá trị khác.<br>• <code>true/false</code> là đảo hai hàm cho nhau.<br>Với mảng chứa mảng thì <code>Arrays.equals</code> chưa đủ, vì nó gọi <code>equals</code> trên các mảng con. Hãy dùng <code>Arrays.deepEquals</code>. Trong JUnit, <code>assertArrayEquals</code> giúp bạn tránh bẫy này."
  },
  {
   "ch": 3,
   "nguon": "jvc-3-3-linkedhashmap-treemap",
   "en": "Discount tiers start at 4 and at 8 items. A customer has 6 items in the cart; the page shows the current tier and the next one. What does this code print?<pre><code>var tiers = new TreeMap&lt;Integer, String&gt;();\ntiers.put(4, \"5%\");\ntiers.put(8, \"10%\");\nSystem.out.println(tiers.floorKey(6) + \"/\" + tiers.ceilingKey(6));</code></pre>",
   "vi": "Bậc giảm giá bắt đầu từ 4 và từ 8 món. Khách có 6 món trong giỏ; trang hiện bậc đang hưởng và bậc kế tiếp. Đoạn mã in ra gì?<pre><code>var tiers = new TreeMap&lt;Integer, String&gt;();\ntiers.put(4, \"5%\");\ntiers.put(8, \"10%\");\nSystem.out.println(tiers.floorKey(6) + \"/\" + tiers.ceilingKey(6));</code></pre>",
   "pa": [
    [
     "<code>4/8</code>",
     "<code>4/8</code>"
    ],
    [
     "<code>8/4</code>",
     "<code>8/4</code>"
    ],
    [
     "<code>null/null</code>",
     "<code>null/null</code>"
    ],
    [
     "<code>4/4</code>",
     "<code>4/4</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>floorKey</code> returns the greatest key that is less than or equal to the argument, <code>ceilingKey</code> the smallest key greater than or equal to it. Around 6 those are 4 and 8.<br>• <code>8/4</code> swaps the names. Floor is below, ceiling is above.<br>• <code>null/null</code> expects an exact match, as <code>get(6)</code> would need.<br>• <code>4/4</code> applies floor twice.<br>Check the edges: for 3 items <code>floorKey</code> is <code>null</code> because no tier applies yet, and for 8 both methods return 8. If an exact match must not count, use <code>lowerKey</code> and <code>higherKey</code>. A <code>HashMap</code> cannot answer such questions without scanning every key.",
   "gtVi": "<code>floorKey</code> trả khoá lớn nhất không vượt quá tham số, <code>ceilingKey</code> trả khoá nhỏ nhất không dưới tham số. Quanh số 6 thì đó là 4 và 8.<br>• <code>8/4</code> là đảo tên. Floor là sàn ở dưới, ceiling là trần ở trên.<br>• <code>null/null</code> là đòi khớp chính xác như <code>get(6)</code>.<br>• <code>4/4</code> là dùng floor hai lần.<br>Thử ở biên: với 3 món, <code>floorKey</code> là <code>null</code> vì chưa có bậc nào; với 8 món thì cả hai hàm trả 8. Nếu trùng khít không được tính thì dùng <code>lowerKey</code> và <code>higherKey</code>. <code>HashMap</code> không trả lời được những câu này nếu không quét hết khoá."
  },
  {
   "ch": 3,
   "nguon": "jvc-3-2-hashmap-ben-trong",
   "en": "An import stores <code>null</code> when a score is empty in the file. What does this code print?<pre><code>var scores = new HashMap&lt;String, Integer&gt;();\nscores.put(\"an\", null);\nSystem.out.println(scores.getOrDefault(\"an\", 100) + \"/\" + scores.getOrDefault(\"binh\", 100));</code></pre>",
   "vi": "Phần nhập dữ liệu lưu <code>null</code> khi ô điểm trong tệp bị trống. Đoạn mã in ra gì?<pre><code>var scores = new HashMap&lt;String, Integer&gt;();\nscores.put(\"an\", null);\nSystem.out.println(scores.getOrDefault(\"an\", 100) + \"/\" + scores.getOrDefault(\"binh\", 100));</code></pre>",
   "pa": [
    [
     "<code>null/100</code>",
     "<code>null/100</code>"
    ],
    [
     "<code>100/100</code>",
     "<code>100/100</code>"
    ],
    [
     "<code>null/null</code>",
     "<code>null/null</code>"
    ],
    [
     "<code>0/100</code>",
     "<code>0/100</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The default is for a <b>missing key</b>. <code>an</code> is present and its value happens to be <code>null</code>, so <code>null</code> comes back. <code>binh</code> is missing and gets 100.<br>• <code>100/100</code> reads the name as \"or default if there is nothing useful\". Many people assume this, and the <code>null</code> later explodes during unboxing.<br>• <code>null/null</code> would mean the default is never used.<br>• <code>0/100</code> confuses a wrapper with a primitive field. An <code>Integer</code> is never silently 0.<br><code>merge</code> and <code>computeIfAbsent</code> do treat a stored <code>null</code> like a missing key, so methods of the same map disagree on this. Best not to store <code>null</code> at all.",
   "gtVi": "Giá trị mặc định dành cho khoá <b>không có</b>. <code>an</code> có mặt và giá trị của nó là <code>null</code>, nên nhận về <code>null</code>. <code>binh</code> không có nên được 100.<br>• <code>100/100</code> là đọc tên hàm thành \"không có gì dùng được thì lấy mặc định\". Nhiều người nghĩ vậy, để rồi <code>null</code> nổ ra lúc mở hộp.<br>• <code>null/null</code> nghĩa là giá trị mặc định không bao giờ được dùng.<br>• <code>0/100</code> là lẫn lớp bọc với trường nguyên thuỷ. <code>Integer</code> không bao giờ lặng lẽ thành 0.<br><code>merge</code> và <code>computeIfAbsent</code> lại coi <code>null</code> đã lưu như không có khoá, nên các hàm của cùng một map không thống nhất chuyện này. Tốt nhất đừng lưu <code>null</code>."
  },
  {
   "ch": 3,
   "nguon": "jvc-3-1-arraylist-iterator",
   "en": "A helper edits \"the last two rows\" of a table. What does this code print?<pre><code>var rows = new ArrayList&lt;&gt;(List.of(\"a\", \"b\", \"c\"));\nvar tail = rows.subList(1, 3);\ntail.set(0, \"x\");\nSystem.out.println(rows);</code></pre>",
   "vi": "Một hàm phụ sửa \"hai dòng cuối\" của bảng. Đoạn mã in ra gì?<pre><code>var rows = new ArrayList&lt;&gt;(List.of(\"a\", \"b\", \"c\"));\nvar tail = rows.subList(1, 3);\ntail.set(0, \"x\");\nSystem.out.println(rows);</code></pre>",
   "pa": [
    [
     "<code>[a, x, c]</code>",
     "<code>[a, x, c]</code>"
    ],
    [
     "<code>[a, b, c]</code>",
     "<code>[a, b, c]</code>"
    ],
    [
     "<code>[x, b, c]</code>",
     "<code>[x, b, c]</code>"
    ],
    [
     "<code>[a, b, x]</code>",
     "<code>[a, b, x]</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>subList(1, 3)</code> is a window onto the original list, covering indexes 1 and 2. Index 0 of the window is index 1 of <code>rows</code>, and writing through the window changes the original.<br>• <code>[a, b, c]</code> takes <code>subList</code> for a copy. <code>String.substring</code> suggests that, but lists work differently.<br>• <code>[x, b, c]</code> forgets the offset.<br>• <code>[a, b, x]</code> counts from the end.<br>Adding or removing elements in <code>rows</code> directly makes the window unusable: its next use throws <code>ConcurrentModificationException</code>. The view is handy for deleting a range with <code>rows.subList(1, 3).clear()</code>. If you want independence, write <code>new ArrayList&lt;&gt;(rows.subList(1, 3))</code>.",
   "gtVi": "<code>subList(1, 3)</code> là một cửa sổ nhìn vào danh sách gốc, gồm chỉ số 1 và 2. Chỉ số 0 của cửa sổ là chỉ số 1 của <code>rows</code>, và ghi qua cửa sổ là sửa bản gốc.<br>• <code>[a, b, c]</code> là tưởng <code>subList</code> tạo bản chép. <code>String.substring</code> dễ gợi ý như vậy, nhưng danh sách thì khác.<br>• <code>[x, b, c]</code> là quên phần lệch chỉ số.<br>• <code>[a, b, x]</code> là đếm từ cuối.<br>Thêm hoặc xoá thẳng trên <code>rows</code> làm cửa sổ hỏng: lần dùng sau nó ném <code>ConcurrentModificationException</code>. Khung nhìn này tiện khi xoá một đoạn: <code>rows.subList(1, 3).clear()</code>. Cần bản độc lập thì viết <code>new ArrayList&lt;&gt;(rows.subList(1, 3))</code>."
  },
  {
   "ch": 3,
   "nguon": "jvc-3-4-concurrenthashmap",
   "en": "Bookings are lost although <code>byRoom</code> is a <code>ConcurrentHashMap</code>. Several threads run this line for the same room. Which change fixes it?<pre><code>byRoom.computeIfAbsent(room, r -&gt; new ArrayList&lt;&gt;()).add(booking);</code></pre>",
   "vi": "Có lượt đặt phòng bị mất dù <code>byRoom</code> là <code>ConcurrentHashMap</code>. Nhiều luồng cùng chạy dòng này cho một phòng. Thay đổi nào sửa được?<pre><code>byRoom.computeIfAbsent(room, r -&gt; new ArrayList&lt;&gt;()).add(booking);</code></pre>",
   "pa": [
    [
     "Create the value with <code>Collections.synchronizedList(new ArrayList&lt;&gt;())</code>",
     "Tạo giá trị bằng <code>Collections.synchronizedList(new ArrayList&lt;&gt;())</code>"
    ],
    [
     "Replace <code>computeIfAbsent</code> with <code>putIfAbsent</code> followed by a <code>get</code> call",
     "Thay <code>computeIfAbsent</code> bằng <code>putIfAbsent</code> rồi gọi thêm <code>get</code>"
    ],
    [
     "Create the map with a higher <code>concurrencyLevel</code> than the thread count",
     "Tạo map với <code>concurrencyLevel</code> cao hơn số luồng"
    ],
    [
     "Declare the <code>byRoom</code> field <code>volatile</code>, so that all threads see the list",
     "Khai báo trường <code>byRoom</code> là <code>volatile</code> để mọi luồng thấy danh sách"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The map makes sure that each room gets exactly one list. After that line returns the list, <code>add</code> runs outside the map's protection, and two threads writing into one plain <code>ArrayList</code> can overwrite the same slot. The value needs protection of its own.<br>• <code>putIfAbsent</code> plus <code>get</code> also yields one shared list, and then the same unprotected <code>add</code>.<br>• <code>concurrencyLevel</code> is only a sizing hint since Java 8 and concerns the map.<br>• <code>volatile</code> covers the reference to the map, which never changes here.<br>Alternatively, do the whole update inside <code>byRoom.compute(...)</code>, which runs one thread at a time per key. Readers then still need care. Remember that iterating a synchronised list needs an explicit <code>synchronized (list)</code>.",
   "gtVi": "Map bảo đảm mỗi phòng có đúng một danh sách. Sau khi dòng này trả danh sách về, <code>add</code> chạy ngoài vùng bảo vệ của map, và hai luồng cùng ghi vào một <code>ArrayList</code> thường có thể đè lên cùng một ô. Bản thân giá trị cũng cần được bảo vệ.<br>• <code>putIfAbsent</code> rồi <code>get</code> cũng ra một danh sách chung, sau đó vẫn là <code>add</code> không ai bảo vệ.<br>• <code>concurrencyLevel</code> từ Java 8 chỉ còn là gợi ý kích thước, và nó nói về map.<br>• <code>volatile</code> áp cho tham chiếu tới map, thứ không hề đổi ở đây.<br>Cách khác là làm trọn việc cập nhật trong <code>byRoom.compute(...)</code>, mỗi khoá chỉ một luồng chạy một lúc. Khi đó bên đọc vẫn phải cẩn thận. Nhớ rằng duyệt danh sách đồng bộ hoá cần tự viết <code>synchronized (list)</code>."
  },
  {
   "ch": 4,
   "nguon": "jvc-4-1-generics-chuyen-sau",
   "en": "<code>copy</code> adds every element of <code>from</code> to <code>to</code>. The call <code>copy(integers, numbers)</code> with a <code>List&lt;Integer&gt;</code> and a <code>List&lt;Number&gt;</code> must compile, and so must <code>to.add(item)</code> inside. Which type does <code>to</code> need?<pre><code>static &lt;T&gt; void copy(List&lt;T&gt; from, /* ? */ to) {\n    for (T item : from) to.add(item);\n}</code></pre>",
   "vi": "<code>copy</code> thêm mọi phần tử của <code>from</code> vào <code>to</code>. Lời gọi <code>copy(integers, numbers)</code> với <code>List&lt;Integer&gt;</code> và <code>List&lt;Number&gt;</code> phải biên dịch được, và <code>to.add(item)</code> bên trong cũng vậy. <code>to</code> cần kiểu gì?<pre><code>static &lt;T&gt; void copy(List&lt;T&gt; from, /* ? */ to) {\n    for (T item : from) to.add(item);\n}</code></pre>",
   "pa": [
    [
     "<code>List&lt;? super T&gt;</code>",
     "<code>List&lt;? super T&gt;</code>"
    ],
    [
     "<code>List&lt;? extends T&gt;</code>",
     "<code>List&lt;? extends T&gt;</code>"
    ],
    [
     "<code>List&lt;T&gt;</code>",
     "<code>List&lt;T&gt;</code>"
    ],
    [
     "<code>List&lt;?&gt;</code>",
     "<code>List&lt;?&gt;</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>from</code> fixes <code>T</code> as <code>Integer</code>. The target only has to be able to hold integers, and a <code>List&lt;Number&gt;</code> can. <code>? super T</code> says precisely that: a list of <code>T</code> or of any supertype.<br>• <code>? extends T</code> would accept a list of some subtype of <code>Integer</code>, and the compiler could not allow <code>add</code>, because it does not know which subtype.<br>• <code>List&lt;T&gt;</code> demands the same type on both sides. <code>List&lt;Number&gt;</code> is not a <code>List&lt;Integer&gt;</code>, so the call fails.<br>• <code>List&lt;?&gt;</code> accepts the call and rejects <code>add</code>: nothing but <code>null</code> can be added to a list of unknown type.<br><code>Collections.copy(List&lt;? super T&gt; dest, List&lt;? extends T&gt; src)</code> in the JDK uses both wildcards. Quote it when someone asks for PECS.",
   "gtVi": "<code>from</code> chốt <code>T</code> là <code>Integer</code>. Danh sách đích chỉ cần chứa được số nguyên, mà <code>List&lt;Number&gt;</code> thì chứa được. <code>? super T</code> nói đúng điều đó: danh sách của <code>T</code> hoặc của kiểu cha bất kỳ.<br>• <code>? extends T</code> nhận danh sách của một kiểu con nào đó của <code>Integer</code>, và trình biên dịch không cho <code>add</code> vì không biết là kiểu con nào.<br>• <code>List&lt;T&gt;</code> đòi hai bên cùng kiểu. <code>List&lt;Number&gt;</code> không phải <code>List&lt;Integer&gt;</code> nên lời gọi lỗi.<br>• <code>List&lt;?&gt;</code> cho phép gọi nhưng cấm <code>add</code>: danh sách chưa biết kiểu thì chỉ thêm được <code>null</code>.<br><code>Collections.copy(List&lt;? super T&gt; dest, List&lt;? extends T&gt; src)</code> của JDK dùng cả hai ký tự đại diện. Ai hỏi PECS thì lấy nó làm ví dụ."
  },
  {
   "ch": 4,
   "nguon": "jvc-4-2-reflection-methodhandle",
   "en": "A small mapper copies values into objects by field name. What does this code print?<pre><code>class Item { public int stock; }\nvar a = new Item();\nvar b = new Item();\nvar field = Item.class.getField(\"stock\");\nfield.setInt(a, 7);\nSystem.out.println(a.stock + \":\" + b.stock);</code></pre>",
   "vi": "Một bộ ánh xạ nhỏ chép giá trị vào đối tượng theo tên trường. Đoạn mã in ra gì?<pre><code>class Item { public int stock; }\nvar a = new Item();\nvar b = new Item();\nvar field = Item.class.getField(\"stock\");\nfield.setInt(a, 7);\nSystem.out.println(a.stock + \":\" + b.stock);</code></pre>",
   "pa": [
    [
     "<code>7:0</code>",
     "<code>7:0</code>"
    ],
    [
     "<code>7:7</code>",
     "<code>7:7</code>"
    ],
    [
     "<code>0:0</code>",
     "<code>0:0</code>"
    ],
    [
     "<code>0:7</code>",
     "<code>0:7</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "A <code>Field</code> describes \"the field <code>stock</code> of class <code>Item</code>\" and belongs to no particular object. The first argument of <code>setInt</code> says whose field is written, so only <code>a</code> changes.<br>• <code>7:7</code> treats the <code>Field</code> as if it were static. For a static field you would pass <code>null</code>, and all users would see the change.<br>• <code>0:0</code> assumes reflection works on a copy. It writes into the real object.<br>• <code>0:7</code> has the objects reversed.<br>That is why frameworks look up each <code>Field</code> once, cache it and use it for thousands of objects. The lookup is the expensive part.",
   "gtVi": "<code>Field</code> tả \"trường <code>stock</code> của lớp <code>Item</code>\" và không thuộc về đối tượng cụ thể nào. Tham số đầu của <code>setInt</code> nói ghi vào trường của ai, nên chỉ <code>a</code> đổi.<br>• <code>7:7</code> là coi <code>Field</code> như trường static. Với trường static thì truyền <code>null</code> và mọi nơi đều thấy thay đổi.<br>• <code>0:0</code> là nghĩ reflection làm trên bản sao. Nó ghi thẳng vào đối tượng thật.<br>• <code>0:7</code> là đảo hai đối tượng.<br>Vì vậy các framework chỉ tra mỗi <code>Field</code> một lần, giữ lại rồi dùng cho hàng nghìn đối tượng. Phần tra mới là phần tốn."
  },
  {
   "ch": 4,
   "nguon": "jvc-4-3-annotation-proxy",
   "en": "<code>TicketService.reserve</code> declares <code>throws SoldOutException</code>. Since calls go through this proxy, callers receive <code>UndeclaredThrowableException</code> instead. Which <code>catch</code> restores the original behaviour?<pre><code>(proxy, method, args) -&gt; {\n    try {\n        return method.invoke(target, args);\n    } /* catch ? */\n}</code></pre>",
   "vi": "<code>TicketService.reserve</code> khai báo <code>throws SoldOutException</code>. Từ khi lời gọi đi qua proxy này, nơi gọi lại nhận <code>UndeclaredThrowableException</code>. Khối <code>catch</code> nào trả lại hành vi ban đầu?<pre><code>(proxy, method, args) -&gt; {\n    try {\n        return method.invoke(target, args);\n    } /* catch ? */\n}</code></pre>",
   "pa": [
    [
     "<code>catch (InvocationTargetException e) { throw e.getCause(); }</code>",
     "<code>catch (InvocationTargetException e) { throw e.getCause(); }</code>"
    ],
    [
     "<code>catch (InvocationTargetException e) { throw new RuntimeException(e); }</code>",
     "<code>catch (InvocationTargetException e) { throw new RuntimeException(e); }</code>"
    ],
    [
     "<code>catch (IllegalAccessException e) { throw e.getCause(); }</code>",
     "<code>catch (IllegalAccessException e) { throw e.getCause(); }</code>"
    ],
    [
     "<code>catch (UndeclaredThrowableException e) { throw e.getCause(); }</code>",
     "<code>catch (UndeclaredThrowableException e) { throw e.getCause(); }</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>Method.invoke</code> wraps whatever the target throws in an <code>InvocationTargetException</code>. That is a checked exception which <code>reserve</code> does not declare, so the proxy wraps it once more. Unwrapping the cause gives callers their <code>SoldOutException</code> back.<br>• A <code>RuntimeException</code> passes through the proxy without the extra wrapping, but <code>catch (SoldOutException e)</code> in the caller still never matches.<br>• <code>IllegalAccessException</code> means the method could not be called at all. That is not what happened here.<br>• <code>UndeclaredThrowableException</code> is created by the proxy <b>after</b> the handler has finished, so the handler cannot catch it.<br>Spring's proxies unwrap in the same way, which is why your own exception types arrive intact in Spring applications.",
   "gtVi": "<code>Method.invoke</code> bọc thứ mà đối tượng đích ném ra vào <code>InvocationTargetException</code>. Đây là ngoại lệ kiểm tra lúc biên dịch mà <code>reserve</code> không khai báo, nên proxy bọc thêm một lớp nữa. Lấy nguyên nhân ra ném lại thì nơi gọi nhận đúng <code>SoldOutException</code>.<br>• <code>RuntimeException</code> đi qua proxy không bị bọc thêm, nhưng <code>catch (SoldOutException e)</code> ở nơi gọi vẫn không khớp.<br>• <code>IllegalAccessException</code> nghĩa là không gọi được hàm. Chuyện ở đây không phải vậy.<br>• <code>UndeclaredThrowableException</code> do proxy tạo ra <b>sau khi</b> handler đã xong, nên handler không bắt được nó.<br>Proxy của Spring cũng bóc lớp bọc như thế, nhờ vậy ngoại lệ của bạn tới nơi nguyên vẹn trong ứng dụng Spring."
  },
  {
   "ch": 5,
   "nguon": "jvc-5-1-exception-chuyen-sau",
   "en": "A save fails because the disk is full. In which order does this code print?<pre><code>static String save() {\n    try {\n        System.out.print(\"write/\");\n        throw new IOException(\"disk full\");\n    } catch (IOException e) {\n        System.out.print(\"catch/\");\n        return \"failed\";\n    } finally {\n        System.out.print(\"close/\");\n    }\n}\nSystem.out.println(save());</code></pre>",
   "vi": "Một lần lưu hỏng vì đầy đĩa. Đoạn mã in theo thứ tự nào?<pre><code>static String save() {\n    try {\n        System.out.print(\"write/\");\n        throw new IOException(\"disk full\");\n    } catch (IOException e) {\n        System.out.print(\"catch/\");\n        return \"failed\";\n    } finally {\n        System.out.print(\"close/\");\n    }\n}\nSystem.out.println(save());</code></pre>",
   "pa": [
    [
     "<code>write/catch/close/failed</code>",
     "<code>write/catch/close/failed</code>"
    ],
    [
     "<code>write/catch/failed</code>",
     "<code>write/catch/failed</code>"
    ],
    [
     "<code>write/close/catch/failed</code>",
     "<code>write/close/catch/failed</code>"
    ],
    [
     "<code>write/catch/failed/close/</code>",
     "<code>write/catch/failed/close/</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The <code>return</code> in <code>catch</code> fixes the result <code>\"failed\"</code>, but before the method really leaves, <code>finally</code> runs. The caller prints the value only after that.<br>• <code>write/catch/failed</code> assumes <code>return</code> skips <code>finally</code>. Only things like <code>System.exit</code> or a killed process do.<br>• <code>write/close/catch/failed</code> is the order of try-with-resources, where resources are closed <b>before</b> the <code>catch</code> block. A plain <code>finally</code> comes last.<br>• <code>write/catch/failed/close/</code> pictures the caller receiving the value first.<br>Never put a <code>return</code> inside <code>finally</code>: it would replace <code>\"failed\"</code> and swallow exceptions.",
   "gtVi": "Câu <code>return</code> trong <code>catch</code> chốt kết quả <code>\"failed\"</code>, nhưng trước khi hàm thật sự kết thúc thì <code>finally</code> chạy. Sau đó nơi gọi mới in giá trị.<br>• <code>write/catch/failed</code> là nghĩ <code>return</code> bỏ qua <code>finally</code>. Chỉ những thứ như <code>System.exit</code> hoặc tiến trình bị giết mới vậy.<br>• <code>write/close/catch/failed</code> là thứ tự của try-with-resources, nơi tài nguyên được đóng <b>trước</b> khối <code>catch</code>. <code>finally</code> thường thì chạy sau cùng.<br>• <code>write/catch/failed/close/</code> là hình dung nơi gọi nhận giá trị trước.<br>Đừng bao giờ đặt <code>return</code> trong <code>finally</code>: nó sẽ thay chỗ <code>\"failed\"</code> và nuốt luôn ngoại lệ."
  },
  {
   "ch": 5,
   "nguon": "jvc-5-2-io-serialization",
   "en": "An upload handler peeks at the first byte to detect the file type, then hands the stream to a parser. What does this code print?<pre><code>var in = new ByteArrayInputStream(new byte[]{65, 66, 67});\nin.mark(1);\nin.read();\nin.reset();\nSystem.out.println(in.read());</code></pre>",
   "vi": "Phần xử lý tải tệp ngó byte đầu để đoán loại tệp rồi giao luồng cho bộ đọc. Đoạn mã in ra gì?<pre><code>var in = new ByteArrayInputStream(new byte[]{65, 66, 67});\nin.mark(1);\nin.read();\nin.reset();\nSystem.out.println(in.read());</code></pre>",
   "pa": [
    [
     "<code>65</code>",
     "<code>65</code>"
    ],
    [
     "<code>66</code>",
     "<code>66</code>"
    ],
    [
     "<code>67</code>",
     "<code>67</code>"
    ],
    [
     "<code>-1</code>",
     "<code>-1</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>mark</code> remembers the current position, the first <code>read</code> consumes 65, <code>reset</code> goes back to the mark, so the next <code>read</code> returns 65 again. The parser will see the complete file.<br>• <code>66</code> is what you get without <code>reset</code>: the parser loses the first byte and reports a corrupt file. This is a very common upload bug.<br>• <code>67</code> would need two consumed bytes.<br>• <code>-1</code> means end of stream.<br>Not every stream supports this. A <code>FileInputStream</code> returns <code>false</code> from <code>markSupported()</code> and throws on <code>reset()</code>; wrap it in a <code>BufferedInputStream</code>. The argument of <code>mark</code> is how many bytes you may read before the mark can become invalid.",
   "gtVi": "<code>mark</code> nhớ vị trí hiện tại, lần <code>read</code> đầu lấy mất 65, <code>reset</code> quay về chỗ đã nhớ, nên lần <code>read</code> sau lại trả 65. Bộ đọc sẽ thấy tệp đầy đủ.<br>• <code>66</code> là khi không có <code>reset</code>: bộ đọc mất byte đầu và báo tệp hỏng. Lỗi tải tệp này rất hay gặp.<br>• <code>67</code> thì phải mất hai byte.<br>• <code>-1</code> nghĩa là hết luồng.<br>Không phải luồng nào cũng hỗ trợ. <code>FileInputStream</code> trả <code>false</code> ở <code>markSupported()</code> và ném lỗi khi <code>reset()</code>; hãy bọc nó bằng <code>BufferedInputStream</code>. Tham số của <code>mark</code> là số byte được đọc trước khi dấu có thể mất hiệu lực."
  },
  {
   "ch": 5,
   "nguon": "jvc-5-3-nio-selector",
   "en": "A message starts with a 4-byte ID followed by a 4-byte length. The code looks at the length without consuming anything. What does it print?<pre><code>var buffer = ByteBuffer.allocate(8);\nbuffer.putInt(5).putInt(9).flip();\nSystem.out.println(buffer.getInt(4) + \"/\" + buffer.position());</code></pre>",
   "vi": "Một thông điệp bắt đầu bằng ID 4 byte rồi tới độ dài 4 byte. Đoạn mã xem trước độ dài mà chưa tiêu thụ gì. Nó in ra gì?<pre><code>var buffer = ByteBuffer.allocate(8);\nbuffer.putInt(5).putInt(9).flip();\nSystem.out.println(buffer.getInt(4) + \"/\" + buffer.position());</code></pre>",
   "pa": [
    [
     "<code>9/0</code>",
     "<code>9/0</code>"
    ],
    [
     "<code>9/8</code>",
     "<code>9/8</code>"
    ],
    [
     "<code>5/4</code>",
     "<code>5/4</code>"
    ],
    [
     "<code>9/4</code>",
     "<code>9/4</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>getInt(4)</code> is the <b>absolute</b> version: read four bytes starting at index 4, leave <code>position</code> alone. After <code>flip()</code> the position is 0 and stays there.<br>• <code>9/8</code> expects the read to move the position past what it read, as the relative <code>getInt()</code> does.<br>• <code>5/4</code> is the result of a relative <code>getInt()</code>: it reads the ID and advances by four.<br>• <code>9/4</code> mixes up index and position.<br>Absolute reads are ideal for \"is the whole message here yet?\": look at the length, and if fewer bytes have arrived, wait without having to rewind anything.",
   "gtVi": "<code>getInt(4)</code> là bản <b>tuyệt đối</b>: đọc bốn byte từ chỉ số 4 và để yên <code>position</code>. Sau <code>flip()</code> thì position là 0 và vẫn ở đó.<br>• <code>9/8</code> là nghĩ lần đọc đẩy position qua khỏi phần vừa đọc, như <code>getInt()</code> tương đối.<br>• <code>5/4</code> là kết quả của <code>getInt()</code> tương đối: đọc ID rồi tiến bốn byte.<br>• <code>9/4</code> là lẫn chỉ số với position.<br>Đọc tuyệt đối rất hợp để hỏi \"thông điệp đã tới đủ chưa?\": xem độ dài, chưa đủ byte thì chờ tiếp mà không phải tua lại gì."
  },
  {
   "ch": 6,
   "nguon": "jvc-6-1-lambda-ben-trong",
   "en": "A colleague works around the \"effectively final\" rule with an array. What does this code print?<pre><code>int[] limit = {2};\nIntSupplier current = () -&gt; limit[0];\nlimit[0] = 8;\nSystem.out.println(current.getAsInt());</code></pre>",
   "vi": "Một đồng nghiệp lách luật \"thực chất là final\" bằng một mảng. Đoạn mã in ra gì?<pre><code>int[] limit = {2};\nIntSupplier current = () -&gt; limit[0];\nlimit[0] = 8;\nSystem.out.println(current.getAsInt());</code></pre>",
   "pa": [
    [
     "<code>8</code>",
     "<code>8</code>"
    ],
    [
     "<code>2</code>",
     "<code>2</code>"
    ],
    [
     "<code>0</code>",
     "<code>0</code>"
    ],
    [
     "<code>10</code>",
     "<code>10</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The lambda captures the variable <code>limit</code>, whose value is a <b>reference</b> to the array. The reference never changes, so the code compiles. The array element is read only when <code>getAsInt()</code> runs, and by then it is 8.<br>• <code>2</code> treats the capture as a snapshot of the content. That is how a captured <code>int</code> behaves.<br>• <code>0</code> would mean the lambda has an empty array of its own.<br>• <code>10</code> adds the two values, though nothing adds here.<br>So the trick does not turn off the rule; it moves the mutable state to a place the compiler does not check. If the lambda runs on another thread, you now have a data race. <code>AtomicInteger</code> states the intention and is safe.",
   "gtVi": "Lambda bắt biến <code>limit</code>, mà giá trị của biến này là <b>tham chiếu</b> tới mảng. Tham chiếu không đổi nên mã biên dịch được. Phần tử mảng chỉ được đọc khi <code>getAsInt()</code> chạy, lúc đó đã là 8.<br>• <code>2</code> là coi việc bắt biến như chụp lại nội dung. Bắt một biến <code>int</code> thì đúng như vậy.<br>• <code>0</code> nghĩa là lambda có một mảng trống riêng.<br>• <code>10</code> là cộng hai giá trị, mà ở đây không có phép cộng nào.<br>Vậy mẹo này không tắt được luật; nó dời trạng thái thay đổi được sang chỗ trình biên dịch không kiểm. Nếu lambda chạy ở luồng khác thì bạn vừa có một cuộc đua dữ liệu. <code>AtomicInteger</code> nói rõ ý định và an toàn."
  },
  {
   "ch": 6,
   "nguon": "jvc-6-2-stream-ben-trong",
   "en": "A script triples prices, skips the header value and takes the next one. What does this code print?<pre><code>int result = Stream.of(1, 2, 3)\n    .map(n -&gt; n * 3)\n    .skip(1)\n    .findFirst()\n    .orElse(-1);\nSystem.out.println(result);</code></pre>",
   "vi": "Một script nhân ba các giá, bỏ giá trị đầu rồi lấy giá trị kế tiếp. Đoạn mã in ra gì?<pre><code>int result = Stream.of(1, 2, 3)\n    .map(n -&gt; n * 3)\n    .skip(1)\n    .findFirst()\n    .orElse(-1);\nSystem.out.println(result);</code></pre>",
   "pa": [
    [
     "<code>6</code>",
     "<code>6</code>"
    ],
    [
     "<code>3</code>",
     "<code>3</code>"
    ],
    [
     "<code>9</code>",
     "<code>9</code>"
    ],
    [
     "<code>-1</code>",
     "<code>-1</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "After <code>map</code> the stream is 3, 6, 9. <code>skip(1)</code> drops the 3, and the first remaining element is 6.<br>• <code>3</code> ignores <code>skip</code>, or thinks that <code>findFirst</code> looks at the original first element.<br>• <code>9</code> skips two elements, as if <code>skip(1)</code> meant \"skip up to index 1\".<br>• <code>-1</code> is only for an empty stream, for instance with <code>skip(3)</code>.<br>Streams pull one element at a time: here 1 is mapped and dropped, 2 is mapped and returned, and 3 is never touched. Add <code>peek(System.out::println)</code> before <code>map</code> and you will see only two lines.",
   "gtVi": "Sau <code>map</code>, stream là 3, 6, 9. <code>skip(1)</code> bỏ số 3, phần tử đầu còn lại là 6.<br>• <code>3</code> là quên <code>skip</code>, hoặc nghĩ <code>findFirst</code> nhìn vào phần tử đầu ban đầu.<br>• <code>9</code> là bỏ hai phần tử, như thể <code>skip(1)</code> nghĩa là \"bỏ tới chỉ số 1\".<br>• <code>-1</code> chỉ có khi stream rỗng, ví dụ <code>skip(3)</code>.<br>Stream kéo từng phần tử một: số 1 được nhân rồi bỏ, số 2 được nhân rồi trả về, số 3 không ai đụng tới. Thêm <code>peek(System.out::println)</code> trước <code>map</code> bạn sẽ chỉ thấy hai dòng."
  },
  {
   "ch": 6,
   "nguon": "jvc-6-2-stream-ben-trong",
   "en": "An order may be shipped when <b>all</b> its items are in stock. An order without items slipped through. What does this code print?<pre><code>var items = List.&lt;String&gt;of();\nboolean all = items.stream().allMatch(i -&gt; i.startsWith(\"ok\"));\nboolean any = items.stream().anyMatch(i -&gt; i.startsWith(\"ok\"));\nSystem.out.println(all + \"/\" + any);</code></pre>",
   "vi": "Đơn hàng được giao khi <b>mọi</b> món đều còn hàng. Có một đơn không có món nào vẫn lọt qua. Đoạn mã in ra gì?<pre><code>var items = List.&lt;String&gt;of();\nboolean all = items.stream().allMatch(i -&gt; i.startsWith(\"ok\"));\nboolean any = items.stream().anyMatch(i -&gt; i.startsWith(\"ok\"));\nSystem.out.println(all + \"/\" + any);</code></pre>",
   "pa": [
    [
     "<code>true/false</code>",
     "<code>true/false</code>"
    ],
    [
     "<code>false/false</code>",
     "<code>false/false</code>"
    ],
    [
     "<code>true/true</code>",
     "<code>true/true</code>"
    ],
    [
     "<code>false/true</code>",
     "<code>false/true</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>allMatch</code> looks for a counterexample. An empty list has none, so the answer is <code>true</code>. <code>anyMatch</code> looks for one example, finds none and answers <code>false</code>.<br>• <code>false/false</code> is the everyday intuition, \"nothing is there, so nothing is fine\". It is exactly why the empty order was shipped.<br>• <code>true/true</code> would need one matching element for <code>any</code>.<br>• <code>false/true</code> has both reversed.<br>The same convention holds in SQL, in mathematics and for <code>noneMatch</code>, which is also <code>true</code> here. When emptiness matters, say so: <code>!items.isEmpty() &amp;&amp; items.stream().allMatch(...)</code>.",
   "gtVi": "<code>allMatch</code> đi tìm một phản ví dụ. Danh sách rỗng không có phản ví dụ nào nên trả lời là <code>true</code>. <code>anyMatch</code> đi tìm một ví dụ, không thấy nên trả <code>false</code>.<br>• <code>false/false</code> là trực giác hằng ngày, \"chẳng có gì thì chẳng có gì ổn\". Chính vì vậy đơn rỗng mới được giao đi.<br>• <code>true/true</code> thì <code>any</code> phải có một phần tử khớp.<br>• <code>false/true</code> là đảo cả hai.<br>Toán học, SQL và cả <code>noneMatch</code> (ở đây cũng <code>true</code>) đều theo quy ước này. Khi rỗng là chuyện quan trọng thì phải viết ra: <code>!items.isEmpty() &amp;&amp; items.stream().allMatch(...)</code>."
  },
  {
   "ch": 6,
   "nguon": "jvc-6-2-stream-ben-trong",
   "en": "Rates arrive as <code>code:value</code> text, and a code sometimes occurs twice. What happens when this code runs?<pre><code>var rates = Stream.of(\"vn:1\", \"us:2\", \"vn:3\")\n    .map(s -&gt; s.split(\":\"))\n    .collect(Collectors.toMap(p -&gt; p[0], p -&gt; p[1]));\nSystem.out.println(rates);</code></pre>",
   "vi": "Tỉ giá tới dưới dạng chữ <code>mã:giá trị</code>, và đôi khi một mã xuất hiện hai lần. Chạy đoạn mã này thì sao?<pre><code>var rates = Stream.of(\"vn:1\", \"us:2\", \"vn:3\")\n    .map(s -&gt; s.split(\":\"))\n    .collect(Collectors.toMap(p -&gt; p[0], p -&gt; p[1]));\nSystem.out.println(rates);</code></pre>",
   "pa": [
    [
     "It throws <code>IllegalStateException</code> because of the key <code>vn</code>",
     "Nó ném <code>IllegalStateException</code> vì khoá <code>vn</code>"
    ],
    [
     "It prints a map in which <code>vn</code> has the last value, <code>3</code>",
     "Nó in ra map có <code>vn</code> mang giá trị cuối là <code>3</code>"
    ],
    [
     "It prints a map in which <code>vn</code> has the first value, <code>1</code>",
     "Nó in ra map có <code>vn</code> mang giá trị đầu là <code>1</code>"
    ],
    [
     "It prints a map in which <code>vn</code> has a list, <code>[1, 3]</code>",
     "Nó in ra map có <code>vn</code> mang danh sách <code>[1, 3]</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>toMap</code> with two arguments refuses duplicate keys: <code>Duplicate key vn (attempted merging values 1 and 3)</code>. It would rather fail than choose for you.<br>• Last value wins is how <code>Map.put</code> works, so people expect it here as well. You get it by adding a merge function: <code>(a, b) -&gt; b</code>.<br>• First value wins needs <code>(a, b) -&gt; a</code>.<br>• A list per key is the job of <code>Collectors.groupingBy</code>.<br>The error only appears once the data contains a duplicate, so tests with clean samples pass. Whenever you write <code>toMap</code>, ask whether the key is really unique, and if it is not, state the rule in the merge function.",
   "gtVi": "<code>toMap</code> hai tham số từ chối khoá trùng: <code>Duplicate key vn (attempted merging values 1 and 3)</code>. Nó thà lỗi còn hơn chọn thay bạn.<br>• Giá trị sau thắng là cách <code>Map.put</code> làm, nên người ta tưởng ở đây cũng vậy. Muốn thế thì thêm hàm gộp <code>(a, b) -&gt; b</code>.<br>• Giá trị đầu thắng cần <code>(a, b) -&gt; a</code>.<br>• Mỗi khoá một danh sách là việc của <code>Collectors.groupingBy</code>.<br>Lỗi chỉ hiện khi dữ liệu có trùng, nên test bằng mẫu sạch vẫn xanh. Mỗi lần viết <code>toMap</code>, hãy hỏi khoá có thật sự duy nhất không; nếu không thì viết rõ luật trong hàm gộp."
  },
  {
   "ch": 7,
   "nguon": "jvc-7-1-tung-phien-ban",
   "en": "This Java 21 <code>switch</code> compiles. A colleague moves one case and leaves the others where they are. Which move breaks the build?<pre><code>static String label(Object o) {\n    return switch (o) {\n        case Integer i when i &gt; 100 -&gt; \"big\";\n        case Integer i -&gt; \"number\";\n        case String s -&gt; \"text\";\n        default -&gt; \"other\";\n    };\n}</code></pre>",
   "vi": "Câu <code>switch</code> Java 21 này biên dịch được. Đồng nghiệp dời một nhánh và để nguyên các nhánh còn lại. Cách dời nào làm hỏng build?<pre><code>static String label(Object o) {\n    return switch (o) {\n        case Integer i when i &gt; 100 -&gt; \"big\";\n        case Integer i -&gt; \"number\";\n        case String s -&gt; \"text\";\n        default -&gt; \"other\";\n    };\n}</code></pre>",
   "pa": [
    [
     "Move <code>case Integer i</code> to the top, above the guarded case",
     "Dời <code>case Integer i</code> lên đầu, trên nhánh có <code>when</code>"
    ],
    [
     "Move <code>case String s</code> to the top, above both <code>Integer</code> cases",
     "Dời <code>case String s</code> lên đầu, trên cả hai nhánh <code>Integer</code>"
    ],
    [
     "Move <code>case String s</code> between the two <code>Integer</code> cases",
     "Dời <code>case String s</code> vào giữa hai nhánh <code>Integer</code>"
    ],
    [
     "Move <code>case Integer i</code> down, directly above <code>default</code>",
     "Dời <code>case Integer i</code> xuống ngay trên <code>default</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Cases are tried from top to bottom. An unguarded <code>case Integer i</code> accepts every integer, so the guarded case below it could never be reached. The compiler rejects that: \"this case label is dominated by a preceding case label\".<br>• <code>String</code> and <code>Integer</code> have nothing in common, so moving the <code>String</code> case to the top or into the middle changes nothing.<br>• With <code>case Integer i</code> just above <code>default</code>, the guarded case still comes first. The order of the two <code>Integer</code> cases is all that counts.<br>The rule is the same as for <code>catch</code> blocks: specific before general. In an old <code>if</code>/<code>else</code> chain the same mistake compiles quietly and you never see <code>\"big\"</code>; here the compiler finds it for you.",
   "gtVi": "Các nhánh được thử từ trên xuống. <code>case Integer i</code> không điều kiện nhận mọi số nguyên, nên nhánh có <code>when</code> nằm dưới nó không bao giờ tới lượt. Trình biên dịch từ chối: \"this case label is dominated by a preceding case label\".<br>• <code>String</code> và <code>Integer</code> không dính gì nhau, nên dời nhánh <code>String</code> lên đầu hay vào giữa đều không đổi gì.<br>• <code>case Integer i</code> nằm ngay trên <code>default</code> thì nhánh có <code>when</code> vẫn đứng trước. Chỉ thứ tự giữa hai nhánh <code>Integer</code> là đáng kể.<br>Luật này giống các khối <code>catch</code>: cụ thể trước, tổng quát sau. Với chuỗi <code>if</code>/<code>else</code> kiểu cũ, lỗi y hệt vẫn biên dịch êm và bạn không bao giờ thấy <code>\"big\"</code>; ở đây trình biên dịch tìm ra giúp bạn."
  },
  {
   "ch": 7,
   "nguon": "jvc-7-2-jpms-module",
   "en": "Module <code>orders</code> keeps its entities in the package <code>orders.data</code>. The module <code>mapper</code> must set their private fields by reflection at run time. No other module may touch the package, and nobody should compile against it. Which directive goes into <code>orders</code>?",
   "vi": "Module <code>orders</code> để các entity trong package <code>orders.data</code>. Module <code>mapper</code> cần gán trường private của chúng bằng reflection lúc chạy. Không module nào khác được động vào package này, và không ai được biên dịch dựa vào nó. Chỉ thị nào đặt trong <code>orders</code>?",
   "pa": [
    [
     "<code>opens orders.data to mapper;</code>",
     "<code>opens orders.data to mapper;</code>"
    ],
    [
     "<code>exports orders.data to mapper;</code>",
     "<code>exports orders.data to mapper;</code>"
    ],
    [
     "<code>opens orders.data;</code>",
     "<code>opens orders.data;</code>"
    ],
    [
     "<code>requires transitive mapper;</code>",
     "<code>requires transitive mapper;</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>opens</code> grants deep reflection, including private members, at run time only. Adding <code>to mapper</code> limits the grant to that one module.<br>• <code>exports ... to mapper</code> lets <code>mapper</code> compile against the public types, which is unwanted, and <code>setAccessible(true)</code> on a private field would still fail.<br>• A plain <code>opens</code> works for the mapper and for everybody else as well.<br>• <code>requires transitive</code> says which modules <code>orders</code> itself reads and passes on to its clients. It gives no access to its own packages.<br>This is the everyday JPMS case for Hibernate or Jackson. The error you see without it is <code>InaccessibleObjectException: ... module orders does not \"opens orders.data\" to module mapper</code>, and the message already contains the missing line.",
   "gtVi": "<code>opens</code> cho phép reflection sâu, kể cả thành viên private, và chỉ lúc chạy. Thêm <code>to mapper</code> thì quyền này chỉ dành cho đúng module đó.<br>• <code>exports ... to mapper</code> cho <code>mapper</code> biên dịch dựa vào các kiểu public, điều không mong muốn, mà <code>setAccessible(true)</code> trên trường private vẫn lỗi.<br>• <code>opens</code> trơn thì chạy được với mapper và với tất cả những ai khác.<br>• <code>requires transitive</code> nói <code>orders</code> đọc module nào và chuyển tiếp cho bên dùng nó. Nó không mở package của chính mình.<br>Đây là tình huống JPMS thường gặp với Hibernate hay Jackson. Thiếu nó, bạn thấy lỗi <code>InaccessibleObjectException: ... module orders does not \"opens orders.data\" to module mapper</code>, và thông báo đã chứa sẵn dòng còn thiếu."
  },
  {
   "ch": 7,
   "nguon": "jvc-7-3-nang-cap-java",
   "en": "During a migration, <code>collect(Collectors.toList())</code> becomes <code>toList()</code> everywhere. Later code uses the resulting list <code>open</code>. Which existing line now fails at run time?",
   "vi": "Khi nâng cấp, mọi <code>collect(Collectors.toList())</code> được đổi thành <code>toList()</code>. Đoạn mã phía sau dùng danh sách <code>open</code> nhận được. Dòng nào có sẵn từ trước nay lỗi lúc chạy?",
   "pa": [
    [
     "<code>open.sort(byDueDate);</code>",
     "<code>open.sort(byDueDate);</code>"
    ],
    [
     "<code>open.contains(order);</code>",
     "<code>open.contains(order);</code>"
    ],
    [
     "<code>open.stream().sorted(byDueDate).toList();</code>",
     "<code>open.stream().sorted(byDueDate).toList();</code>"
    ],
    [
     "<code>new ArrayList&lt;&gt;(open).add(order);</code>",
     "<code>new ArrayList&lt;&gt;(open).add(order);</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>Stream.toList()</code> returns an unmodifiable list, and <code>sort</code> rearranges the list in place, so it throws <code>UnsupportedOperationException</code>. <code>Collectors.toList()</code> happened to return an <code>ArrayList</code>, although its documentation never promised one.<br>• <code>contains</code> only reads.<br>• Sorting a new stream leaves <code>open</code> alone and produces another list.<br>• <code>new ArrayList&lt;&gt;(open)</code> is a mutable copy, so adding to it is fine.<br>The compiler cannot help: both versions have the type <code>List&lt;Order&gt;</code>. Before a mechanical replacement, search for <code>add</code>, <code>remove</code>, <code>set</code> and <code>sort</code> on the results, or keep <code>Collectors.toCollection(ArrayList::new)</code> where the list is changed.",
   "gtVi": "<code>Stream.toList()</code> trả về danh sách không sửa được, mà <code>sort</code> sắp lại ngay trên danh sách đó, nên ném <code>UnsupportedOperationException</code>. <code>Collectors.toList()</code> tình cờ trả về <code>ArrayList</code>, dù tài liệu chưa bao giờ hứa.<br>• <code>contains</code> chỉ đọc.<br>• Sắp trên một stream mới thì để yên <code>open</code> và tạo ra danh sách khác.<br>• <code>new ArrayList&lt;&gt;(open)</code> là bản chép sửa được, thêm vào đó không sao.<br>Trình biên dịch không giúp được vì cả hai cách đều có kiểu <code>List&lt;Order&gt;</code>. Trước khi thay hàng loạt, hãy tìm các chỗ gọi <code>add</code>, <code>remove</code>, <code>set</code>, <code>sort</code> trên kết quả, hoặc giữ <code>Collectors.toCollection(ArrayList::new)</code> ở nơi danh sách bị sửa."
  },
  {
   "ch": 8,
   "nguon": "jvc-8-1-thread-vong-doi",
   "en": "A monitoring page shows thread states. What does this code print?<pre><code>var t = new Thread(() -&gt; {});\nvar before = t.getState();\nt.start();\nt.join();\nSystem.out.println(before + \"/\" + t.getState());</code></pre>",
   "vi": "Một trang giám sát hiện trạng thái luồng. Đoạn mã in ra gì?<pre><code>var t = new Thread(() -&gt; {});\nvar before = t.getState();\nt.start();\nt.join();\nSystem.out.println(before + \"/\" + t.getState());</code></pre>",
   "pa": [
    [
     "<code>NEW/TERMINATED</code>",
     "<code>NEW/TERMINATED</code>"
    ],
    [
     "<code>RUNNABLE/TERMINATED</code>",
     "<code>RUNNABLE/TERMINATED</code>"
    ],
    [
     "<code>NEW/WAITING</code>",
     "<code>NEW/WAITING</code>"
    ],
    [
     "<code>NEW/RUNNABLE</code>",
     "<code>NEW/RUNNABLE</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "A <code>Thread</code> object exists before any operating-system thread does: until <code>start()</code> it is <code>NEW</code>. <code>join()</code> returns only when the thread has ended, so the second state is certain to be <code>TERMINATED</code>.<br>• <code>RUNNABLE</code> first would mean that the constructor starts the thread.<br>• <code>WAITING</code> describes the <b>caller</b> during <code>join()</code>: <code>main</code> waits, <code>t</code> does not.<br>• <code>RUNNABLE</code> last could be seen without <code>join()</code>, because then you would be racing with the thread.<br>A terminated thread cannot be started again; <code>start()</code> throws <code>IllegalThreadStateException</code>. To run the work twice, create a new thread or use an executor.",
   "gtVi": "Đối tượng <code>Thread</code> có trước khi có luồng thật của hệ điều hành: chưa <code>start()</code> thì nó là <code>NEW</code>. <code>join()</code> chỉ trả về khi luồng đã kết thúc, nên trạng thái thứ hai chắc chắn là <code>TERMINATED</code>.<br>• <code>RUNNABLE</code> ở vế đầu nghĩa là hàm tạo đã khởi chạy luồng.<br>• <code>WAITING</code> tả bên <b>gọi</b> trong lúc <code>join()</code>: <code>main</code> chờ chứ <code>t</code> không chờ.<br>• <code>RUNNABLE</code> ở vế sau có thể gặp khi bỏ <code>join()</code>, vì lúc đó bạn đang chạy đua với luồng.<br>Luồng đã kết thúc thì không khởi chạy lại được; <code>start()</code> ném <code>IllegalThreadStateException</code>. Muốn chạy việc đó lần nữa thì tạo luồng mới hoặc dùng executor."
  },
  {
   "ch": 8,
   "nguon": "jvc-8-4-lock-aqs",
   "en": "A locked method calls another method that takes the same lock. What does this code print?<pre><code>var lock = new java.util.concurrent.locks.ReentrantLock();\nlock.lock();\nlock.lock();\nlock.unlock();\nSystem.out.println(lock.isHeldByCurrentThread() + \"/\" + lock.getHoldCount());\nlock.unlock();</code></pre>",
   "vi": "Một hàm đang giữ khoá gọi hàm khác cũng lấy đúng khoá đó. Đoạn mã in ra gì?<pre><code>var lock = new java.util.concurrent.locks.ReentrantLock();\nlock.lock();\nlock.lock();\nlock.unlock();\nSystem.out.println(lock.isHeldByCurrentThread() + \"/\" + lock.getHoldCount());\nlock.unlock();</code></pre>",
   "pa": [
    [
     "<code>true/1</code>",
     "<code>true/1</code>"
    ],
    [
     "<code>false/0</code>",
     "<code>false/0</code>"
    ],
    [
     "<code>true/2</code>",
     "<code>true/2</code>"
    ],
    [
     "<code>false/1</code>",
     "<code>false/1</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "A reentrant lock counts how often its owner has taken it. Two <code>lock()</code> calls make the count 2, one <code>unlock()</code> brings it to 1, and the thread still owns the lock.<br>• <code>false/0</code> assumes that one <code>unlock()</code> releases everything. The inner method would then hand the lock to other threads while the outer one is still working.<br>• <code>true/2</code> ignores the <code>unlock()</code>.<br>• <code>false/1</code> contradicts itself: a count above zero means it is held.<br>If the lock were not reentrant, the second <code>lock()</code> would wait forever for its own thread; <code>StampedLock</code> behaves like that. Balance every <code>lock()</code> with an <code>unlock()</code> in <code>finally</code>, or the count never gets back to 0.",
   "gtVi": "Khoá tái nhập đếm số lần chủ của nó đã lấy. Hai lần <code>lock()</code> đưa số đếm lên 2, một lần <code>unlock()</code> hạ còn 1, và luồng vẫn giữ khoá.<br>• <code>false/0</code> là nghĩ một lần <code>unlock()</code> nhả hết. Nếu vậy hàm bên trong đã trao khoá cho luồng khác trong khi hàm bên ngoài còn đang làm.<br>• <code>true/2</code> là bỏ qua lần <code>unlock()</code>.<br>• <code>false/1</code> tự mâu thuẫn: số đếm lớn hơn 0 nghĩa là đang giữ.<br>Nếu khoá không tái nhập, lần <code>lock()</code> thứ hai sẽ chờ mãi chính luồng của mình; <code>StampedLock</code> hành xử như vậy. Mỗi <code>lock()</code> phải có một <code>unlock()</code> trong <code>finally</code>, không thì số đếm không bao giờ về 0."
  },
  {
   "ch": 8,
   "nguon": "jvc-8-5-atomic-cas",
   "en": "A generator reserves blocks of three IDs. What does this code print?<pre><code>var nextId = new AtomicInteger(4);\nint first = nextId.getAndAdd(3);\nSystem.out.println(first + \"/\" + nextId.get());</code></pre>",
   "vi": "Bộ sinh mã giữ trước từng khối ba ID. Đoạn mã in ra gì?<pre><code>var nextId = new AtomicInteger(4);\nint first = nextId.getAndAdd(3);\nSystem.out.println(first + \"/\" + nextId.get());</code></pre>",
   "pa": [
    [
     "<code>4/7</code>",
     "<code>4/7</code>"
    ],
    [
     "<code>7/7</code>",
     "<code>7/7</code>"
    ],
    [
     "<code>4/4</code>",
     "<code>4/4</code>"
    ],
    [
     "<code>3/7</code>",
     "<code>3/7</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The name tells the order: <b>get</b>, then add. The caller receives the old value 4 and owns the IDs 4, 5 and 6; the counter moves on to 7 for the next caller.<br>• <code>7/7</code> is <code>addAndGet(3)</code>. With that call the block would start at 7, and the IDs 4 to 6 would be wasted.<br>• <code>4/4</code> expects a new object, as with immutable types. An <code>AtomicInteger</code> changes itself.<br>• <code>3/7</code> returns the amount added.<br>Between <code>getAndAdd</code> and <code>get</code> another thread may add as well, so in real code use only the returned value. Asking the counter again is a new question with a possibly different answer.",
   "gtVi": "Tên hàm nói luôn thứ tự: <b>get</b> trước, add sau. Nơi gọi nhận giá trị cũ là 4 và sở hữu các ID 4, 5, 6; bộ đếm nhảy lên 7 cho người sau.<br>• <code>7/7</code> là <code>addAndGet(3)</code>. Dùng hàm đó thì khối bắt đầu từ 7, còn ID 4 tới 6 bị bỏ phí.<br>• <code>4/4</code> là nghĩ nó trả về đối tượng mới như kiểu bất biến. <code>AtomicInteger</code> tự thay đổi chính nó.<br>• <code>3/7</code> là trả về lượng cộng thêm.<br>Giữa <code>getAndAdd</code> và <code>get</code>, luồng khác có thể cộng xen vào, nên mã thật chỉ dùng giá trị được trả về. Hỏi lại bộ đếm là một câu hỏi mới, câu trả lời có thể đã khác."
  },
  {
   "ch": 9,
   "nguon": "jvc-9-3-completablefuture",
   "en": "A price service is down, so its future has failed. What does this code print?<pre><code>int result = CompletableFuture\n    .&lt;Integer&gt;failedFuture(new IllegalStateException(\"down\"))\n    .thenApply(price -&gt; price + 2)\n    .exceptionally(e -&gt; -1)\n    .thenApply(price -&gt; price * 10)\n    .join();\nSystem.out.println(result);</code></pre>",
   "vi": "Dịch vụ giá đang sập nên future của nó đã thất bại. Đoạn mã in ra gì?<pre><code>int result = CompletableFuture\n    .&lt;Integer&gt;failedFuture(new IllegalStateException(\"down\"))\n    .thenApply(price -&gt; price + 2)\n    .exceptionally(e -&gt; -1)\n    .thenApply(price -&gt; price * 10)\n    .join();\nSystem.out.println(result);</code></pre>",
   "pa": [
    [
     "<code>-10</code>",
     "<code>-10</code>"
    ],
    [
     "<code>-1</code>",
     "<code>-1</code>"
    ],
    [
     "<code>10</code>",
     "<code>10</code>"
    ],
    [
     "<code>20</code>",
     "<code>20</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "A failed future skips <code>thenApply</code> stages until something handles the failure. <code>exceptionally</code> turns it into the normal value −1, and from there the chain continues as usual: −1 × 10 = −10.<br>• <code>-1</code> assumes that the chain ends at <code>exceptionally</code>, like a <code>catch</code> at the end of a method. It is only one more stage.<br>• <code>10</code> runs the first <code>thenApply</code> on the fallback: (−1 + 2) × 10. Handlers never send the value back up.<br>• <code>20</code> treats the failed price as 0.<br>Hence the position of the handler is a design decision. Here an artificial price of −10 travels on through the system. Put <code>exceptionally</code> last, or let the failure reach the caller.",
   "gtVi": "Future thất bại bỏ qua các tầng <code>thenApply</code> cho tới khi có tầng xử lý lỗi. <code>exceptionally</code> biến nó thành giá trị thường −1, và từ đó chuỗi chạy tiếp như bình thường: −1 × 10 = −10.<br>• <code>-1</code> là nghĩ chuỗi dừng ở <code>exceptionally</code>, giống <code>catch</code> ở cuối hàm. Nó chỉ là một tầng nữa thôi.<br>• <code>10</code> là chạy <code>thenApply</code> đầu trên giá trị thay thế: (−1 + 2) × 10. Tầng xử lý lỗi không bao giờ gửi giá trị ngược lên.<br>• <code>20</code> là coi giá thất bại như số 0.<br>Vì vậy đặt tầng xử lý lỗi ở đâu là một quyết định thiết kế. Ở đây một mức giá giả −10 cứ thế đi tiếp vào hệ thống. Hãy đặt <code>exceptionally</code> cuối cùng, hoặc để lỗi tới tay nơi gọi."
  },
  {
   "ch": 9,
   "nguon": "jvc-9-4-dong-bo-hoa",
   "en": "A printer accepts one waiting job at a time. What does this code print?<pre><code>var queue = new ArrayBlockingQueue&lt;Integer&gt;(1);\nqueue.add(4);\nSystem.out.println(queue.offer(9) + \"/\" + queue.peek());</code></pre>",
   "vi": "Máy in chỉ nhận một việc chờ mỗi lúc. Đoạn mã in ra gì?<pre><code>var queue = new ArrayBlockingQueue&lt;Integer&gt;(1);\nqueue.add(4);\nSystem.out.println(queue.offer(9) + \"/\" + queue.peek());</code></pre>",
   "pa": [
    [
     "<code>false/4</code>",
     "<code>false/4</code>"
    ],
    [
     "<code>true/9</code>",
     "<code>true/9</code>"
    ],
    [
     "<code>false/9</code>",
     "<code>false/9</code>"
    ],
    [
     "<code>true/4</code>",
     "<code>true/4</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The queue has room for one element and already holds 4. <code>offer</code> does not wait: it returns <code>false</code> and leaves the queue as it was, so <code>peek</code> still shows 4.<br>• <code>true/9</code> imagines that the new job replaces the old one. You would have to <code>poll</code> first.<br>• <code>false/9</code> accepts the refusal but not its consequence.<br>• <code>true/4</code> would need capacity 2.<br>There are four ways to insert, and the choice is about what happens when the queue is full: <code>add</code> throws, <code>offer</code> returns <code>false</code>, <code>put</code> waits, <code>offer(x, time, unit)</code> waits for a while. Ignoring the <code>false</code> loses work silently, one of the harder bugs to find.",
   "gtVi": "Hàng đợi chứa được một phần tử và đang giữ số 4. <code>offer</code> không chờ: nó trả <code>false</code> và để nguyên hàng đợi, nên <code>peek</code> vẫn thấy 4.<br>• <code>true/9</code> là tưởng việc mới thay việc cũ. Muốn vậy phải <code>poll</code> trước.<br>• <code>false/9</code> là chấp nhận lời từ chối mà không chấp nhận hệ quả.<br>• <code>true/4</code> thì sức chứa phải là 2.<br>Có bốn cách thêm, khác nhau ở chỗ hàng đợi đầy thì sao: <code>add</code> ném lỗi, <code>offer</code> trả <code>false</code>, <code>put</code> chờ, <code>offer(x, thời gian, đơn vị)</code> chờ một lúc. Bỏ qua giá trị <code>false</code> là mất việc trong im lặng, loại lỗi rất khó tìm."
  },
  {
   "ch": 9,
   "nguon": "jvc-9-1-threadpoolexecutor",
   "en": "A single selector thread reads from all connections and submits each request to a bounded pool with <code>CallerRunsPolicy</code>. Under heavy load <b>all</b> clients freeze for seconds at a time. Why?",
   "vi": "Một luồng selector duy nhất đọc từ mọi kết nối và nộp từng request vào pool có giới hạn, dùng <code>CallerRunsPolicy</code>. Khi tải nặng, <b>mọi</b> client đứng hình mỗi lần vài giây. Vì sao?",
   "pa": [
    [
     "When the pool is full, the selector thread runs the slow request itself",
     "Khi pool đầy, chính luồng selector phải chạy request chậm đó"
    ],
    [
     "When the pool is full, the policy silently discards the newest request",
     "Khi pool đầy, chính sách này lặng lẽ bỏ request mới nhất"
    ],
    [
     "When the pool is full, the policy starts threads beyond the maximum",
     "Khi pool đầy, chính sách này mở thêm luồng vượt mức tối đa"
    ],
    [
     "When the pool is full, the policy removes the oldest waiting request",
     "Khi pool đầy, chính sách này gỡ request chờ lâu nhất"
    ]
   ],
   "so_dung": 1,
   "gtEn": "\"Caller runs\" means that the thread calling <code>execute</code> does the work. Here the caller is the one thread that serves every connection, so while it processes a request nobody's bytes are read.<br>• Dropping the newest silently is <code>DiscardPolicy</code>. Single clients would wait in vain, but the others would go on.<br>• No built-in policy exceeds the maximum size.<br>• Removing the oldest is <code>DiscardOldestPolicy</code>.<br>The policy is a good brake when the caller is an ordinary producer that may slow down. On an event loop, reject the request and answer \"server busy\", or stop reading from sockets while the pool is full.",
   "gtVi": "\"Caller runs\" nghĩa là luồng gọi <code>execute</code> tự làm việc đó. Ở đây bên gọi là luồng duy nhất phục vụ mọi kết nối, nên trong lúc nó xử lý một request thì không ai được đọc byte nào.<br>• Lặng lẽ bỏ cái mới nhất là <code>DiscardPolicy</code>. Khi đó vài client chờ mãi, còn các client khác vẫn chạy.<br>• Không chính sách có sẵn nào vượt mức tối đa.<br>• Gỡ cái cũ nhất là <code>DiscardOldestPolicy</code>.<br>Chính sách này là cái phanh tốt khi bên gọi là một luồng sản xuất bình thường, chậm lại cũng được. Trên event loop thì hãy từ chối và trả lời \"máy chủ bận\", hoặc ngừng đọc socket khi pool đang đầy."
  },
  {
   "ch": 10,
   "nguon": "jvc-10-2-virtual-thread-ben-trong",
   "en": "<code>main</code> starts a virtual thread that writes a report, prints \"bye\" and returns. The report file is often missing or incomplete. What guarantees a complete file?<pre><code>Thread.startVirtualThread(() -&gt; writeReport(path));\nSystem.out.println(\"bye\");</code></pre>",
   "vi": "<code>main</code> khởi chạy một virtual thread để ghi báo cáo, in \"bye\" rồi kết thúc. Tệp báo cáo hay bị thiếu hoặc dở dang. Cách nào bảo đảm tệp trọn vẹn?<pre><code>Thread.startVirtualThread(() -&gt; writeReport(path));\nSystem.out.println(\"bye\");</code></pre>",
   "pa": [
    [
     "Keep the returned <code>Thread</code> and call <code>join()</code> before <code>main</code> ends",
     "Giữ <code>Thread</code> được trả về và gọi <code>join()</code> trước khi <code>main</code> kết thúc"
    ],
    [
     "Call <code>setDaemon(false)</code> on the thread, so that the JVM waits for it",
     "Gọi <code>setDaemon(false)</code> trên luồng để JVM chờ nó"
    ],
    [
     "Give the thread the highest priority, so that it finishes first",
     "Cho luồng mức ưu tiên cao nhất để nó xong trước"
    ],
    [
     "Call <code>System.out.flush()</code> last, so that pending writes are finished",
     "Gọi <code>System.out.flush()</code> cuối cùng để hoàn tất phần ghi còn dở"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Virtual threads are always daemon threads, and the JVM exits as soon as no non-daemon thread is left. When <code>main</code> returns, the writer is cut off wherever it happens to be. <code>join()</code> keeps <code>main</code> alive until the writer is done.<br>• <code>setDaemon(false)</code> throws <code>IllegalArgumentException</code> on a virtual thread. With a platform thread it would have been a valid idea, which makes this trap common after a migration.<br>• Priority is ignored for virtual threads and would never be a guarantee anyway.<br>• <code>flush</code> concerns the console stream only.<br>An executor in try-with-resources, <code>Executors.newVirtualThreadPerTaskExecutor()</code>, waits for its tasks in <code>close()</code>, so nobody can forget the <code>join</code>.",
   "gtVi": "Virtual thread luôn là daemon, và JVM thoát ngay khi không còn luồng nào không phải daemon. <code>main</code> kết thúc thì luồng ghi bị cắt ở bất cứ đâu. <code>join()</code> giữ <code>main</code> sống tới khi luồng ghi xong.<br>• <code>setDaemon(false)</code> ném <code>IllegalArgumentException</code> trên virtual thread. Với platform thread thì đây là ý hợp lý, nên sau khi chuyển đổi rất hay dính.<br>• Virtual thread bỏ qua mức ưu tiên, mà ưu tiên thì vốn cũng chẳng bảo đảm gì.<br>• <code>flush</code> chỉ liên quan tới luồng console.<br>Executor đặt trong try-with-resources, <code>Executors.newVirtualThreadPerTaskExecutor()</code>, sẽ chờ các tác vụ trong <code>close()</code>, nên không ai quên <code>join</code> được."
  },
  {
   "ch": 10,
   "nguon": "jvc-10-1-deadlock-livelock",
   "en": "After one failed <code>tryLock</code>, other threads that need <code>a</code> wait forever. What is the correct repair?<pre><code>a.lock();\nif (!b.tryLock(1, SECONDS)) return false;\ntransfer();\nb.unlock();\na.unlock();\nreturn true;</code></pre>",
   "vi": "Sau một lần <code>tryLock</code> thất bại, các luồng khác cần <code>a</code> phải chờ mãi mãi. Sửa thế nào cho đúng?<pre><code>a.lock();\nif (!b.tryLock(1, SECONDS)) return false;\ntransfer();\nb.unlock();\na.unlock();\nreturn true;</code></pre>",
   "pa": [
    [
     "Put everything after <code>a.lock()</code> in a <code>try</code> with <code>a.unlock()</code> in <code>finally</code>",
     "Đặt mọi thứ sau <code>a.lock()</code> vào <code>try</code>, còn <code>a.unlock()</code> vào <code>finally</code>"
    ],
    [
     "Call both <code>b.unlock()</code> and <code>a.unlock()</code> right before <code>return false</code>",
     "Gọi cả <code>b.unlock()</code> lẫn <code>a.unlock()</code> ngay trước <code>return false</code>"
    ],
    [
     "Raise the timeout of <code>b.tryLock</code> from one second to thirty seconds",
     "Nâng thời hạn của <code>b.tryLock</code> từ một giây lên ba mươi giây"
    ],
    [
     "Create both locks as fair locks, so that waiting threads get a turn",
     "Tạo cả hai khoá ở chế độ công bằng để luồng chờ được tới lượt"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The early <code>return</code> leaves the method while still holding <code>a</code>. <code>finally</code> covers that exit, and also an exception from <code>tryLock</code> or <code>transfer()</code>.<br>• Unlocking <code>b</code> when <code>tryLock</code> returned <code>false</code> throws <code>IllegalMonitorStateException</code>, because this thread does not own it. The following <code>a.unlock()</code> is then never reached.<br>• A longer timeout makes the failing path rarer, and the leak stays in it.<br>• Fairness orders the waiting threads. <code>a</code> is never released, so nobody's turn comes.<br><code>b</code> needs its own <code>try</code>/<code>finally</code>, started only after it was acquired. Rule: the line after a successful acquisition is <code>try {</code>.",
   "gtVi": "Câu <code>return</code> sớm rời hàm khi vẫn đang giữ <code>a</code>. <code>finally</code> lo được lối ra đó, và cả trường hợp <code>tryLock</code> hay <code>transfer()</code> ném ngoại lệ.<br>• Nhả <code>b</code> khi <code>tryLock</code> trả <code>false</code> sẽ ném <code>IllegalMonitorStateException</code>, vì luồng này không giữ nó. Dòng <code>a.unlock()</code> phía sau vì thế không bao giờ chạy tới.<br>• Thời hạn dài hơn làm nhánh thất bại hiếm hơn, còn chỗ quên nhả vẫn nằm đó.<br>• Tính công bằng xếp thứ tự các luồng chờ. <code>a</code> không được nhả thì chẳng ai tới lượt.<br><code>b</code> cần <code>try</code>/<code>finally</code> riêng, chỉ bắt đầu sau khi đã lấy được nó. Nguyên tắc: dòng ngay sau khi lấy khoá thành công là <code>try {</code>."
  },
  {
   "ch": 10,
   "nguon": "jvc-10-3-kiem-thu-dong-thoi",
   "en": "This test is green although <code>reserve</code> throws inside the pool. Which change makes the test fail when a task fails?<pre><code>for (int i = 0; i &lt; 10; i++) pool.submit(() -&gt; service.reserve(\"A1\"));\npool.shutdown();\nassertTrue(pool.awaitTermination(5, SECONDS));</code></pre>",
   "vi": "Test này xanh dù <code>reserve</code> ném lỗi bên trong pool. Thay đổi nào khiến test đỏ khi tác vụ hỏng?<pre><code>for (int i = 0; i &lt; 10; i++) pool.submit(() -&gt; service.reserve(\"A1\"));\npool.shutdown();\nassertTrue(pool.awaitTermination(5, SECONDS));</code></pre>",
   "pa": [
    [
     "Keep the <code>Future</code> objects and call <code>get()</code> on each of them",
     "Giữ các đối tượng <code>Future</code> rồi gọi <code>get()</code> trên từng cái"
    ],
    [
     "Use <code>execute</code> instead of <code>submit</code>, so that exceptions are thrown",
     "Dùng <code>execute</code> thay cho <code>submit</code> để ngoại lệ được ném ra"
    ],
    [
     "Assert <code>pool.isTerminated()</code> in addition to <code>awaitTermination</code>",
     "Khẳng định thêm <code>pool.isTerminated()</code> bên cạnh <code>awaitTermination</code>"
    ],
    [
     "Wrap the loop in <code>assertDoesNotThrow</code>, around all the submissions",
     "Bọc vòng lặp trong <code>assertDoesNotThrow</code>, quanh mọi lần nộp"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>submit</code> stores an exception inside the returned <code>Future</code>. Nobody looks at it here, so it disappears. <code>get()</code> rethrows it in the test thread as an <code>ExecutionException</code>, and the test turns red.<br>• With <code>execute</code> the exception goes to the worker's uncaught-exception handler and prints a stack trace. The test framework watches the test thread only, so the result is still green, with an ugly log.<br>• <code>isTerminated()</code> says that all tasks ended, not how they ended.<br>• <code>assertDoesNotThrow</code> sees the submissions, and those succeed.<br>Break the code on purpose once: a concurrency test that cannot turn red is only decoration.",
   "gtVi": "<code>submit</code> cất ngoại lệ vào <code>Future</code> được trả về. Ở đây không ai nhìn tới nên nó biến mất. <code>get()</code> ném lại nó trong luồng của test dưới dạng <code>ExecutionException</code>, và test đỏ.<br>• Với <code>execute</code>, ngoại lệ đi tới bộ xử lý lỗi không bắt của luồng worker và in stack trace. Khung test chỉ theo dõi luồng chạy test, nên kết quả vẫn xanh, kèm một đống log.<br>• <code>isTerminated()</code> cho biết mọi tác vụ đã kết thúc, không cho biết kết thúc ra sao.<br>• <code>assertDoesNotThrow</code> chỉ thấy các lần nộp, mà nộp thì thành công.<br>Hãy cố tình làm hỏng mã một lần: test đồng thời mà không đỏ được thì chỉ để trang trí."
  },
  {
   "ch": 11,
   "nguon": "jvc-11-1-pattern-khoi-tao",
   "en": "A builder is reused after <code>build()</code>. What does this code print?<pre><code>record Report(List&lt;String&gt; rows) {}\nclass Builder {\n    final List&lt;String&gt; rows = new ArrayList&lt;&gt;();\n    Builder row(String r) { rows.add(r); return this; }\n    Report build() { return new Report(rows); }\n}\nvar builder = new Builder().row(\"a\");\nvar first = builder.build();\nbuilder.row(\"b\");\nSystem.out.println(first.rows().size());</code></pre>",
   "vi": "Một builder được dùng tiếp sau khi <code>build()</code>. Đoạn mã in ra gì?<pre><code>record Report(List&lt;String&gt; rows) {}\nclass Builder {\n    final List&lt;String&gt; rows = new ArrayList&lt;&gt;();\n    Builder row(String r) { rows.add(r); return this; }\n    Report build() { return new Report(rows); }\n}\nvar builder = new Builder().row(\"a\");\nvar first = builder.build();\nbuilder.row(\"b\");\nSystem.out.println(first.rows().size());</code></pre>",
   "pa": [
    [
     "<code>2</code>",
     "<code>2</code>"
    ],
    [
     "<code>1</code>",
     "<code>1</code>"
    ],
    [
     "<code>0</code>",
     "<code>0</code>"
    ],
    [
     "<code>3</code>",
     "<code>3</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>build()</code> hands its own list to the record, so <code>first</code> and the builder share one <code>ArrayList</code>. Adding <code>b</code> later changes a report that was supposed to be finished.<br>• <code>1</code> trusts the words \"record\" and \"final\". A record cannot be pointed at another list, but the list it holds can still grow.<br>• <code>0</code> would mean that <code>build()</code> starts a new, empty list for the report.<br>• <code>3</code> counts the first row twice.<br>Copy at the boundary: <code>new Report(List.copyOf(rows))</code> in <code>build()</code>, or better in the record's compact constructor, where every caller is covered. This is called a defensive copy, and \"is a record immutable?\" is a favourite interview question: only as far as its components are.",
   "gtVi": "<code>build()</code> đưa thẳng danh sách của mình cho record, nên <code>first</code> và builder dùng chung một <code>ArrayList</code>. Thêm <code>b</code> về sau làm đổi cả bản báo cáo tưởng đã xong.<br>• <code>1</code> là tin vào chữ \"record\" và \"final\". Record không trỏ sang danh sách khác được, nhưng danh sách nó đang giữ vẫn dài thêm được.<br>• <code>0</code> nghĩa là <code>build()</code> mở một danh sách mới, rỗng, cho báo cáo.<br>• <code>3</code> là đếm dòng đầu hai lần.<br>Hãy chép ở ranh giới: <code>new Report(List.copyOf(rows))</code> trong <code>build()</code>, hoặc tốt hơn là trong compact constructor của record, nơi mọi người gọi đều đi qua. Cách này gọi là chép phòng vệ. \"Record có bất biến không?\" là câu phỏng vấn hay gặp: chỉ bất biến tới mức các thành phần của nó."
  },
  {
   "ch": 11,
   "nguon": "jvc-11-2-pattern-cau-truc-hanh-vi",
   "en": "Shipping cost is computed by <code>double quote(Order order, ToDoubleFunction&lt;Order&gt; rule)</code>. Which new requirement can be met <b>without</b> changing <code>quote</code>?",
   "vi": "Phí giao hàng được tính bởi <code>double quote(Order order, ToDoubleFunction&lt;Order&gt; rule)</code>. Yêu cầu mới nào làm được mà <b>không</b> phải sửa <code>quote</code>?",
   "pa": [
    [
     "Weekend orders are charged by distance instead of weight",
     "Đơn cuối tuần tính phí theo quãng đường thay vì cân nặng"
    ],
    [
     "Every quote also returns the expected delivery date",
     "Mỗi lần báo phí trả kèm ngày giao dự kiến"
    ],
    [
     "Every quote returns a <code>BigDecimal</code> instead of a <code>double</code>",
     "Mỗi lần báo phí trả về <code>BigDecimal</code> thay vì <code>double</code>"
    ],
    [
     "Every quote for an order is computed for two customers",
     "Mỗi lần báo phí của một đơn được tính cho hai khách hàng"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The rule is the part that was pulled out as a parameter. As long as a new formula takes an order and returns a number, the caller passes another lambda, for example <code>o -&gt; o.km() * 4_000</code>, and <code>quote</code> is untouched.<br>• A delivery date needs a different return type.<br>• <code>BigDecimal</code> changes both the return type and the function type. Money should have been a <code>BigDecimal</code> from the start, but that is a change to the contract.<br>• A second customer needs another parameter.<br>Strategy makes <b>one</b> axis of change cheap. Before you introduce it, ask which part has actually varied in the past; a parameter that always receives the same lambda is only noise.",
   "gtVi": "Phần quy tắc chính là phần đã được tách ra làm tham số. Chừng nào công thức mới còn nhận một đơn và trả về một con số thì nơi gọi truyền lambda khác, ví dụ <code>o -&gt; o.km() * 4_000</code>, và <code>quote</code> giữ nguyên.<br>• Ngày giao thì phải đổi kiểu trả về.<br>• <code>BigDecimal</code> đổi cả kiểu trả về lẫn kiểu hàm. Tiền đáng ra phải là <code>BigDecimal</code> từ đầu, nhưng đó là đổi hợp đồng.<br>• Khách hàng thứ hai thì cần thêm tham số.<br>Strategy làm <b>một</b> trục thay đổi trở nên rẻ. Trước khi đưa vào, hãy hỏi phần nào đã từng thay đổi thật; tham số mà lúc nào cũng nhận cùng một lambda thì chỉ thêm rối."
  },
  {
   "ch": 11,
   "nguon": "jvc-11-2-pattern-cau-truc-hanh-vi",
   "en": "A caching decorator wraps <code>ProductInfo.describe(productId, locale)</code> and stores results in a <code>Map</code> with <code>productId</code> as the key. What will users notice?",
   "vi": "Một decorator cache bọc <code>ProductInfo.describe(productId, locale)</code> và lưu kết quả vào <code>Map</code> với khoá là <code>productId</code>. Người dùng sẽ thấy gì?",
   "pa": [
    [
     "A Vietnamese page can show the English text cached earlier",
     "Trang tiếng Việt có thể hiện bản tiếng Anh được lưu trước đó"
    ],
    [
     "Every request is slow, because the cache never finds an entry",
     "Request nào cũng chậm, vì cache không bao giờ tìm thấy mục nào"
    ],
    [
     "The text switches language on every reload of the same page",
     "Chữ đổi ngôn ngữ sau mỗi lần tải lại cùng một trang"
    ],
    [
     "The page fails with an exception on the second locale used",
     "Trang báo ngoại lệ ở lần dùng ngôn ngữ thứ hai"
    ]
   ],
   "so_dung": 1,
   "gtEn": "A cache key must contain everything that influences the result. Without <code>locale</code>, the first caller decides the language for everybody until the entry expires.<br>• The opposite mistake causes constant misses: a key with too much in it, for example a timestamp or the user ID.<br>• Reloads keep returning the <b>same</b> entry, so the text stays wrong rather than switching.<br>• Nothing throws. The value has the right type and the wrong content, which is why such bugs are reported by users and not by monitoring.<br>A record makes a good key: <code>record Key(String productId, Locale locale) {}</code>. The dangerous variant of this bug leaves out the user, and then one customer sees another's data.",
   "gtVi": "Khoá cache phải chứa mọi thứ ảnh hưởng tới kết quả. Thiếu <code>locale</code> thì người gọi đầu tiên quyết định ngôn ngữ cho tất cả, tới khi mục hết hạn.<br>• Trượt liên tục là do lỗi ngược lại: khoá chứa quá nhiều, ví dụ có cả thời điểm hoặc mã người dùng.<br>• Tải lại vẫn nhận <b>đúng</b> mục đó, nên chữ sai cố định chứ không đổi qua đổi lại.<br>• Không có gì ném lỗi. Giá trị đúng kiểu mà sai nội dung, nên lỗi loại này do người dùng báo chứ hệ thống giám sát không thấy.<br>Record làm khoá rất hợp: <code>record Key(String productId, Locale locale) {}</code>. Bản nguy hiểm của lỗi này là quên mã người dùng, khi đó khách này thấy dữ liệu của khách kia."
  },
  {
   "ch": 12,
   "nguon": "jvc-12-1-do-hieu-nang-dung",
   "en": "Parser A was measured with 2 KB documents and parser B with 200 KB documents from another system. A looks 60 times faster. What makes the comparison fair?",
   "vi": "Bộ đọc A được đo với tài liệu 2 KB, bộ đọc B với tài liệu 200 KB từ hệ thống khác. A trông nhanh gấp 60 lần. Làm sao để so cho công bằng?",
   "pa": [
    [
     "Run both on the same set of documents taken from production",
     "Chạy cả hai trên cùng một bộ tài liệu lấy từ production"
    ],
    [
     "Divide each time by the document size and compare per KB",
     "Chia thời gian cho kích thước tài liệu rồi so theo từng KB"
    ],
    [
     "Take the best of ten runs for each parser and compare those",
     "Lấy lượt nhanh nhất trong mười lượt của mỗi bộ đọc rồi so"
    ],
    [
     "Swap the order, so that B is measured first and A second",
     "Đổi thứ tự, đo B trước rồi mới đo A"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Only one thing may differ between two measurements: the thing you compare. The same realistic documents remove both the size and the structure as explanations.<br>• Per KB sounds fair, but parsing has fixed costs (creating buffers, detecting the encoding) which weigh heavily on small files, and nesting differs between the two sources.<br>• The best run reduces noise. The inputs would still be different.<br>• Swapping the order guards against warm-up effects. A good habit, and again the inputs differ.<br>Afterwards run the comparison for several sizes. Often neither parser wins everywhere: one starts faster, the other scales better, and the right choice depends on your real mix.",
   "gtVi": "Giữa hai phép đo chỉ được khác đúng một thứ: thứ bạn đang so. Cùng một bộ tài liệu thực tế thì loại được cả kích thước lẫn cấu trúc ra khỏi lời giải thích.<br>• So theo KB nghe công bằng, nhưng việc đọc có chi phí cố định (tạo bộ đệm, dò bảng mã) đè nặng lên tệp nhỏ, và độ lồng của hai nguồn cũng khác nhau.<br>• Lấy lượt nhanh nhất giảm nhiễu. Đầu vào vẫn khác nhau.<br>• Đổi thứ tự phòng ảnh hưởng của việc làm nóng. Thói quen tốt, nhưng đầu vào vẫn khác.<br>Sau đó đo thêm ở vài kích thước. Thường không bên nào thắng mọi nơi: bên này khởi đầu nhanh, bên kia tệp lớn thì khoẻ, và chọn gì tuỳ dữ liệu thật của bạn."
  },
  {
   "ch": 12,
   "nguon": "jvc-12-2-jfr-jmc",
   "en": "GC runs very often. A JFR recording shows that threads serving <code>/search</code> allocate about 3 GB per minute. What do you open next to find the code responsible?",
   "vi": "GC chạy rất dày. Bản ghi JFR cho thấy các luồng phục vụ <code>/search</code> cấp phát khoảng 3 GB mỗi phút. Bạn mở gì tiếp theo để tìm đoạn mã gây ra?",
   "pa": [
    [
     "The stack traces of the allocation events in those threads",
     "Stack trace của các sự kiện cấp phát trong những luồng đó"
    ],
    [
     "A heap dump, sorted by the retained size of every class",
     "Một heap dump, sắp theo retained size của từng lớp"
    ],
    [
     "A thread dump, filtered for the threads that serve <code>/search</code>",
     "Một thread dump, lọc các luồng phục vụ <code>/search</code>"
    ],
    [
     "The GC log, with the length of every pause in that minute",
     "Log GC, với độ dài từng lần dừng trong phút đó"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Allocation events such as <code>jdk.ObjectAllocationSample</code> carry the stack trace of the place where the object was created. Aggregated as a flame graph, the widest branch leads to the method.<br>• A heap dump shows what is <b>still alive</b>. Garbage that dies within milliseconds is hardly visible in it, and frequent GC with a small live heap is exactly that kind of problem.<br>• A thread dump is one moment. It may catch the method by chance but says nothing about amounts.<br>• The GC log confirms the effect and contains no application code.<br>Typical finds: string concatenation in a loop, boxing in a hot path, and reading a whole result set to show ten rows.",
   "gtVi": "Sự kiện cấp phát như <code>jdk.ObjectAllocationSample</code> mang theo stack trace của chỗ tạo ra đối tượng. Gộp lại thành flame graph thì nhánh rộng nhất dẫn tới hàm cần tìm.<br>• Heap dump cho thấy thứ <b>còn sống</b>. Rác chết trong vài mili giây gần như không hiện ở đó, mà GC dày trong khi heap sống nhỏ lại đúng là loại vấn đề này.<br>• Thread dump là một khoảnh khắc. Nó có thể tình cờ bắt được hàm đó nhưng không nói gì về lượng.<br>• Log GC xác nhận hậu quả và không chứa mã ứng dụng.<br>Thứ hay tìm ra: nối chuỗi trong vòng lặp, đóng hộp số trên đường chạy nóng, và đọc cả tập kết quả chỉ để hiện mười dòng."
  },
  {
   "ch": 12,
   "nguon": "jvc-12-4-heap-dump-ro-ri",
   "en": "The container is killed for using too much memory. Its resident memory grows for days, while the heap after each full GC stays at 300 MB. Where do you look?",
   "vi": "Container bị giết vì dùng quá nhiều bộ nhớ. Bộ nhớ thường trú của nó tăng dần nhiều ngày, còn heap sau mỗi lần full GC vẫn là 300 MB. Bạn tìm ở đâu?",
   "pa": [
    [
     "In native memory: direct buffers, threads, class metadata",
     "Trong bộ nhớ native: direct buffer, luồng, metadata của lớp"
    ],
    [
     "In the largest objects by retained size in a heap dump",
     "Trong các đối tượng có retained size lớn nhất của heap dump"
    ],
    [
     "In the old generation, by comparing two heap histograms",
     "Trong thế hệ già, bằng cách so hai histogram của heap"
    ],
    [
     "In the <code>-Xmx</code> setting, which is too high for this service",
     "Trong cấu hình <code>-Xmx</code>, đang quá cao so với dịch vụ này"
    ]
   ],
   "so_dung": 1,
   "gtEn": "A flat heap rules the heap out. The process also uses memory outside it, and that part is growing. Start with <code>-XX:NativeMemoryTracking=summary</code>, take a baseline with <code>jcmd &lt;pid&gt; VM.native_memory baseline</code> and compare later with <code>summary.diff</code>.<br>• A heap dump contains Java objects. At most you will find many small <code>DirectByteBuffer</code> objects there, each a few dozen bytes on the heap with a large block outside.<br>• Comparing histograms is right for a rising heap.<br>• <code>-Xmx</code> is an upper limit. The live data is 300 MB, so lowering the limit does not stop growth elsewhere.<br>Remember when sizing containers: heap + metaspace + thread stacks + direct memory + code cache must fit, so <code>-Xmx</code> close to the container limit is a common cause of kills.",
   "gtVi": "Heap đứng yên thì heap vô can. Tiến trình còn dùng bộ nhớ bên ngoài heap, và phần đó đang tăng. Bắt đầu với <code>-XX:NativeMemoryTracking=summary</code>, lấy mốc bằng <code>jcmd &lt;pid&gt; VM.native_memory baseline</code> rồi về sau so bằng <code>summary.diff</code>.<br>• Heap dump chỉ chứa đối tượng Java. Cùng lắm bạn thấy nhiều <code>DirectByteBuffer</code> nhỏ, mỗi cái vài chục byte trên heap kèm một khối lớn bên ngoài.<br>• So histogram là cách đúng khi heap tăng.<br>• <code>-Xmx</code> là mức trần. Dữ liệu sống chỉ 300 MB, hạ trần không ngăn được chỗ khác phình ra.<br>Khi chọn cỡ container, nhớ rằng heap + metaspace + stack của luồng + direct memory + code cache phải cùng vừa, nên <code>-Xmx</code> sát giới hạn container là nguyên nhân bị giết rất hay gặp."
  },
  {
   "ch": 13,
   "nguon": "jvc-13-1-cau-hoi-fresher",
   "en": "Interview question: <code>final List&lt;String&gt; tags = new ArrayList&lt;&gt;(List.of(\"java\"));</code> Which later statement does the compiler reject?",
   "vi": "Câu hỏi phỏng vấn: <code>final List&lt;String&gt; tags = new ArrayList&lt;&gt;(List.of(\"java\"));</code> Trình biên dịch từ chối câu lệnh nào phía sau?",
   "pa": [
    [
     "<code>tags = List.of(\"spring\");</code>",
     "<code>tags = List.of(\"spring\");</code>"
    ],
    [
     "<code>tags.add(\"spring\");</code>",
     "<code>tags.add(\"spring\");</code>"
    ],
    [
     "<code>tags.set(0, \"spring\");</code>",
     "<code>tags.set(0, \"spring\");</code>"
    ],
    [
     "<code>tags.clear();</code>",
     "<code>tags.clear();</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>final</code> protects the variable: once assigned, it always refers to the same list. It says nothing about what happens inside the list.<br>• <code>add</code>, <code>set</code> and <code>clear</code> change the contents. They compile and run, because the object is an ordinary <code>ArrayList</code>. People who read <code>final</code> as \"constant\" expect errors here.<br>For contents that cannot change, use <code>List.of(...)</code> or <code>List.copyOf(...)</code>. Note the difference in timing: the compiler rejects the reassignment, whereas <code>List.of(\"a\").add(\"b\")</code> compiles and throws <code>UnsupportedOperationException</code> at run time. A precise sentence for the interview: \"<code>final</code> gives an immutable reference, not an immutable object.\"",
   "gtVi": "<code>final</code> bảo vệ biến: gán xong rồi thì nó luôn trỏ tới cùng một danh sách. Nó không nói gì về chuyện bên trong danh sách.<br>• <code>add</code>, <code>set</code> và <code>clear</code> đổi nội dung. Cả ba biên dịch và chạy được, vì đối tượng là một <code>ArrayList</code> bình thường. Ai đọc <code>final</code> thành \"hằng số\" thì tưởng ở đây phải lỗi.<br>Muốn nội dung không đổi được thì dùng <code>List.of(...)</code> hoặc <code>List.copyOf(...)</code>. Để ý khác nhau về thời điểm: gán lại thì trình biên dịch chặn, còn <code>List.of(\"a\").add(\"b\")</code> biên dịch được rồi ném <code>UnsupportedOperationException</code> lúc chạy. Một câu gọn cho buổi phỏng vấn: \"<code>final</code> cho tham chiếu bất biến, không phải đối tượng bất biến.\""
  },
  {
   "ch": 13,
   "nguon": "jvc-13-2-cau-hoi-junior",
   "en": "In an interview someone claims: \"Every <code>Set</code> in Java returns its elements in insertion order.\" Which example disproves this on every run?",
   "vi": "Trong buổi phỏng vấn có người nói: \"Mọi <code>Set</code> trong Java đều trả phần tử theo thứ tự thêm vào.\" Ví dụ nào bác bỏ câu này ở mọi lần chạy?",
   "pa": [
    [
     "<code>new TreeSet&lt;&gt;(List.of(\"b\", \"a\"))</code>",
     "<code>new TreeSet&lt;&gt;(List.of(\"b\", \"a\"))</code>"
    ],
    [
     "<code>new LinkedHashSet&lt;&gt;(List.of(\"b\", \"a\"))</code>",
     "<code>new LinkedHashSet&lt;&gt;(List.of(\"b\", \"a\"))</code>"
    ],
    [
     "<code>new TreeSet&lt;&gt;(List.of(\"a\", \"b\"))</code>",
     "<code>new TreeSet&lt;&gt;(List.of(\"a\", \"b\"))</code>"
    ],
    [
     "<code>new HashSet&lt;&gt;(List.of(\"b\"))</code>",
     "<code>new HashSet&lt;&gt;(List.of(\"b\"))</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "A <code>TreeSet</code> sorts, so it returns <code>a, b</code> although <code>b</code> was added first. One guaranteed counterexample is enough to refute \"every\".<br>• <code>LinkedHashSet</code> keeps insertion order, so it supports the claim.<br>• Adding <code>a</code> before <code>b</code> to a <code>TreeSet</code> gives an order that is both sorted and by insertion. The example cannot tell the two apart.<br>• With a single element there is no order to violate.<br>Why not a larger <code>HashSet</code>? It probably comes out in another order, but nothing is guaranteed, so the example could fail in front of the interviewer. Choosing data in which the competing explanations give different results is the same skill you need for good test cases.",
   "gtVi": "<code>TreeSet</code> sắp xếp, nên trả <code>a, b</code> dù <code>b</code> được thêm trước. Chỉ cần một phản ví dụ chắc chắn là bác được chữ \"mọi\".<br>• <code>LinkedHashSet</code> giữ thứ tự thêm, tức là ủng hộ câu nói kia.<br>• Thêm <code>a</code> trước <code>b</code> vào <code>TreeSet</code> cho thứ tự vừa là thứ tự sắp vừa là thứ tự thêm. Ví dụ đó không phân biệt được hai cách giải thích.<br>• Chỉ một phần tử thì không có thứ tự nào để mà sai.<br>Sao không lấy <code>HashSet</code> lớn hơn? Nhiều khả năng nó ra thứ tự khác, nhưng không có gì bảo đảm, ví dụ có thể hỏng ngay trước mặt người phỏng vấn. Chọn dữ liệu sao cho các cách giải thích cho kết quả khác nhau cũng chính là kỹ năng viết ca kiểm thử tốt."
  },
  {
   "ch": 13,
   "nguon": "jvc-13-3-cau-hoi-3-4-nam",
   "en": "A candidate fixes a race by making the getter <code>synchronized</code>. Many threads call <code>add</code>. What is still wrong?<pre><code>class Revenue {\n    private long total;\n    void add(long amount) { total += amount; }\n    synchronized long total() { return total; }\n}</code></pre>",
   "vi": "Một ứng viên sửa lỗi đua luồng bằng cách thêm <code>synchronized</code> cho hàm đọc. Nhiều luồng cùng gọi <code>add</code>. Còn sai ở đâu?<pre><code>class Revenue {\n    private long total;\n    void add(long amount) { total += amount; }\n    synchronized long total() { return total; }\n}</code></pre>",
   "pa": [
    [
     "<code>add</code> takes no lock, so updates can be lost and reads can be stale",
     "<code>add</code> không lấy khoá, nên có thể mất lượt cộng và đọc phải giá trị cũ"
    ],
    [
     "<code>total()</code> locks <code>this</code>, but a getter needs a separate lock object",
     "<code>total()</code> khoá <code>this</code>, trong khi hàm đọc cần một đối tượng khoá riêng"
    ],
    [
     "<code>total</code> is a <code>long</code>, and <code>synchronized</code> protects only 32-bit fields",
     "<code>total</code> là <code>long</code>, mà <code>synchronized</code> chỉ bảo vệ trường 32 bit"
    ],
    [
     "Nothing is wrong, because one synchronized side publishes the value",
     "Không còn gì sai, vì một bên có khoá là đủ để công bố giá trị"
    ]
   ],
   "so_dung": 1,
   "gtEn": "A lock works only if everyone who touches the data takes it. <code>total += amount</code> is read, add, write, and two unlocked threads can overwrite each other. The reader has no *happens-before* relation with the writers either.<br>• A private lock object is a matter of style and safety against outsiders. <code>this</code> is fine here.<br>• <code>synchronized</code> protects any code, whatever the type. A plain <code>long</code> does have a problem of its own: without a lock or <code>volatile</code>, a write may legally be split into two halves.<br>• \"One side is enough\" is the misconception behind this fix.<br><code>volatile</code> would cure the stale read and not the lost updates. <code>LongAdder</code> or <code>synchronized</code> on both methods cures both.",
   "gtVi": "Khoá chỉ có tác dụng khi mọi nơi chạm vào dữ liệu đều lấy nó. <code>total += amount</code> là đọc, cộng, ghi, và hai luồng không khoá có thể ghi đè nhau. Bên đọc cũng không có quan hệ *xảy ra trước* nào với bên ghi.<br>• Đối tượng khoá riêng là chuyện phong cách và phòng người ngoài khoá nhầm. Ở đây <code>this</code> là được.<br>• <code>synchronized</code> bảo vệ đoạn mã bất kỳ, kiểu gì cũng vậy. <code>long</code> thường đúng là có một vấn đề riêng: không khoá, không <code>volatile</code> thì một lần ghi được phép tách thành hai nửa.<br>• \"Một bên khoá là đủ\" chính là hiểu nhầm đằng sau cách sửa này.<br><code>volatile</code> chữa được đọc giá trị cũ mà không chữa được mất lượt cộng. <code>LongAdder</code>, hoặc <code>synchronized</code> ở cả hai hàm, chữa cả hai."
  },
  {
   "ch": 14,
   "nguon": "jvc-14-1-ctcache-de-bai",
   "en": "A binary-safe version of the CTCache protocol sends the number of payload bytes first: <code>SET dish &lt;n&gt;</code>, then the value. The value is <code>phở</code> in UTF-8. Which <code>n</code> must the client send?<pre><code>System.out.println(\"phở\".getBytes(StandardCharsets.UTF_8).length);</code></pre>The code above computes <code>n</code>.",
   "vi": "Bản giao thức CTCache an toàn với dữ liệu nhị phân gửi số byte của phần dữ liệu trước: <code>SET dish &lt;n&gt;</code>, rồi tới giá trị. Giá trị là <code>phở</code> mã hoá UTF-8. Client phải gửi <code>n</code> bằng bao nhiêu?<pre><code>System.out.println(\"phở\".getBytes(StandardCharsets.UTF_8).length);</code></pre>Đoạn mã trên tính ra <code>n</code>.",
   "pa": [
    [
     "<code>5</code>",
     "<code>5</code>"
    ],
    [
     "<code>3</code>",
     "<code>3</code>"
    ],
    [
     "<code>4</code>",
     "<code>4</code>"
    ],
    [
     "<code>6</code>",
     "<code>6</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "In UTF-8 <code>p</code> and <code>h</code> take one byte each, and <code>ở</code> takes three: 1 + 1 + 3 = 5. The server reads exactly that many bytes, whatever they contain, including newlines.<br>• <code>3</code> is <code>\"phở\".length()</code>, the number of <code>char</code> values. The server would stop after <code>ph</code> and one third of <code>ở</code>, then read the remaining two bytes as the start of the next command. Tests in plain English never show it.<br>• <code>4</code> assumes that every accented letter takes two bytes. That is right for <code>é</code>, but Vietnamese letters with two marks need three.<br>• <code>6</code> counts two bytes for each letter, as in UTF-16.<br>Encode once, take the length of the resulting array, and send that same array.",
   "gtVi": "Trong UTF-8, <code>p</code> và <code>h</code> mỗi chữ một byte, <code>ở</code> ba byte: 1 + 1 + 3 = 5. Máy chủ đọc đúng từng đó byte, bên trong có gì cũng được, kể cả ký tự xuống dòng.<br>• <code>3</code> là <code>\"phở\".length()</code>, tức số lượng <code>char</code>. Máy chủ sẽ dừng sau <code>ph</code> cùng một phần ba của <code>ở</code>, rồi đọc hai byte còn lại thành đầu lệnh kế tiếp. Test bằng tiếng Anh không dấu không bao giờ thấy.<br>• <code>4</code> là nghĩ chữ có dấu nào cũng hai byte. Đúng với <code>é</code>, còn chữ tiếng Việt mang hai dấu thì cần ba.<br>• <code>6</code> là tính mỗi chữ hai byte như UTF-16.<br>Hãy mã hoá một lần, lấy độ dài của mảng nhận được, rồi gửi đúng mảng đó."
  },
  {
   "ch": 14,
   "nguon": "jvc-14-2-ctcache-lam-mau",
   "en": "At 10:00:00 a snapshot stores the key <code>otp</code> with 60 seconds left. The server crashes and is back at 10:00:45. The specification says that time keeps running while the server is down. How long may <code>otp</code> still be served?",
   "vi": "Lúc 10:00:00, ảnh chụp lưu khoá <code>otp</code> còn 60 giây. Máy chủ sập và chạy lại lúc 10:00:45. Đặc tả nói thời gian vẫn trôi khi máy chủ tắt. <code>otp</code> còn được phục vụ bao lâu nữa?",
   "pa": [
    [
     "15 seconds, because 45 of the 60 have passed",
     "15 giây, vì đã trôi qua 45 trong 60 giây"
    ],
    [
     "60 seconds, because that is the stored value",
     "60 giây, vì đó là giá trị đã lưu"
    ],
    [
     "45 seconds, because that was the downtime",
     "45 giây, vì đó là thời gian máy chủ tắt"
    ],
    [
     "0 seconds, because a restart expires all keys",
     "0 giây, vì khởi động lại làm mọi khoá hết hạn"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Remaining time only means something together with the moment it was measured. From 60 seconds at 10:00:00 follows an expiry at 10:01:00, and at 10:00:45 that leaves 15.<br>• 60 is what happens when the snapshot stores just the remaining time: every crash gives each key a fresh life. For a one-time password that is a security problem.<br>• 45 confuses elapsed time with time left.<br>• Dropping everything would be safe but contradicts the purpose of a snapshot.<br>The simplest format stores the <b>absolute</b> expiry time from the wall clock. <code>System.nanoTime()</code> must not go into a file: its zero point changes with each JVM start.",
   "gtVi": "Thời gian còn lại chỉ có nghĩa khi đi kèm thời điểm đo. Còn 60 giây lúc 10:00:00 tức là hết hạn lúc 10:01:00, và tới 10:00:45 thì còn 15.<br>• 60 là khi ảnh chụp chỉ lưu thời gian còn lại: mỗi lần sập, khoá nào cũng được sống lại từ đầu. Với mật khẩu dùng một lần thì đó là lỗ hổng bảo mật.<br>• 45 là lẫn thời gian đã trôi với thời gian còn lại.<br>• Bỏ hết thì an toàn nhưng trái mục đích của ảnh chụp.<br>Định dạng đơn giản nhất là lưu thời điểm hết hạn <b>tuyệt đối</b> theo đồng hồ thật. Đừng ghi <code>System.nanoTime()</code> ra tệp: điểm gốc của nó đổi theo mỗi lần JVM khởi động."
  },
  {
   "ch": 14,
   "nguon": "jvc-14-3-ctcache-bao-ve",
   "en": "A counter is 7 and only one client exists. The client sends <code>INCR visits</code>, gets a timeout, sends it again and receives 9. What happened?",
   "vi": "Bộ đếm đang là 7 và chỉ có một client. Client gửi <code>INCR visits</code>, bị quá giờ, gửi lại và nhận về 9. Chuyện gì đã xảy ra?",
   "pa": [
    [
     "The first <code>INCR</code> was applied, but its reply was lost or late",
     "Lệnh <code>INCR</code> đầu đã được thực hiện, chỉ có câu trả lời bị mất hoặc tới trễ"
    ],
    [
     "TCP delivered the bytes of the second <code>INCR</code> to the server twice",
     "TCP đã giao các byte của lệnh <code>INCR</code> thứ hai tới máy chủ hai lần"
    ],
    [
     "The server adds two after a timeout to make up for the lost one",
     "Máy chủ cộng hai sau khi quá giờ để bù cho lần bị mất"
    ],
    [
     "The first <code>INCR</code> was undone, and the second one was applied twice",
     "Lệnh <code>INCR</code> đầu đã bị hoàn tác, còn lệnh thứ hai được làm hai lần"
    ]
   ],
   "so_dung": 1,
   "gtEn": "A timeout tells the client only that no answer arrived in time. The command may never have arrived, may still be waiting, or may be finished. Here it was finished: 7 → 8, and the retry made it 9.<br>• TCP removes duplicate segments within a connection. The duplicate was created one level higher, by the client.<br>• A server does not know that the client gave up.<br>• Nothing rolls back on its own; that would need a transaction.<br><code>SET</code> and <code>DEL</code> can be repeated without harm, <code>INCR</code> cannot. To make it safe, send a unique request ID and let the server remember recent IDs with their results. Payment APIs call this an idempotency key.",
   "gtVi": "Quá giờ chỉ cho client biết là không có câu trả lời nào tới kịp. Lệnh có thể chưa hề tới, có thể còn đang chờ, cũng có thể đã xong. Ở đây nó đã xong: 7 → 8, và lần gửi lại đưa lên 9.<br>• TCP loại các đoạn trùng trong một kết nối. Bản trùng này sinh ra ở tầng cao hơn, do chính client.<br>• Máy chủ không biết client đã bỏ cuộc.<br>• Không có gì tự hoàn tác; muốn vậy phải có giao dịch.<br><code>SET</code> và <code>DEL</code> lặp lại không sao, <code>INCR</code> thì có. Muốn an toàn, gửi kèm một mã request duy nhất và để máy chủ nhớ các mã gần đây cùng kết quả. API thanh toán gọi thứ này là idempotency key."
  },
  {
   "ch": 8,
   "nguon": "jvc-8-2-jmm-happens-before",
   "en": "One thread replaces <code>prices</code> with a new immutable map every minute; many threads read it. Some readers keep seeing an old map for a long time. Choose TWO changes that each guarantee that readers see the new map.<pre><code>private Map&lt;String, Integer&gt; prices = Map.of();\nvoid update(Map&lt;String, Integer&gt; next) { prices = next; }\nMap&lt;String, Integer&gt; prices() { return prices; }</code></pre>",
   "vi": "Một luồng mỗi phút thay <code>prices</code> bằng một map bất biến mới; nhiều luồng đọc nó. Có luồng đọc cứ thấy map cũ rất lâu. Chọn HAI thay đổi mà mỗi cái đều bảo đảm bên đọc thấy map mới.<pre><code>private Map&lt;String, Integer&gt; prices = Map.of();\nvoid update(Map&lt;String, Integer&gt; next) { prices = next; }\nMap&lt;String, Integer&gt; prices() { return prices; }</code></pre>",
   "pa": [
    [
     "Declare the field <code>prices</code> as <code>volatile</code>",
     "Khai báo trường <code>prices</code> là <code>volatile</code>"
    ],
    [
     "Make both methods <code>synchronized</code>",
     "Cho cả hai hàm là <code>synchronized</code>"
    ],
    [
     "Make only <code>update</code> <code>synchronized</code>",
     "Chỉ cho <code>update</code> là <code>synchronized</code>"
    ],
    [
     "Use a <code>ConcurrentHashMap</code> for <code>next</code>",
     "Dùng <code>ConcurrentHashMap</code> cho <code>next</code>"
    ]
   ],
   "so_dung": 2,
   "gtEn": "The missing piece is a *happens-before* edge between the write of the reference and its read. A <code>volatile</code> write followed by a read of the same field creates one, and so do unlocking and then locking the same monitor.<br>• A lock on the writer's side alone creates no edge, because the readers never take that lock. \"Reading is harmless, so it needs no lock\" is the usual argument.<br>• A concurrent map makes operations <b>inside</b> the map visible. The problem is the reference to the map: readers may still hold the old one.<br><code>volatile</code> is the better choice here: the map is immutable, one assignment publishes everything, and readers never block. For read-modify-write updates, <code>AtomicReference.updateAndGet</code> would be needed.",
   "gtVi": "Thứ còn thiếu là quan hệ *xảy ra trước* giữa lần ghi tham chiếu và lần đọc nó. Ghi <code>volatile</code> rồi đọc chính trường đó tạo ra quan hệ này, nhả rồi lấy cùng một monitor cũng vậy.<br>• Khoá riêng bên ghi thì không tạo ra gì, vì bên đọc không hề lấy khoá đó. Lý lẽ thường nghe là \"đọc thì vô hại nên khỏi khoá\".<br>• Map đồng thời làm cho thao tác <b>bên trong</b> map được thấy. Vấn đề ở đây là tham chiếu tới map: bên đọc có thể vẫn cầm map cũ.<br>Ở đây <code>volatile</code> hợp hơn: map bất biến, một phép gán công bố tất cả, và bên đọc không bao giờ bị chặn. Nếu cập nhật kiểu đọc rồi sửa rồi ghi thì cần <code>AtomicReference.updateAndGet</code>."
  },
  {
   "ch": 14,
   "nguon": "jvc-14-3-ctcache-bao-ve",
   "en": "In your defence you state: \"p99 stays under 2 ms.\" The examiner is sceptical. Choose TWO pieces of evidence that make the number checkable.",
   "vi": "Khi bảo vệ bạn nói: \"p99 luôn dưới 2 ms.\" Người chấm tỏ ra nghi ngờ. Chọn HAI bằng chứng giúp con số này kiểm chứng được.",
   "pa": [
    [
     "The request mix, value size and number of clients during the test",
     "Tỉ lệ loại lệnh, kích thước giá trị và số client lúc đo"
    ],
    [
     "The p99 of <code>GET</code> and of <code>SET</code>, reported separately",
     "p99 của <code>GET</code> và của <code>SET</code>, báo cáo riêng từng loại"
    ],
    [
     "The fastest single <code>GET</code> out of one million requests",
     "Lệnh <code>GET</code> nhanh nhất trong một triệu request"
    ],
    [
     "The mean over all requests, rounded to a whole millisecond",
     "Trung bình của mọi request, làm tròn tới mili giây"
    ]
   ],
   "so_dung": 2,
   "gtEn": "A latency figure is meaningless without the conditions it was measured under, and with them somebody else can repeat the test. Splitting by command prevents plenty of cheap reads from hiding a few expensive writes: with 1% <code>SET</code>, one combined p99 can look perfect while every write is slow.<br>• The fastest request shows what is possible on a lucky occasion. p99 is about the unlucky ones.<br>• A mean cannot support a claim about the tail, and rounding to 1 ms hides precisely the differences under discussion.<br>Also expect the question where the time was measured. The client's clock includes the network and the queue, and that is what a user experiences. The server's own timing leaves both out.",
   "gtVi": "Con số độ trễ không có nghĩa nếu thiếu điều kiện đo, có điều kiện thì người khác lặp lại được. Tách theo lệnh để một đống lệnh đọc rẻ không che mất vài lệnh ghi đắt: chỉ 1% <code>SET</code> thôi thì p99 gộp vẫn đẹp trong khi lệnh ghi nào cũng chậm.<br>• Request nhanh nhất cho thấy điều có thể đạt khi gặp may. p99 nói về những lần không may.<br>• Trung bình không chứng minh được gì về phần đuôi, còn làm tròn tới 1 ms thì xoá mất đúng khoảng khác biệt đang bàn.<br>Chuẩn bị luôn câu hỏi thời gian được đo ở đâu. Đồng hồ phía client gồm cả mạng và hàng chờ, đó là thứ người dùng cảm nhận. Đồng hồ trong máy chủ bỏ sót cả hai."
  }
 ],
 "lap_trinh": []
});
