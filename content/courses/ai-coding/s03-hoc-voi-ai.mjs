/**
 * Chương 3 — Học nhanh hơn với AI (khoá ai-coding). Bài đã soạn; ghép theo slug vào khung() trong ai-coding.mjs.
 * Kết quả lệnh = chạy thật trên repo lab datlich, Node 22.23.3 · git 2.51.1 · npm 10.9.9 · gitleaks 8.30.1, ngày 27/12/2026.
 * Đoạn "AI trả lời" và các diff mang lỗi do người soạn viết làm ví dụ minh hoạ, không gọi mô hình nào.
 */
import G03_1 from './giang/aic-03-1.mjs';
import G03_2 from './giang/aic-03-2.mjs';
import G03_3 from './giang/aic-03-3.mjs';
import G03_4 from './giang/aic-03-4.mjs';

export default {
  lessons: [
    {
      title: "3.1 — AI as a tutor, not a ghostwriter|||3.1 — AI là gia sư, không phải người làm hộ",
      slug: "ai-3-1-gia-su",
      type: "LESSON",
      isFreePreview: true,
      description: "Học với AI mà vẫn tự giỏi lên: đọc quy định môn học trước, tự làm 20 phút, xin gợi ý theo bốn bậc, rồi để AI hỏi ngược lại. Có một bài tập chạy thật từ test đỏ tới xanh chỉ nhờ một câu gợi ý.",
      content: `
${G03_1}
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.1</span>
<h2>AI as a tutor, not a ghostwriter</h2>
<p class="lead">With the same tool, one student improves faster and another reaches the exam unable to write a loop. The difference is in the questions they send. This lesson gives you a way to study with AI: try first, ask for hints step by step, then let the AI question you.</p>

<h3>Goals</h3>
<ul>
<li>Tell a question that helps you learn from one that asks for the work to be done.</li>
<li>Go through one exercise with hints, using code and tests that really run.</li>
<li>Know what comes first: reading the rules of your course.</li>
</ul>

<h3>First of all: the rules of your school and your lecturer</h3>
<p>Before opening an AI for graded work, answer three questions: does this course allow AI, for which parts, and how must it be declared? Look in the syllabus, the school regulations and the assignment text. If you find nothing, ask the lecturer in writing and keep the answer.</p>
<p>The author searched the web on 27 December 2026 and <strong>did not find a public official document</strong> from FPT University that covers this specifically. So this lesson does not claim that the school allows or forbids it. Rules may also differ between courses. A sample message:</p>
<div class="out">Dear ..., I am ... from class ..., course ...
Before I start Assignment 1, may I ask whether I can use AI tools to
(1) explain concepts, (2) give hints while debugging, (3) draft code?
If so, where should I declare it, and is there a form? Thank you.</div>
<p>If AI is not allowed for a piece of work, do not use it, not even "just a little". If it is allowed, declare exactly what it helped with. Everything below applies only inside what is permitted, and always applies to your own self-study.</p>

<h3>Why asking for the answer teaches you less</h3>
<p>An experiment with nearly 1,000 high-school students in Turkey, published in PNAS in 2025, compared three groups practising maths. The group with an ordinary ChatGPT-style AI did 48% better on practice problems than the group without AI. In the exam without AI, that same group scored <strong>17%</strong> lower. A third group used an AI told to give hints and not answers: they practised far better, and in the exam they were about level with the group without AI.</p>
<p>That was school maths, not programming, and it is one study. It does fit what you read in lesson 2.5. The hard part of practice is the part that builds the skill. If AI does the hard part, the homework score rises and the skill does not.</p>

<h3>Four levels of hints</h3>
<p>Climb one level at a time and stop as soon as you can continue alone:</p>
<ol>
<li><strong>Level 1, concept:</strong> "Which concepts does this problem need? Names only, no method yet."</li>
<li><strong>Level 2, a guiding question:</strong> "This is how I am thinking. Ask me one question that helps me see my mistake. Do not give the answer."</li>
<li><strong>Level 3, a similar example:</strong> "Show me an example with the same idea but a different problem."</li>
<li><strong>Level 4, the solution:</strong> only after a serious attempt when you are still stuck. Then close it and write it again from scratch.</li>
</ol>

<h3>A real exercise: merging time ranges</h3>
<p>The problem: <em>given a list of time ranges, merge the ones that touch or overlap.</em> For example, 9:00–10:00 and 10:00–11:00 become 9:00–11:00. The tests come first, in <code>gop.test.mjs</code> (<code>gop</code> = merge). They cover ranges that touch, ranges that are apart, and a small range inside a large one:</p>
<pre><code class="language-javascript">import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gop } from './gop.mjs';

test('hai khoảng chạm nhau', () =&gt; assert.deepEqual(gop([[540, 600], [600, 660]]), [[540, 660]]));
test('hai khoảng rời nhau', () =&gt; assert.deepEqual(gop([[540, 600], [700, 760]]), [[540, 600], [700, 760]]));
test('khoảng nhỏ nằm gọn trong khoảng lớn', () =&gt; assert.deepEqual(gop([[540, 720], [560, 600]]), [[540, 720]]));</code></pre>
<p><strong>Try first.</strong> Set a timer for 20 minutes. This is the first draft, <code>gop.mjs</code>:</p>
<pre><code class="language-javascript">export function gop(ds) {
  const ra = [];
  for (const [dau, cuoi] of ds.toSorted((a, b) =&gt; a[0] - b[0])) {
    const truoc = ra.at(-1);
    if (truoc &amp;&amp; dau &lt;= truoc[1]) truoc[1] = cuoi;
    else ra.push([dau, cuoi]);
  }
  return ra;
}</code></pre>
<div class="out">$ node --test gop.test.mjs | grep -E '^(not ok|ok|# (tests|pass|fail))'
ok 1 - hai khoảng chạm nhau
ok 2 - hai khoảng rời nhau
not ok 3 - khoảng nhỏ nằm gọn trong khoảng lớn
# tests 3
# pass 2
# fail 1</div>
<p>Two green, one red. Do not paste the file with "fix this for me". First write down what you are thinking. The exchange below is an <strong>illustration</strong> written by the author:</p>
<div class="out">You: I am learning, so please do not give me fixed code. Task: merge time ranges
     that touch or overlap. I sort by start time; if the new range starts before
     the old one ends, I extend the old one. The test [540,720] and [560,600]
     gives [540,600], expected [540,720]. Ask me one question so I can find it.

AI (illustration): When you merge, you give the old range a new end point.
     For 560-600, which lies completely inside 540-720, which number should the
     end be after merging, and which number does your code choose?</div>
<p>That question is enough. The end must be the <em>larger</em> of the two numbers, while the code always takes the one from the later range. You change one line yourself, <code>truoc[1] = cuoi</code> into <code>truoc[1] = Math.max(truoc[1], cuoi)</code>:</p>
<div class="out">$ node --test gop.test.mjs | grep -E '^(not ok|ok|# (tests|pass|fail))'
ok 1 - hai khoảng chạm nhau
ok 2 - hai khoảng rời nhau
ok 3 - khoảng nhỏ nằm gọn trong khoảng lớn
# tests 3
# pass 3
# fail 0</div>
<p>The fix is tiny. But you went through the "ah, a range inside another" moment yourself, and next time you will think of that case. Had you taken the fixed code, you would have a correct function and nothing more.</p>
<p>A good message has four parts: <strong>I am learning</strong>, <strong>the task</strong>, <strong>my thinking</strong>, and <strong>the kind of help I want</strong>. The third matters most. If you cannot write it, you need to reread the lesson before you need an AI.</p>

<h3>Check your understanding with questions back</h3>
<p>When you are done, swap roles. Send this:</p>
<div class="out">This is a function I just wrote. Act as an examiner and ask me 5 questions, one at a time.
Include: one "why this line", one "what if this line is removed", one about unusual
input, one about complexity, and one that changes the requirement. Wait for my answer
before commenting. If I am wrong, only say where. Do not answer for me.</div>
<p>The AI can judge wrongly too. If it says your code fails in some case, write that case as a test. The test decides, not whoever sounds more confident. For example, ask yourself: does <code>gop</code> change its input array? <code>toSorted</code> returns a new array and <code>ra.push([dau, cuoi])</code> creates new pairs, so no. One <code>assert</code> can confirm it.</p>

<h3>Set a study mode once</h3>
<p>Saying "do not give the answer" every time is easy to forget. You can write it once. According to the Claude Code documentation (checked 27 December 2026), the tool has a response style called <em>Learning</em>: it explains its choices and leaves small pieces marked <code>TODO(human)</code> for you to write. Switch with <code>/output-style learning</code> or through <code>/config</code>. Command names can change between versions, so check the documentation for yours. With other tools, put this at the start of the chat or in the instruction file:</p>
<div class="out">I am learning. By default give hints only, in this order: concept, guiding question, other example.
Give a full solution only when I write exactly: "show me the solution".
When I finish, ask me 3 questions to check that I understand.</div>
<p>This is an instruction, not a lock. The model may forget it, and you can always type the sentence that asks for the solution. The discipline is still yours.</p>

<h3>Use Claude to learn without handing over your brain</h3>
<p>Everything above fits into one rhythm. Keep the order, whatever tool you use next year:</p>
<ol>
<li><strong>Try</strong> alone for 20 minutes, even if the draft is bad.</li>
<li><strong>Ask for one hint</strong>, after you have written down what you think.</li>
<li><strong>Do it yourself</strong> until it works.</li>
<li><strong>Then ask for a mark</strong>: where it is weak, not how to repair it.</li>
</ol>
<p>The AI comes in at steps 2 and 4. Steps 1 and 3 are yours. In lesson 10.12 four lines in a file hold Claude to this order: asked to "just fix it", it said no and asked a question back.</p>
<a class="link-card lien-ket-cheo" href="/courses/ai-coding/learn?lessonSlug=ai-10-12-moi-noi" target="_blank" rel="noopener"><span class="lc-ico">🎓</span><span class="lc-body"><span class="lc-title">This course · 10.12: Learning with Claude</span><span class="lc-sub">The four lines, and what Claude answered</span></span></a>

<h3>When it is fine to let AI do it</h3>
<p>Not every task is for learning. Bulk renaming, sample data, boilerplate you have already written many times: giving that to AI is reasonable if the rules allow it. One question helps you decide: <em>"Is this skill something the course is teaching, or something an interviewer will ask about?"</em> If yes, do it yourself.</p>

<h3>Common mistakes</h3>
<ul>
<li>Asking after two minutes. You have not had time to learn where you are stuck.</li>
<li>Jumping to level 4 and telling yourself "reading it is enough". Close it and write from scratch to find out.</li>
<li>Handing in AI-written parts without declaring them where the course requires it. The risk is far bigger than one assignment grade.</li>
</ul>

<h3>Your turn</h3>
<ol>
<li>Find the AI rules of one course you are taking. Note the source, or send your lecturer the question above.</li>
<li>Write <code>tongPhut(ds)</code>: the total number of busy minutes, counting overlaps once. Work alone for 20 minutes, then ask for hints, up to level 2 only. <em>Hint: you already have <code>gop</code>.</em></li>
<li>Use the "5 questions" message on an exercise you handed in last week. Write down the question you could not answer.</li>
</ol>

<h3>Check yourself</h3>
<details><summary>1. How do "write a merge function for me" and "ask me one question so I see my mistake" differ?</summary><p>The first moves the hard part to the AI. The second keeps it with you, and the AI only points where to look.</p></details>
<details><summary>2. In the Turkish study, why did the ordinary-AI group practise better but do worse in the exam?</summary><p>According to the authors, many students used it as a crutch and asked for answers while practising. In the exam the crutch was gone.</p></details>
<details><summary>3. You cannot find any AI rule for your course. Does that mean it is allowed?</summary><p>No. Ask the lecturer in writing before using it for graded work.</p></details>

<h3>Sources (checked 27 December 2026)</h3>
<ul>
<li>Bastani et al., <a href="https://ideas.repec.org/a/nas/journl/v122y2025pe2422633122.html" target="_blank" rel="noopener">Generative AI without guardrails can harm learning</a>, PNAS 122(26), 2025; <a href="https://knowledge.wharton.upenn.edu/article/without-guardrails-generative-ai-can-harm-education/" target="_blank" rel="noopener">Wharton summary</a></li>
<li><a href="https://code.claude.com/docs/en/output-styles" target="_blank" rel="noopener">Claude Code: output styles</a></li>
</ul>

<h3>Summary</h3>
<ul>
<li>Course rules come first. If you cannot find them, ask; if you use AI, declare it.</li>
<li>Work alone for 20 minutes, then climb the hints one level at a time.</li>
<li>When finished, let the AI question you. Settle disagreements with a test.</li>
</ul>
<p><em>Environment: macOS, Node 22.23.3, run on 27 December 2026.</em></p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.1</span>
<h2>AI là gia sư, không phải người làm hộ</h2>
<p class="lead">Cùng một công cụ, một bạn dùng và tiến bộ nhanh hơn, một bạn dùng và tới phòng thi không viết nổi vòng lặp. Khác nhau ở câu hỏi họ gửi đi. Bài này cho bạn một quy trình học với AI: tự làm trước, xin gợi ý theo bậc, rồi để AI hỏi ngược lại mình.</p>

<h3>Mục tiêu</h3>
<ul>
<li>Phân biệt câu hỏi giúp học và câu hỏi nhờ làm hộ.</li>
<li>Đi hết một bài tập với gợi ý, có mã và test chạy thật.</li>
<li>Biết việc phải làm trước tiên: đọc quy định của môn học.</li>
</ul>

<h3>Việc đầu tiên: quy định của trường và của giảng viên</h3>
<p>Trước khi mở AI cho bài có chấm điểm, hãy trả lời ba câu: môn này có cho dùng AI không, dùng ở phần nào, và phải khai báo ra sao. Tìm trong đề cương môn học, quy chế của trường, phần mô tả bài tập. Không thấy thì hỏi giảng viên bằng văn bản và giữ lại câu trả lời.</p>
<p>Người soạn đã tìm trên web ngày 27/12/2026 và <strong>không tìm thấy văn bản chính thức công khai</strong> của Trường Đại học FPT nói cụ thể về việc này. Vì vậy bài không khẳng định trường cho hay cấm. Quy định cũng có thể khác nhau giữa các môn. Một tin nhắn mẫu:</p>
<div class="out">Em chào thầy/cô, em là ... lớp ... môn ...
Em muốn hỏi trước khi làm Assignment 1: em có được dùng công cụ AI để
(1) giải thích khái niệm, (2) gợi ý khi gỡ lỗi, (3) viết nháp mã không ạ?
Nếu được, em cần khai báo ở đâu và theo mẫu nào? Em cảm ơn thầy/cô.</div>
<p>Nếu bài không cho dùng AI thì không dùng, kể cả "chỉ hỏi một chút". Nếu được dùng, hãy khai báo đúng phần AI đã giúp. Mọi cách học dưới đây chỉ áp dụng trong phạm vi được phép, và luôn áp dụng được cho phần tự học.</p>

<h3>Vì sao "xin đáp án" làm bạn học ít đi</h3>
<p>Một thử nghiệm với gần 1.000 học sinh trung học ở Thổ Nhĩ Kỳ, đăng trên PNAS năm 2025, chia lớp thành ba nhóm khi luyện toán. Nhóm dùng một AI kiểu ChatGPT thông thường làm bài luyện tốt hơn 48% so với nhóm không có AI. Khi thi không có AI, chính nhóm đó lại thấp hơn <strong>17%</strong>. Nhóm thứ ba dùng AI được dặn chỉ cho gợi ý và không đưa đáp án: luyện tốt hơn nhiều, và khi thi thì gần như ngang nhóm không dùng AI.</p>
<p>Đó là toán phổ thông, không phải lập trình, và là một nghiên cứu. Nhưng nó khớp với điều bạn đã đọc ở bài 2.5. Phần khó khi luyện tập chính là phần tạo ra kỹ năng. Nếu AI làm phần khó, điểm bài tập tăng còn kỹ năng thì không.</p>

<h3>Bốn bậc gợi ý</h3>
<p>Hãy leo từng bậc, và dừng ngay khi đủ để tự làm tiếp:</p>
<ol>
<li><strong>Bậc 1, khái niệm:</strong> "Bài này cần kiến thức nào? Chỉ nêu tên, chưa giải thích cách làm."</li>
<li><strong>Bậc 2, câu hỏi dẫn:</strong> "Đây là cách nghĩ của tôi. Hãy hỏi tôi một câu giúp tôi tự thấy chỗ sai. Không đưa đáp án."</li>
<li><strong>Bậc 3, ví dụ tương tự:</strong> "Cho một ví dụ cùng ý tưởng nhưng khác bài toán."</li>
<li><strong>Bậc 4, xem lời giải:</strong> chỉ khi đã thử nghiêm túc và vẫn kẹt. Xem xong thì đóng lại và tự viết từ đầu.</li>
</ol>

<h3>Làm thật một bài: gộp các khoảng giờ</h3>
<p>Đề: <em>cho danh sách khoảng giờ, gộp những khoảng chạm hoặc chồng lên nhau.</em> Ví dụ 9h–10h và 10h–11h thành 9h–11h. Test viết trước, ở <code>gop.test.mjs</code>:</p>
<pre><code class="language-javascript">import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gop } from './gop.mjs';

test('hai khoảng chạm nhau', () =&gt; assert.deepEqual(gop([[540, 600], [600, 660]]), [[540, 660]]));
test('hai khoảng rời nhau', () =&gt; assert.deepEqual(gop([[540, 600], [700, 760]]), [[540, 600], [700, 760]]));
test('khoảng nhỏ nằm gọn trong khoảng lớn', () =&gt; assert.deepEqual(gop([[540, 720], [560, 600]]), [[540, 720]]));</code></pre>
<p><strong>Tự làm trước.</strong> Đặt đồng hồ 20 phút. Đây là bản nháp đầu, <code>gop.mjs</code>:</p>
<pre><code class="language-javascript">export function gop(ds) {
  const ra = [];
  for (const [dau, cuoi] of ds.toSorted((a, b) =&gt; a[0] - b[0])) {
    const truoc = ra.at(-1);
    if (truoc &amp;&amp; dau &lt;= truoc[1]) truoc[1] = cuoi;
    else ra.push([dau, cuoi]);
  }
  return ra;
}</code></pre>
<div class="out">$ node --test gop.test.mjs | grep -E '^(not ok|ok|# (tests|pass|fail))'
ok 1 - hai khoảng chạm nhau
ok 2 - hai khoảng rời nhau
not ok 3 - khoảng nhỏ nằm gọn trong khoảng lớn
# tests 3
# pass 2
# fail 1</div>
<p>Hai xanh, một đỏ. Đừng dán cả tệp với câu "sửa giúp mình". Trước hết hãy viết ra điều bạn đang nghĩ. Đoạn trao đổi sau là <strong>ví dụ minh họa</strong> do người soạn viết:</p>
<div class="out">Bạn: Mình đang học, đừng đưa mã sửa. Đề: gộp các khoảng giờ chạm hoặc chồng nhau.
     Mình sắp theo giờ bắt đầu, rồi nếu khoảng mới bắt đầu trước khi khoảng cũ
     kết thúc thì kéo dài khoảng cũ. Test [540,720] và [560,600] ra [540,600],
     mong đợi [540,720]. Hỏi mình một câu để mình tự tìm ra.

AI (ví dụ minh họa): Khi gộp, bạn gán điểm kết thúc mới cho khoảng cũ.
     Với khoảng 560-600 nằm gọn bên trong 540-720, điểm kết thúc sau khi gộp
     nên là số nào, và mã của bạn đang chọn số nào?</div>
<p>Câu hỏi đó đủ để bạn thấy: kết thúc phải là số <em>lớn hơn</em> trong hai số, còn mã luôn lấy số của khoảng sau. Bạn tự sửa một dòng, <code>truoc[1] = cuoi</code> thành <code>truoc[1] = Math.max(truoc[1], cuoi)</code>:</p>
<div class="out">$ node --test gop.test.mjs | grep -E '^(not ok|ok|# (tests|pass|fail))'
ok 1 - hai khoảng chạm nhau
ok 2 - hai khoảng rời nhau
ok 3 - khoảng nhỏ nằm gọn trong khoảng lớn
# tests 3
# pass 3
# fail 0</div>
<p>Phần sửa rất nhỏ. Nhưng bạn đã tự đi qua bước "à, khoảng nằm gọn bên trong", và lần sau bạn sẽ tự nhớ trường hợp đó. Nếu nhận luôn mã sửa, bạn có một hàm đúng và không có thêm gì.</p>
<p>Một câu gửi đi tốt có bốn phần: <strong>mình đang học</strong>, <strong>đề</strong>, <strong>cách nghĩ của mình</strong>, và <strong>mình muốn được giúp kiểu nào</strong>. Phần thứ ba quan trọng nhất. Nếu bạn không viết nổi nó, bạn cần đọc lại bài học, chưa cần hỏi AI.</p>

<h3>Kiểm hiểu bằng câu hỏi ngược</h3>
<p>Làm xong, đổi vai. Gửi câu này:</p>
<div class="out">Đây là hàm mình vừa viết. Hãy đóng vai người chấm và hỏi mình 5 câu, từng câu một.
Gồm: một câu "vì sao dòng này", một câu "bỏ dòng này thì sao", một câu về dữ liệu
đặc biệt, một câu về độ phức tạp, một câu đổi yêu cầu. Chờ mình trả lời rồi mới
nhận xét. Câu nào mình sai thì chỉ nói sai ở đâu, đừng trả lời hộ.</div>
<p>AI cũng có thể nhận xét sai. Nếu nó nói mã bạn hỏng trong một trường hợp, hãy viết trường hợp đó thành test. Test quyết định, không phải người nói tự tin hơn. Ví dụ, hãy tự hỏi: hàm <code>gop</code> có làm thay đổi mảng đầu vào không? <code>toSorted</code> trả về mảng mới, và <code>ra.push([dau, cuoi])</code> tạo cặp mới, nên không. Bạn kiểm được điều đó bằng một dòng <code>assert</code>.</p>

<h3>Cài sẵn chế độ học</h3>
<p>Nói "đừng đưa đáp án" mỗi lần thì dễ quên. Bạn có thể ghi một lần. Theo tài liệu Claude Code (tra ngày 27/12/2026), công cụ có kiểu trả lời tên là <em>Learning</em>: nó giải thích lựa chọn, và chừa lại vài đoạn đánh dấu <code>TODO(human)</code> để bạn tự viết. Đổi bằng lệnh <code>/output-style learning</code>, hoặc vào <code>/config</code>. Tên lệnh có thể thay đổi theo phiên bản, hãy xem tài liệu của bản bạn dùng. Với công cụ khác, đặt đoạn này ở đầu cuộc trò chuyện hoặc trong tệp chỉ dẫn:</p>
<div class="out">Tôi đang học. Mặc định chỉ đưa gợi ý, theo thứ tự: khái niệm, câu hỏi dẫn, ví dụ khác.
Chỉ đưa lời giải đầy đủ khi tôi viết đúng câu: "cho tôi xem lời giải".
Khi tôi làm xong, hỏi tôi 3 câu để kiểm tôi có hiểu không.</div>
<p>Đây là lời dặn, không phải ổ khóa. Mô hình có thể quên, và bạn luôn có thể gõ câu xin lời giải. Phần kỷ luật vẫn nằm ở bạn.</p>

<h3>Dùng Claude để học mà không giao não</h3>
<p>Tất cả những điều ở trên gói lại thành một nhịp. Giữ đúng thứ tự này, dù sang năm bạn dùng công cụ nào:</p>
<ol>
<li><strong>Thử</strong> một mình 20 phút, bản nháp dở cũng được.</li>
<li><strong>Xin một gợi ý</strong>, sau khi đã viết ra điều mình nghĩ.</li>
<li><strong>Tự làm</strong> cho tới khi chạy.</li>
<li><strong>Rồi mới nhờ chấm</strong>: yếu ở chỗ nào, không nói sửa sao.</li>
</ol>
<p>AI chỉ bước vào ở bước 2 và bước 4. Bước 1 và 3 là của bạn. Ở bài 10.12, bốn dòng trong một tệp giữ được Claude theo đúng thứ tự này: nhờ nó "sửa giúp đi" mà nó từ chối, rồi hỏi ngược lại.</p>
<a class="link-card lien-ket-cheo" href="/courses/ai-coding/learn?lessonSlug=ai-10-12-moi-noi" target="_blank" rel="noopener"><span class="lc-ico">🎓</span><span class="lc-body"><span class="lc-title">Khoá này · 10.12: Học cùng Claude</span><span class="lc-sub">Bốn dòng dặn, và Claude đã trả lời ra sao</span></span></a>

<h3>Khi nào nên để AI làm luôn</h3>
<p>Không phải việc gì cũng để học. Đổi tên hàng loạt, tạo dữ liệu mẫu, viết phần khung lặp lại mà bạn đã tự viết nhiều lần: giao cho AI là hợp lý, nếu quy định cho phép. Một câu hỏi giúp quyết định: <em>"Kỹ năng này có phải là thứ môn học đang dạy, hoặc thứ người phỏng vấn sẽ hỏi không?"</em> Nếu có, tự làm.</p>

<h3>Lỗi hay gặp</h3>
<ul>
<li>Hỏi sau hai phút. Bạn chưa đủ thời gian để biết mình kẹt ở đâu.</li>
<li>Leo thẳng lên bậc 4 rồi tự nhủ "đọc hiểu là được". Hãy đóng lại và viết từ đầu mới biết.</li>
<li>Nộp phần AI viết mà không khai báo ở môn có yêu cầu. Rủi ro lớn hơn nhiều so với điểm số của một bài.</li>
</ul>

<h3>Tự làm</h3>
<ol>
<li>Tìm quy định về AI của một môn bạn đang học. Ghi nguồn, hoặc gửi câu hỏi cho giảng viên theo mẫu trên.</li>
<li>Viết hàm <code>tongPhut(ds)</code>: tổng số phút thật sự bận, không tính trùng phần chồng nhau. Tự làm 20 phút rồi mới xin gợi ý, chỉ tới bậc 2. <em>Gợi ý: bạn đã có <code>gop</code>.</em></li>
<li>Dùng lời dặn "5 câu hỏi" cho một bài tập đã nộp tuần trước. Ghi lại câu bạn không trả lời được.</li>
</ol>

<h3>Tự kiểm</h3>
<details><summary>1. "Viết hộ mình hàm gộp khoảng giờ" và "hỏi mình một câu để mình tự thấy chỗ sai" khác nhau thế nào?</summary><p>Câu đầu chuyển phần khó sang AI. Câu sau giữ phần khó ở lại với bạn, AI chỉ chỉ hướng nhìn.</p></details>
<details><summary>2. Trong nghiên cứu ở Thổ Nhĩ Kỳ, vì sao nhóm AI thông thường luyện tốt hơn mà thi kém hơn?</summary><p>Theo nhóm tác giả, nhiều học sinh dùng AI như cái nạng: hỏi thẳng đáp án khi luyện. Khi thi không còn nạng.</p></details>
<details><summary>3. Bạn không tìm thấy quy định về AI của môn học. Có nên coi là được phép không?</summary><p>Không. Hãy hỏi giảng viên bằng văn bản trước khi dùng cho bài chấm điểm.</p></details>

<h3>Nguồn (tra ngày 27/12/2026)</h3>
<ul>
<li>Bastani và cộng sự, <a href="https://ideas.repec.org/a/nas/journl/v122y2025pe2422633122.html" target="_blank" rel="noopener">Generative AI without guardrails can harm learning</a>, PNAS 122(26), 2025; <a href="https://knowledge.wharton.upenn.edu/article/without-guardrails-generative-ai-can-harm-education/" target="_blank" rel="noopener">bài tóm tắt của Wharton</a></li>
<li><a href="https://code.claude.com/docs/en/output-styles" target="_blank" rel="noopener">Claude Code: output styles</a></li>
</ul>

<h3>Tóm tắt</h3>
<ul>
<li>Quy định của môn học đứng trước. Không thấy thì hỏi, dùng thì khai báo.</li>
<li>Tự làm 20 phút, rồi leo từng bậc gợi ý.</li>
<li>Xong bài thì để AI hỏi ngược lại. Tranh cãi thì viết test.</li>
</ul>
<p><em>Môi trường: macOS, Node 22.23.3, chạy ngày 27/12/2026.</em></p>
</div>
`,
    },
    {
      title: "3.2 — Reading unfamiliar codebases with AI|||3.2 — Đọc codebase lạ cùng AI",
      slug: "ai-3-2-doc-code",
      type: "LESSON",
      isFreePreview: true,
      description: "Đọc repo lạ theo bốn bước: vẽ bản đồ bằng git, hỏi AI một câu hẹp và bắt trích tệp:dòng, tự mở kiểm từng trích dẫn, rồi chứng minh bằng cách phá mã xem test nào đỏ.",
      content: `
${G03_2}
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.2</span>
<h2>Reading an unfamiliar codebase with AI: make it point, then look yourself</h2>
<p class="lead">On your first day as an intern, or the first day you take over a teammate's code, you face a repo you have never seen. AI reads fast and summarises beautifully, even when it is wrong. This lesson gives you three moves: draw a map, follow one path of data, and check every answer through <strong>file:line</strong>.</p>

<h3>Goals</h3>
<ul>
<li>Map an unknown repo in 15 minutes with a few git commands.</li>
<li>Follow one request from start to finish.</li>
<li>Ask AI for file:line references and catch the wrong ones.</li>
</ul>

<h3>Do not start with "explain this project"</h3>
<p>A broad question gets a broad answer: "this is a booking application with a layered architecture". It sounds right and helps you change nothing. Experienced people read an unknown repo with a specific question, such as <em>"what happens when I press Book?"</em>. You do not need to understand the whole repo. You need to understand the path you are about to touch.</p>

<h3>Step 1: draw the map yourself first</h3>
<p>Here we treat the layered <code>datlich</code>, on the branch fixed in <a href="/courses/ai-coding/learn?lessonSlug=ai-2-4-bao-mat">lesson 2.4</a>, as an unknown repo. If you skipped that lesson, any other repo works too; only the line numbers will differ. These commands work in any git project (change the function name to fit):</p>
<div class="out">$ git ls-files | xargs wc -l
       2 .gitignore
       7 package.json
      47 src/api.mjs
      19 src/dich-vu.mjs
      12 src/kho.mjs
       5 src/lich.mjs
      20 test/dat-lich.test.mjs
       7 test/lich.test.mjs
      35 test/quyen.test.mjs
      13 test/xem-huy.test.mjs
     167 total
$ git log --oneline
635a2e7 Xem và hủy: chỉ chủ lịch, CORS theo danh sách
18f072a Xem và hủy lịch
9d0fd08 Bản khởi đầu chương 2: đặt lịch, chống trùng giờ
$ git grep -nE 'req\\.method ===|req\\.url' -- src
src/api.mjs:29:    if (req.method === 'POST' &amp;&amp; req.url === '/lich') {
src/api.mjs:33:    if (req.url.startsWith('/lich/')) {
src/api.mjs:34:      const id = Number(req.url.slice(6));
src/api.mjs:38:      if (req.method === 'GET') return tra(200, lich);
src/api.mjs:39:      if (req.method === 'DELETE') { xoa(id); return tra(200, { daHuy: id }); }
$ git grep -n 'datLich' -- src
src/api.mjs:2:import { datLich, LoiNghiepVu } from './dich-vu.mjs';
src/api.mjs:31:      return tra(201, datLich({ ...body, nguoiDat: nguoi }));
src/dich-vu.mjs:13:export function datLich({ phong, nguoiDat, ngay, batDau, ketThuc }) {
$ git grep -nE '^import .*\\./' -- src
src/api.mjs:2:import { datLich, LoiNghiepVu } from './dich-vu.mjs';
src/api.mjs:3:import { timTheoId, xoa } from './kho.mjs';
src/dich-vu.mjs:1:import { TOI_DA_PHUT, trungLich } from './lich.mjs';
src/dich-vu.mjs:2:import { tatCa, them } from './kho.mjs';</div>
<p>Read the output like a map:</p>
<ul>
<li><strong>Which file is big?</strong> <code>api.mjs</code>, 47 lines. That is the entrance.</li>
<li><strong>What does history say?</strong> Three commits, the latest about permissions and CORS. To learn why code looks the way it does, read commit messages.</li>
<li><strong>Where are the entrances?</strong> The <code>req.method</code> lines list what the API accepts: POST, GET, DELETE.</li>
<li><strong>Who calls whom?</strong> The <code>import</code> lines give the diagram: <code>api</code> calls <code>dich-vu</code> and <code>kho</code>; <code>dich-vu</code> calls <code>lich</code> and <code>kho</code>.</li>
</ul>
<p>For React and Spring Boot, look for other keywords: <code>git grep -nE "Mapping\\("</code> finds the controllers, <code>git grep -nE "fetch\\(|axios"</code> and the route definitions cover React. Also read the README, <code>package.json</code> and <code>pom.xml</code>. Fifteen minutes is enough for a first map.</p>

<h3>Step 2: ask the AI a narrow question and demand file:line</h3>
<p>A sample question for any agent that can read the repo:</p>
<div class="out">Trace POST /lich from receiving the request to sending the reply.
One line per step: what happens, and at which file:line.
Only state what you can see in the code. Mark anything you infer as "guess".
Do not edit any file.</div>
<p>File:line references do two things. The AI has to stay close to the code, and you can check each statement in seconds. "Do not edit" tells the agent this is a reading task; running it in a read-only mode is safer still. The answer below is an <strong>illustration</strong> written by the author, with mistakes planted on purpose:</p>
<div class="out">AI (illustration):
1. The API receives POST /lich at src/api.mjs:29.
2. The person booking comes from the session, not from the body: src/api.mjs:31.
3. The start time must be before the end time: src/dich-vu.mjs:9.
4. Clashes are checked right before writing to the store: src/kho.mjs:9.
5. On a clash it returns error 400: src/dich-vu.mjs:17.</div>

<h3>Step 3: open every line yourself</h3>
<p>In VS Code, press Ctrl+P and type <code>src/kho.mjs:9</code> to jump to the line (Cmd+P on a Mac). When there are many references, a small script prints them all for you to read. Save <code>kiem-trich-dan.mjs</code>:</p>
<pre><code class="language-javascript">// Dùng: node kiem-trich-dan.mjs tep:dong [tep:dong ...]. In đúng dòng được trích để bạn tự đọc.
import { readFileSync } from 'node:fs';
for (const trich of process.argv.slice(2)) {
  const [tep, dong] = trich.split(':');
  let noiDung;
  try { noiDung = readFileSync(tep, 'utf8').split('\\n')[dong - 1] ?? 'KHÔNG CÓ DÒNG NÀY'; }
  catch { noiDung = 'KHÔNG CÓ TỆP NÀY'; }
  console.log(trich.padEnd(22), '|', noiDung.trim());
}</code></pre>
<div class="out">$ node kiem-trich-dan.mjs src/api.mjs:29 src/api.mjs:31 src/dich-vu.mjs:9 src/kho.mjs:9 src/dich-vu.mjs:17
src/api.mjs:29         | if (req.method === 'POST' &amp;&amp; req.url === '/lich') {
src/api.mjs:31         | return tra(201, datLich({ ...body, nguoiDat: nguoi }));
src/dich-vu.mjs:9      | if (batDau &gt;= ketThuc) throw new LoiNghiepVu('GIO_KHONG_HOP_LE', 400);
src/kho.mjs:9          | ds.push(moi);
src/dich-vu.mjs:17     | if (trung) throw new LoiNghiepVu('TRUNG_GIO', 409);</div>
<p>Compare each statement with its line:</p>
<ul>
<li>Statements 1, 2 and 3 match. Number 2 needs a little thought: <code>{ ...body, nguoiDat: nguoi }</code> puts <code>nguoiDat</code> last, so even if the body sends another name it is overwritten. This is the same ordering trick as in <a href="/courses/ai-coding/learn?lessonSlug=ai-1-1-giao-viec">lesson 1.1</a>.</li>
<li>Statement 4: <strong>wrong place</strong>. That line only adds to an array and checks nothing. The real clash check is in <code>dich-vu.mjs</code>.</li>
<li>Statement 5: <strong>right line, wrong content</strong>. Line 17 says 409, not 400. This kind is more dangerous, because the reference makes it look trustworthy.</li>
</ul>
<p>Both mistakes have real consequences. Believe number 4 and you will edit the clash rule in <code>kho.mjs</code> and wonder why nothing changes. Believe number 5 and your React screen will wait for a 400 and never show the "time is taken" message.</p>

<h3>Step 4: prove it by running</h3>
<p>After reading, break exactly the spot you think matters and see which test turns red. If you understood it, you can predict the result:</p>
<div class="out">$ sed -i.bak '17s/if (trung)/if (false)/' src/dich-vu.mjs &amp;&amp; git diff -U0 -- src | tail -2
-  if (trung) throw new LoiNghiepVu('TRUNG_GIO', 409);
+  if (false) throw new LoiNghiepVu('TRUNG_GIO', 409);
$ npm test 2&gt;/dev/null | grep -E '^(not ok|# (tests|pass|fail))'
not ok 2 - trùng giờ cùng phòng thì bị từ chối
# tests 16
# pass 15
# fail 1
$ git checkout -- src &amp;&amp; rm src/*.bak &amp;&amp; git status --short</div>
<p>Disabling line 17 turns exactly the "same room, same time" test red. So the clash rule lives here and a test protects it. Restore the code right after the experiment, as the last command does. If no test turns red, you have found a spot without tests, which is also valuable to know.</p>

<h3>Write a one-page map</h3>
<p>The result of a reading session should be a short page written by you, not a chat history:</p>
<div class="out">POST /lich
  api.mjs:27-28    get the user from the session, 401 if missing
  api.mjs:29-31    read the body, call datLich
  dich-vu.mjs:15   kiemGio: valid times, at most 120 minutes -&gt; 400
  dich-vu.mjs:16   compare with bookings in the same room and day -&gt; 409
  dich-vu.mjs:18   save to the store, reply 201
Unclear: data is in memory and is lost on restart. On purpose or temporary? -&gt; ask the team</div>
<p>The "Unclear" line is worth a lot. Code does not say everything: why 120 minutes, why no database yet. The AI will guess a reason that sounds fine. Ask the author, or search commits and issues. Line numbers shift as code changes, so write down the commit you read.</p>

<h3>Use it in your team project</h3>
<p>At the defence you may be asked about a part your teammate wrote. Use the same method: each member picks a path someone else built, draws a one-page map, and the author corrects it. Two hours for the whole team, and everyone can talk about the entire project. For a company repo, ask about the policy before letting an AI read the code.</p>

<h3>Common mistakes</h3>
<ul>
<li>Trusting an answer because it has a file:line. The reference only tells you where to check.</li>
<li>Asking "is there a bug here?" before you understand the code. You will not be able to judge the answer.</li>
<li>Reading the whole repo from top to bottom. Pick one path, finish it, then take the next.</li>
</ul>

<h3>Your turn</h3>
<ol>
<li>Trace <code>DELETE /lich/:id</code> and write a one-page map like the one above, without AI. Then give the AI the same task and compare. <em>Hint: does the owner check come before or after the existence check?</em></li>
<li>Pick a small open-source project you use. Ask one narrow question, demand five references, check all five. Note how many were right.</li>
</ol>

<h3>Check yourself</h3>
<details><summary>1. The AI cites the right line but describes it wrongly. How do you notice?</summary><p>Open the line and compare each detail with the statement: numbers, names, conditions. Checking that the line exists is not enough.</p></details>
<details><summary>2. Why does breaking code on purpose help you understand it?</summary><p>It tests your prediction. If you predict which test turns red, you know what the line does and who depends on it.</p></details>
<details><summary>3. Which questions can AI not answer reliably from code alone?</summary><p>Questions about reasons and intent: why this number, was it deliberate. Look in commits and issues, or ask a person.</p></details>

<h3>Read next</h3>
<a class="link-card lien-ket-cheo" href="/courses/git/learn?lessonSlug=git-2-2-show-va-diff" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Git · 2.2: git show and comparing two points in time</span><span class="lc-sub">Read history to learn why code looks the way it does</span></span></a>

<h3>Summary</h3>
<ul>
<li>Map first, narrow question second.</li>
<li>Make the AI cite file:line, then open it. There are two kinds of error: wrong place, and right place with wrong content.</li>
<li>Test your understanding by predicting which test turns red.</li>
</ul>
<p><em>Environment: macOS, Node 22.23.3, git 2.51.1, run on 27 December 2026.</em></p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.2</span>
<h2>Đọc codebase lạ cùng AI: bắt nó chỉ chỗ, rồi tự mở ra xem</h2>
<p class="lead">Ngày đầu thực tập, hoặc ngày đầu nhận mã của bạn cùng nhóm, bạn đứng trước một repo chưa từng thấy. AI đọc nhanh và tóm tắt rất hay, kể cả khi sai. Bài này cho bạn ba bước: vẽ bản đồ, lần một luồng dữ liệu, và kiểm mọi câu trả lời bằng <strong>tệp:dòng</strong>.</p>

<h3>Mục tiêu</h3>
<ul>
<li>Vẽ bản đồ một repo lạ trong 15 phút bằng vài lệnh git.</li>
<li>Lần đường đi của một request từ đầu tới cuối.</li>
<li>Yêu cầu AI trích tệp:dòng và phát hiện trích dẫn sai.</li>
</ul>

<h3>Đừng bắt đầu bằng "giải thích dự án này"</h3>
<p>Câu hỏi rộng cho câu trả lời rộng: "đây là ứng dụng đặt lịch theo kiến trúc nhiều tầng". Nghe đúng, và không giúp bạn sửa được gì. Người có kinh nghiệm đọc repo lạ bằng một câu hỏi cụ thể, ví dụ <em>"khi bấm Đặt lịch, chuyện gì xảy ra?"</em>. Bạn không cần hiểu toàn bộ repo. Bạn cần hiểu con đường mình sắp chạm vào.</p>

<h3>Bước 1: tự vẽ bản đồ trước</h3>
<p>Ở đây ta coi bản <code>datlich</code> chia tầng, trên nhánh đã vá xong ở <a href="/courses/ai-coding/learn?lessonSlug=ai-2-4-bao-mat">bài 2.4</a>, như một repo lạ. Bạn đã bỏ qua bài đó thì dùng repo nào khác cũng được, chỉ số dòng sẽ khác. Bốn lệnh sau chạy được ở mọi dự án có git (đổi tên hàm cho hợp):</p>
<div class="out">$ git ls-files | xargs wc -l
       2 .gitignore
       7 package.json
      47 src/api.mjs
      19 src/dich-vu.mjs
      12 src/kho.mjs
       5 src/lich.mjs
      20 test/dat-lich.test.mjs
       7 test/lich.test.mjs
      35 test/quyen.test.mjs
      13 test/xem-huy.test.mjs
     167 total
$ git log --oneline
635a2e7 Xem và hủy: chỉ chủ lịch, CORS theo danh sách
18f072a Xem và hủy lịch
9d0fd08 Bản khởi đầu chương 2: đặt lịch, chống trùng giờ
$ git grep -nE 'req\\.method ===|req\\.url' -- src
src/api.mjs:29:    if (req.method === 'POST' &amp;&amp; req.url === '/lich') {
src/api.mjs:33:    if (req.url.startsWith('/lich/')) {
src/api.mjs:34:      const id = Number(req.url.slice(6));
src/api.mjs:38:      if (req.method === 'GET') return tra(200, lich);
src/api.mjs:39:      if (req.method === 'DELETE') { xoa(id); return tra(200, { daHuy: id }); }
$ git grep -n 'datLich' -- src
src/api.mjs:2:import { datLich, LoiNghiepVu } from './dich-vu.mjs';
src/api.mjs:31:      return tra(201, datLich({ ...body, nguoiDat: nguoi }));
src/dich-vu.mjs:13:export function datLich({ phong, nguoiDat, ngay, batDau, ketThuc }) {
$ git grep -nE '^import .*\\./' -- src
src/api.mjs:2:import { datLich, LoiNghiepVu } from './dich-vu.mjs';
src/api.mjs:3:import { timTheoId, xoa } from './kho.mjs';
src/dich-vu.mjs:1:import { TOI_DA_PHUT, trungLich } from './lich.mjs';
src/dich-vu.mjs:2:import { tatCa, them } from './kho.mjs';</div>
<p>Đọc kết quả như đọc bản đồ:</p>
<ul>
<li><strong>Tệp nào lớn?</strong> <code>api.mjs</code> 47 dòng. Đó là cửa vào.</li>
<li><strong>Lịch sử nói gì?</strong> Ba commit, cái gần nhất về quyền và CORS. Muốn biết vì sao mã có dạng này, hãy đọc thông điệp commit.</li>
<li><strong>Cửa vào ở đâu?</strong> Các dòng <code>req.method</code> liệt kê những gì API nhận: POST, GET, DELETE.</li>
<li><strong>Ai gọi ai?</strong> Các dòng <code>import</code> cho sơ đồ: <code>api</code> gọi <code>dich-vu</code> và <code>kho</code>, <code>dich-vu</code> gọi <code>lich</code> và <code>kho</code>.</li>
</ul>
<p>Với dự án React và Spring Boot, tìm cửa vào bằng từ khóa khác: <code>git grep -nE "Mapping\\("</code> cho các controller, <code>git grep -nE "fetch\\(|axios"</code> và phần khai báo route cho React. Đọc thêm README, <code>package.json</code>, <code>pom.xml</code>. Mười lăm phút là đủ cho bản đồ đầu tiên.</p>

<h3>Bước 2: hỏi AI một câu hẹp, bắt trích tệp:dòng</h3>
<p>Câu hỏi mẫu, dùng được cho mọi agent đọc được repo:</p>
<div class="out">Lần theo POST /lich từ lúc nhận request tới lúc trả lời.
Mỗi bước ghi một dòng: việc gì xảy ra, ở tệp:dòng nào.
Chỉ khẳng định điều đọc thấy trong mã. Chỗ nào suy đoán thì ghi "đoán".
Không sửa tệp nào.</div>
<p>Trích tệp:dòng có hai tác dụng. AI phải bám vào mã, và bạn kiểm được từng câu trong vài giây. Câu "không sửa tệp nào" nhắc agent rằng đây là việc đọc; chắc hơn nữa thì chạy nó ở chế độ chỉ đọc. Câu trả lời dưới đây là <strong>ví dụ minh họa</strong> do người soạn viết, có cài sẵn chỗ sai:</p>
<div class="out">AI (ví dụ minh họa):
1. API nhận POST /lich ở src/api.mjs:29.
2. Người đặt lấy từ phiên đăng nhập, không lấy từ body: src/api.mjs:31.
3. Giờ bắt đầu phải nhỏ hơn giờ kết thúc: src/dich-vu.mjs:9.
4. Kiểm trùng giờ ngay trước khi ghi vào kho: src/kho.mjs:9.
5. Nếu trùng, trả lỗi 400: src/dich-vu.mjs:17.</div>

<h3>Bước 3: tự mở từng dòng</h3>
<p>Trong VS Code, bấm Ctrl+P rồi gõ <code>src/kho.mjs:9</code> là tới đúng dòng (máy Mac dùng Cmd+P). Khi có nhiều trích dẫn, một script nhỏ in hết ra cho bạn đọc. Lưu <code>kiem-trich-dan.mjs</code>:</p>
<pre><code class="language-javascript">// Dùng: node kiem-trich-dan.mjs tep:dong [tep:dong ...]. In đúng dòng được trích để bạn tự đọc.
import { readFileSync } from 'node:fs';
for (const trich of process.argv.slice(2)) {
  const [tep, dong] = trich.split(':');
  let noiDung;
  try { noiDung = readFileSync(tep, 'utf8').split('\\n')[dong - 1] ?? 'KHÔNG CÓ DÒNG NÀY'; }
  catch { noiDung = 'KHÔNG CÓ TỆP NÀY'; }
  console.log(trich.padEnd(22), '|', noiDung.trim());
}</code></pre>
<div class="out">$ node kiem-trich-dan.mjs src/api.mjs:29 src/api.mjs:31 src/dich-vu.mjs:9 src/kho.mjs:9 src/dich-vu.mjs:17
src/api.mjs:29         | if (req.method === 'POST' &amp;&amp; req.url === '/lich') {
src/api.mjs:31         | return tra(201, datLich({ ...body, nguoiDat: nguoi }));
src/dich-vu.mjs:9      | if (batDau &gt;= ketThuc) throw new LoiNghiepVu('GIO_KHONG_HOP_LE', 400);
src/kho.mjs:9          | ds.push(moi);
src/dich-vu.mjs:17     | if (trung) throw new LoiNghiepVu('TRUNG_GIO', 409);</div>
<p>Đọc từng cặp câu nói và dòng mã:</p>
<ul>
<li>Câu 1, 2, 3: khớp. Riêng câu 2 cần hiểu thêm một chút. <code>{ ...body, nguoiDat: nguoi }</code> đặt <code>nguoiDat</code> sau cùng, nên dù body có gửi tên khác thì cũng bị ghi đè. Đây là cùng mẹo thứ tự đã gặp ở <a href="/courses/ai-coding/learn?lessonSlug=ai-1-1-giao-viec">bài 1.1</a>.</li>
<li>Câu 4: <strong>sai chỗ</strong>. Dòng đó chỉ thêm vào mảng, không kiểm gì. Phép kiểm trùng thật nằm ở <code>dich-vu.mjs</code>.</li>
<li>Câu 5: <strong>đúng dòng, sai nội dung</strong>. Dòng 17 ghi 409, không phải 400. Đây là kiểu nguy hiểm hơn, vì có trích dẫn nên trông rất đáng tin.</li>
</ul>
<p>Hai lỗi này có hậu quả thật. Tin câu 4, bạn sẽ sửa luật trùng giờ trong <code>kho.mjs</code> và tự hỏi sao không có tác dụng. Tin câu 5, giao diện React của bạn sẽ chờ mã 400 và không bao giờ hiện thông báo "trùng giờ".</p>

<h3>Bước 4: chứng minh bằng cách chạy</h3>
<p>Đọc xong, hãy thử phá đúng chỗ bạn nghĩ là quan trọng, rồi xem test nào đỏ. Nếu hiểu đúng, bạn đoán trước được kết quả:</p>
<div class="out">$ sed -i.bak '17s/if (trung)/if (false)/' src/dich-vu.mjs &amp;&amp; git diff -U0 -- src | tail -2
-  if (trung) throw new LoiNghiepVu('TRUNG_GIO', 409);
+  if (false) throw new LoiNghiepVu('TRUNG_GIO', 409);
$ npm test 2&gt;/dev/null | grep -E '^(not ok|# (tests|pass|fail))'
not ok 2 - trùng giờ cùng phòng thì bị từ chối
# tests 16
# pass 15
# fail 1
$ git checkout -- src &amp;&amp; rm src/*.bak &amp;&amp; git status --short</div>
<p>Vô hiệu dòng 17 thì đúng test "trùng giờ cùng phòng" đỏ. Vậy luật trùng giờ nằm ở đây, và có test bảo vệ nó. Nhớ trả mã về ngay sau khi thử, như lệnh cuối. Nếu không test nào đỏ, bạn vừa tìm ra một chỗ chưa có test, cũng là thông tin quý.</p>

<h3>Ghi lại thành một trang bản đồ</h3>
<p>Kết quả của buổi đọc nên là một trang ngắn do bạn viết, không phải lịch sử chat:</p>
<div class="out">POST /lich
  api.mjs:27-28    lấy người dùng từ phiên, thiếu thì 401
  api.mjs:29-31    đọc body, gọi datLich
  dich-vu.mjs:15   kiemGio: giờ hợp lệ, tối đa 120 phút -&gt; 400
  dich-vu.mjs:16   so với mọi lịch cùng phòng, cùng ngày -&gt; 409
  dich-vu.mjs:18   lưu vào kho, trả 201
Chưa rõ: dữ liệu nằm trong bộ nhớ, tắt máy chủ là mất. Cố ý hay tạm thời? -&gt; hỏi nhóm</div>
<p>Dòng "Chưa rõ" rất có giá. Có những điều mã không nói: vì sao chọn 120 phút, vì sao chưa dùng cơ sở dữ liệu. AI sẽ đoán một lý do nghe hợp lý. Hãy hỏi người viết, hoặc tìm trong commit và issue. Số dòng sẽ lệch khi mã thay đổi, nên hãy ghi kèm mã commit bạn đã đọc.</p>

<h3>Áp vào đồ án nhóm</h3>
<p>Khi bảo vệ, bạn có thể bị hỏi về phần bạn cùng nhóm viết. Hãy dùng đúng cách trên: mỗi người chọn một luồng của người khác, vẽ một trang bản đồ, rồi người viết phần đó sửa chỗ sai. Hai giờ cho cả nhóm, và ai cũng nói được về toàn dự án. Với repo của công ty, hãy hỏi chính sách trước khi cho AI đọc mã.</p>

<h3>Lỗi hay gặp</h3>
<ul>
<li>Thấy có tệp:dòng là tin luôn. Trích dẫn chỉ cho bạn biết phải kiểm ở đâu.</li>
<li>Hỏi "chỗ này có lỗi không?" khi chưa hiểu mã. Bạn sẽ không đánh giá được câu trả lời.</li>
<li>Đọc cả repo từ trên xuống dưới. Hãy chọn một luồng, đi hết, rồi mới sang luồng khác.</li>
</ul>

<h3>Tự làm</h3>
<ol>
<li>Lần luồng <code>DELETE /lich/:id</code>, viết một trang bản đồ như trên, không dùng AI. Rồi đưa AI làm cùng việc và so hai bản. <em>Gợi ý: phép kiểm chủ nằm trước hay sau phép kiểm tồn tại?</em></li>
<li>Chọn một dự án mở nhỏ trên GitHub mà bạn đang dùng. Đặt một câu hỏi hẹp, bắt AI trích năm vị trí, kiểm cả năm. Ghi tỷ lệ đúng.</li>
</ol>

<h3>Tự kiểm</h3>
<details><summary>1. AI trích đúng dòng nhưng nói sai nội dung. Làm sao phát hiện?</summary><p>Mở dòng đó và so từng chi tiết với câu nói: con số, tên, điều kiện. Kiểm dòng có tồn tại là chưa đủ.</p></details>
<details><summary>2. Vì sao cố ý phá mã lại giúp hiểu mã?</summary><p>Nó thử dự đoán của bạn. Đoán đúng test nào đỏ nghĩa là bạn hiểu dòng đó làm gì và ai phụ thuộc vào nó.</p></details>
<details><summary>3. Câu hỏi nào AI không trả lời chắc được từ mã?</summary><p>Câu hỏi về lý do và ý định: vì sao chọn con số này, có cố ý không. Hãy tìm trong commit, issue, hoặc hỏi người.</p></details>

<h3>Đọc tiếp</h3>
<a class="link-card lien-ket-cheo" href="/courses/git/learn?lessonSlug=git-2-2-show-va-diff" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Git · 2.2: git show và so sánh hai thời điểm</span><span class="lc-sub">Đọc lịch sử để hiểu vì sao mã có dạng này</span></span></a>

<h3>Tóm tắt</h3>
<ul>
<li>Bản đồ trước, câu hỏi hẹp sau.</li>
<li>Bắt AI trích tệp:dòng, rồi tự mở. Sai có hai kiểu: sai chỗ, và đúng chỗ nhưng sai nội dung.</li>
<li>Kiểm hiểu bằng cách đoán trước test nào sẽ đỏ.</li>
</ul>
<p><em>Môi trường: macOS, Node 22.23.3, git 2.51.1, chạy ngày 27/12/2026.</em></p>
</div>
`,
    },
    {
      title: "3.3 — Debugging with AI|||3.3 — Gỡ lỗi cùng AI",
      slug: "ai-3-3-go-loi",
      type: "LESSON",
      isFreePreview: true,
      description: "Gỡ một lỗi thật giữa form React và API: tái hiện bằng một lệnh, báo lỗi sáu phần, ba giả thuyết kèm phép thử, hai lần sửa mò hỏng thế nào, và khi nào phải dừng để bắt đầu lại.",
      content: `
${G03_3}
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.3</span>
<h2>Debugging with AI: bring evidence, test hypotheses, know when to stop</h2>
<p class="lead">"My code is broken, please fix it" is a sentence that makes AI guess. In this lesson you debug a real bug that has been in the layered <code>datlich</code> since the start of chapter 2, a kind that is very common when a React form talks to an API. You will see two blind fixes fail, and one small experiment find the cause.</p>

<h3>Goals</h3>
<ul>
<li>Write a six-part bug report that a person or an AI can act on at once.</li>
<li>Go from hypothesis to experiment, testing one thing at a time.</li>
<li>Notice when the AI is going in circles, and know how to get out.</li>
</ul>

<h3>The symptom</h3>
<p>Start from the tag <code>goc</code> of <a href="/courses/ai-coding/learn?lessonSlug=ai-2-1-review">lesson 2.1</a>: <code>git checkout -b gio-chuoi goc</code>. A teammate writes: <em>"Booking 9:00–10:00 works, 15:00–17:00 says GIO_KHONG_HOP_LE (invalid time). It works sometimes, something is wrong with the server."</em> All six tests of this version are green, so where is the bug?</p>
<p>First principle: "it works sometimes" almost always hides a rule you have not seen yet. The job is to <strong>reproduce</strong> it, which means making it happen on demand with one command.</p>

<h3>Step 1: reproduce it with one command</h3>
<p>Open the browser's Network tab and look at exactly what the form sent. In this scenario it sent <code>"batDau":"900"</code>, with quotes. Write <code>tai-hien.mjs</code> (reproduce) to send the same thing, plus one request with numbers for comparison:</p>
<pre><code class="language-javascript">import { server } from './src/api.mjs';
await new Promise((xong) =&gt; server.listen(0, xong));
const url = 'http://localhost:' + server.address().port + '/lich';
async function gui(batDau, ketThuc) {
  const body = JSON.stringify({ phong: 'A1', ngay: '2026-12-28', batDau, ketThuc });
  const r = await fetch(url, { method: 'POST', headers: { authorization: 'Bearer phien-an' }, body });
  const tl = await r.json();
  console.log(JSON.stringify([batDau, ketThuc]).padEnd(16), '-&gt;', r.status, tl.loi ?? 'đã đặt lịch số ' + tl.id);
}
await gui('540', '600');   // 9h-10h, giá trị lấy từ ô nhập nên là chuỗi
await gui('900', '1020');  // 15h-17h, chuỗi
await gui(900, 1020);      // 15h-17h, số
server.close();</code></pre>
<div class="out">$ node tai-hien.mjs
["540","600"]    -&gt; 201 đã đặt lịch số 1
["900","1020"]   -&gt; 400 GIO_KHONG_HOP_LE
[900,1020]       -&gt; 201 đã đặt lịch số 2</div>
<p>The bug now repeats, and you have a strong clue: for the same 15:00–17:00, <strong>strings fail and numbers work</strong>. Once you can reproduce it, any idea, from the AI or from you, can be tested in a second.</p>

<h3>Step 2: write a six-part report</h3>
<p>When you ask an AI or a person, send this:</p>
<div class="out">1. Goal:          book a room 15:00-17:00, expected 201
2. Actual:        400 {"loi":"GIO_KHONG_HOP_LE"}   (copied exactly, not retold)
3. Reproduce:     node tai-hien.mjs, second line
4. When it works: "540"-"600" works; 900-1020 as numbers works; "900"-"1020" fails
5. Environment:   Node 22.23.3, macOS, branch gio-chuoi, from the tag goc
6. Tried so far:  nothing changed yet. Related code: src/dich-vu.mjs, kiemGio

Give me 3 hypotheses, each with the cheapest experiment that could rule it out. No code changes yet.</div>
<p>Part 4 is the one people forget and often the most useful: the difference between working and failing points straight at the cause. Part 2 must be copied exactly, because "it says the time is wrong" loses information. Before pasting logs, remove tokens, passwords and real email addresses.</p>
<p>The last sentence matters just as much. If you only say "fix it", the AI easily jumps to the first fix that sounds reasonable.</p>

<h3>Step 3: hypotheses and experiments</h3>
<p>The answer is an <strong>illustration</strong> written by the author:</p>
<div class="out">AI (illustration):
A. Time zone difference between browser and server. Test: run with different TZ values.
B. 15:00-17:00 is over the 120-minute limit. Test: compute 1020 - 900.
C. Times are compared as strings. Test: compare "900" &gt;= "1020" in Node.</div>
<p>All three sound reasonable. Do not pick the one that sounds best. Run all three, because they are cheap:</p>
<div class="out">$ TZ=Asia/Ho_Chi_Minh node tai-hien.mjs | sed -n 2p
["900","1020"]   -&gt; 400 GIO_KHONG_HOP_LE
$ TZ=UTC node tai-hien.mjs | sed -n 2p
["900","1020"]   -&gt; 400 GIO_KHONG_HOP_LE
$ node -p '1020 - 900'
120
$ node -p '["540" &gt;= "600", "900" &gt;= "1020", 900 &gt;= 1020]'
[ false, true, false ]</div>
<ul>
<li><strong>A is out:</strong> changing the time zone changes nothing. Times here are minutes and do not involve the machine's clock.</li>
<li><strong>B is out:</strong> exactly 120 minutes is within the limit. And too long would have given <code>QUA_DAI</code>.</li>
<li><strong>C holds:</strong> as text, "900" is greater than "1020", because "9" comes after "1".</li>
</ul>
<p>C also explains why 9:00–10:00 works: "540" and "600" both have three digits, so comparing them as text happens to be right. A good hypothesis explains <em>both the failure and the success</em>. Use this standard to reject half explanations.</p>

<h3>When the AI goes in circles</h3>
<p>Suppose you had skipped step 3 and just said "fix it". Here are two blind fixes, made up by the author and really run. Attempt 1 changes <code>&gt;=</code> to <code>&gt;</code>; attempt 2 removes the check:</p>
<div class="out"># Lần 1: đổi &gt;= thành &gt;
+  if (batDau &gt; ketThuc) throw new LoiNghiepVu('GIO_KHONG_HOP_LE', 400);
$ node tai-hien.mjs | sed -n 2p
["900","1020"]   -&gt; 400 GIO_KHONG_HOP_LE
# Lần 2: bỏ hẳn phép kiểm
-  if (batDau &gt;= ketThuc) throw new LoiNghiepVu('GIO_KHONG_HOP_LE', 400);
$ node tai-hien.mjs | sed -n 2p
["900","1020"]   -&gt; 201 đã đặt lịch số 2
$ node -e "import('./src/dich-vu.mjs').then((m) =&gt; console.log(m.datLich({ phong: 'A1', batDau: 660, ketThuc: 540 })))"
{
  id: 1,
  phong: 'A1',
  nguoiDat: undefined,
  ngay: undefined,
  batDau: 660,
  ketThuc: 540
}</div>
<p>Attempt 1 changes one symbol and the bug stays. Attempt 2 looks like success because the error message is gone. But the check is gone too, and now you can book from 11:00 to 9:00. This is the big trap: <strong>making an error message disappear is not fixing the bug</strong>.</p>
<p>Signs of going in circles: the new fix undoes the previous one; a different reason each time; <code>try/catch</code>, <code>?.</code> or <code>setTimeout</code> added without an explanation; the change keeps getting wider. When you see that:</p>
<ol>
<li><strong>Stop after two failures.</strong> The Claude Code documentation (checked 27 December 2026) gives similar advice: after two failed corrections, clear the context with <code>/clear</code> and write a better request. By then the conversation already contains the failed attempts.</li>
<li><strong>Return to a clean point</strong> as in <a href="/courses/ai-coding/learn?lessonSlug=ai-1-4-git-voi-agent">lesson 1.4</a>. Do not stack a third fix on two broken ones.</li>
<li><strong>Shrink it:</strong> remove things until you have the least code that still fails. Here it is a single comparison.</li>
<li><strong>Observe instead of guessing:</strong> print <code>typeof batDau</code>, and read the first stack-trace line that belongs to your code.</li>
<li><strong>Start a new conversation</strong> with the six-part report, plus "A and B are ruled out, and here is the evidence".</li>
</ol>
<p>In the 52-developer experiment from lesson 2.5, the small group that relied on AI to debug again and again was slower and also scored low on the quiz afterwards. The guessing loop costs both time and learning.</p>

<h3>Step 4: red test, fix the cause, green test</h3>
<p>Write the reproducing test first, in <code>test/gio-chuoi.test.mjs</code>. It says that times sent as strings must produce a clear type error, and that 15:00–17:00 as numbers is valid:</p>
<pre><code class="language-javascript">import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kiemGio } from '../src/dich-vu.mjs';

test('giờ gửi dạng chuỗi: báo đúng lỗi kiểu dữ liệu', () =&gt; {
  assert.throws(() =&gt; kiemGio({ batDau: '900', ketThuc: '1020' }), { ma: 'GIO_PHAI_LA_SO_NGUYEN' });
  assert.throws(() =&gt; kiemGio({ batDau: '540', ketThuc: '600' }), { ma: 'GIO_PHAI_LA_SO_NGUYEN' });
});
test('15h-17h dạng số: hợp lệ', () =&gt; assert.doesNotThrow(() =&gt; kiemGio({ batDau: 900, ketThuc: 1020 })));</code></pre>
<p>Where should the fix go? Two places. The React form must turn the input value into a number with <code>Number(...)</code>, because an input's <code>event.target.value</code> is a string, even with <code>type="number"</code>. And the server must refuse the wrong type, because it cannot trust every client to send the right thing. On the server it is one line at the top of <code>kiemGio</code>:</p>
<div class="out">+  if (!Number.isInteger(batDau) || !Number.isInteger(ketThuc)) throw new LoiNghiepVu('GIO_PHAI_LA_SO_NGUYEN', 400);</div>
<p>First with only the new test, then after the fix:</p>
<div class="out">$ kiem   # chỉ có test mới, chưa sửa mã
not ok 4 - giờ gửi dạng chuỗi: báo đúng lỗi kiểu dữ liệu
# tests 8
# pass 7
# fail 1
$ kiem   # sau khi sửa kiemGio
# tests 8
# pass 8
# fail 0
$ node tai-hien.mjs
["540","600"]    -&gt; 400 GIO_PHAI_LA_SO_NGUYEN
["900","1020"]   -&gt; 400 GIO_PHAI_LA_SO_NGUYEN
[900,1020]       -&gt; 201 đã đặt lịch số 1</div>
<p>Look at the first line of the last run: <code>"540"</code>, <code>"600"</code> used to be accepted and is now refused. That is deliberate. It worked by luck before, and it stored strings, leaving a bug for the next comparison. But it is a change in behaviour, so the front end must be updated at the same time and the PR description must say so.</p>

<h3>Step 5: three questions before you close it</h3>
<ul>
<li><strong>Why did the old tests miss it?</strong> They call the function with numbers, while real users send strings through a form. A test that goes through HTTP with realistic data was missing.</li>
<li><strong>Where else could this happen?</strong> Look at every place that takes data from a form or a URL. In lesson 2.4, the id was already converted with <code>Number(...)</code>.</li>
<li><strong>Can I explain it in two sentences?</strong> "The form sends strings, and JavaScript compares strings character by character, so '900' is greater than '1020'. The server now only accepts integers."</li>
</ul>

<h3>Common mistakes</h3>
<ul>
<li>Sending a screenshot instead of the text. Text can be searched and is not misread.</li>
<li>Changing three things at once. The bug is gone and you do not know which change did it.</li>
<li>Pasting only the last line. In Java, the <code>Caused by:</code> line further down is often the real cause.</li>
</ul>

<h3>Your turn</h3>
<ol>
<li>Create a new bug: in <code>trungLich</code>, change <code>&amp;&amp;</code> to <code>||</code>. Write a six-part report as if you did not know the cause. <em>Hint: part 4 should include a case that works.</em></li>
<li>Take a bug that once cost you over an hour. Write three hypotheses and the cheapest experiment for each. Which one would have saved that hour?</li>
</ol>

<h3>Check yourself</h3>
<details><summary>1. Why ask "when does it work"?</summary><p>Comparing success with failure narrows the cause. Here, "numbers work, strings fail" is almost the answer.</p></details>
<details><summary>2. After a fix the error message is gone. Is that enough?</summary><p>No. You must know why it is gone and whether the old check still works. You need tests for both valid and invalid input.</p></details>
<details><summary>3. The AI has failed twice. What next?</summary><p>Restore the clean code, shrink the bug, observe, then open a new conversation with evidence and what you have ruled out.</p></details>

<h3>Sources (checked 27 December 2026)</h3>
<ul>
<li><a href="https://code.claude.com/docs/en/best-practices" target="_blank" rel="noopener">Claude Code: best practices</a></li>
<li><a href="https://www.anthropic.com/research/AI-assistance-coding-skills" target="_blank" rel="noopener">Anthropic: AI assistance and the formation of coding skills</a></li>
</ul>

<h3>Read next</h3>
<a class="link-card lien-ket-cheo" href="/courses/git/learn?lessonSlug=git-2-4-bisect" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Git · 2.4: git bisect</span><span class="lc-sub">It worked before and now it does not: find the commit</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/testing/learn?lessonSlug=tst-2-3-loi" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Testing · 2.3: Testing errors and failure paths</span><span class="lc-sub">Keep a fixed bug from coming back</span></span></a>

<h3>Summary</h3>
<ul>
<li>Reproduce with one command before asking anyone.</li>
<li>Ask for hypotheses with experiments, not for a fix. The right one explains both failure and success.</li>
<li>After two failures: stop, restore, shrink, and start again with evidence.</li>
</ul>
<p><em>Environment: macOS, Node 22.23.3, run on 27 December 2026. The React form is only described; it was not run in this lesson.</em></p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.3</span>
<h2>Gỡ lỗi cùng AI: đưa bằng chứng, thử giả thuyết, biết lúc dừng</h2>
<p class="lead">"Code em bị lỗi, sửa giúp em" là câu làm AI đoán mò. Bài này gỡ một lỗi thật nằm sẵn trong bản <code>datlich</code> chia tầng từ đầu chương 2, loại lỗi rất hay gặp khi nối form React với API. Bạn sẽ thấy hai lần sửa mò hỏng thế nào, và một phép thử nhỏ tìm ra gốc lỗi.</p>

<h3>Mục tiêu</h3>
<ul>
<li>Viết báo lỗi đủ sáu phần để người hoặc AI làm việc được ngay.</li>
<li>Đi từ giả thuyết tới phép thử, mỗi lần chỉ thử một điều.</li>
<li>Nhận ra lúc AI đi vòng tròn và biết cách thoát.</li>
</ul>

<h3>Triệu chứng</h3>
<p>Bắt đầu từ tag <code>goc</code> của <a href="/courses/ai-coding/learn?lessonSlug=ai-2-1-review">bài 2.1</a>: <code>git checkout -b gio-chuoi goc</code>. Bạn cùng nhóm nhắn: <em>"Đặt 9h–10h thì được, đặt 15h–17h thì báo GIO_KHONG_HOP_LE. Lúc được lúc không, chắc server bị gì."</em> Sáu test của bản này đều xanh, vậy lỗi ở đâu?</p>
<p>Nguyên tắc đầu tiên: "lúc được lúc không" hầu như luôn có quy luật mà ta chưa thấy. Việc cần làm là <strong>tái hiện</strong>, tức là làm lỗi xuất hiện theo ý mình bằng một lệnh.</p>

<h3>Bước 1: tái hiện bằng một lệnh</h3>
<p>Mở tab Network của trình duyệt, xem đúng nội dung mà form đã gửi. Trong tình huống này nó gửi <code>"batDau":"900"</code>, có dấu nháy. Viết <code>tai-hien.mjs</code> gửi y như vậy, thêm một lần gửi dạng số để so sánh:</p>
<pre><code class="language-javascript">import { server } from './src/api.mjs';
await new Promise((xong) =&gt; server.listen(0, xong));
const url = 'http://localhost:' + server.address().port + '/lich';
async function gui(batDau, ketThuc) {
  const body = JSON.stringify({ phong: 'A1', ngay: '2026-12-28', batDau, ketThuc });
  const r = await fetch(url, { method: 'POST', headers: { authorization: 'Bearer phien-an' }, body });
  const tl = await r.json();
  console.log(JSON.stringify([batDau, ketThuc]).padEnd(16), '-&gt;', r.status, tl.loi ?? 'đã đặt lịch số ' + tl.id);
}
await gui('540', '600');   // 9h-10h, giá trị lấy từ ô nhập nên là chuỗi
await gui('900', '1020');  // 15h-17h, chuỗi
await gui(900, 1020);      // 15h-17h, số
server.close();</code></pre>
<div class="out">$ node tai-hien.mjs
["540","600"]    -&gt; 201 đã đặt lịch số 1
["900","1020"]   -&gt; 400 GIO_KHONG_HOP_LE
[900,1020]       -&gt; 201 đã đặt lịch số 2</div>
<p>Lỗi giờ lặp lại được, và bạn có một manh mối mạnh: cùng giờ 15h–17h, <strong>dạng chuỗi thì hỏng, dạng số thì được</strong>. Có tái hiện rồi thì mọi ý kiến, của AI hay của bạn, đều thử được trong một giây.</p>

<h3>Bước 2: viết báo lỗi đủ sáu phần</h3>
<p>Khi hỏi AI hoặc hỏi người, hãy gửi:</p>
<div class="out">1. Muốn gì:       đặt phòng 15h-17h, mong đợi 201
2. Thực tế:       400 {"loi":"GIO_KHONG_HOP_LE"}   (chép nguyên văn, không diễn lại)
3. Cách tái hiện: node tai-hien.mjs, dòng thứ hai
4. Khi nào được:  "540"-"600" được; 900-1020 dạng số được; "900"-"1020" hỏng
5. Môi trường:    Node 22.23.3, macOS, nhánh gio-chuoi, tính từ tag goc
6. Đã thử:        chưa sửa gì. Mã liên quan: src/dich-vu.mjs, hàm kiemGio

Hãy nêu 3 giả thuyết, mỗi cái kèm một phép thử rẻ nhất để loại trừ. Chưa sửa mã.</div>
<p>Phần 4 hay bị bỏ quên nhất, và thường có ích nhất: sự khác nhau giữa lúc được và lúc hỏng chỉ thẳng vào nguyên nhân. Phần 2 phải chép nguyên văn, vì diễn lại thành "nó báo lỗi giờ" là mất thông tin. Trước khi dán log, hãy xóa token, mật khẩu, email thật.</p>
<p>Câu cuối quan trọng không kém. Nếu chỉ nói "sửa đi", AI dễ nhảy tới bản sửa đầu tiên nghe hợp lý.</p>

<h3>Bước 3: giả thuyết và phép thử</h3>
<p>Câu trả lời <strong>ví dụ minh họa</strong>, do người soạn viết:</p>
<div class="out">AI (ví dụ minh họa):
A. Lệch múi giờ giữa trình duyệt và máy chủ. Thử: chạy với TZ khác nhau.
B. 15h-17h vượt giới hạn 120 phút. Thử: tính 1020 - 900.
C. Giờ được so sánh dạng chuỗi. Thử: so "900" &gt;= "1020" trong Node.</div>
<p>Cả ba đều nghe hợp lý. Đừng chọn cái nghe hay nhất. Hãy chạy cả ba phép thử, vì chúng rẻ:</p>
<div class="out">$ TZ=Asia/Ho_Chi_Minh node tai-hien.mjs | sed -n 2p
["900","1020"]   -&gt; 400 GIO_KHONG_HOP_LE
$ TZ=UTC node tai-hien.mjs | sed -n 2p
["900","1020"]   -&gt; 400 GIO_KHONG_HOP_LE
$ node -p '1020 - 900'
120
$ node -p '["540" &gt;= "600", "900" &gt;= "1020", 900 &gt;= 1020]'
[ false, true, false ]</div>
<ul>
<li><strong>A loại:</strong> đổi múi giờ mà kết quả y nguyên. Giờ ở đây là số phút, không dính ngày giờ của máy.</li>
<li><strong>B loại:</strong> đúng 120 phút, vẫn trong giới hạn. Và nếu quá dài thì mã lỗi đã là <code>QUA_DAI</code>.</li>
<li><strong>C đúng:</strong> so theo chuỗi thì "900" lớn hơn "1020", vì "9" đứng sau "1".</li>
</ul>
<p>C còn giải thích được vì sao 9h–10h lại chạy: "540" và "600" cùng ba chữ số nên so theo chuỗi tình cờ đúng. Một giả thuyết tốt phải giải thích được <em>cả lúc hỏng lẫn lúc được</em>. Hãy dùng tiêu chuẩn này để loại các giải thích nửa vời.</p>

<h3>Khi AI đoán mò vòng vòng</h3>
<p>Giả sử bạn bỏ qua bước 3 và chỉ nói "sửa đi". Đây là hai bản sửa mò do người soạn dựng, đã chạy thật:</p>
<div class="out"># Lần 1: đổi &gt;= thành &gt;
+  if (batDau &gt; ketThuc) throw new LoiNghiepVu('GIO_KHONG_HOP_LE', 400);
$ node tai-hien.mjs | sed -n 2p
["900","1020"]   -&gt; 400 GIO_KHONG_HOP_LE
# Lần 2: bỏ hẳn phép kiểm
-  if (batDau &gt;= ketThuc) throw new LoiNghiepVu('GIO_KHONG_HOP_LE', 400);
$ node tai-hien.mjs | sed -n 2p
["900","1020"]   -&gt; 201 đã đặt lịch số 2
$ node -e "import('./src/dich-vu.mjs').then((m) =&gt; console.log(m.datLich({ phong: 'A1', batDau: 660, ketThuc: 540 })))"
{
  id: 1,
  phong: 'A1',
  nguoiDat: undefined,
  ngay: undefined,
  batDau: 660,
  ketThuc: 540
}</div>
<p>Lần 1 đổi một dấu, lỗi vẫn y nguyên. Lần 2 trông như thành công, vì dòng báo lỗi biến mất. Nhưng phép kiểm cũng biến mất, và giờ đặt được lịch từ 11h tới 9h. Đây là cái bẫy lớn: <strong>làm mất thông báo lỗi không phải là sửa lỗi</strong>.</p>
<p>Dấu hiệu đang đi vòng: bản sửa mới đảo ngược bản sửa trước; mỗi lần một lý do khác nhau; thêm <code>try/catch</code>, <code>?.</code>, <code>setTimeout</code> mà không nói được vì sao; phạm vi sửa ngày càng rộng. Khi thấy vậy:</p>
<ol>
<li><strong>Dừng sau hai lần hỏng.</strong> Tài liệu Claude Code (tra ngày 27/12/2026) khuyên tương tự: sau hai lần sửa không được thì dọn ngữ cảnh bằng <code>/clear</code> và viết lại yêu cầu tốt hơn. Lúc đó cuộc trò chuyện đã chứa sẵn những lần thử hỏng.</li>
<li><strong>Trả mã về điểm sạch</strong> theo <a href="/courses/ai-coding/learn?lessonSlug=ai-1-4-git-voi-agent">bài 1.4</a>. Đừng chồng bản sửa thứ ba lên hai bản hỏng.</li>
<li><strong>Thu nhỏ:</strong> bỏ bớt cho tới khi còn ít mã nhất mà vẫn lỗi. Ở đây chỉ còn đúng một phép so sánh.</li>
<li><strong>Quan sát thay vì đoán:</strong> in <code>typeof batDau</code>, đọc dòng đầu tiên của stack trace thuộc về mã của bạn.</li>
<li><strong>Bắt đầu cuộc trò chuyện mới</strong> với báo lỗi sáu phần, thêm mục "đã loại trừ A và B, bằng chứng là...".</li>
</ol>
<p>Trong thử nghiệm 52 lập trình viên đã nhắc ở bài 2.5, nhóm nhỏ dựa vào AI để gỡ lỗi hết lần này tới lần khác vừa làm chậm hơn vừa đạt điểm thấp ở bài kiểm sau đó. Vòng lặp mò tốn cả thời gian lẫn cơ hội học.</p>

<h3>Bước 4: test đỏ, sửa ở gốc, test xanh</h3>
<p>Viết test tái hiện trước, trong <code>test/gio-chuoi.test.mjs</code>:</p>
<pre><code class="language-javascript">import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kiemGio } from '../src/dich-vu.mjs';

test('giờ gửi dạng chuỗi: báo đúng lỗi kiểu dữ liệu', () =&gt; {
  assert.throws(() =&gt; kiemGio({ batDau: '900', ketThuc: '1020' }), { ma: 'GIO_PHAI_LA_SO_NGUYEN' });
  assert.throws(() =&gt; kiemGio({ batDau: '540', ketThuc: '600' }), { ma: 'GIO_PHAI_LA_SO_NGUYEN' });
});
test('15h-17h dạng số: hợp lệ', () =&gt; assert.doesNotThrow(() =&gt; kiemGio({ batDau: 900, ketThuc: 1020 })));</code></pre>
<p>Sửa ở đâu? Có hai nơi. Form React phải đổi giá trị ô nhập thành số bằng <code>Number(...)</code>, vì <code>event.target.value</code> của ô nhập là chuỗi, kể cả với <code>type="number"</code>. Còn máy chủ phải từ chối dữ liệu sai kiểu, vì nó không được tin rằng mọi giao diện đều gửi đúng. Phía máy chủ là một dòng ở đầu <code>kiemGio</code>:</p>
<div class="out">+  if (!Number.isInteger(batDau) || !Number.isInteger(ketThuc)) throw new LoiNghiepVu('GIO_PHAI_LA_SO_NGUYEN', 400);</div>
<p>Chạy lúc mới có test, rồi chạy lại sau khi sửa:</p>
<div class="out">$ kiem   # chỉ có test mới, chưa sửa mã
not ok 4 - giờ gửi dạng chuỗi: báo đúng lỗi kiểu dữ liệu
# tests 8
# pass 7
# fail 1
$ kiem   # sau khi sửa kiemGio
# tests 8
# pass 8
# fail 0
$ node tai-hien.mjs
["540","600"]    -&gt; 400 GIO_PHAI_LA_SO_NGUYEN
["900","1020"]   -&gt; 400 GIO_PHAI_LA_SO_NGUYEN
[900,1020]       -&gt; 201 đã đặt lịch số 1</div>
<p>Để ý dòng đầu của lần chạy cuối: <code>"540"</code>, <code>"600"</code> trước đây được nhận, giờ bị từ chối. Đó là chủ ý. Trước đó nó chạy được do may mắn, và lưu chuỗi vào kho, để lại lỗi cho lần so sánh sau. Nhưng đây là thay đổi hành vi, nên giao diện phải được sửa cùng lúc, và phải ghi rõ trong mô tả PR.</p>

<h3>Bước 5: hỏi thêm ba câu trước khi đóng</h3>
<ul>
<li><strong>Vì sao test cũ không thấy?</strong> Vì test gọi hàm với số, còn người dùng thật gửi chuỗi qua form. Thiếu một test đi qua HTTP với dữ liệu giống thật.</li>
<li><strong>Còn chỗ nào giống vậy?</strong> Tìm mọi chỗ nhận dữ liệu từ form hoặc từ đường dẫn. Ở bài 2.4, id đã được đổi bằng <code>Number(...)</code>.</li>
<li><strong>Tôi giải thích được trong hai câu không?</strong> "Form gửi chuỗi, JavaScript so chuỗi theo từng ký tự, nên '900' lớn hơn '1020'. Máy chủ giờ chỉ nhận số nguyên."</li>
</ul>

<h3>Lỗi hay gặp</h3>
<ul>
<li>Chụp ảnh màn hình lỗi thay vì chép chữ. Chữ thì tìm kiếm được và không bị đọc nhầm.</li>
<li>Đổi ba thứ cùng lúc. Hết lỗi rồi mà không biết nhờ thứ nào.</li>
<li>Chỉ dán dòng lỗi cuối. Với Java, dòng <code>Caused by:</code> nằm sâu bên dưới thường mới là gốc.</li>
</ul>

<h3>Tự làm</h3>
<ol>
<li>Tạo lỗi mới: trong <code>trungLich</code>, đổi <code>&amp;&amp;</code> thành <code>||</code>. Viết báo lỗi sáu phần như thể bạn chưa biết nguyên nhân. <em>Gợi ý: phần 4 nên có cả trường hợp đúng.</em></li>
<li>Lấy một lỗi bạn từng mất hơn một giờ. Viết lại ba giả thuyết và phép thử rẻ nhất cho từng cái. Phép thử nào đáng lẽ đã tiết kiệm được một giờ đó?</li>
</ol>

<h3>Tự kiểm</h3>
<details><summary>1. Vì sao phải hỏi "khi nào thì chạy được"?</summary><p>So lúc được với lúc hỏng sẽ thu hẹp nguyên nhân. Ở đây, "số được, chuỗi hỏng" gần như là đáp án.</p></details>
<details><summary>2. Sau khi sửa, thông báo lỗi biến mất. Đủ chưa?</summary><p>Chưa. Phải biết vì sao nó mất, và phép kiểm cũ còn hoạt động không. Cần test cho cả trường hợp hợp lệ lẫn không hợp lệ.</p></details>
<details><summary>3. AI đã sửa hỏng hai lần. Làm gì tiếp?</summary><p>Trả mã về bản sạch, thu nhỏ lỗi, quan sát, rồi mở cuộc trò chuyện mới với bằng chứng và những gì đã loại trừ.</p></details>

<h3>Nguồn (tra ngày 27/12/2026)</h3>
<ul>
<li><a href="https://code.claude.com/docs/en/best-practices" target="_blank" rel="noopener">Claude Code: best practices</a></li>
<li><a href="https://www.anthropic.com/research/AI-assistance-coding-skills" target="_blank" rel="noopener">Anthropic: AI và việc hình thành kỹ năng lập trình</a></li>
</ul>

<h3>Đọc tiếp</h3>
<a class="link-card lien-ket-cheo" href="/courses/git/learn?lessonSlug=git-2-4-bisect" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Git · 2.4: git bisect</span><span class="lc-sub">Trước chạy được, giờ hỏng: tìm commit gây lỗi</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/testing/learn?lessonSlug=tst-2-3-loi" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Kiểm thử · 2.3: Test lỗi và các nhánh thất bại</span><span class="lc-sub">Giữ cho lỗi đã sửa không quay lại</span></span></a>

<h3>Tóm tắt</h3>
<ul>
<li>Tái hiện bằng một lệnh trước khi hỏi bất kỳ ai.</li>
<li>Xin giả thuyết kèm phép thử, đừng xin bản sửa. Giả thuyết đúng giải thích cả lúc hỏng lẫn lúc được.</li>
<li>Hai lần hỏng thì dừng, trả mã về, thu nhỏ, bắt đầu lại với bằng chứng.</li>
</ul>
<p><em>Môi trường: macOS, Node 22.23.3, chạy ngày 27/12/2026. Phần form React chỉ được mô tả, không chạy trong bài.</em></p>
</div>
`,
    },
    {
      title: "3.4 — Technical English with AI|||3.4 — Tiếng Anh kỹ thuật với AI",
      slug: "ai-3-4-tieng-anh",
      type: "LESSON",
      isFreePreview: true,
      description: "Dùng AI để cần nó ít dần: đọc tài liệu gốc theo ba lượt, viết commit, PR, issue ngắn và đúng sự thật, chặn AI nói quá, và luyện phỏng vấn kỹ thuật bằng chính lỗi bạn đã sửa.",
      content: `
${G03_4}
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.4</span>
<h2>Technical English with AI: read the original, write short and true, practise speaking</h2>
<p class="lead">AI translates so well that it is easy to stop reading English. But the error on your screen, the library docs, GitHub issues and many interviews are still in English. This lesson uses AI in a way that makes you <strong>need it less and less</strong>: reading original docs, writing commits, issues and PRs, and practising interview answers.</p>

<h3>Goals</h3>
<ul>
<li>Read a passage of original documentation in three passes, asking AI only where you are stuck.</li>
<li>Write short commits, issues and PRs, and stop AI from adding things that are not true.</li>
<li>Practise one interview answer based on work you really did.</li>
</ul>

<h3>Why read the original</h3>
<p>Translations and summaries can lose exactly the words that matter. In technical documents <em>must</em> (required), <em>should</em> (recommended) and <em>may</em> (allowed) are three different levels. <em>Deprecated</em> (still works, will go away) is not <em>removed</em> (already gone). Lesson 2.3 showed what mixing up versions can do.</p>

<h3>Read in three passes</h3>
<p>Take this sentence from the MDN page on <code>Array.prototype.sort</code>, the one that explained the bug in lesson 2.5:</p>
<div class="out">The default sort order is ascending, built upon converting the elements into
strings, then comparing their sequences of UTF-16 code unit values.</div>
<ol>
<li><strong>Pass 1, guess on your own.</strong> Underline the words you know: <em>default</em>, <em>order</em>, <em>converting</em>, <em>strings</em>, <em>comparing</em>. Write the main idea in your own language: "by default it turns elements into strings and compares them". It does not have to be perfect.</li>
<li><strong>Pass 2, ask about the exact spot.</strong> Do not send "translate this". Send: <em>"I understand this sentence as: ... Correct what I got wrong. Explain 'built upon' and 'code unit' in simple words, and keep the English terms."</em></li>
<li><strong>Pass 3, check with code.</strong> <code>[540, 600, 1020, 1080].sort()</code> gives <code>[1020, 1080, 540, 600]</code>. The code does what the sentence says. Now you have evidence that you understood the main idea and that the AI did not explain it wrongly.</li>
</ol>
<p>Pass 3 is a special advantage of learning programming: many sentences in the docs can be tried at once. Each time, write three words in a notebook together with the full sentence they came from. For example: <em>ascending</em> (from small to large), <em>in place</em> (changing the original array), <em>omit</em> (leave out, not pass).</p>
<p>On a long page, read in this order: the first sentence, the example, parameters and return value, then notes and warnings. Do not skip the warnings; that is where the docs talk about mistakes other people have made.</p>

<h3>Commits: one line for what, a body for why</h3>
<p>The git documentation suggests a short first line of no more than 50 characters, a blank line, then a fuller description. By common habit the first line uses the imperative: <em>Add</em>, <em>Fix</em>, <em>Reject</em>, <em>Remove</em>. For the fix in lesson 3.3, these two are not good:</p>
<div class="out">fix bug                                                     (which bug?)
I fixed the bug of time string in the function kiemGio      (long, and about "I")</div>
<p>This is the real commit in the lab repo. Its first line is 36 characters long:</p>
<div class="out">$ git log -1 --format='%s%n%n%b'
Reject booking times sent as strings

The booking form sends batDau and ketThuc as strings. JavaScript then
compares them as text, so "900" &gt;= "1020" is true and a valid
15:00-17:00 booking was refused with GIO_KHONG_HOP_LE.

kiemGio now requires integers and returns GIO_PHAI_LA_SO_NGUYEN (400).
The form still has to convert its values with Number().

$ git log -1 --format=%s | tr -d '\\n' | wc -c
      36
$ git show --stat --format= HEAD
 src/dich-vu.mjs         | 1 +
 test/gio-chuoi.test.mjs | 9 +++++++++
 2 files changed, 10 insertions(+)</div>
<p>The body answers three questions: what happened, why, and what is left to do. A tip: write three short sentences in your own language, turn them into English yourself, and only then ask AI to correct them. If your team has agreed to write commits in Vietnamese, follow the team; the structure stays the same.</p>

<h3>The trap: AI writes better than the truth</h3>
<p>You draft: <em>"kiemGio now check integer. Form send string so compare is wrong. Add 2 test."</em> Then you ask for "a more professional version". The text below is an <strong>illustration</strong> written by the author:</p>
<div class="out">AI (illustration): "This PR introduces robust input validation for all booking
endpoints, significantly improving reliability and security. All edge cases have
been thoroughly tested."</div>
<p>Fluent English with three untrue statements. It is one function, not "all endpoints". Nobody measured "reliability" or "security". And "all edge cases" are in fact two tests. A reviewer may believe it and skip what needs attention. Compare every sentence with <code>git show --stat</code>, and give this instruction up front:</p>
<div class="out">Correct the grammar and make it shorter. Do not add information or praise.
Keep function names and error codes as they are. Then list each change and why.</div>
<p>"List each change" turns every request into a short lesson. For the draft above you would see three mistakes: the missing third-person <em>s</em> (<em>check</em> becomes <em>checks</em>), the missing plural (<em>2 test</em> becomes <em>two tests</em>), and a forgotten article (<em>the form</em>). Vietnamese has none of these forms, so they are easy to forget.</p>

<h3>Templates for a PR and an issue</h3>
<p>A PR written from that same commit:</p>
<div class="out">## What
Reject booking times that are not integers.

## Why
The booking form sends strings, so "900" &gt;= "1020" is true and valid
bookings were refused.

## How I tested it
- Added 2 tests in test/gio-chuoi.test.mjs. All 8 tests pass (npm test).
- Ran a script that sends strings and numbers over HTTP.

## Notes for reviewers
Behaviour change: "540"/"600" was accepted before and is now a 400.
The form must send numbers.

## AI use
An AI tool corrected the English in this description. I wrote the code and the tests.</div>
<p>In the last section, write only what really happened in your case. If AI drafted part of the code, say so. If your team or course has its own way of declaring AI use, follow that.</p>
<p>For an issue, reuse the six-part report from lesson 3.3. Common English labels are <em>Steps to reproduce</em>, <em>Expected behaviour</em>, <em>Actual behaviour</em> and <em>Environment</em>. Before opening an issue in an open-source project, search whether somebody already reported it, and do not paste AI text you have not checked. Maintainers pay for every wrong report with their time.</p>

<h3>Practising the technical interview</h3>
<p>"Tell me about a bug you fixed" is a question worth preparing. You already have a story. Write four parts: the situation, the task, what you did, the result. For example, under a minute when spoken:</p>
<div class="out">In a room-booking project, some afternoon bookings were refused.
I wrote a small script to reproduce it and found that numbers worked but strings failed.
The form was sending strings, and JavaScript compared them as text.
I added a failing test, made the server accept only integers, and then all tests passed.
I also learned that our old tests never used the same data as the real form.</div>
<p>This shows the structure. In a real interview, tell a bug you fixed yourself instead of borrowing the lesson's story. Then use AI as the interviewer, not as your ghostwriter:</p>
<div class="out">Act as an interviewer for a junior web developer internship. Ask one question at a
time about the bug I describe. Use simple English. After each answer, give me:
one thing that was unclear, one grammar correction, and one follow-up question.
Do not write the answer for me.</div>
<p>Say it aloud first, type later. Record yourself and listen once. Practise rescue phrases too: <em>"Could you repeat the question, please?"</em>, <em>"Let me think for a moment."</em>, <em>"I haven't used that, but I think it works like..."</em>. Saying honestly that you do not know and then reasoning is better than reciting an answer that is not yours. If they ask whether you use AI, tell the truth: where you used it and how you checked it. And do not let AI answer for you during an interview unless that is allowed.</p>

<h3>A 15-minute daily plan</h3>
<ul>
<li><strong>5 minutes reading:</strong> one passage of the original docs for whatever you are studying that day, in three passes.</li>
<li><strong>5 minutes writing:</strong> one commit or note of the day in English, written by you first.</li>
<li><strong>5 minutes speaking:</strong> describe one thing you did today, out loud.</li>
</ul>
<p>After two weeks, try one passage without AI. Compare how many words you had to look up with the first day.</p>

<h3>Common mistakes</h3>
<ul>
<li>Translating the whole page and reading that. The next day, faced with an English error, you still do not recognise the keyword to search for.</li>
<li>Translating function names and error names. Keep the English error message as it is when you search.</li>
<li>Using big words: <em>robust</em>, <em>seamless</em>, <em>leverage</em>. Write <em>works</em> and <em>use</em>, and be specific.</li>
</ul>

<h3>Your turn</h3>
<ol>
<li>Read the opening of the MDN page on <code>Object.groupBy</code> in three passes. Write two English sentences about what it does and run an example.</li>
<li>Rewrite your last three commit messages on paper. See the first line with <code>git log -1 --format=%s</code> and count its length. <em>Hint: silently read "If applied, this commit will ..." and add your first line. If it reads well, the imperative is right.</em></li>
<li>Write and tell the story of a bug you fixed, in under a minute.</li>
</ol>

<h3>Check yourself</h3>
<details><summary>1. Why send your own understanding instead of "translate this"?</summary><p>The AI corrects exactly what you misunderstood, and you still do the hard part, which is reading.</p></details>
<details><summary>2. The AI adds "All edge cases have been thoroughly tested". What do you do?</summary><p>Delete it, or replace it with the truth: how many tests, which cases, which command.</p></details>
<details><summary>3. What is the difference between <em>deprecated</em> and <em>removed</em>?</summary><p><em>Deprecated</em>: it still works, but you should move to the new way. <em>Removed</em>: it is gone, and using it is an error.</p></details>

<h3>Sources (checked 27 December 2026)</h3>
<ul>
<li><a href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort" target="_blank" rel="noopener">MDN: Array.prototype.sort</a></li>
<li><a href="https://git-scm.com/docs/git-commit" target="_blank" rel="noopener">git-commit, the Discussion section</a></li>
</ul>

<h3>Go deeper in the Technical English course</h3>
<a class="link-card lien-ket-cheo" href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-1-1-tai-lieu" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Technical English · 1.1: Reading documentation</span><span class="lc-sub">Skimming, tutorials and references</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-3-1-commit" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Technical English · 3.1: Commit messages</span><span class="lc-sub">The imperative and the 50/72 rule</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-3-2-pr" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Technical English · 3.2: Pull request descriptions</span><span class="lc-sub">Summary, reasons, how it was tested</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-8-5-phong-van-ojt" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Technical English · 8.5: The OJT interview</span><span class="lc-sub">A complete mock interview</span></span></a>

<h3>Summary</h3>
<ul>
<li>Three passes: guess, ask about the stuck spot, check with code.</li>
<li>Write first, let AI correct afterwards. Compare every sentence with what was really done.</li>
<li>AI plays the interviewer. The answers are yours.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.4</span>
<h2>Tiếng Anh kỹ thuật với AI: đọc bản gốc, viết ngắn và đúng, luyện nói</h2>
<p class="lead">AI dịch rất giỏi, nên bạn dễ bỏ luôn việc đọc tiếng Anh. Nhưng lỗi trên màn hình, tài liệu thư viện, issue trên GitHub và nhiều buổi phỏng vấn vẫn bằng tiếng Anh. Bài này dùng AI để bạn <strong>cần nó ít dần</strong>: đọc tài liệu gốc, viết commit, issue, PR, và tập trả lời phỏng vấn.</p>

<h3>Mục tiêu</h3>
<ul>
<li>Đọc một đoạn tài liệu gốc theo ba lượt, chỉ hỏi AI đúng chỗ kẹt.</li>
<li>Viết commit, issue, PR ngắn gọn, và chặn AI thêm điều không có thật.</li>
<li>Luyện một câu trả lời phỏng vấn từ chính việc bạn đã làm.</li>
</ul>

<h3>Vì sao phải đọc bản gốc</h3>
<p>Bản dịch và bản tóm tắt dễ làm mất đúng những chữ quan trọng. Trong tài liệu kỹ thuật, <em>must</em> (bắt buộc), <em>should</em> (nên) và <em>may</em> (được phép) là ba mức khác hẳn nhau. <em>Deprecated</em> (còn chạy nhưng sẽ bị bỏ) khác với <em>removed</em> (đã bị gỡ). Bạn đã thấy ở bài 2.3 việc nhầm phiên bản gây lỗi ra sao.</p>

<h3>Đọc tài liệu theo ba lượt</h3>
<p>Lấy câu này trong trang <code>Array.prototype.sort</code> của MDN, câu đã giải thích lỗi ở bài 2.5:</p>
<div class="out">The default sort order is ascending, built upon converting the elements into
strings, then comparing their sequences of UTF-16 code unit values.</div>
<ol>
<li><strong>Lượt 1, tự đoán.</strong> Gạch chân từ đã biết: <em>default</em>, <em>order</em>, <em>converting</em>, <em>strings</em>, <em>comparing</em>. Viết ý chính bằng tiếng Việt: "mặc định, nó đổi phần tử thành chuỗi rồi so sánh". Chưa cần đúng hết.</li>
<li><strong>Lượt 2, hỏi đúng chỗ kẹt.</strong> Đừng gửi "dịch giúp mình". Hãy gửi: <em>"Mình hiểu câu này là: ... Sửa chỗ mình hiểu sai. Giải thích cụm 'built upon' và 'code unit' bằng tiếng Việt đơn giản, giữ nguyên thuật ngữ tiếng Anh."</em></li>
<li><strong>Lượt 3, kiểm bằng mã.</strong> <code>[540, 600, 1020, 1080].sort()</code> ra <code>[1020, 1080, 540, 600]</code>. Mã chạy đúng như câu văn nói. Giờ bạn có bằng chứng rằng mình hiểu đúng ý chính, và AI không giải thích sai.</li>
</ol>
<p>Lượt 3 là lợi thế riêng của người học lập trình: nhiều câu trong tài liệu thử được ngay. Mỗi lần đọc, ghi lại ba từ vào sổ, kèm nguyên câu chứa nó. Ví dụ: <em>ascending</em> (tăng dần), <em>in place</em> (sửa ngay trên mảng cũ), <em>omit</em> (bỏ qua, không truyền).</p>
<p>Trang dài thì đọc theo thứ tự: câu đầu, ví dụ, phần tham số và giá trị trả về, rồi phần ghi chú hoặc cảnh báo. Đừng bỏ phần cảnh báo, vì đó là nơi tài liệu nói về những lỗi người khác từng mắc.</p>

<h3>Viết commit: một dòng nói việc, thân nói vì sao</h3>
<p>Tài liệu git gợi ý: dòng đầu ngắn, không quá 50 ký tự, một dòng trống, rồi phần mô tả kỹ hơn. Theo thói quen chung, dòng đầu dùng thể mệnh lệnh: <em>Add</em>, <em>Fix</em>, <em>Reject</em>, <em>Remove</em>. Với bản sửa ở bài 3.3, hai dòng sau chưa tốt:</p>
<div class="out">fix bug                                                     (bug nào?)
I fixed the bug of time string in the function kiemGio      (dài, kể chuyện "tôi")</div>
<p>Đây là commit thật trong repo lab, dòng đầu dài 36 ký tự:</p>
<div class="out">$ git log -1 --format='%s%n%n%b'
Reject booking times sent as strings

The booking form sends batDau and ketThuc as strings. JavaScript then
compares them as text, so "900" &gt;= "1020" is true and a valid
15:00-17:00 booking was refused with GIO_KHONG_HOP_LE.

kiemGio now requires integers and returns GIO_PHAI_LA_SO_NGUYEN (400).
The form still has to convert its values with Number().

$ git log -1 --format=%s | tr -d '\\n' | wc -c
      36
$ git show --stat --format= HEAD
 src/dich-vu.mjs         | 1 +
 test/gio-chuoi.test.mjs | 9 +++++++++
 2 files changed, 10 insertions(+)</div>
<p>Thân commit trả lời ba câu: chuyện gì đã xảy ra, vì sao, và còn gì phải làm. Mẹo viết: tự viết ba câu ngắn bằng tiếng Việt, tự chuyển sang tiếng Anh, sau cùng mới nhờ AI sửa. Nếu nhóm bạn thống nhất viết commit bằng tiếng Việt thì cứ theo nhóm, cấu trúc vẫn vậy.</p>

<h3>Cái bẫy: AI viết hay hơn sự thật</h3>
<p>Bạn viết nháp: <em>"kiemGio now check integer. Form send string so compare is wrong. Add 2 test."</em> Rồi nhờ "viết lại cho chuyên nghiệp". Đoạn dưới là <strong>ví dụ minh họa</strong> do người soạn viết:</p>
<div class="out">AI (ví dụ minh họa): "This PR introduces robust input validation for all booking
endpoints, significantly improving reliability and security. All edge cases have
been thoroughly tested."</div>
<p>Tiếng Anh trôi chảy, và có ba điều không thật. Không phải "mọi endpoint", chỉ một hàm. Chưa ai đo "độ tin cậy" hay "bảo mật". Và "mọi trường hợp biên" thực ra là hai test. Người review có thể tin và bỏ qua chỗ cần xem. Hãy đối chiếu từng câu với <code>git show --stat</code>, và dặn trước:</p>
<div class="out">Sửa ngữ pháp và làm câu gọn hơn. Không thêm thông tin, không thêm tính từ khen.
Giữ nguyên tên hàm và mã lỗi. Sau đó liệt kê từng chỗ đã sửa và vì sao.</div>
<p>Yêu cầu "liệt kê từng chỗ đã sửa" biến mỗi lần nhờ thành một bài học ngắn. Với nháp trên, bạn sẽ thấy ba lỗi: thiếu <em>s</em> ở ngôi thứ ba (<em>check</em> thành <em>checks</em>), thiếu số nhiều (<em>2 test</em> thành <em>two tests</em>), quên mạo từ (<em>the form</em>). Tiếng Việt không có các dạng này nên người Việt dễ quên.</p>

<h3>Mẫu mô tả PR và issue</h3>
<p>PR, viết từ đúng commit trên:</p>
<div class="out">## What
Reject booking times that are not integers.

## Why
The booking form sends strings, so "900" &gt;= "1020" is true and valid
bookings were refused.

## How I tested it
- Added 2 tests in test/gio-chuoi.test.mjs. All 8 tests pass (npm test).
- Ran a script that sends strings and numbers over HTTP.

## Notes for reviewers
Behaviour change: "540"/"600" was accepted before and is now a 400.
The form must send numbers.

## AI use
An AI tool corrected the English in this description. I wrote the code and the tests.</div>
<p>Mục cuối chỉ ghi đúng những gì đã xảy ra với bạn. Nếu AI viết phần nháp của mã, hãy nói vậy. Nhóm hoặc môn học có quy ước khai báo riêng thì theo quy ước đó.</p>
<p>Issue thì dùng lại báo lỗi sáu phần ở bài 3.3. Các nhãn tiếng Anh hay gặp là <em>Steps to reproduce</em>, <em>Expected behaviour</em>, <em>Actual behaviour</em>, <em>Environment</em>. Trước khi mở issue ở dự án mở, hãy tìm xem đã có ai báo chưa, và đừng dán chữ AI viết mà bạn chưa kiểm. Người bảo trì dự án phải trả bằng thời gian cho mỗi báo cáo sai.</p>

<h3>Luyện phỏng vấn kỹ thuật</h3>
<p>"Tell me about a bug you fixed" là câu nên chuẩn bị trước. Bạn đã có sẵn câu chuyện. Viết bốn phần: tình huống, việc phải làm, bạn đã làm gì, kết quả. Ví dụ, nói chưa tới một phút:</p>
<div class="out">In a room-booking project, some afternoon bookings were refused.
I wrote a small script to reproduce it and found that numbers worked but strings failed.
The form was sending strings, and JavaScript compared them as text.
I added a failing test, made the server accept only integers, and then all tests passed.
I also learned that our old tests never used the same data as the real form.</div>
<p>Đây là ví dụ về cấu trúc. Khi đi phỏng vấn, hãy kể lỗi mà chính bạn đã gỡ, đừng mượn chuyện của bài học. Rồi dùng AI làm người phỏng vấn, không làm người viết hộ:</p>
<div class="out">Act as an interviewer for a junior web developer internship. Ask one question at a
time about the bug I describe. Use simple English. After each answer, give me:
one thing that was unclear, one grammar correction, and one follow-up question.
Do not write the answer for me.</div>
<p>Nói thành tiếng trước, gõ sau. Ghi âm lại và nghe một lần. Hãy tập cả những câu cứu nguy: <em>"Could you repeat the question, please?"</em>, <em>"Let me think for a moment."</em>, <em>"I haven't used that, but I think it works like..."</em>. Nói thật rằng mình chưa biết rồi suy luận tiếp tốt hơn đọc thuộc một câu trả lời không phải của mình. Nếu bị hỏi có dùng AI không, hãy kể thật: dùng ở đâu, kiểm thế nào. Và không dùng AI trả lời hộ trong lúc phỏng vấn khi chưa được phép.</p>

<h3>Kế hoạch 15 phút mỗi ngày</h3>
<ul>
<li><strong>5 phút đọc:</strong> một đoạn tài liệu gốc của thứ bạn đang học hôm đó, theo ba lượt.</li>
<li><strong>5 phút viết:</strong> một commit hoặc một ghi chú trong ngày bằng tiếng Anh, tự viết trước.</li>
<li><strong>5 phút nói:</strong> kể một việc đã làm hôm nay, thành tiếng.</li>
</ul>
<p>Sau hai tuần, thử đọc một đoạn không cần hỏi AI. So số từ phải tra với ngày đầu.</p>

<h3>Lỗi hay gặp</h3>
<ul>
<li>Dịch cả trang sang tiếng Việt rồi đọc. Hôm sau gặp lỗi tiếng Anh, bạn vẫn không nhận ra từ khóa để tìm.</li>
<li>Dịch luôn tên hàm, tên lỗi. Hãy giữ nguyên thông báo lỗi tiếng Anh khi tìm kiếm.</li>
<li>Dùng từ to: <em>robust</em>, <em>seamless</em>, <em>leverage</em>. Viết <em>works</em>, <em>use</em>, và nói cụ thể.</li>
</ul>

<h3>Tự làm</h3>
<ol>
<li>Đọc phần mở đầu trang MDN về <code>Object.groupBy</code> theo ba lượt. Viết hai câu tiếng Anh nói nó làm gì, và chạy một ví dụ.</li>
<li>Viết lại ba thông điệp commit gần nhất của bạn ra giấy. Xem dòng đầu bằng <code>git log -1 --format=%s</code> và đếm độ dài. <em>Gợi ý: đọc thầm "If applied, this commit will ..." rồi ghép dòng đầu vào, nghe thuận là đúng thể mệnh lệnh.</em></li>
<li>Viết và nói câu chuyện về một lỗi bạn đã sửa, dưới một phút.</li>
</ol>

<h3>Tự kiểm</h3>
<details><summary>1. Vì sao nên gửi cách hiểu của mình thay vì "dịch giúp"?</summary><p>AI sẽ sửa đúng chỗ bạn hiểu sai, và bạn vẫn là người làm phần khó là đọc.</p></details>
<details><summary>2. AI thêm câu "All edge cases have been thoroughly tested". Làm gì?</summary><p>Xóa, hoặc thay bằng điều thật: có mấy test, kiểm trường hợp nào, chạy bằng lệnh gì.</p></details>
<details><summary>3. <em>deprecated</em> và <em>removed</em> khác nhau thế nào?</summary><p><em>Deprecated</em>: còn dùng được nhưng nên chuyển sang cách mới. <em>Removed</em>: đã bị gỡ, dùng là lỗi.</p></details>

<h3>Nguồn (tra ngày 27/12/2026)</h3>
<ul>
<li><a href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort" target="_blank" rel="noopener">MDN: Array.prototype.sort</a></li>
<li><a href="https://git-scm.com/docs/git-commit" target="_blank" rel="noopener">git-commit, phần Discussion</a></li>
</ul>

<h3>Học sâu ở khóa Tiếng Anh kỹ thuật đi làm</h3>
<a class="link-card lien-ket-cheo" href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-1-1-tai-lieu" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Tiếng Anh kỹ thuật · 1.1: Đọc tài liệu</span><span class="lc-sub">Đọc lướt, tutorial và reference</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-3-1-commit" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Tiếng Anh kỹ thuật · 3.1: Commit message</span><span class="lc-sub">Thể mệnh lệnh, quy tắc 50/72</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-3-2-pr" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Tiếng Anh kỹ thuật · 3.2: Mô tả pull request</span><span class="lc-sub">Tóm tắt, vì sao, đã kiểm thế nào</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-8-5-phong-van-ojt" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Tiếng Anh kỹ thuật · 8.5: Phỏng vấn OJT</span><span class="lc-sub">Một buổi phỏng vấn thử trọn vẹn</span></span></a>

<h3>Tóm tắt</h3>
<ul>
<li>Đọc ba lượt: tự đoán, hỏi chỗ kẹt, kiểm bằng mã.</li>
<li>Tự viết trước, AI sửa sau. Đối chiếu từng câu với việc đã làm thật.</li>
<li>AI đóng vai người phỏng vấn, còn câu trả lời là của bạn.</li>
</ul>
</div>
`,
    },
  ],
};
