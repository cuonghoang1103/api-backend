import G11_1 from './giang/twc-11-1.mjs';
const REF = '?ref=%2Fcourses%2Ftailwind-css%2Flearn&reflabel=Tailwind%20CSS';
/**
 * Tailwind CSS — Chương 11: Ôn thi.
 * Hai bài: (1) &quot;những gì SỐNG QUA đo lường&quot; — ba cột (đúng bao giờ / chỉ khi đo /
 * sai bao giờ) rút từ mười chương đầu, (2) đề thi cuối — 12 câu, 1080s.
 */

export default {
  title: 'Chapter 11 — What survived measurement, and a final exam|||Chương 11 — Cái sống qua đo lường, và đề thi cuối',
  slug: 'tw-ch11-on-thi',
  description: 'Hai bài. Bài 11.1 sắp mọi phát hiện thành ba cột — luôn đúng, chỉ đúng khi đo, luôn sai — để bạn biết chỗ nào tin, chỗ nào phải kiểm lại. Bài 11.2 là đề thi cuối, 12 câu, 1080s.',
  sortOrder: 12,
  lessons: [
    /* ─────────────────────────── 11.1 ─────────────────────────── */
    {
      title: '11.1 — What survived measurement|||11.1 — Cái SỐNG QUA đo lường',
      slug: 'tw-11-1-song-qua',
      type: 'VIDEO',
      description: 'Ba cột. Cột A: những gì luôn đúng, không cần đo lại. Cột B: những gì chỉ đúng khi bạn đo — số của kho khác sẽ khác. Cột C: những gì trực giác nói, nhưng đo cho ra sai.',
      content: `
${G11_1}
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.1</span>
<h2>What survived measurement</h2>
<p class="lead">Ten chapters generated numbers. Some of them are properties of Tailwind and hold in any project. Some of them are properties of <em>this</em> codebase and would change in yours. And some were things I believed at the start of the course that measuring proved wrong. This lesson sorts everything into those three columns, so the next reader knows which is which.</p>

<h3>Column A — ALWAYS TRUE (no re-measurement needed)</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-lname">Tailwind is a CSS generator</span><span class="lz-lnote">It SCANS your source, emits CSS for the classes it finds, and emits nothing for the ones it does not. Lesson 0.1. As firm as a law of physics — every strange behaviour follows from it</span></div>
<div class="lz-layer"><span class="lz-lname">Tailwind sorts utilities as STRINGS, not as NUMBERS</span><span class="lz-lnote">Lesson 3.1 measured this with CLI 3.4.14. <code>mt-8</code> comes last in <code>{mt-1, mt-10, mt-12, ..., mt-8}</code>, and therefore wins. This is the mechanism, not a bug. Tailwind 3 only: Tailwind 4 sorts them as numbers, so <code>mt-32</code> comes last</span></div>
<div class="lz-layer"><span class="lz-lname">Layers do NOT change specificity</span><span class="lz-lnote">Lesson 10.4 · MDN. In Tailwind 3 <code>@layer</code> only decides when specificity TIES: 98.6% of the <code>.rich-content</code> selectors in this repo out-specify the utilities, and no layer changes that. In Tailwind 4 layers are real and are compared BEFORE specificity</span></div>
<div class="lz-layer"><span class="lz-lname">Tailwind 3 STRIPS <code>@layer</code> from the output</span><span class="lz-lnote">Lesson 7.1 · grepping out.css returns 0 <code>@layer</code>. It is a build-time RELOCATION directive, NOT a CSS cascade layer. Saying &quot;layer&quot; in the CSS sense in a Tailwind 3 context is wrong</span></div>
<div class="lz-layer"><span class="lz-lname">CSS variables INHERIT; utilities do not</span><span class="lz-lnote">Lesson 6.1 · MDN. Setting <code>--text-primary</code> on a parent makes it READABLE by every descendant, at any depth. This is where CSS variables beat utilities OUTRIGHT — it is not a matter of style preference</span></div>
<div class="lz-layer"><span class="lz-lname"><code>@apply</code> does NOT reduce CSS size</span><span class="lz-lnote">Lesson 4.2 · verified with a real build. It COPIES the declarations into your rule — 0% deduplication. This repo has 0 uses of <code>@apply</code> in globals.css. Hard evidence that the right tool was chosen</span></div>
</div>

<h3>Column B — ONLY TRUE ONCE MEASURED (your numbers will differ)</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-lname">3,683 unique classes / 26,343 uses / 793 .tsx files</span><span class="lz-lnote">All the &quot;repo scale&quot; figures from the Section A measurement. Another repo gives other numbers — lower for a small SPA, higher for a component-heavy dashboard</span></div>
<div class="lz-layer"><span class="lz-lname">371,550 B / 45,242 B gzipped / 3,664 rules</span><span class="lz-lnote">Lesson 8.1. These three scale WITH the utilities you use. Measure again; lesson 8.1's explanation holds whatever the numbers say. If you land under 100 KB gzipped, lesson 8.5's conclusion (stop after step 2) still stands</span></div>
<div class="lz-layer"><span class="lz-lname">91 dead alpha classes / 76 uses of bg-bg-elevated / 465 with no rule at all</span><span class="lz-lnote">Lessons 6.2 and 9.3. These are defects of THIS REPO, not of Tailwind. Measure with lesson 9.3's script on your own repo. The three cause groups (A/B/C) will most likely hold; the numbers will not</span></div>
<div class="lz-layer"><span class="lz-lname"><code>--text-muted</code> = <code>#8a8d91</code> identical across both themes</span><span class="lz-lnote">Lesson 9.1 · a tuning error specific to this repo. Your palette differs — but a text token holding the SAME hex across both themes is always suspicious and always worth checking with a contrast ratio</span></div>
<div class="lz-layer"><span class="lz-lname">76.3% of dynamic strings bypass twMerge</span><span class="lz-lnote">Lessons 3.4 and 10.5. The figure depends on the repo's age and when shadcn-ui was adopted. The underlying pattern (3 AI habits) holds in every repo</span></div>
</div>

<h3>Column C — ALWAYS FALSE (intuition says one thing, measurement another)</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-lname">INTUITION: &quot;the class written last wins&quot;</span><span class="lz-lnote">FALSE. Lesson 3.2. <code>text-red-500 text-blue-500</code> → <code>text-red-500</code> wins because <code>b</code> sorts before <code>r</code> as a string. The one written FIRST wins</span></div>
<div class="lz-layer"><span class="lz-lname">INTUITION: &quot;the larger number wins&quot;</span><span class="lz-lnote">FALSE. Lesson 3.1. <code>mt-32</code> does NOT beat <code>mt-8</code> in a chain of 11 classes; <code>mt-8</code> wins because &quot;8&quot; sorts last</span></div>
<div class="lz-layer"><span class="lz-lname">INTUITION: &quot;<code>@layer utilities</code> guarantees a utility overrides&quot;</span><span class="lz-lnote">FALSE. Lesson 10.4. Layers only matter on a tie; a higher-specificity rival wins regardless of layer</span></div>
<div class="lz-layer"><span class="lz-lname">INTUITION: &quot;<code>@apply</code> reduces duplicated code&quot;</span><span class="lz-lnote">FALSE. Lesson 4.2 · the measurement shows <code>@apply</code> COPIES declarations and never dedupes. The right approach is a React component with raw utilities</span></div>
<div class="lz-layer"><span class="lz-lname">INTUITION: &quot;Tailwind does NOT respect prefers-reduced-motion&quot;</span><span class="lz-lnote">I GOT THIS WRONG. Lesson 9.5. My element-level measurement (grepping <code>motion-reduce:</code>) reported 10 uses. The truth: the repo suppresses centrally in 9 CSS @media blocks, covering all 7 ambient animations declared in the config. A later audit from the other side found 18 infinite CSS animations with no block. Start from what runs, not from what is blocked</span></div>
<div class="lz-layer"><span class="lz-lname">INTUITION: &quot;<code>outline-none</code> is always a bug&quot;</span><span class="lz-lnote">FALSE. Lesson 9.4. 86% of its uses DO draw a replacement focus ring matching the palette — which is the correct way to get good keyboard UX. Only 14% (72 places) are genuine bugs, most of them on input fields</span></div>
</div>

<h3>Three measurements I GOT WRONG — retold so they do not recur</h3>
<div class="lz-map">
<div class="lz-stage lz-badge">
<span class="lz-node"><span class="lz-ntitle">lesson 7.1 · layer line offsets</span><span class="lz-nsub">4,143 lines instead of 219</span></span>
<span class="lz-nbody">I took the distance between consecutive <code>@layer</code> markers and assumed the final layer ran to the end of the file. Off by a factor of 18.9. <strong>Lesson:</strong> measuring a nested structure means MATCHING BRACES, not counting lines.</span>
</div>
<div class="lz-stage lz-badge">
<span class="lz-node"><span class="lz-ntitle">lesson 2.4 · the dark: grep returned 0</span><span class="lz-nsub">baseline 786</span></span>
<span class="lz-nbody"><code>grep -o 'dark:[a-z0-9/\\[\\]#.-]*'</code> — the <code>[</code> <code>]</code> escape inside a character class broke the class and matched nothing. The baseline of 786 exposed it immediately. <strong>Lesson:</strong> a measurement returning 0 must be checked against a baseline BEFORE you believe it.</span>
</div>
<div class="lz-stage lz-badge">
<span class="lz-node"><span class="lz-ntitle">lesson 9.5 · the motion-reduce grep</span><span class="lz-nsub">10 hits, concluding &quot;not suppressed&quot;</span></span>
<span class="lz-nbody">Grep <code>motion-reduce:</code> across .tsx, assuming the guard lived in a utility. The truth: the repo suppresses CENTRALLY in CSS. <strong>Lesson:</strong> ask yourself &quot;what other form could the guard take?&quot; BEFORE declaring something broken.</span>
</div>
</div>

<div class="callout ok">
<p><strong>Why those three errors were NOT removed.</strong> Keeping them in the course is deliberate — each is a common measurement trap, and learning how the stumble happens is learning not to stumble again. This three-column table exists so every claim in the course carries a provenance note: A = a law, B = this repo, C = intuition that lost to measurement.</p>
</div>

<h3>How to use this table on YOUR repo</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Column A applies directly</span><span class="lz-d">No measurement needed. As long as Tailwind 3 is the tool in use, every line in column A holds for your repo.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Column B needs re-measuring</span><span class="lz-d">Run the scripts from the corresponding lessons on your own repo: section A (counting scale), lesson 8.1 (build and weigh), lesson 9.3 (audit classes with no rule), lesson 9.1 (palette contrast). Your numbers will differ; your conclusions may or may not.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Column C is the checklist for when you are unsure</span><span class="lz-d">Whenever you write a mental model of Tailwind into a PR description, check it against column C. If it matches a line there, measure again; do not ship a PR resting on intuition that has already been disproved.</span></div>
</div>

<div class="pitfall">
<p><strong>Trap — treating this course as a &quot;licence&quot; to stop measuring.</strong> This repo's numbers are not your numbers. Column A transfers; column B does NOT. If you read lesson 9.1 and conclude your palette also has 3 AA failures, you have missed the spirit of the course. Run the measurement on your own repo; that is the entire point.</p>
</div>

<div class="callout">
<p><strong>One sentence.</strong> The six items in column A are Tailwind laws that apply to any repo; the five in column B are this repo's measurements, which you must re-run on yours; the six in column C are intuitions that lost to measurement — including three false alarms of my own, kept as lessons — and the three columns give you three different ways in when you meet a new Tailwind question.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Column A — always true</span><span class="v">Six Tailwind 3 laws that hold in any repo; string sort and layers change in Tailwind 4 (generation, string sort, layers, inheritance, <code>@apply</code>).</span></div>
  <div class="kv"><span class="k">Column B — only once measured</span><span class="v">Five numbers that are properties of THIS repo — re-run the scripts on yours.</span></div>
  <div class="kv"><span class="k">Column C — always false</span><span class="v">Six intuitions measurement disproved (last-written wins, larger wins, <code>@layer</code> guarantees override...).</span></div>
  <div class="kv"><span class="k">Provenance note</span><span class="v">Every course claim is tagged A/B/C so you know whether to trust it or re-measure.</span></div>
  <div class="kv"><span class="k">Three false alarms</span><span class="v">Measurement mistakes kept on purpose (line-offset, broken grep returning 0, motion-reduce) as lessons.</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>Sort every finding into three columns: A = Tailwind law, B = this repo's number, C = intuition that lost.</li><li>Column A transfers to your repo directly; column B must be re-measured on yours.</li><li>Column C is a checklist — if a mental model in a PR matches a line there, measure again before shipping.</li><li>Three measurement errors are kept as lessons: match braces not lines, check a 0 against a baseline, ask what other form a guard could take.</li></ul>

<h3>Sources</h3>
<div class="link-card"><span class="lc-ico">📄</span><span class="lc-body"><span class="lc-title">Tailwind CSS documentation</span><span class="lc-sub">tailwindcss.com/docs — the main source for every statement in column A. Read &quot;Core concepts&quot; first, the rest when you need it.</span></span></div>
<div class="link-card"><span class="lc-ico">📄</span><span class="lc-body"><span class="lc-title">Chrome DevTools — Rendering pane</span><span class="lc-sub">developer.chrome.com/docs/devtools/rendering — the tool to emulate <code>prefers-reduced-motion</code>, <code>prefers-color-scheme</code>, and other modes — it lets you check column B (palette, motion) on your repository without changing the operating system.</span></span></div>
<div class="link-card"><span class="lc-ico">📄</span><span class="lc-body"><span class="lc-title">github.com/dcastil/tailwind-merge</span><span class="lc-sub">Read the README once. Six chapters of this course rest on understanding why it exists.</span></span></div>
<div class="link-card codelab"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Track Tailwind CSS — Code Lab</span><span class="lc-sub">/code-lab/tracks/tailwind-css${REF} — nine practice challenges that apply the Chapter 10 decision tree to each measurement in Column B.</span></span></div>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.1</span>
<h2>Cái SỐNG QUA đo lường</h2>
<p class="lead">Mười chương đã tạo ra các con số. Một số là thuộc tính của Tailwind và đúng ở mọi dự án. Một số là thuộc tính của <em>kho này</em> và sẽ khác ở kho của bạn. Và một số là những gì tôi tin từ đầu khoá học mà đo lường chứng minh sai. Bài này sắp mọi thứ vào ba cột đó, để người đọc sau biết cái nào là cái nào.</p>

<h3>Cột A — LUÔN ĐÚNG (không cần đo lại)</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-lname">Tailwind là một trình sinh CSS</span><span class="lz-lnote">Nó QUÉT mã nguồn, phát ra CSS cho các lớp tìm thấy, và không phát ra cho các lớp không thấy. Bài 0.1. Cứng như một quy luật vật lý — mọi hành vi lạ đều suy ra từ đây</span></div>
<div class="lz-layer"><span class="lz-lname">Tailwind sắp utility theo CHUỖI ký tự, không theo SỐ</span><span class="lz-lnote">Bài 3.1 đo bằng CLI 3.4.14. <code>mt-8</code> đứng cuối trong <code>{mt-1, mt-10, mt-12, ..., mt-8}</code>, do đó thắng. Đây là cơ chế, không phải bug. Chỉ đúng với Tailwind 3: Tailwind 4 sắp theo số, nên <code>mt-32</code> mới đứng cuối</span></div>
<div class="lz-layer"><span class="lz-lname">Layer KHÔNG thay đổi độ đặc hiệu</span><span class="lz-lnote">Bài 10.4 · MDN. Ở Tailwind 3 <code>@layer</code> chỉ quyết định khi độ đặc hiệu HOÀ: 98,6% selector <code>.rich-content</code> ở kho này vượt utility, layer không đổi được điều đó. Ở Tailwind 4 layer là thật và được so TRƯỚC độ đặc hiệu</span></div>
<div class="lz-layer"><span class="lz-lname">Tailwind 3 XOÁ <code>@layer</code> khỏi đầu ra</span><span class="lz-lnote">Bài 7.1 · grep out.css cho 0 <code>@layer</code>. Nó là chỉ thị DI DỜI lúc dựng, KHÔNG phải cascade layer của CSS. Nói &quot;layer&quot; ở nghĩa CSS trong bối cảnh Tailwind 3 là sai</span></div>
<div class="lz-layer"><span class="lz-lname">CSS variable KẾ THỪA, utility không</span><span class="lz-lnote">Bài 6.1 · MDN. Đặt <code>--text-primary</code> trên một cha là mọi con cháu ĐỌC được, ở bất kỳ độ sâu. Đây là chỗ CSS variable thắng utility DỨT KHOÁT, không phải một lựa chọn phong cách</span></div>
<div class="lz-layer"><span class="lz-lname"><code>@apply</code> KHÔNG giảm kích thước CSS</span><span class="lz-lnote">Bài 4.2 · kiểm bằng build thật. Nó CHÉP các declaration vào rule của bạn — 0% deduplication. Kho này có 0 lượt <code>@apply</code> trong globals.css. Bằng chứng cứng rằng công cụ đúng</span></div>
</div>

<h3>Cột B — CHỈ ĐÚNG KHI ĐO (số của bạn sẽ khác)</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-lname">3.683 lớp duy nhất / 26.343 lượt / 793 file .tsx</span><span class="lz-lnote">Mọi &quot;quy mô repo&quot; ở phép đo Mục A. Kho khác cho số khác — thấp hơn cho một app SPA nhỏ, cao hơn cho một dashboard nhiều component</span></div>
<div class="lz-layer"><span class="lz-lname">371.550 B / 45.242 B gzip / 3.664 quy tắc</span><span class="lz-lnote">Bài 8.1. Ba con số này TỈ LỆ với utility bạn dùng. Đo lại; giải thích trong bài 8.1 vẫn đúng bất kể số ra sao. Nếu &lt; 100 KB gzip thì kết luận của bài 8.5 (dừng sau bước 2) vẫn giữ nguyên</span></div>
<div class="lz-layer"><span class="lz-lname">91 lớp alpha chết / 76 lượt bg-bg-elevated / 465 tổng không có rule</span><span class="lz-lnote">Bài 6.2 và 9.3. Đây là khiếm khuyết của KHO NÀY, không phải của Tailwind. Đo bằng script ở bài 9.3 trên kho của bạn. Ba nhóm nguyên nhân (A/B/C) khả năng cao đúng, con số khác nhau</span></div>
<div class="lz-layer"><span class="lz-lname"><code>--text-muted</code> = <code>#8a8d91</code> giữ nguyên hai theme</span><span class="lz-lnote">Bài 9.1 · lỗi tinh chỉnh cụ thể của kho này. Bảng màu của bạn khác — nhưng token chữ giữ CÙNG hex cho hai theme thì luôn đáng ngờ, luôn nên kiểm bằng contrast ratio</span></div>
<div class="lz-layer"><span class="lz-lname">76,3% chuỗi động không qua twMerge</span><span class="lz-lnote">Bài 3.4 và 10.5. Số phụ thuộc vào tuổi kho và thời điểm shadcn-ui được adopt. Pattern chung (3 thói quen AI) đúng ở mọi kho</span></div>
</div>

<h3>Cột C — LUÔN SAI (trực giác nói, đo cho ra khác)</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-lname">TRỰC GIÁC: &quot;lớp viết cuối thắng&quot;</span><span class="lz-lnote">SAI. Bài 3.2. <code>text-red-500 text-blue-500</code> → <code>text-red-500</code> thắng vì <code>b</code> đứng trước <code>r</code> theo chuỗi. Cái viết ĐẦU thắng</span></div>
<div class="lz-layer"><span class="lz-lname">TRỰC GIÁC: &quot;số lớn hơn thắng&quot;</span><span class="lz-lnote">SAI. Bài 3.1. <code>mt-32</code> KHÔNG thắng <code>mt-8</code> trong chuỗi 11 lớp; <code>mt-8</code> thắng vì &quot;8&quot; đứng cuối alphabet</span></div>
<div class="lz-layer"><span class="lz-lname">TRỰC GIÁC: &quot;<code>@layer utilities</code> bảo đảm utility đè&quot;</span><span class="lz-lnote">SAI. Bài 10.4. Chỉ hoà mới cần layer; đối thủ specificity cao hơn thắng bất kể layer</span></div>
<div class="lz-layer"><span class="lz-lname">TRỰC GIÁC: &quot;<code>@apply</code> giảm code trùng lặp&quot;</span><span class="lz-lnote">SAI. Bài 4.2 · đo cho ra: <code>@apply</code> CHÉP declaration, không dedup. Cách đúng là dùng React component với utility raw</span></div>
<div class="lz-layer"><span class="lz-lname">TRỰC GIÁC: &quot;Tailwind KHÔNG tôn trọng prefers-reduced-motion&quot;</span><span class="lz-lnote">TÔI ĐÃ NÓI SAI. Bài 9.5. Phép đo cấp-phần-tử của tôi (grep <code>motion-reduce:</code>) chỉ ra 10 lượt. Sự thật: kho chặn tập trung ở 9 khối CSS @media, phủ đủ 7 animation ambient khai trong config. Lần soát sau đi từ phía ngược lại thấy 18 hoạt ảnh CSS vô hạn không có khối chặn. Hãy bắt đầu từ cái đang chạy</span></div>
<div class="lz-layer"><span class="lz-lname">TRỰC GIÁC: &quot;<code>outline-none</code> luôn là bug&quot;</span><span class="lz-lnote">SAI. Bài 9.4. 86% chỗ dùng nó CÓ vẽ lại vòng focus khớp bảng màu — đó là cách đúng để có UX bàn phím đẹp. Chỉ 14% (72 chỗ) là bug thật, phần lớn ở các ô nhập</span></div>
</div>

<h3>Ba phép đo TÔI đã LÀM SAI — kể lại để không tái</h3>
<div class="lz-map">
<div class="lz-stage lz-badge">
<span class="lz-node"><span class="lz-ntitle">bài 7.1 · line-offset layer</span><span class="lz-nsub">4.143 dòng thay vì 219</span></span>
<span class="lz-nbody">Lấy khoảng cách giữa các <code>@layer</code> liên tiếp, giả định layer cuối kéo đến hết file. Sai 18,9 lần. <strong>Bài học:</strong> đo cấu trúc lồng nhau thì phải KHỚP NGOẶC, không đếm dòng.</span>
</div>
<div class="lz-stage lz-badge">
<span class="lz-node"><span class="lz-ntitle">bài 2.4 · dark: grep trả 0</span><span class="lz-nsub">baseline 786</span></span>
<span class="lz-nbody"><code>grep -o 'dark:[a-z0-9/\\[\\]#.-]*'</code> — dấu <code>[</code> <code>]</code> thoát bên trong lớp ký tự làm lớp ký tự vỡ, khớp rỗng. Baseline 786 lộ ngay là sai. <strong>Bài học:</strong> phép đo trả 0 phải đối chiếu với baseline TRƯỚC khi tin.</span>
</div>
<div class="lz-stage lz-badge">
<span class="lz-node"><span class="lz-ntitle">bài 9.5 · motion-reduce grep</span><span class="lz-nsub">10 hits, kết luận &quot;không chặn&quot;</span></span>
<span class="lz-nbody">Grep <code>motion-reduce:</code> trên .tsx, giả định lưới chắn nằm ở utility. Sự thật: kho chọn chặn TẬP TRUNG ở CSS. <strong>Bài học:</strong> tự hỏi &quot;còn cách khác nào lưới chắn có thể tồn tại&quot; TRƯỚC khi công bố hỏng.</span>
</div>
</div>

<div class="callout ok">
<p><strong>Vì sao ba lỗi ấy KHÔNG bị bỏ.</strong> Giữ chúng trong khoá học là cố ý — mỗi cái là một cạm bẫy đo lường phổ biến, và học cách vấp là học cách không vấp nữa. Bảng ba cột này tồn tại để mọi phát biểu trong khoá đều có ghi chú xuất xứ: A = quy luật, B = kho này, C = trực giác thua đo lường.</p>
</div>

<h3>Cách dùng bảng này ở kho CỦA BẠN</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Cột A áp thẳng</span><span class="lz-d">Không cần đo. Nếu Tailwind 3 vẫn là công cụ đang dùng, mọi câu trong cột A đúng cho kho của bạn.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Cột B cần đo lại</span><span class="lz-d">Chạy các script ở các bài tương ứng trên kho của bạn: mục A (đếm quy mô), bài 8.1 (build và cân), bài 9.3 (audit lớp không rule), bài 9.1 (contrast bảng màu). Con số của bạn khác; kết luận có thể giống hoặc khác.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Cột C là danh sách kiểm khi hoài nghi</span><span class="lz-d">Mỗi khi bạn viết một mô hình tinh thần về Tailwind vào PR description, đối chiếu với cột C. Nếu nó khớp một dòng ở đó, đo lại; đừng gửi PR dựa trên trực giác đã được chứng minh sai.</span></div>
</div>

<div class="pitfall">
<p><strong>Bẫy — coi khoá học là một &quot;giấy phép&quot; không cần đo nữa.</strong> Con số của kho này khác con số của bạn. Cột A áp thẳng; cột B thì KHÔNG. Nếu bạn đọc bài 9.1 và tin bảng màu của bạn cũng có 3 chỗ trượt AA thì bạn đã bỏ qua tinh thần của khoá học. Chạy phép đo trên kho bạn; đó là cả điểm.</p>
</div>

<div class="callout">
<p><strong>Một câu.</strong> Sáu điều trong cột A là quy luật của Tailwind áp cho mọi kho; năm điều trong cột B là phép đo của kho này mà bạn phải chạy lại trên kho của bạn; sáu điều trong cột C là trực giác thua đo lường — bao gồm ba báo động sai của chính tôi được giữ lại làm bài học — và cách dùng ba cột là ba lối vào khác nhau khi tiếp cận một câu hỏi Tailwind mới.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Column A — luôn đúng</span><span class="v">Sáu quy luật Tailwind 3 áp cho mọi kho; phép sắp chuỗi và layer đổi ở Tailwind 4 (sinh CSS, sắp chuỗi, layer, kế thừa, <code>@apply</code>).</span></div>
  <div class="kv"><span class="k">Column B — chỉ đúng khi đo</span><span class="v">Năm con số là thuộc tính của KHO NÀY — chạy lại script trên kho của bạn.</span></div>
  <div class="kv"><span class="k">Column C — luôn sai</span><span class="v">Sáu trực giác bị đo lường bác (viết cuối thắng, số lớn thắng, <code>@layer</code> bảo đảm đè...).</span></div>
  <div class="kv"><span class="k">Ghi chú xuất xứ</span><span class="v">Mọi phát biểu trong khoá gắn nhãn A/B/C để bạn biết nên tin hay đo lại.</span></div>
  <div class="kv"><span class="k">Ba báo động sai</span><span class="v">Ba lỗi đo giữ lại cố ý (line-offset, grep hỏng trả 0, motion-reduce) làm bài học.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>Sắp mọi phát hiện vào ba cột: A = quy luật Tailwind, B = con số của kho này, C = trực giác thua.</li><li>Cột A áp thẳng vào kho của bạn; cột B phải đo lại trên kho của bạn.</li><li>Cột C là danh sách kiểm — nếu một mô hình tinh thần trong PR khớp một dòng ở đó, đo lại trước khi gửi.</li><li>Ba lỗi đo được giữ làm bài học: khớp ngoặc chứ không đếm dòng, đối chiếu số 0 với baseline, tự hỏi lưới chắn còn hình thức nào khác.</li></ul>

<h3>Nguồn</h3>
<div class="link-card"><span class="lc-ico">📄</span><span class="lc-body"><span class="lc-title">Tài liệu Tailwind CSS</span><span class="lc-sub">tailwindcss.com/docs — nguồn chính cho mọi câu ở cột A. Đọc &quot;Core concepts&quot; trước, phần khác đọc khi cần.</span></span></div>
<div class="link-card"><span class="lc-ico">📄</span><span class="lc-body"><span class="lc-title">Chrome DevTools — Rendering pane</span><span class="lc-sub">developer.chrome.com/docs/devtools/rendering — công cụ để giả lập <code>prefers-reduced-motion</code>, <code>prefers-color-scheme</code>, và các mode khác — kiểm được cột B (bảng màu, chuyển động) trên kho của bạn mà không cần thay đổi hệ điều hành.</span></span></div>
<div class="link-card"><span class="lc-ico">📄</span><span class="lc-body"><span class="lc-title">github.com/dcastil/tailwind-merge</span><span class="lc-sub">Đọc README một lần. Sáu chương của khoá này dựa trên hiểu tại sao nó tồn tại.</span></span></div>
<div class="link-card codelab"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Track Tailwind CSS — Code Lab</span><span class="lc-sub">/code-lab/tracks/tailwind-css${REF} — chín thử thách thực hành áp cây quyết định của Chương 10 vào từng phép đo của Cột B.</span></span></div>
</div>
`,
    },

    /* ─────────────────────────── 11.2 ─────────────────────────── */
    {
      title: '11.2 — Final exam|||11.2 — Đề thi cuối',
      slug: 'tw-11-2-de-thi',
      type: 'QUIZ',
      description: 'Mười hai câu, mười tám phút. Rút từ mười chương đầu — sáu câu về cơ chế (cột A), bốn câu về đo lường (cột B), hai câu về trực giác thua đo lường (cột C).',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Final exam</span>
<h2>Twelve questions, eighteen minutes</h2>
<p class="lead">The final exam draws on the first ten chapters in the proportions of columns A / B / C. No question is a repeat; every one turns on a real decision you will face working with Tailwind.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-lname">6 mechanism questions (column A)</span><span class="lz-lnote">Tailwind laws that apply to any repo — CSS generation, string sorting, layers, alpha-value, Q ordering</span></div>
<div class="lz-layer"><span class="lz-lname">4 measurement questions (column B)</span><span class="lz-lnote">the measurements you will run on your own repo — size, contrast, dead classes, twMerge coverage</span></div>
<div class="lz-layer"><span class="lz-lname">2 intuition-loses questions (column C)</span><span class="lz-lnote">the places where familiar CSS intuition betrays you in Tailwind — read the DevTools result instead of guessing</span></div>
</div>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Đề thi cuối</span>
<h2>Mười hai câu, mười tám phút</h2>
<p class="lead">Đề thi cuối rút từ mười chương đầu theo tỉ lệ cột A / B / C. Không câu nào là câu lặp; mọi câu đều xoay quanh một quyết định thật bạn sẽ gặp khi làm việc với Tailwind.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-lname">6 câu cơ chế (cột A)</span><span class="lz-lnote">quy luật Tailwind áp cho mọi kho — sinh CSS, sắp chuỗi, layer, alpha-value, thứ tự Q</span></div>
<div class="lz-layer"><span class="lz-lname">4 câu đo lường (cột B)</span><span class="lz-lnote">các phép đo bạn sẽ chạy trên kho của mình — kích thước, contrast, dead classes, twMerge coverage</span></div>
<div class="lz-layer"><span class="lz-lname">2 câu trực giác thua đo (cột C)</span><span class="lz-lnote">những chỗ trực giác CSS quen thuộc phản bội bạn trong Tailwind — đọc kết quả DevTools thay vì đoán</span></div>
</div>
</div>
`,
      quiz: {
        timeLimitSeconds: 1080,
        questions: [
          {
            question: 'You add a Tailwind class to a component but it does not apply. What is the first thing to check?|||Bạn thêm một lớp Tailwind vào một component nhưng nó không áp. Kiểm gì TRƯỚC?',
            options: [
              'Check for the rule in the built CSS|||Tìm quy tắc trong CSS đã build',
              'Check whether !important fixes the conflict|||Xem !important có giải quyết xung đột không',
              'Check the dev server cache|||Kiểm tra cache của dev server',
              'Check the installed Tailwind version|||Kiểm tra phiên bản Tailwind đã cài',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'In the Tailwind 3 build from the lesson, which utility wins for mt-8 mt-32 and why?|||Trong bản build Tailwind 3 của bài, lớp nào thắng trong mt-8 mt-32 và vì sao?',
            options: [
              '`mt-8` sorts later as a string|||`mt-8` đứng sau khi so chuỗi',
              '`mt-32` has the larger value|||`mt-32` có giá trị lớn hơn',
              '`mt-32` appears last in HTML|||`mt-32` đứng cuối trong HTML',
              '`mt-8` has the smaller value|||`mt-8` có giá trị nhỏ hơn',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'Where does `@layer components` live in the built Tailwind 3 CSS?|||`@layer components` nằm ở đâu trong CSS Tailwind 3 đã dựng?',
            options: [
              'It disappears during compilation|||Chỉ thị biến mất khi biên dịch',
              'It sits between base and utilities|||Chỉ thị nằm giữa base và utilities',
              'It wraps the component rules|||Chỉ thị bao quanh quy tắc component',
              'It becomes a comment at the top|||Chỉ thị thành chú thích đầu tệp',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'In Tailwind 3, colors.text.muted is var(--text-muted). What happens to text-text-muted/70?|||Trong Tailwind 3, colors.text.muted là var(--text-muted). Lớp text-text-muted/70 cho kết quả gì?',
            options: [
              'The compiler emits no matching rule|||Trình biên dịch không sinh quy tắc tương ứng',
              'The compiler emits a 70% opacity rule|||Trình biên dịch sinh quy tắc độ mờ 70%',
              'The compiler reports an invalid token|||Trình biên dịch báo token không hợp lệ',
              'The compiler emits a 30% opacity rule|||Trình biên dịch sinh quy tắc độ mờ 30%',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'In Tailwind 3, a normal 0,2,1 rule in @layer components conflicts with a normal 0,1,0 utility. Which wins and why?|||Trong Tailwind 3, quy tắc thường 0,2,1 trong @layer components xung đột với lớp tiện ích thường 0,1,0. Quy tắc nào thắng và vì sao?',
            options: [
              'The 0,2,1 rule has higher specificity|||Quy tắc 0,2,1 có specificity cao hơn',
              'The utility comes later in the output|||Lớp tiện ích xuất hiện sau trong đầu ra',
              'The rules cancel each other out|||Hai quy tắc triệt tiêu nhau',
              'The utility has priority by layer|||Lớp tiện ích được ưu tiên theo layer',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'Why can descendants read --text-primary set on a container without extra selectors?|||Vì sao phần tử con đọc được --text-primary đặt trên khối chứa mà không cần thêm selector?',
            options: [
              'Custom properties inherit by default|||Biến CSS mặc định được kế thừa',
              'Custom properties receive implicit priority|||Thuộc tính tuỳ chỉnh được ưu tiên ngầm',
              'Custom properties increase specificity|||Thuộc tính tuỳ chỉnh tăng specificity',
              'Custom properties resolve at build time|||Thuộc tính tuỳ chỉnh được tính lúc build',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'You build the CSS: 371 KB raw, 45 KB gzipped, 3,664 rules. What is the practical next step for size?|||Bạn dựng CSS: 371 KB thô, 45 KB gzip, 3.664 quy tắc. Bước thực dụng tiếp theo cho kích thước là gì?',
            options: [
              'Enable compression and cache headers|||Bật nén và đặt header cache',
              'Disable Preflight to shrink the payload|||Tắt Preflight để giảm dung lượng',
              'Split the stylesheet by route|||Tách stylesheet theo route',
              'Safelist missing utility classes|||Thêm lớp tiện ích thiếu vào safelist',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'Your CI reports the CSS build got 36× faster overnight. Which measurement do you check FIRST?|||CI báo bản dựng CSS đột nhiên nhanh gấp 36 lần qua đêm. Bạn kiểm phép đo NÀO trước?',
            options: [
              'The rule count and output size|||Số quy tắc và cỡ tệp đầu ra',
              'The elapsed time on the previous run|||Thời gian chạy ở lượt trước',
              'The CI machine’s processor speed|||Tốc độ CPU của máy CI',
              'The npm cache hit rate|||Tỉ lệ trúng cache npm',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'You audit the palette: 12 text-on-background combinations, 3 fail AA. The three failures share what?|||Bạn soát bảng màu: 12 tổ hợp chữ-trên-nền, 3 cái trượt AA. Ba chỗ trượt có ĐIỂM CHUNG gì?',
            options: [
              'They share a text token across themes|||Chúng dùng chung token chữ giữa hai theme',
              'They occur in the dark theme alone|||Chúng chỉ xuất hiện trong theme tối',
              'They use literal hex values in markup|||Chúng dùng mã hex trực tiếp trong HTML',
              'They use the smallest text size|||Chúng dùng cỡ chữ nhỏ nhất',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'Without twMerge, what can happen when a caller appends a conflicting utility of equal specificity?|||Không dùng twMerge, điều gì có thể xảy ra khi bên gọi nối thêm lớp xung đột có cùng specificity?',
            options: [
              'The override can lose to CSS source order|||Lớp ghi đè có thể thua do thứ tự CSS',
              'The override wins when appended last|||Lớp ghi đè thắng khi nối vào cuối',
              'The component drops the original class|||Component bỏ lớp ban đầu',
              'The component rejects conflicting classes|||Component từ chối lớp xung đột',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'Where did the lesson find centralized reduced-motion guards?|||Trong bài, điều kiện giảm chuyển động tập trung nằm ở đâu?',
            options: [
              'The reduced-motion media queries in CSS|||Media query giảm chuyển động trong CSS',
              'The animation definitions in the config|||Khai báo hiệu ứng trong cấu hình',
              'The animation library version in package.json|||Phiên bản thư viện hiệu ứng trong package.json',
              'The browser metadata in the page head|||Metadata trình duyệt trong phần head',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'In the audit, which element type dominates the 72 outline-none uses without replacement focus styling?|||Trong phép kiểm, loại phần tử nào chiếm đa số trong 72 lần dùng outline-none mà không có kiểu focus thay thế?',
            options: [
              'Input and select fields|||Trường input và select',
              'Icons and decorative divs|||Icon và div trang trí',
              'Buttons that submit forms|||Nút gửi biểu mẫu',
              'Modal wrappers that receive focus|||Khung modal nhận focus',
            ],
            correctIndex: 0,
            points: 1,
          },
        ],
      },
    },

  ],
};
