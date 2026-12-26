/**
 * SWT301 · phần bổ sung 26/12/2026, ghép vào CUỐI ba bài có sẵn (0.7, 8.5, FE guide): giữ nguyên phần cũ.
 * Mã 8.5 chạy thật trên JDK 21.0.9: JUnit 4.13.2 bằng JUnitCore, JUnit 5.12.2 bằng junit-platform-launcher 1.12.2, cùng một lớp Calculator.
 */
import { bi } from './_slides.mjs';

const esc = (s) => s.trim().replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const java = (s) => `<pre><code class="language-java">${esc(s)}</code></pre>`;
const out = (s) => `<div class="out">${esc(s)}</div>`;
const swt = (s, c) => `<a href="/courses/software-testing/learn?lessonSlug=${s}">${c}</a>`;
const sb = (s, c) => `<a href="/courses/spring-boot/learn?lessonSlug=${s}">${c}</a>`;
const bang = (dau, hang) => `<div class="table-wrap"><table>
<thead><tr>${dau.map((x) => `<th>${x}</th>`).join('')}</tr></thead>
<tbody>
${hang.map((h) => `<tr>${h.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('\n')}
</tbody>
</table></div>`;
const ds = (m, the = 'ul') => `<${the}>\n${m.map((x) => `<li>${x}</li>`).join('\n')}\n</${the}>`;
const hoi = (h, d) => `<details><summary>${h}</summary><p>${d}</p></details>`;
const hai = (f) => bi(f((x) => x), f((_, y) => y));

const J4 = `
package lab02.utils;

import static org.junit.Assert.assertEquals;

import org.junit.AfterClass;
import org.junit.Before;
import org.junit.BeforeClass;
import org.junit.Ignore;
import org.junit.Test;

public class CalculatorJUnit4Test {
    private Calculator calc;

    @BeforeClass
    public static void openAll() {
        System.out.println("JUnit 4: before all");
    }

    @Before
    public void setUp() {
        calc = new Calculator();
    }

    @Test
    public void averageOfTwoMaxValues() {
        assertEquals("must not overflow",
                Integer.MAX_VALUE,
                calc.average(Integer.MAX_VALUE, Integer.MAX_VALUE));
    }

    @Test(expected = ArithmeticException.class)
    public void divideByZero() {
        calc.divide(1, 0);
    }

    @Test(timeout = 1000)
    public void isFast() {
        calc.average(1, 2);
    }

    @Ignore("not written yet")
    @Test
    public void squareRoot() {
    }

    @AfterClass
    public static void closeAll() {
        System.out.println("JUnit 4: after all");
    }
}`;
const J5 = `
package lab02.utils;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.concurrent.TimeUnit;

import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

class CalculatorJUnit5Test {
    private Calculator calc;

    @BeforeAll
    static void openAll() {
        System.out.println("JUnit 5: before all");
    }

    @BeforeEach
    void setUp() {
        calc = new Calculator();
    }

    @Test
    void averageOfTwoMaxValues() {
        assertEquals(Integer.MAX_VALUE,
                calc.average(Integer.MAX_VALUE, Integer.MAX_VALUE),
                "must not overflow");
    }

    @Test
    void divideByZero() {
        assertThrows(ArithmeticException.class, () -> calc.divide(1, 0));
    }

    @Test
    @Timeout(value = 1000, unit = TimeUnit.MILLISECONDS)
    void isFast() {
        calc.average(1, 2);
    }

    @Disabled("not written yet")
    @Test
    void squareRoot() {
    }

