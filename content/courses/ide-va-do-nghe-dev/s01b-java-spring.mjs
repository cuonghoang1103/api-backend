/**
 * IDE & đồ nghề dev — 1.7: Java và Spring Boot trên VS Code: chạy, gỡ lỗi, test (thêm 26/12/2026) + quiz 1.8.
 * Dự án mẫu book-api: mã ở ../../academy/fer202/noiSpring-ma.mjs (dùng chung với FER202 11.6), đã chạy thật.
 * Tên nút/lệnh đọc từ chính các extension (java-debug 0.59, java-test 0.45, spring-boot-dashboard 0.14, initializr 0.12, maven 0.45).
 * Lỗi chia số nguyên, giá trị biến tại điểm dừng, lỗi trùng cổng: kết quả thật, không bịa.
 */
import { java, bash, json, out, phim, bai, Q } from './_chung.mjs';
import { MA } from '../../academy/fer202/noiSpring-ma.mjs';

const P_GO_LOI = [
  ['Add or remove a breakpoint on this line', 'Thêm hoặc bỏ điểm dừng ở dòng này', 'F9', 'F9'],
  ['Start with the debugger / continue', 'Chạy có gỡ lỗi / chạy tiếp', 'F5', 'F5'],
  ['Run without the debugger', 'Chạy không gỡ lỗi', 'Ctrl+F5', '⌃F5'],
  ['Step over: run this line, stop at the next', 'Step over: chạy dòng này, dừng ở dòng sau', 'F10', 'F10'],
  ['Step into: enter the method being called', 'Step into: đi vào phương thức đang được gọi', 'F11', 'F11'],
  ['Step out: finish this method and return', 'Step out: chạy hết phương thức rồi quay ra', 'Shift+F11', '⇧F11'],
  ['Stop', 'Dừng hẳn', 'Shift+F5', '⇧F5'],
];
const TAO = bash(`
# open the terminal in the project folder (the one that contains pom.xml)
./mvnw spring-boot:run        # Windows: mvnw.cmd spring-boot:run
curl "http://localhost:8080/api/books?page=0&size=2"
`);
const LAUNCH = json(`
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "java",
      "name": "book-api",
      "request": "launch",
      "mainClass": "com.example.books.BookApiApplication",
      "projectName": "book-api",
      "args": "--server.port=8081",
      "envFile": "\${workspaceFolder}/.env"
    }
  ]
}
`);
const SAI = java(`
int totalPages = matched.size() / size;
return new PageResult<>(matched.subList(from, to), page, size, matched.size(), totalPages);
`);
const DUNG = java(`
int totalPages = (int) Math.ceil((double) matched.size() / size);
`);
const TEST_DO = out(`
com.example.books.BookServiceTest.lastPageHasOnlyTheRemainingBook <<< FAILURE!
org.opentest4j.AssertionFailedError:

expected: 3
 but was: 2
	at com.example.books.BookServiceTest.lastPageHasOnlyTheRemainingBook(BookServiceTest.java:16)
`);
const BIEN = out(`
keyword    = ""
page       = 0
size       = 2
wanted     = ""
matched    = ListN (size 5)
from       = 0
to         = 2
totalPages = 2        <- 5 books, 2 per page: this should be 3
`);
const CONG = out(`
APPLICATION FAILED TO START

Description:
Web server failed to start. Port 8080 was already in use.

Action:
Identify and stop the process that's listening on port 8080 or configure this application to listen on another port.
`);
const MVN = bash(`
./mvnw test                          # all tests
./mvnw test -Dtest=BookServiceTest   # one class
`);
const MVN_OUT = out(`
[INFO] Tests run: 2, Failures: 0, Errors: 0, Skipped: 0 -- in com.example.books.BookControllerTest
[INFO] Tests run: 2, Failures: 0, Errors: 0, Skipped: 0 -- in com.example.books.BookServiceTest
[INFO] BUILD SUCCESS
`);

