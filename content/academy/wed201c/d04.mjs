/**
 * WED201c — chương 4 (bài MỚI đi sâu). SINH bởi ghep.mjs (scratchpad agy-a-WED201c) 2026-11-30T10:15.
 * Soạn: Gemini (Antigravity) theo BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200) · soát kiến thức Claude Sonnet 5.5 (agy).
 * Sửa ở out/ của làn rồi ghép lại — đừng sửa tay. GIỮ slug (seed neo bằng slug).
 */
export default {
  vao: 4,
  lessons: [
    {
      title: "4.2 — Viewport, media queries, breakpoints and mobile-first in depth|||4.2 — Viewport, media query, breakpoint và mobile-first đi sâu",
      slug: "wed201c-d4-2-media-query",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Thẻ meta viewport, cú pháp @media, chọn breakpoint theo nội dung, mobile-first và bố cục 1→2→3 cột, kèm số đo thật bằng Chrome và DevTools device mode.",
      content: `
<div class="ml-en">
<span class="eyebrow">WED201c · Chapter 4 · Lesson 4.2 · MOOC 4 (Session 8, CLO4)</span>
<h2>Responsive from the ground up: the viewport tag tells a phone "stop pretending to be a desktop", media queries change CSS rules by width, and breakpoints are chosen from the content, not from device names</h2>
<p class="lead">You finish a page on your laptop and it looks great. On a phone the text is tiny, or three columns are crammed into a narrow screen. This lesson explains why, then teaches the fix with three tools: the <strong>viewport meta tag</strong>, <strong>media queries</strong> and <strong>breakpoints</strong>. By the end you can build a 1 → 2 → 3 column layout with Grid or Flex, work out the switch points from the content, and check every step with DevTools device mode.</p>
<p>This lesson matches <strong>MOOC 4 (Advanced Styling with Responsive Design), Modules 1–2, Session 8 on FLM, CLO4</strong>. I have not checked what each MOOC 4 video says, so treat this as the closest match, not a video-by-video map. <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-responsive">Lesson 4.1</a> gave you the short syntax; this one goes deeper and has real measurements. You should remember <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-7-box-model">lesson 2.7</a> (box model, <code>box-sizing</code>), <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-10-flexbox">lesson 2.10</a> (Flexbox) and <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-11-grid">lesson 2.11</a> (Grid). <code>clamp()</code> and flexible images belong to <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">lesson 4.3</a>; Bootstrap is in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-4-bootstrap">lesson 4.4</a>; I do not teach them here.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Viewport</span><span class="lz-d">One line in <code>&lt;head&gt;</code> so the phone uses its real width.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Media query</span><span class="lz-d">"If the screen is at least 600px wide, apply these rules."</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Breakpoint</span><span class="lz-d">Pick the numbers 600, 900… from the moment the content starts to break.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Check with DevTools</span><span class="lz-d">Drag the width, watch the columns change, measure real numbers.</span></div>
</div>

<h3>Part 1 — The viewport: the window the browser looks through</h3>
<p><strong>Analogy:</strong> a web page is a long painting; the <strong>viewport</strong> (the area the browser uses to display the page) is the window you look at it through. A laptop window is wide, a phone window is narrow. Media queries and units such as <code>vw</code> and <code>%</code> all "ask" how wide this window is.</p>
<p>History makes this confusing. Many old pages were built for desktop screens with no responsiveness at all. So that they would not break, mobile browsers by default <strong>pretend</strong> their screen is desktop-sized (the default is often around 980px, and differs between browsers), draw the page at that fake width, then <strong>shrink the whole page</strong> to fit the real screen. You see the whole page, but the text is tiny. This fake width is called the <strong>layout viewport</strong> (the viewport used for laying out the page): put simply, it is the width of the "sheet of paper" the browser lays the page out on, before shrinking that sheet to fit the real screen.</p>
<p>Another easy confusion: a phone has many <strong>physical pixels</strong>, but CSS counts in <strong>CSS pixels</strong>, the unit the browser reports to CSS, a much smaller number. The ratio between the two is the <strong>device pixel ratio</strong> (DPR). All you need to remember: every <code>px</code> and every media query threshold in this lesson is a CSS pixel.</p>
<p>The way to tell the phone "stop pretending, use your real width" is one meta tag in <code>&lt;head&gt;</code>:</p>
<pre><code class="language-html">&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;My page&lt;/title&gt;
&lt;/head&gt;</code></pre>
<div class="kv-grid">
<div class="kv"><span class="k">width=device-width</span><span class="v">The layout viewport is exactly the real width of the device (in CSS pixels), not a fake 980px.</span></div>
<div class="kv"><span class="k">initial-scale=1</span><span class="v">The starting zoom is 100%: one CSS pixel is shown as one CSS pixel, with no shrinking.</span></div>
</div>
<p>The two pictures below are the same page, differing by exactly one meta line:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">WITH the viewport tag</span><span class="lz-t">Real width</span><span class="lz-d">The phone reports "I am a few hundred px wide". <code>min-width: 600px</code> is false ⇒ 1-column layout, readable text.</span></div>
  <div class="lz-step"><span class="lz-k">WITHOUT the viewport tag</span><span class="lz-t">Fake width, about 980px</span><span class="lz-d">The phone reports "I am desktop-sized". <code>min-width: 900px</code> is true ⇒ 3-column layout, then the whole page is shrunk.</span></div>
</div>
<p>The key point: <strong>without this tag your media queries "lie"</strong>. On a phone, CSS believes the screen is 980px wide and picks the desktop layout. You wrote perfectly good media queries and still see no effect — this is the mistake beginners meet most.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a viewport tag with a wrong name or wrong value is silently ignored.</strong> Typing <code>name="viewpoint"</code> instead of <code>viewport</code>, or a wrong value such as <code>width=device_width</code> (underscore instead of hyphen): the browser reports no error, the page just behaves as if the tag were missing. How to avoid it: copy the line above exactly and put it inside <code>&lt;head&gt;</code>, as is the convention for every meta tag (write the comma between the two values as in the sample, for readability), and verify with device mode (Part 6). The easiest way not to mistype it: in VS Code, type <code>!</code> then Tab — that is <strong>Emmet</strong> (a shorthand typing feature built into VS Code), which generates a skeleton that already contains this line. One more thing: do not add <code>user-scalable=no</code> or <code>maximum-scale=1</code> to "lock" the size — they stop users from zooming, which hurts people with weak eyesight; Lighthouse (Chrome's page-audit tool, lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-5-thu-nghiem-kiem-tra">4.5</a>) also warns about it.</p></div>
<p><strong>Real scenario.</strong> Your SWP391 team submits a website for the lecturer to grade. The lecturer opens it on a phone and sees tiny text and a shrunk desktop layout. You open the code: the media queries are all there, but one line in <code>&lt;head&gt;</code> is missing. One line, and you lose the "responsive" marks.</p>

<h3>Part 2 — @media syntax, min-width vs max-width, and / comma</h3>
<p><strong>Analogy:</strong> "If it rains, take an umbrella." A media query is an <strong>if… then…</strong> sentence written for the browser: <em>if</em> the condition about the screen is true, <em>then</em> apply the CSS rules inside the braces. If the condition is false, those rules might as well not exist.</p>
<p>Vocabulary: <strong>media query</strong> (a condition asking about the screen or device), <strong>media type</strong> (<code>screen</code>, <code>print</code> or <code>all</code>), <strong>media feature</strong> (the property being asked about, such as <code>min-width</code>). The general form and some examples:</p>
<pre><code class="language-css">/* general form: @media &lt;type&gt; and (&lt;condition&gt;) { rules } */

@media (min-width: 600px) { .cards { gap: 24px; } }                     /* 600 and above */
@media (max-width: 599.98px) { .cards { gap: 8px; } }                   /* below 600 */
@media (min-width: 600px) and (max-width: 899.98px) { .cards { gap: 16px; } }   /* AND: the range 600–899.98 */
@media (max-width: 599.98px), (min-width: 900px) { .nav-note { display: none; } }  /* comma = OR */
@media (width &gt;= 600px) { .cards { gap: 24px; } }                       /* range syntax (Level 4) */
@media (600px &lt;= width &lt; 900px) { .cards { gap: 16px; } }
@media (prefers-reduced-motion: reduce) { .hieu-ung { animation: none; } }   /* user wants less motion */
@media print { nav { display: none; } }                                 /* when printing */</code></pre>
<p><strong><code>min-width</code> and <code>max-width</code> — read them correctly:</strong> <code>min-width: 600px</code> = "viewport width is <em>at least</em> 600px", so 600 and above. <code>max-width: 599.98px</code> = "<em>at most</em> 599.98px", so below 600. Both <strong>include the boundary value</strong> (≥ and ≤). Memory trick: <code>min-width</code> is "the <em>smallest</em> screen on which the rule still applies", not "the rule for small screens".</p>
<p><strong>Three more things that show up in exams: <code>not</code>, <code>only</code> and <code>orientation</code>.</strong> <code>not</code> negates the <em>whole</em> query; <code>only</code> always goes with a media type such as <code>screen</code> — the reason: a very old browser that does not understand media queries skips the whole block instead of wrongly applying the rules (modern browsers treat <code>only screen</code> like <code>screen</code>). <code>orientation: landscape</code> means the viewport is wider than tall (screen lying down), <code>portrait</code> means taller than or equal to its width (screen upright).</p>
<pre><code class="language-css">@media not print { .ads { display: block; } }                            /* everything EXCEPT printing */
@media only screen and (min-width: 600px) { .cards { gap: 24px; } }     /* only: very old browsers skip the block */
@media (orientation: landscape) { .hero { height: 50vh; } }              /* screen lying down */
@media (orientation: portrait) { .hero { height: 30vh; } }               /* screen upright */</code></pre>
<p>Note: <code>not</code> negates the whole query, so <code>@media not screen and (min-width: 600px)</code> means "NOT (screen AND width ≥ 600)", which is true for printing or for a screen below 600px.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">min-width: N</span><span class="lz-v">Rule applies when the viewport is ≥ N wide. Switches on as the screen <strong>grows</strong>. Used for mobile-first.</span></div>
  <div class="lz-layer"><span class="lz-k">max-width: N</span><span class="lz-v">Rule applies when the viewport is ≤ N wide. Switches off as the screen <strong>shrinks</strong>. Used for desktop-first.</span></div>
  <div class="lz-layer"><span class="lz-k">A and B</span><span class="lz-v">AND: both conditions must be true — for example the range 600 ≤ width ≤ 899.98.</span></div>
  <div class="lz-layer"><span class="lz-k">A, B</span><span class="lz-v">OR: commas separate branches; one true branch is enough. Newer syntax also has an <code>or</code> keyword inside parentheses, but the comma works everywhere.</span></div>
</div>
<p>To see it with your own eyes I wrote a small function that mimics how the browser evaluates a query (it only understands <code>min-width</code>, <code>max-width</code>, <code>and</code>, commas and the range form <code>width &gt;= …</code>). Run <code>node 11-bieu-thuc-media.mjs</code> to get a table: rows are queries, columns are the viewport widths we try.</p>
<div class="out">Bề rộng viewport:                                 375    599  599.5    600  899.5    900   1280
(min-width: 600px)                                  .      .      .   ĐÚNG   ĐÚNG   ĐÚNG   ĐÚNG
(max-width: 599px)                               ĐÚNG   ĐÚNG      .      .      .      .      .
(max-width: 599.98px)                            ĐÚNG   ĐÚNG   ĐÚNG      .      .      .      .
(width &lt; 600px)                                  ĐÚNG   ĐÚNG   ĐÚNG      .      .      .      .
(min-width: 600px) and (max-width: 899.98px)        .      .      .   ĐÚNG   ĐÚNG      .      .
(max-width: 599.98px), (min-width: 900px)        ĐÚNG   ĐÚNG   ĐÚNG      .      .   ĐÚNG   ĐÚNG</div>
<p><em>Reading this output (the program prints Vietnamese): <code>ĐÚNG</code> = true, a dot <code>.</code> = false. Rows are queries, columns are the viewport widths tried (px); the first label, <code>Bề rộng viewport</code>, means viewport width.</em></p>
<p>Read three places carefully: (1) at 600, <code>min-width: 600px</code> is true while every <code>max-width: 599…</code> is false ⇒ they do not overlap; (2) the "(max-width: 599px)" row at column 599.5 is <strong>false</strong>, and in a moment we will see that this is a gap; (3) the last row, two branches joined by a comma, is true at both ends and false in the middle.</p>
<p><strong>Range syntax.</strong> Media Queries Level 4 lets you write <code>(width &gt;= 600px)</code> or <code>(600px &lt;= width &lt; 900px)</code> like mathematics. Modern browsers understand both, and <code>(width &lt; 600px)</code> avoids the fractional-number bug below. Still, the MOOC 4 material and most real-world code use <code>min-width</code>/<code>max-width</code>, so you must read both styles fluently.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — the pair "max-width: 599px" + "min-width: 600px" has a gap.</strong> The viewport can be fractional (when the user zooms the browser in or out, or the screen has a fractional DPR). At 599.5px, <code>max-width: 599px</code> is false and <code>min-width: 600px</code> is false too ⇒ no rule applies and the layout falls back to the base style. How to avoid it: use only <code>min-width</code> (mobile-first) so rules chain without gaps; or, if you must pair them, use <code>max-width: 599.98px</code> or <code>(width &lt; 600px)</code>.</p></div>
<div class="out">--- Kiểm lỗi "hở" khi dùng số nguyên: max-width:599px kết hợp min-width:600px ---
w=599: nhóm điện thoại=true, nhóm máy tính=false → có luật áp dụng
w=599.5: nhóm điện thoại=false, nhóm máy tính=false → HỞ: không luật nào áp dụng
w=600: nhóm điện thoại=false, nhóm máy tính=true → có luật áp dụng</div>
<p><em>Reading this output (the program prints Vietnamese): <code>Kiểm lỗi "hở"</code> = gap check when using whole numbers; <code>nhóm điện thoại</code> = phone group; <code>nhóm máy tính</code> = computer group; <code>có luật áp dụng</code> = a rule applies; <code>HỞ</code> = GAP: <code>không luật nào áp dụng</code> = no rule applies.</em></p>
<p>The opposite problem, an <strong>overlap</strong>, happens when you write <code>max-width: 768px</code> for phones and <code>min-width: 768px</code> for computers: at exactly 768px both are true and the rule written later wins (ordering is Part 3).</p>
<div class="out">--- Kiểm lỗi "chồng": max-width:768px và min-width:768px ---
w=768: max-width:768px=true, min-width:768px=true → cả hai cùng đúng, luật đứng sau thắng</div>
<p><em>Reading this output (the program prints Vietnamese): <code>Kiểm lỗi "chồng"</code> = overlap check; <code>cả hai cùng đúng</code> = both are true, and <code>luật đứng sau thắng</code> = the rule written later wins.</em></p>
<p><strong>A few "deeper" details worth knowing:</strong></p>
<ul>
<li><strong>The measurement includes the scrollbar.</strong> By the specification, <code>width</code> in a media query is the viewport width <em>including the vertical scrollbar</em>, so if the page has a scrollbar taking a few px, the real content area is narrower than the number you compare.</li>
<li><strong>A media query does not raise priority.</strong> A rule inside <code>@media</code> has the same specificity as outside it; who wins is still decided by lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-cascade">2.3</a> (specificity, then order).</li>
<li><strong>Not only for width.</strong> For example: <code>orientation</code> (<code>landscape</code>/<code>portrait</code>), <code>prefers-color-scheme: dark</code> (the user picked dark mode), <code>prefers-reduced-motion: reduce</code> (the user wants less movement), <code>hover: hover</code> and <code>pointer: coarse</code> (a mouse versus a finger on a touch screen), and <code>print</code> (when printing).</li>
<li><strong>It also works on link tags:</strong> <code>&lt;link rel="stylesheet" href="in.css" media="print"&gt;</code> applies that CSS file only when printing.</li>
</ul>
<div class="callout ok"><p><strong>Advanced, fine to read later.</strong></p>
<ul>
<li><strong>The <code>em</code> unit in a media query</strong> does not follow any element's font; it follows the browser's default font size. A worked number: with the default 16px, <code>min-width: 40em</code> = 40 × 16 = <strong>640px</strong>; your CSS setting <code>html { font-size: 20px }</code> does not change it. But if the user raises the default font size in browser settings to 20px, that threshold becomes 800px. That is why some teams write thresholds in <code>em</code>: the layout makes room for larger text.</li>
<li><strong><code>window.matchMedia(...)</code></strong> asks a media query from JavaScript (see step 9) — use it when you need to change behaviour, not just styling. The <code>change</code> event fires only when <em>the answer changes</em>, which is lighter than listening to <code>resize</code> constantly (the same idea as in lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-8-su-kien">3.8</a>).</li>
</ul></div>

<h3>Part 3 — Mobile-first or desktop-first</h3>
<p><strong>Analogy:</strong> packing luggage. <strong>Mobile-first</strong> starts with the smallest backpack and adds things when there is more room. <strong>Desktop-first</strong> starts with the big suitcase and takes things out when space gets tight. Both end up at the same result, but the way of thinking and the amount of code differ.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 3 — from 900px</span><span class="lz-v">Add: 3 columns. Write only what CHANGES compared with the layer below.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 — from 600px</span><span class="lz-v">Add: 2 columns.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 1 — base rules, no @media</span><span class="lz-v">The layout for the smallest screen: 1 column. Every screen gets it.</span></div>
</div>
<p>Two ways to write the same idea "1 → 2 → 3 columns":</p>
<pre><code class="language-css">/* MOBILE-FIRST: base = small screen; each @media ADDS */
.cards { grid-template-columns: 1fr; }
@media (min-width: 600px) { .cards { grid-template-columns: repeat(2, 1fr); } }
@media (min-width: 900px) { .cards { grid-template-columns: repeat(3, 1fr); } }</code></pre>
<pre><code class="language-css">/* DESKTOP-FIRST: base = large screen; each @media REMOVES */
.cards { grid-template-columns: repeat(3, 1fr); }
@media (max-width: 899.98px) { .cards { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 599.98px) { .cards { grid-template-columns: 1fr; } }</code></pre>
<table>
<thead><tr><th></th><th>Mobile-first (<code>min-width</code>)</th><th>Desktop-first (<code>max-width</code>)</th></tr></thead>
<tbody>
<tr><td>Base rules are for</td><td>The smallest screen</td><td>The largest screen</td></tr>
<tr><td>What each @media does</td><td>ADDS as the screen grows</td><td>REMOVES as the screen shrinks</td></tr>
<tr><td>Often seen in</td><td>New projects, Bootstrap, Tailwind (default)</td><td>Old code, internal tools used only on computers</td></tr>
<tr><td>Risk</td><td>Almost no gaps between thresholds</td><td>Fractional-number gaps if you use 899 / 900 (the Part 2 trap); you must remember to override each property</td></tr>
</tbody></table>
<p>My recommendation: <strong>mobile-first, using only <code>min-width</code></strong>. Reasons: the base rules are simplest so less has to be overridden; there are no gaps between thresholds; and it forces you to decide "what is the most important content" before there is room to spare. Even Google's gradual move to indexing the mobile version of pages (<em>mobile-first indexing</em>) shows that for many sites the mobile version is the "main" one. Desktop-first is not wrong — but pick one style for the whole project and do not mix.</p>
<p>Quick recall for multiple-choice: <strong>mobile-first = <code>min-width</code>; desktop-first = <code>max-width</code></strong>. When you need a rule for the middle range only (for example tablets only), join two thresholds with <code>and</code>:</p>
<pre><code class="language-css">@media (min-width: 600px) and (max-width: 899.98px) { .cards { gap: 16px; } }   /* only when 600 &lt;= width &lt;= 899.98 */</code></pre>
<h4>The order of @media blocks matters too</h4>
<p>Because a media query does not raise priority, when a base rule and a rule inside @media have the same specificity, <strong>the later one wins</strong>. Writing the @media block <em>before</em> the base rule is a classic mistake:</p>
<pre><code class="language-css">/* WRONG: @media placed BEFORE the base rule */
@media (min-width: 900px) {
  .cards { grid-template-columns: repeat(3, 1fr); }
}
.cards { display: grid; gap: 16px; grid-template-columns: 1fr; }   /* same specificity, written later ⇒ wins */</code></pre>
<p>Demo page 07 is exactly this code. Measured in Chrome at six widths, including 1280px: <strong>always one column</strong>, even though <code>min-width: 900px</code> is true.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — an @media placed before the base rule is overridden by it.</strong> Symptom: in the DevTools Styles tab the rule inside @media is struck through although the condition is true. How to avoid it: follow the convention "base rule first, @media after, small thresholds before large" (mobile-first) or "large thresholds first, small after" (desktop-first). Put <code>min-width: 900px</code> and then <code>min-width: 600px</code>: at 1000px both are true, the 600 block comes later and wins ⇒ only two columns, and three columns never appear.</p></div>

<h3>Part 4 — Choosing breakpoints from the content</h3>
<p>A <strong>breakpoint</strong> (the width at which you change the layout) is often chosen by device name: "iPhone is 375, iPad is 768, laptop is 1024". That approach breaks, because new devices appear every year and users also drag the browser window to every width. <strong>Analogy:</strong> tailoring a shirt to the wearer's measurements, not to the "size" printed on a label: you measure the content, then put the threshold exactly where the content starts to look bad.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Start from the narrowest</div><div class="lz-nsub">Open DevTools and drag the viewport to about 320–375px. The 1-column layout must already be readable.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Widen gradually</div><div class="lz-nsub">Stop when lines of text become too long to read, or the empty space beside the content is wasteful.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Write down that number, add @media</div><div class="lz-nsub">Change the layout at exactly that point. Repeat until you reach the widest size.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Keep the thresholds few</div><div class="lz-nsub">Usually 2–3 thresholds are enough for the whole site; every extra one is one more state to test.</div></div></div>
</div>
<p>For a grid of cards you can even work the threshold out with arithmetic: if each card needs <strong>at least 280px</strong> to be easy to read, the gap between cards is 16px and the page margin is 16px on each side, then <em>n</em> cards side by side need a viewport of at least <code>2 × margin + n × 280 + (n − 1) × gap</code>. The function in <code>12-tinh-breakpoint.mjs</code>:</p>
<div class="out">Thẻ tối thiểu 280px, khe 16px, lề mỗi bên 16px
số cột | mốc tính ra | mốc "tròn" hay dùng | rộng thẻ nếu dùng mốc tròn
     2 |         608 |                 600 | 276.00px (&lt; 280: thẻ hẹp hơn dự định)
     3 |         904 |                 900 | 278.67px (&lt; 280: thẻ hẹp hơn dự định)
     4 |        1200 |                1200 | 280.00px (đủ)</div>
<p><em>Reading this output (the program prints Vietnamese): The first line says: minimum card 280px, gap 16px, margin 16px each side. Columns: number of columns | computed threshold | familiar round threshold | card width if the round threshold is used; <code>thẻ hẹp hơn dự định</code> = card narrower than intended; <code>đủ</code> = enough.</em></p>
<p>The familiar round numbers (600, 900) make the cards slightly narrower than intended; not a disaster, but it shows that "round thresholds" are a habit, not a law. Change the content (a bigger image ⇒ cards at least 320px wide) and the thresholds move:</p>
<div class="out">Đổi nội dung: thẻ tối thiểu 320px (có ảnh to hơn) thì mốc dời đi:
  2 cột bắt đầu từ 688px
  3 cột bắt đầu từ 1024px</div>
<p><em>Reading this output (the program prints Vietnamese): the first line says: change the content to a minimum card of 320px (a bigger image) and the thresholds shift; then <code>2 cột bắt đầu từ 688px</code> = 2 columns start at 688px, and the next line likewise = 3 columns start at 1024px.</em></p>
<p>Verify with real Chrome using page 08 (thresholds 608/904/1200): measure right on both sides of each threshold.</p>
<div class="out">## 08-breakpoint-noi-dung.html   (bề rộng | số cột | rộng 1 thẻ px | nhãn)
607 | 1 | 575 | Mốc tính từ nội dung: 608 / 904 / 1200
608 | 2 | 280 | Mốc tính từ nội dung: 608 / 904 / 1200
903 | 2 | 427.5 | Mốc tính từ nội dung: 608 / 904 / 1200
904 | 3 | 280 | Mốc tính từ nội dung: 608 / 904 / 1200
1199 | 3 | 378.33 | Mốc tính từ nội dung: 608 / 904 / 1200
1200 | 4 | 280 | Mốc tính từ nội dung: 608 / 904 / 1200</div>
<p><em>Reading this output (the program prints Vietnamese): the label <code>Mốc tính từ nội dung</code> = thresholds computed from the content (608 / 904 / 1200); the other columns are viewport width | columns | card width in px.</em></p>
<p>Exactly as calculated: at 607px there is still 1 column, at 608px it becomes 2 columns with each card exactly 280px wide; at 904px it becomes 3 columns (280px); at 1200px 4 columns (280px). Calculate first, measure after — when the two agree, you know you really understand.</p>
<table>
<thead><tr><th>Framework</th><th>Default <code>min-width</code> thresholds (px)</th></tr></thead>
<tbody>
<tr><td>Bootstrap 5</td><td>576 · 768 · 992 · 1200 · 1400</td></tr>
<tr><td>Tailwind CSS</td><td>640 · 768 · 1024 · 1280 · 1536</td></tr>
</tbody></table>
<p>If your project uses a framework, use its thresholds (lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-4-bootstrap">4.4</a>) so the whole team shares one "language"; if you write your own CSS, set thresholds from your own content and gather them into 2–3 numbers shared across the project.</p>

<h3>Part 5 — A 1 → 2 → 3 column layout with Grid and with Flex</h3>
<p>Both examples use the same HTML: six cards inside a <code>.cards</code> container (see step 1 to get all the files).</p>
<pre><code class="language-html">&lt;div class="wrap"&gt;
  &lt;div class="cards"&gt;
    &lt;div class="card"&gt;&lt;h3&gt;Workshop Git&lt;/h3&gt;&lt;p&gt;Wednesday, 18:00 — Lab room.&lt;/p&gt;&lt;/div&gt;
    &lt;div class="card"&gt;&lt;h3&gt;Hackathon&lt;/h3&gt;&lt;p&gt;Weekend — register as a team.&lt;/p&gt;&lt;/div&gt;
    &lt;!-- … 4 more cards, 6 in total --&gt;
  &lt;/div&gt;
&lt;/div&gt;</code></pre>
<p><strong>With Grid</strong> (lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-11-grid">2.11</a>) — change exactly one property per threshold:</p>
<pre><code class="language-css">* { box-sizing: border-box; }
.wrap { max-width: 1100px; margin: 0 auto; padding: 16px; }
.cards { display: grid; gap: 16px; grid-template-columns: 1fr; }   /* 1 column */
@media (min-width: 600px) {
  .cards { grid-template-columns: repeat(2, 1fr); }                /* 2 columns */
}
@media (min-width: 900px) {
  .cards { grid-template-columns: repeat(3, 1fr); }                /* 3 columns */
}</code></pre>
<p>Measured in Chrome at six widths (<code>node 10-do-chrome.mjs</code>): the first column is the width of the iframe holding the page, the second is the number of columns, the third is the width of one card (px). The page is at most 1100px wide, so at 1280 each card is 345.33 wide:</p>
<div class="out">## 03-ba-cot.html   (bề rộng iframe | số cột | rộng 1 thẻ px | nhãn)
375 | 1 | 343 | Mặc định: 1 cột
599 | 1 | 567 | Mặc định: 1 cột
600 | 2 | 276 | Từ 600px: 2 cột
899 | 2 | 425.5 | Từ 600px: 2 cột
900 | 3 | 278.66 | Từ 900px: 3 cột
1280 | 3 | 345.33 | Từ 900px: 3 cột</div>
<p><em>Reading this output (the program prints Vietnamese): columns are viewport width | number of columns | width of one card in px | label; <code>Mặc định</code> = default, <code>Từ 600px</code> = from 600px, <code>Từ 900px</code> = from 900px, <code>cột</code> = column(s).</em></p>
<p><strong>With Flex</strong> (lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-10-flexbox">2.10</a>) — use <code>flex-wrap: wrap</code> and change each card's <code>flex-basis</code>. The <code>gap</code> has to be subtracted, so you need <code>calc()</code>:</p>
<pre><code class="language-css">.cards { display: flex; flex-wrap: wrap; gap: 16px; }
.card { flex: 0 0 100%; }                                /* default: one card per row */
@media (min-width: 600px) {
  .card { flex-basis: calc((100% - 16px) / 2); }         /* subtract 1 gap, then divide by 2 */
}
@media (min-width: 900px) {
  .card { flex-basis: calc((100% - 32px) / 3); }         /* subtract 2 gaps, then divide by 3 */
}</code></pre>
<div class="out">## 04-flex-ba-cot.html   (bề rộng iframe | số cột | rộng 1 thẻ px | nhãn)
375 | 1 | 343 | Mặc định: 1 cột
599 | 1 | 567 | Mặc định: 1 cột
600 | 2 | 276 | Từ 600px: 2 cột
899 | 2 | 425.5 | Từ 600px: 2 cột
900 | 3 | 278.66 | Từ 900px: 3 cột
1280 | 3 | 345.33 | Từ 900px: 3 cột</div>
<p><em>Reading this output (the program prints Vietnamese): same columns as above (viewport width | columns | card width in px | label); <code>Mặc định</code> = default, <code>Từ 600px</code> = from 600px, <code>Từ 900px</code> = from 900px, <code>cột</code> = column(s).</em></p>
<p>The result is identical to Grid. So which to choose? For a grid of equal cards, <strong>Grid is shorter</strong>: you say "how many columns" and forget about dividing the gaps. Flex helps when the cards are <em>not</em> the same size, or when you want the last row centred. </p>
<p><strong>When do you still need a media query?</strong> If you only "change the number of columns", Grid already has <code>repeat(auto-fit, minmax(…, 1fr))</code>, which adapts with no @media (lesson 2.11). You need a media query when you change the <em>structure</em>: a menu going from a vertical column to a horizontal row, showing or hiding a sidebar, reordering blocks.</p>
<pre><code class="language-css">.menu { display: flex; flex-direction: column; gap: 8px; }   /* phone: vertical menu */
@media (min-width: 768px) {
  .menu { flex-direction: row; gap: 24px; }                 /* wide screen: horizontal menu */
}</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — hiding with CSS does not hide from users.</strong> <code>display: none</code> inside a media query only hides things from the eye: the content is still downloaded and anyone who presses F12 sees it. If you "hide" an admin's Delete button or sensitive data on phones with @media, an attacker can still read it. Security lives on the server (permission checks in Express), not in CSS.</p></div>

<h3>Part 6 — DevTools device mode: see it, measure it</h3>
<p><strong>DevTools</strong> (the developer tools built into the browser) has a <strong>device mode</strong>: you <strong>emulate</strong> a phone screen right on your computer. In Chrome and Edge:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Open DevTools</div><div class="lz-nsub">F12 (Windows) or Cmd + Option + I (Mac); or right-click ⇒ Inspect.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Turn on the device toolbar</div><div class="lz-nsub">Ctrl + Shift + M (Windows) or Cmd + Shift + M (Mac); or click the phone-and-tablet icon at the top left of DevTools.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Pick Responsive or a device</div><div class="lz-nsub">The top-left box: "Responsive" lets you type any width; choosing a device name emulates both its size and its touch behaviour.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Type width × height, rotate, change DPR</div><div class="lz-nsub">The two number boxes in the middle; the rotate button swaps landscape/portrait; the ⋮ menu has more options such as showing rulers and the media query bars.</div></div></div>
</div>
<p>A few tips: <strong>(1)</strong> the ⋮ menu of the device toolbar has an item that shows <em>media query bars</em> above the viewport, matching the <code>@media</code> blocks in your CSS, which you can click to jump to a threshold (the item name may differ slightly between Chrome versions); <strong>(2)</strong> when you try "missing viewport" (step 5), pick a <em>specific device name</em> instead of "Responsive" to emulate a mobile browser properly; <strong>(3)</strong> Firefox has an equivalent called <em>Responsive Design Mode</em> (Ctrl + Shift + M on Windows, Cmd + Option + M on Mac).</p>
<div class="callout warn"><p><strong>Emulation is not a real device.</strong> Device mode simulates width, DPR and touch, but it cannot simulate chip speed, a collapsing address bar, an on-screen keyboard covering the page, or the way Safari on iPhone behaves in its own ways. Before submitting or deploying, open the page on at least one real phone.</p></div>

<h3>Run it step by step</h3>
<p>You do everything on your own machine, Mac or Windows, with only VS Code and Chrome (or Edge). Create a folder <code>wed201c-4-2</code>; save each step as a file <code>NN-name.html</code>. The finished files are already in the folder <code>chay/wed201c-d4-2-media-query/</code> for comparison.</p>
<h4>Step 1 — A skeleton with the viewport tag and one column (<code>01-mot-cot.html</code>)</h4>
<p>Type the HTML skeleton from Part 1 (with the viewport tag; in VS Code you type <code>!</code> then Tab — that is <strong>Emmet</strong>, a built-in shorthand that generates the HTML skeleton), add six <code>.card</code> elements inside <code>.cards</code> (as in Part 5) and this CSS: <code>.cards { display: grid; gap: 16px; grid-template-columns: 1fr; }</code>. Open it with <strong>Live Server</strong> (a VS Code extension that opens the page through a local server and reloads it every time you save) or double-click the file. <strong>Open DevTools ⇒ device mode, set Responsive to 375px.</strong> You will see: six cards stacked vertically, each 343px wide (375 minus 16 on each side); widen to 1280px and it is still one column — there is no media query yet.</p>
<h4>Step 2 — Add the 600px threshold (<code>02-hai-cot.html</code>)</h4>
<p>Add <code>@media (min-width: 600px) { .cards { grid-template-columns: repeat(2, 1fr); } }</code> <em>after</em> the base rule. Drag the viewport from 599 to 600: <strong>exactly at 600 the cards jump to two columns</strong> (real measurement at 600px: each card is 276px). The label line at the top changes along with it, because the demo page itself uses a media query to change that label.</p>
<h4>Step 3 — Add the 900px threshold: the 1 → 2 → 3 layout (<code>03-ba-cot.html</code>)</h4>
<p>Add a second block <code>@media (min-width: 900px)</code> with <code>repeat(3, 1fr)</code>. In DevTools, select the <code>.cards</code> element in the Elements tab and click the <strong>grid</strong> badge next to it: Chrome draws the grid lines over the page. The Styles tab shows which @media block is active and which is struck through.</p>
<h4>Step 4 — Redo it with Flex (<code>04-flex-ba-cot.html</code>)</h4>
<p>Replace Grid with Flex as in Part 5. Look at the <strong>Computed</strong> tab of one card: <code>flex-basis</code> changes <code>100%</code> → <code>calc((100% - 16px) / 2)</code> → <code>calc((100% - 32px) / 3)</code> as you pass 600 and then 900.</p>
<h4>Step 5 — Delete the viewport tag to see the bug (<code>05-khong-viewport.html</code>)</h4>
<p>Remove the meta viewport line from file 03. In device mode, <strong>choose a phone name</strong> from the list and reload. You should see: the whole page shrunk, very small text, and the label reporting the 900px, 3-column state (because the fake layout viewport is wider). Put the meta line back and reload: one column, large readable text. (I could not verify this picture in the authoring environment because headless Chrome does not emulate a mobile browser; if your machine shows no difference, try another device name, or open the page on a real phone.)</p>
<h4>Step 6 — Desktop-first (<code>06-desktop-first.html</code>)</h4>
<p>The base rule gives three columns, then <code>max-width: 899.98px</code> leaves two, <code>max-width: 599.98px</code> leaves one. Drag back and forth across 599/600 and 899/900 — the measurements match mobile-first:</p>
<div class="out">## 06-desktop-first.html   (bề rộng iframe | số cột | rộng 1 thẻ px | nhãn)
375 | 1 | 343 | Dưới 600px: 1 cột
599 | 1 | 567 | Dưới 600px: 1 cột
600 | 2 | 276 | Dưới 900px: 2 cột
899 | 2 | 425.5 | Dưới 900px: 2 cột
900 | 3 | 278.66 | Mặc định: 3 cột
1280 | 3 | 345.33 | Mặc định: 3 cột</div>
<p><em>Reading this output (the program prints Vietnamese): columns are viewport width | number of columns | width of one card in px | label; <code>Dưới 600px</code> = below 600px, <code>Dưới 900px</code> = below 900px, <code>Mặc định</code> = default, <code>cột</code> = column(s).</em></p>
<h4>Step 7 — Deliberately put it in the wrong order (<code>07-sai-thu-tu.html</code>)</h4>
<p>Put the <code>@media (min-width: 900px)</code> block <em>before</em> the base rule. Open DevTools at 1280px, Styles tab: the @media block is struck through. Real measurements:</p>
<div class="out">## 07-sai-thu-tu.html   (bề rộng iframe | số cột | rộng 1 thẻ px | nhãn)
375 | 1 | 343 | Luật gốc đè khối @media: luôn 1 cột
599 | 1 | 567 | Luật gốc đè khối @media: luôn 1 cột
600 | 1 | 568 | Luật gốc đè khối @media: luôn 1 cột
899 | 1 | 867 | Luật gốc đè khối @media: luôn 1 cột
900 | 1 | 868 | Luật gốc đè khối @media: luôn 1 cột
1280 | 1 | 1068 | Luật gốc đè khối @media: luôn 1 cột</div>
<p><em>Reading this output (the program prints Vietnamese): columns are viewport width | number of columns | width of one card in px | label; <code>Luật gốc đè khối @media</code> = the base rule overrides the @media block, and <code>luôn 1 cột</code> = always 1 column.</em></p>
<h4>Step 8 — Work out thresholds from content (<code>08-breakpoint-noi-dung.html</code>)</h4>
<p>Run <code>node 12-tinh-breakpoint.mjs</code> (result in Part 4), put 608/904/1200 into the CSS, then measure as before with <code>node 10-do-chrome.mjs</code>. Change the minimum card width to 320px and watch the thresholds move according to the formula.</p>
<h4>Step 9 — Ask a media query from JavaScript (<code>09-matchmedia.html</code>)</h4>
<p>The page contains the code below. Drag the viewport or switch your operating system to dark mode and watch the "true?" column change (the page runs only in the browser, so there is no output here):</p>
<pre><code class="language-javascript">const q = window.matchMedia('(min-width: 900px)');
console.log(q.matches);                       // true if the viewport is &gt;= 900px right now
q.addEventListener('change', (e) =&gt; {         // runs only when the answer CHANGES
  console.log(e.matches ? '3 columns' : 'fewer columns');
});</code></pre>
<h4>Step 10 — Quickly check the whole folder with Node</h4>
<p>Check which files forgot the viewport tag, which use <code>min-width</code> and which use <code>max-width</code>:</p>
<pre><code class="language-bash">cd chay/wed201c-d4-2-media-query
node 13-kiem-html.mjs</code></pre>
<div class="out">tệp                           viewport  chữ-@media  min-width  max-width
01-mot-cot.html               có        0          0          0
02-hai-cot.html               có        2          2          0
03-ba-cot.html                có        4          4          0
04-flex-ba-cot.html           có        4          4          0
05-khong-viewport.html        THIẾU     4          4          0
06-desktop-first.html         có        4          0          4
07-sai-thu-tu.html            có        3          1          0
08-breakpoint-noi-dung.html   có        3          3          0
09-matchmedia.html            có        0          0          0</div>
<p><em>Reading this output (the program prints Vietnamese): columns are file | viewport tag (<code>có</code> = present, <code>THIẾU</code> = MISSING) | count of the text "@media" | count of <code>min-width</code> | count of <code>max-width</code>.</em></p>
<p>The <code>05-khong-viewport.html</code> row reporting THIẾU (missing) is intended; the <code>@media</code> column counts every occurrence of the text "@media", including in comments and labels, so it can be larger than the number of real blocks.</p>

<h3>Attackers and real incidents</h3>
<ul>
<li><strong>Google "Mobilegeddon" (21 April 2015).</strong> Google announced that from that date, a page being <em>mobile-friendly</em> was a ranking signal in mobile search results. Pages that were not mobile-friendly (missing viewport is part of that) could rank lower on mobile. The practical lesson: responsive design is not only about looks, it affects whether people find your page (you can learn SEO in the course <a href="/courses/seo-analytics">SEO &amp; Analytics for the Web</a>).</li>
<li><strong>"Hidden on mobile" is not security.</strong> Already said in Part 5: content hidden with <code>display: none</code> is still in the HTML that was sent. Defence: check permissions on the server; never send sensitive data to the client and hope CSS hides it.</li>
<li><strong>Media queries leak information about you.</strong> Conditional CSS can make the browser request different resources depending on screen size, dark mode or touch, so these signals are part of the "browser fingerprint" that can be used for tracking. You do nothing about this in your own code; just know it, so you are not surprised when you read about web privacy.</li>
</ul>

<h3>🎯 What the exam asks</h3>
<p>The TE (60 multiple-choice questions, 60 minutes) often asks property names, syntax and "what does the result look like". I have not verified how deeply the real exam covers responsive design, so these are 8 questions in the exam style that I wrote myself (not copied from the real exam), with answers and reasons.</p>
<p><strong>Question 1.</strong> A page has no viewport meta tag, and its CSS has <code>@media (min-width: 768px) { … 3-column layout … }</code>. You open it on a phone. What do you see?<br><strong>Answer: the desktop 3-column layout, shrunk to fit the screen.</strong> Without the tag, a mobile browser uses a fake desktop-sized layout viewport, so <code>min-width: 768px</code> is true. The tempting but WRONG option: "one column because a phone is narrow" — the browser has not been told the real width.</p>
<p><strong>Question 2.</strong> Which query is true for a viewport <em>exactly</em> 768px wide? (a) <code>(min-width: 768px)</code> (b) <code>(max-width: 767px)</code> (c) <code>(min-width: 769px)</code> (d) <code>(max-width: 767.98px)</code><br><strong>Answer: (a).</strong> <code>min-width</code> includes the boundary (≥). (b) and (d) are true only below 768; (c) demands at least 769.</p>
<p><strong>Question 3.</strong> Two blocks: <code>@media (min-width: 900px) { … 3 columns }</code> then <code>@media (min-width: 600px) { … 2 columns }</code> (both after the base rule). How many columns do you see at 1000px?<br><strong>Answer: 2 columns.</strong> Both queries are true, the specificity is equal, so the block written later (600px) wins. Mobile-first must order small thresholds first, large after.</p>
<p><strong>Question 4.</strong> When does <code>@media screen and (min-width: 600px), print { … }</code> apply?<br><strong>Answer:</strong> when the screen is at least 600px wide, <em>or</em> when printing (comma = OR). Wrong if you think both conditions must be true — that is the job of <code>and</code>.</p>
<p><strong>Question 5.</strong> Which line is the standard viewport tag? (a) <code>&lt;meta name="viewpoint" content="width=device-width"&gt;</code> (b) <code>&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;</code> (c) <code>&lt;meta viewport="device-width"&gt;</code> (d) <code>&lt;viewport width="device-width"&gt;</code><br><strong>Answer: (b).</strong> (a) has the typo "viewpoint" and the browser ignores it; (c) and (d) are not meta syntax.</p>
<p><strong>Question 6 (read the code, choose the answer).</strong> Here is mobile-first code. At viewport widths of 899px, 900px and 600px, how many columns are there?</p>
<pre><code class="language-css">.cards { display: grid; grid-template-columns: 1fr; }
@media (min-width: 600px) { .cards { grid-template-columns: repeat(2, 1fr); } }
@media (min-width: 900px) { .cards { grid-template-columns: repeat(3, 1fr); } }</code></pre>
<p><strong>Answer: 2 / 3 / 2.</strong> At 899px: <code>min-width: 600px</code> is true, <code>min-width: 900px</code> is false ⇒ 2 columns. At 900px: both are true and the later block wins ⇒ 3 columns (the 900 boundary is included). At 600px: only the 600 block is true ⇒ 2 columns. Method: for each width, cross out every <code>min-width</code> larger than it, then take the remaining block written last.</p>
<p><strong>Question 7.</strong> Which style uses <code>max-width</code> as its main condition? (a) mobile-first (b) desktop-first (c) both the same (d) neither<br><strong>Answer: (b).</strong> Mobile-first = <code>min-width</code> (add as the screen grows); desktop-first = <code>max-width</code> (remove as the screen shrinks). Option (a) is tempting because many people misremember "mobile" ⇒ "max".</p>
<p><strong>Question 8.</strong> Here is the code below. At 599px, 600px, 899.5px and 900px, is the <code>.box</code> background gold?</p>
<pre><code class="language-css">@media (min-width: 600px) and (max-width: 899.98px) { .box { background: gold; } }</code></pre>
<p><strong>Answer: no / yes / yes / no.</strong> <code>and</code> needs both conditions true: the range 600 ≤ width ≤ 899.98. 599 is below 600 ⇒ no; 600 touches the lower boundary ⇒ yes; 899.5 is inside the range ⇒ yes; 900 is above 899.98 ⇒ no.</p>
<p><strong>PE form (a commonly seen form — prepare in this direction):</strong> you get a picture of the page on a computer (3 columns of cards) and a picture on a phone (1 column), and must build an HTML/CSS page that matches both. A reference skeleton:</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Events page&lt;/title&gt;
  &lt;link rel="stylesheet" href="style.css"&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;main class="cards"&gt; &lt;!-- .card elements go here --&gt; &lt;/main&gt;
&lt;/body&gt;
&lt;/html&gt;

/* style.css */
* { box-sizing: border-box; }
.cards { display: grid; gap: 16px; padding: 16px; grid-template-columns: 1fr; }
@media (min-width: 600px) { .cards { grid-template-columns: repeat(2, 1fr); } }
@media (min-width: 900px) { .cards { grid-template-columns: repeat(3, 1fr); } }</code></pre>
<p>Self-check list: (1) the viewport tag is in <code>&lt;head&gt;</code>; (2) the base rule is the phone layout, @media uses <code>min-width</code> and orders small thresholds first; (3) drag the viewport from 320px to 1400px with no horizontal scrollbar; (4) save under exactly the file name the task requires (common ways to lose marks: wrong paths, forgetting the viewport tag, submitting the wrong file).</p>

<h3>How companies do it</h3>
<ul>
<li><strong>Mobile-first, a few shared thresholds.</strong> The team agrees on 2–3 thresholds (or uses Bootstrap/Tailwind's) and writes them in the conventions; nobody invents an extra 827px.</li>
<li><strong>Test at your customers' real widths.</strong> Not only "phone" and "laptop": also in between, especially around the thresholds (599/600, 899/900), because bugs hide right at the boundary.</li>
<li><strong>Test on a real phone</strong> at least once before sign-off. Device mode is a fast way to iterate; it cannot replace a real device.</li>
<li><strong>Name thresholds (such as <code>md</code>, <code>lg</code>) with a tool outside plain CSS</strong> — for example Sass (a tool for writing CSS with variables, which is compiled to ordinary CSS), or a framework such as Bootstrap/Tailwind — so changing one place changes the whole project. A tool is needed because plain CSS variables (<code>var(--md)</code>, officially <em>custom properties</em>) <strong>cannot be used inside an <code>@media</code> condition</strong>: <code>@media (min-width: var(--md))</code> does not work. The tool substitutes the number before the browser ever sees the CSS. This course does not teach Sass; you only need to know the reason.</li>
<li><strong>Prefer sizing that needs no thresholds</strong> (<code>auto-fit</code>, <code>clamp()</code>, lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">4.3</a>) and use @media only when the structure really has to change — fewer thresholds means fewer bugs.</li>
<li><strong>SWP391 project / OJT.</strong> Assign one person to review "responsive" before each demo: turn on device mode at 375, 768 and 1280, and paste screenshots into the report. You use Node/Express on the backend, but the server does not know how many px wide the visitor is — responsive design is the browser's HTML/CSS job. Try opening cuongthai.com, press F12, turn on device mode and drag narrower: see which parts of the interface change, and around which width.</li>
</ul>

<h3>What the interviewer will ask</h3>
<ol>
<li><strong>"What is the viewport tag for? What if it is missing?"</strong> — Answer: it tells the mobile browser to use the device's real width as the layout viewport. Without it the browser fakes a desktop-sized width and shrinks the page, so width-based media queries do not behave as expected; use it with <code>initial-scale=1</code> and do not lock zooming.</li>
<li><strong>"How does mobile-first differ from desktop-first, and which do you pick?"</strong> — Answer: mobile-first makes the phone layout the base rule and uses <code>min-width</code> to add; desktop-first is the reverse with <code>max-width</code>. I pick mobile-first because there is less overriding, no gaps between thresholds, and it forces me to prioritise the main content.</li>
<li><strong>"What do you base your breakpoints on?"</strong> — Answer: on the content, not on device names: drag from narrow to wide and set the threshold where the layout starts to look bad; for a card grid it can be computed as <code>2 × margin + n × minimum size + (n − 1) × gap</code>; keep thresholds few and agreed across the team.</li>
</ol>

<h3>Links with other courses</h3>
<p>You may already have met this foundation in the Web Foundations course: <a href="/courses/web-foundations/learn?lessonSlug=wf-3-5-responsive">Web Foundations lesson 3.5 — Responsive design</a>; this lesson follows the WED201c exam and has real measurements for every threshold. Layout foundations: <a href="/courses/web-foundations/learn?lessonSlug=wf-3-3-flexbox">lesson 3.3 — Flexbox</a> and <a href="/courses/web-foundations/learn?lessonSlug=wf-3-4-css-grid">lesson 3.4 — CSS Grid</a>. To learn how professional interfaces are made in depth: the course <a href="/courses/ux-ui-for-developers">UX/UI for Developers</a>. Later, the <code>md:</code> and <code>lg:</code> prefixes of <a href="/courses/tailwind-css">Tailwind CSS</a> are exactly the <code>@media (min-width: …)</code> blocks you just learned. Practise multiple choice in the <a href="/exam?course=WED201c">WED201c exam room</a>. Next: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">4.3 — Fluid images, responsive typography and modern sizing</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create a folder <code>wed201c-4-2</code>. Retype <strong>page 03</strong> (Grid, three columns). Open device mode and write on paper the number of columns at 375, 599, 600, 899, 900, 1280 — predict before you look.</li>
<li>Change the content to the project topic you chose in lesson 0.4 (a shop name, a club, a portfolio…). Give each card a minimum width of 300px; compute the 2-column and 3-column thresholds with the formula (keep margin and gap at 16px), edit the CSS, then measure right on both sides of each threshold.</li>
<li>Delete the viewport line, choose a phone name in device mode, reload and describe in one sentence what you see. Put the line back.</li>
<li>Swap the order of the two @media blocks in page 03 (900 first, 600 after). Predict the number of columns at 1000px, check with DevTools, then fix it.</li>
</ol>
<p><strong>Done when:</strong> the column table you wrote in step 1 matches <code>1, 1, 2, 2, 3, 3</code>; the thresholds you computed in step 2 match the measured card width (exactly 300px at each threshold); and you can explain why step 4 gives a different result.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Viewport</span><span class="v">The area the browser uses to display the page; media queries compare its width.</span></div>
<div class="kv"><span class="k">Media query</span><span class="v">An <code>@media</code> condition asking about the screen or device; when true, the rules inside apply.</span></div>
<div class="kv"><span class="k">Breakpoint</span><span class="v">The width at which the layout changes, for example 600px or 900px.</span></div>
<div class="kv"><span class="k">Mobile-first</span><span class="v">Base rules are the phone layout; <code>min-width</code> adds more as the screen grows.</span></div>
<div class="kv"><span class="k">Desktop-first</span><span class="v">Base rules are the large layout; <code>max-width</code> removes things as the screen shrinks.</span></div>
<div class="kv"><span class="k">Layout viewport</span><span class="v">The width the browser uses to lay out the page; a phone without the viewport tag fakes a desktop-sized one.</span></div>
<div class="kv"><span class="k">Device pixel ratio (DPR)</span><span class="v">How many physical pixels per CSS pixel; it does not change what <code>px</code> means in CSS.</span></div>
<div class="kv"><span class="k">Device mode</span><span class="v">The DevTools feature that emulates a phone screen on your computer.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The tag <code>&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;</code> in <code>&lt;head&gt;</code> is mandatory; without it a phone fakes a desktop-sized width and media queries "lie".</li>
<li><code>min-width</code> means "N and above", <code>max-width</code> means "N and below", both include the boundary; <code>and</code> is AND, a comma is OR.</li>
<li>Mobile-first: base rules for small screens, only <code>min-width</code>, small thresholds before large; pairing <code>max-width: 599px</code> with <code>min-width: 600px</code> leaves a gap at fractional widths.</li>
<li>A media query does not raise priority: an @media block placed before the base rule gets overridden; always write the base rule first.</li>
<li>Choose breakpoints from the content (drag from narrow to wide, or compute them with the formula), keep 2–3 of them, and re-measure with DevTools.</li>
<li>A 1 → 2 → 3 column layout works with Grid (<code>repeat(n, 1fr)</code>) or Flex (<code>flex-basis</code> with <code>calc()</code>); device mode emulates but does not replace a real phone; hiding with CSS is not security.</li>
</ul>
<p>Further reading:</p>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_media_queries/Using_media_queries" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — Using media queries</span><span class="lc-sub">The full @media syntax: types, features, and/or/not and the range form.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTML/Viewport_meta_tag" target="_blank" rel="noopener">
  <span class="lc-ico">📱</span>
  <span class="lc-body"><span class="lc-title">MDN — Viewport meta tag</span><span class="lc-sub">Each value of the viewport tag explained, and why not to lock zooming.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Responsive_design" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">MDN — Responsive design (Learn web development)</span><span class="lc-sub">MDN's introductory lesson on responsive design; read it alongside this one.</span></span>
</a>
<a class="link-card" href="https://getbootstrap.com/docs/5.3/layout/breakpoints/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Bootstrap 5.3 — Breakpoints</span><span class="lc-sub">The default threshold table and how Bootstrap uses mobile-first min-width.</span></span>
</a>
<a class="link-card" href="https://www.coursera.org/learn/responsivedesign" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera — Advanced Styling with Responsive Design (MOOC 4)</span><span class="lc-sub">The main WED201c course for the responsive part: study it alongside this lesson.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">WED201c · Chương 4 · Bài 4.2 · MOOC 4 (buổi 8, CLO4)</span>
<h2>Responsive từ gốc: thẻ viewport bảo điện thoại "đừng giả làm desktop", media query đổi luật CSS theo bề rộng, và breakpoint chọn theo nội dung chứ không theo tên máy</h2>
<p class="lead">Bạn làm xong trang trên laptop, đẹp. Mở trên điện thoại thì chữ bé như kiến, hoặc ba cột bị nhồi vào màn hình hẹp. Bài này giải thích vì sao, rồi dạy bạn sửa bằng ba công cụ: <strong>thẻ meta viewport</strong>, <strong>media query</strong> và <strong>breakpoint</strong>. Học xong, bạn dựng được bố cục 1 → 2 → 3 cột bằng Grid hoặc Flex, tự tính mốc đổi bố cục từ nội dung, và soi từng bước bằng DevTools device mode.</p>
<p>Bài này ứng với <strong>MOOC 4 (Advanced Styling with Responsive Design), Module 1–2, buổi 8 trên FLM, CLO4</strong>. Tôi chưa kiểm được từng video của MOOC 4 nói gì, nên hãy coi đây là bản khớp gần nhất, không phải bản đồ từng video. Bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-responsive">4.1</a> đã cho bạn cú pháp ngắn; bài này đi sâu hơn và có số đo thật. Bạn nên nhớ <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-7-box-model">bài 2.7</a> (box model, <code>box-sizing</code>), <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-10-flexbox">bài 2.10</a> (Flexbox) và <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-11-grid">bài 2.11</a> (Grid). Phần <code>clamp()</code>, ảnh co giãn nằm ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">bài 4.3</a>; Bootstrap ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-4-bootstrap">bài 4.4</a>; không dạy lấn ở đây.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Viewport</span><span class="lz-d">Một dòng trong <code>&lt;head&gt;</code> để điện thoại dùng đúng bề rộng thật của nó.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Media query</span><span class="lz-d">"Nếu màn hình rộng từ 600px trở lên thì áp các luật này."</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Breakpoint</span><span class="lz-d">Chọn con số 600, 900… từ lúc nội dung bắt đầu vỡ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Kiểm bằng DevTools</span><span class="lz-d">Kéo bề rộng, xem cột đổi, đo số thật.</span></div>
</div>

<h3>Phần 1 — Viewport: khung cửa sổ mà trình duyệt nhìn ra</h3>
<p><strong>Liên tưởng:</strong> trang web là một bức tranh dài; <strong>viewport</strong> (khung nhìn — vùng trình duyệt dùng để hiển thị trang) là khung cửa sổ bạn nhìn bức tranh qua đó. Cửa sổ laptop rộng, cửa sổ điện thoại hẹp. Media query và các đơn vị như <code>vw</code>, <code>%</code> đều "hỏi" khung cửa sổ này rộng bao nhiêu.</p>
<p>Có một chuyện lịch sử khiến mọi thứ rắc rối. Nhiều trang cũ được làm cho màn hình desktop và chẳng có chút responsive nào. Để các trang đó không bị vỡ, trình duyệt di động mặc định <strong>giả vờ</strong> màn hình mình rộng cỡ desktop (con số mặc định thường quanh 980px, khác nhau giữa các trình duyệt), vẽ trang ở bề rộng giả đó rồi <strong>thu nhỏ cả trang</strong> cho vừa màn hình thật. Bạn nhìn thấy cả trang, nhưng chữ bé tí. Bề rộng giả này gọi là <strong>layout viewport</strong> (khung nhìn dùng để bố cục): hiểu đơn giản, đó là bề rộng "tờ giấy" mà trình duyệt dàn trang lên, trước khi co tờ giấy lại cho vừa màn hình thật.</p>
<p>Một điều nữa dễ nhầm: điện thoại có rất nhiều <strong>điểm ảnh vật lý</strong> (physical pixel), nhưng CSS tính theo <strong>CSS pixel</strong> — đơn vị mà trình duyệt báo cho CSS, nhỏ số hơn nhiều. Tỉ lệ giữa hai loại gọi là <strong>device pixel ratio</strong> (DPR — tỉ lệ điểm ảnh thiết bị). Bạn chỉ cần nhớ: mọi <code>px</code> và mọi mốc media query trong bài này là CSS pixel.</p>
<p>Cách bảo điện thoại "đừng giả vờ, dùng đúng bề rộng thật" là một thẻ meta trong <code>&lt;head&gt;</code>:</p>
<pre><code class="language-html">&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Trang của tôi&lt;/title&gt;
&lt;/head&gt;</code></pre>
<div class="kv-grid">
<div class="kv"><span class="k">width=device-width</span><span class="v">Layout viewport rộng đúng bằng bề rộng thật của thiết bị (tính theo CSS pixel), không giả 980px.</span></div>
<div class="kv"><span class="k">initial-scale=1</span><span class="v">Mức phóng to ban đầu là 100%: một CSS pixel hiển thị đúng một CSS pixel, không thu nhỏ.</span></div>
</div>
<p>Hai hình dưới đây là cùng một trang, khác nhau đúng một dòng meta:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">CÓ thẻ viewport</span><span class="lz-t">Bề rộng thật</span><span class="lz-d">Điện thoại báo "tôi rộng vài trăm px". Media query <code>min-width: 600px</code> sai ⇒ bố cục 1 cột, chữ đọc được.</span></div>
  <div class="lz-step"><span class="lz-k">THIẾU thẻ viewport</span><span class="lz-t">Bề rộng giả ~980px</span><span class="lz-d">Điện thoại báo "tôi rộng cỡ desktop". Media query <code>min-width: 900px</code> đúng ⇒ bố cục 3 cột, rồi cả trang bị thu nhỏ.</span></div>
</div>
<p>Điểm quan trọng nhất: <strong>thiếu thẻ này thì media query của bạn "nói dối"</strong>. Trên điện thoại, CSS tưởng màn hình rộng 980px nên chọn bố cục desktop. Bạn viết media query rất đúng mà vẫn không thấy tác dụng — và đó là lỗi người mới gặp nhiều nhất.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thẻ viewport viết sai tên hoặc sai giá trị thì im lặng bị bỏ qua.</strong> Gõ <code>name="viewpoint"</code> thay vì <code>viewport</code>, hoặc sai giá trị như <code>width=device_width</code> (gạch dưới thay vì gạch nối): trình duyệt không báo lỗi, trang chỉ trông như thiếu thẻ. Cách tránh: dùng đúng nguyên dòng ở trên, đặt trong <code>&lt;head&gt;</code> như quy ước của mọi thẻ meta (dấu phẩy giữa hai giá trị cứ viết như mẫu cho dễ đọc), và kiểm bằng device mode (Phần 6). Cách dễ nhất để không gõ sai: trong VS Code, gõ <code>!</code> rồi Tab — đó là <strong>Emmet</strong> (bộ gõ tắt có sẵn trong VS Code), nó sinh sẵn khung HTML có dòng này. Một điều nữa: đừng thêm <code>user-scalable=no</code> hoặc <code>maximum-scale=1</code> để "khoá" cỡ — chúng chặn người dùng phóng to, hại người mắt yếu; Lighthouse (công cụ kiểm trang của Chrome, bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-5-thu-nghiem-kiem-tra">4.5</a>) cũng cảnh báo.</p></div>
<p><strong>Tình huống thật.</strong> Nhóm đồ án SWP391 nộp web cho giảng viên chấm. Giảng viên mở bằng điện thoại, thấy chữ nhỏ li ti, bố cục desktop bị thu lại. Bạn mở mã: media query đủ cả, nhưng quên đúng một dòng ở <code>&lt;head&gt;</code>. Một dòng, mất điểm "responsive".</p>

<h3>Phần 2 — Cú pháp @media, min-width vs max-width, and / dấu phẩy</h3>
<p><strong>Liên tưởng:</strong> "Nếu trời mưa thì mang ô." Media query là câu <strong>nếu… thì…</strong> viết cho trình duyệt: <em>nếu</em> điều kiện về màn hình đúng, <em>thì</em> áp các luật CSS trong ngoặc nhọn. Điều kiện sai thì các luật đó như không tồn tại.</p>
<p>Từ vựng: <strong>media query</strong> (truy vấn phương tiện — điều kiện hỏi về màn hình/thiết bị), <strong>media type</strong> (loại phương tiện: <code>screen</code> màn hình, <code>print</code> bản in, <code>all</code> mọi loại), <strong>media feature</strong> (đặc tính cần hỏi, như <code>min-width</code>). Dạng tổng quát và các ví dụ:</p>
<pre><code class="language-css">/* dạng tổng quát: @media &lt;loại&gt; and (&lt;điều kiện&gt;) { luật } */

@media (min-width: 600px) { .cards { gap: 24px; } }                     /* từ 600 trở lên */
@media (max-width: 599.98px) { .cards { gap: 8px; } }                   /* dưới 600 */
@media (min-width: 600px) and (max-width: 899.98px) { .cards { gap: 16px; } }   /* VÀ: khoảng 600–899.98 */
@media (max-width: 599.98px), (min-width: 900px) { .nav-note { display: none; } }  /* dấu phẩy = HOẶC */
@media (width &gt;= 600px) { .cards { gap: 24px; } }                       /* kiểu khoảng (Level 4) */
@media (600px &lt;= width &lt; 900px) { .cards { gap: 16px; } }
@media (prefers-reduced-motion: reduce) { .hieu-ung { animation: none; } }   /* người dùng muốn bớt chuyển động */
@media print { nav { display: none; } }                                 /* khi in */</code></pre>
<p><strong><code>min-width</code> và <code>max-width</code> — đọc đúng nghĩa:</strong> <code>min-width: 600px</code> = "bề rộng viewport <em>ít nhất</em> 600px", tức từ 600 trở lên. <code>max-width: 599.98px</code> = "<em>nhiều nhất</em> 599.98px", tức dưới 600. Cả hai đều <strong>tính luôn đúng giá trị biên</strong> (≥ và ≤). Mẹo nhớ: <code>min-width</code> là "màn <em>nhỏ nhất</em> mà luật còn áp dụng", không phải "luật cho màn nhỏ".</p>
<p><strong>Thêm ba thứ hay gặp trong đề: <code>not</code>, <code>only</code> và <code>orientation</code>.</strong> <code>not</code> đảo nghĩa <em>cả</em> câu hỏi; <code>only</code> luôn đi kèm một loại phương tiện như <code>screen</code> — lý do: trình duyệt rất cũ không hiểu media query sẽ bỏ qua cả khối thay vì áp nhầm luật (trình duyệt hiện đại coi <code>only screen</code> như <code>screen</code>). <code>orientation: landscape</code> là viewport rộng hơn cao (màn nằm ngang), <code>portrait</code> là cao hơn hoặc bằng rộng (màn đứng).</p>
<pre><code class="language-css">@media not print { .quang-cao { display: block; } }                       /* mọi thứ TRỪ bản in */
@media only screen and (min-width: 600px) { .cards { gap: 24px; } }        /* only: trình duyệt rất cũ bỏ qua cả khối */
@media (orientation: landscape) { .hero { height: 50vh; } }                /* màn đang nằm ngang */
@media (orientation: portrait) { .hero { height: 30vh; } }                 /* màn đang đứng */</code></pre>
<p>Chú ý: <code>not</code> đảo cả query, nên <code>@media not screen and (min-width: 600px)</code> nghĩa là "KHÔNG (màn hình VÀ rộng ≥ 600)", tức là đúng với bản in hoặc màn hình dưới 600px.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">min-width: N</span><span class="lz-v">Luật áp dụng khi viewport rộng ≥ N. Bật dần khi màn <strong>lớn lên</strong>. Dùng cho mobile-first.</span></div>
  <div class="lz-layer"><span class="lz-k">max-width: N</span><span class="lz-v">Luật áp dụng khi viewport rộng ≤ N. Tắt dần khi màn <strong>nhỏ đi</strong>. Dùng cho desktop-first.</span></div>
  <div class="lz-layer"><span class="lz-k">A and B</span><span class="lz-v">VÀ: cả hai điều kiện phải cùng đúng — ví dụ khoảng 600 ≤ rộng ≤ 899.98.</span></div>
  <div class="lz-layer"><span class="lz-k">A, B</span><span class="lz-v">HOẶC: dấu phẩy ngăn các nhánh; chỉ cần một nhánh đúng. Kiểu viết mới hơn có từ khoá <code>or</code> trong ngoặc, nhưng dấu phẩy chạy ở mọi nơi.</span></div>
</div>
<p>Muốn thấy tận mắt, tôi viết một hàm nhỏ mô phỏng cách trình duyệt đánh giá (chỉ hiểu <code>min-width</code>, <code>max-width</code>, <code>and</code>, dấu phẩy và kiểu khoảng <code>width &gt;= …</code>). Chạy <code>node 11-bieu-thuc-media.mjs</code> được bảng: dòng là query, cột là bề rộng viewport thử.</p>
<div class="out">Bề rộng viewport:                                 375    599  599.5    600  899.5    900   1280
(min-width: 600px)                                  .      .      .   ĐÚNG   ĐÚNG   ĐÚNG   ĐÚNG
(max-width: 599px)                               ĐÚNG   ĐÚNG      .      .      .      .      .
(max-width: 599.98px)                            ĐÚNG   ĐÚNG   ĐÚNG      .      .      .      .
(width &lt; 600px)                                  ĐÚNG   ĐÚNG   ĐÚNG      .      .      .      .
(min-width: 600px) and (max-width: 899.98px)        .      .      .   ĐÚNG   ĐÚNG      .      .
(max-width: 599.98px), (min-width: 900px)        ĐÚNG   ĐÚNG   ĐÚNG      .      .   ĐÚNG   ĐÚNG</div>
<p><em>Chú thích bảng:</em> <code>ĐÚNG</code> = điều kiện thoả (true), dấu chấm <code>.</code> = không thoả (false). Dòng là query, cột là bề rộng viewport thử (px).</p>
<p>Đọc kỹ ba chỗ: (1) tại 600, <code>min-width: 600px</code> đúng, còn mọi <code>max-width: 599…</code> đều sai ⇒ không chồng nhau; (2) dòng "(max-width: 599px)" ở cột 599.5 là <strong>sai</strong>, lát nữa ta thấy đó là một lỗ hổng; (3) dòng cuối, dấu phẩy nối hai nhánh, đúng ở hai đầu và sai ở giữa.</p>
<p><strong>Kiểu viết khoảng (range syntax).</strong> Media Queries Level 4 cho viết <code>(width &gt;= 600px)</code> hay <code>(600px &lt;= width &lt; 900px)</code> như toán học. Các trình duyệt hiện đại hiểu cả, và <code>(width &lt; 600px)</code> tránh được lỗi số lẻ bên dưới. Tuy vậy giáo trình MOOC 4 và đa số mã ngoài đời vẫn dùng <code>min-width</code>/<code>max-width</code>, nên bạn phải đọc thông cả hai kiểu.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — cặp "max-width: 599px" + "min-width: 600px" có kẽ hở.</strong> Viewport có thể là số lẻ (khi người dùng phóng to/thu nhỏ trình duyệt, hoặc màn hình có DPR lẻ). Ở 599.5px, <code>max-width: 599px</code> sai và <code>min-width: 600px</code> cũng sai ⇒ không luật nào áp dụng, bố cục "rơi" về kiểu gốc. Cách tránh: chỉ dùng <code>min-width</code> (mobile-first) để các luật nối tiếp nhau không hở; hoặc nếu bắt buộc ghép, dùng <code>max-width: 599.98px</code> hay <code>(width &lt; 600px)</code>.</p></div>
<div class="out">--- Kiểm lỗi "hở" khi dùng số nguyên: max-width:599px kết hợp min-width:600px ---
w=599: nhóm điện thoại=true, nhóm máy tính=false → có luật áp dụng
w=599.5: nhóm điện thoại=false, nhóm máy tính=false → HỞ: không luật nào áp dụng
w=600: nhóm điện thoại=false, nhóm máy tính=true → có luật áp dụng</div>
<p>Ngược lại, <strong>chồng lấn</strong> xảy ra khi bạn viết <code>max-width: 768px</code> cho nhóm điện thoại và <code>min-width: 768px</code> cho nhóm máy tính: đúng 768px thì cả hai cùng đúng, luật đứng sau thắng (chuyện thứ tự ở Phần 3).</p>
<div class="out">--- Kiểm lỗi "chồng": max-width:768px và min-width:768px ---
w=768: max-width:768px=true, min-width:768px=true → cả hai cùng đúng, luật đứng sau thắng</div>
<p><strong>Vài chi tiết "đi sâu" nên biết:</strong></p>
<ul>
<li><strong>Đo gồm cả thanh cuộn.</strong> Theo chuẩn, <code>width</code> trong media query là bề rộng viewport <em>kể cả thanh cuộn dọc</em>, nên nếu trang có thanh cuộn chiếm vài px, vùng nội dung thật hẹp hơn con số bạn so.</li>
<li><strong>Media query không tăng độ ưu tiên.</strong> Luật bên trong <code>@media</code> có độ đặc hiệu (specificity) y như khi viết ngoài; chuyện ai thắng vẫn do bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-cascade">2.3</a> quyết định (specificity rồi thứ tự).</li>
<li><strong>Không chỉ cho bề rộng.</strong> Ví dụ: <code>orientation</code> (ngang/dọc, <code>landscape</code>/<code>portrait</code>), <code>prefers-color-scheme: dark</code> (người dùng chọn chế độ tối), <code>prefers-reduced-motion: reduce</code> (người dùng muốn bớt chuyển động), <code>hover: hover</code> và <code>pointer: coarse</code> (thiết bị có chuột hay chỉ cảm ứng bằng ngón tay), và <code>print</code> (khi in).</li>
<li><strong>Cũng dùng được ở thẻ link:</strong> <code>&lt;link rel="stylesheet" href="in.css" media="print"&gt;</code> chỉ áp tệp CSS đó khi in.</li>
</ul>
<div class="callout ok"><p><strong>Nâng cao, đọc sau cũng được.</strong></p>
<ul>
<li><strong>Đơn vị <code>em</code> trong media query</strong> không theo font của phần tử nào, mà theo cỡ chữ mặc định của trình duyệt. Ví dụ số: cỡ mặc định 16px thì <code>min-width: 40em</code> = 40 × 16 = <strong>640px</strong>; CSS của bạn đặt <code>html { font-size: 20px }</code> cũng không đổi con số này. Nhưng nếu người dùng đổi cỡ chữ mặc định trong cài đặt trình duyệt lên 20px, mốc đó thành 800px. Vì vậy một số nhóm viết mốc bằng <code>em</code> để bố cục nhường chỗ cho chữ to.</li>
<li><strong><code>window.matchMedia(...)</code></strong> hỏi media query từ JavaScript (xem bước 9) — dùng khi bạn cần đổi hành vi, không chỉ đổi kiểu dáng. Sự kiện <code>change</code> chỉ bắn khi <em>câu trả lời đổi</em>, nhẹ hơn nghe <code>resize</code> liên tục (tương tự cách nghĩ ở bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-8-su-kien">3.8</a>).</li>
</ul></div>

<h3>Phần 3 — Mobile-first hay desktop-first</h3>
<p><strong>Liên tưởng:</strong> đóng hành lý. <strong>Mobile-first</strong> (ưu tiên di động) là bắt đầu bằng cái ba lô gọn nhất rồi thêm đồ khi có thêm chỗ. <strong>Desktop-first</strong> (ưu tiên máy tính) là bắt đầu bằng cái vali to rồi lôi bớt đồ ra khi chỗ chật. Cả hai đều ra cùng một kết quả, nhưng cách nghĩ và lượng mã khác nhau.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 3 — từ 900px</span><span class="lz-v">Thêm: 3 cột. Chỉ ghi phần ĐỔI so với tầng dưới.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 — từ 600px</span><span class="lz-v">Thêm: 2 cột.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 1 — luật gốc, không @media</span><span class="lz-v">Bố cục cho màn hình nhỏ nhất: 1 cột. Màn nào cũng có.</span></div>
</div>
<p>Hai cách viết cùng ý "1 → 2 → 3 cột":</p>
<pre><code class="language-css">/* MOBILE-FIRST: luật gốc = màn nhỏ; mỗi @media THÊM */
.cards { grid-template-columns: 1fr; }
@media (min-width: 600px) { .cards { grid-template-columns: repeat(2, 1fr); } }
@media (min-width: 900px) { .cards { grid-template-columns: repeat(3, 1fr); } }</code></pre>
<pre><code class="language-css">/* DESKTOP-FIRST: luật gốc = màn lớn; mỗi @media GỠ BỚT */
.cards { grid-template-columns: repeat(3, 1fr); }
@media (max-width: 899.98px) { .cards { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 599.98px) { .cards { grid-template-columns: 1fr; } }</code></pre>
<table>
<thead><tr><th></th><th>Mobile-first (<code>min-width</code>)</th><th>Desktop-first (<code>max-width</code>)</th></tr></thead>
<tbody>
<tr><td>Luật gốc dành cho</td><td>Màn hình nhỏ nhất</td><td>Màn hình lớn nhất</td></tr>
<tr><td>Mỗi @media làm gì</td><td>THÊM khi màn lớn lên</td><td>GỠ BỚT khi màn nhỏ đi</td></tr>
<tr><td>Hay gặp ở</td><td>Dự án mới, Bootstrap, Tailwind (mặc định)</td><td>Mã cũ, công cụ nội bộ chỉ dùng trên máy tính</td></tr>
<tr><td>Rủi ro</td><td>Gần như không có kẽ hở giữa các mốc</td><td>Kẽ hở số lẻ nếu dùng 899 / 900 (bẫy ở Phần 2); phải nhớ ghi đè từng thứ</td></tr>
</tbody></table>
<p>Khuyến nghị cho bạn: <strong>mobile-first, chỉ dùng <code>min-width</code></strong>. Lý do: luật gốc đơn giản nhất nên ít thứ phải ghi đè; không có kẽ hở giữa các mốc; và nó bắt bạn nghĩ "nội dung quan trọng nhất là gì" trước khi có chỗ rộng. Ngay cả việc Google chuyển dần sang lập chỉ mục tìm kiếm theo bản di động (<em>mobile-first indexing</em>) cũng cho thấy bản di động là bản "chính" của rất nhiều trang. Dùng desktop-first không sai — nhưng hãy chọn một kiểu cho cả dự án, đừng trộn.</p>
<p>Nhớ nhanh cho bài trắc nghiệm: <strong>mobile-first = <code>min-width</code>; desktop-first = <code>max-width</code></strong>. Khi cần một luật chỉ cho khoảng giữa (ví dụ chỉ máy tính bảng), ghép hai mốc bằng <code>and</code>:</p>
<pre><code class="language-css">@media (min-width: 600px) and (max-width: 899.98px) { .cards { gap: 16px; } }   /* chỉ khi 600 ≤ rộng ≤ 899.98 */</code></pre>
<h4>Thứ tự khối @media cũng quan trọng</h4>
<p>Vì media query không tăng độ ưu tiên, nếu luật gốc và luật trong @media có cùng độ đặc hiệu thì <strong>luật viết sau thắng</strong>. Viết khối @media <em>trước</em> luật gốc là lỗi kinh điển:</p>
<pre><code class="language-css">/* SAI: @media đặt TRƯỚC luật gốc */
@media (min-width: 900px) {
  .cards { grid-template-columns: repeat(3, 1fr); }
}
.cards { display: grid; gap: 16px; grid-template-columns: 1fr; }   /* cùng độ ưu tiên, viết sau ⇒ thắng */</code></pre>
<p>Trang mẫu 07 chính là đoạn mã này. Đo bằng Chrome ở sáu bề rộng, kể cả 1280px: <strong>luôn một cột</strong>, dù <code>min-width: 900px</code> đúng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — @media đặt trước luật gốc thì bị luật gốc đè.</strong> Triệu chứng: DevTools tab Styles thấy luật trong @media bị gạch ngang, dù điều kiện đúng. Cách tránh: quy ước "luật gốc trước, @media sau, mốc nhỏ trước mốc lớn" (mobile-first) hoặc "mốc lớn trước, mốc nhỏ sau" (desktop-first). Đặt hai khối <code>min-width: 900px</code> rồi <code>min-width: 600px</code>: ở 1000px cả hai đúng, khối 600 đứng sau thắng ⇒ chỉ hai cột, ba cột không bao giờ hiện.</p></div>

<h3>Phần 4 — Chọn breakpoint theo nội dung</h3>
<p><strong>Breakpoint</strong> (điểm gãy — bề rộng mà tại đó bạn đổi bố cục) hay bị chọn theo tên máy: "iPhone rộng 375, iPad 768, laptop 1024". Cách đó hỏng vì năm nào cũng có máy mới, và người dùng còn kéo cửa sổ trình duyệt ở mọi bề rộng. <strong>Liên tưởng:</strong> may áo theo số đo người mặc, không theo "size" in sẵn trên mác: bạn đo nội dung, rồi đặt mốc đúng chỗ nội dung bắt đầu khó coi.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bắt đầu từ hẹp nhất</div><div class="lz-nsub">Mở DevTools, kéo viewport về khoảng 320–375px. Bố cục 1 cột phải đã đọc được.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Kéo rộng dần</div><div class="lz-nsub">Dừng ở lúc chữ quá dài khó đọc, hoặc khoảng trống bên cạnh quá phí.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Ghi con số đó, đặt @media</div><div class="lz-nsub">Đổi bố cục tại đúng chỗ ấy. Lặp lại tới khi kéo hết cỡ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Giữ ít mốc</div><div class="lz-nsub">Thường 2–3 mốc là đủ cho cả site; mỗi mốc thêm là thêm một trạng thái phải kiểm.</div></div></div>
</div>
<p>Với lưới thẻ, bạn còn tính được mốc bằng toán: nếu mỗi thẻ cần <strong>ít nhất 280px</strong> để đọc dễ, khe giữa thẻ 16px, lề trang mỗi bên 16px, thì <em>n</em> thẻ nằm cạnh nhau cần viewport tối thiểu <code>2 × lề + n × 280 + (n − 1) × khe</code>. Hàm trong <code>12-tinh-breakpoint.mjs</code>:</p>
<div class="out">Thẻ tối thiểu 280px, khe 16px, lề mỗi bên 16px
số cột | mốc tính ra | mốc "tròn" hay dùng | rộng thẻ nếu dùng mốc tròn
     2 |         608 |                 600 | 276.00px (&lt; 280: thẻ hẹp hơn dự định)
     3 |         904 |                 900 | 278.67px (&lt; 280: thẻ hẹp hơn dự định)
     4 |        1200 |                1200 | 280.00px (đủ)</div>
<p>Số tròn quen thuộc (600, 900) làm thẻ hẹp hơn dự định một chút; đây không phải thảm hoạ, nhưng cho thấy "mốc tròn" chỉ là thói quen, không phải luật. Đổi nội dung (ảnh to hơn ⇒ thẻ rộng ≥ 320px) thì mốc dời:</p>
<div class="out">Đổi nội dung: thẻ tối thiểu 320px (có ảnh to hơn) thì mốc dời đi:
  2 cột bắt đầu từ 688px
  3 cột bắt đầu từ 1024px</div>
<p>Kiểm lại bằng Chrome thật với trang 08 (đặt mốc 608/904/1200): đo sát hai bên mỗi mốc.</p>
<div class="out">## 08-breakpoint-noi-dung.html   (bề rộng | số cột | rộng 1 thẻ px | nhãn)
607 | 1 | 575 | Mốc tính từ nội dung: 608 / 904 / 1200
608 | 2 | 280 | Mốc tính từ nội dung: 608 / 904 / 1200
903 | 2 | 427.5 | Mốc tính từ nội dung: 608 / 904 / 1200
904 | 3 | 280 | Mốc tính từ nội dung: 608 / 904 / 1200
1199 | 3 | 378.33 | Mốc tính từ nội dung: 608 / 904 / 1200
1200 | 4 | 280 | Mốc tính từ nội dung: 608 / 904 / 1200</div>
<p>Đúng như tính: ở 607px còn 1 cột, 608px thành 2 cột và mỗi thẻ rộng đúng 280px; 904px thành 3 cột (280px); 1200px thành 4 cột (280px). Tính trước, đo sau — hai kết quả khớp nhau là cách bạn biết mình hiểu thật.</p>
<table>
<thead><tr><th>Framework</th><th>Các mốc <code>min-width</code> mặc định (px)</th></tr></thead>
<tbody>
<tr><td>Bootstrap 5</td><td>576 · 768 · 992 · 1200 · 1400</td></tr>
<tr><td>Tailwind CSS</td><td>640 · 768 · 1024 · 1280 · 1536</td></tr>
</tbody></table>
<p>Nếu dự án dùng framework, hãy dùng mốc của nó (bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-4-bootstrap">4.4</a>) để cả nhóm cùng một "ngôn ngữ"; nếu tự viết CSS, đặt mốc theo nội dung của chính bạn và gom thành 2–3 con số dùng chung cho cả dự án.</p>

<h3>Phần 5 — Bố cục 1 → 2 → 3 cột bằng Grid và bằng Flex</h3>
<p>Cả hai ví dụ dùng cùng một HTML: sáu thẻ trong một khung <code>.cards</code> (xem bước 1 để có đủ tệp).</p>
<pre><code class="language-html">&lt;div class="wrap"&gt;
  &lt;div class="cards"&gt;
    &lt;div class="card"&gt;&lt;h3&gt;Workshop Git&lt;/h3&gt;&lt;p&gt;Thứ Tư, 18:00 — phòng Lab.&lt;/p&gt;&lt;/div&gt;
    &lt;div class="card"&gt;&lt;h3&gt;Hackathon&lt;/h3&gt;&lt;p&gt;Cuối tuần — đăng ký theo nhóm.&lt;/p&gt;&lt;/div&gt;
    &lt;!-- … thêm 4 thẻ nữa, tổng 6 thẻ --&gt;
  &lt;/div&gt;
&lt;/div&gt;</code></pre>
<p><strong>Bằng Grid</strong> (bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-11-grid">2.11</a>) — đổi đúng một thuộc tính theo mốc:</p>
<pre><code class="language-css">* { box-sizing: border-box; }
.wrap { max-width: 1100px; margin: 0 auto; padding: 16px; }
.cards { display: grid; gap: 16px; grid-template-columns: 1fr; }   /* 1 cột */
@media (min-width: 600px) {
  .cards { grid-template-columns: repeat(2, 1fr); }                /* 2 cột */
}
@media (min-width: 900px) {
  .cards { grid-template-columns: repeat(3, 1fr); }                /* 3 cột */
}</code></pre>
<p>Đo bằng Chrome ở sáu bề rộng (<code>node 10-do-chrome.mjs</code>), cột đầu là bề rộng iframe chứa trang, cột 2 là số cột, cột 3 là bề rộng một thẻ (px). Trang chỉ rộng tối đa 1100px nên ở 1280 mỗi thẻ rộng 345.33:</p>
<div class="out">## 03-ba-cot.html   (bề rộng iframe | số cột | rộng 1 thẻ px | nhãn)
375 | 1 | 343 | Mặc định: 1 cột
599 | 1 | 567 | Mặc định: 1 cột
600 | 2 | 276 | Từ 600px: 2 cột
899 | 2 | 425.5 | Từ 600px: 2 cột
900 | 3 | 278.66 | Từ 900px: 3 cột
1280 | 3 | 345.33 | Từ 900px: 3 cột</div>
<p><strong>Bằng Flex</strong> (bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-10-flexbox">2.10</a>) — dùng <code>flex-wrap: wrap</code> và đổi <code>flex-basis</code> mỗi thẻ. Khe <code>gap</code> phải được trừ ra, nên cần <code>calc()</code>:</p>
<pre><code class="language-css">.cards { display: flex; flex-wrap: wrap; gap: 16px; }
.card { flex: 0 0 100%; }                                /* mặc định: mỗi thẻ một hàng */
@media (min-width: 600px) {
  .card { flex-basis: calc((100% - 16px) / 2); }         /* trừ 1 khe gap rồi chia 2 */
}
@media (min-width: 900px) {
  .card { flex-basis: calc((100% - 32px) / 3); }         /* trừ 2 khe gap rồi chia 3 */
}</code></pre>
<div class="out">## 04-flex-ba-cot.html   (bề rộng iframe | số cột | rộng 1 thẻ px | nhãn)
375 | 1 | 343 | Mặc định: 1 cột
599 | 1 | 567 | Mặc định: 1 cột
600 | 2 | 276 | Từ 600px: 2 cột
899 | 2 | 425.5 | Từ 600px: 2 cột
900 | 3 | 278.66 | Từ 900px: 3 cột
1280 | 3 | 345.33 | Từ 900px: 3 cột</div>
<p>Kết quả y hệt Grid. Vậy chọn gì? Với lưới thẻ đều nhau, <strong>Grid gọn hơn</strong>: bạn nói "bao nhiêu cột" và quên chuyện chia khe. Flex có ích khi các thẻ <em>không</em> cùng cỡ, hoặc khi bạn muốn hàng cuối căn giữa.</p>
<p><strong>Khi nào vẫn cần media query?</strong> Nếu chỉ "đổi số cột", Grid có sẵn <code>repeat(auto-fit, minmax(…, 1fr))</code> tự co không cần @media (bài 2.11). Media query cần khi bạn đổi <em>cấu trúc</em>: menu từ cột dọc thành hàng ngang, ẩn/hiện sidebar, đổi thứ tự khối.</p>
<pre><code class="language-css">.menu { display: flex; flex-direction: column; gap: 8px; }   /* điện thoại: menu dọc */
@media (min-width: 768px) {
  .menu { flex-direction: row; gap: 24px; }                 /* màn rộng: menu ngang */
}</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — ẩn bằng CSS không phải ẩn khỏi người dùng.</strong> <code>display: none</code> trong media query chỉ giấu khỏi mắt: nội dung vẫn được tải về, ai bấm F12 cũng thấy. Nếu bạn "ẩn" nút Xoá của admin hay dữ liệu nhạy cảm trên điện thoại bằng @media, kẻ xấu vẫn đọc được. Bảo mật nằm ở server (kiểm quyền ở Express), không nằm ở CSS.</p></div>

<h3>Phần 6 — DevTools device mode: nhìn tận mắt, đo tận tay</h3>
<p><strong>DevTools</strong> (công cụ dành cho lập trình viên có sẵn trong trình duyệt) có <strong>device mode</strong> (chế độ thiết bị): bạn <strong>giả lập</strong> (emulate) màn hình điện thoại ngay trên máy tính. Trong Chrome và Edge:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mở DevTools</div><div class="lz-nsub">F12 (Windows) hoặc Cmd + Option + I (Mac); hoặc chuột phải ⇒ Inspect.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bật thanh thiết bị</div><div class="lz-nsub">Ctrl + Shift + M (Windows) hoặc Cmd + Shift + M (Mac); hoặc bấm biểu tượng điện thoại-máy tính bảng ở góc trái DevTools.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chọn Responsive hoặc một máy</div><div class="lz-nsub">Ô trên cùng bên trái: "Responsive" cho gõ bề rộng tuỳ ý; chọn tên máy để mô phỏng cả cỡ lẫn kiểu cảm ứng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Gõ bề rộng × chiều cao, xoay, đổi DPR</div><div class="lz-nsub">Hai ô số ở giữa; nút xoay đổi ngang/dọc; menu ⋮ có thêm tuỳ chọn như hiện thước, hiện thanh media query.</div></div></div>
</div>
<p>Một vài lời khuyên: <strong>(1)</strong> menu ⋮ của thanh thiết bị có mục hiện các <em>thanh media query</em> phía trên khung, tương ứng các <code>@media</code> trong CSS của bạn, bấm vào được để nhảy tới mốc (tên mục có thể khác chút giữa các phiên bản Chrome); <strong>(2)</strong> khi thử "thiếu viewport" (bước 5), hãy chọn một <em>tên máy cụ thể</em> thay vì "Responsive" để mô phỏng đúng kiểu trình duyệt di động; <strong>(3)</strong> Firefox có tính năng tương đương tên <em>Responsive Design Mode</em> (Ctrl + Shift + M trên Windows, Cmd + Option + M trên Mac).</p>
<div class="callout warn"><p><strong>Giả lập không phải máy thật.</strong> Device mode mô phỏng bề rộng, DPR, cảm ứng, nhưng không mô phỏng được tốc độ chip, thanh địa chỉ co giãn, bàn phím ảo che màn hình, hay cách Safari trên iPhone xử lý riêng. Trước khi nộp hoặc deploy, hãy mở trang trên ít nhất một điện thoại thật.</p></div>

<h3>Chạy thử từng bước</h3>
<p>Tất cả đều làm trên máy bạn, Mac hay Windows, chỉ cần VS Code và Chrome (hoặc Edge). Tạo thư mục <code>wed201c-4-2</code>; mỗi bước lưu thành một tệp <code>NN-ten.html</code>. Tệp hoàn chỉnh nằm sẵn trong thư mục <code>chay/wed201c-d4-2-media-query/</code> để đối chiếu.</p>
<h4>Bước 1 — Khung có viewport và một cột (<code>01-mot-cot.html</code>)</h4>
<p>Gõ khung HTML như Phần 1 (có thẻ viewport; trong VS Code bạn gõ <code>!</code> rồi Tab — đó là <strong>Emmet</strong>, bộ gõ tắt có sẵn, nó sinh khung HTML), thêm sáu thẻ <code>.card</code> trong <code>.cards</code> (như Phần 5) và CSS: <code>.cards { display: grid; gap: 16px; grid-template-columns: 1fr; }</code>. Mở bằng <strong>Live Server</strong> (tiện ích của VS Code: mở trang bằng máy chủ cục bộ và tự tải lại mỗi khi bạn lưu tệp) hoặc bấm đúp tệp. <strong>Mở DevTools ⇒ device mode, đặt Responsive 375px.</strong> Bạn sẽ thấy: sáu thẻ xếp dọc, mỗi thẻ rộng 343px (375 trừ 16 mỗi bên); kéo rộng ra 1280px, vẫn một cột — chưa có media query.</p>
<h4>Bước 2 — Thêm mốc 600px (<code>02-hai-cot.html</code>)</h4>
<p>Thêm <code>@media (min-width: 600px) { .cards { grid-template-columns: repeat(2, 1fr); } }</code> <em>sau</em> luật gốc. Kéo viewport từ 599 lên 600: <strong>đúng ở 600 thẻ nhảy sang hai cột</strong> (số đo thật ở 600px: mỗi thẻ 276px). Dòng chữ "Từ 600px: 2 cột" ở trên đầu đổi theo, vì trang mẫu dùng chính media query để đổi nhãn.</p>
<h4>Bước 3 — Thêm mốc 900px: bố cục 1 → 2 → 3 (<code>03-ba-cot.html</code>)</h4>
<p>Thêm khối thứ hai <code>@media (min-width: 900px)</code> với <code>repeat(3, 1fr)</code>. Trong DevTools, chọn một thẻ <code>.cards</code> ở tab Elements, bấm huy hiệu <strong>grid</strong> cạnh nó: Chrome vẽ các đường lưới lên trang. Tab Styles cho thấy khối @media nào đang bật, khối nào bị gạch.</p>
<h4>Bước 4 — Làm lại bằng Flex (<code>04-flex-ba-cot.html</code>)</h4>
<p>Thay Grid bằng Flex như Phần 5. Xem tab <strong>Computed</strong> của một thẻ: <code>flex-basis</code> đổi <code>100%</code> → <code>calc((100% - 16px) / 2)</code> → <code>calc((100% - 32px) / 3)</code> khi bạn vượt 600 rồi 900.</p>
<h4>Bước 5 — Xoá thẻ viewport để thấy lỗi (<code>05-khong-viewport.html</code>)</h4>
<p>Xoá dòng meta viewport khỏi tệp 03. Trong device mode, <strong>chọn một tên điện thoại</strong> trong danh sách rồi tải lại. Bạn sẽ thấy: cả trang bị thu nhỏ, chữ rất bé, và nhãn báo "Từ 900px: 3 cột" (vì layout viewport giả rộng hơn). Trả dòng meta lại và tải lại: cột 1, chữ to rõ. (Tôi chưa kiểm được hình này trong môi trường soạn bài vì chế độ chạy không đầu của Chrome không mô phỏng trình duyệt di động; nếu máy bạn không thấy khác, thử một tên máy khác, hoặc mở trang bằng điện thoại thật.)</p>
<h4>Bước 6 — Desktop-first (<code>06-desktop-first.html</code>)</h4>
<p>Luật gốc cho ba cột, rồi <code>max-width: 899.98px</code> còn hai cột, <code>max-width: 599.98px</code> còn một. Kéo qua lại 599/600 và 899/900 — kết quả đo giống mobile-first:</p>
<div class="out">## 06-desktop-first.html   (bề rộng iframe | số cột | rộng 1 thẻ px | nhãn)
375 | 1 | 343 | Dưới 600px: 1 cột
599 | 1 | 567 | Dưới 600px: 1 cột
600 | 2 | 276 | Dưới 900px: 2 cột
899 | 2 | 425.5 | Dưới 900px: 2 cột
900 | 3 | 278.66 | Mặc định: 3 cột
1280 | 3 | 345.33 | Mặc định: 3 cột</div>
<h4>Bước 7 — Cố ý đặt sai thứ tự (<code>07-sai-thu-tu.html</code>)</h4>
<p>Đặt khối <code>@media (min-width: 900px)</code> <em>trước</em> luật gốc. Mở DevTools ở 1280px, tab Styles: khối @media bị gạch ngang. Số đo thật:</p>
<div class="out">## 07-sai-thu-tu.html   (bề rộng iframe | số cột | rộng 1 thẻ px | nhãn)
375 | 1 | 343 | Luật gốc đè khối @media: luôn 1 cột
599 | 1 | 567 | Luật gốc đè khối @media: luôn 1 cột
600 | 1 | 568 | Luật gốc đè khối @media: luôn 1 cột
899 | 1 | 867 | Luật gốc đè khối @media: luôn 1 cột
900 | 1 | 868 | Luật gốc đè khối @media: luôn 1 cột
1280 | 1 | 1068 | Luật gốc đè khối @media: luôn 1 cột</div>
<h4>Bước 8 — Tính mốc từ nội dung (<code>08-breakpoint-noi-dung.html</code>)</h4>
<p>Chạy <code>node 12-tinh-breakpoint.mjs</code> (kết quả ở Phần 4), điền 608/904/1200 vào CSS, rồi đo như đã làm bằng <code>node 10-do-chrome.mjs</code>. Đổi thẻ tối thiểu thành 320px và xem mốc dịch theo công thức.</p>
<h4>Bước 9 — Hỏi media query bằng JavaScript (<code>09-matchmedia.html</code>)</h4>
<p>Trang chứa đoạn mã bên dưới. Kéo viewport hoặc đổi sang chế độ tối của hệ điều hành và xem cột "Đúng?" đổi (trang chỉ chạy trong trình duyệt nên không có output ở đây):</p>
<pre><code class="language-javascript">const q = window.matchMedia('(min-width: 900px)');
console.log(q.matches);                       // true nếu viewport đang &gt;= 900px
q.addEventListener('change', (e) =&gt; {         // chỉ chạy khi câu trả lời ĐỔI
  console.log(e.matches ? '3 columns' : 'fewer columns');
});</code></pre>
<h4>Bước 10 — Kiểm nhanh cả thư mục bằng Node</h4>
<p>Kiểm xem tệp nào quên thẻ viewport, tệp nào dùng <code>min-width</code>, tệp nào dùng <code>max-width</code>:</p>
<pre><code class="language-bash">cd chay/wed201c-d4-2-media-query
node 13-kiem-html.mjs</code></pre>
<div class="out">tệp                           viewport  chữ-@media  min-width  max-width
01-mot-cot.html               có        0          0          0
02-hai-cot.html               có        2          2          0
03-ba-cot.html                có        4          4          0
04-flex-ba-cot.html           có        4          4          0
05-khong-viewport.html        THIẾU     4          4          0
06-desktop-first.html         có        4          0          4
07-sai-thu-tu.html            có        3          1          0
08-breakpoint-noi-dung.html   có        3          3          0
09-matchmedia.html            có        0          0          0</div>
<p>Dòng <code>05-khong-viewport.html</code> báo THIẾU là đúng chủ ý; số ở cột <code>@media</code> đếm cả chữ "@media" xuất hiện trong chú thích và nhãn nên có thể lớn hơn số khối thật.</p>

<h3>Góc kẻ xấu và sự cố thật</h3>
<ul>
<li><strong>Google "Mobilegeddon" (21/04/2015).</strong> Google công bố từ ngày đó, việc trang <em>thân thiện với di động</em> là một tín hiệu xếp hạng trong kết quả tìm kiếm trên điện thoại. Trang không thân thiện với di động (trong đó có chuyện thiếu viewport) có thể bị xếp thấp hơn trên di động. Bài học thực dụng: responsive không chỉ cho đẹp, nó liên quan tới việc người ta tìm thấy trang của bạn (bạn học SEO ở khoá <a href="/courses/seo-analytics">SEO &amp; Analytics for the Web</a>).</li>
<li><strong>"Ẩn trên mobile" không phải bảo mật.</strong> Đã nói ở Phần 5: nội dung bị <code>display: none</code> vẫn nằm trong HTML gửi về. Phòng: quyền truy cập kiểm ở server; đừng gửi dữ liệu nhạy cảm xuống client rồi hy vọng CSS giấu nó.</li>
<li><strong>Media query lộ thông tin về bạn.</strong> CSS có điều kiện có thể khiến trình duyệt yêu cầu tài nguyên khác nhau tuỳ cỡ màn hình, chế độ tối hay thiết bị cảm ứng, nên các tín hiệu này là một phần "dấu vân tay trình duyệt" (browser fingerprint) có thể bị dùng để theo dõi. Bạn không cần làm gì với mã của mình; chỉ cần biết để đừng ngạc nhiên khi đọc về quyền riêng tư web.</li>
</ul>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Dạng TE (60 câu trắc nghiệm, 60 phút) hay hỏi tên thuộc tính, cú pháp và "kết quả trông thế nào". Tôi chưa kiểm được đề thật hỏi responsive ở mức nào, nên đây là 8 câu kiểu đề do tôi tự viết (không chép đề thật), kèm đáp án và lý do.</p>
<p><strong>Câu 1.</strong> Trang không có thẻ meta viewport, CSS có <code>@media (min-width: 768px) { … bố cục 3 cột … }</code>. Mở trên điện thoại, bạn thấy gì?<br><strong>Đáp án: bố cục 3 cột của desktop, bị thu nhỏ vừa màn hình.</strong> Vì không có thẻ, trình duyệt di động dùng layout viewport giả (cỡ desktop) nên điều kiện <code>min-width: 768px</code> đúng. Phương án hấp dẫn nhưng SAI: "một cột vì điện thoại hẹp" — trình duyệt chưa được báo bề rộng thật.</p>
<p><strong>Câu 2.</strong> Query nào đúng với viewport rộng <em>chính xác</em> 768px? (a) <code>(min-width: 768px)</code> (b) <code>(max-width: 767px)</code> (c) <code>(min-width: 769px)</code> (d) <code>(max-width: 767.98px)</code><br><strong>Đáp án: (a).</strong> <code>min-width</code> tính cả biên (≥). (b), (d) chỉ đúng khi nhỏ hơn 768; (c) đòi ít nhất 769.</p>
<p><strong>Câu 3.</strong> Hai khối <code>@media (min-width: 900px) { … 3 cột }</code> rồi <code>@media (min-width: 600px) { … 2 cột }</code> (đều đặt sau luật gốc). Ở 1000px bạn thấy mấy cột?<br><strong>Đáp án: 2 cột.</strong> Cả hai query cùng đúng, độ đặc hiệu bằng nhau nên khối viết sau (600px) thắng. Mobile-first phải xếp mốc nhỏ trước, lớn sau.</p>
<p><strong>Câu 4.</strong> <code>@media screen and (min-width: 600px), print { … }</code> áp dụng khi nào?<br><strong>Đáp án:</strong> khi màn hình rộng từ 600px trở lên, <em>hoặc</em> khi in (dấu phẩy = HOẶC). Sai khi nghĩ cả hai điều kiện phải cùng đúng — đó là chức năng của <code>and</code>.</p>
<p><strong>Câu 5.</strong> Dòng nào là thẻ viewport chuẩn? (a) <code>&lt;meta name="viewpoint" content="width=device-width"&gt;</code> (b) <code>&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;</code> (c) <code>&lt;meta viewport="device-width"&gt;</code> (d) <code>&lt;viewport width="device-width"&gt;</code><br><strong>Đáp án: (b).</strong> (a) gõ nhầm "viewpoint", trình duyệt bỏ qua; (c), (d) không phải cú pháp meta.</p>
<p><strong>Câu 6 (đọc mã, chọn đáp án).</strong> Cho mã mobile-first dưới đây. Ở viewport rộng 899px, 900px và 600px, bố cục có mấy cột?</p>
<pre><code class="language-css">.cards { display: grid; grid-template-columns: 1fr; }
@media (min-width: 600px) { .cards { grid-template-columns: repeat(2, 1fr); } }
@media (min-width: 900px) { .cards { grid-template-columns: repeat(3, 1fr); } }</code></pre>
<p><strong>Đáp án: 2 / 3 / 2.</strong> Ở 899px: <code>min-width: 600px</code> đúng, <code>min-width: 900px</code> sai ⇒ 2 cột. Ở 900px: cả hai đúng, khối sau thắng ⇒ 3 cột (biên 900 được tính). Ở 600px: chỉ khối 600 đúng ⇒ 2 cột. Cách làm: với mỗi bề rộng, gạch những <code>min-width</code> lớn hơn nó, lấy khối còn lại đứng sau cùng.</p>
<p><strong>Câu 7.</strong> Kiểu viết nào dùng <code>max-width</code> làm điều kiện chính? (a) mobile-first (b) desktop-first (c) cả hai như nhau (d) không kiểu nào<br><strong>Đáp án: (b).</strong> Mobile-first = <code>min-width</code> (thêm khi màn lớn lên); desktop-first = <code>max-width</code> (gỡ bớt khi màn nhỏ đi). Phương án (a) hấp dẫn vì nhiều người nhớ nhầm "mobile" ⇒ "max".</p>
<p><strong>Câu 8.</strong> Cho mã bên dưới. Ở 599px, 600px, 899.5px và 900px, nền <code>.box</code> có màu vàng không?</p>
<pre><code class="language-css">@media (min-width: 600px) and (max-width: 899.98px) { .box { background: gold; } }</code></pre>
<p><strong>Đáp án: không / có / có / không.</strong> <code>and</code> đòi cả hai điều kiện cùng đúng: khoảng 600 ≤ rộng ≤ 899.98. 599 nhỏ hơn 600 ⇒ không; 600 chạm biên dưới ⇒ có; 899.5 nằm trong khoảng ⇒ có; 900 vượt 899.98 ⇒ không.</p>
<p><strong>Dạng PE (dạng thường gặp — hãy chuẩn bị theo hướng này):</strong> cho ảnh trang ở máy tính (3 cột thẻ) và ảnh ở điện thoại (1 cột), yêu cầu dựng một HTML/CSS khớp cả hai. Khung sườn tham khảo:</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Trang sự kiện&lt;/title&gt;
  &lt;link rel="stylesheet" href="style.css"&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;main class="cards"&gt; &lt;!-- các thẻ .card ở đây --&gt; &lt;/main&gt;
&lt;/body&gt;
&lt;/html&gt;

/* style.css */
* { box-sizing: border-box; }
.cards { display: grid; gap: 16px; padding: 16px; grid-template-columns: 1fr; }
@media (min-width: 600px) { .cards { grid-template-columns: repeat(2, 1fr); } }
@media (min-width: 900px) { .cards { grid-template-columns: repeat(3, 1fr); } }</code></pre>
<p>Danh sách tự chấm: (1) có thẻ viewport trong <code>&lt;head&gt;</code>; (2) luật gốc là bố cục điện thoại, @media dùng <code>min-width</code> và xếp mốc nhỏ trước; (3) kéo viewport từ 320px đến 1400px, không có thanh cuộn ngang; (4) lưu đúng tên tệp mà đề yêu cầu (lỗi mất điểm hay gặp: sai đường dẫn, quên thẻ viewport, nộp sai tệp).</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Mobile-first, vài mốc dùng chung.</strong> Nhóm thống nhất 2–3 mốc (hoặc dùng mốc của Bootstrap/Tailwind) và ghi vào quy ước; không ai tự chế thêm số 827px.</li>
<li><strong>Kiểm ở bề rộng thật của khách hàng.</strong> Không chỉ "điện thoại" và "laptop": thử cả giữa chừng, nhất là quanh các mốc (599/600, 899/900) vì lỗi hay nằm sát biên.</li>
<li><strong>Kiểm trên điện thoại thật</strong> ít nhất một lần trước khi nghiệm thu. Device mode là bước nhanh để lặp, không thay thế được máy thật.</li>
<li><strong>Đặt tên mốc (như <code>md</code>, <code>lg</code>) bằng công cụ ngoài CSS thuần</strong> — ví dụ Sass (công cụ cho viết CSS có biến, rồi biên dịch ra CSS thường), hoặc framework như Bootstrap/Tailwind — để đổi một chỗ là đổi cả dự án. Cần công cụ vì biến CSS thuần (<code>var(--md)</code>, tên chuẩn là <em>custom property</em>) <strong>không dùng được bên trong điều kiện <code>@media</code></strong>: <code>@media (min-width: var(--md))</code> không hoạt động. Công cụ thay con số vào trước khi trình duyệt nhìn thấy CSS. Khoá này không dạy Sass; bạn chỉ cần biết lý do.</li>
<li><strong>Ưu tiên cách co giãn không cần mốc</strong> (<code>auto-fit</code>, <code>clamp()</code>, bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">4.3</a>) và chỉ dùng @media khi cấu trúc thật sự phải đổi — ít mốc hơn là ít lỗi hơn.</li>
<li><strong>Đồ án SWP391 / OJT.</strong> Chỉ định một người rà soát "responsive" trước mỗi lần demo: bật device mode ở 375, 768 và 1280, chụp màn hình dán vào báo cáo. Bạn dùng Node/Express ở backend, nhưng server không biết khách rộng bao nhiêu px — responsive là việc của HTML/CSS ở trình duyệt. Thử mở cuongthai.com, F12, bật device mode và kéo hẹp: xem phần giao diện nào đổi, đổi ở khoảng nào.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>"Thẻ viewport để làm gì? Thiếu thì sao?"</strong> — Trả lời: nó cho trình duyệt di động biết dùng bề rộng thật của thiết bị làm layout viewport. Thiếu thì trình duyệt giả bề rộng cỡ desktop rồi thu nhỏ trang, nên media query theo bề rộng không hoạt động như mong đợi; kèm <code>initial-scale=1</code> và không khoá phóng to.</li>
<li><strong>"Mobile-first khác desktop-first thế nào, bạn chọn gì?"</strong> — Trả lời: mobile-first lấy bố cục điện thoại làm luật gốc rồi dùng <code>min-width</code> để thêm; desktop-first ngược lại với <code>max-width</code>. Tôi chọn mobile-first vì ít ghi đè, không hở giữa các mốc, và buộc ưu tiên nội dung chính.</li>
<li><strong>"Bạn chọn breakpoint dựa vào đâu?"</strong> — Trả lời: dựa vào nội dung, không dựa vào tên thiết bị: kéo từ hẹp đến rộng, mốc đặt chỗ bố cục bắt đầu xấu; với lưới thẻ tính được bằng <code>2 × lề + n × cỡ tối thiểu + (n − 1) × khe</code>; giữ ít mốc và thống nhất trong nhóm.</li>
</ol>

<h3>Liên kết với khoá khác</h3>
<p>Phần nền này bạn có thể đã học trong khoá Nền tảng Web: <a href="/courses/web-foundations/learn?lessonSlug=wf-3-5-responsive">Web Foundations bài 3.5 — Thiết kế responsive</a>; bài này bám đề WED201c và có số đo thật cho từng mốc. Nền tảng bố cục: <a href="/courses/web-foundations/learn?lessonSlug=wf-3-3-flexbox">bài 3.3 — Flexbox</a> và <a href="/courses/web-foundations/learn?lessonSlug=wf-3-4-css-grid">bài 3.4 — CSS Grid</a>. Muốn học sâu cách làm giao diện chuyên nghiệp: khoá <a href="/courses/ux-ui-for-developers">UX/UI for Developers</a>. Sau này, các tiền tố <code>md:</code>, <code>lg:</code> của <a href="/courses/tailwind-css">Tailwind CSS</a> chính là các <code>@media (min-width: …)</code> bạn vừa học. Luyện trắc nghiệm ở <a href="/exam?course=WED201c">Phòng thi WED201c</a>. Tiếp theo: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">4.3 — Ảnh linh hoạt, chữ responsive và cách định cỡ hiện đại</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo thư mục <code>wed201c-4-2</code>. Gõ lại <strong>trang 03</strong> (Grid, ba cột). Mở device mode, ghi ra giấy số cột ở 375, 599, 600, 899, 900, 1280 — trước khi nhìn, tự dự đoán.</li>
<li>Đổi nội dung thành đề tài dự án bạn chọn ở bài 0.4 (tên quán, CLB, portfolio…). Đặt cho mỗi thẻ cỡ tối thiểu 300px; tính mốc 2 cột và 3 cột bằng công thức (lề và khe giữ 16px), sửa CSS rồi đo ở sát hai bên mốc.</li>
<li>Xoá dòng viewport, chọn một tên điện thoại trong device mode, tải lại và mô tả (một câu) cái bạn thấy. Trả dòng lại.</li>
<li>Đảo thứ tự hai khối @media của trang 03 (900 trước, 600 sau). Dự đoán số cột ở 1000px, kiểm bằng DevTools, rồi sửa lại.</li>
</ol>
<p><strong>Đạt khi:</strong> bảng số cột bạn ghi ở bước 1 khớp với <code>1, 1, 2, 2, 3, 3</code>; mốc bạn tính ở bước 2 khớp với số đo thẻ (đúng 300px ở mốc); và bạn giải thích được vì sao bước 4 cho kết quả khác.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Viewport (khung nhìn)</span><span class="v">Vùng trình duyệt dùng để hiển thị trang; media query so bề rộng của nó.</span></div>
<div class="kv"><span class="k">Media query (truy vấn phương tiện)</span><span class="v">Điều kiện <code>@media</code> hỏi về màn hình/thiết bị; đúng thì áp các luật bên trong.</span></div>
<div class="kv"><span class="k">Breakpoint (điểm gãy)</span><span class="v">Bề rộng tại đó bố cục đổi, ví dụ 600px hay 900px.</span></div>
<div class="kv"><span class="k">Mobile-first (ưu tiên di động)</span><span class="v">Luật gốc là bố cục điện thoại; dùng <code>min-width</code> để thêm khi màn lớn.</span></div>
<div class="kv"><span class="k">Desktop-first (ưu tiên máy tính)</span><span class="v">Luật gốc là bố cục lớn; dùng <code>max-width</code> để bớt khi màn nhỏ.</span></div>
<div class="kv"><span class="k">Layout viewport (khung nhìn bố cục)</span><span class="v">Bề rộng mà trình duyệt dùng để dàn trang; điện thoại thiếu thẻ viewport giả nó rộng cỡ desktop.</span></div>
<div class="kv"><span class="k">Device pixel ratio / DPR (tỉ lệ điểm ảnh thiết bị)</span><span class="v">Số điểm ảnh vật lý trên một CSS pixel; không đổi ý nghĩa của <code>px</code> trong CSS.</span></div>
<div class="kv"><span class="k">Device mode (chế độ thiết bị)</span><span class="v">Tính năng DevTools giả lập màn hình điện thoại ngay trên máy tính.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Thẻ <code>&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;</code> trong <code>&lt;head&gt;</code> là bắt buộc; thiếu nó, điện thoại giả bề rộng cỡ desktop và media query "nói dối".</li>
<li><code>min-width</code> là "từ N trở lên", <code>max-width</code> là "đến N trở xuống", cả hai tính luôn biên; <code>and</code> là VÀ, dấu phẩy là HOẶC.</li>
<li>Mobile-first: luật gốc cho màn nhỏ, chỉ dùng <code>min-width</code>, mốc nhỏ trước mốc lớn; ghép <code>max-width: 599px</code> với <code>min-width: 600px</code> có kẽ hở ở số lẻ.</li>
<li>Media query không tăng độ ưu tiên: khối @media đặt trước luật gốc sẽ bị đè; luôn viết luật gốc trước.</li>
<li>Chọn breakpoint theo nội dung (kéo từ hẹp đến rộng, hoặc tính bằng công thức), giữ 2–3 mốc, đo lại bằng DevTools.</li>
<li>Bố cục 1 → 2 → 3 cột bằng Grid (<code>repeat(n, 1fr)</code>) hoặc Flex (<code>flex-basis</code> với <code>calc()</code>); device mode giả lập chứ không thay máy thật; ẩn bằng CSS không phải bảo mật.</li>
</ul>
<p>Tài liệu để đọc thêm:</p>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_media_queries/Using_media_queries" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — Using media queries</span><span class="lc-sub">Cú pháp @media đầy đủ: loại, đặc tính, and/or/not và kiểu viết khoảng.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTML/Viewport_meta_tag" target="_blank" rel="noopener">
  <span class="lc-ico">📱</span>
  <span class="lc-body"><span class="lc-title">MDN — Viewport meta tag</span><span class="lc-sub">Giải thích từng giá trị của thẻ viewport và vì sao không nên khoá phóng to.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Responsive_design" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">MDN — Responsive design (Learn web development)</span><span class="lc-sub">Bài học nhập môn thiết kế responsive của MDN, đọc song song bài này.</span></span>
</a>
<a class="link-card" href="https://getbootstrap.com/docs/5.3/layout/breakpoints/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Bootstrap 5.3 — Breakpoints</span><span class="lc-sub">Bảng mốc mặc định và cách Bootstrap dùng min-width mobile-first.</span></span>
</a>
<a class="link-card" href="https://www.coursera.org/learn/responsivedesign" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera — Advanced Styling with Responsive Design (MOOC 4)</span><span class="lc-sub">Khoá chính của môn WED201c cho phần responsive: học song song với bài này.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.3 — Fluid images, responsive typography and modern sizing|||4.3 — Ảnh linh hoạt, chữ responsive và cách định cỡ hiện đại",
      slug: "wed201c-d4-3-anh-chu-linh-hoat",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Ảnh co theo khung, srcset/picture, object-fit, chữ rem/vw/clamp(), min()/max(), aspect-ratio và ẩn/hiện theo màn hình có kể đến trợ năng, đều có số đo thật từ Chrome.",
      content: `
<div class="ml-en">
<span class="eyebrow">WED201c · Chapter 4 · Lesson 4.3 · MOOC 4 (session 8–9, CLO4)</span>
<h2>Images shrink to fit their box, text scales with the screen, boxes keep their shape: four habits that keep a page intact at any screen size</h2>
<p class="lead">Lesson 4.2 taught you to change the <em>layout</em> by screen. But a page still breaks if a 1600px image sits in a 300px box, or if a heading is as wide as a whole phone screen. This lesson covers the rest of responsive design: <strong>fluid images</strong> (<code>max-width</code>, <code>srcset</code>/<code>sizes</code>, <code>&lt;picture&gt;</code>, <code>object-fit</code>), <strong>fluid text</strong> (<code>rem</code>, <code>vw</code>, <code>clamp()</code>), <strong>modern sizing</strong> (<code>min()</code>, <code>max()</code>, <code>aspect-ratio</code>, <code>ch</code>) and <strong>showing/hiding by screen</strong> without harming screen-reader users. Every point comes with real measurements from Chrome so you can check it yourself.</p>
<p>This lesson matches <strong>MOOC 4 (Advanced Styling with Responsive Design), session 8–9 on FLM, CLO4</strong>: responsive images, text units and building flexible pages. I could not check each MOOC 4 video, so treat this as the closest match, not a video-by-video map. It builds on <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-7-anh-lien-ket-bang">lesson 1.7</a> (the image tag, <code>alt</code>, a first look at <code>srcset</code>), <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-7-box-model">lesson 2.7</a> (box model), <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-8-don-vi-mau-nen">lesson 2.8</a> (the units <code>rem</code>, <code>em</code>, <code>vw</code>), <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-responsive">lesson 4.1</a> and <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">lesson 4.2</a> (viewport, media queries). I do not copy those lessons; I recall only what is needed, then go deeper.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Parts 1–3</span><span class="lz-t">Images</span><span class="lz-d">Shrink to the box, load the right size per screen, crop to the right shape.</span></div>
  <div class="lz-step"><span class="lz-k">Part 4</span><span class="lz-t">Text</span><span class="lz-d">Font size grows with the screen yet still respects the size the user chose.</span></div>
  <div class="lz-step"><span class="lz-k">Part 5</span><span class="lz-t">Sizing</span><span class="lz-d">min(), max(), clamp(), ch, dvh: one line instead of a pile of @media.</span></div>
  <div class="lz-step"><span class="lz-k">Part 6</span><span class="lz-t">Show/hide</span><span class="lz-d">Hide by screen, and hide in a way that does not break accessibility.</span></div>
</div>

<h3>Part 1 — Fluid images: an image never larger than the box that holds it</h3>
<p><strong>Analogy:</strong> an image is a painting and its container is the picture frame. If the painting is bigger than the frame, it sticks out. By default an <code>&lt;img&gt;</code> <em>does not know</em> how wide its parent is: it shows at the file's native size (or the size given by the HTML <code>width</code>/<code>height</code> attributes). On a 360px phone, an 800px image overflows the screen and creates a horizontal scrollbar.</p>
<p>The classic fix is two lines. <strong><code>max-width: 100%</code></strong> means "the image may not be wider than 100% of its <em>parent box</em>". <strong><code>height: auto</code></strong> means "compute the height from the original ratio". Forgetting the second line is the most common beginner error (see the trap below).</p>
<pre><code class="language-css">/* Written once for the whole site */
img {
  max-width: 100%;   /* never wider than the parent box */
  height: auto;      /* height follows the original ratio */
  display: block;    /* removes the gap under an inline image */
}</code></pre>
<p>Add <code>display: block</code> because <code>&lt;img&gt;</code> is <strong>inline</strong> by default (it sits in the line of text), so a small gap, like line spacing, usually appears beneath it. Switching to <code>block</code> removes the gap.</p>
<p>In HTML, keep <code>width</code> and <code>height</code> on the image tag (native pixel numbers, no "px"):</p>
<pre><code class="language-html">&lt;!-- The numbers in width/height are the file’s native pixels, not the displayed size --&gt;
&lt;img src="anh-800.png" width="800" height="500" alt="Nhóm sinh viên làm việc tại Hackathon"&gt;</code></pre>
<p>These two attributes are not there to decide the displayed size (CSS does that). They tell the browser the image's <strong>aspect ratio</strong> <em>before</em> it finishes downloading, so it can reserve the right space. Without reserved space, everything below is pushed down when the image arrives and the page "jumps". That effect is called <strong>layout shift</strong>; Google measures it with the <strong>CLS</strong> metric (Cumulative Layout Shift), one of the <strong>Core Web Vitals</strong> (a group of page-experience metrics Google announced in 2020). You will measure it in lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-5-thu-nghiem-kiem-tra">4.5</a>.</p>
<p>Three boxes 300px wide, the same 800×500 image in the HTML (page <code>01-anh-tran-khung.html</code>). I asked Chrome to measure:</p>
<div class="out">## 01-anh-tran-khung.html   (khung rộng 300px; ảnh gốc 800x500, có width/height trong HTML)
A | ảnh 800 x 500 | khung 300 | TRÀN | tỉ lệ 1.6
B | ảnh 296 x 185 | khung 300 | vừa | tỉ lệ 1.6
C | ảnh 296 x 500 | khung 300 | vừa | tỉ lệ 0.592</div>
<p><em>Reading it:</em> (the output is in Vietnamese: "<code>ảnh</code>" = image, "khung" = box, "<code>TRÀN</code>" = overflows, "<code>vừa</code>" = fits, "<code>tỉ lệ</code>" = ratio.) Row A: no rule ⇒ the image stays 800×500 and <strong>overflows</strong> the 300 box. Row B: the image is 296×185, ratio 1.6, exactly the original ratio (800/500 = 1.6). It is 296 rather than 300 because the box has a 2px border on each side. Row C: it also "fits" in width, but it is 500 tall and the ratio drops to 0.592 ⇒ the image is <strong>distorted</strong>, stretched like a funhouse mirror.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>max-width: 100%</code> without <code>height: auto</code> distorts the image.</strong> The HTML attribute <code>height="500"</code> still forces a 500px height even though the width was squeezed to 296 (row C above). How to avoid it: always write the pair <code>max-width: 100%; height: auto;</code> together, usually once for the whole site: <code>img { max-width: 100%; height: auto; }</code>.</p></div>
<p><strong>Real situation.</strong> The cuongthai.com site lets users upload images, and the files are stored on Cloudflare R2. User images come in every size, from multi-thousand-pixel phone photos to tiny ones. Your CSS must not trust image dimensions: the <code>max-width: 100%; height: auto</code> rule is a mandatory safety net. Same in the SWP391 group project: product photos are taken by team members at different sizes, and one image missing the rule makes the whole page overflow sideways when the lecturer opens it on a phone.</p>
<p><strong>Vector images (SVG)</strong> such as logos and icons are different: they are drawn from formulas, so they stay sharp at any size and need no multiple files. Still add <code>max-width: 100%</code> as with normal images. CSS <strong>background</strong> images (<code>background-image</code>) have no <code>srcset</code>; to switch files by screen, change the <code>url(...)</code> inside <code>@media</code> (lesson 4.2). How to fill the box and choose the part of the image to keep for background images is at the end of Part 3.</p>

<h3>Part 2 — Load the right image for the right screen: srcset, sizes and picture</h3>
<p><strong>Analogy:</strong> you order pizza. Alone, the shop sends a small one; with a group, a large one. Sending the large one to a person alone wastes money; sending the small one to a group is not enough. Images work the same way: sending a 1600px image to a 360px phone wastes data (users on a limited plan or weak network pay with waiting time); sending a 400px image to a Retina screen looks blurry. The solution: give the browser <strong>a menu of image sizes</strong> and let it choose.</p>
<p>Recall from lesson 4.2: screens have a <strong>DPR</strong> (device pixel ratio): a Retina screen with DPR 2 paints one CSS pixel with 2×2 physical pixels. For the image to look sharp there, the file must be twice as wide as the number of CSS pixels it occupies.</p>
<h4>srcset with width descriptors <code>w</code></h4>
<pre><code class="language-html">&lt;!-- Three files, 400, 800 and 1600 pixels wide. From 900px the image takes about a third of the width, below that the full width. --&gt;
&lt;img
  src="anh-800.png"
  srcset="anh-400.png 400w, anh-800.png 800w, anh-1600.png 1600w"
  sizes="(min-width: 900px) 33vw, 100vw"
  width="800" height="500" alt="Ảnh mẫu"&gt;</code></pre>
<div class="kv-grid">
<div class="kv"><span class="k">srcset</span><span class="v">A list of candidates: each entry is "file name + a number". The number <code>400w</code> means the file is <strong>400 real pixels wide</strong> (not the display size).</span></div>
<div class="kv"><span class="k">sizes</span><span class="v">A declaration of "how wide this image will be on the page". Read left to right; the first entry whose condition is true is used; the last entry, with no condition, is the default.</span></div>
<div class="kv"><span class="k">src</span><span class="v">The fallback file for old browsers and tools that do not understand <code>srcset</code>. Always required.</span></div>
</div>
<p>Why declare <code>sizes</code>? Because the browser must choose the image <strong>early</strong>, while reading the HTML, when the CSS may not be loaded yet, so it does not know how wide the column will be. You "declare in advance". The selection process:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read sizes</span><span class="lz-d">Viewport 1280 wide ⇒ the condition min-width: 900px is true ⇒ the image takes 33vw.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Convert to pixels</span><span class="lz-d">33vw of 1280 ≈ 422 CSS px (the number you <em>declare</em>, not yet the real width); multiply by DPR (1 or 2) ⇒ the number of pixels needed.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Choose a file</span><span class="lz-d">Take the smallest file with w ≥ the need; if none is big enough, take the largest.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Download exactly one</span><span class="lz-d">Only the chosen file is downloaded. The others stay untouched.</span></div>
</div>
<p>Page <code>02-srcset.html</code> has three files (400w, 800w, 1600w; blue, green and orange so you can see which was chosen). I asked Chrome which file it picked at six widths, on a DPR 1 screen and then DPR 2. The last column is a second image on the same page that wrongly declares <code>sizes="100vw"</code> (more below).</p>
<div class="out">## 02-srcset.html   DPR 1   (rộng khung nhìn | rộng ảnh hiển thị CSS px | tệp khi sizes ĐÚNG | tệp khi sizes=100vw SAI)
360 | 326 | anh-400.png | anh-400.png
414 | 380 | anh-800.png | anh-800.png
768 | 734 | anh-800.png | anh-800.png
899 | 865 | anh-1600.png | anh-1600.png
900 | 276.66 | anh-400.png | anh-1600.png
1280 | 343.33 | anh-800.png | anh-1600.png</div>
<div class="out">## 02-srcset.html   DPR 2   (rộng khung nhìn | rộng ảnh hiển thị CSS px | tệp khi sizes ĐÚNG | tệp khi sizes=100vw SAI)
360 | 326 | anh-800.png | anh-800.png
414 | 380 | anh-1600.png | anh-1600.png
768 | 734 | anh-1600.png | anh-1600.png
899 | 865 | anh-1600.png | anh-1600.png
900 | 276.66 | anh-800.png | anh-1600.png
1280 | 343.33 | anh-1600.png | anh-1600.png</div>
<p><em>Reading it</em> (Vietnamese header: "<code>rộng khung nhìn</code>" = viewport width, "<code>rộng ảnh hiển thị</code>" = displayed image width, "<code>tệp khi sizes ĐÚNG</code>" = file when sizes is CORRECT, "SAI" = WRONG): at DPR 1, a 360 viewport picks the 400w file (just enough); 414 picks 800w (400 is not enough); 899 picks 1600w because the image takes the full width. At 900, <code>sizes</code> says the image is only 33vw, so Chrome goes back to the 400w file. On DPR 2 everything moves up one notch: 360 must take 800w, 1280 takes 1600w, because twice as many pixels are needed. I also wrote a function that models the three-step rule above (<code>22-chon-srcset.mjs</code>) and compared it with Chrome:</p>
<div class="out">rộng khung nhìn | DPR | sizes ĐÚNG cho ra (px) | cần (px) | mô hình | Chrome | khớp?   ||   sizes=100vw SAI: mô hình | Chrome | khớp?
360 | 1 | 360 | 360 | anh-400.png | anh-400.png | KHỚP   ||   anh-400.png | anh-400.png | KHỚP
414 | 1 | 414 | 414 | anh-800.png | anh-800.png | KHỚP   ||   anh-800.png | anh-800.png | KHỚP
768 | 1 | 768 | 768 | anh-800.png | anh-800.png | KHỚP   ||   anh-800.png | anh-800.png | KHỚP
899 | 1 | 899 | 899 | anh-1600.png | anh-1600.png | KHỚP   ||   anh-1600.png | anh-1600.png | KHỚP
900 | 1 | 297 | 297 | anh-400.png | anh-400.png | KHỚP   ||   anh-1600.png | anh-1600.png | KHỚP
1280 | 1 | 422.4 | 422.4 | anh-800.png | anh-800.png | KHỚP   ||   anh-1600.png | anh-1600.png | KHỚP
360 | 2 | 360 | 720 | anh-800.png | anh-800.png | KHỚP   ||   anh-800.png | anh-800.png | KHỚP
414 | 2 | 414 | 828 | anh-1600.png | anh-1600.png | KHỚP   ||   anh-1600.png | anh-1600.png | KHỚP
768 | 2 | 768 | 1536 | anh-1600.png | anh-1600.png | KHỚP   ||   anh-1600.png | anh-1600.png | KHỚP
899 | 2 | 899 | 1798 | anh-1600.png | anh-1600.png | KHỚP   ||   anh-1600.png | anh-1600.png | KHỚP
900 | 2 | 297 | 594 | anh-800.png | anh-800.png | KHỚP   ||   anh-1600.png | anh-1600.png | KHỚP
1280 | 2 | 422.4 | 844.8 | anh-1600.png | anh-1600.png | KHỚP   ||   anh-1600.png | anh-1600.png | KHỚP
Mô hình khớp Chrome ở cả 24 phép thử.</div>
<div class="callout warn"><p><strong>Why two sets of "image width" numbers?</strong> The column <em>"sizes cho ra"</em> (what <code>sizes</code> yields) in the model table above (360, 422.4…) is the number you <strong>declare</strong> through <code>sizes</code> (33vw of 1280 = 422.4). The column <em>"rộng ảnh hiển thị"</em> (displayed image width) in the Chrome table before it (326, 343.33…) is what Chrome <strong>actually measured</strong> on the page, after the layout subtracted the page margins and the gap between columns, so it is smaller (at 1280 the real image is only 343.33 wide, at 900 it is 276.66). The two numbers <strong>need not match exactly</strong>: the browser picks the file from the <em>declared</em> number, not from the final measured one. At most widths both numbers lead to the same file; only at 1280 (DPR 1) does the declared 422.4 pick 800w while the real 343.33 would need just 400w: one notch off, a little extra data but the image is still sharp. For a tighter fit, edit <code>sizes</code> to be closer to the real layout (for example <code>27vw</code> ≈ 346px at 1280). What to avoid is declaring something far off, like <code>100vw</code> when the image takes a third.</p></div>
<p>The model matches Chrome in all 24 tests, so you can use it to <em>predict</em> (and prediction is what exams like to ask). But remember: the HTML standard lets a browser decide differently (for example reuse an image already in cache, or save data). Your job is to <em>supply the choices and declare them honestly</em>, not to give orders.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a wrong <code>sizes</code> makes the browser download an image that is too big (or too small).</strong> Look at the last column: same layout, but declaring <code>sizes="100vw"</code> while the image really takes about a third of the width makes Chrome download the <strong>1600w</strong> file at 900 and 1280 instead of 400w/800w: wasted data with no visible sharpness gain. Omitting <code>sizes</code> entirely makes the browser assume <code>100vw</code>. How to avoid it: open DevTools, see how wide the image really is, and write <code>sizes</code> to match the CSS layout; whenever the layout changes, update <code>sizes</code>.</p></div>
<h4>srcset with density descriptors <code>x</code></h4>
<p>For images with a <strong>fixed size</strong> (a logo, an avatar always 64px) you do not need <code>sizes</code>; just say "version for normal screens, version for double-density screens":</p>
<pre><code class="language-html">&lt;!-- The logo always displays at 64px: a normal version and a double-density version --&gt;
&lt;img src="logo-64.png" srcset="logo-64.png 1x, logo-128.png 2x" width="64" height="64" alt="Logo CLB"&gt;</code></pre>
<p>Do not mix <code>w</code> and <code>x</code> in one <code>srcset</code>: mixing is invalid.</p>
<h4>&lt;picture&gt; and &lt;source&gt;: when you must decide, not just hint</h4>
<p><code>srcset</code> is only a <em>hint</em> about size for the same picture. There are two things it cannot do, and <code>&lt;picture&gt;</code> does them:</p>
<ol>
<li><strong>Art direction</strong> (cropping/composing the image differently per screen). A wide shot of the student team on a large screen, but a tall crop closer to the faces on a phone, rather than just shrinking. You change the picture, not just its size.</li>
<li><strong>Format fallback</strong>: WebP or AVIF files are much smaller than JPEG at the same quality, but old browsers cannot read them. You offer several formats and the browser takes the first one it understands.</li>
</ol>
<pre><code class="language-html">&lt;!-- Phone: a tall 4:5 image. From 700px up: a wide 8:5 image. --&gt;
&lt;picture&gt;
  &lt;source media="(min-width: 700px)" srcset="anh-800.png"&gt;
  &lt;img src="anh-doc-400.png" width="400" height="500" alt="Các nhóm sinh viên làm việc tại Hackathon"&gt;
&lt;/picture&gt;</code></pre>
<p>Rule: the browser walks the <code>&lt;source&gt;</code> elements <strong>from top to bottom</strong> and takes the first one whose conditions (<code>media</code>, <code>type</code>) are true; if none is, it uses the final <code>&lt;img&gt;</code>. The <code>&lt;img&gt;</code> is <strong>required</strong> and is where you put <code>alt</code>, <code>width</code>, <code>height</code>, <code>class</code>: <code>&lt;source&gt;</code> only picks a file. CSS is also written for <code>img</code> (<code>max-width: 100%</code>…), not for <code>picture</code>. Testing page <code>03-picture.html</code> in Chrome:</p>
<div class="out">## 03-picture.html   DPR 1   (rộng khung nhìn | tệp được chọn | cỡ gốc)
375 | anh-doc-400.png | 400x500
699 | anh-doc-400.png | 400x500
700 | anh-800.png | 800x500
1280 | anh-800.png | 800x500</div>
<p><em>Reading it</em> (Vietnamese header: "<code>tệp được chọn</code>" = chosen file, "<code>cỡ gốc</code>" = native size): below 700px the tall 400×500 image is used (purple); from exactly 700px it is the wide 800×500 image (green). <code>min-width: 700px</code> includes 700 (see lesson 4.2). DPR 2 gives the same result at these four widths because each <code>&lt;source&gt;</code> here has just one file to choose from.</p>
<p>The format-selection form (same size, different formats):</p>
<pre><code class="language-html">&lt;!-- The browser takes the first format it understands, top to bottom --&gt;
&lt;picture&gt;
  &lt;source type="image/avif" srcset="bia.avif"&gt;
  &lt;source type="image/webp" srcset="bia.webp"&gt;
  &lt;img src="bia.jpg" width="1200" height="600" alt="Ảnh bìa"&gt;
&lt;/picture&gt;</code></pre>
<p>Two more attributes on <code>&lt;img&gt;</code>: <code>loading="lazy"</code> (lazy loading: images off screen are not loaded until the user scrolls near them) for images <strong>below the first screen</strong>; do not set it on the big hero image at the top, because that image is usually what the <strong>LCP</strong> metric (Largest Contentful Paint, the moment the largest piece of content appears) measures, and delaying it slows the page. The hero should load immediately (you may add <code>fetchpriority="high"</code> to say "prioritise this one").</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — using <code>&lt;picture&gt;</code> only to change size, or forgetting the <code>&lt;img&gt;</code> inside it.</strong> Changing the size of the same picture only needs <code>srcset</code> + <code>sizes</code> on an <code>&lt;img&gt;</code>: shorter, and it lets the browser optimise for the network. A <code>&lt;picture&gt;</code> without an <code>&lt;img&gt;</code> inside shows nothing. Use <code>&lt;picture&gt;</code> when (1) you crop the image differently by screen or (2) you need a format fallback.</p></div>

<h3>Part 3 — Keep the image in its frame: object-fit, object-position and aspect-ratio</h3>
<p><strong>Analogy:</strong> you slot a family photo into a ready-made frame. An 8:5 photo in a 3:2 frame has three options: stretch the photo to fit (distorted faces), leave empty margins, or enlarge the photo and cut off the extra edge. Those three are exactly <code>fill</code>, <code>contain</code>, <code>cover</code>.</p>
<p><strong>When do you meet this?</strong> A news-card grid, one image per card, but the uploaders use all sorts of ratios. You fix the image box (<code>width: 100%; height: 160px</code>) so cards look even. Without <code>object-fit</code> the image is squeezed out of shape (<code>fill</code> is the default).</p>
<pre><code class="language-css">.the img {
  width: 100%;
  height: 160px;              /* a fixed box so the cards look even */
  object-fit: cover;          /* cover the box, no distortion, cut the excess */
  object-position: 50% 20%;   /* keep the upper part of the image */
}</code></pre>
<p>See it with your own eyes in page <code>04-object-fit.html</code>: six identical boxes; the image has red squares in four corners and a white circle in the middle so you can see what gets cut. Then see the calculation (<code>21-object-fit.mjs</code>; this follows the CSS standard's formulas, an 800×500 image into a 240×160 box):</p>
<div class="out">ảnh 800x500 (tỉ lệ 1.6) trong khung 240x160 (tỉ lệ 1.5)
kiểu | cỡ ảnh được vẽ | méo? | phần thấy trong khung | cắt | khung
fill | 240x160 | MÉO (x0.94) | 240x160 | không cắt | phủ kín khung
contain | 240x150 | không méo | 240x150 | không cắt | có dải trống
cover | 256x160 | không méo | 240x160 | cắt 6% ảnh | phủ kín khung
none | 800x500 | không méo | 240x160 | cắt 90% ảnh | phủ kín khung
scale-down | 240x150 | không méo | 240x150 | không cắt | có dải trống</div>
<p><em>Reading it</em> (Vietnamese: "<code>kiểu</code>" = mode, "<code>méo</code>" = distorted, "<code>không méo</code>" = not distorted, "<code>cắt</code>" = cropped, "<code>không cắt</code>" = not cropped, "<code>phủ kín khung</code>" = fills the box, "<code>có dải trống</code>" = has empty bands):</p>
<div class="kv-grid">
<div class="kv"><span class="k">fill</span><span class="v">Default. Squeezes the image to fit exactly, <strong>distorted</strong> if the ratios differ (here 0.94 horizontally compared with vertically).</span></div>
<div class="kv"><span class="k">contain</span><span class="v">Shrinks the image to <strong>fit entirely</strong> inside, keeping the ratio; leftover space becomes empty bands (the box background shows).</span></div>
<div class="kv"><span class="k">cover</span><span class="v">Enlarges the image to <strong>cover</strong> the box, keeping the ratio; the excess is cut. First choice for thumbnails, avatars, banners.</span></div>
<div class="kv"><span class="k">none</span><span class="v">Keeps the native size, centred, cutting the excess.</span></div>
<div class="kv"><span class="k">scale-down</span><span class="v">Like <code>none</code> or <code>contain</code>, whichever gives the smaller image.</span></div>
</div>
<p><code>cover</code> crops <em>evenly on both sides</em> by default (centred). When faces are near the top of the photo and the heads get cut, use <code>object-position</code> to move the "anchor": <code>object-position: top</code> or <code>50% 20%</code> (50% across, 20% down from the top).</p>
<h4>aspect-ratio: a box that keeps its shape, no hacks</h4>
<p>Since <code>aspect-ratio</code> arrived, you state the width : height ratio of a <em>box</em> (not just an image) and the browser computes the other dimension. Formerly developers used the <code>padding-top: 56.25%</code> hack (since 9 ÷ 16 = 0.5625) to build a 16:9 video frame. Now one line is enough:</p>
<pre><code class="language-css">.video { aspect-ratio: 16 / 9; }                       /* a video frame */
.vuong { aspect-ratio: 1; }                           /* a square box (1 / 1) */
.the img { width: 100%; aspect-ratio: 3 / 2; object-fit: cover; }   /* thumbnail */</code></pre>
<p>Page <code>07-aspect-ratio.html</code>, measured with Chrome (width × height, px):</p>
<div class="out">## 07-aspect-ratio.html   (rộng x cao, px)
rộng | 16/9 | 1/1 rộng 50% | 16/9 + width:100% + height:100px | 16/9 + chỉ height:100px | 16/9 + nội dung cao 400px | ảnh có width/height: aspect-ratio tính ra
375 | 343x192.94 | 171.5x171.5 | 343x100 | 177.77x100 | 343x400 | auto 800 / 500
768 | 736x414 | 368x368 | 736x100 | 177.77x100 | 736x414 | auto 800 / 500</div>
<p><em>Reading it</em> (Vietnamese header: "<code>rộng</code>" = width, "<code>chỉ height</code>" = only height, "<code>nội dung cao 400px</code>" = content 400px tall, "<code>tính ra</code>" = computed): the 16/9 box at viewport 375 is 343 wide (375 minus 2 × 16 margin) ⇒ 343 × 9 ÷ 16 = 192.94 tall. At 768, 736 × 9 ÷ 16 = 414. The 1/1 box at 50% width is a 171.5 × 171.5 square. The "width:100% + height:100px" column gives 343×100: the ratio is ignored. The "only height:100px" column: with no width set, the width is computed from the ratio (100 × 16 ÷ 9 = 177.77). The "content 400px tall" column at viewport 375: the box is 400 tall, not 192.94: the ratio is only a preference, and when content is taller the box grows. The last column: an image with <code>width="800" height="500"</code> in the HTML gets <code>aspect-ratio: auto 800 / 500</code> computed by the browser: this is the mechanism that reserves space in Part 1.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — setting both <code>width</code> and <code>height</code> on a box with <code>aspect-ratio</code> makes the ratio ignored.</strong> When both dimensions already have numbers, there is nothing left to compute (the "width:100% + height:100px" column above). The ratio only works when <em>at least one dimension is auto</em>. How to avoid it: declare only one dimension (usually the width) and let <code>aspect-ratio</code> handle the other.</p></div>
<p>The usual trio for thumbnails: <code>width: 100%; aspect-ratio: 3 / 2; object-fit: cover;</code>. Every card is the same height, every image fills its box, nothing is distorted, and because the ratio is known there is no layout shift when the image arrives.</p>

<h4>Background images (hero/banner): background-size, background-position, background-repeat</h4>
<p>A large cover image at the top of a page (a <strong>hero</strong>) and banner strips are often made with a <strong>CSS background image</strong> instead of an <code>&lt;img&gt;</code>, because text must sit <em>on top of</em> the image. Three properties to remember are the "siblings" of <code>object-fit</code>/<code>object-position</code>:</p>
<table>
<thead><tr><th>For an &lt;img&gt;</th><th>For a background image</th><th>Meaning</th></tr></thead>
<tbody>
<tr><td><code>object-fit: cover</code></td><td><code>background-size: cover</code></td><td>Fill the box, keep the ratio, crop the excess</td></tr>
<tr><td><code>object-fit: contain</code></td><td><code>background-size: contain</code></td><td>Shrink to fit entirely, leave empty bands</td></tr>
<tr><td><code>object-position: top</code></td><td><code>background-position: top</code> (or <code>50% 20%</code>)</td><td>Choose which part of the image survives the crop</td></tr>
<tr><td>(none)</td><td><code>background-repeat: no-repeat</code></td><td>By default a background image <strong>tiles</strong> if it is smaller than the box; turn that off</td></tr>
</tbody></table>
<p>A responsive hero example: use <code>min-height</code> (not <code>height</code>) so long text makes the hero grow; <code>cover</code> so the image always fills whether the box is wide or tall; <code>center</code> to keep the middle of the image; on phones switch to a portrait image with <code>@media</code>:</p>
<pre><code class="language-html">&lt;!-- A background image has no alt: use it for decoration only. The important content lives in the text. --&gt;
&lt;section class="hero"&gt;
  &lt;h1&gt;Hackathon FPT 2026&lt;/h1&gt;
&lt;/section&gt;</code></pre>
<pre><code class="language-css">.hero {
  min-height: 60vh;            /* MINIMUM height: if the text is long the hero grows */
  display: grid;
  place-items: center;         /* centre the heading in the hero */
  color: #fff;
  background-image:
    linear-gradient(rgb(0 0 0 / 45%), rgb(0 0 0 / 45%)),   /* a dark layer so white text stays readable */
    url("anh-1600.png");
  background-size: cover;      /* like object-fit: cover: fill the box, crop the excess */
  background-position: center; /* like object-position: keep the middle of the image */
  background-repeat: no-repeat;/* do not tile the image */
}
@media (max-width: 700px) {
  .hero {
    min-height: 45vh;
    background-image:
      linear-gradient(rgb(0 0 0 / 45%), rgb(0 0 0 / 45%)),
      url("anh-doc-400.png");  /* a smaller portrait image for phones */
    background-position: top center;   /* keep the top of the image (faces) */
  }
}</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — a background image has no <code>alt</code> and cannot switch files by screen with <code>srcset</code>.</strong> Screen-reader users do not know the image exists, so use background images for decoration only; an image that carries content (a product photo, an image with important text) must still be <code>&lt;img alt="…"&gt;</code>. Forget <code>min-height</code> and the hero is 0 tall because it has no content (a background image does not push the box taller). Forget <code>background-size</code> and the image shows at native size and then repeats like floor tiles.</p></div>

<h3>Part 4 — Responsive text: rem, em, vw and clamp()</h3>
<p><strong>Analogy:</strong> you project a lecture onto a screen. In a small room, medium text; in a big hall, larger text. But if you <em>fix</em> every font size from the start, the small room is cramped or the hall is unreadable. Responsive text grows with the screen.</p>
<p>A quick unit review (details in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-8-don-vi-mau-nen">lesson 2.8</a>):</p>
<table>
<thead><tr><th>Unit</th><th>Relative to…</th><th>Good for</th></tr></thead>
<tbody>
<tr><td><code>px</code></td><td>Nothing (CSS pixel)</td><td>Thin borders, shadows; avoid for font size</td></tr>
<tr><td><code>rem</code></td><td>The root font size on <code>&lt;html&gt;</code> (16px by default if the user changes nothing)</td><td><strong>Font size</strong>, spacing</td></tr>
<tr><td><code>em</code></td><td>The element's font size (or the parent's, when written on <code>font-size</code>)</td><td>Padding that scales with a button's text</td></tr>
<tr><td><code>vw</code></td><td>1% of the viewport width</td><td>The "flexible" ingredient inside <code>clamp()</code></td></tr>
<tr><td><code>ch</code></td><td>The width of the character "0" in the current font</td><td>Line length (<code>60ch</code>)</td></tr>
</tbody></table>
<h4>Why not fix text in px, and why not use vw alone</h4>
<p>Users have two ways to enlarge text: (a) change the browser's <strong>default font size</strong> in settings (people with weak eyesight), (b) <strong>zoom the page</strong> (Ctrl and +). Does your text "follow"? I tested it in Chrome at a 1000px viewport: I simulated (a) by changing the root size from 16 to 32px; I simulated (b) with 200% zoom (the viewport shrinks to 500 CSS px, then I double the result to get the real on-screen size):</p>
<div class="out">## 05-chu-clamp.html   Chữ có phóng theo người dùng không? (viewport 1000px; zoom 200% = viewport 500 CSS px, rồi ×2)
loại | cỡ ở 100% (px) | zoom 200% =&gt; cỡ thật trên màn hình (px) | đổi cỡ chữ gốc 16→32px =&gt; cỡ (px)
px 18px                        | 18 | 36 | 18
rem 1.125rem                   | 18 | 36 | 36
vw 2vw                         | 20 | 20 | 20
clamp(1rem,.5rem+2vw,2rem)     | 28 | 36 | 36</div>
<p><em>Reading it</em> (Vietnamese header: "<code>cỡ ở 100%</code>" = size at 100%, "<code>cỡ thật trên màn hình</code>" = real on-screen size, "<code>đổi cỡ chữ gốc</code>" = change the root font size): <code>18px</code> grows when zooming (36) but <strong>stays put</strong> when the user changes the default font size (still 18): the user's setting is ignored. <code>2vw</code> is worse: 20 at 100%, still 20 after 200% zoom (the viewport narrows, vw shrinks, the two cancel out), and still 20 when the root size changes. Text sized only in <code>vw</code> gives the user no way to enlarge it. <code>rem</code> grows in both. The <code>clamp()</code> on the last row, with <code>rem</code> lower and upper bounds, also grows in both experiments. This matters because WCAG 1.4.4 <strong>Resize Text</strong> (level AA) requires that users can enlarge text up to 200% without losing content or function; W3C also lists using only viewport units to size text among the "failure techniques" (practices judged as not meeting) for this criterion.</p>
<p>Golden rule: <strong>font sizes in <code>rem</code>; the flexible <code>vw</code> ingredient is always added to a <code>rem</code> part and clamped by <code>clamp()</code> with <code>rem</code> bounds</strong>. Set <code>html { font-size: 100%; }</code> (or omit it, since it is the default) to respect the size the user chose; never set <code>html { font-size: 14px }</code>.</p>
<h4>clamp(MIN, PREFERRED, MAX)</h4>
<p><strong>Analogy:</strong> an elevator with a basement limit and a roof limit. <code>clamp(1.5rem, 1rem + 2.5vw, 3rem)</code> says: "the ideal font size is <code>1rem + 2.5vw</code> (growing with the screen), but <strong>never smaller than 1.5rem</strong> and <strong>never larger than 3rem</strong>". Three parameters: the smallest value, the preferred value, the largest value.</p>
<pre><code class="language-css">h1 { font-size: clamp(1.5rem, 1rem + 2.5vw, 3rem); }                 /* 24px → 48px */
p  { font-size: clamp(1rem, 0.9rem + 0.5vw, 1.25rem); line-height: 1.5; }   /* 16px → 20px */</code></pre>
<p>Page <code>05-chu-clamp.html</code> sets five lines of text with <code>px</code>, <code>rem</code>, <code>vw</code> and <code>clamp()</code>. Chrome computes the font size at six widths:</p>
<div class="out">## 05-chu-clamp.html   (font-size tính ra, px)
rộng | px | rem | vw | clamp(1.5rem,1rem+2.5vw,3rem) | đoạn clamp(1rem,.9rem+.5vw,1.25rem)
320 | 32 | 32 | 12.8 | 24 | 16
480 | 32 | 32 | 19.2 | 28 | 16.8
600 | 32 | 32 | 24 | 31 | 17.4
900 | 32 | 32 | 36 | 38.5 | 18.9
1280 | 32 | 32 | 51.2 | 48 | 20
1600 | 32 | 32 | 64 | 48 | 20</div>
<p><em>Reading it</em> (Vietnamese: "<code>rộng</code>" = width, "<code>đoạn</code>" = paragraph): the <code>px</code> and <code>rem</code> columns stay at 32. The <code>vw</code> column runs 12.8 → 64: tiny on a phone, gigantic on a large screen. The <code>clamp</code> column starts at 24 (lower bound), grows, then stops at 48 from 1280 on (upper bound): exactly what we want.</p>
<h4>Calculate the formula yourself, do not guess numbers</h4>
<p>You want a heading of 24px at a 320px screen and 48px at a 1280px screen, growing evenly in between. That is a straight line, computed like grade-9 maths: slope = (48 − 24) ÷ (1280 − 320) = 0.025, meaning for each extra 1px of viewport the text grows 0.025px, i.e. <strong>2.5vw</strong>. Intercept = 24 − 0.025 × 320 = 16px = <strong>1rem</strong>. So <code>clamp(1.5rem, 1rem + 2.5vw, 3rem)</code> (24px = 1.5rem, 48px = 3rem). I wrote a function that does exactly this calculation:</p>
<pre><code class="language-javascript">// A shortened version of 20-tinh-clamp.mjs
function fluid(minPx, maxPx, minVw, maxVw) {
  const slope = (maxPx - minPx) / (maxVw - minVw);   // slope: extra text px per viewport px
  const base = minPx - slope * minVw;                // intercept (px)
  const r = (x) =&gt; Math.round(x * 10000) / 10000;
  return &#96;clamp(&#36;{r(minPx / 16)}rem, &#36;{r(base / 16)}rem + &#36;{r(slope * 100)}vw, &#36;{r(maxPx / 16)}rem)&#96;;
}
console.log(fluid(24, 48, 320, 1280));   // clamp(1.5rem, 1rem + 2.5vw, 3rem)</code></pre>
<div class="out">Đoạn văn  16px -&gt; 20px (320 -&gt; 1280)
  clamp(1rem, 0.9167rem + 0.4167vw, 1.25rem)
Tiêu đề   24px -&gt; 48px (320 -&gt; 1280)
  clamp(1.5rem, 1rem + 2.5vw, 3rem)</div>
<div class="out">Kiểm lại ví dụ ở trang 05: clamp(1.5rem, 1rem + 2.5vw, 3rem)
rộng | cỡ chữ (px)
320 | 24
480 | 28
600 | 31
900 | 38.5
1280 | 48
1600 | 48</div>
<p>(Vietnamese: "<code>Đoạn văn</code>" = paragraph, "<code>Tiêu đề</code>" = heading, "<code>Kiểm lại ví dụ ở trang 05</code>" = re-checking the page 05 example, "<code>rộng</code>" = width, "<code>cỡ chữ</code>" = font size.) This table matches the <code>clamp</code> column Chrome measured above number for number (24, 28, 31, 38.5, 48, 48): <strong>calculate first, measure after</strong>; when both agree, you truly understand. The two lines also show that paragraph text should scale only slightly while headings scale strongly:</p>
<div class="out">Đoạn văn  16px -&gt; 20px (320 -&gt; 1280)
   280px -&gt; 16px
   320px -&gt; 16px
   640px -&gt; 17.33px
   800px -&gt; 18px
  1280px -&gt; 20px
  1920px -&gt; 20px
Tiêu đề   24px -&gt; 48px (320 -&gt; 1280)
   280px -&gt; 24px
   320px -&gt; 24px
   640px -&gt; 32px
   800px -&gt; 36px
  1280px -&gt; 48px
  1920px -&gt; 48px</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — missing spaces around <code>+</code> and <code>-</code> inside <code>clamp()</code>, <code>calc()</code>, <code>min()</code>.</strong> The syntax requires whitespace on both sides of addition and subtraction. Chrome confirms it (checked with <code>CSS.supports</code>):</p></div>
<div class="out">## CSS.supports() trong Chrome: cú pháp nào hợp lệ?
font-size: clamp(1rem, 1rem + 2vw, 2rem)  =&gt;  HỢP LỆ
font-size: clamp(1rem, 1rem+2vw, 2rem)  =&gt;  KHÔNG hợp lệ
font-size: calc(1rem + 2vw)  =&gt;  HỢP LỆ
font-size: calc(1rem+2vw)  =&gt;  KHÔNG hợp lệ
width: min(100% - 2rem, 720px)  =&gt;  HỢP LỆ
width: min(100%-2rem, 720px)  =&gt;  KHÔNG hợp lệ
aspect-ratio: 16 / 9  =&gt;  HỢP LỆ
aspect-ratio: 16/9  =&gt;  HỢP LỆ
aspect-ratio: 16:9  =&gt;  KHÔNG hợp lệ
object-fit: cover  =&gt;  HỢP LỆ
height: 100dvh  =&gt;  HỢP LỆ
height: 100svh  =&gt;  HỢP LỆ
width: 60ch  =&gt;  HỢP LỆ</div>
<p>(Vietnamese: "<code>HỢP LỆ</code>" = VALID, "<code>KHÔNG hợp lệ</code>" = NOT valid.) Writing <code>1rem+2vw</code> glued together makes the whole declaration ignored, and the text falls back to the inherited size with no error shown. Multiplication and division do not need spaces. Also note: <code>aspect-ratio: 16:9</code> (colon) is not valid; use <code>16 / 9</code> or <code>16/9</code>.</p>
<p><strong>Practical tip:</strong> body text usually needs only a little fluidity (for example <code>clamp(1rem, 0.9rem + 0.5vw, 1.25rem)</code>, from 16 up to 20 as in the last column of the measured table); large headings scale more. Set <code>line-height</code> without a unit (<code>1.5</code>) so line spacing follows the font size. Check by dragging the DevTools viewport from 320 to 1600 and watching for sudden jumps (there should be none, because <code>clamp</code> is continuous).</p>

<h3>Part 5 — min(), max(), clamp() and modern units for sizing</h3>
<p>These three functions are not only for text. They take two or three length values and pick one. They replace many <code>width</code> + <code>max-width</code> + <code>@media</code> combinations you used to write.</p>
<table>
<thead><tr><th>Function</th><th>What it does</th><th>Read it aloud</th></tr></thead>
<tbody>
<tr><td><code>min(a, b)</code></td><td>Takes the <strong>smaller</strong> value: sets a CEILING</td><td><code>width: min(100% - 2rem, 720px)</code>: "at most 720 wide, but always leave 1rem on each side"</td></tr>
<tr><td><code>max(a, b)</code></td><td>Takes the <strong>larger</strong> value: sets a FLOOR</td><td><code>padding-inline: max(1rem, 5vw)</code>: "margin at least 1rem, 5vw on wide screens"</td></tr>
<tr><td><code>clamp(a, b, c)</code></td><td>Clamps b inside [a, c]</td><td>Equivalent to <code>max(a, min(b, c))</code></td></tr>
</tbody></table>
<p>Memory aid: <code>min()</code> sets a <em>ceiling</em> (cannot exceed), <code>max()</code> sets a <em>floor</em> (cannot go below). The names feel backwards at first, but think "it <em>picks</em> the smallest/largest value" and it makes sense. Inside the parentheses you may add, subtract, multiply and divide directly, with no need to wrap in <code>calc()</code>.</p>
<pre><code class="language-css">.cung  { width: min(90%, 720px); }                       /* ceiling of 720px */
.trang { width: min(100% - 2rem, 720px); margin-inline: auto; }   /* always leave 1rem on each side */
.le    { padding-inline: max(1rem, 5vw); }            /* margin at least 1rem */
.doc   { max-width: 60ch; }                           /* a comfortable line length */</code></pre>
<p>Page <code>06-min-max.html</code>, measured by Chrome at three widths:</p>
<div class="out">## 06-min-max.html   (px)
rộng khung nhìn | min(90%,720px) | min(100% - 2rem,720px) = .trang | max(1rem,5vw) = lề trái .le | .doc max-width 60ch
375 | 337.5 | 343 | 18.75 | 273.5
768 | 691.19 | 720 | 38.4 | 604.69
1280 | 720 | 720 | 64 | 560</div>
<p><em>Reading it</em> (Vietnamese: "<code>rộng khung nhìn</code>" = viewport width, "<code>lề trái</code>" = left margin): column 2, <code>min(90%, 720px)</code>: at 375 it is 90% = 337.5; at 1280 it hits the 720 ceiling. Column 3: <code>min(100% - 2rem, 720px)</code> is 343 at 375 (375 − 32), then stops at 720. Column 4: the left padding <code>max(1rem, 5vw)</code>: 18.75 at 375 (5vw = 18.75 > 16), 64 at 1280 (following vw). Last column: <code>60ch</code> is 560px in this Mac's system font; another machine, another font, another number: that is the nature of <code>ch</code>.</p>
<p><strong>More "modern" units and tricks:</strong></p>
<ul>
<li><strong><code>ch</code> for line length.</strong> Lines that are too long are hard to read (the eye loses its place when jumping to the next line). A common recommendation is roughly 45–75 characters per line: <code>max-width: 60ch</code> on a paragraph is the easiest way.</li>
<li><strong><code>dvh</code>, <code>svh</code>, <code>lvh</code>.</strong> On a phone the browser's address bar collapses and expands as you scroll, so the "viewport height" changes. <code>100vh</code> matches the size when the bar is <em>retracted</em> (the largest), so the bottom of the page gets covered while the bar is showing. <code>svh</code> = smallest (small), <code>lvh</code> = largest (large), <code>dvh</code> = follows reality (dynamic). Use <code>min-height: 100dvh</code> for a full-screen welcome section. Modern browsers understand them (see the <code>CSS.supports</code> output above: <code>100dvh</code> and <code>100svh</code> are both valid).</li>
<li><strong><code>vw</code> and scrollbars.</strong> <code>100vw</code> includes the width of the vertical scrollbar (for "classic" scrollbars, e.g. on Windows), so <code>width: 100vw</code> can create a horizontal scrollbar. To fill the whole width use <code>width: 100%</code>.</li>
<li><strong>Self-adjusting grids with no @media</strong> (lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-11-grid">2.11</a>): <code>grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr))</code>. The <code>min(100%, 16rem)</code> part is a small trick: when the container is narrower than 16rem the column shrinks to 100% so nothing overflows. You will see it in the complete page (<code>09-ca-trang.html</code>).</li>
</ul>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layout that changes structure</span><span class="lz-v">Vertical menu to horizontal, show/hide blocks ⇒ still needs <code>@media</code> (lesson 4.2).</span></div>
  <div class="lz-layer"><span class="lz-k">Number of grid columns</span><span class="lz-v"><code>repeat(auto-fit, minmax(...))</code>: no @media needed.</span></div>
  <div class="lz-layer"><span class="lz-k">Font size, spacing, margins</span><span class="lz-v"><code>clamp()</code>, <code>min()</code>, <code>max()</code>: one line replaces several @media.</span></div>
  <div class="lz-layer"><span class="lz-k">Images</span><span class="lz-v"><code>max-width: 100%</code>, <code>srcset</code>/<code>sizes</code>, <code>aspect-ratio</code>, <code>object-fit</code>.</span></div>
</div>

<h3>Part 6 — Showing/hiding by screen and the effect on accessibility</h3>
<p>Responsive work often means "hide this on phones". Hiding is easy, but <em>how</em> you hide decides three things: does it still take space, can the keyboard enter it, and does a <strong>screen reader</strong> (software that reads page content aloud for blind users) read it. The <strong>accessibility tree</strong> is the simplified copy of the page that this software reads from the browser. I tried seven ways of hiding in page <code>08-an-hien.html</code> and asked Chrome which buttons still take space and still accept the keyboard (<code>focus()</code>):</p>
<div class="out">## 08-an-hien.html   (focus() có nhận được không? có chiếm chỗ không?)
nút | rộng x cao (0 = không chiếm chỗ) | sau focus(), activeElement có đúng nút không
b-none   | 0x0 | KHÔNG nhận focus
b-vis    | 122x36 | KHÔNG nhận focus
b-opac   | 84x36 | NHẬN focus
b-sr     | 1x1 | NHẬN focus
b-aria   | 140x36 | NHẬN focus
b-hid    | 0x0 | KHÔNG nhận focus
b-hid2   | 193x36 | NHẬN focus</div>
<table>
<thead><tr><th>Way of hiding</th><th>Takes space?</th><th>Keyboard (Tab/focus)</th><th>Screen reader</th><th>Use when</th></tr></thead>
<tbody>
<tr><td><code>display: none</code></td><td>No</td><td>Cannot enter</td><td>Not read</td><td>Hide completely by screen (menus, side blocks)</td></tr>
<tr><td><code>visibility: hidden</code></td><td><strong>Yes</strong> (leaves an empty gap)</td><td>Cannot enter</td><td>Not read</td><td>Keep the gap, hide temporarily</td></tr>
<tr><td><code>opacity: 0</code></td><td>Yes</td><td><strong>Still enterable</strong></td><td>Still read</td><td>Fade effects; <em>not</em> for truly hiding</td></tr>
<tr><td>visually-hidden (clipped to 1px)</td><td>Almost none</td><td>Still enterable</td><td><strong>Still read</strong></td><td>Labels only for screen readers, skip links</td></tr>
<tr><td><code>aria-hidden="true"</code></td><td>Yes (does not affect sight)</td><td><strong>Still enterable</strong></td><td>Not read</td><td>Purely decorative things; <em>never</em> on a clickable element</td></tr>
<tr><td>the <code>hidden</code> attribute</td><td>No (unless overridden)</td><td>No</td><td>No</td><td>Hiding by JS logic; see the trap below</td></tr>
</tbody></table>
<p><em>Reading the measurements</em> (Vietnamese: "<code>NHẬN focus</code>" = accepts focus, "<code>KHÔNG nhận focus</code>" = does not accept focus): <code>b-none</code> is 0×0 and does not accept focus: gone completely. <code>b-vis</code> is still 122×36 (still takes space) but does not accept focus. <code>b-opac</code> is transparent yet still accepts focus: a keyboard user pressing Tab will "fall into" an invisible button. <code>b-sr</code> is only 1×1 yet accepts focus, and screen readers still read it: that is exactly the point of the "visually-hidden" kind. <code>b-aria</code> displays normally and accepts focus; the only difference is that screen readers skip it: so a user tabs into a button the reader knows nothing about. The "screen reader" column in the table follows the standards documents (ARIA, MDN), not my measurement with a specific screen reader.</p>
<pre><code class="language-css">/* visually-hidden: invisible to the eye, still read by screen readers */
.sr-only {
  position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0;
  overflow: hidden; clip-path: inset(50%); white-space: nowrap; border: 0;
}
[hidden] { display: none !important; }       /* so the hidden attribute is not overridden by other CSS */

.chi-desktop { display: none; }              /* hidden by default (mobile-first) */
@media (min-width: 700px) { .chi-desktop { display: block; } }</code></pre>
<p>Hiding by screen with <code>@media</code> (the two buttons <code>chi-desktop</code> and <code>chi-mobile</code> on the same page): Chrome confirms the switch happens exactly at 700, in line with the rule that <code>min-width</code> includes the boundary value:</p>
<div class="out">## 08-an-hien.html   (hai nút theo bề rộng: 1 = chiếm chỗ, 0 = ẩn)
375 | chỉ-desktop 0 | chỉ-mobile 1
699 | chỉ-desktop 0 | chỉ-mobile 1
700 | chỉ-desktop 1 | chỉ-mobile 0
1280 | chỉ-desktop 1 | chỉ-mobile 0</div>
<p>(Vietnamese: "<code>chỉ-desktop</code>" = desktop-only button, "<code>chỉ-mobile</code>" = mobile-only button; 1 = takes space, 0 = hidden.)</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — the <code>hidden</code> attribute gets overridden by your own CSS.</strong> A button with <code>hidden</code> but also a class setting <code>display: inline-flex</code>: look at the measurements, <code>b-hid2</code> is 193×36 and accepts focus: it <strong>shows</strong>, even though the HTML says <code>hidden</code>. <code>hidden</code> is just the browser's default <code>display: none</code> rule (lowest priority), and author CSS overrides it. How to avoid it: add <code>[hidden] { display: none !important; }</code> to the project's base CSS (many resets and frameworks already do), or do not set <code>display</code> directly on elements that may be <code>hidden</code>.</p></div>
<p><strong>Principles when hiding by screen:</strong></p>
<ul>
<li><strong>Do not hide information just because the screen is small.</strong> A great many people browse on phones. Collapse (hamburger menu, "Show more" button) instead of deleting. Lesson 4.1 already said it: mobile-first means the important things exist on <em>every</em> screen.</li>
<li><strong>Two versions (one for mobile, one for desktop) both present in the HTML</strong>: the one with <code>display: none</code> is not read, so the reader does not read twice. But the code is heavier and the copies drift apart; prefer one version restyled by CSS.</li>
<li><strong>An <code>&lt;img&gt;</code> with <code>display: none</code> is usually still downloaded.</strong> I measured it in Chrome (<code>32-anh-an-co-tai.mjs</code>, a local server counting requests): the hidden <code>&lt;img&gt;</code> is still fetched, and <code>&lt;picture&gt;</code> does <strong>not</strong> prevent it (the browser still picks a <code>&lt;source&gt;</code> and downloads that file, whether the <code>&lt;picture&gt;</code> or the <code>&lt;img&gt;</code> is hidden). What keeps a hidden image from being downloaded is <code>loading="lazy"</code> (per the documentation, a lazy image that is hidden or far from the viewport is not fetched; headless Chrome does <em>not</em> defer lazy images, so I could not measure this one: check it yourself in DevTools → Network on a normal Chrome). To truly "not load this image on phones", use a <strong>background image inside <code>@media</code></strong> (measured: when the <code>@media</code> does not match, the background image is not fetched), or do not put that <code>&lt;img&gt;</code> in the HTML at all.</li>
<li><strong>Do not block zooming.</strong> A viewport tag like <code>maximum-scale=1</code> or <code>user-scalable=no</code> forbids users from zooming: people with weak eyesight cannot enlarge the page; some mobile browsers now ignore that instruction, but do not rely on it, and the practice runs against WCAG 1.4.4. WCAG 1.4.10 <strong>Reflow</strong> (level AA) also requires that at a width equivalent to 320 CSS px (i.e. a very large zoom), content scrolls in one direction only, with no sideways dragging: exactly what <code>max-width: 100%</code> and flexible layouts deliver.</li>
</ul>
<p>I wrote a small checker (<code>23-kiem-html.mjs</code>, which reads HTML with Node and looks for problems) and ran it on the complete page <code>09-ca-trang.html</code> (done right) and on the deliberately bad page <code>10-trang-loi.html</code>:</p>
<div class="out">09-ca-trang.html  (4 ảnh)  =&gt; SẠCH
10-trang-loi.html  (3 ảnh)  =&gt; 6 lỗi
   - viewport chặn phóng to (user-scalable=no)
   - viewport chặn phóng to (maximum-scale=1)
   - img #1 (anh-800.png): thiếu alt
   - img #1 (anh-800.png): thiếu width/height trong HTML (dễ nhảy bố cục khi ảnh tải xong)
   - img #2 (anh-400.png): thiếu width/height trong HTML (dễ nhảy bố cục khi ảnh tải xong)
   - font-size bằng px ×3 (14px, 28px, 12px): nên dùng rem
Tổng: 6 lỗi trong 2 trang.</div>
<p>(Vietnamese: "<code>ảnh</code>" = images, "<code>SẠCH</code>" = clean, "<code>lỗi</code>" = errors, "<code>thiếu alt</code>" = missing alt, "<code>thiếu width/height trong HTML</code>" = missing width/height in HTML, "<code>dễ nhảy bố cục</code>" = prone to layout jumps, "<code>chặn phóng to</code>" = blocks zooming, "<code>nên dùng rem</code>" = should use rem, "<code>Tổng</code>" = total.) This checker only matches strings (regex), it is not a full HTML parser; it is a quick reminder, not a substitute for checking by hand. Lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-5-thu-nghiem-kiem-tra">4.5</a> uses Lighthouse to audit exactly these points more completely.</p>

<h3>Run it step by step</h3>
<p>You need VS Code and Chrome (Edge works too, Firefox has similar tools). Both Mac and Windows work. The sample pages <code>01</code> → <code>10</code> come with the lesson; but <strong>type by hand</strong> at least steps 2–4, because typing is what makes it stick.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Create a folder and 4 image files</div><div class="lz-nsub">Create the folder <code>wed201c-4-3</code>. Run <code>node 00-tao-anh.mjs</code> (nothing to install) or copy 3 of your own images named anh-400.png, anh-800.png, anh-1600.png (exactly 400, 800, 1600 pixels wide).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Page 01: image overflows, then fits</div><div class="lz-nsub">Type the page below. Press F12, select image A: look at the Computed panel. In Styles, tick/untick each <code>max-width</code> and <code>height: auto</code> rule and watch the image shrink/distort.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Page 02: watch the browser choose</div><div class="lz-nsub">Open DevTools, the Network tab, filter "Img". Reload the page at different widths (Ctrl/Cmd + Shift + M turns on device mode). Blue/green/orange tells you which file was downloaded. The DPR box in device mode changes the pixel ratio (menu names may differ by version).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Pages 03–04: picture and object-fit</div><div class="lz-nsub">Drag the viewport across 700px and watch purple switch to green. On page 04, click each image in Elements and edit <code>object-fit</code> by hand.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Page 05: flexible text and the user's rights</div><div class="lz-nsub">Drag the viewport from 320 up to 1600 and watch the clamp text grow then stop. Then open Chrome settings (Appearance → Font size) and pick "Very large": which lines react and which do not? Then press Ctrl/Cmd and + a few times.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Pages 06–07: min/max and aspect-ratio</div><div class="lz-nsub">In Elements, select <code>.trang</code> and see how wide it is while you drag the viewport. On page 07, try deleting the <code>height</code> of the "cung" box to see the ratio take effect.</div></div></div>
  <div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Page 08: use the keyboard</div><div class="lz-nsub">Keep pressing Tab: which button gets selected, which is "invisible" yet takes focus? The Elements panel has an Accessibility pane showing which elements are left out of the accessibility tree (the pane name may differ by version).</div></div></div>
  <div class="lz-node"><span class="lz-badge">8</span><div class="lz-nbody"><div class="lz-ntitle">Page 09: put it all together; then run the checker</div><div class="lz-nsub">Open the complete page at 320, 700, 1280. Run <code>node 23-kiem-html.mjs</code>. Break it on purpose: delete an image's <code>alt</code>, run again, and see what the checker reports.</div></div></div>
</div>
<p>The page for step 2, to retype exactly (save it as <code>01-anh-tran-khung.html</code>, in the same folder as the images):</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;01 - Ảnh tràn khung và cách giữ ảnh trong khung&lt;/title&gt;
  &lt;style&gt;
    * { box-sizing: border-box; }
    body { margin: 0; padding: 12px; font-family: system-ui, sans-serif; background: #f1f5f9; }
    .khung { width: 300px; border: 2px dashed #334155; margin-bottom: 12px; background: #fff; }
    .khung p { margin: 0; padding: 4px; font-size: 13px; }
    #a img { }                                    /* A: không luật gì */
    #b img { max-width: 100%; height: auto; }     /* B: cách chuẩn */
    #c img { max-width: 100%; }                   /* C: quên height:auto */
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;div class="khung" id="a"&gt;&lt;p&gt;A — không luật&lt;/p&gt;&lt;img src="anh-800.png" width="800" height="500" alt="Ảnh mẫu 800x500"&gt;&lt;/div&gt;
  &lt;div class="khung" id="b"&gt;&lt;p&gt;B — max-width:100% + height:auto&lt;/p&gt;&lt;img src="anh-800.png" width="800" height="500" alt="Ảnh mẫu 800x500"&gt;&lt;/div&gt;
  &lt;div class="khung" id="c"&gt;&lt;p&gt;C — max-width:100%, quên height:auto&lt;/p&gt;&lt;img src="anh-800.png" width="800" height="500" alt="Ảnh mẫu 800x500"&gt;&lt;/div&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p>Open the page and you will see: box A has the 800-wide green image sticking out of the dashed box; box B has the image fitting the box in the right ratio; box C has the image fitting the width but stretched. That is what the measurements in Part 1 reported.</p>

<h3>Attackers and real incidents</h3>
<ul>
<li><strong>Hiding with CSS is not security.</strong> A "Delete post" button for admins that is only <code>display: none</code> for normal users: anyone who presses F12 sees the code and removes the <code>display: none</code>. Permissions must be checked on the server (Express checks the role before deleting); CSS is only presentation. Defence: treat everything sent to the browser as public.</li>
<li><strong>Hidden text to trick search engines.</strong> Stuffing keywords as white text on a white background, or pushing text off-screen: Google calls this "hidden text and links" and lists it in its Search spam policies. Offending pages can be demoted or removed from results. Legitimate hiding (collapsed menus, tab content) is fine; just ask "is this content meant for real users?". Source: Google Search Central's spam policies documentation.</li>
<li><strong>Clickjacking.</strong> An attacker builds an enticing fake page ("Click to claim a gift"), embeds your real page in an <code>iframe</code> set to <code>opacity: 0</code> and places it over the fake button: the user thinks they click the gift button but actually click the real page's "Transfer money". The trick uses the very "invisible yet clickable" ability in the table above. Defence: the server sends the header <code>Content-Security-Policy: frame-ancestors 'none'</code> (or <code>X-Frame-Options</code>) so the page cannot be embedded in other pages. Source: OWASP's Clickjacking Defense guidance.</li>
<li><strong>User-uploaded images.</strong> An SVG file can contain script. Used inside an <code>&lt;img&gt;</code> tag the script does not run, but if someone opens the SVG file's URL directly on the same domain as your site, the script may run right on your domain. Defence: accept only the image formats you need, check the file type on the server (do not trust the extension), re-process images on the server, serve user files from a <strong>separate domain</strong> and send the header <code>X-Content-Type-Options: nosniff</code>. Source: OWASP File Upload Cheat Sheet.</li>
</ul>

<h3>🎯 What the exam asks</h3>
<p>The TE part of the real exam for this course has questions on units and on alignment; I could not verify exactly what it asks about responsive images/text, so the questions below are written in the commonly seen style (they are not the real questions). The real TE is multiple choice A–D, so questions 1, 6 and 7 follow that format; the others are open questions for you to work out:</p>
<ol>
<li><strong>To make an image always fit its parent box and keep its ratio, which pair do you use?</strong> (A) <code>width: 100vw; height: 100%</code> (B) <code>max-width: 100%; height: auto</code> (C) <code>width: auto; height: 100%</code> (D) <code>min-width: 100%; height: 0</code>. <em>Answer B.</em> <code>max-width</code> caps the width at the box, <code>height: auto</code> keeps the ratio. A: <code>100vw</code> is measured against the viewport, not the parent box, and may also overflow because of the scrollbar.</li>
<li><strong><code>&lt;img srcset="a.jpg 480w, b.jpg 800w, c.jpg 1600w" sizes="100vw"&gt;</code>, browser 400 CSS px wide, DPR 2. Which file is chosen (by the "smallest sufficient" rule)?</strong> <em>Answer b.jpg.</em> It needs 400 × 2 = 800 pixels; the smallest file with w ≥ 800 is b.jpg. Trap: choosing a.jpg because "the screen is small" and forgetting to multiply by DPR.</li>
<li><strong>You need a square thumbnail that fills its box, undistorted, with cropped edges accepted. What do you use?</strong> <code>aspect-ratio: 1; object-fit: cover</code>. Trap: <code>contain</code> leaves empty bands; <code>fill</code> distorts.</li>
<li><strong>The font size <code>clamp(1rem, 0.5rem + 2vw, 2rem)</code> at a 600px viewport and a 1400px viewport (rem = 16px)?</strong> At 600px: 0.5rem = 8; 2vw = 12 ⇒ 20px (inside [16, 32]). At 1400px: 8 + 28 = 36, above the 32 ceiling ⇒ 32px. I re-checked with a program (<code>20-tinh-clamp.mjs</code>, values at 200/600/1000/1400):</li>
</ol>
<div class="out">Tự luyện: clamp(1rem, 0.5rem + 2vw, 2rem)
   200px -&gt; 16px
   600px -&gt; 20px
  1000px -&gt; 28px
  1400px -&gt; 32px</div>
<ol start="5">
<li><strong>You want a label only a screen reader reads, invisible to the eye, but still in the accessibility tree. What do you use?</strong> The <em>visually-hidden</em> kind (clipped to 1px), <strong>not</strong> <code>display: none</code> (removed from the tree) and not <code>aria-hidden</code> (also removed).</li>
<li><strong>Which unit does NOT scale with the browser's default font size (the font size a user sets in Settings)?</strong> (A) <code>rem</code> (B) <code>em</code> (C) <code>px</code> (D) <code>ch</code>. <em>Answer C.</em> <code>px</code> is fixed: change the default font size and <code>18px</code> is still 18px (measured in Part 4). <code>rem</code> follows the root font size and <code>em</code> follows the parent's font size (which ultimately comes from the root), so both scale. D is wrong because <code>ch</code> is the width of the "0" glyph in the current font, so it scales with font size too. Trap: thinking <code>vw</code> is "flexible" in this sense; <code>vw</code> follows the viewport, not the default font size.</li>
<li><strong>What does <code>width: min(100% - 2rem, 720px)</code> mean?</strong> (A) At least 720px wide (B) Exactly the parent's width minus 2rem (C) The parent's width minus 2rem but never more than 720px, always leaving side margins (D) An error, because of the subtraction inside <code>min()</code>. <em>Answer C.</em> <code>min()</code> takes the <em>smaller</em> value, so 720px is a <strong>ceiling</strong>; <code>100% - 2rem</code> leaves 1rem each side on a narrow screen. A confuses <code>min()</code> with a floor. D is wrong because inside <code>min()</code>/<code>max()</code>/<code>clamp()</code> you write arithmetic directly, only needing spaces around <code>+</code> and <code>-</code>.</li>
</ol>
<p><strong>A PE-style task to prepare for:</strong> you are given a page with three image cards. Requirement: "no image overflows at 360px, the three image cards share a 3:2 ratio, the heading scales from 24px to 40px". Self-check list: a <code>meta viewport</code>; <code>img { max-width: 100%; height: auto }</code>; image tags with <code>alt</code>, <code>width</code>, <code>height</code>; <code>aspect-ratio</code> + <code>object-fit: cover</code>; <code>clamp()</code> for the heading (with spaces around <code>+</code>); dragging the viewport from 320 to 1280 shows no horizontal scrollbar. (I could not verify the specific PE format of this course; this is preparation, not a claim that the exam always has it.)</p>
<p><strong>Common traps:</strong> forgetting <code>height: auto</code>; forgetting to multiply by DPR when picking from srcset; writing <code>clamp(1rem, 1rem+2vw, 2rem)</code> glued together; using <code>vw</code> alone for text; believing <code>px</code> scales with the default font size; thinking <code>opacity: 0</code> "hides" from the keyboard; mixing up <code>min()</code> (ceiling) and <code>max()</code> (floor).</p>

<h3>How companies do it</h3>
<ul>
<li><strong>Do not hand-cut many image sizes.</strong> Use a service/tool that generates multiple sizes and formats (a build step or an image CDN). Frameworks such as Next.js have an image component that generates <code>srcset</code>/<code>sizes</code> for you; you just declare the dimensions and <code>sizes</code>. Understanding the HTML attributes underneath helps you configure it correctly, since the component only produces the same tags you saw in this lesson.</li>
<li><strong>Project-wide conventions:</strong> reset <code>img { max-width: 100%; height: auto; display: block }</code> once; every new image tag has <code>width</code>/<code>height</code>/<code>alt</code>; the hero image is not <code>lazy</code>, images below the first screen are <code>lazy</code>.</li>
<li><strong>Text:</strong> teams typically define a few fluid font-size variables (small, medium, heading) with <code>clamp()</code> in one place (design tokens, see <a href="/courses/web-foundations/learn?lessonSlug=wf-12-4-tokens-theming">lesson 12.4 in the Web Foundations course</a>), and everyone shares them instead of each person using their own numbers.</li>
<li><strong>Frameworks ship the matching tools</strong> (lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-4-bootstrap">4.4</a>): Bootstrap 5 has <code>img-fluid</code> (<code>max-width: 100%; height: auto</code>), <code>ratio ratio-16x9</code>, <code>visually-hidden</code>, <code>d-none d-md-block</code>; Tailwind has <code>max-w-full</code>, <code>aspect-video</code>, <code>object-cover</code>, <code>sr-only</code>. Same concepts, different names.</li>
<li><strong>Check with tools:</strong> run Lighthouse (DevTools) to see accessibility and performance scores and review CLS and LCP; lesson 4.5 teaches it in detail. A pre-merge checklist (code review) often includes "no image lacks <code>alt</code>, no horizontal scrollbar at 320px".</li>
</ul>

<h3>What the interviewer will ask</h3>
<ul>
<li><strong>"How does srcset differ from picture?"</strong> <em>Answer:</em> <code>srcset</code>/<code>sizes</code> offers one picture in several sizes and the browser chooses by width and DPR; it is a hint. <code>&lt;picture&gt;</code> is for when you must force it: a different crop per screen (art direction) or a format fallback; the browser follows the <code>&lt;source&gt;</code> order from top to bottom.</li>
<li><strong>"Why should an image tag still have width and height when CSS already makes it fluid?"</strong> <em>Answer:</em> so the browser knows the ratio before the image finishes loading and reserves space, avoiding layout shift (CLS). CSS still decides the displayed size.</li>
<li><strong>"Why use clamp() for text instead of media queries?"</strong> <em>Answer:</em> text grows continuously instead of jumping at a few breakpoints, with less code; with <code>rem</code> lower/upper bounds it still respects the font size the user chose. Do not use <code>vw</code> alone, because users cannot enlarge the text (WCAG 1.4.4).</li>
</ul>

<h3>Links with other courses</h3>
<p>You may already have met this foundation in the Web Foundations course: <a href="/courses/web-foundations/learn?lessonSlug=wf-2-2-text-links-images">lesson 2.2 — Text, links and images</a> (the image tag, <code>alt</code>), <a href="/courses/web-foundations/learn?lessonSlug=wf-3-5-responsive">lesson 3.5 — Responsive design</a> and <a href="/courses/web-foundations/learn?lessonSlug=wf-2-5-tables-media-a11y">lesson 2.5 — Tables, media and accessibility</a>. To go deeper: <a href="/courses/web-foundations/learn?lessonSlug=wf-14-4-performance">lesson 14.4 — Measuring performance</a> (measuring LCP/CLS), and in the React course <a href="/courses/react/learn?lessonSlug=rx-8-3-lazy">lesson 8.3 — Lazy loading and images</a>, <a href="/courses/react/learn?lessonSlug=rx-8-4-a11y">lesson 8.4 — Accessible components</a>. To write all this with utility classes: the <a href="/courses/tailwind-css">Tailwind CSS</a> course.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create the folder <code>wed201c-4-3</code> and generate the images with <code>node 00-tao-anh.mjs</code>. Retype <strong>page 01</strong>, open DevTools, write on paper the width×height of images A, B, C <em>before</em> measuring (predict), then compare.</li>
<li>Write a club news page (the project topic you chose in lesson 0.4 works too) with three image cards. Each card: <code>srcset</code> with two sizes + a <code>sizes</code> that matches the layout, <code>aspect-ratio: 3 / 2</code> and <code>object-fit: cover</code>. Make the page heading use <code>clamp()</code> from 24px (320 screen) to 40px (1280 screen): work out the formula yourself the way Part 4 does, then confirm with DevTools.</li>
<li>Add a block that shows only from 700px up (<code>display: none</code> by default, <code>block</code> inside <code>@media</code>), and a "visually-hidden" label for an icon-only button. Press Tab and watch the focus order.</li>
<li>Drag the viewport from 320 to 1600; break it on purpose: delete <code>height: auto</code>, remove an <code>alt</code>, change <code>clamp(1rem, 1rem + 2vw, 2rem)</code> to <code>1rem+2vw</code>; describe in one sentence each time what happens.</li>
</ol>
<p><strong>Done when:</strong> there is no horizontal scrollbar at 320px; the three image cards share a 3:2 ratio without distortion; the heading is 24px at 320 and 40px at 1280 (measured in the Computed tab); DevTools Network shows a smaller image downloaded at 360px than at 1280px; <code>node 23-kiem-html.mjs</code> reports "<code>SẠCH</code>" (clean) for your page (rename the file to match the <code>09-…</code> pattern).</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">fluid image</span><span class="v">An image that shrinks with its container's width, thanks to <code>max-width: 100%; height: auto</code>.</span></div>
<div class="kv"><span class="k">srcset / sizes</span><span class="v">A pair of attributes that lets the browser choose the image file matching the displayed width and the DPR.</span></div>
<div class="kv"><span class="k">art direction</span><span class="v">Using differently cropped images per screen, done with <code>&lt;picture&gt;</code> + <code>&lt;source media&gt;</code>.</span></div>
<div class="kv"><span class="k">object-fit</span><span class="v">Decides whether the image is squeezed, shrunk, or enlarged-and-cropped when the box ratio differs from the image; <code>cover</code> is the most common.</span></div>
<div class="kv"><span class="k">aspect-ratio</span><span class="v">The width : height ratio of a box; the browser computes the other dimension.</span></div>
<div class="kv"><span class="k">clamp()</span><span class="v"><code>clamp(MIN, PREFERRED, MAX)</code>: the preferred value, but never below MIN and never above MAX.</span></div>
<div class="kv"><span class="k">CLS (Cumulative Layout Shift)</span><span class="v">A metric measuring how much the page "jumps" while loading, part of Core Web Vitals.</span></div>
<div class="kv"><span class="k">visually-hidden</span><span class="v">A hiding style that clips the element to 1px yet leaves it in the accessibility tree.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Images shrink to the box with <code>max-width: 100%; height: auto</code>; always keep <code>width</code>/<code>height</code>/<code>alt</code> in the HTML to reserve space and stop the page jumping.</li>
<li><code>srcset</code> + <code>sizes</code> let the browser choose a file by (displayed width × DPR); a wrong <code>sizes</code> means a wrong download; use <code>&lt;picture&gt;</code> only for different crops or a format fallback.</li>
<li><code>object-fit: cover</code> + <code>aspect-ratio</code> make even thumbnails; <code>aspect-ratio</code> is ignored once both dimensions have numbers.</li>
<li>Font sizes use <code>rem</code>; flexible text uses <code>clamp(rem, rem + vw, rem)</code> with spaces around <code>+</code>; never <code>vw</code> alone, because it breaks the user's ability to enlarge text.</li>
<li><code>min()</code> sets a ceiling, <code>max()</code> a floor, <code>clamp()</code> both; <code>ch</code> for line length, <code>dvh</code> for phone screen height.</li>
<li>Hiding methods are not equivalent: <code>display: none</code> removes completely, <code>opacity: 0</code> and <code>aria-hidden</code> still accept focus; the <code>hidden</code> attribute can be overridden by CSS; hiding with CSS is not security.</li>
</ul>
<p>Next lesson: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-4-bootstrap">4.4 — Using an existing framework: Bootstrap 5</a>.</p>

<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/CSS/clamp" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — clamp()</span><span class="lc-sub">Syntax, examples and notes on fluid text and sizes clamped between two values.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/CSS/object-fit" target="_blank" rel="noopener">
  <span class="lc-ico">🖼</span>
  <span class="lc-body"><span class="lc-title">MDN — object-fit</span><span class="lc-sub">The values fill, contain, cover, none, scale-down with illustrations.</span></span>
</a>
<a class="link-card" href="https://web.dev/learn/html/images" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">web.dev — Learn HTML: Images</span><span class="lc-sub">How to use srcset, sizes and picture correctly, plus lazy loading and performance.</span></span>
</a>
<a class="link-card" href="https://www.coursera.org/learn/responsivedesign" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera — Advanced Styling with Responsive Design (MOOC 4)</span><span class="lc-sub">The course's source MOOC; study it alongside this lesson to meet the exam requirement.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">WED201c · Chương 4 · Bài 4.3 · MOOC 4 (buổi 8–9, CLO4)</span>
<h2>Ảnh co theo khung, chữ co theo màn hình, hộp giữ đúng tỉ lệ: bốn thói quen để một trang không vỡ ở bất kỳ cỡ màn hình nào</h2>
<p class="lead">Bài 4.2 dạy bạn đổi <em>bố cục</em> theo màn hình. Nhưng trang vẫn vỡ nếu một tấm ảnh 1600px nằm trong khung 300px, hoặc chữ tiêu đề to bằng cả màn điện thoại. Bài này dạy phần còn lại của responsive: <strong>ảnh linh hoạt</strong> (<code>max-width</code>, <code>srcset</code>/<code>sizes</code>, <code>&lt;picture&gt;</code>, <code>object-fit</code>), <strong>chữ co giãn</strong> (<code>rem</code>, <code>vw</code>, <code>clamp()</code>), <strong>cách định cỡ hiện đại</strong> (<code>min()</code>, <code>max()</code>, <code>aspect-ratio</code>, <code>ch</code>) và <strong>ẩn/hiện theo màn hình</strong> mà không làm hại người dùng trình đọc màn hình. Mỗi chỗ đều có số đo thật từ Chrome để bạn tự kiểm.</p>
<p>Bài này ứng với <strong>MOOC 4 (Advanced Styling with Responsive Design), buổi 8–9 trên FLM, CLO4</strong>; phần responsive images, đơn vị chữ và cách dựng trang co giãn. Tôi chưa kiểm được từng video của MOOC 4, nên coi đây là bản khớp gần nhất, không phải bản đồ từng video. Bài này dựa trên: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-7-anh-lien-ket-bang">bài 1.7</a> (thẻ ảnh, <code>alt</code>, <code>srcset</code> giới thiệu), <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-7-box-model">bài 2.7</a> (box model), <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-8-don-vi-mau-nen">bài 2.8</a> (đơn vị <code>rem</code>, <code>em</code>, <code>vw</code>), <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-responsive">bài 4.1</a> và <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">bài 4.2</a> (viewport, media query). Mình không chép lại những bài đó, chỉ nhắc ý cần dùng rồi đi sâu hơn.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Phần 1–3</span><span class="lz-t">Ảnh</span><span class="lz-d">Co theo khung, tải đúng cỡ cho từng màn, cắt đúng tỉ lệ.</span></div>
  <div class="lz-step"><span class="lz-k">Phần 4</span><span class="lz-t">Chữ</span><span class="lz-d">Cỡ chữ lớn dần theo màn hình nhưng vẫn tôn trọng cỡ chữ người dùng chọn.</span></div>
  <div class="lz-step"><span class="lz-k">Phần 5</span><span class="lz-t">Kích thước</span><span class="lz-d">min(), max(), clamp(), ch, dvh: một dòng thay cho cả đống @media.</span></div>
  <div class="lz-step"><span class="lz-k">Phần 6</span><span class="lz-t">Ẩn/hiện</span><span class="lz-d">Ẩn theo màn hình, và ẩn thế nào để trợ năng không bị hỏng.</span></div>
</div>

<h3>Phần 1 — Ảnh linh hoạt: để ảnh không bao giờ lớn hơn cái khung chứa nó</h3>
<p><strong>Liên tưởng:</strong> ảnh là bức tranh, khung chứa nó là khung tranh. Nếu tranh to hơn khung, nó lòi ra ngoài. Mặc định, thẻ <code>&lt;img&gt;</code> <em>không biết</em> khung cha rộng bao nhiêu: nó chỉ hiển thị ở cỡ gốc của tệp (hoặc cỡ ghi bởi thuộc tính <code>width</code>/<code>height</code> trong HTML). Trên điện thoại rộng 360px, ảnh 800px gốc sẽ tràn khỏi màn hình và sinh thanh cuộn ngang.</p>
<p>Cách chữa kinh điển chỉ có hai dòng. <strong><code>max-width: 100%</code></strong> nghĩa là "ảnh không được rộng hơn 100% bề rộng của <em>khung cha</em>". <strong><code>height: auto</code></strong> nghĩa là "chiều cao tự tính theo tỉ lệ gốc". Thiếu dòng thứ hai là lỗi người mới gặp nhiều nhất (bẫy bên dưới).</p>
<pre><code class="language-css">/* Viết một lần cho cả site */
img {
  max-width: 100%;   /* không bao giờ rộng hơn khung cha */
  height: auto;      /* chiều cao tự tính theo tỉ lệ gốc */
  display: block;    /* bỏ khe trống dưới ảnh inline */
}</code></pre>
<p>Thêm <code>display: block</code> vì <code>&lt;img&gt;</code> mặc định là phần tử <strong>inline</strong> (nằm trong dòng chữ), nên bên dưới nó thường có một khe trống nhỏ như khoảng cách giữa các dòng chữ. Đổi sang <code>block</code> thì khe biến mất.</p>
<p>Còn HTML thì giữ nguyên <code>width</code> và <code>height</code> ở thẻ ảnh (số pixel gốc, không kèm "px"):</p>
<pre><code class="language-html">&lt;!-- Số trong width/height là điểm ảnh gốc của tệp, không phải cỡ hiển thị --&gt;
&lt;img src="anh-800.png" width="800" height="500" alt="Nhóm sinh viên làm việc tại Hackathon"&gt;</code></pre>
<p>Hai thuộc tính này không để quyết định cỡ hiển thị (CSS lo việc đó). Chúng cho trình duyệt biết <strong>tỉ lệ khung hình</strong> (aspect ratio) của ảnh <em>trước khi</em> ảnh tải xong, để chừa đúng chỗ. Không chừa chỗ thì khi ảnh về, mọi thứ bên dưới bị đẩy xuống, trang "nhảy". Hiện tượng đó gọi là <strong>layout shift</strong> (dịch chuyển bố cục); Google đo nó bằng chỉ số <strong>CLS</strong> (Cumulative Layout Shift — dịch chuyển bố cục cộng dồn), một trong nhóm <strong>Core Web Vitals</strong> (nhóm chỉ số trải nghiệm trang Google công bố từ năm 2020). Bạn sẽ đo nó ở bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-5-thu-nghiem-kiem-tra">4.5</a>.</p>
<p>Ba khung rộng 300px, cùng một ảnh 800×500 trong HTML (trang <code>01-anh-tran-khung.html</code>). Mình nhờ Chrome đo giúp:</p>
<div class="out">## 01-anh-tran-khung.html   (khung rộng 300px; ảnh gốc 800x500, có width/height trong HTML)
A | ảnh 800 x 500 | khung 300 | TRÀN | tỉ lệ 1.6
B | ảnh 296 x 185 | khung 300 | vừa | tỉ lệ 1.6
C | ảnh 296 x 500 | khung 300 | vừa | tỉ lệ 0.592</div>
<p><em>Cách đọc:</em> dòng A: không luật nào ⇒ ảnh vẫn 800×500, <strong>tràn</strong> khung 300. Dòng B: ảnh còn 296×185, tỉ lệ 1.6, đúng tỉ lệ gốc (800/500 = 1.6). 296 chứ không phải 300 vì khung có viền 2px mỗi bên. Dòng C: cũng "vừa" bề rộng, nhưng cao 500 và tỉ lệ rơi xuống 0.592 ⇒ ảnh bị <strong>méo</strong>, kéo dài như nhìn qua gương hề.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>max-width: 100%</code> mà quên <code>height: auto</code> thì ảnh bị méo.</strong> Vì thuộc tính <code>height="500"</code> trong HTML vẫn ép chiều cao 500px dù chiều rộng đã bị thu về 296 (dòng C ở trên). Cách tránh: luôn viết cặp <code>max-width: 100%; height: auto;</code> đi cùng nhau, thường đặt một lần cho cả site: <code>img { max-width: 100%; height: auto; }</code>.</p></div>
<p><strong>Tình huống thật.</strong> Web cuongthai.com cho người dùng tải ảnh lên, tệp lưu ở Cloudflare R2. Ảnh người dùng đủ cỡ: từ ảnh chụp điện thoại vài nghìn pixel tới ảnh tí hon. CSS của bạn không được tin kích thước ảnh: quy tắc <code>max-width: 100%; height: auto</code> là lưới an toàn bắt buộc. Tương tự ở đồ án SWP391: ảnh sản phẩm do thành viên nhóm chụp mỗi người một cỡ, chỉ cần một ảnh quên quy tắc là cả trang tràn ngang khi giảng viên mở bằng điện thoại.</p>
<p><strong>Ảnh vector (SVG)</strong> như logo và biểu tượng thì khác: chúng vẽ từ công thức nên phóng to nhỏ đều nét, không cần nhiều tệp. Vẫn thêm <code>max-width: 100%</code> như ảnh thường. Ảnh <strong>nền</strong> CSS (<code>background-image</code>) không có <code>srcset</code>; muốn đổi tệp theo màn hình thì đổi <code>url(...)</code> trong <code>@media</code> (bài 4.2). Cách phủ kín khung và chọn phần ảnh giữ lại cho ảnh nền nằm ở cuối Phần 3.</p>

<h3>Phần 2 — Tải đúng ảnh cho đúng màn: srcset, sizes và picture</h3>
<p><strong>Liên tưởng:</strong> bạn đặt pizza. Đi một mình thì quán gửi cỡ nhỏ, đi cả nhóm thì cỡ lớn. Gửi cỡ lớn cho người đi một mình là phí tiền; gửi cỡ nhỏ cho cả nhóm thì không đủ. Với ảnh cũng thế: gửi ảnh 1600px cho điện thoại 360px là phí dữ liệu (người dùng gói data giới hạn, mạng yếu trả giá bằng thời gian chờ); gửi ảnh 400px cho màn Retina thì mờ. Giải pháp: bạn đưa trình duyệt <strong>một thực đơn nhiều cỡ ảnh</strong> và nó tự chọn.</p>
<p>Nhắc lại từ bài 4.2: màn hình có <strong>DPR</strong> (device pixel ratio — tỉ lệ điểm ảnh thiết bị): màn Retina có DPR 2 nghĩa là một CSS pixel được vẽ bằng 2×2 điểm ảnh thật. Để ảnh nét trên màn đó, tệp ảnh cần rộng gấp đôi số CSS pixel nó chiếm.</p>
<h4>srcset với mô tả chiều rộng <code>w</code></h4>
<pre><code class="language-html">&lt;!-- Ba tệp rộng 400, 800, 1600 điểm ảnh. Từ 900px ảnh chiếm khoảng 1/3 bề rộng, dưới đó chiếm cả bề rộng. --&gt;
&lt;img
  src="anh-800.png"
  srcset="anh-400.png 400w, anh-800.png 800w, anh-1600.png 1600w"
  sizes="(min-width: 900px) 33vw, 100vw"
  width="800" height="500" alt="Ảnh mẫu"&gt;</code></pre>
<div class="kv-grid">
<div class="kv"><span class="k">srcset</span><span class="v">Danh sách ứng viên: mỗi mục là "tên tệp + một con số". Con số <code>400w</code> nghĩa là tệp này rộng <strong>400 điểm ảnh thật</strong> (không phải cỡ hiển thị).</span></div>
<div class="kv"><span class="k">sizes</span><span class="v">Lời khai "ảnh này sẽ chiếm bao rộng trên trang". Đọc từ trái sang, mục nào có điều kiện đúng đầu tiên thì dùng; mục cuối không có điều kiện là mặc định.</span></div>
<div class="kv"><span class="k">src</span><span class="v">Tệp dự phòng cho trình duyệt cũ và công cụ không hiểu <code>srcset</code>. Luôn phải có.</span></div>
</div>
<p>Vì sao phải khai <code>sizes</code>? Vì trình duyệt cần chọn ảnh <strong>sớm</strong>, lúc đọc HTML, khi CSS chưa chắc đã tải xong nên chưa biết ảnh sẽ nằm trong cột rộng bao nhiêu. Bạn "khai trước" cho nó. Quy trình chọn như sau:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc sizes</span><span class="lz-d">Khung nhìn rộng 1280 ⇒ điều kiện min-width: 900px đúng ⇒ ảnh chiếm 33vw.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đổi ra điểm ảnh</span><span class="lz-d">33vw của 1280 ≈ 422 CSS px (con số bạn <em>khai</em>, chưa phải bề rộng thật); nhân DPR (1 hoặc 2) ⇒ số điểm ảnh cần.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chọn tệp</span><span class="lz-d">Lấy tệp nhỏ nhất có w ≥ số cần; không tệp nào đủ thì lấy tệp lớn nhất.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Tải đúng một tệp</span><span class="lz-d">Chỉ tệp được chọn mới được tải. Các tệp còn lại nằm yên.</span></div>
</div>
<p>Trang <code>02-srcset.html</code> có ba tệp (400w, 800w, 1600w; màu xanh dương, xanh lá, cam để nhìn là biết tệp nào được chọn). Mình nhờ Chrome báo tệp được chọn ở sáu bề rộng, trên màn DPR 1 rồi DPR 2. Cột cuối là ảnh thứ hai trên cùng trang nhưng khai sai <code>sizes="100vw"</code> (lát nữa nói).</p>
<div class="out">## 02-srcset.html   DPR 1   (rộng khung nhìn | rộng ảnh hiển thị CSS px | tệp khi sizes ĐÚNG | tệp khi sizes=100vw SAI)
360 | 326 | anh-400.png | anh-400.png
414 | 380 | anh-800.png | anh-800.png
768 | 734 | anh-800.png | anh-800.png
899 | 865 | anh-1600.png | anh-1600.png
900 | 276.66 | anh-400.png | anh-1600.png
1280 | 343.33 | anh-800.png | anh-1600.png</div>
<div class="out">## 02-srcset.html   DPR 2   (rộng khung nhìn | rộng ảnh hiển thị CSS px | tệp khi sizes ĐÚNG | tệp khi sizes=100vw SAI)
360 | 326 | anh-800.png | anh-800.png
414 | 380 | anh-1600.png | anh-1600.png
768 | 734 | anh-1600.png | anh-1600.png
899 | 865 | anh-1600.png | anh-1600.png
900 | 276.66 | anh-800.png | anh-1600.png
1280 | 343.33 | anh-1600.png | anh-1600.png</div>
<p><em>Cách đọc:</em> ở DPR 1, khung nhìn 360 chọn tệp 400w (vừa đủ); 414 chọn 800w (400 không đủ); 899 chọn 1600w vì ảnh chiếm cả bề rộng. Đến 900, <code>sizes</code> báo ảnh chỉ còn 33vw nên Chrome quay về tệp 400w. Trên DPR 2 mọi thứ nâng một nấc: 360 phải lấy 800w, 1280 lấy 1600w, vì cần gấp đôi điểm ảnh. Mình viết thêm hàm mô hình hoá quy tắc ba bước ở trên (<code>22-chon-srcset.mjs</code>) và so với Chrome:</p>
<div class="out">rộng khung nhìn | DPR | sizes ĐÚNG cho ra (px) | cần (px) | mô hình | Chrome | khớp?   ||   sizes=100vw SAI: mô hình | Chrome | khớp?
360 | 1 | 360 | 360 | anh-400.png | anh-400.png | KHỚP   ||   anh-400.png | anh-400.png | KHỚP
414 | 1 | 414 | 414 | anh-800.png | anh-800.png | KHỚP   ||   anh-800.png | anh-800.png | KHỚP
768 | 1 | 768 | 768 | anh-800.png | anh-800.png | KHỚP   ||   anh-800.png | anh-800.png | KHỚP
899 | 1 | 899 | 899 | anh-1600.png | anh-1600.png | KHỚP   ||   anh-1600.png | anh-1600.png | KHỚP
900 | 1 | 297 | 297 | anh-400.png | anh-400.png | KHỚP   ||   anh-1600.png | anh-1600.png | KHỚP
1280 | 1 | 422.4 | 422.4 | anh-800.png | anh-800.png | KHỚP   ||   anh-1600.png | anh-1600.png | KHỚP
360 | 2 | 360 | 720 | anh-800.png | anh-800.png | KHỚP   ||   anh-800.png | anh-800.png | KHỚP
414 | 2 | 414 | 828 | anh-1600.png | anh-1600.png | KHỚP   ||   anh-1600.png | anh-1600.png | KHỚP
768 | 2 | 768 | 1536 | anh-1600.png | anh-1600.png | KHỚP   ||   anh-1600.png | anh-1600.png | KHỚP
899 | 2 | 899 | 1798 | anh-1600.png | anh-1600.png | KHỚP   ||   anh-1600.png | anh-1600.png | KHỚP
900 | 2 | 297 | 594 | anh-800.png | anh-800.png | KHỚP   ||   anh-1600.png | anh-1600.png | KHỚP
1280 | 2 | 422.4 | 844.8 | anh-1600.png | anh-1600.png | KHỚP   ||   anh-1600.png | anh-1600.png | KHỚP
Mô hình khớp Chrome ở cả 24 phép thử.</div>
<div class="callout warn"><p><strong>Vì sao có hai bộ số "bề rộng ảnh"?</strong> Cột <em>"sizes cho ra"</em> ở bảng mô hình trên (360, 422.4…) là con số bạn <strong>khai</strong> qua <code>sizes</code> (33vw của 1280 = 422.4). Cột <em>"rộng ảnh hiển thị"</em> ở bảng Chrome phía trước (326, 343.33…) là con số Chrome <strong>đo thật</strong> trên trang, đã trừ lề trang và khoảng cách giữa các cột nên nhỏ hơn (ở 1280 ảnh thật chỉ rộng 343.33, ở 900 là 276.66). Hai số <strong>không cần trùng tuyệt đối</strong>: trình duyệt chọn tệp theo số <em>khai</em>, không theo số đo sau cùng. Ở đa số mốc hai số vẫn dẫn tới cùng một tệp; riêng 1280 (DPR 1) số khai 422.4 chọn 800w, còn bề rộng thật 343.33 chỉ cần 400w: lệch một nấc, tốn thêm chút dữ liệu nhưng ảnh vẫn nét. Muốn sát hơn thì sửa <code>sizes</code> cho gần bố cục thật (ví dụ <code>27vw</code> ≈ 346px ở 1280). Cái cần tránh là khai lệch xa, như <code>100vw</code> trong khi ảnh chỉ chiếm 1/3.</p></div>
<p>Mô hình khớp Chrome ở cả 24 phép thử, nên bạn có thể dùng nó để <em>dự đoán</em> (và dự đoán chính là điều đề thi hay hỏi). Nhưng nhớ: chuẩn HTML cho phép trình duyệt tự quyết khác đi (ví dụ dùng ảnh đã có sẵn trong bộ nhớ đệm, hoặc tiết kiệm dữ liệu). Vai trò của bạn là <em>cung cấp lựa chọn và khai đúng</em>, không phải ra lệnh.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — khai <code>sizes</code> sai thì trình duyệt tải ảnh quá lớn (hoặc quá nhỏ).</strong> Nhìn cột cuối: cùng bố cục, nhưng khai <code>sizes="100vw"</code> trong khi ảnh thật chỉ chiếm khoảng 1/3 bề rộng, thì ở 900 và 1280 Chrome tải <strong>1600w</strong> thay vì 400w/800w: tốn dữ liệu mà người dùng không thấy nét hơn. Quên <code>sizes</code> hoàn toàn thì trình duyệt coi như <code>100vw</code>. Cách tránh: mở DevTools xem ảnh thật rộng bao nhiêu, rồi viết <code>sizes</code> khớp với bố cục CSS; mỗi khi đổi bố cục phải sửa lại <code>sizes</code>.</p></div>
<h4>srcset với mô tả mật độ <code>x</code></h4>
<p>Cho ảnh có <strong>cỡ cố định</strong> (logo, ảnh đại diện luôn 64px) thì khỏi cần <code>sizes</code>; chỉ nói "bản cho màn thường, bản cho màn gấp đôi":</p>
<pre><code class="language-html">&lt;!-- Logo luôn hiển thị 64px: bản thường và bản cho màn gấp đôi --&gt;
&lt;img src="logo-64.png" srcset="logo-64.png 1x, logo-128.png 2x" width="64" height="64" alt="Logo CLB"&gt;</code></pre>
<p>Không trộn <code>w</code> và <code>x</code> trong cùng một <code>srcset</code>: viết lẫn là không hợp lệ.</p>
<h4>&lt;picture&gt; và &lt;source&gt;: khi cần quyết định chứ không chỉ gợi ý</h4>
<p><code>srcset</code> chỉ là <em>gợi ý</em> kích cỡ cho cùng một bức ảnh. Có hai việc nó không làm được, và <code>&lt;picture&gt;</code> làm thay:</p>
<ol>
<li><strong>Art direction</strong> (chỉ đạo hình ảnh — cắt/bố cục ảnh khác nhau cho từng màn). Ảnh ngang nhóm sinh viên ở màn rộng, nhưng ở điện thoại thì cắt dọc gần mặt hơn, chứ không chỉ thu nhỏ lại. Đổi bức ảnh, không chỉ đổi cỡ.</li>
<li><strong>Định dạng dự phòng</strong>: tệp WebP hay AVIF nhỏ hơn JPEG nhiều ở cùng chất lượng, nhưng trình duyệt cũ không đọc được. Bạn đưa nhiều định dạng, trình duyệt lấy cái đầu tiên nó hiểu.</li>
</ol>
<pre><code class="language-html">&lt;!-- Điện thoại: ảnh dọc 4:5. Từ 700px trở lên: ảnh ngang 8:5. --&gt;
&lt;picture&gt;
  &lt;source media="(min-width: 700px)" srcset="anh-800.png"&gt;
  &lt;img src="anh-doc-400.png" width="400" height="500" alt="Các nhóm sinh viên làm việc tại Hackathon"&gt;
&lt;/picture&gt;</code></pre>
<p>Quy tắc: trình duyệt duyệt các <code>&lt;source&gt;</code> <strong>từ trên xuống</strong>, lấy cái đầu tiên có điều kiện (<code>media</code>, <code>type</code>) đúng; không cái nào đúng thì dùng <code>&lt;img&gt;</code> ở cuối. Thẻ <code>&lt;img&gt;</code> là <strong>bắt buộc</strong> và là nơi bạn đặt <code>alt</code>, <code>width</code>, <code>height</code>, <code>class</code>: <code>&lt;source&gt;</code> chỉ chọn tệp. CSS cũng viết cho <code>img</code> (<code>max-width: 100%</code>…), không phải cho <code>picture</code>. Kiểm thử trang <code>03-picture.html</code> bằng Chrome:</p>
<div class="out">## 03-picture.html   DPR 1   (rộng khung nhìn | tệp được chọn | cỡ gốc)
375 | anh-doc-400.png | 400x500
699 | anh-doc-400.png | 400x500
700 | anh-800.png | 800x500
1280 | anh-800.png | 800x500</div>
<p><em>Cách đọc:</em> dưới 700px dùng ảnh dọc 400×500 (màu tím); từ đúng 700px là ảnh ngang 800×500 (màu xanh lá). Mốc <code>min-width: 700px</code> tính luôn 700 (xem lại bài 4.2). DPR 2 cho kết quả y hệt ở bốn mốc này vì mỗi <code>&lt;source&gt;</code> ở đây chỉ có một tệp để chọn.</p>
<p>Dạng chọn định dạng (không đổi cỡ):</p>
<pre><code class="language-html">&lt;!-- Trình duyệt lấy định dạng đầu tiên nó hiểu, từ trên xuống --&gt;
&lt;picture&gt;
  &lt;source type="image/avif" srcset="bia.avif"&gt;
  &lt;source type="image/webp" srcset="bia.webp"&gt;
  &lt;img src="bia.jpg" width="1200" height="600" alt="Ảnh bìa"&gt;
&lt;/picture&gt;</code></pre>
<p>Hai thuộc tính bổ sung trên <code>&lt;img&gt;</code>: <code>loading="lazy"</code> (tải lười: ảnh nằm ngoài màn hình chưa tải, cuộn tới gần mới tải) cho ảnh <strong>nằm dưới màn đầu</strong>; không đặt cho ảnh bìa lớn ngay đầu trang, vì chính ảnh đó thường là thứ chỉ số <strong>LCP</strong> (Largest Contentful Paint — thời điểm phần nội dung lớn nhất hiện ra) đo, trì hoãn nó làm trang chậm đi. Ảnh bìa nên tải ngay (có thể thêm <code>fetchpriority="high"</code> để báo "ưu tiên cái này").</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng <code>&lt;picture&gt;</code> chỉ để đổi cỡ, hoặc quên <code>&lt;img&gt;</code> trong <code>&lt;picture&gt;</code>.</strong> Đổi cỡ cùng một bức ảnh thì dùng <code>srcset</code> + <code>sizes</code> trên <code>&lt;img&gt;</code> là đủ, gọn hơn và để trình duyệt tối ưu theo mạng. <code>&lt;picture&gt;</code> không có <code>&lt;img&gt;</code> bên trong thì không hiện gì cả. Dùng <code>&lt;picture&gt;</code> khi (1) cắt ảnh khác nhau theo màn hoặc (2) cần định dạng dự phòng.</p></div>

<h3>Phần 3 — Giữ ảnh đúng khung: object-fit, object-position và aspect-ratio</h3>
<p><strong>Liên tưởng:</strong> bạn lồng ảnh gia đình vào khung ảnh có sẵn. Ảnh 8:5 mà khung 3:2 thì có ba cách: kéo ảnh cho vừa (méo mặt), chừa viền trống, hoặc phóng ảnh to ra rồi cắt mép thừa. Ba cách đó chính là <code>fill</code>, <code>contain</code>, <code>cover</code>.</p>
<p><strong>Khi nào gặp?</strong> Lưới thẻ tin tức, mỗi thẻ một ảnh nhưng người đăng tải lên đủ tỉ lệ. Bạn ép khung ảnh cố định (<code>width: 100%; height: 160px</code>) để các thẻ đều nhau. Không dùng <code>object-fit</code> thì ảnh bị ép méo (<code>fill</code> là mặc định).</p>
<pre><code class="language-css">.the img {
  width: 100%;
  height: 160px;              /* khung cố định để các thẻ đều nhau */
  object-fit: cover;          /* phủ kín, không méo, cắt phần thừa */
  object-position: 50% 20%;   /* giữ phần phía trên của ảnh */
}</code></pre>
<p>Xem tận mắt bằng trang <code>04-object-fit.html</code>: sáu khung giống nhau, ảnh có ô đỏ ở bốn góc và hình tròn trắng ở giữa để thấy rõ chỗ nào bị cắt. Rồi xem phép tính (<code>21-object-fit.mjs</code>; đây là tính theo công thức của chuẩn CSS, ảnh 800×500 vào khung 240×160):</p>
<div class="out">ảnh 800x500 (tỉ lệ 1.6) trong khung 240x160 (tỉ lệ 1.5)
kiểu | cỡ ảnh được vẽ | méo? | phần thấy trong khung | cắt | khung
fill | 240x160 | MÉO (x0.94) | 240x160 | không cắt | phủ kín khung
contain | 240x150 | không méo | 240x150 | không cắt | có dải trống
cover | 256x160 | không méo | 240x160 | cắt 6% ảnh | phủ kín khung
none | 800x500 | không méo | 240x160 | cắt 90% ảnh | phủ kín khung
scale-down | 240x150 | không méo | 240x150 | không cắt | có dải trống</div>
<div class="kv-grid">
<div class="kv"><span class="k">fill</span><span class="v">Mặc định. Ép ảnh vừa khít khung, <strong>méo</strong> nếu tỉ lệ khác nhau (ở đây 0.94 lần theo chiều ngang).</span></div>
<div class="kv"><span class="k">contain</span><span class="v">Thu ảnh cho <strong>vừa trọn</strong> trong khung, giữ tỉ lệ; thừa chỗ thì để dải trống (nền khung lộ ra).</span></div>
<div class="kv"><span class="k">cover</span><span class="v">Phóng ảnh <strong>phủ kín</strong> khung, giữ tỉ lệ; phần thừa bị cắt. Lựa chọn số một cho thumbnail, ảnh đại diện, ảnh bìa.</span></div>
<div class="kv"><span class="k">none</span><span class="v">Giữ nguyên cỡ gốc, căn giữa, cắt phần thừa.</span></div>
<div class="kv"><span class="k">scale-down</span><span class="v">Như <code>none</code> hoặc <code>contain</code>, lấy kiểu cho ảnh nhỏ hơn.</span></div>
</div>
<p><code>cover</code> mặc định cắt <em>đều hai bên</em> (căn giữa). Khi mặt người nằm ở phía trên ảnh và bị cắt mất đầu, dùng <code>object-position</code> để đổi "điểm giữ": <code>object-position: top</code> hoặc <code>50% 20%</code> (ngang 50%, dọc 20% từ trên xuống).</p>
<h4>aspect-ratio: hộp giữ tỉ lệ không cần mẹo</h4>
<p>Từ khi có <code>aspect-ratio</code>, bạn nói thẳng tỉ lệ rộng : cao của một <em>hộp</em> (không chỉ ảnh), và trình duyệt tự tính chiều còn lại. Trước đây dân làm web phải dùng mẹo <code>padding-top: 56.25%</code> (vì 9 ÷ 16 = 0,5625) để dựng khung video 16:9. Nay chỉ cần một dòng:</p>
<pre><code class="language-css">.video { aspect-ratio: 16 / 9; }                       /* khung video */
.vuong { aspect-ratio: 1; }                           /* hộp vuông (1 / 1) */
.the img { width: 100%; aspect-ratio: 3 / 2; object-fit: cover; }   /* thumbnail */</code></pre>
<p>Trang <code>07-aspect-ratio.html</code>, đo bằng Chrome (rộng × cao, px):</p>
<div class="out">## 07-aspect-ratio.html   (rộng x cao, px)
rộng | 16/9 | 1/1 rộng 50% | 16/9 + width:100% + height:100px | 16/9 + chỉ height:100px | 16/9 + nội dung cao 400px | ảnh có width/height: aspect-ratio tính ra
375 | 343x192.94 | 171.5x171.5 | 343x100 | 177.77x100 | 343x400 | auto 800 / 500
768 | 736x414 | 368x368 | 736x100 | 177.77x100 | 736x414 | auto 800 / 500</div>
<p><em>Cách đọc:</em> khung 16/9 ở viewport 375: rộng 343 (375 trừ 2 × 16 lề) ⇒ cao 343 × 9 ÷ 16 = 192.94. Ở 768 thì 736 × 9 ÷ 16 = 414. Hộp 1/1 rộng 50%: vuông 171.5 × 171.5. Cột "width:100% + height:100px" cho 343×100: tỉ lệ bị bỏ qua. Cột "chỉ height:100px": không có width nên chiều rộng được tính ra từ tỉ lệ (100 × 16 ÷ 9 = 177.77). Cột "nội dung cao 400px" ở viewport 375: hộp cao 400 chứ không phải 192.94: tỉ lệ chỉ là mong muốn, nội dung dài hơn thì hộp lớn ra. Cột cuối: ảnh có <code>width="800" height="500"</code> trong HTML được trình duyệt tính sẵn <code>aspect-ratio: auto 800 / 500</code>: đây chính là cơ chế chừa chỗ ở Phần 1.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt cả <code>width</code> lẫn <code>height</code> cho hộp có <code>aspect-ratio</code> thì tỉ lệ bị bỏ qua.</strong> Hai chiều đã có số thì không còn gì để tính (hàng "width:100% + height:100px" ở trên). Tỉ lệ chỉ làm việc khi <em>có ít nhất một chiều là auto</em>. Cách tránh: chỉ khai báo một chiều (thường là chiều rộng) và để <code>aspect-ratio</code> lo chiều còn lại.</p></div>
<p>Bộ ba hay dùng cho thumbnail: <code>width: 100%; aspect-ratio: 3 / 2; object-fit: cover;</code>. Mọi thẻ cao bằng nhau, mọi ảnh phủ kín, không méo, và nhờ có tỉ lệ nên không nhảy bố cục khi ảnh về.</p>

<h4>Ảnh nền (hero/banner): background-size, background-position, background-repeat</h4>
<p>Ảnh bìa lớn đầu trang (<strong>hero</strong>) và dải banner thường làm bằng <strong>ảnh nền CSS</strong> thay vì thẻ <code>&lt;img&gt;</code>, vì chữ cần nằm <em>đè lên</em> ảnh. Ba thuộc tính cần nhớ là bản "anh em" của <code>object-fit</code>/<code>object-position</code>:</p>
<table>
<thead><tr><th>Cho thẻ &lt;img&gt;</th><th>Cho ảnh nền</th><th>Ý nghĩa</th></tr></thead>
<tbody>
<tr><td><code>object-fit: cover</code></td><td><code>background-size: cover</code></td><td>Phủ kín khung, giữ tỉ lệ, cắt phần thừa</td></tr>
<tr><td><code>object-fit: contain</code></td><td><code>background-size: contain</code></td><td>Thu vừa trọn khung, chừa dải trống</td></tr>
<tr><td><code>object-position: top</code></td><td><code>background-position: top</code> (hoặc <code>50% 20%</code>)</td><td>Chọn phần ảnh được giữ lại khi bị cắt</td></tr>
<tr><td>(không có)</td><td><code>background-repeat: no-repeat</code></td><td>Mặc định ảnh nền <strong>lát gạch lặp lại</strong> nếu nhỏ hơn khung; tắt đi</td></tr>
</tbody></table>
<p>Ví dụ hero responsive: dùng <code>min-height</code> (chứ không phải <code>height</code>) để chữ dài thì hero tự cao thêm; <code>cover</code> để ảnh luôn phủ kín dù khung ngang hay dọc; <code>center</code> để giữ phần giữa ảnh; trên điện thoại đổi sang ảnh dọc bằng <code>@media</code>:</p>
<pre><code class="language-html">&lt;!-- Ảnh nền không có alt: chỉ dùng cho ảnh trang trí. Nội dung quan trọng nằm trong chữ. --&gt;
&lt;section class="hero"&gt;
  &lt;h1&gt;Hackathon FPT 2026&lt;/h1&gt;
&lt;/section&gt;</code></pre>
<pre><code class="language-css">.hero {
  min-height: 60vh;            /* chiều cao TỐI THIỂU: chữ dài thì hero tự cao thêm */
  display: grid;
  place-items: center;         /* căn tiêu đề ra giữa hero */
  color: #fff;
  background-image:
    linear-gradient(rgb(0 0 0 / 45%), rgb(0 0 0 / 45%)),   /* lớp tối để chữ trắng dễ đọc */
    url("anh-1600.png");
  background-size: cover;      /* như object-fit: cover — phủ kín, cắt phần thừa */
  background-position: center; /* như object-position — giữ phần giữa ảnh */
  background-repeat: no-repeat;/* không lát gạch lặp lại */
}
@media (max-width: 700px) {
  .hero {
    min-height: 45vh;
    background-image:
      linear-gradient(rgb(0 0 0 / 45%), rgb(0 0 0 / 45%)),
      url("anh-doc-400.png");  /* ảnh dọc nhỏ hơn cho điện thoại */
    background-position: top center;   /* giữ phần đầu ảnh (mặt người) */
  }
}</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — ảnh nền không có <code>alt</code> và không đổi tệp theo màn bằng <code>srcset</code>.</strong> Người đọc màn hình không biết có ảnh, nên ảnh nền chỉ dành cho trang trí; ảnh mang nội dung (ảnh sản phẩm, ảnh có chữ quan trọng) vẫn phải dùng <code>&lt;img alt="…"&gt;</code>. Quên <code>min-height</code> thì khối hero cao 0 vì không có nội dung (ảnh nền không đẩy khung cao lên). Quên <code>background-size</code> thì ảnh hiện cỡ gốc rồi lặp lại như gạch lát.</p></div>

<h3>Phần 4 — Chữ responsive: rem, em, vw và clamp()</h3>
<p><strong>Liên tưởng:</strong> bạn chiếu bài giảng lên màn hình. Phòng nhỏ, chữ cỡ vừa; hội trường lớn, chữ phải to hơn. Nhưng nếu bạn <em>cố định</em> mọi cỡ chữ từ đầu thì phòng nhỏ thì chật, hội trường lại thì quá bé. Chữ responsive là chữ lớn dần theo màn hình.</p>
<p>Ôn nhanh đơn vị (chi tiết ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-8-don-vi-mau-nen">bài 2.8</a>):</p>
<table>
<thead><tr><th>Đơn vị</th><th>Tương đối với…</th><th>Hợp để dùng cho</th></tr></thead>
<tbody>
<tr><td><code>px</code></td><td>Không đổi (CSS pixel)</td><td>Viền mảnh, bóng đổ; hạn chế cho cỡ chữ</td></tr>
<tr><td><code>rem</code></td><td>Cỡ chữ gốc của <code>&lt;html&gt;</code> (mặc định 16px nếu người dùng không đổi)</td><td><strong>Cỡ chữ</strong>, khoảng cách</td></tr>
<tr><td><code>em</code></td><td>Cỡ chữ của phần tử (hoặc của cha, khi viết cho <code>font-size</code>)</td><td>Khoảng đệm co theo chữ của nút</td></tr>
<tr><td><code>vw</code></td><td>1% bề rộng khung nhìn</td><td>Thành phần "co giãn" bên trong <code>clamp()</code></td></tr>
<tr><td><code>ch</code></td><td>Bề rộng của ký tự "0" trong font hiện tại</td><td>Độ dài dòng chữ (<code>60ch</code>)</td></tr>
</tbody></table>
<h4>Vì sao không để chữ cố định bằng px, cũng không để chỉ vw</h4>
<p>Có hai cách người dùng phóng chữ: (a) vào cài đặt trình duyệt đổi <strong>cỡ chữ mặc định</strong> (người mắt kém), (b) <strong>zoom trang</strong> (Ctrl và +). Chữ của bạn có "đi theo" không? Mình thí nghiệm bằng Chrome ở khung nhìn 1000px: giả lập (a) bằng cách đổi cỡ gốc 16 → 32px; giả lập (b) bằng zoom 200% (tức khung nhìn còn 500 CSS px, rồi nhân đôi để ra cỡ thật trên màn hình):</p>
<div class="out">## 05-chu-clamp.html   Chữ có phóng theo người dùng không? (viewport 1000px; zoom 200% = viewport 500 CSS px, rồi ×2)
loại | cỡ ở 100% (px) | zoom 200% =&gt; cỡ thật trên màn hình (px) | đổi cỡ chữ gốc 16→32px =&gt; cỡ (px)
px 18px                        | 18 | 36 | 18
rem 1.125rem                   | 18 | 36 | 36
vw 2vw                         | 20 | 20 | 20
clamp(1rem,.5rem+2vw,2rem)     | 28 | 36 | 36</div>
<p><em>Cách đọc:</em> <code>18px</code> tăng khi zoom (36) nhưng <strong>đứng yên</strong> khi người dùng đổi cỡ chữ mặc định (vẫn 18): cài đặt của người dùng bị phớt lờ. <code>2vw</code> thì tệ hơn: 20 ở 100%, vẫn 20 sau khi zoom 200% (viewport hẹp lại, vw co lại, hai thứ triệt tiêu nhau), và vẫn 20 khi đổi cỡ gốc. Chữ chỉ tính bằng <code>vw</code> thì người dùng không có cách nào phóng to nó. <code>rem</code> tăng ở cả hai. Cách <code>clamp()</code> ở hàng cuối, có cận dưới và trên tính bằng <code>rem</code>, cũng tăng ở cả hai thí nghiệm này. Lý do: chuẩn WCAG 1.4.4 <strong>Resize Text</strong> (đổi cỡ chữ, mức AA) yêu cầu người dùng phóng chữ lên 200% mà không mất nội dung hay chức năng; W3C cũng liệt kê việc chỉ dùng đơn vị viewport để đổi cỡ chữ trong số các "failure technique" (cách làm bị coi là không đạt) của tiêu chí này.</p>
<p>Quy tắc vàng: <strong>cỡ chữ dùng <code>rem</code>; thành phần co giãn <code>vw</code> luôn cộng với một phần <code>rem</code> và kẹp trong <code>clamp()</code> có cận bằng <code>rem</code></strong>. Đặt <code>html { font-size: 100%; }</code> (hoặc bỏ đi vì đó là mặc định) để tôn trọng cỡ người dùng chọn; đừng đặt <code>html { font-size: 14px }</code>.</p>
<h4>clamp(MIN, ƯU TIÊN, MAX)</h4>
<p><strong>Liên tưởng:</strong> thang máy có hai tầng giới hạn, tầng hầm và tầng thượng. <code>clamp(1.5rem, 1rem + 2.5vw, 3rem)</code> nói: "cỡ chữ lý tưởng là <code>1rem + 2.5vw</code> (to dần theo màn), nhưng <strong>không bao giờ nhỏ hơn 1.5rem</strong> và <strong>không bao giờ lớn hơn 3rem</strong>". Ba tham số: giá trị nhỏ nhất, giá trị ưu tiên, giá trị lớn nhất.</p>
<pre><code class="language-css">h1 { font-size: clamp(1.5rem, 1rem + 2.5vw, 3rem); }                 /* 24px → 48px */
p  { font-size: clamp(1rem, 0.9rem + 0.5vw, 1.25rem); line-height: 1.5; }   /* 16px → 20px */</code></pre>
<p>Trang <code>05-chu-clamp.html</code> đặt năm dòng chữ với <code>px</code>, <code>rem</code>, <code>vw</code> và <code>clamp()</code>. Chrome tính ra cỡ chữ ở sáu bề rộng:</p>
<div class="out">## 05-chu-clamp.html   (font-size tính ra, px)
rộng | px | rem | vw | clamp(1.5rem,1rem+2.5vw,3rem) | đoạn clamp(1rem,.9rem+.5vw,1.25rem)
320 | 32 | 32 | 12.8 | 24 | 16
480 | 32 | 32 | 19.2 | 28 | 16.8
600 | 32 | 32 | 24 | 31 | 17.4
900 | 32 | 32 | 36 | 38.5 | 18.9
1280 | 32 | 32 | 51.2 | 48 | 20
1600 | 32 | 32 | 64 | 48 | 20</div>
<p><em>Cách đọc:</em> cột <code>px</code> và <code>rem</code> đứng yên ở 32. Cột <code>vw</code> chạy 12.8 → 64: bé xíu ở điện thoại, khổng lồ ở màn lớn. Cột <code>clamp</code> chạy từ 24 (cận dưới) lên dần rồi dừng ở 48 từ 1280 trở đi (cận trên): đúng thứ ta muốn.</p>
<h4>Tự tính công thức, không đoán số</h4>
<p>Bạn muốn tiêu đề là 24px ở màn 320px và 48px ở màn 1280px, giữa hai mốc thì tăng đều. Đây là một đường thẳng, tính như bài toán lớp 9: độ dốc = (48 − 24) ÷ (1280 − 320) = 0,025, tức mỗi 1px khung nhìn rộng thêm thì chữ to thêm 0,025px, tức <strong>2.5vw</strong>. Điểm cắt = 24 − 0,025 × 320 = 16px = <strong>1rem</strong>. Vậy <code>clamp(1.5rem, 1rem + 2.5vw, 3rem)</code> (24px = 1.5rem, 48px = 3rem). Mình viết hàm làm đúng phép tính đó:</p>
<pre><code class="language-javascript">// Bản rút gọn của 20-tinh-clamp.mjs
function fluid(minPx, maxPx, minVw, maxVw) {
  const slope = (maxPx - minPx) / (maxVw - minVw);   // độ dốc: px chữ thêm cho mỗi px khung nhìn
  const base = minPx - slope * minVw;                // điểm cắt (px)
  const r = (x) =&gt; Math.round(x * 10000) / 10000;
  return &#96;clamp(&#36;{r(minPx / 16)}rem, &#36;{r(base / 16)}rem + &#36;{r(slope * 100)}vw, &#36;{r(maxPx / 16)}rem)&#96;;
}
console.log(fluid(24, 48, 320, 1280));   // clamp(1.5rem, 1rem + 2.5vw, 3rem)</code></pre>
<div class="out">Đoạn văn  16px -&gt; 20px (320 -&gt; 1280)
  clamp(1rem, 0.9167rem + 0.4167vw, 1.25rem)
Tiêu đề   24px -&gt; 48px (320 -&gt; 1280)
  clamp(1.5rem, 1rem + 2.5vw, 3rem)</div>
<div class="out">Kiểm lại ví dụ ở trang 05: clamp(1.5rem, 1rem + 2.5vw, 3rem)
rộng | cỡ chữ (px)
320 | 24
480 | 28
600 | 31
900 | 38.5
1280 | 48
1600 | 48</div>
<p>Bảng này khớp từng số với cột <code>clamp</code> do Chrome đo ở trên (24, 28, 31, 38.5, 48, 48): <strong>tính trước, đo sau</strong>, hai bên trùng nhau là bạn hiểu thật. Hai mốc cũng cho thấy chữ đoạn văn chỉ nên co giãn nhẹ, còn tiêu đề co giãn mạnh:</p>
<div class="out">Đoạn văn  16px -&gt; 20px (320 -&gt; 1280)
   280px -&gt; 16px
   320px -&gt; 16px
   640px -&gt; 17.33px
   800px -&gt; 18px
  1280px -&gt; 20px
  1920px -&gt; 20px
Tiêu đề   24px -&gt; 48px (320 -&gt; 1280)
   280px -&gt; 24px
   320px -&gt; 24px
   640px -&gt; 32px
   800px -&gt; 36px
  1280px -&gt; 48px
  1920px -&gt; 48px</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thiếu dấu cách quanh <code>+</code> và <code>-</code> trong <code>clamp()</code>, <code>calc()</code>, <code>min()</code>.</strong> Cú pháp bắt buộc có khoảng trắng hai bên phép cộng/trừ. Chrome xác nhận (kiểm bằng <code>CSS.supports</code>):</p></div>
<div class="out">## CSS.supports() trong Chrome: cú pháp nào hợp lệ?
font-size: clamp(1rem, 1rem + 2vw, 2rem)  =&gt;  HỢP LỆ
font-size: clamp(1rem, 1rem+2vw, 2rem)  =&gt;  KHÔNG hợp lệ
font-size: calc(1rem + 2vw)  =&gt;  HỢP LỆ
font-size: calc(1rem+2vw)  =&gt;  KHÔNG hợp lệ
width: min(100% - 2rem, 720px)  =&gt;  HỢP LỆ
width: min(100%-2rem, 720px)  =&gt;  KHÔNG hợp lệ
aspect-ratio: 16 / 9  =&gt;  HỢP LỆ
aspect-ratio: 16/9  =&gt;  HỢP LỆ
aspect-ratio: 16:9  =&gt;  KHÔNG hợp lệ
object-fit: cover  =&gt;  HỢP LỆ
height: 100dvh  =&gt;  HỢP LỆ
height: 100svh  =&gt;  HỢP LỆ
width: 60ch  =&gt;  HỢP LỆ</div>
<p>Gõ <code>1rem+2vw</code> (dính liền) thì cả khai báo bị bỏ qua, chữ rơi về cỡ thừa hưởng mà không có lỗi nào hiện ra. Phép nhân và chia thì không bắt buộc cách. Cũng xem: <code>aspect-ratio: 16:9</code> (dấu hai chấm) không hợp lệ; dùng <code>16 / 9</code> hoặc <code>16/9</code>.</p>
<p><strong>Mẹo thực hành:</strong> đoạn văn thường chỉ cần co giãn rất ít (ví dụ <code>clamp(1rem, 0.9rem + 0.5vw, 1.25rem)</code>, từ 16 lên 20 như hàng cuối bảng đo); tiêu đề lớn mới co mạnh. Đặt <code>line-height</code> không đơn vị (<code>1.5</code>) để khoảng cách dòng đi theo cỡ chữ. Kiểm bằng cách kéo thanh viewport trong DevTools từ 320 tới 1600 và nhìn chữ xem có bị đột ngột nhảy không (không nên nhảy, vì <code>clamp</code> liên tục).</p>

<h3>Phần 5 — min(), max(), clamp() và các đơn vị hiện đại cho kích thước</h3>
<p>Ba hàm này không chỉ dành cho chữ. Chúng nhận hai hoặc ba giá trị độ dài và chọn một. Chúng thay cho nhiều cặp <code>width</code> + <code>max-width</code> + <code>@media</code> bạn từng viết.</p>
<table>
<thead><tr><th>Hàm</th><th>Làm gì</th><th>Ví dụ đọc thành lời</th></tr></thead>
<tbody>
<tr><td><code>min(a, b)</code></td><td>Lấy giá trị <strong>nhỏ hơn</strong>: đặt TRẦN</td><td><code>width: min(100% - 2rem, 720px)</code>: "rộng tối đa 720, nhưng luôn chừa 1rem mỗi bên"</td></tr>
<tr><td><code>max(a, b)</code></td><td>Lấy giá trị <strong>lớn hơn</strong>: đặt SÀN</td><td><code>padding-inline: max(1rem, 5vw)</code>: "lề ít nhất 1rem, màn rộng thì 5vw"</td></tr>
<tr><td><code>clamp(a, b, c)</code></td><td>Kẹp b trong [a, c]</td><td>Tương đương <code>max(a, min(b, c))</code></td></tr>
</tbody></table>
<p>Mẹo nhớ: <code>min()</code> đặt <em>trần</em> (không cho vượt), <code>max()</code> đặt <em>sàn</em> (không cho xuống dưới). Tên ngược với trực giác một chút, nhưng nghĩ "nó <em>lấy</em> giá trị nhỏ nhất/lớn nhất" thì đúng. Trong ngoặc được phép cộng trừ nhân chia trực tiếp, không cần bọc <code>calc()</code>.</p>
<pre><code class="language-css">.cung  { width: min(90%, 720px); }                       /* trần 720px */
.trang { width: min(100% - 2rem, 720px); margin-inline: auto; }   /* luôn chừa 1rem mỗi bên */
.le    { padding-inline: max(1rem, 5vw); }            /* lề ít nhất 1rem */
.doc   { max-width: 60ch; }                           /* dòng chữ dài vừa phải */</code></pre>
<p>Trang <code>06-min-max.html</code>, Chrome đo ở ba bề rộng:</p>
<div class="out">## 06-min-max.html   (px)
rộng khung nhìn | min(90%,720px) | min(100% - 2rem,720px) = .trang | max(1rem,5vw) = lề trái .le | .doc max-width 60ch
375 | 337.5 | 343 | 18.75 | 273.5
768 | 691.19 | 720 | 38.4 | 604.69
1280 | 720 | 720 | 64 | 560</div>
<p><em>Cách đọc:</em> cột 2, <code>min(90%, 720px)</code>: ở 375 là 90% = 337.5; ở 1280 đụng trần 720. Cột 3: <code>min(100% - 2rem, 720px)</code> là 343 ở 375 (375 − 32), rồi dừng ở 720. Cột 4: lề trái <code>max(1rem, 5vw)</code>: 18.75 ở 375 (5vw = 18.75 > 16), 64 ở 1280 (đang bám theo vw). Cột cuối: <code>60ch</code> là 560px trong font hệ thống của máy Mac này; máy khác font khác thì số khác, đó là bản chất của <code>ch</code>.</p>
<p><strong>Thêm vài đơn vị/mẹo "hiện đại":</strong></p>
<ul>
<li><strong><code>ch</code> cho độ dài dòng.</strong> Dòng chữ quá dài khó đọc (mắt mất chỗ khi nhảy xuống dòng). Thường khuyên khoảng 45–75 ký tự mỗi dòng: <code>max-width: 60ch</code> trên đoạn văn là cách dễ nhất.</li>
<li><strong><code>dvh</code>, <code>svh</code>, <code>lvh</code>.</strong> Trên điện thoại, thanh địa chỉ trình duyệt co/giãn khi cuộn nên "chiều cao khung nhìn" thay đổi. <code>100vh</code> tương ứng cỡ khi thanh <em>đã thu</em> (lớn nhất), khiến phần dưới trang bị che lúc thanh còn hiện. <code>svh</code> = cỡ nhỏ nhất (small), <code>lvh</code> = lớn nhất (large), <code>dvh</code> = đổi theo thực tế (dynamic). Dùng <code>min-height: 100dvh</code> cho màn chào phủ kín. Trình duyệt hiện đại đã hiểu (xem <code>CSS.supports</code> ở trên: <code>100dvh</code>, <code>100svh</code> đều hợp lệ).</li>
<li><strong><code>vw</code> và thanh cuộn.</strong> <code>100vw</code> tính cả bề rộng thanh cuộn dọc (với thanh cuộn "cổ điển" trên Windows), nên <code>width: 100vw</code> có thể sinh thanh cuộn ngang. Muốn phủ hết bề rộng, hãy dùng <code>width: 100%</code>.</li>
<li><strong>Lưới tự co không cần @media</strong> (bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-11-grid">2.11</a>): <code>grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr))</code>. Phần <code>min(100%, 16rem)</code> là thủ thuật nhỏ: khi khung hẹp hơn 16rem thì cột tự co về 100%, tránh tràn. Bạn sẽ thấy nó trong trang hoàn chỉnh (<code>09-ca-trang.html</code>).</li>
</ul>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Bố cục đổi cấu trúc</span><span class="lz-v">Menu dọc thành ngang, ẩn/hiện khối ⇒ vẫn cần <code>@media</code> (bài 4.2).</span></div>
  <div class="lz-layer"><span class="lz-k">Số cột lưới tự co</span><span class="lz-v"><code>repeat(auto-fit, minmax(...))</code>: không cần @media.</span></div>
  <div class="lz-layer"><span class="lz-k">Cỡ chữ, khoảng cách, lề</span><span class="lz-v"><code>clamp()</code>, <code>min()</code>, <code>max()</code>: một dòng thay nhiều @media.</span></div>
  <div class="lz-layer"><span class="lz-k">Ảnh</span><span class="lz-v"><code>max-width: 100%</code>, <code>srcset</code>/<code>sizes</code>, <code>aspect-ratio</code>, <code>object-fit</code>.</span></div>
</div>

<h3>Phần 6 — Ẩn/hiện theo màn hình và tác động tới trợ năng</h3>
<p>Làm web responsive hay đụng cảnh "chỗ này ẩn trên điện thoại". Ẩn thì dễ, nhưng ẩn <em>thế nào</em> quyết định ba điều: có chiếm chỗ không, bàn phím có đi vào được không, và <strong>trình đọc màn hình</strong> (screen reader — phần mềm đọc thành tiếng nội dung trang cho người khiếm thị) có đọc không. <strong>Cây trợ năng</strong> (accessibility tree) là bản sao đơn giản của trang mà phần mềm này đọc từ trình duyệt. Mình thử bảy cách ẩn trong trang <code>08-an-hien.html</code> và nhờ Chrome xem nút nào còn chiếm chỗ và còn nhận được bàn phím (<code>focus()</code>):</p>
<div class="out">## 08-an-hien.html   (focus() có nhận được không? có chiếm chỗ không?)
nút | rộng x cao (0 = không chiếm chỗ) | sau focus(), activeElement có đúng nút không
b-none   | 0x0 | KHÔNG nhận focus
b-vis    | 122x36 | KHÔNG nhận focus
b-opac   | 84x36 | NHẬN focus
b-sr     | 1x1 | NHẬN focus
b-aria   | 140x36 | NHẬN focus
b-hid    | 0x0 | KHÔNG nhận focus
b-hid2   | 193x36 | NHẬN focus</div>
<table>
<thead><tr><th>Cách ẩn</th><th>Chiếm chỗ?</th><th>Bàn phím (Tab/focus)</th><th>Trình đọc màn hình</th><th>Dùng khi</th></tr></thead>
<tbody>
<tr><td><code>display: none</code></td><td>Không</td><td>Không vào được</td><td>Không đọc</td><td>Ẩn hẳn theo màn hình (menu, khối phụ)</td></tr>
<tr><td><code>visibility: hidden</code></td><td><strong>Có</strong> (để trống đúng chỗ)</td><td>Không vào được</td><td>Không đọc</td><td>Giữ chỗ trống, ẩn tạm</td></tr>
<tr><td><code>opacity: 0</code></td><td>Có</td><td><strong>Vẫn vào được</strong></td><td>Vẫn đọc</td><td>Hiệu ứng mờ dần; <em>không</em> dùng để ẩn thật</td></tr>
<tr><td>visually-hidden (cắt còn 1px)</td><td>Gần như không</td><td>Vẫn vào được</td><td><strong>Vẫn đọc</strong></td><td>Nhãn chỉ dành cho người đọc màn hình, skip link</td></tr>
<tr><td><code>aria-hidden="true"</code></td><td>Có (không ảnh hưởng nhìn)</td><td><strong>Vẫn vào được</strong></td><td>Không đọc</td><td>Trang trí thuần tuý; <em>không</em> bao giờ đặt trên phần tử bấm được</td></tr>
<tr><td>thuộc tính <code>hidden</code></td><td>Không (nếu không bị đè)</td><td>Không</td><td>Không</td><td>Ẩn theo logic JS; coi bẫy bên dưới</td></tr>
</tbody></table>
<p><em>Cách đọc bảng đo:</em> <code>b-none</code> 0×0 và không nhận focus: biến mất hoàn toàn. <code>b-vis</code> vẫn 122×36 (còn chiếm chỗ) nhưng không nhận focus. <code>b-opac</code> trong suốt nhưng vẫn nhận focus: người dùng bàn phím bấm Tab sẽ "rơi vào" một nút vô hình. <code>b-sr</code> chỉ còn 1×1 mà vẫn nhận focus, và trình đọc màn hình vẫn đọc nó: đây đúng là công dụng của kiểu ẩn "chỉ-cho-người-đọc-màn-hình". <code>b-aria</code> hiển thị bình thường, nhận focus, chỉ khác là trình đọc bỏ qua: vậy là người dùng Tab vào một nút mà trình đọc không biết. Cột "trình đọc màn hình" trong bảng lấy theo tài liệu chuẩn (ARIA, MDN) chứ không do mình đo bằng một trình đọc cụ thể.</p>
<pre><code class="language-css">/* visually-hidden: mắt không thấy, trình đọc màn hình vẫn đọc */
.sr-only {
  position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0;
  overflow: hidden; clip-path: inset(50%); white-space: nowrap; border: 0;
}
[hidden] { display: none !important; }       /* để thuộc tính hidden không bị CSS khác đè */

.chi-desktop { display: none; }              /* mặc định ẩn (mobile-first) */
@media (min-width: 700px) { .chi-desktop { display: block; } }</code></pre>
<p>Ẩn theo màn hình bằng <code>@media</code> (hai nút <code>chi-desktop</code> và <code>chi-mobile</code> trong cùng trang): Chrome xác nhận mốc đổi đúng 700, đúng như quy tắc <code>min-width</code> tính luôn đúng giá trị biên:</p>
<div class="out">## 08-an-hien.html   (hai nút theo bề rộng: 1 = chiếm chỗ, 0 = ẩn)
375 | chỉ-desktop 0 | chỉ-mobile 1
699 | chỉ-desktop 0 | chỉ-mobile 1
700 | chỉ-desktop 1 | chỉ-mobile 0
1280 | chỉ-desktop 1 | chỉ-mobile 0</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thuộc tính <code>hidden</code> bị CSS của bạn đè mất.</strong> Nút <code>hidden</code> nhưng có class <code>display: inline-flex</code>: nhìn bảng đo, <code>b-hid2</code> rộng 193×36 và nhận focus: <strong>hiện ra</strong>, dù trong HTML ghi <code>hidden</code>. Vì <code>hidden</code> chỉ là luật <code>display: none</code> mặc định của trình duyệt (độ ưu tiên thấp nhất), CSS của tác giả đè được. Cách tránh: thêm <code>[hidden] { display: none !important; }</code> vào CSS gốc của dự án (nhiều bộ reset/framework đã làm sẵn), hoặc đừng đặt <code>display</code> trực tiếp cho phần tử có thể bị <code>hidden</code>.</p></div>
<p><strong>Nguyên tắc khi ẩn theo màn hình:</strong></p>
<ul>
<li><strong>Đừng giấu thông tin chỉ vì màn nhỏ.</strong> Rất nhiều người truy cập bằng điện thoại. Thu gọn (menu hamburger, nút "Xem thêm") thay vì xoá. Bài 4.1 đã nhắc: mobile-first nghĩa là cái quan trọng có ở <em>mọi</em> màn.</li>
<li><strong>Hai bản (một cho di động, một cho desktop) cùng nằm trong HTML</strong> thì cái bị <code>display: none</code> không bị đọc, nên trình đọc không đọc đôi. Nhưng mã nặng hơn và dễ lệch; ưu tiên một bản duy nhất đổi kiểu bằng CSS.</li>
<li><strong>Ảnh <code>&lt;img&gt;</code> bị <code>display: none</code> thường vẫn được tải về.</strong> Mình đo bằng Chrome (<code>32-anh-an-co-tai.mjs</code>, máy chủ cục bộ đếm yêu cầu): <code>&lt;img&gt;</code> ẩn vẫn được tải, và <code>&lt;picture&gt;</code> <strong>không</strong> ngăn được (trình duyệt vẫn chọn một <code>&lt;source&gt;</code> rồi tải tệp đó, dù <code>&lt;picture&gt;</code> hay <code>&lt;img&gt;</code> bị ẩn). Cách làm ảnh ẩn không bị tải là <code>loading="lazy"</code> (theo tài liệu, ảnh lazy bị ẩn hoặc nằm xa vùng nhìn thì không tải; Chrome headless lại <em>không</em> hoãn ảnh lazy nên mình không đo được điểm này: hãy tự kiểm bằng DevTools → Network trên Chrome thường). Muốn thật sự "không tải ảnh này trên điện thoại" thì dùng <strong>ảnh nền trong <code>@media</code></strong> (đã đo: <code>@media</code> không khớp thì ảnh nền không được tải), hoặc đừng đưa <code>&lt;img&gt;</code> đó vào HTML.</li>
<li><strong>Không chặn phóng to.</strong> Thẻ viewport kiểu <code>maximum-scale=1</code> hoặc <code>user-scalable=no</code> cấm người dùng zoom: người mắt kém không phóng nổi trang; một số trình duyệt di động đã bỏ qua lệnh này, nhưng đừng dựa vào đó, và cách làm này đi ngược WCAG 1.4.4. Chuẩn WCAG 1.4.10 <strong>Reflow</strong> (mức AA) còn yêu cầu: ở bề rộng tương đương 320 CSS px (tức zoom rất lớn), nội dung vẫn cuộn một chiều, không phải kéo ngang: đúng thứ <code>max-width: 100%</code> và bố cục co giãn mang lại.</li>
</ul>
<p>Mình viết một bộ kiểm nhỏ (<code>23-kiem-html.mjs</code>, đọc HTML bằng Node và tìm lỗi) rồi chạy trên trang hoàn chỉnh <code>09-ca-trang.html</code> (làm đúng) và trang cố ý làm sai <code>10-trang-loi.html</code>:</p>
<div class="out">09-ca-trang.html  (4 ảnh)  =&gt; SẠCH
10-trang-loi.html  (3 ảnh)  =&gt; 6 lỗi
   - viewport chặn phóng to (user-scalable=no)
   - viewport chặn phóng to (maximum-scale=1)
   - img #1 (anh-800.png): thiếu alt
   - img #1 (anh-800.png): thiếu width/height trong HTML (dễ nhảy bố cục khi ảnh tải xong)
   - img #2 (anh-400.png): thiếu width/height trong HTML (dễ nhảy bố cục khi ảnh tải xong)
   - font-size bằng px ×3 (14px, 28px, 12px): nên dùng rem
Tổng: 6 lỗi trong 2 trang.</div>
<p>Bộ kiểm này chỉ tìm chuỗi (regex), không phải bộ phân tích HTML đầy đủ; nó nhắc nhở nhanh chứ không thay thế kiểm tay. Bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-5-thu-nghiem-kiem-tra">4.5</a> dùng Lighthouse để kiểm toán đúng những điểm này một cách đầy đủ hơn.</p>

<h3>Chạy thử từng bước</h3>
<p>Bạn cần VS Code và Chrome (Edge cũng dùng được, Firefox có công cụ tương tự). Cả Mac lẫn Windows đều làm được. Bộ trang mẫu <code>01</code> → <code>10</code> đi kèm bài; nhưng hãy <strong>gõ tay</strong> ít nhất các bước 2–4, vì gõ thì mới nhớ.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tạo thư mục và 4 tệp ảnh</div><div class="lz-nsub">Tạo thư mục <code>wed201c-4-3</code>. Chạy <code>node 00-tao-anh.mjs</code> (không cần cài gì) hoặc chép 3 ảnh của bạn đặt tên anh-400.png, anh-800.png, anh-1600.png (rộng đúng 400, 800, 1600 điểm ảnh).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Trang 01: ảnh tràn rồi vừa</div><div class="lz-nsub">Gõ trang bên dưới. Bấm F12, chọn ảnh A: xem bảng Computed. Trong Styles, tick/bỏ tick từng luật <code>max-width</code>, <code>height: auto</code> và xem ảnh co/méo.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Trang 02: nhìn trình duyệt chọn ảnh</div><div class="lz-nsub">Mở DevTools, tab Network, lọc "Img". Tải lại trang ở các bề rộng khác nhau (Ctrl/Cmd + Shift + M để bật device mode). Màu xanh dương/lá/cam cho biết tệp nào được tải. Ô DPR trong device mode đổi tỉ lệ điểm ảnh (tên menu có thể khác theo phiên bản).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Trang 03–04: picture và object-fit</div><div class="lz-nsub">Kéo viewport qua 700px xem tím chuyển xanh lá. Với trang 04, bấm vào từng ảnh trong Elements, sửa <code>object-fit</code> bằng tay.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Trang 05: chữ co giãn và quyền của người dùng</div><div class="lz-nsub">Kéo viewport từ 320 lên 1600, xem chữ clamp lớn dần rồi dừng. Rồi vào cài đặt Chrome (Appearance → Font size) đổi sang "Very large": xem dòng nào phản ứng, dòng nào không. Rồi Ctrl/Cmd và + vài lần.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Trang 06–07: min/max và aspect-ratio</div><div class="lz-nsub">Trong Elements, chọn <code>.trang</code>, xem rộng bao nhiêu khi kéo viewport. Với trang 07, thử xoá <code>height</code> của hộp "cung" để thấy tỉ lệ có tác dụng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Trang 08: đi bằng bàn phím</div><div class="lz-nsub">Bấm Tab liên tục: nút nào được chọn, nút nào "vô hình" mà vẫn nhận focus? Trong Elements có ngăn Accessibility để xem phần tử nào bị bỏ qua khỏi cây trợ năng (tên ngăn có thể khác theo phiên bản).</div></div></div>
  <div class="lz-node"><span class="lz-badge">8</span><div class="lz-nbody"><div class="lz-ntitle">Trang 09: ghép tất cả; rồi chạy bộ kiểm</div><div class="lz-nsub">Mở trang hoàn chỉnh ở 320, 700, 1280. Chạy <code>node 23-kiem-html.mjs</code>. Cố ý phá: xoá <code>alt</code> của một ảnh, chạy lại, xem bộ kiểm báo.</div></div></div>
</div>
<p>Trang bước 2, gõ lại nguyên văn (lưu thành <code>01-anh-tran-khung.html</code>, cùng thư mục với ảnh):</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;01 - Ảnh tràn khung và cách giữ ảnh trong khung&lt;/title&gt;
  &lt;style&gt;
    * { box-sizing: border-box; }
    body { margin: 0; padding: 12px; font-family: system-ui, sans-serif; background: #f1f5f9; }
    .khung { width: 300px; border: 2px dashed #334155; margin-bottom: 12px; background: #fff; }
    .khung p { margin: 0; padding: 4px; font-size: 13px; }
    #a img { }                                    /* A: không luật gì */
    #b img { max-width: 100%; height: auto; }     /* B: cách chuẩn */
    #c img { max-width: 100%; }                   /* C: quên height:auto */
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;div class="khung" id="a"&gt;&lt;p&gt;A — không luật&lt;/p&gt;&lt;img src="anh-800.png" width="800" height="500" alt="Ảnh mẫu 800x500"&gt;&lt;/div&gt;
  &lt;div class="khung" id="b"&gt;&lt;p&gt;B — max-width:100% + height:auto&lt;/p&gt;&lt;img src="anh-800.png" width="800" height="500" alt="Ảnh mẫu 800x500"&gt;&lt;/div&gt;
  &lt;div class="khung" id="c"&gt;&lt;p&gt;C — max-width:100%, quên height:auto&lt;/p&gt;&lt;img src="anh-800.png" width="800" height="500" alt="Ảnh mẫu 800x500"&gt;&lt;/div&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p>Mở trang, bạn sẽ thấy: khung A có ảnh xanh lá rộng 800 tràn ra khỏi khung đứt nét; khung B ảnh vừa khung đúng tỉ lệ; khung C ảnh vừa chiều rộng nhưng bị kéo dài. Đó là điều bảng đo ở Phần 1 đã báo.</p>

<h3>Góc kẻ xấu và sự cố thật</h3>
<ul>
<li><strong>Ẩn bằng CSS không phải bảo mật.</strong> Nút "Xoá bài" cho admin mà chỉ <code>display: none</code> với người thường: ai bấm F12 đều thấy mã và bỏ <code>display: none</code>. Quyền phải kiểm ở server (Express kiểm vai trò trước khi xoá); CSS chỉ là giao diện. Cách phòng: coi mọi thứ gửi tới trình duyệt là công khai.</li>
<li><strong>Chữ ẩn để lừa công cụ tìm kiếm.</strong> Nhồi từ khoá bằng chữ trắng trên nền trắng, hoặc đẩy chữ ra ngoài màn hình: Google gọi là "hidden text and links" và xếp vào chính sách chống spam của Search. Trang vi phạm có thể bị hạ hạng hoặc loại khỏi kết quả. Ẩn chính đáng (menu thu gọn, nội dung tab) thì không sao; cứ hỏi "nội dung này có dành cho người dùng thật không?". Nguồn: tài liệu chính sách spam của Google Search Central.</li>
<li><strong>Clickjacking.</strong> Kẻ xấu dựng trang giả hấp dẫn ("Bấm để nhận quà"), chèn trang thật của bạn trong <code>iframe</code> chỉnh <code>opacity: 0</code> rồi đặt đè lên nút giả: người dùng tưởng bấm nút quà nhưng thực ra bấm "Chuyển tiền" của trang thật. Thủ thuật dùng chính khả năng "vô hình nhưng vẫn bấm được" ở bảng trên. Cách phòng: máy chủ gửi tiêu đề <code>Content-Security-Policy: frame-ancestors 'none'</code> (hoặc <code>X-Frame-Options</code>) để trang không bị nhúng vào trang khác. Nguồn: hướng dẫn Clickjacking Defense của OWASP.</li>
<li><strong>Ảnh người dùng tải lên.</strong> Tệp SVG có thể chứa mã script. Khi dùng trong thẻ <code>&lt;img&gt;</code> script không chạy, nhưng nếu ai đó mở thẳng URL của tệp SVG trên cùng tên miền với web, script có thể chạy ngay trên tên miền của bạn. Cách phòng: chỉ nhận định dạng ảnh cần thiết, kiểm loại tệp ở server (không tin phần đuôi tên), xử lý lại ảnh ở server, phục vụ tệp người dùng từ <strong>tên miền riêng</strong> và gửi tiêu đề <code>X-Content-Type-Options: nosniff</code>. Nguồn: OWASP File Upload Cheat Sheet.</li>
</ul>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Phần kiểu TE trong đề thật của môn có câu về đơn vị và về căn chỉnh; chưa kiểm được đề chính xác hỏi gì ở phần ảnh/chữ responsive, nên mình soạn các câu dưới đây theo đúng dạng thường gặp (không phải câu thật). Đề TE thật là trắc nghiệm A–D, nên câu 1, 6 và 7 viết theo dạng đó; các câu còn lại là tự luận để bạn tập tính ra đáp án:</p>
<ol>
<li><strong>Muốn ảnh luôn vừa khung cha và giữ nguyên tỉ lệ, dùng cặp nào?</strong> (A) <code>width: 100vw; height: 100%</code> (B) <code>max-width: 100%; height: auto</code> (C) <code>width: auto; height: 100%</code> (D) <code>min-width: 100%; height: 0</code>. <em>Đáp án B.</em> <code>max-width</code> chặn ở bề rộng khung, <code>height: auto</code> giữ tỉ lệ. A: <code>100vw</code> tính theo khung nhìn chứ không theo khung cha và còn có thể tràn do thanh cuộn.</li>
<li><strong><code>&lt;img srcset="a.jpg 480w, b.jpg 800w, c.jpg 1600w" sizes="100vw"&gt;</code>, trình duyệt rộng 400 CSS px, DPR 2. Tệp nào được chọn (theo quy tắc "nhỏ nhất đủ dùng")?</strong> <em>Đáp án b.jpg.</em> Cần 400 × 2 = 800 điểm ảnh; tệp nhỏ nhất có w ≥ 800 là b.jpg. Bẫy: chọn a.jpg vì "màn nhỏ" mà quên nhân DPR.</li>
<li><strong>Cần thumbnail vuông, phủ kín, không méo, chấp nhận cắt mép, dùng gì?</strong> <code>aspect-ratio: 1; object-fit: cover</code>. Bẫy: <code>contain</code> chừa dải trống; <code>fill</code> làm méo.</li>
<li><strong>Cỡ chữ <code>clamp(1rem, 0.5rem + 2vw, 2rem)</code> ở khung nhìn 600px, 1400px là bao nhiêu (rem = 16px)?</strong> 600px: 0.5rem = 8; 2vw = 12 ⇒ 20px (nằm trong [16, 32]). 1400px: 8 + 28 = 36, vượt trần 32 ⇒ 32px. Mình kiểm lại bằng chương trình (<code>20-tinh-clamp.mjs</code>, giá trị ở các mốc 200/600/1000/1400):</li>
</ol>
<div class="out">Tự luyện: clamp(1rem, 0.5rem + 2vw, 2rem)
   200px -&gt; 16px
   600px -&gt; 20px
  1000px -&gt; 28px
  1400px -&gt; 32px</div>
<ol start="5">
<li><strong>Muốn một nhãn chỉ trình đọc màn hình đọc, mắt thường không thấy, nhưng vẫn nằm trong cây trợ năng. Dùng gì?</strong> Kiểu <em>visually-hidden</em> (cắt còn 1px), <strong>không</strong> phải <code>display: none</code> (bị bỏ khỏi cây) hay <code>aria-hidden</code> (cũng bị bỏ).</li>
<li><strong>Đơn vị nào KHÔNG co theo cỡ chữ gốc của trình duyệt (cỡ chữ người dùng đặt trong Settings)?</strong> (A) <code>rem</code> (B) <code>em</code> (C) <code>px</code> (D) <code>ch</code>. <em>Đáp án C.</em> <code>px</code> là cỡ cố định: đổi cỡ chữ gốc thì <code>18px</code> vẫn là 18px (đã đo ở Phần 4). <code>rem</code> tính theo cỡ chữ gốc, <code>em</code> theo cỡ chữ phần tử cha (cuối cùng cũng từ gốc), nên cả hai co theo. D sai vì <code>ch</code> tính theo chiều rộng chữ "0" của font hiện tại, nên cũng co theo cỡ chữ. Bẫy: nhầm <code>vw</code> là "co giãn" theo cỡ chữ; <code>vw</code> co theo khung nhìn chứ không theo cỡ chữ gốc.</li>
<li><strong><code>width: min(100% - 2rem, 720px)</code> nghĩa là gì?</strong> (A) Rộng tối thiểu 720px (B) Rộng đúng bằng cha trừ 2rem (C) Rộng bằng cha trừ 2rem nhưng không quá 720px, luôn chừa lề hai bên (D) Cho ra lỗi vì phép trừ trong <code>min()</code>. <em>Đáp án C.</em> <code>min()</code> lấy giá trị <em>nhỏ hơn</em> nên 720px là <strong>trần</strong>; <code>100% - 2rem</code> chừa 1rem mỗi bên khi màn hẹp. A nhầm <code>min()</code> với sàn. D sai vì trong <code>min()</code>/<code>max()</code>/<code>clamp()</code> phép tính được viết trực tiếp, chỉ cần có dấu cách quanh <code>+</code> và <code>-</code>.</li>
</ol>
<p><strong>Dạng PE nên chuẩn bị:</strong> cho sẵn một trang có ba thẻ ảnh. Yêu cầu: "ảnh không tràn ở 360px, ba thẻ ảnh cùng tỉ lệ 3:2, tiêu đề co từ 24px tới 40px". Danh mục tự kiểm: có <code>meta viewport</code>; <code>img { max-width: 100%; height: auto }</code>; thẻ ảnh có <code>alt</code>, <code>width</code>, <code>height</code>; <code>aspect-ratio</code> + <code>object-fit: cover</code>; <code>clamp()</code> cho tiêu đề (có dấu cách quanh <code>+</code>); kéo viewport từ 320 đến 1280 không có thanh cuộn ngang. (Dạng PE cụ thể của môn mình chưa kiểm được; đây là bản chuẩn bị, không khẳng định đề luôn có.)</p>
<p><strong>Bẫy hay sai:</strong> quên <code>height: auto</code>; quên nhân DPR khi chọn srcset; viết <code>clamp(1rem, 1rem+2vw, 2rem)</code> dính liền; dùng <code>vw</code> đơn độc cho chữ; tin rằng <code>px</code> co theo cỡ chữ gốc; cho rằng <code>opacity: 0</code> là "ẩn" với bàn phím; nhầm <code>min()</code> (trần) với <code>max()</code> (sàn).</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Không tự cắt nhiều cỡ ảnh bằng tay.</strong> Dùng dịch vụ/công cụ sinh sẵn nhiều kích thước và định dạng (bước build hoặc CDN ảnh). Framework như Next.js có component ảnh tự sinh <code>srcset</code>/<code>sizes</code>, bạn chỉ cần khai kích thước và <code>sizes</code>. Hiểu thuộc tính HTML bên dưới giúp bạn cấu hình đúng, vì component chỉ sinh ra đúng những thẻ như trong bài này.</li>
<li><strong>Quy ước toàn dự án:</strong> reset <code>img { max-width: 100%; height: auto; display: block }</code> một lần; thẻ ảnh mới luôn có <code>width</code>/<code>height</code>/<code>alt</code>; ảnh bìa không <code>lazy</code>, ảnh dưới màn đầu thì <code>lazy</code>.</li>
<li><strong>Chữ:</strong> thường định nghĩa vài biến cỡ chữ co giãn (nhỏ, vừa, tiêu đề) bằng <code>clamp()</code> trong một chỗ (design token, xem <a href="/courses/web-foundations/learn?lessonSlug=wf-12-4-tokens-theming">bài 12.4 ở khoá Nền tảng Web</a>), cả team dùng chung thay vì mỗi người một con số.</li>
<li><strong>Framework có sẵn công cụ tương ứng</strong> (bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-4-bootstrap">4.4</a>): Bootstrap 5 có <code>img-fluid</code> (<code>max-width: 100%; height: auto</code>), <code>ratio ratio-16x9</code>, <code>visually-hidden</code>, <code>d-none d-md-block</code>; Tailwind có <code>max-w-full</code>, <code>aspect-video</code>, <code>object-cover</code>, <code>sr-only</code>. Cùng khái niệm, khác tên gọi.</li>
<li><strong>Kiểm bằng công cụ:</strong> chạy Lighthouse (DevTools) xem điểm trợ năng và hiệu năng, soát CLS, LCP; bài 4.5 dạy kỹ. Có mốc "không ảnh nào thiếu <code>alt</code>, không thanh cuộn ngang ở 320px" trong danh sách kiểm trước khi gộp mã (code review).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"srcset khác picture ở chỗ nào?"</strong> <em>Trả lời:</em> <code>srcset</code>/<code>sizes</code> cho một bức ảnh nhiều cỡ, trình duyệt tự chọn theo bề rộng và DPR; nó là gợi ý. <code>&lt;picture&gt;</code> khi cần ép: cắt ảnh khác nhau theo màn (art direction) hoặc định dạng dự phòng; trình duyệt theo thứ tự <code>&lt;source&gt;</code> từ trên xuống.</li>
<li><strong>"Vì sao thẻ ảnh vẫn nên có width và height khi đã có CSS co giãn?"</strong> <em>Trả lời:</em> để trình duyệt biết tỉ lệ trước khi ảnh tải xong và chừa chỗ, tránh layout shift (CLS). CSS vẫn quyết định cỡ hiển thị.</li>
<li><strong>"Vì sao dùng clamp() cho chữ thay vì media query?"</strong> <em>Trả lời:</em> chữ lớn dần liên tục chứ không nhảy bậc ở vài mốc, ít mã hơn; có cận dưới/trên bằng <code>rem</code> nên vẫn tôn trọng cỡ chữ người dùng chọn. Không dùng <code>vw</code> đơn độc vì người dùng không phóng chữ được (WCAG 1.4.4).</li>
</ul>

<h3>Liên kết với khoá khác</h3>
<p>Phần nền này bạn có thể đã học ở khoá Nền tảng Web: <a href="/courses/web-foundations/learn?lessonSlug=wf-2-2-text-links-images">bài 2.2 — Chữ, liên kết và ảnh</a> (thẻ ảnh, <code>alt</code>), <a href="/courses/web-foundations/learn?lessonSlug=wf-3-5-responsive">bài 3.5 — Thiết kế responsive</a> và <a href="/courses/web-foundations/learn?lessonSlug=wf-2-5-tables-media-a11y">bài 2.5 — Bảng, media và khả năng tiếp cận</a>. Muốn học sâu: <a href="/courses/web-foundations/learn?lessonSlug=wf-14-4-performance">bài 14.4 — Đo hiệu năng</a> (đo LCP/CLS), và <a href="/courses/react/learn?lessonSlug=rx-8-3-lazy">khoá React bài 8.3 — Tải lười và ảnh</a>, <a href="/courses/react/learn?lessonSlug=rx-8-4-a11y">bài 8.4 — Component dễ tiếp cận</a>. Muốn viết các thứ này bằng class tiện ích: khoá <a href="/courses/tailwind-css">Tailwind CSS</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo thư mục <code>wed201c-4-3</code>, tạo ảnh bằng <code>node 00-tao-anh.mjs</code>. Gõ lại <strong>trang 01</strong>, mở DevTools, ghi ra giấy rộng×cao của ảnh A, B, C <em>trước khi</em> đo (dự đoán), rồi đối chiếu.</li>
<li>Viết một trang tin CLB (đề tài dự án bạn đã chọn ở bài 0.4 cũng được) gồm ba thẻ ảnh. Mỗi thẻ: <code>srcset</code> hai cỡ + <code>sizes</code> đúng bố cục, <code>aspect-ratio: 3 / 2</code> và <code>object-fit: cover</code>. Tiêu đề trang dùng <code>clamp()</code> co từ 24px (màn 320) tới 40px (màn 1280): tự tính công thức bằng cách làm của Phần 4 rồi đối chiếu bằng DevTools.</li>
<li>Thêm một khối chỉ hiện từ 700px trở lên (<code>display: none</code> mặc định, <code>block</code> trong <code>@media</code>), và một nhãn "visually-hidden" cho nút chỉ có biểu tượng. Bấm Tab xem thứ tự focus.</li>
<li>Kéo viewport từ 320 tới 1600; cố ý phá: xoá <code>height: auto</code>, bỏ <code>alt</code>, đổi <code>clamp(1rem, 1rem + 2vw, 2rem)</code> thành <code>1rem+2vw</code>; mô tả bằng một câu mỗi lần điều gì xảy ra.</li>
</ol>
<p><strong>Đạt khi:</strong> ở 320px không có thanh cuộn ngang; ảnh ba thẻ cùng tỉ lệ 3:2 không méo; tiêu đề 24px ở 320 và 40px ở 1280 (đo bằng tab Computed); DevTools Network cho thấy tải ảnh nhỏ hơn ở 360px so với ở 1280px; <code>node 23-kiem-html.mjs</code> trả "SẠCH" cho trang của bạn (đổi tên tệp cho khớp mẫu <code>09-…</code>).</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">fluid image (ảnh linh hoạt)</span><span class="v">Ảnh tự co theo bề rộng khung chứa, nhờ <code>max-width: 100%; height: auto</code>.</span></div>
<div class="kv"><span class="k">srcset / sizes (danh sách ảnh ứng viên / lời khai bề rộng)</span><span class="v">Cặp thuộc tính giúp trình duyệt tự chọn tệp ảnh hợp với bề rộng hiển thị và DPR.</span></div>
<div class="kv"><span class="k">art direction (chỉ đạo hình ảnh)</span><span class="v">Dùng ảnh cắt khác nhau cho từng màn hình, làm bằng <code>&lt;picture&gt;</code> + <code>&lt;source media&gt;</code>.</span></div>
<div class="kv"><span class="k">object-fit (cách lấp ảnh vào khung)</span><span class="v">Quy định ảnh bị ép, thu, hay phóng-và-cắt khi khung khác tỉ lệ ảnh; <code>cover</code> phổ biến nhất.</span></div>
<div class="kv"><span class="k">aspect-ratio (tỉ lệ khung hình)</span><span class="v">Tỉ lệ rộng : cao của một hộp; trình duyệt tính chiều còn lại.</span></div>
<div class="kv"><span class="k">clamp() (kẹp giá trị)</span><span class="v"><code>clamp(MIN, ƯU TIÊN, MAX)</code>: giá trị ưu tiên nhưng không nhỏ hơn MIN, không lớn hơn MAX.</span></div>
<div class="kv"><span class="k">CLS (dịch chuyển bố cục cộng dồn)</span><span class="v">Chỉ số đo trang "nhảy" khi tải, một phần của Core Web Vitals.</span></div>
<div class="kv"><span class="k">visually-hidden (ẩn bằng mắt, còn với trình đọc)</span><span class="v">Kiểu ẩn cắt phần tử còn 1px nhưng vẫn nằm trong cây trợ năng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Ảnh co theo khung bằng <code>max-width: 100%; height: auto</code>; luôn giữ <code>width</code>/<code>height</code>/<code>alt</code> trong HTML để chừa chỗ và tránh trang nhảy.</li>
<li><code>srcset</code> + <code>sizes</code> cho trình duyệt chọn tệp theo (bề rộng hiển thị × DPR); <code>sizes</code> khai sai là tải sai; <code>&lt;picture&gt;</code> chỉ khi cần cắt ảnh khác hoặc định dạng dự phòng.</li>
<li><code>object-fit: cover</code> + <code>aspect-ratio</code> cho thumbnail đều nhau; <code>aspect-ratio</code> bị bỏ qua khi cả hai chiều đã có số.</li>
<li>Cỡ chữ dùng <code>rem</code>; chữ co giãn dùng <code>clamp(rem, rem + vw, rem)</code> có dấu cách quanh <code>+</code>; không dùng <code>vw</code> đơn độc vì phá khả năng phóng chữ.</li>
<li><code>min()</code> đặt trần, <code>max()</code> đặt sàn, <code>clamp()</code> kẹp cả hai; <code>ch</code> cho độ dài dòng, <code>dvh</code> cho chiều cao màn điện thoại.</li>
<li>Ẩn không đồng nghĩa nhau: <code>display: none</code> bỏ hẳn, <code>opacity: 0</code> và <code>aria-hidden</code> vẫn nhận focus; thuộc tính <code>hidden</code> bị CSS đè được; ẩn bằng CSS không phải bảo mật.</li>
</ul>
<p>Bài kế tiếp: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-4-bootstrap">4.4 — Dùng framework có sẵn: Bootstrap 5</a>.</p>

<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/CSS/clamp" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — clamp()</span><span class="lc-sub">Cú pháp, ví dụ và lưu ý về chữ co giãn và kích thước kẹp giữa hai giá trị.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/CSS/object-fit" target="_blank" rel="noopener">
  <span class="lc-ico">🖼</span>
  <span class="lc-body"><span class="lc-title">MDN — object-fit</span><span class="lc-sub">Các giá trị fill, contain, cover, none, scale-down có hình minh hoạ.</span></span>
</a>
<a class="link-card" href="https://web.dev/learn/html/images" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">web.dev — Learn HTML: Images</span><span class="lc-sub">Cách dùng srcset, sizes, picture đúng, kèm lazy loading và hiệu năng.</span></span>
</a>
<a class="link-card" href="https://www.coursera.org/learn/responsivedesign" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera — Advanced Styling with Responsive Design (MOOC 4)</span><span class="lc-sub">Khoá gốc của môn; học song song với bài này để qua điều kiện thi.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.4 — Using an existing framework: Bootstrap 5|||4.4 — Dùng framework có sẵn: Bootstrap 5",
      slug: "wed201c-d4-4-bootstrap",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Nhúng Bootstrap 5 qua CDN, lưới container/row/col với 5 breakpoint, navbar/card/button/form, utility class, tuỳ biến và so sánh Bootstrap với Tailwind và tự viết CSS.",
      content: `
<div class="ml-en">
<span class="eyebrow">WED201c · Chapter 4 · Lesson 4.4 · MOOC 4 – Module 3 (session 9, CLO4)</span>
<h2>Bootstrap 5 gives you a ready-made grid, buttons, navbar and cards: how to use it well, and when not to</h2>
<p class="lead">In the last three lessons you wrote responsive CSS yourself: viewport, media queries, fluid images. This lesson answers a very practical question: <strong>if someone has already written thousands of lines of good CSS, why not use it?</strong> After it you can add Bootstrap 5 from a CDN, build a 1→2→4 column layout with <code>container</code>/<code>row</code>/<code>col</code>, use a navbar, cards, buttons and forms, use utility classes, change the colours to your own, and compare Bootstrap with Tailwind and with hand-written CSS to pick the right tool for your project.</p>
<p>This matches <strong>MOOC 4 (Advanced Styling with Responsive Design) – Module 3 "Use existing frameworks", session 9 on FLM, CLO4</strong>. I could not check every MOOC video, so treat this as the closest match, not a video-by-video map. It builds on <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-responsive">lesson 4.1</a> and <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">lesson 4.2</a> (viewport, media queries, breakpoints, mobile-first), <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">lesson 4.3</a> (images, fluid text), <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-10-flexbox">lesson 2.10</a> (Flexbox) and <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-6-selector-specificity">lesson 2.6</a> (specificity). I only recall what is needed, then move on.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Part 1</span><span class="lz-t">What a framework is</span><span class="lz-d">When to use one, when to write your own.</span></div>
  <div class="lz-step"><span class="lz-k">Parts 2–3</span><span class="lz-t">Include + grid</span><span class="lz-d">CDN, container/row/col, five breakpoints.</span></div>
  <div class="lz-step"><span class="lz-k">Parts 4–5</span><span class="lz-t">Components + utilities</span><span class="lz-d">Navbar, card, button, form; utility classes.</span></div>
  <div class="lz-step"><span class="lz-k">Parts 6–7</span><span class="lz-t">Customize + compare</span><span class="lz-d">Change the colours; Bootstrap vs Tailwind vs hand-written.</span></div>
</div>

<h3>Part 1 — What a CSS framework is, and when to use one</h3>
<p><strong>Analogy:</strong> you want a kitchen. Option 1: buy wood, saw it, build every cabinet door yourself (<em>hand-written CSS</em>). Option 2: buy a flat-pack cabinet set with instructions and assemble it (<em>a framework</em>). Option 2 is fast and consistent, but anyone entering the house thinks "I know where this cabinet came from", and if you want an oddly sized cabinet you must modify it or order a custom one.</p>
<p>A <strong>CSS framework</strong> is a ready-made CSS file (plus a little JavaScript): a column grid, buttons, a navbar, cards, forms, spacing, colours. You do not write CSS rules; you <strong>attach ready-made class names to your HTML</strong>: <code>class="btn btn-primary"</code> gives a nice blue button. Strictly speaking, Bootstrap is a "UI toolkit" and does not force a program structure the way server-side frameworks do, but everyone calls it a framework, so this lesson does too.</p>
<p><strong>Bootstrap</strong> began inside Twitter as a tool that let engineers build internal interfaces consistently, and was released as open source in 2011. <strong>Version 5.0 (2021)</strong> dropped the jQuery dependency and Internet Explorer support; this lesson uses the <strong>5.3</strong> line (which adds light/dark colour modes through <code>data-bs-theme</code>). The web is full of old material written for Bootstrap 3 and 4 with different class names (see the trap in Part 4), so always check the version.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Your page</span><span class="lz-v">HTML with class names: <code>row</code>, <code>col-md-6</code>, <code>btn</code>, <code>card</code>… plus a little CSS of your own for what is special.</span></div>
  <div class="lz-layer"><span class="lz-k">Bootstrap</span><span class="lz-v">A CSS file (+ JS for collapsing menus, dialogs…) that already defines all those classes, plus a "reset" layer so browsers render alike.</span></div>
  <div class="lz-layer"><span class="lz-k">Browser</span><span class="lz-v">Still understands only plain CSS/HTML/JS. Bootstrap is not magic: each class is one pre-written CSS rule built from exactly what you learned in chapter 2.</span></div>
</div>
<p>The last point matters: <strong>Bootstrap is the CSS you already learned, packaged.</strong> Its grid is built on Flexbox (lesson 2.10), its breakpoints are <code>min-width</code> media queries (lesson 4.2), its spacing is margin/padding (lesson 2.7). If you understand CSS, Bootstrap takes one session; if you do not, Bootstrap is a spell you type without knowing how to fix it.</p>
<h4>When to use it, when not to</h4>
<table>
<thead><tr><th>Situation</th><th>Consider</th><th>Why</th></tr></thead>
<tbody>
<tr><td>SWP391 group project, tight deadline, 4–5 people</td><td>Bootstrap</td><td>The whole team shares one set of classes, argues less about looks, and the pages look polished from week one.</td></tr>
<tr><td>Internal admin page (tables, forms, menu)</td><td>Bootstrap</td><td>Users need it to work, not to look unique; the components exist already.</td></tr>
<tr><td>Landing page with a designer's own design</td><td>Hand-written or Tailwind</td><td>Default Bootstrap has a "Bootstrap look"; bending it can cost more than writing fresh.</td></tr>
<tr><td>PE task "build exactly as described/pictured"</td><td>Read the task: are frameworks allowed?</td><td>If the task says plain CSS, using a framework may lose marks. Read before choosing.</td></tr>
<tr><td>You are new to CSS</td><td>Hand-write first, Bootstrap later</td><td>Understand the root before using the packaged version, as you did in chapters 2–4.</td></tr>
</tbody>
</table>
<div class="callout ok">Real situation: your SWP391 team has four people and everyone invents class names (<code>.box</code>, <code>.frame</code>, <code>.card-1</code>…). After three weeks nobody can read anyone else's CSS and two buttons with the same job look different. With Bootstrap, everyone knows <code>btn btn-primary</code> is the main button; a newcomer reads the shared documentation instead of the whole team's CSS.</div>
<p><strong>A small interview tip:</strong> do not say "Bootstrap lets me skip learning CSS". Say "Bootstrap lets me build fast and consistently, and I know how it works underneath so I can fix it when needed".</p>

<h3>Part 2 — Adding Bootstrap 5 through a CDN</h3>
<p>A <strong>CDN (Content Delivery Network)</strong> is a system of servers around the world that sends static files (CSS, JS, images) from the machine nearest you. Analogy: instead of ordering a book from a publisher far away, you take it from the bookshop near your home. With Bootstrap you download nothing: you add two lines pointing to files on the CDN (here jsDelivr, a CDN that the official Bootstrap docs also use).</p>
<p>You need <strong>two things</strong>: a <code>&lt;link&gt;</code> tag for the CSS inside <code>&lt;head&gt;</code>, and a <code>&lt;script&gt;</code> tag for the JS just before <code>&lt;/body&gt;</code> (needed only if you use components with behaviour such as a collapsing menu, dropdown, modal). The <strong>bundle</strong> file already includes <strong>Popper</strong> (a library that positions floating boxes for dropdowns and tooltips), so nothing else is needed. And do not forget the <strong>viewport</strong> tag (lesson 4.2); without it phones draw the page as a desktop screen and breakpoints never trigger.</p>
<pre><code class="language-html">&lt;!-- CSS: put it inside &lt;head&gt; --&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet"&gt;

&lt;!-- JS (the bundle already includes Popper): put it right before &lt;/body&gt; --&gt;
&lt;script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"&gt;&lt;/script&gt;</code></pre>
<p>The full sample page is <code>chay/wed201c-d4-4-bootstrap/01-nhung-cdn.html</code>. Try it:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Create 01-nhung-cdn.html</div><div class="lz-nsub">Paste the code above into VS Code, save, open it in a browser (you need internet).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Look at the result</div><div class="lz-nsub">The font becomes a sans-serif, the buttons get blue, red and outlined looks. You wrote no CSS.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">F12 → Network</div><div class="lz-nsub">Reload (Ctrl+R) and find <code>bootstrap.min.css</code>: Status 200 means the CSS came from the CDN.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">F12 → Elements → Styles</div><div class="lz-nsub">Click the blue button: the <code>.btn-primary</code> rule comes from <code>bootstrap.min.css</code>, not from you.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Try to break it</div><div class="lz-nsub">Delete the CSS link and reload: the page goes back to plain. Turning off Wi-Fi also works: if the CDN cannot load, the page loses its styling.</div></div></div>
</div>
<h4>What Bootstrap does the moment you include it, before you type any class</h4>
<p>Bootstrap ships a layer called <strong>Reboot</strong>: it sets <code>box-sizing: border-box</code> on everything (lesson 2.7), removes the default <code>body</code> margin, picks a system font, and sets one font size and line height so browsers look nearly the same. So your page changes shape even if you only added the link. It also explains why your own earlier CSS sometimes "changes character" after Bootstrap is added.</p>
<h4>Another way: install with npm (common at work)</h4>
<p>You study Node.js, so you will meet this a lot: instead of pasting a CDN link you <strong>install it as a package</strong>, and a bundler merges it into your product. Benefits: the version is pinned in <code>package.json</code>, it works offline, and you can <strong>change Sass variables</strong> for deep customization (Part 6). <em>Quick glossary:</em> a <strong>bundler</strong> is a tool that merges many files into a few for the browser; <strong>Sass</strong> is a language for writing CSS with variables, which is compiled into a plain <code>.css</code> file. Sass is only needed for level 3 and you do not need it for the exam.</p>
<pre><code class="language-bash"># Inside a Node.js project folder
npm install bootstrap@5.3.3
# The file is at node_modules/bootstrap/dist/css/bootstrap.min.css
# To change Sass variables, also install the Sass compiler
npm install --save-dev sass</code></pre>
<div class="callout danger"><strong>A real CDN incident (worth knowing):</strong> in June 2024 the domain <code>polyfill.io</code> (a script service that many sites included with a <code>&lt;script&gt;</code> tag) changed owners, and from then on the script it returned was injected with code that redirected visitors to suspicious sites, across a very large number of websites still loading it (according to the security company Sansec). Lesson: <strong>third-party scripts run with your page's privileges</strong>. Defences: (1) pin the exact version in the URL such as <code>bootstrap@5.3.3</code>; (2) add <code>integrity="sha384-…"</code> and <code>crossorigin="anonymous"</code> (called <strong>SRI — Subresource Integrity</strong>: the browser checks the downloaded file against a published hash and refuses to run it if it was altered); copy the exact hash from the Bootstrap documentation page, never invent it; (3) for real products, host the file yourself or install with npm.</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — including the CSS but forgetting the JS (or the reverse), or loading your own CSS BEFORE Bootstrap.</strong> Without <code>bootstrap.bundle.min.js</code> the navbar hamburger does nothing and dropdowns and modals do not work, yet the page still "looks right", so it is easy to think you are done. Your own CSS placed before Bootstrap gets overridden when two rules have equal priority (lesson 2.6: with equal priority the later rule wins). How to avoid it: load your CSS <strong>after</strong> Bootstrap; if you use dynamic components, check F12 → Console for errors and Network to see that the JS loaded.</p></div>

<h3>Part 3 — The grid: container, row, col and five breakpoints</h3>
<p><strong>Analogy:</strong> a sheet of squared paper. You do not measure with a ruler; you say "take 4 squares out of 12". A Bootstrap layout is a sheet divided into <strong>12 columns</strong>; how many columns each box takes depends on the screen.</p>
<p>Three nested layers, in this order:</p>
<div class="kv-grid">
<div class="kv"><span class="k"><code>.container</code></span><span class="v">Keeps content centred and limits its maximum width. There is also <code>.container-fluid</code> (always 100%) and <code>.container-md</code>… (100% up to that breakpoint, then fixed).</span></div>
<div class="kv"><span class="k"><code>.row</code></span><span class="v">A horizontal line holding the columns; it uses Flexbox and lets columns wrap when they exceed 12.</span></div>
<div class="kv"><span class="k"><code>.col-*</code></span><span class="v">Takes 1 to 12 parts of the row. A bare <code>col</code> shares the remaining space equally; <code>col-auto</code> fits its content.</span></div>
</div>
<p>The space between columns is the <strong>gutter</strong>, 1.5rem by default (24px, 12px of padding on each side of a column). Change it with <code>g-0</code> … <code>g-5</code> on <code>.row</code> (<code>g-4</code> = 1.5rem, <code>g-5</code> = 3rem), or horizontally only with <code>gx-*</code>, vertically with <code>gy-*</code>.</p>
<h4>Five breakpoints and how to read them</h4>
<table>
<thead><tr><th>Prefix</th><th>Applies when viewport width is ≥</th><th>Maximum width of <code>.container</code></th></tr></thead>
<tbody>
<tr><td>(none, "xs")</td><td>every screen (also below 576px)</td><td>100% of the width</td></tr>
<tr><td><code>sm</code></td><td>576px</td><td>540px</td></tr>
<tr><td><code>md</code></td><td>768px</td><td>720px</td></tr>
<tr><td><code>lg</code></td><td>992px</td><td>960px</td></tr>
<tr><td><code>xl</code></td><td>1200px</td><td>1140px</td></tr>
<tr><td><code>xxl</code></td><td>1400px</td><td>1320px</td></tr>
</tbody>
</table>
<p><strong>Golden rule:</strong> Bootstrap is <strong>mobile-first</strong> (lesson 4.2); every breakpoint is a <code>min-width</code>. So <code>col-md-6</code> reads <strong>"from md (768px) and up, take 6/12"</strong>, NOT "only at md". Below 768px this class has no effect and the column returns to its default (100% wide). To differ on small screens, add the unprefixed class: <code>col-12 col-md-6 col-lg-3</code>. The order you write classes inside <code>class="…"</code> makes no difference: Bootstrap orders them in the CSS so the larger breakpoint wins.</p>
<pre><code class="language-html">&lt;div class="container"&gt;
  &lt;div class="row g-3"&gt;
    &lt;!-- phone: 12/12 (1 box per row) · from md: 6/12 (2 boxes) · from lg: 3/12 (4 boxes) --&gt;
    &lt;div class="col-12 col-md-6 col-lg-3"&gt;Ô 1&lt;/div&gt;
    &lt;div class="col-12 col-md-6 col-lg-3"&gt;Ô 2&lt;/div&gt;
    &lt;div class="col-12 col-md-6 col-lg-3"&gt;Ô 3&lt;/div&gt;
    &lt;div class="col-12 col-md-6 col-lg-3"&gt;Ô 4&lt;/div&gt;
  &lt;/div&gt;
&lt;/div&gt;</code></pre>
<p>I wrote a small function that computes exactly what Bootstrap does (breakpoint, container width, column width in pixels) and ran it for the classes <code>col-12 col-md-6 col-lg-3</code>:</p>
<div class="out">## Thẻ: class="col-12 col-md-6 col-lg-3"
viewport | breakpoint | container | số cột | cột (px) | nội dung (px) | ô trên một hàng
360 | xs | 360 | 12 | 360 | 336 | 1
575 | xs | 575 | 12 | 575 | 551 | 1
576 | sm | 540 | 12 | 540 | 516 | 1
767 | sm | 540 | 12 | 540 | 516 | 1
768 | md | 720 | 6 | 360 | 336 | 2
991 | md | 720 | 6 | 360 | 336 | 2
992 | lg | 960 | 3 | 240 | 216 | 4
1199 | lg | 960 | 3 | 240 | 216 | 4
1200 | xl | 1140 | 3 | 285 | 261 | 4
1399 | xl | 1140 | 3 | 285 | 261 | 4
1400 | xxl | 1320 | 3 | 330 | 306 | 4
1920 | xxl | 1320 | 3 | 330 | 306 | 4</div>
<p><em>Reading it</em> (the output is in Vietnamese: "<code>số cột</code>" = number of columns, "<code>cột (px)</code>" = column width, "<code>nội dung</code>" = content, "<code>ô trên một hàng</code>" = boxes per row): at 360px (a phone) the container is exactly the screen width and each box takes 12/12, so 1 box per row. From 768px a box takes 6/12, so 2 per row. From 992px, 3/12, so 4 per row. Notice the lines <code>575</code> and <code>576</code>: only 1px apart, yet the breakpoint changes from <code>xs</code> to <code>sm</code>; and at 767 it is still <code>sm</code> so still one column, matching "two columns only from md up". The "content" column is 24px smaller than the column because of 12px padding on each side.</p>
<p>If the columns in one row add up to more than 12, the extra <strong>wraps to a new row</strong> instead of overflowing:</p>
<div class="out">## Bốn ô col-4 trong một row: 4 × 4 = 16 &gt; 12
ô 1 -&gt; hàng 1
ô 2 -&gt; hàng 1
ô 3 -&gt; hàng 1
ô 4 -&gt; hàng 2</div>
<p>Sample page: <code>02-luoi.html</code>. Try it: open the page, press F12 and switch on the <strong>Device toolbar</strong> (the phone/tablet icon, or Ctrl+Shift+M), then drag the width across 575 → 576 → 767 → 768 → 991 → 992. Each time you cross a mark, the boxes per row change 1 → 1 → 2 → 4. Click a <code>div.col-md-6</code> in the Elements tab and look at Styles: you will see an <code>@media (min-width: 768px)</code> block around <code>.col-md-6</code>, written by Bootstrap, matching lesson 4.2.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">&lt; 576</span><span class="lz-t">xs</span><span class="lz-d"><code>col-12</code>: 1 box per row, container 100%.</span></div>
  <div class="lz-step"><span class="lz-k">≥ 768</span><span class="lz-t">md</span><span class="lz-d"><code>col-md-6</code>: 2 boxes per row, container 720.</span></div>
  <div class="lz-step"><span class="lz-k">≥ 992</span><span class="lz-t">lg</span><span class="lz-d"><code>col-lg-3</code>: 4 boxes per row, container 960.</span></div>
  <div class="lz-step"><span class="lz-k">≥ 1400</span><span class="lz-t">xxl</span><span class="lz-d">Still 4 boxes, container 1320 (maximum), margins appear on both sides.</span></div>
</div>
<p>A few more grid helpers: <code>row-cols-1 row-cols-md-3</code> (no <code>col-*</code> on every box; the whole row splits into 3), <code>offset-md-2</code> (leaves 2 empty columns on the left), <code>order-md-first</code> (changes the visual order), <code>align-items-center</code> on <code>.row</code> (vertical centring). They are all Flexbox in new clothes (lesson 2.10). For complex two-dimensional layouts, your own CSS Grid (lesson 2.11) is still more flexible.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — putting <code>.col</code> outside a <code>.row</code>, or <code>.row</code> outside a <code>.container</code>.</strong> <code>.row</code> has negative side margins to cancel the columns' padding; without a container around it (or another element with padding) the row sticks out past the screen edge and creates a horizontal scrollbar. A <code>.col-*</code> outside a <code>.row</code> has no Flexbox and loses the gutter. How to avoid it: always nest <code>container &gt; row &gt; col</code>. Second trap: <code>col-sm-6</code> does not mean "only on sm screens" but "from sm and up" (mobile-first).</p></div>

<h3>Part 4 — Ready-made components: navbar, card, button, form</h3>
<p>A <strong>component</strong> is a ready-built interface block made of several cooperating classes. A common naming convention: one <strong>base</strong> class (<code>btn</code>, <code>card</code>, <code>navbar</code>) plus a <strong>variant</strong> class (<code>btn-primary</code>, <code>navbar-dark</code>). The most effective way to learn is not memorising but <strong>opening the documentation, copying the structure, changing the text</strong>, then using F12 to see what each class does.</p>
<h4>Button</h4>
<p><code>btn</code> + a colour: <code>btn-primary</code>, <code>btn-secondary</code>, <code>btn-success</code>, <code>btn-danger</code>, <code>btn-warning</code>, <code>btn-info</code>, <code>btn-light</code>, <code>btn-dark</code>; an outline-only button is <code>btn-outline-*</code>; sizes are <code>btn-lg</code>/<code>btn-sm</code>. It works on <code>&lt;button&gt;</code>, <code>&lt;a&gt;</code> and <code>&lt;input type="submit"&gt;</code>. Colours carry meaning: red for dangerous actions (delete), green for success. Do not change colours at random just because you like them.</p>
<h4>Navbar</h4>
<p>The most valuable component: a menu that collapses into a hamburger button on phones.</p>
<pre><code class="language-html">&lt;nav class="navbar navbar-expand-lg bg-body-tertiary"&gt;
  &lt;div class="container"&gt;
    &lt;a class="navbar-brand" href="#"&gt;CLB Lập trình&lt;/a&gt;
    &lt;!-- hamburger button: only shows while the menu is collapsed --&gt;
    &lt;button class="navbar-toggler" type="button" data-bs-toggle="collapse"
            data-bs-target="#menuChinh" aria-controls="menuChinh"
            aria-expanded="false" aria-label="Mở/đóng menu"&gt;
      &lt;span class="navbar-toggler-icon"&gt;&lt;/span&gt;
    &lt;/button&gt;
    &lt;div class="collapse navbar-collapse" id="menuChinh"&gt;
      &lt;ul class="navbar-nav ms-auto"&gt;
        &lt;li class="nav-item"&gt;&lt;a class="nav-link active" aria-current="page" href="#"&gt;Trang chủ&lt;/a&gt;&lt;/li&gt;
        &lt;li class="nav-item"&gt;&lt;a class="nav-link" href="#"&gt;Sự kiện&lt;/a&gt;&lt;/li&gt;
      &lt;/ul&gt;
    &lt;/div&gt;
  &lt;/div&gt;
&lt;/nav&gt;</code></pre>
<ul>
<li><code>navbar-expand-lg</code>: from <strong>lg (992px)</strong> up the menu lies horizontally; <strong>below lg</strong> it collapses behind the hamburger button. Use <code>-md</code> to collapse earlier/later.</li>
<li>The hamburger uses <code>data-bs-toggle="collapse"</code> and <code>data-bs-target="#menuChinh"</code>: it points at the <code>id</code> of the region to open/close. <strong>These two attributes carry the <code>bs</code> prefix in Bootstrap 5</strong>, and they need the JS bundle to work.</li>
<li><code>ms-auto</code> (margin-start: auto) pushes the link list to the right. Accessibility: the button has a descriptive <code>aria-label</code>, the current link has <code>aria-current="page"</code> (lesson 1.8).</li>
<li>To keep the bar fixed at the top while scrolling, add <code>sticky-top</code> to the <code>&lt;nav&gt;</code> (<code>position: sticky</code>, lesson 2.9).</li>
</ul>
<h4>Card</h4>
<p>A frame with a border, rounded corners and padding for an image, a title, text and buttons. Structure: <code>.card</code> &gt; <code>.card-body</code> &gt; <code>.card-title</code> + <code>.card-text</code> + button; an image at the top is <code>.card-img-top</code>. Inside the grid, add <code>h-100</code> to the card so the cards in one row have <strong>equal height</strong> however long their text is:</p>
<pre><code class="language-html">&lt;div class="col-12 col-md-6 col-lg-4"&gt;
  &lt;div class="card h-100"&gt; &lt;!-- h-100: cards in the same row get equal height --&gt;
    &lt;div class="card-body"&gt;
      &lt;h2 class="card-title h5"&gt;Workshop HTML/CSS&lt;/h2&gt;
      &lt;p class="card-text"&gt;Dựng trang đầu tiên từ số 0, mang laptop.&lt;/p&gt;
      &lt;a href="#" class="btn btn-primary"&gt;Đăng ký&lt;/a&gt;
    &lt;/div&gt;
  &lt;/div&gt;
&lt;/div&gt;</code></pre>
<p>The class <code>h5</code> on an <code>&lt;h2&gt;</code> lets the tag keep the right heading level (lesson 1.6) while looking small like an <code>&lt;h5&gt;</code>. Do not pick <code>&lt;h5&gt;</code> just for its size.</p>
<h4>Form</h4>
<p>Each field: a label <code>.form-label</code> + a box <code>.form-control</code>; a drop-down is <code>.form-select</code>; a tick box is <code>.form-check</code> + <code>.form-check-input</code> + <code>.form-check-label</code>. You set the space between fields with <code>mb-3</code> (Part 5). Remember the <code>&lt;label for="…"&gt;</code> that matches the field's <code>id</code> (lessons 1.3 and 1.8), so screen-reader users and people who click the label both succeed.</p>
<pre><code class="language-html">&lt;form class="needs-validation" novalidate&gt;
  &lt;div class="mb-3"&gt;
    &lt;label for="email" class="form-label"&gt;Email&lt;/label&gt;
    &lt;input type="email" class="form-control" id="email" required&gt;
    &lt;div class="invalid-feedback"&gt;Email chưa đúng dạng.&lt;/div&gt;
  &lt;/div&gt;
  &lt;div class="form-check mb-3"&gt;
    &lt;input class="form-check-input" type="checkbox" id="dongy" required&gt;
    &lt;label class="form-check-label" for="dongy"&gt;Tôi đồng ý nội quy CLB&lt;/label&gt;
  &lt;/div&gt;
  &lt;button type="submit" class="btn btn-primary"&gt;Gửi đăng ký&lt;/button&gt;
&lt;/form&gt;</code></pre>
<p>Bootstrap's red/green feedback <strong>only appears when the form has the class <code>was-validated</code></strong> (or a field has <code>is-invalid</code>). Real checking is still done by the browser (<code>required</code>, <code>type="email"</code>) and JavaScript, exactly as in lesson 3.9: Bootstrap only handles <em>decoration</em>. The JS in the sample page <code>04-form.html</code> calls <code>form.checkValidity()</code> (lesson 3.9); if invalid it blocks submitting and adds <code>was-validated</code> so the <code>.invalid-feedback</code> messages show. The class <code>needs-validation</code> is only a name people use so JS can find the form; Bootstrap does not define it.</p>
<p>There are many more components: <code>alert</code>, <code>badge</code>, <code>modal</code> (floating dialog), <code>dropdown</code>, <code>accordion</code>, <code>carousel</code> (image slider), <code>pagination</code>, <code>table</code>. Same learning method: open the docs, copy the structure, change the text. A component with behaviour (modal, dropdown, collapse) needs the <strong>JS bundle</strong> and <code>data-bs-*</code> attributes.</p>
<p>Sample page: <code>03-navbar-card.html</code>. Try it: open it in the Device toolbar and drag the width across 992px: the menu switches between hamburger and a horizontal row. Click the hamburger on a small screen: the <code>#menuChinh</code> region gains the class <code>show</code> (see it in Elements). Remove the script tag and reload: the button no longer opens anything, proving the behaviour comes from JS and the looks from CSS.</p>
<p>An automatic check: the program below reads HTML files and reports classes/attributes of <strong>Bootstrap 4 that were renamed</strong>. I fed it a page that uses v5 correctly (<code>07</code>) and a page deliberately written in v4 style (<code>09</code>):</p>
<div class="out">## 09-loi-v4.html
viewport meta : THIẾU
CSS Bootstrap : CÓ
JS bundle     : THIẾU (nhưng trang có thành phần cần JS)
số phần tử col : 1
lớp kiểu Bootstrap 4: ml-*  -&gt;  dùng ms-*
lớp kiểu Bootstrap 4: pl-*  -&gt;  dùng ps-*
lớp kiểu Bootstrap 4: float-left  -&gt;  dùng float-start
lớp kiểu Bootstrap 4: text-left  -&gt;  dùng text-start
lớp kiểu Bootstrap 4: no-gutters  -&gt;  dùng g-0
lớp kiểu Bootstrap 4: form-group  -&gt;  dùng mb-3 (hoặc lớp khoảng cách khác)
lớp kiểu Bootstrap 4: custom-select  -&gt;  dùng form-select
lớp kiểu Bootstrap 4: badge-primary  -&gt;  dùng text-bg-primary
lớp kiểu Bootstrap 4: font-weight-bold  -&gt;  dùng fw-bold
lớp kiểu Bootstrap 4: data-toggle  -&gt;  dùng data-bs-toggle
lớp kiểu Bootstrap 4: data-target  -&gt;  dùng data-bs-target</div>
<p><em>Reading it</em> (the output is in Vietnamese: "<code>THIẾU</code>" = missing, "<code>CÓ</code>" = present, "<code>lớp kiểu Bootstrap 4</code>" = Bootstrap 4 style class, "<code>dùng</code>" = use): page <code>09</code> also loads Bootstrap 5 correctly but is written with old class names, so every line below is a place that "does nothing" without any browser error. For instance <code>ml-auto</code> stays in the HTML but Bootstrap 5 no longer has that rule, so the link is not pushed right. Page <code>09</code> also lacks the viewport tag.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — copying Bootstrap 3/4 examples from old blogs or Stack Overflow.</strong> In Bootstrap 5, <code>ml-*</code>/<code>mr-*</code> became <code>ms-*</code>/<code>me-*</code> (start/end, which supports right-to-left scripts), <code>float-left</code> became <code>float-start</code>, <code>text-left</code> became <code>text-start</code>, <code>data-toggle</code> became <code>data-bs-toggle</code>, <code>form-group</code> was removed, <code>custom-select</code> became <code>form-select</code>, <code>no-gutters</code> became <code>g-0</code>. The browser reports no error; a wrong class silently does nothing. How to avoid it: check the version in the documentation URL (<code>/docs/5.3/</code>); the example you copy must say 5.x; if a menu does not work or spacing looks odd, suspect old class names first.</p></div>

<h3>Part 5 — Utility classes: each class does exactly one job</h3>
<p>A <strong>utility class</strong> is a small class that does one thing: <code>mt-3</code> (margin-top), <code>text-center</code>, <code>d-none</code>, <code>bg-light</code>. Analogy: a component is a dish served ready, a utility is seasoning you sprinkle freely. They let you adjust one small spot without opening a CSS file to add a class.</p>
<p>The naming rule for spacing: <code>{kind}{side}-{size}</code>. Kind: <code>m</code> (margin), <code>p</code> (padding). Side: <code>t</code> top, <code>b</code> bottom, <code>s</code> start, <code>e</code> end, <code>x</code> left+right, <code>y</code> top+bottom, none = all four. Size <code>0</code>–<code>5</code> (and <code>auto</code> for margins). To vary by screen, insert a breakpoint: <code>mb-md-5</code> = "from md up, margin-bottom size 5". I wrote a decoder function and ran it for real (including some wrong classes):</p>
<div class="out">lớp  | rem  | px
p-0  | 0 | 0
p-1  | 0.25 | 4
p-2  | 0.5 | 8
p-3  | 1 | 16
p-4  | 1.5 | 24
p-5  | 3 | 48</div>
<div class="out">mt-3 -&gt; margin trên, 1rem = 16px, mọi màn hình
px-4 -&gt; padding trái+phải, 1.5rem = 24px, mọi màn hình
ms-auto -&gt; margin đầu (trái nếu chữ LTR), auto, mọi màn hình
mb-md-5 -&gt; margin dưới, 3rem = 48px, từ md trở lên
p-0 -&gt; padding cả 4 phía, 0rem = 0px, mọi màn hình
ml-3 -&gt; KHÔNG phải spacing utility của Bootstrap 5
pl-2 -&gt; KHÔNG phải spacing utility của Bootstrap 5
m-6 -&gt; KHÔNG phải spacing utility của Bootstrap 5</div>
<p><em>Reading it</em> (Vietnamese in the output: "<code>trên</code>" = top, "<code>dưới</code>" = bottom, "<code>mọi màn hình</code>" = every screen, "<code>từ md trở lên</code>" = from md up, "<code>KHÔNG phải</code>" = is NOT): size 3 = 1rem = 16px when the root font is 16px (lesson 2.8); size 5 = 3rem = 48px. <code>ml-3</code> and <code>pl-2</code> are reported as "not" because Bootstrap 5 switched to <code>ms</code>/<code>ps</code>; <code>m-6</code> does not exist because the default scale is only 0–5.</p>
<pre><code class="language-html">&lt;!-- A horizontal bar: flex + space between + vertical centring + padding + border + bottom gap --&gt;
&lt;div class="d-flex justify-content-between align-items-center p-3 border mb-3"&gt;
  &lt;span class="fw-bold"&gt;Logo&lt;/span&gt;
  &lt;span class="badge text-bg-success"&gt;Mới&lt;/span&gt;
&lt;/div&gt;
&lt;!-- Only visible from md (768px) up --&gt;
&lt;p class="d-none d-md-block"&gt;...&lt;/p&gt;</code></pre>
<p>Common utility groups:</p>
<ul>
<li><strong>Display:</strong> <code>d-none</code>, <code>d-block</code>, <code>d-flex</code>; with a breakpoint to show/hide by screen: <code>d-none d-md-block</code> = hidden on small screens, shown from md. As in lesson 4.3: <code>d-none</code> is <code>display: none</code>, so the element also <strong>disappears from screen readers</strong>.</li>
<li><strong>Flex:</strong> <code>d-flex</code>, <code>flex-column</code>, <code>justify-content-between</code>, <code>align-items-center</code>, <code>gap-3</code>.</li>
<li><strong>Text:</strong> <code>text-center</code>, <code>fw-bold</code>, <code>fs-4</code>, <code>text-body-secondary</code> (in Bootstrap ≤5.2 this was called <code>text-muted</code>, deprecated since 5.3), <code>text-uppercase</code>.</li>
<li><strong>Colour/border/shadow:</strong> <code>bg-light</code>, <code>text-bg-primary</code> (background + automatically contrasting text), <code>border</code>, <code>rounded-3</code>, <code>shadow</code>.</li>
<li><strong>Size:</strong> <code>w-50</code>, <code>w-100</code>, <code>h-100</code>, <code>mw-100</code>; a fluid image is <code>img-fluid</code> (same idea as <code>max-width: 100%; height: auto</code> in lesson 4.3).</li>
</ul>
<p>Sample page: <code>05-tien-ich.html</code>. Try it: open F12, select the <code>p-3</code> block and read Styles: <code>padding: 1rem !important</code>. Bootstrap deliberately adds <code>!important</code> to utilities so they beat any component, which means a utility is hard to override with ordinary CSS; you need to know this when you meet "why does my CSS not apply" (lesson 2.6). Narrow the window across 768px to see the "only from md" and "only on small screens" paragraphs swap.</p>
<div class="callout warn">The downside: HTML full of classes such as <code>d-flex justify-content-between align-items-center p-3 border mb-3</code> is a bit noisy, and many people repeat utilities instead of creating one clearly named class. A rule of thumb: <strong>use utilities for one-off tweaks; when the same combination repeats three times, make your own class</strong> (see the CSS naming lesson in web-foundations 12.3).</div>

<h3>Part 6 — Customizing: so your page does not look like every Bootstrap page</h3>
<p>Used as-is, everyone sees the familiar blue <code>#0d6efd</code> button. There are three levels of customization, from easy to deep:</p>
<table>
<thead><tr><th>Level</th><th>How</th><th>Needs a build?</th><th>Use when</th></tr></thead>
<tbody>
<tr><td>1. Your CSS</td><td>Write your own CSS file, load it <strong>after</strong> Bootstrap, override with an equal or higher priority selector.</td><td>No</td><td>Exercises, small projects, a few tweaks.</td></tr>
<tr><td>2. <code>--bs-*</code> CSS variables</td><td>Reset variables such as <code>--bs-primary</code>, <code>--bs-body-font-family</code>, <code>--bs-border-radius</code> in <code>:root</code>; from 5.2 many components read these. Each component also has its own variables (button: <code>--bs-btn-bg</code>…).</td><td>No</td><td>Change colour/font/corner radius while still using the CDN.</td></tr>
<tr><td>3. Sass</td><td>Install with npm, set <code>$primary</code> and other Sass variables before importing Bootstrap, then compile; you can also drop components you do not use. <em>(Sass = CSS written with variables, compiled into a plain .css file; needed only at level 3, not for the exam.)</em></td><td>Yes</td><td>Real projects needing one company-wide theme.</td></tr>
</tbody>
</table>
<p>The sample for level 2 is <code>06-tuy-bien.css</code> + <code>06-tuy-bien.html</code>:</p>
<pre><code class="language-css">/* YOUR OWN CSS file, it must load AFTER bootstrap.min.css */
:root {
  --bs-primary: #0d6e6e;          /* main colour (teal) */
  --bs-primary-rgb: 13, 110, 110; /* some classes use the rgb form of the colour */
  --bs-border-radius: 0.75rem;
}
/* .btn-primary has its own variables, so change those */
.btn-primary {
  --bs-btn-bg: #0d6e6e;
  --bs-btn-border-color: #0d6e6e;
  --bs-btn-hover-bg: #0a5858;
  --bs-btn-hover-border-color: #0a5858;
}</code></pre>
<p>Try it: open <code>06-tuy-bien.html</code>. The button and badge turn teal, the header block gets a gradient, the corners get rounder. Open F12 → click the button → Styles tab: see your <code>.btn-primary</code> rule sitting <strong>above</strong> Bootstrap's. Swap the order of the two <code>&lt;link&gt;</code> tags (your CSS before Bootstrap) and reload: your colour disappears, because with equal priority the later rule wins. The reason we also reset the button's own variables: <code>.btn-primary</code> has its own <code>--bs-btn-bg</code> and does not read <code>--bs-primary</code> by itself. If your version still does not change the button colour, open F12 and see which variable the button really reads, since variable names may differ between versions.</p>
<p><strong>Dark mode:</strong> from 5.3, adding <code>data-bs-theme="dark"</code> on the <code>&lt;html&gt;</code> tag (or on a region) makes Bootstrap switch its light colour set to a dark one for components. To follow the operating-system preference, use JS to set that attribute; modern CSS such as <code>prefers-color-scheme</code> is covered in lesson A.3.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — editing the Bootstrap file itself, or sprinkling <code>!important</code> everywhere.</strong> You cannot edit a file on a CDN; editing a file in <code>node_modules</code> is lost the moment the package is reinstalled. Spraying <code>!important</code> means later CSS can never override it (lesson 2.6). How to avoid it: put customizations in your own file loaded afterwards, prefer CSS/Sass variables, use a longer selector only when needed, and never edit a library's file.</p></div>

<h3>Part 7 — Comparison: Bootstrap, Tailwind or hand-written CSS</h3>
<p>These three are not "which is right" but <strong>trade-offs</strong>. <strong>Tailwind CSS</strong> is a "utility-first" framework: it has almost no ready-made components; you combine dozens of small utilities directly in the HTML, and a build step keeps only the classes you actually use. The same three cards in a 1→2→3 column grid in three ways (the Tailwind snippet is only for reading and comparison, not run here):</p>
<pre><code class="language-html">&lt;!-- Bootstrap --&gt;
&lt;div class="row g-4"&gt;
  &lt;div class="col-12 col-md-6 col-lg-4"&gt;&lt;div class="card h-100"&gt;&lt;div class="card-body"&gt;...&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;
&lt;/div&gt;

&lt;!-- Tailwind (for comparison only) --&gt;
&lt;div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"&gt;
  &lt;div class="rounded-md border border-gray-200 p-4"&gt;...&lt;/div&gt;
&lt;/div&gt;

&lt;!-- Hand-written: tidy HTML, the CSS lives in its own file (08-tu-viet.css) --&gt;
&lt;div class="luoi"&gt;
  &lt;article class="the"&gt;...&lt;/article&gt;
&lt;/div&gt;</code></pre>
<table>
<thead><tr><th>Criterion</th><th>Bootstrap 5</th><th>Tailwind CSS</th><th>Hand-written CSS</th></tr></thead>
<tbody>
<tr><td>How you use it</td><td>Attach component classes (<code>btn</code>, <code>card</code>) + utilities</td><td>Combine many small utilities</td><td>Name your own classes, write your own rules</td></tr>
<tr><td>Ready-made components</td><td>Yes: navbar, modal, form…</td><td>None built in (you assemble)</td><td>None</td></tr>
<tr><td>Bundled JavaScript</td><td>Yes, for dynamic components</td><td>No</td><td>You write it</td></tr>
<tr><td>Needs a build step</td><td>No (CDN works)</td><td>Usually yes (to prune CSS)</td><td>No</td></tr>
<tr><td>Risk of the "Bootstrap look"</td><td>High, if not customized</td><td>Low, since you decide each detail</td><td>None, fully yours</td></tr>
<tr><td>HTML readability</td><td>Moderate</td><td>Many long class lists on one tag</td><td>Cleanest HTML, longest CSS</td></tr>
<tr><td>Time to first version</td><td>Fast</td><td>Fast once learned, slow while learning</td><td>Slowest, but you learn the most</td></tr>
<tr><td>Fits</td><td>Urgent projects, admin pages, large teams</td><td>Products with their own design, modern React/Next projects</td><td>Learning the basics, exams, small pages, very special designs</td></tr>
</tbody>
</table>
<p>Let us measure the workload for the same "3 cards in a 1→2→3 column grid": the hand-written version (<code>08-tu-viet.html</code> + <code>.css</code>) and the Bootstrap version (<code>03-navbar-card.html</code>, which also has a navbar, so its class count is a little higher):</p>
<div class="out">Tự viết (08): dòng CSS bạn phải viết = 11
Tự viết (08): tên class bạn tự đặt   = 4
Bootstrap (03): dòng CSS bạn phải viết = 0 (CSS đã có sẵn trong tệp CDN)
Bootstrap (03): số class khác nhau phải biết = 31
Bootstrap (03): có dùng lưới col-md-6 col-lg-4? có</div>
<p><em>Reading it</em> (Vietnamese in the output: "<code>Tự viết</code>" = hand-written, "<code>dòng CSS bạn phải viết</code>" = lines of CSS you must write, "<code>tên class bạn tự đặt</code>" = class names you choose yourself, "<code>số class khác nhau phải biết</code>" = number of distinct classes you must know, "<code>có</code>" = yes): Bootstrap gives you <strong>0 lines of your own CSS</strong> but you must <strong>know (or look up) about 30 class names</strong>; writing it yourself costs 11 lines of CSS but only 4 class names you chose and understand line by line. That is a concrete trade-off: the cost moves from "writing" to "remembering/looking up". These numbers hold only for this small example; do not generalise to "a framework always means less work".</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Question 1</span><span class="lz-t">Does the task/lecturer allow it?</span><span class="lz-d">The PE or a project may say so explicitly: read the task first.</span></div>
  <div class="lz-step"><span class="lz-k">Question 2</span><span class="lz-t">Is there a custom design?</span><span class="lz-d">Yes ⇒ lean to hand-written or Tailwind.</span></div>
  <div class="lz-step"><span class="lz-k">Question 3</span><span class="lz-t">Need components with behaviour, tight deadline?</span><span class="lz-d">Yes ⇒ Bootstrap saves a lot of time.</span></div>
  <div class="lz-step"><span class="lz-k">Question 4</span><span class="lz-t">Is the project React/Next?</span><span class="lz-d">Consider Tailwind or a React-friendly library (such as React-Bootstrap).</span></div>
</div>
<p>You learned the base already. To learn how Tailwind thinks (utility-first, theme configuration, use in real projects), go deeper in the <a href="/courses/tailwind-css">Tailwind CSS</a> course on /courses. Naming and organising CSS in large projects is in <a href="/courses/web-foundations/learn?lessonSlug=wf-3-5-responsive">web-foundations 3.5 (responsive from the ground up)</a> and <a href="/courses/web-foundations/learn?lessonSlug=wf-12-3-css-architecture">web-foundations 12.3 (naming and organising CSS)</a>. When you move to React (FER202), choosing how to style each component is its own topic: see <a href="/courses/react/learn?lessonSlug=rx-13-2-hook-styling">react 13.2 — styling: CSS Modules or Tailwind</a>.</p>

<h3>🎯 What the exam asks</h3>
<p>The module's TE asks concrete questions about syntax, class names and breakpoints (not copied from real papers; these are original questions of the same kind). A common pattern: read a few classes and predict what shows.</p>
<ol>
<li><strong>Question 1.</strong> <code>&lt;div class="col-12 col-md-6"&gt;</code> on an 800px-wide screen takes how much? <br>A. 12/12 &nbsp; B. 6/12 &nbsp; C. 8/12 &nbsp; D. no class applies.<br><strong>Answer: B.</strong> 800 ≥ 768 so <code>md</code> applies and overrides <code>col-12</code>. Option A is the trap for someone who has not understood "from md up".</li>
<li><strong>Question 2.</strong> Three <code>col-sm-4</code> boxes in a row, on a 500px phone: how do they show? <br>A. 3 per row &nbsp; B. 1 per row &nbsp; C. 2 per row &nbsp; D. overflow sideways.<br><strong>Answer: B.</strong> 500 &lt; 576 (sm), so the class does not apply yet, the column falls back to 100% wide ⇒ stacked. Choosing A confuses <code>sm</code> with "for small screens".</li>
<li><strong>Question 3.</strong> What makes the navbar hamburger open the menu in Bootstrap 5? <br>A. <code>data-toggle="collapse"</code> and only CSS &nbsp; B. <code>data-bs-toggle="collapse"</code> and the JS bundle &nbsp; C. only the class <code>navbar-toggler</code> &nbsp; D. a hand-written <code>onclick</code> is mandatory.<br><strong>Answer: B.</strong> The <code>bs</code> prefix belongs to Bootstrap 5, and the open/close behaviour comes from JS. A is Bootstrap 4 syntax; C lacks JS.</li>
<li><strong>Question 4.</strong> Which class pushes an element to the right edge of a flex container in Bootstrap 5? <br>A. <code>ml-auto</code> &nbsp; B. <code>ms-auto</code> &nbsp; C. <code>float-right</code> &nbsp; D. <code>pull-right</code>.<br><strong>Answer: B.</strong> <code>ms-auto</code> = margin-start auto (for left-to-right text this pushes it right). A, C and D are older-version names.</li>
<li><strong>Question 5.</strong> To let your CSS override Bootstrap, where do you load your file? <br>A. before the Bootstrap link &nbsp; B. after the Bootstrap link &nbsp; C. it does not matter &nbsp; D. you must edit the Bootstrap file.<br><strong>Answer: B.</strong> With equal priority the later rule wins (lesson 2.6).</li>
</ol>
<p>A PE shape you may meet (a way to prepare; I am not claiming the exam always has it): build a page with a menu bar, a few cards and a form, collapsing to one column on small screens; marks usually reward a correct layout, a complete form and responsiveness. If the task allows Bootstrap, keep the docs page open and copy structures; if it says plain CSS, use media queries from lesson 4.2.</p>
<p><strong>Common traps in the exam room:</strong> confusing "from md up" with "only md"; forgetting <code>row</code> between <code>container</code> and <code>col</code>; using Bootstrap 4 class names; forgetting the viewport tag; including the CSS but forgetting the JS for the menu.</p>

<h3>How it is done at work</h3>
<ul>
<li><strong>Install with npm, not a pasted CDN link,</strong> for products: the version is pinned in <code>package.json</code>/the lockfile, builds are identical on every machine, and nothing depends on an outside server when a user visits.</li>
<li><strong>A company theme</strong> is usually set through Sass or CSS variables in one place, and other teams reuse it so all products share one identity.</li>
<li><strong>Admin pages and dashboards</strong> are often built with a ready framework because the look need not be unique but must be fast. In your OJT you may well meet old code using a lower Bootstrap version: first check which version it uses, then fix classes.</li>
<li><strong>Do not mix two frameworks</strong> (Bootstrap + Tailwind) on one page: overlapping names and resets cause hard-to-find bugs.</li>
<li>Test on a real phone and with Lighthouse (lesson 4.5), because a framework does not guarantee colour contrast or accessibility.</li>
</ul>

<h3>What the interviewer will ask</h3>
<ol>
<li><strong>"How does Bootstrap's 12-column grid work?"</strong> — Answer: <code>container</code> limits the width, <code>row</code> is a Flexbox line, <code>col-*</code> takes up to 12 parts; beyond 12 it wraps; breakpoint prefixes are <code>min-width</code>, mobile-first, so <code>col-md-6</code> means from 768px up.</li>
<li><strong>"How is Bootstrap different from Tailwind?"</strong> — Bootstrap has ready components and bundled JS, and tends to look alike unless customized; Tailwind is small utilities combined in HTML, needs a build, has no components, so it is freer but the HTML is longer. The choice depends on the project and team.</li>
<li><strong>"How do you stop a Bootstrap page looking like every other one?"</strong> — Change CSS/Sass variables (colours, font, radius), add your own classes, load your CSS after Bootstrap, and never edit the original file.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create a folder <code>clb</code> and an <code>index.html</code> copied from the sample page <code>07-trang-hoan-chinh.html</code> (or type it yourself starting from <code>01</code>). Open it in a browser with internet.</li>
<li>Open the Device toolbar (Ctrl+Shift+M) and check 360px, 768px and 1200px: write down how many cards sit in one row at each.</li>
<li>Change the club name, the 3 activities and the main colour by adding a <code>tuy-bien.css</code> loaded after Bootstrap.</li>
<li>Run <code>node chay/wed201c-d4-4-bootstrap/11-kiem-trang.mjs</code> (edit the file names in the program to point at your page) or check by eye: viewport present, CSS link, bundle script, and no Bootstrap 4 style classes.</li>
<li>Take screenshots of the page at 360px and at 1200px to keep for your project milestone later.</li>
</ol>
<p><strong>Done when:</strong> at 360px the cards stack in one column and the hamburger opens the menu; at 1200px the menu is horizontal and the cards sit three per row (from lg up); the Network tab shows no "not found" for the two Bootstrap files.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">CSS framework</span><span class="v">A CSS (+JS) file with ready-made classes for layout and components.</span></div>
<div class="kv"><span class="k">CDN</span><span class="v">A network of servers delivering static files from a place near the user.</span></div>
<div class="kv"><span class="k">container / row / col</span><span class="v">The three nested layers of the 12-column grid.</span></div>
<div class="kv"><span class="k">breakpoint</span><span class="v">A screen width where the layout changes: sm 576, md 768, lg 992, xl 1200, xxl 1400.</span></div>
<div class="kv"><span class="k">gutter</span><span class="v">The space between columns, 1.5rem by default.</span></div>
<div class="kv"><span class="k">component</span><span class="v">A ready-built interface block: navbar, card, button, form…</span></div>
<div class="kv"><span class="k">utility class</span><span class="v">A class doing one small job, like <code>mt-3</code>, <code>d-none</code>.</span></div>
<div class="kv"><span class="k">SRI (Subresource Integrity)</span><span class="v">The <code>integrity</code> attribute that lets the browser reject a tampered file.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Bootstrap is the CSS you already learned, pre-packaged; include it with one CSS link in the head and one bundle script before the closing body tag, plus the viewport tag.</li>
<li>The grid: <code>container &gt; row &gt; col</code>, 12 columns, beyond 12 it wraps; breakpoint prefixes are <code>min-width</code>, so <code>col-md-6</code> means "from 768px up".</li>
<li>Five breakpoints: sm 576, md 768, lg 992, xl 1200, xxl 1400; container maximums 540/720/960/1140/1320.</li>
<li>A component = base class + variant class; dynamic components need the JS bundle and <code>data-bs-*</code>; old Bootstrap 3/4 examples use different names (<code>ml-</code>, <code>data-toggle</code>).</li>
<li>Utilities are small: remember <code>{m|p}{side}-{0..5}</code> and breakpoint variants; customize with your own CSS loaded after, <code>--bs-*</code> variables, or Sass; never edit the original file.</li>
<li>Choosing Bootstrap, Tailwind or hand-written CSS is a trade-off between speed, ready components and control; third-party CDN scripts need a pinned version and SRI.</li>
</ul>
<p>Previous lesson: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">4.3</a>. Next lesson: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-5-thu-nghiem-kiem-tra">4.5 — Experiment: testing on devices, performance and accessibility audits</a>.</p>

<a class="link-card" href="https://getbootstrap.com/docs/5.3/layout/grid/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Bootstrap 5.3 — Grid system</span><span class="lc-sub">Official documentation on container, row, col, gutters, with runnable examples.</span></span>
</a>
<a class="link-card" href="https://getbootstrap.com/docs/5.3/layout/breakpoints/" target="_blank" rel="noopener">
  <span class="lc-ico">📱</span>
  <span class="lc-body"><span class="lc-title">Bootstrap 5.3 — Breakpoints</span><span class="lc-sub">The sm/md/lg/xl/xxl table and how the media queries are used.</span></span>
</a>
<a class="link-card" href="https://getbootstrap.com/docs/5.3/getting-started/introduction/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Bootstrap 5.3 — Quick start (CDN tags with SRI)</span><span class="lc-sub">Copy the exact link/script tags with the integrity hash from the official page.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">MDN — Subresource Integrity</span><span class="lc-sub">Why and how to use the integrity attribute for files loaded from a CDN.</span></span>
</a>
<a class="link-card" href="https://www.coursera.org/learn/responsivedesign" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera — Advanced Styling with Responsive Design (MOOC 4)</span><span class="lc-sub">The course's source MOOC; Module 3 is about using existing frameworks.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/tailwind-css">
  <span class="lc-ico">🌬</span>
  <span class="lc-body"><span class="lc-title">Tailwind CSS course (/courses)</span><span class="lc-sub">Go deeper into the utility-first approach compared in Part 7.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/web-foundations/learn?lessonSlug=wf-3-5-responsive">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">web-foundations 3.5 — Responsive design</span><span class="lc-sub">The responsive base you just reused through Bootstrap's grid, from a work-oriented angle.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">WED201c · Chương 4 · Bài 4.4 · MOOC 4 – Module 3 (buổi 9, CLO4)</span>
<h2>Bootstrap 5 cho bạn sẵn lưới, nút, thanh menu và thẻ: biết dùng đúng và biết khi nào không nên dùng</h2>
<p class="lead">Ba bài trước bạn tự viết CSS responsive: viewport, media query, ảnh co giãn. Bài này trả lời một câu rất thực tế: <strong>nếu ai đó đã viết sẵn hàng nghìn dòng CSS tốt, vì sao không dùng luôn?</strong> Học xong bạn nhúng được Bootstrap 5 bằng CDN, dựng bố cục 1→2→4 cột bằng <code>container</code>/<code>row</code>/<code>col</code>, dùng navbar, card, button, form, dùng utility class, đổi màu theo ý mình, và so sánh được Bootstrap với Tailwind và với tự viết CSS để chọn công cụ cho đồ án.</p>
<p>Phần này ứng với <strong>MOOC 4 (Advanced Styling with Responsive Design) – Module 3 "Use existing frameworks", buổi 9 trên FLM, CLO4</strong>. Mình không kiểm được từng video của MOOC nên hãy coi đây là bản khớp gần nhất, không phải bảng đối chiếu từng video. Bài dựa trên <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-responsive">bài 4.1</a> và <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">bài 4.2</a> (viewport, media query, breakpoint, mobile-first), <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">bài 4.3</a> (ảnh, chữ co giãn), <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-10-flexbox">bài 2.10</a> (Flexbox), <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-6-selector-specificity">bài 2.6</a> (specificity). Mình chỉ nhắc lại đúng chỗ cần rồi đi tiếp.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Phần 1</span><span class="lz-t">Framework là gì</span><span class="lz-d">Khi nào nên dùng, khi nào tự viết.</span></div>
  <div class="lz-step"><span class="lz-k">Phần 2–3</span><span class="lz-t">Nhúng + lưới</span><span class="lz-d">CDN, container/row/col, 5 breakpoint.</span></div>
  <div class="lz-step"><span class="lz-k">Phần 4–5</span><span class="lz-t">Thành phần + utility</span><span class="lz-d">Navbar, card, nút, form; lớp tiện ích.</span></div>
  <div class="lz-step"><span class="lz-k">Phần 6–7</span><span class="lz-t">Tuỳ biến + so sánh</span><span class="lz-d">Đổi màu, và Bootstrap vs Tailwind vs tự viết.</span></div>
</div>

<h3>Phần 1 — Framework CSS là gì, và khi nào nên dùng</h3>
<p><strong>Liên tưởng:</strong> bạn muốn có căn bếp. Cách 1: tự mua gỗ, tự cưa, tự đóng từng cánh tủ (<em>tự viết CSS</em>). Cách 2: mua bộ tủ lắp ghép có sẵn bản vẽ, ráp theo hướng dẫn (<em>framework</em>). Cách 2 nhanh và đồng bộ, nhưng ai vào nhà cũng thấy "à tủ này mua ở chỗ đó", và muốn một chiếc tủ kích thước lạ thì phải sửa hoặc đặt riêng.</p>
<p>Một <strong>CSS framework (bộ khung CSS)</strong> là một tệp CSS (kèm đôi chút JavaScript) đã viết sẵn: lưới chia cột, nút bấm, thanh menu, thẻ, form, khoảng cách, màu. Bạn không viết luật CSS mà <strong>gắn tên class có sẵn vào HTML</strong>: <code>class="btn btn-primary"</code> là ra một nút xanh đẹp. Nói chặt chẽ thì Bootstrap là một "bộ công cụ giao diện" (UI toolkit) chứ không bắt bạn theo cấu trúc chương trình như framework phía server, nhưng ai cũng gọi nó là framework nên bài này cũng gọi vậy.</p>
<p><strong>Bootstrap</strong> bắt đầu từ bên trong Twitter như công cụ để các kỹ sư làm giao diện nội bộ cho thống nhất, rồi được công bố mã nguồn mở năm 2011. Phiên bản <strong>5.0 (2021)</strong> bỏ phụ thuộc jQuery và bỏ hỗ trợ Internet Explorer; bài này dùng dòng <strong>5.3</strong> (có thêm chế độ màu sáng/tối bằng <code>data-bs-theme</code>). Trên web có rất nhiều tài liệu cũ viết cho Bootstrap 3 và 4 với tên class khác (xem bẫy ở Phần 4), nên luôn kiểm tra phiên bản.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Trang của bạn</span><span class="lz-v">HTML gắn tên class: <code>row</code>, <code>col-md-6</code>, <code>btn</code>, <code>card</code>… và một ít CSS riêng cho phần đặc trưng.</span></div>
  <div class="lz-layer"><span class="lz-k">Bootstrap</span><span class="lz-v">Tệp CSS (+ JS cho menu bật/tắt, hộp thoại…) đã định nghĩa sẵn mọi class đó, kèm một lớp "reset" để các trình duyệt hiển thị giống nhau.</span></div>
  <div class="lz-layer"><span class="lz-k">Trình duyệt</span><span class="lz-v">Vẫn chỉ hiểu CSS/HTML/JS thường. Bootstrap không phép màu: mỗi class chỉ là một luật CSS đã viết sẵn bằng đúng những thứ bạn học ở chương 2.</span></div>
</div>
<p>Ý cuối rất quan trọng: <strong>Bootstrap là CSS bạn đã học, đóng gói lại.</strong> Lưới của nó dựng bằng Flexbox (bài 2.10), breakpoint của nó là media query <code>min-width</code> (bài 4.2), khoảng cách của nó là margin/padding (bài 2.7). Hiểu CSS thì Bootstrap học trong một buổi; không hiểu CSS thì Bootstrap chỉ là bùa chú gõ theo mà không biết sửa.</p>
<h4>Khi nào nên dùng, khi nào không</h4>
<table>
<thead><tr><th>Tình huống</th><th>Nên cân nhắc</th><th>Vì sao</th></tr></thead>
<tbody>
<tr><td>Đồ án nhóm SWP391, hạn gấp, 4–5 người</td><td>Bootstrap</td><td>Cả nhóm dùng chung một bộ class, ít cãi nhau về giao diện, trang trông chỉn chu ngay từ tuần đầu.</td></tr>
<tr><td>Trang quản trị nội bộ (bảng, form, menu)</td><td>Bootstrap</td><td>Người dùng cần chạy được, không cần giao diện độc đáo; thành phần có sẵn.</td></tr>
<tr><td>Landing page có thiết kế riêng của designer</td><td>Tự viết hoặc Tailwind</td><td>Bootstrap mặc định có "diện mạo Bootstrap"; sửa cho khác đi đôi khi tốn hơn viết mới.</td></tr>
<tr><td>Bài thi PE yêu cầu "dựng đúng theo mô tả/ảnh"</td><td>Đọc kỹ đề: có cho dùng framework không</td><td>Nếu đề nói dùng CSS thuần thì dùng framework có thể mất điểm. Đọc đề trước khi chọn.</td></tr>
<tr><td>Bạn mới học CSS</td><td>Tự viết trước, Bootstrap sau</td><td>Hiểu gốc rồi mới dùng đồ đóng gói, như bạn đã làm ở chương 2–4.</td></tr>
</tbody>
</table>
<div class="callout ok">Tình huống thật: nhóm SWP391 của bạn có bốn người, ai cũng tự đặt tên class (<code>.box</code>, <code>.khung</code>, <code>.the-1</code>…). Sau ba tuần không ai đọc nổi CSS của người khác và hai nút cùng chức năng trông khác nhau. Dùng Bootstrap, cả nhóm biết <code>btn btn-primary</code> là nút chính; người mới vào nhóm chỉ cần đọc tài liệu chung chứ không cần đọc CSS của cả nhóm.</div>
<p><strong>Góc phỏng vấn nhỏ:</strong> đừng nói "Bootstrap giúp khỏi phải học CSS". Hãy nói "Bootstrap giúp tôi dựng nhanh và nhất quán, và tôi biết cách nó chạy bên dưới nên sửa được khi cần".</p>

<h3>Phần 2 — Nhúng Bootstrap 5 qua CDN</h3>
<p><strong>CDN (Content Delivery Network — mạng phân phối nội dung)</strong> là hệ thống máy chủ đặt ở nhiều nơi trên thế giới để gửi tệp tĩnh (CSS, JS, ảnh) từ máy gần bạn nhất. Liên tưởng: thay vì phải mua sách từ nhà xuất bản ở xa, bạn lấy ở tiệm sách gần nhà. Với Bootstrap, bạn không tải gì về: chỉ cần hai dòng trỏ tới tệp trên CDN (ở đây là jsDelivr, một CDN mà tài liệu chính thức của Bootstrap cũng dùng).</p>
<p>Bạn cần <strong>hai thứ</strong>: một thẻ <code>&lt;link&gt;</code> cho CSS đặt trong <code>&lt;head&gt;</code>, và một thẻ <code>&lt;script&gt;</code> cho JS đặt ngay trước <code>&lt;/body&gt;</code> (chỉ cần nếu dùng thành phần có hành vi như menu bật/tắt, dropdown, modal). Tệp <strong>bundle</strong> đã gồm sẵn <strong>Popper</strong> (thư viện định vị hộp nổi cho dropdown/tooltip) nên bạn không cần thêm gì khác. Và đừng quên <strong>viewport</strong> (bài 4.2), nếu thiếu thì điện thoại vẫn vẽ trang như màn hình máy tính và breakpoint không kích hoạt.</p>
<pre><code class="language-html">&lt;!-- CSS: đặt trong &lt;head&gt; --&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet"&gt;

&lt;!-- JS (bundle đã gồm Popper): đặt ngay trước &lt;/body&gt; --&gt;
&lt;script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"&gt;&lt;/script&gt;</code></pre>
<p>Trang mẫu đầy đủ: <code>chay/wed201c-d4-4-bootstrap/01-nhung-cdn.html</code>. Hãy chạy thử:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tạo tệp 01-nhung-cdn.html</div><div class="lz-nsub">Dán mã trên vào VS Code, lưu, mở bằng trình duyệt (cần có mạng).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nhìn kết quả</div><div class="lz-nsub">Chữ đổi sang phông không chân, nút có màu xanh, đỏ và viền. Bạn chưa viết CSS nào.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">F12 → Network</div><div class="lz-nsub">Tải lại trang (Ctrl+R), tìm <code>bootstrap.min.css</code>: Status 200 nghĩa là CSS được tải từ CDN.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">F12 → Elements → Styles</div><div class="lz-nsub">Bấm vào nút xanh: thấy luật <code>.btn-primary</code> đến từ <code>bootstrap.min.css</code>, không phải từ bạn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Thử phá</div><div class="lz-nsub">Xoá thẻ link CSS rồi tải lại: trang trở về dạng trần. Rút mạng (tắt Wi-Fi) cũng được: CDN không tải được thì trang mất kiểu.</div></div></div>
</div>
<h4>Bootstrap làm gì ngay khi bạn nhúng, dù chưa gõ class nào</h4>
<p>Bootstrap kèm một lớp tên <strong>Reboot</strong> (khởi động lại): đặt <code>box-sizing: border-box</code> cho mọi phần tử (bài 2.7), bỏ margin mặc định của <code>body</code>, chọn phông hệ thống, đặt cỡ chữ và chiều cao dòng thống nhất để các trình duyệt hiển thị gần như nhau. Vì vậy trang bạn đổi hình dạng ngay cả khi mới chỉ nhúng. Điều này cũng giải thích vì sao CSS riêng của bạn (viết trước đó) đôi khi "đổi tính nết" sau khi nhúng Bootstrap.</p>
<h4>Cách khác: cài bằng npm (đi làm hay dùng)</h4>
<p>Cường học Node.js nên sẽ gặp cách này nhiều: bạn không dán link CDN mà <strong>cài như một gói</strong>, rồi trình đóng gói (bundler) gộp vào sản phẩm. Ưu điểm: cố định phiên bản trong <code>package.json</code>, chạy khi không có mạng, và <strong>đổi được biến Sass</strong> để tuỳ biến sâu (Phần 6). <em>Giải nghĩa nhanh:</em> <strong>bundler</strong> là công cụ gộp nhiều tệp thành vài tệp cho trình duyệt; <strong>Sass</strong> là ngôn ngữ viết CSS có biến, được biên dịch thành tệp <code>.css</code> thường. Sass chỉ cần ở mức 3 và chưa cần biết khi thi.</p>
<pre><code class="language-bash"># Trong thư mục dự án Node.js
npm install bootstrap@5.3.3
# Tệp nằm ở node_modules/bootstrap/dist/css/bootstrap.min.css
# Muốn đổi biến Sass thì cài thêm trình biên dịch Sass
npm install --save-dev sass</code></pre>
<div class="callout danger"><strong>Sự cố thật về CDN (nên biết):</strong> tháng 6/2024, tên miền <code>polyfill.io</code> (một dịch vụ script nhiều site nhúng qua thẻ <code>&lt;script&gt;</code>) đổi chủ, và từ đó script nó trả về bị chèn mã chuyển hướng người truy cập sang trang đáng ngờ, trên rất nhiều website đang nhúng nó (theo báo cáo của công ty bảo mật Sansec). Bài học: <strong>script bên thứ ba chạy với quyền của trang bạn</strong>. Cách phòng: (1) ghim đúng phiên bản trong URL như <code>bootstrap@5.3.3</code>; (2) thêm thuộc tính <code>integrity="sha384-…"</code> và <code>crossorigin="anonymous"</code> (gọi là <strong>SRI — Subresource Integrity</strong>, kiểm tra tệp tải về đúng mã băm đã công bố; nếu tệp bị sửa, trình duyệt từ chối chạy); chuỗi mã băm chính xác lấy từ trang tài liệu của Bootstrap, đừng tự bịa; (3) với sản phẩm thật, tự lưu tệp trên máy chủ của mình hoặc cài bằng npm.</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhúng CSS nhưng quên JS (hoặc ngược lại), hoặc nạp CSS riêng TRƯỚC Bootstrap.</strong> Thiếu <code>bootstrap.bundle.min.js</code> thì nút hamburger của navbar bấm không mở, dropdown và modal không chạy, nhưng giao diện vẫn "đẹp" nên rất dễ tưởng đã xong. Còn CSS riêng của bạn đặt trước Bootstrap sẽ bị Bootstrap đè khi hai luật cùng độ ưu tiên (bài 2.6: cùng độ ưu tiên thì luật nạp sau thắng). Cách tránh: CSS riêng nạp <strong>sau</strong> Bootstrap; có thành phần động thì kiểm F12 → Console xem có lỗi, và Network xem JS có tải được.</p></div>

<h3>Phần 3 — Lưới: container, row, col và năm breakpoint</h3>
<p><strong>Liên tưởng:</strong> tờ giấy kẻ ô ly. Bạn không đo bằng thước, bạn nói "chiếm 4 ô trên 12 ô". Bố cục Bootstrap là một tờ giấy chia <strong>12 cột</strong>; mỗi ô bạn chiếm bao nhiêu cột thì tuỳ màn hình.</p>
<p>Ba lớp lồng nhau, theo đúng thứ tự:</p>
<div class="kv-grid">
<div class="kv"><span class="k"><code>.container</code> (hộp chứa)</span><span class="v">Giữ nội dung ở giữa và giới hạn bề rộng tối đa. Có <code>.container-fluid</code> (luôn 100%) và <code>.container-md</code>… (100% cho tới breakpoint đó rồi mới cố định).</span></div>
<div class="kv"><span class="k"><code>.row</code> (hàng)</span><span class="v">Một hàng ngang chứa các cột; nó dùng Flexbox và cho phép cột xuống dòng khi đủ 12.</span></div>
<div class="kv"><span class="k"><code>.col-*</code> (cột)</span><span class="v">Chiếm từ 1 đến 12 phần của hàng. <code>col</code> trần = chia đều phần còn lại; <code>col-auto</code> = vừa nội dung.</span></div>
</div>
<p>Khoảng cách giữa các cột gọi là <strong>gutter (rãnh)</strong>, mặc định 1.5rem (24px, mỗi bên cột đệm 12px). Đổi bằng lớp <code>g-0</code> … <code>g-5</code> trên <code>.row</code> (<code>g-4</code> = 1.5rem, <code>g-5</code> = 3rem), hoặc riêng chiều ngang <code>gx-*</code>, chiều dọc <code>gy-*</code>.</p>
<h4>Năm breakpoint và quy tắc đọc</h4>
<table>
<thead><tr><th>Tiền tố</th><th>Áp dụng khi bề rộng viewport ≥</th><th>Bề rộng tối đa của <code>.container</code></th></tr></thead>
<tbody>
<tr><td>(không có, "xs")</td><td>mọi màn hình (nhỏ hơn 576px cũng áp)</td><td>100% bề rộng</td></tr>
<tr><td><code>sm</code></td><td>576px</td><td>540px</td></tr>
<tr><td><code>md</code></td><td>768px</td><td>720px</td></tr>
<tr><td><code>lg</code></td><td>992px</td><td>960px</td></tr>
<tr><td><code>xl</code></td><td>1200px</td><td>1140px</td></tr>
<tr><td><code>xxl</code></td><td>1400px</td><td>1320px</td></tr>
</tbody>
</table>
<p><strong>Quy tắc vàng:</strong> Bootstrap là <strong>mobile-first</strong> (bài 4.2), mọi breakpoint là <code>min-width</code>. Nên <code>col-md-6</code> đọc là <strong>"từ md (768px) trở lên thì chiếm 6/12"</strong>, KHÔNG phải "chỉ ở md". Dưới 768px lớp này không có tác dụng và cột trở về mặc định (rộng 100%). Muốn khác ở màn nhỏ thì thêm lớp không tiền tố: <code>col-12 col-md-6 col-lg-3</code>. Thứ tự viết các lớp trong <code>class="…"</code> không ảnh hưởng: Bootstrap sắp sẵn trong CSS để breakpoint lớn hơn thắng.</p>
<pre><code class="language-html">&lt;div class="container"&gt;
  &lt;div class="row g-3"&gt;
    &lt;!-- điện thoại: 12/12 (1 ô một hàng) · từ md: 6/12 (2 ô) · từ lg: 3/12 (4 ô) --&gt;
    &lt;div class="col-12 col-md-6 col-lg-3"&gt;Ô 1&lt;/div&gt;
    &lt;div class="col-12 col-md-6 col-lg-3"&gt;Ô 2&lt;/div&gt;
    &lt;div class="col-12 col-md-6 col-lg-3"&gt;Ô 3&lt;/div&gt;
    &lt;div class="col-12 col-md-6 col-lg-3"&gt;Ô 4&lt;/div&gt;
  &lt;/div&gt;
&lt;/div&gt;</code></pre>
<p>Mình viết một hàm nhỏ tính đúng như Bootstrap làm (breakpoint, bề rộng container, bề rộng cột theo pixel) rồi chạy cho thẻ <code>col-12 col-md-6 col-lg-3</code>:</p>
<div class="out">## Thẻ: class="col-12 col-md-6 col-lg-3"
viewport | breakpoint | container | số cột | cột (px) | nội dung (px) | ô trên một hàng
360 | xs | 360 | 12 | 360 | 336 | 1
575 | xs | 575 | 12 | 575 | 551 | 1
576 | sm | 540 | 12 | 540 | 516 | 1
767 | sm | 540 | 12 | 540 | 516 | 1
768 | md | 720 | 6 | 360 | 336 | 2
991 | md | 720 | 6 | 360 | 336 | 2
992 | lg | 960 | 3 | 240 | 216 | 4
1199 | lg | 960 | 3 | 240 | 216 | 4
1200 | xl | 1140 | 3 | 285 | 261 | 4
1399 | xl | 1140 | 3 | 285 | 261 | 4
1400 | xxl | 1320 | 3 | 330 | 306 | 4
1920 | xxl | 1320 | 3 | 330 | 306 | 4</div>
<p><em>Đọc kết quả:</em> ở 360px (điện thoại) container rộng đúng bề rộng màn hình và mỗi ô rộng 12/12, nên 1 ô một hàng. Từ 768px, ô chiếm 6/12 nên 2 ô một hàng. Từ 992px, 3/12 nên 4 ô một hàng. Để ý hai dòng <code>575</code> và <code>576</code>: chỉ cách 1px mà breakpoint đổi từ <code>xs</code> sang <code>sm</code>; và ở 767 vẫn là <code>sm</code> nên vẫn 1 cột, đúng với quy tắc "từ md trở lên mới 2 cột". Cột "nội dung" nhỏ hơn cột 24px vì đệm 12px mỗi bên.</p>
<p>Nếu tổng số cột trên một hàng vượt 12, phần dư <strong>xuống hàng mới</strong> chứ không tràn:</p>
<div class="out">## Bốn ô col-4 trong một row: 4 × 4 = 16 &gt; 12
ô 1 -&gt; hàng 1
ô 2 -&gt; hàng 1
ô 3 -&gt; hàng 1
ô 4 -&gt; hàng 2</div>
<p>Trang mẫu: <code>02-luoi.html</code>. Chạy thử: mở trang, bấm F12, bật <strong>Device toolbar</strong> (biểu tượng điện thoại/máy tính bảng, hoặc Ctrl+Shift+M) rồi kéo bề rộng qua các mốc 575 → 576 → 767 → 768 → 991 → 992. Mỗi lần qua mốc, số ô một hàng đổi 1 → 1 → 2 → 4. Bấm vào một <code>div.col-md-6</code> ở tab Elements, xem tab Styles: thấy luật <code>@media (min-width: 768px)</code> bọc <code>.col-md-6</code> do Bootstrap viết, khớp với bài 4.2.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">&lt; 576</span><span class="lz-t">xs</span><span class="lz-d"><code>col-12</code>: 1 ô một hàng, container 100%.</span></div>
  <div class="lz-step"><span class="lz-k">≥ 768</span><span class="lz-t">md</span><span class="lz-d"><code>col-md-6</code>: 2 ô một hàng, container 720.</span></div>
  <div class="lz-step"><span class="lz-k">≥ 992</span><span class="lz-t">lg</span><span class="lz-d"><code>col-lg-3</code>: 4 ô một hàng, container 960.</span></div>
  <div class="lz-step"><span class="lz-k">≥ 1400</span><span class="lz-t">xxl</span><span class="lz-d">Vẫn 4 ô, container 1320 (tối đa), thêm lề hai bên.</span></div>
</div>
<p>Vài lớp lưới hay dùng thêm: <code>row-cols-1 row-cols-md-3</code> (khỏi ghi <code>col-*</code> lên từng ô, cả hàng tự chia 3), <code>offset-md-2</code> (chừa 2 cột trống bên trái), <code>order-md-first</code> (đổi thứ tự hiển thị), <code>align-items-center</code> trên <code>.row</code> (căn giữa theo chiều dọc). Chúng đều là Flexbox mặc áo mới (bài 2.10). Nếu cần bố cục hai chiều phức tạp, CSS Grid riêng (bài 2.11) vẫn linh hoạt hơn.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt <code>.col</code> ngoài <code>.row</code>, hoặc <code>.row</code> ngoài <code>.container</code>.</strong> <code>.row</code> có margin âm hai bên để bù phần đệm của cột; nếu không có container bao ngoài (hoặc phần tử khác có đệm), hàng bị thò ra mép màn hình và sinh thanh cuộn ngang. Còn <code>.col-*</code> không nằm trong <code>.row</code> thì không có Flexbox và mất rãnh. Cách tránh: luôn lồng đúng <code>container &gt; row &gt; col</code>. Bẫy thứ hai: <code>col-sm-6</code> không có nghĩa "chỉ ở màn hình sm" mà "từ sm trở lên" (mobile-first).</p></div>

<h3>Phần 4 — Thành phần dựng sẵn: navbar, card, button, form</h3>
<p><strong>Component (thành phần)</strong> là một khối giao diện đã dựng sẵn gồm nhiều class phối hợp. Quy ước đặt tên chung: một class <strong>gốc</strong> (<code>btn</code>, <code>card</code>, <code>navbar</code>) cộng class <strong>biến thể</strong> (<code>btn-primary</code>, <code>navbar-dark</code>). Cách học hiệu quả nhất không phải học thuộc mà là <strong>mở tài liệu, chép cấu trúc, đổi chữ</strong>, rồi mở F12 xem từng class làm gì.</p>
<h4>Button (nút)</h4>
<p><code>btn</code> + một màu: <code>btn-primary</code>, <code>btn-secondary</code>, <code>btn-success</code>, <code>btn-danger</code>, <code>btn-warning</code>, <code>btn-info</code>, <code>btn-light</code>, <code>btn-dark</code>; nút chỉ có viền là <code>btn-outline-*</code>; cỡ là <code>btn-lg</code>/<code>btn-sm</code>. Dùng được trên <code>&lt;button&gt;</code>, <code>&lt;a&gt;</code> và <code>&lt;input type="submit"&gt;</code>. Màu có ý nghĩa: đỏ cho hành động nguy hiểm (xoá), xanh lá cho thành công. Đừng đổi màu bừa chỉ vì thích.</p>
<h4>Navbar (thanh điều hướng)</h4>
<p>Đây là thành phần "ăn tiền" nhất: một menu tự gập thành nút hamburger trên điện thoại.</p>
<pre><code class="language-html">&lt;nav class="navbar navbar-expand-lg bg-body-tertiary"&gt;
  &lt;div class="container"&gt;
    &lt;a class="navbar-brand" href="#"&gt;CLB Lập trình&lt;/a&gt;
    &lt;!-- nút hamburger: chỉ hiện khi menu đang gập --&gt;
    &lt;button class="navbar-toggler" type="button" data-bs-toggle="collapse"
            data-bs-target="#menuChinh" aria-controls="menuChinh"
            aria-expanded="false" aria-label="Mở/đóng menu"&gt;
      &lt;span class="navbar-toggler-icon"&gt;&lt;/span&gt;
    &lt;/button&gt;
    &lt;div class="collapse navbar-collapse" id="menuChinh"&gt;
      &lt;ul class="navbar-nav ms-auto"&gt;
        &lt;li class="nav-item"&gt;&lt;a class="nav-link active" aria-current="page" href="#"&gt;Trang chủ&lt;/a&gt;&lt;/li&gt;
        &lt;li class="nav-item"&gt;&lt;a class="nav-link" href="#"&gt;Sự kiện&lt;/a&gt;&lt;/li&gt;
      &lt;/ul&gt;
    &lt;/div&gt;
  &lt;/div&gt;
&lt;/nav&gt;</code></pre>
<ul>
<li><code>navbar-expand-lg</code>: từ <strong>lg (992px)</strong> trở lên menu trải ngang; <strong>dưới lg</strong> menu gập lại sau nút hamburger. Đổi thành <code>-md</code> để gập sớm/muộn hơn.</li>
<li>Nút hamburger dùng <code>data-bs-toggle="collapse"</code> và <code>data-bs-target="#menuChinh"</code>: trỏ tới <code>id</code> của vùng cần mở/đóng. <strong>Hai thuộc tính này có tiền tố <code>bs</code> ở Bootstrap 5</strong>, và cần JS bundle mới chạy.</li>
<li><code>ms-auto</code> (margin-start: auto) đẩy danh sách link sang phải. Trợ năng: nút có <code>aria-label</code> mô tả, link hiện tại có <code>aria-current="page"</code> (bài 1.8).</li>
<li>Muốn thanh dính trên cùng khi cuộn: thêm <code>sticky-top</code> vào thẻ <code>&lt;nav&gt;</code> (<code>position: sticky</code>, bài 2.9).</li>
</ul>
<h4>Card (thẻ)</h4>
<p>Một khung có viền, bo góc, đệm sẵn để chứa ảnh, tiêu đề, đoạn chữ, nút. Cấu trúc: <code>.card</code> &gt; <code>.card-body</code> &gt; <code>.card-title</code> + <code>.card-text</code> + nút; ảnh trên cùng là <code>.card-img-top</code>. Trong lưới, thêm <code>h-100</code> vào card để các thẻ trong cùng hàng <strong>cao bằng nhau</strong> dù chữ dài ngắn khác nhau:</p>
<pre><code class="language-html">&lt;div class="col-12 col-md-6 col-lg-4"&gt;
  &lt;div class="card h-100"&gt; &lt;!-- h-100: các thẻ cùng hàng cao bằng nhau --&gt;
    &lt;div class="card-body"&gt;
      &lt;h2 class="card-title h5"&gt;Workshop HTML/CSS&lt;/h2&gt;
      &lt;p class="card-text"&gt;Dựng trang đầu tiên từ số 0, mang laptop.&lt;/p&gt;
      &lt;a href="#" class="btn btn-primary"&gt;Đăng ký&lt;/a&gt;
    &lt;/div&gt;
  &lt;/div&gt;
&lt;/div&gt;</code></pre>
<p><code>h5</code> trên thẻ <code>&lt;h2&gt;</code> cho phép thẻ giữ ngữ nghĩa heading đúng thứ bậc (bài 1.6) mà nhìn nhỏ gọn như <code>&lt;h5&gt;</code>. Đừng chọn <code>&lt;h5&gt;</code> chỉ vì cỡ chữ.</p>
<h4>Form (biểu mẫu)</h4>
<p>Mỗi ô: nhãn <code>.form-label</code> + ô <code>.form-control</code>; ô chọn là <code>.form-select</code>; hộp tick là <code>.form-check</code> + <code>.form-check-input</code> + <code>.form-check-label</code>. Khoảng cách giữa các ô bạn tự đặt bằng <code>mb-3</code> (Phần 5). Nhớ cặp <code>&lt;label for="…"&gt;</code> khớp <code>id</code> của ô (bài 1.3 và 1.8) để người dùng đọc màn hình và người bấm vào nhãn đều dùng được.</p>
<pre><code class="language-html">&lt;form class="needs-validation" novalidate&gt;
  &lt;div class="mb-3"&gt;
    &lt;label for="email" class="form-label"&gt;Email&lt;/label&gt;
    &lt;input type="email" class="form-control" id="email" required&gt;
    &lt;div class="invalid-feedback"&gt;Email chưa đúng dạng.&lt;/div&gt;
  &lt;/div&gt;
  &lt;div class="form-check mb-3"&gt;
    &lt;input class="form-check-input" type="checkbox" id="dongy" required&gt;
    &lt;label class="form-check-label" for="dongy"&gt;Tôi đồng ý nội quy CLB&lt;/label&gt;
  &lt;/div&gt;
  &lt;button type="submit" class="btn btn-primary"&gt;Gửi đăng ký&lt;/button&gt;
&lt;/form&gt;</code></pre>
<p>Kiểu báo lỗi đỏ/xanh của Bootstrap <strong>chỉ hiện khi form có lớp <code>was-validated</code></strong> (hoặc ô có <code>is-invalid</code>). Việc kiểm tra thật vẫn do trình duyệt (<code>required</code>, <code>type="email"</code>) và JavaScript đảm nhiệm, đúng như bài 3.9: Bootstrap chỉ lo <em>trang trí</em>. Đoạn JS trong trang mẫu <code>04-form.html</code> gọi <code>form.checkValidity()</code> (bài 3.9), nếu sai thì chặn gửi rồi thêm lớp <code>was-validated</code> để các thông báo <code>.invalid-feedback</code> hiện ra. Lớp <code>needs-validation</code> chỉ là tên mọi người đặt cho dễ tìm bằng JS; Bootstrap không định nghĩa nó.</p>
<p>Còn rất nhiều thành phần khác: <code>alert</code> (hộp báo), <code>badge</code> (nhãn nhỏ), <code>modal</code> (hộp thoại nổi), <code>dropdown</code>, <code>accordion</code>, <code>carousel</code> (băng chuyền ảnh), <code>pagination</code>, <code>table</code>. Cùng một cách học: mở tài liệu, chép cấu trúc, đổi chữ. Thành phần nào có hành vi (modal, dropdown, collapse) cần <strong>JS bundle</strong> và các thuộc tính <code>data-bs-*</code>.</p>
<p>Trang mẫu: <code>03-navbar-card.html</code>. Chạy thử: mở trang trong Device toolbar, kéo bề rộng qua 992px: menu đổi giữa dạng hamburger và dạng hàng ngang. Bấm hamburger ở màn nhỏ: vùng <code>#menuChinh</code> thêm lớp <code>show</code> (xem ở Elements). Tắt JS bằng cách xoá thẻ script rồi tải lại: nút bấm không mở nữa, chứng minh phần động đến từ JS còn phần đẹp đến từ CSS.</p>
<p>Chạy kiểm tra tự động: chương trình dưới đọc tệp HTML và chỉ ra những lớp/thuộc tính của <strong>Bootstrap 4 đã bị đổi tên</strong>. Mình cho nó đọc trang dùng đúng v5 (<code>07</code>) và một trang cố ý viết kiểu v4 (<code>09</code>):</p>
<div class="out">## 09-loi-v4.html
viewport meta : THIẾU
CSS Bootstrap : CÓ
JS bundle     : THIẾU (nhưng trang có thành phần cần JS)
số phần tử col : 1
lớp kiểu Bootstrap 4: ml-*  -&gt;  dùng ms-*
lớp kiểu Bootstrap 4: pl-*  -&gt;  dùng ps-*
lớp kiểu Bootstrap 4: float-left  -&gt;  dùng float-start
lớp kiểu Bootstrap 4: text-left  -&gt;  dùng text-start
lớp kiểu Bootstrap 4: no-gutters  -&gt;  dùng g-0
lớp kiểu Bootstrap 4: form-group  -&gt;  dùng mb-3 (hoặc lớp khoảng cách khác)
lớp kiểu Bootstrap 4: custom-select  -&gt;  dùng form-select
lớp kiểu Bootstrap 4: badge-primary  -&gt;  dùng text-bg-primary
lớp kiểu Bootstrap 4: font-weight-bold  -&gt;  dùng fw-bold
lớp kiểu Bootstrap 4: data-toggle  -&gt;  dùng data-bs-toggle
lớp kiểu Bootstrap 4: data-target  -&gt;  dùng data-bs-target</div>
<p><em>Đọc kết quả:</em> trang <code>09</code> cũng nhúng đúng Bootstrap 5 nhưng viết class kiểu cũ, nên mỗi dòng bên dưới là một chỗ "không có tác dụng" mà trình duyệt không báo lỗi gì. Ví dụ <code>ml-auto</code> vẫn nằm trong HTML nhưng Bootstrap 5 không còn luật này nên link không bị đẩy sang phải. Trang <code>09</code> còn thiếu thẻ viewport.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chép ví dụ Bootstrap 3/4 từ blog hay Stack Overflow cũ.</strong> Ở Bootstrap 5 <code>ml-*</code>/<code>mr-*</code> thành <code>ms-*</code>/<code>me-*</code> (start/end, hỗ trợ chữ viết từ phải sang trái), <code>float-left</code> thành <code>float-start</code>, <code>text-left</code> thành <code>text-start</code>, <code>data-toggle</code> thành <code>data-bs-toggle</code>, <code>form-group</code> bị bỏ, <code>custom-select</code> thành <code>form-select</code>, <code>no-gutters</code> thành <code>g-0</code>. Trình duyệt không báo lỗi, lớp sai chỉ im lặng không làm gì. Cách tránh: xem phiên bản ở URL tài liệu (<code>/docs/5.3/</code>), ví dụ đang chép phải ghi 5.x; thấy menu không chạy hoặc khoảng cách lạ thì nghi ngay tên lớp cũ.</p></div>

<h3>Phần 5 — Utility class: lớp tiện ích, mỗi lớp làm đúng một việc</h3>
<p><strong>Utility class (lớp tiện ích)</strong> là class nhỏ làm một việc duy nhất: <code>mt-3</code> (margin-top), <code>text-center</code>, <code>d-none</code>, <code>bg-light</code>. Liên tưởng: component là món ăn dọn sẵn, utility là gia vị bạn rắc tuỳ ý. Nhờ chúng bạn chỉnh một chỗ nhỏ mà không phải mở tệp CSS viết thêm class.</p>
<p>Quy tắc đặt tên khoảng cách: <code>{loại}{phía}-{cỡ}</code>. Loại: <code>m</code> (margin), <code>p</code> (padding). Phía: <code>t</code> trên, <code>b</code> dưới, <code>s</code> đầu (start), <code>e</code> cuối (end), <code>x</code> trái+phải, <code>y</code> trên+dưới, bỏ trống = cả 4 phía. Cỡ <code>0</code>–<code>5</code> (và <code>auto</code> cho margin). Muốn khác theo màn hình thì chèn breakpoint: <code>mb-md-5</code> = "từ md trở lên thì margin-bottom cỡ 5". Mình viết hàm giải mã và chạy thật (cả vài lớp sai):</p>
<div class="out">lớp  | rem  | px
p-0  | 0 | 0
p-1  | 0.25 | 4
p-2  | 0.5 | 8
p-3  | 1 | 16
p-4  | 1.5 | 24
p-5  | 3 | 48</div>
<div class="out">mt-3 -&gt; margin trên, 1rem = 16px, mọi màn hình
px-4 -&gt; padding trái+phải, 1.5rem = 24px, mọi màn hình
ms-auto -&gt; margin đầu (trái nếu chữ LTR), auto, mọi màn hình
mb-md-5 -&gt; margin dưới, 3rem = 48px, từ md trở lên
p-0 -&gt; padding cả 4 phía, 0rem = 0px, mọi màn hình
ml-3 -&gt; KHÔNG phải spacing utility của Bootstrap 5
pl-2 -&gt; KHÔNG phải spacing utility của Bootstrap 5
m-6 -&gt; KHÔNG phải spacing utility của Bootstrap 5</div>
<p><em>Đọc kết quả:</em> cỡ 3 = 1rem = 16px khi gốc chữ là 16px (bài 2.8); cỡ 5 = 3rem = 48px. <code>ml-3</code> và <code>pl-2</code> bị báo "không phải" vì Bootstrap 5 đã đổi sang <code>ms</code>/<code>ps</code>; <code>m-6</code> không tồn tại vì thang mặc định chỉ có 0–5.</p>
<pre><code class="language-html">&lt;!-- Một thanh ngang: flex + căn hai đầu + căn giữa dọc + đệm + viền + cách dưới --&gt;
&lt;div class="d-flex justify-content-between align-items-center p-3 border mb-3"&gt;
  &lt;span class="fw-bold"&gt;Logo&lt;/span&gt;
  &lt;span class="badge text-bg-success"&gt;Mới&lt;/span&gt;
&lt;/div&gt;
&lt;!-- Chỉ hiện từ md (768px) trở lên --&gt;
&lt;p class="d-none d-md-block"&gt;...&lt;/p&gt;</code></pre>
<p>Những nhóm utility hay gặp:</p>
<ul>
<li><strong>Hiển thị:</strong> <code>d-none</code>, <code>d-block</code>, <code>d-flex</code>; kèm breakpoint để ẩn/hiện theo màn hình: <code>d-none d-md-block</code> = ẩn ở màn nhỏ, hiện từ md. Lưu ý như bài 4.3: <code>d-none</code> là <code>display: none</code>, nên phần tử cũng <strong>mất khỏi trình đọc màn hình</strong>.</li>
<li><strong>Flex:</strong> <code>d-flex</code>, <code>flex-column</code>, <code>justify-content-between</code>, <code>align-items-center</code>, <code>gap-3</code>.</li>
<li><strong>Chữ:</strong> <code>text-center</code>, <code>fw-bold</code>, <code>fs-4</code>, <code>text-body-secondary</code> (bản ≤5.2 gọi là <code>text-muted</code>, đã bị đánh dấu lỗi thời từ 5.3), <code>text-uppercase</code>.</li>
<li><strong>Màu/viền/bóng:</strong> <code>bg-light</code>, <code>text-bg-primary</code> (nền + chữ tương phản tự chọn), <code>border</code>, <code>rounded-3</code>, <code>shadow</code>.</li>
<li><strong>Kích thước:</strong> <code>w-50</code>, <code>w-100</code>, <code>h-100</code>, <code>mw-100</code>; ảnh co giãn là <code>img-fluid</code> (cùng ý <code>max-width: 100%; height: auto</code> ở bài 4.3).</li>
</ul>
<p>Trang mẫu: <code>05-tien-ich.html</code>. Chạy thử: mở F12, chọn khối <code>p-3</code>, xem Styles: <code>padding: 1rem !important</code>. Bootstrap cố ý thêm <code>!important</code> cho utility để chúng thắng mọi component, nên một utility khó bị ghi đè bằng CSS thường; bạn cần hiểu điều này khi gặp "sao CSS của mình không ăn" (bài 2.6). Thu nhỏ cửa sổ qua 768px để xem hai đoạn "chỉ thấy từ md" và "chỉ thấy ở màn hình nhỏ" hoán đổi nhau.</p>
<div class="callout warn">Mặt trái: đọc HTML đầy class như <code>d-flex justify-content-between align-items-center p-3 border mb-3</code> hơi rối, và nhiều người dùng utility lặp đi lặp lại thay vì tạo một class riêng có tên rõ nghĩa. Quy tắc dễ nhớ: <strong>utility cho chỉnh nhỏ một lần; thấy cùng một tổ hợp lặp 3 lần thì đặt thành class riêng</strong> (xem bài đặt tên CSS ở web-foundations 12.3).</div>

<h3>Phần 6 — Tuỳ biến: để trang không bị "giống hệt mọi trang Bootstrap"</h3>
<p>Nhúng nguyên bản thì ai cũng thấy nút xanh <code>#0d6efd</code> quen thuộc. Có ba mức tuỳ biến, từ dễ đến sâu:</p>
<table>
<thead><tr><th>Mức</th><th>Cách làm</th><th>Cần build?</th><th>Dùng khi</th></tr></thead>
<tbody>
<tr><td>1. CSS của bạn</td><td>Viết tệp CSS riêng, nạp <strong>sau</strong> Bootstrap, ghi đè bằng selector cùng hoặc cao hơn độ ưu tiên.</td><td>Không</td><td>Bài tập, đồ án nhỏ, sửa vài chỗ.</td></tr>
<tr><td>2. Biến CSS <code>--bs-*</code></td><td>Đặt lại biến như <code>--bs-primary</code>, <code>--bs-body-font-family</code>, <code>--bs-border-radius</code> trong <code>:root</code>; từ bản 5.2 nhiều thành phần đọc các biến này. Mỗi component còn có biến riêng (nút: <code>--bs-btn-bg</code>…).</td><td>Không</td><td>Đổi màu/phông/bo góc khi vẫn dùng CDN.</td></tr>
<tr><td>3. Sass</td><td>Cài bằng npm, đặt <code>$primary</code> và các biến Sass khác trước khi nạp Bootstrap rồi biên dịch; còn được bỏ bớt thành phần không dùng. <em>(Sass = ngôn ngữ viết CSS có biến, biên dịch thành tệp .css thường; chỉ cần ở mức 3, chưa cần biết khi thi.)</em></td><td>Có</td><td>Dự án thật, cần theme thống nhất của công ty.</td></tr>
</tbody>
</table>
<p>Trang mẫu mức 2 là <code>06-tuy-bien.css</code> + <code>06-tuy-bien.html</code>:</p>
<pre><code class="language-css">/* Tệp CSS của RIÊNG BẠN, phải nạp SAU bootstrap.min.css */
:root {
  --bs-primary: #0d6e6e;          /* màu chủ đạo (xanh ngọc) */
  --bs-primary-rgb: 13, 110, 110; /* một số lớp dùng bản rgb của màu */
  --bs-border-radius: 0.75rem;
}
/* Nút .btn-primary có biến riêng, nên đổi các biến đó */
.btn-primary {
  --bs-btn-bg: #0d6e6e;
  --bs-btn-border-color: #0d6e6e;
  --bs-btn-hover-bg: #0a5858;
  --bs-btn-hover-border-color: #0a5858;
}</code></pre>
<p>Chạy thử: mở <code>06-tuy-bien.html</code>. Nút và nhãn đổi sang xanh ngọc, nền khối đầu trang chuyển màu dần, bo góc tròn hơn. Mở F12 → bấm vào nút → tab Styles: xem luật <code>.btn-primary</code> của bạn nằm <strong>trên</strong> luật của Bootstrap. Thử đổi thứ tự hai thẻ <code>&lt;link&gt;</code> (đặt CSS của bạn trước Bootstrap) rồi tải lại: màu của bạn mất vì luật nạp sau thắng khi cùng độ ưu tiên. Lý do phải đổi cả biến riêng của nút: <code>.btn-primary</code> đã có biến riêng <code>--bs-btn-bg</code>, không tự đọc <code>--bs-primary</code>. Nếu bản bạn dùng vẫn chưa đổi màu nút, hãy mở F12 xem biến nào nút thực sự đọc, vì tên biến có thể khác giữa các bản.</p>
<p><strong>Chế độ tối:</strong> từ 5.3, thêm <code>data-bs-theme="dark"</code> lên thẻ <code>&lt;html&gt;</code> (hoặc một vùng nào đó) là Bootstrap đổi bộ màu sáng sang tối cho các thành phần. Muốn tự đổi theo tuỳ chọn hệ điều hành thì dùng JS đặt thuộc tính đó; phần CSS hiện đại như <code>prefers-color-scheme</code> sẽ học ở bài A.3.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa thẳng tệp Bootstrap, hoặc rắc <code>!important</code> khắp nơi.</strong> Tệp trên CDN bạn không sửa được; còn sửa tệp trong <code>node_modules</code> thì mất ngay khi cài lại gói. Rắc <code>!important</code> làm CSS sau này không thể ghi đè nữa (bài 2.6). Cách tránh: đặt tuỳ biến trong tệp riêng của bạn nạp sau, ưu tiên biến CSS/Sass; chỉ dùng selector dài hơn khi cần; không bao giờ sửa tệp của thư viện.</p></div>

<h3>Phần 7 — So sánh: Bootstrap, Tailwind hay tự viết CSS</h3>
<p>Ba hướng này không phải "cái nào đúng" mà là <strong>đánh đổi</strong>. <strong>Tailwind CSS</strong> là một framework kiểu "utility-first" (tiện ích là chính): nó gần như không có component dựng sẵn; bạn ghép hàng chục utility nhỏ ngay trong HTML và một bước build chỉ giữ lại những lớp bạn thật sự dùng. Cùng ba thẻ trong lưới 1→2→3 cột ở ba cách (đoạn Tailwind chỉ để đọc so sánh, không chạy ở đây):</p>
<pre><code class="language-html">&lt;!-- Bootstrap --&gt;
&lt;div class="row g-4"&gt;
  &lt;div class="col-12 col-md-6 col-lg-4"&gt;&lt;div class="card h-100"&gt;&lt;div class="card-body"&gt;...&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;
&lt;/div&gt;

&lt;!-- Tailwind (chỉ để đọc so sánh) --&gt;
&lt;div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"&gt;
  &lt;div class="rounded-md border border-gray-200 p-4"&gt;...&lt;/div&gt;
&lt;/div&gt;

&lt;!-- Tự viết: HTML gọn, CSS nằm ở tệp riêng (08-tu-viet.css) --&gt;
&lt;div class="luoi"&gt;
  &lt;article class="the"&gt;...&lt;/article&gt;
&lt;/div&gt;</code></pre>
<table>
<thead><tr><th>Tiêu chí</th><th>Bootstrap 5</th><th>Tailwind CSS</th><th>Tự viết CSS</th></tr></thead>
<tbody>
<tr><td>Cách dùng</td><td>Gắn class thành phần (<code>btn</code>, <code>card</code>) + utility</td><td>Ghép nhiều utility nhỏ</td><td>Tự đặt tên class, tự viết luật</td></tr>
<tr><td>Component dựng sẵn</td><td>Có: navbar, modal, form…</td><td>Không có sẵn (tự ghép)</td><td>Không</td></tr>
<tr><td>JavaScript đi kèm</td><td>Có cho thành phần động</td><td>Không</td><td>Tự viết</td></tr>
<tr><td>Cần bước build</td><td>Không (dùng CDN được)</td><td>Thường có (để lược CSS)</td><td>Không</td></tr>
<tr><td>Dễ ra "giao diện Bootstrap"</td><td>Dễ, nếu không tuỳ biến</td><td>Ít, vì bạn tự quyết từng chi tiết</td><td>Không, hoàn toàn của bạn</td></tr>
<tr><td>HTML nhìn có gọn không</td><td>Vừa phải</td><td>Nhiều class dài trên một thẻ</td><td>Gọn nhất, CSS thì dài</td></tr>
<tr><td>Thời gian dựng bản đầu</td><td>Nhanh</td><td>Nhanh khi đã quen, chậm lúc học</td><td>Chậm nhất, nhưng học được nhiều nhất</td></tr>
<tr><td>Hợp với</td><td>Đồ án gấp, trang quản trị, nhóm đông</td><td>Sản phẩm có thiết kế riêng, dự án React/Next hiện đại</td><td>Học nền tảng, bài thi, trang nhỏ, thiết kế rất đặc thù</td></tr>
</tbody>
</table>
<p>Thử đo khối lượng việc cho cùng "3 thẻ trong lưới 1→2→3 cột": bản tự viết (<code>08-tu-viet.html</code> + <code>.css</code>) và bản Bootstrap (<code>03-navbar-card.html</code>, có thêm navbar nên số class của nó nhiều hơn một chút):</p>
<div class="out">Tự viết (08): dòng CSS bạn phải viết = 11
Tự viết (08): tên class bạn tự đặt   = 4
Bootstrap (03): dòng CSS bạn phải viết = 0 (CSS đã có sẵn trong tệp CDN)
Bootstrap (03): số class khác nhau phải biết = 31
Bootstrap (03): có dùng lưới col-md-6 col-lg-4? có</div>
<p><em>Đọc kết quả:</em> Bootstrap cho bạn <strong>0 dòng CSS tự viết</strong> nhưng bạn phải <strong>biết (hoặc tra) khoảng 30 tên class</strong>; tự viết thì tốn 11 dòng CSS nhưng chỉ cần 4 tên class do chính bạn đặt và hiểu từng dòng. Đây là đánh đổi cụ thể: chi phí chuyển từ "viết" sang "nhớ/tra". Con số trên chỉ cho ví dụ nhỏ này, đừng suy rộng thành "framework luôn ít việc hơn".</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Câu 1</span><span class="lz-t">Đề/giảng viên cho phép?</span><span class="lz-d">Thi PE hay đồ án có thể quy định rõ: đọc đề trước.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 2</span><span class="lz-t">Có thiết kế riêng?</span><span class="lz-d">Có ⇒ nghiêng về tự viết hoặc Tailwind.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 3</span><span class="lz-t">Cần thành phần có hành vi, deadline gấp?</span><span class="lz-d">Có ⇒ Bootstrap tiết kiệm nhiều thời gian.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 4</span><span class="lz-t">Dự án dùng React/Next?</span><span class="lz-d">Xem Tailwind hoặc thư viện hợp React (như React-Bootstrap).</span></div>
</div>
<p>Phần nền bạn đã học: nếu muốn nắm cách Tailwind nghĩ (utility-first, cấu hình theme, dùng trong dự án thật), học sâu ở khoá <a href="/courses/tailwind-css">Tailwind CSS</a> trên /courses. Chuyện CSS đặt tên và tổ chức trong dự án lớn có ở <a href="/courses/web-foundations/learn?lessonSlug=wf-3-5-responsive">web-foundations 3.5 (responsive từ nền)</a> và <a href="/courses/web-foundations/learn?lessonSlug=wf-12-3-css-architecture">web-foundations 12.3 (đặt tên và tổ chức CSS)</a>. Khi sang React (FER202), chọn cách tạo kiểu cho từng component là một chủ đề riêng: xem <a href="/courses/react/learn?lessonSlug=rx-13-2-hook-styling">react 13.2 — styling: CSS Modules hay Tailwind</a>.</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Đề TE của môn hỏi cụ thể về cú pháp, tên lớp, breakpoint (không chép câu thật; đây là dạng tương tự tự soạn). Dạng thường gặp: đọc một đoạn class rồi đoán hiển thị.</p>
<ol>
<li><strong>Câu 1.</strong> <code>&lt;div class="col-12 col-md-6"&gt;</code> ở màn hình rộng 800px chiếm bao nhiêu? <br>A. 12/12 &nbsp; B. 6/12 &nbsp; C. 8/12 &nbsp; D. không áp dụng lớp nào.<br><strong>Đáp án: B.</strong> 800 ≥ 768 nên <code>md</code> áp dụng, ghi đè <code>col-12</code>. Phương án A là bẫy của người chưa hiểu "từ md trở lên".</li>
<li><strong>Câu 2.</strong> Ba ô <code>col-sm-4</code> trong một row, trên điện thoại 500px rộng: hiển thị thế nào? <br>A. 3 ô một hàng &nbsp; B. 1 ô một hàng &nbsp; C. 2 ô một hàng &nbsp; D. tràn ngang.<br><strong>Đáp án: B.</strong> 500 &lt; 576 (sm) nên lớp chưa áp dụng, cột về mặc định rộng 100% ⇒ xếp chồng. Chọn A là nhầm <code>sm</code> thành "cho màn nhỏ".</li>
<li><strong>Câu 3.</strong> Để nút hamburger của navbar mở được menu ở Bootstrap 5 cần gì? <br>A. <code>data-toggle="collapse"</code> và chỉ cần CSS &nbsp; B. <code>data-bs-toggle="collapse"</code> và tệp JS bundle &nbsp; C. chỉ cần class <code>navbar-toggler</code> &nbsp; D. <code>onclick</code> tự viết bắt buộc.<br><strong>Đáp án: B.</strong> Tiền tố <code>bs</code> thuộc Bootstrap 5, và hành vi bật/tắt do JS đảm nhiệm. A là cú pháp Bootstrap 4; C thiếu JS.</li>
<li><strong>Câu 4.</strong> Lớp nào đẩy một phần tử sang lề phải của flex container, ở Bootstrap 5? <br>A. <code>ml-auto</code> &nbsp; B. <code>ms-auto</code> &nbsp; C. <code>float-right</code> &nbsp; D. <code>pull-right</code>.<br><strong>Đáp án: B.</strong> <code>ms-auto</code> = margin-start auto (chữ từ trái sang phải thì đẩy sang phải). A, C, D là tên của phiên bản cũ.</li>
<li><strong>Câu 5.</strong> Muốn CSS riêng ghi đè được Bootstrap, đặt tệp ở đâu? <br>A. trước thẻ link Bootstrap &nbsp; B. sau thẻ link Bootstrap &nbsp; C. không quan trọng &nbsp; D. phải sửa tệp Bootstrap.<br><strong>Đáp án: B.</strong> Cùng độ ưu tiên thì luật nạp sau thắng (bài 2.6).</li>
</ol>
<p>Dạng PE có thể gặp (chuẩn bị cho, mình không khẳng định đề luôn có): dựng trang có thanh menu, vài thẻ và một form, bố cục co lại 1 cột trên màn hình nhỏ; thường tính điểm theo bố cục đúng, form đủ ô, và responsive. Nếu đề cho dùng Bootstrap thì mở sẵn trang tài liệu và chép cấu trúc; nếu đề nói dùng CSS thuần thì dùng media query bài 4.2.</p>
<p><strong>Bẫy hay sai trong phòng thi:</strong> nhầm "từ md trở lên" với "chỉ md"; quên <code>row</code> giữa <code>container</code> và <code>col</code>; dùng tên class của Bootstrap 4; quên thẻ viewport; nhúng CSS mà quên JS cho menu.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Cài bằng npm, không dán CDN</strong> khi làm sản phẩm: phiên bản được ghim trong <code>package.json</code>/lockfile, build lại giống nhau trên mọi máy, và không phụ thuộc máy chủ bên ngoài lúc người dùng truy cập.</li>
<li><strong>Theme của công ty</strong> thường được đặt qua biến Sass hoặc biến CSS ở một chỗ duy nhất, các nhóm khác dùng lại để mọi sản phẩm cùng bộ nhận diện.</li>
<li><strong>Trang quản trị (admin, dashboard)</strong> hay dựng bằng framework có sẵn vì giao diện không cần độc đáo mà cần nhanh. Khi OJT bạn rất có thể gặp mã cũ dùng Bootstrap phiên bản thấp hơn: việc đầu tiên là xem phiên bản đang dùng rồi mới sửa class.</li>
<li><strong>Đừng trộn hai framework</strong> (Bootstrap + Tailwind) trong cùng một trang: tên và reset chồng chéo gây lỗi khó tìm.</li>
<li>Kiểm trên điện thoại thật và bằng Lighthouse (bài 4.5) vì framework không tự đảm bảo tương phản màu và trợ năng.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>"Lưới 12 cột của Bootstrap hoạt động thế nào?"</strong> — Trả lời: <code>container</code> giới hạn bề rộng, <code>row</code> là hàng Flexbox, <code>col-*</code> chiếm tối đa 12 phần; quá 12 thì xuống hàng; tiền tố breakpoint là <code>min-width</code>, mobile-first, nên <code>col-md-6</code> nghĩa là từ 768px trở lên.</li>
<li><strong>"Bootstrap khác Tailwind chỗ nào?"</strong> — Bootstrap có component dựng sẵn và JS đi kèm, dễ ra giao diện giống nhau nếu không tuỳ biến; Tailwind gồm utility nhỏ ghép trong HTML, cần build, không có component, nên tự do hơn nhưng HTML dài hơn. Lựa chọn theo dự án và đội.</li>
<li><strong>"Làm sao để trang Bootstrap không giống mọi trang khác?"</strong> — Đổi biến CSS/Sass (màu, phông, bo góc), thêm class riêng, nạp CSS riêng sau Bootstrap và không sửa tệp gốc.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo thư mục <code>clb</code>, tệp <code>index.html</code> chép từ trang mẫu <code>07-trang-hoan-chinh.html</code> (hoặc tự gõ từ <code>01</code>). Mở bằng trình duyệt có mạng.</li>
<li>Mở Device toolbar (Ctrl+Shift+M) và kiểm 360px, 768px, 1200px: ghi vào giấy mỗi mốc có mấy thẻ một hàng.</li>
<li>Đổi tên CLB, 3 hoạt động và màu chính bằng cách thêm tệp <code>tuy-bien.css</code> nạp sau Bootstrap.</li>
<li>Chạy <code>node chay/wed201c-d4-4-bootstrap/11-kiem-trang.mjs</code> (sửa tên tệp trong chương trình trỏ về trang của bạn) hoặc kiểm bằng mắt: có viewport, link CSS, script bundle, không có class kiểu Bootstrap 4.</li>
<li>Chụp màn hình trang trên 360px và trên 1200px để bỏ vào mốc dự án sau này.</li>
</ol>
<p><strong>Đạt khi:</strong> ở 360px thẻ xếp 1 cột, nút hamburger bấm mở được menu; ở 1200px menu nằm ngang và thẻ xếp 3 cột (ở lg trở lên); không có chữ "không tìm thấy" trong tab Network cho hai tệp Bootstrap.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">CSS framework (bộ khung CSS)</span><span class="v">Tệp CSS (+JS) viết sẵn các class cho bố cục và thành phần.</span></div>
<div class="kv"><span class="k">CDN (mạng phân phối nội dung)</span><span class="v">Hệ máy chủ nhiều nơi gửi tệp tĩnh từ chỗ gần người dùng.</span></div>
<div class="kv"><span class="k">container / row / col (hộp chứa / hàng / cột)</span><span class="v">Ba lớp lồng nhau của lưới 12 cột.</span></div>
<div class="kv"><span class="k">breakpoint (mốc đổi bố cục)</span><span class="v">Bề rộng màn hình tại đó bố cục thay đổi: sm 576, md 768, lg 992, xl 1200, xxl 1400.</span></div>
<div class="kv"><span class="k">gutter (rãnh giữa cột)</span><span class="v">Khoảng cách giữa các cột, mặc định 1.5rem.</span></div>
<div class="kv"><span class="k">component (thành phần)</span><span class="v">Khối giao diện dựng sẵn: navbar, card, button, form…</span></div>
<div class="kv"><span class="k">utility class (lớp tiện ích)</span><span class="v">Class làm đúng một việc nhỏ, như <code>mt-3</code>, <code>d-none</code>.</span></div>
<div class="kv"><span class="k">SRI (kiểm toàn vẹn tệp ngoài)</span><span class="v">Thuộc tính <code>integrity</code> để trình duyệt từ chối tệp bị sửa.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Bootstrap là CSS bạn đã học được đóng gói sẵn; nhúng bằng một thẻ link CSS ở head và một script bundle trước thẻ đóng body, kèm thẻ viewport.</li>
<li>Lưới: <code>container &gt; row &gt; col</code>, 12 cột, quá 12 xuống hàng; tiền tố breakpoint là <code>min-width</code>, nên <code>col-md-6</code> nghĩa là "từ 768px trở lên".</li>
<li>Năm breakpoint: sm 576, md 768, lg 992, xl 1200, xxl 1400; container tối đa 540/720/960/1140/1320.</li>
<li>Component = class gốc + class biến thể; thành phần động cần JS bundle và <code>data-bs-*</code>; ví dụ cũ của Bootstrap 3/4 dùng tên khác (<code>ml-</code>, <code>data-toggle</code>).</li>
<li>Utility nhỏ, nhớ quy tắc <code>{m|p}{phía}-{0..5}</code> và biến thể theo breakpoint; tuỳ biến bằng CSS riêng nạp sau, biến <code>--bs-*</code>, hoặc Sass; không sửa tệp gốc.</li>
<li>Chọn Bootstrap, Tailwind hay tự viết là đánh đổi tốc độ, thành phần có sẵn và quyền kiểm soát; script CDN bên thứ ba cần ghim phiên bản và SRI.</li>
</ul>
<p>Bài trước: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">4.3</a>. Bài kế tiếp: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-5-thu-nghiem-kiem-tra">4.5 — Thử nghiệm: kiểm trên thiết bị, hiệu năng và kiểm toán trợ năng</a>.</p>

<a class="link-card" href="https://getbootstrap.com/docs/5.3/layout/grid/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Bootstrap 5.3 — Grid system</span><span class="lc-sub">Tài liệu chính thức về container, row, col, gutter và các ví dụ chạy được.</span></span>
</a>
<a class="link-card" href="https://getbootstrap.com/docs/5.3/layout/breakpoints/" target="_blank" rel="noopener">
  <span class="lc-ico">📱</span>
  <span class="lc-body"><span class="lc-title">Bootstrap 5.3 — Breakpoints</span><span class="lc-sub">Bảng mốc sm/md/lg/xl/xxl và cách media query được dùng.</span></span>
</a>
<a class="link-card" href="https://getbootstrap.com/docs/5.3/getting-started/introduction/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Bootstrap 5.3 — Bắt đầu nhanh (có sẵn thẻ CDN kèm SRI)</span><span class="lc-sub">Chép đúng hai thẻ link/script có mã băm integrity từ trang chính thức.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">MDN — Subresource Integrity</span><span class="lc-sub">Vì sao và cách dùng thuộc tính integrity cho tệp tải từ CDN.</span></span>
</a>
<a class="link-card" href="https://www.coursera.org/learn/responsivedesign" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera — Advanced Styling with Responsive Design (MOOC 4)</span><span class="lc-sub">Khoá gốc của môn; Module 3 nói về dùng framework có sẵn.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/tailwind-css">
  <span class="lc-ico">🌬</span>
  <span class="lc-body"><span class="lc-title">Khoá Tailwind CSS (/courses)</span><span class="lc-sub">Muốn học sâu hướng utility-first như đã so sánh ở Phần 7.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/web-foundations/learn?lessonSlug=wf-3-5-responsive">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">web-foundations 3.5 — Thiết kế responsive</span><span class="lc-sub">Nền responsive bạn vừa dùng lại qua lưới Bootstrap, theo góc nhìn đi làm.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.5 — Experiment: testing on devices, performance and accessibility audits|||4.5 — Thử nghiệm: kiểm trên thiết bị, hiệu năng và kiểm toán trợ năng",
      slug: "wed201c-d4-5-thu-nghiem-kiem-tra",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Kiểm trang trên nhiều trình duyệt và máy thật, đọc Lighthouse, nén ảnh và lazy loading, sửa ba lỗi responsive hay gặp, có số đo thật từ Chrome.",
      content: `
<div class="ml-en">
<span class="eyebrow">WED201c · Chapter 4 · Lesson 4.5 · MOOC 4 (session 8–9, CLO4)</span>
<h2>A page that looks good on your machine is not finished: measure with real devices, Lighthouse and the three classic responsive bugs</h2>
<p class="lead">The previous four lessons taught you to <em>build</em> a responsive page. This lesson teaches you to <strong>test and measure</strong> it: open it in several browsers and devices, run <strong>Lighthouse</strong> (Google's page-scoring tool built into Chrome) across Performance, Accessibility, Best Practices and SEO, compress images and use <strong>lazy loading</strong>, and fix the three most common bugs: horizontal overflow, text that is too small, and buttons that are too close. By the end you have a "measure → fix → measure again" routine for your SWP391 project and for your OJT.</p>
<p>This lesson matches <strong>MOOC 4 (Advanced Styling with Responsive Design), session 8–9 on FLM, CLO4</strong>: testing a page on many screens and polishing it before you hand it in. The accessibility part relates to <strong>MOOC 1, module 3, session 3</strong>. I could not check each MOOC video, so treat this as the closest match, not a video-by-video map. It builds on <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">lesson 4.2</a> (viewport, media queries, device mode), <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">lesson 4.3</a> (fluid images, <code>srcset</code>, <code>rem</code> text) and <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">lesson 1.8</a> (accessibility, WCAG). I do not copy those lessons; I recall only what is needed and move on.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Part 1</span><span class="lz-t">Where to test</span><span class="lz-d">Which browsers, which devices, emulator or real phone.</span></div>
  <div class="lz-step"><span class="lz-k">Part 2</span><span class="lz-t">Three classic bugs</span><span class="lz-d">Overflow, tiny text, cramped buttons: find and fix.</span></div>
  <div class="lz-step"><span class="lz-k">Part 3</span><span class="lz-t">Lighthouse</span><span class="lz-d">Four categories, reading the report, manual accessibility checks.</span></div>
  <div class="lz-step"><span class="lz-k">Part 4–5</span><span class="lz-t">Images &amp; performance</span><span class="lz-d">Compress images, lazy loading, other ways to slim a page.</span></div>
  <div class="lz-step"><span class="lz-k">Part 6</span><span class="lz-t">The routine</span><span class="lz-d">Measure → change one thing → measure again → keep a log.</span></div>
</div>

<h3>Part 1 — Where to test: every browser and device is a different "person trying on the clothes"</h3>
<p><strong>Analogy:</strong> a tailor does not test a shirt on one model only. A shirt that fits a 1.80 m person may not fit someone 1.55 m. Web pages are the same: you code on a big-screen Chrome laptop, but visitors may use iPhone Safari, an older Android phone or Firefox on a laptop. Each may show the page slightly differently.</p>
<p><strong>Why do they differ?</strong> Each browser has an <strong>engine</strong> (the part that reads HTML/CSS and paints the screen): Chrome and Edge use <strong>Blink</strong>, Firefox uses <strong>Gecko</strong>, Safari uses <strong>WebKit</strong>. They all follow the standards, but ship new features at different times and sometimes read a detail differently. So a new CSS feature can work in Chrome and not yet in Safari.</p>
<p><strong>How to check whether a feature works elsewhere:</strong> open the feature's MDN page and scroll to <strong>Browser compatibility</strong>. The table tells you which browsers support it, from which version. Do this <em>before</em> using a new property.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Real users</span><span class="lz-v">Costliest and most real: ask friends to try it and watch where they tap wrong.</span></div>
  <div class="lz-layer"><span class="lz-k">A real phone</span><span class="lz-v">Real touch, real CPU/network, real address bar, real fonts.</span></div>
  <div class="lz-layer"><span class="lz-k">Lighthouse + checking tools</span><span class="lz-v">Automatic scoring and a list of problems in tens of seconds.</span></div>
  <div class="lz-layer"><span class="lz-k">DevTools device mode</span><span class="lz-v">Cheapest and fastest: simulates screen size, touch, slow network.</span></div>
</div>
<p>Go <strong>bottom to top</strong>: cheap and fast first, expensive and real later. Do not stop at the bottom layer.</p>

<p><strong>How is an emulator different from a real phone?</strong> Device mode (see <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">lesson 4.2</a>) only changes the frame size and pixel ratio, fakes "touch" and can slow the network. It <em>still runs Chrome's engine on your laptop</em>.</p>
<table><thead><tr><th>What you need to check</th><th>Visible in device mode?</th><th>Only on a real device</th></tr></thead><tbody>
<tr><td>Layout at 360px, 768px, 1280px</td><td>Yes</td><td>—</td></tr>
<tr><td>The page in Safari/Firefox</td><td>No (it is still Chrome)</td><td>Open it in that exact browser</td></tr>
<tr><td>Whether a finger hits or misses a button</td><td>Only roughly simulated</td><td>A real finger; hands differ</td></tr>
<tr><td>The address bar shrinking and changing the screen height</td><td>Not like the real thing</td><td>Scroll on a real phone</td></tr>
<tr><td>How slow a weak phone really is</td><td>Only artificial slowdown</td><td>Real CPU and RAM of a cheap phone</td></tr>
<tr><td>The on-screen keyboard covering an input</td><td>No</td><td>Tap an input on a real phone</td></tr>
</tbody></table>

<p><strong>Open your page on a real phone:</strong> (1) Serve the page with Live Server or any static server on your laptop. (2) Put the phone and laptop on the <strong>same Wi-Fi</strong>. (3) Find the laptop's local IP address (Mac: <code>ipconfig getifaddr en0</code>; Windows: <code>ipconfig</code>, the IPv4 line). (4) On the phone, type <code>http://&lt;laptop-IP&gt;:&lt;port&gt;/</code>. If it does not load, the laptop's firewall is usually blocking that port.</p>
<p><strong>Remote debugging:</strong> for an Android phone on a USB cable, open <code>chrome://inspect</code> on the laptop to get DevTools for the page running in the phone's Chrome. For an iPhone, turn on <strong>Web Inspector</strong> in Settings → Safari → Advanced, connect the cable to a Mac, then use Safari's <strong>Develop</strong> menu on the Mac. The exact steps change by version, so follow the official Chrome and Apple documentation.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "It looks fine in device mode, so I'm done".</strong> Device mode is Chrome pretending to be a phone, not a phone. A bug that only shows on Safari or on a weak device will not appear. Keep a <strong>minimum test table</strong> (see Part 6) and open the page on at least one real phone before you hand in.</p></div>

<h3>Part 2 — Three classic responsive bugs: find them by measuring, fix them in a few lines</h3>
<p>I wrote a page that is <em>deliberately broken</em> (<code>01-trang-loi.html</code>) and a fixed version (<code>02-trang-sua.html</code>). Same content: a club recruitment page. The broken one has the bugs new students meet most. I asked Chrome to measure both at <strong>360px</strong> (a small phone).</p>
<pre><code class="language-css"><span class="tok-comment">/* 01-trang-loi.html: the lines that cause the bugs */</span>
.banner { width: 600px; }                 <span class="tok-comment">/* fixed 600px: overflows a 360px screen */</span>
nav a   { padding: 2px 3px; font-size: 12px; }   <span class="tok-comment">/* tiny links, close together */</span>
p       { font-size: 11px; color: #888; } <span class="tok-comment">/* small text + pale grey on white */</span>
table   { width: 520px; }                 <span class="tok-comment">/* hard-coded table width */</span>
.x      { width: 18px; height: 18px; margin-left: 3px; }  <span class="tok-comment">/* tiny icon buttons packed together */</span></code></pre>
<pre><code class="language-bash">node 20-do-loi.mjs</code></pre>
<div class="out">## 01-trang-loi.html
viewport 360 | cuộn ngang: CÓ | scrollWidth 1600
phần tử vượt mép phải: div.banner (phải=620), img (phải=1600), table (phải=530)
chữ nhỏ nhất: 11px (p)
  chạm a Trang chủ: 60x18 -&gt; dưới 24x24, nhưng đạt nhờ ngoại lệ khoảng cách
  chạm a Sự kiện: 47x18 -&gt; dưới 24x24, nhưng đạt nhờ ngoại lệ khoảng cách
  chạm a Dự án: 39x18 -&gt; dưới 24x24, nhưng đạt nhờ ngoại lệ khoảng cách
  chạm a Liên hệ: 45x18 -&gt; dưới 24x24, nhưng đạt nhờ ngoại lệ khoảng cách
  chạm input text: 153x21 -&gt; dưới 24x24, nhưng đạt nhờ ngoại lệ khoảng cách
  chạm button submit: 18x18 -&gt; DƯỚI 24x24 và các vòng 24px chạm nhau/chạm nút khác (RỚT)
  chạm button submit: 18x18 -&gt; DƯỚI 24x24 và các vòng 24px chạm nhau/chạm nút khác (RỚT)
  chạm button submit: 18x18 -&gt; DƯỚI 24x24 và các vòng 24px chạm nhau/chạm nút khác (RỚT)

## 02-trang-sua.html
viewport 360 | cuộn ngang: không | scrollWidth 360
phần tử vượt mép phải: không có
chữ nhỏ nhất: 16px (header)
  chạm a Trang chủ: 103x48 -&gt; từ 44x44 (tốt cho ngón tay)
  chạm a Sự kiện: 87x48 -&gt; từ 44x44 (tốt cho ngón tay)
  chạm a Dự án: 77x48 -&gt; từ 44x44 (tốt cho ngón tay)
  chạm a Liên hệ: 85x48 -&gt; từ 44x44 (tốt cho ngón tay)
  chạm input email: 174x44 -&gt; từ 44x44 (tốt cho ngón tay)
  chạm button ♥: 44x44 -&gt; từ 44x44 (tốt cho ngón tay)
  chạm button ↗: 44x44 -&gt; từ 44x44 (tốt cho ngón tay)
  chạm button ×: 44x44 -&gt; từ 44x44 (tốt cho ngón tay)</div>
<p><em>Reading it</em> (the output is in Vietnamese: "cuộn ngang" = horizontal scroll, "vượt mép phải" = past the right edge, "chữ nhỏ nhất" = smallest text, "chạm" = tap target). Broken page: <code>scrollWidth 1600</code> while the screen is only 360 ⇒ horizontal scroll. Three culprits: <code>div.banner</code>, <code>img</code> (a 1600px image), <code>table</code>. Smallest text is 11px. Three 18×18 icon buttons packed together FAIL ("RỚT"). Fixed page: no horizontal scroll, smallest text 16px, every tap target 44×44 or bigger.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Is there a horizontal scrollbar?</div><div class="lz-nsub">Yes ⇒ bug A (overflow). Find the element wider than the screen.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Do you squint or zoom to read?</div><div class="lz-nsub">Yes ⇒ bug B (tiny, pale text). Switch to rem and raise the contrast.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Do you miss, or hit the neighbouring button?</div><div class="lz-nsub">Yes ⇒ bug C (small, cramped buttons). Enlarge the tap area and spacing.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Does the page jump when images load, or load slowly?</div><div class="lz-nsub">Yes ⇒ image bugs (missing width/height, huge files): Part 4.</div></div></div>
</div>

<h4>Bug A — Horizontal overflow: an unwanted sideways scroll</h4>
<p><strong>Analogy:</strong> pushing a 2-metre table into a 1-metre lift. The extra sticks out. On a phone, the part that "sticks out" becomes an annoying horizontal scrollbar.</p>
<p><strong>Common causes:</strong> (1) a fixed <code>width</code> in px (like <code>.banner { width: 600px }</code>); (2) an image larger than its box (see <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">lesson 4.3</a>); (3) a wide table; (4) a long string with no spaces, such as a long URL; (5) using <code>100vw</code> for width: <code>vw</code> counts the width of the vertical scrollbar too, so where a scrollbar takes space, <code>100vw</code> is wider than the real area and causes overflow; (6) elements placed with <code>position: absolute</code> or negative <code>margin</code>.</p>
<p><strong>How to find the culprit:</strong> paste this into the DevTools <strong>Console</strong> tab; it lists the <em>outermost</em> elements that pass the right edge of the screen (the extra filter skips an element whose parent also overflows; without it you would also get a long list of table children such as TBODY, TR, TD):</p>
<pre><code class="language-javascript">const tran = (e) =&gt; e.getBoundingClientRect().right &gt; innerWidth;
[...document.body.querySelectorAll('*')]
  .filter((e) =&gt; tran(e) &amp;&amp; !(e.parentElement !== document.body &amp;&amp; tran(e.parentElement)))
  .forEach((e) =&gt; console.log(e.tagName, e.className, Math.round(e.getBoundingClientRect().right)));</code></pre>
<p>A second way: temporarily add <code>* { outline: 1px solid red; }</code> to your CSS and look for a red box that runs off the screen; remember to delete the line afterwards.</p>
<p><strong>How to fix:</strong> replace a hard <code>width</code> with <code>max-width</code> (or let the box stretch); images get <code>max-width: 100%; height: auto</code>; wrap a table in a box with <code>overflow-x: auto</code> so only the <em>table</em> scrolls, not the whole page; long strings get <code>overflow-wrap: anywhere</code>. The fixed page uses the first three.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — hiding the horizontal scrollbar with <code>overflow-x: hidden</code> on body.</strong> The scrollbar disappears but the overflow is still there: content on the right is cut off and users cannot read it. It can also break <code>position: sticky</code>. Find the element that overflows and fix it at the source.</p></div>

<h4>Bug B — Text that is too small or too pale</h4>
<p><strong>Causes:</strong> <code>font-size: 11px</code>; px sizes ignore the text size the user chose in the browser (see <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-8-don-vi-mau-nen">lesson 2.8</a>); pale grey text on a white background.</p>
<p><strong>How to fix:</strong> use <code>rem</code> for content text and keep paragraph text at <code>1rem</code> (usually 16px) or larger. An <code>input</code> should have a <code>font-size</code> of at least 16px: on iPhone Safari, an input with text smaller than 16px makes the page zoom in when you tap it, which is irritating. And <strong>do not block zooming</strong>: <code>user-scalable=no</code> or <code>maximum-scale=1</code> in the viewport tag is an accessibility bug, because people with weak eyesight need to zoom; Lighthouse reports it.</p>
<p><strong>Colour contrast.</strong> Pale text is as hard to read as tiny text. WCAG requires a contrast ratio between text colour and background colour of at least <strong>4.5 : 1</strong> for normal text and <strong>3 : 1</strong> for large text (about 24px or more, or 18.66px or more if bold). I wrote a function that computes the ratio with the exact WCAG formula:</p>
<pre><code class="language-javascript">export function sang(hex) {                       <span class="tok-comment">// relative luminance of #rrggbb</span>
  const k = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) =&gt; parseInt(k.slice(i, i + 2), 16) / 255)
    .map((c) =&gt; (c &lt;= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function tiSo(a, b) {
  const [l1, l2] = [sang(a), sang(b)].sort((x, y) =&gt; y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}</code></pre>
<pre><code class="language-bash">node 21-tuong-phan.mjs</code></pre>
<div class="out">chữ xám #888888 trên nền trắng           tỉ số  3.54 : 1   cần ≥ 4.5   =&gt; RỚT
chữ xám #767676 trên nền trắng           tỉ số  4.54 : 1   cần ≥ 4.5   =&gt; ĐẠT
chữ #333333 trên nền trắng               tỉ số 12.63 : 1   cần ≥ 4.5   =&gt; ĐẠT
chữ trắng trên nền xanh #0a7a4b          tỉ số  5.39 : 1   cần ≥ 4.5   =&gt; ĐẠT
chữ trắng trên nền cam #ff8800           tỉ số  2.39 : 1   cần ≥ 4.5   =&gt; RỚT
chữ trắng trên cam #ff8800 (chữ LỚN)     tỉ số  2.39 : 1   cần ≥ 3   =&gt; RỚT
liên kết #06c trên trắng                 tỉ số  5.57 : 1   cần ≥ 4.5   =&gt; ĐẠT</div>
<p><em>Reading it</em> ("tỉ số" = ratio, "cần" = needed, "ĐẠT" = pass, "RỚT" = fail): grey <code>#888888</code> on white is only 3.54 : 1, so it FAILS for normal text (my broken page uses exactly this colour). A slightly darker <code>#767676</code> PASSES (4.54). White text on orange <code>#ff8800</code> fails even as large text: orange buttons with white text are very common in student projects and very often fail. This is why Lighthouse so often reports "contrast".</p>

<h4>Bug C — Buttons too small and too close</h4>
<p><strong>Analogy:</strong> a phone keyboard has tiny keys and you mistype all the time. A finger is much bigger than a mouse pointer, so buttons on a phone must be roomier than on a desktop.</p>
<p><strong>Rules with numbers:</strong> WCAG 2.2 has <strong>2.5.8 Target Size (Minimum)</strong>, level AA: a tap target should be at least <strong>24×24 CSS pixels</strong>. A smaller target is still allowed if it has enough <em>spacing</em> (a 24px-diameter circle centred on the target must not touch another target). <strong>2.5.5 Target Size (Enhanced)</strong>, level AAA, asks for <strong>44×44</strong>. Apple's and Google's design guidance also suggests sizes close to this, so many teams adopt 44px as an internal standard.</p>
<p>Look back at the measurements: the four menu links on the broken page are 18px tall (under 24) but <em>still pass</em> through the spacing exception, because their centres are far apart. That only means "not below the minimum", not "easy to tap". The three 18×18 icon buttons 3px apart genuinely FAIL. The fix on the fixed page:</p>
<pre><code class="language-css">nav { display: flex; flex-wrap: wrap; gap: .5rem; }          <span class="tok-comment">/* space between links */</span>
nav a { padding: .75rem 1rem; min-height: 44px; box-sizing: border-box; }
.x { width: 44px; height: 44px; margin-left: 1rem; }          <span class="tok-comment">/* icon buttons big enough */</span></code></pre>
<p>An icon-only button also needs an <code>aria-label</code> (a name for screen readers), for example <code>&lt;button aria-label="Close notice"&gt;×&lt;/button&gt;</code>; otherwise a screen reader user only hears "button" and cannot tell what it does.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — testing buttons by only shrinking the browser on a laptop.</strong> A mouse is pixel-precise, so tiny buttons "still work". Measure the real size (DevTools: select the element and read its width × height) or use a real finger on a phone.</p></div>

<h4>Other common bugs</h4>
<table><thead><tr><th>Bug</th><th>Where you see it</th><th>Fix</th></tr></thead><tbody>
<tr><td>Missing <code>meta viewport</code></td><td>The phone shows the page like a tiny shrunken desktop</td><td>Add <code>&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;</code> (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">lesson 4.2</a>)</td></tr>
<tr><td>Image without <code>width</code>/<code>height</code></td><td>Text jumps down when the image loads (layout shift)</td><td>Put the native pixel size in the <code>img</code> tag</td></tr>
<tr><td>Menu that only opens on <code>:hover</code></td><td>A touch screen has no "hover"</td><td>Open on tap; keep it usable by keyboard</td></tr>
<tr><td><code>100vh</code> for a full-screen block</td><td>On a phone, content is hidden behind the address bar</td><td>Use <code>dvh</code> (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">lesson 4.3</a>)</td></tr>
<tr><td>Tested only in portrait</td><td>Rotated, a fixed header takes half the screen</td><td>Test landscape too; do not pin tall elements</td></tr>
<tr><td>Never tried 200% zoom</td><td>Text overlaps, buttons vanish</td><td>Use relative units and allow wrapping</td></tr>
</tbody></table>

<h3>Part 3 — Lighthouse: a general health check for your page</h3>
<p><strong>Lighthouse</strong> is an open-source Google tool built into Chrome DevTools (the <strong>Lighthouse</strong> tab). It opens your page, measures it, and returns a <strong>score from 0 to 100</strong> for four categories, plus a list of <em>things to fix</em>. Like a general health check: the doctor gives each reading and tells you what to do.</p>
<table><thead><tr><th>Category</th><th>It asks</th><th>Typical findings</th></tr></thead><tbody>
<tr><td><strong>Performance</strong></td><td>Does the page load and show quickly, and not jump around?</td><td>Heavy images, images without declared size, render-blocking scripts</td></tr>
<tr><td><strong>Accessibility</strong></td><td>Can people with disabilities, keyboard users and screen reader users use it?</td><td>Missing <code>alt</code>, missing <code>label</code>, low contrast, buttons with no name, missing <code>lang</code></td></tr>
<tr><td><strong>Best Practices</strong></td><td>Does the page follow safe, standard practice?</td><td>No HTTPS, errors in the Console, missing doctype, distorted image ratio</td></tr>
<tr><td><strong>SEO</strong> (search engine optimisation)</td><td>Can a search engine read and understand the page?</td><td>Missing <code>&lt;title&gt;</code>, missing meta description, unusable links, missing viewport</td></tr>
</tbody></table>
<p>Score colours: <strong>90–100 green</strong> (good), <strong>50–89 orange</strong> (needs improvement), <strong>0–49 red</strong> (poor). These are the bands Lighthouse uses.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Load the page</span><span class="lz-d">Lighthouse opens the page in a clean Chrome and simulates a slow network and CPU (if you pick Mobile).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Record numbers</span><span class="lz-d">When the first content appears, the biggest image, layout jumps, time the page is "frozen"…</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Run the audits</span><span class="lz-d">Each audit checks one thing: is there alt? is the contrast enough?</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Report</span><span class="lz-d">A 0–100 score, a to-do list, explanations and links to read more.</span></div>
</div>

<p><strong>The Performance numbers.</strong> The performance score is calculated from several measurements, including <strong>FCP</strong> (First Contentful Paint, when the browser paints the first content), <strong>LCP</strong> (Largest Contentful Paint, when the biggest piece of content appears, usually a banner image or heading), <strong>TBT</strong> (Total Blocking Time, the total time the page is "frozen" and does not respond when you tap), <strong>CLS</strong> (Cumulative Layout Shift, how much the layout jumps) and <strong>Speed Index</strong>. Among these, LCP, TBT and CLS affect the score most.</p>
<p><strong>Core Web Vitals</strong> (a set of page-experience metrics Google announced in 2020 and added to search ranking from 2021) now consist of <strong>LCP</strong>, <strong>INP</strong> (Interaction to Next Paint, the delay after you tap) and <strong>CLS</strong>. The "good" thresholds according to web.dev: LCP no more than <strong>2.5 seconds</strong>, INP no more than <strong>200 milliseconds</strong>, CLS no more than <strong>0.1</strong>. INP needs a real person tapping, so an automatic Lighthouse run uses TBT as a "stand-in gauge". This links to <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-nang-cao">lesson A.1</a>; the deeper lesson is <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-4-seo-hieu-nang">lesson 7.4</a>.</p>

<p><strong>I could not run Lighthouse in the environment where this lesson was written, so the lesson prints NO score.</strong> Your scores depend on your machine and network. Instead I wrote a "mini audit" in Node, <strong>not Lighthouse</strong>, that only reads HTML files and checks a few problems of the same kind, so you understand what Lighthouse is looking for:</p>
<pre><code class="language-bash">node 22-mini-kiem-toan.mjs</code></pre>
<div class="out">## 01-trang-loi.html =&gt; 10 lỗi
   [Trợ năng] &lt;html&gt; thiếu lang
   [Trợ năng] viewport chặn phóng to
   [SEO] thiếu &lt;title&gt;
   [SEO] thiếu meta description
   [Trợ năng] img #1 (anh/goc-1600.png) thiếu alt
   [Hiệu năng] img #1 (anh/goc-1600.png) thiếu width/height → dễ nhảy bố cục
   [Trợ năng] button #1 không có tên (không chữ, không aria-label)
   [Trợ năng] button #2 không có tên (không chữ, không aria-label)
   [Trợ năng] button #3 không có tên (không chữ, không aria-label)
   [Trợ năng] input #1 không có &lt;label&gt; gắn đúng
## 02-trang-sua.html =&gt; 0 lỗi</div>
<p><em>Reading it</em> ("lỗi" = errors, "Trợ năng" = accessibility, "Hiệu năng" = performance, "Thực hành tốt" = best practice): the broken page has 10 problems: missing <code>lang</code>, a viewport that blocks zoom, missing <code>&lt;title&gt;</code> and meta description, an image without <code>alt</code> and size, three unnamed buttons, an input with no <code>label</code>. The fixed page: 0 (among the things this small checker knows how to check; real Lighthouse checks much more).</p>

<p><strong>How to read a real Lighthouse report</strong> (section names can differ slightly between versions): each category has a score circle. Scroll down: <strong>Opportunities</strong> (things that would make the page faster, with an estimate of the saving), <strong>Diagnostics</strong> (extra information), <strong>Passed audits</strong> (checks already passed). Click a row to see the exact failing element and a link explaining it.</p>
<p><strong>Scores vary between runs.</strong> Running the same page twice can give slightly different Performance scores, because your network and CPU fluctuate. Run in an <strong>incognito window</strong> (browser extensions can skew the score), run a few times, and watch the <em>trend</em> before and after your fix. Do not chase 100 at any cost: a high score does not guarantee happy users.</p>
<p><strong>Lab data and field data.</strong> Lighthouse measures in a laboratory (<strong>lab data</strong>): one machine, one simulated network. Numbers from real users are called <strong>field data</strong> (Google collects them in the Chrome UX Report). Lab data helps you debug quickly; field data tells you how real people experience the page. You need both.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "Accessibility score 100 means the page is accessible".</strong> Automatic tools (Lighthouse uses the axe-core checker) catch only part of the problems. They do not know whether your <code>alt</code> text is meaningful, whether the Tab order is sensible, or whether a screen reader reads the page in a human way. Check by hand too (below).</p></div>

<p><strong>A 5-minute manual accessibility check:</strong> (1) Take your hand off the mouse and press <code>Tab</code> through the whole page: is the order sensible, and can you <em>see</em> which element has focus (see <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">lesson 1.8</a>)? (2) Zoom the page to 200%, then 400%: no content may be lost and there must be no sideways scroll (WCAG calls this <strong>Reflow</strong>: the page must collapse into one column). (3) Turn on a screen reader (Mac: VoiceOver with <code>Cmd</code>+<code>F5</code>; Windows: the free NVDA) and listen to a paragraph. (4) Imagine the colours turned off: is all the information still clear (do not signal errors with red alone)?</p>

<h3>Part 4 — Images: compress, resize, choose a format and load lazily</h3>
<p>Images are usually the <strong>heaviest</strong> part of a page. Slimming them is the cheapest way to speed a page up. There are four "levers": <strong>the right size</strong> (pixels), <strong>the right format</strong>, <strong>the right quality</strong> and <strong>the right time</strong> (lazy loading).</p>

<h4>Levers 1 and 3 — Right size, right quality: measured with real numbers</h4>
<p>I generated a 1600×1000 sample image and compressed it as JPEG at several qualities and sizes, then printed the <strong>real file sizes</strong>. Note: the sample is machine-generated, so the ratios for a <em>real photo</em> will differ; read the numbers as showing the trend, not as a fixed price list.</p>
<pre><code class="language-bash">node 10-nen-anh.mjs</code></pre>
<div class="out">PNG gốc 1600x1000           3578.8 KB
JPEG 1600 chất lượng 95      559.6 KB
JPEG 1600 chất lượng 80      397.3 KB
JPEG 1600 chất lượng 60      176.3 KB
JPEG 1200 chất lượng 80      152.0 KB
JPEG  800 chất lượng 80       52.9 KB
JPEG  400 chất lượng 80       11.0 KB

JPEG 1600 chất lượng 95    = 0.156 lần PNG gốc
JPEG 1600 chất lượng 80    = 0.111 lần PNG gốc
JPEG 1600 chất lượng 60    = 0.049 lần PNG gốc
JPEG 1200 chất lượng 80    = 0.042 lần PNG gốc
JPEG  800 chất lượng 80    = 0.015 lần PNG gốc
JPEG  400 chất lượng 80    = 0.003 lần PNG gốc</div>
<p><em>Reading it</em> ("chất lượng" = quality, "lần PNG gốc" = times the original PNG): (1) A photo kept as PNG is many times heavier than JPEG. (2) Lowering quality from 95 to 80 saves a lot; 80 to 60 saves more, but the picture starts to look worse, so 75–85 is the range commonly used for photos. (3) <strong>Pixel size matters even more than quality</strong>: at the same quality 80, the 800-wide image is only a few dozen KB against nearly 400 KB at 1600. Do not make a 360px phone download a 1600px image.</p>
<p><strong>Size rule:</strong> an image's width should be about <strong>1 to 2 times</strong> its displayed width on a normal screen, or <strong>displayed width × the screen's DPR</strong> (device pixel ratio, the number of physical pixels per CSS pixel) on a high-density screen, usually 2 to 3 times. Example: a 360px slot on a DPR 3 phone wants about 1080 pixels, so the 1200w image is a good pick. Use <code>srcset</code> so each screen receives the size it needs; <code>srcset</code>/<code>sizes</code>/<code>&lt;picture&gt;</code> were taught in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">lesson 4.3</a>, here I only measure the effect. The fixed page has a four-size <code>srcset</code>; I added up the "page weight" for a few screens (simulating the browser picking the smallest candidate that is wide enough):</p>
<pre><code class="language-bash">node 24-ngan-sach.mjs</code></pre>
<div class="out">01-trang-loi.html  (mọi màn hình đều tải PNG 1600)
   HTML      1.3 KB
   ảnh    3578.8 KB
   TỔNG   3580.1 KB

02-trang-sua.html  (màn 360px, DPR 1 → cần 360w → chọn 400w)
   HTML      2.3 KB
   ảnh      11.0 KB
   TỔNG     13.3 KB   = 0.004 lần trang lỗi

02-trang-sua.html  (màn 360px, DPR 3 → cần 1080w → chọn 1200w)
   HTML      2.3 KB
   ảnh     152.0 KB
   TỔNG    154.3 KB   = 0.043 lần trang lỗi

02-trang-sua.html  (màn 1280px, DPR 1 → cần 1280w → chọn 1600w)
   HTML      2.3 KB
   ảnh     397.3 KB
   TỔNG    399.6 KB   = 0.112 lần trang lỗi</div>
<p><em>Reading it</em> ("TỔNG" = total, "ảnh" = image, "màn" = screen, "chọn" = picks, "lần trang lỗi" = times the broken page): the broken page makes <em>every</em> device download a PNG of almost 3.5 MB. The fixed page: a 360px phone with a normal screen downloads about 13 KB, a Retina phone (DPR 3) gets the 1200 size, a laptop gets the 1600 size. Each user gets what they need.</p>

<h4>Lever 2 — The right format</h4>
<table><thead><tr><th>Format</th><th>Use for</th><th>Notes</th></tr></thead><tbody>
<tr><td><strong>JPEG</strong></td><td>Photos with many shades</td><td>Lossy compression (loses detail); pick quality 75–85</td></tr>
<tr><td><strong>PNG</strong></td><td>Screenshots, images with few colours, transparent backgrounds</td><td>Lossless; a photo saved as PNG is very heavy</td></tr>
<tr><td><strong>WebP</strong>, <strong>AVIF</strong></td><td>Photos and graphics, replacing JPEG/PNG</td><td>Usually lighter at similar quality; check the MDN compatibility table first; offer them with <code>&lt;picture&gt;</code> so there is a fallback image</td></tr>
<tr><td><strong>SVG</strong></td><td>Logos, icons, simple drawings</td><td>Vector: stays sharp when enlarged, usually very light</td></tr>
</tbody></table>
<p>Tools to compress: <strong>Squoosh</strong> (Google's web app: drag and drop, compare before/after), the <code>cwebp</code> command to produce WebP, and on a Mac the <code>sips</code> command. At work, builds usually compress automatically (for example the Node library <strong>sharp</strong>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Illustration only (not run in the lesson): resize to 800px wide, output WebP at quality 80</span>
import sharp from 'sharp';
await sharp('anh-goc.png').resize({ width: 800 }).webp({ quality: 80 }).toFile('anh-800.webp');</code></pre>

<h4>Lever 4 — The right time: lazy loading</h4>
<p><strong>Analogy:</strong> you do not put a 40-dish menu on the table at once. You order a dish, they bring that dish. <strong>Lazy loading</strong> works the same way: images far below do not need to load yet. When the user scrolls near, the browser loads them. The page opens faster and saves mobile data.</p>
<p>It takes one attribute: <code>loading="lazy"</code>.</p>
<pre><code class="language-html">&lt;!-- The image at the TOP (what the user sees at once): NOT lazy, load early --&gt;
&lt;img src="banner.jpg" width="1600" height="1000" fetchpriority="high" alt="Club meeting"&gt;

&lt;!-- An image below the first screen: lazy --&gt;
&lt;img src="thanh-vien-1.jpg" width="400" height="250" loading="lazy" alt="Lan presenting"&gt;</code></pre>
<ul>
<li><strong>Always keep <code>width</code>/<code>height</code>.</strong> A lazy image that has not loaded has no size yet; without these two numbers the page jumps hard when it appears.</li>
<li><strong>Never lazy-load the top image.</strong> A banner is often the LCP element; making it lazy <em>slows LCP down</em>. Lighthouse has a dedicated audit for this mistake. Instead you can add <code>fetchpriority="high"</code> (a hint telling the browser to fetch this image first; support depends on the browser, see MDN).</li>
<li>The browser decides <em>how far</em> ahead to start loading: it loads before the image enters the screen so you do not see an empty slot. That distance differs between browsers and network types.</li>
<li><code>loading="lazy"</code> also works on <code>&lt;iframe&gt;</code> (embedded video), but <em>not</em> on images set with CSS <code>background-image</code>.</li>
</ul>
<p><strong>Check it by eye (I could not measure it automatically):</strong> headless Chrome (running without a window) in the environment where this lesson was written does not apply lazy loading, so I have no measurement to print. It is easy for you to check: open <code>03-khong-lazy.html</code> and <code>04-co-lazy.html</code> (images are 4000px apart), open DevTools → <strong>Network</strong> → filter <strong>Img</strong>, reload, count the images loaded <em>immediately</em>; then scroll down and watch new rows appear. The page without lazy loads all 6; the page with lazy loads far fewer at first.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — putting <code>loading="lazy"</code> on every image, banner included.</strong> A delayed top image makes LCP slower, so the Performance score goes <em>down</em> instead of up. Rule: an image visible when the page opens loads at once; images further down are lazy.</p></div>

<h3>Part 5 — Performance beyond images: what Lighthouse says and what to do</h3>
<p>After images, Lighthouse reports often mention the items below. This lesson only lists them so you understand the advice; the deeper treatment is in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-4-seo-hieu-nang">lesson 7.4</a>.</p>
<table><thead><tr><th>Lighthouse says (gist)</th><th>It means</th><th>What to do</th></tr></thead><tbody>
<tr><td>Eliminate render-blocking resources</td><td>The browser must finish downloading this CSS/JS before it can paint the page</td><td>Add <code>defer</code> to <code>&lt;script&gt;</code>; load only the CSS you need</td></tr>
<tr><td>Reduce unused JavaScript/CSS</td><td>You download a whole library but use one corner</td><td>Drop extra libraries; load only what you need</td></tr>
<tr><td>Minify files</td><td>Code still has whitespace and comments</td><td>Let the build tool do it when you publish</td></tr>
<tr><td>Enable text compression (gzip/brotli)</td><td>The server sends HTML/CSS/JS uncompressed</td><td>Turn on compression on the server; nginx, for example, has a built-in setting for it</td></tr>
<tr><td>Serve with an efficient cache policy</td><td>Every revisit downloads unchanged files again</td><td>The server sends a suitable <code>Cache-Control</code> header</td></tr>
<tr><td>Fonts that block text or make it jump</td><td>Text waits for the font, or swaps and jumps</td><td>Fewer font families; use <code>font-display: swap</code></td></tr>
<tr><td>Reduce the impact of third-party code</td><td>Ad, chat and analytics scripts slow the page</td><td>Embed only when needed; load late; see the bad-actor section below</td></tr>
</tbody></table>
<p>For CLS (layout jumping), besides images without size there are: ads or embeds with no reserved space, and late-loading fonts that change the text shape. The general cure is to <strong>reserve space first</strong> for anything that will appear later.</p>

<h3>Part 6 — The testing routine: work like a scientist</h3>
<p>The word "experiment" in the lesson title means: <strong>do not fix by guessing, measure before and after</strong>.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Measure first</span><span class="lz-d">Run Lighthouse, note the scores and LCP/CLS/TBT.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Pick one problem</span><span class="lz-d">The worst finding in the report, e.g. a 3 MB banner image.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Change one thing</span><span class="lz-d">Only one change, so you know what worked.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Measure again</span><span class="lz-d">Same machine, same method, incognito, a few runs.</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Log it</span><span class="lz-d">Before/after, what you changed, the conclusion. Repeat.</span></div>
</div>
<p><strong>A minimum test table</strong> before you submit a project:</p>
<table><thead><tr><th>Browser / device</th><th>Suggested screen size</th><th>What to check</th></tr></thead><tbody>
<tr><td>Chrome on a laptop</td><td>1280px</td><td>Standard layout, Lighthouse, no red in the Console</td></tr>
<tr><td>Chrome device mode</td><td>360px (portrait), 768px</td><td>No sideways scroll, buttons big enough</td></tr>
<tr><td>Firefox</td><td>1280px, 360px</td><td>Does the CSS differ?</td></tr>
<tr><td>Safari (Mac, or an iPhone if you have one)</td><td>a small iPhone</td><td>Inputs zooming on tap, the address bar resizing</td></tr>
<tr><td>A real Android phone</td><td>real screen</td><td>Real tapping feel, real speed</td></tr>
<tr><td>200% zoom + keyboard</td><td>—</td><td>Reflow and Tab order</td></tr>
</tbody></table>
<p><strong>Log template:</strong> <em>Date — device/browser — Lighthouse (Performance/Accessibility/Best Practices/SEO) — problem — change — result after — what remains.</em></p>

<h3>Run it step by step</h3>
<p>Do this on Mac or Windows with VS Code and Chrome. All sample files are in the lesson's <code>chay/wed201c-d4-5-thu-nghiem-kiem-tra/</code> folder (including the <code>anh/</code> folder).</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Open the broken page and look</div><div class="lz-nsub">Open <code>01-trang-loi.html</code> with Live Server. F12 → turn on device mode (<code>Ctrl/Cmd</code>+<code>Shift</code>+<code>M</code>), pick 360px. You see: a horizontal scrollbar, tiny text, an oversized image.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Find the culprits in the Console</div><div class="lz-nsub">Paste the snippet from Part 2 into the Console tab. Look at the outermost tags: <code>DIV banner</code>, <code>IMG</code>, <code>TABLE</code>, each with a "right" value above 360. They are the ones causing the overflow.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Run Lighthouse on the broken page</div><div class="lz-nsub">DevTools → Lighthouse tab (if you cannot see it, click the <code>»</code>) → choose Mobile, tick all four categories → <em>Analyze page load</em>. You see: four score circles and a list of problems; look for the ones that match <code>22-mini-kiem-toan.mjs</code> (missing alt, missing title…). <strong>Write down your scores.</strong></div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Look at the Network tab</div><div class="lz-nsub">Network tab → reload (<code>Ctrl/Cmd</code>+<code>R</code>). You see: <code>goc-1600.png</code> is the heaviest; note its Size column value.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Open the fixed page and compare</div><div class="lz-nsub">Open <code>02-trang-sua.html</code>, device mode 360px: no sideways scroll. Run Lighthouse again, note the scores, compare with step 3. Network: much lighter image.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Try lazy loading</div><div class="lz-nsub">Open <code>03-khong-lazy.html</code> then <code>04-co-lazy.html</code>, Network → Img, reload, count images loaded at once; then scroll down and watch new rows. If both pages still load everything, increase the spacing (change <code>4000px</code> to a bigger number).</div></div></div>
  <div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Run the Node files</div><div class="lz-nsub">Run <code>node 21-tuong-phan.mjs</code> and <code>node 22-mini-kiem-toan.mjs</code>; change the text colour a few times and watch the contrast ratio change.</div></div></div>
  <div class="lz-node"><span class="lz-badge">8</span><div class="lz-nbody"><div class="lz-ntitle">Lighthouse from the command line (optional)</div><div class="lz-nsub">Run the command below on your machine (needs a network). The lesson prints no result because the scores depend on your machine.</div></div></div>
</div>
<pre><code class="language-bash"><span class="tok-comment"># Needs Node. The first time, npx asks to install lighthouse. The page must be running at the address below.</span>
npx lighthouse http://localhost:5500/02-trang-sua.html --view &#92;
  --only-categories=performance,accessibility,best-practices,seo</code></pre>
<p>The trailing <code>&#92;</code> is the line-continuation mark in a Mac terminal. In Windows PowerShell use the <code>&#96;</code> character instead, or type the whole command on one line.</p>

<h3>Bad actors and real incidents</h3>
<ul>
<li><strong>Accessibility lawsuit (2019).</strong> In <em>Robles v. Domino's Pizza</em> in the United States, a blind customer argued that the chain's website and app could not be used with a screen reader, so he could not order. The Ninth Circuit Court of Appeals ruled on the case in 2019 and the US Supreme Court declined to review it the same year, so the case continued in the lower court. The lesson for the trade: accessibility is not just "making it look nice"; it can be a legal requirement. <em>How to prevent it:</em> run the automatic checks, then test by hand with a keyboard and a screen reader (Part 3).</li>
<li><strong>Poisoned third-party code (polyfill.io, 2024).</strong> Many websites embedded a script from the domain polyfill.io. After the project changed owners, according to a 25 June 2024 report by the security firm Sansec, the script was injected with malicious code, affecting over 100 thousand websites. The lesson: <em>every external script you embed is a door</em>: it slows the page and is a security risk. <em>How to prevent it:</em> limit third-party code; host the file on your own server when you can; use Subresource Integrity (the <code>integrity</code> attribute, which checks a hash of the file) when you must use a CDN; review your script list regularly. Lighthouse has an item reporting the speed impact of third-party code.</li>
</ul>

<h3>🎯 What the exam asks</h3>
<p>These are question types, not real exam questions.</p>
<ol>
<li><strong>TE.</strong> A page has a sideways scrollbar only on phones. What is the best first step? (A) add <code>overflow-x: hidden</code> to body (B) find the element wider than the screen with DevTools and fix it (C) shrink all text (D) delete the viewport tag. <strong>Answer B.</strong> A only hides the symptom and cuts off content; D makes it worse.</li>
<li><strong>TE.</strong> Which viewport value is an accessibility bug? (A) <code>width=device-width, initial-scale=1</code> (B) <code>width=device-width, user-scalable=no</code> (C) <code>width=device-width</code> (D) <code>initial-scale=1</code>. <strong>Answer B</strong>, because it stops users from zooming.</li>
<li><strong>TE.</strong> Which image should NOT get <code>loading="lazy"</code>? (A) an image at the bottom of the page (B) the biggest banner image, visible as soon as the page opens (C) a gallery image further down (D) an embedded video frame further down. <strong>Answer B</strong>, because it is usually the LCP element; making it lazy slows LCP.</li>
<li><strong>TE.</strong> Which is NOT a Lighthouse category? (A) Performance (B) Accessibility (C) Best Practices (D) Security. <strong>Answer D.</strong> The four categories are Performance, Accessibility, Best Practices, SEO.</li>
<li><strong>TE.</strong> A 3 MB image is displayed only 300px wide. The most effective fix? (A) <code>width: 300px</code> in CSS (B) resize and recompress the image file (C) <code>display: none</code> (D) bigger text. <strong>Answer B.</strong> A only changes how it is shown; <em>the file is still 3 MB</em> to download.</li>
<li><strong>PE (a common type).</strong> You get a page with ready-made bugs (missing <code>alt</code>, missing viewport, overflowing image, small buttons); fix it within a time limit and it must have no sideways scroll at 360px. Prepare: know the bug list from Part 2 by heart and check with device mode.</li>
</ol>
<p><strong>Common traps:</strong> thinking "Lighthouse 100 = perfect page"; believing an emulator replaces a real device; lazy-loading the banner; blocking zoom to keep it "pretty".</p>

<h3>How it is done at a company</h3>
<ul>
<li><strong>A test matrix</strong> (the list of browsers/devices to support) is agreed by QA and product based on real user data, not guesses.</li>
<li><strong>Automatic checks.</strong> Lighthouse runs in the CI pipeline (using Lighthouse CI) with a "performance budget" (a maximum threshold: exceed it and the build goes red). Playwright can run the same test on Chromium, Firefox and WebKit.</li>
<li><strong>Real devices in the cloud.</strong> Services such as BrowserStack rent out many real phones/browsers for remote testing.</li>
<li><strong>Watching real users</strong> (field data) after release, because lab testing does not see everything.</li>
<li><strong>A pre-merge checklist:</strong> alt, label, contrast, image size, lazy for below-the-fold images, no sideways scroll at 360px.</li>
</ul>
<div class="note-ct"><p><strong>The cuongthai.com site:</strong> a Next.js frontend running behind nginx. For a site like this, the items above (right-sized images, text compression in nginx, checking with Lighthouse before release) are routine work, not a one-time task.</p></div>

<h3>What the interviewer will ask</h3>
<ul>
<li><strong>"The page is fast on your machine but users say it is slow. What do you do?"</strong> Answer: a developer's machine and network are better than users'. I measure with Lighthouse in mobile mode (simulated slow network/CPU), look at field data if available, find the LCP element and the heavy resources in the Network tab, then fix one thing at a time and measure again.</li>
<li><strong>"Does a Lighthouse score of 100 mean the page is good?"</strong> Not necessarily. It is lab data from one machine; automatic tools catch only part of the accessibility problems; and the score fluctuates. You need field data and manual checks.</li>
<li><strong>"When do you use lazy loading, and when not?"</strong> Use it for images/iframes below the first screen; not for the LCP image at the top. Always declare <code>width</code>/<code>height</code> to avoid layout shift.</li>
</ul>

<h3>Links to other courses</h3>
<p>You may already have met this groundwork in the Web Foundations course: <a href="/courses/web-foundations/learn?lessonSlug=wf-3-5-responsive">lesson 3.5 — Responsive design</a> and <a href="/courses/web-foundations/learn?lessonSlug=wf-2-5-tables-media-a11y">lesson 2.5 — Tables, media and accessibility</a>. To go deeper: <a href="/courses/web-foundations/learn?lessonSlug=wf-14-4-performance">lesson 14.4 — Measuring performance</a>; <a href="/courses/react/learn?lessonSlug=rx-8-3-lazy">React course lesson 8.3 — Lazy loading and images</a> and <a href="/courses/react/learn?lessonSlug=rx-8-4-a11y">lesson 8.4 — Accessible components, checked with axe</a>. For SEO (the fourth Lighthouse category): the <a href="/courses/seo-analytics">SEO &amp; Analytics for the Web</a> course.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Copy the sample folder to your machine. Open <code>01-trang-loi.html</code> with Live Server, device mode 360px, run Lighthouse (Mobile, all four categories). <strong>Write down the four scores</strong> and the worst finding in each category.</li>
<li>Copy the broken page to <code>trang-cua-ban.html</code>. Fix <strong>one bug at a time</strong> in this order: viewport + lang + title, images (alt, width/height, swap to a lighter image), overflow, text and contrast, button size. After each fix, reload at 360px.</li>
<li>Run Lighthouse again, note the four new scores and compare before/after in a log table (template in Part 6).</li>
<li>Run <code>node 21-tuong-phan.mjs</code>, change the button colour of a project you are working on, and check whether it reaches 4.5 : 1.</li>
<li>Try opening the page on a real phone on the same Wi-Fi (method in Part 1) and note one bug device mode did not show (if any).</li>
</ol>
<p><strong>Done when:</strong> at 360px your page has no sideways scroll; every button and link you measure is at least 44px tall (or passes the spacing exception and you can explain why); your log table has your own real before/after scores.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Lighthouse</span><span class="v">Google's tool in Chrome DevTools that scores 4 categories and lists what to fix.</span></div>
<div class="kv"><span class="k">Lazy loading</span><span class="v">Far-away images/iframes load only when the user scrolls near; enabled with <code>loading="lazy"</code>.</span></div>
<div class="kv"><span class="k">Horizontal overflow</span><span class="v">Content wider than the screen, which creates a sideways scrollbar.</span></div>
<div class="kv"><span class="k">Tap target</span><span class="v">The area a user can tap (button, link); at least 24×24, ideally 44×44 CSS px.</span></div>
<div class="kv"><span class="k">LCP / CLS / INP</span><span class="v">Three Core Web Vitals: when the biggest content appears, how much the layout jumps, the delay after a tap.</span></div>
<div class="kv"><span class="k">Lab data / field data</span><span class="v">Lab is measured on one simulated machine; field comes from real users.</span></div>
<div class="kv"><span class="k">Contrast ratio</span><span class="v">The brightness difference between text and background; WCAG asks for 4.5 : 1 for normal text.</span></div>
<div class="kv"><span class="k">Lossy / lossless</span><span class="v">JPEG compression loses detail; PNG does not.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Test on several browsers and a real phone; device mode is Chrome simulating, not a replacement for a real device.</li>
<li>The three classic bugs: overflow (find the element wider than the screen and fix it at the source), text too small/pale (rem, at least 16px, contrast at least 4.5 : 1), small and cramped buttons (24×24 minimum, aim for 44×44).</li>
<li>Lighthouse scores Performance, Accessibility, Best Practices and SEO; scores fluctuate and are only lab data, so do not chase 100 at all costs.</li>
<li>Automatic tools catch only part of the accessibility problems; check by hand with Tab, zoom and a screen reader.</li>
<li>Images: right size first, then format and quality; <code>loading="lazy"</code> for below-the-fold images, not for the LCP image; always declare <code>width</code>/<code>height</code>.</li>
<li>Work like an experiment: measure first, change one thing, measure again, keep a log.</li>
</ul>
<p>Previous lesson: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-4-bootstrap">4.4 — Using an existing framework: Bootstrap 5</a>. Next lesson: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-6-lab">4.6 — Chapter 4 Lab + Project Milestone 4</a>.</p>

<a class="link-card" href="https://web.dev/articles/vitals" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">web.dev — Web Vitals</span><span class="lc-sub">Definitions of LCP, INP, CLS and the "good" thresholds published by Google.</span></span>
</a>
<a class="link-card" href="https://web.dev/articles/browser-level-image-lazy-loading" target="_blank" rel="noopener">
  <span class="lc-ico">🖼</span>
  <span class="lc-body"><span class="lc-title">web.dev — Browser-level image lazy loading</span><span class="lc-sub">How to use loading="lazy" and where not to use it.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/Accessibility/Guides/Understanding_WCAG/Perceivable/Color_contrast" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — Color contrast</span><span class="lc-sub">Explains WCAG's 4.5:1 and 3:1 ratios with examples.</span></span>
</a>
<a class="link-card" href="https://web.dev/articles/accessible-tap-targets" target="_blank" rel="noopener">
  <span class="lc-ico">👆</span>
  <span class="lc-body"><span class="lc-title">web.dev — Accessible tap targets</span><span class="lc-sub">Why buttons must be big enough and spaced apart, with fixes.</span></span>
</a>
<a class="link-card" href="https://www.coursera.org/learn/responsivedesign" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera — Advanced Styling with Responsive Design (MOOC 4)</span><span class="lc-sub">The course this subject is built on; study it alongside this lesson to meet the exam requirement.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">WED201c · Chương 4 · Bài 4.5 · MOOC 4 (buổi 8–9, CLO4)</span>
<h2>Trang đẹp trên máy bạn chưa phải trang xong: đo bằng thiết bị thật, Lighthouse và ba lỗi responsive kinh điển</h2>
<p class="lead">Bốn bài trước dạy bạn <em>làm</em> trang responsive. Bài này dạy bạn <strong>thử và đo</strong> nó: mở trên nhiều trình duyệt và thiết bị, chạy <strong>Lighthouse</strong> (công cụ chấm điểm trang của Google, có sẵn trong Chrome) bốn mục Performance, Accessibility, Best Practices, SEO, nén ảnh và <strong>lazy loading</strong> (tải lười), rồi sửa ba lỗi hay gặp nhất: tràn ngang, chữ quá nhỏ, nút quá sát. Học xong, bạn có một quy trình "đo → sửa → đo lại" dùng được cho đồ án SWP391 và cả lúc OJT.</p>
<p>Bài này ứng với <strong>MOOC 4 (Advanced Styling with Responsive Design), buổi 8–9 trên FLM, CLO4</strong>: thử trang trên nhiều màn hình và hoàn thiện trước khi nộp. Phần trợ năng liên quan tới <strong>MOOC 1, module 3, buổi 3</strong>. Mình chưa kiểm được từng video của MOOC nên hãy coi đây là phần khớp gần nhất, không phải bản đồ từng video. Bài dựa trên <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">bài 4.2</a> (viewport, media query, device mode), <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">bài 4.3</a> (ảnh linh hoạt, <code>srcset</code>, chữ <code>rem</code>) và <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">bài 1.8</a> (trợ năng, WCAG). Mình không chép lại các bài đó; chỉ nhắc đúng chỗ cần rồi đi tiếp.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Phần 1</span><span class="lz-t">Thử ở đâu</span><span class="lz-d">Trình duyệt nào, thiết bị nào, giả lập hay máy thật.</span></div>
  <div class="lz-step"><span class="lz-k">Phần 2</span><span class="lz-t">Ba lỗi kinh điển</span><span class="lz-d">Tràn ngang, chữ nhỏ, nút sát: tìm và sửa.</span></div>
  <div class="lz-step"><span class="lz-k">Phần 3</span><span class="lz-t">Lighthouse</span><span class="lz-d">Bốn hạng mục, cách đọc báo cáo, trợ năng kiểm tay.</span></div>
  <div class="lz-step"><span class="lz-k">Phần 4–5</span><span class="lz-t">Ảnh &amp; hiệu năng</span><span class="lz-d">Nén ảnh, lazy loading, các việc "nhẹ trang" khác.</span></div>
  <div class="lz-step"><span class="lz-k">Phần 6</span><span class="lz-t">Quy trình</span><span class="lz-d">Đo → sửa một thứ → đo lại → ghi nhật ký.</span></div>
</div>

<h3>Phần 1 — Thử ở đâu: mỗi trình duyệt và mỗi thiết bị là một "người thử đồ" khác nhau</h3>
<p><strong>Liên tưởng:</strong> thợ may không chỉ thử áo trên một người mẫu. Áo vừa người cao 1m80 chưa chắc vừa người 1m55. Trang web cũng vậy: bạn code trên laptop Chrome màn lớn, nhưng người xem có thể dùng iPhone Safari, điện thoại Android cũ, hay laptop Firefox. Mỗi nơi có thể hiển thị khác một chút.</p>
<p><strong>Vì sao khác?</strong> Mỗi trình duyệt có một <strong>engine</strong> (bộ máy hiển thị, phần đọc HTML/CSS rồi vẽ ra màn hình): Chrome và Edge dùng <strong>Blink</strong>, Firefox dùng <strong>Gecko</strong>, Safari dùng <strong>WebKit</strong>. Các engine cùng làm theo chuẩn, nhưng ra tính năng mới vào thời điểm khác nhau, và đôi khi hiểu một chỗ hơi khác nhau. Vì thế một tính năng CSS mới có thể chạy ở Chrome mà chưa chạy ở Safari.</p>
<p><strong>Cách kiểm tính năng có chạy ở trình duyệt khác không:</strong> mở trang MDN của tính năng đó, kéo xuống mục <strong>Browser compatibility</strong> (bảng tương thích trình duyệt). Bảng cho biết trình duyệt nào, từ phiên bản nào có hỗ trợ. Làm bước này <em>trước khi</em> dùng một thuộc tính mới.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Người dùng thật</span><span class="lz-v">Đắt nhất, thật nhất: mời bạn bè dùng thử, xem họ bấm sai chỗ nào.</span></div>
  <div class="lz-layer"><span class="lz-k">Điện thoại thật</span><span class="lz-v">Cảm giác chạm, CPU/mạng thật, thanh địa chỉ thật, chữ thật.</span></div>
  <div class="lz-layer"><span class="lz-k">Lighthouse + công cụ kiểm</span><span class="lz-v">Chấm điểm và liệt kê lỗi tự động, chạy trong vài chục giây.</span></div>
  <div class="lz-layer"><span class="lz-k">DevTools device mode</span><span class="lz-v">Rẻ nhất, nhanh nhất: giả lập cỡ màn hình, chạm, mạng chậm.</span></div>
</div>
<p>Cứ đi từ <strong>dưới lên</strong>: rẻ và nhanh trước, đắt và thật sau. Đừng dừng ở tầng dưới cùng.</p>

<p><strong>Giả lập khác máy thật ở đâu?</strong> Device mode (xem <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">bài 4.2</a>) chỉ đổi kích thước khung, tỉ lệ điểm ảnh, giả tiếng "chạm" và có thể làm chậm mạng. Nó <em>vẫn chạy engine Chrome trên laptop của bạn</em>.</p>
<table><thead><tr><th>Điều cần kiểm</th><th>Device mode thấy được?</th><th>Máy thật mới thấy</th></tr></thead><tbody>
<tr><td>Bố cục ở 360px, 768px, 1280px</td><td>Có</td><td>—</td></tr>
<tr><td>Trang chạy trên Safari/Firefox</td><td>Không (vẫn là Chrome)</td><td>Cần mở bằng đúng trình duyệt đó</td></tr>
<tr><td>Cảm giác ngón tay bấm trúng hay trượt</td><td>Chỉ giả lập tương đối</td><td>Ngón tay thật, tay to nhỏ khác nhau</td></tr>
<tr><td>Thanh địa chỉ co giãn làm đổi chiều cao màn</td><td>Không giống thật</td><td>Cuộn thật trên điện thoại</td></tr>
<tr><td>Máy yếu chạy chậm đến đâu</td><td>Chỉ làm chậm giả</td><td>CPU, RAM thật của máy rẻ tiền</td></tr>
<tr><td>Bàn phím ảo che ô nhập</td><td>Không</td><td>Chạm vào ô nhập trên máy thật</td></tr>
</tbody></table>

<p><strong>Mở trang của bạn trên điện thoại thật:</strong> (1) Chạy trang bằng Live Server hoặc một máy chủ tĩnh trên laptop. (2) Điện thoại và laptop nối <strong>cùng Wi-Fi</strong>. (3) Tìm địa chỉ IP trong mạng của laptop (Mac: <code>ipconfig getifaddr en0</code>; Windows: <code>ipconfig</code>, dòng IPv4). (4) Trên điện thoại gõ <code>http://&lt;IP-laptop&gt;:&lt;cổng&gt;/</code>. Nếu không vào được, thường là tường lửa của laptop đang chặn cổng đó.</p>
<p><strong>Xem lỗi từ xa:</strong> với điện thoại Android nối cáp USB, vào <code>chrome://inspect</code> trên laptop để mở DevTools cho trang đang chạy trong Chrome của điện thoại. Với iPhone, bật <strong>Web Inspector</strong> trong Cài đặt → Safari → Nâng cao, nối cáp vào Mac, rồi dùng menu <strong>Develop</strong> của Safari trên Mac. Chi tiết từng bước đổi theo phiên bản, hãy theo tài liệu chính thức của Chrome và Apple.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Device mode đẹp là xong".</strong> Device mode là Chrome giả làm điện thoại, không phải điện thoại. Lỗi chỉ lộ trên Safari hay trên máy yếu sẽ không thấy. Nên có một <strong>bảng thử tối thiểu</strong> (xem Phần 6) và ít nhất một lần mở bằng điện thoại thật trước khi nộp.</p></div>

<h3>Phần 2 — Ba lỗi responsive kinh điển: tìm bằng đo, sửa bằng vài dòng</h3>
<p>Mình viết một trang <em>cố ý hỏng</em> (<code>01-trang-loi.html</code>) rồi một bản đã sửa (<code>02-trang-sua.html</code>). Cùng một nội dung: trang tuyển thành viên CLB. Bản hỏng có đủ lỗi mà sinh viên mới hay gặp. Mình nhờ Chrome đo cả hai ở màn <strong>360px</strong> (điện thoại nhỏ).</p>
<pre><code class="language-css"><span class="tok-comment">/* 01-trang-loi.html: những dòng gây lỗi */</span>
.banner { width: 600px; }                 <span class="tok-comment">/* cố định 600px: tràn màn 360px */</span>
nav a   { padding: 2px 3px; font-size: 12px; }   <span class="tok-comment">/* link nhỏ xíu, sát nhau */</span>
p       { font-size: 11px; color: #888; } <span class="tok-comment">/* chữ nhỏ + xám nhạt trên nền trắng */</span>
table   { width: 520px; }                 <span class="tok-comment">/* bảng cứng 520px */</span>
.x      { width: 18px; height: 18px; margin-left: 3px; }  <span class="tok-comment">/* nút biểu tượng bé và xít nhau */</span></code></pre>
<pre><code class="language-bash">node 20-do-loi.mjs</code></pre>
<div class="out">## 01-trang-loi.html
viewport 360 | cuộn ngang: CÓ | scrollWidth 1600
phần tử vượt mép phải: div.banner (phải=620), img (phải=1600), table (phải=530)
chữ nhỏ nhất: 11px (p)
  chạm a Trang chủ: 60x18 -&gt; dưới 24x24, nhưng đạt nhờ ngoại lệ khoảng cách
  chạm a Sự kiện: 47x18 -&gt; dưới 24x24, nhưng đạt nhờ ngoại lệ khoảng cách
  chạm a Dự án: 39x18 -&gt; dưới 24x24, nhưng đạt nhờ ngoại lệ khoảng cách
  chạm a Liên hệ: 45x18 -&gt; dưới 24x24, nhưng đạt nhờ ngoại lệ khoảng cách
  chạm input text: 153x21 -&gt; dưới 24x24, nhưng đạt nhờ ngoại lệ khoảng cách
  chạm button submit: 18x18 -&gt; DƯỚI 24x24 và các vòng 24px chạm nhau/chạm nút khác (RỚT)
  chạm button submit: 18x18 -&gt; DƯỚI 24x24 và các vòng 24px chạm nhau/chạm nút khác (RỚT)
  chạm button submit: 18x18 -&gt; DƯỚI 24x24 và các vòng 24px chạm nhau/chạm nút khác (RỚT)

## 02-trang-sua.html
viewport 360 | cuộn ngang: không | scrollWidth 360
phần tử vượt mép phải: không có
chữ nhỏ nhất: 16px (header)
  chạm a Trang chủ: 103x48 -&gt; từ 44x44 (tốt cho ngón tay)
  chạm a Sự kiện: 87x48 -&gt; từ 44x44 (tốt cho ngón tay)
  chạm a Dự án: 77x48 -&gt; từ 44x44 (tốt cho ngón tay)
  chạm a Liên hệ: 85x48 -&gt; từ 44x44 (tốt cho ngón tay)
  chạm input email: 174x44 -&gt; từ 44x44 (tốt cho ngón tay)
  chạm button ♥: 44x44 -&gt; từ 44x44 (tốt cho ngón tay)
  chạm button ↗: 44x44 -&gt; từ 44x44 (tốt cho ngón tay)
  chạm button ×: 44x44 -&gt; từ 44x44 (tốt cho ngón tay)</div>
<p><em>Đọc kết quả</em> (output là tiếng Việt: "cuộn ngang" = scroll ngang, "vượt mép phải" = chạy quá cạnh phải màn, "chữ nhỏ nhất" = cỡ chữ nhỏ nhất, "chạm" = mục tiêu để bấm). Trang hỏng: <code>scrollWidth 1600</code> trong khi màn chỉ 360 ⇒ có cuộn ngang. Ba thủ phạm: <code>div.banner</code>, <code>img</code> (ảnh 1600px), <code>table</code>. Chữ nhỏ nhất 11px. Ba nút biểu tượng 18×18 xít nhau bị "RỚT". Trang sửa: không cuộn ngang, chữ nhỏ nhất 16px, mọi mục tiêu bấm từ 44×44 trở lên.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Có thanh cuộn ngang?</div><div class="lz-nsub">Có ⇒ lỗi A (tràn ngang). Tìm phần tử rộng hơn màn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Đọc có phải nheo mắt hay phóng to?</div><div class="lz-nsub">Có ⇒ lỗi B (chữ nhỏ, xám nhạt). Đổi sang rem và tăng tương phản.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Hay bấm trượt, bấm nhầm nút bên cạnh?</div><div class="lz-nsub">Có ⇒ lỗi C (nút nhỏ, sát). Tăng vùng bấm và khoảng cách.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Trang nhảy khi ảnh tải xong, hoặc tải lâu?</div><div class="lz-nsub">Có ⇒ lỗi ảnh (thiếu width/height, ảnh quá nặng): Phần 4.</div></div></div>
</div>

<h4>Lỗi A — Tràn ngang (horizontal overflow): cuộn ngang ngoài ý muốn</h4>
<p><strong>Liên tưởng:</strong> nhét chiếc bàn 2 mét vào thang máy 1 mét. Phần thừa lòi ra ngoài. Trên màn điện thoại, phần "lòi ra" thành thanh cuộn ngang rất khó chịu.</p>
<p><strong>Nguyên nhân thường gặp:</strong> (1) <code>width</code> cố định bằng px (như <code>.banner { width: 600px }</code>); (2) ảnh lớn hơn khung (xem <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">bài 4.3</a>); (3) bảng rộng; (4) một chuỗi dài không có dấu cách, ví dụ một đường link dài; (5) dùng <code>100vw</code> cho chiều rộng: <code>vw</code> tính cả bề rộng thanh cuộn dọc, nên trên máy có thanh cuộn chiếm chỗ, <code>100vw</code> lớn hơn vùng thật và gây tràn ngang; (6) phần tử đặt bằng <code>position: absolute</code> hoặc <code>margin</code> âm.</p>
<p><strong>Cách tìm thủ phạm:</strong> dán đoạn này vào tab <strong>Console</strong> của DevTools, nó liệt kê các phần tử <em>ngoài cùng</em> vượt mép phải màn (dòng lọc thêm bỏ qua phần tử mà cha của nó cũng tràn; nếu không lọc, bạn sẽ thấy một danh sách dài gồm cả thẻ con của bảng như TBODY, TR, TD):</p>
<pre><code class="language-javascript">const tran = (e) =&gt; e.getBoundingClientRect().right &gt; innerWidth;
[...document.body.querySelectorAll('*')]
  .filter((e) =&gt; tran(e) &amp;&amp; !(e.parentElement !== document.body &amp;&amp; tran(e.parentElement)))
  .forEach((e) =&gt; console.log(e.tagName, e.className, Math.round(e.getBoundingClientRect().right)));</code></pre>
<p>Cách thứ hai: thêm tạm <code>* { outline: 1px solid red; }</code> vào CSS rồi nhìn xem khung đỏ nào chạy ra khỏi màn; xong nhớ xoá dòng này.</p>
<p><strong>Cách sửa:</strong> thay <code>width</code> cứng bằng <code>max-width</code> (hoặc để tự giãn); ảnh <code>max-width: 100%; height: auto</code>; bảng bọc trong khung <code>overflow-x: auto</code> để chỉ <em>bảng</em> cuộn chứ không phải cả trang; chuỗi dài thêm <code>overflow-wrap: anywhere</code>. Ở trang sửa mình dùng đúng ba cách đầu.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng <code>overflow-x: hidden</code> trên body để "giấu" thanh cuộn ngang.</strong> Thanh cuộn biến mất nhưng phần tràn vẫn còn đó: nội dung bên phải bị cắt mất, người dùng không đọc được. Nó còn có thể làm hỏng <code>position: sticky</code>. Hãy tìm phần tử gây tràn và sửa tại gốc.</p></div>

<h4>Lỗi B — Chữ quá nhỏ hoặc quá nhạt</h4>
<p><strong>Nguyên nhân:</strong> đặt <code>font-size: 11px</code>; dùng px khiến chữ không theo cỡ chữ người dùng chọn trong trình duyệt (xem <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-8-don-vi-mau-nen">bài 2.8</a>); chữ xám nhạt trên nền trắng.</p>
<p><strong>Cách sửa:</strong> chữ nội dung dùng <code>rem</code> và để chữ đoạn văn từ <code>1rem</code> (mặc định thường là 16px) trở lên. Ô nhập (<code>input</code>) nên có <code>font-size</code> ít nhất 16px: trên Safari của iPhone, ô nhập chữ nhỏ hơn 16px sẽ làm trang tự phóng to khi bạn chạm vào, gây khó chịu. Và <strong>đừng chặn phóng to</strong>: <code>user-scalable=no</code> hoặc <code>maximum-scale=1</code> trong thẻ viewport là lỗi trợ năng, vì người mắt yếu cần phóng to; Lighthouse sẽ báo lỗi này.</p>
<p><strong>Tương phản màu.</strong> Chữ quá nhạt cũng khó đọc như chữ quá nhỏ. WCAG yêu cầu tỉ số tương phản giữa màu chữ và màu nền tối thiểu <strong>4,5 : 1</strong> cho chữ thường, <strong>3 : 1</strong> cho chữ lớn (khoảng từ 24px trở lên, hoặc 18,66px trở lên nếu chữ đậm). Mình viết hàm tính tỉ số bằng đúng công thức của WCAG:</p>
<pre><code class="language-javascript">export function sang(hex) {                       <span class="tok-comment">// độ sáng tương đối của #rrggbb</span>
  const k = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) =&gt; parseInt(k.slice(i, i + 2), 16) / 255)
    .map((c) =&gt; (c &lt;= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function tiSo(a, b) {
  const [l1, l2] = [sang(a), sang(b)].sort((x, y) =&gt; y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}</code></pre>
<pre><code class="language-bash">node 21-tuong-phan.mjs</code></pre>
<div class="out">chữ xám #888888 trên nền trắng           tỉ số  3.54 : 1   cần ≥ 4.5   =&gt; RỚT
chữ xám #767676 trên nền trắng           tỉ số  4.54 : 1   cần ≥ 4.5   =&gt; ĐẠT
chữ #333333 trên nền trắng               tỉ số 12.63 : 1   cần ≥ 4.5   =&gt; ĐẠT
chữ trắng trên nền xanh #0a7a4b          tỉ số  5.39 : 1   cần ≥ 4.5   =&gt; ĐẠT
chữ trắng trên nền cam #ff8800           tỉ số  2.39 : 1   cần ≥ 4.5   =&gt; RỚT
chữ trắng trên cam #ff8800 (chữ LỚN)     tỉ số  2.39 : 1   cần ≥ 3   =&gt; RỚT
liên kết #06c trên trắng                 tỉ số  5.57 : 1   cần ≥ 4.5   =&gt; ĐẠT</div>
<p><em>Đọc kết quả:</em> xám <code>#888888</code> trên trắng chỉ 3,54 : 1 nên RỚT với chữ thường (trang hỏng của mình dùng đúng màu này). Chỉ cần sẫm hơn một chút, <code>#767676</code>, là ĐẠT (4,54). Chữ trắng trên nền cam <code>#ff8800</code> rớt cả khi là chữ lớn: nút cam chữ trắng rất hay gặp trong đồ án và rất hay rớt. Đây là lý do Lighthouse hay báo "contrast".</p>

<h4>Lỗi C — Nút quá nhỏ và quá sát nhau</h4>
<p><strong>Liên tưởng:</strong> bàn phím điện thoại có phím bé xíu, bạn gõ nhầm suốt. Ngón tay to hơn chuột rất nhiều, nên nút bấm trên điện thoại phải rộng rãi hơn trên máy tính.</p>
<p><strong>Quy tắc có số:</strong> WCAG 2.2 có tiêu chí <strong>2.5.8 Target Size (Minimum)</strong> (kích thước mục tiêu bấm tối thiểu), mức AA: mục tiêu bấm nên rộng ít nhất <strong>24×24 CSS pixel</strong>. Mục tiêu nhỏ hơn vẫn được nếu có đủ <em>khoảng cách</em> (vòng tròn đường kính 24px đặt giữa mục tiêu không chạm mục tiêu khác). Tiêu chí <strong>2.5.5 Target Size (Enhanced)</strong>, mức AAA, đòi <strong>44×44</strong>. Hướng dẫn thiết kế của Apple và Google cũng gợi ý cỡ gần con số này, nên nhiều đội lấy 44px làm chuẩn nội bộ.</p>
<p>Nhìn lại kết quả đo: bốn link menu của trang hỏng cao 18px (dưới 24) nhưng <em>vẫn đạt</em> nhờ ngoại lệ khoảng cách, vì tâm của chúng nằm khá xa nhau. Điều đó chỉ nghĩa là "chưa vi phạm tối thiểu", chưa nghĩa là dễ bấm. Còn ba nút biểu tượng 18×18 cách nhau 3px thì RỚT thật. Cách sửa trong trang sửa:</p>
<pre><code class="language-css">nav { display: flex; flex-wrap: wrap; gap: .5rem; }          <span class="tok-comment">/* khoảng cách giữa các link */</span>
nav a { padding: .75rem 1rem; min-height: 44px; box-sizing: border-box; }
.x { width: 44px; height: 44px; margin-left: 1rem; }          <span class="tok-comment">/* nút biểu tượng đủ to */</span></code></pre>
<p>Nút chỉ có biểu tượng cần thêm <code>aria-label</code> (tên cho trình đọc màn hình), ví dụ <code>&lt;button aria-label="Đóng thông báo"&gt;×&lt;/button&gt;</code>; không thì người dùng trình đọc màn hình chỉ nghe "nút" mà không biết nút làm gì.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chỉ thu nhỏ trình duyệt trên laptop để thử nút.</strong> Chuột chính xác tới từng pixel nên nút nhỏ "vẫn bấm được". Hãy đo kích thước thật (DevTools: chọn phần tử, xem khung rộng×cao) hoặc dùng ngón tay trên điện thoại.</p></div>

<h4>Các lỗi khác cũng hay gặp</h4>
<table><thead><tr><th>Lỗi</th><th>Thấy ở đâu</th><th>Cách sửa</th></tr></thead><tbody>
<tr><td>Thiếu thẻ <code>meta viewport</code></td><td>Điện thoại hiện trang như màn desktop thu nhỏ li ti</td><td>Thêm <code>&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;</code> (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">bài 4.2</a>)</td></tr>
<tr><td>Ảnh thiếu <code>width</code>/<code>height</code></td><td>Chữ nhảy xuống khi ảnh tải xong (layout shift)</td><td>Ghi số pixel gốc vào thẻ <code>img</code></td></tr>
<tr><td>Menu chỉ mở bằng <code>:hover</code></td><td>Màn cảm ứng không có "rê chuột"</td><td>Mở bằng bấm; vẫn dùng được bằng bàn phím</td></tr>
<tr><td><code>100vh</code> cho khung toàn màn</td><td>Trên điện thoại, nội dung bị thanh địa chỉ che</td><td>Dùng <code>dvh</code> (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">bài 4.3</a>)</td></tr>
<tr><td>Chỉ thử màn dọc</td><td>Xoay ngang thì thanh menu cố định chiếm nửa màn</td><td>Thử cả xoay ngang; đừng ghim phần tử quá cao</td></tr>
<tr><td>Chưa thử phóng to 200%</td><td>Chữ chồng lên nhau, nút biến mất</td><td>Dùng đơn vị tương đối, cho phép xuống dòng</td></tr>
</tbody></table>

<h3>Phần 3 — Lighthouse: bác sĩ khám tổng quát cho trang web</h3>
<p><strong>Lighthouse</strong> là công cụ mã nguồn mở của Google, có sẵn trong Chrome DevTools (tab <strong>Lighthouse</strong>). Nó mở trang của bạn, đo, rồi trả về <strong>điểm từ 0 đến 100</strong> cho bốn hạng mục, kèm danh sách <em>việc cần sửa</em>. Giống đi khám tổng quát: bác sĩ cho kết quả từng chỉ số và dặn nên làm gì.</p>
<table><thead><tr><th>Hạng mục</th><th>Hỏi gì</th><th>Ví dụ lỗi hay báo</th></tr></thead><tbody>
<tr><td><strong>Performance</strong> (hiệu năng)</td><td>Trang tải và hiện nhanh không, có bị nhảy không?</td><td>Ảnh quá nặng, ảnh không khai kích thước, script chặn hiển thị</td></tr>
<tr><td><strong>Accessibility</strong> (trợ năng)</td><td>Người khuyết tật, người dùng bàn phím, trình đọc màn hình dùng được không?</td><td>Thiếu <code>alt</code>, thiếu <code>label</code>, tương phản thấp, nút không có tên, thiếu <code>lang</code></td></tr>
<tr><td><strong>Best Practices</strong> (thực hành tốt)</td><td>Trang có tuân thủ cách làm an toàn, chuẩn không?</td><td>Không dùng HTTPS, lỗi trong Console, thiếu doctype, ảnh méo tỉ lệ</td></tr>
<tr><td><strong>SEO</strong> (tối ưu tìm kiếm)</td><td>Bộ máy tìm kiếm đọc và hiểu trang được không?</td><td>Thiếu <code>&lt;title&gt;</code>, thiếu meta description, link không dùng được, thiếu viewport</td></tr>
</tbody></table>
<p>Màu điểm: <strong>90–100 xanh</strong> (tốt), <strong>50–89 cam</strong> (cần cải thiện), <strong>0–49 đỏ</strong> (kém). Đây là các mốc Lighthouse dùng.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tải trang</span><span class="lz-d">Lighthouse mở trang trong Chrome sạch, giả lập mạng và CPU chậm (nếu chọn Mobile).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Ghi số đo</span><span class="lz-d">Thời điểm hiện chữ đầu, ảnh lớn nhất, độ nhảy bố cục, thời gian bị "đứng"…</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chạy các audit</span><span class="lz-d">Mỗi audit kiểm một điều: có alt không? tương phản đủ không?</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Báo cáo</span><span class="lz-d">Điểm 0–100, danh sách cần sửa, giải thích và link đọc thêm.</span></div>
</div>

<p><strong>Các số đo của Performance.</strong> Điểm hiệu năng được tính từ vài số đo, gồm: <strong>FCP</strong> (First Contentful Paint, lúc trình duyệt vẽ nội dung đầu tiên), <strong>LCP</strong> (Largest Contentful Paint, lúc phần nội dung lớn nhất hiện ra, thường là ảnh banner hay tiêu đề), <strong>TBT</strong> (Total Blocking Time, tổng thời gian trang bị "đứng", không đáp ứng khi bạn bấm), <strong>CLS</strong> (Cumulative Layout Shift, mức nhảy bố cục), và <strong>Speed Index</strong>. Trong đó LCP, TBT và CLS ảnh hưởng điểm mạnh nhất.</p>
<p><strong>Core Web Vitals</strong> (bộ chỉ số trải nghiệm trang Google công bố năm 2020 và đưa vào xếp hạng tìm kiếm từ 2021) hiện gồm <strong>LCP</strong>, <strong>INP</strong> (Interaction to Next Paint, độ trễ khi bạn bấm) và <strong>CLS</strong>. Ngưỡng "tốt" theo web.dev: LCP không quá <strong>2,5 giây</strong>, INP không quá <strong>200 mili giây</strong>, CLS không quá <strong>0,1</strong>. INP cần có người thật bấm nên Lighthouse chạy tự động dùng TBT làm "đồng hồ thay". Kiến thức này liên quan tới <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-nang-cao">bài A.1</a>; bài chuyên sâu hơn là <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-4-seo-hieu-nang">bài 7.4</a>.</p>

<p><strong>Mình không chạy được Lighthouse trong môi trường soạn bài này, nên bài KHÔNG ghi điểm nào cả.</strong> Điểm của bạn sẽ phụ thuộc máy và mạng của bạn. Thay vào đó mình viết một "kiểm toán tí hon" bằng Node, <strong>không phải Lighthouse</strong>, chỉ đọc tệp HTML và kiểm vài lỗi cùng loại để bạn hiểu Lighthouse đang tìm gì:</p>
<pre><code class="language-bash">node 22-mini-kiem-toan.mjs</code></pre>
<div class="out">## 01-trang-loi.html =&gt; 10 lỗi
   [Trợ năng] &lt;html&gt; thiếu lang
   [Trợ năng] viewport chặn phóng to
   [SEO] thiếu &lt;title&gt;
   [SEO] thiếu meta description
   [Trợ năng] img #1 (anh/goc-1600.png) thiếu alt
   [Hiệu năng] img #1 (anh/goc-1600.png) thiếu width/height → dễ nhảy bố cục
   [Trợ năng] button #1 không có tên (không chữ, không aria-label)
   [Trợ năng] button #2 không có tên (không chữ, không aria-label)
   [Trợ năng] button #3 không có tên (không chữ, không aria-label)
   [Trợ năng] input #1 không có &lt;label&gt; gắn đúng
## 02-trang-sua.html =&gt; 0 lỗi</div>
<p><em>Đọc kết quả:</em> trang hỏng có 10 lỗi: thiếu <code>lang</code>, viewport chặn phóng to, thiếu <code>&lt;title&gt;</code> và meta description, ảnh thiếu <code>alt</code> và kích thước, ba nút không tên, ô nhập không có <code>label</code>. Trang sửa: 0 lỗi (trong những điều bộ kiểm nhỏ này biết kiểm; Lighthouse thật còn kiểm nhiều thứ khác).</p>

<p><strong>Cách đọc báo cáo Lighthouse thật</strong> (tên mục có thể khác chút giữa các phiên bản): mỗi hạng mục có một vòng tròn điểm. Cuộn xuống: phần <strong>Opportunities</strong> (cơ hội: việc làm sẽ giúp trang nhanh hơn, kèm ước lượng tiết kiệm được bao nhiêu), <strong>Diagnostics</strong> (chẩn đoán: thông tin thêm), <strong>Passed audits</strong> (các kiểm tra đã đạt). Bấm vào một dòng để xem phần tử cụ thể bị lỗi và link giải thích.</p>
<p><strong>Điểm chênh giữa các lần chạy.</strong> Chạy cùng một trang hai lần có thể ra hai điểm Performance hơi khác nhau, vì mạng và CPU máy bạn thay đổi. Chạy trong <strong>cửa sổ ẩn danh</strong> (tiện ích trình duyệt có thể làm lệch điểm), chạy vài lần, và theo dõi <em>xu hướng</em> trước và sau khi sửa. Đừng đuổi theo con số 100 bằng mọi giá: điểm cao không bảo đảm người dùng hài lòng.</p>
<p><strong>Lab data và field data.</strong> Lighthouse đo trong phòng thí nghiệm (<strong>lab data</strong>): một máy, một mạng giả lập. Số liệu từ người dùng thật gọi là <strong>field data</strong> (Google gom lại trong báo cáo Chrome UX Report). Lab giúp bạn gỡ lỗi nhanh; field cho biết người thật trải nghiệm ra sao. Cả hai đều cần.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — điểm Accessibility 100 nghĩa là trang dễ tiếp cận.</strong> Công cụ tự động (Lighthouse dùng bộ kiểm axe-core) chỉ bắt được một phần lỗi. Nó không biết mô tả <code>alt</code> của bạn có đúng nghĩa không, thứ tự Tab có hợp lý không, hay trình đọc màn hình đọc có "ra tiếng người" không. Phải kiểm tay thêm (bên dưới).</p></div>

<p><strong>Kiểm trợ năng bằng tay (5 phút):</strong> (1) Rút tay khỏi chuột, bấm <code>Tab</code> đi qua cả trang: thứ tự có hợp lý không, có <em>thấy</em> được ô đang focus không (xem <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">bài 1.8</a>)? (2) Phóng to trang tới 200%, rồi 400%: không được mất nội dung, không bắt cuộn ngang (WCAG gọi là <strong>Reflow</strong>, trang phải co lại thành một cột). (3) Bật trình đọc màn hình (Mac: VoiceOver bằng <code>Cmd</code>+<code>F5</code>; Windows: NVDA miễn phí) và nghe thử một đoạn. (4) Thử tắt màu: mọi thông tin có còn hiểu được không (đừng chỉ báo lỗi bằng màu đỏ)?</p>

<h3>Phần 4 — Ảnh: nén, đổi cỡ, chọn định dạng và tải lười</h3>
<p>Ảnh thường là phần <strong>nặng nhất</strong> của một trang. Cắt ảnh nhẹ lại là cách rẻ nhất để trang nhanh. Có bốn "cần gạt": <strong>đúng cỡ</strong> (số pixel), <strong>đúng định dạng</strong>, <strong>đúng chất lượng</strong> và <strong>đúng lúc</strong> (lazy loading).</p>

<h4>Cần gạt 1 và 3 — Đúng cỡ, đúng chất lượng: đo bằng số thật</h4>
<p>Mình tạo một ảnh mẫu 1600×1000 rồi nén bằng JPEG ở vài chất lượng và vài cỡ, và in <strong>kích thước tệp thật</strong>. Lưu ý: ảnh mẫu do máy sinh nên tỉ lệ co của <em>ảnh chụp thật</em> sẽ khác; hãy xem con số như minh hoạ chiều hướng, không phải bảng giá cố định.</p>
<pre><code class="language-bash">node 10-nen-anh.mjs</code></pre>
<div class="out">PNG gốc 1600x1000           3578.8 KB
JPEG 1600 chất lượng 95      559.6 KB
JPEG 1600 chất lượng 80      397.3 KB
JPEG 1600 chất lượng 60      176.3 KB
JPEG 1200 chất lượng 80      152.0 KB
JPEG  800 chất lượng 80       52.9 KB
JPEG  400 chất lượng 80       11.0 KB

JPEG 1600 chất lượng 95    = 0.156 lần PNG gốc
JPEG 1600 chất lượng 80    = 0.111 lần PNG gốc
JPEG 1600 chất lượng 60    = 0.049 lần PNG gốc
JPEG 1200 chất lượng 80    = 0.042 lần PNG gốc
JPEG  800 chất lượng 80    = 0.015 lần PNG gốc
JPEG  400 chất lượng 80    = 0.003 lần PNG gốc</div>
<p><em>Đọc kết quả:</em> (1) Ảnh chụp mà để PNG nặng gấp nhiều lần JPEG. (2) Hạ chất lượng từ 95 xuống 80 giảm rõ; từ 80 xuống 60 giảm tiếp, nhưng ảnh bắt đầu xấu đi, nên 75–85 là khoảng hay dùng cho ảnh chụp. (3) <strong>Cỡ pixel quan trọng hơn cả chất lượng</strong>: cùng chất lượng 80, ảnh 800 rộng chỉ còn vài chục KB so với gần 400 KB ở 1600. Đừng bắt điện thoại 360px tải ảnh 1600px.</p>
<p><strong>Quy tắc cỡ:</strong> bề rộng ảnh nên khoảng <strong>1 đến 2 lần</strong> bề rộng hiển thị trên màn thường, hoặc bằng <strong>bề rộng hiển thị × DPR</strong> (tỉ lệ điểm ảnh, số điểm ảnh vật lý trên mỗi điểm CSS) trên màn mật độ cao, thường 2–3 lần. Ví dụ: khung 360px trên điện thoại DPR 3 cần khoảng 1080 điểm ảnh, nên ảnh 1200w là lựa chọn hợp lý. Dùng <code>srcset</code> để mỗi màn nhận đúng cỡ của nó; <code>srcset</code>/<code>sizes</code>/<code>&lt;picture&gt;</code> đã học ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">bài 4.3</a>, ở đây mình chỉ đo hiệu quả. Trang sửa có <code>srcset</code> bốn cỡ; mình cộng "cân nặng" trang cho vài màn (mô phỏng cách trình duyệt chọn ứng viên nhỏ nhất đủ rộng):</p>
<pre><code class="language-bash">node 24-ngan-sach.mjs</code></pre>
<div class="out">01-trang-loi.html  (mọi màn hình đều tải PNG 1600)
   HTML      1.3 KB
   ảnh    3578.8 KB
   TỔNG   3580.1 KB

02-trang-sua.html  (màn 360px, DPR 1 → cần 360w → chọn 400w)
   HTML      2.3 KB
   ảnh      11.0 KB
   TỔNG     13.3 KB   = 0.004 lần trang lỗi

02-trang-sua.html  (màn 360px, DPR 3 → cần 1080w → chọn 1200w)
   HTML      2.3 KB
   ảnh     152.0 KB
   TỔNG    154.3 KB   = 0.043 lần trang lỗi

02-trang-sua.html  (màn 1280px, DPR 1 → cần 1280w → chọn 1600w)
   HTML      2.3 KB
   ảnh     397.3 KB
   TỔNG    399.6 KB   = 0.112 lần trang lỗi</div>
<p><em>Đọc kết quả:</em> trang hỏng bắt <em>mọi</em> máy tải tệp PNG gần 3,5 MB. Trang sửa: điện thoại 360px màn thường chỉ tải khoảng 13 KB, điện thoại màn Retina (DPR 3) tải cỡ 1200, laptop tải cỡ 1600. Người dùng nhận đúng thứ họ cần.</p>

<h4>Cần gạt 2 — Đúng định dạng</h4>
<table><thead><tr><th>Định dạng</th><th>Dùng cho</th><th>Ghi chú</th></tr></thead><tbody>
<tr><td><strong>JPEG</strong></td><td>Ảnh chụp, nhiều sắc độ</td><td>Nén có mất chi tiết (lossy); chọn chất lượng 75–85</td></tr>
<tr><td><strong>PNG</strong></td><td>Ảnh chụp màn hình, ảnh ít màu, cần nền trong suốt</td><td>Không mất chi tiết (lossless); ảnh chụp mà để PNG sẽ rất nặng</td></tr>
<tr><td><strong>WebP</strong>, <strong>AVIF</strong></td><td>Ảnh chụp và ảnh đồ hoạ, thay JPEG/PNG</td><td>Thường nhẹ hơn ở chất lượng tương đương; kiểm bảng tương thích MDN trước khi dùng; khai bằng <code>&lt;picture&gt;</code> để có ảnh dự phòng</td></tr>
<tr><td><strong>SVG</strong></td><td>Logo, biểu tượng, hình vẽ đơn giản</td><td>Ảnh vector, phóng to không vỡ, thường rất nhẹ</td></tr>
</tbody></table>
<p>Công cụ để nén: <strong>Squoosh</strong> (ứng dụng web của Google, kéo thả ảnh, so sánh trước/sau), lệnh <code>cwebp</code> để ra WebP, trên Mac có lệnh <code>sips</code>. Khi đi làm, thường để máy tự nén lúc build (ví dụ thư viện Node tên <strong>sharp</strong>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Ví dụ minh hoạ (không chạy trong bài): đổi cỡ 800px rộng, ra WebP chất lượng 80</span>
import sharp from 'sharp';
await sharp('anh-goc.png').resize({ width: 800 }).webp({ quality: 80 }).toFile('anh-800.webp');</code></pre>

<h4>Cần gạt 4 — Đúng lúc: lazy loading (tải lười)</h4>
<p><strong>Liên tưởng:</strong> bạn không đặt cả thực đơn 40 món lên bàn cùng lúc. Gọi món nào, mang món đó. <strong>Lazy loading</strong> cũng vậy: ảnh nằm xa phía dưới chưa cần tải. Khi người dùng cuộn gần tới, trình duyệt mới tải. Trang mở nhanh hơn và đỡ tốn dữ liệu di động.</p>
<p>Chỉ cần một thuộc tính: <code>loading="lazy"</code>.</p>
<pre><code class="language-html">&lt;!-- Ảnh ĐẦU TRANG (thứ người dùng thấy ngay): KHÔNG lazy, ưu tiên tải sớm --&gt;
&lt;img src="banner.jpg" width="1600" height="1000" fetchpriority="high" alt="Buổi họp CLB"&gt;

&lt;!-- Ảnh nằm dưới màn hình đầu tiên: lazy --&gt;
&lt;img src="thanh-vien-1.jpg" width="400" height="250" loading="lazy" alt="Bạn Lan thuyết trình"&gt;</code></pre>
<ul>
<li><strong>Luôn giữ <code>width</code>/<code>height</code>.</strong> Ảnh lazy chưa tải thì chưa có kích thước; thiếu hai số này, trang sẽ nhảy mạnh khi ảnh hiện.</li>
<li><strong>Không lazy cho ảnh đầu trang.</strong> Ảnh banner thường là phần tử LCP; làm lười nó sẽ <em>làm LCP chậm đi</em>. Lighthouse có audit riêng báo lỗi này. Thay vào đó, có thể thêm <code>fetchpriority="high"</code> (gợi ý trình duyệt tải ảnh này trước; mức hỗ trợ tuỳ trình duyệt, xem MDN).</li>
<li>Trình duyệt tự quyết <em>cách bao xa</em> thì bắt đầu tải: nó tải trước khi ảnh vào màn một đoạn để bạn không thấy ô trống. Khoảng đó khác giữa các trình duyệt và loại mạng.</li>
<li><code>loading="lazy"</code> cũng dùng được cho <code>&lt;iframe&gt;</code> (video nhúng), nhưng <em>không</em> dùng được cho ảnh nền đặt bằng CSS <code>background-image</code>.</li>
</ul>
<p><strong>Kiểm bằng mắt (mình không đo tự động được):</strong> Chrome chạy chế độ headless (không hiện cửa sổ) trong môi trường soạn bài không áp dụng lazy loading, nên mình không có số đo để in. Bạn tự kiểm rất dễ: mở hai trang <code>03-khong-lazy.html</code> và <code>04-co-lazy.html</code> (mỗi ảnh nằm cách nhau 4000px), mở DevTools → <strong>Network</strong> → bộ lọc <strong>Img</strong>, nạp lại trang, đếm số ảnh được tải <em>ngay</em>; rồi cuộn xuống và nhìn các dòng mới hiện ra. Trang không lazy tải cả 6; trang có lazy tải ít hơn nhiều lúc đầu.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — gắn <code>loading="lazy"</code> cho mọi ảnh, kể cả ảnh banner.</strong> Ảnh đầu trang bị trì hoãn thì LCP chậm lại, điểm Performance <em>giảm</em> thay vì tăng. Quy tắc: ảnh thấy ngay khi mở trang thì tải ngay; ảnh phía dưới thì lazy.</p></div>

<h3>Phần 5 — Hiệu năng ngoài ảnh: Lighthouse nói gì thì làm gì</h3>
<p>Sau ảnh, báo cáo Lighthouse hay nhắc tới các mục sau. Bài này chỉ điểm danh để bạn hiểu lời khuyên; chuyên sâu ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-4-seo-hieu-nang">bài 7.4</a>.</p>
<table><thead><tr><th>Lighthouse báo (ý chính)</th><th>Nghĩa là</th><th>Làm gì</th></tr></thead><tbody>
<tr><td>Loại bỏ tài nguyên chặn hiển thị (render-blocking)</td><td>Trình duyệt phải tải xong CSS/JS này rồi mới vẽ được trang</td><td>Đặt <code>&lt;script&gt;</code> kèm <code>defer</code>; chỉ nạp CSS cần thiết</td></tr>
<tr><td>Giảm JavaScript/CSS không dùng</td><td>Tải cả thư viện mà chỉ dùng một góc</td><td>Bỏ thư viện thừa; chỉ nạp phần cần</td></tr>
<tr><td>Thu nhỏ (minify) tệp</td><td>Mã còn khoảng trắng, chú thích</td><td>Để công cụ build làm khi xuất bản</td></tr>
<tr><td>Bật nén văn bản (gzip/brotli)</td><td>Máy chủ gửi HTML/CSS/JS ở dạng chưa nén</td><td>Bật nén ở máy chủ, ví dụ nginx có sẵn lệnh cấu hình nén</td></tr>
<tr><td>Dùng chính sách cache hiệu quả</td><td>Mỗi lần ghé lại đều tải lại tệp không đổi</td><td>Máy chủ gửi header <code>Cache-Control</code> phù hợp</td></tr>
<tr><td>Font chữ chặn hoặc làm nhảy chữ</td><td>Chữ chờ font tải rồi mới hiện, hoặc đổi font gây nhảy</td><td>Ít họ font; dùng <code>font-display: swap</code></td></tr>
<tr><td>Giảm tác động của mã bên thứ ba</td><td>Script quảng cáo, chat, thống kê làm trang chậm</td><td>Chỉ nhúng khi cần; nạp muộn; xem mục kẻ xấu bên dưới</td></tr>
</tbody></table>
<p>Với CLS (nhảy bố cục), ngoài ảnh thiếu kích thước còn có: quảng cáo hoặc khung nhúng chưa chừa chỗ, và font tải muộn làm chữ đổi hình. Cách chung là <strong>chừa chỗ trước</strong> cho mọi thứ sẽ hiện ra sau.</p>

<h3>Phần 6 — Quy trình thử nghiệm: làm như nhà khoa học</h3>
<p>Từ "experiment" (thử nghiệm) trong tên bài nghĩa là: <strong>đừng sửa mò, hãy đo trước và sau</strong>.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Đo trước</span><span class="lz-d">Chạy Lighthouse, ghi điểm và các số LCP/CLS/TBT.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Chọn một vấn đề</span><span class="lz-d">Lỗi nặng nhất trong báo cáo, ví dụ ảnh banner 3 MB.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Sửa một thứ</span><span class="lz-d">Chỉ một thay đổi, để biết cái gì có tác dụng.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Đo lại</span><span class="lz-d">Cùng máy, cùng cách chạy, ẩn danh, vài lần.</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Ghi nhật ký</span><span class="lz-d">Trước/sau, đã sửa gì, kết luận. Lặp lại.</span></div>
</div>
<p><strong>Bảng thử tối thiểu</strong> trước khi nộp đồ án:</p>
<table><thead><tr><th>Trình duyệt / thiết bị</th><th>Cỡ màn gợi ý</th><th>Kiểm gì</th></tr></thead><tbody>
<tr><td>Chrome trên laptop</td><td>1280px</td><td>Bố cục chuẩn, Lighthouse, Console không đỏ</td></tr>
<tr><td>Chrome device mode</td><td>360px (dọc), 768px</td><td>Không cuộn ngang, nút đủ to</td></tr>
<tr><td>Firefox</td><td>1280px, 360px</td><td>CSS có khác không</td></tr>
<tr><td>Safari (Mac hoặc iPhone nếu có)</td><td>iPhone cỡ nhỏ</td><td>Ô nhập có phóng to khi chạm, thanh địa chỉ co giãn</td></tr>
<tr><td>Điện thoại Android thật</td><td>màn thật</td><td>Cảm giác bấm, tốc độ thật</td></tr>
<tr><td>Phóng to 200% + bàn phím</td><td>—</td><td>Reflow và thứ tự Tab</td></tr>
</tbody></table>
<p><strong>Mẫu nhật ký:</strong> <em>Ngày — thiết bị/trình duyệt — Lighthouse (Performance/Accessibility/Best Practices/SEO) — vấn đề — thay đổi — kết quả sau — còn lại gì.</em></p>

<h3>Chạy thử từng bước</h3>
<p>Làm trên Mac hoặc Windows với VS Code và Chrome. Tất cả tệp mẫu nằm trong thư mục <code>chay/wed201c-d4-5-thu-nghiem-kiem-tra/</code> của bài (gồm cả thư mục <code>anh/</code>).</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mở trang hỏng, nhìn tận mắt</div><div class="lz-nsub">Mở <code>01-trang-loi.html</code> bằng Live Server. F12 → bật device mode (<code>Ctrl/Cmd</code>+<code>Shift</code>+<code>M</code>), chọn 360px. Thấy: thanh cuộn ngang, chữ bé, ảnh to tràn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tìm thủ phạm bằng Console</div><div class="lz-nsub">Dán đoạn lệnh ở Phần 2 vào tab Console. Tìm các thẻ ngoài cùng: <code>DIV banner</code>, <code>IMG</code>, <code>TABLE</code>, mỗi thẻ có số "right" lớn hơn 360. Chính chúng gây tràn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chạy Lighthouse trên trang hỏng</div><div class="lz-nsub">DevTools → tab Lighthouse (nếu không thấy, bấm dấu <code>»</code>) → chọn Mobile, tick cả bốn hạng mục → <em>Analyze page load</em>. Thấy: bốn vòng điểm và danh sách lỗi; hãy tìm các lỗi giống kết quả của <code>22-mini-kiem-toan.mjs</code> (thiếu alt, thiếu title…). <strong>Ghi lại điểm của bạn.</strong></div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Xem tab Network</div><div class="lz-nsub">Tab Network → nạp lại (<code>Ctrl/Cmd</code>+<code>R</code>). Thấy: <code>goc-1600.png</code> nặng nhất; ghi kích thước ở cột Size.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Mở trang sửa, so sánh</div><div class="lz-nsub">Mở <code>02-trang-sua.html</code>, device mode 360px: không cuộn ngang. Chạy lại Lighthouse, ghi điểm, so với bước 3. Network: ảnh nhẹ hơn nhiều.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Thử lazy loading</div><div class="lz-nsub">Mở <code>03-khong-lazy.html</code> rồi <code>04-co-lazy.html</code>, Network → Img, nạp lại, đếm số ảnh tải ngay; rồi cuộn xuống xem các dòng mới. Nếu cả hai trang vẫn tải hết, giãn khoảng cách hơn (đổi <code>4000px</code> thành số lớn hơn).</div></div></div>
  <div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Chạy các tệp Node</div><div class="lz-nsub">Chạy <code>node 21-tuong-phan.mjs</code> và <code>node 22-mini-kiem-toan.mjs</code>; đổi màu chữ thử vài lần để thấy tỉ số tương phản đổi.</div></div></div>
  <div class="lz-node"><span class="lz-badge">8</span><div class="lz-nbody"><div class="lz-ntitle">Lighthouse bằng dòng lệnh (tuỳ chọn)</div><div class="lz-nsub">Chạy lệnh dưới đây trên máy bạn (cần có mạng). Bài không in kết quả vì điểm phụ thuộc máy của bạn.</div></div></div>
</div>
<pre><code class="language-bash"><span class="tok-comment"># Cần Node. Lần đầu npx sẽ hỏi cài lighthouse. Cần trang đang chạy ở địa chỉ dưới.</span>
npx lighthouse http://localhost:5500/02-trang-sua.html --view &#92;
  --only-categories=performance,accessibility,best-practices,seo</code></pre>
<p>Phần <code>&#92;</code> ở cuối dòng là dấu nối dòng trong terminal của Mac. Trên Windows PowerShell dùng dấu <code>&#96;</code> hoặc gõ cả lệnh trên một dòng.</p>

<h3>Góc kẻ xấu và sự cố thật</h3>
<ul>
<li><strong>Trợ năng bị kiện (2019).</strong> Trong vụ <em>Robles kiện Domino's Pizza</em> ở Mỹ, một người mù cho rằng website và ứng dụng của hãng không dùng được với trình đọc màn hình nên không đặt bánh được. Toà phúc thẩm Liên bang vùng 9 xử vụ này năm 2019, và Toà án Tối cao Mỹ từ chối xem lại cùng năm, nên vụ kiện được tiếp tục ở toà cấp dưới. Bài học cho nghề: trợ năng không chỉ là "làm cho đẹp", nó có thể là yêu cầu pháp lý. <em>Cách phòng:</em> chạy bộ kiểm tự động, rồi kiểm tay bằng bàn phím và trình đọc màn hình (Phần 3).</li>
<li><strong>Mã bên thứ ba bị cài độc (polyfill.io, 2024).</strong> Rất nhiều website nhúng một script từ tên miền polyfill.io. Sau khi dự án đổi chủ, theo báo cáo của hãng bảo mật Sansec ngày 25/6/2024, script bị chèn mã độc và ảnh hưởng hơn 100 nghìn trang web. Bài học: <em>mỗi script bên ngoài bạn nhúng là một cánh cửa</em>, vừa làm chậm trang vừa là rủi ro an toàn. <em>Cách phòng:</em> hạn chế mã bên thứ ba; tự lưu tệp trên máy chủ của mình khi được; dùng Subresource Integrity (thuộc tính <code>integrity</code> kiểm mã băm của tệp) khi bắt buộc nhúng CDN; xem lại danh sách script định kỳ. Lighthouse có mục báo tác động của mã bên thứ ba lên tốc độ.</li>
</ul>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Đây là dạng câu, không phải câu đề thật.</p>
<ol>
<li><strong>TE.</strong> Trang chỉ có thanh cuộn ngang trên điện thoại. Bước đầu tiên đúng nhất? (A) thêm <code>overflow-x: hidden</code> cho body (B) tìm phần tử rộng hơn màn bằng DevTools rồi sửa (C) giảm cỡ chữ toàn trang (D) xoá thẻ viewport. <strong>Đáp án B.</strong> A chỉ giấu triệu chứng và cắt mất nội dung; D còn làm tệ hơn.</li>
<li><strong>TE.</strong> Giá trị viewport nào là lỗi trợ năng? (A) <code>width=device-width, initial-scale=1</code> (B) <code>width=device-width, user-scalable=no</code> (C) <code>width=device-width</code> (D) <code>initial-scale=1</code>. <strong>Đáp án B</strong> vì chặn người dùng phóng to.</li>
<li><strong>TE.</strong> Ảnh nào KHÔNG nên đặt <code>loading="lazy"</code>? (A) ảnh ở cuối trang (B) ảnh banner lớn nhất, hiện ngay khi mở trang (C) ảnh trong thư viện ở dưới (D) khung video nhúng ở dưới. <strong>Đáp án B</strong> vì nó thường là phần tử LCP; làm lười sẽ làm chậm LCP.</li>
<li><strong>TE.</strong> Cái nào KHÔNG phải hạng mục Lighthouse? (A) Performance (B) Accessibility (C) Best Practices (D) Security. <strong>Đáp án D.</strong> Bốn hạng mục là Performance, Accessibility, Best Practices, SEO.</li>
<li><strong>TE.</strong> Ảnh 3 MB, chỉ hiển thị rộng 300px. Cách sửa hiệu quả nhất? (A) <code>width: 300px</code> trong CSS (B) đổi cỡ và nén lại tệp ảnh (C) <code>display: none</code> (D) tăng cỡ chữ. <strong>Đáp án B.</strong> A chỉ đổi hình thể hiện, <em>tệp vẫn 3 MB</em> phải tải.</li>
<li><strong>PE (dạng thường gặp).</strong> Cho một trang có sẵn lỗi (thiếu <code>alt</code>, thiếu viewport, ảnh tràn, nút nhỏ); sửa trong thời gian giới hạn và trang phải không cuộn ngang ở 360px. Chuẩn bị: thuộc lòng danh sách lỗi ở Phần 2 và kiểm bằng device mode.</li>
</ol>
<p><strong>Bẫy hay sai:</strong> nhầm "Lighthouse 100 = trang hoàn hảo"; cho rằng giả lập thay được máy thật; gắn lazy cho ảnh banner; chặn phóng to để "đẹp".</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Ma trận kiểm thử</strong> (danh sách trình duyệt/thiết bị cần hỗ trợ) do nhóm QA và sản phẩm thống nhất dựa trên số liệu người dùng thật, không đoán.</li>
<li><strong>Kiểm tự động.</strong> Lighthouse chạy trong pipeline CI (dùng công cụ Lighthouse CI) với "ngân sách hiệu năng" (performance budget: ngưỡng tối đa, vượt thì build đỏ). Playwright có thể chạy cùng một bài kiểm trên Chromium, Firefox và WebKit.</li>
<li><strong>Máy thật qua đám mây.</strong> Các dịch vụ như BrowserStack cho thuê nhiều điện thoại/trình duyệt thật để thử từ xa.</li>
<li><strong>Theo dõi người dùng thật</strong> (field data) sau khi phát hành, vì lab không thấy hết.</li>
<li><strong>Checklist trước khi merge:</strong> alt, label, tương phản, kích thước ảnh, lazy cho ảnh dưới màn hình, không cuộn ngang ở 360px.</li>
</ul>
<div class="note-ct"><p><strong>Trang cuongthai.com:</strong> frontend Next.js chạy sau nginx. Với một site như vậy, các việc bên trên (ảnh đúng cỡ, nén văn bản ở nginx, kiểm bằng Lighthouse trước khi đưa lên) là việc thường xuyên, không phải làm một lần.</p></div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Trang chạy nhanh trên máy bạn nhưng người dùng nói chậm. Bạn làm gì?"</strong> Trả lời: máy dev mạnh và mạng tốt không giống người dùng. Mình đo bằng Lighthouse ở chế độ mobile (mạng/CPU giả lập chậm), xem field data nếu có, tìm phần tử LCP và các tài nguyên nặng ở tab Network, rồi sửa từng thứ và đo lại.</li>
<li><strong>"Lighthouse 100 điểm thì trang đã tốt chưa?"</strong> Chưa chắc. Đó là lab data trên một máy; công cụ tự động chỉ bắt một phần lỗi trợ năng; điểm cũng dao động. Cần field data và kiểm tay.</li>
<li><strong>"Khi nào dùng lazy loading, khi nào không?"</strong> Dùng cho ảnh/iframe nằm dưới màn hình đầu; không dùng cho ảnh LCP ở đầu trang. Luôn khai <code>width</code>/<code>height</code> để tránh nhảy bố cục.</li>
</ul>

<h3>Liên kết với khoá khác</h3>
<p>Phần nền này bạn có thể đã học ở khoá Nền tảng Web: <a href="/courses/web-foundations/learn?lessonSlug=wf-3-5-responsive">bài 3.5 — Thiết kế responsive</a> và <a href="/courses/web-foundations/learn?lessonSlug=wf-2-5-tables-media-a11y">bài 2.5 — Bảng, media và khả năng tiếp cận</a>. Muốn học sâu: <a href="/courses/web-foundations/learn?lessonSlug=wf-14-4-performance">bài 14.4 — Đo hiệu năng</a>; <a href="/courses/react/learn?lessonSlug=rx-8-3-lazy">khoá React bài 8.3 — Tải lười và ảnh</a> và <a href="/courses/react/learn?lessonSlug=rx-8-4-a11y">bài 8.4 — Component dễ tiếp cận, kiểm bằng axe</a>. Về SEO (hạng mục thứ tư của Lighthouse): khoá <a href="/courses/seo-analytics">SEO &amp; Analytics for the Web</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chép thư mục mẫu về máy. Mở <code>01-trang-loi.html</code> bằng Live Server, device mode 360px, chạy Lighthouse (Mobile, bốn hạng mục). <strong>Ghi lại bốn điểm</strong> và lỗi nặng nhất của mỗi hạng mục.</li>
<li>Sao chép trang hỏng thành <code>trang-cua-ban.html</code>. Sửa <strong>từng lỗi một</strong> theo thứ tự: viewport + lang + title, ảnh (alt, width/height, đổi sang ảnh nhẹ), tràn ngang, chữ và tương phản, cỡ nút. Sau mỗi lỗi, tải lại ở 360px.</li>
<li>Chạy lại Lighthouse, ghi bốn điểm mới và so sánh trước/sau trong một bảng nhật ký (mẫu ở Phần 6).</li>
<li>Chạy <code>node 21-tuong-phan.mjs</code>, đổi màu nút của một đồ án bạn đang làm, kiểm xem có đạt 4,5 : 1 không.</li>
<li>Thử mở trang trên điện thoại thật cùng Wi-Fi (cách ở Phần 1) và ghi một lỗi mà device mode không thấy (nếu có).</li>
</ol>
<p><strong>Đạt khi:</strong> ở 360px trang của bạn không cuộn ngang; mọi nút và link bạn đo được cao ít nhất 44px (hoặc đạt ngoại lệ khoảng cách và bạn giải thích được); bảng nhật ký có điểm trước/sau thật của bạn.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Lighthouse (công cụ chấm điểm trang)</span><span class="v">Công cụ của Google trong Chrome DevTools, chấm 4 hạng mục và liệt kê việc cần sửa.</span></div>
<div class="kv"><span class="k">Lazy loading (tải lười)</span><span class="v">Ảnh/iframe nằm xa chỉ tải khi người dùng cuộn gần tới; bật bằng <code>loading="lazy"</code>.</span></div>
<div class="kv"><span class="k">Horizontal overflow (tràn ngang)</span><span class="v">Nội dung rộng hơn màn hình khiến xuất hiện thanh cuộn ngang.</span></div>
<div class="kv"><span class="k">Tap target (mục tiêu chạm)</span><span class="v">Vùng người dùng bấm được (nút, link); nên rộng tối thiểu 24×24, tốt là 44×44 CSS px.</span></div>
<div class="kv"><span class="k">LCP / CLS / INP</span><span class="v">Ba chỉ số Core Web Vitals: ảnh lớn nhất hiện ra, mức nhảy bố cục, độ trễ khi bấm.</span></div>
<div class="kv"><span class="k">Lab data / field data (số đo phòng thí nghiệm / người dùng thật)</span><span class="v">Lab đo bằng một máy giả lập; field là số của người dùng thật.</span></div>
<div class="kv"><span class="k">Contrast ratio (tỉ số tương phản)</span><span class="v">Độ chênh sáng giữa chữ và nền; WCAG yêu cầu từ 4,5 : 1 với chữ thường.</span></div>
<div class="kv"><span class="k">Lossy / lossless (nén mất / không mất chi tiết)</span><span class="v">JPEG nén có mất chi tiết; PNG không mất.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Phải thử trên nhiều trình duyệt và máy thật; device mode là Chrome giả lập, không thay được máy thật.</li>
<li>Ba lỗi kinh điển: tràn ngang (tìm phần tử rộng hơn màn rồi sửa tại gốc), chữ quá nhỏ/nhạt (rem, ≥ 16px, tương phản ≥ 4,5 : 1), nút nhỏ và sát (24×24 tối thiểu, nên 44×44).</li>
<li>Lighthouse chấm Performance, Accessibility, Best Practices, SEO; điểm dao động và chỉ là lab data, không đuổi theo 100 bằng mọi giá.</li>
<li>Công cụ tự động chỉ bắt một phần lỗi trợ năng; phải kiểm tay bằng Tab, phóng to và trình đọc màn hình.</li>
<li>Ảnh: đúng cỡ trước, rồi đúng định dạng và chất lượng; <code>loading="lazy"</code> cho ảnh dưới màn hình, không cho ảnh LCP; luôn khai <code>width</code>/<code>height</code>.</li>
<li>Làm việc kiểu thử nghiệm: đo trước, sửa một thứ, đo lại, ghi nhật ký.</li>
</ul>
<p>Bài trước: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-4-bootstrap">4.4 — Dùng framework có sẵn: Bootstrap 5</a>. Bài kế tiếp: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-6-lab">4.6 — Lab chương 4 + Mốc dự án 4</a>.</p>

<a class="link-card" href="https://web.dev/articles/vitals" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">web.dev — Web Vitals</span><span class="lc-sub">Định nghĩa LCP, INP, CLS và ngưỡng "tốt" do Google công bố.</span></span>
</a>
<a class="link-card" href="https://web.dev/articles/browser-level-image-lazy-loading" target="_blank" rel="noopener">
  <span class="lc-ico">🖼</span>
  <span class="lc-body"><span class="lc-title">web.dev — Lazy loading ảnh ở cấp trình duyệt</span><span class="lc-sub">Cách dùng loading="lazy" và những chỗ không nên dùng.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/Accessibility/Guides/Understanding_WCAG/Perceivable/Color_contrast" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — Tương phản màu (Color contrast)</span><span class="lc-sub">Giải thích tỉ số 4,5:1 và 3:1 của WCAG, kèm ví dụ.</span></span>
</a>
<a class="link-card" href="https://web.dev/articles/accessible-tap-targets" target="_blank" rel="noopener">
  <span class="lc-ico">👆</span>
  <span class="lc-body"><span class="lc-title">web.dev — Mục tiêu chạm dễ bấm</span><span class="lc-sub">Vì sao nút cần đủ lớn và đủ cách nhau, kèm cách sửa.</span></span>
</a>
<a class="link-card" href="https://www.coursera.org/learn/responsivedesign" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera — Advanced Styling with Responsive Design (MOOC 4)</span><span class="lc-sub">Khoá gốc của môn; học song song với bài này để qua điều kiện thi.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.6 — 🧪 Lab 4: Rescue a page that breaks on phones + 🛠 Project milestone 4|||4.6 — 🧪 Lab 4: Cứu trang vỡ trên điện thoại + 🛠 Mốc dự án 4",
      slug: "wed201c-d4-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 4: sửa trang Tiệm xe Hoà Lạc hỏng responsive (viewport, media query, ảnh, chữ, Bootstrap, vùng chạm) bằng DevTools và hai bộ chấm tự động, rồi làm mốc dự án 4 cho đề tài của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">WED201c · Chapter 4 · Lesson 4.6 · 🧪 Lab + 🛠 Project milestone 4 · MOOC 4 – Modules 1–4, sessions 8–9</span>
<h2>A page that is nice only on a computer is a broken page: rescue it yourself, then make your project run smoothly on a phone</h2>
<p class="lead">Lessons 4.2–4.5 taught the pieces of responsive design one by one: viewport and media queries, fluid images and text, Bootstrap, testing. This lesson joins all four into ONE real job: take over a web page that is broken on phones, measure the faults with machines, fix each group of faults until two checkers give full marks — then apply the same routine to your own running project.</p>
<div class="callout ok"><p><strong>This part matches MOOC 4 – Advanced Styling with Responsive Design, Modules 1–4, sessions 8–9</strong> (closest match by the course outline; not checked video by video). The lab teaches no new theory: it makes you USE lessons 4.2–4.5. If you get stuck on a group of faults, go back to exactly that lesson (the lesson code is written next to every group).</p></div>
<h3>Scenario and brief: the bike shop gets its customers from phones</h3>
<p>In Lab 2 you built the interface of "Hoà Lạc Bike Shop" — a bicycle repair shop near the dormitory. Now the owner writes: "Students look at it on their phones. Your page is pretty on a computer and falls apart on a phone. Please fix it." A senior student built this page by only looking at a laptop, then left for an internship, leaving the page and a list of complaints. You take over — just like your first day of OJT (on-the-job training) at FPT Software: you receive <strong>someone else's code plus a ticket</strong> (a bug report), you rarely write from a blank page.</p>
<table><thead><tr><th>Users say</th><th>What you see</th><th>Group</th></tr></thead><tbody><tr><td>"On my phone the page looks like a shrunken computer page, tiny text."</td><td>no viewport tag</td><td>A1</td></tr><tr><td>"On a big laptop the bike cards show only two columns, lots of empty space."</td><td>two @media blocks in the wrong order</td><td>A2</td></tr><tr><td>"I have to swipe sideways to see the whole page."</td><td>a horizontal scrollbar; image, table, inputs stick out</td><td>B1</td></tr><tr><td>"The wheels in the pictures look like eggs."</td><td>stretched images</td><td>C1</td></tr><tr><td>"The banner is heavy, slow on a weak network; one picture has no description."</td><td>one image size for every screen; lazy in the wrong place; missing alt</td><td>C2</td></tr><tr><td>"The title fills the screen, the description text is too small to read."</td><td>fixed font sizes in px</td><td>D1</td></tr><tr><td>"On the Plans page: the menu does nothing, the three cards sit crookedly."</td><td>Bootstrap written in the old (v4) syntax</td><td>E1</td></tr><tr><td>"I tap the wrong button because buttons are tiny and too close."</td><td>tiny touch targets</td><td>F1</td></tr></tbody></table>
<p><strong>Brief:</strong> fix the site until the <strong>static checker gives 3/3</strong> and the <strong>browser checker gives 5/5</strong>. You may edit <code>index.html</code>, <code>dich-vu.html</code> and <code>css/style.css</code>; do NOT edit the checkers, and keep the class names <code>luoi</code> and <code>the</code> (the checker looks for them). Then finish the bug log and the project milestone below.</p>
<h3>The map: six groups of faults A–F — each is a lesson of Chapter 4</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">Group A — viewport and media queries (lesson 4.2)</div><div class="lz-nsub">The page lacks <code>&lt;meta name="viewport"&gt;</code>; two <code>@media (min-width)</code> blocks are in reverse order so the smaller block overrides the larger one.</div></div></div><div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">Group B — horizontal overflow (lessons 4.2 + 4.5)</div><div class="lz-nsub">Elements with a fixed width in px (a 1600px image, a 700px table, 400px inputs) are wider than a phone screen.</div></div></div><div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">Group C — fluid images (lessons 4.3 + 4.5)</div><div class="lz-nsub">Images forced to <code>width</code> and <code>height</code> at once (stretched); no <code>srcset</code>/<code>sizes</code>; the banner wrongly <code>lazy</code>; missing <code>alt</code>, <code>width</code>, <code>height</code>.</div></div></div><div class="lz-node"><span class="lz-badge">D</span><div class="lz-nbody"><div class="lz-ntitle">Group D — responsive text (lesson 4.3)</div><div class="lz-nsub"><code>html</code> forced to 12px, paragraph text 11–13px, the title fixed at 56px: nothing scales and the user's chosen font size is ignored.</div></div></div><div class="lz-node"><span class="lz-badge">E</span><div class="lz-nbody"><div class="lz-ntitle">Group E — Bootstrap 5 (lesson 4.4)</div><div class="lz-nsub">Bootstrap 4 class names (<code>ml-auto</code>, <code>data-toggle</code>, <code>form-group</code>, <code>no-gutters</code>); <code>col-4</code> columns without <code>row</code>; the JavaScript file is missing.</div></div></div><div class="lz-node"><span class="lz-badge">F</span><div class="lz-nbody"><div class="lz-ntitle">Group F — touch targets and auditing (lesson 4.5)</div><div class="lz-nsub">Links, buttons and inputs are about 18–22px tall: fingers miss them; nobody has run Lighthouse.</div></div></div></div>
<p>Eight checks (1 point each) are split between two checkers — the <strong>static</strong> one reads files with Node, the <strong>browser</strong> one opens headless Chrome at several widths:</p>
<table><thead><tr><th>Code</th><th>Lesson</th><th>Check</th><th>Checker</th></tr></thead><tbody><tr><td>A1</td><td>4.2</td><td>every page has a correct <code>&lt;meta name="viewport"&gt;</code>, no zoom lock</td><td>static (Node)</td></tr><tr><td>A2</td><td>4.2</td><td>bike grid: 1 column at 360px, 2 at 700px, 3 at 1000px</td><td>browser</td></tr><tr><td>B1</td><td>4.2, 4.5</td><td>no horizontal scroll at 320, 360, 700px</td><td>browser</td></tr><tr><td>C1</td><td>4.3</td><td>images keep their ratio (not stretched) at 360 and 1280px</td><td>browser</td></tr><tr><td>C2</td><td>4.3, 4.5</td><td><code>srcset</code>+<code>sizes</code> on the banner, banner NOT lazy, card images lazy, every image has alt/width/height</td><td>static (Node)</td></tr><tr><td>D1</td><td>4.3</td><td>root 16px; h1 fluid 24–40px at 360px and 44–64px at 1280px; paragraph text ≥ 16px</td><td>browser</td></tr><tr><td>E1</td><td>4.4</td><td>the <code>dich-vu.html</code> page uses Bootstrap 5 syntax correctly</td><td>static (Node)</td></tr><tr><td>F1</td><td>4.5</td><td>every link/button/input ≥ 44×44px at 360px</td><td>browser</td></tr></tbody></table>
<p>The routine for the whole lab — also the one you will use at a company and in the PE:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Measure</span><span class="lz-d">Run a checker or open device mode; write the number down, do not guess.</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Find the cause</span><span class="lz-d">DevTools: which element, which CSS rule is winning.</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Fix ONE thing</span><span class="lz-d">One group of faults, one fix, one commit.</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Measure again</span><span class="lz-d">Only when the score rises and no other score drops, go to the next group.</span></div></div>
<h3>Step 0 — Prepare the folder and the tools</h3>
<p>You need <strong>VS Code</strong>, <strong>Google Chrome</strong> and <strong>Node.js</strong> (type <code>node -v</code> in the Terminal; lesson 3.5 showed how). Create a folder <code>lab-4</code> with the structure below, then copy each file from the code blocks further down (the file name is written right above each block). Save every file as <strong>UTF-8</strong> so Vietnamese letters do not break.</p>
<pre><code class="language-text">lab-4/
  00-tao-anh.mjs           &lt;- makes the 9 PNG images for the site (run once)
  03-kiem-tinh.mjs         &lt;- the STATIC checker (Node)
  02-do-trinh-duyet.mjs    &lt;- the BROWSER checker (headless Chrome)
  04-kiem-moc.mjs          &lt;- the checker for PROJECT MILESTONE 4 (used at the end)
  khoi-dau/tiem-xe/        &lt;- YOU EDIT HERE
    index.html
    dich-vu.html
    css/style.css
    img/                   &lt;- created by 00-tao-anh.mjs</code></pre>
<div class="callout ok"><p>Open the site with VS Code <strong>Live Server</strong> (the Go Live button in the bottom bar) or double-click <code>index.html</code>. The two machine checkers need Chrome: on macOS and Windows at the default path it is found automatically; elsewhere set the environment variable <code>CHROME</code> (Windows PowerShell: <code>$env:CHROME = "C:&#92;Program Files&#92;Google&#92;Chrome&#92;Application&#92;chrome.exe"</code>). No Chrome? You can still do the lab with DevTools device mode — you just count columns and measure by hand instead of using the browser checker.</p></div>
<p>The first file makes the images. Every image draws a bicycle with two round wheels — if the browser stretches an image, the wheels become eggs and you see it at once. Run it from the <code>lab-4</code> folder:</p>
<pre><code class="language-javascript">// 00-tao-anh.mjs — makes sample PNG images with plain Node (downloads nothing). Each image draws a bicycle with two round wheels:
// if the browser stretches the picture, the round wheels become ovals — you see it at once.
// Run: node 00-tao-anh.mjs tiem-xe/img      (writes 9 images into that folder; creates it if missing)
import { writeFileSync, mkdirSync, statSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { resolve, join } from 'node:path';
const o = resolve(process.argv[2] ?? 'img');

// hand-written CRC-32 (works on every Node version; zlib.crc32 exists only in newer Node)
const BANG = Array.from({ length: 256 }, (_, n) =&gt; { let c = n; for (let k = 0; k &lt; 8; k++) c = c &amp; 1 ? 0xedb88320 ^ (c &gt;&gt;&gt; 1) : c &gt;&gt;&gt; 1; return c &gt;&gt;&gt; 0; });
const crc32 = (buf) =&gt; { let c = 0xffffffff; for (const b of buf) c = BANG[(c ^ b) &amp; 255] ^ (c &gt;&gt;&gt; 8); return (c ^ 0xffffffff) &gt;&gt;&gt; 0; };

function png(w, h, pixel) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y &lt; h; y++) {
    raw[y * (w * 3 + 1)] = 0;
    for (let x = 0; x &lt; w; x++) {
      const [r, g, b] = pixel(x, y);
      const o = y * (w * 3 + 1) + 1 + x * 3;
      raw[o] = r; raw[o + 1] = g; raw[o + 2] = b;
    }
  }
  const chunk = (type, data) =&gt; {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type), data]);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td) &gt;&gt;&gt; 0);
    return Buffer.concat([len, td, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

const doan = (px, py, ax, ay, bx, by) =&gt; { // distance from a point to a line segment
  const dx = bx - ax, dy = by - ay; let t = ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy);
  t = Math.max(0, Math.min(1, t)); return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
};

function xe(w, h, troi, dat, khung) {
  const u = Math.min(w, h), r = u * 0.2, day = h * 0.72, cx1 = w * 0.3, cx2 = w * 0.7;
  const net = Math.max(2, u * 0.018);
  return (x, y) =&gt; {
    if (y &gt; day + r) return dat;
    for (const cx of [cx1, cx2]) {
      const d = Math.hypot(x - cx, y - day);
      if (Math.abs(d - r) &lt; net * 1.6) return [30, 30, 30];
      if (d &lt; net * 1.6) return [30, 30, 30];
    }
    const yen = [(cx1 + cx2) / 2 - r * 0.2, day - r * 1.5], co = [cx2 - r * 0.2, day - r * 1.55];
    for (const [a, b, c, d] of [[cx1, day, yen[0], yen[1]], [yen[0], yen[1], cx2, day], [cx1, day, (cx1 + cx2) / 2, day], [(cx1 + cx2) / 2, day, yen[0], yen[1]], [(cx1 + cx2) / 2, day, co[0], co[1]], [co[0], co[1], cx2, day]])
      if (doan(x, y, a, b, c, d) &lt; net * 1.4) return khung;
    return troi(y / h);
  };
}
const troi = (a, b) =&gt; (t) =&gt; [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)];
const DS = [
  ['hero-480.png', 480, 270, troi([125, 190, 245], [225, 240, 252]), [84, 150, 84], [220, 38, 38]],
  ['hero-960.png', 960, 540, troi([125, 190, 245], [225, 240, 252]), [84, 150, 84], [220, 38, 38]],
  ['hero-1600.png', 1600, 900, troi([125, 190, 245], [225, 240, 252]), [84, 150, 84], [220, 38, 38]],
  ['xe-1.png', 800, 600, troi([250, 220, 160], [255, 245, 220]), [150, 120, 80], [37, 99, 235]],
  ['xe-2.png', 800, 600, troi([190, 225, 200], [235, 250, 240]), [100, 140, 100], [234, 88, 12]],
  ['xe-3.png', 800, 600, troi([200, 200, 235], [240, 240, 252]), [120, 120, 150], [22, 163, 74]],
  ['xe-4.png', 600, 800, troi([245, 190, 200], [252, 235, 238]), [160, 110, 120], [147, 51, 234]],
  ['xe-5.png', 800, 600, troi([160, 215, 235], [225, 245, 252]), [90, 140, 150], [220, 38, 38]],
  ['xe-6.png', 700, 700, troi([235, 210, 170], [250, 238, 215]), [140, 110, 70], [15, 23, 42]],
];
mkdirSync(o, { recursive: true });
for (const [ten, w, h, t, d, k] of DS) writeFileSync(join(o, ten), png(w, h, xe(w, h, t, d, k)));
for (const [ten, w, h] of DS) console.log(ten.padEnd(14), String(w + 'x' + h).padEnd(9), statSync(join(o, ten)).size, 'byte');</code></pre>
<pre><code class="language-bash">node 00-tao-anh.mjs khoi-dau/tiem-xe/img</code></pre>
<div class="out">hero-480.png   480x270   4014 byte
hero-960.png   960x540   9657 byte
hero-1600.png  1600x900  22474 byte
xe-1.png       800x600   9928 byte
xe-2.png       800x600   10024 byte
xe-3.png       800x600   9762 byte
xe-4.png       600x800   9328 byte
xe-5.png       800x600   10030 byte
xe-6.png       700x700   11022 byte</div>
<p>Three things worth noticing in the output: the three banner images share the 16:9 ratio but have different weights (hero-480 lightest, hero-1600 heaviest) — <code>srcset</code> will choose among them later; <code>xe-4</code> is a PORTRAIT image (600×800) and <code>xe-6</code> is SQUARE — those two test <code>object-fit</code>.</p>
<h3>Starter code: the "Hoà Lạc Bike Shop" page that is broken on phones</h3>
<p>Read carefully before you run it — even if you see no fault yet; that is how you train to read other people's code. File 1: <code>khoi-dau/tiem-xe/index.html</code>. Ask yourself: what is missing in <code>&lt;head&gt;</code>? which image lacks which attribute?</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
&lt;meta charset="utf-8"&gt;
&lt;title&gt;Tiệm xe Hoà Lạc — sửa nhanh, giá sinh viên&lt;/title&gt;
&lt;link rel="stylesheet" href="css/style.css"&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;header class="top"&gt;
  &lt;div class="wrap"&gt;
    &lt;a class="logo" href="index.html"&gt;Tiệm xe Hoà Lạc&lt;/a&gt;
    &lt;nav aria-label="Menu chính"&gt;
      &lt;ul&gt;
        &lt;li&gt;&lt;a href="#xe"&gt;Xe&lt;/a&gt;&lt;/li&gt;
        &lt;li&gt;&lt;a href="#gia"&gt;Giá&lt;/a&gt;&lt;/li&gt;
        &lt;li&gt;&lt;a href="#dat"&gt;Đặt lịch&lt;/a&gt;&lt;/li&gt;
        &lt;li&gt;&lt;a href="dich-vu.html"&gt;Gói&lt;/a&gt;&lt;/li&gt;
      &lt;/ul&gt;
    &lt;/nav&gt;
  &lt;/div&gt;
&lt;/header&gt;
&lt;section class="hero"&gt;
  &lt;div class="wrap"&gt;
    &lt;div class="hero-text"&gt;
      &lt;h1&gt;Sửa nhanh, giá sinh viên&lt;/h1&gt;
      &lt;p&gt;Cách cổng ký túc xá năm phút đi bộ. Bơm vá, thay sên, chỉnh phanh — lấy xe trong ngày.&lt;/p&gt;
      &lt;a class="nut" href="#dat"&gt;Đặt lịch sửa xe&lt;/a&gt;
    &lt;/div&gt;
    &lt;img class="hero-img" src="img/hero-1600.png" width="1600" height="900" loading="lazy" alt="Chiếc xe đạp đỏ dựng trước cửa tiệm"&gt;
  &lt;/div&gt;
&lt;/section&gt;
&lt;main class="wrap"&gt;
  &lt;section id="xe"&gt;
    &lt;h2&gt;Xe nổi bật&lt;/h2&gt;
    &lt;div class="luoi"&gt;
      &lt;article class="the"&gt;
        &lt;img src="img/xe-1.png" alt="Xe địa hình khung xanh dương"&gt;
        &lt;div class="noidung"&gt;&lt;h3&gt;Địa hình MTB 26&lt;/h3&gt;&lt;p&gt;Phanh đĩa, 21 tốc độ.&lt;/p&gt;&lt;a class="nut" href="#dat"&gt;Đặt xem xe&lt;/a&gt;&lt;/div&gt;
      &lt;/article&gt;
      &lt;article class="the"&gt;
        &lt;img src="img/xe-2.png" alt="Xe thành phố khung cam"&gt;
        &lt;div class="noidung"&gt;&lt;h3&gt;Thành phố City 26&lt;/h3&gt;&lt;p&gt;Giỏ trước, chắn bùn, đèn sẵn.&lt;/p&gt;&lt;a class="nut" href="#dat"&gt;Đặt xem xe&lt;/a&gt;&lt;/div&gt;
      &lt;/article&gt;
      &lt;article class="the"&gt;
        &lt;img src="img/xe-3.png" alt="Xe gấp khung xanh lá"&gt;
        &lt;div class="noidung"&gt;&lt;h3&gt;Xe gấp Fold 20&lt;/h3&gt;&lt;p&gt;Gấp gọn, bỏ vừa cốp xe.&lt;/p&gt;&lt;a class="nut" href="#dat"&gt;Đặt xem xe&lt;/a&gt;&lt;/div&gt;
      &lt;/article&gt;
      &lt;article class="the"&gt;
        &lt;img src="img/xe-4.png" alt="Xe đạp đua khung tím, ảnh dọc"&gt;
        &lt;div class="noidung"&gt;&lt;h3&gt;Xe đua Road 700&lt;/h3&gt;&lt;p&gt;Khung nhôm, nhẹ và nhanh.&lt;/p&gt;&lt;a class="nut" href="#dat"&gt;Đặt xem xe&lt;/a&gt;&lt;/div&gt;
      &lt;/article&gt;
      &lt;article class="the"&gt;
        &lt;img src="img/xe-5.png"&gt;
        &lt;div class="noidung"&gt;&lt;h3&gt;Xe trẻ em Kid 16&lt;/h3&gt;&lt;p&gt;Có bánh phụ tháo được.&lt;/p&gt;&lt;a class="nut" href="#dat"&gt;Đặt xem xe&lt;/a&gt;&lt;/div&gt;
      &lt;/article&gt;
      &lt;article class="the"&gt;
        &lt;img src="img/xe-6.png" alt="Xe cào cào khung đen, ảnh vuông"&gt;
        &lt;div class="noidung"&gt;&lt;h3&gt;Fixie Black&lt;/h3&gt;&lt;p&gt;Một líp, phong cách đường phố.&lt;/p&gt;&lt;a class="nut" href="#dat"&gt;Đặt xem xe&lt;/a&gt;&lt;/div&gt;
      &lt;/article&gt;
    &lt;/div&gt;
  &lt;/section&gt;
  &lt;section id="gia"&gt;
    &lt;h2&gt;Bảng giá sửa chữa&lt;/h2&gt;
    &lt;table class="bang-gia"&gt;
      &lt;caption&gt;Giá một số việc sửa phổ biến&lt;/caption&gt;
      &lt;thead&gt;&lt;tr&gt;&lt;th scope="col"&gt;Việc&lt;/th&gt;&lt;th scope="col"&gt;Thời gian&lt;/th&gt;&lt;th scope="col"&gt;Giá công&lt;/th&gt;&lt;th scope="col"&gt;Ghi chú&lt;/th&gt;&lt;/tr&gt;&lt;/thead&gt;
      &lt;tbody&gt;
        &lt;tr&gt;&lt;th scope="row"&gt;Vá săm&lt;/th&gt;&lt;td&gt;15 phút&lt;/td&gt;&lt;td&gt;15.000đ&lt;/td&gt;&lt;td&gt;Chưa gồm săm mới&lt;/td&gt;&lt;/tr&gt;
        &lt;tr&gt;&lt;th scope="row"&gt;Thay sên&lt;/th&gt;&lt;td&gt;30 phút&lt;/td&gt;&lt;td&gt;30.000đ&lt;/td&gt;&lt;td&gt;Sên tính riêng&lt;/td&gt;&lt;/tr&gt;
        &lt;tr&gt;&lt;th scope="row"&gt;Chỉnh phanh&lt;/th&gt;&lt;td&gt;20 phút&lt;/td&gt;&lt;td&gt;20.000đ&lt;/td&gt;&lt;td&gt;Cả hai bánh&lt;/td&gt;&lt;/tr&gt;
        &lt;tr&gt;&lt;th scope="row"&gt;Bảo dưỡng tổng&lt;/th&gt;&lt;td&gt;2 giờ&lt;/td&gt;&lt;td&gt;120.000đ&lt;/td&gt;&lt;td&gt;Tra dầu, siết ốc, cân vành&lt;/td&gt;&lt;/tr&gt;
      &lt;/tbody&gt;
    &lt;/table&gt;
  &lt;/section&gt;
  &lt;section id="dat"&gt;
    &lt;h2&gt;Đặt lịch sửa xe&lt;/h2&gt;
    &lt;form action="#" method="post"&gt;
      &lt;label&gt;Họ tên &lt;input type="text" name="ten" autocomplete="name" required&gt;&lt;/label&gt;
      &lt;label&gt;Số điện thoại &lt;input type="tel" name="sdt" autocomplete="tel" required&gt;&lt;/label&gt;
      &lt;label&gt;Việc cần sửa
        &lt;select name="viec"&gt;&lt;option&gt;Vá săm&lt;/option&gt;&lt;option&gt;Thay sên&lt;/option&gt;&lt;option&gt;Chỉnh phanh&lt;/option&gt;&lt;option&gt;Bảo dưỡng tổng&lt;/option&gt;&lt;/select&gt;
      &lt;/label&gt;
      &lt;button type="submit"&gt;Gửi yêu cầu&lt;/button&gt;
    &lt;/form&gt;
  &lt;/section&gt;
&lt;/main&gt;
&lt;footer class="chan"&gt;
  &lt;div class="wrap"&gt;
    &lt;p&gt;Tiệm xe Hoà Lạc — Khu Công nghệ cao Hoà Lạc, Hà Nội&lt;/p&gt;
    &lt;ul&gt;
      &lt;li&gt;&lt;a href="#xe"&gt;Về đầu danh sách xe&lt;/a&gt;&lt;/li&gt;
      &lt;li&gt;&lt;a href="dich-vu.html"&gt;Gói dịch vụ&lt;/a&gt;&lt;/li&gt;
    &lt;/ul&gt;
  &lt;/div&gt;
&lt;/footer&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p>File 2: <code>khoi-dau/tiem-xe/css/style.css</code>. Look at the units: where is a hard <code>px</code>, where <code>rem</code>, where is there an <code>@media</code>?</p>
<pre><code class="language-css">/* Hoà Lạc Bike Shop — the version from the senior student: nice on a computer, broken on a phone. */
* { box-sizing: border-box; }
html { font-size: 12px; }
body {
  margin: 0;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  font-size: 13px;
  line-height: 1.5;
  color: #1f2937;
  background: #fff;
}
a { color: #0b5ed7; }
.wrap { width: 1120px; max-width: 100%; margin: 0 auto; padding: 0 16px; }
h1 { font-size: 56px; line-height: 1.15; margin: 0 0 8px; }
h2 { font-size: 28px; margin: 32px 0 16px; }
h3 { font-size: 18px; margin: 0; }

/* top bar */
.top { background: #0f172a; position: sticky; top: 0; z-index: 10; }
.top .wrap { display: flex; align-items: center; justify-content: space-between; }
.logo { color: #fff; font-weight: 700; text-decoration: none; padding: 12px 0; }
.top ul, .chan ul { list-style: none; margin: 0; padding: 0; display: flex; }
.top li a, .chan li a { display: block; padding: 0 6px; font-size: 13px; line-height: 18px; color: #e2e8f0; text-decoration: none; }

/* hero */
.hero { background: #0f172a; color: #fff; padding: 24px 0; }
.hero .wrap { display: flex; align-items: center; gap: 32px; }
.hero-text { width: 560px; }
.hero-img { width: 1600px; height: 340px; }

/* buttons */
.nut, button {
  display: inline-block; padding: 2px 8px; border: 0; border-radius: 4px;
  background: #0b5ed7; color: #fff; font-size: 12px; text-decoration: none; cursor: pointer;
}

/* bike card grid */
.luoi { display: grid; gap: 16px; grid-template-columns: 1fr; }
@media (min-width: 900px) { .luoi { grid-template-columns: repeat(3, 1fr); } }
@media (min-width: 600px) { .luoi { grid-template-columns: repeat(2, 1fr); } }
.the { display: flex; flex-direction: column; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; }
.the img { width: 100%; height: 220px; }
.noidung { display: flex; flex-direction: column; gap: 8px; flex: 1; padding: 16px; }
.noidung p { margin: 0; font-size: 11px; }
.noidung .nut { margin-top: auto; }

/* table */
.bang-gia { width: 700px; border-collapse: collapse; }
.bang-gia caption { text-align: left; padding-bottom: 8px; font-weight: 600; }
.bang-gia th, .bang-gia td { padding: 8px 12px; border-bottom: 1px solid #e5e7eb; text-align: left; }

/* form */
form { display: grid; gap: 16px; }
label { display: grid; gap: 4px; font-weight: 600; }
input, select { width: 400px; height: 22px; font-size: 12px; border: 1px solid #64748b; border-radius: 4px; }

/* footer */
.chan { margin-top: 32px; background: #f1f5f9; padding: 16px 0; }
.chan li a { color: #0b5ed7; }</code></pre>
<p>File 3: <code>khoi-dau/tiem-xe/dich-vu.html</code> — the Plans page uses Bootstrap through a CDN. It needs the Internet when you open it in a browser. The previous author was used to Bootstrap 4:</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
&lt;meta charset="utf-8"&gt;
&lt;title&gt;Gói dịch vụ — Tiệm xe Hoà Lạc&lt;/title&gt;
&lt;link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css"&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;nav class="navbar bg-dark"&gt;
  &lt;div class="container"&gt;
    &lt;a class="navbar-brand text-white" href="index.html"&gt;Tiệm xe Hoà Lạc&lt;/a&gt;
    &lt;button class="navbar-toggler" type="button" data-toggle="collapse" data-target="#menu" aria-label="Mở menu"&gt;
      &lt;span class="navbar-toggler-icon"&gt;&lt;/span&gt;
    &lt;/button&gt;
    &lt;div class="collapse navbar-collapse" id="menu"&gt;
      &lt;ul class="navbar-nav ml-auto"&gt;
        &lt;li class="nav-item"&gt;&lt;a class="nav-link" href="index.html"&gt;Trang chủ&lt;/a&gt;&lt;/li&gt;
        &lt;li class="nav-item"&gt;&lt;a class="nav-link active" href="dich-vu.html"&gt;Gói dịch vụ&lt;/a&gt;&lt;/li&gt;
      &lt;/ul&gt;
    &lt;/div&gt;
  &lt;/div&gt;
&lt;/nav&gt;
&lt;main class="container py-4"&gt;
  &lt;h1 class="h2 mb-4"&gt;Gói bảo dưỡng cho sinh viên&lt;/h1&gt;
  &lt;div class="no-gutters"&gt;
    &lt;div class="col-4"&gt;
      &lt;div class="card h-100"&gt;
        &lt;div class="card-body d-flex flex-column"&gt;
          &lt;h2 class="h5 card-title"&gt;Cơ bản&lt;/h2&gt;
          &lt;p class="card-text"&gt;Bơm, tra dầu sên, kiểm tra phanh.&lt;/p&gt;
          &lt;p class="fw-bold mt-auto"&gt;50.000đ&lt;/p&gt;
          &lt;a class="btn btn-primary" href="index.html#dat"&gt;Đặt gói này&lt;/a&gt;
        &lt;/div&gt;
      &lt;/div&gt;
    &lt;/div&gt;
    &lt;div class="col-4"&gt;
      &lt;div class="card h-100"&gt;
        &lt;div class="card-body d-flex flex-column"&gt;
          &lt;h2 class="h5 card-title"&gt;Tiêu chuẩn&lt;/h2&gt;
          &lt;p class="card-text"&gt;Gói cơ bản cộng chỉnh líp, cân vành.&lt;/p&gt;
          &lt;p class="fw-bold mt-auto"&gt;120.000đ&lt;/p&gt;
          &lt;a class="btn btn-primary" href="index.html#dat"&gt;Đặt gói này&lt;/a&gt;
        &lt;/div&gt;
      &lt;/div&gt;
    &lt;/div&gt;
    &lt;div class="col-4"&gt;
      &lt;div class="card h-100"&gt;
        &lt;div class="card-body d-flex flex-column"&gt;
          &lt;h2 class="h5 card-title"&gt;Toàn diện&lt;/h2&gt;
          &lt;p class="card-text"&gt;Tháo rửa toàn bộ, thay sên và má phanh.&lt;/p&gt;
          &lt;p class="fw-bold mt-auto"&gt;250.000đ&lt;/p&gt;
          &lt;a class="btn btn-primary" href="index.html#dat"&gt;Đặt gói này&lt;/a&gt;
        &lt;/div&gt;
      &lt;/div&gt;
    &lt;/div&gt;
  &lt;/div&gt;
  &lt;form class="mt-4" action="#" method="post"&gt;
    &lt;div class="form-group"&gt;
      &lt;label for="email"&gt;Email nhận báo giá&lt;/label&gt;
      &lt;input class="form-control" type="email" id="email" name="email" required&gt;
    &lt;/div&gt;
    &lt;button class="btn btn-success" type="submit"&gt;Nhận báo giá&lt;/button&gt;
  &lt;/form&gt;
&lt;/main&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — seeing "responsive" and adding <code>@media</code> at once.</strong> Many faults in this lab need NO media query: the viewport tag, images, text units and touch targets are all foundation faults. How to avoid it: measure first (checker, DevTools), find the real cause, and only then choose the tool — a media query is just one of the six tools of Chapter 4.</p></div>
<h3>The two checkers of the lab: the static one and the browser one</h3>
<p>Checker 1 — <strong>static</strong>. It only reads the text of the HTML files with regular expressions (regex — search patterns for strings): it looks for <code>&lt;meta name="viewport"&gt;</code>, counts the candidates in <code>srcset</code>, looks for Bootstrap 4 class names. It needs no browser; every check prints ✓ or ✗ with the reason. Limit: it knows only whether text is present, not how the page looks.</p>
<pre><code class="language-javascript">// 03-kiem-tinh.mjs — the STATIC checker (reads files, needs no browser, no packages). Three checks: A1, C2, E1.
// Run: node 03-kiem-tinh.mjs &lt;site-folder&gt;      example: node 03-kiem-tinh.mjs khoi-dau/tiem-xe
import fs from 'node:fs';
import path from 'node:path';

const thuMuc = process.argv[2] ?? '.';
const doc = (f) =&gt; fs.readFileSync(path.resolve(thuMuc, f), 'utf8');
const thuoc = (tag) =&gt; Object.fromEntries([...tag.matchAll(/([a-z-]+)(?:="([^"]*)")?/g)].slice(1).map((m) =&gt; [m[1], m[2] ?? '']));
const cacThe = (html, ten) =&gt; [...html.matchAll(new RegExp('&lt;' + ten + '&#92;&#92;b[^&gt;]*&gt;', 'g'))].map((m) =&gt; ({ goc: m[0], ...thuoc(m[0]) }));
let diem = 0;
const ketQua = (ma, ten, loi) =&gt; { console.log(&#96;[&#36;{ma}] &#36;{ten}: &#36;{loi.length ? '✗' : '✓'}&#96;); loi.forEach((l) =&gt; console.log('     - ' + l)); if (!loi.length) diem++; };

// A1 — lesson 4.2: every page has a correct viewport tag, and zoom is not locked
{
  const loi = [];
  for (const f of fs.readdirSync(path.resolve(thuMuc)).filter((x) =&gt; x.endsWith('.html'))) {
    const m = cacThe(doc(f), 'meta').find((t) =&gt; t.name === 'viewport');
    if (!m) { loi.push(&#96;&#36;{f}: thiếu &lt;meta name="viewport"&gt;&#96;); continue; }
    const c = m.content.replace(/&#92;s/g, '');
    if (!/width=device-width/.test(c)) loi.push(&#96;&#36;{f}: viewport thiếu width=device-width&#96;);
    if (!/initial-scale=1/.test(c)) loi.push(&#96;&#36;{f}: viewport thiếu initial-scale=1&#96;);
    if (/user-scalable=(no|0)|maximum-scale=1(&#92;.0)?(,|$)/.test(c)) loi.push(&#96;&#36;{f}: viewport khoá zoom (user-scalable/maximum-scale) — hại trợ năng&#96;);
  }
  ketQua('A1', 'thẻ viewport đúng ở mọi trang (bài 4.2)', loi);
}

// C2 — lessons 4.3 + 4.5: the hero image has srcset+sizes and is NOT lazy; card images are lazy; every image has alt, width, height
{
  const loi = [];
  const imgs = cacThe(doc('index.html'), 'img');
  const hero = imgs.find((i) =&gt; /&#92;bhero-img&#92;b/.test(i.class ?? ''));
  if (!hero) loi.push('không thấy ảnh class="hero-img"');
  else {
    const ung = (hero.srcset ?? '').split(',').filter((x) =&gt; /&#92;s&#92;d+w&#92;s*$/.test(x.trim()));
    if (ung.length &lt; 2) loi.push(&#96;hero: srcset cần ≥ 2 ứng viên dạng "tệp 480w" (có &#36;{ung.length})&#96;);
    if (!hero.sizes) loi.push('hero: có srcset dạng w thì phải có sizes');
    if (hero.loading === 'lazy') loi.push('hero: KHÔNG được loading="lazy" (ảnh đầu trang cần tải sớm)');
  }
  imgs.filter((i) =&gt; !/&#92;bhero-img&#92;b/.test(i.class ?? '')).forEach((i) =&gt; {
    if (i.loading !== 'lazy') loi.push(&#96;&#36;{i.src}: ảnh dưới màn hình đầu cần loading="lazy"&#96;);
  });
  imgs.forEach((i) =&gt; {
    if (i.alt === undefined || !/alt="[^"]{6,}"/.test(i.goc)) loi.push(&#96;&#36;{i.src}: thiếu alt mô tả (≥ 6 ký tự)&#96;);
    if (!i.width || !i.height) loi.push(&#96;&#36;{i.src}: thiếu width/height (trang sẽ "nhảy" khi ảnh tải xong)&#96;);
  });
  ketQua('C2', 'ảnh: srcset, lazy đúng chỗ, alt, width/height (bài 4.3, 4.5)', loi);
}

// E1 — lesson 4.4: the Bootstrap 5 page uses correct v5 syntax
{
  const loi = [], h = doc('dich-vu.html');
  if (!/bootstrap@5[^"]*&#92;/css&#92;/bootstrap(&#92;.min)?&#92;.css/.test(h)) loi.push('thiếu &lt;link&gt; tới bootstrap@5 CSS');
  if (!/bootstrap@5[^"]*&#92;/js&#92;/bootstrap&#92;.bundle(&#92;.min)?&#92;.js/.test(h)) loi.push('thiếu &lt;script&gt; bootstrap.bundle (nút menu thu gọn cần nó)');
  const dsV4 = [[/&#92;bml-(auto|&#92;d)&#92;b|&#92;bmr-(auto|&#92;d)&#92;b/, 'ml-/mr-* (v5: ms-/me-*)'], [/data-toggle=|data-target=/, 'data-toggle/data-target (v5: data-bs-toggle/data-bs-target)'], [/&#92;bform-group&#92;b/, 'form-group (v5 bỏ; dùng mb-3)'], [/&#92;bno-gutters&#92;b/, 'no-gutters (v5: g-0)']];
  for (const [re, ten] of dsV4) if (re.test(h)) loi.push('còn tên lớp của v4: ' + ten);
  if (!/class="container/.test(h)) loi.push('thiếu .container');
  if (!/class="row&#92;b/.test(h)) loi.push('thiếu .row bọc các cột');
  const cot = [...h.matchAll(/class="(col-[^"]*)"/g)].map((m) =&gt; m[1]);
  const thieu = cot.filter((c) =&gt; !/&#92;bcol-12&#92;b/.test(c) || !/&#92;bcol-md-&#92;d+&#92;b/.test(c) || !/&#92;bcol-lg-&#92;d+&#92;b/.test(c));
  if (cot.length &lt; 3) loi.push(&#96;cần ≥ 3 cột (có &#36;{cot.length})&#96;);
  if (thieu.length) loi.push(&#96;&#36;{thieu.length} cột chưa có đủ col-12 + col-md-* + col-lg-* (vd: "&#36;{thieu[0]}")&#96;);
  if (!/navbar-expand-(sm|md|lg)/.test(h)) loi.push('navbar thiếu navbar-expand-* (không thu gọn được)');
  if (!/data-bs-toggle="collapse"/.test(h)) loi.push('nút menu thiếu data-bs-toggle="collapse"');
  ketQua('E1', 'trang dich-vu.html dùng Bootstrap 5 đúng (bài 4.4)', loi);
}
console.log(&#96;Điểm tĩnh: &#36;{diem} / 3&#96;);</code></pre>
<p>Checker 2 — <strong>browser</strong>. It opens headless Chrome (runs without a window), puts <code>index.html</code> into five <code>&lt;iframe&gt;</code> elements 320, 360, 700, 1000, 1280px wide. The main trick: <strong>every iframe has its own viewport</strong>, so the <code>@media</code> inside follows the iframe width — one opening gives five screen sizes. Then it asks the DOM using <code>getBoundingClientRect()</code> (the real box of an element) and <code>getComputedStyle()</code> (the final CSS value after the cascade). It measures; it does not guess.</p>
<pre><code class="language-javascript">// 02-do-trinh-duyet.mjs — the BROWSER checker: opens index.html in headless Chrome at several widths, then asks the DOM.
// Each page is put into an &lt;iframe&gt; of a given width; an iframe has its own viewport, so @media follows the iframe width.
// Run: node 02-do-trinh-duyet.mjs &lt;site-folder&gt;      example: node 02-do-trinh-duyet.mjs khoi-dau/tiem-xe
// Needs Google Chrome. If it is not found automatically: set the environment variable CHROME to the path of chrome (Windows: chrome.exe).
import { writeFileSync, unlinkSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const dir = dirname(fileURLToPath(import.meta.url));
const thuMuc = process.argv[2] ?? '.';
const MAC = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const WIN = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const CHROME = process.env.CHROME || (existsSync(MAC) ? MAC : existsSync(WIN) ? WIN : 'google-chrome');
const trang = pathToFileURL(path.resolve(thuMuc, 'index.html')).href;
const RONG = [320, 360, 700, 1000, 1280];

// This function runs INSIDE the browser: it receives the iframe document + the width and returns an object of measurements.
const doTrongTrinhDuyet = &#96;(d, w, win) =&gt; {
  const gcs = (e, p) =&gt; win.getComputedStyle(e, p);
  const hienThi = (e) =&gt; { const r = e.getBoundingClientRect(); return r.width &gt; 0 &amp;&amp; r.height &gt; 0 &amp;&amp; gcs(e).visibility !== 'hidden'; };
  const kq = {};
  // columns of the card grid
  kq.cot = new Set([...d.querySelectorAll('.the')].map((c) =&gt; Math.round(c.getBoundingClientRect().left))).size;
  // horizontal overflow: the whole page, plus the elements that pass the right edge (ignore elements inside the self-scrolling frame .cuon)
  kq.scrollWidth = d.documentElement.scrollWidth;
  const vuot = (e) =&gt; { const r = e.getBoundingClientRect(); return r.width &gt; 0 &amp;&amp; r.right &gt; w + 1 &amp;&amp; !e.closest('.cuon'); };
  kq.vuot = [...d.body.querySelectorAll('*')].filter((e) =&gt; vuot(e) &amp;&amp; !(e.parentElement !== d.body &amp;&amp; vuot(e.parentElement)))
    .map((e) =&gt; e.tagName.toLowerCase() + (e.className &amp;&amp; typeof e.className === 'string' ? '.' + e.className.split(' ')[0] : '') + '(phải=' + Math.round(e.getBoundingClientRect().right) + ')');
  // stretched images: default object-fit (fill) while the displayed ratio differs from the original ratio
  kq.meo = [...d.querySelectorAll('img')].filter((i) =&gt; i.naturalWidth &gt; 0 &amp;&amp; hienThi(i)).filter((i) =&gt; {
    const r = i.getBoundingClientRect();
    return gcs(i).objectFit === 'fill' &amp;&amp; Math.abs(r.width / r.height - i.naturalWidth / i.naturalHeight) / (i.naturalWidth / i.naturalHeight) &gt; 0.02;
  }).map((i) =&gt; i.getAttribute('src'));
  kq.chuaTai = [...d.querySelectorAll('img')].filter((i) =&gt; !i.complete || i.naturalWidth === 0).length;
  // text
  kq.htmlPx = parseFloat(gcs(d.documentElement).fontSize);
  const h1 = d.querySelector('h1'); kq.h1 = h1 ? parseFloat(gcs(h1).fontSize) : 0;
  let nho = 1e9; d.body.querySelectorAll('*').forEach((e) =&gt; { if ([...e.childNodes].some((n) =&gt; n.nodeType === 3 &amp;&amp; n.textContent.trim()) &amp;&amp; hienThi(e)) nho = Math.min(nho, parseFloat(gcs(e).fontSize)); });
  kq.chuNho = nho;
  kq.pNho = Math.min(...[...d.querySelectorAll('p')].map((p) =&gt; parseFloat(gcs(p).fontSize)));
  // touch targets
  kq.beChamTay = [...d.querySelectorAll('a, button, input, select, textarea')].filter(hienThi).map((e) =&gt; ({ e, r: e.getBoundingClientRect() }))
    .filter(({ r }) =&gt; r.width &lt; 44 || r.height &lt; 44)
    .map(({ e, r }) =&gt; e.tagName.toLowerCase() + ' "' + (e.textContent.trim().slice(0, 12) || e.name || e.type) + '" ' + Math.round(r.width) + 'x' + Math.round(r.height));
  return kq;
}&#96;;

const html = &#96;&lt;!DOCTYPE html&gt;&lt;html&gt;&lt;body&gt;
&#36;{RONG.map((w, i) =&gt; &#96;&lt;iframe id="f&#36;{i}" src="&#36;{trang}" width="&#36;{w}" height="2400" frameborder="0"&gt;&lt;/iframe&gt;&lt;br&gt;&#96;).join('&#92;n')}
&lt;script&gt;
const doTrong = &#36;{doTrongTrinhDuyet};
window.addEventListener('load', () =&gt; setTimeout(() =&gt; {
  const kq = &#36;{JSON.stringify(RONG)}.map((w, i) =&gt; { const f = document.getElementById('f' + i); return doTrong(f.contentDocument, w, f.contentWindow); });
  document.body.innerHTML = '&lt;pre id="result"&gt;&lt;/pre&gt;';
  document.getElementById('result').textContent = JSON.stringify(kq);
}, 1500));
&lt;/script&gt;&lt;/body&gt;&lt;/html&gt;&#96;;

const tmp = path.join(dir, '_tmp-do.html');
writeFileSync(tmp, html);
let dom;
try {
  dom = execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--hide-scrollbars', '--host-resolver-rules=MAP * ~NOTFOUND',
    '--window-size=1400,900', '--virtual-time-budget=10000', '--dump-dom', pathToFileURL(tmp).href],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 &lt;&lt; 26 });
} finally { unlinkSync(tmp); }
const m = dom.match(/&lt;pre id="result"&gt;([&#92;s&#92;S]*?)&lt;&#92;/pre&gt;/);
if (!m) { console.log('KHÔNG có kết quả — kiểm tra đường dẫn Chrome (biến CHROME) và thư mục site'); process.exit(1); }
const giai = (s) =&gt; s.replace(/&amp;lt;/g, '&lt;').replace(/&amp;gt;/g, '&gt;').replace(/&amp;quot;/g, '"').replace(/&amp;amp;/g, '&amp;');
const so = JSON.parse(giai(m[1]));
const o = Object.fromEntries(RONG.map((w, i) =&gt; [w, so[i]]));

let diem = 0;
const ketQua = (ma, ten, loi) =&gt; { console.log(&#96;[&#36;{ma}] &#36;{ten}: &#36;{loi.length ? '✗' : '✓'}&#96;); loi.forEach((l) =&gt; console.log('     - ' + l)); if (!loi.length) diem++; };

// A2 — lesson 4.2: number of columns 1 → 2 → 3
{
  const can = { 360: 1, 700: 2, 1000: 3 }, loi = [];
  const dong = Object.entries(can).map(([w, c]) =&gt; &#96;&#36;{w}px→&#36;{o[w].cot} cột (cần &#36;{c})&#96;);
  for (const [w, c] of Object.entries(can)) if (o[w].cot !== c) loi.push(&#96;ở &#36;{w}px có &#36;{o[w].cot} cột, cần &#36;{c}&#96;);
  console.log('     ' + dong.join(' | '));
  ketQua('A2', 'lưới thẻ xe 1 → 2 → 3 cột đúng bề rộng (bài 4.2)', loi);
}
// B1 — lessons 4.2 + 4.5: no horizontal scrolling
{
  const loi = [];
  for (const w of [320, 360, 700]) if (o[w].scrollWidth &gt; w) loi.push(&#96;ở &#36;{w}px: trang rộng &#36;{o[w].scrollWidth}px (cuộn ngang); phần tử vượt mép: &#36;{o[w].vuot.join(', ') || '—'}&#96;);
  ketQua('B1', 'không cuộn ngang ở 320 / 360 / 700px (bài 4.5)', loi);
}
// C1 — lesson 4.3: images not stretched, not overflowing
{
  const loi = [];
  for (const w of [360, 1280]) {
    if (o[w].meo.length) loi.push(&#96;ở &#36;{w}px ảnh bị kéo méo (object-fit mặc định): &#36;{[...new Set(o[w].meo)].join(', ')}&#96;);
    if (o[w].chuaTai) loi.push(&#96;ở &#36;{w}px còn &#36;{o[w].chuaTai} ảnh chưa tải được (kiểm tra đường dẫn)&#96;);
  }
  ketQua('C1', 'ảnh giữ đúng tỉ lệ ở 360 và 1280px (bài 4.3)', loi);
}
// D1 — lesson 4.3: fluid text
{
  const loi = [];
  if (o[360].htmlPx !== 16) loi.push(&#96;cỡ chữ gốc của html là &#36;{o[360].htmlPx}px, cần 16px (đừng ép bằng px; để người dùng đổi cỡ chữ được)&#96;);
  if (!(o[360].h1 &gt;= 24 &amp;&amp; o[360].h1 &lt;= 40)) loi.push(&#96;h1 ở 360px = &#36;{o[360].h1}px, cần trong khoảng 24–40px&#96;);
  if (!(o[1280].h1 &gt;= 44 &amp;&amp; o[1280].h1 &lt;= 64)) loi.push(&#96;h1 ở 1280px = &#36;{o[1280].h1}px, cần trong khoảng 44–64px&#96;);
  if (!(o[360].h1 &lt; o[1280].h1)) loi.push('h1 phải LỚN LÊN khi màn rộng ra (clamp/vw)');
  if (o[360].pNho &lt; 16) loi.push(&#96;đoạn văn p nhỏ nhất ở 360px = &#36;{o[360].pNho}px, cần ≥ 16px&#96;);
  if (o[360].chuNho &lt; 14) loi.push(&#96;chữ nhỏ nhất ở 360px = &#36;{o[360].chuNho}px, cần ≥ 14px&#96;);
  ketQua('D1', 'chữ co giãn và đủ lớn (bài 4.3)', loi);
}
// F1 — lesson 4.5: touch targets ≥ 44×44 at 360px
{
  const loi = o[360].beChamTay.map((x) =&gt; 'dưới 44x44: ' + x);
  ketQua('F1', 'mọi liên kết/nút/ô nhập ≥ 44×44px ở 360px (bài 4.5)', loi.slice(0, 6).concat(loi.length &gt; 6 ? [&#96;… và &#36;{loi.length - 6} mục nữa&#96;] : []));
}
console.log(&#96;Điểm trình duyệt: &#36;{diem} / 5&#96;);</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — "headless Chrome measured at 360px" is NOT a real phone.</strong> The checker knows only the frame width and the CSS; it does not emulate mobile mode, so it cannot see the effect of the viewport tag (that is why check A1 is done by the STATIC checker), nor the on-screen keyboard, nor momentum scrolling. How to avoid it: treat the machine score as the minimum gate, and still look with device mode and, when you can, on a real phone.</p></div>
<h3>First run: the "before" score</h3>
<p>Standing in <code>lab-4</code>, run the static checker:</p>
<pre><code class="language-bash">node 03-kiem-tinh.mjs khoi-dau/tiem-xe</code></pre>
<div class="out">[A1] thẻ viewport đúng ở mọi trang (bài 4.2): ✗
     - dich-vu.html: thiếu &lt;meta name="viewport"&gt;
     - index.html: thiếu &lt;meta name="viewport"&gt;
[C2] ảnh: srcset, lazy đúng chỗ, alt, width/height (bài 4.3, 4.5): ✗
     - hero: srcset cần ≥ 2 ứng viên dạng "tệp 480w" (có 0)
     - hero: có srcset dạng w thì phải có sizes
     - hero: KHÔNG được loading="lazy" (ảnh đầu trang cần tải sớm)
     - img/xe-1.png: ảnh dưới màn hình đầu cần loading="lazy"
     - img/xe-2.png: ảnh dưới màn hình đầu cần loading="lazy"
     - img/xe-3.png: ảnh dưới màn hình đầu cần loading="lazy"
     - img/xe-4.png: ảnh dưới màn hình đầu cần loading="lazy"
     - img/xe-5.png: ảnh dưới màn hình đầu cần loading="lazy"
     - img/xe-6.png: ảnh dưới màn hình đầu cần loading="lazy"
     - img/xe-1.png: thiếu width/height (trang sẽ "nhảy" khi ảnh tải xong)
     - img/xe-2.png: thiếu width/height (trang sẽ "nhảy" khi ảnh tải xong)
     - img/xe-3.png: thiếu width/height (trang sẽ "nhảy" khi ảnh tải xong)
     - img/xe-4.png: thiếu width/height (trang sẽ "nhảy" khi ảnh tải xong)
     - img/xe-5.png: thiếu alt mô tả (≥ 6 ký tự)
     - img/xe-5.png: thiếu width/height (trang sẽ "nhảy" khi ảnh tải xong)
     - img/xe-6.png: thiếu width/height (trang sẽ "nhảy" khi ảnh tải xong)
[E1] trang dich-vu.html dùng Bootstrap 5 đúng (bài 4.4): ✗
     - thiếu &lt;script&gt; bootstrap.bundle (nút menu thu gọn cần nó)
     - còn tên lớp của v4: ml-/mr-* (v5: ms-/me-*)
     - còn tên lớp của v4: data-toggle/data-target (v5: data-bs-toggle/data-bs-target)
     - còn tên lớp của v4: form-group (v5 bỏ; dùng mb-3)
     - còn tên lớp của v4: no-gutters (v5: g-0)
     - thiếu .row bọc các cột
     - 3 cột chưa có đủ col-12 + col-md-* + col-lg-* (vd: "col-4")
     - navbar thiếu navbar-expand-* (không thu gọn được)
     - nút menu thiếu data-bs-toggle="collapse"
Điểm tĩnh: 0 / 3</div>
<p>Every ✗ line says <strong>which file, what is missing</strong>. For example "missing <code>&lt;meta name="viewport"&gt;</code>" is group A1; "Bootstrap 4 class names remain" is group E1. Now the browser checker (it takes a few seconds):</p>
<pre><code class="language-bash">node 02-do-trinh-duyet.mjs khoi-dau/tiem-xe</code></pre>
<div class="out">     360px→1 cột (cần 1) | 700px→2 cột (cần 2) | 1000px→2 cột (cần 3)
[A2] lưới thẻ xe 1 → 2 → 3 cột đúng bề rộng (bài 4.2): ✗
     - ở 1000px có 2 cột, cần 3
[B1] không cuộn ngang ở 320 / 360 / 700px (bài 4.5): ✗
     - ở 320px: trang rộng 825px (cuộn ngang); phần tử vượt mép: img.hero-img(phải=825), table.bang-gia(phải=716), label(phải=416), label(phải=416), label(phải=416), button(phải=416)
     - ở 360px: trang rộng 825px (cuộn ngang); phần tử vượt mép: img.hero-img(phải=825), table.bang-gia(phải=716), label(phải=416), label(phải=416), label(phải=416), button(phải=416)
     - ở 700px: trang rộng 825px (cuộn ngang); phần tử vượt mép: img.hero-img(phải=825), table.bang-gia(phải=716)
[C1] ảnh giữ đúng tỉ lệ ở 360 và 1280px (bài 4.3): ✗
     - ở 360px ảnh bị kéo méo (object-fit mặc định): img/xe-1.png, img/xe-2.png, img/xe-3.png, img/xe-4.png, img/xe-5.png, img/xe-6.png
     - ở 1280px ảnh bị kéo méo (object-fit mặc định): img/hero-1600.png, img/xe-1.png, img/xe-2.png, img/xe-3.png, img/xe-4.png, img/xe-5.png, img/xe-6.png
[D1] chữ co giãn và đủ lớn (bài 4.3): ✗
     - cỡ chữ gốc của html là 12px, cần 16px (đừng ép bằng px; để người dùng đổi cỡ chữ được)
     - h1 ở 360px = 56px, cần trong khoảng 24–40px
     - h1 phải LỚN LÊN khi màn rộng ra (clamp/vw)
     - đoạn văn p nhỏ nhất ở 360px = 11px, cần ≥ 16px
     - chữ nhỏ nhất ở 360px = 11px, cần ≥ 14px
[F1] mọi liên kết/nút/ô nhập ≥ 44×44px ở 360px (bài 4.5): ✗
     - dưới 44x44: a "Tiệm xe Hoà " 105x44
     - dưới 44x44: a "Xe" 28x18
     - dưới 44x44: a "Giá" 32x18
     - dưới 44x44: a "Đặt lịch" 58x18
     - dưới 44x44: a "Gói" 32x18
     - dưới 44x44: a "Đặt lịch sửa" 99x22
     - … và 12 mục nữa
Điểm trình duyệt: 0 / 5</div>
<p>Scores 0/3 and 0/5 — right, the page is broken. Read the numbers: at 1000px there are only <strong>2</strong> columns (A2); the page is <strong>825px</strong> wide although the screen is only 320–700px (B1, and the list of sticking-out elements names the culprits: the banner image, the price table, the inputs); the smallest text is <strong>11px</strong> (D1); every touch target is small (F1). You now have a <strong>diagnosis with numbers</strong> — the thing a ticket "page broken on phones" usually lacks.</p>
<div class="callout warn"><p>Do not fix by <strong>deleting the checker's condition</strong> or by adding <code>overflow-x: hidden</code> to <code>body</code>. That turns B1 green but cuts the user's content — the checker measures the <code>scrollWidth</code> of <code>html</code> and lists the sticking-out elements, but with your own eyes you will see images chopped off. The machine score is only a gate; the goal is a correct page.</p></div>
<h3>Look with your eyes and DevTools: see the REASON, not just the score</h3>
<p>The machine score says "wrong"; DevTools says "why". Open <code>khoi-dau/tiem-xe/index.html</code> in Chrome (Live Server), press F12 (or Cmd+Option+I on Mac), then press Ctrl+Shift+M (Cmd+Shift+M on Mac) to turn on the <strong>device toolbar</strong> (the device emulation bar). Choose Responsive mode and type the width 360. Do six things in turn, each tied to one group of faults:</p>
<ol>
<li><strong>A — Viewport and media queries.</strong> Tab <strong>Elements</strong> → open <code>&lt;head&gt;</code>: there is no viewport tag. Add one and reload: the layout stops being "a shrunken computer page" (the device toolbar must be in a mobile device type — the Device type box — to follow the viewport tag; just widening a normal window does not show this effect). Then select <code>div.luoi</code>; in the <strong>Styles</strong> pane you see two <code>@media</code> blocks; once the width is 900 or more, the <code>min-width: 900px</code> block is <strong>struck through</strong> because the <code>min-width: 600px</code> block comes AFTER it and overrides it. Drag the width bar of the device toolbar past 600 and then 900 and count the columns.</li>
<li><strong>B — Overflow.</strong> At 360px, scroll the page sideways. Open the <strong>Console</strong> tab and paste the snippet below to list the culprits — every line is an element that sticks out of the right edge of the screen. This is the fastest way to find overflow in real life.</li>
</ol>
<pre><code class="language-javascript">[...document.querySelectorAll('*')]
  .filter((e) =&gt; e.getBoundingClientRect().right &gt; innerWidth + 1)
  .map((e) =&gt; e.tagName.toLowerCase() + '.' + e.className + ' → ' + Math.round(e.getBoundingClientRect().right));</code></pre>
<ol>
<li><strong>C — Images.</strong> Hover over a bike card image in Elements: the tooltip shows the <strong>rendered size</strong> and the <strong>intrinsic size</strong> (800×600) — if the ratios differ, the image is stretched. Tab <strong>Computed</strong> → find <code>object-fit</code>: it is <code>fill</code> (stretch to fill the box, ignoring the ratio). Tab <strong>Network</strong>, filter <strong>Img</strong>, reload: at every screen size the browser downloads <code>hero-1600.png</code> and all six bike images at once. With the fixed version, bike images far below the first screen load only when you scroll near them (that is lazy loading; the browser loads a buffer zone ahead, so the image just below may still load early; it works in normal Chrome), and the banner file is chosen by <code>srcset</code> (it can change with the screen's pixel ratio, DPR).</li>
<li><strong>D — Text.</strong> Select <code>&lt;h1&gt;</code> → tab <strong>Computed</strong> → <code>font-size</code>: 56px at every width (it does not scale). Select <code>&lt;html&gt;</code>: <code>font-size: 12px</code>. Try changing the browser's default font size (Settings → Appearance → Font size; the menu name can differ between versions): the starter page does not change because every size is a fixed px; the fixed version uses <code>rem</code>, so the text follows the user's choice.</li>
<li><strong>E — Bootstrap.</strong> Open <code>dich-vu.html</code> (it needs the Internet to load Bootstrap). Select a <code>div.col-4</code>: the Styles pane shows Bootstrap sets <code>width: 33.33…%</code> for this class, but the parent is not a <code>.row</code> (not flex), so the three columns do not stand side by side as intended. The menu button uses <code>data-toggle</code> (v4) while the page has only Bootstrap 5 and no JavaScript file — tapping does nothing. Open the Console to see whether it reports an error.</li>
<li><strong>F — Touch targets and Lighthouse.</strong> At 360px, paste the snippet below into the Console to list targets smaller than 44×44. Then open the <strong>Lighthouse</strong> tab (if you do not see it, click the » mark), choose <strong>Mobile</strong>, all four categories, <strong>Analyze page load</strong>; write the four "before" scores into <code>NHAT-KY.md</code>. Better to run it through Live Server (an http://127.0.0.1… address) than from a directly opened file.</li>
</ol>
<pre><code class="language-javascript">[...document.querySelectorAll('a, button, input, select, textarea')]
  .map((e) =&gt; [e.tagName.toLowerCase() + ' ' + (e.textContent.trim().slice(0, 12) || e.name), e.getBoundingClientRect()])
  .filter(([, r]) =&gt; r.width &lt; 44 || r.height &lt; 44)
  .map(([ten, r]) =&gt; ten + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));</code></pre>
<p>The habit to keep: <strong>open DevTools to answer ONE question each time</strong> ("which rule is winning?", "which element sticks out?"). Opening DevTools and wandering is the biggest time sink. These six actions run on your machine — there is no fixed output to copy, so the lesson prints none of them; you see them yourself and write them in the log.</p>
<h3>Lab requirements (do them in order)</h3>
<ol>
<li>Copy all <strong>the files</strong> (as in the Step 0 tree), run <code>00-tao-anh.mjs</code>, run both checkers. Create <code>NHAT-KY.md</code> yourself (your own log, not provided) and write the <strong>"before" score</strong> at the top (0/3 + 0/5), plus the four "before" Lighthouse scores. Run <code>git init</code> and commit the starter.</li>
<li>Fix <strong>A1, A2, B1, C1, C2, D1, E1, F1</strong> one after another — one fix per code, run the matching checker, commit with a message that says what was fixed (for example <code>fix A2: larger media query after smaller</code>).</li>
<li>Reach <strong>3/3 + 5/5</strong>. Then look with your own eyes in device mode at 360, 768 and 1280px: take three screenshots. Your eyes must agree with the machine score: no sideways scroll, round wheels, three columns on a wide screen, easy buttons.</li>
<li>Run Lighthouse (Mobile) again and write the four "after" scores. Write in the log <strong>one</strong> category that is still low and why (Lighthouse usually points out what to fix).</li>
<li><code>NHAT-KY.md</code>: for <strong>every group A–F</strong>, three lines — <em>symptom</em> (what the user sees) → <em>cause</em> (which rule, why) → <em>fix</em> (what you changed).</li>
<li>Try the milestone checker: <code>node 04-kiem-moc.mjs khoi-dau/tiem-xe</code> and read the result (the "Project milestone 4" section below explains it). After your fixes, all checks must pass.</li>
</ol>
<h3>Grading rubric (10 points in total)</h3>
<table><thead><tr><th>Criterion</th><th>Points</th><th>How to check</th></tr></thead><tbody><tr><td>8 machine checks A1, A2, B1, C1, C2, D1, E1, F1 (1 point each)</td><td>8</td><td>"Điểm tĩnh: 3 / 3" and "Điểm trình duyệt: 5 / 5" — paste a picture of both results</td></tr><tr><td><code>NHAT-KY.md</code> covers all 6 groups A–F, each symptom → cause → fix; the cause names the right concept; has Lighthouse scores before/after</td><td>1</td><td>compare with the solution section; a wrong concept does not count</td></tr><tr><td>Three screenshots at 360/768/1280px; at least 6 small commits whose messages say what was fixed</td><td>1</td><td><code>git log --oneline</code> and the three pictures</td></tr></tbody></table>
<p>Self-grading: under 6 points ⇒ not solid yet, go back to lessons 4.2–4.5 for the groups where you lost points; 6–8 ⇒ fine but still careless faults; 9–10 ⇒ go on with the challenges and the project milestone.</p>
<h3>Hints in three levels — try first, open the next level only when stuck</h3>
<h4>Level 1 — a direction to think (does not reveal the place)</h4>
<ul>
<li>A phone shows the page as a shrunken copy: how wide does the mobile browser "think" the screen is, and who tells it otherwise?</li>
<li>Two CSS rules of the same specificity both match: which one wins? What role does the writing order play?</li>
<li>What is wider than 360px? Ask the Console, do not guess. If an image has a fixed <code>width</code>, what keeps it inside its box?</li>
<li>An image with two forced sizes whose ratio differs from the original: what must the browser do? Is there a property that says "crop to fit" instead of "stretch to fill"?</li>
<li>Which unit follows the user's root font size? Which follows the screen width? Is there a function that clamps a value between two ends?</li>
<li>Compare the class names the page uses with the Bootstrap 5 documentation: which classes were renamed? What must wrap the columns?</li>
</ul>
<h4>Level 2 — point at the place</h4>
<ul>
<li>A1: the <code>&lt;head&gt;</code> of <code>index.html</code> AND of <code>dich-vu.html</code>. A2: the two <code>@media</code> blocks at the end of the "bike card grid" part of <code>style.css</code>.</li>
<li>B1: THREE culprits — the banner image, the price table (<code>.bang-gia</code>), the inputs in the form (<code>input, select</code>). The table needs a wrapper with <code>.cuon</code>.</li>
<li>C1: the rules <code>.the img</code> and <code>.hero-img</code>. C2: the tag <code>&lt;img class="hero-img"&gt;</code> and the six bike image tags in <code>index.html</code>.</li>
<li>D1: <code>html</code>, <code>body</code>, <code>h1</code>, <code>.noidung p</code> in <code>style.css</code>. E1: all of <code>dich-vu.html</code>. F1: <code>.top li a</code>, <code>.nut, button</code>, <code>input, select</code>.</li>
</ul>
<h4>Level 3 — close to the solution</h4>
<ul>
<li><code>&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;</code>. Write the SMALL <code>min-width</code> block first, the LARGE one after. <code>img { max-width: 100%; height: auto; } </code>; replace <code>width: 1600px</code> with <code>width: 100%</code>.</li>
<li>Card images: <code>aspect-ratio: 4 / 3; object-fit: cover</code>. Banner: <code>srcset="… 480w, … 960w, … 1600w"</code> + <code>sizes="(min-width: 768px) 50vw, 100vw"</code>, remove <code>loading="lazy"</code>; bike images get <code>loading="lazy"</code>, <code>width</code>, <code>height</code>, <code>alt</code>.</li>
<li><code>html { font-size: 100%; } </code>, <code>body { font-size: 1rem; } </code>, <code>h1 { font-size: clamp(1.75rem, 1.2rem + 2.8vw, 3.5rem); } </code>. Touch targets: <code>min-height: 44px</code> + <code>display: inline-flex; align-items: center</code>.</li>
<li>Bootstrap: <code>ml-auto → ms-auto</code>, <code>data-toggle → data-bs-toggle</code>, <code>data-target → data-bs-target</code>, <code>form-group → mb-3</code>, <code>no-gutters → row g-3</code>, <code>col-4 → col-12 col-md-6 col-lg-4</code>, <code>navbar → navbar navbar-expand-md</code>, add the <code>&lt;script&gt;</code> tag of <code>bootstrap.bundle</code> before <code>&lt;/body&gt;</code>.</li>
</ul>
<h3>✅ Reference solution (read only after you finish)</h3>
<p>This is the complete difference between the starter and the fixed version, taken with a real <code>diff -u</code>. A line starting with <code>-</code> is an old line removed, <code>+</code> a new line. First file: <code>index.html</code> (groups A1, B1, C2; the repetition in the later image tags is cut).</p>
<pre><code class="language-bash">diff -u khoi-dau/tiem-xe/index.html loi-giai/tiem-xe/index.html</code></pre>
<div class="out">@@ -2,6 +2,7 @@
 &lt;html lang="vi"&gt;
 &lt;head&gt;
 &lt;meta charset="utf-8"&gt;
+&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
 &lt;title&gt;Tiệm xe Hoà Lạc — sửa nhanh, giá sinh viên&lt;/title&gt;
 &lt;link rel="stylesheet" href="css/style.css"&gt;
 &lt;/head&gt;
@@ -26,7 +27,10 @@
       &lt;p&gt;Cách cổng ký túc xá năm phút đi bộ. Bơm vá, thay sên, chỉnh phanh — lấy xe trong ngày.&lt;/p&gt;
       &lt;a class="nut" href="#dat"&gt;Đặt lịch sửa xe&lt;/a&gt;
     &lt;/div&gt;
-    &lt;img class="hero-img" src="img/hero-1600.png" width="1600" height="900" loading="lazy" alt="Chiếc xe đạp đỏ dựng trước cửa tiệm"&gt;
+    &lt;img class="hero-img" src="img/hero-960.png"
+         srcset="img/hero-480.png 480w, img/hero-960.png 960w, img/hero-1600.png 1600w"
+         sizes="(min-width: 768px) 50vw, 100vw"
+         width="1600" height="900" alt="Chiếc xe đạp đỏ dựng trước cửa tiệm"&gt;
   &lt;/div&gt;
 &lt;/section&gt;
 &lt;main class="wrap"&gt;
@@ -34,43 +38,45 @@
     &lt;h2&gt;Xe nổi bật&lt;/h2&gt;
     &lt;div class="luoi"&gt;
       &lt;article class="the"&gt;
-        &lt;img src="img/xe-1.png" alt="Xe địa hình khung xanh dương"&gt;
+        &lt;img src="img/xe-1.png" width="800" height="600" loading="lazy" alt="Xe địa hình khung xanh dương"&gt;
         &lt;div class="noidung"&gt;&lt;h3&gt;Địa hình MTB 26&lt;/h3&gt;&lt;p&gt;Phanh đĩa, 21 tốc độ.&lt;/p&gt;&lt;a class="nut" href="#dat"&gt;Đặt xem xe&lt;/a&gt;&lt;/div&gt;
       &lt;/article&gt;
       &lt;article class="the"&gt;
-        &lt;img src="img/xe-2.png" alt="Xe thành phố khung cam"&gt;
+        &lt;img src="img/xe-2.png" width="800" height="600" loading="lazy" alt="Xe thành phố khung cam"&gt;
         &lt;div class="noidung"&gt;&lt;h3&gt;Thành phố City 26&lt;/h3&gt;&lt;p&gt;Giỏ trước, chắn bùn, đèn sẵn.&lt;/p&gt;&lt;a class="nut" href="#dat"&gt;Đặt xem xe&lt;/a&gt;&lt;/div&gt;
       &lt;/article&gt;
…
   &lt;section id="gia"&gt;
     &lt;h2&gt;Bảng giá sửa chữa&lt;/h2&gt;
-    &lt;table class="bang-gia"&gt;
-      &lt;caption&gt;Giá một số việc sửa phổ biến&lt;/caption&gt;
-      &lt;thead&gt;&lt;tr&gt;&lt;th scope="col"&gt;Việc&lt;/th&gt;&lt;th scope="col"&gt;Thời gian&lt;/th&gt;&lt;th scope="col"&gt;Giá công&lt;/th&gt;&lt;th scope="col"&gt;Ghi chú&lt;/th&gt;&lt;/tr&gt;&lt;/thead&gt;
-      &lt;tbody&gt;
-        &lt;tr&gt;&lt;th scope="row"&gt;Vá săm&lt;/th&gt;&lt;td&gt;15 phút&lt;/td&gt;&lt;td&gt;15.000đ&lt;/td&gt;&lt;td&gt;Chưa gồm săm mới&lt;/td&gt;&lt;/tr&gt;
-        &lt;tr&gt;&lt;th scope="row"&gt;Thay sên&lt;/th&gt;&lt;td&gt;30 phút&lt;/td&gt;&lt;td&gt;30.000đ&lt;/td&gt;&lt;td&gt;Sên tính riêng&lt;/td&gt;&lt;/tr&gt;
-        &lt;tr&gt;&lt;th scope="row"&gt;Chỉnh phanh&lt;/th&gt;&lt;td&gt;20 phút&lt;/td&gt;&lt;td&gt;20.000đ&lt;/td&gt;&lt;td&gt;Cả hai bánh&lt;/td&gt;&lt;/tr&gt;
-        &lt;tr&gt;&lt;th scope="row"&gt;Bảo dưỡng tổng&lt;/th&gt;&lt;td&gt;2 giờ&lt;/td&gt;&lt;td&gt;120.000đ&lt;/td&gt;&lt;td&gt;Tra dầu, siết ốc, cân vành&lt;/td&gt;&lt;/tr&gt;
-      &lt;/tbody&gt;
-    &lt;/table&gt;
+    &lt;div class="cuon" tabindex="0" role="region" aria-label="Bảng giá sửa chữa, cuộn ngang nếu thiếu chỗ"&gt;
+      &lt;table class="bang-gia"&gt;
+        &lt;caption&gt;Giá một số việc sửa phổ biến&lt;/caption&gt;
+        &lt;thead&gt;&lt;tr&gt;&lt;th scope="col"&gt;Việc&lt;/th&gt;&lt;th scope="col"&gt;Thời gian&lt;/th&gt;&lt;th scope="col"&gt;Giá công&lt;/th&gt;&lt;th scope="col"&gt;Ghi chú&lt;/th&gt;&lt;/tr&gt;&lt;/thead&gt;
+        &lt;tbody&gt;
+          &lt;tr&gt;&lt;th scope="row"&gt;Vá săm&lt;/th&gt;&lt;td&gt;15 phút&lt;/td&gt;&lt;td&gt;15.000đ&lt;/td&gt;&lt;td&gt;Chưa gồm săm mới&lt;/td&gt;&lt;/tr&gt;
+          &lt;tr&gt;&lt;th scope="row"&gt;Thay sên&lt;/th&gt;&lt;td&gt;30 phút&lt;/td&gt;&lt;td&gt;30.000đ&lt;/td&gt;&lt;td&gt;Sên tính riêng&lt;/td&gt;&lt;/tr&gt;
+          &lt;tr&gt;&lt;th scope="row"&gt;Chỉnh phanh&lt;/th&gt;&lt;td&gt;20 phút&lt;/td&gt;&lt;td&gt;20.000đ&lt;/td&gt;&lt;td&gt;Cả hai bánh&lt;/td&gt;&lt;/tr&gt;
+          &lt;tr&gt;&lt;th scope="row"&gt;Bảo dưỡng tổng&lt;/th&gt;&lt;td&gt;2 giờ&lt;/td&gt;&lt;td&gt;120.000đ&lt;/td&gt;&lt;td&gt;Tra dầu, siết ốc, cân vành&lt;/td&gt;&lt;/tr&gt;
+        &lt;/tbody&gt;
+      &lt;/table&gt;
+    &lt;/div&gt;
   &lt;/section&gt;
   &lt;section id="dat"&gt;
     &lt;h2&gt;Đặt lịch sửa xe&lt;/h2&gt;</div>
<p>Two points deserve a close look. One: on the banner, <code>loading="lazy"</code> is <strong>removed</strong> (the first-screen image should load early) and <code>srcset</code> + <code>sizes</code> are <strong>added</strong>. Two: the table is wrapped in <code>&lt;div class="cuon"&gt;</code> with <code>tabindex="0"</code> and <code>role="region"</code> so keyboard users can scroll it and screen readers announce the frame. The file <code>style.css</code>:</p>
<pre><code class="language-bash">diff -u khoi-dau/tiem-xe/css/style.css loi-giai/tiem-xe/css/style.css</code></pre>
<div class="out">@@ -1,59 +1,64 @@
-/* Tiệm xe Hoà Lạc — bản của bạn khoá trên: đẹp trên máy tính, vỡ trên điện thoại. */
-* { box-sizing: border-box; }
-html { font-size: 12px; }
+/* Tiệm xe Hoà Lạc — bản responsive: viết cho điện thoại trước (mobile-first), mở rộng dần lên màn lớn. */
+*, *::before, *::after { box-sizing: border-box; }
+html { font-size: 100%; }
 body {
   margin: 0;
   font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
-  font-size: 13px;
-  line-height: 1.5;
+  font-size: 1rem;
+  line-height: 1.6;
   color: #1f2937;
   background: #fff;
 }
+img { display: block; max-width: 100%; height: auto; }
 a { color: #0b5ed7; }
-.wrap { width: 1120px; max-width: 100%; margin: 0 auto; padding: 0 16px; }
-h1 { font-size: 56px; line-height: 1.15; margin: 0 0 8px; }
-h2 { font-size: 28px; margin: 32px 0 16px; }
-h3 { font-size: 18px; margin: 0; }
+.wrap { width: min(100% - 2rem, 70rem); margin-inline: auto; }
+h1 { font-size: clamp(1.75rem, 1.2rem + 2.8vw, 3.5rem); line-height: 1.15; margin: 0 0 .5rem; }
+h2 { font-size: clamp(1.4rem, 1.1rem + 1.4vw, 2rem); margin: 2rem 0 1rem; }
+h3 { font-size: 1.15rem; margin: 0; }
 
 /* thanh đầu trang */
 .top { background: #0f172a; position: sticky; top: 0; z-index: 10; }
-.top .wrap { display: flex; align-items: center; justify-content: space-between; }
-.logo { color: #fff; font-weight: 700; text-decoration: none; padding: 12px 0; }
-.top ul, .chan ul { list-style: none; margin: 0; padding: 0; display: flex; }
-.top li a, .chan li a { display: block; padding: 0 6px; font-size: 13px; line-height: 18px; color: #e2e8f0; text-decoration: none; }
+.top .wrap { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0 1rem; }
+.logo { display: inline-flex; align-items: center; min-height: 44px; color: #fff; font-weight: 700; text-decoration: none; }
+.top ul, .chan ul { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; }
+.top li a, .chan li a { display: inline-flex; align-items: center; justify-content: center; min-width: 44px; min-height: 44px; padding: 0 .75rem; color: #e2e8f0; text-decoration: none; }
 
-/* hero */
-.hero { background: #0f172a; color: #fff; padding: 24px 0; }
-.hero .wrap { display: flex; align-items: center; gap: 32px; }
-.hero-text { width: 560px; }
-.hero-img { width: 1600px; height: 340px; }
+/* hero: ảnh trên, chữ dưới; từ 768px chia đôi */
+.hero { background: #0f172a; color: #fff; }
+.hero .wrap { display: grid; gap: 1rem; padding-block: 1rem 1.5rem; }
+.hero-img { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; border-radius: .5rem; }
+@media (min-width: 768px) {
+  .hero .wrap { grid-template-columns: 1fr 1fr; align-items: center; gap: 2rem; padding-block: 2rem; }
+}
 
 /* nút */
 .nut, button {
-  display: inline-block; padding: 2px 8px; border: 0; border-radius: 4px;
-  background: #0b5ed7; color: #fff; font-size: 12px; text-decoration: none; cursor: pointer;
+  display: inline-flex; align-items: center; justify-content: center;
+  min-height: 44px; padding: 0 1rem; border: 0; border-radius: .375rem;
+  background: #0b5ed7; color: #fff; font: inherit; font-weight: 600; text-decoration: none; cursor: pointer;
 }
 
-/* lưới thẻ xe */
-.luoi { display: grid; gap: 16px; grid-template-columns: 1fr; }
-@media (min-width: 900px) { .luoi { grid-template-columns: repeat(3, 1fr); } }
+/* lưới thẻ xe: 1 cột → 2 cột (600px) → 3 cột (900px). Khối lớn hơn đặt SAU. */
+.luoi { display: grid; gap: 1rem; grid-template-columns: 1fr; }
 @media (min-width: 600px) { .luoi { grid-template-columns: repeat(2, 1fr); } }
-.the { display: flex; flex-direction: column; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; }
-.the img { width: 100%; height: 220px; }
-.noidung { display: flex; flex-direction: column; gap: 8px; flex: 1; padding: 16px; }
-.noidung p { margin: 0; font-size: 11px; }
+@media (min-width: 900px) { .luoi { grid-template-columns: repeat(3, 1fr); } }
+.the { display: flex; flex-direction: column; border: 1px solid #e5e7eb; border-radius: .5rem; overflow: hidden; }
+.the img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; }
+.noidung { display: flex; flex-direction: column; gap: .5rem; flex: 1; padding: 1rem; }
+.noidung p { margin: 0; }
 .noidung .nut { margin-top: auto; }
 
-/* bảng */
-.bang-gia { width: 700px; border-collapse: collapse; }
-.bang-gia caption { text-align: left; padding-bottom: 8px; font-weight: 600; }
-.bang-gia th, .bang-gia td { padding: 8px 12px; border-bottom: 1px solid #e5e7eb; text-align: left; }
+/* bảng: cuộn ngang TRONG khung, không làm cả trang tràn */
+.cuon { overflow-x: auto; }
+.bang-gia { width: 100%; min-width: 32rem; border-collapse: collapse; }
+.bang-gia caption { text-align: left; padding-bottom: .5rem; font-weight: 600; }
+.bang-gia th, .bang-gia td { padding: .5rem .75rem; border-bottom: 1px solid #e5e7eb; text-align: left; }
 
 /* biểu mẫu */
-form { display: grid; gap: 16px; }
-label { display: grid; gap: 4px; font-weight: 600; }
-input, select { width: 400px; height: 22px; font-size: 12px; border: 1px solid #64748b; border-radius: 4px; }
+form { display: grid; gap: 1rem; max-width: 32rem; }
+label { display: grid; gap: .25rem; font-weight: 600; }
+input, select { font: inherit; width: 100%; min-height: 44px; padding: .5rem .75rem; border: 1px solid #64748b; border-radius: .375rem; }
 
 /* chân trang */
-.chan { margin-top: 32px; background: #f1f5f9; padding: 16px 0; }
+.chan { margin-top: 2rem; background: #f1f5f9; padding-block: 1rem; }
 .chan li a { color: #0b5ed7; }</div>
<p>Read the changes by group. <strong>D1:</strong> <code>html</code> back to <code>100%</code>, <code>body</code> to <code>1rem</code>, <code>h1</code> uses <code>clamp()</code> — this formula is checked in the next part. <strong>A2:</strong> the <code>600px</code> block comes before the <code>900px</code> block. <strong>B1:</strong> <code>.wrap</code> uses <code>min(100% - 2rem, 70rem)</code> instead of <code>width: 1120px</code>; the table sits in <code>.cuon</code> with <code>overflow-x: auto</code>; inputs get <code>width: 100%</code>. <strong>C1:</strong> <code>object-fit: cover</code> + <code>aspect-ratio</code>. <strong>F1:</strong> <code>min-height: 44px</code>. The file <code>dich-vu.html</code> (group E1):</p>
<pre><code class="language-bash">diff -u khoi-dau/tiem-xe/dich-vu.html loi-giai/tiem-xe/dich-vu.html</code></pre>
<div class="out">@@ -2,28 +2,29 @@
 &lt;html lang="vi"&gt;
 &lt;head&gt;
 &lt;meta charset="utf-8"&gt;
+&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
 &lt;title&gt;Gói dịch vụ — Tiệm xe Hoà Lạc&lt;/title&gt;
 &lt;link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css"&gt;
 &lt;/head&gt;
 &lt;body&gt;
-&lt;nav class="navbar bg-dark"&gt;
+&lt;nav class="navbar navbar-expand-md bg-dark" data-bs-theme="dark"&gt;
   &lt;div class="container"&gt;
-    &lt;a class="navbar-brand text-white" href="index.html"&gt;Tiệm xe Hoà Lạc&lt;/a&gt;
-    &lt;button class="navbar-toggler" type="button" data-toggle="collapse" data-target="#menu" aria-label="Mở menu"&gt;
+    &lt;a class="navbar-brand" href="index.html"&gt;Tiệm xe Hoà Lạc&lt;/a&gt;
+    &lt;button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#menu" aria-controls="menu" aria-expanded="false" aria-label="Mở menu"&gt;
       &lt;span class="navbar-toggler-icon"&gt;&lt;/span&gt;
     &lt;/button&gt;
     &lt;div class="collapse navbar-collapse" id="menu"&gt;
-      &lt;ul class="navbar-nav ml-auto"&gt;
+      &lt;ul class="navbar-nav ms-auto"&gt;
         &lt;li class="nav-item"&gt;&lt;a class="nav-link" href="index.html"&gt;Trang chủ&lt;/a&gt;&lt;/li&gt;
-        &lt;li class="nav-item"&gt;&lt;a class="nav-link active" href="dich-vu.html"&gt;Gói dịch vụ&lt;/a&gt;&lt;/li&gt;
+        &lt;li class="nav-item"&gt;&lt;a class="nav-link active" aria-current="page" href="dich-vu.html"&gt;Gói dịch vụ&lt;/a&gt;&lt;/li&gt;
       &lt;/ul&gt;
     &lt;/div&gt;
   &lt;/div&gt;
 &lt;/nav&gt;
 &lt;main class="container py-4"&gt;
   &lt;h1 class="h2 mb-4"&gt;Gói bảo dưỡng cho sinh viên&lt;/h1&gt;
-  &lt;div class="no-gutters"&gt;
-    &lt;div class="col-4"&gt;
+  &lt;div class="row g-3"&gt;
+    &lt;div class="col-12 col-md-6 col-lg-4"&gt;
       &lt;div class="card h-100"&gt;
         &lt;div class="card-body d-flex flex-column"&gt;
           &lt;h2 class="h5 card-title"&gt;Cơ bản&lt;/h2&gt;
@@ -33,7 +34,7 @@
         &lt;/div&gt;
       &lt;/div&gt;
     &lt;/div&gt;
-    &lt;div class="col-4"&gt;
+    &lt;div class="col-12 col-md-6 col-lg-4"&gt;
       &lt;div class="card h-100"&gt;
         &lt;div class="card-body d-flex flex-column"&gt;
           &lt;h2 class="h5 card-title"&gt;Tiêu chuẩn&lt;/h2&gt;
@@ -43,7 +44,7 @@
         &lt;/div&gt;
       &lt;/div&gt;
     &lt;/div&gt;
-    &lt;div class="col-4"&gt;
+    &lt;div class="col-12 col-md-6 col-lg-4"&gt;
       &lt;div class="card h-100"&gt;
         &lt;div class="card-body d-flex flex-column"&gt;
           &lt;h2 class="h5 card-title"&gt;Toàn diện&lt;/h2&gt;
@@ -55,12 +56,13 @@
     &lt;/div&gt;
   &lt;/div&gt;
   &lt;form class="mt-4" action="#" method="post"&gt;
-    &lt;div class="form-group"&gt;
-      &lt;label for="email"&gt;Email nhận báo giá&lt;/label&gt;
+    &lt;div class="mb-3"&gt;
+      &lt;label class="form-label" for="email"&gt;Email nhận báo giá&lt;/label&gt;
       &lt;input class="form-control" type="email" id="email" name="email" required&gt;
     &lt;/div&gt;
     &lt;button class="btn btn-success" type="submit"&gt;Nhận báo giá&lt;/button&gt;
   &lt;/form&gt;
 &lt;/main&gt;
+&lt;script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"&gt;&lt;/script&gt;
 &lt;/body&gt;
 &lt;/html&gt;</div>
<p>Run both checkers again on the solution:</p>
<pre><code class="language-bash">node 03-kiem-tinh.mjs loi-giai/tiem-xe
node 02-do-trinh-duyet.mjs loi-giai/tiem-xe</code></pre>
<div class="out">[A1] thẻ viewport đúng ở mọi trang (bài 4.2): ✓
[C2] ảnh: srcset, lazy đúng chỗ, alt, width/height (bài 4.3, 4.5): ✓
[E1] trang dich-vu.html dùng Bootstrap 5 đúng (bài 4.4): ✓
Điểm tĩnh: 3 / 3</div>
<div class="out">     360px→1 cột (cần 1) | 700px→2 cột (cần 2) | 1000px→3 cột (cần 3)
[A2] lưới thẻ xe 1 → 2 → 3 cột đúng bề rộng (bài 4.2): ✓
[B1] không cuộn ngang ở 320 / 360 / 700px (bài 4.5): ✓
[C1] ảnh giữ đúng tỉ lệ ở 360 và 1280px (bài 4.3): ✓
[D1] chữ co giãn và đủ lớn (bài 4.3): ✓
[F1] mọi liên kết/nút/ô nhập ≥ 44×44px ở 360px (bài 4.5): ✓
Điểm trình duyệt: 5 / 5</div>
<p><strong>3/3 + 5/5.</strong> One detail is often skipped in group D: what font size does <code>clamp(1.75rem, 1.2rem + 2.8vw, 3.5rem)</code> give at each width? Do not trust it yet — compute by hand with Node, then compare with the number Chrome really computes (<code>getComputedStyle</code>):</p>
<pre><code class="language-javascript">// 06-tinh-clamp.mjs — compute by hand the text formula of the solution: h1 { font-size: clamp(1.75rem, 1.2rem + 2.8vw, 3.5rem) }
// Convention: 1rem = 16px; 1vw = 1% of the viewport width. clamp(min, preferred, max) = the middle value of (min, preferred, max).
const REM = 16;
const clamp = (min, uaThich, max) =&gt; Math.max(min, Math.min(uaThich, max));
const h1 = (vw) =&gt; clamp(1.75 * REM, 1.2 * REM + 0.028 * vw, 3.5 * REM);
console.log('viewport(px) | ưa thích (px) | h1 thật (px)');
for (const vw of [320, 360, 768, 1000, 1280, 1920]) {
  const uaThich = 1.2 * REM + 0.028 * vw;
  console.log(String(vw).padStart(12), '|', uaThich.toFixed(2).padStart(13), '|', h1(vw).toFixed(2).padStart(12));
}</code></pre>
<div class="out">viewport(px) | ưa thích (px) | h1 thật (px)
         320 |         28.16 |        28.16
         360 |         29.28 |        29.28
         768 |         40.70 |        40.70
        1000 |         47.20 |        47.20
        1280 |         55.04 |        55.04
        1920 |         72.96 |        56.00</div>
<pre><code class="language-javascript">// 08-do-h1.mjs — compare the clamp formula with the numbers Chrome really computes: measure the font-size of &lt;h1&gt; at several widths.
// Run: node 08-do-h1.mjs &lt;site-folder&gt;
import { writeFileSync, unlinkSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const dir = dirname(fileURLToPath(import.meta.url));
const trang = pathToFileURL(path.resolve(process.argv[2] ?? '.', 'index.html')).href;
const MAC = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', WIN = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const CHROME = process.env.CHROME || (existsSync(MAC) ? MAC : existsSync(WIN) ? WIN : 'google-chrome');
const RONG = [320, 360, 768, 1000, 1280, 1920];
const html = &#96;&lt;!DOCTYPE html&gt;&lt;html&gt;&lt;body&gt;&#36;{RONG.map((w, i) =&gt; &#96;&lt;iframe id="f&#36;{i}" src="&#36;{trang}" width="&#36;{w}" height="900" frameborder="0"&gt;&lt;/iframe&gt;&lt;br&gt;&#96;).join('')}
&lt;script&gt;addEventListener('load', () =&gt; setTimeout(() =&gt; { const kq = &#36;{JSON.stringify(RONG)}.map((w, i) =&gt; { const f = document.getElementById('f' + i); return w + ' ' + parseFloat(f.contentWindow.getComputedStyle(f.contentDocument.querySelector('h1')).fontSize).toFixed(2); });
document.body.innerHTML = '&lt;pre id="result"&gt;&lt;/pre&gt;'; document.getElementById('result').textContent = kq.join('&#92;&#92;n'); }, 800));&lt;/script&gt;&lt;/body&gt;&lt;/html&gt;&#96;;
const tmp = path.join(dir, '_tmp-h1.html'); writeFileSync(tmp, html);
try {
  const dom = execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--hide-scrollbars', '--host-resolver-rules=MAP * ~NOTFOUND', '--window-size=2000,900', '--virtual-time-budget=5000', '--dump-dom', pathToFileURL(tmp).href], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  console.log('viewport(px) | h1 Chrome đo (px)');
  console.log(dom.match(/&lt;pre id="result"&gt;([&#92;s&#92;S]*?)&lt;&#92;/pre&gt;/)[1].split('&#92;n').map((l) =&gt; l.split(' ')).map(([w, v]) =&gt; String(w).padStart(12) + ' | ' + v.padStart(16)).join('&#92;n'));
} finally { unlinkSync(tmp); }</code></pre>
<div class="out">viewport(px) | h1 Chrome đo (px)
         320 |            28.16
         360 |            29.28
         768 |            40.70
        1000 |            47.20
        1280 |            55.04
        1920 |            56.00</div>
<p>The two tables are identical down to the decimals at every width — at <strong>1920px</strong> both stop at <strong>56px</strong>, because <code>clamp</code> limits the preferred value (72.96px) to the maximum <code>3.5rem</code> = 56px. That is why text does not swell forever on a wide screen. At 360px the title is 29.28px: inside the 24–40px range of check D1.</p>
<p>Finally, check that the checkers really catch faults by <strong>breaking</strong> the solution in three places, one at a time (<code>07-thu-pha.sh</code> — a short shell script; you can do it by hand: edit, then run the two checkers again):</p>
<pre><code class="language-bash">#!/bin/sh
# 07-thu-pha.sh — "phá" bản lời giải ba chỗ, từng chỗ một, để xem bộ chấm bắt được gì.
# Chạy từ thư mục này:  sh 07-thu-pha.sh
rm -rf thu-pha &amp;&amp; mkdir thu-pha
chay() { # $1 = tên thư mục đã phá
  printf '%s -&gt; ' "$1"
  t=$(node 03-kiem-tinh.mjs thu-pha/$1/tiem-xe | tail -1)
  b=$(node 02-do-trinh-duyet.mjs thu-pha/$1/tiem-xe | tail -1)
  echo "$t | $b"
}
cp -R loi-giai thu-pha/goc
echo "== bản lời giải nguyên vẹn =="; chay goc

cp -R loi-giai thu-pha/bo-viewport
grep -v 'name="viewport"' loi-giai/tiem-xe/index.html &gt; thu-pha/bo-viewport/tiem-xe/index.html
echo "== phá 1: xoá thẻ viewport khỏi index.html =="; chay bo-viewport

cp -R loi-giai thu-pha/bo-object-fit
sed 's/ object-fit: cover;//' loi-giai/tiem-xe/css/style.css &gt; thu-pha/bo-object-fit/tiem-xe/css/style.css
echo "== phá 2: xoá object-fit: cover =="; chay bo-object-fit

cp -R loi-giai thu-pha/dao-thu-tu
sed 's/min-width: 900px/min-width: 500px/' loi-giai/tiem-xe/css/style.css &gt; thu-pha/dao-thu-tu/tiem-xe/css/style.css
echo "== phá 3: đổi mốc 900px thành 500px (ba cột bật quá sớm, đè mốc 600px) =="; chay dao-thu-tu
rm -rf thu-pha</code></pre>
<div class="out">== bản lời giải nguyên vẹn ==
goc -&gt; Điểm tĩnh: 3 / 3 | Điểm trình duyệt: 5 / 5
== phá 1: xoá thẻ viewport khỏi index.html ==
bo-viewport -&gt; Điểm tĩnh: 2 / 3 | Điểm trình duyệt: 5 / 5
== phá 2: xoá object-fit: cover ==
bo-object-fit -&gt; Điểm tĩnh: 3 / 3 | Điểm trình duyệt: 4 / 5
== phá 3: đổi mốc 900px thành 500px (ba cột bật quá sớm, đè mốc 600px) ==
dao-thu-tu -&gt; Điểm tĩnh: 3 / 3 | Điểm trình duyệt: 4 / 5</div>
<p>Each time one thing is broken, exactly one point drops (no viewport makes A1 fail; no <code>object-fit</code> makes C1 fail; moving the breakpoint makes A2 fail) and the other points stay. That is what we want from a good checker: <strong>every check is independent</strong> and points at the exact fault.</p>
<h3>🚀 Extra challenges for strong learners</h3>
<ol>
<li><strong>One line instead of two media queries.</strong> Delete the two <code>@media</code> blocks of <code>.luoi</code> and replace the main rule with <code>grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr))</code>. Predict first: does A2 still pass? Then run <code>02-do-trinh-duyet.mjs</code> to check (the result is below). Then ask: when do you still need a media query?</li>
<li><strong>Art direction.</strong> Edit <code>00-tao-anh.mjs</code> to make one more PORTRAIT 4:5 banner, then use <code>&lt;picture&gt;</code> + <code>&lt;source media="(max-width: 599px)"&gt;</code> so phones get the portrait image and computers get the landscape one (lesson 4.3 part 2).</li>
<li><strong>Safe Bootstrap.</strong> Add the <code>integrity</code> attribute + <code>crossorigin="anonymous"</code> to the two Bootstrap tags of <code>dich-vu.html</code> (take the hash from the getbootstrap.com page, never invent it). Change one character of the hash and open the Console: the browser must refuse to load (Subresource Integrity — lessons 4.4 and 4.5 explained why, with the polyfill.io case).</li>
</ol>
<pre><code class="language-bash">#!/bin/sh
# 09-thu-thach.sh — thử thách 1: thay hai khối @media của .luoi bằng MỘT dòng auto-fit/minmax rồi chạy lại bộ chấm.
# Chạy từ thư mục này:  sh 09-thu-thach.sh
rm -rf thu-thach &amp;&amp; cp -R loi-giai thu-thach
grep -v '@media (min-width: 600px)' loi-giai/tiem-xe/css/style.css &#92;
 | grep -v '@media (min-width: 900px)' &#92;
 | sed 's/.luoi { display: grid; gap: 1rem; grid-template-columns: 1fr; }/.luoi { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr)); }/' &#92;
 &gt; thu-thach/tiem-xe/css/style.css
grep -n 'luoi' thu-thach/tiem-xe/css/style.css | head -2
node 02-do-trinh-duyet.mjs thu-thach/tiem-xe | head -3
node 02-do-trinh-duyet.mjs thu-thach/tiem-xe | tail -1
rm -rf thu-thach</code></pre>
<div class="out">42:.luoi { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr)); }
     360px→1 cột (cần 1) | 700px→2 cột (cần 2) | 1000px→3 cột (cần 3)
[A2] lưới thẻ xe 1 → 2 → 3 cột đúng bề rộng (bài 4.2): ✓
[B1] không cuộn ngang ở 320 / 360 / 700px (bài 4.5): ✓
Điểm trình duyệt: 5 / 5</div>
<p>Result: <strong>still 5/5</strong> — <code>auto-fit</code> + <code>minmax(16rem, 1fr)</code> gives 1, 2, 3 columns correctly at 360, 700, 1000px with no media query. But remember: this lets the browser choose the number of columns from the free room; if the design says "exactly three columns from 900px", a media query is still the more precise tool.</p>
<h3>🛠 Project milestone 4: your project runs smoothly on a phone</h3>
<p>This milestone applies to the topic you registered in lesson 0.4 (you already have the HTML skeleton from Milestone 1, the CSS layer from Milestone 2 and the JavaScript layer from Milestone 3: see <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-9-lab">Lab 1.9</a>, <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-12-lab">Lab 2.12</a> and <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-10-lab">Lab 3.10</a>). The table below says what the milestone means for each suggested topic; a self-chosen topic follows the same general requirements — if one does not fit, write in the README which part of your topic practises that skill instead.</p>
<h3>✅ Required</h3>
<ol>
<li><strong>Viewport:</strong> every page has <code>&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;</code>; no <code>user-scalable=no</code> or <code>maximum-scale=1</code>.</li>
<li><strong>Mobile-first + content-based breakpoints:</strong> the base CSS is written for phones; ≥ 2 blocks of <code>@media (min-width: …)</code> (small to large) OR a Bootstrap 5 grid with <code>col-md-*</code>. In the README, write one sentence per breakpoint: "at this width this thing breaks so I change the layout" — do not pick values from device names.</li>
<li><strong>No horizontal overflow</strong> at 320, 360, 768, 1280px; the menu works at 360px (wraps or collapses with a Bootstrap navbar); every main button/link ≥ 44×44px (the machine's minimum is 24×24).</li>
<li><strong>Images:</strong> <code>max-width: 100%; height: auto</code> (or <code>aspect-ratio</code> + <code>object-fit</code>); every <code>&lt;img&gt;</code> has <code>alt</code>, <code>width</code>, <code>height</code>; the banner has <code>srcset</code> + <code>sizes</code> with ≥ 2 image sizes you compress yourself and is NOT <code>lazy</code>; images below the first screen have <code>loading="lazy"</code>.</li>
<li><strong>Text:</strong> <code>html</code> stays at 100%, sizes in <code>rem</code>, the main title uses <code>clamp()</code>; no text below 14px at 360px.</li>
<li><strong>Bootstrap or hand-written:</strong> at least ONE page built with Bootstrap 5 through the CDN in correct v5 syntax (collapsing navbar, a <code>col-12 col-md-6 col-lg-4</code> grid, one form) — or an equivalent hand-written grid. The README states 3 lines: why you chose it, what you gain, what you lose.</li>
<li><strong>Machine measurement:</strong> <code>node 04-kiem-moc.mjs &lt;site-folder&gt;</code> → every check ✓ (pages using a CDN: also run with the flag <code>--co-mang</code> when the machine has Internet). Run Lighthouse (Mobile) for every main page, write the four scores before and after in the README, fix AT LEAST one Lighthouse recommendation and write what you fixed.</li>
<li><strong>Test on devices:</strong> one real phone OR two different browsers (Chrome + Firefox/Edge/Safari). The README has a table "what I tried — where — what I saw — what I fixed" (≥ 3 rows).</li>
<li><strong>README.md</strong> updated: topic name, file map, the items above, 3 traps you met in this milestone (symptom → cause → fix). Commit and add the tag <code>moc-4</code>.</li>
</ol>
<h3>⭐ Stretch (optional)</h3>
<ul>
<li>Add <code>integrity</code> + <code>crossorigin</code> to every CDN file of the site (challenge 3 above) and write in the README why.</li>
<li>Use <code>picture</code> for one banner with art direction: a portrait image for phones, a landscape image for computers.</li>
<li>Try rewriting one page with Tailwind (the <code>tailwind-css</code> course, see the links below) and compare the number of lines / readability with the Bootstrap version.</li>
</ul>
<h3>🧭 What this milestone means for each topic</h3>
<table><thead><tr><th>Topic</th><th>What you build now</th></tr></thead><tbody><tr><td>Personal portfolio</td><td>Project grid 1 → 2 → 3 columns; 16:9 project images with <code>object-fit</code>; a portrait photo with <code>srcset</code>; your name in the title uses <code>clamp()</code></td></tr><tr><td>FPTU club page</td><td>Club banner with <code>srcset</code> and not lazy; event cards that flex; the schedule as a table that scrolls sideways INSIDE a frame; a big enough register button</td></tr><tr><td>Coffee / milk-tea shop</td><td>Menu as a card grid 1 → 2 → 3 columns, drink photos with the same ratio; the "Add" button ≥ 44px; a large price table that scrolls inside a frame</td></tr><tr><td>Tech product landing page</td><td>Plan comparison built with Bootstrap (three <code>col-12 col-md-6 col-lg-4</code> columns); hero title with <code>clamp()</code>; a big, easy call-to-action button</td></tr><tr><td>Travel &amp; food blog</td><td>Article images in a 16:9 frame; a comfortable reading line length (limited with the <code>ch</code> unit); lazy images below the first screen; a collapsing menu</td></tr><tr><td>Event / conference portal</td><td>Schedule as a table that scrolls sideways in a frame on phones; speaker cards with <code>auto-fit</code>; a register form with fields ≥ 44px</td></tr><tr><td>Self-chosen topic</td><td>Keep all the general requirements; if one does not fit, write the replacement in the README</td></tr></tbody></table>
<h3>▶️ Minimal working example — sample topic "Bike Shop"</h3>
<p class="note-ct">The sample topic is deliberately not one of the suggested topics (and it is the same sample topic as Milestones 1–3): it shows the moves, not the answer for your topic. The solution site of the lab is exactly milestone 4 of this topic: two pages, one with hand-written mobile-first CSS, one with Bootstrap. The output of the checker below ran FOR REAL on that site (Node.js and Chrome, on a Mac) and is pasted unchanged.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>css/style.css</code> — one file, written from the phone upwards</div><div class="lz-nsub">foundation + <code>@media (min-width)</code> small first, large after (groups A, B, D)</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>index.html</code> — images done right</div><div class="lz-nsub"><code>srcset</code>/<code>sizes</code> for the banner, <code>lazy</code> for card images, alt/width/height (group C)</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>dich-vu.html</code> — Bootstrap 5</div><div class="lz-nsub">collapsing navbar, the <code>col-12 col-md-6 col-lg-4</code> grid, a <code>form-label</code>/<code>form-control</code> form (group E)</div></div></div></div>
<pre><code class="language-javascript">// 04-kiem-moc.mjs — the checker for PROJECT MILESTONE 4: works for ANY site (every .html file in the root of the folder).
// Run: node 04-kiem-moc.mjs &lt;site-folder&gt;      example: node 04-kiem-moc.mjs loi-giai/tiem-xe
// Needs Google Chrome (the CHROME environment variable if it is not found). By default the network is BLOCKED while measuring (the result does not depend on the Internet).
// A page that loads CSS from a CDN (e.g. Bootstrap) gets only the static checks; to measure its layout too, add the flag --co-mang
// when your machine has Internet:   node 04-kiem-moc.mjs &lt;site-folder&gt; --co-mang
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const goc = path.resolve(process.argv[2] ?? '.');
const MAC = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const WIN = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const CHROME = process.env.CHROME || (fs.existsSync(MAC) ? MAC : fs.existsSync(WIN) ? WIN : 'google-chrome');
const cacTrang = fs.readdirSync(goc).filter((f) =&gt; f.endsWith('.html')).sort();
const RONG = [320, 360, 768, 1280];
const coMang = process.argv.includes('--co-mang');

const thuoc = (tag) =&gt; Object.fromEntries([...tag.matchAll(/([a-z-]+)(?:="([^"]*)")?/g)].slice(1).map((m) =&gt; [m[1], m[2] ?? '']));
const cacThe = (h, ten) =&gt; [...h.matchAll(new RegExp('&lt;' + ten + '&#92;&#92;b[^&gt;]*&gt;', 'g'))].map((m) =&gt; ({ goc: m[0], ...thuoc(m[0]) }));

// the part that measures inside the browser
const doTrong = &#96;(d, w, win) =&gt; {
  const g = (e) =&gt; win.getComputedStyle(e);
  const hien = (e) =&gt; { const r = e.getBoundingClientRect(); return r.width &gt; 0 &amp;&amp; r.height &gt; 0 &amp;&amp; g(e).visibility !== 'hidden'; };
  let nho = 1e9;
  d.body.querySelectorAll('*').forEach((e) =&gt; { if ([...e.childNodes].some((n) =&gt; n.nodeType === 3 &amp;&amp; n.textContent.trim()) &amp;&amp; hien(e)) nho = Math.min(nho, parseFloat(g(e).fontSize)); });
  const be = [...d.querySelectorAll('a, button, input, select, textarea')].filter(hien).map((e) =&gt; ({ e, r: e.getBoundingClientRect() }));
  return { rong: d.documentElement.scrollWidth, chuNho: nho,
    duoi24: be.filter(({ r }) =&gt; r.width &lt; 24 || r.height &lt; 24).length,
    duoi44: be.filter(({ r }) =&gt; r.width &lt; 44 || r.height &lt; 44).length, tong: be.length };
}&#96;;
function do_(file) {
  const url = pathToFileURL(path.join(goc, file)).href;
  const html = &#96;&lt;!DOCTYPE html&gt;&lt;html&gt;&lt;body&gt;&#36;{RONG.map((w, i) =&gt; &#96;&lt;iframe id="f&#36;{i}" src="&#36;{url}" width="&#36;{w}" height="2400" frameborder="0"&gt;&lt;/iframe&gt;&lt;br&gt;&#96;).join('')}
&lt;script&gt;const doTrong = &#36;{doTrong};
addEventListener('load', () =&gt; setTimeout(() =&gt; { const kq = &#36;{JSON.stringify(RONG)}.map((w, i) =&gt; { const f = document.getElementById('f' + i); return doTrong(f.contentDocument, w, f.contentWindow); });
document.body.innerHTML = '&lt;pre id="result"&gt;&lt;/pre&gt;'; document.getElementById('result').textContent = JSON.stringify(kq); }, 1500));&lt;/script&gt;&lt;/body&gt;&lt;/html&gt;&#96;;
  const tmp = path.join(dir, '_tmp-moc.html'); fs.writeFileSync(tmp, html);
  try {
    const dom = execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--hide-scrollbars', ...(coMang ? [] : ['--host-resolver-rules=MAP * ~NOTFOUND']), '--window-size=1400,900', '--virtual-time-budget=10000', '--dump-dom', pathToFileURL(tmp).href],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 &lt;&lt; 26 });
    const m = dom.match(/&lt;pre id="result"&gt;([&#92;s&#92;S]*?)&lt;&#92;/pre&gt;/);
    return m ? JSON.parse(m[1].replace(/&amp;quot;/g, '"').replace(/&amp;amp;/g, '&amp;')) : null;
  } finally { fs.unlinkSync(tmp); }
}

// the site CSS: join every local .css file to count breakpoints
const css = fs.existsSync(path.join(goc, 'css')) ? fs.readdirSync(path.join(goc, 'css')).filter((f) =&gt; f.endsWith('.css')).map((f) =&gt; fs.readFileSync(path.join(goc, 'css', f), 'utf8')).join('&#92;n') : '';
const soMoc = new Set([...css.matchAll(/@media[^{]*&#92;(&#92;s*min-width:&#92;s*([^)]+)&#92;)/g)].map((m) =&gt; m[1].trim())).size;

let dat = 0, tong = 0;
for (const f of cacTrang) {
  const h = fs.readFileSync(path.join(goc, f), 'utf8');
  const dungBs = /bootstrap@5/.test(h);
  const p = [];
  const vp = cacThe(h, 'meta').find((t) =&gt; t.name === 'viewport')?.content.replace(/&#92;s/g, '') ?? '';
  p.push(['thẻ viewport đúng, không khoá zoom', /width=device-width/.test(vp) &amp;&amp; /initial-scale=1/.test(vp) &amp;&amp; !/user-scalable=(no|0)|maximum-scale=1(&#92;.0)?(,|$)/.test(vp)]);
  const imgs = cacThe(h, 'img');
  const thieuAnh = imgs.filter((i) =&gt; !/alt="[^"]{3,}"/.test(i.goc) &amp;&amp; i.alt !== '' || !i.width || !i.height);
  p.push([&#96;ảnh có alt + width + height (&#36;{imgs.length} ảnh)&#96;, thieuAnh.length === 0]);
  p.push(['có ≥ 2 breakpoint min-width (CSS riêng) hoặc dùng lưới Bootstrap 5 có col-md-*', dungBs ? /&#92;bcol-(md|lg)-&#92;d+/.test(h) &amp;&amp; /class="row&#92;b/.test(h) : soMoc &gt;= 2]);
  if (dungBs) p.push(['không còn tên lớp Bootstrap 4 (ml-*, data-toggle, form-group, no-gutters)', !/&#92;bml-(auto|&#92;d)&#92;b|&#92;bmr-(auto|&#92;d)&#92;b|data-toggle=|data-target=|&#92;bform-group&#92;b|&#92;bno-gutters&#92;b/.test(h)]);
  const docCdn = /&lt;link[^&gt;]+href="https?:|&lt;script[^&gt;]+src="https?:/.test(h);
  let o = null;
  if (docCdn &amp;&amp; !coMang) console.log(&#96;   (&#36;{f}: tải CSS/JS từ CDN — bỏ qua phần đo bằng Chrome; chạy lại với --co-mang khi có Internet)&#96;);
  else {
    const so = do_(f);
    if (!so) { console.log(&#96;&#36;{f}: KHÔNG đo được bằng Chrome&#96;); continue; }
    o = Object.fromEntries(RONG.map((w, i) =&gt; [w, so[i]]));
    p.push(['không cuộn ngang ở 320 / 360 / 768 / 1280px', RONG.every((w) =&gt; o[w].rong &lt;= w)]);
    p.push(['chữ nhỏ nhất ≥ 14px ở 360px', o[360].chuNho &gt;= 14]);
    p.push(['vùng chạm ≥ 24×24px ở 360px (mức AA của WCAG 2.2)', o[360].duoi24 === 0]);
  }
  console.log(&#96;== &#36;{f} ==&#96;);
  for (const [ten, ok] of p) { console.log(&#96;  &#36;{ok ? '✓' : '✗'} &#36;{ten}&#96;); tong++; if (ok) dat++; }
  if (o) console.log(&#96;  (gợi ý, không tính điểm: &#36;{o[360].duoi44}/&#36;{o[360].tong} mục chạm còn dưới 44×44px ở 360px)&#96;);
}
console.log(&#96;Mốc dự án 4: &#36;{dat} / &#36;{tong} phép đạt&#96;);</code></pre>
<p>This checker differs from the two in the lab part: it checks <strong>every <code>.html</code> file in the root of the folder</strong> of any site, so you can use it for your project. For each page it checks the viewport, images, breakpoints, Bootstrap 4 class names, and — with Chrome — overflow at four widths, the smallest text and the touch targets. Below is the result on the <strong>starter</strong> (before fixing), then on the <strong>solution</strong> of the sample topic:</p>
<pre><code class="language-bash">node 04-kiem-moc.mjs khoi-dau/tiem-xe</code></pre>
<div class="out">   (dich-vu.html: tải CSS/JS từ CDN — bỏ qua phần đo bằng Chrome; chạy lại với --co-mang khi có Internet)
== dich-vu.html ==
  ✗ thẻ viewport đúng, không khoá zoom
  ✓ ảnh có alt + width + height (0 ảnh)
  ✗ có ≥ 2 breakpoint min-width (CSS riêng) hoặc dùng lưới Bootstrap 5 có col-md-*
  ✗ không còn tên lớp Bootstrap 4 (ml-*, data-toggle, form-group, no-gutters)
== index.html ==
  ✗ thẻ viewport đúng, không khoá zoom
  ✗ ảnh có alt + width + height (7 ảnh)
  ✓ có ≥ 2 breakpoint min-width (CSS riêng) hoặc dùng lưới Bootstrap 5 có col-md-*
  ✗ không cuộn ngang ở 320 / 360 / 768 / 1280px
  ✗ chữ nhỏ nhất ≥ 14px ở 360px
  ✗ vùng chạm ≥ 24×24px ở 360px (mức AA của WCAG 2.2)
  (gợi ý, không tính điểm: 18/18 mục chạm còn dưới 44×44px ở 360px)
Mốc dự án 4: 2 / 10 phép đạt</div>
<pre><code class="language-bash">node 04-kiem-moc.mjs loi-giai/tiem-xe
git init
git add .
git commit -m "milestone 4: responsive layout, fluid images and type, Bootstrap page"
git tag moc-4</code></pre>
<div class="out">   (dich-vu.html: tải CSS/JS từ CDN — bỏ qua phần đo bằng Chrome; chạy lại với --co-mang khi có Internet)
== dich-vu.html ==
  ✓ thẻ viewport đúng, không khoá zoom
  ✓ ảnh có alt + width + height (0 ảnh)
  ✓ có ≥ 2 breakpoint min-width (CSS riêng) hoặc dùng lưới Bootstrap 5 có col-md-*
  ✓ không còn tên lớp Bootstrap 4 (ml-*, data-toggle, form-group, no-gutters)
== index.html ==
  ✓ thẻ viewport đúng, không khoá zoom
  ✓ ảnh có alt + width + height (7 ảnh)
  ✓ có ≥ 2 breakpoint min-width (CSS riêng) hoặc dùng lưới Bootstrap 5 có col-md-*
  ✓ không cuộn ngang ở 320 / 360 / 768 / 1280px
  ✓ chữ nhỏ nhất ≥ 14px ở 360px
  ✓ vùng chạm ≥ 24×24px ở 360px (mức AA của WCAG 2.2)
  (gợi ý, không tính điểm: 0/18 mục chạm còn dưới 44×44px ở 360px)
Mốc dự án 4: 10 / 10 phép đạt</div>
<p>Two things to read carefully in the output. One: the line "skip measuring with Chrome" for <code>dich-vu.html</code> — the checker blocks the network so it cannot load the Bootstrap CDN, therefore only the static part of that page is graded; on your machine, add <code>--co-mang</code> to measure its layout too (the lesson does not print that "real measurement" because it needs the Internet). Two: the line "hint, not scored" reminds you that ≥ 24×24px (the AA minimum) is not yet the easy-to-tap ≥ 44×44px; the lab asks for 44.</p>
<h3>💡 Hints for the milestone — one layer at a time</h3>
<ul>
<li>Layer 1: run <code>04-kiem-moc.mjs</code> on your Milestone 3 site BEFORE changing anything; write the number of passed checks. This starting point is the "evidence" to compare with later.</li>
<li>Layer 2: fix from cheap to expensive: viewport (1 line) → images (<code>max-width</code>, alt, width/height) → text (<code>rem</code>, <code>clamp</code>) → touch targets → breakpoints → Bootstrap. Run the checker after every step.</li>
<li>Layer 3: your project usually has several pages — build ONE page until it passes everything and use it as the mould; avoid fixing five pages in parallel and then not knowing where a drop came from.</li>
</ul>
<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul><li>the last line of <code>node 04-kiem-moc.mjs &lt;site-folder&gt;</code> is "Mốc dự án 4: n / n phép đạt" with BOTH NUMBERS EQUAL (CDN pages measured again with <code>--co-mang</code>)</li><li>Device mode at 360, 768, 1280px: no sideways scroll, no stretched images, every button can be tapped</li><li>The README has the breakpoint table (reasons), the device test table, four Lighthouse scores before/after and 3 traps</li><li>The repo has the tag <code>moc-4</code></li></ul></div>
<h3>📤 Submit</h3>
<ul>
<li>repo link + commit/tag of this milestone</li>
<li>a screenshot of the <code>04-kiem-moc.mjs</code> output, three device-mode pictures (360/768/1280) and a picture of the four Lighthouse scores</li>
</ul>
<p>Paste the repository link (and the commit or tag that completes this milestone) into the submission box below this lesson, tick the "Done when" items, then mark the milestone as done.</p>
<h3>🎯 What this lab trains for the TE and the PE</h3>
<p>The content of each PE question (the 120-minute practical) is not verified, so the PE part below is the kind of job that is <strong>commonly met / worth preparing for</strong>, not a promise that "the exam always has it". For the TE (60 questions, 60 minutes), each group of faults in the lab is one scenario question. Below are self-written question types, not real exam questions:</p>
<ol>
<li><strong>A page has no <code>&lt;meta name="viewport"&gt;</code> and is opened on a phone. What usually happens?</strong> (A) the browser lays the page out on a virtual frame wider than the screen and shrinks it, so text is tiny and media queries follow the virtual width (B) the page automatically fits the screen (C) the browser shows an error and no page (D) only the text is zoomed in. — <strong>A.</strong> The viewport tag says "use the device's real width". B is the common misunderstanding: without the tag that behaviour does not exist. Memory aid: no viewport ⇒ "a shrunken computer page".</li>
<li><strong>Read the code: <code>.luoi {grid-template-columns: 1fr</code>}, then a <code>@media (min-width: 900px)</code> block setting 3 columns, then a <code>@media (min-width: 600px)</code> block setting 2 columns. How many columns at a 1000px viewport?</strong> (A) 1 (B) 2 (C) 3 (D) syntax error. — <strong>B.</strong> At 1000px both blocks match with the same specificity, so the block written LATER wins: 2 columns. Rule: in mobile-first, put the small breakpoint first and the large one after. (This is exactly fault A2 of the lab; the checker measured 2 columns.)</li>
<li><strong>An image <code>&lt;img src="a.png" width="1600"&gt;</code> makes the page scroll sideways on a 360px phone. The neatest correct fix?</strong> (A) <code>body {overflow-x: hidden</code>} (B) <code>img {max-width: 100%; height: auto</code>} (C) remove the viewport tag (D) reduce the font size. — <strong>B.</strong> The image stays inside its container and keeps its ratio. A only hides the symptom and cuts the content; C makes it worse.</li>
<li><strong>At a 360px viewport, about what font size does <code>h1 {font-size: clamp(1.75rem, 1.2rem + 2.8vw, 3.5rem)</code>} give (1rem = 16px)?</strong> (A) 28px (B) about 29px (C) 56px (D) 19px. — <strong>B.</strong> Preferred value = 1.2×16 + 2.8% × 360 = 19.2 + 10.08 = 29.28px; it lies between 28px (minimum) and 56px (maximum), so it is kept. A is the minimum, not reached; C is the maximum, reached only on very wide screens (see the table in the solution part).</li>
<li><strong>Bootstrap 5: with <code>&lt;div class="col-12 col-md-6 col-lg-4"&gt;</code> on an 800px-wide screen, how many such columns are in one row?</strong> (A) 1 (B) 2 (C) 3 (D) 4. — <strong>B.</strong> 800px ≥ 768px (md) and &lt; 992px (lg), so <code>col-md-6</code> applies: 6/12 = two columns per row. <code>col-12</code> applies below 768px (1 column); <code>col-lg-4</code> (3 columns) only from 992px. Bootstrap 5 breakpoints: sm 576, md 768, lg 992, xl 1200, xxl 1400.</li>
</ol>
<p><strong>PE (a kind of job commonly met; the real exam is not verified).</strong> You get a page with ready-made faults — no viewport, overflowing images, tiny text, columns that do not wrap — and the requirement: "at 360px no sideways scroll, images keep their ratio, buttons can be tapped". A neat routine: (1) open device mode at 360px and look; (2) paste the Console snippet that lists sticking-out elements; (3) fix from cheap to expensive as in the lab; (4) before submitting, recheck that the Console has no red line, the three widths 360/768/1280 and the image paths. <strong>Common traps:</strong> fixing the CSS but forgetting the viewport tag; writing <code>min-width</code> blocks in reverse order; curing overflow with <code>overflow-x: hidden</code>; making the banner <code>lazy</code>. More complete preparation in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d6-2-on-pe">lesson T.2</a> and in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-final-exam-pe">PE — Practical exam</a>; revise this chapter with <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-7-quiz">lesson 4.7</a>; practise in <a href="/exam?course=WED201c">the WED201c exam room</a>.</p>
<h3>How teams work in production</h3>
<ul>
<li>You receive a <strong>ticket</strong> with "steps to reproduce, actual result, expected result" — exactly like the "Users say" table at the start. For a responsive bug a good ticket writes the <strong>screen width, device/browser and a screenshot</strong>; if they are missing, ask instead of guessing.</li>
<li>Teams usually settle the <strong>breakpoint table and the device matrix</strong> from real user data together with design (Figma) — a breakpoint is a shared decision, not one value per person. In a SWP391 team project, agree on that table at the start so each member does not write a different set of <code>@media</code>.</li>
<li>Automated checks: Lighthouse runs in CI with a "performance budget" (lesson 4.5), and UI test tools (Playwright, Cypress) run the same scenario at several widths. The lab's browser checker is a mini version of that idea: open the page at several widths and <strong>measure with the DOM</strong>.</li>
<li><strong>Code review</strong> often stops at: images without <code>alt</code>/<code>width</code>/<code>height</code>; hard <code>px</code> for text; <code>overflow-x: hidden</code> hiding a bug; Bootstrap class names from mixed versions; CDN tags without <code>integrity</code>. A linter (a tool that inspects code automatically, e.g. stylelint for CSS) catches some; the rest is the human eye and real devices.</li>
<li>Third-party code is a door: lesson 4.5 told the polyfill.io case (2024) — a script embedded from an outside domain was injected with malicious code after a change of owner. So challenge 3 of the lab (SRI) is not "an extra for show": it is the habit of whoever embeds a CDN.</li>
<li>One <strong>small commit</strong> per group of faults, so <code>git log</code> reads like a diary, and when one fix drops another score you go back to exactly that step.</li>
</ul>
<div class="note-ct"><p>The <strong>cuongthai.com</strong> site has an interface that runs on Next.js (React) behind nginx. For a site like that, "responsive done right" is a routine job, not a one-time job: every new page goes through the same loop measure → fix → measure again, and Lighthouse on a phone is one step before going live.</p></div>
<h3>What interviewers ask</h3>
<ul>
<li><strong>"What is mobile-first, and why do people often use <code>min-width</code>?"</strong> — Write the base CSS for the smallest screen, then use <code>@media (min-width: …)</code> to ADD layout when the screen grows. A phone does not have to "undo" the rules made for large screens, and the rules stack in an "add" direction so they are easy to read; writing small blocks first and large after is mandatory because with equal specificity the later rule wins.</li>
<li><strong>"A page scrolls sideways on a phone. What do you do?"</strong> — Do not hide it with <code>overflow-x: hidden</code>. Find the element that sticks out (device mode, a Console snippet comparing <code>getBoundingClientRect().right</code> with <code>innerWidth</code>), usually an image/table/input with a fixed width; fix with <code>max-width: 100%</code>, wrap the table in an <code>overflow-x: auto</code> frame, turn hard widths into relative ones; then measure again at 320px.</li>
<li><strong>"When <code>srcset</code>, when <code>&lt;picture&gt;</code>, when <code>lazy</code>?"</strong> — <code>srcset</code>+<code>sizes</code>: the same image at several resolutions so the browser picks the lightest file that is sharp enough. <code>&lt;picture&gt;</code>: you need DIFFERENT images (a different crop, a different format) under conditions. <code>lazy</code>: for images below the first screen; NOT for the top banner because it is usually the biggest thing the user waits for.</li>
</ul>
<h3>Links to other courses</h3>
<ul>
<li>You met the responsive foundation (viewport, media queries, Flexbox/Grid) in web-foundations lesson <a href="/courses/web-foundations/learn?lessonSlug=wf-3-5-responsive">3.5 — Responsive design</a>; here you go deeper in the WED201c way and toward the exam format, with automatic checkers. If layout building still feels shaky: revisit <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">lesson 4.2</a>.</li>
<li>To learn deeper why overflow/reflow happens and how the browser paints a page: web-foundations lesson <a href="/courses/web-foundations/learn?lessonSlug=wf-15-1-rendering-pipeline">15.1 — From HTML to pixels</a>, measuring performance in lesson <a href="/courses/web-foundations/learn?lessonSlug=wf-14-4-performance">14.4 — Measuring performance</a>; in this course it is <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-2-trinh-duyet-ve">lesson A.2</a> and <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-4-seo-hieu-nang">lesson A.4 (Core Web Vitals)</a>.</li>
<li>To try the "utility-first" way instead of Bootstrap: the <a href="/courses/tailwind-css">Tailwind CSS</a> course. To study after this course: <a href="/academy/courses/front-end-web-development-with-react">FER202 — Front-End Web Development with React</a>.</li>
<li>Next: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-7-quiz">the Chapter 4 quiz (lesson 4.7)</a>, then Chapter 5 starts with <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-2-pha-thiet-ke">the design phase (lesson 5.2)</a> — where you settle the breakpoint table right from the drawing.</li>
</ul>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Open the project site folder (Milestone 3) in the Terminal. Run <code>node 04-kiem-moc.mjs &lt;site-folder&gt;</code> and write down the number of passed checks.</li><li>Choose exactly ONE cheapest ✗ line (usually the viewport or alt/width/height). Open DevTools at 360px to see the reason before fixing.</li><li>Fix it, run the checker again, then commit with a message that says what was fixed.</li><li>Write exactly three lines in the README: symptom → cause → fix, in your own words.</li></ol><p><strong>Done when:</strong> the number of passed checks of <code>04-kiem-moc.mjs</code> rises by at least 1 compared with the first run, and the three README lines name the right concept (not "fixed until the errors went away").</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">viewport</span><span class="v">The area of the page the browser uses to lay out the page; the <code>&lt;meta name="viewport"&gt;</code> tag tells it to use the real device width.</span></div><div class="kv"><span class="k">breakpoint</span><span class="v">The width at which the layout changes; chosen where the content breaks, not from device names.</span></div><div class="kv"><span class="k">mobile-first</span><span class="v">Base CSS for small screens, then add <code>min-width</code> for larger ones.</span></div><div class="kv"><span class="k">horizontal overflow</span><span class="v">Content wider than the viewport so a horizontal scrollbar appears; find it with <code>getBoundingClientRect()</code>.</span></div><div class="kv"><span class="k">srcset / sizes</span><span class="v">Give the browser several image files and the room the image will take so it picks the lightest file that is sharp enough.</span></div><div class="kv"><span class="k">lazy loading</span><span class="v"><code>loading="lazy"</code>: the image loads only when it is about to scroll into view; not for the top banner.</span></div><div class="kv"><span class="k">touch target</span><span class="v">The box a finger hits; WCAG 2.2 minimum 24×24px (AA), the easy-to-tap level is 44×44px.</span></div><div class="kv"><span class="k">headless browser</span><span class="v">Chrome running without a window so an automatic checker can open pages and measure the DOM.</span></div></div>
<h3>📌 Summary</h3>
<ul>
<li>Responsive breaks because of <strong>many small foundation faults</strong> (viewport, units, images, touch targets), not only a missing media query — measure first, then choose the tool.</li>
<li>Mobile-first: small <code>min-width</code> blocks first, large after; with the wrong order the small rule overrides the large one.</li>
<li>Find overflow by measuring (<code>getBoundingClientRect</code>) and fix it at the root (<code>max-width: 100%</code>, a private scrolling frame for tables) — do not hide it with <code>overflow-x: hidden</code>.</li>
<li>Images: the right ratio (<code>object-fit</code>/<code>aspect-ratio</code>), the right size (<code>srcset</code>+<code>sizes</code>), the right time (<code>lazy</code> for lower images, NOT for the banner), complete <code>alt</code>/<code>width</code>/<code>height</code>.</li>
<li>Bootstrap 5 needs the correct v5 syntax (<code>ms-auto</code>, <code>data-bs-toggle</code>, <code>row</code> + <code>col-12 col-md-6 col-lg-4</code>) and its JavaScript file; check statically with a text checker, dynamically with a browser.</li>
<li>The working loop: measure → find the cause → fix ONE thing → measure again; one commit per group of faults, and the machine score is only a gate — you must still look with your eyes and real devices.</li>
</ul>
<a class="link-card" href="https://www.coursera.org/learn/responsivedesign" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera — Advanced Styling with Responsive Design (MOOC 4)</span><span class="lc-sub">The official course this lab matches; rewatch the videos of Modules 1–4 when stuck.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Responsive_design" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — Responsive design</span><span class="lc-sub">MDN's overview of viewport, media queries, fluid images and text.</span></span>
</a>
<a class="link-card" href="https://getbootstrap.com/docs/5.3/layout/grid/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Bootstrap 5.3 — Grid system</span><span class="lc-sub">The official documentation of the <code>container</code>/<code>row</code>/<code>col-*</code> grid used in group E.</span></span>
</a>
<a class="link-card" href="https://web.dev/articles/accessible-tap-targets" target="_blank" rel="noopener">
  <span class="lc-ico">👆</span>
  <span class="lc-body"><span class="lc-title">web.dev — Accessible tap targets</span><span class="lc-sub">Why touch targets must be big enough and how to measure — the basis of group F.</span></span>
</a>
<a class="link-card" href="https://web.dev/articles/browser-level-image-lazy-loading" target="_blank" rel="noopener">
  <span class="lc-ico">🖼</span>
  <span class="lc-body"><span class="lc-title">web.dev — Browser-level image lazy loading</span><span class="lc-sub">How to use <code>loading="lazy"</code> in the right place and the traps to avoid.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">WED201c · Chương 4 · Bài 4.6 · 🧪 Lab + 🛠 Mốc dự án 4 · MOOC 4 – Module 1–4, buổi 8–9</span>
<h2>Một trang chỉ đẹp trên máy tính là một trang hỏng: tự tay cứu nó, rồi làm dự án của bạn chạy mượt trên điện thoại</h2>
<p class="lead">Bốn bài 4.2–4.5 dạy từng mảnh của responsive: viewport và media query, ảnh và chữ linh hoạt, Bootstrap, kiểm thử. Bài này ghép cả bốn thành MỘT việc thật: nhận lại một trang web hỏng trên điện thoại, đo lỗi bằng máy, sửa từng nhóm lỗi cho tới khi hai bộ chấm báo đủ điểm — rồi áp đúng quy trình đó vào dự án xuyên suốt của bạn.</p>
<div class="callout ok"><p><strong>Phần này ứng với MOOC 4 – Advanced Styling with Responsive Design (Thiết kế responsive nâng cao), Module 1–4, buổi 8–9</strong> (khớp gần nhất theo mục lục môn; chưa đối chiếu từng video). Lab này không dạy kiến thức mới: nó bắt bạn DÙNG kiến thức của bốn bài 4.2–4.5. Kẹt ở nhóm lỗi nào thì quay lại đúng bài đó (có ghi mã bài ở mỗi nhóm).</p></div>
<h3>Bối cảnh và đề bài: tiệm xe nhận khách từ điện thoại</h3>
<p>Ở bài Lab 2, bạn dựng giao diện cho "Tiệm xe Hoà Lạc" — tiệm sửa xe đạp gần ký túc xá. Giờ chủ tiệm nhắn: "Sinh viên toàn xem trên điện thoại. Trang của em lên máy tính thì đẹp, lên điện thoại thì vỡ. Sửa giúp anh." Một bạn khoá trên đã làm trang này theo kiểu "chỉ nhìn trên laptop" rồi đi thực tập, để lại trang cùng các lời phàn nàn. Bạn nhận lại việc — đúng như ngày đầu OJT ở FPT Software: bạn nhận <strong>mã của người khác kèm một ticket</strong> (phiếu báo lỗi), hiếm khi viết từ trang trắng.</p>
<table><thead><tr><th>Người dùng nói</th><th>Nhìn thấy gì</th><th>Nhóm</th></tr></thead><tbody><tr><td>"Mở bằng điện thoại, trang như bản thu nhỏ của máy tính, chữ bé tí."</td><td>thiếu thẻ viewport</td><td>A1</td></tr><tr><td>"Trên laptop to mà thẻ xe chỉ có hai cột, thừa chỗ trống."</td><td>hai khối @media đặt sai thứ tự</td><td>A2</td></tr><tr><td>"Phải vuốt ngang mới thấy hết trang."</td><td>thanh cuộn ngang; ảnh, bảng, ô nhập thò ra ngoài</td><td>B1</td></tr><tr><td>"Bánh xe trong ảnh bị méo thành hình trứng."</td><td>ảnh bị kéo méo</td><td>C1</td></tr><tr><td>"Ảnh banner nặng, mạng yếu tải rất lâu; có ảnh còn thiếu mô tả."</td><td>ảnh một cỡ cho mọi màn; lazy sai chỗ; thiếu alt</td><td>C2</td></tr><tr><td>"Tiêu đề to chiếm hết màn hình, chữ mô tả bé không đọc nổi."</td><td>cỡ chữ cố định bằng px</td><td>D1</td></tr><tr><td>"Trang Gói dịch vụ: bấm menu không ra gì, ba thẻ xếp lệch."</td><td>Bootstrap viết theo cú pháp cũ (v4)</td><td>E1</td></tr><tr><td>"Bấm nhầm nút vì nút quá bé và sát nhau."</td><td>vùng chạm nhỏ</td><td>F1</td></tr></tbody></table>
<p><strong>Đề:</strong> sửa để <strong>bộ chấm tĩnh ra 3/3</strong> và <strong>bộ chấm trình duyệt ra 5/5</strong>. Được sửa <code>index.html</code>, <code>dich-vu.html</code> và <code>css/style.css</code>; KHÔNG sửa các bộ chấm, và giữ nguyên tên class <code>luoi</code>, <code>the</code> (bộ chấm tìm chúng). Rồi hoàn thành nhật ký lỗi và mốc dự án bên dưới.</p>
<h3>Bản đồ: sáu nhóm lỗi A–F — mỗi nhóm là một bài của chương 4</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">Nhóm A — viewport và media query (bài 4.2)</div><div class="lz-nsub">Trang thiếu <code>&lt;meta name="viewport"&gt;</code>; hai khối <code>@media (min-width)</code> đặt ngược thứ tự nên khối nhỏ hơn đè khối lớn.</div></div></div><div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">Nhóm B — tràn ngang (bài 4.2 + 4.5)</div><div class="lz-nsub">Phần tử có bề rộng cố định bằng px (ảnh 1600px, bảng 700px, ô nhập 400px) rộng hơn màn hình điện thoại.</div></div></div><div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">Nhóm C — ảnh linh hoạt (bài 4.3 + 4.5)</div><div class="lz-nsub">Ảnh bị ép <code>width</code> và <code>height</code> cùng lúc (méo); thiếu <code>srcset</code>/<code>sizes</code>; ảnh banner bị <code>lazy</code> sai chỗ; thiếu <code>alt</code>, <code>width</code>, <code>height</code>.</div></div></div><div class="lz-node"><span class="lz-badge">D</span><div class="lz-nbody"><div class="lz-ntitle">Nhóm D — chữ responsive (bài 4.3)</div><div class="lz-nsub"><code>html</code> ép 12px, chữ đoạn 11–13px, tiêu đề cố định 56px: không co giãn và không theo cỡ chữ người dùng chọn.</div></div></div><div class="lz-node"><span class="lz-badge">E</span><div class="lz-nbody"><div class="lz-ntitle">Nhóm E — Bootstrap 5 (bài 4.4)</div><div class="lz-nsub">Tên lớp của Bootstrap 4 (<code>ml-auto</code>, <code>data-toggle</code>, <code>form-group</code>, <code>no-gutters</code>); cột <code>col-4</code> không có <code>row</code>; thiếu tệp JavaScript.</div></div></div><div class="lz-node"><span class="lz-badge">F</span><div class="lz-nbody"><div class="lz-ntitle">Nhóm F — vùng chạm và kiểm toán (bài 4.5)</div><div class="lz-nsub">Liên kết, nút, ô nhập cao khoảng 18–22px: ngón tay bấm trượt; chưa ai chạy Lighthouse.</div></div></div></div>
<p>Tám phép chấm (mỗi phép 1 điểm) chia cho hai bộ chấm — bộ <strong>tĩnh</strong> đọc tệp bằng Node, bộ <strong>trình duyệt</strong> mở Chrome không giao diện ở nhiều bề rộng:</p>
<table><thead><tr><th>Mã</th><th>Bài</th><th>Phép chấm</th><th>Bộ chấm</th></tr></thead><tbody><tr><td>A1</td><td>4.2</td><td>mọi trang có <code>&lt;meta name="viewport"&gt;</code> đúng, không khoá zoom</td><td>tĩnh (Node)</td></tr><tr><td>A2</td><td>4.2</td><td>lưới thẻ xe: 1 cột ở 360px, 2 cột ở 700px, 3 cột ở 1000px</td><td>trình duyệt</td></tr><tr><td>B1</td><td>4.2, 4.5</td><td>không cuộn ngang ở 320, 360, 700px</td><td>trình duyệt</td></tr><tr><td>C1</td><td>4.3</td><td>ảnh giữ đúng tỉ lệ (không méo) ở 360 và 1280px</td><td>trình duyệt</td></tr><tr><td>C2</td><td>4.3, 4.5</td><td><code>srcset</code>+<code>sizes</code> cho ảnh banner, ảnh banner KHÔNG lazy, ảnh thẻ lazy, mọi ảnh có alt/width/height</td><td>tĩnh (Node)</td></tr><tr><td>D1</td><td>4.3</td><td>gốc 16px; h1 co giãn 24–40px ở 360px và 44–64px ở 1280px; chữ đoạn ≥ 16px</td><td>trình duyệt</td></tr><tr><td>E1</td><td>4.4</td><td>trang <code>dich-vu.html</code> dùng Bootstrap 5 đúng cú pháp</td><td>tĩnh (Node)</td></tr><tr><td>F1</td><td>4.5</td><td>mọi liên kết/nút/ô nhập ≥ 44×44px ở 360px</td><td>trình duyệt</td></tr></tbody></table>
<p>Quy trình xuyên suốt lab — cũng là quy trình bạn sẽ dùng ở công ty và trong bài PE:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đo</span><span class="lz-d">Chạy bộ chấm hoặc mở device mode; ghi lại con số, không đoán.</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tìm nguyên nhân</span><span class="lz-d">DevTools: phần tử nào, luật CSS nào đang thắng.</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Sửa MỘT chỗ</span><span class="lz-d">Một nhóm lỗi, một lần sửa, một commit.</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đo lại</span><span class="lz-d">Điểm tăng mà không có điểm khác tụt thì mới sang nhóm sau.</span></div></div>
<h3>Bước 0 — Chuẩn bị thư mục và công cụ</h3>
<p>Bạn cần <strong>VS Code</strong>, <strong>Google Chrome</strong> và <strong>Node.js</strong> (gõ <code>node -v</code> trong Terminal; bài 3.5 đã hướng dẫn). Tạo thư mục <code>lab-4</code> với cấu trúc sau rồi chép từng tệp từ các khối mã bên dưới (tên tệp ghi ngay trên mỗi khối). Lưu mọi tệp bằng mã hoá <strong>UTF-8</strong> để tiếng Việt không vỡ.</p>
<pre><code class="language-text">lab-4/
  00-tao-anh.mjs           &lt;- tạo 9 ảnh PNG cho site (chạy một lần)
  03-kiem-tinh.mjs         &lt;- bộ chấm TĨNH (Node)
  02-do-trinh-duyet.mjs    &lt;- bộ chấm TRÌNH DUYỆT (Chrome không giao diện)
  04-kiem-moc.mjs          &lt;- bộ chấm cho MỐC DỰ ÁN 4 (dùng ở cuối bài)
  khoi-dau/tiem-xe/        &lt;- BẠN SỬA Ở ĐÂY
    index.html
    dich-vu.html
    css/style.css
    img/                   &lt;- 00-tao-anh.mjs sẽ tạo ra</code></pre>
<div class="callout ok"><p>Mở site bằng <strong>Live Server</strong> của VS Code (nút Go Live ở thanh dưới) hoặc bấm đúp <code>index.html</code>. Hai bộ chấm máy cần Chrome: macOS và Windows ở đường dẫn mặc định thì tự tìm ra; nơi khác thì đặt biến môi trường <code>CHROME</code> (Windows PowerShell: <code>$env:CHROME = "C:&#92;Program Files&#92;Google&#92;Chrome&#92;Application&#92;chrome.exe"</code>). Không có Chrome? Vẫn làm được lab bằng device mode của DevTools — chỉ là phải tự đếm cột, tự đo, thay cho bộ chấm trình duyệt.</p></div>
<p>Tệp đầu tiên tạo ảnh. Mỗi ảnh vẽ một chiếc xe đạp bằng hai vành tròn — nếu trình duyệt kéo méo ảnh, vành tròn thành hình trứng và bạn thấy ngay. Chạy từ thư mục <code>lab-4</code>:</p>
<pre><code class="language-javascript">// 00-tao-anh.mjs — tạo ảnh PNG mẫu bằng Node thuần (không tải gì). Mỗi ảnh vẽ một chiếc xe đạp bằng hai vành tròn:
// nếu trình duyệt kéo méo ảnh thì vành tròn thành hình bầu dục — nhìn là biết ngay.
// Chạy: node 00-tao-anh.mjs tiem-xe/img      (ghi 9 ảnh vào thư mục đó; tự tạo thư mục nếu chưa có)
import { writeFileSync, mkdirSync, statSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { resolve, join } from 'node:path';
const o = resolve(process.argv[2] ?? 'img');

// CRC-32 tự viết (mọi bản Node đều chạy được; zlib.crc32 chỉ có ở Node mới)
const BANG = Array.from({ length: 256 }, (_, n) =&gt; { let c = n; for (let k = 0; k &lt; 8; k++) c = c &amp; 1 ? 0xedb88320 ^ (c &gt;&gt;&gt; 1) : c &gt;&gt;&gt; 1; return c &gt;&gt;&gt; 0; });
const crc32 = (buf) =&gt; { let c = 0xffffffff; for (const b of buf) c = BANG[(c ^ b) &amp; 255] ^ (c &gt;&gt;&gt; 8); return (c ^ 0xffffffff) &gt;&gt;&gt; 0; };

function png(w, h, pixel) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y &lt; h; y++) {
    raw[y * (w * 3 + 1)] = 0;
    for (let x = 0; x &lt; w; x++) {
      const [r, g, b] = pixel(x, y);
      const o = y * (w * 3 + 1) + 1 + x * 3;
      raw[o] = r; raw[o + 1] = g; raw[o + 2] = b;
    }
  }
  const chunk = (type, data) =&gt; {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type), data]);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td) &gt;&gt;&gt; 0);
    return Buffer.concat([len, td, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

const doan = (px, py, ax, ay, bx, by) =&gt; { // khoảng cách từ điểm tới đoạn thẳng
  const dx = bx - ax, dy = by - ay; let t = ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy);
  t = Math.max(0, Math.min(1, t)); return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
};

function xe(w, h, troi, dat, khung) {
  const u = Math.min(w, h), r = u * 0.2, day = h * 0.72, cx1 = w * 0.3, cx2 = w * 0.7;
  const net = Math.max(2, u * 0.018);
  return (x, y) =&gt; {
    if (y &gt; day + r) return dat;
    for (const cx of [cx1, cx2]) {
      const d = Math.hypot(x - cx, y - day);
      if (Math.abs(d - r) &lt; net * 1.6) return [30, 30, 30];
      if (d &lt; net * 1.6) return [30, 30, 30];
    }
    const yen = [(cx1 + cx2) / 2 - r * 0.2, day - r * 1.5], co = [cx2 - r * 0.2, day - r * 1.55];
    for (const [a, b, c, d] of [[cx1, day, yen[0], yen[1]], [yen[0], yen[1], cx2, day], [cx1, day, (cx1 + cx2) / 2, day], [(cx1 + cx2) / 2, day, yen[0], yen[1]], [(cx1 + cx2) / 2, day, co[0], co[1]], [co[0], co[1], cx2, day]])
      if (doan(x, y, a, b, c, d) &lt; net * 1.4) return khung;
    return troi(y / h);
  };
}
const troi = (a, b) =&gt; (t) =&gt; [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)];
const DS = [
  ['hero-480.png', 480, 270, troi([125, 190, 245], [225, 240, 252]), [84, 150, 84], [220, 38, 38]],
  ['hero-960.png', 960, 540, troi([125, 190, 245], [225, 240, 252]), [84, 150, 84], [220, 38, 38]],
  ['hero-1600.png', 1600, 900, troi([125, 190, 245], [225, 240, 252]), [84, 150, 84], [220, 38, 38]],
  ['xe-1.png', 800, 600, troi([250, 220, 160], [255, 245, 220]), [150, 120, 80], [37, 99, 235]],
  ['xe-2.png', 800, 600, troi([190, 225, 200], [235, 250, 240]), [100, 140, 100], [234, 88, 12]],
  ['xe-3.png', 800, 600, troi([200, 200, 235], [240, 240, 252]), [120, 120, 150], [22, 163, 74]],
  ['xe-4.png', 600, 800, troi([245, 190, 200], [252, 235, 238]), [160, 110, 120], [147, 51, 234]],
  ['xe-5.png', 800, 600, troi([160, 215, 235], [225, 245, 252]), [90, 140, 150], [220, 38, 38]],
  ['xe-6.png', 700, 700, troi([235, 210, 170], [250, 238, 215]), [140, 110, 70], [15, 23, 42]],
];
mkdirSync(o, { recursive: true });
for (const [ten, w, h, t, d, k] of DS) writeFileSync(join(o, ten), png(w, h, xe(w, h, t, d, k)));
for (const [ten, w, h] of DS) console.log(ten.padEnd(14), String(w + 'x' + h).padEnd(9), statSync(join(o, ten)).size, 'byte');</code></pre>
<pre><code class="language-bash">node 00-tao-anh.mjs khoi-dau/tiem-xe/img</code></pre>
<div class="out">hero-480.png   480x270   4014 byte
hero-960.png   960x540   9657 byte
hero-1600.png  1600x900  22474 byte
xe-1.png       800x600   9928 byte
xe-2.png       800x600   10024 byte
xe-3.png       800x600   9762 byte
xe-4.png       600x800   9328 byte
xe-5.png       800x600   10030 byte
xe-6.png       700x700   11022 byte</div>
<p>Ba điều đáng nhớ trong output: ba ảnh banner cùng tỉ lệ 16:9 nhưng nặng khác nhau (hero-480 nhẹ nhất, hero-1600 nặng nhất) — sau này <code>srcset</code> sẽ chọn giữa chúng; ảnh <code>xe-4</code> là ảnh DỌC (600×800) và <code>xe-6</code> là ảnh VUÔNG — hai ảnh dùng để thử <code>object-fit</code>.</p>
<h3>Mã khởi đầu: trang "Tiệm xe Hoà Lạc" đang hỏng trên điện thoại</h3>
<p>Đọc kỹ trước khi chạy — kể cả khi chưa thấy lỗi ở đâu; đó là cách luyện đọc mã người khác. Tệp 1: <code>khoi-dau/tiem-xe/index.html</code>. Hãy tự hỏi: thiếu gì trong <code>&lt;head&gt;</code>? ảnh nào thiếu thuộc tính gì?</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
&lt;meta charset="utf-8"&gt;
&lt;title&gt;Tiệm xe Hoà Lạc — sửa nhanh, giá sinh viên&lt;/title&gt;
&lt;link rel="stylesheet" href="css/style.css"&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;header class="top"&gt;
  &lt;div class="wrap"&gt;
    &lt;a class="logo" href="index.html"&gt;Tiệm xe Hoà Lạc&lt;/a&gt;
    &lt;nav aria-label="Menu chính"&gt;
      &lt;ul&gt;
        &lt;li&gt;&lt;a href="#xe"&gt;Xe&lt;/a&gt;&lt;/li&gt;
        &lt;li&gt;&lt;a href="#gia"&gt;Giá&lt;/a&gt;&lt;/li&gt;
        &lt;li&gt;&lt;a href="#dat"&gt;Đặt lịch&lt;/a&gt;&lt;/li&gt;
        &lt;li&gt;&lt;a href="dich-vu.html"&gt;Gói&lt;/a&gt;&lt;/li&gt;
      &lt;/ul&gt;
    &lt;/nav&gt;
  &lt;/div&gt;
&lt;/header&gt;
&lt;section class="hero"&gt;
  &lt;div class="wrap"&gt;
    &lt;div class="hero-text"&gt;
      &lt;h1&gt;Sửa nhanh, giá sinh viên&lt;/h1&gt;
      &lt;p&gt;Cách cổng ký túc xá năm phút đi bộ. Bơm vá, thay sên, chỉnh phanh — lấy xe trong ngày.&lt;/p&gt;
      &lt;a class="nut" href="#dat"&gt;Đặt lịch sửa xe&lt;/a&gt;
    &lt;/div&gt;
    &lt;img class="hero-img" src="img/hero-1600.png" width="1600" height="900" loading="lazy" alt="Chiếc xe đạp đỏ dựng trước cửa tiệm"&gt;
  &lt;/div&gt;
&lt;/section&gt;
&lt;main class="wrap"&gt;
  &lt;section id="xe"&gt;
    &lt;h2&gt;Xe nổi bật&lt;/h2&gt;
    &lt;div class="luoi"&gt;
      &lt;article class="the"&gt;
        &lt;img src="img/xe-1.png" alt="Xe địa hình khung xanh dương"&gt;
        &lt;div class="noidung"&gt;&lt;h3&gt;Địa hình MTB 26&lt;/h3&gt;&lt;p&gt;Phanh đĩa, 21 tốc độ.&lt;/p&gt;&lt;a class="nut" href="#dat"&gt;Đặt xem xe&lt;/a&gt;&lt;/div&gt;
      &lt;/article&gt;
      &lt;article class="the"&gt;
        &lt;img src="img/xe-2.png" alt="Xe thành phố khung cam"&gt;
        &lt;div class="noidung"&gt;&lt;h3&gt;Thành phố City 26&lt;/h3&gt;&lt;p&gt;Giỏ trước, chắn bùn, đèn sẵn.&lt;/p&gt;&lt;a class="nut" href="#dat"&gt;Đặt xem xe&lt;/a&gt;&lt;/div&gt;
      &lt;/article&gt;
      &lt;article class="the"&gt;
        &lt;img src="img/xe-3.png" alt="Xe gấp khung xanh lá"&gt;
        &lt;div class="noidung"&gt;&lt;h3&gt;Xe gấp Fold 20&lt;/h3&gt;&lt;p&gt;Gấp gọn, bỏ vừa cốp xe.&lt;/p&gt;&lt;a class="nut" href="#dat"&gt;Đặt xem xe&lt;/a&gt;&lt;/div&gt;
      &lt;/article&gt;
      &lt;article class="the"&gt;
        &lt;img src="img/xe-4.png" alt="Xe đạp đua khung tím, ảnh dọc"&gt;
        &lt;div class="noidung"&gt;&lt;h3&gt;Xe đua Road 700&lt;/h3&gt;&lt;p&gt;Khung nhôm, nhẹ và nhanh.&lt;/p&gt;&lt;a class="nut" href="#dat"&gt;Đặt xem xe&lt;/a&gt;&lt;/div&gt;
      &lt;/article&gt;
      &lt;article class="the"&gt;
        &lt;img src="img/xe-5.png"&gt;
        &lt;div class="noidung"&gt;&lt;h3&gt;Xe trẻ em Kid 16&lt;/h3&gt;&lt;p&gt;Có bánh phụ tháo được.&lt;/p&gt;&lt;a class="nut" href="#dat"&gt;Đặt xem xe&lt;/a&gt;&lt;/div&gt;
      &lt;/article&gt;
      &lt;article class="the"&gt;
        &lt;img src="img/xe-6.png" alt="Xe cào cào khung đen, ảnh vuông"&gt;
        &lt;div class="noidung"&gt;&lt;h3&gt;Fixie Black&lt;/h3&gt;&lt;p&gt;Một líp, phong cách đường phố.&lt;/p&gt;&lt;a class="nut" href="#dat"&gt;Đặt xem xe&lt;/a&gt;&lt;/div&gt;
      &lt;/article&gt;
    &lt;/div&gt;
  &lt;/section&gt;
  &lt;section id="gia"&gt;
    &lt;h2&gt;Bảng giá sửa chữa&lt;/h2&gt;
    &lt;table class="bang-gia"&gt;
      &lt;caption&gt;Giá một số việc sửa phổ biến&lt;/caption&gt;
      &lt;thead&gt;&lt;tr&gt;&lt;th scope="col"&gt;Việc&lt;/th&gt;&lt;th scope="col"&gt;Thời gian&lt;/th&gt;&lt;th scope="col"&gt;Giá công&lt;/th&gt;&lt;th scope="col"&gt;Ghi chú&lt;/th&gt;&lt;/tr&gt;&lt;/thead&gt;
      &lt;tbody&gt;
        &lt;tr&gt;&lt;th scope="row"&gt;Vá săm&lt;/th&gt;&lt;td&gt;15 phút&lt;/td&gt;&lt;td&gt;15.000đ&lt;/td&gt;&lt;td&gt;Chưa gồm săm mới&lt;/td&gt;&lt;/tr&gt;
        &lt;tr&gt;&lt;th scope="row"&gt;Thay sên&lt;/th&gt;&lt;td&gt;30 phút&lt;/td&gt;&lt;td&gt;30.000đ&lt;/td&gt;&lt;td&gt;Sên tính riêng&lt;/td&gt;&lt;/tr&gt;
        &lt;tr&gt;&lt;th scope="row"&gt;Chỉnh phanh&lt;/th&gt;&lt;td&gt;20 phút&lt;/td&gt;&lt;td&gt;20.000đ&lt;/td&gt;&lt;td&gt;Cả hai bánh&lt;/td&gt;&lt;/tr&gt;
        &lt;tr&gt;&lt;th scope="row"&gt;Bảo dưỡng tổng&lt;/th&gt;&lt;td&gt;2 giờ&lt;/td&gt;&lt;td&gt;120.000đ&lt;/td&gt;&lt;td&gt;Tra dầu, siết ốc, cân vành&lt;/td&gt;&lt;/tr&gt;
      &lt;/tbody&gt;
    &lt;/table&gt;
  &lt;/section&gt;
  &lt;section id="dat"&gt;
    &lt;h2&gt;Đặt lịch sửa xe&lt;/h2&gt;
    &lt;form action="#" method="post"&gt;
      &lt;label&gt;Họ tên &lt;input type="text" name="ten" autocomplete="name" required&gt;&lt;/label&gt;
      &lt;label&gt;Số điện thoại &lt;input type="tel" name="sdt" autocomplete="tel" required&gt;&lt;/label&gt;
      &lt;label&gt;Việc cần sửa
        &lt;select name="viec"&gt;&lt;option&gt;Vá săm&lt;/option&gt;&lt;option&gt;Thay sên&lt;/option&gt;&lt;option&gt;Chỉnh phanh&lt;/option&gt;&lt;option&gt;Bảo dưỡng tổng&lt;/option&gt;&lt;/select&gt;
      &lt;/label&gt;
      &lt;button type="submit"&gt;Gửi yêu cầu&lt;/button&gt;
    &lt;/form&gt;
  &lt;/section&gt;
&lt;/main&gt;
&lt;footer class="chan"&gt;
  &lt;div class="wrap"&gt;
    &lt;p&gt;Tiệm xe Hoà Lạc — Khu Công nghệ cao Hoà Lạc, Hà Nội&lt;/p&gt;
    &lt;ul&gt;
      &lt;li&gt;&lt;a href="#xe"&gt;Về đầu danh sách xe&lt;/a&gt;&lt;/li&gt;
      &lt;li&gt;&lt;a href="dich-vu.html"&gt;Gói dịch vụ&lt;/a&gt;&lt;/li&gt;
    &lt;/ul&gt;
  &lt;/div&gt;
&lt;/footer&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p>Tệp 2: <code>khoi-dau/tiem-xe/css/style.css</code>. Nhìn các đơn vị: chỗ nào là <code>px</code> cứng, chỗ nào là <code>rem</code>, chỗ nào có <code>@media</code>?</p>
<pre><code class="language-css">/* Tiệm xe Hoà Lạc — bản của bạn khoá trên: đẹp trên máy tính, vỡ trên điện thoại. */
* { box-sizing: border-box; }
html { font-size: 12px; }
body {
  margin: 0;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  font-size: 13px;
  line-height: 1.5;
  color: #1f2937;
  background: #fff;
}
a { color: #0b5ed7; }
.wrap { width: 1120px; max-width: 100%; margin: 0 auto; padding: 0 16px; }
h1 { font-size: 56px; line-height: 1.15; margin: 0 0 8px; }
h2 { font-size: 28px; margin: 32px 0 16px; }
h3 { font-size: 18px; margin: 0; }

/* thanh đầu trang */
.top { background: #0f172a; position: sticky; top: 0; z-index: 10; }
.top .wrap { display: flex; align-items: center; justify-content: space-between; }
.logo { color: #fff; font-weight: 700; text-decoration: none; padding: 12px 0; }
.top ul, .chan ul { list-style: none; margin: 0; padding: 0; display: flex; }
.top li a, .chan li a { display: block; padding: 0 6px; font-size: 13px; line-height: 18px; color: #e2e8f0; text-decoration: none; }

/* hero */
.hero { background: #0f172a; color: #fff; padding: 24px 0; }
.hero .wrap { display: flex; align-items: center; gap: 32px; }
.hero-text { width: 560px; }
.hero-img { width: 1600px; height: 340px; }

/* nút */
.nut, button {
  display: inline-block; padding: 2px 8px; border: 0; border-radius: 4px;
  background: #0b5ed7; color: #fff; font-size: 12px; text-decoration: none; cursor: pointer;
}

/* lưới thẻ xe */
.luoi { display: grid; gap: 16px; grid-template-columns: 1fr; }
@media (min-width: 900px) { .luoi { grid-template-columns: repeat(3, 1fr); } }
@media (min-width: 600px) { .luoi { grid-template-columns: repeat(2, 1fr); } }
.the { display: flex; flex-direction: column; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; }
.the img { width: 100%; height: 220px; }
.noidung { display: flex; flex-direction: column; gap: 8px; flex: 1; padding: 16px; }
.noidung p { margin: 0; font-size: 11px; }
.noidung .nut { margin-top: auto; }

/* bảng */
.bang-gia { width: 700px; border-collapse: collapse; }
.bang-gia caption { text-align: left; padding-bottom: 8px; font-weight: 600; }
.bang-gia th, .bang-gia td { padding: 8px 12px; border-bottom: 1px solid #e5e7eb; text-align: left; }

/* biểu mẫu */
form { display: grid; gap: 16px; }
label { display: grid; gap: 4px; font-weight: 600; }
input, select { width: 400px; height: 22px; font-size: 12px; border: 1px solid #64748b; border-radius: 4px; }

/* chân trang */
.chan { margin-top: 32px; background: #f1f5f9; padding: 16px 0; }
.chan li a { color: #0b5ed7; }</code></pre>
<p>Tệp 3: <code>khoi-dau/tiem-xe/dich-vu.html</code> — trang Gói dịch vụ dùng Bootstrap qua CDN. Nó cần mạng khi bạn mở bằng trình duyệt. Người viết trước đã quen Bootstrap 4:</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
&lt;meta charset="utf-8"&gt;
&lt;title&gt;Gói dịch vụ — Tiệm xe Hoà Lạc&lt;/title&gt;
&lt;link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css"&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;nav class="navbar bg-dark"&gt;
  &lt;div class="container"&gt;
    &lt;a class="navbar-brand text-white" href="index.html"&gt;Tiệm xe Hoà Lạc&lt;/a&gt;
    &lt;button class="navbar-toggler" type="button" data-toggle="collapse" data-target="#menu" aria-label="Mở menu"&gt;
      &lt;span class="navbar-toggler-icon"&gt;&lt;/span&gt;
    &lt;/button&gt;
    &lt;div class="collapse navbar-collapse" id="menu"&gt;
      &lt;ul class="navbar-nav ml-auto"&gt;
        &lt;li class="nav-item"&gt;&lt;a class="nav-link" href="index.html"&gt;Trang chủ&lt;/a&gt;&lt;/li&gt;
        &lt;li class="nav-item"&gt;&lt;a class="nav-link active" href="dich-vu.html"&gt;Gói dịch vụ&lt;/a&gt;&lt;/li&gt;
      &lt;/ul&gt;
    &lt;/div&gt;
  &lt;/div&gt;
&lt;/nav&gt;
&lt;main class="container py-4"&gt;
  &lt;h1 class="h2 mb-4"&gt;Gói bảo dưỡng cho sinh viên&lt;/h1&gt;
  &lt;div class="no-gutters"&gt;
    &lt;div class="col-4"&gt;
      &lt;div class="card h-100"&gt;
        &lt;div class="card-body d-flex flex-column"&gt;
          &lt;h2 class="h5 card-title"&gt;Cơ bản&lt;/h2&gt;
          &lt;p class="card-text"&gt;Bơm, tra dầu sên, kiểm tra phanh.&lt;/p&gt;
          &lt;p class="fw-bold mt-auto"&gt;50.000đ&lt;/p&gt;
          &lt;a class="btn btn-primary" href="index.html#dat"&gt;Đặt gói này&lt;/a&gt;
        &lt;/div&gt;
      &lt;/div&gt;
    &lt;/div&gt;
    &lt;div class="col-4"&gt;
      &lt;div class="card h-100"&gt;
        &lt;div class="card-body d-flex flex-column"&gt;
          &lt;h2 class="h5 card-title"&gt;Tiêu chuẩn&lt;/h2&gt;
          &lt;p class="card-text"&gt;Gói cơ bản cộng chỉnh líp, cân vành.&lt;/p&gt;
          &lt;p class="fw-bold mt-auto"&gt;120.000đ&lt;/p&gt;
          &lt;a class="btn btn-primary" href="index.html#dat"&gt;Đặt gói này&lt;/a&gt;
        &lt;/div&gt;
      &lt;/div&gt;
    &lt;/div&gt;
    &lt;div class="col-4"&gt;
      &lt;div class="card h-100"&gt;
        &lt;div class="card-body d-flex flex-column"&gt;
          &lt;h2 class="h5 card-title"&gt;Toàn diện&lt;/h2&gt;
          &lt;p class="card-text"&gt;Tháo rửa toàn bộ, thay sên và má phanh.&lt;/p&gt;
          &lt;p class="fw-bold mt-auto"&gt;250.000đ&lt;/p&gt;
          &lt;a class="btn btn-primary" href="index.html#dat"&gt;Đặt gói này&lt;/a&gt;
        &lt;/div&gt;
      &lt;/div&gt;
    &lt;/div&gt;
  &lt;/div&gt;
  &lt;form class="mt-4" action="#" method="post"&gt;
    &lt;div class="form-group"&gt;
      &lt;label for="email"&gt;Email nhận báo giá&lt;/label&gt;
      &lt;input class="form-control" type="email" id="email" name="email" required&gt;
    &lt;/div&gt;
    &lt;button class="btn btn-success" type="submit"&gt;Nhận báo giá&lt;/button&gt;
  &lt;/form&gt;
&lt;/main&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy "responsive" là thêm <code>@media</code> ngay.</strong> Nhiều lỗi ở lab này KHÔNG cần thêm media query: thẻ viewport, ảnh, đơn vị chữ, vùng chạm đều là lỗi nền tảng. Cách tránh: đo trước (bộ chấm, DevTools), tìm đúng nguyên nhân rồi mới chọn công cụ — media query chỉ là một trong sáu công cụ của chương 4.</p></div>
<h3>Hai bộ chấm của lab: bộ tĩnh và bộ trình duyệt</h3>
<p>Bộ 1 — <strong>tĩnh</strong>. Nó chỉ đọc chữ trong tệp HTML bằng biểu thức chính quy (regex — mẫu tìm chuỗi): tìm <code>&lt;meta name="viewport"&gt;</code>, đếm ứng viên trong <code>srcset</code>, tìm tên lớp Bootstrap 4. Không cần trình duyệt; mỗi phép in ✓ hoặc ✗ kèm lý do. Hạn chế: nó chỉ biết chữ có mặt hay không, không biết trang trông ra sao.</p>
<pre><code class="language-javascript">// 03-kiem-tinh.mjs — bộ chấm TĨNH (đọc tệp, không cần trình duyệt, không cần cài gói). Ba phép chấm: A1, C2, E1.
// Chạy: node 03-kiem-tinh.mjs &lt;thư-mục-site&gt;      ví dụ: node 03-kiem-tinh.mjs khoi-dau/tiem-xe
import fs from 'node:fs';
import path from 'node:path';

const thuMuc = process.argv[2] ?? '.';
const doc = (f) =&gt; fs.readFileSync(path.resolve(thuMuc, f), 'utf8');
const thuoc = (tag) =&gt; Object.fromEntries([...tag.matchAll(/([a-z-]+)(?:="([^"]*)")?/g)].slice(1).map((m) =&gt; [m[1], m[2] ?? '']));
const cacThe = (html, ten) =&gt; [...html.matchAll(new RegExp('&lt;' + ten + '&#92;&#92;b[^&gt;]*&gt;', 'g'))].map((m) =&gt; ({ goc: m[0], ...thuoc(m[0]) }));
let diem = 0;
const ketQua = (ma, ten, loi) =&gt; { console.log(&#96;[&#36;{ma}] &#36;{ten}: &#36;{loi.length ? '✗' : '✓'}&#96;); loi.forEach((l) =&gt; console.log('     - ' + l)); if (!loi.length) diem++; };

// A1 — bài 4.2: mọi trang có thẻ viewport đúng, không khoá zoom
{
  const loi = [];
  for (const f of fs.readdirSync(path.resolve(thuMuc)).filter((x) =&gt; x.endsWith('.html'))) {
    const m = cacThe(doc(f), 'meta').find((t) =&gt; t.name === 'viewport');
    if (!m) { loi.push(&#96;&#36;{f}: thiếu &lt;meta name="viewport"&gt;&#96;); continue; }
    const c = m.content.replace(/&#92;s/g, '');
    if (!/width=device-width/.test(c)) loi.push(&#96;&#36;{f}: viewport thiếu width=device-width&#96;);
    if (!/initial-scale=1/.test(c)) loi.push(&#96;&#36;{f}: viewport thiếu initial-scale=1&#96;);
    if (/user-scalable=(no|0)|maximum-scale=1(&#92;.0)?(,|$)/.test(c)) loi.push(&#96;&#36;{f}: viewport khoá zoom (user-scalable/maximum-scale) — hại trợ năng&#96;);
  }
  ketQua('A1', 'thẻ viewport đúng ở mọi trang (bài 4.2)', loi);
}

// C2 — bài 4.3 + 4.5: ảnh hero có srcset+sizes và KHÔNG lazy; ảnh thẻ có lazy; mọi ảnh có alt, width, height
{
  const loi = [];
  const imgs = cacThe(doc('index.html'), 'img');
  const hero = imgs.find((i) =&gt; /&#92;bhero-img&#92;b/.test(i.class ?? ''));
  if (!hero) loi.push('không thấy ảnh class="hero-img"');
  else {
    const ung = (hero.srcset ?? '').split(',').filter((x) =&gt; /&#92;s&#92;d+w&#92;s*$/.test(x.trim()));
    if (ung.length &lt; 2) loi.push(&#96;hero: srcset cần ≥ 2 ứng viên dạng "tệp 480w" (có &#36;{ung.length})&#96;);
    if (!hero.sizes) loi.push('hero: có srcset dạng w thì phải có sizes');
    if (hero.loading === 'lazy') loi.push('hero: KHÔNG được loading="lazy" (ảnh đầu trang cần tải sớm)');
  }
  imgs.filter((i) =&gt; !/&#92;bhero-img&#92;b/.test(i.class ?? '')).forEach((i) =&gt; {
    if (i.loading !== 'lazy') loi.push(&#96;&#36;{i.src}: ảnh dưới màn hình đầu cần loading="lazy"&#96;);
  });
  imgs.forEach((i) =&gt; {
    if (i.alt === undefined || !/alt="[^"]{6,}"/.test(i.goc)) loi.push(&#96;&#36;{i.src}: thiếu alt mô tả (≥ 6 ký tự)&#96;);
    if (!i.width || !i.height) loi.push(&#96;&#36;{i.src}: thiếu width/height (trang sẽ "nhảy" khi ảnh tải xong)&#96;);
  });
  ketQua('C2', 'ảnh: srcset, lazy đúng chỗ, alt, width/height (bài 4.3, 4.5)', loi);
}

// E1 — bài 4.4: trang Bootstrap 5 đúng cú pháp v5
{
  const loi = [], h = doc('dich-vu.html');
  if (!/bootstrap@5[^"]*&#92;/css&#92;/bootstrap(&#92;.min)?&#92;.css/.test(h)) loi.push('thiếu &lt;link&gt; tới bootstrap@5 CSS');
  if (!/bootstrap@5[^"]*&#92;/js&#92;/bootstrap&#92;.bundle(&#92;.min)?&#92;.js/.test(h)) loi.push('thiếu &lt;script&gt; bootstrap.bundle (nút menu thu gọn cần nó)');
  const dsV4 = [[/&#92;bml-(auto|&#92;d)&#92;b|&#92;bmr-(auto|&#92;d)&#92;b/, 'ml-/mr-* (v5: ms-/me-*)'], [/data-toggle=|data-target=/, 'data-toggle/data-target (v5: data-bs-toggle/data-bs-target)'], [/&#92;bform-group&#92;b/, 'form-group (v5 bỏ; dùng mb-3)'], [/&#92;bno-gutters&#92;b/, 'no-gutters (v5: g-0)']];
  for (const [re, ten] of dsV4) if (re.test(h)) loi.push('còn tên lớp của v4: ' + ten);
  if (!/class="container/.test(h)) loi.push('thiếu .container');
  if (!/class="row&#92;b/.test(h)) loi.push('thiếu .row bọc các cột');
  const cot = [...h.matchAll(/class="(col-[^"]*)"/g)].map((m) =&gt; m[1]);
  const thieu = cot.filter((c) =&gt; !/&#92;bcol-12&#92;b/.test(c) || !/&#92;bcol-md-&#92;d+&#92;b/.test(c) || !/&#92;bcol-lg-&#92;d+&#92;b/.test(c));
  if (cot.length &lt; 3) loi.push(&#96;cần ≥ 3 cột (có &#36;{cot.length})&#96;);
  if (thieu.length) loi.push(&#96;&#36;{thieu.length} cột chưa có đủ col-12 + col-md-* + col-lg-* (vd: "&#36;{thieu[0]}")&#96;);
  if (!/navbar-expand-(sm|md|lg)/.test(h)) loi.push('navbar thiếu navbar-expand-* (không thu gọn được)');
  if (!/data-bs-toggle="collapse"/.test(h)) loi.push('nút menu thiếu data-bs-toggle="collapse"');
  ketQua('E1', 'trang dich-vu.html dùng Bootstrap 5 đúng (bài 4.4)', loi);
}
console.log(&#96;Điểm tĩnh: &#36;{diem} / 3&#96;);</code></pre>
<p>Bộ 2 — <strong>trình duyệt</strong>. Nó mở Chrome không giao diện (headless: chạy không cửa sổ), nhúng <code>index.html</code> vào năm <code>&lt;iframe&gt;</code> rộng 320, 360, 700, 1000, 1280px. Mẹo chính: <strong>mỗi iframe có viewport riêng</strong>, nên <code>@media</code> bên trong tính theo bề rộng iframe — một lần mở là có đủ năm cỡ màn hình. Rồi nó hỏi DOM bằng <code>getBoundingClientRect()</code> (hộp thật của phần tử) và <code>getComputedStyle()</code> (giá trị CSS cuối cùng sau cascade). Đo chứ không đoán.</p>
<pre><code class="language-javascript">// 02-do-trinh-duyet.mjs — bộ chấm TRÌNH DUYỆT: mở index.html bằng Chrome không giao diện ở nhiều bề rộng rồi hỏi DOM.
// Mỗi trang được nhúng vào &lt;iframe&gt; có bề rộng cho trước; iframe có viewport riêng nên @media tính theo bề rộng iframe.
// Chạy: node 02-do-trinh-duyet.mjs &lt;thư-mục-site&gt;      ví dụ: node 02-do-trinh-duyet.mjs khoi-dau/tiem-xe
// Cần Google Chrome. Nếu không tự tìm ra: đặt biến môi trường CHROME = đường dẫn tới chrome (Windows: chrome.exe).
import { writeFileSync, unlinkSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const dir = dirname(fileURLToPath(import.meta.url));
const thuMuc = process.argv[2] ?? '.';
const MAC = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const WIN = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const CHROME = process.env.CHROME || (existsSync(MAC) ? MAC : existsSync(WIN) ? WIN : 'google-chrome');
const trang = pathToFileURL(path.resolve(thuMuc, 'index.html')).href;
const RONG = [320, 360, 700, 1000, 1280];

// Hàm chạy BÊN TRONG trình duyệt: nhận tài liệu của iframe + bề rộng, trả về một object số đo.
const doTrongTrinhDuyet = &#96;(d, w, win) =&gt; {
  const gcs = (e, p) =&gt; win.getComputedStyle(e, p);
  const hienThi = (e) =&gt; { const r = e.getBoundingClientRect(); return r.width &gt; 0 &amp;&amp; r.height &gt; 0 &amp;&amp; gcs(e).visibility !== 'hidden'; };
  const kq = {};
  // cột của lưới thẻ
  kq.cot = new Set([...d.querySelectorAll('.the')].map((c) =&gt; Math.round(c.getBoundingClientRect().left))).size;
  // tràn ngang: cả trang, và danh sách phần tử vượt mép phải (bỏ qua phần tử nằm trong khung tự cuộn .cuon)
  kq.scrollWidth = d.documentElement.scrollWidth;
  const vuot = (e) =&gt; { const r = e.getBoundingClientRect(); return r.width &gt; 0 &amp;&amp; r.right &gt; w + 1 &amp;&amp; !e.closest('.cuon'); };
  kq.vuot = [...d.body.querySelectorAll('*')].filter((e) =&gt; vuot(e) &amp;&amp; !(e.parentElement !== d.body &amp;&amp; vuot(e.parentElement)))
    .map((e) =&gt; e.tagName.toLowerCase() + (e.className &amp;&amp; typeof e.className === 'string' ? '.' + e.className.split(' ')[0] : '') + '(phải=' + Math.round(e.getBoundingClientRect().right) + ')');
  // ảnh méo: object-fit mặc định (fill) mà tỉ lệ hiển thị khác tỉ lệ gốc
  kq.meo = [...d.querySelectorAll('img')].filter((i) =&gt; i.naturalWidth &gt; 0 &amp;&amp; hienThi(i)).filter((i) =&gt; {
    const r = i.getBoundingClientRect();
    return gcs(i).objectFit === 'fill' &amp;&amp; Math.abs(r.width / r.height - i.naturalWidth / i.naturalHeight) / (i.naturalWidth / i.naturalHeight) &gt; 0.02;
  }).map((i) =&gt; i.getAttribute('src'));
  kq.chuaTai = [...d.querySelectorAll('img')].filter((i) =&gt; !i.complete || i.naturalWidth === 0).length;
  // chữ
  kq.htmlPx = parseFloat(gcs(d.documentElement).fontSize);
  const h1 = d.querySelector('h1'); kq.h1 = h1 ? parseFloat(gcs(h1).fontSize) : 0;
  let nho = 1e9; d.body.querySelectorAll('*').forEach((e) =&gt; { if ([...e.childNodes].some((n) =&gt; n.nodeType === 3 &amp;&amp; n.textContent.trim()) &amp;&amp; hienThi(e)) nho = Math.min(nho, parseFloat(gcs(e).fontSize)); });
  kq.chuNho = nho;
  kq.pNho = Math.min(...[...d.querySelectorAll('p')].map((p) =&gt; parseFloat(gcs(p).fontSize)));
  // vùng chạm
  kq.beChamTay = [...d.querySelectorAll('a, button, input, select, textarea')].filter(hienThi).map((e) =&gt; ({ e, r: e.getBoundingClientRect() }))
    .filter(({ r }) =&gt; r.width &lt; 44 || r.height &lt; 44)
    .map(({ e, r }) =&gt; e.tagName.toLowerCase() + ' "' + (e.textContent.trim().slice(0, 12) || e.name || e.type) + '" ' + Math.round(r.width) + 'x' + Math.round(r.height));
  return kq;
}&#96;;

const html = &#96;&lt;!DOCTYPE html&gt;&lt;html&gt;&lt;body&gt;
&#36;{RONG.map((w, i) =&gt; &#96;&lt;iframe id="f&#36;{i}" src="&#36;{trang}" width="&#36;{w}" height="2400" frameborder="0"&gt;&lt;/iframe&gt;&lt;br&gt;&#96;).join('&#92;n')}
&lt;script&gt;
const doTrong = &#36;{doTrongTrinhDuyet};
window.addEventListener('load', () =&gt; setTimeout(() =&gt; {
  const kq = &#36;{JSON.stringify(RONG)}.map((w, i) =&gt; { const f = document.getElementById('f' + i); return doTrong(f.contentDocument, w, f.contentWindow); });
  document.body.innerHTML = '&lt;pre id="result"&gt;&lt;/pre&gt;';
  document.getElementById('result').textContent = JSON.stringify(kq);
}, 1500));
&lt;/script&gt;&lt;/body&gt;&lt;/html&gt;&#96;;

const tmp = path.join(dir, '_tmp-do.html');
writeFileSync(tmp, html);
let dom;
try {
  dom = execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--hide-scrollbars', '--host-resolver-rules=MAP * ~NOTFOUND',
    '--window-size=1400,900', '--virtual-time-budget=10000', '--dump-dom', pathToFileURL(tmp).href],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 &lt;&lt; 26 });
} finally { unlinkSync(tmp); }
const m = dom.match(/&lt;pre id="result"&gt;([&#92;s&#92;S]*?)&lt;&#92;/pre&gt;/);
if (!m) { console.log('KHÔNG có kết quả — kiểm tra đường dẫn Chrome (biến CHROME) và thư mục site'); process.exit(1); }
const giai = (s) =&gt; s.replace(/&amp;lt;/g, '&lt;').replace(/&amp;gt;/g, '&gt;').replace(/&amp;quot;/g, '"').replace(/&amp;amp;/g, '&amp;');
const so = JSON.parse(giai(m[1]));
const o = Object.fromEntries(RONG.map((w, i) =&gt; [w, so[i]]));

let diem = 0;
const ketQua = (ma, ten, loi) =&gt; { console.log(&#96;[&#36;{ma}] &#36;{ten}: &#36;{loi.length ? '✗' : '✓'}&#96;); loi.forEach((l) =&gt; console.log('     - ' + l)); if (!loi.length) diem++; };

// A2 — bài 4.2: số cột 1 → 2 → 3
{
  const can = { 360: 1, 700: 2, 1000: 3 }, loi = [];
  const dong = Object.entries(can).map(([w, c]) =&gt; &#96;&#36;{w}px→&#36;{o[w].cot} cột (cần &#36;{c})&#96;);
  for (const [w, c] of Object.entries(can)) if (o[w].cot !== c) loi.push(&#96;ở &#36;{w}px có &#36;{o[w].cot} cột, cần &#36;{c}&#96;);
  console.log('     ' + dong.join(' | '));
  ketQua('A2', 'lưới thẻ xe 1 → 2 → 3 cột đúng bề rộng (bài 4.2)', loi);
}
// B1 — bài 4.2 + 4.5: không cuộn ngang
{
  const loi = [];
  for (const w of [320, 360, 700]) if (o[w].scrollWidth &gt; w) loi.push(&#96;ở &#36;{w}px: trang rộng &#36;{o[w].scrollWidth}px (cuộn ngang); phần tử vượt mép: &#36;{o[w].vuot.join(', ') || '—'}&#96;);
  ketQua('B1', 'không cuộn ngang ở 320 / 360 / 700px (bài 4.5)', loi);
}
// C1 — bài 4.3: ảnh không méo, không tràn
{
  const loi = [];
  for (const w of [360, 1280]) {
    if (o[w].meo.length) loi.push(&#96;ở &#36;{w}px ảnh bị kéo méo (object-fit mặc định): &#36;{[...new Set(o[w].meo)].join(', ')}&#96;);
    if (o[w].chuaTai) loi.push(&#96;ở &#36;{w}px còn &#36;{o[w].chuaTai} ảnh chưa tải được (kiểm tra đường dẫn)&#96;);
  }
  ketQua('C1', 'ảnh giữ đúng tỉ lệ ở 360 và 1280px (bài 4.3)', loi);
}
// D1 — bài 4.3: chữ linh hoạt
{
  const loi = [];
  if (o[360].htmlPx !== 16) loi.push(&#96;cỡ chữ gốc của html là &#36;{o[360].htmlPx}px, cần 16px (đừng ép bằng px; để người dùng đổi cỡ chữ được)&#96;);
  if (!(o[360].h1 &gt;= 24 &amp;&amp; o[360].h1 &lt;= 40)) loi.push(&#96;h1 ở 360px = &#36;{o[360].h1}px, cần trong khoảng 24–40px&#96;);
  if (!(o[1280].h1 &gt;= 44 &amp;&amp; o[1280].h1 &lt;= 64)) loi.push(&#96;h1 ở 1280px = &#36;{o[1280].h1}px, cần trong khoảng 44–64px&#96;);
  if (!(o[360].h1 &lt; o[1280].h1)) loi.push('h1 phải LỚN LÊN khi màn rộng ra (clamp/vw)');
  if (o[360].pNho &lt; 16) loi.push(&#96;đoạn văn p nhỏ nhất ở 360px = &#36;{o[360].pNho}px, cần ≥ 16px&#96;);
  if (o[360].chuNho &lt; 14) loi.push(&#96;chữ nhỏ nhất ở 360px = &#36;{o[360].chuNho}px, cần ≥ 14px&#96;);
  ketQua('D1', 'chữ co giãn và đủ lớn (bài 4.3)', loi);
}
// F1 — bài 4.5: vùng chạm ≥ 44×44 ở 360px
{
  const loi = o[360].beChamTay.map((x) =&gt; 'dưới 44x44: ' + x);
  ketQua('F1', 'mọi liên kết/nút/ô nhập ≥ 44×44px ở 360px (bài 4.5)', loi.slice(0, 6).concat(loi.length &gt; 6 ? [&#96;… và &#36;{loi.length - 6} mục nữa&#96;] : []));
}
console.log(&#96;Điểm trình duyệt: &#36;{diem} / 5&#96;);</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Chrome không giao diện đo ở 360px" KHÔNG phải là điện thoại thật.</strong> Bộ chấm chỉ biết bề rộng khung và CSS; nó không mô phỏng chế độ di động nên không thấy hiệu ứng của thẻ viewport (đó là lý do phép A1 do bộ TĨNH chấm), không thấy bàn phím ảo, không thấy cuộn quán tính. Cách tránh: coi điểm máy là cửa kiểm tối thiểu, rồi vẫn phải nhìn bằng device mode và, khi được, trên điện thoại thật.</p></div>
<h3>Chạy lần đầu: điểm "trước khi sửa"</h3>
<p>Đứng trong <code>lab-4</code>, chạy bộ tĩnh:</p>
<pre><code class="language-bash">node 03-kiem-tinh.mjs khoi-dau/tiem-xe</code></pre>
<div class="out">[A1] thẻ viewport đúng ở mọi trang (bài 4.2): ✗
     - dich-vu.html: thiếu &lt;meta name="viewport"&gt;
     - index.html: thiếu &lt;meta name="viewport"&gt;
[C2] ảnh: srcset, lazy đúng chỗ, alt, width/height (bài 4.3, 4.5): ✗
     - hero: srcset cần ≥ 2 ứng viên dạng "tệp 480w" (có 0)
     - hero: có srcset dạng w thì phải có sizes
     - hero: KHÔNG được loading="lazy" (ảnh đầu trang cần tải sớm)
     - img/xe-1.png: ảnh dưới màn hình đầu cần loading="lazy"
     - img/xe-2.png: ảnh dưới màn hình đầu cần loading="lazy"
     - img/xe-3.png: ảnh dưới màn hình đầu cần loading="lazy"
     - img/xe-4.png: ảnh dưới màn hình đầu cần loading="lazy"
     - img/xe-5.png: ảnh dưới màn hình đầu cần loading="lazy"
     - img/xe-6.png: ảnh dưới màn hình đầu cần loading="lazy"
     - img/xe-1.png: thiếu width/height (trang sẽ "nhảy" khi ảnh tải xong)
     - img/xe-2.png: thiếu width/height (trang sẽ "nhảy" khi ảnh tải xong)
     - img/xe-3.png: thiếu width/height (trang sẽ "nhảy" khi ảnh tải xong)
     - img/xe-4.png: thiếu width/height (trang sẽ "nhảy" khi ảnh tải xong)
     - img/xe-5.png: thiếu alt mô tả (≥ 6 ký tự)
     - img/xe-5.png: thiếu width/height (trang sẽ "nhảy" khi ảnh tải xong)
     - img/xe-6.png: thiếu width/height (trang sẽ "nhảy" khi ảnh tải xong)
[E1] trang dich-vu.html dùng Bootstrap 5 đúng (bài 4.4): ✗
     - thiếu &lt;script&gt; bootstrap.bundle (nút menu thu gọn cần nó)
     - còn tên lớp của v4: ml-/mr-* (v5: ms-/me-*)
     - còn tên lớp của v4: data-toggle/data-target (v5: data-bs-toggle/data-bs-target)
     - còn tên lớp của v4: form-group (v5 bỏ; dùng mb-3)
     - còn tên lớp của v4: no-gutters (v5: g-0)
     - thiếu .row bọc các cột
     - 3 cột chưa có đủ col-12 + col-md-* + col-lg-* (vd: "col-4")
     - navbar thiếu navbar-expand-* (không thu gọn được)
     - nút menu thiếu data-bs-toggle="collapse"
Điểm tĩnh: 0 / 3</div>
<p>Mỗi dòng ✗ nói <strong>tệp nào, thiếu gì</strong>. Ví dụ "thiếu <code>&lt;meta name="viewport"&gt;</code>" là nhóm A1; "còn tên lớp của v4" là nhóm E1. Bây giờ bộ trình duyệt (mất vài giây):</p>
<pre><code class="language-bash">node 02-do-trinh-duyet.mjs khoi-dau/tiem-xe</code></pre>
<div class="out">     360px→1 cột (cần 1) | 700px→2 cột (cần 2) | 1000px→2 cột (cần 3)
[A2] lưới thẻ xe 1 → 2 → 3 cột đúng bề rộng (bài 4.2): ✗
     - ở 1000px có 2 cột, cần 3
[B1] không cuộn ngang ở 320 / 360 / 700px (bài 4.5): ✗
     - ở 320px: trang rộng 825px (cuộn ngang); phần tử vượt mép: img.hero-img(phải=825), table.bang-gia(phải=716), label(phải=416), label(phải=416), label(phải=416), button(phải=416)
     - ở 360px: trang rộng 825px (cuộn ngang); phần tử vượt mép: img.hero-img(phải=825), table.bang-gia(phải=716), label(phải=416), label(phải=416), label(phải=416), button(phải=416)
     - ở 700px: trang rộng 825px (cuộn ngang); phần tử vượt mép: img.hero-img(phải=825), table.bang-gia(phải=716)
[C1] ảnh giữ đúng tỉ lệ ở 360 và 1280px (bài 4.3): ✗
     - ở 360px ảnh bị kéo méo (object-fit mặc định): img/xe-1.png, img/xe-2.png, img/xe-3.png, img/xe-4.png, img/xe-5.png, img/xe-6.png
     - ở 1280px ảnh bị kéo méo (object-fit mặc định): img/hero-1600.png, img/xe-1.png, img/xe-2.png, img/xe-3.png, img/xe-4.png, img/xe-5.png, img/xe-6.png
[D1] chữ co giãn và đủ lớn (bài 4.3): ✗
     - cỡ chữ gốc của html là 12px, cần 16px (đừng ép bằng px; để người dùng đổi cỡ chữ được)
     - h1 ở 360px = 56px, cần trong khoảng 24–40px
     - h1 phải LỚN LÊN khi màn rộng ra (clamp/vw)
     - đoạn văn p nhỏ nhất ở 360px = 11px, cần ≥ 16px
     - chữ nhỏ nhất ở 360px = 11px, cần ≥ 14px
[F1] mọi liên kết/nút/ô nhập ≥ 44×44px ở 360px (bài 4.5): ✗
     - dưới 44x44: a "Tiệm xe Hoà " 105x44
     - dưới 44x44: a "Xe" 28x18
     - dưới 44x44: a "Giá" 32x18
     - dưới 44x44: a "Đặt lịch" 58x18
     - dưới 44x44: a "Gói" 32x18
     - dưới 44x44: a "Đặt lịch sửa" 99x22
     - … và 12 mục nữa
Điểm trình duyệt: 0 / 5</div>
<p>Điểm 0/3 và 0/5 — đúng rồi, trang đang hỏng. Đọc kỹ các số: ở 1000px chỉ có <strong>2</strong> cột (A2); trang rộng <strong>825px</strong> dù màn chỉ 320–700px (B1, và danh sách phần tử thò ra giúp bạn biết đích danh thủ phạm: ảnh banner, bảng giá, các ô nhập); chữ nhỏ nhất <strong>11px</strong> (D1); mọi mục chạm nhỏ (F1). Bạn vừa có một <strong>bảng chẩn đoán có số</strong>, đó là thứ mà một ticket "trang vỡ trên điện thoại" thường thiếu.</p>
<div class="callout warn"><p>Đừng sửa bằng cách <strong>xoá điều kiện của bộ chấm</strong> hoặc thêm <code>overflow-x: hidden</code> vào <code>body</code>. Cách đó làm B1 xanh nhưng cắt mất nội dung của người dùng — bộ chấm đo <code>scrollWidth</code> của <code>html</code> và liệt kê phần tử thò ra, nhưng nhìn bằng mắt bạn sẽ thấy ảnh bị cắt cụt. Điểm máy chỉ là cửa kiểm; mục tiêu là trang đúng.</p></div>
<h3>Soi bằng mắt và DevTools: xem LÝ DO, không chỉ xem điểm</h3>
<p>Điểm máy nói "sai"; DevTools nói "vì sao". Mở <code>khoi-dau/tiem-xe/index.html</code> trong Chrome (Live Server), nhấn F12 (hoặc Cmd+Option+I trên Mac), rồi nhấn Ctrl+Shift+M (Cmd+Shift+M trên Mac) để bật <strong>device toolbar</strong> (thanh giả lập thiết bị). Chọn chế độ Responsive và nhập bề rộng 360. Làm lần lượt sáu việc, mỗi việc ứng với một nhóm lỗi:</p>
<ol>
<li><strong>A — Viewport và media query.</strong> Tab <strong>Elements</strong> → mở <code>&lt;head&gt;</code>: không có thẻ viewport. Thêm thẻ vào, tải lại: bố cục thôi là "bản thu nhỏ của máy tính" (device toolbar cần ở kiểu thiết bị di động — ô Device type — thì mới làm theo thẻ viewport; kéo rộng cửa sổ thường không cho thấy hiệu ứng này). Rồi chọn phần tử <code>div.luoi</code>; ở ngăn <strong>Styles</strong> bạn thấy hai khối <code>@media</code>; khi bề rộng từ 900 trở lên, khối <code>min-width: 900px</code> bị <strong>gạch ngang</strong> vì khối <code>min-width: 600px</code> nằm SAU và đè lên. Kéo thanh bề rộng của device toolbar qua 600 rồi 900 và đếm cột.</li>
<li><strong>B — Tràn ngang.</strong> Ở 360px, cuộn ngang trang. Mở tab <strong>Console</strong> và dán đoạn dưới để liệt kê thủ phạm — mỗi dòng là một phần tử thò ra khỏi mép phải màn hình. Đây là cách tìm lỗi tràn nhanh nhất trong thực tế.</li>
</ol>
<pre><code class="language-javascript">[...document.querySelectorAll('*')]
  .filter((e) =&gt; e.getBoundingClientRect().right &gt; innerWidth + 1)
  .map((e) =&gt; e.tagName.toLowerCase() + '.' + e.className + ' → ' + Math.round(e.getBoundingClientRect().right));</code></pre>
<ol>
<li><strong>C — Ảnh.</strong> Rê chuột lên một ảnh thẻ xe trong Elements: tooltip cho biết <strong>kích thước hiển thị</strong> và <strong>kích thước gốc</strong> (intrinsic size, 800×600) — tỉ lệ lệch nhau là ảnh bị méo. Tab <strong>Computed</strong> → tìm <code>object-fit</code>: đang là <code>fill</code> (kéo cho đầy khung, bất chấp tỉ lệ). Tab <strong>Network</strong>, lọc <strong>Img</strong>, tải lại: ở mọi cỡ màn, trình duyệt đều tải <code>hero-1600.png</code> và cả sáu ảnh xe ngay lập tức. Với bản đúng, ảnh xe ở xa màn hình đầu chỉ tải khi bạn cuộn lại gần (đó là lazy loading; trình duyệt tải trước một đoạn đệm nên ảnh ngay phía dưới vẫn có thể tải sớm; tính năng này chạy trong Chrome thường), còn tệp banner được chọn theo <code>srcset</code> (có thể đổi theo tỉ lệ điểm ảnh DPR của màn).</li>
<li><strong>D — Chữ.</strong> Chọn <code>&lt;h1&gt;</code> → tab <strong>Computed</strong> → <code>font-size</code>: 56px ở mọi bề rộng (không co giãn). Chọn <code>&lt;html&gt;</code>: <code>font-size: 12px</code>. Thử đổi cỡ chữ mặc định của trình duyệt (Settings → Appearance → Font size; tên mục có thể khác theo phiên bản): trang khởi đầu không đổi vì mọi cỡ chữ là px cố định; bản đúng dùng <code>rem</code> nên chữ theo ý người dùng.</li>
<li><strong>E — Bootstrap.</strong> Mở <code>dich-vu.html</code> (cần mạng để tải Bootstrap). Chọn một <code>div.col-4</code>: ngăn Styles cho thấy Bootstrap đặt <code>width: 33.33…%</code> cho lớp này, nhưng thẻ cha không phải <code>.row</code> (không phải flex) nên ba cột không đứng cạnh nhau như ý. Nút menu dùng <code>data-toggle</code> (v4) mà trang chỉ có Bootstrap 5 và không có tệp JavaScript — bấm không có gì xảy ra. Mở Console xem có báo lỗi không.</li>
<li><strong>F — Vùng chạm và Lighthouse.</strong> Ở 360px, dán đoạn dưới vào Console để liệt kê mục chạm nhỏ hơn 44×44. Rồi mở tab <strong>Lighthouse</strong> (nếu không thấy, bấm dấu »), chọn <strong>Mobile</strong>, đủ bốn hạng mục, <strong>Analyze page load</strong>; ghi bốn điểm "trước" vào <code>NHAT-KY.md</code>. Nên chạy qua Live Server (địa chỉ http://127.0.0.1…) thay vì mở tệp trực tiếp.</li>
</ol>
<pre><code class="language-javascript">[...document.querySelectorAll('a, button, input, select, textarea')]
  .map((e) =&gt; [e.tagName.toLowerCase() + ' ' + (e.textContent.trim().slice(0, 12) || e.name), e.getBoundingClientRect()])
  .filter(([, r]) =&gt; r.width &lt; 44 || r.height &lt; 44)
  .map(([ten, r]) =&gt; ten + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));</code></pre>
<p>Thói quen cần mang theo: <strong>mỗi lần mở DevTools chỉ để trả lời MỘT câu hỏi</strong> ("luật nào đang thắng?", "phần tử nào thò ra?"). Mở DevTools rồi lang thang là cách mất thời gian nhất. Sáu thao tác này chạy trên máy bạn — không có output cố định để chép, nên bài không in kết quả của chúng; bạn tự thấy và ghi vào nhật ký.</p>
<h3>Yêu cầu của lab (làm theo thứ tự)</h3>
<ol>
<li>Chép đủ <strong>các tệp</strong> (như cây ở Bước 0), chạy <code>00-tao-anh.mjs</code>, chạy hai bộ chấm. Tạo riêng <code>NHAT-KY.md</code> (nhật ký của bạn, chưa có sẵn) và ghi <strong>điểm "trước"</strong> vào đầu (0/3 + 0/5), cộng bốn điểm Lighthouse "trước". Chạy <code>git init</code> và commit bản khởi đầu.</li>
<li>Sửa lần lượt <strong>A1, A2, B1, C1, C2, D1, E1, F1</strong> — mỗi mã một lần sửa, chạy bộ chấm tương ứng, commit với thông điệp nói rõ sửa gì (ví dụ <code>fix A2: larger media query after smaller</code>).</li>
<li>Đạt <strong>3/3 + 5/5</strong>. Rồi tự nhìn bằng mắt ở device mode 360, 768 và 1280px: chụp ba ảnh. Mắt bạn phải thấy khớp điểm máy: không cuộn ngang, bánh xe tròn, ba cột ở màn rộng, nút bấm dễ.</li>
<li>Chạy Lighthouse (Mobile) lần nữa và ghi bốn điểm "sau". Ghi vào nhật ký <strong>một</strong> điểm hạng mục còn thấp và lý do (Lighthouse thường chỉ ra mục cần sửa).</li>
<li><code>NHAT-KY.md</code>: với <strong>mỗi nhóm A–F</strong>, ba dòng — <em>triệu chứng</em> (người dùng thấy gì) → <em>nguyên nhân</em> (luật nào, vì sao) → <em>cách sửa</em> (đổi gì).</li>
<li>Chạy thử bộ chấm của mốc dự án: <code>node 04-kiem-moc.mjs khoi-dau/tiem-xe</code> và đọc kết quả (bài sau mục "Mốc dự án 4" giải thích). Sau khi sửa xong phải ra đủ phép đạt.</li>
</ol>
<h3>Rubric chấm (tổng 10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách kiểm</th></tr></thead><tbody><tr><td>8 phép chấm máy A1, A2, B1, C1, C2, D1, E1, F1 (mỗi phép 1 điểm)</td><td>8</td><td>"Điểm tĩnh: 3 / 3" và "Điểm trình duyệt: 5 / 5" — dán ảnh hai kết quả</td></tr><tr><td><code>NHAT-KY.md</code> đủ 6 nhóm A–F, mỗi nhóm triệu chứng → nguyên nhân → cách sửa; nguyên nhân nói đúng khái niệm; có điểm Lighthouse trước/sau</td><td>1</td><td>đối chiếu với phần lời giải; nói sai khái niệm thì không tính</td></tr><tr><td>Ba ảnh chụp ở 360/768/1280px; ít nhất 6 commit nhỏ, thông điệp nói rõ sửa gì</td><td>1</td><td><code>git log --oneline</code> và ba ảnh</td></tr></tbody></table>
<p>Tự chấm: dưới 6 điểm ⇒ chưa nắm chắc, quay lại các bài 4.2–4.5 ở nhóm lỗi bạn mất điểm; 6–8 ⇒ ổn nhưng còn lỗi cẩu thả; 9–10 ⇒ làm tiếp thử thách và mốc dự án.</p>
<h3>Gợi ý theo ba bậc — tự làm trước, kẹt mới mở bậc kế</h3>
<h4>Bậc 1 — hướng nghĩ (chưa lộ chỗ sửa)</h4>
<ul>
<li>Điện thoại hiện trang như bản thu nhỏ: trình duyệt di động đang "tưởng" màn hình rộng bao nhiêu, và ai nói cho nó biết khác đi?</li>
<li>Hai luật CSS cùng độ ưu tiên cùng khớp: luật nào thắng? Thứ tự viết có vai trò gì?</li>
<li>Cái gì rộng hơn 360px? Hỏi Console, đừng đoán. Một ảnh có <code>width</code> cố định thì cái gì giữ nó trong khung?</li>
<li>Một ảnh có hai kích thước ép cứng, tỉ lệ khác tỉ lệ gốc: trình duyệt phải làm gì? Có thuộc tính nào bảo nó "cắt cho vừa" thay vì "kéo cho đầy"?</li>
<li>Đơn vị nào theo cỡ chữ gốc của người dùng? Đơn vị nào theo bề rộng màn hình? Có hàm nào kẹp giá trị giữa hai đầu?</li>
<li>So tên lớp trang đang dùng với tài liệu Bootstrap 5: lớp nào đã đổi tên? Cột cần được bọc bởi cái gì?</li>
</ul>
<h4>Bậc 2 — chỉ vị trí</h4>
<ul>
<li>A1: thẻ <code>&lt;head&gt;</code> của <code>index.html</code> VÀ của <code>dich-vu.html</code>. A2: hai khối <code>@media</code> cuối mục "lưới thẻ xe" trong <code>style.css</code>.</li>
<li>B1: có BA thủ phạm — ảnh banner, bảng giá (<code>.bang-gia</code>), ô nhập trong biểu mẫu (<code>input, select</code>). Bảng cần một khung bọc có <code>.cuon</code>.</li>
<li>C1: các luật <code>.the img</code> và <code>.hero-img</code>. C2: thẻ <code>&lt;img class="hero-img"&gt;</code> và sáu thẻ ảnh xe trong <code>index.html</code>.</li>
<li>D1: <code>html</code>, <code>body</code>, <code>h1</code>, <code>.noidung p</code> trong <code>style.css</code>. E1: toàn bộ <code>dich-vu.html</code>. F1: <code>.top li a</code>, <code>.nut, button</code>, <code>input, select</code>.</li>
</ul>
<h4>Bậc 3 — gần lời giải</h4>
<ul>
<li><code>&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;</code>. Viết khối <code>min-width</code> NHỎ trước, LỚN sau. <code>img { max-width: 100%; height: auto; } </code>; thay <code>width: 1600px</code> bằng <code>width: 100%</code>.</li>
<li>Ảnh thẻ: <code>aspect-ratio: 4 / 3; object-fit: cover</code>. Banner: <code>srcset="… 480w, … 960w, … 1600w"</code> + <code>sizes="(min-width: 768px) 50vw, 100vw"</code>, bỏ <code>loading="lazy"</code>; ảnh xe thêm <code>loading="lazy"</code>, <code>width</code>, <code>height</code>, <code>alt</code>.</li>
<li><code>html { font-size: 100%; } </code>, <code>body { font-size: 1rem; } </code>, <code>h1 { font-size: clamp(1.75rem, 1.2rem + 2.8vw, 3.5rem); } </code>. Vùng chạm: <code>min-height: 44px</code> + <code>display: inline-flex; align-items: center</code>.</li>
<li>Bootstrap: <code>ml-auto → ms-auto</code>, <code>data-toggle → data-bs-toggle</code>, <code>data-target → data-bs-target</code>, <code>form-group → mb-3</code>, <code>no-gutters → row g-3</code>, <code>col-4 → col-12 col-md-6 col-lg-4</code>, <code>navbar → navbar navbar-expand-md</code>, thêm thẻ <code>&lt;script&gt;</code> của <code>bootstrap.bundle</code> trước <code>&lt;/body&gt;</code>.</li>
</ul>
<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Đây là toàn bộ khác biệt giữa bản khởi đầu và bản đúng, lấy bằng <code>diff -u</code> thật. Dòng bắt đầu bằng <code>-</code> là dòng cũ bị bỏ, <code>+</code> là dòng mới. Tệp đầu: <code>index.html</code> (nhóm A1, B1, C2; đã cắt phần lặp lại ở các thẻ ảnh sau).</p>
<pre><code class="language-bash">diff -u khoi-dau/tiem-xe/index.html loi-giai/tiem-xe/index.html</code></pre>
<div class="out">@@ -2,6 +2,7 @@
 &lt;html lang="vi"&gt;
 &lt;head&gt;
 &lt;meta charset="utf-8"&gt;
+&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
 &lt;title&gt;Tiệm xe Hoà Lạc — sửa nhanh, giá sinh viên&lt;/title&gt;
 &lt;link rel="stylesheet" href="css/style.css"&gt;
 &lt;/head&gt;
@@ -26,7 +27,10 @@
       &lt;p&gt;Cách cổng ký túc xá năm phút đi bộ. Bơm vá, thay sên, chỉnh phanh — lấy xe trong ngày.&lt;/p&gt;
       &lt;a class="nut" href="#dat"&gt;Đặt lịch sửa xe&lt;/a&gt;
     &lt;/div&gt;
-    &lt;img class="hero-img" src="img/hero-1600.png" width="1600" height="900" loading="lazy" alt="Chiếc xe đạp đỏ dựng trước cửa tiệm"&gt;
+    &lt;img class="hero-img" src="img/hero-960.png"
+         srcset="img/hero-480.png 480w, img/hero-960.png 960w, img/hero-1600.png 1600w"
+         sizes="(min-width: 768px) 50vw, 100vw"
+         width="1600" height="900" alt="Chiếc xe đạp đỏ dựng trước cửa tiệm"&gt;
   &lt;/div&gt;
 &lt;/section&gt;
 &lt;main class="wrap"&gt;
@@ -34,43 +38,45 @@
     &lt;h2&gt;Xe nổi bật&lt;/h2&gt;
     &lt;div class="luoi"&gt;
       &lt;article class="the"&gt;
-        &lt;img src="img/xe-1.png" alt="Xe địa hình khung xanh dương"&gt;
+        &lt;img src="img/xe-1.png" width="800" height="600" loading="lazy" alt="Xe địa hình khung xanh dương"&gt;
         &lt;div class="noidung"&gt;&lt;h3&gt;Địa hình MTB 26&lt;/h3&gt;&lt;p&gt;Phanh đĩa, 21 tốc độ.&lt;/p&gt;&lt;a class="nut" href="#dat"&gt;Đặt xem xe&lt;/a&gt;&lt;/div&gt;
       &lt;/article&gt;
       &lt;article class="the"&gt;
-        &lt;img src="img/xe-2.png" alt="Xe thành phố khung cam"&gt;
+        &lt;img src="img/xe-2.png" width="800" height="600" loading="lazy" alt="Xe thành phố khung cam"&gt;
         &lt;div class="noidung"&gt;&lt;h3&gt;Thành phố City 26&lt;/h3&gt;&lt;p&gt;Giỏ trước, chắn bùn, đèn sẵn.&lt;/p&gt;&lt;a class="nut" href="#dat"&gt;Đặt xem xe&lt;/a&gt;&lt;/div&gt;
       &lt;/article&gt;
…
   &lt;section id="gia"&gt;
     &lt;h2&gt;Bảng giá sửa chữa&lt;/h2&gt;
-    &lt;table class="bang-gia"&gt;
-      &lt;caption&gt;Giá một số việc sửa phổ biến&lt;/caption&gt;
-      &lt;thead&gt;&lt;tr&gt;&lt;th scope="col"&gt;Việc&lt;/th&gt;&lt;th scope="col"&gt;Thời gian&lt;/th&gt;&lt;th scope="col"&gt;Giá công&lt;/th&gt;&lt;th scope="col"&gt;Ghi chú&lt;/th&gt;&lt;/tr&gt;&lt;/thead&gt;
-      &lt;tbody&gt;
-        &lt;tr&gt;&lt;th scope="row"&gt;Vá săm&lt;/th&gt;&lt;td&gt;15 phút&lt;/td&gt;&lt;td&gt;15.000đ&lt;/td&gt;&lt;td&gt;Chưa gồm săm mới&lt;/td&gt;&lt;/tr&gt;
-        &lt;tr&gt;&lt;th scope="row"&gt;Thay sên&lt;/th&gt;&lt;td&gt;30 phút&lt;/td&gt;&lt;td&gt;30.000đ&lt;/td&gt;&lt;td&gt;Sên tính riêng&lt;/td&gt;&lt;/tr&gt;
-        &lt;tr&gt;&lt;th scope="row"&gt;Chỉnh phanh&lt;/th&gt;&lt;td&gt;20 phút&lt;/td&gt;&lt;td&gt;20.000đ&lt;/td&gt;&lt;td&gt;Cả hai bánh&lt;/td&gt;&lt;/tr&gt;
-        &lt;tr&gt;&lt;th scope="row"&gt;Bảo dưỡng tổng&lt;/th&gt;&lt;td&gt;2 giờ&lt;/td&gt;&lt;td&gt;120.000đ&lt;/td&gt;&lt;td&gt;Tra dầu, siết ốc, cân vành&lt;/td&gt;&lt;/tr&gt;
-      &lt;/tbody&gt;
-    &lt;/table&gt;
+    &lt;div class="cuon" tabindex="0" role="region" aria-label="Bảng giá sửa chữa, cuộn ngang nếu thiếu chỗ"&gt;
+      &lt;table class="bang-gia"&gt;
+        &lt;caption&gt;Giá một số việc sửa phổ biến&lt;/caption&gt;
+        &lt;thead&gt;&lt;tr&gt;&lt;th scope="col"&gt;Việc&lt;/th&gt;&lt;th scope="col"&gt;Thời gian&lt;/th&gt;&lt;th scope="col"&gt;Giá công&lt;/th&gt;&lt;th scope="col"&gt;Ghi chú&lt;/th&gt;&lt;/tr&gt;&lt;/thead&gt;
+        &lt;tbody&gt;
+          &lt;tr&gt;&lt;th scope="row"&gt;Vá săm&lt;/th&gt;&lt;td&gt;15 phút&lt;/td&gt;&lt;td&gt;15.000đ&lt;/td&gt;&lt;td&gt;Chưa gồm săm mới&lt;/td&gt;&lt;/tr&gt;
+          &lt;tr&gt;&lt;th scope="row"&gt;Thay sên&lt;/th&gt;&lt;td&gt;30 phút&lt;/td&gt;&lt;td&gt;30.000đ&lt;/td&gt;&lt;td&gt;Sên tính riêng&lt;/td&gt;&lt;/tr&gt;
+          &lt;tr&gt;&lt;th scope="row"&gt;Chỉnh phanh&lt;/th&gt;&lt;td&gt;20 phút&lt;/td&gt;&lt;td&gt;20.000đ&lt;/td&gt;&lt;td&gt;Cả hai bánh&lt;/td&gt;&lt;/tr&gt;
+          &lt;tr&gt;&lt;th scope="row"&gt;Bảo dưỡng tổng&lt;/th&gt;&lt;td&gt;2 giờ&lt;/td&gt;&lt;td&gt;120.000đ&lt;/td&gt;&lt;td&gt;Tra dầu, siết ốc, cân vành&lt;/td&gt;&lt;/tr&gt;
+        &lt;/tbody&gt;
+      &lt;/table&gt;
+    &lt;/div&gt;
   &lt;/section&gt;
   &lt;section id="dat"&gt;
     &lt;h2&gt;Đặt lịch sửa xe&lt;/h2&gt;</div>
<p>Hai điểm đáng nhìn kỹ. Một: ở ảnh banner, <code>loading="lazy"</code> bị <strong>bỏ</strong> (ảnh đầu trang cần tải sớm) và <code>srcset</code> + <code>sizes</code> được <strong>thêm</strong>. Hai: bảng được bọc trong <code>&lt;div class="cuon"&gt;</code> có <code>tabindex="0"</code> và <code>role="region"</code> để người dùng bàn phím cuộn được và trình đọc màn hình đọc ra tên khung. Tệp <code>style.css</code>:</p>
<pre><code class="language-bash">diff -u khoi-dau/tiem-xe/css/style.css loi-giai/tiem-xe/css/style.css</code></pre>
<div class="out">@@ -1,59 +1,64 @@
-/* Tiệm xe Hoà Lạc — bản của bạn khoá trên: đẹp trên máy tính, vỡ trên điện thoại. */
-* { box-sizing: border-box; }
-html { font-size: 12px; }
+/* Tiệm xe Hoà Lạc — bản responsive: viết cho điện thoại trước (mobile-first), mở rộng dần lên màn lớn. */
+*, *::before, *::after { box-sizing: border-box; }
+html { font-size: 100%; }
 body {
   margin: 0;
   font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
-  font-size: 13px;
-  line-height: 1.5;
+  font-size: 1rem;
+  line-height: 1.6;
   color: #1f2937;
   background: #fff;
 }
+img { display: block; max-width: 100%; height: auto; }
 a { color: #0b5ed7; }
-.wrap { width: 1120px; max-width: 100%; margin: 0 auto; padding: 0 16px; }
-h1 { font-size: 56px; line-height: 1.15; margin: 0 0 8px; }
-h2 { font-size: 28px; margin: 32px 0 16px; }
-h3 { font-size: 18px; margin: 0; }
+.wrap { width: min(100% - 2rem, 70rem); margin-inline: auto; }
+h1 { font-size: clamp(1.75rem, 1.2rem + 2.8vw, 3.5rem); line-height: 1.15; margin: 0 0 .5rem; }
+h2 { font-size: clamp(1.4rem, 1.1rem + 1.4vw, 2rem); margin: 2rem 0 1rem; }
+h3 { font-size: 1.15rem; margin: 0; }
 
 /* thanh đầu trang */
 .top { background: #0f172a; position: sticky; top: 0; z-index: 10; }
-.top .wrap { display: flex; align-items: center; justify-content: space-between; }
-.logo { color: #fff; font-weight: 700; text-decoration: none; padding: 12px 0; }
-.top ul, .chan ul { list-style: none; margin: 0; padding: 0; display: flex; }
-.top li a, .chan li a { display: block; padding: 0 6px; font-size: 13px; line-height: 18px; color: #e2e8f0; text-decoration: none; }
+.top .wrap { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0 1rem; }
+.logo { display: inline-flex; align-items: center; min-height: 44px; color: #fff; font-weight: 700; text-decoration: none; }
+.top ul, .chan ul { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; }
+.top li a, .chan li a { display: inline-flex; align-items: center; justify-content: center; min-width: 44px; min-height: 44px; padding: 0 .75rem; color: #e2e8f0; text-decoration: none; }
 
-/* hero */
-.hero { background: #0f172a; color: #fff; padding: 24px 0; }
-.hero .wrap { display: flex; align-items: center; gap: 32px; }
-.hero-text { width: 560px; }
-.hero-img { width: 1600px; height: 340px; }
+/* hero: ảnh trên, chữ dưới; từ 768px chia đôi */
+.hero { background: #0f172a; color: #fff; }
+.hero .wrap { display: grid; gap: 1rem; padding-block: 1rem 1.5rem; }
+.hero-img { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; border-radius: .5rem; }
+@media (min-width: 768px) {
+  .hero .wrap { grid-template-columns: 1fr 1fr; align-items: center; gap: 2rem; padding-block: 2rem; }
+}
 
 /* nút */
 .nut, button {
-  display: inline-block; padding: 2px 8px; border: 0; border-radius: 4px;
-  background: #0b5ed7; color: #fff; font-size: 12px; text-decoration: none; cursor: pointer;
+  display: inline-flex; align-items: center; justify-content: center;
+  min-height: 44px; padding: 0 1rem; border: 0; border-radius: .375rem;
+  background: #0b5ed7; color: #fff; font: inherit; font-weight: 600; text-decoration: none; cursor: pointer;
 }
 
-/* lưới thẻ xe */
-.luoi { display: grid; gap: 16px; grid-template-columns: 1fr; }
-@media (min-width: 900px) { .luoi { grid-template-columns: repeat(3, 1fr); } }
+/* lưới thẻ xe: 1 cột → 2 cột (600px) → 3 cột (900px). Khối lớn hơn đặt SAU. */
+.luoi { display: grid; gap: 1rem; grid-template-columns: 1fr; }
 @media (min-width: 600px) { .luoi { grid-template-columns: repeat(2, 1fr); } }
-.the { display: flex; flex-direction: column; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; }
-.the img { width: 100%; height: 220px; }
-.noidung { display: flex; flex-direction: column; gap: 8px; flex: 1; padding: 16px; }
-.noidung p { margin: 0; font-size: 11px; }
+@media (min-width: 900px) { .luoi { grid-template-columns: repeat(3, 1fr); } }
+.the { display: flex; flex-direction: column; border: 1px solid #e5e7eb; border-radius: .5rem; overflow: hidden; }
+.the img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; }
+.noidung { display: flex; flex-direction: column; gap: .5rem; flex: 1; padding: 1rem; }
+.noidung p { margin: 0; }
 .noidung .nut { margin-top: auto; }
 
-/* bảng */
-.bang-gia { width: 700px; border-collapse: collapse; }
-.bang-gia caption { text-align: left; padding-bottom: 8px; font-weight: 600; }
-.bang-gia th, .bang-gia td { padding: 8px 12px; border-bottom: 1px solid #e5e7eb; text-align: left; }
+/* bảng: cuộn ngang TRONG khung, không làm cả trang tràn */
+.cuon { overflow-x: auto; }
+.bang-gia { width: 100%; min-width: 32rem; border-collapse: collapse; }
+.bang-gia caption { text-align: left; padding-bottom: .5rem; font-weight: 600; }
+.bang-gia th, .bang-gia td { padding: .5rem .75rem; border-bottom: 1px solid #e5e7eb; text-align: left; }
 
 /* biểu mẫu */
-form { display: grid; gap: 16px; }
-label { display: grid; gap: 4px; font-weight: 600; }
-input, select { width: 400px; height: 22px; font-size: 12px; border: 1px solid #64748b; border-radius: 4px; }
+form { display: grid; gap: 1rem; max-width: 32rem; }
+label { display: grid; gap: .25rem; font-weight: 600; }
+input, select { font: inherit; width: 100%; min-height: 44px; padding: .5rem .75rem; border: 1px solid #64748b; border-radius: .375rem; }
 
 /* chân trang */
-.chan { margin-top: 32px; background: #f1f5f9; padding: 16px 0; }
+.chan { margin-top: 2rem; background: #f1f5f9; padding-block: 1rem; }
 .chan li a { color: #0b5ed7; }</div>
<p>Đọc các thay đổi theo nhóm. <strong>D1:</strong> <code>html</code> về <code>100%</code>, <code>body</code> về <code>1rem</code>, <code>h1</code> dùng <code>clamp()</code> — công thức này được kiểm ở mục tiếp theo. <strong>A2:</strong> khối <code>600px</code> đứng trước khối <code>900px</code>. <strong>B1:</strong> <code>.wrap</code> dùng <code>min(100% - 2rem, 70rem)</code> thay cho <code>width: 1120px</code>; bảng nằm trong <code>.cuon</code> có <code>overflow-x: auto</code>; ô nhập <code>width: 100%</code>. <strong>C1:</strong> <code>object-fit: cover</code> + <code>aspect-ratio</code>. <strong>F1:</strong> <code>min-height: 44px</code>. Tệp <code>dich-vu.html</code> (nhóm E1):</p>
<pre><code class="language-bash">diff -u khoi-dau/tiem-xe/dich-vu.html loi-giai/tiem-xe/dich-vu.html</code></pre>
<div class="out">@@ -2,28 +2,29 @@
 &lt;html lang="vi"&gt;
 &lt;head&gt;
 &lt;meta charset="utf-8"&gt;
+&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
 &lt;title&gt;Gói dịch vụ — Tiệm xe Hoà Lạc&lt;/title&gt;
 &lt;link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css"&gt;
 &lt;/head&gt;
 &lt;body&gt;
-&lt;nav class="navbar bg-dark"&gt;
+&lt;nav class="navbar navbar-expand-md bg-dark" data-bs-theme="dark"&gt;
   &lt;div class="container"&gt;
-    &lt;a class="navbar-brand text-white" href="index.html"&gt;Tiệm xe Hoà Lạc&lt;/a&gt;
-    &lt;button class="navbar-toggler" type="button" data-toggle="collapse" data-target="#menu" aria-label="Mở menu"&gt;
+    &lt;a class="navbar-brand" href="index.html"&gt;Tiệm xe Hoà Lạc&lt;/a&gt;
+    &lt;button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#menu" aria-controls="menu" aria-expanded="false" aria-label="Mở menu"&gt;
       &lt;span class="navbar-toggler-icon"&gt;&lt;/span&gt;
     &lt;/button&gt;
     &lt;div class="collapse navbar-collapse" id="menu"&gt;
-      &lt;ul class="navbar-nav ml-auto"&gt;
+      &lt;ul class="navbar-nav ms-auto"&gt;
         &lt;li class="nav-item"&gt;&lt;a class="nav-link" href="index.html"&gt;Trang chủ&lt;/a&gt;&lt;/li&gt;
-        &lt;li class="nav-item"&gt;&lt;a class="nav-link active" href="dich-vu.html"&gt;Gói dịch vụ&lt;/a&gt;&lt;/li&gt;
+        &lt;li class="nav-item"&gt;&lt;a class="nav-link active" aria-current="page" href="dich-vu.html"&gt;Gói dịch vụ&lt;/a&gt;&lt;/li&gt;
       &lt;/ul&gt;
     &lt;/div&gt;
   &lt;/div&gt;
 &lt;/nav&gt;
 &lt;main class="container py-4"&gt;
   &lt;h1 class="h2 mb-4"&gt;Gói bảo dưỡng cho sinh viên&lt;/h1&gt;
-  &lt;div class="no-gutters"&gt;
-    &lt;div class="col-4"&gt;
+  &lt;div class="row g-3"&gt;
+    &lt;div class="col-12 col-md-6 col-lg-4"&gt;
       &lt;div class="card h-100"&gt;
         &lt;div class="card-body d-flex flex-column"&gt;
           &lt;h2 class="h5 card-title"&gt;Cơ bản&lt;/h2&gt;
@@ -33,7 +34,7 @@
         &lt;/div&gt;
       &lt;/div&gt;
     &lt;/div&gt;
-    &lt;div class="col-4"&gt;
+    &lt;div class="col-12 col-md-6 col-lg-4"&gt;
       &lt;div class="card h-100"&gt;
         &lt;div class="card-body d-flex flex-column"&gt;
           &lt;h2 class="h5 card-title"&gt;Tiêu chuẩn&lt;/h2&gt;
@@ -43,7 +44,7 @@
         &lt;/div&gt;
       &lt;/div&gt;
     &lt;/div&gt;
-    &lt;div class="col-4"&gt;
+    &lt;div class="col-12 col-md-6 col-lg-4"&gt;
       &lt;div class="card h-100"&gt;
         &lt;div class="card-body d-flex flex-column"&gt;
           &lt;h2 class="h5 card-title"&gt;Toàn diện&lt;/h2&gt;
@@ -55,12 +56,13 @@
     &lt;/div&gt;
   &lt;/div&gt;
   &lt;form class="mt-4" action="#" method="post"&gt;
-    &lt;div class="form-group"&gt;
-      &lt;label for="email"&gt;Email nhận báo giá&lt;/label&gt;
+    &lt;div class="mb-3"&gt;
+      &lt;label class="form-label" for="email"&gt;Email nhận báo giá&lt;/label&gt;
       &lt;input class="form-control" type="email" id="email" name="email" required&gt;
     &lt;/div&gt;
     &lt;button class="btn btn-success" type="submit"&gt;Nhận báo giá&lt;/button&gt;
   &lt;/form&gt;
 &lt;/main&gt;
+&lt;script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"&gt;&lt;/script&gt;
 &lt;/body&gt;
 &lt;/html&gt;</div>
<p>Chạy lại hai bộ chấm trên bản lời giải:</p>
<pre><code class="language-bash">node 03-kiem-tinh.mjs loi-giai/tiem-xe
node 02-do-trinh-duyet.mjs loi-giai/tiem-xe</code></pre>
<div class="out">[A1] thẻ viewport đúng ở mọi trang (bài 4.2): ✓
[C2] ảnh: srcset, lazy đúng chỗ, alt, width/height (bài 4.3, 4.5): ✓
[E1] trang dich-vu.html dùng Bootstrap 5 đúng (bài 4.4): ✓
Điểm tĩnh: 3 / 3</div>
<div class="out">     360px→1 cột (cần 1) | 700px→2 cột (cần 2) | 1000px→3 cột (cần 3)
[A2] lưới thẻ xe 1 → 2 → 3 cột đúng bề rộng (bài 4.2): ✓
[B1] không cuộn ngang ở 320 / 360 / 700px (bài 4.5): ✓
[C1] ảnh giữ đúng tỉ lệ ở 360 và 1280px (bài 4.3): ✓
[D1] chữ co giãn và đủ lớn (bài 4.3): ✓
[F1] mọi liên kết/nút/ô nhập ≥ 44×44px ở 360px (bài 4.5): ✓
Điểm trình duyệt: 5 / 5</div>
<p><strong>3/3 + 5/5.</strong> Có một chi tiết hay bị bỏ qua ở nhóm D: công thức <code>clamp(1.75rem, 1.2rem + 2.8vw, 3.5rem)</code> cho cỡ chữ bao nhiêu ở từng bề rộng? Đừng tin ngay — tính tay bằng Node, rồi đối chiếu với con số Chrome tính thật (<code>getComputedStyle</code>):</p>
<pre><code class="language-javascript">// 06-tinh-clamp.mjs — tự tính tay công thức chữ của lời giải: h1 { font-size: clamp(1.75rem, 1.2rem + 2.8vw, 3.5rem) }
// Quy ước: 1rem = 16px; 1vw = 1% bề rộng viewport. clamp(nhỏ nhất, ưa thích, lớn nhất) = giữa(nhỏ nhất, ưa thích, lớn nhất).
const REM = 16;
const clamp = (min, uaThich, max) =&gt; Math.max(min, Math.min(uaThich, max));
const h1 = (vw) =&gt; clamp(1.75 * REM, 1.2 * REM + 0.028 * vw, 3.5 * REM);
console.log('viewport(px) | ưa thích (px) | h1 thật (px)');
for (const vw of [320, 360, 768, 1000, 1280, 1920]) {
  const uaThich = 1.2 * REM + 0.028 * vw;
  console.log(String(vw).padStart(12), '|', uaThich.toFixed(2).padStart(13), '|', h1(vw).toFixed(2).padStart(12));
}</code></pre>
<div class="out">viewport(px) | ưa thích (px) | h1 thật (px)
         320 |         28.16 |        28.16
         360 |         29.28 |        29.28
         768 |         40.70 |        40.70
        1000 |         47.20 |        47.20
        1280 |         55.04 |        55.04
        1920 |         72.96 |        56.00</div>
<pre><code class="language-javascript">// 08-do-h1.mjs — đối chiếu công thức clamp với số Chrome tính thật: đo font-size của &lt;h1&gt; ở vài bề rộng.
// Chạy: node 08-do-h1.mjs &lt;thư-mục-site&gt;
import { writeFileSync, unlinkSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const dir = dirname(fileURLToPath(import.meta.url));
const trang = pathToFileURL(path.resolve(process.argv[2] ?? '.', 'index.html')).href;
const MAC = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', WIN = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const CHROME = process.env.CHROME || (existsSync(MAC) ? MAC : existsSync(WIN) ? WIN : 'google-chrome');
const RONG = [320, 360, 768, 1000, 1280, 1920];
const html = &#96;&lt;!DOCTYPE html&gt;&lt;html&gt;&lt;body&gt;&#36;{RONG.map((w, i) =&gt; &#96;&lt;iframe id="f&#36;{i}" src="&#36;{trang}" width="&#36;{w}" height="900" frameborder="0"&gt;&lt;/iframe&gt;&lt;br&gt;&#96;).join('')}
&lt;script&gt;addEventListener('load', () =&gt; setTimeout(() =&gt; { const kq = &#36;{JSON.stringify(RONG)}.map((w, i) =&gt; { const f = document.getElementById('f' + i); return w + ' ' + parseFloat(f.contentWindow.getComputedStyle(f.contentDocument.querySelector('h1')).fontSize).toFixed(2); });
document.body.innerHTML = '&lt;pre id="result"&gt;&lt;/pre&gt;'; document.getElementById('result').textContent = kq.join('&#92;&#92;n'); }, 800));&lt;/script&gt;&lt;/body&gt;&lt;/html&gt;&#96;;
const tmp = path.join(dir, '_tmp-h1.html'); writeFileSync(tmp, html);
try {
  const dom = execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--hide-scrollbars', '--host-resolver-rules=MAP * ~NOTFOUND', '--window-size=2000,900', '--virtual-time-budget=5000', '--dump-dom', pathToFileURL(tmp).href], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  console.log('viewport(px) | h1 Chrome đo (px)');
  console.log(dom.match(/&lt;pre id="result"&gt;([&#92;s&#92;S]*?)&lt;&#92;/pre&gt;/)[1].split('&#92;n').map((l) =&gt; l.split(' ')).map(([w, v]) =&gt; String(w).padStart(12) + ' | ' + v.padStart(16)).join('&#92;n'));
} finally { unlinkSync(tmp); }</code></pre>
<div class="out">viewport(px) | h1 Chrome đo (px)
         320 |            28.16
         360 |            29.28
         768 |            40.70
        1000 |            47.20
        1280 |            55.04
        1920 |            56.00</div>
<p>Hai bảng giống hệt nhau tới từng số lẻ ở mọi bề rộng — ở <strong>1920px</strong> cả hai dừng ở <strong>56px</strong>, vì <code>clamp</code> kẹp giá trị ưa thích (72,96px) về mức lớn nhất <code>3.5rem</code> = 56px. Đó là lý do chữ không phình vô hạn trên màn rộng. Ở 360px tiêu đề là 29,28px: nằm gọn trong khoảng 24–40px của phép D1.</p>
<p>Cuối cùng, kiểm xem bộ chấm có thật sự bắt lỗi không bằng cách <strong>phá</strong> bản lời giải ba chỗ, từng chỗ một (<code>07-thu-pha.sh</code> — một đoạn shell ngắn; bạn có thể làm tay bằng cách sửa rồi chạy lại hai bộ chấm):</p>
<pre><code class="language-bash">#!/bin/sh
# 07-thu-pha.sh — "phá" bản lời giải ba chỗ, từng chỗ một, để xem bộ chấm bắt được gì.
# Chạy từ thư mục này:  sh 07-thu-pha.sh
rm -rf thu-pha &amp;&amp; mkdir thu-pha
chay() { # $1 = tên thư mục đã phá
  printf '%s -&gt; ' "$1"
  t=$(node 03-kiem-tinh.mjs thu-pha/$1/tiem-xe | tail -1)
  b=$(node 02-do-trinh-duyet.mjs thu-pha/$1/tiem-xe | tail -1)
  echo "$t | $b"
}
cp -R loi-giai thu-pha/goc
echo "== bản lời giải nguyên vẹn =="; chay goc

cp -R loi-giai thu-pha/bo-viewport
grep -v 'name="viewport"' loi-giai/tiem-xe/index.html &gt; thu-pha/bo-viewport/tiem-xe/index.html
echo "== phá 1: xoá thẻ viewport khỏi index.html =="; chay bo-viewport

cp -R loi-giai thu-pha/bo-object-fit
sed 's/ object-fit: cover;//' loi-giai/tiem-xe/css/style.css &gt; thu-pha/bo-object-fit/tiem-xe/css/style.css
echo "== phá 2: xoá object-fit: cover =="; chay bo-object-fit

cp -R loi-giai thu-pha/dao-thu-tu
sed 's/min-width: 900px/min-width: 500px/' loi-giai/tiem-xe/css/style.css &gt; thu-pha/dao-thu-tu/tiem-xe/css/style.css
echo "== phá 3: đổi mốc 900px thành 500px (ba cột bật quá sớm, đè mốc 600px) =="; chay dao-thu-tu
rm -rf thu-pha</code></pre>
<div class="out">== bản lời giải nguyên vẹn ==
goc -&gt; Điểm tĩnh: 3 / 3 | Điểm trình duyệt: 5 / 5
== phá 1: xoá thẻ viewport khỏi index.html ==
bo-viewport -&gt; Điểm tĩnh: 2 / 3 | Điểm trình duyệt: 5 / 5
== phá 2: xoá object-fit: cover ==
bo-object-fit -&gt; Điểm tĩnh: 3 / 3 | Điểm trình duyệt: 4 / 5
== phá 3: đổi mốc 900px thành 500px (ba cột bật quá sớm, đè mốc 600px) ==
dao-thu-tu -&gt; Điểm tĩnh: 3 / 3 | Điểm trình duyệt: 4 / 5</div>
<p>Mỗi lần phá một chỗ, đúng một điểm tụt (bỏ viewport làm A1 rớt; bỏ <code>object-fit</code> làm C1 rớt; đổi mốc làm A2 rớt) và bốn điểm kia vẫn giữ. Đó là điều ta mong ở một bộ chấm tốt: <strong>mỗi phép chấm độc lập</strong>, chỉ ra đúng chỗ sai.</p>
<h3>🚀 Thử thách thêm cho người giỏi</h3>
<ol>
<li><strong>Một dòng thay hai media query.</strong> Xoá hai khối <code>@media</code> của <code>.luoi</code> và thay luật chính bằng <code>grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr))</code>. Tự đoán trước: A2 còn đạt không? Rồi chạy <code>02-do-trinh-duyet.mjs</code> để kiểm (kết quả bên dưới). Hỏi tiếp: khi nào bạn vẫn cần media query?</li>
<li><strong>Art direction.</strong> Sửa <code>00-tao-anh.mjs</code> để tạo thêm một ảnh banner DỌC 4:5, rồi dùng <code>&lt;picture&gt;</code> + <code>&lt;source media="(max-width: 599px)"&gt;</code> để điện thoại nhận ảnh dọc, máy tính nhận ảnh ngang (bài 4.3 phần 2).</li>
<li><strong>Bootstrap an toàn.</strong> Thêm thuộc tính <code>integrity</code> + <code>crossorigin="anonymous"</code> vào hai thẻ Bootstrap của <code>dich-vu.html</code> (lấy mã băm từ trang getbootstrap.com, đừng tự nghĩ ra). Sửa thử một ký tự trong mã băm và mở Console: trình duyệt phải từ chối tải (Subresource Integrity — bài 4.4 và 4.5 đã nói vì sao, nhắc tới vụ polyfill.io).</li>
</ol>
<pre><code class="language-bash">#!/bin/sh
# 09-thu-thach.sh — thử thách 1: thay hai khối @media của .luoi bằng MỘT dòng auto-fit/minmax rồi chạy lại bộ chấm.
# Chạy từ thư mục này:  sh 09-thu-thach.sh
rm -rf thu-thach &amp;&amp; cp -R loi-giai thu-thach
grep -v '@media (min-width: 600px)' loi-giai/tiem-xe/css/style.css &#92;
 | grep -v '@media (min-width: 900px)' &#92;
 | sed 's/.luoi { display: grid; gap: 1rem; grid-template-columns: 1fr; }/.luoi { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr)); }/' &#92;
 &gt; thu-thach/tiem-xe/css/style.css
grep -n 'luoi' thu-thach/tiem-xe/css/style.css | head -2
node 02-do-trinh-duyet.mjs thu-thach/tiem-xe | head -3
node 02-do-trinh-duyet.mjs thu-thach/tiem-xe | tail -1
rm -rf thu-thach</code></pre>
<div class="out">42:.luoi { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr)); }
     360px→1 cột (cần 1) | 700px→2 cột (cần 2) | 1000px→3 cột (cần 3)
[A2] lưới thẻ xe 1 → 2 → 3 cột đúng bề rộng (bài 4.2): ✓
[B1] không cuộn ngang ở 320 / 360 / 700px (bài 4.5): ✓
Điểm trình duyệt: 5 / 5</div>
<p>Kết quả: <strong>vẫn 5/5</strong> — <code>auto-fit</code> + <code>minmax(16rem, 1fr)</code> cho 1, 2, 3 cột đúng ở 360, 700, 1000px mà không cần media query. Nhưng ghi nhớ: cách này để trình duyệt tự chọn số cột theo chỗ trống; nếu thiết kế yêu cầu "đúng ba cột ở màn từ 900px", media query vẫn là công cụ chính xác hơn.</p>
<h3>🛠 Mốc dự án 4: dự án của bạn chạy mượt trên điện thoại</h3>
<p>Mốc này áp vào đề tài bạn đã đăng ký ở bài 0.4 (đã có khung HTML ở Mốc 1, lớp CSS ở Mốc 2 và lớp JavaScript ở Mốc 3: xem <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-9-lab">Lab 1.9</a>, <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-12-lab">Lab 2.12</a> và <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-10-lab">Lab 3.10</a>). Bảng bên dưới cho biết với từng đề tài gợi ý thì mốc này nghĩa là gì; đề tài tự chọn làm theo đúng các yêu cầu chung — yêu cầu nào không hợp thì ghi trong README phần nào của đề tài luyện kỹ năng đó thay thế.</p>
<h3>✅ Yêu cầu bắt buộc</h3>
<ol>
<li><strong>Viewport:</strong> mọi trang có <code>&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;</code>; không có <code>user-scalable=no</code> hay <code>maximum-scale=1</code>.</li>
<li><strong>Mobile-first + breakpoint theo nội dung:</strong> CSS nền viết cho điện thoại; ≥ 2 khối <code>@media (min-width: …)</code> (đặt từ nhỏ đến lớn) HOẶC lưới Bootstrap 5 có <code>col-md-*</code>. Trong README, mỗi breakpoint ghi một câu: "tại bề rộng này, cái gì bị vỡ nên tôi đổi bố cục" — không chọn mốc theo tên thiết bị.</li>
<li><strong>Không tràn ngang</strong> ở 320, 360, 768, 1280px; menu dùng được ở 360px (xuống dòng hoặc thu gọn bằng navbar Bootstrap), mọi nút/liên kết chính ≥ 44×44px (mức tối thiểu của máy chấm là 24×24).</li>
<li><strong>Ảnh:</strong> <code>max-width: 100%; height: auto</code> (hoặc <code>aspect-ratio</code> + <code>object-fit</code>); mọi <code>&lt;img&gt;</code> có <code>alt</code>, <code>width</code>, <code>height</code>; ảnh banner có <code>srcset</code> + <code>sizes</code> với ≥ 2 cỡ ảnh bạn tự nén và KHÔNG <code>lazy</code>; ảnh dưới màn hình đầu có <code>loading="lazy"</code>.</li>
<li><strong>Chữ:</strong> <code>html</code> giữ 100%, cỡ chữ bằng <code>rem</code>, tiêu đề chính dùng <code>clamp()</code>; không chữ nào dưới 14px ở 360px.</li>
<li><strong>Bootstrap hoặc tự viết:</strong> ít nhất MỘT trang dựng bằng Bootstrap 5 qua CDN đúng cú pháp v5 (navbar thu gọn, lưới <code>col-12 col-md-6 col-lg-4</code>, một biểu mẫu) — hoặc một lưới tự viết tương đương. README ghi 3 dòng: vì sao chọn cách đó, cái gì được, cái gì mất.</li>
<li><strong>Đo bằng máy:</strong> <code>node 04-kiem-moc.mjs &lt;thư-mục-site&gt;</code> → mọi phép ✓ (trang dùng CDN: chạy thêm cờ <code>--co-mang</code> khi máy có Internet). Chạy Lighthouse (Mobile) cho mỗi trang chính, ghi bốn điểm trước và sau vào README, sửa ÍT NHẤT một mục Lighthouse khuyến nghị và ghi đã sửa gì.</li>
<li><strong>Thử trên thiết bị:</strong> một điện thoại thật HOẶC hai trình duyệt khác nhau (Chrome + Firefox/Edge/Safari). README có bảng "thử gì — ở đâu — thấy gì — sửa gì" (≥ 3 dòng).</li>
<li><strong>README.md</strong> cập nhật: tên đề tài, bản đồ tệp, các mục trên, 3 bẫy bạn đã gặp ở mốc này (triệu chứng → nguyên nhân → cách sửa). Commit và gắn tag <code>moc-4</code>.</li>
</ol>
<h3>⭐ Nâng cao (tuỳ chọn)</h3>
<ul>
<li>Thêm <code>integrity</code> + <code>crossorigin</code> cho mọi tệp CDN của site (thử thách 3 ở trên) và ghi trong README vì sao.</li>
<li>Dùng <code>picture</code> cho một ảnh banner có "đạo diễn nghệ thuật" (art direction): ảnh dọc cho điện thoại, ảnh ngang cho máy tính.</li>
<li>Thử viết lại một trang bằng Tailwind (khoá <code>tailwind-css</code>, xem phần liên kết bên dưới) và so sánh số dòng/độ dễ đọc với phiên bản Bootstrap.</li>
</ul>
<h3>🧭 Mốc này nghĩa là gì với từng đề tài</h3>
<table><thead><tr><th>Đề tài</th><th>Phần bạn làm ở mốc này</th></tr></thead><tbody><tr><td>Portfolio cá nhân</td><td>Lưới dự án 1 → 2 → 3 cột; ảnh dự án khung 16:9 bằng <code>object-fit</code>; ảnh chân dung có <code>srcset</code>; tên bạn ở tiêu đề dùng <code>clamp()</code></td></tr><tr><td>Trang giới thiệu CLB FPTU</td><td>Banner CLB có <code>srcset</code> và không lazy; thẻ sự kiện co giãn; lịch sinh hoạt dạng bảng cuộn ngang TRONG khung; nút đăng ký đủ lớn</td></tr><tr><td>Quán cà phê / trà sữa</td><td>Thực đơn lưới thẻ 1 → 2 → 3 cột, ảnh đồ uống cùng tỉ lệ; nút "Thêm" ≥ 44px; bảng giá cỡ lớn cuộn được trong khung</td></tr><tr><td>Landing page sản phẩm công nghệ</td><td>Bảng so sánh gói dựng bằng Bootstrap (ba cột <code>col-12 col-md-6 col-lg-4</code>); tiêu đề hero <code>clamp()</code>; nút kêu gọi hành động lớn dễ bấm</td></tr><tr><td>Blog du lịch và ẩm thực</td><td>Ảnh bài viết khung 16:9; độ rộng dòng chữ vừa đủ đọc (giới hạn bằng đơn vị <code>ch</code>); ảnh dưới màn hình lazy; menu thu gọn</td></tr><tr><td>Cổng sự kiện / hội thảo</td><td>Lịch trình dạng bảng cuộn ngang trong khung ở điện thoại; thẻ diễn giả <code>auto-fit</code>; biểu mẫu đăng ký có ô ≥ 44px</td></tr><tr><td>Đề tài tự chọn</td><td>Giữ đủ các yêu cầu chung; yêu cầu nào không hợp thì ghi trong README phần thay thế</td></tr></tbody></table>
<h3>▶️ Ví dụ tối thiểu chạy được — đề tài mẫu "Tiệm xe đạp"</h3>
<p class="note-ct">Đề tài mẫu cố ý không nằm trong danh sách gợi ý (và là cùng đề tài mẫu của các Mốc 1–3): nó cho thấy các bước đi, không phải lời giải cho đề tài của bạn. Site lời giải của lab chính là mốc 4 của đề tài này: hai trang, một trang tự viết CSS mobile-first, một trang Bootstrap. Output của bộ chấm bên dưới đã chạy THẬT trên site đó (Node.js và Chrome, trên Mac) và dán nguyên văn.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>css/style.css</code> — một tệp, viết từ điện thoại lên</div><div class="lz-nsub">nền tảng + <code>@media (min-width)</code> nhỏ trước lớn sau (nhóm A, B, D)</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>index.html</code> — ảnh đúng cách</div><div class="lz-nsub"><code>srcset</code>/<code>sizes</code> cho banner, <code>lazy</code> cho ảnh thẻ, alt/width/height (nhóm C)</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>dich-vu.html</code> — Bootstrap 5</div><div class="lz-nsub">navbar thu gọn, lưới <code>col-12 col-md-6 col-lg-4</code>, biểu mẫu <code>form-label</code>/<code>form-control</code> (nhóm E)</div></div></div></div>
<pre><code class="language-javascript">// 04-kiem-moc.mjs — bộ chấm cho MỐC DỰ ÁN 4: dùng được cho BẤT KỲ site nào (mọi tệp .html ở gốc thư mục).
// Chạy: node 04-kiem-moc.mjs &lt;thư-mục-site&gt;      ví dụ: node 04-kiem-moc.mjs loi-giai/tiem-xe
// Cần Google Chrome (biến môi trường CHROME nếu không tự tìm ra). Mặc định CHẶN mạng khi đo (kết quả không phụ thuộc Internet).
// Trang nào tải CSS từ CDN (vd Bootstrap) sẽ chỉ được chấm phần tĩnh; muốn đo cả bố cục của trang đó, chạy thêm cờ --co-mang
// khi máy bạn có Internet:   node 04-kiem-moc.mjs &lt;thư-mục-site&gt; --co-mang
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const goc = path.resolve(process.argv[2] ?? '.');
const MAC = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const WIN = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const CHROME = process.env.CHROME || (fs.existsSync(MAC) ? MAC : fs.existsSync(WIN) ? WIN : 'google-chrome');
const cacTrang = fs.readdirSync(goc).filter((f) =&gt; f.endsWith('.html')).sort();
const RONG = [320, 360, 768, 1280];
const coMang = process.argv.includes('--co-mang');

const thuoc = (tag) =&gt; Object.fromEntries([...tag.matchAll(/([a-z-]+)(?:="([^"]*)")?/g)].slice(1).map((m) =&gt; [m[1], m[2] ?? '']));
const cacThe = (h, ten) =&gt; [...h.matchAll(new RegExp('&lt;' + ten + '&#92;&#92;b[^&gt;]*&gt;', 'g'))].map((m) =&gt; ({ goc: m[0], ...thuoc(m[0]) }));

// Phần đo trong trình duyệt
const doTrong = &#96;(d, w, win) =&gt; {
  const g = (e) =&gt; win.getComputedStyle(e);
  const hien = (e) =&gt; { const r = e.getBoundingClientRect(); return r.width &gt; 0 &amp;&amp; r.height &gt; 0 &amp;&amp; g(e).visibility !== 'hidden'; };
  let nho = 1e9;
  d.body.querySelectorAll('*').forEach((e) =&gt; { if ([...e.childNodes].some((n) =&gt; n.nodeType === 3 &amp;&amp; n.textContent.trim()) &amp;&amp; hien(e)) nho = Math.min(nho, parseFloat(g(e).fontSize)); });
  const be = [...d.querySelectorAll('a, button, input, select, textarea')].filter(hien).map((e) =&gt; ({ e, r: e.getBoundingClientRect() }));
  return { rong: d.documentElement.scrollWidth, chuNho: nho,
    duoi24: be.filter(({ r }) =&gt; r.width &lt; 24 || r.height &lt; 24).length,
    duoi44: be.filter(({ r }) =&gt; r.width &lt; 44 || r.height &lt; 44).length, tong: be.length };
}&#96;;
function do_(file) {
  const url = pathToFileURL(path.join(goc, file)).href;
  const html = &#96;&lt;!DOCTYPE html&gt;&lt;html&gt;&lt;body&gt;&#36;{RONG.map((w, i) =&gt; &#96;&lt;iframe id="f&#36;{i}" src="&#36;{url}" width="&#36;{w}" height="2400" frameborder="0"&gt;&lt;/iframe&gt;&lt;br&gt;&#96;).join('')}
&lt;script&gt;const doTrong = &#36;{doTrong};
addEventListener('load', () =&gt; setTimeout(() =&gt; { const kq = &#36;{JSON.stringify(RONG)}.map((w, i) =&gt; { const f = document.getElementById('f' + i); return doTrong(f.contentDocument, w, f.contentWindow); });
document.body.innerHTML = '&lt;pre id="result"&gt;&lt;/pre&gt;'; document.getElementById('result').textContent = JSON.stringify(kq); }, 1500));&lt;/script&gt;&lt;/body&gt;&lt;/html&gt;&#96;;
  const tmp = path.join(dir, '_tmp-moc.html'); fs.writeFileSync(tmp, html);
  try {
    const dom = execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--hide-scrollbars', ...(coMang ? [] : ['--host-resolver-rules=MAP * ~NOTFOUND']), '--window-size=1400,900', '--virtual-time-budget=10000', '--dump-dom', pathToFileURL(tmp).href],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 &lt;&lt; 26 });
    const m = dom.match(/&lt;pre id="result"&gt;([&#92;s&#92;S]*?)&lt;&#92;/pre&gt;/);
    return m ? JSON.parse(m[1].replace(/&amp;quot;/g, '"').replace(/&amp;amp;/g, '&amp;')) : null;
  } finally { fs.unlinkSync(tmp); }
}

// CSS của site: gộp mọi .css cục bộ để đếm breakpoint
const css = fs.existsSync(path.join(goc, 'css')) ? fs.readdirSync(path.join(goc, 'css')).filter((f) =&gt; f.endsWith('.css')).map((f) =&gt; fs.readFileSync(path.join(goc, 'css', f), 'utf8')).join('&#92;n') : '';
const soMoc = new Set([...css.matchAll(/@media[^{]*&#92;(&#92;s*min-width:&#92;s*([^)]+)&#92;)/g)].map((m) =&gt; m[1].trim())).size;

let dat = 0, tong = 0;
for (const f of cacTrang) {
  const h = fs.readFileSync(path.join(goc, f), 'utf8');
  const dungBs = /bootstrap@5/.test(h);
  const p = [];
  const vp = cacThe(h, 'meta').find((t) =&gt; t.name === 'viewport')?.content.replace(/&#92;s/g, '') ?? '';
  p.push(['thẻ viewport đúng, không khoá zoom', /width=device-width/.test(vp) &amp;&amp; /initial-scale=1/.test(vp) &amp;&amp; !/user-scalable=(no|0)|maximum-scale=1(&#92;.0)?(,|$)/.test(vp)]);
  const imgs = cacThe(h, 'img');
  const thieuAnh = imgs.filter((i) =&gt; !/alt="[^"]{3,}"/.test(i.goc) &amp;&amp; i.alt !== '' || !i.width || !i.height);
  p.push([&#96;ảnh có alt + width + height (&#36;{imgs.length} ảnh)&#96;, thieuAnh.length === 0]);
  p.push(['có ≥ 2 breakpoint min-width (CSS riêng) hoặc dùng lưới Bootstrap 5 có col-md-*', dungBs ? /&#92;bcol-(md|lg)-&#92;d+/.test(h) &amp;&amp; /class="row&#92;b/.test(h) : soMoc &gt;= 2]);
  if (dungBs) p.push(['không còn tên lớp Bootstrap 4 (ml-*, data-toggle, form-group, no-gutters)', !/&#92;bml-(auto|&#92;d)&#92;b|&#92;bmr-(auto|&#92;d)&#92;b|data-toggle=|data-target=|&#92;bform-group&#92;b|&#92;bno-gutters&#92;b/.test(h)]);
  const docCdn = /&lt;link[^&gt;]+href="https?:|&lt;script[^&gt;]+src="https?:/.test(h);
  let o = null;
  if (docCdn &amp;&amp; !coMang) console.log(&#96;   (&#36;{f}: tải CSS/JS từ CDN — bỏ qua phần đo bằng Chrome; chạy lại với --co-mang khi có Internet)&#96;);
  else {
    const so = do_(f);
    if (!so) { console.log(&#96;&#36;{f}: KHÔNG đo được bằng Chrome&#96;); continue; }
    o = Object.fromEntries(RONG.map((w, i) =&gt; [w, so[i]]));
    p.push(['không cuộn ngang ở 320 / 360 / 768 / 1280px', RONG.every((w) =&gt; o[w].rong &lt;= w)]);
    p.push(['chữ nhỏ nhất ≥ 14px ở 360px', o[360].chuNho &gt;= 14]);
    p.push(['vùng chạm ≥ 24×24px ở 360px (mức AA của WCAG 2.2)', o[360].duoi24 === 0]);
  }
  console.log(&#96;== &#36;{f} ==&#96;);
  for (const [ten, ok] of p) { console.log(&#96;  &#36;{ok ? '✓' : '✗'} &#36;{ten}&#96;); tong++; if (ok) dat++; }
  if (o) console.log(&#96;  (gợi ý, không tính điểm: &#36;{o[360].duoi44}/&#36;{o[360].tong} mục chạm còn dưới 44×44px ở 360px)&#96;);
}
console.log(&#96;Mốc dự án 4: &#36;{dat} / &#36;{tong} phép đạt&#96;);</code></pre>
<p>Bộ chấm này khác hai bộ ở phần lab: nó chấm <strong>mọi tệp <code>.html</code> ở gốc thư mục</strong> của bất kỳ site nào, nên dùng được cho dự án của bạn. Với từng trang, nó kiểm viewport, ảnh, breakpoint, tên lớp Bootstrap 4, và — bằng Chrome — tràn ngang ở bốn bề rộng, cỡ chữ nhỏ nhất và vùng chạm. Dưới đây là kết quả trên <strong>bản khởi đầu</strong> (trước khi sửa) rồi trên <strong>bản lời giải</strong> của đề tài mẫu:</p>
<pre><code class="language-bash">node 04-kiem-moc.mjs khoi-dau/tiem-xe</code></pre>
<div class="out">   (dich-vu.html: tải CSS/JS từ CDN — bỏ qua phần đo bằng Chrome; chạy lại với --co-mang khi có Internet)
== dich-vu.html ==
  ✗ thẻ viewport đúng, không khoá zoom
  ✓ ảnh có alt + width + height (0 ảnh)
  ✗ có ≥ 2 breakpoint min-width (CSS riêng) hoặc dùng lưới Bootstrap 5 có col-md-*
  ✗ không còn tên lớp Bootstrap 4 (ml-*, data-toggle, form-group, no-gutters)
== index.html ==
  ✗ thẻ viewport đúng, không khoá zoom
  ✗ ảnh có alt + width + height (7 ảnh)
  ✓ có ≥ 2 breakpoint min-width (CSS riêng) hoặc dùng lưới Bootstrap 5 có col-md-*
  ✗ không cuộn ngang ở 320 / 360 / 768 / 1280px
  ✗ chữ nhỏ nhất ≥ 14px ở 360px
  ✗ vùng chạm ≥ 24×24px ở 360px (mức AA của WCAG 2.2)
  (gợi ý, không tính điểm: 18/18 mục chạm còn dưới 44×44px ở 360px)
Mốc dự án 4: 2 / 10 phép đạt</div>
<pre><code class="language-bash">node 04-kiem-moc.mjs loi-giai/tiem-xe
git init
git add .
git commit -m "milestone 4: responsive layout, fluid images and type, Bootstrap page"
git tag moc-4</code></pre>
<div class="out">   (dich-vu.html: tải CSS/JS từ CDN — bỏ qua phần đo bằng Chrome; chạy lại với --co-mang khi có Internet)
== dich-vu.html ==
  ✓ thẻ viewport đúng, không khoá zoom
  ✓ ảnh có alt + width + height (0 ảnh)
  ✓ có ≥ 2 breakpoint min-width (CSS riêng) hoặc dùng lưới Bootstrap 5 có col-md-*
  ✓ không còn tên lớp Bootstrap 4 (ml-*, data-toggle, form-group, no-gutters)
== index.html ==
  ✓ thẻ viewport đúng, không khoá zoom
  ✓ ảnh có alt + width + height (7 ảnh)
  ✓ có ≥ 2 breakpoint min-width (CSS riêng) hoặc dùng lưới Bootstrap 5 có col-md-*
  ✓ không cuộn ngang ở 320 / 360 / 768 / 1280px
  ✓ chữ nhỏ nhất ≥ 14px ở 360px
  ✓ vùng chạm ≥ 24×24px ở 360px (mức AA của WCAG 2.2)
  (gợi ý, không tính điểm: 0/18 mục chạm còn dưới 44×44px ở 360px)
Mốc dự án 4: 10 / 10 phép đạt</div>
<p>Hai điều cần đọc kỹ trong output. Một: dòng "bỏ qua phần đo bằng Chrome" cho <code>dich-vu.html</code> — bộ chấm chặn mạng nên không tải được Bootstrap CDN, vì vậy chỉ chấm phần tĩnh của trang đó; trên máy bạn, chạy thêm <code>--co-mang</code> để đo cả bố cục (kết quả "đo thật" này bài không in vì cần Internet). Hai: dòng "gợi ý, không tính điểm" nhắc rằng ≥ 24×24px (mức AA tối thiểu) chưa phải ≥ 44×44px dễ bấm; lab thì yêu cầu 44.</p>
<h3>💡 Gợi ý cho mốc — mở từng tầng một</h3>
<ul>
<li>Tầng 1: chạy <code>04-kiem-moc.mjs</code> trên site Mốc 3 TRƯỚC khi sửa gì; ghi số phép đạt. Điểm xuất phát này là "bằng chứng" để so sánh sau.</li>
<li>Tầng 2: sửa theo thứ tự rẻ → đắt: viewport (1 dòng) → ảnh (<code>max-width</code>, alt, width/height) → chữ (<code>rem</code>, <code>clamp</code>) → vùng chạm → breakpoint → Bootstrap. Mỗi bước chạy lại bộ chấm.</li>
<li>Tầng 3: dự án của bạn thường có nhiều trang — dựng MỘT trang cho đạt hết rồi dùng nó làm khuôn; tránh sửa năm trang song song rồi không biết điểm tụt do đâu.</li>
</ul>
<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul><li>dòng cuối của <code>node 04-kiem-moc.mjs &lt;thư-mục-site&gt;</code> là "Mốc dự án 4: n / n phép đạt" với HAI SỐ BẰNG NHAU (trang CDN đo thêm bằng <code>--co-mang</code>)</li><li>Device mode ở 360, 768, 1280px: không cuộn ngang, ảnh không méo, chạm được mọi nút</li><li>README có bảng breakpoint (lý do), bảng thử thiết bị, bốn điểm Lighthouse trước/sau và 3 bẫy</li><li>Repo có tag <code>moc-4</code></li></ul></div>
<h3>📤 Nộp bài</h3>
<ul>
<li>link repo + commit/tag của mốc này</li>
<li>ảnh chụp output <code>04-kiem-moc.mjs</code>, ba ảnh device mode (360/768/1280) và ảnh bốn điểm Lighthouse</li>
</ul>
<p>Dán link repo (và commit hoặc tag hoàn thành mốc này) vào khung nộp bài bên dưới bài này, tick các mục "Đạt khi", rồi đánh dấu mốc đã xong.</p>
<h3>🎯 Lab này luyện gì cho TE và PE</h3>
<p>Nội dung từng câu của PE (bài thực hành 120 phút) chưa được kiểm chứng, nên phần PE dưới đây là dạng việc <strong>thường gặp / nên chuẩn bị</strong>, không phải lời hứa "đề luôn có". Với TE (60 câu, 60 phút), mỗi nhóm lỗi của lab là một câu tình huống. Dưới đây là dạng câu tự viết, không phải câu đề thật:</p>
<ol>
<li><strong>Trang không có <code>&lt;meta name="viewport"&gt;</code>, mở trên điện thoại. Điều gì thường xảy ra?</strong> (A) trình duyệt dựng trang trên một khung ảo rộng hơn màn hình rồi thu nhỏ lại, nên chữ bé và media query theo bề rộng khung ảo (B) trang tự co giãn đúng cỡ màn hình (C) trình duyệt báo lỗi và không hiện trang (D) chỉ chữ bị phóng to. — <strong>A.</strong> Thẻ viewport là cách báo "hãy dùng bề rộng thật của thiết bị". B là hiểu nhầm: không có thẻ thì không có hành vi đó. Mẹo nhớ: thiếu viewport ⇒ "bản thu nhỏ của máy tính".</li>
<li><strong>Đọc mã: <code>.luoi {grid-template-columns: 1fr</code>}, rồi khối <code>@media (min-width: 900px)</code> đặt 3 cột, rồi khối <code>@media (min-width: 600px)</code> đặt 2 cột. Ở viewport 1000px có mấy cột?</strong> (A) 1 (B) 2 (C) 3 (D) lỗi cú pháp. — <strong>B.</strong> Ở 1000px cả hai khối cùng khớp, cùng độ ưu tiên, nên khối viết SAU thắng: 2 cột. Quy tắc: với mobile-first, đặt mốc nhỏ trước, mốc lớn sau. (Đây đúng là lỗi A2 của lab; bộ chấm đo ra 2 cột.)</li>
<li><strong>Ảnh <code>&lt;img src="a.png" width="1600"&gt;</code> làm trang trên điện thoại 360px bị cuộn ngang. Cách sửa gọn và đúng nhất?</strong> (A) <code>body {overflow-x: hidden</code>} (B) <code>img {max-width: 100%; height: auto</code>} (C) bỏ thẻ viewport (D) giảm cỡ chữ. — <strong>B.</strong> Ảnh được giữ trong khung chứa nó và vẫn đúng tỉ lệ. A chỉ giấu triệu chứng và cắt mất nội dung; C làm tệ hơn.</li>
<li><strong><code>h1 {font-size: clamp(1.75rem, 1.2rem + 2.8vw, 3.5rem)</code>} ở viewport 360px cho cỡ chữ xấp xỉ bao nhiêu (1rem = 16px)?</strong> (A) 28px (B) khoảng 29px (C) 56px (D) 19px. — <strong>B.</strong> Giá trị ưa thích = 1,2×16 + 2,8% × 360 = 19,2 + 10,08 = 29,28px; nó nằm giữa 28px (nhỏ nhất) và 56px (lớn nhất) nên được giữ nguyên. A là mức nhỏ nhất, chưa tới; C là mức lớn nhất, chỉ đạt ở màn rất rộng (xem bảng ở phần lời giải).</li>
<li><strong>Bootstrap 5: <code>&lt;div class="col-12 col-md-6 col-lg-4"&gt;</code> ở màn rộng 800px thì một hàng có mấy cột như thế?</strong> (A) 1 (B) 2 (C) 3 (D) 4. — <strong>B.</strong> 800px ≥ 768px (md) và &lt; 992px (lg), nên <code>col-md-6</code> có hiệu lực: 6/12 = hai cột một hàng. <code>col-12</code> áp cho màn dưới 768px (1 cột); <code>col-lg-4</code> (3 cột) chỉ từ 992px. Mốc Bootstrap 5: sm 576, md 768, lg 992, xl 1200, xxl 1400.</li>
</ol>
<p><strong>PE (dạng việc thường gặp, chưa kiểm chứng đề thật).</strong> Cho một trang có sẵn lỗi — thiếu viewport, ảnh tràn, chữ nhỏ, cột không xuống dòng — và yêu cầu: "trên màn 360px không cuộn ngang, ảnh đúng tỉ lệ, các nút bấm được". Cách làm gọn: (1) mở device mode 360px và nhìn; (2) dán đoạn Console liệt kê phần tử thò ra; (3) sửa theo thứ tự rẻ → đắt như ở lab; (4) trước khi nộp, kiểm lại Console không dòng đỏ, ba bề rộng 360/768/1280 và các đường dẫn ảnh. <strong>Bẫy hay sai:</strong> sửa CSS nhưng quên thẻ viewport; viết khối <code>min-width</code> theo thứ tự ngược; chữa tràn bằng <code>overflow-x: hidden</code>; gắn <code>lazy</code> cho ảnh banner. Chuẩn bị đầy đủ hơn ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d6-2-on-pe">bài T.2</a> và bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-final-exam-pe">PE — Thi thực hành</a>; ôn kiến thức chương này bằng <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-7-quiz">bài 4.7</a>; thi thử ở <a href="/exam?course=WED201c">Phòng thi WED201c</a>.</p>
<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Bạn nhận <strong>ticket</strong> có "các bước tái hiện, kết quả thực tế, kết quả mong đợi" — đúng như bảng "Người dùng nói" ở đầu bài. Với lỗi responsive, ticket tốt ghi <strong>bề rộng màn, thiết bị/trình duyệt và ảnh chụp</strong>; thiếu thì hỏi lại chứ đừng đoán.</li>
<li>Nhóm thường chốt <strong>bảng breakpoint và ma trận thiết bị</strong> từ số liệu người dùng thật cùng với thiết kế (Figma) — breakpoint là quyết định chung, không phải mỗi người một mốc. Ở đồ án nhóm SWP391, hãy thống nhất bảng đó ngay từ đầu để mỗi người không tự viết một bộ <code>@media</code> khác nhau.</li>
<li>Kiểm tra tự động: Lighthouse chạy trong CI với "ngân sách hiệu năng" (bài 4.5), và các bộ test giao diện (Playwright, Cypress) chạy cùng một kịch bản ở nhiều bề rộng. Bộ chấm trình duyệt của lab là phiên bản mini của ý đó: mở trang ở nhiều bề rộng và <strong>đo bằng DOM</strong>.</li>
<li><strong>Code review</strong> thường dừng lại ở: ảnh thiếu <code>alt</code>/<code>width</code>/<code>height</code>; <code>px</code> cứng cho chữ; <code>overflow-x: hidden</code> che lỗi; tên lớp Bootstrap lẫn phiên bản; thẻ CDN không có <code>integrity</code>. Linter (công cụ soi mã tự động, ví dụ stylelint cho CSS) bắt được một phần; phần còn lại là con mắt người và thiết bị thật.</li>
<li>Mã bên thứ ba là cánh cửa: bài 4.5 đã kể vụ polyfill.io (2024) — một script nhúng từ tên miền ngoài bị chèn mã độc sau khi đổi chủ. Vì vậy thử thách 3 của lab (SRI) không phải "thêm cho đẹp": nó là thói quen của người nhúng CDN.</li>
<li>Mỗi nhóm lỗi một <strong>commit nhỏ</strong> để <code>git log</code> đọc như nhật ký, và để khi một lần sửa làm tụt điểm khác, bạn quay lại đúng bước.</li>
</ul>
<div class="note-ct"><p>Trang <strong>cuongthai.com</strong> có phần giao diện chạy bằng Next.js (React) sau nginx. Với một site như vậy, "responsive đúng" là việc thường xuyên, không làm một lần: mỗi trang mới đều qua cùng vòng đo → sửa → đo lại, và Lighthouse trên điện thoại là một bước trước khi đưa lên.</p></div>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Mobile-first là gì, vì sao hay dùng <code>min-width</code>?"</strong> — Viết CSS nền cho màn nhỏ nhất, rồi dùng <code>@media (min-width: …)</code> để THÊM bố cục khi màn rộng ra. Điện thoại không phải "gỡ" bớt các luật của màn lớn, và các luật chồng lên nhau theo hướng "thêm" nên dễ đọc; thứ tự khối nhỏ trước, lớn sau là bắt buộc vì cùng độ ưu tiên thì luật sau thắng.</li>
<li><strong>"Trang bị cuộn ngang trên điện thoại. Bạn làm gì?"</strong> — Không giấu bằng <code>overflow-x: hidden</code>. Tìm phần tử thò ra (device mode, đoạn Console so <code>getBoundingClientRect().right</code> với <code>innerWidth</code>), thường là ảnh/bảng/ô nhập có bề rộng cố định; sửa bằng <code>max-width: 100%</code>, bọc bảng trong khung <code>overflow-x: auto</code>, đổi bề rộng cứng thành tương đối; rồi đo lại ở 320px.</li>
<li><strong>"Khi nào <code>srcset</code>, khi nào <code>&lt;picture&gt;</code>, khi nào <code>lazy</code>?"</strong> — <code>srcset</code>+<code>sizes</code>: cùng một ảnh nhưng nhiều độ phân giải, để trình duyệt chọn tệp nhẹ nhất đủ nét. <code>&lt;picture&gt;</code>: cần ảnh KHÁC nhau (cắt khác, định dạng khác) theo điều kiện. <code>lazy</code>: cho ảnh dưới màn hình đầu; KHÔNG cho ảnh banner đầu trang vì nó thường là phần tử lớn nhất người dùng chờ.</li>
</ul>
<h3>Liên kết với khoá khác</h3>
<ul>
<li>Phần nền responsive (viewport, media query, Flexbox/Grid) bạn đã gặp ở web-foundations bài <a href="/courses/web-foundations/learn?lessonSlug=wf-3-5-responsive">3.5 — Thiết kế responsive</a>; ở đây bạn đi sâu theo môn WED201c và theo dạng đề thi, kèm bộ chấm tự động. Thấy phần dựng bố cục còn lung lay: xem lại <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">bài 4.2</a>.</li>
<li>Muốn học sâu vì sao tràn ngang/reflow xảy ra và cách trình duyệt vẽ trang: web-foundations bài <a href="/courses/web-foundations/learn?lessonSlug=wf-15-1-rendering-pipeline">15.1 — Từ HTML tới điểm ảnh</a>, đo hiệu năng ở bài <a href="/courses/web-foundations/learn?lessonSlug=wf-14-4-performance">14.4 — Đo hiệu năng</a>; trong môn này là <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-2-trinh-duyet-ve">bài A.2</a> và <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-4-seo-hieu-nang">bài A.4 (Core Web Vitals)</a>.</li>
<li>Muốn thử cách "utility-first" thay Bootstrap: khoá <a href="/courses/tailwind-css">Tailwind CSS</a>. Học sau môn này: <a href="/academy/courses/front-end-web-development-with-react">FER202 — Front-End Web Development with React</a>.</li>
<li>Bài kế tiếp: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-7-quiz">Kiểm tra chương 4 (bài 4.7)</a>, rồi chương 5 bắt đầu bằng <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-2-pha-thiet-ke">pha thiết kế (bài 5.2)</a> — nơi bạn chốt bảng breakpoint ngay từ bản vẽ.</li>
</ul>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Mở thư mục site của dự án (Mốc 3) trong Terminal. Chạy <code>node 04-kiem-moc.mjs &lt;thư-mục-site&gt;</code> và ghi lại số phép đạt.</li><li>Chọn đúng MỘT dòng ✗ rẻ nhất (thường là viewport hoặc alt/width/height). Mở DevTools ở 360px để thấy lý do trước khi sửa.</li><li>Sửa, chạy lại bộ chấm, rồi commit với thông điệp nói rõ sửa gì.</li><li>Viết vào README đúng ba dòng: triệu chứng → nguyên nhân → cách sửa, bằng lời của bạn.</li></ol><p><strong>Đạt khi:</strong> số phép đạt của <code>04-kiem-moc.mjs</code> tăng ít nhất 1 so với lần chạy đầu, và ba dòng README nói đúng khái niệm (không viết "sửa cho hết lỗi").</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">viewport (khung nhìn)</span><span class="v">Vùng trang mà trình duyệt dùng để dựng bố cục; thẻ <code>&lt;meta name="viewport"&gt;</code> bảo nó dùng bề rộng thật của thiết bị.</span></div><div class="kv"><span class="k">breakpoint (điểm gãy bố cục)</span><span class="v">Bề rộng tại đó bố cục đổi; chọn theo chỗ nội dung bị vỡ, không theo tên thiết bị.</span></div><div class="kv"><span class="k">mobile-first (viết cho điện thoại trước)</span><span class="v">CSS nền cho màn nhỏ, rồi thêm <code>min-width</code> cho màn lớn.</span></div><div class="kv"><span class="k">horizontal overflow (tràn ngang)</span><span class="v">Nội dung rộng hơn khung nhìn nên xuất hiện thanh cuộn ngang; tìm bằng <code>getBoundingClientRect()</code>.</span></div><div class="kv"><span class="k">srcset / sizes (danh sách ảnh ứng viên / chỗ ảnh chiếm)</span><span class="v">Cho trình duyệt nhiều tệp ảnh và chỗ ảnh sẽ chiếm để nó chọn tệp vừa đủ nét, nhẹ nhất.</span></div><div class="kv"><span class="k">lazy loading (tải lười)</span><span class="v"><code>loading="lazy"</code>: ảnh chỉ tải khi sắp cuộn tới; không dùng cho ảnh banner đầu trang.</span></div><div class="kv"><span class="k">touch target (vùng chạm)</span><span class="v">Hộp mà ngón tay bấm trúng; WCAG 2.2 tối thiểu 24×24px (AA), mức dễ bấm là 44×44px.</span></div><div class="kv"><span class="k">headless browser (trình duyệt không giao diện)</span><span class="v">Chrome chạy không cửa sổ để bộ chấm tự động mở trang và đo DOM.</span></div></div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>Responsive hỏng vì <strong>nhiều lỗi nền tảng nhỏ</strong> (viewport, đơn vị, ảnh, vùng chạm), không chỉ vì thiếu media query — hãy đo trước rồi chọn công cụ.</li>
<li>Mobile-first: khối <code>min-width</code> nhỏ trước, lớn sau; thứ tự sai thì luật nhỏ đè luật lớn.</li>
<li>Tràn ngang tìm bằng đo (<code>getBoundingClientRect</code>) và sửa tận gốc (<code>max-width: 100%</code>, khung cuộn riêng cho bảng) — không giấu bằng <code>overflow-x: hidden</code>.</li>
<li>Ảnh: đúng tỉ lệ (<code>object-fit</code>/<code>aspect-ratio</code>), đúng cỡ (<code>srcset</code>+<code>sizes</code>), đúng lúc (<code>lazy</code> cho ảnh dưới, KHÔNG cho banner), đủ <code>alt</code>/<code>width</code>/<code>height</code>.</li>
<li>Bootstrap 5 cần đúng cú pháp v5 (<code>ms-auto</code>, <code>data-bs-toggle</code>, <code>row</code> + <code>col-12 col-md-6 col-lg-4</code>) và tệp JavaScript; kiểm tĩnh bằng bộ chấm chữ, kiểm động bằng trình duyệt.</li>
<li>Vòng làm việc: đo → tìm nguyên nhân → sửa MỘT chỗ → đo lại; mỗi nhóm lỗi một commit, và điểm máy chỉ là cửa kiểm — còn phải nhìn bằng mắt và thiết bị thật.</li>
</ul>
<a class="link-card" href="https://www.coursera.org/learn/responsivedesign" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera — Advanced Styling with Responsive Design (MOOC 4)</span><span class="lc-sub">Khoá học chính thức mà bài lab này ứng với; xem lại video của Module 1–4 khi kẹt.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Responsive_design" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — Responsive design</span><span class="lc-sub">Bài tổng hợp của MDN về viewport, media query, ảnh và chữ linh hoạt.</span></span>
</a>
<a class="link-card" href="https://getbootstrap.com/docs/5.3/layout/grid/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Bootstrap 5.3 — Grid system</span><span class="lc-sub">Tài liệu chính thức của lưới <code>container</code>/<code>row</code>/<code>col-*</code> dùng trong nhóm E.</span></span>
</a>
<a class="link-card" href="https://web.dev/articles/accessible-tap-targets" target="_blank" rel="noopener">
  <span class="lc-ico">👆</span>
  <span class="lc-body"><span class="lc-title">web.dev — Accessible tap targets</span><span class="lc-sub">Vì sao vùng chạm cần đủ lớn và cách đo — nền của nhóm F.</span></span>
</a>
<a class="link-card" href="https://web.dev/articles/browser-level-image-lazy-loading" target="_blank" rel="noopener">
  <span class="lc-ico">🖼</span>
  <span class="lc-body"><span class="lc-title">web.dev — Browser-level image lazy loading</span><span class="lc-sub">Cách dùng <code>loading="lazy"</code> đúng chỗ và những bẫy cần tránh.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.7 — Chapter 4 quiz|||4.7 — Kiểm tra Chương 4",
      slug: "wed201c-d4-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống ôn chương 4 (viewport, media query, ảnh và chữ linh hoạt, Bootstrap 5, kiểm thử), kèm mã Node và đo Chrome để tự kiểm đáp án.",
      content: `
<div class="ml-en">
<span class="eyebrow">WED201c · Chapter 4 · Lesson 4.7 · Quiz · MOOC 4 – Modules 1–4, sessions 8–9</span>
<h2>Chapter 4 quiz: eight questions to see which responsive design has stuck and which has not</h2>
<p class="lead">Eight scenario questions covering the four teaching lessons of chapter 4 (4.2 to 4.5), two per lesson and in lesson order. Answer from memory first. Then check yourself in two ways: run a Node file that computes the answers, and let Chrome measure the pages so the browser itself answers you.</p>
<p>The questions live in the quiz part of the system; this page is the "preparation room" and the "answer-checking room". It matches MOOC 4 (Advanced Styling with Responsive Design), sessions 8–9 on FLM, and is the review of chapter 4. It teaches nothing new: the questions only use what lessons 4.2–4.5 taught. Lesson 4.6 is the lab and the project milestone; you can do it before or after this quiz.</p>
<h3>Self-check before you start</h3>
<p>If you can nod to all six lines, go ahead. For any line you are unsure about, reopen the matching lesson for about ten minutes.</p>
<ul>
<li>I can write the viewport tag from memory and I know what happens on a phone without it (lesson 4.2). </li>
<li>I know that <code>min-width</code> means "this wide or wider", and that when two rules are equally strong the one written <strong>later</strong> wins (lesson 4.2).</li>
<li>I can say how <code>srcset</code> picks a file (slot width times the device pixel ratio, DPR = real pixels per CSS pixel) and what the three values of <code>clamp()</code> do (lesson 4.3).</li>
<li>I can read <code>col-12 col-md-6 col-lg-4</code> at any width, and I know the Bootstrap 4 names that no longer work in Bootstrap 5 (lesson 4.4).</li>
<li>I can find the cause of sideways scrolling and fix it without hiding content (lesson 4.5).</li>
<li>I know a Lighthouse score is a hint, not proof, and that accessibility also needs a manual check (lesson 4.5).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — the most-missed question: question 2 (a media query does not make a rule stronger).</strong> Many people read <code>min-width: 768px</code> as "from 768px this rule wins". Wrong: inside the media block the rule has the same strength as outside, so a base rule written <em>after</em> the block overrides it. Measured in Chrome: such a block never fires. How to avoid it: write the base rule first, the <code>@media</code> blocks after it, from smaller to larger breakpoints.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — the question that surprises people: question 3 (the DPR is forgotten).</strong> A phone 390 CSS pixels wide with DPR 3 has 1170 real pixels across, so it needs the 1600w file, not the 400w one. How to avoid it: always multiply the width of the slot by the DPR before choosing a file.</p></div>
<h3>Chapter 4 in one picture</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Lesson 4.2</span><span class="lz-t">Viewport and media queries</span><span class="lz-d">Tag spelling, rule order, mobile-first → questions 1, 2</span></div><div class="lz-step"><span class="lz-k">Lesson 4.3</span><span class="lz-t">Flexible images and text</span><span class="lz-d">srcset, DPR, clamp() → questions 3, 4</span></div><div class="lz-step"><span class="lz-k">Lesson 4.4</span><span class="lz-t">Bootstrap 5</span><span class="lz-d">Grid breakpoints, renamed classes → questions 5, 6</span></div><div class="lz-step"><span class="lz-k">Lesson 4.5</span><span class="lz-t">Testing and audits</span><span class="lz-d">Overflow, Lighthouse → questions 7, 8</span></div></div>
<h3>When a question is wrong, where to go back</h3>
<table><thead><tr><th>Question</th><th>Topic</th><th>Reopen</th><th>Sign that you remember it wrongly</th></tr></thead><tbody>
<tr><td>1</td><td>Viewport tag spelling</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">Lesson 4.2</a></td><td>You think any meta tag with "view" in it works</td></tr>
<tr><td>2</td><td>Rule order and @media</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">Lesson 4.2</a></td><td>You think @media makes a rule stronger</td></tr>
<tr><td>3</td><td>srcset and DPR</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">Lesson 4.3</a></td><td>You compare file width with CSS pixels and forget the DPR</td></tr>
<tr><td>4</td><td>clamp() maximum</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">Lesson 4.3</a></td><td>You forget the third value caps the result</td></tr>
<tr><td>5</td><td>Bootstrap grid breakpoints</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-4-bootstrap">Lesson 4.4</a></td><td>You apply col-lg-* before the screen reaches lg</td></tr>
<tr><td>6</td><td>Bootstrap 4 to 5 renames</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-4-bootstrap">Lesson 4.4</a></td><td>You copy old tutorials without checking the version</td></tr>
<tr><td>7</td><td>Horizontal overflow</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-5-thu-nghiem-kiem-tra">Lesson 4.5</a></td><td>You hide the overflow instead of fixing its cause</td></tr>
<tr><td>8</td><td>Lighthouse accessibility score</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-5-thu-nghiem-kiem-tra">Lesson 4.5</a></td><td>You treat 100 as proof of accessibility</td></tr>
</tbody></table>
<h3>Check the answers yourself with Node</h3>
<p>Questions 1, 3, 4, 5, 6 and 8 each have a small piece of JavaScript that computes the answer. After running it you no longer have to trust the explanation, because the machine has answered. Save the code as <code>01-kiem-dap-an.mjs</code> and run <code>node 01-kiem-dap-an.mjs</code>. Note for English readers: the output labels are written in Vietnamese without accents on purpose, so the output matches the saved <code>.txt</code> file. "Cau N" means question N; "SAI" is wrong; "DUNG" is right; "can" is need; "rong" is width; "moi o chiem" is each cell takes; "o tren mot hang" is cells per row; "tim thay" is found; "may chay" is machine; "nguoi doc" is human reader; "thieu alt" is missing alt; "vo nghia" is meaningless; "co nghia" is meaningful.</p>
<pre><code class="language-javascript">// Self-check the answers of quiz 4.7 with Node (no browser needed): questions 1, 3, 4, 5, 6, 8.
// Questions 2, 3, 4, 7 are also MEASURED for real in Chrome by 10-do-chrome.mjs.

// ---- Question 1: is the viewport tag written correctly? (check the name and the spelling of the content) ----
function kiemViewport(tag) {
  const ten = /name="([^"]*)"/.exec(tag)?.[1];
  const nd = /content="([^"]*)"/.exec(tag)?.[1] ?? '';
  const loi = [];
  if (ten !== 'viewport') loi.push(&#96;name="&#36;{ten}" khong phai "viewport" -&gt; trinh duyet bo qua the&#96;);
  if (!/(^|,&#92;s*)width=device-width(,|$)/.test(nd)) loi.push('thieu width=device-width');
  return loi.length ? 'SAI: ' + loi.join('; ') : 'DUNG';
}
for (const t of [
  '&lt;meta name="viewpoint" content="width=device-width, initial-scale=1"&gt;',
  '&lt;meta name="viewport" content="width=device_width, initial-scale=1"&gt;',
  '&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;',
]) console.log('Cau 1 -', kiemViewport(t).padEnd(75), '|', t);

// ---- Question 3: how does the browser pick a srcset file? Model: need = slot width x DPR, take the smallest file &gt;= need ----
function chonSrcset(ds, slotCss, dpr) {
  const can = slotCss * dpr;
  const du = ds.filter((s) =&gt; s.w &gt;= can).sort((a, b) =&gt; a.w - b.w);
  return { can, tep: (du[0] ?? ds.at(-1)).ten };
}
const ds = [{ ten: 'anh-400.png', w: 400 }, { ten: 'anh-800.png', w: 800 }, { ten: 'anh-1600.png', w: 1600 }];
for (const [slot, dpr] of [[390, 1], [390, 2], [390, 3]]) {
  const r = chonSrcset(ds, slot, dpr);
  console.log(&#96;Cau 3 - slot &#36;{slot}px, DPR &#36;{dpr}: can &#36;{r.can}px -&gt; &#36;{r.tep}&#96;);
}

// ---- Question 4: clamp(min, ideal, max) = max(min, min(ideal, max)) ----
const clamp = (lo, x, hi) =&gt; Math.max(lo, Math.min(x, hi));
for (const w of [320, 600, 800, 1000, 1280]) {
  const ideal = 0.025 * w + 8; // 2.5vw + 0.5rem, 1rem = 16px
  console.log(&#96;Cau 4 - rong &#36;{String(w).padStart(4)}: ideal &#36;{String(ideal).padStart(5)}px -&gt; font-size &#36;{clamp(16, ideal, 32)}px&#96;);
}

// ---- Question 5: Bootstrap 5 grid, classes col-12 col-md-6 col-lg-4 at width w ----
const mocBs = [['xxl', 1400], ['xl', 1200], ['lg', 992], ['md', 768], ['sm', 576]];
const lop = { '': 12, md: 6, lg: 4 }; // col-12 col-md-6 col-lg-4  (col-12 is the smallest level)
function cotBs(w) {
  let nho = 12;
  for (const [ten, min] of [...mocBs].reverse()) if (w &gt;= min &amp;&amp; ten in lop) nho = lop[ten];
  return nho;
}
for (const w of [575, 576, 767, 768, 800, 991, 992, 1200]) {
  const c = cotBs(w);
  console.log(&#96;Cau 5 - rong &#36;{String(w).padStart(4)}: moi o chiem &#36;{String(c).padStart(2)}/12 -&gt; &#36;{12 / c} o tren mot hang&#96;);
}

// ---- Question 6: scan for leftover Bootstrap 4 code when using Bootstrap 5 ----
const doiTenV5 = { 'data-toggle': 'data-bs-toggle', 'data-target': 'data-bs-target', 'ml-': 'ms-', 'mr-': 'me-', 'no-gutters': 'g-0', 'sr-only': 'visually-hidden', 'form-group': '(bo; dung mb-3)' };
const mau = '&lt;button class="navbar-toggler ml-auto" data-toggle="collapse" data-target="#menu"&gt;Menu&lt;/button&gt;';
for (const [cu, moi] of Object.entries(doiTenV5)) if (mau.includes(cu)) console.log(&#96;Cau 6 - tim thay "&#36;{cu}" (Bootstrap 4) -&gt; Bootstrap 5 dung "&#36;{moi}"&#96;);

// ---- Question 8: a tiny audit — the tool only sees "has alt", it does not understand meaning ----
const trang = '&lt;img src="a.png" alt="anh"&gt;&lt;img src="b.png" alt="Dev-team SWP391 ngoi trong phong lab"&gt;&lt;img src="c.png"&gt;';
for (const m of trang.matchAll(/&lt;img [^&gt;]*&gt;/g)) {
  const alt = /alt="([^"]*)"/.exec(m[0])?.[1];
  const maySo = alt === undefined ? 'LOI (thieu alt)' : 'dat (co alt)';
  const nguoi = alt === undefined ? 'thieu alt' : /^(anh|image|img|hinh)$/i.test(alt) ? 'alt vo nghia' : 'alt co nghia';
  console.log(&#96;Cau 8 - &#36;{m[0].slice(0, 28).padEnd(28)} may chay: &#36;{maySo.padEnd(16)} | nguoi doc: &#36;{nguoi}&#96;);
}</code></pre>
<div class="out">Cau 1 - SAI: name="viewpoint" khong phai "viewport" -&gt; trinh duyet bo qua the       | &lt;meta name="viewpoint" content="width=device-width, initial-scale=1"&gt;
Cau 1 - SAI: thieu width=device-width                                               | &lt;meta name="viewport" content="width=device_width, initial-scale=1"&gt;
Cau 1 - DUNG                                                                        | &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
Cau 3 - slot 390px, DPR 1: can 390px -&gt; anh-400.png
Cau 3 - slot 390px, DPR 2: can 780px -&gt; anh-800.png
Cau 3 - slot 390px, DPR 3: can 1170px -&gt; anh-1600.png
Cau 4 - rong  320: ideal    16px -&gt; font-size 16px
Cau 4 - rong  600: ideal    23px -&gt; font-size 23px
Cau 4 - rong  800: ideal    28px -&gt; font-size 28px
Cau 4 - rong 1000: ideal    33px -&gt; font-size 32px
Cau 4 - rong 1280: ideal    40px -&gt; font-size 32px
Cau 5 - rong  575: moi o chiem 12/12 -&gt; 1 o tren mot hang
Cau 5 - rong  576: moi o chiem 12/12 -&gt; 1 o tren mot hang
Cau 5 - rong  767: moi o chiem 12/12 -&gt; 1 o tren mot hang
Cau 5 - rong  768: moi o chiem  6/12 -&gt; 2 o tren mot hang
Cau 5 - rong  800: moi o chiem  6/12 -&gt; 2 o tren mot hang
Cau 5 - rong  991: moi o chiem  6/12 -&gt; 2 o tren mot hang
Cau 5 - rong  992: moi o chiem  4/12 -&gt; 3 o tren mot hang
Cau 5 - rong 1200: moi o chiem  4/12 -&gt; 3 o tren mot hang
Cau 6 - tim thay "data-toggle" (Bootstrap 4) -&gt; Bootstrap 5 dung "data-bs-toggle"
Cau 6 - tim thay "data-target" (Bootstrap 4) -&gt; Bootstrap 5 dung "data-bs-target"
Cau 6 - tim thay "ml-" (Bootstrap 4) -&gt; Bootstrap 5 dung "ms-"
Cau 8 - &lt;img src="a.png" alt="anh"&gt;  may chay: dat (co alt)     | nguoi doc: alt vo nghia
Cau 8 - &lt;img src="b.png" alt="Dev-te may chay: dat (co alt)     | nguoi doc: alt co nghia
Cau 8 - &lt;img src="c.png"&gt;            may chay: LOI (thieu alt)  | nguoi doc: thieu alt</div>
<p>Reading the output: question 1 flags the misspelled name and passes only the correct tag; question 3 needs 1170 pixels at DPR 3, so it picks the 1600w file; question 4 gives 33px as the middle value but caps it to 32px at 1000px; question 5 switches from 12/12 to 6/12 at 768 and to 4/12 at 992; question 6 finds three Bootstrap 4 leftovers; question 8 shows alt="anh" passing the machine check but meaningless to a person.</p>
<h3>See it in Chrome: four pages answer four questions</h3>
<p>Questions 2, 3, 4 and 7 are about layout, so a browser should answer them. Save the four pages below (02-media.html, 03-srcset.html, 04-clamp.html, 05-tran-ngang.html) in one folder, together with three pictures named anh-400.png, anh-800.png and anh-1600.png (any pictures that are 400, 800 and 1600 pixels wide) and open the pages in Chrome. Then follow the steps. The printed output below comes from an extra measuring script, <code>10-do-chrome.mjs</code>, which opens each page inside frames of fixed widths with headless Chrome (Chrome without a window); you do not need to type it, DevTools gives you the same numbers.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Question 2 — open 02-media.html, press F12, then Ctrl+Shift+M (Cmd+Shift+M on Mac)</div><div class="lz-nsub">Device mode: drag the width from 599 to 600 and 768. Block A turns from red to blue at 600, block C halves at 768, block B never changes. In the Elements tab, select block B and look at the Styles pane: the rule with width: 50% is crossed out.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Question 3 — open 03-srcset.html, device mode, choose a phone and DPR 3</div><div class="lz-nsub">Reload, then open the Network tab (Img filter). Only one of the three files downloads. Change DPR to 1 and reload to see a smaller file. (The standard lets the browser choose, so on a slow connection Chrome may pick differently from the table.)</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Question 4 — open 04-clamp.html and drag the width</div><div class="lz-nsub">Select the h1 and open the Computed tab: font-size reads 16px at 320, 23px at 600 and stays at 32px from about 960px upward.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Question 7 — open 05-tran-ngang.html at 360px</div><div class="lz-nsub">A sideways scrollbar appears for the whole page. In the Console tab type <code>document.documentElement.scrollWidth</code> and you get a number bigger than <code>innerWidth</code>. Delete the first block in the Elements tab and the page stops scrolling sideways; the second table scrolls inside its own box.</div></div></div>
</div>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;Câu 2 — ranh giới 600px và thứ tự khối&lt;/title&gt;
&lt;style&gt;
  body { font-family: system-ui, sans-serif; margin: 0; padding: 1rem; }
  .a, .b { padding: .5rem; margin: .5rem 0; color: #fff; }
  /* Pair A: two blocks that meet exactly at 600px */
  .a { background: gray; }
  @media (max-width: 600px) { .a { background: red; } }
  @media (min-width: 600px) { .a { background: blue; } }
  /* Pair B: the @media block is written BEFORE the base rule (wrong order) */
  @media (min-width: 768px) { .b { width: 50%; } }
  .b { width: 100%; box-sizing: border-box; background: green; }
  /* Pair C: right order — base rule first, @media after */
  .c { width: 100%; box-sizing: border-box; background: teal; color: #fff; padding: .5rem; margin: .5rem 0; }
  @media (min-width: 768px) { .c { width: 50%; } }
&lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;div class="a"&gt;A: đỏ ≤ 600px, xanh dương ≥ 600px&lt;/div&gt;
&lt;div class="b"&gt;B: mong đợi 50% từ 768px trở lên (khối @media viết trước)&lt;/div&gt;
&lt;div class="c"&gt;C: 50% từ 768px trở lên (khối @media viết sau)&lt;/div&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;Câu 3 — srcset và sizes&lt;/title&gt;
&lt;style&gt;body{margin:0}img{max-width:100%;height:auto;display:block}&lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;img id="hero" src="anh-400.png" width="800" height="500"
     srcset="anh-400.png 400w, anh-800.png 800w, anh-1600.png 1600w"
     sizes="100vw" alt="Ảnh thử"&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;Câu 4 — clamp()&lt;/title&gt;
&lt;style&gt;
  body { margin: 0; font-family: system-ui, sans-serif; }
  h1 { font-size: clamp(1rem, 2.5vw + 0.5rem, 2rem); margin: 0; }
&lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;h1&gt;Tiêu đề co giãn&lt;/h1&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;Câu 7 — tràn ngang&lt;/title&gt;
&lt;style&gt;
  body { margin: 0; font-family: system-ui, sans-serif; }
  table { border-collapse: collapse; width: 600px; }
  td, th { border: 1px solid #999; padding: .4rem; }
  .cuon { overflow-x: auto; }
&lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;h2&gt;Bảng điểm&lt;/h2&gt;
&lt;!-- Broken version: the 600px table sits straight in the page --&gt;
&lt;div id="loi"&gt;
  &lt;table&gt;&lt;tr&gt;&lt;th&gt;Môn&lt;/th&gt;&lt;th&gt;Buổi 1&lt;/th&gt;&lt;th&gt;Buổi 2&lt;/th&gt;&lt;th&gt;Buổi 3&lt;/th&gt;&lt;/tr&gt;&lt;tr&gt;&lt;td&gt;WED201c&lt;/td&gt;&lt;td&gt;8&lt;/td&gt;&lt;td&gt;9&lt;/td&gt;&lt;td&gt;10&lt;/td&gt;&lt;/tr&gt;&lt;/table&gt;
&lt;/div&gt;
&lt;!-- Fixed version: wrap the table in a scrolling box --&gt;
&lt;div id="sua" class="cuon"&gt;
  &lt;table&gt;&lt;tr&gt;&lt;th&gt;Môn&lt;/th&gt;&lt;th&gt;Buổi 1&lt;/th&gt;&lt;th&gt;Buổi 2&lt;/th&gt;&lt;th&gt;Buổi 3&lt;/th&gt;&lt;/tr&gt;&lt;tr&gt;&lt;td&gt;WED201c&lt;/td&gt;&lt;td&gt;8&lt;/td&gt;&lt;td&gt;9&lt;/td&gt;&lt;td&gt;10&lt;/td&gt;&lt;/tr&gt;&lt;/table&gt;
&lt;/div&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<div class="out">## Câu 2 — 02-media.html: màu khối A; bề rộng khối B và C (% vùng nội dung) theo bề rộng khung
rộng  599 | A: ĐỎ         | B (@media viết trước) rộng 100% | C (@media viết sau) rộng 100%
rộng  600 | A: XANH DƯƠNG | B (@media viết trước) rộng 100% | C (@media viết sau) rộng 100%
rộng  601 | A: XANH DƯƠNG | B (@media viết trước) rộng 100% | C (@media viết sau) rộng 100%
rộng  767 | A: XANH DƯƠNG | B (@media viết trước) rộng 100% | C (@media viết sau) rộng 100%
rộng  768 | A: XANH DƯƠNG | B (@media viết trước) rộng 100% | C (@media viết sau) rộng 50%
rộng 1000 | A: XANH DƯƠNG | B (@media viết trước) rộng 100% | C (@media viết sau) rộng 50%

## Câu 4 — 04-clamp.html: font-size của h1 = clamp(1rem, 2.5vw + 0.5rem, 2rem), gốc 16px
rộng  320 | font-size 16px
rộng  600 | font-size 23px
rộng  800 | font-size 28px
rộng 1000 | font-size 32px
rộng 1280 | font-size 32px

## Câu 7 — 05-tran-ngang.html ở khung 360px: trang có cuộn ngang không?
bảng trần   | trang rộng 600px / khung nhìn 360px -&gt; CUỘN NGANG TOÀN TRANG | bảng 600px
bảng có khung cuộn | trang rộng 360px / khung nhìn 360px -&gt; không cuộn ngang trang | bảng 600px</div>
<p>Reading the output: at 599px block A is red, at 600px it is already blue (both conditions match and the later one wins); block B stays at 100% at every width while block C halves from 768px; the heading goes 16, 23, 28, 32, 32; the bare table makes the page 600px wide inside a 360px window while the wrapped table does not.</p>
<p>Question 3 needs a phone-like screen with DPR 3. Run <code>node 10-do-chrome.mjs dpr3</code>:</p>
<div class="out">## Câu 3 — 03-srcset.html: màn 390 CSS px, tỉ lệ điểm ảnh (DPR) 3, sizes="100vw"
cần ≈ 390 x 3 = 1170 px chiều ngang. Ảnh có sẵn: 400w, 800w, 1600w
devicePixelRatio = 3 | Chrome chọn: anh-1600.png</div>
<div class="callout warn"><p>Honest limits: these are measurements of one Chrome version on one machine. Question 5 and question 6 come from the Bootstrap documentation and a Node model, not from a Chrome run, because the exercises here load no network files. Always trust the DevTools of your own browser over a table in a lesson.</p></div>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Take the quiz in the system without opening any lesson, and write down your wrong questions.</li>
<li>Run <code>node 01-kiem-dap-an.mjs</code> and compare each "Cau N" line with your answers.</li>
<li>Open 02-media.html in Chrome device mode and drag the width across 599, 600 and 768. Say aloud why block B never changes.</li>
<li>For each wrong question, reopen the lesson from the table and write one sentence: "I thought …, but …".</li>
</ol><p><strong>Done when:</strong> your Node output matches the saved lines, you saw block A turn blue at exactly 600px, and every wrong question has its "I thought … but …" sentence.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">viewport</span><span class="v">The visible area of the page; the meta tag tells a phone to use its real width.</span></div>
<div class="kv"><span class="k">media query</span><span class="v">A condition such as min-width that decides whether a block of CSS applies.</span></div>
<div class="kv"><span class="k">mobile-first</span><span class="v">Write the phone layout as the base, then add rules for wider screens.</span></div>
<div class="kv"><span class="k">DPR (device pixel ratio)</span><span class="v">Real screen pixels per CSS pixel; it decides how big an image file you need.</span></div>
<div class="kv"><span class="k">clamp()</span><span class="v">Gives a value between a minimum and a maximum, with a flexible middle value.</span></div>
<div class="kv"><span class="k">breakpoint</span><span class="v">The width at which the layout changes, for example Bootstrap md = 768px.</span></div>
<div class="kv"><span class="k">Lighthouse</span><span class="v">A tool inside Chrome that scores a page for performance, accessibility, best practices and SEO.</span></div>
<div class="kv"><span class="k">overflow-x: auto</span><span class="v">Puts a scrollbar on one box instead of the whole page.</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>The viewport tag must be spelled exactly name="viewport" with width=device-width, or the phone shrinks a desktop page.</li>
<li>A media query only switches a rule on; the order in the file still decides which equal rule wins.</li>
<li>Pick image files by slot width times DPR, and remember clamp() never leaves its minimum and maximum.</li>
<li>In Bootstrap 5 read the grid from the smallest class up, and use the bs-prefixed attributes and the renamed classes.</li>
<li>Fix sideways scrolling at its cause, and move the scrolling into the box that is too wide.</li>
<li>A Lighthouse 100 is a hint, never proof: test Tab, zoom and a screen reader yourself.</li>
</ul>
<a class="link-card" href="https://www.coursera.org/learn/responsivedesign" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera — Advanced Styling with Responsive Design</span><span class="lc-sub">MOOC 4 of the specialization: the videos behind chapter 4, to rewatch the parts you missed.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Responsive_design" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — Responsive design</span><span class="lc-sub">A clear official summary of viewport, media queries and flexible layout.</span></span>
</a>
<a class="link-card" href="https://getbootstrap.com/docs/5.3/layout/grid/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Bootstrap 5.3 — Grid system</span><span class="lc-sub">The official grid page that question 5 follows.</span></span>
</a>
<a class="link-card" href="https://web.dev/articles/accessible-tap-targets" target="_blank" rel="noopener">
  <span class="lc-ico">👆</span>
  <span class="lc-body"><span class="lc-title">web.dev — Accessible tap targets</span><span class="lc-sub">Why buttons need room for a finger, a topic of lesson 4.5.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">WED201c · Chương 4 · Bài 4.7 · Kiểm tra · MOOC 4 – Module 1–4, buổi 8–9</span>
<h2>Kiểm tra chương 4: tám câu để biết phần responsive nào đã vào đầu và phần nào chưa</h2>
<p class="lead">Tám câu tình huống phủ bốn bài dạy của chương 4 (4.2 đến 4.5), mỗi bài hai câu, theo đúng thứ tự bài. Hãy trả lời bằng trí nhớ trước. Sau đó tự kiểm bằng hai cách: chạy một tệp Node tính ra đáp án, và để Chrome đo các trang mẫu để chính trình duyệt trả lời bạn.</p>
<p>Các câu hỏi nằm ở phần quiz của hệ thống; trang này là "phòng chuẩn bị" và "phòng soi đáp án". Nó ứng với MOOC 4 (Advanced Styling with Responsive Design — tạo kiểu nâng cao với thiết kế responsive), buổi 8–9 trên FLM, và là bài ôn chương 4. Trang không dạy kiến thức mới: các câu chỉ dùng những gì bài 4.2–4.5 đã dạy. Bài 4.6 là lab và mốc dự án; bạn làm trước hay sau quiz này đều được.</p>
<h3>Tự kiểm trước khi làm</h3>
<p>Nếu gật đầu được cả sáu dòng, cứ làm. Dòng nào còn lưng chừng thì mở lại bài tương ứng khoảng mười phút.</p>
<ul>
<li>Tôi viết được thẻ viewport không cần nhìn và biết điều gì xảy ra trên điện thoại khi thiếu nó (bài 4.2). </li>
<li>Tôi biết <code>min-width</code> nghĩa là "từ bề rộng này trở lên", và khi hai luật mạnh ngang nhau thì luật <strong>viết sau</strong> thắng (bài 4.2).</li>
<li>Tôi nói được <code>srcset</code> chọn tệp thế nào (bề rộng ô chứa nhân tỉ lệ điểm ảnh, DPR = số điểm ảnh thật trên một điểm CSS) và ba giá trị của <code>clamp()</code> làm gì (bài 4.3).</li>
<li>Tôi đọc được <code>col-12 col-md-6 col-lg-4</code> ở bất kỳ bề rộng nào, và biết các tên của Bootstrap 4 không còn chạy ở Bootstrap 5 (bài 4.4).</li>
<li>Tôi tìm được nguyên nhân gây cuộn ngang và sửa mà không giấu nội dung (bài 4.5).</li>
<li>Tôi biết điểm Lighthouse chỉ là gợi ý chứ không phải bằng chứng, và trợ năng còn cần kiểm tay (bài 4.5).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — câu dễ sai nhất: câu 2 (media query không làm luật mạnh hơn).</strong> Nhiều người đọc <code>min-width: 768px</code> là "từ 768px luật này thắng". Sai: trong khối media, luật có độ mạnh y hệt bên ngoài, nên luật nền viết <em>sau</em> khối sẽ đè lên. Đo bằng Chrome: khối như vậy không bao giờ có tác dụng. Cách tránh: viết luật nền trước, các khối <code>@media</code> sau, từ mốc nhỏ đến mốc lớn.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — câu làm người ta bất ngờ: câu 3 (quên DPR).</strong> Điện thoại rộng 390 điểm CSS với DPR 3 có 1170 điểm ảnh thật theo chiều ngang, nên cần tệp 1600w chứ không phải 400w. Cách tránh: luôn nhân bề rộng ô chứa với DPR trước khi chọn tệp.</p></div>
<h3>Chương 4 trong một bức tranh</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bài 4.2</span><span class="lz-t">Viewport và media query</span><span class="lz-d">Chính tả thẻ, thứ tự luật, mobile-first → câu 1, 2</span></div><div class="lz-step"><span class="lz-k">Bài 4.3</span><span class="lz-t">Ảnh và chữ linh hoạt</span><span class="lz-d">srcset, DPR, clamp() → câu 3, 4</span></div><div class="lz-step"><span class="lz-k">Bài 4.4</span><span class="lz-t">Bootstrap 5</span><span class="lz-d">Breakpoint lưới, lớp bị đổi tên → câu 5, 6</span></div><div class="lz-step"><span class="lz-k">Bài 4.5</span><span class="lz-t">Thử nghiệm và kiểm toán</span><span class="lz-d">Tràn ngang, Lighthouse → câu 7, 8</span></div></div>
<h3>Câu nào sai thì quay lại đâu</h3>
<table><thead><tr><th>Câu</th><th>Chủ đề</th><th>Xem lại</th><th>Dấu hiệu bạn đang nhớ sai</th></tr></thead><tbody>
<tr><td>1</td><td>Chính tả thẻ viewport</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">Bài 4.2</a></td><td>Bạn nghĩ thẻ meta nào có chữ "view" cũng chạy</td></tr>
<tr><td>2</td><td>Thứ tự luật và @media</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">Bài 4.2</a></td><td>Bạn nghĩ @media làm luật mạnh hơn</td></tr>
<tr><td>3</td><td>srcset và DPR</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">Bài 4.3</a></td><td>Bạn so bề rộng tệp với điểm CSS mà quên DPR</td></tr>
<tr><td>4</td><td>Mức tối đa của clamp()</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">Bài 4.3</a></td><td>Bạn quên giá trị thứ ba chặn kết quả</td></tr>
<tr><td>5</td><td>Breakpoint của lưới Bootstrap</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-4-bootstrap">Bài 4.4</a></td><td>Bạn áp col-lg-* khi màn hình chưa tới lg</td></tr>
<tr><td>6</td><td>Đổi tên Bootstrap 4 sang 5</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-4-bootstrap">Bài 4.4</a></td><td>Bạn chép bài cũ mà không kiểm phiên bản</td></tr>
<tr><td>7</td><td>Tràn ngang</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-5-thu-nghiem-kiem-tra">Bài 4.5</a></td><td>Bạn giấu phần tràn thay vì sửa nguyên nhân</td></tr>
<tr><td>8</td><td>Điểm trợ năng Lighthouse</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-5-thu-nghiem-kiem-tra">Bài 4.5</a></td><td>Bạn coi 100 là bằng chứng trợ năng</td></tr>
</tbody></table>
<h3>Tự kiểm đáp án bằng Node</h3>
<p>Các câu 1, 3, 4, 5, 6 và 8 đều có một đoạn JavaScript nhỏ tính ra đáp án. Chạy xong, bạn không phải tin lời giải thích nữa vì máy đã trả lời. Lưu mã thành <code>01-kiem-dap-an.mjs</code> rồi chạy <code>node 01-kiem-dap-an.mjs</code>. Output cố ý in tiếng Việt không dấu để khớp tệp <code>.txt</code> đã lưu.</p>
<pre><code class="language-javascript">// Tự kiểm đáp án quiz 4.7 bằng Node (không cần trình duyệt): câu 1, 3, 4, 5, 6, 8.
// Câu 2, 3, 4, 7 còn được ĐO THẬT bằng Chrome ở 10-do-chrome.mjs.

// ---- Câu 1: thẻ viewport viết đúng chưa? (kiểm tên + nội dung đúng chính tả) ----
function kiemViewport(tag) {
  const ten = /name="([^"]*)"/.exec(tag)?.[1];
  const nd = /content="([^"]*)"/.exec(tag)?.[1] ?? '';
  const loi = [];
  if (ten !== 'viewport') loi.push(&#96;name="&#36;{ten}" khong phai "viewport" -&gt; trinh duyet bo qua the&#96;);
  if (!/(^|,&#92;s*)width=device-width(,|$)/.test(nd)) loi.push('thieu width=device-width');
  return loi.length ? 'SAI: ' + loi.join('; ') : 'DUNG';
}
for (const t of [
  '&lt;meta name="viewpoint" content="width=device-width, initial-scale=1"&gt;',
  '&lt;meta name="viewport" content="width=device_width, initial-scale=1"&gt;',
  '&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;',
]) console.log('Cau 1 -', kiemViewport(t).padEnd(75), '|', t);

// ---- Câu 3: Chrome (và chuẩn) chọn tệp srcset thế nào? Mô hình: cần = bề rộng slot x DPR, lấy tệp nhỏ nhất &gt;= cần ----
function chonSrcset(ds, slotCss, dpr) {
  const can = slotCss * dpr;
  const du = ds.filter((s) =&gt; s.w &gt;= can).sort((a, b) =&gt; a.w - b.w);
  return { can, tep: (du[0] ?? ds.at(-1)).ten };
}
const ds = [{ ten: 'anh-400.png', w: 400 }, { ten: 'anh-800.png', w: 800 }, { ten: 'anh-1600.png', w: 1600 }];
for (const [slot, dpr] of [[390, 1], [390, 2], [390, 3]]) {
  const r = chonSrcset(ds, slot, dpr);
  console.log(&#96;Cau 3 - slot &#36;{slot}px, DPR &#36;{dpr}: can &#36;{r.can}px -&gt; &#36;{r.tep}&#96;);
}

// ---- Câu 4: clamp(min, ideal, max) = max(min, min(ideal, max)) ----
const clamp = (lo, x, hi) =&gt; Math.max(lo, Math.min(x, hi));
for (const w of [320, 600, 800, 1000, 1280]) {
  const ideal = 0.025 * w + 8; // 2.5vw + 0.5rem, 1rem = 16px
  console.log(&#96;Cau 4 - rong &#36;{String(w).padStart(4)}: ideal &#36;{String(ideal).padStart(5)}px -&gt; font-size &#36;{clamp(16, ideal, 32)}px&#96;);
}

// ---- Câu 5: lưới Bootstrap 5, class col-12 col-md-6 col-lg-4 ở bề rộng w ----
const mocBs = [['xxl', 1400], ['xl', 1200], ['lg', 992], ['md', 768], ['sm', 576]];
const lop = { '': 12, md: 6, lg: 4 }; // col-12 col-md-6 col-lg-4  (col-12 là mức nhỏ nhất)
function cotBs(w) {
  let nho = 12;
  for (const [ten, min] of [...mocBs].reverse()) if (w &gt;= min &amp;&amp; ten in lop) nho = lop[ten];
  return nho;
}
for (const w of [575, 576, 767, 768, 800, 991, 992, 1200]) {
  const c = cotBs(w);
  console.log(&#96;Cau 5 - rong &#36;{String(w).padStart(4)}: moi o chiem &#36;{String(c).padStart(2)}/12 -&gt; &#36;{12 / c} o tren mot hang&#96;);
}

// ---- Câu 6: quét mã Bootstrap 4 còn sót khi dùng Bootstrap 5 ----
const doiTenV5 = { 'data-toggle': 'data-bs-toggle', 'data-target': 'data-bs-target', 'ml-': 'ms-', 'mr-': 'me-', 'no-gutters': 'g-0', 'sr-only': 'visually-hidden', 'form-group': '(bo; dung mb-3)' };
const mau = '&lt;button class="navbar-toggler ml-auto" data-toggle="collapse" data-target="#menu"&gt;Menu&lt;/button&gt;';
for (const [cu, moi] of Object.entries(doiTenV5)) if (mau.includes(cu)) console.log(&#96;Cau 6 - tim thay "&#36;{cu}" (Bootstrap 4) -&gt; Bootstrap 5 dung "&#36;{moi}"&#96;);

// ---- Câu 8: kiểm toán tí hon — công cụ chỉ thấy "có alt", không hiểu nghĩa ----
const trang = '&lt;img src="a.png" alt="anh"&gt;&lt;img src="b.png" alt="Dev-team SWP391 ngoi trong phong lab"&gt;&lt;img src="c.png"&gt;';
for (const m of trang.matchAll(/&lt;img [^&gt;]*&gt;/g)) {
  const alt = /alt="([^"]*)"/.exec(m[0])?.[1];
  const maySo = alt === undefined ? 'LOI (thieu alt)' : 'dat (co alt)';
  const nguoi = alt === undefined ? 'thieu alt' : /^(anh|image|img|hinh)$/i.test(alt) ? 'alt vo nghia' : 'alt co nghia';
  console.log(&#96;Cau 8 - &#36;{m[0].slice(0, 28).padEnd(28)} may chay: &#36;{maySo.padEnd(16)} | nguoi doc: &#36;{nguoi}&#96;);
}</code></pre>
<div class="out">Cau 1 - SAI: name="viewpoint" khong phai "viewport" -&gt; trinh duyet bo qua the       | &lt;meta name="viewpoint" content="width=device-width, initial-scale=1"&gt;
Cau 1 - SAI: thieu width=device-width                                               | &lt;meta name="viewport" content="width=device_width, initial-scale=1"&gt;
Cau 1 - DUNG                                                                        | &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
Cau 3 - slot 390px, DPR 1: can 390px -&gt; anh-400.png
Cau 3 - slot 390px, DPR 2: can 780px -&gt; anh-800.png
Cau 3 - slot 390px, DPR 3: can 1170px -&gt; anh-1600.png
Cau 4 - rong  320: ideal    16px -&gt; font-size 16px
Cau 4 - rong  600: ideal    23px -&gt; font-size 23px
Cau 4 - rong  800: ideal    28px -&gt; font-size 28px
Cau 4 - rong 1000: ideal    33px -&gt; font-size 32px
Cau 4 - rong 1280: ideal    40px -&gt; font-size 32px
Cau 5 - rong  575: moi o chiem 12/12 -&gt; 1 o tren mot hang
Cau 5 - rong  576: moi o chiem 12/12 -&gt; 1 o tren mot hang
Cau 5 - rong  767: moi o chiem 12/12 -&gt; 1 o tren mot hang
Cau 5 - rong  768: moi o chiem  6/12 -&gt; 2 o tren mot hang
Cau 5 - rong  800: moi o chiem  6/12 -&gt; 2 o tren mot hang
Cau 5 - rong  991: moi o chiem  6/12 -&gt; 2 o tren mot hang
Cau 5 - rong  992: moi o chiem  4/12 -&gt; 3 o tren mot hang
Cau 5 - rong 1200: moi o chiem  4/12 -&gt; 3 o tren mot hang
Cau 6 - tim thay "data-toggle" (Bootstrap 4) -&gt; Bootstrap 5 dung "data-bs-toggle"
Cau 6 - tim thay "data-target" (Bootstrap 4) -&gt; Bootstrap 5 dung "data-bs-target"
Cau 6 - tim thay "ml-" (Bootstrap 4) -&gt; Bootstrap 5 dung "ms-"
Cau 8 - &lt;img src="a.png" alt="anh"&gt;  may chay: dat (co alt)     | nguoi doc: alt vo nghia
Cau 8 - &lt;img src="b.png" alt="Dev-te may chay: dat (co alt)     | nguoi doc: alt co nghia
Cau 8 - &lt;img src="c.png"&gt;            may chay: LOI (thieu alt)  | nguoi doc: thieu alt</div>
<p>Đọc output: câu 1 báo lỗi tên sai chính tả và chỉ cho qua thẻ đúng; câu 3 cần 1170 điểm ảnh ở DPR 3 nên chọn tệp 1600w; câu 4 ra 33px ở giữa nhưng bị chặn còn 32px ở bề rộng 1000px; câu 5 đổi từ 12/12 sang 6/12 tại 768 và sang 4/12 tại 992; câu 6 tìm ra ba mảnh Bootstrap 4 còn sót; câu 8 cho thấy alt="anh" qua được máy nhưng vô nghĩa với người.</p>
<h3>Xem bằng Chrome: bốn trang trả lời bốn câu</h3>
<p>Các câu 2, 3, 4 và 7 nói về bố cục nên để trình duyệt trả lời. Lưu bốn trang bên dưới (02-media.html, 03-srcset.html, 04-clamp.html, 05-tran-ngang.html) vào cùng một thư mục, cùng ba ảnh đặt tên anh-400.png, anh-800.png, anh-1600.png (ảnh nào cũng được, rộng 400, 800 và 1600 điểm ảnh) rồi mở các trang bằng Chrome. Làm theo các bước dưới. Output in ở dưới do một script đo phụ, <code>10-do-chrome.mjs</code>, mở từng trang trong các khung có bề rộng cố định bằng Chrome headless (Chrome không cửa sổ); bạn không cần gõ nó, DevTools cho bạn cùng các con số đó.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Câu 2 — mở 02-media.html, bấm F12, rồi Ctrl+Shift+M (Cmd+Shift+M trên Mac)</div><div class="lz-nsub">Chế độ thiết bị: kéo bề rộng từ 599 lên 600 rồi 768. Khối A đổi từ đỏ sang xanh dương tại 600, khối C co còn một nửa tại 768, khối B không bao giờ đổi. Trong tab Elements chọn khối B, nhìn ngăn Styles: luật width: 50% bị gạch ngang.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Câu 3 — mở 03-srcset.html, chế độ thiết bị, chọn một điện thoại và DPR 3</div><div class="lz-nsub">Tải lại, rồi mở tab Network (lọc Img). Chỉ một trong ba tệp được tải. Đổi DPR về 1 và tải lại để thấy tệp nhỏ hơn. (Chrome có thể khác bảng khi mạng chậm, vì chuẩn cho phép trình duyệt tự quyết.)</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Câu 4 — mở 04-clamp.html và kéo bề rộng</div><div class="lz-nsub">Chọn h1 và mở tab Computed: font-size là 16px ở 320, 23px ở 600 và đứng yên ở 32px từ khoảng 960px trở lên.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Câu 7 — mở 05-tran-ngang.html ở 360px</div><div class="lz-nsub">Thanh cuộn ngang xuất hiện cho cả trang. Trong tab Console gõ <code>document.documentElement.scrollWidth</code> được một số lớn hơn <code>innerWidth</code>. Xoá khối đầu trong tab Elements thì trang hết cuộn ngang; bảng thứ hai cuộn trong khung riêng của nó.</div></div></div>
</div>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;Câu 2 — ranh giới 600px và thứ tự khối&lt;/title&gt;
&lt;style&gt;
  body { font-family: system-ui, sans-serif; margin: 0; padding: 1rem; }
  .a, .b { padding: .5rem; margin: .5rem 0; color: #fff; }
  /* Cặp A: hai khối chạm nhau đúng ở 600px */
  .a { background: gray; }
  @media (max-width: 600px) { .a { background: red; } }
  @media (min-width: 600px) { .a { background: blue; } }
  /* Cặp B: khối @media viết TRƯỚC luật nền (sai thứ tự) */
  @media (min-width: 768px) { .b { width: 50%; } }
  .b { width: 100%; box-sizing: border-box; background: green; }
  /* Cặp C: đúng thứ tự — luật nền trước, @media sau */
  .c { width: 100%; box-sizing: border-box; background: teal; color: #fff; padding: .5rem; margin: .5rem 0; }
  @media (min-width: 768px) { .c { width: 50%; } }
&lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;div class="a"&gt;A: đỏ ≤ 600px, xanh dương ≥ 600px&lt;/div&gt;
&lt;div class="b"&gt;B: mong đợi 50% từ 768px trở lên (khối @media viết trước)&lt;/div&gt;
&lt;div class="c"&gt;C: 50% từ 768px trở lên (khối @media viết sau)&lt;/div&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;Câu 3 — srcset và sizes&lt;/title&gt;
&lt;style&gt;body{margin:0}img{max-width:100%;height:auto;display:block}&lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;img id="hero" src="anh-400.png" width="800" height="500"
     srcset="anh-400.png 400w, anh-800.png 800w, anh-1600.png 1600w"
     sizes="100vw" alt="Ảnh thử"&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;Câu 4 — clamp()&lt;/title&gt;
&lt;style&gt;
  body { margin: 0; font-family: system-ui, sans-serif; }
  h1 { font-size: clamp(1rem, 2.5vw + 0.5rem, 2rem); margin: 0; }
&lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;h1&gt;Tiêu đề co giãn&lt;/h1&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;Câu 7 — tràn ngang&lt;/title&gt;
&lt;style&gt;
  body { margin: 0; font-family: system-ui, sans-serif; }
  table { border-collapse: collapse; width: 600px; }
  td, th { border: 1px solid #999; padding: .4rem; }
  .cuon { overflow-x: auto; }
&lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;h2&gt;Bảng điểm&lt;/h2&gt;
&lt;!-- Bản lỗi: bảng 600px nằm thẳng trong trang --&gt;
&lt;div id="loi"&gt;
  &lt;table&gt;&lt;tr&gt;&lt;th&gt;Môn&lt;/th&gt;&lt;th&gt;Buổi 1&lt;/th&gt;&lt;th&gt;Buổi 2&lt;/th&gt;&lt;th&gt;Buổi 3&lt;/th&gt;&lt;/tr&gt;&lt;tr&gt;&lt;td&gt;WED201c&lt;/td&gt;&lt;td&gt;8&lt;/td&gt;&lt;td&gt;9&lt;/td&gt;&lt;td&gt;10&lt;/td&gt;&lt;/tr&gt;&lt;/table&gt;
&lt;/div&gt;
&lt;!-- Bản sửa: bọc bảng trong khung cuộn --&gt;
&lt;div id="sua" class="cuon"&gt;
  &lt;table&gt;&lt;tr&gt;&lt;th&gt;Môn&lt;/th&gt;&lt;th&gt;Buổi 1&lt;/th&gt;&lt;th&gt;Buổi 2&lt;/th&gt;&lt;th&gt;Buổi 3&lt;/th&gt;&lt;/tr&gt;&lt;tr&gt;&lt;td&gt;WED201c&lt;/td&gt;&lt;td&gt;8&lt;/td&gt;&lt;td&gt;9&lt;/td&gt;&lt;td&gt;10&lt;/td&gt;&lt;/tr&gt;&lt;/table&gt;
&lt;/div&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<div class="out">## Câu 2 — 02-media.html: màu khối A; bề rộng khối B và C (% vùng nội dung) theo bề rộng khung
rộng  599 | A: ĐỎ         | B (@media viết trước) rộng 100% | C (@media viết sau) rộng 100%
rộng  600 | A: XANH DƯƠNG | B (@media viết trước) rộng 100% | C (@media viết sau) rộng 100%
rộng  601 | A: XANH DƯƠNG | B (@media viết trước) rộng 100% | C (@media viết sau) rộng 100%
rộng  767 | A: XANH DƯƠNG | B (@media viết trước) rộng 100% | C (@media viết sau) rộng 100%
rộng  768 | A: XANH DƯƠNG | B (@media viết trước) rộng 100% | C (@media viết sau) rộng 50%
rộng 1000 | A: XANH DƯƠNG | B (@media viết trước) rộng 100% | C (@media viết sau) rộng 50%

## Câu 4 — 04-clamp.html: font-size của h1 = clamp(1rem, 2.5vw + 0.5rem, 2rem), gốc 16px
rộng  320 | font-size 16px
rộng  600 | font-size 23px
rộng  800 | font-size 28px
rộng 1000 | font-size 32px
rộng 1280 | font-size 32px

## Câu 7 — 05-tran-ngang.html ở khung 360px: trang có cuộn ngang không?
bảng trần   | trang rộng 600px / khung nhìn 360px -&gt; CUỘN NGANG TOÀN TRANG | bảng 600px
bảng có khung cuộn | trang rộng 360px / khung nhìn 360px -&gt; không cuộn ngang trang | bảng 600px</div>
<p>Đọc output: ở 599px khối A đỏ, tới 600px đã xanh dương (cả hai điều kiện cùng khớp và luật viết sau thắng); khối B luôn 100% ở mọi bề rộng còn khối C co một nửa từ 768px; tiêu đề đi 16, 23, 28, 32, 32; bảng trần làm trang rộng 600px trong cửa sổ 360px còn bảng có khung bọc thì không.</p>
<p>Câu 3 cần màn hình giống điện thoại với DPR 3. Chạy <code>node 10-do-chrome.mjs dpr3</code>:</p>
<div class="out">## Câu 3 — 03-srcset.html: màn 390 CSS px, tỉ lệ điểm ảnh (DPR) 3, sizes="100vw"
cần ≈ 390 x 3 = 1170 px chiều ngang. Ảnh có sẵn: 400w, 800w, 1600w
devicePixelRatio = 3 | Chrome chọn: anh-1600.png</div>
<div class="callout warn"><p>Giới hạn trung thực: đây là số đo của một bản Chrome trên một máy. Câu 5 và câu 6 dựa trên tài liệu Bootstrap và mô hình Node chứ không phải lần chạy Chrome, vì các bài thực hành ở đây không tải tệp qua mạng. Luôn tin DevTools trên trình duyệt của chính bạn hơn một bảng trong bài.</p></div>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Làm quiz trong hệ thống mà không mở bài nào, ghi lại các câu sai.</li>
<li>Chạy <code>node 01-kiem-dap-an.mjs</code> và so từng dòng "Cau N" với đáp án của bạn.</li>
<li>Mở 02-media.html trong chế độ thiết bị của Chrome và kéo bề rộng qua 599, 600 và 768. Nói thành tiếng vì sao khối B không bao giờ đổi.</li>
<li>Với mỗi câu sai, mở lại bài trong bảng và viết một câu: "Tôi tưởng …, nhưng thực ra …".</li>
</ol><p><strong>Đạt khi:</strong> output Node của bạn trùng các dòng đã lưu, bạn thấy khối A chuyển xanh dương đúng ở 600px, và mỗi câu sai đều có câu "Tôi tưởng … nhưng thực ra …".</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">viewport (khung nhìn)</span><span class="v">Vùng nhìn thấy của trang; thẻ meta bảo điện thoại dùng bề rộng thật của nó.</span></div>
<div class="kv"><span class="k">media query (truy vấn phương tiện)</span><span class="v">Điều kiện như min-width quyết định một khối CSS có được áp dụng hay không.</span></div>
<div class="kv"><span class="k">mobile-first (ưu tiên di động)</span><span class="v">Viết bố cục điện thoại làm nền, rồi thêm luật cho màn hình rộng hơn.</span></div>
<div class="kv"><span class="k">DPR (tỉ lệ điểm ảnh thiết bị)</span><span class="v">Số điểm ảnh thật trên một điểm CSS; quyết định tệp ảnh cần lớn cỡ nào.</span></div>
<div class="kv"><span class="k">clamp()</span><span class="v">Cho một giá trị nằm giữa mức tối thiểu và tối đa, với giá trị giữa co giãn được.</span></div>
<div class="kv"><span class="k">breakpoint (mốc bề rộng)</span><span class="v">Bề rộng tại đó bố cục đổi, ví dụ md của Bootstrap = 768px.</span></div>
<div class="kv"><span class="k">Lighthouse</span><span class="v">Công cụ trong Chrome chấm điểm trang về hiệu năng, trợ năng, thực hành tốt và SEO.</span></div>
<div class="kv"><span class="k">overflow-x: auto (cuộn ngang khi cần)</span><span class="v">Đặt thanh cuộn lên một khung thay vì cả trang.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>Thẻ viewport phải đúng name="viewport" với width=device-width, nếu không điện thoại sẽ thu nhỏ trang máy tính.</li>
<li>Media query chỉ bật một luật; thứ tự trong tệp vẫn quyết định luật ngang sức nào thắng.</li>
<li>Chọn tệp ảnh theo bề rộng ô chứa nhân DPR, và nhớ clamp() không bao giờ vượt khỏi mức tối thiểu và tối đa.</li>
<li>Ở Bootstrap 5 đọc lưới từ lớp nhỏ nhất đi lên, và dùng thuộc tính có tiền tố bs cùng các lớp đã đổi tên.</li>
<li>Sửa cuộn ngang tại nguyên nhân, và chuyển việc cuộn vào đúng khung quá rộng.</li>
<li>Lighthouse 100 là gợi ý chứ không là bằng chứng: tự thử Tab, phóng to và trình đọc màn hình.</li>
</ul>
<a class="link-card" href="https://www.coursera.org/learn/responsivedesign" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera — Advanced Styling with Responsive Design</span><span class="lc-sub">MOOC 4 của chuyên đề: các video đứng sau chương 4, để xem lại phần bạn sai.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Responsive_design" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — Responsive design</span><span class="lc-sub">Tóm tắt chính thức, dễ đọc về viewport, media query và bố cục linh hoạt.</span></span>
</a>
<a class="link-card" href="https://getbootstrap.com/docs/5.3/layout/grid/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Bootstrap 5.3 — Grid system</span><span class="lc-sub">Trang lưới chính thức mà câu 5 dựa vào.</span></span>
</a>
<a class="link-card" href="https://web.dev/articles/accessible-tap-targets" target="_blank" rel="noopener">
  <span class="lc-ico">👆</span>
  <span class="lc-body"><span class="lc-title">web.dev — Accessible tap targets</span><span class="lc-sub">Vì sao nút bấm cần chỗ cho ngón tay, chủ đề của bài 4.5.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "Your SWP391 site looks like a tiny shrunk desktop page on a phone. The head contains: <meta name=\"viewpoint\" content=\"width=device-width, initial-scale=1\"> What is wrong?|||Web SWP391 của nhóm trên điện thoại trông như trang máy tính bị thu nhỏ. Trong head có: <meta name=\"viewpoint\" content=\"width=device-width, initial-scale=1\"> Lỗi nằm ở đâu?",
            "options": [
              "The content must be written width=device_width with an underscore|||content phải viết width=device_width có dấu gạch dưới",
              "The name is misspelled: it must be \"viewport\", so the browser ignores the tag|||Tên bị sai chính tả: phải là \"viewport\", nên trình duyệt bỏ qua thẻ",
              "The tag must be moved from head into body|||Phải chuyển thẻ từ head xuống body",
              "It also needs user-scalable=no, otherwise the page is not mobile-ready|||Phải thêm user-scalable=no, không thì trang chưa sẵn sàng cho di động"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right. The name must be exactly \"viewport\". With \"viewpoint\" the browser does not know the tag, ignores it, and the phone uses a wide virtual page that it then shrinks. Node check: name=\"viewpoint\" is flagged, the same tag with name=\"viewport\" passes. Option A is the tempting wrong answer: the correct keyword really is width=device-width with a hyphen, and a wrong value is another bug (script check 2), but it is not the bug in this code. Option D is harmful: it blocks pinch zoom for people who need it. Review lesson 4.2.|||VI: B đúng. Tên phải đúng \"viewport\". Viết \"viewpoint\" thì trình duyệt không biết thẻ này, bỏ qua, và điện thoại dùng trang ảo rộng rồi thu nhỏ lại. Kiểm bằng Node: name=\"viewpoint\" bị báo lỗi, cùng thẻ với name=\"viewport\" thì qua. A là bẫy hấp dẫn nhất: đúng là phải viết width=device-width có gạch ngang, và giá trị sai là một lỗi khác (dòng kiểm thứ 2), nhưng đó không phải lỗi trong mã này. D có hại: chặn thao tác chụm để phóng to của người cần nó. Xem lại bài 4.2."
          },
          {
            "question": "The mobile-first CSS is: @media (min-width: 768px) { .b { width: 50%; } } and, BELOW it in the file, .b { width: 100%; }. At a 1000px-wide window, how wide is .b?|||CSS mobile-first viết: @media (min-width: 768px) { .b { width: 50%; } } rồi, Ở DƯỚI nó trong tệp, .b { width: 100%; }. Ở cửa sổ rộng 1000px, .b rộng bao nhiêu?",
            "options": [
              "50%, because 1000px is at least 768px, so the media rule wins|||50%, vì 1000px lớn hơn 768px nên luật trong @media thắng",
              "50%, but only after you reload the page|||50%, nhưng phải tải lại trang mới thấy",
              "25%, because the two rules are added together|||25%, vì hai luật cộng dồn nhau",
              "100%, because both rules have the same strength and the LATER one in the file wins|||100%, vì hai luật cùng độ mạnh và luật VIẾT SAU trong tệp thắng"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right. A @media condition only decides whether a rule applies; it does not make the rule stronger. Both rules have the same specificity, so the later one wins, and the base rule that was written after the media block overrides it. Measured in Chrome: block B stays at 100% at every width, block C (media written after the base rule) becomes 50% from 768px. Option A is the tempting wrong answer: it forgets the order. Side fact, also measured: at exactly 600px both max-width: 600px and min-width: 600px match, and the later one wins. Review lesson 4.2.|||VI: D đúng. Điều kiện @media chỉ quyết định luật có áp dụng hay không, nó không làm luật mạnh hơn. Hai luật cùng độ ưu tiên (specificity) thì luật viết sau thắng, và luật nền viết sau khối media đã đè lên nó. Đo bằng Chrome: khối B luôn 100% ở mọi bề rộng, khối C (media viết sau luật nền) thành 50% từ 768px. A là bẫy hấp dẫn nhất: quên mất thứ tự. Thêm một điều cũng đã đo: đúng 600px thì cả max-width: 600px lẫn min-width: 600px cùng khớp, và luật viết sau thắng. Xem lại bài 4.2."
          },
          {
            "question": "<img src=\"anh-400.png\" srcset=\"anh-400.png 400w, anh-800.png 800w, anh-1600.png 1600w\" sizes=\"100vw\"> is shown on a phone 390 CSS pixels wide with device pixel ratio (DPR) 3. Which file does Chrome download?|||<img src=\"anh-400.png\" srcset=\"anh-400.png 400w, anh-800.png 800w, anh-1600.png 1600w\" sizes=\"100vw\"> hiện trên điện thoại rộng 390 điểm CSS (CSS pixel) với tỉ lệ điểm ảnh (DPR) 3. Chrome tải tệp nào?",
            "options": [
              "anh-1600.png, because the screen needs about 390 x 3 = 1170 real pixels|||anh-1600.png, vì màn hình cần khoảng 390 x 3 = 1170 điểm ảnh thật",
              "anh-400.png, because 400w is the closest to 390|||anh-400.png, vì 400w gần 390 nhất",
              "anh-800.png, because it is the middle file|||anh-800.png, vì là tệp ở giữa",
              "anh-400.png, because the src attribute always wins over srcset|||anh-400.png, vì thuộc tính src luôn thắng srcset"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right. The browser multiplies the slot width by the DPR: 390 x 3 = 1170 pixels are needed, and the smallest file that is at least that wide is the 1600w one. Measured in Chrome headless with DPR 3: anh-1600.png. Option B is the tempting wrong answer: it compares 400w with 390 CSS pixels and forgets the DPR. Option D is wrong because browsers that understand srcset use src only as a fallback. The standard lets a browser choose differently (for example on slow networks), so the exact file is a browser decision; this is what Chrome did. Review lesson 4.3.|||VI: A đúng. Trình duyệt nhân bề rộng ô chứa với DPR: cần 390 x 3 = 1170 điểm ảnh, và tệp nhỏ nhất rộng từ mức đó trở lên là tệp 1600w. Đo bằng Chrome headless với DPR 3: anh-1600.png. B là bẫy hấp dẫn nhất: so 400w với 390 điểm CSS mà quên DPR. D sai vì trình duyệt hiểu srcset chỉ dùng src làm phương án dự phòng. Chuẩn cho phép trình duyệt chọn khác (ví dụ khi mạng chậm), nên tệp cụ thể là quyết định của trình duyệt; đây là điều Chrome đã làm. Xem lại bài 4.3."
          },
          {
            "question": "h1 { font-size: clamp(1rem, 2.5vw + 0.5rem, 2rem); } with the root size at 16px. What font size does the heading have in a window 1000px wide?|||h1 { font-size: clamp(1rem, 2.5vw + 0.5rem, 2rem); } với cỡ chữ gốc 16px. Ở cửa sổ rộng 1000px, tiêu đề có cỡ chữ bao nhiêu?",
            "options": [
              "33px, the value of 2.5vw + 0.5rem|||33px, giá trị của 2.5vw + 0.5rem",
              "25px, only the 2.5vw part|||25px, chỉ phần 2.5vw",
              "32px, because the middle value 33px is capped by the maximum 2rem|||32px, vì giá trị giữa 33px bị chặn bởi mức tối đa 2rem",
              "16px, because 1rem is the minimum|||16px, vì 1rem là mức tối thiểu"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right. 2.5vw of 1000px is 25px, plus 0.5rem (8px) gives 33px. clamp() never goes above its third value, 2rem = 32px, so the result is 32px. Measured in Chrome: 16px at 320, 23px at 600, 28px at 800, 32px at 1000 and 1280. Option A is the tempting wrong answer: it forgets that 0.5rem is added. Option D confuses the minimum with the result; the minimum only wins on very narrow windows. Review lesson 4.3.|||VI: C đúng. 2.5vw của 1000px là 25px, cộng 0.5rem (8px) được 33px. clamp() không bao giờ vượt giá trị thứ ba, 2rem = 32px, nên kết quả là 32px. Đo bằng Chrome: 16px ở 320, 23px ở 600, 28px ở 800, 32px ở 1000 và 1280. A là bẫy hấp dẫn nhất: quên cộng thêm 0.5rem. D nhầm mức tối thiểu với kết quả; mức tối thiểu chỉ thắng khi cửa sổ rất hẹp. Xem lại bài 4.3."
          },
          {
            "question": "In Bootstrap 5, three columns inside a .row each have class=\"col-12 col-md-6 col-lg-4\". The window is 800px wide. How are they laid out?|||Trong Bootstrap 5, ba cột nằm trong một .row, mỗi cột có class=\"col-12 col-md-6 col-lg-4\". Cửa sổ rộng 800px. Chúng xếp thế nào?",
            "options": [
              "Three in one row, because col-lg-4 means 4 of 12 columns|||Ba cột trên một hàng, vì col-lg-4 nghĩa là 4 trên 12 cột",
              "One per row, because col-12 is written first|||Mỗi hàng một cột, vì col-12 được viết đầu tiên",
              "Four in one row, because 800 divided by 12 is about 66|||Bốn cột trên một hàng, vì 800 chia 12 được khoảng 66",
              "Two in the first row and the third wraps to the next row|||Hai cột ở hàng đầu và cột thứ ba xuống hàng dưới"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right. Bootstrap breakpoints are min-width: md starts at 768px and lg at 992px. At 800px the md class applies (6 of 12 columns, two per row) and the lg class does not yet, so the third column wraps. Node model: 768 to 991 gives 6/12, from 992 gives 4/12. Option A is the tempting wrong answer: it uses the lg class before the screen is lg. Option B ignores that md overrides col-12 once the screen is at least 768px. Review lesson 4.4.|||VI: D đúng. Mốc breakpoint của Bootstrap là min-width: md bắt đầu ở 768px và lg ở 992px. Ở 800px, lớp md có hiệu lực (6 trên 12 cột, hai cột một hàng) còn lớp lg chưa, nên cột thứ ba xuống hàng. Mô hình Node: 768 đến 991 ra 6/12, từ 992 ra 4/12. A là bẫy hấp dẫn nhất: dùng lớp lg khi màn hình chưa tới lg. B bỏ qua việc md đè col-12 khi màn hình từ 768px trở lên. Xem lại bài 4.4."
          },
          {
            "question": "You copy a navbar from a 2018 tutorial into a page that loads Bootstrap 5.3: <button class=\"navbar-toggler\" data-toggle=\"collapse\" data-target=\"#menu\">. On a phone the button does nothing. What is the most likely cause?|||Bạn chép navbar từ một bài hướng dẫn năm 2018 vào trang dùng Bootstrap 5.3: <button class=\"navbar-toggler\" data-toggle=\"collapse\" data-target=\"#menu\">. Trên điện thoại bấm nút không có gì xảy ra. Nguyên nhân khả dĩ nhất?",
            "options": [
              "Bootstrap 5 renamed the attributes: it needs data-bs-toggle and data-bs-target|||Bootstrap 5 đã đổi tên thuộc tính: cần data-bs-toggle và data-bs-target",
              "Bootstrap 5 needs jQuery to be loaded first|||Bootstrap 5 cần nạp jQuery trước",
              "The button must be type=\"submit\"|||Nút phải có type=\"submit\"",
              "The menu needs the classes collapse show added by hand|||Menu phải được thêm tay các lớp collapse show"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right. Bootstrap 5 added the bs prefix to its data attributes (data-bs-toggle, data-bs-target) and also renamed several classes (ml-* became ms-*, no-gutters became g-0, sr-only became visually-hidden). Old attributes are simply ignored. Node scan of the snippet finds data-toggle, data-target and ml-. Option B is the tempting wrong answer: Bootstrap 4 needed jQuery, but Bootstrap 5 dropped it. Remember to also load the JavaScript bundle (bootstrap.bundle.min.js), otherwise no navbar button works. Review lesson 4.4.|||VI: A đúng. Bootstrap 5 thêm tiền tố bs vào các thuộc tính data (data-bs-toggle, data-bs-target) và đổi tên nhiều lớp (ml-* thành ms-*, no-gutters thành g-0, sr-only thành visually-hidden). Thuộc tính cũ chỉ bị bỏ qua. Quét bằng Node đoạn mã này thấy data-toggle, data-target và ml-. B là bẫy hấp dẫn nhất: Bootstrap 4 cần jQuery nhưng Bootstrap 5 đã bỏ. Nhớ nạp cả tệp JavaScript (bootstrap.bundle.min.js), không thì nút navbar nào cũng không chạy. Xem lại bài 4.4."
          },
          {
            "question": "On a 360px phone your page scrolls sideways. The cause is a table with width: 600px. Which fix is best?|||Trên điện thoại rộng 360px, trang của bạn cuộn ngang. Nguyên nhân là một bảng có width: 600px. Cách sửa nào tốt nhất?",
            "options": [
              "Add overflow: hidden to body, so the extra part disappears|||Thêm overflow: hidden vào body, phần thừa sẽ biến mất",
              "Add user-scalable=no to the viewport tag|||Thêm user-scalable=no vào thẻ viewport",
              "Wrap the table in a box with overflow-x: auto, so only the table scrolls|||Bọc bảng trong một khung có overflow-x: auto, để chỉ bảng cuộn",
              "Set the page font to 8px so everything fits|||Đặt chữ cả trang 8px để mọi thứ vừa"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right. The table keeps its width, but the scrolling is moved into its own box, so the page itself no longer scrolls sideways and the reader can still reach every column. Measured in Chrome at 360px: the bare table makes the page 600px wide (sideways scroll); with the wrapper the page is 360px wide. Option A is the tempting wrong answer: it hides the problem, so columns become unreachable. Option B has nothing to do with width and blocks zoom. Review lesson 4.5.|||VI: C đúng. Bảng giữ nguyên bề rộng nhưng việc cuộn được chuyển vào khung riêng, nên bản thân trang không cuộn ngang nữa mà người đọc vẫn chạm tới mọi cột. Đo bằng Chrome ở 360px: bảng trần làm trang rộng 600px (cuộn ngang); có khung bọc thì trang rộng 360px. A là bẫy hấp dẫn nhất: giấu vấn đề đi nên các cột trở nên không với tới được. B không liên quan bề rộng và còn chặn phóng to. Xem lại bài 4.5."
          },
          {
            "question": "Lighthouse shows Accessibility = 100 for your SWP391 site, and a teammate says \"accessibility is done\". What is the best answer?|||Lighthouse báo Accessibility = 100 cho web SWP391 và một bạn trong nhóm nói \"xong phần trợ năng\". Câu trả lời tốt nhất?",
            "options": [
              "Agreed: 100 means the page has no accessibility problems|||Đồng ý: 100 nghĩa là trang không có vấn đề trợ năng nào",
              "Not yet: automatic checks catch only some problems, so also test Tab order, meaningful alt text, zoom and a screen reader|||Chưa: kiểm tự động chỉ bắt được một phần, nên còn phải thử thứ tự Tab, alt có nghĩa, phóng to và trình đọc màn hình",
              "Run Lighthouse again until Performance also reaches 100|||Chạy lại Lighthouse đến khi Performance cũng đạt 100",
              "Delete all images, because alt text is the only thing Lighthouse checks|||Xoá hết ảnh, vì alt là thứ duy nhất Lighthouse kiểm"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right. Automatic tools can see that an alt attribute exists, but not whether it says anything useful. In the Node mini-audit, alt=\"anh\" passes the machine check while a person hears nothing meaningful. Tab order, readable focus, zoom to 400% and a screen reader need a human. Option A is the tempting wrong answer: it treats the score as proof. Option C mixes up two categories. Review lesson 4.5.|||VI: B đúng. Công cụ tự động thấy được thuộc tính alt có tồn tại, nhưng không biết nó có nói được điều gì hữu ích không. Trong kiểm toán tí hon bằng Node, alt=\"anh\" qua được máy trong khi người nghe chẳng hiểu gì. Thứ tự Tab, ô focus nhìn thấy được, phóng to 400% và trình đọc màn hình cần con người. A là bẫy hấp dẫn nhất: coi điểm số là bằng chứng. C trộn hai hạng mục. Xem lại bài 4.5."
          }
        ]
      },
    },
  ],
};
