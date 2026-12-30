/**
 * Mục 0 — ba bài nền tảng của khoá ai-coding: 0.1 LLM hoạt động thế nào, 0.2 chọn công cụ, 0.3 dự án lab datlich.
 * Mọi kết quả git/test/node trong bài chạy THẬT ngày 27/12/2026 (macOS, Node 22.23.3, git 2.51.1). Số token GPT-2 đo bằng tệp từ vựng GPT-2 có sẵn trên máy.
 * Số token o200k_base lấy từ bài 0-8 (s00-bat-dau.mjs). Tên chế độ, gói, trang giá tra ở trang chính thức ngày 27/12/2026.
 */
import G00_1 from './giang/aic-00-1.mjs';
import G00_2 from './giang/aic-00-2.mjs';
import G00_3 from './giang/aic-00-3.mjs';

export default {
  lessons: [
    {
      title: "0.1 — How LLMs work — just enough to use them well|||0.1 — LLM hoạt động thế nào — vừa đủ để dùng giỏi",
      slug: 'ai-0-1-llm-hoat-dong',
      type: 'LESSON',
      isFreePreview: true,
      description: "Token và bộ tách token (cùng một câu tiếng Việt: 50 token với bộ của GPT-2, 16 với bộ mới), đoán chữ kế tiếp và temperature, cửa sổ ngữ cảnh có hạn nên quên phần đầu và lẫn phần giữa, vì sao mô hình bịa mà vẫn trôi chảy, và mốc kiến thức. Mỗi ý kèm việc bạn cần làm khác đi khi viết mã.",
      content: `
${G00_1}
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.1</span>
<h2>How LLMs work: just enough to use them well</h2>
<p class="lead">You do not need the maths to use an AI model well. You need five ideas: tokens, next-token guessing, the context window, why it makes things up, and the knowledge cutoff. Each one explains a mistake you will meet in your own project, and each one changes something you do.</p>

<h3>Goals</h3>
<ul>
<li>Estimate why a Vietnamese prompt or a long log costs more than you expect.</li>
<li>Say what temperature changes and what it does not.</li>
<li>Know why a long session forgets your rules, and what to do about it.</li>
<li>Spot the questions where a model is likely to invent an answer.</li>
</ul>

<h3>1. Tokens: the pieces a model reads</h3>
<p>A model does not read letters or words. A program called a <strong>tokenizer</strong> first cuts the text into <strong>tokens</strong>: a whole word, part of a word, or a punctuation mark. Limits and API prices are counted in tokens.</p>
<p>The Start here lesson measured four short texts with the public <code>o200k_base</code> tokenizer. Here are the same four texts through the older GPT-2 vocabulary (2019), measured on 27/12/2026:</p>
<table>
<thead><tr><th>Text</th><th>Characters</th><th>GPT-2 tokens (2019)</th><th>o200k_base tokens</th></tr></thead>
<tbody>
<tr><td>Fix the bug in the booking function, then run the tests again.</td><td>62</td><td>14</td><td>14</td></tr>
<tr><td>Sửa lỗi trong hàm đặt lịch, rồi chạy lại các bài test.</td><td>54</td><td>50</td><td>16</td></tr>
<tr><td>Sua loi trong ham dat lich, roi chay lai cac bai test.</td><td>54</td><td>21</td><td>15</td></tr>
<tr><td><code>const ok = await trungLich(a, b);</code></td><td>33</td><td>13</td><td>11</td></tr>
</tbody>
</table>
<p>The English sentence did not change. The Vietnamese one fell from 50 tokens to 16, because the newer vocabulary contains more Vietnamese pieces. So "Vietnamese is expensive" depends on the tokenizer. With modern ones the gap is small, and you can write prompts in Vietnamese without worry.</p>
<p><strong>What to do differently.</strong> Your one-line question is almost never the expensive part. A 2,000-line log, a whole <code>package-lock.json</code> or a folder of generated files is. Paste the 30 lines around the error, not the whole log.</p>

<h3>2. Guessing the next token, and temperature</h3>
<p>The model looks at all the text so far and gives every possible next token a probability. One token is chosen, added to the text, and the process repeats. A whole function is written this way, token by token.</p>
<p><strong>Temperature</strong> controls the choice. At 0 the model takes the most likely token almost every time. Higher values let less likely tokens through, so answers vary more. Many coding tools do not show you this setting at all.</p>
<p>Two consequences for you:</p>
<ul>
<li>Asking the same question twice can give two different programs. That is normal. Compare them by running your tests, not by which one sounds better.</li>
<li>A low temperature makes answers more repeatable. It does not make them true. If the most likely answer is wrong, you get the same wrong answer each time.</li>
</ul>
<p>Newer models also write a "thinking" part before answering. It helps on hard problems, but it is made of guessed tokens too, so it does not replace a test.</p>

<h3>3. The context window: a desk with limited space</h3>
<p>The <strong>context window</strong> is all the text the model can see at one moment: the tool's instructions, your project memory file, your messages, the files it has read, and every command output. Think of a desk. When it is full, something must be moved away before new paper fits.</p>
<p>This toy program shows it. It is not a real model: it counts one word as one token and drops the oldest sentence when the desk is full.</p>
<pre><code class="language-javascript"><span class="tok-comment">// Cửa sổ ngữ cảnh ĐỒ CHƠI: chỉ chứa được 60 "token", ở đây tính mỗi chữ là một token cho dễ đếm.</span>
const SUC_CHUA = 60;
const demToken = (chu) =&gt; chu.split(/\\s+/).length;
const hoiThoai = [
  'LUẬT: không cài thêm gói nào, chỉ dùng node:test',
  'Đọc src/lich.mjs rồi tóm tắt giúp mình',
  'Tệp có một hàm trungLich nhận hai lịch và trả về đúng hoặc sai',
  'Chạy npm test xem mấy test đỏ, dán nguyên kết quả ra đây cho mình đọc',
  'Sáu test, năm xanh, một đỏ ở trường hợp hai lịch nối tiếp nhau',
  'Sửa hàm cho hết đỏ rồi chạy lại toàn bộ test một lần nữa nhé',
  'Giờ viết thêm test cho hàm đó',
];
let cuaSo = [];
for (const cau of hoiThoai) {
  cuaSo.push(cau);
  while (cuaSo.reduce((tong, c) =&gt; tong + demToken(c), 0) &gt; SUC_CHUA) cuaSo.shift();   // đầy thì bỏ câu cũ nhất
  const day = cuaSo.reduce((tong, c) =&gt; tong + demToken(c), 0);
  const conLuat = cuaSo.some((c) =&gt; c.startsWith('LUẬT'));
  console.log(String(day).padStart(2) + '/' + SUC_CHUA + ' token, còn ' + cuaSo.length + ' câu, còn LUẬT: ' + (conLuat ? 'có' : 'KHÔNG'));
}</code></pre>
<div class="out">$ node cua-so.mjs
 9/60 token, còn 1 câu, còn LUẬT: có
16/60 token, còn 2 câu, còn LUẬT: có
30/60 token, còn 3 câu, còn LUẬT: có
46/60 token, còn 4 câu, còn LUẬT: có
60/60 token, còn 5 câu, còn LUẬT: có
59/60 token, còn 4 câu, còn LUẬT: KHÔNG
52/60 token, còn 4 câu, còn LUẬT: KHÔNG</div>
<p>Look at the sixth line. The first sentence, the one with the RULE ("LUẬT"), is gone. Nobody cancelled the rule. It simply fell off the desk, and from here the model can add a package without knowing that it breaks a rule.</p>
<p>Real tools are smarter. Claude Code, for example, replaces old conversation with a summary when the window is nearly full. Its documentation says plainly that detailed instructions from early in the conversation may be lost (<a href="https://code.claude.com/docs/en/how-claude-code-works" target="_blank" rel="noopener">How Claude Code works</a>, read on 27/12/2026). Windows are also far larger now. The Claude models listed on the official page that day have 1 million tokens. The size changes when you hit the problem, not whether it exists.</p>
<p><strong>A second effect: losing things in the middle.</strong> A 2024 study gave models long inputs and moved the needed fact around. Models did best when the fact was at the beginning or the end, and worst when it was in the middle (<a href="https://aclanthology.org/2024.tacl-1.9/" target="_blank" rel="noopener">Lost in the Middle, Liu et al.</a>). The study used models of that time. Newer models may do better, so treat this as a reason to be tidy, not as a fixed number.</p>
<p><strong>What to do differently:</strong></p>
<ul>
<li>One task, one session. When you change topic, start a new session.</li>
<li>Put rules that must always hold in the project memory file (lesson 1.2), not in your first message.</li>
<li>Give the three files that matter instead of the whole repo.</li>
<li>In a long session, repeat the important limit next to the request it applies to.</li>
</ul>

<h3>4. Why it makes things up and still sounds right</h3>
<p>The model is trained to continue text in a likely way. No step in that process looks up whether a function exists. When the training text covers a topic well, likely and true usually match. When it covers a topic thinly, the model still produces something shaped like an answer. This is called a <strong>hallucination</strong>.</p>
<p>In code, a made-up answer usually looks like one of these:</p>
<ul>
<li>A method that should exist but does not, such as a neat helper on a library you use.</li>
<li>A real option from another version of the library.</li>
<li>A package name that sounds right (part 2 of Start here checked some on npm).</li>
<li>A confident explanation of an error in a file it never opened.</li>
</ul>
<p>The tone gives you no warning, because tone is also just likely text. So check with things that cannot be charmed: the compiler, the tests, the official documentation, the file itself.</p>
<p>Risk is higher when the topic is rare, new, private to your project, or full of exact details such as numbers, version names and links. Risk is lower when the model has the real file in its context. That is a big reason agents that can open your files are often more reliable about your code than a chat that only sees your description.</p>

<h3>5. The knowledge cutoff</h3>
<p>Training stops at some date. Later events are not in the model. That date is the <strong>knowledge cutoff</strong>. Anthropic's model page lists one for each model and calls it the date up to which knowledge is most extensive and reliable (<a href="https://platform.claude.com/docs/en/models/overview" target="_blank" rel="noopener">Models overview</a>, read on 27/12/2026).</p>
<p>For your project this means React, Spring Boot or a library may have changed after the cutoff. The model may then write code in the old style with full confidence. Three habits help:</p>
<ul>
<li>State versions in the request: "React 18.3, Spring Boot 4.2, Java 21". Read them from <code>package.json</code> or <code>pom.xml</code>, not from memory.</li>
<li>For new features, give the official documentation page, or use a tool that can search the web, and ask for the link.</li>
<li>Do not ask the model for its own cutoff and trust the answer. Read the vendor's page.</li>
</ul>

<h3>Common mistakes</h3>
<ul>
<li><strong>"I set temperature to 0, so it is correct."</strong> It is only more repeatable.</li>
<li><strong>"It has a huge window, so I will give it everything."</strong> More irrelevant text costs more and hides the important part.</li>
<li><strong>"It explained the code very clearly, so the code is right."</strong> A clear explanation of wrong code is easy to generate. Run it.</li>
<li><strong>"It remembered last week."</strong> A new session starts empty, apart from memory files and notes the tool loads.</li>
</ul>

<h3>Practice</h3>
<ol>
<li>In an empty folder run <code>npm init -y &amp;&amp; npm pkg set type=module &amp;&amp; npm i js-tiktoken@1.0.21</code>. Take <code>token.mjs</code> from Start here (1/2) and import <code>js-tiktoken/ranks/gpt2</code> in place of <code>o200k_base</code>. Compare with the table above.</li>
<li>Save the toy as <code>cua-so.mjs</code> and run <code>node cua-so.mjs</code>. Change the code so the rule is never dropped. Hint: keep one list for rules and one for conversation, and count both.</li>
<li>Take one AI answer you received this week. Mark every claim that could be checked by a command or an official page, then check two of them.</li>
</ol>

<h3>Check yourself</h3>
<details><summary>Your agent followed "do not add packages" for an hour, then added one. Give the likely cause and the lasting fix.</summary><p>The rule was in an early message and was lost or shortened when the context filled up. Put the rule in the project memory file, and still read the diff of <code>package.json</code> before you commit.</p></details>
<details><summary>Same question, two different correct answers. Is something broken?</summary><p>No. Choosing the next token involves chance. Judge both with the same tests.</p></details>
<details><summary>Why does giving the real file reduce made-up answers about your code?</summary><p>The model can continue from the actual text in its context instead of guessing what such a file usually contains.</p></details>

<h3>Go deeper</h3>
<a class="link-card lien-ket-cheo" href="/courses/llm-apps/learn?lessonSlug=llm-6-1-token-la-gi" target="_blank" rel="noopener"><span class="lc-ico">💬</span><span class="lc-body"><span class="lc-title">LLM Apps · 6.1: What a token is and how to count it</span><span class="lc-sub">When you call a model from your own product</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/ai-agents/learn?lessonSlug=agt-4-5-context-engineering" target="_blank" rel="noopener"><span class="lc-ico">🤖</span><span class="lc-body"><span class="lc-title">AI Agents · 4.5: Context engineering</span><span class="lc-sub">How people who build agents manage the window</span></span></a>

<h3>Summary</h3>
<ul>
<li>Tokens are the unit of reading and of cost. Large pasted files cost far more than your question.</li>
<li>The model picks likely next tokens. Temperature changes variety, not truth.</li>
<li>The context window is limited. Early rules can be lost, and facts in the middle can be missed.</li>
<li>A made-up answer sounds the same as a true one. Compiler, tests, documentation and the real file decide.</li>
<li>Knowledge stops at the cutoff. State your versions and give current documentation.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.1</span>
<h2>LLM hoạt động thế nào: vừa đủ để dùng giỏi</h2>
<p class="lead">Bạn không cần học toán để dùng tốt một mô hình AI. Bạn cần năm ý: token, đoán chữ kế tiếp, cửa sổ ngữ cảnh, vì sao nó bịa, và mốc kiến thức. Mỗi ý giải thích một lỗi bạn sẽ gặp trong đồ án của mình, và mỗi ý làm bạn đổi một thói quen.</p>

<h3>Mục tiêu</h3>
<ul>
<li>Đoán được vì sao một prompt tiếng Việt hay một tệp log dài tốn hơn bạn nghĩ.</li>
<li>Nói được temperature thay đổi điều gì và không thay đổi điều gì.</li>
<li>Biết vì sao phiên làm việc dài lại quên luật của bạn, và cách xử lý.</li>
<li>Nhận ra những câu hỏi mà mô hình dễ bịa câu trả lời.</li>
</ul>

<h3>1. Token: mẩu chữ mà mô hình đọc</h3>
<p>Mô hình không đọc từng chữ cái hay từng từ. Trước tiên, một chương trình gọi là <strong>tokenizer</strong> (bộ tách token) cắt văn bản thành các <strong>token</strong>. Một token có thể là cả từ, một phần của từ, hoặc một dấu câu. Giới hạn độ dài và giá API đều tính theo token.</p>
<p>Bài Bắt đầu tại đây đã đo bốn đoạn ngắn bằng bộ tách công khai <code>o200k_base</code>. Dưới đây là đúng bốn đoạn đó, đo thêm bằng bộ từ vựng cũ của GPT-2 (năm 2019), ngày 27/12/2026:</p>
<table>
<thead><tr><th>Đoạn chữ</th><th>Số ký tự</th><th>Token với GPT-2 (2019)</th><th>Token với o200k_base</th></tr></thead>
<tbody>
<tr><td>Fix the bug in the booking function, then run the tests again.</td><td>62</td><td>14</td><td>14</td></tr>
<tr><td>Sửa lỗi trong hàm đặt lịch, rồi chạy lại các bài test.</td><td>54</td><td>50</td><td>16</td></tr>
<tr><td>Sua loi trong ham dat lich, roi chay lai cac bai test.</td><td>54</td><td>21</td><td>15</td></tr>
<tr><td><code>const ok = await trungLich(a, b);</code></td><td>33</td><td>13</td><td>11</td></tr>
</tbody>
</table>
<p>Câu tiếng Anh không đổi. Câu tiếng Việt giảm từ 50 xuống 16 token, vì bộ mới có sẵn nhiều mẩu chữ tiếng Việt hơn. Vậy "tiếng Việt tốn token" đúng tới đâu là tuỳ bộ tách. Với bộ tách mới, chênh lệch nhỏ, bạn cứ viết prompt bằng tiếng Việt.</p>
<p><strong>Bạn làm khác đi điều gì.</strong> Câu hỏi một dòng của bạn hầu như không bao giờ là phần tốn nhất. Phần tốn là tệp log 2.000 dòng, cả tệp <code>package-lock.json</code>, hay một thư mục mã sinh tự động. Hãy dán khoảng 30 dòng quanh chỗ lỗi, đừng dán cả tệp log.</p>

<h3>2. Đoán token kế tiếp, và temperature</h3>
<p>Mô hình nhìn toàn bộ phần chữ đang có rồi cho mỗi token có thể đứng tiếp theo một xác suất. Một token được chọn, ghép vào cuối, rồi quá trình lặp lại. Cả một hàm được viết ra như vậy, từng token một.</p>
<p><strong>Temperature</strong> điều khiển bước chọn. Ở mức 0, mô hình gần như luôn lấy token có xác suất cao nhất. Mức cao hơn cho phép token ít khả năng hơn lọt vào, nên câu trả lời đa dạng hơn. Nhiều công cụ viết mã không cho bạn thấy núm chỉnh này.</p>
<p>Có hai điều bạn cần nhớ:</p>
<ul>
<li>Hỏi cùng một câu hai lần có thể ra hai chương trình khác nhau. Chuyện đó bình thường. Hãy so chúng bằng cách chạy test, đừng so bằng cảm giác câu nào nghe hay hơn.</li>
<li>Temperature thấp làm câu trả lời dễ lặp lại. Nó không làm câu trả lời đúng. Nếu câu có xác suất cao nhất là câu sai, bạn sẽ nhận cùng một câu sai mỗi lần hỏi.</li>
</ul>
<p>Các mô hình mới còn viết một phần "suy nghĩ" trước khi trả lời. Phần này giúp ích với bài khó. Nhưng nó cũng được tạo ra bằng cách đoán token, nên không thay được bài test.</p>

<h3>3. Cửa sổ ngữ cảnh: mặt bàn có hạn</h3>
<p><strong>Cửa sổ ngữ cảnh</strong> (context window) là toàn bộ phần chữ mô hình nhìn thấy tại một thời điểm. Nó gồm chỉ dẫn của công cụ, tệp bộ nhớ dự án, tin nhắn của bạn, các tệp đã đọc, và kết quả của mọi lệnh đã chạy. Hãy hình dung một mặt bàn. Khi bàn đầy, phải dọn bớt giấy cũ thì mới đặt được giấy mới.</p>
<p>Chương trình đồ chơi dưới đây cho thấy điều đó. Đây không phải mô hình thật: nó tính mỗi chữ là một token, và bỏ câu cũ nhất khi bàn đầy.</p>
<pre><code class="language-javascript"><span class="tok-comment">// Cửa sổ ngữ cảnh ĐỒ CHƠI: chỉ chứa được 60 "token", ở đây tính mỗi chữ là một token cho dễ đếm.</span>
const SUC_CHUA = 60;
const demToken = (chu) =&gt; chu.split(/\\s+/).length;
const hoiThoai = [
  'LUẬT: không cài thêm gói nào, chỉ dùng node:test',
  'Đọc src/lich.mjs rồi tóm tắt giúp mình',
  'Tệp có một hàm trungLich nhận hai lịch và trả về đúng hoặc sai',
  'Chạy npm test xem mấy test đỏ, dán nguyên kết quả ra đây cho mình đọc',
  'Sáu test, năm xanh, một đỏ ở trường hợp hai lịch nối tiếp nhau',
  'Sửa hàm cho hết đỏ rồi chạy lại toàn bộ test một lần nữa nhé',
  'Giờ viết thêm test cho hàm đó',
];
let cuaSo = [];
for (const cau of hoiThoai) {
  cuaSo.push(cau);
  while (cuaSo.reduce((tong, c) =&gt; tong + demToken(c), 0) &gt; SUC_CHUA) cuaSo.shift();   // đầy thì bỏ câu cũ nhất
  const day = cuaSo.reduce((tong, c) =&gt; tong + demToken(c), 0);
  const conLuat = cuaSo.some((c) =&gt; c.startsWith('LUẬT'));
  console.log(String(day).padStart(2) + '/' + SUC_CHUA + ' token, còn ' + cuaSo.length + ' câu, còn LUẬT: ' + (conLuat ? 'có' : 'KHÔNG'));
}</code></pre>
<div class="out">$ node cua-so.mjs
 9/60 token, còn 1 câu, còn LUẬT: có
16/60 token, còn 2 câu, còn LUẬT: có
30/60 token, còn 3 câu, còn LUẬT: có
46/60 token, còn 4 câu, còn LUẬT: có
60/60 token, còn 5 câu, còn LUẬT: có
59/60 token, còn 4 câu, còn LUẬT: KHÔNG
52/60 token, còn 4 câu, còn LUẬT: KHÔNG</div>
<p>Hãy nhìn dòng thứ sáu. Câu đầu tiên, câu chứa LUẬT, đã biến mất. Không ai huỷ luật đó. Nó chỉ bị đẩy khỏi bàn, và từ đây mô hình có thể cài thêm gói mà không hề biết mình phạm luật.</p>
<p>Công cụ thật khéo hơn. Ví dụ Claude Code thay phần trò chuyện cũ bằng một bản tóm tắt khi cửa sổ sắp đầy. Tài liệu của họ nói thẳng: các chỉ dẫn chi tiết ở đầu cuộc trò chuyện có thể bị mất (<a href="https://code.claude.com/docs/en/how-claude-code-works" target="_blank" rel="noopener">How Claude Code works</a>, đọc ngày 27/12/2026). Cửa sổ bây giờ cũng lớn hơn nhiều. Các mô hình Claude trên trang chính thức hôm đó có cửa sổ 1 triệu token. Cửa sổ lớn làm bạn gặp vấn đề muộn hơn, nhưng vấn đề vẫn còn.</p>
<p><strong>Hiện tượng thứ hai: lẫn ở phần giữa.</strong> Một nghiên cứu năm 2024 đưa cho mô hình những đoạn rất dài và đổi vị trí của thông tin cần tìm. Mô hình làm tốt nhất khi thông tin nằm ở đầu hoặc cuối, và kém nhất khi nó nằm ở giữa (<a href="https://aclanthology.org/2024.tacl-1.9/" target="_blank" rel="noopener">Lost in the Middle, Liu và cộng sự</a>). Nghiên cứu này dùng các mô hình thời đó. Mô hình mới có thể tốt hơn, nên bạn chỉ cần coi đây là lý do để giữ ngữ cảnh gọn gàng.</p>
<p><strong>Bạn làm khác đi điều gì:</strong></p>
<ul>
<li>Mỗi việc một phiên. Đổi sang chủ đề khác thì mở phiên mới.</li>
<li>Luật nào phải luôn đúng thì ghi vào tệp bộ nhớ dự án (bài 1.2), đừng chỉ viết trong tin nhắn đầu.</li>
<li>Đưa ba tệp liên quan thay vì đưa cả repo.</li>
<li>Khi phiên đã dài, nhắc lại giới hạn quan trọng ngay cạnh yêu cầu cần nó.</li>
</ul>

<h3>4. Vì sao nó bịa mà vẫn trôi chảy</h3>
<p>Mô hình được huấn luyện để viết tiếp văn bản sao cho hợp lý. Trong quá trình đó không có bước nào tra xem một hàm có tồn tại hay không. Với chủ đề có nhiều tài liệu, "hợp lý" và "đúng" thường trùng nhau. Với chủ đề ít tài liệu, mô hình vẫn viết ra một thứ có hình dạng của câu trả lời. Hiện tượng này gọi là <strong>hallucination</strong> (ảo giác, hay bịa).</p>
<p>Trong mã nguồn, thứ bịa thường có dạng sau:</p>
<ul>
<li>Một phương thức đáng lẽ nên có nhưng không có, ví dụ một hàm tiện lợi trong thư viện bạn đang dùng.</li>
<li>Một tuỳ chọn có thật, nhưng của phiên bản khác.</li>
<li>Một tên gói nghe rất hợp lý (phần 2 của bài Bắt đầu tại đây đã kiểm vài tên trên npm).</li>
<li>Một lời giải thích chắc nịch về lỗi trong một tệp mà nó chưa hề mở.</li>
</ul>
<p>Giọng văn không báo trước cho bạn, vì giọng văn cũng chỉ là chữ được đoán ra. Vậy hãy kiểm bằng những thứ không bị giọng văn thuyết phục: trình biên dịch, bài test, tài liệu chính thức, và chính tệp đó.</p>
<p>Rủi ro cao hơn khi chủ đề hiếm, mới, chỉ có trong dự án của bạn, hoặc nhiều chi tiết chính xác như con số, tên phiên bản, đường link. Rủi ro thấp hơn khi mô hình có tệp thật trong ngữ cảnh. Đây là lý do lớn khiến agent mở được tệp của bạn thường nói về mã của bạn đáng tin hơn một ô chat chỉ nghe bạn kể lại.</p>

<h3>5. Mốc kiến thức</h3>
<p>Việc huấn luyện dừng ở một ngày nào đó. Chuyện xảy ra sau ngày ấy không có trong mô hình. Ngày đó gọi là <strong>knowledge cutoff</strong> (mốc kiến thức). Trang mô hình của Anthropic ghi mốc này cho từng mô hình, và giải thích đó là ngày mà tới đó kiến thức của mô hình đầy đủ và đáng tin nhất (<a href="https://platform.claude.com/docs/en/models/overview" target="_blank" rel="noopener">Models overview</a>, đọc ngày 27/12/2026).</p>
<p>Với đồ án của bạn, React, Spring Boot hay một thư viện có thể đã đổi sau mốc này. Khi đó mô hình vẫn viết theo kiểu cũ với vẻ rất chắc chắn. Có ba thói quen giúp bạn:</p>
<ul>
<li>Ghi phiên bản vào yêu cầu: "React 18.3, Spring Boot 4.2, Java 21". Hãy đọc số này từ <code>package.json</code> hoặc <code>pom.xml</code>, đừng nhớ áng chừng.</li>
<li>Với tính năng mới, đưa kèm trang tài liệu chính thức, hoặc dùng công cụ tìm được trên web và yêu cầu nó dẫn link.</li>
<li>Đừng hỏi mô hình "mốc kiến thức của bạn là khi nào" rồi tin luôn. Hãy đọc trang của hãng.</li>
</ul>

<h3>Lỗi hay gặp</h3>
<ul>
<li><strong>"Mình đặt temperature bằng 0 nên nó đúng."</strong> Nó chỉ dễ lặp lại hơn.</li>
<li><strong>"Cửa sổ lớn lắm, cứ đưa hết vào."</strong> Chữ thừa vừa tốn thêm, vừa che mất phần quan trọng.</li>
<li><strong>"Nó giải thích rất rõ, chắc mã đúng."</strong> Viết một lời giải thích rõ ràng cho đoạn mã sai là việc rất dễ. Hãy chạy thử.</li>
<li><strong>"Tuần trước mình dặn nó rồi."</strong> Phiên mới bắt đầu trống, trừ các tệp bộ nhớ và ghi chú mà công cụ tự nạp.</li>
</ul>

<h3>Bài tự làm</h3>
<ol>
<li>Trong một thư mục trống, chạy <code>npm init -y &amp;&amp; npm pkg set type=module &amp;&amp; npm i js-tiktoken@1.0.21</code>. Lấy <code>token.mjs</code> ở bài Bắt đầu tại đây (1/2), đổi <code>o200k_base</code> ở dòng import thành <code>gpt2</code>. So kết quả với bảng ở trên.</li>
<li>Lưu chương trình đồ chơi thành <code>cua-so.mjs</code> rồi chạy <code>node cua-so.mjs</code>. Sửa mã để luật không bao giờ bị bỏ. Gợi ý: giữ một danh sách riêng cho luật, một danh sách cho hội thoại, và đếm cả hai.</li>
<li>Lấy một câu trả lời AI bạn nhận tuần này. Đánh dấu mọi ý có thể kiểm bằng một lệnh hoặc một trang chính thức, rồi kiểm hai ý.</li>
</ol>

<h3>Tự kiểm</h3>
<details><summary>Agent tuân luật "không cài thêm gói" suốt một giờ rồi lại cài. Nguyên nhân có thể là gì, và cách sửa lâu dài?</summary><p>Luật nằm ở tin nhắn đầu, bị mất hoặc bị rút gọn khi ngữ cảnh đầy. Hãy ghi luật vào tệp bộ nhớ dự án, và vẫn đọc diff của <code>package.json</code> trước khi commit.</p></details>
<details><summary>Cùng một câu hỏi mà ra hai lời giải khác nhau, cả hai đều đúng. Có gì hỏng không?</summary><p>Không. Bước chọn token có yếu tố ngẫu nhiên. Hãy chấm cả hai bằng cùng một bộ test.</p></details>
<details><summary>Vì sao đưa tệp thật thì mô hình bớt bịa về mã của bạn?</summary><p>Vì nó viết tiếp từ nội dung thật đang có trong ngữ cảnh, thay vì đoán một tệp như thế thường chứa gì.</p></details>

<h3>Học sâu hơn</h3>
<a class="link-card lien-ket-cheo" href="/courses/llm-apps/learn?lessonSlug=llm-6-1-token-la-gi" target="_blank" rel="noopener"><span class="lc-ico">💬</span><span class="lc-body"><span class="lc-title">Xây ứng dụng AI với LLM · 6.1: Token là gì và cách đếm</span><span class="lc-sub">Dành cho lúc bạn tự gọi mô hình trong sản phẩm</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/ai-agents/learn?lessonSlug=agt-4-5-context-engineering" target="_blank" rel="noopener"><span class="lc-ico">🤖</span><span class="lc-body"><span class="lc-title">AI Agents · 4.5: Quản lý ngữ cảnh</span><span class="lc-sub">Người xây agent sắp xếp cửa sổ ngữ cảnh ra sao</span></span></a>

<h3>Tóm tắt</h3>
<ul>
<li>Token là đơn vị đọc và đơn vị tính tiền. Tệp dán vào tốn hơn câu hỏi của bạn rất nhiều.</li>
<li>Mô hình chọn token hợp lý kế tiếp. Temperature đổi độ đa dạng, không đổi đúng sai.</li>
<li>Cửa sổ ngữ cảnh có hạn. Luật ở đầu có thể mất, thông tin ở giữa có thể bị sót.</li>
<li>Câu bịa nghe giống hệt câu đúng. Trình biên dịch, bài test, tài liệu và tệp thật mới quyết định.</li>
<li>Kiến thức dừng ở một mốc. Hãy ghi phiên bản và đưa tài liệu hiện hành.</li>
</ul>
</div>
`,
    },
    {
      title: "0.2 — The tool landscape: chat, IDE suggestions, agents, APIs|||0.2 — Bản đồ công cụ: chat, gợi ý trong IDE, agent, API",
      slug: 'ai-0-2-chon-cong-cu',
      type: 'LESSON',
      isFreePreview: true,
      description: "Bốn kiểu công cụ AI (chat, gợi ý trong IDE, agent, API) và việc hợp với từng kiểu, mức quyền từ chỉ gợi ý tới tự chạy lệnh, gói thuê bao so với trả theo token, bảng chọn theo việc, cách bắt đầu miễn phí, và điều cần đọc trước khi dán mã vào một dịch vụ.",
      content: `
${G00_2}
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.2</span>
<h2>The tool landscape: chat, IDE suggestions, agents, APIs</h2>
<p class="lead">New AI tools appear every week, and advertisements make each one sound necessary. In practice there are four kinds. Once you know what each kind can see and what it can touch, choosing takes a minute, and you will not need to change tools every time a new one is announced.</p>

<h3>Goals</h3>
<ul>
<li>Name the four kinds of tools and give one suitable job for each.</li>
<li>Read a tool's permission level before you let it work.</li>
<li>Understand the two ways of paying, and where to find the real price.</li>
<li>Pick one free starting setup for this course.</li>
</ul>

<h3>Four kinds, compared by what they see and touch</h3>
<table>
<thead><tr><th>Kind</th><th>What it sees</th><th>What it can change</th><th>Good for</th></tr></thead>
<tbody>
<tr><td>Chat (a web page or app)</td><td>Only what you paste or upload</td><td>Nothing. You copy by hand</td><td>Understanding a concept, comparing options, reading an error</td></tr>
<tr><td>IDE suggestions</td><td>The open file and some nearby code</td><td>The lines you accept</td><td>Repeating patterns, finishing a line you already have in mind</td></tr>
<tr><td>Coding agent</td><td>The files in your repo, command output</td><td>Files, and commands it is allowed to run</td><td>A task with several files and a way to check the result</td></tr>
<tr><td>API, or a command-line tool run by a script</td><td>Exactly what your program sends</td><td>Whatever your program lets it</td><td>Automation and AI features inside a product</td></tr>
</tbody>
</table>
<p>One product often covers several kinds. GitHub Copilot has suggestions, chat, agents and a terminal tool. Claude Code runs in the terminal, in VS Code, in JetBrains IDEs, on the desktop and on the web. So compare <strong>modes</strong>, not brand names.</p>

<h3>Matching the job to the kind</h3>
<p>Take the lab project <code>datlich</code> as an example:</p>
<ul>
<li>"What does half-open interval mean?" Use <strong>chat</strong>. No code needs to change.</li>
<li>You are writing the fourth test, and it looks like the first three. Use <strong>IDE suggestions</strong>. You already know what the line should be, so you can judge it at a glance.</li>
<li>"Reject bookings whose end is not after their start, keep all tests green." Use an <strong>agent</strong>. It must read a file, edit it and run tests.</li>
<li>"Every night, summarise new issues into a file." Use the <strong>API or a CLI in a script</strong> (chapter 4).</li>
</ul>
<p>A simple test: if you cannot say how you would check the result, stay with chat until you can.</p>

<h3>Permissions: from suggesting to doing</h3>
<p>The more a tool can do alone, the more a wrong guess costs. There are roughly four levels:</p>
<ol>
<li><strong>Suggest only.</strong> You copy or accept every line.</li>
<li><strong>Ask before each action.</strong> The agent proposes an edit or a command and waits.</li>
<li><strong>Edit freely, ask for other commands.</strong> Fewer interruptions. You review the diff at the end.</li>
<li><strong>Do almost everything alone.</strong> Some tools add an automatic check for risky actions, and some have a mode with no checks.</li>
</ol>
<p>Names differ between tools, and defaults change. On 27/12/2026 the Claude Code documentation says new terminal sessions start in <em>auto</em> mode on recent versions, which means commands run without asking you, with an automatic reviewer watching (<a href="https://code.claude.com/docs/en/permission-modes" target="_blank" rel="noopener">Permission modes</a>). GitHub Copilot CLI asks before using a tool, and has flags to allow or deny specific ones (<a href="https://docs.github.com/en/copilot/concepts/agents/copilot-cli/about-copilot-cli" target="_blank" rel="noopener">About Copilot CLI</a>). <strong>Check the level before your first task, whatever tool you use.</strong> While learning, choose level 2. You will see each step, and seeing the steps is how you learn.</p>

<h3>Two ways to pay</h3>
<ul>
<li><strong>Subscription:</strong> a fixed amount per month with a usage limit. When you reach the limit, you wait or buy more. It suits a person working every day.</li>
<li><strong>Pay per token (API):</strong> you pay for what goes in and what comes out. It suits scripts and products. A loop with a bug can spend a lot in one night, so set a spending limit in the provider's console before the first call.</li>
</ul>
<p>The two can mix. GitHub measures Copilot usage in AI credits, with an allowance in each plan. This lesson gives no prices, because they change. Read the official pages on the day you decide: <a href="https://claude.com/pricing" target="_blank" rel="noopener">Claude pricing</a>, <a href="https://docs.github.com/en/copilot/get-started/plans" target="_blank" rel="noopener">Copilot plans</a>, <a href="https://openai.com/api/pricing/" target="_blank" rel="noopener">OpenAI pricing</a>.</p>
<p>Note that a chat subscription and an API key are usually two separate bills, even from the same company.</p>

<h3>Learning without paying</h3>
<p>You can take this whole course with no paid tool. Every git and test command here runs without AI, and agent sessions are shown as labelled examples. If you want a tool too:</p>
<ul>
<li><strong>GitHub Copilot Free</strong> has a limited monthly allowance. <strong>Copilot Student</strong> is free for verified students (both from the Copilot plans page, 27/12/2026). Apply with your school account through <a href="https://education.github.com/" target="_blank" rel="noopener">GitHub Education</a>. Approval depends on GitHub.</li>
<li><strong>Free chat plans</strong> from the large providers are enough for asking about concepts and errors. Limits differ and change often.</li>
<li><strong>CuongMini</strong>, this site's assistant, comes as an editor extension and a terminal tool. Installing is free. The AI coding part uses the quota of your account, so check the current conditions on the <a href="https://cuongthai.com/ai-code" target="_blank" rel="noopener">AI Code page</a>.</li>
<li><strong>A model on your own machine</strong> through a tool such as Ollama. Your code stays on your computer, but small models are weaker and need a lot of memory.</li>
</ul>

<h3>Before you paste code into any tool</h3>
<p>Free is not the only question. Read three things in the tool's settings and privacy page:</p>
<ol>
<li>Are your conversations used for training, and can you turn that off?</li>
<li>How long is the content kept?</li>
<li>Does your school, company or teacher allow sending this code out?</li>
</ol>
<p>Your classmates' personal data, exam material, a company's private code and any real key never go into a prompt. When you need help with such code, write a small example with the same shape and fake data.</p>
<p><strong>Coursework.</strong> Each course sets its own rule about AI. Read the syllabus, or ask your lecturer in writing. If AI is allowed, keep a short log of the date, the tool, what you asked and what you changed. That log makes your declaration honest and easy to write.</p>

<h3>How to choose in five minutes</h3>
<ol>
<li>Write the task in one sentence.</li>
<li>Does it need to change files? If not, use chat.</li>
<li>Can you check the result with a command? If not, define the check first.</li>
<li>May this code leave your machine? If not, stop or use a local model.</li>
<li>Pick the lowest permission level that still gets the job done.</li>
</ol>
<p>Then stay with one tool for at least a month. Skill in giving tasks and reading diffs moves with you to any tool. Knowing where a button is does not.</p>

<h3>Common mistakes</h3>
<ul>
<li><strong>Collecting tools.</strong> Three assistants in one editor give you three opinions and more to pay for.</li>
<li><strong>Using an agent as a search engine.</strong> "What is a JWT?" does not need access to your repo.</li>
<li><strong>Following a ranking.</strong> A benchmark score does not tell you how a tool does on your repo. Try the same small task in two tools and compare the diffs.</li>
<li><strong>Putting an API key in frontend code.</strong> Anyone who opens the page can read it.</li>
</ul>

<h3>Practice</h3>
<ol>
<li>List five things you did while coding last week. Beside each, write which kind of tool fits, or "no AI" if doing it yourself teaches you more.</li>
<li>Open your current tool. Find its permission level, its data setting and its usage page. Write down where each one is.</li>
<li>Write two lines on your course's AI rule, with the source: syllabus page or lecturer's message.</li>
</ol>

<h3>Check yourself</h3>
<details><summary>A friend wants the most autonomous mode for a repo he just cloned from a stranger. What do you say?</summary><p>Start with the lowest level and read the README source and the scripts first. Instructions hidden in the repo could steer the agent, and at a high permission level it would act on them.</p></details>
<details><summary>You need to rename one variable in one file. Which kind?</summary><p>The editor's own rename feature. It is exact, instant and needs no AI.</p></details>
<details><summary>Your script calls an API in a loop. What do you set up before the first run?</summary><p>A spending limit in the provider's console, a maximum number of loops in the code, and a small test input.</p></details>

<h3>Summary</h3>
<ul>
<li>Four kinds: chat, IDE suggestions, agents, API. Compare them by what they see and what they can change.</li>
<li>Check the permission level first. Use ask-before-acting while you learn.</li>
<li>Subscriptions suit people, per-token billing suits programs. Read the price page on the day.</li>
<li>Read the data policy and your course's rule before you paste anything.</li>
<li>One tool, used carefully for a month, beats five tools tried once.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.2</span>
<h2>Bản đồ công cụ: chat, gợi ý trong IDE, agent, API</h2>
<p class="lead">Tuần nào cũng có công cụ AI mới, và quảng cáo làm cái nào nghe cũng cần thiết. Thật ra chỉ có bốn kiểu. Khi bạn biết mỗi kiểu nhìn thấy gì và chạm được vào gì, việc chọn chỉ mất một phút, và bạn không phải đổi công cụ mỗi lần có thông báo mới.</p>

<h3>Mục tiêu</h3>
<ul>
<li>Kể được bốn kiểu công cụ và một việc hợp với mỗi kiểu.</li>
<li>Đọc được mức quyền của công cụ trước khi để nó làm việc.</li>
<li>Hiểu hai cách trả tiền, và biết xem giá thật ở đâu.</li>
<li>Chọn được một cách bắt đầu miễn phí cho khoá này.</li>
</ul>

<h3>Bốn kiểu, so theo thứ nó thấy và thứ nó chạm</h3>
<table>
<thead><tr><th>Kiểu</th><th>Nó thấy gì</th><th>Nó đổi được gì</th><th>Hợp với việc</th></tr></thead>
<tbody>
<tr><td>Chat (trang web hoặc app)</td><td>Chỉ những gì bạn dán hoặc tải lên</td><td>Không gì cả. Bạn tự chép</td><td>Hiểu một khái niệm, so các cách làm, đọc một thông báo lỗi</td></tr>
<tr><td>Gợi ý trong IDE</td><td>Tệp đang mở và một ít mã gần đó</td><td>Những dòng bạn bấm nhận</td><td>Đoạn mã lặp lại, viết nốt dòng bạn đã nghĩ sẵn</td></tr>
<tr><td>Agent viết mã</td><td>Các tệp trong repo, kết quả lệnh</td><td>Tệp, và những lệnh nó được phép chạy</td><td>Việc đụng nhiều tệp và có cách kiểm kết quả</td></tr>
<tr><td>API, hoặc công cụ dòng lệnh chạy trong script</td><td>Đúng những gì chương trình của bạn gửi</td><td>Những gì chương trình của bạn cho phép</td><td>Tự động hoá, và tính năng AI trong sản phẩm</td></tr>
</tbody>
</table>
<p>Một sản phẩm thường có nhiều kiểu. GitHub Copilot có gợi ý, chat, agent và cả công cụ terminal. Claude Code chạy trong terminal, VS Code, các IDE của JetBrains, app máy tính và trên web. Vì vậy hãy so <strong>chế độ làm việc</strong>, đừng so tên hãng.</p>

<h3>Ghép việc với kiểu công cụ</h3>
<p>Lấy dự án lab <code>datlich</code> làm ví dụ:</p>
<ul>
<li>"Khoảng giờ không tính giờ kết thúc nghĩa là gì?" Dùng <strong>chat</strong>. Không cần sửa mã.</li>
<li>Bạn đang viết bài test thứ tư, giống ba bài trước. Dùng <strong>gợi ý trong IDE</strong>. Bạn đã biết dòng đó phải ra sao nên liếc qua là chấm được.</li>
<li>"Từ chối lịch có giờ kết thúc không sau giờ bắt đầu, mọi test vẫn xanh." Dùng <strong>agent</strong>. Việc này cần đọc tệp, sửa tệp và chạy test.</li>
<li>"Mỗi đêm tóm tắt các issue mới vào một tệp." Dùng <strong>API hoặc CLI trong script</strong> (Chương 4).</li>
</ul>
<p>Có một phép thử đơn giản: nếu bạn chưa nói được mình sẽ kiểm kết quả bằng cách nào, hãy ở lại với chat cho tới khi nói được.</p>

<h3>Quyền: từ chỉ gợi ý tới tự làm</h3>
<p>Công cụ tự làm được càng nhiều thì một lần đoán sai càng đắt. Có khoảng bốn mức:</p>
<ol>
<li><strong>Chỉ gợi ý.</strong> Bạn tự chép hoặc tự bấm nhận từng dòng.</li>
<li><strong>Hỏi trước mỗi hành động.</strong> Agent đề nghị một chỗ sửa hoặc một lệnh, rồi chờ bạn.</li>
<li><strong>Tự sửa tệp, hỏi khi chạy lệnh khác.</strong> Ít bị ngắt hơn. Bạn đọc diff ở cuối.</li>
<li><strong>Tự làm gần như mọi thứ.</strong> Có công cụ thêm một bước tự động soát hành động rủi ro, có công cụ có cả chế độ bỏ hết kiểm tra.</li>
</ol>
<p>Mỗi công cụ gọi các mức này một tên, và mặc định thì hay đổi. Ngày 27/12/2026, tài liệu Claude Code ghi rằng ở các bản gần đây, phiên mới trong terminal bắt đầu ở chế độ <em>auto</em>. Nghĩa là lệnh chạy mà không hỏi bạn, có một bộ soát tự động đứng canh (<a href="https://code.claude.com/docs/en/permission-modes" target="_blank" rel="noopener">Permission modes</a>). GitHub Copilot CLI thì hỏi trước khi dùng một công cụ, và có cờ để cho phép hoặc cấm từng thứ (<a href="https://docs.github.com/en/copilot/concepts/agents/copilot-cli/about-copilot-cli" target="_blank" rel="noopener">About Copilot CLI</a>). <strong>Dù dùng công cụ nào, hãy xem mức quyền trước việc đầu tiên.</strong> Lúc đang học, hãy chọn mức 2. Bạn sẽ thấy từng bước, và nhìn từng bước chính là cách bạn học.</p>

<h3>Hai cách trả tiền</h3>
<ul>
<li><strong>Thuê bao:</strong> trả một khoản cố định mỗi tháng và có hạn mức dùng. Hết hạn mức thì chờ hoặc mua thêm. Cách này hợp với một người làm việc hằng ngày.</li>
<li><strong>Trả theo token (API):</strong> trả cho phần gửi vào và phần nhận ra. Cách này hợp với script và sản phẩm. Một vòng lặp có lỗi có thể tiêu rất nhiều tiền trong một đêm, nên hãy đặt giới hạn chi tiêu trong trang quản lý của nhà cung cấp trước lần gọi đầu tiên.</li>
</ul>
<p>Hai cách có thể trộn vào nhau. GitHub tính lượng dùng Copilot bằng AI credits, mỗi gói có sẵn một lượng. Bài này không ghi giá vì giá hay đổi. Hãy đọc trang chính thức đúng ngày bạn quyết định: <a href="https://claude.com/pricing" target="_blank" rel="noopener">giá Claude</a>, <a href="https://docs.github.com/en/copilot/get-started/plans" target="_blank" rel="noopener">các gói Copilot</a>, <a href="https://openai.com/api/pricing/" target="_blank" rel="noopener">giá OpenAI</a>.</p>
<p>Lưu ý: gói thuê bao chat và khoá API thường là hai hoá đơn riêng, kể cả khi cùng một công ty.</p>

<h3>Học mà không trả tiền</h3>
<p>Bạn học hết khoá này được mà không cần công cụ trả phí. Mọi lệnh git và test ở đây chạy không cần AI, còn các phiên agent được trình bày dưới dạng ví dụ có ghi rõ. Nếu bạn vẫn muốn có công cụ:</p>
<ul>
<li><strong>GitHub Copilot Free</strong> có hạn mức nhỏ mỗi tháng. <strong>Copilot Student</strong> miễn phí cho sinh viên đã xác minh (cả hai theo trang các gói Copilot, 27/12/2026). Bạn đăng ký bằng tài khoản trường qua <a href="https://education.github.com/" target="_blank" rel="noopener">GitHub Education</a>. Việc duyệt do GitHub quyết định.</li>
<li><strong>Gói chat miễn phí</strong> của các hãng lớn đủ để hỏi khái niệm và hỏi lỗi. Hạn mức mỗi nơi một khác và hay đổi.</li>
<li><strong>CuongMini</strong>, trợ lý của chính web này, có bản gắn vào trình soạn mã và bản chạy trong terminal. Cài đặt miễn phí. Phần AI viết mã dùng hạn mức của tài khoản bạn, nên hãy xem điều kiện hiện hành ở <a href="https://cuongthai.com/ai-code" target="_blank" rel="noopener">trang AI Code</a>.</li>
<li><strong>Mô hình chạy ngay trên máy bạn</strong> qua công cụ như Ollama. Mã không rời khỏi máy, nhưng mô hình nhỏ yếu hơn và cần nhiều bộ nhớ.</li>
</ul>

<h3>Trước khi dán mã vào bất kỳ công cụ nào</h3>
<p>Miễn phí chưa phải câu hỏi duy nhất. Hãy đọc ba điều trong phần cài đặt và trang quyền riêng tư:</p>
<ol>
<li>Cuộc trò chuyện của bạn có được dùng để huấn luyện không, và tắt được không?</li>
<li>Nội dung được giữ bao lâu?</li>
<li>Trường, công ty hoặc thầy cô có cho phép gửi đoạn mã này ra ngoài không?</li>
</ol>
<p>Dữ liệu cá nhân của bạn cùng lớp, đề thi, mã riêng của công ty và mọi khoá thật không bao giờ được đưa vào prompt. Khi cần hỏi về loại mã đó, hãy viết một ví dụ nhỏ có cùng hình dạng, với dữ liệu giả.</p>
<p><strong>Bài tập ở trường.</strong> Mỗi môn có luật riêng về AI. Hãy đọc đề cương môn học, hoặc hỏi giảng viên bằng văn bản. Nếu được dùng AI, hãy giữ một nhật ký ngắn gồm ngày, công cụ, bạn hỏi gì và bạn đã sửa gì. Có nhật ký, phần khai báo của bạn sẽ trung thực và viết rất nhanh.</p>

<h3>Cách chọn trong năm phút</h3>
<ol>
<li>Viết việc cần làm bằng một câu.</li>
<li>Việc này có phải sửa tệp không? Nếu không, dùng chat.</li>
<li>Bạn kiểm được kết quả bằng một lệnh không? Nếu chưa, hãy định ra cách kiểm trước.</li>
<li>Mã này có được rời khỏi máy bạn không? Nếu không, dừng lại hoặc dùng mô hình chạy trên máy.</li>
<li>Chọn mức quyền thấp nhất mà vẫn làm xong việc.</li>
</ol>
<p>Sau đó hãy dùng một công cụ ít nhất một tháng. Kỹ năng giao việc và đọc diff đi theo bạn sang mọi công cụ. Còn việc nhớ nút nằm ở đâu thì không.</p>

<h3>Lỗi hay gặp</h3>
<ul>
<li><strong>Sưu tầm công cụ.</strong> Ba trợ lý trong một trình soạn mã cho bạn ba ý kiến và nhiều khoản phải trả hơn.</li>
<li><strong>Dùng agent như máy tìm kiếm.</strong> Câu "JWT là gì?" không cần quyền vào repo của bạn.</li>
<li><strong>Chọn theo bảng xếp hạng.</strong> Điểm trên một bộ đo không cho biết công cụ làm việc với repo của bạn ra sao. Hãy giao cùng một việc nhỏ cho hai công cụ rồi so hai bản diff.</li>
<li><strong>Đặt khoá API trong mã frontend.</strong> Ai mở trang cũng đọc được.</li>
</ul>

<h3>Bài tự làm</h3>
<ol>
<li>Liệt kê năm việc bạn đã làm khi viết mã tuần trước. Cạnh mỗi việc, ghi kiểu công cụ hợp với nó, hoặc "không dùng AI" nếu tự làm giúp bạn học nhiều hơn.</li>
<li>Mở công cụ bạn đang dùng. Tìm mức quyền, phần cài đặt dữ liệu và trang xem lượng đã dùng. Ghi lại từng chỗ nằm ở đâu.</li>
<li>Viết hai dòng về luật dùng AI của môn bạn đang học, kèm nguồn: trang đề cương hoặc tin nhắn của giảng viên.</li>
</ol>

<h3>Tự kiểm</h3>
<details><summary>Bạn của bạn muốn bật chế độ tự làm mọi thứ cho một repo vừa clone của người lạ. Bạn khuyên gì?</summary><p>Bắt đầu ở mức quyền thấp nhất, đọc README ở dạng gốc và các script trước. Lệnh giấu trong repo có thể lái agent, và ở mức quyền cao nó sẽ làm theo luôn.</p></details>
<details><summary>Bạn cần đổi tên một biến trong một tệp. Dùng kiểu nào?</summary><p>Tính năng đổi tên có sẵn của trình soạn mã. Nó chính xác, tức thì và không cần AI.</p></details>
<details><summary>Script của bạn gọi API trong một vòng lặp. Bạn chuẩn bị gì trước lần chạy đầu?</summary><p>Giới hạn chi tiêu ở trang quản lý của nhà cung cấp, số vòng lặp tối đa trong mã, và một dữ liệu thử thật nhỏ.</p></details>

<h3>Tóm tắt</h3>
<ul>
<li>Có bốn kiểu: chat, gợi ý trong IDE, agent, API. Hãy so theo thứ nó thấy và thứ nó đổi được.</li>
<li>Xem mức quyền trước tiên. Khi đang học, dùng mức hỏi trước khi làm.</li>
<li>Thuê bao hợp với người, trả theo token hợp với chương trình. Đọc trang giá đúng ngày bạn quyết định.</li>
<li>Đọc chính sách dữ liệu và luật của môn học trước khi dán bất cứ thứ gì.</li>
<li>Dùng kỹ một công cụ trong một tháng có ích hơn thử năm công cụ mỗi thứ một lần.</li>
</ul>
</div>
`,
    },
    {
      title: "0.3 — The course lab project and a safe environment|||0.3 — Dự án lab xuyên khoá và môi trường an toàn",
      slug: 'ai-0-3-du-an-lab',
      type: 'LESSON',
      isFreePreview: true,
      description: "Tự dựng repo lab datlich: API đặt lịch phòng học nhóm bằng Node 22 và node:test, không cài gói nào. Đủ bảy tệp để chép, một test đỏ để tự sửa tay, nhánh riêng, commit nhỏ, .env giả, và checklist tech lead dùng suốt khoá.",
      content: `
${G00_3}
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.3</span>
<h2>The course lab project and a safe environment</h2>
<p class="lead">You need a place where a mistake costs nothing. In this lesson you build <code>datlich</code>, a small API for booking group study rooms. It has seven files, no packages to install, and a test suite that runs in under a second. Every later lesson uses it, so an agent can break it and you can bring it back in one command.</p>

<h3>Goals</h3>
<ul>
<li>Create the repo yourself from the files below and get it running.</li>
<li>Fix one red test by hand, before any AI is involved.</li>
<li>Start work the safe way: green tests, a clean commit, a separate branch.</li>
<li>Keep the tech lead checklist you will use in every lesson.</li>
</ul>

<h3>Why this project</h3>
<p>The rule it contains is real: two people must not book the same room at the same time. You will meet the same rule in many FPT projects, such as booking a doctor, a sports field or a table. The project is small enough to read completely in ten minutes. That matters, because you can only judge an agent's work on code you understand.</p>
<p>Later you can carry the same habits to your React and Spring Boot project. Only the commands change: <code>npm test</code> becomes <code>mvn test</code>.</p>

<h3>Step 1. Check your tools</h3>
<p>You need Git and Node 22.18 or newer. The server file uses <code>import.meta.main</code>, which older versions of Node 22 do not have. On Windows, use Git Bash for the commands in this course, because PowerShell handles quotes differently.</p>
<pre><code class="language-bash">node -v
git --version
mkdir datlich &amp;&amp; cd datlich
mkdir src test</code></pre>

<h3>Step 2. Create the seven files</h3>
<p>Type or copy each file. Read it as you go. If a line is unclear, write it down as a question.</p>
<p><strong>File 1: <code>package.json</code>.</strong> It declares ES modules and two commands.</p>
<pre><code class="language-json">{
  "name": "datlich",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "engines": { "node": "&gt;=22.18" },
  "scripts": {
    "start": "node src/server.mjs",
    "test": "node --test"
  }
}</code></pre>
<p><strong>File 2: <code>src/lich.mjs</code>.</strong> The rule. It is a pure function: it takes two bookings and returns true or false. It still contains one bug, on purpose.</p>
<pre><code class="language-javascript"><span class="tok-comment">// Hai lịch đặt phòng có TRÙNG giờ không? Mỗi lịch: { batDau, ketThuc } tính bằng phút trong ngày.</span>
export function trungLich(a, b) {
  return a.batDau &lt;= b.ketThuc &amp;&amp; b.batDau &lt;= a.ketThuc;
}</code></pre>
<p><strong>File 3: <code>src/server.mjs</code>.</strong> The API, using only <code>node:http</code>. Data is kept in memory, so stopping the server clears it.</p>
<pre><code class="language-javascript"><span class="tok-comment">// API nhỏ: đặt lịch phòng học nhóm. Chỉ dùng node:http, không cài gói nào. Dữ liệu nằm trong RAM, tắt server là mất.</span>
import { createServer } from 'node:http';
import { trungLich } from './lich.mjs';

const traJson = (res, ma, duLieu) =&gt; {
  res.writeHead(ma, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(duLieu));
};

async function docBody(req) {
  let chu = '';
  for await (const mau of req) chu += mau;
  return JSON.parse(chu);
}

export function taoServer(danhSach = []) {
  return createServer(async (req, res) =&gt; {
    if (req.method === 'GET' &amp;&amp; req.url === '/lich') return traJson(res, 200, danhSach);
    if (req.method === 'POST' &amp;&amp; req.url === '/lich') {
      let moi;
      try { moi = await docBody(req); } catch { return traJson(res, 400, { loi: 'Body không phải JSON' }); }
      const vuong = danhSach.find((cu) =&gt; cu.phong === moi.phong &amp;&amp; trungLich(cu, moi));
      if (vuong) return traJson(res, 409, { loi: 'Phòng đã có người đặt', vuong });
      danhSach.push(moi);
      return traJson(res, 201, moi);
    }
    return traJson(res, 404, { loi: 'Không có đường dẫn này' });
  });
}

<span class="tok-comment">// Chỉ mở cổng khi chạy trực tiếp (npm start), không mở khi test import tệp này.</span>
if (import.meta.main) {
  const cong = Number(process.env.PORT ?? 3000);
  taoServer().listen(cong, () =&gt; console.log('datlich chạy ở http://localhost:' + cong));
}</code></pre>
<p><strong>File 4: <code>test/lich.test.mjs</code>.</strong> Tests for the rule.</p>
<pre><code class="language-javascript">import { test } from 'node:test';
import assert from 'node:assert/strict';
import { trungLich } from '../src/lich.mjs';
const gio = (h1, h2) =&gt; ({ batDau: h1 * 60, ketThuc: h2 * 60 });
test('9h-11h và 10h-12h: trùng', () =&gt; assert.equal(trungLich(gio(9, 11), gio(10, 12)), true));
test('9h-10h và 13h-14h: không trùng', () =&gt; assert.equal(trungLich(gio(9, 10), gio(13, 14)), false));
test('9h-10h và 10h-11h: nối tiếp, KHÔNG trùng', () =&gt; assert.equal(trungLich(gio(9, 10), gio(10, 11)), false));</code></pre>
<p><strong>File 5: <code>test/server.test.mjs</code>.</strong> Tests that call the API over HTTP, as a client would.</p>
<pre><code class="language-javascript">import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { taoServer } from '../src/server.mjs';

let server, goc;
before(async () =&gt; {
  server = taoServer();
  await new Promise((xong) =&gt; server.listen(0, xong));   // cổng 0: hệ điều hành tự chọn cổng trống
  goc = 'http://localhost:' + server.address().port;
});
after(() =&gt; server.close());

const dat = (lich) =&gt; fetch(goc + '/lich', { method: 'POST', body: JSON.stringify(lich) });

test('đặt phòng trống: 201', async () =&gt; {
  const r = await dat({ phong: 'A101', nguoi: 'Lan', batDau: 540, ketThuc: 600 });
  assert.equal(r.status, 201);
});
test('đặt chồng giờ cùng phòng: 409', async () =&gt; {
  const r = await dat({ phong: 'A101', nguoi: 'Minh', batDau: 570, ketThuc: 630 });
  assert.equal(r.status, 409);
});
test('cùng giờ nhưng khác phòng: 201', async () =&gt; {
  const r = await dat({ phong: 'B202', nguoi: 'Minh', batDau: 570, ketThuc: 630 });
  assert.equal(r.status, 201);
});</code></pre>
<p><strong>File 6: <code>.gitignore</code>.</strong> Things Git must never store.</p>
<pre><code class="language-text">node_modules/
.env
*.log</code></pre>
<p><strong>File 7: <code>.env.example</code>.</strong> Names of the settings, with no real value.</p>
<pre><code class="language-text">PORT=3000
EMAIL_API_KEY=dien-khoa-cua-ban-vao-day</code></pre>
<p>Now create your own <code>.env</code> with a <strong>fake</strong> value. It exists so you can practise protecting it. Never put a real key in this repo.</p>
<pre><code class="language-bash">printf 'PORT=3000\\nEMAIL_API_KEY=khoa-gia-chi-de-hoc\\n' &gt; .env</code></pre>

<h3>Step 3. Run the tests and fix the red one by hand</h3>
<div class="out">$ node -v
v22.23.3
$ npm test 2&gt;&amp;1 | grep -E "^(not ok|ok|# (tests|pass|fail))"
ok 1 - 9h-11h và 10h-12h: trùng
ok 2 - 9h-10h và 13h-14h: không trùng
not ok 3 - 9h-10h và 10h-11h: nối tiếp, KHÔNG trùng
ok 4 - đặt phòng trống: 201
ok 5 - đặt chồng giờ cùng phòng: 409
ok 6 - cùng giờ nhưng khác phòng: 201
# tests 6
# pass 5
# fail 1</div>
<p>The <code>grep</code> part only shortens the output for this page. In your terminal, plain <code>npm test</code> prints the same information with check marks. On Node 23 and newer, use plain <code>npm test</code>, because the format sent to <code>grep</code> is different.</p>
<p>One test is red: a booking from 9 to 10 and one from 10 to 11 are reported as clashing. <strong>Close every AI tool and fix it yourself.</strong> Draw the two bookings on paper as two bars on a line. Do they overlap or only touch? Which comparison in <code>src/lich.mjs</code> treats touching as overlapping?</p>
<details><summary>Show the answer after you have tried</summary><p>Both <code>&lt;=</code> become <code>&lt;</code>. A booking uses the room from its start up to, but not including, its end. This is called a half-open interval, and it lets the next group start exactly when the previous one leaves.</p></details>
<p>After the fix:</p>
<div class="out">$ npm test 2&gt;&amp;1 | grep -E "^(not ok|# (tests|pass|fail))"
# tests 6
# pass 6
# fail 0</div>

<h3>Step 4. First commit, then your own branch</h3>
<p>Start work with an agent only when three things are true: the tests are green, everything is committed, and you are on a separate branch. Then any change you see later was made after this point.</p>
<div class="out">$ git init -q
$ git add -A
$ git status --short
A  .env.example
A  .gitignore
A  package.json
A  src/lich.mjs
A  src/server.mjs
A  test/lich.test.mjs
A  test/server.test.mjs
$ git check-ignore -v .env
.gitignore:2:.env	.env
$ git commit -qm "chore: dựng repo lab datlich, 6 test xanh"
$ git switch -c hoc/buoi-1
Switched to a new branch 'hoc/buoi-1'
$ git log --oneline
3c4731e chore: dựng repo lab datlich, 6 test xanh
$ git status
On branch hoc/buoi-1
nothing to commit, working tree clean</div>
<p>Check two lines. The list of added files has <code>.env.example</code> but not <code>.env</code>. The <code>check-ignore</code> command shows which rule hides <code>.env</code>. If your <code>.env</code> appears in the list, stop and fix <code>.gitignore</code> before committing.</p>
<p>Your commit codes, such as <code>3c4731e</code>, will differ from these.</p>

<h3>Step 5. Try the API as a user</h3>
<p>Run <code>npm start</code> in one terminal and the commands below in another. If port 3000 is busy, start with <code>PORT=3111 npm start</code> and change the address.</p>
<div class="out">$ curl -s -i -X POST localhost:3000/lich -d '{"phong":"A101","nguoi":"Lan","batDau":540,"ketThuc":600}' | grep -E 'HTTP|phong'
HTTP/1.1 201 Created
{"phong":"A101","nguoi":"Lan","batDau":540,"ketThuc":600}
$ curl -s -i -X POST localhost:3000/lich -d '{"phong":"A101","nguoi":"Minh","batDau":570,"ketThuc":630}' | grep -E 'HTTP|loi'
HTTP/1.1 409 Conflict
{"loi":"Phòng đã có người đặt","vuong":{"phong":"A101","nguoi":"Lan","batDau":540,"ketThuc":600}}
$ curl -s localhost:3000/lich
[{"phong":"A101","nguoi":"Lan","batDau":540,"ketThuc":600}]
$ curl -s -i -X POST localhost:3000/lich -d '{"phong":"C303","nguoi":"Huy","batDau":600,"ketThuc":540}' | grep -E 'HTTP|phong'
HTTP/1.1 201 Created
{"phong":"C303","nguoi":"Huy","batDau":600,"ketThuc":540}</div>
<p>The times are minutes in the day: 540 is 9:00 and 600 is 10:00. The first three results are right. Look at the last one. Someone booked from 10:00 to 9:00, and the server accepted it with 201. No test covers that case, so everything was green. You will give this bug to an agent in lesson 1.8.</p>

<h3>The safe environment, in one table</h3>
<table>
<thead><tr><th>Rule</th><th>Why</th><th>How you check</th></tr></thead>
<tbody>
<tr><td>Work on a branch, never directly on <code>main</code></td><td><code>main</code> stays a version you can always go back to</td><td><code>git status</code> shows the branch name on its first line</td></tr>
<tr><td>Commit small, one idea each</td><td>You can undo one idea without losing the others</td><td><code>git log --oneline</code> reads like a list of tasks</td></tr>
<tr><td>Green before you delegate</td><td>A red test after the task then has one likely cause</td><td><code>npm test</code></td></tr>
<tr><td>No real secrets in the repo folder</td><td>An agent can read files in the folder, and logs can be shared</td><td><code>git check-ignore -v .env</code>, and open <code>.env</code> to be sure it is fake</td></tr>
<tr><td>A command that proves the work</td><td>"It looks fine" is not proof</td><td>Write the command into the task</td></tr>
</tbody>
</table>

<h3>The tech lead checklist</h3>
<p>Copy this into a note. You will use it for the rest of the course.</p>
<p><strong>Before giving a task</strong></p>
<ul>
<li>Can I say the goal in one sentence?</li>
<li>Are tests green, the tree clean, and am I on a branch?</li>
<li>Which files may change, and which must not?</li>
<li>Which command proves it is done?</li>
</ul>
<p><strong>After the agent says "done"</strong></p>
<ul>
<li>Did I read the whole diff, including test files and <code>package.json</code>?</li>
<li>Did I run the tests myself?</li>
<li>Is there anything I did not ask for?</li>
<li>Can I explain every changed line without looking at the AI's explanation?</li>
<li>Did I commit with a message that says why, and note the AI's part if my course requires it?</li>
</ul>

<h3>Common mistakes</h3>
<ul>
<li><strong><code>Cannot use import statement outside a module</code>.</strong> You saved a file as <code>.js</code> and <code>package.json</code> has no <code>"type": "module"</code>. Keep the <code>.mjs</code> names used here.</li>
<li><strong><code>npm start</code> ends at once and prints nothing.</strong> Your Node is older than 22.18, and does not know <code>import.meta.main</code>. Update Node.</li>
<li><strong><code>EADDRINUSE</code>.</strong> Another program uses the port. Change <code>PORT</code>.</li>
<li><strong>Zero tests found.</strong> Test files must be inside <code>test/</code> and you must run the command from the project's main folder.</li>
<li><strong>Working on <code>main</code> "just this once".</strong> Run <code>git switch -c a-name</code> now. Your uncommitted changes come with you.</li>
</ul>

<h3>Practice</h3>
<ol>
<li>Write one more test in <code>test/lich.test.mjs</code>: one booking completely inside another (9 to 12 and 10 to 11). Decide the expected result before running it.</li>
<li>Send a body that is not JSON: <code>curl -i -X POST localhost:3000/lich -d 'hello'</code>. Which status comes back, and which line in <code>server.mjs</code> produced it?</li>
<li>Explain <code>src/server.mjs</code> aloud in two minutes to a friend or a recorder. Wherever you stop, that is the line to study.</li>
</ol>

<h3>Check yourself</h3>
<details><summary>Why does the test server listen on port 0?</summary><p>The operating system then picks a free port, so the tests also work while another program is using 3000.</p></details>
<details><summary>All tests were green, yet a booking from 10:00 to 9:00 was accepted. What does that tell you about "green"?</summary><p>Green only means the cases someone thought of are right. Cases with no test are unknown.</p></details>
<details><summary>Why commit before the agent starts?</summary><p>So the diff shows only the agent's changes, and one command brings the old state back.</p></details>

<h3>Summary</h3>
<ul>
<li><code>datlich</code> is a small API with a real rule, no packages and fast tests.</li>
<li>You fixed the first bug by hand, so you know the code well enough to review it.</li>
<li>Start point for every task: green tests, clean tree, own branch.</li>
<li><code>.env</code> is ignored and holds only fake values. <code>.env.example</code> shows the names.</li>
<li>Keep the checklist close. Each later lesson trains one part of it.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.3</span>
<h2>Dự án lab xuyên khoá và môi trường an toàn</h2>
<p class="lead">Bạn cần một chỗ mà làm sai cũng không mất gì. Trong bài này bạn tự dựng <code>datlich</code>, một API nhỏ để đặt phòng học nhóm. Dự án có bảy tệp, không phải cài gói nào, và bộ test chạy chưa tới một giây. Mọi bài sau đều dùng nó. Agent có làm hỏng thì bạn lấy lại bằng một lệnh.</p>

<h3>Mục tiêu</h3>
<ul>
<li>Tự tạo repo từ các tệp bên dưới và chạy được.</li>
<li>Tự sửa một test đỏ bằng tay, trước khi có AI tham gia.</li>
<li>Bắt đầu công việc theo cách an toàn: test xanh, commit sạch, nhánh riêng.</li>
<li>Có trong tay checklist tech lead dùng cho mọi bài sau.</li>
</ul>

<h3>Vì sao chọn dự án này</h3>
<p>Luật bên trong là luật có thật: hai người không được đặt cùng một phòng trong cùng một giờ. Bạn sẽ gặp lại nó trong nhiều đồ án ở FPT, như đặt lịch bác sĩ, đặt sân bóng, đặt bàn ăn. Dự án đủ nhỏ để đọc hết trong mười phút. Điều này quan trọng, vì bạn chỉ chấm được việc của agent trên đoạn mã mà bạn hiểu.</p>
<p>Sau này bạn mang nguyên các thói quen này sang đồ án React và Spring Boot. Chỉ có lệnh thay đổi: <code>npm test</code> thành <code>mvn test</code>.</p>

<h3>Bước 1. Kiểm công cụ</h3>
<p>Bạn cần Git và Node từ bản 22.18 trở lên. Tệp server dùng <code>import.meta.main</code>, các bản Node 22 cũ hơn chưa có. Trên Windows, hãy dùng Git Bash cho các lệnh trong khoá, vì PowerShell xử lý dấu nháy khác.</p>
<pre><code class="language-bash">node -v
git --version
mkdir datlich &amp;&amp; cd datlich
mkdir src test</code></pre>

<h3>Bước 2. Tạo bảy tệp</h3>
<p>Gõ hoặc chép từng tệp, vừa làm vừa đọc. Dòng nào chưa rõ thì ghi lại thành câu hỏi.</p>
<p><strong>Tệp 1: <code>package.json</code>.</strong> Khai báo dùng ES module và hai lệnh.</p>
<pre><code class="language-json">{
  "name": "datlich",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "engines": { "node": "&gt;=22.18" },
  "scripts": {
    "start": "node src/server.mjs",
    "test": "node --test"
  }
}</code></pre>
<p><strong>Tệp 2: <code>src/lich.mjs</code>.</strong> Luật trùng giờ. Đây là hàm thuần: nhận hai lịch, trả về đúng hoặc sai. Tệp này cố ý còn một lỗi.</p>
<pre><code class="language-javascript"><span class="tok-comment">// Hai lịch đặt phòng có TRÙNG giờ không? Mỗi lịch: { batDau, ketThuc } tính bằng phút trong ngày.</span>
export function trungLich(a, b) {
  return a.batDau &lt;= b.ketThuc &amp;&amp; b.batDau &lt;= a.ketThuc;
}</code></pre>
<p><strong>Tệp 3: <code>src/server.mjs</code>.</strong> Phần API, chỉ dùng <code>node:http</code>. Dữ liệu nằm trong bộ nhớ nên tắt server là mất.</p>
<pre><code class="language-javascript"><span class="tok-comment">// API nhỏ: đặt lịch phòng học nhóm. Chỉ dùng node:http, không cài gói nào. Dữ liệu nằm trong RAM, tắt server là mất.</span>
import { createServer } from 'node:http';
import { trungLich } from './lich.mjs';

const traJson = (res, ma, duLieu) =&gt; {
  res.writeHead(ma, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(duLieu));
};

async function docBody(req) {
  let chu = '';
  for await (const mau of req) chu += mau;
  return JSON.parse(chu);
}

export function taoServer(danhSach = []) {
  return createServer(async (req, res) =&gt; {
    if (req.method === 'GET' &amp;&amp; req.url === '/lich') return traJson(res, 200, danhSach);
    if (req.method === 'POST' &amp;&amp; req.url === '/lich') {
      let moi;
      try { moi = await docBody(req); } catch { return traJson(res, 400, { loi: 'Body không phải JSON' }); }
      const vuong = danhSach.find((cu) =&gt; cu.phong === moi.phong &amp;&amp; trungLich(cu, moi));
      if (vuong) return traJson(res, 409, { loi: 'Phòng đã có người đặt', vuong });
      danhSach.push(moi);
      return traJson(res, 201, moi);
    }
    return traJson(res, 404, { loi: 'Không có đường dẫn này' });
  });
}

<span class="tok-comment">// Chỉ mở cổng khi chạy trực tiếp (npm start), không mở khi test import tệp này.</span>
if (import.meta.main) {
  const cong = Number(process.env.PORT ?? 3000);
  taoServer().listen(cong, () =&gt; console.log('datlich chạy ở http://localhost:' + cong));
}</code></pre>
<p><strong>Tệp 4: <code>test/lich.test.mjs</code>.</strong> Test cho luật trùng giờ.</p>
<pre><code class="language-javascript">import { test } from 'node:test';
import assert from 'node:assert/strict';
import { trungLich } from '../src/lich.mjs';
const gio = (h1, h2) =&gt; ({ batDau: h1 * 60, ketThuc: h2 * 60 });
test('9h-11h và 10h-12h: trùng', () =&gt; assert.equal(trungLich(gio(9, 11), gio(10, 12)), true));
test('9h-10h và 13h-14h: không trùng', () =&gt; assert.equal(trungLich(gio(9, 10), gio(13, 14)), false));
test('9h-10h và 10h-11h: nối tiếp, KHÔNG trùng', () =&gt; assert.equal(trungLich(gio(9, 10), gio(10, 11)), false));</code></pre>
<p><strong>Tệp 5: <code>test/server.test.mjs</code>.</strong> Test gọi API qua HTTP, giống như một người dùng thật gọi.</p>
<pre><code class="language-javascript">import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { taoServer } from '../src/server.mjs';

let server, goc;
before(async () =&gt; {
  server = taoServer();
  await new Promise((xong) =&gt; server.listen(0, xong));   // cổng 0: hệ điều hành tự chọn cổng trống
  goc = 'http://localhost:' + server.address().port;
});
after(() =&gt; server.close());

const dat = (lich) =&gt; fetch(goc + '/lich', { method: 'POST', body: JSON.stringify(lich) });

test('đặt phòng trống: 201', async () =&gt; {
  const r = await dat({ phong: 'A101', nguoi: 'Lan', batDau: 540, ketThuc: 600 });
  assert.equal(r.status, 201);
});
test('đặt chồng giờ cùng phòng: 409', async () =&gt; {
  const r = await dat({ phong: 'A101', nguoi: 'Minh', batDau: 570, ketThuc: 630 });
  assert.equal(r.status, 409);
});
test('cùng giờ nhưng khác phòng: 201', async () =&gt; {
  const r = await dat({ phong: 'B202', nguoi: 'Minh', batDau: 570, ketThuc: 630 });
  assert.equal(r.status, 201);
});</code></pre>
<p><strong>Tệp 6: <code>.gitignore</code>.</strong> Những thứ Git không bao giờ được lưu.</p>
<pre><code class="language-text">node_modules/
.env
*.log</code></pre>
<p><strong>Tệp 7: <code>.env.example</code>.</strong> Tên các cấu hình, không có giá trị thật.</p>
<pre><code class="language-text">PORT=3000
EMAIL_API_KEY=dien-khoa-cua-ban-vao-day</code></pre>
<p>Bây giờ hãy tạo tệp <code>.env</code> của riêng bạn với giá trị <strong>giả</strong>. Tệp này có mặt để bạn tập bảo vệ nó. Đừng bao giờ để khoá thật trong repo này.</p>
<pre><code class="language-bash">printf 'PORT=3000\\nEMAIL_API_KEY=khoa-gia-chi-de-hoc\\n' &gt; .env</code></pre>

<h3>Bước 3. Chạy test và tự sửa test đỏ</h3>
<div class="out">$ node -v
v22.23.3
$ npm test 2&gt;&amp;1 | grep -E "^(not ok|ok|# (tests|pass|fail))"
ok 1 - 9h-11h và 10h-12h: trùng
ok 2 - 9h-10h và 13h-14h: không trùng
not ok 3 - 9h-10h và 10h-11h: nối tiếp, KHÔNG trùng
ok 4 - đặt phòng trống: 201
ok 5 - đặt chồng giờ cùng phòng: 409
ok 6 - cùng giờ nhưng khác phòng: 201
# tests 6
# pass 5
# fail 1</div>
<p>Phần <code>grep</code> chỉ để rút gọn kết quả cho trang này. Trong terminal của bạn, gõ <code>npm test</code> là đủ, thông tin vẫn vậy và có dấu tích. Từ Node 23 trở lên, hãy dùng <code>npm test</code> trơn, vì định dạng gửi vào <code>grep</code> đã khác.</p>
<p>Có một test đỏ: lịch 9 đến 10 giờ và lịch 10 đến 11 giờ bị báo là trùng. <strong>Hãy đóng mọi công cụ AI và tự sửa.</strong> Vẽ hai lịch lên giấy thành hai thanh trên một trục thời gian. Chúng chồng lên nhau hay chỉ chạm nhau? Phép so sánh nào trong <code>src/lich.mjs</code> coi "chạm" là "chồng"?</p>
<details><summary>Xem đáp án sau khi đã tự thử</summary><p>Cả hai dấu <code>&lt;=</code> đổi thành <code>&lt;</code>. Một lịch dùng phòng từ giờ bắt đầu tới sát giờ kết thúc, không tính đúng giờ kết thúc. Cách tính này gọi là khoảng nửa mở. Nhờ nó, nhóm sau vào phòng được ngay lúc nhóm trước ra.</p></details>
<p>Sau khi sửa:</p>
<div class="out">$ npm test 2&gt;&amp;1 | grep -E "^(not ok|# (tests|pass|fail))"
# tests 6
# pass 6
# fail 0</div>

<h3>Bước 4. Commit đầu tiên, rồi tách nhánh riêng</h3>
<p>Chỉ bắt đầu làm với agent khi đủ ba điều: test xanh, mọi thứ đã commit, và bạn đang ở nhánh riêng. Khi đó, mọi thay đổi bạn thấy về sau đều xảy ra sau thời điểm này.</p>
<div class="out">$ git init -q
$ git add -A
$ git status --short
A  .env.example
A  .gitignore
A  package.json
A  src/lich.mjs
A  src/server.mjs
A  test/lich.test.mjs
A  test/server.test.mjs
$ git check-ignore -v .env
.gitignore:2:.env	.env
$ git commit -qm "chore: dựng repo lab datlich, 6 test xanh"
$ git switch -c hoc/buoi-1
Switched to a new branch 'hoc/buoi-1'
$ git log --oneline
3c4731e chore: dựng repo lab datlich, 6 test xanh
$ git status
On branch hoc/buoi-1
nothing to commit, working tree clean</div>
<p>Hãy kiểm hai chỗ. Danh sách tệp được thêm có <code>.env.example</code> nhưng không có <code>.env</code>. Lệnh <code>check-ignore</code> cho biết dòng nào đang giấu <code>.env</code>. Nếu <code>.env</code> xuất hiện trong danh sách, hãy dừng lại và sửa <code>.gitignore</code> trước khi commit.</p>
<p>Mã commit của bạn, như <code>3c4731e</code> ở trên, sẽ khác.</p>

<h3>Bước 5. Dùng thử API như một người dùng</h3>
<p>Chạy <code>npm start</code> ở một cửa sổ terminal, và các lệnh dưới đây ở cửa sổ khác. Nếu cổng 3000 đang bận, chạy <code>PORT=3111 npm start</code> rồi đổi địa chỉ trong lệnh.</p>
<div class="out">$ curl -s -i -X POST localhost:3000/lich -d '{"phong":"A101","nguoi":"Lan","batDau":540,"ketThuc":600}' | grep -E 'HTTP|phong'
HTTP/1.1 201 Created
{"phong":"A101","nguoi":"Lan","batDau":540,"ketThuc":600}
$ curl -s -i -X POST localhost:3000/lich -d '{"phong":"A101","nguoi":"Minh","batDau":570,"ketThuc":630}' | grep -E 'HTTP|loi'
HTTP/1.1 409 Conflict
{"loi":"Phòng đã có người đặt","vuong":{"phong":"A101","nguoi":"Lan","batDau":540,"ketThuc":600}}
$ curl -s localhost:3000/lich
[{"phong":"A101","nguoi":"Lan","batDau":540,"ketThuc":600}]
$ curl -s -i -X POST localhost:3000/lich -d '{"phong":"C303","nguoi":"Huy","batDau":600,"ketThuc":540}' | grep -E 'HTTP|phong'
HTTP/1.1 201 Created
{"phong":"C303","nguoi":"Huy","batDau":600,"ketThuc":540}</div>
<p>Giờ được tính bằng số phút trong ngày: 540 là 9:00, 600 là 10:00. Ba kết quả đầu đều đúng. Hãy nhìn kết quả cuối. Có người đặt từ 10:00 tới 9:00 mà server vẫn nhận, trả về 201. Không test nào nói tới trường hợp này nên mọi thứ vẫn xanh. Bạn sẽ giao lỗi này cho agent ở bài 1.8.</p>

<h3>Môi trường an toàn, gói trong một bảng</h3>
<table>
<thead><tr><th>Luật</th><th>Vì sao</th><th>Kiểm bằng cách nào</th></tr></thead>
<tbody>
<tr><td>Làm trên nhánh riêng, không làm thẳng trên <code>main</code></td><td><code>main</code> luôn là bản bạn quay về được</td><td>Dòng đầu của <code>git status</code> ghi tên nhánh</td></tr>
<tr><td>Commit nhỏ, mỗi commit một ý</td><td>Bỏ được một ý mà không mất các ý khác</td><td><code>git log --oneline</code> đọc lên như danh sách việc</td></tr>
<tr><td>Test xanh rồi mới giao việc</td><td>Sau việc đó mà có test đỏ thì nguyên nhân khá rõ</td><td><code>npm test</code></td></tr>
<tr><td>Không để bí mật thật trong thư mục repo</td><td>Agent đọc được tệp trong thư mục, và log có thể bị chia sẻ</td><td><code>git check-ignore -v .env</code>, rồi mở <code>.env</code> xem chắc là giả</td></tr>
<tr><td>Có một lệnh chứng minh việc đã xong</td><td>"Trông ổn rồi" chưa phải bằng chứng</td><td>Ghi luôn lệnh đó vào yêu cầu</td></tr>
</tbody>
</table>

<h3>Checklist tech lead</h3>
<p>Hãy chép vào sổ. Bạn sẽ dùng nó tới hết khoá.</p>
<p><strong>Trước khi giao việc</strong></p>
<ul>
<li>Mình nói được mục tiêu bằng một câu chưa?</li>
<li>Test xanh, cây làm việc sạch, và mình đang ở nhánh riêng chưa?</li>
<li>Tệp nào được sửa, tệp nào không?</li>
<li>Lệnh nào chứng minh việc đã xong?</li>
</ul>
<p><strong>Sau khi agent nói "xong"</strong></p>
<ul>
<li>Mình đã đọc hết diff chưa, kể cả tệp test và <code>package.json</code>?</li>
<li>Mình đã tự chạy test chưa?</li>
<li>Có gì mình không yêu cầu mà vẫn xuất hiện không?</li>
<li>Mình giải thích được từng dòng đã đổi mà không nhìn lời giải thích của AI không?</li>
<li>Mình đã commit với lời nhắn nói rõ lý do, và ghi phần AI làm nếu môn học yêu cầu chưa?</li>
</ul>

<h3>Lỗi hay gặp</h3>
<ul>
<li><strong><code>Cannot use import statement outside a module</code>.</strong> Bạn lưu tệp với đuôi <code>.js</code> và <code>package.json</code> thiếu <code>"type": "module"</code>. Hãy giữ đúng đuôi <code>.mjs</code> như trong bài.</li>
<li><strong><code>npm start</code> kết thúc ngay và không in gì.</strong> Node của bạn cũ hơn 22.18 nên <code>import.meta.main</code> không có giá trị. Hãy cập nhật Node.</li>
<li><strong><code>EADDRINUSE</code>.</strong> Một chương trình khác đang dùng cổng đó. Hãy đổi <code>PORT</code>.</li>
<li><strong>Không tìm thấy test nào.</strong> Tệp test phải nằm trong <code>test/</code>, và bạn phải chạy lệnh ở thư mục gốc của dự án.</li>
<li><strong>Làm trên <code>main</code> "một lần này thôi".</strong> Hãy chạy <code>git switch -c ten-nhanh</code> ngay. Phần chưa commit sẽ đi theo bạn.</li>
</ul>

<h3>Bài tự làm</h3>
<ol>
<li>Viết thêm một test trong <code>test/lich.test.mjs</code>: một lịch nằm gọn trong lịch khác (9 đến 12 và 10 đến 11). Hãy quyết định kết quả mong đợi trước khi chạy.</li>
<li>Gửi một body không phải JSON: <code>curl -i -X POST localhost:3000/lich -d 'hello'</code>. Mã trạng thái nào trả về, và dòng nào trong <code>server.mjs</code> tạo ra nó?</li>
<li>Giải thích <code>src/server.mjs</code> thành tiếng trong hai phút cho bạn mình nghe, hoặc ghi âm lại. Khựng ở dòng nào thì học lại dòng đó.</li>
</ol>

<h3>Tự kiểm</h3>
<details><summary>Vì sao server trong test lại nghe ở cổng 0?</summary><p>Để hệ điều hành tự chọn một cổng trống. Nhờ vậy test vẫn chạy khi chương trình khác đang dùng cổng 3000.</p></details>
<details><summary>Mọi test đều xanh mà server vẫn nhận lịch từ 10:00 tới 9:00. Điều đó cho biết gì về chữ "xanh"?</summary><p>Xanh chỉ có nghĩa là những trường hợp đã được nghĩ tới là đúng. Trường hợp chưa có test thì chưa biết.</p></details>
<details><summary>Vì sao phải commit trước khi agent bắt đầu?</summary><p>Để diff chỉ chứa thay đổi của agent, và bạn lấy lại trạng thái cũ bằng một lệnh.</p></details>

<h3>Tóm tắt</h3>
<ul>
<li><code>datlich</code> là một API nhỏ có luật thật, không cần gói ngoài, test chạy nhanh.</li>
<li>Bạn đã tự sửa lỗi đầu tiên, nên bạn hiểu mã đủ để chấm bài của agent.</li>
<li>Điểm xuất phát của mọi việc: test xanh, cây sạch, nhánh riêng.</li>
<li><code>.env</code> được Git bỏ qua và chỉ chứa giá trị giả. <code>.env.example</code> cho biết tên cấu hình.</li>
<li>Giữ checklist bên cạnh. Mỗi bài sau luyện một phần của nó.</li>
</ul>
</div>
`,
    },
  ],
};
