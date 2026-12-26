/**
 * PRO192 · hai bài mở đầu thêm 26/12/2026 (theo danh sách việc của khoá):
 *   1) pro192-cai-moi-truong-spring — nhánh cài cho người học để làm Spring Boot: chỉ JDK 21 + VS Code.
 *   2) pro192-java-tu-so-0 + quiz   — biến, if, vòng lặp, mảng, phương thức cho người CHƯA học C.
 * Viết tay (không sinh từ gen.mjs). Mã mẫu ở ./khoi-dong-vidu.mjs, kiểm bằng `node scripts/kiem-java-tu-so-0.mjs`.
 */
import { bi } from './_slides.mjs';
import { java, bash, out } from '../../courses/spring-boot/_chung.mjs';
import { json } from '../../courses/ide-va-do-nghe-dev/_chung.mjs';
import { VD } from './khoi-dong-vidu.mjs';

const ma = (k) => java(VD[k].code);
const chay = (k) => ma(k) + out(VD[k].ra);
/** Bài tập: đề, gợi ý, lời giải gập lại. */
const bt = (en, so, de, goiY, k) => `<div class="callout"><strong>${en ? 'Exercise' : 'Bài'} ${so}.</strong> ${de}
<details><summary>${en ? 'Hint' : 'Gợi ý'}</summary><p>${goiY}</p></details>
<details><summary>${en ? 'Solution and its real output' : 'Lời giải và kết quả chạy thật'}</summary>${chay(k)}</details></div>`;
const loi = (en, mang) => `<table>
<thead><tr><th>${en ? 'What you see' : 'Bạn thấy'}</th><th>${en ? 'What it means' : 'Nghĩa là'}</th></tr></thead>
<tbody>${mang.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('\n')}</tbody>
</table>`;
const lk = (slug, chu) => `<a href="/courses/object-oriented-programming/learn?lessonSlug=${slug}">${chu}</a>`;

