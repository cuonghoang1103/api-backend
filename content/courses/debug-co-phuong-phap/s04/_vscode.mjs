/**
 * Chương 4 trên VS Code (26/12/2026): mỗi bài 4.1–4.6 có thêm một khối "Làm trên VS Code", chèn ngay trước phần thực hành.
 * Căn cứ: extension Debugger for Java 0.59 và Language Support for Java 1.55 đang cài trên máy soạn (package.json, package.nls.json và
 * khai báo khả năng của java-debug core 0.53.2). Không chụp được giao diện VS Code nên bài không có ảnh; output lấy từ jdb (JDK 21.0.9)
 * trên tệp LoanReport.java chạy thật. Cách cài và chạy cơ bản nằm ở ide-1-7-java-spring-vscode, không nhắc lại ở đây.
 */
const esc = (s) => s.trim().replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const pre = (lang, s) => `<pre><code class="language-${lang}">${esc(s)}</code></pre>`;
const out = (s) => `<div class="out">${esc(s)}</div>`;
const bang = (dau, hang) => `<div class="table-wrap"><table>
<thead><tr>${dau.map((x) => `<th>${x}</th>`).join('')}</tr></thead>
<tbody>
${hang.map((h) => `<tr>${h.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('\n')}
</tbody>
</table></div>`;
const ds = (m, the = 'ul') => `<${the}>\n${m.map((x) => `<li>${x}</li>`).join('\n')}\n</${the}>`;
const IDE = '/courses/ide-va-do-nghe-dev/learn?lessonSlug=ide-1-7-java-spring-vscode';
const dbg = (s) => `/courses/debug-co-phuong-phap/learn?lessonSlug=${s}`;

const MA = `
package gym;

import java.util.List;

public class LoanReport {
    record Loan(int id, String member, int daysLate, String note) {
    }

    static class Card {
        int points = 10;

        void minus(int n) {
            points = points - n;
        }
    }

    static final List<Loan> LOANS = List.of(
            new Loan(1, "SE0001", 0, "new"),
            new Loan(2, "SE0002", 14, "cover torn"),
            new Loan(3, "se0002 ", 3, null),
            new Loan(4, "SE0003", 10, "ok"));

    /** 10,000 for every started week. */
    static int fine(Loan loan) {
        int weeks = loan.daysLate() / 7;
        return weeks * 10_000;
    }

    static void returnLate(Card card, Loan loan) {
        card.minus(1);
        writeHistory(card, loan);
    }

    static void writeHistory(Card card, Loan loan) {
        card.minus(1);
    }

    static long countNotes() {
        try {
            return LOANS.stream().filter(l -> l.note().length() > 0).count();
        } catch (Exception e) {
            return 0;
        }
    }

    static long countMembers() {
        return LOANS.stream().map(l -> l.member()).distinct().count();
    }

    public static void main(String[] args) {
        for (Loan loan : LOANS) {
            System.out.println("loan " + loan.id() + " fine " + fine(loan));
        }
        Card card = new Card();
        returnLate(card, LOANS.get(3));
        System.out.println("points " + card.points + " (expected 9)");
        System.out.println("notes " + countNotes() + " (expected 3)");
        System.out.println("members " + countMembers() + " (expected 3)");
    }
}`;

const B41 = (t) => `
<h3>${t('Do the same in VS Code', 'Làm tương tự trên VS Code')}</h3>
<p>${t(
    `VS Code uses the same JVM debug protocol, so every idea above still works. Only the buttons differ. Installing and starting a Spring Boot app is in <a href="${IDE}">lesson 1.7 of the IDE course</a>.`,
    `VS Code dùng cùng giao thức gỡ lỗi của JVM nên mọi ý ở trên vẫn đúng. Chỉ khác nút bấm. Cách cài và chạy ứng dụng Spring Boot nằm ở <a href="${IDE}">bài 1.7 của khóa IDE</a>.`)}</p>