const L7 = (en) => {
  const t = (a, b) => (en ? a : b);
  return `
<div class="${en ? 'ml-en' : 'ml-vi'}">
<span class="eyebrow">${t('Chapter 1 · Lesson 1.7 · For Java learners', 'Chương 1 · Bài 1.7 · Dành cho người học Java')}</span>
<h2>${t('Java and Spring Boot in VS Code: run, debug, test', 'Java và Spring Boot trên VS Code: chạy, gỡ lỗi, test')}</h2>
<p class="lead">${t(
    'You will run a small Spring Boot API, stop it in the middle of a request, look at the variables, find a real bug and prove the fix with a test. All of it without leaving VS Code.',
    'Bạn sẽ chạy một API Spring Boot nhỏ, cho nó dừng giữa một yêu cầu, xem giá trị các biến, tìm ra một lỗi thật rồi chứng minh đã sửa bằng test. Tất cả làm ngay trong VS Code.')}</p>
<h3>${t('Goals', 'Mục tiêu')}</h3>
<ul>
<li>${t('Run and stop a Spring Boot app in three ways, and know which one to use.', 'Chạy và tắt ứng dụng Spring Boot bằng ba cách, biết khi nào dùng cách nào.')}</li>
<li>${t('Use a breakpoint, Step Over, Step Into and the Variables panel.', 'Dùng điểm dừng, Step Over, Step Into và bảng Variables.')}</li>
<li>${t('Write a launch.json with a port and environment variables.', 'Viết launch.json có cổng và biến môi trường.')}</li>
<li>${t('Run one test or all tests, and read a failing test.', 'Chạy một test hoặc tất cả, và đọc được một test hỏng.')}</li>
</ul>
<p>${t('Before you start: JDK 21 and the two extension packs must be installed.', 'Trước khi bắt đầu: máy cần có JDK 21 và hai gói extension.')} ${bai('object-oriented-programming', 'pro192-cai-moi-truong-spring', t('How to install them', 'Cách cài'))}.</p>

<h2>${t('Prepare the sample project', 'Chuẩn bị dự án mẫu')}</h2>
<ol>
<li>${t('Command Palette → <code>Spring Initializr: Create a Maven Project...</code>', 'Command Palette → <code>Spring Initializr: Create a Maven Project...</code>')}</li>
<li>${t('Answer: a Spring Boot 4 version without SNAPSHOT, Java, group <code>com.example</code>, artifact <code>book-api</code>, Jar, Java 21, dependencies <strong>Spring Web</strong> and <strong>Validation</strong>.', 'Trả lời: một bản Spring Boot 4 không có chữ SNAPSHOT, Java, group <code>com.example</code>, artifact <code>book-api</code>, Jar, Java 21, thư viện <strong>Spring Web</strong> và <strong>Validation</strong>.')}</li>
<li>${t('Open the new folder. The folder you open must be the one that contains <code>pom.xml</code>, not its parent.', 'Mở thư mục vừa tạo. Phải mở đúng thư mục có <code>pom.xml</code>, không phải thư mục cha.')}</li>
<li>${t('Wait until the status bar says <code>Java: Ready</code>. The first time it downloads libraries.', 'Đợi thanh trạng thái báo <code>Java: Ready</code>. Lần đầu nó phải tải thư viện.')}</li>
<li>${t('Create the package <code>com.example.books</code>, move the main class into it, and add the files from', 'Tạo gói <code>com.example.books</code>, chuyển lớp chính vào đó, rồi thêm các file ở')} ${bai('front-end-web-development-with-react', 'fer202-11-6-json-server-sang-spring', t('FER202, lesson 11.6', 'bài 11.6 của khóa FER202'))}. ${t('The class we debug is below.', 'Lớp mà ta sẽ gỡ lỗi nằm ngay dưới đây.')}</li>
</ol>
<details><summary>${t('Main class', 'Lớp chính')}: BookApiApplication.java</summary>${java(MA.ung)}</details>
<details open><summary>BookService.java</summary>${java(MA.dichVu)}</details>

<h2>${t('Run the app', 'Chạy ứng dụng')}</h2>
<table>
<thead><tr><th>${t('Way', 'Cách')}</th><th>${t('How', 'Làm thế nào')}</th><th>${t('Good for', 'Hợp khi')}</th></tr></thead>
<tbody>
<tr><td>${t('Above <code>main</code>', 'Phía trên <code>main</code>')}</td><td>${t('Click <strong>Run</strong> or <strong>Debug</strong> above the method.', 'Bấm <strong>Run</strong> hoặc <strong>Debug</strong> ngay trên phương thức.')}</td><td>${t('one app, quick try', 'một ứng dụng, thử nhanh')}</td></tr>
<tr><td>Spring Boot Dashboard</td><td>${t('Open the Spring Boot icon on the left bar, then Run, Debug, Stop, Open In Browser.', 'Mở biểu tượng Spring Boot ở thanh bên trái, rồi Run, Debug, Stop, Open In Browser.')}</td><td>${t('daily work, several apps', 'làm việc hằng ngày, nhiều ứng dụng')}</td></tr>
<tr><td>${t('Terminal', 'Terminal')}</td><td><code>./mvnw spring-boot:run</code></td><td>${t('checking that it runs without VS Code', 'kiểm rằng nó chạy được khi không có VS Code')}</td></tr>
</tbody>
</table>
${TAO}
<p>${t('The line to look for is <code>Tomcat started on port 8080</code>. Stop with the red square, or Ctrl+C in the terminal. Closing the browser tab does not stop the server.', 'Dòng cần tìm là <code>Tomcat started on port 8080</code>. Tắt bằng ô vuông đỏ, hoặc Ctrl+C trong terminal. Đóng tab trình duyệt không tắt được máy chủ.')}</p>
<p>${t('The dashboard also lists every address of the app: choose <strong>Show All Endpoints</strong>. It is the fastest way to answer "did Spring see my controller?".', 'Dashboard còn liệt kê mọi địa chỉ của ứng dụng: chọn <strong>Show All Endpoints</strong>. Đây là cách nhanh nhất để trả lời câu "Spring có nhận controller của mình không?".')}</p>

<h2>${t('Debug: find a real bug', 'Gỡ lỗi: tìm một lỗi thật')}</h2>
<p>${t('Break the project on purpose. In <code>BookService.find</code>, replace the line that computes <code>totalPages</code>:', 'Cố ý làm hỏng dự án. Trong <code>BookService.find</code>, thay dòng tính <code>totalPages</code>:')}</p>
${SAI}
<p>${t('The page now says there are 2 pages. With 5 books and 2 per page there should be 3, so the last book can never be seen. Nothing crashes and no error appears. This is where a debugger helps.', 'Giờ trang báo có 2 trang. 5 cuốn sách, mỗi trang 2 cuốn thì phải là 3 trang, nên cuốn cuối không bao giờ được thấy. Không có gì sập, cũng không có thông báo lỗi. Đây là lúc cần trình gỡ lỗi.')}</p>
<ol>
<li>${t('Click left of the line number at <code>return new PageResult…</code>. A red dot appears: a <strong>breakpoint</strong>.', 'Bấm bên trái số dòng ở <code>return new PageResult…</code>. Hiện chấm đỏ: đó là <strong>điểm dừng (breakpoint)</strong>.')}</li>
<li>${t('Start with <strong>Debug</strong>, not Run. With Run, breakpoints are ignored.', 'Khởi động bằng <strong>Debug</strong>, không phải Run. Chạy bằng Run thì điểm dừng bị bỏ qua.')}</li>
<li>${t('Open <code>http://localhost:8080/api/books?page=0&amp;size=2</code>. The browser waits: your code is paused.', 'Mở <code>http://localhost:8080/api/books?page=0&amp;size=2</code>. Trình duyệt đứng chờ: mã của bạn đang tạm dừng.')}</li>
<li>${t('Read the <strong>Variables</strong> panel:', 'Đọc bảng <strong>Variables</strong>:')}</li>
</ol>
${BIEN}
<ol start="5">
<li>${t('In <strong>Watch</strong>, add <code>matched.size() / size</code>, then <code>(double) matched.size() / size</code>. The first gives 2, the second 2.5: dividing two integers drops the remainder.', 'Trong <strong>Watch</strong>, thêm <code>matched.size() / size</code> rồi <code>(double) matched.size() / size</code>. Cái đầu ra 2, cái sau ra 2.5: chia hai số nguyên thì phần dư bị bỏ.')}</li>
<li>${t('Look at <strong>Call Stack</strong>: <code>BookService.find</code> was called by <code>BookController.list</code>. Click a line to jump there. Skip the long Spring part below.', 'Xem <strong>Call Stack</strong>: <code>BookService.find</code> được gọi từ <code>BookController.list</code>. Bấm vào một dòng để nhảy tới đó. Phần dài của Spring bên dưới thì bỏ qua.')}</li>
<li>${t('Press F5 to let the request finish, put the correct line back, restart:', 'Bấm F5 cho yêu cầu chạy hết, trả lại dòng đúng rồi khởi động lại:')}</li>
</ol>
${DUNG}
${phim(P_GO_LOI, !en)}
<p>${t('On a Mac, F11 may show the desktop instead. Use the buttons on the debug bar, or change that shortcut in System Settings.', 'Trên Mac, F11 có thể hiện màn hình nền. Hãy dùng các nút trên thanh gỡ lỗi, hoặc đổi phím đó trong System Settings.')}</p>
<p><strong>${t('Conditional breakpoint.', 'Điểm dừng có điều kiện.')}</strong> ${t('Right-click the red dot → Edit Breakpoint → <code>page == 2</code>. It stops only on the page you care about.', 'Bấm phải chấm đỏ → Edit Breakpoint → <code>page == 2</code>. Chương trình chỉ dừng ở đúng trang bạn quan tâm.')}</p>
<p><strong>Hot Code Replace.</strong> ${t('While debugging you can change the inside of a method and press the lightning button to load it without a restart. By default it is manual. Adding a method, a field or an annotation still needs a restart.', 'Đang gỡ lỗi, bạn sửa phần bên trong một phương thức rồi bấm nút tia sét để nạp mà không phải khởi động lại. Mặc định là bấm tay. Thêm phương thức, thêm trường hay thêm annotation thì vẫn phải khởi động lại.')}</p>
<p>${t('For the method behind debugging, see', 'Muốn học phương pháp gỡ lỗi bài bản hơn, xem')} <a href="/courses/debug-co-phuong-phap">${t('the debugging course', 'khóa Debug có phương pháp')}</a>.</p>

<h2>${t('launch.json: save how the app starts', 'launch.json: lưu cách khởi động')}</h2>
<p>${t('Run and Debug panel → <strong>create a launch.json file</strong> → Java. Then edit:', 'Bảng Run and Debug → <strong>create a launch.json file</strong> → Java. Rồi sửa:')}</p>
${LAUNCH}
<ul>
<li><code>mainClass</code>: ${t('the class with <code>main</code>, with its package.', 'lớp có <code>main</code>, kèm tên gói.')}</li>
<li><code>args</code>: ${t('goes to the program. Here it changes the port.', 'đưa vào chương trình. Ở đây là đổi cổng.')} <code>vmArgs</code> ${t('goes to the JVM, for example <code>-Xmx512m</code>.', 'thì đưa vào JVM, ví dụ <code>-Xmx512m</code>.')}</li>
<li><code>envFile</code>: ${t('reads environment variables from a file. Put passwords there, add <code>.env</code> to <code>.gitignore</code>, and never write a password in launch.json. The file must exist; remove this line if you do not need it.', 'đọc biến môi trường từ một file. Mật khẩu để ở đó, thêm <code>.env</code> vào <code>.gitignore</code>, đừng bao giờ viết mật khẩu trong launch.json. File phải có thật; không cần thì bỏ dòng này đi.')}</li>
</ul>

<h2>${t('Test', 'Test')}</h2>
${java(MA.testDichVu)}
<p>${t('Click the icon left of a test, or open the <strong>Testing</strong> panel (the flask). Right-click a test to debug it: it stops at your breakpoint without starting the whole server. With the bug still inside, the first test says:', 'Bấm biểu tượng bên trái một test, hoặc mở bảng <strong>Testing</strong> (hình bình thí nghiệm). Bấm phải vào test để gỡ lỗi nó: chương trình dừng ở điểm dừng mà không cần bật cả máy chủ. Khi lỗi còn nguyên, test đầu tiên báo:')}</p>
${TEST_DO}
<p>${t('Read it in this order: the <strong>name</strong> of the test, <strong>expected</strong> and <strong>but was</strong>, then the first line that belongs to <strong>your</strong> code (<code>BookServiceTest.java:16</code>).', 'Đọc theo thứ tự: <strong>tên</strong> test, <strong>expected</strong> (mong đợi) và <strong>but was</strong> (thực tế), rồi dòng đầu tiên thuộc mã <strong>của bạn</strong> (<code>BookServiceTest.java:16</code>).')}</p>
<p>${t('Before you commit, run the tests in the terminal too. That is what the team server will do.', 'Trước khi commit, chạy test ở terminal nữa. Máy chủ của nhóm sẽ làm đúng như vậy.')}</p>
${MVN}
${MVN_OUT}

<h2>Maven</h2>
<p>${t('The <strong>Maven</strong> section in the Explorer runs the same commands with the mouse, through <code>Maven: Execute Commands...</code>. You need four of them:', 'Mục <strong>Maven</strong> trong Explorer chạy các lệnh đó bằng chuột, qua <code>Maven: Execute Commands...</code>. Bạn chỉ cần bốn lệnh:')} <code>clean</code> ${t('(delete old output)', '(xóa kết quả cũ)')}, <code>compile</code>, <code>test</code>, <code>package</code> ${t('(make the .jar)', '(đóng gói .jar)')}. ${t('After editing <code>pom.xml</code>, accept when VS Code asks to synchronise the Java configuration, or new libraries stay red.', 'Sửa <code>pom.xml</code> xong, hãy đồng ý khi VS Code hỏi đồng bộ cấu hình Java, nếu không thư viện mới vẫn bị gạch đỏ.')}</p>

<h2>${t('Common mistakes', 'Lỗi hay gặp')}</h2>
${CONG}
<table>
<thead><tr><th>${t('What you see', 'Bạn thấy')}</th><th>${t('What to do', 'Cách xử lý')}</th></tr></thead>
<tbody>
<tr><td>Port 8080 was already in use</td><td>${t('An old run is still alive. Stop it in the dashboard or its terminal. If another program needs 8080, start yours with <code>--server.port=8081</code>.', 'Lần chạy cũ vẫn còn sống. Tắt nó trong dashboard hoặc ở terminal của nó. Nếu chương trình khác cần 8080, chạy ứng dụng của bạn với <code>--server.port=8081</code>.')}</td></tr>
<tr><td>${t('The breakpoint is never hit', 'Điểm dừng không bao giờ dừng')}</td><td>${t('You used Run, or that line is not executed. Put a breakpoint on the first line of the controller method to find out.', 'Bạn đã chạy bằng Run, hoặc dòng đó không được chạy tới. Đặt điểm dừng ở dòng đầu của phương thức trong controller để biết.')}</td></tr>
<tr><td>${t('No Run button above <code>main</code>', 'Không có nút Run trên <code>main</code>')}</td><td>${t('Java is not Ready yet, or you opened the parent folder.', 'Java chưa Ready, hoặc bạn mở nhầm thư mục cha.')}</td></tr>
<tr><td>${t('404 for your new address', 'Địa chỉ mới của bạn trả 404')}</td><td>${t('Not restarted, or the class is outside the package of the main class, so Spring never looks at it.', 'Chưa khởi động lại, hoặc lớp nằm ngoài gói của lớp chính nên Spring không quét tới.')}</td></tr>
<tr><td>${t('Red code in VS Code, but <code>./mvnw test</code> passes', 'VS Code gạch đỏ nhưng <code>./mvnw test</code> vẫn đạt')}</td><td>${t('The editor is out of date: <code>Java: Clean Java Language Server Workspace</code>.', 'Trình soạn thảo bị cũ: chạy <code>Java: Clean Java Language Server Workspace</code>.')}</td></tr>
<tr><td>${t('Two sets of Run buttons or duplicate suggestions', 'Có hai bộ nút Run hoặc gợi ý bị lặp')}</td><td>${t('Two Java extensions are fighting. Keep the Extension Pack for Java and disable other Java language extensions for this workspace.', 'Hai extension Java đang tranh nhau. Giữ Extension Pack for Java, tắt các extension ngôn ngữ Java khác cho dự án này.')}</td></tr>
</tbody>
</table>

<h2>${t('Your turn', 'Tự làm')}</h2>
<ol>
<li>${t('Repeat the bug hunt above without looking at the steps.', 'Làm lại phần tìm lỗi ở trên mà không nhìn các bước.')}</li>
<li>${t('Set a breakpoint in <code>create</code> and send a title that already exists. Which line decides that it is a duplicate? Which value does <code>exists</code> have?', 'Đặt điểm dừng trong <code>create</code> rồi gửi một tên sách đã có. Dòng nào quyết định đó là trùng? <code>exists</code> mang giá trị gì?')}</li>
<li>${t('Add a test: searching for a word that no book contains returns an empty list and 0 pages.', 'Viết thêm một test: tìm một từ không có trong cuốn nào thì trả danh sách rỗng và 0 trang.')}
<details><summary>${t('Hint', 'Gợi ý')}</summary><p>${t('Call <code>service.find("zzz", 0, 2)</code>. AssertJ has <code>isEmpty()</code> and <code>isZero()</code>.', 'Gọi <code>service.find("zzz", 0, 2)</code>. AssertJ có <code>isEmpty()</code> và <code>isZero()</code>.')}</p></details></li>
<li>${t('Start two copies of the app at once, on ports 8080 and 8081.', 'Chạy hai bản của ứng dụng cùng lúc, ở cổng 8080 và 8081.')}
<details><summary>${t('Hint', 'Gợi ý')}</summary><p>${t('Two entries in launch.json with different <code>args</code>.', 'Hai mục trong launch.json với <code>args</code> khác nhau.')}</p></details></li>
<li><strong>${t('In your own project', 'Trong dự án của bạn')}</strong> ${t('(requirements only): prepare a launch.json so that a teammate can press F5 and get a running app with no password in the repository. Then choose one address of your API, stop inside its service and write down the value of three variables.', '(chỉ nêu yêu cầu): chuẩn bị một launch.json để bạn cùng nhóm bấm F5 là ứng dụng chạy, trong kho mã không có mật khẩu nào. Sau đó chọn một địa chỉ của API, dừng lại bên trong service của nó và ghi ra giá trị của ba biến.')}
<details><summary>${t('Hint', 'Gợi ý')}</summary><p>${t('Commit a <code>.env.example</code> with empty values. Look for the service through Show All Endpoints, then F12 from the controller.', 'Commit một file <code>.env.example</code> để trống giá trị. Tìm service bằng Show All Endpoints, rồi F12 từ controller.')}</p></details></li>
</ol>
<p>${bai('ide-va-do-nghe-dev', 'ide-1-8-java-spring-quiz', t('Take the quiz for this lesson', 'Làm bài kiểm tra của bài này'))}.</p>
<p><em>${t(
    'Checked on 26 December 2026 with Spring Boot 4.2.1 and OpenJDK 21.0.9: the program, the tests, the bug, the port error and the values at the breakpoint are real results (tests with Maven, breakpoint with the JDK debugger). Button and command names come from Debugger for Java 0.59, Test Runner for Java 0.45, Spring Boot Dashboard 0.14, Spring Initializr 0.12 and Maven for Java 0.45; newer versions may rename them.',
    'Đã kiểm ngày 26/12/2026 với Spring Boot 4.2.1 và OpenJDK 21.0.9: chương trình, test, lỗi, thông báo trùng cổng và giá trị tại điểm dừng đều là kết quả thật (test chạy bằng Maven, điểm dừng chạy bằng trình gỡ lỗi của JDK). Tên nút và lệnh lấy từ Debugger for Java 0.59, Test Runner for Java 0.45, Spring Boot Dashboard 0.14, Spring Initializr 0.12 và Maven for Java 0.45; bản mới hơn có thể đổi tên.')}</em></p>
</div>
`;
};