    @AfterAll
    static void closeAll() {
        System.out.println("JUnit 5: after all");
    }
}`;

/* ───────── 8.5 ───────── */
export const JUNIT_CANH_NHAU = hai((t) => `<h3>${t('Side by side: the same test class in JUnit 4 and JUnit 5', 'Đặt cạnh nhau: cùng một lớp test bằng JUnit 4 và JUnit 5')}</h3>
<p>${t('Your course kit uses JUnit 4.13.2. New Spring Boot projects use JUnit 5 or later. Read the two files below line by line: the idea of each test is the same, only the names change.', 'Bộ mẫu của môn dùng JUnit 4.13.2. Dự án Spring Boot mới dùng JUnit 5 trở lên. Hãy đọc hai tệp dưới đây từng dòng: ý của mỗi test giống nhau, chỉ khác tên gọi.')}</p>
<p>${t('The class under test:', 'Lớp cần kiểm:')}</p>
${java(`
package lab02.utils;

public class Calculator {
    public int divide(int a, int b) {
        return a / b;
    }

    /** Average of two ints, rounded towards zero. */
    public int average(int a, int b) {
        return (int) (((long) a + b) / 2);
    }
}`)}
<h4>JUnit 4: CalculatorJUnit4Test.java</h4>
${java(J4)}
<h4>JUnit 5: CalculatorJUnit5Test.java</h4>
${java(J5)}
${bang([t('Purpose', 'Mục đích'), 'JUnit 4', 'JUnit 5', t('Watch out', 'Chú ý')], [
    [t('mark a test', 'đánh dấu test'), '<code>org.junit.Test</code>', '<code>org.junit.jupiter.api.Test</code>', t('same word, different package. A wrong import is the most common reason a test does not run.', 'cùng một chữ nhưng khác package. Import nhầm là lý do hay gặp nhất khiến test không chạy.')],
    [t('before each test', 'trước mỗi test'), '<code>@Before</code>', '<code>@BeforeEach</code>', t('a new test object is made for every test in both versions', 'ở cả hai bản, mỗi test có một đối tượng test mới')],
    [t('after each test', 'sau mỗi test'), '<code>@After</code>', '<code>@AfterEach</code>', ''],
    [t('once for the class', 'một lần cho cả lớp'), '<code>@BeforeClass</code>, <code>@AfterClass</code>', '<code>@BeforeAll</code>, <code>@AfterAll</code>', t('the method must be <code>static</code>', 'phương thức phải là <code>static</code>')],
    [t('skip', 'bỏ qua'), '<code>@Ignore</code>', '<code>@Disabled</code>', t('write the reason', 'nhớ ghi lý do')],
    [t('expect an exception', 'chờ một ngoại lệ'), '<code>@Test(expected = …)</code>', '<code>assertThrows(…)</code>', t('JUnit 5 checks one line, not the whole method', 'JUnit 5 kiểm đúng một dòng, không phải cả phương thức')],
    [t('time limit', 'giới hạn thời gian'), '<code>@Test(timeout = 1000)</code>', '<code>@Timeout(…)</code>', t('JUnit 4 counts milliseconds; <code>@Timeout</code> counts seconds unless you give a unit', 'JUnit 4 tính mili giây; <code>@Timeout</code> tính giây nếu không ghi đơn vị')],
    [t('message of an assertion', 'thông điệp của assert'), t('first argument', 'tham số đầu'), t('last argument', 'tham số cuối'), t('see the trap below', 'xem bẫy bên dưới')],
    [t('visibility', 'phạm vi'), '<code>public</code>', t('no modifier needed', 'không cần ghi gì'), t('but not <code>private</code>', 'nhưng không được <code>private</code>')],
  ])}