${bang(['IntelliJ', t('VS Code (Windows and Linux; on a Mac use the same F-keys, with <kbd>fn</kbd> if needed)', 'VS Code (Windows, Linux; trên Mac dùng cùng phím F, thêm <kbd>fn</kbd> nếu cần)')], [
    [t('Debug run', 'Chạy debug'), t('<kbd>F5</kbd>, or the small <em>Debug</em> link above <code>main</code>', '<kbd>F5</kbd>, hoặc chữ <em>Debug</em> nhỏ phía trên <code>main</code>')],
    [t('Breakpoint', 'Đặt breakpoint'), t('<kbd>F9</kbd>, or click left of the line number', '<kbd>F9</kbd>, hoặc bấm vào lề trái số dòng')],
    ['Step over / into / out', '<kbd>F10</kbd> / <kbd>F11</kbd> / <kbd>Shift+F11</kbd>'],
    ['Resume', '<kbd>F5</kbd>'],
    ['Frames', t('<em>Call Stack</em> in the Run and Debug panel', '<em>Call Stack</em> trong khung Run and Debug')],
    ['Variables, Watches', t('<em>Variables</em>, <em>Watch</em> in the same panel', '<em>Variables</em>, <em>Watch</em> trong cùng khung')],
    ['Evaluate Expression', t('type the expression in the <em>Debug Console</em>, or select it, right-click, <em>Evaluate in Debug Console</em>', 'gõ biểu thức vào <em>Debug Console</em>, hoặc bôi đen, bấm chuột phải, chọn <em>Evaluate in Debug Console</em>')],
    ['Set Value', t('double-click the value in <em>Variables</em>', 'bấm đúp vào giá trị trong <em>Variables</em>')],
    ['Run to cursor', t('right-click the line, <em>Run to Cursor</em>', 'bấm chuột phải vào dòng, chọn <em>Run to Cursor</em>')],
    [t('Hide library frames', 'Ẩn frame của thư viện'), t('add <code>"stepFilters": { "skipClasses": ["$JDK", "$Libraries"] }</code> to <code>launch.json</code>: stepping skips them, the list still shows them', 'thêm <code>"stepFilters": { "skipClasses": ["$JDK", "$Libraries"] }</code> vào <code>launch.json</code>: khi bước, VS Code bỏ qua chúng; danh sách frame thì vẫn hiện')],
  ])}
<h4>${t('Warm-up without Spring or a database', 'Khởi động, không cần Spring hay cơ sở dữ liệu')}</h4>
<p>${t('Create a folder <code>debug-gym</code> and save this file as <code>src/gym/LoanReport.java</code>. It has four bugs. Lessons 4.2 and 4.3 use the same file.', 'Tạo thư mục <code>debug-gym</code> và lưu tệp này thành <code>src/gym/LoanReport.java</code>. Tệp có bốn lỗi. Bài 4.2 và 4.3 dùng lại chính tệp này.')}</p>
${pre('java', MA)}
<p>${t('Run it. This is the real output with Java 21:', 'Chạy tệp. Đây là output thật với Java 21:')}</p>
${out(`loan 1 fine 0
loan 2 fine 20000
loan 3 fine 0
loan 4 fine 10000
points 8 (expected 9)
notes 0 (expected 3)
members 4 (expected 3)`)}
<p>${t('Loan 4 is 10 days late. The comment says "every started week", so 10 days is 2 weeks and the fine should be 20,000.', 'Lượt mượn 4 trễ 10 ngày. Chú thích ghi "mỗi tuần đã bắt đầu", nên 10 ngày tính là 2 tuần và tiền phạt phải là 20.000.')}</p>
${ds([
    t('Put a breakpoint on <code>return weeks * 10_000;</code> and press <kbd>F5</kbd>.', 'Đặt breakpoint ở <code>return weeks * 10_000;</code> rồi bấm <kbd>F5</kbd>.'),
    t('Press <kbd>F5</kbd> until <code>loan</code> is number 4. Read <code>weeks</code> in <em>Variables</em>.', 'Bấm <kbd>F5</kbd> tới khi <code>loan</code> là số 4. Đọc <code>weeks</code> trong <em>Variables</em>.'),
    t('In the <em>Debug Console</em> type <code>loan.daysLate()</code>, then <code>(loan.daysLate() + 6) / 7</code>.', 'Trong <em>Debug Console</em> gõ <code>loan.daysLate()</code>, rồi <code>(loan.daysLate() + 6) / 7</code>.'),
  ], 'ol')}
<p>${t('The same three steps in <code>jdb</code> gave:', 'Ba bước đó làm bằng <code>jdb</code> cho kết quả:')}</p>
${out(`Local variables:
weeks = 1
 loan.daysLate() = 10
 (loan.daysLate() + 6) / 7 = 2`)}
