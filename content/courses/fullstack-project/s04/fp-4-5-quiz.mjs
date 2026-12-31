/**
 * 4.5 — Kiểm tra Chương 4 (soạn 24/11/2026, agent fsp). BÀI THÊM (không có trong khung), slug mới fp-4-5-quiz.
 * 10 câu; đáp án dựa trên output chạy thật của bài 4.1–4.4 (Prisma 7.10.1, @aws-sdk 3.1176.0, MinIO RELEASE.2026-11-16, sharp 0.35.5).
 * Phân bố đáp án: A3 B2 C2 D3.
 */
export default {
  title: '4.5 — Chapter 4 quiz|||4.5 — Kiểm tra Chương 4',
  slug: 'fp-4-5-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: '10 câu tình huống: bản sửa bài ngây thơ (IDOR), 404 hay 403 với bài nháp, mass assignment, id sai kiểu thành 500, SDK không ký Content-Type, chữ ký không kiểm byte, tệp lai và bom giải nén, EXIF/GPS, thứ tự xoá dòng và ảnh, phép kiểm không thể trượt.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Check</span>
<h2>Check what stuck</h2>
<p class="lead">Ten situations taken from what actually happened while building ChiaSe's posts and images. Read every explanation, including for the questions you got right.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can show, with two users, why ownership must be checked on every object access.</li>
<li>I can draw the upload flow: ticket → PUT to storage → attach → gate → public.</li>
<li>I can read <code>X-Amz-SignedHeaders</code> and say what a presigned URL enforces.</li>
<li>I can explain what my image gate removes from a phone photo, and why.</li>
<li>My Checkpoint 4 passes 23/23 on a clean clone.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì</h2>
<p class="lead">Mười tình huống lấy từ chính những gì đã xảy ra khi dựng phần bài viết và ảnh của ChiaSe. Đọc mọi phần giải thích, kể cả câu bạn làm đúng.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi chỉ ra được, bằng hai người dùng, vì sao phải kiểm quyền sở hữu ở mọi lần truy cập đối tượng.</li>
<li>Tôi vẽ được luồng tải ảnh: vé → PUT lên kho → gắn bài → cánh cổng → công khai.</li>
<li>Tôi đọc được <code>X-Amz-SignedHeaders</code> và nói được presigned URL ép những gì.</li>
<li>Tôi giải thích được cánh cổng ảnh của mình xoá gì khỏi một tấm ảnh điện thoại, và vì sao.</li>
<li>Checkpoint 4 của tôi đạt 23/23 trên bản clone sạch.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'The first version of suaBai calls prisma.post.update({ where: { id }, data }) after requireAuth. A signed-in user sends PATCH to another author’s published post. What happened?|||Bản đầu của suaBai gọi prisma.post.update({ where: { id }, data }) sau requireAuth. Người dùng đã đăng nhập gửi PATCH vào bài đã đăng của người khác. Chuyện gì xảy ra?',
        options: [
          '401, requireAuth checks the author|||401, requireAuth kiểm tra tác giả',
          '200, the other user’s post changes|||200, bài của người khác bị sửa',
          '403, Prisma checks ownership automatically|||403, Prisma tự kiểm tra quyền sở hữu',
          '404, the post is hidden from the caller|||404, bài bị ẩn với người gọi',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Measured: 200. requireAuth only answers "who are you". Ownership must be checked for every object — ChiaSe puts it in the write itself: where { id, authorId }.|||VI: Đã đo: 200. requireAuth chỉ trả lời "bạn là ai". Quyền sở hữu phải được kiểm cho từng đối tượng — ChiaSe đặt nó ngay trong câu ghi: where { id, authorId }.',
      },
      {
        question: 'A user requests someone else’s draft via GET and PATCH. Why does ChiaSe return 404 instead of 403?|||Người dùng gọi GET và PATCH vào bản nháp của người khác. Vì sao ChiaSe trả 404 thay vì 403?',
        options: [
          'To reserve 403 for administrator routes|||Để dành mã 403 cho route quản trị',
          'To match Prisma’s P2025 error code|||Để khớp mã lỗi P2025 của Prisma',
          'To indicate that the draft was deleted|||Để báo bản nháp đã bị xoá',
          'To hide a private post’s existence|||Để giấu việc bài riêng tư tồn tại',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Status codes leak information. Drafts are invisible (404) to everyone but the author; published posts are visible, so a write by someone else is honestly 403.|||VI: Mã trạng thái cũng làm lộ thông tin. Bài nháp vô hình (404) với mọi người trừ tác giả; bài đã đăng thì ai cũng thấy, nên người khác sửa thì trả lời thật là 403.',
      },
      {
        question: 'POST /api/posts with body {"title":"…","body":"…","authorId":"<someone else>"}. What does ChiaSe do, and why?|||POST /api/posts với body {"title":"…","body":"…","authorId":"<người khác>"}. ChiaSe làm gì, và vì sao?',
        options: [
          '400, the strict schema rejects authorId|||400, schema strict từ chối authorId',
          '201, the supplied authorId becomes the owner|||201, authorId được gửi trở thành chủ bài',
          '201, the server ignores authorId|||201, server bỏ qua authorId',
          '403, the token belongs to a different author|||403, token thuộc về tác giả khác',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Measured: 400 "Unrecognized key: authorId". A plain z.object would silently drop it (also safe); strict makes frontend bugs visible. Passing req.body straight to prisma.create would have been the vulnerability.|||VI: Đã đo: 400 "Unrecognized key: authorId". z.object thường sẽ lặng lẽ bỏ trường đó (cũng an toàn); strict làm bug frontend lộ ra. Đưa thẳng req.body vào prisma.create mới là lỗ hổng.',
      },
      {
        question: 'Before validateIdParam existed, GET /api/posts/abc returned…|||Trước khi có validateIdParam, GET /api/posts/abc trả về…',
        options: [
          '404 after a lookup with no matches|||404 sau khi tìm không thấy bài',
          '400 after a Zod validation error|||400 sau lỗi kiểm tra của Zod',
          '500 after a UUID conversion error|||500 sau lỗi chuyển đổi UUID',
          '200 with an empty object in the body|||200 với đối tượng rỗng trong body',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Measured: 500, with "invalid input syntax for type uuid" in the log. A typed URL must never produce a 500; validate parameters before querying.|||VI: Đã đo: 500, log có "invalid input syntax for type uuid". URL gõ tay không bao giờ được sinh ra 500; kiểm tham số trước khi truy vấn.',
      },
      {
        question: 'In the lesson’s AWS SDK v3 test, what did X-Amz-SignedHeaders cover for a PUT with ContentType and ContentLength?|||Trong phép thử AWS SDK v3 của bài, X-Amz-SignedHeaders bao gồm gì với PUT có ContentType và ContentLength?',
        options: [
          'content-type;host, size can change|||content-type;host, kích thước có thể đổi',
          'content-length;content-type;host, both fixed|||content-length;content-type;host, cả hai cố định',
          'host alone, both values can change|||chỉ host, cả hai giá trị có thể đổi',
          'content-length;host, MIME type can change|||content-length;host, kiểu MIME có thể đổi',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Measured with SDK 3.1176.0: content-length;host. HTML sent as text/html → 200, and the storage kept ContentType = text/html. With signableHeaders including content-type, a different type gives 403 SignatureDoesNotMatch. Always read the URL, not only the docs.|||VI: Đo với SDK 3.1176.0: content-length;host. HTML gửi dạng text/html → 200, và kho lưu ContentType = text/html. Có signableHeaders gồm content-type thì khác loại ra 403 SignatureDoesNotMatch. Luôn đọc chính URL, không chỉ đọc tài liệu.',
      },
      {
        question: 'In the lab, a signed PUT declares image/jpeg but sends HTML bytes with matching headers. What does storage do?|||Trong lab, PUT đã ký khai image/jpeg nhưng gửi byte HTML với header khớp chữ ký. Kho xử lý thế nào?',
        options: [
          'It accepts the bytes under the signed header|||Kho lưu trữ nhận dữ liệu theo header đã ký',
          'It rejects the bytes with a 403 for invalid JPEG|||Kho từ chối dữ liệu với mã 403 vì JPEG không hợp lệ',
          'It converts the content to JPEG before saving|||Kho chuyển nội dung sang JPEG trước khi lưu',
          'It stores the file under the detected HTML type|||Kho lưu tệp theo kiểu HTML tự phát hiện',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Measured: 200. That is why uploads land in a private tmp/ area and duyetAnh checks magic bytes and decodes the image for real; Checkpoint 4 asserts this file is refused with ANH_SAI_DINH_DANG.|||VI: Đã đo: 200. Vì thế ảnh rơi vào vùng riêng tư tmp/ và duyetAnh kiểm magic bytes rồi giải mã thật; Checkpoint 4 khẳng định tệp này bị từ chối với ANH_SAI_DINH_DANG.',
      },
      {
        question: 'A file starts with FF D8 FF E0 and then contains <html><script>…. Which step of duyetAnh stops it?|||Một tệp mở đầu bằng FF D8 FF E0 rồi chứa <html><script>…. Bước nào của duyetAnh chặn nó?',
        options: [
          'The initial magic-byte check|||Bước kiểm tra byte đầu tệp',
          'The image decode by sharp|||Bước giải mã ảnh bằng sharp',
          'The HEAD request for metadata|||Bước lấy metadata bằng HEAD',
          'The check of the declared MIME type|||Bước kiểm tra kiểu MIME khai báo',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: A hybrid file defeats a header-only check. Decoding and re-encoding is the real proof. Note the fix in 4.3: the response says "Tệp không phải ảnh đọc được" — the libvips message stays in the server log.|||VI: Tệp lai đánh bại phép kiểm chỉ nhìn phần đầu. Giải mã và mã hoá lại mới là bằng chứng thật. Nhớ bản sửa ở 4.3: response chỉ nói "Tệp không phải ảnh đọc được" — thông báo của libvips nằm lại trong log máy chủ.',
      },
      {
        question: 'Which file had the highest memory peak in the 10,000×10,000 pixel test?|||Tệp nào có đỉnh RAM cao nhất trong phép thử 10.000×10.000 pixel?',
        options: [
          'Plain PNG, 4 GB peak|||PNG thường, đỉnh 4 GB',
          'JPEG with Orientation=6, 2 GB peak|||JPEG có Orientation=6, đỉnh 2 GB',
          'Interlaced PNG, 203 MB peak|||PNG xen kẽ, đỉnh 203 MB',
          'Plain PNG, under 20 MB peak|||PNG thường, đỉnh dưới 20 MB',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Plain PNG ≈112 MB peak/0.36 s and JPEG ≈103 MB/0.25 s (streamed); the interlaced PNG ≈203 MB/1.27 s. Twenty at once would exceed a 2 GB VPS. ChiaSe sets limitInputPixels to 40 million.|||VI: PNG thường ≈ đỉnh 112 MB/0,36 s và JPEG ≈103 MB/0,25 s (xử lý theo luồng); PNG xen kẽ ≈203 MB/1,27 s. Hai mươi tệp cùng lúc sẽ vượt một VPS 2 GB. ChiaSe đặt limitInputPixels 40 triệu.',
      },
      {
        question: 'Deleting a post: why does ChiaSe delete the database row FIRST and the image SECOND?|||Xoá bài: vì sao ChiaSe xoá dòng CSDL TRƯỚC và xoá ảnh SAU?',
        options: [
          'A storage failure leaves an unused file|||Lỗi kho ảnh chỉ để lại tệp thừa',
          'Prisma blocks deletion while an image exists|||Prisma chặn xoá khi ảnh còn tồn tại',
          'Storage deletes images faster than the database|||Kho ảnh xoá ảnh nhanh hơn CSDL',
          'The database automatically removes related files|||CSDL tự xoá các tệp liên quan',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Measured with MinIO stopped: 204 in 57 ms, post gone, one ANH_CAN_DON line in the log (code ECONNREFUSED), and kho:don --cu-hon=0 --xoa removed the orphan.|||VI: Đo khi tắt MinIO: 204 sau 57 ms, bài đã mất, một dòng ANH_CAN_DON trong log (mã ECONNREFUSED), và kho:don --cu-hon=0 --xoa đã dọn ảnh mồ côi.',
      },
      {
        question: 'The first version of Checkpoint 4 verified "tmp/ original deleted" by an anonymous GET expecting "not 200". What was wrong?|||Bản đầu của Checkpoint 4 kiểm "bản gốc tmp/ đã xoá" bằng một GET ẩn danh, chờ "không phải 200". Sai ở đâu?',
        options: [
          'An anonymous GET bypasses the private bucket|||GET ẩn danh bỏ qua bucket riêng tư',
          'A successful deletion should return 200 on GET|||Xoá thành công thì GET phải trả 200',
          'An anonymous GET caches every missing file|||GET ẩn danh lưu cache mọi tệp đã mất',
          'A private file also returns 403 when present|||Tệp riêng tư còn tồn tại cũng trả 403',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: A vacuous check is worse than none — it gives false confidence. Break the code once on purpose and watch every new check turn red.|||VI: Phép kiểm rỗng còn tệ hơn không có — nó cho cảm giác yên tâm giả. Cố ý làm hỏng mã một lần và nhìn mọi phép kiểm mới chuyển đỏ.',
      },
    ],
  },
};