/* ═════════════ Java từ số 0 ═════════════ */
const tuSo0 = {
  title: '⭐ Java from zero — variables, if, loops, arrays, methods (no C needed)|||⭐ Java từ số 0 — biến, if, vòng lặp, mảng, hàm (không cần biết C)',
  slug: 'pro192-java-tu-so-0',
  type: 'LESSON',
  isFreePreview: true,
  description: 'Dành cho người chưa học C: năm phần biến, if, vòng lặp, mảng, phương thức. Mỗi phần có giải thích bằng lời thường, ví dụ chạy thật, lỗi hay gặp và 4–5 bài tập tăng dần kèm gợi ý, lời giải. Đã học C thì xem lướt rồi sang bài 1.2.',
  content: [
    bi(`<span class="eyebrow">Section 0 · Start here if you never learned C</span>
<h2>Five ideas that every program is built from</h2>
<p class="lead">Lesson 1.2 is called "from C to Java" and assumes you know C. This lesson does not. When you finish it you can store values, make decisions, repeat work, handle a list of values and split a program into small named pieces. The rest of PRO192 uses all five.</p>
<h3>Goals</h3>
<ul>
<li>Read a short Java program and say what it prints before running it.</li>
<li>Write <code>if</code>, <code>for</code> and <code>while</code> without copying.</li>
<li>Find the largest value, the sum and a position in an array.</li>
<li>Write a method that receives values and returns a result.</li>
<li>Read the first line of an error message and know where to look.</li>
</ul>
<h3>How to study</h3>
<p>Type each example yourself, run it, then change one number and guess the new result. Do the exercises before opening the solution. Plan on three to five sessions, one part per session.</p>
<h3>The frame around every program</h3>
${chay('hello')}
<p>Save it as <code>Hello.java</code>. The file name must match the name after <code>class</code>. In VS Code press <strong>Run</strong> above <code>main</code>, or use the terminal:</p>
${bash(`
java Hello.java
`)}
<p>For now treat <code>public class …</code> and <code>public static void main(String[] args)</code> as a fixed frame. Your code goes between the inner braces and Java runs it from top to bottom. Chapter 2 explains each word of the frame. <code>System.out.println(…)</code> prints one line.</p>`,
    `<span class="eyebrow">Mục 0 · Bắt đầu ở đây nếu bạn chưa học C</span>
<h2>Năm ý tạo nên mọi chương trình</h2>
<p class="lead">Bài 1.2 có tên "từ C sang Java" và coi như bạn đã biết C. Bài này thì không. Học xong, bạn cất được dữ liệu, ra quyết định, lặp lại công việc, xử lý một danh sách giá trị và chia chương trình thành từng phần nhỏ có tên. Phần còn lại của PRO192 dùng cả năm ý này.</p>
<h3>Mục tiêu</h3>
<ul>
<li>Đọc một chương trình Java ngắn và nói được nó in ra gì trước khi chạy.</li>
<li>Tự viết được <code>if</code>, <code>for</code> và <code>while</code>, không chép.</li>
<li>Tìm được giá trị lớn nhất, tổng và vị trí trong một mảng.</li>
<li>Viết được một phương thức (method) nhận dữ liệu và trả về kết quả.</li>
<li>Đọc dòng đầu của thông báo lỗi và biết phải nhìn vào đâu.</li>
</ul>
<h3>Cách học</h3>
<p>Tự gõ từng ví dụ, chạy, rồi đổi một con số và đoán kết quả mới. Làm bài tập trước khi mở lời giải. Nên chia ba đến năm buổi, mỗi buổi một phần.</p>
<h3>Cái khung của mọi chương trình</h3>
${chay('hello')}
<p>Lưu thành <code>Hello.java</code>. Tên file phải trùng tên đứng sau chữ <code>class</code>. Trong VS Code, bấm <strong>Run</strong> phía trên <code>main</code>, hoặc dùng terminal:</p>
${bash(`
java Hello.java
`)}
<p>Tạm coi <code>public class …</code> và <code>public static void main(String[] args)</code> là cái khung cố định. Mã của bạn nằm giữa cặp ngoặc nhọn bên trong, và Java chạy từ trên xuống dưới. Chương 2 giải thích từng chữ của cái khung. <code>System.out.println(…)</code> in ra một dòng.</p>`),

    bi(`<h2>Part 1 — Variables: boxes with a name</h2>
<p>A <strong>variable</strong> is a named box that holds one value. Before using it, tell Java which <strong>type</strong> of value goes inside.</p>
<table>
<thead><tr><th>Type</th><th>Holds</th><th>Example</th></tr></thead>
<tbody>
<tr><td><code>int</code></td><td>whole numbers</td><td><code>19</code></td></tr>
<tr><td><code>double</code></td><td>numbers with a decimal part</td><td><code>1.68</code></td></tr>
<tr><td><code>boolean</code></td><td>true or false</td><td><code>true</code></td></tr>
<tr><td><code>String</code></td><td>text, inside double quotes</td><td><code>"An"</code></td></tr>
</tbody>
</table>
${chay('bien')}
<p>The sign <code>=</code> means "put the value on the right into the box on the left". It is not the equals sign from maths. So <code>age = age + 1</code> reads the box (19), adds 1, and puts 20 back. The <code>+</code> sign adds numbers, but joins text when one side is a <code>String</code>.</p>
<h3>Division has a trap</h3>
${chay('chia')}
<p>Whole number divided by whole number gives a whole number: the decimal part is thrown away, not rounded. <code>%</code> gives the remainder. Make one side a <code>double</code> to keep the decimals; <code>(double) 7</code> does that and is called a <strong>cast</strong>. In the last two lines Java works from left to right, so <code>1 + 2</code> is added before the text joins in.</p>
<h3>Common mistakes</h3>
${loi(true, [
    ["<code>incompatible types: possible lossy conversion from double to int</code>", 'You put 12.5 into an <code>int</code>. Use <code>double</code>.'],
    ['<code>cannot find symbol</code>', 'The name does not exist. Java separates upper and lower case: <code>Total</code> is not <code>total</code>.'],
    ["<code>';' expected</code>", 'A statement has no <code>;</code> at the end. The mistake is usually on the line shown or the one above it.'],
  ])}
<h3>Exercises</h3>
${bt(true, '1.1', 'A rectangle is 7 wide and 4 high. Print its area and its perimeter.', 'Two <code>int</code> variables. Put brackets around the calculation when you join it with text.', 'g1a')}
${bt(true, '1.2', '<code>a = 5</code> and <code>b = 9</code>. Swap the two values, then print them.', 'Writing <code>a = b</code> loses the old <code>a</code>. You need a third box.', 'g1b')}
${bt(true, '1.3', 'Three scores are 7, 8 and 8. Print the average with its decimal part.', 'Divide by <code>3.0</code> instead of <code>3</code>.', 'g1c')}
${bt(true, '1.4', 'Change 3725 seconds into hours, minutes and seconds.', 'One hour is 3600 seconds. <code>/</code> counts the full hours and <code>%</code> gives what is left.', 'g1d')}`,
    `<h2>Phần 1 — Biến: chiếc hộp có tên</h2>
<p><strong>Biến (variable)</strong> là một chiếc hộp có tên, chứa một giá trị. Trước khi dùng, bạn phải nói với Java hộp đó chứa <strong>kiểu (type)</strong> dữ liệu nào.</p>
<table>
<thead><tr><th>Kiểu</th><th>Chứa</th><th>Ví dụ</th></tr></thead>
<tbody>
<tr><td><code>int</code></td><td>số nguyên</td><td><code>19</code></td></tr>
<tr><td><code>double</code></td><td>số có phần thập phân</td><td><code>1.68</code></td></tr>
<tr><td><code>boolean</code></td><td>đúng hoặc sai</td><td><code>true</code></td></tr>
<tr><td><code>String</code></td><td>chữ, nằm trong dấu nháy kép</td><td><code>"An"</code></td></tr>
</tbody>
</table>
${chay('bien')}
<p>Dấu <code>=</code> nghĩa là "cất giá trị bên phải vào hộp bên trái", không phải dấu bằng trong toán. Vì vậy <code>age = age + 1</code> đọc hộp ra (19), cộng 1, rồi cất 20 trở lại. Dấu <code>+</code> cộng các con số, nhưng nối chữ khi một bên là <code>String</code>.</p>
<h3>Phép chia có một cái bẫy</h3>
${chay('chia')}
<p>Số nguyên chia số nguyên ra số nguyên: phần thập phân bị bỏ đi, không làm tròn. <code>%</code> cho số dư. Muốn giữ phần thập phân, hãy để một bên là <code>double</code>; <code>(double) 7</code> làm việc đó, gọi là <strong>ép kiểu (cast)</strong>. Ở hai dòng cuối, Java tính từ trái sang phải nên <code>1 + 2</code> được cộng trước rồi mới nối chữ.</p>
<h3>Lỗi hay gặp</h3>
${loi(false, [
    ["<code>incompatible types: possible lossy conversion from double to int</code>", 'Bạn cất 12.5 vào hộp <code>int</code>. Hãy dùng <code>double</code>.'],
    ['<code>cannot find symbol</code>', 'Tên này không tồn tại. Java phân biệt chữ hoa và chữ thường: <code>Total</code> khác <code>total</code>.'],
    ["<code>';' expected</code>", 'Một câu lệnh thiếu dấu <code>;</code> ở cuối. Chỗ sai thường nằm ở dòng được báo hoặc dòng ngay trên.'],
  ])}
<h3>Bài tập</h3>
${bt(false, '1.1', 'Hình chữ nhật rộng 7, cao 4. In diện tích và chu vi.', 'Hai biến <code>int</code>. Khi nối phép tính với chữ, hãy bọc phép tính trong ngoặc tròn.', 'g1a')}
${bt(false, '1.2', '<code>a = 5</code> và <code>b = 9</code>. Đổi chỗ hai giá trị rồi in ra.', 'Viết <code>a = b</code> ngay thì mất giá trị cũ của <code>a</code>. Bạn cần chiếc hộp thứ ba.', 'g1b')}
${bt(false, '1.3', 'Ba điểm là 7, 8 và 8. In điểm trung bình, giữ phần thập phân.', 'Chia cho <code>3.0</code> thay vì <code>3</code>.', 'g1c')}
${bt(false, '1.4', 'Đổi 3725 giây thành giờ, phút, giây.', 'Một giờ có 3600 giây. <code>/</code> đếm số giờ trọn, <code>%</code> cho phần còn lại.', 'g1d')}`),

    bi(`<h2>Part 2 — if: choosing a path</h2>
<p><code>if</code> runs a block only when its condition is <code>true</code>. A <strong>condition</strong> is any question whose answer is true or false.</p>
${chay('neu')}
<p>Java checks from top to bottom and stops at the first condition that is true. 6.5 is not ≥ 8, but it is ≥ 5, so it prints "Pass" and skips the rest. That is why the order matters: if <code>score &gt;= 5</code> came first, a 9 would print "Pass" too.</p>
<h3>Comparing and combining</h3>
<table>
<thead><tr><th>Write</th><th>Read as</th></tr></thead>
<tbody>
<tr><td><code>==</code> &nbsp; <code>!=</code></td><td>equal &nbsp; not equal</td></tr>
<tr><td><code>&lt;</code> <code>&lt;=</code> <code>&gt;</code> <code>&gt;=</code></td><td>less, at most, greater, at least</td></tr>
<tr><td><code>&amp;&amp;</code></td><td>and: both sides must be true</td></tr>
<tr><td><code>||</code></td><td>or: one true side is enough</td></tr>
<tr><td><code>!</code></td><td>not: turns true into false</td></tr>
</tbody>
</table>
${chay('vaHoac')}
<h3>Text is compared with equals</h3>
${chay('chuoiBang')}
<p>For text, <code>==</code> asks "is this the same box in memory?", not "do these say the same thing?". Always use <code>.equals(…)</code> with <code>String</code>.</p>
<h3>Common mistakes</h3>
${loi(true, [
    ['<code>if (x = 5)</code>', 'One <code>=</code> stores a value. To compare numbers, write <code>==</code>.'],
    ['<code>if (x &gt; 5);</code>', 'The <code>;</code> ends the <code>if</code>, so the block below always runs. Remove it.'],
    ['<code>if (18 &lt;= age &lt;= 60)</code>', 'Java cannot chain comparisons. Write <code>age &gt;= 18 &amp;&amp; age &lt;= 60</code>.'],
  ])}
<h3>Exercises</h3>
${bt(true, '2.1', 'Given <code>n = 7</code>, print whether it is even or odd.', 'An even number has remainder 0 when divided by 2.', 'g2a')}
${bt(true, '2.2', 'Print the largest of 12, 30 and 25.', 'Assume the first is the largest, then compare it with each of the others.', 'g2b')}
${bt(true, '2.3', 'Bus fare: under 6 is free; 6 to 18, or 60 and over, pays 4000; everyone else pays 8000. Print the fare for age 65, then try 5, 6, 18, 19, 59 and 60.', 'Deal with the free case first. The two half-price groups can share one condition with <code>||</code>.', 'g2c')}
${bt(true, '2.4', 'A year is a leap year if it divides by 4 but not by 100, or if it divides by 400. Check 1900, then 2000 and 2024.', 'Write the sentence as one <code>boolean</code> with <code>&amp;&amp;</code> and <code>||</code>. Brackets make it readable.', 'g2d')}`,
    `<h2>Phần 2 — if: chọn một hướng đi</h2>
<p><code>if</code> chỉ chạy một khối lệnh khi điều kiện của nó là <code>true</code>. <strong>Điều kiện (condition)</strong> là một câu hỏi có câu trả lời đúng hoặc sai.</p>
${chay('neu')}
<p>Java kiểm từ trên xuống và dừng ở điều kiện đúng đầu tiên. 6.5 không ≥ 8 nhưng ≥ 5, nên in "Pass" rồi bỏ qua phần còn lại. Vì vậy thứ tự rất quan trọng: nếu đặt <code>score &gt;= 5</code> lên đầu thì điểm 9 cũng in "Pass".</p>
<h3>So sánh và ghép điều kiện</h3>
<table>
<thead><tr><th>Viết</th><th>Đọc là</th></tr></thead>
<tbody>
<tr><td><code>==</code> &nbsp; <code>!=</code></td><td>bằng &nbsp; khác</td></tr>
<tr><td><code>&lt;</code> <code>&lt;=</code> <code>&gt;</code> <code>&gt;=</code></td><td>nhỏ hơn, không quá, lớn hơn, từ … trở lên</td></tr>
<tr><td><code>&amp;&amp;</code></td><td>và: cả hai bên phải đúng</td></tr>
<tr><td><code>||</code></td><td>hoặc: một bên đúng là đủ</td></tr>
<tr><td><code>!</code></td><td>không: đổi đúng thành sai</td></tr>
</tbody>
</table>
${chay('vaHoac')}
<h3>So sánh chữ bằng equals</h3>
${chay('chuoiBang')}
<p>Với chữ, <code>==</code> hỏi "có phải cùng một chiếc hộp trong bộ nhớ không?", chứ không hỏi "nội dung có giống nhau không?". Với <code>String</code>, luôn dùng <code>.equals(…)</code>.</p>
<h3>Lỗi hay gặp</h3>
${loi(false, [
    ['<code>if (x = 5)</code>', 'Một dấu <code>=</code> là cất giá trị. Muốn so sánh số, viết <code>==</code>.'],
    ['<code>if (x &gt; 5);</code>', 'Dấu <code>;</code> kết thúc luôn câu <code>if</code>, nên khối lệnh bên dưới lúc nào cũng chạy. Hãy bỏ nó.'],
    ['<code>if (18 &lt;= age &lt;= 60)</code>', 'Java không so sánh nối đuôi được. Viết <code>age &gt;= 18 &amp;&amp; age &lt;= 60</code>.'],
  ])}
<h3>Bài tập</h3>
${bt(false, '2.1', 'Cho <code>n = 7</code>, in ra n chẵn hay lẻ.', 'Số chẵn chia 2 dư 0.', 'g2a')}
${bt(false, '2.2', 'In số lớn nhất trong ba số 12, 30 và 25.', 'Coi số đầu là lớn nhất, rồi so với từng số còn lại.', 'g2b')}
${bt(false, '2.3', 'Vé xe buýt: dưới 6 tuổi miễn phí; từ 6 đến 18 hoặc từ 60 trở lên trả 4000; còn lại trả 8000. In giá vé cho người 65 tuổi, rồi thử 5, 6, 18, 19, 59 và 60.', 'Xử lý nhóm miễn phí trước. Hai nhóm giảm giá dùng chung một điều kiện với <code>||</code>.', 'g2c')}
${bt(false, '2.4', 'Năm nhuận là năm chia hết cho 4 nhưng không chia hết cho 100, hoặc chia hết cho 400. Kiểm năm 1900, rồi 2000 và 2024.', 'Viết cả câu đó thành một biến <code>boolean</code> với <code>&amp;&amp;</code> và <code>||</code>. Thêm ngoặc cho dễ đọc.', 'g2d')}`),

    bi(`<h2>Part 3 — Loops: doing it again</h2>
<p>A <strong>loop</strong> repeats a block. Use <code>for</code> when you know how many times. Its three parts are: start; keep going while this is true; do this after each round.</p>
${chay('lap')}
<p>Tracing on paper is the best way to understand a loop. One row per round:</p>
<table>
<thead><tr><th>Round</th><th>i</th><th>i &lt;= 4?</th><th>sum after</th></tr></thead>
<tbody>
<tr><td>1</td><td>1</td><td>true</td><td>1</td></tr>
<tr><td>2</td><td>2</td><td>true</td><td>3</td></tr>
<tr><td>3</td><td>3</td><td>true</td><td>6</td></tr>
<tr><td>4</td><td>4</td><td>true</td><td>10</td></tr>
<tr><td>—</td><td>5</td><td>false, stop</td><td>10</td></tr>
</tbody>
</table>
<p><code>i++</code> is short for <code>i = i + 1</code>, and <code>sum += i</code> for <code>sum = sum + i</code>.</p>
<h3>while: when you do not know how many times</h3>
${chay('khiMa')}
<p>The money doubles until it reaches 1000. Something inside a <code>while</code> must change the condition, or it never ends.</p>
<h3>Common mistakes</h3>
${loi(true, [
    ['The program never stops', 'Nothing changes the condition, for example <code>money</code> stays the same. Press <code>Ctrl+C</code> in the terminal to stop it.'],
    ['One round too many or too few', 'Check <code>&lt;</code> against <code>&lt;=</code>. Trace the first and the last round.'],
    ['The sum is always the last number', '<code>int sum = 0</code> is inside the loop, so it goes back to 0 each round. Move it above.'],
  ])}
<h3>Exercises</h3>
${bt(true, '3.1', 'Print 1 to 10 on one line.', '<code>System.out.print</code> (without <code>ln</code>) stays on the same line.', 'g3a')}
${bt(true, '3.2', 'Add all the numbers from 1 to 100.', 'Start from the example above and change one number.', 'g3b')}
${bt(true, '3.3', 'Print the 7 times table.', 'The left number stays the same; <code>i</code> goes from 1 to 10.', 'g3c')}
${bt(true, '3.4', 'Count how many digits 20261 has.', 'Dividing by 10 removes the last digit. Repeat until 0.', 'g3d')}
${bt(true, '3.5', 'Print a triangle of stars with 4 rows: 1, 2, 3, then 4 stars.', 'A loop inside a loop: the outer one counts rows, the inner one prints the stars of one row.', 'g3e')}`,
    `<h2>Phần 3 — Vòng lặp: làm lại nhiều lần</h2>
<p><strong>Vòng lặp (loop)</strong> lặp lại một khối lệnh. Dùng <code>for</code> khi biết trước số lần. Ba phần của nó là: bắt đầu; còn đúng thì còn chạy; làm việc này sau mỗi vòng.</p>
${chay('lap')}
<p>Muốn hiểu vòng lặp, cách tốt nhất là chạy tay trên giấy. Mỗi vòng một dòng:</p>
<table>
<thead><tr><th>Vòng</th><th>i</th><th>i &lt;= 4?</th><th>sum sau vòng</th></tr></thead>
<tbody>
<tr><td>1</td><td>1</td><td>đúng</td><td>1</td></tr>
<tr><td>2</td><td>2</td><td>đúng</td><td>3</td></tr>
<tr><td>3</td><td>3</td><td>đúng</td><td>6</td></tr>
<tr><td>4</td><td>4</td><td>đúng</td><td>10</td></tr>
<tr><td>—</td><td>5</td><td>sai, dừng</td><td>10</td></tr>
</tbody>
</table>
<p><code>i++</code> là viết gọn của <code>i = i + 1</code>, còn <code>sum += i</code> là <code>sum = sum + i</code>.</p>
<h3>while: khi chưa biết trước số lần</h3>
${chay('khiMa')}
<p>Số tiền gấp đôi cho tới khi đạt 1000. Trong khối <code>while</code> phải có thứ làm thay đổi điều kiện, nếu không nó chạy mãi.</p>
<h3>Lỗi hay gặp</h3>
${loi(false, [
    ['Chương trình không chịu dừng', 'Không có gì làm đổi điều kiện, ví dụ <code>money</code> giữ nguyên. Bấm <code>Ctrl+C</code> trong terminal để dừng.'],
    ['Thừa hoặc thiếu một vòng', 'Xem lại <code>&lt;</code> hay <code>&lt;=</code>. Chạy tay vòng đầu và vòng cuối.'],
    ['Tổng luôn bằng số cuối cùng', '<code>int sum = 0</code> nằm trong vòng lặp nên mỗi vòng lại về 0. Đưa nó lên trước vòng lặp.'],
  ])}
<h3>Bài tập</h3>
${bt(false, '3.1', 'In các số từ 1 đến 10 trên một dòng.', '<code>System.out.print</code> (không có <code>ln</code>) thì không xuống dòng.', 'g3a')}
${bt(false, '3.2', 'Cộng tất cả các số từ 1 đến 100.', 'Lấy ví dụ ở trên và đổi một con số.', 'g3b')}
${bt(false, '3.3', 'In bảng cửu chương 7.', 'Số bên trái giữ nguyên, <code>i</code> chạy từ 1 đến 10.', 'g3c')}
${bt(false, '3.4', 'Đếm số 20261 có bao nhiêu chữ số.', 'Chia cho 10 là bỏ đi chữ số cuối. Lặp tới khi còn 0.', 'g3d')}
${bt(false, '3.5', 'In tam giác sao 4 hàng: 1, 2, 3 rồi 4 ngôi sao.', 'Vòng lặp trong vòng lặp: vòng ngoài đếm hàng, vòng trong in các sao của một hàng.', 'g3e')}`),

    bi(`<h2>Part 4 — Arrays: many values, one name</h2>
<p>An <strong>array</strong> is a row of boxes of the same type under one name. Each box has a number, its <strong>index</strong>, and the first index is <strong>0</strong>.</p>
${chay('mang')}
<table>
<thead><tr><th>Index</th><th>0</th><th>1</th><th>2</th><th>3</th></tr></thead>
<tbody><tr><td>Value</td><td>8</td><td>10</td><td>9</td><td>7</td></tr></tbody>
</table>
<p>Four values have indexes 0 to 3, so the last one is <code>scores[scores.length - 1]</code>. Write the loop with <code>i &lt; scores.length</code>, not <code>&lt;=</code>.</p>
<h3>The short loop, when you do not need the index</h3>
${chay('mangEach')}
<p>Read <code>for (int s : scores)</code> as "for each s in scores".</p>
<h3>Common mistakes</h3>
${loi(true, [
    ['<code>ArrayIndexOutOfBoundsException: Index 4 out of bounds for length 4</code>', 'You asked for box number 4, but the last one is 3. This error appears while the program runs, not when it compiles.'],
    ['The largest of negative numbers is 0', 'You started with <code>max = 0</code>. Start with the first element: <code>max = a[0]</code>.'],
    ['Printing an array shows something like <code>[I@…</code>', '<code>println(scores)</code> prints an address. Use a loop, or <code>java.util.Arrays.toString(scores)</code>.'],
  ])}
<h3>Exercises</h3>
${bt(true, '4.1', 'Print <code>{3, 1, 4, 1, 5}</code> in reverse order.', 'Start at <code>a.length - 1</code>, stop at 0, use <code>i--</code>.', 'g4a')}
${bt(true, '4.2', 'Find the highest of <code>{-3, -8, -1, -5}</code>.', 'The same idea as exercise 2.2, inside a loop.', 'g4b')}
${bt(true, '4.3', 'Count how many of <code>{4.5, 7.0, 5.0, 3.0, 9.5}</code> are 5 or higher.', 'A counter that starts at 0 and grows only inside an <code>if</code>.', 'g4c')}
${bt(true, '4.4', 'Find the position of "Chi" in <code>{"An", "Binh", "Chi"}</code>. Print -1 if it is missing. Test a missing name too.', 'Start with <code>-1</code>. Compare text with <code>.equals</code>. <code>break</code> leaves the loop.', 'g4d')}`,
    `<h2>Phần 4 — Mảng: nhiều giá trị, một cái tên</h2>
<p><strong>Mảng (array)</strong> là một dãy hộp cùng kiểu mang chung một tên. Mỗi hộp có một số thứ tự gọi là <strong>chỉ số (index)</strong>, và chỉ số đầu tiên là <strong>0</strong>.</p>
${chay('mang')}
<table>
<thead><tr><th>Chỉ số</th><th>0</th><th>1</th><th>2</th><th>3</th></tr></thead>
<tbody><tr><td>Giá trị</td><td>8</td><td>10</td><td>9</td><td>7</td></tr></tbody>
</table>
<p>Bốn giá trị có chỉ số từ 0 đến 3, nên phần tử cuối là <code>scores[scores.length - 1]</code>. Viết vòng lặp với <code>i &lt; scores.length</code>, không dùng <code>&lt;=</code>.</p>
<h3>Vòng lặp gọn, khi không cần chỉ số</h3>
${chay('mangEach')}
<p>Đọc <code>for (int s : scores)</code> là "với mỗi s trong scores".</p>
<h3>Lỗi hay gặp</h3>
${loi(false, [
    ['<code>ArrayIndexOutOfBoundsException: Index 4 out of bounds for length 4</code>', 'Bạn đòi hộp số 4 trong khi hộp cuối là số 3. Lỗi này hiện lúc chương trình đang chạy, không phải lúc biên dịch.'],
    ['Số lớn nhất của dãy toàn số âm lại ra 0', 'Bạn bắt đầu bằng <code>max = 0</code>. Hãy bắt đầu bằng phần tử đầu: <code>max = a[0]</code>.'],
    ['In mảng ra thấy thứ như <code>[I@…</code>', '<code>println(scores)</code> in ra địa chỉ. Dùng vòng lặp, hoặc <code>java.util.Arrays.toString(scores)</code>.'],
  ])}
<h3>Bài tập</h3>
${bt(false, '4.1', 'In mảng <code>{3, 1, 4, 1, 5}</code> theo thứ tự ngược.', 'Bắt đầu ở <code>a.length - 1</code>, dừng ở 0, dùng <code>i--</code>.', 'g4a')}
${bt(false, '4.2', 'Tìm số lớn nhất trong <code>{-3, -8, -1, -5}</code>.', 'Cùng ý với bài 2.2, đặt vào vòng lặp.', 'g4b')}
${bt(false, '4.3', 'Đếm trong <code>{4.5, 7.0, 5.0, 3.0, 9.5}</code> có bao nhiêu điểm từ 5 trở lên.', 'Một biến đếm bắt đầu từ 0, chỉ tăng bên trong <code>if</code>.', 'g4c')}
${bt(false, '4.4', 'Tìm vị trí của "Chi" trong <code>{"An", "Binh", "Chi"}</code>. Không có thì in -1. Thử cả một tên không có.', 'Bắt đầu bằng <code>-1</code>. So sánh chữ bằng <code>.equals</code>. <code>break</code> để thoát vòng lặp.', 'g4d')}`),

    bi(`<h2>Part 5 — Methods: a named piece of work</h2>
<p>A <strong>method</strong> (other languages say "function") is a block of code with a name. You write it once and call it many times. It can receive values, called <strong>parameters</strong>, and give one value back with <code>return</code>.</p>
${chay('ham')}
<ul>
<li><code>static int add(int a, int b)</code>: gives back an <code>int</code>, is called <code>add</code>, needs two <code>int</code> values.</li>
<li><code>return a + b;</code>: ends the method and sends the result to the place that called it.</li>
<li><code>void</code>: the method does something but gives nothing back.</li>
<li><code>static</code>: write it for now so that <code>main</code> can call the method directly. Chapter 2 explains why.</li>
</ul>
<h3>A method receives a copy</h3>
${chay('banSao')}
<p><code>addTen</code> changed its own copy. To use the new value, return it: <code>n = addTen(n)</code>.</p>
<h3>Common mistakes</h3>
${loi(true, [
    ['<code>missing return statement</code>', 'Some path has no <code>return</code>, for example when the <code>if</code> is false. Add one for that case.'],
    ['The method runs but its result is lost', 'You called <code>add(3, 4);</code> without storing or printing the result.'],
    ['A method written inside <code>main</code>', 'Methods sit next to <code>main</code> inside the class, not within it.'],
  ])}
<h3>Exercises</h3>
${bt(true, '5.1', 'Write <code>square(n)</code> that returns n × n. Print <code>square(9)</code> and <code>square(square(2))</code>.', 'One line in the body: <code>return</code>.', 'g5a')}
${bt(true, '5.2', 'Write <code>isEven(n)</code> that returns a <code>boolean</code>. Use it to print the even numbers from 1 to 6.', '<code>n % 2 == 0</code> is already true or false, so return it directly.', 'g5b')}
${bt(true, '5.3', 'Write <code>averageOf(int[] a)</code>. For an empty array return 0.', 'Check <code>a.length == 0</code> first. Remember the cast from Part 1.', 'g5c')}
${bt(true, '5.4', 'Write <code>isPrime(n)</code>, then count the primes from 1 to 50.', 'If any number from 2 up to the square root of n divides n, it is not prime. Return <code>false</code> as soon as you find one.', 'g5d')}

<h2>Put it together: do this one without a solution</h2>
<p>Write <code>ScoreReport.java</code>. Two arrays hold the names <code>{"An", "Binh", "Chi", "Dung"}</code> and the scores <code>{8.0, 4.5, 6.5, 9.0}</code>. The program must print exactly:</p>
${out(`
An: 8.0 Good
Binh: 4.5 Fail
Chi: 6.5 Pass
Dung: 9.0 Good
Average: 7.0
Best: Dung
Passed: 3 of 4
`)}
<p>Rules: at least three methods besides <code>main</code>; no number 4 written in a loop; it must still work when you add a fifth student. Hint: position <code>i</code> in both arrays belongs to the same student. Two arrays that must stay in step are uncomfortable, and that is exactly the problem classes and objects solve in Chapter 2.</p>
<h3>Where next</h3>
<ul>
<li>Take the ${lk('pro192-java-tu-so-0-quiz', 'quiz for this lesson')}.</li>
<li>Continue with lesson ${lk('pro192-slide-pro3-2', '1.C, your first program')}, then ${lk('pro192-slide-pro4-1', '1.D, types and arrays in depth')}.</li>
<li>Reading input from the keyboard is in ${lk('pro192-slide-pro5-2', '1.F')}.</li>
</ul>
<p><em>Every program here was compiled and run with OpenJDK 21.0.9 on 26 December 2026, and also compiles with <code>--release 8</code>, the version used in the PRO192 exam room.</em></p>`,
    `<h2>Phần 5 — Phương thức: một việc có tên</h2>
<p><strong>Phương thức (method)</strong>, ở ngôn ngữ khác hay gọi là "hàm" (function), là một khối mã có tên. Viết một lần, gọi nhiều lần. Nó có thể nhận dữ liệu vào, gọi là <strong>tham số (parameter)</strong>, và trả ra một giá trị bằng <code>return</code>.</p>
${chay('ham')}
<ul>
<li><code>static int add(int a, int b)</code>: trả về một số <code>int</code>, tên là <code>add</code>, cần hai số <code>int</code>.</li>
<li><code>return a + b;</code>: kết thúc phương thức và gửi kết quả về nơi đã gọi.</li>
<li><code>void</code>: phương thức làm việc gì đó nhưng không trả về gì.</li>
<li><code>static</code>: tạm thời cứ viết để <code>main</code> gọi thẳng được phương thức. Chương 2 giải thích vì sao.</li>
</ul>
<h3>Phương thức nhận một bản sao</h3>
${chay('banSao')}
<p><code>addTen</code> chỉ đổi bản sao của nó. Muốn dùng giá trị mới thì trả về: <code>n = addTen(n)</code>.</p>
<h3>Lỗi hay gặp</h3>
${loi(false, [
    ['<code>missing return statement</code>', 'Có một nhánh không <code>return</code>, ví dụ khi <code>if</code> sai. Thêm <code>return</code> cho trường hợp đó.'],
    ['Phương thức có chạy nhưng mất kết quả', 'Bạn gọi <code>add(3, 4);</code> mà không cất hoặc in kết quả.'],
    ['Viết phương thức bên trong <code>main</code>', 'Các phương thức nằm cạnh <code>main</code> trong class, không nằm trong nó.'],
  ])}
<h3>Bài tập</h3>
${bt(false, '5.1', 'Viết <code>square(n)</code> trả về n × n. In <code>square(9)</code> và <code>square(square(2))</code>.', 'Thân chỉ có một dòng <code>return</code>.', 'g5a')}
${bt(false, '5.2', 'Viết <code>isEven(n)</code> trả về <code>boolean</code>. Dùng nó để in các số chẵn từ 1 đến 6.', '<code>n % 2 == 0</code> đã là đúng hoặc sai, nên trả thẳng nó về.', 'g5b')}
${bt(false, '5.3', 'Viết <code>averageOf(int[] a)</code>. Mảng rỗng thì trả về 0.', 'Kiểm <code>a.length == 0</code> trước. Nhớ ép kiểu như ở Phần 1.', 'g5c')}
${bt(false, '5.4', 'Viết <code>isPrime(n)</code> kiểm số nguyên tố, rồi đếm các số nguyên tố từ 1 đến 50.', 'Nếu có số nào từ 2 tới căn bậc hai của n chia hết n thì n không phải số nguyên tố. Gặp là trả <code>false</code> ngay.', 'g5d')}

<h2>Ghép lại: bài này tự làm, không có lời giải</h2>
<p>Viết <code>ScoreReport.java</code>. Hai mảng chứa tên <code>{"An", "Binh", "Chi", "Dung"}</code> và điểm <code>{8.0, 4.5, 6.5, 9.0}</code>. Chương trình phải in ra đúng như sau:</p>
${out(`
An: 8.0 Good
Binh: 4.5 Fail
Chi: 6.5 Pass
Dung: 9.0 Good
Average: 7.0
Best: Dung
Passed: 3 of 4
`)}
<p>Yêu cầu: có ít nhất ba phương thức ngoài <code>main</code>; không viết số 4 trong vòng lặp; thêm bạn thứ năm vào vẫn chạy đúng. Gợi ý: vị trí <code>i</code> ở hai mảng là của cùng một bạn. Phải giữ hai mảng đi song song thì khá khó chịu, và đó đúng là vấn đề mà lớp và đối tượng ở Chương 2 giải quyết.</p>
<h3>Học gì tiếp</h3>
<ul>
<li>Làm ${lk('pro192-java-tu-so-0-quiz', 'bài kiểm tra của bài này')}.</li>
<li>Học tiếp ${lk('pro192-slide-pro3-2', '1.C, chương trình đầu tiên')}, rồi ${lk('pro192-slide-pro4-1', '1.D, kiểu dữ liệu và mảng kỹ hơn')}.</li>
<li>Đọc dữ liệu từ bàn phím nằm ở ${lk('pro192-slide-pro5-2', '1.F')}.</li>
</ul>
<p><em>Mọi chương trình trong bài đã biên dịch và chạy thật bằng OpenJDK 21.0.9 ngày 26/12/2026, và đều biên dịch được với <code>--release 8</code>, phiên bản dùng ở phòng thi PRO192.</em></p>`),
  ].join('\n'),
};