<p>${t('You have proved the fix before editing: round up, do not round down. Correct the line, run again, and check loans 3 and 4.', 'Bạn đã chứng minh cách sửa trước khi sửa: phải làm tròn lên, không làm tròn xuống. Sửa dòng đó, chạy lại, rồi kiểm lượt mượn 3 và 4.')}</p>
<p>${t('For an external Tomcat, start it with <code>jpda start</code> as above and use the <em>attach</em> configuration of', 'Với Tomcat cài riêng, khởi động bằng <code>jpda start</code> như trên rồi dùng cấu hình <em>attach</em> ở')} <a href="${dbg('dbg-4-5-remote-jvm')}">${t('lesson 4.5', 'bài 4.5')}</a>, ${t('with port 8000.', 'với cổng 8000.')}</p>
`;

const B42 = (t) => `
<h3>${t('Do the same in VS Code', 'Làm tương tự trên VS Code')}</h3>
<p>${t('Right-click a breakpoint and choose <em>Edit Breakpoint</em>. The list in the box switches between the first three kinds below.', 'Bấm chuột phải vào breakpoint, chọn <em>Edit Breakpoint</em>. Danh sách trong ô cho đổi giữa ba loại đầu của bảng.')}</p>
${bang(['IntelliJ', 'VS Code'], [
    ['Condition', t('<em>Expression</em>, for example <code>loan.id() == 4</code>', '<em>Expression</em>, ví dụ <code>loan.id() == 4</code>')],
    ['Pass count', t('<em>Hit Count</em>, for example <code>3</code>', '<em>Hit Count</em>, ví dụ <code>3</code>')],
    ['Evaluate and log', t('<em>Log Message</em> (a logpoint): <code>loan {loan.id()} late {loan.daysLate()}</code>. The parts in braces are evaluated.', '<em>Log Message</em> (logpoint): <code>loan {loan.id()} late {loan.daysLate()}</code>. Phần trong ngoặc nhọn được tính ra giá trị.')],
    [t('Suspend: Thread or All', 'Suspend: Thread hay All'), t('VS Code stops only the thread that hit. To stop all, set <code>"java.debug.settings.suspendAllThreads": true</code> and start a new debug session. This is the opposite of IntelliJ\'s default.', 'VS Code chỉ dừng luồng chạm vào. Muốn dừng hết, đặt <code>"java.debug.settings.suspendAllThreads": true</code> rồi mở phiên debug mới. Mặc định này ngược với IntelliJ.')],
    ['Field watchpoint', t('stop once where the object exists, find the field in <em>Variables</em>, right-click, <em>Break on Value Change</em>', 'dừng một lần ở chỗ đã có đối tượng, tìm trường trong <em>Variables</em>, bấm chuột phải, chọn <em>Break on Value Change</em>')],
    ['Exception breakpoint', t('tick <em>Caught Exceptions</em> or <em>Uncaught Exceptions</em> in the <em>Breakpoints</em> list. To keep only one type, run the command <em>Manage Java Breakpoint Exception Types</em>. To ignore library code, fill <code>java.debug.settings.exceptionBreakpoint.skipClasses</code>.', 'đánh dấu <em>Caught Exceptions</em> hoặc <em>Uncaught Exceptions</em> trong danh sách <em>Breakpoints</em>. Muốn giữ một loại, chạy lệnh <em>Manage Java Breakpoint Exception Types</em>. Muốn bỏ qua mã thư viện, điền <code>java.debug.settings.exceptionBreakpoint.skipClasses</code>.')],
    ['Method breakpoint', t('<em>Function Breakpoint</em> (the + in the list). Same cost warning: a line breakpoint is better.', '<em>Function Breakpoint</em> (dấu + trong danh sách). Cũng chậm như đã đo ở trên: nên dùng breakpoint theo dòng.')],
  ])}
