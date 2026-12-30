const REF = '?ref=%2Fcourses%2Fobject-storage%2Flearn&reflabel=Object%20Storage';
export default {
  title: 'Chapter 10 — What survived measurement, and a final exam|||Chương 10 — Cái sống qua đo lường, và đề thi cuối',
  slug: 'os-ch10-on-thi',
  description: 'Hai bài. Bài 10.1 sắp ba cột (luôn đúng, đo mới đúng, trực giác thua đo). Bài 10.2 đề thi 10 câu.',
  sortOrder: 11,
  lessons: [

    {
      title: '10.1 — What survived measurement|||10.1 — Cái SỐNG QUA đo lường',
      slug: 'os-10-1-song-qua',
      type: 'VIDEO',
      description: 'Ba cột phân biệt quy luật vs kho này vs trực giác thua đo.',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.1</span>
<h2>What survived measurement</h2>
<p class="lead">Nine chapters generated concepts and numbers. Some hold in any S3-compatible project. Some are properties of THIS repo. Some are intuitions measurement contradicted.</p>

<h3>Column A — ALWAYS TRUE</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-lname">Object storage flat keys, no directories</span><span class="lz-lnote">&quot;/&quot; is just a character. No rename. Lesson 0.1</span></div>
<div class="lz-layer"><span class="lz-lname">Bucket + key + object = 3-tier model</span><span class="lz-lnote">Every S3-compatible service. Lesson 0.2</span></div>
<div class="lz-layer"><span class="lz-lname">Presigned PUT default signs only &#39;host&#39;</span><span class="lz-lnote">Explicit <code>signableHeaders</code> required to bind the content type. Lesson 4.2</span></div>
<div class="lz-layer"><span class="lz-lname">CORS blocks a cross-origin PUT before the request is even sent</span><span class="lz-lnote">A bucket CORS config is required. Lesson 5.1</span></div>
<div class="lz-layer"><span class="lz-lname">Incomplete multipart uploads cost money invisibly</span><span class="lz-lnote">A lifecycle rule is necessary. Lesson 6.1</span></div>
</div>

<h3>Column B — TRUE ONLY WHERE MEASURED</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-lname">This repo: 331 lines of r2.ts on 18/08/2026, 475 by November</span><span class="lz-lnote">Even in one repo the number drifts. The lazy-init and wrapper patterns still hold</span></div>
<div class="lz-layer"><span class="lz-lname">R2 versus S3 differs by ~62× at 10 TB/month of egress ($923 vs $14.85)</span><span class="lz-lnote">The exact figure depends on the scenario. Measure it on your own repo</span></div>
<div class="lz-layer"><span class="lz-lname">Cache hit ratio ~95% for immutable assets</span><span class="lz-lnote">Your number depends on your traffic pattern</span></div>
</div>

<h3>Column C — ALWAYS WRONG</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-lname">INTUITION: &quot;the cheapest S3 storage class wins&quot;</span><span class="lz-lnote">WRONG for media apps — egress dominates, and R2's zero egress wins. Lesson 2.1</span></div>
<div class="lz-layer"><span class="lz-lname">INTUITION: &quot;PutObject with ContentType is secure enough&quot;</span><span class="lz-lnote">WRONG. signableHeaders must be explicit. Lesson 4.2, a real bug in this repo</span></div>
<div class="lz-layer"><span class="lz-lname">INTUITION: &quot;storage costs little next to egress&quot;</span><span class="lz-lnote">WRONG for write-heavy workloads — Class A operations can dominate. Lesson 7.1</span></div>
<div class="lz-layer"><span class="lz-lname">INTUITION: &quot;migrating S3 → R2 costs nothing&quot;</span><span class="lz-lnote">WRONG. You pay S3 egress during the migration ($0.09/GB, one time). Lesson 8.1</span></div>
</div>

<div class="callout">
<p><strong>One sentence.</strong> The object-storage rules (flat keys, presigned signature scope, CORS, multipart cleanup) apply to every repo; the specific numbers (code size, the R2-versus-S3 delta, cache ratios) must be re-measured on yours; and intuitions about pricing and security are usually WRONG — read the docs and measure before concluding.</p>
</div>

<h3>🧪 Practice (15–20 min) — closed-book course drill</h3>
<div class="callout ok"><ol>
<li>From memory, write the presigned-PUT <code>signableHeaders</code> rule: why signing only <code>host</code> is a bug, and what binding <code>content-type</code> into the signature buys you (lesson 4.2).</li>
<li>Recite the CORS preflight failure chain and the ONE bucket setting that fixes it — then say why a 403 with no CORS header still fails in the browser (lesson 5.1).</li>
<li>Do the R2-vs-S3 cost math for a 10 TB/month egress app in your head, then check it against lessons 2.1 and 7.1.</li>
<li>List the four Column-A always-true rules and one Column-C intuition that is always wrong, each with the lesson it came from.</li>
</ol>
<p><strong>Done when:</strong> you answered all four from memory first, then verified each against the lesson — note every gap to re-read before the exam.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Column A / B / C</span><span class="v">Always-true rule / true-only-where-measured / always-wrong intuition.</span></div>
  <div class="kv"><span class="k">Signature scope</span><span class="v">Which headers a presigned URL signs — the heart of the 4.2 bug.</span></div>
  <div class="kv"><span class="k">Preflight</span><span class="v">The browser's OPTIONS check before a cross-origin PUT.</span></div>
  <div class="kv"><span class="k">Egress</span><span class="v">Bytes served out — $0 on R2, the dominant S3 cost for media apps.</span></div>
  <div class="kv"><span class="k">Re-measure</span><span class="v">Taking a Column-B number on YOUR repo before trusting it.</span></div>
  <div class="kv"><span class="k">Intuition trap</span><span class="v">A plausible storage claim that measurement reverses.</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>Keep the Column-A rules (flat keys, signature scope, CORS, multipart cleanup) — they hold everywhere.</li><li>Re-measure the Column-B numbers (code size, R2-vs-S3 delta, cache ratio) on your own repo.</li><li>Distrust pricing and security intuitions (Column C) — read the docs and measure before concluding, and carry each number with the conditions it was taken under.</li></ul>
<div class="pitfall">
<p><strong>Trap — moving a Column B claim into Column A when you quote it later.</strong> The three columns in this lesson exist because most storage advice is a Column B statement — true where it was measured — repeated as if it were Column A. &quot;R2 is cheaper&quot; holds by ~62× when egress dominates and shrinks to about 1.15× when writes do (at the 11/2026 prices, $4.50 against $5 per million; it only reverses with R2 Infrequent Access, $9 per million); &quot;multipart is faster&quot; holds above a size threshold and is slower below it. The measurements here are labelled with their conditions precisely so the conditions travel with them. When you carry a number out of this course, carry the sentence that says where it was taken — a claim without its conditions is how Column C entries are created.</p>
</div>
<div class="link-card"><span class="lc-ico">📄</span><span class="lc-body"><span class="lc-title">AWS S3 pricing</span><span class="lc-sub">aws.amazon.com/s3/pricing — the authoritative list, with the Class A / Class B split this lesson uses.</span></span></div>
<div class="link-card"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Cloudflare R2 pricing</span><span class="lc-sub">developers.cloudflare.com/r2/pricing — zero egress, and the operation classes that replace it as the variable cost.</span></span></div>

</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.1</span>
<h2>Cái SỐNG QUA đo lường</h2>
<p class="lead">Chín chương tạo ra concept và số. Một số đúng ở mọi S3-compatible project. Một số là property của KHO NÀY. Một số là trực giác measurement contradict.</p>

<h3>Cột A — LUÔN ĐÚNG</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-lname">Object storage flat keys, không directory</span><span class="lz-lnote">&quot;/&quot; chỉ là ký tự. Không rename. Bài 0.1</span></div>
<div class="lz-layer"><span class="lz-lname">Bucket + key + object = 3-tier model</span><span class="lz-lnote">Mọi S3-compatible service. Bài 0.2</span></div>
<div class="lz-layer"><span class="lz-lname">Presigned PUT default sign chỉ &#39;host&#39;</span><span class="lz-lnote">Explicit <code>signableHeaders</code> cần thiết cho content-type binding. Bài 4.2</span></div>
<div class="lz-layer"><span class="lz-lname">CORS chặn cross-origin PUT trước request</span><span class="lz-lnote">Bucket CORS config cần thiết. Bài 5.1</span></div>
<div class="lz-layer"><span class="lz-lname">Incomplete multipart upload chiếm cost invisible</span><span class="lz-lnote">Lifecycle rule cần thiết. Bài 6.1</span></div>
</div>

<h3>Cột B — CHỈ ĐÚNG KHI ĐO</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-lname">Kho này: r2.ts 331 dòng ngày 18/08/2026, tới tháng 11 đã 475 dòng</span><span class="lz-lnote">Ngay trong một kho con số cũng trôi. Nguyên tắc lazy init + wrapper pattern giữ nguyên</span></div>
<div class="lz-layer"><span class="lz-lname">R2 vs S3 chênh ~62× cho 10 TB/tháng egress ($923 vs $14.85)</span><span class="lz-lnote">Số cụ thể phụ thuộc scenario. Đo trên kho bạn</span></div>
<div class="lz-layer"><span class="lz-lname">Cache hit ratio ~95% cho immutable assets</span><span class="lz-lnote">Số bạn phụ thuộc traffic pattern</span></div>
</div>

<h3>Cột C — LUÔN SAI</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-lname">TRỰC GIÁC: &quot;S3 storage class rẻ nhất&quot;</span><span class="lz-lnote">SAI cho media apps — egress dominant, R2 zero egress win. Bài 2.1</span></div>
<div class="lz-layer"><span class="lz-lname">TRỰC GIÁC: &quot;PutObject với ContentType đủ security&quot;</span><span class="lz-lnote">SAI. Cần signableHeaders explicit. Bài 4.2 kho này bug thật</span></div>
<div class="lz-layer"><span class="lz-lname">TRỰC GIÁC: &quot;Storage cost thấp so với egress&quot;</span><span class="lz-lnote">SAI cho write-heavy — Class A ops có thể dominate. Bài 7.1</span></div>
<div class="lz-layer"><span class="lz-lname">TRỰC GIÁC: &quot;Migrate S3 → R2 zero-cost&quot;</span><span class="lz-lnote">SAI. Pay S3 egress in migration ($0.09/GB one-time). Bài 8.1</span></div>
</div>

<div class="callout">
<p><strong>Một câu.</strong> Object storage quy luật (flat keys, presigned signature scope, CORS, multipart cleanup) áp cho mọi kho; số cụ thể (repo code size, R2 vs S3 delta, cache ratio) đo lại cho kho bạn; và trực giác về pricing + security thường SAI — đọc doc + đo thật trước conclusion.</p>
</div>

<h3>🧪 Thực hành (15–20 phút) — ôn cả khoá, gấp sách</h3>
<div class="callout ok"><ol>
<li>Theo trí nhớ, viết luật <code>signableHeaders</code> của presigned PUT: vì sao chỉ ký <code>host</code> là bug, và việc ràng <code>content-type</code> vào chữ ký mang lại gì (bài 4.2).</li>
<li>Đọc lại chuỗi thất bại preflight CORS và MỘT setting bucket vá nó — rồi nói vì sao một 403 thiếu header CORS vẫn fail trên browser (bài 5.1).</li>
<li>Nhẩm cost math R2 vs S3 cho app 10 TB/tháng egress, rồi đối chiếu bài 2.1 và 7.1.</li>
<li>Liệt kê bốn luật Cột A luôn đúng và một trực giác Cột C luôn sai, mỗi cái kèm bài nó đến từ.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn trả lời cả bốn theo trí nhớ trước, rồi đối chiếu từng cái với bài — ghi lại mọi chỗ hổng để đọc lại trước khi thi.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Cột A / B / C</span><span class="v">Luật luôn đúng / chỉ đúng nơi đã đo / trực giác luôn sai.</span></div>
  <div class="kv"><span class="k">Signature scope</span><span class="v">Những header mà presigned URL ký — cốt lõi của bug bài 4.2.</span></div>
  <div class="kv"><span class="k">Preflight</span><span class="v">Lượt OPTIONS browser kiểm trước một PUT cross-origin.</span></div>
  <div class="kv"><span class="k">Egress</span><span class="v">Byte truyền ra — $0 trên R2, chi phí S3 chủ đạo cho app media.</span></div>
  <div class="kv"><span class="k">Re-measure</span><span class="v">Đo lại một số Cột B trên kho CỦA BẠN trước khi tin.</span></div>
  <div class="kv"><span class="k">Intuition trap</span><span class="v">Một khẳng định storage nghe hợp lý mà phép đo đảo ngược.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>Giữ các luật Cột A (flat keys, signature scope, CORS, dọn multipart) — chúng đúng ở mọi nơi.</li><li>Đo lại các số Cột B (code size, delta R2-vs-S3, cache ratio) trên chính kho của bạn.</li><li>Nghi ngờ trực giác về pricing và security (Cột C) — đọc doc và đo trước khi kết luận, và mang mỗi con số kèm điều kiện nó được đo.</li></ul>
<div class="pitfall">
<p><strong>Bẫy — chuyển một khẳng định ở Cột B sang Cột A khi bạn trích lại nó về sau.</strong> Ba cột trong bài này tồn tại vì phần lớn lời khuyên về lưu trữ đều là một phát biểu Cột B — đúng ở nơi nó được đo — rồi được nhắc lại như thể nó là Cột A. &quot;R2 rẻ hơn&quot; đúng tới ~62 lần khi phí truyền ra chiếm chủ đạo, và co lại còn khoảng 1,15 lần khi lượt ghi chiếm chủ đạo (theo giá tháng 11/2026: $4.50 so với $5 mỗi triệu; chỉ đảo ngược khi dùng R2 Infrequent Access, $9 mỗi triệu); &quot;multipart nhanh hơn&quot; đúng trên một ngưỡng kích thước và chậm hơn ở dưới ngưỡng đó. Các phép đo ở đây được ghi kèm điều kiện chính là để điều kiện đi theo chúng. Khi bạn mang một con số ra khỏi khoá này, hãy mang theo cả cái câu nói rõ nó được đo ở đâu — một khẳng định tách khỏi điều kiện của nó chính là cách các mục ở Cột C ra đời.</p>
</div>
<div class="link-card"><span class="lc-ico">📄</span><span class="lc-body"><span class="lc-title">AWS S3 pricing</span><span class="lc-sub">aws.amazon.com/s3/pricing — bảng giá chính thức, kèm phần chia Class A / Class B mà bài này dùng.</span></span></div>
<div class="link-card"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Cloudflare R2 pricing</span><span class="lc-sub">developers.cloudflare.com/r2/pricing — truyền ra bằng không, và các lớp thao tác thay thế nó làm chi phí biến đổi.</span></span></div>

</div>
`,
    },

    {
      title: '10.2 — Final exam|||10.2 — Đề thi cuối',
      slug: 'os-10-2-de-thi',
      type: 'QUIZ',
      description: 'Mười câu, 15 phút.',
      content: `<div class="ml-en"><span class="eyebrow">Chapter 10 · Final exam</span><h2>Ten questions, fifteen minutes</h2></div><div class="ml-vi"><span class="eyebrow">Chương 10 · Đề thi cuối</span><h2>10 câu, 15 phút</h2></div>`,
      quiz: {
        timeLimitSeconds: 900,
        questions: [
          {
            question: 'Rename "photos/2026/" to "photos/2025/" in R2/S3?|||Rename "photos/2026/" thành "photos/2025/" trong R2/S3?',
            options: [
              'COPY each object + DELETE original. No directory concept — "/" is just a character in flat keys|||COPY từng object + DELETE gốc. Không có directory — "/" chỉ là ký tự trong flat key',
              'S3 mv command|||S3 mv command',
              'Rename folder|||Rename folder',
              'Alias|||Alias',
            ],
            correctIndex: 0, points: 1,
          },
          {
            question: 'R2 setting for AWS SDK region?|||Setting R2 cho AWS SDK region?',
            options: [
              '`region: "auto"` — R2 ignores region but SDK requires string. Any other value silently ignored|||`region: "auto"` — R2 ignore region nhưng SDK cần string. Value khác silently ignore',
              '"us-east-1"|||"us-east-1"',
              '"global"|||"global"',
              '"undefined"|||"undefined"',
            ],
            correctIndex: 0, points: 1,
          },
          {
            question: 'For public avatars serve to browser, which URL?|||Serve avatar public cho browser, URL nào?',
            options: [
              'Custom domain (media.cuongthai.com) — through CDN cache, zero egress, no auth. Not R2 endpoint URL (needs auth) or signed URL (no cache)|||Custom domain (media.cuongthai.com) — qua CDN cache, zero egress, không auth. Không R2 endpoint URL (cần auth) hay signed URL (không cache)',
              'R2 endpoint|||R2 endpoint',
              'Signed URL|||Signed URL',
              'Any works|||Cái nào cũng được',
            ],
            correctIndex: 0, points: 1,
          },
          {
            question: 'Presigned PUT signed only host header. Vulnerability?|||Presigned PUT sign chỉ host header. Vulnerability?',
            options: [
              'Attacker PUT with Content-Type: text/html instead of intended type → stored XSS on media domain. Fix: `signableHeaders: new Set([\'host\', \'content-type\'])`|||Attacker PUT với Content-Type: text/html thay vì type intended → stored XSS trên media domain. Fix: `signableHeaders: new Set([\'host\', \'content-type\'])`',
              'No vulnerability|||Không vulnerability',
              'DDoS|||DDoS',
              'Overwrite|||Overwrite',
            ],
            correctIndex: 0, points: 1,
          },
          {
            question: 'Cost for media app with 10 TB/mo egress: S3 vs R2?|||Cost cho media app với 10 TB/mo egress: S3 vs R2?',
            options: [
              'S3 ~$923/mo (egress is ~$891 of it), R2 ~$15/mo (zero egress). ~62x cheaper for R2 — main reason to choose R2|||S3 ~$923/tháng (egress chiếm ~$891), R2 ~$15/tháng (zero egress). R2 rẻ hơn ~62 lần — lý do chính chọn R2',
              'Same|||Bằng nhau',
              'R2 more expensive|||R2 đắt hơn',
              'Depends|||Phụ thuộc',
            ],
            correctIndex: 0, points: 1,
          },
          {
            question: 'Cache-Control for user avatar that changes occasionally?|||Cache-Control cho user avatar đôi khi đổi?',
            options: [
              'Best: use versioned URL (avatar-v42.jpg) + `max-age=31536000, immutable`. Avatar changes = new URL, cache doesn\'t fight|||Tốt nhất: dùng versioned URL (avatar-v42.jpg) + `max-age=31536000, immutable`. Avatar đổi = URL mới, cache không đấu',
              'no-cache always|||no-cache luôn',
              'max-age=0|||max-age=0',
              '10 seconds|||10 giây',
            ],
            correctIndex: 0, points: 1,
          },
          {
            question: 'Bill shows 200 GB but bucket listing shows 50 GB. Cause?|||Bill hiện 200 GB nhưng bucket listing hiện 50 GB. Cause?',
            options: [
              'Orphan multipart uploads — invisible via ListObjectsV2 but stored + billed. Set lifecycle rule to abort after 7 days|||Orphan multipart uploads — invisible qua ListObjectsV2 nhưng stored + billed. Set lifecycle rule abort sau 7 ngày',
              'Bug|||Bug',
              'Ignore|||Bỏ qua',
              'Contact support|||Contact support',
            ],
            correctIndex: 0, points: 1,
          },
          {
            question: 'Browser upload 500 MB video failing at 100 MB. Cause?|||Browser upload video 500 MB fail ở 100 MB. Cause?',
            options: [
              'Cloudflare proxy caps request body at 100 MB (free/pro). Solution: direct upload with presigned PUT — client uploads directly to R2, bypassing your server + Cloudflare|||Cloudflare proxy cap request body ở 100 MB (free/pro). Giải pháp: direct upload với presigned PUT — client upload trực tiếp tới R2, bypass server + Cloudflare',
              'File too big for R2|||File quá lớn cho R2',
              'Buy Cloudflare business|||Mua Cloudflare business',
              'Compress|||Compress',
            ],
            correctIndex: 0, points: 1,
          },
          {
            question: 'Migrate 5 TB S3 → R2. Cost?|||Migrate 5 TB S3 → R2. Cost?',
            options: [
              'One-time S3 egress ~$450 to AWS. R2 Migrator tool free. Ongoing egress after migration is $0|||One-time S3 egress ~$450 tới AWS. R2 Migrator tool free. Ongoing egress sau migration là $0',
              'Free|||Free',
              '$4500|||$4500',
              'R2 pays for it|||R2 trả',
            ],
            correctIndex: 0, points: 1,
          },
          {
            question: 'Storage cost vs Class A ops for write-heavy app?|||Storage cost vs Class A ops cho write-heavy app?',
            options: [
              'Class A ops may dominate — 10M PUT/mo = $45. Write-heavy needs to optimize batching/dedup, not just storage. Storage 100 GB = $1.50/mo — trivial|||Class A ops có thể dominate — 10M PUT/mo = $45. Write-heavy cần optimize batching/dedup, không chỉ storage. Storage 100 GB = $1.50/mo — trivial',
              'Storage always dominates|||Storage luôn dominate',
              'Free|||Free',
              'Equal|||Bằng nhau',
            ],
            correctIndex: 0, points: 1,
          },
        ],
      },
    },
  ],
};
