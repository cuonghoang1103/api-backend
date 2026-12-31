/**
 * 2.7 — Kiểm tra Chương 2 (soạn 22/11/2026). 10 câu; đáp án dựa trên output chạy thật của bài 2.1–2.6
 * (spring1.txt, DonHang.java, mini-tien, Express 4.22.2, tsc 5.9.3 + --enable-source-maps, Python 3.15). Phân bố đáp án: A2 B3 C3 D2.
 */
export default {
  title: '2.7 — Chapter 2 quiz|||2.7 — Kiểm tra Chương 2',
  slug: 'dbg-2-7-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: '10 câu tình huống: tìm gốc trong chuỗi Caused by, "... n more", <local1> trong NPE, frame trên cùng nằm trong thư viện, lỗi async của Express 4, source map, đọc traceback Python, "During handling", chọn chuỗi để tra cứu, stack trace lộ ra client.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Check</span>
<h2>Check what stuck</h2>
<p class="lead">Ten situations, all taken from traces you produced in this chapter. Read the explanation after submitting.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can find my own frames in a trace and tell "exploded here" from "caused here".</li>
<li>I read Java chains from the last Caused by, and Python chains from the first block.</li>
<li>I can explain <code>... 14 more</code> and <code>&lt;local1&gt;</code>.</li>
<li>I know why an Express 4 async error can kill the server, and how to fix it.</li>
<li>I can make a TypeScript trace point to the <code>.ts</code> file.</li>
<li>I clean an error before searching it, and I know how stack traces leak to clients.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì</h2>
<p class="lead">Mười tình huống, đều lấy từ các trace bạn đã tạo ra trong chương này. Đọc phần giải thích sau khi nộp.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi tìm được frame của mình trong trace và phân biệt "nổ ở đây" với "sinh ra ở đây".</li>
<li>Tôi đọc chuỗi Java từ Caused by cuối, chuỗi Python từ khối đầu.</li>
<li>Tôi giải thích được <code>... 14 more</code> và <code>&lt;local1&gt;</code>.</li>
<li>Tôi biết vì sao lỗi async trong Express 4 có thể giết server, và cách sửa.</li>
<li>Tôi làm được cho trace TypeScript trỏ về tệp <code>.ts</code>.</li>
<li>Tôi làm sạch lỗi trước khi tra, và biết stack trace lộ ra client thế nào.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'A Spring app fails to start: BeanCreationException → Caused by: BeanInstantiationException → Caused by: NumberFormatException: For input string: "30 chỗ". Which is the root cause?|||Ứng dụng Spring không khởi động: BeanCreationException → Caused by: BeanInstantiationException → Caused by: NumberFormatException: For input string: "30 chỗ". Đâu là nguyên nhân gốc?',
        options: [
          'BeanCreationException during startup|||BeanCreationException khi khởi động',
          'BeanInstantiationException during construction|||BeanInstantiationException khi khởi tạo',
          'NumberFormatException for "30 chỗ"|||NumberFormatException với "30 chỗ"',
          'The main method’s entry frame|||Frame đầu vào của hàm main',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: In Java chains each Caused by is one more "because"; the last one is the root. Your first frame inside it (CauHinhPhong.java:11) is the line to fix. The first line names the wrapper, and UngDung.java:11 only shows that it happened during start-up.|||VI: Trong chuỗi Java, mỗi Caused by là thêm một chữ "vì"; cái cuối là gốc. Frame đầu tiên của bạn trong đó (CauHinhPhong.java:11) là dòng cần sửa. Dòng đầu chỉ gọi tên lớp bọc, còn UngDung.java:11 chỉ cho biết lỗi xảy ra lúc khởi động.',
      },
      {
        question: 'A Caused by block ends with "... 14 more". What does it mean?|||Một khối Caused by kết thúc bằng "... 14 more". Nghĩa là gì?',
        options: [
          'The final 14 frames match the enclosing trace|||14 frame cuối trùng trace bao ngoài',
          'The JVM threw 14 more exceptions during cleanup|||JVM ném thêm 14 ngoại lệ khi dọn dẹp',
          'The JVM ran out of memory for 14 frames|||JVM hết bộ nhớ cho 14 frame',
          'The logger hid 14 frames outside debug mode|||Logger ẩn 14 frame khi không bật debug',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Throwable.printStackTrace folds frames shared with the enclosing exception. Nothing is lost — scroll up. It is not a count of other exceptions.|||VI: Throwable.printStackTrace gộp các frame chung với ngoại lệ bao ngoài. Không mất gì — kéo lên trên là thấy. Nó không phải số lượng ngoại lệ khác.',
      },
      {
        question: 'java DonHang.java prints: Cannot invoke "String.toUpperCase()" because "<local1>.khach.diaChi" is null. Why <local1> and not a variable name?|||java DonHang.java in: Cannot invoke "String.toUpperCase()" because "<local1>.khach.diaChi" is null. Vì sao là <local1> mà không phải tên biến?',
        options: [
          'The variable was declared outside the method|||Biến được khai báo ngoài phương thức',
          'The JVM can show names only for fields|||JVM chỉ hiện tên trường',
          'The JVM hides local names for security|||JVM giấu tên biến cục bộ để bảo mật',
          'The build omitted local variable debug data|||Bản build thiếu tên biến cục bộ',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Running a source file directly compiles it without -g. Compiled with javac -g, the same program printed "don.khach.diaChi". Maven/Gradle include debug info by default, so real projects show names.|||VI: Chạy thẳng tệp nguồn là biên dịch không có -g. Biên dịch bằng javac -g, cùng chương trình in "don.khach.diaChi". Maven/Gradle mặc định có thông tin debug, nên dự án thật hiện tên.',
      },
      {
        question: 'The top frame of a Node trace is inside node_modules/mini-tien/index.js. What do you do next?|||Frame trên cùng của một trace Node nằm trong node_modules/mini-tien/index.js. Bạn làm gì tiếp?',
        options: [
          'Patch the failing library line in node_modules|||Vá dòng lỗi trong thư viện ở node_modules',
          'Inspect the arguments in your first caller frame|||Xem đối số ở frame đầu tiên thuộc mã của bạn',
          'Reinstall the dependencies from the lockfile|||Cài lại thư viện từ lockfile',
          'Report a library bug before checking the input|||Báo lỗi thư viện trước khi xem đầu vào',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: The top frame is where it exploded. In lesson 2.1 the library received undefined because app.js used giaTien instead of gia. Edit your code, not node_modules (your edit would vanish on the next install anyway).|||VI: Frame trên cùng là nơi nổ. Ở bài 2.1 thư viện nhận undefined vì app.js dùng giaTien thay vì gia. Sửa code của bạn, không sửa node_modules (đằng nào lần cài sau cũng mất).',
      },
      {
        question: 'Express 4: an async route throws. curl gets "empty reply" (exit 52), the [error handler] log line never appears, and the server process is gone. Why?|||Express 4: một route async ném lỗi. curl nhận "empty reply" (mã 52), dòng log [error handler] không bao giờ xuất hiện, và tiến trình server mất. Vì sao?',
        options: [
          'The error middleware sent an empty response|||Middleware xử lý lỗi gửi phản hồi rỗng',
          'Curl rejected the HTTP error status|||Curl từ chối mã lỗi HTTP',
          'Express 4 misses the rejected promise|||Express 4 bỏ sót promise bị reject',
          'The port was occupied by another server|||Cổng bị server khác chiếm',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: The handler was never reached — a missing expected log line means "not reached". Fix with try/catch + next(err), or Express 5, which forwards rejected promises itself. EADDRINUSE would fail at start-up, not per request.|||VI: Error handler chưa từng được gọi — thiếu một dòng log đáng lẽ phải có nghĩa là "không chạy tới". Sửa bằng try/catch + next(err), hoặc Express 5 vốn tự chuyển promise bị từ chối. EADDRINUSE thì hỏng lúc khởi động, không phải theo từng request.',
      },
      {
        question: 'Your TypeScript service crashes with a trace pointing to dist/tinh-diem.js:5:17. tsconfig already has "sourceMap": true. How do you make the trace point to the .ts file?|||Service TypeScript sập với trace trỏ vào dist/tinh-diem.js:5:17. tsconfig đã có "sourceMap": true. Làm sao để trace trỏ về tệp .ts?',
        options: [
          'node --stack-trace-limit=100 dist/tinh-diem.js',
          'node --enable-source-maps dist/tinh-diem.js',
          'node --trace-uncaught dist/tinh-diem.js',
          'node --trace-warnings dist/tinh-diem.js',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Plain node ignores .map files. With --enable-source-maps the same crash pointed to src/tinh-diem.ts:7:15. A higher stack limit shows more frames, not original lines.|||VI: node trần bỏ qua tệp .map. Với --enable-source-maps, cùng lần sập đó trỏ về src/tinh-diem.ts:7:15. Tăng giới hạn stack chỉ cho thêm frame, không cho dòng gốc.',
      },
      {
        question: 'In a single (not chained) Python traceback, where are the exception type and message?|||Trong một traceback Python đơn (không lồng nhau), loại ngoại lệ và thông điệp nằm ở đâu?',
        options: [
          'On the first line of the traceback|||Trên dòng đầu của traceback',
          'Beside the first module frame|||Cạnh frame module đầu tiên',
          'Beside the deepest function name|||Cạnh tên hàm sâu nhất',
          'On the last line of the traceback|||Trên dòng cuối của traceback',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Python prints "most recent call last": the frames oldest first, then the type and message on the final line (e.g. KeyError: ‘SE1899’). The frame just above it is where it exploded.|||VI: Python in "most recent call last": frame cũ nhất trước, rồi loại và thông điệp ở dòng cuối (vd KeyError: ‘SE1899’). Frame ngay trên đó là nơi nổ.',
      },
      {
        question: 'A Python output shows two tracebacks joined by "During handling of the above exception, another exception occurred". What does it tell you?|||Output Python có hai traceback nối bằng "During handling of the above exception, another exception occurred". Nó cho biết gì?',
        options: [
          'The first error’s handler raised another exception|||Handler lỗi đầu tiên lại ném ngoại lệ khác',
          'The developer explicitly chained the two errors|||Lập trình viên chủ động nối hai lỗi',
          'Python retried the operation automatically|||Python tự thử lại thao tác',
          'The second traceback replaces the first one|||Traceback thứ hai thay thế traceback đầu',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: "During handling…" means implicit chaining: in lesson 2.4 the except block for FileNotFoundError hit NameError: MAC_DINH. Deliberate wrapping prints "The above exception was the direct cause of the following exception".|||VI: "During handling…" là chuỗi ngầm: ở bài 2.4 khối except cho FileNotFoundError gặp NameError: MAC_DINH. Bọc có chủ đích thì in "The above exception was the direct cause of the following exception".',
      },
      {
        question: 'Which text is the best to paste into a search engine?|||Đoạn nào tốt nhất để dán vào máy tìm kiếm?',
        options: [
          '"TypeError" node stack trace|||"TypeError" node stack trace',
          '"src/services/booking.js:17" node|||"src/services/booking.js:17" node',
          '"toISOString is not a function" node|||"toISOString is not a function" node',
          '"node error" request ID 8742|||"node error" request ID 8742',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Search the stable, specific part plus the technology. Times, ids, emails and your paths exist only on your machine (and leak data); "TypeError" alone is far too general.|||VI: Tra phần ổn định và cụ thể, cộng tên công nghệ. Giờ, id, email và đường dẫn chỉ có trên máy bạn (lại còn lộ dữ liệu); chỉ "TypeError" thì quá chung chung.',
      },
      {
        question: 'An Express 4 API started without NODE_ENV returns an HTML page with the full stack trace to any client that triggers an error. What is the right fix?|||Một API Express 4 chạy mà không đặt NODE_ENV trả về trang HTML kèm nguyên stack trace cho bất kỳ client nào gây ra lỗi. Cách sửa đúng là gì?',
        options: [
          'Keep the default page but remove sensitive log lines|||Giữ trang mặc định nhưng bỏ dòng log nhạy cảm',
          'Log details server-side and return a generic error ID|||Ghi chi tiết ở server và trả mã lỗi chung',
          'Wrap app startup in try/catch and print each error|||Bọc lúc khởi động bằng try/catch rồi in từng lỗi',
          'Disable request logging and retain the default response|||Tắt log request và giữ phản hồi mặc định',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: In lesson 2.5 the same app returned only "Internal Server Error" with NODE_ENV=production. Paths, framework and versions are reconnaissance for an attacker. Returning err.stack as JSON is the same leak; turning off logs removes your own evidence.|||VI: Ở bài 2.5, cùng ứng dụng đó chỉ trả "Internal Server Error" khi có NODE_ENV=production. Đường dẫn, framework và phiên bản là tài liệu trinh sát cho kẻ tấn công. Trả err.stack dạng JSON vẫn là lộ y như vậy; tắt log là xoá bằng chứng của chính bạn.',
      },
    ],
  },
};