const QUIZ = [
  Q('ide-1b-1', 'You set a breakpoint, but the request finishes without stopping. What do you check first?|||Bạn đã đặt điểm dừng nhưng yêu cầu chạy xong mà không dừng. Kiểm gì trước?', ['Whether you launched with Debug|||Bạn có chạy bằng Debug không', 'Whether the browser is up to date|||Trình duyệt đã cập nhật chưa', 'Whether the project includes a debug dependency|||Dự án có khai báo dependency cho debug không', 'Whether the port is 8080|||Cổng có phải 8080 không'], 0, 'EN: Run ignores breakpoints. If it was Debug, check that the line is really executed.|||VI: Run bỏ qua điểm dừng. Nếu đã dùng Debug, kiểm xem dòng đó có thật sự được chạy không.'),
  Q('ide-1b-2', 'matched.size() is 5 and size is 2. What is matched.size() / size in Java?|||matched.size() là 5, size là 2. Trong Java, matched.size() / size bằng mấy?', ['2.5', '3', '2', 'An error|||Báo lỗi'], 2, 'EN: Two integers give an integer; the remainder is dropped. Convert to double before dividing, then round up.|||VI: Hai số nguyên chia ra số nguyên, phần dư bị bỏ. Đổi sang double trước khi chia rồi làm tròn lên.'),
  Q('ide-1b-3', 'You are stopped at a line that calls service.find(…) and want to see what happens inside find. Which key?|||Bạn đang dừng ở dòng gọi service.find(…) và muốn xem bên trong find. Bấm phím nào?', ['F10 (Step Over)', 'F11 (Step Into)', 'Shift+F11 (Step Out)', 'F5 (Continue)'], 1, 'EN: Step Into enters the method. Step Over runs it as one step.|||VI: Step Into đi vào phương thức. Step Over chạy cả phương thức như một bước.'),
  Q('ide-1b-4', '"Port 8080 was already in use". What is the usual reason while learning?|||"Port 8080 was already in use". Khi đang học, nguyên nhân thường gặp nhất là gì?', ['The browser still holds the port after a request|||Trình duyệt vẫn giữ cổng sau khi gửi request', 'A previous run is still listening|||Lần chạy trước vẫn đang nghe trên cổng đó', 'Two controllers map the same URL|||Hai controller cùng nhận một URL', 'The firewall is on|||Tường lửa đang bật'], 1, 'EN: Stop the old run in the dashboard or its terminal. Closing the browser does not stop it.|||VI: Tắt lần chạy cũ trong dashboard hoặc terminal. Đóng trình duyệt không tắt được nó.'),
  Q('ide-1b-5', 'Where does the database password belong when the team shares launch.json?|||Nhóm dùng chung launch.json thì mật khẩu cơ sở dữ liệu để ở đâu?', ['In launch.json, under env|||Trong launch.json, mục env', 'In application.properties, committed|||Trong application.properties, commit lên', 'In a Git-ignored file loaded via envFile|||Trong file Git bỏ qua, nạp qua envFile', 'In a shared profile under src/main/resources|||Trong profile dùng chung ở src/main/resources'], 2, 'EN: launch.json is committed, so everything in it is public to the team and stays in history.|||VI: launch.json được commit, nên mọi thứ trong đó cả nhóm đều thấy và nằm lại trong lịch sử.'),
  Q('ide-1b-6', 'A test prints "expected: 3 but was: 2". What does 2 mean?|||Test in "expected: 3 but was: 2". Số 2 là gì?', ['The actual value returned by the code|||Giá trị thực tế mà mã trả về', 'The value the test wants|||Giá trị test mong muốn', 'The number of failed tests|||Số test hỏng', 'The line where the assertion failed|||Dòng có assertion thất bại'], 0, 'EN: expected is what the test wants, but was is what happened.|||VI: expected là điều test mong, but was là điều đã xảy ra.'),
  Q('ide-1b-7', 'VS Code still flags missing imports after a Maven reload, but ./mvnw clean test passes with the same JDK. How do you rebuild the editor\'s Java workspace?|||VS Code vẫn báo thiếu import sau khi reload Maven, nhưng ./mvnw clean test đạt với cùng JDK. Làm sao dựng lại Java workspace của editor?', ['Run Maven clean again from the terminal|||Chạy lại Maven clean trong terminal', 'Change the Java runtime for the test launch|||Đổi Java runtime cho cấu hình chạy test', 'Delete the project\'s generated class files|||Xoá các file class do dự án sinh ra', 'Run Clean Java Language Server Workspace|||Chạy Clean Java Language Server Workspace'], 3, 'EN: Maven compiled the real code, so the editor’s picture is out of date.|||VI: Maven đã biên dịch mã thật, nên phần bị cũ là hình ảnh trong trình soạn thảo.'),
  Q('ide-1b-8', 'You added a new controller, restarted, and still get 404. Which check is fastest?|||Bạn thêm controller mới, đã khởi động lại mà vẫn 404. Kiểm cách nào nhanh nhất?', ['Check the startup logs for dependency download errors|||Xem log khởi động để tìm lỗi tải dependency', 'Check the registered endpoints in the dashboard|||Xem endpoint đã đăng ký trên dashboard', 'Check the Java extension\'s version against the JDK|||Đối chiếu phiên bản extension Java với JDK', 'Change the port|||Đổi cổng'], 1, 'EN: If the address is not listed, Spring never saw the class; look at its package and annotation.|||VI: Nếu địa chỉ không có trong danh sách thì Spring chưa thấy lớp đó; xem lại gói và annotation.'),
];
const L8 = (en) => `
<div class="${en ? 'ml-en' : 'ml-vi'}">
<h2>${en ? 'Java and Spring Boot in VS Code: check yourself' : 'Java và Spring Boot trên VS Code: tự kiểm tra'}</h2>
<p class="lead">${en ? 'Eight situations you will meet in the first week with a Spring Boot project.' : 'Tám tình huống bạn sẽ gặp ngay tuần đầu làm dự án Spring Boot.'}</p>
</div>
`;

export default [
  { title: '1.7 — Java and Spring Boot in VS Code: run, debug, test|||1.7 — Java và Spring Boot trên VS Code: chạy, gỡ lỗi, test', slug: 'ide-1-7-java-spring-vscode', type: 'LESSON', isFreePreview: true, description: 'Chạy API Spring Boot, dừng giữa một yêu cầu để xem biến, tìm một lỗi chia số nguyên thật, viết launch.json có cổng và biến môi trường, chạy test và Maven. Có lỗi hay gặp và bài tự làm.', content: L7(true) + L7(false) },
  { title: '1.8 — Quiz: Java and Spring Boot in VS Code|||1.8 — Kiểm tra: Java và Spring Boot trên VS Code', slug: 'ide-1-8-java-spring-quiz', type: 'QUIZ', isFreePreview: true, description: 'Tám câu tình huống về điểm dừng, cổng, launch.json, đọc test hỏng và Spring Boot Dashboard.', content: L8(true) + L8(false), quiz: { timeLimitSeconds: 720, questions: QUIZ } },
];