<h4>${t('Try it on LoanReport.java', 'Thử trên LoanReport.java')}</h4>
<p>${t(`The file is in <a href="${dbg('dbg-4-1-co-ban')}">lesson 4.1</a>.`, `Tệp này ở <a href="${dbg('dbg-4-1-co-ban')}">bài 4.1</a>.`)} <strong>${t('Bug: points is 8, expected 9.', 'Lỗi: points là 8, đúng ra là 9.')}</strong> ${t('Stop on <code>returnLate(card, LOANS.get(3));</code>, open <code>card</code>, choose <em>Break on Value Change</em> on <code>points</code>, press <kbd>F5</kbd> and read the <em>Call Stack</em> at each stop. The two stops, taken with <code>jdb</code>:', 'Dừng ở <code>returnLate(card, LOANS.get(3));</code>, mở <code>card</code>, chọn <em>Break on Value Change</em> cho <code>points</code>, bấm <kbd>F5</kbd> và đọc <em>Call Stack</em> ở mỗi lần dừng. Hai lần dừng, lấy bằng <code>jdb</code>:')}</p>
${out(`Field (gym.LoanReport$Card.points) is 10, will be 9
  [1] gym.LoanReport$Card.minus (LoanReport.java:13)
  [2] gym.LoanReport.returnLate (LoanReport.java:30)

Field (gym.LoanReport$Card.points) is 9, will be 8
  [1] gym.LoanReport$Card.minus (LoanReport.java:13)
  [2] gym.LoanReport.writeHistory (LoanReport.java:35)
  [3] gym.LoanReport.returnLate (LoanReport.java:31)`)}
<p>${t('Two different callers take a point. <code>writeHistory</code> should only write history.', 'Hai nơi khác nhau cùng trừ điểm. <code>writeHistory</code> chỉ nên ghi lịch sử.')}</p>
<p><strong>${t('Bug: notes is 0, expected 3.', 'Lỗi: notes là 0, đúng ra là 3.')}</strong> ${t('Tick <em>Caught Exceptions</em> and run. The program stops where the exception is thrown:', 'Đánh dấu <em>Caught Exceptions</em> rồi chạy. Chương trình dừng đúng chỗ ném ngoại lệ:')}</p>
${out(`Exception occurred: java.lang.NullPointerException (to be caught at: gym.LoanReport.countNotes(), line=41 bci=24)
40                return LOANS.stream().filter(l -> l.note().length() > 0).count();`)}
<p>${t('Loan 3 has no note. Check for <code>null</code> and remove the <code>catch</code> that hid the problem.', 'Lượt mượn 3 không có ghi chú. Hãy kiểm <code>null</code> và bỏ khối <code>catch</code> đã giấu lỗi.')}</p>
`;

const B43 = (t) => `
<h3>${t('Do the same in VS Code', 'Làm tương tự trên VS Code')}</h3>
${bang(['IntelliJ', 'VS Code'], [
    [t('Choose Line or λ in the gutter', 'Chọn Line hoặc λ ở lề'), t('put the cursor inside the lambda and use <em>Run &gt; New Breakpoint &gt; Inline Breakpoint</em> (<kbd>Shift+F9</kbd>)', 'đặt con trỏ vào trong lambda rồi dùng <em>Run &gt; New Breakpoint &gt; Inline Breakpoint</em> (<kbd>Shift+F9</kbd>)')],
    ['Trace Current Stream Chain', t('not available. Evaluate each part of the chain in the <em>Debug Console</em>, or use the <code>peek</code> counters shown above.', 'không có. Hãy tính từng phần của chuỗi trong <em>Debug Console</em>, hoặc dùng cách đếm bằng <code>peek</code> ở trên.')],
    ['HotSwap', t('save the file while debugging, then press <em>Hot Code Replace</em> (the lightning icon). The setting <code>java.debug.settings.hotCodeReplace</code> is <code>manual</code> by default; <code>auto</code> does it at every save. Auto build must stay on.', 'lưu tệp khi đang debug, rồi bấm <em>Hot Code Replace</em> (biểu tượng tia sét). Cài đặt <code>java.debug.settings.hotCodeReplace</code> mặc định là <code>manual</code>; đặt <code>auto</code> thì mỗi lần lưu là thay. Phải để auto build bật.')],
    ['Reset Frame', t('right-click the frame in <em>Call Stack</em>, <em>Restart Frame</em>', 'bấm chuột phải vào frame trong <em>Call Stack</em>, chọn <em>Restart Frame</em>')],
    ['Force Return', t('not available. Set the variable that decides the branch in <em>Variables</em>, or write a test with a mock.', 'không có. Hãy sửa biến quyết định nhánh trong <em>Variables</em>, hoặc viết test với mock.')
      + ` (<a href="/courses/spring-boot/learn?lessonSlug=sb-11-2-mockito">Spring Boot 11.2</a>)`],
  ])}