<p>${t('Real result on JDK 21. JUnit 4.13.2 with <code>JUnitCore</code>:', 'Kết quả thật trên JDK 21. JUnit 4.13.2 với <code>JUnitCore</code>:')}</p>
${out(`JUnit version 4.13.2
JUnit 4: before all
...IJUnit 4: after all

OK (3 tests)`)}
<p>${t('JUnit 5.12.2, started with the JUnit Platform launcher and a small listener that prints each result:', 'JUnit 5.12.2, chạy bằng JUnit Platform launcher và một listener nhỏ in từng kết quả:')}</p>
${out(`JUnit 5: before all
SUCCESSFUL isFast()
SUCCESSFUL averageOfTwoMaxValues()
SUCCESSFUL divideByZero()
SKIPPED squareRoot() (not written yet)
JUnit 5: after all`)}
<p>${t('Then we broke <code>average</code> on purpose, back to <code>(a + b) / 2</code>. Both versions caught it, with the same numbers in a different layout:', 'Sau đó chúng tôi cố ý làm hỏng <code>average</code>, trả về <code>(a + b) / 2</code>. Cả hai bản đều bắt được, cùng con số nhưng trình bày khác:')}</p>
${out(`JUnit 4  java.lang.AssertionError: must not overflow expected:<2147483647> but was:<-1>
JUnit 5  org.opentest4j.AssertionFailedError: must not overflow ==> expected: <2147483647> but was: <-1>`)}
<div class="pitfall co-tieu-de"><strong>${t('Trap: the message moved', 'Bẫy: thông điệp đổi chỗ')}</strong>
<p>${t('When all three arguments are strings, the JUnit 4 order still compiles in JUnit 5: <code>assertEquals("name", "An", user.name())</code>. JUnit 5 now compares <code>"name"</code> with <code>"An"</code> and the test fails for the wrong reason. Move the message to the end.', 'Khi cả ba tham số đều là chuỗi, thứ tự của JUnit 4 vẫn biên dịch được trong JUnit 5: <code>assertEquals("name", "An", user.name())</code>. Lúc này JUnit 5 so <code>"name"</code> với <code>"An"</code> và test hỏng vì lý do sai. Hãy đưa thông điệp xuống cuối.')}</p></div>
<div class="pitfall co-tieu-de"><strong>${t('Trap: green, but nothing ran', 'Bẫy: xanh mà không có test nào chạy')}</strong>
<p>${t('We put only the JUnit 4 class into a Maven project that has the JUnit 5 engine and no vintage engine. It compiled, and Maven 3 with Surefire 3.5.3 said:', 'Chúng tôi để riêng lớp JUnit 4 vào một dự án Maven có engine của JUnit 5 nhưng không có vintage engine. Mã vẫn biên dịch được, và Maven 3 với Surefire 3.5.3 in ra:')}</p>
${out(`Tests run: 0, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS`)}
<p>${t('Always read the number after "Tests run".', 'Luôn đọc con số sau chữ "Tests run".')}</p></div>
<h4>${t('Which one do I use?', 'Mình dùng bản nào?')}</h4>
${ds([
    t('<strong>Lab 2 and anything handed in with the course kit</strong>: JUnit 4.13.2, as the kit gives you.', '<strong>Lab 2 và bài nộp dùng bộ mẫu của môn</strong>: JUnit 4.13.2, đúng như bộ mẫu.'),
    t('<strong>Your SWP391 project with Spring Boot</strong>: JUnit Jupiter, already inside the test starter.', '<strong>Dự án SWP391 với Spring Boot</strong>: JUnit Jupiter, có sẵn trong thư viện test của Spring Boot.'),
    t('Do not mix the two in one class. <code>@Before</code> from JUnit 4 is ignored in a JUnit 5 test, so <code>calc</code> stays <code>null</code>.', 'Đừng trộn hai bản trong một lớp. <code>@Before</code> của JUnit 4 bị bỏ qua trong test JUnit 5, nên <code>calc</code> vẫn là <code>null</code>.'),
  ])}
<h4>${t('Your turn', 'Tự làm')}</h4>
${ds([
    t('Take one JUnit 4 class from your Lab 2 and rewrite it for JUnit 5. The number of tests that run must stay the same.', 'Lấy một lớp test JUnit 4 trong Lab 2 của bạn và viết lại bằng JUnit 5. Số test chạy được phải giữ nguyên.')
      + hoi(t('Hint', 'Gợi ý'), t('Change the imports first and let the compiler show the rest. Search for strings in the first argument of each assertion.', 'Đổi import trước, để trình biên dịch chỉ ra phần còn lại. Tìm các chuỗi nằm ở tham số đầu của từng assert.')),
    t('Break the code under test on purpose. If no test turns red, your tests check too little.', 'Cố ý làm hỏng mã được kiểm. Nếu không test nào đỏ, bộ test của bạn đang kiểm quá ít.'),
    t('Write the first test of a Spring Boot class.', 'Viết test đầu tiên cho một lớp trong dự án Spring Boot.') + ` ${t('Follow', 'Làm theo')} ${sb('sb-11-1-junit5', 'Spring Boot 11.1')}, ${t('then', 'rồi')} ${sb('sb-11-2-mockito', '11.2 (Mockito)')} ${t('and', 'và')} ${sb('sb-11-3-mockmvc', '11.3 (MockMvc)')}.`,
  ], 'ol')}`);

/* ───────── 0.7 ───────── */
export const CACH_HOC = hai((t) => `<h3>${t('What to do today: one study session of 90 minutes', 'Hôm nay làm gì: một buổi học 90 phút')}</h3>
${bang([t('Minutes', 'Phút'), t('Do', 'Làm'), t('You finish with', 'Kết quả cầm được')], [
    ['0–10', t('Redo 5 questions you got wrong earlier.', 'Làm lại 5 câu từng sai.'), t('a shorter error log', 'sổ câu sai ngắn đi')],
    ['10–50', t('Read one lesson. Stop at each question slide and answer before reading on.', 'Đọc một bài. Gặp slide câu hỏi thì dừng, tự trả lời rồi mới đọc tiếp.'), t('10 lines of notes in your own words', '10 dòng ghi chép bằng lời của mình')],
    ['50–75', t('Close the lesson. Redo its worked example on paper.', 'Đóng bài. Làm lại ví dụ có lời giải ra giấy.'), t('one solved example', 'một ví dụ tự giải')],
    ['75–90', t('10 quiz questions. Log every wrong one.', '10 câu quiz. Ghi lại từng câu sai.'), t('new lines in the log', 'dòng mới trong sổ')],
  ])}