const q = (question, options, correctIndex, explanation) => ({ question, options, correctIndex, explanation });
const tuSo0Quiz = {
  title: '⭐ Java from zero — quiz|||⭐ Java từ số 0 — kiểm tra',
  slug: 'pro192-java-tu-so-0-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: 'Mười câu về biến, if, vòng lặp, mảng và phương thức. Sai câu nào, xem lại đúng phần đó.',
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      q('What does System.out.println(9 / 2) print?|||System.out.println(9 / 2) in ra gì?', ['4', '4.5', '5', 'A compile error|||Lỗi biên dịch'], 0, 'Both numbers are int, so the decimal part is thrown away. (Part 1)|||Cả hai số là int nên phần thập phân bị bỏ đi. (Phần 1)'),
      q('int a = 3; a = a + 2; What is in a?|||int a = 3; a = a + 2; Trong a có gì?', ['3', '2', '5', 'Nothing, a cannot equal a + 2|||Không có gì, a không thể bằng a + 2'], 2, 'The right side is worked out first (3 + 2), then stored back in a. (Part 1)|||Vế phải được tính trước (3 + 2) rồi cất lại vào a. (Phần 1)'),
      q('Which line does not compile?|||Dòng nào không biên dịch được?', ['double d = 5;', 'int n = 2.5;', 'String s = "2.5";', 'boolean ok = 3 > 2;'], 1, 'A decimal number does not fit in an int. An int does fit in a double, so the first line is fine. (Part 1)|||Số thập phân không vừa hộp int. Ngược lại int vừa hộp double nên dòng đầu vẫn đúng. (Phần 1)'),
      q('score is 9. The checks are, in order: if (score >= 5) "Pass", else if (score >= 8) "Good". What is printed?|||score bằng 9. Thứ tự kiểm là: if (score >= 5) "Pass", else if (score >= 8) "Good". In ra gì?', ['Good', 'Pass', 'Pass, then Good|||Pass rồi Good', 'Nothing|||Không in gì'], 1, 'Java stops at the first true condition. Put the stricter condition first. (Part 2)|||Java dừng ở điều kiện đúng đầu tiên. Hãy đặt điều kiện chặt hơn lên trước. (Phần 2)'),
      q('How do you check that the text in name is An?|||Kiểm chữ trong name có phải An không bằng cách nào?', ['name = "An"', 'name == "An"', 'name.equals("An")', 'name.equals(An)'], 2, '== may be false even when the text is the same. Without quotes, An is a variable name. (Part 2)|||== có thể sai dù chữ giống nhau. Không có nháy thì An là tên biến. (Phần 2)'),
      q('How many times does the body of for (int i = 0; i < 5; i++) run?|||Thân của for (int i = 0; i < 5; i++) chạy mấy lần?', ['4', '5', '6', 'Forever|||Chạy mãi'], 1, 'i takes the values 0, 1, 2, 3, 4: five rounds. (Part 3)|||i lần lượt là 0, 1, 2, 3, 4: năm vòng. (Phần 3)'),
      q('int n = 3; while (n > 0) { System.out.println(n); } What happens?|||int n = 3; while (n > 0) { System.out.println(n); } Chuyện gì xảy ra?', ['Prints 3 2 1|||In 3 2 1', 'Prints 3 once|||In 3 một lần', 'Prints 3 forever|||In 3 mãi không dừng', 'Does not compile|||Không biên dịch được'], 2, 'Nothing inside the loop changes n, so the condition stays true. (Part 3)|||Trong vòng lặp không có gì làm đổi n nên điều kiện luôn đúng. (Phần 3)'),
      q('int[] a = {10, 20, 30}; Which is the last element?|||int[] a = {10, 20, 30}; Phần tử cuối là cái nào?', ['a[3]', 'a[a.length]', 'a[a.length - 1]', 'a[last]'], 2, 'Indexes run from 0 to length - 1. a[3] and a[a.length] both cause ArrayIndexOutOfBoundsException. (Part 4)|||Chỉ số chạy từ 0 đến length - 1. a[3] và a[a.length] đều gây ArrayIndexOutOfBoundsException. (Phần 4)'),
      q('You look for the largest number in an array. What is the safe starting value of max?|||Bạn tìm số lớn nhất trong mảng. Giá trị khởi đầu an toàn của max là gì?', ['0', '-1', 'a[0]', 'a.length'], 2, 'With max = 0, an array of negative numbers gives the wrong answer 0. (Part 4)|||Để max = 0 thì mảng toàn số âm ra kết quả sai là 0. (Phần 4)'),
      q('static void addTen(int x) { x = x + 10; } After int n = 5; addTen(n); what is n?|||static void addTen(int x) { x = x + 10; } Sau int n = 5; addTen(n); thì n bằng mấy?', ['15', '10', '5', '0'], 2, 'The method changed its own copy. To keep the change, return the new value. (Part 5)|||Phương thức chỉ đổi bản sao của nó. Muốn giữ thay đổi thì trả giá trị mới về. (Phần 5)'),
    ],
  },
};

