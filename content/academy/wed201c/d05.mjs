/**
 * WED201c — chương 5 (bài MỚI đi sâu). SINH bởi ghep.mjs (scratchpad agy-a-WED201c) 2026-12-05T20:40.
 * Soạn: Gemini (Antigravity) theo BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200) · soát kiến thức Claude Sonnet 5.5 (agy).
 * Sửa ở out/ của làn rồi ghép lại — đừng sửa tay. GIỮ slug (seed neo bằng slug).
 */
export default {
  vao: 5,
  lessons: [
    {
      title: "5.2 — Design phase: goals, sitemap, wireframes and a style guide|||5.2 — Pha thiết kế: mục tiêu, sơ đồ site, wireframe và bộ quy chuẩn giao diện",
      slug: "wed201c-d5-2-pha-thiet-ke",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Xác định người dùng và mục tiêu, vẽ sitemap, wireframe giấy/Figma, chốt style guide (màu, font, khoảng cách) bằng bốn nguyên tắc thiết kế và đọc đúng đề capstone, kèm demo chạy thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">WED201c · Chapter 5 · Lesson 5.2 · MOOC 5 Capstone · session 10 · CLO5</span>
<h2>Design before you code: know who the site serves, draw the map of pages, sketch each screen and fix one style guide — then the code is just assembly</h2>
<p class="lead">Many people open VS Code the moment an idea appears, type for half a session, and only then ask: "What is this page for, where should the Register button go, which colours?" This lesson teaches you to answer those questions <strong>before</strong> the first line of code, with five things you can hand in: a goals brief, a sitemap, wireframes, a style guide and a requirements checklist read straight from the capstone brief. When you finish, you hold a design file that makes lesson 5.3 a matter of building it.</p>
<p>This part matches <strong>MOOC 5 (Web Design for Everybody Capstone), the design phase, session 10 on FLM, CLO5</strong>. I could not check the exact module name on Coursera. I also could not check what each MOOC 5 video says, so treat this as the closest match, not a video-by-video map; the official assignment and rubric (the marking table) live on the MOOC 5 page on Coursera. Lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-capstone">5.1</a> introduced the whole capstone; this lesson goes deep on the design phase. The coding phase is <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-3-pha-code">lesson 5.3</a> and validation and submission are <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-4-kiem-sua-nop">lesson 5.4</a> — not repeated here.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Goals &amp; users</span><span class="lz-d">Who does this site help, and with what?</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Sitemap</span><span class="lz-d">Which pages exist and how are they connected?</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Wireframe</span><span class="lz-d">Which blocks go on each page, in what priority order?</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Style guide</span><span class="lz-d">Colours, type and spacing fixed once.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Check against the brief</span><span class="lz-d">Every requirement has a place in the design.</span></div>
</div>

<h3>Part 0 — Why design before you code</h3>
<p><strong>Analogy:</strong> building a house with no blueprint. You pour the concrete, then remember you need a staircase and have to knock a wall down. A website is the same: adding one page to the menu after you wrote 8 pages means editing 8 places. A blueprint is cheap because it costs only paper and a pencil; fixing a finished building is expensive.</p>
<p><strong>A link to what you already know.</strong> You study Node.js, so you know that before writing controllers you think up the list of routes and the database schema. The design phase of a website is the same habit:</p>
<table>
<thead><tr><th>What you do when building a backend</th><th>The matching job in web design</th></tr></thead>
<tbody>
<tr><td>List of routes / endpoints</td><td><strong>Sitemap</strong> (a tree of the site's pages)</td></tr>
<tr><td>Data contract for each endpoint</td><td><strong>Wireframe</strong> (which blocks each page contains)</td></tr>
<tr><td>Shared config file / constants</td><td><strong>Style guide</strong> (colours, type, spacing)</td></tr>
<tr><td>Read the requirements before coding</td><td>Read the capstone brief and rubric</td></tr>
</tbody>
</table>
<p><strong>A real situation at university.</strong> An SWP391 team has 5 members and each builds one page. When they merge: four different blues, three button styles, two ways of aligning text. The whole team spends a session just "making it match". With a one-page style guide in week one, this would not happen. Many capstone briefs also set aside a separate design phase (read the original MOOC 5 brief to see whether that phase is submitted).</p>
<p><strong>What if you skip this phase?</strong> You can still produce a site, but three things usually happen: (1) a pretty page where users cannot find the important button; (2) pages that look made by different people; (3) when a requirement changes, edits spread everywhere. The design phase does not slow you down — it moves the "thinking" out of the "typing".</p>
<table>
<thead><tr><th>Job</th><th>Deliverable</th><th>Question it answers</th></tr></thead>
<tbody>
<tr><td>Goals &amp; users</td><td>A one-page design brief</td><td>Who is it for and what for?</td></tr>
<tr><td>Sitemap</td><td>A tree diagram of pages</td><td>Which pages exist and how do they connect?</td></tr>
<tr><td>Wireframe</td><td>One sketch per type of page</td><td>Inside each page, what goes where?</td></tr>
<tr><td>Style guide</td><td>One page of standards (colours, type, spacing, buttons)</td><td>What does the whole site look like?</td></tr>
<tr><td>Check against the brief</td><td>Checklist: requirement → evidence</td><td>Did I do everything the brief asks?</td></tr>
</tbody>
</table>

<h3>Part 1 — Goals and users: answer "what is this page for, and for whom" first</h3>
<p>Six terms you need: <strong>goal</strong> (what the site must achieve), <strong>audience</strong> (the group of people who will use it), <strong>persona</strong> (a made-up but specific person who stands for a group), <strong>task</strong> (what a user wants to do), <strong>CTA</strong> — <em>call to action</em> (the button or invitation such as "Register") and <strong>content inventory</strong> (a list of the content you have and must write).</p>
<p><strong>The one-line goal.</strong> Use this mould: <em>"Help [who] do [what] so that [result]."</em></p>
<ul>
<li>Weak: "Make a website for the club." — it says neither who nor what for.</li>
<li>Good: "Help first-year students read the activity schedule and register for a workshop in under a minute, so the club has enough people for its first session."</li>
</ul>
<p>The second one gives you a yardstick: later you hand the page to a friend and ask "how long does it take to register?" — that tells you whether the design works.</p>
<p><strong>Small personas — two are enough for the exercise.</strong> Example: <em>Minh, a first-year student, on a phone, with flaky dorm internet, wants to know "is this club right for a beginner?"</em> And <em>Lan, who has poor eyesight and uses a screen reader (software that reads the page aloud), needs buttons and labels that read clearly.</em> The second persona reminds you that users are not only people with good eyes and fast internet; lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">1.8</a> taught accessibility, and here we bring it in at design time.</p>
<p><strong>Take a content inventory before drawing.</strong> List: how many paragraphs? who writes them? are there real photos yet? Reason: a wireframe drawn with "Lorem ipsum" (placeholder Latin text) looks fine, but real content is longer, shorter or missing, and breaks the layout. For the capstone, write short, real content from the start.</p>
<p><strong>What if…?</strong> If you build a page with everything on it but the "Register" button sits at the bottom of the footer, users will not see it — the goal already named the number-one task, so the button must sit where the eye lands first.</p>
<p>A design brief template you can copy into a text file and fill in:</p>
<pre><code class="language-text">GOAL (1 sentence): Help [who] do [what] so that [result].
MAIN USERS:
  Persona 1: fake name · job · device · what they need · what makes them leave
  Persona 2: …
The 3 MOST IMPORTANT TASKS users must do on the site:
  1) …   2) …   3) …
THE ACTION I WANT THEM TO TAKE (CTA): …
CONTENT I HAVE / MUST WRITE: …
HOW I WILL KNOW IT WORKED: …</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — writing "everyone" as the audience.</strong> Designing for everyone means designing for no one: you do not know what to prioritise. Pick one main group (say first-year students) and write it down; other groups only need to be "not blocked" (for instance they can still read it with a screen reader).</p></div>
<div class="note-ct">Working out users and requirements is a whole subject of its own, taught after SWE202c: <a href="/academy/courses/software-requirements">SWR302 — Software Requirements</a>. In WED201c you only need the short version: one goal sentence, two personas, three tasks.</div>

<h3>Part 2 — Sitemap: the map of pages and the paths between them</h3>
<p>A <strong>sitemap</strong> is a tree showing which pages a site has, which page sits under which, and (when needed) which page links to which. <strong>Analogy:</strong> the floor directory in a shopping mall — "Floor 1: fashion, Floor 2: food" — so visitors know where to go before they walk in.</p>
<p>For you, a sitemap is the same thing as a route table. Next.js is the framework cuongthai.com uses for its interface; its App Router style turns the <code>app/</code> folder into a sitemap written as folders: every folder is one segment of the URL path.</p>
<pre><code class="language-text">Path in the sitemap   /su-kien/workshop-git
Next.js (App Router)       app/su-kien/workshop-git/page.tsx
Express                    app.get('/su-kien/workshop-git', handler)</code></pre>
<p>There are three decisions when drawing a sitemap:</p>
<ul>
<li><strong>Hierarchy</strong> — which page is a main section, which is a sub-page. For example "Events" is a main section and "Git Workshop" sits under it.</li>
<li><strong>Label</strong> — use the words users say, not internal words. A newcomer looks for "Register", not "Recruitment, batch 12".</li>
<li><strong>Cross-links</strong> — an important task (registering) should be reachable from several places, not only from the menu.</li>
</ul>
<p><strong>A sitemap written as data — run it.</strong> To "see" a sitemap, I wrote it as a JavaScript object and let Node print the tree, count the clicks from the home page to every page, and find <strong>orphan pages</strong> (pages that exist but that no page links to). This file runs on Node, no browser needed; lessons 3.5–3.6 taught objects, arrays and functions, and you only need to read the main idea:</p>
<div class="callout ok"><strong>This is a READING part, not an exam part.</strong> The code below uses a few things lessons 3.5–3.6 did not teach; you do not need to be able to write it yourself, only to follow four ideas:
<ul>
<li><strong>Walking a tree = a function that calls itself for each child.</strong> <code>(function duyet(…) { … })(site, null, '')</code> means "define a function and call it straight away" (the wrapping brackets and the <code>(…)</code> at the end). Inside the body there is a line <code>duyet(c, …)</code> for every child page, so the function visits the whole tree without knowing in advance how deep it is (this technique is called <em>recursion</em>). <code>.replace('//','/')</code> only patches a doubled <code>/</code> when joining paths.</li>
<li><strong><code>Map</code> = a table of key → value</strong> (like an object, used with <code>.get</code>, <code>.set</code>, <code>.has</code>). Here the key is a page's path and the value is the list of pages it links to.</li>
<li><strong><code>hang</code> = a queue.</strong> <code>hang.shift()</code> takes the page at the front, then its children are added at the back. So we go layer by layer: every page 1 click from home is done before any page 2 clicks away, which means the first time we meet a page is the shortest route to it.</li>
<li><strong><code>??</code> = "if the left side is missing, use the right side".</strong> <code>lanBam.get(t.dd) ?? '?'</code> prints <code>?</code> for a page nobody can click through to.</li>
</ul></div>
<pre><code class="language-javascript">// A sitemap written as DATA: page tree -&gt; print the tree, URL paths, depth in clicks, orphan pages.
const site = {
  slug: '', tieuDe: 'Trang chủ',
  con: [
    { slug: 'gioi-thieu', tieuDe: 'Giới thiệu', con: [
      { slug: 'lich-su', tieuDe: 'Lịch sử CLB' },
      { slug: 'ban-chu-nhiem', tieuDe: 'Ban chủ nhiệm' } ] },
    { slug: 'su-kien', tieuDe: 'Sự kiện', con: [
      { slug: 'workshop-git', tieuDe: 'Workshop Git' },
      { slug: 'hackathon', tieuDe: 'Hackathon' } ] },
    { slug: 'du-an', tieuDe: 'Dự án' },
    { slug: 'dang-ky', tieuDe: 'Đăng ký tham gia' },
    { slug: 'lien-he', tieuDe: 'Liên hệ' },
  ],
};

// 1) Walk the tree: collect a list of pages with path and parent
const trang = [];
(function duyet(nut, cha, duongDan) {
  const dd = nut.slug === '' ? '/' : &#96;&#36;{duongDan}/&#36;{nut.slug}&#96;.replace('//', '/');
  trang.push({ dd, tieuDe: nut.tieuDe, cha, tang: dd === '/' ? 0 : dd.split('/').length - 1 });
  for (const c of nut.con ?? []) duyet(c, dd, dd === '/' ? '' : dd);
})(site, null, '');

// 2) Print the tree
console.log('--- CÂY TRANG ---');
for (const t of trang) console.log(&#96;&#36;{'  '.repeat(t.tang)}&#36;{t.tang ? '└ ' : ''}&#36;{t.tieuDe}  &#36;{t.dd}&#96;);

// 3) Links: parent -&gt; child (menu / index page) + extra links (buttons on a page)
const lienKet = new Map(trang.map((t) =&gt; [t.dd, []]));
for (const t of trang) if (t.cha) lienKet.get(t.cha).push(t.dd);
lienKet.get('/').push('/dang-ky');                 // "Register" button on the home page
lienKet.get('/su-kien/workshop-git').push('/dang-ky'); // "Register" button on the event page

// 4) Report: clicks from the home page (breadth-first walk) + orphan pages (nobody links to them)
function baoCao(ten, lk) {
  const lanBam = new Map([['/', 0]]);
  const hang = ['/'];
  while (hang.length) {
    const x = hang.shift();
    for (const y of lk.get(x)) if (!lanBam.has(y)) { lanBam.set(y, lanBam.get(x) + 1); hang.push(y); }
  }
  console.log(&#96;&#92;n--- &#36;{ten} ---&#96;);
  for (const t of trang) console.log(&#96;&#36;{String(lanBam.get(t.dd) ?? '?').padStart(2)}  &#36;{t.dd}&#96;);
  const coTroToi = new Set([...lk.values()].flat());
  const moCoi = trang.filter((t) =&gt; t.dd !== '/' &amp;&amp; !coTroToi.has(t.dd)).map((t) =&gt; t.dd);
  console.log(&#96;Tổng số trang: &#36;{trang.length} | sâu nhất: &#36;{Math.max(...lanBam.values())} lần bấm | mồ côi: &#36;{moCoi.length ? moCoi.join(', ') : 'không có'}&#96;);
}
baoCao('SỐ LẦN BẤM TỪ TRANG CHỦ', lienKet);

// 5) Try "forgot a link": remove the arrow /su-kien -&gt; /su-kien/hackathon
const lkLoi = new Map([...lienKet].map(([k, v]) =&gt; [k, [...v]]));
lkLoi.set('/su-kien', lkLoi.get('/su-kien').filter((y) =&gt; y !== '/su-kien/hackathon'));
baoCao('SAU KHI QUÊN LIÊN KẾT TỚI HACKATHON', lkLoi);</code></pre>
<p>Run <code>node 01-sitemap.mjs</code> and you will see:</p>
<div class="out"><div class="out">--- CÂY TRANG ---
Trang chủ  /
  └ Giới thiệu  /gioi-thieu
    └ Lịch sử CLB  /gioi-thieu/lich-su
    └ Ban chủ nhiệm  /gioi-thieu/ban-chu-nhiem
  └ Sự kiện  /su-kien
    └ Workshop Git  /su-kien/workshop-git
    └ Hackathon  /su-kien/hackathon
  └ Dự án  /du-an
  └ Đăng ký tham gia  /dang-ky
  └ Liên hệ  /lien-he

--- SỐ LẦN BẤM TỪ TRANG CHỦ ---
 0  /
 1  /gioi-thieu
 2  /gioi-thieu/lich-su
 2  /gioi-thieu/ban-chu-nhiem
 1  /su-kien
 2  /su-kien/workshop-git
 2  /su-kien/hackathon
 1  /du-an
 1  /dang-ky
 1  /lien-he
Tổng số trang: 10 | sâu nhất: 2 lần bấm | mồ côi: không có

--- SAU KHI QUÊN LIÊN KẾT TỚI HACKATHON ---
 0  /
 1  /gioi-thieu
 2  /gioi-thieu/lich-su
 2  /gioi-thieu/ban-chu-nhiem
 1  /su-kien
 2  /su-kien/workshop-git
 ?  /su-kien/hackathon
 1  /du-an
 1  /dang-ky
 1  /lien-he
Tổng số trang: 10 | sâu nhất: 2 lần bấm | mồ côi: /su-kien/hackathon</div></div>
<p><strong>Reading the output.</strong> The first part is the tree with the path on the right — which is exactly the future route list. Every page is at most 2 clicks from the home page. The extra "Register" button placed on the Git Workshop page (two clicks from home) lets someone reading about an event reach <code>/dang-ky</code> in one click, without going back to the home page. The last part is the "forgot a link" experiment: remove the arrow from <code>/su-kien</code> to <code>/su-kien/hackathon</code>; the Hackathon page still exists but <strong>nobody can click their way to it</strong> (the <code>?</code>) — an orphan page. In real code this mistake is tiny: forgetting one <code>&lt;a&gt;</code> tag.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Level 0</span><span class="lz-v">Home page <code>/</code> — everyone starts here.</span></div>
<div class="lz-layer"><span class="lz-k">Level 1</span><span class="lz-v">Main menu sections: About · Events · Projects · Register · Contact.</span></div>
<div class="lz-layer"><span class="lz-k">Level 2</span><span class="lz-v">Sub-pages: Club history, Board, Git Workshop, Hackathon.</span></div>
<div class="lz-layer"><span class="lz-k">Cross-links</span><span class="lz-v">The "Register" button on the home page and on the event page — the important task is clickable from several places.</span></div>
</div>
<p><strong>A tip: test with real people.</strong> Write each section on a slip of paper and ask three friends to sort the slips into groups the way they think (this technique is called <em>card sorting</em>). If all three put "Club history" under "About", your labels are right; if you get three different groupings, rename or merge sections.</p>
<p>Keep the map shallow, because every extra level is another click and another place to get lost. A rule of thumb in circulation says important tasks should be reachable within a few clicks; treat it as a hint, not a law, and check it by giving a real person a task and timing it.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — confusing a sitemap with sitemap.xml.</strong> The site map in this lesson is a drawing for <em>designers and users</em>. <code>sitemap.xml</code> is a file listing URLs for <em>search engines</em> to read. Same name, different purpose. If an exam asks "which document describes the structure of the pages for planning", the answer is the tree-shaped sitemap. The XML file is covered in lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-4-seo-hieu-nang">A.4</a>.</p></div>

<h3>Part 3 — Wireframe: sketch each screen with grey boxes</h3>
<p>A <strong>wireframe</strong> is a simple drawing showing which blocks a page contains, in what order, and how big. <strong>Analogy:</strong> a floor plan of an apartment — only walls, doors and where the bed goes; no paint, no furniture shopping yet. The purpose is to discuss <em>structure</em>, not colour or fonts.</p>
<table>
<thead><tr><th>Level</th><th>What it is</th><th>Use it when</th></tr></thead>
<tbody>
<tr><td>Sketch / low-fidelity wireframe</td><td>Hand-drawn on paper, only boxes and lines</td><td>Exploring ideas, very fast and cheap</td></tr>
<tr><td>High-fidelity wireframe</td><td>Drawn in a tool, real sizes and text but still grey</td><td>Fixing the layout before coding</td></tr>
<tr><td>Mockup</td><td>A still image with colours, fonts and real photos</td><td>Getting the client or team to approve the look</td></tr>
<tr><td>Prototype</td><td>Clickable, can move between pages (but not real code)</td><td>Testing the flow with real people</td></tr>
</tbody>
</table>
<p><strong>Drawing on paper — how.</strong></p>
<ol>
<li>Take an A4 sheet or a notebook page and divide it into 4–6 small phone-sized frames. Draw the <strong>phone screen first</strong> (the mobile-first thinking of lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">4.2</a>), because a narrow frame forces you to choose what matters most.</li>
<li>Use consistent symbols: a rectangle with two diagonals = image; a few horizontal lines = a paragraph; a rectangle with a word = a button; one thick bar = a heading.</li>
<li>Arrange by the priority fixed in Part 1: the most important thing at the top and the largest.</li>
<li>Number the blocks and add short notes beside them ("1 = logo, links to home").</li>
<li>Draw one more version for a wide screen, where blocks become columns.</li>
<li>Hand it to a friend and ask: "Whose page is this? Where do you click to register?" If they hesitate, fix it before coding.</li>
</ol>
<p><strong>Drawing in Figma.</strong> Figma is a design tool that runs in the browser, with a free plan for individuals (terms may change; see Figma's own site). Three actions are enough for a wireframe: create a <em>Frame</em> (a screen-sized board, key <code>F</code>, pick Phone or Desktop in the right sidebar), draw a <em>Rectangle</em> (key <code>R</code>) and type with <em>Text</em> (key <code>T</code>). There is a feature called <em>auto layout</em> (blocks arrange themselves in a row or column with spacing) that you will find very much like Flexbox from lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-10-flexbox">2.10</a>. Menu names and shortcuts may differ between Figma versions. To learn this skill in more depth: <a href="/courses/web-foundations/learn?lessonSlug=wf-3-5b-wireframes">web-foundations lesson 3.5b — Wireframes for programmers</a>; for UX thinking in general see the course <a href="/courses/ux-ui-for-developers">UX/UI for Developers</a>.</p>
<p><strong>A wireframe in HTML — run it.</strong> There is a way to "see" a wireframe: build it in HTML/CSS using only grey and borders. The file below is the club home-page wireframe: a header (logo + menu), a hero (heading, placeholder image, button), three event cards and a footer. A box with diagonals is a placeholder image. The three cards use Grid: 1 column on narrow screens, 3 columns from 700px (syntax you learned in lessons <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-11-grid">2.11</a> and <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">4.2</a>).</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Wireframe trang chủ CLB Lập trình&lt;/title&gt;
  &lt;style&gt;
    /* WIREFRAME: grey only, plain borders, rectangles. NO colour, NO fancy fonts. */
    * { box-sizing: border-box; }
    body { margin: 0; font: 16px/1.5 Arial, sans-serif; color: #333; background: #fff; }
    .khung { border: 2px solid #666; background: #eee; padding: 16px; }
    .anh { border: 2px solid #666; background: linear-gradient(to top right, transparent 49%, #666 50%, transparent 51%),
                                  linear-gradient(to bottom right, transparent 49%, #666 50%, transparent 51%); min-height: 140px; }
    .nut { display: inline-block; border: 2px solid #666; padding: 8px 16px; background: #fff; font-weight: bold; }
    .trang { max-width: 1000px; margin: 0 auto; padding: 16px; display: grid; gap: 16px; }
    header { display: flex; justify-content: space-between; align-items: center; }
    nav { display: flex; gap: 16px; }
    .the { display: grid; gap: 16px; }
    @media (min-width: 700px) { .the { grid-template-columns: repeat(3, 1fr); } }  /* mobile-first: 1 column -&gt; 3 columns */
    .ghi { font-size: 13px; color: #666; }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;div class="trang"&gt;
    &lt;header class="khung"&gt;
      &lt;strong&gt;[LOGO]&lt;/strong&gt;
      &lt;nav&gt;&lt;span&gt;Giới thiệu&lt;/span&gt;&lt;span&gt;Sự kiện&lt;/span&gt;&lt;span&gt;Dự án&lt;/span&gt;&lt;span&gt;Liên hệ&lt;/span&gt;&lt;/nav&gt;
    &lt;/header&gt;
    &lt;section class="khung"&gt;
      &lt;h1&gt;Cùng nhau viết mã, mỗi tuần một bước&lt;/h1&gt;
      &lt;p&gt;CLB Lập trình mở cửa cho mọi sinh viên, kể cả người mới bắt đầu.&lt;/p&gt;
      &lt;div class="anh"&gt;&lt;/div&gt;
      &lt;p&gt;&lt;span class="nut"&gt;Đăng ký tham gia&lt;/span&gt;&lt;/p&gt;
    &lt;/section&gt;
    &lt;section class="the"&gt;
      &lt;article class="khung"&gt;&lt;div class="anh"&gt;&lt;/div&gt;&lt;h2&gt;Workshop Git&lt;/h2&gt;&lt;p&gt;Thứ Tư, 18:00&lt;/p&gt;&lt;/article&gt;
      &lt;article class="khung"&gt;&lt;div class="anh"&gt;&lt;/div&gt;&lt;h2&gt;Hackathon&lt;/h2&gt;&lt;p&gt;Cuối tuần&lt;/p&gt;&lt;/article&gt;
      &lt;article class="khung"&gt;&lt;div class="anh"&gt;&lt;/div&gt;&lt;h2&gt;Dự án nhóm&lt;/h2&gt;&lt;p&gt;Mở đăng ký&lt;/p&gt;&lt;/article&gt;
    &lt;/section&gt;
    &lt;footer class="khung ghi"&gt;Địa chỉ phòng sinh hoạt · Email liên hệ · Liên kết mạng xã hội&lt;/footer&gt;
  &lt;/div&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p>Save it as <code>02-wireframe-giay.html</code> and open it in a browser. You will see an all-grey page: a header frame, a hero frame with a diagonal box, three cards side by side, a footer frame. Press <strong>F12</strong> (Windows) or <strong>Cmd+Option+I</strong> (Mac) to open DevTools, click the device icon (device toolbar, or <strong>Ctrl/Cmd+Shift+M</strong>) and drag the width narrower: the three cards become one column once the width is below 700px. In the Elements tab, look at <code>&lt;section class="the"&gt;</code> with a <code>grid</code> badge next to it; click the badge and Chrome draws the grid over the page.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Phone</span><span class="lz-t">1 column</span><span class="lz-d">Header → hero → 3 cards stacked → footer.</span></div>
  <div class="lz-step"><span class="lz-k">From 700px</span><span class="lz-t">3 columns</span><span class="lz-d">Header → hero → 3 cards side by side → footer.</span></div>
</div>
<div class="callout ok"><strong>Why all grey?</strong> If you colour it at once, viewers will discuss "this colour is ugly" instead of "is the Register button in the right place?". Grey keeps the discussion on structure. Colour is the style guide's job in Part 4.</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — using "Lorem ipsum" and beautiful photos in a wireframe.</strong> Placeholder text is usually tidier than real text, so the layout breaks when you put real content in. Use real words (even short ones), and use a box with diagonals instead of a photo so viewers are not pulled into the picture.</p></div>

<h3>Part 4 — Style guide: choose colours, fonts and spacing once, use them everywhere</h3>
<p>A <strong>style guide</strong> is a document recording visual decisions: the colour palette, fonts and type sizes, the spacing steps, the look of buttons and inputs. <strong>Analogy:</strong> a fixed menu at a restaurant — whichever cook is on duty makes the same dish because there is a recipe. For a programmer it is a shared config file: you do not paste the number <code>#1d4ed8</code> in 40 places, you name it once.</p>

<h3>4a — Colour</h3>
<p>Choose colours by <strong>role</strong>, not by taste:</p>
<div class="kv-grid">
<div class="kv"><span class="k">ink (main text colour)</span><span class="v">Text colour for paragraphs and headings; very dark so it reads easily.</span></div>
<div class="kv"><span class="k">muted (secondary text)</span><span class="v">Notes and descriptions; lighter than ink but still with enough contrast.</span></div>
<div class="kv"><span class="k">bg / surface (backgrounds)</span><span class="v">Page background and card/block background.</span></div>
<div class="kv"><span class="k">primary</span><span class="v">The brand colour, used for main buttons and links.</span></div>
<div class="kv"><span class="k">accent</span><span class="v">A second colour used sparingly to lead the eye to one spot.</span></div>
<div class="kv"><span class="k">semantic colours</span><span class="v">Error (red), success (green): colours with a fixed meaning.</span></div>
</div>
<p>A rule of thumb often passed around is "60-30-10": about 60% of the area is the background colour, 30% a secondary colour, 10% the accent. Treat it as a hint, not a rule: the real point is that an accent colour must be <strong>rare</strong> to stand out.</p>
<p><strong>Every text/background pair must be measured for contrast.</strong> The contrast ratio compares the brightness of two colours, from 1:1 (identical) to 21:1 (black on white). The WCAG 2.2 standard (introduced in lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">1.8</a>) sets these thresholds:</p>
<table>
<thead><tr><th>Kind</th><th>Minimum threshold (level AA)</th></tr></thead>
<tbody>
<tr><td>Normal text</td><td>4.5 : 1</td></tr>
<tr><td>Large text (from 24px, or from about 18.66px if bold)</td><td>3 : 1</td></tr>
<tr><td>UI components that must be recognised (input borders, icons)</td><td>3 : 1</td></tr>
<tr><td>Enhanced level (AAA) for normal text</td><td>7 : 1</td></tr>
</tbody>
</table>
<p>You do not need to memorise the formula; you need to know what it measures. Still, I wrote it as a function so you can see it is not magic: four steps turn a hex colour into a brightness, then take a ratio. The function sits in its own file so other files can reuse it:</p>
<pre><code class="language-javascript">// Compute the contrast ratio with the WCAG formula.
// 1) '#rrggbb' -&gt; [r,g,b] 0..255
const rgb = (hex) =&gt; [1, 3, 5].map((i) =&gt; parseInt(hex.slice(i, i + 2), 16));
// 2) sRGB channel -&gt; linear (undo the "gamma" curve)
const tuyenTinh = (c) =&gt; { const s = c / 255; return s &lt;= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
// 3) relative luminance: 0 (black) .. 1 (white)
const doSang = (hex) =&gt; { const [r, g, b] = rgb(hex).map(tuyenTinh); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
// 4) ratio = (lighter + 0.05) / (darker + 0.05)
export function tiLe(a, b) {
  const [x, y] = [doSang(a), doSang(b)].sort((p, q) =&gt; q - p);
  return (x + 0.05) / (y + 0.05);
}</code></pre>
<p>The second file measures the colour pairs of the style guide. Notice the "trap" pairs I put in on purpose:</p>
<pre><code class="language-javascript">// Measure the style guide's colour pairs against the WCAG thresholds (4.5:1 normal text, 3:1 UI components).
import { tiLe } from './00-lib-tuong-phan.mjs';
const danhGia = (r, nguong) =&gt; (r &gt;= nguong ? 'ĐẠT' : 'TRƯỢT');

const cap = [
  ['Chữ chính (ink) trên nền trắng', '#1f2937', '#ffffff', 4.5],
  ['Chữ phụ (muted) trên nền trắng', '#4b5563', '#ffffff', 4.5],
  ['Chữ phụ (muted) trên nền xám nhạt', '#4b5563', '#f3f4f6', 4.5],
  ['Chữ xám #777777 trên nền trắng', '#777777', '#ffffff', 4.5],
  ['Chữ xám #767676 trên nền trắng', '#767676', '#ffffff', 4.5],
  ['Chữ placeholder #9ca3af trên trắng', '#9ca3af', '#ffffff', 4.5],
  ['Chữ trắng trên nút xanh (primary)', '#ffffff', '#1d4ed8', 4.5],
  ['Chữ trắng trên nút cam #f59e0b', '#ffffff', '#f59e0b', 4.5],
  ['Chữ tối (ink) trên nút cam #f59e0b', '#1f2937', '#f59e0b', 4.5],
  ['Chữ lỗi đỏ #b91c1c trên nền trắng', '#b91c1c', '#ffffff', 4.5],
  ['Chữ ink trên nút xanh hover (lỗi cũ)', '#1f2937', '#1e40af', 4.5],
  ['Chữ ink trên nút cam hover #d98a06', '#1f2937', '#d98a06', 4.5],
  ['Viền focus cam #f59e0b trên trắng', '#f59e0b', '#ffffff', 3],
  ['Viền focus ink #1f2937 trên trắng', '#1f2937', '#ffffff', 3],
  ['Viền focus ink trên nút cam #f59e0b', '#1f2937', '#f59e0b', 3],
  ['Viền ô nhập #d1d5db trên nền trắng', '#d1d5db', '#ffffff', 3],
  ['Viền ô nhập #6b7280 trên nền trắng', '#6b7280', '#ffffff', 3],
];
console.log('Mô tả'.padEnd(40) + 'Tỉ lệ'.padStart(8) + '  Ngưỡng  Kết quả');
for (const [mt, chu, nen, nguong] of cap) {
  const r = tiLe(chu, nen);
  console.log(mt.padEnd(40) + (r.toFixed(2) + ':1').padStart(8) + '  ' + (nguong + ':1').padEnd(6) + '  ' + danhGia(r, nguong));
}</code></pre>
<div class="out"><div class="out">Mô tả                                      Tỉ lệ  Ngưỡng  Kết quả
Chữ chính (ink) trên nền trắng           14.68:1  4.5:1   ĐẠT
Chữ phụ (muted) trên nền trắng            7.56:1  4.5:1   ĐẠT
Chữ phụ (muted) trên nền xám nhạt         6.87:1  4.5:1   ĐẠT
Chữ xám #777777 trên nền trắng            4.48:1  4.5:1   TRƯỢT
Chữ xám #767676 trên nền trắng            4.54:1  4.5:1   ĐẠT
Chữ placeholder #9ca3af trên trắng        2.54:1  4.5:1   TRƯỢT
Chữ trắng trên nút xanh (primary)         6.70:1  4.5:1   ĐẠT
Chữ trắng trên nút cam #f59e0b            2.15:1  4.5:1   TRƯỢT
Chữ tối (ink) trên nút cam #f59e0b        6.83:1  4.5:1   ĐẠT
Chữ lỗi đỏ #b91c1c trên nền trắng         6.47:1  4.5:1   ĐẠT
Chữ ink trên nút xanh hover (lỗi cũ)      1.68:1  4.5:1   TRƯỢT
Chữ ink trên nút cam hover #d98a06        5.30:1  4.5:1   ĐẠT
Viền focus cam #f59e0b trên trắng         2.15:1  3:1     TRƯỢT
Viền focus ink #1f2937 trên trắng        14.68:1  3:1     ĐẠT
Viền focus ink trên nút cam #f59e0b       6.83:1  3:1     ĐẠT
Viền ô nhập #d1d5db trên nền trắng        1.47:1  3:1     TRƯỢT
Viền ô nhập #6b7280 trên nền trắng        4.83:1  3:1     ĐẠT</div></div>
<p><strong>Reading the output</strong> (the words in the right-hand column are Vietnamese: ĐẠT = pass, TRƯỢT = fail). (1) Main and secondary text on white both pass. (2) <code>#777777</code> on white is 4.48 — it <strong>fails by just 0.02</strong>, while <code>#767676</code> passes at 4.54; this is the famous pair between "the lightest grey that still passes" and "a grey that looks almost the same but fails". (3) White text on the orange button fails (2.15), but <em>dark</em> text on the orange button passes (6.83): that is why the style guide says "accent is only a background, text on it must be ink". (4) A pale input border <code>#d1d5db</code> is only 1.47:1, below the 3:1 threshold; changing to <code>#6b7280</code> passes. (5) Your users do not see colours the way you do: sunlight outdoors, a phone dimmed to save battery, or weaker eyesight. The numbers save you from guessing. (6) The three lines after the text group are the bug my first style guide had: <code>.btn:hover</code> is more specific than <code>.btn-accent</code>, so hovering the orange button painted a dark-blue <code>#1e40af</code> background over it while the text stayed ink — 1.68:1, almost unreadable. The fix uses a deeper orange <code>#d98a06</code> with ink text: 5.30:1, a pass. (7) The 3:1 threshold also applies to the <strong>focus ring</strong>. An orange <code>#f59e0b</code> ring on white is only 2.15:1 (fail), and on the orange button itself it has the same colour as the button so it vanishes; an ink <code>#1f2937</code> ring passes with 14.68:1 on white and 6.83:1 beside the orange button.</p>
<p>In Chrome DevTools, when you click the colour swatch of a <code>color</code> property in the Styles tab, the colour picker shows the contrast ratio with a tick — use it for a quick check. The annual WebAIM Million report (WebAIM is an accessibility research organisation; it scans the home pages of a million websites) has for many years recorded <strong>low-contrast text</strong> as the most common accessibility failure. So the mistake is not rare: you will make it too if you do not measure.</p>
<p>One more principle (WCAG 1.4.1, Use of Color): do not use <strong>colour alone</strong> to carry meaning. An error message that only turns red tells nothing to a colour-blind person; add an icon or the word "Error:". For how to write colours in CSS (hex, rgb, hsl) see lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-8-don-vi-mau-nen">2.8</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — picking a grey that "looks fine" by eye.</strong> <code>#aaaaaa</code> or <code>#999999</code> on white looks "elegant" on your good screen but scores only 2.32 and 2.85 — far below 4.5:1. Always measure with numbers; do not trust your eyes.</p></div>

<h3>4b — Type</h3>
<ul>
<li><strong>At most two font families.</strong> One for headings (it may have personality), one for body text (easy to read). Three or more usually clutters the page. A <em>font stack</em> (list of fallback fonts) is written like <code>system-ui, "Segoe UI", Roboto, Arial, sans-serif</code>: the browser tries the first font and, if it is missing, the next (see lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-typography">2.4</a>).</li>
<li><strong>A type scale.</strong> Instead of a whim at every spot (17px, 22px, 13px…), choose a series of sizes that grow by one ratio, for example 1.25. Use only sizes from the series.</li>
<li><strong>Line height</strong> for body text is around 1.5 so the eye moves to the next line easily; large headings can be tighter (around 1.2).</li>
<li><strong>Line length.</strong> Lines that are too long make it hard for the eye to find the next line. A common piece of advice in print and web typography is roughly 45–75 characters per line; in CSS you limit it with the <code>max-width</code> of the text block.</li>
</ul>
<p><strong>Where do fonts come from?</strong> Two routes.</p>
<ul>
<li><strong>System fonts</strong> (<code>system-ui</code>, Arial, Segoe UI…) are already on the user's device, so <strong>nothing is downloaded</strong>: text appears at once and the page stays light. The price is that type looks slightly different on Windows, Mac and phones. This is the choice made by <code>03-style-guide.css</code> in this lesson.</li>
<li><strong>Web fonts.</strong> For type with personality, you embed a free font library such as Google Fonts with a <code>&lt;link&gt;</code> tag in <code>&lt;head&gt;</code>, then use the font's name in <code>font-family</code> (with a fallback at the end). The second way is to store the font file on your own site and declare it with <code>@font-face</code>.</li>
</ul>
<pre><code class="language-html">&lt;!-- In &lt;head&gt;: embed two font families from Google Fonts (request only the weights you need) --&gt;
&lt;link href="https://fonts.googleapis.com/css2?family=Poppins:wght@700&amp;family=Inter:wght@400;700&amp;display=swap" rel="stylesheet"&gt;

/* In CSS: the font name + a fallback at the end */
h1, h2 { font-family: "Poppins", system-ui, sans-serif; }
body   { font-family: "Inter", system-ui, sans-serif; }</code></pre>
<p><strong>Choosing a pair.</strong> Apply the Contrast principle straight away: a heading font with personality (for example Poppins, round and geometric) and a neutral body font that reads well when small (for example Inter), or use a single family and vary the weight. Avoid two fonts that are <em>almost</em> alike: a tiny difference looks like a mistake rather than a decision. Try your favourite pair on the Google Fonts site before you commit.</p>
<p><strong>The cost of web fonts:</strong> every font family and every weight is one more file to download, which slows the page, especially on mobile data. Request only the weights you really use (for example 400 and 700); the <code>display=swap</code> parameter shows text at once in the fallback font and swaps to the nice font later. How to measure the effect of fonts on speed is in lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-5-thu-nghiem-kiem-tra">4.5</a>.</p>
<h3>4c — Spacing</h3>
<p>As with type sizes, choose a spacing scale. A popular way is multiples of 4px (or 8px): 4, 8, 12, 16, 24, 32, 48… (this is an industry convention, not a W3C standard). The benefit: you stop asking "20px or 22px?". It has a few steps, not every number: <code>20px</code> is a multiple of 4 but is not on this scale, forcing you to pick 16 or 24 — and that very lack of choice is what makes a page tidy.</p>
<p>Run the file below to print the type scale and the spacing scale, and to check whether a few margin values sit on the scale:</p>
<pre><code class="language-javascript">// A type-size scale (multiply by one ratio) and a spacing scale (multiples of 4px).
const goc = 16;       // base font size, px
const tiLeThang = 1.25;
console.log('--- THANG CHỮ: gốc 16px, tỉ lệ 1.25 ---');
console.log('bậc  px       rem');
for (let b = -1; b &lt;= 5; b++) {
  const px = goc * tiLeThang ** b;
  console.log(String(b).padStart(3) + '  ' + px.toFixed(2).padStart(6) + '  ' + (px / goc).toFixed(3));
}

console.log('&#92;n--- THANG KHOẢNG CÁCH: đơn vị 4px ---');
const bac = { 's-1': 1, 's-2': 2, 's-3': 3, 's-4': 4, 's-5': 6, 's-6': 8, 's-7': 12, 's-8': 16 };
for (const [ten, k] of Object.entries(bac)) console.log(ten.padEnd(4) + String(k * 4).padStart(3) + 'px = ' + (k * 4 / 16) + 'rem');

console.log('&#92;n--- KIỂM: giá trị margin trong trang có nằm trên thang không? ---');
const thang = new Set(Object.values(bac).map((k) =&gt; k * 4));
for (const v of [8, 16, 20, 24, 30, 32]) console.log(String(v).padStart(2) + 'px  ' + (thang.has(v) ? 'trên thang' : 'LỆCH THANG'));</code></pre>
<div class="out"><div class="out">--- THANG CHỮ: gốc 16px, tỉ lệ 1.25 ---
bậc  px       rem
 -1   12.80  0.800
  0   16.00  1.000
  1   20.00  1.250
  2   25.00  1.563
  3   31.25  1.953
  4   39.06  2.441
  5   48.83  3.052

--- THANG KHOẢNG CÁCH: đơn vị 4px ---
s-1   4px = 0.25rem
s-2   8px = 0.5rem
s-3  12px = 0.75rem
s-4  16px = 1rem
s-5  24px = 1.5rem
s-6  32px = 2rem
s-7  48px = 3rem
s-8  64px = 4rem

--- KIỂM: giá trị margin trong trang có nằm trên thang không? ---
 8px  trên thang
16px  trên thang
20px  LỆCH THANG
24px  trên thang
30px  LỆCH THANG
32px  trên thang</div></div>
<p><strong>Reading the output</strong> (Vietnamese headings: THANG CHỮ = type scale, THANG KHOẢNG CÁCH = spacing scale, LỆCH THANG = off the scale, trên thang = on the scale). The <code>rem</code> column is the value you paste into CSS (1rem = 16px if the user has not changed the browser's base font size; see lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">4.3</a>). Step 2 is 25.00px, step 3 is 31.25px. At the end, <code>20px</code> and <code>30px</code> are flagged as off the scale.</p>
<h3>4d — Components and states</h3>
<p>A style guide also describes a few <strong>components</strong> (pieces of interface used again and again) such as buttons and inputs, with their <strong>states</strong>: normal, hover (<code>:hover</code>), selected by keyboard (<code>:focus-visible</code>), disabled. The last two are an accessibility matter: keyboard users need to see where they are, so do not remove the focus outline without replacing it with something else (lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-pseudo-position">2.5</a> taught pseudo-classes). Every state must also pass a measurement: the hover background must still contrast enough with the text (4.5:1), and the focus ring must contrast enough with the background (3:1).</p>
<h3>4e — Write the style guide as CSS variables</h3>
<p>A <strong>CSS variable</strong> (custom property) is declared with two dashes in front of its name, usually inside <code>:root</code> (the root element, which every other element inherits from), and used with <code>var(--name)</code>. It is like a constant in code: change the value in one place and everywhere that uses it follows. (CSS variables and other modern CSS features are taught properly in lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-3-css-hien-dai">A.3</a>; here we only use the most basic part.)</p>
<pre><code class="language-css">/* STYLE GUIDE written as CSS variables: change one place, the whole site follows */
:root {
  /* colour */
  --c-ink: #1f2937;       /* main text */
  --c-muted: #4b5563;     /* secondary text */
  --c-bg: #ffffff;        /* page background */
  --c-surface: #f3f4f6;   /* card / block background */
  --c-primary: #1d4ed8;   /* main buttons and links */
  --c-primary-hover: #1e40af; /* button on hover */
  --c-on-primary: #ffffff;    /* text on a primary background */
  --c-accent: #f59e0b;    /* accent: use only as a BACKGROUND, text on it must be --c-ink */
  --c-accent-hover: #d98a06;  /* nền nút accent khi rê chuột (chữ vẫn là ink) */
  --c-focus: #1f2937;     /* viền focus bàn phím (cần &gt;= 3:1 với nền) */
  --c-line: #6b7280;      /* input border (needs &gt;= 3:1) */
  --c-err: #b91c1c;       /* error */
  /* type */
  --font: system-ui, "Segoe UI", Roboto, Arial, sans-serif;
  --t-s: 0.8rem; --t-0: 1rem; --t-1: 1.25rem; --t-2: 1.563rem; --t-3: 1.953rem;
  /* spacing (multiples of 4px) */
  --s-1: 0.25rem; --s-2: 0.5rem; --s-3: 0.75rem; --s-4: 1rem; --s-5: 1.5rem; --s-6: 2rem; --s-7: 3rem;
  --r: 8px;               /* corner radius */
}
* { box-sizing: border-box; }
body { margin: 0; font: var(--t-0)/1.5 var(--font); color: var(--c-ink); background: var(--c-bg); }
h1 { font-size: var(--t-3); line-height: 1.2; margin: 0 0 var(--s-3); }
h2 { font-size: var(--t-2); line-height: 1.25; margin: 0 0 var(--s-2); }
p  { margin: 0 0 var(--s-4); }
a  { color: var(--c-primary); }

/* reusable components */
.btn { display: inline-block; font: inherit; font-weight: 700; padding: var(--s-2) var(--s-5); border: 0;
       border-radius: var(--r); background: var(--c-primary); color: var(--c-on-primary); cursor: pointer; }
.btn:hover { background: var(--c-primary-hover); }
.btn:focus-visible { outline: 3px solid var(--c-focus); outline-offset: 2px; }
.btn-accent { background: var(--c-accent); color: var(--c-ink); }
.btn-accent:hover { background: var(--c-accent-hover); color: var(--c-ink); }  /* đặt SAU .btn:hover, cùng đặc hiệu nên dòng sau thắng */
.field { display: block; width: 100%; font: inherit; padding: var(--s-2) var(--s-3);
         border: 2px solid var(--c-line); border-radius: var(--r); }
.field:focus-visible { outline: 3px solid var(--c-primary); outline-offset: 1px; }
.muted { color: var(--c-muted); }</code></pre>
<p><strong>Reading the line <code>font: var(--t-0)/1.5 var(--font)</code> on <code>body</code>.</strong> <code>font</code> is a <strong>shorthand</strong> property that packs several type properties into one line using the pattern <code>font: &lt;size&gt;/&lt;line-height&gt; &lt;family&gt;</code>. The <code>/</code> separates the size from the line height (1.5 means 1.5 times the font size). Once <code>var()</code> is replaced by the real values, the line equals <code>font-size: 1rem; line-height: 1.5; font-family: system-ui, …</code>. The shorthand is only valid when it contains both a size and a family. And <code>font: inherit</code> on <code>.btn</code> means "take the parent's type exactly" (buttons do not inherit the page's font by default).</p>
<p><strong>Reading the two hover lines.</strong> <code>.btn:hover</code> (class + pseudo-class) is more specific than <code>.btn-accent</code> (class only), so without the <code>.btn-accent:hover</code> line the blue hover background would be painted over the orange button (see item (6) above). That extra line sits <strong>after</strong> <code>.btn:hover</code> and has the same specificity, so the later one wins. The focus ring uses the variable <code>--c-focus</code> (the ink colour) instead of the accent colour.</p>
<p>Then build a showcase page so you can see the style guide with your own eyes — colours, type, spacing, buttons and an input:</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Style guide — CLB Lập trình&lt;/title&gt;
  &lt;link rel="stylesheet" href="03-style-guide.css"&gt;
  &lt;style&gt;
    .trang { max-width: 760px; margin: 0 auto; padding: var(--s-5); }
    .luoi { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: var(--s-3); margin-bottom: var(--s-5); }
    .mau { border: 1px solid var(--c-line); border-radius: var(--r); overflow: hidden; font-size: 0.8rem; }
    .mau i { display: block; height: 56px; }
    .mau span { display: block; padding: var(--s-2); }
    .ink { background: var(--c-ink); }       .muted-bg { background: var(--c-muted); }
    .surface { background: var(--c-surface); } .primary { background: var(--c-primary); }
    .accent { background: var(--c-accent); }   .err { background: var(--c-err); }
    .bars { margin-bottom: var(--s-5); }
    .bac { background: var(--c-primary); margin: 2px 0; }
    .b1 { height: var(--s-1); } .b2 { height: var(--s-2); } .b3 { height: var(--s-3); }
    .b4 { height: var(--s-4); } .b5 { height: var(--s-5); }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;main class="trang"&gt;
    &lt;h1&gt;Style guide — CLB Lập trình&lt;/h1&gt;
    &lt;p class="muted"&gt;Một trang ghi mọi lựa chọn thị giác. Mọi trang khác chỉ được dùng những thứ có ở đây.&lt;/p&gt;

    &lt;h2&gt;Màu&lt;/h2&gt;
    &lt;div class="luoi"&gt;
      &lt;div class="mau"&gt;&lt;i class="ink"&gt;&lt;/i&gt;&lt;span&gt;ink #1f2937&lt;/span&gt;&lt;/div&gt;
      &lt;div class="mau"&gt;&lt;i class="muted-bg"&gt;&lt;/i&gt;&lt;span&gt;muted #4b5563&lt;/span&gt;&lt;/div&gt;
      &lt;div class="mau"&gt;&lt;i class="surface"&gt;&lt;/i&gt;&lt;span&gt;surface #f3f4f6&lt;/span&gt;&lt;/div&gt;
      &lt;div class="mau"&gt;&lt;i class="primary"&gt;&lt;/i&gt;&lt;span&gt;primary #1d4ed8&lt;/span&gt;&lt;/div&gt;
      &lt;div class="mau"&gt;&lt;i class="accent"&gt;&lt;/i&gt;&lt;span&gt;accent #f59e0b&lt;/span&gt;&lt;/div&gt;
      &lt;div class="mau"&gt;&lt;i class="err"&gt;&lt;/i&gt;&lt;span&gt;err #b91c1c&lt;/span&gt;&lt;/div&gt;
    &lt;/div&gt;

    &lt;h2&gt;Chữ&lt;/h2&gt;
    &lt;p&gt;Đoạn văn thường (t-0), dòng cao 1.5 để mắt dễ đọc. &lt;a href="#"&gt;Liên kết trông như thế này.&lt;/a&gt;&lt;/p&gt;

    &lt;h2&gt;Khoảng cách&lt;/h2&gt;
    &lt;p class="muted"&gt;Mỗi vạch cao đúng một bậc: s-1, s-2, s-3, s-4, s-5 (từ trên xuống).&lt;/p&gt;
    &lt;div class="bars"&gt;
      &lt;div class="bac b1"&gt;&lt;/div&gt;&lt;div class="bac b2"&gt;&lt;/div&gt;&lt;div class="bac b3"&gt;&lt;/div&gt;
      &lt;div class="bac b4"&gt;&lt;/div&gt;&lt;div class="bac b5"&gt;&lt;/div&gt;
    &lt;/div&gt;

    &lt;h2&gt;Nút và ô nhập&lt;/h2&gt;
    &lt;p&gt;&lt;button class="btn"&gt;Đăng ký&lt;/button&gt; &lt;button class="btn btn-accent"&gt;Xem sự kiện&lt;/button&gt;&lt;/p&gt;
    &lt;label for="ten"&gt;Họ tên&lt;/label&gt;
    &lt;input id="ten" class="field" type="text" placeholder="Nguyễn Văn A"&gt;
  &lt;/main&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p>Save both files in the same folder and open <code>03-style-guide.html</code>. You will see six colour tiles, a paragraph with a blue link, five blue bars growing taller (each bar exactly one spacing step), two buttons (blue and orange-yellow, with dark text on the orange one) and an input with a dark-grey border. Hover the orange button: its background gets one step deeper (<code>#d98a06</code>) and the text stays dark. Press Tab to jump to a button: a 3px near-black ring appears around it (<code>:focus-visible</code>). Then do the most important experiment of this whole lesson: open DevTools, go to the <strong>Elements</strong> tab, click the <code>&lt;html&gt;</code> tag, find the <code>:root</code> block in the <strong>Styles</strong> pane and change the value of <code>--c-primary</code> to <code>#15803d</code> (green). The first button, the link and the spacing bars change colour all at once, with no per-element editing. That is the power of "repetition from a single source".</p>
<pre><code class="language-css">:root { --c-primary: #15803d; }   /* try typing this line in DevTools &gt; Styles &gt; :root */</code></pre>
<div class="callout warn"><strong>The attacker's corner.</strong> Phishing scammers love to copy the whole look of a bank or a familiar service: same colours, same logo, same fonts. A look-alike interface <strong>proves nothing</strong> about whether the page is genuine. As a user, check the address in the address bar before typing a password. As a web builder: do not treat "looks professional" as protection; protection lies in HTTPS, a domain you own, and correct authentication (see the course <a href="/courses/authentication">Authentication</a>).</div>

<h3>Part 5 — Four design principles: Contrast, Repetition, Alignment, Proximity</h3>
<p>These four principles were organised by the designer Robin Williams in the book <em>The Non-Designer's Design Book</em> (written for people who have not studied design) and are often abbreviated from the English words: <strong>Contrast, Repetition, Alignment, Proximity</strong>. You do not need to be an artist to apply them; each principle maps to concrete CSS properties.</p>
<table>
<thead><tr><th>Principle</th><th>Main idea (and analogy)</th><th>Expressed in CSS</th><th>Common mistake</th></tr></thead>
<tbody>
<tr><td><strong>Contrast</strong></td><td>If things differ, make them differ clearly. Like a fire alarm: if the sound is faint, nobody hears it.</td><td>Different size, weight (<code>font-weight</code>), colour; text colour against background</td><td>Two nearly equal sizes (17px and 18px); pale grey text</td></tr>
<tr><td><strong>Repetition</strong></td><td>Same kind, same style. Like a uniform: you can see who is on the same team.</td><td>CSS variables, reusable classes (<code>.btn</code>), one shared CSS file</td><td>Every page has its own button and its own blue</td></tr>
<tr><td><strong>Alignment</strong></td><td>Everything lines up with something else. Like text on ruled paper: the eye follows a straight edge.</td><td><code>text-align</code>, one column with a <code>max-width</code> and a shared margin, Grid/Flex</td><td>Centring everything; margins off by a few pixels</td></tr>
<tr><td><strong>Proximity</strong></td><td>Put related things close and unrelated things far apart. Like a wardrobe: shirts in one drawer, shoes in another.</td><td><code>margin</code>/<code>padding</code>/<code>gap</code>: small space inside a group, large space between groups</td><td>Every gap is 20px so no groups are visible</td></tr>
</tbody>
</table>
<p>The principles work together. Below is a <strong>before</strong> and <strong>after</strong> pair with the same content (a workshop registration form), differing only in whether the four principles are applied. First the HTML and CSS of the "before" version:</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Đăng ký Workshop Git (trước)&lt;/title&gt;
  &lt;link rel="stylesheet" href="06a-truoc.css"&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;main class="dk"&gt;
    &lt;h1&gt;Đăng ký Workshop Git&lt;/h1&gt;
    &lt;p class="mota"&gt;Thứ Tư 18:00, phòng Lab. Mang theo laptop.&lt;/p&gt;
    &lt;form&gt;
      &lt;label for="ten"&gt;Họ tên&lt;/label&gt;
      &lt;input id="ten" type="text"&gt;
      &lt;label for="mail"&gt;Email trường&lt;/label&gt;
      &lt;input id="mail" type="email"&gt;
      &lt;p class="ghi-chu"&gt;Chúng tôi chỉ dùng email để gửi nhắc lịch.&lt;/p&gt;
      &lt;button type="submit" class="nut"&gt;Đăng ký&lt;/button&gt;
    &lt;/form&gt;
  &lt;/main&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<pre><code class="language-css">/* BEFORE: every spot has its own style, no standard followed */
body { font-family: Georgia, serif; margin: 0; background: #fafafa; }
.dk { width: 520px; margin: 20px auto; padding: 20px; background: #fff; }
h1 { font-family: Impact, sans-serif; font-size: 22px; color: #e91e63; text-align: center; margin: 20px 0; }
.mota { font-size: 17px; color: #aaaaaa; text-align: right; margin: 20px 0; }
label { font-family: Verdana, sans-serif; font-size: 17px; color: #888888; margin: 20px 0; display: block; }
input { width: 70%; padding: 6px; border: 1px solid #dddddd; margin: 20px 0; }
.ghi-chu { font-size: 17px; color: #999999; margin: 20px 0; }
.nut { font-size: 13px; background: #ffc107; color: #ffffff; border: 0; padding: 7px 11px; margin: 20px 0; }</code></pre>
<p>Open <code>06a-truoc.html</code>. You will see: a pink heading centred in a poster-like bold font, a pale-grey description aligned right, labels in a different font, thin pale-bordered inputs, and a small yellow button with white text. Every gap is 20px, so nothing groups with anything. Now I measure its colour pairs:</p>
<div class="out"><div class="out">.mota (mô tả)                     2.32:1  ngưỡng 4.5:1  TRƯỢT
label                             3.54:1  ngưỡng 4.5:1  TRƯỢT
.ghi-chu                          2.85:1  ngưỡng 4.5:1  TRƯỢT
.nut (chữ trắng trên vàng)        1.63:1  ngưỡng 4.5:1  TRƯỢT
h1 (hồng trên trắng, chữ lớn)     4.35:1  ngưỡng 3:1  đạt</div></div>
<p>(The code of <code>09-do-trang-truoc.mjs</code> reuses the <code>tiLe</code> function above, so it is only a few lines.) Reading it (ngưỡng = threshold, đạt = pass, TRƯỢT = fail): description, label, note and button all fail 4.5:1; the pink heading passes because it is large bold text (threshold 3:1). Now the "after" version: it reuses <code>03-style-guide.css</code> itself, so it only needs layout:</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Đăng ký Workshop Git (sau)&lt;/title&gt;
  &lt;link rel="stylesheet" href="03-style-guide.css"&gt;
  &lt;link rel="stylesheet" href="06b-sau.css"&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;main class="dk"&gt;
    &lt;h1&gt;Đăng ký Workshop Git&lt;/h1&gt;
    &lt;p class="mota"&gt;Thứ Tư 18:00, phòng Lab. Mang theo laptop.&lt;/p&gt;
    &lt;form&gt;
      &lt;div class="nhom"&gt;
        &lt;label for="ten"&gt;Họ tên&lt;/label&gt;
        &lt;input id="ten" class="field" type="text"&gt;
      &lt;/div&gt;
      &lt;div class="nhom"&gt;
        &lt;label for="mail"&gt;Email trường&lt;/label&gt;
        &lt;input id="mail" class="field" type="email"&gt;
        &lt;p class="ghi-chu muted"&gt;Chúng tôi chỉ dùng email để gửi nhắc lịch.&lt;/p&gt;
      &lt;/div&gt;
      &lt;button type="submit" class="btn"&gt;Đăng ký&lt;/button&gt;
    &lt;/form&gt;
  &lt;/main&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<pre><code class="language-css">/* AFTER: layout only; colours, type, buttons, inputs come from 03-style-guide.css */
.dk { max-width: 32rem; margin: 0 auto; padding: var(--s-6) var(--s-5); }
.mota { font-size: var(--t-1); color: var(--c-muted); }
.nhom { margin-bottom: var(--s-5); }
.nhom label { display: block; font-weight: 700; margin-bottom: var(--s-1); }
.ghi-chu { font-size: var(--t-s); margin: var(--s-2) 0 0; }</code></pre>
<p>Open <code>06b-sau.html</code>. Now: one column with <strong>one shared left edge</strong> (Alignment); a large bold heading and a smaller, softer description (Contrast); each label sits close to its own input while the gap between two groups is larger (Proximity); the button and inputs come from <code>.btn</code>/<code>.field</code> in the style guide (Repetition). The CSS below is the heart of Proximity and Alignment:</p>
<pre><code class="language-css">.nhom { margin-bottom: 24px; }                 /* space BETWEEN groups: large */
.nhom label { margin-bottom: 4px; }            /* space INSIDE a group: small */
.dk { max-width: 32rem; margin: 0 auto; }      /* one column, one shared left edge */</code></pre>
<p>In DevTools, hover over an element in the Elements tab: Chrome paints the margin area (orange) and the padding area (green) onto the page. In the "before" version the orange gaps are all equal, so the eye sees no groups; in the "after" version the gap between a label and its input is small and the gap between two groups is large.</p>
<p>Now measure the difference with a small "linter" (a linter is a tool that automatically checks style) that counts how many fonts, how many off-scale type sizes, and how many colours and spacings outside the style guide each version uses:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read the CSS</span><span class="lz-d">Read the CSS file and strip the comments.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Split into rules</span><span class="lz-d"><code>tachLuat</code> cuts it into "selector { declarations }" blocks, for example <code>.btn { padding: var(--s-2) var(--s-5); }</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Replace variables</span><span class="lz-d"><code>giai</code> turns <code>var(--s-2)</code> into the real value looked up in <code>:root</code>: <code>0.5rem 1.5rem</code>, that is 8px and 24px.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Compare with the standard</span><span class="lz-d">Any value that is not in the type scale, the spacing scale or the colour palette is added to the "off-scale" list.</span></div>
</div>
<p><strong>You do not need to understand regex.</strong> Most of the code below is <em>regex</em> (regular expressions: a pattern for finding strings in text). <code>matchAll</code> returns every place that fits the pattern; the round brackets inside a pattern are <em>capture groups</em>, meaning the part inside the brackets is pulled out separately (in <code>tachLuat</code>: group 1 is the selector before the <code>{</code>, group 2 is the declarations inside <code>{ }</code>). This is also a reading part, not an exam part: just follow the four steps above and <strong>read the output table</strong> below.</p>
<pre><code class="language-javascript">// A "linter" for the Repetition principle: count everything a page uses and find values outside the style guide.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = dirname(fileURLToPath(import.meta.url));
const doc = (...tep) =&gt; tep.map((t) =&gt; readFileSync(join(dir, t), 'utf8')).join('&#92;n').replace(/&#92;/&#92;*[&#92;s&#92;S]*?&#92;*&#92;//g, '');

const SPACING = new Set([4, 8, 12, 16, 24, 32, 48, 64]);   // the style guide's spacing scale
const CO_CHU = new Set([0.8, 1, 1.25, 1.563, 1.953].map((r) =&gt; Math.round(r * 16)));   // type scale: 13, 16, 20, 25, 31 px
const chuan = (h) =&gt; { h = h.toLowerCase(); return h.length === 4 ? '#' + [...h.slice(1)].map((c) =&gt; c + c).join('') : h; };

function phanTich(css, quyChuan) {
  const tachLuat = (c) =&gt; [...c.matchAll(/([^{}]+)&#92;{([^{}]*)&#92;}/g)].map((m) =&gt; ({ chon: m[1].trim(), khai: m[2] }));
  const luat = tachLuat(css);
  const bien = {};                                   // variables declared in the style guide's :root
  for (const l of [...luat, ...tachLuat(quyChuan)].filter((x) =&gt; x.chon === ':root')) for (const m of l.khai.matchAll(/(--[&#92;w-]+)&#92;s*:&#92;s*([^;]+);/g)) bien[m[1]] = m[2].trim();
  const giai = (v) =&gt; v.replace(/var&#92;((--[&#92;w-]+)&#92;)/g, (_, t) =&gt; bien[t] ?? 'var(?)');
  const palette = new Set(Object.entries(bien).filter(([k]) =&gt; k.startsWith('--c-')).map(([, v]) =&gt; chuan(v)));
  const fonts = new Set(), ngoaiCo = new Set(), sizes = new Set(), colors = new Set(), ngoaiMau = new Set(), ngoaiCach = new Set();
  for (const l of luat.filter((x) =&gt; x.chon !== ':root')) {
    for (const m of l.khai.matchAll(/([&#92;w-]+)&#92;s*:&#92;s*([^;]+)(;|$)/g)) {
      const prop = m[1], val = giai(m[2].trim());
      if (prop === 'font-family') fonts.add(val.split(',')[0].replace(/["']/g, '').trim());
      if (prop === 'font-size') { const n = parseFloat(val); const px = Math.round(/rem/.test(val) ? n * 16 : n); sizes.add(px); if (!CO_CHU.has(px)) ngoaiCo.add(px + 'px'); }
      for (const h of val.match(/#[0-9a-f]{3,6}&#92;b/gi) ?? []) { colors.add(chuan(h)); if (!palette.has(chuan(h))) ngoaiMau.add(chuan(h)); }
      if (/^(margin|padding)/.test(prop))
        for (const n of val.match(/-?[&#92;d.]+(px|rem)/g) ?? []) {
          const px = /rem/.test(n) ? parseFloat(n) * 16 : parseFloat(n);
          if (px !== 0 &amp;&amp; !SPACING.has(px)) ngoaiCach.add(px + 'px');
        }
    }
  }
  if (/--font&#92;s*:/.test(css) &amp;&amp; bien['--font']) fonts.add(bien['--font'].split(',')[0].trim());
  return { fonts, sizes, ngoaiCo, colors, ngoaiMau, ngoaiCach };
}

const guide = doc('03-style-guide.css');
const truoc = phanTich(doc('06a-truoc.css'), guide);
const sau = phanTich(doc('03-style-guide.css', '06b-sau.css'), guide);
const dong = (ten, a, b) =&gt; console.log(ten.padEnd(34) + String(a).padEnd(10) + b);
console.log('Chỉ số'.padEnd(34) + 'TRƯỚC'.padEnd(10) + 'SAU');
dong('font-family khác nhau', truoc.fonts.size, sau.fonts.size);
dong('cỡ chữ NGOÀI thang', truoc.ngoaiCo.size, sau.ngoaiCo.size);
dong('số màu khác nhau đang dùng', truoc.colors.size, sau.colors.size);
dong('màu NGOÀI bảng màu', truoc.ngoaiMau.size, sau.ngoaiMau.size);
dong('margin/padding NGOÀI thang', truoc.ngoaiCach.size, sau.ngoaiCach.size);
console.log('&#92;nTRƯỚC — cỡ chữ lệch thang: ' + [...truoc.ngoaiCo].join(', '));
console.log('TRƯỚC — khoảng cách lệch thang: ' + [...truoc.ngoaiCach].join(', '));
console.log('TRƯỚC — màu ngoài bảng: ' + [...truoc.ngoaiMau].join(', '));
console.log('SAU   — cỡ chữ đang dùng (px): ' + [...sau.sizes].sort((a, b) =&gt; a - b).join(', '));</code></pre>
<div class="out"><div class="out">Chỉ số                            TRƯỚC     SAU
font-family khác nhau             3         1
cỡ chữ NGOÀI thang                2         0
số màu khác nhau đang dùng        8         8
màu NGOÀI bảng màu                7         0
margin/padding NGOÀI thang        4         0

TRƯỚC — cỡ chữ lệch thang: 22px, 17px
TRƯỚC — khoảng cách lệch thang: 20px, 6px, 7px, 11px
TRƯỚC — màu ngoài bảng: #fafafa, #e91e63, #aaaaaa, #888888, #dddddd, #999999, #ffc107
SAU   — cỡ chữ đang dùng (px): 13, 20, 25, 31</div></div>
<p><strong>Reading the output</strong> (Vietnamese labels: TRƯỚC = before, SAU = after, NGOÀI thang = off the scale, NGOÀI bảng màu = outside the palette). The "before" version: 3 fonts, 2 type sizes off the scale (22px, 17px), 7 colours outside the palette, 4 off-scale spacing values (20, 6, 7, 11px). The "after" version: 1 font, 0 violations (the number of different colours is 8 because the palette includes the hover and focus colours). The program does not "know" which is prettier — it only counts repetition. But repetition is exactly what makes a site look like the work of one person. <strong>Note:</strong> the last line lists 13, 20, 25, 31px but not 16px, because the linter only counts sizes declared with <code>font-size</code>; the <code>body</code> size of 16px is declared through the shorthand <code>font: var(--t-0)/1.5 var(--font)</code>, so it is not counted.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — centring everything.</strong> Centring makes the left edge of a paragraph jump around, so the eye struggles to find the next line. Centring suits short headings or buttons; multi-line paragraphs should be left-aligned (for left-to-right scripts).</p></div>
<div class="callout ok"><strong>The order the eye reads.</strong> Users do not read, they <em>scan</em>. The eye usually stops at the biggest, boldest, highest-contrast thing, then moves on. After applying the four principles, ask yourself: "Looking for 3 seconds, where does my eye stop?" If it is not the CTA button or the heading, rearrange.</div>

<h3>Part 6 — The Coursera capstone: read the brief correctly before drawing the first line</h3>
<p>The capstone in MOOC 5 is the biggest assignment of the specialization. In this course's chapter 5 structure it runs through three lessons: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-2-pha-thiet-ke">5.2</a> design (this lesson) → <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-3-pha-code">5.3</a> coding → <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-4-kiem-sua-nop">5.4</a> validation, peer review, revise and submit. I have not checked how many phases Coursera has or what they are called. The MOOC page: <a href="https://www.coursera.org/learn/web-design-project" target="_blank" rel="noopener">coursera.org/learn/web-design-project</a>. The most important point of this part: <strong>this lesson does not replace the original brief</strong>. Coursera may update the brief and rubric, and I do not copy specific numbers or criteria here so you will not follow outdated information. You read the brief; this lesson teaches you <em>how to read it</em>.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Open the brief and the rubric</div><div class="lz-nsub">Read everything once from start to finish without notes; then read again sentence by sentence.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Split each requirement into one line</div><div class="lz-nsub">Underline "must", "need", "at least", "should" — separate what is mandatory from what is a suggestion.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Attach evidence to each requirement</div><div class="lz-nsub">On which page, in which part of the design will this requirement show?</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Note the deadlines and the marking method</div><div class="lz-nsub">Deadline for each phase, who marks, on what scale.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Design just enough</div><div class="lz-nsub">Do everything the brief asks first, then add what you like.</div></div></div>
</div>
<p>You can use this checklist template (the rows below are <strong>examples of how to fill it in</strong>, not the real brief's content):</p>
<table>
<thead><tr><th>Requirement (copied verbatim from the brief)</th><th>Mandatory?</th><th>Evidence in the design</th><th>Done?</th></tr></thead>
<tbody>
<tr><td>(example) "The site must have a navigation menu"</td><td>Yes</td><td>Home wireframe, block 1; sitemap level 1</td><td>☐</td></tr>
<tr><td>(example) "Include a contact section"</td><td>Yes</td><td>The <code>/lien-he</code> page in the sitemap</td><td>☐</td></tr>
<tr><td>(example) "Explain your design choices"</td><td>As stated</td><td>A "why these colours/fonts" section in the style guide</td><td>☐</td></tr>
</tbody>
</table>
<p><strong>Why is the "evidence" column important?</strong> According to the outline of lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-4-kiem-sua-nop">5.4</a>, the capstone is <em>peer reviewed</em>: the markers are other learners, who look at your product and your explanation and compare them with the rubric. If you already wrote "where it is" next to each requirement, the marker finds it at once, and you also spot gaps before submitting. Remember also to follow the Coursera Code of Conduct that the subject requires: do your own work and do not copy others.</p>
<p><strong>Link to the PE exam.</strong> The practical exam is usually building a page from a sample picture or description in limited time (this is a common type to prepare for; I could not check specific past papers). The skill you practise here — reading a wireframe and rebuilding the same structure — carries over intact; see also <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d6-2-on-pe">lesson T.2 — the PE exam</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — doing what the brief does not ask and skipping what it does.</strong> An elaborate animation cannot make up for a missing mandatory item in the rubric. Finish the mandatory checklist first, add other things afterwards.</p></div>

<h3>Run it step by step</h3>
<p>Follow this order on Mac or Windows, with VS Code and Chrome. Keep all files in one folder named <code>pha-thiet-ke</code>. Install Node.js (lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-cai-dat">0.3</a>) to run the <code>.mjs</code> files.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Sitemap as data</div><div class="lz-nsub">Save <code>01-sitemap.mjs</code>, run <code>node 01-sitemap.mjs</code>. Look at the tree, the click counts and the orphan page. Rename a page and run again.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Grey wireframe</div><div class="lz-nsub">Save <code>02-wireframe-giay.html</code> and open it in Chrome. Turn on DevTools, turn on the device toolbar, drag narrower than 700px; click the <code>grid</code> badge in the Elements tab.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Style guide as variables</div><div class="lz-nsub">Save <code>03-style-guide.css</code> and <code>03-style-guide.html</code>. Open it, then in DevTools edit <code>--c-primary</code> under <code>:root</code> and watch the button change colour.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Measure contrast</div><div class="lz-nsub">Save <code>00-lib-tuong-phan.mjs</code> and <code>04-tuong-phan.mjs</code>, run <code>node 04-tuong-phan.mjs</code>. Add your own colour pairs to the <code>cap</code> array.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Type and spacing scales</div><div class="lz-nsub">Save and run <code>05-thang-chu-khoang-cach.mjs</code>. Change <code>tiLeThang</code> to 1.2 and see how the series changes.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Before and after</div><div class="lz-nsub">Build <code>06a-truoc.*</code> and <code>06b-sau.*</code>, open them side by side. Run <code>09-do-trang-truoc.mjs</code> and <code>07-kiem-style.mjs</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Scan the structure</div><div class="lz-nsub">Run <code>08-kiem-html.mjs</code> (code below) to count <code>lang</code>, viewport, <code>h1</code>, images without alt and inputs without labels across the sample pages.</div></div></div>
</div>
<pre><code class="language-javascript">// Scan the sample pages and report structure errors that cost marks: lang, viewport, h1, images without alt, label-input.
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = dirname(fileURLToPath(import.meta.url));
const dem = (s, re) =&gt; (s.match(re) ?? []).length;
console.log('tệp'.padEnd(24) + 'lang  viewport  h1  &lt;main&gt;  &lt;img&gt; thiếu alt  input không label');
for (const f of readdirSync(dir).filter((x) =&gt; /^&#92;d&#92;d.*&#92;.html$/.test(x)).sort()) {
  const s = readFileSync(join(dir, f), 'utf8');
  const lang = /&lt;html[^&gt;]*&#92;blang="/.test(s) ? 'có' : 'THIẾU';
  const vp = /name="viewport"[^&gt;]*width=device-width/.test(s) ? 'có' : 'THIẾU';
  const imgThieu = (s.match(/&lt;img&#92;b[^&gt;]*&gt;/g) ?? []).filter((t) =&gt; !/&#92;balt=/.test(t)).length;
  const ids = [...s.matchAll(/&lt;input&#92;b[^&gt;]*&#92;bid="([^"]+)"/g)].map((m) =&gt; m[1]);
  const khongLabel = ids.filter((id) =&gt; !new RegExp(&#96;&lt;label[^&gt;]*for="&#36;{id}"&#96;).test(s)).length;
  console.log(f.padEnd(24) + lang.padEnd(6) + vp.padEnd(10) + String(dem(s, /&lt;h1[&#92;s&gt;]/g)).padEnd(4) + String(dem(s, /&lt;main[&#92;s&gt;]/g)).padEnd(8) + String(imgThieu).padEnd(16) + khongLabel);
}</code></pre>
<div class="out"><div class="out">tệp                     lang  viewport  h1  &lt;main&gt;  &lt;img&gt; thiếu alt  input không label
02-wireframe-giay.html  có    có        1   0       0               0
03-style-guide.html     có    có        1   1       0               0
06a-truoc.html          có    có        1   1       0               0
06b-sau.html            có    có        1   1       0               0</div></div>
<p><strong>Reading the output</strong> (CÓ = has it, THIẾU would mean missing). All four pages have <code>lang</code>, a viewport tag, exactly one <code>h1</code>, no images without alt and no inputs without labels. The wireframe page reports <code>&lt;main&gt;</code> = 0 because it is only a sketch: when you build the real page in lesson 5.3 you will wrap the main content in <code>&lt;main&gt;</code> (lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-6-dom-ngu-nghia">1.6</a>).</p>

<h3>🎯 What the exam asks</h3>
<p>TE questions are usually a short scenario followed by one answer to choose. The questions below were written by me in that style; they are <strong>not real exam questions</strong>.</p>
<p><strong>Question 1.</strong> Your team needs a document showing which pages the site has and which page sits under which, before coding starts. What is it?</p>
<ul><li>A. A style guide</li><li>B. A sitemap</li><li>C. A wireframe of the home page</li><li>D. A robots.txt file</li></ul>
<p><strong>Answer: B.</strong> A sitemap describes the structure of the whole site. A wireframe (C) speaks only inside one page. A style guide (A) is about colour and type. robots.txt (D) only gives instructions to search engines.</p>
<p><strong>Question 2.</strong> In a wireframe, a rectangle with two diagonal lines usually stands for what?</p>
<ul><li>A. A button</li><li>B. A broken link</li><li>C. A placeholder for an image</li><li>D. A text input</li></ul>
<p><strong>Answer: C.</strong> It is the conventional symbol for a placeholder image. A button is normally a rectangle with a word in it.</p>
<p><strong>Question 3.</strong> In a form, the label "Email" is 8px below the "Name" input above it but 24px away from its own email input. Which principle is violated?</p>
<ul><li>A. Contrast</li><li>B. Repetition</li><li>C. Alignment</li><li>D. Proximity</li></ul>
<p><strong>Answer: D.</strong> A label must sit closer to its own input than to another one; here it sticks to the input above. The most tempting wrong answer is C (Alignment) because it "looks off", but the question is about distance, not about straight edges.</p>
<p><strong>Question 4.</strong> Grey text <code>#aaaaaa</code> on a white background is judged hard to read. Where is the problem and how do you fix it?</p>
<ul><li>A. Missing Repetition; add another font</li><li>B. Low contrast (below 4.5:1 for normal text); make the text colour darker</li><li>C. Wrong Alignment; centre it</li><li>D. Too close together; increase the margin</li></ul>
<p><strong>Answer: B.</strong> This pair is about 2.3:1, below the WCAG 4.5:1 threshold for normal text. Increasing the margin or changing the font does not make the text darker.</p>
<p><strong>Question 5.</strong> Three pages of a site have three kinds of buttons (three colours, three corner radii). What is the best fix that keeps the Repetition principle?</p>
<ul><li>A. Edit each button by hand to match</li><li>B. Use the <code>style</code> attribute on every button</li><li>C. Define one <code>.btn</code> class in a shared CSS file used by every page</li><li>D. Delete all the buttons</li></ul>
<p><strong>Answer: C.</strong> A single source means one change changes the whole site. A and B drift apart again at the next edit.</p>
<p><strong>Question 6.</strong> A sign-up form reports an error by turning the line "Email không hợp lệ" red (<code>#b91c1c</code>) and nothing else. What does it violate and how do you fix it?</p>
<ul><li>A. Proximity; increase the margin between the error line and the input</li><li>B. Not using colour alone to carry meaning (WCAG 1.4.1); add an icon or the word "Error:" before the message</li><li>C. Low text contrast; change to a darker red</li><li>D. Repetition; use one error class on every page</li></ul>
<p><strong>Answer: B.</strong> A colour-blind user, or someone on a dimmed screen, may see no difference between that line and normal text, so there must be a second signal (an icon, the word "Error:"). The most tempting answer is C because the talk is about colour, but <code>#b91c1c</code> on white measures 6.47:1 (see the output of <code>04-tuong-phan.mjs</code>), already above 4.5:1; the fault is that colour alone carries the meaning, not how dark the colour is.</p>
<p><strong>A PE-style task you may meet (to prepare for).</strong> The paper gives a wireframe/sample picture: a header with a logo and menu, a hero, three cards side by side, a footer; you must build it in HTML/CSS with one column on a phone. You can practise with the file <code>02-wireframe-giay.html</code> itself: delete the CSS, rebuild it from scratch in 20 minutes, then compare.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — common slips in exam questions.</strong> (1) Choosing "sitemap.xml" when the question asks for the structure diagram for designers. (2) Remembering the 4.5:1 threshold but forgetting 3:1 for large text and UI components. (3) Confusing Proximity (group distance) with Alignment (straight edges). (4) Signalling an error or a state with colour only, forgetting WCAG 1.4.1 (an icon or text is needed too).</p></div>

<h3>How companies do it</h3>
<ul>
<li><strong>A design handoff is common.</strong> In many software companies a designer or BA draws the interface in Figma; the dev receives a ticket with a link to exactly the frame to build. The dev reads sizes, colours and spacing right in Figma and compares them with the code. During your OJT at FPT Software you will likely get work this way; the specifics depend on the project.</li>
<li><strong>Design systems.</strong> Large companies have a ready "design system": a style guide plus a shared component library, and values such as colours and spacing are often stored as <em>design tokens</em> (design constants) — exactly the <code>--c-primary</code> and <code>--s-4</code> variables you write today; in other projects they may sit in a Tailwind config (course <a href="/courses/tailwind-css">Tailwind CSS</a>) or in the theme of a component library.</li>
<li><strong>No designer?</strong> In a team project you write a one-page style guide in week one and commit it to the repository: every member reads the same source. The <a href="/academy/courses/software-development-project">SWP391</a> project benefits right away.</li>
<li><strong>Teams review the look.</strong> In review, the checker compares the page with the design: right spacing, right colours, and any contrast errors (tools such as Lighthouse report them; see lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-5-thu-nghiem-kiem-tra">4.5</a>).</li>
<li><strong>Reuse is the habit.</strong> React/Next.js sites like cuongthai.com typically split the interface into reusable components — the Repetition principle in code form (you will study this later in FER202 and the course <a href="/courses/react">React</a>).</li>
</ul>

<h3>What the interviewer will ask</h3>
<ul>
<li><strong>"How do a wireframe, a mockup and a prototype differ?"</strong> — A wireframe is a simple layout skeleton with no colour; a mockup is a still image with colours, fonts and images; a prototype is clickable so you can test the flow. The level of detail rises in that order.</li>
<li><strong>"How do you keep the look consistent across a whole site?"</strong> — Have a style guide, write it as CSS variables/design tokens, and use reusable classes or components instead of repeating values; any value outside the standard counts as a bug.</li>
<li><strong>"What is the minimum contrast ratio for normal text?"</strong> — 4.5:1 under WCAG level AA; large text and UI components need 3:1. I measure with DevTools or write a function using the formula.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Take the project topic you chose in lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d0-4-bat-dau-tai-day">0.4</a> (or temporarily use a club). Fill in the design brief template in a text file: one goal sentence, two personas, three tasks, one CTA.</li>
<li>Edit the <code>site</code> object in <code>01-sitemap.mjs</code> into your own sitemap (5–8 pages) and run it again. Add one cross-link for your CTA. Check: no orphan pages.</li>
<li>Draw on paper the phone wireframe of the home page and one other page, number the blocks, and photograph it.</li>
<li>Copy <code>03-style-guide.css</code>, change the palette to your colours, add your text/background pairs to <code>04-tuong-phan.mjs</code> and run it.</li>
<li>Write out the requirements checklist of the capstone brief (after reading the original on Coursera) using the template in Part 6.</li>
</ol>
<p><strong>Done when:</strong> the output of <code>04-tuong-phan.mjs</code> has no fail line for your text/background pairs; the output of <code>01-sitemap.mjs</code> says no orphan pages (the line ends "không có"); and you have a photo of a paper wireframe and a checklist of at least 5 rows.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">sitemap</span><span class="v">A tree of the site's pages and how they relate, drawn before coding.</span></div>
<div class="kv"><span class="k">wireframe</span><span class="v">A layout sketch of one page: which blocks, in what order, no colour yet.</span></div>
<div class="kv"><span class="k">style guide</span><span class="v">A document that fixes colours, type, spacing and components for the whole site.</span></div>
<div class="kv"><span class="k">persona</span><span class="v">An imagined but specific person standing for a group of users.</span></div>
<div class="kv"><span class="k">CTA (call to action)</span><span class="v">The button or invitation for the main task, such as "Register".</span></div>
<div class="kv"><span class="k">contrast ratio</span><span class="v">The brightness ratio between two colours, from 1:1 to 21:1; normal text needs at least 4.5:1.</span></div>
<div class="kv"><span class="k">CSS custom property</span><span class="v">A named value written <code>--name</code> in <code>:root</code> and used with <code>var(--name)</code>.</span></div>
<div class="kv"><span class="k">CRAP: Contrast, Repetition, Alignment, Proximity</span><span class="v">The four principles: contrast, repetition, alignment, proximity.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Design before coding because fixing paper is cheaper than fixing code; the output of this phase is a file you can hand in, not an idea in your head.</li>
<li>Start with a one-line goal "help who do what to achieve what", a few personas and three main tasks.</li>
<li>A sitemap is a tree of pages (different from <code>sitemap.xml</code> for search engines); check click counts and orphan pages.</li>
<li>A wireframe discusses structure, so use grey, real text and diagonal boxes for images; draw mobile first.</li>
<li>A style guide fixes colours by role (every text/background pair measured at ≥ 4.5:1, UI components ≥ 3:1), a type scale and a spacing scale, written as CSS variables.</li>
<li>The four principles Contrast–Repetition–Alignment–Proximity turn into concrete CSS properties; and the capstone brief must be read from the original, with every requirement tied to evidence.</li>
</ul>

<a class="link-card" href="https://www.coursera.org/learn/web-design-project" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MOOC 5 — Web Design for Everybody Capstone</span><span class="lc-sub">Read the official brief and rubric on the MOOC page before you design.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/Accessibility/Guides/Understanding_WCAG/Perceivable/Color_contrast" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — Color contrast</span><span class="lc-sub">The WCAG contrast thresholds and how to measure them, so you can choose a palette with confidence.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — Using CSS custom properties</span><span class="lc-sub">CSS variables and var(): the basis for turning a style guide into code.</span></span>
</a>
<a class="link-card" href="https://web.dev/learn/accessibility" target="_blank" rel="noopener">
  <span class="lc-ico">♿</span>
  <span class="lc-body"><span class="lc-title">web.dev — Learn Accessibility</span><span class="lc-sub">A short accessibility course: think about diverse users from the design stage.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">WED201c · Chương 5 · Bài 5.2 · MOOC 5 Capstone · buổi 10 · CLO5</span>
<h2>Thiết kế trước khi viết mã: biết trang phục vụ ai, vẽ bản đồ các trang, phác khung từng màn hình và chốt một bộ quy chuẩn giao diện — khi đó phần code chỉ còn là lắp ráp</h2>
<p class="lead">Nhiều người mở VS Code ngay khi nghĩ ra ý tưởng, gõ được nửa buổi rồi mới hỏi: "trang này để làm gì, nút Đăng ký nên nằm đâu, màu nào?". Bài này dạy bạn trả lời những câu đó <strong>trước</strong> khi gõ dòng code đầu tiên, bằng năm thứ nộp được: một bản mô tả mục tiêu, một sitemap, các wireframe, một style guide và một danh sách yêu cầu đọc đúng từ đề capstone. Học xong, bạn có bộ hồ sơ thiết kế đủ để bài 5.3 chỉ việc dựng.</p>
<p>Phần này ứng với <strong>MOOC 5 (Web Design for Everybody Capstone), pha thiết kế, buổi 10 trên FLM, CLO5</strong>. Tên module chính xác trên Coursera và nội dung từng video thì tôi chưa kiểm. Tôi chưa kiểm được từng video của MOOC 5 nói gì, nên coi đây là bản khớp gần nhất, không phải bản đồ từng video; đề và rubric (bảng tiêu chí chấm) chính thức nằm ở trang MOOC 5 trên Coursera. Bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-capstone">5.1</a> đã giới thiệu cả capstone; bài này đi sâu vào pha thiết kế. Pha viết mã là <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-3-pha-code">bài 5.3</a>, kiểm chuẩn và nộp là <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-4-kiem-sua-nop">bài 5.4</a> — không dạy lấn ở đây.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Mục tiêu &amp; người dùng</span><span class="lz-d">Trang này giúp ai làm việc gì?</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Sitemap</span><span class="lz-d">Có những trang nào, nối với nhau ra sao?</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Wireframe</span><span class="lz-d">Mỗi trang xếp những khối nào, theo thứ tự ưu tiên nào?</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Style guide</span><span class="lz-d">Màu, chữ, khoảng cách chốt một lần.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Đối chiếu đề</span><span class="lz-d">Mọi yêu cầu của đề đều có chỗ trong bản thiết kế.</span></div>
</div>

<h3>Phần 0 — Vì sao phải thiết kế trước khi viết mã</h3>
<p><strong>Liên tưởng:</strong> xây nhà mà không có bản vẽ. Đổ bê tông xong mới nhớ ra cần chỗ đặt cầu thang thì phải đục tường. Trang web cũng vậy: thêm một trang vào menu sau khi đã viết xong 8 trang nghĩa là sửa 8 chỗ. Bản vẽ rẻ vì chỉ tốn giấy và bút chì; sửa sau khi xây thì đắt.</p>
<p><strong>Liên tưởng với việc bạn đã quen.</strong> Bạn học Node.js nên biết: trước khi viết controller, ta nghĩ ra danh sách route và lược đồ cơ sở dữ liệu. Pha thiết kế web là phiên bản của thói quen đó:</p>
<table>
<thead><tr><th>Việc bạn quen khi làm backend</th><th>Việc tương ứng khi thiết kế web</th></tr></thead>
<tbody>
<tr><td>Danh sách route / endpoint</td><td><strong>Sitemap</strong> (sơ đồ site: cây các trang)</td></tr>
<tr><td>Hợp đồng dữ liệu cho từng endpoint</td><td><strong>Wireframe</strong> (bản phác khung: mỗi trang chứa những khối nào)</td></tr>
<tr><td>File cấu hình / hằng số dùng chung</td><td><strong>Style guide</strong> (bộ quy chuẩn giao diện: màu, chữ, khoảng cách)</td></tr>
<tr><td>Đọc yêu cầu (requirement) trước khi code</td><td>Đọc đề capstone và rubric</td></tr>
</tbody>
</table>
<p><strong>Tình huống thật ở trường.</strong> Nhóm đồ án SWP391 có 5 bạn, mỗi bạn dựng một trang. Đến lúc ghép lại: bốn tông xanh khác nhau, ba kiểu nút, hai kiểu căn lề. Cả nhóm mất một buổi chỉ để "làm cho giống nhau". Nếu ngay tuần đầu có một style guide một trang, chuyện này không xảy ra. Nhiều đề capstone cũng chia riêng một pha thiết kế (xem đề gốc của MOOC 5 để biết pha này có phải nộp không).</p>
<p><strong>Nếu bỏ qua pha này thì sao?</strong> Bạn vẫn làm ra được trang, nhưng thường gặp ba hậu quả: (1) trang đẹp mà người dùng không tìm thấy nút quan trọng; (2) các trang nhìn như do nhiều người làm; (3) khi yêu cầu đổi, phải sửa khắp nơi. Pha thiết kế không làm bạn chậm đi — nó chuyển phần "nghĩ" ra khỏi phần "gõ".</p>
<table>
<thead><tr><th>Việc</th><th>Đầu ra nộp được</th><th>Trả lời câu hỏi</th></tr></thead>
<tbody>
<tr><td>Mục tiêu &amp; người dùng</td><td>Một trang "design brief" (bản tóm tắt thiết kế)</td><td>Làm cho ai, để làm gì?</td></tr>
<tr><td>Sitemap</td><td>Sơ đồ cây các trang</td><td>Có những trang nào, nối nhau ra sao?</td></tr>
<tr><td>Wireframe</td><td>Một bản phác cho mỗi loại trang</td><td>Trong mỗi trang, cái gì ở đâu?</td></tr>
<tr><td>Style guide</td><td>Một trang quy chuẩn (màu, chữ, khoảng cách, nút)</td><td>Cả site trông thế nào?</td></tr>
<tr><td>Đối chiếu đề</td><td>Checklist yêu cầu → bằng chứng</td><td>Tôi có làm đủ thứ đề yêu cầu không?</td></tr>
</tbody>
</table>

<h3>Phần 1 — Mục tiêu và người dùng: trả lời "trang này để làm gì, cho ai" trước</h3>
<p>Sáu thuật ngữ bạn cần: <strong>goal</strong> (mục tiêu — điều trang phải đạt được), <strong>audience</strong> (đối tượng — nhóm người sẽ dùng), <strong>persona</strong> (chân dung người dùng mẫu — một người tưởng tượng nhưng cụ thể đại diện cho nhóm), <strong>task</strong> (nhiệm vụ — việc người dùng muốn làm), <strong>CTA</strong> — <em>call to action</em> (nút/lời kêu gọi hành động, ví dụ "Đăng ký") và <strong>content inventory</strong> (kiểm kê nội dung — danh sách nội dung bạn có và cần viết).</p>
<p><strong>Câu mục tiêu một dòng.</strong> Dùng khuôn: <em>"Giúp [ai] làm được [việc] để [kết quả]."</em></p>
<ul>
<li>Yếu: "Làm trang web cho CLB." — không nói ai, không nói để làm gì.</li>
<li>Tốt: "Giúp sinh viên năm nhất đọc lịch sinh hoạt và đăng ký workshop trong chưa đầy một phút, để CLB đủ người cho buổi đầu."</li>
</ul>
<p>Câu thứ hai cho bạn một thước đo: sau này đưa trang cho một bạn, hỏi "đăng ký workshop mất bao lâu?" là biết thiết kế đạt hay không.</p>
<p><strong>Persona nhỏ — hai chân dung là đủ cho bài tập.</strong> Ví dụ: <em>Minh, sinh viên năm nhất, dùng điện thoại, mạng ký túc xá chập chờn, muốn biết "CLB có hợp với người mới không".</em> Và <em>Lan, bạn có thị lực kém, dùng trình đọc màn hình (phần mềm đọc nội dung trang thành tiếng), cần nút và nhãn đọc rõ.</em> Chân dung thứ hai nhắc bạn rằng người dùng không chỉ là người có mắt tốt và mạng nhanh; bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">1.8</a> đã dạy trợ năng, ở đây ta đưa nó vào ngay từ thiết kế.</p>
<p><strong>Kiểm kê nội dung trước khi vẽ.</strong> Liệt kê: có bao nhiêu đoạn chữ? ai viết? có ảnh thật chưa? Lý do: wireframe vẽ bằng chữ "Lorem ipsum" (đoạn chữ Latin giữ chỗ) trông ổn, nhưng nội dung thật dài hơn, ngắn hơn hoặc không có, và làm bố cục vỡ. Với capstone, hãy tự viết nội dung thật, ngắn gọn, ngay từ đầu.</p>
<p><strong>Nếu… thì sao?</strong> Nếu bạn làm trang đủ mọi thứ mà nút "Đăng ký" nằm ở cuối chân trang, người dùng sẽ không thấy — mục tiêu đã định nghĩa việc ưu tiên số một, vậy nút phải nằm nơi mắt nhìn đầu tiên.</p>
<p>Một mẫu design brief bạn có thể chép ra tệp văn bản và điền:</p>
<pre><code class="language-text">MỤC TIÊU (1 câu): Giúp [ai] làm được [việc] để [kết quả].
NGƯỜI DÙNG CHÍNH:
  Chân dung 1: tên giả · nghề · thiết bị · điều cần · điều làm họ bỏ đi
  Chân dung 2: …
3 VIỆC QUAN TRỌNG NHẤT người dùng cần làm trên site:
  1) …   2) …   3) …
HÀNH ĐỘNG TÔI MUỐN HỌ LÀM (CTA): …
NỘI DUNG CÓ SẴN / CẦN VIẾT: …
CÁCH BIẾT ĐÃ THÀNH CÔNG: …</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết "mọi người" là đối tượng.</strong> Thiết kế cho mọi người nghĩa là không thiết kế cho ai: không biết ưu tiên cái gì. Hãy chọn một nhóm chính (ví dụ sinh viên năm nhất) và ghi ra, các nhóm khác chỉ cần "không bị chặn" (ví dụ vẫn đọc được bằng trình đọc màn hình).</p></div>
<div class="note-ct">Việc xác định người dùng và yêu cầu là cả một môn riêng, học sau SWE202c: <a href="/academy/courses/software-requirements">SWR302 — Yêu cầu phần mềm</a>. Ở WED201c bạn chỉ cần phiên bản gọn: một câu mục tiêu, hai chân dung, ba nhiệm vụ.</div>

<h3>Phần 2 — Sitemap: bản đồ các trang và đường đi giữa chúng</h3>
<p><strong>Sitemap</strong> (sơ đồ site) là hình cây cho biết site có những trang nào, trang nào nằm dưới trang nào, và (khi cần) trang nào có liên kết tới trang nào. <strong>Liên tưởng:</strong> bảng chỉ dẫn các tầng ở trung tâm thương mại — "Tầng 1: thời trang, Tầng 2: ăn uống" — để khách biết cần đi đâu trước khi vào.</p>
<p>Với bạn, sitemap giống hệt bảng route. Next.js là framework mà giao diện cuongthai.com dùng; kiểu định tuyến App Router của nó biến thư mục <code>app/</code> thành một sitemap viết bằng thư mục: mỗi thư mục là một đoạn đường dẫn.</p>
<pre><code class="language-text">Đường dẫn trong sitemap   /su-kien/workshop-git
Next.js (App Router)       app/su-kien/workshop-git/page.tsx
Express                    app.get('/su-kien/workshop-git', handler)</code></pre>
<p>Có ba quyết định khi vẽ sitemap:</p>
<ul>
<li><strong>Tầng (hierarchy)</strong> — trang nào là mục lớn, trang nào là mục con. Ví dụ "Sự kiện" là mục lớn, "Workshop Git" nằm dưới nó.</li>
<li><strong>Tên mục (label)</strong> — dùng từ người dùng nói, không dùng từ nội bộ. Người mới tìm "Đăng ký", không tìm "Tuyển thành viên khóa 12".</li>
<li><strong>Liên kết ngang</strong> — việc quan trọng (đăng ký) nên bấm tới được từ nhiều nơi, không chỉ từ menu.</li>
</ul>
<p><strong>Sitemap viết thành dữ liệu — chạy thử.</strong> Để "thấy" được sitemap, tôi viết nó thành một object JavaScript rồi cho Node in cây, đếm số lần bấm từ trang chủ tới mỗi trang và tìm <strong>trang mồ côi</strong> (orphan page — trang tồn tại nhưng không trang nào trỏ tới nó). Tệp này chạy bằng Node, không cần trình duyệt; bài 3.5–3.6 đã dạy object, mảng và hàm, và bạn chỉ cần đọc hiểu ý chính:</p>
<div class="callout ok"><strong>Đây là phần ĐỌC, không phải phần thi.</strong> Mã bên dưới dùng vài thứ bài 3.5–3.6 chưa dạy; bạn không cần tự viết lại được, chỉ cần nắm bốn ý để đọc nổi:
<ul>
<li><strong>Duyệt cây = một hàm tự gọi lại chính nó cho từng con.</strong> <code>(function duyet(…) { … })(site, null, '')</code> nghĩa là "định nghĩa hàm rồi gọi luôn" (cặp ngoặc bao ngoài và <code>(…)</code> ở cuối). Trong thân hàm có dòng <code>duyet(c, …)</code> cho mỗi trang con, nên hàm đi hết cả cây mà không cần biết trước cây sâu mấy tầng (kỹ thuật này gọi là <em>đệ quy</em>). <code>.replace('//','/')</code> chỉ vá lỗi dư dấu <code>/</code> khi ghép đường dẫn.</li>
<li><strong><code>Map</code> = bảng khoá → giá trị</strong> (giống object, dùng <code>.get</code>, <code>.set</code>, <code>.has</code>). Ở đây khoá là đường dẫn một trang, giá trị là danh sách các trang mà nó trỏ tới.</li>
<li><strong><code>hang</code> = hàng đợi.</strong> <code>hang.shift()</code> lấy trang ở đầu hàng, rồi trang con của nó được xếp vào cuối. Nhờ vậy ta đi từng lớp: mọi trang cách trang chủ 1 lần bấm xong rồi mới tới trang cách 2 lần bấm, nên lần đầu gặp một trang chính là đường ngắn nhất tới nó.</li>
<li><strong><code>??</code> = "nếu bên trái không có thì lấy bên phải".</strong> <code>lanBam.get(t.dd) ?? '?'</code> in dấu <code>?</code> cho trang mà không ai bấm tới được.</li>
</ul></div>
<pre><code class="language-javascript">// Sitemap viết thành DỮ LIỆU: cây trang -&gt; in cây, đường dẫn, độ sâu theo số lần bấm, trang mồ côi.
const site = {
  slug: '', tieuDe: 'Trang chủ',
  con: [
    { slug: 'gioi-thieu', tieuDe: 'Giới thiệu', con: [
      { slug: 'lich-su', tieuDe: 'Lịch sử CLB' },
      { slug: 'ban-chu-nhiem', tieuDe: 'Ban chủ nhiệm' } ] },
    { slug: 'su-kien', tieuDe: 'Sự kiện', con: [
      { slug: 'workshop-git', tieuDe: 'Workshop Git' },
      { slug: 'hackathon', tieuDe: 'Hackathon' } ] },
    { slug: 'du-an', tieuDe: 'Dự án' },
    { slug: 'dang-ky', tieuDe: 'Đăng ký tham gia' },
    { slug: 'lien-he', tieuDe: 'Liên hệ' },
  ],
};

// 1) Duyệt cây: gom danh sách trang với đường dẫn và cha
const trang = [];
(function duyet(nut, cha, duongDan) {
  const dd = nut.slug === '' ? '/' : &#96;&#36;{duongDan}/&#36;{nut.slug}&#96;.replace('//', '/');
  trang.push({ dd, tieuDe: nut.tieuDe, cha, tang: dd === '/' ? 0 : dd.split('/').length - 1 });
  for (const c of nut.con ?? []) duyet(c, dd, dd === '/' ? '' : dd);
})(site, null, '');

// 2) In cây
console.log('--- CÂY TRANG ---');
for (const t of trang) console.log(&#96;&#36;{'  '.repeat(t.tang)}&#36;{t.tang ? '└ ' : ''}&#36;{t.tieuDe}  &#36;{t.dd}&#96;);

// 3) Liên kết: cha -&gt; con (menu/trang mục lục) + liên kết thêm (nút trên trang)
const lienKet = new Map(trang.map((t) =&gt; [t.dd, []]));
for (const t of trang) if (t.cha) lienKet.get(t.cha).push(t.dd);
lienKet.get('/').push('/dang-ky');                 // nút "Đăng ký" ở trang chủ
lienKet.get('/su-kien/workshop-git').push('/dang-ky'); // nút "Đăng ký" ở trang sự kiện

// 4) Báo cáo: số lần bấm từ trang chủ (duyệt theo chiều rộng) + trang mồ côi (không ai trỏ tới)
function baoCao(ten, lk) {
  const lanBam = new Map([['/', 0]]);
  const hang = ['/'];
  while (hang.length) {
    const x = hang.shift();
    for (const y of lk.get(x)) if (!lanBam.has(y)) { lanBam.set(y, lanBam.get(x) + 1); hang.push(y); }
  }
  console.log(&#96;&#92;n--- &#36;{ten} ---&#96;);
  for (const t of trang) console.log(&#96;&#36;{String(lanBam.get(t.dd) ?? '?').padStart(2)}  &#36;{t.dd}&#96;);
  const coTroToi = new Set([...lk.values()].flat());
  const moCoi = trang.filter((t) =&gt; t.dd !== '/' &amp;&amp; !coTroToi.has(t.dd)).map((t) =&gt; t.dd);
  console.log(&#96;Tổng số trang: &#36;{trang.length} | sâu nhất: &#36;{Math.max(...lanBam.values())} lần bấm | mồ côi: &#36;{moCoi.length ? moCoi.join(', ') : 'không có'}&#96;);
}
baoCao('SỐ LẦN BẤM TỪ TRANG CHỦ', lienKet);

// 5) Thử "quên liên kết": gỡ mũi tên /su-kien -&gt; /su-kien/hackathon
const lkLoi = new Map([...lienKet].map(([k, v]) =&gt; [k, [...v]]));
lkLoi.set('/su-kien', lkLoi.get('/su-kien').filter((y) =&gt; y !== '/su-kien/hackathon'));
baoCao('SAU KHI QUÊN LIÊN KẾT TỚI HACKATHON', lkLoi);</code></pre>
<p>Chạy <code>node 01-sitemap.mjs</code> và bạn sẽ thấy:</p>
<div class="out"><div class="out">--- CÂY TRANG ---
Trang chủ  /
  └ Giới thiệu  /gioi-thieu
    └ Lịch sử CLB  /gioi-thieu/lich-su
    └ Ban chủ nhiệm  /gioi-thieu/ban-chu-nhiem
  └ Sự kiện  /su-kien
    └ Workshop Git  /su-kien/workshop-git
    └ Hackathon  /su-kien/hackathon
  └ Dự án  /du-an
  └ Đăng ký tham gia  /dang-ky
  └ Liên hệ  /lien-he

--- SỐ LẦN BẤM TỪ TRANG CHỦ ---
 0  /
 1  /gioi-thieu
 2  /gioi-thieu/lich-su
 2  /gioi-thieu/ban-chu-nhiem
 1  /su-kien
 2  /su-kien/workshop-git
 2  /su-kien/hackathon
 1  /du-an
 1  /dang-ky
 1  /lien-he
Tổng số trang: 10 | sâu nhất: 2 lần bấm | mồ côi: không có

--- SAU KHI QUÊN LIÊN KẾT TỚI HACKATHON ---
 0  /
 1  /gioi-thieu
 2  /gioi-thieu/lich-su
 2  /gioi-thieu/ban-chu-nhiem
 1  /su-kien
 2  /su-kien/workshop-git
 ?  /su-kien/hackathon
 1  /du-an
 1  /dang-ky
 1  /lien-he
Tổng số trang: 10 | sâu nhất: 2 lần bấm | mồ côi: /su-kien/hackathon</div></div>
<p><strong>Đọc output.</strong> Phần đầu là cây với đường dẫn bên phải — chính là danh sách route sau này. Mỗi trang cách trang chủ nhiều nhất 2 lần bấm. Nút "Đăng ký" đặt thêm trong trang Workshop Git (hai lần bấm từ trang chủ) cho người đang đọc sự kiện tới được <code>/dang-ky</code> chỉ bằng một lần bấm, khỏi quay về trang chủ. Phần cuối là thí nghiệm "quên liên kết": gỡ mũi tên từ <code>/su-kien</code> tới <code>/su-kien/hackathon</code>, trang Hackathon vẫn tồn tại nhưng <strong>không ai bấm tới được</strong> (dấu <code>?</code>) — đó là trang mồ côi. Lỗi này khi viết code nhỏ lắm: quên một thẻ <code>&lt;a&gt;</code>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 0</span><span class="lz-v">Trang chủ <code>/</code> — mọi người bắt đầu ở đây.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 1</span><span class="lz-v">Mục chính trên menu: Giới thiệu · Sự kiện · Dự án · Đăng ký · Liên hệ.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2</span><span class="lz-v">Trang con: Lịch sử CLB, Ban chủ nhiệm, Workshop Git, Hackathon.</span></div>
<div class="lz-layer"><span class="lz-k">Liên kết ngang</span><span class="lz-v">Nút "Đăng ký" ở trang chủ và ở trang sự kiện — việc quan trọng bấm được từ nhiều chỗ.</span></div>
</div>
<p><strong>Mẹo kiểm bằng người thật.</strong> Viết mỗi mục lên một mảnh giấy, nhờ ba bạn xếp chúng thành nhóm theo cách họ nghĩ (kỹ thuật này gọi là <em>card sorting</em> — xếp thẻ). Nếu cả ba xếp "Lịch sử CLB" vào "Giới thiệu" thì tên mục của bạn đúng; nếu ba người ra ba kiểu, hãy đổi tên hoặc gộp mục.</p>
<p>Sơ đồ nên nông, vì mỗi tầng sâu thêm là thêm một lần bấm và thêm một chỗ để người dùng lạc. Có một "quy tắc ngón tay cái" lưu hành là việc quan trọng nên tới được trong vài lần bấm; hãy coi nó là gợi ý, không phải luật, và kiểm bằng cách đưa người thật một nhiệm vụ rồi đo.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhầm sitemap với sitemap.xml.</strong> Sơ đồ site trong bài này là bản vẽ cho <em>người thiết kế và người dùng</em>. Còn <code>sitemap.xml</code> là một tệp danh sách URL cho <em>công cụ tìm kiếm</em> đọc. Hai thứ cùng tên, khác mục đích. Đề thi hỏi "tài liệu nào mô tả cấu trúc trang để lên kế hoạch" thì đáp án là sitemap kiểu cây. Tệp XML sẽ học ở bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-4-seo-hieu-nang">A.4</a>.</p></div>

<h3>Phần 3 — Wireframe: phác khung từng màn hình bằng hộp xám</h3>
<p><strong>Wireframe</strong> (khung dây — bản phác bố cục) là hình vẽ đơn giản cho thấy trong một trang có những khối nào, xếp theo thứ tự nào, to nhỏ ra sao. <strong>Liên tưởng:</strong> bản vẽ mặt bằng căn hộ — chỉ có tường, cửa, chỗ đặt giường; chưa sơn, chưa mua nội thất. Mục đích là bàn về <em>cấu trúc</em>, không bàn về màu hay font.</p>
<table>
<thead><tr><th>Mức</th><th>Là gì</th><th>Dùng khi</th></tr></thead>
<tbody>
<tr><td>Sketch / low-fidelity wireframe (bản phác độ chi tiết thấp)</td><td>Vẽ tay trên giấy, chỉ có hộp và đường</td><td>Bàn ý tưởng, rất nhanh và rẻ</td></tr>
<tr><td>High-fidelity wireframe (độ chi tiết cao hơn)</td><td>Vẽ bằng công cụ, kích thước và chữ thật nhưng vẫn xám</td><td>Chốt bố cục trước khi code</td></tr>
<tr><td>Mockup (bản mô phỏng giao diện)</td><td>Ảnh tĩnh có đủ màu, font, ảnh thật</td><td>Cho khách hoặc nhóm duyệt giao diện</td></tr>
<tr><td>Prototype (bản mẫu tương tác)</td><td>Bấm được, chuyển trang được (nhưng chưa phải code thật)</td><td>Thử luồng sử dụng với người thật</td></tr>
</tbody>
</table>
<p><strong>Vẽ giấy — làm thế nào.</strong></p>
<ol>
<li>Lấy một tờ A4 hoặc trang vở, chia thành 4–6 khung nhỏ cỡ điện thoại. Vẽ <strong>màn hình điện thoại trước</strong> (cách nghĩ mobile-first của bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">4.2</a>), vì khung hẹp buộc bạn chọn cái quan trọng nhất.</li>
<li>Dùng ký hiệu thống nhất: hình chữ nhật có hai đường chéo = ảnh; vài đường ngang = đoạn chữ; hình chữ nhật có chữ = nút; một gạch to = tiêu đề.</li>
<li>Xếp theo thứ tự ưu tiên đã chốt ở Phần 1: thứ quan trọng nhất ở trên, to nhất.</li>
<li>Đánh số các khối và ghi chú ngắn bên cạnh ("1 = logo, bấm về trang chủ").</li>
<li>Vẽ thêm một bản cho màn hình rộng, nơi các khối xếp thành cột.</li>
<li>Đưa cho một bạn, hỏi: "Đây là trang của ai? Bấm đâu để đăng ký?" Nếu bạn ấy chần chừ, sửa trước khi code.</li>
</ol>
<p><strong>Vẽ bằng Figma.</strong> Figma là công cụ thiết kế chạy trên trình duyệt, có gói miễn phí cho cá nhân (điều kiện có thể thay đổi, xem trang của Figma). Ba thao tác đủ cho wireframe: tạo <em>Frame</em> (khung màn hình, phím <code>F</code>, chọn cỡ Phone hoặc Desktop ở thanh bên phải), vẽ <em>Rectangle</em> (phím <code>R</code>) và gõ chữ bằng <em>Text</em> (phím <code>T</code>). Có tính năng <em>auto layout</em> (tự xếp khối theo hàng/cột có khoảng cách) mà bạn sẽ thấy rất giống Flexbox ở bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-10-flexbox">2.10</a>. Tên menu và phím tắt có thể khác theo phiên bản Figma. Muốn học kỹ năng này sâu hơn: <a href="/courses/web-foundations/learn?lessonSlug=wf-3-5b-wireframes">web-foundations bài 3.5b — Wireframe cho lập trình viên</a>; còn tư duy UX nói chung ở khoá <a href="/courses/ux-ui-for-developers">UX/UI for Developers</a>.</p>
<p><strong>Wireframe bằng HTML — chạy thử.</strong> Có một cách "thấy" được wireframe: dựng nó bằng HTML/CSS, chỉ dùng xám và viền. Tệp dưới đây là wireframe trang chủ CLB: header (logo + menu), hero (tiêu đề, ảnh giữ chỗ, nút), ba thẻ sự kiện, chân trang. Hộp có đường chéo là ảnh giữ chỗ. Ba thẻ dùng Grid: 1 cột trên màn hẹp, 3 cột từ 700px (cú pháp bạn đã học ở bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-11-grid">2.11</a> và <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">4.2</a>).</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Wireframe trang chủ CLB Lập trình&lt;/title&gt;
  &lt;style&gt;
    /* WIREFRAME: chỉ dùng xám, viền nét, khối chữ nhật. KHÔNG màu, KHÔNG font đẹp. */
    * { box-sizing: border-box; }
    body { margin: 0; font: 16px/1.5 Arial, sans-serif; color: #333; background: #fff; }
    .khung { border: 2px solid #666; background: #eee; padding: 16px; }
    .anh { border: 2px solid #666; background: linear-gradient(to top right, transparent 49%, #666 50%, transparent 51%),
                                  linear-gradient(to bottom right, transparent 49%, #666 50%, transparent 51%); min-height: 140px; }
    .nut { display: inline-block; border: 2px solid #666; padding: 8px 16px; background: #fff; font-weight: bold; }
    .trang { max-width: 1000px; margin: 0 auto; padding: 16px; display: grid; gap: 16px; }
    header { display: flex; justify-content: space-between; align-items: center; }
    nav { display: flex; gap: 16px; }
    .the { display: grid; gap: 16px; }
    @media (min-width: 700px) { .the { grid-template-columns: repeat(3, 1fr); } }  /* mobile-first: 1 cột -&gt; 3 cột */
    .ghi { font-size: 13px; color: #666; }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;div class="trang"&gt;
    &lt;header class="khung"&gt;
      &lt;strong&gt;[LOGO]&lt;/strong&gt;
      &lt;nav&gt;&lt;span&gt;Giới thiệu&lt;/span&gt;&lt;span&gt;Sự kiện&lt;/span&gt;&lt;span&gt;Dự án&lt;/span&gt;&lt;span&gt;Liên hệ&lt;/span&gt;&lt;/nav&gt;
    &lt;/header&gt;
    &lt;section class="khung"&gt;
      &lt;h1&gt;Cùng nhau viết mã, mỗi tuần một bước&lt;/h1&gt;
      &lt;p&gt;CLB Lập trình mở cửa cho mọi sinh viên, kể cả người mới bắt đầu.&lt;/p&gt;
      &lt;div class="anh"&gt;&lt;/div&gt;
      &lt;p&gt;&lt;span class="nut"&gt;Đăng ký tham gia&lt;/span&gt;&lt;/p&gt;
    &lt;/section&gt;
    &lt;section class="the"&gt;
      &lt;article class="khung"&gt;&lt;div class="anh"&gt;&lt;/div&gt;&lt;h2&gt;Workshop Git&lt;/h2&gt;&lt;p&gt;Thứ Tư, 18:00&lt;/p&gt;&lt;/article&gt;
      &lt;article class="khung"&gt;&lt;div class="anh"&gt;&lt;/div&gt;&lt;h2&gt;Hackathon&lt;/h2&gt;&lt;p&gt;Cuối tuần&lt;/p&gt;&lt;/article&gt;
      &lt;article class="khung"&gt;&lt;div class="anh"&gt;&lt;/div&gt;&lt;h2&gt;Dự án nhóm&lt;/h2&gt;&lt;p&gt;Mở đăng ký&lt;/p&gt;&lt;/article&gt;
    &lt;/section&gt;
    &lt;footer class="khung ghi"&gt;Địa chỉ phòng sinh hoạt · Email liên hệ · Liên kết mạng xã hội&lt;/footer&gt;
  &lt;/div&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p>Lưu thành <code>02-wireframe-giay.html</code> và mở bằng trình duyệt. Bạn sẽ thấy một trang toàn xám: khung header, khung hero với hộp đường chéo, ba thẻ ngang hàng, khung chân trang. Bấm <strong>F12</strong> (Windows) hoặc <strong>Cmd+Option+I</strong> (Mac) mở DevTools, bấm biểu tượng thiết bị (device toolbar, hoặc <strong>Ctrl/Cmd+Shift+M</strong>) và kéo bề rộng hẹp lại: ba thẻ chuyển thành một cột khi bề rộng nhỏ hơn 700px. Trong tab Elements, nhìn thẻ <code>&lt;section class="the"&gt;</code> có nhãn <code>grid</code> bên cạnh; bấm nhãn đó để Chrome vẽ lưới lên trang.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Điện thoại</span><span class="lz-t">1 cột</span><span class="lz-d">Header → hero → 3 thẻ chồng lên nhau → chân trang.</span></div>
  <div class="lz-step"><span class="lz-k">Từ 700px</span><span class="lz-t">3 cột</span><span class="lz-d">Header → hero → 3 thẻ ngang hàng → chân trang.</span></div>
</div>
<div class="callout ok"><strong>Vì sao toàn xám?</strong> Nếu tô màu ngay, người xem sẽ bàn "màu này xấu" thay vì "nút Đăng ký có đúng chỗ không". Xám buộc cuộc thảo luận ở lại với cấu trúc. Màu là việc của style guide ở Phần 4.</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng "Lorem ipsum" và ảnh đẹp trong wireframe.</strong> Chữ giữ chỗ thường ngắn gọn đẹp hơn chữ thật, nên bố cục vỡ khi bạn thay nội dung thật vào. Dùng chữ thật (dù ngắn), và dùng hộp có đường chéo thay cho ảnh để người xem không bị cuốn vào ảnh.</p></div>

<h3>Phần 4 — Style guide: chọn màu, font, khoảng cách một lần, dùng mọi nơi</h3>
<p><strong>Style guide</strong> (bộ quy chuẩn giao diện) là một tài liệu ghi lại các lựa chọn thị giác: bảng màu, font và cỡ chữ, các bậc khoảng cách, dạng nút, ô nhập. <strong>Liên tưởng:</strong> thực đơn cố định của một quán — đầu bếp nào nấu cũng ra cùng một món vì đã có công thức. Với lập trình viên, nó là file cấu hình chung: bạn không chép số <code>#1d4ed8</code> vào 40 chỗ, bạn đặt tên nó một lần.</p>

<h3>4a — Màu</h3>
<p>Chọn màu theo <strong>vai trò</strong>, không theo sở thích:</p>
<div class="kv-grid">
<div class="kv"><span class="k">ink (mực — chữ chính)</span><span class="v">Màu chữ cho đoạn văn, tiêu đề; rất tối để dễ đọc.</span></div>
<div class="kv"><span class="k">muted (mờ — chữ phụ)</span><span class="v">Chữ ghi chú, mô tả; nhạt hơn ink nhưng vẫn phải đủ tương phản.</span></div>
<div class="kv"><span class="k">bg / surface (nền)</span><span class="v">Nền trang và nền thẻ, khối.</span></div>
<div class="kv"><span class="k">primary (chính)</span><span class="v">Màu thương hiệu, dùng cho nút và liên kết chính.</span></div>
<div class="kv"><span class="k">accent (nhấn)</span><span class="v">Màu thứ hai, dùng ít để dẫn mắt tới một chỗ.</span></div>
<div class="kv"><span class="k">semantic (màu ngữ nghĩa)</span><span class="v">Lỗi (đỏ), thành công (xanh lá): màu mang ý nghĩa cố định.</span></div>
</div>
<p>Một mẹo hay được truyền miệng là "60-30-10": khoảng 60% diện tích là màu nền, 30% là màu phụ, 10% là màu nhấn. Coi nó là mẹo ngón tay cái chứ không phải quy định: ý chính là màu nhấn phải <strong>hiếm</strong> thì mới nổi bật.</p>
<p><strong>Mỗi cặp chữ–nền phải đo tương phản.</strong> Tương phản (contrast ratio) là tỉ số giữa độ sáng của hai màu, từ 1:1 (giống hệt) đến 21:1 (đen trên trắng). Tiêu chuẩn WCAG 2.2 (đã giới thiệu ở bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">1.8</a>) đặt các ngưỡng:</p>
<table>
<thead><tr><th>Loại</th><th>Ngưỡng tối thiểu (mức AA)</th></tr></thead>
<tbody>
<tr><td>Chữ thường</td><td>4.5 : 1</td></tr>
<tr><td>Chữ lớn (từ 24px, hoặc từ khoảng 18.66px nếu đậm)</td><td>3 : 1</td></tr>
<tr><td>Thành phần giao diện cần nhận ra (viền ô nhập, biểu tượng)</td><td>3 : 1</td></tr>
<tr><td>Mức nâng cao (AAA) cho chữ thường</td><td>7 : 1</td></tr>
</tbody>
</table>
<p>Bạn không cần nhớ công thức; bạn cần biết nó đo gì. Dù vậy, tôi viết nó thành hàm để bạn thấy nó không phải phép thuật: bốn bước đổi màu hex thành độ sáng rồi lấy tỉ số. Hàm này đặt trong một tệp riêng để các tệp khác dùng lại:</p>
<pre><code class="language-javascript">// Tính tỉ lệ tương phản (contrast ratio) theo công thức WCAG.
// 1) '#rrggbb' -&gt; [r,g,b] 0..255
const rgb = (hex) =&gt; [1, 3, 5].map((i) =&gt; parseInt(hex.slice(i, i + 2), 16));
// 2) kênh sRGB -&gt; tuyến tính (bỏ phần "gamma")
const tuyenTinh = (c) =&gt; { const s = c / 255; return s &lt;= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
// 3) độ sáng tương đối: 0 (đen) .. 1 (trắng)
const doSang = (hex) =&gt; { const [r, g, b] = rgb(hex).map(tuyenTinh); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
// 4) tỉ lệ = (sáng hơn + 0.05) / (tối hơn + 0.05)
export function tiLe(a, b) {
  const [x, y] = [doSang(a), doSang(b)].sort((p, q) =&gt; q - p);
  return (x + 0.05) / (y + 0.05);
}</code></pre>
<p>Tệp thứ hai đo các cặp màu của style guide. Chú ý các cặp "bẫy" tôi cố ý đưa vào:</p>
<pre><code class="language-javascript">// Đo các cặp màu của style guide và so với ngưỡng WCAG (4.5:1 chữ thường, 3:1 thành phần giao diện).
import { tiLe } from './00-lib-tuong-phan.mjs';
const danhGia = (r, nguong) =&gt; (r &gt;= nguong ? 'ĐẠT' : 'TRƯỢT');

const cap = [
  ['Chữ chính (ink) trên nền trắng', '#1f2937', '#ffffff', 4.5],
  ['Chữ phụ (muted) trên nền trắng', '#4b5563', '#ffffff', 4.5],
  ['Chữ phụ (muted) trên nền xám nhạt', '#4b5563', '#f3f4f6', 4.5],
  ['Chữ xám #777777 trên nền trắng', '#777777', '#ffffff', 4.5],
  ['Chữ xám #767676 trên nền trắng', '#767676', '#ffffff', 4.5],
  ['Chữ placeholder #9ca3af trên trắng', '#9ca3af', '#ffffff', 4.5],
  ['Chữ trắng trên nút xanh (primary)', '#ffffff', '#1d4ed8', 4.5],
  ['Chữ trắng trên nút cam #f59e0b', '#ffffff', '#f59e0b', 4.5],
  ['Chữ tối (ink) trên nút cam #f59e0b', '#1f2937', '#f59e0b', 4.5],
  ['Chữ lỗi đỏ #b91c1c trên nền trắng', '#b91c1c', '#ffffff', 4.5],
  ['Chữ ink trên nút xanh hover (lỗi cũ)', '#1f2937', '#1e40af', 4.5],
  ['Chữ ink trên nút cam hover #d98a06', '#1f2937', '#d98a06', 4.5],
  ['Viền focus cam #f59e0b trên trắng', '#f59e0b', '#ffffff', 3],
  ['Viền focus ink #1f2937 trên trắng', '#1f2937', '#ffffff', 3],
  ['Viền focus ink trên nút cam #f59e0b', '#1f2937', '#f59e0b', 3],
  ['Viền ô nhập #d1d5db trên nền trắng', '#d1d5db', '#ffffff', 3],
  ['Viền ô nhập #6b7280 trên nền trắng', '#6b7280', '#ffffff', 3],
];
console.log('Mô tả'.padEnd(40) + 'Tỉ lệ'.padStart(8) + '  Ngưỡng  Kết quả');
for (const [mt, chu, nen, nguong] of cap) {
  const r = tiLe(chu, nen);
  console.log(mt.padEnd(40) + (r.toFixed(2) + ':1').padStart(8) + '  ' + (nguong + ':1').padEnd(6) + '  ' + danhGia(r, nguong));
}</code></pre>
<div class="out"><div class="out">Mô tả                                      Tỉ lệ  Ngưỡng  Kết quả
Chữ chính (ink) trên nền trắng           14.68:1  4.5:1   ĐẠT
Chữ phụ (muted) trên nền trắng            7.56:1  4.5:1   ĐẠT
Chữ phụ (muted) trên nền xám nhạt         6.87:1  4.5:1   ĐẠT
Chữ xám #777777 trên nền trắng            4.48:1  4.5:1   TRƯỢT
Chữ xám #767676 trên nền trắng            4.54:1  4.5:1   ĐẠT
Chữ placeholder #9ca3af trên trắng        2.54:1  4.5:1   TRƯỢT
Chữ trắng trên nút xanh (primary)         6.70:1  4.5:1   ĐẠT
Chữ trắng trên nút cam #f59e0b            2.15:1  4.5:1   TRƯỢT
Chữ tối (ink) trên nút cam #f59e0b        6.83:1  4.5:1   ĐẠT
Chữ lỗi đỏ #b91c1c trên nền trắng         6.47:1  4.5:1   ĐẠT
Chữ ink trên nút xanh hover (lỗi cũ)      1.68:1  4.5:1   TRƯỢT
Chữ ink trên nút cam hover #d98a06        5.30:1  4.5:1   ĐẠT
Viền focus cam #f59e0b trên trắng         2.15:1  3:1     TRƯỢT
Viền focus ink #1f2937 trên trắng        14.68:1  3:1     ĐẠT
Viền focus ink trên nút cam #f59e0b       6.83:1  3:1     ĐẠT
Viền ô nhập #d1d5db trên nền trắng        1.47:1  3:1     TRƯỢT
Viền ô nhập #6b7280 trên nền trắng        4.83:1  3:1     ĐẠT</div></div>
<p><strong>Đọc output.</strong> (1) Chữ chính và chữ phụ trên nền trắng đều đạt. (2) <code>#777777</code> trên trắng là 4.48 — <strong>trượt chỉ vì thiếu 0.02</strong>, còn <code>#767676</code> đạt 4.54; đây là cặp màu nổi tiếng giữa "xám nhạt nhất vẫn đạt" và "xám trông gần giống nhưng trượt". (3) Chữ trắng trên nút cam trượt (2.15), nhưng chữ <em>tối</em> trên nút cam đạt (6.83): đó là lý do trong style guide tôi ghi "accent chỉ làm nền, chữ trên đó phải là ink". (4) Viền ô nhập xám nhạt <code>#d1d5db</code> chỉ 1.47:1, trượt ngưỡng 3:1; đổi thành <code>#6b7280</code> thì đạt. (5) Người dùng bạn không thấy màu như bạn: ánh nắng ngoài trời, màn hình điện thoại giảm sáng, hoặc mắt kém. Số đo đỡ bạn khỏi phải đoán. (6) Ba dòng cuối của nhóm chữ là lỗi mà bản style guide đầu tiên của tôi mắc: <code>.btn:hover</code> đặc hiệu cao hơn <code>.btn-accent</code> nên khi rê chuột lên nút cam, nền bị đè thành xanh đậm <code>#1e40af</code> mà chữ vẫn là ink — 1.68:1, gần như không đọc được. Bản sửa dùng nền cam đậm hơn <code>#d98a06</code> và chữ vẫn là ink: 5.30:1, đạt. (7) Ngưỡng 3:1 cũng áp cho <strong>viền focus</strong>. Viền cam <code>#f59e0b</code> trên nền trắng chỉ 2.15:1 (trượt) và trên chính nút cam thì cùng màu với nền nút nên biến mất; viền ink <code>#1f2937</code> đạt 14.68:1 trên trắng và 6.83:1 cạnh nút cam.</p>
<p>Trong Chrome DevTools, khi bạn bấm vào ô màu của một thuộc tính <code>color</code> trong tab Styles, bộ chọn màu hiển thị tỉ lệ tương phản kèm dấu kiểm — dùng nó để kiểm nhanh. Báo cáo thường niên WebAIM Million (WebAIM là tổ chức nghiên cứu trợ năng; họ quét trang chủ của một triệu website) nhiều năm liền ghi nhận <strong>chữ tương phản thấp</strong> là lỗi trợ năng phổ biến nhất. Nghĩa là lỗi này không hiếm: chính bạn cũng sẽ mắc nếu không đo.</p>
<p>Một nguyên tắc nữa (WCAG 1.4.1, Use of Color): đừng dùng <strong>chỉ riêng màu</strong> để truyền ý. Thông báo lỗi chỉ đổi chữ sang đỏ thì người mù màu không thấy khác biệt; hãy thêm biểu tượng hoặc chữ "Lỗi:". Về cách viết màu trong CSS (hex, rgb, hsl) xem lại bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-8-don-vi-mau-nen">2.8</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chọn xám "trông ổn" bằng mắt.</strong> <code>#aaaaaa</code> hay <code>#999999</code> trên nền trắng nhìn rất "thanh lịch" trên màn hình tốt của bạn, nhưng chỉ đạt 2.32 và 2.85 — dưới xa 4.5:1. Luôn đo bằng số, đừng tin mắt.</p></div>

<h3>4b — Chữ</h3>
<ul>
<li><strong>Tối đa hai họ font.</strong> Một font cho tiêu đề (có thể có cá tính), một cho đoạn văn (dễ đọc). Ba font trở lên thường làm trang rối. Chuỗi font dự phòng (<em>font stack</em>) viết như <code>system-ui, "Segoe UI", Roboto, Arial, sans-serif</code>: trình duyệt thử font đầu tiên, không có thì thử tiếp (xem bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-typography">2.4</a>).</li>
<li><strong>Thang cỡ chữ.</strong> Thay vì mỗi chỗ một cỡ tuỳ hứng (17px, 22px, 13px…), chọn một dãy cỡ nhân dần theo một tỉ lệ, ví dụ 1.25. Chỉ dùng cỡ có trong dãy.</li>
<li><strong>Dòng cao (line-height)</strong> cho đoạn văn thường khoảng 1.5 để mắt dễ xuống dòng; tiêu đề lớn có thể thấp hơn (khoảng 1.2).</li>
<li><strong>Độ dài dòng.</strong> Dòng quá dài khiến mắt khó tìm dòng kế tiếp. Lời khuyên thường gặp trong ngành in ấn và web là khoảng 45–75 ký tự mỗi dòng; trong CSS bạn giới hạn bằng <code>max-width</code> của khối chữ.</li>
</ul>
<p><strong>Lấy font từ đâu?</strong> Có hai con đường.</p>
<ul>
<li><strong>Font hệ thống</strong> (<code>system-ui</code>, Arial, Segoe UI…) đã nằm sẵn trên máy người dùng nên <strong>không cần tải</strong>: chữ hiện ngay, trang nhẹ. Đổi lại, chữ trông hơi khác giữa Windows, Mac và điện thoại. Đây là lựa chọn của <code>03-style-guide.css</code> trong bài này.</li>
<li><strong>Font web.</strong> Muốn chữ có cá tính, bạn nhúng một thư viện font miễn phí như Google Fonts bằng thẻ <code>&lt;link&gt;</code> trong <code>&lt;head&gt;</code>, rồi dùng tên font trong <code>font-family</code> (kèm font dự phòng ở cuối). Cách thứ hai là tự lưu tệp font trên site và khai báo bằng <code>@font-face</code>.</li>
</ul>
<pre><code class="language-html">&lt;!-- Trong &lt;head&gt;: nhúng hai họ font từ Google Fonts (chỉ xin các độ đậm cần dùng) --&gt;
&lt;link href="https://fonts.googleapis.com/css2?family=Poppins:wght@700&amp;family=Inter:wght@400;700&amp;display=swap" rel="stylesheet"&gt;

/* Trong CSS: tên font + font dự phòng ở cuối */
h1, h2 { font-family: "Poppins", system-ui, sans-serif; }
body   { font-family: "Inter", system-ui, sans-serif; }</code></pre>
<p><strong>Chọn một cặp font.</strong> Áp dụng luôn nguyên tắc Contrast: tiêu đề một font có cá tính (ví dụ Poppins, nét tròn hình học), đoạn văn một font trung tính dễ đọc cỡ nhỏ (ví dụ Inter), hoặc dùng một họ duy nhất và đổi độ đậm. Tránh hai font <em>na ná</em> nhau: khác chút xíu thì trông như nhầm lẫn chứ không phải chủ ý. Gõ thử cặp bạn thích trên trang Google Fonts trước khi chốt.</p>
<p><strong>Cái giá của font web:</strong> mỗi họ font và mỗi độ đậm là thêm một tệp phải tải, làm trang chậm hơn, nhất là trên mạng di động. Chỉ xin độ đậm bạn thật sự dùng (ví dụ 400 và 700); tham số <code>display=swap</code> cho chữ hiện ngay bằng font dự phòng rồi mới đổi sang font đẹp. Cách đo ảnh hưởng của font tới tốc độ nằm ở bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-5-thu-nghiem-kiem-tra">4.5</a>.</p>
<h3>4c — Khoảng cách</h3>
<p>Cũng như cỡ chữ, chọn một thang khoảng cách. Cách phổ biến là dùng bội của 4px (hay 8px): 4, 8, 12, 16, 24, 32, 48… (đây là quy ước trong ngành chứ không phải chuẩn W3C). Lợi ích: bạn không phải nghĩ "20px hay 22px?" nữa. Có vài bậc chứ không phải mọi số: <code>20px</code> là bội của 4 nhưng không có trên thang này, buộc bạn chọn 16 hoặc 24 — và chính sự thiếu lựa chọn đó làm trang gọn gàng.</p>
<p>Chạy tệp dưới để in thang chữ và thang khoảng cách, đồng thời kiểm vài giá trị margin có nằm trên thang không:</p>
<pre><code class="language-javascript">// Thang cỡ chữ (nhân dần theo một tỉ lệ) và thang khoảng cách (bội của 4px).
const goc = 16;       // cỡ chữ gốc, px
const tiLeThang = 1.25;
console.log('--- THANG CHỮ: gốc 16px, tỉ lệ 1.25 ---');
console.log('bậc  px       rem');
for (let b = -1; b &lt;= 5; b++) {
  const px = goc * tiLeThang ** b;
  console.log(String(b).padStart(3) + '  ' + px.toFixed(2).padStart(6) + '  ' + (px / goc).toFixed(3));
}

console.log('&#92;n--- THANG KHOẢNG CÁCH: đơn vị 4px ---');
const bac = { 's-1': 1, 's-2': 2, 's-3': 3, 's-4': 4, 's-5': 6, 's-6': 8, 's-7': 12, 's-8': 16 };
for (const [ten, k] of Object.entries(bac)) console.log(ten.padEnd(4) + String(k * 4).padStart(3) + 'px = ' + (k * 4 / 16) + 'rem');

console.log('&#92;n--- KIỂM: giá trị margin trong trang có nằm trên thang không? ---');
const thang = new Set(Object.values(bac).map((k) =&gt; k * 4));
for (const v of [8, 16, 20, 24, 30, 32]) console.log(String(v).padStart(2) + 'px  ' + (thang.has(v) ? 'trên thang' : 'LỆCH THANG'));</code></pre>
<div class="out"><div class="out">--- THANG CHỮ: gốc 16px, tỉ lệ 1.25 ---
bậc  px       rem
 -1   12.80  0.800
  0   16.00  1.000
  1   20.00  1.250
  2   25.00  1.563
  3   31.25  1.953
  4   39.06  2.441
  5   48.83  3.052

--- THANG KHOẢNG CÁCH: đơn vị 4px ---
s-1   4px = 0.25rem
s-2   8px = 0.5rem
s-3  12px = 0.75rem
s-4  16px = 1rem
s-5  24px = 1.5rem
s-6  32px = 2rem
s-7  48px = 3rem
s-8  64px = 4rem

--- KIỂM: giá trị margin trong trang có nằm trên thang không? ---
 8px  trên thang
16px  trên thang
20px  LỆCH THANG
24px  trên thang
30px  LỆCH THANG
32px  trên thang</div></div>
<p><strong>Đọc output.</strong> Cột <code>rem</code> là giá trị bạn dán vào CSS (1rem = 16px nếu người dùng không đổi cỡ chữ gốc của trình duyệt; xem bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">4.3</a>). Bậc 2 là 25.00px, bậc 3 là 31.25px. Cuối cùng, <code>20px</code> và <code>30px</code> bị đánh dấu lệch thang.</p>
<h3>4d — Thành phần và trạng thái</h3>
<p>Style guide cũng mô tả vài <strong>thành phần</strong> (component — mảnh giao diện dùng đi dùng lại) như nút và ô nhập, kèm các <strong>trạng thái</strong> của chúng: bình thường, rê chuột (<code>:hover</code>), đang được chọn bằng bàn phím (<code>:focus-visible</code>), bị vô hiệu. Hai trạng thái sau là chuyện trợ năng: người dùng bàn phím cần thấy mình đang ở đâu, nên đừng xoá viền focus mà không thay bằng thứ khác (bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-pseudo-position">2.5</a> đã dạy pseudo-class). Mỗi trạng thái cũng phải qua phép đo: nền khi rê chuột vẫn phải đủ tương phản với chữ (4.5:1), còn viền focus phải đủ tương phản với nền (3:1).</p>
<h3>4e — Viết style guide thành biến CSS</h3>
<p><strong>Biến CSS</strong> (CSS custom property) khai báo bằng hai gạch đầu tên, thường đặt trong <code>:root</code> (phần tử gốc, nơi mọi phần tử khác thừa hưởng), và dùng bằng <code>var(--tên)</code>. Giống như hằng số trong code: đổi giá trị ở một chỗ, mọi nơi dùng nó đổi theo. (Biến CSS và các tính năng CSS hiện đại khác sẽ được dạy kỹ ở bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-3-css-hien-dai">A.3</a>; ở đây ta chỉ dùng phần cơ bản nhất.)</p>
<pre><code class="language-css">/* BỘ QUY CHUẨN GIAO DIỆN (style guide) viết thành biến CSS: đổi một chỗ, cả site đổi theo */
:root {
  /* màu */
  --c-ink: #1f2937;       /* chữ chính */
  --c-muted: #4b5563;     /* chữ phụ */
  --c-bg: #ffffff;        /* nền trang */
  --c-surface: #f3f4f6;   /* nền thẻ, khối */
  --c-primary: #1d4ed8;   /* nút và liên kết chính */
  --c-primary-hover: #1e40af; /* nút khi rê chuột */
  --c-on-primary: #ffffff;    /* chữ trên nền primary */
  --c-accent: #f59e0b;    /* điểm nhấn: chỉ dùng làm NỀN, chữ trên đó phải là --c-ink */
  --c-accent-hover: #d98a06;  /* nền nút accent khi rê chuột (chữ vẫn là ink) */
  --c-focus: #1f2937;     /* viền focus bàn phím (cần &gt;= 3:1 với nền) */
  --c-line: #6b7280;      /* viền ô nhập (cần &gt;= 3:1) */
  --c-err: #b91c1c;       /* lỗi */
  /* chữ */
  --font: system-ui, "Segoe UI", Roboto, Arial, sans-serif;
  --t-s: 0.8rem; --t-0: 1rem; --t-1: 1.25rem; --t-2: 1.563rem; --t-3: 1.953rem;
  /* khoảng cách (bội của 4px) */
  --s-1: 0.25rem; --s-2: 0.5rem; --s-3: 0.75rem; --s-4: 1rem; --s-5: 1.5rem; --s-6: 2rem; --s-7: 3rem;
  --r: 8px;               /* bo góc */
}
* { box-sizing: border-box; }
body { margin: 0; font: var(--t-0)/1.5 var(--font); color: var(--c-ink); background: var(--c-bg); }
h1 { font-size: var(--t-3); line-height: 1.2; margin: 0 0 var(--s-3); }
h2 { font-size: var(--t-2); line-height: 1.25; margin: 0 0 var(--s-2); }
p  { margin: 0 0 var(--s-4); }
a  { color: var(--c-primary); }

/* thành phần dùng lại */
.btn { display: inline-block; font: inherit; font-weight: 700; padding: var(--s-2) var(--s-5); border: 0;
       border-radius: var(--r); background: var(--c-primary); color: var(--c-on-primary); cursor: pointer; }
.btn:hover { background: var(--c-primary-hover); }
.btn:focus-visible { outline: 3px solid var(--c-focus); outline-offset: 2px; }
.btn-accent { background: var(--c-accent); color: var(--c-ink); }
.btn-accent:hover { background: var(--c-accent-hover); color: var(--c-ink); }  /* đặt SAU .btn:hover, cùng đặc hiệu nên dòng sau thắng */
.field { display: block; width: 100%; font: inherit; padding: var(--s-2) var(--s-3);
         border: 2px solid var(--c-line); border-radius: var(--r); }
.field:focus-visible { outline: 3px solid var(--c-primary); outline-offset: 1px; }
.muted { color: var(--c-muted); }</code></pre>
<p><strong>Đọc dòng <code>font: var(--t-0)/1.5 var(--font)</code> ở <code>body</code>.</strong> <code>font</code> là thuộc tính <strong>viết tắt</strong> (shorthand) gộp nhiều thuộc tính chữ vào một dòng theo mẫu <code>font: &lt;cỡ chữ&gt;/&lt;dòng cao&gt; &lt;họ font&gt;</code>. Dấu <code>/</code> ngăn cỡ chữ với dòng cao (1.5 nghĩa là 1.5 lần cỡ chữ). Sau khi <code>var()</code> được thay bằng giá trị thật, dòng này bằng <code>font-size: 1rem; line-height: 1.5; font-family: system-ui, …</code>. Cần có cả cỡ chữ lẫn họ font thì dòng viết tắt mới hợp lệ. Còn <code>font: inherit</code> ở <code>.btn</code> nghĩa là "lấy nguyên chữ của phần tử cha" (nút bấm mặc định không tự thừa hưởng font của trang).</p>
<p><strong>Đọc hai dòng hover.</strong> <code>.btn:hover</code> (class + pseudo-class) có độ đặc hiệu cao hơn <code>.btn-accent</code> (chỉ class), nên nếu không có dòng <code>.btn-accent:hover</code> thì nền xanh hover sẽ đè lên nút cam (xem mục (6) ở trên). Dòng riêng đó đặt <strong>sau</strong> <code>.btn:hover</code>, cùng độ đặc hiệu nên dòng sau thắng. Viền focus dùng biến <code>--c-focus</code> (màu ink) thay vì màu nhấn.</p>
<p>Rồi tạo trang minh hoạ để chính bạn nhìn thấy style guide — màu, chữ, khoảng cách, nút và ô nhập:</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Style guide — CLB Lập trình&lt;/title&gt;
  &lt;link rel="stylesheet" href="03-style-guide.css"&gt;
  &lt;style&gt;
    .trang { max-width: 760px; margin: 0 auto; padding: var(--s-5); }
    .luoi { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: var(--s-3); margin-bottom: var(--s-5); }
    .mau { border: 1px solid var(--c-line); border-radius: var(--r); overflow: hidden; font-size: 0.8rem; }
    .mau i { display: block; height: 56px; }
    .mau span { display: block; padding: var(--s-2); }
    .ink { background: var(--c-ink); }       .muted-bg { background: var(--c-muted); }
    .surface { background: var(--c-surface); } .primary { background: var(--c-primary); }
    .accent { background: var(--c-accent); }   .err { background: var(--c-err); }
    .bars { margin-bottom: var(--s-5); }
    .bac { background: var(--c-primary); margin: 2px 0; }
    .b1 { height: var(--s-1); } .b2 { height: var(--s-2); } .b3 { height: var(--s-3); }
    .b4 { height: var(--s-4); } .b5 { height: var(--s-5); }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;main class="trang"&gt;
    &lt;h1&gt;Style guide — CLB Lập trình&lt;/h1&gt;
    &lt;p class="muted"&gt;Một trang ghi mọi lựa chọn thị giác. Mọi trang khác chỉ được dùng những thứ có ở đây.&lt;/p&gt;

    &lt;h2&gt;Màu&lt;/h2&gt;
    &lt;div class="luoi"&gt;
      &lt;div class="mau"&gt;&lt;i class="ink"&gt;&lt;/i&gt;&lt;span&gt;ink #1f2937&lt;/span&gt;&lt;/div&gt;
      &lt;div class="mau"&gt;&lt;i class="muted-bg"&gt;&lt;/i&gt;&lt;span&gt;muted #4b5563&lt;/span&gt;&lt;/div&gt;
      &lt;div class="mau"&gt;&lt;i class="surface"&gt;&lt;/i&gt;&lt;span&gt;surface #f3f4f6&lt;/span&gt;&lt;/div&gt;
      &lt;div class="mau"&gt;&lt;i class="primary"&gt;&lt;/i&gt;&lt;span&gt;primary #1d4ed8&lt;/span&gt;&lt;/div&gt;
      &lt;div class="mau"&gt;&lt;i class="accent"&gt;&lt;/i&gt;&lt;span&gt;accent #f59e0b&lt;/span&gt;&lt;/div&gt;
      &lt;div class="mau"&gt;&lt;i class="err"&gt;&lt;/i&gt;&lt;span&gt;err #b91c1c&lt;/span&gt;&lt;/div&gt;
    &lt;/div&gt;

    &lt;h2&gt;Chữ&lt;/h2&gt;
    &lt;p&gt;Đoạn văn thường (t-0), dòng cao 1.5 để mắt dễ đọc. &lt;a href="#"&gt;Liên kết trông như thế này.&lt;/a&gt;&lt;/p&gt;

    &lt;h2&gt;Khoảng cách&lt;/h2&gt;
    &lt;p class="muted"&gt;Mỗi vạch cao đúng một bậc: s-1, s-2, s-3, s-4, s-5 (từ trên xuống).&lt;/p&gt;
    &lt;div class="bars"&gt;
      &lt;div class="bac b1"&gt;&lt;/div&gt;&lt;div class="bac b2"&gt;&lt;/div&gt;&lt;div class="bac b3"&gt;&lt;/div&gt;
      &lt;div class="bac b4"&gt;&lt;/div&gt;&lt;div class="bac b5"&gt;&lt;/div&gt;
    &lt;/div&gt;

    &lt;h2&gt;Nút và ô nhập&lt;/h2&gt;
    &lt;p&gt;&lt;button class="btn"&gt;Đăng ký&lt;/button&gt; &lt;button class="btn btn-accent"&gt;Xem sự kiện&lt;/button&gt;&lt;/p&gt;
    &lt;label for="ten"&gt;Họ tên&lt;/label&gt;
    &lt;input id="ten" class="field" type="text" placeholder="Nguyễn Văn A"&gt;
  &lt;/main&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p>Lưu hai tệp cùng thư mục và mở <code>03-style-guide.html</code>. Bạn sẽ thấy sáu ô màu, một đoạn chữ có liên kết xanh, năm vạch xanh cao dần (mỗi vạch đúng một bậc khoảng cách), hai nút (xanh và vàng cam, chữ trên nút cam màu tối) và một ô nhập viền xám đậm. Rê chuột lên nút cam: nền đậm lên một bậc (<code>#d98a06</code>) và chữ vẫn tối. Bấm phím Tab để nhảy tới một nút: một viền xám đen dày 3px hiện quanh nó (<code>:focus-visible</code>). Rồi làm thí nghiệm quan trọng nhất của cả bài: mở DevTools, vào tab <strong>Elements</strong>, bấm thẻ <code>&lt;html&gt;</code>, trong khung <strong>Styles</strong> tìm khối <code>:root</code> và sửa giá trị <code>--c-primary</code> thành <code>#15803d</code> (xanh lá). Nút "Đăng ký", liên kết và các vạch khoảng cách đổi màu đồng loạt, không phải sửa từng chỗ. Đó chính là sức mạnh của "lặp lại bằng một nguồn duy nhất".</p>
<pre><code class="language-css">:root { --c-primary: #15803d; }   /* thử gõ dòng này trong DevTools &gt; Styles &gt; :root */</code></pre>
<div class="callout warn"><strong>Góc kẻ xấu.</strong> Kẻ lừa đảo (phishing) rất thích sao chép nguyên giao diện của một ngân hàng hay dịch vụ quen thuộc: cùng màu, cùng logo, cùng font. Giao diện giống hệt <strong>không chứng minh</strong> đây là trang thật. Với người dùng, hãy kiểm địa chỉ trong thanh địa chỉ trước khi nhập mật khẩu. Với bạn là người làm web: đừng coi "trông chuyên nghiệp" là bảo vệ; bảo vệ nằm ở HTTPS, tên miền chính chủ và xác thực đúng cách (xem khoá <a href="/courses/authentication">Authentication</a>).</div>

<h3>Phần 5 — Bốn nguyên tắc thiết kế: Tương phản, Lặp lại, Căn lề, Gần nhau</h3>
<p>Bốn nguyên tắc này được nhà thiết kế Robin Williams hệ thống trong cuốn <em>The Non-Designer's Design Book</em> (viết cho người không học thiết kế) và thường được viết tắt theo tiếng Anh: <strong>Contrast, Repetition, Alignment, Proximity</strong>. Bạn không cần là hoạ sĩ để áp dụng chúng; mỗi nguyên tắc tương ứng với những thuộc tính CSS cụ thể.</p>
<table>
<thead><tr><th>Nguyên tắc</th><th>Ý chính (và liên tưởng)</th><th>Thể hiện bằng CSS</th><th>Lỗi hay gặp</th></tr></thead>
<tbody>
<tr><td><strong>Contrast</strong> — tương phản</td><td>Khác nhau thì phải khác nhiều, rõ. Như chuông báo cháy: nếu tiếng nhỏ thì không ai nghe.</td><td>Khác cỡ chữ, độ đậm (<code>font-weight</code>), màu; màu chữ đối với nền</td><td>Hai cỡ chữ gần giống nhau (17px và 18px); chữ xám nhạt</td></tr>
<tr><td><strong>Repetition</strong> — lặp lại</td><td>Cùng loại thì cùng kiểu. Như đồng phục: nhìn là biết cùng đội.</td><td>Biến CSS, class dùng lại (<code>.btn</code>), một file CSS chung</td><td>Mỗi trang một kiểu nút, một tông xanh</td></tr>
<tr><td><strong>Alignment</strong> — căn lề</td><td>Mỗi thứ phải thẳng hàng với một thứ khác. Như dòng chữ trên giấy kẻ ô: mắt đi theo một mép thẳng.</td><td><code>text-align</code>, một cột có <code>max-width</code> và lề chung, Grid/Flex</td><td>Căn giữa mọi thứ; lề lệch vài pixel</td></tr>
<tr><td><strong>Proximity</strong> — gần nhau</td><td>Cái liên quan đặt gần, cái không liên quan để xa. Như tủ quần áo: áo một ngăn, giày một ngăn.</td><td><code>margin</code>/<code>padding</code>/<code>gap</code>: khoảng trong nhóm nhỏ, giữa nhóm lớn</td><td>Mọi khoảng cách đều 20px nên không thấy nhóm nào</td></tr>
</tbody>
</table>
<p>Các nguyên tắc này làm việc cùng nhau. Dưới đây là một cặp trang <strong>trước</strong> và <strong>sau</strong>, cùng nội dung (form đăng ký workshop), khác ở chỗ áp dụng bốn nguyên tắc. Đầu tiên là HTML và CSS của bản "trước":</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Đăng ký Workshop Git (trước)&lt;/title&gt;
  &lt;link rel="stylesheet" href="06a-truoc.css"&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;main class="dk"&gt;
    &lt;h1&gt;Đăng ký Workshop Git&lt;/h1&gt;
    &lt;p class="mota"&gt;Thứ Tư 18:00, phòng Lab. Mang theo laptop.&lt;/p&gt;
    &lt;form&gt;
      &lt;label for="ten"&gt;Họ tên&lt;/label&gt;
      &lt;input id="ten" type="text"&gt;
      &lt;label for="mail"&gt;Email trường&lt;/label&gt;
      &lt;input id="mail" type="email"&gt;
      &lt;p class="ghi-chu"&gt;Chúng tôi chỉ dùng email để gửi nhắc lịch.&lt;/p&gt;
      &lt;button type="submit" class="nut"&gt;Đăng ký&lt;/button&gt;
    &lt;/form&gt;
  &lt;/main&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<pre><code class="language-css">/* TRƯỚC: mỗi chỗ một kiểu, không theo quy chuẩn nào */
body { font-family: Georgia, serif; margin: 0; background: #fafafa; }
.dk { width: 520px; margin: 20px auto; padding: 20px; background: #fff; }
h1 { font-family: Impact, sans-serif; font-size: 22px; color: #e91e63; text-align: center; margin: 20px 0; }
.mota { font-size: 17px; color: #aaaaaa; text-align: right; margin: 20px 0; }
label { font-family: Verdana, sans-serif; font-size: 17px; color: #888888; margin: 20px 0; display: block; }
input { width: 70%; padding: 6px; border: 1px solid #dddddd; margin: 20px 0; }
.ghi-chu { font-size: 17px; color: #999999; margin: 20px 0; }
.nut { font-size: 13px; background: #ffc107; color: #ffffff; border: 0; padding: 7px 11px; margin: 20px 0; }</code></pre>
<p>Mở <code>06a-truoc.html</code>. Bạn sẽ thấy: tiêu đề hồng căn giữa bằng font đậm kiểu poster, đoạn mô tả xám nhạt căn phải, nhãn bằng một font khác, ô nhập mảnh viền nhạt, nút vàng nhỏ chữ trắng. Mọi khoảng cách đều 20px nên chẳng có gì nhóm với gì. Bây giờ tôi đo các cặp màu của nó:</p>
<div class="out"><div class="out">.mota (mô tả)                     2.32:1  ngưỡng 4.5:1  TRƯỢT
label                             3.54:1  ngưỡng 4.5:1  TRƯỢT
.ghi-chu                          2.85:1  ngưỡng 4.5:1  TRƯỢT
.nut (chữ trắng trên vàng)        1.63:1  ngưỡng 4.5:1  TRƯỢT
h1 (hồng trên trắng, chữ lớn)     4.35:1  ngưỡng 3:1  đạt</div></div>
<p>(Mã của <code>09-do-trang-truoc.mjs</code> dùng lại hàm <code>tiLe</code> ở trên, nên chỉ vài dòng.) Đọc: mô tả, nhãn, ghi chú và nút đều trượt 4.5:1; tiêu đề hồng đạt vì là chữ lớn đậm (ngưỡng 3:1). Giờ là bản "sau": nó dùng lại chính <code>03-style-guide.css</code>, nên chỉ cần thêm bố cục:</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Đăng ký Workshop Git (sau)&lt;/title&gt;
  &lt;link rel="stylesheet" href="03-style-guide.css"&gt;
  &lt;link rel="stylesheet" href="06b-sau.css"&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;main class="dk"&gt;
    &lt;h1&gt;Đăng ký Workshop Git&lt;/h1&gt;
    &lt;p class="mota"&gt;Thứ Tư 18:00, phòng Lab. Mang theo laptop.&lt;/p&gt;
    &lt;form&gt;
      &lt;div class="nhom"&gt;
        &lt;label for="ten"&gt;Họ tên&lt;/label&gt;
        &lt;input id="ten" class="field" type="text"&gt;
      &lt;/div&gt;
      &lt;div class="nhom"&gt;
        &lt;label for="mail"&gt;Email trường&lt;/label&gt;
        &lt;input id="mail" class="field" type="email"&gt;
        &lt;p class="ghi-chu muted"&gt;Chúng tôi chỉ dùng email để gửi nhắc lịch.&lt;/p&gt;
      &lt;/div&gt;
      &lt;button type="submit" class="btn"&gt;Đăng ký&lt;/button&gt;
    &lt;/form&gt;
  &lt;/main&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<pre><code class="language-css">/* SAU: chỉ bố cục; màu, chữ, nút, ô nhập lấy từ 03-style-guide.css */
.dk { max-width: 32rem; margin: 0 auto; padding: var(--s-6) var(--s-5); }
.mota { font-size: var(--t-1); color: var(--c-muted); }
.nhom { margin-bottom: var(--s-5); }
.nhom label { display: block; font-weight: 700; margin-bottom: var(--s-1); }
.ghi-chu { font-size: var(--t-s); margin: var(--s-2) 0 0; }</code></pre>
<p>Mở <code>06b-sau.html</code>. Bây giờ: một cột, <strong>một đường lề trái chung</strong> (Alignment); tiêu đề lớn đậm, mô tả nhỏ hơn và mờ hơn (Contrast); nhãn nằm sát ô của nó, còn giữa hai nhóm có khoảng lớn hơn (Proximity); nút và ô nhập đến từ <code>.btn</code>/<code>.field</code> trong style guide (Repetition). Đoạn CSS dưới đây là lõi của Proximity và Alignment:</p>
<pre><code class="language-css">.nhom { margin-bottom: 24px; }                 /* khoảng cách GIỮA các nhóm: lớn */
.nhom label { margin-bottom: 4px; }            /* khoảng cách TRONG một nhóm: nhỏ */
.dk { max-width: 32rem; margin: 0 auto; }      /* một cột, một đường lề trái chung */</code></pre>
<p>Trong DevTools, rê chuột lên một phần tử ở tab Elements: Chrome tô màu vùng margin (cam) và padding (xanh lá) lên trang. Ở bản "trước", các khoảng cam đều bằng nhau nên mắt không thấy nhóm; ở bản "sau" khoảng giữa nhãn và ô nhập nhỏ, khoảng giữa hai nhóm lớn.</p>
<p>Giờ đo sự khác biệt bằng một "linter" nhỏ (linter là công cụ tự động soi lỗi phong cách) đếm xem mỗi bản dùng bao nhiêu font, bao nhiêu cỡ chữ lệch thang, bao nhiêu màu và khoảng cách nằm ngoài style guide:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc CSS</span><span class="lz-d">Đọc tệp CSS và xoá phần chú thích.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tách luật</span><span class="lz-d"><code>tachLuat</code> cắt thành từng khối "bộ chọn { khai báo }", ví dụ <code>.btn { padding: var(--s-2) var(--s-5); }</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Thay biến</span><span class="lz-d"><code>giai</code> đổi <code>var(--s-2)</code> thành giá trị thật tra từ <code>:root</code>: <code>0.5rem 1.5rem</code>, tức 8px và 24px.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">So với quy chuẩn</span><span class="lz-d">Giá trị nào không nằm trong thang chữ, thang khoảng cách hay bảng màu thì bị ghi vào danh sách "ngoài thang".</span></div>
</div>
<p><strong>Không cần hiểu regex.</strong> Phần lớn mã dưới đây là <em>regex</em> (biểu thức chính quy: một mẫu để tìm chuỗi trong văn bản). <code>matchAll</code> trả về mọi chỗ khớp mẫu; cặp ngoặc tròn trong mẫu là <em>nhóm bắt</em>, tức phần nằm trong ngoặc được lấy riêng ra (ở <code>tachLuat</code>: nhóm 1 là bộ chọn trước dấu <code>{</code>, nhóm 2 là các khai báo trong <code>{ }</code>). Đây cũng là phần đọc, không phải phần thi: bạn chỉ cần theo bốn bước ở trên rồi <strong>đọc bảng output</strong> bên dưới.</p>
<pre><code class="language-javascript">// "Linter" cho nguyên tắc Lặp lại: đếm mọi thứ trang đang dùng và tìm giá trị ngoài quy chuẩn.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = dirname(fileURLToPath(import.meta.url));
const doc = (...tep) =&gt; tep.map((t) =&gt; readFileSync(join(dir, t), 'utf8')).join('&#92;n').replace(/&#92;/&#92;*[&#92;s&#92;S]*?&#92;*&#92;//g, '');

const SPACING = new Set([4, 8, 12, 16, 24, 32, 48, 64]);   // thang khoảng cách của style guide
const CO_CHU = new Set([0.8, 1, 1.25, 1.563, 1.953].map((r) =&gt; Math.round(r * 16)));   // thang chữ: 13, 16, 20, 25, 31 px
const chuan = (h) =&gt; { h = h.toLowerCase(); return h.length === 4 ? '#' + [...h.slice(1)].map((c) =&gt; c + c).join('') : h; };

function phanTich(css, quyChuan) {
  const tachLuat = (c) =&gt; [...c.matchAll(/([^{}]+)&#92;{([^{}]*)&#92;}/g)].map((m) =&gt; ({ chon: m[1].trim(), khai: m[2] }));
  const luat = tachLuat(css);
  const bien = {};                                   // biến khai báo trong :root của style guide
  for (const l of [...luat, ...tachLuat(quyChuan)].filter((x) =&gt; x.chon === ':root')) for (const m of l.khai.matchAll(/(--[&#92;w-]+)&#92;s*:&#92;s*([^;]+);/g)) bien[m[1]] = m[2].trim();
  const giai = (v) =&gt; v.replace(/var&#92;((--[&#92;w-]+)&#92;)/g, (_, t) =&gt; bien[t] ?? 'var(?)');
  const palette = new Set(Object.entries(bien).filter(([k]) =&gt; k.startsWith('--c-')).map(([, v]) =&gt; chuan(v)));
  const fonts = new Set(), ngoaiCo = new Set(), sizes = new Set(), colors = new Set(), ngoaiMau = new Set(), ngoaiCach = new Set();
  for (const l of luat.filter((x) =&gt; x.chon !== ':root')) {
    for (const m of l.khai.matchAll(/([&#92;w-]+)&#92;s*:&#92;s*([^;]+)(;|$)/g)) {
      const prop = m[1], val = giai(m[2].trim());
      if (prop === 'font-family') fonts.add(val.split(',')[0].replace(/["']/g, '').trim());
      if (prop === 'font-size') { const n = parseFloat(val); const px = Math.round(/rem/.test(val) ? n * 16 : n); sizes.add(px); if (!CO_CHU.has(px)) ngoaiCo.add(px + 'px'); }
      for (const h of val.match(/#[0-9a-f]{3,6}&#92;b/gi) ?? []) { colors.add(chuan(h)); if (!palette.has(chuan(h))) ngoaiMau.add(chuan(h)); }
      if (/^(margin|padding)/.test(prop))
        for (const n of val.match(/-?[&#92;d.]+(px|rem)/g) ?? []) {
          const px = /rem/.test(n) ? parseFloat(n) * 16 : parseFloat(n);
          if (px !== 0 &amp;&amp; !SPACING.has(px)) ngoaiCach.add(px + 'px');
        }
    }
  }
  if (/--font&#92;s*:/.test(css) &amp;&amp; bien['--font']) fonts.add(bien['--font'].split(',')[0].trim());
  return { fonts, sizes, ngoaiCo, colors, ngoaiMau, ngoaiCach };
}

const guide = doc('03-style-guide.css');
const truoc = phanTich(doc('06a-truoc.css'), guide);
const sau = phanTich(doc('03-style-guide.css', '06b-sau.css'), guide);
const dong = (ten, a, b) =&gt; console.log(ten.padEnd(34) + String(a).padEnd(10) + b);
console.log('Chỉ số'.padEnd(34) + 'TRƯỚC'.padEnd(10) + 'SAU');
dong('font-family khác nhau', truoc.fonts.size, sau.fonts.size);
dong('cỡ chữ NGOÀI thang', truoc.ngoaiCo.size, sau.ngoaiCo.size);
dong('số màu khác nhau đang dùng', truoc.colors.size, sau.colors.size);
dong('màu NGOÀI bảng màu', truoc.ngoaiMau.size, sau.ngoaiMau.size);
dong('margin/padding NGOÀI thang', truoc.ngoaiCach.size, sau.ngoaiCach.size);
console.log('&#92;nTRƯỚC — cỡ chữ lệch thang: ' + [...truoc.ngoaiCo].join(', '));
console.log('TRƯỚC — khoảng cách lệch thang: ' + [...truoc.ngoaiCach].join(', '));
console.log('TRƯỚC — màu ngoài bảng: ' + [...truoc.ngoaiMau].join(', '));
console.log('SAU   — cỡ chữ đang dùng (px): ' + [...sau.sizes].sort((a, b) =&gt; a - b).join(', '));</code></pre>
<div class="out"><div class="out">Chỉ số                            TRƯỚC     SAU
font-family khác nhau             3         1
cỡ chữ NGOÀI thang                2         0
số màu khác nhau đang dùng        8         8
màu NGOÀI bảng màu                7         0
margin/padding NGOÀI thang        4         0

TRƯỚC — cỡ chữ lệch thang: 22px, 17px
TRƯỚC — khoảng cách lệch thang: 20px, 6px, 7px, 11px
TRƯỚC — màu ngoài bảng: #fafafa, #e91e63, #aaaaaa, #888888, #dddddd, #999999, #ffc107
SAU   — cỡ chữ đang dùng (px): 13, 20, 25, 31</div></div>
<p><strong>Đọc output.</strong> Bản "trước": 3 font, 2 cỡ chữ ngoài thang (22px, 17px), 7 màu ngoài bảng, 4 giá trị khoảng cách lệch thang (20, 6, 7, 11px). Bản "sau": 1 font, 0 lỗi lệch (số màu khác nhau là 8 vì bảng màu gồm cả hai màu trạng thái hover và focus). Chương trình không "biết" cái nào đẹp — nó chỉ đếm sự lặp lại. Nhưng chính sự lặp lại là thứ khiến site trông như một người làm. <strong>Lưu ý:</strong> dòng cuối chỉ liệt kê 13, 20, 25, 31px mà không có 16px, vì linter chỉ đếm cỡ chữ khai báo bằng <code>font-size</code>; cỡ chữ 16px của <code>body</code> được khai báo qua thuộc tính viết tắt <code>font: var(--t-0)/1.5 var(--font)</code> nên không được đếm.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — căn giữa mọi thứ.</strong> Căn giữa làm cạnh trái của đoạn văn nhảy lung tung nên mắt khó tìm dòng tiếp. Căn giữa hợp với tiêu đề ngắn hoặc nút; đoạn văn nhiều dòng nên căn trái (với chữ viết từ trái sang phải).</p></div>
<div class="callout ok"><strong>Thứ tự mắt đọc.</strong> Người dùng không đọc, họ <em>quét</em>. Mắt thường dừng ở thứ to nhất, đậm nhất, tương phản nhất, rồi mới đi tiếp. Hãy tự hỏi sau khi áp dụng bốn nguyên tắc: "Nhìn thoáng 3 giây, mắt tôi dừng ở đâu?" Nếu đó không phải nút CTA hoặc tiêu đề, sắp lại.</div>

<h3>Phần 6 — Capstone của Coursera: đọc đúng đề trước khi vẽ nét đầu tiên</h3>
<p>Capstone ở MOOC 5 là bài lớn nhất của chuyên đề. Theo cấu trúc chương 5 của khoá này, nó đi qua ba bài: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-2-pha-thiet-ke">5.2</a> thiết kế (bài này) → <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-3-pha-code">5.3</a> viết mã → <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-4-kiem-sua-nop">5.4</a> kiểm chuẩn, chấm chéo, sửa và nộp. Số pha và tên pha đúng trên Coursera thì tôi chưa kiểm. Trang MOOC: <a href="https://www.coursera.org/learn/web-design-project" target="_blank" rel="noopener">coursera.org/learn/web-design-project</a>. Điều quan trọng nhất của phần này: <strong>bài giảng này không thay thế đề gốc</strong>. Coursera có thể cập nhật đề và rubric, và tôi không chép con số hay tiêu chí cụ thể ở đây để tránh bạn làm theo thông tin cũ. Bạn đọc đề, bài này dạy bạn <em>cách đọc</em>.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mở đề và rubric</div><div class="lz-nsub">Đọc toàn bộ từ đầu đến cuối, một lần không ghi chép; rồi đọc lại từng câu.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tách mỗi yêu cầu thành một dòng</div><div class="lz-nsub">Gạch chân các từ "phải", "cần", "ít nhất", "nên" — phân biệt bắt buộc và gợi ý.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Gắn mỗi yêu cầu với bằng chứng</div><div class="lz-nsub">Yêu cầu này sẽ thể hiện ở trang nào, phần nào của bản thiết kế?</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Ghi hạn nộp và cách chấm</div><div class="lz-nsub">Hạn từng pha, ai chấm, chấm theo thang nào.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Thiết kế vừa đủ</div><div class="lz-nsub">Làm đủ thứ đề yêu cầu trước, rồi mới thêm thứ bạn thích.</div></div></div>
</div>
<p>Checklist có thể dùng mẫu sau (các hàng dưới đây là <strong>ví dụ minh hoạ cách ghi</strong>, không phải nội dung đề thật):</p>
<table>
<thead><tr><th>Yêu cầu (chép nguyên văn từ đề)</th><th>Bắt buộc?</th><th>Bằng chứng trong thiết kế</th><th>Xong?</th></tr></thead>
<tbody>
<tr><td>(ví dụ) "Trang phải có menu điều hướng"</td><td>Có</td><td>Wireframe trang chủ, khối 1; sitemap tầng 1</td><td>☐</td></tr>
<tr><td>(ví dụ) "Có phần liên hệ"</td><td>Có</td><td>Trang <code>/lien-he</code> trong sitemap</td><td>☐</td></tr>
<tr><td>(ví dụ) "Giải thích lựa chọn thiết kế của bạn"</td><td>Theo đề</td><td>Mục "Vì sao chọn màu/font" trong style guide</td><td>☐</td></tr>
</tbody>
</table>
<p><strong>Vì sao cột "bằng chứng" quan trọng?</strong> Theo đề cương bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-4-kiem-sua-nop">5.4</a>, bài capstone được <em>chấm chéo</em> (peer review): người chấm là bạn học khác, họ nhìn sản phẩm cùng phần giải thích của bạn và đối chiếu rubric. Nếu mỗi yêu cầu bạn đã ghi sẵn "nằm ở trang nào", người chấm tìm thấy ngay, và bạn cũng tự phát hiện chỗ thiếu trước khi nộp. Cũng nhớ tuân thủ Coursera Code of Conduct (quy tắc ứng xử của Coursera) mà môn học yêu cầu: tự làm bài của mình, không chép bài người khác.</p>
<p><strong>Liên hệ với bài thi PE.</strong> Bài thi thực hành thường là dựng trang theo một hình mẫu hoặc mô tả trong thời gian có hạn (đây là dạng thường gặp để chuẩn bị, tôi chưa kiểm được từng đề cụ thể). Kỹ năng đọc wireframe rồi dựng lại đúng cấu trúc bạn luyện ở bài này dùng lại nguyên vẹn; xem thêm <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d6-2-on-pe">bài T.2 — thi PE</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — làm thứ đề không yêu cầu, bỏ thứ đề yêu cầu.</strong> Một animation công phu không bù được cho thiếu một mục bắt buộc trong rubric. Hoàn tất checklist bắt buộc trước, thêm thứ khác sau.</p></div>

<h3>Chạy thử từng bước</h3>
<p>Làm theo đúng thứ tự trên Mac hoặc Windows, với VS Code và Chrome. Mọi tệp để chung một thư mục tên <code>pha-thiet-ke</code>. Nhớ cài Node.js (bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-cai-dat">0.3</a>) để chạy các tệp <code>.mjs</code>.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Sitemap bằng dữ liệu</div><div class="lz-nsub">Lưu <code>01-sitemap.mjs</code>, chạy <code>node 01-sitemap.mjs</code>. Xem cây, số lần bấm và trang mồ côi. Sửa tên một trang, chạy lại.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Wireframe xám</div><div class="lz-nsub">Lưu <code>02-wireframe-giay.html</code>, mở bằng Chrome. Bật DevTools, bật device toolbar, kéo hẹp tới dưới 700px; bấm nhãn <code>grid</code> ở tab Elements.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Style guide thành biến</div><div class="lz-nsub">Lưu <code>03-style-guide.css</code> và <code>03-style-guide.html</code>. Mở, rồi trong DevTools sửa <code>--c-primary</code> ở <code>:root</code> và xem nút đổi màu.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đo tương phản</div><div class="lz-nsub">Lưu <code>00-lib-tuong-phan.mjs</code> và <code>04-tuong-phan.mjs</code>, chạy <code>node 04-tuong-phan.mjs</code>. Thêm cặp màu của riêng bạn vào mảng <code>cap</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Thang chữ và khoảng cách</div><div class="lz-nsub">Lưu và chạy <code>05-thang-chu-khoang-cach.mjs</code>. Đổi <code>tiLeThang</code> thành 1.2 xem dãy đổi thế nào.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Trước và sau</div><div class="lz-nsub">Dựng <code>06a-truoc.*</code> và <code>06b-sau.*</code>, mở cạnh nhau. Chạy <code>09-do-trang-truoc.mjs</code> và <code>07-kiem-style.mjs</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Quét cấu trúc</div><div class="lz-nsub">Chạy <code>08-kiem-html.mjs</code> (mã bên dưới) để đếm <code>lang</code>, viewport, <code>h1</code>, ảnh thiếu alt, ô nhập thiếu nhãn trong các trang mẫu.</div></div></div>
</div>
<pre><code class="language-javascript">// Quét các trang mẫu và báo những lỗi cấu trúc hay mất điểm: lang, viewport, h1, ảnh thiếu alt, label–input.
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = dirname(fileURLToPath(import.meta.url));
const dem = (s, re) =&gt; (s.match(re) ?? []).length;
console.log('tệp'.padEnd(24) + 'lang  viewport  h1  &lt;main&gt;  &lt;img&gt; thiếu alt  input không label');
for (const f of readdirSync(dir).filter((x) =&gt; /^&#92;d&#92;d.*&#92;.html$/.test(x)).sort()) {
  const s = readFileSync(join(dir, f), 'utf8');
  const lang = /&lt;html[^&gt;]*&#92;blang="/.test(s) ? 'có' : 'THIẾU';
  const vp = /name="viewport"[^&gt;]*width=device-width/.test(s) ? 'có' : 'THIẾU';
  const imgThieu = (s.match(/&lt;img&#92;b[^&gt;]*&gt;/g) ?? []).filter((t) =&gt; !/&#92;balt=/.test(t)).length;
  const ids = [...s.matchAll(/&lt;input&#92;b[^&gt;]*&#92;bid="([^"]+)"/g)].map((m) =&gt; m[1]);
  const khongLabel = ids.filter((id) =&gt; !new RegExp(&#96;&lt;label[^&gt;]*for="&#36;{id}"&#96;).test(s)).length;
  console.log(f.padEnd(24) + lang.padEnd(6) + vp.padEnd(10) + String(dem(s, /&lt;h1[&#92;s&gt;]/g)).padEnd(4) + String(dem(s, /&lt;main[&#92;s&gt;]/g)).padEnd(8) + String(imgThieu).padEnd(16) + khongLabel);
}</code></pre>
<div class="out"><div class="out">tệp                     lang  viewport  h1  &lt;main&gt;  &lt;img&gt; thiếu alt  input không label
02-wireframe-giay.html  có    có        1   0       0               0
03-style-guide.html     có    có        1   1       0               0
06a-truoc.html          có    có        1   1       0               0
06b-sau.html            có    có        1   1       0               0</div></div>
<p><strong>Đọc output.</strong> Cả bốn trang có <code>lang</code>, viewport, đúng một <code>h1</code>, không ảnh thiếu alt, không ô nhập thiếu nhãn. Trang wireframe báo <code>&lt;main&gt;</code> = 0 vì đây mới là bản phác: khi dựng thật ở bài 5.3 bạn sẽ bọc nội dung chính bằng <code>&lt;main&gt;</code> (bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-6-dom-ngu-nghia">1.6</a>).</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Dạng đề TE thường là tình huống ngắn rồi chọn một đáp án. Các câu sau do tôi tự viết theo dạng đó, <strong>không phải câu đề thật</strong>.</p>
<p><strong>Câu 1.</strong> Nhóm bạn cần một tài liệu cho thấy site có những trang nào, trang nào nằm dưới trang nào, trước khi bắt đầu code. Đó là gì?</p>
<ul><li>A. Style guide</li><li>B. Sitemap</li><li>C. Wireframe của trang chủ</li><li>D. Tệp robots.txt</li></ul>
<p><strong>Đáp án: B.</strong> Sitemap mô tả cấu trúc cả site. Wireframe (C) chỉ nói bên trong một trang. Style guide (A) nói về màu và chữ. robots.txt (D) chỉ dẫn cho công cụ tìm kiếm.</p>
<p><strong>Câu 2.</strong> Trong wireframe, một hình chữ nhật có hai đường chéo thường biểu thị gì?</p>
<ul><li>A. Một nút bấm</li><li>B. Một liên kết bị hỏng</li><li>C. Chỗ giữ cho ảnh</li><li>D. Một ô nhập văn bản</li></ul>
<p><strong>Đáp án: C.</strong> Ký hiệu quy ước cho ảnh giữ chỗ (placeholder). Nút thường là hình chữ nhật có chữ.</p>
<p><strong>Câu 3.</strong> Trong form, nhãn "Email" cách ô "Họ tên" phía trên 8px nhưng cách ô nhập email của nó 24px. Nguyên tắc nào bị vi phạm?</p>
<ul><li>A. Contrast</li><li>B. Repetition</li><li>C. Alignment</li><li>D. Proximity</li></ul>
<p><strong>Đáp án: D.</strong> Nhãn phải gần ô của nó hơn ô khác; ở đây nó dính nhầm vào ô phía trên. Hấp dẫn nhất là C (Alignment) vì "có vẻ lệch", nhưng đề nói về khoảng cách, không nói về mép thẳng hàng.</p>
<p><strong>Câu 4.</strong> Chữ xám <code>#aaaaaa</code> trên nền trắng được nhận xét là khó đọc. Vấn đề nằm ở đâu và cần sửa ra sao?</p>
<ul><li>A. Thiếu Repetition; dùng thêm một font</li><li>B. Tương phản thấp (dưới 4.5:1 cho chữ thường); làm màu chữ đậm hơn</li><li>C. Sai Alignment; căn giữa</li><li>D. Quá gần nhau; tăng margin</li></ul>
<p><strong>Đáp án: B.</strong> Cặp này khoảng 2.3:1, dưới ngưỡng 4.5:1 của WCAG cho chữ thường. Tăng margin hay đổi font không làm chữ đậm hơn.</p>
<p><strong>Câu 5.</strong> Ba trang của site có ba kiểu nút (ba màu, ba độ bo góc). Cách sửa tốt nhất để nguyên tắc Repetition được giữ?</p>
<ul><li>A. Sửa từng nút bằng tay cho giống</li><li>B. Dùng thuộc tính <code>style</code> trên mỗi nút</li><li>C. Định nghĩa một class <code>.btn</code> trong một file CSS chung dùng cho mọi trang</li><li>D. Xoá hết nút</li></ul>
<p><strong>Đáp án: C.</strong> Một nguồn duy nhất để đổi một chỗ là cả site đổi. A và B sẽ lệch lại ngay lần sửa sau.</p>
<p><strong>Câu 6.</strong> Form đăng ký báo lỗi bằng cách đổi dòng chữ "Email không hợp lệ" sang màu đỏ <code>#b91c1c</code>, không thêm gì khác. Vi phạm gì và cách sửa?</p>
<ul><li>A. Proximity; tăng margin giữa dòng lỗi và ô nhập</li><li>B. Không chỉ dùng màu để truyền ý (WCAG 1.4.1); thêm biểu tượng hoặc chữ "Lỗi:" trước thông báo</li><li>C. Tương phản chữ thấp; đổi sang màu đỏ đậm hơn</li><li>D. Repetition; dùng một class lỗi cho mọi trang</li></ul>
<p><strong>Đáp án: B.</strong> Người mù màu hay người xem màn hình giảm sáng có thể không thấy dòng đó "khác" gì so với chữ thường, nên phải có thêm tín hiệu thứ hai (biểu tượng, chữ "Lỗi:"). Hấp dẫn nhất là C vì chuyện đang nói về màu, nhưng <code>#b91c1c</code> trên nền trắng đo được 6.47:1 (xem output của <code>04-tuong-phan.mjs</code>), đã vượt 4.5:1; lỗi nằm ở chỗ chỉ có màu mang ý nghĩa, không phải ở độ đậm của màu.</p>
<p><strong>Dạng PE có thể gặp (chuẩn bị).</strong> Đề cho một wireframe/hình mẫu: header có logo và menu, một hero, ba thẻ ngang hàng, chân trang; yêu cầu dựng bằng HTML/CSS, một cột trên điện thoại. Bạn có thể tự luyện bằng đúng tệp <code>02-wireframe-giay.html</code>: xoá CSS, dựng lại từ đầu trong 20 phút, rồi so sánh.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy hay sai trong đề.</strong> (1) Chọn "sitemap.xml" khi đề hỏi sơ đồ cấu trúc cho người thiết kế. (2) Nhớ ngưỡng 4.5:1 nhưng quên 3:1 cho chữ lớn và thành phần giao diện. (3) Nhầm Proximity (khoảng cách nhóm) với Alignment (mép thẳng hàng). (4) Báo lỗi hay trạng thái chỉ bằng màu, quên WCAG 1.4.1 (cần thêm biểu tượng hoặc chữ).</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Thường có bàn giao thiết kế.</strong> Ở nhiều công ty phần mềm, người thiết kế (designer) hoặc BA vẽ giao diện bằng Figma; dev nhận ticket có link tới đúng khung hình (frame) cần dựng. Dev đọc kích thước, màu, khoảng cách ngay trên Figma rồi đối chiếu với code. Khi OJT ở FPT Software, bạn nhiều khả năng nhận việc theo dạng này; cách làm cụ thể tuỳ dự án.</li>
<li><strong>Design system.</strong> Công ty lớn có sẵn "hệ thống thiết kế": style guide + thư viện thành phần dùng chung, các giá trị như màu và khoảng cách thường được lưu thành <em>design token</em> (hằng số thiết kế) — chính là các biến <code>--c-primary</code>, <code>--s-4</code> bạn viết hôm nay, trong các dự án khác có thể nằm trong cấu hình Tailwind (khoá <a href="/courses/tailwind-css">Tailwind CSS</a>) hoặc trong theme của một thư viện thành phần.</li>
<li><strong>Không có designer thì sao?</strong> Ở đồ án nhóm, bạn tự làm một style guide một trang trong tuần đầu và dán vào kho mã: mọi thành viên đọc cùng một nguồn. Đồ án <a href="/academy/courses/software-development-project">SWP391</a> hưởng lợi ngay.</li>
<li><strong>Nhóm kiểm giao diện.</strong> Khi review, người kiểm so trang với thiết kế: có đúng khoảng cách, đúng màu, và có lỗi tương phản không (công cụ như Lighthouse sẽ báo, xem bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-5-thu-nghiem-kiem-tra">4.5</a>).</li>
<li><strong>Dùng lại là thói quen.</strong> Web React/Next.js như cuongthai.com thường chia giao diện thành component dùng lại — chính là nguyên tắc Repetition ở dạng mã (sau này học ở FER202 và khoá <a href="/courses/react">React</a>).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Wireframe, mockup và prototype khác nhau thế nào?"</strong> — Wireframe là khung bố cục đơn giản, không màu; mockup là ảnh tĩnh có đủ màu, font, ảnh; prototype là bản bấm được để thử luồng. Mức độ chi tiết tăng dần.</li>
<li><strong>"Làm sao đảm bảo giao diện nhất quán trên cả site?"</strong> — Có một style guide, viết nó thành biến CSS/design token, và dùng class hoặc component dùng lại thay vì lặp giá trị; mọi giá trị ngoài quy chuẩn bị coi là lỗi.</li>
<li><strong>"Tỉ lệ tương phản tối thiểu cho chữ thường là bao nhiêu?"</strong> — 4.5:1 theo WCAG mức AA; chữ lớn và thành phần giao diện cần 3:1. Tôi đo bằng DevTools hoặc viết hàm tính theo công thức.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Lấy đề tài dự án bạn đã chọn ở bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d0-4-bat-dau-tai-day">0.4</a> (hoặc tạm dùng một CLB). Điền mẫu design brief vào một tệp văn bản: một câu mục tiêu, hai chân dung, ba nhiệm vụ, một CTA.</li>
<li>Sửa object <code>site</code> trong <code>01-sitemap.mjs</code> thành sitemap của bạn (5–8 trang) và chạy lại. Thêm một "liên kết ngang" cho CTA. Kiểm: không có trang mồ côi.</li>
<li>Vẽ trên giấy wireframe điện thoại của trang chủ và một trang khác, đánh số các khối, chụp ảnh lại.</li>
<li>Sao chép <code>03-style-guide.css</code>, đổi bảng màu sang màu của bạn, thêm các cặp chữ–nền của bạn vào <code>04-tuong-phan.mjs</code> và chạy.</li>
<li>Viết ra checklist yêu cầu của đề capstone (sau khi đọc đề gốc trên Coursera) theo mẫu ở Phần 6.</li>
</ol>
<p><strong>Đạt khi:</strong> output của <code>04-tuong-phan.mjs</code> không có dòng TRƯỢT cho các cặp chữ–nền của bạn; output của <code>01-sitemap.mjs</code> ghi "mồ côi: không có"; bạn có ảnh wireframe giấy và một checklist ít nhất 5 dòng.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">sitemap (sơ đồ site)</span><span class="v">Cây các trang của site và quan hệ giữa chúng, vẽ trước khi code.</span></div>
<div class="kv"><span class="k">wireframe (khung dây)</span><span class="v">Bản phác bố cục một trang: khối nào, thứ tự nào, chưa có màu.</span></div>
<div class="kv"><span class="k">style guide (bộ quy chuẩn giao diện)</span><span class="v">Tài liệu chốt màu, chữ, khoảng cách và thành phần cho cả site.</span></div>
<div class="kv"><span class="k">persona (chân dung người dùng mẫu)</span><span class="v">Một người tưởng tượng nhưng cụ thể, đại diện cho một nhóm người dùng.</span></div>
<div class="kv"><span class="k">CTA (kêu gọi hành động)</span><span class="v">Nút hoặc lời mời làm việc chính, ví dụ "Đăng ký".</span></div>
<div class="kv"><span class="k">contrast ratio (tỉ lệ tương phản)</span><span class="v">Tỉ số độ sáng giữa hai màu, từ 1:1 đến 21:1; chữ thường cần ≥ 4.5:1.</span></div>
<div class="kv"><span class="k">CSS custom property (biến CSS)</span><span class="v">Giá trị đặt tên bằng <code>--tên</code> trong <code>:root</code>, dùng bằng <code>var(--tên)</code>.</span></div>
<div class="kv"><span class="k">CRAP: Contrast, Repetition, Alignment, Proximity</span><span class="v">Bốn nguyên tắc: tương phản, lặp lại, căn lề, gần nhau.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Thiết kế trước khi code vì sửa trên giấy rẻ hơn sửa trong mã; sản phẩm của pha này là hồ sơ nộp được, không chỉ "ý tưởng trong đầu".</li>
<li>Bắt đầu bằng một câu mục tiêu "giúp ai làm gì để đạt gì", vài chân dung và ba nhiệm vụ chính.</li>
<li>Sitemap là cây các trang (khác <code>sitemap.xml</code> cho công cụ tìm kiếm); kiểm số lần bấm và trang mồ côi.</li>
<li>Wireframe bàn về cấu trúc nên dùng xám, chữ thật và hộp đường chéo cho ảnh; vẽ mobile trước.</li>
<li>Style guide chốt màu theo vai trò (mỗi cặp chữ–nền đo ≥ 4.5:1, thành phần giao diện ≥ 3:1), thang chữ, thang khoảng cách; viết thành biến CSS.</li>
<li>Bốn nguyên tắc Contrast–Repetition–Alignment–Proximity biến thành thuộc tính CSS cụ thể; và đề capstone phải đọc từ bản gốc, mỗi yêu cầu gắn một bằng chứng.</li>
</ul>

<a class="link-card" href="https://www.coursera.org/learn/web-design-project" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MOOC 5 — Web Design for Everybody Capstone</span><span class="lc-sub">Trang MOOC chính thức: đọc đề và rubric ở đây trước khi thiết kế.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/Accessibility/Guides/Understanding_WCAG/Perceivable/Color_contrast" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — Color contrast</span><span class="lc-sub">Ngưỡng tương phản WCAG và cách đo, đọc để chắc tay khi chọn bảng màu.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — Using CSS custom properties</span><span class="lc-sub">Biến CSS và var(): nền để viết style guide thành mã.</span></span>
</a>
<a class="link-card" href="https://web.dev/learn/accessibility" target="_blank" rel="noopener">
  <span class="lc-ico">♿</span>
  <span class="lc-body"><span class="lc-title">web.dev — Learn Accessibility</span><span class="lc-sub">Khoá ngắn về trợ năng: nghĩ tới người dùng đa dạng ngay từ thiết kế.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.3 — Coding phase: structure the project and build page by page|||5.3 — Pha viết mã: tổ chức dự án và dựng từng trang",
      slug: "wed201c-d5-3-pha-code",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Chia thư mục css/js/img, tách CSS dùng chung, đặt tên class theo BEM, dựng HTML rồi CSS rồi JS, dùng lại header/footer và dùng Git cho dự án nhỏ, kèm demo chạy thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">WED201c · Chapter 5 · Lesson 5.3 · MOOC 5 Capstone · session 11 · CLO5</span>
<h2>Write code in an organised way: split folders, share CSS files, name classes with BEM, build HTML then CSS then JS, reuse the header/footer and save every step with Git</h2>
<p class="lead">The design from lesson 5.2 is still just paperwork. When it is time to type code, many people dump everything in one file, name classes like <code>.box1</code>, copy the header into eight pages and then edit it eight times. This lesson teaches the opposite: a tidy project structure, one naming convention, a safe build order, one single home for the header/footer, and a Git repository to go back to when you slip. After it, you can build a multi-page site where changing one place changes the whole site.</p>
<p>This part matches <strong>MOOC 5 (Web Design for Everybody Capstone), the coding phase, FLM session 11, CLO5</strong>. According to the FLM session map, session 11 covers the "Lesson choice" and "Coding phase" modules; I have not verified the exact module names or each video on Coursera, so treat this as the closest match. The official brief and the rubric (the marking criteria) live on the MOOC 5 page. The previous phase is <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-2-pha-thiet-ke">lesson 5.2 (design)</a>; the next is <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-4-kiem-sua-nop">lesson 5.4 (validation, peer review, submit)</a> — this lesson does not teach ahead into it.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Split folders</span><span class="lz-d">css/, js/, img/ and clean file names.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">HTML skeleton</span><span class="lz-d">Content + semantic tags + class names, no CSS yet.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">CSS</span><span class="lz-d">Shared files; classes named with BEM.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">JS</span><span class="lz-d">Only adds interaction; with JS off the page still works.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Git</span><span class="lz-d">Commit after every working step.</span></div>
</div>

<h3>Part 0 — From design to code: why "organise"</h3>
<p><strong>Analogy:</strong> a student rental room. If every item has a fixed place (books on the shelf, clothes in the wardrobe, chargers in the drawer) you find anything fast. If things are thrown on the bed, week one is fine, and by week three you spend half an hour looking for a charger. A web project is the same: with few pages the mess does not hurt yet; around page five it starts to.</p>
<p><strong>A real situation.</strong> A SWP391 team has five members and each builds one page. Member A names a class <code>.title</code>; member B also names one <code>.title</code> but with a different font size. After merging, A's page titles suddenly change size and nobody knows why. The team spends a whole session hunting "who overrode whom". Organising code from the start prevents exactly this.</p>
<p><strong>Link to what you know from the backend.</strong> You study Node.js and Spring Boot, so you know a project does not live in one file: there are <code>routes/</code>, <code>controllers/</code>, <code>services/</code>, a separate config, a <code>.gitignore</code>. A static web project needs the same habits, only the folder names differ:</p>
<table>
<thead><tr><th>Backend habit</th><th>Matching front-end habit</th></tr></thead>
<tbody>
<tr><td>Each class/module does one job, in its own folder</td><td>One folder per file type: <code>css/</code>, <code>js/</code>, <code>img/</code>; one role per CSS file</td></tr>
<tr><td>Naming conventions (camelCase, PascalCase…)</td><td>A class naming convention: BEM</td></tr>
<tr><td>Layers: controller calls service, never the reverse</td><td>Layers: HTML (content) → CSS (appearance) → JS (behaviour)</td></tr>
<tr><td>Shared functions, no copy-paste</td><td>Header/footer as a reusable component</td></tr>
<tr><td>Git, small commits, feature branches</td><td>Identical: Git for a static web project too</td></tr>
</tbody>
</table>
<p>Throughout the lesson we build a small site for "CLB Code Xanh" (a student coding club) — the same story as lesson 5.2 (sitemap, a style guide with the colour <code>--c-primary</code>…). We build three representative pages: <strong>Home</strong>, <strong>Events</strong>, <strong>Register</strong>. The other seven pages of the sitemap are done the same way. All code is in the folder <code>chay/wed201c-d5-3-pha-code/</code> that comes with the lesson; type each file following the lesson, then compare with the sample.</p>
<div class="callout ok"><p><strong>Background you already learned.</strong> Relative/absolute paths, <code>index.html</code>, upper/lower case on servers: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-7-anh-lien-ket-bang">lesson 1.7</a> and <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">lesson 1.8</a>. CSS priority (specificity): <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-6-selector-specificity">lesson 2.6</a>. Git basics and GitHub, if you want them in more depth: web-foundations <a href="/courses/web-foundations/learn?lessonSlug=wf-1-3-git">lesson 1.3</a> and <a href="/courses/web-foundations/learn?lessonSlug=wf-1-4-github">lesson 1.4</a>. This lesson recaps briefly, then focuses on <em>applying them to the capstone project</em>.</p></div>

<h3>Part 1 — Folder structure: css/, js/, img/ and clean file names</h3>
<p>We start with the most visible thing: the folder tree. This is the tree of the sample site, printed by a Node script that reads the real folder (<code>01-cay-thu-muc.mjs</code>):</p>
<div class="out">site/
├── css/
│   ├── base.css
│   ├── components.css
│   ├── dang-ky.css
│   └── layout.css
├── img/
│   └── logo.svg
├── js/
│   ├── dang-ky.js
│   ├── site.js
│   └── validate.js
├── dang-ky.html
├── index.html
└── su-kien.html
Số tệp theo đuôi: {".css":4,".html":3,".js":3,".svg":1}</div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Project root</div><div class="lz-nsub">Holds the <code>.html</code> pages. The home page <strong>must</strong> be named <code>index.html</code> so the server returns it automatically for the bare domain.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>css/</code></div><div class="lz-nsub">All style files. Inside, split by role (Part 2).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>js/</code></div><div class="lz-nsub">All JavaScript files. Shared code in one place; code for a single page named after that page.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>img/</code></div><div class="lz-nsub">Images, logos, icons. Images already compressed (see <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-5-thu-nghiem-kiem-tra">lesson 4.5</a>).</div></div></div>
</div>
<p><strong>Five file-naming rules</strong> (breaking one of them is the source of "works on my machine, breaks online"):</p>
<table>
<thead><tr><th>Rule</th><th>Good</th><th>Avoid</th><th>Why</th></tr></thead>
<tbody>
<tr><td>All lower case</td><td><code>dang-ky.html</code></td><td><code>Dang-Ky.html</code></td><td>Linux servers are case-sensitive; Windows and macOS (by default) are not. Works on your machine, 404 online</td></tr>
<tr><td>No accents, no spaces</td><td><code>su-kien.html</code></td><td><code>sự kiện.html</code>, <code>su kien.html</code></td><td>Spaces and accents get encoded in URLs as <code>%20</code> and so on, and links break easily</td></tr>
<tr><td>Join words with hyphens</td><td><code>workshop-git.html</code></td><td><code>workshop_git.html</code>, <code>workshopGit.html</code></td><td>One convention for the whole team; hyphens are the common habit for URL names</td></tr>
<tr><td>Names describe the content</td><td><code>hackathon-2026-poster.webp</code></td><td><code>IMG_0042.jpg</code>, <code>anh1.png</code></td><td>In three months nobody remembers what <code>anh1</code> is; names also help SEO</td></tr>
<tr><td>No "final" suffixes</td><td>let Git keep the history</td><td><code>index-final2-that.html</code></td><td>A "final" always has a later one; Git (Part 6) does this job better</td></tr>
</tbody>
</table>
<p><strong>Flat pages or pages in subfolders?</strong> With 3–10 pages, keep them flat in the root for simplicity. If your sitemap has levels (for example <code>/su-kien/workshop-git</code>) you may put <code>su-kien/workshop-git.html</code>. Then the path to the CSS must "go up one level". Practise reading this table:</p>
<table>
<thead><tr><th>Page being opened</th><th>Path to <code>css/base.css</code></th><th>Kind</th></tr></thead>
<tbody>
<tr><td><code>index.html</code> (in the root)</td><td><code>css/base.css</code></td><td>relative</td></tr>
<tr><td><code>su-kien/workshop-git.html</code></td><td><code>../css/base.css</code></td><td>relative, up one level</td></tr>
<tr><td>any page</td><td><code>/css/base.css</code></td><td>absolute from the domain root</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — using <code>/css/base.css</code> (starting with a slash) to avoid counting <code>../</code>.</strong> It is only right when the site sits at the root of the domain. Two situations break it: (1) you open the file straight from disk (<code>file://</code>): the slash points to the root of the disk, not your project folder, so all CSS is lost; (2) you publish to a GitHub Pages "project site" whose address is <code>https://&lt;name&gt;.github.io/&lt;repo&gt;/</code>: the slash points to <code>https://&lt;name&gt;.github.io/</code>, dropping the <code>/&lt;repo&gt;/</code> part, so you also get 404. For the capstone use relative paths (<code>css/…</code>, <code>../css/…</code>) so it works wherever it is opened.</p></div>
<p><strong>What about frameworks?</strong> You will meet this idea again: Next.js serves everything in <code>public/</code> from the root path (<code>public/img/logo.svg</code> → <code>/img/logo.svg</code>); Express uses <code>app.use(express.static('public'))</code>; Spring Boot serves <code>src/main/resources/static/</code>. There, paths starting with <code>/</code> are the norm because the site surely runs at the root. A static HTML site you hand in may not.</p>

<h3>Part 2 — Sharing CSS files: one role per file</h3>
<p>One 1,500-line <code>style.css</code> works, but editing it is like searching a trouser pocket: you do not know which line holds the button, and deleting a rule you do not know which page breaks. The tidy way: split by <strong>role</strong>, from "foundation" up to "specific", and load in exactly that order.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">dang-ky.css (one page only)</span><span class="lz-v">Only what other pages do not need. Loaded last.</span></div>
  <div class="lz-layer"><span class="lz-k">components.css</span><span class="lz-v">Blocks reused on many pages: buttons, cards, menu, forms, header, footer.</span></div>
  <div class="lz-layer"><span class="lz-k">layout.css</span><span class="lz-v">Containers and grids: <code>.container</code>, <code>.grid</code>. Only decides placement.</span></div>
  <div class="lz-layer"><span class="lz-k">base.css (foundation)</span><span class="lz-v">Design variables (from the 5.2 style guide), a light reset, type. No specific components.</span></div>
</div>
<p>Why this order: when two rules have the same priority, the <strong>later rule wins</strong> (lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-6-selector-specificity">2.6</a>). A file loaded later gets to "adjust" earlier files, so one page's own file must come last. In HTML, that is the order of the <code>&lt;link&gt;</code> tags:</p>
<pre><code class="language-html">&lt;link rel="stylesheet" href="css/base.css"&gt;
&lt;link rel="stylesheet" href="css/layout.css"&gt;
&lt;link rel="stylesheet" href="css/components.css"&gt;
&lt;link rel="stylesheet" href="css/dang-ky.css"&gt;   &lt;!-- only on the register page --&gt;</code></pre>
<p><strong>Rule for choosing a file:</strong> anything used on two or more pages goes into <code>components.css</code>; anything only one page needs goes into that page's own file. Do not split in a hurry when you have one page; split when the second page needs the same thing.</p>
<p><strong>The foundation file.</strong> This is the sample site's <code>base.css</code>: the main variables are the style guide you fixed in lesson 5.2, so changing <code>--c-primary</code> in one place changes the whole site.</p>
<pre><code class="language-css">/* BASE: design variables (from the lesson 5.2 style guide), a light reset, type. No specific components. */
:root {
  --c-ink: #1f2937;
  --c-muted: #4b5563;
  --c-bg: #ffffff;
  --c-surface: #f3f4f6;
  --c-primary: #1d4ed8;
  --c-primary-hover: #1e40af;
  --c-on-primary: #ffffff;
  --c-accent: #f59e0b;
  --c-accent-hover: #d98a06;
  --c-focus: #1f2937;
  --c-line: #6b7280;
  --c-err: #b91c1c;
  --font: system-ui, "Segoe UI", Roboto, Arial, sans-serif;
  --t-0: 1rem; --t-1: 1.25rem; --t-2: 1.563rem; --t-3: 1.953rem;
  --s-1: 0.25rem; --s-2: 0.5rem; --s-3: 0.75rem; --s-4: 1rem; --s-5: 1.5rem; --s-6: 2rem; --s-7: 3rem;
  --r: 8px;
}
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font: var(--t-0)/1.5 var(--font); color: var(--c-ink); background: var(--c-bg); }
img { max-width: 100%; height: auto; }
h1, h2, h3 { line-height: 1.2; margin: 0 0 var(--s-3); }
h1 { font-size: var(--t-3); }
h2 { font-size: var(--t-2); }
h3 { font-size: var(--t-1); }
p { margin: 0 0 var(--s-4); }
a { color: var(--c-primary); }
:focus-visible { outline: 3px solid var(--c-focus); outline-offset: 2px; }</code></pre>
<p><strong>Why does splitting help, beyond tidiness?</strong></p>
<ul>
<li><strong>Reuse across pages:</strong> every page loads the same <code>base.css</code>. Browsers usually keep downloaded files in a cache, so when you go to the second page it usually does not download it again. If you stuff CSS into each page (<code>&lt;style&gt;</code> or <code>style=""</code>), each page carries its own copy and a fix means editing many places.</li>
<li><strong>Find and fix fast:</strong> the button is wrong, so open <code>components.css</code> and look for the <code>btn</code> section.</li>
<li><strong>Teamwork:</strong> one file per person, fewer collisions on merge (related to Git, Part 6).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — splitting CSS files with <code>@import</code> to look tidy.</strong> <code>@import</code> inside a CSS file means the browser only learns about the child file after it has finished downloading the parent, forming a chain of waits, usually slower than several <code>&lt;link&gt;</code> tags side by side. Use several <code>&lt;link&gt;</code> tags as above. (On large projects companies use bundlers; the capstone does not need one.)</p></div>
<p><strong>See it with DevTools.</strong> Open the sample site, press F12, go to the <strong>Network</strong> tab, tick "Disable cache" and reload: you see four CSS files downloaded. Untick, reload again and go to another page of the site: the Size column of the shared files may show <code>(disk cache)</code> or <code>(memory cache)</code>, or status 304, depending on how the server is configured. Whichever label, the meaning is "not downloaded from scratch".</p>

<h3>Part 3 — Naming classes: an introduction to BEM</h3>
<p><strong>The problem.</strong> CSS has no "scope": a class <code>.title</code> written anywhere applies to <em>every</em> element with that class, on every page that loads that CSS file. If you write <code>.card .title</code> (descendant) to "narrow it down", the priority rises to (0,2,0) and later overriding needs something even heavier. This is exactly what happened to the SWP391 team above.</p>
<p><strong>BEM</strong> (Block – Element – Modifier) is a naming convention so that each class tells which block it belongs to and stands alone without nested selectors. Three ideas:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Block</span><span class="v">An independent component with its own meaning: <code>card</code>, <code>nav</code>, <code>btn</code>, <code>site-header</code>.</span></div>
<div class="kv"><span class="k">Element (a part of a block)</span><span class="v">A part that cannot stand alone outside the block: <code>card__title</code>, <code>nav__link</code>. Joined with two underscores.</span></div>
<div class="kv"><span class="k">Modifier (a variant / state)</span><span class="v">A different version of a block or element: <code>btn--accent</code>, <code>nav__link--active</code>. Joined with two hyphens.</span></div>
</div>
<p><strong>Analogy:</strong> a Block is a house named "card". An Element is a window of <em>that house</em>: <code>card__title</code> means "the title of the card", not anybody else's title. A Modifier is the same house painted another colour, for example <code>card--featured</code> (the highlighted house).</p>
<p>Here is correct use in the sample site. In HTML:</p>
<pre><code class="language-html">&lt;article class="card card--featured"&gt;
  &lt;h3 class="card__title"&gt;Workshop Git&lt;/h3&gt;
  &lt;p class="card__meta"&gt;Thứ Tư 18:00 · Phòng Lab&lt;/p&gt;
&lt;/article&gt;
&lt;a class="btn btn--accent" href="dang-ky.html"&gt;Đăng ký tham gia&lt;/a&gt;</code></pre>
<p>In CSS, <strong>each rule uses a single class</strong>, so the priority is always (0,1,0) and whoever is written later wins, with no "selector race":</p>
<pre><code class="language-css">.card          { background: var(--c-surface); border-radius: var(--r); padding: var(--s-5); }
.card__title   { margin-bottom: var(--s-2); }
.card--featured { border-left: 6px solid var(--c-accent); }</code></pre>
<p><strong>Eight rules to remember</strong>, then run the checker below:</p>
<ol>
<li>Lower case; words inside a name joined with a single hyphen (<code>site-header</code>).</li>
<li>Element: <code>block__element</code>. Modifier: <code>block--modifier</code> or <code>block__element--modifier</code>.</li>
<li>Style with <strong>one class</strong>: no nesting (<code>.card .title</code>), no <code>id</code> for styling, no bare tags for components.</li>
<li><strong>A modifier always travels with the base class</strong>: <code>class="btn btn--accent"</code>, never just <code>class="btn--accent"</code>.</li>
<li>Only one level of element: HTML may nest three or four levels but the name stays <code>card__title</code>, not <code>card__body__title</code>. The name expresses the relation to the <em>block</em>, not to the parent tag.</li>
<li>Name by <strong>meaning</strong>, not by <strong>looks</strong>: <code>btn--accent</code> instead of <code>btn--yellow</code>. If the accent colour changes to blue, <code>btn--yellow</code> starts lying.</li>
<li>No meaningless numbering (<code>box1</code>, <code>box2</code>).</li>
<li>A class used only so JavaScript can find an element gets the prefix <code>js-</code> (<code>js-nav-toggle</code>) and <strong>no</strong> style. Looking at the HTML you know which class belongs to CSS and which to JS; editing CSS does not break JS.</li>
</ol>
<p>The script <code>05-bem.mjs</code> below checks class names with a regular expression (regex; you met it in lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-9-validate-form">3.9</a>) and prints the reason. The most important part is the BEM pattern; run the whole file to see 12 names:</p>
<pre><code class="language-javascript">const TU = '[a-z][a-z0-9]*(?:-[a-z0-9]+)*';            // one "word": lower case, digits, hyphens
const BEM = new RegExp(&#96;^&#36;{TU}(?:__&#36;{TU})?(?:--&#36;{TU})?$&#96;);  // block, block__element, --modifier
console.log(BEM.test('card__title'));   // true
console.log(BEM.test('card__body__title')); // false: two element levels</code></pre>
<div class="out">ĐÚNG     .btn                  block=btn
ĐÚNG     .btn--accent          block=btn modifier=accent
ĐÚNG     .card__title          block=card element=title
ĐÚNG     .card--featured       block=card modifier=featured
ĐÚNG     .nav__link--active    block=nav element=link modifier=active
SAI      .Card                 có chữ hoa — dùng chữ thường
SAI      .card_title           gạch dưới đơn — dùng gạch ngang trong từ
SAI      .card__body__title    hai cấp element (a__b__c) — làm phẳng: a__c
CẢNH BÁO .red-text             đặt theo hình thức (màu) — đổi màu là tên sai; hãy đặt theo ý nghĩa
CẢNH BÁO .box1                 tên không nói lên vai trò (box1, item2…)
ĐÚNG     .site-header__logo    block=site-header element=logo
SAI      .navLink              có chữ hoa — dùng chữ thường</div>
<p><strong>Reading the output.</strong> The first five names match the pattern. <code>Card</code> and <code>navLink</code> are wrong because of capital letters; <code>card_title</code> is wrong because of a single underscore (neither an element nor a word joiner); <code>card__body__title</code> is wrong because of two element levels. <code>red-text</code> and <code>box1</code> match the pattern but break the "name by meaning" rule, so the checker only warns. A good name for <code>red-text</code> is <code>form__error</code> (an error), and for <code>box1</code> it is <code>card</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — writing <code>class="btn--accent"</code> and forgetting <code>btn</code>.</strong> A modifier only <em>changes</em> the different part (background, text colour); padding, rounded corners, the cursor… live in <code>.btn</code>. Forget the base class and the button loses its button shape, keeping only a colour. Always write <code>class="btn btn--accent"</code>. This is also a favourite in "why is the button not styled" exam questions.</p></div>
<p><strong>BEM is not the only rule.</strong> Some places use Tailwind (utility classes written straight in the HTML, see the course <a href="/courses/tailwind-css">Tailwind CSS</a>), some use CSS Modules in React, Bootstrap has its own names (<code>btn btn-primary</code>, see <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-4-bootstrap">lesson 4.4</a>). What matters for the capstone: <strong>choose one convention and use it consistently</strong>. BEM fits because you write CSS by hand and the rubric rewards tidy, readable CSS.</p>

<h3>Part 4 — HTML skeleton first, CSS second, JS last</h3>
<p>A page has three "layers", and each should be finished and checked before the next:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">3. JavaScript — behaviour</span><span class="lz-v">Open/close the menu, check forms. Added on top; not a condition for the page to be usable.</span></div>
  <div class="lz-layer"><span class="lz-k">2. CSS — appearance</span><span class="lz-v">Colour, type, layout. Turn it off and the content is still readable.</span></div>
  <div class="lz-layer"><span class="lz-k">1. HTML — content and structure</span><span class="lz-v">Text, images, links, semantic tags. The only layer you must have.</span></div>
</div>
<p>This idea has a name: <strong>progressive enhancement</strong>. Everyday example: building a house, you pour the foundation and raise the walls first (HTML), then paint (CSS), then install smart lights (JS). If the smart lights fail the house is still liveable; the other way round, installing lights before there are walls is meaningless.</p>
<p><strong>Concrete reasons for this order:</strong></p>
<table>
<thead><tr><th>If you do it backwards</th><th>Consequence</th></tr></thead>
<tbody>
<tr><td>CSS before HTML</td><td>You do not know which element you are styling; you write selectors from imagination and fix them when the real HTML differs.</td></tr>
<tr><td>JS before HTML</td><td><code>document.querySelector('.js-nav')</code> returns <code>null</code> because the element does not exist yet; the code errors and you waste time looking in the wrong place (see <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-7-dom-api">lesson 3.7</a>).</td></tr>
<tr><td>All three at once</td><td>When something breaks you cannot tell which layer. With separate layers, the bug is in the layer you just added.</td></tr>
<tr><td>Skipping layer 1</td><td>Screen readers and search engines see a pile of meaningless <code>div</code>s (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-6-dom-ngu-nghia">lesson 1.6</a>, <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">1.8</a>).</td></tr>
</tbody>
</table>
<h4>Step 1 — HTML skeleton: real content, semantic tags, class names</h4>
<p>Write real content (avoid "Lorem ipsum" when you can: real text exposes length problems early), use <code>header</code>, <code>nav</code>, <code>main</code>, <code>section</code>, <code>article</code>, <code>footer</code>, one <code>h1</code> per page, and assign the BEM class names right away. This is the home page in its "skeleton only" state, with no CSS or JS loaded (<code>02-khung-html.html</code>):</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;CLB Code Xanh — Trang chủ (mới có khung HTML)&lt;/title&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;header class="site-header"&gt;
  &lt;a class="site-header__logo" href="index.html"&gt;CLB Code Xanh&lt;/a&gt;
  &lt;nav class="nav" aria-label="Menu chính"&gt;
    &lt;ul class="nav__list"&gt;
      &lt;li&gt;&lt;a class="nav__link nav__link--active" href="index.html" aria-current="page"&gt;Trang chủ&lt;/a&gt;&lt;/li&gt;
      &lt;li&gt;&lt;a class="nav__link" href="su-kien.html"&gt;Sự kiện&lt;/a&gt;&lt;/li&gt;
      &lt;li&gt;&lt;a class="nav__link" href="dang-ky.html"&gt;Đăng ký&lt;/a&gt;&lt;/li&gt;
    &lt;/ul&gt;
  &lt;/nav&gt;
&lt;/header&gt;
&lt;main id="noi-dung"&gt;
  &lt;section class="hero"&gt;
    &lt;h1 class="hero__title"&gt;Học lập trình cùng nhau, từ buổi đầu tiên&lt;/h1&gt;
    &lt;p class="hero__lead"&gt;CLB Code Xanh tổ chức workshop và hackathon cho sinh viên mới bắt đầu.&lt;/p&gt;
    &lt;a class="btn btn--accent" href="dang-ky.html"&gt;Đăng ký tham gia&lt;/a&gt;
  &lt;/section&gt;
  &lt;section&gt;
    &lt;h2&gt;Sắp diễn ra&lt;/h2&gt;
    &lt;article class="card card--featured"&gt;
      &lt;h3 class="card__title"&gt;Workshop Git&lt;/h3&gt;
      &lt;p class="card__meta"&gt;Thứ Tư 18:00 · Phòng Lab&lt;/p&gt;
      &lt;p&gt;Cài Git, tạo kho mã đầu tiên và commit đúng cách.&lt;/p&gt;
    &lt;/article&gt;
    &lt;article class="card"&gt;
      &lt;h3 class="card__title"&gt;Hackathon cuối tuần&lt;/h3&gt;
      &lt;p class="card__meta"&gt;Thứ Bảy 08:00 · Hội trường&lt;/p&gt;
      &lt;p&gt;Làm nhóm 4 người, dựng một trang web trong một ngày.&lt;/p&gt;
    &lt;/article&gt;
  &lt;/section&gt;
&lt;/main&gt;
&lt;footer class="site-footer"&gt;
  &lt;p class="site-footer__text"&gt;CLB Code Xanh · Liên hệ: &lt;a href="mailto:clb@example.com"&gt;clb@example.com&lt;/a&gt;&lt;/p&gt;
&lt;/footer&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p>Open this page in a browser: you see black text on white, blue underlined links, the menu as a bulleted list. <strong>It is still fully readable and usable.</strong> That is the standard: if the HTML layer is good, the rest is just make-up. Check the skeleton with the W3C Markup Validator as in lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">1.8</a> <em>before</em> moving to the CSS step.</p>
<h4>Step 2 — CSS: load files, build block by block</h4>
<p>Add three <code>&lt;link&gt;</code> tags in <code>&lt;head&gt;</code> and write <code>components.css</code> block by block in BEM, <strong>mobile-first</strong> (write for the narrow screen first, widen with <code>@media (min-width: …)</code> as in lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">4.2</a>). Here is the whole <code>components.css</code> of the sample site; notice each block has its own section and every selector is a single class:</p>
<pre><code class="language-css">/* COMPONENTS: one cluster per block; names follow BEM: block__element--modifier */

/* ---- btn ---- */
.btn { display: inline-block; font: inherit; font-weight: 700; padding: var(--s-2) var(--s-5); border: 0;
       border-radius: var(--r); background: var(--c-primary); color: var(--c-on-primary);
       text-decoration: none; cursor: pointer; }
.btn:hover { background: var(--c-primary-hover); }
.btn--accent { background: var(--c-accent); color: var(--c-ink); }
.btn--accent:hover { background: var(--c-accent-hover); }

/* ---- site-header + nav ---- */
.site-header { background: var(--c-surface); border-bottom: 1px solid var(--c-line); }
.site-header__inner { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
                      gap: var(--s-3); padding-block: var(--s-3); }
.site-header__logo { display: inline-flex; align-items: center; gap: var(--s-2); font-weight: 700;
                     color: var(--c-ink); text-decoration: none; }
.nav { margin-inline-start: auto; }
.nav__toggle { display: none; font: inherit; padding: var(--s-2) var(--s-4); border: 2px solid var(--c-line);
               border-radius: var(--r); background: var(--c-bg); color: var(--c-ink); cursor: pointer; }
.nav__list { display: flex; flex-wrap: wrap; gap: var(--s-2) var(--s-4); margin: 0; padding: 0; list-style: none; }
.nav__link { color: var(--c-ink); text-decoration: none; padding-block: var(--s-1); }
.nav__link:hover { text-decoration: underline; }
.nav__link--active { font-weight: 700; border-bottom: 3px solid var(--c-primary); }
.nav--collapsible .nav__toggle { display: inline-block; }
.nav--collapsible .nav__list { display: none; flex-direction: column; width: 100%; }
.nav--collapsible.nav--open .nav__list { display: flex; }
@media (min-width: 48em) {
  .nav--collapsible .nav__toggle { display: none; }
  .nav--collapsible .nav__list { display: flex; flex-direction: row; width: auto; }
}

/* ---- hero ---- */
.hero { padding-block: var(--s-7); }
.hero__title { max-width: 24ch; }
.hero__lead { font-size: var(--t-1); color: var(--c-muted); max-width: 40rem; }

/* ---- card ---- */
.card { background: var(--c-surface); border-radius: var(--r); padding: var(--s-5); }
.card__title { margin-bottom: var(--s-2); }
.card__meta { color: var(--c-muted); font-size: 0.875rem; margin-bottom: var(--s-3); }
.card--featured { border-left: 6px solid var(--c-accent); }

/* ---- form ---- */
.form { max-width: 32rem; }
.form__group { margin-bottom: var(--s-5); }
.form__label { display: block; font-weight: 700; margin-bottom: var(--s-1); }
.form__field { display: block; width: 100%; font: inherit; padding: var(--s-2) var(--s-3);
               border: 2px solid var(--c-line); border-radius: var(--r); background: var(--c-bg); }
.form__error { color: var(--c-err); margin: var(--s-1) 0 0; min-height: 1.5em; }
.form__ok { padding: var(--s-4); border-radius: var(--r); background: var(--c-surface); border-left: 6px solid var(--c-primary); }

/* ---- site-footer ---- */
.site-footer { margin-top: var(--s-7); padding-block: var(--s-5); background: var(--c-ink); color: var(--c-bg); }
.site-footer__link { color: var(--c-bg); }
.site-footer__text { margin: 0; }</code></pre>
<p>Read the <code>nav</code> section closely: by default the menu is open, so with JS off it is still usable. Only when JS runs and adds the class <code>nav--collapsible</code> does the menu collapse on narrow screens. That is the spirit of progressive enhancement written in CSS.</p>
<h4>Step 3 — JS: added last, and the page must not depend on it</h4>
<p>Our JS is tiny: a "Menu" button toggles the list on narrow screens. The <code>&lt;button&gt;</code> exists in the HTML but CSS hides it (<code>display: none</code>); only JS "switches the feature on" by adding a class. The <code>&lt;script&gt;</code> has <code>defer</code> so it runs after the HTML has been parsed (lessons <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-8-su-kien">3.8</a> and <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-5-js-nen-tang">3.5</a>), with no need to wrap it in <code>DOMContentLoaded</code>:</p>
<pre><code class="language-javascript">// Shared by every page. js-* classes only let JS find elements; they have no styles.
// If JS does not run, the menu is still open and usable.
function khoiTaoMenu() {
  const nav = document.querySelector('.js-nav');
  const nut = document.querySelector('.js-nav-toggle');
  if (!nav || !nut) return;
  nav.classList.add('nav--collapsible');
  nut.addEventListener('click', () =&gt; {
    const dangMo = nav.classList.toggle('nav--open');
    nut.setAttribute('aria-expanded', String(dangMo));
  });
}
khoiTaoMenu();</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — a page that is only usable with JS.</strong> If the menu is hidden by default in CSS and waits for JS to reveal it, then when JS fails (a syntax error in another file, a slow network, a file that does not load) users lose the whole menu. The sample above does the opposite: shown by default, JS only collapses it. Try it now: DevTools → <strong>Command Menu</strong> (Ctrl+Shift+P or Cmd+Shift+P) → type "Disable JavaScript" → reload. The menu still has all three items.</p></div>
<p><strong>How to build page by page?</strong> Do not build all three pages at once. Take <strong>one model page</strong> (usually the home page) through all three layers first. The model page settles the header, footer, palette, buttons and cards. Then each following page only needs: copy the skeleton (Part 5), write its own content, add its own CSS block if any. This is a "vertical slice": you learn early which way breaks, before repeating it for ten pages.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Model page: HTML</span><span class="lz-d">Check with the validator.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Model page: CSS</span><span class="lz-d">View at 360px and 1000px.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Model page: JS</span><span class="lz-d">Try with JS off.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Page 2, 3…</span><span class="lz-d">Copy the skeleton, write own content.</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Audit the whole site</span><span class="lz-d">Links, images, header drift (Part 5).</span></div>
</div>

<h3>Part 5 — Reusable parts: header and footer</h3>
<p>Every page has the same header (logo + menu) and footer. Static HTML has no "include" tag like PHP or Thymeleaf, so there are several ways to handle it, each with its own cost:</p>
<table>
<thead><tr><th>Way</th><th>What it does</th><th>Pros</th><th>Cons</th><th>Fits when</th></tr></thead>
<tbody>
<tr><td><strong>A. Copy + drift check</strong></td><td>Paste the same block into every page; run a script that checks the copies still match</td><td>No tools; opens and works anywhere</td><td>Changing the menu means editing every page (the check only detects)</td><td>Few pages, handing in a capstone</td></tr>
<tr><td><strong>B. Page-assembling script</strong></td><td>Keep header/footer in one file; a Node script assembles complete <code>.html</code> pages</td><td>Edit one place, the site changes; the result is still plain static HTML</td><td>Needs Node and one extra run step</td><td>More pages (a few dozen), still want a static site</td></tr>
<tr><td><strong>C. JS loads the header at run time</strong></td><td>Use <code>fetch()</code> to get <code>header.html</code> and insert it</td><td>One single source</td><td>Often blocked when opened via <code>file://</code>; no JS means no menu; page flicker while loading</td><td>Almost never for a page you hand in</td></tr>
<tr><td><strong>D. Framework / template</strong></td><td>Next.js <code>layout.tsx</code>, a React component, Thymeleaf <code>th:replace</code>, EJS <code>include</code></td><td>The standard way on real projects</td><td>Needs a whole toolchain and a server/build step</td><td>Real projects, FER202, Java web projects</td></tr>
</tbody>
</table>
<p>For the capstone, choose <strong>A</strong> or <strong>B</strong>, because the final product should be static HTML files that open anywhere. You already know D from the backend: <code>th:replace="~{fragments/header :: header}"</code> in Thymeleaf or <code>&lt;%- include('partials/header') %&gt;</code> in EJS do what way B does; B is just a 50-line version you write yourself so you see how it works underneath. To learn the standard way in frameworks: the courses <a href="/courses/nextjs">Next.js</a> and <a href="/courses/react">React</a>, or the subject <a href="/academy/courses/front-end-web-development-with-react">FER202</a> that follows this one.</p>
<p>This is the header written as a separate fragment (<code>nguon/phan/header.html</code>). Notice two things: the logo is decorative and sits next to text so it has <code>alt=""</code> (screen readers skip it, since the text "CLB Code Xanh" is enough), and the Menu button carries <code>aria-expanded</code> to report its state:</p>
<pre><code class="language-html">&lt;header class="site-header"&gt;
  &lt;div class="container site-header__inner"&gt;
    &lt;a class="site-header__logo" href="index.html"&gt;&lt;img src="img/logo.svg" alt="" width="40" height="40"&gt; CLB Code Xanh&lt;/a&gt;
    &lt;nav class="nav js-nav" aria-label="Menu chính"&gt;
      &lt;button class="nav__toggle js-nav-toggle" type="button" aria-expanded="false" aria-controls="menu-chinh"&gt;Menu&lt;/button&gt;
      &lt;ul class="nav__list" id="menu-chinh"&gt;
        &lt;li&gt;&lt;a class="nav__link" href="index.html"&gt;Trang chủ&lt;/a&gt;&lt;/li&gt;
        &lt;li&gt;&lt;a class="nav__link" href="su-kien.html"&gt;Sự kiện&lt;/a&gt;&lt;/li&gt;
        &lt;li&gt;&lt;a class="nav__link" href="dang-ky.html"&gt;Đăng ký&lt;/a&gt;&lt;/li&gt;
      &lt;/ul&gt;
    &lt;/nav&gt;
  &lt;/div&gt;
&lt;/header&gt;</code></pre>
<p>The assembling script <code>03-ghep-trang.mjs</code> (way B): it reads <code>khung.html</code> (the layout, with blanks marked by double curly braces for title, header, content, footer), reads each content page that begins with its own title/CSS/JS lines, then assembles them, and also marks the current page's menu item with <code>nav__link--active</code> and <code>aria-current="page"</code>:</p>
<pre><code class="language-javascript">// A mini "page assembler": layout + header + footer + each page's content -&gt; site/*.html
// Usage: node 03-ghep-trang.mjs            (build site/ and print a report)
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const goc = dirname(fileURLToPath(import.meta.url));
const doc = (...p) =&gt; readFileSync(join(goc, ...p), 'utf8').replace(/&#92;n$/, '');

// Split the page file's head (title:, css:, js:) from its content.
function tachDauTrang(chuoi) {
  const [dau, ...thanh] = chuoi.split('&#92;n&#92;n');
  const meta = Object.fromEntries(dau.split('&#92;n').map((d) =&gt; {
    const i = d.indexOf(':');
    return [d.slice(0, i).trim(), d.slice(i + 1).trim()];
  }));
  return { meta, main: thanh.join('&#92;n&#92;n') };
}

// Mark the menu item of the current page.
function danhDauMenu(header, tenTrang) {
  const mau = new RegExp(&#96;&lt;a class="nav__link" href="&#36;{tenTrang}"&gt;&#96;);
  return header.replace(mau, &#96;&lt;a class="nav__link nav__link--active" href="&#36;{tenTrang}" aria-current="page"&gt;&#96;);
}

export function dungTrang(tenTrang, nguon) {
  const { meta, main } = tachDauTrang(nguon.trang[tenTrang]);
  const css = meta.css ? meta.css.split(' ').map((t) =&gt; &#96;&#92;n  &lt;link rel="stylesheet" href="css/&#36;{t}.css"&gt;&#96;).join('') : '';
  const js = meta.js ? meta.js.split(' ').map((t) =&gt; &#96;&#92;n  &lt;script src="js/&#36;{t}.js" defer&gt;&lt;/script&gt;&#96;).join('') : '';
  return nguon.khung
    .replace('{{title}}', meta.title).replace('{{css}}', css).replace('{{js}}', js)
    .replace('{{header}}', danhDauMenu(nguon.header, tenTrang))
    .replace('{{footer}}', nguon.footer).replace('{{main}}', main) + '&#92;n';
}

export function napNguon() {
  const trang = {};
  for (const t of readdirSync(join(goc, 'nguon', 'trang'))) trang[t] = doc('nguon', 'trang', t);
  return { khung: doc('nguon', 'khung.html'), header: doc('nguon', 'phan', 'header.html'),
           footer: doc('nguon', 'phan', 'footer.html'), trang };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const nguon = napNguon();
  console.log('Đã nạp: 1 khung, header, footer,', Object.keys(nguon.trang).length, 'trang nội dung');
  for (const ten of Object.keys(nguon.trang)) {
    const html = dungTrang(ten, nguon);
    writeFileSync(join(goc, 'site', ten), html);
    console.log(&#96;  site/&#36;{ten}  &#36;{html.split('&#92;n').length - 1} dòng&#96;);
  }
  // Experiment: rename a menu item in ONE place, then rebuild.
  const nguon2 = { ...nguon, header: nguon.header.replace('&gt;Sự kiện&lt;', '&gt;Sự kiện &amp;amp; workshop&lt;') };
  const doi = Object.keys(nguon.trang).filter((t) =&gt; dungTrang(t, nguon2) !== dungTrang(t, nguon));
  console.log(&#96;Đổi "Sự kiện" thành "Sự kiện &amp; workshop" trong header.html: &#36;{doi.length}/&#36;{Object.keys(nguon.trang).length} trang đổi theo&#96;);
}</code></pre>
<div class="out">Đã nạp: 1 khung, header, footer, 3 trang nội dung
  site/dang-ky.html  52 dòng
  site/index.html  54 dòng
  site/su-kien.html  55 dòng
Đổi "Sự kiện" thành "Sự kiện &amp; workshop" trong header.html: 3/3 trang đổi theo</div>
<p><strong>Reading the output.</strong> Three pages are built from one layout and one header. The last line is the experiment: change the word "Sự kiện" in <code>header.html</code> (one place) and rebuild, and <strong>3/3</strong> pages change with it. With way A, you edit three places by hand, and if you forget one, the site ends up with "a different menu on each page". To be sure nobody forgets, we use a checker.</p>
<h4>An auditing script for the whole site</h4>
<p><code>04-kiem-site.mjs</code> reads the <code>site/</code> folder and looks for four kinds of errors that often cost marks: broken internal paths, <code>&lt;img&gt;</code> without <code>alt</code>, headers that differ between pages, and classes used in HTML but missing from CSS. The most important part compares each header (with the current-page marking removed) against the most common one:</p>
<pre><code class="language-javascript">const header = (h) =&gt; h.match(/&lt;header[&#92;s&#92;S]*?&lt;&#92;/header&gt;/)[0]
  .replace(' nav__link--active', '').replace(/ aria-current="page"/, '');
const dem = {};
for (const t of trang) { const h = header(tep[t]); dem[h] = (dem[h] ?? 0) + 1; }
const chuan = Object.entries(dem).sort((a, b) =&gt; b[1] - a[1])[0][0];
for (const t of trang) if (header(tep[t]) !== chuan) loi.push(&#96;&#36;{t}: header khác các trang còn lại&#96;);</code></pre>
<p>The script runs on the real site, then <strong>deliberately breaks four things in memory</strong> (the real files are untouched) to see whether the checker catches them:</p>
<div class="out">Site thật: 3 trang, 4 tệp CSS, 3 tệp JS, 31 class đang dùng
Không có lỗi.
CSS định nghĩa mà không ai dùng: không có

--- Sau khi cố ý làm hỏng su-kien.html và dang-ky.html (trong bộ nhớ) ---
dang-ky.html: &lt;img&gt; thiếu alt
su-kien.html: đường dẫn gãy "css/componets.css"
dang-ky.html: header khác các trang còn lại
class "btn--primary" có trong HTML nhưng không có trong CSS</div>
<p><strong>Reading the output.</strong> The real site is clean. After the breakage: the mistyped CSS file name <code>componets.css</code> is caught as a broken path; <code>btn--primary</code> does not exist in the CSS (a typical BEM typo); the logo lost its <code>alt</code>; and <code>dang-ky.html</code> is flagged as having a different header because we changed one menu label on that page. The script takes the <em>most common</em> header as the standard, so the page reported is the odd one out, not the other two.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — copying the header and forgetting to fix paths when a page sits in a subfolder.</strong> The root header has <code>href="su-kien.html"</code> and <code>src="img/logo.svg"</code>. Pasted unchanged into <code>su-kien/workshop-git.html</code>, both break, because from a subfolder they must be <code>../su-kien.html</code> and <code>../img/logo.svg</code>. Keep the site flat (all pages in the root) until you truly need levels, or use way B with a script that knows how to compute paths.</p></div>

<h3>Part 6 — Git for a small project</h3>
<p><strong>Why does even a one-person web project need Git?</strong> Four concrete reasons: (1) <strong>undo</strong> — when an edit breaks things, go back to a working version; (2) <strong>history</strong> — see what you changed yesterday; (3) <strong>fearless experiments</strong> — open a branch to try a new layout and drop it if it does not fit; (4) <strong>backup and publishing</strong> — push to GitHub and turn on GitHub Pages (introduced in lesson 1.8) and the site has a public address. In a team, Git also lets five people edit one project without overwriting each other.</p>
<p><strong>Analogy:</strong> Git is like named save slots in a game. Each commit is one save; you do not need to remember which is the "final" one, just pick a save point to return to. A branch opens a parallel save to try another path without touching the main one.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Area 1</span><span class="lz-t">Working directory</span><span class="lz-d">The files you are editing in VS Code.</span></div>
  <div class="lz-step"><span class="lz-k">git add</span><span class="lz-t">Staging area</span><span class="lz-d">Choose the changes that will go into this save.</span></div>
  <div class="lz-step"><span class="lz-k">git commit</span><span class="lz-t">Local repository</span><span class="lz-d">A "snapshot" with a message, stored on your machine.</span></div>
  <div class="lz-step"><span class="lz-k">git push</span><span class="lz-t">Remote (GitHub)</span><span class="lz-d">A copy online: backup, sharing, Pages publishing.</span></div>
</div>
<p><strong>The commands you use every day:</strong></p>
<table>
<thead><tr><th>Command</th><th>What it does</th></tr></thead>
<tbody>
<tr><td><code>git init -b main</code></td><td>Create a repository in the current folder, main branch named <code>main</code> (the <code>-b</code> flag needs Git 2.28 or later)</td></tr>
<tr><td><code>git status -s</code></td><td>See which files are new (<code>??</code>), modified, staged</td></tr>
<tr><td><code>git add .</code></td><td>Stage every change (read <code>git status</code> first!)</td></tr>
<tr><td><code>git commit -m "…"</code></td><td>Save the staged changes as a commit with a message</td></tr>
<tr><td><code>git diff</code></td><td>See which lines changed since the last commit, <em>before</em> committing</td></tr>
<tr><td><code>git log --oneline</code></td><td>See the commit history</td></tr>
<tr><td><code>git restore &lt;file&gt;</code></td><td>Discard <em>uncommitted</em> changes of a file (Git 2.23 or later)</td></tr>
<tr><td><code>git switch -c &lt;branch&gt;</code></td><td>Create a new branch and switch to it (Git 2.23 or later)</td></tr>
<tr><td><code>git merge &lt;branch&gt;</code></td><td>Merge the other branch into the current one</td></tr>
<tr><td><code>git push -u origin main</code></td><td>Push the branch to GitHub the first time (after <code>git remote add origin …</code>)</td></tr>
<tr><td><code>git clone &lt;url&gt;</code></td><td>Download a whole repository from GitHub to your machine (the first time, or when you join someone else's project)</td></tr>
<tr><td><code>git pull</code></td><td>Fetch new commits from GitHub into the current branch; run it before you start working to reduce conflicts</td></tr>
</tbody>
</table>
<h4>The .gitignore file: things that never enter the repository</h4>
<p>Create a <code>.gitignore</code> at the root right away. For a static web project, at minimum:</p>
<pre><code class="language-text">.DS_Store
Thumbs.db
node_modules/
.env</code></pre>
<p><code>.DS_Store</code> and <code>Thumbs.db</code> are junk files generated by macOS/Windows; <code>node_modules/</code> holds libraries you can reinstall with <code>npm install</code>; <code>.env</code> holds secrets such as API keys and database passwords. Just below there is a real run that shows what it does.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — committing <code>.env</code> (a secret key) and only then adding it to <code>.gitignore</code>.</strong> <code>.gitignore</code> only applies to files that are <em>not yet tracked</em>. A committed file stays in the repository, and in the <em>history</em> too: deleting it in a later commit does not remove it from older commits, and anyone who clones the repository can still get it. The right handling: treat that key as <strong>already leaked</strong>, go to the service that issued it and <strong>revoke it and create a new one</strong>; only then stop tracking the file (<code>git rm --cached .env</code>) and add it to <code>.gitignore</code>. In a static web project you may have no keys yet, but this habit will save you in Node.js/Spring Boot projects.</p></div>
<div class="callout danger"><p><strong>The attacker's corner.</strong> Public source code on GitHub is scanned by attackers and by automated tools looking for API keys and passwords that were committed by mistake; GitHub itself offers "secret scanning" to detect well-known key patterns in repositories, because this happens so often. Prevention: never commit secrets; keep them in environment variables or in a file listed in <code>.gitignore</code>; if you slip, revoke the key immediately. Learn more: see the GitHub docs card at the end of the lesson.</p></div>
<h4>Writing commit messages and slicing commits</h4>
<ul>
<li><strong>One commit = one meaningful change</strong>, ideally in a working state. "Add HTML skeleton for home page", "Style header and nav", "Add menu toggle script" beat "update" or "did homework".</li>
<li>Keep the first line short (about 50 characters or fewer is a common habit, not a law) and in the imperative: <em>Add</em>, <em>Fix</em>, <em>Rename</em>. Many teams follow the Conventional Commits style (<code>feat: …</code>, <code>fix: …</code>); pick one style for the whole team.</li>
<li>Tie it to Part 4: commit after <strong>each layer</strong> is finished on a page (HTML skeleton done, CSS done, JS done). The history is both a diary and a set of return points.</li>
<li>Do not commit original images of tens of MB; compress first (lesson 4.5), because a Git repository keeps every version of every file.</li>
</ul>
<h4>Branch, merge and conflict — a real run</h4>
<p>The script <code>07-git-demo.sh</code> creates a temporary repository with real Git and walks the whole chain: <code>.gitignore</code>, commit, <code>diff</code>, <code>restore</code>, a feature branch <code>feat/dang-ky</code>, and a <strong>conflict</strong> when two people edit the same menu line. (The identity in the script is fake; the temporary repository is deleted after the run.)</p>
<div class="out">$ git init -b main
Đã tạo kho mã (repository) rỗng.

$ git status -s   (chưa có .gitignore)
?? .DS_Store
?? css/
?? index.html

$ git status -s   (sau khi thêm .gitignore)
?? .gitignore
?? css/
?? index.html

$ git add . &amp;&amp; git commit -m "Add HTML skeleton and base css"
(trống = mọi thứ đã được commit)

$ git diff   (xem sửa gì trước khi commit)
+&lt;nav&gt;Trang chủ | Sự kiện&lt;/nav&gt;

$ git restore css/base.css   (huỷ thay đổi CHƯA commit)
body { margin: 0; }

$ git switch -c feat/dang-ky   (nhánh riêng cho tính năng)

$ git switch main  (trong lúc đó bạn cùng nhóm sửa đúng dòng menu trên main)

$ git merge feat/dang-ky
Auto-merging index.html
CONFLICT (content): Merge conflict in index.html
Automatic merge failed; fix conflicts and then commit the result.

$ git status -s
A  dang-ky.html
UU index.html

$ cat index.html   (Git đánh dấu chỗ xung đột)
&lt;h1&gt;CLB Code Xanh&lt;/h1&gt;
&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD
&lt;nav&gt;Trang chủ | Sự kiện | Liên hệ&lt;/nav&gt;
=======
&lt;nav&gt;Trang chủ | Sự kiện | Đăng ký&lt;/nav&gt;
&gt;&gt;&gt;&gt;&gt;&gt;&gt; feat/dang-ky

$ (sửa tay thành một dòng đúng, git add, git commit)  rồi: git log --graph --format=%s
*   Merge branch 'feat/dang-ky'
|&#92;  
| * Add Đăng ký to nav
| * Add registration page
* | Add Liên hệ to nav
|/  
* Add nav to home page
* Add HTML skeleton and base css

$ git branch
  feat/dang-ky
* main</div>
<p><strong>Reading the output piece by piece.</strong></p>
<ol>
<li>The first <code>git status -s</code> lists <code>.DS_Store</code> with <code>??</code> (untracked). After adding <code>.gitignore</code>, the junk file disappears from the list; <code>.gitignore</code> itself shows up because it also needs committing.</li>
<li>After the commit, <code>git status -s</code> is empty: nothing unsaved.</li>
<li><code>git diff</code> shows the added line (<code>+</code>) before committing; <code>git restore</code> pulls <code>css/base.css</code> back to the committed version, losing the <code>margin: 99px</code> line you typed by accident.</li>
<li>The conflict: branch <code>feat/dang-ky</code> and <code>main</code> both edited <strong>line 2</strong> of <code>index.html</code>. Git cannot guess which line is right, so it reports <code>CONFLICT</code> and <code>UU</code> (both sides modified).</li>
<li>In the file, the part between <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD</code> and <code>=======</code> is the <em>current branch</em> (<code>main</code>); the part between <code>=======</code> and <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code> is the branch being merged. You delete the three kinds of markers, write one line that satisfies both sides (it has both "Đăng ký" and "Liên hệ"), then <code>git add</code> and <code>git commit</code>.</li>
<li><code>git log --graph</code> shows the two branches splitting and joining again at the "Merge branch…" commit. Avoiding conflicts: small commits, frequent <code>pull</code>, and <em>telling each other</em> who edits which file (especially the shared header/footer!).</li>
</ol>
<div class="callout ok"><p><strong>Move to GitHub and publish.</strong> Create an empty repository on GitHub (do not tick adding a README if you already have files locally), then: <code>git remote add origin https://github.com/&lt;name&gt;/&lt;repo&gt;.git</code> and <code>git push -u origin main</code>. To publish with GitHub Pages, go to Settings → Pages, choose the <code>main</code> branch and the root folder (or the <code>/docs</code> folder). The home page must be <code>index.html</code> in that folder. The address looks like <code>https://&lt;name&gt;.github.io/&lt;repo&gt;/</code> — remember the path trap from Part 1. Publishing was covered in lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">1.8</a>.</p></div>
<p><strong>Learn Git in more depth:</strong> the course <a href="/courses/git">Git &amp; GitHub</a>; the branch–PR–review workflow used at companies: web-foundations <a href="/courses/web-foundations/learn?lessonSlug=wf-10-3-git-workflow">lesson 10.3</a>; Agile teamwork: <a href="/courses/agile-teamwork">Software Teamwork</a>. You will use exactly these commands in the <a href="/academy/courses/software-development-project">SWP391</a> project.</p>
<p><strong>On Windows</strong> you may see the warning "LF will be replaced by CRLF" on <code>git add</code>. That is about line-ending characters differing between Windows and macOS/Linux, usually harmless for a small project; do not panic.</p>

<h3>Part 7 — Checklist before lesson 5.4</h3>
<p>Before validating and submitting (lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-4-kiem-sua-nop">5.4</a>), answer yes/no for each line. The last column points to where you learned it:</p>
<table>
<thead><tr><th>Check</th><th>How to check</th><th>Lesson</th></tr></thead>
<tbody>
<tr><td>There is an <code>index.html</code> in the root; file names lower case, no accents</td><td>Look at the folder tree (script 01)</td><td>Part 1</td></tr>
<tr><td>CSS/JS/images are in the right folders; no broken paths</td><td>Run the audit script (04), or open each page with DevTools Network and look for red 404 lines</td><td>Part 1, 5</td></tr>
<tr><td>Every page has <code>lang</code>, <code>charset</code>, <code>viewport</code>, <code>title</code>, one <code>h1</code></td><td>W3C Validator</td><td>1.8, 5.4</td></tr>
<tr><td>CSS load order: foundation → layout → components → page-specific</td><td>Read the <code>&lt;link&gt;</code> tags</td><td>Part 2</td></tr>
<tr><td>Classes named in BEM; modifiers travel with the base class</td><td>Script 05 or read by eye</td><td>Part 3</td></tr>
<tr><td>With JS off you can still read and navigate</td><td>DevTools → Disable JavaScript</td><td>Part 4</td></tr>
<tr><td>Header/footer identical on every page</td><td>Script 04 (the header drift item)</td><td>Part 5</td></tr>
<tr><td>Every image has <code>alt</code></td><td>Script 04</td><td>1.7, 1.8</td></tr>
<tr><td>A <code>.gitignore</code> exists; commits are tidy; no secrets in the repository</td><td><code>git status</code>, <code>git log --oneline</code></td><td>Part 6</td></tr>
<tr><td>Works well at 360px and 1000px</td><td>DevTools device toolbar</td><td>4.2, 4.5</td></tr>
</tbody>
</table>

<h3>Run it step by step</h3>
<p>Follow the order on Mac or Windows, with VS Code and Chrome (Live Server or double-clicking an <code>.html</code> file both work). Install Node.js (lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-cai-dat">0.3</a>) to run the <code>.mjs</code> scripts, and Git to try step 7. A finished sample of every file is in <code>chay/wed201c-d5-3-pha-code/</code>: type yours, then compare.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Build the folder tree</div><div class="lz-nsub">Create the folder <code>clb-code-xanh</code>, open it in VS Code, create the subfolders <code>css</code>, <code>js</code>, <code>img</code>. You may open the integrated terminal (Ctrl+<code>&#96;</code>) and type <code>mkdir css js img</code>. Look at the Explorer on the left: the tree matches Part 1.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">HTML skeleton, no CSS</div><div class="lz-nsub">Type <code>index.html</code> following <code>02-khung-html.html</code> (drop the words about the skeleton from the title). Open the page: plain text, a bulleted menu. Press F12 → Elements tab: you see the <code>header</code>/<code>nav</code>/<code>main</code>/<code>footer</code> tree and the BEM classes, but the Styles pane has no rules of yours yet.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Add CSS file by file</div><div class="lz-nsub">Create <code>css/base.css</code>, add one <code>&lt;link&gt;</code> tag, reload: the font changes and the page margin goes to 0. Then add <code>layout.css</code> and <code>components.css</code>. In the Elements tab, select a button: the Styles pane states which rule comes from which file, for example <code>components.css:4</code>. In the Network tab, filter "CSS": you see each file.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Try BEM</div><div class="lz-nsub">In the Elements tab, change <code>class="btn btn--accent"</code> to <code>class="btn--accent"</code> (drop <code>btn</code>): the button loses its padding and rounded corners. Type <code>btn</code> back: normal again. Run <code>node 05-bem.mjs</code>, add three class names of yours to the <code>danhSach</code> array, and see the verdicts.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Add JS, then turn JS off</div><div class="lz-nsub">Add <code>js/site.js</code> with <code>defer</code> and the logo/Menu button as in the sample. Narrow the window below 768px (or use the device toolbar, Ctrl/Cmd+Shift+M): the Menu button appears; click it and the list opens, in Elements you see <code>nav--open</code> toggling and <code>aria-expanded</code> flipping between <code>true</code>/<code>false</code>. Then Command Menu → "Disable JavaScript" → reload: the Menu button disappears and the list is open by default.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Multiply into many pages and audit</div><div class="lz-nsub">Run <code>node 03-ghep-trang.mjs</code> (it needs the files in <code>nguon/</code>) then <code>node 04-kiem-site.mjs</code>: expect the "no errors" line. Try renaming one menu item in <code>nguon/phan/header.html</code>, rebuild, and open all three pages to see the menu change at once. Then deliberately mistype a CSS path, run 04, and watch it report.</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Git from scratch</div><div class="lz-nsub">In the project folder: <code>git init -b main</code>, create <code>.gitignore</code>, <code>git status -s</code>, <code>git add .</code>, <code>git commit -m "Add HTML skeleton"</code>. Edit one line, <code>git diff</code>, commit a second time. Then <code>git log --oneline</code>. Optional: run <code>bash 07-git-demo.sh</code> (Mac, Linux, or Git Bash on Windows) to watch the branch–conflict sequence.</div></div></div>
<div class="lz-node"><span class="lz-badge">8</span><div class="lz-nbody"><div class="lz-ntitle">Test the form checks with Node</div><div class="lz-nsub">Run <code>node 06-kiem-validate.mjs</code> to run the name/email checks of the Register page right in Node (pure functions, no browser needed). Open <code>site/dang-ky.html</code>, leave the fields empty and press Submit: errors appear next to the fields and the cursor jumps into the first wrong field.</div></div></div>
</div>
<p>Step 8 uses the check functions in <code>validate.js</code>. They are written as pure functions (they take a string and return a string) so Node can test them, and the last line lets the same file run in both the browser and Node (knowledge from lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-9-validate-form">3.9</a>):</p>
<pre><code class="language-javascript">// Pure functions (no DOM) so they run in the browser and in Node for testing.
// Return an empty string if valid, otherwise return the error message.
function kiemTraHoTen(giaTri) {
  return giaTri.trim().length &gt;= 2 ? '' : 'Vui lòng nhập họ tên (ít nhất 2 ký tự).';
}
function kiemTraEmail(giaTri) {
  const t = giaTri.trim();
  if (t === '') return 'Vui lòng nhập email.';
  return /^[^&#92;s@]+@[^&#92;s@]+&#92;.[^&#92;s@]+$/.test(t) ? '' : 'Email chưa đúng dạng ten@ten-mien.com.';
}
if (typeof module !== 'undefined') module.exports = { kiemTraHoTen, kiemTraEmail };</code></pre>
<div class="out">họ tên  "An"                 -&gt; hợp lệ
họ tên  " "                  -&gt; Vui lòng nhập họ tên (ít nhất 2 ký tự).
email   "cuong@example.com"  -&gt; hợp lệ
email   "cuong@example"      -&gt; Email chưa đúng dạng ten@ten-mien.com.
email   ""                   -&gt; Vui lòng nhập email.
email   "a b@c.vn"           -&gt; Email chưa đúng dạng ten@ten-mien.com.</div>
<p><strong>Reading the output.</strong> "An" has 2 characters so it is valid; a single space is cut by <code>trim</code> to 0 characters and is reported. An email missing its tail (<code>cuong@example</code>) or containing a space is rejected by the regex. This regex is deliberately loose: just "has an @ and has a dot"; careful checking belongs to the server (lesson 3.9).</p>

<h3>🎯 What the exam asks</h3>
<p>TE questions are usually a short situation followed by a choice of one answer. The questions below are written by me in that style and are <strong>not real exam questions</strong>.</p>
<p><strong>Question 1.</strong> Structure: <code>index.html</code>, <code>pages/about.html</code>, <code>css/style.css</code>. Inside <code>pages/about.html</code>, which CSS link line is right (relative path)?</p>
<ul><li>A. <code>href="css/style.css"</code></li><li>B. <code>href="../css/style.css"</code></li><li>C. <code>href="./css/style.css"</code></li><li>D. <code>href="pages/css/style.css"</code></li></ul>
<p><strong>Answer: B.</strong> The page is inside <code>pages/</code>, so it must go up one level (<code>../</code>) and then into <code>css/</code>. A and C both look for <code>pages/css/style.css</code> (which does not exist). D adds <code>pages/</code> again, so it is wrong twice over.</p>
<p><strong>Question 2.</strong> According to BEM, which HTML line correctly writes an accent-variant button?</p>
<ul><li>A. <code>class="btn--accent"</code></li><li>B. <code>class="btn btn--accent"</code></li><li>C. <code>class="btn__accent"</code></li><li>D. <code>class="btn.accent"</code></li></ul>
<p><strong>Answer: B.</strong> A modifier travels with the base class. A is the most tempting but lacks <code>.btn</code>, so the shared shape is lost. C is element syntax (a part of a block), not a variant. D is not a way to name a class.</p>
<p><strong>Question 3.</strong> Two rules of equal priority: <code>.btn { background: blue }</code> in <code>components.css</code> and <code>.btn { background: green }</code> in <code>dang-ky.css</code>. The <code>&lt;link&gt;</code> of <code>dang-ky.css</code> comes after <code>components.css</code>. What colour is the button?</p>
<ul><li>A. Blue, because the first file takes priority</li><li>B. Green, because the later rule wins at equal priority</li><li>C. The browser blends the two colours</li><li>D. No colour, due to a conflict</li></ul>
<p><strong>Answer: B.</strong> This is the cascade rule from lesson 2.6. There is no "conflict" that breaks things; each property gets exactly one winning value. The most tempting is A, from mistaking "first means priority".</p>
<p><strong>Question 4.</strong> A page loads two scripts, both with <code>defer</code>: <code>validate.js</code> then <code>dang-ky.js</code>. <code>dang-ky.js</code> calls <code>kiemTraEmail()</code> defined in <code>validate.js</code>. If you swap the two tags, what happens?</p>
<ul><li>A. It still works because <code>defer</code> makes everything asynchronous</li><li>B. An error <code>kiemTraEmail is not defined</code> when it runs</li><li>C. The browser reorders them correctly</li><li>D. Only the second file is skipped, with no error</li></ul>
<p><strong>Answer: B.</strong> Scripts with <code>defer</code> run in <em>exactly the order they appear in the document</em>, after the HTML is parsed. Swap them and <code>dang-ky.js</code> runs before the function exists. (A script with <code>async</code> is different: no order guarantee.)</p>
<p><strong>Question 5.</strong> You accidentally commit a <code>.env</code> file holding an API key, then add <code>.env</code> to <code>.gitignore</code> and commit again. Which is true?</p>
<ul><li>A. Done, the file has vanished from the repository</li><li>B. The file is still tracked and still in the history; you must revoke the key, then stop tracking it</li><li>C. Just rename the file</li><li>D. <code>git restore .env</code> removes it from the history</li></ul>
<p><strong>Answer: B.</strong> <code>.gitignore</code> only stops <em>untracked</em> files. The history already contains the key, so treat it as leaked: revoke the key. <code>git restore</code> only discards uncommitted changes.</p>
<p><strong>A PE-style task you may meet</strong> (a commonly seen type to prepare for; I have not verified real PE papers): you get a project folder with several pages and CSS files where "the About page has no styling" or "the image does not show". You must find the cause: a <code>href</code>/<code>src</code> path at the wrong level, wrong upper/lower case, a forgotten <code>&lt;link&gt;</code> tag, or a <code>&lt;link&gt;</code> placed outside <code>&lt;head&gt;</code>. The fast method: open DevTools → Network, reload, look for the red (404) line and read the URL column: the path the browser <em>actually</em> asked for. A common trap: editing the CSS file when the fault is in the path.</p>

<h3>How it is done at a company</h3>
<ul>
<li><strong>Conventions written down.</strong> Every team has a short document with file naming, class naming, folder structure, commit rules. A newcomer reads it in 15 minutes and is up to speed; nobody has to guess.</li>
<li><strong>Componentising.</strong> On real projects the header/footer is a component (React/Next.js) or a partial (Thymeleaf), never copied by hand. Way B in Part 5 is a miniature picture of that.</li>
<li><strong>Automatic tools.</strong> Prettier formats code, ESLint/Stylelint catch convention errors, run automatically before commit or in CI. The 04 checker above is a toy version of that idea.</li>
<li><strong>Git with a workflow.</strong> No committing straight to <code>main</code> in a team: open a feature branch, push, open a Pull Request (PR), teammates read the code (code review), and only then merge. Small commits and clear messages help reviewers read fast.</li>
<li><strong>Avoid "fixing everything".</strong> When changing the header, change only the header in its own commit; do not mix it with fixing button colours, because conflicts and undoing become painful.</li>
</ul>
<div class="note-ct"><p><strong>On cuongthai.com itself.</strong> The interface uses Next.js (React), where shared interface is usually written once as a layout/component and every page reuses it, not copied by hand. The idea "one single place for shared things" that you learned in Part 5 is exactly why components exist.</p></div>

<h3>Interviewers will ask</h3>
<ul>
<li><strong>"What is BEM and why use it?"</strong> — A class naming convention of Block, Element, Modifier (<code>card</code>, <code>card__title</code>, <code>card--featured</code>). Used because each class describes its role, selectors are flat so priority is equal, and name collisions between team members are avoided. Downside: long names; some places choose Tailwind or CSS Modules.</li>
<li><strong>"A 10-page static site; the menu needs changing. Now what?"</strong> — Do not edit ten places by hand: use an assembling script or a template/framework to keep the header in one place; if copying is unavoidable, add a drift check. Be able to state the pros and cons of a <code>fetch()</code> include (needs a server, loses the menu without JS).</li>
<li><strong>"How do you use Git on a small project?"</strong> — A <code>.gitignore</code> from the start, small commits after each working step, clear imperative messages, a branch per feature, resolving conflicts by reading the <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code> markers; never commit secrets, and if you do, revoke the key rather than only deleting the file.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Take your "Events" page (or any page of your through-line project). Add a new BEM block named <code>notice</code> with <code>notice__text</code> and a variant <code>notice--warning</code>; write HTML using exactly <code>class="notice notice--warning"</code> and CSS where each rule uses one class.</li>
<li>Add two of your own names to the <code>danhSach</code> array in <code>05-bem.mjs</code>: one correct, one deliberately wrong like <code>notice__text__big</code>. Run <code>node 05-bem.mjs</code> and check the results match your prediction.</li>
<li>Run <code>node 04-kiem-site.mjs</code> on your site. Fix every error it reports until it prints the "no errors" line.</li>
<li>Initialise Git: <code>git init -b main</code>, create a <code>.gitignore</code>, make <strong>at least three meaningful commits</strong> (HTML skeleton, CSS, JS) with imperative messages.</li>
</ol>
<p><strong>Done when:</strong> script 04 prints its "no errors" line on your site; <code>git log --oneline</code> lists at least 3 commits; no class name is flagged "SAI" (wrong) by script 05.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">BEM (Block–Element–Modifier)</span><span class="v">A class naming convention: <code>block__element--modifier</code>.</span></div>
<div class="kv"><span class="k">Progressive enhancement</span><span class="v">HTML is enough to use, CSS beautifies, JS adds interaction; lose an upper layer and the lower ones still work.</span></div>
<div class="kv"><span class="k">Cascade</span><span class="v">At equal priority the later rule wins; the load order of CSS files matters.</span></div>
<div class="kv"><span class="k">Partial / component</span><span class="v">A piece of interface (header, footer) written once, used on many pages.</span></div>
<div class="kv"><span class="k">Repository / repo</span><span class="v">A folder tracked by Git, holding the code and its whole history.</span></div>
<div class="kv"><span class="k">Commit</span><span class="v">A "snapshot" of changes with a message.</span></div>
<div class="kv"><span class="k">Branch / merge</span><span class="v">A parallel line of history to try things; merged back when done.</span></div>
<div class="kv"><span class="k">Merge conflict</span><span class="v">Two branches edited the same spot; Git marks it for a person to decide.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A tidy structure: <code>index.html</code> in the root, files in <code>css/</code>, <code>js/</code>, <code>img/</code>, file names lower case, no accents, joined by hyphens; use relative paths.</li>
<li>Split CSS by role and load it in the order foundation → layout → components → page-specific, because the later rule wins at equal priority.</li>
<li>BEM: <code>block__element--modifier</code>, single-class selectors, a modifier always with its base class, names by meaning, classes for JS with the <code>js-</code> prefix.</li>
<li>Build in the order HTML → CSS → JS, checking each layer; the page stays usable with JS off.</li>
<li>Keep the header/footer in one place (an assembling script or a framework); if you copy, add a drift checker.</li>
<li>Git from the start: <code>.gitignore</code>, small commits after each working step, branches for features, no secrets committed; if a key leaks, revoke the key.</li>
</ul>

<a class="link-card" href="https://www.coursera.org/learn/web-design-project" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MOOC 5 — Web Design for Everybody Capstone</span><span class="lc-sub">The official MOOC page: the brief, rubric and deadlines of the coding phase live here.</span></span>
</a>
<a class="link-card" href="https://getbem.com/introduction/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">BEM — Introduction (getbem.com)</span><span class="lc-sub">The official introduction: block, element, modifier and the naming rules.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Pro Git — Recording Changes to the Repository</span><span class="lc-sub">The official Git book: status, add, commit, .gitignore, viewing diffs.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/secret-scanning/introduction/about-secret-scanning" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — About secret scanning</span><span class="lc-sub">Why secrets committed by mistake get detected and what to do when a key leaks.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/link" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — &lt;link&gt; element</span><span class="lc-sub">The tag that loads CSS: the rel and href attributes and how browsers handle it.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">WED201c · Chương 5 · Bài 5.3 · MOOC 5 Capstone · buổi 11 · CLO5</span>
<h2>Viết mã có tổ chức: chia thư mục, tách CSS dùng chung, đặt tên class theo BEM, dựng HTML rồi CSS rồi JS, dùng lại header/footer và lưu từng bước bằng Git</h2>
<p class="lead">Bản thiết kế ở bài 5.2 mới chỉ là giấy tờ. Đến lúc gõ mã, nhiều người đổ hết vào một tệp, đặt tên class kiểu <code>.box1</code>, chép header sang tám trang rồi sửa tám lần. Bài này dạy cách làm ngược lại: một cấu trúc dự án gọn, một quy ước đặt tên, một thứ tự dựng trang an toàn, một chỗ duy nhất giữ header/footer và một kho Git để quay lại khi lỡ tay. Học xong, bạn dựng được site nhiều trang mà sửa một chỗ là cả site đổi theo.</p>
<p>Phần này ứng với <strong>MOOC 5 (Web Design for Everybody Capstone), pha viết mã (Coding phase), buổi 11 trên FLM, CLO5</strong>. Theo bản đồ buổi của FLM, buổi 11 gồm các module "Lesson choice" và "Coding phase"; tôi chưa kiểm được tên module chính xác và nội dung từng video trên Coursera, nên coi đây là bản khớp gần nhất, đề và rubric (bảng tiêu chí chấm) chính thức nằm ở trang MOOC 5. Pha trước là <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-2-pha-thiet-ke">bài 5.2 (thiết kế)</a>; pha sau là <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-4-kiem-sua-nop">bài 5.4 (kiểm chuẩn, chấm chéo, nộp)</a> — bài này không dạy lấn sang đó.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chia thư mục</span><span class="lz-d">css/, js/, img/ và tên tệp chuẩn.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Khung HTML</span><span class="lz-d">Nội dung + thẻ ngữ nghĩa + tên class, chưa có CSS.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">CSS</span><span class="lz-d">Tách tệp dùng chung; class theo BEM.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">JS</span><span class="lz-d">Chỉ thêm tương tác; tắt JS trang vẫn dùng được.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Git</span><span class="lz-d">Commit sau mỗi bước chạy được.</span></div>
</div>

<h3>Phần 0 — Từ bản thiết kế sang mã: vì sao cần "tổ chức"</h3>
<p><strong>Liên tưởng:</strong> phòng trọ sinh viên. Nếu mỗi món đồ có một chỗ nhất định (sách trên kệ, quần áo trong tủ, dây sạc trong hộc), bạn tìm gì cũng nhanh. Nếu đồ vứt đại lên giường thì tuần đầu vẫn ổn, sang tuần thứ ba bạn mất nửa tiếng tìm cái dây sạc. Dự án web cũng vậy: ít trang thì lộn xộn chưa đau, tới trang thứ năm là bắt đầu đau.</p>
<p><strong>Tình huống thật.</strong> Nhóm đồ án SWP391 có năm bạn, mỗi bạn dựng một trang. Bạn A đặt class <code>.title</code>, bạn B cũng đặt <code>.title</code> nhưng cỡ chữ khác. Khi gộp, tiêu đề trang của A tự nhiên đổi cỡ, không ai biết vì sao. Cả nhóm mất một buổi chỉ để tìm "ai viết đè ai". Tổ chức mã ngay từ đầu là cách tránh đúng loại chuyện này.</p>
<p><strong>Liên hệ với thứ bạn đã quen ở backend.</strong> Bạn học Node.js và Spring Boot nên biết một dự án không để tất cả trong một tệp: có <code>routes/</code>, <code>controllers/</code>, <code>services/</code>, có tệp cấu hình riêng, có <code>.gitignore</code>. Dự án web tĩnh cũng cần những thói quen đó, chỉ là tên thư mục khác:</p>
<table>
<thead><tr><th>Thói quen ở backend</th><th>Việc tương ứng ở front-end tĩnh</th></tr></thead>
<tbody>
<tr><td>Mỗi lớp/mô-đun một việc, đặt trong thư mục riêng</td><td>Mỗi loại tệp một thư mục: <code>css/</code>, <code>js/</code>, <code>img/</code>; mỗi tệp CSS một vai trò</td></tr>
<tr><td>Quy ước đặt tên (camelCase, PascalCase…)</td><td>Quy ước đặt tên class: BEM</td></tr>
<tr><td>Tách tầng: controller gọi service, không ngược lại</td><td>Tách lớp: HTML (nội dung) → CSS (hình thức) → JS (hành vi)</td></tr>
<tr><td>Hàm dùng chung, không chép-dán</td><td>Header/footer là một thành phần dùng lại</td></tr>
<tr><td>Git, commit nhỏ, nhánh tính năng</td><td>Y hệt: Git cho cả dự án web tĩnh</td></tr>
</tbody>
</table>
<p>Xuyên suốt bài, ta dựng một site nhỏ cho "CLB Code Xanh" — chính câu chuyện ở bài 5.2 (sitemap, style guide với màu <code>--c-primary</code>…). Ta dựng ba trang đại diện: <strong>Trang chủ</strong>, <strong>Sự kiện</strong>, <strong>Đăng ký</strong>. Bảy trang còn lại của sitemap làm y hệt cách đó. Toàn bộ mã nằm trong thư mục <code>chay/wed201c-d5-3-pha-code/</code> đi kèm bài; bạn gõ lại từng tệp theo bài rồi so với bản mẫu.</p>
<div class="callout ok"><p><strong>Phần nền bạn đã học.</strong> Đường dẫn tương đối/tuyệt đối, <code>index.html</code>, chữ hoa/thường trên server: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-7-anh-lien-ket-bang">bài 1.7</a> và <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">bài 1.8</a>. Độ ưu tiên CSS (specificity): <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-6-selector-specificity">bài 2.6</a>. Git cơ bản và GitHub, nếu bạn muốn học kỹ hơn: khoá web-foundations <a href="/courses/web-foundations/learn?lessonSlug=wf-1-3-git">bài 1.3</a> và <a href="/courses/web-foundations/learn?lessonSlug=wf-1-4-github">bài 1.4</a>. Bài này nhắc lại ngắn rồi đi vào cách <em>áp dụng cho dự án capstone</em>.</p></div>

<h3>Phần 1 — Cấu trúc thư mục: css/, js/, img/ và tên tệp chuẩn</h3>
<p>Ta bắt đầu từ cái dễ thấy nhất: cây thư mục. Đây là cây của site mẫu, in bằng script Node đọc thư mục thật (<code>01-cay-thu-muc.mjs</code>):</p>
<div class="out">site/
├── css/
│   ├── base.css
│   ├── components.css
│   ├── dang-ky.css
│   └── layout.css
├── img/
│   └── logo.svg
├── js/
│   ├── dang-ky.js
│   ├── site.js
│   └── validate.js
├── dang-ky.html
├── index.html
└── su-kien.html
Số tệp theo đuôi: {".css":4,".html":3,".js":3,".svg":1}</div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Gốc dự án</div><div class="lz-nsub">Chứa các trang <code>.html</code>. Trang chủ <strong>phải</strong> tên <code>index.html</code> để máy chủ tự trả về khi gõ tên miền.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>css/</code></div><div class="lz-nsub">Mọi tệp kiểu dáng. Bên trong tách theo vai trò (Phần 2).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>js/</code></div><div class="lz-nsub">Mọi tệp JavaScript. Tệp dùng chung ở một nơi, tệp riêng một trang đặt tên theo trang.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>img/</code></div><div class="lz-nsub">Ảnh, logo, biểu tượng. Ảnh đã nén sẵn (xem <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-5-thu-nghiem-kiem-tra">bài 4.5</a>).</div></div></div>
</div>
<p><strong>Năm quy tắc đặt tên tệp</strong> (vi phạm một trong số này là nguồn lỗi "chạy máy mình mà lên mạng thì hỏng"):</p>
<table>
<thead><tr><th>Quy tắc</th><th>Đúng</th><th>Tránh</th><th>Vì sao</th></tr></thead>
<tbody>
<tr><td>Chữ thường toàn bộ</td><td><code>dang-ky.html</code></td><td><code>Dang-Ky.html</code></td><td>Máy chủ Linux phân biệt hoa/thường; Windows và macOS (mặc định) thì không. Trên máy bạn chạy, lên mạng 404</td></tr>
<tr><td>Không dấu, không khoảng trắng</td><td><code>su-kien.html</code></td><td><code>sự kiện.html</code>, <code>su kien.html</code></td><td>Khoảng trắng và dấu bị mã hoá trong URL thành <code>%20</code>…, dễ gãy liên kết</td></tr>
<tr><td>Dùng gạch ngang để nối từ</td><td><code>workshop-git.html</code></td><td><code>workshop_git.html</code>, <code>workshopGit.html</code></td><td>Một quy ước duy nhất cả nhóm; gạch ngang là thói quen phổ biến cho tên URL</td></tr>
<tr><td>Tên nói lên nội dung</td><td><code>hackathon-2026-poster.webp</code></td><td><code>IMG_0042.jpg</code>, <code>anh1.png</code></td><td>Sau ba tháng không ai nhớ <code>anh1</code> là gì; tên cũng có ích cho SEO</td></tr>
<tr><td>Không đặt hậu tố "final"</td><td>để Git giữ lịch sử</td><td><code>index-final2-that.html</code></td><td>Bản "final" luôn có bản sau; Git (Phần 6) làm việc này tốt hơn</td></tr>
</tbody>
</table>
<p><strong>Trang phẳng hay trang trong thư mục con?</strong> Với 3–10 trang, để phẳng ở gốc cho đơn giản. Nếu sitemap của bạn có tầng (ví dụ <code>/su-kien/workshop-git</code>) thì có thể đặt <code>su-kien/workshop-git.html</code>. Khi đó đường dẫn tới CSS phải "đi lên một tầng". Hãy tập đọc bảng này:</p>
<table>
<thead><tr><th>Trang đang mở</th><th>Đường dẫn tới <code>css/base.css</code></th><th>Kiểu</th></tr></thead>
<tbody>
<tr><td><code>index.html</code> (ở gốc)</td><td><code>css/base.css</code></td><td>tương đối</td></tr>
<tr><td><code>su-kien/workshop-git.html</code></td><td><code>../css/base.css</code></td><td>tương đối, đi lên một tầng</td></tr>
<tr><td>trang nào cũng được</td><td><code>/css/base.css</code></td><td>tuyệt đối từ gốc tên miền</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng <code>/css/base.css</code> (bắt đầu bằng dấu gạch chéo) cho đỡ phải đếm <code>../</code>.</strong> Cách này chỉ đúng khi site nằm ngay ở gốc tên miền. Hai tình huống làm nó vỡ: (1) bạn mở tệp trực tiếp từ ổ đĩa (<code>file://</code>): dấu <code>/</code> trỏ vào gốc của ổ đĩa, không phải thư mục dự án, nên mất hết CSS; (2) bạn đăng lên GitHub Pages dạng "project site" có địa chỉ <code>https://&lt;tên&gt;.github.io/&lt;repo&gt;/</code>: dấu <code>/</code> trỏ về <code>https://&lt;tên&gt;.github.io/</code>, bỏ mất phần <code>/&lt;repo&gt;/</code>, nên cũng 404. Với capstone, dùng đường dẫn tương đối (<code>css/…</code>, <code>../css/…</code>) để mở ở đâu cũng chạy.</p></div>
<p><strong>Ở framework thì sao?</strong> Bạn sẽ gặp lại ý tưởng này: Next.js phục vụ mọi thứ trong <code>public/</code> ở đường dẫn gốc (<code>public/img/logo.svg</code> → <code>/img/logo.svg</code>); Express dùng <code>app.use(express.static('public'))</code>; Spring Boot phục vụ <code>src/main/resources/static/</code>. Ở đó dùng đường dẫn bắt đầu bằng <code>/</code> là chuẩn vì site chắc chắn chạy ở gốc. Nhưng một site HTML tĩnh nộp bài thì chưa chắc.</p>

<h3>Phần 2 — Tách CSS dùng chung: mỗi tệp một vai trò</h3>
<p>Một tệp <code>style.css</code> 1.500 dòng chạy được, nhưng sửa nó như lục túi quần: bạn không biết nút nằm ở dòng nào, xoá một rule không biết hỏng trang nào. Cách làm gọn: tách theo <strong>vai trò</strong>, từ "nền" lên "riêng", và nạp theo đúng thứ tự đó.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">dang-ky.css (riêng một trang)</span><span class="lz-v">Chỉ những gì trang khác không cần. Nạp cuối cùng.</span></div>
  <div class="lz-layer"><span class="lz-k">components.css</span><span class="lz-v">Các khối dùng lại ở nhiều trang: nút, thẻ, menu, biểu mẫu, header, footer.</span></div>
  <div class="lz-layer"><span class="lz-k">layout.css</span><span class="lz-v">Khung chứa và lưới: <code>.container</code>, <code>.grid</code>. Chỉ lo chỗ đặt.</span></div>
  <div class="lz-layer"><span class="lz-k">base.css (nền)</span><span class="lz-v">Biến thiết kế (từ style guide 5.2), reset nhẹ, chữ. Không có thành phần cụ thể.</span></div>
</div>
<p>Lý do của thứ tự: khi hai rule có cùng độ ưu tiên thì <strong>rule viết sau thắng</strong> (bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-6-selector-specificity">2.6</a>). Tệp nạp sau có quyền "chỉnh" tệp nạp trước, nên tệp riêng của một trang phải đứng cuối. Trong HTML, đó là thứ tự các thẻ <code>&lt;link&gt;</code>:</p>
<pre><code class="language-html">&lt;link rel="stylesheet" href="css/base.css"&gt;
&lt;link rel="stylesheet" href="css/layout.css"&gt;
&lt;link rel="stylesheet" href="css/components.css"&gt;
&lt;link rel="stylesheet" href="css/dang-ky.css"&gt;   &lt;!-- chỉ có ở trang đăng ký --&gt;</code></pre>
<p><strong>Quy tắc chọn tệp:</strong> cái gì dùng ở từ hai trang trở lên thì vào <code>components.css</code>; cái gì chỉ một trang cần thì vào tệp riêng của trang đó. Đừng vội tách khi mới có một trang; tách khi trang thứ hai cần cùng một thứ.</p>
<p><strong>Tệp nền.</strong> Đây là <code>base.css</code> của site mẫu: các biến chính là style guide bạn chốt ở bài 5.2, nhờ đó đổi <code>--c-primary</code> một chỗ là toàn site đổi theo.</p>
<pre><code class="language-css">/* BASE: biến thiết kế (từ style guide bài 5.2), reset nhẹ, chữ. Không chứa thành phần cụ thể. */
:root {
  --c-ink: #1f2937;
  --c-muted: #4b5563;
  --c-bg: #ffffff;
  --c-surface: #f3f4f6;
  --c-primary: #1d4ed8;
  --c-primary-hover: #1e40af;
  --c-on-primary: #ffffff;
  --c-accent: #f59e0b;
  --c-accent-hover: #d98a06;
  --c-focus: #1f2937;
  --c-line: #6b7280;
  --c-err: #b91c1c;
  --font: system-ui, "Segoe UI", Roboto, Arial, sans-serif;
  --t-0: 1rem; --t-1: 1.25rem; --t-2: 1.563rem; --t-3: 1.953rem;
  --s-1: 0.25rem; --s-2: 0.5rem; --s-3: 0.75rem; --s-4: 1rem; --s-5: 1.5rem; --s-6: 2rem; --s-7: 3rem;
  --r: 8px;
}
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font: var(--t-0)/1.5 var(--font); color: var(--c-ink); background: var(--c-bg); }
img { max-width: 100%; height: auto; }
h1, h2, h3 { line-height: 1.2; margin: 0 0 var(--s-3); }
h1 { font-size: var(--t-3); }
h2 { font-size: var(--t-2); }
h3 { font-size: var(--t-1); }
p { margin: 0 0 var(--s-4); }
a { color: var(--c-primary); }
:focus-visible { outline: 3px solid var(--c-focus); outline-offset: 2px; }</code></pre>
<p><strong>Vì sao tách tệp lại có lợi, ngoài chuyện gọn?</strong></p>
<ul>
<li><strong>Dùng lại giữa các trang:</strong> trang nào cũng nạp cùng <code>base.css</code>. Trình duyệt thường lưu tệp đã tải vào bộ nhớ đệm (cache), nên khi sang trang thứ hai nó thường không phải tải lại. Nếu bạn nhét CSS vào từng trang (<code>&lt;style&gt;</code> hoặc <code>style=""</code>), mỗi trang mang theo bản sao riêng và sửa phải sửa nhiều nơi.</li>
<li><strong>Tìm và sửa nhanh:</strong> nút sai thì mở <code>components.css</code>, tìm mục <code>btn</code>.</li>
<li><strong>Làm nhóm:</strong> mỗi người một tệp, ít đụng nhau khi gộp (liên quan Git, Phần 6).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tách tệp CSS bằng <code>@import</code> cho "gọn".</strong> <code>@import</code> trong một tệp CSS khiến trình duyệt chỉ biết tới tệp con sau khi đã tải xong tệp cha, tạo thành chuỗi chờ nhau, thường chậm hơn nhiều thẻ <code>&lt;link&gt;</code> đặt cạnh nhau. Dùng nhiều thẻ <code>&lt;link&gt;</code> như trên. (Khi dự án lớn, công ty dùng công cụ đóng gói; capstone thì không cần.)</p></div>
<p><strong>Tự thấy bằng DevTools.</strong> Mở site mẫu, bấm F12, vào tab <strong>Network</strong>, tick "Disable cache" rồi tải lại: bạn thấy bốn tệp CSS được tải. Bỏ tick, tải lại nữa và chuyển sang trang khác trong site: cột Size của các tệp dùng chung có thể hiện <code>(disk cache)</code> hoặc <code>(memory cache)</code>, hoặc mã 304, tuỳ cách máy chủ cấu hình. Dù là nhãn nào, ý nghĩa là "không tải lại từ đầu".</p>

<h3>Phần 3 — Đặt tên class: BEM nhập môn</h3>
<p><strong>Vấn đề.</strong> CSS không có "phạm vi": một class <code>.title</code> viết ở đâu cũng áp lên <em>mọi</em> phần tử có class đó, trên mọi trang đang nạp tệp CSS ấy. Nếu bạn viết <code>.card .title</code> (con cháu) để "thu hẹp" thì độ ưu tiên lên (0,2,0) và sau này muốn ghi đè phải viết còn nặng hơn. Đây chính là chuyện đã xảy ra ở nhóm SWP391 phía trên.</p>
<p><strong>BEM</strong> (Block – Element – Modifier: Khối – Phần tử – Biến thể) là một quy ước đặt tên để mỗi class tự nói nó thuộc khối nào và tự đứng một mình mà không cần selector lồng. Ba khái niệm:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Block (khối)</span><span class="v">Một thành phần độc lập, có nghĩa riêng: <code>card</code>, <code>nav</code>, <code>btn</code>, <code>site-header</code>.</span></div>
<div class="kv"><span class="k">Element (phần tử của khối)</span><span class="v">Một bộ phận không đứng một mình ngoài khối: <code>card__title</code>, <code>nav__link</code>. Nối bằng hai dấu gạch dưới.</span></div>
<div class="kv"><span class="k">Modifier (biến thể / trạng thái)</span><span class="v">Một phiên bản khác của khối hoặc phần tử: <code>btn--accent</code>, <code>nav__link--active</code>. Nối bằng hai dấu gạch ngang.</span></div>
</div>
<p><strong>Liên tưởng:</strong> Block là một ngôi nhà tên "card". Element là cái cửa sổ của <em>ngôi nhà đó</em>: <code>card__title</code> nghĩa là "tiêu đề của card", không phải tiêu đề của ai khác. Modifier là ngôi nhà sơn màu khác, ví dụ <code>card--featured</code> (nhà nổi bật).</p>
<p>Đây là cách dùng đúng trong site mẫu. Trong HTML:</p>
<pre><code class="language-html">&lt;article class="card card--featured"&gt;
  &lt;h3 class="card__title"&gt;Workshop Git&lt;/h3&gt;
  &lt;p class="card__meta"&gt;Thứ Tư 18:00 · Phòng Lab&lt;/p&gt;
&lt;/article&gt;
&lt;a class="btn btn--accent" href="dang-ky.html"&gt;Đăng ký tham gia&lt;/a&gt;</code></pre>
<p>Trong CSS, <strong>mỗi rule chỉ dùng một class</strong> nên độ ưu tiên đều là (0,1,0) và ai viết sau thắng, không còn "cuộc đua selector":</p>
<pre><code class="language-css">.card          { background: var(--c-surface); border-radius: var(--r); padding: var(--s-5); }
.card__title   { margin-bottom: var(--s-2); }
.card--featured { border-left: 6px solid var(--c-accent); }</code></pre>
<p><strong>Tám quy tắc nên nhớ</strong>, rồi chạy máy kiểm bên dưới:</p>
<ol>
<li>Chữ thường; từ trong một tên nối bằng một gạch ngang (<code>site-header</code>).</li>
<li>Element: <code>block__element</code>. Modifier: <code>block--modifier</code> hoặc <code>block__element--modifier</code>.</li>
<li>Style bằng <strong>một class</strong>, không lồng (<code>.card .title</code>), không dùng <code>id</code> để style, không style thẻ trần cho component.</li>
<li><strong>Modifier luôn đi kèm class gốc</strong>: <code>class="btn btn--accent"</code>, không bao giờ chỉ <code>class="btn--accent"</code>.</li>
<li>Chỉ một cấp element: HTML có thể lồng ba bốn tầng nhưng tên vẫn là <code>card__title</code>, không phải <code>card__body__title</code>. Tên nói quan hệ với <em>khối</em>, không phải với thẻ cha.</li>
<li>Đặt tên theo <strong>ý nghĩa</strong>, không theo <strong>hình thức</strong>: <code>btn--accent</code> thay vì <code>btn--yellow</code>. Đổi màu nhấn sang xanh thì <code>btn--yellow</code> hoá nói dối.</li>
<li>Không đánh số vô nghĩa (<code>box1</code>, <code>box2</code>).</li>
<li>Class chỉ để JavaScript tìm phần tử thì đặt tiền tố <code>js-</code> (<code>js-nav-toggle</code>) và <strong>không</strong> viết style cho nó. Nhìn vào HTML là biết class nào của CSS, class nào của JS; sửa CSS không làm hỏng JS.</li>
</ol>
<p>Script <code>05-bem.mjs</code> dưới đây kiểm tên class bằng một biểu thức chính quy (regex; bạn đã quen từ bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-9-validate-form">3.9</a>) và in lý do. Phần quan trọng nhất là khuôn BEM; chạy cả tệp để thấy 12 tên:</p>
<pre><code class="language-javascript">const TU = '[a-z][a-z0-9]*(?:-[a-z0-9]+)*';            // một "từ": chữ thường, số, gạch ngang
const BEM = new RegExp(&#96;^&#36;{TU}(?:__&#36;{TU})?(?:--&#36;{TU})?$&#96;);  // block, block__element, --modifier
console.log(BEM.test('card__title'));   // true
console.log(BEM.test('card__body__title')); // false: hai cấp element</code></pre>
<div class="out">ĐÚNG     .btn                  block=btn
ĐÚNG     .btn--accent          block=btn modifier=accent
ĐÚNG     .card__title          block=card element=title
ĐÚNG     .card--featured       block=card modifier=featured
ĐÚNG     .nav__link--active    block=nav element=link modifier=active
SAI      .Card                 có chữ hoa — dùng chữ thường
SAI      .card_title           gạch dưới đơn — dùng gạch ngang trong từ
SAI      .card__body__title    hai cấp element (a__b__c) — làm phẳng: a__c
CẢNH BÁO .red-text             đặt theo hình thức (màu) — đổi màu là tên sai; hãy đặt theo ý nghĩa
CẢNH BÁO .box1                 tên không nói lên vai trò (box1, item2…)
ĐÚNG     .site-header__logo    block=site-header element=logo
SAI      .navLink              có chữ hoa — dùng chữ thường</div>
<p><strong>Đọc output.</strong> Năm tên đầu đúng khuôn. <code>Card</code> và <code>navLink</code> sai vì có chữ hoa; <code>card_title</code> sai vì chỉ một gạch dưới (không phải element, cũng không phải từ); <code>card__body__title</code> sai vì hai cấp element. <code>red-text</code> và <code>box1</code> đúng khuôn nhưng vi phạm quy tắc "đặt theo ý nghĩa", nên máy chỉ cảnh báo. Tên tốt thay cho <code>red-text</code> là <code>form__error</code> (lỗi), cho <code>box1</code> là <code>card</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết <code>class="btn--accent"</code> mà quên <code>btn</code>.</strong> Modifier chỉ <em>thay đổi</em> phần khác biệt (màu nền, chữ), còn padding, bo góc, con trỏ… nằm ở <code>.btn</code>. Quên class gốc thì nút mất hết dáng nút, chỉ còn mỗi màu. Luôn viết <code>class="btn btn--accent"</code>. Đây cũng là câu hay ra trong đề dạng "vì sao nút không đúng kiểu".</p></div>
<p><strong>BEM không phải luật duy nhất.</strong> Có nơi dùng Tailwind (class tiện ích gắn thẳng vào HTML, xem khoá <a href="/courses/tailwind-css">Tailwind CSS</a>), có nơi dùng CSS Modules trong React, Bootstrap có tên riêng (<code>btn btn-primary</code>, xem <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-4-bootstrap">bài 4.4</a>). Điều quan trọng với capstone: <strong>chọn một quy ước và dùng nhất quán</strong>. BEM hợp vì bạn viết CSS tay và rubric chấm CSS gọn gàng, dễ đọc.</p>

<h3>Phần 4 — Dựng khung HTML trước, CSS sau, JS cuối</h3>
<p>Có ba "lớp" trong một trang, và mỗi lớp nên làm xong và kiểm xong trước lớp kế tiếp:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">3. JavaScript — hành vi</span><span class="lz-v">Mở/đóng menu, kiểm tra form. Thêm vào, không phải điều kiện để dùng được trang.</span></div>
  <div class="lz-layer"><span class="lz-k">2. CSS — hình thức</span><span class="lz-v">Màu, chữ, bố cục. Tắt đi, nội dung vẫn đọc được.</span></div>
  <div class="lz-layer"><span class="lz-k">1. HTML — nội dung và cấu trúc</span><span class="lz-v">Chữ, ảnh, liên kết, thẻ ngữ nghĩa. Lớp duy nhất bắt buộc phải có.</span></div>
</div>
<p>Cách nghĩ này có tên: <strong>progressive enhancement</strong> (nâng cấp dần). Ví dụ đời thường: xây nhà phải đổ móng và dựng tường trước (HTML), rồi mới sơn (CSS), rồi mới lắp đèn thông minh (JS). Đèn thông minh hỏng, nhà vẫn ở được; ngược lại, lắp đèn khi chưa có tường thì vô nghĩa.</p>
<p><strong>Lý do cụ thể phải theo thứ tự này:</strong></p>
<table>
<thead><tr><th>Nếu làm ngược</th><th>Hậu quả</th></tr></thead>
<tbody>
<tr><td>CSS trước khi có HTML</td><td>Bạn không biết đang tạo kiểu cho phần tử nào; viết selector theo trí tưởng tượng rồi sửa lại khi HTML thật khác.</td></tr>
<tr><td>JS trước khi có HTML</td><td><code>document.querySelector('.js-nav')</code> trả về <code>null</code> vì phần tử chưa tồn tại; mã báo lỗi và bạn mất thời gian tìm nhầm chỗ (xem <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-7-dom-api">bài 3.7</a>).</td></tr>
<tr><td>Làm cả ba cùng lúc</td><td>Có lỗi thì không biết do lớp nào. Làm tách lớp thì lỗi nằm ở lớp bạn vừa thêm.</td></tr>
<tr><td>Bỏ qua lớp 1</td><td>Trình đọc màn hình và công cụ tìm kiếm chỉ thấy một đống <code>div</code> vô nghĩa (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-6-dom-ngu-nghia">bài 1.6</a>, <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">1.8</a>).</td></tr>
</tbody>
</table>
<h4>Bước 1 — Khung HTML: nội dung thật, thẻ ngữ nghĩa, tên class</h4>
<p>Viết nội dung thật (không để "Lorem ipsum" nếu có thể: chữ thật làm lộ vấn đề độ dài sớm), dùng <code>header</code>, <code>nav</code>, <code>main</code>, <code>section</code>, <code>article</code>, <code>footer</code>, một <code>h1</code> mỗi trang, và đặt luôn tên class BEM. Đây là trang chủ ở trạng thái "mới có khung", chưa nạp CSS hay JS nào (<code>02-khung-html.html</code>):</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;CLB Code Xanh — Trang chủ (mới có khung HTML)&lt;/title&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;header class="site-header"&gt;
  &lt;a class="site-header__logo" href="index.html"&gt;CLB Code Xanh&lt;/a&gt;
  &lt;nav class="nav" aria-label="Menu chính"&gt;
    &lt;ul class="nav__list"&gt;
      &lt;li&gt;&lt;a class="nav__link nav__link--active" href="index.html" aria-current="page"&gt;Trang chủ&lt;/a&gt;&lt;/li&gt;
      &lt;li&gt;&lt;a class="nav__link" href="su-kien.html"&gt;Sự kiện&lt;/a&gt;&lt;/li&gt;
      &lt;li&gt;&lt;a class="nav__link" href="dang-ky.html"&gt;Đăng ký&lt;/a&gt;&lt;/li&gt;
    &lt;/ul&gt;
  &lt;/nav&gt;
&lt;/header&gt;
&lt;main id="noi-dung"&gt;
  &lt;section class="hero"&gt;
    &lt;h1 class="hero__title"&gt;Học lập trình cùng nhau, từ buổi đầu tiên&lt;/h1&gt;
    &lt;p class="hero__lead"&gt;CLB Code Xanh tổ chức workshop và hackathon cho sinh viên mới bắt đầu.&lt;/p&gt;
    &lt;a class="btn btn--accent" href="dang-ky.html"&gt;Đăng ký tham gia&lt;/a&gt;
  &lt;/section&gt;
  &lt;section&gt;
    &lt;h2&gt;Sắp diễn ra&lt;/h2&gt;
    &lt;article class="card card--featured"&gt;
      &lt;h3 class="card__title"&gt;Workshop Git&lt;/h3&gt;
      &lt;p class="card__meta"&gt;Thứ Tư 18:00 · Phòng Lab&lt;/p&gt;
      &lt;p&gt;Cài Git, tạo kho mã đầu tiên và commit đúng cách.&lt;/p&gt;
    &lt;/article&gt;
    &lt;article class="card"&gt;
      &lt;h3 class="card__title"&gt;Hackathon cuối tuần&lt;/h3&gt;
      &lt;p class="card__meta"&gt;Thứ Bảy 08:00 · Hội trường&lt;/p&gt;
      &lt;p&gt;Làm nhóm 4 người, dựng một trang web trong một ngày.&lt;/p&gt;
    &lt;/article&gt;
  &lt;/section&gt;
&lt;/main&gt;
&lt;footer class="site-footer"&gt;
  &lt;p class="site-footer__text"&gt;CLB Code Xanh · Liên hệ: &lt;a href="mailto:clb@example.com"&gt;clb@example.com&lt;/a&gt;&lt;/p&gt;
&lt;/footer&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p>Mở trang này bằng trình duyệt: bạn thấy chữ đen trên nền trắng, liên kết xanh gạch chân, menu là danh sách có chấm. <strong>Vẫn đọc và dùng được hết.</strong> Đó là chuẩn: nếu lớp HTML tốt thì phần còn lại chỉ là trang điểm. Kiểm khung bằng W3C Markup Validator như đã học ở bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">1.8</a> <em>trước</em> khi sang bước CSS.</p>
<h4>Bước 2 — CSS: nạp tệp, dựng từng khối</h4>
<p>Thêm ba thẻ <code>&lt;link&gt;</code> trong <code>&lt;head&gt;</code> và viết <code>components.css</code> theo từng khối BEM, <strong>mobile-first</strong> (viết cho màn hình hẹp trước, mở rộng bằng <code>@media (min-width: …)</code> như bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">4.2</a>). Đây là toàn bộ <code>components.css</code> của site mẫu; để ý mỗi khối có một đoạn riêng và selector luôn là một class:</p>
<pre><code class="language-css">/* COMPONENTS: mỗi khối (block) một cụm; tên theo BEM: block__element--modifier */

/* ---- btn ---- */
.btn { display: inline-block; font: inherit; font-weight: 700; padding: var(--s-2) var(--s-5); border: 0;
       border-radius: var(--r); background: var(--c-primary); color: var(--c-on-primary);
       text-decoration: none; cursor: pointer; }
.btn:hover { background: var(--c-primary-hover); }
.btn--accent { background: var(--c-accent); color: var(--c-ink); }
.btn--accent:hover { background: var(--c-accent-hover); }

/* ---- site-header + nav ---- */
.site-header { background: var(--c-surface); border-bottom: 1px solid var(--c-line); }
.site-header__inner { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
                      gap: var(--s-3); padding-block: var(--s-3); }
.site-header__logo { display: inline-flex; align-items: center; gap: var(--s-2); font-weight: 700;
                     color: var(--c-ink); text-decoration: none; }
.nav { margin-inline-start: auto; }
.nav__toggle { display: none; font: inherit; padding: var(--s-2) var(--s-4); border: 2px solid var(--c-line);
               border-radius: var(--r); background: var(--c-bg); color: var(--c-ink); cursor: pointer; }
.nav__list { display: flex; flex-wrap: wrap; gap: var(--s-2) var(--s-4); margin: 0; padding: 0; list-style: none; }
.nav__link { color: var(--c-ink); text-decoration: none; padding-block: var(--s-1); }
.nav__link:hover { text-decoration: underline; }
.nav__link--active { font-weight: 700; border-bottom: 3px solid var(--c-primary); }
.nav--collapsible .nav__toggle { display: inline-block; }
.nav--collapsible .nav__list { display: none; flex-direction: column; width: 100%; }
.nav--collapsible.nav--open .nav__list { display: flex; }
@media (min-width: 48em) {
  .nav--collapsible .nav__toggle { display: none; }
  .nav--collapsible .nav__list { display: flex; flex-direction: row; width: auto; }
}

/* ---- hero ---- */
.hero { padding-block: var(--s-7); }
.hero__title { max-width: 24ch; }
.hero__lead { font-size: var(--t-1); color: var(--c-muted); max-width: 40rem; }

/* ---- card ---- */
.card { background: var(--c-surface); border-radius: var(--r); padding: var(--s-5); }
.card__title { margin-bottom: var(--s-2); }
.card__meta { color: var(--c-muted); font-size: 0.875rem; margin-bottom: var(--s-3); }
.card--featured { border-left: 6px solid var(--c-accent); }

/* ---- form ---- */
.form { max-width: 32rem; }
.form__group { margin-bottom: var(--s-5); }
.form__label { display: block; font-weight: 700; margin-bottom: var(--s-1); }
.form__field { display: block; width: 100%; font: inherit; padding: var(--s-2) var(--s-3);
               border: 2px solid var(--c-line); border-radius: var(--r); background: var(--c-bg); }
.form__error { color: var(--c-err); margin: var(--s-1) 0 0; min-height: 1.5em; }
.form__ok { padding: var(--s-4); border-radius: var(--r); background: var(--c-surface); border-left: 6px solid var(--c-primary); }

/* ---- site-footer ---- */
.site-footer { margin-top: var(--s-7); padding-block: var(--s-5); background: var(--c-ink); color: var(--c-bg); }
.site-footer__link { color: var(--c-bg); }
.site-footer__text { margin: 0; }</code></pre>
<p>Đáng đọc kỹ ở đoạn <code>nav</code>: mặc định menu mở sẵn, nên tắt JS vẫn dùng được. Chỉ khi JS chạy và thêm class <code>nav--collapsible</code> thì menu mới thu gọn trên màn hẹp. Đó là tinh thần progressive enhancement viết bằng CSS.</p>
<h4>Bước 3 — JS: thêm cuối cùng, và không làm trang phụ thuộc vào nó</h4>
<p>JS của ta rất nhỏ: nút "Menu" bật/tắt danh sách trên màn hẹp. Phần tử <code>&lt;button&gt;</code> có sẵn trong HTML nhưng CSS giấu nó (<code>display: none</code>); chỉ JS "bật" tính năng bằng cách thêm class. Thẻ <code>&lt;script&gt;</code> có <code>defer</code> nên chạy sau khi HTML đã được phân tích xong (bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-8-su-kien">3.8</a> và <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-5-js-nen-tang">3.5</a>), không cần bọc trong <code>DOMContentLoaded</code>:</p>
<pre><code class="language-javascript">// Dùng chung cho mọi trang. Class js-* chỉ để JS tìm phần tử, không có style.
// Nếu JS không chạy, menu vẫn mở sẵn và dùng được.
function khoiTaoMenu() {
  const nav = document.querySelector('.js-nav');
  const nut = document.querySelector('.js-nav-toggle');
  if (!nav || !nut) return;
  nav.classList.add('nav--collapsible');
  nut.addEventListener('click', () =&gt; {
    const dangMo = nav.classList.toggle('nav--open');
    nut.setAttribute('aria-expanded', String(dangMo));
  });
}
khoiTaoMenu();</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — trang chỉ dùng được khi có JS.</strong> Nếu menu mặc định bị giấu bằng CSS rồi chờ JS hiện ra, thì khi JS lỗi (lỗi cú pháp ở tệp khác, mạng chậm, tệp không tải được) người dùng mất cả menu. Mẫu ở trên làm ngược lại: mặc định hiện, JS mới được thu gọn. Thử ngay: DevTools → <strong>Command Menu</strong> (Ctrl+Shift+P hoặc Cmd+Shift+P) → gõ "Disable JavaScript" → tải lại. Menu vẫn đủ ba mục.</p></div>
<p><strong>Làm từng trang như thế nào?</strong> Đừng dựng cả ba trang cùng lúc. Làm <strong>một trang mẫu</strong> (thường là trang chủ) qua đủ ba lớp trước. Trang mẫu giải quyết xong header, footer, bảng màu, nút, thẻ. Rồi mỗi trang tiếp theo chỉ cần: sao chép khung (Phần 5), viết nội dung riêng, thêm khối CSS riêng nếu có. Đây là "một lát cắt đi hết chiều sâu" (vertical slice): sớm biết cách làm nào hỏng, trước khi lặp lại cho mười trang.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Trang mẫu: HTML</span><span class="lz-d">Kiểm bằng validator.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Trang mẫu: CSS</span><span class="lz-d">Xem ở 360px và 1000px.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Trang mẫu: JS</span><span class="lz-d">Thử với JS tắt.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Trang thứ 2, 3…</span><span class="lz-d">Copy khung, viết nội dung riêng.</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Soát cả site</span><span class="lz-d">Liên kết, ảnh, header lệch (Phần 5).</span></div>
</div>

<h3>Phần 5 — Thành phần dùng lại: header và footer</h3>
<p>Mọi trang có cùng header (logo + menu) và footer. HTML tĩnh không có thẻ "include" như PHP hay Thymeleaf, nên có vài cách xử lý, mỗi cách có giá riêng:</p>
<table>
<thead><tr><th>Cách</th><th>Làm gì</th><th>Ưu</th><th>Nhược</th><th>Hợp khi</th></tr></thead>
<tbody>
<tr><td><strong>A. Sao chép + soát lệch</strong></td><td>Dán cùng một đoạn vào mỗi trang; chạy một script kiểm xem các bản có còn giống nhau</td><td>Không cần công cụ; mở trang ở đâu cũng chạy</td><td>Đổi menu phải sửa mọi trang (soát chỉ giúp phát hiện)</td><td>Ít trang (vài trang), nộp capstone</td></tr>
<tr><td><strong>B. Script ghép trang</strong></td><td>Giữ header/footer ở một tệp; script Node ghép ra các trang <code>.html</code> hoàn chỉnh</td><td>Sửa một chỗ, cả site đổi; kết quả vẫn là HTML tĩnh thuần</td><td>Cần Node và thêm một bước chạy</td><td>Nhiều trang hơn (vài chục), vẫn muốn site tĩnh</td></tr>
<tr><td><strong>C. JS nạp header lúc chạy</strong></td><td>Dùng <code>fetch()</code> lấy <code>header.html</code> rồi chèn vào trang</td><td>Một nguồn duy nhất</td><td>Thường bị chặn khi mở bằng <code>file://</code>; không có JS thì mất menu; chớp trang lúc tải</td><td>Gần như không nên với trang nộp bài</td></tr>
<tr><td><strong>D. Framework / template</strong></td><td>Next.js <code>layout.tsx</code>, React component, Thymeleaf <code>th:replace</code>, EJS <code>include</code></td><td>Cách chuẩn ở dự án thật</td><td>Cần cả hệ công cụ và máy chủ/bước build</td><td>Dự án thật, FER202, đồ án Java web</td></tr>
</tbody>
</table>
<p>Với capstone, chọn <strong>A</strong> hoặc <strong>B</strong>, vì sản phẩm cuối nên là các tệp HTML tĩnh mở được ở bất kỳ đâu. Bạn đã quen D ở backend: <code>th:replace="~{fragments/header :: header}"</code> trong Thymeleaf hay <code>&lt;%- include('partials/header') %&gt;</code> trong EJS làm đúng việc cách B làm; B chỉ là phiên bản tự viết 50 dòng để bạn thấy tận gốc nó hoạt động ra sao. Muốn học cách chuẩn ở framework: khoá <a href="/courses/nextjs">Next.js</a> và <a href="/courses/react">React</a>, hoặc môn <a href="/academy/courses/front-end-web-development-with-react">FER202</a> học sau môn này.</p>
<p>Đây là phần header, viết thành một mảnh riêng (<code>nguon/phan/header.html</code>). Để ý hai thứ: logo là ảnh trang trí đứng cạnh chữ nên <code>alt=""</code> (đọc màn hình bỏ qua, vì chữ "CLB Code Xanh" đã đủ), và nút Menu mang <code>aria-expanded</code> báo trạng thái:</p>
<pre><code class="language-html">&lt;header class="site-header"&gt;
  &lt;div class="container site-header__inner"&gt;
    &lt;a class="site-header__logo" href="index.html"&gt;&lt;img src="img/logo.svg" alt="" width="40" height="40"&gt; CLB Code Xanh&lt;/a&gt;
    &lt;nav class="nav js-nav" aria-label="Menu chính"&gt;
      &lt;button class="nav__toggle js-nav-toggle" type="button" aria-expanded="false" aria-controls="menu-chinh"&gt;Menu&lt;/button&gt;
      &lt;ul class="nav__list" id="menu-chinh"&gt;
        &lt;li&gt;&lt;a class="nav__link" href="index.html"&gt;Trang chủ&lt;/a&gt;&lt;/li&gt;
        &lt;li&gt;&lt;a class="nav__link" href="su-kien.html"&gt;Sự kiện&lt;/a&gt;&lt;/li&gt;
        &lt;li&gt;&lt;a class="nav__link" href="dang-ky.html"&gt;Đăng ký&lt;/a&gt;&lt;/li&gt;
      &lt;/ul&gt;
    &lt;/nav&gt;
  &lt;/div&gt;
&lt;/header&gt;</code></pre>
<p>Script ghép trang <code>03-ghep-trang.mjs</code> (cách B): đọc <code>khung.html</code> (có chỗ trống đánh dấu bằng hai cặp ngoặc nhọn cho tiêu đề, header, nội dung, footer), đọc từng trang nội dung có phần đầu ghi tiêu đề/CSS/JS riêng, rồi ghép, đồng thời đánh dấu mục menu của trang hiện tại bằng <code>nav__link--active</code> và <code>aria-current="page"</code>:</p>
<pre><code class="language-javascript">// Mini "máy ghép trang": khung + header + footer + nội dung từng trang -&gt; site/*.html
// Dùng: node 03-ghep-trang.mjs            (dựng site/ và in báo cáo)
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const goc = dirname(fileURLToPath(import.meta.url));
const doc = (...p) =&gt; readFileSync(join(goc, ...p), 'utf8').replace(/&#92;n$/, '');

// Tách phần đầu (title:, css:, js:) của tệp trang khỏi phần nội dung.
function tachDauTrang(chuoi) {
  const [dau, ...thanh] = chuoi.split('&#92;n&#92;n');
  const meta = Object.fromEntries(dau.split('&#92;n').map((d) =&gt; {
    const i = d.indexOf(':');
    return [d.slice(0, i).trim(), d.slice(i + 1).trim()];
  }));
  return { meta, main: thanh.join('&#92;n&#92;n') };
}

// Đánh dấu mục menu của trang hiện tại.
function danhDauMenu(header, tenTrang) {
  const mau = new RegExp(&#96;&lt;a class="nav__link" href="&#36;{tenTrang}"&gt;&#96;);
  return header.replace(mau, &#96;&lt;a class="nav__link nav__link--active" href="&#36;{tenTrang}" aria-current="page"&gt;&#96;);
}

export function dungTrang(tenTrang, nguon) {
  const { meta, main } = tachDauTrang(nguon.trang[tenTrang]);
  const css = meta.css ? meta.css.split(' ').map((t) =&gt; &#96;&#92;n  &lt;link rel="stylesheet" href="css/&#36;{t}.css"&gt;&#96;).join('') : '';
  const js = meta.js ? meta.js.split(' ').map((t) =&gt; &#96;&#92;n  &lt;script src="js/&#36;{t}.js" defer&gt;&lt;/script&gt;&#96;).join('') : '';
  return nguon.khung
    .replace('{{title}}', meta.title).replace('{{css}}', css).replace('{{js}}', js)
    .replace('{{header}}', danhDauMenu(nguon.header, tenTrang))
    .replace('{{footer}}', nguon.footer).replace('{{main}}', main) + '&#92;n';
}

export function napNguon() {
  const trang = {};
  for (const t of readdirSync(join(goc, 'nguon', 'trang'))) trang[t] = doc('nguon', 'trang', t);
  return { khung: doc('nguon', 'khung.html'), header: doc('nguon', 'phan', 'header.html'),
           footer: doc('nguon', 'phan', 'footer.html'), trang };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const nguon = napNguon();
  console.log('Đã nạp: 1 khung, header, footer,', Object.keys(nguon.trang).length, 'trang nội dung');
  for (const ten of Object.keys(nguon.trang)) {
    const html = dungTrang(ten, nguon);
    writeFileSync(join(goc, 'site', ten), html);
    console.log(&#96;  site/&#36;{ten}  &#36;{html.split('&#92;n').length - 1} dòng&#96;);
  }
  // Thử: đổi tên mục menu ở MỘT chỗ rồi dựng lại.
  const nguon2 = { ...nguon, header: nguon.header.replace('&gt;Sự kiện&lt;', '&gt;Sự kiện &amp;amp; workshop&lt;') };
  const doi = Object.keys(nguon.trang).filter((t) =&gt; dungTrang(t, nguon2) !== dungTrang(t, nguon));
  console.log(&#96;Đổi "Sự kiện" thành "Sự kiện &amp; workshop" trong header.html: &#36;{doi.length}/&#36;{Object.keys(nguon.trang).length} trang đổi theo&#96;);
}</code></pre>
<div class="out">Đã nạp: 1 khung, header, footer, 3 trang nội dung
  site/dang-ky.html  52 dòng
  site/index.html  54 dòng
  site/su-kien.html  55 dòng
Đổi "Sự kiện" thành "Sự kiện &amp; workshop" trong header.html: 3/3 trang đổi theo</div>
<p><strong>Đọc output.</strong> Ba trang được dựng từ một khung và một header. Dòng cuối là thí nghiệm: đổi chữ "Sự kiện" trong <code>header.html</code> (một chỗ) và dựng lại, cả <strong>3/3</strong> trang đổi theo. Với cách A, bạn phải sửa tay ba nơi, và nếu quên một nơi, site bị "mỗi trang một kiểu menu". Muốn chắc không ai quên, ta dùng máy soát.</p>
<h4>Máy soát cả site</h4>
<p><code>04-kiem-site.mjs</code> đọc thư mục <code>site/</code> và tìm bốn loại lỗi hay làm mất điểm: đường dẫn nội bộ gãy, <code>&lt;img&gt;</code> thiếu <code>alt</code>, header lệch giữa các trang và class dùng trong HTML mà không có trong CSS. Phần quan trọng nhất: so header (đã bỏ phần đánh dấu trang hiện tại) với bản phổ biến nhất:</p>
<pre><code class="language-javascript">const header = (h) =&gt; h.match(/&lt;header[&#92;s&#92;S]*?&lt;&#92;/header&gt;/)[0]
  .replace(' nav__link--active', '').replace(/ aria-current="page"/, '');
const dem = {};
for (const t of trang) { const h = header(tep[t]); dem[h] = (dem[h] ?? 0) + 1; }
const chuan = Object.entries(dem).sort((a, b) =&gt; b[1] - a[1])[0][0];
for (const t of trang) if (header(tep[t]) !== chuan) loi.push(&#96;&#36;{t}: header khác các trang còn lại&#96;);</code></pre>
<p>Script chạy trên site thật, rồi <strong>cố ý làm hỏng bốn chỗ trong bộ nhớ</strong> (không đụng tệp thật) để xem máy bắt được không:</p>
<div class="out">Site thật: 3 trang, 4 tệp CSS, 3 tệp JS, 31 class đang dùng
Không có lỗi.
CSS định nghĩa mà không ai dùng: không có

--- Sau khi cố ý làm hỏng su-kien.html và dang-ky.html (trong bộ nhớ) ---
dang-ky.html: &lt;img&gt; thiếu alt
su-kien.html: đường dẫn gãy "css/componets.css"
dang-ky.html: header khác các trang còn lại
class "btn--primary" có trong HTML nhưng không có trong CSS</div>
<p><strong>Đọc output.</strong> Site thật sạch. Sau khi làm hỏng: tên tệp CSS gõ nhầm <code>componets.css</code> bị bắt là đường dẫn gãy; <code>btn--primary</code> không tồn tại trong CSS (kiểu lỗi chính tả BEM hay gặp); logo mất <code>alt</code>; và <code>dang-ky.html</code> bị báo là header khác vì ta sửa "Đăng ký" thành "Đăng ký ngay" ở trang đó. Máy chọn bản header <em>phổ biến nhất</em> làm chuẩn nên người bị báo là trang lạc loài, không phải hai trang còn lại.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — sao chép header rồi quên sửa đường dẫn khi trang nằm trong thư mục con.</strong> Header ở gốc có <code>href="su-kien.html"</code> và <code>src="img/logo.svg"</code>. Dán nguyên vào <code>su-kien/workshop-git.html</code> thì cả hai gãy, vì từ thư mục con phải là <code>../su-kien.html</code> và <code>../img/logo.svg</code>. Giữ site phẳng (mọi trang ở gốc) cho tới khi thật cần tầng, hoặc dùng cách B với script biết tính đường dẫn.</p></div>

<h3>Phần 6 — Git cho dự án nhỏ</h3>
<p><strong>Vì sao dự án web một người vẫn cần Git?</strong> Bốn lý do cụ thể: (1) <strong>hoàn tác</strong> — sửa hỏng thì quay về bản chạy được; (2) <strong>lịch sử</strong> — nhìn lại ngày hôm qua bạn đổi gì; (3) <strong>thử nghiệm không sợ</strong> — mở nhánh riêng thử bố cục mới, không hợp thì bỏ; (4) <strong>sao lưu và đăng lên mạng</strong> — đẩy lên GitHub, bật GitHub Pages (đã giới thiệu ở bài 1.8) là site có địa chỉ công khai. Khi làm nhóm, Git còn là cách để năm người cùng sửa một dự án mà không ghi đè nhau.</p>
<p><strong>Liên tưởng:</strong> Git giống chế độ lưu game có đặt tên. Mỗi commit là một lần lưu; bạn không cần nhớ "bản final" nào, chỉ cần chọn mốc lưu để quay lại. Nhánh (branch) là mở một bản lưu song song để thử đường khác mà không đụng bản chính.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Vùng 1</span><span class="lz-t">Thư mục làm việc</span><span class="lz-d">Tệp bạn đang sửa trong VS Code.</span></div>
  <div class="lz-step"><span class="lz-k">git add</span><span class="lz-t">Vùng chờ (staging)</span><span class="lz-d">Chọn những thay đổi sẽ vào lần lưu này.</span></div>
  <div class="lz-step"><span class="lz-k">git commit</span><span class="lz-t">Kho cục bộ</span><span class="lz-d">Một "ảnh chụp" có thông điệp, nằm trong máy bạn.</span></div>
  <div class="lz-step"><span class="lz-k">git push</span><span class="lz-t">Kho từ xa (GitHub)</span><span class="lz-d">Bản sao trên mạng: sao lưu, chia sẻ, đăng Pages.</span></div>
</div>
<p><strong>Các lệnh bạn dùng hằng ngày:</strong></p>
<table>
<thead><tr><th>Lệnh</th><th>Làm gì</th></tr></thead>
<tbody>
<tr><td><code>git init -b main</code></td><td>Tạo kho trong thư mục hiện tại, nhánh chính tên <code>main</code> (cờ <code>-b</code> cần Git từ 2.28)</td></tr>
<tr><td><code>git status -s</code></td><td>Xem tệp nào mới (<code>??</code>), sửa, đã vào vùng chờ</td></tr>
<tr><td><code>git add .</code></td><td>Đưa mọi thay đổi vào vùng chờ (đọc <code>git status</code> trước!)</td></tr>
<tr><td><code>git commit -m "…"</code></td><td>Lưu vùng chờ thành một commit có thông điệp</td></tr>
<tr><td><code>git diff</code></td><td>Xem dòng nào đổi so với lần commit cuối, <em>trước khi</em> commit</td></tr>
<tr><td><code>git log --oneline</code></td><td>Xem lịch sử commit</td></tr>
<tr><td><code>git restore &lt;tệp&gt;</code></td><td>Huỷ thay đổi <em>chưa commit</em> của tệp (Git 2.23 trở lên)</td></tr>
<tr><td><code>git switch -c &lt;nhánh&gt;</code></td><td>Tạo nhánh mới và chuyển sang đó (Git 2.23 trở lên)</td></tr>
<tr><td><code>git merge &lt;nhánh&gt;</code></td><td>Gộp nhánh kia vào nhánh hiện tại</td></tr>
<tr><td><code>git push -u origin main</code></td><td>Đẩy nhánh lên GitHub lần đầu (sau khi <code>git remote add origin …</code>)</td></tr>
<tr><td><code>git clone &lt;url&gt;</code></td><td>Tải cả kho từ GitHub về máy (lần đầu, hoặc khi bạn vào làm chung dự án của người khác)</td></tr>
<tr><td><code>git pull</code></td><td>Lấy các commit mới từ GitHub về nhánh hiện tại; nên chạy trước khi bắt đầu làm việc để giảm xung đột</td></tr>
</tbody>
</table>
<h4>Tệp .gitignore: những thứ không bao giờ vào kho</h4>
<p>Tạo ngay một tệp <code>.gitignore</code> ở gốc. Với dự án web tĩnh, tối thiểu:</p>
<pre><code class="language-text">.DS_Store
Thumbs.db
node_modules/
.env</code></pre>
<p><code>.DS_Store</code> và <code>Thumbs.db</code> là tệp rác do macOS/Windows sinh ra; <code>node_modules/</code> là thư viện cài lại được bằng <code>npm install</code>; <code>.env</code> chứa bí mật như khoá API và mật khẩu cơ sở dữ liệu. Ngay bên dưới có đoạn chạy thật cho thấy tác dụng của nó.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — lỡ commit <code>.env</code> (khoá bí mật) rồi mới thêm vào <code>.gitignore</code>.</strong> <code>.gitignore</code> chỉ áp cho tệp <em>chưa được theo dõi</em>. Tệp đã commit vẫn nằm trong kho, và nằm trong cả <em>lịch sử</em>: xoá nó ở commit sau không làm nó biến mất khỏi commit cũ, ai clone kho vẫn lấy được. Cách xử lý đúng: coi khoá đó <strong>đã lộ</strong>, vào dịch vụ cấp khoá để <strong>thu hồi và tạo khoá mới</strong>; rồi mới gỡ tệp khỏi theo dõi (<code>git rm --cached .env</code>) và thêm vào <code>.gitignore</code>. Với dự án web tĩnh bạn có thể chưa có khoá nào, nhưng thói quen này sẽ cứu bạn ở đồ án Node.js/Spring Boot.</p></div>
<div class="callout danger"><p><strong>Góc kẻ xấu.</strong> Mã nguồn công khai trên GitHub bị kẻ xấu và cả công cụ tự động quét để tìm khoá API, mật khẩu lỡ commit; chính GitHub cung cấp tính năng "secret scanning" (quét bí mật) để phát hiện mẫu khoá quen thuộc trong kho, vì chuyện này xảy ra thường xuyên. Cách phòng: không bao giờ commit bí mật; để nó trong biến môi trường hoặc tệp bị <code>.gitignore</code>; nếu lỡ, thu hồi khoá ngay. Muốn tìm hiểu thêm: xem thẻ tài liệu GitHub ở cuối bài.</p></div>
<h4>Viết thông điệp commit và chia commit</h4>
<ul>
<li><strong>Một commit = một thay đổi có nghĩa</strong>, và nên ở trạng thái chạy được. "Add HTML skeleton for home page", "Style header and nav", "Add menu toggle script" tốt hơn "update" hay "làm bài".</li>
<li>Dòng đầu ngắn (khoảng 50 ký tự trở xuống là thói quen phổ biến, không phải luật), viết dạng mệnh lệnh: <em>Add</em>, <em>Fix</em>, <em>Rename</em>. Nhiều nhóm theo quy ước Conventional Commits (<code>feat: …</code>, <code>fix: …</code>); chọn một kiểu cả nhóm cùng dùng.</li>
<li>Gắn với Phần 4: commit sau <strong>mỗi lớp</strong> hoàn thành trên một trang (khung HTML xong, CSS xong, JS xong). Lịch sử vừa là nhật ký vừa là điểm quay lại.</li>
<li>Đừng commit ảnh gốc nặng hàng chục MB; nén trước (bài 4.5), vì kho Git giữ mọi phiên bản của mọi tệp.</li>
</ul>
<h4>Nhánh, gộp và xung đột — chạy thật</h4>
<p>Script <code>07-git-demo.sh</code> tạo một kho tạm bằng Git thật, đi qua đủ chuỗi: <code>.gitignore</code>, commit, <code>diff</code>, <code>restore</code>, nhánh tính năng <code>feat/dang-ky</code>, và một <strong>xung đột</strong> khi hai người cùng sửa một dòng menu. (Danh tính trong script là giả; kho tạm bị xoá sau khi chạy.)</p>
<div class="out">$ git init -b main
Đã tạo kho mã (repository) rỗng.

$ git status -s   (chưa có .gitignore)
?? .DS_Store
?? css/
?? index.html

$ git status -s   (sau khi thêm .gitignore)
?? .gitignore
?? css/
?? index.html

$ git add . &amp;&amp; git commit -m "Add HTML skeleton and base css"
(trống = mọi thứ đã được commit)

$ git diff   (xem sửa gì trước khi commit)
+&lt;nav&gt;Trang chủ | Sự kiện&lt;/nav&gt;

$ git restore css/base.css   (huỷ thay đổi CHƯA commit)
body { margin: 0; }

$ git switch -c feat/dang-ky   (nhánh riêng cho tính năng)

$ git switch main  (trong lúc đó bạn cùng nhóm sửa đúng dòng menu trên main)

$ git merge feat/dang-ky
Auto-merging index.html
CONFLICT (content): Merge conflict in index.html
Automatic merge failed; fix conflicts and then commit the result.

$ git status -s
A  dang-ky.html
UU index.html

$ cat index.html   (Git đánh dấu chỗ xung đột)
&lt;h1&gt;CLB Code Xanh&lt;/h1&gt;
&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD
&lt;nav&gt;Trang chủ | Sự kiện | Liên hệ&lt;/nav&gt;
=======
&lt;nav&gt;Trang chủ | Sự kiện | Đăng ký&lt;/nav&gt;
&gt;&gt;&gt;&gt;&gt;&gt;&gt; feat/dang-ky

$ (sửa tay thành một dòng đúng, git add, git commit)  rồi: git log --graph --format=%s
*   Merge branch 'feat/dang-ky'
|&#92;  
| * Add Đăng ký to nav
| * Add registration page
* | Add Liên hệ to nav
|/  
* Add nav to home page
* Add HTML skeleton and base css

$ git branch
  feat/dang-ky
* main</div>
<p><strong>Đọc output từng đoạn.</strong></p>
<ol>
<li><code>git status -s</code> lần đầu liệt kê <code>.DS_Store</code> với dấu <code>??</code> (chưa theo dõi). Sau khi thêm <code>.gitignore</code>, tệp rác biến mất khỏi danh sách; <code>.gitignore</code> thì tự nó hiện ra vì cũng cần commit.</li>
<li>Sau commit, <code>git status -s</code> trống: không còn gì chưa lưu.</li>
<li><code>git diff</code> chỉ ra dòng thêm (<code>+</code>) trước khi commit; <code>git restore</code> kéo <code>css/base.css</code> về đúng bản đã commit, mất dòng <code>margin: 99px</code> bạn lỡ gõ.</li>
<li>Xung đột: nhánh <code>feat/dang-ky</code> và <code>main</code> cùng sửa <strong>dòng 2</strong> của <code>index.html</code>. Git không đoán được dòng nào đúng nên báo <code>CONFLICT</code> và <code>UU</code> (cả hai bên đã sửa).</li>
<li>Trong tệp, phần giữa <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD</code> và <code>=======</code> là bên <em>nhánh hiện tại</em> (<code>main</code>); phần giữa <code>=======</code> và <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code> là bên nhánh được gộp. Bạn xoá ba loại dấu đánh dấu, viết một dòng đúng ý cả hai (có cả "Đăng ký" lẫn "Liên hệ"), rồi <code>git add</code> và <code>git commit</code>.</li>
<li><code>git log --graph</code> cho thấy hai nhánh tách ra rồi gộp lại ở commit "Merge branch…". Cách phòng xung đột: commit nhỏ, kéo (<code>pull</code>) thường xuyên, và <em>báo nhau</em> ai sửa tệp nào (nhất là header/footer dùng chung!).</li>
</ol>
<div class="callout ok"><p><strong>Chuyển lên GitHub và đăng.</strong> Tạo kho rỗng trên GitHub (không tick thêm README nếu đã có tệp ở máy), rồi: <code>git remote add origin https://github.com/&lt;tên&gt;/&lt;repo&gt;.git</code> và <code>git push -u origin main</code>. Để đăng bằng GitHub Pages, vào Settings → Pages, chọn nhánh <code>main</code>, thư mục gốc (hoặc thư mục <code>/docs</code>). Trang chủ phải là <code>index.html</code> ở thư mục đó. Địa chỉ có dạng <code>https://&lt;tên&gt;.github.io/&lt;repo&gt;/</code> — nhớ lại bẫy đường dẫn ở Phần 1. Phần xuất bản đã học ở bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">1.8</a>.</p></div>
<p><strong>Học sâu hơn về Git:</strong> khoá <a href="/courses/git">Git &amp; GitHub</a>; quy trình nhánh–PR–review như ở công ty: khoá web-foundations <a href="/courses/web-foundations/learn?lessonSlug=wf-10-3-git-workflow">bài 10.3</a>; làm nhóm kiểu Agile: <a href="/courses/agile-teamwork">Software Teamwork</a>. Bạn sẽ dùng chính những lệnh này trong đồ án <a href="/academy/courses/software-development-project">SWP391</a>.</p>
<p><strong>Trên Windows</strong> bạn có thể thấy cảnh báo "LF will be replaced by CRLF" khi <code>git add</code>. Đó là chuyện ký tự xuống dòng khác nhau giữa Windows và macOS/Linux, thường vô hại với dự án nhỏ; đừng hoảng.</p>

<h3>Phần 7 — Danh sách kiểm trước khi sang bài 5.4</h3>
<p>Trước khi kiểm chuẩn và nộp (bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-4-kiem-sua-nop">5.4</a>), tự trả lời "có/không" cho từng dòng. Cột cuối chỉ nơi bạn học điều đó:</p>
<table>
<thead><tr><th>Mục kiểm</th><th>Cách kiểm</th><th>Bài</th></tr></thead>
<tbody>
<tr><td>Có <code>index.html</code> ở gốc; tên tệp chữ thường, không dấu</td><td>Nhìn cây thư mục (script 01)</td><td>Phần 1</td></tr>
<tr><td>CSS/JS/ảnh nằm đúng thư mục; không có đường dẫn gãy</td><td>Chạy script soát (04), hoặc mở từng trang với DevTools tab Network, tìm dòng đỏ 404</td><td>Phần 1, 5</td></tr>
<tr><td>Mỗi trang có đủ <code>lang</code>, <code>charset</code>, <code>viewport</code>, <code>title</code>, một <code>h1</code></td><td>W3C Validator</td><td>1.8, 5.4</td></tr>
<tr><td>Thứ tự nạp CSS: nền → bố cục → thành phần → riêng trang</td><td>Đọc thẻ <code>&lt;link&gt;</code></td><td>Phần 2</td></tr>
<tr><td>Class đặt theo BEM; modifier đi kèm class gốc</td><td>Script 05 hoặc đọc bằng mắt</td><td>Phần 3</td></tr>
<tr><td>Tắt JS vẫn đọc và điều hướng được</td><td>DevTools → Disable JavaScript</td><td>Phần 4</td></tr>
<tr><td>Header/footer giống nhau ở mọi trang</td><td>Script 04 (mục header lệch)</td><td>Phần 5</td></tr>
<tr><td>Ảnh đều có <code>alt</code></td><td>Script 04</td><td>1.7, 1.8</td></tr>
<tr><td>Có <code>.gitignore</code>; commit gọn; không có bí mật trong kho</td><td><code>git status</code>, <code>git log --oneline</code></td><td>Phần 6</td></tr>
<tr><td>Chạy tốt ở 360px và 1000px</td><td>DevTools device toolbar</td><td>4.2, 4.5</td></tr>
</tbody>
</table>

<h3>Chạy thử từng bước</h3>
<p>Làm theo thứ tự trên Mac hoặc Windows, với VS Code và Chrome (Live Server hoặc bấm đúp tệp <code>.html</code> đều được). Cài Node.js (bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-cai-dat">0.3</a>) để chạy các script <code>.mjs</code>, và Git để thử bước 7. Bản mẫu hoàn chỉnh của mọi tệp nằm trong <code>chay/wed201c-d5-3-pha-code/</code>: bạn gõ lại rồi so.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Dựng cây thư mục</div><div class="lz-nsub">Tạo thư mục <code>clb-code-xanh</code>, mở bằng VS Code, tạo thư mục con <code>css</code>, <code>js</code>, <code>img</code>. Có thể mở terminal tích hợp (Ctrl+<code>&#96;</code>) gõ <code>mkdir css js img</code>. Nhìn Explorer bên trái: cây khớp Phần 1.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Khung HTML, chưa CSS</div><div class="lz-nsub">Gõ <code>index.html</code> theo <code>02-khung-html.html</code> (bỏ chữ "mới có khung" trong title). Mở trang: chữ thô, menu có chấm. Bấm F12 → tab Elements: thấy cây <code>header</code>/<code>nav</code>/<code>main</code>/<code>footer</code> và các class BEM, nhưng ngăn Styles chưa có rule nào của bạn.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Thêm CSS từng tệp</div><div class="lz-nsub">Tạo <code>css/base.css</code>, thêm một thẻ <code>&lt;link&gt;</code>, tải lại: chữ đổi font, lề trang về 0. Rồi thêm <code>layout.css</code> và <code>components.css</code>. Ở tab Elements, chọn một nút: ngăn Styles ghi rõ rule nào đến từ tệp nào, ví dụ <code>components.css:4</code>. Tab Network, lọc "CSS": thấy từng tệp.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Thử BEM</div><div class="lz-nsub">Trong tab Elements, sửa <code>class="btn btn--accent"</code> thành <code>class="btn--accent"</code> (bỏ <code>btn</code>): nút mất padding, bo góc. Gõ lại <code>btn</code>: trở lại bình thường. Chạy <code>node 05-bem.mjs</code>, thêm ba tên class của bạn vào mảng <code>danhSach</code>, xem máy phán.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Thêm JS rồi tắt JS</div><div class="lz-nsub">Thêm <code>js/site.js</code> với <code>defer</code> và logo/ nút Menu như mẫu. Kéo hẹp cửa sổ dưới 768px (hoặc device toolbar, Ctrl/Cmd+Shift+M): nút Menu hiện; bấm thì danh sách mở, trong Elements thấy <code>nav--open</code> bật tắt, <code>aria-expanded</code> đổi giữa <code>true</code>/<code>false</code>. Rồi Command Menu → "Disable JavaScript" → tải lại: nút Menu biến mất, danh sách mở sẵn.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Nhân ra nhiều trang và soát</div><div class="lz-nsub">Chạy <code>node 03-ghep-trang.mjs</code> (cần các tệp trong <code>nguon/</code>) rồi <code>node 04-kiem-site.mjs</code>: mong đợi "Không có lỗi." Thử đổi chữ một mục menu ở <code>nguon/phan/header.html</code>, dựng lại, mở cả ba trang xem menu đổi cùng lúc. Sau đó cố ý gõ sai một đường dẫn CSS, chạy 04, xem nó báo.</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Git từ đầu</div><div class="lz-nsub">Trong thư mục dự án: <code>git init -b main</code>, tạo <code>.gitignore</code>, <code>git status -s</code>, <code>git add .</code>, <code>git commit -m "Add HTML skeleton"</code>. Sửa một dòng, <code>git diff</code>, commit lần hai. Rồi <code>git log --oneline</code>. Tuỳ chọn: chạy <code>bash 07-git-demo.sh</code> (Mac, Linux hoặc Git Bash trên Windows) để xem chuỗi nhánh–xung đột.</div></div></div>
<div class="lz-node"><span class="lz-badge">8</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm form bằng Node</div><div class="lz-nsub">Chạy <code>node 06-kiem-validate.mjs</code> để chạy các hàm kiểm họ tên/email của trang Đăng ký ngay trong Node (hàm thuần, không cần trình duyệt). Mở <code>site/dang-ky.html</code>, để trống rồi bấm Gửi: thấy lỗi hiện cạnh ô và con trỏ nhảy vào ô sai đầu tiên.</div></div></div>
</div>
<p>Bước 8 dùng hàm kiểm ở <code>validate.js</code>. Hàm viết thuần (chỉ nhận chuỗi, trả chuỗi) nên thử được bằng Node, và dòng cuối cho phép cùng một tệp chạy trong trình duyệt lẫn Node (kiến thức bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-9-validate-form">3.9</a>):</p>
<pre><code class="language-javascript">// Hàm thuần (không đụng DOM) nên chạy được cả trong trình duyệt lẫn Node để kiểm thử.
// Trả về chuỗi rỗng nếu hợp lệ, ngược lại trả về câu báo lỗi.
function kiemTraHoTen(giaTri) {
  return giaTri.trim().length &gt;= 2 ? '' : 'Vui lòng nhập họ tên (ít nhất 2 ký tự).';
}
function kiemTraEmail(giaTri) {
  const t = giaTri.trim();
  if (t === '') return 'Vui lòng nhập email.';
  return /^[^&#92;s@]+@[^&#92;s@]+&#92;.[^&#92;s@]+$/.test(t) ? '' : 'Email chưa đúng dạng ten@ten-mien.com.';
}
if (typeof module !== 'undefined') module.exports = { kiemTraHoTen, kiemTraEmail };</code></pre>
<div class="out">họ tên  "An"                 -&gt; hợp lệ
họ tên  " "                  -&gt; Vui lòng nhập họ tên (ít nhất 2 ký tự).
email   "cuong@example.com"  -&gt; hợp lệ
email   "cuong@example"      -&gt; Email chưa đúng dạng ten@ten-mien.com.
email   ""                   -&gt; Vui lòng nhập email.
email   "a b@c.vn"           -&gt; Email chưa đúng dạng ten@ten-mien.com.</div>
<p><strong>Đọc output.</strong> "An" đủ 2 ký tự nên hợp lệ; một dấu cách sau khi cắt (<code>trim</code>) còn 0 ký tự nên báo lỗi. Email thiếu phần đuôi (<code>cuong@example</code>) hoặc có khoảng trắng bị regex từ chối. Regex này cố ý lỏng: dạng "có @ và có dấu chấm"; việc kiểm kỹ thuộc về server (bài 3.9).</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Dạng đề TE thường là tình huống ngắn rồi chọn một đáp án. Các câu sau do tôi tự viết theo dạng đó, <strong>không phải câu đề thật</strong>.</p>
<p><strong>Câu 1.</strong> Cấu trúc: <code>index.html</code>, <code>pages/about.html</code>, <code>css/style.css</code>. Trong <code>pages/about.html</code>, dòng liên kết CSS nào đúng (đường dẫn tương đối)?</p>
<ul><li>A. <code>href="css/style.css"</code></li><li>B. <code>href="../css/style.css"</code></li><li>C. <code>href="./css/style.css"</code></li><li>D. <code>href="pages/css/style.css"</code></li></ul>
<p><strong>Đáp án: B.</strong> Trang đang ở trong <code>pages/</code>, phải đi lên một tầng (<code>../</code>) rồi vào <code>css/</code>. A và C đều tìm <code>pages/css/style.css</code> (không tồn tại). D thêm <code>pages/</code> nữa nên sai chồng sai.</p>
<p><strong>Câu 2.</strong> Theo BEM, dòng HTML nào viết đúng một nút phiên bản nhấn?</p>
<ul><li>A. <code>class="btn--accent"</code></li><li>B. <code>class="btn btn--accent"</code></li><li>C. <code>class="btn__accent"</code></li><li>D. <code>class="btn.accent"</code></li></ul>
<p><strong>Đáp án: B.</strong> Modifier đi kèm class gốc. A hấp dẫn nhất nhưng thiếu <code>.btn</code> nên mất phần dáng chung. C là cú pháp của element (một bộ phận của khối), không phải biến thể. D không phải cách đặt tên class.</p>
<p><strong>Câu 3.</strong> Hai rule cùng độ ưu tiên: <code>.btn { background: blue }</code> trong <code>components.css</code> và <code>.btn { background: green }</code> trong <code>dang-ky.css</code>. Thẻ <code>&lt;link&gt;</code> của <code>dang-ky.css</code> đứng sau <code>components.css</code>. Nút có màu gì?</p>
<ul><li>A. Xanh dương, vì tệp đầu tiên được ưu tiên</li><li>B. Xanh lá, vì rule viết sau thắng khi cùng độ ưu tiên</li><li>C. Trình duyệt trộn hai màu</li><li>D. Không có màu, do xung đột</li></ul>
<p><strong>Đáp án: B.</strong> Đây là luật cascade ở bài 2.6. Không có "xung đột" làm hỏng; mỗi thuộc tính có đúng một giá trị thắng. Hấp dẫn nhất là A vì nhầm "có trước thì ưu tiên".</p>
<p><strong>Câu 4.</strong> Trang nạp hai script đều có <code>defer</code>: <code>validate.js</code> rồi <code>dang-ky.js</code>. <code>dang-ky.js</code> gọi <code>kiemTraEmail()</code> định nghĩa ở <code>validate.js</code>. Nếu bạn đảo thứ tự hai thẻ, chuyện gì xảy ra?</p>
<ul><li>A. Vẫn chạy bình thường vì <code>defer</code> làm mọi thứ bất đồng bộ</li><li>B. Lỗi <code>kiemTraEmail is not defined</code> khi chạy</li><li>C. Trình duyệt tự sắp xếp lại cho đúng</li><li>D. Chỉ tệp thứ hai bị bỏ qua, không có lỗi</li></ul>
<p><strong>Đáp án: B.</strong> Các script có <code>defer</code> chạy theo <em>đúng thứ tự xuất hiện trong tài liệu</em>, sau khi HTML phân tích xong. Đảo thứ tự thì <code>dang-ky.js</code> chạy trước khi hàm tồn tại. (Script có <code>async</code> thì khác: thứ tự không bảo đảm.)</p>
<p><strong>Câu 5.</strong> Bạn lỡ commit tệp <code>.env</code> chứa khoá API, sau đó thêm <code>.env</code> vào <code>.gitignore</code> và commit tiếp. Điều nào đúng?</p>
<ul><li>A. Xong rồi, tệp đã biến mất khỏi kho</li><li>B. Tệp vẫn được theo dõi và còn trong lịch sử; phải thu hồi khoá, rồi gỡ theo dõi</li><li>C. Chỉ cần đổi tên tệp</li><li>D. <code>git restore .env</code> xoá nó khỏi lịch sử</li></ul>
<p><strong>Đáp án: B.</strong> <code>.gitignore</code> chỉ ngăn tệp <em>chưa theo dõi</em>. Lịch sử đã chứa khoá, nên coi như đã lộ: thu hồi khoá. <code>git restore</code> chỉ huỷ thay đổi chưa commit.</p>
<p><strong>Dạng PE có thể gặp</strong> (dạng thường gặp để chuẩn bị, tôi chưa kiểm đề PE thật): cho một thư mục dự án có sẵn nhiều trang và tệp CSS, trong đó "trang About không có style" hoặc "ảnh không hiện". Bạn phải tìm nguyên nhân: đường dẫn <code>href</code>/<code>src</code> sai tầng, sai chữ hoa/thường, quên thẻ <code>&lt;link&gt;</code> hoặc đặt <code>&lt;link&gt;</code> ngoài <code>&lt;head&gt;</code>. Cách làm nhanh: mở DevTools → Network, tải lại, tìm dòng đỏ (404) và nhìn cột URL: đường dẫn trình duyệt <em>thực sự</em> đã đòi. Bẫy hay sai: sửa nhầm tệp CSS trong khi lỗi nằm ở đường dẫn.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Quy ước viết ra giấy.</strong> Nhóm nào cũng có tài liệu ngắn ghi cách đặt tên tệp, tên class, cấu trúc thư mục, quy tắc commit. Người mới đọc 15 phút là bắt kịp; không ai phải đoán.</li>
<li><strong>Thành phần hoá.</strong> Ở dự án thật, header/footer là một component (React/Next.js) hoặc partial (Thymeleaf), không bao giờ chép tay. Cách B ở Phần 5 là hình dung thu nhỏ của chuyện đó.</li>
<li><strong>Công cụ tự động.</strong> Prettier định dạng mã, ESLint/Stylelint bắt lỗi quy ước, chạy tự động trước khi commit hoặc trên CI. Máy soát 04 ở trên là phiên bản đồ chơi của ý tưởng này.</li>
<li><strong>Git theo quy trình.</strong> Không commit thẳng vào <code>main</code> khi làm nhóm: mở nhánh tính năng, đẩy lên, mở Pull Request (PR), đồng đội đọc mã (code review) rồi mới gộp. Commit nhỏ, thông điệp rõ giúp reviewer đọc nhanh.</li>
<li><strong>Tránh "cái gì cũng sửa".</strong> Khi đổi header, chỉ đổi header trong một commit riêng; đừng trộn với sửa màu nút, vì xung đột và việc hoàn tác sẽ rất khổ.</li>
</ul>
<div class="note-ct"><p><strong>Ở chính web cuongthai.com.</strong> Giao diện dùng Next.js (React), nơi phần giao diện dùng chung thường được viết một lần thành layout/component rồi mọi trang dùng lại, không chép tay. Ý tưởng "một chỗ duy nhất cho thứ dùng chung" bạn học ở Phần 5 chính là lý do component tồn tại.</p></div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"BEM là gì và vì sao dùng?"</strong> — Quy ước đặt tên class gồm Block, Element, Modifier (<code>card</code>, <code>card__title</code>, <code>card--featured</code>). Dùng vì mỗi class tự mô tả vai trò, selector phẳng nên độ ưu tiên đều nhau, tránh xung đột tên giữa các thành viên. Nhược: tên dài; có nơi chọn Tailwind hay CSS Modules.</li>
<li><strong>"Site tĩnh 10 trang, cần đổi menu thì sao?"</strong> — Không chép tay mười chỗ: dùng script ghép trang hoặc template/framework để giữ header ở một nơi; nếu bắt buộc sao chép thì có bước kiểm lệch. Nói được ưu nhược của <code>fetch()</code> include (cần server, mất menu khi không có JS).</li>
<li><strong>"Bạn dùng Git thế nào cho một dự án nhỏ?"</strong> — <code>.gitignore</code> từ đầu, commit nhỏ sau mỗi bước chạy được, thông điệp mệnh lệnh rõ nghĩa, nhánh riêng cho tính năng, xử lý được xung đột bằng cách đọc dấu <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code>; không commit bí mật, và nếu lỡ thì thu hồi khoá chứ không chỉ xoá tệp.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Lấy trang "Sự kiện" của bạn (hoặc trang bất kỳ của dự án xuyên suốt). Thêm một khối BEM mới tên <code>notice</code> với <code>notice__text</code> và biến thể <code>notice--warning</code>; viết HTML dùng đúng <code>class="notice notice--warning"</code> và CSS chỉ dùng một class mỗi rule.</li>
<li>Thêm hai tên của bạn vào mảng <code>danhSach</code> trong <code>05-bem.mjs</code>: một tên đúng, một tên cố ý sai kiểu <code>notice__text__big</code>. Chạy <code>node 05-bem.mjs</code> và kiểm kết quả khớp dự đoán.</li>
<li>Chạy <code>node 04-kiem-site.mjs</code> trên site của bạn. Sửa mọi lỗi nó báo cho tới khi in "Không có lỗi."</li>
<li>Khởi tạo Git: <code>git init -b main</code>, tạo <code>.gitignore</code>, tạo <strong>ít nhất ba commit</strong> có nghĩa (khung HTML, CSS, JS) với thông điệp mệnh lệnh.</li>
</ol>
<p><strong>Đạt khi:</strong> script 04 in <code>Không có lỗi.</code> trên site của bạn; <code>git log --oneline</code> liệt kê ít nhất 3 commit; không có tên class nào bị script 05 đánh dấu "SAI".</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">BEM (Block–Element–Modifier: khối–phần tử–biến thể)</span><span class="v">Quy ước đặt tên class: <code>block__element--modifier</code>.</span></div>
<div class="kv"><span class="k">Progressive enhancement (nâng cấp dần)</span><span class="v">HTML đủ dùng, CSS làm đẹp, JS thêm tương tác; thiếu lớp trên, lớp dưới vẫn chạy.</span></div>
<div class="kv"><span class="k">Cascade (tầng ưu tiên)</span><span class="v">Cùng độ ưu tiên thì rule viết sau thắng; thứ tự nạp tệp CSS quan trọng.</span></div>
<div class="kv"><span class="k">Partial / component (mảnh dùng lại)</span><span class="v">Một đoạn giao diện (header, footer) viết một lần, dùng ở nhiều trang.</span></div>
<div class="kv"><span class="k">Repository / repo (kho mã)</span><span class="v">Thư mục được Git theo dõi, chứa mã và toàn bộ lịch sử.</span></div>
<div class="kv"><span class="k">Commit (lần lưu)</span><span class="v">Một "ảnh chụp" các thay đổi kèm thông điệp.</span></div>
<div class="kv"><span class="k">Branch (nhánh) / merge (gộp)</span><span class="v">Dòng lịch sử song song để thử việc; gộp lại khi xong.</span></div>
<div class="kv"><span class="k">Merge conflict (xung đột gộp)</span><span class="v">Hai nhánh sửa cùng chỗ; Git đánh dấu để người quyết định.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Cấu trúc gọn: <code>index.html</code> ở gốc, tệp trong <code>css/</code>, <code>js/</code>, <code>img/</code>, tên tệp chữ thường không dấu nối bằng gạch ngang; dùng đường dẫn tương đối.</li>
<li>Tách CSS theo vai trò và nạp theo thứ tự nền → bố cục → thành phần → riêng trang, vì rule viết sau thắng khi cùng độ ưu tiên.</li>
<li>BEM: <code>block__element--modifier</code>, selector một class, modifier luôn đi kèm class gốc, tên theo ý nghĩa, class cho JS dùng tiền tố <code>js-</code>.</li>
<li>Dựng theo thứ tự HTML → CSS → JS, kiểm từng lớp; trang vẫn dùng được khi tắt JS.</li>
<li>Header/footer ở một nơi duy nhất (script ghép hoặc framework); nếu sao chép thì phải có máy soát lệch.</li>
<li>Git ngay từ đầu: <code>.gitignore</code>, commit nhỏ sau mỗi bước chạy được, nhánh cho tính năng, không commit bí mật; lỡ lộ khoá thì thu hồi khoá.</li>
</ul>

<a class="link-card" href="https://www.coursera.org/learn/web-design-project" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MOOC 5 — Web Design for Everybody Capstone</span><span class="lc-sub">Trang MOOC chính thức: đề, rubric và hạn nộp của pha viết mã nằm ở đây.</span></span>
</a>
<a class="link-card" href="https://getbem.com/introduction/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">BEM — Introduction (getbem.com)</span><span class="lc-sub">Trang giới thiệu chính thức: block, element, modifier và quy tắc đặt tên.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Pro Git — Recording Changes to the Repository</span><span class="lc-sub">Sách Git chính thức: status, add, commit, .gitignore, xem diff.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/secret-scanning/introduction/about-secret-scanning" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — About secret scanning</span><span class="lc-sub">Vì sao bí mật lỡ commit bị phát hiện và nên làm gì khi lộ khoá.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/link" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — &lt;link&gt; element</span><span class="lc-sub">Thẻ nạp CSS: thuộc tính rel, href và cách trình duyệt xử lý.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.4 — Validation, peer review, revise and submit|||5.4 — Kiểm chuẩn, chấm chéo, sửa và nộp",
      slug: "wed201c-d5-4-kiem-sua-nop",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Checklist trước khi nộp với W3C validator, WAVE, Lighthouse và responsive, cách chấm chéo và viết nhận xét hữu ích, sửa theo góp ý bằng Git, nộp và đưa vào portfolio/CV.",
      content: `
<div class="ml-en">
<span class="eyebrow">WED201c · Chapter 5 · Lesson 5.4 · MOOC 5 Capstone · session 12 · CLO5</span>
<h2>Before you submit: validate with four sets of tools, peer-review with evidence, revise on feedback under control, then submit and put it in your portfolio/CV</h2>
<p class="lead">Building the pages is not the end. In the last phase of the Capstone you must show the site is <em>to standard</em> (validation), survives the eyes of strangers (peer review), can be improved when criticised (revise) and is submitted so nothing breaks at the last minute. This lesson gives you a repeatable process: a checklist run with real tools, a way to read the rubric and write useful comments, a Git-based way to handle feedback, and a way to turn the submission into a line worth putting on a CV.</p>
<p>This part corresponds to <strong>MOOC 5 (Web Design for Everybody Capstone), the "Validation &amp; review" and "Revise &amp; submit" modules, FLM session 12, CLO5</strong>. According to the FLM session map, session 12 covers M6–M8 of MOOC 5; I could not verify the exact module names and video contents on Coursera, so treat this as the closest match. <strong>The official assignment and rubric (the grading criteria table) are on the MOOC 5 page — always treat them as the highest authority; this lesson teaches the method and does not replace the brief.</strong> Previous phase: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-3-pha-code">lesson 5.3 (coding)</a>. Next: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-5-lab">lesson 5.5 (Chapter 5 Lab + Project Milestone 5)</a>, where you apply everything to your own topic.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Validate</span><span class="lz-d">HTML, CSS, WAVE, Lighthouse, responsive — each tool catches a different kind of error.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Publish + re-check</span><span class="lz-d">Check the PUBLISHED version, not only the one on your machine.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Submit + peer review</span><span class="lz-d">Others grade your work; you grade theirs with the rubric.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Revise on feedback</span><span class="lz-d">Sort it, fix one item per commit, re-check.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Resubmit + portfolio</span><span class="lz-d">Final version with a tag, a README and a CV line.</span></div>
</div>

<h3>Part 0 — Why there is a separate phase for "checking and submitting"</h3>
<p><strong>Analogy:</strong> a restaurant before opening time. A great dish is not enough — the manager walks around: are the tables wiped, is the price board correct, is the back door locked? You are both the cook and the manager of your site: at this point you change hats from "maker" to "checker".</p>
<p><strong>Real situation.</strong> An SWP391 team demos to the lecturer. On the team's laptops everything is fine. In the classroom, on the projector, the background image does not show: the path says <code>Img/bg.png</code> while the file is <code>img/bg.png</code> (upper/lower case — explained in Part 1). Nobody noticed all week because Windows/macOS usually ignore case, while Linux servers do not. The whole team loses interface marks over one letter "I".</p>
<p><strong>What if…?</strong> Skip this phase and small errors (missing <code>alt</code>, duplicate ids, broken links) slip into the submission. The peer reviewer — a stranger who usually opens your work for a few minutes — meets the first error right away, and that bad impression leaks into the other criteria. Keep this phase and you catch errors while they are cheap, and you also learn how to catch them in other people's work.</p>
<p><strong>Why it matters for the exam.</strong> Under the course rules (FLM) you need the certificate of <em>every</em> MOOC to sit the final exam, and finishing all MOOCs before the deadline earns a 1-point Bonus. MOOC 5 is the last one and has a peer-graded part — so your result depends on other people finishing the grading. Submit early, submit clean, and do not leave it to the deadline. Full scoring rules: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d0-4-bat-dau-tai-day">lesson 0.4</a>.</p>

<h3>Part 1 — The pre-submission checklist: four tool sets, four kinds of error</h3>
<p>The most important idea in the whole lesson: <strong>no single tool catches everything</strong>. Each tool is a magnifying glass on one aspect. To be sure, use the whole kit.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 5 — Check against the rubric (human)</span><span class="lz-v">Does the site do EXACTLY what the brief asks (number of pages, components, content)? Only a person who read the brief can answer.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 — Responsive + real device (human + DevTools)</span><span class="lz-v">No horizontal scroll, readable text, tappable buttons at several widths and on a real phone.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 — Quality: Lighthouse</span><span class="lz-v">Scores and hints on performance, accessibility, best practices, SEO.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 — Accessibility: WAVE + keyboard</span><span class="lz-v">Missing alt, missing labels, low contrast, lost focus outline.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 1 — Syntax: W3C HTML + CSS Validator</span><span class="lz-v">Tags opened/closed correctly, unique ids, valid CSS properties and values.</span></div>
</div>
<p>How to use it: work <strong>from the bottom up</strong>. Syntax errors (layer 1) often cause errors in the layers above — one unclosed tag can shift the whole layout and then Lighthouse reports all sorts of things. Fix the lower layer first, run again, then go up.</p>

<h3>1a — The matrix: which tool catches which error</h3>
<p>This is the table to stick on your wall. Read the "outline: none" row first: it shows why you need several tools.</p>
<table>
<thead><tr><th>Kind of error</th><th>W3C HTML</th><th>W3C CSS</th><th>WAVE</th><th>Lighthouse</th><th>Eyes + hands</th></tr></thead>
<tbody>
<tr><td>Unclosed tags, bad nesting, duplicate id</td><td>Catches</td><td>—</td><td>—</td><td>—</td><td>Hard to see</td></tr>
<tr><td>Missing <code>alt</code> attribute</td><td>Catches</td><td>—</td><td>Catches</td><td>Catches</td><td>Visible if images are off</td></tr>
<tr><td>Poor <code>alt</code> content ("img123.jpg")</td><td>No</td><td>—</td><td>May warn</td><td>No</td><td>You must read it</td></tr>
<tr><td>Light grey text on white (low contrast)</td><td>No</td><td>No</td><td>Catches</td><td>Catches</td><td>Hard with good eyes</td></tr>
<tr><td><code>outline: none</code> removes the focus ring</td><td>No</td><td>No (it is valid!)</td><td>No</td><td>Not reliably</td><td>Caught by the Tab key</td></tr>
<tr><td>Missing meta viewport</td><td>No</td><td>—</td><td>No</td><td>May mention</td><td>Device mode</td></tr>
<tr><td>Broken links, wrong upper/lower case</td><td>No</td><td>No</td><td>No</td><td>No</td><td>Click; Network 404</td></tr>
<tr><td>Missing <code>}</code> in CSS</td><td>—</td><td>May report</td><td>—</td><td>—</td><td>Rules "stop working"</td></tr>
<tr><td>Horizontal scroll on a phone</td><td>No</td><td>No</td><td>No</td><td>No</td><td>Device mode + real phone</td></tr>
<tr><td>Not doing what the brief asks</td><td>No</td><td>No</td><td>No</td><td>No</td><td>Check the rubric</td></tr>
</tbody>
</table>
<p>(A "—" means the tool does not look at that aspect. "May" means it depends on the tool version; read the real report on your machine.)</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "A green validator means a good page".</strong> "No errors" only says the <em>syntax is correct</em>. A page can be 100% valid and still miss the viewport, have hard-to-read text, buttons unusable by keyboard and broken links. Conversely, some validator warnings can be ignored if you understand why. Treat the validator as the ticket gate, not as a quality grade.</p></div>

<h3>1b — A mini-checker: write your own "static checker" to see what tools can catch</h3>
<p>You are a Node.js person, so get used to this idea: companies run automatic checks every time code is pushed (see "How it's done at a company"). Below is a small checker (a little over 100 lines) that reads every <code>.html</code> file in a folder and reports 13 rules that commonly lose marks. It does <strong>not replace</strong> the validator or WAVE — it is a map to help you understand each kind of error, and it catches two things none of the tools in the table above catch: files/links that do not exist and wrong upper/lower case.</p>
<p>First the rules (each code R01…R13 is a question "does the page lack this?"), and the function that checks a file name with exact case:</p>
<pre><code class="language-javascript">export const LUAT = {
  R01: 'thiếu &lt;!DOCTYPE html&gt;',
  R02: '&lt;html&gt; thiếu thuộc tính lang',
  R03: 'thiếu &lt;title&gt; hoặc &lt;title&gt; rỗng',
  R04: 'thiếu &lt;meta name="viewport"&gt;',
  R05: '&lt;img&gt; thiếu alt',
  R06: 'id bị trùng',
  R07: 'số thẻ &lt;h1&gt; không bằng 1',
  R08: 'nhảy cấp tiêu đề (vd h1 -&gt; h3)',
  R09: 'ô nhập không có &lt;label&gt; khớp',
  R10: 'liên kết/tệp cục bộ không tồn tại (kể cả sai HOA/thường)',
  R11: 'liên kết giữ chỗ href="#" hoặc chữ "click here"',
  R12: 'còn chữ giữ chỗ lorem ipsum',
  R13: 'số thẻ &lt;main&gt; không bằng 1',
};

const dongTai = (txt, pos) =&gt; txt.slice(0, pos).split('&#92;n').length;

// Check that a path exists with EXACTLY the same upper/lower case (Windows/macOS usually ignore case, Linux servers do not).
export function tonTaiDungHoa(goc, duongTuongDoi) {
  const parts = duongTuongDoi.split('/').filter((p) =&gt; p &amp;&amp; p !== '.');
  let cur = goc;
  for (const p of parts) {
    if (p === '..') { cur = dirname(cur); continue; }
    if (!existsSync(cur) || !statSync(cur).isDirectory()) return false;
    if (!readdirSync(cur).includes(p)) return false;
    cur = join(cur, p);
  }
  return existsSync(cur);
}</code></pre>
<p>Read <code>tonTaiDungHoa</code> closely: it does <em>not</em> call <code>existsSync</code> on the whole path, because on Windows/macOS <code>existsSync("img/Logo.svg")</code> returns <code>true</code> even when the real file is <code>logo.svg</code>. This function walks the path one segment at a time and compares with the real listing from <code>readdirSync</code> — the only way to imitate a Linux server on your own machine.</p>
<p>The core: walk the tags and collect errors. This part checks <code>&lt;img&gt;</code> without <code>alt</code>, duplicate ids, heading-level jumps, inputs without labels, and broken links:</p>
<pre><code class="language-javascript">  for (const m of khongComment.matchAll(/&lt;([a-zA-Z][a-zA-Z0-9]*)&#92;b([^&gt;]*)&gt;/g)) {
    const ten = m[1].toLowerCase(), a = attrs(m[2]);
    if (a.id !== undefined) { if (ids.has(a.id)) them('R06', m.index, &#96;id="&#36;{a.id}" (đã dùng ở dòng &#36;{ids.get(a.id)})&#96;); else ids.set(a.id, dongTai(txt, m.index)); }
    if (ten === 'img' &amp;&amp; !('alt' in a)) them('R05', m.index, &#96;&lt;img src="&#36;{a.src ?? ''}"&gt;&#96;);
    if (ten === 'h1') soH1++;
    if (ten === 'main') soMain++;
    if (/^h[1-6]$/.test(ten)) {
      const c = Number(ten[1]), truoc = mucTieuDe.at(-1);
      if (truoc &amp;&amp; c &gt; truoc + 1) them('R08', m.index, &#96;h&#36;{truoc} -&gt; h&#36;{c}&#96;);
      mucTieuDe.push(c);
    }
    if (ten === 'input' &amp;&amp; !['hidden', 'submit', 'button', 'reset', 'image'].includes((a.type ?? 'text').toLowerCase())) {
      if (!a.id || !nhan.has(a.id)) them('R09', m.index, &#96;&lt;input name="&#36;{a.name ?? ''}"&gt; không có label for="&#36;{a.id ?? '...'}"&#96;);
    }
    if (ten === 'textarea' || ten === 'select') { if (!a.id || !nhan.has(a.id)) them('R09', m.index, &#96;&lt;&#36;{ten} name="&#36;{a.name ?? ''}"&gt;&#96;); }
    const dich = ten === 'a' || ten === 'link' ? a.href : (ten === 'img' || ten === 'script') ? a.src : undefined;
    if (dich !== undefined) {
      if (ten === 'a' &amp;&amp; dich === '#') them('R11', m.index, 'href="#"');
      else if (!/^(https?:|mailto:|tel:|#|data:|&#92;/&#92;/)/i.test(dich) &amp;&amp; dich !== '') {
        const sach = dich.split('#')[0].split('?')[0];
        if (sach &amp;&amp; !tonTaiDungHoa(thuMucTrang, decodeURI(sach))) them('R10', m.index, &#96;"&#36;{dich}" không có trong thư mục&#96;);
      }
    }
  }</code></pre>
<p>Now run it on the <strong>broken version</strong> (<code>site-loi</code>: a two-page cafe site that I deliberately broke in 18 places) and then on the <strong>fixed version</strong> (<code>site-sua</code>). The full code of the broken site is in "Step-by-step run" below; the full code of the fixed version and of the scripts is in the "Appendix — full code" near the end.</p>
<pre><code class="language-bash">node 10-kiem-site.mjs site-loi</code></pre>
<div class="out">== index.html  (14 lỗi)
  dòng  1  R01  thiếu &lt;!DOCTYPE html&gt;
  dòng  1  R02  &lt;html&gt; thiếu thuộc tính lang
  dòng  1  R04  thiếu &lt;meta name="viewport"&gt;
  dòng  1  R07  số thẻ &lt;h1&gt; không bằng 1 — có 2 thẻ &lt;h1&gt;
  dòng  1  R13  số thẻ &lt;main&gt; không bằng 1 — có 0 thẻ &lt;main&gt;
  dòng  6  R10  liên kết/tệp cục bộ không tồn tại (kể cả sai HOA/thường) — "js/app.js" không có trong thư mục
  dòng 10  R10  liên kết/tệp cục bộ không tồn tại (kể cả sai HOA/thường) — "img/Logo.svg" không có trong thư mục
  dòng 12  R10  liên kết/tệp cục bộ không tồn tại (kể cả sai HOA/thường) — "lien-he.htm" không có trong thư mục
  dòng 13  R11  liên kết giữ chỗ href="#" hoặc chữ "click here" — href="#"
  dòng 17  R05  &lt;img&gt; thiếu alt — &lt;img src="img/cafe.svg"&gt;
  dòng 18  R08  nhảy cấp tiêu đề (vd h1 -&gt; h3) — h1 -&gt; h3
  dòng 23  R06  id bị trùng — id="menu" (đã dùng ở dòng 18)
  dòng 24  R12  còn chữ giữ chỗ lorem ipsum
  dòng 25  R11  liên kết giữ chỗ href="#" hoặc chữ "click here" — chữ liên kết "click here"
== lien-he.html  (4 lỗi)
  dòng  1  R03  thiếu &lt;title&gt; hoặc &lt;title&gt; rỗng
  dòng 13  R09  ô nhập không có &lt;label&gt; khớp — &lt;input name="name"&gt; không có label for="name"
  dòng 14  R09  ô nhập không có &lt;label&gt; khớp — &lt;input name="email"&gt; không có label for="..."
  dòng 15  R09  ô nhập không có &lt;label&gt; khớp — &lt;textarea name="msg"&gt;
TỔNG: 18 lỗi  [R01×1 R02×1 R03×1 R04×1 R05×1 R06×1 R07×1 R08×1 R09×3 R10×3 R11×2 R12×1 R13×1]</div>
<pre><code class="language-bash">node 10-kiem-site.mjs site-sua</code></pre>
<div class="out">== index.html  (0 lỗi)
== lien-he.html  (0 lỗi)
TỔNG: 0 lỗi</div>
<p>Look closely at the two <code>R10</code> lines in <code>index.html</code>: <code>img/Logo.svg</code> and <code>lien-he.htm</code>. On your machine the page may still <em>show the logo</em> (if the OS ignores case) — the eye sees no error, only comparing the real names does. And <code>lien-he.htm</code> is missing an <code>l</code> at the end, so clicking it gives a 404.</p>

<h3>1c — W3C HTML Validator: use it right and read it right</h3>
<p>The basics (what the validator is, reading one message) you learned in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">lesson 1.8</a>. Here is the part specific to the submission phase.</p>
<ol>
<li><strong>Three ways to give it your code</strong> (labels vary slightly by version): enter the page <em>address</em> (URI); <em>upload a file</em>; or <em>paste the code</em> (direct input / text input). Before the site is online, paste. Once it is online, use the address — that checks exactly what the reviewer will see.</li>
<li><strong>Check EVERY page, not only <code>index.html</code>.</strong> Validating only the home page of a multi-page site is the most common submitter error.</li>
<li><strong>Three kinds of message:</strong> <em>Error</em> (must fix), <em>Warning</em> (read and decide), <em>Info</em>. A clean page shows: <code>Document checking completed. No errors or warnings to show.</code></li>
<li><strong>Fix the first error first, then re-check.</strong> One missing tag can produce a chain of later errors (the validator misreads the rest). Fix the first one and often a dozen disappear.</li>
<li><strong>JavaScript-built pages:</strong> the validator reads the source the server sends and does <em>not</em> run JS. HTML created by <code>innerHTML</code> is not checked — review that part yourself.</li>
</ol>
<p>Six classic messages in student work (the real wording may differ a little; it uses curly quotes):</p>
<table>
<thead><tr><th>Message (approximate)</th><th>What it means</th><th>How to fix</th></tr></thead>
<tbody>
<tr><td><code>Start tag seen without seeing a doctype first. Expected &lt;!DOCTYPE html&gt;.</code></td><td>The document-type declaration at the top is missing</td><td>Add <code>&lt;!DOCTYPE html&gt;</code> as the very first line</td></tr>
<tr><td><code>Consider adding a lang attribute to the html start tag…</code> (Warning)</td><td>The page language is not declared</td><td><code>&lt;html lang="en"&gt;</code> (or <code>vi</code>)</td></tr>
<tr><td><code>An img element must have an alt attribute, except under certain conditions.</code></td><td>Image without <code>alt</code></td><td>Add a descriptive <code>alt</code>; use <code>alt=""</code> for decorative images</td></tr>
<tr><td><code>Duplicate ID menu.</code></td><td>Two elements share an <code>id</code></td><td>Rename so each <code>id</code> appears only once per page</td></tr>
<tr><td><code>Element head is missing a required instance of child element title.</code></td><td>No <code>&lt;title&gt;</code> tag</td><td>Add a distinct <code>&lt;title&gt;</code> to every page</td></tr>
<tr><td><code>Stray end tag div.</code> / <code>Element div not allowed as child of element ul…</code></td><td>Extra closing tag / wrongly nested</td><td>Recount open–close pairs; inside <code>ul</code> put only <code>li</code></td></tr>
</tbody>
</table>
<p>Note the other direction: for our <code>site-loi</code> the validator does <strong>not</strong> report a missing viewport, does not report the broken <code>lien-he.htm</code> link, and does not report two <code>&lt;h1&gt;</code> tags. That is why the matrix in 1a needs the other columns. (To check broken links on a published site, W3C has a separate tool called the Link Checker.)</p>

<h3>1d — W3C CSS Validator: three surprises</h3>
<p>The tool at <code>jigsaw.w3.org/css-validator</code> also accepts an address, an upload or pasted code. Three things to know:</p>
<ul>
<li><strong>It only checks syntax and valid values</strong>: a misspelt property (<code>colour</code> instead of <code>color</code>), wrong values, missing punctuation. It <em>does not know</em> that the focus ring was removed or that text lacks contrast: <code>outline: none</code> is 100% valid syntax.</li>
<li><strong>Warning ≠ Error.</strong> Warnings (for example about <code>-webkit-</code> prefixes) do not break the page. Errors need fixing.</li>
<li><strong>It may wrongly flag very new syntax</strong> (nested CSS, <code>:has()</code>…) because the tool updates more slowly than browsers. For a Capstone submission, avoid very new features so you do not lose marks unfairly; if you do use them, verify on MDN and note it in the README.</li>
</ul>
<p>Because the CSS validator may stay quiet about a missing <code>}</code>, check it yourself too. The mini CSS checker below counts braces with a stack — every <code>{</code> is pushed, every <code>}</code> pops — and warns about a few bad habits:</p>
<pre><code class="language-javascript">export function kiemCss(css) {
  const bo = css.replace(/&#92;/&#92;*[&#92;s&#92;S]*?&#92;*&#92;//g, (m) =&gt; m.replace(/[^&#92;n]/g, ' ')); // strip comments, keep line numbers
  const vanDe = [];
  const ngan = []; // stack of open { signs: {dong, selector}
  let dong = 1, dau = 0;
  for (let i = 0; i &lt; bo.length; i++) {
    const c = bo[i];
    if (c === '&#92;n') dong++;
    if (c === '{') { ngan.push({ dong, sel: bo.slice(dau, i).trim().split('&#92;n').pop().trim() }); dau = i + 1; }
    else if (c === '}') { if (!ngan.length) vanDe.push({ dong, ma: 'C01', ghi: 'có "}" thừa, không có "{" tương ứng' }); else ngan.pop(); dau = i + 1; }
    else if (c === ';') dau = i + 1;
  }
  for (const m of ngan) vanDe.push({ dong: m.dong, ma: 'C01', ghi: &#96;khối "&#36;{m.sel} {" mở ở đây nhưng không bao giờ đóng — các luật sau nó bị nuốt/hiểu sai&#96; });
  const dongCuaViTri = (pos) =&gt; bo.slice(0, pos).split('&#92;n').length;
  for (const m of bo.matchAll(/outline&#92;s*:&#92;s*(none|0)&#92;b/g)) vanDe.push({ dong: dongCuaViTri(m.index), ma: 'C02', ghi: 'xoá viền focus (outline) — người dùng bàn phím mất dấu vị trí; nếu xoá phải thay bằng :focus-visible' });
  for (const m of bo.matchAll(/!important/g)) vanDe.push({ dong: dongCuaViTri(m.index), ma: 'C03', ghi: '!important — ép thắng cascade, rất khó sửa về sau' });
  for (const m of bo.matchAll(/(^|[;{&#92;s])width&#92;s*:&#92;s*(&#92;d+)px/g)) if (Number(m[2]) &gt;= 600) vanDe.push({ dong: dongCuaViTri(m.index), ma: 'C04', ghi: &#96;width: &#36;{m[2]}px cố định — màn hình hẹp sẽ bị cuộn ngang; dùng max-width hoặc %&#96; });
  return vanDe.sort((a, b) =&gt; a.dong - b.dong);</code></pre>
<pre><code class="language-bash">node 12-kiem-css.mjs site-loi/css/style.css</code></pre>
<div class="out">site-loi/css/style.css: 6 vấn đề
  dòng  3  C02  xoá viền focus (outline) — người dùng bàn phím mất dấu vị trí; nếu xoá phải thay bằng :focus-visible
  dòng  4  C03  !important — ép thắng cascade, rất khó sửa về sau
  dòng  5  C04  width: 720px cố định — màn hình hẹp sẽ bị cuộn ngang; dùng max-width hoặc %
  dòng  6  C03  !important — ép thắng cascade, rất khó sửa về sau
  dòng  7  C01  khối ".hero {" mở ở đây nhưng không bao giờ đóng — các luật sau nó bị nuốt/hiểu sai
  dòng  9  C03  !important — ép thắng cascade, rất khó sửa về sau</div>
<pre><code class="language-bash">node 12-kiem-css.mjs site-sua/css/style.css</code></pre>
<div class="out">site-sua/css/style.css: 0 vấn đề</div>
<p>The <code>C01</code> line is the most harmful. The <code>.hero {</code> block is never closed, so the browser reads the rules after it (<code>.card</code>, and also <code>@media (max-width: 600px)</code>) <em>as if they were inside</em> <code>.hero</code>: the rule that shrinks the table stops working, and nothing is shown in red. (Other browsers or older versions may treat the "swallowed" part differently; the conclusion is the same: never leave braces unbalanced.)</p>
<p><strong>Careful: <code>site-loi</code> has a second fault, independent of the <code>}</code> — no meta viewport.</strong> Without that tag a phone browser (and device mode) pretends the screen is about 980px wide, lays the page out at that width and then <em>zooms it out</em> to fit. Then <code>@media (max-width: 600px)</code> does not match whether the braces are complete or not, and the 720px table causes no sideways scroll because 720 &lt; 980 — you only see tiny text. Desktop browsers ignore the viewport tag: the layout width is simply the window width.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gate 1</span><span class="lz-t">Meta viewport present?</span><span class="lz-d">On a phone: without it the layout is ~980px and a narrow <code>@media</code> never matches.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 2</span><span class="lz-t">CSS braces balanced?</span><span class="lz-d">A missing <code>}</code> swallows <code>@media</code> into <code>.hero</code>; the table stays 720px.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 3</span><span class="lz-t">Anything else too wide?</span><span class="lz-d">The 640px image without <code>max-width: 100%</code> still makes the page scroll sideways by itself.</span></div>
</div>
<p>I measured this with headless Chrome, patching one more thing each time into a copy of <code>site-loi</code>. The output headers are in Vietnamese: "bố cục" is the width the browser uses for layout; "@media" says whether the condition <code>max-width: 600px</code> matches (matching does not guarantee the rule inside is applied); "bảng" is the real table width (px); "cuộn ngang" is horizontal scroll; "table/img tràn" lists which of the two overflow; "có" = yes, "không" = no. The first block emulates a 375px phone, the second a 500px desktop window with device mode off:</p>
<div class="out">--- Giả lập điện thoại, màn 375px
Bản trang                           bố cục  @media    bảng  cuộn ngang   table/img tràn
site-loi (thiếu cả hai)                980   không     720     không   -
site-loi + viewport                    375      có     720        có   img,table
site-loi + dấu }                       980   không     720     không   -
site-loi + viewport + dấu }            375      có     359        có   img
site-sua                               375      có     359     không   -
--- Cửa sổ desktop hẹp 500px (tắt device mode)
Bản trang                           bố cục  @media    bảng  cuộn ngang   table/img tràn
site-loi (thiếu cả hai)                500      có     720        có   img,table
site-loi + viewport                    500      có     720        có   img,table
site-loi + dấu }                       500      có     484        có   img
site-loi + viewport + dấu }            500      có     484        có   img
site-sua                               500      có     484     không   -</div>
<p>Read three things: (1) in phone emulation without a viewport, patching the <code>}</code> or not makes no difference; (2) with a viewport (or a narrow desktop window) <code>@media</code> matches, but the table shrinks only once the <code>}</code> is there; (3) after patching both, the <em>image</em> still causes sideways scroll — only <code>site-sua</code>, which also has <code>img { max-width: 100%; height: auto; }</code>, is free of it.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Fixing CSS for the validator by deleting rules.</strong> Seeing the validator red, some people delete the flagged line without understanding what it does, and the design silently breaks. The right way: read the line and message, reopen exactly that spot in the browser (DevTools → Elements → Styles) to see whether the rule is in use, then fix.</p></div>

<h3>1e — WAVE and the keyboard: seeing accessibility</h3>
<p><strong>WAVE</strong> (Web Accessibility Evaluation Tool, from WebAIM) draws small icons <em>over your own page</em>: red for errors, yellow for alerts, green for good features, blue for structure. Use the browser extension to check pages not yet online; to open a file on your computer (a <code>file://</code> address) you usually need to enable "Allow access to file URLs" in the browser's extension settings. How to read the report:</p>
<ol>
<li><strong>Errors (red)</strong> — nearly certain mistakes: image without alt ("Missing alternative text"), form field without a label ("Missing form label"), empty link ("Empty link").</li>
<li><strong>Contrast Errors</strong> — text without enough contrast. Fix by choosing a darker colour; the formula is in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-5-thu-nghiem-kiem-tra">lesson 4.5</a> (threshold 4.5:1 for normal text, 3:1 for large text).</li>
<li><strong>Alerts (yellow)</strong> — "might be wrong", a person must decide: skipped heading level ("Skipped heading level"), redundant links, suspicious alt. Read each one; do not fix blindly and do not ignore.</li>
<li><strong>Features / Structural / ARIA</strong> — show what is <em>already right</em> (alt present, labels attached, <code>main</code> and <code>nav</code> landmarks) so you can check the structure is what you think it is.</li>
</ol>
<p>(Labels may change a little between versions; the meaning stays.) WAVE is an automatic tool, so it catches only <em>part</em> of the accessibility problems: it does not know whether your alt is "good" or whether the Tab order makes sense. The rest is the job of the <strong>keyboard test</strong> — put the mouse away and use only:</p>
<ul>
<li><code>Tab</code> to go to the next element, <code>Shift</code>+<code>Tab</code> to go back, <code>Enter</code>/<code>Space</code> to activate a button.</li>
<li>Ask three questions: (1) can I reach <em>every</em> link/button/input? (2) can I always <em>see</em> where I am (the focus ring)? (3) does the order match the top-to-bottom reading order?</li>
</ul>
<p>In <code>site-loi</code>, the rule <code>.top a:focus { outline: none; }</code> makes the focus ring vanish: you press Tab, the cursor "moves" but the eye sees nothing. The CSS checker reports <code>C02</code>; WAVE and the CSS validator do not. The fixed version uses <code>:focus-visible</code> with a clear blue outline.</p>
<p>Two more cheap but effective WCAG tests (the W3C web accessibility guidelines): <strong>zoom text to 200%</strong> (Ctrl/Cmd and the + key, or change the font size in settings) to see if text stays readable and unobscured; and <strong>"reflow" — zoom in a lot</strong> in a narrow window to see whether content wraps neatly instead of forcing sideways scrolling (WCAG 2.1 criterion 1.4.10 says content must fit a width of about 320 CSS px without two-direction scrolling).</p>

<h3>1f — Lighthouse: read it to act, not to show off a score</h3>
<p>How to run it in detail (Mobile/Desktop, the four groups Performance/Accessibility/Best Practices/SEO, how caching interferes) is in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-5-thu-nghiem-kiem-tra">lesson 4.5</a>. For the submission phase, remember four things:</p>
<ul>
<li><strong>Run it in an Incognito window</strong> so your extensions do not interfere with the measurements. Run it on a page served over <code>http://</code> (Live Server or GitHub Pages), not <code>file://</code>.</li>
<li><strong>Scores vary between runs</strong> because of machine load, network and cache. Run a few times, look at the <em>trend</em> and at the <em>list of failed audits</em> — that is the valuable part.</li>
<li><strong>Do not chase 100.</strong> The goal is to fix items that matter to users and to the rubric: images without alt, form labels, contrast, document title, viewport, oversized images. A pretty score with a site that misses the brief means nothing.</li>
<li><strong>Lighthouse does not replace a person</strong> — it runs a set of automatic checks; "100 = everyone can use it" does not exist.</li>
</ul>
<p>On <code>site-loi</code> you will see audits such as "Image elements do not have [alt] attributes", "Form elements do not have associated labels", "Background and foreground colors do not have a sufficient contrast ratio", "Links do not have descriptive text" (because of the "click here" text). The English titles may change by version; use them as search keywords — click "Learn more" in the report to read how to fix.</p>

<h3>1g — Responsive: three tests your eyes cannot replace</h3>
<ol>
<li><strong>DevTools device mode</strong> (<code>Ctrl</code>+<code>Shift</code>+<code>M</code> or <code>Cmd</code>+<code>Shift</code>+<code>M</code>): try a few representative widths — for example 320, 375, 768, 1024 and 1280 px — and rotate. (These numbers are only suggested test points; real device widths vary a lot.) At each one ask: horizontal scroll? text too small? buttons big enough to tap? <strong>Check the meta viewport first:</strong> without it, at phone sizes device mode lays the page out about 980px wide and zooms out, so the test will not reveal narrow <code>@media</code> or sideways-scroll problems (Part 1d).</li>
<li><strong>Find the "culprit"</strong> with one command in the Console tab: paste the snippet below; it prints the elements wider than the viewport. You will use this technique at work too.</li>
<li><strong>A real phone</strong> (remember simulation ≠ real device from lesson 4.5): open the <em>published</em> version over 4G, not home Wi-Fi; watch for the on-screen keyboard hiding inputs and for button tap areas.</li>
</ol>
<pre><code class="language-javascript">// Paste into the Console: list elements wider than the viewport (a common cause of sideways scroll)
const rong = document.documentElement.clientWidth;
[...document.querySelectorAll('body *')]
  .filter((e) =&gt; e.getBoundingClientRect().right &gt; rong + 1)
  .forEach((e) =&gt; console.log(Math.round(e.getBoundingClientRect().right), e.tagName.toLowerCase() + (e.className ? '.' + e.className : '')));</code></pre>
<p>The result depends on the page and the current width. On <code>site-loi</code>, <strong>turn device mode off and narrow the desktop window</strong> below 600px: the list contains <code>img</code> (the 640px image) and <code>table</code> (plus the table's child elements), because <code>width: 720px</code> does not shrink due to the missing <code>}</code>. If you use device mode while the page has no meta viewport, <code>table</code> does <em>not</em> appear because the viewport is counted as about 980px. On <code>site-sua</code> nothing overflows.</p>

<h3>1h — Links, files, console and the published version</h3>
<ul>
<li><strong>Console without red text, Network without 404.</strong> Open DevTools (F12) and reload: the Console tab lists JS errors; the Network tab lists every file with its status code. A red 404 line means a file you reference is missing on the server (usually a wrong name or wrong case).</li>
<li><strong>Upper/lower case in file names.</strong> Windows/macOS usually treat <code>Logo.svg</code> and <code>logo.svg</code> as the same; Linux servers (where GitHub Pages runs) treat them as two files. Prevention rule: <em>all file names lowercase, no spaces, no Vietnamese accents</em> (repeated from <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-3-pha-code">lesson 5.3</a>).</li>
<li><strong>No placeholder text left:</strong> "Lorem ipsum", sample images, <code>href="#"</code> links that go nowhere, fake emails. A reviewer who sees them deducts for "completeness".</li>
<li><strong>Check the PUBLISHED version.</strong> Publish to GitHub Pages (or the static host you used in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">lesson 1.8</a>), wait for the page to update, then check <em>using the real address</em>: incognito window, phone, and ask someone else to open it. The reason and a real incident are in "The bad-actor corner and real incidents".</li>
</ul>

<h3>1i — The full checklist, to print and stick next to your screen</h3>
<p>Every line has a "Done when" — a <em>verifiable</em> criterion, avoiding "probably fine". There is also a self-ticking page (<code>50-checklist.html</code>, code in the Appendix) that remembers your state in the browser.</p>
<table>
<thead><tr><th>#</th><th>Task</th><th>Tool</th><th>Done when</th></tr></thead>
<tbody>
<tr><td>1</td><td>Valid HTML, every page</td><td>W3C HTML Validator</td><td>Each page shows "No errors or warnings" (or warnings read and justified)</td></tr>
<tr><td>2</td><td>Valid CSS</td><td>W3C CSS Validator</td><td>No Errors left; braces balanced</td></tr>
<tr><td>3</td><td>Automatic accessibility</td><td>WAVE</td><td>0 Errors and 0 Contrast Errors; each Alert reviewed</td></tr>
<tr><td>4</td><td>Keyboard</td><td>Tab key</td><td>Every control reachable; focus ring always visible</td></tr>
<tr><td>5</td><td>Quality</td><td>Lighthouse (incognito)</td><td>Each failed audit read; those tied to the rubric fixed</td></tr>
<tr><td>6</td><td>Responsive</td><td>Device mode + Console</td><td>No horizontal scroll at the tested widths; buttons tappable</td></tr>
<tr><td>7</td><td>File loading errors</td><td>Console + Network</td><td>No red text, no 404 lines</td></tr>
<tr><td>8</td><td>Internal links</td><td>Click by hand or the mini-checker</td><td>Every link reaches the right page; case matches</td></tr>
<tr><td>9</td><td>Match the rubric</td><td>Read the brief + site</td><td>Every rubric line has "evidence" on your site</td></tr>
<tr><td>10</td><td>Published version</td><td>Incognito + phone + another person</td><td>Opens from a device that never opened the site</td></tr>
</tbody>
</table>
<div class="callout ok"><p><strong>Scheduling tip:</strong> run the checklist <em>one day before</em> you plan to submit, so there is time to fix. Submitting at the last minute is the surest way to meet a "cannot open" error with no chance to rescue it.</p></div>

<h3>Part 2 — Peer review on Coursera</h3>
<p><strong>Analogy:</strong> an art-school drawing test where classmates grade each other with a printed scale. You have a double role: you are both the <em>person being graded</em> and the <em>examiner</em>. Both teach a lot — seeing other people's mistakes is the fastest way to see your own.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Submit</span><span class="lz-d">Site address + a description as the brief asks.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Grade others</span><span class="lz-d">The system gives you other learners' work.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Receive score + comments</span><span class="lz-d">Other people grade your work.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Read, sort, fix</span><span class="lz-d">Part 3 of this lesson.</span></div>
</div>
<p>The procedural details (how many pieces of work you must grade, deadlines, whether you can resubmit, how the final score is computed) <strong>are set by each assignment and Coursera may change them</strong> — always read the assignment page and Coursera's Help Center. This lesson teaches the more stable part: how to <em>grade</em> and how to <em>write feedback</em> well.</p>

<h3>2a — Read the rubric first, the work second</h3>
<p>A <strong>rubric</strong> (grading criteria table) is the contract between submitter and reviewer: each row is a criterion, each criterion has clearly described levels. The correct grading routine:</p>
<ol>
<li><strong>Read the rubric and the brief before opening anyone's work.</strong> If you open the work first, the "overall impression" steers you.</li>
<li><strong>Open the work like a real user</strong>, then use the same kit as in Part 1: paste the address into the validator, open WAVE, press Tab, narrow the window.</li>
<li><strong>Grade each criterion separately.</strong> A pretty page does not mean a high score on "accessibility". One criterion's score must not drag another's (the "halo effect").</li>
<li><strong>Record evidence for the level you pick</strong>: page name, element, tool message. A comment with evidence is something the receiver can fix.</li>
<li><strong>Grade by the rubric, not by taste</strong>: not liking purple is no reason to deduct if the rubric has no such criterion.</li>
</ol>
<p>Why do scores differ between reviewers, and what does careful rubric reading fix? The model below (a classroom <em>toy model</em>, not Coursera's formula) has three reviewers grade the same work; two open every page and use tools, one only glances at the home page:</p>
<pre><code class="language-javascript">// Sample class rubric: each criterion is scored 0..4.
const RUBRIC = ['Cấu trúc HTML', 'Giao diện CSS', 'Responsive', 'Tương tác JS', 'Trợ năng + kiểm chuẩn'];
// Three reviewers grade the SAME work. The "hasty" one only glances at the home page; the "careful" ones open every page and use DevTools.
const CHAM = {
  'Bạn kỹ 1': [4, 3, 3, 3, 2],
  'Bạn kỹ 2': [4, 3, 3, 2, 2],
  'Bạn vội ': [4, 4, 4, 0, 4],
};
const tb = (a) =&gt; a.reduce((s, x) =&gt; s + x, 0) / a.length;
const trungVi = (a) =&gt; { const b = [...a].sort((x, y) =&gt; x - y), m = b.length &gt;&gt; 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };</code></pre>
<div class="out">Tiêu chí                  Bạn kỹ 1  Bạn kỹ 2  Bạn vội    TB  Trung vị  Lệch
Cấu trúc HTML                    4         4         4   4.00        4     0
Giao diện CSS                    3         3         4   3.33        3     1
Responsive                       3         3         4   3.33        3     1
Tương tác JS                     3         2         0   1.67        2     3  &lt;- lệch nhiều: đọc lại rubric + xem bằng chứng
Trợ năng + kiểm chuẩn            2         2         4   2.67        2     2  &lt;- lệch nhiều: đọc lại rubric + xem bằng chứng
------------------------------------------------------------
Bạn kỹ 1 cho tổng 15/20
Bạn kỹ 2 cho tổng 14/20
Bạn vội cho tổng 16/20
Trung bình 15.00/20, trung vị 15/20
Nhận xét: "Bạn vội" cho JS 0 điểm (chưa mở trang có JS) và cho Trợ năng 4 điểm (chưa chạy công cụ) — hai chỗ lệch nhất.</div>
<p>Reading the result: on "HTML structure" all three agree (spread 0). On "JS interaction" and "Accessibility + validation" the spread is 2 or more — usually because someone <em>did not check</em>, not because opinions differ. Two lessons: (1) <strong>scores are only fair when reviewers grade carefully</strong> — your careful grading is fairness to your classmate, and you need others to do the same for you; (2) when you submit, make your work easy to verify by writing "how to check: open page X, click Y" in the description — reviewers are then less likely to miss your interactive parts. With several reviewers the median (the middle value) is less pulled by one very high or very low score than the average; how Coursera actually combines scores is in the Help Center.</p>

<h3>2b — Writing useful feedback: the four-part "Praise – Point – Propose – Purpose" frame</h3>
<p>The best feedback is feedback the receiver can <em>act on immediately</em>. A four-part formula (named here to be easy to remember):</p>
<table>
<thead><tr><th>Part</th><th>Question to ask yourself</th><th>English sentence pattern (with Vietnamese meaning)</th></tr></thead>
<tbody>
<tr><td>Specific praise</td><td>What is genuinely done well?</td><td><em>The navigation bar is clear and works on my phone.</em> (Thanh điều hướng rõ ràng và dùng được trên điện thoại của tôi.)</td></tr>
<tr><td>Point to the spot</td><td>WHERE? which page, which element?</td><td><em>On the Contact page, the form fields have no visible labels.</em> (Ở trang Liên hệ, các ô nhập không có nhãn nhìn thấy được.)</td></tr>
<tr><td>Propose a fix</td><td>How should it be fixed?</td><td><em>Consider adding a label above each field.</em> (Hãy cân nhắc thêm nhãn phía trên mỗi ô.)</td></tr>
<tr><td>Purpose</td><td>Why does it matter?</td><td><em>…so users know what to type.</em> / <em>…because screen readers need it.</em> (…để người dùng biết nhập gì / vì trình đọc màn hình cần nó.)</td></tr>
</tbody>
</table>
<p>Useful phrases when writing in English (if English is hard for you, reuse these frames and only change the details): <em>I noticed that…</em>, <em>One thing that could be improved is…</em>, <em>It might help to…</em>, <em>For example,…</em>, <em>This works well because…</em>. Be gentle but not vague: <em>"I think you should change everything"</em> sounds friendly but helps nobody.</p>
<p>The toy "comment grader" below checks six sample comments against those four parts (it guesses from keywords, so it only illustrates the frame — a real reader is the real judge):</p>
<pre><code class="language-javascript">const RE = {
  khen: /&#92;b(good|great|nice|clear|clean|works?|well|consistent|readable|easy|love)&#92;b/i,
  cho: /&#92;b(page|header|footer|nav(igation)?|menu|button|form|hero|image|photo|section|heading|h[1-6]|line|css|layout|colou?rs?|font|link|alt)&#92;b|&#92;.html|&#92;.css/i,
  sua: /&#92;b(try|consider|could|would|should|please|add|change|use|replace|increase|reduce|move|make)&#92;b/i,
  lyDo: /&#92;b(because|so that|so|since|which)&#92;b/i,
  che: /&#92;b(ugly|boring|bad|terrible|stupid|hate)&#92;b/i,
};
export function cham(s) {
  const tu = s.trim().split(/&#92;s+/).length;
  const co = { khen: RE.khen.test(s), cho: RE.cho.test(s), sua: RE.sua.test(s), lyDo: RE.lyDo.test(s) };
  let diem = Object.values(co).filter(Boolean).length;
  const ghi = [];
  if (tu &lt; 15) { diem = Math.min(diem, 1); ghi.push('quá ngắn'); }
  if (RE.che.test(s) &amp;&amp; !co.cho) { diem = 0; ghi.push('chê chung chung, không chỉ chỗ nào'); }
  if (!co.cho) ghi.push('chưa chỉ ra Ở ĐÂU');
  if (!co.sua) ghi.push('chưa gợi ý sửa');
  if (!co.lyDo) ghi.push('chưa nói VÌ SAO');
  return { tu, co, diem, ghi };
}</code></pre>
<div class="out">#1 ( 2 từ)  điểm 1/4  khen:1 chỗ:0 sửa:0 lý do:0
    "Nice site!"
    thiếu: quá ngắn; chưa chỉ ra Ở ĐÂU; chưa gợi ý sửa; chưa nói VÌ SAO
#2 ( 6 từ)  điểm 0/4  khen:0 chỗ:0 sửa:0 lý do:0
    "The design is ugly and boring."
    thiếu: quá ngắn; chê chung chung, không chỉ chỗ nào; chưa chỉ ra Ở ĐÂU; chưa gợi ý sửa; chưa nói VÌ SAO
#3 ( 5 từ)  điểm 0/4  khen:0 chỗ:0 sửa:0 lý do:0
    "Your images are too big."
    thiếu: quá ngắn; chưa chỉ ra Ở ĐÂU; chưa gợi ý sửa; chưa nói VÌ SAO
#4 ( 6 từ)  điểm 1/4  khen:0 chỗ:0 sửa:1 lý do:0
    "I think you should change everything."
    thiếu: quá ngắn; chưa chỉ ra Ở ĐÂU; chưa nói VÌ SAO
#5 (42 từ)  điểm 4/4  khen:1 chỗ:1 sửa:1 lý do:1
    "Good job. The navigation bar is clear and works on my phone. On the Co…"
#6 (50 từ)  điểm 4/4  khen:1 chỗ:1 sửa:1 lý do:1
    "On index.html the hero photo has no alt text (WAVE shows a red error).…"</div>
<p>The first two ("Nice site!", "The design is ugly and boring.") are the most common kind — but the receiver does not know what to keep or what to fix. Number 6 names the file, the element, what the tool reports, an example fix, and the reason — that is the comment you want to receive, and the one you should write.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Grading fast just to "get it done".</strong> Giving everyone full marks or a one-word comment finishes quickly but damages the system: the receiver learns nothing, and if the rubric requires comments with substance your own grading work may be assessed too. Spend a reasonable stretch of time per piece of work and record evidence.</p></div>

<h3>2c — When you get a score or comment you think is wrong</h3>
<ul>
<li><strong>Verify first.</strong> Do not accept or reject by feeling — rerun the check they describe. Many "wrong comments" are in fact errors a tool confirms.</li>
<li><strong>If it really is wrong</strong> (for example they could not find your JS page because you did not say how to open it): improve the description/instructions in your work so it is clearer next time; and read Coursera's Help Center on what to do if you think a grade is unfair.</li>
<li><strong>Abusive or rule-breaking comments</strong> should be reported following Coursera's instructions (the Code of Conduct — the behaviour rules the course requires you to follow). Do not retaliate by grading that person's work low if you know who it is.</li>
</ul>

<h3>2d — Staying safe when opening a stranger's work</h3>
<p>You are about to open an address submitted by someone you <em>do not know</em>. Most are fine, but build safe habits — exactly like receiving a strange link in a chat app:</p>
<ul>
<li>Use an <strong>incognito window or a separate browser profile</strong>, and do not stay logged in to important accounts while grading.</li>
<li><strong>Never type a real password or card details</strong> into any field on the page you are grading — even if it looks like a login screen. A graded work is a static submission page and has no reason to ask for your password.</li>
<li><strong>Do not download and run strange files</strong> ("download the installer to view the page properly"). The brief only needs you to view it in the browser.</li>
<li>If the page redirects elsewhere, shows a permission pop-up, or asks you to install an extension: close it, note it, and report it following Coursera's guidance.</li>
</ul>
<p>And the other way round, when <em>you</em> submit: do not leave a phone number, home address, ID photo or secret keys in the site — a public page is visible to everyone.</p>

<h3>2e — Academic honesty</h3>
<p>The course requires you to follow the Coursera Code of Conduct. Two points are clear in its spirit: the work is <em>yours</em> (do not copy someone's site and rename it; take assets such as images, fonts and templates from permitted sources and credit them), and peer grading is <em>real grading</em> (no "trading scores" with friends). Add a "Credits" section at the bottom of the site or in the README for everything you did not make yourself: image sources, fonts, icons, sample code.</p>

<h3>Part 3 — Revising on feedback: sort first, fix later</h3>
<p>Feedback about your work arrives, and the natural reflex is… irritation. Practise a routine so emotion does not decide what you fix:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Read everything, fix nothing yet</div><div class="lz-nsub">Copy every comment into a list, one point per line. Wait a while, then reread.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Verify</div><div class="lz-nsub">For each point: can you reproduce it? Does a tool confirm it?</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Classify and order</div><div class="lz-nsub">Rubric violation / verifiable fact / taste / out of scope.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Fix one item per commit</div><div class="lz-nsub">Each comment gets its own labelled commit, easy to undo and easy to explain.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Re-run the WHOLE checklist</div><div class="lz-nsub">Fixing one place can break another (regression).</div></div></div>
</div>
<p>Example with <code>site-loi</code>: suppose three reviewers return the comments below. How to classify and decide:</p>
<table>
<thead><tr><th>Comment received</th><th>Type</th><th>Verified with</th><th>Decision</th></tr></thead>
<tbody>
<tr><td>"The hero photo has no alt text."</td><td>Fact + rubric violation (accessibility)</td><td>WAVE, Lighthouse, validator</td><td>Fix now — small effort, big value</td></tr>
<tr><td>"The page doesn't pass the HTML validator."</td><td>Fact + rubric violation</td><td>W3C HTML Validator</td><td>Fix now; re-check every page</td></tr>
<tr><td>"Contact form fields are not labelled."</td><td>Fact + accessibility</td><td>WAVE</td><td>Fix now</td></tr>
<tr><td>"The menu is hidden on my phone."</td><td>Unclear — may depend on device/width</td><td>Device mode at several widths</td><td>Reproduce first; if you cannot, note what you tried</td></tr>
<tr><td>"I don't like the brown colour."</td><td>Taste</td><td>Does the rubric have a colour criterion? Contrast passes?</td><td>Keep if it passes the rubric; note the reason</td></tr>
<tr><td>"Add online ordering and a map."</td><td>Out of scope (scope creep)</td><td>The brief does not ask for it</td><td>Do not do it now; add to a "later" list</td></tr>
</tbody>
</table>
<p>A simple ordering rule: <strong>(1) rubric violations or verifiable facts → (2) small effort, clear benefit → (3) the rest.</strong> Change taste items only when they also raise quality (for example choosing another colour because contrast currently fails). Every comment you do <em>not</em> act on also deserves one line of reasoning — for yourself and for whoever reads the revised version.</p>

<h3>3a — One commit per comment, one tag per submitted version</h3>
<p>Git (learned in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-3-pha-code">lesson 5.3</a>) is exactly the tool for this loop. Three habits:</p>
<ul>
<li><strong>Tag the submitted version</strong> — like a bookmark. However much you change later, you can always return to the exact version the reviewers saw.</li>
<li><strong>One commit per comment</strong>, with a message naming what was done and "peer feedback #n". <code>git log</code> then gives an instant change summary.</li>
<li><strong>After fixing: re-run the checklist</strong>, then tag the new version.</li>
</ul>
<p>The script below simulates the whole loop in a temporary Git repository: commit the first version, tag <code>v1.0-submit</code>, fix three comments (three commits), then compare with the submitted version. The code is shortened where it only edits files; the full code of <code>40-git-nop.sh</code> is in the Appendix; to type the commands one by one, see Step 10.</p>
<pre><code class="language-bash">export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_SYSTEM=/dev/null
G="git -c user.name=Demo -c user.email=demo@example.invalid"
git init -q -b main
$G add -A
$G commit -q -m "feat: first full version of the cafe site"
$G tag -a v1.0-submit -m "Version submitted to Coursera"
echo "--- Kiem ban nop (v1.0-submit):"
node "$AQUI/10-kiem-site.mjs" . --tom || true</code></pre>
<pre><code class="language-bash">echo "--- Cac commit sua theo nhan xet (v1.0-submit..HEAD):"
git log --format='  %s' v1.0-submit..HEAD
echo "--- Thay doi so voi ban da nop:"
git diff --stat v1.0-submit HEAD | sed 's/^/  /'
echo "--- Kiem lai sau khi sua (khong de loi cu quay lai):"
node "$AQUI/10-kiem-site.mjs" . --tom || true
$G tag -a v1.1-revised -m "Revised after peer review"
echo "--- Cac tag:"
git tag -n | sed 's/^/  /'</code></pre>
<div class="out">--- Kiem ban nop (v1.0-submit):
TỔNG: 18 lỗi  [R01×1 R02×1 R03×1 R04×1 R05×1 R06×1 R07×1 R08×1 R09×3 R10×3 R11×2 R12×1 R13×1]
--- Cac commit sua theo nhan xet (v1.0-submit..HEAD):
  fix(a11y): connect labels to the contact form fields (peer feedback #3)
  fix: add doctype, lang and viewport on the home page (peer feedback #2)
  fix(a11y): add alt text to the hero photo (peer feedback #1)
--- Thay doi so voi ban da nop:
   index.html   | 6 ++++--
   lien-he.html | 6 ++++--
   2 files changed, 8 insertions(+), 4 deletions(-)
--- Kiem lai sau khi sua (khong de loi cu quay lai):
TỔNG: 11 lỗi  [R03×1 R06×1 R07×1 R08×1 R10×3 R11×2 R12×1 R13×1]
--- Cac tag:
  v1.0-submit     Version submitted to Coursera
  v1.1-revised    Revised after peer review</div>
<p>Read the result like a scientist: (1) the submitted version has <strong>18</strong> errors according to the checker; (2) the three fix commits show clearly <em>what was fixed, and because of which comment</em>; (3) <code>git diff --stat</code> shows only two files were touched; (4) afterwards <strong>11</strong> errors remain — so the three comments touched only <em>part</em> of the problem. The rest (duplicate id, broken links, placeholder text, two h1 tags, missing title on the contact page…) the reviewers did not mention but your checklist will find. That is why you treat feedback as <em>one source</em>, not as the <em>whole</em> to-do list.</p>
<div class="callout ok"><p><strong>Tip:</strong> write a "Changes after peer review" section in the README listing the commits/comments handled and the ones you chose not to act on, with reasons. If the brief allows resubmission or has a self-assessment, this is the best evidence that you learn from feedback.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Fixing and not re-checking.</strong> You add <code>alt</code> to an image, but while editing you accidentally delete a closing tag; the page that was valid yesterday is broken today. After every fix: re-run at least the validator and the checker, then commit. That is why the checklist sits at the <em>end</em> of the loop and not only at the beginning.</p></div>

<div class="callout warn"><p><strong>Can you resubmit?</strong> It depends on the brief and on Coursera's rules at the time you study: some assignments allow resubmission, some lock after the deadline. Read the assignment page carefully; do not assume. Either way, the version you fix yourself is the one you put in your portfolio.</p></div>

<h3>Part 4 — Submitting and putting it in your portfolio/CV</h3>
<h3>4a — Submitting: six final checks</h3>
<ol>
<li><strong>The address opens from outside.</strong> Paste it into an incognito window; open it on a phone over 4G. If you use GitHub Pages: the repository must be public and Pages enabled (see <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">lesson 1.8</a>).</li>
<li><strong>The home page is called <code>index.html</code> and sits in the root</strong> of the published branch.</li>
<li><strong>Exactly what the brief asks you to submit.</strong> The brief usually says what to submit (the published site address, the repository address, screenshots, a description…). Reread it one last time, word by word — submitting an incomplete set is the easiest way to lose marks.</li>
<li><strong>The README has enough information</strong> (template below) for a viewer to know what the site is and where to see it.</li>
<li><strong>Tag the submitted version</strong>: <code>v1.0-submit</code>.</li>
<li><strong>Submit early.</strong> Which time zone shows the deadline, whether the system slows down near the cut-off — do not gamble. Under the course rules, finishing every MOOC before the deadline also earns the Bonus point.</li>
</ol>
<pre><code class="language-bash">git add -A
git commit -m "chore: final checks before submission"
git tag -a v1.0-submit -m "Version submitted to Coursera"
git push origin main --tags</code></pre>
<p>The last command pushes both the branch and the tag to GitHub. Afterwards remember to check again using the real address (step 1), because "pushed" and "page updated" can be some time apart.</p>

<h3>4b — README: the business card of the project</h3>
<p>The README is the first thing people read when they open a repository: recruiters, lecturers, reviewers. A suggested template (in English because a portfolio is sent to recruiters, especially for companies such as FPT Software that work with overseas clients):</p>
<pre><code class="language-text"># Gac Nho Coffee

A small responsive website for a fictional cafe (4 pages): home, menu, about, contact.

Live demo: https://your-user.github.io/gac-nho/
Source: this repository.

## What I built
- Semantic HTML5 structure with one main landmark per page
- CSS Grid and Flexbox layout, mobile-first, tested at several screen widths
- Vanilla JavaScript for the menu toggle and the contact form validation

## Quality checks
- All pages pass the W3C HTML validator and the CSS validator
- WAVE: no errors; keyboard navigation tested
- Lighthouse run in an incognito window; findings reviewed and fixed

## Changes after peer review
- Added alt text to the hero photo (feedback #1)
- Connected labels to the contact form fields (feedback #3)
- Not changed: brand colour (passes contrast; kept for brand reasons)

## Credits
- Photos: &lt;source and license&gt;
- Fonts: &lt;source and license&gt;</code></pre>
<p>The key point: every line under "Quality checks" must be <em>true</em> — you really ran those checks. Recruiters like to probe exactly here (see the interview part).</p>

<h3>4c — Turn the submission into a CV line</h3>
<p>A good CV does not say "made a website"; it says <em>what you did, with what, proven how</em>. Pattern: <strong>action verb + product + technology + how it was verified</strong>. Examples (in English; replace with your own topic, and <strong>only write numbers if you really measured them</strong> — never invent):</p>
<ul>
<li><em>Built a responsive 4-page website for a cafe using semantic HTML5, CSS Grid/Flexbox and vanilla JavaScript.</em> (Xây dựng website responsive 4 trang…)</li>
<li><em>Validated all pages with the W3C HTML/CSS validators and audited accessibility with WAVE and Lighthouse; fixed issues found in peer review.</em> (Kiểm chuẩn mọi trang…; sửa các vấn đề phát hiện khi chấm chéo.)</li>
<li><em>Published with GitHub Pages and managed changes with Git (tagged releases, one commit per review comment).</em> (Xuất bản bằng GitHub Pages và quản lý thay đổi bằng Git…)</li>
</ul>
<p><strong>Portfolio:</strong> one page (or a section of your personal site) with the project name, a screenshot, links to the live version and the source, three bullets "what I did", and <em>one paragraph "what I learned"</em> (e.g. "one missing brace broke my responsive layout; since then I check CSS with a validator and a mini-checker"). That paragraph shows you think instead of merely copying. The <strong>Coursera certificate</strong> can be added in the Licenses &amp; certifications section on LinkedIn.</p>
<p><strong>Privacy:</strong> coursework uses made-up names (the cafe "Gac Nho Coffee" in this lesson is only an example). If the portfolio is truly yours, do not publish your phone number, home address or university email on a public page unless you want spam and scams.</p>

<h3>Step-by-step run</h3>
<p>You will build two small folders (broken and fixed), run the tools on both and <em>see</em> the difference. Mac or Windows both work, with VS Code + Chrome (or Edge/Firefox).</p>
<p><strong>Step 1 — Build the broken version.</strong> Create a folder <code>gac-nho-loi</code> with <code>css/</code> and <code>img/</code> inside. Type in the files below (this is the complete code of the broken site):</p>
<pre><code class="language-html">&lt;html&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;title&gt;Gác Nhỏ Coffee&lt;/title&gt;
  &lt;link rel="stylesheet" href="css/style.css"&gt;
  &lt;script src="js/app.js" defer&gt;&lt;/script&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;div class="top"&gt;
    &lt;img src="img/Logo.svg" alt="Logo"&gt;
    &lt;a href="index.html"&gt;Trang chủ&lt;/a&gt;
    &lt;a href="lien-he.htm"&gt;Liên hệ&lt;/a&gt;
    &lt;a href="#"&gt;Thực đơn&lt;/a&gt;
  &lt;/div&gt;
  &lt;h1&gt;Gác Nhỏ Coffee&lt;/h1&gt;
  &lt;h1&gt;Cà phê rang mộc, ngồi lâu không ai đuổi&lt;/h1&gt;
  &lt;img src="img/cafe.svg"&gt;
  &lt;h3 id="menu"&gt;Thực đơn hôm nay&lt;/h3&gt;
  &lt;table&gt;
    &lt;tr&gt;&lt;td&gt;Cà phê sữa&lt;/td&gt;&lt;td&gt;25.000đ&lt;/td&gt;&lt;/tr&gt;
    &lt;tr&gt;&lt;td&gt;Bạc xỉu&lt;/td&gt;&lt;td&gt;29.000đ&lt;/td&gt;&lt;/tr&gt;
  &lt;/table&gt;
  &lt;h3 id="menu"&gt;Về chúng tôi&lt;/h3&gt;
  &lt;p&gt;Lorem ipsum dolor sit amet, consectetur adipiscing elit.&lt;/p&gt;
  &lt;p&gt;Xem bản đồ &lt;a href="https://example.com/#gac-nho"&gt;click here&lt;/a&gt;&lt;/p&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;link rel="stylesheet" href="css/style.css"&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;main&gt;
    &lt;h1&gt;Liên hệ&lt;/h1&gt;
    &lt;form action="#"&gt;
      &lt;label for="ten"&gt;Họ tên&lt;/label&gt;
      &lt;input type="text" id="name" name="name"&gt;
      &lt;input type="email" name="email" placeholder="Email của bạn"&gt;
      &lt;textarea name="msg" id="msg"&gt;&lt;/textarea&gt;
      &lt;button type="submit"&gt;Gửi&lt;/button&gt;
    &lt;/form&gt;
  &lt;/main&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<pre><code class="language-css">body { font-family: Arial, sans-serif; color: #333; }
.top a { color: #0066cc; margin-right: 12px; }
.top a:focus { outline: none; }
h1 { color: #6b3f1d !important; }
table { width: 720px; border-collapse: collapse; }
td { padding: 6px; border-bottom: 1px solid #ddd; color: #888 !important; }
.hero {
  background: #f4e3c8;
  padding: 24px !important;

.card { border: 1px solid #ddd; }
@media (max-width: 600px) {
  table { width: 100%; }
}</code></pre>
<p>In <code>img/</code> you need two small images with <strong>lowercase</strong> names, <code>logo.svg</code> and <code>cafe.svg</code>: use any two images you have (rename them correctly; or copy the two SVG files from the Appendix; only with that <code>cafe.svg</code> (640px wide) will Step 8 behave as described). Deliberately <strong>do not create</strong> <code>js/app.js</code>. Open <code>index.html</code> with Live Server (install it from VS Code). <em>You will see:</em> a rather plain page with nothing "red" — the logo still shows (your machine ignores case). Open DevTools → Console tab: one red error says <code>js/app.js</code> could not be loaded (404). That is the only error your eyes will see.</p>
<p><strong>Step 2 — Run the static checker.</strong> Save <code>10-kiem-site.mjs</code> (copy the whole code from the Appendix and keep that exact file name; Part 1b shows only excerpts) next to the site folder and run <code>node 10-kiem-site.mjs gac-nho-loi</code>. <em>You will see</em> the 18-error list as in Part 1b, including <code>img/Logo.svg</code> with the wrong case — something the eye cannot see.</p>
<p><strong>Step 3 — W3C HTML Validator.</strong> Open <code>validator.w3.org</code>, choose paste (direct input), paste the contents of <code>index.html</code> and Check. <em>You will see</em> a list of Errors/Warnings that should include: missing doctype, image without <code>alt</code>, duplicate <code>id</code> (<code>menu</code>) and a warning about missing <code>lang</code>. Write them down and <em>compare</em> with the checker's report: which ones both see (alt, duplicate id, doctype) and which only the checker sees (broken link, two h1 tags, viewport). Repeat with <code>lien-he.html</code> (this page has no <code>&lt;title&gt;</code> and a mislinked label).</p>
<p><strong>Step 4 — W3C CSS Validator.</strong> Open <code>jigsaw.w3.org/css-validator</code>, paste the contents of <code>style.css</code> and check. <em>Write down</em> what it reports (results may vary by version). What is certain: it does <em>not</em> treat <code>outline: none</code>, <code>!important</code> or <code>width: 720px</code> as errors — they are syntactically valid. Then (after saving <code>12-kiem-css.mjs</code> from the Appendix) run <code>node 12-kiem-css.mjs gac-nho-loi/css/style.css</code> and see the <code>C01</code> line about the unclosed <code>.hero</code> block.</p>
<p><strong>Step 5 — WAVE.</strong> Install the WAVE extension (by WebAIM) in your browser, reopen <code>index.html</code> and click the WAVE icon. <em>You will see</em> red icons on the image (missing alt), an alert about the skipped heading level, and contrast errors on the price-table text (colour #888 on white does not reach 4.5:1). Open <code>lien-he.html</code>: "missing form label" icons on the fields.</p>
<p><strong>Step 6 — Keyboard.</strong> Take your hand off the mouse and press Tab on <code>index.html</code>. <em>You will see</em> the cursor "jump" across the links with no ring appearing (because of <code>outline: none</code>). Now you understand why a green CSS validator is still not enough.</p>
<p><strong>Step 7 — Lighthouse.</strong> Open an incognito window with the Live Server address, DevTools → Lighthouse → choose Mobile + the categories you want → Analyze. <em>You will see</em> failed audits close to: images without alt, form without labels, insufficient contrast, links without descriptive text. Click "Learn more" on one to read how to fix it.</p>
<p><strong>Step 8 — Responsive.</strong> This page has <em>two separate causes</em> (no viewport; a missing <code>}</code>), so test them one at a time:</p>
<ol>
<li><strong>Narrow desktop window (device mode off).</strong> Drag the browser window below 600px. <em>You will see</em> the price table still wide and a horizontal scrollbar, <em>even though</em> the CSS has <code>@media (max-width: 600px)</code> setting <code>table { width: 100% }</code>. Paste the Console snippet from Part 1g: <code>table</code> and <code>img</code> are listed. What stops the table shrinking is the missing <code>}</code> at <code>.hero</code>.</li>
<li><strong>Device mode while there is no viewport.</strong> Turn device mode on (<code>Ctrl</code>/<code>Cmd</code>+<code>Shift</code>+<code>M</code>) and pick width 375. <em>You will see</em> the whole page zoomed out, tiny text, no sideways scroll, and the Console does not list <code>table</code>.</li>
<li><strong>Add the viewport, then try device mode again.</strong> Add <code>&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;</code> inside the <code>head</code> of <code>index.html</code>. <em>You will see</em> properly sized text, but now sideways scroll because of the 720px table and the image.</li>
<li><strong>Add the <code>}</code></strong> after the <code>padding</code> line of <code>.hero</code>. The table shrinks; the image still overflows until you add <code>img { max-width: 100%; height: auto; }</code>.</li>
</ol>
<p>When done, undo the trial changes (the viewport meta, the <code>}</code> and the <code>img</code> rule if you added it) so <code>gac-nho-loi</code> is the broken version again before Steps 9 and 10.</p>
<p><strong>Step 9 — Fix it into a clean version.</strong> Create the folder <code>gac-nho-sua</code> by fixing errors one by one from the reports (or compare with the complete fixed version <code>site-sua</code> in the Appendix). The table below says how each error code is fixed in this lesson:</p>
<table>
<thead><tr><th>Code</th><th>How to fix it in the cafe site</th></tr></thead>
<tbody>
<tr><td>R01, R02, R04</td><td>Add <code>&lt;!DOCTYPE html&gt;</code>, <code>&lt;html lang="vi"&gt;</code> and <code>&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;</code></td></tr>
<tr><td>R03</td><td>Add a <code>&lt;title&gt;</code> to the contact page</td></tr>
<tr><td>R05</td><td>Add a descriptive <code>alt</code> to the cafe photo (and <code>width</code>/<code>height</code> so the page does not jump while loading)</td></tr>
<tr><td>R06, R08</td><td>Turn the two headings into <code>h2</code> with different <code>id</code>s (<code>menu</code>, <code>about</code>)</td></tr>
<tr><td>R07, R13</td><td>A single <code>&lt;h1&gt;</code>; wrap the main content in <code>&lt;main&gt;</code></td></tr>
<tr><td>R09</td><td>Give every input a <code>&lt;label for="..."&gt;</code> pointing at the input's real <code>id</code></td></tr>
<tr><td>R10</td><td>Change <code>img/Logo.svg</code> to <code>img/logo.svg</code>, <code>lien-he.htm</code> to <code>lien-he.html</code>, and create <code>js/app.js</code></td></tr>
<tr><td>R11, R12</td><td>Point the "Menu" link to <code>#menu</code>; use descriptive link text; replace the lorem ipsum with real content</td></tr>
<tr><td>C01–C04</td><td>Add the missing <code>}</code>; use <code>:focus-visible</code> instead of <code>outline: none</code>; remove <code>!important</code>; change <code>width: 720px</code> to <code>width: 100%; max-width: 720px</code>; add <code>img { max-width: 100%; height: auto; }</code> so the image does not overflow</td></tr>
</tbody>
</table>
<p>After fixing, open <code>site-sua/index.html</code>: it looks almost the same as the broken one. Re-run: the checker prints <code>TỔNG: 0 lỗi</code>, WAVE shows no red, the validator reports clean, the keyboard shows a blue ring, the table shrinks properly.</p>
<p><strong>Step 10 — The submit–revise loop with Git.</strong> Open a terminal in the parent folder of <code>gac-nho-loi</code> and type the commands below in order. Lines starting with <code>#</code> are notes; at the three "Fix" points, edit and save the file in VS Code <em>before</em> committing (how to fix: the table in Step 9).</p>
<pre><code class="language-bash"># Work INSIDE the gac-nho-loi folder (10-kiem-site.mjs sits in the parent folder)
cd gac-nho-loi
git init -b main                 # create the repository, main branch named main
git add -A                       # stage every file
git commit -m "feat: first full version of the cafe site"
git tag -a v1.0-submit -m "Version submitted to Coursera"

# Fix 1: in index.html add alt to the cafe.svg image, save the file, then:
git commit -am "fix(a11y): add alt text to the hero photo (peer feedback #1)"
# Fix 2: add doctype, lang and meta viewport to index.html, save, then:
git commit -am "fix: add doctype, lang and viewport on the home page (peer feedback #2)"
# Fix 3: connect the labels to the inputs in lien-he.html, save, then:
git commit -am "fix(a11y): connect labels to the contact form fields (peer feedback #3)"

git log --oneline v1.0-submit..HEAD      # only the commits AFTER the submitted version
git diff --stat v1.0-submit HEAD         # which files changed
node ../10-kiem-site.mjs . --tom         # how many errors remain
git tag -a v1.1-revised -m "Revised after peer review"</code></pre>
<p>Meaning: <code>-a</code> in <code>git tag -a</code> makes an annotated tag; <code>-am</code> in <code>git commit -am</code> takes every modified file that Git <em>already tracks</em> and commits it (a newly created file needs <code>git add</code> first); <code>v1.0-submit..HEAD</code> means "commits after the tag up to now". <code>git log</code> prints three lines, each with a short hash and the message. If the screen stops at a <code>:</code>, press <code>q</code>. If Git says it does not know who you are, run <code>git config user.name "Your Name"</code> and <code>git config user.email "you@example.com"</code>, then commit again. After the three fixes the checker still reports errors (see the output in Part 3a). Finally open <code>50-checklist.html</code> (code in the Appendix) and tick each item — the page remembers your state.</p>

<h3>The bad-actor corner and real incidents</h3>
<ul>
<li><strong>"It works on my machine" and an un-updated version (Knight Capital, 2012).</strong> On 1 August 2012 the trading firm Knight Capital deployed new software to a cluster of servers, but according to the investigation documents <em>one of the eight machines</em> did not get the update and kept running old code; the result was a flood of unintended trades and a very large loss in under an hour. The US securities regulator (SEC) later penalised the firm. Link to this lesson: <strong>check the DEPLOYED version, not only the one on your machine</strong> — your scale is far smaller but the principle is identical (recall the <code>Logo.svg</code>/<code>logo.svg</code> case). <em>Prevention:</em> a checklist item that checks the real address; deploy with a repeatable process instead of copying by hand.</li>
<li><strong>Strange links during peer review.</strong> No specific incident needs naming here; the general principle is that any address sent by a stranger can be a phishing trap or a malicious redirect. <em>Prevention:</em> incognito window, no passwords, no installs (Part 2d).</li>
<li><strong>Secrets leaked in a public repository.</strong> API keys, passwords or a <code>.env</code> file committed to a public GitHub repository can be found by automatic scanners very quickly. This course's static site needs no secret keys; if you do commit one, <em>revoke/rotate the key</em> first and only then remove it from history (see <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-3-pha-code">lesson 5.3</a>).</li>
<li><strong><code>target="_blank"</code> and <code>rel="noopener"</code>.</strong> A page opened in a new tab used to be able to act back on the original page through <code>window.opener</code> (a "tabnabbing" attack). Modern browsers now treat <code>target="_blank"</code> as if it had <code>noopener</code>, but adding <code>rel="noopener"</code> is still a good habit because it costs nothing.</li>
</ul>

<h3>🎯 What the exam asks</h3>
<p>These are question types I wrote for practice, not real exam questions. The real TE asks very concretely (tags, attributes, units, selectors); validation usually appears as "which tool/syntax is right" or "why does this error happen".</p>
<ol>
<li><strong>TE.</strong> A page gets "No errors or warnings" from the W3C HTML Validator, yet it scrolls sideways on a phone. Best explanation? (A) the validator is wrong (B) the validator only checks HTML syntax, not layout/responsiveness (C) a doctype is needed (D) phones do not support HTML5. <strong>Answer B.</strong> Correct syntax does not mean correct layout; check with device mode and a real phone. A is wrong because the validator does its job correctly.</li>
<li><strong>TE.</strong> Which tool automatically detects <em>both</em> a missing image alt <em>and</em> insufficient text contrast? (A) W3C CSS Validator (B) W3C HTML Validator (C) WAVE (D) the <code>git log</code> command. <strong>Answer C.</strong> The HTML Validator catches missing alt but does not measure contrast; the CSS Validator does neither.</li>
<li><strong>TE.</strong> The image <code>img/Logo.svg</code> shows fine on a Windows machine but gives 404 on GitHub Pages; the real file is <code>logo.svg</code>. Cause? (A) GitHub blocks SVG (B) Linux servers are case-sensitive and your machine is not (C) missing <code>alt</code> attribute (D) missing viewport. <strong>Answer B.</strong> C does not cause a 404.</li>
<li><strong>TE.</strong> Which peer-review comment is most useful? (A) "Nice site!" (B) "Ugly design." (C) "On the Contact page the inputs have no labels, so screen readers cannot announce them; consider adding a label for each." (D) "Change everything." <strong>Answer C</strong> because it has a place, a suggestion and a reason; A/B/D give nothing to act on.</li>
<li><strong>TE.</strong> The validator lists 12 errors and the first is an unclosed <code>&lt;div&gt;</code>. Best first move? (A) fix the last error in the list (B) fix the first error and re-check, since later errors may be consequences (C) turn the validator off (D) delete the whole page. <strong>Answer B.</strong></li>
<li><strong>TE.</strong> Which statement about <code>outline: none</code> is right? (A) the CSS Validator reports it as an error (B) it is syntactically valid but makes keyboard users lose their position unless something replaces it (C) it improves accessibility (D) it only affects phones. <strong>Answer B.</strong></li>
<li><strong>PE (a commonly seen kind, real exam not verified).</strong> You get a small site with planted errors (missing alt, wrong image path, missing viewport, form labels); fix it in limited time to meet the requirements. Prepare by knowing table 1a by heart and spending the <strong>last 10–15 minutes</strong> of every practical exam on self-checking: reopen <em>the exact file you will submit</em>, check image paths, closing tags, alt, viewport, and narrow the window. If the exam room has internet and validators are allowed, run it; otherwise check by hand with the checklist.</li>
</ol>
<p><strong>Frequent traps:</strong> confusing "green validator = good page"; thinking the CSS validator checks accessibility; forgetting that broken links and wrong case are not caught by the validator; grading by feeling instead of the rubric; submitting right at the deadline.</p>

<h3>How it's done at a company</h3>
<ul>
<li><strong>"Definition of Done".</strong> In Scrum the team agrees a list of conditions a task must meet to count as "done" — typically "passes automatic checks, reviewed, tested in a test environment, accessible". This lesson's checklist is a miniature Definition of Done.</li>
<li><strong>Peer review ≈ code review.</strong> Every change to the main branch usually goes through a pull request and is read by colleagues. Good comment culture is the same as Part 2b: point to the spot, propose, give a reason; some teams add labels like <code>suggestion:</code> or <code>nitpick:</code> (the "Conventional Comments" style) so the receiver knows what is mandatory. To go deeper: the course <a href="/courses/agile-teamwork">Software Teamwork: Agile, Scrum &amp; Code Review</a>.</li>
<li><strong>Automatic checks in CI.</strong> Instead of remembering to run things by hand, teams put the checks in the pipeline so they run on every push: HTML checks (for example the <code>html-validate</code> tool or the command-line version of the Nu validator), accessibility (<code>axe-core</code>, <code>pa11y</code>), Lighthouse score checks (Lighthouse CI), broken-link checks. As a Node.js person you can see the shape at once: one command in <code>package.json</code>.</li>
</ul>
<pre><code class="language-json">{
  "scripts": {
    "build": "node build.mjs",
    "check": "node tools/kiem-site.mjs dist"
  }
}</code></pre>
<p>And a draft for GitHub Actions: on every pull request, run <code>npm run check</code> after <code>npm run build</code> has created the <code>dist</code> folder (a fresh CI machine does not have it). The checker exits with a non-zero code when errors remain, so the pipeline turns red:</p>
<pre><code class="language-text">name: site-check
on: [pull_request]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci
      - run: npm run build
      - run: npm run check</code></pre>
<p><strong>A red pipeline does not block a merge by itself.</strong> To block it, enable branch protection for <code>main</code> in the repository settings and select the <code>check</code> job as a <em>required status check</em>.</p>
<ul>
<li><strong>A staging environment before the real one.</strong> Companies do not jump straight to the version customers use; there is a "just like production" copy to test first (exactly the Knight Capital lesson above). QA and the product owner try it and only then "sign off".</li>
<li><strong>The SWP391 team routine.</strong> Before the final demo, the team should have one person play "examiner", run the checklist and open the site on a machine that never installed anything. Any error caught then is far cheaper than when the lecturer opens it.</li>
<li><strong>The backend is the same.</strong> You study Node.js/Spring Boot: these checks correspond to automated tests and server-side data validation (mentioned in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-9-validate-form">lesson 3.9</a>): client-side checks help the experience, only server-side checks stop an attacker.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>"How do you check a web page before you release it?"</strong> <em>How to answer:</em> list <strong>several layers</strong>, each with a tool and the kind of error it catches: the validator for syntax, WAVE/axe and the keyboard for accessibility, Lighthouse for overall quality, device mode + a real phone for responsiveness, then check the deployed version. Stress that <em>no single tool is enough</em>.</li>
<li><strong>"Lighthouse gives your site 100 for accessibility. Is it accessible?"</strong> <em>Answer:</em> not necessarily. Automatic tools catch only part; you still check the keyboard, reading order, alt quality and try a screen reader. 100 is necessary, not sufficient.</li>
<li><strong>"A reviewer asks for a change you disagree with. What do you do?"</strong> <em>Answer:</em> first verify whether they are right; if it is a standards violation, fix it; if it is taste, explain your reasoning with facts (e.g. this colour passes contrast) and politely propose alternatives; do not get defensive and do not silently ignore.</li>
<li><strong>"Tell me about a bug you only found after deployment."</strong> <em>Answer:</em> use the very case story (<code>Logo.svg</code> vs <code>logo.svg</code>): the symptom, how you found it (Network 404), the cause (Linux is case-sensitive), the prevention (lowercase naming rule + checking the published version + a checker script). A small true story is more convincing than a generic answer.</li>
</ol>

<h3>Links to other courses</h3>
<ul>
<li><strong>Git:</strong> you already learned this foundation in web-foundations <a href="/courses/web-foundations/learn?lessonSlug=wf-10-3-git-workflow">lesson 10.3 — A Git workflow for real work</a>; here we use tags and one commit per comment. To go deeper: the course <a href="/courses/git">Git &amp; GitHub</a>.</li>
<li><strong>Publishing and measuring performance:</strong> web-foundations <a href="/courses/web-foundations/learn?lessonSlug=wf-14-3-deploy">lesson 14.3 — Deploy to hosting</a> and <a href="/courses/web-foundations/learn?lessonSlug=wf-14-4-performance">lesson 14.4 — Measuring performance</a>.</li>
<li><strong>Deeper accessibility in React:</strong> the React course <a href="/courses/react/learn?lessonSlug=rx-8-4-a11y">lesson 8.4 — Accessible components (checked with axe)</a> — for after FER202.</li>
<li><strong>SEO and measurement:</strong> continue with <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-4-seo-hieu-nang">lesson A.4 — SEO basics, meta tags, Core Web Vitals</a> of this same course; for more depth: the course <a href="/courses/seo-analytics">SEO &amp; Analytics for the Web</a>.</li>
<li><strong>Teamwork and code review:</strong> <a href="/courses/agile-teamwork">Software Teamwork: Agile, Scrum &amp; Code Review</a>; and the group project in <a href="/academy/courses/software-development-project">SWP391</a>.</li>
<li><strong>Automating checks:</strong> <a href="/courses/github-actions">GitHub Actions</a>. Interface design from the user's point of view: <a href="/courses/ux-ui-for-developers">UX/UI for Developers</a>.</li>
</ul>

<h3>📎 Appendix — full code to copy and run</h3>
<p>Each block is <em>one whole file</em>: save it under the name shown above it. The scripts need Node.js. Folder layout:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Working folder</span><span class="lz-v"><code>10-kiem-site.mjs</code>, <code>12-kiem-css.mjs</code>, <code>30-nhan-xet.mjs</code>, <code>40-git-nop.sh</code>, <code>50-checklist.html</code></span></div>
  <div class="lz-layer"><span class="lz-k">gac-nho-loi/</span><span class="lz-v">broken version (Step 1)</span></div>
  <div class="lz-layer"><span class="lz-k">gac-nho-sua/</span><span class="lz-v">fixed version (Step 9)</span></div>
</div>
<p><strong><code>10-kiem-site.mjs</code></strong></p>
<pre><code class="language-javascript">// A mini "pre-submission checker": reads every .html file in a site folder and reports common errors.
// Usage: node 10-kiem-site.mjs &lt;site-folder&gt;           (full report)
//        node 10-kiem-site.mjs &lt;site-folder&gt; --tom     (summary only)
// A STATIC regex check — it supplements and does NOT replace the W3C Validator, WAVE or Lighthouse.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname, relative, sep } from 'node:path';

export const LUAT = {
  R01: 'thiếu &lt;!DOCTYPE html&gt;',
  R02: '&lt;html&gt; thiếu thuộc tính lang',
  R03: 'thiếu &lt;title&gt; hoặc &lt;title&gt; rỗng',
  R04: 'thiếu &lt;meta name="viewport"&gt;',
  R05: '&lt;img&gt; thiếu alt',
  R06: 'id bị trùng',
  R07: 'số thẻ &lt;h1&gt; không bằng 1',
  R08: 'nhảy cấp tiêu đề (vd h1 -&gt; h3)',
  R09: 'ô nhập không có &lt;label&gt; khớp',
  R10: 'liên kết/tệp cục bộ không tồn tại (kể cả sai HOA/thường)',
  R11: 'liên kết giữ chỗ href="#" hoặc chữ "click here"',
  R12: 'còn chữ giữ chỗ lorem ipsum',
  R13: 'số thẻ &lt;main&gt; không bằng 1',
};

const dongTai = (txt, pos) =&gt; txt.slice(0, pos).split('&#92;n').length;

// Check that a path exists with EXACTLY the same upper/lower case (Windows/macOS usually ignore case, Linux servers do not).
export function tonTaiDungHoa(goc, duongTuongDoi) {
  const parts = duongTuongDoi.split('/').filter((p) =&gt; p &amp;&amp; p !== '.');
  let cur = goc;
  for (const p of parts) {
    if (p === '..') { cur = dirname(cur); continue; }
    if (!existsSync(cur) || !statSync(cur).isDirectory()) return false;
    if (!readdirSync(cur).includes(p)) return false;
    cur = join(cur, p);
  }
  return existsSync(cur);
}

function attrs(chuoi) {
  const o = {};
  for (const m of chuoi.matchAll(/([a-zA-Z:-]+)(?:&#92;s*=&#92;s*(?:"([^"]*)"|'([^']*)'|([^&#92;s&gt;]+)))?/g)) o[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? '';
  return o;
}

export function kiemMotTrang(duongFile, goc) {
  const txt = readFileSync(duongFile, 'utf8');
  const loi = [];
  const them = (ma, pos, ghiChu = '') =&gt; loi.push({ ma, dong: dongTai(txt, pos), ghiChu });
  const thuMucTrang = dirname(duongFile);
  const khongComment = txt.replace(/&lt;!--[&#92;s&#92;S]*?--&gt;/g, (m) =&gt; ' '.repeat(m.length));

  if (!/^&#92;s*&lt;!doctype html&gt;/i.test(txt)) them('R01', 0);
  const html = khongComment.match(/&lt;html&#92;b([^&gt;]*)&gt;/i);
  if (!html || !('lang' in attrs(html[1]))) them('R02', html ? html.index : 0);
  const title = khongComment.match(/&lt;title&#92;b[^&gt;]*&gt;([&#92;s&#92;S]*?)&lt;&#92;/title&gt;/i);
  if (!title || !title[1].trim()) them('R03', title ? title.index : 0);
  if (!/&lt;meta&#92;b[^&gt;]*name&#92;s*=&#92;s*["']viewport["']/i.test(khongComment)) them('R04', 0);

  const ids = new Map();
  const nhan = new Set(); // ids that &lt;label for&gt; points to
  for (const m of khongComment.matchAll(/&lt;label&#92;b([^&gt;]*)&gt;/gi)) { const a = attrs(m[1]); if (a.for) nhan.add(a.for); }
  const mucTieuDe = [];
  let soH1 = 0, soMain = 0;

  for (const m of khongComment.matchAll(/&lt;([a-zA-Z][a-zA-Z0-9]*)&#92;b([^&gt;]*)&gt;/g)) {
    const ten = m[1].toLowerCase(), a = attrs(m[2]);
    if (a.id !== undefined) { if (ids.has(a.id)) them('R06', m.index, &#96;id="&#36;{a.id}" (đã dùng ở dòng &#36;{ids.get(a.id)})&#96;); else ids.set(a.id, dongTai(txt, m.index)); }
    if (ten === 'img' &amp;&amp; !('alt' in a)) them('R05', m.index, &#96;&lt;img src="&#36;{a.src ?? ''}"&gt;&#96;);
    if (ten === 'h1') soH1++;
    if (ten === 'main') soMain++;
    if (/^h[1-6]$/.test(ten)) {
      const c = Number(ten[1]), truoc = mucTieuDe.at(-1);
      if (truoc &amp;&amp; c &gt; truoc + 1) them('R08', m.index, &#96;h&#36;{truoc} -&gt; h&#36;{c}&#96;);
      mucTieuDe.push(c);
    }
    if (ten === 'input' &amp;&amp; !['hidden', 'submit', 'button', 'reset', 'image'].includes((a.type ?? 'text').toLowerCase())) {
      if (!a.id || !nhan.has(a.id)) them('R09', m.index, &#96;&lt;input name="&#36;{a.name ?? ''}"&gt; không có label for="&#36;{a.id ?? '...'}"&#96;);
    }
    if (ten === 'textarea' || ten === 'select') { if (!a.id || !nhan.has(a.id)) them('R09', m.index, &#96;&lt;&#36;{ten} name="&#36;{a.name ?? ''}"&gt;&#96;); }
    const dich = ten === 'a' || ten === 'link' ? a.href : (ten === 'img' || ten === 'script') ? a.src : undefined;
    if (dich !== undefined) {
      if (ten === 'a' &amp;&amp; dich === '#') them('R11', m.index, 'href="#"');
      else if (!/^(https?:|mailto:|tel:|#|data:|&#92;/&#92;/)/i.test(dich) &amp;&amp; dich !== '') {
        const sach = dich.split('#')[0].split('?')[0];
        if (sach &amp;&amp; !tonTaiDungHoa(thuMucTrang, decodeURI(sach))) them('R10', m.index, &#96;"&#36;{dich}" không có trong thư mục&#96;);
      }
    }
  }
  for (const m of khongComment.matchAll(/&lt;a&#92;b[^&gt;]*&gt;([&#92;s&#92;S]*?)&lt;&#92;/a&gt;/gi)) {
    if (/^&#92;s*(click here|here|read more)&#92;s*$/i.test(m[1].replace(/&lt;[^&gt;]+&gt;/g, ''))) them('R11', m.index, &#96;chữ liên kết "&#36;{m[1].trim()}"&#96;);
  }
  for (const m of khongComment.matchAll(/&lt;a&#92;b[^&gt;]*href&#92;s*=&#92;s*["']#([^"']+)["']/gi)) {
    if (!ids.has(m[1])) them('R10', m.index, &#96;neo #&#36;{m[1]} không có id tương ứng&#96;);
  }
  if (soH1 !== 1) them('R07', 0, &#96;có &#36;{soH1} thẻ &lt;h1&gt;&#96;);
  if (soMain !== 1) them('R13', 0, &#96;có &#36;{soMain} thẻ &lt;main&gt;&#96;);
  if (/lorem ipsum/i.test(khongComment)) them('R12', khongComment.search(/lorem ipsum/i));
  loi.sort((x, y) =&gt; x.dong - y.dong || x.ma.localeCompare(y.ma));
  return loi;
}

export function lietKeHtml(goc, thu = goc, kq = []) {
  for (const t of readdirSync(thu).sort()) {
    const p = join(thu, t);
    if (statSync(p).isDirectory()) lietKeHtml(goc, p, kq); else if (t.endsWith('.html')) kq.push(p);
  }
  return kq;
}

if (process.argv[1] &amp;&amp; process.argv[1].endsWith('10-kiem-site.mjs')) {
  const goc = process.argv[2];
  if (!goc) { console.error('Dùng: node 10-kiem-site.mjs &lt;thư-mục-site&gt; [--tom]'); process.exit(2); }
  const tom = process.argv.includes('--tom');
  const dem = {}; let tong = 0;
  for (const f of lietKeHtml(goc)) {
    const ten = relative(goc, f).split(sep).join('/');
    const loi = kiemMotTrang(f, goc);
    if (!tom) {
      console.log(&#96;== &#36;{ten}  (&#36;{loi.length} lỗi)&#96;);
      for (const l of loi) console.log(&#96;  dòng &#36;{String(l.dong).padStart(2)}  &#36;{l.ma}  &#36;{LUAT[l.ma]}&#36;{l.ghiChu ? ' — ' + l.ghiChu : ''}&#96;);
    }
    for (const l of loi) { dem[l.ma] = (dem[l.ma] ?? 0) + 1; tong++; }
  }
  const chiTiet = Object.keys(dem).sort().map((k) =&gt; &#96;&#36;{k}×&#36;{dem[k]}&#96;).join(' ');
  console.log(&#96;TỔNG: &#36;{tong} lỗi&#36;{tong ? '  [' + chiTiet + ']' : ''}&#96;);
  process.exitCode = tong ? 1 : 0;
}</code></pre>
<p><strong><code>12-kiem-css.mjs</code></strong></p>
<pre><code class="language-javascript">// Mini CSS check: are the curly braces balanced, plus a few habits that hurt users.
// Usage: node 12-kiem-css.mjs &lt;file.css&gt;
// Only a supplement; for real validation use the W3C CSS Validator (jigsaw.w3.org/css-validator).
import { readFileSync } from 'node:fs';

export function kiemCss(css) {
  const bo = css.replace(/&#92;/&#92;*[&#92;s&#92;S]*?&#92;*&#92;//g, (m) =&gt; m.replace(/[^&#92;n]/g, ' ')); // strip comments, keep line numbers
  const vanDe = [];
  const ngan = []; // stack of open { signs: {dong, selector}
  let dong = 1, dau = 0;
  for (let i = 0; i &lt; bo.length; i++) {
    const c = bo[i];
    if (c === '&#92;n') dong++;
    if (c === '{') { ngan.push({ dong, sel: bo.slice(dau, i).trim().split('&#92;n').pop().trim() }); dau = i + 1; }
    else if (c === '}') { if (!ngan.length) vanDe.push({ dong, ma: 'C01', ghi: 'có "}" thừa, không có "{" tương ứng' }); else ngan.pop(); dau = i + 1; }
    else if (c === ';') dau = i + 1;
  }
  for (const m of ngan) vanDe.push({ dong: m.dong, ma: 'C01', ghi: &#96;khối "&#36;{m.sel} {" mở ở đây nhưng không bao giờ đóng — các luật sau nó bị nuốt/hiểu sai&#96; });
  const dongCuaViTri = (pos) =&gt; bo.slice(0, pos).split('&#92;n').length;
  for (const m of bo.matchAll(/outline&#92;s*:&#92;s*(none|0)&#92;b/g)) vanDe.push({ dong: dongCuaViTri(m.index), ma: 'C02', ghi: 'xoá viền focus (outline) — người dùng bàn phím mất dấu vị trí; nếu xoá phải thay bằng :focus-visible' });
  for (const m of bo.matchAll(/!important/g)) vanDe.push({ dong: dongCuaViTri(m.index), ma: 'C03', ghi: '!important — ép thắng cascade, rất khó sửa về sau' });
  for (const m of bo.matchAll(/(^|[;{&#92;s])width&#92;s*:&#92;s*(&#92;d+)px/g)) if (Number(m[2]) &gt;= 600) vanDe.push({ dong: dongCuaViTri(m.index), ma: 'C04', ghi: &#96;width: &#36;{m[2]}px cố định — màn hình hẹp sẽ bị cuộn ngang; dùng max-width hoặc %&#96; });
  return vanDe.sort((a, b) =&gt; a.dong - b.dong);
}

if (process.argv[1] &amp;&amp; process.argv[1].endsWith('12-kiem-css.mjs')) {
  const f = process.argv[2];
  const v = kiemCss(readFileSync(f, 'utf8'));
  console.log(&#96;&#36;{f}: &#36;{v.length} vấn đề&#96;);
  for (const x of v) console.log(&#96;  dòng &#36;{String(x.dong).padStart(2)}  &#36;{x.ma}  &#36;{x.ghi}&#96;);
}</code></pre>
<p><strong><code>30-nhan-xet.mjs</code></strong></p>
<pre><code class="language-javascript">// Toy "feedback grader": a USEFUL peer-review comment usually has
//   (1) something done well  (2) WHERE  (3) what to FIX  (4) WHY — and enough length to say something.
// Only a keyword heuristic to show the frame; a human reader is the real judge.
export const CAU = [
  'Nice site!',
  'The design is ugly and boring.',
  'Your images are too big.',
  'I think you should change everything.',
  'Good job. The navigation bar is clear and works on my phone. On the Contact page the form fields have no visible labels, so I did not know what to type in the second box. Consider adding a label above each field.',
  'On index.html the hero photo has no alt text (WAVE shows a red error). Please add a short description, for example alt="A cup of coffee on a wooden table", so screen reader users know what the photo shows. The colours are consistent, which makes the pages feel like one site.',
];
const RE = {
  khen: /&#92;b(good|great|nice|clear|clean|works?|well|consistent|readable|easy|love)&#92;b/i,
  cho: /&#92;b(page|header|footer|nav(igation)?|menu|button|form|hero|image|photo|section|heading|h[1-6]|line|css|layout|colou?rs?|font|link|alt)&#92;b|&#92;.html|&#92;.css/i,
  sua: /&#92;b(try|consider|could|would|should|please|add|change|use|replace|increase|reduce|move|make)&#92;b/i,
  lyDo: /&#92;b(because|so that|so|since|which)&#92;b/i,
  che: /&#92;b(ugly|boring|bad|terrible|stupid|hate)&#92;b/i,
};
export function cham(s) {
  const tu = s.trim().split(/&#92;s+/).length;
  const co = { khen: RE.khen.test(s), cho: RE.cho.test(s), sua: RE.sua.test(s), lyDo: RE.lyDo.test(s) };
  let diem = Object.values(co).filter(Boolean).length;
  const ghi = [];
  if (tu &lt; 15) { diem = Math.min(diem, 1); ghi.push('quá ngắn'); }
  if (RE.che.test(s) &amp;&amp; !co.cho) { diem = 0; ghi.push('chê chung chung, không chỉ chỗ nào'); }
  if (!co.cho) ghi.push('chưa chỉ ra Ở ĐÂU');
  if (!co.sua) ghi.push('chưa gợi ý sửa');
  if (!co.lyDo) ghi.push('chưa nói VÌ SAO');
  return { tu, co, diem, ghi };
}
if (process.argv[1] &amp;&amp; process.argv[1].endsWith('30-nhan-xet.mjs')) {
  CAU.forEach((s, i) =&gt; {
    const r = cham(s);
    console.log(&#96;#&#36;{i + 1} (&#36;{String(r.tu).padStart(2)} từ)  điểm &#36;{r.diem}/4  khen:&#36;{+r.co.khen} chỗ:&#36;{+r.co.cho} sửa:&#36;{+r.co.sua} lý do:&#36;{+r.co.lyDo}&#96;);
    console.log('    "' + s.slice(0, 70) + (s.length &gt; 70 ? '…' : '') + '"');
    if (r.ghi.length) console.log('    thiếu: ' + r.ghi.join('; '));
  });
}</code></pre>
<p><strong><code>40-git-nop.sh</code></strong> — optional, automates Step 10. The script copies from a <code>site-loi</code> folder next to it: name a <em>copy</em> of <code>gac-nho-loi</code> (unfixed, without <code>git init</code>) <code>site-loi</code>, then run <code>sh 40-git-nop.sh</code> (on Windows use Git Bash). It deletes and recreates a temporary <code>_kho-tam</code> folder next to the script.</p>
<pre><code class="language-bash">#!/bin/sh
# Simulates the "submit -&gt; feedback -&gt; fix -&gt; resubmit" loop with Git: one tag per submission, one commit per comment.
# Runs in a temporary repository (deleted at the end). No GitHub account needed.
set -e
AQUI=$(cd "$(dirname "$0")" &amp;&amp; pwd)
TMP="$AQUI/_kho-tam"
rm -rf "$TMP"; mkdir "$TMP"; cp -R "$AQUI/site-loi/." "$TMP/"
cd "$TMP"
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_SYSTEM=/dev/null
G="git -c user.name=Demo -c user.email=demo@example.invalid"
git init -q -b main
$G add -A
$G commit -q -m "feat: first full version of the cafe site"
$G tag -a v1.0-submit -m "Version submitted to Coursera"
echo "--- Kiem ban nop (v1.0-submit):"
node "$AQUI/10-kiem-site.mjs" . --tom || true

# Comment #1: the cafe photo has no alt
perl -pi -e 's|&lt;img src="img/cafe.svg"&gt;|&lt;img src="img/cafe.svg" alt="A white coffee cup on a wooden table"&gt;|' index.html
$G commit -q -am "fix(a11y): add alt text to the hero photo (peer feedback #1)"
# Comment #2: missing doctype, lang, viewport
perl -0pi -e 's|^&lt;html&gt;|&lt;!DOCTYPE html&gt;&#92;n&lt;html lang="vi"&gt;|' index.html
perl -pi -e 's|(&lt;meta charset="utf-8"&gt;)|$1&#92;n  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;|' index.html
$G commit -q -am "fix: add doctype, lang and viewport on the home page (peer feedback #2)"
# Comment #3: contact form has no labels
perl -0pi -e 's|for="ten"|for="name"|; s|(&lt;input type="email" name="email")|&lt;label for="email"&gt;Email&lt;/label&gt;&#92;n      &lt;input type="email" id="email" name="email"|; s|(&lt;textarea name="msg" id="msg"&gt;)|&lt;label for="msg"&gt;Message&lt;/label&gt;&#92;n      $1|; s|&lt;input type="email" id="email" name="email" placeholder="[^"]*"&gt;|&lt;input type="email" id="email" name="email"&gt;|' lien-he.html
$G commit -q -am "fix(a11y): connect labels to the contact form fields (peer feedback #3)"

echo "--- Cac commit sua theo nhan xet (v1.0-submit..HEAD):"
git log --format='  %s' v1.0-submit..HEAD
echo "--- Thay doi so voi ban da nop:"
git diff --stat v1.0-submit HEAD | sed 's/^/  /'
echo "--- Kiem lai sau khi sua (khong de loi cu quay lai):"
node "$AQUI/10-kiem-site.mjs" . --tom || true
$G tag -a v1.1-revised -m "Revised after peer review"
echo "--- Cac tag:"
git tag -n | sed 's/^/  /'
cd "$AQUI" &amp;&amp; rm -rf "$TMP"</code></pre>
<p><strong><code>50-checklist.html</code></strong> — open directly in the browser</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Checklist trước khi nộp — WED201c&lt;/title&gt;
  &lt;style&gt;
    body { font-family: system-ui, sans-serif; max-width: 42rem; margin: 2rem auto; padding: 0 1rem; line-height: 1.5; }
    h1 { font-size: 1.5rem; }
    li { list-style: none; margin: .4rem 0; }
    label { cursor: pointer; }
    .xong { color: #067a3c; font-weight: 700; }
    #dem { font-size: 1.1rem; }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;main&gt;
    &lt;h1&gt;Checklist trước khi nộp&lt;/h1&gt;
    &lt;p id="dem" aria-live="polite"&gt;0 / 0 mục&lt;/p&gt;
    &lt;ul id="ds"&gt;
      &lt;li&gt;&lt;label&gt;&lt;input type="checkbox"&gt; W3C HTML Validator: MỌI trang đều "No errors"&lt;/label&gt;&lt;/li&gt;
      &lt;li&gt;&lt;label&gt;&lt;input type="checkbox"&gt; W3C CSS Validator: không còn Error (Warning đã đọc và hiểu)&lt;/label&gt;&lt;/li&gt;
      &lt;li&gt;&lt;label&gt;&lt;input type="checkbox"&gt; WAVE: 0 Error ở mọi trang; Alert đã xem từng cái&lt;/label&gt;&lt;/li&gt;
      &lt;li&gt;&lt;label&gt;&lt;input type="checkbox"&gt; Chỉ dùng bàn phím (Tab) đi hết trang, luôn thấy viền focus&lt;/label&gt;&lt;/li&gt;
      &lt;li&gt;&lt;label&gt;&lt;input type="checkbox"&gt; Lighthouse (cửa sổ ẩn danh, Mobile): đã đọc từng mục bị trừ điểm&lt;/label&gt;&lt;/li&gt;
      &lt;li&gt;&lt;label&gt;&lt;input type="checkbox"&gt; Responsive: không cuộn ngang ở 320px, 768px, 1280px&lt;/label&gt;&lt;/li&gt;
      &lt;li&gt;&lt;label&gt;&lt;input type="checkbox"&gt; Console không có chữ đỏ; Network không có dòng 404&lt;/label&gt;&lt;/li&gt;
      &lt;li&gt;&lt;label&gt;&lt;input type="checkbox"&gt; Mọi liên kết nội bộ bấm được trên bản ĐÃ ĐƯA LÊN MẠNG&lt;/label&gt;&lt;/li&gt;
      &lt;li&gt;&lt;label&gt;&lt;input type="checkbox"&gt; Đối chiếu từng dòng rubric của đề với trang của mình&lt;/label&gt;&lt;/li&gt;
      &lt;li&gt;&lt;label&gt;&lt;input type="checkbox"&gt; Mở URL nộp bằng cửa sổ ẩn danh + điện thoại (4G)&lt;/label&gt;&lt;/li&gt;
    &lt;/ul&gt;
    &lt;script&gt;
      const ds = document.querySelectorAll('#ds input');
      const KHOA = 'wed201c-checklist-5-4';
      const cu = JSON.parse(localStorage.getItem(KHOA) || '[]');
      function capNhat() {
        const tick = [...ds].map((c) =&gt; c.checked);
        localStorage.setItem(KHOA, JSON.stringify(tick));
        const n = tick.filter(Boolean).length;
        const dem = document.getElementById('dem');
        dem.textContent = n + ' / ' + ds.length + ' mục' + (n === ds.length ? ' — sẵn sàng nộp!' : '');
        dem.className = n === ds.length ? 'xong' : '';
      }
      ds.forEach((c, i) =&gt; { c.checked = !!cu[i]; c.addEventListener('change', capNhat); });
      capNhat();
    &lt;/script&gt;
  &lt;/main&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p><strong><code>gac-nho-sua/index.html</code></strong></p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Gác Nhỏ Coffee — cà phê rang mộc&lt;/title&gt;
  &lt;link rel="stylesheet" href="css/style.css"&gt;
  &lt;script src="js/app.js" defer&gt;&lt;/script&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;header class="top"&gt;
    &lt;img src="img/logo.svg" alt="Logo Gác Nhỏ Coffee" width="120" height="40"&gt;
    &lt;nav aria-label="Chính"&gt;
      &lt;a href="index.html"&gt;Trang chủ&lt;/a&gt;
      &lt;a href="lien-he.html"&gt;Liên hệ&lt;/a&gt;
      &lt;a href="#menu"&gt;Thực đơn&lt;/a&gt;
    &lt;/nav&gt;
  &lt;/header&gt;
  &lt;main&gt;
    &lt;h1&gt;Gác Nhỏ Coffee&lt;/h1&gt;
    &lt;p class="hero"&gt;Cà phê rang mộc, ngồi lâu không ai đuổi.&lt;/p&gt;
    &lt;img src="img/cafe.svg" alt="Một tách cà phê trắng đặt trên bàn gỗ" width="640" height="320"&gt;
    &lt;h2 id="menu"&gt;Thực đơn hôm nay&lt;/h2&gt;
    &lt;table&gt;
      &lt;caption&gt;Giá đồ uống&lt;/caption&gt;
      &lt;thead&gt;&lt;tr&gt;&lt;th scope="col"&gt;Món&lt;/th&gt;&lt;th scope="col"&gt;Giá&lt;/th&gt;&lt;/tr&gt;&lt;/thead&gt;
      &lt;tbody&gt;
        &lt;tr&gt;&lt;td&gt;Cà phê sữa&lt;/td&gt;&lt;td&gt;25.000đ&lt;/td&gt;&lt;/tr&gt;
        &lt;tr&gt;&lt;td&gt;Bạc xỉu&lt;/td&gt;&lt;td&gt;29.000đ&lt;/td&gt;&lt;/tr&gt;
      &lt;/tbody&gt;
    &lt;/table&gt;
    &lt;h2 id="about"&gt;Về chúng tôi&lt;/h2&gt;
    &lt;p&gt;Quán nhỏ ở tầng hai, mở từ sáng tới tối, có ổ cắm ở mọi bàn.&lt;/p&gt;
    &lt;p&gt;&lt;a href="https://example.com/#gac-nho"&gt;Xem bản đồ đường đi tới quán&lt;/a&gt;&lt;/p&gt;
  &lt;/main&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p><strong><code>gac-nho-sua/lien-he.html</code></strong></p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Liên hệ — Gác Nhỏ Coffee&lt;/title&gt;
  &lt;link rel="stylesheet" href="css/style.css"&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;main&gt;
    &lt;h1&gt;Liên hệ&lt;/h1&gt;
    &lt;form action="#"&gt;
      &lt;label for="name"&gt;Họ tên&lt;/label&gt;
      &lt;input type="text" id="name" name="name" autocomplete="name"&gt;
      &lt;label for="email"&gt;Email&lt;/label&gt;
      &lt;input type="email" id="email" name="email" autocomplete="email"&gt;
      &lt;label for="msg"&gt;Lời nhắn&lt;/label&gt;
      &lt;textarea name="msg" id="msg"&gt;&lt;/textarea&gt;
      &lt;button type="submit"&gt;Gửi&lt;/button&gt;
    &lt;/form&gt;
  &lt;/main&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p><strong><code>gac-nho-sua/css/style.css</code></strong></p>
<pre><code class="language-css">body { font-family: Arial, sans-serif; color: #333; }
.top a { color: #0066cc; margin-right: 12px; }
.top a:focus-visible { outline: 3px solid #0a84ff; outline-offset: 2px; }
h1 { color: #6b3f1d; }
table { width: 100%; max-width: 720px; border-collapse: collapse; }
td { padding: 6px; border-bottom: 1px solid #ddd; color: #555; }
.hero {
  background: #f4e3c8;
  padding: 24px;
}
img { max-width: 100%; height: auto; }
label { display: block; margin-top: 12px; }
@media (max-width: 600px) {
  table { font-size: 0.95rem; }
}</code></pre>
<p><strong><code>gac-nho-sua/js/app.js</code></strong></p>
<pre><code class="language-javascript">// Mark that "JS ran" so CSS can add effects; the page still works without JS.
document.documentElement.classList.add('js');</code></pre>
<p><strong><code>gac-nho-sua/img/logo.svg</code></strong> — used by both the broken and the fixed version</p>
<pre><code class="language-html">&lt;svg xmlns="http://www.w3.org/2000/svg" width="120" height="40" viewBox="0 0 120 40"&gt;&lt;rect width="120" height="40" rx="8" fill="#6b3f1d"/&gt;&lt;circle cx="20" cy="20" r="9" fill="#f4e3c8"/&gt;&lt;rect x="38" y="16" width="70" height="8" rx="4" fill="#f4e3c8"/&gt;&lt;/svg&gt;</code></pre>
<p><strong><code>gac-nho-sua/img/cafe.svg</code></strong> — used by both the broken and the fixed version</p>
<pre><code class="language-html">&lt;svg xmlns="http://www.w3.org/2000/svg" width="640" height="320" viewBox="0 0 640 320"&gt;&lt;rect width="640" height="320" fill="#f4e3c8"/&gt;&lt;ellipse cx="320" cy="230" rx="150" ry="28" fill="#c9a77a"/&gt;&lt;path d="M230 120h180v80a90 70 0 0 1-180 0z" fill="#fff"/&gt;&lt;path d="M410 140h30a30 30 0 0 1 0 60h-30" fill="none" stroke="#fff" stroke-width="14"/&gt;&lt;rect x="236" y="126" width="168" height="26" fill="#6b3f1d"/&gt;&lt;/svg&gt;</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Take the <strong>worst page</strong> in your project (or the <code>gac-nho-loi</code> you typed in Step 1). Save <code>10-kiem-site.mjs</code> from the Appendix, then run <code>node 10-kiem-site.mjs &lt;folder&gt;</code> and note the number of errors per Rxx code.</li>
<li>Paste <strong>two pages</strong> into the W3C HTML Validator. Make a small three-column table: message — what it means — how you fixed it. Both pages must reach "No errors".</li>
<li>Run WAVE on the home page, press Tab through the page, then run Lighthouse in an incognito window. For each tool pick <em>one</em> real problem and fix it.</li>
<li>Write <strong>one peer-review comment</strong> in English about your own page (as if you were a stranger), covering all four parts Praise – Point – Propose – Purpose, then run <code>node 30-nhan-xet.mjs</code> (file in the Appendix; add your sentence to the <code>CAU</code> array) and see its score.</li>
<li>Create the tag <code>v1.0-submit</code>, fix one comment in its own commit, then run <code>git log</code> and <code>git diff --stat v1.0-submit HEAD</code>.</li>
</ol>
<p><strong>Done when:</strong> (a) the checker prints <code>TỔNG: 0 lỗi</code> on every page, (b) both pages pasted into the validator show "No errors", (c) <code>git log v1.0-submit..HEAD</code> prints at least one commit mentioning "feedback", and (d) your English comment scores 4/4 on the toy grader <em>and</em> you find it useful when you reread it.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">validation</span><span class="v">Checking that code follows the standard syntax, using tools such as the W3C Validator.</span></div>
<div class="kv"><span class="k">peer review</span><span class="v">Learners grade each other's work against a rubric.</span></div>
<div class="kv"><span class="k">rubric</span><span class="v">A list of criteria with clearly described score levels, used to grade fairly.</span></div>
<div class="kv"><span class="k">WAVE</span><span class="v">A tool that draws accessibility error and alert icons on top of your own page.</span></div>
<div class="kv"><span class="k">Lighthouse</span><span class="v">A Chrome tool that scores performance, accessibility, best practices and SEO.</span></div>
<div class="kv"><span class="k">regression</span><span class="v">Fixing one place breaks another; so after fixing you re-check the whole set.</span></div>
<div class="kv"><span class="k">tag</span><span class="v">A bookmark placed on a Git commit, often marking the submitted/released version.</span></div>
<div class="kv"><span class="k">Definition of Done</span><span class="v">A list of conditions the team agrees on before calling a task finished.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>No single tool catches everything: the validator checks syntax, WAVE/Lighthouse check part of accessibility and quality, while responsiveness, links, upper/lower case and the rubric must be checked by hand.</li>
<li>Check from syntax upward (HTML/CSS → accessibility → Lighthouse → responsive → rubric), check EVERY page and check the PUBLISHED version too.</li>
<li>One missing <code>}</code> or one wrong letter case can break responsiveness or images — and the naked eye does not see it; that is why a checker helps.</li>
<li>Peer review: read the rubric first, check with tools, grade each criterion, write comments with Praise – Point – Propose – Purpose; open strangers' links in an incognito window.</li>
<li>Revising: verify, classify, one commit per comment, tag the submitted version, re-run the whole checklist; feedback is one source, not the entire to-do list.</li>
<li>Submit early and clean; the README, tag and CV line must state only what you truly did and checked.</li>
</ul>

<a class="link-card" href="https://www.coursera.org/learn/web-design-project" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera — Web Design for Everybody Capstone (MOOC 5)</span><span class="lc-sub">The official MOOC page: the brief, the rubric and the peer-review rules — the highest authority for your submission.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Debugging_HTML" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">MDN — Debugging HTML</span><span class="lc-sub">MDN guide to finding and fixing HTML errors, including how to use and read the validator.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Debugging_CSS" target="_blank" rel="noopener">
  <span class="lc-ico">🎨</span>
  <span class="lc-body"><span class="lc-title">MDN — Debugging CSS</span><span class="lc-sub">MDN guide to finding CSS errors with DevTools and the validator; remember the validator does not measure accessibility.</span></span>
</a>
<a class="link-card" href="https://wave.webaim.org/" target="_blank" rel="noopener">
  <span class="lc-ico">♿</span>
  <span class="lc-body"><span class="lc-title">WAVE — Web Accessibility Evaluation Tool</span><span class="lc-sub">WebAIM's tool and browser extension that shows accessibility problems right on the page.</span></span>
</a>
<a class="link-card" href="https://developer.chrome.com/docs/lighthouse/overview" target="_blank" rel="noopener">
  <span class="lc-ico">🔦</span>
  <span class="lc-body"><span class="lc-title">Lighthouse overview (Chrome for Developers)</span><span class="lc-sub">Official documentation on running Lighthouse and reading its report.</span></span>
</a>
<a class="link-card" href="https://learner.coursera.help/hc/en-us/articles/208280036-Coursera-Code-of-Conduct" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Coursera Code of Conduct</span><span class="lc-sub">The conduct rules the course requires you to follow when submitting and grading.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/book/en/v2/Git-Basics-Tagging" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">Pro Git — Tagging</span><span class="lc-sub">How to tag a release or a submitted version in Git.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">WED201c · Chương 5 · Bài 5.4 · MOOC 5 Capstone · buổi 12 · CLO5</span>
<h2>Trước khi nộp: kiểm chuẩn bằng bốn bộ công cụ, chấm chéo có bằng chứng, sửa theo nhận xét có kiểm soát, rồi nộp và đưa vào portfolio/CV</h2>
<p class="lead">Dựng xong trang chưa phải là xong bài. Ở pha cuối của Capstone, bạn phải chứng minh trang <em>đạt chuẩn</em> (validation = kiểm chuẩn), chịu được ánh mắt của người lạ (peer review = chấm chéo), biết sửa khi bị góp ý (revise = sửa lại) và biết nộp (submit) sao cho kết quả không hỏng ở phút chót. Bài này cho bạn một quy trình lặp lại được: một checklist chạy bằng công cụ thật, một cách đọc rubric và viết nhận xét hữu ích, một cách xử lý góp ý bằng Git, và một cách biến bài nộp thành dòng đáng giá trong CV.</p>
<p>Phần này ứng với <strong>MOOC 5 (Web Design for Everybody Capstone), các module "Validation &amp; review" và "Revise &amp; submit", buổi 12 trên FLM, CLO5</strong>. Theo bản đồ buổi của FLM, buổi 12 gồm M6–M8 của MOOC 5; tôi chưa kiểm được tên module chính xác và nội dung từng video trên Coursera nên coi đây là bản khớp gần nhất. <strong>Đề bài và rubric (bảng tiêu chí chấm) chính thức nằm ở trang MOOC 5 — luôn lấy chúng làm chuẩn cao nhất; bài này dạy cách làm, không thay đề.</strong> Pha trước: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-3-pha-code">bài 5.3 (viết mã)</a>. Bài sau: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-5-lab">bài 5.5 (Lab chương 5 + Mốc dự án 5)</a> — nơi bạn áp tất cả lên đề tài của mình.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Kiểm chuẩn</span><span class="lz-d">HTML, CSS, WAVE, Lighthouse, responsive — mỗi công cụ bắt một loại lỗi khác nhau.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đưa lên mạng + kiểm lại</span><span class="lz-d">Kiểm bản ĐÃ ĐĂNG, không chỉ bản trên máy.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Nộp + chấm chéo</span><span class="lz-d">Bài bạn được người khác chấm; bạn chấm bài người khác bằng rubric.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Sửa theo nhận xét</span><span class="lz-d">Phân loại, sửa từng việc một commit, kiểm lại.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Nộp lại + portfolio</span><span class="lz-d">Bản cuối có tag, README, dòng CV.</span></div>
</div>

<h3>Phần 0 — Vì sao có một pha riêng cho việc "kiểm và nộp"</h3>
<p><strong>Liên tưởng:</strong> nhà hàng trước giờ mở cửa. Đầu bếp nấu món ngon chưa đủ — quản lý còn đi một vòng: bàn đã lau chưa, bảng giá có sai không, cửa sau có khoá không. Bạn là cả đầu bếp lẫn quản lý của trang web: tới đây bạn đổi mũ từ "người làm" sang "người kiểm".</p>
<p><strong>Tình huống thật.</strong> Nhóm SWP391 demo cho giảng viên. Trên máy cả nhóm chạy đẹp. Lên lớp mở bằng máy chiếu: ảnh nền không hiện vì đường dẫn <code>Img/bg.png</code> trong khi tệp tên <code>img/bg.png</code> (chữ hoa/thường — sẽ làm rõ ở Phần 1). Không ai thấy lỗi suốt tuần vì máy Windows/macOS thường bỏ qua hoa/thường, còn máy chủ Linux thì không. Cả nhóm mất điểm giao diện vì một chữ "I".</p>
<p><strong>Nếu… thì sao?</strong> Nếu bỏ pha này: lỗi vặt (thiếu <code>alt</code>, id trùng, liên kết gãy) lọt vào bài nộp. Người chấm chéo — một người lạ, thường mở bài của bạn trong vài phút — gặp ngay lỗi đầu tiên và ấn tượng xấu kéo theo các tiêu chí còn lại. Nếu có pha này: bạn tự bắt lỗi khi chúng còn rẻ, và bạn cũng biết cách bắt lỗi ở bài người khác.</p>
<p><strong>Tại sao quan trọng với việc thi.</strong> Theo quy định môn học (FLM), bạn phải có chứng chỉ của <em>mọi</em> MOOC mới được dự thi cuối kỳ, và nếu xong mọi MOOC trước hạn bạn được cộng 1 điểm Bonus. MOOC 5 là MOOC cuối, có phần chấm chéo — tức điểm của bạn phụ thuộc vào người khác chấm xong. Vì vậy: nộp sớm, nộp sạch lỗi, và đừng để sát hạn. Cách tính điểm đầy đủ xem <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d0-4-bat-dau-tai-day">bài 0.4</a>.</p>

<h3>Phần 1 — Checklist trước khi nộp: bốn bộ công cụ, bốn loại lỗi</h3>
<p>Ý quan trọng nhất của cả bài: <strong>không có công cụ nào bắt hết lỗi</strong>. Mỗi công cụ là một "kính lúp" nhìn một khía cạnh. Muốn chắc, phải dùng đủ bộ.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 5 — Đối chiếu rubric (người)</span><span class="lz-v">Trang có làm ĐÚNG những gì đề yêu cầu không (số trang, thành phần, nội dung)? Chỉ người đọc đề mới trả lời được.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 — Responsive + máy thật (người + DevTools)</span><span class="lz-v">Không cuộn ngang, chữ đọc được, nút bấm được ở nhiều bề rộng và trên điện thoại thật.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 — Chất lượng: Lighthouse</span><span class="lz-v">Điểm và gợi ý về hiệu năng, trợ năng, thực hành tốt, SEO.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 — Trợ năng: WAVE + bàn phím</span><span class="lz-v">Thiếu alt, thiếu label, tương phản thấp, mất viền focus.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 1 — Cú pháp: W3C HTML + CSS Validator</span><span class="lz-v">Thẻ đóng/mở đúng, id không trùng, thuộc tính và giá trị CSS hợp lệ.</span></div>
</div>
<p>Cách dùng: làm từ <strong>dưới lên</strong>. Lỗi cú pháp (tầng 1) hay kéo theo lỗi ở các tầng trên — một thẻ chưa đóng có thể làm cả bố cục xô lệch, rồi Lighthouse báo đủ thứ. Sửa tầng dưới trước, chạy lại, rồi mới lên tầng trên.</p>

<h3>1a — Ma trận: lỗi nào do công cụ nào bắt</h3>
<p>Bảng dưới đây là thứ nên dán lên tường. Đọc dòng "CSS validator và outline" trước: nó cho thấy vì sao phải dùng nhiều công cụ.</p>
<table>
<thead><tr><th>Loại lỗi</th><th>W3C HTML</th><th>W3C CSS</th><th>WAVE</th><th>Lighthouse</th><th>Mắt + tay</th></tr></thead>
<tbody>
<tr><td>Thẻ không đóng, lồng sai, id trùng</td><td>Bắt</td><td>—</td><td>—</td><td>—</td><td>Khó thấy</td></tr>
<tr><td>Thiếu thuộc tính <code>alt</code></td><td>Bắt</td><td>—</td><td>Bắt</td><td>Bắt</td><td>Thấy nếu tắt ảnh</td></tr>
<tr><td>Nội dung <code>alt</code> dở ("img123.jpg")</td><td>Không</td><td>—</td><td>Có thể cảnh báo</td><td>Không</td><td>Phải đọc</td></tr>
<tr><td>Chữ xám nhạt trên nền trắng (tương phản thấp)</td><td>Không</td><td>Không</td><td>Bắt</td><td>Bắt</td><td>Khó với mắt tốt</td></tr>
<tr><td><code>outline: none</code> làm mất viền focus</td><td>Không</td><td>Không (hợp lệ!)</td><td>Không</td><td>Không chắc</td><td>Bắt bằng phím Tab</td></tr>
<tr><td>Thiếu meta viewport</td><td>Không</td><td>—</td><td>Không</td><td>Có thể nhắc</td><td>Device mode</td></tr>
<tr><td>Liên kết gãy, sai hoa/thường</td><td>Không</td><td>Không</td><td>Không</td><td>Không</td><td>Bấm thử; Network 404</td></tr>
<tr><td>Dấu <code>}</code> thiếu trong CSS</td><td>—</td><td>Có thể báo</td><td>—</td><td>—</td><td>Thấy luật "mất tác dụng"</td></tr>
<tr><td>Cuộn ngang trên điện thoại</td><td>Không</td><td>Không</td><td>Không</td><td>Không</td><td>Device mode + máy thật</td></tr>
<tr><td>Làm sai yêu cầu của đề</td><td>Không</td><td>Không</td><td>Không</td><td>Không</td><td>Đối chiếu rubric</td></tr>
</tbody>
</table>
<p>(Ô "—" là công cụ đó không nhìn vào khía cạnh ấy. "Có thể" nghĩa là tuỳ phiên bản công cụ; hãy đọc báo cáo thật trên máy bạn.)</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Validator báo xanh nghĩa là trang tốt".</strong> "No errors" chỉ nói <em>cú pháp đúng</em>. Một trang có thể hợp lệ 100% mà thiếu viewport, chữ khó đọc, nút bấm không dùng được bằng bàn phím và liên kết gãy. Ngược lại, vài cảnh báo của validator có thể bỏ qua nếu bạn hiểu lý do. Coi validator là cửa kiểm vé, không phải bài chấm chất lượng.</p></div>

<h3>1b — Mini-checker: tự viết một "máy kiểm tĩnh" để thấy rõ cái gì công cụ bắt được</h3>
<p>Bạn là dân Node.js nên làm quen với ý này: các công ty chạy kiểm tự động mỗi lần đẩy mã (xem "Ở công ty làm thế nào"). Dưới đây là một máy kiểm nhỏ (hơn 100 dòng) đọc mọi tệp <code>.html</code> trong một thư mục và báo 13 luật hay mất điểm. Nó <strong>không thay</strong> validator hay WAVE — nó là bản đồ để bạn hiểu từng loại lỗi, và nó bắt được hai thứ mà không công cụ nào ở bảng trên bắt: liên kết/tệp không tồn tại và sai hoa/thường.</p>
<p>Đầu tiên là các luật (mỗi mã R01…R13 là một câu hỏi "trang có thiếu điều này không?"), và hàm kiểm tên tệp đúng chữ hoa/thường:</p>
<pre><code class="language-javascript">export const LUAT = {
  R01: 'thiếu &lt;!DOCTYPE html&gt;',
  R02: '&lt;html&gt; thiếu thuộc tính lang',
  R03: 'thiếu &lt;title&gt; hoặc &lt;title&gt; rỗng',
  R04: 'thiếu &lt;meta name="viewport"&gt;',
  R05: '&lt;img&gt; thiếu alt',
  R06: 'id bị trùng',
  R07: 'số thẻ &lt;h1&gt; không bằng 1',
  R08: 'nhảy cấp tiêu đề (vd h1 -&gt; h3)',
  R09: 'ô nhập không có &lt;label&gt; khớp',
  R10: 'liên kết/tệp cục bộ không tồn tại (kể cả sai HOA/thường)',
  R11: 'liên kết giữ chỗ href="#" hoặc chữ "click here"',
  R12: 'còn chữ giữ chỗ lorem ipsum',
  R13: 'số thẻ &lt;main&gt; không bằng 1',
};

const dongTai = (txt, pos) =&gt; txt.slice(0, pos).split('&#92;n').length;

// Kiểm một tên đường dẫn có tồn tại ĐÚNG chữ hoa/thường không (máy Windows/macOS hay bỏ qua, server Linux thì không).
export function tonTaiDungHoa(goc, duongTuongDoi) {
  const parts = duongTuongDoi.split('/').filter((p) =&gt; p &amp;&amp; p !== '.');
  let cur = goc;
  for (const p of parts) {
    if (p === '..') { cur = dirname(cur); continue; }
    if (!existsSync(cur) || !statSync(cur).isDirectory()) return false;
    if (!readdirSync(cur).includes(p)) return false;
    cur = join(cur, p);
  }
  return existsSync(cur);
}</code></pre>
<p>Điểm đáng đọc kỹ ở <code>tonTaiDungHoa</code>: nó <em>không</em> dùng <code>existsSync</code> thẳng trên cả đường dẫn, vì trên Windows/macOS <code>existsSync("img/Logo.svg")</code> trả <code>true</code> dù tệp thật tên <code>logo.svg</code>. Hàm này đi từng đoạn tên và so với danh sách thật do <code>readdirSync</code> trả về — cách duy nhất để mô phỏng máy chủ Linux trên máy của bạn.</p>
<p>Phần lõi: duyệt các thẻ, ghi lỗi vào danh sách. Đây là đoạn kiểm <code>&lt;img&gt;</code> thiếu <code>alt</code>, id trùng, nhảy cấp tiêu đề, ô nhập thiếu nhãn, và liên kết gãy:</p>
<pre><code class="language-javascript">  for (const m of khongComment.matchAll(/&lt;([a-zA-Z][a-zA-Z0-9]*)&#92;b([^&gt;]*)&gt;/g)) {
    const ten = m[1].toLowerCase(), a = attrs(m[2]);
    if (a.id !== undefined) { if (ids.has(a.id)) them('R06', m.index, &#96;id="&#36;{a.id}" (đã dùng ở dòng &#36;{ids.get(a.id)})&#96;); else ids.set(a.id, dongTai(txt, m.index)); }
    if (ten === 'img' &amp;&amp; !('alt' in a)) them('R05', m.index, &#96;&lt;img src="&#36;{a.src ?? ''}"&gt;&#96;);
    if (ten === 'h1') soH1++;
    if (ten === 'main') soMain++;
    if (/^h[1-6]$/.test(ten)) {
      const c = Number(ten[1]), truoc = mucTieuDe.at(-1);
      if (truoc &amp;&amp; c &gt; truoc + 1) them('R08', m.index, &#96;h&#36;{truoc} -&gt; h&#36;{c}&#96;);
      mucTieuDe.push(c);
    }
    if (ten === 'input' &amp;&amp; !['hidden', 'submit', 'button', 'reset', 'image'].includes((a.type ?? 'text').toLowerCase())) {
      if (!a.id || !nhan.has(a.id)) them('R09', m.index, &#96;&lt;input name="&#36;{a.name ?? ''}"&gt; không có label for="&#36;{a.id ?? '...'}"&#96;);
    }
    if (ten === 'textarea' || ten === 'select') { if (!a.id || !nhan.has(a.id)) them('R09', m.index, &#96;&lt;&#36;{ten} name="&#36;{a.name ?? ''}"&gt;&#96;); }
    const dich = ten === 'a' || ten === 'link' ? a.href : (ten === 'img' || ten === 'script') ? a.src : undefined;
    if (dich !== undefined) {
      if (ten === 'a' &amp;&amp; dich === '#') them('R11', m.index, 'href="#"');
      else if (!/^(https?:|mailto:|tel:|#|data:|&#92;/&#92;/)/i.test(dich) &amp;&amp; dich !== '') {
        const sach = dich.split('#')[0].split('?')[0];
        if (sach &amp;&amp; !tonTaiDungHoa(thuMucTrang, decodeURI(sach))) them('R10', m.index, &#96;"&#36;{dich}" không có trong thư mục&#96;);
      }
    }
  }</code></pre>
<p>Giờ chạy thử trên <strong>bản có lỗi</strong> (<code>site-loi</code>: một quán cà phê hai trang mà tôi cố ý làm hỏng 18 chỗ) rồi trên <strong>bản đã sửa</strong> (<code>site-sua</code>). Mã đầy đủ của trang lỗi có ở phần "Chạy thử từng bước" bên dưới; mã đầy đủ của bản sửa và của các script nằm ở "Phụ lục — mã đầy đủ" gần cuối bài.</p>
<pre><code class="language-bash">node 10-kiem-site.mjs site-loi</code></pre>
<div class="out">== index.html  (14 lỗi)
  dòng  1  R01  thiếu &lt;!DOCTYPE html&gt;
  dòng  1  R02  &lt;html&gt; thiếu thuộc tính lang
  dòng  1  R04  thiếu &lt;meta name="viewport"&gt;
  dòng  1  R07  số thẻ &lt;h1&gt; không bằng 1 — có 2 thẻ &lt;h1&gt;
  dòng  1  R13  số thẻ &lt;main&gt; không bằng 1 — có 0 thẻ &lt;main&gt;
  dòng  6  R10  liên kết/tệp cục bộ không tồn tại (kể cả sai HOA/thường) — "js/app.js" không có trong thư mục
  dòng 10  R10  liên kết/tệp cục bộ không tồn tại (kể cả sai HOA/thường) — "img/Logo.svg" không có trong thư mục
  dòng 12  R10  liên kết/tệp cục bộ không tồn tại (kể cả sai HOA/thường) — "lien-he.htm" không có trong thư mục
  dòng 13  R11  liên kết giữ chỗ href="#" hoặc chữ "click here" — href="#"
  dòng 17  R05  &lt;img&gt; thiếu alt — &lt;img src="img/cafe.svg"&gt;
  dòng 18  R08  nhảy cấp tiêu đề (vd h1 -&gt; h3) — h1 -&gt; h3
  dòng 23  R06  id bị trùng — id="menu" (đã dùng ở dòng 18)
  dòng 24  R12  còn chữ giữ chỗ lorem ipsum
  dòng 25  R11  liên kết giữ chỗ href="#" hoặc chữ "click here" — chữ liên kết "click here"
== lien-he.html  (4 lỗi)
  dòng  1  R03  thiếu &lt;title&gt; hoặc &lt;title&gt; rỗng
  dòng 13  R09  ô nhập không có &lt;label&gt; khớp — &lt;input name="name"&gt; không có label for="name"
  dòng 14  R09  ô nhập không có &lt;label&gt; khớp — &lt;input name="email"&gt; không có label for="..."
  dòng 15  R09  ô nhập không có &lt;label&gt; khớp — &lt;textarea name="msg"&gt;
TỔNG: 18 lỗi  [R01×1 R02×1 R03×1 R04×1 R05×1 R06×1 R07×1 R08×1 R09×3 R10×3 R11×2 R12×1 R13×1]</div>
<pre><code class="language-bash">node 10-kiem-site.mjs site-sua</code></pre>
<div class="out">== index.html  (0 lỗi)
== lien-he.html  (0 lỗi)
TỔNG: 0 lỗi</div>
<p>Hãy nhìn kỹ hai dòng <code>R10</code> ở <code>index.html</code>: <code>img/Logo.svg</code> và <code>lien-he.htm</code>. Trên máy bạn, trang vẫn <em>hiển thị logo</em> (nếu máy không phân biệt hoa/thường) — mắt không thấy lỗi, chỉ có phép so tên thật mới thấy. Còn <code>lien-he.htm</code> thì thiếu một chữ <code>l</code> ở đuôi, bấm vào sẽ 404.</p>

<h3>1c — W3C HTML Validator: dùng đúng và đọc đúng</h3>
<p>Phần cơ bản (validator là gì, đọc một thông báo) bạn đã học ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">bài 1.8</a>. Ở đây là phần dành riêng cho pha nộp bài.</p>
<ol>
<li><strong>Ba cách đưa mã vào</strong> (tên nhãn đổi nhẹ theo phiên bản trang): nhập <em>địa chỉ</em> (address/URI) của trang đã đăng; <em>tải tệp lên</em> (file upload); hoặc <em>dán mã</em> (direct input / text input). Khi trang chưa đăng lên mạng, dùng "dán mã". Khi đã đăng, dùng địa chỉ — đây là cách kiểm đúng thứ người chấm sẽ thấy.</li>
<li><strong>Kiểm MỌI trang, không chỉ <code>index.html</code>.</strong> Site nhiều trang mà chỉ validate trang chủ là lỗi phổ biến nhất của người nộp bài.</li>
<li><strong>Ba loại thông báo:</strong> <em>Error</em> (lỗi — phải sửa), <em>Warning</em> (cảnh báo — đọc và quyết định), <em>Info</em> (thông tin). Trang sạch hiện dòng: <code>Document checking completed. No errors or warnings to show.</code></li>
<li><strong>Sửa lỗi đầu tiên trước, rồi kiểm lại.</strong> Một thẻ thiếu có thể sinh một chuỗi lỗi phía sau (validator hiểu sai phần còn lại). Sửa lỗi đầu tiên, nhiều khi cả chục lỗi biến mất.</li>
<li><strong>Trang tạo bằng JavaScript:</strong> validator đọc mã nguồn máy chủ gửi về, <em>không</em> chạy JS. Phần HTML do <code>innerHTML</code> sinh ra không được kiểm — bạn tự soát phần đó.</li>
</ol>
<p>Sáu thông báo kinh điển trong bài sinh viên (lời lẽ trong validator có thể khác chút; nó dùng dấu nháy cong):</p>
<table>
<thead><tr><th>Thông báo (gần đúng)</th><th>Nghĩa là gì</th><th>Cách sửa</th></tr></thead>
<tbody>
<tr><td><code>Start tag seen without seeing a doctype first. Expected &lt;!DOCTYPE html&gt;.</code></td><td>Thiếu dòng khai báo kiểu tài liệu ở đầu</td><td>Thêm <code>&lt;!DOCTYPE html&gt;</code> làm dòng đầu tiên</td></tr>
<tr><td><code>Consider adding a lang attribute to the html start tag…</code> (Warning)</td><td>Chưa khai báo ngôn ngữ trang</td><td><code>&lt;html lang="vi"&gt;</code></td></tr>
<tr><td><code>An img element must have an alt attribute, except under certain conditions.</code></td><td>Ảnh thiếu <code>alt</code></td><td>Thêm <code>alt</code> mô tả; ảnh trang trí dùng <code>alt=""</code></td></tr>
<tr><td><code>Duplicate ID menu.</code></td><td>Hai phần tử cùng <code>id</code></td><td>Đổi để mỗi <code>id</code> chỉ xuất hiện một lần trong trang</td></tr>
<tr><td><code>Element head is missing a required instance of child element title.</code></td><td>Thiếu thẻ <code>&lt;title&gt;</code></td><td>Thêm <code>&lt;title&gt;</code> riêng cho từng trang</td></tr>
<tr><td><code>Stray end tag div.</code> / <code>Element div not allowed as child of element ul…</code></td><td>Thẻ đóng thừa / lồng sai chỗ</td><td>Đếm lại cặp mở–đóng; trong <code>ul</code> chỉ để <code>li</code></td></tr>
</tbody>
</table>
<p>Lưu ý ngược lại: với <code>site-loi</code> của chúng ta, validator <strong>không</strong> báo thiếu viewport, không báo liên kết <code>lien-he.htm</code> gãy, không báo hai thẻ <code>&lt;h1&gt;</code>. Đó là lý do bảng 1a cần các cột khác. (Muốn kiểm liên kết gãy trên site đã đăng, W3C có một công cụ riêng gọi là Link Checker.)</p>

<h3>1d — W3C CSS Validator: ba điều bất ngờ</h3>
<p>Công cụ ở <code>jigsaw.w3.org/css-validator</code> cũng cho nhập bằng địa chỉ, tải tệp hoặc dán mã. Ba điều cần biết:</p>
<ul>
<li><strong>Nó chỉ kiểm cú pháp và giá trị hợp lệ</strong>: thuộc tính viết sai (<code>colour</code> thay vì <code>color</code>), giá trị sai, thiếu dấu. Nó <em>không biết</em> viền focus bị xoá hay chữ có đủ tương phản: <code>outline: none</code> hợp lệ 100% về cú pháp.</li>
<li><strong>Warning ≠ Error.</strong> Cảnh báo (vd về tiền tố <code>-webkit-</code>) không làm trang hỏng. Lỗi mới cần sửa.</li>
<li><strong>Có thể báo lỗi sai với cú pháp rất mới</strong> (vd CSS lồng nhau, <code>:has()</code>…) vì công cụ cập nhật chậm hơn trình duyệt. Với bài nộp Capstone, tránh dùng thứ quá mới để khỏi mất điểm oan; nếu vẫn dùng, kiểm trên MDN và ghi chú trong README.</li>
</ul>
<p>Vì CSS validator có thể không "kêu" khi thiếu một dấu <code>}</code>, hãy tự kiểm thêm. Mini-checker CSS dưới đây đếm ngoặc bằng một ngăn xếp (stack) — mỗi <code>{</code> đẩy vào, mỗi <code>}</code> lấy ra — và cảnh báo vài thói quen xấu:</p>
<pre><code class="language-javascript">export function kiemCss(css) {
  const bo = css.replace(/&#92;/&#92;*[&#92;s&#92;S]*?&#92;*&#92;//g, (m) =&gt; m.replace(/[^&#92;n]/g, ' ')); // bỏ comment, giữ số dòng
  const vanDe = [];
  const ngan = []; // ngăn xếp các dấu { đang mở: {dong, selector}
  let dong = 1, dau = 0;
  for (let i = 0; i &lt; bo.length; i++) {
    const c = bo[i];
    if (c === '&#92;n') dong++;
    if (c === '{') { ngan.push({ dong, sel: bo.slice(dau, i).trim().split('&#92;n').pop().trim() }); dau = i + 1; }
    else if (c === '}') { if (!ngan.length) vanDe.push({ dong, ma: 'C01', ghi: 'có "}" thừa, không có "{" tương ứng' }); else ngan.pop(); dau = i + 1; }
    else if (c === ';') dau = i + 1;
  }
  for (const m of ngan) vanDe.push({ dong: m.dong, ma: 'C01', ghi: &#96;khối "&#36;{m.sel} {" mở ở đây nhưng không bao giờ đóng — các luật sau nó bị nuốt/hiểu sai&#96; });
  const dongCuaViTri = (pos) =&gt; bo.slice(0, pos).split('&#92;n').length;
  for (const m of bo.matchAll(/outline&#92;s*:&#92;s*(none|0)&#92;b/g)) vanDe.push({ dong: dongCuaViTri(m.index), ma: 'C02', ghi: 'xoá viền focus (outline) — người dùng bàn phím mất dấu vị trí; nếu xoá phải thay bằng :focus-visible' });
  for (const m of bo.matchAll(/!important/g)) vanDe.push({ dong: dongCuaViTri(m.index), ma: 'C03', ghi: '!important — ép thắng cascade, rất khó sửa về sau' });
  for (const m of bo.matchAll(/(^|[;{&#92;s])width&#92;s*:&#92;s*(&#92;d+)px/g)) if (Number(m[2]) &gt;= 600) vanDe.push({ dong: dongCuaViTri(m.index), ma: 'C04', ghi: &#96;width: &#36;{m[2]}px cố định — màn hình hẹp sẽ bị cuộn ngang; dùng max-width hoặc %&#96; });
  return vanDe.sort((a, b) =&gt; a.dong - b.dong);</code></pre>
<pre><code class="language-bash">node 12-kiem-css.mjs site-loi/css/style.css</code></pre>
<div class="out">site-loi/css/style.css: 6 vấn đề
  dòng  3  C02  xoá viền focus (outline) — người dùng bàn phím mất dấu vị trí; nếu xoá phải thay bằng :focus-visible
  dòng  4  C03  !important — ép thắng cascade, rất khó sửa về sau
  dòng  5  C04  width: 720px cố định — màn hình hẹp sẽ bị cuộn ngang; dùng max-width hoặc %
  dòng  6  C03  !important — ép thắng cascade, rất khó sửa về sau
  dòng  7  C01  khối ".hero {" mở ở đây nhưng không bao giờ đóng — các luật sau nó bị nuốt/hiểu sai
  dòng  9  C03  !important — ép thắng cascade, rất khó sửa về sau</div>
<pre><code class="language-bash">node 12-kiem-css.mjs site-sua/css/style.css</code></pre>
<div class="out">site-sua/css/style.css: 0 vấn đề</div>
<p>Dòng <code>C01</code> là kẻ gây hại nhất. Khối <code>.hero {</code> không đóng, nên trình duyệt đọc các luật phía sau (<code>.card</code>, và cả <code>@media (max-width: 600px)</code>) <em>như nằm bên trong</em> <code>.hero</code>: luật thu nhỏ bảng không còn tác dụng, và không có thông báo nào màu đỏ cả. (Trình duyệt khác hay phiên bản cũ có thể xử lý phần bị "nuốt" khác nhau; kết luận không đổi: đừng để ngoặc mất cân bằng.)</p>
<p><strong>Cẩn thận: <code>site-loi</code> còn một lỗi thứ hai, độc lập với dấu <code>}</code> — thiếu meta viewport.</strong> Không có thẻ này, trình duyệt điện thoại (và device mode) giả vờ màn hình rộng khoảng 980px, dựng trang ở bề rộng đó rồi <em>thu nhỏ</em> cho vừa. Khi ấy <code>@media (max-width: 600px)</code> không khớp dù ngoặc đủ hay thiếu, và bảng 720px cũng không gây cuộn ngang vì 720 &lt; 980 — chỉ thấy chữ bé tí. Trình duyệt desktop thì bỏ qua thẻ viewport, bề rộng bố cục chính là bề rộng cửa sổ.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Cửa 1</span><span class="lz-t">Có meta viewport?</span><span class="lz-d">Trên điện thoại: không có ⇒ bố cục ~980px, <code>@media</code> hẹp không bao giờ khớp.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 2</span><span class="lz-t">Ngoặc CSS cân?</span><span class="lz-d">Thiếu <code>}</code> ⇒ <code>@media</code> bị nuốt vào <code>.hero</code>, bảng giữ 720px.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 3</span><span class="lz-t">Còn gì rộng hơn khung?</span><span class="lz-d">Ảnh 640px chưa có <code>max-width: 100%</code> vẫn tự đẩy trang cuộn ngang.</span></div>
</div>
<p>Tôi đo bằng Chrome chạy ngầm (headless), mỗi lần vá thêm một thứ vào bản sao của <code>site-loi</code>. Cột "bố cục" là bề rộng trình duyệt dùng để dàn trang; "@media" cho biết điều kiện <code>max-width: 600px</code> có khớp không (khớp chưa chắc luật bên trong được áp dụng); "bảng" là bề rộng thật của bảng (px):</p>
<div class="out">--- Giả lập điện thoại, màn 375px
Bản trang                           bố cục  @media    bảng  cuộn ngang   table/img tràn
site-loi (thiếu cả hai)                980   không     720     không   -
site-loi + viewport                    375      có     720        có   img,table
site-loi + dấu }                       980   không     720     không   -
site-loi + viewport + dấu }            375      có     359        có   img
site-sua                               375      có     359     không   -
--- Cửa sổ desktop hẹp 500px (tắt device mode)
Bản trang                           bố cục  @media    bảng  cuộn ngang   table/img tràn
site-loi (thiếu cả hai)                500      có     720        có   img,table
site-loi + viewport                    500      có     720        có   img,table
site-loi + dấu }                       500      có     484        có   img
site-loi + viewport + dấu }            500      có     484        có   img
site-sua                               500      có     484     không   -</div>
<p>Đọc ba điều: (1) giả lập điện thoại mà thiếu viewport thì vá <code>}</code> hay không cũng như nhau; (2) có viewport (hoặc cửa sổ desktop hẹp) thì <code>@media</code> khớp, nhưng bảng chỉ co khi đã có dấu <code>}</code>; (3) vá cả hai vẫn còn cuộn ngang do <em>ảnh</em> — chỉ <code>site-sua</code>, có thêm <code>img { max-width: 100%; height: auto; }</code>, mới hết.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Sửa CSS cho qua validator bằng cách xoá luật.</strong> Thấy validator đỏ, có bạn xoá luôn dòng bị báo mà không hiểu nó làm gì, thế là giao diện hỏng ngầm. Cách đúng: đọc dòng và thông báo, mở lại đúng chỗ đó trong trình duyệt (DevTools → Elements → Styles) xem luật có đang được dùng không, rồi mới sửa.</p></div>

<h3>1e — WAVE và bàn phím: trợ năng nhìn thấy được</h3>
<p><strong>WAVE</strong> (Web Accessibility Evaluation Tool — công cụ đánh giá trợ năng web, của tổ chức WebAIM) vẽ các biểu tượng nhỏ <em>chồng lên chính trang của bạn</em>: đỏ là lỗi, vàng là cảnh báo, xanh lá là tính năng tốt, xanh dương là cấu trúc. Dùng bản mở rộng trình duyệt (extension) để kiểm cả trang chưa đăng lên mạng; muốn mở tệp trên máy (địa chỉ <code>file://</code>) thì thường phải bật quyền "Allow access to file URLs" trong trang quản lý tiện ích của trình duyệt. Cách đọc báo cáo:</p>
<ol>
<li><strong>Errors (đỏ)</strong> — những thứ gần như chắc chắn là lỗi: ảnh thiếu alt ("Missing alternative text"), ô nhập thiếu nhãn ("Missing form label"), liên kết rỗng ("Empty link").</li>
<li><strong>Contrast Errors</strong> — chữ không đủ tương phản. Sửa bằng cách chọn màu đậm hơn; công thức đo xem lại ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-5-thu-nghiem-kiem-tra">bài 4.5</a> (ngưỡng 4,5:1 cho chữ thường, 3:1 cho chữ lớn).</li>
<li><strong>Alerts (vàng)</strong> — "có thể sai", cần người xét: nhảy cấp tiêu đề ("Skipped heading level"), liên kết lặp, alt đáng ngờ. Đọc từng cái, đừng sửa mù quáng và đừng bỏ qua.</li>
<li><strong>Features / Structural / ARIA</strong> — chỉ cho bạn thấy cái gì <em>đang đúng</em> (alt có sẵn, nhãn đã gắn, vùng mốc <code>main</code>, <code>nav</code>), để kiểm xem cấu trúc có như bạn nghĩ không.</li>
</ol>
<p>(Tên nhãn có thể thay đổi nhẹ theo phiên bản; ý nghĩa thì giữ nguyên.) WAVE là công cụ tự động nên chỉ bắt được <em>một phần</em> lỗi trợ năng: nó không biết alt của bạn có "hay" không, thứ tự Tab có hợp lý không. Phần còn lại là việc của <strong>phép thử bàn phím</strong> — rút chuột ra và chỉ dùng:</p>
<ul>
<li><code>Tab</code> để đi tới phần tử tiếp theo, <code>Shift</code>+<code>Tab</code> để lùi, <code>Enter</code>/<code>Space</code> để bấm nút.</li>
<li>Tự hỏi ba câu: (1) có tới được <em>mọi</em> liên kết/nút/ô nhập không? (2) lúc nào cũng <em>nhìn thấy</em> mình đang ở đâu (viền focus) không? (3) thứ tự đi có khớp thứ tự đọc từ trên xuống không?</li>
</ul>
<p>Trong <code>site-loi</code>, luật <code>.top a:focus { outline: none; }</code> làm viền focus biến mất: bấm Tab, con trỏ "đi" mà mắt không thấy. Máy kiểm CSS báo <code>C02</code>; WAVE và CSS validator thì không. Bản sửa dùng <code>:focus-visible</code> với viền xanh rõ ràng.</p>
<p>Thêm hai phép thử WCAG (hướng dẫn trợ năng web của W3C) rẻ mà hiệu quả: <strong>phóng chữ 200%</strong> (Ctrl/Cmd và dấu +, hoặc đổi cỡ chữ trong cài đặt) xem chữ có còn đọc và không bị che mất không; và <strong>"reflow" — phóng lên rất lớn</strong> trên cửa sổ hẹp xem nội dung có xuống dòng gọn gàng thay vì bắt cuộn ngang không (WCAG 2.1 mục 1.4.10 nói về nội dung phải co lại vừa bề rộng khoảng 320 CSS px mà không cần cuộn hai chiều).</p>

<h3>1f — Lighthouse: đọc để làm, đừng đọc để khoe điểm</h3>
<p>Cách chạy chi tiết (Mobile/Desktop, bốn nhóm Performance/Accessibility/Best Practices/SEO, độc lập với cache) đã có ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-5-thu-nghiem-kiem-tra">bài 4.5</a>. Với pha nộp bài, nhớ bốn điều:</p>
<ul>
<li><strong>Chạy ở cửa sổ ẩn danh (Incognito)</strong> để tiện ích của bạn không chen vào đo đạc. Chạy trên trang qua <code>http://</code> (Live Server hoặc GitHub Pages), không phải <code>file://</code>.</li>
<li><strong>Điểm dao động giữa các lần chạy</strong> vì máy bận, mạng, bộ nhớ đệm. Chạy vài lần, nhìn <em>xu hướng</em> và nhìn <em>danh sách mục bị trừ điểm</em> — đó mới là thứ có giá trị.</li>
<li><strong>Đừng đuổi theo con số 100.</strong> Mục tiêu là sửa những mục có ý nghĩa với người dùng và rubric: ảnh thiếu alt, nhãn form, tương phản, tiêu đề tài liệu, viewport, ảnh quá nặng. Một điểm đẹp mà trang vẫn sai yêu cầu đề thì vô nghĩa.</li>
<li><strong>Lighthouse không thay người</strong> — nó chạy một số phép kiểm tự động; không có "điểm 100 = trang ai cũng dùng được".</li>
</ul>
<p>Với <code>site-loi</code>, bạn sẽ thấy những mục dạng "Image elements do not have [alt] attributes", "Form elements do not have associated labels", "Background and foreground colors do not have a sufficient contrast ratio", "Links do not have descriptive text" (vì chữ "click here"). Tên mục bằng tiếng Anh có thể đổi theo phiên bản; hãy dùng chúng làm từ khoá tra cứu — bấm "Learn more" trong báo cáo để đọc cách sửa.</p>

<h3>1g — Responsive: ba phép thử mà mắt bạn không thay được</h3>
<ol>
<li><strong>Device mode của DevTools</strong> (phím <code>Ctrl</code>+<code>Shift</code>+<code>M</code> hoặc <code>Cmd</code>+<code>Shift</code>+<code>M</code>): thử vài bề rộng đại diện — ví dụ 320, 375, 768, 1024 và 1280 px — và xoay ngang/dọc. (Những số này chỉ là điểm thử gợi ý, bề rộng thật của thiết bị rất đa dạng.) Ở mỗi mức hỏi: có cuộn ngang? chữ có nhỏ quá? nút đủ lớn để chạm? <strong>Kiểm meta viewport trước:</strong> thiếu nó thì ở cỡ điện thoại, device mode dàn trang rộng khoảng 980px rồi thu nhỏ, nên phép thử không cho thấy <code>@media</code> hẹp hay cuộn ngang (Phần 1d).</li>
<li><strong>Tìm "kẻ làm tràn"</strong> bằng một lệnh trong tab Console: dán đoạn dưới, nó in ra các phần tử rộng hơn khung nhìn. Đây là kỹ thuật bạn sẽ dùng cả khi đi làm.</li>
<li><strong>Điện thoại thật</strong> (xem lại phần giả lập ≠ máy thật ở bài 4.5): mở bản <em>đã đăng</em> bằng 4G, không bằng Wi-Fi nhà; chú ý khung bàn phím ảo che ô nhập, và vùng chạm của nút.</li>
</ol>
<pre><code class="language-javascript">// Dán vào Console: liệt kê phần tử rộng hơn khung nhìn (nguyên nhân thường gặp của cuộn ngang)
const rong = document.documentElement.clientWidth;
[...document.querySelectorAll('body *')]
  .filter((e) =&gt; e.getBoundingClientRect().right &gt; rong + 1)
  .forEach((e) =&gt; console.log(Math.round(e.getBoundingClientRect().right), e.tagName.toLowerCase() + (e.className ? '.' + e.className : '')));</code></pre>
<p>Kết quả tuỳ trang và bề rộng đang mở. Trên <code>site-loi</code>, hãy <strong>tắt device mode và thu hẹp cửa sổ desktop</strong> xuống dưới 600px: danh sách có <code>img</code> (ảnh 640px) và <code>table</code> (kèm các phần tử con của bảng), vì <code>width: 720px</code> không co lại do dấu <code>}</code> thiếu. Nếu dùng device mode khi trang chưa có meta viewport, <code>table</code> <em>không</em> hiện ra vì khung đang được tính là khoảng 980px. Trên <code>site-sua</code> không còn phần tử nào tràn.</p>

<h3>1h — Liên kết, tệp, console và bản đã đăng</h3>
<ul>
<li><strong>Console không có chữ đỏ, Network không có 404.</strong> Mở DevTools (F12), nhấn tải lại: tab Console liệt kê lỗi JS; tab Network liệt kê từng tệp kèm mã trạng thái. Một dòng 404 đỏ nghĩa là một tệp bạn tham chiếu không có trên máy chủ (thường là sai tên hoặc sai hoa/thường).</li>
<li><strong>Hoa/thường trong tên tệp.</strong> Windows/macOS thường coi <code>Logo.svg</code> và <code>logo.svg</code> là một; máy chủ Linux (nơi GitHub Pages chạy) thì coi là hai tệp. Quy tắc phòng: <em>mọi tên tệp chữ thường, không dấu cách, không dấu tiếng Việt</em> (nhắc lại từ <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-3-pha-code">bài 5.3</a>).</li>
<li><strong>Không còn chữ giữ chỗ:</strong> "Lorem ipsum", ảnh mẫu, liên kết <code>href="#"</code> chưa trỏ đi đâu, email giả. Người chấm thấy là trừ điểm "hoàn thiện".</li>
<li><strong>Kiểm bản ĐÃ ĐĂNG.</strong> Đưa lên GitHub Pages (hoặc hosting tĩnh bạn dùng ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">bài 1.8</a>), đợi trang cập nhật, rồi kiểm lại <em>bằng địa chỉ thật</em>: cửa sổ ẩn danh, điện thoại, và nhờ một người khác mở. Lý do và một sự cố thật ở mục "Góc kẻ xấu và sự cố thật".</li>
</ul>

<h3>1i — Checklist đầy đủ, in ra dán cạnh màn hình</h3>
<p>Mỗi dòng có "Đạt khi" — một tiêu chí <em>kiểm được</em>, tránh kiểu "chắc ổn rồi". Có kèm trang tự đánh dấu (<code>50-checklist.html</code>, mã ở Phụ lục) để bạn tick và nó nhớ trạng thái trong trình duyệt.</p>
<table>
<thead><tr><th>#</th><th>Việc</th><th>Công cụ</th><th>Đạt khi</th></tr></thead>
<tbody>
<tr><td>1</td><td>HTML hợp lệ, mọi trang</td><td>W3C HTML Validator</td><td>Mỗi trang hiện "No errors or warnings" (hoặc cảnh báo đã đọc và có lý do)</td></tr>
<tr><td>2</td><td>CSS hợp lệ</td><td>W3C CSS Validator</td><td>Không còn Error; ngoặc cân</td></tr>
<tr><td>3</td><td>Trợ năng tự động</td><td>WAVE</td><td>0 Error và 0 Contrast Error; từng Alert đã xem</td></tr>
<tr><td>4</td><td>Bàn phím</td><td>Phím Tab</td><td>Tới được mọi điều khiển; luôn thấy viền focus</td></tr>
<tr><td>5</td><td>Chất lượng</td><td>Lighthouse (ẩn danh)</td><td>Đã đọc từng mục bị trừ; mục liên quan rubric đã sửa</td></tr>
<tr><td>6</td><td>Responsive</td><td>Device mode + Console</td><td>Không cuộn ngang ở các bề rộng thử; nút chạm được</td></tr>
<tr><td>7</td><td>Lỗi tải tệp</td><td>Console + Network</td><td>Không chữ đỏ, không dòng 404</td></tr>
<tr><td>8</td><td>Liên kết nội bộ</td><td>Bấm tay hoặc mini-checker</td><td>Mọi liên kết tới đúng trang; hoa/thường khớp</td></tr>
<tr><td>9</td><td>Đối chiếu rubric</td><td>Đọc đề + trang</td><td>Mỗi dòng rubric có "bằng chứng" trên trang của bạn</td></tr>
<tr><td>10</td><td>Bản đã đăng</td><td>Ẩn danh + điện thoại + người khác</td><td>Mở được từ thiết bị chưa từng mở trang</td></tr>
</tbody>
</table>
<div class="callout ok"><p><strong>Mẹo xếp lịch:</strong> làm checklist <em>một ngày trước</em> khi định nộp, để còn thời gian sửa. Nộp sát giờ chót là cách chắc nhất để bị lỗi "không mở được" mà hết cơ hội cứu.</p></div>

<h3>Phần 2 — Chấm chéo (peer review) trên Coursera</h3>
<p><strong>Liên tưởng:</strong> thi vẽ ở trường mỹ thuật, bạn cùng lớp chấm bài nhau theo một thang điểm in sẵn. Vai trò kép: bạn vừa là <em>người được chấm</em> vừa là <em>giám khảo</em>. Cả hai đều học được rất nhiều — nhìn lỗi của người khác là cách nhanh nhất để thấy lỗi của chính mình.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Nộp bài</span><span class="lz-d">Đường dẫn site + phần mô tả theo đề.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Chấm bài người khác</span><span class="lz-d">Hệ thống giao bài của người khác cho bạn.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Nhận điểm + nhận xét</span><span class="lz-d">Những người khác chấm bài bạn.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Đọc, phân loại, sửa</span><span class="lz-d">Phần 3 của bài này.</span></div>
</div>
<p>Chi tiết thủ tục (phải chấm bao nhiêu bài, hạn chót, được nộp lại không, điểm cuối tính thế nào) <strong>do từng đề quy định và Coursera có thể đổi</strong> — luôn đọc ngay trang đề và trang trợ giúp (Help Center) của Coursera. Bài này dạy phần ổn định hơn: cách <em>chấm</em> và cách <em>viết nhận xét</em> cho tốt.</p>

<h3>2a — Đọc rubric trước, đọc bài sau</h3>
<p><strong>Rubric</strong> (bảng tiêu chí chấm) là hợp đồng giữa người nộp và người chấm: mỗi dòng là một tiêu chí, mỗi tiêu chí có các mức mô tả rõ. Quy trình chấm đúng:</p>
<ol>
<li><strong>Đọc rubric và đề bài trước khi mở bài người khác.</strong> Nếu mở bài trước, bạn bị "ấn tượng chung" dẫn đi.</li>
<li><strong>Mở bài như một người dùng thật</strong>, rồi dùng chính bộ công cụ ở Phần 1: dán địa chỉ vào validator, mở WAVE, bấm Tab, thu hẹp cửa sổ.</li>
<li><strong>Chấm từng tiêu chí riêng.</strong> Trang đẹp không có nghĩa là chấm cao tiêu chí "trợ năng". Điểm một tiêu chí không được kéo theo điểm tiêu chí khác (hiệu ứng "hào quang").</li>
<li><strong>Ghi bằng chứng cho mức bạn chọn</strong>: tên trang, phần tử, thông báo công cụ. Nhận xét có bằng chứng là thứ người nhận sửa được.</li>
<li><strong>Chấm theo rubric, không theo gu</strong>: bạn không thích màu tím không phải lý do trừ điểm nếu rubric không có tiêu chí đó.</li>
</ol>
<p>Vì sao điểm giữa những người chấm lại lệch nhau, và đọc kỹ rubric sửa được gì? Đoạn mô hình dưới đây (một <em>mô hình đồ chơi</em> của lớp, không phải công thức của Coursera) cho ba người chấm cùng một bài; hai bạn mở đủ trang và dùng công cụ, một bạn chỉ liếc trang chủ:</p>
<pre><code class="language-javascript">// Rubric mẫu của lớp: mỗi tiêu chí chấm 0..4 điểm.
const RUBRIC = ['Cấu trúc HTML', 'Giao diện CSS', 'Responsive', 'Tương tác JS', 'Trợ năng + kiểm chuẩn'];
// Ba bạn chấm cùng MỘT bài. Bạn "vội" chỉ liếc trang chủ; bạn "kỹ" mở đủ mọi trang và dùng DevTools.
const CHAM = {
  'Bạn kỹ 1': [4, 3, 3, 3, 2],
  'Bạn kỹ 2': [4, 3, 3, 2, 2],
  'Bạn vội ': [4, 4, 4, 0, 4],
};
const tb = (a) =&gt; a.reduce((s, x) =&gt; s + x, 0) / a.length;
const trungVi = (a) =&gt; { const b = [...a].sort((x, y) =&gt; x - y), m = b.length &gt;&gt; 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };</code></pre>
<div class="out">Tiêu chí                  Bạn kỹ 1  Bạn kỹ 2  Bạn vội    TB  Trung vị  Lệch
Cấu trúc HTML                    4         4         4   4.00        4     0
Giao diện CSS                    3         3         4   3.33        3     1
Responsive                       3         3         4   3.33        3     1
Tương tác JS                     3         2         0   1.67        2     3  &lt;- lệch nhiều: đọc lại rubric + xem bằng chứng
Trợ năng + kiểm chuẩn            2         2         4   2.67        2     2  &lt;- lệch nhiều: đọc lại rubric + xem bằng chứng
------------------------------------------------------------
Bạn kỹ 1 cho tổng 15/20
Bạn kỹ 2 cho tổng 14/20
Bạn vội cho tổng 16/20
Trung bình 15.00/20, trung vị 15/20
Nhận xét: "Bạn vội" cho JS 0 điểm (chưa mở trang có JS) và cho Trợ năng 4 điểm (chưa chạy công cụ) — hai chỗ lệch nhất.</div>
<p>Đọc kết quả: ở tiêu chí "Cấu trúc HTML" cả ba đồng ý (lệch 0). Ở "Tương tác JS" và "Trợ năng + kiểm chuẩn" lệch từ 2 điểm trở lên — thường vì một người <em>chưa kiểm</em> chứ không phải vì ý kiến khác nhau. Hai bài học: (1) <strong>người chấm kỹ thì điểm mới công bằng</strong> — bạn chấm kỹ là công bằng cho bạn học, và bạn cũng cần người khác làm vậy với mình; (2) khi tự nộp bài, hãy làm nhận xét dễ kiểm bằng cách ghi trong phần mô tả "cách kiểm: mở trang X, bấm Y" — người chấm bớt bỏ sót phần tương tác của bạn. Với nhiều người chấm, trung vị (giá trị ở giữa) ít bị một điểm quá cao/thấp kéo đi hơn trung bình; còn cách Coursera thực sự tổng hợp điểm là gì thì xem Help Center.</p>

<h3>2b — Viết nhận xét hữu ích: khung bốn ý "Khen – Chỉ chỗ – Gợi ý – Lý do"</h3>
<p>Nhận xét hay nhất là nhận xét mà người nhận <em>làm theo được ngay</em>. Công thức bốn ý (tự đặt tên cho dễ nhớ):</p>
<table>
<thead><tr><th>Ý</th><th>Câu hỏi bạn tự hỏi</th><th>Mẫu câu tiếng Anh (có nghĩa Việt)</th></tr></thead>
<tbody>
<tr><td>Khen cụ thể</td><td>Điều gì thực sự làm tốt?</td><td><em>The navigation bar is clear and works on my phone.</em> (Thanh điều hướng rõ ràng và dùng được trên điện thoại của tôi.)</td></tr>
<tr><td>Chỉ chỗ</td><td>Ở ĐÂU? trang nào, phần tử nào?</td><td><em>On the Contact page, the form fields have no visible labels.</em> (Ở trang Liên hệ, các ô nhập không có nhãn nhìn thấy được.)</td></tr>
<tr><td>Gợi ý</td><td>Nên sửa thế nào?</td><td><em>Consider adding a label above each field.</em> (Hãy cân nhắc thêm nhãn phía trên mỗi ô.)</td></tr>
<tr><td>Lý do</td><td>Vì sao điều đó quan trọng?</td><td><em>…so users know what to type.</em> / <em>…because screen readers need it.</em> (…để người dùng biết nhập gì / vì trình đọc màn hình cần nó.)</td></tr>
</tbody>
</table>
<p>Một số cụm hữu ích khi viết bằng tiếng Anh (bạn yếu tiếng Anh thì cứ dùng nguyên các khuôn này, chỉ thay chi tiết): <em>I noticed that…</em> (tôi nhận thấy rằng…), <em>One thing that could be improved is…</em> (một điểm có thể cải thiện là…), <em>It might help to…</em> (có lẽ sẽ tốt hơn nếu…), <em>For example,…</em> (ví dụ…), <em>This works well because…</em> (điều này hiệu quả vì…). Dùng lời lẽ nhẹ nhàng nhưng không mơ hồ: <em>"I think you should change everything"</em> nghe thân thiện nhưng không giúp được ai.</p>
<p>Máy "chấm nhận xét" đồ chơi dưới đây kiểm sáu câu mẫu theo bốn ý trên (nó đoán bằng từ khoá nên chỉ minh hoạ khung — người đọc thật mới là giám khảo):</p>
<pre><code class="language-javascript">const RE = {
  khen: /&#92;b(good|great|nice|clear|clean|works?|well|consistent|readable|easy|love)&#92;b/i,
  cho: /&#92;b(page|header|footer|nav(igation)?|menu|button|form|hero|image|photo|section|heading|h[1-6]|line|css|layout|colou?rs?|font|link|alt)&#92;b|&#92;.html|&#92;.css/i,
  sua: /&#92;b(try|consider|could|would|should|please|add|change|use|replace|increase|reduce|move|make)&#92;b/i,
  lyDo: /&#92;b(because|so that|so|since|which)&#92;b/i,
  che: /&#92;b(ugly|boring|bad|terrible|stupid|hate)&#92;b/i,
};
export function cham(s) {
  const tu = s.trim().split(/&#92;s+/).length;
  const co = { khen: RE.khen.test(s), cho: RE.cho.test(s), sua: RE.sua.test(s), lyDo: RE.lyDo.test(s) };
  let diem = Object.values(co).filter(Boolean).length;
  const ghi = [];
  if (tu &lt; 15) { diem = Math.min(diem, 1); ghi.push('quá ngắn'); }
  if (RE.che.test(s) &amp;&amp; !co.cho) { diem = 0; ghi.push('chê chung chung, không chỉ chỗ nào'); }
  if (!co.cho) ghi.push('chưa chỉ ra Ở ĐÂU');
  if (!co.sua) ghi.push('chưa gợi ý sửa');
  if (!co.lyDo) ghi.push('chưa nói VÌ SAO');
  return { tu, co, diem, ghi };
}</code></pre>
<div class="out">#1 ( 2 từ)  điểm 1/4  khen:1 chỗ:0 sửa:0 lý do:0
    "Nice site!"
    thiếu: quá ngắn; chưa chỉ ra Ở ĐÂU; chưa gợi ý sửa; chưa nói VÌ SAO
#2 ( 6 từ)  điểm 0/4  khen:0 chỗ:0 sửa:0 lý do:0
    "The design is ugly and boring."
    thiếu: quá ngắn; chê chung chung, không chỉ chỗ nào; chưa chỉ ra Ở ĐÂU; chưa gợi ý sửa; chưa nói VÌ SAO
#3 ( 5 từ)  điểm 0/4  khen:0 chỗ:0 sửa:0 lý do:0
    "Your images are too big."
    thiếu: quá ngắn; chưa chỉ ra Ở ĐÂU; chưa gợi ý sửa; chưa nói VÌ SAO
#4 ( 6 từ)  điểm 1/4  khen:0 chỗ:0 sửa:1 lý do:0
    "I think you should change everything."
    thiếu: quá ngắn; chưa chỉ ra Ở ĐÂU; chưa nói VÌ SAO
#5 (42 từ)  điểm 4/4  khen:1 chỗ:1 sửa:1 lý do:1
    "Good job. The navigation bar is clear and works on my phone. On the Co…"
#6 (50 từ)  điểm 4/4  khen:1 chỗ:1 sửa:1 lý do:1
    "On index.html the hero photo has no alt text (WAVE shows a red error).…"</div>
<p>Hai câu đầu ("Nice site!", "The design is ugly and boring.") là loại hay gặp nhất — nhưng người nhận không biết giữ gì, sửa gì. Câu số 6 chỉ rõ tệp, phần tử, công cụ báo gì, sửa ví dụ ra sao, và vì sao — đó là câu bạn muốn nhận về, và cũng là câu bạn nên viết đi.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chấm cho nhanh để "xong nghĩa vụ".</strong> Cho tất cả điểm tối đa hoặc một nhận xét một chữ giúp bạn xong sớm nhưng làm hỏng hệ thống: người nhận không học được gì, và nếu rubric yêu cầu nhận xét có nội dung thì chính phần chấm của bạn cũng có thể bị đánh giá. Dành khoảng vài chục phút cho mỗi bài và ghi bằng chứng.</p></div>

<h3>2c — Nhận được điểm hoặc nhận xét bạn thấy sai</h3>
<ul>
<li><strong>Trước tiên kiểm chứng.</strong> Đừng tin hay bác bỏ theo cảm giác — tự chạy lại phép kiểm người ta nêu. Nhiều "nhận xét sai" thật ra là lỗi mà công cụ xác nhận.</li>
<li><strong>Nếu thật sự sai</strong> (vd họ không tìm ra trang JS vì bạn không chỉ cách mở): sửa phần mô tả/hướng dẫn trong bài để lần sau rõ hơn; và xem Help Center của Coursera về cách xử lý khi cho rằng điểm chấm không công bằng.</li>
<li><strong>Nhận xét xúc phạm hoặc vi phạm quy tắc ứng xử</strong> thì báo theo hướng dẫn của Coursera (Code of Conduct — bộ quy tắc ứng xử, môn học yêu cầu bạn tuân thủ). Đừng đáp trả bằng cách chấm thấp bài của người đó nếu đã biết là ai.</li>
</ul>

<h3>2d — An toàn khi mở bài của người lạ</h3>
<p>Bạn sắp mở địa chỉ trang do một người bạn <em>không quen</em> nộp. Đa số bình thường, nhưng nên có thói quen an toàn — chính xác như khi nhận link lạ trên Zalo:</p>
<ul>
<li>Dùng <strong>cửa sổ ẩn danh hoặc một hồ sơ trình duyệt riêng</strong>, không đăng nhập tài khoản quan trọng trong lúc chấm.</li>
<li><strong>Không nhập mật khẩu thật hay thông tin thẻ</strong> vào bất kỳ ô nào của trang đang chấm — dù trang trông như màn hình đăng nhập. Bài chấm là trang tĩnh nộp bài, không có lý do đòi mật khẩu của bạn.</li>
<li><strong>Không tải và chạy tệp lạ</strong> ("tải bản cài về để xem trang đúng"). Đề chỉ cần bạn xem trên trình duyệt.</li>
<li>Thấy trang tự chuyển sang địa chỉ khác, hiện cửa sổ đòi quyền, hoặc yêu cầu cài tiện ích: đóng, ghi lại, báo theo hướng dẫn của Coursera.</li>
</ul>
<p>Và ngược lại, khi <em>bạn</em> nộp: đừng để trong site số điện thoại, địa chỉ nhà, ảnh căn cước hay khoá bí mật — trang public ai cũng thấy.</p>

<h3>2e — Trung thực học thuật</h3>
<p>Môn học yêu cầu tuân thủ Coursera Code of Conduct. Hai điều rõ ràng trong tinh thần của nó: bài nộp là <em>của bạn</em> (không chép site của người khác rồi đổi tên; tài nguyên như ảnh, font, mẫu giao diện lấy từ nguồn cho phép và ghi nguồn), và chấm chéo là <em>chấm thật</em> (không "trao đổi điểm" với bạn bè). Ghi mục "Credits" cuối trang hoặc trong README cho mọi thứ bạn không tự làm: nguồn ảnh, font, icon, mã mẫu.</p>

<h3>Phần 3 — Sửa theo nhận xét: phân loại trước, sửa sau</h3>
<p>Nhận xét về bài bạn đến, và phản xạ tự nhiên là… khó chịu. Hãy tập một quy trình để cảm xúc không quyết định việc sửa:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đọc hết, chưa sửa gì</div><div class="lz-nsub">Chép mọi nhận xét vào một danh sách, mỗi ý một dòng. Đợi một lúc rồi đọc lại.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm chứng</div><div class="lz-nsub">Với mỗi ý: tái hiện được không? Công cụ có xác nhận không?</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Phân loại và xếp thứ tự</div><div class="lz-nsub">Vi phạm rubric / sự thật kiểm được / sở thích / ngoài phạm vi.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Sửa từng việc một commit</div><div class="lz-nsub">Mỗi nhận xét một commit có nhãn, dễ hoàn tác và dễ giải thích.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Chạy lại CẢ checklist</div><div class="lz-nsub">Sửa chỗ này có thể làm hỏng chỗ khác (hồi quy — regression).</div></div></div>
</div>
<p>Ví dụ với <code>site-loi</code>, giả sử ba người chấm trả về các nhận xét dưới đây. Cách phân loại và quyết định:</p>
<table>
<thead><tr><th>Nhận xét nhận được</th><th>Loại</th><th>Kiểm chứng bằng</th><th>Quyết định</th></tr></thead>
<tbody>
<tr><td>"The hero photo has no alt text."</td><td>Sự thật + vi phạm rubric (trợ năng)</td><td>WAVE, Lighthouse, validator</td><td>Sửa ngay — công sức nhỏ, giá trị lớn</td></tr>
<tr><td>"The page doesn't pass the HTML validator."</td><td>Sự thật + vi phạm rubric</td><td>W3C HTML Validator</td><td>Sửa ngay; kiểm lại mọi trang</td></tr>
<tr><td>"Contact form fields are not labelled."</td><td>Sự thật + trợ năng</td><td>WAVE</td><td>Sửa ngay</td></tr>
<tr><td>"The menu is hidden on my phone."</td><td>Chưa rõ — có thể do thiết bị/bề rộng</td><td>Device mode ở nhiều bề rộng</td><td>Tái hiện trước; nếu không tái hiện được, ghi lại cách đã thử</td></tr>
<tr><td>"I don't like the brown colour."</td><td>Sở thích</td><td>Rubric có tiêu chí màu không? tương phản đạt?</td><td>Giữ nếu đạt rubric; ghi lý do</td></tr>
<tr><td>"Add online ordering and a map."</td><td>Ngoài phạm vi (scope creep)</td><td>Đề bài không yêu cầu</td><td>Không làm bây giờ; ghi vào danh sách "sau này"</td></tr>
</tbody>
</table>
<p>Quy tắc xếp thứ tự đơn giản: <strong>(1) vi phạm rubric hoặc sự thật kiểm được → (2) công sức nhỏ, lợi ích rõ → (3) phần còn lại.</strong> Sở thích chỉ nên đổi khi nó đồng thời nâng chất lượng (vd chọn màu khác vì tương phản đang không đạt). Mỗi nhận xét bạn <em>không</em> làm cũng cần một dòng lý do — vừa cho chính bạn, vừa cho người đọc bản sửa.</p>

<h3>3a — Mỗi nhận xét một commit, mỗi bản nộp một tag</h3>
<p>Git (đã học ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-3-pha-code">bài 5.3</a>) đúng là công cụ cho vòng này. Ba thói quen:</p>
<ul>
<li><strong>Gắn nhãn (tag) cho bản đã nộp</strong> — như một dấu trang. Sau này sửa nhiều vẫn quay lại được đúng bản người chấm đã xem.</li>
<li><strong>Mỗi nhận xét một commit</strong>, lời nhắn nêu việc đã làm và ghi "peer feedback #n". Nhìn <code>git log</code> là có ngay bản tóm tắt thay đổi.</li>
<li><strong>Sau khi sửa: chạy lại checklist</strong>, rồi gắn tag bản mới.</li>
</ul>
<p>Đoạn script dưới đây mô phỏng cả vòng trong một kho Git tạm: commit bản đầu, gắn tag <code>v1.0-submit</code>, sửa ba nhận xét (ba commit), rồi so sánh với bản đã nộp. Mã đã thu gọn ở những dòng chỉ làm việc sửa tệp; mã đầy đủ của <code>40-git-nop.sh</code> nằm ở Phụ lục; muốn gõ tay từng lệnh thì xem Bước 10.</p>
<pre><code class="language-bash">export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_SYSTEM=/dev/null
G="git -c user.name=Demo -c user.email=demo@example.invalid"
git init -q -b main
$G add -A
$G commit -q -m "feat: first full version of the cafe site"
$G tag -a v1.0-submit -m "Version submitted to Coursera"
echo "--- Kiem ban nop (v1.0-submit):"
node "$AQUI/10-kiem-site.mjs" . --tom || true</code></pre>
<pre><code class="language-bash">echo "--- Cac commit sua theo nhan xet (v1.0-submit..HEAD):"
git log --format='  %s' v1.0-submit..HEAD
echo "--- Thay doi so voi ban da nop:"
git diff --stat v1.0-submit HEAD | sed 's/^/  /'
echo "--- Kiem lai sau khi sua (khong de loi cu quay lai):"
node "$AQUI/10-kiem-site.mjs" . --tom || true
$G tag -a v1.1-revised -m "Revised after peer review"
echo "--- Cac tag:"
git tag -n | sed 's/^/  /'</code></pre>
<div class="out">--- Kiem ban nop (v1.0-submit):
TỔNG: 18 lỗi  [R01×1 R02×1 R03×1 R04×1 R05×1 R06×1 R07×1 R08×1 R09×3 R10×3 R11×2 R12×1 R13×1]
--- Cac commit sua theo nhan xet (v1.0-submit..HEAD):
  fix(a11y): connect labels to the contact form fields (peer feedback #3)
  fix: add doctype, lang and viewport on the home page (peer feedback #2)
  fix(a11y): add alt text to the hero photo (peer feedback #1)
--- Thay doi so voi ban da nop:
   index.html   | 6 ++++--
   lien-he.html | 6 ++++--
   2 files changed, 8 insertions(+), 4 deletions(-)
--- Kiem lai sau khi sua (khong de loi cu quay lai):
TỔNG: 11 lỗi  [R03×1 R06×1 R07×1 R08×1 R10×3 R11×2 R12×1 R13×1]
--- Cac tag:
  v1.0-submit     Version submitted to Coursera
  v1.1-revised    Revised after peer review</div>
<p>Hãy đọc kết quả như một nhà khoa học: (1) bản nộp có <strong>18</strong> lỗi theo máy kiểm; (2) ba commit sửa theo nhận xét cho thấy rõ <em>sửa gì, vì nhận xét số mấy</em>; (3) <code>git diff --stat</code> chỉ ra chỉ hai tệp bị đụng; (4) sau sửa còn <strong>11</strong> lỗi — tức ba nhận xét chỉ chạm tới <em>một phần</em> vấn đề. Phần còn lại (id trùng, liên kết gãy, chữ giữ chỗ, hai thẻ h1, thiếu title ở trang liên hệ…) người chấm không nêu nhưng checklist của bạn sẽ thấy. Đó là lý do bạn phải coi nhận xét là <em>một nguồn</em>, không phải <em>toàn bộ</em> danh sách việc cần làm.</p>
<div class="callout ok"><p><strong>Mẹo:</strong> viết một mục "Changes after peer review" ở README, liệt kê các commit/nhận xét đã xử lý và những cái bạn chủ ý không làm kèm lý do. Nếu đề cho nộp lại hoặc có mục tự đánh giá, đây là bằng chứng đẹp nhất rằng bạn biết học từ phản hồi.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Sửa xong không kiểm lại.</strong> Bạn thêm <code>alt</code> cho ảnh, nhưng khi sửa tệp lỡ xoá mất một thẻ đóng; trang hợp lệ hôm qua nay hỏng. Mỗi lần sửa xong: chạy lại ít nhất validator và máy kiểm, rồi mới commit. Đó là lý do checklist nằm ở <em>cuối</em> vòng chứ không chỉ ở đầu.</p></div>

<div class="callout warn"><p><strong>Nộp lại có được không?</strong> Tuỳ đề và quy định của Coursera ở thời điểm bạn học: có đề cho nộp lại, có đề khoá bài sau hạn. Đọc kỹ trang đề, đừng giả định. Dù có cho hay không, bản bạn tự sửa vẫn là bản bạn đưa vào portfolio.</p></div>

<h3>Phần 4 — Nộp bài và đưa vào portfolio/CV</h3>
<h3>4a — Nộp: sáu phép kiểm cuối</h3>
<ol>
<li><strong>Địa chỉ mở được từ bên ngoài.</strong> Dán địa chỉ vào cửa sổ ẩn danh; mở trên điện thoại bằng 4G. Nếu dùng GitHub Pages: kho phải public và đã bật Pages (xem <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">bài 1.8</a>).</li>
<li><strong>Trang chủ tên <code>index.html</code>, ở thư mục gốc</strong> của nhánh xuất bản.</li>
<li><strong>Đúng thứ đề yêu cầu nộp.</strong> Đề thường nói rõ nộp gì (đường dẫn trang đã đăng, đường dẫn kho mã, ảnh chụp, đoạn mô tả…). Đọc lại đề lần cuối, từng chữ — nộp thiếu thành phần là lý do mất điểm dễ tránh nhất.</li>
<li><strong>README có đủ thông tin</strong> (mẫu bên dưới) để người xem biết trang làm gì và xem ở đâu.</li>
<li><strong>Gắn tag cho bản nộp</strong>: <code>v1.0-submit</code>.</li>
<li><strong>Nộp sớm.</strong> Hạn chót hiển thị theo múi giờ nào, hệ thống có chậm lúc cuối hạn không — đừng thử vận may. Theo quy định môn, hoàn tất mọi MOOC trước hạn còn có điểm Bonus.</li>
</ol>
<pre><code class="language-bash">git add -A
git commit -m "chore: final checks before submission"
git tag -a v1.0-submit -m "Version submitted to Coursera"
git push origin main --tags</code></pre>
<p>Lệnh cuối đẩy cả nhánh lẫn tag lên GitHub. Sau đó nhớ kiểm lại bằng địa chỉ thật (bước 1), vì "đẩy lên" và "trang đã cập nhật" có thể cách nhau một lúc.</p>

<h3>4b — README: tấm danh thiếp của dự án</h3>
<p>README là thứ người ta đọc đầu tiên khi mở kho mã: nhà tuyển dụng, giảng viên, người chấm. Khuôn gợi ý (viết bằng tiếng Anh vì portfolio sẽ gửi cho nhà tuyển dụng, nhất là công ty như FPT Software làm việc với khách nước ngoài):</p>
<pre><code class="language-text"># Gac Nho Coffee

A small responsive website for a fictional cafe (4 pages): home, menu, about, contact.

Live demo: https://your-user.github.io/gac-nho/
Source: this repository.

## What I built
- Semantic HTML5 structure with one main landmark per page
- CSS Grid and Flexbox layout, mobile-first, tested at several screen widths
- Vanilla JavaScript for the menu toggle and the contact form validation

## Quality checks
- All pages pass the W3C HTML validator and the CSS validator
- WAVE: no errors; keyboard navigation tested
- Lighthouse run in an incognito window; findings reviewed and fixed

## Changes after peer review
- Added alt text to the hero photo (feedback #1)
- Connected labels to the contact form fields (feedback #3)
- Not changed: brand colour (passes contrast; kept for brand reasons)

## Credits
- Photos: &lt;source and license&gt;
- Fonts: &lt;source and license&gt;</code></pre>
<p>Điểm quan trọng: mọi dòng trong mục "Quality checks" phải <em>đúng sự thật</em> — bạn thật sự đã chạy các kiểm đó. Nhà tuyển dụng hay hỏi vặn đúng chỗ này (xem phần phỏng vấn).</p>

<h3>4c — Biến bài nộp thành dòng CV</h3>
<p>CV tốt không nói "đã làm một trang web" mà nói <em>làm gì, bằng gì, chứng minh bằng gì</em>. Mẫu: <strong>động từ hành động + sản phẩm + công nghệ + cách kiểm chứng</strong>. Ví dụ (viết bằng tiếng Anh, tự thay bằng đề tài của bạn, và <strong>chỉ ghi số liệu nếu bạn đã đo thật</strong> — không bịa):</p>
<ul>
<li><em>Built a responsive 4-page website for a cafe using semantic HTML5, CSS Grid/Flexbox and vanilla JavaScript.</em> (Xây dựng website responsive 4 trang…)</li>
<li><em>Validated all pages with the W3C HTML/CSS validators and audited accessibility with WAVE and Lighthouse; fixed issues found in peer review.</em> (Kiểm chuẩn mọi trang…; sửa các vấn đề phát hiện khi chấm chéo.)</li>
<li><em>Published with GitHub Pages and managed changes with Git (tagged releases, one commit per review comment).</em> (Xuất bản bằng GitHub Pages và quản lý thay đổi bằng Git…)</li>
</ul>
<p><strong>Portfolio:</strong> một trang (hoặc mục trong site cá nhân) có tên dự án, ảnh chụp màn hình, liên kết bản chạy + mã nguồn, ba gạch đầu dòng "tôi đã làm gì", và <em>một đoạn "đã học được gì"</em> (vd "một dấu ngoặc thiếu làm mất responsive; từ đó tôi kiểm CSS bằng validator và mini-checker"). Đoạn này khiến người xem thấy bạn tư duy chứ không chỉ chép. <strong>Chứng chỉ Coursera</strong> có thể thêm vào mục Licenses &amp; certifications trên LinkedIn.</p>
<p><strong>Cân nhắc quyền riêng tư:</strong> bài làm môn học dùng tên giả (quán "Gác Nhỏ Coffee" trong bài chỉ là ví dụ). Nếu portfolio là của bạn thật, đừng đăng số điện thoại, địa chỉ nhà hay email trường lên trang public nếu không muốn bị thư rác và lừa đảo.</p>

<h3>Chạy thử từng bước</h3>
<p>Bạn sẽ dựng hai thư mục nhỏ (bản lỗi và bản sửa), chạy các công cụ trên cả hai và <em>thấy</em> khác biệt. Dùng Mac hoặc Windows đều được, với VS Code + Chrome (hoặc Edge/Firefox).</p>
<p><strong>Bước 1 — Dựng bản có lỗi.</strong> Tạo thư mục <code>gac-nho-loi</code> với <code>css/</code> và <code>img/</code> bên trong. Gõ lại các tệp sau (đây là toàn bộ mã của trang lỗi):</p>
<pre><code class="language-html">&lt;html&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;title&gt;Gác Nhỏ Coffee&lt;/title&gt;
  &lt;link rel="stylesheet" href="css/style.css"&gt;
  &lt;script src="js/app.js" defer&gt;&lt;/script&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;div class="top"&gt;
    &lt;img src="img/Logo.svg" alt="Logo"&gt;
    &lt;a href="index.html"&gt;Trang chủ&lt;/a&gt;
    &lt;a href="lien-he.htm"&gt;Liên hệ&lt;/a&gt;
    &lt;a href="#"&gt;Thực đơn&lt;/a&gt;
  &lt;/div&gt;
  &lt;h1&gt;Gác Nhỏ Coffee&lt;/h1&gt;
  &lt;h1&gt;Cà phê rang mộc, ngồi lâu không ai đuổi&lt;/h1&gt;
  &lt;img src="img/cafe.svg"&gt;
  &lt;h3 id="menu"&gt;Thực đơn hôm nay&lt;/h3&gt;
  &lt;table&gt;
    &lt;tr&gt;&lt;td&gt;Cà phê sữa&lt;/td&gt;&lt;td&gt;25.000đ&lt;/td&gt;&lt;/tr&gt;
    &lt;tr&gt;&lt;td&gt;Bạc xỉu&lt;/td&gt;&lt;td&gt;29.000đ&lt;/td&gt;&lt;/tr&gt;
  &lt;/table&gt;
  &lt;h3 id="menu"&gt;Về chúng tôi&lt;/h3&gt;
  &lt;p&gt;Lorem ipsum dolor sit amet, consectetur adipiscing elit.&lt;/p&gt;
  &lt;p&gt;Xem bản đồ &lt;a href="https://example.com/#gac-nho"&gt;click here&lt;/a&gt;&lt;/p&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;link rel="stylesheet" href="css/style.css"&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;main&gt;
    &lt;h1&gt;Liên hệ&lt;/h1&gt;
    &lt;form action="#"&gt;
      &lt;label for="ten"&gt;Họ tên&lt;/label&gt;
      &lt;input type="text" id="name" name="name"&gt;
      &lt;input type="email" name="email" placeholder="Email của bạn"&gt;
      &lt;textarea name="msg" id="msg"&gt;&lt;/textarea&gt;
      &lt;button type="submit"&gt;Gửi&lt;/button&gt;
    &lt;/form&gt;
  &lt;/main&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<pre><code class="language-css">body { font-family: Arial, sans-serif; color: #333; }
.top a { color: #0066cc; margin-right: 12px; }
.top a:focus { outline: none; }
h1 { color: #6b3f1d !important; }
table { width: 720px; border-collapse: collapse; }
td { padding: 6px; border-bottom: 1px solid #ddd; color: #888 !important; }
.hero {
  background: #f4e3c8;
  padding: 24px !important;

.card { border: 1px solid #ddd; }
@media (max-width: 600px) {
  table { width: 100%; }
}</code></pre>
<p>Trong <code>img/</code> cần hai ảnh nhỏ tên <strong>chữ thường</strong> <code>logo.svg</code> và <code>cafe.svg</code>: dùng bất kỳ hai ảnh nào bạn có (đổi tên cho đúng; hoặc chép hai tệp SVG ở Phụ lục; dùng đúng <code>cafe.svg</code> đó (rộng 640px) thì kết quả Bước 8 mới giống bài). Cố ý <strong>không tạo</strong> <code>js/app.js</code>. Mở <code>index.html</code> bằng Live Server (cài từ VS Code). <em>Bạn sẽ thấy:</em> trang trông hơi sơ sài nhưng không có gì "đỏ" — logo vẫn hiện (máy bạn không phân biệt hoa/thường). Mở DevTools → tab Console: một dòng lỗi đỏ báo không tải được <code>js/app.js</code> (404). Đó là lỗi duy nhất mắt bạn sẽ nhìn thấy.</p>
<p><strong>Bước 2 — Chạy máy kiểm tĩnh.</strong> Lưu <code>10-kiem-site.mjs</code> (chép toàn bộ mã ở Phụ lục, giữ đúng tên tệp; đoạn ở Phần 1b chỉ là trích) cạnh thư mục site rồi chạy <code>node 10-kiem-site.mjs gac-nho-loi</code>. <em>Bạn sẽ thấy</em> danh sách 18 lỗi như ở Phần 1b, kể cả <code>img/Logo.svg</code> sai hoa/thường — thứ mà mắt không thấy.</p>
<p><strong>Bước 3 — W3C HTML Validator.</strong> Mở <code>validator.w3.org</code>, chọn cách dán mã (direct input), dán nội dung <code>index.html</code> rồi Check. <em>Bạn sẽ thấy</em> một danh sách Error/Warning, trong đó nên có: thiếu doctype, ảnh thiếu <code>alt</code>, <code>id</code> trùng (<code>menu</code>) và cảnh báo thiếu <code>lang</code>. Hãy ghi lại chúng và <em>đối chiếu</em> với báo cáo của máy kiểm: cái nào cả hai cùng thấy (alt, id trùng, doctype) và cái nào chỉ máy kiểm thấy (liên kết gãy, hai thẻ h1, viewport). Lặp lại với <code>lien-he.html</code> (trang này thiếu <code>&lt;title&gt;</code> và có nhãn trỏ sai).</p>
<p><strong>Bước 4 — W3C CSS Validator.</strong> Mở <code>jigsaw.w3.org/css-validator</code>, dán nội dung <code>style.css</code> rồi kiểm. <em>Hãy ghi lại</em> điều nó báo (kết quả có thể khác tuỳ phiên bản). Điều chắc chắn: nó <em>không</em> coi <code>outline: none</code>, <code>!important</code> hay <code>width: 720px</code> là lỗi — chúng hợp lệ về cú pháp. Chạy tiếp (lưu <code>12-kiem-css.mjs</code> từ Phụ lục trước) <code>node 12-kiem-css.mjs gac-nho-loi/css/style.css</code> và thấy dòng <code>C01</code> về khối <code>.hero</code> chưa đóng.</p>
<p><strong>Bước 5 — WAVE.</strong> Cài tiện ích WAVE (của WebAIM) cho trình duyệt, mở lại <code>index.html</code> rồi bấm biểu tượng WAVE. <em>Bạn sẽ thấy</em> các biểu tượng đỏ trên ảnh (thiếu alt), cảnh báo nhảy cấp tiêu đề, và lỗi tương phản ở chữ trong bảng giá (màu #888 trên nền trắng không đạt 4,5:1). Mở <code>lien-he.html</code>: biểu tượng "missing form label" ở các ô.</p>
<p><strong>Bước 6 — Bàn phím.</strong> Rút tay khỏi chuột, bấm Tab ở <code>index.html</code>. <em>Bạn sẽ thấy</em> con trỏ "nhảy" qua các liên kết nhưng không có viền nào hiện ra (do <code>outline: none</code>). Giờ bạn hiểu vì sao CSS validator xanh vẫn chưa đủ.</p>
<p><strong>Bước 7 — Lighthouse.</strong> Mở cửa sổ ẩn danh với địa chỉ Live Server, DevTools → Lighthouse → chọn Mobile + các nhóm cần xem → Analyze. <em>Bạn sẽ thấy</em> các mục bị trừ điểm có nội dung gần với: ảnh không có alt, form không có nhãn, tương phản không đủ, liên kết không có chữ mô tả. Bấm "Learn more" ở một mục để đọc cách sửa.</p>
<p><strong>Bước 8 — Responsive.</strong> Trang này có <em>hai nguyên nhân riêng</em> (thiếu viewport; thiếu <code>}</code>), nên thử lần lượt:</p>
<ol>
<li><strong>Cửa sổ desktop hẹp (tắt device mode).</strong> Kéo cửa sổ trình duyệt xuống dưới 600px. <em>Bạn sẽ thấy</em> bảng giá vẫn rộng và có thanh cuộn ngang, <em>dù</em> CSS có <code>@media (max-width: 600px)</code> đặt <code>table { width: 100% }</code>. Dán đoạn Console ở Phần 1g: có <code>table</code> và <code>img</code>. Thủ phạm làm bảng không co là dấu <code>}</code> thiếu ở <code>.hero</code>.</li>
<li><strong>Device mode khi chưa có viewport.</strong> Bật device mode (<code>Ctrl</code>/<code>Cmd</code>+<code>Shift</code>+<code>M</code>), chọn bề rộng 375. <em>Bạn sẽ thấy</em> cả trang bị thu nhỏ, chữ bé tí, không cuộn ngang, Console không liệt kê <code>table</code>.</li>
<li><strong>Thêm viewport rồi thử lại device mode.</strong> Thêm <code>&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;</code> vào <code>head</code> của <code>index.html</code>. <em>Bạn sẽ thấy</em> chữ to đúng cỡ, nhưng giờ cuộn ngang vì bảng 720px và ảnh.</li>
<li><strong>Thêm dấu <code>}</code></strong> sau dòng <code>padding</code> của <code>.hero</code>. Bảng co lại; ảnh vẫn tràn cho đến khi có <code>img { max-width: 100%; height: auto; }</code>.</li>
</ol>
<p>Làm xong, gỡ các thay đổi thử (meta viewport, dấu <code>}</code> và luật <code>img</code> nếu bạn đã thêm) để <code>gac-nho-loi</code> trở lại bản lỗi trước khi sang Bước 9 và 10.</p>
<p><strong>Bước 9 — Sửa thành bản sạch.</strong> Tạo thư mục <code>gac-nho-sua</code> bằng cách sửa dần từng lỗi theo báo cáo (hoặc đối chiếu với bản sửa hoàn chỉnh <code>site-sua</code> ở Phụ lục). Bảng dưới đây cho biết mỗi mã lỗi sửa thế nào ở bài này:</p>
<table>
<thead><tr><th>Mã</th><th>Cách sửa trong site quán cà phê</th></tr></thead>
<tbody>
<tr><td>R01, R02, R04</td><td>Thêm <code>&lt;!DOCTYPE html&gt;</code>, <code>&lt;html lang="vi"&gt;</code> và <code>&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;</code></td></tr>
<tr><td>R03</td><td>Thêm <code>&lt;title&gt;Liên hệ — Gác Nhỏ Coffee&lt;/title&gt;</code> cho trang liên hệ</td></tr>
<tr><td>R05</td><td>Thêm <code>alt</code> mô tả cho ảnh quán (và <code>width</code>/<code>height</code> để trang khỏi giật khi tải)</td></tr>
<tr><td>R06, R08</td><td>Đổi hai tiêu đề thành <code>h2</code> với <code>id</code> khác nhau (<code>menu</code>, <code>about</code>)</td></tr>
<tr><td>R07, R13</td><td>Một <code>&lt;h1&gt;</code> duy nhất; bọc nội dung chính trong <code>&lt;main&gt;</code></td></tr>
<tr><td>R09</td><td>Mỗi ô nhập có <code>&lt;label for="..."&gt;</code> trỏ đúng <code>id</code> của ô</td></tr>
<tr><td>R10</td><td>Đổi <code>img/Logo.svg</code> thành <code>img/logo.svg</code>, <code>lien-he.htm</code> thành <code>lien-he.html</code>, và tạo <code>js/app.js</code></td></tr>
<tr><td>R11, R12</td><td>Liên kết "Thực đơn" trỏ <code>#menu</code>; chữ liên kết mô tả rõ ("Xem bản đồ đường đi tới quán"); thay chữ lorem ipsum bằng nội dung thật</td></tr>
<tr><td>C01–C04</td><td>Thêm dấu <code>}</code> thiếu; dùng <code>:focus-visible</code> thay <code>outline: none</code>; bỏ <code>!important</code>; đổi <code>width: 720px</code> thành <code>width: 100%; max-width: 720px</code>; thêm <code>img { max-width: 100%; height: auto; }</code> để ảnh không tràn</td></tr>
</tbody>
</table>
<p>Sau khi sửa, mở <code>site-sua/index.html</code>: trông gần như giống bản lỗi. Chạy lại: máy kiểm in <code>TỔNG: 0 lỗi</code>, WAVE không còn đỏ, validator báo sạch, bàn phím có viền xanh, bảng co đúng.</p>
<p><strong>Bước 10 — Vòng nộp–sửa bằng Git.</strong> Mở terminal ở thư mục cha của <code>gac-nho-loi</code> và gõ lần lượt các lệnh dưới. Dòng bắt đầu bằng <code>#</code> là ghi chú; ở ba chỗ "Sửa", bạn mở tệp trong VS Code, sửa và lưu <em>trước</em> khi commit (cách sửa xem bảng ở Bước 9).</p>
<pre><code class="language-bash"># Đứng TRONG thư mục gac-nho-loi (tệp 10-kiem-site.mjs nằm ở thư mục cha)
cd gac-nho-loi
git init -b main                 # tạo kho, nhánh chính tên main
git add -A                       # chọn mọi tệp
git commit -m "feat: first full version of the cafe site"
git tag -a v1.0-submit -m "Version submitted to Coursera"

# Sửa 1: trong index.html thêm alt cho ảnh cafe.svg, lưu tệp, rồi:
git commit -am "fix(a11y): add alt text to the hero photo (peer feedback #1)"
# Sửa 2: thêm doctype, lang, meta viewport vào index.html, lưu, rồi:
git commit -am "fix: add doctype, lang and viewport on the home page (peer feedback #2)"
# Sửa 3: nối label với các ô nhập trong lien-he.html, lưu, rồi:
git commit -am "fix(a11y): connect labels to the contact form fields (peer feedback #3)"

git log --oneline v1.0-submit..HEAD      # chỉ các commit SAU bản đã nộp
git diff --stat v1.0-submit HEAD         # tệp nào đã đổi
node ../10-kiem-site.mjs . --tom         # còn bao nhiêu lỗi
git tag -a v1.1-revised -m "Revised after peer review"</code></pre>
<p>Ý nghĩa: <code>-a</code> trong <code>git tag -a</code> là tag có chú thích; <code>-am</code> trong <code>git commit -am</code> là gom mọi tệp <em>đã được Git theo dõi</em> bị sửa rồi commit (tệp mới tạo phải <code>git add</code> trước); <code>v1.0-submit..HEAD</code> nghĩa là "các commit sau tag cho tới hiện tại". <code>git log</code> sẽ in ba dòng, mỗi dòng một mã ngắn và lời nhắn. Nếu màn hình dừng ở dấu <code>:</code>, bấm <code>q</code>. Nếu Git báo chưa biết bạn là ai, chạy <code>git config user.name "Ten Ban"</code> và <code>git config user.email "ban@example.com"</code> rồi commit lại. Máy kiểm sau ba lần sửa vẫn còn lỗi (xem output ở Phần 3a). Cuối cùng mở <code>50-checklist.html</code> (mã ở Phụ lục) và tick từng mục — trang nhớ trạng thái của bạn.</p>

<h3>Góc kẻ xấu và sự cố thật</h3>
<ul>
<li><strong>"Chạy trên máy tôi" và bản chưa được cập nhật (Knight Capital, 2012).</strong> Ngày 1/8/2012, công ty giao dịch chứng khoán Knight Capital triển khai phần mềm mới lên cụm máy chủ nhưng theo các tài liệu điều tra, <em>một trong tám máy</em> không nhận được bản cập nhật và vẫn chạy mã cũ; kết quả là hàng loạt lệnh giao dịch ngoài ý muốn và khoản lỗ rất lớn trong chưa đầy một giờ. Cơ quan quản lý chứng khoán Mỹ (SEC) sau đó xử phạt công ty. Liên hệ với bài này: <strong>kiểm bản ĐÃ TRIỂN KHAI, không chỉ bản trên máy bạn</strong> — quy mô của bạn nhỏ hơn nhiều, nhưng nguyên lý giống hệt (xem lại trường hợp <code>Logo.svg</code>/<code>logo.svg</code>). <em>Cách phòng:</em> checklist có mục kiểm trên địa chỉ thật; triển khai bằng quy trình lặp lại được thay vì sao chép tay.</li>
<li><strong>Link lạ khi chấm chéo.</strong> Không có vụ việc cụ thể nào cần nêu tên ở đây; nguyên tắc chung là bất kỳ địa chỉ nào do người lạ gửi đều có thể là bẫy lừa đảo hoặc chuyển hướng độc hại. <em>Cách phòng:</em> cửa sổ ẩn danh, không nhập mật khẩu, không cài gì (Phần 2d).</li>
<li><strong>Lộ bí mật trong kho public.</strong> Khoá API, mật khẩu hay tệp <code>.env</code> lỡ commit vào kho GitHub public có thể bị công cụ quét tự động tìm ra rất nhanh. Với site tĩnh của môn này bạn không cần khoá bí mật nào; nếu lỡ commit, <em>thu hồi/đổi khoá</em> trước rồi mới xoá khỏi lịch sử (xem lại <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-3-pha-code">bài 5.3</a>).</li>
<li><strong>Thẻ <code>target="_blank"</code> và <code>rel="noopener"</code>.</strong> Trang mở trong tab mới từng có thể can thiệp ngược lại trang gốc qua <code>window.opener</code> (kiểu tấn công "tabnabbing"). Trình duyệt hiện đại đã mặc định coi <code>target="_blank"</code> như có <code>noopener</code>, nhưng thêm <code>rel="noopener"</code> vẫn là thói quen tốt vì không tốn gì.</li>
</ul>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Đây là dạng câu tôi tự viết để luyện, không phải câu đề thật. Đề TE thật hay hỏi rất cụ thể (thẻ, thuộc tính, đơn vị, selector); phần kiểm chuẩn thường xuất hiện dưới dạng "công cụ/cú pháp nào đúng" hoặc "lỗi này vì sao".</p>
<ol>
<li><strong>TE.</strong> Một trang được W3C HTML Validator báo "No errors or warnings", nhưng trên điện thoại bị cuộn ngang. Giải thích đúng nhất? (A) validator sai (B) validator chỉ kiểm cú pháp HTML, không kiểm bố cục/responsive (C) cần thêm doctype (D) điện thoại không hỗ trợ HTML5. <strong>Đáp án B.</strong> Cú pháp đúng không có nghĩa bố cục đúng; kiểm bằng device mode và máy thật. A sai vì validator hoạt động đúng việc của nó.</li>
<li><strong>TE.</strong> Công cụ nào tự động phát hiện được <em>cả</em> ảnh thiếu alt <em>lẫn</em> chữ không đủ tương phản? (A) W3C CSS Validator (B) W3C HTML Validator (C) WAVE (D) lệnh <code>git log</code>. <strong>Đáp án C.</strong> HTML Validator bắt thiếu alt nhưng không đo tương phản; CSS Validator không làm cả hai.</li>
<li><strong>TE.</strong> Ảnh <code>img/Logo.svg</code> hiện bình thường trên máy Windows nhưng 404 trên GitHub Pages, tệp thật tên <code>logo.svg</code>. Nguyên nhân? (A) GitHub chặn SVG (B) máy chủ Linux phân biệt chữ hoa/thường còn máy bạn thì không (C) thiếu thuộc tính <code>alt</code> (D) thiếu viewport. <strong>Đáp án B.</strong> C không gây 404.</li>
<li><strong>TE.</strong> Nhận xét chấm chéo nào hữu ích nhất? (A) "Nice site!" (B) "Ugly design." (C) "On the Contact page the inputs have no labels, so screen readers cannot announce them; consider adding a label for each." (D) "Change everything." <strong>Đáp án C</strong> vì có chỗ, gợi ý và lý do; A/B/D không hành động được.</li>
<li><strong>TE.</strong> Validator liệt kê 12 lỗi, lỗi đầu tiên là một thẻ <code>&lt;div&gt;</code> chưa đóng. Việc đầu tiên đúng nhất? (A) sửa lỗi cuối danh sách (B) sửa lỗi đầu tiên rồi kiểm lại, vì các lỗi sau có thể là hệ quả (C) tắt validator (D) xoá toàn bộ trang. <strong>Đáp án B.</strong></li>
<li><strong>TE.</strong> Câu nào đúng về <code>outline: none</code>? (A) CSS Validator báo là lỗi (B) hợp lệ về cú pháp nhưng làm người dùng bàn phím mất dấu vị trí nếu không có thay thế (C) giúp trợ năng tốt hơn (D) chỉ ảnh hưởng điện thoại. <strong>Đáp án B.</strong></li>
<li><strong>PE (dạng thường gặp, chưa kiểm đề thật).</strong> Cho một site nhỏ có sẵn các lỗi cài sẵn (thiếu alt, sai đường dẫn ảnh, thiếu viewport, nhãn form); trong thời gian có hạn phải sửa cho đúng yêu cầu. Chuẩn bị: thuộc lòng bảng 1a và dành <strong>10–15 phút cuối</strong> mỗi bài thi để tự kiểm: mở lại <em>đúng tệp sẽ nộp</em>, kiểm đường dẫn ảnh, đóng thẻ, alt, viewport, thử thu hẹp cửa sổ. Nếu phòng thi có mạng và được dùng validator thì chạy nó; nếu không, kiểm tay theo checklist.</li>
</ol>
<p><strong>Bẫy hay sai:</strong> nhầm "validator xanh = trang tốt"; nghĩ CSS validator kiểm được trợ năng; quên rằng liên kết gãy và sai hoa/thường không bị validator bắt; chấm chéo bằng cảm giác thay vì bằng rubric; nộp sát giờ chót.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>"Definition of Done" (định nghĩa hoàn thành).</strong> Trong Scrum, nhóm thoả thuận một danh sách điều kiện mà việc phải đạt mới gọi là "xong" — thường gồm "qua kiểm tự động, có review, kiểm trên môi trường thử, đúng trợ năng". Checklist của bài này chính là một Definition of Done thu nhỏ.</li>
<li><strong>Chấm chéo ≈ code review.</strong> Mọi thay đổi vào nhánh chính thường qua pull request và được đồng nghiệp xem. Văn hoá nhận xét tốt giống Phần 2b: chỉ chỗ, gợi ý, lý do; có nơi gắn nhãn như <code>suggestion:</code> hay <code>nitpick:</code> (kiểu "Conventional Comments") để người nhận biết cái nào bắt buộc. Muốn học sâu: khoá <a href="/courses/agile-teamwork">Software Teamwork: Agile, Scrum &amp; Code Review</a>.</li>
<li><strong>Kiểm tự động trong CI.</strong> Thay vì nhớ chạy tay, nhóm đưa các kiểm vào pipeline để mỗi lần đẩy mã đều chạy: kiểm HTML (vd công cụ <code>html-validate</code> hoặc bản dòng lệnh của Nu validator), trợ năng (<code>axe-core</code>, <code>pa11y</code>), kiểm điểm Lighthouse (Lighthouse CI), kiểm liên kết gãy. Bạn là dân Node.js nên thấy ngay hình dạng: một lệnh trong <code>package.json</code>.</li>
</ul>
<pre><code class="language-json">{
  "scripts": {
    "build": "node build.mjs",
    "check": "node tools/kiem-site.mjs dist"
  }
}</code></pre>
<p>Và một bản nháp cho GitHub Actions: mỗi lần mở pull request, chạy <code>npm run check</code> sau khi <code>npm run build</code> tạo ra thư mục <code>dist</code> (máy CI mới tinh chưa có thư mục này). Công cụ kiểm trả mã thoát khác 0 khi còn lỗi nên pipeline đỏ:</p>
<pre><code class="language-text">name: site-check
on: [pull_request]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci
      - run: npm run build
      - run: npm run check</code></pre>
<p><strong>Pipeline đỏ tự nó không chặn gộp mã.</strong> Muốn chặn, phải bật branch protection (bảo vệ nhánh) cho <code>main</code> trong phần cài đặt kho và chọn job <code>check</code> làm <em>required status check</em> (phép kiểm bắt buộc phải xanh).</p>
<ul>
<li><strong>Môi trường thử (staging) trước môi trường thật.</strong> Công ty không nhảy thẳng lên bản chạy cho khách; có một bản "y hệt thật" để kiểm trước (đúng bài học Knight Capital ở trên). QA và product owner thử rồi mới "ký duyệt".</li>
<li><strong>Quy trình nhóm đồ án SWP391.</strong> Trước demo cuối kỳ, nhóm nên có một người đóng vai "giám khảo" chạy checklist và mở site bằng một máy chưa từng cài gì. Lỗi nào bắt được lúc đó rẻ hơn nhiều so với lúc giảng viên mở lên.</li>
<li><strong>Phía backend cũng vậy.</strong> Bạn học Node.js/Spring Boot: những kiểm này tương ứng với test tự động và validate dữ liệu ở máy chủ (đã nhắc ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-9-validate-form">bài 3.9</a>): kiểm ở client giúp trải nghiệm, kiểm ở server mới chặn được kẻ xấu.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>"How do you check a web page before you release it?"</strong> (Bạn kiểm một trang web thế nào trước khi phát hành?) <em>Cách trả lời:</em> nêu <strong>nhiều lớp</strong>, mỗi lớp một công cụ và bắt loại lỗi nào: validator cho cú pháp, WAVE/axe và bàn phím cho trợ năng, Lighthouse cho chất lượng tổng hợp, device mode + máy thật cho responsive, rồi kiểm bản đã triển khai. Nhấn mạnh <em>không công cụ nào đủ</em>.</li>
<li><strong>"Lighthouse gives your site 100 for accessibility. Is it accessible?"</strong> (Lighthouse chấm 100 trợ năng, vậy trang đã dễ tiếp cận chưa?) <em>Trả lời:</em> chưa chắc. Công cụ tự động chỉ bắt một phần; còn phải kiểm bàn phím, thứ tự đọc, chất lượng alt, thử với trình đọc màn hình. Điểm 100 là điều kiện cần, chưa phải đủ.</li>
<li><strong>"A reviewer asks for a change you disagree with. What do you do?"</strong> (Người review yêu cầu một thay đổi bạn không đồng ý, bạn làm gì?) <em>Trả lời:</em> trước tiên kiểm chứng xem họ nói đúng không; nếu là yêu cầu vi phạm tiêu chuẩn thì sửa; nếu là sở thích, giải thích lý do bằng dữ kiện (vd màu này đạt tương phản) và nhã nhặn đề xuất phương án; không phòng thủ, không im lặng bỏ qua.</li>
<li><strong>"Tell me about a bug you only found after deployment."</strong> (Kể về một lỗi chỉ thấy sau khi triển khai.) <em>Trả lời:</em> dùng chính câu chuyện hoa/thường (<code>Logo.svg</code> vs <code>logo.svg</code>): triệu chứng, cách tìm (Network 404), nguyên nhân (Linux phân biệt hoa/thường), cách phòng (quy ước tên chữ thường + kiểm bản đã đăng + máy kiểm). Câu chuyện thật nhỏ vẫn thuyết phục hơn câu trả lời chung chung.</li>
</ol>

<h3>Liên kết với khoá khác</h3>
<ul>
<li><strong>Git:</strong> phần nền này bạn đã học ở web-foundations <a href="/courses/web-foundations/learn?lessonSlug=wf-10-3-git-workflow">bài 10.3 — Quy trình Git cho công việc thật</a>; ở đây mình dùng tag và commit theo từng nhận xét. Muốn học sâu: khoá <a href="/courses/git">Git &amp; GitHub</a>.</li>
<li><strong>Đưa lên mạng và đo hiệu năng:</strong> web-foundations <a href="/courses/web-foundations/learn?lessonSlug=wf-14-3-deploy">bài 14.3 — Đưa lên hosting</a> và <a href="/courses/web-foundations/learn?lessonSlug=wf-14-4-performance">bài 14.4 — Đo hiệu năng</a>.</li>
<li><strong>Trợ năng sâu hơn trong React:</strong> khoá React <a href="/courses/react/learn?lessonSlug=rx-8-4-a11y">bài 8.4 — Component dễ tiếp cận (kiểm bằng axe)</a> — học sau khi qua FER202.</li>
<li><strong>SEO và đo lường:</strong> xem tiếp <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-4-seo-hieu-nang">bài A.4 — SEO cơ bản, thẻ meta, Core Web Vitals</a> của chính môn này; muốn sâu hơn: khoá <a href="/courses/seo-analytics">SEO &amp; Analytics for the Web</a>.</li>
<li><strong>Làm việc nhóm và code review:</strong> <a href="/courses/agile-teamwork">Software Teamwork: Agile, Scrum &amp; Code Review</a>; và đồ án nhóm ở môn <a href="/academy/courses/software-development-project">SWP391</a>.</li>
<li><strong>Tự động hoá kiểm tra:</strong> <a href="/courses/github-actions">GitHub Actions</a>. Về thiết kế giao diện nhìn từ góc người dùng: <a href="/courses/ux-ui-for-developers">UX/UI for Developers</a>.</li>
</ul>

<h3>📎 Phụ lục — mã đầy đủ để chép chạy</h3>
<p>Mỗi khối là <em>trọn một tệp</em>: lưu đúng tên ghi phía trên. Các script cần Node.js. Bố trí thư mục:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Thư mục làm việc</span><span class="lz-v"><code>10-kiem-site.mjs</code>, <code>12-kiem-css.mjs</code>, <code>30-nhan-xet.mjs</code>, <code>40-git-nop.sh</code>, <code>50-checklist.html</code></span></div>
  <div class="lz-layer"><span class="lz-k">gac-nho-loi/</span><span class="lz-v">bản lỗi (Bước 1)</span></div>
  <div class="lz-layer"><span class="lz-k">gac-nho-sua/</span><span class="lz-v">bản sửa (Bước 9)</span></div>
</div>
<p><strong><code>10-kiem-site.mjs</code></strong></p>
<pre><code class="language-javascript">// "Máy kiểm trước khi nộp" mini: đọc mọi tệp .html trong một thư mục site và báo lỗi hay gặp.
// Dùng:  node 10-kiem-site.mjs &lt;thư-mục-site&gt;          (báo cáo đầy đủ)
//        node 10-kiem-site.mjs &lt;thư-mục-site&gt; --tom    (chỉ in tóm tắt)
// Đây là kiểm TĨNH bằng regex — bổ sung chứ KHÔNG thay W3C Validator, WAVE, Lighthouse.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname, relative, sep } from 'node:path';

export const LUAT = {
  R01: 'thiếu &lt;!DOCTYPE html&gt;',
  R02: '&lt;html&gt; thiếu thuộc tính lang',
  R03: 'thiếu &lt;title&gt; hoặc &lt;title&gt; rỗng',
  R04: 'thiếu &lt;meta name="viewport"&gt;',
  R05: '&lt;img&gt; thiếu alt',
  R06: 'id bị trùng',
  R07: 'số thẻ &lt;h1&gt; không bằng 1',
  R08: 'nhảy cấp tiêu đề (vd h1 -&gt; h3)',
  R09: 'ô nhập không có &lt;label&gt; khớp',
  R10: 'liên kết/tệp cục bộ không tồn tại (kể cả sai HOA/thường)',
  R11: 'liên kết giữ chỗ href="#" hoặc chữ "click here"',
  R12: 'còn chữ giữ chỗ lorem ipsum',
  R13: 'số thẻ &lt;main&gt; không bằng 1',
};

const dongTai = (txt, pos) =&gt; txt.slice(0, pos).split('&#92;n').length;

// Kiểm một tên đường dẫn có tồn tại ĐÚNG chữ hoa/thường không (máy Windows/macOS hay bỏ qua, server Linux thì không).
export function tonTaiDungHoa(goc, duongTuongDoi) {
  const parts = duongTuongDoi.split('/').filter((p) =&gt; p &amp;&amp; p !== '.');
  let cur = goc;
  for (const p of parts) {
    if (p === '..') { cur = dirname(cur); continue; }
    if (!existsSync(cur) || !statSync(cur).isDirectory()) return false;
    if (!readdirSync(cur).includes(p)) return false;
    cur = join(cur, p);
  }
  return existsSync(cur);
}

function attrs(chuoi) {
  const o = {};
  for (const m of chuoi.matchAll(/([a-zA-Z:-]+)(?:&#92;s*=&#92;s*(?:"([^"]*)"|'([^']*)'|([^&#92;s&gt;]+)))?/g)) o[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? '';
  return o;
}

export function kiemMotTrang(duongFile, goc) {
  const txt = readFileSync(duongFile, 'utf8');
  const loi = [];
  const them = (ma, pos, ghiChu = '') =&gt; loi.push({ ma, dong: dongTai(txt, pos), ghiChu });
  const thuMucTrang = dirname(duongFile);
  const khongComment = txt.replace(/&lt;!--[&#92;s&#92;S]*?--&gt;/g, (m) =&gt; ' '.repeat(m.length));

  if (!/^&#92;s*&lt;!doctype html&gt;/i.test(txt)) them('R01', 0);
  const html = khongComment.match(/&lt;html&#92;b([^&gt;]*)&gt;/i);
  if (!html || !('lang' in attrs(html[1]))) them('R02', html ? html.index : 0);
  const title = khongComment.match(/&lt;title&#92;b[^&gt;]*&gt;([&#92;s&#92;S]*?)&lt;&#92;/title&gt;/i);
  if (!title || !title[1].trim()) them('R03', title ? title.index : 0);
  if (!/&lt;meta&#92;b[^&gt;]*name&#92;s*=&#92;s*["']viewport["']/i.test(khongComment)) them('R04', 0);

  const ids = new Map();
  const nhan = new Set(); // các id mà &lt;label for&gt; trỏ tới
  for (const m of khongComment.matchAll(/&lt;label&#92;b([^&gt;]*)&gt;/gi)) { const a = attrs(m[1]); if (a.for) nhan.add(a.for); }
  const mucTieuDe = [];
  let soH1 = 0, soMain = 0;

  for (const m of khongComment.matchAll(/&lt;([a-zA-Z][a-zA-Z0-9]*)&#92;b([^&gt;]*)&gt;/g)) {
    const ten = m[1].toLowerCase(), a = attrs(m[2]);
    if (a.id !== undefined) { if (ids.has(a.id)) them('R06', m.index, &#96;id="&#36;{a.id}" (đã dùng ở dòng &#36;{ids.get(a.id)})&#96;); else ids.set(a.id, dongTai(txt, m.index)); }
    if (ten === 'img' &amp;&amp; !('alt' in a)) them('R05', m.index, &#96;&lt;img src="&#36;{a.src ?? ''}"&gt;&#96;);
    if (ten === 'h1') soH1++;
    if (ten === 'main') soMain++;
    if (/^h[1-6]$/.test(ten)) {
      const c = Number(ten[1]), truoc = mucTieuDe.at(-1);
      if (truoc &amp;&amp; c &gt; truoc + 1) them('R08', m.index, &#96;h&#36;{truoc} -&gt; h&#36;{c}&#96;);
      mucTieuDe.push(c);
    }
    if (ten === 'input' &amp;&amp; !['hidden', 'submit', 'button', 'reset', 'image'].includes((a.type ?? 'text').toLowerCase())) {
      if (!a.id || !nhan.has(a.id)) them('R09', m.index, &#96;&lt;input name="&#36;{a.name ?? ''}"&gt; không có label for="&#36;{a.id ?? '...'}"&#96;);
    }
    if (ten === 'textarea' || ten === 'select') { if (!a.id || !nhan.has(a.id)) them('R09', m.index, &#96;&lt;&#36;{ten} name="&#36;{a.name ?? ''}"&gt;&#96;); }
    const dich = ten === 'a' || ten === 'link' ? a.href : (ten === 'img' || ten === 'script') ? a.src : undefined;
    if (dich !== undefined) {
      if (ten === 'a' &amp;&amp; dich === '#') them('R11', m.index, 'href="#"');
      else if (!/^(https?:|mailto:|tel:|#|data:|&#92;/&#92;/)/i.test(dich) &amp;&amp; dich !== '') {
        const sach = dich.split('#')[0].split('?')[0];
        if (sach &amp;&amp; !tonTaiDungHoa(thuMucTrang, decodeURI(sach))) them('R10', m.index, &#96;"&#36;{dich}" không có trong thư mục&#96;);
      }
    }
  }
  for (const m of khongComment.matchAll(/&lt;a&#92;b[^&gt;]*&gt;([&#92;s&#92;S]*?)&lt;&#92;/a&gt;/gi)) {
    if (/^&#92;s*(click here|here|read more)&#92;s*$/i.test(m[1].replace(/&lt;[^&gt;]+&gt;/g, ''))) them('R11', m.index, &#96;chữ liên kết "&#36;{m[1].trim()}"&#96;);
  }
  for (const m of khongComment.matchAll(/&lt;a&#92;b[^&gt;]*href&#92;s*=&#92;s*["']#([^"']+)["']/gi)) {
    if (!ids.has(m[1])) them('R10', m.index, &#96;neo #&#36;{m[1]} không có id tương ứng&#96;);
  }
  if (soH1 !== 1) them('R07', 0, &#96;có &#36;{soH1} thẻ &lt;h1&gt;&#96;);
  if (soMain !== 1) them('R13', 0, &#96;có &#36;{soMain} thẻ &lt;main&gt;&#96;);
  if (/lorem ipsum/i.test(khongComment)) them('R12', khongComment.search(/lorem ipsum/i));
  loi.sort((x, y) =&gt; x.dong - y.dong || x.ma.localeCompare(y.ma));
  return loi;
}

export function lietKeHtml(goc, thu = goc, kq = []) {
  for (const t of readdirSync(thu).sort()) {
    const p = join(thu, t);
    if (statSync(p).isDirectory()) lietKeHtml(goc, p, kq); else if (t.endsWith('.html')) kq.push(p);
  }
  return kq;
}

if (process.argv[1] &amp;&amp; process.argv[1].endsWith('10-kiem-site.mjs')) {
  const goc = process.argv[2];
  if (!goc) { console.error('Dùng: node 10-kiem-site.mjs &lt;thư-mục-site&gt; [--tom]'); process.exit(2); }
  const tom = process.argv.includes('--tom');
  const dem = {}; let tong = 0;
  for (const f of lietKeHtml(goc)) {
    const ten = relative(goc, f).split(sep).join('/');
    const loi = kiemMotTrang(f, goc);
    if (!tom) {
      console.log(&#96;== &#36;{ten}  (&#36;{loi.length} lỗi)&#96;);
      for (const l of loi) console.log(&#96;  dòng &#36;{String(l.dong).padStart(2)}  &#36;{l.ma}  &#36;{LUAT[l.ma]}&#36;{l.ghiChu ? ' — ' + l.ghiChu : ''}&#96;);
    }
    for (const l of loi) { dem[l.ma] = (dem[l.ma] ?? 0) + 1; tong++; }
  }
  const chiTiet = Object.keys(dem).sort().map((k) =&gt; &#96;&#36;{k}×&#36;{dem[k]}&#96;).join(' ');
  console.log(&#96;TỔNG: &#36;{tong} lỗi&#36;{tong ? '  [' + chiTiet + ']' : ''}&#96;);
  process.exitCode = tong ? 1 : 0;
}</code></pre>
<p><strong><code>12-kiem-css.mjs</code></strong></p>
<pre><code class="language-javascript">// Kiểm CSS "mini": ngoặc nhọn có cân không, và vài thói quen dễ làm hỏng trải nghiệm.
// Dùng:  node 12-kiem-css.mjs &lt;tệp.css&gt;
// Chỉ là bổ sung; kiểm chuẩn thật dùng W3C CSS Validator (jigsaw.w3.org/css-validator).
import { readFileSync } from 'node:fs';

export function kiemCss(css) {
  const bo = css.replace(/&#92;/&#92;*[&#92;s&#92;S]*?&#92;*&#92;//g, (m) =&gt; m.replace(/[^&#92;n]/g, ' ')); // bỏ comment, giữ số dòng
  const vanDe = [];
  const ngan = []; // ngăn xếp các dấu { đang mở: {dong, selector}
  let dong = 1, dau = 0;
  for (let i = 0; i &lt; bo.length; i++) {
    const c = bo[i];
    if (c === '&#92;n') dong++;
    if (c === '{') { ngan.push({ dong, sel: bo.slice(dau, i).trim().split('&#92;n').pop().trim() }); dau = i + 1; }
    else if (c === '}') { if (!ngan.length) vanDe.push({ dong, ma: 'C01', ghi: 'có "}" thừa, không có "{" tương ứng' }); else ngan.pop(); dau = i + 1; }
    else if (c === ';') dau = i + 1;
  }
  for (const m of ngan) vanDe.push({ dong: m.dong, ma: 'C01', ghi: &#96;khối "&#36;{m.sel} {" mở ở đây nhưng không bao giờ đóng — các luật sau nó bị nuốt/hiểu sai&#96; });
  const dongCuaViTri = (pos) =&gt; bo.slice(0, pos).split('&#92;n').length;
  for (const m of bo.matchAll(/outline&#92;s*:&#92;s*(none|0)&#92;b/g)) vanDe.push({ dong: dongCuaViTri(m.index), ma: 'C02', ghi: 'xoá viền focus (outline) — người dùng bàn phím mất dấu vị trí; nếu xoá phải thay bằng :focus-visible' });
  for (const m of bo.matchAll(/!important/g)) vanDe.push({ dong: dongCuaViTri(m.index), ma: 'C03', ghi: '!important — ép thắng cascade, rất khó sửa về sau' });
  for (const m of bo.matchAll(/(^|[;{&#92;s])width&#92;s*:&#92;s*(&#92;d+)px/g)) if (Number(m[2]) &gt;= 600) vanDe.push({ dong: dongCuaViTri(m.index), ma: 'C04', ghi: &#96;width: &#36;{m[2]}px cố định — màn hình hẹp sẽ bị cuộn ngang; dùng max-width hoặc %&#96; });
  return vanDe.sort((a, b) =&gt; a.dong - b.dong);
}

if (process.argv[1] &amp;&amp; process.argv[1].endsWith('12-kiem-css.mjs')) {
  const f = process.argv[2];
  const v = kiemCss(readFileSync(f, 'utf8'));
  console.log(&#96;&#36;{f}: &#36;{v.length} vấn đề&#96;);
  for (const x of v) console.log(&#96;  dòng &#36;{String(x.dong).padStart(2)}  &#36;{x.ma}  &#36;{x.ghi}&#96;);
}</code></pre>
<p><strong><code>30-nhan-xet.mjs</code></strong></p>
<pre><code class="language-javascript">// Máy "chấm nhận xét" đồ chơi: một nhận xét chấm chéo HỮU ÍCH thường có
//   (1) điều làm tốt  (2) chỉ rõ Ở ĐÂU  (3) gợi ý SỬA gì  (4) LÝ DO — và đủ dài để có nội dung.
// Chỉ là heuristic (đoán theo từ khoá) để bạn thấy khung; người đọc thật mới là giám khảo.
export const CAU = [
  'Nice site!',
  'The design is ugly and boring.',
  'Your images are too big.',
  'I think you should change everything.',
  'Good job. The navigation bar is clear and works on my phone. On the Contact page the form fields have no visible labels, so I did not know what to type in the second box. Consider adding a label above each field.',
  'On index.html the hero photo has no alt text (WAVE shows a red error). Please add a short description, for example alt="A cup of coffee on a wooden table", so screen reader users know what the photo shows. The colours are consistent, which makes the pages feel like one site.',
];
const RE = {
  khen: /&#92;b(good|great|nice|clear|clean|works?|well|consistent|readable|easy|love)&#92;b/i,
  cho: /&#92;b(page|header|footer|nav(igation)?|menu|button|form|hero|image|photo|section|heading|h[1-6]|line|css|layout|colou?rs?|font|link|alt)&#92;b|&#92;.html|&#92;.css/i,
  sua: /&#92;b(try|consider|could|would|should|please|add|change|use|replace|increase|reduce|move|make)&#92;b/i,
  lyDo: /&#92;b(because|so that|so|since|which)&#92;b/i,
  che: /&#92;b(ugly|boring|bad|terrible|stupid|hate)&#92;b/i,
};
export function cham(s) {
  const tu = s.trim().split(/&#92;s+/).length;
  const co = { khen: RE.khen.test(s), cho: RE.cho.test(s), sua: RE.sua.test(s), lyDo: RE.lyDo.test(s) };
  let diem = Object.values(co).filter(Boolean).length;
  const ghi = [];
  if (tu &lt; 15) { diem = Math.min(diem, 1); ghi.push('quá ngắn'); }
  if (RE.che.test(s) &amp;&amp; !co.cho) { diem = 0; ghi.push('chê chung chung, không chỉ chỗ nào'); }
  if (!co.cho) ghi.push('chưa chỉ ra Ở ĐÂU');
  if (!co.sua) ghi.push('chưa gợi ý sửa');
  if (!co.lyDo) ghi.push('chưa nói VÌ SAO');
  return { tu, co, diem, ghi };
}
if (process.argv[1] &amp;&amp; process.argv[1].endsWith('30-nhan-xet.mjs')) {
  CAU.forEach((s, i) =&gt; {
    const r = cham(s);
    console.log(&#96;#&#36;{i + 1} (&#36;{String(r.tu).padStart(2)} từ)  điểm &#36;{r.diem}/4  khen:&#36;{+r.co.khen} chỗ:&#36;{+r.co.cho} sửa:&#36;{+r.co.sua} lý do:&#36;{+r.co.lyDo}&#96;);
    console.log('    "' + s.slice(0, 70) + (s.length &gt; 70 ? '…' : '') + '"');
    if (r.ghi.length) console.log('    thiếu: ' + r.ghi.join('; '));
  });
}</code></pre>
<p><strong><code>40-git-nop.sh</code></strong> — tuỳ chọn, tự động hoá Bước 10. Script chép từ thư mục <code>site-loi</code> đặt cạnh nó: hãy đổi tên một <em>bản sao</em> của <code>gac-nho-loi</code> (chưa sửa, chưa <code>git init</code>) thành <code>site-loi</code>, rồi chạy <code>sh 40-git-nop.sh</code> (Windows: dùng Git Bash). Nó tự xoá và tạo lại thư mục tạm <code>_kho-tam</code> ngay cạnh script.</p>
<pre><code class="language-bash">#!/bin/sh
# Mô phỏng vòng "nộp -&gt; nhận xét -&gt; sửa -&gt; nộp lại" bằng Git: một tag cho bản nộp, mỗi nhận xét một commit.
# Chạy trong kho tạm (tự xoá cuối bài). Không cần tài khoản GitHub.
set -e
AQUI=$(cd "$(dirname "$0")" &amp;&amp; pwd)
TMP="$AQUI/_kho-tam"
rm -rf "$TMP"; mkdir "$TMP"; cp -R "$AQUI/site-loi/." "$TMP/"
cd "$TMP"
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_SYSTEM=/dev/null
G="git -c user.name=Demo -c user.email=demo@example.invalid"
git init -q -b main
$G add -A
$G commit -q -m "feat: first full version of the cafe site"
$G tag -a v1.0-submit -m "Version submitted to Coursera"
echo "--- Kiem ban nop (v1.0-submit):"
node "$AQUI/10-kiem-site.mjs" . --tom || true

# Nhan xet #1: anh quan thieu alt
perl -pi -e 's|&lt;img src="img/cafe.svg"&gt;|&lt;img src="img/cafe.svg" alt="A white coffee cup on a wooden table"&gt;|' index.html
$G commit -q -am "fix(a11y): add alt text to the hero photo (peer feedback #1)"
# Nhan xet #2: thieu doctype, lang, viewport
perl -0pi -e 's|^&lt;html&gt;|&lt;!DOCTYPE html&gt;&#92;n&lt;html lang="vi"&gt;|' index.html
perl -pi -e 's|(&lt;meta charset="utf-8"&gt;)|$1&#92;n  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;|' index.html
$G commit -q -am "fix: add doctype, lang and viewport on the home page (peer feedback #2)"
# Nhan xet #3: form lien he khong co nhan
perl -0pi -e 's|for="ten"|for="name"|; s|(&lt;input type="email" name="email")|&lt;label for="email"&gt;Email&lt;/label&gt;&#92;n      &lt;input type="email" id="email" name="email"|; s|(&lt;textarea name="msg" id="msg"&gt;)|&lt;label for="msg"&gt;Message&lt;/label&gt;&#92;n      $1|; s|&lt;input type="email" id="email" name="email" placeholder="[^"]*"&gt;|&lt;input type="email" id="email" name="email"&gt;|' lien-he.html
$G commit -q -am "fix(a11y): connect labels to the contact form fields (peer feedback #3)"

echo "--- Cac commit sua theo nhan xet (v1.0-submit..HEAD):"
git log --format='  %s' v1.0-submit..HEAD
echo "--- Thay doi so voi ban da nop:"
git diff --stat v1.0-submit HEAD | sed 's/^/  /'
echo "--- Kiem lai sau khi sua (khong de loi cu quay lai):"
node "$AQUI/10-kiem-site.mjs" . --tom || true
$G tag -a v1.1-revised -m "Revised after peer review"
echo "--- Cac tag:"
git tag -n | sed 's/^/  /'
cd "$AQUI" &amp;&amp; rm -rf "$TMP"</code></pre>
<p><strong><code>50-checklist.html</code></strong> — mở thẳng bằng trình duyệt</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Checklist trước khi nộp — WED201c&lt;/title&gt;
  &lt;style&gt;
    body { font-family: system-ui, sans-serif; max-width: 42rem; margin: 2rem auto; padding: 0 1rem; line-height: 1.5; }
    h1 { font-size: 1.5rem; }
    li { list-style: none; margin: .4rem 0; }
    label { cursor: pointer; }
    .xong { color: #067a3c; font-weight: 700; }
    #dem { font-size: 1.1rem; }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;main&gt;
    &lt;h1&gt;Checklist trước khi nộp&lt;/h1&gt;
    &lt;p id="dem" aria-live="polite"&gt;0 / 0 mục&lt;/p&gt;
    &lt;ul id="ds"&gt;
      &lt;li&gt;&lt;label&gt;&lt;input type="checkbox"&gt; W3C HTML Validator: MỌI trang đều "No errors"&lt;/label&gt;&lt;/li&gt;
      &lt;li&gt;&lt;label&gt;&lt;input type="checkbox"&gt; W3C CSS Validator: không còn Error (Warning đã đọc và hiểu)&lt;/label&gt;&lt;/li&gt;
      &lt;li&gt;&lt;label&gt;&lt;input type="checkbox"&gt; WAVE: 0 Error ở mọi trang; Alert đã xem từng cái&lt;/label&gt;&lt;/li&gt;
      &lt;li&gt;&lt;label&gt;&lt;input type="checkbox"&gt; Chỉ dùng bàn phím (Tab) đi hết trang, luôn thấy viền focus&lt;/label&gt;&lt;/li&gt;
      &lt;li&gt;&lt;label&gt;&lt;input type="checkbox"&gt; Lighthouse (cửa sổ ẩn danh, Mobile): đã đọc từng mục bị trừ điểm&lt;/label&gt;&lt;/li&gt;
      &lt;li&gt;&lt;label&gt;&lt;input type="checkbox"&gt; Responsive: không cuộn ngang ở 320px, 768px, 1280px&lt;/label&gt;&lt;/li&gt;
      &lt;li&gt;&lt;label&gt;&lt;input type="checkbox"&gt; Console không có chữ đỏ; Network không có dòng 404&lt;/label&gt;&lt;/li&gt;
      &lt;li&gt;&lt;label&gt;&lt;input type="checkbox"&gt; Mọi liên kết nội bộ bấm được trên bản ĐÃ ĐƯA LÊN MẠNG&lt;/label&gt;&lt;/li&gt;
      &lt;li&gt;&lt;label&gt;&lt;input type="checkbox"&gt; Đối chiếu từng dòng rubric của đề với trang của mình&lt;/label&gt;&lt;/li&gt;
      &lt;li&gt;&lt;label&gt;&lt;input type="checkbox"&gt; Mở URL nộp bằng cửa sổ ẩn danh + điện thoại (4G)&lt;/label&gt;&lt;/li&gt;
    &lt;/ul&gt;
    &lt;script&gt;
      const ds = document.querySelectorAll('#ds input');
      const KHOA = 'wed201c-checklist-5-4';
      const cu = JSON.parse(localStorage.getItem(KHOA) || '[]');
      function capNhat() {
        const tick = [...ds].map((c) =&gt; c.checked);
        localStorage.setItem(KHOA, JSON.stringify(tick));
        const n = tick.filter(Boolean).length;
        const dem = document.getElementById('dem');
        dem.textContent = n + ' / ' + ds.length + ' mục' + (n === ds.length ? ' — sẵn sàng nộp!' : '');
        dem.className = n === ds.length ? 'xong' : '';
      }
      ds.forEach((c, i) =&gt; { c.checked = !!cu[i]; c.addEventListener('change', capNhat); });
      capNhat();
    &lt;/script&gt;
  &lt;/main&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p><strong><code>gac-nho-sua/index.html</code></strong></p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Gác Nhỏ Coffee — cà phê rang mộc&lt;/title&gt;
  &lt;link rel="stylesheet" href="css/style.css"&gt;
  &lt;script src="js/app.js" defer&gt;&lt;/script&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;header class="top"&gt;
    &lt;img src="img/logo.svg" alt="Logo Gác Nhỏ Coffee" width="120" height="40"&gt;
    &lt;nav aria-label="Chính"&gt;
      &lt;a href="index.html"&gt;Trang chủ&lt;/a&gt;
      &lt;a href="lien-he.html"&gt;Liên hệ&lt;/a&gt;
      &lt;a href="#menu"&gt;Thực đơn&lt;/a&gt;
    &lt;/nav&gt;
  &lt;/header&gt;
  &lt;main&gt;
    &lt;h1&gt;Gác Nhỏ Coffee&lt;/h1&gt;
    &lt;p class="hero"&gt;Cà phê rang mộc, ngồi lâu không ai đuổi.&lt;/p&gt;
    &lt;img src="img/cafe.svg" alt="Một tách cà phê trắng đặt trên bàn gỗ" width="640" height="320"&gt;
    &lt;h2 id="menu"&gt;Thực đơn hôm nay&lt;/h2&gt;
    &lt;table&gt;
      &lt;caption&gt;Giá đồ uống&lt;/caption&gt;
      &lt;thead&gt;&lt;tr&gt;&lt;th scope="col"&gt;Món&lt;/th&gt;&lt;th scope="col"&gt;Giá&lt;/th&gt;&lt;/tr&gt;&lt;/thead&gt;
      &lt;tbody&gt;
        &lt;tr&gt;&lt;td&gt;Cà phê sữa&lt;/td&gt;&lt;td&gt;25.000đ&lt;/td&gt;&lt;/tr&gt;
        &lt;tr&gt;&lt;td&gt;Bạc xỉu&lt;/td&gt;&lt;td&gt;29.000đ&lt;/td&gt;&lt;/tr&gt;
      &lt;/tbody&gt;
    &lt;/table&gt;
    &lt;h2 id="about"&gt;Về chúng tôi&lt;/h2&gt;
    &lt;p&gt;Quán nhỏ ở tầng hai, mở từ sáng tới tối, có ổ cắm ở mọi bàn.&lt;/p&gt;
    &lt;p&gt;&lt;a href="https://example.com/#gac-nho"&gt;Xem bản đồ đường đi tới quán&lt;/a&gt;&lt;/p&gt;
  &lt;/main&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p><strong><code>gac-nho-sua/lien-he.html</code></strong></p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Liên hệ — Gác Nhỏ Coffee&lt;/title&gt;
  &lt;link rel="stylesheet" href="css/style.css"&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;main&gt;
    &lt;h1&gt;Liên hệ&lt;/h1&gt;
    &lt;form action="#"&gt;
      &lt;label for="name"&gt;Họ tên&lt;/label&gt;
      &lt;input type="text" id="name" name="name" autocomplete="name"&gt;
      &lt;label for="email"&gt;Email&lt;/label&gt;
      &lt;input type="email" id="email" name="email" autocomplete="email"&gt;
      &lt;label for="msg"&gt;Lời nhắn&lt;/label&gt;
      &lt;textarea name="msg" id="msg"&gt;&lt;/textarea&gt;
      &lt;button type="submit"&gt;Gửi&lt;/button&gt;
    &lt;/form&gt;
  &lt;/main&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p><strong><code>gac-nho-sua/css/style.css</code></strong></p>
<pre><code class="language-css">body { font-family: Arial, sans-serif; color: #333; }
.top a { color: #0066cc; margin-right: 12px; }
.top a:focus-visible { outline: 3px solid #0a84ff; outline-offset: 2px; }
h1 { color: #6b3f1d; }
table { width: 100%; max-width: 720px; border-collapse: collapse; }
td { padding: 6px; border-bottom: 1px solid #ddd; color: #555; }
.hero {
  background: #f4e3c8;
  padding: 24px;
}
img { max-width: 100%; height: auto; }
label { display: block; margin-top: 12px; }
@media (max-width: 600px) {
  table { font-size: 0.95rem; }
}</code></pre>
<p><strong><code>gac-nho-sua/js/app.js</code></strong></p>
<pre><code class="language-javascript">// Đánh dấu "JS đã chạy" để CSS có thể bật thêm hiệu ứng; không có JS trang vẫn dùng được.
document.documentElement.classList.add('js');</code></pre>
<p><strong><code>gac-nho-sua/img/logo.svg</code></strong> — dùng cho cả bản lỗi và bản sửa</p>
<pre><code class="language-html">&lt;svg xmlns="http://www.w3.org/2000/svg" width="120" height="40" viewBox="0 0 120 40"&gt;&lt;rect width="120" height="40" rx="8" fill="#6b3f1d"/&gt;&lt;circle cx="20" cy="20" r="9" fill="#f4e3c8"/&gt;&lt;rect x="38" y="16" width="70" height="8" rx="4" fill="#f4e3c8"/&gt;&lt;/svg&gt;</code></pre>
<p><strong><code>gac-nho-sua/img/cafe.svg</code></strong> — dùng cho cả bản lỗi và bản sửa</p>
<pre><code class="language-html">&lt;svg xmlns="http://www.w3.org/2000/svg" width="640" height="320" viewBox="0 0 640 320"&gt;&lt;rect width="640" height="320" fill="#f4e3c8"/&gt;&lt;ellipse cx="320" cy="230" rx="150" ry="28" fill="#c9a77a"/&gt;&lt;path d="M230 120h180v80a90 70 0 0 1-180 0z" fill="#fff"/&gt;&lt;path d="M410 140h30a30 30 0 0 1 0 60h-30" fill="none" stroke="#fff" stroke-width="14"/&gt;&lt;rect x="236" y="126" width="168" height="26" fill="#6b3f1d"/&gt;&lt;/svg&gt;</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Lấy <strong>trang tồi nhất</strong> trong dự án của bạn (hoặc bản <code>gac-nho-loi</code> bạn gõ ở Bước 1). Lưu <code>10-kiem-site.mjs</code> từ Phụ lục rồi chạy <code>node 10-kiem-site.mjs &lt;thư-mục&gt;</code> và chụp/ghi lại số lỗi theo từng mã Rxx.</li>
<li>Dán <strong>hai trang</strong> bất kỳ vào W3C HTML Validator. Ghi bảng nhỏ gồm ba cột: thông báo — nghĩa là gì — bạn đã sửa thế nào. Cả hai trang phải đạt "No errors".</li>
<li>Chạy WAVE trên trang chủ, bấm Tab đi hết trang, rồi chạy Lighthouse trong cửa sổ ẩn danh. Với mỗi công cụ chọn <em>một</em> lỗi thật và sửa.</li>
<li>Viết <strong>một nhận xét chấm chéo</strong> bằng tiếng Anh cho trang của chính mình (như thể bạn là người lạ), đủ bốn ý Khen – Chỉ chỗ – Gợi ý – Lý do, rồi chạy <code>node 30-nhan-xet.mjs</code> (tệp ở Phụ lục; thêm câu của bạn vào mảng <code>CAU</code>) xem được mấy điểm.</li>
<li>Tạo tag <code>v1.0-submit</code>, sửa một nhận xét bằng một commit riêng, rồi chạy <code>git log</code> và <code>git diff --stat v1.0-submit HEAD</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> (a) máy kiểm báo <code>TỔNG: 0 lỗi</code> trên mọi trang, (b) cả hai trang đã dán vào validator đều hiện "No errors", (c) <code>git log v1.0-submit..HEAD</code> in ra ít nhất một commit có ghi "feedback", và (d) nhận xét tiếng Anh của bạn đạt 4/4 theo máy chấm đồ chơi <em>và</em> bạn tự đọc thấy hữu ích.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">validation (kiểm chuẩn)</span><span class="v">Kiểm mã có đúng cú pháp theo chuẩn không, bằng công cụ như W3C Validator.</span></div>
<div class="kv"><span class="k">peer review (chấm chéo)</span><span class="v">Người học chấm bài của nhau theo rubric.</span></div>
<div class="kv"><span class="k">rubric (bảng tiêu chí chấm)</span><span class="v">Danh sách tiêu chí và mức điểm mô tả rõ, dùng để chấm công bằng.</span></div>
<div class="kv"><span class="k">WAVE (công cụ đánh giá trợ năng)</span><span class="v">Công cụ vẽ biểu tượng lỗi và cảnh báo trợ năng lên chính trang của bạn.</span></div>
<div class="kv"><span class="k">Lighthouse</span><span class="v">Công cụ của Chrome chấm hiệu năng, trợ năng, thực hành tốt, SEO.</span></div>
<div class="kv"><span class="k">regression (hồi quy)</span><span class="v">Sửa chỗ này làm hỏng chỗ khác; vì vậy sau khi sửa phải kiểm lại cả bộ.</span></div>
<div class="kv"><span class="k">tag (nhãn phiên bản trong Git)</span><span class="v">Dấu trang đặt vào một commit, thường để đánh dấu bản đã nộp/phát hành.</span></div>
<div class="kv"><span class="k">Definition of Done (định nghĩa hoàn thành)</span><span class="v">Danh sách điều kiện nhóm thống nhất để gọi một việc là xong.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Không công cụ nào bắt hết lỗi: validator kiểm cú pháp, WAVE/Lighthouse kiểm một phần trợ năng và chất lượng, còn responsive, liên kết, hoa/thường và rubric phải kiểm bằng tay.</li>
<li>Kiểm từ cú pháp lên (HTML/CSS → trợ năng → Lighthouse → responsive → rubric), kiểm MỌI trang và kiểm cả bản ĐÃ ĐĂNG.</li>
<li>Một dấu <code>}</code> thiếu hay một chữ hoa/thường sai có thể làm hỏng cả responsive hoặc ảnh — và mắt thường không thấy; đó là lý do cần máy kiểm.</li>
<li>Chấm chéo: đọc rubric trước, kiểm bằng công cụ, chấm từng tiêu chí, viết nhận xét đủ Khen – Chỉ chỗ – Gợi ý – Lý do; mở link lạ bằng cửa sổ ẩn danh.</li>
<li>Sửa theo nhận xét: kiểm chứng, phân loại, mỗi nhận xét một commit, gắn tag bản nộp, chạy lại cả checklist; nhận xét chỉ là một nguồn, không phải toàn bộ danh sách việc.</li>
<li>Nộp sớm và sạch; README, tag và dòng CV chỉ ghi điều bạn thật sự đã làm và đã kiểm.</li>
</ul>

<a class="link-card" href="https://www.coursera.org/learn/web-design-project" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera — Web Design for Everybody Capstone (MOOC 5)</span><span class="lc-sub">Trang chính thức của MOOC: đề bài, rubric và quy định chấm chéo — nguồn chuẩn cao nhất cho bài nộp của bạn.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Debugging_HTML" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">MDN — Debugging HTML</span><span class="lc-sub">Hướng dẫn của MDN về tìm và sửa lỗi HTML, gồm cách dùng và đọc kết quả của validator.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Debugging_CSS" target="_blank" rel="noopener">
  <span class="lc-ico">🎨</span>
  <span class="lc-body"><span class="lc-title">MDN — Debugging CSS</span><span class="lc-sub">Hướng dẫn của MDN để tìm lỗi CSS bằng DevTools và validator; nhớ rằng validator không đo trợ năng.</span></span>
</a>
<a class="link-card" href="https://wave.webaim.org/" target="_blank" rel="noopener">
  <span class="lc-ico">♿</span>
  <span class="lc-body"><span class="lc-title">WAVE — Web Accessibility Evaluation Tool</span><span class="lc-sub">Công cụ và tiện ích trình duyệt của WebAIM hiện lỗi trợ năng ngay trên trang.</span></span>
</a>
<a class="link-card" href="https://developer.chrome.com/docs/lighthouse/overview" target="_blank" rel="noopener">
  <span class="lc-ico">🔦</span>
  <span class="lc-body"><span class="lc-title">Lighthouse overview (Chrome for Developers)</span><span class="lc-sub">Tài liệu chính thức về cách chạy và đọc báo cáo Lighthouse.</span></span>
</a>
<a class="link-card" href="https://learner.coursera.help/hc/en-us/articles/208280036-Coursera-Code-of-Conduct" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Coursera Code of Conduct</span><span class="lc-sub">Quy tắc ứng xử mà môn học yêu cầu bạn tuân thủ khi nộp và chấm bài.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/book/en/v2/Git-Basics-Tagging" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">Pro Git — Tagging</span><span class="lc-sub">Cách gắn tag cho bản phát hành/bản nộp trong Git.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.5 — 🧪 Lab 5: finish, check and defend your site|||5.5 — 🧪 Lab 5: hoàn thiện, kiểm và bảo vệ website",
      slug: "wed201c-d5-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Nhận một website dở dang, chấm bằng máy, sửa tới mức nộp được, rồi hoàn thiện và tự bảo vệ dự án của bạn (Mốc dự án 5).",
      content: `
<div class="ml-en">
<span class="eyebrow">WED201c · Chapter 5 · Lesson 5.5 · 🧪 Lab + 🛠 Project milestone 5 · MOOC 5 Capstone, sessions 10–12</span>
<h2>A website is only "done" when someone else can check it and you can explain every line of it</h2>
<p class="lead">Lesson 5.2 taught design, 5.3 taught coding, 5.4 taught checking and submitting. This lab joins them into one real job: take over a half-finished website, grade it by machine, and fix it until it can be submitted. Then you finish your own project and defend it in front of a "panel".</p>
<div class="callout ok"><p><strong>This part corresponds to MOOC 5 (Web Design for Everybody Capstone), FLM sessions 10–12, CLO5</strong> (course learning outcome: apply everything to build a site). The mapping follows the course outline; I have not matched it video by video. The official Capstone brief and rubric are on the MOOC 5 page and this lab does not replace them. The "self-defence" is practice offered by this web course, not an exam format listed in the syllabus.</p></div>
<h3>Context and brief: hand over a booking site for a bike shop</h3>
<p>The owner of "Tiệm xe Hoà Lạc" (a bicycle repair shop near the dormitory, an invented classroom example) needs a three-page website: introduction, price list, booking. A teammate wrote half of it and moved to other work. The handover date has arrived. Your job: <strong>take someone else's code, bring it to a submittable state, and answer any question about it</strong>. The starter code is inside this lesson; you do not need code from earlier labs.</p>
<p>Analogy: you take over a rented room to let it again. You do not knock it down. You walk through it with a list, note each broken thing, fix them in order, then show the new tenant around and answer questions.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Redo the design on paper</span><span class="lz-d">Goals, users, sitemap, wireframe, style guide — lesson 5.2.</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Fix structure and code</span><span class="lz-d">Folders, shared header, CSS, JavaScript — lesson 5.3.</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Validate</span><span class="lz-d">Validator, links, responsive layout — lesson 5.4.</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Feedback and submission</span><span class="lz-d">README, peer review, revision — lesson 5.4.</span></div><div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Defence</span><span class="lz-d">Demo and explain every decision and every line.</span></div></div>
<h3>Map: six groups of faults, A–F</h3>
<table><thead><tr><th>Group</th><th>Question it asks</th><th>Stuck? Review</th><th>Points</th></tr></thead><tbody><tr><td>A. Design</td><td>Is there a design that matches the site?</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-2-pha-thiet-ke">Lesson 5.2</a></td><td>1.5</td></tr><tr><td>B. Project structure</td><td>Clean file names, consistent header and menu?</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-3-pha-code">Lesson 5.3</a></td><td>2</td></tr><tr><td>C. Code and look</td><td>Readable text, no forced overrides, no XSS (script injection) hole?</td><td>Lessons 5.2, 5.3</td><td>1.5</td></tr><tr><td>D. HTML</td><td>Page skeleton, images, forms correct?</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-4-kiem-sua-nop">Lesson 5.4</a></td><td>2</td></tr><tr><td>E. Links and content</td><td>No broken links, no placeholder text?</td><td>Lesson 5.4</td><td>1.5</td></tr><tr><td>F. Submission file</td><td>README and feedback log present?</td><td>Lesson 5.4</td><td>1.5</td></tr></tbody></table>
<h3>Step 0 — Prepare folders and tools</h3>
<p>You need VS Code, Chrome (or Edge) and Node.js. Open the VS Code terminal (Terminal → New Terminal) and type these commands. On Windows use PowerShell; if <code>mkdir</code> complains, create the folders with the mouse in VS Code.</p>
<pre><code class="language-bash">mkdir lab55
mkdir lab55/khoi-dau lab55/khoi-dau/css lab55/khoi-dau/js lab55/khoi-dau/img
cd lab55
git init</code></pre>
<p>Folder layout once everything is copied (<code>khoi-dau</code> means "starting point"):</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">lab55/</span><span class="lz-v">01-cham.mjs, 02-hoi-dong.mjs, 03-trinh-duyet.mjs (grading tools)</span></div><div class="lz-layer"><span class="lz-k">khoi-dau/</span><span class="lz-v">index.html, dich-vu.html, dat-lich.html, README.md</span></div><div class="lz-layer"><span class="lz-k">khoi-dau/css, js, img</span><span class="lz-v">style.css · main.js · xe.svg</span></div></div>
<h3>Starter code: the unfinished site (broken on purpose)</h3>
<p>Copy every character, mistakes included. Do not fix while typing. The home page <code>khoi-dau/index.html</code>:</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;title&gt;Tiệm xe Hoà Lạc&lt;/title&gt;
  &lt;link rel="stylesheet" href="css/style.css"&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;div class="Header"&gt;
    &lt;a href="index.html"&gt;Trang chủ&lt;/a&gt;
    &lt;a href="dich-vu.htm"&gt;Dịch vụ&lt;/a&gt;
  &lt;/div&gt;
  &lt;h1 style&#61;"text-align: center"&gt;Tiệm xe Hoà Lạc&lt;/h1&gt;
  &lt;img src="img/Xe.svg"&gt;
  &lt;p&gt;Sửa xe đạp cho sinh viên ngay cạnh ký túc xá.&lt;/p&gt;
  &lt;a href="#"&gt;Xem thêm&lt;/a&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p><code>khoi-dau/dich-vu.html</code> (services):</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;title&gt;Dịch vụ&lt;/title&gt;
  &lt;link rel="stylesheet" href="css/style.css"&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;div class="Header"&gt;
    &lt;a href="index.html"&gt;Home&lt;/a&gt;
    &lt;a href="dat-lich.html"&gt;Đặt lịch&lt;/a&gt;
  &lt;/div&gt;
  &lt;h1&gt;Dịch vụ&lt;/h1&gt;
  &lt;h3&gt;Bảng giá&lt;/h3&gt;
  &lt;table&gt;
    &lt;tr&gt;&lt;td&gt;Vá săm&lt;/td&gt;&lt;td&gt;20.000đ&lt;/td&gt;&lt;/tr&gt;
    &lt;tr&gt;&lt;td&gt;Chỉnh phanh&lt;/td&gt;&lt;td&gt;30.000đ&lt;/td&gt;&lt;/tr&gt;
  &lt;/table&gt;
  &lt;p&gt;Lorem ipsum dolor sit amet.&lt;/p&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p><code>khoi-dau/dat-lich.html</code> (booking):</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;title&gt;Đặt lịch&lt;/title&gt;
  &lt;link rel="stylesheet" href="css/style.css"&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;h1&gt;Đặt lịch sửa xe&lt;/h1&gt;
  &lt;form id="form"&gt;
    &lt;input type="text" id="name" placeholder="Tên của bạn"&gt;
    &lt;input type="text" id="name" placeholder="Số điện thoại"&gt;
    &lt;button&gt;Gửi&lt;/button&gt;
  &lt;/form&gt;
  &lt;div id="result"&gt;&lt;/div&gt;
  &lt;script src="js/main.js"&gt;&lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p><code>khoi-dau/css/style.css</code>:</p>
<pre><code class="language-text">body { font-family: Arial, sans-serif; color: #999999; background: #ffffff; }
.Header a { margin-right: 12px; }
a:focus { outline: none; }
h1 { color: #1e3a8a !important; }
table { width: 700px; }
img { width: 640px; }</code></pre>
<p><code>khoi-dau/js/main.js</code>:</p>
<pre><code class="language-javascript">const form = document.getElementById('form');
form.addEventListener('submit', function (event) {
  event.preventDefault();
  const name = document.getElementById('name').value;
  document.getElementById('result').innerHTML = 'Cảm ơn ' + name;
});</code></pre>
<p><code>khoi-dau/README.md</code> holds a single line, <code># web cua toi</code>. The image <code>khoi-dau/img/xe.svg</code> (SVG is a picture written as text, so save it as a text file):</p>
<pre><code class="language-html">&lt;svg xmlns="http://www.w3.org/2000/svg" width="640" height="320" viewBox="0 0 640 320"&gt;
  &lt;rect width="640" height="320" fill="#dbeafe"/&gt;
  &lt;g fill="none" stroke="#1e3a8a" stroke-width="12"&gt;
    &lt;circle cx="190" cy="220" r="70"/&gt;&lt;circle cx="450" cy="220" r="70"/&gt;
    &lt;path d="M190 220 L280 120 L390 120 L450 220 M280 120 L320 220 L190 220 M320 220 L390 120"/&gt;
  &lt;/g&gt;
&lt;/svg&gt;</code></pre>
<h3>The lab's static grader</h3>
<p>"Static" means it only reads the files; no browser is opened. Save it as <code>lab55/01-cham.mjs</code>. You need not memorise it, but read the name of each check: every name is one line of the lesson 5.4 checklist. Its messages are in Vietnamese; the tables here explain them.</p>
<pre><code class="language-javascript">// STATIC grader for Lab 5. Run: node 01-cham.mjs &lt;site-folder&gt;
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2];
const read = (p) =&gt; (existsSync(join(root, p)) ? readFileSync(join(root, p), 'utf8') : '');
const files = readdirSync(root, { recursive: true }).map((f) =&gt; f.replaceAll('&#92;&#92;', '/'))
  .filter((f) =&gt; !/(^|&#92;/)(&#92;.|node_modules(&#92;/|$))/.test(f));
const pages = files.filter((f) =&gt; /^[^/]+&#92;.html$/.test(f)).sort();
const html = Object.fromEntries(pages.map((p) =&gt; [p, read(p).replace(/&lt;!--[&#92;s&#92;S]*?--&gt;/g, '')]));
const css = files.filter((f) =&gt; f.endsWith('.css')).map(read).join('&#92;n');
const js = files.filter((f) =&gt; f.endsWith('.js')).map(read).join('&#92;n');

// Returns the names of pages that FAIL a condition
const bad = (ok) =&gt; pages.filter((p) =&gt; !ok(html[p], p));
const count = (s, re) =&gt; (s.match(re) ?? []).length;
const header = (s) =&gt; (s.match(/&lt;header[&#92;s&#92;S]*?&lt;&#92;/header&gt;/)?.[0] ?? '').replace(/ aria-current="page"/g, '');
const links = (s) =&gt; [...s.matchAll(/&#92;s(?:href|src)="([^"]*)"/g)].map((m) =&gt; m[1]);
const hasHeading = (doc, name) =&gt; new RegExp('^## ' + name, 'm').test(doc);

// WCAG contrast formula, computed from the colour variables in :root
const color = (name) =&gt; css.match(new RegExp('--color-' + name + ':&#92;&#92;s*(#[0-9a-f]{6})', 'i'))?.[1];
const light = (hex) =&gt; [1, 3, 5]
  .map((i) =&gt; parseInt(hex.slice(i, i + 2), 16) / 255)
  .map((c) =&gt; (c &lt;= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  .reduce((sum, c, i) =&gt; sum + c * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) =&gt; (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05);
const enough = (fg, bg) =&gt; color(fg) &amp;&amp; color(bg) &amp;&amp; contrast(color(fg), color(bg)) &gt;= 4.5;

const design = read('docs/thiet-ke.md');
const readme = read('README.md');
const check = (name, failures) =&gt; ({ name, failures: [failures].flat().filter(Boolean) });

const groups = [
  ['A. Thiết kế (bài 5.2)', 1.5, [
    check('docs/thiet-ke.md đủ 5 mục', ['Mục tiêu', 'Người dùng', 'Sitemap', 'Wireframe', 'Style guide']
      .filter((h) =&gt; !hasHeading(design, h))),
    check('mọi trang đều có trong sitemap', pages.filter((p) =&gt; !design.includes(p))),
  ]],
  ['B. Cấu trúc dự án (bài 5.3)', 2, [
    check('tên tệp chữ thường, không dấu cách', files.filter((f) =&gt;
      f !== 'README.md' &amp;&amp; !/^[a-z0-9._/-]+$/.test(f))),
    check('có ít nhất 3 trang', pages.length &lt; 3 &amp;&amp; &#96;&#36;{pages.length} trang&#96;),
    check('header giống nhau ở mọi trang', bad((s) =&gt; header(s) &amp;&amp; header(s) === header(html[pages[0]]))),
    check('menu trỏ đủ mọi trang', bad((s) =&gt; pages.every((p) =&gt; links(header(s)).includes(p)))),
  ]],
  ['C. Mã và giao diện (bài 5.2 + 5.3)', 1.5, [
    check('chữ/nền tương phản &gt;= 4.5', !enough('ink', 'bg') &amp;&amp; 'thiếu biến hoặc quá nhạt'),
    check('chữ nút tương phản &gt;= 4.5', !enough('on-primary', 'primary') &amp;&amp; 'thiếu biến hoặc quá nhạt'),
    check('không !important, không style nội tuyến', [/!important/.test(css) &amp;&amp; '!important',
      ...bad((s) =&gt; !/&#92;sstyle=/.test(s))]),
    check('không xoá viền focus', /outline:&#92;s*(none|0)&#92;b/.test(css) &amp;&amp; 'outline: none'),
    check('không đưa chuỗi ghép vào innerHTML', /innerHTML&#92;s*&#92;+?=/.test(js) &amp;&amp; 'innerHTML'),
  ]],
  ['D. HTML (bài 5.4)', 2, [
    check('có doctype và lang', bad((s) =&gt; /^&lt;!doctype html&gt;/i.test(s) &amp;&amp; /&lt;html[^&gt;]*&#92;slang=/.test(s))),
    check('có meta viewport', bad((s) =&gt; /name="viewport"/.test(s))),
    check('đúng một h1 và một main', bad((s) =&gt; count(s, /&lt;h1[&#92;s&gt;]/g) === 1 &amp;&amp; count(s, /&lt;main[&#92;s&gt;]/g) === 1)),
    check('img nào cũng có alt', bad((s) =&gt; (s.match(/&lt;img[^&gt;]*&gt;/g) ?? []).every((t) =&gt; /&#92;salt=/.test(t)))),
    check('ô nhập nào cũng có label', bad((s) =&gt; (s.match(/&lt;(input|select|textarea)[^&gt;]*&gt;/g) ?? [])
      .every((t) =&gt; s.includes(&#96;for="&#36;{t.match(/&#92;sid="([^"]+)"/)?.[1]}"&#96;)))),
    check('id không trùng', bad((s) =&gt; {
      const ids = [...s.matchAll(/&#92;sid="([^"]+)"/g)].map((m) =&gt; m[1]);
      return new Set(ids).size === ids.length;
    })),
  ]],
  ['E. Liên kết và nội dung (bài 5.4)', 1.5, [
    check('tệp được trỏ tới có thật, đúng hoa/thường', pages.flatMap((p) =&gt; links(html[p])
      .filter((u) =&gt; !/^(https?:|mailto:|tel:|#)/.test(u) &amp;&amp; !files.includes(u.split('#')[0]))
      .map((u) =&gt; &#96;&#36;{p} -&gt; &#36;{u}&#96;))),
    check('không href="#" giữ chỗ', bad((s) =&gt; !s.includes('href="#"'))),
    check('không còn lorem ipsum', bad((s) =&gt; !/lorem ipsum/i.test(s))),
  ]],
  ['F. Hồ sơ nộp (bài 5.4)', 1.5, [
    check('README có Live demo, Quality checks, Credits', ['Live demo', 'Quality checks', 'Credits']
      .filter((h) =&gt; !hasHeading(readme, h))),
    check('docs/phan-hoi.md có &gt;= 3 dòng phản hồi',
      count(read('docs/phan-hoi.md'), /^&#92;|&#92;s*&#92;d+&#92;s*&#92;|/gm) &lt; 3 &amp;&amp; 'thiếu'),
  ]],
];

let total = 0;
for (const [title, weight, checks] of groups) {
  const passed = checks.filter((c) =&gt; c.failures.length === 0).length;
  const score = (weight * passed) / checks.length;
  total += score;
  console.log(&#96;&#36;{title}: &#36;{score.toFixed(2)} / &#36;{weight.toFixed(2)}&#96;);
  for (const c of checks) {
    const f = c.failures;
    const detail = f.length ? &#96; — &#36;{f.slice(0, 2).join(', ')}&#36;{f.length &gt; 2 ? &#96; (+&#36;{f.length - 2})&#96; : ''}&#96; : '';
    console.log(&#96;  &#36;{f.length ? '✗' : '✓'} &#36;{c.name}&#36;{detail}&#96;);
  }
}
console.log(&#96;TỔNG: &#36;{total.toFixed(2)} / 10.00&#96;);</code></pre>
<p>The <code>.filter(…)</code> line right after the file list skips anything whose name starts with a dot (<code>.git/</code>, the <code>.DS_Store</code> that macOS creates) and the <code>node_modules/</code> folder. You did not write those files; without this line a project after <code>git init</code> would wrongly fail the lowercase-file-name check because <code>.git/HEAD</code> has capital letters.</p>
<div class="callout warn"><p><strong>The grader has limits.</strong> It searches with regular expressions (text patterns). It does not replace the W3C Validator, cannot tell whether your <code>alt</code> text is any good, and cannot judge the design. It only guarantees that the cheapest mistakes are gone.</p></div>
<h3>First run: the "before" score</h3>
<pre><code class="language-bash">node 01-cham.mjs khoi-dau</code></pre>
<div class="out">A. Thiết kế (bài 5.2): 0.00 / 1.50
  ✗ docs/thiet-ke.md đủ 5 mục — Mục tiêu, Người dùng (+3)
  ✗ mọi trang đều có trong sitemap — dat-lich.html, dich-vu.html (+1)
B. Cấu trúc dự án (bài 5.3): 1.00 / 2.00
  ✓ tên tệp chữ thường, không dấu cách
  ✓ có ít nhất 3 trang
  ✗ header giống nhau ở mọi trang — dat-lich.html, dich-vu.html (+1)
  ✗ menu trỏ đủ mọi trang — dat-lich.html, dich-vu.html (+1)
C. Mã và giao diện (bài 5.2 + 5.3): 0.00 / 1.50
  ✗ chữ/nền tương phản &gt;= 4.5 — thiếu biến hoặc quá nhạt
  ✗ chữ nút tương phản &gt;= 4.5 — thiếu biến hoặc quá nhạt
  ✗ không !important, không style nội tuyến — !important, index.html
  ✗ không xoá viền focus — outline: none
  ✗ không đưa chuỗi ghép vào innerHTML — innerHTML
D. HTML (bài 5.4): 0.00 / 2.00
  ✗ có doctype và lang — index.html
  ✗ có meta viewport — dat-lich.html, dich-vu.html (+1)
  ✗ đúng một h1 và một main — dat-lich.html, dich-vu.html (+1)
  ✗ img nào cũng có alt — index.html
  ✗ ô nhập nào cũng có label — dat-lich.html
  ✗ id không trùng — dat-lich.html
E. Liên kết và nội dung (bài 5.4): 0.00 / 1.50
  ✗ tệp được trỏ tới có thật, đúng hoa/thường — index.html -&gt; dich-vu.htm, index.html -&gt; img/Xe.svg
  ✗ không href="#" giữ chỗ — index.html
  ✗ không còn lorem ipsum — dich-vu.html
F. Hồ sơ nộp (bài 5.4): 0.00 / 1.50
  ✗ README có Live demo, Quality checks, Credits — Live demo, Quality checks (+1)
  ✗ docs/phan-hoi.md có &gt;= 3 dòng phản hồi — thiếu
TỔNG: 1.00 / 10.00</div>
<p>Read top-down: every <code>✗</code> line names up to two offending files, and <code>(+n)</code> counts the rest. <code>TỔNG</code> means total. The only points come from two group B checks: clean file names and at least three pages.</p>
<p>Open <code>khoi-dau/index.html</code> in the browser, press F12 (Mac: Cmd+Option+I) and find the evidence yourself:</p>
<ul><li><strong>Elements</strong> tab: <code>&lt;html&gt;</code> has no <code>lang</code>, <code>&lt;head&gt;</code> has no viewport tag.</li><li><strong>Network</strong> tab, reload: check whether <code>img/Xe.svg</code> loads. On a default Mac or Windows setup the image usually still shows, although the real name is <code>xe.svg</code>.</li><li>Booking page, <strong>Console</strong> and <strong>Elements</strong> tabs: type <code>&lt;b&gt;An&lt;/b&gt;</code> in the first box, submit, then check whether a real <code>b</code> element appeared inside <code>#result</code>.</li></ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "The image shows on my machine, so the path is right".</strong> macOS and Windows ignore letter case in file names by default; Linux servers do not. <code>img/Xe.svg</code> works at home and breaks once published. The grader compares against the real file list, so it catches this. Prevention: lowercase file names, and re-check the published copy.</p></div>
<h3>Measure in a real browser: what the static grader cannot see</h3>
<p>The second tool starts headless Chrome (no window), measures widths at 360px and 1280px, then fills in the form three times. Save it as <code>03-trinh-duyet.mjs</code>. The default Chrome path is the Mac one; on Windows set the <code>CHROME</code> environment variable to <code>chrome.exe</code> (sample command right below this paragraph). You need a recent Node with a built-in <code>WebSocket</code> (this lesson ran on Node 26). Port 18733 must be free. The script creates a temporary <code>.chrome-…</code> folder and removes it when done; if one is left over (interrupted run), delete it before committing.</p>
<p>On Windows, in PowerShell, from the <code>lab55</code> folder (after saving the script shown further down):</p>
<pre><code class="language-bash">$env:CHROME="C:&#92;Program Files&#92;Google&#92;Chrome&#92;Application&#92;chrome.exe"; node 03-trinh-duyet.mjs khoi-dau</code></pre>
<p>The path may differ on your machine. To find it: right-click the Chrome shortcut → Properties → the Target box. The variable lives only in the PowerShell window that is open; set it again in a new window.</p>
<pre><code class="language-javascript">// Measures in real Chrome (headless): sideways scroll at 360/1280px and form behaviour.
// Run: node 03-trinh-duyet.mjs &lt;site-folder&gt;
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve(process.argv[2]);
const chrome = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const profile = mkdtempSync(resolve('.chrome-'));
const proc = spawn(chrome, ['--headless=new', '--remote-debugging-port=18733', &#96;--user-data-dir=&#36;{profile}&#96;, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
let target;
for (let i = 0; i &lt; 100 &amp;&amp; !target; i++) {
  await sleep(100);
  try { target = (await (await fetch('http://127.0.0.1:18733/json')).json()).find((t) =&gt; t.type === 'page'); } catch {}
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) =&gt; (ws.onopen = r));
let id = 0; const waiting = new Map();
ws.onmessage = (e) =&gt; { const m = JSON.parse(e.data); waiting.get(m.id)?.(m.result); };
const send = (method, params = {}) =&gt; new Promise((r) =&gt; { waiting.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const run = async (expression) =&gt; (await send('Runtime.evaluate', { expression, returnByValue: true })).result.value;
const open = async (page, width) =&gt; {
  await send('Emulation.setDeviceMetricsOverride', { width, height: 800, deviceScaleFactor: 1, mobile: width &lt; 600 });
  await send('Page.navigate', { url: pathToFileURL(&#96;&#36;{root}/&#36;{page}&#96;).href });
  await sleep(600);
};
for (const page of ['index.html', 'dich-vu.html', 'dat-lich.html'])
  for (const width of [360, 1280]) {
    await open(page, width);
    const [layout, scroll] = await run('[innerWidth, document.documentElement.scrollWidth]');
    console.log(&#96;&#36;{page} @&#36;{width}: bố cục &#36;{layout}px, nội dung rộng &#36;{scroll}px, cuộn ngang: &#36;{scroll &gt; layout ? 'CÓ' : 'không'}&#96;);
  }
await open('dat-lich.html', 360);
for (const [name, phone] of [['', ''], ['An', '12345'], ['&lt;b&gt;An&lt;/b&gt;', '0912345678']]) {
  const text = await run(&#96;(() =&gt; {
    const inputs = document.querySelectorAll('input');
    inputs[0].value = &#36;{JSON.stringify(name)}; inputs[1].value = &#36;{JSON.stringify(phone)};
    document.querySelector('form button').click();
    const r = document.querySelector('#result');
    return r.textContent + ' | thẻ con trong #result: ' + r.children.length;
  })()&#96;);
  console.log(&#96;nhập (&#36;{JSON.stringify(name)}, &#36;{JSON.stringify(phone)}) -&gt; &#36;{text}&#96;);
}
ws.close();
proc.on('exit', () =&gt; rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }));
proc.kill();</code></pre>
<pre><code class="language-bash">node 03-trinh-duyet.mjs khoi-dau</code></pre>
<div class="out">index.html @360: bố cục 980px, nội dung rộng 980px, cuộn ngang: không
index.html @1280: bố cục 1280px, nội dung rộng 1280px, cuộn ngang: không
dich-vu.html @360: bố cục 980px, nội dung rộng 980px, cuộn ngang: không
dich-vu.html @1280: bố cục 1280px, nội dung rộng 1280px, cuộn ngang: không
dat-lich.html @360: bố cục 980px, nội dung rộng 980px, cuộn ngang: không
dat-lich.html @1280: bố cục 1280px, nội dung rộng 1280px, cuộn ngang: không
nhập ("", "") -&gt; Cảm ơn  | thẻ con trong #result: 0
nhập ("An", "12345") -&gt; Cảm ơn An | thẻ con trong #result: 0
nhập ("&lt;b&gt;An&lt;/b&gt;", "0912345678") -&gt; Cảm ơn An | thẻ con trong #result: 1</div>
<p>Output words: "bố cục" = layout width, "nội dung rộng" = content width, "cuộn ngang" = sideways scroll, "không" = no. Two things deserve a close read:</p>
<ol><li><strong>At 360px the browser lays the page out 980px wide.</strong> Without a viewport tag the phone pretends to be wide, then shrinks everything. "No sideways scroll" here is <em>not</em> good news: the text will be tiny. The 700px table and 640px image hide their problem because they are narrower than 980.</li><li><strong>The third form line has 1 child element.</strong> What the user typed became real HTML. That is the door for XSS (cross-site scripting — an attacker plants code that runs in a visitor's browser). The first two lines also show the form accepting an empty name and a wrong phone number.</li></ol>
<div class="callout danger"><p><strong>Attacker's view.</strong> If such data were stored and shown to someone else (say a booking list for the owner), an attacker could type HTML carrying an event handler and run code inside the owner's session. Page-side defence: <code>textContent</code>. Full defence: the server validates and encodes output too. Browser checks stop nobody who sends requests straight to the server.</p></div>
<h3>Lab requirements (in this order)</h3>
<ol><li>Copy the starter, run both tools, note the "before" score, and commit: <code>git add -A</code> then <code>git commit -m "chore: starting point"</code>.</li><li><strong>Group A:</strong> write <code>docs/thiet-ke.md</code> with the headings <code>## Mục tiêu</code> (goal), <code>## Người dùng</code> (users), <code>## Sitemap</code>, <code>## Wireframe</code>, <code>## Style guide</code>; the sitemap names all three files. The grader expects these exact Vietnamese headings.</li><li><strong>Groups B, D:</strong> build one standard page skeleton; header and menu are identical everywhere except <code>aria-current="page"</code> (marks the current page). Doctype, lang, viewport, one <code>h1</code>, one <code>main</code>, alt, labels, unique ids.</li><li><strong>Group C:</strong> declare <code>--color-ink</code>, <code>--color-bg</code>, <code>--color-primary</code>, <code>--color-on-primary</code> (six-digit hex) in <code>:root</code>; contrast at least 4.5:1; remove <code>!important</code>, <code>style=</code>, <code>outline: none</code>, <code>innerHTML</code>.</li><li><strong>Group E:</strong> fix links and the image name; remove <code>href="#"</code> and lorem ipsum.</li><li><strong>JavaScript:</strong> reject an empty name and any phone number that is not 10 digits starting with 0; show the error as text.</li><li><strong>Group F:</strong> README with <code>## Live demo</code>, <code>## Quality checks</code>, <code>## Credits</code> (sources); <code>docs/phan-hoi.md</code> (feedback) is a table of at least 3 comments with decisions. Ask a classmate to review; if nobody can, play the reviewer and say it is simulated.</li><li>One commit per group. Finally run both tools again.</li></ol>
<h3>Grading rubric (10 points)</h3>
<table><thead><tr><th>Criterion</th><th>Machine measures</th><th>Human also checks</th><th>Points</th></tr></thead><tbody><tr><td>A. Design</td><td>sections and pages present</td><td>Goal has one main action; wireframe matches the real pages</td><td>1.5</td></tr><tr><td>B. Structure</td><td>file names, header, menu</td><td>Class naming is consistent</td><td>2</td></tr><tr><td>C. Code, look</td><td>contrast, no overrides, no innerHTML</td><td>Position stays visible when using Tab</td><td>1.5</td></tr><tr><td>D. HTML</td><td>six checks</td><td>W3C Validator reports no errors</td><td>2</td></tr><tr><td>E. Links, content</td><td>files exist, no placeholders</td><td>Click every link by hand</td><td>1.5</td></tr><tr><td>F. Submission file</td><td>README, feedback</td><td>Every "Quality checks" line is something you really did</td><td>1.5</td></tr></tbody></table>
<p>Scoring: take each group's machine score; every unmet criterion in the "Human also checks" column (one cell per group) costs 0.5 points, never more than that group's machine score (no group goes negative). Never add points. Pass: a total of 8 or more, and no child element ever gets into <code>#result</code>.</p>
<p>Example: the machine gives 10.00; the W3C Validator still reports errors (group D) and the links were not clicked by hand (group E): 10 − 0.5 − 0.5 = 9.0, a pass. If the machine gives group C only 0.30 and its human cell also fails, group C becomes 0, not −0.20.</p>
<h3>Three levels of hints — try first, read the next only when stuck</h3>
<h4>Level 1 — direction</h4>
<ul><li>Fix the bottom layer first: with broken HTML, CSS and JavaScript are hard to predict.</li><li>Which part is identical on all three pages? Write it once, then copy it.</li><li>What the user types is data, not code.</li></ul>
<h4>Level 2 — location</h4>
<ul><li><code>index.html</code>: the <code>&lt;html&gt;</code> line, the <code>img</code> tag, the last menu link and the last page link.</li><li><code>dat-lich.html</code>: two boxes share <code>id="name"</code>, no <code>label</code>, no menu at all.</li><li><code>style.css</code>: text colour too pale, fixed widths, the <code>outline</code> line.</li></ul>
<h4>Level 3 — nearly the answer</h4>
<ul><li>Skeleton: <code>header &gt; nav</code>, then <code>main</code> with one <code>h1</code>, then <code>footer</code>.</li><li>Image and table: <code>max-width: 100%</code> for the image, <code>width: 100%</code> for the table.</li><li>JavaScript: write <code>checkBooking(name, phone)</code> returning an error string or an empty string; the regex <code>/^0&#92;d{9}$/</code> means: starts with 0, then exactly 9 digits, then ends.</li></ul>
<h3>✅ Reference solution (read only after finishing)</h3>
<p>This is one solution, not the only one (<code>loi-giai</code> means "solution"). <code>loi-giai/index.html</code>:</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Trang chủ — Tiệm xe Hoà Lạc&lt;/title&gt;
  &lt;link rel="stylesheet" href="css/style.css"&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;header class="site-header"&gt;
    &lt;a class="site-header__logo" href="index.html"&gt;Tiệm xe Hoà Lạc&lt;/a&gt;
    &lt;nav class="nav" aria-label="Menu chính"&gt;
      &lt;a class="nav__link" href="index.html" aria-current="page"&gt;Trang chủ&lt;/a&gt;
      &lt;a class="nav__link" href="dich-vu.html"&gt;Dịch vụ&lt;/a&gt;
      &lt;a class="nav__link" href="dat-lich.html"&gt;Đặt lịch&lt;/a&gt;
    &lt;/nav&gt;
  &lt;/header&gt;
  &lt;main class="page"&gt;
    &lt;h1&gt;Xe hỏng gần ký túc xá? Đặt lịch sửa trong một phút&lt;/h1&gt;
    &lt;img class="hero__image" src="img/xe.svg" alt="Hình vẽ một chiếc xe đạp" width="640" height="320"&gt;
    &lt;p&gt;Tiệm sửa xe đạp cho sinh viên. Xem giá trước, hẹn giờ trước, không phải chờ.&lt;/p&gt;
    &lt;p&gt;&lt;a class="btn" href="dat-lich.html"&gt;Đặt lịch sửa xe&lt;/a&gt;&lt;/p&gt;
  &lt;/main&gt;
  &lt;footer class="site-footer"&gt;
    &lt;p&gt;Dự án học tập WED201c. Tiệm và số liệu là ví dụ, không nhận đơn thật.&lt;/p&gt;
  &lt;/footer&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p><code>dich-vu.html</code> uses the same skeleton, moves <code>aria-current</code> to the services link, changes <code>title</code>, and its <code>main</code> is:</p>
<pre><code class="language-html">&lt;main class="page"&gt;
  &lt;h1&gt;Dịch vụ&lt;/h1&gt;
  &lt;h2&gt;Bảng giá&lt;/h2&gt;
  &lt;table class="price"&gt;
    &lt;caption&gt;Giá tham khảo (ví dụ)&lt;/caption&gt;
    &lt;thead&gt;&lt;tr&gt;&lt;th scope="col"&gt;Việc&lt;/th&gt;&lt;th scope="col"&gt;Giá&lt;/th&gt;&lt;/tr&gt;&lt;/thead&gt;
    &lt;tbody&gt;
      &lt;tr&gt;&lt;td&gt;Vá săm&lt;/td&gt;&lt;td&gt;20.000đ&lt;/td&gt;&lt;/tr&gt;
      &lt;tr&gt;&lt;td&gt;Chỉnh phanh&lt;/td&gt;&lt;td&gt;30.000đ&lt;/td&gt;&lt;/tr&gt;
    &lt;/tbody&gt;
  &lt;/table&gt;
&lt;/main&gt;</code></pre>
<p><code>dat-lich.html</code> (in full, because it loads the script):</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Đặt lịch — Tiệm xe Hoà Lạc&lt;/title&gt;
  &lt;link rel="stylesheet" href="css/style.css"&gt;
  &lt;script src="js/main.js" defer&gt;&lt;/script&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;header class="site-header"&gt;
    &lt;a class="site-header__logo" href="index.html"&gt;Tiệm xe Hoà Lạc&lt;/a&gt;
    &lt;nav class="nav" aria-label="Menu chính"&gt;
      &lt;a class="nav__link" href="index.html"&gt;Trang chủ&lt;/a&gt;
      &lt;a class="nav__link" href="dich-vu.html"&gt;Dịch vụ&lt;/a&gt;
      &lt;a class="nav__link" href="dat-lich.html" aria-current="page"&gt;Đặt lịch&lt;/a&gt;
    &lt;/nav&gt;
  &lt;/header&gt;
  &lt;main class="page"&gt;
    &lt;h1&gt;Đặt lịch sửa xe&lt;/h1&gt;
    &lt;form class="form" id="booking-form" novalidate&gt;
      &lt;label for="customer-name"&gt;Họ tên&lt;/label&gt;
      &lt;input type="text" id="customer-name" name="customer-name" autocomplete="name" required&gt;
      &lt;label for="phone"&gt;Số điện thoại (10 chữ số, bắt đầu bằng 0)&lt;/label&gt;
      &lt;input type="tel" id="phone" name="phone" autocomplete="tel" required&gt;
      &lt;button class="btn" type="submit"&gt;Gửi yêu cầu&lt;/button&gt;
    &lt;/form&gt;
    &lt;p id="result" role="status"&gt;&lt;/p&gt;
  &lt;/main&gt;
  &lt;footer class="site-footer"&gt;
    &lt;p&gt;Dự án học tập WED201c. Tiệm và số liệu là ví dụ, không nhận đơn thật.&lt;/p&gt;
  &lt;/footer&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p><code>css/style.css</code>:</p>
<pre><code class="language-text">:root {
  --color-ink: #1f2937;
  --color-bg: #ffffff;
  --color-primary: #1d4ed8;
  --color-on-primary: #ffffff;
  --color-surface: #f3f4f6;
  --space: 1rem;
}
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font: 1rem/1.5 Arial, sans-serif; color: var(--color-ink); background: var(--color-bg); }
.site-header { display: flex; flex-wrap: wrap; gap: var(--space); justify-content: space-between;
  padding: var(--space); background: var(--color-surface); }
.site-header__logo { font-weight: 700; color: var(--color-ink); }
.nav { display: flex; flex-wrap: wrap; gap: var(--space); }
.nav__link { color: var(--color-primary); padding: 0.25rem; }
.nav__link[aria-current="page"] { font-weight: 700; }
.page, .site-footer { max-width: 40rem; margin: 0 auto; padding: var(--space); }
.hero__image { max-width: 100%; height: auto; }
.btn { display: inline-block; padding: 0.75rem 1.25rem; border: 0; border-radius: 8px;
  font: inherit; background: var(--color-primary); color: var(--color-on-primary); text-decoration: none; }
.price { width: 100%; border-collapse: collapse; }
.price th, .price td { border-bottom: 1px solid var(--color-ink); padding: 0.5rem; text-align: left; }
.form { display: grid; gap: 0.5rem; }
.form input { font: inherit; padding: 0.5rem; }
a:focus-visible, input:focus-visible, button:focus-visible { outline: 3px solid var(--color-ink); outline-offset: 2px; }
@media (min-width: 48rem) {
  .site-header { align-items: center; padding-inline: 2rem; }
}</code></pre>
<p><code>js/main.js</code>:</p>
<pre><code class="language-javascript">// Pure function: no DOM access, so it can be explained and tested on its own
function checkBooking(name, phone) {
  if (name.trim() === '') return 'Bạn chưa nhập họ tên.';
  if (!/^0&#92;d{9}$/.test(phone.trim())) return 'Số điện thoại phải có 10 chữ số và bắt đầu bằng 0.';
  return '';
}

const form = document.querySelector('#booking-form');
const result = document.querySelector('#result');

form.addEventListener('submit', (event) =&gt; {
  event.preventDefault();
  const name = form.elements['customer-name'].value;
  const phone = form.elements['phone'].value;
  const error = checkBooking(name, phone);
  // textContent: what the user types is never parsed as HTML
  result.textContent = error || 'Đã ghi nhận (bản demo, chưa gửi đi đâu): ' + name.trim();
});</code></pre>
<p>The paperwork: <code>docs/thiet-ke.md</code>, <code>docs/phan-hoi.md</code> and <code>README.md</code>.</p>
<pre><code class="language-text"># Thiết kế — Tiệm xe Hoà Lạc

## Mục tiêu
Giúp sinh viên ở ký túc xá xem giá và đặt lịch sửa xe. Hành động chính: "Đặt lịch sửa xe".

## Người dùng
- Sinh viên bị hỏng xe, xem trên điện thoại, cần biết giá ngay.
- Chủ tiệm, cần biết ai hẹn và số gọi lại.

## Sitemap
- index.html — Trang chủ
- dich-vu.html — Dịch vụ và bảng giá
- dat-lich.html — Biểu mẫu đặt lịch

## Wireframe
Mọi trang: header (logo + menu) -&gt; nội dung một cột -&gt; footer.
Trang chủ: tiêu đề -&gt; ảnh -&gt; mô tả -&gt; nút Đặt lịch.

## Style guide
Màu: chữ #1f2937, nền #ffffff, chính #1d4ed8. Font: Arial. Khoảng cách gốc: 1rem.</code></pre>
<pre><code class="language-text"># Phản hồi và quyết định (ví dụ mô phỏng, tự đóng vai người chấm)

| # | Nhận xét | Loại | Quyết định |
|---|----------|------|------------|
| 1 | Ảnh trang chủ thiếu alt | Sự thật | Đã sửa |
| 2 | Ô nhập không có nhãn | Sự thật | Đã sửa |
| 3 | Nên thêm bản đồ và thanh toán online | Ngoài phạm vi | Để sau |</code></pre>
<pre><code class="language-text"># Tiem xe Hoa Lac
A small responsive 3-page website for a fictional bike repair shop.

## Live demo
Not published yet. Open index.html locally.

## Quality checks
- Static checker 01-cham.mjs: all groups pass.

## Credits
- The bicycle drawing (img/xe.svg) was made for this lab.</code></pre>
<p>Copy <code>xe.svg</code> into <code>loi-giai/img/</code>, then grade:</p>
<pre><code class="language-bash">node 01-cham.mjs loi-giai
node 03-trinh-duyet.mjs loi-giai</code></pre>
<div class="out">A. Thiết kế (bài 5.2): 1.50 / 1.50
  ✓ docs/thiet-ke.md đủ 5 mục
  ✓ mọi trang đều có trong sitemap
B. Cấu trúc dự án (bài 5.3): 2.00 / 2.00
  ✓ tên tệp chữ thường, không dấu cách
  ✓ có ít nhất 3 trang
  ✓ header giống nhau ở mọi trang
  ✓ menu trỏ đủ mọi trang
C. Mã và giao diện (bài 5.2 + 5.3): 1.50 / 1.50
  ✓ chữ/nền tương phản &gt;= 4.5
  ✓ chữ nút tương phản &gt;= 4.5
  ✓ không !important, không style nội tuyến
  ✓ không xoá viền focus
  ✓ không đưa chuỗi ghép vào innerHTML
D. HTML (bài 5.4): 2.00 / 2.00
  ✓ có doctype và lang
  ✓ có meta viewport
  ✓ đúng một h1 và một main
  ✓ img nào cũng có alt
  ✓ ô nhập nào cũng có label
  ✓ id không trùng
E. Liên kết và nội dung (bài 5.4): 1.50 / 1.50
  ✓ tệp được trỏ tới có thật, đúng hoa/thường
  ✓ không href="#" giữ chỗ
  ✓ không còn lorem ipsum
F. Hồ sơ nộp (bài 5.4): 1.50 / 1.50
  ✓ README có Live demo, Quality checks, Credits
  ✓ docs/phan-hoi.md có &gt;= 3 dòng phản hồi
TỔNG: 10.00 / 10.00</div>
<div class="out">index.html @360: bố cục 360px, nội dung rộng 360px, cuộn ngang: không
index.html @1280: bố cục 1280px, nội dung rộng 1280px, cuộn ngang: không
dich-vu.html @360: bố cục 360px, nội dung rộng 360px, cuộn ngang: không
dich-vu.html @1280: bố cục 1280px, nội dung rộng 1280px, cuộn ngang: không
dat-lich.html @360: bố cục 360px, nội dung rộng 360px, cuộn ngang: không
dat-lich.html @1280: bố cục 1280px, nội dung rộng 1280px, cuộn ngang: không
nhập ("", "") -&gt; Bạn chưa nhập họ tên. | thẻ con trong #result: 0
nhập ("An", "12345") -&gt; Số điện thoại phải có 10 chữ số và bắt đầu bằng 0. | thẻ con trong #result: 0
nhập ("&lt;b&gt;An&lt;/b&gt;", "0912345678") -&gt; Đã ghi nhận (bản demo, chưa gửi đi đâu): &lt;b&gt;An&lt;/b&gt; | thẻ con trong #result: 0</div>
<p>Now 360px lays out at 360px, and the typed <code>&lt;b&gt;</code> stays plain text. Because <code>checkBooking</code> is a pure function (input in, result out), you can test it alone with Node. Save as <code>04-kiem-ham.mjs</code>:</p>
<pre><code class="language-javascript">// Runs the pure checkBooking function taken straight from loi-giai/js/main.js (no browser)
import { readFileSync } from 'node:fs';
const source = readFileSync(new URL('loi-giai/js/main.js', import.meta.url), 'utf8');
const body = source.slice(source.indexOf('function checkBooking'), source.indexOf('const form'));
const checkBooking = new Function(body + 'return checkBooking;')();
for (const [name, phone] of [['', '0912345678'], ['An', '091234567'], ['An', '+84912345678'], ['An', ' 0912345678 ']])
  console.log(JSON.stringify([name, phone]), '-&gt;', JSON.stringify(checkBooking(name, phone)));</code></pre>
<div class="out">["","0912345678"] -&gt; "Bạn chưa nhập họ tên."
["An","091234567"] -&gt; "Số điện thoại phải có 10 chữ số và bắt đầu bằng 0."
["An","+84912345678"] -&gt; "Số điện thoại phải có 10 chữ số và bắt đầu bằng 0."
["An"," 0912345678 "] -&gt; ""</div>
<p>The third line is a <strong>real limitation</strong>: numbers written as <code>+84…</code> are rejected. The empty string on the last line means valid (<code>trim()</code> removed the extra spaces). One more limitation: the form has <code>novalidate</code> (built-in browser checks off), so if JavaScript fails to load nothing is checked. Knowing and saying your limits earns credit in a defence.</p>
<div class="note-ct"><p>The real site cuongthai.com separates a Next.js (React) frontend from a Node.js + Express + TypeScript backend. This lab only has the browser part. For real bookings, validation and storage belong in such a backend.</p></div>
<h3>🚀 Extra challenges</h3>
<ol><li>Make <code>checkBooking</code> accept <code>+84</code>; add test cases to <code>04-kiem-ham.mjs</code>.</li><li>Remove <code>novalidate</code>, add <code>pattern</code> and compare the two layers of checking (see <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-9-validate-form">lesson 3.9</a>).</li><li>Add a grader check "every page has a different <code>title</code>". Break it on purpose to see it turn red: a check that has never failed is not yet trustworthy.</li><li>Publish <code>loi-giai</code> on GitHub Pages, open it on a phone, update the Live demo section.</li></ol>
<h3>🛠 Project milestone 5: finish your own topic</h3>
<p>This is the last of the five chapter milestones: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-9-lab">HTML (Lab 1.9)</a>, <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-12-lab">CSS (Lab 2.12)</a>, <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-10-lab">JavaScript (Lab 3.10)</a>, <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-6-lab">responsive (Lab 4.6)</a>. Apply it to the topic you registered in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d0-4-bat-dau-tai-day">lesson 0.4</a>.</p>
<h4>Required</h4>
<ol><li><code>docs/thiet-ke.md</code> matches the current site (if the design changed, say why).</li><li><code>node 01-cham.mjs &lt;project-folder&gt;</code> scores 9 or more; every remaining <code>✗</code> is explained in the README. The grader needs the exact names <code>docs/thiet-ke.md</code>, <code>docs/phan-hoi.md</code> and the four colour variables.</li><li>HTML and CSS validators, WAVE (accessibility checker) and Lighthouse (quality audit in DevTools) have been run; real results are written in the README.</li><li>At least 3 comments from other people, each with a decision and a matching commit.</li><li>Published online, opens in a private window, tagged <code>v1.0</code> (how-to right below the list).</li><li>Self-defence as described in 🎤 below.</li></ol>
<p>A <strong>tag</strong> is a label that marks one commit as a release. Commit all your changes first, then run this inside the project folder:</p>
<pre><code class="language-bash">git tag v1.0
git push origin v1.0</code></pre>
<p>The first command labels the current commit on your machine; the second sends the label to the remote repository named <code>origin</code> (for example GitHub), because a plain <code>git push</code> does not send tags. Check: <code>v1.0</code> appears under Tags in the repository on GitHub.</p>
<h4>Optional</h4>
<ul><li>Record a short screen demo for your portfolio.</li><li>Run the grader automatically on every push with GitHub Actions.</li></ul>
<h4>What the milestone means for each topic</h4>
<table><thead><tr><th>Topic</th><th>Main action that must work end to end</th><th>Likely panel question</th></tr></thead><tbody><tr><td>Personal portfolio</td><td>Filter projects and send a message</td><td>How many clicks until a recruiter sees your best project?</td></tr><tr><td>FPTU club page</td><td>Join the club</td><td>Where does the data go? Do you ask for too much?</td></tr><tr><td>Coffee / milk tea shop</td><td>Browse the menu, then book a table</td><td>If a price changes, how many places do you edit?</td></tr><tr><td>Product landing page</td><td>Compare versions, then pre-order</td><td>How is the comparison table read on a phone?</td></tr><tr><td>Travel and food blog</td><td>Filter photos by destination</td><td>Where are the photos from, what do the alts say?</td></tr><tr><td>Event / seminar portal</td><td>Register to attend</td><td>Can a screen reader read the schedule table?</td></tr><tr><td>Your own topic</td><td>Name one main action yourself</td><td>Who uses it and what do they need first?</td></tr></tbody></table>
<h4>Minimal runnable example — sample topic "bike shop"</h4>
<p>The <code>loi-giai</code> folder above is the minimal milestone 5 for the sample topic (not one of the suggestions): grader 10/10, no sideways scroll in the browser measurement. It is <em>not</em> published and its feedback is simulated, and the README says so. Your project must go further on both points.</p>
<h4>Hints for the milestone</h4>
<ul><li>Layer 1: run the grader before editing and keep the result.</li><li>Layer 2: short of time? Cut features, not checks. Three pages that work beat six half-done ones.</li><li>Layer 3: if headers differ between pages, pick one correct copy and paste it over the others.</li></ul>
<h4>Submission and "Done when"</h4>
<div class="callout ok"><p><strong>Done when:</strong> you have the published link, the repository link and tag <code>v1.0</code>; you paste the grader's <code>TỔNG</code> (total) line, 9.00 or higher; the feedback table has at least 3 rows; your defence sheet scores 7/10 or more. Paste the links in the submission box under this lesson.</p></div>
<h3>🎤 Defend your own project</h3>
<p>Defending means answering three questions: <em>who is it for</em>, <em>why is it built this way</em>, <em>how does it work</em>. Analogy: in a job interview a nice CV gets you into the room; your answers decide.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">1 minute: the problem</div><div class="lz-nsub">Who the user is and what the main action is.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">2 minutes: demo</div><div class="lz-nsub">Complete the main action in a phone-sized view and deliberately enter something wrong once.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">2 minutes: two decisions</div><div class="lz-nsub">For example "one column because users are on phones"; state limitations too.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Questions</div><div class="lz-nsub">Open the right file, point at the line, try a change on the spot.</div></div></div></div>
<p>The "machine panel" reads your code and asks about lines that are really there. Save it as <code>02-hoi-dong.mjs</code>:</p>
<pre><code class="language-javascript">// "Machine panel": reads your code and asks about the very lines you wrote.
// Run: node 02-hoi-dong.mjs &lt;site-folder&gt;
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2];
const files = readdirSync(root, { recursive: true }).filter((f) =&gt; /&#92;.(html|css|js)$/.test(f)).sort();

const questions = [
  [/name="viewport"/, 'Xoá dòng này thì trên điện thoại chuyện gì xảy ra?'],
  [/aria-current=/, 'Thuộc tính này giúp ai? CSS của bạn dùng nó ra sao?'],
  [/&lt;label for=/, 'for nối với cái gì? Bấm vào chữ thì sao?'],
  [/box-sizing/, 'border-box khác content-box thế nào? Tính một ví dụ.'],
  [/display:&#92;s*flex/, 'Trục chính ở đây là trục nào? flex-wrap để làm gì?'],
  [/display:&#92;s*grid/, 'Vì sao chỗ này dùng Grid mà không dùng Flexbox?'],
  [/@media/, 'Vì sao chọn mốc này? Dưới mốc thì giao diện ra sao?'],
  [/focus-visible/, 'Ai cần luật này? Thử bằng phím nào?'],
  [/addEventListener/, 'Sự kiện nào, trên phần tử nào, chạy hàm nào?'],
  [/preventDefault/, 'Bỏ dòng này thì khi bấm Gửi chuyện gì xảy ra?'],
  [/&#92;.test&#92;(/, 'Đọc từng ký hiệu của regex. Cho một đầu vào bị từ chối.'],
  [/textContent/, 'Vì sao không dùng innerHTML ở đây?'],
];

let n = 0;
for (const [pattern, question] of questions) {
  for (const file of files) {
    const lines = readFileSync(join(root, file), 'utf8').split('&#92;n');
    const i = lines.findIndex((l) =&gt; pattern.test(l) &amp;&amp; !l.trim().startsWith('//'));
    if (i &lt; 0) continue;
    console.log(&#96;Câu &#36;{++n} — &#36;{file}:&#36;{i + 1}&#96;);
    console.log(&#96;  &#36;{lines[i].trim().slice(0, 70)}&#96;);
    console.log(&#96;  ? &#36;{question}&#96;);
    break;
  }
}
console.log(&#96;&#36;{n} câu hỏi. Trả lời miệng từng câu, không nhìn ghi chú.&#96;);</code></pre>
<pre><code class="language-bash">node 02-hoi-dong.mjs loi-giai</code></pre>
<div class="out">Câu 1 — dat-lich.html:5
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  ? Xoá dòng này thì trên điện thoại chuyện gì xảy ra?
Câu 2 — css/style.css:16
  .nav__link[aria-current="page"] { font-weight: 700; }
  ? Thuộc tính này giúp ai? CSS của bạn dùng nó ra sao?
Câu 3 — dat-lich.html:22
  &lt;label for="customer-name"&gt;Họ tên&lt;/label&gt;
  ? for nối với cái gì? Bấm vào chữ thì sao?
Câu 4 — css/style.css:9
  *, *::before, *::after { box-sizing: border-box; }
  ? border-box khác content-box thế nào? Tính một ví dụ.
Câu 5 — css/style.css:11
  .site-header { display: flex; flex-wrap: wrap; gap: var(--space); just
  ? Trục chính ở đây là trục nào? flex-wrap để làm gì?
Câu 6 — css/style.css:23
  .form { display: grid; gap: 0.5rem; }
  ? Vì sao chỗ này dùng Grid mà không dùng Flexbox?
Câu 7 — css/style.css:26
  @media (min-width: 48rem) {
  ? Vì sao chọn mốc này? Dưới mốc thì giao diện ra sao?
Câu 8 — css/style.css:25
  a:focus-visible, input:focus-visible, button:focus-visible { outline: 
  ? Ai cần luật này? Thử bằng phím nào?
Câu 9 — js/main.js:11
  form.addEventListener('submit', (event) =&gt; {
  ? Sự kiện nào, trên phần tử nào, chạy hàm nào?
Câu 10 — js/main.js:12
  event.preventDefault();
  ? Bỏ dòng này thì khi bấm Gửi chuyện gì xảy ra?
Câu 11 — js/main.js:4
  if (!/^0&#92;d{9}$/.test(phone.trim())) return 'Số điện thoại phải có 10 c
  ? Đọc từng ký hiệu của regex. Cho một đầu vào bị từ chối.
Câu 12 — js/main.js:17
  result.textContent = error || 'Đã ghi nhận (bản demo, chưa gửi đi đâu)
  ? Vì sao không dùng innerHTML ở đây?
12 câu hỏi. Trả lời miệng từng câu, không nhìn ghi chú.</div>
<h4>Short answers to those 12 questions (read after answering yourself)</h4>
<table><thead><tr><th>Q</th><th>Points to include</th></tr></thead><tbody><tr><td>1</td><td>The phone lays the page out about 980px wide and shrinks it; narrow media queries do not match.</td></tr><tr><td>2</td><td>Screen readers announce "current page"; CSS uses it to bold the link without an extra class.</td></tr><tr><td>3</td><td><code>for</code> equals the box's <code>id</code>; clicking the text focuses the box.</td></tr><tr><td>4</td><td>border-box: <code>width</code> includes padding and border. Width 200px, padding 20px, border 1px stays 200px; with content-box it becomes 242px.</td></tr><tr><td>5</td><td>The main axis is horizontal (default <code>row</code>); <code>flex-wrap</code> allows a new line when space runs out.</td></tr><tr><td>6</td><td>Only a single column with even gaps is needed; a column Flexbox would also do. Answer honestly, do not invent a grand reason.</td></tr><tr><td>7</td><td>At 48rem the header gets more room; below it the base phone styles apply (mobile-first).</td></tr><tr><td>8</td><td>Keyboard users; press Tab and Shift+Tab.</td></tr><tr><td>9</td><td><code>submit</code> on the <code>form</code>, running an arrow function that reads two boxes.</td></tr><tr><td>10</td><td>The browser submits and reloads, and the result line vanishes.</td></tr><tr><td>11</td><td><code>^</code> start, <code>0</code>, <code>&#92;d{9}</code> nine digits, <code>$</code> end; <code>+84…</code> is rejected.</td></tr><tr><td>12</td><td><code>textContent</code> treats everything as text; <code>innerHTML</code> parses tags and opens the door to XSS.</td></tr></tbody></table>
<h4>Defence score sheet (10 points, self- or peer-graded)</h4>
<table><thead><tr><th>Criterion</th><th>Full marks when</th><th>Points</th></tr></thead><tbody><tr><td>Problem</td><td>User and main action stated in two sentences</td><td>1</td></tr><tr><td>Demo</td><td>Main action works end to end; wrong input is reported clearly</td><td>2</td></tr><tr><td>Design decisions</td><td>Two decisions justified by user needs</td><td>2</td></tr><tr><td>Explaining code</td><td>Most machine-panel questions answered, correct lines pointed at</td><td>3</td></tr><tr><td>Live change</td><td>A small new requirement (button colour, one more field) done and re-checked</td><td>1</td></tr><tr><td>Honesty</td><td>Limitations stated; sample code or AI help declared</td><td>1</td></tr></tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — Memorising the introduction without understanding the code you hand in.</strong> "What does this line do?" exposes it at once. Code copied from a sample or written by AI is questioned as your own. Prevention: delete a line, predict the effect, reload and compare. For the Coursera submission follow the Coursera Code of Conduct: never submit someone else's work.</p></div>
<h3>🎯 What this lab trains for TE and PE</h3>
<p>TE is the multiple-choice exam, PE the practical one. These questions are written by this course for practice; they are not real exam items.</p>
<ol><li>A page with no viewport tag opened on a phone: (A) always scrolls sideways (B) is laid out wide then shrunk, text tiny (C) fails to load (D) ignores CSS. <strong>B</strong>: the measurement above shows a 980px layout.</li><li>What links a <code>label</code> to a box? (A) name (B) for pointing at the id (C) class (D) value. <strong>B</strong>.</li><li>How to show user input without it being parsed as tags? (A) innerHTML (B) outerHTML (C) textContent (D) document.write. <strong>C</strong>.</li><li>Why call <code>event.preventDefault()</code> on submit? (A) erase the form (B) stop the submit and page reload (C) test a regex (D) stop bubbling. <strong>B</strong>; stopping bubbling is <code>stopPropagation()</code>.</li><li>Which unit depends on the root element's font size? (A) px (B) em (C) rem (D) mm. <strong>C</strong>; <code>em</code> follows the current element's font size; except that when <code>font-size</code> itself is set in <code>em</code>, it is computed from the parent element's font size.</li></ol>
<p><strong>PE-style task to prepare for</strong> (I could not verify real papers): from a description, build three pages with a shared menu, a table and a JavaScript-validated form within a time limit. Rehearse against the clock with this very lab.</p>
<h3>How it is done at work</h3>
<ul><li><strong>Acceptance against criteria written beforehand.</strong> Work is "done" only when it meets the agreed list, like the rubric here.</li><li><strong>Machines check first, people second.</strong> Cheap mistakes are caught in CI (automated checks run on each push); reviewers focus on decisions.</li><li><strong>Documented handover.</strong> Whoever receives the work (you during OJT at FPT Software) reads the README first; list what is not done.</li><li><strong>Client demos.</strong> Follow the user's task instead of reading a list of technologies.</li></ul>
<h3>What interviewers ask</h3>
<ul><li><em>"Walk me through a project you built."</em> Go in this order: user, problem, one hard decision, how you checked, what you would change.</li><li><em>"What would you improve?"</em> Name real limits: no backend, <code>+84</code> not accepted, not tested with JavaScript off.</li><li><em>"How do you know it works?"</em> Name the checks you ran and one bug they caught.</li></ul>
<h3>Links to other courses</h3>
<ul><li>Publishing: you met the basics in <a href="/courses/web-foundations/learn?lessonSlug=wf-14-3-deploy">web-foundations lesson 14.3</a>.</li><li>Git in a team: <a href="/courses/web-foundations/learn?lessonSlug=wf-10-3-git-workflow">web-foundations lesson 10.3</a>; to go deeper: <a href="/courses/git">Git &amp; GitHub</a>.</li><li>Automated checks: <a href="/courses/github-actions">GitHub Actions</a>.</li><li>What comes after this course: <a href="/academy/courses/front-end-web-development-with-react">FER202 (React)</a>.</li></ul>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Run <code>node 01-cham.mjs</code> on your project and copy the total line.</li><li>Pick the group losing the most points, fix, commit, run again.</li><li>Run <code>node 02-hoi-dong.mjs</code>, answer aloud and record yourself.</li><li>Listen back, mark the shaky answers, reread the matching lesson.</li></ol><p><strong>Done when:</strong> the new grader score is higher than the old one (or already 10.00) and you can answer every machine-panel question without notes.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">Capstone</span><span class="v">The final project combining all the skills.</span></div><div class="kv"><span class="k">Rubric</span><span class="v">What is graded and how many points.</span></div><div class="kv"><span class="k">Static check</span><span class="v">Finding faults by reading files without running the page.</span></div><div class="kv"><span class="k">Headless browser</span><span class="v">Chrome without a window, driven by code.</span></div><div class="kv"><span class="k">XSS</span><span class="v">An attacker's data gets executed as code.</span></div><div class="kv"><span class="k">Pure function</span><span class="v">Depends only on its input and touches nothing on the page.</span></div><div class="kv"><span class="k">Handover</span><span class="v">Passing a project to someone else with documentation.</span></div></div>
<h3>📌 Summary</h3>
<ul><li>Finishing follows an order: design, structure, validation, feedback, defence.</li><li>Measure, fix one group at a time, measure again; one commit per group.</li><li>Static checks catch cheap faults, a real browser catches behaviour, people judge quality.</li><li>"No sideways scroll" can be false comfort without a viewport tag.</li><li>User input always goes through <code>textContent</code>, and the server must still validate.</li><li>Submit only what you can explain, and be honest about limits.</li></ul>
<a class="link-card" href="https://www.coursera.org/learn/web-design-project" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera — Web Design for Everybody Capstone</span><span class="lc-sub">MOOC 5: the official brief and rubric of the final project.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — Element.innerHTML</span><span class="lc-sub">Read the security notes to see why the lab bans innerHTML for user data.</span></span>
</a>
<a class="link-card" href="https://pages.github.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">GitHub Pages</span><span class="lc-sub">Publish a static site to complete the milestone.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">WED201c · Chương 5 · Bài 5.5 · 🧪 Lab + 🛠 Mốc dự án 5 · MOOC 5 Capstone, buổi 10–12</span>
<h2>Một website chỉ "xong" khi người khác kiểm được nó và bạn giải thích được từng dòng của nó</h2>
<p class="lead">Bài 5.2 dạy thiết kế, 5.3 dạy dựng mã, 5.4 dạy kiểm và nộp. Lab này ghép cả ba thành một việc thật: nhận một website dở dang, chấm bằng máy, sửa tới mức nộp được. Sau đó bạn hoàn thiện dự án của mình và tự bảo vệ nó trước một "hội đồng".</p>
<div class="callout ok"><p><strong>Phần này ứng với MOOC 5 (Web Design for Everybody Capstone — đồ án cuối chuyên đề), buổi 10–12 trên FLM (FPT Learning Management — hệ thống đề cương của trường), CLO5</strong> (CLO = chuẩn đầu ra: vận dụng mọi thứ để xây một site). Đây là bản khớp theo mục lục môn, chưa đối chiếu từng video. Đề và rubric (bảng tiêu chí chấm) chính thức của Capstone nằm trên trang MOOC 5; lab này không thay chúng. Phần "tự bảo vệ" là bài luyện của khoá trên web, không phải một hình thức thi trong syllabus.</p></div>
<h3>Bối cảnh và đề bài: bàn giao trang đặt lịch cho tiệm xe</h3>
<p>Chủ "Tiệm xe Hoà Lạc" (tiệm sửa xe đạp gần ký túc xá, một ví dụ bịa cho lớp học) cần một website 3 trang: giới thiệu, bảng giá, đặt lịch. Bạn làm cùng nhóm đã viết được một nửa rồi chuyển sang việc khác. Hạn bàn giao đã tới. Việc của bạn: <strong>nhận mã của người khác, đưa nó tới mức nộp được, và trả lời được mọi câu hỏi về nó</strong>. Mã khởi đầu nằm ngay trong bài, bạn không cần mã của các lab trước.</p>
<p>Liên tưởng: bạn nhận lại một căn phòng trọ để cho thuê tiếp. Không đập đi xây lại. Bạn đi một vòng có danh sách trong tay, ghi từng chỗ hỏng, sửa theo thứ tự, rồi dẫn khách xem và trả lời câu hỏi của họ.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Thiết kế lại trên giấy</span><span class="lz-d">Mục tiêu, người dùng, sitemap (sơ đồ các trang), wireframe (khung phác), style guide (quy chuẩn màu, chữ) — bài 5.2.</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Sửa cấu trúc và mã</span><span class="lz-d">Thư mục, header dùng chung, CSS, JavaScript — bài 5.3.</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Kiểm chuẩn</span><span class="lz-d">Validator (công cụ kiểm cú pháp), liên kết, responsive (co giãn theo màn hình) — bài 5.4.</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Phản hồi và nộp</span><span class="lz-d">README (tệp giới thiệu dự án), peer review (chấm chéo), sửa — bài 5.4.</span></div><div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Bảo vệ</span><span class="lz-d">Demo và giải thích từng quyết định, từng dòng mã.</span></div></div>
<h3>Bản đồ: sáu nhóm lỗi A–F</h3>
<table><thead><tr><th>Nhóm</th><th>Câu hỏi của nhóm</th><th>Kẹt thì ôn</th><th>Điểm</th></tr></thead><tbody><tr><td>A. Thiết kế</td><td>Có bản thiết kế khớp với site không?</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-2-pha-thiet-ke">Bài 5.2</a></td><td>1,5</td></tr><tr><td>B. Cấu trúc dự án</td><td>Tên tệp sạch, header và menu thống nhất?</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-3-pha-code">Bài 5.3</a></td><td>2</td></tr><tr><td>C. Mã và giao diện</td><td>Chữ đọc được, không "vá ép", không lỗ XSS (chèn mã độc vào trang)?</td><td>Bài 5.2, 5.3</td><td>1,5</td></tr><tr><td>D. HTML</td><td>Khung trang, ảnh, biểu mẫu đúng chuẩn?</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-4-kiem-sua-nop">Bài 5.4</a></td><td>2</td></tr><tr><td>E. Liên kết, nội dung</td><td>Không gãy link, không chữ giữ chỗ?</td><td>Bài 5.4</td><td>1,5</td></tr><tr><td>F. Hồ sơ nộp</td><td>README và nhật ký phản hồi có đủ?</td><td>Bài 5.4</td><td>1,5</td></tr></tbody></table>
<h3>Bước 0 — Chuẩn bị thư mục và công cụ</h3>
<p>Cần VS Code, Chrome (hoặc Edge) và Node.js. Mở Terminal trong VS Code (Terminal → New Terminal) và gõ các lệnh sau. Trên Windows dùng PowerShell; nếu <code>mkdir</code> báo lỗi thì tạo thư mục bằng chuột trong VS Code.</p>
<pre><code class="language-bash">mkdir lab55
mkdir lab55/khoi-dau lab55/khoi-dau/css lab55/khoi-dau/js lab55/khoi-dau/img
cd lab55
git init</code></pre>
<p>Sơ đồ thư mục khi chép xong:</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">lab55/</span><span class="lz-v">01-cham.mjs, 02-hoi-dong.mjs, 03-trinh-duyet.mjs (các công cụ chấm)</span></div><div class="lz-layer"><span class="lz-k">khoi-dau/</span><span class="lz-v">index.html, dich-vu.html, dat-lich.html, README.md</span></div><div class="lz-layer"><span class="lz-k">khoi-dau/css, js, img</span><span class="lz-v">style.css · main.js · xe.svg</span></div></div>
<h3>Mã khởi đầu: trang đang dở (cố ý hỏng)</h3>
<p>Chép đúng từng ký tự, kể cả lỗi. Đừng sửa khi đang gõ. Trang chủ <code>khoi-dau/index.html</code>:</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;title&gt;Tiệm xe Hoà Lạc&lt;/title&gt;
  &lt;link rel="stylesheet" href="css/style.css"&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;div class="Header"&gt;
    &lt;a href="index.html"&gt;Trang chủ&lt;/a&gt;
    &lt;a href="dich-vu.htm"&gt;Dịch vụ&lt;/a&gt;
  &lt;/div&gt;
  &lt;h1 style&#61;"text-align: center"&gt;Tiệm xe Hoà Lạc&lt;/h1&gt;
  &lt;img src="img/Xe.svg"&gt;
  &lt;p&gt;Sửa xe đạp cho sinh viên ngay cạnh ký túc xá.&lt;/p&gt;
  &lt;a href="#"&gt;Xem thêm&lt;/a&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p><code>khoi-dau/dich-vu.html</code>:</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;title&gt;Dịch vụ&lt;/title&gt;
  &lt;link rel="stylesheet" href="css/style.css"&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;div class="Header"&gt;
    &lt;a href="index.html"&gt;Home&lt;/a&gt;
    &lt;a href="dat-lich.html"&gt;Đặt lịch&lt;/a&gt;
  &lt;/div&gt;
  &lt;h1&gt;Dịch vụ&lt;/h1&gt;
  &lt;h3&gt;Bảng giá&lt;/h3&gt;
  &lt;table&gt;
    &lt;tr&gt;&lt;td&gt;Vá săm&lt;/td&gt;&lt;td&gt;20.000đ&lt;/td&gt;&lt;/tr&gt;
    &lt;tr&gt;&lt;td&gt;Chỉnh phanh&lt;/td&gt;&lt;td&gt;30.000đ&lt;/td&gt;&lt;/tr&gt;
  &lt;/table&gt;
  &lt;p&gt;Lorem ipsum dolor sit amet.&lt;/p&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p><code>khoi-dau/dat-lich.html</code>:</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;title&gt;Đặt lịch&lt;/title&gt;
  &lt;link rel="stylesheet" href="css/style.css"&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;h1&gt;Đặt lịch sửa xe&lt;/h1&gt;
  &lt;form id="form"&gt;
    &lt;input type="text" id="name" placeholder="Tên của bạn"&gt;
    &lt;input type="text" id="name" placeholder="Số điện thoại"&gt;
    &lt;button&gt;Gửi&lt;/button&gt;
  &lt;/form&gt;
  &lt;div id="result"&gt;&lt;/div&gt;
  &lt;script src="js/main.js"&gt;&lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p><code>khoi-dau/css/style.css</code>:</p>
<pre><code class="language-text">body { font-family: Arial, sans-serif; color: #999999; background: #ffffff; }
.Header a { margin-right: 12px; }
a:focus { outline: none; }
h1 { color: #1e3a8a !important; }
table { width: 700px; }
img { width: 640px; }</code></pre>
<p><code>khoi-dau/js/main.js</code>:</p>
<pre><code class="language-javascript">const form = document.getElementById('form');
form.addEventListener('submit', function (event) {
  event.preventDefault();
  const name = document.getElementById('name').value;
  document.getElementById('result').innerHTML = 'Cảm ơn ' + name;
});</code></pre>
<p><code>khoi-dau/README.md</code> chỉ có một dòng <code># web cua toi</code>. Ảnh <code>khoi-dau/img/xe.svg</code> (SVG là ảnh vẽ bằng chữ, lưu như tệp văn bản):</p>
<pre><code class="language-html">&lt;svg xmlns="http://www.w3.org/2000/svg" width="640" height="320" viewBox="0 0 640 320"&gt;
  &lt;rect width="640" height="320" fill="#dbeafe"/&gt;
  &lt;g fill="none" stroke="#1e3a8a" stroke-width="12"&gt;
    &lt;circle cx="190" cy="220" r="70"/&gt;&lt;circle cx="450" cy="220" r="70"/&gt;
    &lt;path d="M190 220 L280 120 L390 120 L450 220 M280 120 L320 220 L190 220 M320 220 L390 120"/&gt;
  &lt;/g&gt;
&lt;/svg&gt;</code></pre>
<h3>Bộ chấm tĩnh của lab</h3>
<p>"Tĩnh" nghĩa là nó chỉ đọc chữ trong tệp, không mở trình duyệt. Lưu thành <code>lab55/01-cham.mjs</code>. Bạn không cần thuộc mã này, nhưng nên đọc tên từng phép kiểm: mỗi tên là một dòng checklist (danh sách kiểm) của bài 5.4.</p>
<pre><code class="language-javascript">// Bộ chấm TĨNH của Lab 5. Chạy: node 01-cham.mjs &lt;thư-mục-site&gt;
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2];
const read = (p) =&gt; (existsSync(join(root, p)) ? readFileSync(join(root, p), 'utf8') : '');
const files = readdirSync(root, { recursive: true }).map((f) =&gt; f.replaceAll('&#92;&#92;', '/'))
  .filter((f) =&gt; !/(^|&#92;/)(&#92;.|node_modules(&#92;/|$))/.test(f));
const pages = files.filter((f) =&gt; /^[^/]+&#92;.html$/.test(f)).sort();
const html = Object.fromEntries(pages.map((p) =&gt; [p, read(p).replace(/&lt;!--[&#92;s&#92;S]*?--&gt;/g, '')]));
const css = files.filter((f) =&gt; f.endsWith('.css')).map(read).join('&#92;n');
const js = files.filter((f) =&gt; f.endsWith('.js')).map(read).join('&#92;n');

// Trả về tên các trang KHÔNG đạt một điều kiện
const bad = (ok) =&gt; pages.filter((p) =&gt; !ok(html[p], p));
const count = (s, re) =&gt; (s.match(re) ?? []).length;
const header = (s) =&gt; (s.match(/&lt;header[&#92;s&#92;S]*?&lt;&#92;/header&gt;/)?.[0] ?? '').replace(/ aria-current="page"/g, '');
const links = (s) =&gt; [...s.matchAll(/&#92;s(?:href|src)="([^"]*)"/g)].map((m) =&gt; m[1]);
const hasHeading = (doc, name) =&gt; new RegExp('^## ' + name, 'm').test(doc);

// Tương phản theo công thức WCAG, tính từ biến màu trong :root
const color = (name) =&gt; css.match(new RegExp('--color-' + name + ':&#92;&#92;s*(#[0-9a-f]{6})', 'i'))?.[1];
const light = (hex) =&gt; [1, 3, 5]
  .map((i) =&gt; parseInt(hex.slice(i, i + 2), 16) / 255)
  .map((c) =&gt; (c &lt;= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  .reduce((sum, c, i) =&gt; sum + c * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) =&gt; (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05);
const enough = (fg, bg) =&gt; color(fg) &amp;&amp; color(bg) &amp;&amp; contrast(color(fg), color(bg)) &gt;= 4.5;

const design = read('docs/thiet-ke.md');
const readme = read('README.md');
const check = (name, failures) =&gt; ({ name, failures: [failures].flat().filter(Boolean) });

const groups = [
  ['A. Thiết kế (bài 5.2)', 1.5, [
    check('docs/thiet-ke.md đủ 5 mục', ['Mục tiêu', 'Người dùng', 'Sitemap', 'Wireframe', 'Style guide']
      .filter((h) =&gt; !hasHeading(design, h))),
    check('mọi trang đều có trong sitemap', pages.filter((p) =&gt; !design.includes(p))),
  ]],
  ['B. Cấu trúc dự án (bài 5.3)', 2, [
    check('tên tệp chữ thường, không dấu cách', files.filter((f) =&gt;
      f !== 'README.md' &amp;&amp; !/^[a-z0-9._/-]+$/.test(f))),
    check('có ít nhất 3 trang', pages.length &lt; 3 &amp;&amp; &#96;&#36;{pages.length} trang&#96;),
    check('header giống nhau ở mọi trang', bad((s) =&gt; header(s) &amp;&amp; header(s) === header(html[pages[0]]))),
    check('menu trỏ đủ mọi trang', bad((s) =&gt; pages.every((p) =&gt; links(header(s)).includes(p)))),
  ]],
  ['C. Mã và giao diện (bài 5.2 + 5.3)', 1.5, [
    check('chữ/nền tương phản &gt;= 4.5', !enough('ink', 'bg') &amp;&amp; 'thiếu biến hoặc quá nhạt'),
    check('chữ nút tương phản &gt;= 4.5', !enough('on-primary', 'primary') &amp;&amp; 'thiếu biến hoặc quá nhạt'),
    check('không !important, không style nội tuyến', [/!important/.test(css) &amp;&amp; '!important',
      ...bad((s) =&gt; !/&#92;sstyle=/.test(s))]),
    check('không xoá viền focus', /outline:&#92;s*(none|0)&#92;b/.test(css) &amp;&amp; 'outline: none'),
    check('không đưa chuỗi ghép vào innerHTML', /innerHTML&#92;s*&#92;+?=/.test(js) &amp;&amp; 'innerHTML'),
  ]],
  ['D. HTML (bài 5.4)', 2, [
    check('có doctype và lang', bad((s) =&gt; /^&lt;!doctype html&gt;/i.test(s) &amp;&amp; /&lt;html[^&gt;]*&#92;slang=/.test(s))),
    check('có meta viewport', bad((s) =&gt; /name="viewport"/.test(s))),
    check('đúng một h1 và một main', bad((s) =&gt; count(s, /&lt;h1[&#92;s&gt;]/g) === 1 &amp;&amp; count(s, /&lt;main[&#92;s&gt;]/g) === 1)),
    check('img nào cũng có alt', bad((s) =&gt; (s.match(/&lt;img[^&gt;]*&gt;/g) ?? []).every((t) =&gt; /&#92;salt=/.test(t)))),
    check('ô nhập nào cũng có label', bad((s) =&gt; (s.match(/&lt;(input|select|textarea)[^&gt;]*&gt;/g) ?? [])
      .every((t) =&gt; s.includes(&#96;for="&#36;{t.match(/&#92;sid="([^"]+)"/)?.[1]}"&#96;)))),
    check('id không trùng', bad((s) =&gt; {
      const ids = [...s.matchAll(/&#92;sid="([^"]+)"/g)].map((m) =&gt; m[1]);
      return new Set(ids).size === ids.length;
    })),
  ]],
  ['E. Liên kết và nội dung (bài 5.4)', 1.5, [
    check('tệp được trỏ tới có thật, đúng hoa/thường', pages.flatMap((p) =&gt; links(html[p])
      .filter((u) =&gt; !/^(https?:|mailto:|tel:|#)/.test(u) &amp;&amp; !files.includes(u.split('#')[0]))
      .map((u) =&gt; &#96;&#36;{p} -&gt; &#36;{u}&#96;))),
    check('không href="#" giữ chỗ', bad((s) =&gt; !s.includes('href="#"'))),
    check('không còn lorem ipsum', bad((s) =&gt; !/lorem ipsum/i.test(s))),
  ]],
  ['F. Hồ sơ nộp (bài 5.4)', 1.5, [
    check('README có Live demo, Quality checks, Credits', ['Live demo', 'Quality checks', 'Credits']
      .filter((h) =&gt; !hasHeading(readme, h))),
    check('docs/phan-hoi.md có &gt;= 3 dòng phản hồi',
      count(read('docs/phan-hoi.md'), /^&#92;|&#92;s*&#92;d+&#92;s*&#92;|/gm) &lt; 3 &amp;&amp; 'thiếu'),
  ]],
];

let total = 0;
for (const [title, weight, checks] of groups) {
  const passed = checks.filter((c) =&gt; c.failures.length === 0).length;
  const score = (weight * passed) / checks.length;
  total += score;
  console.log(&#96;&#36;{title}: &#36;{score.toFixed(2)} / &#36;{weight.toFixed(2)}&#96;);
  for (const c of checks) {
    const f = c.failures;
    const detail = f.length ? &#96; — &#36;{f.slice(0, 2).join(', ')}&#36;{f.length &gt; 2 ? &#96; (+&#36;{f.length - 2})&#96; : ''}&#96; : '';
    console.log(&#96;  &#36;{f.length ? '✗' : '✓'} &#36;{c.name}&#36;{detail}&#96;);
  }
}
console.log(&#96;TỔNG: &#36;{total.toFixed(2)} / 10.00&#96;);</code></pre>
<p>Dòng <code>.filter(…)</code> ngay sau danh sách tệp bỏ qua mọi thứ có tên bắt đầu bằng dấu chấm (<code>.git/</code>, <code>.DS_Store</code> do macOS tạo) và thư mục <code>node_modules/</code>. Đó không phải tệp bạn viết; thiếu dòng này, dự án đã <code>git init</code> sẽ bị ✗ oan ở "tên tệp chữ thường" vì <code>.git/HEAD</code> có chữ hoa.</p>
<div class="callout warn"><p><strong>Bộ chấm có giới hạn.</strong> Nó dò bằng regex (biểu thức chính quy — mẫu tìm chuỗi). Nó không thay W3C Validator, không biết <code>alt</code> của bạn hay hay dở, không đọc được thiết kế có hợp lý không. Nó chỉ chắc chắn rằng những lỗi rẻ nhất đã hết.</p></div>
<h3>Chạy lần đầu: điểm "trước khi sửa"</h3>
<pre><code class="language-bash">node 01-cham.mjs khoi-dau</code></pre>
<div class="out">A. Thiết kế (bài 5.2): 0.00 / 1.50
  ✗ docs/thiet-ke.md đủ 5 mục — Mục tiêu, Người dùng (+3)
  ✗ mọi trang đều có trong sitemap — dat-lich.html, dich-vu.html (+1)
B. Cấu trúc dự án (bài 5.3): 1.00 / 2.00
  ✓ tên tệp chữ thường, không dấu cách
  ✓ có ít nhất 3 trang
  ✗ header giống nhau ở mọi trang — dat-lich.html, dich-vu.html (+1)
  ✗ menu trỏ đủ mọi trang — dat-lich.html, dich-vu.html (+1)
C. Mã và giao diện (bài 5.2 + 5.3): 0.00 / 1.50
  ✗ chữ/nền tương phản &gt;= 4.5 — thiếu biến hoặc quá nhạt
  ✗ chữ nút tương phản &gt;= 4.5 — thiếu biến hoặc quá nhạt
  ✗ không !important, không style nội tuyến — !important, index.html
  ✗ không xoá viền focus — outline: none
  ✗ không đưa chuỗi ghép vào innerHTML — innerHTML
D. HTML (bài 5.4): 0.00 / 2.00
  ✗ có doctype và lang — index.html
  ✗ có meta viewport — dat-lich.html, dich-vu.html (+1)
  ✗ đúng một h1 và một main — dat-lich.html, dich-vu.html (+1)
  ✗ img nào cũng có alt — index.html
  ✗ ô nhập nào cũng có label — dat-lich.html
  ✗ id không trùng — dat-lich.html
E. Liên kết và nội dung (bài 5.4): 0.00 / 1.50
  ✗ tệp được trỏ tới có thật, đúng hoa/thường — index.html -&gt; dich-vu.htm, index.html -&gt; img/Xe.svg
  ✗ không href="#" giữ chỗ — index.html
  ✗ không còn lorem ipsum — dich-vu.html
F. Hồ sơ nộp (bài 5.4): 0.00 / 1.50
  ✗ README có Live demo, Quality checks, Credits — Live demo, Quality checks (+1)
  ✗ docs/phan-hoi.md có &gt;= 3 dòng phản hồi — thiếu
TỔNG: 1.00 / 10.00</div>
<p>Đọc kết quả từ trên xuống: mỗi dòng <code>✗</code> kèm tên tệp gây lỗi, tối đa hai tên, phần <code>(+n)</code> là số còn lại. Điểm duy nhất đang có đến từ hai phép kiểm của nhóm B: tên tệp sạch và đủ ba trang.</p>
<p>Mở <code>khoi-dau/index.html</code> bằng trình duyệt, nhấn F12 (Mac: Cmd+Option+I) và tự tìm bằng chứng:</p>
<ul><li>Tab <strong>Elements</strong>: thẻ <code>&lt;html&gt;</code> không có <code>lang</code>, <code>&lt;head&gt;</code> không có thẻ viewport (khung nhìn).</li><li>Tab <strong>Network</strong> (mạng), tải lại trang: xem tệp <code>img/Xe.svg</code> có tải được không. Trên Mac hoặc Windows mặc định ảnh thường vẫn hiện, dù tên thật là <code>xe.svg</code>.</li><li>Trang Đặt lịch, tab <strong>Console</strong> và <strong>Elements</strong>: gõ <code>&lt;b&gt;An&lt;/b&gt;</code> vào ô đầu, bấm Gửi, rồi xem trong <code>#result</code> có xuất hiện một thẻ <code>b</code> thật không.</li></ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Máy tôi hiện ảnh nên đường dẫn đúng".</strong> macOS và Windows mặc định không phân biệt chữ hoa/thường trong tên tệp; máy chủ Linux thì có. <code>img/Xe.svg</code> chạy ở nhà và gãy sau khi đăng lên mạng. Bộ chấm so tên với danh sách tệp thật nên bắt được. Cách phòng: mọi tên tệp chữ thường, và kiểm lại bản đã đăng.</p></div>
<h3>Đo trong trình duyệt thật: thứ bộ chấm tĩnh không thấy</h3>
<p>Công cụ thứ hai mở Chrome chạy ngầm (headless), đo bề rộng ở 360px và 1280px, rồi tự điền biểu mẫu ba lần. Lưu thành <code>03-trinh-duyet.mjs</code>. Đường dẫn Chrome mặc định là của Mac; trên Windows đặt biến môi trường <code>CHROME</code> trỏ tới <code>chrome.exe</code> (lệnh mẫu ngay dưới đoạn này). Cần Node bản mới có sẵn <code>WebSocket</code> (bài này chạy trên Node 26). Cổng 18733 phải đang trống. Script tạo một thư mục tạm <code>.chrome-…</code> rồi tự xoá khi xong; nếu còn sót (do bị ngắt giữa chừng) thì xoá tay trước khi commit.</p>
<p>Trên Windows, trong PowerShell, đứng ở thư mục <code>lab55</code> (sau khi đã lưu script ở dưới):</p>
<pre><code class="language-bash">$env:CHROME="C:&#92;Program Files&#92;Google&#92;Chrome&#92;Application&#92;chrome.exe"; node 03-trinh-duyet.mjs khoi-dau</code></pre>
<p>Đường dẫn có thể khác tuỳ máy. Cách tìm: chuột phải vào lối tắt Chrome → Properties → ô Target. Biến này chỉ tồn tại trong cửa sổ PowerShell đang mở; mở cửa sổ mới thì đặt lại.</p>
<pre><code class="language-javascript">// Đo trong Chrome thật (headless): cuộn ngang ở 360/1280px và hành vi biểu mẫu.
// Chạy: node 03-trinh-duyet.mjs &lt;thư-mục-site&gt;
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve(process.argv[2]);
const chrome = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const profile = mkdtempSync(resolve('.chrome-'));
const proc = spawn(chrome, ['--headless=new', '--remote-debugging-port=18733', &#96;--user-data-dir=&#36;{profile}&#96;, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
let target;
for (let i = 0; i &lt; 100 &amp;&amp; !target; i++) {
  await sleep(100);
  try { target = (await (await fetch('http://127.0.0.1:18733/json')).json()).find((t) =&gt; t.type === 'page'); } catch {}
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) =&gt; (ws.onopen = r));
let id = 0; const waiting = new Map();
ws.onmessage = (e) =&gt; { const m = JSON.parse(e.data); waiting.get(m.id)?.(m.result); };
const send = (method, params = {}) =&gt; new Promise((r) =&gt; { waiting.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const run = async (expression) =&gt; (await send('Runtime.evaluate', { expression, returnByValue: true })).result.value;
const open = async (page, width) =&gt; {
  await send('Emulation.setDeviceMetricsOverride', { width, height: 800, deviceScaleFactor: 1, mobile: width &lt; 600 });
  await send('Page.navigate', { url: pathToFileURL(&#96;&#36;{root}/&#36;{page}&#96;).href });
  await sleep(600);
};
for (const page of ['index.html', 'dich-vu.html', 'dat-lich.html'])
  for (const width of [360, 1280]) {
    await open(page, width);
    const [layout, scroll] = await run('[innerWidth, document.documentElement.scrollWidth]');
    console.log(&#96;&#36;{page} @&#36;{width}: bố cục &#36;{layout}px, nội dung rộng &#36;{scroll}px, cuộn ngang: &#36;{scroll &gt; layout ? 'CÓ' : 'không'}&#96;);
  }
await open('dat-lich.html', 360);
for (const [name, phone] of [['', ''], ['An', '12345'], ['&lt;b&gt;An&lt;/b&gt;', '0912345678']]) {
  const text = await run(&#96;(() =&gt; {
    const inputs = document.querySelectorAll('input');
    inputs[0].value = &#36;{JSON.stringify(name)}; inputs[1].value = &#36;{JSON.stringify(phone)};
    document.querySelector('form button').click();
    const r = document.querySelector('#result');
    return r.textContent + ' | thẻ con trong #result: ' + r.children.length;
  })()&#96;);
  console.log(&#96;nhập (&#36;{JSON.stringify(name)}, &#36;{JSON.stringify(phone)}) -&gt; &#36;{text}&#96;);
}
ws.close();
proc.on('exit', () =&gt; rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }));
proc.kill();</code></pre>
<pre><code class="language-bash">node 03-trinh-duyet.mjs khoi-dau</code></pre>
<div class="out">index.html @360: bố cục 980px, nội dung rộng 980px, cuộn ngang: không
index.html @1280: bố cục 1280px, nội dung rộng 1280px, cuộn ngang: không
dich-vu.html @360: bố cục 980px, nội dung rộng 980px, cuộn ngang: không
dich-vu.html @1280: bố cục 1280px, nội dung rộng 1280px, cuộn ngang: không
dat-lich.html @360: bố cục 980px, nội dung rộng 980px, cuộn ngang: không
dat-lich.html @1280: bố cục 1280px, nội dung rộng 1280px, cuộn ngang: không
nhập ("", "") -&gt; Cảm ơn  | thẻ con trong #result: 0
nhập ("An", "12345") -&gt; Cảm ơn An | thẻ con trong #result: 0
nhập ("&lt;b&gt;An&lt;/b&gt;", "0912345678") -&gt; Cảm ơn An | thẻ con trong #result: 1</div>
<p>Hai điều đáng đọc kỹ:</p>
<ol><li><strong>Ở 360px, trình duyệt dàn trang rộng 980px.</strong> Thiếu viewport nên điện thoại giả vờ màn hình rộng rồi thu nhỏ cả trang. "Không cuộn ngang" ở đây <em>không</em> phải tin tốt: chữ sẽ bé tí. Bảng 700px và ảnh 640px đang ẩn lỗi vì 700 nhỏ hơn 980.</li><li><strong>Dòng thứ ba của biểu mẫu có 1 thẻ con.</strong> Chữ người dùng gõ đã biến thành HTML thật. Đó là cửa của XSS (cross-site scripting — kẻ xấu cài mã vào trang để chạy trên máy người xem). Hai dòng đầu còn cho thấy form chấp nhận cả tên rỗng lẫn số điện thoại sai.</li></ol>
<div class="callout danger"><p><strong>Góc kẻ xấu.</strong> Nếu dữ liệu kiểu này được lưu lại rồi hiện cho người khác (ví dụ danh sách lịch hẹn cho chủ tiệm), kẻ xấu có thể gõ một đoạn HTML kèm trình xử lý sự kiện để chạy mã trong phiên của chủ tiệm. Cách phòng ở trang: <code>textContent</code>. Cách phòng đủ: máy chủ cũng kiểm và mã hoá đầu ra. Kiểm ở trình duyệt không chặn được ai, vì người ta gửi request thẳng tới máy chủ.</p></div>
<h3>Yêu cầu của lab (làm theo thứ tự)</h3>
<ol><li>Chép mã khởi đầu, chạy hai công cụ, ghi điểm "trước", commit (lưu mốc bằng Git): <code>git add -A</code> rồi <code>git commit -m "chore: starting point"</code>.</li><li><strong>Nhóm A:</strong> viết <code>docs/thiet-ke.md</code> có các tiêu đề <code>## Mục tiêu</code>, <code>## Người dùng</code>, <code>## Sitemap</code>, <code>## Wireframe</code>, <code>## Style guide</code>; sitemap nêu đủ tên ba tệp.</li><li><strong>Nhóm B, D:</strong> dựng một khung trang chuẩn; header và menu giống nhau ở mọi trang, chỉ khác <code>aria-current="page"</code> (đánh dấu trang đang xem). Đủ doctype, lang, viewport, một <code>h1</code>, một <code>main</code>, alt, label, id không trùng.</li><li><strong>Nhóm C:</strong> khai biến <code>--color-ink</code>, <code>--color-bg</code>, <code>--color-primary</code>, <code>--color-on-primary</code> (mã hex 6 ký tự) trong <code>:root</code>; tương phản ≥ 4,5:1; bỏ <code>!important</code>, <code>style=</code>, <code>outline: none</code>, <code>innerHTML</code>.</li><li><strong>Nhóm E:</strong> sửa liên kết, tên ảnh, bỏ <code>href="#"</code> và lorem ipsum.</li><li><strong>JavaScript:</strong> từ chối tên rỗng và số điện thoại không đủ 10 chữ số bắt đầu bằng 0; hiện lỗi bằng chữ.</li><li><strong>Nhóm F:</strong> README có <code>## Live demo</code>, <code>## Quality checks</code>, <code>## Credits</code> (ghi nguồn); <code>docs/phan-hoi.md</code> là bảng ≥ 3 nhận xét kèm quyết định. Nhờ một bạn chấm; nếu không có ai, tự đóng vai và ghi rõ là mô phỏng.</li><li>Mỗi nhóm một commit. Cuối cùng chạy lại cả hai công cụ.</li></ol>
<h3>Rubric chấm (tổng 10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Máy đo</th><th>Người soát thêm</th><th>Điểm</th></tr></thead><tbody><tr><td>A. Thiết kế</td><td>đủ mục, đủ trang</td><td>Mục tiêu có một hành động chính; wireframe khớp trang thật</td><td>1,5</td></tr><tr><td>B. Cấu trúc</td><td>tên tệp, header, menu</td><td>Class đặt tên nhất quán</td><td>2</td></tr><tr><td>C. Mã, giao diện</td><td>tương phản, không vá ép, không innerHTML</td><td>Dùng Tab thấy rõ vị trí</td><td>1,5</td></tr><tr><td>D. HTML</td><td>sáu phép kiểm</td><td>W3C Validator không còn lỗi</td><td>2</td></tr><tr><td>E. Liên kết, nội dung</td><td>tệp tồn tại, không giữ chỗ</td><td>Bấm tay mọi liên kết</td><td>1,5</td></tr><tr><td>F. Hồ sơ</td><td>README, phản hồi</td><td>Mọi dòng "Quality checks" là việc bạn đã làm thật</td><td>1,5</td></tr></tbody></table>
<p>Cách tính: lấy điểm máy của từng nhóm; mỗi tiêu chí không đạt ở cột "người soát thêm" (mỗi nhóm một ô) trừ 0,5 điểm, không trừ quá điểm máy của nhóm đó (nhóm không bị âm). Không tự cộng thêm. Đạt lab: tổng từ 8 điểm và không còn thẻ con nào lọt vào <code>#result</code>.</p>
<p>Ví dụ: máy cho 10,00; W3C Validator còn lỗi (nhóm D) và chưa bấm tay các liên kết (nhóm E): 10 − 0,5 − 0,5 = 9,0, đạt. Nếu nhóm C máy chỉ cho 0,30 mà ô người soát cũng không đạt, nhóm C còn 0, không phải −0,20.</p>
<h3>Gợi ý theo ba bậc — tự làm trước, kẹt mới đọc bậc kế</h3>
<h4>Bậc 1 — hướng nghĩ</h4>
<ul><li>Sửa tầng dưới trước: HTML sai thì CSS và JavaScript khó đoán.</li><li>Ba trang giống nhau phần nào? Viết đúng phần đó một lần rồi chép.</li><li>Chữ người dùng gõ là dữ liệu, không phải mã.</li></ul>
<h4>Bậc 2 — chỉ vị trí</h4>
<ul><li><code>index.html</code>: dòng <code>&lt;html&gt;</code>, thẻ <code>img</code>, hai liên kết cuối menu và cuối trang.</li><li><code>dat-lich.html</code>: hai ô cùng <code>id="name"</code>, không có <code>label</code>, trang không có menu.</li><li><code>style.css</code>: màu chữ quá nhạt, bề rộng cố định, dòng <code>outline</code>.</li></ul>
<h4>Bậc 3 — gần lời giải</h4>
<ul><li>Khung: <code>header &gt; nav</code>, rồi <code>main</code> chứa một <code>h1</code>, rồi <code>footer</code>.</li><li>Ảnh và bảng: <code>max-width: 100%</code> cho ảnh, <code>width: 100%</code> cho bảng.</li><li>JavaScript: viết hàm <code>checkBooking(name, phone)</code> trả chuỗi lỗi hoặc chuỗi rỗng; regex <code>/^0&#92;d{9}$/</code> nghĩa là: bắt đầu bằng 0, thêm đúng 9 chữ số, hết.</li></ul>
<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Đây là một cách giải, không phải cách duy nhất. <code>loi-giai/index.html</code>:</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Trang chủ — Tiệm xe Hoà Lạc&lt;/title&gt;
  &lt;link rel="stylesheet" href="css/style.css"&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;header class="site-header"&gt;
    &lt;a class="site-header__logo" href="index.html"&gt;Tiệm xe Hoà Lạc&lt;/a&gt;
    &lt;nav class="nav" aria-label="Menu chính"&gt;
      &lt;a class="nav__link" href="index.html" aria-current="page"&gt;Trang chủ&lt;/a&gt;
      &lt;a class="nav__link" href="dich-vu.html"&gt;Dịch vụ&lt;/a&gt;
      &lt;a class="nav__link" href="dat-lich.html"&gt;Đặt lịch&lt;/a&gt;
    &lt;/nav&gt;
  &lt;/header&gt;
  &lt;main class="page"&gt;
    &lt;h1&gt;Xe hỏng gần ký túc xá? Đặt lịch sửa trong một phút&lt;/h1&gt;
    &lt;img class="hero__image" src="img/xe.svg" alt="Hình vẽ một chiếc xe đạp" width="640" height="320"&gt;
    &lt;p&gt;Tiệm sửa xe đạp cho sinh viên. Xem giá trước, hẹn giờ trước, không phải chờ.&lt;/p&gt;
    &lt;p&gt;&lt;a class="btn" href="dat-lich.html"&gt;Đặt lịch sửa xe&lt;/a&gt;&lt;/p&gt;
  &lt;/main&gt;
  &lt;footer class="site-footer"&gt;
    &lt;p&gt;Dự án học tập WED201c. Tiệm và số liệu là ví dụ, không nhận đơn thật.&lt;/p&gt;
  &lt;/footer&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p><code>dich-vu.html</code> dùng cùng khung, <code>aria-current</code> chuyển sang liên kết Dịch vụ, đổi <code>title</code>, và phần <code>main</code> là:</p>
<pre><code class="language-html">&lt;main class="page"&gt;
  &lt;h1&gt;Dịch vụ&lt;/h1&gt;
  &lt;h2&gt;Bảng giá&lt;/h2&gt;
  &lt;table class="price"&gt;
    &lt;caption&gt;Giá tham khảo (ví dụ)&lt;/caption&gt;
    &lt;thead&gt;&lt;tr&gt;&lt;th scope="col"&gt;Việc&lt;/th&gt;&lt;th scope="col"&gt;Giá&lt;/th&gt;&lt;/tr&gt;&lt;/thead&gt;
    &lt;tbody&gt;
      &lt;tr&gt;&lt;td&gt;Vá săm&lt;/td&gt;&lt;td&gt;20.000đ&lt;/td&gt;&lt;/tr&gt;
      &lt;tr&gt;&lt;td&gt;Chỉnh phanh&lt;/td&gt;&lt;td&gt;30.000đ&lt;/td&gt;&lt;/tr&gt;
    &lt;/tbody&gt;
  &lt;/table&gt;
&lt;/main&gt;</code></pre>
<p><code>dat-lich.html</code> (bản đầy đủ, vì có nạp script):</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Đặt lịch — Tiệm xe Hoà Lạc&lt;/title&gt;
  &lt;link rel="stylesheet" href="css/style.css"&gt;
  &lt;script src="js/main.js" defer&gt;&lt;/script&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;header class="site-header"&gt;
    &lt;a class="site-header__logo" href="index.html"&gt;Tiệm xe Hoà Lạc&lt;/a&gt;
    &lt;nav class="nav" aria-label="Menu chính"&gt;
      &lt;a class="nav__link" href="index.html"&gt;Trang chủ&lt;/a&gt;
      &lt;a class="nav__link" href="dich-vu.html"&gt;Dịch vụ&lt;/a&gt;
      &lt;a class="nav__link" href="dat-lich.html" aria-current="page"&gt;Đặt lịch&lt;/a&gt;
    &lt;/nav&gt;
  &lt;/header&gt;
  &lt;main class="page"&gt;
    &lt;h1&gt;Đặt lịch sửa xe&lt;/h1&gt;
    &lt;form class="form" id="booking-form" novalidate&gt;
      &lt;label for="customer-name"&gt;Họ tên&lt;/label&gt;
      &lt;input type="text" id="customer-name" name="customer-name" autocomplete="name" required&gt;
      &lt;label for="phone"&gt;Số điện thoại (10 chữ số, bắt đầu bằng 0)&lt;/label&gt;
      &lt;input type="tel" id="phone" name="phone" autocomplete="tel" required&gt;
      &lt;button class="btn" type="submit"&gt;Gửi yêu cầu&lt;/button&gt;
    &lt;/form&gt;
    &lt;p id="result" role="status"&gt;&lt;/p&gt;
  &lt;/main&gt;
  &lt;footer class="site-footer"&gt;
    &lt;p&gt;Dự án học tập WED201c. Tiệm và số liệu là ví dụ, không nhận đơn thật.&lt;/p&gt;
  &lt;/footer&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p><code>css/style.css</code>:</p>
<pre><code class="language-text">:root {
  --color-ink: #1f2937;
  --color-bg: #ffffff;
  --color-primary: #1d4ed8;
  --color-on-primary: #ffffff;
  --color-surface: #f3f4f6;
  --space: 1rem;
}
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font: 1rem/1.5 Arial, sans-serif; color: var(--color-ink); background: var(--color-bg); }
.site-header { display: flex; flex-wrap: wrap; gap: var(--space); justify-content: space-between;
  padding: var(--space); background: var(--color-surface); }
.site-header__logo { font-weight: 700; color: var(--color-ink); }
.nav { display: flex; flex-wrap: wrap; gap: var(--space); }
.nav__link { color: var(--color-primary); padding: 0.25rem; }
.nav__link[aria-current="page"] { font-weight: 700; }
.page, .site-footer { max-width: 40rem; margin: 0 auto; padding: var(--space); }
.hero__image { max-width: 100%; height: auto; }
.btn { display: inline-block; padding: 0.75rem 1.25rem; border: 0; border-radius: 8px;
  font: inherit; background: var(--color-primary); color: var(--color-on-primary); text-decoration: none; }
.price { width: 100%; border-collapse: collapse; }
.price th, .price td { border-bottom: 1px solid var(--color-ink); padding: 0.5rem; text-align: left; }
.form { display: grid; gap: 0.5rem; }
.form input { font: inherit; padding: 0.5rem; }
a:focus-visible, input:focus-visible, button:focus-visible { outline: 3px solid var(--color-ink); outline-offset: 2px; }
@media (min-width: 48rem) {
  .site-header { align-items: center; padding-inline: 2rem; }
}</code></pre>
<p><code>js/main.js</code>:</p>
<pre><code class="language-javascript">// Hàm thuần: không đụng DOM, nên giải thích và kiểm riêng được
function checkBooking(name, phone) {
  if (name.trim() === '') return 'Bạn chưa nhập họ tên.';
  if (!/^0&#92;d{9}$/.test(phone.trim())) return 'Số điện thoại phải có 10 chữ số và bắt đầu bằng 0.';
  return '';
}

const form = document.querySelector('#booking-form');
const result = document.querySelector('#result');

form.addEventListener('submit', (event) =&gt; {
  event.preventDefault();
  const name = form.elements['customer-name'].value;
  const phone = form.elements['phone'].value;
  const error = checkBooking(name, phone);
  // textContent: chữ người dùng gõ không bị hiểu thành HTML
  result.textContent = error || 'Đã ghi nhận (bản demo, chưa gửi đi đâu): ' + name.trim();
});</code></pre>
<p>Hồ sơ: <code>docs/thiet-ke.md</code>, <code>docs/phan-hoi.md</code> và <code>README.md</code>.</p>
<pre><code class="language-text"># Thiết kế — Tiệm xe Hoà Lạc

## Mục tiêu
Giúp sinh viên ở ký túc xá xem giá và đặt lịch sửa xe. Hành động chính: "Đặt lịch sửa xe".

## Người dùng
- Sinh viên bị hỏng xe, xem trên điện thoại, cần biết giá ngay.
- Chủ tiệm, cần biết ai hẹn và số gọi lại.

## Sitemap
- index.html — Trang chủ
- dich-vu.html — Dịch vụ và bảng giá
- dat-lich.html — Biểu mẫu đặt lịch

## Wireframe
Mọi trang: header (logo + menu) -&gt; nội dung một cột -&gt; footer.
Trang chủ: tiêu đề -&gt; ảnh -&gt; mô tả -&gt; nút Đặt lịch.

## Style guide
Màu: chữ #1f2937, nền #ffffff, chính #1d4ed8. Font: Arial. Khoảng cách gốc: 1rem.</code></pre>
<pre><code class="language-text"># Phản hồi và quyết định (ví dụ mô phỏng, tự đóng vai người chấm)

| # | Nhận xét | Loại | Quyết định |
|---|----------|------|------------|
| 1 | Ảnh trang chủ thiếu alt | Sự thật | Đã sửa |
| 2 | Ô nhập không có nhãn | Sự thật | Đã sửa |
| 3 | Nên thêm bản đồ và thanh toán online | Ngoài phạm vi | Để sau |</code></pre>
<pre><code class="language-text"># Tiem xe Hoa Lac
A small responsive 3-page website for a fictional bike repair shop.

## Live demo
Not published yet. Open index.html locally.

## Quality checks
- Static checker 01-cham.mjs: all groups pass.

## Credits
- The bicycle drawing (img/xe.svg) was made for this lab.</code></pre>
<p>Chép ảnh <code>xe.svg</code> sang <code>loi-giai/img/</code>, rồi chấm:</p>
<pre><code class="language-bash">node 01-cham.mjs loi-giai
node 03-trinh-duyet.mjs loi-giai</code></pre>
<div class="out">A. Thiết kế (bài 5.2): 1.50 / 1.50
  ✓ docs/thiet-ke.md đủ 5 mục
  ✓ mọi trang đều có trong sitemap
B. Cấu trúc dự án (bài 5.3): 2.00 / 2.00
  ✓ tên tệp chữ thường, không dấu cách
  ✓ có ít nhất 3 trang
  ✓ header giống nhau ở mọi trang
  ✓ menu trỏ đủ mọi trang
C. Mã và giao diện (bài 5.2 + 5.3): 1.50 / 1.50
  ✓ chữ/nền tương phản &gt;= 4.5
  ✓ chữ nút tương phản &gt;= 4.5
  ✓ không !important, không style nội tuyến
  ✓ không xoá viền focus
  ✓ không đưa chuỗi ghép vào innerHTML
D. HTML (bài 5.4): 2.00 / 2.00
  ✓ có doctype và lang
  ✓ có meta viewport
  ✓ đúng một h1 và một main
  ✓ img nào cũng có alt
  ✓ ô nhập nào cũng có label
  ✓ id không trùng
E. Liên kết và nội dung (bài 5.4): 1.50 / 1.50
  ✓ tệp được trỏ tới có thật, đúng hoa/thường
  ✓ không href="#" giữ chỗ
  ✓ không còn lorem ipsum
F. Hồ sơ nộp (bài 5.4): 1.50 / 1.50
  ✓ README có Live demo, Quality checks, Credits
  ✓ docs/phan-hoi.md có &gt;= 3 dòng phản hồi
TỔNG: 10.00 / 10.00</div>
<div class="out">index.html @360: bố cục 360px, nội dung rộng 360px, cuộn ngang: không
index.html @1280: bố cục 1280px, nội dung rộng 1280px, cuộn ngang: không
dich-vu.html @360: bố cục 360px, nội dung rộng 360px, cuộn ngang: không
dich-vu.html @1280: bố cục 1280px, nội dung rộng 1280px, cuộn ngang: không
dat-lich.html @360: bố cục 360px, nội dung rộng 360px, cuộn ngang: không
dat-lich.html @1280: bố cục 1280px, nội dung rộng 1280px, cuộn ngang: không
nhập ("", "") -&gt; Bạn chưa nhập họ tên. | thẻ con trong #result: 0
nhập ("An", "12345") -&gt; Số điện thoại phải có 10 chữ số và bắt đầu bằng 0. | thẻ con trong #result: 0
nhập ("&lt;b&gt;An&lt;/b&gt;", "0912345678") -&gt; Đã ghi nhận (bản demo, chưa gửi đi đâu): &lt;b&gt;An&lt;/b&gt; | thẻ con trong #result: 0</div>
<p>Giờ 360px dàn đúng 360px, và thẻ <code>&lt;b&gt;</code> người dùng gõ chỉ còn là chữ. Vì <code>checkBooking</code> là hàm thuần (chỉ nhận đầu vào, trả kết quả), bạn thử riêng được bằng Node. Lưu thành <code>04-kiem-ham.mjs</code>:</p>
<pre><code class="language-javascript">// Chạy thử hàm thuần checkBooking lấy thẳng từ loi-giai/js/main.js (không cần trình duyệt)
import { readFileSync } from 'node:fs';
const source = readFileSync(new URL('loi-giai/js/main.js', import.meta.url), 'utf8');
const body = source.slice(source.indexOf('function checkBooking'), source.indexOf('const form'));
const checkBooking = new Function(body + 'return checkBooking;')();
for (const [name, phone] of [['', '0912345678'], ['An', '091234567'], ['An', '+84912345678'], ['An', ' 0912345678 ']])
  console.log(JSON.stringify([name, phone]), '-&gt;', JSON.stringify(checkBooking(name, phone)));</code></pre>
<div class="out">["","0912345678"] -&gt; "Bạn chưa nhập họ tên."
["An","091234567"] -&gt; "Số điện thoại phải có 10 chữ số và bắt đầu bằng 0."
["An","+84912345678"] -&gt; "Số điện thoại phải có 10 chữ số và bắt đầu bằng 0."
["An"," 0912345678 "] -&gt; ""</div>
<p>Dòng thứ ba là một <strong>giới hạn thật</strong>: số viết dạng <code>+84…</code> bị từ chối. Chuỗi rỗng ở dòng cuối nghĩa là hợp lệ (khoảng trắng thừa đã được <code>trim()</code> cắt). Còn một giới hạn nữa: form có <code>novalidate</code> (tắt kiểm tra sẵn của trình duyệt), nên nếu JavaScript không tải được thì không ai kiểm gì. Biết và nói ra giới hạn là điểm cộng khi bảo vệ.</p>
<div class="note-ct"><p>Web thật cuongthai.com tách frontend Next.js (React) và backend Node.js + Express + TypeScript. Lab này mới có phần trình duyệt. Khi bạn làm đặt lịch thật, phần kiểm và lưu phải nằm ở backend như vậy.</p></div>
<h3>🚀 Thử thách thêm cho người giỏi</h3>
<ol><li>Cho <code>checkBooking</code> nhận cả <code>+84</code>; thêm các trường hợp thử vào <code>04-kiem-ham.mjs</code>.</li><li>Bỏ <code>novalidate</code>, thêm <code>pattern</code> và đối chiếu hai lớp kiểm (xem <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-9-validate-form">bài 3.9</a>).</li><li>Thêm vào bộ chấm phép kiểm "mỗi trang có <code>title</code> khác nhau". Làm hỏng cố ý để thấy nó báo đỏ: phép kiểm chưa từng đỏ thì chưa đáng tin.</li><li>Đăng <code>loi-giai</code> lên GitHub Pages, mở bằng điện thoại, cập nhật mục Live demo.</li></ol>
<h3>🛠 Mốc dự án 5: hoàn thiện đề tài của bạn</h3>
<p>Đây là mốc cuối của chuỗi 5 mốc theo chương: <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-9-lab">HTML (Lab 1.9)</a>, <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-12-lab">CSS (Lab 2.12)</a>, <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-10-lab">JavaScript (Lab 3.10)</a>, <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-6-lab">responsive (Lab 4.6)</a>. Áp vào đề tài bạn đã đăng ký ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d0-4-bat-dau-tai-day">bài 0.4</a>.</p>
<h4>Yêu cầu bắt buộc</h4>
<ol><li><code>docs/thiet-ke.md</code> cập nhật đúng với site hiện tại (đổi thiết kế thì ghi lý do).</li><li><code>node 01-cham.mjs &lt;thư-mục-dự-án&gt;</code> đạt từ 9 điểm; dòng nào còn <code>✗</code> phải có lý do trong README. Bộ chấm cần đúng tên tệp <code>docs/thiet-ke.md</code>, <code>docs/phan-hoi.md</code> và bốn biến màu.</li><li>Validator HTML và CSS, công cụ WAVE (kiểm trợ năng — người khuyết tật dùng được), Lighthouse (công cụ đo chất lượng trong DevTools) đã chạy; ghi kết quả thật vào README.</li><li>Ít nhất 3 nhận xét từ người khác, mỗi ý có quyết định và commit tương ứng.</li><li>Đăng lên mạng, mở được ở cửa sổ ẩn danh, gắn tag <code>v1.0</code> (cách làm ngay dưới danh sách).</li><li>Tự bảo vệ theo phần 🎤 bên dưới.</li></ol>
<p><strong>Tag</strong> là nhãn đánh dấu một commit làm bản phát hành. Commit hết thay đổi trước, rồi gõ trong thư mục dự án:</p>
<pre><code class="language-bash">git tag v1.0
git push origin v1.0</code></pre>
<p>Lệnh đầu gắn nhãn vào commit hiện tại trên máy bạn; lệnh sau đẩy nhãn lên kho từ xa tên <code>origin</code> (ví dụ GitHub), vì <code>git push</code> thường không tự gửi tag. Kiểm lại: tag <code>v1.0</code> xuất hiện trong mục Tags của kho trên GitHub.</p>
<h4>Nâng cao (tuỳ chọn)</h4>
<ul><li>Quay màn hình demo ngắn đưa vào portfolio (bộ hồ sơ sản phẩm).</li><li>Cho bộ chấm chạy tự động mỗi lần push bằng GitHub Actions.</li></ul>
<h4>Mốc này nghĩa là gì với từng đề tài</h4>
<table><thead><tr><th>Đề tài</th><th>Hành động chính phải chạy trọn</th><th>Câu hội đồng dễ hỏi</th></tr></thead><tbody><tr><td>Portfolio cá nhân</td><td>Lọc dự án và gửi liên hệ</td><td>Nhà tuyển dụng tìm dự án tốt nhất của bạn mất mấy cú bấm?</td></tr><tr><td>Trang CLB FPTU</td><td>Đăng ký thành viên</td><td>Dữ liệu đăng ký đi đâu? Có xin quá nhiều thông tin không?</td></tr><tr><td>Quán cà phê / trà sữa</td><td>Xem thực đơn rồi đặt bàn</td><td>Giá đổi thì sửa ở mấy chỗ?</td></tr><tr><td>Landing page sản phẩm</td><td>So sánh phiên bản rồi đặt trước</td><td>Bảng so sánh trên điện thoại đọc thế nào?</td></tr><tr><td>Blog du lịch, ẩm thực</td><td>Lọc ảnh theo điểm đến</td><td>Ảnh lấy từ đâu, alt viết gì?</td></tr><tr><td>Cổng sự kiện / hội thảo</td><td>Đăng ký tham dự</td><td>Lịch trình dạng bảng đọc được bằng trình đọc màn hình không?</td></tr><tr><td>Đề tài tự chọn</td><td>Tự nêu một hành động chính</td><td>Ai dùng, họ cần gì trước tiên?</td></tr></tbody></table>
<h4>Ví dụ tối thiểu chạy được — đề tài mẫu "Tiệm xe"</h4>
<p>Thư mục <code>loi-giai</code> ở trên chính là mốc 5 tối thiểu của đề tài mẫu (không nằm trong danh sách gợi ý): bộ chấm 10/10, đo trình duyệt không cuộn ngang. Nó <em>chưa</em> đăng lên mạng và phản hồi là mô phỏng, nên README ghi đúng như thế. Dự án của bạn phải đi xa hơn hai điểm này.</p>
<h4>Gợi ý cho mốc</h4>
<ul><li>Tầng 1: chạy bộ chấm trước khi sửa, lưu kết quả.</li><li>Tầng 2: thiếu thời gian thì cắt tính năng, không cắt kiểm tra. Ba trang chạy trọn tốt hơn sáu trang dở.</li><li>Tầng 3: header lệch giữa các trang thì chọn một bản chuẩn rồi chép đè, đừng sửa tay từng chỗ nhỏ.</li></ul>
<h4>Nộp bài và "Đạt khi"</h4>
<div class="callout ok"><p><strong>Đạt khi:</strong> có link site đã đăng + link kho mã + tag <code>v1.0</code>; dán dòng <code>TỔNG</code> của bộ chấm (từ 9.00); bảng phản hồi ≥ 3 dòng; phiếu tự bảo vệ đạt từ 7/10. Dán các link vào khung nộp bài dưới bài này.</p></div>
<h3>🎤 Tự bảo vệ dự án</h3>
<p>Bảo vệ là trả lời được ba câu: <em>làm cho ai</em>, <em>vì sao làm thế này</em>, <em>nó chạy ra sao</em>. Liên tưởng: đi phỏng vấn xin việc, hồ sơ đẹp chỉ giúp vào phòng; câu trả lời mới quyết định.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">1 phút: bài toán</div><div class="lz-nsub">Người dùng là ai, hành động chính là gì.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">2 phút: demo</div><div class="lz-nsub">Đi trọn hành động chính trên khung điện thoại, cố ý nhập sai một lần.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">2 phút: hai quyết định</div><div class="lz-nsub">Ví dụ "một cột vì người dùng xem bằng điện thoại"; nêu cả giới hạn.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Hỏi đáp</div><div class="lz-nsub">Mở đúng tệp, chỉ đúng dòng, sửa thử tại chỗ.</div></div></div></div>
<p>Công cụ "hội đồng máy" đọc mã của bạn và hỏi đúng vào những dòng đang có. Lưu thành <code>02-hoi-dong.mjs</code>:</p>
<pre><code class="language-javascript">// "Hội đồng máy": đọc mã của bạn và hỏi đúng những dòng bạn đã viết.
// Chạy: node 02-hoi-dong.mjs &lt;thư-mục-site&gt;
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2];
const files = readdirSync(root, { recursive: true }).filter((f) =&gt; /&#92;.(html|css|js)$/.test(f)).sort();

const questions = [
  [/name="viewport"/, 'Xoá dòng này thì trên điện thoại chuyện gì xảy ra?'],
  [/aria-current=/, 'Thuộc tính này giúp ai? CSS của bạn dùng nó ra sao?'],
  [/&lt;label for=/, 'for nối với cái gì? Bấm vào chữ thì sao?'],
  [/box-sizing/, 'border-box khác content-box thế nào? Tính một ví dụ.'],
  [/display:&#92;s*flex/, 'Trục chính ở đây là trục nào? flex-wrap để làm gì?'],
  [/display:&#92;s*grid/, 'Vì sao chỗ này dùng Grid mà không dùng Flexbox?'],
  [/@media/, 'Vì sao chọn mốc này? Dưới mốc thì giao diện ra sao?'],
  [/focus-visible/, 'Ai cần luật này? Thử bằng phím nào?'],
  [/addEventListener/, 'Sự kiện nào, trên phần tử nào, chạy hàm nào?'],
  [/preventDefault/, 'Bỏ dòng này thì khi bấm Gửi chuyện gì xảy ra?'],
  [/&#92;.test&#92;(/, 'Đọc từng ký hiệu của regex. Cho một đầu vào bị từ chối.'],
  [/textContent/, 'Vì sao không dùng innerHTML ở đây?'],
];

let n = 0;
for (const [pattern, question] of questions) {
  for (const file of files) {
    const lines = readFileSync(join(root, file), 'utf8').split('&#92;n');
    const i = lines.findIndex((l) =&gt; pattern.test(l) &amp;&amp; !l.trim().startsWith('//'));
    if (i &lt; 0) continue;
    console.log(&#96;Câu &#36;{++n} — &#36;{file}:&#36;{i + 1}&#96;);
    console.log(&#96;  &#36;{lines[i].trim().slice(0, 70)}&#96;);
    console.log(&#96;  ? &#36;{question}&#96;);
    break;
  }
}
console.log(&#96;&#36;{n} câu hỏi. Trả lời miệng từng câu, không nhìn ghi chú.&#96;);</code></pre>
<pre><code class="language-bash">node 02-hoi-dong.mjs loi-giai</code></pre>
<div class="out">Câu 1 — dat-lich.html:5
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  ? Xoá dòng này thì trên điện thoại chuyện gì xảy ra?
Câu 2 — css/style.css:16
  .nav__link[aria-current="page"] { font-weight: 700; }
  ? Thuộc tính này giúp ai? CSS của bạn dùng nó ra sao?
Câu 3 — dat-lich.html:22
  &lt;label for="customer-name"&gt;Họ tên&lt;/label&gt;
  ? for nối với cái gì? Bấm vào chữ thì sao?
Câu 4 — css/style.css:9
  *, *::before, *::after { box-sizing: border-box; }
  ? border-box khác content-box thế nào? Tính một ví dụ.
Câu 5 — css/style.css:11
  .site-header { display: flex; flex-wrap: wrap; gap: var(--space); just
  ? Trục chính ở đây là trục nào? flex-wrap để làm gì?
Câu 6 — css/style.css:23
  .form { display: grid; gap: 0.5rem; }
  ? Vì sao chỗ này dùng Grid mà không dùng Flexbox?
Câu 7 — css/style.css:26
  @media (min-width: 48rem) {
  ? Vì sao chọn mốc này? Dưới mốc thì giao diện ra sao?
Câu 8 — css/style.css:25
  a:focus-visible, input:focus-visible, button:focus-visible { outline: 
  ? Ai cần luật này? Thử bằng phím nào?
Câu 9 — js/main.js:11
  form.addEventListener('submit', (event) =&gt; {
  ? Sự kiện nào, trên phần tử nào, chạy hàm nào?
Câu 10 — js/main.js:12
  event.preventDefault();
  ? Bỏ dòng này thì khi bấm Gửi chuyện gì xảy ra?
Câu 11 — js/main.js:4
  if (!/^0&#92;d{9}$/.test(phone.trim())) return 'Số điện thoại phải có 10 c
  ? Đọc từng ký hiệu của regex. Cho một đầu vào bị từ chối.
Câu 12 — js/main.js:17
  result.textContent = error || 'Đã ghi nhận (bản demo, chưa gửi đi đâu)
  ? Vì sao không dùng innerHTML ở đây?
12 câu hỏi. Trả lời miệng từng câu, không nhìn ghi chú.</div>
<h4>Đáp án ngắn cho 12 câu trên (đọc sau khi đã tự trả lời)</h4>
<table><thead><tr><th>Câu</th><th>Ý phải có</th></tr></thead><tbody><tr><td>1</td><td>Điện thoại dàn trang rộng khoảng 980px rồi thu nhỏ; media query hẹp không khớp.</td></tr><tr><td>2</td><td>Trình đọc màn hình báo "trang hiện tại"; CSS dùng nó để in đậm, khỏi cần class riêng.</td></tr><tr><td>3</td><td><code>for</code> trùng <code>id</code> của ô; bấm chữ thì con trỏ nhảy vào ô.</td></tr><tr><td>4</td><td>border-box: <code>width</code> gồm cả padding và border. Ví dụ width 200px, padding 20px, border 1px: tổng vẫn 200px; content-box thì 242px.</td></tr><tr><td>5</td><td>Trục chính nằm ngang (mặc định <code>row</code>); <code>flex-wrap</code> cho xuống dòng khi hết chỗ.</td></tr><tr><td>6</td><td>Chỉ cần xếp một cột có khoảng cách đều; Flexbox hướng cột cũng được. Trả lời thật, đừng bịa lý do to tát.</td></tr><tr><td>7</td><td>48rem là chỗ header rộng rãi hơn; dưới mốc dùng CSS nền cho điện thoại (mobile-first).</td></tr><tr><td>8</td><td>Người dùng bàn phím; bấm Tab và Shift+Tab.</td></tr><tr><td>9</td><td><code>submit</code> trên <code>form</code>, chạy hàm mũi tên đọc hai ô.</td></tr><tr><td>10</td><td>Trình duyệt gửi form và tải lại trang, dòng kết quả biến mất.</td></tr><tr><td>11</td><td><code>^</code> đầu chuỗi, <code>0</code>, <code>&#92;d{9}</code> chín chữ số, <code>$</code> cuối chuỗi; <code>+84…</code> bị từ chối.</td></tr><tr><td>12</td><td><code>textContent</code> coi mọi thứ là chữ; <code>innerHTML</code> phân tích thành thẻ, mở đường cho XSS.</td></tr></tbody></table>
<h4>Phiếu chấm bảo vệ (10 điểm, tự chấm hoặc nhờ bạn chấm)</h4>
<table><thead><tr><th>Tiêu chí</th><th>Đạt trọn khi</th><th>Điểm</th></tr></thead><tbody><tr><td>Bài toán</td><td>Nói được người dùng và hành động chính trong hai câu</td><td>1</td></tr><tr><td>Demo</td><td>Hành động chính chạy trọn, nhập sai được báo rõ</td><td>2</td></tr><tr><td>Quyết định thiết kế</td><td>Hai quyết định có lý do gắn với người dùng</td><td>2</td></tr><tr><td>Giải thích mã</td><td>Trả lời đúng phần lớn câu của hội đồng máy, chỉ đúng dòng</td><td>3</td></tr><tr><td>Sửa tại chỗ</td><td>Đổi được một yêu cầu nhỏ (màu nút, thêm một ô) và kiểm lại</td><td>1</td></tr><tr><td>Trung thực</td><td>Nêu giới hạn, nói rõ phần nào dùng mã mẫu hoặc AI hỗ trợ</td><td>1</td></tr></tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Học thuộc lời giới thiệu nhưng không hiểu mã mình nộp.</strong> Câu "dòng này làm gì?" lộ ra ngay. Mã chép từ mẫu hay do AI viết đều được hỏi như mã của bạn. Cách phòng: xoá thử từng dòng, đoán điều xảy ra, rồi tải lại để kiểm. Với bài nộp Coursera, tuân thủ Coursera Code of Conduct (quy tắc ứng xử): không nộp bài của người khác.</p></div>
<h3>🎯 Lab này luyện gì cho TE và PE</h3>
<p>TE là thi trắc nghiệm, PE là thi thực hành. Các câu dưới do khoá tự viết để luyện, không phải đề thật.</p>
<ol><li>Trang không có thẻ viewport, mở trên điện thoại sẽ thế nào? (A) luôn cuộn ngang (B) bị dàn rộng rồi thu nhỏ, chữ bé (C) không tải được (D) CSS bị bỏ qua. <strong>B</strong>: đo ở trên cho bố cục 980px.</li><li>Thuộc tính nào nối <code>label</code> với ô nhập? (A) name (B) for trỏ tới id (C) class (D) value. <strong>B</strong>.</li><li>Cách hiện chữ người dùng nhập mà không bị hiểu thành thẻ? (A) innerHTML (B) outerHTML (C) textContent (D) document.write. <strong>C</strong>.</li><li>Gọi <code>event.preventDefault()</code> trong sự kiện submit để làm gì? (A) xoá form (B) chặn hành vi gửi và tải lại trang (C) kiểm regex (D) chặn bubbling. <strong>B</strong>; chặn bubbling là <code>stopPropagation()</code>.</li><li>Đơn vị nào phụ thuộc cỡ chữ của phần tử gốc? (A) px (B) em (C) rem (D) mm. <strong>C</strong>; <code>em</code> dựa trên cỡ chữ của phần tử đang xét; riêng khi đặt <code>font-size</code> bằng <code>em</code> thì tính theo cỡ chữ của phần tử cha.</li></ol>
<p><strong>Dạng kiểu PE để chuẩn bị</strong> (chưa kiểm được đề thật): từ mô tả, dựng ba trang có menu chung, một bảng, một form kiểm bằng JavaScript, trong thời gian giới hạn. Tập bấm giờ với đúng lab này.</p>
<h3>Ở công ty làm thế nào</h3>
<ul><li><strong>Nghiệm thu theo tiêu chí viết trước.</strong> Việc chỉ "xong" khi đạt danh sách đã thống nhất, như rubric ở đây.</li><li><strong>Máy kiểm trước, người xem sau.</strong> Lỗi rẻ để máy bắt trong CI (hệ thống chạy kiểm tự động khi đẩy mã); người review tập trung vào quyết định.</li><li><strong>Bàn giao có tài liệu.</strong> Người nhận việc (như bạn khi OJT ở FPT Software) đọc README trước; ghi cả phần chưa làm.</li><li><strong>Demo cho khách.</strong> Đi theo việc người dùng cần làm, không đọc danh sách công nghệ.</li></ul>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul><li><em>"Walk me through a project you built."</em> (Kể về một dự án bạn làm.) Trả lời theo thứ tự: người dùng, bài toán, một quyết định khó, cách kiểm, điều sẽ làm khác.</li><li><em>"What would you improve?"</em> (Bạn sẽ cải thiện gì?) Nêu giới hạn thật: chưa có backend, chưa nhận <code>+84</code>, chưa kiểm khi tắt JavaScript.</li><li><em>"How do you know it works?"</em> (Sao bạn biết nó chạy?) Nêu phép kiểm đã chạy và một lỗi nó từng bắt.</li></ul>
<h3>Liên kết với khoá khác</h3>
<ul><li>Đưa lên mạng: phần nền này bạn đã học ở <a href="/courses/web-foundations/learn?lessonSlug=wf-14-3-deploy">web-foundations bài 14.3</a>.</li><li>Git theo nhóm: <a href="/courses/web-foundations/learn?lessonSlug=wf-10-3-git-workflow">web-foundations bài 10.3</a>; muốn học sâu: <a href="/courses/git">Git &amp; GitHub</a>.</li><li>Chạy kiểm tự động: <a href="/courses/github-actions">GitHub Actions</a>.</li><li>Học tiếp sau môn này: <a href="/academy/courses/front-end-web-development-with-react">FER202 (React)</a>.</li></ul>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Chạy <code>node 01-cham.mjs</code> trên dự án của bạn, chép dòng <code>TỔNG</code>.</li><li>Chọn nhóm mất nhiều điểm nhất, sửa, commit, chạy lại.</li><li>Chạy <code>node 02-hoi-dong.mjs</code>, trả lời miệng và ghi âm.</li><li>Nghe lại, đánh dấu câu ấp úng, đọc lại đúng bài tương ứng.</li></ol><p><strong>Đạt khi:</strong> điểm bộ chấm sau cao hơn điểm trước (hoặc đã là 10.00) và bạn trả lời được mọi câu của hội đồng máy mà không nhìn ghi chú.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">Capstone (đồ án cuối chuyên đề)</span><span class="v">Dự án gom mọi kỹ năng đã học.</span></div><div class="kv"><span class="k">Rubric (bảng tiêu chí chấm)</span><span class="v">Danh sách điều được chấm và số điểm.</span></div><div class="kv"><span class="k">Static check (kiểm tĩnh)</span><span class="v">Đọc tệp để tìm lỗi, không chạy trang.</span></div><div class="kv"><span class="k">Headless browser (trình duyệt chạy ngầm)</span><span class="v">Chrome không mở cửa sổ, điều khiển bằng mã.</span></div><div class="kv"><span class="k">XSS (chèn mã vào trang)</span><span class="v">Dữ liệu của kẻ xấu bị chạy như mã.</span></div><div class="kv"><span class="k">Pure function (hàm thuần)</span><span class="v">Chỉ phụ thuộc đầu vào, không đụng trang.</span></div><div class="kv"><span class="k">Handover (bàn giao)</span><span class="v">Chuyển dự án cho người khác kèm tài liệu.</span></div></div>
<h3>📌 Tóm tắt</h3>
<ul><li>Hoàn thiện là đi theo thứ tự: thiết kế, cấu trúc, kiểm chuẩn, phản hồi, bảo vệ.</li><li>Đo trước, sửa từng nhóm, đo lại; mỗi nhóm một commit.</li><li>Máy kiểm tĩnh bắt lỗi rẻ; trình duyệt thật bắt hành vi; người bắt chất lượng.</li><li>"Không cuộn ngang" có thể là giả nếu thiếu viewport.</li><li>Chữ người dùng nhập luôn đi qua <code>textContent</code>, và máy chủ vẫn phải kiểm.</li><li>Chỉ nộp thứ bạn giải thích được, và nói thật về giới hạn.</li></ul>
<a class="link-card" href="https://www.coursera.org/learn/web-design-project" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera — Web Design for Everybody Capstone</span><span class="lc-sub">MOOC 5: đề và rubric chính thức của đồ án cuối chuyên đề.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — Element.innerHTML</span><span class="lc-sub">Đọc mục về bảo mật để hiểu vì sao lab cấm dùng innerHTML với dữ liệu người dùng.</span></span>
</a>
<a class="link-card" href="https://pages.github.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">GitHub Pages</span><span class="lc-sub">Đăng site tĩnh để hoàn tất mốc dự án.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.6 — Chapter 5 quiz|||5.6 — Kiểm tra Chương 5",
      slug: "wed201c-d5-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống ôn chương 5 capstone (thiết kế, viết mã, kiểm và nộp, bảo vệ), kèm mã Node và trang thử để tự kiểm đáp án.",
      content: `
<div class="ml-en">
<span class="eyebrow">WED201c · Chapter 5 · Lesson 5.6 · Quiz · MOOC 5 – Capstone, sessions 10–12</span>
<h2>Chapter 5 quiz: a website is finished only when you can check it and explain it</h2>
<p class="lead">Eight scenario questions on the capstone: design (5.2), code (5.3), checking and submitting (5.4), and one from the lab (5.5). Answer from memory first, then let Node and Chrome check you.</p>
<p>The questions are in the quiz area; this page is where you prepare and then check. It matches MOOC 5 (Web Design for Everybody Capstone), sessions 10–12 on FLM (the university syllabus system), learning outcome CLO5. The mapping follows the course outline, not each Coursera video. These questions are written by this course; they are not real exam questions.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can find a page that exists but that no link leads to, called an orphan page (lesson 5.2).</li>
<li>I know the WCAG AA contrast thresholds, 4.5:1 for normal text and 3:1 for large text, and I measure instead of guessing (lesson 5.2).</li>
<li>I can say where <code>css/…</code>, <code>../css/…</code> and <code>/css/…</code> point from a page inside a subfolder (lesson 5.3).</li>
<li>I can compare two CSS rules by specificity (how strong a selector is) before looking at their order, and I can read Git conflict markers (lesson 5.3).</li>
<li>I can say what the HTML validator, the CSS validator, WAVE (an accessibility checking tool) and the keyboard each catch, and write a peer review comment someone can act on (lesson 5.4).</li>
<li>I know how to put text typed by a user into a page safely (lab 5.5).</li>
</ul>
<h3>Chapter 5 in one picture</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Lesson 5.2</span><span class="lz-t">Design</span><span class="lz-d">Goal, sitemap, wireframe, style guide → questions 1, 2</span></div><div class="lz-step"><span class="lz-k">Lesson 5.3</span><span class="lz-t">Code</span><span class="lz-d">Folders, BEM, shared parts, Git → questions 3, 4, 5</span></div><div class="lz-step"><span class="lz-k">Lesson 5.4</span><span class="lz-t">Check and submit</span><span class="lz-d">Validators, accessibility, peer review → questions 6, 7</span></div><div class="lz-step"><span class="lz-k">Lab 5.5</span><span class="lz-t">Defend it</span><span class="lz-d">Fix a half-built site, explain each line → question 8</span></div></div>
<h3>Wrong answer? Go back here</h3>
<table><thead><tr><th>Question</th><th>Topic</th><th>Review</th><th>Sign you remember it wrongly</th></tr></thead><tbody>
<tr><td>1</td><td>Sitemap and orphan pages</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-2-pha-thiet-ke">Lesson 5.2</a></td><td>You think a page listed in the sitemap is automatically reachable</td></tr>
<tr><td>2</td><td>Contrast of a colour pair</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-2-pha-thiet-ke">Lesson 5.2</a></td><td>You trust your eyes, or think larger text always passes</td></tr>
<tr><td>3</td><td>Relative and root-relative paths</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-3-pha-code">Lesson 5.3</a></td><td>You read a leading slash as "my project folder"</td></tr>
<tr><td>4</td><td>BEM modifier and :hover</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-3-pha-code">Lesson 5.3</a></td><td>You think the later rule always wins</td></tr>
<tr><td>5</td><td>Git merge conflict</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-3-pha-code">Lesson 5.3</a></td><td>You are unsure which side of ======= is yours</td></tr>
<tr><td>6</td><td>What validators cannot see</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-4-kiem-sua-nop">Lesson 5.4</a></td><td>You read "No errors" as "good page"</td></tr>
<tr><td>7</td><td>Useful peer feedback</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-4-kiem-sua-nop">Lesson 5.4</a></td><td>You think polite and short is enough</td></tr>
<tr><td>8</td><td>User text on the page</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-5-lab">Lesson 5.5</a></td><td>You use innerHTML to show what someone typed</td></tr>
</tbody></table>
<h3>Check questions 1–5 with Node</h3>
<p>Do the quiz first, because this part reveals answers.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — an easy one to get wrong: "the later rule wins" (question 4).</strong> Order only decides between rules of <em>equal</em> specificity. A class plus a pseudo-class (a state such as <code>:hover</code>) is stronger than a single class, wherever it is written. How to avoid it: compare specificity first, order second, and test every button state with the mouse and the keyboard.</p></div>
<p>Save the code as <code>01-kiem-dap-an.mjs</code> in an empty folder, open that folder in the VS Code terminal and run <code>node 01-kiem-dap-an.mjs</code> (Mac or Windows; Node and Git installed). It creates a temporary folder and deletes it. The printed labels are in Vietnamese: "khong toi duoc" means unreachable, "chu trang tren cam" white text on orange, "chu toi" dark text, "nen xanh" blue background, "tep sau khi gop" file after merging.</p>
<pre><code class="language-javascript">// Questions 1–5: let the machine compute the answers. Run: node 01-kiem-dap-an.mjs (Git required)
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

// Q1: following links from the home page, which page is never reached?
const links = {
  '/': ['/su-kien', '/dang-ky'],
  '/su-kien': ['/su-kien/workshop-git'],
  '/su-kien/workshop-git': ['/dang-ky'],
  '/su-kien/hackathon': ['/dang-ky'],
  '/dang-ky': [],
};
const seen = new Set(['/']);
for (const page of seen) for (const next of links[page]) seen.add(next);
console.log('Cau 1 - khong toi duoc:', Object.keys(links).filter((p) =&gt; !seen.has(p)).join(', '));

// Q2: contrast ratio using the WCAG formula
const light = (hex) =&gt; [1, 3, 5]
  .map((i) =&gt; parseInt(hex.slice(i, i + 2), 16) / 255)
  .map((c) =&gt; (c &lt;= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  .reduce((sum, c, i) =&gt; sum + c * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) =&gt; ((Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05)).toFixed(2);
console.log('Cau 2 - chu trang tren cam #f59e0b:', ratio('#ffffff', '#f59e0b'));
console.log('Cau 2 - chu toi #1f2937 tren cam  :', ratio('#1f2937', '#f59e0b'));

// Q3: how the browser resolves paths on a GitHub Pages project site
const page = 'https://ten.github.io/clb/su-kien/workshop-git.html';
for (const href of ['/css/base.css', 'css/base.css', '../css/base.css'])
  console.log('Cau 3 -', href.padEnd(16), '-&gt;', new URL(href, page).pathname);

// Q4: count classes + pseudo-classes in class-only selectors
const weight = (selector) =&gt; (selector.match(/[.:][a-z-]+/g) ?? []).length;
for (const s of ['.btn:hover', '.btn--accent', '.btn--accent:hover'])
  console.log('Cau 4 -', s.padEnd(20), &#96;(0,&#36;{weight(s)},0)&#96;);
console.log('Cau 4 - nen xanh #1e40af, chu toi #1f2937:', ratio('#1f2937', '#1e40af'));

// Q5: git merge-file merges three loose files: no repository, no commit
const dir = mkdtempSync('tam-merge-');
writeFileSync(&#96;&#36;{dir}/ours&#96;, '&lt;nav&gt;Trang chủ | Liên hệ&lt;/nav&gt;&#92;n');
writeFileSync(&#96;&#36;{dir}/base&#96;, '&lt;nav&gt;Trang chủ&lt;/nav&gt;&#92;n');
writeFileSync(&#96;&#36;{dir}/theirs&#96;, '&lt;nav&gt;Trang chủ | Đăng ký&lt;/nav&gt;&#92;n');
const merged = spawnSync('git', ['merge-file', '-p', '-L', 'HEAD', '-L', 'base', '-L', 'feat/dang-ky',
  &#96;&#36;{dir}/ours&#96;, &#96;&#36;{dir}/base&#96;, &#96;&#36;{dir}/theirs&#96;], { encoding: 'utf8' });
console.log('Cau 5 - tep sau khi gop:');
process.stdout.write(merged.stdout);
rmSync(dir, { recursive: true });</code></pre>
<p>Run:</p>
<pre><code class="language-bash">node 01-kiem-dap-an.mjs</code></pre>
<div class="out">Cau 1 - khong toi duoc: /su-kien/hackathon
Cau 2 - chu trang tren cam #f59e0b: 2.15
Cau 2 - chu toi #1f2937 tren cam  : 6.83
Cau 3 - /css/base.css    -&gt; /css/base.css
Cau 3 - css/base.css     -&gt; /clb/su-kien/css/base.css
Cau 3 - ../css/base.css  -&gt; /clb/css/base.css
Cau 4 - .btn:hover           (0,2,0)
Cau 4 - .btn--accent         (0,1,0)
Cau 4 - .btn--accent:hover   (0,2,0)
Cau 4 - nen xanh #1e40af, chu toi #1f2937: 1.68
Cau 5 - tep sau khi gop:
&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD
&lt;nav&gt;Trang chủ | Liên hệ&lt;/nav&gt;
=======
&lt;nav&gt;Trang chủ | Đăng ký&lt;/nav&gt;
&gt;&gt;&gt;&gt;&gt;&gt;&gt; feat/dang-ky</div>
<p>Reading it: only the hackathon page is unreachable; white on orange is 2.15 while dark on orange is 6.83; from the subfolder only <code>../css/base.css</code> lands inside <code>/clb/</code>; <code>.btn:hover</code> (0,2,0) beats <code>.btn--accent</code> (0,1,0); and Git puts your current branch above <code>=======</code> and the incoming branch below.</p>
<h3>See questions 4, 6 and 8 in the browser</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Open 02-hover.html and hover the button</div><div class="lz-nsub">The orange button turns dark blue and the text becomes hard to read. Press F12 (Mac: Cmd+Option+I), Elements tab, select the button, open <code>:hov</code>, tick <code>:hover</code>: Styles shows the background of <code>.btn--accent</code> struck through.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Open 03-focus-va-nhap.html and press Tab</div><div class="lz-nsub">The first link receives focus with no visible ring; the second one shows a ring. On Mac Safari, Tab may skip links by default, so use Chrome.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Same page, Elements tab</div><div class="lz-nsub">Open <code>#by-inner</code>: there is a real <code>b</code> element inside. Open <code>#by-text</code>: only text.</div></div></div>
</div>
<p>Save as <code>02-hover.html</code> (in VS Code, in the same folder as above); after saving, double-click the file to open it in Chrome. If another browser opens, right-click the file and choose Open with → Google Chrome.</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;Question 4 — accent button on hover&lt;/title&gt;
&lt;style&gt;
  .btn { padding: 8px 24px; border: 0; font: inherit; background: #1d4ed8; color: #ffffff; }
  .btn:hover { background: #1e40af; }
  .btn--accent { background: #f59e0b; color: #1f2937; }
&lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;button class="btn btn--accent" type="button"&gt;Xem sự kiện&lt;/button&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p>Save as <code>03-focus-va-nhap.html</code> (in VS Code, in the same folder as above); after saving, double-click the file to open it in Chrome. If another browser opens, right-click the file and choose Open with → Google Chrome.</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;Questions 6 and 8&lt;/title&gt;
&lt;style&gt;
  .menu a:focus { outline: none; }
&lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;nav class="menu"&gt;&lt;a id="in-menu" href="#a"&gt;Trong menu&lt;/a&gt;&lt;/nav&gt;
&lt;p&gt;&lt;a id="outside" href="#b"&gt;Ngoài menu&lt;/a&gt;&lt;/p&gt;
&lt;p id="by-inner"&gt;&lt;/p&gt;
&lt;p id="by-text"&gt;&lt;/p&gt;
&lt;script&gt;
  const typed = '&lt;b&gt;An&lt;/b&gt;';
  document.querySelector('#by-inner').innerHTML = 'Cảm ơn ' + typed;
  document.querySelector('#by-text').textContent = 'Cảm ơn ' + typed;
&lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p>The block below is what the author of this lesson measured on <code>03-focus-va-nhap.html</code> with a separate script that is not included here: <strong>you do not run any command for it</strong>. Check it yourself with DevTools: press Tab and look for the focus ring (step 2), then open the Elements tab (step 3). In its labels, "khi focus" means when focused, "the con" child elements and "chu hien ra" the visible text.</p>
<div class="out">Cau 6 - in-menu  outline-style khi focus: none
Cau 6 - outside  outline-style khi focus: auto
Cau 8 - by-inner the con: 1 | chu hien ra: Cảm ơn An
Cau 8 - by-text  the con: 0 | chu hien ra: Cảm ơn &lt;b&gt;An&lt;/b&gt;</div>
<div class="callout warn"><p>Honest limit: this is one version of Chrome on one Mac. Question 7 has no script on purpose: whether a comment helps is judged by a person.</p></div>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Do the quiz without opening any lesson and note the questions you miss.</li>
<li>Run <code>node 01-kiem-dap-an.mjs</code> and compare it with your answers.</li>
<li>In 02-hover.html add <code>.btn--accent:hover { background: #d98a06; }</code> after <code>.btn:hover</code> and hover again.</li>
<li>On your own project, press Tab through one page and write down any place where you lose sight of the focus.</li>
</ol><p><strong>Done when:</strong> your Node output matches the lines above, the accent button stays orange on hover, and each missed question has one sentence "I thought …, but actually …".</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">orphan page</span><span class="v">A page that exists but that no link leads to.</span></div>
<div class="kv"><span class="k">contrast ratio</span><span class="v">The brightness ratio between text and background.</span></div>
<div class="kv"><span class="k">relative path</span><span class="v">A path counted from the folder of the current page.</span></div>
<div class="kv"><span class="k">modifier (BEM)</span><span class="v">A variant class such as btn--accent, used together with its base class.</span></div>
<div class="kv"><span class="k">merge conflict</span><span class="v">Two branches changed the same place and a person must decide.</span></div>
<div class="kv"><span class="k">peer review</span><span class="v">Learners grade and comment on each other's work using a rubric.</span></div>
<div class="kv"><span class="k">XSS (cross-site scripting)</span><span class="v">Data from an attacker ends up running as code.</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>A page in your sitemap still needs a real link, and a colour pair needs a measured ratio.</li>
<li>A static site that may be published in a subfolder should use relative paths.</li>
<li>Specificity is compared before order, and every state of a component needs testing.</li>
<li>A clean validator report proves syntax, not usability: press Tab yourself.</li>
<li>Good feedback names the place, suggests a fix and says why; user text goes in through textContent.</li>
</ul>
<p>You met the Git basics in the Web Foundations course: <a href="/courses/web-foundations/learn?lessonSlug=wf-1-3-git">lesson 1.3 — Git</a>. Next step for exam practice: <a href="/exam?course=WED201c">the WED201c exam room</a>.</p>
<a class="link-card" href="https://www.coursera.org/learn/web-design-project" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera — Web Design for Everybody Capstone</span><span class="lc-sub">MOOC 5: the official brief and rubric live here; read them before submitting.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — Element.innerHTML</span><span class="lc-sub">Read the security section to see why user text must not be parsed as HTML.</span></span>
</a>
<a class="link-card" href="https://wave.webaim.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">WAVE — WebAIM</span><span class="lc-sub">Check your capstone pages for accessibility errors.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">WED201c · Chương 5 · Bài 5.6 · Kiểm tra · MOOC 5 – Capstone, buổi 10–12</span>
<h2>Kiểm tra chương 5: website chỉ xong khi bạn kiểm được nó và giải thích được nó</h2>
<p class="lead">Tám câu tình huống về capstone (đồ án cuối chuyên đề): thiết kế (5.2), viết mã (5.3), kiểm và nộp (5.4), cùng một câu từ lab (5.5). Trả lời bằng trí nhớ trước, rồi để Node và Chrome kiểm lại cho bạn.</p>
<p>Câu hỏi nằm ở phần quiz của hệ thống; trang này là chỗ chuẩn bị và soi đáp án. Nó ứng với MOOC 5 (Web Design for Everybody Capstone), buổi 10–12 trên FLM (hệ thống đề cương của trường), CLO5 (chuẩn đầu ra số 5). Bản khớp này dựa trên đề cương, chưa đối chiếu từng video Coursera. Các câu do khoá tự viết, không phải đề thật.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi tìm được trang có tồn tại nhưng không liên kết nào dẫn tới, gọi là trang mồ côi — orphan page (bài 5.2).</li>
<li>Tôi nhớ ngưỡng tương phản WCAG (hướng dẫn trợ năng web) mức AA: 4,5:1 cho chữ thường, 3:1 cho chữ lớn, và tôi đo chứ không đoán (bài 5.2).</li>
<li>Tôi nói được <code>css/…</code>, <code>../css/…</code> và <code>/css/…</code> trỏ đi đâu từ một trang nằm trong thư mục con (bài 5.3).</li>
<li>Tôi so được hai luật CSS bằng specificity (độ đặc hiệu — selector mạnh cỡ nào) trước khi xét thứ tự, và đọc được dấu xung đột của Git (bài 5.3).</li>
<li>Tôi nói được HTML validator (công cụ kiểm cú pháp), CSS validator, WAVE (công cụ soi trợ năng) và bàn phím bắt được gì, và viết được nhận xét chấm chéo (peer review) mà người nhận làm theo được (bài 5.4).</li>
<li>Tôi biết cách đưa chữ người dùng gõ vào trang cho an toàn (lab 5.5).</li>
</ul>
<h3>Mạch chương 5 trong một hình</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bài 5.2</span><span class="lz-t">Thiết kế</span><span class="lz-d">Mục tiêu, sitemap, wireframe, style guide → câu 1, 2</span></div><div class="lz-step"><span class="lz-k">Bài 5.3</span><span class="lz-t">Viết mã</span><span class="lz-d">Thư mục, BEM, phần dùng chung, Git → câu 3, 4, 5</span></div><div class="lz-step"><span class="lz-k">Bài 5.4</span><span class="lz-t">Kiểm và nộp</span><span class="lz-d">Validator, trợ năng, chấm chéo → câu 6, 7</span></div><div class="lz-step"><span class="lz-k">Lab 5.5</span><span class="lz-t">Bảo vệ</span><span class="lz-d">Sửa site dở dang, giải thích từng dòng → câu 8</span></div></div>
<h3>Câu nào sai thì quay lại đâu</h3>
<table><thead><tr><th>Câu</th><th>Chủ đề</th><th>Xem lại</th><th>Dấu hiệu bạn đang nhớ sai</th></tr></thead><tbody>
<tr><td>1</td><td>Sitemap và trang mồ côi</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-2-pha-thiet-ke">Bài 5.2</a></td><td>Bạn nghĩ trang đã vẽ trong sitemap thì tự bấm tới được</td></tr>
<tr><td>2</td><td>Tương phản của một cặp màu</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-2-pha-thiet-ke">Bài 5.2</a></td><td>Bạn tin mắt, hoặc nghĩ cứ phóng chữ to là đạt</td></tr>
<tr><td>3</td><td>Đường dẫn tương đối và từ gốc</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-3-pha-code">Bài 5.3</a></td><td>Bạn hiểu dấu / đầu là "thư mục dự án của tôi"</td></tr>
<tr><td>4</td><td>Biến thể BEM và :hover</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-3-pha-code">Bài 5.3</a></td><td>Bạn nghĩ luật viết sau luôn thắng</td></tr>
<tr><td>5</td><td>Xung đột gộp của Git</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-3-pha-code">Bài 5.3</a></td><td>Bạn không chắc bên nào của ======= là của mình</td></tr>
<tr><td>6</td><td>Thứ validator không thấy</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-4-kiem-sua-nop">Bài 5.4</a></td><td>Bạn đọc "No errors" thành "trang tốt"</td></tr>
<tr><td>7</td><td>Nhận xét chấm chéo hữu ích</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-4-kiem-sua-nop">Bài 5.4</a></td><td>Bạn nghĩ lịch sự và ngắn là đủ</td></tr>
<tr><td>8</td><td>Chữ người dùng nhập vào trang</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-5-lab">Bài 5.5</a></td><td>Bạn dùng innerHTML để hiện chữ người ta gõ</td></tr>
</tbody></table>
<h3>Tự kiểm câu 1–5 bằng Node</h3>
<p>Làm quiz trước, vì phần này lộ đáp án.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — câu dễ sai nhất: "luật viết sau thì thắng" (câu 4).</strong> Thứ tự chỉ phân xử giữa hai luật có độ đặc hiệu <em>bằng nhau</em>. Một class cộng một pseudo-class (lớp giả chỉ trạng thái, như <code>:hover</code>) mạnh hơn một class đơn, dù viết ở đâu. Cách tránh: so độ đặc hiệu trước, thứ tự sau, và thử mọi trạng thái của nút bằng cả chuột lẫn bàn phím.</p></div>
<p>Lưu mã thành <code>01-kiem-dap-an.mjs</code> trong một thư mục trống, mở thư mục đó ở terminal (cửa sổ gõ lệnh) của VS Code rồi chạy <code>node 01-kiem-dap-an.mjs</code> (Mac hay Windows đều được, cần cài Node và Git). Nó tạo một thư mục tạm rồi tự xoá. Nhãn in ra viết không dấu để dễ đọc trên mọi máy.</p>
<pre><code class="language-javascript">// Câu 1–5: để máy tính ra đáp án. Chạy: node 01-kiem-dap-an.mjs (cần có Git)
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

// Câu 1: từ trang chủ đi theo liên kết, trang nào không bao giờ tới được?
const links = {
  '/': ['/su-kien', '/dang-ky'],
  '/su-kien': ['/su-kien/workshop-git'],
  '/su-kien/workshop-git': ['/dang-ky'],
  '/su-kien/hackathon': ['/dang-ky'],
  '/dang-ky': [],
};
const seen = new Set(['/']);
for (const page of seen) for (const next of links[page]) seen.add(next);
console.log('Cau 1 - khong toi duoc:', Object.keys(links).filter((p) =&gt; !seen.has(p)).join(', '));

// Câu 2: tỉ lệ tương phản theo công thức WCAG
const light = (hex) =&gt; [1, 3, 5]
  .map((i) =&gt; parseInt(hex.slice(i, i + 2), 16) / 255)
  .map((c) =&gt; (c &lt;= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  .reduce((sum, c, i) =&gt; sum + c * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) =&gt; ((Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05)).toFixed(2);
console.log('Cau 2 - chu trang tren cam #f59e0b:', ratio('#ffffff', '#f59e0b'));
console.log('Cau 2 - chu toi #1f2937 tren cam  :', ratio('#1f2937', '#f59e0b'));

// Câu 3: trình duyệt ghép đường dẫn thế nào trên GitHub Pages dạng project site
const page = 'https://ten.github.io/clb/su-kien/workshop-git.html';
for (const href of ['/css/base.css', 'css/base.css', '../css/base.css'])
  console.log('Cau 3 -', href.padEnd(16), '-&gt;', new URL(href, page).pathname);

// Câu 4: đếm (class + pseudo-class) của các selector chỉ gồm class
const weight = (selector) =&gt; (selector.match(/[.:][a-z-]+/g) ?? []).length;
for (const s of ['.btn:hover', '.btn--accent', '.btn--accent:hover'])
  console.log('Cau 4 -', s.padEnd(20), &#96;(0,&#36;{weight(s)},0)&#96;);
console.log('Cau 4 - nen xanh #1e40af, chu toi #1f2937:', ratio('#1f2937', '#1e40af'));

// Câu 5: git merge-file gộp ba tệp rời, không cần kho mã, không commit
const dir = mkdtempSync('tam-merge-');
writeFileSync(&#96;&#36;{dir}/ours&#96;, '&lt;nav&gt;Trang chủ | Liên hệ&lt;/nav&gt;&#92;n');
writeFileSync(&#96;&#36;{dir}/base&#96;, '&lt;nav&gt;Trang chủ&lt;/nav&gt;&#92;n');
writeFileSync(&#96;&#36;{dir}/theirs&#96;, '&lt;nav&gt;Trang chủ | Đăng ký&lt;/nav&gt;&#92;n');
const merged = spawnSync('git', ['merge-file', '-p', '-L', 'HEAD', '-L', 'base', '-L', 'feat/dang-ky',
  &#96;&#36;{dir}/ours&#96;, &#96;&#36;{dir}/base&#96;, &#96;&#36;{dir}/theirs&#96;], { encoding: 'utf8' });
console.log('Cau 5 - tep sau khi gop:');
process.stdout.write(merged.stdout);
rmSync(dir, { recursive: true });</code></pre>
<p>Chạy:</p>
<pre><code class="language-bash">node 01-kiem-dap-an.mjs</code></pre>
<div class="out">Cau 1 - khong toi duoc: /su-kien/hackathon
Cau 2 - chu trang tren cam #f59e0b: 2.15
Cau 2 - chu toi #1f2937 tren cam  : 6.83
Cau 3 - /css/base.css    -&gt; /css/base.css
Cau 3 - css/base.css     -&gt; /clb/su-kien/css/base.css
Cau 3 - ../css/base.css  -&gt; /clb/css/base.css
Cau 4 - .btn:hover           (0,2,0)
Cau 4 - .btn--accent         (0,1,0)
Cau 4 - .btn--accent:hover   (0,2,0)
Cau 4 - nen xanh #1e40af, chu toi #1f2937: 1.68
Cau 5 - tep sau khi gop:
&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD
&lt;nav&gt;Trang chủ | Liên hệ&lt;/nav&gt;
=======
&lt;nav&gt;Trang chủ | Đăng ký&lt;/nav&gt;
&gt;&gt;&gt;&gt;&gt;&gt;&gt; feat/dang-ky</div>
<p>Đọc kết quả: chỉ trang hackathon là không tới được; chữ trắng trên cam được 2,15 còn chữ tối trên cam được 6,83; từ thư mục con chỉ <code>../css/base.css</code> rơi đúng vào trong <code>/clb/</code>; <code>.btn:hover</code> (0,2,0) thắng <code>.btn--accent</code> (0,1,0); và Git đặt nhánh bạn đang đứng ở trên <code>=======</code>, nhánh được gộp vào ở dưới.</p>
<h3>Xem câu 4, 6 và 8 trong trình duyệt</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mở 02-hover.html rồi rê chuột lên nút</div><div class="lz-nsub">Nút cam đổi sang xanh đậm và chữ rất khó đọc. Bấm F12 (Mac: Cmd+Option+I), tab Elements, chọn nút, mở <code>:hov</code>, tick <code>:hover</code>: ngăn Styles gạch ngang dòng nền của <code>.btn--accent</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Mở 03-focus-va-nhap.html rồi bấm Tab</div><div class="lz-nsub">Liên kết thứ nhất nhận focus (tiêu điểm bàn phím) mà không có viền; liên kết thứ hai có viền. Safari trên Mac mặc định có thể bỏ qua liên kết khi bấm Tab, nên hãy dùng Chrome.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cùng trang đó, tab Elements</div><div class="lz-nsub">Mở <code>#by-inner</code>: bên trong có một thẻ <code>b</code> thật. Mở <code>#by-text</code>: chỉ có chữ.</div></div></div>
</div>
<p>Lưu thành <code>02-hover.html</code> (bằng VS Code, cùng thư mục ở trên); lưu xong rồi bấm đúp để mở bằng Chrome. Nếu máy mở trình duyệt khác, bấm chuột phải vào tệp, chọn Mở bằng (Open with) → Google Chrome.</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;Câu 4 — nút nhấn khi rê chuột&lt;/title&gt;
&lt;style&gt;
  .btn { padding: 8px 24px; border: 0; font: inherit; background: #1d4ed8; color: #ffffff; }
  .btn:hover { background: #1e40af; }
  .btn--accent { background: #f59e0b; color: #1f2937; }
&lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;button class="btn btn--accent" type="button"&gt;Xem sự kiện&lt;/button&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p>Lưu thành <code>03-focus-va-nhap.html</code> (bằng VS Code, cùng thư mục ở trên); lưu xong rồi bấm đúp để mở bằng Chrome. Nếu máy mở trình duyệt khác, bấm chuột phải vào tệp, chọn Mở bằng (Open with) → Google Chrome.</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;Câu 6 và câu 8&lt;/title&gt;
&lt;style&gt;
  .menu a:focus { outline: none; }
&lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;nav class="menu"&gt;&lt;a id="in-menu" href="#a"&gt;Trong menu&lt;/a&gt;&lt;/nav&gt;
&lt;p&gt;&lt;a id="outside" href="#b"&gt;Ngoài menu&lt;/a&gt;&lt;/p&gt;
&lt;p id="by-inner"&gt;&lt;/p&gt;
&lt;p id="by-text"&gt;&lt;/p&gt;
&lt;script&gt;
  const typed = '&lt;b&gt;An&lt;/b&gt;';
  document.querySelector('#by-inner').innerHTML = 'Cảm ơn ' + typed;
  document.querySelector('#by-text').textContent = 'Cảm ơn ' + typed;
&lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p>Khối dưới đây là kết quả người soạn đã đo trên <code>03-focus-va-nhap.html</code> bằng một script riêng không kèm theo bài: <strong>bạn không chạy lệnh nào cho phần này</strong>. Hãy tự kiểm bằng DevTools: bấm Tab và nhìn viền focus (bước 2), rồi mở tab Elements (bước 3). Trong nhãn, "the con" là thẻ con, "chu hien ra" là chữ hiển thị.</p>
<div class="out">Cau 6 - in-menu  outline-style khi focus: none
Cau 6 - outside  outline-style khi focus: auto
Cau 8 - by-inner the con: 1 | chu hien ra: Cảm ơn An
Cau 8 - by-text  the con: 0 | chu hien ra: Cảm ơn &lt;b&gt;An&lt;/b&gt;</div>
<div class="callout warn"><p>Giới hạn trung thực: đây là số đo của một bản Chrome trên một máy Mac. Câu 7 cố ý không có script: nhận xét có ích hay không là việc người đọc phán.</p></div>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Làm quiz mà không mở bài nào, ghi lại các câu sai.</li>
<li>Chạy <code>node 01-kiem-dap-an.mjs</code> và so với đáp án của bạn.</li>
<li>Trong 02-hover.html, thêm <code>.btn--accent:hover { background: #d98a06; }</code> sau <code>.btn:hover</code> rồi rê chuột lại.</li>
<li>Trên dự án của bạn, bấm Tab đi hết một trang và ghi lại chỗ nào bạn mất dấu focus.</li>
</ol><p><strong>Đạt khi:</strong> output Node của bạn trùng các dòng ở trên, nút nhấn vẫn màu cam khi rê chuột, và mỗi câu sai có một câu "Tôi tưởng …, nhưng thực ra …".</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">orphan page (trang mồ côi)</span><span class="v">Trang có thật nhưng không liên kết nào dẫn tới.</span></div>
<div class="kv"><span class="k">contrast ratio (tỉ lệ tương phản)</span><span class="v">Tỉ số độ sáng giữa chữ và nền.</span></div>
<div class="kv"><span class="k">relative path (đường dẫn tương đối)</span><span class="v">Đường dẫn tính từ thư mục của trang đang mở.</span></div>
<div class="kv"><span class="k">modifier (BEM) (biến thể trong quy ước BEM)</span><span class="v">Class phiên bản khác như btn--accent, đi kèm class gốc.</span></div>
<div class="kv"><span class="k">merge conflict (xung đột gộp)</span><span class="v">Hai nhánh sửa cùng một chỗ, người phải quyết.</span></div>
<div class="kv"><span class="k">peer review (chấm chéo)</span><span class="v">Người học chấm và nhận xét bài nhau theo rubric (bảng tiêu chí).</span></div>
<div class="kv"><span class="k">XSS (cross-site scripting) (chèn mã vào trang)</span><span class="v">Dữ liệu của kẻ xấu bị chạy như mã.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>Trang có trong sitemap vẫn cần liên kết thật, và cặp màu cần một con số đo được.</li>
<li>Site tĩnh có thể được đăng trong thư mục con thì nên dùng đường dẫn tương đối.</li>
<li>Độ đặc hiệu được xét trước thứ tự, và mọi trạng thái của thành phần đều phải thử.</li>
<li>Validator xanh chỉ chứng minh cú pháp, không chứng minh dễ dùng: hãy tự bấm Tab.</li>
<li>Nhận xét tốt chỉ đúng chỗ, gợi ý sửa và nói lý do; chữ người dùng đi vào trang qua textContent.</li>
</ul>
<p>Phần nền Git bạn đã gặp ở khoá Nền tảng Lập trình Web: <a href="/courses/web-foundations/learn?lessonSlug=wf-1-3-git">bài 1.3 — Git</a>. Luyện thi tiếp ở <a href="/exam?course=WED201c">Phòng thi WED201c</a>.</p>
<a class="link-card" href="https://www.coursera.org/learn/web-design-project" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera — Web Design for Everybody Capstone</span><span class="lc-sub">MOOC 5: đề và rubric chính thức nằm ở đây, đọc trước khi nộp.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — Element.innerHTML</span><span class="lc-sub">Đọc phần bảo mật để hiểu vì sao chữ người dùng không được phân tích thành HTML.</span></span>
</a>
<a class="link-card" href="https://wave.webaim.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">WAVE — WebAIM</span><span class="lc-sub">Soi lỗi trợ năng trên các trang capstone của bạn.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "Your club site has the page /su-kien/hackathon. It is drawn in the sitemap and the file exists, but the links are: home → events, register; events → Git workshop; Git workshop → register; hackathon → register. A visitor starting at home never finds the hackathon. What is the right fix?|||Site CLB của bạn có trang /su-kien/hackathon. Trang đã vẽ trong sitemap và tệp đã có, nhưng liên kết hiện tại là: trang chủ → sự kiện, đăng ký; sự kiện → workshop Git; workshop Git → đăng ký; hackathon → đăng ký. Người vào từ trang chủ không bao giờ thấy hackathon. Sửa thế nào cho đúng?",
            "options": [
              "Add the page address to sitemap.xml and wait for search engines|||Thêm địa chỉ trang vào sitemap.xml rồi chờ máy tìm kiếm",
              "Add a link to the hackathon page on the events page|||Thêm trên trang sự kiện một liên kết tới trang hackathon",
              "Add one more link from the hackathon page back to home|||Thêm trên trang hackathon một liên kết quay về trang chủ",
              "Move the hackathon file up to the project root folder|||Chuyển tệp hackathon lên thư mục gốc của dự án"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right. No page links TO the hackathon page, so it is an orphan page; an incoming link from the events page fixes it. C is the tempting one: it adds a link FROM the page, which does not help anyone arrive there. sitemap.xml is a list for search engines, not navigation for people. Review lesson 5.2.|||VI: B đúng. Không trang nào trỏ TỚI hackathon nên nó là trang mồ côi; thêm liên kết đi vào từ trang sự kiện là hết. C hấp dẫn nhất nhưng sai: đó là liên kết đi RA từ trang hackathon, không giúp ai đi tới nó. sitemap.xml là danh sách cho máy tìm kiếm, không phải đường đi cho người dùng. Xem lại bài 5.2."
          },
          {
            "question": "The style guide uses an orange button background #f59e0b with white 16px bold text. The measured contrast ratio is 2.15:1. What should you change?|||Style guide dùng nút nền cam #f59e0b với chữ trắng đậm 16px. Tỉ lệ tương phản đo được là 2,15:1. Nên sửa gì?",
            "options": [
              "Enlarge the text to 24px so that it counts as large text|||Tăng chữ lên 24px để được tính là chữ lớn",
              "Add more padding so the white label has room to stand out|||Tăng padding để chữ trắng có chỗ nổi bật hơn",
              "Keep the orange and use dark text such as #1f2937 instead|||Giữ nền cam, đổi sang chữ tối như #1f2937",
              "Nothing: any ratio above 1:1 means the text is visible enough|||Không cần sửa: tỉ lệ trên 1:1 là chữ đã đủ thấy"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right: dark #1f2937 on that orange measures 6.83:1, above the 4.5:1 required for normal text (WCAG AA). A is tempting because large text has a lower threshold, but it is 3:1 and 2.15:1 still fails. Padding changes space, not contrast. Review lesson 5.2.|||VI: C đúng: chữ tối #1f2937 trên nền cam đó đo được 6,83:1, vượt ngưỡng 4,5:1 của chữ thường (WCAG mức AA). A hấp dẫn vì chữ lớn có ngưỡng thấp hơn, nhưng ngưỡng đó là 3:1 nên 2,15:1 vẫn trượt. Padding đổi khoảng trống chứ không đổi tương phản. Xem lại bài 5.2."
          },
          {
            "question": "The page su-kien/workshop-git.html has <link rel=\"stylesheet\" href=\"/css/base.css\">. The site is published as a GitHub Pages project site at https://ten.github.io/clb/ and base.css is in the css folder of the project root. The page shows no style. Which href is correct?|||Trang su-kien/workshop-git.html có <link rel=\"stylesheet\" href=\"/css/base.css\">. Site đăng bằng GitHub Pages dạng project site ở https://ten.github.io/clb/, còn base.css nằm trong thư mục css ở gốc dự án. Trang mất hết kiểu dáng. href nào đúng?",
            "options": [
              "href=\"../css/base.css\"|||href=\"../css/base.css\"",
              "href=\"css/base.css\"|||href=\"css/base.css\"",
              "href=\"./css/base.css\"|||href=\"./css/base.css\"",
              "href=\"/su-kien/css/base.css\"|||href=\"/su-kien/css/base.css\""
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right: go up one level from su-kien, then into css, giving /clb/css/base.css. The original /css/base.css starts at the domain root and drops /clb/. B and C are the tempting ones: both look inside su-kien/css, which does not exist. Review lesson 5.3.|||VI: A đúng: đi lên một tầng khỏi su-kien rồi vào css, ra /clb/css/base.css. Bản gốc /css/base.css tính từ gốc tên miền nên mất đoạn /clb/. B và C là bẫy hấp dẫn: cả hai tìm trong su-kien/css, thư mục không tồn tại. Xem lại bài 5.3."
          },
          {
            "question": "components.css contains, in this order: .btn { background: #1d4ed8; color: #fff; } then .btn:hover { background: #1e40af; } then .btn--accent { background: #f59e0b; color: #1f2937; }. What happens when the mouse is over <button class=\"btn btn--accent\">?|||components.css có, theo thứ tự: .btn { background: #1d4ed8; color: #fff; } rồi .btn:hover { background: #1e40af; } rồi .btn--accent { background: #f59e0b; color: #1f2937; }. Rê chuột lên <button class=\"btn btn--accent\"> thì sao?",
            "options": [
              "It stays orange, because .btn--accent is written last|||Vẫn màu cam, vì .btn--accent được viết sau cùng",
              "It turns dark blue and the text becomes white|||Nền thành xanh đậm và chữ thành màu trắng",
              "It mixes the two backgrounds into an in-between colour|||Hai màu nền trộn vào nhau thành màu trung gian",
              "It turns dark blue while the text stays dark, hard to read|||Nền thành xanh đậm còn chữ vẫn tối, rất khó đọc"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right: .btn:hover (0,2,0) is more specific than .btn--accent (0,1,0), so it wins the background; it sets no color, so the dark text stays (1.68:1). A is the tempting one, but order only matters at equal specificity. Fix: add .btn--accent:hover after .btn:hover. Review lessons 5.2 and 5.3.|||VI: D đúng: .btn:hover (0,2,0) đặc hiệu hơn .btn--accent (0,1,0) nên giành được nền; nó không đặt color nên chữ vẫn tối (1,68:1). A là bẫy hấp dẫn nhất, nhưng thứ tự chỉ có tác dụng khi độ đặc hiệu bằng nhau. Cách sửa: thêm .btn--accent:hover sau .btn:hover. Xem lại bài 5.2 và 5.3."
          },
          {
            "question": "You are on main and run git merge feat/dang-ky. index.html now shows: <<<<<<< HEAD / <nav>Home | Contact</nav> / ======= / <nav>Home | Register</nav> / >>>>>>> feat/dang-ky. The team wants both items. What do you do?|||Bạn đang ở main và chạy git merge feat/dang-ky. index.html giờ có: <<<<<<< HEAD / <nav>Trang chủ | Liên hệ</nav> / ======= / <nav>Trang chủ | Đăng ký</nav> / >>>>>>> feat/dang-ky. Nhóm muốn giữ cả hai mục. Bạn làm gì?",
            "options": [
              "Delete the lower part only, since the part under HEAD is newer|||Chỉ xoá phần dưới, vì phần dưới HEAD là bản mới hơn",
              "Run git commit right away and Git will join the two lines|||Chạy git commit luôn, Git sẽ tự nối hai dòng lại",
              "Write one line with both items, remove the markers, add, commit|||Viết một dòng đủ hai mục, xoá dấu đánh dấu, add rồi commit",
              "Keep both lines and the markers so teammates can choose later|||Giữ cả hai dòng và dấu đánh dấu để bạn khác chọn sau"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right: edit the file into the result you want, remove all three markers, then git add and git commit. The part between <<<<<<< HEAD and ======= is main (current branch); it is not automatically newer, which is why A is wrong. Git cannot guess, so it will not join the lines for you. Review lesson 5.3.|||VI: C đúng: sửa tệp thành kết quả mong muốn, xoá cả ba dấu đánh dấu, rồi git add và git commit. Phần giữa <<<<<<< HEAD và ======= là của main (nhánh đang đứng); nó không mặc nhiên mới hơn nên A sai. Git không đoán được ý bạn nên không tự nối hai dòng. Xem lại bài 5.3."
          },
          {
            "question": "Before submitting, the W3C HTML and CSS validators report no errors. The CSS has .menu a:focus { outline: none; } and no replacement style. A reviewer says \"I cannot tell where I am\". Which statement is right?|||Trước khi nộp, W3C HTML Validator và CSS Validator đều không báo lỗi. CSS có .menu a:focus { outline: none; } và không có kiểu thay thế. Người chấm ghi \"tôi không biết mình đang đứng ở đâu\". Nhận định nào đúng?",
            "options": [
              "The reviewer is wrong, because both validators passed|||Người chấm sai, vì cả hai validator đã cho qua",
              "Keyboard users lose the focus ring; test with Tab and restore it|||Người dùng bàn phím mất viền focus; thử bằng Tab và khôi phục",
              "The problem is a missing alt text on the menu links|||Lỗi là các liên kết trong menu đang thiếu thuộc tính alt",
              "The rule is invalid CSS, so the browser simply ignores it|||Luật này là CSS sai cú pháp nên trình duyệt bỏ qua"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right: outline: none is valid CSS, so validators accept it, yet it removes the focus indicator. Press Tab to see the problem and give a visible style, for example with :focus-visible. A is the tempting mistake: validators check syntax, not whether the page is usable. alt belongs to images. Review lesson 5.4.|||VI: B đúng: outline: none là CSS hợp lệ nên validator cho qua, nhưng nó xoá dấu hiệu focus. Bấm Tab là thấy lỗi; hãy đặt một kiểu nhìn rõ, ví dụ bằng :focus-visible. A là sai lầm hấp dẫn: validator kiểm cú pháp, không kiểm trang có dùng được không. alt là thuộc tính của ảnh. Xem lại bài 5.4."
          },
          {
            "question": "In the Coursera peer review you open a classmate's contact page and find that the form fields have no visible labels. Which comment is the most useful?|||Khi chấm chéo trên Coursera, bạn mở trang liên hệ của bạn học và thấy các ô nhập không có nhãn nhìn thấy được. Nhận xét nào hữu ích nhất?",
            "options": [
              "\"Nice work overall, but the form could be much better than this.\"|||\"Nhìn chung ổn, nhưng biểu mẫu có thể làm tốt hơn thế này nhiều.\"",
              "\"The form is bad and confusing. You should redo the whole page.\"|||\"Biểu mẫu dở và rối. Bạn nên làm lại toàn bộ trang này.\"",
              "\"I do not like the colours here. I would choose blue instead.\"|||\"Mình không thích màu ở đây. Là mình thì mình chọn màu xanh.\"",
              "\"On the Contact page, add a label above each field so users know what to type.\"|||\"Ở trang Liên hệ, hãy thêm nhãn trên mỗi ô để người dùng biết nhập gì.\""
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right: it says where, what to change and why, so the author can act at once. A sounds polite, which makes it tempting, but names no place and no fix. B is vague criticism and C is personal taste. A specific word of praise would make D even better. Review lesson 5.4.|||VI: D đúng: nói rõ ở đâu, sửa gì và vì sao, nên người nhận làm được ngay. A nghe lịch sự nên hấp dẫn, nhưng không chỉ chỗ và không gợi ý. B chê chung chung, C là sở thích cá nhân. Thêm một lời khen cụ thể thì D còn tốt hơn. Xem lại bài 5.4."
          },
          {
            "question": "A booking page runs result.innerHTML = \"Thanks \" + name; where name comes from an input. A tester types <b>An</b> and \"An\" appears in bold. What is the right fix?|||Trang đặt lịch chạy result.innerHTML = \"Cảm ơn \" + name; với name lấy từ ô nhập. Người kiểm gõ <b>An</b> và thấy chữ \"An\" in đậm. Sửa thế nào cho đúng?",
            "options": [
              "Use result.textContent, and still validate the data on the server|||Dùng result.textContent, và máy chủ vẫn phải kiểm dữ liệu",
              "Keep innerHTML but add maxlength=\"20\" to the name input|||Giữ innerHTML nhưng thêm maxlength=\"20\" cho ô tên",
              "Keep innerHTML and add the required attribute to the input|||Giữ innerHTML và thêm thuộc tính required cho ô nhập",
              "Call event.preventDefault() before writing the message|||Gọi event.preventDefault() trước khi ghi thông báo"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right: textContent treats the value as plain text, so no element is created; browser checks can be bypassed, so the server must check too. The bold text shows typed input is parsed as HTML, which opens the door to XSS. B is tempting but a length limit does not stop parsing. preventDefault only stops the form from submitting and reloading. Review lab 5.5.|||VI: A đúng: textContent coi giá trị là chữ thuần nên không tạo ra thẻ nào; kiểm ở trình duyệt có thể bị đi vòng nên máy chủ vẫn phải kiểm. Chữ in đậm cho thấy dữ liệu gõ vào đang được hiểu là HTML, tức cửa cho XSS. B hấp dẫn nhưng giới hạn độ dài không ngăn việc phân tích thẻ. preventDefault chỉ chặn việc gửi form và tải lại trang. Xem lại lab 5.5."
          }
        ]
      },
    },
  ],
};