<h3>${t('Keep an error log', 'Ghi sổ câu sai')}</h3>
<p>${t('A wrong answer is useful only when you write down why. Use four columns:', 'Câu sai chỉ có ích khi bạn ghi lại vì sao sai. Dùng bốn cột:')}</p>
${bang([t('Question', 'Câu'), t('I chose, because', 'Mình chọn, vì'), t('Right answer, because', 'Đáp án đúng, vì'), t('Go back to', 'Đọc lại')], [
    [t('Boundary values of 1 to 100 (two-value BVA)', 'Giá trị biên của khoảng 1 tới 100 (BVA hai giá trị)'), t('1, 100: I forgot the invalid side', '1, 100: quên phía không hợp lệ'), t('0, 1, 100, 101: each boundary and its neighbour outside', '0, 1, 100, 101: mỗi biên và giá trị kề bên ngoài'), swt('swt301-blackbox-bva-template', '4.3')],
    [t('Who fixes a defect?', 'Ai sửa defect?'), t('the tester: I mixed testing with debugging', 'tester: lẫn testing với debugging'), t('the developer; testing finds failures, debugging removes the cause', 'lập trình viên; testing tìm failure, debugging gỡ nguyên nhân'), swt('swt301-fundamentals-principles', '1.1')],
  ])}
<p>${t('Give each mistake a kind: <em>did not know</em>, <em>misread the question</em>, or <em>two answers looked right</em>. Only the first kind needs more reading. The second needs slower reading of words such as NOT and BEST. The third needs the exact term of the syllabus.', 'Gắn loại cho mỗi lỗi: <em>không biết</em>, <em>đọc sót đề</em>, hay <em>hai đáp án đều thấy đúng</em>. Chỉ loại đầu cần đọc thêm bài. Loại hai cần đọc chậm các chữ như NOT, BEST. Loại ba cần nhớ đúng thuật ngữ của đề cương.')}</p>
<h3>${t('Three kinds of work, three ways to study', 'Ba kiểu bài, ba cách học')}</h3>
${bang([t('Part', 'Phần'), t('How to practise', 'Cách luyện'), t('You are ready when', 'Sẵn sàng khi')], [
    [t('Theory (FE, Progress Tests)', 'Lý thuyết (FE, Progress Test)'), t('quizzes, then timed papers', 'quiz, rồi đề bấm giờ'), t('80% or more on a paper you have not seen', 'từ 80% trở lên ở một đề chưa gặp')],
    [t('Practical exam (PE)', 'Thi thực hành (PE)'), t('by hand in the Excel template, without an IDE:', 'làm tay trên template Excel, không dùng IDE:') + ` ${swt('swt301-lab1-worked-review', t('code review', 'review code'))}, ${swt('swt301-cyclomatic-complexity', t('white box', 'hộp trắng'))}, ${swt('swt301-blackbox-bva-template', 'EP/BVA')}`, t('all three questions finished in 90 minutes', 'xong cả ba câu trong 90 phút')],
    [t('Labs', 'Lab'), t('run the code yourself, keep every output and screenshot', 'tự chạy mã, giữ lại mọi output và ảnh chụp'), t('you can repeat it in front of the teacher', 'làm lại được trước mặt giảng viên')],
  ])}