/* ═════════════ Nhánh cài đặt cho Spring Boot ═════════════ */
const RUNTIMES = json(`
{
  // Hai JDK trên một máy: 21 cho mọi thứ, 8 chỉ khi ôn thi PE
  "java.configuration.runtimes": [
    { "name": "JavaSE-21", "path": "/duong/dan/toi/jdk-21", "default": true },
    { "name": "JavaSE-1.8", "path": "/duong/dan/toi/jdk-8" }
  ]
}
`);
const WIN = bash(`
winget install EclipseAdoptium.Temurin.21.JDK
`);
const MAC = bash(`
brew install --cask temurin@21
`);
const KIEM = bash(`
java -version
javac -version
`);
const RA_KIEM = out(`
openjdk version "21.0.9" 2025-10-21
javac 21.0.9
`);
const nhanhSpring = {
  title: '⭐ Learning for Spring Boot? Install only JDK 21 and VS Code|||⭐ Học để làm Spring Boot? Chỉ cài JDK 21 và VS Code',
  slug: 'pro192-cai-moi-truong-spring',
  type: 'LESSON',
  isFreePreview: true,
  description: 'Nhánh cài đặt ngắn cho người học Java để làm backend Spring Boot, chưa cần thi PE: chỉ JDK 21 và VS Code. Có cách kiểm tra, chương trình đầu tiên, bảng đổi thao tác NetBeans sang VS Code, bài nào của PRO192 nên học trước và khi nào mới cần JDK 8.',
  content: bi(`<span class="eyebrow">Section 0 · Setup branch for project work</span>
<h2>Two tools are enough</h2>
<p class="lead">The lesson ${lk('pro192-cai-moi-truong', '"Installing the environment"')} prepares you for the exam room: JDK 8 and NetBeans. If you are learning Java to build a Spring Boot backend, skip both. You need <strong>JDK 21</strong> and <strong>VS Code</strong>.</p>
<h3>Which branch is yours?</h3>
<table>
<thead><tr><th>You are…</th><th>Install</th></tr></thead>
<tbody>
<tr><td>learning to build a project with Spring Boot</td><td>JDK 21 + VS Code (this lesson)</td></tr>
<tr><td>taking PRO192 this term, with a PE exam</td><td>JDK 8 + NetBeans, following ${lk('pro192-cai-moi-truong', 'the exam setup')}</td></tr>
<tr><td>doing both</td><td>this lesson now; add JDK 8 and NetBeans two or three weeks before the PE</td></tr>
</tbody>
</table>
<p>Why 21: Spring Boot 4 needs Java 17 or newer, so JDK 8 cannot run it. JDK 21 is a long-term support (LTS) release, and it also compiles all the Java 8 code of this course.</p>
<h3>Goals</h3>
<ul>
<li>Install JDK 21 and check it with two commands.</li>
<li>Set up VS Code for Java without extensions that fight each other.</li>
<li>Run and debug one program.</li>
<li>Know what to do when a lesson says "in NetBeans, click…".</li>
</ul>
<h2>1. Install JDK 21</h2>
<p>Windows, in PowerShell:</p>
${WIN}
<p>macOS, with Homebrew:</p>
${MAC}
<p>Or download the installer from <a href="https://adoptium.net/temurin/releases/?version=21" target="_blank" rel="noopener">adoptium.net</a> and choose version 21. Then open a <strong>new</strong> terminal and check:</p>
${KIEM}
<p>The two lines that matter look like this. Your last numbers can be newer; the first number must be 21:</p>
${RA_KIEM}
<h2>2. Set up VS Code</h2>
<ol>
<li>Install VS Code from <a href="https://code.visualstudio.com/" target="_blank" rel="noopener">code.visualstudio.com</a>.</li>
<li>Open Extensions (<code>Ctrl+Shift+X</code>, on a Mac <code>⇧⌘X</code>) and install <strong>Extension Pack for Java</strong> by Microsoft. It brings the Java language support, the debugger, the test runner and Maven.</li>
<li>When you reach Spring Boot, also install <strong>Spring Boot Extension Pack</strong> by VMware.</li>
</ol>
<div class="pitfall"><strong>One Java language extension is enough.</strong> The pack uses "Language Support for Java" by Red Hat. If "Java" by Oracle or "Java Language Support" by George Fraser is enabled too, you get duplicate suggestions, duplicate errors, or a Run button that behaves strangely. Disable the extra ones: open Extensions, search <code>@enabled java</code>, click the gear, choose <strong>Disable</strong>.</div>
<h2>3. First program</h2>
<ol>
<li>Create a folder <code>java-basics</code> and open that <em>folder</em> in VS Code (File → Open Folder), not a single file.</li>
<li>Create <code>Hello.java</code> and type:</li>
</ol>
${ma('hello')}
<ol start="3">
<li>Wait until the status bar at the bottom stops loading, then click <strong>Run</strong> above <code>main</code>.</li>
<li>Click just left of the line number of <code>println</code>. A red dot appears: a <strong>breakpoint</strong>. Click <strong>Debug</strong>. The program stops there. Press <code>F10</code> for the next line and <code>F5</code> to continue.</li>
</ol>
${out(VD.hello.ra)}
<h2>4. When a lesson says NetBeans</h2>
<table>
<thead><tr><th>In NetBeans</th><th>In VS Code</th></tr></thead>
<tbody>
<tr><td>File → New Project</td><td>Command Palette (<code>Ctrl+Shift+P</code>, <code>⇧⌘P</code>) → <strong>Java: Create Java Project</strong></td></tr>
<tr><td>Run File</td><td><strong>Run</strong> above <code>main</code></td></tr>
<tr><td>Debug File</td><td><strong>Debug</strong> above <code>main</code>, or <code>F5</code></td></tr>
<tr><td>Insert Code (getters, constructor)</td><td>right click → <strong>Source Action…</strong></td></tr>
<tr><td>Format</td><td><code>Shift+Alt+F</code> (<code>⇧⌥F</code>)</td></tr>
<tr><td>Rename / Refactor</td><td><code>F2</code></td></tr>
<tr><td>Set the project to JDK 8</td><td>skip it, stay on 21</td></tr>
</tbody>
</table>
<h2>5. What to study first</h2>
<ol>
<li>Never learned to program: ${lk('pro192-java-tu-so-0', 'Java from zero')}, then 1.C and 1.D.</li>
<li>Chapters 1 to 8 of this course: classes, encapsulation, inheritance, interfaces, exceptions, collections. Spring Boot uses these every day.</li>
<li>The "in depth" part: generics, lambda, stream, record, Maven, JUnit 5.</li>
<li>Then the <a href="/courses/spring-boot">Spring Boot course</a>, and ${'<a href="/courses/ide-va-do-nghe-dev/learn?lessonSlug=ide-1-7-java-spring-vscode">running Java and Spring Boot in VS Code</a>'}.</li>
</ol>
<p>You can leave the PE and FE practice, the Java 8 exam rules and the NetBeans steps for later.</p>
<h2>6. Adding JDK 8 later for the exam</h2>
<p>Two JDKs can live on one machine. Install JDK 8 as shown in the exam setup, then tell VS Code about both (Command Palette → <strong>Preferences: Open User Settings (JSON)</strong>):</p>
${RUNTIMES}
<p>Keep 21 as the default. For the exam, practise on NetBeans at least a few times, because the lab PCs do not have VS Code set up for you.</p>
<h2>Common mistakes</h2>
${loi(true, [
    ['<code>java</code> is not recognized / command not found', 'The terminal was open before the installation. Open a new one. Still failing on Windows: reinstall and tick "Add to PATH".'],
    ['<code>java -version</code> shows 1.8 or another version', 'An older JDK comes first in PATH. On Windows move the JDK 21 <code>bin</code> folder to the top of Path; on a Mac run <code>/usr/libexec/java_home -V</code> to list what is installed.'],
    ['No Run button above <code>main</code>', 'You opened a single file, or the extension is still loading. Open the folder and wait.'],
    ['Red lines everywhere, but the program runs', 'Command Palette → <strong>Java: Clean Java Language Server Workspace</strong>, then restart.'],
  ])}
<h2>Your turn</h2>
<ol>
<li>Run the two check commands and write down both versions.</li>
<li>Change <code>Hello</code> to print your name and the result of <code>7 / 2</code>. Guess before running.</li>
<li>Put a breakpoint on the second line, start Debug, and look at the Variables panel on the left.</li>
<li>Delete one <code>;</code>. Read the error in the Problems panel (<code>Ctrl+Shift+M</code>, <code>⇧⌘M</code>), then fix it.</li>
</ol>
<h3>Check yourself</h3>
<details><summary>Can JDK 21 compile the Java 8 examples in this course?</summary><p>Yes. New JDKs still understand older code. The problem is the other way round: code using new features does not compile on JDK 8.</p></details>
<details><summary>You installed JDK 21, but VS Code says it cannot find a JDK. What do you check first?</summary><p>Restart VS Code completely, then run <code>java -version</code> in its terminal. If that works, use Command Palette → <strong>Java: Configure Java Runtime</strong>.</p></details>
<details><summary>When do you really need NetBeans?</summary><p>Only when you take the PRO192 practical exam, because the lab PCs use it.</p></details>
<p><em>Checked on 26 December 2026 with OpenJDK 21.0.9 and VS Code 1.124.2 on macOS. The Windows command was not run on a Windows machine for this lesson.</em></p>`,
  `<span class="eyebrow">Mục 0 · Nhánh cài đặt cho người làm dự án</span>
<h2>Hai công cụ là đủ</h2>
<p class="lead">Bài ${lk('pro192-cai-moi-truong', '"Cài môi trường"')} chuẩn bị cho phòng thi: JDK 8 và NetBeans. Nếu bạn học Java để làm backend Spring Boot thì bỏ qua cả hai. Bạn chỉ cần <strong>JDK 21</strong> và <strong>VS Code</strong>.</p>
<h3>Bạn thuộc nhánh nào?</h3>
<table>
<thead><tr><th>Bạn đang…</th><th>Hãy cài</th></tr></thead>
<tbody>
<tr><td>học để làm dự án Spring Boot</td><td>JDK 21 + VS Code (bài này)</td></tr>
<tr><td>học môn PRO192 kỳ này, có thi PE</td><td>JDK 8 + NetBeans, theo ${lk('pro192-cai-moi-truong', 'bài cài cho phòng thi')}</td></tr>
<tr><td>làm cả hai</td><td>bài này trước; thêm JDK 8 và NetBeans khoảng hai, ba tuần trước ngày thi PE</td></tr>
</tbody>
</table>
<p>Vì sao là 21: Spring Boot 4 cần Java 17 trở lên nên JDK 8 không chạy được. JDK 21 là bản hỗ trợ dài hạn (LTS), và vẫn biên dịch được mọi mã Java 8 trong khóa này.</p>
<h3>Mục tiêu</h3>
<ul>
<li>Cài JDK 21 và kiểm tra bằng hai lệnh.</li>
<li>Chuẩn bị VS Code cho Java, không để các tiện ích giẫm chân nhau.</li>
<li>Chạy và gỡ lỗi (debug) được một chương trình.</li>
<li>Biết làm gì khi bài học viết "trong NetBeans, bấm…".</li>
</ul>
<h2>1. Cài JDK 21</h2>
<p>Windows, trong PowerShell:</p>
${WIN}
<p>macOS, dùng Homebrew:</p>
${MAC}
<p>Hoặc tải bộ cài ở <a href="https://adoptium.net/temurin/releases/?version=21" target="_blank" rel="noopener">adoptium.net</a>, chọn bản 21. Sau đó mở một terminal <strong>mới</strong> và kiểm tra:</p>
${KIEM}
<p>Hai dòng cần nhìn giống như dưới đây. Các số phía sau có thể mới hơn, nhưng số đầu phải là 21:</p>
${RA_KIEM}
<h2>2. Chuẩn bị VS Code</h2>
<ol>
<li>Cài VS Code từ <a href="https://code.visualstudio.com/" target="_blank" rel="noopener">code.visualstudio.com</a>.</li>
<li>Mở Extensions (<code>Ctrl+Shift+X</code>, trên Mac là <code>⇧⌘X</code>), cài <strong>Extension Pack for Java</strong> của Microsoft. Gói này có sẵn phần hỗ trợ ngôn ngữ Java, bộ gỡ lỗi, bộ chạy test và Maven.</li>
<li>Khi học tới Spring Boot, cài thêm <strong>Spring Boot Extension Pack</strong> của VMware.</li>
</ol>
<div class="pitfall"><strong>Chỉ cần một tiện ích ngôn ngữ Java.</strong> Gói trên dùng "Language Support for Java" của Red Hat. Nếu bật thêm "Java" của Oracle hay "Java Language Support" của George Fraser, bạn sẽ thấy gợi ý trùng, lỗi báo hai lần, hoặc nút Run hoạt động lạ. Hãy tắt các tiện ích thừa: mở Extensions, tìm <code>@enabled java</code>, bấm bánh răng, chọn <strong>Disable</strong>.</div>
<h2>3. Chương trình đầu tiên</h2>
<ol>
<li>Tạo thư mục <code>java-basics</code> rồi mở cả <em>thư mục</em> trong VS Code (File → Open Folder), không mở riêng một file.</li>
<li>Tạo <code>Hello.java</code> và gõ:</li>
</ol>
${ma('hello')}
<ol start="3">
<li>Đợi thanh trạng thái phía dưới tải xong, rồi bấm <strong>Run</strong> phía trên <code>main</code>.</li>
<li>Bấm vào sát bên trái số dòng của <code>println</code>. Một chấm đỏ hiện ra: đó là <strong>điểm dừng (breakpoint)</strong>. Bấm <strong>Debug</strong>, chương trình sẽ dừng ở đó. <code>F10</code> để chạy dòng kế tiếp, <code>F5</code> để chạy tiếp.</li>
</ol>
${out(VD.hello.ra)}
<h2>4. Khi bài học viết NetBeans</h2>
<table>
<thead><tr><th>Trong NetBeans</th><th>Trong VS Code</th></tr></thead>
<tbody>
<tr><td>File → New Project</td><td>Command Palette (<code>Ctrl+Shift+P</code>, <code>⇧⌘P</code>) → <strong>Java: Create Java Project</strong></td></tr>
<tr><td>Run File</td><td><strong>Run</strong> phía trên <code>main</code></td></tr>
<tr><td>Debug File</td><td><strong>Debug</strong> phía trên <code>main</code>, hoặc <code>F5</code></td></tr>
<tr><td>Insert Code (getter, constructor)</td><td>bấm chuột phải → <strong>Source Action…</strong></td></tr>
<tr><td>Format</td><td><code>Shift+Alt+F</code> (<code>⇧⌥F</code>)</td></tr>
<tr><td>Rename / Refactor</td><td><code>F2</code></td></tr>
<tr><td>Đặt project dùng JDK 8</td><td>bỏ qua, giữ bản 21</td></tr>
</tbody>
</table>
<h2>5. Học phần nào trước</h2>
<ol>
<li>Chưa từng lập trình: ${lk('pro192-java-tu-so-0', 'Java từ số 0')}, rồi 1.C và 1.D.</li>
<li>Chương 1 đến 8 của khóa này: lớp, đóng gói, kế thừa, interface, ngoại lệ, collections. Spring Boot dùng chúng hằng ngày.</li>
<li>Phần "Chuyên sâu": generics, lambda, stream, record, Maven, JUnit 5.</li>
<li>Rồi sang <a href="/courses/spring-boot">khóa Spring Boot</a>, và bài ${'<a href="/courses/ide-va-do-nghe-dev/learn?lessonSlug=ide-1-7-java-spring-vscode">chạy Java và Spring Boot trên VS Code</a>'}.</li>
</ol>
<p>Phần luyện PE, FE, quy tắc thi Java 8 và các bước NetBeans có thể để sau.</p>
<h2>6. Khi cần thêm JDK 8 để đi thi</h2>
<p>Hai JDK sống chung trên một máy được. Cài JDK 8 theo bài cài cho phòng thi, rồi khai cả hai với VS Code (Command Palette → <strong>Preferences: Open User Settings (JSON)</strong>):</p>
${RUNTIMES}
<p>Giữ bản 21 làm mặc định. Trước khi thi, hãy tập trên NetBeans ít nhất vài lần, vì máy phòng lab không có sẵn VS Code đã cài đặt cho bạn.</p>
<h2>Lỗi hay gặp</h2>
${loi(false, [
    ['<code>java</code> is not recognized / command not found', 'Terminal đã mở từ trước khi cài. Mở terminal mới. Windows vẫn lỗi thì cài lại và chọn "Add to PATH".'],
    ['<code>java -version</code> ra 1.8 hoặc bản khác', 'Một JDK cũ đứng trước trong PATH. Trên Windows, đưa thư mục <code>bin</code> của JDK 21 lên đầu Path; trên Mac, chạy <code>/usr/libexec/java_home -V</code> để xem máy có những bản nào.'],
    ['Không thấy nút Run phía trên <code>main</code>', 'Bạn mở riêng một file, hoặc tiện ích còn đang tải. Mở cả thư mục rồi đợi.'],
    ['Gạch đỏ khắp nơi mà chương trình vẫn chạy', 'Command Palette → <strong>Java: Clean Java Language Server Workspace</strong>, rồi khởi động lại.'],
  ])}
<h2>Tự làm</h2>
<ol>
<li>Chạy hai lệnh kiểm tra và ghi lại hai số phiên bản.</li>
<li>Sửa <code>Hello</code> để in tên bạn và kết quả của <code>7 / 2</code>. Đoán trước khi chạy.</li>
<li>Đặt điểm dừng ở dòng thứ hai, bấm Debug và xem bảng Variables bên trái.</li>
<li>Xóa một dấu <code>;</code>. Đọc lỗi trong bảng Problems (<code>Ctrl+Shift+M</code>, <code>⇧⌘M</code>) rồi sửa lại.</li>
</ol>
<h3>Tự kiểm tra</h3>
<details><summary>JDK 21 có biên dịch được các ví dụ Java 8 trong khóa này không?</summary><p>Có. JDK mới vẫn hiểu mã cũ. Chiều ngược lại mới có vấn đề: mã dùng tính năng mới không biên dịch được trên JDK 8.</p></details>
<details><summary>Đã cài JDK 21 mà VS Code báo không tìm thấy JDK. Kiểm gì trước?</summary><p>Tắt hẳn VS Code rồi mở lại, chạy <code>java -version</code> trong terminal của nó. Lệnh chạy được thì dùng Command Palette → <strong>Java: Configure Java Runtime</strong>.</p></details>
<details><summary>Khi nào thật sự cần NetBeans?</summary><p>Chỉ khi bạn thi thực hành PRO192, vì máy phòng lab dùng nó.</p></details>
<p><em>Đã kiểm ngày 26/12/2026 với OpenJDK 21.0.9 và VS Code 1.124.2 trên macOS. Lệnh cài cho Windows chưa được chạy thử trên máy Windows trong lần soạn này.</em></p>`),
};

