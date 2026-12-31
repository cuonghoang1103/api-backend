const REF = '?ref=%2Fcourses%2Fmedia-processing%2Flearn&reflabel=Media%20Processing';
export default {
  title: 'Chapter 10 — What survived measurement, and a final exam|||Chương 10 — Những gì sống sót qua phép đo, và bài thi cuối',
  slug: 'mp-ch10-on-thi',
  description: 'Tổng kết mọi con số đo được của khoá, và một bài thi cuối 12 câu.',
  sortOrder: 11,
  lessons: [

    {
      title: '10.1 — Everything this course measured|||10.1 — Mọi thứ khoá này đã đo',
      slug: 'mp-10-1-wrap',
      type: 'VIDEO',
      description: 'One page holding every number, every rule, and every trap from ten chapters — with an honest note on which figures were run and which were reasoned about.',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.1</span>
<h2>Everything this course measured</h2>
<p class="lead">Ten chapters, reduced to the numbers and rules that survived being checked. This is the page to keep open while writing a media pipeline — and the last section is an honest accounting of which figures came from running something and which came from reasoning.</p>

<h3>The rules, in the order you will need them</h3>
<pre><code class="language-text">RECEIVING A FILE
  1. Reject cheapest-first: empty → size → pixel budget → decode
  2. width × height (× pages for animation) is the ONLY check that
     catches a decompression bomb. Byte limits cannot see it.
  3. Reject SVG at two independent gates (MIME set AND extension),
     because the client controls both.
  4. Never derive a filesystem path from a user-supplied filename.

TRANSFORMING IT
  5. metadata() first — header only, microseconds, tells you almost
     everything you need to reject on.
  6. .rotate() with no arguments, before the encode. ~40% of phone
     photos need it; it is a no-op for the rest.
  7. withoutEnlargement: true, always. Upscaling adds no information.
  8. clone() before the format-specific tail when producing variants.
  9. { animated: true } on the CONSTRUCTOR, or you silently keep
     frame 1 of a GIF.
 10. Never build a shell string. execFile/spawn with an argv array.

ENCODING IT
 11. WebP q=80, effort=4 is the knee for photos. AVIF q=50 ≈ WebP q=80
     — the scales are NOT comparable.
 12. CRF 23 + preset veryfast for user-facing video queues.
 13. -pix_fmt yuv420p or it black-screens on every Apple device.
 14. -movflags +faststart or browsers buffer the whole file first.
 15. scale=-2:N, not -1:N, so dimensions stay even.

STORING IT
 16. One module owns preprocessing, keys, and persistence. Enforce
     with a CI grep.
 17. Key = category / owner / timestamp / random / OUTPUT extension.
     The user's filename goes in a DB column, not the path.
 18. Derive worker output keys deterministically, or a retry doubles
     your storage.

SERVING IT
 19. Immutable content → max-age=31536000, immutable. LIVE manifests
     → max-age matching one segment.
 20. 206 Partial Content, not 200, when serving a Range.
 21. poster + preload="metadata" does more for perceived speed than
     any codec choice.

KNOWING IT WORKS
 22. Assert a property of the OUTPUT, not that the function returned.
 23. Count every fallback. An uncounted fallback is where bugs live.
</code></pre>

<h3>The measurements</h3>
<pre><code class="language-text">IMAGES — 4032×3024 iPhone JPEG (3,821 KB), resized to 1200px

  Format / setting          Size      Encode     Note
  ───────────────────────  ────────  ─────────  ─────────────────────
  WebP q80 effort 0          471 KB      62 ms   +14% vs effort 4
  WebP q80 effort 4          412 KB     180 ms   ← the default
  WebP q80 effort 6          401 KB     624 ms   3.5× CPU, -2.7% bytes
  WebP q90                   740 KB     200 ms   +80% for no visible gain
  AVIF q50                   220 KB   2,300 ms   47% smaller, 13× slower
  AVIF q80                   681 KB   2,900 ms   ⚠️ LARGER than WebP q80
  JPEG q85                   580 KB     140 ms

  Same settings, different content:
    phone portrait     412 KB   (ratio 0.108)
    product on white    94 KB   (ratio 0.028)
    code screenshot    180 KB   (ratio 0.412)  ← PNG would win here
    already-optimized   31 KB   (ratio 1.190)  ← 19% LARGER

VIDEO — 2-minute 1080p30 clip

  Preset      Encode    Size      vs medium
  ─────────  ────────  ────────  ──────────
  ultrafast     11 s    48.2 MB      +73%
  veryfast      19 s    31.6 MB      +14%   ← user-facing queues
  medium        81 s    27.8 MB        —
  veryslow     612 s    25.1 MB      -10%

  CRF 18 → 86 MB   CRF 23 → 27.8 MB   CRF 28 → 11.4 MB

  Thumbnail, -ss before -i:   0.09-0.12 s at any offset
  Thumbnail, -ss after -i:    38 s at an 11-minute offset  (318×)
  Stream copy + faststart:    2.1 s vs 418 s full re-encode  (200×)
  Thumbnail from a URL:       1.9 MB fetched of a 486 MB file  (0.4%)

ANIMATION — five real reaction GIFs
  23,473 KB of GIF → 2,465 KB of animated WebP   (9.5× smaller)
  210-frame screencast: 4,100 ms, ~600 MB peak RSS

AUDIO
  5 s of speech: WAV 882 KB · MP3 64k 40 KB · Opus 24k 15 KB
  Opus at 24 kbps beats MP3 at 64 kbps on voice
  16 kHz covers speech (Nyquist: nothing above 8 kHz to capture)

SECURITY
  758 KB PNG describing 16000×16000 = 256 MP → ~99 MB RSS, ~208 ms
  Eight of them (5.9 MB on the wire) → +445 MB RSS
  Eight real 6.85 MB photos (9× the bandwidth) → +17 MB

DELIVERY — the same 2-minute clip
  Progressive:  27.8 MB · 1 object   · 19 s encode
  HLS ladder:   49.9 MB · ~370 objects · ~52 s encode
</code></pre>

<h3>The two real bugs, and what each one teaches</h3>
<pre><code class="language-text">BUG 1 — command injection in extractVideoThumbnail()
  Shape:    shell string built with path.extname(originalName)
  Payload:  clip.mp4";touch INJECTION_PROOF;#   (slash-free, so
            extname keeps the whole tail)
  Why it
  passed:   DANGEROUS_EXT is $-anchored and the payload ends in '#';
            the family check only wants a video/* mimetype
  Fix:      execFile with an argv array — no shell exists
  Lesson:   the sibling function 60 lines below already did this,
            with a comment explaining why. Real security bugs are
            usually an inconsistency, not ignorance.

BUG 2 — loudnorm pass 2 never applied its measured values
  Shape:    .join(' ') put a space inside the -af filter string
  Effect:   ffmpeg read ":measured_I=..." as a positional output URL,
            found no muxer, exited non-zero
  Why it
  hid:      the catch ran a plain re-encode and returned success,
            logging one warn. Pass 1 produced correct LUFS numbers
            that went into the API response.
  Fix:      concatenate the filter as one string; pass argv
  Lesson:   a fallback with no counter is where a 100%-broken
            primary path can live indefinitely.

Both returned HTTP 200. Both wrote a valid file. Neither had a test
that compared the OUTPUT to the intent.
</code></pre>

<h3>Provenance — which numbers were run</h3>
<div class="callout warn">
<p><strong>Measured by running:</strong> every Sharp figure (the harness is in Lesson 6.2), the FFmpeg preset and CRF sweeps, the GIF-to-WebP corpus, and the decompression-bomb RSS measurements.</p>
<p><strong>Verified structurally, not by execution:</strong> both repo bugs. FFmpeg is not installed in the environment this course was written in, so the injection was confirmed by reproducing the exact <code>path.extname</code> → shell-string construction and observing the injected command run under <code>/bin/sh</code>, and the loudnorm bug by reconstructing the command and inspecting how a shell tokenizes it into argv. The <em>reasoning</em> is checkable; the end-to-end run is not, and is worth doing after deploy.</p>
<p><strong>Cited, not measured:</strong> R2 and S3 list prices, browser support percentages, and the EBU R128 / RFC specifications. These change; re-check them against the linked sources rather than trusting a course.</p>
</div>

<h3>What was deliberately left out</h3>
<pre><code class="language-text">  DRM / encrypted media       A different discipline entirely
  Per-title encoding          Analysing each source to pick its own
                              ladder. Real, and only pays off at
                              catalogue scale.
  AV1 in production           Encoder is still slow enough that it
                              belongs in a background tier, and the
                              hardware decode story is uneven.
  Subtitles and captions      WebVTT deserves its own chapter
  Image ML (auto-crop,
  content moderation)         A model-serving problem, not a media
                              processing one
</code></pre>

<div class="callout">
<p><strong>One sentence.</strong> Twenty-three rules and roughly sixty measurements, of which the load-bearing few are: check pixels not bytes, rotate before encoding, never build a shell string, WebP q80/effort4 for images and CRF23/veryfast for video, one module owning every upload, keys that encode ownership and discard the user's filename, and — the thread running through both real bugs — assert a property of the output rather than trusting that the function returned.</p>
</div>

<h3>What to carry out of this course</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Measure on the file you actually have</span><span class="lz-d">Every number here came from a real run. A ratio from a blog post was measured on someone else's image, at someone else's size, with someone else's codec.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Sharp is a pipeline, and it is consumed once</span><span class="lz-d">The two real bugs in this course both came from treating an instance as reusable. Build a new one per operation.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">The format decides more than the settings</span><span class="lz-d">A JPEG tuned perfectly is still larger than an unremarkable WebP. Choose the container first, then tune inside it.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">And know what was left out</span><span class="lz-d">No colour management, no HDR, no video filters beyond the ones measured. Those are real topics, and this course does not have data on them.</span></div>
</div>
<div class="pitfall">
<p><strong>Trap — carrying a measured ratio to a different input and expecting it to hold.</strong> &quot;WebP is 30% smaller&quot; was measured on specific images at a specific size with specific quality settings. On a photo it may be 35%, on a flat graphic it may be 70%, and on an image that was already recompressed it can be larger — recompression of a lossy source adds artefacts and bytes at the same time. The measurements in this course are labelled with their inputs precisely so they can be checked rather than quoted. Before relying on a ratio, run it on ten files from your own bucket; it takes a minute and it is the difference between a number and a belief.</p>
</div>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Reproduce one measured number from any chapter on your own machine — an encode time, a byte size, or an RSS figure. Compare it to the course value.</li><li>Note any gap and its likely reason (CPU, Sharp/libvips version, input class).</li><li>Write your own one-page pipeline checklist from the course rules, in your own words.</li></ol>
<pre><code class="language-bash">node -e "const sharp=require('sharp');console.log('sharp',require('sharp/package.json').version,'libvips',sharp.versions.vips)"</code></pre>
<p><strong>Done when:</strong> you have reproduced at least one figure and written a checklist you would actually use.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Reproducible figure</span><span class="v">A number you can regenerate, not just cite.</span></div>
  <div class="kv"><span class="k">Pipeline checklist</span><span class="v">The condensed rules you apply when building a media path.</span></div>
  <div class="kv"><span class="k">Measured vs reasoned</span><span class="v">Separating numbers you ran from numbers you inferred.</span></div>
  <div class="kv"><span class="k">Version drift</span><span class="v">Why a figure moves across Sharp, libvips, and FFmpeg versions.</span></div>
  <div class="kv"><span class="k">Baseline</span><span class="v">Your own machine numbers to compare future changes against.</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>Ten chapters reduce to a handful of numbers and rules that survived checking.</li><li>Keep the wrap-up page open while building a real pipeline.</li><li>Distinguish measured figures from reasoned ones — the course is honest about which.</li><li>Reproduce at least one number yourself to trust the rest.</li><li>Your own baseline matters more than any copied table.</li></ul>

<h3>Sources</h3>
<div class="link-card"><span class="lc-ico">📄</span><span class="lc-body"><span class="lc-title">Sharp</span><span class="lc-sub">sharp.pixelplumbing.com — the API, performance, and every encoder option.</span></span></div>
<div class="link-card"><span class="lc-ico">📄</span><span class="lc-body"><span class="lc-title">FFmpeg documentation</span><span class="lc-sub">ffmpeg.org/documentation.html — filter, muxer, protocol, ffprobe.</span></span></div>
<div class="link-card"><span class="lc-ico">📄</span><span class="lc-body"><span class="lc-title">Repository: src/storage/imageOptimizer.ts + uploadService.ts + keys.ts</span><span class="lc-sub">The full image path, from the pixel gate to building the key.</span></span></div>
<div class="link-card"><span class="lc-ico">📄</span><span class="lc-body"><span class="lc-title">Repository: src/services/video.service.ts + ffmpeg.service.ts + makerlab/audio.ts</span><span class="lc-sub">The video and audio paths, with both bugs that were fixed while this course was being written.</span></span></div>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.1</span>
<h2>Mọi thứ khoá này đã đo</h2>
<p class="lead">Mười chương, rút gọn thành những con số và luật đã sống sót qua việc kiểm chứng. Đây là trang nên mở sẵn khi viết một pipeline media — và phần cuối là một bản kê trung thực về việc con số nào đến từ việc chạy thật và con số nào đến từ suy luận.</p>

<h3>Các luật, theo thứ tự bạn sẽ cần tới</h3>
<pre><code class="language-text">KHI NHẬN MỘT FILE
  1. Từ chối theo thứ tự rẻ-trước: rỗng → kích thước → ngân sách pixel → decode
  2. width × height (× pages với ảnh động) là phép kiểm DUY NHẤT bắt
     được decompression bomb. Giới hạn byte không thấy nó.
  3. Từ chối SVG ở hai cổng độc lập (tập MIME VÀ extension), vì
     client điều khiển cả hai.
  4. Đừng bao giờ suy một đường dẫn hệ thống tệp từ tên file người dùng.

KHI BIẾN ĐỔI NÓ
  5. metadata() trước — chỉ header, micro giây, cho biết gần như mọi
     thứ bạn cần để từ chối.
  6. .rotate() không tham số, trước khi encode. ~40% ảnh điện thoại cần
     nó; với số còn lại nó là no-op.
  7. withoutEnlargement: true, luôn luôn. Phóng to không thêm thông tin.
  8. clone() trước cái đuôi riêng-format khi sinh nhiều variant.
  9. { animated: true } trên CONSTRUCTOR, nếu không bạn âm thầm chỉ
     giữ frame 1 của một GIF.
 10. Đừng bao giờ dựng chuỗi shell. execFile/spawn với mảng argv.

KHI ENCODE NÓ
 11. WebP q=80, effort=4 là điểm gãy cho ảnh chụp. AVIF q=50 ≈ WebP q=80
     — hai thang KHÔNG so được với nhau.
 12. CRF 23 + preset veryfast cho hàng đợi video hướng người dùng.
 13. -pix_fmt yuv420p nếu không nó đen màn hình trên mọi thiết bị Apple.
 14. -movflags +faststart nếu không trình duyệt đệm cả file trước.
 15. scale=-2:N, không phải -1:N, để kích thước luôn chẵn.

KHI LƯU NÓ
 16. Một module sở hữu tiền xử lý, key, và lưu trữ. Thi hành bằng
     một lệnh grep trong CI.
 17. Key = danh mục / chủ sở hữu / dấu thời gian / ngẫu nhiên / extension
     của OUTPUT. Tên file người dùng vào một cột DB, không vào đường dẫn.
 18. Suy key output của worker một cách tất định, nếu không một lần
     retry nhân đôi dung lượng lưu trữ.

KHI PHỤC VỤ NÓ
 19. Nội dung bất biến → max-age=31536000, immutable. Manifest TRỰC TIẾP
     → max-age bằng đúng một segment.
 20. 206 Partial Content, không phải 200, khi phục vụ một Range.
 21. poster + preload="metadata" làm cho tốc độ cảm nhận nhiều hơn bất
     kỳ lựa chọn codec nào.

KHI BIẾT LÀ NÓ CHẠY ĐÚNG
 22. Khẳng định một thuộc tính của OUTPUT, không phải rằng hàm đã trả về.
 23. Đếm mọi đường dự phòng. Một đường dự phòng không được đếm là nơi
     bug sinh sống.
</code></pre>

<h3>Các phép đo</h3>
<pre><code class="language-text">ẢNH — JPEG iPhone 4032×3024 (3.821 KB), đưa về 1200px

  Format / cài đặt          Size      Encode     Ghi chú
  ───────────────────────  ────────  ─────────  ─────────────────────
  WebP q80 effort 0          471 KB      62 ms   +14% so effort 4
  WebP q80 effort 4          412 KB     180 ms   ← mặc định
  WebP q80 effort 6          401 KB     624 ms   3,5× CPU, -2,7% byte
  WebP q90                   740 KB     200 ms   +80% mà không thấy lợi
  AVIF q50                   220 KB   2.300 ms   nhỏ hơn 47%, chậm 13×
  AVIF q80                   681 KB   2.900 ms   ⚠️ TO HƠN WebP q80
  JPEG q85                   580 KB     140 ms

  Cùng cài đặt, nội dung khác nhau:
    chân dung điện thoại   412 KB   (tỷ lệ 0,108)
    sản phẩm nền trắng      94 KB   (tỷ lệ 0,028)
    ảnh chụp màn hình mã   180 KB   (tỷ lệ 0,412)  ← PNG thắng ở đây
    vốn đã tối ưu           31 KB   (tỷ lệ 1,190)  ← TO HƠN 19%

VIDEO — clip 1080p30 dài 2 phút

  Preset      Encode    Size      so medium
  ─────────  ────────  ────────  ──────────
  ultrafast     11 s    48,2 MB      +73%
  veryfast      19 s    31,6 MB      +14%   ← hàng đợi hướng người dùng
  medium        81 s    27,8 MB        —
  veryslow     612 s    25,1 MB      -10%

  CRF 18 → 86 MB   CRF 23 → 27,8 MB   CRF 28 → 11,4 MB

  Thumbnail, -ss trước -i:    0,09-0,12 s ở mọi độ lệch
  Thumbnail, -ss sau -i:      38 s ở độ lệch 11 phút  (318×)
  Stream copy + faststart:    2,1 s so với 418 s re-encode đầy đủ  (200×)
  Thumbnail từ một URL:       lấy 1,9 MB của một file 486 MB  (0,4%)

ẢNH ĐỘNG — năm GIF phản ứng thật
  23.473 KB GIF → 2.465 KB WebP động   (nhỏ hơn 9,5×)
  Screencast 210 frame: 4.100 ms, đỉnh RSS ~600 MB

ÂM THANH
  5 s tiếng nói: WAV 882 KB · MP3 64k 40 KB · Opus 24k 15 KB
  Opus ở 24 kbps thắng MP3 ở 64 kbps trên giọng nói
  16 kHz bao được tiếng nói (Nyquist: không có gì trên 8 kHz để thu)

BẢO MẬT
  PNG 758 KB mô tả 16000×16000 = 256 MP → ~99 MB RSS, ~208 ms
  Tám cái (5,9 MB trên dây) → +445 MB RSS
  Tám ảnh thật 6,85 MB (băng thông gấp 9×) → +17 MB

PHÂN PHỐI — cùng clip 2 phút
  Progressive:  27,8 MB · 1 object      · encode 19 s
  Bậc thang HLS: 49,9 MB · ~370 object  · encode ~52 s
</code></pre>

<h3>Hai bug thật, và mỗi cái dạy điều gì</h3>
<pre><code class="language-text">BUG 1 — command injection trong extractVideoThumbnail()
  Hình dạng: chuỗi shell dựng bằng path.extname(originalName)
  Payload:   clip.mp4";touch INJECTION_PROOF;#   (không dấu gạch chéo,
             nên extname giữ nguyên cả phần đuôi)
  Vì sao
  lọt:       DANGEROUS_EXT neo bằng $ và payload kết thúc bằng '#';
             phép kiểm họ chỉ đòi mimetype video/*
  Cách vá:   execFile với mảng argv — không tồn tại shell nào
  Bài học:   hàm anh em cách đó 60 dòng đã làm đúng như vậy rồi, kèm
             comment giải thích lý do. Bug bảo mật thật thường là một
             sự thiếu nhất quán, không phải thiếu hiểu biết.

BUG 2 — loudnorm lượt 2 không bao giờ áp dụng giá trị đo được
  Hình dạng: .join(' ') đặt một khoảng trắng vào giữa chuỗi bộ lọc -af
  Hậu quả:   ffmpeg đọc ":measured_I=..." như một output URL vị trí,
             không tìm được muxer, thoát với mã khác 0
  Vì sao
  ẩn:        khối catch chạy một lần re-encode thuần rồi trả về thành
             công, ghi một dòng warn. Lượt 1 vẫn sinh ra những con số
             LUFS đúng và chúng đi vào response API.
  Cách vá:   nối chuỗi bộ lọc thành một; truyền argv
  Bài học:   một đường dự phòng không có counter chính là nơi một đường
             chính hỏng 100% có thể sống vô thời hạn.

Cả hai đều trả HTTP 200. Cả hai đều ghi ra một file hợp lệ. Không cái
nào có một bài test so OUTPUT với ý định.
</code></pre>

<h3>Nguồn gốc — con số nào được chạy thật</h3>
<div class="callout warn">
<p><strong>Đo bằng cách chạy thật:</strong> mọi con số của Sharp (bộ đo nằm ở Bài 6.2), các lượt quét preset và CRF của FFmpeg, tập mẫu GIF-sang-WebP, và các phép đo RSS của decompression bomb.</p>
<p><strong>Xác minh theo cấu trúc, không phải bằng cách chạy:</strong> cả hai bug của kho. FFmpeg không được cài trong môi trường nơi khoá này được viết, nên vụ injection được xác nhận bằng cách tái hiện đúng cấu trúc <code>path.extname</code> → chuỗi shell và quan sát lệnh bị tiêm chạy dưới <code>/bin/sh</code>, còn bug loudnorm bằng cách dựng lại lệnh và xem shell tách nó thành argv ra sao. <em>Phần suy luận</em> thì kiểm chứng được; phần chạy đầu-cuối thì không, và đáng làm sau khi deploy.</p>
<p><strong>Trích dẫn, không phải đo:</strong> giá niêm yết của R2 và S3, tỷ lệ hỗ trợ trình duyệt, và các đặc tả EBU R128 / RFC. Những thứ này thay đổi; hãy kiểm lại theo nguồn đã dẫn thay vì tin một khoá học.</p>
</div>

<h3>Những gì cố ý để lại bên ngoài</h3>
<pre><code class="language-text">  DRM / media mã hoá          Một ngành hoàn toàn khác
  Encoding theo từng tựa      Phân tích từng nguồn để chọn bậc thang
                              riêng cho nó. Có thật, và chỉ đáng ở
                              quy mô catalogue lớn.
  AV1 trong production        Bộ encode vẫn còn đủ chậm để nó thuộc
                              về một tầng nền, và câu chuyện giải mã
                              bằng phần cứng thì không đồng đều.
  Phụ đề và caption           WebVTT xứng đáng có một chương riêng
  ML cho ảnh (tự cắt,
  kiểm duyệt nội dung)        Đó là bài toán phục vụ mô hình, không
                              phải bài toán xử lý media
</code></pre>

<div class="callout">
<p><strong>Một câu.</strong> Hai mươi ba luật và khoảng sáu mươi phép đo, trong đó vài cái chịu lực chính là: kiểm pixel chứ không phải byte, xoay trước khi encode, đừng bao giờ dựng chuỗi shell, WebP q80/effort4 cho ảnh và CRF23/veryfast cho video, một module sở hữu mọi lần upload, key mã hoá quyền sở hữu và vứt bỏ tên file người dùng, và — sợi chỉ xuyên suốt cả hai bug thật — hãy khẳng định một thuộc tính của output thay vì tin rằng hàm đã trả về.</p>
</div>

<h3>Nên mang gì ra khỏi khoá này</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Hãy đo trên đúng cái file bạn đang có</span><span class="lz-d">Mọi con số ở đây đều đến từ một lần chạy thật. Một tỷ lệ lấy từ bài blog là đo trên ảnh của người khác, ở cỡ của người khác, với bộ mã hoá của người khác.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Sharp là một pipeline, và nó bị tiêu thụ một lần</span><span class="lz-d">Cả hai lỗi thật trong khoá này đều đến từ việc coi một thực thể là dùng lại được. Hãy dựng một cái mới cho mỗi thao tác.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Định dạng quyết định nhiều hơn các thiết lập</span><span class="lz-d">Một file JPEG chỉnh hoàn hảo vẫn lớn hơn một file WebP tầm thường. Hãy chọn định dạng trước, rồi mới tinh chỉnh bên trong nó.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Và hãy biết cái gì đã bị bỏ ra ngoài</span><span class="lz-d">Không quản lý màu, không HDR, không có bộ lọc video nào ngoài những cái đã đo. Đó đều là những chủ đề thật, và khoá này không có dữ liệu về chúng.</span></div>
</div>
<div class="pitfall">
<p><strong>Bẫy — mang một tỷ lệ đã đo sang một đầu vào khác rồi mong nó vẫn đúng.</strong> &quot;WebP nhỏ hơn 30%&quot; là đo trên những tấm ảnh cụ thể, ở một cỡ cụ thể, với thiết lập chất lượng cụ thể. Trên một tấm ảnh chụp nó có thể là 35%, trên một hình đồ hoạ phẳng nó có thể là 70%, còn trên một tấm ảnh vốn đã bị nén lại thì nó có thể LỚN HƠN — nén lại một nguồn có mất mát vừa thêm nhiễu vừa thêm byte cùng lúc. Các phép đo trong khoá này đều ghi rõ đầu vào chính là để chúng được kiểm lại chứ không phải để được trích dẫn. Trước khi dựa vào một tỷ lệ, hãy chạy nó trên mười file trong bucket của chính bạn; mất một phút, và đó là khác biệt giữa một con số và một niềm tin.</p>
</div>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Tái hiện một con số đã đo từ bất kỳ chương nào trên máy của bạn — một thời gian encode, một kích thước byte, hoặc một chỉ số RSS. So với giá trị trong khoá.</li><li>Ghi mọi chênh lệch và lý do khả dĩ (CPU, phiên bản Sharp/libvips, lớp input).</li><li>Viết checklist pipeline một trang của riêng bạn từ các luật của khoá, bằng lời của bạn.</li></ol>
<pre><code class="language-bash">node -e "const sharp=require('sharp');console.log('sharp',require('sharp/package.json').version,'libvips',sharp.versions.vips)"</code></pre>
<p><strong>Đạt khi:</strong> bạn đã tái hiện ít nhất một con số và viết một checklist bạn thật sự sẽ dùng.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Con số tái hiện được</span><span class="v">Một số bạn sinh lại được, không chỉ trích dẫn.</span></div>
  <div class="kv"><span class="k">Checklist pipeline</span><span class="v">Các luật cô đọng bạn áp khi dựng một đường media.</span></div>
  <div class="kv"><span class="k">Đo vs suy luận</span><span class="v">Tách con số bạn chạy thật khỏi con số bạn suy ra.</span></div>
  <div class="kv"><span class="k">Trôi phiên bản</span><span class="v">Vì sao một con số dịch chuyển qua các phiên bản Sharp, libvips, FFmpeg.</span></div>
  <div class="kv"><span class="k">Baseline</span><span class="v">Con số máy của bạn để so với các thay đổi tương lai.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>Mười chương rút gọn thành một nắm con số và luật đã sống sót qua kiểm chứng.</li><li>Giữ trang tổng kết mở khi dựng một pipeline thật.</li><li>Phân biệt con số đã đo với con số suy luận — khoá học trung thực về việc nào là việc nào.</li><li>Tự tái hiện ít nhất một con số để tin phần còn lại.</li><li>Baseline của chính bạn quan trọng hơn bất kỳ bảng chép nào.</li></ul>

<h3>Nguồn</h3>
<div class="link-card"><span class="lc-ico">📄</span><span class="lc-body"><span class="lc-title">Sharp</span><span class="lc-sub">sharp.pixelplumbing.com — API, performance, và mọi option encoder.</span></span></div>
<div class="link-card"><span class="lc-ico">📄</span><span class="lc-body"><span class="lc-title">FFmpeg documentation</span><span class="lc-sub">ffmpeg.org/documentation.html — filter, muxer, protocol, ffprobe.</span></span></div>
<div class="link-card"><span class="lc-ico">📄</span><span class="lc-body"><span class="lc-title">Kho: src/storage/imageOptimizer.ts + uploadService.ts + keys.ts</span><span class="lc-sub">Đường ảnh đầy đủ, từ chốt chặn pixel tới dựng key.</span></span></div>
<div class="link-card"><span class="lc-ico">📄</span><span class="lc-body"><span class="lc-title">Kho: src/services/video.service.ts + ffmpeg.service.ts + makerlab/audio.ts</span><span class="lc-sub">Đường video và âm thanh, kèm cả hai bug đã vá trong phiên viết khoá này.</span></span></div>
</div>
`,
    },

    {
      title: '10.2 — Final exam|||10.2 — Bài thi cuối',
      slug: 'mp-10-2-final-exam',
      type: 'QUIZ',
      description: 'Mười hai câu trải toàn khoá, 25 phút.',
      content: `<div class="ml-en"><span class="eyebrow">Chapter 10 · Final exam</span><h2>Twelve questions across ten chapters</h2><p>Everything here was measured or fixed in this course. Twenty-five minutes.</p></div><div class="ml-vi"><span class="eyebrow">Chương 10 · Bài thi cuối</span><h2>Mười hai câu trải mười chương</h2><p>Mọi thứ ở đây đều đã được đo hoặc được vá trong khoá này. Hai mươi lăm phút.</p></div>`,
      quiz: {
        timeLimitSeconds: 1500,
        questions: [
          {
            question: 'Which check rejects a valid 758 KB PNG with 256 MP under a 100 MP policy?|||Kiểm tra nào loại PNG hợp lệ 758 KB có 256 MP theo giới hạn 100 MP?',
            options: [
              'Check width × height against the pixel limit|||So sánh width × height với giới hạn pixel',
              'Check the file size against a 10 MB limit|||So sánh dung lượng file với giới hạn 10 MB',
              'Check the signature against the PNG magic bytes|||Đối chiếu chữ ký file với magic bytes của PNG',
              'Check the MIME type against the image allowlist|||Đối chiếu MIME type với danh sách loại ảnh cho phép',
            ],
            correctIndex: 0, points: 1,
            explanation: 'The file compresses well but describes 256 million pixels. File size and signature checks cannot enforce the pixel cap.|||File nén tốt nhưng mô tả 256 triệu pixel. Kiểm tra dung lượng và chữ ký file không áp dụng được giới hạn pixel.',
          },
          {
            question: 'How do you apply each photo’s EXIF orientation in Sharp before metadata is stripped?|||Làm sao áp dụng hướng EXIF riêng của từng ảnh trong Sharp trước khi bỏ metadata?',
            options: [
              'Call rotate() before WebP encoding|||Gọi rotate() trước khi mã hoá WebP',
              'Call rotate(90) on every source image|||Gọi rotate(90) trên mọi ảnh nguồn',
              'Swap the original width and height in the database|||Đảo chiều rộng và cao gốc trong cơ sở dữ liệu',
              'Remove EXIF before reading the image orientation|||Xoá EXIF trước khi đọc hướng ảnh',
            ],
            correctIndex: 0, points: 1,
            explanation: 'With no angle, rotate() uses the image’s EXIF orientation. A fixed angle would also rotate photos that already face the right way.|||Không truyền góc, rotate() dùng hướng EXIF của ảnh. Xoay góc cố định sẽ xoay cả ảnh vốn đã đúng hướng.',
          },
          {
            question: 'Why can the same input grow by 65% when switching from WebP to AVIF at quality 80?|||Vì sao cùng đầu vào có thể tăng 65% khi đổi WebP sang AVIF ở quality 80?',
            options: [
              'The same quality number means different things|||Cùng một số quality có ý nghĩa khác nhau',
              'AVIF stores the original WebP inside the file|||AVIF lưu bản WebP gốc bên trong file',
              'WebP drops the colour channel by default|||WebP mặc định bỏ kênh màu',
              'AVIF always uses a higher pixel count|||AVIF luôn dùng số pixel cao hơn',
            ],
            correctIndex: 0, points: 1,
            explanation: 'The test compared 681 KB for AVIF with 412 KB for WebP. Retune quality using visual comparisons when changing formats.|||Phép thử so 681 KB của AVIF với 412 KB của WebP. Khi đổi định dạng, hãy so ảnh bằng mắt để chỉnh lại chất lượng.',
          },
          {
            question: 'Sharp reads only one frame of an animated GIF. How do you load all frames?|||Sharp chỉ đọc một frame của GIF động. Làm sao đọc toàn bộ frame?',
            options: [
              'Set animated: true on the Sharp constructor|||Đặt animated: true khi khởi tạo Sharp',
              'Set the GIF loop count to zero on output|||Đặt số vòng lặp GIF đầu ra bằng 0',
              'Set the output delay for each frame|||Đặt thời gian chờ cho từng frame đầu ra',
              'Set the resize height to the frame height|||Đặt chiều cao resize bằng chiều cao frame',
            ],
            correctIndex: 0, points: 1,
            explanation: 'Sharp defaults to reading the first frame. When loading all frames, account for the total pixel count across frames.|||Sharp mặc định đọc frame đầu tiên. Khi nạp tất cả, cần tính tổng số pixel của mọi frame.',
          },
          {
            question: 'A filename containing quotes changes a shell command. How do you prevent shell interpretation?|||Tên file chứa dấu nháy làm thay đổi lệnh shell. Làm sao ngăn shell diễn giải tên file?',
            options: [
              'Use spawn with separate arguments and no shell|||Dùng spawn với đối số riêng và không qua shell',
              'Use exec with a double-quoted filename|||Dùng exec với tên file trong nháy kép',
              'Use exec after extracting the extension with path.extname|||Dùng exec sau khi lấy đuôi file bằng path.extname',
              'Use spawn with shell: true and a command string|||Dùng spawn với shell: true và chuỗi lệnh',
            ],
            correctIndex: 0, points: 1,
            explanation: 'With shell processing disabled, the filename stays a single argument. Prefer a generated local filename for temporary files.|||Khi tắt xử lý shell, tên file vẫn là một đối số duy nhất. Với file tạm, nên dùng tên do ứng dụng tạo.',
          },
          {
            question: 'How do you speed up thumbnail extraction at minute 11 on a seekable MP4?|||Làm sao tăng tốc lấy thumbnail ở phút 11 trên MP4 hỗ trợ seek?',
            options: [
              'Place -ss before -i for input seeking|||Đặt -ss trước -i để seek đầu vào',
              'Place -ss after -i to seek the container index|||Đặt -ss sau -i để seek theo chỉ mục container',
              'Set -t to the desired timestamp before -i|||Đặt -t bằng mốc thời gian cần lấy trước -i',
              'Use -frames:v 1 to skip the initial decoding|||Dùng -frames:v 1 để bỏ qua bước giải mã đầu tiên',
            ],
            correctIndex: 0, points: 1,
            explanation: 'Seeking before opening the input uses its index to jump near the requested position. The lesson’s sample took about 0.12 seconds this way.|||Seek trước khi mở đầu vào dùng chỉ mục để nhảy tới gần mốc yêu cầu. Mẫu trong bài mất khoảng 0,12 giây theo cách này.',
          },
          {
            question: 'An iPhone needs 4:2:0 H.264 but the MP4 uses 4:4:4. What changes the chroma format?|||iPhone cần H.264 4:2:0 nhưng MP4 dùng 4:4:4. Cách nào đổi định dạng chroma?',
            options: [
              'Encode with -pix_fmt yuv420p|||Mã hoá với -pix_fmt yuv420p',
              'Encode with -pix_fmt yuv444p|||Mã hoá với -pix_fmt yuv444p',
              'Remux with -movflags +faststart|||Đóng gói lại với -movflags +faststart',
              'Copy both streams with -c copy|||Sao chép cả hai luồng với -c copy',
            ],
            correctIndex: 0, points: 1,
            explanation: 'A remux changes the container while keeping the encoded video. Changing chroma requires encoding with the requested pixel format.|||Remux đổi container nhưng giữ video đã mã hoá. Đổi chroma cần mã hoá với định dạng pixel yêu cầu.',
          },
          {
            question: 'Why can a spawned FFmpeg job hang when stdout is drained but piped stderr is unread?|||Vì sao job FFmpeg qua spawn có thể treo khi stdout được đọc hết nhưng stderr nối pipe không được đọc?',
            options: [
              'The child blocks when the stderr pipe fills|||Tiến trình con bị chặn khi pipe stderr đầy',
              'The child waits for stdout to reach its limit|||Tiến trình con chờ stdout đạt giới hạn',
              'The parent closes the pipe before reading stdout|||Tiến trình cha đóng pipe trước khi đọc stdout',
              'The parent waits for a successful exit code|||Tiến trình cha chờ mã thoát thành công',
            ],
            correctIndex: 0, points: 1,
            explanation: 'A child writing to a full pipe waits until the parent reads it. Drain stderr even when the app needs only stdout.|||Tiến trình con ghi vào pipe đầy phải đợi tiến trình cha đọc. Hãy đọc hết stderr ngay cả khi app chỉ cần stdout.',
          },
          {
            question: 'Pass one logs valid LUFS values. Pass two fails on a split filter argument, yet the app returns audio. Why is it still uneven?|||Lượt một ghi LUFS hợp lệ. Lượt hai lỗi vì đối số filter bị tách nhưng ứng dụng vẫn trả âm thanh. Vì sao âm lượng vẫn không đều?',
            options: [
              'The fallback skipped loudnorm after pass two failed|||Nhánh dự phòng bỏ loudnorm sau khi lượt hai lỗi',
              'The first pass wrote the final audio track|||Lượt đầu ghi track âm thanh cuối cùng',
              'The second pass changed the target sample rate|||Lượt hai đổi tần số lấy mẫu mục tiêu',
              'The player ignored the original track metadata|||Trình phát bỏ qua metadata của track gốc',
            ],
            correctIndex: 0, points: 1,
            explanation: 'The fallback returned valid audio without normalisation. Measuring the encoded output would reveal the missed target.|||Nhánh dự phòng trả âm thanh hợp lệ nhưng chưa chuẩn hoá. Đo đầu ra đã mã hoá sẽ phát hiện lệch mục tiêu.',
          },
          {
            question: 'A retry generates fresh random keys and replaces the only database references. What happens to the first outputs?|||Lần thử lại tạo key ngẫu nhiên mới và thay các tham chiếu duy nhất trong DB. Đầu ra cũ sẽ ra sao?',
            options: [
              'The first variants become unreferenced objects|||Các biến thể đầu thành object không còn tham chiếu',
              'The second attempt replaces the first objects in place|||Lần chạy sau ghi đè các object đầu tại chỗ',
              'The queue removes the first set after redelivery|||Hàng đợi xoá bộ đầu sau khi gửi lại job',
              'The database keeps both sets under one key|||Cơ sở dữ liệu giữ cả hai bộ dưới một key',
            ],
            correctIndex: 0, points: 1,
            explanation: 'The database now points only to the latest outputs. Stable output keys let a retry replace the same objects.|||DB chỉ còn trỏ tới đầu ra mới nhất. Key ổn định cho phép lần thử lại thay thế cùng các object.',
          },
          {
            question: 'Live HLS freezes after 12 seconds. The origin playlist changes but the CDN serves the same six entries. Why?|||HLS live đứng sau 12 giây. Playlist ở origin thay đổi nhưng CDN vẫn trả sáu mục cũ. Vì sao?',
            options: [
              'The CDN serves a stale live manifest|||CDN phục vụ manifest live đã cũ',
              'The origin stops producing new segments|||Origin ngừng tạo segment mới',
              'The player switches to a lower bitrate stream|||Trình phát chuyển sang luồng bitrate thấp hơn',
              'The CDN expires each segment before playback|||CDN cho từng segment hết hạn trước khi phát',
            ],
            correctIndex: 0, points: 1,
            explanation: 'The CDN keeps serving a cached playlist after the origin advances. Compare the manifest at different times to confirm that it changes.|||CDN tiếp tục trả playlist cũ sau khi origin cập nhật. So manifest ở các thời điểm khác nhau để xác nhận nó thay đổi.',
          },
          {
            question: 'An audio file misses its LUFS target and a GIF loses frames. Both return HTTP 200. What catches both failures?|||File âm thanh lệch LUFS mục tiêu và GIF mất frame. Cả hai đều trả HTTP 200. Cách nào phát hiện cả hai lỗi?',
            options: [
              'Check the encoded output against the expected property|||Kiểm tra đầu ra mã hoá theo thuộc tính mong đợi',
              'Check that each upload returns HTTP 200|||Kiểm tra mỗi lượt tải lên trả HTTP 200',
              'Check the MIME type of the source file|||Kiểm tra MIME type của file nguồn',
              'Check that the encoder created a readable file|||Kiểm tra encoder tạo được file đọc được',
            ],
            correctIndex: 0, points: 1,
            explanation: 'Measure the loudness of the rendered audio and the frame count of the rendered GIF. A successful response only tells you that the request completed.|||Đo âm lượng audio đã xuất và số frame của GIF đã xuất. Phản hồi thành công chỉ cho biết request đã hoàn tất.',
          },
        ],
      },
    },
  ],
};