<h3>${t('When you are behind', 'Khi bị trễ bài')}</h3>
${ds([
    t('First: whatever has a deadline this week (Lab, Progress Test).', 'Trước hết: việc có hạn trong tuần này (Lab, Progress Test).'),
    t('Second: Chapters 4 and 5. They are in both PE and FE.', 'Thứ hai: Chương 4 và 5. Hai chương này có trong cả PE lẫn FE.'),
    t('Third: Chapter 1 and Chapter 7, which hold many theory questions.', 'Thứ ba: Chương 1 và Chương 7, có nhiều câu lý thuyết.'),
    t('Leave for later: the lessons named "More from the 2023 slide set" and the interview boxes.', 'Để sau: các bài "Bổ sung từ bộ slide 2023" và khung phỏng vấn.'),
  ], 'ol')}
<p>${t('Attendance has its own limit: missing more than 20% of the sessions means no exam. Check your count every week.', 'Chuyên cần có ngưỡng riêng: vắng quá 20% số buổi là không được thi. Hãy xem lại số buổi vắng mỗi tuần.')}</p>
<h3>${t('Study in a group and with AI, honestly', 'Học nhóm và học với AI, một cách trung thực')}</h3>
${ds([
    t('In a group: each person explains one technique for 5 minutes without notes. The others ask "why?" twice.', 'Học nhóm: mỗi người giảng một kỹ thuật trong 5 phút, không nhìn vở. Người khác hỏi "vì sao?" hai lần.'),
    t('With AI: ask it to explain a term, or to make a new exercise. Solve the exercise yourself first. Then check its answer against the lesson, because it can be wrong about ISTQB terms.', 'Với AI: nhờ giải thích một thuật ngữ, hoặc ra một bài tập mới. Tự làm trước. Sau đó đối chiếu đáp án của nó với bài học, vì nó có thể sai thuật ngữ ISTQB.'),
    t('Do not hand in a Lab that AI wrote and you cannot explain. Follow your teacher\'s rule about AI and say where you used it.', 'Đừng nộp bài Lab do AI viết mà bạn không giải thích được. Theo quy định của giảng viên về AI và ghi rõ chỗ đã dùng.'),
  ])}
<h3>${t('Use it in your project', 'Dùng luôn vào đồ án')}</h3>
<p>${t('The fastest way to remember a technique is to use it. For one function of your SWP391 project:', 'Cách nhớ một kỹ thuật nhanh nhất là dùng nó. Với một chức năng trong đồ án SWP391:')}</p>
${ds([
    t('After Chapter 4: write the partitions and boundaries of one input.', 'Sau Chương 4: viết các phân vùng và giá trị biên của một ô nhập.'),
    t('After Chapter 5: draw the flow of one method and count its paths.', 'Sau Chương 5: vẽ luồng của một phương thức và đếm số đường.'),
    `${t('After Chapter 8: turn three of those cases into', 'Sau Chương 8: biến ba ca trong số đó thành')} ${swt('swt301-junit-hands-on', t('JUnit tests', 'test JUnit'))}. ${t('A full example on a library app is in', 'Ví dụ trọn vẹn với ứng dụng thư viện nằm ở')} <a href="/courses/software-development-project/learn?lessonSlug=swp391-r-3-mot-chuc-nang">SWP391 R.3</a>.`,
  ])}