/** Lời chỉ đường đặt lên đầu một bài sẵn có (không đổi phần còn lại của bài). */
const chiDuong = (en, vi) => bi(`<div class="callout ok">${en}</div>`, `<div class="callout ok">${vi}</div>`);
const DUONG = {
  'pro192-cai-moi-truong': chiDuong(
    `<strong>Learning for Spring Boot, not for the exam?</strong> You only need JDK 21 and VS Code. Go to ${lk('pro192-cai-moi-truong-spring', 'the short setup')} and skip this lesson.`,
    `<strong>Học để làm Spring Boot, chưa cần thi?</strong> Bạn chỉ cần JDK 21 và VS Code. Sang ${lk('pro192-cai-moi-truong-spring', 'bài cài ngắn')} và bỏ qua bài này.`),
  'pro192-1-2-cu-phap-java': chiDuong(
    `<strong>Never learned C?</strong> Do ${lk('pro192-java-tu-so-0', '"Java from zero"')} first. This lesson compares Java with C.`,
    `<strong>Chưa học C?</strong> Hãy học ${lk('pro192-java-tu-so-0', '"Java từ số 0"')} trước. Bài này so sánh Java với C.`),
};
export const themChiDuong = (b) => (DUONG[b.slug] ? { ...b, content: `${DUONG[b.slug]}\n${b.content}` } : b);
export default { nhanhSpring, tuSo0, tuSo0Quiz };