<h4>${t('Try it on LoanReport.java', 'Thử trên LoanReport.java')}</h4>
<p>${t('Stop on the line that prints the fine inside <code>main</code>. Change <code>loan.daysLate() / 7</code> to <code>(loan.daysLate() + 6) / 7</code>, save, press <em>Hot Code Replace</em>, remove the breakpoint and continue. The running program uses the new method body. With <code>jdb redefine</code> the result was:', 'Dừng ở dòng in tiền phạt trong <code>main</code>. Sửa <code>loan.daysLate() / 7</code> thành <code>(loan.daysLate() + 6) / 7</code>, lưu, bấm <em>Hot Code Replace</em>, bỏ breakpoint rồi chạy tiếp. Chương trình đang chạy dùng ngay thân hàm mới. Làm bằng <code>jdb redefine</code> cho kết quả:')}</p>
${out(`loan 1 fine 0
loan 2 fine 20000
loan 3 fine 10000
loan 4 fine 20000`)}
<p>${t('Then find why <code>members</code> is 4. Stop inside the lambda of <code>countMembers</code> and look at each <code>l.member()</code>.', 'Sau đó tìm vì sao <code>members</code> là 4. Dừng trong lambda của <code>countMembers</code> và nhìn từng <code>l.member()</code>.')}</p>
<details><summary>${t('Hint', 'Gợi ý')}</summary><p>${t('Two values are the same person for a human, but not for <code>equals</code>. Look at the letters and at the last character.', 'Hai giá trị là cùng một người với mắt bạn, nhưng khác nhau với <code>equals</code>. Nhìn chữ hoa, chữ thường và ký tự cuối.')}</p></details>
`;

const B44 = (t) => `
<h3>${t('Do the same in VS Code', 'Làm tương tự trên VS Code')}</h3>
${ds([
    t('<strong>Open a Spring class</strong>: press <kbd>Ctrl+T</kbd> (<kbd>⌘T</kbd>) and type <code>RequestMappingHandlerAdapter</code>. If you see decompiled code, set <code>"java.maven.downloadSources": true</code> and reload the project. It is off by default and it downloads files.',
      '<strong>Mở một lớp của Spring</strong>: bấm <kbd>Ctrl+T</kbd> (<kbd>⌘T</kbd>) rồi gõ <code>RequestMappingHandlerAdapter</code>. Nếu thấy mã dịch ngược, đặt <code>"java.maven.downloadSources": true</code> và nạp lại dự án. Cài đặt này mặc định tắt và sẽ tải tệp về.'),
    t('<strong>Stop there with a condition</strong>: breakpoint in <code>handleInternal</code>, <em>Edit Breakpoint</em>, <em>Expression</em>: <code>request.getRequestURI().contains("hoa-don")</code>. Your step filters must not skip <code>$Libraries</code> while you do this.',
      '<strong>Dừng ở đó có điều kiện</strong>: đặt breakpoint trong <code>handleInternal</code>, chọn <em>Edit Breakpoint</em>, <em>Expression</em>: <code>request.getRequestURI().contains("hoa-don")</code>. Khi làm việc này, đừng để bộ lọc bước bỏ qua <code>$Libraries</code>.'),
    t('<strong>Beans and endpoints without a breakpoint</strong>: the Spring Boot Dashboard panel lists the beans and the endpoint mappings of your project. For a running app it can read more when Actuator is present.',
      '<strong>Xem bean và endpoint mà không cần breakpoint</strong>: khung Spring Boot Dashboard liệt kê bean và các đường dẫn endpoint của dự án. Với ứng dụng đang chạy có Actuator, nó đọc được nhiều hơn.'),
    t('<strong>Logging levels and SQL logs</strong> are settings of the app, not of the editor. Everything in sections 2 to 4 is the same; the log appears in the <em>Terminal</em> or <em>Debug Console</em>.',
      '<strong>Mức log và log SQL</strong> là cài đặt của ứng dụng, không phải của trình soạn thảo. Mục 2 tới 4 giữ nguyên; log hiện ở <em>Terminal</em> hoặc <em>Debug Console</em>.'),
  ])}