<h3>${t('Check yourself at the end of each week', 'Tự kiểm cuối mỗi tuần')}</h3>
${ds([
    t('Can I draw one technique of this week on paper, with my own example?', 'Mình có vẽ ra giấy được một kỹ thuật của tuần này, bằng ví dụ của mình không?'),
    t('Is my last quiz score 80% or more? If not, which slide do I reread?', 'Điểm quiz gần nhất có từ 80% không? Nếu chưa, cần đọc lại slide nào?'),
    t('Which lines in the error log appeared twice?', 'Dòng nào trong sổ câu sai xuất hiện hai lần?'),
  ])}`);

/* ───────── FE guide ───────── */
export const FE_CHI_TIET = hai((t) => `<h3>${t('Where the questions are', 'Câu hỏi nằm ở đâu')}</h3>
<p>${t('The ISTQB blueprint of 2018 has 40 questions. The FE is longer and changes between sittings, so use this table to share out your time, not to predict the paper.', 'Cấu trúc đề ISTQB 2018 có 40 câu. Đề FE dài hơn và thay đổi theo từng đợt, nên hãy dùng bảng này để chia thời gian ôn, đừng dùng để đoán đề.')}</p>
${bang([t('ISTQB chapter', 'Chương ISTQB'), t('Questions of 40', 'Số câu trên 40'), t('In this course', 'Trong khóa này'), t('What is often asked', 'Hay hỏi gì')], [
    [t('1 Fundamentals', '1 Nền tảng'), '8', t('Chapter 1', 'Chương 1'), t('seven principles; error, defect, failure; testing against debugging', 'bảy nguyên tắc; error, defect, failure; phân biệt testing và debugging')],
    [t('2 Lifecycle', '2 Vòng đời'), '5', t('Chapter 2', 'Chương 2'), t('test levels, test types, regression against confirmation testing', 'cấp test, loại test, phân biệt regression và confirmation testing')],
    [t('3 Static testing', '3 Kiểm thử tĩnh'), '5', t('Chapter 3', 'Chương 3'), t('review types and roles; what static testing can find', 'loại review và vai trò; kiểm thử tĩnh tìm được gì')],
    [t('4 Techniques', '4 Kỹ thuật'), '11', t('Chapters 4 to 6', 'Chương 4 tới 6'), t('calculations: EP, BVA, decision tables, state transitions, coverage', 'câu phải tính: EP, BVA, bảng quyết định, chuyển trạng thái, độ phủ')],
    [t('5 Management', '5 Quản lý'), '9', t('Chapter 7', 'Chương 7'), t('risk, entry and exit criteria, defect reports, independence', 'rủi ro, tiêu chí vào và ra, báo cáo defect, tính độc lập')],
    [t('6 Tools', '6 Công cụ'), '2', t('Chapter 8', 'Chương 8'), t('tool types, benefits and risks', 'loại công cụ, lợi ích và rủi ro')],
  ])}
<h3>${t('A plan for the last 14 days', 'Kế hoạch 14 ngày cuối')}</h3>
${bang([t('Day', 'Ngày'), t('Work', 'Việc'), t('Check', 'Kiểm')], [
    ['1', t('One full paper, timed, without preparing. This is your starting point.', 'Một đề đầy đủ, bấm giờ, chưa ôn. Đây là điểm xuất phát.'), t('score per chapter', 'điểm theo từng chương')],
    ['2–4', t('Chapters 4 to 6: solve by hand, two exercises for each technique.', 'Chương 4 tới 6: giải tay, mỗi kỹ thuật hai bài.'), 'Quiz 4, 5, 6'],
    ['5–6', t('Chapter 7', 'Chương 7'), 'Quiz 7'],
    ['7', t('Chapter 1, then a timed paper', 'Chương 1, rồi một đề bấm giờ'), t('compare with day 1', 'so với ngày 1')],
    ['8–9', t('Chapters 2 and 3', 'Chương 2 và 3'), 'Quiz 2, 3'],
    ['10', t('Chapters 8 and 9, then a timed paper', 'Chương 8 và 9, rồi một đề bấm giờ'), 'Quiz 8, 9'],
    ['11–12', t('One timed paper each day. Read only the parts you got wrong.', 'Mỗi ngày một đề bấm giờ. Chỉ đọc lại phần làm sai.'), t('error log', 'sổ câu sai')],
    ['13', t('The 40-question mock of the next lesson', 'Đề thử 40 câu ở bài kế tiếp'), t('80% or more', 'từ 80%')],
    ['14', t('Read the error log. Sleep early.', 'Đọc sổ câu sai. Ngủ sớm.'), t('nothing new', 'không học thứ mới')],
  ])}
<p>${t('Learn why each answer is right. A question can come back with the options in another order or with other numbers.', 'Hãy hiểu vì sao đáp án đúng, đừng học thuộc chữ cái. Câu hỏi có thể quay lại với thứ tự đáp án khác hoặc con số khác.')}</p>
<h3>${t('60 minutes in the exam room', '60 phút trong phòng thi')}</h3>
${bang([t('Time', 'Thời gian'), t('Do', 'Làm')], [
    ['0–35', t('Answer every question you are sure of. Mark the others. Do not spend more than one minute on any question.', 'Trả lời mọi câu chắc chắn. Đánh dấu câu còn lại. Không câu nào quá một phút.')],
    ['35–52', t('Marked questions, calculations first: they have one provable answer.', 'Các câu đã đánh dấu, câu tính toán trước: đáp án của chúng chứng minh được.')],
    ['52–60', t('Fill every empty question. Reread the ones with NOT, EXCEPT, BEST.', 'Điền mọi câu còn trống. Đọc lại các câu có NOT, EXCEPT, BEST.')],
  ])}
