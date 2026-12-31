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
            question: 'How do you rename photos/2026/ to photos/2025/ in an R2 or general-purpose S3 bucket?|||Làm sao đổi photos/2026/ thành photos/2025/ trong bucket R2 hoặc S3 đa dụng?',
            options: [
              'Copy each object, then delete the original|||Copy từng key sang prefix mới rồi xoá key cũ',
              'Rename the folder entry in the bucket|||Đổi tên mục thư mục trong bucket',
              'Change the bucket’s default prefix|||Đổi prefix mặc định của bucket',
              'Update the path in object metadata|||Sửa đường dẫn trong metadata của object',
            ],
            correctIndex: 0, points: 1,
            explanation: 'The slash is part of a flat key. Renaming a prefix requires changing each matching key separately.|||Dấu gạch chéo là một phần của key. Đổi prefix cần đổi riêng từng key khớp.',
          },
          {
            question: 'Which region setting is the documented default name for R2 in the lesson?|||Theo bài, cấu hình region nào là tên vùng mặc định của R2?',
            options: [
              'region: "auto"|||region: "auto"',
              'region: "us-east-1"|||region: "us-east-1"',
              'region: "global"|||region: "global"',
              'region: "eu-west-1"|||region: "eu-west-1"',
            ],
            correctIndex: 0, points: 1,
            explanation: 'The lesson uses auto for R2. The SDK still needs a region setting even when the provider accepts aliases.|||Bài dùng auto cho R2. SDK vẫn cần cấu hình region dù nhà cung cấp chấp nhận bí danh.',
          },
          {
            question: 'Which URL serves public avatars through a shared CDN cache without per-viewer signing?|||URL nào phục vụ avatar công khai qua cache CDN chung mà không cần ký riêng cho từng người xem?',
            options: [
              'A public custom domain backed by the CDN|||Domain công khai riêng có CDN phía sau',
              'An unsigned URL on the S3 API endpoint|||URL không ký tại endpoint API S3',
              'A short-lived presigned API URL for each viewer|||URL API ký sẵn ngắn hạn cho từng người xem',
              'A private bucket URL with an access token|||URL bucket riêng tư kèm access token',
            ],
            correctIndex: 0, points: 1,
            explanation: 'A public custom domain lets a CDN cache common responses. The S3 API endpoint in the lesson requires signing.|||Domain riêng công khai cho CDN cache phản hồi dùng chung. Endpoint API S3 trong bài cần ký.',
          },
          {
            question: 'Which risk remains when a presigned PUT signs only host among headers?|||Rủi ro nào còn tồn tại khi PUT ký sẵn chỉ ký host trong các header?',
            options: [
              'The uploader can change the stored MIME type|||Người tải lên có thể đổi MIME type được lưu',
              'The uploader can change the signed URL’s expiry|||Người tải lên có thể đổi hạn URL đã ký',
              'The uploader can redirect the PUT to another bucket|||Người tải lên có thể chuyển PUT sang bucket khác',
              'The uploader can switch the signed method to GET|||Người tải lên có thể đổi phương thức đã ký sang GET',
            ],
            correctIndex: 0, points: 1,
            explanation: 'A signature covering host alone does not bind the MIME header. Include content-type in the signed headers and validate the uploaded content.|||Chữ ký chỉ bao phủ host không ràng buộc header MIME. Thêm content-type vào header đã ký và kiểm tra nội dung tải lên.',
          },
          {
            question: 'In the lesson’s 10 TB egress example, what accounts for most of the $923 vs $14.85 gap?|||Trong ví dụ truyền ra 10 TB của bài, khoản nào tạo ra phần lớn chênh lệch giữa 923 và 14,85 USD?',
            options: [
              'The difference in egress fees|||Chênh lệch phí truyền dữ liệu ra',
              'The difference in storage fees|||Chênh lệch phí lưu trữ',
              'The difference in write request fees|||Chênh lệch phí request ghi',
              'The difference in read request fees|||Chênh lệch phí request đọc',
            ],
            correctIndex: 0, points: 1,
            explanation: 'The comparison assigns $891 to S3 egress and zero to R2 egress. Storage alone accounts for much less of the gap.|||Bảng so sánh tính 891 USD phí truyền ra cho S3 và 0 cho R2. Riêng phí lưu chỉ chiếm phần nhỏ chênh lệch.',
          },
          {
            question: 'Which avatar policy gives a year of caching and immediate updates through URL changes?|||Chính sách avatar nào cho phép cache một năm và cập nhật ngay nhờ đổi URL?',
            options: [
              'Versioned URL with max-age=31536000, immutable|||URL có phiên bản với max-age=31536000, immutable',
              'Fixed URL with max-age=31536000, immutable|||URL cố định với max-age=31536000, immutable',
              'Versioned URL with max-age=0, must-revalidate|||URL có phiên bản với max-age=0, must-revalidate',
              'Fixed URL with max-age=10, must-revalidate|||URL cố định với max-age=10, must-revalidate',
            ],
            correctIndex: 0, points: 1,
            explanation: 'A long-lived cache entry stays valid for its own URL. Updating the version changes the cache key.|||Mục cache dài hạn vẫn hợp lệ với URL riêng. Cập nhật phiên bản làm đổi cache key.',
          },
          {
            question: 'R2 bills 200 GB but a full object listing shows 50 GB. How do you check for uncommitted parts?|||R2 tính phí 200 GB nhưng danh sách đầy đủ chỉ thấy 50 GB. Làm sao kiểm tra part chưa hoàn tất?',
            options: [
              'Inspect incomplete uploads with ListMultipartUploads|||Kiểm tra upload dở bằng ListMultipartUploads',
              'Inspect completed objects with ListObjectsV2 again|||Kiểm tra lại object hoàn tất bằng ListObjectsV2',
              'Inspect cache entries through the CDN dashboard|||Kiểm tra mục cache qua dashboard CDN',
              'Inspect the bucket’s CORS configuration|||Kiểm tra cấu hình CORS của bucket',
            ],
            correctIndex: 0, points: 1,
            explanation: 'ListObjectsV2 shows completed objects. ListMultipartUploads identifies unfinished uploads whose parts can still be billed.|||ListObjectsV2 hiển thị object hoàn tất. ListMultipartUploads nhận diện upload dở có part vẫn bị tính phí.',
          },
          {
            question: 'A 500 MB upload hits the app proxy’s 100 MB body cap. How can the browser bypass that proxy?|||Upload 500 MB vướng giới hạn body 100 MB của proxy app. Trình duyệt bỏ qua proxy đó thế nào?',
            options: [
              'Send a presigned PUT directly to storage|||Gửi PUT ký sẵn thẳng tới storage',
              'Increase the timeout on the proxy route|||Tăng timeout trên route qua proxy',
              'Raise the application’s memory limit|||Tăng giới hạn bộ nhớ của ứng dụng',
              'Retry the same request with a longer URL expiry|||Thử lại request với hạn URL dài hơn',
            ],
            correctIndex: 0, points: 1,
            explanation: 'The browser sends the body to the storage endpoint instead of the app route. The signed URL authorises that specific upload.|||Trình duyệt gửi body tới endpoint storage thay vì route app. URL ký sẵn cấp quyền cho lượt tải lên cụ thể.',
          },
          {
            question: 'What is the source egress cost to transfer 5,000 GB from S3 to R2 at $0.09/GB with no allowance?|||Chuyển 5.000 GB từ S3 sang R2 với giá 0,09 USD/GB và không có miễn phí thì nguồn tính bao nhiêu?',
            options: [
              '$450 in source egress fees|||450 USD phí truyền ra từ nguồn',
              '$45 in source egress fees|||45 USD phí truyền ra từ nguồn',
              '$4,500 in source egress fees|||4.500 USD phí truyền ra từ nguồn',
              '$0 in source egress fees|||0 USD phí truyền ra từ nguồn',
            ],
            correctIndex: 0, points: 1,
            explanation: 'The source charges 5,000 × $0.09 = $450 under the stated assumptions.|||Theo giả định trong đề, nguồn tính 5.000 × 0,09 USD = 450 USD.',
          },
          {
            question: 'With 10 million PUTs at $4.50 per million and 100 GB at $0.015/GB, what are the costs before allowances?|||Với 10 triệu PUT giá 4,50 USD mỗi triệu và 100 GB giá 0,015 USD/GB, chi phí trước khi trừ miễn phí là bao nhiêu?',
            options: [
              'Writes cost $45 and storage costs $1.50|||Ghi 45 USD, lưu 1,50 USD',
              'Writes cost $4.50 and storage costs $15|||Ghi 4,50 USD, lưu 15 USD',
              'Writes cost $1.50 and storage costs $45|||Ghi 1,50 USD, lưu 45 USD',
              'Writes cost $45 and storage costs $15|||Ghi 45 USD, lưu 15 USD',
            ],
            correctIndex: 0, points: 1,
            explanation: 'Ten million writes cost 10 × $4.50. Storage costs 100 × $0.015, so writes dominate this workload.|||Mười triệu lượt ghi tốn 10 × 4,50 USD. Phí lưu là 100 × 0,015 USD nên lượt ghi chiếm phần lớn.',
          },
        ],
      },
    },
  ],
};