`;

const B45 = (t) => `
<h3>${t('Do the same in VS Code: attach', 'Làm tương tự trên VS Code: attach')}</h3>
<p>${t('Add this to <code>.vscode/launch.json</code>, choose it in the Run and Debug panel and press <kbd>F5</kbd>:', 'Thêm đoạn này vào <code>.vscode/launch.json</code>, chọn nó trong khung Run and Debug rồi bấm <kbd>F5</kbd>:')}</p>
${pre('json', `
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "java",
      "name": "Attach to 45006",
      "request": "attach",
      "hostName": "127.0.0.1",
      "port": 45006,
      "projectName": "labflow-java"
    }
  ]
}`)}
${ds([
    t('<code>projectName</code> plays the role of "Use module classpath". It is the name in the Java Projects panel. Change it to yours: without it, evaluating expressions can fail when several projects are open.', '<code>projectName</code> có vai trò như "Use module classpath". Đó là tên trong khung Java Projects. Hãy đổi thành tên của bạn: thiếu nó thì việc tính biểu thức có thể lỗi khi đang mở nhiều dự án.'),
    t('The red square of an attach session disconnects; the server keeps running. Remove your breakpoints first.', 'Nút dừng của phiên attach là ngắt kết nối; máy chủ vẫn chạy tiếp. Hãy gỡ breakpoint trước.'),
    t('The SSH tunnel and the security rules above do not change.', 'Đường hầm SSH và các luật an toàn ở trên không đổi.'),
  ])}
`;

const B46 = (t) => `
<h3>${t('Using VS Code for this lab', 'Làm bài lab này bằng VS Code')}</h3>
${bang([t('Bug', 'Lỗi'), t('In VS Code', 'Trong VS Code'), t('Details', 'Chi tiết')], [
    ['1', t('breakpoint in <code>tinhGiam</code>, condition <code>"SV15".equals(ma)</code>, expressions in the <em>Debug Console</em>', 'breakpoint trong <code>tinhGiam</code>, điều kiện <code>"SV15".equals(ma)</code>, gõ biểu thức ở <em>Debug Console</em>'), `<a href="${dbg('dbg-4-1-co-ban')}">4.1</a>`],
    ['2', t('stop where the <code>SinhVien</code> object is visible, <em>Break on Value Change</em> on <code>luotConLai</code>', 'dừng ở chỗ thấy đối tượng <code>SinhVien</code>, chọn <em>Break on Value Change</em> cho <code>luotConLai</code>'), `<a href="${dbg('dbg-4-2-breakpoint-nang-cao')}">4.2</a>`],
    ['3', t('<em>Caught Exceptions</em>, type <code>java.util.NoSuchElementException</code> only', '<em>Caught Exceptions</em>, chỉ giữ loại <code>java.util.NoSuchElementException</code>'), `<a href="${dbg('dbg-4-2-breakpoint-nang-cao')}">4.2</a>`],
    ['4', t('attach configuration with port 45006', 'cấu hình attach với cổng 45006'), `<a href="${dbg('dbg-4-5-remote-jvm')}">4.5</a>`],
  ])}
<p>${t('The hand-in and the rubric are the same. Write which editor you used in the log.', 'Phần nộp và rubric giữ nguyên. Trong nhật ký, ghi bạn dùng trình soạn thảo nào.')}</p>
`;

// slug → [khối, mốc chèn bản Anh, mốc chèn bản Việt]: khối đứng ngay TRƯỚC mốc
const CHEN = {
  'dbg-4-1-co-ban': [B41, '<h3>Workplace situation', '<h3>Tình huống đi làm'],
  'dbg-4-2-breakpoint-nang-cao': [B42, '<h3>Workplace situation', '<h3>Tình huống đi làm'],
  'dbg-4-3-stream-hotswap': [B43, '<h3>Workplace situation', '<h3>Tình huống đi làm'],
  'dbg-4-4-spring': [B44, '<h3>Workplace situation', '<h3>Tình huống đi làm'],
  'dbg-4-5-remote-jvm': [B45, '<h3>Workplace situation', '<h3>Tình huống đi làm'],
  'dbg-4-6-lab': [B46, '<h3>What to hand in', '<h3>Nộp gì'],
};
export const themVSCode = (bai) => {
  if (!CHEN[bai.slug]) return bai;
  const [khoi, en, vi] = CHEN[bai.slug];
  let c = bai.content;
  for (const [moc, t] of [[en, (x) => x], [vi, (_, y) => y]]) {
    if (c.split(moc).length !== 2) throw new Error(`debug 4: ${bai.slug} phải có đúng một mốc "${moc}"`);
    c = c.replace(moc, () => `${khoi(t).trim()}\n\n${moc}`);
  }
  return { ...bai, content: c };
};