<p>${t('Bring paper habits for calculations: write the boundaries on a line, draw the state diagram, count decisions. Mental arithmetic is where easy points are lost.', 'Câu phải tính thì viết ra nháp: vẽ các biên lên một đường thẳng, vẽ sơ đồ trạng thái, đếm nhánh. Tính nhẩm là chỗ mất điểm đáng tiếc nhất.')}</p>
<h3>${t('Four pairs that cost points', 'Bốn cặp dễ mất điểm')}</h3>
${bang([t('Pair', 'Cặp'), t('The difference in one line', 'Khác nhau trong một câu')], [
    ['confirmation / regression', t('confirmation: is this defect fixed? regression: did the change break something else?', 'confirmation: defect này đã hết chưa? regression: thay đổi có làm hỏng chỗ khác không?')],
    ['severity / priority', t('severity: how bad is the effect? priority: how soon must it be fixed?', 'severity: hậu quả nặng tới đâu? priority: cần sửa gấp tới đâu?')],
    ['statement / decision coverage', t('100% decision coverage gives 100% statement coverage; the opposite is not true', 'phủ 100% decision thì phủ 100% statement; chiều ngược lại không đúng')],
    ['verification / validation', t('verification: built according to the specification? validation: is it what the user needs?', 'verification: làm đúng đặc tả chưa? validation: có đúng thứ người dùng cần không?')],
  ])}
<h3>${t('Practise: three questions with solutions', 'Luyện thử: ba câu có lời giải')}</h3>
${ds([
    hoi(t('An age field accepts 18 to 60. With two-value boundary analysis, which values do you test?', 'Ô tuổi nhận 18 tới 60. Với phân tích biên hai giá trị, cần thử giá trị nào?'), t('17, 18, 60, 61. Each boundary with its nearest neighbour on the other side.', '17, 18, 60, 61. Mỗi biên đi cùng giá trị kề nó ở phía bên kia.')),
    hoi(t('A method has one <code>if (a &gt; 0)</code> without <code>else</code>. One test uses a = 5. Statement coverage? Decision coverage?', 'Một phương thức có một <code>if (a &gt; 0)</code> không có <code>else</code>. Một test dùng a = 5. Độ phủ statement? Decision?'), t('Statement 100%, decision 50%. The false branch was never taken.', 'Statement 100%, decision 50%. Nhánh sai chưa từng được đi qua.')),
    hoi(t('The company logo is wrong on the home page of a bank. Severity and priority?', 'Logo công ty sai trên trang chủ của một ngân hàng. Severity và priority?'), t('Low severity: nothing stops working. High priority: every customer sees it.', 'Severity thấp: không chức năng nào hỏng. Priority cao: khách hàng nào cũng thấy.')),
  ], 'ol')}
<h3>${t('Common mistakes', 'Lỗi hay gặp')}</h3>
${ds([
    t('Doing 22 papers without reading one explanation. Five papers with a good error log teach more.', 'Làm hết 22 đề mà không đọc lời giải nào. Năm đề kèm sổ câu sai tốt dạy được nhiều hơn.'),
    t('Studying only theory. PE has its own minimum of 4.0.', 'Chỉ ôn lý thuyết. PE có điểm sàn riêng là 4,0.') + ` ${swt('swt301-final-exam-pe', t('PE guide', 'Hướng dẫn PE'))}.`,
    t('Answering from work experience. The question asks what the ISTQB syllabus says.', 'Trả lời theo kinh nghiệm đi làm. Câu hỏi hỏi điều đề cương ISTQB viết.'),
  ])}
<p>${t('Room, time, allowed items and the number of questions can change. Your school\'s notice is the final word.', 'Phòng thi, giờ thi, đồ được mang và số câu có thể thay đổi. Hãy theo thông báo của trường.')}</p>`);
