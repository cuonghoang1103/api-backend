/**
 * WED201c — chương 6 (bài MỚI đi sâu). SINH bởi ghep.mjs (scratchpad agy-a-WED201c) 2026-11-30T11:57.
 * Soạn: Gemini (Antigravity) theo BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200) · soát kiến thức Claude Sonnet 5.5 (agy).
 * Sửa ở out/ của làn rồi ghép lại — đừng sửa tay. GIỮ slug (seed neo bằng slug).
 */
export default {
  title: "Exam prep — TE + PE|||🎯 Ôn thi — TE + PE",
  description: "Ôn thi cuối kỳ đúng dạng đề: bản đồ TE 60 câu, cách làm PE 120 phút, đề mô phỏng có lời giải.",
  truocTitle: "Final Exam|||Thi cuối kỳ",
  lessons: [
    {
      title: "T.1 — TE exam map: the topics that keep coming back, and the traps|||T.1 — Bản đồ đề TE: các chủ đề hay ra và các bẫy",
      slug: "wed201c-d6-1-on-te",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Bản đồ chủ đề × CLO của đề TE (60 câu/60′), 35 câu mẫu có giải thích, 6 thủ thuật loại trừ, bảng cặp dễ nhầm và lịch ôn 7 ngày.",
      content: `
<div class="ml-en">
<span class="eyebrow">WED201c · Exam prep · Lesson T.1 · TE (theory exam) · review of MOOC 1–4 · CLO1–CLO4</span>
<h2>The TE is 60 minutes of choosing correctly: know the topic map, spot the traps, eliminate answers with a method — then practise 35 sample questions and a 7-day plan</h2>
<p class="lead">This lesson teaches no new material. It gathers what you learned in Chapters 1–4 into one map for exam day: what the TE (Theoretical Exam) keeps asking, where the traps are, how to eliminate wrong options, and in what order to review if you only have 7 days. When you finish, you can work through 35 explained sample questions, mark yourself, and keep an "error log" of your own.</p>

<p>This part corresponds to <strong>the whole TE scope: MOOC 1 (Introduction to HTML5) to MOOC 4 (Advanced Styling with Responsive Design), FLM sessions 1–9, CLO1–CLO4</strong>. CLO (Course Learning Outcome) 5, building a complete website (MOOC 5 Capstone), is mostly graded in the practical exam PE (Practical Exam) — see the next lesson: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d6-2-on-pe">lesson T.2 (the PE)</a>. Every sample question below points back to its source lesson so you can relearn exactly where you slipped; this lesson only reminds you of what to remember and does not copy it.</p>
<div class="callout warn">I do <strong>not</strong> copy real exam questions and I do not know the paper of your sitting. What is certain (checked against the FLM syllabus and against the real questions in the exam room) is marked "verified"; the rest is based on the curriculum, so I teach the <em>type</em> of question. Real past questions are in the <a href="/exam?course=WED201c">WED201c exam room</a> — do them there after reading this lesson.</div>

<h3>1. What the TE is, and how it differs from the practical exam</h3>
<p>Think of a driving licence test: a <strong>theory</strong> part (look at road signs, choose the right answer) and a <strong>practical</strong> part (sit in the car). The TE is the "road signs" part of WED201c: you do not build a web page, you <em>recognise</em> the right attribute, the right syntax, the right result. The PE is the "sit in the car" part: 120 minutes to build a real page.</p>
<table>
<thead><tr><th>Facts to memorise</th><th>Value (verified from the FLM syllabus)</th></tr></thead>
<tbody>
<tr><td>TE — theory exam</td><td>60 multiple-choice questions, 60 minutes, 50% of the final exam</td></tr>
<tr><td>PE — practical exam</td><td>01 practical assignment, 120 minutes, 50%</td></tr>
<tr><td>Final exam mark</td><td>FE = (TE + PE) / 2; final result FR = min(10, FE + Bonus)</td></tr>
<tr><td>Bonus</td><td>1 point if you finish every MOOC before the deadline, otherwise 0</td></tr>
<tr><td>To pass</td><td>TE ≥ 4 <strong>and</strong> PE ≥ 4 <strong>and</strong> FR ≥ 5 (scale of 10)</td></tr>
<tr><td>To be allowed to sit</td><td>a certificate for every MOOC</td></tr>
</tbody></table>
<p>Read this table as "what do I need": a TE below 4 fails you even with a high PE, because each paper has its own minimum. So <strong>the TE is not an exam to gamble on</strong>.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read the question, cover the options</span><span class="lz-d">Think of the answer first. Distractors only work on people who read the options before thinking.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Cross out the surely wrong</span><span class="lz-d">Invented names (like <code>text-center</code>), wrong syntax, wrong type.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Run it in your head</span><span class="lz-d">For code: work line by line on scratch paper (if the exam room allows it) or mentally.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Choose and mark</span><span class="lz-d">Not sure? Flag it and come back; do not sit on one question.</span></div>
</div>

<h3>Time budget: what 60 questions in 60 minutes means</h3>
<p>On average exactly one minute per question. A recognition question ("which property centres text?") takes seconds; a read-the-code-and-compute question eats the time. I suggest the split below — this is <strong>my suggestion</strong>, not a school rule — and you can change the numbers in a 20-line program. Run it with Node (<code>node 04-ngan-sach-gio.mjs</code>):</p>
<pre><code class="language-javascript">// Ngân sách thời gian cho TE (60 câu / 60 phút) + lịch ôn 7 ngày. Tham số sửa được ở đầu tệp.
// Time budget for the TE (60 questions / 60 minutes) + a 7-day plan. Edit the numbers below.
const questions = 60, minutes = 60;
const pass1Seconds = 40;      // mỗi câu ở lượt 1 / per question on pass 1
const reviewMinutes = 5;      // chừa cuối giờ để soát / kept for the final check

console.log(&#96;TE: &#36;{questions} cau / &#36;{minutes} phut =&gt; trung binh &#36;{(minutes * 60 / questions).toFixed(0)} giay/cau&#96;);
const pass1 = (questions * pass1Seconds) / 60;
console.log(&#96;Luot 1: &#36;{questions} cau x &#36;{pass1Seconds}s = &#36;{pass1} phut&#96;);
const spare = minutes - pass1 - reviewMinutes;
console.log(&#96;Chua lai cho cau kho + quay lai: &#36;{spare} phut (sau khi tru &#36;{reviewMinutes} phut soat cuoi)&#96;);
console.log(&#96;Moc dong ho: phut 40 = xong luot 1; phut &#36;{minutes - reviewMinutes} = bat dau soat&#96;);

console.log('--- neu moi cau cung diem (GIA DINH, truong khong cong bo chi tiet) ---');
for (const mark of [4, 5, 6, 8]) console.log(&#96;diem TE &#36;{mark}/10 ~ &#36;{Math.ceil((mark / 10) * questions)} cau dung / &#36;{questions}&#96;);

const plan = [
  ['Ngay 1', 'HTML: the, thuoc tinh, ngu nghia, bang, form', 1.5],
  ['Ngay 2', 'CSS: selector, specificity, ke thua, !important', 2],
  ['Ngay 3', 'CSS: box model, don vi, float/clear, position', 2],
  ['Ngay 4', 'Flex, Grid, responsive, Bootstrap', 2],
  ['Ngay 5', 'JS: cu phap, ep kieu, scope, mang', 2],
  ['Ngay 6', 'JS: DOM, su kien, kiem tra form', 2],
  ['Ngay 7', 'Thi thu 60 cau / 60 phut + chua sai', 2.5],
];
console.log('--- lich on 7 ngay (gio ban thu) ---');
let sum = 0;
for (const [d, what, h] of plan) { sum += h; console.log(&#96;&#36;{d}: &#36;{what} - &#36;{h}h&#96;); }
console.log(&#96;tong: &#36;{sum} gio&#96;);</code></pre>
<div class="out">TE: 60 cau / 60 phut =&gt; trung binh 60 giay/cau
Luot 1: 60 cau x 40s = 40 phut
Chua lai cho cau kho + quay lai: 15 phut (sau khi tru 5 phut soat cuoi)
Moc dong ho: phut 40 = xong luot 1; phut 55 = bat dau soat</div>
<p>The result block has four lines: the first is "average 60 seconds per question", and the three lines after the first show the thinking: pass 1 skims all 60 questions (flag anything unsure), leaving time for the hard ones, and only then a final check. One caution: the school does <strong>not publish</strong> how many marks each question is worth. If you assume every question is equal, "TE 4/10" corresponds to about 24 correct answers out of 60 — a number only to picture the minimum threshold, not a target.</p>
<div class="out">diem TE 4/10 ~ 24 cau dung / 60
diem TE 5/10 ~ 30 cau dung / 60
diem TE 6/10 ~ 36 cau dung / 60
diem TE 8/10 ~ 48 cau dung / 60</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — staying too long on one hard question.</strong> Spending 5 minutes on one question means giving up 4 easy ones waiting for you. Rule: if you have no direction after about a minute, flag it and move on. An "easy" question at the end of the paper is worth the same as a hard one at the start.</p></div>

<h3>2. Topic × CLO map: what to review first</h3>
<p>The table gathers everything in the TE by the five CLOs. The last column is how often it comes up. Only <strong>four types</strong> are marked <strong>verified</strong>, meaning they appear in the real papers in the exam room: (1) CSS units (px, vmax, vmin, %, mm — which unit fixes a size); (2) padding, the space inside the border; (3) the selector syntax that centres every p tag; (4) the text-alignment property <code>text-align</code>. Rows marked <strong>very likely (the course outline says it is often asked; not verified in real papers)</strong> are topics the course outline lists as frequent (HTML tags, float/clear, JavaScript events, the rest of the box model such as margin) that I could not verify in real papers. For the other rows I ranked by importance in the curriculum, <strong>not by exam statistics</strong>.</p>
<table>
<thead><tr><th>Topic</th><th>CLO · MOOC</th><th>Typical question</th><th>Review at</th><th>How often</th></tr></thead>
<tbody>
<tr><td>HTML: tags, attributes, void elements</td><td>CLO1 · MOOC 1</td><td>which tag/attribute does what; which tag needs no closing</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-6-dom-ngu-nghia">1.6</a>, <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-7-anh-lien-ket-bang">1.7</a></td><td>very likely (the course outline says it is often asked; not verified in real papers)</td></tr>
<tr><td>Semantic HTML, forms, accessibility</td><td>CLO1 · MOOC 1</td><td>nav/main/article; label–input; alt</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">1.8</a></td><td>very likely</td></tr>
<tr><td>Selectors and specificity</td><td>CLO2 · MOOC 2</td><td>write the right selector (including centring every p tag); which rule wins</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-6-selector-specificity">2.6</a></td><td>verified: the selector that centres every p tag; specificity and combinators: very likely (the course outline says it is often asked; not verified in real papers)</td></tr>
<tr><td>Box model, display, float/clear</td><td>CLO2 · MOOC 2</td><td>compute sizes; margin versus padding; clear</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-7-box-model">2.7</a></td><td>verified: padding (space inside the border); margin, float/clear, size calculations: very likely (the course outline says it is often asked; not verified in real papers)</td></tr>
<tr><td>Units, colours, backgrounds, text</td><td>CLO2 · MOOC 2</td><td>px/%/em/rem/vw/vmin/vmax; text-align</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-8-don-vi-mau-nen">2.8</a></td><td>verified (CSS units: px/vmax/vmin/%/mm; text-align)</td></tr>
<tr><td>Position, pseudo-classes, transitions</td><td>CLO2 · MOOC 2</td><td>what absolute attaches to; :hover, :nth-child, transition; z-index; fixed versus sticky (Q13, 16, 30, 31, 33)</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-9-vi-tri-hieu-ung">2.9</a></td><td>very likely</td></tr>
<tr><td>Flexbox, Grid</td><td>CLO2 · MOOC 2</td><td>axis alignment properties; splitting columns with fr</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-10-flexbox">2.10</a>, <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-11-grid">2.11</a></td><td>possible</td></tr>
<tr><td>JS: variables, types, operators, arrays</td><td>CLO3 · MOOC 3</td><td>what the code prints; coercion; ==/===; loops, return values, const with arrays (Q19–22, 32, 34)</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-5-js-nen-tang">3.5</a>, <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-6-ham-mang-vong-lap">3.6</a></td><td>very likely</td></tr>
<tr><td>DOM and events</td><td>CLO3 · MOOC 3</td><td>selecting elements; addEventListener; event names; this versus event.target (Q23, 24, 35)</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-7-dom-api">3.7</a>, <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-8-su-kien">3.8</a></td><td>very likely (the course outline says it is often asked; not verified in real papers)</td></tr>
<tr><td>Form validation</td><td>CLO3 · MOOC 3</td><td>required, type="email", pattern, the submit event (Q29)</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-9-validate-form">3.9</a></td><td>possible</td></tr>
<tr><td>Viewport, media queries, mobile-first</td><td>CLO4 · MOOC 4</td><td>the viewport meta tag; min-width or max-width</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">4.2</a>, <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">4.3</a></td><td>very likely</td></tr>
<tr><td>Bootstrap 5</td><td>CLO4 · MOOC 4</td><td>container/row/col; md/lg breakpoints; utility classes</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-4-bootstrap">4.4</a></td><td>possible</td></tr>
<tr><td>Building a site, validation</td><td>CLO5 · MOOC 5</td><td>mostly the PE; the TE only asks concepts (validator, sitemap…)</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-4-kiem-sua-nop">5.4</a></td><td>rare</td></tr>
</tbody></table>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">CLO1 — HTML5</span><span class="lz-v">Structure: tags, attributes, semantics, tables, forms, accessibility. Very likely: questions on HTML tags (not verified in real papers).</span></div>
<div class="lz-layer"><span class="lz-k">CLO2 — CSS3</span><span class="lz-v">Style: selectors, units, box model, position, layout. The heaviest part of the TE by number of topics.</span></div>
<div class="lz-layer"><span class="lz-k">CLO3 — JavaScript</span><span class="lz-v">Interactivity: syntax, arrays, DOM, events, form validation. The "read the code, what is printed" questions live here.</span></div>
<div class="lz-layer"><span class="lz-k">CLO4 — Responsive</span><span class="lz-v">Many devices: viewport, media queries, fluid images, Bootstrap.</span></div>
<div class="lz-layer"><span class="lz-k">CLO5 — Capstone</span><span class="lz-v">Use everything to build a site: mostly graded by the PE (lesson T.2).</span></div>
</div>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Review the "confusable pairs" first</div><div class="lz-nsub">Each pair is one easy-to-lose question; learn once, use across many papers (see the table in section 4).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Then the "verified" rows</div><div class="lz-nsub">Verified: CSS units, padding, the selector that centres p tags, text-align. Then the "very likely" rows: HTML tags, float/clear, the rest of the box model, JS events.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">JS read-the-code questions</div><div class="lz-nsub">Practise running code in your head: coercion, scope, arrays.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Responsive + Bootstrap</div><div class="lz-nsub">Few concepts but easy to mix up the numbers (md ≥ 768, lg ≥ 992).</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Mock exam in the exam room</div><div class="lz-nsub">Full 60 questions, full 60 minutes, then update the error log.</div></div></div>
</div>

<h3>3. Six elimination techniques</h3>
<p>Picture a distractor as a street seller: they do not lie, they just say something that sounds familiar. Each technique below is a way of not being led away.</p>
<table>
<thead><tr><th>Technique</th><th>How</th><th>Example among the 35 samples</th></tr></thead>
<tbody>
<tr><td>1. Answer first</td><td>Cover the options, think of the answer in your own words, then find the matching option</td><td>Q11: "space inside the border" → you already thought of padding before seeing margin</td></tr>
<tr><td>2. Cross out invented names</td><td>A property/tag/function that does not exist is out immediately</td><td>Q15: <code>text-center</code>, <code>align</code>; Q14: <code>position: hidden</code></td></tr>
<tr><td>3. Inspect near-identical pairs</td><td>Two options differing by one word are often one right and one wrong, or both traps from another question</td><td>Q3: <code>th</code> and <code>thead</code>; Q24: <code>show</code> and <code>show()</code></td></tr>
<tr><td>4. Run it in your head step by step</td><td>Write the state after each line; do not compute in one breath</td><td>Q22: [10,20,30] → push → pop → shift</td></tr>
<tr><td>5. Use numbers, not feelings</td><td>For units and layout, convert to px/columns and compare</td><td>Q8: 200 + 40 + 10 = 250; Q18: 800 / 4 = 200</td></tr>
<tr><td>6. Ask "does this option ANSWER the question?"</td><td>Some options are valid syntax but select too much or too little</td><td>Q6: <code>.card p</code> is valid, but it also selects "Two"</td></tr>
</tbody></table>
<p>A real situation: your SWP391 team gets a ticket "the button does not change colour on hover". You do not try random CSS lines; you use techniques 4–5: write down which rules apply, compute the priority, and immediately see someone's <code>!important</code> overriding. The skill in the TE and the skill of debugging in real life are the same.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — picking the option that "looks most familiar".</strong> Distractors are written to look familiar: <code>img-responsive</code> (the old Bootstrap 3 name), <code>max-width</code> (the desktop-first direction), <code>onclick</code> (a property, not an event name). When you catch yourself choosing too fast, pause for 3 seconds and ask "am I choosing because it is right, or because it is familiar?".</p></div>
<div class="callout ok">About leaving blanks: the course's FE page in the Final Exam section advises "never leave it blank; an educated guess beats an empty answer". The exact marking rules (whether wrong answers cost marks) — read the instructions on the exam screen or ask your lecturer before the day.</div>

<h3>4. The "confusable pairs" table — where most marks are lost</h3>
<p>One picture to hold: a <strong>gift box</strong>. The gift is the content; the foam between the gift and the box wall is padding; the box wall is the border; the gap between this box and the next on the shelf is margin. Most CSS confusions are "inside or outside".</p>
<table>
<thead><tr><th>Confusable pair</th><th>The difference</th><th>How to remember</th></tr></thead>
<tbody>
<tr><td><code>margin</code> / <code>padding</code></td><td>margin is OUTSIDE the border (space to neighbours); padding is INSIDE (cushion around content)</td><td>the foam inside the gift box = padding</td></tr>
<tr><td><code>display: none</code> / <code>visibility: hidden</code></td><td>none removes the space too; hidden hides but keeps the space</td><td>"none" = the person left, "hidden" = an invisible person still standing there</td></tr>
<tr><td><code>.</code> / <code>#</code> in a selector</td><td>. is a class (reusable), # is an id (unique in the page)</td><td>an id is like an ID-card number: no duplicates</td></tr>
<tr><td><code>.a .b</code> / <code>.a > .b</code></td><td>a space = any depth of descendants; the > sign = direct child</td><td>space: the whole family; ">" : the own child</td></tr>
<tr><td><code>em</code> / <code>rem</code></td><td>em follows a font size (the parent's for font-size, the element's own for other properties); rem follows the font size of <code>html</code></td><td>rem = "r" for root</td></tr>
<tr><td><code>vmin</code> / <code>vmax</code></td><td>vmin = 1% of the smaller viewport side, vmax = 1% of the larger (window 1200×700: 10vmin = 70px, 10vmax = 120px)</td><td>vmin = the smaller side</td></tr>
<tr><td><code>%</code> (depends on the property)</td><td>For <code>width</code>, <code>padding</code>, <code>margin</code>: relative to the parent's WIDTH (even padding-top/bottom). For <code>height</code>: the parent's HEIGHT (only when the parent has a definite height). For <code>font-size</code>: the parent's FONT SIZE. Example: parent 400px wide ⇒ child <code>width: 50%</code> = 200px and <code>padding-top: 10%</code> = 40px; parent font size 20px ⇒ child <code>font-size: 150%</code> = 30px</td><td>ask "% of what?" before computing</td></tr>
<tr><td><code>min-width</code> / <code>max-width</code> (media query)</td><td>min-width: from width X and up (mobile-first); max-width: from X and down</td><td>mobile-first = add rules as the screen grows = min</td></tr>
<tr><td><code>justify-content</code> / <code>align-items</code></td><td>justify follows the main axis; align-items the cross axis</td><td>default row: justify = horizontal</td></tr>
<tr><td><code>relative</code> / <code>absolute</code> / <code>fixed</code></td><td>relative shifts from its old place; absolute attaches to a positioned ancestor; fixed attaches to the viewport</td><td>absolute needs a relative parent</td></tr>
<tr><td><code>th</code> / <code>thead</code> / <code>td</code></td><td>th: header cell; thead: group of header rows; td: data cell</td><td>th = Header cell</td></tr>
<tr><td><code>==</code> / <code>===</code></td><td>== converts types then compares; === compares types too</td><td>use ===; if you see ==, be suspicious</td></tr>
<tr><td><code>let</code> / <code>var</code> / <code>const</code></td><td>let, const: block scope; var: function scope; const cannot be reassigned</td><td>"var" is the old stuff</td></tr>
<tr><td><code>show</code> / <code>show()</code> (inside addEventListener)</td><td>show: hand over the function to run later; show(): run now and hand over the result</td><td>parentheses = "ring the bell right now"</td></tr>
<tr><td><code>querySelector</code> / <code>getElementById</code></td><td>querySelector takes a CSS selector (with . or #); getElementById takes a bare id</td><td>query = asking in CSS language</td></tr>
<tr><td><code>for</code> of a label / <code>name</code> of an input</td><td>for matches the input's id; name is the key sent to the server</td><td>a label links by "id", a form sends by "name"</td></tr>
</tbody></table>
<p>Stick this table on your wall or copy it by hand onto one sheet of A4. Do not just read it; <strong>explain each row aloud</strong> to an imaginary person who knows nothing (the "teach it back" technique).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — thinking source order decides the winner.</strong> Many remember "the later CSS wins" and miscompute a whole specificity question. Correct: compare priority first (id &gt; class &gt; tag); order is only a fuse when the priorities are <em>equal</em>. See Q7 and run the sample page below to see it with your own eyes.</p></div>

<h3>Step-by-step run: see every trap in the browser</h3>
<p>Reading a trap is forgotten; seeing it once is remembered. Below are six small sample pages, each showing a group of traps. Setup (Mac or Windows):</p>
<ol>
<li>Create a folder <code>on-te</code> and open it in VS Code (File → Open Folder).</li>
<li>Create each file from the code below (or copy from the sample folder <code>chay/wed201c-d6-1-on-te/</code>); save with Ctrl+S (Windows) / Cmd+S (Mac).</li>
<li>Open the file in a browser (right-click → Open with Live Server if installed, or drag the file into a browser window).</li>
<li>Open DevTools: F12, or Ctrl+Shift+I (Windows) / Cmd+Option+I (Mac). The tabs you will use: Elements (the HTML tree + CSS), Console (logs), the device toolbar (Ctrl+Shift+M / Cmd+Shift+M).</li>
</ol>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Units and the box</div><div class="lz-nsub">Page 01: content-box versus border-box, vmin, em.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Selectors and specificity</div><div class="lz-nsub">Page 02: who wins, and which selector picks which paragraph.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Float and position</div><div class="lz-nsub">Page 03: the border that collapses, what absolute attaches to.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Event bubbling</div><div class="lz-nsub">Page 04: the order of handlers, the show() trap.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Viewport, media queries, Bootstrap</div><div class="lz-nsub">Pages 05 and 06: resize the window, count the columns.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Two checking programs</div><div class="lz-nsub">Run with Node: the JS answers (02) and the CSS arithmetic (03).</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Check your own page</div><div class="lz-nsub">Program 06 catches mark-losing mistakes before you submit the PE.</div></div></div>
</div>

<h4>Step 1 — Page 01: units and the box (file <code>01-bay-don-vi-hop.html</code>)</h4>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Bẫy 1: đơn vị và hộp&lt;/title&gt;
  &lt;style&gt;
    .box { width: 200px; padding: 20px; border: 5px solid black; margin: 10px; background: #fde68a; }
    .border-box { box-sizing: border-box; }
    .vmin { width: 10vmin; height: 10vmin; background: #93c5fd; }
    .wrap { font-size: 20px; }
    .wrap p { font-size: 1.5em; margin-left: 2em; background: #bbf7d0; }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;div class="box" id="a"&gt;content-box&lt;/div&gt;
  &lt;div class="box border-box" id="b"&gt;border-box&lt;/div&gt;
  &lt;div class="vmin" id="c"&gt;&lt;/div&gt;
  &lt;div class="wrap"&gt;&lt;p id="d"&gt;em&lt;/p&gt;&lt;/div&gt;
  &lt;pre id="kq"&gt;&lt;/pre&gt;
  &lt;script&gt;
    // Read the REAL sizes the browser computed and print them into the &lt;pre&gt;.
    const px = (id) =&gt; document.getElementById(id).offsetWidth + 'px';
    const d = getComputedStyle(document.getElementById('d'));
    const small = Math.min(innerWidth, innerHeight);
    document.getElementById('kq').textContent =
      'a (content-box) = ' + px('a') + '&#92;n' +
      'b (border-box)  = ' + px('b') + '&#92;n' +
      'c (10vmin)      = ' + px('c') + '  (mong doi ' + small / 10 + 'px)&#92;n' +
      'd font-size     = ' + d.fontSize + ', margin-left = ' + d.marginLeft;
  &lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<div class="callout ok"><strong>What does this JavaScript do?</strong> It only <em>measures</em>; it draws nothing. <code>offsetWidth</code> is the width of the box as the browser drew it, padding and border included (that is why the <code>content-box</code> box gives 250, not 200). <code>getComputedStyle(…)</code> returns the FINAL value the browser worked out after applying every CSS rule (for example <code>1.5em</code> already converted to <code>30px</code>). <code>innerWidth</code> and <code>innerHeight</code> are the width and height of the viewport, so <code>Math.min(innerWidth, innerHeight) / 10</code> is exactly 10vmin. You only need to <strong>read the result</strong>; you do not have to memorise these functions.</div>
<p>Open the page. You will see two yellow boxes (same CSS, only <code>box-sizing</code> differs), a blue square and an indented green-background paragraph. At the bottom are four lines of numbers read from the browser by JavaScript. The first two: the <code>content-box</code> box is <strong>250px</strong> wide, the <code>border-box</code> box is <strong>200px</strong> wide. Line <code>c</code> matches "expected" (10% of the window's smaller side; it may differ by under 1px because of rounding). Line <code>d</code>: <code>font-size = 30px, margin-left = 60px</code>.</p>
<p>Now open DevTools → Elements tab → click <code>div#a</code> → look at the "Computed" pane: a nested box diagram shows 200 (content), 20 (padding), 5 (border), 10 (margin). Resize the window and reload: the number on line <code>c</code> changes while the two yellow boxes do not — that is the difference between vmin and px. These are Q8, Q9 and Q10 of the bank.</p>

<h4>Step 2 — Page 02: selectors and specificity (file <code>02-bay-selector.html</code>)</h4>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Bẫy 2: selector và specificity&lt;/title&gt;
  &lt;style&gt;
    #home { color: orange; }
    a { color: blue; }
    nav a { color: red; }
    .link { color: green; }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;nav&gt;&lt;a id="home" class="link" href="#"&gt;Home&lt;/a&gt;&lt;/nav&gt;
  &lt;div class="card"&gt;&lt;p&gt;One&lt;/p&gt;&lt;section&gt;&lt;p&gt;Two&lt;/p&gt;&lt;/section&gt;&lt;/div&gt;
  &lt;p&gt;Three&lt;/p&gt;
  &lt;pre id="kq"&gt;&lt;/pre&gt;
  &lt;script&gt;
    // Ask the browser: the real colour of the link, and which paragraphs each selector picks.
    const out = ['mau that cua Home = ' + getComputedStyle(document.getElementById('home')).color];
    for (const s of ['.card p', '.card &gt; p', '.card + p', '.card ~ p']) {
      const got = [...document.querySelectorAll(s)].map((e) =&gt; e.textContent).join(', ');
      out.push(s.padEnd(10) + ' -&gt; ' + got);
    }
    document.getElementById('kq').textContent = out.join('&#92;n');
  &lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<div class="callout ok"><strong>What does this JavaScript do?</strong> <code>getComputedStyle(…).color</code> asks the browser for the link's final colour. <code>document.querySelectorAll(s)</code> returns a NodeList (a list of elements you can loop over like an array) of every element matching selector <code>s</code>; <code>[...list]</code> (three dots) copies it into a real array so <code>.map</code> can pull out the text. <code>.padEnd(10)</code> only pads with spaces to 10 characters so the lines align. Just read the printed result.</div>
<p>The word "Home" is <strong>orange</strong>, not red, blue or green, even though a later rule exists (<code>.link</code> is the last line) — <code>#home</code> wins by specificity. Below it you see <code>mau that cua Home = rgb(255, 165, 0)</code> (orange), then four selector lines: <code>.card p</code> picks "One, Two"; <code>.card &gt; p</code> picks "One"; <code>.card + p</code> and <code>.card ~ p</code> both pick "Three". DevTools → Elements → select <code>a#home</code> → Styles pane: the three losing rules are <s>struck through</s> (a struck line means overridden) and the <code>#home</code> rule wins. The specificity calculator in Step 6 below computes exactly this order.</p>

<h4>Step 3 — Page 03: float and position (file <code>03-bay-float-position.html</code>)</h4>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Bẫy 3: float và position&lt;/title&gt;
  &lt;style&gt;
    .row { border: 3px solid crimson; margin-bottom: 20px; }
    .row &gt; div { float: left; width: 80px; height: 40px; background: #fca5a5; }
    .fix { display: flow-root; }
    .stage { border: 3px dashed gray; height: 100px; margin: 10px; }
    .rel { position: relative; }
    .tag { position: absolute; top: 10px; left: 10px; background: gold; }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;div class="row"&gt;&lt;div&gt;1&lt;/div&gt;&lt;div&gt;2&lt;/div&gt;&lt;/div&gt;
  &lt;p&gt;Đoạn sau hàng 1 (hàng chưa sửa)&lt;/p&gt;
  &lt;div class="row fix"&gt;&lt;div&gt;1&lt;/div&gt;&lt;div&gt;2&lt;/div&gt;&lt;/div&gt;
  &lt;p&gt;Đoạn sau hàng 2 (đã có display: flow-root)&lt;/p&gt;
  &lt;div class="stage"&gt;&lt;span class="tag"&gt;tag, cha là static&lt;/span&gt;&lt;/div&gt;
  &lt;div class="stage rel"&gt;&lt;span class="tag"&gt;tag, cha là relative&lt;/span&gt;&lt;/div&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p>The first red row shrinks to a thin line (the two pink boxes stick out), and the paragraph below climbs up beside them. The second row (with <code>display: flow-root</code>) wraps both pink boxes and the paragraph sits where it should. The two yellow "tag" labels: the one in the frame whose parent is <code>static</code> jumps to the <strong>top-left corner of the whole page (when not scrolled)</strong>, 10px away — the initial containing block sits at the page origin, so if you have scrolled down it moves with the page instead of staying at the screen corner — while the one in the <code>relative</code> frame stays inside its frame. DevTools → Elements: hover over the <code>.row</code> HTML line and its content area is 0 tall, leaving only the two 3px borders (the whole box is 6px tall) beside the two 40px-tall child boxes. These are Q12 and Q13.</p>

<h4>Step 4 — Page 04: event bubbling (two files <code>04-bay-js-su-kien.html</code> and <code>04-bay-js-su-kien.js</code>)</h4>
<p>The HTML page has just one button inside a grey parent box and one <code>&lt;pre id="log"&gt;</code>:</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Bẫy 4: sự kiện nổi bọt&lt;/title&gt;
  &lt;style&gt;
    #outer { padding: 20px; background: #e5e7eb; }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;div id="outer"&gt;
    &lt;button id="btn"&gt;Bấm vào đây&lt;/button&gt;
  &lt;/div&gt;
  &lt;pre id="log"&gt;&lt;/pre&gt;
  &lt;script src="04-bay-js-su-kien.js"&gt;&lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p>All the logic is in the JavaScript file in the same folder:</p>
<pre><code class="language-javascript">const log = (t) =&gt; { document.getElementById('log').textContent += t + '&#92;n'; };
const outer = document.getElementById('outer');
const btn = document.getElementById('btn');

function show() { log('show() chay'); }

outer.addEventListener('click', () =&gt; log('outer (cha) nhan click'));
btn.addEventListener('click', () =&gt; log('btn nhan click'));
btn.addEventListener('click', show);
// Try removing // below: show() WITH parentheses runs at page load; clicking later runs nothing.
// btn.addEventListener('click', show());

log('dang ky xong');
log('0 == "" -&gt;  ' + (0 == '') + ' | 0 === "" -&gt; ' + (0 === ''));</code></pre>
<p>Open the page: the first line in the log box is <code>dang ky xong</code>, the next shows <code>0 == ""</code> is <code>true</code> while <code>0 === ""</code> is <code>false</code>. Click the button: the log gains three lines in the order <strong>btn receives → show() runs → outer (parent) receives</strong>. Click the grey area outside the button: only the "outer" line appears. Finally remove the <code>//</code> on the trap line and reload: <code>show() chay</code> appears as soon as the page loads, and clicking the button no longer runs <code>show</code> — exactly Q24. If you want to see this order without a browser, here is a pure simulation in Node (<code>node 05-bubbling.mjs</code>); it only models the flow, it is not a real DOM:</p>
<div class="out">Bam vao #btn:
1. document (capture)
2. btn nhan click
3. show() chay
4. outer nhan click
Bam vao khoang trong cua #outer (khong trung nut):
1. document (capture)
2. outer nhan click</div>
<p>Why does the simulation print 4 lines while the real page prints 3? <strong>The real page does not print the "document (capture)" line</strong>: page 04 registers no handler in the capture phase. That line exists only in the simulation, attached on purpose to illustrate the order <strong>capture → target → bubble</strong>: a handler registered for the capture phase runs first, then the clicked element, and only then does the event bubble back out through the parents.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Phase 1 ↓</span><span class="lz-t">Capture</span><span class="lz-d">The event travels from document down toward the clicked element. Only handlers registered with capture run here (in the simulation, not in the real page).</span></div>
<div class="lz-step"><span class="lz-k">Phase 2</span><span class="lz-t">Target</span><span class="lz-d">It reaches the clicked element itself (#btn): its handlers run in registration order: "btn receives" then "show()".</span></div>
<div class="lz-step"><span class="lz-k">Phase 3 ↑</span><span class="lz-t">Bubble</span><span class="lz-d">The event floats back up through the parents (#outer, body, document); ordinary handlers run here, so "outer receives" prints last.</span></div>
</div>

<h4>Step 5 — Pages 05 and 06: viewport, media queries, Bootstrap</h4>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Bẫy 5: viewport và media query&lt;/title&gt;
  &lt;style&gt;
    .banner { background: #fecaca; padding: 16px; }
    @media (min-width: 768px) { .banner { background: #bbf7d0; } }
    @media (min-width: 992px) { .banner { background: #bfdbfe; } }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;div class="banner"&gt;Kéo hẹp/rộng cửa sổ: đỏ nhạt → xanh lá → xanh dương&lt;/div&gt;
  &lt;p id="w"&gt;&lt;/p&gt;
  &lt;script&gt;
    // matchMedia asks the browser the same question that @media asks.
    function show() {
      const m768 = matchMedia('(min-width: 768px)').matches;
      const m992 = matchMedia('(min-width: 992px)').matches;
      document.getElementById('w').textContent =
        innerWidth + 'px | min-width:768 = ' + m768 + ' | min-width:992 = ' + m992;
    }
    addEventListener('resize', show);
    show();
  &lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<div class="callout ok"><strong>What does this JavaScript do?</strong> <code>matchMedia('(min-width: 768px)')</code> asks the browser exactly the question that <code>@media (min-width: 768px)</code> asks in CSS; <code>.matches</code> returns <code>true</code> or <code>false</code>. <code>innerWidth</code> is the current viewport width. <code>addEventListener('resize', show)</code> calls <code>show</code> again each time you drag the window, so the text line updates. Just read the result; do not memorise it.</div>
<p>Open <code>05-bay-responsive.html</code> and drag the window narrower/wider: the background changes from light red (below 768px) to green (768–991px) to blue (from 992px), and the text line below changes its <code>true/false</code> values. Turn on the device toolbar (Ctrl+Shift+M / Cmd+Shift+M), pick a phone; delete the <code>meta viewport</code> line and reload: the page shrinks as if it were a wide screen — that is why Q25 exists. Then create <code>06-bay-bootstrap-luoi.html</code>:</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Bẫy 6: lưới Bootstrap 5&lt;/title&gt;
  &lt;link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet"&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;div class="container py-3"&gt;
    &lt;div class="row g-2"&gt;
      &lt;div class="col-12 col-md-6 col-lg-4"&gt;&lt;div class="p-3 border bg-light"&gt;Cột 1&lt;/div&gt;&lt;/div&gt;
      &lt;div class="col-12 col-md-6 col-lg-4"&gt;&lt;div class="p-3 border bg-light"&gt;Cột 2&lt;/div&gt;&lt;/div&gt;
      &lt;div class="col-12 col-md-6 col-lg-4"&gt;&lt;div class="p-3 border bg-light"&gt;Cột 3&lt;/div&gt;&lt;/div&gt;
      &lt;div class="col-12 col-md-6 col-lg-4"&gt;&lt;div class="p-3 border bg-light"&gt;Cột 4&lt;/div&gt;&lt;/div&gt;
      &lt;div class="col-12 col-md-6 col-lg-4"&gt;&lt;div class="p-3 border bg-light"&gt;Cột 5&lt;/div&gt;&lt;/div&gt;
      &lt;div class="col-12 col-md-6 col-lg-4"&gt;&lt;div class="p-3 border bg-light"&gt;Cột 6&lt;/div&gt;&lt;/div&gt;
    &lt;/div&gt;
  &lt;/div&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p>Open it (needs Internet to load Bootstrap 5.3.3 from the CDN — a content delivery network, which lets you load a library over the Internet with nothing to install): at 375px you see 1 column, at 800px 2, at 1300px 3. These numbers match the computation in Step 6.</p>

<h4>Step 6 — Run two checking programs: the JS questions and the calculations</h4>
<p>For the JavaScript questions in the bank I do not "guess" the answer — I let Node run the real snippets and compare with the correct option (<code>node 02-chay-cau-js.mjs</code>):</p>
<div class="out">cau 19 (dap an D): 53 2
cau 20 (dap an A): true false true false
cau 21 (dap an B): undefined 2
cau 22 (dap an C): [20,30] 2
khop dap an: 4/4</div>
<p>For CSS (which Node cannot run, no browser) I compute the exam arithmetic by machine — specificity, box width, em, vmin, <code>fr</code> columns, Bootstrap columns — and compare with the answers (<code>node 03-tinh-css.mjs</code>). These are the first three groups of the output (Q7, Q8, Q9):</p>
<div class="out">--- cau 7: specificity (id, class, the) ---
#home    -&gt; (1,0,0)  color: orange
a        -&gt; (0,0,1)  color: blue
nav a    -&gt; (0,0,2)  color: red
.link    -&gt; (0,1,0)  color: green
thang: #home =&gt; orange  | dap an ngan hang: orange (cam)
--- cau 8: rong hop (content-box) ---
rong nhin thay = 200 + 2*20 + 2*5 = 250px
neu cong ca margin = 270px (margin nam NGOAI hop)
dap an ngan hang: 250px
--- cau 9: em ---
font-size cua p = 1.5em * 20 (co cua cha) = 30px
margin-left = 2em * 30 (co cua chinh p) = 60px
bay: 2 * 20 = 40px (theo cha); 2rem = 32px
dap an ngan hang: 60px</div>
<p>The rest of the file prints Q10, Q18, Q27 and Q16; Q27 shows the exact boundaries 767 → 768 and 991 → 992:</p>
<div class="out">--- cau 10: vmin / vmax ---
10vw = 120px, 10vh = 70px
10vmin = 70px, 10vmax = 120px
dap an ngan hang: 70px
--- cau 18: grid 1fr 2fr 1fr trong 800px ---
1fr = 200px -&gt; cot = 200px | 400px | 200px
dap an ngan hang: 400px
--- cau 27: Bootstrap 5 col-12 col-md-6 col-lg-4 ---
rong  375px -&gt; 1 cot/hang
rong  700px -&gt; 1 cot/hang
rong  767px -&gt; 1 cot/hang
rong  768px -&gt; 2 cot/hang
rong  800px -&gt; 2 cot/hang
rong  991px -&gt; 2 cot/hang
rong  992px -&gt; 3 cot/hang
rong 1300px -&gt; 3 cot/hang
dap an ngan hang: 2
--- cau 16: nth-child(even) tren 6 muc ---
even   : 2,4,6
2n+1   : 1,3,5
3n     : 3,6</div>

<h4>Step 7 — Quick-check your own page before submitting the PE</h4>
<p>The program <code>06-kiem-trang.mjs</code> reads HTML and reports mistakes that cost marks: missing <code>lang</code>, missing <code>viewport</code>, an <code>img</code> without <code>alt</code>, duplicate ids, a <code>label for</code> that matches nothing, several <code>h1</code> tags. It does <strong>not replace</strong> the W3C Validator, but it runs in a second. Here it is on the six sample pages and then on one deliberately bad page:</p>
<div class="out">01-bay-don-vi-hop.html: OK
02-bay-selector.html: OK
03-bay-float-position.html: OK
04-bay-js-su-kien.html: OK
05-bay-responsive.html: OK
06-bay-bootstrap-luoi.html: OK
trang-co-loi (tu thu):
  - thieu &lt;!DOCTYPE html&gt;
  - thieu lang tren &lt;html&gt;
  - thieu meta charset
  - thieu meta viewport
  - thieu &lt;title&gt;
  - img thieu alt: &lt;img src="a.png"&gt;
  - id trung: x
  - label for="mail" khong co input id tuong ung
  - co 2 the h1 (nen 1)</div>
<p>For your own work: <code>node 06-kiem-trang.mjs path/index.html</code> (Node is installed if you took the Node.js course; if not, skip this step and use the W3C Validator).</p>

<h3>5. 35 sample questions in TE style, with explanations</h3>
<p>The right way to use them: <strong>one group per round</strong>. Cover the answers (slide a sheet of paper up), set a timer for about 1 minute per question, write your answers on paper and only then read the explanations. For every wrong one, add a line to your "error log" (template at the end of this section). These questions are <strong>written by me in the style</strong> of the exam — they are not real exam questions — and the answers were checked by machine above (Q7, 8, 9, 10, 16, 18, 27 by calculation; Q19, 20, 21, 22 by running the real code in Node; Q29–35 by the program <code>07-cau-bo-sung.mjs</code>: Q32, 34 and 35 run real JavaScript in Node, while Q29, 30, 31 and 33 are <em>models computed from the exact HTML/CSS rules</em>, not a real browser).</p>

<h4>Group 1 — HTML (CLO1, MOOC 1): Q1–5</h4>
<p><strong>Question 1.</strong> A page has a main navigation bar (Home, About, Contact). Which HTML5 element is the most meaningful wrapper for those links?</p>
<ul><li><strong>A.</strong> <code>&lt;div class="nav"&gt;</code></li><li><strong>B.</strong> <code>&lt;nav&gt;</code></li><li><strong>C.</strong> <code>&lt;menu&gt;</code></li><li><strong>D.</strong> <code>&lt;section&gt;</code></li></ul>
<p><strong>Question 2.</strong> Which attribute of <code>&lt;img&gt;</code> provides the text alternative — read aloud by screen readers and shown when the image fails to load?</p>
<ul><li><strong>A.</strong> <code>title</code></li><li><strong>B.</strong> <code>longdesc</code></li><li><strong>C.</strong> <code>name</code></li><li><strong>D.</strong> <code>alt</code></li></ul>
<p><strong>Question 3.</strong> In a table, which element defines ONE header cell (for example the "Name" cell at the top of a column)?</p>
<ul><li><strong>A.</strong> <code>&lt;th&gt;</code></li><li><strong>B.</strong> <code>&lt;thead&gt;</code></li><li><strong>C.</strong> <code>&lt;td&gt;</code></li><li><strong>D.</strong> <code>&lt;caption&gt;</code></li></ul>
<p><strong>Question 4.</strong> Which pair makes clicking the label text put the cursor into the right input?</p>
<ul><li><strong>A.</strong> <code>&lt;label for="email"&gt;Email&lt;/label&gt;</code> and <code>&lt;input name="email"&gt;</code></li><li><strong>B.</strong> <code>&lt;label name="email"&gt;Email&lt;/label&gt;</code> and <code>&lt;input id="email"&gt;</code></li><li><strong>C.</strong> <code>&lt;label for="email"&gt;Email&lt;/label&gt;</code> and <code>&lt;input id="email"&gt;</code></li><li><strong>D.</strong> <code>&lt;label id="email"&gt;Email&lt;/label&gt;</code> and <code>&lt;input for="email"&gt;</code></li></ul>
<p><strong>Question 5.</strong> Which element is a void (empty) element: it has no content and no closing tag?</p>
<ul><li><strong>A.</strong> <code>&lt;a&gt;</code></li><li><strong>B.</strong> <code>&lt;img&gt;</code></li><li><strong>C.</strong> <code>&lt;span&gt;</code></li><li><strong>D.</strong> <code>&lt;label&gt;</code></li></ul>
<h4>Answers and explanations — cover this, answer first, then read</h4>
<p><strong>Question 1 → B.</strong> <code>&lt;nav&gt;</code> is the semantic element made for the main navigation block; screen readers let users jump straight to it. Option A is tempting because many people name a class "nav", but <code>div</code> is just a box with no meaning. <code>&lt;menu&gt;</code> is a toolbar-style list of commands, not page navigation; <code>&lt;section&gt;</code> is a thematic chunk of content, not specific to navigation. <em>Review: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-6-dom-ngu-nghia">lesson 1.6 (DOM + semantic HTML)</a>.</em></p>
<p><strong>Question 2 → D.</strong> <code>alt</code> is the text alternative. <code>title</code> is only a hover tooltip (unreliable for describing an image); <code>longdesc</code> is an old attribute dropped from HTML5; <code>name</code> is not for images. A purely decorative image should still carry an empty <code>alt=""</code> so screen readers skip it. <em>Review: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-7-anh-lien-ket-bang">lesson 1.7 (images, links, tables)</a>.</em></p>
<p><strong>Question 3 → A.</strong> <code>&lt;th&gt;</code> = table header cell, a single heading cell. <code>&lt;thead&gt;</code> is tempting because the name is similar, but it is a GROUP of header rows (it contains <code>tr</code>/<code>th</code>), not a cell. <code>&lt;td&gt;</code> is an ordinary data cell; <code>&lt;caption&gt;</code> is the title of the whole table. <em>Review: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-7-anh-lien-ket-bang">lesson 1.7 (images, links, tables)</a>.</em></p>
<p><strong>Question 4 → C.</strong> The <code>for</code> value on the <code>label</code> must EQUAL the input's <code>id</code> (not its <code>name</code>). Option A is the most tempting: <code>name</code> is the key sent to the server and is not used to link a label. B and D put attributes in the wrong place (<code>label</code> has no <code>name</code> link, <code>input</code> has no <code>for</code>). Another way: wrap the <code>input</code> inside the <code>label</code>. <em>Review: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">lesson 1.8 (accessibility)</a>.</em></p>
<p><strong>Question 5 → B.</strong> <code>&lt;img&gt;</code> is a void element, written <code>&lt;img src="a.png" alt="…"&gt;</code> with no <code>&lt;/img&gt;</code>. Other common void elements: <code>br</code>, <code>hr</code>, <code>input</code>, <code>meta</code>, <code>link</code>. <code>a</code>, <code>span</code> and <code>label</code> hold content, so they have closing tags. <em>Review: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-6-dom-ngu-nghia">lesson 1.6 (DOM + semantic HTML)</a>.</em></p>


<h4>Group 2 — CSS (CLO2, MOOC 2): Q6–18</h4>
<p><strong>Question 6.</strong> With the HTML below, which selector picks ONLY "One" (the <code>p</code> that is a DIRECT child of <code>.card</code>)?</p>
<pre><code class="language-html">&lt;div class="card"&gt;
  &lt;p&gt;One&lt;/p&gt;
  &lt;section&gt;&lt;p&gt;Two&lt;/p&gt;&lt;/section&gt;
&lt;/div&gt;
&lt;p&gt;Three&lt;/p&gt;</code></pre>
<ul><li><strong>A.</strong> <code>.card p</code></li><li><strong>B.</strong> <code>.card + p</code></li><li><strong>C.</strong> <code>.card &gt; p</code></li><li><strong>D.</strong> <code>.card ~ p</code></li></ul>
<p><strong>Question 7.</strong> What colour is the "Home" link in the code below?</p>
<pre><code class="language-html">&lt;style&gt;
  #home { color: orange; }
  a { color: blue; }
  nav a { color: red; }
  .link { color: green; }
&lt;/style&gt;
&lt;nav&gt;&lt;a id="home" class="link" href="#"&gt;Home&lt;/a&gt;&lt;/nav&gt;</code></pre>
<ul><li><strong>A.</strong> blue</li><li><strong>B.</strong> red</li><li><strong>C.</strong> green</li><li><strong>D.</strong> orange</li></ul>
<p><strong>Question 8.</strong> With the default <code>box-sizing</code>, how wide is the <code>.box</code> as drawn (from the OUTER left edge of the border to the OUTER right edge)?</p>
<pre><code class="language-css">.box {
  width: 200px;
  padding: 20px;
  border: 5px solid black;
  margin: 10px;
}</code></pre>
<ul><li><strong>A.</strong> 250px</li><li><strong>B.</strong> 200px</li><li><strong>C.</strong> 230px</li><li><strong>D.</strong> 270px</li></ul>
<p><strong>Question 9.</strong> A <code>p</code> sits inside <code>.wrap</code>. What is its <code>margin-left</code> in px?</p>
<pre><code class="language-css">html  { font-size: 16px; }
.wrap { font-size: 20px; }
.wrap p { font-size: 1.5em; margin-left: 2em; }</code></pre>
<ul><li><strong>A.</strong> 40px</li><li><strong>B.</strong> 60px</li><li><strong>C.</strong> 32px</li><li><strong>D.</strong> 30px</li></ul>
<p><strong>Question 10.</strong> The browser window is 1200px wide and 700px tall. What is <code>width: 10vmin</code>?</p>
<ul><li><strong>A.</strong> 120px</li><li><strong>B.</strong> 95px</li><li><strong>C.</strong> 70px</li><li><strong>D.</strong> 7px</li></ul>
<p><strong>Question 11.</strong> Which property creates space INSIDE the border, between the content and the border of an element?</p>
<ul><li><strong>A.</strong> <code>margin</code></li><li><strong>B.</strong> <code>border-spacing</code></li><li><strong>C.</strong> <code>gap</code></li><li><strong>D.</strong> <code>padding</code></li></ul>
<p><strong>Question 12.</strong> A <code>&lt;div class="row"&gt;</code> contains two children that are both <code>float: left</code>. The content area of <code>.row</code> collapses to zero height (only the two border lines remain) and the paragraph after it climbs up beside the children. Which fix KEEPS the floats but makes <code>.row</code> wrap them?</p>
<ul><li><strong>A.</strong> Give <code>.row</code> <code>overflow: hidden</code> (or <code>display: flow-root</code>)</li><li><strong>B.</strong> Give <code>.row</code> <code>clear: both</code></li><li><strong>C.</strong> Give the children <code>float: none</code></li><li><strong>D.</strong> Give <code>.row</code> <code>position: static</code></li></ul>
<p><strong>Question 13.</strong> An element has <code>position: absolute; top: 10px; left: 10px</code>. Those offsets are measured from where?</p>
<ul><li><strong>A.</strong> Always from its direct parent</li><li><strong>B.</strong> From the nearest ancestor whose <code>position</code> is not <code>static</code> (if none, from the page's initial containing block)</li><li><strong>C.</strong> Always from the corner of the browser window (viewport)</li><li><strong>D.</strong> From where the element would normally sit in the flow</li></ul>
<p><strong>Question 14.</strong> Which declaration hides an element but KEEPS the space it occupied?</p>
<ul><li><strong>A.</strong> <code>display: none</code></li><li><strong>B.</strong> <code>overflow: hidden</code></li><li><strong>C.</strong> <code>visibility: hidden</code></li><li><strong>D.</strong> <code>position: hidden</code></li></ul>
<p><strong>Question 15.</strong> Which rule centres the text inside every <code>p</code> element?</p>
<ul><li><strong>A.</strong> <code>p { align: center; }</code></li><li><strong>B.</strong> <code>p { text-center: true; }</code></li><li><strong>C.</strong> <code>p { vertical-align: center; }</code></li><li><strong>D.</strong> <code>p { text-align: center; }</code></li></ul>
<p><strong>Question 16.</strong> Which selector picks the 2nd, 4th and 6th items of the list?</p>
<pre><code class="language-html">&lt;ul&gt;
  &lt;li&gt;1&lt;/li&gt;&lt;li&gt;2&lt;/li&gt;&lt;li&gt;3&lt;/li&gt;
  &lt;li&gt;4&lt;/li&gt;&lt;li&gt;5&lt;/li&gt;&lt;li&gt;6&lt;/li&gt;
&lt;/ul&gt;</code></pre>
<ul><li><strong>A.</strong> <code>li:nth-child(even)</code></li><li><strong>B.</strong> <code>li:nth-child(2n+1)</code></li><li><strong>C.</strong> <code>li:nth-child(3n)</code></li><li><strong>D.</strong> <code>li:last-child</code></li></ul>
<p><strong>Question 17.</strong> <code>.bar { display: flex; }</code> holds three items and <code>flex-direction</code> is the default. Which declaration on <code>.bar</code> pushes all three items to the CENTRE horizontally?</p>
<ul><li><strong>A.</strong> <code>align-items: center</code></li><li><strong>B.</strong> <code>justify-content: center</code></li><li><strong>C.</strong> <code>text-align: center</code></li><li><strong>D.</strong> <code>align-content: center</code></li></ul>
<p><strong>Question 18.</strong> There is no <code>gap</code>. How wide is the MIDDLE column?</p>
<pre><code class="language-css">.grid {
  display: grid;
  grid-template-columns: 1fr 2fr 1fr;
  width: 800px;
}</code></pre>
<ul><li><strong>A.</strong> 200px</li><li><strong>B.</strong> 267px</li><li><strong>C.</strong> 400px</li><li><strong>D.</strong> 533px</li></ul>
<h4>Answers and explanations — cover this, answer first, then read</h4>
<p><strong>Question 6 → C.</strong> <code>.card &gt; p</code> is the child combinator: only a <code>p</code> immediately under <code>.card</code> ("One"). <code>.card p</code> (a space) is the descendant combinator, so it picks both "One" and "Two" — the most tempting option. <code>.card + p</code> picks the <code>p</code> right AFTER the <code>.card</code> element ("Three"); <code>.card ~ p</code> picks every later sibling <code>p</code> (also "Three"). <em>Review: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-6-selector-specificity">lesson 2.6 (selectors + specificity)</a>.</em></p>
<p><strong>Question 7 → D.</strong> Specificity is counted as (ids, classes, tags): <code>#home</code> = (1,0,0); <code>.link</code> = (0,1,0); <code>nav a</code> = (0,0,2); <code>a</code> = (0,0,1). The highest id count wins ⇒ orange, REGARDLESS of source order. Trap: thinking "the later rule wins" — order only breaks a tie when specificity is EQUAL. <em>Review: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-6-selector-specificity">lesson 2.6 (selectors + specificity)</a>.</em></p>
<p><strong>Question 8 → A.</strong> The default is <code>content-box</code>: <code>width</code> is only the content. Visible width = 200 + 20×2 (padding) + 5×2 (border) = 250px. 200px forgets padding and border; 230px forgets the border; 270px adds the margin (10×2) too — but margin lies OUTSIDE the box and is not part of its width. <em>Review: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-7-box-model">lesson 2.7 (box model)</a>.</em></p>
<p><strong>Question 9 → B.</strong> For <code>font-size</code>, <code>em</code> is relative to the PARENT's font size (20px) ⇒ the <code>p</code> font size is 1.5×20 = 30px. For every OTHER property (margin, padding, width…), <code>em</code> is relative to the element's OWN font size ⇒ 2em = 2×30 = 60px. 40px is the trap "em always follows the parent" (2×20); 32px would be 2rem (2×16). <em>Review: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-8-don-vi-mau-nen">lesson 2.8 (units + colours)</a>.</em></p>
<p><strong>Question 10 → C.</strong> <code>vmin</code> = 1% of the SMALLER side of the viewport (700px) ⇒ 10vmin = 70px. <code>vmax</code> = 1% of the LARGER side ⇒ 10vmax = 120px (that is option A). <code>vw</code> = 1% of the width, <code>vh</code> = 1% of the height. <em>Review: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-8-don-vi-mau-nen">lesson 2.8 (units + colours)</a>.</em></p>
<p><strong>Question 11 → D.</strong> <code>padding</code> = inner cushion between content and border (the element's background also paints the padding area). <code>margin</code> is the space OUTSIDE the border (the most commonly confused pair). <code>border-spacing</code> only sets the gap between table cells; <code>gap</code> is the space between children in Flex/Grid. <em>Review: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-7-box-model">lesson 2.7 (box model)</a>.</em></p>
<p><strong>Question 12 → A.</strong> <code>overflow: hidden</code> (or <code>display: flow-root</code>, or a "clearfix" with <code>::after { content: ""; display: table; clear: both; }</code>) makes <code>.row</code> establish its own formatting context, so it contains the floats inside. Option B is tempting, but <code>clear</code> on the PARENT only pushes the parent below earlier floats; it does not make the parent wrap its children. C removes the floats (layout lost); D does nothing because <code>static</code> is the default. <em>Review: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-7-box-model">lesson 2.7 (box model)</a>.</em></p>
<p><strong>Question 13 → B.</strong> <code>absolute</code> attaches to the NEAREST positioned ancestor (<code>relative</code>, <code>absolute</code>, <code>fixed</code>, <code>sticky</code>); if there is none it uses the page's initial containing block. "Always from the viewport" is the behaviour of <code>fixed</code>; "from where it normally sits" is <code>relative</code>. Practical tip: to make an <code>absolute</code> child attach to its parent, give the parent <code>position: relative</code>. <em>Review: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-9-vi-tri-hieu-ung">lesson 2.9 (position + pseudo-classes)</a>.</em></p>
<p><strong>Question 14 → C.</strong> <code>visibility: hidden</code> makes the element invisible but it still takes up space. <code>display: none</code> removes the element from the layout entirely (the space disappears) — the option most often picked by mistake. <code>overflow: hidden</code> only clips content that spills outside the box; <code>position: hidden</code> does not exist. <em>Review: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-7-box-model">lesson 2.7 (box model)</a>.</em></p>
<p><strong>Question 15 → D.</strong> Horizontal text alignment uses <code>text-align</code>. <code>align</code> and <code>text-center</code> do not exist; <code>vertical-align</code> is for the vertical direction and <code>center</code> is not a valid value for it (the right one is <code>middle</code>). Note: <code>text-align</code> aligns the line content inside the box; it does not move the whole box to the middle. <em>Review: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-typography">lesson 2.4 (text + units video)</a>.</em></p>
<p><strong>Question 16 → A.</strong> <code>even</code> = the even positions 2, 4, 6 (same as <code>2n</code>). <code>2n+1</code> = odd positions 1, 3, 5 (tempting because it also has "2n"); <code>3n</code> = 3, 6; <code>last-child</code> only matches the last item (6). <em>Review: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-9-vi-tri-hieu-ung">lesson 2.9 (position + pseudo-classes)</a>.</em></p>
<p><strong>Question 17 → B.</strong> The default main axis of Flex is horizontal (<code>row</code>), and <code>justify-content</code> aligns items along the MAIN AXIS ⇒ <code>center</code> puts the group in the middle. <code>align-items</code> works on the cross axis (vertical here) — the most tempting option; <code>text-align</code> only aligns text inside each item; <code>align-content</code> only matters when there are several lines (<code>flex-wrap</code>). <em>Review: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-10-flexbox">lesson 2.10 (Flexbox)</a>.</em></p>
<p><strong>Question 18 → C.</strong> Total parts = 1+2+1 = 4; each <code>fr</code> = 800/4 = 200px; the middle 2fr = 400px. 200px is a single <code>fr</code> (a side column); 267px = 800/3 (wrongly assuming three equal columns); 533px = 2/3 of 800 (forgetting the third column). <em>Review: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-11-grid">lesson 2.11 (Grid)</a>.</em></p>


<h4>Group 3 — JavaScript (CLO3, MOOC 3): Q19–24</h4>
<p><strong>Question 19.</strong> What does the line below print?</p>
<pre><code class="language-javascript">console.log("5" + 3, "5" - 3);</code></pre>
<ul><li><strong>A.</strong> 8 2</li><li><strong>B.</strong> 53 53</li><li><strong>C.</strong> 8 53</li><li><strong>D.</strong> 53 2</li></ul>
<p><strong>Question 20.</strong> What does the line below print? (<code>==</code> is loose equality, <code>===</code> is strict)</p>
<pre><code class="language-javascript">console.log(0 == "", 0 === "", null == undefined, null === undefined);</code></pre>
<ul><li><strong>A.</strong> true false true false</li><li><strong>B.</strong> true true true false</li><li><strong>C.</strong> false false true false</li><li><strong>D.</strong> true false false false</li></ul>
<p><strong>Question 21.</strong> What does the code below print?</p>
<pre><code class="language-javascript">{
  let a = 1;
  var b = 2;
}
console.log(typeof a, b);</code></pre>
<ul><li><strong>A.</strong> 1 2</li><li><strong>B.</strong> undefined 2</li><li><strong>C.</strong> undefined undefined</li><li><strong>D.</strong> ReferenceError</li></ul>
<p><strong>Question 22.</strong> What do the array and its length print in the code below?</p>
<pre><code class="language-javascript">const a = [10, 20, 30];
a.push(40);
a.pop();
a.shift();
console.log(a, a.length);</code></pre>
<ul><li><strong>A.</strong> [10, 20, 30] 3</li><li><strong>B.</strong> [20, 30, 40] 3</li><li><strong>C.</strong> [20, 30] 2</li><li><strong>D.</strong> [30] 1</li></ul>
<p><strong>Question 23.</strong> Which statement returns the FIRST element that matches the CSS selector <code>.card</code>?</p>
<ul><li><strong>A.</strong> <code>document.getElementById(".card")</code></li><li><strong>B.</strong> <code>document.getElementsByClassName(".card")</code></li><li><strong>C.</strong> <code>document.querySelectorAll(".card")</code></li><li><strong>D.</strong> <code>document.querySelector(".card")</code></li></ul>
<p><strong>Question 24.</strong> Which line registers <code>show</code> correctly so that it runs when the user clicks the button <code>btn</code>?</p>
<ul><li><strong>A.</strong> <code>btn.addEventListener("click", show);</code></li><li><strong>B.</strong> <code>btn.addEventListener("onclick", show);</code></li><li><strong>C.</strong> <code>btn.addEventListener("click", show());</code></li><li><strong>D.</strong> <code>btn.onclick("click", show);</code></li></ul>
<h4>Answers and explanations — cover this, answer first, then read</h4>
<p><strong>Question 19 → D.</strong> The <code>+</code> operator with a string on one side CONCATENATES: "5" + 3 = "53". The <code>-</code> operator has no string meaning, so it converts "5" to a number: 5 − 3 = 2. The real Node output is shown below. <em>Review: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-5-js-nen-tang">lesson 3.5 (JS foundations)</a>.</em></p>
<p><strong>Question 20 → A.</strong> <code>0 == ""</code>: loose equality converts the empty string to 0 ⇒ true. <code>0 === ""</code>: different types ⇒ false. <code>null == undefined</code> is a special case ⇒ true; <code>null === undefined</code> has different types ⇒ false. Rule for exams and for work: use <code>===</code>. <em>Review: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-5-js-nen-tang">lesson 3.5 (JS foundations)</a>.</em></p>
<p><strong>Question 21 → B.</strong> <code>let</code> is BLOCK-scoped, so <code>a</code> does not exist outside <code>{ }</code>; <code>var</code> is only function-scoped, so <code>b</code> is still visible (= 2). <code>typeof</code> applied to an undeclared name does NOT throw; it returns "undefined" — so the answer is not ReferenceError (the most tempting option; only a bare <code>console.log(a)</code> would throw). <em>Review: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-5-js-nen-tang">lesson 3.5 (JS foundations)</a>.</em></p>
<p><strong>Question 22 → C.</strong> Step by step: [10,20,30] → push(40): [10,20,30,40] → pop() removes the LAST item: [10,20,30] → shift() removes the FIRST item: [20,30]; length = 2. Remember the pairs: push/pop work at the end, shift/unshift at the start. (Node prints <code>[ 20, 30 ] 2</code>; a browser console formats it a little differently but shows the same content.) <em>Review: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-6-ham-mang-vong-lap">lesson 3.6 (functions, arrays)</a>.</em></p>
<p><strong>Question 23 → D.</strong> <code>querySelector</code> takes a CSS selector (with the dot) and returns the first match. <code>getElementById</code> takes an id WITHOUT the # sign; <code>getElementsByClassName</code> takes a class name WITHOUT the dot and returns a collection; <code>querySelectorAll</code> returns ALL matches (a NodeList — a list of elements you can loop over like an array), not the first element. <em>Review: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-7-dom-api">lesson 3.7 (DOM API)</a>.</em></p>
<p><strong>Question 24 → A.</strong> The event name is <code>"click"</code> (no "on"), and we pass a REFERENCE to the function <code>show</code>. Option C is the most tempting: <code>show()</code> with parentheses CALLS the function at registration time and passes its result, so clicking later runs nothing. <code>onclick</code> is a property to assign (<code>btn.onclick = show</code>), not a function to call. <em>Review: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-8-su-kien">lesson 3.8 (events)</a>.</em></p>


<h4>Group 4 — Responsive and Bootstrap (CLO4, MOOC 4): Q25–28</h4>
<p><strong>Question 25.</strong> Which tag in <code>&lt;head&gt;</code> makes a phone browser use the device's real width, so media queries behave as intended?</p>
<ul><li><strong>A.</strong> <code>&lt;meta name="responsive" content="true"&gt;</code></li><li><strong>B.</strong> <code>&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;</code></li><li><strong>C.</strong> <code>&lt;meta charset="UTF-8"&gt;</code></li><li><strong>D.</strong> <code>&lt;meta http-equiv="viewport" content="mobile"&gt;</code></li></ul>
<p><strong>Question 26.</strong> Mobile-first: the base CSS is for phones; extra rules apply ONLY when the window is at least 768px wide. How do you write it?</p>
<ul><li><strong>A.</strong> <code>@media (max-width: 768px) { … }</code></li><li><strong>B.</strong> <code>@media (width: 768px) { … }</code></li><li><strong>C.</strong> <code>@media (min-width: 768px) { … }</code></li><li><strong>D.</strong> <code>@media (min-height: 768px) { … }</code></li></ul>
<p><strong>Question 27.</strong> Bootstrap 5, window width 800px. How many columns like the one above appear per row?</p>
<pre><code class="language-html">&lt;div class="row"&gt;
  &lt;!-- 6 cột giống nhau / 6 identical columns --&gt;
  &lt;div class="col-12 col-md-6 col-lg-4"&gt;…&lt;/div&gt;
&lt;/div&gt;</code></pre>
<ul><li><strong>A.</strong> 1</li><li><strong>B.</strong> 3</li><li><strong>C.</strong> 4</li><li><strong>D.</strong> 2</li></ul>
<p><strong>Question 28.</strong> In Bootstrap 5, which class makes an image scale with its container (never overflow it)?</p>
<ul><li><strong>A.</strong> <code>img-fluid</code></li><li><strong>B.</strong> <code>img-responsive</code></li><li><strong>C.</strong> <code>image-fluid</code></li><li><strong>D.</strong> <code>responsive-img</code></li></ul>
<h4>Answers and explanations — cover this, answer first, then read</h4>
<p><strong>Question 25 → B.</strong> The standard tag is <code>meta name="viewport"</code> with <code>width=device-width, initial-scale=1</code>. Without it, a mobile browser pretends to have a wide screen (around 980px) and shrinks the whole page, so media queries see a "wide screen". <code>charset</code> only handles the character encoding; the other two tags are invented. <em>Review: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">lesson 4.2 (viewport + media queries)</a>.</em></p>
<p><strong>Question 26 → C.</strong> Mobile-first uses <code>min-width</code>: the wider the screen, the more rules are added. <code>max-width: 768px</code> is the desktop-first direction (applies to screens NARROWER than or equal to 768px) — the option most often mixed up; <code>width: 768px</code> matches exactly 768px only; <code>min-height</code> looks at height. <em>Review: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">lesson 4.2 (viewport + media queries)</a>.</em></p>
<p><strong>Question 27 → D.</strong> Bootstrap 5 breakpoints: <code>md</code> starts at 768px, <code>lg</code> at 992px. At 800px we are in the <code>md</code> range ⇒ <code>col-md-6</code> = 6/12 ⇒ 2 columns per row. 1 column is for small screens (<code>col-12</code>); 3 columns only at ≥ 992px (<code>col-lg-4</code> = 4/12). The number 4 is the trap "seeing the 4 in col-lg-4". <em>Review: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-4-bootstrap">lesson 4.4 (Bootstrap 5)</a>.</em></p>
<p><strong>Question 28 → A.</strong> <code>img-fluid</code> (it applies <code>max-width: 100%; height: auto</code>). <code>img-responsive</code> was the old Bootstrap 3 name — tempting if you learned from old tutorials; the other two names do not exist. Without Bootstrap, write <code>img { max-width: 100%; height: auto; }</code> yourself. <em>Review: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-4-bootstrap">lesson 4.4 (Bootstrap 5)</a>.</em></p>


<h4>Group 5 — Extra: forms, effects, z-index, loops, position, const, this (CLO2–CLO3): Q29–35</h4>
<p>This group fills topics from the map in section 2 that the first four groups do not cover: form validation (3.9), pseudo-classes/transitions/z-index/position (2.9), loops/functions (3.6), and two frequent JavaScript traps, <code>const</code> with arrays/objects and <code>this</code> versus <code>event.target</code>.</p>
<p><strong>Question 29.</strong> The user types <code>abc</code> (no @) into mail, <code>0123456789</code> into phone, then clicks the Send button. What happens?</p>
<pre><code class="language-html">&lt;form id="f"&gt;
  &lt;input type="email" name="mail" required&gt;
  &lt;input name="phone" pattern="[0-9]{10}"&gt;
  &lt;button&gt;Gửi&lt;/button&gt;
&lt;/form&gt;
&lt;script&gt;
  f.addEventListener("submit", () =&gt; console.log("da gui"));
&lt;/script&gt;</code></pre>
<ul><li><strong>A.</strong> The form is sent, "da gui" prints, and only then does the browser complain about mail</li><li><strong>B.</strong> The form is sent normally because no JS checks the email</li><li><strong>C.</strong> The browser blocks it and reports the mail field; the <code>submit</code> event does NOT run, so nothing prints</li><li><strong>D.</strong> The browser reports the phone field because <code>pattern</code> lacks <code>^</code> and <code>$</code></li></ul>
<p><strong>Question 30.</strong> The user moves the mouse onto the button, then off it. Which statement is TRUE?</p>
<pre><code class="language-css">.btn { background: gray; }
.btn:hover {
  background: blue;
  transition: background 0.4s;
}</code></pre>
<ul><li><strong>A.</strong> The colour changes smoothly (0.4s) both when entering and leaving</li><li><strong>B.</strong> The colour changes instantly both times, because <code>background</code> cannot use <code>transition</code></li><li><strong>C.</strong> The colour only starts changing 0.4s after entering (a delay)</li><li><strong>D.</strong> The colour changes smoothly on entering, but jumps back to grey instantly on leaving</li></ul>
<p><strong>Question 31.</strong> Neither element has a <code>position</code> set (default <code>static</code>) and they overlap. Which box is ON TOP?</p>
<pre><code class="language-html">&lt;div class="a"&gt;A&lt;/div&gt;
&lt;div class="b"&gt;B&lt;/div&gt;
&lt;!-- .a và .b chồng lên nhau (margin âm), b viết sau a / .a and .b overlap (negative margin), b comes after a --&gt;
.a { z-index: 10; }
.b { z-index: 1; }</code></pre>
<ul><li><strong>A.</strong> <code>.a</code>, because <code>z-index: 10</code> is larger than 1</li><li><strong>B.</strong> <code>.b</code>, because <code>z-index</code> is ignored so the later box is on top</li><li><strong>C.</strong> <code>.a</code>, because the earlier box is always on top</li><li><strong>D.</strong> Undefined: the browser reports an error because <code>z-index</code> is misused</li></ul>
<p><strong>Question 32.</strong> What does the last <code>console.log</code> print?</p>
<pre><code class="language-javascript">function total(arr) {
  let sum = 0;
  for (let i = 0; i &lt; arr.length; i++) {
    sum += arr[i];
  }
}
console.log(total([1, 2, 3]));</code></pre>
<ul><li><strong>A.</strong> undefined</li><li><strong>B.</strong> 6</li><li><strong>C.</strong> 3</li><li><strong>D.</strong> NaN</li></ul>
<p><strong>Question 33.</strong> A <code>.bar</code> sits 300px below the top of a long page. With <code>top: 0</code>, when the user has scrolled down 500px, which statement is TRUE?</p>
<ul><li><strong>A.</strong> <code>sticky</code> and <code>fixed</code> both stay at the top edge from page load</li><li><strong>B.</strong> <code>fixed</code> moves with the page then sticks; <code>sticky</code> is always at the top edge</li><li><strong>C.</strong> <code>sticky</code> moves with the page until it reaches the top edge, then sticks; <code>fixed</code> always clings to the top of the viewport and is removed from the flow</li><li><strong>D.</strong> Both move with the page and leave the screen</li></ul>
<p><strong>Question 34.</strong> Run the lines above one by one. Which statement is TRUE?</p>
<pre><code class="language-javascript">const list = [1, 2];
list.push(3);
console.log(list.length);
list = [9];</code></pre>
<ul><li><strong>A.</strong> The <code>push</code> line throws a <code>TypeError</code> because <code>list</code> is <code>const</code></li><li><strong>B.</strong> It prints 3, then the last line throws a <code>TypeError</code></li><li><strong>C.</strong> It prints 2, and the last line reassigns <code>list</code> to [9] successfully</li><li><strong>D.</strong> It prints 3, and the last line reassigns <code>list</code> to [9] successfully</li></ul>
<p><strong>Question 35.</strong> The user clicks the text "Two". What does the <code>console.log</code> print?</p>
<pre><code class="language-html">&lt;ul id="list"&gt;
  &lt;li id="item1"&gt;One&lt;/li&gt;
  &lt;li id="item2"&gt;Two&lt;/li&gt;
&lt;/ul&gt;
&lt;script&gt;
  list.addEventListener("click", function (e) {
    console.log(this.id, e.target.id);
  });
&lt;/script&gt;</code></pre>
<ul><li><strong>A.</strong> item2 list</li><li><strong>B.</strong> item2 item2</li><li><strong>C.</strong> list list</li><li><strong>D.</strong> list item2</li></ul>
<h4>Answers and explanations — cover this, answer first, then read</h4>
<p><strong>Question 29 → C.</strong> HTML's built-in validation runs BEFORE the <code>submit</code> event fires: <code>required</code> blocks an empty field, <code>type="email"</code> blocks a value that is not email-shaped, <code>pattern</code> blocks a value that does not match. If any field is invalid the browser shows a hint and stops, and <code>submit</code> does not run (option A is tempting because it assumes validation comes later). <code>pattern</code> already matches the WHOLE value, so no <code>^$</code> is needed; "0123456789" is exactly 10 digits so phone is valid (11 digits would fail). Only a form with <code>novalidate</code> skips these checks. The result follows the HTML-rule model in the output below. <em>Review: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-9-validate-form">lesson 3.9 (form validation)</a>.</em></p>
<p><strong>Question 30 → D.</strong> The browser uses the <code>transition</code> of the DESTINATION state. Entering: the destination is <code>.btn:hover</code>, which has <code>transition: background 0.4s</code> ⇒ smooth. Leaving: the destination is <code>.btn</code>, which has NO <code>transition</code> ⇒ instant. To animate both ways, put <code>transition</code> in <code>.btn</code> (option A is the most tempting). <code>background</code> can be animated; a delay is the <code>transition-delay</code> property, which is 0 here. <em>Review: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-9-vi-tri-hieu-ung">lesson 2.9 (position + pseudo-classes)</a>.</em></p>
<p><strong>Question 31 → B.</strong> <code>z-index</code> only works on POSITIONED elements (<code>position</code> other than <code>static</code>); on <code>static</code> elements it is ignored (exception: direct children of Flex/Grid), so the boxes stack in HTML order ⇒ <code>.b</code> is on top. Fix: add <code>position: relative</code> to <code>.a</code>, and only then does <code>.a</code> rise above. Option A is the trap "the bigger number wins". CSS gives no error when <code>z-index</code> has no effect. The result follows the CSS-rule model in the output below. <em>Review: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-9-vi-tri-hieu-ung">lesson 2.9 (position + pseudo-classes)</a>.</em></p>
<p><strong>Question 32 → A.</strong> The <code>for</code> loop adds correctly (sum = 6) but the function has NO <code>return</code>, so the call <code>total(...)</code> yields <code>undefined</code>. The variable <code>sum</code> lives only inside the function. 6 is what you get after adding <code>return sum;</code> (the most tempting option); 3 is <code>arr.length</code>; NaN cannot happen because <code>sum</code> starts at 0. Run for real in Node: see below. <em>Review: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-6-ham-mang-vong-lap">lesson 3.6 (functions, arrays)</a>.</em></p>
<p><strong>Question 33 → C.</strong> <code>fixed</code> attaches to the viewport: at y = 0 from the start, unchanged by scrolling, and no longer takes space in the flow. <code>sticky</code> sits in the normal flow (300px from the top), moves up as you scroll, and when it reaches <code>top: 0</code> (after 300px of scrolling) it sticks at 0 (within its parent's bounds). Option B swaps the two ideas. The exact numbers follow the CSS-rule model in the output below. <em>Review: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-9-vi-tri-hieu-ung">lesson 2.9 (position + pseudo-classes)</a>.</em></p>
<p><strong>Question 34 → B.</strong> <code>const</code> forbids REASSIGNING the name, not CHANGING the contents of the array/object it points to: <code>list.push(3)</code> works (<code>length</code> = 3). The line <code>list = [9]</code> reassigns, so it throws <code>TypeError: Assignment to constant variable.</code> Option A is the trap "const = immutable". To block content changes too, use <code>Object.freeze</code> (shallow). Run for real in Node: see below. <em>Review: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-5-js-nen-tang">lesson 3.5 (JS foundations)</a>.</em></p>
<p><strong>Question 35 → D.</strong> The handler is attached to <code>ul#list</code>. In a regular function, <code>this</code> (same as <code>e.currentTarget</code>) is the element HOLDING the handler ⇒ <code>list</code>. <code>e.target</code> is the element actually clicked ⇒ <code>item2</code>; the event bubbles from the <code>li</code> up to the <code>ul</code>. Option A swaps the two values. With an arrow function <code>(e) =&gt; …</code> <code>this</code> is NOT the element any more, so use <code>e.currentTarget</code>. Checked with a bubbling simulation (not a real DOM) and Node's real <code>EventTarget</code>: see below. <em>Review: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-8-su-kien">lesson 3.8 (events)</a>.</em></p>

<p>The answers of this group are checked by <code>07-cau-bo-sung.mjs</code> (run with Node). Read each section's label: "chay that" is JavaScript run for real; "mo hinh" is a hand-written model of the HTML/CSS rule, only to cross-check the explanation, not a replacement for a real browser.</p>
<div class="out">--- cau 29: form (mo hinh theo luat HTML, khong phai trinh duyet) ---
mail="abc" phone="0123456789" -&gt; chan, su kien submit KHONG chay (mail: type=email)
mail="" phone="0123456789" -&gt; chan, su kien submit KHONG chay (mail: required)
mail="a@b.vn" phone="01234567891" -&gt; chan, su kien submit KHONG chay (phone: pattern)
mail="a@b.vn" phone="0123456789" -&gt; hop le -&gt; su kien submit chay
--- cau 30: :hover va transition (mo hinh theo luat CSS) ---
re chuot vao  -&gt; trang thai dich .btn:hover, dung transition 0.4s =&gt; doi mau muot
bo chuot ra   -&gt; trang thai dich .btn, dung transition 0s =&gt; doi mau tuc thi
--- cau 31: z-index chi co tac dung tren phan tu da dinh vi (mo hinh theo luat CSS) ---
a {static, z-index 10}, b {static, z-index 1}, b viet sau: a &lt; b (ben phai = tren cung)
a {relative, z-index 10}, b {static, z-index 1}: b &lt; a (ben phai = tren cung)
--- cau 32: vong lap for va ham tra ve (chay that bang Node) ---
thieu return: total([1, 2, 3]) = undefined
co return:    total([1, 2, 3]) = 6
for (let i = 0; i &lt; 3; i++) -&gt; i lan luot la 0, 1, 2
--- cau 33: fixed so voi sticky (mo hinh theo luat CSS; thanh cach dau trang 300px, top: 0) ---
cuon   0px -&gt; sticky cach dinh khung nhin 300px | fixed cach 0px
cuon 200px -&gt; sticky cach dinh khung nhin 100px | fixed cach 0px
cuon 300px -&gt; sticky cach dinh khung nhin   0px | fixed cach 0px
cuon 500px -&gt; sticky cach dinh khung nhin   0px | fixed cach 0px
--- cau 34: const voi mang (chay that bang Node) ---
const list = [1, 2]; list.push(3); list.length = 3 -&gt; noi dung [1,2,3]
list = [9]  -&gt;  TypeError: Assignment to constant variable.
const obj = { n: 1 }; obj.n = 2; -&gt; obj.n = 2
--- cau 35: this va event.target ---
Node EventTarget that: function -&gt; this === e.currentTarget: true | arrow -&gt; this === el: false
mo phong noi bot: this.id = list, event.target.id = item2</div>
<h4>Error log — a one-line template</h4>
<table>
<thead><tr><th>Q</th><th>Group</th><th>I chose</th><th>Correct</th><th>Why I was wrong (one sentence)</th><th>Lesson to relearn</th></tr></thead>
<tbody>
<tr><td>9</td><td>CSS</td><td>A (40px)</td><td>B (60px)</td><td>I thought em always follows the parent's font size</td><td>2.8</td></tr>
</tbody></table>
<p>The "why wrong" column matters most. After three rounds you will see many wrong lines with <em>the same reason</em>; that is the thinking error to fix, not 35 different mistakes.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — memorising answers instead of reasons.</strong> This bank has only 35 questions; the real paper asks the same ideas in other ways (changed numbers, changed names). If you remember "Q8 is answer A" it is useless; if you remember "when width, padding and border are given, add padding and border on both sides" you can do any variant. After each question, change a number yourself (make the padding 30px) and recompute.</p></div>

<h3>6. A 7-day review plan</h3>
<p>About 1.5–2.5 hours a day (14 hours in total; adjust to taste). Principle: <strong>one hands-on task per day</strong> (run a sample page or retype a snippet), not just reading. Below is the schedule part of the output of <code>04-ngan-sach-gio.mjs</code> (you can change the hours at the top of the file):</p>
<div class="out">Ngay 1: HTML: the, thuoc tinh, ngu nghia, bang, form - 1.5h
Ngay 2: CSS: selector, specificity, ke thua, !important - 2h
Ngay 3: CSS: box model, don vi, float/clear, position - 2h
Ngay 4: Flex, Grid, responsive, Bootstrap - 2h
Ngay 5: JS: cu phap, ep kieu, scope, mang - 2h
Ngay 6: JS: DOM, su kien, kiem tra form - 2h
Ngay 7: Thi thu 60 cau / 60 phut + chua sai - 2.5h
tong: 14 gio</div>
<table>
<thead><tr><th>Day</th><th>Review</th><th>Hands-on</th><th>End-of-day check</th></tr></thead>
<tbody>
<tr><td>1</td><td>Lessons 1.6–1.8 (tags, semantics, tables, forms, accessibility)</td><td>Rebuild a small page with nav, main, a table and a form with labels</td><td>Group 1 (Q1–5) + Q29 (forms); run <code>06-kiem-trang.mjs</code> on the page you built</td></tr>
<tr><td>2</td><td>Lesson 2.6 (selectors, specificity, inheritance)</td><td>Run page 02; add an <code>!important</code> rule yourself and observe</td><td>Q6, 7, 16</td></tr>
<tr><td>3</td><td>Lessons 2.7–2.9 (box model, units, float, position)</td><td>Run pages 01 and 03; change numbers and compute before reloading</td><td>Q8–15, 30, 31, 33</td></tr>
<tr><td>4</td><td>Lessons 2.10–2.11, 4.2–4.4 (Flex, Grid, responsive, Bootstrap)</td><td>Run pages 05 and 06; drag the window across 576/768/992</td><td>Q17, 18, 25–28</td></tr>
<tr><td>5</td><td>Lessons 3.5–3.6 (syntax, coercion, scope, arrays)</td><td>Type the snippets of Q19–22 into the Console, predicting first</td><td>Q19–22, 32, 34</td></tr>
<tr><td>6</td><td>Lessons 3.7–3.9 (DOM, events, forms)</td><td>Run page 04; add a third handler</td><td>Q23, 24, 35 + the whole week's error log</td></tr>
<tr><td>7</td><td>Full mock exam, 60 questions / 60 minutes, in the <a href="/exam?course=WED201c">WED201c exam room</a></td><td>Use a real clock, no notes</td><td>Update the log; relearn the 3 most frequent wrong lines</td></tr>
</tbody></table>
<p>Two notes when only a few days remain: (1) day 7 is a <em>mock exam</em>; do not cram new material the day before the exam; (2) sleep enough the night before because "run it in your head" questions need a clearer mind than memory questions. For equipment, scratch paper and room rules: read the school's notice, do not guess.</p>

<h3>Attacker's corner: TE questions are security knowledge too</h3>
<p>In Q23 you met two functions for selecting elements, and in lesson 3.7 the difference between <code>textContent</code> and <code>innerHTML</code>. It is not only syntax. If you put user input (a comment, for example) into <code>innerHTML</code>, an attacker can submit HTML that carries code which then runs in other people's browsers — an XSS flaw (cross-site scripting, injecting code into a page). In 2005 the "Samy worm" on the MySpace social network spread itself to the profiles of people who viewed an infected page using exactly this kind of flaw. The defence at course level: use <code>textContent</code> when you only need to show text, and <strong>never</strong> build HTML by concatenating strings from user data.</p>
<p>Another warning, non-technical: offers to "sell exam papers and answers" are a familiar way to scam money or learning accounts out of anxious students. This course runs on Coursera and you must follow the Coursera Code of Conduct; the safest practice is the official exam room and a self-written bank like this one.</p>

<h3>🎯 What the exam asks</h3>
<p>Besides the 35 questions above, these four types keep returning. I checked the answers with the program <code>07-cau-bo-sung.mjs</code> (run with Node):</p>
<div class="out">margin: 10px 20px 30px 40px  -&gt; top 10px, right 20px, bottom 30px, left 40px
margin: 10px 20px 30px       -&gt; top 10px, right 20px, bottom 30px, left 20px
margin: 10px 20px            -&gt; top 10px, right 20px, bottom 10px, left 20px
margin: 10px                 -&gt; top 10px, right 10px, bottom 10px, left 10px
html { font-size: 10px }  =&gt;  2.4rem = 24px, 1.6rem = 16px
const x = 1; x = 2;  -&gt;  TypeError: Assignment to constant variable.
typeof null, [], NaN, "5", 5n  -&gt; object object number string bigint</div>
<ol>
<li><strong>Margin shorthand.</strong> With <code>margin: 10px 20px 30px 40px</code>, how big is the right margin? → <strong>20px</strong>. The order is clockwise: top, right, bottom, left. With two values (<code>10px 20px</code>): top-bottom 10, left-right 20. Trap: remembering the order as "left first". Memory aid: "TRouBLe" = Top, Right, Bottom, Left.</li>
<li><strong>rem depends on <code>html</code>.</strong> If <code>html { font-size: 10px }</code>, what is <code>2.4rem</code>? → <strong>24px</strong>. Trap: thinking rem follows the parent's font size like em.</li>
<li><strong>Reassigning a constant.</strong> <code>const x = 1; x = 2;</code> → throws a <strong>TypeError</strong> (Assignment to constant variable). Trap: "x stays 1 and nothing is reported".</li>
<li><strong>Odd typeof.</strong> <code>typeof null</code> is <strong>"object"</strong>, <code>typeof []</code> is also <strong>"object"</strong>, <code>typeof NaN</code> is <strong>"number"</strong>. Trap: "null must be null". This is a historical quirk of JavaScript; remember it as a fact.</li>
</ol>
<p><strong>A PE-like task (for preparation; I do not claim the PE always has it):</strong> "Build a registration form with full name, email, phone and a submit button; every field has a correctly linked <code>label</code>; the page works on a phone." Marks are often lost on: <code>label for</code> not matching <code>id</code>, forgetting <code>type="email"</code>, forgetting the <code>meta viewport</code> tag, a CSS file path with the wrong upper/lower case. The full 120-minute workflow is in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d6-2-on-pe">lesson T.2</a>.</p>

<h3>How it is done at a company</h3>
<p>At FPT Software or any company, TE knowledge is the team's "shared vocabulary". When a reviewer writes "this is a specificity trap" or "use === please", you must understand instantly without looking it up. In practice three layers keep these traps out of the product: (1) a <strong>linter</strong> (an automatic code-checking tool) such as ESLint — it has ready rules <code>eqeqeq</code> to force <code>===</code>, <code>no-var</code>, <code>prefer-const</code> — and Stylelint for CSS; (2) <strong>code review</strong> on pull requests; (3) manual testing on a real phone or in DevTools' device mode. Two JavaScript traps show up in both exams and code reviews: <code>const</code> only forbids reassigning the name, so <code>const list = []; list.push(1)</code> still works (Q34; ESLint has <code>prefer-const</code> but does not forbid changing contents); and <code>this</code> versus <code>event.target</code> in an event handler (Q35), the basis of the technique "attach one handler on the parent for a whole list of children".</p>
<div class="note-ct">The cuongthai.com site is written with Next.js (React), so you hardly ever type plain HTML, but the browser still receives HTML/CSS/JS: the bugs "the border collapses because of float", "the button does not change colour because of priority" or "the image overflows a phone screen" are exactly as in this lesson. React only changes how you <em>produce</em> the HTML, not the browser's rules.</div>
<p>In the SWP391 team project, when merging five people's CSS, the conflict is usually two rules choosing the same element with different specificity; the person who understands the "confusable pairs" table fixes it in five minutes, the person who does not adds <code>!important</code> to "force" it and creates a new bug.</p>

<h3>The interviewer will ask</h3>
<ul>
<li><strong>"What is specificity and why avoid !important?"</strong> — Answer: specificity is how the browser picks the winning rule when several rules target one element; it compares (id, class, tag), and on a tie the later rule wins. <code>!important</code> bypasses this mechanism, so later rules also need <code>!important</code> to override it, and the code gradually becomes hard to change.</li>
<li><strong>"What is the difference between == and === in JavaScript?"</strong> — Answer: == converts types before comparing (<code>0 == ""</code> is true), === compares the type too (<code>0 === ""</code> is false). Default to ===.</li>
<li><strong>"How do you make a page display well on phones?"</strong> — Answer: the meta viewport tag, a mobile-first layout with <code>min-width</code> media queries, images with <code>max-width: 100%</code>, relative units, and testing in DevTools' device mode and then on a real device.</li>
</ul>

<h3>Links with other courses</h3>
<p>You already learned this groundwork in the Web Foundations course: <a href="/courses/web-foundations/learn?lessonSlug=wf-3-2-box-model">lesson 3.2 (the box model)</a> and <a href="/courses/web-foundations/learn?lessonSlug=wf-3-1-css-basics">lesson 3.1 (selectors, cascade, inheritance)</a> — here I follow the shape of the exam questions. To go deeper: <a href="/courses/web-foundations/learn?lessonSlug=wf-3-5-responsive">lesson 3.5 (responsive)</a> and <a href="/courses/web-foundations/learn?lessonSlug=wf-4-5-dom-events">lesson 4.5 (DOM and events)</a> — afterwards, come back to Q35 and explain to yourself why <code>this</code> and <code>event.target</code> differ. Since the papers and materials are in English, the <a href="/courses/tieng-anh-ky-thuat-di-lam">Technical English at Work</a> course helps you read the terms faster. After WED201c, continue to <a href="/academy/courses/front-end-web-development-with-react">FER202</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create the folder <code>on-te</code>, copy pages 01 and 02 into it and open them in a browser; write on paper the value you <em>predict</em> for every number line, then compare with the real result.</li>
<li>Do Group 2 (Q6–18) in 13 minutes with the answers covered. Add an error-log line for every wrong one: what you chose, what is correct, why you were wrong.</li>
<li>Open page 04, click the button, and compare the order of the three lines with the simulation in Step 4. Then try removing the <code>//</code> on the trap line.</li>
<li>Go to the <a href="/exam?course=WED201c">WED201c exam room</a>, try a few questions and note the first one that feels "familiar but unsure".</li>
</ol><p><strong>Done when:</strong> the log box of page 04 prints exactly <code>btn nhan click</code> → <code>show() chay</code> → <code>outer (cha) nhan click</code>, and your error log has at least one line for every question you got wrong (with the "why wrong" column filled in).</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">TE — Theoretical Exam</span><span class="v">60 multiple-choice questions in 60 minutes, 50% of the final exam.</span></div>
<div class="kv"><span class="k">PE — Practical Exam</span><span class="v">01 practical assignment of 120 minutes, 50% of the final exam.</span></div>
<div class="kv"><span class="k">CLO — Course Learning Outcome</span><span class="v">The five goals of the course; CLO1–4 are the TE scope.</span></div>
<div class="kv"><span class="k">distractor</span><span class="v">A wrong answer written to sound familiar and lure a hasty reader.</span></div>
<div class="kv"><span class="k">specificity</span><span class="v">The triple (id, class, tag) that decides which CSS rule wins.</span></div>
<div class="kv"><span class="k">box model</span><span class="v">Content + padding + border + margin of an element.</span></div>
<div class="kv"><span class="k">viewport</span><span class="v">The visible area of the page on screen; vmin/vmax use its sides.</span></div>
<div class="kv"><span class="k">bubbling</span><span class="v">An event travelling from the clicked element out to its parents.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The TE is 60 questions in 60 minutes, 50% of the final exam, and you need at least 4 — it is not an exam to gamble on.</li>
<li>Review along the map: "confusable pairs" first, then the four verified types (CSS units, padding, the selector that centres p tags, text-align), then the "very likely" rows (HTML tags, float/clear, JS events, the rest of the box model), then JS read-the-code questions, and responsive last.</li>
<li>Read the question, think of the answer, then look at the options; cross out invented names; inspect near-identical pairs; run it in your head; compute with numbers.</li>
<li>Specificity beats source order; padding is inside the border, margin outside; em and rem differ; min-width is mobile-first.</li>
<li>Learn by seeing: run the six sample pages, open DevTools, then do the sample questions and keep the error log.</li>
<li>Seven days: four days of CSS and HTML, two of JavaScript, and a full 60-question / 60-minute mock exam in the exam room on the last day.</li>
</ul>
<p>📌 Further reading and reference:</p>
<a class="link-card" href="https://www.coursera.org/specializations/web-design" target="_blank" rel="noopener"><span class="lc-ico">🎓</span><span class="lc-body"><span class="lc-title">Coursera — Web Design for Everybody</span><span class="lc-sub">The course's source specialization; read each MOOC outline to see what every module delivers.</span></span></a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/CSS/Specificity" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">MDN — Specificity</span><span class="lc-sub">The official way to compute priority, with examples to try yourself.</span></span></a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_box_model" target="_blank" rel="noopener"><span class="lc-ico">📦</span><span class="lc-body"><span class="lc-title">MDN — The box model</span><span class="lc-sub">Diagrams of content, padding, border, margin and box-sizing.</span></span></a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML" target="_blank" rel="noopener"><span class="lc-ico">🛡️</span><span class="lc-body"><span class="lc-title">MDN — Element.innerHTML</span><span class="lc-sub">Has a security section: why you should not assign user data to innerHTML.</span></span></a>
<a class="link-card" href="https://getbootstrap.com/docs/5.3/layout/breakpoints/" target="_blank" rel="noopener"><span class="lc-ico">📐</span><span class="lc-body"><span class="lc-title">Bootstrap 5.3 — Breakpoints</span><span class="lc-sub">The sm/md/lg/xl/xxl breakpoint table, to check Q27 against.</span></span></a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTML/Element" target="_blank" rel="noopener"><span class="lc-ico">🏷️</span><span class="lc-body"><span class="lc-title">MDN — HTML elements reference</span><span class="lc-sub">Look up what each tag does, whether it is a void element, and which attributes are valid.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">WED201c · Ôn thi · Bài T.1 · TE (thi lý thuyết) · ôn lại MOOC 1–4 · CLO1–CLO4</span>
<h2>TE là 60 phút để chọn đúng: nắm bản đồ chủ đề, nhận ra bẫy, loại trừ có phương pháp — rồi luyện 35 câu mẫu và lịch ôn 7 ngày</h2>
<p class="lead">Bài này không dạy thêm kiến thức mới. Nó gom những gì bạn đã học ở Chương 1–4 thành một tấm bản đồ để đi thi: đề TE (Theoretical Exam — thi lý thuyết) hay hỏi gì, bẫy nằm ở đâu, loại phương án sai bằng cách nào, và nếu chỉ còn 7 ngày thì ôn theo thứ tự nào. Học xong, bạn làm được 35 câu mẫu có giải thích, tự chấm và ghi được "sổ lỗi" của riêng mình.</p>

<p>Phần này ứng với <strong>toàn bộ nội dung TE: MOOC 1 (Introduction to HTML5) đến MOOC 4 (Advanced Styling with Responsive Design), buổi FLM 1–9, CLO1–CLO4</strong>. CLO (Course Learning Outcome — chuẩn đầu ra của môn) số 5, xây trọn một website (MOOC 5 Capstone), chủ yếu được chấm ở bài thi thực hành PE (Practical Exam) — xem bài kế tiếp: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d6-2-on-pe">bài T.2 (thi PE)</a>. Mỗi câu mẫu bên dưới đều dẫn về bài gốc để bạn học lại đúng chỗ mình sai; bài này chỉ nhắc điều cần nhớ, không chép lại.</p>
<div class="callout warn">Mình <strong>không</strong> chép đề thật và cũng không biết đề của kỳ bạn thi. Những gì chắc chắn (đã kiểm từ đề cương FLM và từ đề thật trong Phòng thi) được ghi rõ là "đã kiểm"; phần còn lại là mình dựa vào giáo trình để dạy <em>dạng</em> câu hỏi. Đề thật nằm ở <a href="/exam?course=WED201c">Phòng thi WED201c</a> — hãy làm ở đó sau khi đọc bài này.</div>

<h3>1. TE là gì, và nó khác gì thi thực hành</h3>
<p>Hãy nghĩ tới kỳ thi bằng lái xe: có phần <strong>lý thuyết</strong> (nhìn biển báo, chọn đáp án đúng) và phần <strong>thực hành</strong> (ngồi vào xe). TE là phần "biển báo" của WED201c: bạn không viết trang web, bạn <em>nhận ra</em> đúng thuộc tính, đúng cú pháp, đúng kết quả. PE là phần "ngồi vào xe": 120 phút dựng một trang thật.</p>
<table>
<thead><tr><th>Điều cần thuộc</th><th>Giá trị (đã kiểm từ đề cương FLM)</th></tr></thead>
<tbody>
<tr><td>TE — thi lý thuyết</td><td>60 câu trắc nghiệm, 60 phút, chiếm 50% điểm thi cuối kỳ</td></tr>
<tr><td>PE — thi thực hành</td><td>01 bài thực hành, 120 phút, chiếm 50%</td></tr>
<tr><td>Điểm thi cuối kỳ</td><td>FE = (TE + PE) / 2; điểm cuối FR = min(10, FE + Bonus)</td></tr>
<tr><td>Bonus</td><td>1 điểm nếu hoàn thành mọi MOOC trước hạn, không thì 0</td></tr>
<tr><td>Điều kiện qua môn</td><td>TE ≥ 4 <strong>và</strong> PE ≥ 4 <strong>và</strong> FR ≥ 5 (thang 10)</td></tr>
<tr><td>Điều kiện được thi</td><td>phải có chứng chỉ của mọi MOOC</td></tr>
</tbody></table>
<p>Đọc bảng này theo hướng "tôi cần gì": chỉ cần TE dưới 4 là trượt dù PE cao, vì có điều kiện riêng cho từng bài. Vì vậy <strong>TE không phải bài để "cầu may"</strong>.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc câu hỏi, che phương án</span><span class="lz-d">Tự nghĩ đáp án trước. Phương án gây nhiễu chỉ hiệu quả với người đọc phương án trước khi nghĩ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Gạch phương án sai chắc chắn</span><span class="lz-d">Tên bịa (như <code>text-center</code>), cú pháp sai, sai kiểu.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chạy trong đầu</span><span class="lz-d">Với mã: tính từng dòng ra giấy nháp (nếu phòng thi cho phép) hoặc tính nhẩm.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chọn và đánh dấu</span><span class="lz-d">Chưa chắc thì đánh dấu quay lại, đừng ngồi mãi một câu.</span></div>
</div>

<h3>Ngân sách thời gian: 60 câu trong 60 phút nghĩa là gì</h3>
<p>Trung bình đúng 1 phút một câu. Câu nhận diện ("thuộc tính nào căn giữa chữ?") thường chỉ cần vài giây; câu đọc mã tính kết quả mới ngốn thời gian. Mình đề xuất chia thời gian như dưới đây — đây là <strong>gợi ý của mình</strong>, không phải quy định của trường — và để bạn tự chỉnh con số trong một chương trình 20 dòng. Chạy bằng Node (<code>node 04-ngan-sach-gio.mjs</code>):</p>
<pre><code class="language-javascript">// Ngân sách thời gian cho TE (60 câu / 60 phút) + lịch ôn 7 ngày. Tham số sửa được ở đầu tệp.
// Time budget for the TE (60 questions / 60 minutes) + a 7-day plan. Edit the numbers below.
const questions = 60, minutes = 60;
const pass1Seconds = 40;      // mỗi câu ở lượt 1 / per question on pass 1
const reviewMinutes = 5;      // chừa cuối giờ để soát / kept for the final check

console.log(&#96;TE: &#36;{questions} cau / &#36;{minutes} phut =&gt; trung binh &#36;{(minutes * 60 / questions).toFixed(0)} giay/cau&#96;);
const pass1 = (questions * pass1Seconds) / 60;
console.log(&#96;Luot 1: &#36;{questions} cau x &#36;{pass1Seconds}s = &#36;{pass1} phut&#96;);
const spare = minutes - pass1 - reviewMinutes;
console.log(&#96;Chua lai cho cau kho + quay lai: &#36;{spare} phut (sau khi tru &#36;{reviewMinutes} phut soat cuoi)&#96;);
console.log(&#96;Moc dong ho: phut 40 = xong luot 1; phut &#36;{minutes - reviewMinutes} = bat dau soat&#96;);

console.log('--- neu moi cau cung diem (GIA DINH, truong khong cong bo chi tiet) ---');
for (const mark of [4, 5, 6, 8]) console.log(&#96;diem TE &#36;{mark}/10 ~ &#36;{Math.ceil((mark / 10) * questions)} cau dung / &#36;{questions}&#96;);

const plan = [
  ['Ngay 1', 'HTML: the, thuoc tinh, ngu nghia, bang, form', 1.5],
  ['Ngay 2', 'CSS: selector, specificity, ke thua, !important', 2],
  ['Ngay 3', 'CSS: box model, don vi, float/clear, position', 2],
  ['Ngay 4', 'Flex, Grid, responsive, Bootstrap', 2],
  ['Ngay 5', 'JS: cu phap, ep kieu, scope, mang', 2],
  ['Ngay 6', 'JS: DOM, su kien, kiem tra form', 2],
  ['Ngay 7', 'Thi thu 60 cau / 60 phut + chua sai', 2.5],
];
console.log('--- lich on 7 ngay (gio ban thu) ---');
let sum = 0;
for (const [d, what, h] of plan) { sum += h; console.log(&#96;&#36;{d}: &#36;{what} - &#36;{h}h&#96;); }
console.log(&#96;tong: &#36;{sum} gio&#96;);</code></pre>
<div class="out">TE: 60 cau / 60 phut =&gt; trung binh 60 giay/cau
Luot 1: 60 cau x 40s = 40 phut
Chua lai cho cau kho + quay lai: 15 phut (sau khi tru 5 phut soat cuoi)
Moc dong ho: phut 40 = xong luot 1; phut 55 = bat dau soat</div>
<p>Khối kết quả có bốn dòng: dòng đầu là "trung bình 60 giây/câu", và ba dòng sau dòng đầu cho thấy cách nghĩ: lượt 1 lướt hết 60 câu (câu nào chưa chắc thì đánh dấu), còn dư thời gian cho các câu khó, rồi mới soát lại. Một điều cần cẩn thận: trường <strong>không công bố</strong> mỗi câu bao nhiêu điểm. Nếu giả định mọi câu cùng điểm, thì "TE đạt 4/10" tương ứng khoảng 24 câu đúng trên 60 — con số chỉ để bạn hình dung ngưỡng tối thiểu, đừng lấy nó làm mục tiêu.</p>
<div class="out">diem TE 4/10 ~ 24 cau dung / 60
diem TE 5/10 ~ 30 cau dung / 60
diem TE 6/10 ~ 36 cau dung / 60
diem TE 8/10 ~ 48 cau dung / 60</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dừng quá lâu ở một câu khó.</strong> Mất 5 phút cho một câu tức là bỏ 4 câu dễ đang chờ. Quy tắc: quá khoảng 1 phút mà chưa ra hướng thì đánh dấu và đi tiếp. Câu "dễ" ở cuối đề cũng nặng ngang câu khó ở đầu đề.</p></div>

<h3>2. Bản đồ chủ đề × CLO: ôn cái gì trước</h3>
<p>Bảng dưới gom mọi thứ của TE theo năm CLO. Cột cuối là mức "hay gặp". Chỉ có <strong>bốn dạng</strong> được ghi <strong>đã kiểm</strong>, nghĩa là có trong đề thật ở Phòng thi: (1) đơn vị CSS (px, vmax, vmin, %, mm — đơn vị nào cố định kích thước); (2) padding, tức khoảng trống bên trong viền; (3) cú pháp selector căn giữa mọi thẻ p; (4) thuộc tính căn chữ <code>text-align</code>. Các dòng ghi <strong>rất có thể (KHUNG ghi đề hay hỏi, chưa kiểm đề thật)</strong> là những chủ đề khung môn học ghi là đề hay hỏi (thẻ HTML, float/clear, sự kiện JavaScript, phần còn lại của box model như margin) nhưng mình chưa kiểm được trong đề thật. Các dòng còn lại mình xếp theo mức quan trọng trong giáo trình, <strong>không phải thống kê đề</strong>.</p>
<table>
<thead><tr><th>Chủ đề</th><th>CLO · MOOC</th><th>Hay hỏi dạng gì</th><th>Học lại ở</th><th>Mức hay gặp</th></tr></thead>
<tbody>
<tr><td>HTML: thẻ, thuộc tính, phần tử rỗng</td><td>CLO1 · MOOC 1</td><td>thẻ/thuộc tính nào làm việc gì; thẻ nào không cần đóng</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-6-dom-ngu-nghia">1.6</a>, <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-7-anh-lien-ket-bang">1.7</a></td><td>rất có thể (KHUNG ghi đề hay hỏi, chưa kiểm đề thật)</td></tr>
<tr><td>HTML ngữ nghĩa, form, trợ năng</td><td>CLO1 · MOOC 1</td><td>nav/main/article; label–input; alt</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">1.8</a></td><td>rất có thể</td></tr>
<tr><td>Selector và specificity</td><td>CLO2 · MOOC 2</td><td>viết selector chọn đúng (kể cả căn giữa mọi thẻ p); rule nào thắng</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-6-selector-specificity">2.6</a></td><td>đã kiểm: selector căn giữa mọi thẻ p; specificity và combinator: rất có thể (KHUNG ghi đề hay hỏi, chưa kiểm đề thật)</td></tr>
<tr><td>Box model, display, float/clear</td><td>CLO2 · MOOC 2</td><td>tính kích thước; margin so với padding; clear</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-7-box-model">2.7</a></td><td>đã kiểm: padding (khoảng trống trong viền); margin, float/clear, tính kích thước: rất có thể (KHUNG ghi đề hay hỏi, chưa kiểm đề thật)</td></tr>
<tr><td>Đơn vị, màu, nền, chữ</td><td>CLO2 · MOOC 2</td><td>px/%/em/rem/vw/vmin/vmax; text-align</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-8-don-vi-mau-nen">2.8</a></td><td>đã kiểm (đơn vị CSS: px/vmax/vmin/%/mm; text-align)</td></tr>
<tr><td>Position, pseudo-class, transition</td><td>CLO2 · MOOC 2</td><td>absolute bám vào đâu; :hover, :nth-child, transition; z-index; fixed so với sticky (câu 13, 16, 30, 31, 33)</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-9-vi-tri-hieu-ung">2.9</a></td><td>rất có thể</td></tr>
<tr><td>Flexbox, Grid</td><td>CLO2 · MOOC 2</td><td>thuộc tính căn trục; chia cột theo fr</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-10-flexbox">2.10</a>, <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-11-grid">2.11</a></td><td>có thể</td></tr>
<tr><td>JS: biến, kiểu, toán tử, mảng</td><td>CLO3 · MOOC 3</td><td>đọc mã in ra gì; ép kiểu; ==/===; vòng lặp, hàm trả về, const với mảng (câu 19–22, 32, 34)</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-5-js-nen-tang">3.5</a>, <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-6-ham-mang-vong-lap">3.6</a></td><td>rất có thể</td></tr>
<tr><td>DOM và sự kiện</td><td>CLO3 · MOOC 3</td><td>chọn phần tử; addEventListener; tên sự kiện; this và event.target (câu 23, 24, 35)</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-7-dom-api">3.7</a>, <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-8-su-kien">3.8</a></td><td>rất có thể (KHUNG ghi đề hay hỏi, chưa kiểm đề thật)</td></tr>
<tr><td>Kiểm tra form</td><td>CLO3 · MOOC 3</td><td>required, type="email", pattern, sự kiện submit (câu 29)</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-9-validate-form">3.9</a></td><td>có thể</td></tr>
<tr><td>Viewport, media query, mobile-first</td><td>CLO4 · MOOC 4</td><td>thẻ meta viewport; min-width hay max-width</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">4.2</a>, <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">4.3</a></td><td>rất có thể</td></tr>
<tr><td>Bootstrap 5</td><td>CLO4 · MOOC 4</td><td>container/row/col; mốc md/lg; class tiện ích</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-4-bootstrap">4.4</a></td><td>có thể</td></tr>
<tr><td>Quy trình xây site, kiểm chuẩn</td><td>CLO5 · MOOC 5</td><td>chủ yếu ở PE; TE chỉ hỏi khái niệm (validator, sitemap…)</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-4-kiem-sua-nop">5.4</a></td><td>ít</td></tr>
</tbody></table>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">CLO1 — HTML5</span><span class="lz-v">Cấu trúc: thẻ, thuộc tính, ngữ nghĩa, bảng, form, trợ năng. Rất có thể: câu về thẻ HTML (chưa kiểm đề thật).</span></div>
<div class="lz-layer"><span class="lz-k">CLO2 — CSS3</span><span class="lz-v">Kiểu dáng: selector, đơn vị, box model, position, bố cục. Phần nặng nhất của TE về số lượng chủ đề.</span></div>
<div class="lz-layer"><span class="lz-k">CLO3 — JavaScript</span><span class="lz-v">Tương tác: cú pháp, mảng, DOM, sự kiện, kiểm tra form. Câu "đọc mã, in ra gì" nằm ở đây.</span></div>
<div class="lz-layer"><span class="lz-k">CLO4 — Responsive</span><span class="lz-v">Nhiều thiết bị: viewport, media query, ảnh linh hoạt, Bootstrap.</span></div>
<div class="lz-layer"><span class="lz-k">CLO5 — Capstone</span><span class="lz-v">Vận dụng tất cả xây một site: chủ yếu chấm bằng PE (bài T.2).</span></div>
</div>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Ôn "cặp dễ nhầm" trước</div><div class="lz-nsub">Mỗi cặp là một câu dễ mất điểm; học một lần, dùng nhiều đề (xem bảng ở mục 4).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Dòng "đã kiểm" tiếp theo</div><div class="lz-nsub">Đã kiểm: đơn vị CSS, padding, selector căn giữa thẻ p, text-align. Rồi các dòng "rất có thể": thẻ HTML, float/clear, box model còn lại, sự kiện JS.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Câu đọc mã JS</div><div class="lz-nsub">Luyện chạy trong đầu: ép kiểu, phạm vi, mảng.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Responsive + Bootstrap</div><div class="lz-nsub">Ít khái niệm nhưng dễ nhầm số (md ≥ 768, lg ≥ 992).</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Thi thử trong Phòng thi</div><div class="lz-nsub">Đủ 60 câu, đủ 60 phút, rồi ghi sổ lỗi.</div></div></div>
</div>

<h3>3. Sáu thủ thuật loại trừ đáp án</h3>
<p>Hãy hình dung phương án gây nhiễu (distractor) như người bán hàng dọc đường: họ không nói dối, họ chỉ nói thứ nghe quen tai. Mỗi thủ thuật dưới đây là một cách không bị dắt đi.</p>
<table>
<thead><tr><th>Thủ thuật</th><th>Làm thế nào</th><th>Ví dụ trong 35 câu mẫu</th></tr></thead>
<tbody>
<tr><td>1. Tự trả lời trước</td><td>Che các phương án, nghĩ đáp án bằng lời của bạn, rồi mới tìm phương án khớp</td><td>Câu 11: "khoảng trống bên trong viền" → bạn đã nghĩ tới padding trước khi thấy margin</td></tr>
<tr><td>2. Gạch tên bịa</td><td>Thuộc tính/thẻ/hàm không tồn tại thì loại ngay</td><td>Câu 15: <code>text-center</code>, <code>align</code>; câu 14: <code>position: hidden</code></td></tr>
<tr><td>3. Soi cặp gần giống</td><td>Hai phương án chỉ khác một chữ thường là một đúng một sai, hoặc cả hai là bẫy của câu khác</td><td>Câu 3: <code>th</code> và <code>thead</code>; câu 24: <code>show</code> và <code>show()</code></td></tr>
<tr><td>4. Chạy trong đầu từng bước</td><td>Viết trạng thái sau mỗi dòng; không tính một mạch</td><td>Câu 22: [10,20,30] → push → pop → shift</td></tr>
<tr><td>5. Tính bằng số, không bằng cảm giác</td><td>Với đơn vị và bố cục, đổi ra px/cột rồi so</td><td>Câu 8: 200 + 40 + 10 = 250; câu 18: 800 / 4 = 200</td></tr>
<tr><td>6. Hỏi "phương án này có TRẢ LỜI câu hỏi không?"</td><td>Có phương án đúng cú pháp nhưng chọn thừa hoặc thiếu</td><td>Câu 6: <code>.card p</code> hợp lệ, nhưng chọn cả "Two"</td></tr>
</tbody></table>
<p>Một tình huống thật: nhóm SWP391 của bạn nhận một yêu cầu "cái nút không đổi màu khi rê chuột". Bạn không thử bừa từng dòng CSS; bạn làm đúng thủ thuật 4–5: viết ra quy tắc nào đang áp, tính độ ưu tiên, và thấy ngay <code>!important</code> của ai đó đang đè. Kỹ năng ở TE và kỹ năng gỡ lỗi ngoài đời là một.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chọn phương án "quen mắt nhất".</strong> Phương án gây nhiễu thường được viết để quen mắt: <code>img-responsive</code> (tên cũ Bootstrap 3), <code>max-width</code> (hướng desktop-first), <code>onclick</code> (thuộc tính, không phải tên sự kiện). Gặp phương án chọn quá nhanh thì dừng 3 giây và hỏi lại "mình chọn vì đúng, hay vì quen?".</p></div>
<div class="callout ok">Về việc bỏ trống: trang FE của môn trong mục Thi cuối kỳ khuyên "đừng bao giờ bỏ trống, đoán có suy luận vẫn hơn để trống". Cách chấm chi tiết (có trừ điểm câu sai hay không) hãy đọc hướng dẫn ngay trên màn hình thi hoặc hỏi giảng viên trước ngày thi.</div>

<h3>4. Bảng "cặp dễ nhầm" — những câu mất điểm nhiều nhất</h3>
<p>Liên tưởng chung: <strong>hộp quà</strong>. Món quà là nội dung (content); lớp xốp lót giữa món quà và thành hộp là padding; thành hộp là border; khoảng cách giữa hộp này với hộp kia trên kệ là margin. Hầu hết cặp nhầm của CSS đều là "bên trong hay bên ngoài".</p>
<table>
<thead><tr><th>Cặp dễ nhầm</th><th>Khác nhau thế nào</th><th>Cách nhớ</th></tr></thead>
<tbody>
<tr><td><code>margin</code> / <code>padding</code></td><td>margin ở NGOÀI viền (khoảng cách tới hàng xóm); padding ở TRONG viền (đệm quanh nội dung)</td><td>xốp lót trong hộp quà = padding</td></tr>
<tr><td><code>display: none</code> / <code>visibility: hidden</code></td><td>none bỏ cả chỗ; hidden ẩn nhưng giữ chỗ</td><td>"none" = người đã rời đi, "hidden" = người tàng hình vẫn đứng đó</td></tr>
<tr><td><code>.</code> / <code>#</code> trong selector</td><td>. là class (dùng nhiều lần), # là id (duy nhất trong trang)</td><td>id như số CCCD: không trùng</td></tr>
<tr><td><code>.a .b</code> / <code>.a > .b</code></td><td>cách ra = mọi cấp con cháu; dấu > = con trực tiếp</td><td>cách ra: cả họ; ">" : con ruột</td></tr>
<tr><td><code>em</code> / <code>rem</code></td><td>em theo cỡ chữ (của cha khi dùng cho font-size, của chính nó cho thuộc tính khác); rem theo cỡ chữ của <code>html</code></td><td>rem = "r" như root (gốc)</td></tr>
<tr><td><code>vmin</code> / <code>vmax</code></td><td>vmin = 1% cạnh nhỏ của viewport, vmax = 1% cạnh lớn (cửa sổ 1200×700: 10vmin = 70px, 10vmax = 120px)</td><td>vmin = cạnh Nhỏ</td></tr>
<tr><td><code>%</code> (tuỳ thuộc tính)</td><td>Với <code>width</code>, <code>padding</code>, <code>margin</code>: theo BỀ RỘNG của cha (kể cả padding-top/bottom). Với <code>height</code>: theo CHIỀU CAO của cha (chỉ khi cha có chiều cao xác định). Với <code>font-size</code>: theo CỠ CHỮ của cha. Ví dụ: cha rộng 400px ⇒ con <code>width: 50%</code> = 200px và <code>padding-top: 10%</code> = 40px; cha cỡ chữ 20px ⇒ con <code>font-size: 150%</code> = 30px</td><td>hỏi "% của cái gì?" trước khi tính</td></tr>
<tr><td><code>min-width</code> / <code>max-width</code> (media query)</td><td>min-width: từ rộng X trở lên (mobile-first); max-width: từ rộng X trở xuống</td><td>mobile-first = thêm dần khi màn hình rộng ra = min</td></tr>
<tr><td><code>justify-content</code> / <code>align-items</code></td><td>justify theo trục chính; align-items theo trục phụ</td><td>mặc định row: justify = ngang</td></tr>
<tr><td><code>relative</code> / <code>absolute</code> / <code>fixed</code></td><td>relative lệch khỏi chỗ cũ; absolute bám tổ tiên đã định vị; fixed bám khung nhìn</td><td>absolute cần cha relative</td></tr>
<tr><td><code>th</code> / <code>thead</code> / <code>td</code></td><td>th: ô tiêu đề; thead: nhóm hàng tiêu đề; td: ô dữ liệu</td><td>th = Header cell</td></tr>
<tr><td><code>==</code> / <code>===</code></td><td>== ép kiểu rồi so; === so cả kiểu</td><td>dùng ===, bắt gặp == thì nghi</td></tr>
<tr><td><code>let</code> / <code>var</code> / <code>const</code></td><td>let, const: phạm vi khối; var: phạm vi hàm; const không gán lại được</td><td>"var" là đồ cũ</td></tr>
<tr><td><code>show</code> / <code>show()</code> (trong addEventListener)</td><td>show: đưa hàm để chạy sau; show(): chạy ngay và đưa kết quả</td><td>ngoặc = "bấm chuông ngay bây giờ"</td></tr>
<tr><td><code>querySelector</code> / <code>getElementById</code></td><td>querySelector nhận selector CSS (có . hoặc #); getElementById nhận id trơn</td><td>query = hỏi bằng ngôn ngữ CSS</td></tr>
<tr><td><code>for</code> của label / <code>name</code> của input</td><td>for khớp với id của input; name là khoá gửi lên server</td><td>nhãn nối bằng "id", gửi bằng "name"</td></tr>
</tbody></table>
<p>Bảng này nên dán lên tường hoặc chép tay một tờ A4. Đừng chỉ đọc; <strong>tự giải thích miệng</strong> từng dòng cho một người không biết gì (kỹ thuật "dạy lại").</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thứ tự viết quyết định ai thắng.</strong> Nhiều người nhớ "CSS viết sau thì thắng" và tính sai cả câu specificity. Đúng: so độ ưu tiên trước (id &gt; class &gt; thẻ); thứ tự chỉ là cầu chì khi độ ưu tiên <em>bằng nhau</em>. Xem câu 7 và chạy trang mẫu ở mục dưới để tận mắt thấy.</p></div>

<h3>Chạy thử từng bước: nhìn thấy từng bẫy trong trình duyệt</h3>
<p>Đọc bẫy thì quên; thấy bẫy một lần thì nhớ. Dưới đây là sáu trang mẫu nhỏ, mỗi trang thể hiện một nhóm bẫy. Chuẩn bị (Mac hoặc Windows đều được):</p>
<ol>
<li>Tạo thư mục <code>on-te</code>, mở bằng VS Code (menu File → Open Folder).</li>
<li>Tạo từng tệp theo mã dưới (hoặc chép từ thư mục mẫu <code>chay/wed201c-d6-1-on-te/</code>); lưu bằng Ctrl+S (Windows) / Cmd+S (Mac).</li>
<li>Mở tệp bằng trình duyệt (chuột phải → Open with Live Server nếu bạn đã cài, hoặc kéo tệp vào cửa sổ trình duyệt).</li>
<li>Mở DevTools (công cụ nhà phát triển): F12, hoặc Ctrl+Shift+I (Windows) / Cmd+Option+I (Mac). Các tab bạn sẽ dùng: Elements (xem cây HTML + CSS), Console (xem log), thanh thiết bị (Ctrl+Shift+M / Cmd+Shift+M).</li>
</ol>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đơn vị và hộp</div><div class="lz-nsub">Trang 01: content-box so với border-box, vmin, em.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Selector và specificity</div><div class="lz-nsub">Trang 02: ai thắng, và selector nào chọn đoạn nào.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Float và position</div><div class="lz-nsub">Trang 03: viền co lại, absolute bám vào đâu.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Sự kiện nổi bọt</div><div class="lz-nsub">Trang 04: thứ tự các bộ xử lý, bẫy show().</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Viewport, media query, Bootstrap</div><div class="lz-nsub">Trang 05 và 06: kéo cửa sổ, đếm cột.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Hai chương trình kiểm</div><div class="lz-nsub">Chạy bằng Node: đáp án câu JS (02) và phép tính CSS (03).</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm trang của bạn</div><div class="lz-nsub">Chương trình 06 soát lỗi hay mất điểm trước khi nộp PE.</div></div></div>
</div>

<h4>Bước 1 — Trang 01: đơn vị và hộp (tệp <code>01-bay-don-vi-hop.html</code>)</h4>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Bẫy 1: đơn vị và hộp&lt;/title&gt;
  &lt;style&gt;
    .box { width: 200px; padding: 20px; border: 5px solid black; margin: 10px; background: #fde68a; }
    .border-box { box-sizing: border-box; }
    .vmin { width: 10vmin; height: 10vmin; background: #93c5fd; }
    .wrap { font-size: 20px; }
    .wrap p { font-size: 1.5em; margin-left: 2em; background: #bbf7d0; }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;div class="box" id="a"&gt;content-box&lt;/div&gt;
  &lt;div class="box border-box" id="b"&gt;border-box&lt;/div&gt;
  &lt;div class="vmin" id="c"&gt;&lt;/div&gt;
  &lt;div class="wrap"&gt;&lt;p id="d"&gt;em&lt;/p&gt;&lt;/div&gt;
  &lt;pre id="kq"&gt;&lt;/pre&gt;
  &lt;script&gt;
    // Đọc số đo THẬT mà trình duyệt đã tính, rồi in ra khung &lt;pre&gt;.
    const px = (id) =&gt; document.getElementById(id).offsetWidth + 'px';
    const d = getComputedStyle(document.getElementById('d'));
    const small = Math.min(innerWidth, innerHeight);
    document.getElementById('kq').textContent =
      'a (content-box) = ' + px('a') + '&#92;n' +
      'b (border-box)  = ' + px('b') + '&#92;n' +
      'c (10vmin)      = ' + px('c') + '  (mong doi ' + small / 10 + 'px)&#92;n' +
      'd font-size     = ' + d.fontSize + ', margin-left = ' + d.marginLeft;
  &lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<div class="callout ok"><strong>Mã JavaScript này làm gì?</strong> Nó chỉ <em>đo</em>, không vẽ gì. <code>offsetWidth</code> là bề rộng của hộp mà trình duyệt đã vẽ, đã gồm cả padding và border (vì thế hộp <code>content-box</code> ra 250 chứ không phải 200). <code>getComputedStyle(…)</code> trả về giá trị CUỐI CÙNG trình duyệt tính ra sau khi áp mọi quy tắc CSS (ví dụ <code>1.5em</code> đã được đổi thành <code>30px</code>). <code>innerWidth</code> và <code>innerHeight</code> là rộng và cao của khung nhìn, nên <code>Math.min(innerWidth, innerHeight) / 10</code> chính là 10vmin. Bạn chỉ cần <strong>đọc kết quả</strong>, không phải thuộc lòng các hàm này.</div>
<p>Mở trang. Bạn sẽ thấy hai hộp vàng (cùng CSS, chỉ khác <code>box-sizing</code>), một ô vuông xanh dương và một đoạn chữ nền xanh lá thụt vào. Dưới cùng là bốn dòng số do JavaScript đọc từ trình duyệt. Hai dòng đầu: hộp <code>content-box</code> rộng <strong>250px</strong>, hộp <code>border-box</code> rộng <strong>200px</strong>. Dòng <code>c</code> khớp "mong đợi" (10% cạnh nhỏ của cửa sổ; có thể lệch dưới 1px vì làm tròn). Dòng <code>d</code>: <code>font-size = 30px, margin-left = 60px</code>.</p>
<p>Giờ mở DevTools → tab Elements → bấm vào <code>div#a</code> → xuống ô "Computed": bạn thấy một hình hộp lồng nhau ghi 200 (nội dung), 20 (padding), 5 (border), 10 (margin). Đổi cỡ cửa sổ rồi tải lại trang: số ở dòng <code>c</code> thay đổi, còn hai hộp vàng thì không — đó là khác biệt giữa vmin và px. Đây chính là câu 8, 9, 10 của ngân hàng.</p>

<h4>Bước 2 — Trang 02: selector và specificity (tệp <code>02-bay-selector.html</code>)</h4>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Bẫy 2: selector và specificity&lt;/title&gt;
  &lt;style&gt;
    #home { color: orange; }
    a { color: blue; }
    nav a { color: red; }
    .link { color: green; }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;nav&gt;&lt;a id="home" class="link" href="#"&gt;Home&lt;/a&gt;&lt;/nav&gt;
  &lt;div class="card"&gt;&lt;p&gt;One&lt;/p&gt;&lt;section&gt;&lt;p&gt;Two&lt;/p&gt;&lt;/section&gt;&lt;/div&gt;
  &lt;p&gt;Three&lt;/p&gt;
  &lt;pre id="kq"&gt;&lt;/pre&gt;
  &lt;script&gt;
    // Hỏi trình duyệt: màu thật của liên kết, và mỗi selector chọn được đoạn nào.
    const out = ['mau that cua Home = ' + getComputedStyle(document.getElementById('home')).color];
    for (const s of ['.card p', '.card &gt; p', '.card + p', '.card ~ p']) {
      const got = [...document.querySelectorAll(s)].map((e) =&gt; e.textContent).join(', ');
      out.push(s.padEnd(10) + ' -&gt; ' + got);
    }
    document.getElementById('kq').textContent = out.join('&#92;n');
  &lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<div class="callout ok"><strong>Mã JavaScript này làm gì?</strong> <code>getComputedStyle(…).color</code> hỏi trình duyệt màu cuối cùng của liên kết. <code>document.querySelectorAll(s)</code> trả về một NodeList (danh sách các phần tử, duyệt được như mảng) gồm mọi phần tử khớp selector <code>s</code>; <code>[...danh sách]</code> (ba dấu chấm) chép nó thành mảng thật để dùng <code>.map</code> lấy chữ. <code>.padEnd(10)</code> chỉ chèn thêm dấu cách cho đủ 10 ký tự để các dòng thẳng cột. Chỉ cần đọc kết quả in ra.</div>
<p>Chữ "Home" có màu <strong>cam</strong>, không phải đỏ, xanh dương hay xanh lá, dù có quy tắc viết sau (<code>.link</code> là dòng cuối) — <code>#home</code> thắng nhờ specificity. Dưới đó bạn thấy dòng <code>mau that cua Home = rgb(255, 165, 0)</code> (cam), rồi bốn dòng selector: <code>.card p</code> chọn "One, Two"; <code>.card &gt; p</code> chọn "One"; <code>.card + p</code> và <code>.card ~ p</code> cùng chọn "Three". DevTools → Elements → chọn thẻ <code>a#home</code> → ô Styles: ba quy tắc thua bị <s>gạch ngang</s> (dòng bị gạch tức là bị đè), quy tắc <code>#home</code> thắng. Máy tính specificity ở Bước 6 bên dưới tính ra đúng thứ tự đó.</p>

<h4>Bước 3 — Trang 03: float và position (tệp <code>03-bay-float-position.html</code>)</h4>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Bẫy 3: float và position&lt;/title&gt;
  &lt;style&gt;
    .row { border: 3px solid crimson; margin-bottom: 20px; }
    .row &gt; div { float: left; width: 80px; height: 40px; background: #fca5a5; }
    .fix { display: flow-root; }
    .stage { border: 3px dashed gray; height: 100px; margin: 10px; }
    .rel { position: relative; }
    .tag { position: absolute; top: 10px; left: 10px; background: gold; }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;div class="row"&gt;&lt;div&gt;1&lt;/div&gt;&lt;div&gt;2&lt;/div&gt;&lt;/div&gt;
  &lt;p&gt;Đoạn sau hàng 1 (hàng chưa sửa)&lt;/p&gt;
  &lt;div class="row fix"&gt;&lt;div&gt;1&lt;/div&gt;&lt;div&gt;2&lt;/div&gt;&lt;/div&gt;
  &lt;p&gt;Đoạn sau hàng 2 (đã có display: flow-root)&lt;/p&gt;
  &lt;div class="stage"&gt;&lt;span class="tag"&gt;tag, cha là static&lt;/span&gt;&lt;/div&gt;
  &lt;div class="stage rel"&gt;&lt;span class="tag"&gt;tag, cha là relative&lt;/span&gt;&lt;/div&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p>Hàng đỏ thứ nhất co lại thành một đường mảnh (hai ô hồng thò ra ngoài), và đoạn văn bên dưới trèo lên cạnh chúng. Hàng thứ hai (có <code>display: flow-root</code>) ôm trọn hai ô hồng, đoạn văn xuống đúng chỗ. Hai ô vàng "tag": cái trong khung có cha <code>static</code> chạy lên <strong>góc trên trái của cả trang (khi chưa cuộn)</strong>, cách 10px — vì khối chứa ban đầu nằm ở gốc trang, nên nếu bạn đã cuộn xuống thì nó trôi theo trang chứ không đứng ở góc màn hình — còn cái trong khung cha <code>relative</code> nằm trong khung. DevTools → Elements: rê chuột lên dòng HTML của <code>.row</code> sẽ thấy vùng nội dung cao 0, chỉ còn hai viền 3px (cả hộp cao 6px) so với hai ô con cao 40px. Đây là câu 12 và 13.</p>

<h4>Bước 4 — Trang 04: sự kiện nổi bọt (hai tệp <code>04-bay-js-su-kien.html</code> và <code>04-bay-js-su-kien.js</code>)</h4>
<p>Trang HTML chỉ có một nút trong một hộp xám cha và một thẻ <code>&lt;pre id="log"&gt;</code>:</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Bẫy 4: sự kiện nổi bọt&lt;/title&gt;
  &lt;style&gt;
    #outer { padding: 20px; background: #e5e7eb; }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;div id="outer"&gt;
    &lt;button id="btn"&gt;Bấm vào đây&lt;/button&gt;
  &lt;/div&gt;
  &lt;pre id="log"&gt;&lt;/pre&gt;
  &lt;script src="04-bay-js-su-kien.js"&gt;&lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p>Toàn bộ logic ở tệp JavaScript đặt cùng thư mục:</p>
<pre><code class="language-javascript">const log = (t) =&gt; { document.getElementById('log').textContent += t + '&#92;n'; };
const outer = document.getElementById('outer');
const btn = document.getElementById('btn');

function show() { log('show() chay'); }

outer.addEventListener('click', () =&gt; log('outer (cha) nhan click'));
btn.addEventListener('click', () =&gt; log('btn nhan click'));
btn.addEventListener('click', show);
// Thử bỏ // ở dòng dưới: show() có NGOẶC nên chạy NGAY lúc tải trang, bấm nút sau đó không chạy gì.
// btn.addEventListener('click', show());

log('dang ky xong');
log('0 == "" -&gt;  ' + (0 == '') + ' | 0 === "" -&gt; ' + (0 === ''));</code></pre>
<p>Mở trang: dòng đầu của khung log là <code>dang ky xong</code>, dòng kế tiếp cho thấy <code>0 == ""</code> là <code>true</code> còn <code>0 === ""</code> là <code>false</code>. Bấm nút: nhật ký thêm ba dòng theo thứ tự <strong>btn nhận → show() chạy → outer (cha) nhận</strong>. Bấm vào khoảng xám bên ngoài nút: chỉ có dòng "outer". Cuối cùng bỏ dấu <code>//</code> ở dòng bẫy rồi tải lại: <code>show() chay</code> xuất hiện ngay khi tải trang, và việc bấm nút không còn chạy <code>show</code> nữa — chính là câu 24. Nếu muốn xem thứ tự này mà không cần trình duyệt, đây là mô phỏng thuần bằng Node (<code>node 05-bubbling.mjs</code>); nó chỉ mô hình lại luồng, không phải DOM thật:</p>
<div class="out">Bam vao #btn:
1. document (capture)
2. btn nhan click
3. show() chay
4. outer nhan click
Bam vao khoang trong cua #outer (khong trung nut):
1. document (capture)
2. outer nhan click</div>
<p>Vì sao mô phỏng có 4 dòng còn trang thật chỉ có 3? <strong>Trang thật không in dòng "document (capture)"</strong>: trang 04 không đăng ký bộ xử lý nào ở pha bắt. Dòng đó chỉ có trong mô phỏng, được gắn thêm để minh hoạ thứ tự <strong>pha bắt → đích → nổi bọt</strong>: bộ xử lý đăng ký ở pha bắt (capture) chạy trước, rồi tới phần tử bị bấm, rồi mới nổi bọt (bubble) ngược ra các cha.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Pha 1 ↓</span><span class="lz-t">Bắt (capture)</span><span class="lz-d">Sự kiện đi từ document xuống dần tới phần tử bị bấm. Chỉ bộ xử lý đăng ký với capture mới chạy ở đây (có trong mô phỏng, không có trong trang thật).</span></div>
<div class="lz-step"><span class="lz-k">Pha 2</span><span class="lz-t">Đích (target)</span><span class="lz-d">Tới chính phần tử bị bấm (#btn): chạy bộ xử lý của nó theo thứ tự đăng ký: "btn nhận" rồi "show()".</span></div>
<div class="lz-step"><span class="lz-k">Pha 3 ↑</span><span class="lz-t">Nổi bọt (bubble)</span><span class="lz-d">Sự kiện trôi ngược lên các cha (#outer, body, document); bộ xử lý thường chạy ở đây, nên "outer nhận" in sau cùng.</span></div>
</div>

<h4>Bước 5 — Trang 05 và 06: viewport, media query, Bootstrap</h4>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Bẫy 5: viewport và media query&lt;/title&gt;
  &lt;style&gt;
    .banner { background: #fecaca; padding: 16px; }
    @media (min-width: 768px) { .banner { background: #bbf7d0; } }
    @media (min-width: 992px) { .banner { background: #bfdbfe; } }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;div class="banner"&gt;Kéo hẹp/rộng cửa sổ: đỏ nhạt → xanh lá → xanh dương&lt;/div&gt;
  &lt;p id="w"&gt;&lt;/p&gt;
  &lt;script&gt;
    // matchMedia hỏi trình duyệt đúng câu hỏi mà @media đã hỏi.
    function show() {
      const m768 = matchMedia('(min-width: 768px)').matches;
      const m992 = matchMedia('(min-width: 992px)').matches;
      document.getElementById('w').textContent =
        innerWidth + 'px | min-width:768 = ' + m768 + ' | min-width:992 = ' + m992;
    }
    addEventListener('resize', show);
    show();
  &lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<div class="callout ok"><strong>Mã JavaScript này làm gì?</strong> <code>matchMedia('(min-width: 768px)')</code> hỏi trình duyệt đúng câu hỏi mà <code>@media (min-width: 768px)</code> trong CSS đã hỏi; <code>.matches</code> trả <code>true</code> hoặc <code>false</code>. <code>innerWidth</code> là bề rộng khung nhìn lúc này. <code>addEventListener('resize', show)</code> gọi lại hàm <code>show</code> mỗi khi bạn kéo cửa sổ, nên dòng chữ cập nhật theo. Chỉ cần đọc kết quả, không phải thuộc lòng.</div>
<p>Mở <code>05-bay-responsive.html</code>, kéo hẹp/rộng cửa sổ: nền đổi từ đỏ nhạt (dưới 768px) sang xanh lá (768–991px) rồi xanh dương (từ 992px), và dòng chữ bên dưới đổi giá trị <code>true/false</code> theo. Bật thanh thiết bị (Ctrl+Shift+M / Cmd+Shift+M), chọn một điện thoại; xoá dòng <code>meta viewport</code>, tải lại: trang bị thu nhỏ như màn hình rộng — đó là lý do câu 25. Rồi tạo <code>06-bay-bootstrap-luoi.html</code>:</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Bẫy 6: lưới Bootstrap 5&lt;/title&gt;
  &lt;link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet"&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;div class="container py-3"&gt;
    &lt;div class="row g-2"&gt;
      &lt;div class="col-12 col-md-6 col-lg-4"&gt;&lt;div class="p-3 border bg-light"&gt;Cột 1&lt;/div&gt;&lt;/div&gt;
      &lt;div class="col-12 col-md-6 col-lg-4"&gt;&lt;div class="p-3 border bg-light"&gt;Cột 2&lt;/div&gt;&lt;/div&gt;
      &lt;div class="col-12 col-md-6 col-lg-4"&gt;&lt;div class="p-3 border bg-light"&gt;Cột 3&lt;/div&gt;&lt;/div&gt;
      &lt;div class="col-12 col-md-6 col-lg-4"&gt;&lt;div class="p-3 border bg-light"&gt;Cột 4&lt;/div&gt;&lt;/div&gt;
      &lt;div class="col-12 col-md-6 col-lg-4"&gt;&lt;div class="p-3 border bg-light"&gt;Cột 5&lt;/div&gt;&lt;/div&gt;
      &lt;div class="col-12 col-md-6 col-lg-4"&gt;&lt;div class="p-3 border bg-light"&gt;Cột 6&lt;/div&gt;&lt;/div&gt;
    &lt;/div&gt;
  &lt;/div&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p>Mở nó (cần Internet để tải Bootstrap 5.3.3 từ CDN — mạng phân phối, cho phép tải thư viện qua Internet mà không phải cài về máy): ở 375px thấy 1 cột, ở 800px thấy 2, ở 1300px thấy 3. Con số này khớp phép tính ở Bước 6.</p>

<h4>Bước 6 — Chạy hai chương trình kiểm: câu JS và câu tính toán</h4>
<p>Với các câu JavaScript trong ngân hàng, mình không "đoán" đáp án — mình cho Node chạy thật các đoạn mã và đối chiếu với phương án đúng (<code>node 02-chay-cau-js.mjs</code>):</p>
<div class="out">cau 19 (dap an D): 53 2
cau 20 (dap an A): true false true false
cau 21 (dap an B): undefined 2
cau 22 (dap an C): [20,30] 2
khop dap an: 4/4</div>
<p>Còn với CSS (không chạy được trong Node vì không có trình duyệt), mình tính bằng máy các phép tính của đề — specificity, rộng hộp, em, vmin, cột <code>fr</code>, cột Bootstrap — rồi đối chiếu với đáp án (<code>node 03-tinh-css.mjs</code>). Đây là ba nhóm dòng đầu của kết quả (câu 7, 8, 9):</p>
<div class="out">--- cau 7: specificity (id, class, the) ---
#home    -&gt; (1,0,0)  color: orange
a        -&gt; (0,0,1)  color: blue
nav a    -&gt; (0,0,2)  color: red
.link    -&gt; (0,1,0)  color: green
thang: #home =&gt; orange  | dap an ngan hang: orange (cam)
--- cau 8: rong hop (content-box) ---
rong nhin thay = 200 + 2*20 + 2*5 = 250px
neu cong ca margin = 270px (margin nam NGOAI hop)
dap an ngan hang: 250px
--- cau 9: em ---
font-size cua p = 1.5em * 20 (co cua cha) = 30px
margin-left = 2em * 30 (co cua chinh p) = 60px
bay: 2 * 20 = 40px (theo cha); 2rem = 32px
dap an ngan hang: 60px</div>
<p>Phần còn lại của tệp in nốt câu 10, 18, 27 và 16; trong đó câu 27 cho thấy chính xác ranh giới 767 → 768 và 991 → 992:</p>
<div class="out">--- cau 10: vmin / vmax ---
10vw = 120px, 10vh = 70px
10vmin = 70px, 10vmax = 120px
dap an ngan hang: 70px
--- cau 18: grid 1fr 2fr 1fr trong 800px ---
1fr = 200px -&gt; cot = 200px | 400px | 200px
dap an ngan hang: 400px
--- cau 27: Bootstrap 5 col-12 col-md-6 col-lg-4 ---
rong  375px -&gt; 1 cot/hang
rong  700px -&gt; 1 cot/hang
rong  767px -&gt; 1 cot/hang
rong  768px -&gt; 2 cot/hang
rong  800px -&gt; 2 cot/hang
rong  991px -&gt; 2 cot/hang
rong  992px -&gt; 3 cot/hang
rong 1300px -&gt; 3 cot/hang
dap an ngan hang: 2
--- cau 16: nth-child(even) tren 6 muc ---
even   : 2,4,6
2n+1   : 1,3,5
3n     : 3,6</div>

<h4>Bước 7 — Kiểm nhanh trang của chính bạn trước khi nộp PE</h4>
<p>Chương trình <code>06-kiem-trang.mjs</code> đọc HTML và báo những lỗi hay làm mất điểm: thiếu <code>lang</code>, thiếu <code>viewport</code>, <code>img</code> không có <code>alt</code>, id trùng, <code>label for</code> không khớp, nhiều thẻ <code>h1</code>. Nó <strong>không thay</strong> W3C Validator, nhưng chạy trong một giây. Chạy trên sáu trang mẫu rồi trên một trang cố tình sai:</p>
<div class="out">01-bay-don-vi-hop.html: OK
02-bay-selector.html: OK
03-bay-float-position.html: OK
04-bay-js-su-kien.html: OK
05-bay-responsive.html: OK
06-bay-bootstrap-luoi.html: OK
trang-co-loi (tu thu):
  - thieu &lt;!DOCTYPE html&gt;
  - thieu lang tren &lt;html&gt;
  - thieu meta charset
  - thieu meta viewport
  - thieu &lt;title&gt;
  - img thieu alt: &lt;img src="a.png"&gt;
  - id trung: x
  - label for="mail" khong co input id tuong ung
  - co 2 the h1 (nen 1)</div>
<p>Dùng cho bài của bạn: <code>node 06-kiem-trang.mjs duong-dan/index.html</code> (Node cài sẵn nếu bạn đã học khoá Node.js; nếu chưa, bỏ qua bước này và dùng W3C Validator).</p>

<h3>5. 35 câu mẫu kiểu đề TE, có giải thích</h3>
<p>Cách dùng đúng: <strong>mỗi nhóm làm một lượt</strong>. Che phần đáp án (kéo một tờ giấy lên), đặt đồng hồ khoảng 1 phút mỗi câu, ghi đáp án ra giấy rồi mới đọc phần giải thích. Câu sai: chép một dòng vào "sổ lỗi" (mẫu ở cuối mục). Các câu <strong>tự soạn theo dạng</strong> đề — không phải đề thật — và đáp án đã được kiểm bằng máy ở phần trên (câu 7, 8, 9, 10, 16, 18, 27 bằng phép tính; câu 19, 20, 21, 22 bằng chạy mã thật bằng Node; câu 29–35 bằng chương trình <code>07-cau-bo-sung.mjs</code>: câu 32, 34, 35 chạy mã JavaScript thật bằng Node, còn câu 29, 30, 31, 33 là <em>mô hình tính theo đúng luật HTML/CSS</em>, không phải trình duyệt thật).</p>

<h4>Nhóm 1 — HTML (CLO1, MOOC 1): câu 1–5</h4>
<p><strong>Câu 1.</strong> Trang có thanh liên kết điều hướng chính (Trang chủ, Giới thiệu, Liên hệ). Phần tử HTML5 NÀO đúng nghĩa nhất để bọc nhóm liên kết đó?</p>
<ul><li><strong>A.</strong> <code>&lt;div class="nav"&gt;</code></li><li><strong>B.</strong> <code>&lt;nav&gt;</code></li><li><strong>C.</strong> <code>&lt;menu&gt;</code></li><li><strong>D.</strong> <code>&lt;section&gt;</code></li></ul>
<p><strong>Câu 2.</strong> Thuộc tính nào của <code>&lt;img&gt;</code> cung cấp văn bản thay thế — trình đọc màn hình đọc lên và trình duyệt hiện ra khi ảnh không tải được?</p>
<ul><li><strong>A.</strong> <code>title</code></li><li><strong>B.</strong> <code>longdesc</code></li><li><strong>C.</strong> <code>name</code></li><li><strong>D.</strong> <code>alt</code></li></ul>
<p><strong>Câu 3.</strong> Trong một bảng, phần tử nào định nghĩa MỘT ô tiêu đề (ví dụ ô "Họ tên" ở đầu cột)?</p>
<ul><li><strong>A.</strong> <code>&lt;th&gt;</code></li><li><strong>B.</strong> <code>&lt;thead&gt;</code></li><li><strong>C.</strong> <code>&lt;td&gt;</code></li><li><strong>D.</strong> <code>&lt;caption&gt;</code></li></ul>
<p><strong>Câu 4.</strong> Cặp nào làm cho việc bấm vào chữ của nhãn sẽ đưa con trỏ vào ô nhập đúng?</p>
<ul><li><strong>A.</strong> <code>&lt;label for="email"&gt;Email&lt;/label&gt;</code> và <code>&lt;input name="email"&gt;</code></li><li><strong>B.</strong> <code>&lt;label name="email"&gt;Email&lt;/label&gt;</code> và <code>&lt;input id="email"&gt;</code></li><li><strong>C.</strong> <code>&lt;label for="email"&gt;Email&lt;/label&gt;</code> và <code>&lt;input id="email"&gt;</code></li><li><strong>D.</strong> <code>&lt;label id="email"&gt;Email&lt;/label&gt;</code> và <code>&lt;input for="email"&gt;</code></li></ul>
<p><strong>Câu 5.</strong> Phần tử nào là phần tử rỗng (void element): không có nội dung và không có thẻ đóng?</p>
<ul><li><strong>A.</strong> <code>&lt;a&gt;</code></li><li><strong>B.</strong> <code>&lt;img&gt;</code></li><li><strong>C.</strong> <code>&lt;span&gt;</code></li><li><strong>D.</strong> <code>&lt;label&gt;</code></li></ul>
<h4>Đáp án và giải thích — che lại, làm xong rồi mới đọc</h4>
<p><strong>Câu 1 → B.</strong> <code>&lt;nav&gt;</code> là phần tử ngữ nghĩa dành riêng cho khối điều hướng chính; trình đọc màn hình cho người dùng nhảy thẳng tới nó. Phương án A hấp dẫn vì nhiều người quen đặt tên class "nav", nhưng <code>div</code> chỉ là cái hộp không mang nghĩa. <code>&lt;menu&gt;</code> là danh sách lệnh dạng thanh công cụ, không phải điều hướng trang; <code>&lt;section&gt;</code> là một mảng nội dung có chủ đề, không riêng cho điều hướng. <em>Xem lại: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-6-dom-ngu-nghia">bài 1.6 (DOM + HTML ngữ nghĩa)</a>.</em></p>
<p><strong>Câu 2 → D.</strong> <code>alt</code> chính là văn bản thay thế. <code>title</code> chỉ là chú thích hiện khi rê chuột (không đáng tin để đọc nội dung ảnh); <code>longdesc</code> là thuộc tính cũ đã bị bỏ khỏi HTML5; <code>name</code> không dành cho ảnh. Ảnh trang trí thuần tuý vẫn nên có <code>alt=""</code> (rỗng) để trình đọc màn hình bỏ qua. <em>Xem lại: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-7-anh-lien-ket-bang">bài 1.7 (ảnh, liên kết, bảng)</a>.</em></p>
<p><strong>Câu 3 → A.</strong> <code>&lt;th&gt;</code> = table header cell, một ô tiêu đề. <code>&lt;thead&gt;</code> hấp dẫn vì tên gần giống, nhưng nó là NHÓM các hàng đầu bảng (chứa nhiều <code>th</code>/<code>tr</code>), không phải một ô. <code>&lt;td&gt;</code> là ô dữ liệu thường; <code>&lt;caption&gt;</code> là tiêu đề của cả bảng. <em>Xem lại: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-7-anh-lien-ket-bang">bài 1.7 (ảnh, liên kết, bảng)</a>.</em></p>
<p><strong>Câu 4 → C.</strong> Giá trị của <code>for</code> trên <code>label</code> phải BẰNG giá trị <code>id</code> của ô nhập (không phải <code>name</code>). Phương án A hấp dẫn nhất: <code>name</code> là tên gửi lên server, không dùng để nối nhãn. B và D đặt thuộc tính sai chỗ (<code>label</code> không có <code>name</code> để nối, <code>input</code> không có <code>for</code>). Cách khác: bọc <code>input</code> ngay bên trong <code>label</code>. <em>Xem lại: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">bài 1.8 (trợ năng)</a>.</em></p>
<p><strong>Câu 5 → B.</strong> <code>&lt;img&gt;</code> là phần tử rỗng, viết <code>&lt;img src="a.png" alt="…"&gt;</code> và không có <code>&lt;/img&gt;</code>. Các phần tử rỗng thường gặp khác: <code>br</code>, <code>hr</code>, <code>input</code>, <code>meta</code>, <code>link</code>. <code>a</code>, <code>span</code>, <code>label</code> đều chứa nội dung nên có thẻ đóng. <em>Xem lại: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-6-dom-ngu-nghia">bài 1.6 (DOM + HTML ngữ nghĩa)</a>.</em></p>


<h4>Nhóm 2 — CSS (CLO2, MOOC 2): câu 6–18</h4>
<p><strong>Câu 6.</strong> Với mã HTML bên dưới, selector nào chọn CHỈ đoạn "One" (thẻ p là con TRỰC TIẾP của <code>.card</code>)?</p>
<pre><code class="language-html">&lt;div class="card"&gt;
  &lt;p&gt;One&lt;/p&gt;
  &lt;section&gt;&lt;p&gt;Two&lt;/p&gt;&lt;/section&gt;
&lt;/div&gt;
&lt;p&gt;Three&lt;/p&gt;</code></pre>
<ul><li><strong>A.</strong> <code>.card p</code></li><li><strong>B.</strong> <code>.card + p</code></li><li><strong>C.</strong> <code>.card &gt; p</code></li><li><strong>D.</strong> <code>.card ~ p</code></li></ul>
<p><strong>Câu 7.</strong> Liên kết "Home" trong mã dưới có màu gì?</p>
<pre><code class="language-html">&lt;style&gt;
  #home { color: orange; }
  a { color: blue; }
  nav a { color: red; }
  .link { color: green; }
&lt;/style&gt;
&lt;nav&gt;&lt;a id="home" class="link" href="#"&gt;Home&lt;/a&gt;&lt;/nav&gt;</code></pre>
<ul><li><strong>A.</strong> blue (xanh dương)</li><li><strong>B.</strong> red (đỏ)</li><li><strong>C.</strong> green (xanh lá)</li><li><strong>D.</strong> orange (cam)</li></ul>
<p><strong>Câu 8.</strong> Giữ <code>box-sizing</code> mặc định. Hộp <code>.box</code> chiếm bao nhiêu chiều ngang khi vẽ ra (từ mép NGOÀI trái của viền đến mép NGOÀI phải của viền)?</p>
<pre><code class="language-css">.box {
  width: 200px;
  padding: 20px;
  border: 5px solid black;
  margin: 10px;
}</code></pre>
<ul><li><strong>A.</strong> 250px</li><li><strong>B.</strong> 200px</li><li><strong>C.</strong> 230px</li><li><strong>D.</strong> 270px</li></ul>
<p><strong>Câu 9.</strong> Một thẻ <code>p</code> nằm trong <code>.wrap</code>. <code>margin-left</code> của nó tính ra bao nhiêu px?</p>
<pre><code class="language-css">html  { font-size: 16px; }
.wrap { font-size: 20px; }
.wrap p { font-size: 1.5em; margin-left: 2em; }</code></pre>
<ul><li><strong>A.</strong> 40px</li><li><strong>B.</strong> 60px</li><li><strong>C.</strong> 32px</li><li><strong>D.</strong> 30px</li></ul>
<p><strong>Câu 10.</strong> Cửa sổ trình duyệt rộng 1200px và cao 700px. <code>width: 10vmin</code> bằng bao nhiêu?</p>
<ul><li><strong>A.</strong> 120px</li><li><strong>B.</strong> 95px</li><li><strong>C.</strong> 70px</li><li><strong>D.</strong> 7px</li></ul>
<p><strong>Câu 11.</strong> Thuộc tính nào tạo khoảng trống BÊN TRONG viền, giữa nội dung và viền của phần tử?</p>
<ul><li><strong>A.</strong> <code>margin</code></li><li><strong>B.</strong> <code>border-spacing</code></li><li><strong>C.</strong> <code>gap</code></li><li><strong>D.</strong> <code>padding</code></li></ul>
<p><strong>Câu 12.</strong> Một <code>&lt;div class="row"&gt;</code> chứa hai con đều <code>float: left</code>. Phần nội dung của <code>.row</code> co lại còn cao 0 (chỉ còn hai nét viền) và đoạn văn phía sau trèo lên cạnh hai con. Cách nào GIỮ NGUYÊN float của con mà làm <code>.row</code> ôm lấy chúng?</p>
<ul><li><strong>A.</strong> Đặt cho <code>.row</code> <code>overflow: hidden</code> (hoặc <code>display: flow-root</code>)</li><li><strong>B.</strong> Đặt cho <code>.row</code> <code>clear: both</code></li><li><strong>C.</strong> Đặt cho các con <code>float: none</code></li><li><strong>D.</strong> Đặt cho <code>.row</code> <code>position: static</code></li></ul>
<p><strong>Câu 13.</strong> Phần tử có <code>position: absolute; top: 10px; left: 10px</code>. Hai độ lệch đó được đo từ đâu?</p>
<ul><li><strong>A.</strong> Luôn từ phần tử cha trực tiếp</li><li><strong>B.</strong> Từ tổ tiên gần nhất có <code>position</code> khác <code>static</code> (nếu không có thì từ khung trang ban đầu)</li><li><strong>C.</strong> Luôn từ góc cửa sổ trình duyệt (viewport)</li><li><strong>D.</strong> Từ chỗ phần tử vốn đứng trong luồng bình thường</li></ul>
<p><strong>Câu 14.</strong> Khai báo nào ẩn phần tử nhưng VẪN GIỮ chỗ trống mà nó chiếm?</p>
<ul><li><strong>A.</strong> <code>display: none</code></li><li><strong>B.</strong> <code>overflow: hidden</code></li><li><strong>C.</strong> <code>visibility: hidden</code></li><li><strong>D.</strong> <code>position: hidden</code></li></ul>
<p><strong>Câu 15.</strong> Quy tắc nào căn giữa chữ trong mọi thẻ <code>p</code>?</p>
<ul><li><strong>A.</strong> <code>p { align: center; }</code></li><li><strong>B.</strong> <code>p { text-center: true; }</code></li><li><strong>C.</strong> <code>p { vertical-align: center; }</code></li><li><strong>D.</strong> <code>p { text-align: center; }</code></li></ul>
<p><strong>Câu 16.</strong> Selector nào chọn các mục thứ 2, 4, 6 của danh sách?</p>
<pre><code class="language-html">&lt;ul&gt;
  &lt;li&gt;1&lt;/li&gt;&lt;li&gt;2&lt;/li&gt;&lt;li&gt;3&lt;/li&gt;
  &lt;li&gt;4&lt;/li&gt;&lt;li&gt;5&lt;/li&gt;&lt;li&gt;6&lt;/li&gt;
&lt;/ul&gt;</code></pre>
<ul><li><strong>A.</strong> <code>li:nth-child(even)</code></li><li><strong>B.</strong> <code>li:nth-child(2n+1)</code></li><li><strong>C.</strong> <code>li:nth-child(3n)</code></li><li><strong>D.</strong> <code>li:last-child</code></li></ul>
<p><strong>Câu 17.</strong> <code>.bar { display: flex; }</code> chứa ba mục, <code>flex-direction</code> để mặc định. Khai báo nào trên <code>.bar</code> đẩy cả ba mục vào GIỮA theo chiều ngang?</p>
<ul><li><strong>A.</strong> <code>align-items: center</code></li><li><strong>B.</strong> <code>justify-content: center</code></li><li><strong>C.</strong> <code>text-align: center</code></li><li><strong>D.</strong> <code>align-content: center</code></li></ul>
<p><strong>Câu 18.</strong> Không có <code>gap</code>. Cột ở GIỮA rộng bao nhiêu?</p>
<pre><code class="language-css">.grid {
  display: grid;
  grid-template-columns: 1fr 2fr 1fr;
  width: 800px;
}</code></pre>
<ul><li><strong>A.</strong> 200px</li><li><strong>B.</strong> 267px</li><li><strong>C.</strong> 400px</li><li><strong>D.</strong> 533px</li></ul>
<h4>Đáp án và giải thích — che lại, làm xong rồi mới đọc</h4>
<p><strong>Câu 6 → C.</strong> <code>.card &gt; p</code> là selector con trực tiếp: chỉ <code>p</code> nằm ngay dưới <code>.card</code> (đoạn "One"). <code>.card p</code> (cách ra) là con cháu mọi cấp nên chọn cả "One" lẫn "Two" — phương án hấp dẫn nhất. <code>.card + p</code> chọn <code>p</code> đứng liền SAU thẻ <code>.card</code> (đoạn "Three"); <code>.card ~ p</code> chọn mọi <code>p</code> anh em đứng sau (cũng "Three"). <em>Xem lại: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-6-selector-specificity">bài 2.6 (selector + specificity)</a>.</em></p>
<p><strong>Câu 7 → D.</strong> Specificity (độ ưu tiên) tính theo (id, class, thẻ): <code>#home</code> = (1,0,0); <code>.link</code> = (0,1,0); <code>nav a</code> = (0,0,2); <code>a</code> = (0,0,1). Số id lớn nhất thắng ⇒ cam, KHÔNG phụ thuộc thứ tự viết. Bẫy: nghĩ "viết sau thì thắng" (ra xanh dương/xanh lá) — thứ tự chỉ để phân xử khi specificity BẰNG nhau. <em>Xem lại: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-6-selector-specificity">bài 2.6 (selector + specificity)</a>.</em></p>
<p><strong>Câu 8 → A.</strong> Mặc định là <code>content-box</code>: <code>width</code> chỉ là phần nội dung. Rộng thấy được = 200 + 20×2 (padding) + 5×2 (border) = 250px. 200px là quên padding và border; 230px quên border; 270px đã cộng cả margin (10×2) — nhưng margin nằm NGOÀI hộp, không tính vào bề rộng của hộp. <em>Xem lại: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-7-box-model">bài 2.7 (box model)</a>.</em></p>
<p><strong>Câu 9 → B.</strong> Với <code>font-size</code>, <code>em</code> lấy theo cỡ chữ của phần tử CHA (20px) ⇒ <code>p</code> có cỡ chữ 1.5×20 = 30px. Với mọi thuộc tính KHÁC (margin, padding, width…), <code>em</code> lấy theo cỡ chữ của CHÍNH phần tử ⇒ 2em = 2×30 = 60px. 40px là bẫy "em luôn theo cha" (2×20); 32px là 2rem (2×16). <em>Xem lại: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-8-don-vi-mau-nen">bài 2.8 (đơn vị + màu)</a>.</em></p>
<p><strong>Câu 10 → C.</strong> <code>vmin</code> = 1% của cạnh NHỎ hơn của viewport (700px) ⇒ 10vmin = 70px. <code>vmax</code> = 1% của cạnh LỚN hơn ⇒ 10vmax = 120px (đó là phương án A). <code>vw</code> = 1% bề rộng, <code>vh</code> = 1% chiều cao. <em>Xem lại: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-8-don-vi-mau-nen">bài 2.8 (đơn vị + màu)</a>.</em></p>
<p><strong>Câu 11 → D.</strong> <code>padding</code> = đệm bên trong, nằm giữa nội dung và viền (nền của phần tử tô cả vùng padding). <code>margin</code> là khoảng trống bên NGOÀI viền (cặp dễ nhầm nhất). <code>border-spacing</code> chỉ dùng cho khoảng cách giữa các ô của bảng; <code>gap</code> là khoảng cách giữa các phần tử con trong Flex/Grid. <em>Xem lại: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-7-box-model">bài 2.7 (box model)</a>.</em></p>
<p><strong>Câu 12 → A.</strong> <code>overflow: hidden</code> (hoặc <code>display: flow-root</code>, hoặc "clearfix" bằng <code>::after { content: ""; display: table; clear: both; }</code>) làm <code>.row</code> tạo một vùng định dạng riêng nên ôm được phần tử float bên trong. Phương án B hấp dẫn nhưng <code>clear</code> trên CHA chỉ đẩy chính cha xuống dưới float trước đó, không làm cha ôm con. C bỏ luôn float (mất bố cục); D vô tác dụng vì <code>static</code> là mặc định. <em>Xem lại: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-7-box-model">bài 2.7 (box model)</a>.</em></p>
<p><strong>Câu 13 → B.</strong> <code>absolute</code> bám vào tổ tiên GẦN NHẤT đã được định vị (<code>relative</code>, <code>absolute</code>, <code>fixed</code>, <code>sticky</code>); không có thì bám vào khung chứa ban đầu của trang. "Luôn từ viewport" là hành vi của <code>fixed</code>; "từ chỗ vốn đứng" là của <code>relative</code>. Mẹo thực tế: muốn con <code>absolute</code> bám vào cha, đặt cha <code>position: relative</code>. <em>Xem lại: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-9-vi-tri-hieu-ung">bài 2.9 (định vị + pseudo-class)</a>.</em></p>
<p><strong>Câu 14 → C.</strong> <code>visibility: hidden</code> làm phần tử vô hình nhưng vẫn chiếm chỗ. <code>display: none</code> bỏ hẳn phần tử khỏi bố cục (chỗ trống biến mất) — phương án hay bị chọn nhầm. <code>overflow: hidden</code> chỉ cắt phần tràn ra ngoài hộp; <code>position: hidden</code> không tồn tại. <em>Xem lại: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-7-box-model">bài 2.7 (box model)</a>.</em></p>
<p><strong>Câu 15 → D.</strong> Căn chữ theo chiều ngang dùng <code>text-align</code>. <code>align</code>, <code>text-center</code> không tồn tại; <code>vertical-align</code> là căn theo chiều dọc và <code>center</code> không phải giá trị hợp lệ của nó (giá trị đúng là <code>middle</code>). Lưu ý: <code>text-align</code> căn nội dung dòng bên trong hộp, không đẩy cả hộp ra giữa. <em>Xem lại: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-typography">bài 2.4 (video chữ & đơn vị)</a>.</em></p>
<p><strong>Câu 16 → A.</strong> <code>even</code> = các vị trí chẵn 2, 4, 6 (tương đương <code>2n</code>). <code>2n+1</code> = vị trí lẻ 1, 3, 5 (hấp dẫn vì cũng có "2n"); <code>3n</code> = 3, 6; <code>last-child</code> chỉ mục cuối (6). <em>Xem lại: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-9-vi-tri-hieu-ung">bài 2.9 (định vị + pseudo-class)</a>.</em></p>
<p><strong>Câu 17 → B.</strong> Trục chính mặc định của Flex là ngang (<code>row</code>), và <code>justify-content</code> căn các mục dọc theo TRỤC CHÍNH ⇒ <code>center</code> đưa cả nhóm vào giữa. <code>align-items</code> căn theo trục phụ (dọc, trong trường hợp này) — phương án hấp dẫn nhất; <code>text-align</code> chỉ căn chữ bên trong mỗi mục; <code>align-content</code> chỉ có tác dụng khi có nhiều dòng (<code>flex-wrap</code>). <em>Xem lại: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-10-flexbox">bài 2.10 (Flexbox)</a>.</em></p>
<p><strong>Câu 18 → C.</strong> Tổng số phần = 1+2+1 = 4; mỗi <code>fr</code> = 800/4 = 200px; cột giữa 2fr = 400px. 200px là một <code>fr</code> (cột bên); 267px = 800/3 (nhầm là 3 cột bằng nhau); 533px = 2/3 của 800 (quên cột thứ ba). <em>Xem lại: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-11-grid">bài 2.11 (Grid)</a>.</em></p>


<h4>Nhóm 3 — JavaScript (CLO3, MOOC 3): câu 19–24</h4>
<p><strong>Câu 19.</strong> Dòng mã dưới in ra gì?</p>
<pre><code class="language-javascript">console.log("5" + 3, "5" - 3);</code></pre>
<ul><li><strong>A.</strong> 8 2</li><li><strong>B.</strong> 53 53</li><li><strong>C.</strong> 8 53</li><li><strong>D.</strong> 53 2</li></ul>
<p><strong>Câu 20.</strong> Dòng mã dưới in ra gì? (<code>==</code> so sánh lỏng, <code>===</code> so sánh chặt)</p>
<pre><code class="language-javascript">console.log(0 == "", 0 === "", null == undefined, null === undefined);</code></pre>
<ul><li><strong>A.</strong> true false true false</li><li><strong>B.</strong> true true true false</li><li><strong>C.</strong> false false true false</li><li><strong>D.</strong> true false false false</li></ul>
<p><strong>Câu 21.</strong> Mã dưới in ra gì?</p>
<pre><code class="language-javascript">{
  let a = 1;
  var b = 2;
}
console.log(typeof a, b);</code></pre>
<ul><li><strong>A.</strong> 1 2</li><li><strong>B.</strong> undefined 2</li><li><strong>C.</strong> undefined undefined</li><li><strong>D.</strong> ReferenceError</li></ul>
<p><strong>Câu 22.</strong> Mã dưới in ra mảng và độ dài là gì?</p>
<pre><code class="language-javascript">const a = [10, 20, 30];
a.push(40);
a.pop();
a.shift();
console.log(a, a.length);</code></pre>
<ul><li><strong>A.</strong> [10, 20, 30] 3</li><li><strong>B.</strong> [20, 30, 40] 3</li><li><strong>C.</strong> [20, 30] 2</li><li><strong>D.</strong> [30] 1</li></ul>
<p><strong>Câu 23.</strong> Lệnh nào trả về phần tử ĐẦU TIÊN khớp với selector CSS <code>.card</code>?</p>
<ul><li><strong>A.</strong> <code>document.getElementById(".card")</code></li><li><strong>B.</strong> <code>document.getElementsByClassName(".card")</code></li><li><strong>C.</strong> <code>document.querySelectorAll(".card")</code></li><li><strong>D.</strong> <code>document.querySelector(".card")</code></li></ul>
<p><strong>Câu 24.</strong> Dòng nào đăng ký đúng để hàm <code>show</code> chạy khi người dùng bấm nút <code>btn</code>?</p>
<ul><li><strong>A.</strong> <code>btn.addEventListener("click", show);</code></li><li><strong>B.</strong> <code>btn.addEventListener("onclick", show);</code></li><li><strong>C.</strong> <code>btn.addEventListener("click", show());</code></li><li><strong>D.</strong> <code>btn.onclick("click", show);</code></li></ul>
<h4>Đáp án và giải thích — che lại, làm xong rồi mới đọc</h4>
<p><strong>Câu 19 → D.</strong> Toán tử <code>+</code> khi một vế là chuỗi sẽ NỐI chuỗi: "5" + 3 = "53". Toán tử <code>-</code> không có nghĩa nối chuỗi nên ép "5" thành số: 5 − 3 = 2. Output thật chạy bằng Node có ở phần dưới. <em>Xem lại: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-5-js-nen-tang">bài 3.5 (JS nền tảng)</a>.</em></p>
<p><strong>Câu 20 → A.</strong> <code>0 == ""</code>: so sánh lỏng ép chuỗi rỗng thành 0 ⇒ true. <code>0 === ""</code>: khác kiểu ⇒ false. <code>null == undefined</code> là trường hợp đặc biệt ⇒ true; <code>null === undefined</code> khác kiểu ⇒ false. Quy tắc làm bài và đi làm: dùng <code>===</code>. <em>Xem lại: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-5-js-nen-tang">bài 3.5 (JS nền tảng)</a>.</em></p>
<p><strong>Câu 21 → B.</strong> <code>let</code> có phạm vi KHỐI nên <code>a</code> không tồn tại bên ngoài <code>{ }</code>; còn <code>var</code> chỉ có phạm vi hàm nên <code>b</code> vẫn thấy được (= 2). <code>typeof</code> áp lên tên chưa khai báo KHÔNG ném lỗi mà trả "undefined" — vì thế đáp án không phải ReferenceError (phương án hấp dẫn nhất; chỉ <code>console.log(a)</code> trần mới ném lỗi). <em>Xem lại: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-5-js-nen-tang">bài 3.5 (JS nền tảng)</a>.</em></p>
<p><strong>Câu 22 → C.</strong> Đi từng bước: [10,20,30] → push(40): [10,20,30,40] → pop() bỏ phần tử CUỐI: [10,20,30] → shift() bỏ phần tử ĐẦU: [20,30]; length = 2. Nhớ cặp: push/pop làm ở cuối, shift/unshift làm ở đầu. (Node in dạng <code>[ 20, 30 ] 2</code>; console trình duyệt in hơi khác nhưng cùng nội dung.) <em>Xem lại: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-6-ham-mang-vong-lap">bài 3.6 (hàm, mảng)</a>.</em></p>
<p><strong>Câu 23 → D.</strong> <code>querySelector</code> nhận một selector CSS (có dấu chấm) và trả về phần tử khớp đầu tiên. <code>getElementById</code> nhận id KHÔNG có dấu #; <code>getElementsByClassName</code> nhận tên class KHÔNG có dấu chấm và trả về một tập; <code>querySelectorAll</code> trả về TẤT CẢ phần tử khớp (một NodeList — danh sách các phần tử, duyệt được như mảng), không phải phần tử đầu. <em>Xem lại: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-7-dom-api">bài 3.7 (DOM API)</a>.</em></p>
<p><strong>Câu 24 → A.</strong> Tên sự kiện là <code>"click"</code> (không có "on"), và ta truyền THAM CHIẾU hàm <code>show</code>. Phương án C hấp dẫn nhất: <code>show()</code> có ngoặc sẽ GỌI hàm ngay lúc đăng ký và truyền kết quả của nó đi, nên bấm nút sau đó chẳng chạy gì. <code>onclick</code> là thuộc tính để gán (<code>btn.onclick = show</code>), không phải hàm để gọi. <em>Xem lại: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-8-su-kien">bài 3.8 (sự kiện)</a>.</em></p>


<h4>Nhóm 4 — Responsive và Bootstrap (CLO4, MOOC 4): câu 25–28</h4>
<p><strong>Câu 25.</strong> Thẻ nào đặt trong <code>&lt;head&gt;</code> để trình duyệt điện thoại dùng bề rộng thật của thiết bị, giúp media query hoạt động đúng ý?</p>
<ul><li><strong>A.</strong> <code>&lt;meta name="responsive" content="true"&gt;</code></li><li><strong>B.</strong> <code>&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;</code></li><li><strong>C.</strong> <code>&lt;meta charset="UTF-8"&gt;</code></li><li><strong>D.</strong> <code>&lt;meta http-equiv="viewport" content="mobile"&gt;</code></li></ul>
<p><strong>Câu 26.</strong> Làm theo hướng mobile-first: CSS gốc dành cho điện thoại; các quy tắc thêm CHỈ áp dụng khi cửa sổ rộng từ 768px trở lên. Viết thế nào?</p>
<ul><li><strong>A.</strong> <code>@media (max-width: 768px) { … }</code></li><li><strong>B.</strong> <code>@media (width: 768px) { … }</code></li><li><strong>C.</strong> <code>@media (min-width: 768px) { … }</code></li><li><strong>D.</strong> <code>@media (min-height: 768px) { … }</code></li></ul>
<p><strong>Câu 27.</strong> Bootstrap 5, cửa sổ rộng 800px. Mỗi hàng hiện bao nhiêu cột như trên?</p>
<pre><code class="language-html">&lt;div class="row"&gt;
  &lt;!-- 6 cột giống nhau / 6 identical columns --&gt;
  &lt;div class="col-12 col-md-6 col-lg-4"&gt;…&lt;/div&gt;
&lt;/div&gt;</code></pre>
<ul><li><strong>A.</strong> 1</li><li><strong>B.</strong> 3</li><li><strong>C.</strong> 4</li><li><strong>D.</strong> 2</li></ul>
<p><strong>Câu 28.</strong> Ở Bootstrap 5, class nào làm ảnh co theo khung chứa (không bao giờ tràn ra ngoài)?</p>
<ul><li><strong>A.</strong> <code>img-fluid</code></li><li><strong>B.</strong> <code>img-responsive</code></li><li><strong>C.</strong> <code>image-fluid</code></li><li><strong>D.</strong> <code>responsive-img</code></li></ul>
<h4>Đáp án và giải thích — che lại, làm xong rồi mới đọc</h4>
<p><strong>Câu 25 → B.</strong> Thẻ <code>meta name="viewport"</code> với <code>width=device-width, initial-scale=1</code> là thẻ chuẩn. Thiếu nó, trình duyệt di động giả lập một màn hình rộng (khoảng 980px) rồi thu nhỏ cả trang lại, nên media query nhìn thấy "màn hình rộng". <code>charset</code> chỉ lo bảng mã ký tự; hai thẻ còn lại bịa tên. <em>Xem lại: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">bài 4.2 (viewport + media query)</a>.</em></p>
<p><strong>Câu 26 → C.</strong> Mobile-first dùng <code>min-width</code>: màn hình càng rộng thì càng thêm quy tắc. <code>max-width: 768px</code> là hướng desktop-first (áp dụng cho màn hình HẸP hơn hoặc bằng 768px) — phương án hay bị nhầm; <code>width: 768px</code> chỉ khớp đúng 768px; <code>min-height</code> xét chiều cao. <em>Xem lại: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">bài 4.2 (viewport + media query)</a>.</em></p>
<p><strong>Câu 27 → D.</strong> Mốc của Bootstrap 5: <code>md</code> từ 768px, <code>lg</code> từ 992px. Ở 800px đang trong dải <code>md</code> ⇒ <code>col-md-6</code> = 6/12 ⇒ 2 cột mỗi hàng. 1 cột là của màn hình nhỏ (<code>col-12</code>); 3 cột chỉ khi ≥ 992px (<code>col-lg-4</code> = 4/12). Số 4 là bẫy "thấy số 4 trong col-lg-4". <em>Xem lại: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-4-bootstrap">bài 4.4 (Bootstrap 5)</a>.</em></p>
<p><strong>Câu 28 → A.</strong> <code>img-fluid</code> (áp <code>max-width: 100%; height: auto</code>). <code>img-responsive</code> là tên cũ của Bootstrap 3 — phương án hấp dẫn với ai học tài liệu cũ; hai tên còn lại không tồn tại. Nếu không dùng Bootstrap, tự viết <code>img { max-width: 100%; height: auto; }</code>. <em>Xem lại: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-4-bootstrap">bài 4.4 (Bootstrap 5)</a>.</em></p>


<h4>Nhóm 5 — Bổ sung: form, hiệu ứng, z-index, vòng lặp, position, const, this (CLO2–CLO3): câu 29–35</h4>
<p>Nhóm này lấp những chủ đề có trong bản đồ mục 2 mà bốn nhóm đầu chưa phủ: kiểm tra form (3.9), pseudo-class/transition/z-index/position (2.9), vòng lặp/hàm (3.6), và hai bẫy JavaScript hay ra là <code>const</code> với mảng/đối tượng, <code>this</code> với <code>event.target</code>.</p>
<p><strong>Câu 29.</strong> Người dùng nhập mail là <code>abc</code> (không có @), phone là <code>0123456789</code>, rồi bấm nút Gửi. Điều gì xảy ra?</p>
<pre><code class="language-html">&lt;form id="f"&gt;
  &lt;input type="email" name="mail" required&gt;
  &lt;input name="phone" pattern="[0-9]{10}"&gt;
  &lt;button&gt;Gửi&lt;/button&gt;
&lt;/form&gt;
&lt;script&gt;
  f.addEventListener("submit", () =&gt; console.log("da gui"));
&lt;/script&gt;</code></pre>
<ul><li><strong>A.</strong> Form gửi đi, in "da gui", rồi trình duyệt mới báo lỗi ô mail</li><li><strong>B.</strong> Form gửi đi bình thường vì chưa có đoạn JS nào kiểm tra email</li><li><strong>C.</strong> Trình duyệt chặn lại và báo lỗi ở ô mail; sự kiện <code>submit</code> KHÔNG chạy nên không in gì</li><li><strong>D.</strong> Trình duyệt báo lỗi ở ô phone vì <code>pattern</code> thiếu <code>^</code> và <code>$</code></li></ul>
<p><strong>Câu 30.</strong> Người dùng rê chuột vào nút rồi bỏ chuột ra. Điều nào ĐÚNG?</p>
<pre><code class="language-css">.btn { background: gray; }
.btn:hover {
  background: blue;
  transition: background 0.4s;
}</code></pre>
<ul><li><strong>A.</strong> Màu đổi mượt (0.4s) cả khi rê vào lẫn khi bỏ ra</li><li><strong>B.</strong> Màu đổi tức thì cả hai lần, vì <code>background</code> không chạy được với <code>transition</code></li><li><strong>C.</strong> Màu chỉ bắt đầu đổi sau 0.4s kể từ lúc rê vào (độ trễ)</li><li><strong>D.</strong> Màu đổi mượt khi rê vào, nhưng khi bỏ chuột ra màu về xám ngay lập tức</li></ul>
<p><strong>Câu 31.</strong> Cả hai phần tử chưa đặt <code>position</code> (mặc định <code>static</code>) và đang chồng lên nhau. Hộp nào nằm TRÊN?</p>
<pre><code class="language-html">&lt;div class="a"&gt;A&lt;/div&gt;
&lt;div class="b"&gt;B&lt;/div&gt;
&lt;!-- .a và .b chồng lên nhau (margin âm), b viết sau a / .a and .b overlap (negative margin), b comes after a --&gt;
.a { z-index: 10; }
.b { z-index: 1; }</code></pre>
<ul><li><strong>A.</strong> <code>.a</code>, vì <code>z-index: 10</code> lớn hơn 1</li><li><strong>B.</strong> <code>.b</code>, vì <code>z-index</code> bị bỏ qua nên hộp viết sau nằm trên</li><li><strong>C.</strong> <code>.a</code>, vì hộp viết trước luôn nằm trên</li><li><strong>D.</strong> Không xác định: trình duyệt báo lỗi vì <code>z-index</code> dùng sai</li></ul>
<p><strong>Câu 32.</strong> Dòng <code>console.log</code> cuối in ra gì?</p>
<pre><code class="language-javascript">function total(arr) {
  let sum = 0;
  for (let i = 0; i &lt; arr.length; i++) {
    sum += arr[i];
  }
}
console.log(total([1, 2, 3]));</code></pre>
<ul><li><strong>A.</strong> undefined</li><li><strong>B.</strong> 6</li><li><strong>C.</strong> 3</li><li><strong>D.</strong> NaN</li></ul>
<p><strong>Câu 33.</strong> Thanh <code>.bar</code> nằm cách đầu trang 300px, trang dài. Với <code>top: 0</code>, khi người dùng cuộn xuống 500px, điều nào ĐÚNG?</p>
<ul><li><strong>A.</strong> <code>sticky</code> và <code>fixed</code> đều đứng yên ở mép trên ngay khi tải trang</li><li><strong>B.</strong> <code>fixed</code> trôi theo trang rồi mới dính lại; <code>sticky</code> luôn ở mép trên</li><li><strong>C.</strong> <code>sticky</code> trôi theo trang tới khi chạm mép trên rồi dính lại; <code>fixed</code> luôn bám mép trên khung nhìn và bị bỏ khỏi luồng</li><li><strong>D.</strong> Cả hai trôi theo trang và biến mất khỏi màn hình</li></ul>
<p><strong>Câu 34.</strong> Chạy từng dòng trên, điều nào ĐÚNG?</p>
<pre><code class="language-javascript">const list = [1, 2];
list.push(3);
console.log(list.length);
list = [9];</code></pre>
<ul><li><strong>A.</strong> Dòng <code>push</code> ném <code>TypeError</code> vì <code>list</code> là <code>const</code></li><li><strong>B.</strong> In ra 3, rồi dòng cuối ném <code>TypeError</code></li><li><strong>C.</strong> In ra 2, và dòng cuối gán <code>list</code> thành [9] thành công</li><li><strong>D.</strong> In ra 3, và dòng cuối gán <code>list</code> thành [9] thành công</li></ul>
<p><strong>Câu 35.</strong> Người dùng bấm vào chữ "Two". Dòng <code>console.log</code> in ra gì?</p>
<pre><code class="language-html">&lt;ul id="list"&gt;
  &lt;li id="item1"&gt;One&lt;/li&gt;
  &lt;li id="item2"&gt;Two&lt;/li&gt;
&lt;/ul&gt;
&lt;script&gt;
  list.addEventListener("click", function (e) {
    console.log(this.id, e.target.id);
  });
&lt;/script&gt;</code></pre>
<ul><li><strong>A.</strong> item2 list</li><li><strong>B.</strong> item2 item2</li><li><strong>C.</strong> list list</li><li><strong>D.</strong> list item2</li></ul>
<h4>Đáp án và giải thích — che lại, làm xong rồi mới đọc</h4>
<p><strong>Câu 29 → C.</strong> Kiểm tra có sẵn của HTML chạy TRƯỚC khi sự kiện <code>submit</code> được bắn: <code>required</code> chặn ô trống, <code>type="email"</code> chặn giá trị không có dạng email, <code>pattern</code> chặn giá trị không khớp. Có ô sai ⇒ trình duyệt hiện lời nhắc và dừng, <code>submit</code> không chạy (phương án A hấp dẫn vì tưởng kiểm tra đến sau). <code>pattern</code> tự khớp TOÀN BỘ giá trị nên không cần <code>^$</code>; "0123456789" đúng 10 chữ số nên ô phone hợp lệ (11 chữ số mới sai). Nếu form có <code>novalidate</code> thì mới bỏ qua các kiểm tra này. Kết quả theo mô hình luật HTML ở phần dưới. <em>Xem lại: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-9-validate-form">bài 3.9 (kiểm tra form)</a>.</em></p>
<p><strong>Câu 30 → D.</strong> Trình duyệt dùng <code>transition</code> của trạng thái ĐÍCH. Rê vào: trạng thái đích là <code>.btn:hover</code> có <code>transition: background 0.4s</code> ⇒ mượt. Bỏ ra: trạng thái đích là <code>.btn</code> KHÔNG có <code>transition</code> ⇒ đổi tức thì. Muốn mượt cả hai chiều, đặt <code>transition</code> trong <code>.btn</code> (phương án A hấp dẫn nhất). <code>background</code> animate được; độ trễ là thuộc tính <code>transition-delay</code>, ở đây bằng 0. <em>Xem lại: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-9-vi-tri-hieu-ung">bài 2.9 (định vị + pseudo-class)</a>.</em></p>
<p><strong>Câu 31 → B.</strong> <code>z-index</code> chỉ có tác dụng trên phần tử ĐÃ ĐỊNH VỊ (<code>position</code> khác <code>static</code>); với phần tử <code>static</code> nó bị bỏ qua (ngoại lệ: con trực tiếp của Flex/Grid), nên hai hộp xếp theo thứ tự trong HTML ⇒ <code>.b</code> nằm trên. Sửa: thêm <code>position: relative</code> cho <code>.a</code>, khi đó <code>.a</code> mới lên trên. Phương án A là bẫy "số lớn hơn thắng". CSS không báo lỗi khi <code>z-index</code> vô tác dụng. Kết quả theo mô hình luật CSS ở phần dưới. <em>Xem lại: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-9-vi-tri-hieu-ung">bài 2.9 (định vị + pseudo-class)</a>.</em></p>
<p><strong>Câu 32 → A.</strong> Vòng <code>for</code> cộng đúng (sum = 6) nhưng hàm KHÔNG có <code>return</code>, nên lời gọi <code>total(...)</code> cho giá trị <code>undefined</code>. Biến <code>sum</code> chỉ sống trong hàm. 6 là kết quả nếu thêm <code>return sum;</code> (phương án hấp dẫn nhất); 3 là <code>arr.length</code>; NaN không xảy ra vì <code>sum</code> bắt đầu từ 0. Chạy thật bằng Node: xem phần dưới. <em>Xem lại: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-6-ham-mang-vong-lap">bài 3.6 (hàm, mảng)</a>.</em></p>
<p><strong>Câu 33 → C.</strong> <code>fixed</code> bám khung nhìn: ở y = 0 ngay từ đầu, không đổi khi cuộn, và không còn chiếm chỗ trong luồng. <code>sticky</code> nằm trong luồng như bình thường (cách đỉnh 300px), trôi lên khi cuộn, tới khi chạm <code>top: 0</code> (sau khi cuộn 300px) thì dính lại ở 0 (trong giới hạn khối chứa cha). Phương án B đảo hai khái niệm. Số cụ thể theo mô hình luật CSS ở phần dưới. <em>Xem lại: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-9-vi-tri-hieu-ung">bài 2.9 (định vị + pseudo-class)</a>.</em></p>
<p><strong>Câu 34 → B.</strong> <code>const</code> cấm GÁN LẠI tên biến, không cấm ĐỔI NỘI DUNG của mảng/đối tượng nó trỏ tới: <code>list.push(3)</code> chạy bình thường (<code>length</code> = 3). Dòng <code>list = [9]</code> gán lại nên ném <code>TypeError: Assignment to constant variable.</code> Phương án A là bẫy "const = bất biến". Cần chống đổi cả nội dung thì dùng <code>Object.freeze</code> (nông). Chạy thật bằng Node: xem phần dưới. <em>Xem lại: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-5-js-nen-tang">bài 3.5 (JS nền tảng)</a>.</em></p>
<p><strong>Câu 35 → D.</strong> Bộ xử lý gắn ở <code>ul#list</code>. Trong hàm thường, <code>this</code> (cũng là <code>e.currentTarget</code>) là phần tử ĐANG giữ bộ xử lý ⇒ <code>list</code>. <code>e.target</code> là phần tử thật sự bị bấm ⇒ <code>item2</code>; sự kiện nổi bọt từ <code>li</code> lên <code>ul</code>. Phương án A đảo hai giá trị. Nếu viết hàm mũi tên <code>(e) =&gt; …</code> thì <code>this</code> KHÔNG còn là phần tử, nên hãy dùng <code>e.currentTarget</code>. Kiểm bằng mô phỏng nổi bọt (không phải DOM thật) và <code>EventTarget</code> thật của Node: xem phần dưới. <em>Xem lại: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-8-su-kien">bài 3.8 (sự kiện)</a>.</em></p>

<p>Đáp án nhóm này kiểm bằng <code>07-cau-bo-sung.mjs</code> (chạy bằng Node). Đọc nhãn từng đoạn: "chay that" là mã JavaScript chạy thật; "mo hinh" là mô hình luật HTML/CSS viết tay, chỉ để đối chiếu với giải thích, không thay trình duyệt thật.</p>
<div class="out">--- cau 29: form (mo hinh theo luat HTML, khong phai trinh duyet) ---
mail="abc" phone="0123456789" -&gt; chan, su kien submit KHONG chay (mail: type=email)
mail="" phone="0123456789" -&gt; chan, su kien submit KHONG chay (mail: required)
mail="a@b.vn" phone="01234567891" -&gt; chan, su kien submit KHONG chay (phone: pattern)
mail="a@b.vn" phone="0123456789" -&gt; hop le -&gt; su kien submit chay
--- cau 30: :hover va transition (mo hinh theo luat CSS) ---
re chuot vao  -&gt; trang thai dich .btn:hover, dung transition 0.4s =&gt; doi mau muot
bo chuot ra   -&gt; trang thai dich .btn, dung transition 0s =&gt; doi mau tuc thi
--- cau 31: z-index chi co tac dung tren phan tu da dinh vi (mo hinh theo luat CSS) ---
a {static, z-index 10}, b {static, z-index 1}, b viet sau: a &lt; b (ben phai = tren cung)
a {relative, z-index 10}, b {static, z-index 1}: b &lt; a (ben phai = tren cung)
--- cau 32: vong lap for va ham tra ve (chay that bang Node) ---
thieu return: total([1, 2, 3]) = undefined
co return:    total([1, 2, 3]) = 6
for (let i = 0; i &lt; 3; i++) -&gt; i lan luot la 0, 1, 2
--- cau 33: fixed so voi sticky (mo hinh theo luat CSS; thanh cach dau trang 300px, top: 0) ---
cuon   0px -&gt; sticky cach dinh khung nhin 300px | fixed cach 0px
cuon 200px -&gt; sticky cach dinh khung nhin 100px | fixed cach 0px
cuon 300px -&gt; sticky cach dinh khung nhin   0px | fixed cach 0px
cuon 500px -&gt; sticky cach dinh khung nhin   0px | fixed cach 0px
--- cau 34: const voi mang (chay that bang Node) ---
const list = [1, 2]; list.push(3); list.length = 3 -&gt; noi dung [1,2,3]
list = [9]  -&gt;  TypeError: Assignment to constant variable.
const obj = { n: 1 }; obj.n = 2; -&gt; obj.n = 2
--- cau 35: this va event.target ---
Node EventTarget that: function -&gt; this === e.currentTarget: true | arrow -&gt; this === el: false
mo phong noi bot: this.id = list, event.target.id = item2</div>
<h4>Sổ lỗi — mẫu một dòng</h4>
<table>
<thead><tr><th>Câu</th><th>Nhóm</th><th>Mình chọn</th><th>Đúng</th><th>Vì sao mình sai (một câu)</th><th>Bài cần học lại</th></tr></thead>
<tbody>
<tr><td>9</td><td>CSS</td><td>A (40px)</td><td>B (60px)</td><td>tưởng em luôn theo cỡ chữ của cha</td><td>2.8</td></tr>
</tbody></table>
<p>Cột "Vì sao sai" là cột quan trọng nhất. Sau ba lượt luyện bạn sẽ thấy nhiều dòng sai <em>cùng một lý do</em>; đó chính là lỗi tư duy cần sửa, chứ không phải 35 lỗi khác nhau.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — học thuộc đáp án thay vì lý do.</strong> Ngân hàng này chỉ có 35 câu; đề thật sẽ hỏi cùng ý theo cách khác (đổi số, đổi tên). Nếu bạn nhớ "câu 8 đáp án A" thì vô ích; nếu bạn nhớ "đề cho width, padding, border thì cộng cả hai bên" thì làm được mọi biến thể. Mỗi lần xong một câu, hãy tự đổi số (đổi padding thành 30px) và tính lại.</p></div>

<h3>6. Lịch ôn 7 ngày</h3>
<p>Mỗi ngày khoảng 1,5–2,5 giờ (tổng 14 giờ, bạn chỉnh được). Nguyên tắc: <strong>mỗi ngày một việc tay làm</strong> (chạy trang mẫu hoặc gõ lại một đoạn), không chỉ đọc. Dưới đây là kết quả của <code>04-ngan-sach-gio.mjs</code> phần lịch (bạn có thể sửa số giờ ở đầu tệp):</p>
<div class="out">Ngay 1: HTML: the, thuoc tinh, ngu nghia, bang, form - 1.5h
Ngay 2: CSS: selector, specificity, ke thua, !important - 2h
Ngay 3: CSS: box model, don vi, float/clear, position - 2h
Ngay 4: Flex, Grid, responsive, Bootstrap - 2h
Ngay 5: JS: cu phap, ep kieu, scope, mang - 2h
Ngay 6: JS: DOM, su kien, kiem tra form - 2h
Ngay 7: Thi thu 60 cau / 60 phut + chua sai - 2.5h
tong: 14 gio</div>
<table>
<thead><tr><th>Ngày</th><th>Học lại</th><th>Tự tay làm</th><th>Kiểm cuối ngày</th></tr></thead>
<tbody>
<tr><td>1</td><td>Bài 1.6–1.8 (thẻ, ngữ nghĩa, bảng, form, trợ năng)</td><td>Dựng lại một trang nhỏ gồm nav, main, bảng, form có label</td><td>Nhóm câu 1 (câu 1–5) + câu 29 (form); chạy <code>06-kiem-trang.mjs</code> trên trang vừa dựng</td></tr>
<tr><td>2</td><td>Bài 2.6 (selector, specificity, kế thừa)</td><td>Chạy trang 02; tự thêm một quy tắc <code>!important</code> và quan sát</td><td>Câu 6, 7, 16</td></tr>
<tr><td>3</td><td>Bài 2.7–2.9 (box model, đơn vị, float, position)</td><td>Chạy trang 01 và 03; đổi số rồi tính trước khi tải lại</td><td>Câu 8–15, 30, 31, 33</td></tr>
<tr><td>4</td><td>Bài 2.10–2.11, 4.2–4.4 (Flex, Grid, responsive, Bootstrap)</td><td>Chạy trang 05 và 06; kéo cửa sổ qua 576/768/992</td><td>Câu 17, 18, 25–28</td></tr>
<tr><td>5</td><td>Bài 3.5–3.6 (cú pháp, ép kiểu, scope, mảng)</td><td>Gõ các đoạn mã ở câu 19–22 vào Console, đoán trước kết quả</td><td>Câu 19–22, 32, 34</td></tr>
<tr><td>6</td><td>Bài 3.7–3.9 (DOM, sự kiện, form)</td><td>Chạy trang 04; thêm bộ xử lý thứ ba</td><td>Câu 23, 24, 35 + sổ lỗi cả tuần</td></tr>
<tr><td>7</td><td>Thi thử đủ 60 câu / 60 phút trong <a href="/exam?course=WED201c">Phòng thi WED201c</a></td><td>Làm bằng đồng hồ thật, không mở tài liệu</td><td>Ghi sổ lỗi; học lại đúng 3 dòng sai nhiều nhất</td></tr>
</tbody></table>
<p>Hai lưu ý khi chỉ còn ít ngày: (1) ngày 7 là <em>thi thử</em>, đừng nhồi kiến thức mới ngày hôm trước thi; (2) ngủ đủ ngày trước ngày thi vì câu "chạy trong đầu" đòi hỏi tỉnh táo hơn câu ghi nhớ. Về dụng cụ, giấy nháp, giờ giấc phòng thi: xem thông báo của trường, đừng đoán.</p>

<h3>Góc kẻ xấu: câu hỏi TE cũng là kiến thức bảo mật</h3>
<p>Bạn đã gặp ở câu 23 hai hàm chọn phần tử, và ở bài 3.7 sự khác nhau giữa <code>textContent</code> và <code>innerHTML</code>. Đó không chỉ là chuyện cú pháp. Nếu gán dữ liệu người dùng nhập (ví dụ bình luận) vào <code>innerHTML</code>, kẻ xấu có thể gửi vào một đoạn HTML chứa mã chạy trong trình duyệt của người khác — lỗi XSS (cross-site scripting, tấn công chèn mã vào trang). Năm 2005, "sâu Samy" trên mạng xã hội MySpace tự lan sang hồ sơ của những người xem trang bằng đúng kiểu lỗ hổng này. Cách phòng ở mức môn học: dùng <code>textContent</code> khi chỉ cần hiện chữ, và <strong>không bao giờ</strong> dựng HTML bằng cách nối chuỗi từ dữ liệu người dùng.</p>
<p>Một cảnh báo khác, không liên quan kỹ thuật: lời rao "bán đề thi, bán đáp án" là cách quen thuộc để lừa tiền hoặc lấy tài khoản học tập của người đang lo. Môn này học qua Coursera và bạn phải tuân thủ Coursera Code of Conduct; cách luyện an toàn nhất là Phòng thi chính thức và ngân hàng tự soạn như ở bài này.</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Ngoài 35 câu ở trên, bốn dạng sau xuất hiện đi xuất hiện lại. Mình đã kiểm đáp án bằng chương trình <code>07-cau-bo-sung.mjs</code> (chạy bằng Node):</p>
<div class="out">margin: 10px 20px 30px 40px  -&gt; top 10px, right 20px, bottom 30px, left 40px
margin: 10px 20px 30px       -&gt; top 10px, right 20px, bottom 30px, left 20px
margin: 10px 20px            -&gt; top 10px, right 20px, bottom 10px, left 20px
margin: 10px                 -&gt; top 10px, right 10px, bottom 10px, left 10px
html { font-size: 10px }  =&gt;  2.4rem = 24px, 1.6rem = 16px
const x = 1; x = 2;  -&gt;  TypeError: Assignment to constant variable.
typeof null, [], NaN, "5", 5n  -&gt; object object number string bigint</div>
<ol>
<li><strong>Viết tắt margin.</strong> <code>margin: 10px 20px 30px 40px</code> thì lề phải bằng bao nhiêu? → <strong>20px</strong>. Thứ tự là theo chiều kim đồng hồ: trên, phải, dưới, trái. Với hai giá trị (<code>10px 20px</code>): trên-dưới 10, trái-phải 20. Bẫy: nhớ nhầm thứ tự thành "trái trước". Cách nhớ: "TRouBLe" = Top, Right, Bottom, Left.</li>
<li><strong>rem phụ thuộc <code>html</code>.</strong> Nếu <code>html { font-size: 10px }</code> thì <code>2.4rem</code> bằng bao nhiêu? → <strong>24px</strong>. Bẫy: nghĩ rem theo cỡ chữ của thẻ cha như em.</li>
<li><strong>Gán lại hằng.</strong> <code>const x = 1; x = 2;</code> → ném <strong>TypeError</strong> (Assignment to constant variable). Bẫy: tưởng "x vẫn là 1 và không báo gì".</li>
<li><strong>typeof lạ.</strong> <code>typeof null</code> là <strong>"object"</strong>, <code>typeof []</code> cũng <strong>"object"</strong>, <code>typeof NaN</code> là <strong>"number"</strong>. Bẫy: "null thì phải là null". Đây là điểm lịch sử của JavaScript, cứ nhớ như một sự kiện.</li>
</ol>
<p><strong>Dạng gần PE (để chuẩn bị, mình không khẳng định đề PE luôn có):</strong> "Dựng form đăng ký gồm họ tên, email, số điện thoại, nút gửi; mỗi ô có <code>label</code> nối đúng; trang xem được trên điện thoại." Điểm hay mất: <code>label for</code> không khớp <code>id</code>, quên <code>type="email"</code>, quên thẻ <code>meta viewport</code>, đường dẫn tệp CSS sai chữ hoa/chữ thường. Chi tiết quy trình 120 phút ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d6-2-on-pe">bài T.2</a>.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Ở FPT Software hay bất kỳ công ty nào, kiến thức TE chính là "từ vựng chung" của team. Khi reviewer ghi nhận xét "đây là bẫy specificity" hay "dùng === nhé", bạn phải hiểu ngay mà không tra. Thực tế có ba lớp bảo vệ để những bẫy này không lọt vào sản phẩm: (1) <strong>linter</strong> (công cụ soi mã tự động) như ESLint — có sẵn quy tắc <code>eqeqeq</code> bắt dùng <code>===</code>, <code>no-var</code>, <code>prefer-const</code> — và Stylelint cho CSS; (2) <strong>code review</strong> trên pull request; (3) kiểm thử thủ công trên điện thoại thật hoặc chế độ thiết bị của DevTools. Hai bẫy JavaScript hay gặp ở cả bài thi lẫn code review là: <code>const</code> chỉ cấm gán lại tên, còn <code>const list = []; list.push(1)</code> vẫn chạy (câu 34; ESLint có <code>prefer-const</code> nhưng không cấm đổi nội dung); và <code>this</code> so với <code>event.target</code> trong bộ xử lý sự kiện (câu 35), cơ sở của kỹ thuật "gắn một bộ xử lý ở cha cho cả danh sách con".</p>
<div class="note-ct">Web cuongthai.com viết bằng Next.js (React) nên bạn gần như không gõ HTML thuần, nhưng trình duyệt vẫn nhận HTML/CSS/JS: lỗi "viền co lại vì float", "nút không đổi màu vì độ ưu tiên", hay "ảnh tràn màn hình điện thoại" vẫn đúng y như bài này. React chỉ đổi cách bạn <em>sinh ra</em> HTML, không đổi luật của trình duyệt.</div>
<p>Ở đồ án nhóm SWP391, khi hợp nhất CSS của năm người, xung đột thường là hai quy tắc cùng chọn một phần tử với specificity khác nhau; người hiểu bảng "cặp dễ nhầm" sửa trong năm phút, người không hiểu thêm <code>!important</code> để "ép" rồi sinh ra bug mới.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Specificity là gì và vì sao tránh !important?"</strong> — Trả lời: specificity là cách trình duyệt chọn quy tắc thắng khi nhiều quy tắc cùng nhắm một phần tử; so theo (id, class, thẻ), đồng hạng thì quy tắc viết sau thắng. <code>!important</code> vượt qua cơ chế này nên các quy tắc sau đó cũng phải dùng <code>!important</code> để đè lại, mã dần khó sửa.</li>
<li><strong>"Khác nhau giữa == và === trong JavaScript?"</strong> — Trả lời: == ép kiểu rồi mới so (<code>0 == ""</code> là true), === so cả kiểu (<code>0 === ""</code> là false). Mặc định dùng ===.</li>
<li><strong>"Làm sao để trang hiển thị tốt trên điện thoại?"</strong> — Trả lời: thẻ meta viewport, bố cục mobile-first với media query <code>min-width</code>, ảnh <code>max-width: 100%</code>, đơn vị tương đối, và kiểm tra trong DevTools chế độ thiết bị rồi trên máy thật.</li>
</ul>

<h3>Liên kết với các khoá khác</h3>
<p>Phần nền này bạn đã học ở khoá Nền tảng Lập trình Web: <a href="/courses/web-foundations/learn?lessonSlug=wf-3-2-box-model">bài 3.2 (mô hình hộp)</a> và <a href="/courses/web-foundations/learn?lessonSlug=wf-3-1-css-basics">bài 3.1 (bộ chọn, cascade, kế thừa)</a> — ở đây mình đi theo dạng câu hỏi của đề. Muốn học sâu hơn: <a href="/courses/web-foundations/learn?lessonSlug=wf-3-5-responsive">bài 3.5 (responsive)</a> và <a href="/courses/web-foundations/learn?lessonSlug=wf-4-5-dom-events">bài 4.5 (DOM và sự kiện)</a> — học xong, hãy quay lại câu 35 và tự giải thích vì sao <code>this</code> và <code>event.target</code> khác nhau. Vì đề và tài liệu bằng tiếng Anh, khoá <a href="/courses/tieng-anh-ky-thuat-di-lam">Technical English at Work</a> giúp đọc thuật ngữ nhanh hơn. Học xong WED201c, bạn đi tiếp <a href="/academy/courses/front-end-web-development-with-react">FER202</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo thư mục <code>on-te</code>, chép trang 01 và 02 vào, mở bằng trình duyệt; ghi ra giấy giá trị mà bạn <em>dự đoán</em> cho từng dòng số, rồi so với kết quả thật.</li>
<li>Làm nhóm 2 (câu 6–18) trong 13 phút, che đáp án. Ghi sổ lỗi cho mỗi câu sai: chọn gì, đúng là gì, vì sao sai.</li>
<li>Mở trang 04, bấm nút, đối chiếu thứ tự ba dòng với mô phỏng ở Bước 4. Rồi thử bỏ dấu <code>//</code> ở dòng bẫy.</li>
<li>Vào <a href="/exam?course=WED201c">Phòng thi WED201c</a>, làm thử vài câu và ghi lại câu đầu tiên bạn thấy "quen mà không chắc".</li>
</ol><p><strong>Đạt khi:</strong> Console/khung log của trang 04 in đúng thứ tự <code>btn nhan click</code> → <code>show() chay</code> → <code>outer (cha) nhan click</code>, và sổ lỗi có ít nhất một dòng cho mỗi câu bạn làm sai (có cột "vì sao sai").</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">TE — Theoretical Exam (thi lý thuyết)</span><span class="v">60 câu trắc nghiệm trong 60 phút, 50% điểm thi cuối kỳ.</span></div>
<div class="kv"><span class="k">PE — Practical Exam (thi thực hành)</span><span class="v">01 bài thực hành 120 phút, 50% điểm thi cuối kỳ.</span></div>
<div class="kv"><span class="k">CLO — Course Learning Outcome (chuẩn đầu ra môn)</span><span class="v">Năm mục tiêu của môn; CLO1–4 là phạm vi TE.</span></div>
<div class="kv"><span class="k">distractor (phương án gây nhiễu)</span><span class="v">Đáp án sai được viết cho nghe quen tai, để dụ người đọc vội.</span></div>
<div class="kv"><span class="k">specificity (độ ưu tiên của selector)</span><span class="v">Bộ ba (id, class, thẻ) quyết định quy tắc CSS nào thắng.</span></div>
<div class="kv"><span class="k">box model (mô hình hộp)</span><span class="v">Nội dung + padding + border + margin của một phần tử.</span></div>
<div class="kv"><span class="k">viewport (khung nhìn)</span><span class="v">Vùng hiển thị trang trên màn hình; vmin/vmax lấy theo cạnh của nó.</span></div>
<div class="kv"><span class="k">bubbling (nổi bọt)</span><span class="v">Sự kiện đi từ phần tử bị bấm ra các phần tử cha.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>TE là 60 câu trong 60 phút, chiếm 50% điểm thi cuối kỳ, và phải đạt từ 4 trở lên — nó không phải bài để cầu may.</li>
<li>Ôn theo bản đồ: "cặp dễ nhầm" trước, rồi bốn dạng đã kiểm (đơn vị CSS, padding, selector căn giữa thẻ p, text-align), rồi các dòng "rất có thể" (thẻ HTML, float/clear, sự kiện JS, box model còn lại), rồi câu đọc mã JS, cuối cùng responsive.</li>
<li>Đọc câu hỏi, tự nghĩ đáp án rồi mới nhìn phương án; gạch tên bịa; soi cặp gần giống; chạy trong đầu; tính bằng số.</li>
<li>Specificity thắng thứ tự viết; padding ở trong viền, margin ở ngoài; em và rem khác nhau; min-width là mobile-first.</li>
<li>Học bằng thấy: chạy sáu trang mẫu, mở DevTools, rồi mới làm câu mẫu và ghi sổ lỗi.</li>
<li>Bảy ngày: bốn ngày CSS và HTML, hai ngày JavaScript, ngày cuối thi thử đủ 60 câu / 60 phút ở Phòng thi.</li>
</ul>
<p>📌 Đọc thêm và tra cứu:</p>
<a class="link-card" href="https://www.coursera.org/specializations/web-design" target="_blank" rel="noopener"><span class="lc-ico">🎓</span><span class="lc-body"><span class="lc-title">Coursera — Web Design for Everybody</span><span class="lc-sub">Chuyên đề gốc của môn; xem đề cương từng MOOC để biết đầu ra mỗi module.</span></span></a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/CSS/Specificity" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">MDN — Specificity</span><span class="lc-sub">Cách tính độ ưu tiên chính thức, có ví dụ để tự thử.</span></span></a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_box_model" target="_blank" rel="noopener"><span class="lc-ico">📦</span><span class="lc-body"><span class="lc-title">MDN — The box model</span><span class="lc-sub">Hình minh hoạ content, padding, border, margin và box-sizing.</span></span></a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML" target="_blank" rel="noopener"><span class="lc-ico">🛡️</span><span class="lc-body"><span class="lc-title">MDN — Element.innerHTML</span><span class="lc-sub">Có mục cân nhắc bảo mật: vì sao không gán dữ liệu người dùng vào innerHTML.</span></span></a>
<a class="link-card" href="https://getbootstrap.com/docs/5.3/layout/breakpoints/" target="_blank" rel="noopener"><span class="lc-ico">📐</span><span class="lc-body"><span class="lc-title">Bootstrap 5.3 — Breakpoints</span><span class="lc-sub">Bảng mốc sm/md/lg/xl/xxl, dùng để đối chiếu câu 27.</span></span></a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTML/Element" target="_blank" rel="noopener"><span class="lc-ico">🏷️</span><span class="lc-body"><span class="lc-title">MDN — HTML elements reference</span><span class="lc-sub">Tra thẻ nào làm gì, có phải phần tử rỗng không, thuộc tính nào hợp lệ.</span></span></a>
</div>
`,
    },
    {
      title: "T.2 — PE exam: what the 120-minute practical asks and how to work it|||T.2 — Thi PE: bài thực hành 120 phút hỏi gì và làm thế nào",
      slug: "wed201c-d6-2-on-pe",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Quy trình làm bài PE 120 phút: dạng đề, chia giờ, khung HTML/CSS dựng nhanh, checklist tự chấm và ba lỗi mất điểm hay gặp, kèm chương trình tự kiểm chạy thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">WED201c · Exam prep · Lesson T.2 · PE (Practical Exam) · review of MOOC 1–5 · CLO1–CLO5</span>
<h2>The PE is 120 minutes to build a working page: know what the task looks like, split the time, use a quick-start skeleton, self-mark with a checklist, and avoid the three silliest ways to lose marks</h2>
<p class="lead">This lesson teaches no new material. It gathers what you learned in Chapters 1–5 into a <strong>working procedure</strong> for the practical exam. When you finish you have: a 120-minute time table, an HTML/CSS skeleton you can retype in minutes, a checklist, and a small program that checks your own work before you hand it in.</p>

<p>This part corresponds to <strong>MOOC 5 – Capstone, sessions 10–12, CLO5, and the offline review session</strong>, and it touches every CLO (Course Learning Outcome): CLO1 HTML5, CLO2 CSS3, CLO3 JavaScript, CLO4 responsive, CLO5 putting it all together. The TE (theory exam) is covered in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d6-1-on-te">lesson T.1</a>; this lesson handles the other half of your mark.</p>
<div class="callout warn">I do <strong>not</strong> know the PE paper of the sitting you will take, and I do not copy real exam tasks. What is verified from the FLM syllabus: the PE is <strong>01 practical assignment, 120 minutes, 50%</strong>, and you need PE ≥ 4. What I could <em>not</em> verify is the content of each task and the detailed marking scheme. So wherever this lesson says "commonly seen" or "my checklist", it is to <strong>prepare you for several possibilities</strong>, not a promise that "the exam always has X". Always read the real task and the exam-room rules carefully.</div>

<h3>1. What the PE is, and why it differs from the TE</h3>
<p>Think of the driving licence test: the TE is the <em>theory</em> part (look at road signs, choose an answer). The PE is the <em>practical driving</em> part: you sit in a real car. Nobody marks how well you know the rules — they mark whether the car stays in lane. The PE is the same: the marker opens your product and looks at it.</p>
<table>
<thead><tr><th>Verified facts (FLM syllabus)</th><th>Value</th></tr></thead>
<tbody>
<tr><td>Format</td><td>01 practical assignment, 120 minutes</td></tr>
<tr><td>Weight</td><td>50% of the final exam; FE (Final Exam score) = (TE + PE) / 2</td></tr>
<tr><td>To pass</td><td>TE ≥ 4 <strong>and</strong> PE ≥ 4 <strong>and</strong> FR ≥ 5 (scale of 10)</td></tr>
<tr><td>What FR is</td><td>FR (Final Result) = min(10, FE + Bonus); Bonus is 1 point if you finish every MOOC before the deadline</td></tr>
<tr><td>Not verified</td><td>content of each task, marking scheme per item, whether notes or internet are allowed</td></tr>
</tbody></table>
<p>The key consequence: a PE below 4 fails you even with a high TE. And because the paper asks you to <em>produce something</em>, the two most common failures are not about knowledge: <strong>running out of time with nothing working</strong> and <strong>submitting the wrong thing</strong>.</p>

<h3>2. Task types: prepare for five kinds of requirement</h3>
<p>The course goal is "build a site" (CLO1–CLO5), so a practical task is likely to give you a <strong>mock-up (a drawing of the interface)</strong> or a written description, and you build the matching page. Here are five kinds of requirement that commonly appear in this kind of task, with the lesson to revise each from:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layout</span><span class="lz-v">header / nav / main / footer, blocks in a row or a grid. Tools: Flexbox, Grid — see <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-10-flexbox">lesson 2.10</a>, <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-11-grid">lesson 2.11</a>.</span></div>
<div class="lz-layer"><span class="lz-k">Table</span><span class="lz-v">price list, timetable: caption, thead/tbody, th scope. See <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-7-anh-lien-ket-bang">lesson 1.7</a>.</span></div>
<div class="lz-layer"><span class="lz-k">Form</span><span class="lz-v">label + input, required, type email/tel/number. See <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-9-validate-form">lesson 3.9</a>.</span></div>
<div class="lz-layer"><span class="lz-k">Responsive</span><span class="lz-v">meta viewport + at least one media query. See <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">lesson 4.2</a>.</span></div>
<div class="lz-layer"><span class="lz-k">A little JavaScript</span><span class="lz-v">catch an event, check a form, change content through the DOM. See <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-7-dom-api">lesson 3.7</a>.</span></div>
</div>
<p>A real situation: in the SWP391 team project, your lecturer also hands you a wireframe (a rough sketch of the interface) and asks you to build exactly that. The PE is the solo version, in 120 minutes.</p>

<h3>3. The 120-minute procedure: split the time before you type</h3>
<p>Students rarely fail because they do not know <code>flex</code>. They fail because they spend 70 minutes on one beautiful header and have no time left for the form. Golden rule: <strong>build the smallest working version that meets every requirement first; make it pretty later.</strong></p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read the task + create the skeleton</span><span class="lz-d">Turn the task into a list; create the folder and 3 files.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">HTML with full content</span><span class="lz-d">Semantics, images, table, form. No polishing yet.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">CSS layout + look</span><span class="lz-d">Layout first, colours and type after.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">JavaScript</span><span class="lz-d">Only what the task asks. The simplest version that works.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Responsive + check + package</span><span class="lz-d">Viewport, media query, run the checklist, submit the right files.</span></div>
</div>
<p>Below is a program that prints the time table. The minutes are <strong>my suggestion</strong>, not a school rule; edit the <code>plan</code> array to match the real task (for example, raise the JS time for a JavaScript-heavy task). Run it with <code>node 04-ke-hoach-gio.mjs</code>:</p>
<pre><code class="language-javascript">// Kế hoạch 120 phút cho PE: chia phút theo hạng mục, in giờ bắt đầu–kết thúc và mốc "cắt".
// Sửa mảng plan nếu đề của bạn nặng phần khác. Tổng phút phải = 120.
const TONG = 120;
const plan = [
  { viec: 'Đọc đề, liệt kê yêu cầu, tạo khung thư mục', phut: 10, cat: 'không cắt được' },
  { viec: 'HTML: dựng đủ nội dung + ảnh + bảng + form', phut: 25, cat: 'bỏ phần phụ, giữ mọi yêu cầu có điểm' },
  { viec: 'CSS: bố cục + giao diện giống ảnh mẫu', phut: 30, cat: 'bỏ chi tiết trang trí (bóng, bo góc)' },
  { viec: 'JavaScript: phần đề yêu cầu', phut: 15, cat: 'làm bản đơn giản nhất chạy được' },
  { viec: 'Responsive: viewport + 1–2 media query', phut: 15, cat: 'giữ 1 breakpoint' },
  { viec: 'Kiểm: validator, đường dẫn, đóng gói', phut: 15, cat: 'không cắt được' },
  { viec: 'Đệm (sự cố, quay lại sửa)', phut: 10, cat: 'dùng khi cần' },
];
const tong = plan.reduce((s, p) =&gt; s + p.phut, 0);
if (tong !== TONG) throw new Error('Tổng ' + tong + ' khác ' + TONG);
const mmss = (p) =&gt; String(Math.floor(p / 60)) + 'h' + String(p % 60).padStart(2, '0');
let t = 0;
for (const p of plan) {
  console.log(mmss(t) + '–' + mmss(t + p.phut) + '  ' + String(p.phut).padStart(3) + ' phút  ' + p.viec + '  [khi trễ: ' + p.cat + ']');
  t += p.phut;
}
console.log('Tổng: ' + tong + ' phút. Mốc cứng: đến 1h30 phải có bản chạy được đủ yêu cầu chính.');</code></pre>
<div class="out">0h00–0h10   10 phút  Đọc đề, liệt kê yêu cầu, tạo khung thư mục  [khi trễ: không cắt được]
0h10–0h35   25 phút  HTML: dựng đủ nội dung + ảnh + bảng + form  [khi trễ: bỏ phần phụ, giữ mọi yêu cầu có điểm]
0h35–1h05   30 phút  CSS: bố cục + giao diện giống ảnh mẫu  [khi trễ: bỏ chi tiết trang trí (bóng, bo góc)]
1h05–1h20   15 phút  JavaScript: phần đề yêu cầu  [khi trễ: làm bản đơn giản nhất chạy được]
1h20–1h35   15 phút  Responsive: viewport + 1–2 media query  [khi trễ: giữ 1 breakpoint]
1h35–1h50   15 phút  Kiểm: validator, đường dẫn, đóng gói  [khi trễ: không cắt được]
1h50–2h00   10 phút  Đệm (sự cố, quay lại sửa)  [khi trễ: dùng khi cần]
Tổng: 120 phút. Mốc cứng: đến 1h30 phải có bản chạy được đủ yêu cầu chính.</div>
<p>Remember two things from the table: (1) two items you <em>cannot cut</em> are reading the task and the final check; (2) a <strong>hard milestone at 1h30</strong> — by then you must have a version that meets the main requirements. If CSS is not done at 1h00, you are already late: drop decoration and move to JS now.</p>
<div class="callout ok">Time tip: set a phone timer (if allowed) or write the start time in the corner of your scratch paper. Each time a step finishes, write the finish time. When you see which step you are late on, you know what to cut from the "when late" column.</div>

<h3>4. The first ten minutes: turn the task into a checklist</h3>
<p>Read the task <strong>twice</strong>; on the second read, underline every verb with a pen: "create", "display", "validate", "when the screen is smaller than…". Each verb is a thing that may carry marks. Copy them into a three-column table on scratch paper:</p>
<table>
<thead><tr><th>Requirement (quoted from the task)</th><th>Built with</th><th>Done?</th></tr></thead>
<tbody>
<tr><td>Navigation menu with 3 items</td><td>nav + 3 a tags, #id anchors</td><td>☐</td></tr>
<tr><td>Price table with 3 columns</td><td>table, caption, thead/tbody</td><td>☐</td></tr>
<tr><td>Booking form, validate the phone number</td><td>label for + input; JS regex</td><td>☐</td></tr>
<tr><td>Small screen: 1 column</td><td>viewport + media query</td><td>☐</td></tr>
</tbody></table>
<p>This table does two jobs: you do not forget any requirement, and at minute 100 you look at it to see what is still missing. Then create the folder at once, <strong>with lowercase names, no spaces, no Vietnamese accents</strong>: <code>index.html</code>, <code>css/style.css</code>, <code>js/main.js</code>, <code>img/</code>. (This structure was taught in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-3-pha-code">lesson 5.3</a>.)</p>

<h3>5. The quick-start skeleton: retype it in minutes</h3>
<p>You should be able to type the HTML skeleton below <em>without looking</em>. Every line has a reason; leave one out and a group of marks may go:</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Tên trang theo đề bài&lt;/title&gt;
  &lt;link rel="stylesheet" href="01-khung.css"&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;header class="site-header"&gt;
    &lt;h1&gt;Tên site&lt;/h1&gt;
    &lt;nav aria-label="Menu chính"&gt;
      &lt;a href="#gioi-thieu"&gt;Giới thiệu&lt;/a&gt;
      &lt;a href="#bang-gia"&gt;Bảng giá&lt;/a&gt;
      &lt;a href="#lien-he"&gt;Liên hệ&lt;/a&gt;
    &lt;/nav&gt;
  &lt;/header&gt;
  &lt;main&gt;
    &lt;section id="gioi-thieu"&gt;&lt;h2&gt;Giới thiệu&lt;/h2&gt;&lt;p&gt;Nội dung…&lt;/p&gt;&lt;/section&gt;
    &lt;section id="bang-gia"&gt;&lt;h2&gt;Bảng giá&lt;/h2&gt;&lt;p&gt;Nội dung…&lt;/p&gt;&lt;/section&gt;
    &lt;section id="lien-he"&gt;&lt;h2&gt;Liên hệ&lt;/h2&gt;&lt;p&gt;Nội dung…&lt;/p&gt;&lt;/section&gt;
  &lt;/main&gt;
  &lt;footer&gt;&lt;p&gt;&amp;copy; 2026 Tên site&lt;/p&gt;&lt;/footer&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<div class="kv-grid">
<div class="kv"><span class="k">&lt;!DOCTYPE html&gt;</span><span class="v">tells the browser to use modern HTML and avoid "quirks mode" (old-compatibility mode)</span></div>
<div class="kv"><span class="k">lang="vi"</span><span class="v">declares the page language; screen readers and translation tools need it</span></div>
<div class="kv"><span class="k">meta charset</span><span class="v">so accented letters do not turn into strange characters</span></div>
<div class="kv"><span class="k">meta viewport</span><span class="v">makes a phone use its real width; without it media queries are nearly useless on real devices</span></div>
<div class="kv"><span class="k">title</span><span class="v">the tab name; the validator reports an error if it is missing</span></div>
<div class="kv"><span class="k">nav aria-label</span><span class="v">labels the navigation region for better accessibility</span></div>
</div>
<p>The matching CSS skeleton. The first three rules (<code>box-sizing</code>, <code>body</code>, <code>img</code>) are in almost every tidy submission:</p>
<pre><code class="language-css">/* khung CSS dựng nhanh: gõ được trong vài phút */
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font-family: Arial, Helvetica, sans-serif; line-height: 1.5; color: #222; }
img { max-width: 100%; height: auto; display: block; }
.site-header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 12px 16px; background: #3b2a20; color: #fff; }
.site-header h1 { margin: 0; font-size: 1.4rem; }
.site-header a { color: #fff; margin-right: 12px; }
main { max-width: 960px; margin: 0 auto; padding: 16px; }
section { margin-bottom: 24px; }
footer { padding: 12px 16px; text-align: center; background: #eee; }</code></pre>
<p>Why <code>img { max-width: 100%; height: auto; }</code>? An image wider than its column overflows and causes a horizontal scrollbar on phones; these two lines let it shrink with the column and keep its proportions (see <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-7-box-model">lesson 2.7</a> for <code>box-sizing</code>). Why <code>flex-wrap: wrap</code> on the header? So the menu drops to a new line on narrow screens instead of overflowing.</p>

<h3>6. Building from a mock-up: how to "read" an interface drawing</h3>
<p>When you get a mock-up, do not look at colours first. Do four things in this order:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Draw the rectangles</div><div class="lz-nsub">With a pen, box each block: header, hero, card list, table, form, footer. Name each block with a semantic tag.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Ask: a row or a grid?</div><div class="lz-nsub">One horizontal row (menu) → Flexbox. Equal cards split into columns (menu items) → Grid.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Build the HTML block by block</div><div class="lz-nsub">No CSS yet. Open the browser: an ugly page with all the content is the right direction.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">CSS layout, then colours</div><div class="lz-nsub">Spacing and position make a page "look like the mock-up" more than fine-tuned colours do.</div></div></div>
</div>
<p>Below is the core of a complete sample page (a coffee shop with a header, a grid menu, a price table and a booking form). The full page is in <code>chay/wed201c-d6-2-on-pe/02-de-mau/index.html</code>. First the table and the form:</p>
<pre><code class="language-html">      &lt;table&gt;
        &lt;caption&gt;Giá theo cỡ ly (đồng)&lt;/caption&gt;
        &lt;thead&gt;&lt;tr&gt;&lt;th scope="col"&gt;Món&lt;/th&gt;&lt;th scope="col"&gt;Cỡ vừa&lt;/th&gt;&lt;th scope="col"&gt;Cỡ lớn&lt;/th&gt;&lt;/tr&gt;&lt;/thead&gt;
        &lt;tbody&gt;
          &lt;tr&gt;&lt;th scope="row"&gt;Cà phê sữa đá&lt;/th&gt;&lt;td&gt;29000&lt;/td&gt;&lt;td&gt;35000&lt;/td&gt;&lt;/tr&gt;
          &lt;tr&gt;&lt;th scope="row"&gt;Cà phê đen&lt;/th&gt;&lt;td&gt;25000&lt;/td&gt;&lt;td&gt;30000&lt;/td&gt;&lt;/tr&gt;
          &lt;tr&gt;&lt;th scope="row"&gt;Bạc xỉu&lt;/th&gt;&lt;td&gt;32000&lt;/td&gt;&lt;td&gt;38000&lt;/td&gt;&lt;/tr&gt;
          &lt;tr&gt;&lt;th scope="row"&gt;Trà đào&lt;/th&gt;&lt;td&gt;35000&lt;/td&gt;&lt;td&gt;42000&lt;/td&gt;&lt;/tr&gt;
        &lt;/tbody&gt;
      &lt;/table&gt;
    &lt;/section&gt;

    &lt;section id="dat-ban"&gt;
      &lt;h2&gt;Đặt bàn&lt;/h2&gt;
      &lt;form id="booking" novalidate&gt;
        &lt;p&gt;&lt;label for="ten"&gt;Họ và tên&lt;/label&gt;&lt;input id="ten" name="ten" type="text" required minlength="2"&gt;&lt;/p&gt;
        &lt;p&gt;&lt;label for="sdt"&gt;Số điện thoại&lt;/label&gt;&lt;input id="sdt" name="sdt" type="tel" required&gt;&lt;/p&gt;
        &lt;p&gt;&lt;label for="khach"&gt;Số khách (1–10)&lt;/label&gt;&lt;input id="khach" name="khach" type="number" min="1" max="10" value="2" required&gt;&lt;/p&gt;
        &lt;p&gt;&lt;button type="submit"&gt;Gửi đặt bàn&lt;/button&gt;&lt;/p&gt;
        &lt;p id="ket-qua" role="status"&gt;&lt;/p&gt;
      &lt;/form&gt;
    &lt;/section&gt;</code></pre>
<p>Notice that each <code>label for="ten"</code> matches an <code>id="ten"</code> (clicking the text selects the input), and the table has a <code>caption</code> and <code>th scope</code>. These are small details a marker sees at once. A note on <code>novalidate</code>: I added it because this page validates through JS. <strong>If the task asks for HTML5 validation, do not add it</strong> — otherwise the browser ignores <code>required</code> and <code>min/max</code> (see <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-9-validate-form">lesson 3.9</a>).</p>
<p>Mobile-first grid layout: write for the phone first (1 column), then widen with <code>min-width</code>:</p>
<pre><code class="language-css">.menu { display: grid; grid-template-columns: 1fr; gap: 16px; }
.card { margin: 0; background: #fff; border: 1px solid #ddd; border-radius: 8px; overflow: hidden; }
.card figcaption { padding: 8px; text-align: center; }</code></pre>
<pre><code class="language-css">@media (min-width: 600px) { .menu { grid-template-columns: repeat(2, 1fr); } }
@media (min-width: 900px) { .menu { grid-template-columns: repeat(4, 1fr); } }</code></pre>
<p>Read the two <code>@media</code> lines: from 600px up there are 2 columns, from 900px up there are 4. One <code>.menu</code>, three layouts. If the task gives a desktop mock-up and a phone mock-up, this is how you do it.</p>
<p>Finally the JavaScript. Note the split: a <strong>pure function</strong> (it does not touch the page) that is easy to test, and a thin <strong>DOM-touching part</strong>:</p>
<pre><code class="language-javascript">// Logic thuần (không đụng DOM) để chạy thử được bằng Node.
function isValidPhone(s) {
  return /^(0|&#92;+84)[35789][0-9]{8}$/.test(s);
}
function validateBooking(data) {
  const errors = [];
  const ten = String(data.ten || '').trim();
  if (ten.length &lt; 2) errors.push('Họ tên cần ít nhất 2 ký tự');
  if (!isValidPhone(String(data.sdt || '').trim())) errors.push('Số điện thoại chưa đúng');
  const khach = Number(data.khach);
  if (!Number.isInteger(khach) || khach &lt; 1 || khach &gt; 10) errors.push('Số khách phải từ 1 đến 10');
  return errors;
}

// Phần chạm DOM: chỉ chạy trong trình duyệt.
if (typeof document !== 'undefined') {
  const form = document.getElementById('booking');
  const ketQua = document.getElementById('ket-qua');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const errors = validateBooking({
      ten: form.ten.value,
      sdt: form.sdt.value,
      khach: form.khach.value
    });
    if (errors.length &gt; 0) {
      ketQua.className = 'loi';
      ketQua.textContent = errors.join('. ');   // textContent: an toàn hơn innerHTML
    } else {
      ketQua.className = 'ok';
      ketQua.textContent = 'Đã nhận đặt bàn của ' + form.ten.value.trim() + '!';
    }
  });
}</code></pre>
<p>Two unfamiliar spots in the code: <code>e.preventDefault()</code> stops the browser from submitting the form right away, so JS can check first and then decide; <code>form.ten.value</code> reads the value of the input whose <code>name="ten"</code> in that form. The two <code>typeof document !== 'undefined'</code> and <code>typeof module !== 'undefined'</code> lines only let one file run in both places: in the browser (it has <code>document</code>, no <code>module</code>) it attaches the event; in Node (it has <code>module.exports</code>, no <code>document</code>) it exports the two functions for testing. Without them Node would crash on the missing <code>document</code>.</p>
<p>The pure function runs in Node, so I ran it for real to be sure it is right (<code>node 05-chay-logic.mjs</code>):</p>
<div class="out">isValidPhone("0912345678") = true
isValidPhone("+84912345678") = true
isValidPhone("0212345678") = false
isValidPhone("091234567") = false
isValidPhone("09123456789") = false
isValidPhone("") = false
[]
[
  'Họ tên cần ít nhất 2 ký tự',
  'Số điện thoại chưa đúng',
  'Số khách phải từ 1 đến 10'
]
[ 'Họ tên cần ít nhất 2 ký tự', 'Số khách phải từ 1 đến 10' ]</div>
<p>The number <code>0212345678</code> is rejected because prefix 02 is not in the set <code>[35789]</code> that this example allows; this is the simplified rule used in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-9-validate-form">lesson 3.9</a>, not the whole phone-numbering rulebook. If the task defines its own format, <strong>follow the task, not me</strong>.</p>
<div class="callout ok">You already learned this groundwork in web-foundations: <a href="/courses/web-foundations/learn?lessonSlug=wf-3-4-css-grid">lesson 3.4 CSS Grid</a>, <a href="/courses/web-foundations/learn?lessonSlug=wf-3-5-responsive">lesson 3.5 Responsive</a> and <a href="/courses/web-foundations/learn?lessonSlug=wf-2-4-forms">lesson 2.4 Forms</a>. Here I only use them as exam-day tools.</div>

<h3>7. The commonly used marking checklist</h3>
<p>This is <strong>my checklist</strong>, drawn from the CLOs and from what a marker can check by eye or by tool. It is not the official marking scheme. Self-mark each group before you submit:</p>
<table>
<thead><tr><th>Group</th><th>Ask yourself</th><th>Quick check</th></tr></thead>
<tbody>
<tr><td>Structure (CLO1)</td><td>Right semantic tags? One h1? Images have alt?</td><td>Eyes + the checker below</td></tr>
<tr><td>Look (CLO2)</td><td>Layout like the mock-up? Colours/type consistent? CSS in its own file, linked correctly?</td><td>Open the page, compare with the mock-up</td></tr>
<tr><td>Interaction (CLO3)</td><td>Does clicking/submitting react as the task says? No red in the console?</td><td>DevTools &gt; Console</td></tr>
<tr><td>Responsive (CLO4)</td><td>Is there a viewport? Still readable when narrow, no sideways overflow?</td><td>DevTools &gt; Device toolbar</td></tr>
<tr><td>Completeness (CLO5)</td><td>Do all links/images work? Is the submitted file named right and does it open on another machine?</td><td>Run the checker, open from another folder</td></tr>
</tbody></table>
<p>"Does the path exist?" is what eyes often miss (a broken image on your machine you can see, but upper/lower case is hidden by Windows/Mac). So I wrote a small program to scan. The most important piece is the function that checks file names with the <strong>exact upper/lower case</strong>:</p>
<pre><code class="language-javascript">function tonTaiChinhXac(thuMuc, rel) {
  let cur = thuMuc;
  for (const doan of rel.split('/').filter((x) =&gt; x &amp;&amp; x !== '.')) {
    if (doan === '..') { cur = path.dirname(cur); continue; }
    let ds;
    try { ds = fs.readdirSync(cur); } catch { return false; }
    if (!ds.includes(doan)) return false;
    cur = path.join(cur, doan);
  }
  return true;
}</code></pre>
<p>Run on the <em>good</em> sample (trimmed for length):</p>
<div class="out">Kiểm thư mục: 02-de-mau (1 tệp HTML)
✓ có tệp index.html (đúng chữ thường)
✓ tên tệp không có dấu cách / dấu tiếng Việt
✓ [index.html] có DOCTYPE
✓ [index.html] thẻ html có lang
✓ [index.html] có meta charset
…</div>
<p>Then run on the <em>deliberately broken</em> copy (<code>02-de-mau-loi</code>) — all fourteen errors are ones students really make:</p>
<div class="out">Kiểm thư mục: 02-de-mau-loi (1 tệp HTML)
✗ có tệp index.html (đúng chữ thường) → tên thật: Index.html
✗ [Index.html] thẻ html có lang
✗ [Index.html] có meta viewport
✗ [Index.html] có title không rỗng
✗ [Index.html] đúng 1 thẻ h1 → đang có 2
✗ [Index.html] img có alt → &lt;img src="Img/Logo.svg"&gt;
✗ [Index.html] ảnh Img/Logo.svg tồn tại → không thấy tệp (sai tên/chữ hoa/thư mục?)
✗ [Index.html] ảnh dùng đường dẫn trên máy bạn → file:///C:/Users/cuong/Desktop/anh-quan.png
✗ [Index.html] CSS style.css tồn tại → không thấy tệp
✗ [Index.html] script js/main.js tồn tại → không thấy tệp
✗ [Index.html] không trùng id → trùng: dup
✗ [Index.html] liên kết menu.html tồn tại → không thấy tệp
✗ [Index.html] neo #dat-ban có id tương ứng
✗ [Index.html] label for="email" khớp một id → không có phần tử id này
✓ tên tệp không có dấu cách / dấu tiếng Việt
✓ [Index.html] có DOCTYPE
✓ [Index.html] có meta charset
✓ [Index.html] img có alt
Tổng: 4 đạt, 14 lỗi</div>
<p>Read three lines carefully: <code>Index.html</code> instead of <code>index.html</code>; <code>Img/Logo.svg</code> while the real folder is <code>img/logo.svg</code>; and <code>file:///C:/Users/…</code> is a path that exists only on the candidate's machine.</p>
<div class="callout warn">This program is only a <em>practice tool</em> written with simple regex; it does not replace the W3C validator (see <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-4-kiem-sua-nop">lesson 5.4</a>) and can miss odd cases. In the exam room, use DevTools and your own eyes.</div>

<h3>8. The three silliest ways to lose marks</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Error 1</span><span class="lz-t">Wrong image/CSS/JS path</span><span class="lz-d">Blank page, broken images, CSS not applied.</span></div>
<div class="lz-step"><span class="lz-k">Error 2</span><span class="lz-t">Forgotten meta viewport</span><span class="lz-d">Media queries do not react on a real phone.</span></div>
<div class="lz-step"><span class="lz-k">Error 3</span><span class="lz-t">Submitting the wrong files</span><span class="lz-d">Missing subfolders, wrong name, or an old version.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "The image shows on my machine but is broken on the marker's machine".</strong> Four ways to get it wrong: (1) wrong letter case (<code>Img/Logo.png</code> when the file is <code>img/logo.png</code>): Windows and macOS (default setup) ignore the difference, Linux servers do not; (2) an absolute disk path (<code>C:/Users/…</code>); (3) when you open the page by double-clicking, <code>/img/a.png</code> (leading slash) points to the root of the drive, not your folder; (4) the image sits outside the submitted folder. How to avoid it: always write <strong>relative, lowercase paths without spaces</strong> such as <code>img/logo.png</code>, and check with the checker in section 7.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Writing media queries but forgetting the viewport tag.</strong> In DevTools you drag the window narrower and it "seems to work", but on a real phone the browser lays the page out in a desktop-wide frame and scales it down, so a width condition (<code>min-width</code>/<code>max-width: 600px</code>) never matches: the browser assumes a frame about 980px wide, larger than the 600px threshold. Put <code>&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;</code> in the skeleton from the start (see <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">lesson 4.2</a>). In DevTools, turn on the Device toolbar to simulate more faithfully than just dragging the window.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Submitting the wrong files.</strong> How the PE is submitted is set by the exam room (read the task and on-site instructions — I could not verify the exact procedure). What you should do for any form: submit the <strong>whole folder</strong> (HTML + css + js + img), not just <code>index.html</code>; name it as the task requires; save every VS Code tab (a dot on the file name means unsaved); and <strong>try opening the submission again from a different folder</strong> before you send it.</p></div>
<p>Three more small but often penalised errors: red errors left in the console (for example <code>main.js</code> calling an id that does not exist), two elements with the same <code>id</code>, and a <code>label for</code> that does not match the input's <code>id</code>. All three are caught by the checker and by DevTools.</p>

<h3>9. Safety corner: do not let the exam teach you bad habits</h3>
<p>When rushed, many people write <code>ketQua.innerHTML = ten</code> to show the name a user typed. If <code>ten</code> is the string <code>&lt;img src=x onerror=alert(1)&gt;</code>, the browser builds that image tag and runs the <code>onerror</code> code — this is XSS (Cross-Site Scripting — injecting code into a page), learned in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-7-dom-api">lesson 3.7</a>. For plain text, use <code>textContent</code> as in <code>main.js</code> above: just as safe, just as fast to type. A good habit from the PE follows you to your first job.</p>
<p>One more real-world point: do not depend on libraries loaded from the network (a CDN — content delivery network, such as Bootstrap or Google Fonts) unless you know the exam room has a network and allows it. I could not verify this rule; ask or read the task first. If the task allows Bootstrap (see <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-4-bootstrap">lesson 4.4</a>), make sure you can load it in minute one, not minute 90.</p>

<h3>Run it step by step</h3>
<p>Do this on your own machine (Mac or Windows, VS Code + Chrome/Edge). All sample files are in <code>chay/wed201c-d6-2-on-pe/</code>:</p>
<ol>
<li><strong>Open the skeleton.</strong> Open <code>01-khung.html</code> in the browser. You see a brown header, three sections and a footer. Open DevTools (F12, or Cmd+Option+I on Mac) &gt; the <strong>Elements</strong> tab: you see the <code>head</code>/<code>body</code> tree exactly as typed.</li>
<li><strong>Break the viewport.</strong> Delete the <code>meta viewport</code> line, save, turn on the Device toolbar (Ctrl+Shift+M or Cmd+Shift+M) and pick a phone model. Watch the page shrink to tiny text. Add the line back and reload: the text returns to normal size. That is the value of one line.</li>
<li><strong>Open the sample page.</strong> Open <code>02-de-mau/index.html</code>. Drag the window narrower past 900px and then 600px: the menu grid changes 4 → 2 → 1 columns. In the Elements tab select <code>.menu</code>; in Styles you see <code>display: grid</code>.</li>
<li><strong>Try the form.</strong> Enter the name "A", the number "123", guests 11, and submit. Red error text appears under the form. Enter a name, <code>0912345678</code>, guests 4: green text. Open the <strong>Console</strong> tab: no red line.</li>
<li><strong>Cause a path error.</strong> Change <code>img/cafe-sua.svg</code> to <code>Img/cafe-sua.svg</code>. On Windows/Mac the image may still show — that is exactly the trap. Open the <strong>Network</strong> tab and reload; even when the image shows, look at the request name: the misspelt name is still recorded. Put the right name back.</li>
<li><strong>Run the checker.</strong> In a terminal, go into <code>chay/wed201c-d6-2-on-pe</code> and run <code>node 03-kiem-bai.mjs 02-de-mau</code> (expected: 0 errors) and <code>node 03-kiem-bai.mjs 02-de-mau-loi</code> (expected: 14 errors as in section 7).</li>
<li><strong>Rehearse the clock.</strong> Set a 120-minute timer and rebuild a similar page from the skeleton (a task you invent: a bubble-tea shop). Write down the finish time of each step and compare with the table in section 3.</li>
</ol>

<h3>🎯 What the exam asks</h3>
<p>Four TE-style questions about this lesson's own mistakes (not real exam questions), then one PE-style task.</p>
<p><strong>Question 1.</strong> A page uses <code>&lt;img src="Img/Logo.png"&gt;</code> while the file on disk is <code>img/logo.png</code>. The image shows on your Windows PC but is broken after upload to a Linux server. Why? <em>Answer:</em> file paths on a Linux server are case-sensitive. The tempting option "because alt is missing" is wrong: a missing alt does not break an image.</p>
<p><strong>Question 2.</strong> You write <code>@media (max-width: 600px)</code> to switch to one column, but on a real phone the page still shows the shrunken desktop layout. What is missing? <em>Answer:</em> the <code>meta viewport</code> tag. Not <code>box-sizing</code> and not <code>lang</code>.</p>
<p><strong>Question 3.</strong> <code>&lt;label for="email"&gt;</code> goes with <code>&lt;input id="mail" name="email"&gt;</code>. What happens when you click the label text? <em>Answer:</em> the input is not focused, because <code>for</code> must match <code>id</code>, not <code>name</code>.</p>
<p><strong>Question 4.</strong> Opening the page by double-click, the image <code>src="/img/a.png"</code> does not show but <code>src="img/a.png"</code> does. Why? <em>Answer:</em> a leading <code>/</code> means "from the root"; for a file opened directly, the root is the drive root, not your folder. (It may work under Live Server because the root is then the project folder — which makes it easier to be fooled.)</p>
<p><strong>PE-style (practice, invent your own task).</strong> "Build a bubble-tea shop page with: a header with a logo and a 3-item menu; a row of 3 item cards (image + name + price); a 3-column price table; an order form with full name, phone number, number of cups (1–10) and a submit button validated with JavaScript; the page switches to 1 column on phones." Self-mark with the checklist in section 7 and the timing in section 3.</p>
<p><strong>Cross-reference: requirement of the invented task → tag/CSS to use.</strong> Solve it first, then compare; the full solution is in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d6-3-lab">lesson T.3</a>.</p>
<table>
<thead><tr><th>Requirement</th><th>How to build it</th><th>Self-mark (1 point if…)</th></tr></thead>
<tbody>
<tr><td>Header with logo and 3-item menu</td><td><code>&lt;header&gt;</code> holding an <code>&lt;img alt&gt;</code> and a <code>&lt;nav&gt;</code> with 3 <code>&lt;a href&gt;</code>; <code>display: flex</code> + <code>flex-wrap: wrap</code></td><td>Logo has alt, 3 clickable links, menu wraps when narrow</td></tr>
<tr><td>Row of 3 item cards (image + name + price)</td><td>Each card is an <code>&lt;article&gt;</code> (img + h3 + p); outer box <code>display: grid; grid-template-columns: repeat(3, 1fr)</code></td><td>Three equal cards, images do not overflow</td></tr>
<tr><td>3-column price table</td><td><code>&lt;table&gt;</code> with <code>&lt;caption&gt;</code>, <code>&lt;thead&gt;</code>/<code>&lt;tbody&gt;</code>, <code>&lt;th scope="col"&gt;</code></td><td>Caption and th scope present, 3 cells in every row</td></tr>
<tr><td>Form: name, phone, cups 1–10, submit</td><td>One <code>&lt;label for&gt;</code> per field matching its <code>id</code>; <code>type="tel"</code>, <code>type="number" min="1" max="10"</code>; JS checks with <code>preventDefault</code> + a pure function</td><td>Clicking a label focuses the field; bad input shows an error</td></tr>
<tr><td>1 column on phones</td><td><code>&lt;meta name="viewport"&gt;</code> + <code>@media (max-width: 600px)</code> switching the grid to <code>1fr</code></td><td>Shrinks to 1 column, no horizontal scroll (check with Device toolbar)</td></tr>
</tbody></table>
<p>Common slips: spending too long on colours; submitting without reopening from another folder; forgetting <code>alt</code>; leaving a duplicate <code>id</code> after copying an HTML block.</p>

<h3>How it is done at a company</h3>
<p>At a company (and during your OJT at FPT Software), the "PE" is simply <strong>receiving a design and building it into a page</strong>, usually over a week rather than 120 minutes. The professional way matches this lesson's rhythm: read the requirements into a checklist, get a working version early, split Git commits by step, and have a <strong>review</strong> (a colleague reads your code) before merging. Tools such as Lighthouse and the validator run automatically in CI (the automatic check system that runs when code is pushed) so that path errors, missing <code>alt</code> and accessibility errors are caught before production. And since real servers are usually Linux, the letter-case error in section 8 is a real deployment error, not only an exam-room one. Your own site cuongthai.com (Next.js on Docker behind nginx) runs on Linux too, so image file names must be right letter for letter.</p>

<h3>The interviewer will ask</h3>
<ul>
<li><strong>"How do you start building a page from a design?"</strong> Answer: draw the block frames, choose semantic tags, build the HTML with full content first, then CSS layout, then colour; check on a phone at the end. Stress building the smallest working version first.</li>
<li><strong>"An image shows on your machine but is broken on the server — what could the cause be?"</strong> Answer: letter case in the file name (Linux servers are case-sensitive), an absolute path, or the file was not pushed. Check the Network tab for a 404.</li>
<li><strong>"Why does a page need <code>meta viewport</code>?"</strong> Answer: so a mobile browser uses the device's real width; without it the page is laid out in a wide frame and scaled down, and media queries do not reflect the small screen.</li>
</ul>

<h3>Links with other courses</h3>
<p>To go deeper on layout: web-foundations <a href="/courses/web-foundations/learn?lessonSlug=wf-3-3-flexbox">lesson 3.3 Flexbox</a> and <a href="/courses/web-foundations/learn?lessonSlug=wf-3-5b-wireframes">lesson 3.5b Wireframes</a> (how to sketch before you code — ideal practice for the "draw the rectangles" step in section 6). After this course you move on to <a href="/academy/courses/front-end-web-development-with-react">FER202</a>, where the same "read a design into an interface" skill is done with components. A simulated task to try is in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d6-3-lab">lesson T.3</a>; real TE questions are in the <a href="/exam?course=WED201c">exam room</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Copy <code>01-khung.html</code> and <code>01-khung.css</code> into a new folder, rename them <code>index.html</code> and <code>css/style.css</code> (remember to fix the link tag).</li>
<li>Add a "Prices" section with a 3-column table and a "Contact" section with a 2-field form that has <code>label for</code>.</li>
<li>Add a media query so the main content is one column below 600px.</li>
<li>Run <code>node 03-kiem-bai.mjs &lt;your-folder&gt;</code> and fix until 0 errors.</li>
<li>Break three things on purpose (change <code>img/</code> to <code>Img/</code>, remove the viewport, change an id) and watch how the checker catches them.</li>
</ol><p><strong>Done when:</strong> the checker prints <code>Tổng: N đạt, 0 lỗi</code> for your folder, and after you break three things it reports exactly the three matching errors.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">PE — Practical Exam</span><span class="v">the exam of 01 practical assignment, 120 minutes, 50% of the final exam.</span></div>
<div class="kv"><span class="k">mock-up</span><span class="v">an image of the page to build; you build it to match.</span></div>
<div class="kv"><span class="k">viewport</span><span class="v">the area the browser uses to lay out the page; the meta viewport tag tells it to follow the real width.</span></div>
<div class="kv"><span class="k">breakpoint</span><span class="v">the width at which a media query changes the layout, for example 600px.</span></div>
<div class="kv"><span class="k">relative path</span><span class="v">the route to a file counted from the current file's location, for example img/logo.svg.</span></div>
<div class="kv"><span class="k">case-sensitive</span><span class="v">Img and img are two different names on a Linux server.</span></div>
<div class="kv"><span class="k">checklist</span><span class="v">a list of items to tick off before you submit.</span></div>
<div class="kv"><span class="k">XSS — Cross-Site Scripting</span><span class="v">an attack that makes a page run an attacker's code, often through innerHTML.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The PE is 01 practical assignment, 120 minutes, 50%, with PE ≥ 4 needed; the content of each task is unverified, so prepare for all five kinds: layout, table, form, responsive, JS.</li>
<li>Split the time before you type, build the smallest working version that meets every requirement first, set a hard milestone at 1h30, and keep 15 minutes for the final check.</li>
<li>Turn the task into a three-column checklist in the first 10 minutes; create a lowercase, accent-free folder at once.</li>
<li>Know the HTML skeleton (doctype, lang, charset, viewport, title) and the CSS skeleton (box-sizing, img max-width) by heart.</li>
<li>The three silly mark-losers: wrong paths (letter case, absolute), forgotten viewport, wrong files submitted.</li>
<li>Self-check with DevTools (Console, Network, Device toolbar) and submit the whole folder after reopening it from elsewhere.</li>
</ul>
<p>Sources to read further:</p>
<a class="link-card" href="https://www.coursera.org/learn/web-design-project" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera — Web Design for Everybody Capstone</span><span class="lc-sub">The Capstone course (MOOC 5): practise building a whole site from a brief, closest to the spirit of the PE.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_media_queries/Using_media_queries" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — Using media queries</span><span class="lc-sub">The official @media syntax; read it to write breakpoints with confidence.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTML/Constraint_validation" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — Constraint validation</span><span class="lc-sub">How the browser checks forms by itself (required, pattern, min/max) and when to write your own JS.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">WED201c · Ôn thi · Bài T.2 · PE (Practical Exam — thi thực hành) · tổng hợp MOOC 1–5 · CLO1–CLO5</span>
<h2>PE là 120 phút dựng một trang chạy được: biết đề hỏi dạng gì, chia giờ, có khung dựng nhanh, tự chấm bằng checklist và tránh ba lỗi mất điểm ngớ ngẩn nhất</h2>
<p class="lead">Bài này không dạy kiến thức mới. Nó gom những gì bạn đã học ở Chương 1–5 thành một <strong>quy trình làm bài</strong> cho buổi thi thực hành. Học xong, bạn có: một bảng chia 120 phút, một khung HTML/CSS gõ lại trong vài phút, một bộ checklist, và một chương trình nhỏ tự kiểm bài làm của chính bạn trước khi nộp.</p>

<p>Phần này ứng với <strong>MOOC 5 – Capstone, buổi 10–12, CLO5, và buổi ôn tập offline</strong>, đồng thời chạm tới mọi CLO (Course Learning Outcome — chuẩn đầu ra): CLO1 HTML5, CLO2 CSS3, CLO3 JavaScript, CLO4 responsive, CLO5 ghép tất cả. Phần TE (thi lý thuyết) đã có ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d6-1-on-te">bài T.1</a>; bài này lo nửa còn lại của điểm số.</p>
<div class="callout warn">Mình <strong>không biết</strong> đề PE của kỳ thi bạn sẽ ngồi, và không chép đề thật. Điều đã kiểm từ syllabus FLM: PE là <strong>01 bài thực hành, 120 phút, chiếm 50%</strong>, và phải đạt PE ≥ 4. Còn <em>nội dung từng câu và thang chấm chi tiết</em> thì mình chưa kiểm được. Vì vậy mọi chỗ dưới đây ghi "dạng thường gặp" hay "checklist của mình" là để bạn <strong>chuẩn bị cho nhiều khả năng</strong>, không phải lời hứa "đề chắc chắn có X". Luôn đọc kỹ đề thật và quy định phòng thi.</div>

<h3>1. PE là bài gì, và vì sao nó khác TE</h3>
<p>Nhớ lại chuyện thi bằng lái xe: TE là phần <em>lý thuyết</em> (nhìn biển báo, chọn đáp án). PE là phần <em>sa hình</em>: bạn ngồi vào xe thật. Không ai chấm bạn thuộc luật tới đâu — họ chấm xe có chạy đúng làn không. PE cũng vậy: người chấm mở sản phẩm của bạn lên và nhìn.</p>
<table>
<thead><tr><th>Sự thật đã kiểm (syllabus FLM)</th><th>Giá trị</th></tr></thead>
<tbody>
<tr><td>Hình thức</td><td>01 bài thực hành (practical assignment), 120 phút</td></tr>
<tr><td>Trọng số</td><td>50% điểm thi cuối kỳ; FE (Final Exam — điểm thi cuối kỳ) = (TE + PE) / 2</td></tr>
<tr><td>Điều kiện qua môn</td><td>TE ≥ 4 <strong>và</strong> PE ≥ 4 <strong>và</strong> FR ≥ 5 (thang 10)</td></tr>
<tr><td>FR là gì</td><td>FR (Final Result — điểm tổng kết) = min(10, FE + Bonus); Bonus là 1 điểm nếu xong mọi MOOC trước hạn</td></tr>
<tr><td>Chưa kiểm được</td><td>nội dung từng câu, thang chấm từng ý, cho phép tra tài liệu/mạng hay không</td></tr>
</tbody></table>
<p>Hệ quả quan trọng: PE dưới 4 là trượt dù TE cao. Và vì là bài <em>làm ra sản phẩm</em>, hai lỗi hay gặp không nằm ở kiến thức: <strong>hết giờ khi chưa có gì chạy</strong> và <strong>nộp sai</strong>.</p>

<h3>2. Dạng đề PE: chuẩn bị cho năm kiểu yêu cầu</h3>
<p>Mục tiêu của môn là "dựng một site" (CLO1–CLO5), nên đề thực hành rất có thể là: cho một <strong>ảnh mẫu (mock-up — bản vẽ giao diện)</strong> hoặc một đoạn mô tả, và bạn dựng ra trang tương ứng. Mình gom năm kiểu yêu cầu thường nằm trong loại đề này và chỉ bạn bài đã học để ôn lại nhanh:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Bố cục (layout)</span><span class="lz-v">header / nav / main / footer, các khối xếp hàng hoặc xếp lưới. Công cụ: Flexbox, Grid — xem <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-10-flexbox">bài 2.10</a>, <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-11-grid">bài 2.11</a>.</span></div>
<div class="lz-layer"><span class="lz-k">Bảng (table)</span><span class="lz-v">bảng giá, thời khoá biểu: caption, thead/tbody, th scope. Xem <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-7-anh-lien-ket-bang">bài 1.7</a>.</span></div>
<div class="lz-layer"><span class="lz-k">Biểu mẫu (form)</span><span class="lz-v">label + input, required, type email/tel/number. Xem <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-9-validate-form">bài 3.9</a>.</span></div>
<div class="lz-layer"><span class="lz-k">Responsive</span><span class="lz-v">meta viewport + ít nhất một media query. Xem <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">bài 4.2</a>.</span></div>
<div class="lz-layer"><span class="lz-k">Một chút JavaScript</span><span class="lz-v">bắt sự kiện, kiểm form, đổi nội dung bằng DOM. Xem <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-7-dom-api">bài 3.7</a>.</span></div>
</div>
<p>Tình huống thật: ở đồ án nhóm SWP391, cô thầy cũng đưa wireframe (khung phác giao diện) rồi bắt dựng đúng như thế. PE là phiên bản một mình, 120 phút.</p>

<h3>3. Quy trình 120 phút: chia giờ trước khi gõ</h3>
<p>Người thi trượt hiếm khi vì không biết <code>flex</code>. Họ trượt vì dành 70 phút cho một cái header đẹp rồi không còn thời gian làm form. Quy tắc vàng: <strong>làm bản chạy được nhỏ nhất, đủ mọi yêu cầu, trước; làm đẹp sau.</strong></p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc đề + tạo khung</span><span class="lz-d">Biến đề thành danh sách việc; tạo thư mục và 3 tệp.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">HTML đủ nội dung</span><span class="lz-d">Ngữ nghĩa, ảnh, bảng, form. Chưa chăm chút giao diện.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">CSS bố cục + giao diện</span><span class="lz-d">Bố cục trước, màu và chữ sau.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">JavaScript</span><span class="lz-d">Chỉ phần đề yêu cầu. Bản đơn giản nhất chạy được.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Responsive + kiểm + đóng gói</span><span class="lz-d">Viewport, media query, chạy checklist, nộp đúng tệp.</span></div>
</div>
<p>Dưới đây là chương trình in bảng giờ. Con số phút là <strong>gợi ý của mình</strong>, không phải quy định của trường; hãy sửa mảng <code>plan</code> theo đề thật (ví dụ đề nặng JavaScript thì tăng phần JS). Chạy bằng <code>node 04-ke-hoach-gio.mjs</code>:</p>
<pre><code class="language-javascript">// Kế hoạch 120 phút cho PE: chia phút theo hạng mục, in giờ bắt đầu–kết thúc và mốc "cắt".
// Sửa mảng plan nếu đề của bạn nặng phần khác. Tổng phút phải = 120.
const TONG = 120;
const plan = [
  { viec: 'Đọc đề, liệt kê yêu cầu, tạo khung thư mục', phut: 10, cat: 'không cắt được' },
  { viec: 'HTML: dựng đủ nội dung + ảnh + bảng + form', phut: 25, cat: 'bỏ phần phụ, giữ mọi yêu cầu có điểm' },
  { viec: 'CSS: bố cục + giao diện giống ảnh mẫu', phut: 30, cat: 'bỏ chi tiết trang trí (bóng, bo góc)' },
  { viec: 'JavaScript: phần đề yêu cầu', phut: 15, cat: 'làm bản đơn giản nhất chạy được' },
  { viec: 'Responsive: viewport + 1–2 media query', phut: 15, cat: 'giữ 1 breakpoint' },
  { viec: 'Kiểm: validator, đường dẫn, đóng gói', phut: 15, cat: 'không cắt được' },
  { viec: 'Đệm (sự cố, quay lại sửa)', phut: 10, cat: 'dùng khi cần' },
];
const tong = plan.reduce((s, p) =&gt; s + p.phut, 0);
if (tong !== TONG) throw new Error('Tổng ' + tong + ' khác ' + TONG);
const mmss = (p) =&gt; String(Math.floor(p / 60)) + 'h' + String(p % 60).padStart(2, '0');
let t = 0;
for (const p of plan) {
  console.log(mmss(t) + '–' + mmss(t + p.phut) + '  ' + String(p.phut).padStart(3) + ' phút  ' + p.viec + '  [khi trễ: ' + p.cat + ']');
  t += p.phut;
}
console.log('Tổng: ' + tong + ' phút. Mốc cứng: đến 1h30 phải có bản chạy được đủ yêu cầu chính.');</code></pre>
<div class="out">0h00–0h10   10 phút  Đọc đề, liệt kê yêu cầu, tạo khung thư mục  [khi trễ: không cắt được]
0h10–0h35   25 phút  HTML: dựng đủ nội dung + ảnh + bảng + form  [khi trễ: bỏ phần phụ, giữ mọi yêu cầu có điểm]
0h35–1h05   30 phút  CSS: bố cục + giao diện giống ảnh mẫu  [khi trễ: bỏ chi tiết trang trí (bóng, bo góc)]
1h05–1h20   15 phút  JavaScript: phần đề yêu cầu  [khi trễ: làm bản đơn giản nhất chạy được]
1h20–1h35   15 phút  Responsive: viewport + 1–2 media query  [khi trễ: giữ 1 breakpoint]
1h35–1h50   15 phút  Kiểm: validator, đường dẫn, đóng gói  [khi trễ: không cắt được]
1h50–2h00   10 phút  Đệm (sự cố, quay lại sửa)  [khi trễ: dùng khi cần]
Tổng: 120 phút. Mốc cứng: đến 1h30 phải có bản chạy được đủ yêu cầu chính.</div>
<p>Hai thứ cần ghi nhớ từ bảng: (1) hai hạng mục <em>không cắt được</em> là đọc đề và kiểm cuối giờ; (2) <strong>mốc cứng 1h30</strong> — đến đó phải có bản đủ yêu cầu chính. Nếu 1h00 mà CSS chưa xong, bạn đã trễ: bỏ trang trí, chuyển sang JS ngay.</p>
<div class="callout ok">Mẹo giờ giấc: đặt đồng hồ điện thoại (nếu được phép) hoặc ghi giờ bắt đầu lên góc giấy nháp. Mỗi lần xong một bước, ghi giờ xong. Nhìn thấy mình trễ ở bước nào thì biết cắt chỗ nào theo cột "khi trễ".</div>

<h3>4. Mười phút đầu: biến đề thành checklist</h3>
<p>Đọc đề <strong>hai lần</strong>, lần hai cầm bút gạch chân mọi động từ: "tạo", "hiển thị", "kiểm tra", "khi màn hình nhỏ hơn…". Mỗi động từ là một việc có thể có điểm. Chép ra giấy nháp thành bảng ba cột:</p>
<table>
<thead><tr><th>Yêu cầu (trích từ đề)</th><th>Làm bằng gì</th><th>Xong?</th></tr></thead>
<tbody>
<tr><td>Menu điều hướng 3 mục</td><td>nav + 3 thẻ a, neo #id</td><td>☐</td></tr>
<tr><td>Bảng giá 3 cột</td><td>table, caption, thead/tbody</td><td>☐</td></tr>
<tr><td>Form đặt bàn, kiểm số điện thoại</td><td>label for + input; JS regex</td><td>☐</td></tr>
<tr><td>Màn hình nhỏ: 1 cột</td><td>viewport + media query</td><td>☐</td></tr>
</tbody></table>
<p>Bảng này làm hai việc: bạn không quên yêu cầu nào, và ở phút 100 bạn nhìn vào đó để biết mình còn thiếu gì. Rồi tạo thư mục ngay, <strong>đặt tên chữ thường, không dấu cách, không dấu tiếng Việt</strong>: <code>index.html</code>, <code>css/style.css</code>, <code>js/main.js</code>, <code>img/</code>. (Cấu trúc này đã học ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-3-pha-code">bài 5.3</a>.)</p>

<h3>5. Khung dựng nhanh: gõ lại được trong vài phút</h3>
<p>Khung HTML dưới đây là thứ bạn nên gõ được <em>không nhìn</em>. Mỗi dòng có lý do; thiếu dòng nào, một nhóm điểm có thể mất:</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Tên trang theo đề bài&lt;/title&gt;
  &lt;link rel="stylesheet" href="01-khung.css"&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;header class="site-header"&gt;
    &lt;h1&gt;Tên site&lt;/h1&gt;
    &lt;nav aria-label="Menu chính"&gt;
      &lt;a href="#gioi-thieu"&gt;Giới thiệu&lt;/a&gt;
      &lt;a href="#bang-gia"&gt;Bảng giá&lt;/a&gt;
      &lt;a href="#lien-he"&gt;Liên hệ&lt;/a&gt;
    &lt;/nav&gt;
  &lt;/header&gt;
  &lt;main&gt;
    &lt;section id="gioi-thieu"&gt;&lt;h2&gt;Giới thiệu&lt;/h2&gt;&lt;p&gt;Nội dung…&lt;/p&gt;&lt;/section&gt;
    &lt;section id="bang-gia"&gt;&lt;h2&gt;Bảng giá&lt;/h2&gt;&lt;p&gt;Nội dung…&lt;/p&gt;&lt;/section&gt;
    &lt;section id="lien-he"&gt;&lt;h2&gt;Liên hệ&lt;/h2&gt;&lt;p&gt;Nội dung…&lt;/p&gt;&lt;/section&gt;
  &lt;/main&gt;
  &lt;footer&gt;&lt;p&gt;&amp;copy; 2026 Tên site&lt;/p&gt;&lt;/footer&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<div class="kv-grid">
<div class="kv"><span class="k">&lt;!DOCTYPE html&gt;</span><span class="v">bảo trình duyệt dùng chuẩn HTML hiện đại, tránh chế độ "quirks" (chế độ tương thích cũ)</span></div>
<div class="kv"><span class="k">lang="vi"</span><span class="v">khai báo ngôn ngữ trang; trình đọc màn hình và công cụ dịch cần nó</span></div>
<div class="kv"><span class="k">meta charset</span><span class="v">để chữ có dấu không thành ký tự lạ</span></div>
<div class="kv"><span class="k">meta viewport</span><span class="v">để điện thoại hiển thị đúng chiều rộng thật; thiếu nó thì media query gần như vô dụng trên máy thật</span></div>
<div class="kv"><span class="k">title</span><span class="v">tên tab; validator báo lỗi nếu thiếu</span></div>
<div class="kv"><span class="k">nav aria-label</span><span class="v">gắn nhãn cho vùng điều hướng, trợ năng tốt hơn</span></div>
</div>
<p>Khung CSS đi kèm. Ba quy tắc đầu (<code>box-sizing</code>, <code>body</code>, <code>img</code>) gần như luôn có mặt ở bài làm gọn gàng:</p>
<pre><code class="language-css">/* khung CSS dựng nhanh: gõ được trong vài phút */
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font-family: Arial, Helvetica, sans-serif; line-height: 1.5; color: #222; }
img { max-width: 100%; height: auto; display: block; }
.site-header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 12px 16px; background: #3b2a20; color: #fff; }
.site-header h1 { margin: 0; font-size: 1.4rem; }
.site-header a { color: #fff; margin-right: 12px; }
main { max-width: 960px; margin: 0 auto; padding: 16px; }
section { margin-bottom: 24px; }
footer { padding: 12px 16px; text-align: center; background: #eee; }</code></pre>
<p>Vì sao <code>img { max-width: 100%; height: auto; }</code>? Ảnh to hơn cột sẽ tràn ra ngoài và gây thanh cuộn ngang trên điện thoại; hai dòng này cho ảnh co theo cột mà vẫn giữ tỉ lệ (xem <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-7-box-model">bài 2.7</a> về <code>box-sizing</code>). Vì sao <code>flex-wrap: wrap</code> ở header? Để menu tự xuống dòng khi màn hình hẹp thay vì tràn.</p>

<h3>6. Dựng theo ảnh mẫu: cách "đọc" một bản vẽ giao diện</h3>
<p>Khi có ảnh mẫu, đừng nhìn màu trước. Làm bốn việc theo thứ tự:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Vẽ các hình chữ nhật</div><div class="lz-nsub">Lấy bút kẻ khung quanh từng khối: header, hero, danh sách thẻ, bảng, form, footer. Đặt tên mỗi khối bằng thẻ ngữ nghĩa.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Hỏi: xếp hàng hay xếp lưới?</div><div class="lz-nsub">Một hàng ngang (menu) → Flexbox. Các thẻ đều nhau chia cột (danh sách món) → Grid.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Dựng HTML khối nào ra khối đó</div><div class="lz-nsub">Chưa CSS. Mở trình duyệt: trang xấu nhưng đủ nội dung là đúng hướng.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">CSS bố cục rồi mới tới màu</div><div class="lz-nsub">Khoảng cách và vị trí quyết định "giống ảnh" hơn màu sắc tinh chỉnh.</div></div></div>
</div>
<p>Dưới đây là phần lõi của một trang mẫu hoàn chỉnh (quán cà phê, có đủ header, thực đơn dạng lưới, bảng giá, form đặt bàn). Trang đầy đủ nằm ở <code>chay/wed201c-d6-2-on-pe/02-de-mau/index.html</code>. Đầu tiên là bảng và form:</p>
<pre><code class="language-html">      &lt;table&gt;
        &lt;caption&gt;Giá theo cỡ ly (đồng)&lt;/caption&gt;
        &lt;thead&gt;&lt;tr&gt;&lt;th scope="col"&gt;Món&lt;/th&gt;&lt;th scope="col"&gt;Cỡ vừa&lt;/th&gt;&lt;th scope="col"&gt;Cỡ lớn&lt;/th&gt;&lt;/tr&gt;&lt;/thead&gt;
        &lt;tbody&gt;
          &lt;tr&gt;&lt;th scope="row"&gt;Cà phê sữa đá&lt;/th&gt;&lt;td&gt;29000&lt;/td&gt;&lt;td&gt;35000&lt;/td&gt;&lt;/tr&gt;
          &lt;tr&gt;&lt;th scope="row"&gt;Cà phê đen&lt;/th&gt;&lt;td&gt;25000&lt;/td&gt;&lt;td&gt;30000&lt;/td&gt;&lt;/tr&gt;
          &lt;tr&gt;&lt;th scope="row"&gt;Bạc xỉu&lt;/th&gt;&lt;td&gt;32000&lt;/td&gt;&lt;td&gt;38000&lt;/td&gt;&lt;/tr&gt;
          &lt;tr&gt;&lt;th scope="row"&gt;Trà đào&lt;/th&gt;&lt;td&gt;35000&lt;/td&gt;&lt;td&gt;42000&lt;/td&gt;&lt;/tr&gt;
        &lt;/tbody&gt;
      &lt;/table&gt;
    &lt;/section&gt;

    &lt;section id="dat-ban"&gt;
      &lt;h2&gt;Đặt bàn&lt;/h2&gt;
      &lt;form id="booking" novalidate&gt;
        &lt;p&gt;&lt;label for="ten"&gt;Họ và tên&lt;/label&gt;&lt;input id="ten" name="ten" type="text" required minlength="2"&gt;&lt;/p&gt;
        &lt;p&gt;&lt;label for="sdt"&gt;Số điện thoại&lt;/label&gt;&lt;input id="sdt" name="sdt" type="tel" required&gt;&lt;/p&gt;
        &lt;p&gt;&lt;label for="khach"&gt;Số khách (1–10)&lt;/label&gt;&lt;input id="khach" name="khach" type="number" min="1" max="10" value="2" required&gt;&lt;/p&gt;
        &lt;p&gt;&lt;button type="submit"&gt;Gửi đặt bàn&lt;/button&gt;&lt;/p&gt;
        &lt;p id="ket-qua" role="status"&gt;&lt;/p&gt;
      &lt;/form&gt;
    &lt;/section&gt;</code></pre>
<p>Chú ý: mỗi <code>label for="ten"</code> khớp một <code>id="ten"</code> (bấm vào chữ là ô nhập được chọn), bảng có <code>caption</code> và <code>th scope</code>. Đây là những điểm nhỏ mà người chấm nhìn thấy ngay. Một lưu ý về <code>novalidate</code>: mình thêm vì bài này tự kiểm bằng JS. <strong>Nếu đề yêu cầu dùng kiểm tra HTML5, đừng thêm nó</strong> — nếu không trình duyệt sẽ bỏ qua <code>required</code> và <code>min/max</code> (xem <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-9-validate-form">bài 3.9</a>).</p>
<p>Bố cục lưới mobile-first: viết cho điện thoại trước (1 cột), rồi dùng <code>min-width</code> mở rộng:</p>
<pre><code class="language-css">.menu { display: grid; grid-template-columns: 1fr; gap: 16px; }
.card { margin: 0; background: #fff; border: 1px solid #ddd; border-radius: 8px; overflow: hidden; }
.card figcaption { padding: 8px; text-align: center; }</code></pre>
<pre><code class="language-css">@media (min-width: 600px) { .menu { grid-template-columns: repeat(2, 1fr); } }
@media (min-width: 900px) { .menu { grid-template-columns: repeat(4, 1fr); } }</code></pre>
<p>Đọc hai dòng <code>@media</code>: từ 600px trở lên chia 2 cột, từ 900px chia 4 cột. Cùng một bộ <code>.menu</code>, ba bố cục. Nếu đề cho ảnh mẫu máy tính và ảnh mẫu điện thoại, đây chính là cách làm.</p>
<p>Cuối cùng là JavaScript. Chú ý cách tách: <strong>hàm thuần</strong> (không đụng trang) để dễ kiểm, và <strong>phần chạm DOM</strong> mỏng:</p>
<pre><code class="language-javascript">// Logic thuần (không đụng DOM) để chạy thử được bằng Node.
function isValidPhone(s) {
  return /^(0|&#92;+84)[35789][0-9]{8}$/.test(s);
}
function validateBooking(data) {
  const errors = [];
  const ten = String(data.ten || '').trim();
  if (ten.length &lt; 2) errors.push('Họ tên cần ít nhất 2 ký tự');
  if (!isValidPhone(String(data.sdt || '').trim())) errors.push('Số điện thoại chưa đúng');
  const khach = Number(data.khach);
  if (!Number.isInteger(khach) || khach &lt; 1 || khach &gt; 10) errors.push('Số khách phải từ 1 đến 10');
  return errors;
}

// Phần chạm DOM: chỉ chạy trong trình duyệt.
if (typeof document !== 'undefined') {
  const form = document.getElementById('booking');
  const ketQua = document.getElementById('ket-qua');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const errors = validateBooking({
      ten: form.ten.value,
      sdt: form.sdt.value,
      khach: form.khach.value
    });
    if (errors.length &gt; 0) {
      ketQua.className = 'loi';
      ketQua.textContent = errors.join('. ');   // textContent: an toàn hơn innerHTML
    } else {
      ketQua.className = 'ok';
      ketQua.textContent = 'Đã nhận đặt bàn của ' + form.ten.value.trim() + '!';
    }
  });
}</code></pre>
<p>Đọc hai chỗ chưa quen trong mã: <code>e.preventDefault()</code> chặn trình duyệt gửi form đi ngay, để JS kiểm trước rồi mới quyết định; <code>form.ten.value</code> lấy giá trị ô nhập có <code>name="ten"</code> của form. Hai dòng <code>typeof document !== 'undefined'</code> và <code>typeof module !== 'undefined'</code> chỉ để cùng một tệp chạy được ở cả hai nơi: trong trình duyệt (có <code>document</code>, không có <code>module</code>) thì gắn sự kiện; trong Node (có <code>module.exports</code>, không có <code>document</code>) thì xuất hai hàm ra để kiểm thử. Nếu thiếu hai dòng này, Node sẽ báo lỗi vì không có <code>document</code>.</p>
<p>Hàm thuần chạy được bằng Node, nên mình chạy thật để chắc là đúng (<code>node 05-chay-logic.mjs</code>):</p>
<div class="out">isValidPhone("0912345678") = true
isValidPhone("+84912345678") = true
isValidPhone("0212345678") = false
isValidPhone("091234567") = false
isValidPhone("09123456789") = false
isValidPhone("") = false
[]
[
  'Họ tên cần ít nhất 2 ký tự',
  'Số điện thoại chưa đúng',
  'Số khách phải từ 1 đến 10'
]
[ 'Họ tên cần ít nhất 2 ký tự', 'Số khách phải từ 1 đến 10' ]</div>
<p>Số <code>0212345678</code> bị từ chối vì đầu số 02 không nằm trong tập <code>[35789]</code> mà ví dụ này cho phép; đây là quy tắc đơn giản hoá đã dùng ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-9-validate-form">bài 3.9</a>, không phải toàn bộ luật đánh số điện thoại. Nếu đề tự quy định định dạng, <strong>theo đề, không theo mình</strong>.</p>
<div class="callout ok">Phần nền này bạn đã học ở web-foundations: <a href="/courses/web-foundations/learn?lessonSlug=wf-3-4-css-grid">bài 3.4 CSS Grid</a>, <a href="/courses/web-foundations/learn?lessonSlug=wf-3-5-responsive">bài 3.5 Responsive</a> và <a href="/courses/web-foundations/learn?lessonSlug=wf-2-4-forms">bài 2.4 Biểu mẫu</a>. Ở đây mình chỉ dùng chúng như dụng cụ làm bài thi.</div>

<h3>7. Checklist chấm điểm thường gặp</h3>
<p>Đây là <strong>checklist của mình</strong>, rút từ các CLO và từ những gì người chấm có thể kiểm bằng mắt hoặc bằng công cụ. Không phải thang điểm chính thức. Tự chấm theo từng nhóm trước khi nộp:</p>
<table>
<thead><tr><th>Nhóm</th><th>Câu tự hỏi</th><th>Cách kiểm nhanh</th></tr></thead>
<tbody>
<tr><td>Cấu trúc (CLO1)</td><td>Dùng đúng thẻ ngữ nghĩa? Một h1? Ảnh có alt?</td><td>Mắt + chương trình kiểm bên dưới</td></tr>
<tr><td>Giao diện (CLO2)</td><td>Bố cục giống mẫu? Màu/chữ nhất quán? CSS nằm ở tệp riêng, link đúng?</td><td>Mở trang, so với ảnh mẫu</td></tr>
<tr><td>Tương tác (CLO3)</td><td>Bấm/gửi form có phản ứng đúng đề? Console không đỏ?</td><td>DevTools &gt; Console</td></tr>
<tr><td>Responsive (CLO4)</td><td>Có viewport? Thu nhỏ còn đọc được, không tràn ngang?</td><td>DevTools &gt; Device toolbar</td></tr>
<tr><td>Hoàn chỉnh (CLO5)</td><td>Mọi liên kết/ảnh chạy? Tệp nộp đúng tên, mở được trên máy khác?</td><td>Chạy checker, mở từ thư mục khác</td></tr>
</tbody></table>
<p>Phần "đường dẫn có tồn tại không" là thứ mắt thường hay bỏ sót (ảnh hỏng trên máy bạn thì bạn thấy, nhưng chữ hoa/thường thì máy Windows/Mac che mất). Vì vậy mình viết một chương trình nhỏ để soát. Phần quan trọng nhất là hàm kiểm tên tệp <strong>đúng chữ hoa/thường</strong>:</p>
<pre><code class="language-javascript">function tonTaiChinhXac(thuMuc, rel) {
  let cur = thuMuc;
  for (const doan of rel.split('/').filter((x) =&gt; x &amp;&amp; x !== '.')) {
    if (doan === '..') { cur = path.dirname(cur); continue; }
    let ds;
    try { ds = fs.readdirSync(cur); } catch { return false; }
    if (!ds.includes(doan)) return false;
    cur = path.join(cur, doan);
  }
  return true;
}</code></pre>
<p>Chạy trên bài mẫu <em>tốt</em> (cắt bớt cho gọn):</p>
<div class="out">Kiểm thư mục: 02-de-mau (1 tệp HTML)
✓ có tệp index.html (đúng chữ thường)
✓ tên tệp không có dấu cách / dấu tiếng Việt
✓ [index.html] có DOCTYPE
✓ [index.html] thẻ html có lang
✓ [index.html] có meta charset
…</div>
<p>Rồi chạy trên bản <em>cố tình sai</em> (<code>02-de-mau-loi</code>) — mười bốn lỗi đều là lỗi người thi hay mắc:</p>
<div class="out">Kiểm thư mục: 02-de-mau-loi (1 tệp HTML)
✗ có tệp index.html (đúng chữ thường) → tên thật: Index.html
✗ [Index.html] thẻ html có lang
✗ [Index.html] có meta viewport
✗ [Index.html] có title không rỗng
✗ [Index.html] đúng 1 thẻ h1 → đang có 2
✗ [Index.html] img có alt → &lt;img src="Img/Logo.svg"&gt;
✗ [Index.html] ảnh Img/Logo.svg tồn tại → không thấy tệp (sai tên/chữ hoa/thư mục?)
✗ [Index.html] ảnh dùng đường dẫn trên máy bạn → file:///C:/Users/cuong/Desktop/anh-quan.png
✗ [Index.html] CSS style.css tồn tại → không thấy tệp
✗ [Index.html] script js/main.js tồn tại → không thấy tệp
✗ [Index.html] không trùng id → trùng: dup
✗ [Index.html] liên kết menu.html tồn tại → không thấy tệp
✗ [Index.html] neo #dat-ban có id tương ứng
✗ [Index.html] label for="email" khớp một id → không có phần tử id này
✓ tên tệp không có dấu cách / dấu tiếng Việt
✓ [Index.html] có DOCTYPE
✓ [Index.html] có meta charset
✓ [Index.html] img có alt
Tổng: 4 đạt, 14 lỗi</div>
<p>Đọc kỹ ba dòng: <code>Index.html</code> thay vì <code>index.html</code>; <code>Img/Logo.svg</code> trong khi thư mục thật là <code>img/logo.svg</code>; và <code>file:///C:/Users/…</code> là đường dẫn chỉ tồn tại trên máy người thi.</p>
<div class="callout warn">Chương trình này chỉ là <em>công cụ ôn luyện</em> viết bằng regex đơn giản; nó không thay validator của W3C (xem <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-4-kiem-sua-nop">bài 5.4</a>) và có thể bỏ sót ca lạ. Trong phòng thi, dùng DevTools và mắt của bạn.</div>

<h3>8. Ba lỗi mất điểm ngớ ngẩn nhất</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lỗi 1</span><span class="lz-t">Sai đường dẫn ảnh/CSS/JS</span><span class="lz-d">Trang hiện trắng, ảnh vỡ, CSS không ăn.</span></div>
<div class="lz-step"><span class="lz-k">Lỗi 2</span><span class="lz-t">Quên meta viewport</span><span class="lz-d">Media query không phản ứng trên điện thoại thật.</span></div>
<div class="lz-step"><span class="lz-k">Lỗi 3</span><span class="lz-t">Nộp sai tệp</span><span class="lz-d">Nộp thiếu thư mục con, sai tên, hoặc nộp bản cũ.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Ảnh hiện trên máy mình mà lỗi trên máy người chấm".</strong> Có bốn cách sai: (1) sai chữ hoa/thường (<code>Img/Logo.png</code> khi tệp là <code>img/logo.png</code>): Windows và macOS (cấu hình mặc định) bỏ qua khác biệt này, máy chủ Linux thì không; (2) dùng đường dẫn tuyệt đối trên ổ đĩa (<code>C:/Users/…</code>); (3) mở bằng cách bấm đúp thì <code>/img/a.png</code> (bắt đầu bằng dấu gạch chéo) trỏ tới gốc ổ đĩa chứ không phải thư mục bài; (4) ảnh nằm ngoài thư mục nộp. Cách tránh: luôn viết đường dẫn <strong>tương đối, chữ thường, không dấu cách</strong> như <code>img/logo.png</code>, và kiểm bằng checker ở mục 7.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Viết media query mà quên thẻ viewport.</strong> Trong DevTools bạn kéo thu nhỏ cửa sổ thì thấy "có vẻ chạy", nhưng trên điện thoại thật trình duyệt dựng trang trong một khung rộng như máy tính rồi thu nhỏ lại, nên điều kiện về chiều rộng (<code>min-width</code>/<code>max-width: 600px</code>) không bao giờ khớp: trình duyệt tưởng khung rộng khoảng 980px, lớn hơn mốc 600px. Thêm <code>&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;</code> ngay từ khung (xem <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">bài 4.2</a>). Trong DevTools, bật Device toolbar (thanh thiết bị) để mô phỏng đúng hơn là chỉ kéo cửa sổ.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nộp sai tệp.</strong> Cách nộp PE do phòng thi quy định (đọc kỹ đề và hướng dẫn tại chỗ — mình chưa kiểm được thể thức cụ thể). Điều chắc chắn nên làm với mọi hình thức: nộp <strong>cả thư mục</strong> (HTML + css + js + img), không chỉ riêng <code>index.html</code>; đặt tên theo đúng yêu cầu của đề; bấm lưu mọi tab VS Code (dấu chấm tròn ở tên tệp nghĩa là chưa lưu); và <strong>thử mở lại bản nộp từ một thư mục khác</strong> trước khi gửi.</p></div>
<p>Thêm ba lỗi nhỏ nhưng hay bị trừ: console còn lỗi đỏ (ví dụ <code>main.js</code> gọi một id không có), hai phần tử trùng <code>id</code>, và <code>label for</code> không khớp <code>id</code> của ô nhập. Cả ba nằm trong checker và trong DevTools.</p>

<h3>9. Góc an toàn: đừng để PE dạy bạn thói quen xấu</h3>
<p>Khi cuống, nhiều người viết <code>ketQua.innerHTML = ten</code> để hiển thị tên người nhập. Nếu <code>ten</code> là chuỗi <code>&lt;img src=x onerror=alert(1)&gt;</code>, trình duyệt sẽ dựng thẻ ảnh đó và chạy đoạn <code>onerror</code> — đây là cách tấn công XSS (Cross-Site Scripting — chèn mã vào trang) đã học ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-7-dom-api">bài 3.7</a>. Với văn bản thuần, dùng <code>textContent</code> như trong <code>main.js</code> ở trên: vừa an toàn, vừa gõ nhanh như nhau. Một thói quen đúng từ PE sẽ theo bạn tới lúc đi làm.</p>
<p>Thêm một điều về đời thực: đừng phụ thuộc thư viện nạp từ mạng (CDN — mạng phân phối nội dung, ví dụ Bootstrap hay Google Fonts) nếu chưa biết phòng thi có mạng và cho dùng hay không. Mình chưa kiểm được quy định này; hỏi hoặc đọc đề trước. Nếu đề cho phép Bootstrap (xem <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-4-bootstrap">bài 4.4</a>), hãy chắc là bạn nạp được nó ngay phút đầu, không phải phút 90.</p>

<h3>Chạy thử từng bước</h3>
<p>Làm trên máy bạn (Mac hoặc Windows, VS Code + Chrome/Edge). Mọi tệp mẫu nằm trong <code>chay/wed201c-d6-2-on-pe/</code>:</p>
<ol>
<li><strong>Mở khung.</strong> Mở <code>01-khung.html</code> bằng trình duyệt. Bạn thấy header nâu, ba mục, chân trang. Mở DevTools (F12, hoặc Cmd+Option+I trên Mac) &gt; tab <strong>Elements</strong>: thấy cây <code>head</code>/<code>body</code> đúng như đã gõ.</li>
<li><strong>Phá viewport.</strong> Xoá dòng <code>meta viewport</code>, lưu, bật Device toolbar (Ctrl+Shift+M hoặc Cmd+Shift+M) chọn một mẫu điện thoại. Nhìn trang thu nhỏ chữ li ti. Thêm dòng lại, tải lại: chữ trở về cỡ thường. Đó là giá trị của một dòng.</li>
<li><strong>Mở trang mẫu.</strong> Mở <code>02-de-mau/index.html</code>. Kéo hẹp cửa sổ qua mốc 900px rồi 600px: lưới món đổi 4 → 2 → 1 cột. Trong tab Elements chọn <code>.menu</code>, bên Styles thấy <code>display: grid</code>.</li>
<li><strong>Thử form.</strong> Nhập tên "A", số "123", khách 11, bấm gửi. Chữ đỏ báo lỗi hiện dưới form. Nhập tên, số <code>0912345678</code>, khách 4: chữ xanh. Mở tab <strong>Console</strong>: không có dòng đỏ.</li>
<li><strong>Gây lỗi đường dẫn.</strong> Đổi <code>img/cafe-sua.svg</code> thành <code>Img/cafe-sua.svg</code>. Trên Windows/Mac có thể ảnh vẫn hiện — đó chính là bẫy. Mở tab <strong>Network</strong>, tải lại, ngay cả khi ảnh hiện, nhìn tên yêu cầu: tên viết sai vẫn được ghi. Trả lại tên đúng.</li>
<li><strong>Chạy checker.</strong> Trong terminal, vào <code>chay/wed201c-d6-2-on-pe</code> rồi chạy <code>node 03-kiem-bai.mjs 02-de-mau</code> (kỳ vọng: 0 lỗi) và <code>node 03-kiem-bai.mjs 02-de-mau-loi</code> (kỳ vọng: 14 lỗi như mục 7).</li>
<li><strong>Diễn tập giờ.</strong> Đặt đồng hồ 120 phút, tự dựng lại một trang tương tự (đề tự đặt: quán trà sữa) từ khung. Ghi giờ xong mỗi bước và so với bảng ở mục 3.</li>
</ol>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Bốn câu kiểu TE về chính các lỗi của bài này (không chép đề thật), rồi một dạng bài kiểu PE.</p>
<p><strong>Câu 1.</strong> Một trang dùng <code>&lt;img src="Img/Logo.png"&gt;</code> trong khi tệp trên đĩa là <code>img/logo.png</code>. Ảnh hiện bình thường trên máy Windows của bạn nhưng vỡ khi đưa lên máy chủ Linux. Vì sao? <em>Đáp án:</em> đường dẫn tệp trên máy chủ Linux phân biệt chữ hoa/thường. Phương án "do thiếu alt" hấp dẫn nhưng sai: thiếu alt không làm ảnh vỡ.</p>
<p><strong>Câu 2.</strong> Bạn viết <code>@media (max-width: 600px)</code> để chuyển 1 cột, nhưng trên điện thoại thật trang vẫn hiện bố cục máy tính thu nhỏ. Thiếu gì? <em>Đáp án:</em> thẻ <code>meta viewport</code>. Không phải thiếu <code>box-sizing</code> hay <code>lang</code>.</p>
<p><strong>Câu 3.</strong> <code>&lt;label for="email"&gt;</code> đi kèm <code>&lt;input id="mail" name="email"&gt;</code>. Bấm vào chữ nhãn thì sao? <em>Đáp án:</em> ô nhập không được chọn, vì <code>for</code> phải khớp <code>id</code>, không phải <code>name</code>.</p>
<p><strong>Câu 4.</strong> Mở trang bằng cách bấm đúp, ảnh <code>src="/img/a.png"</code> không hiện, còn <code>src="img/a.png"</code> thì hiện. Vì sao? <em>Đáp án:</em> dấu <code>/</code> đầu đường dẫn nghĩa là "từ gốc"; với tệp mở trực tiếp, gốc là gốc ổ đĩa, không phải thư mục bài. (Nó có thể chạy khi dùng Live Server vì lúc đó gốc là thư mục dự án — càng dễ gây nhầm.)</p>
<p><strong>Dạng PE (để luyện, tự đặt đề).</strong> "Dựng trang một quán trà sữa gồm: header có logo và menu 3 mục; một hàng 3 thẻ món (ảnh + tên + giá); một bảng giá 3 cột; form đặt hàng gồm họ tên, số điện thoại, số ly (1–10) và nút gửi có kiểm tra bằng JavaScript; trang chuyển 1 cột trên điện thoại." Tự chấm theo checklist mục 7 và thời gian mục 3.</p>
<p><strong>Bảng đối chiếu: yêu cầu của đề tự đặt → thẻ/CSS cần dùng.</strong> Tự giải trước, rồi so; lời giải đầy đủ ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d6-3-lab">bài T.3</a>.</p>
<table>
<thead><tr><th>Yêu cầu của đề</th><th>Cách làm</th><th>Tự chấm (1 điểm nếu…)</th></tr></thead>
<tbody>
<tr><td>Header có logo và menu 3 mục</td><td><code>&lt;header&gt;</code> chứa <code>&lt;img alt&gt;</code> và <code>&lt;nav&gt;</code> với 3 thẻ <code>&lt;a href&gt;</code>; <code>display: flex</code> + <code>flex-wrap: wrap</code></td><td>Logo có alt, 3 liên kết bấm được, menu xuống dòng khi hẹp</td></tr>
<tr><td>Hàng 3 thẻ món (ảnh + tên + giá)</td><td>Mỗi thẻ là <code>&lt;article&gt;</code> (img + h3 + p); khung ngoài <code>display: grid; grid-template-columns: repeat(3, 1fr)</code></td><td>Ba thẻ đều nhau, ảnh không tràn</td></tr>
<tr><td>Bảng giá 3 cột</td><td><code>&lt;table&gt;</code> có <code>&lt;caption&gt;</code>, <code>&lt;thead&gt;</code>/<code>&lt;tbody&gt;</code>, <code>&lt;th scope="col"&gt;</code></td><td>Có caption và th scope, đủ 3 cột mỗi hàng</td></tr>
<tr><td>Form: họ tên, số điện thoại, số ly 1–10, nút gửi</td><td>Mỗi ô một <code>&lt;label for&gt;</code> khớp <code>id</code>; <code>type="tel"</code>, <code>type="number" min="1" max="10"</code>; JS kiểm bằng <code>preventDefault</code> + hàm thuần</td><td>Bấm nhãn thì ô được chọn; nhập sai ra thông báo lỗi</td></tr>
<tr><td>1 cột trên điện thoại</td><td><code>&lt;meta name="viewport"&gt;</code> + <code>@media (max-width: 600px)</code> đổi lưới về <code>1fr</code></td><td>Thu nhỏ còn 1 cột, không tràn ngang (kiểm bằng Device toolbar)</td></tr>
</tbody></table>
<p>Bẫy hay sai: dành quá lâu cho màu sắc; nộp mà chưa mở lại từ thư mục khác; quên <code>alt</code>; để trùng <code>id</code> khi sao chép khối HTML.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Ở công ty (và khi OJT ở FPT Software), "PE" chính là việc <strong>nhận một thiết kế rồi dựng thành trang</strong>, thường trong một tuần chứ không phải 120 phút. Cách làm chuyên nghiệp là cùng nhịp với bài này: đọc yêu cầu thành checklist, dựng bản chạy được sớm, chia nhỏ commit Git theo từng bước, <strong>review</strong> (đồng nghiệp xem mã) trước khi gộp. Công cụ như Lighthouse và validator chạy tự động trong CI (hệ thống kiểm tra tự động khi đẩy mã) để lỗi đường dẫn, thiếu <code>alt</code> hay lỗi trợ năng bị bắt trước khi lên production. Và vì server thật thường là Linux, lỗi chữ hoa/thường ở mục 8 là lỗi có thật khi triển khai, không chỉ trong phòng thi. Web cuongthai.com của bạn (Next.js trên Docker, sau nginx) chạy trên Linux nên cũng cần đúng tên tệp ảnh từng chữ.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Bạn bắt đầu dựng một trang từ bản thiết kế như thế nào?"</strong> Trả lời: vẽ khung các khối, chọn thẻ ngữ nghĩa, dựng HTML đủ nội dung trước, rồi CSS bố cục, rồi màu; kiểm trên điện thoại ở cuối. Nhấn mạnh làm bản chạy được nhỏ nhất trước.</li>
<li><strong>"Ảnh hiện trên máy bạn nhưng hỏng trên server, nguyên nhân có thể là gì?"</strong> Trả lời: chữ hoa/thường trong tên tệp (server Linux phân biệt), đường dẫn tuyệt đối, hoặc tệp chưa được đẩy lên. Kiểm bằng tab Network xem mã 404.</li>
<li><strong>"Vì sao trang cần <code>meta viewport</code>?"</strong> Trả lời: để trình duyệt di động dùng chiều rộng thật của thiết bị; thiếu nó, trang được dựng trong khung rộng rồi thu nhỏ, media query không phản ánh màn hình nhỏ.</li>
</ul>

<h3>Liên kết với các khoá khác</h3>
<p>Muốn học sâu phần bố cục: web-foundations <a href="/courses/web-foundations/learn?lessonSlug=wf-3-3-flexbox">bài 3.3 Flexbox</a> và <a href="/courses/web-foundations/learn?lessonSlug=wf-3-5b-wireframes">bài 3.5b Wireframe</a> (cách vẽ khung trước khi code — rất hợp để luyện bước "vẽ hình chữ nhật" ở mục 6). Sau môn này, bạn sẽ chuyển sang <a href="/academy/courses/front-end-web-development-with-react">FER202</a>, nơi cùng kỹ năng "đọc bản thiết kế thành giao diện" được làm bằng component. Đề mô phỏng để thử sức nằm ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d6-3-lab">bài T.3</a>; đề TE thật ở <a href="/exam?course=WED201c">Phòng thi</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Sao chép <code>01-khung.html</code> và <code>01-khung.css</code> thành thư mục mới, đổi tên thành <code>index.html</code>, <code>css/style.css</code> (nhớ sửa thẻ link).</li>
<li>Thêm một mục "Bảng giá" có bảng 3 cột và một mục "Liên hệ" có form 2 ô có <code>label for</code>.</li>
<li>Thêm một media query để mục chính xếp 1 cột dưới 600px.</li>
<li>Chạy <code>node 03-kiem-bai.mjs &lt;thư-mục-của-bạn&gt;</code> và sửa đến khi 0 lỗi.</li>
<li>Phá cố ý ba chỗ (đổi <code>img/</code> thành <code>Img/</code>, bỏ viewport, đổi id) rồi xem checker bắt thế nào.</li>
</ol><p><strong>Đạt khi:</strong> checker in "Tổng: N đạt, 0 lỗi" cho thư mục của bạn, và sau khi phá ba chỗ nó báo đúng ba lỗi tương ứng.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">PE — Practical Exam (thi thực hành)</span><span class="v">bài thi 01 bài thực hành, 120 phút, chiếm 50% điểm thi cuối kỳ.</span></div>
<div class="kv"><span class="k">mock-up (bản vẽ giao diện)</span><span class="v">ảnh minh hoạ trang cần dựng; bạn dựng cho giống.</span></div>
<div class="kv"><span class="k">viewport (khung nhìn)</span><span class="v">vùng trình duyệt dùng để vẽ trang; thẻ meta viewport báo nó theo chiều rộng thật.</span></div>
<div class="kv"><span class="k">breakpoint (mốc chuyển bố cục)</span><span class="v">chiều rộng tại đó media query đổi bố cục, ví dụ 600px.</span></div>
<div class="kv"><span class="k">relative path (đường dẫn tương đối)</span><span class="v">đường tới tệp tính từ vị trí tệp hiện tại, ví dụ img/logo.svg.</span></div>
<div class="kv"><span class="k">case-sensitive (phân biệt hoa/thường)</span><span class="v">Img và img là hai tên khác nhau trên máy chủ Linux.</span></div>
<div class="kv"><span class="k">checklist (danh sách kiểm)</span><span class="v">danh sách việc cần đánh dấu xong trước khi nộp.</span></div>
<div class="kv"><span class="k">XSS — Cross-Site Scripting (chèn mã vào trang)</span><span class="v">tấn công khiến trang chạy mã của kẻ xấu, thường qua innerHTML.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>PE là 01 bài thực hành 120 phút, 50% điểm, cần ≥ 4; nội dung từng câu chưa kiểm được nên hãy chuẩn bị đủ năm kiểu: bố cục, bảng, form, responsive, JS.</li>
<li>Chia giờ trước khi gõ, làm bản chạy được nhỏ nhất đủ yêu cầu trước, đặt mốc cứng 1h30, chừa 15 phút kiểm cuối.</li>
<li>Biến đề thành checklist ba cột trong 10 phút đầu; tạo thư mục chữ thường không dấu ngay.</li>
<li>Thuộc lòng khung HTML (doctype, lang, charset, viewport, title) và khung CSS (box-sizing, img max-width).</li>
<li>Ba lỗi mất điểm vô lý: sai đường dẫn (chữ hoa/thường, tuyệt đối), quên viewport, nộp sai tệp.</li>
<li>Tự kiểm bằng DevTools (Console, Network, Device toolbar) và nộp cả thư mục sau khi thử mở lại từ nơi khác.</li>
</ul>
<p>Tài liệu để đọc thêm:</p>
<a class="link-card" href="https://www.coursera.org/learn/web-design-project" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera — Web Design for Everybody Capstone</span><span class="lc-sub">Môn học Capstone (MOOC 5): luyện dựng cả một site theo đề, gần nhất với tinh thần PE.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_media_queries/Using_media_queries" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — Using media queries</span><span class="lc-sub">Cú pháp @media chính thức, đọc để chắc tay khi viết breakpoint.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTML/Constraint_validation" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — Constraint validation</span><span class="lc-sub">Cách trình duyệt tự kiểm form (required, pattern, min/max) và khi nào nên tự viết JS.</span></span>
</a>
</div>
`,
    },
    {
      title: "T.3 — 🧪 Lab 6: Mock PE exam + solution|||T.3 — 🧪 Lab 6: Đề PE mô phỏng + lời giải",
      slug: "wed201c-d6-3-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Thi thử PE 120 phút với đề 'Hội chợ sách cũ', máy chấm 10 điểm, lời giải, soi lỗi mất điểm và mốc dự án 6.",
      content: `
<div class="ml-en">
<span class="eyebrow">WED201c · Chapter 6 · Lesson T.3 · 🧪 Lab 6 + 🛠 Project milestone 6 · PE prep · MOOC 5 – Capstone, sessions 10–12 + the offline review session</span>
<h2>Sit one proper mock PE: build a page from a brief in 120 minutes, mark it with a machine, study every lost mark, then carry the routine into your own project</h2>
<p class="lead">Lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d6-2-on-pe">T.2</a> taught you the <em>method</em> for the PE. This lesson is the <strong>practice session with a real task</strong>: a mock brief, "FPTU Used Book Fair", with starter code, a 10-point checker, a rubric (a marking table), hints in three levels and a worked solution. When you finish you have a working page, a concrete score, and a list of "where I tend to lose marks next time".</p>

<div class="callout ok"><p><strong>This part matches MOOC 5 – Web Design for Everybody Capstone, sessions 10–12, and the offline review session</strong> (closest match by the course outline; not checked video by video). It touches all five CLOs (Course Learning Outcomes): CLO1 HTML5, CLO2 CSS3, CLO3 JavaScript, CLO4 responsive (adapting to screen size), CLO5 putting a whole site together. The lab teaches no new theory: it makes you <strong>use</strong> lessons 1.7, 2.10, 2.11, 3.7, 3.9 and 4.2 — when stuck, go back to exactly that lesson.</p></div>

<div class="callout warn">I do <strong>not</strong> know the PE paper of your sitting and I do not copy real exam tasks. What is verified from the FLM syllabus: the PE is <strong>01 practical assignment, 120 minutes, 50%</strong>, and you need PE ≥ 4. <strong>This task, the 10-point marking scheme and the JavaScript function names in the task are my own invention</strong> for practice; they are not the school's marking scheme. Do not conclude that "the real exam surely has a form and a table" — treat this as practice for several possibilities.</div>

<div class="callout ok"><p><strong>Three everyday pictures to remember the whole lab (you will meet them again below).</strong></p><ul>
<li><strong>A pure function is like a pocket calculator:</strong> key the numbers in and the answer comes out, with no need for a whole kitchen. That is why the form-checking function can be tested in Node at once, without a web page. A function that touches the DOM is like cooking: it needs the kitchen (the HTML page) to exist.</li>
<li><strong><code>defer</code> is like an electrician waiting for the builder:</strong> a script tag with <code>defer</code> runs only after the page has been "built". Without <code>defer</code>, the electrician arrives before the walls exist: <code>getElementById</code> returns <code>null</code> and the code breaks.</li>
<li><strong>Case sensitivity is like two drawers:</strong> on a Linux server, <code>Img/</code> and <code>img/</code> are two different drawers; if the pictures are in one drawer and the page opens the other, it finds nothing. Windows and macOS treat the two as one by default, so you see no error on your own machine.</li>
</ul></div>

<h3>The task: "FPTU Used Book Fair – Book Swap"</h3>
<p>Situation: the university book club holds a three-day fair where final-year students sell or give books to the next cohort. The club president sends you a <strong>wireframe</strong> (a sketch of the blocks, no colours yet) and asks you to build it as a web page in <strong>120 minutes</strong>. It is like day one of OJT (on-the-job training) at FPT Software: a sheet of requirements, a folder of images and a deadline.</p>
<p>The wireframe is six blocks stacked from top to bottom, as in the diagram below (just read the diagram; there is no extra file to download). When you have built it, shrink the browser window to watch the book grid go from 3 columns to 2 and then 1.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Header</span><span class="lz-v">logo + h1 "Hội chợ sách cũ FPTU" + a menu of 3 anchor links (#sach, #lich, #dang-ky)</span></div>
<div class="lz-layer"><span class="lz-k">Hero (cover)</span><span class="lz-v">one sentence of introduction + a banner image</span></div>
<div class="lz-layer"><span class="lz-k">Featured books</span><span class="lz-v">a row of filter buttons (All / Textbooks / Literature / Skills) + a grid of 6 book cards: 1 column on phones, 2 from 600px, 3 from 900px</span></div>
<div class="lz-layer"><span class="lz-k">Fair schedule</span><span class="lz-v">a 3-column table Day | Time | Activity; each day merges two rows; one "Lunch break" row spans all three columns</span></div>
<div class="lz-layer"><span class="lz-k">Stall registration</span><span class="lz-v">a form: full name, email, student ID, kind (a drop-down), note, a tick box to agree, a Submit button</span></div>
<div class="lz-layer"><span class="lz-k">Footer</span><span class="lz-v">one copyright line</span></div>
</div>
<p><strong>Rules of this mock task</strong> (my own, so a machine can mark it): hand in a folder with <code>index.html</code>, <code>css/style.css</code>, <code>js/main.js</code>, <code>img/</code>; lowercase file names, no spaces, no Vietnamese accents; two JavaScript functions with the exact names <code>validateRegistration(data)</code> and <code>filterBooks(items, category)</code> (described in requirements R7 and R8). The images are already in <code>img/</code>.</p>

<h3>The map: seven mark groups A–G, each one a lesson you already studied</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">Handing in correctly — 1.0 mark (lesson 5.3, T.2)</div><div class="lz-nsub">The exact name <code>index.html</code>, every image/CSS/JS path points to a real file, clean file names.</div></div></div>
<div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">Standard, semantic HTML — 2.0 marks (lessons 1.6, 1.7)</div><div class="lz-nsub">doctype, lang, charset, title; header/nav/main/footer; one h1; images with alt, width, height.</div></div></div>
<div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">Table — 1.0 mark (lesson 1.7)</div><div class="lz-nsub">caption, thead/tbody, th scope, rowspan/colspan.</div></div></div>
<div class="lz-node"><span class="lz-badge">D</span><div class="lz-nbody"><div class="lz-ntitle">Form — 1.5 marks (lesson 3.9)</div><div class="lz-nsub">label for matches id, every kind of field (email, select, checkbox, textarea), a message area.</div></div></div>
<div class="lz-node"><span class="lz-badge">E</span><div class="lz-nbody"><div class="lz-ntitle">CSS layout — 1.5 marks (lessons 2.7, 2.10, 2.11)</div><div class="lz-nsub">box-sizing, Flexbox for the header, Grid for the book cards, images that do not overflow.</div></div></div>
<div class="lz-node"><span class="lz-badge">F</span><div class="lz-nbody"><div class="lz-ntitle">Responsive — 1.0 mark (lesson 4.2)</div><div class="lz-nsub">the viewport tag + at least two <code>@media</code> blocks.</div></div></div>
<div class="lz-node"><span class="lz-badge">G</span><div class="lz-nbody"><div class="lz-ntitle">JavaScript — 2.0 marks (lessons 3.7, 3.8, 3.9)</div><div class="lz-nsub">two pure functions that behave correctly, a submit handler, <code>textContent</code> instead of <code>innerHTML</code>, the script loaded with <code>defer</code>.</div></div></div>
</div>
<table>
<thead><tr><th>Group</th><th>Marks</th><th>How it is marked</th></tr></thead>
<tbody>
<tr><td>A. Hand-in</td><td>1.0</td><td>machine (file names, paths with exact upper/lower case)</td></tr>
<tr><td>B. HTML</td><td>2.0</td><td>machine + eyes</td></tr>
<tr><td>C. Table</td><td>1.0</td><td>machine + eyes</td></tr>
<tr><td>D. Form</td><td>1.5</td><td>machine + clicking it</td></tr>
<tr><td>E. CSS</td><td>1.5</td><td>machine + eyes (does it look like the wireframe?)</td></tr>
<tr><td>F. Responsive</td><td>1.0</td><td>machine + shrinking the window</td></tr>
<tr><td>G. JavaScript</td><td>2.0</td><td>machine runs the real functions + clicking it</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10.0</strong></td><td></td></tr>
</tbody></table>

<h3>Step 0 — Prepare the folder and the clock</h3>
<p>The lesson comes with no download: every file you need is printed in the lesson, and you build them yourself in the five jobs below.</p>
<ol>
<li>Create a working folder <code>lab6/</code>. <strong>Every <code>node …</code> command in this lesson is run with the terminal standing inside <code>lab6/</code></strong> (VS Code: Terminal → New Terminal, then <code>cd lab6</code>). Inside it, create a folder <code>khoi-dau/</code> holding three files copied from the "Starter code" section just below: <code>index.html</code>, <code>css/style.css</code>, <code>js/main.js</code>.</li>
<li>Generate the images: save the <code>00-tao-anh.mjs</code> code below into <code>lab6/</code> and run <code>node 00-tao-anh.mjs khoi-dau</code>. It creates the folder <code>khoi-dau/img/</code> with 8 SVG files. Then copy the whole <code>khoi-dau/</code> to <code>pe-hoi-cho-sach/</code>: that is your working folder, while <code>khoi-dau/</code> stays untouched for comparison.</li>
<li>Open <code>pe-hoi-cho-sach/</code> in VS Code. Turn on Live Server (a free VS Code extension) or simply open <code>index.html</code> in a browser; press <strong>F12</strong> to open DevTools (the developer tools built into Chrome/Edge). Keep the <strong>Console</strong> tab visible all session.</li>
<li>Start a 120-minute timer. This is a lab: you <strong>may</strong> look things up; but practise writing down the time when each step ends (the time-log tool is below).</li>
<li>Install <strong>Node.js version 18 or newer</strong> if you do not have it (you used Node in earlier labs). Check with <code>node --version</code>.</li>
</ol>
<p>The image generator (the task and the checker point to exactly the names <code>logo</code>, <code>banner</code>, <code>sach-1</code> … <code>sach-6</code> in <code>img/</code>; draw other pictures if you like, but keep the names and the <code>.svg</code> extension):</p>
<pre><code class="language-javascript">// 00-tao-anh.mjs — sinh 8 tệp SVG vào &lt;thư-mục&gt;/img/ (logo, banner, sach-1 … sach-6).
// Chạy:  node 00-tao-anh.mjs pe-hoi-cho-sach
import fs from 'node:fs';
import path from 'node:path';
const dich = path.join(process.argv[2] ?? '.', 'img');
fs.mkdirSync(dich, { recursive: true });
const svg = (w, h, thanTrong) =&gt; &#96;&lt;svg xmlns="http://www.w3.org/2000/svg" width="&#36;{w}" height="&#36;{h}" viewBox="0 0 &#36;{w} &#36;{h}"&gt;&#36;{thanTrong}&lt;/svg&gt;&#96;;
const tep = {
  'logo.svg': svg(48, 48, '&lt;rect width="48" height="48" rx="8" fill="#355070"/&gt;&lt;rect x="12" y="10" width="24" height="28" fill="#fff"/&gt;&lt;rect x="16" y="16" width="16" height="3" fill="#355070"/&gt;&lt;rect x="16" y="23" width="12" height="3" fill="#355070"/&gt;'),
  'banner.svg': svg(960, 320, '&lt;rect width="960" height="320" fill="#355070"/&gt;&lt;g fill="#f2cc8f"&gt;&lt;rect x="120" y="90" width="60" height="160"/&gt;&lt;rect x="190" y="110" width="50" height="140" fill="#e07a5f"/&gt;&lt;rect x="250" y="80" width="70" height="170" fill="#81b29a"/&gt;&lt;rect x="330" y="120" width="55" height="130" fill="#f2cc8f"/&gt;&lt;/g&gt;&lt;rect x="100" y="250" width="320" height="10" fill="#fff"/&gt;'),
};
['#e07a5f', '#3d405b', '#81b29a', '#f2cc8f', '#6d597a', '#355070'].forEach((mau, i) =&gt; {
  const rong = 40 + 4 * i; // thanh chữ thứ ba dài dần: 40, 44, … 60
  tep[&#96;sach-&#36;{i + 1}.svg&#96;] = svg(320, 200, &#96;&lt;rect width="320" height="200" fill="&#36;{mau}"/&gt;&lt;rect x="110" y="40" width="100" height="120" rx="6" fill="#fff" opacity="0.85"/&gt;&lt;rect x="122" y="56" width="76" height="8" fill="&#36;{mau}"/&gt;&lt;rect x="122" y="76" width="60" height="6" fill="&#36;{mau}" opacity="0.6"/&gt;&lt;rect x="122" y="92" width="&#36;{rong}" height="6" fill="&#36;{mau}" opacity="0.6"/&gt;&#96;);
});
for (const [ten, nd] of Object.entries(tep)) fs.writeFileSync(path.join(dich, ten), nd + '&#92;n');
console.log('Đã tạo ' + Object.keys(tep).length + ' tệp trong ' + dich + ': ' + Object.keys(tep).join(', '));</code></pre>
<p>Running <code>node 00-tao-anh.mjs pe-hoi-cho-sach</code> gives the real result:</p>
<div class="out">Đã tạo 8 tệp trong pe-hoi-cho-sach/img: logo.svg, banner.svg, sach-1.svg, sach-2.svg, sach-3.svg, sach-4.svg, sach-5.svg, sach-6.svg</div>

<h3>Starter code: an empty page and two functions not yet written</h3>
<p>This is the whole <code>index.html</code> you are given. Notice 3 deliberate faults: no <code>lang</code>, no viewport tag, and the script tag has no <code>defer</code>:</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;title&gt;Hội chợ sách cũ FPTU – Book Swap&lt;/title&gt;
  &lt;link rel="stylesheet" href="css/style.css"&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;!-- TODO 1: header (logo + h1 + nav 3 liên kết neo), main, footer --&gt;
  &lt;h1&gt;Hội chợ sách cũ FPTU&lt;/h1&gt;

  &lt;!-- TODO 2: mục "Sách nổi bật" — 6 thẻ sách trong lưới, nút lọc thể loại --&gt;
  &lt;!-- TODO 3: mục "Lịch hội chợ" — bảng có caption, thead/tbody, th scope, rowspan/colspan --&gt;
  &lt;!-- TODO 4: mục "Đăng ký gian hàng" — form 5 trường có label for, nút gửi, vùng kết quả --&gt;

  &lt;script src="js/main.js"&gt;&lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p>And <code>js/main.js</code> is only a "skeleton": both functions exist but do nothing (they return constants):</p>
<pre><code class="language-javascript">// TODO A: validateRegistration(data) trả về object lỗi, rỗng nếu hợp lệ
function validateRegistration(data) {
  return {};
}

// TODO B: filterBooks(items, category) — 'all' trả hết, còn lại lọc theo item.category
function filterBooks(items, category) {
  return items;
}

if (typeof module !== 'undefined') module.exports = { validateRegistration, filterBooks };</code></pre>
<p>Finally, the starter <code>css/style.css</code> is almost empty: one reminder comment and one font rule. The rest is your job (requirement R6):</p>
<pre><code class="language-css">/* TODO: box-sizing, img max-width, flex cho header, grid cho thẻ sách, media query */
body { font-family: Arial, sans-serif; }</code></pre>
<p>The last line <code>module.exports</code> is a trick so the checker (and Node) can load the functions; in a browser the variable <code>module</code> does not exist, so the line is skipped thanks to <code>typeof</code>. You met this idea in earlier JS lessons: separate <strong>pure logic</strong> from the part that touches the DOM, otherwise you cannot test it with Node.</p>

<h3>The 10-mark checker (save it once, use it all chapter)</h3>
<p>Save the code below as <code>01-cham.mjs</code> (put it <strong>outside</strong> your task folder, next to it). It reads the files, checks paths with <em>exact upper/lower case</em>, and loads <code>js/main.js</code> inside a "sandbox" (vm) to run your two functions on prepared data. It is a practice tool written with simple regexes: <strong>it does not replace the validator or a human's eyes</strong>.</p>
<p><strong>You do not need to understand this code</strong> (about 140 lines using <code>vm</code>, regexes and <code>import</code>): just copy it exactly, run it, and read the lines marked <code>✗</code> or <code>~</code>. The <code>.mjs</code> extension (JavaScript module) lets Node understand the <code>import</code> statement with no extra setup; name it <code>.js</code> and Node will complain. The <code>vm</code> sandbox is like a sealed room: your <code>main.js</code> runs inside it so the functions can be tried without touching your machine. You need <strong>Node ≥ 18</strong>, and you must type the command while standing in <code>lab6/</code> (where <code>01-cham.mjs</code> sits next to the task folder).</p>
<pre><code class="language-javascript">// 01-cham.mjs — máy chấm TĨNH cho đề PE mô phỏng "Hội chợ sách cũ" (10 điểm).
// Chạy:  node 01-cham.mjs &lt;thư-mục-bài&gt;            (chấm đủ 10 điểm, gồm hàm JS của đề)
//        node 01-cham.mjs &lt;thư-mục-bài&gt; --chung    (bỏ phần hàm JS riêng của đề — dùng cho dự án của bạn)
// Đây là công cụ ÔN LUYỆN viết bằng regex; không phải thang điểm chính thức và không thay mắt người.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const goc = path.resolve(process.argv[2] ?? '.');
const chung = process.argv.includes('--chung');
const doc = (rel) =&gt; { try { return fs.readFileSync(path.join(goc, rel), 'utf8'); } catch { return null; } };

// Tồn tại ĐÚNG chữ hoa/thường (macOS/Windows che lỗi này, server Linux thì không)
function tonTaiChinhXac(rel) {
  let cur = goc;
  for (const doan of rel.split('/').filter((x) =&gt; x &amp;&amp; x !== '.')) {
    if (doan === '..') { cur = path.dirname(cur); continue; }
    let ds; try { ds = fs.readdirSync(cur); } catch { return false; }
    if (!ds.includes(doan)) return false;
    cur = path.join(cur, doan);
  }
  return true;
}
function moi(rel) { try { return fs.readdirSync(path.join(goc, rel)); } catch { return []; } }
function duyet(d, ra = []) {
  for (const t of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, t.name);
    if (t.isDirectory()) duyet(p, ra); else ra.push(path.relative(goc, p));
  }
  return ra;
}

const kq = []; // {nhom, ten, tối đa, đạt}
const them = (nhom, ten, max, dat, ghi = '') =&gt; kq.push({ nhom, ten, max, dat: dat === true ? max : dat === false ? 0 : dat, ghi });

const tenThat = moi('.').find((f) =&gt; f.toLowerCase() === 'index.html');
const html = doc('index.html') ?? '';
const css = doc('css/style.css') ?? '';
const js = doc('js/main.js') ?? '';

// A. Nộp bài (1.0)
them('A', 'có index.html (đúng chữ thường)', 0.3, tenThat === 'index.html', tenThat &amp;&amp; tenThat !== 'index.html' ? &#96;tên thật: &#36;{tenThat}&#96; : tenThat ? '' : 'không có tệp');
const loiDuong = [];
for (const m of html.matchAll(/(?:href|src)="([^"#]+)(?:#[^"]*)?"/g)) {
  const u = m[1];
  if (/^(https?:|mailto:|tel:|data:)/.test(u)) continue;
  if (/^(file:|[A-Za-z]:[&#92;&#92;/]|&#92;/)/.test(u)) { loiDuong.push(&#96;&#36;{u} (đường dẫn tuyệt đối/trên máy bạn)&#96;); continue; }
  if (!tonTaiChinhXac(u)) loiDuong.push(&#96;&#36;{u} (không thấy tệp)&#96;);
}
them('A', 'mọi href/src nội bộ trỏ tới tệp có thật', 0.5, html !== '' &amp;&amp; loiDuong.length === 0, loiDuong.slice(0, 3).join('; '));
const tenXau = html === '' ? ['không đọc được index.html'] : duyet(goc).filter((p) =&gt; p.split(path.sep).some((s) =&gt; /[&#92;sÀ-ỹ]|[A-Z]/.test(s)));
them('A', 'tên tệp/thư mục: chữ thường, không dấu cách, không dấu tiếng Việt', 0.2, tenXau.length === 0, tenXau.slice(0, 3).join('; '));

// B. HTML (2.0)
const dau = [/&lt;!DOCTYPE html&gt;/i.test(html), /&lt;html[^&gt;]*&#92;blang="[^"]+"/i.test(html), /&lt;meta&#92;s+charset=/i.test(html), /&lt;title&gt;&#92;s*&#92;S[^&lt;]*&lt;&#92;/title&gt;/i.test(html)];
them('B', 'doctype + lang + charset + title', 0.5, dau.every(Boolean), ['doctype', 'lang', 'charset', 'title'].filter((_, i) =&gt; !dau[i]).map((x) =&gt; 'thiếu ' + x).join(', '));
const kh = ['header', 'nav', 'main', 'footer'].filter((t) =&gt; !new RegExp(&#96;&lt;&#36;{t}[&#92;&#92;s&gt;]&#96;, 'i').test(html));
them('B', 'có header, nav, main, footer', 0.5, kh.length === 0, kh.map((x) =&gt; 'thiếu ' + x).join(', '));
const muc = [...html.matchAll(/&lt;h([1-6])[&#92;s&gt;]/gi)].map((m) =&gt; +m[1]);
let nhay = false; for (let i = 1; i &lt; muc.length; i++) if (muc[i] - muc[i - 1] &gt; 1) nhay = true;
const nH1 = muc.filter((x) =&gt; x === 1).length;
them('B', 'đúng 1 h1 và các h không nhảy cấp', 0.5, nH1 === 1 &amp;&amp; !nhay, &#96;h1=&#36;{nH1}&#36;{nhay ? ', có nhảy cấp' : ''}&#96;);
const imgs = [...html.matchAll(/&lt;img&#92;b[^&gt;]*&gt;/gi)].map((m) =&gt; m[0]);
const imgXau = imgs.filter((t) =&gt; !/&#92;balt="[^"]+"/.test(t) || !/&#92;bwidth="/.test(t) || !/&#92;bheight="/.test(t));
them('B', 'mọi img có alt không rỗng + width + height', 0.5, imgs.length &gt; 0 &amp;&amp; imgXau.length === 0, imgXau.length ? &#96;&#36;{imgXau.length}/&#36;{imgs.length} ảnh thiếu&#96; : imgs.length ? '' : 'không có ảnh');

// C. Bảng (1.0)
const t1 = /&lt;caption&gt;/i.test(html) &amp;&amp; /&lt;thead&gt;/i.test(html) &amp;&amp; /&lt;tbody&gt;/i.test(html) &amp;&amp; /&lt;th&#92;b[^&gt;]*scope="(col|row)"/i.test(html);
them('C', 'bảng có caption + thead + tbody + th scope', 0.6, t1);
them('C', 'bảng dùng rowspan hoặc colspan', 0.4, /&#92;b(rowspan|colspan)="[2-9]"/i.test(html));

// D. Form (1.5)
const truong = [...html.matchAll(/&lt;(input|select|textarea)&#92;b[^&gt;]*&gt;/gi)].map((m) =&gt; m[0]).filter((t) =&gt; !/type="(submit|button|hidden)"/i.test(t));
const khongLabel = truong.filter((t) =&gt; { const id = t.match(/&#92;bid="([^"]+)"/)?.[1]; return !id || !new RegExp(&#96;&lt;label[^&gt;]*&#92;&#92;bfor="&#36;{id}"&#96;, 'i').test(html); });
them('D', 'mọi ô nhập có id và &lt;label for&gt; khớp', 0.6, truong.length &gt;= 5 &amp;&amp; khongLabel.length === 0, khongLabel.length ? &#96;&#36;{khongLabel.length} ô thiếu label&#96; : truong.length &lt; 5 ? &#96;chỉ &#36;{truong.length} ô&#96; : '');
const loaiForm = [/type="email"/i.test(html), /&#92;brequired&#92;b/i.test(html), /&lt;select&#92;b[&#92;s&#92;S]*&lt;option&#92;b/i.test(html), /type="checkbox"/i.test(html), /&lt;textarea&#92;b/i.test(html), /&lt;button&#92;b[^&gt;]*type="submit"/i.test(html)];
them('D', 'có email, required, select/option, checkbox, textarea, nút submit', 0.6, loaiForm.every(Boolean), ['email', 'required', 'select', 'checkbox', 'textarea', 'submit'].filter((_, i) =&gt; !loaiForm[i]).join(', '));
them('D', 'có vùng thông báo kết quả (role="status")', 0.3, /role="status"/i.test(html));

// E. CSS (1.5)
them('E', 'link CSS ngoài tồn tại', 0.2, /&lt;link[^&gt;]+rel="stylesheet"[^&gt;]+href="css&#92;/style&#92;.css"/i.test(html) &amp;&amp; css !== '');
them('E', 'box-sizing: border-box', 0.2, /box-sizing&#92;s*:&#92;s*border-box/.test(css));
them('E', 'dùng display: flex', 0.4, /display&#92;s*:&#92;s*flex/.test(css));
them('E', 'dùng display: grid + grid-template-columns', 0.4, /display&#92;s*:&#92;s*grid/.test(css) &amp;&amp; /grid-template-columns/.test(css));
them('E', 'img { max-width: 100% }', 0.3, /img&#92;s*&#92;{[^}]*max-width&#92;s*:&#92;s*100%/.test(css));

// F. Responsive (1.0)
const vp = html.match(/&lt;meta&#92;s+name="viewport"&#92;s+content="([^"]*)"/i)?.[1] ?? '';
them('F', 'meta viewport đúng, không khoá zoom', 0.5, /width=device-width/.test(vp) &amp;&amp; !/user-scalable&#92;s*=&#92;s*no|maximum-scale&#92;s*=&#92;s*1(?!&#92;d)/.test(vp), vp ? '' : 'thiếu thẻ viewport');
const nMedia = (css.match(/@media&#92;s*&#92;([^)]*(min|max)-width/g) ?? []).length;
them('F', 'có ít nhất 2 khối @media theo bề rộng', 0.5, nMedia &gt;= 2, &#96;đang có &#36;{nMedia}&#96;);

// G. JS (2.0)
let mod = null, loiNap = '';
try { const sb = { module: { exports: {} }, console }; vm.runInNewContext(js, sb, { timeout: 1000 }); mod = sb.module.exports; } catch (e) { loiNap = String(e.message); }
if (!chung) {
  const tests = [];
  const V = mod?.validateRegistration;
  const ok = { fullName: 'Nguyễn An', email: 'an@fpt.edu.vn', studentId: 'se123456', kind: 'ban-sach', agree: true };
  const co = (o, k) =&gt; { try { return Object.keys(V(o)).includes(k); } catch { return false; } };
  if (typeof V === 'function') {
    tests.push(['hồ sơ hợp lệ → không lỗi', () =&gt; Object.keys(V(ok)).length === 0]);
    tests.push(['họ tên rỗng/khoảng trắng → lỗi fullName', () =&gt; co({ ...ok, fullName: '   ' }, 'fullName')]);
    tests.push(['email "abc@" → lỗi email', () =&gt; co({ ...ok, email: 'abc@' }, 'email')]);
    tests.push(['MSSV 5 số → lỗi studentId', () =&gt; co({ ...ok, studentId: 'SE12345' }, 'studentId')]);
    tests.push(['MSSV viết thường se123456 → hợp lệ', () =&gt; !co({ ...ok, studentId: 'se123456' }, 'studentId')]);
    tests.push(['chưa chọn hình thức → lỗi kind', () =&gt; co({ ...ok, kind: '' }, 'kind')]);
    tests.push(['chưa tick đồng ý → lỗi agree', () =&gt; co({ ...ok, agree: false }, 'agree')]);
    tests.push(['để trống tất cả → đủ 5 lỗi', () =&gt; Object.keys(V({})).length === 5]);
  }
  const chay = tests.map(([ten, f]) =&gt; { let r = false; try { r = !!f(); } catch { r = false; } return [ten, r]; });
  const dung = chay.filter((x) =&gt; x[1]).length;
  them('G', 'validateRegistration qua 8 phép thử', 0.8, dung * 0.8 / 8, typeof V === 'function' ? &#96;&#36;{dung}/8 phép thử&#96; : (loiNap || 'chưa có hàm validateRegistration'));
  const items = [{ category: 'a' }, { category: 'b' }, { category: 'a' }];
  const F = mod?.filterBooks; let n = 0, tot = 4;
  if (typeof F === 'function') {
    try { if (F(items, 'all').length === 3) n++; } catch {}
    try { if (F(items, 'a').length === 2) n++; } catch {}
    try { if (F(items, 'zzz').length === 0) n++; } catch {}
    try { const cp = items.slice(); F(items, 'a'); if (items.length === 3 &amp;&amp; items.every((x, i) =&gt; x === cp[i])) n++; } catch {}
  }
  them('G', 'filterBooks qua 4 phép thử', 0.5, n * 0.5 / tot, typeof F === 'function' ? &#96;&#36;{n}/&#36;{tot} phép thử&#96; : 'chưa có hàm filterBooks');
}
const dom = [/addEventListener&#92;(&#92;s*['"]submit['"]/.test(js), /preventDefault&#92;(&#92;)/.test(js), /textContent/.test(js), !/innerHTML/.test(js)];
them('G', 'submit + preventDefault + textContent, không innerHTML', 0.4, dom.every(Boolean) ? true : dom.filter(Boolean).length / 4 * 0.4 * 0, ['addEventListener submit', 'preventDefault', 'textContent', 'không dùng innerHTML'].filter((_, i) =&gt; !dom[i]).join(', '));
const sc = html.match(/&lt;script&#92;b[^&gt;]*src="js&#92;/main&#92;.js"[^&gt;]*&gt;/i)?.[0];
them('G', 'nạp js/main.js đúng đường dẫn và có defer', 0.3, !!sc &amp;&amp; /&#92;bdefer&#92;b/.test(sc), sc ? (/&#92;bdefer&#92;b/.test(sc) ? '' : 'thiếu defer') : 'không thấy thẻ script');

// In kết quả
console.log(&#96;Chấm thư mục: &#36;{path.basename(goc)}&#36;{chung ? '  (chế độ --chung: bỏ hàm JS riêng của đề)' : ''}&#96;);
let tong = 0, toiDa = 0;
for (const r of kq) {
  tong += r.dat; toiDa += r.max;
  const d = r.dat === r.max ? '✓' : r.dat &gt; 0 ? '~' : '✗';
  console.log(&#96;&#36;{d} [&#36;{r.nhom}] &#36;{r.ten}  (&#36;{r.dat.toFixed(2)}/&#36;{r.max.toFixed(2)})&#36;{r.ghi ? ' → ' + r.ghi : ''}&#96;);
}
console.log(&#96;TỔNG: &#36;{tong.toFixed(1)}/&#36;{toiDa.toFixed(1)}&#96;);</code></pre>
<p>Run it on the starter (standing in the folder that holds <code>01-cham.mjs</code>): <code>node 01-cham.mjs khoi-dau</code>. The real result:</p>
<div class="out">Chấm thư mục: khoi-dau
✓ [A] có index.html (đúng chữ thường)  (0.30/0.30)
✓ [A] mọi href/src nội bộ trỏ tới tệp có thật  (0.50/0.50)
✓ [A] tên tệp/thư mục: chữ thường, không dấu cách, không dấu tiếng Việt  (0.20/0.20)
✗ [B] doctype + lang + charset + title  (0.00/0.50) → thiếu lang
✗ [B] có header, nav, main, footer  (0.00/0.50) → thiếu header, thiếu nav, thiếu main, thiếu footer
✓ [B] đúng 1 h1 và các h không nhảy cấp  (0.50/0.50) → h1=1
✗ [B] mọi img có alt không rỗng + width + height  (0.00/0.50) → không có ảnh
✗ [C] bảng có caption + thead + tbody + th scope  (0.00/0.60)
✗ [C] bảng dùng rowspan hoặc colspan  (0.00/0.40)
✗ [D] mọi ô nhập có id và &lt;label for&gt; khớp  (0.00/0.60) → chỉ 0 ô
✗ [D] có email, required, select/option, checkbox, textarea, nút submit  (0.00/0.60) → email, required, select, checkbox, textarea, submit
✗ [D] có vùng thông báo kết quả (role="status")  (0.00/0.30)
✓ [E] link CSS ngoài tồn tại  (0.20/0.20)
✗ [E] box-sizing: border-box  (0.00/0.20)
✗ [E] dùng display: flex  (0.00/0.40)
✗ [E] dùng display: grid + grid-template-columns  (0.00/0.40)
✗ [E] img { max-width: 100% }  (0.00/0.30)
✗ [F] meta viewport đúng, không khoá zoom  (0.00/0.50) → thiếu thẻ viewport
✗ [F] có ít nhất 2 khối @media theo bề rộng  (0.00/0.50) → đang có 0
~ [G] validateRegistration qua 8 phép thử  (0.20/0.80) → 2/8 phép thử
~ [G] filterBooks qua 4 phép thử  (0.25/0.50) → 2/4 phép thử
✗ [G] submit + preventDefault + textContent, không innerHTML  (0.00/0.40) → addEventListener submit, preventDefault, textContent
✗ [G] nạp js/main.js đúng đường dẫn và có defer  (0.00/0.30) → thiếu defer
TỔNG: 2.1/10.0</div>
<p>Read it like a report card: each line is one criterion, <code>✗</code> means all marks lost, <code>~</code> means partial. The two group-G lines are <strong>not 0</strong> even though the functions are unwritten: the empty function returns <code>{}</code>, so the tests "valid record → no errors" and "lowercase student ID is valid" pass <em>by accident</em>; and <code>filterBooks</code> returns the whole array, so it passes "all" and "does not change the original array". Lesson: <strong>a test only checks what it aims at</strong>; to trust a function you need tests of both kinds, "must report an error" and "must not report an error".</p>

<h3>Requirements of the task (do them in order — this is also the order to follow in an exam)</h3>
<ol>
<li><strong>R1 — Skeleton and semantic tags (groups A, B).</strong> Add <code>lang="vi"</code> and the viewport tag; build <code>header</code> (logo, h1, <code>nav</code> with 3 anchor links), <code>main</code>, <code>footer</code>. Every image has <code>alt</code>, <code>width</code>, <code>height</code>.</li>
<li><strong>R2 — Hero.</strong> One <code>h2</code>, one sentence and the image <code>img/banner.svg</code>.</li>
<li><strong>R3 — Featured books (groups B, E).</strong> 6 <code>figure</code> + <code>figcaption</code> cards in a grid; each card has <code>data-category</code> equal to <code>giao-trinh</code>, <code>van-hoc</code> or <code>ky-nang</code>; four filter buttons with <code>data-loc</code>.</li>
<li><strong>R4 — Schedule table (group C).</strong> <code>caption</code>, <code>thead</code>/<code>tbody</code>, <code>th scope</code>; the cells "Monday" and "Tuesday" use <code>rowspan="2"</code>; the "Lunch break" row uses <code>colspan="3"</code>.</li>
<li><strong>R5 — Form (group D).</strong> Five fields (full name, email, student ID, kind, note) + a tick box + a <code>type="submit"</code> button + a <code>role="status"</code> area; <code>label for</code> matches each <code>id</code>.</li>
<li><strong>R6 — CSS (groups E, F).</strong> Write for phones first (mobile-first); the header uses Flexbox, the book grid uses Grid 1 → 2 → 3 columns (breakpoints 600px, 900px); <code>box-sizing: border-box</code>; images <code>max-width: 100%</code>; the table must not make the page scroll sideways on a phone.</li>
<li><strong>R7 — <code>validateRegistration(data)</code> (group G).</strong> Takes <code>{fullName, email, studentId, kind, agree}</code> and returns an <strong>error object</strong> (keys are field names, values are Vietnamese error messages); if valid it returns <code>{}</code>. Rules: the name has ≥ 2 characters after trimming whitespace; the email looks like <code>name@domain.dot</code>; the student ID is 2 letters + 6 digits (case-insensitive; this is a convention of this task); a kind must be chosen; the agree box must be ticked.</li>
<li><strong>R8 — <code>filterBooks(items, category)</code> (group G).</strong> <code>'all'</code> returns a copy of the whole array; any other category returns the elements whose <code>category</code> matches; an unknown category returns an empty array; it <strong>must not change the original array</strong>.</li>
<li><strong>R9 — Wire up the DOM (group G).</strong> Form: catch the <code>submit</code> event, call <code>preventDefault()</code>, show an error beside each field and a summary sentence using <code>textContent</code>. Filter buttons: hide/show cards with the <code>hidden</code> attribute and update the sentence "Đang hiện n/6 quyển" (showing n of 6 books).</li>
<li><strong>R10 — Self-check and hand in.</strong> Run the checker, open the page at 360px/768px/1280px, no red line in the Console, check the file names.</li>
</ol>

<h3>Splitting the time for this task and keeping a time log</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">0–10′</span><span class="lz-t">Read the task + skeleton</span><span class="lz-d">Underline the verbs, make the R1–R10 table, create the folder.</span></div>
<div class="lz-step"><span class="lz-k">10–35′</span><span class="lz-t">HTML with full content</span><span class="lz-d">R1–R5. No CSS yet; the page is ugly but complete.</span></div>
<div class="lz-step"><span class="lz-k">35–65′</span><span class="lz-t">CSS</span><span class="lz-d">R6: layout first, colours after.</span></div>
<div class="lz-step"><span class="lz-k">65–80′</span><span class="lz-t">JavaScript</span><span class="lz-d">R7–R9, the simplest version that works.</span></div>
<div class="lz-step"><span class="lz-k">80–95′</span><span class="lz-t">Responsive</span><span class="lz-d">Shrink the window to 360px, 600px, 900px; fix the book grid and the table.</span></div>
<div class="lz-step"><span class="lz-k">95–110′</span><span class="lz-t">Check + package</span><span class="lz-d">Run the checker, verify file names and paths, package for hand-in.</span></div>
</div>
<p>The six steps add up to 110 minutes; the <strong>last 10 minutes (110–120′) are a buffer</strong> for accidents. There is a <strong>hard milestone at minute 90</strong> (the constant <code>MOC_CUNG = 90</code> in the code below): by then you must have a <em>working version that meets the main requirements</em>, meaning the first four steps (read, HTML, CSS, JavaScript) are done; Responsive and Check are only tuning and reviewing. If minute 90 arrives without such a version, drop the decoration and connect what is missing — an ugly page that works beats a pretty one that is incomplete.</p>
<p>The minutes above are <strong>my suggestion</strong> (in the spirit of the table in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d6-2-on-pe">lesson T.2</a>); adjust them to your own speed. The tool below compares your time log with the plan. The <code>nhatKy</code> array in the code is an <strong>example I typed by hand</strong> just to run the tool — replace it with the real times of your practice run:</p>
<pre><code class="language-javascript">// 03-nhat-ky-gio.mjs — so nhật ký giờ của một lần thi thử với kế hoạch 120 phút.
// Nhật ký dưới đây là VÍ DỤ MINH HOẠ do tác giả nhập tay để chạy công cụ, không phải số đo của ai.
// Bạn thay mảng nhatKy bằng giờ THẬT của lần thi thử của mình (phút tính từ lúc bắt đầu).
const MOC_CUNG = 90; // mốc cứng: đến phút 90 phải có bản chạy đủ yêu cầu chính (HTML + CSS + JavaScript)
const kehoach = [
  { buoc: 'Đọc đề + khung thư mục', den: 10 },
  { buoc: 'HTML đủ nội dung', den: 35 },
  { buoc: 'CSS bố cục + giao diện', den: 65 },
  { buoc: 'JavaScript', den: 80 },
  { buoc: 'Responsive', den: 95 },
  { buoc: 'Kiểm + đóng gói', den: 110 },
];
const nhatKy = [14, 46, 80, 101, 112, 121]; // phút thực tế xong từng bước (ví dụ)
let canh = false;
kehoach.forEach((k, i) =&gt; {
  const lech = nhatKy[i] - k.den;
  const nhan = lech &lt;= 0 ? 'đúng/sớm' : 'TRỄ ' + lech + ' phút';
  console.log(String(k.den).padStart(3) + "' kế hoạch | " + String(nhatKy[i]).padStart(3) + "' thực tế | " + nhan.padEnd(12) + ' | ' + k.buoc);
});
const buocXongTruocMoc = nhatKy.filter((p) =&gt; p &lt;= MOC_CUNG).length;
console.log('Đến phút ' + MOC_CUNG + ' đã xong ' + buocXongTruocMoc + '/' + kehoach.length + ' bước.');
const buocCan = kehoach.filter((k) =&gt; k.den &lt;= MOC_CUNG).length; // số bước kế hoạch xếp xong trước mốc (ở đây là 4, gồm JavaScript)
if (buocXongTruocMoc &lt; buocCan) { canh = true; console.log('CẢNH BÁO: kế hoạch cần xong ' + buocCan + ' bước (có JavaScript) trước phút ' + MOC_CUNG + ' — hãy cắt trang trí để có bản chạy được.'); }
if (nhatKy[nhatKy.length - 1] &gt; 120) { canh = true; console.log('CẢNH BÁO: bước cuối xong ở phút ' + nhatKy[nhatKy.length - 1] + ' &gt; 120 — vượt giờ thi.'); }
const buocTreSom = kehoach.findIndex((k, i) =&gt; nhatKy[i] - k.den &gt; 5);
if (buocTreSom &gt;= 0) console.log('Bước trễ đầu tiên (quá 5 phút): "' + kehoach[buocTreSom].buoc + '" → lần sau cắt bớt phần trang trí ở bước này.');
if (!canh) console.log('Không vượt giờ.');</code></pre>
<p>Run <code>node 03-nhat-ky-gio.mjs</code>:</p>
<div class="out"> 10' kế hoạch |  14' thực tế | TRỄ 4 phút   | Đọc đề + khung thư mục
 35' kế hoạch |  46' thực tế | TRỄ 11 phút  | HTML đủ nội dung
 65' kế hoạch |  80' thực tế | TRỄ 15 phút  | CSS bố cục + giao diện
 80' kế hoạch | 101' thực tế | TRỄ 21 phút  | JavaScript
 95' kế hoạch | 112' thực tế | TRỄ 17 phút  | Responsive
110' kế hoạch | 121' thực tế | TRỄ 11 phút  | Kiểm + đóng gói
Đến phút 90 đã xong 3/6 bước.
CẢNH BÁO: kế hoạch cần xong 4 bước (có JavaScript) trước phút 90 — hãy cắt trang trí để có bản chạy được.
CẢNH BÁO: bước cuối xong ở phút 121 &gt; 120 — vượt giờ thi.
Bước trễ đầu tiên (quá 5 phút): "HTML đủ nội dung" → lần sau cắt bớt phần trang trí ở bước này.</div>
<p>The line "Đến phút 90 đã xong 3/6 bước" (by minute 90, 3 of 6 steps done) means: at minute 90 this person has finished only the first three steps (JavaScript is missing) while the plan needs four, so the tool prints the hard-milestone warning. What the tool shows: the delay <em>accumulates</em> — the first step is 4 minutes late, by the JavaScript step you are 21 minutes late. A real candidate in this situation has to decide at minute 35: cut the CSS decoration, or drop an optional JavaScript feature? It is better to hand in a page missing one side feature but working than a pretty page whose form does nothing.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — making each block beautiful one at a time.</strong> You finish a glossy header and only then move on; by minute 90 there is still no table and no form (the two blocks worth the most marks). How to avoid it: full HTML content first (ugly is fine), CSS next, JavaScript after that; always have a working version at every moment.</p></div>

<h3>Hints in three levels — try first, open the next level only when stuck</h3>
<h4>Level 1 — a way of thinking</h4>
<ul>
<li>HTML: do not think about colours yet. Ask "which tag is this block?": a menu → <code>nav</code>, one book card → <code>figure</code>, the schedule → <code>table</code>.</li>
<li>Table: when cells are merged, the rows below are <em>missing</em> a cell. Count the columns of each row.</li>
<li>Form: every field needs a pair <code>id</code> (on the field) ↔ <code>for</code> (on the label).</li>
<li>CSS: write for 360px first; ask "at what width does the grid feel cramped?" and only then add <code>@media</code>.</li>
<li>JS: write the two pure functions first, test them with Node, then wire the DOM.</li>
</ul>
<h4>Level 2 — tools and names</h4>
<ul>
<li>Grid: <code>display: grid; grid-template-columns: 1fr;</code> then inside <code>@media (min-width: 600px)</code> change it to <code>repeat(2, 1fr)</code>.</li>
<li>Merged cells: <code>&lt;th scope="row" rowspan="2"&gt;</code> and <code>&lt;td colspan="3"&gt;</code>.</li>
<li>Validation: use <code>String(x || '').trim()</code> to survive missing values; for the student ID use the regex <code>/^[A-Za-z]{2}[0-9]{6}$/</code>.</li>
<li>Filter: <code>items.filter(it =&gt; it.category === category)</code>; return <code>items.slice()</code> for <code>'all'</code>.</li>
<li>Show/hide: <code>element.hidden = true/false</code>.</li>
</ul>
<h4>Level 3 — close to the solution</h4>
<ul>
<li>The form needs <code>novalidate</code> if you check it yourself with JS (otherwise the browser blocks it before your JS runs).</li>
<li>In JS: <code>form.addEventListener('submit', e =&gt; { e.preventDefault(); … })</code>; put each field's error into <code>&lt;small class="loi" data-for="email"&gt;</code> and assign <code>el.textContent = errors[el.dataset.for] || ''</code>.</li>
<li>Add <code>[hidden] { display: none !important; }</code> to the CSS so the <code>hidden</code> attribute always wins.</li>
<li>Wrap the table in <code>&lt;div class="bang-cuon"&gt;</code> with <code>overflow-x: auto</code> so a wide table scrolls <em>inside its frame</em> instead of dragging the whole page.</li>
</ul>

<h3>✅ Reference solution (read only after you finish)</h3>
<p>The three files below are my solution. The checker gives exactly 10/10 (run for real further down). Read them to <strong>compare</strong> with your own work, not to copy.</p>
<p><strong><code>index.html</code>:</strong></p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Hội chợ sách cũ FPTU – Book Swap&lt;/title&gt;
  &lt;link rel="stylesheet" href="css/style.css"&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;header class="site-header" id="top"&gt;
    &lt;a class="brand" href="#top"&gt;&lt;img src="img/logo.svg" alt="Logo Hội chợ sách cũ" width="48" height="48"&gt;&lt;/a&gt;
    &lt;h1&gt;Hội chợ sách cũ FPTU&lt;/h1&gt;
    &lt;nav aria-label="Menu chính"&gt;
      &lt;a href="#sach"&gt;Sách nổi bật&lt;/a&gt;
      &lt;a href="#lich"&gt;Lịch hội chợ&lt;/a&gt;
      &lt;a href="#dang-ky"&gt;Đăng ký gian hàng&lt;/a&gt;
    &lt;/nav&gt;
  &lt;/header&gt;

  &lt;main&gt;
    &lt;section class="hero"&gt;
      &lt;h2&gt;Sách cũ, tri thức mới&lt;/h2&gt;
      &lt;p&gt;Mang sách bạn đã học xong đến trao tay cho khoá sau.&lt;/p&gt;
      &lt;img src="img/banner.svg" alt="Giá sách với nhiều quyển sách nhiều màu" width="960" height="320"&gt;
    &lt;/section&gt;

    &lt;section id="sach"&gt;
      &lt;h2&gt;Sách nổi bật&lt;/h2&gt;
      &lt;p class="loc" role="group" aria-label="Lọc theo thể loại"&gt;
        &lt;button type="button" data-loc="all" class="dang-chon"&gt;Tất cả&lt;/button&gt;
        &lt;button type="button" data-loc="giao-trinh"&gt;Giáo trình&lt;/button&gt;
        &lt;button type="button" data-loc="van-hoc"&gt;Văn học&lt;/button&gt;
        &lt;button type="button" data-loc="ky-nang"&gt;Kỹ năng&lt;/button&gt;
      &lt;/p&gt;
      &lt;div class="the-sach" id="ds-sach"&gt;
        &lt;figure data-category="giao-trinh"&gt;&lt;img src="img/sach-1.svg" alt="Bìa sách Nhập môn lập trình" width="320" height="200"&gt;&lt;figcaption&gt;Nhập môn lập trình&lt;/figcaption&gt;&lt;/figure&gt;
        &lt;figure data-category="giao-trinh"&gt;&lt;img src="img/sach-2.svg" alt="Bìa sách Cơ sở dữ liệu" width="320" height="200"&gt;&lt;figcaption&gt;Cơ sở dữ liệu&lt;/figcaption&gt;&lt;/figure&gt;
        &lt;figure data-category="van-hoc"&gt;&lt;img src="img/sach-3.svg" alt="Bìa tiểu thuyết Dế Mèn phiêu lưu ký" width="320" height="200"&gt;&lt;figcaption&gt;Dế Mèn phiêu lưu ký&lt;/figcaption&gt;&lt;/figure&gt;
        &lt;figure data-category="van-hoc"&gt;&lt;img src="img/sach-4.svg" alt="Bìa tập truyện ngắn" width="320" height="200"&gt;&lt;figcaption&gt;Tuyển tập truyện ngắn&lt;/figcaption&gt;&lt;/figure&gt;
        &lt;figure data-category="ky-nang"&gt;&lt;img src="img/sach-5.svg" alt="Bìa sách Kỹ năng thuyết trình" width="320" height="200"&gt;&lt;figcaption&gt;Kỹ năng thuyết trình&lt;/figcaption&gt;&lt;/figure&gt;
        &lt;figure data-category="ky-nang"&gt;&lt;img src="img/sach-6.svg" alt="Bìa sách Quản lý thời gian" width="320" height="200"&gt;&lt;figcaption&gt;Quản lý thời gian&lt;/figcaption&gt;&lt;/figure&gt;
      &lt;/div&gt;
      &lt;p id="dem-sach" role="status"&gt;Đang hiện 6/6 quyển&lt;/p&gt;
    &lt;/section&gt;

    &lt;section id="lich"&gt;
      &lt;h2&gt;Lịch hội chợ&lt;/h2&gt;
      &lt;div class="bang-cuon"&gt;
        &lt;table&gt;
          &lt;caption&gt;Lịch ba ngày hội chợ&lt;/caption&gt;
          &lt;thead&gt;&lt;tr&gt;&lt;th scope="col"&gt;Ngày&lt;/th&gt;&lt;th scope="col"&gt;Giờ&lt;/th&gt;&lt;th scope="col"&gt;Hoạt động&lt;/th&gt;&lt;/tr&gt;&lt;/thead&gt;
          &lt;tbody&gt;
            &lt;tr&gt;&lt;th scope="row" rowspan="2"&gt;Thứ Hai&lt;/th&gt;&lt;td&gt;08:00–11:30&lt;/td&gt;&lt;td&gt;Nhận sách của các gian hàng&lt;/td&gt;&lt;/tr&gt;
            &lt;tr&gt;&lt;td&gt;13:30–17:00&lt;/td&gt;&lt;td&gt;Dựng gian hàng&lt;/td&gt;&lt;/tr&gt;
            &lt;tr&gt;&lt;th scope="row" rowspan="2"&gt;Thứ Ba&lt;/th&gt;&lt;td&gt;08:00–11:30&lt;/td&gt;&lt;td&gt;Hội chợ mở cửa&lt;/td&gt;&lt;/tr&gt;
            &lt;tr&gt;&lt;td&gt;13:30–17:00&lt;/td&gt;&lt;td&gt;Đổi sách và bán sách&lt;/td&gt;&lt;/tr&gt;
            &lt;tr&gt;&lt;th scope="row"&gt;Thứ Tư&lt;/th&gt;&lt;td&gt;08:00–17:00&lt;/td&gt;&lt;td&gt;Tổng kết và dọn gian hàng&lt;/td&gt;&lt;/tr&gt;
            &lt;tr&gt;&lt;td colspan="3"&gt;Nghỉ trưa: 11:30–13:30 mỗi ngày&lt;/td&gt;&lt;/tr&gt;
          &lt;/tbody&gt;
        &lt;/table&gt;
      &lt;/div&gt;
    &lt;/section&gt;

    &lt;section id="dang-ky"&gt;
      &lt;h2&gt;Đăng ký gian hàng&lt;/h2&gt;
      &lt;form id="dang-ky-form" novalidate&gt;
        &lt;p&gt;&lt;label for="ho-ten"&gt;Họ và tên&lt;/label&gt;&lt;input id="ho-ten" name="fullName" type="text" required minlength="2"&gt;&lt;small class="loi" data-for="fullName"&gt;&lt;/small&gt;&lt;/p&gt;
        &lt;p&gt;&lt;label for="email"&gt;Email&lt;/label&gt;&lt;input id="email" name="email" type="email" required&gt;&lt;small class="loi" data-for="email"&gt;&lt;/small&gt;&lt;/p&gt;
        &lt;p&gt;&lt;label for="mssv"&gt;Mã số sinh viên (2 chữ + 6 số)&lt;/label&gt;&lt;input id="mssv" name="studentId" type="text" required maxlength="8"&gt;&lt;small class="loi" data-for="studentId"&gt;&lt;/small&gt;&lt;/p&gt;
        &lt;p&gt;&lt;label for="loai"&gt;Hình thức&lt;/label&gt;
          &lt;select id="loai" name="kind" required&gt;
            &lt;option value=""&gt;-- Chọn hình thức --&lt;/option&gt;
            &lt;option value="ban-sach"&gt;Bán sách&lt;/option&gt;
            &lt;option value="trao-doi"&gt;Trao đổi sách&lt;/option&gt;
            &lt;option value="quyen-gop"&gt;Quyên góp sách&lt;/option&gt;
          &lt;/select&gt;&lt;small class="loi" data-for="kind"&gt;&lt;/small&gt;&lt;/p&gt;
        &lt;p&gt;&lt;label for="ghi-chu"&gt;Ghi chú (không bắt buộc)&lt;/label&gt;&lt;textarea id="ghi-chu" name="note" rows="3"&gt;&lt;/textarea&gt;&lt;/p&gt;
        &lt;p&gt;&lt;input id="dong-y" name="agree" type="checkbox"&gt; &lt;label for="dong-y"&gt;Tôi đồng ý với nội quy hội chợ&lt;/label&gt;&lt;small class="loi" data-for="agree"&gt;&lt;/small&gt;&lt;/p&gt;
        &lt;p&gt;&lt;button type="submit"&gt;Gửi đăng ký&lt;/button&gt;&lt;/p&gt;
        &lt;p id="ket-qua" role="status"&gt;&lt;/p&gt;
      &lt;/form&gt;
    &lt;/section&gt;
  &lt;/main&gt;

  &lt;footer&gt;&lt;p&gt;&amp;copy; 2026 Hội chợ sách cũ FPTU (đề thi thử)&lt;/p&gt;&lt;/footer&gt;
  &lt;script src="js/main.js" defer&gt;&lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p>Details a marker sees at once: each <code>label for="…"</code> matches an <code>id="…"</code>; the table has a <code>caption</code>; the "Monday" cell merges two rows so the second row of that day <em>has only two cells</em> (time, activity); the "Lunch break" row has a single <code>colspan="3"</code> cell; the form has <code>novalidate</code> because we validate with JS; the script has <code>defer</code> so it runs after the page is built (which is why <code>getElementById</code> finds the form).</p>
<p><strong><code>css/style.css</code>:</strong></p>
<pre><code class="language-css">/* Hội chợ sách cũ — mobile-first: viết cho điện thoại trước, mở rộng bằng min-width */
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font-family: Arial, Helvetica, sans-serif; line-height: 1.5; color: #222; background: #fafafa; }
img { max-width: 100%; height: auto; display: block; }
[hidden] { display: none !important; }

.site-header { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; padding: 12px 16px; background: #355070; color: #fff; }
.site-header h1 { margin: 0; font-size: 1.25rem; flex: 1 1 auto; }
.site-header nav { display: flex; flex-wrap: wrap; gap: 8px 16px; }
.site-header a { color: #fff; }
nav a { display: inline-block; padding: 10px 4px; }

main { max-width: 1000px; margin: 0 auto; padding: 0 16px 24px; }
.hero { padding: 16px 0; }
.hero img { width: 100%; border-radius: 8px; }
h2 { margin-top: 28px; }

.loc button { min-height: 44px; padding: 0 14px; margin: 0 6px 6px 0; border: 1px solid #355070; background: #fff; border-radius: 6px; cursor: pointer; }
.loc button.dang-chon { background: #355070; color: #fff; }

.the-sach { display: grid; grid-template-columns: 1fr; gap: 16px; }
.the-sach figure { margin: 0; background: #fff; border: 1px solid #ddd; border-radius: 8px; overflow: hidden; }
.the-sach figcaption { padding: 8px; text-align: center; }

.bang-cuon { overflow-x: auto; }
table { border-collapse: collapse; width: 100%; min-width: 420px; background: #fff; }
caption { text-align: left; font-weight: bold; padding: 8px 0; }
th, td { border: 1px solid #ccc; padding: 8px; text-align: left; }
thead th { background: #355070; color: #fff; }

form p { display: flex; flex-direction: column; gap: 4px; margin: 0 0 14px; }
input, select, textarea { min-height: 44px; padding: 8px; font: inherit; }
input[type="checkbox"] { min-height: 0; width: 20px; height: 20px; }
button[type="submit"] { min-height: 44px; padding: 0 20px; background: #355070; color: #fff; border: 0; border-radius: 6px; cursor: pointer; }
.loi { color: #b00020; min-height: 1.2em; }
#ket-qua.ok { color: #1b5e20; font-weight: bold; }
#ket-qua.loi { color: #b00020; }

footer { text-align: center; padding: 12px; background: #eee; }

@media (min-width: 600px) {
  .the-sach { grid-template-columns: repeat(2, 1fr); }
  .site-header h1 { font-size: 1.6rem; }
}
@media (min-width: 900px) {
  .the-sach { grid-template-columns: repeat(3, 1fr); }
}</code></pre>
<p>Read three places: (1) everything is written for phones, and the two <code>@media (min-width)</code> blocks at the end go <strong>small first, large after</strong> (lesson 4.2); (2) <code>[hidden]</code> has <code>!important</code> so that even if you later give the cards <code>display: flex</code>, a hidden card stays hidden; (3) <code>.bang-cuon</code> together with the table's <code>min-width</code> lets the table scroll sideways inside a narrow frame.</p>
<p><strong><code>js/main.js</code>:</strong></p>
<pre><code class="language-javascript">// Logic thuần (không đụng DOM): chạy thử được bằng Node.
function validateRegistration(data) {
  const errors = {};
  if (String(data.fullName || '').trim().length &lt; 2) errors.fullName = 'Họ tên cần ít nhất 2 ký tự';
  if (!/^[^&#92;s@]+@[^&#92;s@]+&#92;.[^&#92;s@]+$/.test(String(data.email || '').trim())) errors.email = 'Email chưa đúng dạng ten@tenmien.vn';
  if (!/^[A-Za-z]{2}[0-9]{6}$/.test(String(data.studentId || '').trim())) errors.studentId = 'Mã số sinh viên gồm 2 chữ và 6 số, ví dụ SE000001';
  if (!data.kind) errors.kind = 'Hãy chọn hình thức';
  if (data.agree !== true) errors.agree = 'Bạn cần đồng ý nội quy';
  return errors;
}

function filterBooks(items, category) {
  if (category === 'all') return items.slice();
  return items.filter(function (it) { return it.category === category; });
}

// Phần chạm DOM: chỉ chạy trong trình duyệt.
if (typeof document !== 'undefined') {
  const form = document.getElementById('dang-ky-form');
  const ketQua = document.getElementById('ket-qua');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const errors = validateRegistration({
      fullName: form.fullName.value,
      email: form.email.value,
      studentId: form.studentId.value,
      kind: form.kind.value,
      agree: form.agree.checked
    });
    form.querySelectorAll('.loi[data-for]').forEach(function (el) {
      el.textContent = errors[el.dataset.for] || '';
    });
    const n = Object.keys(errors).length;
    if (n &gt; 0) {
      ketQua.className = 'loi';
      ketQua.textContent = 'Còn ' + n + ' ô chưa đúng, hãy sửa rồi gửi lại.';
    } else {
      ketQua.className = 'ok';
      ketQua.textContent = 'Đã nhận đăng ký của ' + form.fullName.value.trim() + '.';
    }
  });

  const cards = Array.from(document.querySelectorAll('#ds-sach figure'));
  const dem = document.getElementById('dem-sach');
  document.querySelectorAll('.loc button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const items = cards.map(function (c) { return { el: c, category: c.dataset.category }; });
      const hien = filterBooks(items, btn.dataset.loc);
      items.forEach(function (it) { it.el.hidden = !hien.includes(it); });
      document.querySelectorAll('.loc button').forEach(function (b) { b.classList.toggle('dang-chon', b === btn); });
      dem.textContent = 'Đang hiện ' + hien.length + '/' + items.length + ' quyển';
    });
  });
}

if (typeof module !== 'undefined') module.exports = { validateRegistration, filterBooks };</code></pre>
<p>Notice: <code>validateRegistration</code> and <code>filterBooks</code> never touch <code>document</code>, so they run in Node; only the part under <code>if (typeof document !== 'undefined')</code> touches the DOM. The success message uses <code>textContent</code> with the name the user typed — with <code>innerHTML</code>, someone typing <code>&lt;img src=x onerror=…&gt;</code> into the name box would make the page run their code (that is XSS, mentioned in lesson 3.7).</p>
<p>Mark the solution: <code>node 01-cham.mjs loi-giai</code>:</p>
<div class="out">Chấm thư mục: loi-giai
✓ [A] có index.html (đúng chữ thường)  (0.30/0.30)
✓ [A] mọi href/src nội bộ trỏ tới tệp có thật  (0.50/0.50)
✓ [A] tên tệp/thư mục: chữ thường, không dấu cách, không dấu tiếng Việt  (0.20/0.20)
✓ [B] doctype + lang + charset + title  (0.50/0.50)
✓ [B] có header, nav, main, footer  (0.50/0.50)
✓ [B] đúng 1 h1 và các h không nhảy cấp  (0.50/0.50) → h1=1
✓ [B] mọi img có alt không rỗng + width + height  (0.50/0.50)
✓ [C] bảng có caption + thead + tbody + th scope  (0.60/0.60)
✓ [C] bảng dùng rowspan hoặc colspan  (0.40/0.40)
✓ [D] mọi ô nhập có id và &lt;label for&gt; khớp  (0.60/0.60)
✓ [D] có email, required, select/option, checkbox, textarea, nút submit  (0.60/0.60)
✓ [D] có vùng thông báo kết quả (role="status")  (0.30/0.30)
✓ [E] link CSS ngoài tồn tại  (0.20/0.20)
✓ [E] box-sizing: border-box  (0.20/0.20)
✓ [E] dùng display: flex  (0.40/0.40)
✓ [E] dùng display: grid + grid-template-columns  (0.40/0.40)
✓ [E] img { max-width: 100% }  (0.30/0.30)
✓ [F] meta viewport đúng, không khoá zoom  (0.50/0.50)
✓ [F] có ít nhất 2 khối @media theo bề rộng  (0.50/0.50) → đang có 2
✓ [G] validateRegistration qua 8 phép thử  (0.80/0.80) → 8/8 phép thử
✓ [G] filterBooks qua 4 phép thử  (0.50/0.50) → 4/4 phép thử
✓ [G] submit + preventDefault + textContent, không innerHTML  (0.40/0.40)
✓ [G] nạp js/main.js đúng đường dẫn và có defer  (0.30/0.30)
TỔNG: 10.0/10.0</div>

<h3>Run it step by step: look with your eyes before trusting the score</h3>
<p>The checker cannot see the interface. Once the score is full, do these six things on your page (or on <code>loi-giai/index.html</code>):</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Open it in a browser and look it over</div><div class="lz-nsub">You will see: a dark-blue top bar with a logo, a title and 3 links; the cover image; six book cards; the schedule table; the form. Compare with the six-block diagram in "The task".</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">DevTools → turn on the Device Toolbar (Ctrl+Shift+M, or Cmd+Shift+M on Mac)</div><div class="lz-nsub">Choose width 360. You will see a 1-column book grid, a table that scrolls sideways <em>inside its frame</em>, and no horizontal scrollbar on the page. Drag to 700 → 2 columns; 1000 → 3 columns.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Click "Gửi đăng ký" (Submit) while everything is empty</div><div class="lz-nsub">You will see 5 red lines beside the five fields and the sentence "Còn 5 ô chưa đúng…". The Console shows no red line.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Fill it in correctly and submit</div><div class="lz-nsub">For example student ID <code>se123456</code>, email <code>an@fpt.edu.vn</code>, choose a kind, tick agree. A green line "Đã nhận đăng ký của …" appears and the red lines disappear.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Click the filter buttons</div><div class="lz-nsub">"Văn học" (Literature) leaves only 2 cards and the line "Đang hiện 2/6 quyển"; the selected button turns dark blue. In the Elements tab the hidden cards carry the <code>hidden</code> attribute.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Network tab, reload (Ctrl+R)</div><div class="lz-nsub">Every image/CSS/JS row has status 200; one red 404 row means a wrong path or wrong upper/lower case.</div></div></div>
</div>
<div class="callout ok">You do not need a "Figma-perfect page": a PE marker checks <em>the requirements</em> first and beauty second. The six steps take about ten minutes and catch what the checker cannot see (for example, a filter button that does not change colour).</div>

<h3>Studying the lost marks: the same solution, seven things broken</h3>
<p>The program below (save it as <code>02-tao-bai-loi.mjs</code> in <code>lab6/</code>, next to the <code>loi-giai/</code> folder you build from the three files in the solution section above plus the images from <code>00-tao-anh.mjs</code>) copies the solution to <code>bai-loi/</code> and then <strong>breaks seven things on purpose</strong>, each one a mistake candidates often make, and marks the broken copy:</p>
<pre><code class="language-javascript">// 02-tao-bai-loi.mjs — copy bài giải sang bai-loi/ rồi phá CÓ CHỦ ĐÍCH 7 chỗ (mỗi chỗ là một lỗi mất điểm thường gặp),
// sau đó chạy máy chấm trên bản đã phá. Chạy: node 02-tao-bai-loi.mjs
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
fs.rmSync('bai-loi', { recursive: true, force: true });
fs.cpSync('loi-giai', 'bai-loi', { recursive: true });
const sua = (f, fn) =&gt; fs.writeFileSync(f, fn(fs.readFileSync(f, 'utf8')));
const phaHtml = (s) =&gt; s
  .replace(/&lt;meta name="viewport"[^&gt;]*&gt;&#92;n?/, '')                       // 1. quên viewport
  .replace(/&lt;caption&gt;[^&lt;]*&lt;&#92;/caption&gt;&#92;n?&#92;s*/, '')                       // 2. bảng không caption
  .replace('&lt;label for="email"&gt;', '&lt;label for="mail"&gt;');                // 3. label for không khớp id
sua('bai-loi/index.html', phaHtml);
sua('bai-loi/js/main.js', (s) =&gt; s.replace("ketQua.textContent = 'Đã nhận", "ketQua.innerHTML = 'Đã nhận")); // 4. innerHTML với dữ liệu người dùng
fs.renameSync('bai-loi/img', 'bai-loi/Img');                            // 5. thư mục ảnh viết hoa → đường dẫn img/ hỏng trên Linux
fs.renameSync('bai-loi/index.html', 'bai-loi/Index.html');              // 6. tên tệp nộp sai chữ hoa
fs.renameSync('bai-loi/css/style.css', 'bai-loi/css/Style Chinh.css');  // 7. tên tệp có dấu cách + chữ hoa
console.log('Đã tạo bai-loi/ với 7 lỗi. Chấm:');
console.log(execFileSync('node', ['01-cham.mjs', 'bai-loi'], { encoding: 'utf8' }).trimEnd());</code></pre>
<p><code>node 02-tao-bai-loi.mjs</code> gives this real result:</p>
<div class="out">Đã tạo bai-loi/ với 7 lỗi. Chấm:
Chấm thư mục: bai-loi
✗ [A] có index.html (đúng chữ thường)  (0.00/0.30) → tên thật: Index.html
✗ [A] mọi href/src nội bộ trỏ tới tệp có thật  (0.00/0.50) → css/style.css (không thấy tệp); img/logo.svg (không thấy tệp); img/banner.svg (không thấy tệp)
✗ [A] tên tệp/thư mục: chữ thường, không dấu cách, không dấu tiếng Việt  (0.00/0.20) → Img/banner.svg; Img/logo.svg; Img/sach-1.svg
✓ [B] doctype + lang + charset + title  (0.50/0.50)
✓ [B] có header, nav, main, footer  (0.50/0.50)
✓ [B] đúng 1 h1 và các h không nhảy cấp  (0.50/0.50) → h1=1
✓ [B] mọi img có alt không rỗng + width + height  (0.50/0.50)
✗ [C] bảng có caption + thead + tbody + th scope  (0.00/0.60)
✓ [C] bảng dùng rowspan hoặc colspan  (0.40/0.40)
✗ [D] mọi ô nhập có id và &lt;label for&gt; khớp  (0.00/0.60) → 1 ô thiếu label
✓ [D] có email, required, select/option, checkbox, textarea, nút submit  (0.60/0.60)
✓ [D] có vùng thông báo kết quả (role="status")  (0.30/0.30)
✗ [E] link CSS ngoài tồn tại  (0.00/0.20)
✗ [E] box-sizing: border-box  (0.00/0.20)
✗ [E] dùng display: flex  (0.00/0.40)
✗ [E] dùng display: grid + grid-template-columns  (0.00/0.40)
✗ [E] img { max-width: 100% }  (0.00/0.30)
✗ [F] meta viewport đúng, không khoá zoom  (0.00/0.50) → thiếu thẻ viewport
✗ [F] có ít nhất 2 khối @media theo bề rộng  (0.00/0.50) → đang có 0
✓ [G] validateRegistration qua 8 phép thử  (0.80/0.80) → 8/8 phép thử
✓ [G] filterBooks qua 4 phép thử  (0.50/0.50) → 4/4 phép thử
✗ [G] submit + preventDefault + textContent, không innerHTML  (0.00/0.40) → không dùng innerHTML
✓ [G] nạp js/main.js đúng đường dẫn và có defer  (0.30/0.30)
TỔNG: 4.9/10.0</div>
<p>Read it carefully: a 10/10 solution drops to <strong>4.9/10</strong> because of seven small mistakes. Two things worth remembering:</p>
<ul>
<li><strong>One file-name mistake takes a whole group down.</strong> Renaming <code>css/style.css</code> to <code>Style Chinh.css</code> loses the whole of group E (1.5 marks) because the <code>link</code> tag points to a file that no longer exists; renaming <code>img</code> to <code>Img</code> breaks every image on a Linux server even though it still looks fine on Windows/Mac.</li>
<li><strong>Small mistakes in places everyone should check.</strong> A missing <code>viewport</code> (0.5), a mismatched <code>label for</code> (0.6), <code>innerHTML</code> (0.4) — each takes seconds to avoid, but you avoid them only if you <strong>ran the checklist</strong>.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "it works on my machine".</strong> Windows and macOS (default setups) do <em>not</em> distinguish <code>Img</code> from <code>img</code>, so the page still looks fine on your computer. A marker's machine or a Linux server does distinguish them, and the images become broken boxes. How to avoid it: use lowercase names only, and run the checker — it checks names against the real file list, not by merely "trying to open".</p></div>

<h3>🚀 Extra challenges for strong learners</h3>
<ol>
<li><strong>Add a criterion to the checker:</strong> "every <code>id</code> in the HTML is unique" (lesson T.2 has a similar function). Run it on the broken copy: add a duplicate id yourself and watch the machine catch it.</li>
<li><strong>Add a test for <code>validateRegistration</code>:</strong> is an email with spaces at both ends <code>" an@fpt.edu.vn "</code> valid? Decide for yourself, write the test, fix the function to match.</li>
<li><strong>A filter that remembers:</strong> save the selected category in <code>localStorage</code> (look it up on MDN) so a reload keeps the filter.</li>
<li><strong>A printable page:</strong> add an <code>@media print</code> block that hides the nav and the filter buttons.</li>
</ol>

<h3>🛠 Project milestone 6: sit the PE on your own project</h3>
<p>This milestone applies to the topic you registered in lesson 0.4 (you already have the HTML skeleton from <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-9-lab">Lab 1.9</a>, the CSS layer from <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-12-lab">Lab 2.12</a>, JavaScript from <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-10-lab">Lab 3.10</a>, and responsive from <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-6-lab">Lab 4.6</a>). The table below says what the milestone means for each suggested topic; a self-chosen topic follows the general requirements — if one does not fit, write the replacement in the README.</p>
<h3>✅ Required</h3>
<ol>
<li><strong>Mark first:</strong> run <code>node 01-cham.mjs &lt;project-folder&gt; --chung</code> (the <code>--chung</code> flag — "general" — skips the two task-specific functions and marks only the general structure). Paste the "before" result into <code>docs/pe-checklist.md</code>.</li>
<li><strong>Fix until clean:</strong> fix every <code>✗</code> line or write a good reason (for example, a project with no table has no group C — say so). Paste the "after" result.</li>
<li><strong>A "requirement → how I built it → done?" table</strong> (like the first step of the 120-minute routine) for ONE page of your project: invent 5–8 requirements as if you were an examiner, then tick them.</li>
<li><strong>A timed practice run:</strong> pick one section of your project (for example a contact form + a price table) and <strong>rebuild it from a blank page in 60 minutes</strong>, logging the time with <code>03-nhat-ky-gio.mjs</code> (replace the array with real times). In the README: which step was late, what you will cut next time.</li>
<li><strong>Break three things yourself:</strong> rename a folder to upper case, delete the viewport tag, change an <code>id</code> — see what the checker reports, then undo (<code>git checkout</code>).</li>
<li>Update the README: topic name, before/after scores, 3 mistakes you actually met (symptom → cause → fix). Commit and add the tag <code>moc-6</code>.</li>
</ol>
<h3>⭐ Stretch (optional)</h3>
<ul>
<li>Add 2 criteria to your own copy of the checker for your project (for example "every page has exactly one h1", "no <code>a</code> tag with an empty <code>href="#"</code>").</li>
<li>Ask a classmate to open your project on their computer and run the checker — a different result shows where you depend on your own machine.</li>
</ul>
<h3>🧭 What this milestone means for each topic</h3>
<table><thead><tr><th>Topic</th><th>What you build now</th></tr></thead><tbody>
<tr><td>Personal portfolio</td><td>Set yourself the task "contact form + project grid"; run <code>--chung</code>; do the timed rebuild of the project grid in 60 minutes</td></tr>
<tr><td>FPTU club page</td><td>Task: "an activity schedule table with merged cells + a join form"; check that every image path is lowercase and exact</td></tr>
<tr><td>Coffee / milk-tea shop</td><td>Task: "menu grid + price table + a table-booking form"; train exactly the PE's table/form pair</td></tr>
<tr><td>Tech product landing page</td><td>Task: "plan comparison table + a newsletter form"; check the viewport tag and 2 media blocks</td></tr>
<tr><td>Travel &amp; food blog</td><td>Task: "article list + a filter by topic" — use the <code>filterBooks</code> pattern; complete alt text</td></tr>
<tr><td>Event / conference portal</td><td>Task: "schedule as a table + a registration form with validation" — the <code>validateRegistration</code> pattern</td></tr>
<tr><td>Self-chosen topic</td><td>Keep all the general requirements; write the replacement in the README for any that does not fit</td></tr>
</tbody></table>
<h3>▶️ Minimal working example — sample topic "Used Book Fair"</h3>
<p class="note-ct">The sample topic is deliberately not one of the suggested topics: it shows the moves, not the answer for yours. Here we run the checker in <code>--chung</code> mode on the lab's solution site as a stand-in "project"; the output is real, pasted unchanged (total 8.7 because this mode drops the 1.3 marks of the two task-specific functions):</p>
<pre><code class="language-bash">node 01-cham.mjs loi-giai --chung</code></pre>
<div class="out">Chấm thư mục: loi-giai  (chế độ --chung: bỏ hàm JS riêng của đề)
✓ [A] có index.html (đúng chữ thường)  (0.30/0.30)
✓ [A] mọi href/src nội bộ trỏ tới tệp có thật  (0.50/0.50)
✓ [A] tên tệp/thư mục: chữ thường, không dấu cách, không dấu tiếng Việt  (0.20/0.20)
✓ [B] doctype + lang + charset + title  (0.50/0.50)
✓ [B] có header, nav, main, footer  (0.50/0.50)
…</div>
<p>The cut part (…) has the same form. The last line is what you paste into <code>docs/pe-checklist.md</code>.</p>
<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul>
<li><code>docs/pe-checklist.md</code> holds the "before" and "after" results of the checker for your real project; every line still showing ✗ has a written reason</li>
<li>There is a time log of one timed rebuild, with one sentence "next time I will cut …"</li>
<li>The README has 3 mistakes you met yourself; the repository has the tag <code>moc-6</code></li>
</ul></div>
<h3>📤 Submit</h3>
<ul><li>repository link + commit/tag of this milestone</li><li>screenshot of the checker result (the "after" part)</li></ul>
<p>Paste the repository link (and the commit or tag that completes this milestone) into the submission box below this lesson, tick the "Done when" items, then mark the milestone as done.</p>

<h3>🎯 What this lab trains for the TE and the PE</h3>
<p>Each mark group of the lab is a type of TE question. Below are questions <strong>I wrote myself</strong> (not real exam questions):</p>
<ol>
<li><strong>What does <code>&lt;td colspan="3"&gt;Lunch break&lt;/td&gt;</code> mean in a 3-column table?</strong> (A) a cell as wide as three columns (B) a cell as tall as three rows (C) it creates three cells (D) it repeats the cell three times. — <strong>A.</strong> <code>colspan</code> merges horizontally (columns), <code>rowspan</code> merges vertically (rows). B mixes up the two attributes.</li>
<li><strong>A tag <code>&lt;script src="js/main.js"&gt;</code> sits in <code>head</code> without <code>defer</code>, and the code calls <code>document.getElementById('dang-ky-form').addEventListener(…)</code>. What happens?</strong> (A) it works normally (B) a <code>TypeError</code>, because the form element is not built yet so <code>getElementById</code> returns <code>null</code> (C) the browser waits automatically (D) the form is deleted. — <strong>B.</strong> A script without <code>defer</code> runs immediately when met, before the browser has read the form tag. <code>defer</code>, or putting the script at the end of <code>body</code>, fixes it.</li>
<li><strong>A book card has <code>hidden</code> but is still visible. The CSS has <code>.the-sach figure { display: flex; }</code>. Why?</strong> (A) <code>hidden</code> is only for forms (B) the author's CSS sets <code>display</code> and overrides the browser's default <code>display: none</code> for <code>hidden</code> (C) a syntax error (D) you need <code>visibility</code>. — <strong>B.</strong> <code>hidden</code> relies on the browser's default style; your CSS wins. Fix: <code>[hidden] { display: none !important; }</code>.</li>
<li><strong><code>&lt;label for="mssv"&gt;ID&lt;/label&gt;</code> but the field is <code>&lt;input id="ma-so"&gt;</code>. Consequence?</strong> (A) none (B) clicking the label does not move the cursor into the field, and a screen reader does not know the field's label (C) the browser shows a red error (D) the field is hidden. — <strong>B.</strong> A label is tied to a field through <code>for</code> = <code>id</code>. If the names differ the link does not exist; usually no error message appears, so you must check it yourself.</li>
<li><strong>Why is validating with JavaScript in the browser still not enough for a real system?</strong> (A) JS is always slow (B) a user can bypass the browser and send a request straight to the server, so the server must check again (C) JS does not know regex (D) browsers forbid it. — <strong>B.</strong> Checking in the browser is for <em>friendliness</em>; checking on the server is for <em>safety</em> (lesson 3.9).</li>
</ol>
<p><strong>PE type:</strong> this lab itself is a miniature PE task. Points to remember on exam day: work in the order R1 → R10, always keep a working version, check file names and paths before handing in, and do not depend on "it works on my machine". Revise the method in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d6-2-on-pe">lesson T.2</a>, exam information in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-final-exam-pe">the PE — Practical Exam article</a>; practise the TE with <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d6-4-quiz">lesson T.4</a> and the <a href="/exam?course=WED201c">WED201c exam room</a>. <strong>Common traps:</strong> forgetting <code>defer</code>; <code>label for</code> not matching <code>id</code>; merged cells leaving too many/too few cells in the rows below; mixing <code>Img/</code> and <code>img/</code>; using <code>innerHTML</code> with text a user typed.</p>

<h3>How it is done at a company</h3>
<ul>
<li>A "PE task" at a company is a <strong>ticket + a design</strong>: you read the requirements into a checklist, build a working version early, then open a <strong>pull request</strong> (a request to merge your code) for someone else to review. What the lab's checker tests — alt, label, viewport, paths — is exactly what a <strong>linter</strong> (an automatic code-checking tool) and <strong>CI</strong> (a system that tests automatically when code is pushed) check for you so the reviewer does not have to.</li>
<li>Form-checking logic is split into pure functions and given tests (Jest, Vitest, or Node's built-in <code>node:test</code>) — just like <code>validateRegistration</code>. In your SWP391 team project you can do the same: one file of data-checking functions shared by the browser and the Node server.</li>
<li>Real servers are usually Linux, which distinguishes upper/lower case: the <code>Img/</code> fault in the lab happens for real at deployment (the cuongthai.com site runs on Docker/Linux).</li>
</ul>

<h3>The interviewer will ask</h3>
<ul>
<li><strong>"How do you make sure your page meets the requirements before handing it in?"</strong> Answer: build a checklist from the task; build a working version first; run automatic checks (validator, linter, tests of the pure functions); check by hand at several widths with a clean Console; check file names and paths.</li>
<li><strong>"Why separate the data-checking function from the code that touches the DOM?"</strong> Answer: a pure function takes values in and returns values out, so it can be tested without a browser, reused on the server, and is easier to read.</li>
<li><strong>"How do <code>textContent</code> and <code>innerHTML</code> differ for safety?"</strong> Answer: <code>textContent</code> always treats the string as text; <code>innerHTML</code> parses it as HTML, so text a user typed can become tags that run code (XSS) — use it only for strings you control.</li>
</ul>

<h3>Links with other courses</h3>
<p>Foundations you already studied: web-foundations <a href="/courses/web-foundations/learn?lessonSlug=wf-2-4-forms">lesson 2.4 Forms</a> and <a href="/courses/web-foundations/learn?lessonSlug=wf-3-4-css-grid">lesson 3.4 CSS Grid</a>. To go deeper into finding bugs methodically (very useful when the checker shows ✗ and you do not yet know why): the course <a href="/courses/debug-co-phuong-phap">Debugging Methodically</a>. The next course is <a href="/academy/courses/front-end-web-development-with-react">FER202</a>, where the same skill of building an interface from a design is done with components.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Build <code>loi-giai/</code> yourself inside <code>lab6/</code>: create <code>index.html</code>, <code>css/style.css</code>, <code>js/main.js</code> from the three code blocks in the "Reference solution" section, then run <code>node 00-tao-anh.mjs loi-giai</code> to get <code>img/</code>. Copy <code>loi-giai/</code> to a new folder and run <code>node 01-cham.mjs &lt;new-folder&gt;</code>: it must print 10.0/10.0.</li>
<li>Break three things of your choice (for example delete one <code>alt</code>, change a <code>for</code>, rename <code>js/main.js</code> to <code>Main.js</code>) and predict which lines the checker will report, then run it to check.</li>
<li>Fix it back to 10 marks; open it in a browser at 360px and at 1000px and write down the number of columns of the book grid.</li>
<li>Open Node (type <code>node</code>), load the function with <code>const { validateRegistration } = require('./&lt;new-folder&gt;/js/main.js')</code> and try a case of your own: is student ID <code>SE1234567</code> (7 digits) reported as a <code>studentId</code> error?</li>
</ol><p><strong>Done when:</strong> your copy prints exactly the line "TỔNG: 10.0/10.0", and in step 2 you predicted at least 2 of the 3 reported lines correctly.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">PE — Practical Exam</span><span class="v">01 practical assignment, 120 minutes, 50% of the final exam score.</span></div>
<div class="kv"><span class="k">wireframe</span><span class="v">a drawing of the page's blocks, without colour, used as the brief to build from.</span></div>
<div class="kv"><span class="k">rubric</span><span class="v">a list of marking criteria with the marks for each.</span></div>
<div class="kv"><span class="k">pure function</span><span class="v">a function that uses only its inputs to produce its output and never touches the DOM — like a pocket calculator, easy to test with Node.</span></div>
<div class="kv"><span class="k">defer</span><span class="v">the script downloads in parallel but runs only after the page has been parsed — like an electrician waiting for the builder to finish the walls.</span></div>
<div class="kv"><span class="k">case-sensitive</span><span class="v">Img and img are two different names on a Linux server — like two different drawers.</span></div>
<div class="kv"><span class="k">mobile-first</span><span class="v">base CSS for small screens, widened step by step with min-width.</span></div>
<div class="kv"><span class="k">XSS — Cross-Site Scripting</span><span class="v">an attacker supplies a string that makes your page run their code, often through innerHTML.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The PE is 01 practical assignment of 120 minutes worth 50%; the task, the 10-mark scheme and the function names in this lesson are my own for practice, not the real exam.</li>
<li>Work in the order HTML → CSS → JS → responsive → check, always keep a working version, and log the time so you know where you fall behind.</li>
<li>The checker catches file-name, path, label, viewport and alt mistakes; your eyes catch interface mistakes — you need both.</li>
<li>Separate the data-checking functions from the DOM so Node can test them; use <code>textContent</code>, not <code>innerHTML</code>, for text a user typed.</li>
<li>One file-name mistake can lose a whole group of marks; use lowercase names only and run the check before handing in.</li>
<li>Project milestone 6: mark your project with the <code>--chung</code> flag, fix it until clean, and do a timed 60-minute rebuild of one section.</li>
</ul>

<p>📌 Further reading (all official pages):</p>
<a class="link-card" href="https://www.coursera.org/learn/web-design-project" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera — Web Design for Everybody Capstone</span><span class="lc-sub">MOOC 5 of the course: the final project, from design to code to checking to submission.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTML/Element/table" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — the table element</span><span class="lc-sub">Look up rowspan, colspan, caption and scope while building tables.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — Element.innerHTML</span><span class="lc-sub">The security warning: why to use textContent for text a user typed.</span></span>
</a>
<a class="link-card" href="https://web.dev/learn/forms/validation" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">web.dev — Form validation</span><span class="lc-sub">How browsers validate forms and when to add your own JS checks.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">WED201c · Chương 6 · Bài T.3 · 🧪 Lab 6 + 🛠 Mốc dự án 6 · ôn thi PE · MOOC 5 – Capstone, buổi 10–12 + buổi Offline ôn tập</span>
<h2>Thi thử PE một lần cho ra trò: tự dựng một trang theo đề trong 120 phút, tự chấm bằng máy, soi từng lỗi mất điểm, rồi mang cách làm đó về dự án của mình</h2>
<p class="lead">Bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d6-2-on-pe">T.2</a> dạy bạn <em>cách</em> làm bài PE. Bài này là <strong>buổi tập có đề thật việc</strong>: một đề mô phỏng "Hội chợ sách cũ FPTU", có mã khởi đầu, máy chấm 10 điểm, rubric (bảng tiêu chí chấm), gợi ý ba bậc và lời giải. Làm xong bạn có một trang chạy được, một con số điểm cụ thể, và một danh sách "lần sau mình hay mất điểm ở đâu".</p>

<div class="callout ok"><p><strong>Phần này ứng với MOOC 5 – Web Design for Everybody Capstone (Dự án cuối), buổi 10–12, và buổi Offline ôn tập</strong> (khớp gần nhất theo đề cương; không kiểm từng video). Nó đụng cả năm CLO (Course Learning Outcome — chuẩn đầu ra môn học): CLO1 HTML5, CLO2 CSS3, CLO3 JavaScript, CLO4 responsive (co giãn theo màn hình), CLO5 ghép tất cả thành một site. Bài không dạy lý thuyết mới: nó bắt bạn <strong>dùng</strong> các bài 1.7, 2.10, 2.11, 3.7, 3.9, 4.2 — chỗ nào kẹt, quay lại đúng bài đó.</p></div>

<div class="callout warn">Mình <strong>không biết đề PE của kỳ bạn thi</strong> và không chép đề thật. Điều đã kiểm từ đề cương FLM: PE là <strong>01 bài thực hành, 120 phút, chiếm 50%</strong>, và bạn cần PE ≥ 4. Còn <strong>đề này, luật chấm 10 điểm và tên hàm JavaScript trong đề đều do mình tự đặt</strong> để luyện tay; chúng không phải thang điểm của nhà trường. Đừng suy ra "đề thật chắc chắn có form và bảng" — hãy coi đây là bài tập cho nhiều khả năng.</div>

<div class="callout ok"><p><strong>Ba hình ảnh đời thường để nhớ cả lab (sẽ gặp lại bên dưới).</strong></p><ul>
<li><strong>Hàm thuần (pure function) như máy tính bỏ túi:</strong> bấm số vào là ra kết quả, không cần cả căn bếp. Vì vậy hàm kiểm form thử được ngay bằng Node, không cần trang web. Hàm chạm DOM thì như nấu ăn: phải có bếp (trang HTML) mới làm được.</li>
<li><strong><code>defer</code> như thợ điện chờ thợ xây:</strong> thẻ script có <code>defer</code> chỉ chạy sau khi trang đã "xây" xong. Không có <code>defer</code>, thợ điện đến khi chưa có tường: <code>getElementById</code> trả <code>null</code> và mã vỡ.</li>
<li><strong>Phân biệt hoa/thường như hai ngăn kéo:</strong> trên máy chủ Linux, <code>Img/</code> và <code>img/</code> là hai ngăn kéo khác nhau; ảnh nằm ở ngăn này mà trang mở ngăn kia thì không thấy gì. Windows và macOS mặc định coi hai ngăn là một, nên bạn không thấy lỗi ở máy mình.</li>
</ul></div>

<h3>Đề bài: "Hội chợ sách cũ FPTU – Book Swap"</h3>
<p>Tình huống: CLB sách của trường tổ chức hội chợ ba ngày để sinh viên năm cuối bán hoặc tặng sách cho khoá sau. Trưởng CLB gửi bạn một <strong>bản vẽ giao diện</strong> (wireframe — bản phác các khối, chưa có màu) và nhờ dựng thành trang web trong <strong>120 phút</strong>. Giống ngày đầu OJT (on-the-job training — thực tập tại công ty) ở FPT Software: có một tờ yêu cầu, một thư mục ảnh, và hạn chót.</p>
<p>Bản vẽ gồm sáu khối xếp từ trên xuống, như sơ đồ dưới đây (chỉ cần đọc sơ đồ, không có tệp nào phải tải thêm). Khi dựng xong, hãy kéo thu nhỏ cửa sổ trình duyệt để thấy lưới sách đổi từ 3 cột sang 2 rồi 1 cột.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Header</span><span class="lz-v">logo + tiêu đề h1 "Hội chợ sách cũ FPTU" + menu 3 liên kết neo (#sach, #lich, #dang-ky)</span></div>
<div class="lz-layer"><span class="lz-k">Hero (ảnh bìa)</span><span class="lz-v">một câu giới thiệu + ảnh banner</span></div>
<div class="lz-layer"><span class="lz-k">Sách nổi bật</span><span class="lz-v">hàng nút lọc (Tất cả / Giáo trình / Văn học / Kỹ năng) + lưới 6 thẻ sách: 1 cột trên điện thoại, 2 cột từ 600px, 3 cột từ 900px</span></div>
<div class="lz-layer"><span class="lz-k">Lịch hội chợ</span><span class="lz-v">bảng 3 cột Ngày | Giờ | Hoạt động; ngày gộp hai dòng; một dòng "Nghỉ trưa" gộp cả ba cột</span></div>
<div class="lz-layer"><span class="lz-k">Đăng ký gian hàng</span><span class="lz-v">form: họ tên, email, mã số sinh viên, hình thức (ô chọn), ghi chú, ô tick đồng ý, nút Gửi</span></div>
<div class="lz-layer"><span class="lz-k">Footer</span><span class="lz-v">một dòng bản quyền</span></div>
</div>
<p><strong>Luật của đề mô phỏng này</strong> (do mình đặt, để máy chấm được): nộp thư mục có <code>index.html</code>, <code>css/style.css</code>, <code>js/main.js</code>, <code>img/</code>; tên tệp chữ thường, không dấu cách, không dấu tiếng Việt; hai hàm JavaScript tên chính xác <code>validateRegistration(data)</code> và <code>filterBooks(items, category)</code> (mô tả ở yêu cầu R7 và R8). Ảnh có sẵn trong <code>img/</code>.</p>

<h3>Bản đồ: bảy nhóm điểm A–G, mỗi nhóm là một bài bạn đã học</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">Nộp bài đúng — 1,0 điểm (bài 5.3, T.2)</div><div class="lz-nsub">Đúng tên <code>index.html</code>, mọi đường dẫn ảnh/CSS/JS trỏ tới tệp có thật, tên tệp sạch.</div></div></div>
<div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">HTML chuẩn và ngữ nghĩa — 2,0 điểm (bài 1.6, 1.7)</div><div class="lz-nsub">doctype, lang, charset, title; header/nav/main/footer; một h1; ảnh có alt, width, height.</div></div></div>
<div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">Bảng — 1,0 điểm (bài 1.7)</div><div class="lz-nsub">caption, thead/tbody, th scope, rowspan/colspan.</div></div></div>
<div class="lz-node"><span class="lz-badge">D</span><div class="lz-nbody"><div class="lz-ntitle">Form — 1,5 điểm (bài 3.9)</div><div class="lz-nsub">label for khớp id, đủ loại ô (email, select, checkbox, textarea), vùng thông báo.</div></div></div>
<div class="lz-node"><span class="lz-badge">E</span><div class="lz-nbody"><div class="lz-ntitle">CSS bố cục — 1,5 điểm (bài 2.7, 2.10, 2.11)</div><div class="lz-nsub">box-sizing, Flexbox cho header, Grid cho thẻ sách, ảnh không tràn.</div></div></div>
<div class="lz-node"><span class="lz-badge">F</span><div class="lz-nbody"><div class="lz-ntitle">Responsive — 1,0 điểm (bài 4.2)</div><div class="lz-nsub">thẻ viewport + ít nhất hai khối <code>@media</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">G</span><div class="lz-nbody"><div class="lz-ntitle">JavaScript — 2,0 điểm (bài 3.7, 3.8, 3.9)</div><div class="lz-nsub">hai hàm thuần đúng hành vi, xử lý sự kiện submit, <code>textContent</code> thay vì <code>innerHTML</code>, nạp script có <code>defer</code>.</div></div></div>
</div>
<table>
<thead><tr><th>Nhóm</th><th>Điểm</th><th>Cách chấm</th></tr></thead>
<tbody>
<tr><td>A. Nộp bài</td><td>1,0</td><td>máy (tên tệp, đường dẫn đúng chữ hoa/thường)</td></tr>
<tr><td>B. HTML</td><td>2,0</td><td>máy + mắt</td></tr>
<tr><td>C. Bảng</td><td>1,0</td><td>máy + mắt</td></tr>
<tr><td>D. Form</td><td>1,5</td><td>máy + bấm thử</td></tr>
<tr><td>E. CSS</td><td>1,5</td><td>máy + mắt (giống bản vẽ?)</td></tr>
<tr><td>F. Responsive</td><td>1,0</td><td>máy + thu nhỏ cửa sổ</td></tr>
<tr><td>G. JavaScript</td><td>2,0</td><td>máy chạy hàm thật + bấm thử</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10,0</strong></td><td></td></tr>
</tbody></table>

<h3>Bước 0 — Chuẩn bị thư mục và đồng hồ</h3>
<p>Bài không kèm tệp tải về: mọi tệp bạn cần đều được in ngay trong bài, và bạn tự dựng chúng theo năm việc dưới đây.</p>
<ol>
<li>Tạo thư mục làm việc <code>lab6/</code>. <strong>Mọi lệnh <code>node …</code> trong bài chạy khi terminal đang đứng trong <code>lab6/</code></strong> (VS Code: Terminal → New Terminal, rồi <code>cd lab6</code>). Trong đó, tạo thư mục <code>khoi-dau/</code> chứa ba tệp chép từ mục "Mã khởi đầu" ngay dưới: <code>index.html</code>, <code>css/style.css</code>, <code>js/main.js</code>.</li>
<li>Sinh bộ ảnh: lưu đoạn mã <code>00-tao-anh.mjs</code> bên dưới vào <code>lab6/</code>, rồi chạy <code>node 00-tao-anh.mjs khoi-dau</code>. Lệnh tạo thư mục <code>khoi-dau/img/</code> với 8 tệp SVG. Sau đó chép cả <code>khoi-dau/</code> thành <code>pe-hoi-cho-sach/</code>: đây là thư mục bài làm của bạn, còn <code>khoi-dau/</code> giữ nguyên để so sánh.</li>
<li>Mở <code>pe-hoi-cho-sach/</code> bằng VS Code. Bật Live Server (extension tải miễn phí trong VS Code) hoặc cứ mở <code>index.html</code> bằng trình duyệt; nhấn <strong>F12</strong> để mở DevTools (công cụ nhà phát triển có sẵn trong Chrome/Edge). Để tab <strong>Console</strong> nhìn thấy suốt buổi.</li>
<li>Đặt đồng hồ đếm 120 phút. Đây là lab: bạn <strong>được</strong> tra bài cũ; nhưng hãy tập thói quen ghi giờ khi xong từng bước (công cụ nhật ký giờ ở dưới).</li>
<li>Cài Node.js <strong>phiên bản 18 trở lên</strong> nếu chưa có (bạn đã dùng Node ở các lab trước). Kiểm tra bằng <code>node --version</code>.</li>
</ol>
<p>Mã sinh ảnh (đề và máy chấm trỏ tới đúng các tên <code>logo</code>, <code>banner</code>, <code>sach-1</code> … <code>sach-6</code> trong <code>img/</code>; nếu bạn thích thì tự vẽ ảnh khác nhưng giữ đúng tên và đuôi <code>.svg</code>):</p>
<pre><code class="language-javascript">// 00-tao-anh.mjs — sinh 8 tệp SVG vào &lt;thư-mục&gt;/img/ (logo, banner, sach-1 … sach-6).
// Chạy:  node 00-tao-anh.mjs pe-hoi-cho-sach
import fs from 'node:fs';
import path from 'node:path';
const dich = path.join(process.argv[2] ?? '.', 'img');
fs.mkdirSync(dich, { recursive: true });
const svg = (w, h, thanTrong) =&gt; &#96;&lt;svg xmlns="http://www.w3.org/2000/svg" width="&#36;{w}" height="&#36;{h}" viewBox="0 0 &#36;{w} &#36;{h}"&gt;&#36;{thanTrong}&lt;/svg&gt;&#96;;
const tep = {
  'logo.svg': svg(48, 48, '&lt;rect width="48" height="48" rx="8" fill="#355070"/&gt;&lt;rect x="12" y="10" width="24" height="28" fill="#fff"/&gt;&lt;rect x="16" y="16" width="16" height="3" fill="#355070"/&gt;&lt;rect x="16" y="23" width="12" height="3" fill="#355070"/&gt;'),
  'banner.svg': svg(960, 320, '&lt;rect width="960" height="320" fill="#355070"/&gt;&lt;g fill="#f2cc8f"&gt;&lt;rect x="120" y="90" width="60" height="160"/&gt;&lt;rect x="190" y="110" width="50" height="140" fill="#e07a5f"/&gt;&lt;rect x="250" y="80" width="70" height="170" fill="#81b29a"/&gt;&lt;rect x="330" y="120" width="55" height="130" fill="#f2cc8f"/&gt;&lt;/g&gt;&lt;rect x="100" y="250" width="320" height="10" fill="#fff"/&gt;'),
};
['#e07a5f', '#3d405b', '#81b29a', '#f2cc8f', '#6d597a', '#355070'].forEach((mau, i) =&gt; {
  const rong = 40 + 4 * i; // thanh chữ thứ ba dài dần: 40, 44, … 60
  tep[&#96;sach-&#36;{i + 1}.svg&#96;] = svg(320, 200, &#96;&lt;rect width="320" height="200" fill="&#36;{mau}"/&gt;&lt;rect x="110" y="40" width="100" height="120" rx="6" fill="#fff" opacity="0.85"/&gt;&lt;rect x="122" y="56" width="76" height="8" fill="&#36;{mau}"/&gt;&lt;rect x="122" y="76" width="60" height="6" fill="&#36;{mau}" opacity="0.6"/&gt;&lt;rect x="122" y="92" width="&#36;{rong}" height="6" fill="&#36;{mau}" opacity="0.6"/&gt;&#96;);
});
for (const [ten, nd] of Object.entries(tep)) fs.writeFileSync(path.join(dich, ten), nd + '&#92;n');
console.log('Đã tạo ' + Object.keys(tep).length + ' tệp trong ' + dich + ': ' + Object.keys(tep).join(', '));</code></pre>
<p>Chạy <code>node 00-tao-anh.mjs pe-hoi-cho-sach</code> cho kết quả thật:</p>
<div class="out">Đã tạo 8 tệp trong pe-hoi-cho-sach/img: logo.svg, banner.svg, sach-1.svg, sach-2.svg, sach-3.svg, sach-4.svg, sach-5.svg, sach-6.svg</div>

<h3>Mã khởi đầu: trang còn trống và hai hàm chưa viết</h3>
<p>Đây là toàn bộ <code>index.html</code> bạn được phát. Chú ý 3 chỗ sai có chủ ý: thiếu <code>lang</code>, thiếu thẻ viewport, thẻ script thiếu <code>defer</code>:</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;title&gt;Hội chợ sách cũ FPTU – Book Swap&lt;/title&gt;
  &lt;link rel="stylesheet" href="css/style.css"&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;!-- TODO 1: header (logo + h1 + nav 3 liên kết neo), main, footer --&gt;
  &lt;h1&gt;Hội chợ sách cũ FPTU&lt;/h1&gt;

  &lt;!-- TODO 2: mục "Sách nổi bật" — 6 thẻ sách trong lưới, nút lọc thể loại --&gt;
  &lt;!-- TODO 3: mục "Lịch hội chợ" — bảng có caption, thead/tbody, th scope, rowspan/colspan --&gt;
  &lt;!-- TODO 4: mục "Đăng ký gian hàng" — form 5 trường có label for, nút gửi, vùng kết quả --&gt;

  &lt;script src="js/main.js"&gt;&lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p>Và <code>js/main.js</code> chỉ có "xương": hai hàm tồn tại nhưng chưa làm gì (hàm rỗng trả về hằng):</p>
<pre><code class="language-javascript">// TODO A: validateRegistration(data) trả về object lỗi, rỗng nếu hợp lệ
function validateRegistration(data) {
  return {};
}

// TODO B: filterBooks(items, category) — 'all' trả hết, còn lại lọc theo item.category
function filterBooks(items, category) {
  return items;
}

if (typeof module !== 'undefined') module.exports = { validateRegistration, filterBooks };</code></pre>
<p>Cuối cùng, <code>css/style.css</code> khởi đầu gần như trống: một dòng ghi chú nhắc việc và một quy tắc phông chữ. Phần còn lại là việc của bạn (yêu cầu R6):</p>
<pre><code class="language-css">/* TODO: box-sizing, img max-width, flex cho header, grid cho thẻ sách, media query */
body { font-family: Arial, sans-serif; }</code></pre>
<p>Dòng cuối <code>module.exports</code> là mẹo để máy chấm (và Node) nạp được hàm; trong trình duyệt biến <code>module</code> không tồn tại nên dòng đó bị bỏ qua nhờ <code>typeof</code>. Mẹo này đã có ở các bài JS trước: tách <strong>logic thuần</strong> khỏi phần chạm DOM thì mới thử được bằng Node.</p>

<h3>Máy chấm 10 điểm (tải một lần, dùng suốt chương)</h3>
<p>Lưu đoạn sau thành <code>01-cham.mjs</code> (nằm <strong>ngoài</strong> thư mục bài của bạn, ví dụ cạnh nó). Nó đọc các tệp, kiểm đường dẫn <em>đúng chữ hoa/thường</em>, nạp <code>js/main.js</code> trong một "hộp cát" (vm) để chạy thử hai hàm của bạn bằng dữ liệu cho sẵn. Nó là công cụ ôn luyện viết bằng regex đơn giản: <strong>không thay validator và không thay mắt người</strong>.</p>
<p><strong>Bạn không cần đọc hiểu đoạn mã này</strong> (khoảng 140 dòng, dùng <code>vm</code>, regex và <code>import</code>): chỉ cần chép đúng, chạy, rồi đọc các dòng có <code>✗</code> hoặc <code>~</code>. Đuôi <code>.mjs</code> (module JavaScript) để Node hiểu câu lệnh <code>import</code> mà không cần cấu hình thêm; đặt tên <code>.js</code> thì Node sẽ báo lỗi. Hộp cát <code>vm</code> giống một phòng kín: mã <code>main.js</code> của bạn chạy bên trong để thử hàm mà không đụng vào máy bạn. Cần <strong>Node ≥ 18</strong> và phải đứng trong <code>lab6/</code> (nơi <code>01-cham.mjs</code> nằm cạnh thư mục bài) khi gõ lệnh.</p>
<pre><code class="language-javascript">// 01-cham.mjs — máy chấm TĨNH cho đề PE mô phỏng "Hội chợ sách cũ" (10 điểm).
// Chạy:  node 01-cham.mjs &lt;thư-mục-bài&gt;            (chấm đủ 10 điểm, gồm hàm JS của đề)
//        node 01-cham.mjs &lt;thư-mục-bài&gt; --chung    (bỏ phần hàm JS riêng của đề — dùng cho dự án của bạn)
// Đây là công cụ ÔN LUYỆN viết bằng regex; không phải thang điểm chính thức và không thay mắt người.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const goc = path.resolve(process.argv[2] ?? '.');
const chung = process.argv.includes('--chung');
const doc = (rel) =&gt; { try { return fs.readFileSync(path.join(goc, rel), 'utf8'); } catch { return null; } };

// Tồn tại ĐÚNG chữ hoa/thường (macOS/Windows che lỗi này, server Linux thì không)
function tonTaiChinhXac(rel) {
  let cur = goc;
  for (const doan of rel.split('/').filter((x) =&gt; x &amp;&amp; x !== '.')) {
    if (doan === '..') { cur = path.dirname(cur); continue; }
    let ds; try { ds = fs.readdirSync(cur); } catch { return false; }
    if (!ds.includes(doan)) return false;
    cur = path.join(cur, doan);
  }
  return true;
}
function moi(rel) { try { return fs.readdirSync(path.join(goc, rel)); } catch { return []; } }
function duyet(d, ra = []) {
  for (const t of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, t.name);
    if (t.isDirectory()) duyet(p, ra); else ra.push(path.relative(goc, p));
  }
  return ra;
}

const kq = []; // {nhom, ten, tối đa, đạt}
const them = (nhom, ten, max, dat, ghi = '') =&gt; kq.push({ nhom, ten, max, dat: dat === true ? max : dat === false ? 0 : dat, ghi });

const tenThat = moi('.').find((f) =&gt; f.toLowerCase() === 'index.html');
const html = doc('index.html') ?? '';
const css = doc('css/style.css') ?? '';
const js = doc('js/main.js') ?? '';

// A. Nộp bài (1.0)
them('A', 'có index.html (đúng chữ thường)', 0.3, tenThat === 'index.html', tenThat &amp;&amp; tenThat !== 'index.html' ? &#96;tên thật: &#36;{tenThat}&#96; : tenThat ? '' : 'không có tệp');
const loiDuong = [];
for (const m of html.matchAll(/(?:href|src)="([^"#]+)(?:#[^"]*)?"/g)) {
  const u = m[1];
  if (/^(https?:|mailto:|tel:|data:)/.test(u)) continue;
  if (/^(file:|[A-Za-z]:[&#92;&#92;/]|&#92;/)/.test(u)) { loiDuong.push(&#96;&#36;{u} (đường dẫn tuyệt đối/trên máy bạn)&#96;); continue; }
  if (!tonTaiChinhXac(u)) loiDuong.push(&#96;&#36;{u} (không thấy tệp)&#96;);
}
them('A', 'mọi href/src nội bộ trỏ tới tệp có thật', 0.5, html !== '' &amp;&amp; loiDuong.length === 0, loiDuong.slice(0, 3).join('; '));
const tenXau = html === '' ? ['không đọc được index.html'] : duyet(goc).filter((p) =&gt; p.split(path.sep).some((s) =&gt; /[&#92;sÀ-ỹ]|[A-Z]/.test(s)));
them('A', 'tên tệp/thư mục: chữ thường, không dấu cách, không dấu tiếng Việt', 0.2, tenXau.length === 0, tenXau.slice(0, 3).join('; '));

// B. HTML (2.0)
const dau = [/&lt;!DOCTYPE html&gt;/i.test(html), /&lt;html[^&gt;]*&#92;blang="[^"]+"/i.test(html), /&lt;meta&#92;s+charset=/i.test(html), /&lt;title&gt;&#92;s*&#92;S[^&lt;]*&lt;&#92;/title&gt;/i.test(html)];
them('B', 'doctype + lang + charset + title', 0.5, dau.every(Boolean), ['doctype', 'lang', 'charset', 'title'].filter((_, i) =&gt; !dau[i]).map((x) =&gt; 'thiếu ' + x).join(', '));
const kh = ['header', 'nav', 'main', 'footer'].filter((t) =&gt; !new RegExp(&#96;&lt;&#36;{t}[&#92;&#92;s&gt;]&#96;, 'i').test(html));
them('B', 'có header, nav, main, footer', 0.5, kh.length === 0, kh.map((x) =&gt; 'thiếu ' + x).join(', '));
const muc = [...html.matchAll(/&lt;h([1-6])[&#92;s&gt;]/gi)].map((m) =&gt; +m[1]);
let nhay = false; for (let i = 1; i &lt; muc.length; i++) if (muc[i] - muc[i - 1] &gt; 1) nhay = true;
const nH1 = muc.filter((x) =&gt; x === 1).length;
them('B', 'đúng 1 h1 và các h không nhảy cấp', 0.5, nH1 === 1 &amp;&amp; !nhay, &#96;h1=&#36;{nH1}&#36;{nhay ? ', có nhảy cấp' : ''}&#96;);
const imgs = [...html.matchAll(/&lt;img&#92;b[^&gt;]*&gt;/gi)].map((m) =&gt; m[0]);
const imgXau = imgs.filter((t) =&gt; !/&#92;balt="[^"]+"/.test(t) || !/&#92;bwidth="/.test(t) || !/&#92;bheight="/.test(t));
them('B', 'mọi img có alt không rỗng + width + height', 0.5, imgs.length &gt; 0 &amp;&amp; imgXau.length === 0, imgXau.length ? &#96;&#36;{imgXau.length}/&#36;{imgs.length} ảnh thiếu&#96; : imgs.length ? '' : 'không có ảnh');

// C. Bảng (1.0)
const t1 = /&lt;caption&gt;/i.test(html) &amp;&amp; /&lt;thead&gt;/i.test(html) &amp;&amp; /&lt;tbody&gt;/i.test(html) &amp;&amp; /&lt;th&#92;b[^&gt;]*scope="(col|row)"/i.test(html);
them('C', 'bảng có caption + thead + tbody + th scope', 0.6, t1);
them('C', 'bảng dùng rowspan hoặc colspan', 0.4, /&#92;b(rowspan|colspan)="[2-9]"/i.test(html));

// D. Form (1.5)
const truong = [...html.matchAll(/&lt;(input|select|textarea)&#92;b[^&gt;]*&gt;/gi)].map((m) =&gt; m[0]).filter((t) =&gt; !/type="(submit|button|hidden)"/i.test(t));
const khongLabel = truong.filter((t) =&gt; { const id = t.match(/&#92;bid="([^"]+)"/)?.[1]; return !id || !new RegExp(&#96;&lt;label[^&gt;]*&#92;&#92;bfor="&#36;{id}"&#96;, 'i').test(html); });
them('D', 'mọi ô nhập có id và &lt;label for&gt; khớp', 0.6, truong.length &gt;= 5 &amp;&amp; khongLabel.length === 0, khongLabel.length ? &#96;&#36;{khongLabel.length} ô thiếu label&#96; : truong.length &lt; 5 ? &#96;chỉ &#36;{truong.length} ô&#96; : '');
const loaiForm = [/type="email"/i.test(html), /&#92;brequired&#92;b/i.test(html), /&lt;select&#92;b[&#92;s&#92;S]*&lt;option&#92;b/i.test(html), /type="checkbox"/i.test(html), /&lt;textarea&#92;b/i.test(html), /&lt;button&#92;b[^&gt;]*type="submit"/i.test(html)];
them('D', 'có email, required, select/option, checkbox, textarea, nút submit', 0.6, loaiForm.every(Boolean), ['email', 'required', 'select', 'checkbox', 'textarea', 'submit'].filter((_, i) =&gt; !loaiForm[i]).join(', '));
them('D', 'có vùng thông báo kết quả (role="status")', 0.3, /role="status"/i.test(html));

// E. CSS (1.5)
them('E', 'link CSS ngoài tồn tại', 0.2, /&lt;link[^&gt;]+rel="stylesheet"[^&gt;]+href="css&#92;/style&#92;.css"/i.test(html) &amp;&amp; css !== '');
them('E', 'box-sizing: border-box', 0.2, /box-sizing&#92;s*:&#92;s*border-box/.test(css));
them('E', 'dùng display: flex', 0.4, /display&#92;s*:&#92;s*flex/.test(css));
them('E', 'dùng display: grid + grid-template-columns', 0.4, /display&#92;s*:&#92;s*grid/.test(css) &amp;&amp; /grid-template-columns/.test(css));
them('E', 'img { max-width: 100% }', 0.3, /img&#92;s*&#92;{[^}]*max-width&#92;s*:&#92;s*100%/.test(css));

// F. Responsive (1.0)
const vp = html.match(/&lt;meta&#92;s+name="viewport"&#92;s+content="([^"]*)"/i)?.[1] ?? '';
them('F', 'meta viewport đúng, không khoá zoom', 0.5, /width=device-width/.test(vp) &amp;&amp; !/user-scalable&#92;s*=&#92;s*no|maximum-scale&#92;s*=&#92;s*1(?!&#92;d)/.test(vp), vp ? '' : 'thiếu thẻ viewport');
const nMedia = (css.match(/@media&#92;s*&#92;([^)]*(min|max)-width/g) ?? []).length;
them('F', 'có ít nhất 2 khối @media theo bề rộng', 0.5, nMedia &gt;= 2, &#96;đang có &#36;{nMedia}&#96;);

// G. JS (2.0)
let mod = null, loiNap = '';
try { const sb = { module: { exports: {} }, console }; vm.runInNewContext(js, sb, { timeout: 1000 }); mod = sb.module.exports; } catch (e) { loiNap = String(e.message); }
if (!chung) {
  const tests = [];
  const V = mod?.validateRegistration;
  const ok = { fullName: 'Nguyễn An', email: 'an@fpt.edu.vn', studentId: 'se123456', kind: 'ban-sach', agree: true };
  const co = (o, k) =&gt; { try { return Object.keys(V(o)).includes(k); } catch { return false; } };
  if (typeof V === 'function') {
    tests.push(['hồ sơ hợp lệ → không lỗi', () =&gt; Object.keys(V(ok)).length === 0]);
    tests.push(['họ tên rỗng/khoảng trắng → lỗi fullName', () =&gt; co({ ...ok, fullName: '   ' }, 'fullName')]);
    tests.push(['email "abc@" → lỗi email', () =&gt; co({ ...ok, email: 'abc@' }, 'email')]);
    tests.push(['MSSV 5 số → lỗi studentId', () =&gt; co({ ...ok, studentId: 'SE12345' }, 'studentId')]);
    tests.push(['MSSV viết thường se123456 → hợp lệ', () =&gt; !co({ ...ok, studentId: 'se123456' }, 'studentId')]);
    tests.push(['chưa chọn hình thức → lỗi kind', () =&gt; co({ ...ok, kind: '' }, 'kind')]);
    tests.push(['chưa tick đồng ý → lỗi agree', () =&gt; co({ ...ok, agree: false }, 'agree')]);
    tests.push(['để trống tất cả → đủ 5 lỗi', () =&gt; Object.keys(V({})).length === 5]);
  }
  const chay = tests.map(([ten, f]) =&gt; { let r = false; try { r = !!f(); } catch { r = false; } return [ten, r]; });
  const dung = chay.filter((x) =&gt; x[1]).length;
  them('G', 'validateRegistration qua 8 phép thử', 0.8, dung * 0.8 / 8, typeof V === 'function' ? &#96;&#36;{dung}/8 phép thử&#96; : (loiNap || 'chưa có hàm validateRegistration'));
  const items = [{ category: 'a' }, { category: 'b' }, { category: 'a' }];
  const F = mod?.filterBooks; let n = 0, tot = 4;
  if (typeof F === 'function') {
    try { if (F(items, 'all').length === 3) n++; } catch {}
    try { if (F(items, 'a').length === 2) n++; } catch {}
    try { if (F(items, 'zzz').length === 0) n++; } catch {}
    try { const cp = items.slice(); F(items, 'a'); if (items.length === 3 &amp;&amp; items.every((x, i) =&gt; x === cp[i])) n++; } catch {}
  }
  them('G', 'filterBooks qua 4 phép thử', 0.5, n * 0.5 / tot, typeof F === 'function' ? &#96;&#36;{n}/&#36;{tot} phép thử&#96; : 'chưa có hàm filterBooks');
}
const dom = [/addEventListener&#92;(&#92;s*['"]submit['"]/.test(js), /preventDefault&#92;(&#92;)/.test(js), /textContent/.test(js), !/innerHTML/.test(js)];
them('G', 'submit + preventDefault + textContent, không innerHTML', 0.4, dom.every(Boolean) ? true : dom.filter(Boolean).length / 4 * 0.4 * 0, ['addEventListener submit', 'preventDefault', 'textContent', 'không dùng innerHTML'].filter((_, i) =&gt; !dom[i]).join(', '));
const sc = html.match(/&lt;script&#92;b[^&gt;]*src="js&#92;/main&#92;.js"[^&gt;]*&gt;/i)?.[0];
them('G', 'nạp js/main.js đúng đường dẫn và có defer', 0.3, !!sc &amp;&amp; /&#92;bdefer&#92;b/.test(sc), sc ? (/&#92;bdefer&#92;b/.test(sc) ? '' : 'thiếu defer') : 'không thấy thẻ script');

// In kết quả
console.log(&#96;Chấm thư mục: &#36;{path.basename(goc)}&#36;{chung ? '  (chế độ --chung: bỏ hàm JS riêng của đề)' : ''}&#96;);
let tong = 0, toiDa = 0;
for (const r of kq) {
  tong += r.dat; toiDa += r.max;
  const d = r.dat === r.max ? '✓' : r.dat &gt; 0 ? '~' : '✗';
  console.log(&#96;&#36;{d} [&#36;{r.nhom}] &#36;{r.ten}  (&#36;{r.dat.toFixed(2)}/&#36;{r.max.toFixed(2)})&#36;{r.ghi ? ' → ' + r.ghi : ''}&#96;);
}
console.log(&#96;TỔNG: &#36;{tong.toFixed(1)}/&#36;{toiDa.toFixed(1)}&#96;);</code></pre>
<p>Chạy trên mã khởi đầu (đứng ở thư mục chứa <code>01-cham.mjs</code>): <code>node 01-cham.mjs khoi-dau</code>. Kết quả thật:</p>
<div class="out">Chấm thư mục: khoi-dau
✓ [A] có index.html (đúng chữ thường)  (0.30/0.30)
✓ [A] mọi href/src nội bộ trỏ tới tệp có thật  (0.50/0.50)
✓ [A] tên tệp/thư mục: chữ thường, không dấu cách, không dấu tiếng Việt  (0.20/0.20)
✗ [B] doctype + lang + charset + title  (0.00/0.50) → thiếu lang
✗ [B] có header, nav, main, footer  (0.00/0.50) → thiếu header, thiếu nav, thiếu main, thiếu footer
✓ [B] đúng 1 h1 và các h không nhảy cấp  (0.50/0.50) → h1=1
✗ [B] mọi img có alt không rỗng + width + height  (0.00/0.50) → không có ảnh
✗ [C] bảng có caption + thead + tbody + th scope  (0.00/0.60)
✗ [C] bảng dùng rowspan hoặc colspan  (0.00/0.40)
✗ [D] mọi ô nhập có id và &lt;label for&gt; khớp  (0.00/0.60) → chỉ 0 ô
✗ [D] có email, required, select/option, checkbox, textarea, nút submit  (0.00/0.60) → email, required, select, checkbox, textarea, submit
✗ [D] có vùng thông báo kết quả (role="status")  (0.00/0.30)
✓ [E] link CSS ngoài tồn tại  (0.20/0.20)
✗ [E] box-sizing: border-box  (0.00/0.20)
✗ [E] dùng display: flex  (0.00/0.40)
✗ [E] dùng display: grid + grid-template-columns  (0.00/0.40)
✗ [E] img { max-width: 100% }  (0.00/0.30)
✗ [F] meta viewport đúng, không khoá zoom  (0.00/0.50) → thiếu thẻ viewport
✗ [F] có ít nhất 2 khối @media theo bề rộng  (0.00/0.50) → đang có 0
~ [G] validateRegistration qua 8 phép thử  (0.20/0.80) → 2/8 phép thử
~ [G] filterBooks qua 4 phép thử  (0.25/0.50) → 2/4 phép thử
✗ [G] submit + preventDefault + textContent, không innerHTML  (0.00/0.40) → addEventListener submit, preventDefault, textContent
✗ [G] nạp js/main.js đúng đường dẫn và có defer  (0.00/0.30) → thiếu defer
TỔNG: 2.1/10.0</div>
<p>Đọc kết quả như đọc bảng điểm: mỗi dòng là một tiêu chí, dấu <code>✗</code> là mất hết, <code>~</code> là được một phần. Hai dòng nhóm G <strong>không phải 0</strong> dù hàm chưa viết: hàm rỗng trả <code>{}</code> nên phép thử "hồ sơ hợp lệ → không lỗi" và "MSSV viết thường hợp lệ" qua <em>oan</em>; còn <code>filterBooks</code> trả lại nguyên mảng nên qua hai phép thử "tất cả" và "không sửa mảng gốc". Bài học: <strong>một phép thử chỉ kiểm điều nó nhắm tới</strong>; muốn tin hàm đúng phải có đủ cả phép thử "phải báo lỗi" lẫn "phải không báo lỗi".</p>

<h3>Yêu cầu của đề (làm theo thứ tự — đây cũng là thứ tự nên làm khi thi)</h3>
<ol>
<li><strong>R1 — Khung và thẻ ngữ nghĩa (nhóm A, B).</strong> Thêm <code>lang="vi"</code>, thẻ viewport; dựng <code>header</code> (logo, h1, <code>nav</code> 3 liên kết neo), <code>main</code>, <code>footer</code>. Mỗi ảnh có <code>alt</code>, <code>width</code>, <code>height</code>.</li>
<li><strong>R2 — Hero.</strong> Một <code>h2</code>, một câu giới thiệu và ảnh <code>img/banner.svg</code>.</li>
<li><strong>R3 — Sách nổi bật (nhóm B, E).</strong> 6 thẻ <code>figure</code> + <code>figcaption</code> trong một lưới; mỗi thẻ có <code>data-category</code> là <code>giao-trinh</code>, <code>van-hoc</code> hoặc <code>ky-nang</code>; bốn nút lọc có <code>data-loc</code>.</li>
<li><strong>R4 — Bảng lịch (nhóm C).</strong> <code>caption</code>, <code>thead</code>/<code>tbody</code>, <code>th scope</code>; ô "Thứ Hai" và "Thứ Ba" dùng <code>rowspan="2"</code>; dòng "Nghỉ trưa" dùng <code>colspan="3"</code>.</li>
<li><strong>R5 — Form (nhóm D).</strong> Năm ô (họ tên, email, MSSV, hình thức, ghi chú) + ô tick + nút <code>type="submit"</code> + vùng <code>role="status"</code>; <code>label for</code> khớp từng <code>id</code>.</li>
<li><strong>R6 — CSS (nhóm E, F).</strong> Viết cho điện thoại trước (mobile-first); header dùng Flexbox, lưới sách dùng Grid 1 → 2 → 3 cột (mốc 600px, 900px); <code>box-sizing: border-box</code>; ảnh <code>max-width: 100%</code>; bảng không làm trang cuộn ngang trên điện thoại.</li>
<li><strong>R7 — <code>validateRegistration(data)</code> (nhóm G).</strong> Nhận <code>{fullName, email, studentId, kind, agree}</code>, trả về <strong>object lỗi</strong> (khoá là tên trường, giá trị là câu báo lỗi tiếng Việt); hợp lệ thì trả <code>{}</code>. Quy tắc: họ tên ≥ 2 ký tự sau khi cắt khoảng trắng; email dạng <code>ten@tenmien.cham</code>; MSSV gồm 2 chữ + 6 số (không phân biệt hoa/thường; đây là quy ước của đề này); phải chọn hình thức; phải tick đồng ý.</li>
<li><strong>R8 — <code>filterBooks(items, category)</code> (nhóm G).</strong> <code>'all'</code> trả bản sao cả mảng; loại khác trả các phần tử có <code>category</code> khớp; loại lạ trả mảng rỗng; <strong>không sửa mảng gốc</strong>.</li>
<li><strong>R9 — Nối DOM (nhóm G).</strong> Form: bắt sự kiện <code>submit</code>, <code>preventDefault()</code>, hiện lỗi cạnh từng ô và một câu tổng kết bằng <code>textContent</code>. Nút lọc: ẩn/hiện thẻ bằng thuộc tính <code>hidden</code>, cập nhật câu "Đang hiện n/6 quyển".</li>
<li><strong>R10 — Tự kiểm và nộp.</strong> Chạy máy chấm, mở ở 360px/768px/1280px, Console không dòng đỏ, kiểm tên tệp.</li>
</ol>

<h3>Chia giờ cho đề này và ghi nhật ký giờ</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">0–10′</span><span class="lz-t">Đọc đề + khung</span><span class="lz-d">Gạch động từ trong đề, lập bảng R1–R10, tạo thư mục.</span></div>
<div class="lz-step"><span class="lz-k">10–35′</span><span class="lz-t">HTML đủ nội dung</span><span class="lz-d">R1–R5. Chưa CSS; trang xấu nhưng đủ.</span></div>
<div class="lz-step"><span class="lz-k">35–65′</span><span class="lz-t">CSS</span><span class="lz-d">R6: bố cục trước, màu sau.</span></div>
<div class="lz-step"><span class="lz-k">65–80′</span><span class="lz-t">JavaScript</span><span class="lz-d">R7–R9, bản đơn giản nhất chạy được.</span></div>
<div class="lz-step"><span class="lz-k">80–95′</span><span class="lz-t">Responsive</span><span class="lz-d">Thu nhỏ cửa sổ ở 360px, 600px, 900px; sửa lưới sách và bảng.</span></div>
<div class="lz-step"><span class="lz-k">95–110′</span><span class="lz-t">Kiểm + đóng gói</span><span class="lz-d">Chạy máy chấm, soát tên tệp và đường dẫn, đóng gói để nộp.</span></div>
</div>
<p>Sáu bước trên chiếm 110 phút; <strong>10 phút cuối (110–120′) là đệm</strong> cho sự cố. Có một <strong>mốc cứng ở phút 90</strong> (hằng <code>MOC_CUNG = 90</code> trong mã bên dưới): đến lúc đó phải có <em>bản chạy được đủ yêu cầu chính</em>, tức là bốn bước đầu (đọc đề, HTML, CSS, JavaScript) đã xong; còn lại Responsive và Kiểm chỉ là chỉnh và rà. Nếu phút 90 vẫn chưa có bản như vậy, hãy bỏ phần trang trí để nối cho đủ chức năng — một bản đủ chức năng mà xấu còn hơn một bản đẹp mà thiếu.</p>
<p>Số phút trên là <strong>gợi ý của mình</strong> (cùng tinh thần bảng ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d6-2-on-pe">bài T.2</a>), bạn chỉnh theo tay mình. Công cụ dưới đây so nhật ký giờ của bạn với kế hoạch. Mảng <code>nhatKy</code> trong mã là <strong>ví dụ do mình nhập tay</strong> để chạy thử công cụ — bạn thay bằng giờ thật của lần thi thử:</p>
<pre><code class="language-javascript">// 03-nhat-ky-gio.mjs — so nhật ký giờ của một lần thi thử với kế hoạch 120 phút.
// Nhật ký dưới đây là VÍ DỤ MINH HOẠ do tác giả nhập tay để chạy công cụ, không phải số đo của ai.
// Bạn thay mảng nhatKy bằng giờ THẬT của lần thi thử của mình (phút tính từ lúc bắt đầu).
const MOC_CUNG = 90; // mốc cứng: đến phút 90 phải có bản chạy đủ yêu cầu chính (HTML + CSS + JavaScript)
const kehoach = [
  { buoc: 'Đọc đề + khung thư mục', den: 10 },
  { buoc: 'HTML đủ nội dung', den: 35 },
  { buoc: 'CSS bố cục + giao diện', den: 65 },
  { buoc: 'JavaScript', den: 80 },
  { buoc: 'Responsive', den: 95 },
  { buoc: 'Kiểm + đóng gói', den: 110 },
];
const nhatKy = [14, 46, 80, 101, 112, 121]; // phút thực tế xong từng bước (ví dụ)
let canh = false;
kehoach.forEach((k, i) =&gt; {
  const lech = nhatKy[i] - k.den;
  const nhan = lech &lt;= 0 ? 'đúng/sớm' : 'TRỄ ' + lech + ' phút';
  console.log(String(k.den).padStart(3) + "' kế hoạch | " + String(nhatKy[i]).padStart(3) + "' thực tế | " + nhan.padEnd(12) + ' | ' + k.buoc);
});
const buocXongTruocMoc = nhatKy.filter((p) =&gt; p &lt;= MOC_CUNG).length;
console.log('Đến phút ' + MOC_CUNG + ' đã xong ' + buocXongTruocMoc + '/' + kehoach.length + ' bước.');
const buocCan = kehoach.filter((k) =&gt; k.den &lt;= MOC_CUNG).length; // số bước kế hoạch xếp xong trước mốc (ở đây là 4, gồm JavaScript)
if (buocXongTruocMoc &lt; buocCan) { canh = true; console.log('CẢNH BÁO: kế hoạch cần xong ' + buocCan + ' bước (có JavaScript) trước phút ' + MOC_CUNG + ' — hãy cắt trang trí để có bản chạy được.'); }
if (nhatKy[nhatKy.length - 1] &gt; 120) { canh = true; console.log('CẢNH BÁO: bước cuối xong ở phút ' + nhatKy[nhatKy.length - 1] + ' &gt; 120 — vượt giờ thi.'); }
const buocTreSom = kehoach.findIndex((k, i) =&gt; nhatKy[i] - k.den &gt; 5);
if (buocTreSom &gt;= 0) console.log('Bước trễ đầu tiên (quá 5 phút): "' + kehoach[buocTreSom].buoc + '" → lần sau cắt bớt phần trang trí ở bước này.');
if (!canh) console.log('Không vượt giờ.');</code></pre>
<p>Chạy <code>node 03-nhat-ky-gio.mjs</code>:</p>
<div class="out"> 10' kế hoạch |  14' thực tế | TRỄ 4 phút   | Đọc đề + khung thư mục
 35' kế hoạch |  46' thực tế | TRỄ 11 phút  | HTML đủ nội dung
 65' kế hoạch |  80' thực tế | TRỄ 15 phút  | CSS bố cục + giao diện
 80' kế hoạch | 101' thực tế | TRỄ 21 phút  | JavaScript
 95' kế hoạch | 112' thực tế | TRỄ 17 phút  | Responsive
110' kế hoạch | 121' thực tế | TRỄ 11 phút  | Kiểm + đóng gói
Đến phút 90 đã xong 3/6 bước.
CẢNH BÁO: kế hoạch cần xong 4 bước (có JavaScript) trước phút 90 — hãy cắt trang trí để có bản chạy được.
CẢNH BÁO: bước cuối xong ở phút 121 &gt; 120 — vượt giờ thi.
Bước trễ đầu tiên (quá 5 phút): "HTML đủ nội dung" → lần sau cắt bớt phần trang trí ở bước này.</div>
<p>Dòng "Đến phút 90 đã xong 3/6 bước" nghĩa là: ở phút 90 người này mới xong ba bước đầu (còn thiếu JavaScript) trong khi kế hoạch cần bốn, nên công cụ in cảnh báo mốc cứng. Điều công cụ chỉ ra: trễ <em>tích luỹ</em> — bước đầu trễ 4 phút, đến bước JavaScript đã trễ 21 phút. Một người thi thật gặp tình huống này sẽ phải quyết định ở phút 35: cắt trang trí CSS, hay bỏ phần JavaScript phụ? Thà nộp trang thiếu một tính năng phụ còn chạy được hơn là một trang đẹp mà form không hoạt động.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — dựng đẹp từng khối một.</strong> Làm xong header thật bóng bẩy rồi mới sang khối sau, đến phút 90 chưa có bảng và form (hai khối nhiều điểm). Cách tránh: HTML đủ nội dung trước (xấu cũng được), CSS sau, JavaScript sau nữa; luôn có một bản chạy được ở mọi thời điểm.</p></div>

<h3>Gợi ý theo ba bậc — tự làm trước, kẹt mới mở bậc kế</h3>
<h4>Bậc 1 — hướng nghĩ</h4>
<ul>
<li>HTML: chưa nghĩ tới màu. Hỏi "khối này là thẻ gì?": menu → <code>nav</code>, một thẻ sách → <code>figure</code>, lịch → <code>table</code>.</li>
<li>Bảng: ô gộp thì bên dưới sẽ <em>thiếu</em> một ô ở các dòng bị gộp. Đếm cột của từng dòng.</li>
<li>Form: mỗi ô cần một cặp <code>id</code> (trên ô) ↔ <code>for</code> (trên nhãn).</li>
<li>CSS: viết cho 360px trước; hỏi "ở bề rộng nào thì lưới chật?" rồi mới thêm <code>@media</code>.</li>
<li>JS: viết hai hàm thuần trước, thử bằng Node, rồi mới nối DOM.</li>
</ul>
<h4>Bậc 2 — công cụ và tên gọi</h4>
<ul>
<li>Lưới: <code>display: grid; grid-template-columns: 1fr;</code> rồi trong <code>@media (min-width: 600px)</code> đổi thành <code>repeat(2, 1fr)</code>.</li>
<li>Bảng gộp ô: <code>&lt;th scope="row" rowspan="2"&gt;</code> và <code>&lt;td colspan="3"&gt;</code>.</li>
<li>Validate: dùng <code>String(x || '').trim()</code> để chịu được giá trị thiếu; MSSV dùng regex <code>/^[A-Za-z]{2}[0-9]{6}$/</code>.</li>
<li>Lọc: <code>items.filter(it =&gt; it.category === category)</code>; trả <code>items.slice()</code> cho <code>'all'</code>.</li>
<li>Ẩn/hiện: <code>element.hidden = true/false</code>.</li>
</ul>
<h4>Bậc 3 — gần lời giải</h4>
<ul>
<li>Form cần <code>novalidate</code> nếu bạn tự kiểm bằng JS (nếu không, trình duyệt chặn trước khi JS chạy).</li>
<li>Trong JS: <code>form.addEventListener('submit', e =&gt; { e.preventDefault(); … })</code>; lỗi từng ô đặt vào <code>&lt;small class="loi" data-for="email"&gt;</code> rồi gán <code>el.textContent = errors[el.dataset.for] || ''</code>.</li>
<li>Thêm <code>[hidden] { display: none !important; }</code> vào CSS để thuộc tính <code>hidden</code> luôn thắng.</li>
<li>Bọc bảng trong <code>&lt;div class="bang-cuon"&gt;</code> có <code>overflow-x: auto</code> để bảng rộng cuộn <em>trong khung</em>, không kéo cả trang.</li>
</ul>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Ba tệp dưới đây là bản giải của mình. Máy chấm cho đúng 10/10 (chạy thật ở phần sau). Đọc để <strong>so</strong> với bài mình làm, đừng chép nguyên.</p>
<p><strong><code>index.html</code>:</strong></p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Hội chợ sách cũ FPTU – Book Swap&lt;/title&gt;
  &lt;link rel="stylesheet" href="css/style.css"&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;header class="site-header" id="top"&gt;
    &lt;a class="brand" href="#top"&gt;&lt;img src="img/logo.svg" alt="Logo Hội chợ sách cũ" width="48" height="48"&gt;&lt;/a&gt;
    &lt;h1&gt;Hội chợ sách cũ FPTU&lt;/h1&gt;
    &lt;nav aria-label="Menu chính"&gt;
      &lt;a href="#sach"&gt;Sách nổi bật&lt;/a&gt;
      &lt;a href="#lich"&gt;Lịch hội chợ&lt;/a&gt;
      &lt;a href="#dang-ky"&gt;Đăng ký gian hàng&lt;/a&gt;
    &lt;/nav&gt;
  &lt;/header&gt;

  &lt;main&gt;
    &lt;section class="hero"&gt;
      &lt;h2&gt;Sách cũ, tri thức mới&lt;/h2&gt;
      &lt;p&gt;Mang sách bạn đã học xong đến trao tay cho khoá sau.&lt;/p&gt;
      &lt;img src="img/banner.svg" alt="Giá sách với nhiều quyển sách nhiều màu" width="960" height="320"&gt;
    &lt;/section&gt;

    &lt;section id="sach"&gt;
      &lt;h2&gt;Sách nổi bật&lt;/h2&gt;
      &lt;p class="loc" role="group" aria-label="Lọc theo thể loại"&gt;
        &lt;button type="button" data-loc="all" class="dang-chon"&gt;Tất cả&lt;/button&gt;
        &lt;button type="button" data-loc="giao-trinh"&gt;Giáo trình&lt;/button&gt;
        &lt;button type="button" data-loc="van-hoc"&gt;Văn học&lt;/button&gt;
        &lt;button type="button" data-loc="ky-nang"&gt;Kỹ năng&lt;/button&gt;
      &lt;/p&gt;
      &lt;div class="the-sach" id="ds-sach"&gt;
        &lt;figure data-category="giao-trinh"&gt;&lt;img src="img/sach-1.svg" alt="Bìa sách Nhập môn lập trình" width="320" height="200"&gt;&lt;figcaption&gt;Nhập môn lập trình&lt;/figcaption&gt;&lt;/figure&gt;
        &lt;figure data-category="giao-trinh"&gt;&lt;img src="img/sach-2.svg" alt="Bìa sách Cơ sở dữ liệu" width="320" height="200"&gt;&lt;figcaption&gt;Cơ sở dữ liệu&lt;/figcaption&gt;&lt;/figure&gt;
        &lt;figure data-category="van-hoc"&gt;&lt;img src="img/sach-3.svg" alt="Bìa tiểu thuyết Dế Mèn phiêu lưu ký" width="320" height="200"&gt;&lt;figcaption&gt;Dế Mèn phiêu lưu ký&lt;/figcaption&gt;&lt;/figure&gt;
        &lt;figure data-category="van-hoc"&gt;&lt;img src="img/sach-4.svg" alt="Bìa tập truyện ngắn" width="320" height="200"&gt;&lt;figcaption&gt;Tuyển tập truyện ngắn&lt;/figcaption&gt;&lt;/figure&gt;
        &lt;figure data-category="ky-nang"&gt;&lt;img src="img/sach-5.svg" alt="Bìa sách Kỹ năng thuyết trình" width="320" height="200"&gt;&lt;figcaption&gt;Kỹ năng thuyết trình&lt;/figcaption&gt;&lt;/figure&gt;
        &lt;figure data-category="ky-nang"&gt;&lt;img src="img/sach-6.svg" alt="Bìa sách Quản lý thời gian" width="320" height="200"&gt;&lt;figcaption&gt;Quản lý thời gian&lt;/figcaption&gt;&lt;/figure&gt;
      &lt;/div&gt;
      &lt;p id="dem-sach" role="status"&gt;Đang hiện 6/6 quyển&lt;/p&gt;
    &lt;/section&gt;

    &lt;section id="lich"&gt;
      &lt;h2&gt;Lịch hội chợ&lt;/h2&gt;
      &lt;div class="bang-cuon"&gt;
        &lt;table&gt;
          &lt;caption&gt;Lịch ba ngày hội chợ&lt;/caption&gt;
          &lt;thead&gt;&lt;tr&gt;&lt;th scope="col"&gt;Ngày&lt;/th&gt;&lt;th scope="col"&gt;Giờ&lt;/th&gt;&lt;th scope="col"&gt;Hoạt động&lt;/th&gt;&lt;/tr&gt;&lt;/thead&gt;
          &lt;tbody&gt;
            &lt;tr&gt;&lt;th scope="row" rowspan="2"&gt;Thứ Hai&lt;/th&gt;&lt;td&gt;08:00–11:30&lt;/td&gt;&lt;td&gt;Nhận sách của các gian hàng&lt;/td&gt;&lt;/tr&gt;
            &lt;tr&gt;&lt;td&gt;13:30–17:00&lt;/td&gt;&lt;td&gt;Dựng gian hàng&lt;/td&gt;&lt;/tr&gt;
            &lt;tr&gt;&lt;th scope="row" rowspan="2"&gt;Thứ Ba&lt;/th&gt;&lt;td&gt;08:00–11:30&lt;/td&gt;&lt;td&gt;Hội chợ mở cửa&lt;/td&gt;&lt;/tr&gt;
            &lt;tr&gt;&lt;td&gt;13:30–17:00&lt;/td&gt;&lt;td&gt;Đổi sách và bán sách&lt;/td&gt;&lt;/tr&gt;
            &lt;tr&gt;&lt;th scope="row"&gt;Thứ Tư&lt;/th&gt;&lt;td&gt;08:00–17:00&lt;/td&gt;&lt;td&gt;Tổng kết và dọn gian hàng&lt;/td&gt;&lt;/tr&gt;
            &lt;tr&gt;&lt;td colspan="3"&gt;Nghỉ trưa: 11:30–13:30 mỗi ngày&lt;/td&gt;&lt;/tr&gt;
          &lt;/tbody&gt;
        &lt;/table&gt;
      &lt;/div&gt;
    &lt;/section&gt;

    &lt;section id="dang-ky"&gt;
      &lt;h2&gt;Đăng ký gian hàng&lt;/h2&gt;
      &lt;form id="dang-ky-form" novalidate&gt;
        &lt;p&gt;&lt;label for="ho-ten"&gt;Họ và tên&lt;/label&gt;&lt;input id="ho-ten" name="fullName" type="text" required minlength="2"&gt;&lt;small class="loi" data-for="fullName"&gt;&lt;/small&gt;&lt;/p&gt;
        &lt;p&gt;&lt;label for="email"&gt;Email&lt;/label&gt;&lt;input id="email" name="email" type="email" required&gt;&lt;small class="loi" data-for="email"&gt;&lt;/small&gt;&lt;/p&gt;
        &lt;p&gt;&lt;label for="mssv"&gt;Mã số sinh viên (2 chữ + 6 số)&lt;/label&gt;&lt;input id="mssv" name="studentId" type="text" required maxlength="8"&gt;&lt;small class="loi" data-for="studentId"&gt;&lt;/small&gt;&lt;/p&gt;
        &lt;p&gt;&lt;label for="loai"&gt;Hình thức&lt;/label&gt;
          &lt;select id="loai" name="kind" required&gt;
            &lt;option value=""&gt;-- Chọn hình thức --&lt;/option&gt;
            &lt;option value="ban-sach"&gt;Bán sách&lt;/option&gt;
            &lt;option value="trao-doi"&gt;Trao đổi sách&lt;/option&gt;
            &lt;option value="quyen-gop"&gt;Quyên góp sách&lt;/option&gt;
          &lt;/select&gt;&lt;small class="loi" data-for="kind"&gt;&lt;/small&gt;&lt;/p&gt;
        &lt;p&gt;&lt;label for="ghi-chu"&gt;Ghi chú (không bắt buộc)&lt;/label&gt;&lt;textarea id="ghi-chu" name="note" rows="3"&gt;&lt;/textarea&gt;&lt;/p&gt;
        &lt;p&gt;&lt;input id="dong-y" name="agree" type="checkbox"&gt; &lt;label for="dong-y"&gt;Tôi đồng ý với nội quy hội chợ&lt;/label&gt;&lt;small class="loi" data-for="agree"&gt;&lt;/small&gt;&lt;/p&gt;
        &lt;p&gt;&lt;button type="submit"&gt;Gửi đăng ký&lt;/button&gt;&lt;/p&gt;
        &lt;p id="ket-qua" role="status"&gt;&lt;/p&gt;
      &lt;/form&gt;
    &lt;/section&gt;
  &lt;/main&gt;

  &lt;footer&gt;&lt;p&gt;&amp;copy; 2026 Hội chợ sách cũ FPTU (đề thi thử)&lt;/p&gt;&lt;/footer&gt;
  &lt;script src="js/main.js" defer&gt;&lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p>Các chi tiết người chấm nhìn thấy ngay: mỗi <code>label for="…"</code> khớp một <code>id="…"</code>; bảng có <code>caption</code>; ô "Thứ Hai" gộp hai dòng nên dòng thứ hai của ngày <em>chỉ có hai ô</em> (giờ, hoạt động); dòng "Nghỉ trưa" chỉ có một ô <code>colspan="3"</code>; form có <code>novalidate</code> vì ta tự kiểm bằng JS; script có <code>defer</code> nên chạy sau khi trang đã dựng xong (nhờ đó <code>getElementById</code> tìm được form).</p>
<p><strong><code>css/style.css</code>:</strong></p>
<pre><code class="language-css">/* Hội chợ sách cũ — mobile-first: viết cho điện thoại trước, mở rộng bằng min-width */
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font-family: Arial, Helvetica, sans-serif; line-height: 1.5; color: #222; background: #fafafa; }
img { max-width: 100%; height: auto; display: block; }
[hidden] { display: none !important; }

.site-header { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; padding: 12px 16px; background: #355070; color: #fff; }
.site-header h1 { margin: 0; font-size: 1.25rem; flex: 1 1 auto; }
.site-header nav { display: flex; flex-wrap: wrap; gap: 8px 16px; }
.site-header a { color: #fff; }
nav a { display: inline-block; padding: 10px 4px; }

main { max-width: 1000px; margin: 0 auto; padding: 0 16px 24px; }
.hero { padding: 16px 0; }
.hero img { width: 100%; border-radius: 8px; }
h2 { margin-top: 28px; }

.loc button { min-height: 44px; padding: 0 14px; margin: 0 6px 6px 0; border: 1px solid #355070; background: #fff; border-radius: 6px; cursor: pointer; }
.loc button.dang-chon { background: #355070; color: #fff; }

.the-sach { display: grid; grid-template-columns: 1fr; gap: 16px; }
.the-sach figure { margin: 0; background: #fff; border: 1px solid #ddd; border-radius: 8px; overflow: hidden; }
.the-sach figcaption { padding: 8px; text-align: center; }

.bang-cuon { overflow-x: auto; }
table { border-collapse: collapse; width: 100%; min-width: 420px; background: #fff; }
caption { text-align: left; font-weight: bold; padding: 8px 0; }
th, td { border: 1px solid #ccc; padding: 8px; text-align: left; }
thead th { background: #355070; color: #fff; }

form p { display: flex; flex-direction: column; gap: 4px; margin: 0 0 14px; }
input, select, textarea { min-height: 44px; padding: 8px; font: inherit; }
input[type="checkbox"] { min-height: 0; width: 20px; height: 20px; }
button[type="submit"] { min-height: 44px; padding: 0 20px; background: #355070; color: #fff; border: 0; border-radius: 6px; cursor: pointer; }
.loi { color: #b00020; min-height: 1.2em; }
#ket-qua.ok { color: #1b5e20; font-weight: bold; }
#ket-qua.loi { color: #b00020; }

footer { text-align: center; padding: 12px; background: #eee; }

@media (min-width: 600px) {
  .the-sach { grid-template-columns: repeat(2, 1fr); }
  .site-header h1 { font-size: 1.6rem; }
}
@media (min-width: 900px) {
  .the-sach { grid-template-columns: repeat(3, 1fr); }
}</code></pre>
<p>Đọc ba chỗ: (1) tất cả viết cho điện thoại, hai khối <code>@media (min-width)</code> ở cuối <strong>nhỏ trước, lớn sau</strong> (đã học ở bài 4.2); (2) <code>[hidden]</code> có <code>!important</code> để về sau dù bạn có gán <code>display: flex</code> cho thẻ sách thì thẻ bị ẩn vẫn ẩn; (3) <code>.bang-cuon</code> với <code>min-width</code> của bảng cho phép bảng cuộn ngang trong khung nhỏ.</p>
<p><strong><code>js/main.js</code>:</strong></p>
<pre><code class="language-javascript">// Logic thuần (không đụng DOM): chạy thử được bằng Node.
function validateRegistration(data) {
  const errors = {};
  if (String(data.fullName || '').trim().length &lt; 2) errors.fullName = 'Họ tên cần ít nhất 2 ký tự';
  if (!/^[^&#92;s@]+@[^&#92;s@]+&#92;.[^&#92;s@]+$/.test(String(data.email || '').trim())) errors.email = 'Email chưa đúng dạng ten@tenmien.vn';
  if (!/^[A-Za-z]{2}[0-9]{6}$/.test(String(data.studentId || '').trim())) errors.studentId = 'Mã số sinh viên gồm 2 chữ và 6 số, ví dụ SE000001';
  if (!data.kind) errors.kind = 'Hãy chọn hình thức';
  if (data.agree !== true) errors.agree = 'Bạn cần đồng ý nội quy';
  return errors;
}

function filterBooks(items, category) {
  if (category === 'all') return items.slice();
  return items.filter(function (it) { return it.category === category; });
}

// Phần chạm DOM: chỉ chạy trong trình duyệt.
if (typeof document !== 'undefined') {
  const form = document.getElementById('dang-ky-form');
  const ketQua = document.getElementById('ket-qua');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const errors = validateRegistration({
      fullName: form.fullName.value,
      email: form.email.value,
      studentId: form.studentId.value,
      kind: form.kind.value,
      agree: form.agree.checked
    });
    form.querySelectorAll('.loi[data-for]').forEach(function (el) {
      el.textContent = errors[el.dataset.for] || '';
    });
    const n = Object.keys(errors).length;
    if (n &gt; 0) {
      ketQua.className = 'loi';
      ketQua.textContent = 'Còn ' + n + ' ô chưa đúng, hãy sửa rồi gửi lại.';
    } else {
      ketQua.className = 'ok';
      ketQua.textContent = 'Đã nhận đăng ký của ' + form.fullName.value.trim() + '.';
    }
  });

  const cards = Array.from(document.querySelectorAll('#ds-sach figure'));
  const dem = document.getElementById('dem-sach');
  document.querySelectorAll('.loc button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const items = cards.map(function (c) { return { el: c, category: c.dataset.category }; });
      const hien = filterBooks(items, btn.dataset.loc);
      items.forEach(function (it) { it.el.hidden = !hien.includes(it); });
      document.querySelectorAll('.loc button').forEach(function (b) { b.classList.toggle('dang-chon', b === btn); });
      dem.textContent = 'Đang hiện ' + hien.length + '/' + items.length + ' quyển';
    });
  });
}

if (typeof module !== 'undefined') module.exports = { validateRegistration, filterBooks };</code></pre>
<p>Chú ý: <code>validateRegistration</code> và <code>filterBooks</code> không đụng <code>document</code> nên chạy được trong Node; phần dưới <code>if (typeof document !== 'undefined')</code> mới chạm DOM. Thông báo thành công dùng <code>textContent</code> với tên người dùng nhập — nếu dùng <code>innerHTML</code>, một người gõ <code>&lt;img src=x onerror=…&gt;</code> vào ô họ tên sẽ làm trang chạy mã của họ (đây là XSS, đã nhắc ở bài 3.7).</p>
<p>Chấm bài giải: <code>node 01-cham.mjs loi-giai</code>:</p>
<div class="out">Chấm thư mục: loi-giai
✓ [A] có index.html (đúng chữ thường)  (0.30/0.30)
✓ [A] mọi href/src nội bộ trỏ tới tệp có thật  (0.50/0.50)
✓ [A] tên tệp/thư mục: chữ thường, không dấu cách, không dấu tiếng Việt  (0.20/0.20)
✓ [B] doctype + lang + charset + title  (0.50/0.50)
✓ [B] có header, nav, main, footer  (0.50/0.50)
✓ [B] đúng 1 h1 và các h không nhảy cấp  (0.50/0.50) → h1=1
✓ [B] mọi img có alt không rỗng + width + height  (0.50/0.50)
✓ [C] bảng có caption + thead + tbody + th scope  (0.60/0.60)
✓ [C] bảng dùng rowspan hoặc colspan  (0.40/0.40)
✓ [D] mọi ô nhập có id và &lt;label for&gt; khớp  (0.60/0.60)
✓ [D] có email, required, select/option, checkbox, textarea, nút submit  (0.60/0.60)
✓ [D] có vùng thông báo kết quả (role="status")  (0.30/0.30)
✓ [E] link CSS ngoài tồn tại  (0.20/0.20)
✓ [E] box-sizing: border-box  (0.20/0.20)
✓ [E] dùng display: flex  (0.40/0.40)
✓ [E] dùng display: grid + grid-template-columns  (0.40/0.40)
✓ [E] img { max-width: 100% }  (0.30/0.30)
✓ [F] meta viewport đúng, không khoá zoom  (0.50/0.50)
✓ [F] có ít nhất 2 khối @media theo bề rộng  (0.50/0.50) → đang có 2
✓ [G] validateRegistration qua 8 phép thử  (0.80/0.80) → 8/8 phép thử
✓ [G] filterBooks qua 4 phép thử  (0.50/0.50) → 4/4 phép thử
✓ [G] submit + preventDefault + textContent, không innerHTML  (0.40/0.40)
✓ [G] nạp js/main.js đúng đường dẫn và có defer  (0.30/0.30)
TỔNG: 10.0/10.0</div>

<h3>Chạy thử từng bước: nhìn bằng mắt rồi mới tin điểm</h3>
<p>Máy chấm không thấy giao diện. Sau khi điểm đủ, hãy tự làm sáu việc sau trên trang của bạn (hoặc trang <code>loi-giai/index.html</code>):</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mở bằng trình duyệt, nhìn một lượt</div><div class="lz-nsub">Bạn sẽ thấy: thanh đầu xanh đậm với logo, tiêu đề và 3 liên kết; ảnh bìa; sáu thẻ sách; bảng lịch; form. So với sơ đồ sáu khối ở mục "Đề bài".</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">DevTools → bật Device Toolbar (Ctrl+Shift+M, hoặc Cmd+Shift+M trên Mac)</div><div class="lz-nsub">Chọn bề rộng 360. Bạn sẽ thấy lưới sách 1 cột, bảng cuộn ngang <em>trong khung</em>, trang không có thanh cuộn ngang. Kéo lên 700 → 2 cột; 1000 → 3 cột.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bấm "Gửi đăng ký" khi để trống</div><div class="lz-nsub">Bạn sẽ thấy 5 dòng chữ đỏ cạnh năm ô và câu "Còn 5 ô chưa đúng…". Console không có dòng đỏ.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Điền đúng rồi gửi</div><div class="lz-nsub">Ví dụ MSSV <code>se123456</code>, email <code>an@fpt.edu.vn</code>, chọn hình thức, tick đồng ý. Dòng chữ xanh "Đã nhận đăng ký của …" xuất hiện, các dòng đỏ biến mất.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Bấm các nút lọc</div><div class="lz-nsub">"Văn học" chỉ còn 2 thẻ và dòng "Đang hiện 2/6 quyển"; nút đang chọn đổi sang nền xanh. Tab Elements: thẻ bị ẩn có thuộc tính <code>hidden</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Tab Network, tải lại (Ctrl+R)</div><div class="lz-nsub">Mọi dòng ảnh/CSS/JS có mã 200; một dòng 404 (đỏ) nghĩa là sai đường dẫn hoặc sai chữ hoa/thường.</div></div></div>
</div>
<div class="callout ok">Không cần "trang đẹp như Figma": người chấm PE kiểm <em>đúng yêu cầu</em> trước, đẹp sau. Sáu việc trên mất khoảng mười phút, và chúng bắt được những lỗi mà máy chấm không thấy (ví dụ nút lọc không đổi màu).</div>

<h3>Soi các lỗi mất điểm: cùng một bài, phá bảy chỗ</h3>
<p>Chương trình dưới đây (lưu thành <code>02-tao-bai-loi.mjs</code> trong <code>lab6/</code>, cạnh thư mục <code>loi-giai/</code> bạn dựng từ ba tệp ở mục lời giải ở trên và ảnh từ <code>00-tao-anh.mjs</code>) chép bài giải sang <code>bai-loi/</code> rồi <strong>cố tình phá bảy chỗ</strong>, mỗi chỗ là một lỗi người thi hay mắc, sau đó chấm bản đã phá:</p>
<pre><code class="language-javascript">// 02-tao-bai-loi.mjs — copy bài giải sang bai-loi/ rồi phá CÓ CHỦ ĐÍCH 7 chỗ (mỗi chỗ là một lỗi mất điểm thường gặp),
// sau đó chạy máy chấm trên bản đã phá. Chạy: node 02-tao-bai-loi.mjs
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
fs.rmSync('bai-loi', { recursive: true, force: true });
fs.cpSync('loi-giai', 'bai-loi', { recursive: true });
const sua = (f, fn) =&gt; fs.writeFileSync(f, fn(fs.readFileSync(f, 'utf8')));
const phaHtml = (s) =&gt; s
  .replace(/&lt;meta name="viewport"[^&gt;]*&gt;&#92;n?/, '')                       // 1. quên viewport
  .replace(/&lt;caption&gt;[^&lt;]*&lt;&#92;/caption&gt;&#92;n?&#92;s*/, '')                       // 2. bảng không caption
  .replace('&lt;label for="email"&gt;', '&lt;label for="mail"&gt;');                // 3. label for không khớp id
sua('bai-loi/index.html', phaHtml);
sua('bai-loi/js/main.js', (s) =&gt; s.replace("ketQua.textContent = 'Đã nhận", "ketQua.innerHTML = 'Đã nhận")); // 4. innerHTML với dữ liệu người dùng
fs.renameSync('bai-loi/img', 'bai-loi/Img');                            // 5. thư mục ảnh viết hoa → đường dẫn img/ hỏng trên Linux
fs.renameSync('bai-loi/index.html', 'bai-loi/Index.html');              // 6. tên tệp nộp sai chữ hoa
fs.renameSync('bai-loi/css/style.css', 'bai-loi/css/Style Chinh.css');  // 7. tên tệp có dấu cách + chữ hoa
console.log('Đã tạo bai-loi/ với 7 lỗi. Chấm:');
console.log(execFileSync('node', ['01-cham.mjs', 'bai-loi'], { encoding: 'utf8' }).trimEnd());</code></pre>
<p><code>node 02-tao-bai-loi.mjs</code> cho kết quả thật:</p>
<div class="out">Đã tạo bai-loi/ với 7 lỗi. Chấm:
Chấm thư mục: bai-loi
✗ [A] có index.html (đúng chữ thường)  (0.00/0.30) → tên thật: Index.html
✗ [A] mọi href/src nội bộ trỏ tới tệp có thật  (0.00/0.50) → css/style.css (không thấy tệp); img/logo.svg (không thấy tệp); img/banner.svg (không thấy tệp)
✗ [A] tên tệp/thư mục: chữ thường, không dấu cách, không dấu tiếng Việt  (0.00/0.20) → Img/banner.svg; Img/logo.svg; Img/sach-1.svg
✓ [B] doctype + lang + charset + title  (0.50/0.50)
✓ [B] có header, nav, main, footer  (0.50/0.50)
✓ [B] đúng 1 h1 và các h không nhảy cấp  (0.50/0.50) → h1=1
✓ [B] mọi img có alt không rỗng + width + height  (0.50/0.50)
✗ [C] bảng có caption + thead + tbody + th scope  (0.00/0.60)
✓ [C] bảng dùng rowspan hoặc colspan  (0.40/0.40)
✗ [D] mọi ô nhập có id và &lt;label for&gt; khớp  (0.00/0.60) → 1 ô thiếu label
✓ [D] có email, required, select/option, checkbox, textarea, nút submit  (0.60/0.60)
✓ [D] có vùng thông báo kết quả (role="status")  (0.30/0.30)
✗ [E] link CSS ngoài tồn tại  (0.00/0.20)
✗ [E] box-sizing: border-box  (0.00/0.20)
✗ [E] dùng display: flex  (0.00/0.40)
✗ [E] dùng display: grid + grid-template-columns  (0.00/0.40)
✗ [E] img { max-width: 100% }  (0.00/0.30)
✗ [F] meta viewport đúng, không khoá zoom  (0.00/0.50) → thiếu thẻ viewport
✗ [F] có ít nhất 2 khối @media theo bề rộng  (0.00/0.50) → đang có 0
✓ [G] validateRegistration qua 8 phép thử  (0.80/0.80) → 8/8 phép thử
✓ [G] filterBooks qua 4 phép thử  (0.50/0.50) → 4/4 phép thử
✗ [G] submit + preventDefault + textContent, không innerHTML  (0.00/0.40) → không dùng innerHTML
✓ [G] nạp js/main.js đúng đường dẫn và có defer  (0.30/0.30)
TỔNG: 4.9/10.0</div>
<p>Đọc kỹ: bài giải 10/10 rơi xuống <strong>4,9/10</strong> chỉ vì bảy lỗi nhỏ. Hai điều đáng nhớ:</p>
<ul>
<li><strong>Một lỗi tên tệp kéo cả một nhóm.</strong> Đổi <code>css/style.css</code> thành <code>Style Chinh.css</code> làm mất toàn bộ nhóm E (1,5 điểm) vì thẻ <code>link</code> trỏ vào tệp không còn; đổi <code>img</code> thành <code>Img</code> làm hỏng mọi ảnh trên máy chủ Linux dù trên Windows/Mac vẫn hiện bình thường.</li>
<li><strong>Lỗi nhỏ nhưng nằm ở chỗ ai cũng soát.</strong> Thiếu <code>viewport</code> (0,5), <code>label for</code> lệch (0,6), <code>innerHTML</code> (0,4) — mỗi cái mất vài chục giây để tránh, nhưng bạn chỉ tránh được nếu <strong>đã chạy checklist</strong>.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "máy mình chạy được mà".</strong> Windows và macOS (cấu hình mặc định) <em>không phân biệt</em> <code>Img</code> với <code>img</code>, nên trang vẫn đẹp trên máy bạn. Máy chấm hoặc máy chủ Linux thì phân biệt, ảnh thành khung vỡ. Cách tránh: chỉ đặt tên chữ thường, và chạy máy chấm — nó kiểm tên bằng danh sách tệp thật chứ không chỉ "mở thử".</p></div>

<h3>🚀 Thử thách thêm cho người giỏi</h3>
<ol>
<li><strong>Thêm một tiêu chí cho máy chấm:</strong> "mỗi <code>id</code> trong HTML là duy nhất" (bài T.2 đã có hàm tương tự). Chạy trên bài lỗi: tự thêm một id trùng và xem máy bắt.</li>
<li><strong>Thêm phép thử cho <code>validateRegistration</code>:</strong> email có khoảng trắng đầu/cuối <code>" an@fpt.edu.vn "</code> có hợp lệ không? Quyết định theo ý bạn, viết phép thử, sửa hàm cho khớp.</li>
<li><strong>Bộ lọc nhớ lựa chọn:</strong> lưu thể loại đang chọn vào <code>localStorage</code> (tra MDN) để tải lại trang vẫn giữ thể loại đã lọc.</li>
<li><strong>Trang in được:</strong> thêm khối <code>@media print</code> ẩn nav và nút lọc.</li>
</ol>

<h3>🛠 Mốc dự án 6: tự thi PE trên chính dự án của bạn</h3>
<p>Mốc này áp vào đề tài bạn đã đăng ký ở bài 0.4 (đã có khung HTML ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-9-lab">Lab 1.9</a>, lớp CSS ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-12-lab">Lab 2.12</a>, JavaScript ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-10-lab">Lab 3.10</a>, responsive ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-6-lab">Lab 4.6</a>). Bảng dưới nói mốc này nghĩa là gì với từng đề tài gợi ý; đề tài tự chọn làm theo yêu cầu chung, yêu cầu nào không hợp thì ghi trong README phần thay thế.</p>
<h3>✅ Yêu cầu bắt buộc</h3>
<ol>
<li><strong>Chấm trước:</strong> chạy <code>node 01-cham.mjs &lt;thư-mục-dự-án&gt; --chung</code> (cờ <code>--chung</code> bỏ hai hàm riêng của đề, chỉ chấm cấu trúc chung). Dán kết quả "trước" vào <code>docs/pe-checklist.md</code>.</li>
<li><strong>Sửa tới khi sạch:</strong> sửa mọi dòng <code>✗</code> hoặc ghi lý do chính đáng (ví dụ dự án không có bảng thì dòng C không áp dụng — ghi rõ). Dán kết quả "sau".</li>
<li><strong>Bảng "yêu cầu → cách làm → xong?"</strong> (như bước đầu tiên của quy trình 120 phút) cho MỘT trang của dự án: tự đặt 5–8 yêu cầu như một đề thi rồi tick.</li>
<li><strong>Thi thử có giờ:</strong> chọn một mục của dự án (ví dụ form liên hệ + bảng giá) và <strong>dựng lại từ trang trống trong 60 phút</strong>, ghi nhật ký giờ bằng <code>03-nhat-ky-gio.mjs</code> (thay mảng bằng giờ thật). Ghi trong README: bước nào trễ, lần sau cắt gì.</li>
<li><strong>Tự phá ba chỗ:</strong> đổi một tên thư mục sang chữ hoa, xoá thẻ viewport, đổi một <code>id</code> — xem máy chấm báo gì rồi hoàn tác (<code>git checkout</code>).</li>
<li>README cập nhật: tên đề tài, điểm trước/sau, 3 lỗi bạn đã gặp (triệu chứng → nguyên nhân → cách sửa). Commit và gắn tag <code>moc-6</code>.</li>
</ol>
<h3>⭐ Nâng cao (tuỳ chọn)</h3>
<ul>
<li>Viết thêm 2 tiêu chí vào bản máy chấm của bạn cho dự án (ví dụ "mỗi trang có đúng một h1", "không có thẻ <code>a</code> với <code>href="#"</code> rỗng").</li>
<li>Nhờ một bạn cùng lớp mở dự án của bạn trên máy họ và chạy máy chấm — kết quả khác nhau cho biết bạn đang phụ thuộc vào máy mình ở chỗ nào.</li>
</ul>
<h3>🧭 Mốc này nghĩa là gì với từng đề tài</h3>
<table><thead><tr><th>Đề tài</th><th>Phần bạn làm ở mốc này</th></tr></thead><tbody>
<tr><td>Portfolio cá nhân</td><td>Tự đặt đề: "form liên hệ + lưới dự án"; chạy <code>--chung</code>; thi thử dựng lại phần lưới dự án trong 60 phút</td></tr>
<tr><td>Trang giới thiệu CLB FPTU</td><td>Đề: "bảng lịch sinh hoạt có gộp ô + form đăng ký tham gia"; kiểm mọi đường dẫn ảnh đúng chữ thường</td></tr>
<tr><td>Quán cà phê / trà sữa</td><td>Đề: "thực đơn lưới + bảng giá + form đặt bàn"; luyện đúng bảng/form của PE</td></tr>
<tr><td>Landing page sản phẩm công nghệ</td><td>Đề: "bảng so sánh gói + form nhận tin"; kiểm thẻ viewport và 2 khối media</td></tr>
<tr><td>Blog du lịch và ẩm thực</td><td>Đề: "danh sách bài viết + bộ lọc theo chủ đề" — dùng đúng mẫu <code>filterBooks</code>; ảnh có alt đầy đủ</td></tr>
<tr><td>Cổng sự kiện / hội thảo</td><td>Đề: "lịch trình dạng bảng + form đăng ký có kiểm tra" — mẫu <code>validateRegistration</code></td></tr>
<tr><td>Đề tài tự chọn</td><td>Giữ đủ các yêu cầu chung; yêu cầu nào không hợp thì ghi phần thay thế trong README</td></tr>
</tbody></table>
<h3>▶️ Ví dụ tối thiểu chạy được — đề tài mẫu "Hội chợ sách cũ"</h3>
<p class="note-ct">Đề tài mẫu cố ý không nằm trong danh sách gợi ý: nó cho thấy các bước đi, không phải lời giải cho đề tài của bạn. Ở đây ta chạy máy chấm ở chế độ <code>--chung</code> trên site giải của lab như một "dự án" mẫu; output thật, dán nguyên văn (tổng 8,7 vì chế độ này bỏ 1,3 điểm của hai hàm riêng):</p>
<pre><code class="language-bash">node 01-cham.mjs loi-giai --chung</code></pre>
<div class="out">Chấm thư mục: loi-giai  (chế độ --chung: bỏ hàm JS riêng của đề)
✓ [A] có index.html (đúng chữ thường)  (0.30/0.30)
✓ [A] mọi href/src nội bộ trỏ tới tệp có thật  (0.50/0.50)
✓ [A] tên tệp/thư mục: chữ thường, không dấu cách, không dấu tiếng Việt  (0.20/0.20)
✓ [B] doctype + lang + charset + title  (0.50/0.50)
✓ [B] có header, nav, main, footer  (0.50/0.50)
…</div>
<p>Phần bị cắt (…) cùng dạng. Dòng cuối là điều bạn dán vào <code>docs/pe-checklist.md</code>.</p>
<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul>
<li><code>docs/pe-checklist.md</code> có kết quả "trước" và "sau" của máy chấm cho dự án thật của bạn; mọi dòng còn ✗ có lý do ghi rõ</li>
<li>Có nhật ký giờ của một lần dựng lại có giờ, kèm một câu "lần sau mình cắt …"</li>
<li>README có 3 lỗi tự gặp; kho mã có tag <code>moc-6</code></li>
</ul></div>
<h3>📤 Nộp</h3>
<ul><li>liên kết kho mã + commit/tag của mốc này</li><li>ảnh chụp kết quả máy chấm (phần "sau")</li></ul>
<p>Dán liên kết kho mã (và commit/tag hoàn thành mốc) vào ô nộp bài bên dưới bài này, tick các mục "Đạt khi" rồi đánh dấu mốc đã xong.</p>

<h3>🎯 Lab này luyện gì cho TE và PE</h3>
<p>Mỗi nhóm điểm của lab là một dạng câu TE. Dưới đây là câu <strong>mình tự viết</strong> (không phải câu đề thật):</p>
<ol>
<li><strong><code>&lt;td colspan="3"&gt;Nghỉ trưa&lt;/td&gt;</code> trong bảng 3 cột nghĩa là gì?</strong> (A) ô rộng bằng ba cột (B) ô cao bằng ba dòng (C) tạo ba ô (D) lặp ô ba lần. — <strong>A.</strong> <code>colspan</code> gộp theo chiều ngang (số cột), <code>rowspan</code> gộp theo chiều dọc (số dòng). B là nhầm hai thuộc tính với nhau.</li>
<li><strong>Thẻ <code>&lt;script src="js/main.js"&gt;</code> nằm trong <code>head</code> không có <code>defer</code>, và mã trong đó gọi <code>document.getElementById('dang-ky-form').addEventListener(…)</code>. Điều gì xảy ra?</strong> (A) chạy bình thường (B) lỗi <code>TypeError</code> vì lúc đó phần tử form chưa được dựng nên <code>getElementById</code> trả <code>null</code> (C) trình duyệt tự đợi (D) form bị xoá. — <strong>B.</strong> Script không <code>defer</code> chạy ngay khi gặp, trước khi trình duyệt đọc tới thẻ form. <code>defer</code> hoặc đặt script cuối <code>body</code> sửa lỗi này.</li>
<li><strong>Thẻ sách có <code>hidden</code> nhưng vẫn hiện. CSS có <code>.the-sach figure { display: flex; }</code>. Vì sao?</strong> (A) <code>hidden</code> chỉ dùng cho form (B) CSS tác giả đặt <code>display</code> đè lên kiểu <code>display: none</code> mặc định của trình duyệt cho <code>hidden</code> (C) lỗi cú pháp (D) cần <code>visibility</code>. — <strong>B.</strong> <code>hidden</code> chỉ nhờ vào kiểu mặc định của trình duyệt; CSS của bạn thắng. Sửa: <code>[hidden] { display: none !important; }</code>.</li>
<li><strong><code>&lt;label for="mssv"&gt;Mã số&lt;/label&gt;</code> mà ô nhập là <code>&lt;input id="ma-so"&gt;</code>. Hậu quả?</strong> (A) không có hậu quả (B) bấm vào nhãn không chuyển con trỏ vào ô, và trình đọc màn hình không biết nhãn của ô (C) trình duyệt báo lỗi đỏ (D) ô bị ẩn. — <strong>B.</strong> Nhãn liên kết với ô nhờ <code>for</code> = <code>id</code>. Lệch tên thì liên kết không có; thường không có thông báo lỗi nào, nên phải tự soát.</li>
<li><strong>Vì sao validate bằng JavaScript ở trình duyệt vẫn không đủ cho hệ thống thật?</strong> (A) JS luôn chạy chậm (B) người dùng có thể bỏ qua trình duyệt và gửi thẳng yêu cầu lên máy chủ, nên máy chủ phải kiểm lại (C) JS không biết regex (D) trình duyệt cấm. — <strong>B.</strong> Kiểm ở trình duyệt là để <em>thân thiện</em>; kiểm ở máy chủ là để <em>an toàn</em> (bài 3.9).</li>
</ol>
<p><strong>Dạng PE:</strong> chính bài lab này là một đề PE thu nhỏ. Điểm cần nhớ khi thi: làm theo thứ tự R1 → R10, luôn có bản chạy được, kiểm tên tệp và đường dẫn trước khi nộp, và đừng phụ thuộc vào "máy mình chạy được". Ôn tổng thể ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d6-2-on-pe">bài T.2</a>, thông tin thi ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-final-exam-pe">bài PE — Thi thực hành</a>; luyện TE ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d6-4-quiz">bài T.4</a> và <a href="/exam?course=WED201c">Phòng thi WED201c</a>. <strong>Bẫy hay sai:</strong> quên <code>defer</code>; <code>label for</code> lệch <code>id</code>; ô gộp làm dòng dưới thừa/thiếu ô; viết <code>Img/</code> hay <code>img/</code> không đồng nhất; dùng <code>innerHTML</code> với chữ người dùng nhập.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>"Đề PE" ở công ty chính là <strong>ticket + bản thiết kế</strong>: bạn đọc yêu cầu thành checklist, dựng bản chạy được sớm, rồi gửi <strong>pull request</strong> (đề nghị gộp mã) cho người khác review (xem mã). Các điều máy chấm của lab kiểm — alt, label, viewport, đường dẫn — chính là thứ <strong>linter</strong> (công cụ soi mã tự động) và <strong>CI</strong> (hệ thống tự kiểm khi đẩy mã) kiểm hộ để người review đỡ phải soi.</li>
<li>Logic kiểm form được tách thành hàm thuần và có test (Jest, Vitest, hoặc <code>node:test</code> của Node) — đúng kiểu <code>validateRegistration</code>. Ở đồ án SWP391 nhóm bạn có thể làm y hệt: một tệp hàm kiểm dữ liệu dùng chung cho cả trình duyệt và máy chủ Node.</li>
<li>Máy chủ thật thường là Linux nên phân biệt chữ hoa/thường: lỗi <code>Img/</code> trong lab xảy ra thật khi triển khai (web cuongthai.com chạy trên Docker/Linux).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Làm sao bạn đảm bảo trang của mình đúng yêu cầu trước khi nộp?"</strong> Trả lời: lập checklist từ đề; dựng bản chạy được trước; chạy kiểm tự động (validator, linter, test hàm thuần); kiểm tay ở nhiều bề rộng và Console không lỗi; kiểm tên tệp/đường dẫn.</li>
<li><strong>"Vì sao tách hàm kiểm dữ liệu khỏi code chạm DOM?"</strong> Trả lời: hàm thuần nhận vào/trả ra giá trị nên test được không cần trình duyệt, dùng lại được ở máy chủ, và dễ đọc.</li>
<li><strong>"<code>textContent</code> khác <code>innerHTML</code> thế nào về an toàn?"</strong> Trả lời: <code>textContent</code> luôn coi chuỗi là chữ; <code>innerHTML</code> phân tích chuỗi thành HTML nên chữ người dùng nhập có thể thành thẻ chạy mã (XSS) — chỉ dùng khi chuỗi do bạn kiểm soát.</li>
</ul>

<h3>Liên kết với các khoá khác</h3>
<p>Phần nền bạn đã học: web-foundations <a href="/courses/web-foundations/learn?lessonSlug=wf-2-4-forms">bài 2.4 Biểu mẫu</a> và <a href="/courses/web-foundations/learn?lessonSlug=wf-3-4-css-grid">bài 3.4 CSS Grid</a>. Muốn học sâu cách tìm lỗi có phương pháp (rất hợp khi máy chấm báo ✗ mà bạn chưa biết vì sao): khoá <a href="/courses/debug-co-phuong-phap">Debugging Methodically</a>. Môn kế tiếp là <a href="/academy/courses/front-end-web-development-with-react">FER202</a>, nơi cùng kỹ năng dựng giao diện từ bản thiết kế được làm bằng component.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tự dựng <code>loi-giai/</code> trong <code>lab6/</code>: tạo <code>index.html</code>, <code>css/style.css</code>, <code>js/main.js</code> từ ba đoạn mã trong mục "Lời giải tham khảo", rồi chạy <code>node 00-tao-anh.mjs loi-giai</code> để có <code>img/</code>. Chép <code>loi-giai/</code> thành một thư mục mới, rồi chạy <code>node 01-cham.mjs &lt;thư-mục-mới&gt;</code>: phải ra 10,0/10,0.</li>
<li>Phá ba chỗ tuỳ bạn (ví dụ xoá một <code>alt</code>, đổi <code>for</code>, đổi tên <code>js/main.js</code> thành <code>Main.js</code>) và đoán trước máy chấm sẽ báo dòng nào, rồi chạy kiểm chứng.</li>
<li>Sửa lại cho đủ 10 điểm; mở bằng trình duyệt ở 360px và 1000px, ghi lại số cột của lưới sách.</li>
<li>Mở Node (gõ <code>node</code>), nạp hàm bằng <code>const { validateRegistration } = require('./&lt;thư-mục-mới&gt;/js/main.js')</code> rồi tự thử một ca của bạn: MSSV <code>SE1234567</code> (7 số) có bị báo lỗi <code>studentId</code> không?</li>
</ol><p><strong>Đạt khi:</strong> bản chép của bạn chạy ra đúng dòng "TỔNG: 10.0/10.0", và ở bước 2 bạn đoán đúng ít nhất 2 trong 3 dòng bị báo.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">PE — Practical Exam (thi thực hành)</span><span class="v">01 bài thực hành, 120 phút, 50% điểm thi cuối kỳ.</span></div>
<div class="kv"><span class="k">wireframe (bản phác giao diện)</span><span class="v">hình vẽ các khối của trang, chưa có màu, dùng làm đề dựng.</span></div>
<div class="kv"><span class="k">rubric (bảng tiêu chí chấm)</span><span class="v">danh sách tiêu chí và điểm của từng tiêu chí.</span></div>
<div class="kv"><span class="k">pure function (hàm thuần)</span><span class="v">hàm chỉ dùng đầu vào để cho ra đầu ra, không chạm DOM — như máy tính bỏ túi, dễ thử bằng Node.</span></div>
<div class="kv"><span class="k">defer (hoãn chạy script)</span><span class="v">script tải song song nhưng chỉ chạy sau khi trang đã được đọc xong — như thợ điện chờ thợ xây xong tường.</span></div>
<div class="kv"><span class="k">case-sensitive (phân biệt hoa/thường)</span><span class="v">Img và img là hai tên khác nhau trên máy chủ Linux — như hai ngăn kéo khác nhau.</span></div>
<div class="kv"><span class="k">mobile-first (viết cho điện thoại trước)</span><span class="v">CSS nền cho màn nhỏ, mở rộng dần bằng min-width.</span></div>
<div class="kv"><span class="k">XSS — Cross-Site Scripting (chèn mã vào trang)</span><span class="v">kẻ xấu đưa chuỗi khiến trang chạy mã của họ, thường qua innerHTML.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>PE là 01 bài thực hành 120 phút, 50% điểm; đề trong bài này, luật 10 điểm và tên hàm là do mình đặt để luyện, không phải đề thật.</li>
<li>Làm theo thứ tự HTML → CSS → JS → responsive → kiểm, luôn giữ một bản chạy được, và ghi giờ để biết mình trễ ở đâu.</li>
<li>Máy chấm bắt được lỗi tên tệp, đường dẫn, label, viewport, alt; mắt bạn bắt được lỗi giao diện — cần cả hai.</li>
<li>Tách hàm kiểm dữ liệu khỏi DOM để thử bằng Node; dùng <code>textContent</code>, không <code>innerHTML</code>, với chữ người dùng nhập.</li>
<li>Một lỗi tên tệp có thể làm mất cả một nhóm điểm; chỉ dùng tên chữ thường và chạy kiểm trước khi nộp.</li>
<li>Mốc dự án 6: chấm dự án của bạn bằng cờ <code>--chung</code>, sửa đến sạch, và thi thử dựng lại một mục trong 60 phút.</li>
</ul>

<p>📌 Đọc thêm (đều là trang chính thức):</p>
<a class="link-card" href="https://www.coursera.org/learn/web-design-project" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera — Web Design for Everybody Capstone</span><span class="lc-sub">MOOC 5 của môn: dự án cuối, quy trình thiết kế → code → kiểm → nộp.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTML/Element/table" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — phần tử table</span><span class="lc-sub">Tra rowspan, colspan, caption, scope khi dựng bảng.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — Element.innerHTML</span><span class="lc-sub">Phần cảnh báo bảo mật: vì sao nên dùng textContent với chữ người dùng nhập.</span></span>
</a>
<a class="link-card" href="https://web.dev/learn/forms/validation" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">web.dev — Kiểm tra dữ liệu form</span><span class="lc-sub">Cách trình duyệt kiểm form và khi nào nên tự kiểm bằng JS.</span></span>
</a>
</div>
`,
    },
    {
      title: "T.4 — Mock TE exam (8 questions)|||T.4 — Đề TE mô phỏng (8 câu)",
      slug: "wed201c-d6-4-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Đề TE mô phỏng tám câu tình huống gom HTML, CSS, JavaScript và responsive của cả khoá, có trang thử Chrome và mã Node để tự kiểm từng đáp án.",
      content: `
<div class="ml-en">
<span class="eyebrow">WED201c · Chapter 6 · Lesson T.4 · Quiz</span>
<h2>Mock TE exam: eight scenario questions across the whole course to test yourself before exam day</h2>
<p class="lead">Eight scenario questions taken from all four areas of the course (HTML, CSS, JavaScript, responsive), in learning order. Do them in one go in 15 minutes, with no notes open. Then you have two ways to check yourself: run a Node file that computes the answers, and open a sample page in Chrome so the browser itself answers you.</p>
<p>The questions themselves live in the quiz part of the system; this page is the "preparation room" and the "answer-checking room". It reviews MOOC 1 to MOOC 4 (HTML, CSS3, JavaScript, responsive) and is the last step of the exam-prep chapter (T.1 TE exam map, T.2 PE exam, T.3 mock PE lab). Note: the real TE has 60 questions in 60 minutes, so about one minute per question on average; this mock has only 8 questions, but each one asks you to read code more carefully, so it gets 15 minutes. These eight questions are new, not repeats of the 35 sample questions in lesson T.1, and they only use what earlier lessons taught; where a question needs one small extra idea (such as setTimeout in question 6), it is explained inside the question.</p>
<h3>Self-check before you start</h3>
<p>If you can nod to all six lines below, go ahead; for any line you are unsure about, reopen the matching lesson (in brackets) for about ten minutes.</p>
<ul>
<li>I know a <code>&lt;button&gt;</code> inside a <code>&lt;form&gt;</code> is a <strong>submit</strong> button by default (it sends the form), and I know <code>type="button"</code> is for running only my own function (lesson 3.8).</li>
<li>I know a relative address is worked out from the <strong>file that contains it</strong>: inside a CSS file it counts from the folder of that CSS file (lesson 5.3, lesson T.2).</li>
<li>I can tell <strong>inheritance</strong> (a child receives the parent's value) from a rule aimed straight at the element, and I know the browser has its own style sheet for links (lesson 2.6).</li>
<li>I can work out the real size of a box under <code>content-box</code> and <code>border-box</code>, and I know that with <code>flex-direction: column</code> the main axis is vertical (lessons 2.7, 2.10).</li>
<li>I know <code>var</code> has only one variable shared by the whole loop while <code>let</code> has its own per round; and I know a "live" list (updates itself as the page changes) differs from a "static" list (a snapshot) (lessons 3.5, 3.7).</li>
<li>I know that when two rules have the same specificity the <strong>later</strong> one wins, even if one of them is inside a media query (lesson 4.2).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — an easy one to miss: question 2 (the background picture vanishes because of a wrong path in the CSS file).</strong> The <code>&lt;img src="images/bg.png"&gt;</code> tag in index.html shows the picture, so you write the same thing in the CSS and the picture is gone. Reason: a path in CSS counts from the <code>css/</code> folder, so the browser looks for <code>css/images/bg.png</code>. Measured: one picture loads, one reports "NOT FOUND". How to avoid it: in <code>css/style.css</code> write <code>url(../images/bg.png)</code>, then open DevTools, Network tab, and check whether the picture row is red.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — the question that surprises people: question 6 (three times the same number).</strong> Many people guess 0 1 2 because <code>i</code> runs from 0 to 2. But <code>var</code> has only one <code>i</code> for the whole loop, and the delayed function reads it after the loop has finished, when <code>i</code> is 3. How to avoid it: in a loop that creates delayed functions or event handlers, always use <code>let</code>.</p></div>
<h3>The exam's review path in one picture</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">HTML and forms</span><span class="lz-d">A button inside a form submits by default → question 1</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Paths in the PE</span><span class="lz-d">url() in CSS counts from the CSS file → question 2</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">CSS cascade and boxes</span><span class="lz-d">Inheritance, box-sizing, flex axes → questions 3, 4, 5</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">JavaScript</span><span class="lz-d">var in a loop, live and static lists → questions 6, 7</span></div><div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Responsive</span><span class="lz-d">Order of rules around a media query → question 8</span></div></div>
<h3>How to sit the 15-minute mock</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 — Start the clock</span><span class="lz-v">Set a 15-minute timer, close the notes, keep only scratch paper. About two minutes per question; if a question passes three minutes, flag it and move on.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 — Read code like a machine</span><span class="lz-v">Cover the options, read the code and write the result on scratch paper first. Only then look at the four options and pick the one that matches your result.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 — Eliminate</span><span class="lz-v">If unsure, cross out options that use "always" or "never" about CSS/JS; those are often attractive but wrong.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 — Check</span><span class="lz-v">Only after you finish, run Node and Chrome below. For each wrong question, note it in the table "When a question is wrong, where to go back", open that lesson, and retype its sample page.</span></div>
</div>
<h3>When a question is wrong, where to go back</h3>
<table><thead><tr><th>Question</th><th>Topic</th><th>Reopen</th><th>Sign that you remember it wrongly</th></tr></thead><tbody>
<tr><td>1</td><td>Button type in a form</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-8-su-kien">Lesson 3.8</a></td><td>You think a button inside a form only submits when it says submit</td></tr>
<tr><td>2</td><td>Relative paths in CSS</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-3-pha-code">Lesson 5.3</a></td><td>You count the path from index.html instead of from the CSS file</td></tr>
<tr><td>3</td><td>Inheritance and the browser style sheet</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-6-selector-specificity">Lesson 2.6</a></td><td>You forget that a rule aimed straight at the element beats inheritance</td></tr>
<tr><td>4</td><td>box-sizing</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-7-box-model">Lesson 2.7</a></td><td>You forget that padding and border are added on top of width</td></tr>
<tr><td>5</td><td>Flex axes in a column</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-10-flexbox">Lesson 2.10</a></td><td>You keep the horizontal axis as the main axis</td></tr>
<tr><td>6</td><td>var and let in a loop</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-5-js-nen-tang">Lesson 3.5</a></td><td>You think every round has its own i</td></tr>
<tr><td>7</td><td>Live and static lists</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-7-dom-api">Lesson 3.7</a></td><td>You think every list follows the page</td></tr>
<tr><td>8</td><td>Media query order</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">Lesson 4.2</a></td><td>You think the media query carries extra priority</td></tr>
</tbody></table>
<h3>Check the answers yourself with Node</h3>
<p>Questions 2 and 6 can be computed straight away with Node, no browser needed. Save it as <code>01-kiem-dap-an.mjs</code> and run <code>node 01-kiem-dap-an.mjs</code>. In question 2, <code>new URL(address, base)</code> does exactly what the browser does: it joins a relative address onto the address of the file that contains it. In question 6, <code>setTimeout</code> puts the function in a queue to run after the loop has finished, just like the question.</p>
<pre><code class="language-javascript">// Self-check 2 questions of the T.4 mock exam with Node (no browser needed): question 2 (paths) and question 6 (var and let in a loop).

// Question 2: the browser works out the address of url(...) relative to the file that CONTAINS it
const trang = 'file:///C:/PE/SE12345/index.html';
const css = 'file:///C:/PE/SE12345/css/style.css';
const dich = (src, goc) =&gt; new URL(src, goc).href;
console.log('Q2 img in index.html   src="images/bg.png"       -&gt;', dich('images/bg.png', trang));
console.log('Q2 url in style.css    url(images/bg.png)        -&gt;', dich('images/bg.png', css));
console.log('Q2 url in style.css    url(../images/bg.png)     -&gt;', dich('../images/bg.png', css));
console.log('Q2 url in style.css    url(/images/bg.png)       -&gt;', dich('/images/bg.png', css));

// Question 6: var has ONE shared variable i; let creates a new i for every round
const doi = () =&gt; new Promise((xong) =&gt; setTimeout(xong, 20));
const kqVar = [];
for (var i = 0; i &lt; 3; i++) {
  setTimeout(() =&gt; kqVar.push(i), 0);
}
await doi();
const kqLet = [];
for (let j = 0; j &lt; 3; j++) {
  setTimeout(() =&gt; kqLet.push(j), 0);
}
await doi();
console.log('Q6 with var:', kqVar.join(' '));
console.log('Q6 with let:', kqLet.join(' '));
console.log('Q6 typeof i after the loop (var):', typeof i, '| typeof j (let):', typeof j);</code></pre>
<div class="out">Q2 img in index.html   src="images/bg.png"       -&gt; file:///C:/PE/SE12345/images/bg.png
Q2 url in style.css    url(images/bg.png)        -&gt; file:///C:/PE/SE12345/css/images/bg.png
Q2 url in style.css    url(../images/bg.png)     -&gt; file:///C:/PE/SE12345/images/bg.png
Q2 url in style.css    url(/images/bg.png)       -&gt; file:///C:/images/bg.png
Q6 with var: 3 3 3
Q6 with let: 0 1 2
Q6 typeof i after the loop (var): number | typeof j (let): undefined</div>
<p>Reading the output: lines 1 and 3 give the place where the picture exists (<code>…/SE12345/images/bg.png</code>); line 2 gives <code>…/css/images/bg.png</code>, where there is no picture, matching option A of question 2; line 4 shows that a leading <code>/</code> on file:// jumps to the drive root <code>C:/images/bg.png</code>, which rules out option C. For question 6, <code>var</code> prints <code>3 3 3</code>, <code>let</code> prints <code>0 1 2</code>, and after the loop <code>typeof i</code> is <code>number</code> (the <code>var</code> variable is still alive) while <code>typeof j</code> is <code>undefined</code>. The labels "Q2" and "Q6" mean question 2 and question 6.</p>
<h3>See it in Chrome: one page for six questions</h3>
<p>Questions 1, 3, 4, 5, 7 and 8 need a browser. Save the page below as <code>02-trang-thu.html</code>, open it in Chrome (drag the file into a window), then go step by step:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Question 1 — click the five Cancel buttons one by one</div><div class="lz-nsub">The line under the buttons counts "handler" (your function ran) and "submit" (the form was sent). Only the <code>type="button"</code> one gives "handler 1, submit 0"; the <code>disabled</code> one gives "0, 0".</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Question 3 — F12, Elements tab, select the a tag inside the frame</div><div class="lz-nsub">In the Styles pane look for the rule marked "user agent stylesheet" on the right: that is the browser's own style sheet, and it sets the link colour. The second frame has <code>a { color: inherit }</code>, so its link is green.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Question 4 — F12, select the blue block, Computed tab</div><div class="lz-nsub">The box-model diagram shows content 300 × (…), padding 20, border 5; the blue block sticks out 50px on the right; the green block (border-box) fits exactly.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Question 5 — F12, select <code>#col</code></div><div class="lz-nsub">Next to <code>display: flex</code> click the flex badge so Chrome draws the axis overlay; you will see three blocks against the left edge, starting 90px from the top.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Questions 7 and 8 — Console tab</div><div class="lz-nsub">Question 7: type <code>const a = document.getElementsByClassName("item"); const b = document.querySelectorAll(".item"); ds.append(Object.assign(document.createElement("li"), {className: "item"})); [a.length, b.length]</code> and you get <code>[3, 2]</code>. Question 8: frame A (media query first) shows the word Menu, frame B (media query last) does not.</div></div></div>
</div>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
&lt;meta charset="utf-8"&gt;
&lt;title&gt;Đề mô phỏng T.4 — trang thử&lt;/title&gt;
&lt;style&gt;
body{font-family:system-ui,sans-serif;max-width:640px;margin:2rem auto;padding:0 1rem}
section{border:1px solid #ccc;border-radius:8px;padding:.75rem 1rem;margin:1rem 0}
iframe{border:1px dashed #999}
#cha4,#cha4b{width:300px;background:#eee}
#con4{width:100%;padding:20px;border:5px solid #333;background:#cde}
#con4b{box-sizing:border-box;width:100%;padding:20px;border:5px solid #333;background:#cfc}
#col{display:flex;flex-direction:column;height:300px;width:300px;justify-content:center;align-items:flex-start;background:#eee}
#col .it{width:100px;height:40px;background:#8ac}
&lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;h1&gt;Đề mô phỏng T.4 — trang thử&lt;/h1&gt;

&lt;section id="c1"&gt;
  &lt;h2&gt;Câu 1 — nút Huỷ trong form&lt;/h2&gt;
  &lt;p&gt;Bấm từng nút. Số trên màn hình: "handler" = hàm huy() chạy; "submit" = form bị gửi.&lt;/p&gt;
  &lt;form id="f-goc"&gt;&lt;input name="q" value="abc"&gt;&lt;button id="b-goc"&gt;Huỷ (không type)&lt;/button&gt;&lt;/form&gt;
  &lt;form id="f-cancel"&gt;&lt;input name="q" value="abc"&gt;&lt;button id="b-cancel" type="cancel"&gt;Huỷ (type="cancel")&lt;/button&gt;&lt;/form&gt;
  &lt;form id="f-disabled"&gt;&lt;input name="q" value="abc"&gt;&lt;button id="b-disabled" disabled&gt;Huỷ (disabled)&lt;/button&gt;&lt;/form&gt;
  &lt;form id="f-button"&gt;&lt;input name="q" value="abc"&gt;&lt;button id="b-button" type="button"&gt;Huỷ (type="button")&lt;/button&gt;&lt;/form&gt;
  &lt;form id="f-div"&gt;&lt;input name="q" value="abc"&gt;&lt;div&gt;&lt;button id="b-div"&gt;Huỷ (bọc trong div)&lt;/button&gt;&lt;/div&gt;&lt;/form&gt;
  &lt;p id="dem1"&gt;&lt;/p&gt;
&lt;/section&gt;

&lt;section id="c4"&gt;
  &lt;h2&gt;Câu 4 — width: 100% cộng padding và border&lt;/h2&gt;
  &lt;div id="cha4"&gt;&lt;div id="con4"&gt;content-box (mặc định)&lt;/div&gt;&lt;/div&gt;
  &lt;div id="cha4b"&gt;&lt;div id="con4b"&gt;border-box&lt;/div&gt;&lt;/div&gt;
&lt;/section&gt;

&lt;section id="c5"&gt;
  &lt;h2&gt;Câu 5 — flex theo cột&lt;/h2&gt;
  &lt;div id="col"&gt;&lt;div class="it"&gt;1&lt;/div&gt;&lt;div class="it"&gt;2&lt;/div&gt;&lt;div class="it"&gt;3&lt;/div&gt;&lt;/div&gt;
&lt;/section&gt;

&lt;section id="c7"&gt;
  &lt;h2&gt;Câu 7 — danh sách "sống" và danh sách "ảnh chụp"&lt;/h2&gt;
  &lt;ul id="ds"&gt;&lt;li class="item"&gt;A&lt;/li&gt;&lt;li class="item"&gt;B&lt;/li&gt;&lt;/ul&gt;
&lt;/section&gt;

&lt;section id="c3"&gt;
  &lt;h2&gt;Câu 3 — màu kế thừa (khung bên dưới là một trang riêng)&lt;/h2&gt;
  &lt;iframe id="fr3" width="300" height="90" srcdoc='&lt;style&gt;body{color:green}&lt;/style&gt;&lt;p id="p"&gt;Đoạn văn&lt;/p&gt;&lt;a id="a" href="#"&gt;Liên kết&lt;/a&gt;'&gt;&lt;/iframe&gt;
  &lt;iframe id="fr3b" width="300" height="90" srcdoc='&lt;style&gt;body{color:green} a{color:inherit}&lt;/style&gt;&lt;p id="p"&gt;Đoạn văn&lt;/p&gt;&lt;a id="a" href="#"&gt;Liên kết&lt;/a&gt;'&gt;&lt;/iframe&gt;
&lt;/section&gt;

&lt;section id="c8"&gt;
  &lt;h2&gt;Câu 8 — media query đặt trước hay sau&lt;/h2&gt;
  &lt;p&gt;Hai khung rộng 400px (như điện thoại).&lt;/p&gt;
  &lt;iframe id="fr8a" width="400" height="60" srcdoc='&lt;style&gt;@media (max-width: 600px) { .menu { display: none; } } .menu { display: block; }&lt;/style&gt;&lt;nav class="menu"&gt;Menu&lt;/nav&gt;&lt;p&gt;Trang A&lt;/p&gt;'&gt;&lt;/iframe&gt;
  &lt;iframe id="fr8b" width="400" height="60" srcdoc='&lt;style&gt;.menu { display: block; } @media (max-width: 600px) { .menu { display: none; } }&lt;/style&gt;&lt;nav class="menu"&gt;Menu&lt;/nav&gt;&lt;p&gt;Trang B&lt;/p&gt;'&gt;&lt;/iframe&gt;
&lt;/section&gt;

&lt;script&gt;
// The "by hand" part: counters so you can click on screen yourself (question 1)
const dem = { handler: {}, submit: {} };
for (const f of document.querySelectorAll('#c1 form')) {
  const id = f.id; dem.handler[id] = 0; dem.submit[id] = 0;
  f.addEventListener('submit', (e) =&gt; { e.preventDefault(); dem.submit[id]++; ve(); });
  const b = f.querySelector('button');
  b.addEventListener('click', () =&gt; { dem.handler[id]++; ve(); });
}
function ve() {
  document.querySelector('#dem1').textContent = Object.keys(dem.handler).map((k) =&gt; k.replace('f-', '') + ': handler ' + dem.handler[k] + ', submit ' + dem.submit[k]).join(' | ');
}
ve();
&lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p>For automatic measuring, the file <code>03-do-bang-chrome.mjs</code> opens this page in headless Chrome (running without a window), clicks and measures by code, and prints the result. Real output for questions 1, 3, 4, 5, 7, 8:</p>
<div class="out">Q1 goc       handler=1 submit=1
Q1 cancel    handler=1 submit=1
Q1 disabled  handler=0 submit=0
Q1 button    handler=1 submit=0
Q1 div       handler=1 submit=1
Q3 body green        : p=rgb(0, 128, 0) a=rgb(0, 0, 238)
Q3 plus a{inherit}   : p=rgb(0, 128, 0) a=rgb(0, 128, 0)
Q4 parent clientWidth=300 | content-box offsetWidth=350 (sticks out 50px) | border-box offsetWidth=300
Q5 item 1: left=0 top=90
Q5 item 2: left=0 top=130
Q5 item 3: left=0 top=170
Q7 live HTMLCollection=3 static NodeList=2
Q8 fr8a: innerWidth=400 menu display=block
Q8 fr8b: innerWidth=400 menu display=none
Q2 &lt;img src="images/bg.png"&gt; naturalWidth=1 (1 = loaded)</div>
<p>Reading the output: question 1, five buttons give five lines and only the <code>button</code> line has <code>submit=0</code> while still having <code>handler=1</code>; question 3, the link is <code>rgb(0, 0, 238)</code> while the paragraph is <code>rgb(0, 128, 0)</code>; question 4, it sticks out 50px; question 5, the three items start 90, 130, 170 from the top; question 7, the two numbers 3 and 2; question 8, in the same 400px-wide frame the menu is <code>block</code> when the media query comes first and <code>none</code> when it comes last.</p>
<h3>Question 2 in the browser: a miniature PE folder</h3>
<p>To see the path error with your own eyes, create a folder <code>pe-mau/</code> with <code>index.html</code>, <code>css/style.css</code> and <code>images/bg.png</code> (copy any small PNG picture in and rename it <code>bg.png</code>). Open <code>index.html</code> in Chrome, press F12 → Network tab, and reload (Ctrl+R): one <code>bg.png</code> row is red at the path <code>css/images/bg.png</code>, while the row with the right path is not red.</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
&lt;meta charset="utf-8"&gt;
&lt;title&gt;PE mẫu — đường dẫn ảnh&lt;/title&gt;
&lt;link rel="stylesheet" href="css/style.css"&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;h1&gt;Bài PE mẫu&lt;/h1&gt;
&lt;img id="anh" src="images/bg.png" alt="ảnh thử"&gt;
&lt;div id="hero-sai" class="hero-sai"&gt;Nền viết url(images/bg.png)&lt;/div&gt;
&lt;div id="hero-dung" class="hero-dung"&gt;Nền viết url(../images/bg.png)&lt;/div&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<pre><code class="language-css">/* url(...) inside a CSS file is worked out relative to THIS CSS file (the css/ folder), not relative to index.html */
.hero-sai  { background: url(images/bg.png);    height: 40px; border: 1px solid #999; }
.hero-dung { background: url(../images/bg.png); height: 40px; border: 1px solid #999; }</code></pre>
<p>Automatic measurement result from the same <code>03-do-bang-chrome.mjs</code> file ("loaded" means it loaded, "NOT FOUND" means it was not found):</p>
<div class="out">Q2 hero-sai  -&gt; pe-mau/css/images/bg.png : NOT FOUND
Q2 hero-dung -&gt; pe-mau/images/bg.png : loaded</div>
<div class="callout warn"><p>Measured on your own test page; nothing is sent out. The convention <code>../</code> means "up one folder". When you hand in a PE, always test by double-clicking <code>index.html</code> from the exact folder you submit, not only inside VS Code.</p></div>
<h3>How to read your score</h3>
<ul>
<li><strong>8/8:</strong> you know the core well. Next, redo the mock PE lab (lesson T.3) against the clock.</li>
<li><strong>6–7:</strong> reopen exactly the lesson in the table "When a question is wrong, where to go back", and redo that lesson's run-it-yourself part.</li>
<li><strong>Below 6:</strong> do not learn anything new. Reread the exam map in lesson T.1, follow the 7-day plan, then retake this quiz (the questions stay the same, so remembering the answers does not prove understanding: the second time, explain to yourself why each wrong option is wrong).</li>
</ul>
<p>A note for the real exam: the TE often mixes two kinds of question, short recall (units, properties, tags) and situation-reading like the eight here. Do the short recall questions first for quick marks and keep spare time for code-reading. When you are ready, go to the exam room for the real practice exam: <a href="/exam?course=WED201c">WED201c exam room</a>.</p>
<h3>📌 Further reading</h3>
<a class="link-card" href="/academy/courses/web-design/learn?lessonSlug=wed201c-d6-1-on-te">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Lesson T.1 — TE exam map</span><span class="lc-sub">Topic table, six elimination techniques and 35 sample questions to practise after this quiz.</span></span>
</a>
<a class="link-card" href="/academy/courses/web-design/learn?lessonSlug=wed201c-d6-3-lab">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Lesson T.3 — Mock PE exam</span><span class="lc-sub">Do the practical exam against the clock with the 10-mark checker, to also review the path error of question 2.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTML/Element/button" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — the button element</span><span class="lc-sub">Read the type attribute and its default when the button sits inside a form (question 1).</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_media_queries/Using_media_queries" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — Using media queries</span><span class="lc-sub">How to write the condition and why rule order still decides (question 8).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">WED201c · Chương 6 · Bài T.4 · Quiz</span>
<h2>Đề TE mô phỏng: tám câu tình huống gom cả khoá để thử sức trước ngày thi</h2>
<p class="lead">Tám câu tình huống lấy từ cả bốn mảng của khoá (HTML, CSS, JavaScript, responsive), xếp theo thứ tự học. Làm một mạch trong 15 phút, không mở tài liệu. Sau đó có hai cách tự kiểm: chạy một tệp Node tính ra đáp án, và mở một trang mẫu trong Chrome để chính trình duyệt trả lời bạn.</p>
<p>Các câu hỏi nằm ở phần quiz của hệ thống; trang này là "phòng chuẩn bị" và "phòng đối chiếu đáp án". Phần này ôn lại MOOC 1 đến MOOC 4 (HTML, CSS3, JavaScript, responsive) và là bước cuối của chương ôn thi (T.1 bản đồ đề TE, T.2 thi PE, T.3 lab PE mô phỏng). Lưu ý: đề TE thật có 60 câu trong 60 phút, tức trung bình khoảng một phút một câu; bản mô phỏng này chỉ có 8 câu nhưng mỗi câu bắt đọc mã kỹ hơn, nên cho 15 phút. Tám câu đây là câu mới, không trùng 35 câu mẫu ở bài T.1, và chỉ dùng điều các bài trước đã dạy; câu nào cần thêm một khái niệm nhỏ (như setTimeout ở câu 6) thì đã giải nghĩa ngay trong đề.</p>
<h3>Tự kiểm trước khi làm</h3>
<p>Nếu gật đầu được cả sáu dòng dưới đây thì cứ vào làm; dòng nào còn lưỡng lự thì mở lại bài tương ứng (trong ngoặc) khoảng mười phút.</p>
<ul>
<li>Tôi biết <code>&lt;button&gt;</code> nằm trong <code>&lt;form&gt;</code> mặc định là nút <strong>gửi</strong> (submit — gửi form đi), và biết <code>type="button"</code> để chỉ chạy hàm của mình (bài 3.8).</li>
<li>Tôi biết địa chỉ tương đối được tính từ <strong>tệp chứa nó</strong>: trong tệp CSS thì tính từ thư mục của tệp CSS (bài 5.3, bài T.2).</li>
<li>Tôi phân biệt <strong>kế thừa</strong> (inheritance — con nhận giá trị của cha) với quy tắc nhắm thẳng vào phần tử, và biết trình duyệt có bảng style riêng cho liên kết (bài 2.6).</li>
<li>Tôi tính được kích thước thật của hộp với <code>content-box</code> và <code>border-box</code>, và biết khi <code>flex-direction: column</code> thì trục chính là trục dọc (bài 2.7, 2.10).</li>
<li>Tôi biết <code>var</code> chỉ có một biến dùng chung cho cả vòng lặp, <code>let</code> có biến riêng mỗi vòng; và biết danh sách "sống" (live — tự cập nhật theo trang) khác danh sách "tĩnh" (static — bản chụp) (bài 3.5, 3.7).</li>
<li>Tôi biết khi hai quy tắc cùng độ ưu tiên thì quy tắc viết <strong>sau</strong> thắng, kể cả khi một trong hai nằm trong media query (bài 4.2).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — câu dễ sai: câu 2 (ảnh nền biến mất vì sai đường dẫn trong tệp CSS).</strong> Thẻ <code>&lt;img src="images/bg.png"&gt;</code> trong index.html hiện ảnh, nên bạn viết y hệt trong CSS và ảnh mất. Lý do: đường dẫn trong CSS tính từ thư mục <code>css/</code>, nên trình duyệt tìm <code>css/images/bg.png</code>. Đo thật: một ảnh tải được, một ảnh "NOT FOUND". Cách tránh: trong <code>css/style.css</code> viết <code>url(../images/bg.png)</code>, rồi mở DevTools tab Network (mạng) xem dòng ảnh có màu đỏ không.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — câu làm người ta ngạc nhiên: câu 6 (ba lần in cùng một số).</strong> Nhiều người đoán 0 1 2 vì thấy <code>i</code> chạy từ 0 đến 2. Nhưng <code>var</code> chỉ có một <code>i</code> cho cả vòng, và hàm chạy trễ đọc nó sau khi vòng lặp đã xong, lúc <code>i</code> bằng 3. Cách tránh: trong vòng lặp có hàm chạy trễ hoặc gắn sự kiện, luôn dùng <code>let</code>.</p></div>
<h3>Mạch ôn của đề trong một hình</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">HTML và form</span><span class="lz-d">Nút trong form mặc định là nút gửi → câu 1</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đường dẫn khi thi PE</span><span class="lz-d">url() trong CSS tính từ tệp CSS → câu 2</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">CSS: cascade và hộp</span><span class="lz-d">Kế thừa, box-sizing, trục flex → câu 3, 4, 5</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">JavaScript</span><span class="lz-d">var trong vòng lặp, danh sách sống và tĩnh → câu 6, 7</span></div><div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Responsive</span><span class="lz-d">Thứ tự quy tắc quanh media query → câu 8</span></div></div>
<h3>Cách làm đề mô phỏng 15 phút</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Lớp 1 — Bấm giờ</span><span class="lz-v">Đặt đồng hồ 15 phút, tắt tài liệu, chỉ để giấy nháp. Mỗi câu khoảng hai phút; câu nào quá ba phút thì đánh dấu, làm câu sau.</span></div>
<div class="lz-layer"><span class="lz-k">Lớp 2 — Đọc mã như máy</span><span class="lz-v">Che các phương án, đọc mã và tự viết kết quả ra nháp trước. Chỉ sau đó mới nhìn bốn phương án và chọn cái khớp với kết quả của mình.</span></div>
<div class="lz-layer"><span class="lz-k">Lớp 3 — Loại trừ</span><span class="lz-v">Nếu chưa chắc, gạch phương án chứa chữ "luôn" hay "không bao giờ" khi nó nói về CSS/JS; đó thường là phương án hấp dẫn nhưng sai.</span></div>
<div class="lz-layer"><span class="lz-k">Lớp 4 — Đối chiếu</span><span class="lz-v">Làm xong mới chạy Node và Chrome bên dưới. Câu nào sai: ghi vào bảng "Khi một câu sai thì quay về đâu", mở bài đó, gõ lại trang mẫu.</span></div>
</div>
<h3>Khi một câu sai thì quay về đâu</h3>
<table><thead><tr><th>Câu</th><th>Chủ đề</th><th>Mở lại</th><th>Dấu hiệu bạn đang nhớ sai</th></tr></thead><tbody>
<tr><td>1</td><td>Kiểu nút trong form</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-8-su-kien">Bài 3.8</a></td><td>Bạn tưởng nút trong form chỉ gửi khi ghi rõ submit</td></tr>
<tr><td>2</td><td>Đường dẫn tương đối trong CSS</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-3-pha-code">Bài 5.3</a></td><td>Bạn tính đường dẫn từ index.html thay vì từ tệp CSS</td></tr>
<tr><td>3</td><td>Kế thừa và bảng style của trình duyệt</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-6-selector-specificity">Bài 2.6</a></td><td>Bạn quên rằng quy tắc nhắm thẳng vào phần tử thắng kế thừa</td></tr>
<tr><td>4</td><td>box-sizing</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-7-box-model">Bài 2.7</a></td><td>Bạn quên padding và border cộng thêm vào width</td></tr>
<tr><td>5</td><td>Trục flex khi xếp cột</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-10-flexbox">Bài 2.10</a></td><td>Bạn vẫn coi trục ngang là trục chính</td></tr>
<tr><td>6</td><td>var và let trong vòng lặp</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-5-js-nen-tang">Bài 3.5</a></td><td>Bạn tưởng mỗi vòng có một i riêng</td></tr>
<tr><td>7</td><td>Danh sách sống và tĩnh</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-7-dom-api">Bài 3.7</a></td><td>Bạn tưởng danh sách nào cũng theo trang</td></tr>
<tr><td>8</td><td>Thứ tự media query</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">Bài 4.2</a></td><td>Bạn tưởng media query có thêm ưu tiên</td></tr>
</tbody></table>
<h3>Tự tay kiểm đáp án bằng Node</h3>
<p>Câu 2 và câu 6 tính được ngay bằng Node, không cần trình duyệt. Lưu thành <code>01-kiem-dap-an.mjs</code> rồi chạy <code>node 01-kiem-dap-an.mjs</code>. Ở câu 2, <code>new URL(địa chỉ, gốc)</code> làm đúng việc trình duyệt làm: ghép một địa chỉ tương đối vào địa chỉ của tệp chứa nó. Ở câu 6, <code>setTimeout</code> xếp hàm vào hàng đợi để chạy sau khi vòng lặp xong, giống hệt đề.</p>
<pre><code class="language-javascript">// Tự kiểm 2 câu của đề mô phỏng T.4 bằng Node (không cần trình duyệt): câu 2 (đường dẫn) và câu 6 (var và let trong vòng lặp).

// Câu 2: trình duyệt tính địa chỉ của url(...) so với CHÍNH tệp chứa nó
const trang = 'file:///C:/PE/SE12345/index.html';
const css = 'file:///C:/PE/SE12345/css/style.css';
const dich = (src, goc) =&gt; new URL(src, goc).href;
console.log('Q2 img in index.html   src="images/bg.png"       -&gt;', dich('images/bg.png', trang));
console.log('Q2 url in style.css    url(images/bg.png)        -&gt;', dich('images/bg.png', css));
console.log('Q2 url in style.css    url(../images/bg.png)     -&gt;', dich('../images/bg.png', css));
console.log('Q2 url in style.css    url(/images/bg.png)       -&gt;', dich('/images/bg.png', css));

// Câu 6: var có MỘT biến i dùng chung; let tạo biến i mới cho mỗi vòng
const doi = () =&gt; new Promise((xong) =&gt; setTimeout(xong, 20));
const kqVar = [];
for (var i = 0; i &lt; 3; i++) {
  setTimeout(() =&gt; kqVar.push(i), 0);
}
await doi();
const kqLet = [];
for (let j = 0; j &lt; 3; j++) {
  setTimeout(() =&gt; kqLet.push(j), 0);
}
await doi();
console.log('Q6 with var:', kqVar.join(' '));
console.log('Q6 with let:', kqLet.join(' '));
console.log('Q6 typeof i after the loop (var):', typeof i, '| typeof j (let):', typeof j);</code></pre>
<div class="out">Q2 img in index.html   src="images/bg.png"       -&gt; file:///C:/PE/SE12345/images/bg.png
Q2 url in style.css    url(images/bg.png)        -&gt; file:///C:/PE/SE12345/css/images/bg.png
Q2 url in style.css    url(../images/bg.png)     -&gt; file:///C:/PE/SE12345/images/bg.png
Q2 url in style.css    url(/images/bg.png)       -&gt; file:///C:/images/bg.png
Q6 with var: 3 3 3
Q6 with let: 0 1 2
Q6 typeof i after the loop (var): number | typeof j (let): undefined</div>
<p>Đọc output: dòng 1 và 3 cho đúng chỗ có ảnh (<code>…/SE12345/images/bg.png</code>); dòng 2 cho <code>…/css/images/bg.png</code>, chỗ không có ảnh, đúng như phương án A của câu 2; dòng 4 cho thấy dấu <code>/</code> đầu trên file:// nhảy về gốc ổ đĩa <code>C:/images/bg.png</code>, loại phương án C. Với câu 6, <code>var</code> in <code>3 3 3</code>, <code>let</code> in <code>0 1 2</code>, và sau vòng lặp <code>typeof i</code> là <code>number</code> (biến <code>var</code> vẫn còn sống), còn <code>typeof j</code> là <code>undefined</code>. Nhãn "Q2", "Q6" là "câu 2", "câu 6".</p>
<h3>Nhìn tận mắt trong Chrome: một trang cho sáu câu</h3>
<p>Câu 1, 3, 4, 5, 7, 8 cần trình duyệt. Lưu trang dưới đây thành <code>02-trang-thu.html</code>, mở bằng Chrome (kéo thả tệp vào cửa sổ), rồi làm từng bước:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Câu 1 — bấm lần lượt năm nút Huỷ</div><div class="lz-nsub">Dòng chữ dưới các nút đếm "handler" (hàm của bạn chạy) và "submit" (form bị gửi). Chỉ nút <code>type="button"</code> cho "handler 1, submit 0"; nút <code>disabled</code> cho "0, 0".</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Câu 3 — F12, tab Elements, chọn thẻ a trong khung</div><div class="lz-nsub">Ở ngăn Styles, tìm quy tắc có ghi "user agent stylesheet" ở bên phải: đó là bảng style của trình duyệt, nó đặt màu cho liên kết. Khung thứ hai có <code>a { color: inherit }</code> nên liên kết xanh lá.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Câu 4 — F12, chọn khối xanh dương, tab Computed</div><div class="lz-nsub">Hình hộp (box model) hiện content 300 × (…), padding 20, border 5; khối xanh dương thò ra phải 50px; khối xanh lá (border-box) vừa khít.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Câu 5 — F12, chọn <code>#col</code></div><div class="lz-nsub">Bên cạnh <code>display: flex</code> bấm biểu tượng flex để Chrome vẽ lưới trục; thấy ba khối nằm sát trái, cách đỉnh 90px.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Câu 7 và 8 — tab Console</div><div class="lz-nsub">Câu 7: gõ <code>const a = document.getElementsByClassName("item"); const b = document.querySelectorAll(".item"); ds.append(Object.assign(document.createElement("li"), {className: "item"})); [a.length, b.length]</code> sẽ ra <code>[3, 2]</code>. Câu 8: khung A (media query đặt trước) hiện chữ Menu, khung B (đặt sau) không hiện.</div></div></div>
</div>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
&lt;meta charset="utf-8"&gt;
&lt;title&gt;Đề mô phỏng T.4 — trang thử&lt;/title&gt;
&lt;style&gt;
body{font-family:system-ui,sans-serif;max-width:640px;margin:2rem auto;padding:0 1rem}
section{border:1px solid #ccc;border-radius:8px;padding:.75rem 1rem;margin:1rem 0}
iframe{border:1px dashed #999}
#cha4,#cha4b{width:300px;background:#eee}
#con4{width:100%;padding:20px;border:5px solid #333;background:#cde}
#con4b{box-sizing:border-box;width:100%;padding:20px;border:5px solid #333;background:#cfc}
#col{display:flex;flex-direction:column;height:300px;width:300px;justify-content:center;align-items:flex-start;background:#eee}
#col .it{width:100px;height:40px;background:#8ac}
&lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;h1&gt;Đề mô phỏng T.4 — trang thử&lt;/h1&gt;

&lt;section id="c1"&gt;
  &lt;h2&gt;Câu 1 — nút Huỷ trong form&lt;/h2&gt;
  &lt;p&gt;Bấm từng nút. Số trên màn hình: "handler" = hàm huy() chạy; "submit" = form bị gửi.&lt;/p&gt;
  &lt;form id="f-goc"&gt;&lt;input name="q" value="abc"&gt;&lt;button id="b-goc"&gt;Huỷ (không type)&lt;/button&gt;&lt;/form&gt;
  &lt;form id="f-cancel"&gt;&lt;input name="q" value="abc"&gt;&lt;button id="b-cancel" type="cancel"&gt;Huỷ (type="cancel")&lt;/button&gt;&lt;/form&gt;
  &lt;form id="f-disabled"&gt;&lt;input name="q" value="abc"&gt;&lt;button id="b-disabled" disabled&gt;Huỷ (disabled)&lt;/button&gt;&lt;/form&gt;
  &lt;form id="f-button"&gt;&lt;input name="q" value="abc"&gt;&lt;button id="b-button" type="button"&gt;Huỷ (type="button")&lt;/button&gt;&lt;/form&gt;
  &lt;form id="f-div"&gt;&lt;input name="q" value="abc"&gt;&lt;div&gt;&lt;button id="b-div"&gt;Huỷ (bọc trong div)&lt;/button&gt;&lt;/div&gt;&lt;/form&gt;
  &lt;p id="dem1"&gt;&lt;/p&gt;
&lt;/section&gt;

&lt;section id="c4"&gt;
  &lt;h2&gt;Câu 4 — width: 100% cộng padding và border&lt;/h2&gt;
  &lt;div id="cha4"&gt;&lt;div id="con4"&gt;content-box (mặc định)&lt;/div&gt;&lt;/div&gt;
  &lt;div id="cha4b"&gt;&lt;div id="con4b"&gt;border-box&lt;/div&gt;&lt;/div&gt;
&lt;/section&gt;

&lt;section id="c5"&gt;
  &lt;h2&gt;Câu 5 — flex theo cột&lt;/h2&gt;
  &lt;div id="col"&gt;&lt;div class="it"&gt;1&lt;/div&gt;&lt;div class="it"&gt;2&lt;/div&gt;&lt;div class="it"&gt;3&lt;/div&gt;&lt;/div&gt;
&lt;/section&gt;

&lt;section id="c7"&gt;
  &lt;h2&gt;Câu 7 — danh sách "sống" và danh sách "ảnh chụp"&lt;/h2&gt;
  &lt;ul id="ds"&gt;&lt;li class="item"&gt;A&lt;/li&gt;&lt;li class="item"&gt;B&lt;/li&gt;&lt;/ul&gt;
&lt;/section&gt;

&lt;section id="c3"&gt;
  &lt;h2&gt;Câu 3 — màu kế thừa (khung bên dưới là một trang riêng)&lt;/h2&gt;
  &lt;iframe id="fr3" width="300" height="90" srcdoc='&lt;style&gt;body{color:green}&lt;/style&gt;&lt;p id="p"&gt;Đoạn văn&lt;/p&gt;&lt;a id="a" href="#"&gt;Liên kết&lt;/a&gt;'&gt;&lt;/iframe&gt;
  &lt;iframe id="fr3b" width="300" height="90" srcdoc='&lt;style&gt;body{color:green} a{color:inherit}&lt;/style&gt;&lt;p id="p"&gt;Đoạn văn&lt;/p&gt;&lt;a id="a" href="#"&gt;Liên kết&lt;/a&gt;'&gt;&lt;/iframe&gt;
&lt;/section&gt;

&lt;section id="c8"&gt;
  &lt;h2&gt;Câu 8 — media query đặt trước hay sau&lt;/h2&gt;
  &lt;p&gt;Hai khung rộng 400px (như điện thoại).&lt;/p&gt;
  &lt;iframe id="fr8a" width="400" height="60" srcdoc='&lt;style&gt;@media (max-width: 600px) { .menu { display: none; } } .menu { display: block; }&lt;/style&gt;&lt;nav class="menu"&gt;Menu&lt;/nav&gt;&lt;p&gt;Trang A&lt;/p&gt;'&gt;&lt;/iframe&gt;
  &lt;iframe id="fr8b" width="400" height="60" srcdoc='&lt;style&gt;.menu { display: block; } @media (max-width: 600px) { .menu { display: none; } }&lt;/style&gt;&lt;nav class="menu"&gt;Menu&lt;/nav&gt;&lt;p&gt;Trang B&lt;/p&gt;'&gt;&lt;/iframe&gt;
&lt;/section&gt;

&lt;script&gt;
// The "by hand" part: counters so you can click on screen yourself (question 1)
const dem = { handler: {}, submit: {} };
for (const f of document.querySelectorAll('#c1 form')) {
  const id = f.id; dem.handler[id] = 0; dem.submit[id] = 0;
  f.addEventListener('submit', (e) =&gt; { e.preventDefault(); dem.submit[id]++; ve(); });
  const b = f.querySelector('button');
  b.addEventListener('click', () =&gt; { dem.handler[id]++; ve(); });
}
function ve() {
  document.querySelector('#dem1').textContent = Object.keys(dem.handler).map((k) =&gt; k.replace('f-', '') + ': handler ' + dem.handler[k] + ', submit ' + dem.submit[k]).join(' | ');
}
ve();
&lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p>Để đo tự động, tệp <code>03-do-bang-chrome.mjs</code> mở trang này bằng Chrome headless (chạy không giao diện), bấm và đo bằng mã rồi in kết quả. Output thật cho câu 1, 3, 4, 5, 7, 8:</p>
<div class="out">Q1 goc       handler=1 submit=1
Q1 cancel    handler=1 submit=1
Q1 disabled  handler=0 submit=0
Q1 button    handler=1 submit=0
Q1 div       handler=1 submit=1
Q3 body green        : p=rgb(0, 128, 0) a=rgb(0, 0, 238)
Q3 plus a{inherit}   : p=rgb(0, 128, 0) a=rgb(0, 128, 0)
Q4 parent clientWidth=300 | content-box offsetWidth=350 (sticks out 50px) | border-box offsetWidth=300
Q5 item 1: left=0 top=90
Q5 item 2: left=0 top=130
Q5 item 3: left=0 top=170
Q7 live HTMLCollection=3 static NodeList=2
Q8 fr8a: innerWidth=400 menu display=block
Q8 fr8b: innerWidth=400 menu display=none
Q2 &lt;img src="images/bg.png"&gt; naturalWidth=1 (1 = loaded)</div>
<p>Đọc output: câu 1, năm nút cho năm dòng và chỉ dòng <code>button</code> có <code>submit=0</code> mà vẫn <code>handler=1</code>; câu 3, liên kết là <code>rgb(0, 0, 238)</code> trong khi đoạn văn là <code>rgb(0, 128, 0)</code>; câu 4, thò ra 50px; câu 5, ba mục cách đỉnh 90, 130, 170; câu 7, hai con số 3 và 2; câu 8, cùng khung rộng 400px nhưng menu là <code>block</code> khi media query đặt trước, và <code>none</code> khi đặt sau.</p>
<h3>Câu 2 trong trình duyệt: một thư mục PE thu nhỏ</h3>
<p>Để thấy lỗi đường dẫn bằng mắt, tạo thư mục <code>pe-mau/</code> gồm <code>index.html</code>, <code>css/style.css</code> và <code>images/bg.png</code> (chép một ảnh PNG nhỏ bất kỳ vào và đổi tên thành <code>bg.png</code>). Mở <code>index.html</code> bằng Chrome rồi F12 → tab Network, tải lại trang (Ctrl+R): có một dòng <code>bg.png</code> màu đỏ ở đường dẫn <code>css/images/bg.png</code>, còn dòng ở đường dẫn đúng thì không đỏ.</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
&lt;meta charset="utf-8"&gt;
&lt;title&gt;PE mẫu — đường dẫn ảnh&lt;/title&gt;
&lt;link rel="stylesheet" href="css/style.css"&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;h1&gt;Bài PE mẫu&lt;/h1&gt;
&lt;img id="anh" src="images/bg.png" alt="ảnh thử"&gt;
&lt;div id="hero-sai" class="hero-sai"&gt;Nền viết url(images/bg.png)&lt;/div&gt;
&lt;div id="hero-dung" class="hero-dung"&gt;Nền viết url(../images/bg.png)&lt;/div&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<pre><code class="language-css">/* url(...) inside a CSS file is worked out relative to THIS CSS file (the css/ folder), not relative to index.html */
.hero-sai  { background: url(images/bg.png);    height: 40px; border: 1px solid #999; }
.hero-dung { background: url(../images/bg.png); height: 40px; border: 1px solid #999; }</code></pre>
<p>Kết quả đo tự động cùng tệp <code>03-do-bang-chrome.mjs</code> (nhãn "loaded" là tải được, "NOT FOUND" là không tìm thấy):</p>
<div class="out">Q2 hero-sai  -&gt; pe-mau/css/images/bg.png : NOT FOUND
Q2 hero-dung -&gt; pe-mau/images/bg.png : loaded</div>
<div class="callout warn"><p>Đo trong trang thử của bạn, không gửi gì ra ngoài. Quy ước <code>../</code> nghĩa là "lên một cấp thư mục". Khi nộp bài PE, luôn mở thử bằng cách bấm đúp <code>index.html</code> từ đúng thư mục nộp, đừng chỉ chạy trong VS Code.</p></div>
<h3>Cách đọc điểm</h3>
<ul>
<li><strong>8/8:</strong> bạn nắm chắc phần cốt lõi. Sang làm lại lab PE mô phỏng (bài T.3) có bấm giờ.</li>
<li><strong>6–7:</strong> mở lại đúng bài trong bảng "Khi một câu sai thì quay về đâu", làm lại phần Chạy thử của bài đó.</li>
<li><strong>Dưới 6:</strong> đừng học thêm kiến thức mới. Đọc lại bản đồ đề ở bài T.1, ôn theo lịch 7 ngày, rồi làm lại quiz này một lần nữa (câu hỏi giữ nguyên nên nhớ đáp án không chứng minh bạn hiểu: lần hai hãy tự giải thích vì sao từng phương án sai).</li>
</ul>
<p>Lưu ý để thi thật: đề TE hay trộn hai kiểu, câu nhớ ngắn (đơn vị, thuộc tính, thẻ) và câu đọc tình huống như tám câu ở đây. Làm câu nhớ ngắn trước để lấy điểm nhanh, dành thời gian dư cho câu đọc mã. Khi sẵn sàng, vào Phòng thi để làm đề thật: <a href="/exam?course=WED201c">Phòng thi WED201c</a>.</p>
<h3>📌 Đọc thêm</h3>
<a class="link-card" href="/academy/courses/web-design/learn?lessonSlug=wed201c-d6-1-on-te">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Bài T.1 — Bản đồ đề TE</span><span class="lc-sub">Bảng chủ đề, sáu thủ thuật loại trừ và 35 câu mẫu để luyện thêm sau quiz này.</span></span>
</a>
<a class="link-card" href="/academy/courses/web-design/learn?lessonSlug=wed201c-d6-3-lab">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Bài T.3 — Đề PE mô phỏng</span><span class="lc-sub">Làm bài thực hành có bấm giờ, có máy chấm 10 điểm, để ôn cả lỗi đường dẫn ở câu 2.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTML/Element/button" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — thẻ button</span><span class="lc-sub">Đọc kỹ thuộc tính type và giá trị mặc định khi nút nằm trong form (câu 1).</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_media_queries/Using_media_queries" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — Dùng media query</span><span class="lc-sub">Cách viết điều kiện và vì sao thứ tự quy tắc vẫn quyết định (câu 8).</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 900,
        "questions": [
          {
            "question": "Your team search form has a Cancel button: <form id=\"f\"><input name=\"q\"><button id=\"cancel\">Cancel</button><button type=\"submit\">Search</button></form>. Clicking Cancel must run your own function (it clears the box) and must NOT send the form, yet the page reloads with ?q=… in the address bar. Which fix is right?|||Form tìm kiếm của nhóm có nút Huỷ: <form id=\"f\"><input name=\"q\"><button id=\"cancel\">Huỷ</button><button type=\"submit\">Tìm</button></form>. Bấm Huỷ phải chạy hàm của nhóm (xoá ô nhập) và KHÔNG được gửi form, nhưng trang lại tải lại với ?q=… trên thanh địa chỉ. Cách sửa nào đúng?",
            "options": [
              "Write <button type=\"cancel\"> so the browser treats it as a cancel button and skips sending|||Viết <button type=\"cancel\"> để trình duyệt coi đây là nút huỷ và bỏ qua việc gửi form",
              "Add the disabled attribute to the button so a click on it can never send the form|||Thêm thuộc tính disabled vào nút để cú bấm vào nó không bao giờ gửi được form",
              "Write <button type=\"button\">, because a button in a form submits unless told otherwise|||Viết <button type=\"button\">, vì nút trong form mặc định là nút gửi nếu không nói khác",
              "Wrap the button in a <div> inside the form so it is no longer a direct child of the form|||Bọc nút trong một <div> bên trong form để nó không còn là con trực tiếp của form"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right. A <button> inside a form defaults to type=\"submit\", so the click first runs your function and then also sends the form. type=\"button\" removes the sending and keeps your click handler. Option A is the tempting wrong answer: \"cancel\" is not a valid type, and an invalid value falls back to the default, so it still submits (measured in Chrome: handler ran 1 time, form sent 1 time). Option B stops the click completely, so your own function never runs (measured: 0 and 0). Option D changes nothing: any button inside the form still belongs to it (measured: sent 1 time). Review lesson 3.8.|||C đúng. Thẻ <button> nằm trong form mặc định là type=\"submit\", nên cú bấm chạy hàm của bạn rồi còn gửi cả form. type=\"button\" bỏ việc gửi nhưng giữ nguyên hàm xử lý click. A là bẫy hấp dẫn nhất: \"cancel\" không phải kiểu hợp lệ, giá trị sai sẽ rơi về mặc định nên vẫn gửi form (đo trong Chrome: hàm chạy 1 lần, form gửi 1 lần). B chặn hẳn cú bấm nên hàm của bạn không chạy (đo: 0 và 0). D không đổi gì: nút nào nằm trong form vẫn thuộc form đó (đo: gửi 1 lần). Xem lại bài 3.8."
          },
          {
            "question": "PE folder: index.html, css/style.css, images/bg.png. You open index.html by double-clicking it (a file:// address). <img src=\"images/bg.png\"> in index.html shows the picture, but .hero { background: url(images/bg.png); } in css/style.css shows nothing. Why, and what is the fix?|||Thư mục bài PE: index.html, css/style.css, images/bg.png. Bạn mở index.html bằng cách bấm đúp (địa chỉ file://). <img src=\"images/bg.png\"> trong index.html hiện ảnh, nhưng .hero { background: url(images/bg.png); } trong css/style.css không hiện gì. Vì sao, và sửa thế nào?",
            "options": [
              "url() is worked out from the CSS file (the css/ folder), so write url(../images/bg.png)|||url() tính từ tệp CSS (thư mục css/), nên hãy viết url(../images/bg.png)",
              "CSS cannot read a picture outside its own folder; copy bg.png into the css/ folder|||CSS không đọc được ảnh nằm ngoài thư mục của nó; hãy chép bg.png vào thư mục css/",
              "Write url(/images/bg.png), because a leading slash always means the root of your project|||Viết url(/images/bg.png), vì dấu / đầu luôn nghĩa là gốc của dự án",
              "url() needs quotes around the path, so write url(\"images/bg.png\") in the style sheet|||url() cần dấu nháy quanh đường dẫn, nên viết url(\"images/bg.png\") trong tệp style"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right. Every relative address is worked out from the file that contains it: in index.html that is the project folder, in style.css that is css/. So url(images/bg.png) becomes css/images/bg.png, which does not exist; url(../images/bg.png) goes up one folder first. Node and Chrome agree (see the output below). Option C is the tempting wrong answer: on a web server \"/\" is the site root, but on file:// it is the root of the drive (file:///C:/images/bg.png in our run), so the picture is still missing. Option D is wrong because the quotes are optional. Option B is wrong because CSS can read pictures from any folder; only the path was wrong. This is one of the classic lost marks of the practical exam (lesson T.2).|||A đúng. Mọi địa chỉ tương đối đều tính từ tệp chứa nó: trong index.html là thư mục dự án, trong style.css là css/. Nên url(images/bg.png) thành css/images/bg.png là chỗ không có; url(../images/bg.png) đi lên một cấp trước. Node và Chrome cùng kết quả (xem output bên dưới). C là bẫy hấp dẫn nhất: trên máy chủ web dấu \"/\" là gốc của trang, nhưng với file:// nó là gốc của ổ đĩa (lần chạy của ta ra file:///C:/images/bg.png) nên ảnh vẫn mất. D sai vì dấu nháy là tuỳ chọn. B sai vì CSS đọc được ảnh ở thư mục nào cũng được; chỉ đường dẫn bị sai. Đây là một lỗi mất điểm kinh điển của bài thi thực hành (bài T.2)."
          },
          {
            "question": "The only CSS on the page is body { color: green; }. The HTML is <p>Intro</p><a href=\"#\">Read more</a>. What colours do the paragraph and the link get?|||CSS duy nhất của trang là body { color: green; }. HTML là <p>Intro</p><a href=\"#\">Read more</a>. Đoạn văn và liên kết có màu gì?",
            "options": [
              "Both green, because color is inherited by every element inside body, with no exception|||Cả hai xanh lá, vì color được mọi phần tử nằm trong body kế thừa, không có ngoại lệ",
              "Both black, because color on body only affects text written directly inside body|||Cả hai đen, vì color trên body chỉ tác động tới chữ viết trực tiếp trong body",
              "Paragraph green, link black, because links have no colour of their own to show|||Đoạn văn xanh lá, liên kết đen, vì liên kết không có màu riêng để hiển thị",
              "Paragraph green, link stays blue, because the browser gives <a> its own colour rule|||Đoạn văn xanh lá, liên kết vẫn xanh dương, vì trình duyệt cho <a> một quy tắc màu riêng"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right. Inheritance only fills in a property when no rule targets the element directly. The browser has its own built-in style sheet (the \"user agent\" style sheet) with a rule that colours unvisited links, so <a> never needs to inherit. We measured in Chrome: p is rgb(0, 128, 0) (green), a is rgb(0, 0, 238) (blue); after adding a { color: inherit; } the link becomes rgb(0, 128, 0). Option A is the tempting wrong answer: it forgets that a rule aimed straight at the element beats inheritance. Option B is wrong because color is inherited by nested elements, not only by direct text. Review lesson 2.6.|||D đúng. Kế thừa chỉ điền giá trị khi không có quy tắc nào nhắm thẳng vào phần tử. Trình duyệt có bảng style riêng đi kèm (bảng \"user agent\") với một quy tắc tô màu liên kết chưa thăm, nên <a> không cần kế thừa. Đã đo trong Chrome: p là rgb(0, 128, 0) (xanh lá), a là rgb(0, 0, 238) (xanh dương); thêm a { color: inherit; } thì liên kết thành rgb(0, 128, 0). A là bẫy hấp dẫn nhất: quên rằng quy tắc nhắm thẳng vào phần tử thắng kế thừa. B sai vì color được kế thừa cả xuống phần tử lồng nhau, không chỉ chữ trực tiếp. Xem lại bài 2.6."
          },
          {
            "question": "A parent is 300px wide. Its child has width: 100%; padding: 20px; border: 5px solid; with the default box-sizing. How far does the child stick out past the right edge of the parent, and what is the fix?|||Phần tử cha rộng 300px. Phần tử con có width: 100%; padding: 20px; border: 5px solid; và box-sizing mặc định. Con thò ra ngoài mép phải của cha bao nhiêu, và sửa thế nào?",
            "options": [
              "It fits exactly, because 100% already includes padding and border, so no fix is needed|||Vừa khít, vì 100% đã gồm cả padding và border, nên không cần sửa gì",
              "50px, because padding and border add on top of the width; add box-sizing: border-box|||50px, vì padding và border cộng thêm vào width; thêm box-sizing: border-box",
              "40px, because the border does not count; add box-sizing: border-box to the child|||40px, vì border không được tính; thêm box-sizing: border-box cho phần tử con",
              "25px, because only one side counts; add overflow: hidden to the parent element|||25px, vì chỉ tính một bên; thêm overflow: hidden cho phần tử cha"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right. With content-box the width (here 300px) is only the content; padding adds 2 × 20 = 40 and border adds 2 × 5 = 10, so the outer width is 350px and it sticks out 50px. border-box makes width include both, so the child is exactly 300px. We measured 350 and 300 in Chrome. Option A is the tempting wrong answer: it assumes percentage widths are always the outer size. Option C forgets that the border takes space too. Option D counts one side only, and overflow: hidden would cut the content instead of fixing the size. Review lesson 2.7.|||B đúng. Với content-box, width (ở đây 300px) chỉ là phần nội dung; padding thêm 2 × 20 = 40 và border thêm 2 × 5 = 10, nên bề ngang ngoài là 350px và thò ra 50px. border-box làm width gồm cả hai, con đúng 300px. Đã đo trong Chrome: 350 và 300. A là bẫy hấp dẫn nhất: tưởng chiều rộng theo phần trăm luôn là cỡ ngoài cùng. C quên rằng border cũng chiếm chỗ. D chỉ tính một bên, và overflow: hidden sẽ cắt nội dung chứ không sửa kích thước. Xem lại bài 2.7."
          },
          {
            "question": ".col { display: flex; flex-direction: column; width: 300px; height: 300px; justify-content: center; align-items: flex-start; } holds three items, each 100px wide and 40px tall. Where do the items end up?|||.col { display: flex; flex-direction: column; width: 300px; height: 300px; justify-content: center; align-items: flex-start; } chứa ba mục, mỗi mục rộng 100px và cao 40px. Các mục nằm ở đâu?",
            "options": [
              "In one single row across the middle of the container, side by side|||Thành một hàng ngang duy nhất ở giữa khung, nằm cạnh nhau",
              "At the top, centred horizontally, because justify-content always works on the horizontal axis|||Sát đỉnh, căn giữa theo chiều ngang, vì justify-content luôn làm việc theo trục ngang",
              "Stacked against the left edge, the group centred vertically (first item 90px from the top)|||Xếp dọc sát cạnh trái, cả nhóm nằm giữa theo chiều dọc (mục đầu cách đỉnh 90px)",
              "Stacked in the top-left corner, because flex-start applies to both axes at once|||Xếp dọc ở góc trên bên trái, vì flex-start áp cho cả hai trục cùng lúc"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right. flex-direction: column turns the main axis vertical. justify-content works on the MAIN axis (vertical now), so the group of 3 × 40 = 120px is centred in 300px: (300 − 120) / 2 = 90px from the top. align-items works on the CROSS axis (horizontal now), and flex-start puts the items against the left edge. Measured in Chrome: left = 0 and top = 90, 130, 170. Option B is the tempting wrong answer: it keeps the axes of the row direction. Review lesson 2.10.|||C đúng. flex-direction: column làm trục chính thành trục dọc. justify-content làm việc theo trục CHÍNH (lúc này là dọc), nên nhóm 3 × 40 = 120px được căn giữa trong 300px: (300 − 120) / 2 = 90px từ đỉnh. align-items làm việc theo trục PHỤ (lúc này là ngang), flex-start đặt các mục sát cạnh trái. Đã đo trong Chrome: left = 0 và top = 90, 130, 170. B là bẫy hấp dẫn nhất: giữ nguyên trục của hướng hàng ngang. Xem lại bài 2.10."
          },
          {
            "question": "What does this code print? for (var i = 0; i < 3; i++) { setTimeout(function () { console.log(i); }, 0); } (setTimeout runs its function later, after the current code, here the loop, has finished.)|||Mã này in ra gì? for (var i = 0; i < 3; i++) { setTimeout(function () { console.log(i); }, 0); } (setTimeout chạy hàm của nó muộn hơn, sau khi đoạn mã hiện tại, ở đây là vòng for, đã chạy xong.)",
            "options": [
              "3, 3, 3 (one per line)|||3, 3, 3 (mỗi số một dòng)",
              "0, 1, 2 (one per line)|||0, 1, 2 (mỗi số một dòng)",
              "2, 2, 2 (one per line)|||2, 2, 2 (mỗi số một dòng)",
              "A ReferenceError, because i exists only inside the for loop|||ReferenceError, vì i chỉ tồn tại trong vòng for"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right. var makes ONE variable i for the whole function; the three delayed functions all read that same i, and by the time they run the loop has finished with i equal to 3. With let each round gets its own i, which prints 0, 1, 2. Option B is the tempting wrong answer: it is what let would give. Option C forgets the loop adds one more time before it stops, so i ends at 3, not 2. Option D is wrong because var is not limited to the loop block. Node printed 3 3 3 for var and 0 1 2 for let, and typeof i after the loop was number. Review lesson 3.5.|||A đúng. var tạo MỘT biến i cho cả hàm; ba hàm chạy trễ đều đọc cùng một i đó, và đến lúc chúng chạy thì vòng lặp đã xong với i bằng 3. Với let, mỗi vòng có một i riêng nên in 0, 1, 2. B là bẫy hấp dẫn nhất: đó là kết quả của let. C quên rằng vòng lặp cộng thêm một lần nữa mới dừng, nên i kết thúc ở 3 chứ không phải 2. D sai vì var không bị giới hạn trong khối của vòng lặp. Node in 3 3 3 với var và 0 1 2 với let, còn typeof i sau vòng lặp là number. Xem lại bài 3.5."
          },
          {
            "question": "The page has <ul id=\"list\"> with two <li class=\"item\">. The code runs: const a = document.getElementsByClassName(\"item\"); const b = document.querySelectorAll(\".item\"); then a third <li class=\"item\"> is added to the list with appendChild; finally console.log(a.length, b.length). What is printed?|||Trang có <ul id=\"list\"> với hai thẻ <li class=\"item\">. Mã chạy: const a = document.getElementsByClassName(\"item\"); const b = document.querySelectorAll(\".item\"); rồi thêm thẻ <li class=\"item\"> thứ ba vào danh sách bằng appendChild; cuối cùng console.log(a.length, b.length). In ra gì?",
            "options": [
              "2 2|||2 2",
              "3 3|||3 3",
              "2 3|||2 3",
              "3 2|||3 2"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right. getElementsByClassName returns a LIVE collection that follows the page, so it now has 3 items. querySelectorAll returns a STATIC list, a snapshot taken at the moment of the search, so it still has 2. Measured in Chrome: 3 and 2. Option B is the tempting wrong answer: it assumes both lists always follow the page. Option C swaps the two. Review lesson 3.7.|||D đúng. getElementsByClassName trả về tập \"sống\" luôn theo trang, nên giờ có 3 phần tử. querySelectorAll trả về danh sách tĩnh, một bản chụp tại lúc tìm, nên vẫn là 2. Đã đo trong Chrome: 3 và 2. B là bẫy hấp dẫn nhất: tưởng cả hai danh sách luôn theo trang. C đảo hai kết quả. Xem lại bài 3.7."
          },
          {
            "question": "The CSS is: @media (max-width: 600px) { .menu { display: none; } } and then, further down, .menu { display: block; }. On a 400px-wide phone, what happens to the menu, and what is the fix?|||CSS là: @media (max-width: 600px) { .menu { display: none; } } rồi ở dòng bên dưới là .menu { display: block; }. Trên điện thoại rộng 400px, menu ra sao và sửa thế nào?",
            "options": [
              "Hidden, because a media query always beats a normal rule, wherever each one is written|||Bị ẩn, vì media query luôn thắng quy tắc thường, bất kể mỗi cái viết ở đâu",
              "Still shown: equal specificity, so the later rule wins; move the @media block below .menu|||Vẫn hiện: độ ưu tiên bằng nhau nên quy tắc viết sau thắng; chuyển khối @media xuống dưới .menu",
              "Still shown, because max-width: 600px only matches screens that are wider than 600px|||Vẫn hiện, vì max-width: 600px chỉ khớp những màn hình rộng hơn 600px",
              "Hidden, because the rule the browser reads first wins when two rules have equal weight|||Bị ẩn, vì khi hai quy tắc ngang sức thì quy tắc trình duyệt đọc trước sẽ thắng"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right. A media query only adds a condition; it adds no extra specificity. .menu in both places has the same weight, so the cascade falls back to source order and the later rule, display: block, wins even on a 400px screen. Putting the @media block after the base rule fixes it. We measured in Chrome with a 400px-wide frame: with the media query first, the menu is block; with it last, the menu is none. Option A is the tempting wrong answer: it believes the condition gives priority. Option C reverses max-width. Option D reverses the tie-break: the LAST rule wins, not the first. Review lesson 4.2 (and lesson 2.6 for specificity).|||B đúng. Media query chỉ thêm một điều kiện, không thêm độ ưu tiên. .menu ở hai chỗ có sức nặng bằng nhau nên cascade quay về thứ tự viết và quy tắc viết sau, display: block, thắng, kể cả trên màn hình 400px. Đặt khối @media sau quy tắc gốc là hết lỗi. Đã đo trong Chrome với khung rộng 400px: media query đặt trước thì menu là block; đặt sau thì menu là none. A là bẫy hấp dẫn nhất: tưởng điều kiện đem lại ưu tiên. C hiểu ngược max-width. D hiểu ngược cách phân xử khi hoà: quy tắc viết SAU thắng, không phải viết trước. Xem lại bài 4.2 (và bài 2.6 về độ ưu tiên)."
          }
        ]
      },
    },
  ],
};
