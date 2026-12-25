/**
 * Object Storage — Progress Test 2 (Chương 4 → Chương 7).
 *
 * Đề tự soạn, bám sát `content/courses/object-storage/s04-presign.mjs` …
 * `s07-cost.mjs`. 30 câu trắc nghiệm + 2 câu lập trình làm ngay trong phòng thi.
 *
 * ⚠️ Mọi transcript về presigned URL và lifecycle trong đề này đều LẤY TỪ MỘT
 * MÁY CHỦ S3-COMPATIBLE SỐNG, dựng riêng cho đề bằng Docker:
 *
 *   MinIO           RELEASE.2025-09-07T16-13-09Z (go1.24.6, linux/arm64)
 *   @aws-sdk/client-s3            3.1071.0
 *   @aws-sdk/s3-request-presigner 3.1071.0
 *   Node v22.21.0, darwin-arm64, Docker Engine 29.5.3
 *   docker run -d --name ospt-minio -p 59300:9000 minio/minio server /data
 *
 * ⛔ KHÔNG chạm tới bucket R2 thật của dự án — không đọc `.env`, không dùng khoá
 * thật, không gọi một byte nào tới Cloudflare. Container nháp đã `docker rm -f`
 * sau khi đo xong.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * ⚠️ HAI CHỖ MÁY KHÁC GIÁO TRÌNH — ĐỀ THEO MÁY
 * ─────────────────────────────────────────────────────────────────────────────
 *
 *  • Bài 6.2 viết "Do not run `Expiration.Days: 0` — Zero means delete
 *    immediately", tức là coi 0 như một giá trị hợp lệ nhưng nguy hiểm. Đo
 *    thật: máy chủ TỪ CHỐI thẳng, `400 InvalidArgument "Days must be positive
 *    integer when used with Expiration"`. Tài liệu AWS cũng đòi số nguyên
 *    dương. Nên cái bẫy thật KHÔNG phải "rule 0 ngày xoá sạch bucket của bạn"
 *    mà là "rule 0 ngày không bao giờ được nạp lên, và nếu bạn không đọc mã
 *    trả về thì bucket đang chạy KHÔNG có rule nào". Câu 15 hỏi theo máy.
 *
 *  • Bài 9.1 dựng cây chẩn đoán 403 với sáu nhánh, và mọi nhánh đều là 403.
 *    Đo thật một presigned PUT URL đem dùng bằng phương thức GET: máy chủ trả
 *    **400**, kèm `<Code>AccessDenied</Code>` và câu
 *    "There were headers present in the request which were not signed" — một
 *    mã 400 mang mã lỗi của nhánh 403, thứ cây chẩn đoán không có ô để đặt
 *    vào. Câu 2 hỏi đúng transcript ấy.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * ⚠️ NHỮNG CHỖ CHỈ DỰA VÀO TÀI LIỆU, CHƯA ĐO ĐƯỢC
 * ─────────────────────────────────────────────────────────────────────────────
 *
 *  • TOÀN BỘ hành vi CHÍNH SÁCH CORS (câu 7–14). MinIO không cài đặt CORS theo
 *    bucket, và đo lại lần này cho con số cụ thể hơn ghi chú của đề FE:
 *    `PutBucketCors` trả **501 NotImplemented**, còn `GetBucketCors` trả
 *    **404 NoSuchCORSConfiguration** (đề FE ghi 501 cho cả hai). Quan trọng
 *    hơn: preflight của nó VỌNG LẠI mọi thứ được hỏi —
 *      OPTIONS, Origin: https://ke-tan-cong.example, Request-Method: DELETE
 *        -> 204, Allow-Origin: https://ke-tan-cong.example,
 *           Allow-Methods: DELETE, Allow-Headers: content-type,x-la-hoac,
 *           Allow-Credentials: true, KHÔNG có Max-Age, KHÔNG có Expose-Headers
 *    Một máy chủ vọng lại mọi thứ thì không phân biệt được chính sách đúng với
 *    KHÔNG CÓ chính sách nào. Nên tám câu CORS của đề này hỏi CƠ CHẾ của
 *    trình duyệt và của giao thức (theo MDN + giáo trình), tuyệt đối không
 *    trình bày một con số CORS nào như thể đã đo trên R2.
 *  • Trần MaxAgeSeconds theo từng trình duyệt (Chrome 7200, Firefox 86400,
 *    Safari 600 — câu 10): theo tài liệu MDN và giáo trình. `curl` không có
 *    bộ nhớ đệm preflight nên không có cách nào đo từ dòng lệnh.
 *  • Nhịp quét lifecycle của R2 (khoảng một ngày một lần): theo tài liệu.
 *  • MỌI con số giá (câu 8, 23–30 và câu 32): bảng giá công bố trong bài 7.1.
 *    Đề chỉ bắt làm SỐ HỌC trên chính bảng giá đề đưa ra.
 *  • Chi phí và giới hạn của việc tải lên trực tiếp (câu 4, 6): trần 100 MB
 *    của proxy Cloudflare là theo tài liệu Cloudflare, không đo được ở đây.
 *  • Đã biết từ trước và KHÔNG hỏi lại: MinIO từ chối một lifecycle rule chỉ
 *    có `AbortIncompleteMultipartUpload` (`400 InvalidArgument`) trong khi tài
 *    liệu AWS/Cloudflare nói dạng ấy hợp lệ. Đề chỉ hỏi CƠ CHẾ của rule abort
 *    (câu 18), không hỏi khối JSON nào được máy chủ nào chấp nhận.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * Phân bố câu theo chương:
 *   Chương 4 — bảo mật presigned upload     6 câu   (q1–q6)
 *   Chương 5 — CORS cho browser upload      8 câu   (q7–q14)
 *   Chương 6 — lifecycle và cleanup         8 câu   (q15–q22)
 *   Chương 7 — quản lý chi phí              8 câu   (q23–q30)
 *                                          ─────
 *                                          30 câu trắc nghiệm + 2 câu lập trình
 *
 * Phân bố vị trí đáp án — A 8 · B 8 · C 8 · D 8, tổng 32 ô chứ không phải 30:
 * câu 14 và câu 30 là câu "chọn HAI" nên mỗi câu góp hai ô. Đếm lại bằng:
 *   node -e "import('./content/exams/OBJECT-STORAGE-PT2.mjs').then(m=>{const d={};m.default.exams[0].questions.filter(q=>!q.language).forEach(q=>q.correctIndexes.forEach(c=>d[c]=(d[c]||0)+1));console.log(d)})"
 *
 * Hai câu lập trình chạy được bằng Node thuần, không cần mạng, không cần
 * `node_modules`, và `scripts/exam-check.mjs` chạy thật cả hai `sampleSolution`
 * rồi so từng byte với `expectedOutput`.
 *
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/OBJECT-STORAGE-PT2.mjs --apply
 */
import { B, EX, code, c, RUBRIC_CODE, ptInstructions, mcq, codeQ } from './_lib/objectstorage-exam-kit.mjs';

export default {
  course: { slug: 'object-storage' },
  exams: [
    {
      kind: 'FE',
      code: 'PT2',
      source: 'SAMPLE',
      sortOrder: 2,
      title: B(
        'Progress Test 2 — Chapters 4 to 7 (presigned uploads, CORS, lifecycle, cost)',
        'Kiểm tra tiến độ 2 — Chương 4 đến 7 (presigned upload, CORS, lifecycle, chi phí)',
      ),
      description: B(
        'The middle third of the Object Storage course: what a signature actually binds on a browser upload, why the browser blocks the request before it is sent, what a lifecycle rule can and cannot see, and which of the five line items is really driving the bill. 30 multiple-choice questions plus 2 coding questions you write here in the exam room.',
        'Một phần ba giữa của khoá Object Storage: một chữ ký thật sự ràng buộc cái gì khi tải lên từ trình duyệt, vì sao trình duyệt chặn request trước cả khi gửi, một lifecycle rule nhìn thấy và không nhìn thấy cái gì, và trong năm dòng của hoá đơn thì dòng nào mới đang đẩy chi phí. 30 câu trắc nghiệm và 2 câu lập trình viết ngay trong phòng thi.',
      ),
      durationMinutes: 75,
      totalPoints: 10,
      passMark: 4,
      shuffleQuestions: false,
      shuffleOptions: false,
      isPublished: true,
      instructions: ptInstructions(2, '4–7'),
      questions: [
        // ── Chương 4 — bảo mật presigned upload ─────────────────────────
        mcq({
          prompt: B(
            'One presigned PUT URL, signed with <code>signableHeaders: new Set([&quot;host&quot;, &quot;content-type&quot;])</code> for <code>image/jpeg</code>, used four ways. Measured:' + code(
              'PUT, Content-Type: image/jpeg                    -> 200, ETag returned\n' +
              'PUT, Content-Type: text/html                     -> 403 SignatureDoesNotMatch\n' +
              'PUT, no Content-Type header at all               -> 403 SignatureDoesNotMatch\n' +
              'PUT, Content-Type: image/jpeg + x-request-id: ab -> 200',
            ) + 'What rule explains all four lines at once?',
            'Một presigned PUT URL, ký với <code>signableHeaders: new Set([&quot;host&quot;, &quot;content-type&quot;])</code> cho <code>image/jpeg</code>, đem dùng bốn kiểu. Đo thật:' + code(
              'PUT, Content-Type: image/jpeg                    -> 200, co ETag tra ve\n' +
              'PUT, Content-Type: text/html                     -> 403 SignatureDoesNotMatch\n' +
              'PUT, khong gui header Content-Type nao ca        -> 403 SignatureDoesNotMatch\n' +
              'PUT, Content-Type: image/jpeg + x-request-id: ab -> 200',
            ) + 'Quy tắc nào giải thích được cả bốn dòng cùng lúc?',
          ),
          options: [
            B('The server keeps a whitelist of headers a presigned request may carry, so unknown ones like <code>x-request-id</code> are stripped before the signature is recomputed', 'Máy chủ giữ một danh sách trắng các header mà request đã ký được phép mang, nên header lạ như <code>x-request-id</code> bị gỡ bỏ trước khi chữ ký được tính lại'),
            B('The signature hashes exactly the headers in <code>X-Amz-SignedHeaders</code> (each must appear unchanged); other ordinary non-<code>x-amz-*</code> headers may be added or omitted', 'Chữ ký băm đúng các header trong <code>X-Amz-SignedHeaders</code> (phải đủ và khớp từng byte); các header thường không thuộc nhóm <code>x-amz-*</code> thì thêm hay bỏ đều được'),
            B('The signature covers every header the client sends, and line 4 passed only because <code>x-request-id</code> sorts after <code>host</code> in the canonical request', 'Chữ ký bao trùm mọi header mà client gửi lên, và dòng 4 lọt được chỉ vì <code>x-request-id</code> đứng sau <code>host</code> khi sắp xếp trong canonical request'),
            B('Only the value of <code>Content-Type</code> is checked, not its presence — line 3 failed because a missing header defaults to <code>application/octet-stream</code>', 'Chỉ giá trị của <code>Content-Type</code> được kiểm chứ không phải sự có mặt — dòng 3 hỏng vì thiếu header sẽ mặc định thành <code>application/octet-stream</code>'),
          ],
          correct: 1,
          explanation: EX(
            'All four lines were measured on the same URL. <code>X-Amz-SignedHeaders</code> is the contract: every header listed there must be present and byte-identical (line 3 fails because the header the server needs to hash is missing, not because of a default value). Ordinary headers outside that list — such as <code>x-request-id</code> in line 4 — are not hashed and can be added or omitted freely. One important SigV4 caveat: S3 requires any <code>x-amz-*</code> header sent on the request to be signed, so adding an unsigned <code>x-amz-*</code> header is still rejected. That is why Lesson 4.2 tells you to pin <code>content-length</code> as well if you want to bound file size — any ordinary constraint you do not sign is ignored.',
            'Cả bốn dòng đều đo trên cùng một URL. <code>X-Amz-SignedHeaders</code> chính là bản hợp đồng: mọi header có tên trong đó đều bắt buộc phải có mặt và khớp từng byte (dòng 3 hỏng vì thiếu header để máy chủ băm, không phải do giá trị mặc định). Các header thông thường ngoài danh sách đó — như <code>x-request-id</code> ở dòng 4 — không bị băm nên có thể thêm hoặc bỏ thoải mái. Một ngoại lệ quan trọng của SigV4: S3 bắt buộc mọi header <code>x-amz-*</code> xuất hiện trong request phải được ký, nên thêm một header <code>x-amz-*</code> chưa ký vẫn bị từ chối. Vì vậy bài 4.2 khuyên ký thêm <code>content-length</code> nếu muốn khống chế dung lượng — ràng buộc thường nào bạn không ký thì người tải lên đều bỏ qua được.',
          ),
        }),

        mcq({
          prompt: B(
            'A frontend bug sends a presigned PUT URL (signed for <code>host</code> and <code>content-type</code>) through <code>fetch(url)</code> with no options, so the method defaults to GET. Measured on an S3-compatible server (MinIO):' + code(
              'HTTP 400\n' +
              '<Error>\n' +
              '  <Code>AccessDenied</Code>\n' +
              '  <Message>There were headers present in the request which were not signed</Message>\n' +
              '</Error>',
            ) + 'Which pair of lessons does this response highlight?',
            'Một lỗi frontend gửi presigned PUT URL (đã ký <code>host</code> và <code>content-type</code>) qua <code>fetch(url)</code> không kèm tuỳ chọn, nên phương thức mặc định thành GET. Đo thật trên máy chủ S3-compatible (MinIO):' + code(
              'HTTP 400\n' +
              '<Error>\n' +
              '  <Code>AccessDenied</Code>\n' +
              '  <Message>There were headers present in the request which were not signed</Message>\n' +
              '</Error>',
            ) + 'Phản hồi này nhấn mạnh cặp bài học nào?',
          ),
          options: [
            B('A presigned URL works for any HTTP method on that key, and the 400 comes from the missing body rather than using GET', 'Một presigned URL dùng được cho mọi phương thức HTTP trên key đó, và mã 400 đến từ việc thiếu thân request chứ không phải từ việc gửi GET thay vì PUT'),
            B('GET is automatically permitted on any bucket that allows PUT, and the XML error refers to the <code>Origin</code> header that the browser injected before sending', 'GET tự động được phép trên mọi bucket đã mở PUT, và lỗi XML kia đang nhắc tới header <code>Origin</code> mà trình duyệt tự chèn vào trước khi gửi'),
            B('The HTTP method is signed inside the canonical request so a PUT URL is not a GET URL, and servers can return 400 <code>AccessDenied</code> instead of 403', 'Phương thức HTTP được ký trong canonical request nên URL PUT không dùng cho GET được, và máy chủ có thể trả 400 <code>AccessDenied</code> thay vì 403'),
            B('The signature expired between issuing and use, and <code>AccessDenied</code> with HTTP 400 is the universal expiry error across AWS S3 and every compatible server', 'Chữ ký đã hết hạn giữa lúc cấp và lúc gọi, và <code>AccessDenied</code> kèm HTTP 400 là mã lỗi hết hạn thống nhất trên AWS S3 lẫn mọi máy chủ tương thích'),
          ],
          correct: 2,
          explanation: EX(
            'First, the HTTP method is the very first line of the SigV4 canonical request, so a presigned PUT URL never authorizes a GET — changing the method invalidates the request just like changing the key. Second, error shapes vary across S3-compatible implementations: AWS S3 typically returns <code>403 SignatureDoesNotMatch</code> for a wrong method, whereas MinIO here returned <code>HTTP 400</code> with <code>&lt;Code&gt;AccessDenied&lt;/Code&gt;</code> and a header-check message before even reaching signature comparison (because the default GET also dropped the signed <code>content-type</code> header). Always read the XML error body and verify the actual HTTP method and signed headers rather than branching only on <code>status === 403</code>.',
            'Thứ nhất, phương thức HTTP là dòng đầu tiên của canonical request trong SigV4, nên một presigned PUT URL không bao giờ cấp quyền cho GET — đổi phương thức là hỏng xác thực y như đổi key. Thứ hai, hình dạng lỗi khác nhau giữa các máy chủ S3-compatible: AWS S3 thường trả <code>403 SignatureDoesNotMatch</code> khi sai phương thức, còn MinIO ở đây trả <code>HTTP 400</code> kèm <code>&lt;Code&gt;AccessDenied&lt;/Code&gt;</code> và thông báo kiểm tra header ngay trước bước so chữ ký (vì lệnh GET mặc định cũng thiếu luôn header <code>content-type</code> đã ký). Hãy đọc thân XML và đối chiếu phương thức cùng các header đã ký thay vì chỉ rẽ nhánh theo <code>status === 403</code>.',
          ),
        }),

        mcq({
          prompt: B(
            'The presign endpoint is hardened further. Beyond <code>host</code> and <code>content-type</code>, which addition to <code>signableHeaders</code> actually buys something, and what does it buy?',
            'Endpoint cấp presign được siết thêm. Ngoài <code>host</code> và <code>content-type</code>, thêm cái gì vào <code>signableHeaders</code> mới thật sự có tác dụng, và tác dụng ấy là gì?',
          ),
          options: [
            B('<code>user-agent</code> — it ties the URL to the browser that requested it, so a leaked link cannot be replayed from curl or from another device', '<code>user-agent</code> — buộc URL vào đúng trình duyệt đã xin nó, nên link bị lộ không thể phát lại bằng curl hay từ thiết bị khác'),
            B('<code>authorization</code> — it forces the uploader to present your application session alongside the signature, giving two independent checks on one request', '<code>authorization</code> — buộc người tải lên gửi kèm phiên đăng nhập của ứng dụng cùng chữ ký, tạo hai lớp kiểm tra độc lập trên một request'),
            B('<code>content-length</code> — the exact byte size enters the signature, stopping a 5 MB avatar URL from being reused for a 5 GB upload', '<code>content-length</code> — kích thước byte trở thành một phần chữ ký, chặn việc lấy URL ảnh đại diện 5 MB để tải lên file 5 GB'),
            B('<code>x-amz-date</code> — signing it stops an attacker from extending the expiry by editing the query timestamp', '<code>x-amz-date</code> — ký nó để ngăn kẻ tấn công kéo dài hạn dùng bằng cách sửa mốc thời gian trên URL'),
          ],
          correct: 2,
          explanation: EX(
            'Lesson 4.2 lists exactly this set, and the reasoning is the same every time: whatever you want to constrain, you have to sign. Size is the second-most-useful constraint after type, because an unbounded presigned PUT is a free write endpoint for anyone who obtains one. The distractors fail for concrete reasons. <code>user-agent</code> is trivially forged and would break every legitimate retry from a different context. <code>authorization</code> is where the SigV4 signature itself lives on a header-signed request, so it is not yours to pin. And <code>X-Amz-Date</code> and <code>X-Amz-Expires</code> are already inside the signature as query parameters — measured on a live endpoint, rewriting <code>X-Amz-Expires=600</code> to <code>6000</code> yields <code>403 SignatureDoesNotMatch</code>.',
            'Bài 4.2 liệt kê đúng bộ này, và lý lẽ lần nào cũng vậy: muốn ràng buộc cái gì thì phải ký cái đó. Kích thước là ràng buộc hữu ích thứ hai sau kiểu file, vì một presigned PUT không chặn dung lượng là một endpoint ghi miễn phí cho bất cứ ai lấy được nó. Các phương án nhiễu hỏng vì những lý do rất cụ thể. <code>user-agent</code> giả mạo dễ như bỡn và sẽ làm hỏng mọi lượt thử lại hợp lệ từ một ngữ cảnh khác. <code>authorization</code> chính là chỗ chữ ký SigV4 nằm trong một request ký bằng header, nên nó không phải thứ của bạn để đem ký. Còn <code>X-Amz-Date</code> và <code>X-Amz-Expires</code> vốn đã nằm trong chữ ký dưới dạng tham số truy vấn — đo trên máy chủ sống, sửa <code>X-Amz-Expires=600</code> thành <code>6000</code> cho ra <code>403 SignatureDoesNotMatch</code>.',
          ),
        }),

        mcq({
          prompt: B(
            'The direct-upload flow in Lesson 4.1 has four steps.' + code(
              '1. POST /api/v1/files/presign-r2   { filename, contentType }\n' +
              '2. backend -> { key, uploadUrl }\n' +
              '3. client PUTs the bytes straight to the bucket\n' +
              '4. POST /api/v1/files/complete     { key, size }',
            ) + 'Which check belongs on step 4, and why can it not be skipped?',
            'Luồng tải lên trực tiếp ở bài 4.1 có bốn bước.' + code(
              '1. POST /api/v1/files/presign-r2   { filename, contentType }\n' +
              '2. backend -> { key, uploadUrl }\n' +
              '3. client PUT thang so byte len bucket\n' +
              '4. POST /api/v1/files/complete     { key, size }',
            ) + 'Bước 4 phải kiểm cái gì, và vì sao không bỏ qua được?',
          ),
          options: [
            B('Nothing — the presigned URL already authorized the write, so step 4 is bookkeeping and client size is trusted', 'Không cần kiểm — presigned URL đã cấp quyền ghi, nên bước 4 chỉ ghi sổ và tin luôn kích thước client gửi'),
            B('Re-download the object and re-encode it synchronously, because that is the only way to confirm the bytes are an image and not a renamed executable', 'Tải lại toàn bộ object rồi mã hoá đồng bộ ngay lúc đó, vì đó là cách duy nhất biết số byte thật sự là ảnh chứ không phải file thực thi đổi tên'),
            B('Verify key ownership and run <code>HeadObject</code> to confirm the object exists with its real size and type, since the backend never saw step 3', 'Kiểm tra quyền sở hữu key và gọi <code>HeadObject</code> để xác nhận object có thật cùng kích thước, kiểu thật, vì backend không thấy bước 3'),
            B('Wait until the CDN edge cache warms up, otherwise the database row will point to a public URL that returns 404 for the first few minutes', 'Chờ cho cache biên của CDN nóng lên xong mới lưu, không thì hàng dữ liệu sẽ trỏ tới một URL công khai trả 404 suốt vài phút đầu'),
          ],
          correct: 2,
          explanation: EX(
            'The whole design of direct upload is that your server never sees the bytes, and step 4 is where that becomes a problem: the client is reporting on work your server did not witness. Two facts have to come from the storage service rather than the request body. A <code>HeadObject</code> answers both — it returns the real <code>ContentLength</code> and <code>ContentType</code>, and its absence tells you the upload never landed, which stops a database row from pointing at nothing. The ownership check matters for a different reason: step 4 is an ordinary authenticated endpoint, and nothing stops a caller from posting somebody else\'s key unless you verify the key matches the prefix you minted for them in step 2.',
            'Toàn bộ thiết kế của tải lên trực tiếp là máy chủ của bạn không bao giờ nhìn thấy số byte, và bước 4 chính là chỗ điều đó thành vấn đề: client đang báo cáo về một công việc mà máy chủ của bạn không chứng kiến. Hai sự thật buộc phải đến từ dịch vụ lưu trữ chứ không từ thân request. Một lệnh <code>HeadObject</code> trả lời cả hai — nó cho <code>ContentLength</code> và <code>ContentType</code> thật, và việc nó không tìm thấy gì nói cho bạn biết lượt tải chưa hề tới nơi, nhờ đó chặn được một hàng dữ liệu trỏ vào hư không. Phép kiểm quyền sở hữu quan trọng vì một lý do khác: bước 4 là một endpoint có xác thực bình thường, và không có gì ngăn một người gọi gửi lên key của người khác trừ khi bạn đối chiếu key ấy với tiền tố bạn đã đúc cho họ ở bước 2.',
          ),
        }),

        mcq({
          prompt: B(
            'Lesson 4.2 ends with a trap: "testing presigned upload only on the happy path". A regression test is added so the fix can never silently revert. What must it assert?',
            'Bài 4.2 kết bằng một cái bẫy: "chỉ kiểm presigned upload trên đường đi thuận lợi". Một phép kiểm hồi quy được thêm vào để bản vá không bao giờ âm thầm bị lật lại. Nó phải khẳng định điều gì?',
          ),
          options: [
            B('That a valid upload returns 200 and the object appears in the bucket, repeated across every content type the product supports', 'Rằng một lượt tải lên hợp lệ trả 200 và object hiện ra trong bucket, chạy lặp lại cho mọi content type mà sản phẩm hỗ trợ'),
            B('That the generated URL query string includes <code>content-type</code>, which runs offline and is enough to prove the header was enforced', 'Rằng chuỗi truy vấn của URL sinh ra có chứa <code>content-type</code>, chạy không cần mạng và đủ chứng minh header đã được ràng buộc'),
            B('That the presign endpoint rejects any request whose declared content type is off the product allow list before issuing a URL at all', 'Rằng endpoint cấp presign từ chối mọi request khai content type ngoài danh sách cho phép của sản phẩm trước khi cấp ra bất kỳ URL nào'),
            B('That PUTting <code>text/html</code> to a URL signed for <code>image/jpeg</code> returns 403 — the negative case that exposes the bug', 'Rằng PUT <code>text/html</code> lên URL ký cho <code>image/jpeg</code> trả về 403 — ca phủ định mới lật tẩy được bản có lỗ hổng'),
          ],
          correct: 3,
          explanation: EX(
            'This is the property that makes the bug survive review: the vulnerable code and the fixed code behave identically on every correct upload. Only the wrong content type separates them — measured, <code>host</code>-only signing returns 200 and stores <code>content-type: text/html</code>, while the pinned version returns 403. So the assertion has to be the negative one. Option C is a good idea and a different control: it stops your own endpoint from minting a URL for a dangerous type, but it does nothing about an attacker who asks for <code>image/jpeg</code> and then uploads HTML, which is the attack. Option B is the weakest of all — it tests the string, not the behaviour, and a change that signs the header under a different name still passes.',
            'Đây chính là tính chất làm cho lỗi này sống sót qua review: mã có lỗ hổng và mã đã vá hành xử y hệt nhau trên mọi lượt tải lên đúng đắn. Chỉ có content type sai mới tách được hai bản — đo thật, ký chỉ với <code>host</code> trả 200 và lưu <code>content-type: text/html</code>, còn bản có ghim trả 403. Nên lời khẳng định buộc phải là ca phủ định. Lựa chọn C là một ý hay và là một biện pháp khác: nó chặn chính endpoint của bạn đúc ra URL cho một kiểu file nguy hiểm, nhưng nó chẳng làm gì được kẻ tấn công xin <code>image/jpeg</code> rồi tải HTML lên — mà đó mới là đòn tấn công. Lựa chọn B yếu nhất — nó kiểm cái chuỗi chứ không kiểm hành vi, và một thay đổi ký header ấy dưới một cái tên khác vẫn qua được.',
          ),
        }),

        mcq({
          prompt: B(
            'Lesson 4.1 lists three costs of moving to direct browser upload. Which one is a real, permanent trade rather than a one-off implementation task?',
            'Bài 4.1 liệt kê ba cái giá phải trả khi chuyển sang tải lên trực tiếp từ trình duyệt. Cái nào là đánh đổi thật và lâu dài, chứ không phải một việc cài đặt làm một lần là xong?',
          ),
          options: [
            B('Retry moves to the client: a mid-PUT network drop is now the browser\'s problem, with neither your server nor its SDK in the data path', 'Việc thử lại chuyển sang client: mạng đứt giữa PUT giờ trình duyệt phải lo, không còn máy chủ hay SDK trên đường dữ liệu'),
            B('Bandwidth cost rises steadily, because bytes travel directly from the browser to the bucket instead of over your server\'s cheaper internal link', 'Chi phí băng thông tăng lên đều đặn, vì số byte đi thẳng từ trình duyệt tới bucket thay vì qua đường nội bộ rẻ hơn của máy chủ bạn'),
            B('The bucket must be made public for writes, because a browser cannot authenticate to object storage like a backend service can', 'Bucket buộc phải mở quyền ghi công khai vì trình duyệt không thể xác thực với kho object như một backend'),
            B('Uploads stay noticeably slower overall, because the extra presign round trip adds a full request before the file can even begin transferring', 'Tải lên chậm đi rõ rệt về tổng thể, vì lượt gọi xin presign thêm hẳn một request đầy đủ trước khi file bắt đầu được truyền đi'),
          ],
          correct: 0,
          explanation: EX(
            'The lesson\'s own list is: client code gets more complex, security gets subtler, and retry gets harder — and the third is the one that never goes away. A raw <code>fetch</code> PUT of 500 MB that dies at 400 MB starts again from zero, and the answer is multipart, which is resumable by construction. The distractors invert the actual facts. Direct upload REMOVES a hop rather than adding bandwidth cost, the bucket stays private (the signature is the authentication), and the presign round trip is a few tens of milliseconds against an upload measured in minutes.',
            'Danh sách của chính bài học là: mã client phức tạp hơn, bảo mật tinh vi hơn, và thử lại khó hơn — cái thứ ba mới là cái không bao giờ mất đi. Một lệnh <code>fetch</code> PUT thô 500 MB chết ở mốc 400 MB thì bắt đầu lại từ số không, và câu trả lời là multipart, thứ vốn đã tiếp tục được theo thiết kế. Các phương án nhiễu lật ngược sự thật. Tải lên trực tiếp BỎ BỚT một chặng chứ không làm tăng chi phí băng thông, bucket vẫn riêng tư (chữ ký chính là phép xác thực), còn lượt gọi xin presign tốn vài chục mili-giây so với một lượt tải lên tính bằng phút.',
          ),
        }),

        // ── Chương 5 — CORS ─────────────────────────────────────────────
        mcq({
          prompt: B(
            'Two cross-origin requests from the same page to the same bucket hostname. One triggers a preflight and one does not:' + code(
              'A: <img src="https://media.example.com/anh.jpg">\n' +
              "B: fetch(uploadUrl, { method: 'PUT',\n" +
              "     headers: { 'Content-Type': 'image/jpeg' }, body: file })",
            ) + 'Why the difference?',
            'Hai request khác nguồn từ cùng một trang tới cùng một tên máy chủ bucket. Một cái kích hoạt preflight, một cái thì không:' + code(
              'A: <img src="https://media.example.com/anh.jpg">\n' +
              "B: fetch(uploadUrl, { method: 'PUT',\n" +
              "     headers: { 'Content-Type': 'image/jpeg' }, body: file })",
            ) + 'Vì sao lại khác nhau?',
          ),
          options: [
            B('Because A is GET and B is PUT, and preflight depends purely on method — any GET from <code>fetch</code> behaves like A', 'Vì A là GET còn B là PUT, và preflight chỉ phụ thuộc phương thức — mọi GET từ <code>fetch</code> đều giống A'),
            B('Because B hits a presigned URL whose query string makes it non-simple; the exact same PUT to an unsigned URL would skip the preflight', 'Vì B gọi tới URL đã ký có chuỗi truy vấn làm nó không còn đơn giản; đúng lệnh PUT đó tới URL chưa ký thì sẽ bỏ qua preflight'),
            B('Because B carries a request body, and browsers always send a preflight for any request with a body so the server can reject it first', 'Vì B mang thân dữ liệu, và trình duyệt luôn gửi preflight cho mọi request có thân để máy chủ từ chối trước khi nhận byte'),
            B('A is a <code>no-cors</code> image load, while B is a CORS fetch that breaks simple-request rules on both method (PUT) and <code>Content-Type</code>', 'A là tải ảnh <code>no-cors</code>, còn B là fetch CORS trượt điều kiện request đơn giản ở cả phương thức (PUT) lẫn <code>Content-Type</code>'),
          ],
          correct: 3,
          explanation: EX(
            'A CORS simple request (which can still be issued from script via <code>fetch</code>!) must use <code>GET</code>, <code>HEAD</code>, or <code>POST</code>, only CORS-safelisted headers, and a <code>Content-Type</code> among <code>text/plain</code>, <code>application/x-www-form-urlencoded</code>, or <code>multipart/form-data</code>. An <code>&lt;img&gt;</code> tag without <code>crossorigin</code> is a <code>no-cors</code> subresource load and never triggers a preflight (the browser renders it but blocks script from reading its pixels). B breaks the simple-request rules on two counts: method (<code>PUT</code>) and <code>Content-Type</code> (<code>image/jpeg</code>). Option A misses the other rules: a <code>fetch</code> GET with a custom header or a POST with <code>application/json</code> still triggers preflight.',
            'Một request CORS "đơn giản" (vẫn có thể phát ra từ script bằng <code>fetch</code>!) phải dùng phương thức <code>GET</code>, <code>HEAD</code> hoặc <code>POST</code>, chỉ đặt các header thuộc danh sách an toàn CORS, và nếu có <code>Content-Type</code> thì chỉ thuộc ba giá trị <code>text/plain</code>, <code>application/x-www-form-urlencoded</code> hoặc <code>multipart/form-data</code>. Thẻ <code>&lt;img&gt;</code> không có thuộc tính <code>crossorigin</code> là lượt tải tài nguyên <code>no-cors</code> nên không bao giờ preflight (trình duyệt vẫn vẽ ảnh nhưng chặn script đọc điểm ảnh). B vi phạm điều kiện request đơn giản ở hai điểm: phương thức (<code>PUT</code>) và <code>Content-Type</code> (<code>image/jpeg</code>). Lựa chọn A bỏ sót các điều kiện còn lại: một <code>fetch</code> GET có header tuỳ biến hay POST mang <code>application/json</code> vẫn kích hoạt preflight.',
          ),
        }),

        mcq({
          prompt: B(
            'A browser app repeatedly auto-saves drafts with cross-origin <code>PUT</code> requests to the same endpoint URL every minute. Its CORS policy omits <code>MaxAgeSeconds</code>. What is the direct effect of that omission, and what fixes it?',
            'Một ứng dụng trình duyệt tự lưu nháp mỗi phút bằng các lệnh <code>PUT</code> khác nguồn tới cùng một URL endpoint. Chính sách CORS của nó bỏ sót <code>MaxAgeSeconds</code>. Tác động trực tiếp của việc bỏ sót đó là gì, và cách sửa nào đúng?',
          ),
          options: [
            B('The browser refuses to send the <code>PUT</code> at all, because <code>Access-Control-Max-Age</code> is mandatory in every valid CORS preflight response', 'Trình duyệt từ chối gửi lệnh <code>PUT</code> luôn, vì <code>Access-Control-Max-Age</code> là trường bắt buộc trong mọi phản hồi preflight CORS hợp lệ'),
            B('Each save pays an extra <code>OPTIONS</code> preflight round trip once the ~5 s default expires; setting <code>MaxAgeSeconds</code> lets the browser reuse it for that URL', 'Mỗi lượt lưu tốn thêm một vòng preflight <code>OPTIONS</code> sau khi hết mặc định ~5 giây; đặt <code>MaxAgeSeconds</code> giúp trình duyệt dùng lại cho đúng URL đó'),
            B('Without <code>MaxAgeSeconds</code>, browsers cache the preflight approval indefinitely, so later CORS policy changes never reach existing user sessions', 'Khi thiếu <code>MaxAgeSeconds</code>, trình duyệt cache kết quả preflight vô thời hạn, nên mọi thay đổi chính sách CORS sau này không tới được phiên đang mở'),
            B('Nothing changes for the user, because the edge network absorbs <code>OPTIONS</code> automatically and skips the browser preflight round trip completely', 'Không có gì thay đổi với người dùng, vì mạng biên tự hấp thụ <code>OPTIONS</code> và bỏ qua hoàn toàn vòng gọi preflight từ phía trình duyệt'),
          ],
          correct: 1,
          explanation: EX(
            'Under the Fetch standard, omitting <code>Access-Control-Max-Age</code> falls back to a short default preflight cache (5 seconds in major browsers). So a minute-by-minute <code>PUT</code> to the same URL pays an extra <code>OPTIONS</code> round trip every time, doubling HTTP requests and adding latency. Setting <code>MaxAgeSeconds</code> (for example, <code>3600</code>) lets the browser reuse that preflight answer for the same URL. Two important real-world caveats: first, browsers key the preflight cache by full URL (including path and query string), so <code>MaxAgeSeconds</code> does NOT deduplicate preflights across distinct presigned upload URLs that each carry a unique key and signature; second, <code>OPTIONS</code> is a latency and request-count cost rather than a Cloudflare R2 Class A write operation.',
            'Theo chuẩn Fetch, bỏ sót <code>Access-Control-Max-Age</code> khiến trình duyệt rơi về thời gian cache preflight mặc định rất ngắn (5 giây trên các trình duyệt chính). Vì vậy lệnh <code>PUT</code> mỗi phút tới cùng một URL phải trả thêm một vòng <code>OPTIONS</code> mỗi lần, nhân đôi số request HTTP và tăng độ trễ. Đặt <code>MaxAgeSeconds</code> (chẳng hạn <code>3600</code>) cho phép trình duyệt dùng lại kết quả preflight đó cho cùng URL. Hai lưu ý thực tế rất quan trọng: thứ nhất, trình duyệt khoá bộ nhớ đệm preflight theo toàn bộ URL (gồm cả đường dẫn và chuỗi truy vấn), nên <code>MaxAgeSeconds</code> KHÔNG gộp được preflight giữa các presigned URL khác nhau (mỗi lượt có key và chữ ký riêng); thứ hai, <code>OPTIONS</code> chủ yếu là chi phí độ trễ và lượng request chứ không phải thao tác ghi Class A trên Cloudflare R2.',
          ),
        }),

        mcq({
          prompt: B(
            'A CORS policy is left with <code>&quot;AllowedHeaders&quot;: [&quot;*&quot;]</code> after debugging. Why should it be replaced with an explicit list of the headers your uploader actually sends?',
            'Một chính sách CORS bị bỏ lại với <code>&quot;AllowedHeaders&quot;: [&quot;*&quot;]</code> sau khi gỡ lỗi xong. Vì sao nên thay nó bằng danh sách tường minh gồm đúng những header mà trình tải lên thật sự gửi?',
          ),
          options: [
            B('Wildcard drops least privilege: any allowed origin can send arbitrary custom headers past preflight instead of failing fast', 'Dấu sao phá nguyên tắc tối thiểu: mọi nguồn được phép gửi tuỳ ý header tuỳ biến qua preflight thay vì bị chặn sớm'),
            B('Wildcard lets any external website read all response headers from your uploads, turning a request policy into a response data leak', 'Dấu sao cho phép mọi website bên ngoài đọc toàn bộ header phản hồi từ lượt tải lên của bạn, biến chính sách request thành rò rỉ dữ liệu'),
            B('Wildcard forces the server to re-sign the CORS policy on every preflight, adding heavy server CPU latency', 'Dấu sao buộc máy chủ ký lại chính sách CORS ở mỗi lượt preflight, gây tăng mạnh độ trễ CPU phía máy chủ'),
            B('Wildcard disables the browser\'s preflight cache completely, so <code>MaxAgeSeconds</code> is ignored even when requests hit the exact same URL', 'Dấu sao vô hiệu hoàn toàn bộ nhớ đệm preflight của trình duyệt, nên <code>MaxAgeSeconds</code> bị bỏ qua kể cả khi các request gọi đúng một URL'),
          ],
          correct: 0,
          explanation: EX(
            'Listing only the headers your client actually needs (such as <code>Content-Type</code> and <code>Content-MD5</code>) enforces least privilege and documents the upload contract: unexpected custom headers (including unintended <code>x-amz-*</code> headers) fail immediately at preflight instead of slipping through. Option B confuses <code>AllowedHeaders</code> (which governs REQUEST headers) with <code>ExposeHeaders</code> (which governs RESPONSE headers readable by script) and <code>AllowedOrigins</code> (which governs sites). Option D is a common myth: S3/R2 echoes the requested headers back and browsers still cache preflights normally — the real reason to narrow <code>AllowedHeaders</code> is security hygiene and fail-fast debugging.',
            'Liệt kê đúng các header mà client thật sự cần (như <code>Content-Type</code> hay <code>Content-MD5</code>) giúp áp dụng nguyên tắc quyền tối thiểu và ghi rõ hợp đồng tải lên: mọi header tuỳ biến ngoài dự tính (kể cả các header <code>x-amz-*</code> không mong muốn) sẽ bị chặn ngay ở bước preflight thay vì lọt qua. Lựa chọn B nhầm lẫn <code>AllowedHeaders</code> (chi phối header của REQUEST) với <code>ExposeHeaders</code> (chi phối header PHẢN HỒI mà script đọc được) và <code>AllowedOrigins</code> (chi phối nguồn). Lựa chọn D là một hiểu nhầm phổ biến: S3/R2 vọng lại đúng các header được hỏi và trình duyệt vẫn cache preflight bình thường — lý do thật để thu hẹp <code>AllowedHeaders</code> là kỷ luật bảo mật và phát hiện sai sớm.',
          ),
        }),

        mcq({
          prompt: B(
            'A team sets <code>&quot;MaxAgeSeconds&quot;: 604800</code> (seven days) so browser uploads stop sending preflights, and checks it with:' + code(
              "curl -X OPTIONS -H 'Origin: https://cuongthai.com' \\\n" +
              "     -H 'Access-Control-Request-Method: PUT' -I <endpoint>/<bucket>/<key>\n" +
              '  Access-Control-Max-Age: 604800',
            ) + 'Yet in Chrome DevTools, every upload to a new presigned URL still triggers <code>OPTIONS</code>, and even repeated calls to the same URL re-preflight well before seven days. Why?',
            'Một nhóm đặt <code>&quot;MaxAgeSeconds&quot;: 604800</code> (bảy ngày) để các lượt tải lên từ trình duyệt thôi gửi preflight, rồi kiểm tra bằng:' + code(
              "curl -X OPTIONS -H 'Origin: https://cuongthai.com' \\\n" +
              "     -H 'Access-Control-Request-Method: PUT' -I <endpoint>/<bucket>/<key>\n" +
              '  Access-Control-Max-Age: 604800',
            ) + 'Thế nhưng trong Chrome DevTools, mọi lượt tải lên tới presigned URL mới vẫn gửi <code>OPTIONS</code>, và ngay cả khi gọi lặp lại đúng một URL thì vẫn preflight lại từ rất lâu trước bảy ngày. Vì sao?',
          ),
          options: [
            B('Values above 86400 are invalid under the CORS spec, so Chrome discards the entire preflight response and refuses to cache anything at all', 'Giá trị vượt quá 86400 bị coi là không hợp lệ theo chuẩn CORS, nên Chrome vứt bỏ cả phản hồi preflight và không cache bất cứ thứ gì'),
            B('<code>curl</code> has no preflight cache; browsers key the cache by full URL (so new presigned URLs miss) and clamp max-age (Chrome ~2 hours)', '<code>curl</code> không có cache preflight; trình duyệt khoá cache theo toàn bộ URL (presigned URL mới luôn trượt) và kẹp max-age (Chrome ~2 giờ)'),
            B('<code>MaxAgeSeconds</code> applies only to GET preflights; browsers never cache preflight approvals for PUT or DELETE', '<code>MaxAgeSeconds</code> chỉ áp dụng cho preflight của GET; trình duyệt không bao giờ cache kết quả preflight cho phương thức ghi như PUT hay DELETE'),
            B('<code>Access-Control-Max-Age</code> must be sent on the PUT response rather than on the OPTIONS response, so the bucket policy put it on the wrong step', '<code>Access-Control-Max-Age</code> phải trả về trên phản hồi của PUT chứ không phải của OPTIONS, nên chính sách bucket đã gắn nhầm bước'),
          ],
          correct: 1,
          explanation: EX(
            'Three real mechanics explain everything in DevTools. First, <code>curl</code> has no preflight cache — it only proves the server emitted the header, never that a browser reused it. Second, the browser preflight cache is keyed by <code>(origin, credentials mode, full URL)</code>, including path and query string, so every new presigned URL (with its own object key and signature) is a guaranteed cache miss. Third, even for repeated requests to the exact same URL, browsers clamp <code>Access-Control-Max-Age</code> to their own cap (Chrome 7200 s / 2 hours, Firefox 86400 s / 24 hours, Safari 600 s / 10 minutes), so 604800 is silently capped. Always verify preflight caching in browser DevTools, not with <code>curl</code>.',
            'Ba cơ chế thật giải thích trọn vẹn những gì thấy trong DevTools. Thứ nhất, <code>curl</code> không có bộ nhớ đệm preflight — nó chỉ chứng minh máy chủ có gửi header đó chứ không bao giờ chứng minh trình duyệt dùng lại. Thứ hai, bộ nhớ đệm preflight của trình duyệt khoá theo <code>(origin, chế độ credentials, toàn bộ URL)</code> gồm cả đường dẫn và chuỗi truy vấn, nên mỗi presigned URL mới (với key và chữ ký riêng) chắc chắn trượt cache. Thứ ba, ngay cả khi gọi lặp lại đúng một URL, trình duyệt vẫn kẹp <code>Access-Control-Max-Age</code> về mức trần riêng (Chrome 7200 giây / 2 giờ, Firefox 86400 giây / 24 giờ, Safari 600 giây / 10 phút), nên 604800 âm thầm bị cắt xuống. Luôn kiểm chứng việc cache preflight ngay trong DevTools của trình duyệt chứ không bằng <code>curl</code>.',
          ),
        }),

        mcq({
          prompt: B(
            'A browser preflight to an upload endpoint fails with this console message and response:' + code(
              'Console: Method PUT is not allowed by Access-Control-Allow-Methods.\n' +
              'Response: Access-Control-Allow-Methods: GET, HEAD',
            ) + 'What CORS failure is this, and what makes the response unusually clear to diagnose?',
            'Một lượt preflight từ trình duyệt tới endpoint tải lên hỏng với thông báo console và phản hồi như sau:' + code(
              'Console: Method PUT is not allowed by Access-Control-Allow-Methods.\n' +
              'Response: Access-Control-Allow-Methods: GET, HEAD',
            ) + 'Đây là lỗi CORS loại nào, và điểm nào ở phản hồi giúp chẩn đoán rõ hơn bình thường?',
          ),
          options: [
            B('Origin mismatch — the method list is a decoy, and the real fix is adding the <code>www</code> variant of the origin to <code>AllowedOrigins</code>', 'Lệch nguồn — danh sách phương thức chỉ gây nhiễu, còn cách sửa thật là thêm biến thể <code>www</code> của nguồn vào <code>AllowedOrigins</code>'),
            B('Not a CORS error at all — an HTTP 405 from the bucket surfaced in the console as a CORS message because the endpoint path is wrong', 'Không phải lỗi CORS — một mã HTTP 405 từ bucket hiện ra ở console dưới dạng thông báo CORS do sai đường dẫn endpoint'),
            B('Hidden response header — the browser received the allowed methods but JavaScript cannot read them until added to <code>ExposeHeaders</code>', 'Header phản hồi bị giấu — trình duyệt nhận được danh sách phương thức nhưng JavaScript không đọc được nếu chưa thêm vào <code>ExposeHeaders</code>'),
            B('Method not allowed — and unusually for CORS, the response prints the full allow list directly, so the fix is obvious: add PUT to <code>AllowedMethods</code>', 'Phương thức không được phép — và khác thường với lỗi CORS, phản hồi in thẳng danh sách đang mở nên rõ cách sửa ngay: thêm PUT vào <code>AllowedMethods</code>'),
          ],
          correct: 3,
          explanation: EX(
            'This is the "method not allowed" failure mode, and when a server or gateway echoes its configured allow list like this, diagnosis takes seconds: the allowed list is printed, <code>PUT</code> is missing, add <code>PUT</code> to <code>AllowedMethods</code>. Note an important real-world difference on raw S3/R2 buckets: when an <code>OPTIONS</code> request asks for a method not matched by any CORS rule, S3/R2 often returns <code>403 Forbidden</code> with NO <code>Access-Control-Allow-Methods</code> header at all, whereas proxies or custom upload gateways may return the configured list. Either way, compare the preflight request headers against the response headers; for most browser upload apps <code>GET, HEAD, PUT</code> is the right list, while <code>DELETE</code> stays on your backend.',
            'Đây là kiểu lỗi "phương thức không được phép", và khi máy chủ hoặc gateway trả thẳng danh sách phương thức đang mở như trên thì chẩn đoán chỉ mất vài giây: danh sách đã in ra, thiếu <code>PUT</code>, chỉ cần thêm <code>PUT</code> vào <code>AllowedMethods</code>. Lưu ý một điểm khác biệt thực tế trên bucket S3/R2 thuần: khi request <code>OPTIONS</code> hỏi một phương thức không khớp rule CORS nào, S3/R2 thường trả <code>403 Forbidden</code> mà KHÔNG kèm header <code>Access-Control-Allow-Methods</code> nào cả, còn các proxy hay gateway tuỳ biến mới hay trả danh sách đang cấu hình. Dù theo dạng nào, hãy đặt header của request preflight cạnh header phản hồi để đối chiếu; đa số ứng dụng tải lên từ trình duyệt chỉ cần <code>GET, HEAD, PUT</code>, còn <code>DELETE</code> giữ ở backend.',
          ),
        }),

        mcq({
          prompt: B(
            'Browser uploads fail with:' + code(
              "The value of the 'Access-Control-Allow-Credentials' header in the\n" +
              "response is '' which must be 'true' when the request's credentials\n" +
              'mode is \'include\'',
            ) + 'The upload goes to a presigned URL. What is the right fix?',
            'Tải lên từ trình duyệt hỏng với:' + code(
              "The value of the 'Access-Control-Allow-Credentials' header in the\n" +
              "response is '' which must be 'true' when the request's credentials\n" +
              'mode is \'include\'',
            ) + 'Lượt tải lên đi tới một presigned URL. Cách sửa đúng là gì?',
          ),
          options: [
            B('Add <code>&quot;AllowCredentials&quot;: true</code> to the bucket CORS policy, the field designed specifically for credentialed uploads', 'Thêm <code>&quot;AllowCredentials&quot;: true</code> vào chính sách CORS của bucket, đúng trường được thiết kế cho các lượt tải lên có credentials'),
            B('Switch <code>AllowedOrigins</code> to <code>[&quot;*&quot;]</code>, since a wildcard satisfies any origin and credentials mode', 'Đổi <code>AllowedOrigins</code> thành <code>[&quot;*&quot;]</code> vì nguồn dấu sao đáp ứng mọi nguồn và chế độ credentials'),
            B('Drop <code>credentials: &quot;include&quot;</code> from the upload call — a presigned URL authenticates via its signature, not cookies', 'Bỏ <code>credentials: &quot;include&quot;</code> khỏi lượt gọi tải lên — presigned URL xác thực bằng chữ ký chứ không cần gửi cookie'),
            B('Route the upload through your own API so your server consumes the session cookie, which is the only valid way to satisfy credentials mode', 'Chuyển lượt tải lên đi qua API của chính bạn để máy chủ tiêu thụ cookie phiên, đó là cách hợp lệ duy nhất đáp ứng chế độ credentials'),
          ],
          correct: 2,
          explanation: EX(
            'Lesson 5.2 is blunt about this: <code>credentials: &quot;include&quot;</code> on a browser upload path is almost always a bug, usually inherited from an axios or fetch wrapper configured for your own API. The bucket has no session with the user; the signature in the query string is the entire authorisation. Option A names a field that does not exist in the R2 or S3 CORS schema — neither exposes an <code>AllowCredentials</code> flag, so they omit <code>Access-Control-Allow-Credentials</code> in responses. Option B makes it worse: the CORS spec forbids pairing a wildcard origin with <code>credentials: &quot;include&quot;</code>. And option D throws away Chapter 4 by putting your server back in the data path.',
            'Bài 5.2 nói thẳng: <code>credentials: &quot;include&quot;</code> trên đường tải lên từ trình duyệt gần như luôn là một lỗi, thường thừa hưởng từ một thực thể axios hay hàm bọc fetch cấu hình sẵn cho API của chính bạn. Bucket không có phiên nào với người dùng cả; chữ ký trong chuỗi truy vấn chính là toàn bộ phần cấp quyền. Lựa chọn A gọi tên một trường không tồn tại trong lược đồ CORS của R2 lẫn S3 — cả hai đều không có cờ <code>AllowCredentials</code>, nên phản hồi không kèm header <code>Access-Control-Allow-Credentials</code>. Lựa chọn B làm mọi thứ tệ hơn: đặc tả CORS cấm ghép nguồn dấu sao với <code>credentials: &quot;include&quot;</code>. Còn lựa chọn D vứt bỏ cả chương 4 khi đưa máy chủ của bạn trở lại đường đi của dữ liệu.',
          ),
        }),

        mcq({
          prompt: B(
            'An upload fails and the bug report says "CORS error". The DevTools Network tab shows:' + code(
              'Console:   fetch failed: net::ERR_FAILED\n' +
              'Network:   one (failed) entry — no HTTP status code, no response headers',
            ) + 'What does the evidence actually say?',
            'Một lượt tải lên hỏng và báo cáo lỗi ghi "lỗi CORS". Tab Network của DevTools cho thấy:' + code(
              'Console:   fetch failed: net::ERR_FAILED\n' +
              'Network:   mot dong (failed) — khong co ma trang thai HTTP, khong co header phan hoi',
            ) + 'Bằng chứng này thật sự nói lên điều gì?',
          ),
          options: [
            B('The CORS policy is so strict that the browser hides the HTTP status whenever the origin is absent from <code>AllowedOrigins</code>', 'Chính sách CORS quá chặt khiến trình duyệt ẩn mã HTTP khi nguồn vắng mặt khỏi <code>AllowedOrigins</code>'),
            B('This is not a CORS policy rejection: no HTTP response arrived, pointing to DNS, TLS, TCP, a firewall, or a bad URL — verify with <code>curl -v</code>', 'Không phải lỗi CORS: không có phản hồi HTTP nào về, gợi ý lỗi DNS, TLS, TCP, tường lửa hay sai URL — kiểm bằng <code>curl -v</code>'),
            B('The preflight succeeded and the bucket silently dropped the PUT connection with no status code, which is how an expired signature looks in DevTools', 'Preflight đã qua nhưng bucket âm thầm ngắt kết nối PUT mà không trả mã trạng thái, đó là hình dạng của chữ ký hết hạn trong DevTools'),
            B('The browser cached a failed preflight from an earlier upload attempt and aborted locally without sending any network request until <code>MaxAgeSeconds</code> expires', 'Trình duyệt đã cache một lượt preflight hỏng từ lần tải trước và tự huỷ cục bộ mà không gửi request mạng cho tới khi hết <code>MaxAgeSeconds</code>'),
          ],
          correct: 1,
          explanation: EX(
            'Lesson 5.3 calls this "the one CORS bug your CORS policy cannot fix". When a bucket actually rejects a request via CORS, the Network tab shows a completed HTTP response (with a status code and a CORS error annotation). A <code>(failed)</code> row with no HTTP status code and no response headers means the request never received a response at all — typically DNS, TLS, TCP, a corporate proxy/firewall, or a typo in the endpoint URL. (And if the Network tab shows literally no entry at all, check DevTools filters, a malformed URL failing before dispatch, or a browser extension.) Option D is also false: browsers never cache failed preflights. Run <code>curl -v</code> against the endpoint to separate transport failures from CORS in seconds.',
            'Bài 5.3 gọi đây là "lỗi CORS mà chính sách CORS không sửa được". Khi bucket thật sự từ chối vì CORS, tab Network vẫn hiện phản hồi HTTP hoàn chỉnh (có mã trạng thái và ghi chú lỗi CORS). Một dòng <code>(failed)</code> không có mã trạng thái HTTP lẫn header phản hồi nghĩa là request chưa từng nhận được phản hồi từ máy chủ — thường do DNS, TLS, TCP, tường lửa/proxy công ty, hoặc gõ nhầm URL endpoint. (Còn nếu tab Network hoàn toàn trống trơn không có dòng nào, hãy kiểm bộ lọc Network, lỗi URL dị dạng trước khi gửi, hoặc tiện ích chặn trên trình duyệt.) Lựa chọn D cũng sai: trình duyệt không bao giờ cache preflight hỏng. Chạy <code>curl -v</code> vào endpoint sẽ tách lỗi kết nối khỏi lỗi CORS chỉ trong vài giây.',
          ),
        }),

        mcq({
          prompt: B(
            'Choose TWO statements about CORS that are true.',
            'Chọn HAI phát biểu ĐÚNG về CORS.',
          ),
          options: [
            B('Header names in the policy are case-insensitive, so <code>X-Amz-Content-Sha256</code> and <code>x-amz-content-sha256</code> behave identically', 'Tên header trong chính sách không phân biệt hoa thường, nên <code>X-Amz-Content-Sha256</code> và <code>x-amz-content-sha256</code> hành xử y hệt nhau'),
            B('Once a cross-origin PUT returns 200 with matching origins and methods, JavaScript can automatically read <code>ETag</code> without listing it in <code>ExposeHeaders</code>', 'Khi một lượt PUT khác nguồn trả 200 với nguồn và phương thức khớp, JavaScript tự đọc được <code>ETag</code> mà không cần thêm nó vào <code>ExposeHeaders</code>'),
            B('A CORS policy on the bucket protects the bucket from unauthorized writes, making a wildcard origin a backend security hole even with signed URLs', 'Một chính sách CORS trên bucket bảo vệ bucket khỏi các lượt ghi trái phép, khiến nguồn dấu sao thành lỗ hổng backend kể cả khi bắt buộc ký URL'),
            B('An origin is matched as an exact scheme-plus-host-plus-port string, so <code>https://a.com</code>, <code>https://www.a.com</code> and <code>http://a.com</code> are three distinct origins', 'Một origin được so khớp chính xác theo chuỗi lược đồ-máy chủ-cổng, nên <code>https://a.com</code>, <code>https://www.a.com</code> và <code>http://a.com</code> là ba origin khác nhau'),
          ],
          correct: [0, 3],
          explanation: EX(
            'Both true statements come from Lesson 5.3: HTTP header names are case-insensitive, and origins are compared as exact <code>scheme + host + port</code> strings (so missing <code>www.</code> blocks every user on that hostname). Option B is false: even when a cross-origin PUT succeeds with 200, browsers only expose CORS-safelisted response headers to script — <code>ETag</code> returns <code>null</code> unless listed in <code>ExposeHeaders</code> (which is why uploads appear to succeed in Network while JS fails to read the ETag). Option C mistakes CORS for server-side authorization: CORS is enforced only by browsers and never stops <code>curl</code>, scripts, or servers; the signature is what protects the bucket.',
            'Cả hai phát biểu đúng đều từ bài 5.3: tên header HTTP không phân biệt hoa thường, và origin được so khớp chuỗi chính xác theo <code>lược đồ + máy chủ + cổng</code> (nên thiếu <code>www.</code> sẽ chặn sạch người dùng vào từ tên miền đó). Lựa chọn B sai: ngay cả khi lượt PUT khác nguồn trả 200 thành công, trình duyệt chỉ cho script đọc các header phản hồi nằm trong danh sách an toàn mặc định — <code>ETag</code> sẽ trả về <code>null</code> nếu không khai báo trong <code>ExposeHeaders</code> (nên trong Network thấy 200 mà code JS lại không đọc được ETag). Lựa chọn C nhầm CORS với cơ chế cấp quyền phía máy chủ: CORS chỉ do trình duyệt thi hành và không chặn <code>curl</code>, script hay máy chủ; chữ ký mới là thứ bảo vệ bucket.',
          ),
        }),

        // ── Chương 6 — lifecycle và cleanup ─────────────────────────────
        mcq({
          prompt: B(
            'On a new bucket with no lifecycle rules yet, a deploy script tries to apply a policy containing an <code>abort-mpu</code> rule alongside a burst rule with <code>Expiration: { Days: 0 }</code>. Live endpoints reject <code>Days: 0</code>:' + code(
              'err.Code : InvalidArgument   HTTP 400\n' +
              'message  : Days must be positive integer when used with Expiration',
            ) + 'The lesson warns against <code>Days: 0</code> as "delete immediately". What is the real risk when this call fails?',
            'Trên một bucket mới chưa có lifecycle rule nào, một script triển khai cố áp một chính sách gồm rule <code>abort-mpu</code> kèm một rule dọn dẹp đặt <code>Expiration: { Days: 0 }</code>. Máy chủ sống từ chối <code>Days: 0</code>:' + code(
              'err.Code : InvalidArgument   HTTP 400\n' +
              'message  : Days must be positive integer when used with Expiration',
            ) + 'Bài học cảnh báo <code>Days: 0</code> là "xoá ngay lập tức". Rủi ro thật khi lượt gọi này hỏng là gì?',
          ),
          options: [
            B('The <code>Days: 0</code> rule deletes every matching object on the next lifecycle sweep, wiping the prefix before anyone reviews the change', 'Rule <code>Days: 0</code> xoá sạch mọi object khớp ở lượt quét lifecycle kế tiếp, quét sạch tiền tố trước khi có ai kịp rà lại thay đổi'),
            B('The entire PUT is rejected atomically, so ignoring the 400 leaves this new bucket with no rules at all — not even <code>abort-mpu</code>', 'Cả lệnh PUT bị từ chối toàn phần, nên bỏ qua mã 400 sẽ để bucket mới này chạy mà không có rule nào — kể cả <code>abort-mpu</code>'),
            B('<code>Days: 0</code> is saved as "never expire", so <code>abort-mpu</code> runs normally while the cleanup prefix silently stays forever', '<code>Days: 0</code> được lưu thành "không hết hạn", nên <code>abort-mpu</code> vẫn chạy bình thường còn tiền tố cần dọn thì âm thầm sống mãi'),
            B('The 400 is only a partial warning: valid rules in the same array are still committed, and only the <code>Days: 0</code> entry is dropped', 'Mã 400 chỉ là cảnh báo một phần: các rule hợp lệ trong cùng mảng vẫn được lưu lại, chỉ riêng mục <code>Days: 0</code> bị loại bỏ'),
          ],
          correct: 1,
          explanation: EX(
            'Measured on a live endpoint, and AWS S3 requires a positive integer for <code>Expiration.Days</code> as well — zero is rejected outright. Because <code>PutBucketLifecycleConfiguration</code> is atomic (all-or-nothing), one invalid rule rejects the entire array. On a new bucket with no prior policy, ignoring the 400 leaves zero lifecycle rules running (not even <code>abort-mpu</code>); on a bucket that already had a policy, the old policy stays untouched and none of your new rules take effect. Always verify with <code>GetBucketLifecycleConfiguration</code> after writing.',
            'Đo trên máy chủ sống, và tài liệu AWS S3 cũng yêu cầu <code>Expiration.Days</code> phải là số nguyên dương — giá trị 0 bị từ chối thẳng. Vì <code>PutBucketLifecycleConfiguration</code> có tính nguyên tử (được ăn cả ngã về không), một rule sai làm cả mảng bị từ chối. Trên bucket mới chưa có cấu hình cũ, bỏ qua mã 400 sẽ để bucket không có rule nào (kể cả <code>abort-mpu</code>); còn trên bucket đã có cấu hình trước đó, cấu hình cũ giữ nguyên còn mọi rule mới không có hiệu lực. Luôn đọc lại bằng <code>GetBucketLifecycleConfiguration</code> sau khi ghi.',
          ),
        }),

        mcq({
          prompt: B(
            'Lesson 6.2 lists classes of object that were never meant to be permanent:' + code(
              'export/report downloads       user downloads once, never again\n' +
              'video transcoding staging     kept only until the final output exists\n' +
              'log/audit archives            compliance says "at least N days"\n' +
              'password reset attachments    should not survive the request\n' +
              'thumbnails of deleted posts   the app forgot to clean them up',
            ) + 'A README says "everything under tmp/ is temporary". What does Lesson 6.2 say about that?',
            'Bài 6.2 liệt kê các loại object vốn không bao giờ được định là vĩnh viễn:' + code(
              'file xuat / bao cao       nguoi dung tai mot lan roi thoi\n' +
              'noi trung chuyen transcode video  chi giu toi khi co ban cuoi\n' +
              'kho log / kiem toan       tuan thu doi "it nhat N ngay"\n' +
              'file dinh kem dat lai mat khau   khong nen song qua request\n' +
              'thumbnail cua bai da xoa  ung dung quen don',
            ) + 'Một file README ghi "mọi thứ dưới tmp/ đều là tạm". Bài 6.2 nói gì về chuyện đó?',
          ),
          options: [
            B('"Temporary" only holds when enforced: without a lifecycle rule those objects bill forever, and app-state orphans like deleted-post thumbnails also need a cleanup job', '"Tạm" chỉ có nghĩa khi được thi hành: không có lifecycle rule thì object bị tính tiền mãi mãi, còn đồ mồ côi theo trạng thái app như thumbnail bài đã xoá cần job dọn dẹp'),
            B('It is worse than nothing because a <code>tmp/</code> prefix makes readers assume a rule exists; the right fix is removing the README line so the console is the only source of truth', 'Nó tệ hơn không ghi gì vì tiền tố <code>tmp/</code> khiến người đọc tưởng đã có rule; cách sửa đúng là xoá dòng README ấy để bảng điều khiển làm nguồn sự thật duy nhất'),
            B('It is enough documentation as long as the team reviews the bucket each quarter and manually deletes whatever the README marks disposable', 'Đó là tài liệu đủ dùng miễn là nhóm rà bucket mỗi quý rồi tự tay xoá đi những thứ mà README ghi là có thể bỏ'),
            B('The README is the right place for retention notes, because a lifecycle rule cannot tell whether a user has already downloaded an export file', 'README đúng là chỗ ghi quy ước lưu giữ, vì một lifecycle rule không phân biệt được người dùng đã tải xong file xuất hay chưa'),
          ],
          correct: 0,
          explanation: EX(
            'The lesson puts it in one sentence — a comment saying a folder is temporary costs you money forever — and the table is there to show how many kinds of object fall into it. Two entries are worth separating out. Password reset attachments are the easy case: a fixed one-day rule on <code>auth/reset/</code> closes the problem. Thumbnails of deleted posts are the hard one, and Chapter 6.3 explains why: "is this key still referenced" is a fact in your database, and lifecycle only sees age, prefix, and size — so that class needs a cleanup or reconciliation job, not just prefix design. Option B is right that an unenforced convention misleads, and wrong about the fix: enforce expiry with a rule, do not just delete the README note.',
            'Bài học gói gọn trong một câu — một dòng chú thích nói thư mục này là tạm sẽ tốn tiền của bạn mãi mãi — và bảng trên cho thấy có bao nhiêu loại object rơi vào tình huống đó. Hai mục cuối cần tách bạch. File đính kèm đặt lại mật khẩu là ca dễ: một rule 1 ngày cố định trên <code>auth/reset/</code> là xử lý xong. Thumbnail của bài đã xoá mới là ca khó, và bài 6.3 giải thích vì sao: "key này còn được tham chiếu không" là sự thật nằm trong cơ sở dữ liệu, còn lifecycle chỉ thấy tuổi, tiền tố và kích thước — nên loại đó cần một job dọn dẹp hoặc đối soát chứ chỉ thiết kế tiền tố không giải quyết nổi. Lựa chọn B đúng ở chỗ quy ước không thi hành thì dễ gây hiểu lầm, nhưng sai ở cách sửa: hãy gắn rule xoá thật chứ không chỉ xoá dòng README.',
          ),
        }),

        mcq({
          prompt: B(
            'Two rules are saved together and the server accepts both. Measured:' + code(
              'Rules = [\n' +
              '  { ID: "a", Status: "Enabled", Filter: { Prefix: "exports/" },\n' +
              '    Expiration: { Days: 30 } },\n' +
              '  { ID: "b", Status: "Enabled", Filter: { Prefix: "exports/" },\n' +
              '    Expiration: { Days: 7 } } ]\n' +
              '  -> HTTP 200, both rules read back',
            ) + 'What happens to a 10-day-old object under <code>exports/</code>?',
            'Hai rule được lưu cùng nhau và máy chủ nhận cả hai. Đo thật:' + code(
              'Rules = [\n' +
              '  { ID: "a", Status: "Enabled", Filter: { Prefix: "exports/" },\n' +
              '    Expiration: { Days: 30 } },\n' +
              '  { ID: "b", Status: "Enabled", Filter: { Prefix: "exports/" },\n' +
              '    Expiration: { Days: 7 } } ]\n' +
              '  -> HTTP 200, doc lai thay ca hai rule',
            ) + 'Một object 10 ngày tuổi nằm dưới <code>exports/</code> sẽ ra sao?',
          ),
          options: [
            B('It survives: when two enabled rules disagree on expiration, the provider refuses to act on either until the conflict is manually resolved', 'Nó sống: khi hai rule đang bật mâu thuẫn thời hạn, nhà cung cấp từ chối chạy cả hai cho tới khi mâu thuẫn được sửa tay'),
            B('It survives until day 37, because when multiple enabled rules match the same prefix the provider sums their retention windows together', 'Nó sống tới ngày thứ 37, vì khi nhiều rule đang bật khớp cùng một tiền tố thì nhà cung cấp cộng dồn thời hạn lưu giữ của chúng'),
            B('It survives until day 30, because lifecycle rules are evaluated top-to-bottom in array order and the first matching rule takes precedence', 'Nó sống tới ngày thứ 30, vì các lifecycle rule được xét từ trên xuống theo thứ tự trong mảng và rule khớp đầu tiên thắng'),
            B('It is deleted: overlapping rules do not stack, and the earliest expiration (7 days) wins regardless of array order', 'Nó bị xoá: các rule chồng lấn không cộng dồn, và mốc hết hạn sớm nhất (7 ngày) thắng bất kể thứ tự khai báo'),
          ],
          correct: 3,
          explanation: EX(
            'Lesson 6.2 states the semantics: "an object matches every rule whose prefix matches it, and the earliest expiration wins". The measurement adds the part that makes it dangerous — the server accepts both rules without a word of complaint, so a contradiction is not a deploy-time error, it is a data-loss surprise that shows up whenever the shorter window elapses. This is why prefix design matters more than rule syntax: overlapping prefixes force you to derive the effective retention instead of reading it. Design prefixes so at most one rule matches.',
            'Bài 6.2 nêu ngữ nghĩa: "một object khớp với mọi rule có tiền tố khớp nó, và cái hết hạn sớm nhất thắng". Phép đo bổ sung đúng phần làm điều này thành nguy hiểm — máy chủ nhận cả hai rule mà không cảnh báo, nên một mâu thuẫn không phải lỗi lúc triển khai, mà là một cú mất dữ liệu bất ngờ đúng lúc khoảng ngắn hơn trôi qua. Đó là lý do thiết kế tiền tố quan trọng hơn cú pháp rule: các tiền tố chồng lấn khiến kết quả thành thứ bạn phải suy luận mới ra. Hãy thiết kế tiền tố sao cho nhiều nhất một rule khớp được.',
          ),
        }),

        mcq({
          prompt: B(
            'A team is choosing <code>AbortIncompleteMultipartUpload.DaysAfterInitiation</code> for a bucket that accepts 1 GB video uploads from consumer connections. Someone proposes 1 day, to reclaim the wasted storage fast. What is the argument against, and what does the clock actually measure?',
            'Một nhóm đang chọn <code>AbortIncompleteMultipartUpload.DaysAfterInitiation</code> cho một bucket nhận video 1 GB tải lên từ đường truyền của người dùng phổ thông. Có người đề xuất 1 ngày, để thu hồi dung lượng lãng phí thật nhanh. Lý lẽ phản đối là gì, và cái đồng hồ ấy thật ra đo cái gì?',
          ),
          options: [
            B('One day is fine because the timer resets after every <code>UploadPart</code>, so an upload still making slow progress can never be aborted by the rule', 'Một ngày là ổn vì đồng hồ chạy lại từ đầu sau mỗi lệnh <code>UploadPart</code>, nên lượt tải lên vẫn đang nhích dần thì rule không bao giờ huỷ được'),
            B('One day is fine because aborting only deletes stale parts and the next <code>UploadPart</code> reuses <code>UploadId</code>', 'Một ngày là ổn vì huỷ chỉ xoá phần cũ còn <code>UploadPart</code> sau tự khôi phục lại <code>UploadId</code> cũ'),
            B('One day is too short: the clock starts at <code>CreateMultipartUpload</code>, killing slow or paused uploads; 7 days is safer', 'Một ngày quá ngắn: đồng hồ tính từ <code>CreateMultipartUpload</code> nên giết lượt tải chậm hay tạm dừng; 7 ngày an toàn hơn'),
            B('One day is too short because the provider only runs multipart cleanup sweeps weekly, so any setting under 7 days rounds up with no effect', 'Một ngày quá ngắn vì nhà cung cấp chỉ chạy lượt quét dọn multipart mỗi tuần một lần, nên mọi giá trị dưới 7 ngày đều bị làm tròn lên'),
          ],
          correct: 2,
          explanation: EX(
            'Lesson 6.1 does the arithmetic that settles it: a 1 GB file over a 200 kbps link is about eleven hours before you count retries or a laptop lid closing overnight, so a one-day window kills real uploads. The word in the field name is the whole answer — <code>DaysAfterInitiation</code>, measured from <code>CreateMultipartUpload</code>, not from the last part that arrived. Option A is the intuitive and wrong reading, and it is why people pick aggressive values. The other half of the lesson is the ceiling: 30 days on a bucket leaking 100 GB a day is 3 TB of invisible storage by the time the rule fires, so 7 days is the common compromise, and an app with a resume feature should cover its slowest legitimate upload (resume window plus one).',
            'Bài 6.1 làm phép tính chốt lại chuyện này: một file 1 GB qua đường 200 kbps mất khoảng mười một giờ, chưa tính thử lại hay chuyện gập máy để qua đêm, nên cửa sổ một ngày sẽ giết những lượt tải lên có thật. Chữ nằm trong tên trường chính là cả câu trả lời — <code>DaysAfterInitiation</code>, tính từ <code>CreateMultipartUpload</code>, không tính từ phần cuối cùng vừa tới. Lựa chọn A là cách đọc theo trực giác và sai, và đó là lý do người ta chọn những giá trị quá gấp. Nửa còn lại của bài học là cái trần: 30 ngày trên một bucket rò 100 GB mỗi ngày là 3 TB dung lượng vô hình tính tới lúc rule chạy, nên 7 ngày là điểm dung hoà phổ biến, còn ứng dụng có tính năng tiếp tục tải nên đặt đủ phủ lượt tải hợp lệ chậm nhất (cửa sổ tiếp tục cộng thêm một).',
          ),
        }),

        mcq({
          prompt: B(
            'A reconciliation job scans the bucket and asks the database about each key it finds:' + code(
              'for (const o of page.Contents) {\n' +
              '  const row = await prisma.attachment.findUnique({ where: { r2Key: o.Key } });\n' +
              '  if (!row) orphans.push(o.Key);\n' +
              '}',
            ) + 'On a 1.2 million-object bucket this is a problem before it is a bug. Why, and what is the shape Lesson 6.3 asks for?',
            'Một job đối soát quét bucket rồi hỏi cơ sở dữ liệu về từng key nó tìm thấy:' + code(
              'for (const o of page.Contents) {\n' +
              '  const row = await prisma.attachment.findUnique({ where: { r2Key: o.Key } });\n' +
              '  if (!row) orphans.push(o.Key);\n' +
              '}',
            ) + 'Trên một bucket 1,2 triệu object thì đây là một vấn đề trước khi kịp là một lỗi. Vì sao, và bài 6.3 đòi hình dạng nào?',
          ),
          options: [
            B('It costs one Class A operation per object, making the scan costlier than the reclaimed storage; batch the listing by raising <code>MaxKeys</code> above 1000', 'Nó tốn một thao tác Class A cho mỗi object khiến lượt quét đắt hơn dung lượng thu hồi; hãy gộp lượt liệt kê bằng cách nâng <code>MaxKeys</code> quá 1000'),
            B('It opens a separate database transaction per object and drains the connection pool, so the fix is wrapping the entire page loop in one transaction', 'Nó mở một giao dịch cơ sở dữ liệu riêng cho từng object làm cạn bể kết nối, nên cách sửa là bọc cả vòng lặp trang vào một giao dịch duy nhất'),
            B('It fires 1.2 million single-row queries; batch once per 1000-key page with <code>where: { r2Key: { in: keys } }</code> instead', 'Nó bắn 1,2 triệu truy vấn đơn lẻ; hãy gom một lần mỗi trang 1000 key bằng <code>where: { r2Key: { in: keys } }</code>'),
            B('It queries keys in object-listing order rather than index order so every lookup becomes a full table scan; adding an index on <code>r2Key</code> fixes it completely', 'Nó hỏi key theo thứ tự liệt kê chứ không theo thứ tự chỉ mục nên mỗi lượt thành quét toàn bảng; chỉ cần thêm chỉ mục trên <code>r2Key</code> là xong'),
          ],
          correct: 2,
          explanation: EX(
            'Lesson 6.3 says it in one line — "one query per object is a million queries per million objects, and the reconciliation itself becomes the incident" — and points out that the 1000-key page size of <code>ListObjectsV2</code> lines up neatly with a batched <code>IN</code> query. Option A gets the wrong lever: the listing already costs one Class A per page, and you cannot raise <code>MaxKeys</code> past 1000 anyway, since the server caps it. Option D is worth thinking about separately — an index on the key column is genuinely necessary, and with it each of those million queries is fast, which is exactly what makes this failure sneaky: nothing is slow, there are just a million of them.',
            'Bài 6.3 nói gọn một dòng — "một truy vấn cho mỗi object là một triệu truy vấn cho một triệu object, và chính lượt đối soát trở thành sự cố" — và chỉ ra rằng cỡ trang 1000 key của <code>ListObjectsV2</code> khớp gọn với một truy vấn <code>IN</code> theo lô. Lựa chọn A cầm nhầm cần gạt: lượt liệt kê vốn đã tốn một Class A cho mỗi trang, mà bạn cũng không nâng <code>MaxKeys</code> quá 1000 được vì máy chủ chốt nó lại. Lựa chọn D đáng nghĩ riêng — một chỉ mục trên cột key thật sự là cần thiết, và có nó thì từng truy vấn trong một triệu truy vấn ấy đều nhanh, mà đó đúng là thứ làm kiểu hỏng này ranh mãnh: không có gì chậm cả, chỉ là có một triệu cái.',
          ),
        }),

        mcq({
          prompt: B(
            'Lesson 6.3 describes two directions of orphan. Users are filing tickets about broken images. Which direction is that, how do you detect it, and why does it feel more urgent than the other?',
            'Bài 6.3 mô tả hai chiều của object mồ côi. Người dùng đang gửi phiếu than phiền ảnh hỏng. Đó là chiều nào, phát hiện ra sao, và vì sao nó có vẻ gấp hơn chiều kia?',
          ),
          options: [
            B('Row without object — walk rows with <code>HeadObject</code> and flag <code>NotFound</code>; it hits users directly as broken images, not just storage spend', 'Hàng không có object — duyệt hàng gọi <code>HeadObject</code> bắt <code>NotFound</code>; nó đập thẳng vào mắt người dùng thành ảnh hỏng chứ không chỉ tốn tiền'),
            B('Object without row — list the bucket and check the database; it feels urgent because orphaned files are billed every month and keep piling up', 'Object không có hàng — liệt kê bucket rồi dò cơ sở dữ liệu; nó có vẻ gấp vì các file mồ côi bị tính tiền hàng tháng và cứ chất đống mãi'),
            B('Row without object — catch it with a lifecycle rule that expires database rows whose backing object vanished, the one DB case lifecycle handles', 'Hàng không có object — bắt bằng lifecycle rule tự cho hết hạn các hàng cơ sở dữ liệu mất object nền, ca DB duy nhất lifecycle xử lý được'),
            B('Both directions together — they are the same mismatch from opposite ends, so one scan comparing the listing to the table finds and fixes both', 'Cả hai chiều cùng lúc — chúng chỉ là một sự lệch nhìn từ hai đầu, nên một lượt quét so danh sách bucket với cả bảng là tìm và sửa được cả hai'),
          ],
          correct: 0,
          explanation: EX(
            'Orphan B (row without object) is the loud one, and Lesson 6.3 gives the real proportions from a measured cleanup: 142,551 objects with no row against 218 rows with no object. The rare direction is the one that generates support tickets, and the common one just quietly costs $0.62 a month. Note the detection asymmetry that follows: orphan A is found by listing the bucket in pages and batching the database question, while orphan B is found by walking unverified rows and calling <code>HeadObject</code> per row (treating <code>err.name === &quot;NotFound&quot;</code> as missing) — there is no batch HEAD, so concurrency (about 20 at a time) is the only lever. Option C is the chapter\'s central impossibility: lifecycle sees age, prefix, size, and storage class, never your database.',
            'Mồ côi kiểu B (hàng không có object) là kiểu ồn ào, và bài 6.3 cho tỉ lệ thật từ một lượt dọn dẹp đã đo: 142.551 object không có hàng so với 218 hàng không có object. Chiều hiếm gặp lại là chiều sinh ra phiếu hỗ trợ, còn chiều phổ biến thì chỉ lặng lẽ tốn 0,62 $ mỗi tháng. Để ý sự bất đối xứng trong cách phát hiện đi kèm: mồ côi A tìm bằng cách liệt kê bucket theo trang rồi gộp câu hỏi cơ sở dữ liệu, còn mồ côi B tìm bằng cách duyệt các hàng chưa xác minh và gọi <code>HeadObject</code> cho từng hàng (coi <code>err.name === &quot;NotFound&quot;</code> là thiếu) — không có lệnh HEAD theo lô, nên chạy song song (chừng 20 cái một lúc) là cần gạt duy nhất. Lựa chọn C chính là điều bất khả trung tâm của chương: lifecycle chỉ thấy tuổi, tiền tố, kích thước và lớp lưu trữ, không bao giờ nhìn thấy cơ sở dữ liệu của bạn.',
          ),
        }),

        mcq({
          prompt: B(
            'A bucket stores a monthly CSV export a user downloads once, and a permanent annual report, both under <code>reports/</code>. Lesson 6.2 calls this a prefix-design problem rather than a rule problem. What is the fix, and what does it buy beyond correctness?',
            'Một bucket lưu một file CSV xuất theo tháng mà người dùng tải đúng một lần, và một báo cáo thường niên lưu vĩnh viễn, cả hai đều nằm dưới <code>reports/</code>. Bài 6.2 gọi đây là vấn đề thiết kế tiền tố chứ không phải vấn đề của rule. Cách sửa là gì, và ngoài chuyện đúng đắn thì nó còn được gì?',
          ),
          options: [
            B('Give temporary exports a self-describing prefix like <code>reports/tmp-30d/</code> so the rule targets them cleanly and intent is obvious', 'Tách file xuất tạm sang tiền tố tự mô tả như <code>reports/tmp-30d/</code> để rule nhắm trúng đích và nhìn key là rõ ý định'),
            B('Attach custom metadata <code>x-amz-meta-retention: 30d</code> to temporary exports and filter the lifecycle rule on that header to keep paths flat', 'Gắn metadata tuỳ biến <code>x-amz-meta-retention: 30d</code> lên các file tạm rồi cho lifecycle rule lọc theo header đó để giữ đường dẫn gọn'),
            B('Keep one prefix and refresh the permanent report\'s <code>LastModified</code> by re-uploading it every month so the age rule never reaches it', 'Giữ một tiền tố rồi làm mới <code>LastModified</code> của báo cáo vĩnh viễn bằng cách tải lại mỗi tháng để rule theo tuổi không chạm tới'),
            B('Move the permanent annual report into a separate bucket, because one bucket cannot enforce two different retention policies at the same time', 'Chuyển báo cáo thường niên sang một bucket riêng, vì một bucket không thể áp dụng hai chính sách lưu giữ khác nhau cùng lúc'),
          ],
          correct: 0,
          explanation: EX(
            'The lesson\'s three points are all here: keep disposable and permanent apart, bake the retention into the path (<code>reports/tmp-30d/</code>) so any developer reading the bucket knows what disappears without opening the lifecycle config, and let the rule be boring. Option B fails on a fact worth knowing — lifecycle filters take a prefix, object tags on some providers, and object size; custom <code>x-amz-meta-*</code> metadata is NOT a filterable dimension. Option C is an antipattern: the day the monthly cron breaks, the permanent report gets deleted. Option D overshoots — one bucket holds as many retention policies as you have prefixes.',
            'Ba ý của bài học đều nằm ở đây: tách thứ vứt được khỏi thứ giữ lại, nướng luôn thời hạn vào đường dẫn (<code>reports/tmp-30d/</code>) để bất kỳ ai nhìn bucket cũng biết cái gì sẽ biến mất mà không cần mở cấu hình lifecycle, và để rule thật đơn giản. Lựa chọn B hỏng ở một sự thật đáng biết — bộ lọc lifecycle chỉ nhận tiền tố, thẻ tag ở vài nhà cung cấp, và kích thước object; metadata tuỳ biến <code>x-amz-meta-*</code> KHÔNG phải chiều lọc được. Lựa chọn C là phản mẫu: đúng ngày cron hàng tháng hỏng là báo cáo vĩnh viễn bị xoá. Lựa chọn D thì quá đà — một bucket chứa được bao nhiêu chính sách lưu giữ tuỳ số tiền tố bạn thiết kế.',
          ),
        }),

        mcq({
          prompt: B(
            'Three months after a lifecycle rule ships, the security team asks why <code>exports/user-42/2026-05-18-tax.csv</code> disappeared on 2026-06-18. What does Lesson 6.2 say a team needs in order to answer, and why is the bucket setting alone not enough?',
            'Ba tháng sau khi một lifecycle rule được đưa lên, bộ phận bảo mật hỏi vì sao <code>exports/user-42/2026-05-18-tax.csv</code> biến mất ngày 18/06/2026. Bài 6.2 nói một nhóm cần gì để trả lời được, và vì sao chỉ mỗi thiết lập trên bucket là chưa đủ?',
          ),
          options: [
            B('The provider\'s built-in deletion audit log, which automatically records every lifecycle deletion with its rule ID and stays available for a full year', 'Nhật ký kiểm toán xoá có sẵn của nhà cung cấp, thứ tự động ghi mọi lượt xoá lifecycle kèm ID rule và mặc định giữ trọn một năm'),
            B('Nothing beyond the console: the active rule is visible in the dashboard with its ID, so a screenshot answers the audit', 'Không cần gì ngoài bảng điều khiển đám mây: rule đang chạy hiện ngay trên đó kèm ID giải thích lượt xoá, nên chụp màn hình là đủ trả lời kiểm toán'),
            B('The lifecycle JSON committed to Git: the bucket only shows current state, while version control records when and why the rule changed', 'File JSON lifecycle đã commit vào Git: bucket chỉ hiện trạng thái hiện tại, còn lịch sử phiên bản mới ghi rõ rule đổi khi nào và vì sao'),
            B('A soft-delete prefix: instead of expiring objects, move them into <code>deleted/</code> so nothing truly disappears and every audit question is answered by looking', 'Một tiền tố xoá mềm: thay vì cho hết hạn thì chuyển object vào <code>deleted/</code> để không mất hẳn thứ gì và mọi câu hỏi kiểm toán đều nhìn thấy ngay'),
          ],
          correct: 2,
          explanation: EX(
            'The lesson frames it as a compliance problem rather than a storage problem, and the fix is version control: the bucket is the source of truth for what is enforced NOW (with no history of who changed it or when), while the lifecycle policy JSON committed alongside migrations provides the paper trail naming the rule, retention, and adoption date. Option D is a real technique with a real cost that the lesson pushes back on: a soft-delete prefix that nothing ever expires just keeps paying storage forever and defeats the rule. Option A overstates default logging — request logs exist (Lesson 7.3) but you must enable and pay to retain them.',
            'Bài học đóng khung đây là vấn đề tuân thủ chứ không phải vấn đề lưu trữ, và cách sửa là quản lý phiên bản: bucket là nguồn sự thật cho thứ đang được thi hành BÂY GIỜ (nhưng không có lịch sử ai sửa lúc nào), còn file JSON chính sách lifecycle commit cạnh các migration là dấu vết giấy tờ gọi rõ tên rule, thời hạn và ngày bắt đầu áp dụng. Lựa chọn D là kỹ thuật có thật nhưng tốn kém: một tiền tố xoá mềm không bao giờ hết hạn thì cứ trả tiền lưu trữ mãi và triệt tiêu lý do tồn tại của rule. Lựa chọn A nói quá về mặc định — ghi log request có tồn tại (bài 7.3) nhưng bạn phải tự bật và trả tiền lưu trữ.',
          ),
        }),

        // ── Chương 7 — quản lý chi phí ──────────────────────────────────
        mcq({
          prompt: B(
            'Lesson 7.1 compares R2\'s always-free monthly tier with the classic 12-month S3 free tier (for AWS accounts opened before the July 2025 credit model):' + code(
              'R2: 10 GB storage, 1M Class A, 10M Class B, zero egress\n' +
              'S3:  5 GB storage, 2k Class A, 20k Class B, first 100 GB egress',
            ) + 'A hobby project stores 3 GB and serves 40,000 image reads a month with almost no writes. What do those two tiers say?',
            'Bài 7.1 đặt gói miễn phí hằng tháng dài hạn của R2 cạnh gói miễn phí 12 tháng kiểu cũ của S3 (cho tài khoản AWS mở trước cơ chế tín dụng tháng 7/2025):' + code(
              'R2: 10 GB luu tru, 1M Class A, 10M Class B, egress bang 0\n' +
              'S3:  5 GB luu tru, 2k Class A, 20k Class B, 100 GB egress dau tien',
            ) + 'Một dự án nghiệp dư lưu 3 GB và phục vụ 40.000 lượt đọc ảnh mỗi tháng, gần như không ghi. Hai bảng miễn phí đó nói lên điều gì?',
          ),
          options: [
            B('Both tiers cover it comfortably, because 3 GB of storage and 40,000 monthly reads sit well below every limit on both lists', 'Cả hai gói đều phủ thoải mái, vì 3 GB lưu trữ và 40.000 lượt đọc mỗi tháng đều thấp hơn hẳn mọi hạn mức ở hai bảng'),
            B('R2 covers it all, while S3 runs out on requests first — 40,000 reads is double S3\'s 20,000 Class B allowance', 'R2 phủ trọn, còn S3 hết miễn phí trước ở dòng request — 40.000 lượt đọc gấp đôi hạn mức 20.000 Class B của S3'),
            B('S3 covers it and R2 does not, because R2 offers no free egress allowance and every image read leaves the network', 'S3 phủ được còn R2 thì không, vì R2 không có hạn mức egress miễn phí và mọi lượt đọc ảnh đều ra ngoài mạng'),
            B('Neither covers it: 3 GB exceeds S3 storage and 40,000 reads already exceed R2\'s Class B allowance', 'Không gói nào phủ được: 3 GB vượt hạn mức lưu trữ của S3 còn 40.000 lượt đọc đã vượt hạn mức Class B của R2'),
          ],
          correct: 1,
          explanation: EX(
            'Read the two lists against the workload: 3 GB fits under both storage figures (10 GB and 5 GB), and 40,000 reads fit easily inside R2\'s 10 million Class B but are twice the classic S3 free tier\'s 20,000 GET allowance. So the request line — not storage — is what crosses the threshold first. Note also the real-world timing caveat: that classic S3 free tier only applied for the first 12 months, and AWS accounts opened from July 15, 2025 onward use a credit-based free tier instead, whereas R2\'s monthly allowance is always-free. And R2\'s zero egress is a $0 rate, not an allowance that runs out (which is why option C is inverted).',
            'Đối chiếu hai bảng với tải công việc: 3 GB lọt dưới cả hai ngưỡng lưu trữ (10 GB và 5 GB), còn 40.000 lượt đọc nằm gọn trong 10 triệu Class B của R2 nhưng gấp đôi ngưỡng 20.000 lượt đọc của gói S3 kiểu cũ. Vậy dòng request — chứ không phải dung lượng — là thứ vượt trần trước tiên. Cũng lưu ý thêm về thời điểm: gói miễn phí S3 kiểu cũ chỉ áp dụng 12 tháng đầu, còn tài khoản AWS mở từ 15/7/2025 chuyển sang cơ chế tín dụng, trong khi hạn mức hằng tháng của R2 là miễn phí dài hạn. Còn egress bằng 0 của R2 là đơn giá 0 $, không phải hạn mức có thể dùng cạn (nên lựa chọn C bị ngược).',
          ),
        }),

        mcq({
          prompt: B(
            'Lesson 7.2 models the same 200,000 photos under three uncached read patterns:' + code(
              'read once per photo per month                 : 200,000 GET    = 0.2M Class B\n' +
              'each photo shown in 40 feeds/day              : 200,000x40x30  = 240M Class B\n' +
              'shown 3x as often (feed + profile + detail)   : 240M x 3       = 720M Class B',
            ) + 'What does this table establish about cost estimates?',
            'Bài 7.2 mô phỏng đúng 200.000 tấm ảnh đó dưới ba hình thái đọc không trúng cache:' + code(
              'doc mot lan moi anh moi thang                 : 200.000 GET    = 0,2M Class B\n' +
              'moi anh hien trong 40 bang tin/ngay           : 200.000x40x30  = 240M Class B\n' +
              'hien gap 3 lan (bang tin + ho so + chi tiet)  : 240M x 3       = 720M Class B',
            ) + 'Bảng này xác lập điều gì về việc ước lượng chi phí?',
          ),
          options: [
            B('An estimate only needs object count and total GB, since those are the primary billed dimensions and read traffic follows directly from them', 'Một ước lượng chỉ cần số lượng object và tổng GB, vì đó là hai chiều tính tiền chính còn lưu lượng đọc tự suy ra từ đó'),
            B('Read cost scales strictly with library size, so seeing the Class B line triple always means you stored three times as many photos', 'Chi phí đọc tỉ lệ chặt với quy mô thư viện, nên dòng Class B tăng gấp ba luôn đồng nghĩa bạn đã lưu lượng ảnh gấp ba'),
            B('Lowering image resolution is the main lever to cut Class B bills, because smaller JPEG files reduce the total count of GET operations', 'Hạ độ phân giải ảnh là cần gạt chính để giảm hoá đơn Class B, vì file JPEG nhỏ hơn sẽ làm giảm tổng số thao tác GET'),
            B('One library can span three orders of magnitude on reads from access pattern alone, so GB and object count mean little without reads-per-object', 'Cùng một thư viện có thể chênh ba bậc độ lớn ở dòng đọc chỉ do cách truy cập, nên GB và số object chẳng nói lên gì nếu thiếu lượt đọc mỗi object'),
          ],
          correct: 3,
          explanation: EX(
            'All three lines describe ONE library of 200,000 photos, yet the read count swings from 0.2 million to 720 million — a factor of 3,600 — while object count and stored bytes never change. Reads per object (together with your cache-hit ratio) is an independent variable, and ignoring it makes any cost estimate useless. Option C confuses bytes with operations: shrinking image dimensions cuts storage and S3 egress bytes, not the number of GET requests. (And note a common HTML misconception: a 3-variant <code>srcset</code> does NOT triple GETs per render — the browser downloads only one matching candidate per image, though more variants can lower CDN cache-hit ratios.)',
            'Cả ba dòng đều mô tả CÙNG MỘT thư viện 200.000 tấm ảnh, thế nhưng số lượt đọc chạy từ 0,2 triệu lên 720 triệu — chênh 3.600 lần — trong khi số object và số byte lưu trữ không hề đổi. Số lượt đọc trên mỗi object (cùng tỉ lệ trúng cache) là một biến độc lập, bỏ qua nó thì mọi ước lượng chi phí đều vô nghĩa. Lựa chọn C nhầm giữa dung lượng và số thao tác: giảm độ phân giải ảnh chỉ giảm lưu trữ và byte egress trên S3, không làm giảm số lệnh GET. (Cũng tránh hiểu nhầm phổ biến về HTML: một thẻ <code>srcset</code> 3 biến thể KHÔNG làm số GET gấp 3 mỗi lần hiển thị — trình duyệt chỉ tải một ứng viên phù hợp cho mỗi ảnh, dù nhiều biến thể có thể làm giảm tỉ lệ trúng cache CDN.)',
          ),
        }),

        mcq({
          prompt: B(
            'Lesson 7.2 puts pre-generated variants and on-demand generation side by side and calls on-demand "the modern default". For which workload does pre-generation still win, and why?',
            'Bài 7.2 đặt biến thể sinh sẵn cạnh biến thể sinh theo yêu cầu và gọi cách sinh theo yêu cầu là "mặc định hiện đại". Với tải công việc nào thì sinh sẵn vẫn thắng, và vì sao?',
          ),
          options: [
            B('A consumer photo feed, because users expect instant first views and a one-time 200–500 ms generation delay is unacceptable', 'Một bảng tin ảnh phổ thông, vì người dùng đòi lượt xem đầu tiên tức thì và độ trễ sinh ảnh 200–500 ms một lần là không chấp nhận được'),
            B('Batch pipelines like video encoding or print prep where nearly every variant is used, leaving no waste to save while on-demand adds per-miss compute', 'Pipeline theo lô như mã hoá video hay chế bản in nơi gần như mọi biến thể đều dùng tới, không có lãng phí để tiết kiệm mà sinh theo yêu cầu lại thêm tính toán'),
            B('Any archive above ten million objects, because CDN edge caches cannot store on-demand transformed variants once the bucket passes that size', 'Mọi kho trên mười triệu object, vì cache biên CDN không thể lưu biến thể sinh theo yêu cầu một khi bucket vượt mốc đó'),
            B('Any workload hosted on AWS S3 instead of R2, because on-demand image transformation requires Cloudflare Workers and has no AWS equivalent', 'Mọi tải công việc chạy trên AWS S3 thay vì R2, vì biến đổi ảnh theo yêu cầu đòi Cloudflare Workers mà AWS không có giải pháp tương đương'),
          ],
          correct: 1,
          explanation: EX(
            'The lesson\'s tradeoff table turns on one row: "cost when 90% of photos are never viewed" versus "cost when 100% of variants are used every day". On-demand wins the first case decisively, because a photo nobody opens generates nothing and stores nothing; pre-generation wins the second, because you pay the compute once up front instead of on each first miss, and there is no unused storage waste to avoid. Option A is the argument people reach for and the lesson answers it directly: the 200–500 ms is paid once per variant and every later request is a cache hit at ~50 ms. Option D is wrong on the facts — CloudFront plus Lambda@Edge or Vercel Image Optimization are common AWS-side equivalents.',
            'Bảng đánh đổi của bài học xoay quanh đúng một hàng: "chi phí khi 90% ảnh không bao giờ được xem" so với "chi phí khi 100% biến thể đều được dùng mỗi ngày". Sinh theo yêu cầu thắng ca đầu một cách dứt khoát, vì một tấm ảnh không ai mở thì không sinh gì và không lưu gì; sinh sẵn thắng ca sau, vì bạn trả phần tính toán đúng một lần trước thay vì trả ở mỗi lượt trượt đầu tiên, mà lại chẳng có lãng phí lưu trữ nào để tránh. Lựa chọn A là lý lẽ người ta hay với tới, và bài học trả lời thẳng: 200–500 ms ấy trả đúng một lần cho mỗi biến thể còn mọi lượt sau đều là trúng cache ở mức ~50 ms. Lựa chọn D sai về sự kiện — CloudFront cộng Lambda@Edge hay Vercel Image Optimization là những lựa chọn phổ biến ở phía AWS.',
          ),
        }),

        mcq({
          prompt: B(
            'A thumbnail pipeline writes content-hashed variants without a <code>Cache-Control</code> header, even though each URL maps forever to the same bytes. Which line of an R2 bill does this omission inflate, and why?',
            'Một pipeline thumbnail ghi các biến thể đặt tên theo mã băm nội dung mà không kèm header <code>Cache-Control</code>, dù mỗi URL mãi mãi trỏ vào đúng từng ấy byte. Việc bỏ sót này đội dòng nào trên hoá đơn R2, và vì sao?',
          ),
          options: [
            B('Storage, because objects uploaded without a cache header are placed in a costlier redundant tier', 'Lưu trữ, vì object thiếu header cache bị xếp vào tầng dự phòng có đơn giá mỗi GB-tháng cao hơn'),
            B('Class A writes, because every cache miss re-triggers the thumbnail pipeline and overwrites the variant object on a hot feed', 'Ghi Class A, vì mỗi lượt trượt cache lại kích hoạt pipeline thumbnail chạy lại và ghi đè lên object biến thể trên bảng tin nóng'),
            B('Class B reads — caches fall back to short default or heuristic TTLs and keep refetching immutable bytes from origin', 'Đọc Class B — cache rơi về TTL mặc định hay heuristic ngắn nên cứ phải tải lại từ gốc những byte vốn không đổi'),
            B('Egress, because responses served without a long cache header are billed at public internet egress rates even on Cloudflare R2', 'Egress, vì phản hồi thiếu header cache dài hạn bị tính theo đơn giá egress internet công khai ngay cả trên Cloudflare R2'),
          ],
          correct: 2,
          explanation: EX(
            'Every extra origin fetch or revalidation hits Class B reads. Without <code>Cache-Control</code>, browsers and CDNs do not necessarily refetch on every single view — they may apply short default or heuristic caching — yet they still expire and revalidate far more often than needed (in Lesson 7.2\'s hot-feed illustration, weak caching can multiply a $1 asset\'s request bill to $20). Because the objects are content-hashed, <code>public, max-age=31536000, immutable</code> is both safe and exact. Option D is false because R2 egress is $0 regardless of cache headers, and option B confuses a cache-miss read with re-running the write pipeline.',
            'Mỗi lượt tải lại hoặc xác thực lại về gốc đều đánh vào dòng đọc Class B. Khi thiếu <code>Cache-Control</code>, trình duyệt và CDN không nhất thiết tải lại từ gốc cho mọi người xem — chúng vẫn có thể cache theo mặc định ngắn hoặc heuristic — nhưng sẽ hết hạn và hỏi lại gốc thường xuyên hơn mức cần thiết rất nhiều (như minh hoạ bảng tin nóng ở bài 7.2, cache kém có thể đẩy chi phí request của một tài nguyên từ 1 $ lên 20 $). Vì object đặt tên theo mã băm nội dung, <code>public, max-age=31536000, immutable</code> vừa an toàn vừa chuẩn xác. Lựa chọn D sai vì egress của R2 luôn là 0 $ bất kể header cache, còn lựa chọn B nhầm giữa lượt đọc trượt cache với việc chạy lại pipeline ghi.',
          ),
        }),

        mcq({
          prompt: B(
            'Request logging is being turned on. Lesson 7.3 warns against one particular destination. Which, and what goes wrong?',
            'Ghi log request đang được bật. Bài 7.3 cảnh báo về một đích đến cụ thể. Đích nào, và hỏng ra sao?',
          ),
          options: [
            B('A bucket in a separate cloud account, because cross-account log delivery needs a role that the logging service cannot assume', 'Một bucket ở tài khoản đám mây khác, vì giao log chéo tài khoản cần vai trò mà dịch vụ ghi log không thể đóng được'),
            B('A bucket placed behind a custom domain, because log files pass through the CDN and cached copies drift from the real logs', 'Một bucket đặt sau custom domain, vì các file log đi qua CDN khiến bản cache bị lệch so với các file log gốc'),
            B('Any bucket with an expiration lifecycle rule, because expiring old log files breaks the audit chain and causes delivery to fail', 'Bất kỳ bucket nào có lifecycle rule hết hạn, vì xoá file log cũ làm đứt chuỗi kiểm toán nên dịch vụ sẽ từ chối giao log'),
            B('The same bucket being logged — log writes trigger more logs in a self-amplifying loop; deliver into a separate bucket', 'Chính bucket đang ghi log — mỗi lượt ghi log sinh thêm log thành vòng tự khuếch đại; hãy đổ sang bucket riêng'),
          ],
          correct: 3,
          explanation: EX(
            'The lesson states it plainly, and the loop is real if unspectacular — each batch of log events lands as an object, that write is an event, and so on. Always deliver logs into a separate bucket and exclude that log bucket from its own logging. The reason to care is not just extra writes but signal: your logs fill with your own logging, and the token-by-count query meant to spot a runaway script now has a permanent top entry that is you. Notice also that option C is backwards: a 30-day lifecycle expiration rule on the separate log bucket is good practice.',
            'Bài học nói thẳng, và cái vòng ấy có thật dù không ồn ào — mỗi lô sự kiện log đáp xuống thành một object, lượt ghi đó lại là một sự kiện, cứ thế lặp lại. Hãy luôn ghi log sang một bucket riêng và loại bucket log đó khỏi cấu hình log của chính nó. Lý do phải bận tâm không chỉ là thêm lượt ghi mà là nhiễu tín hiệu: log của bạn đầy lên bằng chính việc ghi log, khiến truy vấn đếm theo token để tìm script chạy loạn bị che bởi chính bạn. Lưu ý lựa chọn C còn bị ngược: gắn lifecycle rule hết hạn 30 ngày lên bucket chứa log riêng chính là thực hành nên làm.',
          ),
        }),

        mcq({
          prompt: B(
            'An incident is over. The rate alarm was set at 20,000 Class A ops/min and fired at 03:40; reading the metrics afterwards, the runaway was already clearly above baseline at 8,000 ops/min from 01:10. Lesson 7.3 gives a one-line action. What is it?',
            'Một sự cố đã kết thúc. Cảnh báo theo tốc độ đặt ở mức 20.000 thao tác Class A mỗi phút và nó kêu lúc 03:40; đọc lại số liệu sau đó thì thấy cái script chạy loạn đã vượt hẳn mức nền ở 8.000 thao tác/phút từ 01:10. Bài 7.3 đưa ra một hành động gọn một dòng. Đó là gì?',
          ),
          options: [
            B('Lower the rate-alarm threshold below 8,000 ops/min so the next runaway triggers an early warning instead of a late emergency', 'Hạ ngưỡng cảnh báo tốc độ xuống dưới 8.000 thao tác/phút để lần chạy loạn sau báo sớm thay vì đợi tới lúc khẩn cấp'),
            B('Raise the monthly budget alert ceiling, since the incident proved the previous dollar cap was set unrealistically low for this workload', 'Nâng trần cảnh báo ngân sách tháng lên, vì sự cố cho thấy hạn mức tiền trước đó đặt quá thấp so với tải công việc thực tế'),
            B('Replace the rate alarm with a budget alert, because the rate alarm fired too late to help while a budget alert names the exact dollar impact', 'Thay cảnh báo tốc độ bằng cảnh báo ngân sách, vì cảnh báo tốc độ kêu quá muộn còn cảnh báo ngân sách gọi rõ số tiền thiệt hại'),
            B('Revoke the leaked token that caused the spike and close the post-mortem, since that exact script cannot run again without credentials', 'Thu hồi token gây ra đợt tăng vọt rồi khép lại hậu kiểm, vì đúng cái script đó sẽ không chạy lại được nếu mất thông tin xác thực'),
          ],
          correct: 0,
          explanation: EX(
            'The lesson\'s runbook step is exactly this: after an incident, tighten the rate alarm down below where the anomaly first became visible above baseline. The rate alarm is the only defence that catches a script WHILE it is running — two and a half hours of headroom, in this case — so tuning it turns a post-mortem into prevention. Option C throws away the wrong layer: budget alerts are trailing by construction, reporting money already spent. Option D is a necessary immediate response and an incomplete fix, because the next runaway will come from a different token.',
            'Bước trong sổ tay vận hành của bài học đúng là vậy: sau sự cố, hạ ngưỡng cảnh báo tốc độ xuống dưới mức mà bất thường bắt đầu lộ rõ trên mức nền. Cảnh báo tốc độ là lớp duy nhất bắt được script TRONG LÚC nó đang chạy — ở ca này cứu được hai tiếng rưỡi — nên chỉnh ngưỡng mới biến buổi hậu kiểm thành phòng ngừa. Lựa chọn C vứt nhầm lớp: cảnh báo ngân sách luôn đi sau vì chỉ báo tiền đã tiêu. Lựa chọn D là bước ứng cứu tức thời cần thiết nhưng chưa đủ, vì lần chạy loạn tới sẽ đến từ một token khác.',
          ),
        }),

        mcq({
          prompt: B(
            'A photo product keeps the untouched original of every upload forever, alongside four widths in three formats. Lesson 7.2 suggests questioning that. What is the actual argument, and what is the counter-argument that decides it?',
            'Một sản phẩm ảnh giữ mãi mãi bản gốc chưa đụng tới của mọi lượt tải lên, bên cạnh bốn chiều rộng ở ba định dạng. Bài 7.2 gợi ý hãy đặt câu hỏi về việc đó. Lý lẽ thật là gì, và lý lẽ ngược lại nào quyết định chuyện này?',
          ),
          options: [
            B('Keep the original always: without it a pipeline change cannot regenerate variants cleanly, and re-encoding from a variant compounds compression loss', 'Luôn giữ bản gốc: không có nó thì khi đổi pipeline không thể sinh lại biến thể sạch sẽ, còn nén lại từ một biến thể sẽ dồn thêm mất mát chất lượng'),
            B('Delete the original always: the largest generated variant is visually indistinguishable to users, so no product ever needs the original bytes back', 'Luôn xoá bản gốc: biến thể lớn nhất nhìn bằng mắt thường không phân biệt nổi với người dùng, nên không sản phẩm nào từng cần lấy lại số byte gốc'),
            B('Keep originals only for paying customers, because storage spend should follow revenue and free-tier users cannot justify the extra gigabytes', 'Chỉ giữ bản gốc cho khách trả tiền, vì chi phí lưu trữ nên đi theo doanh thu và người dùng miễn phí không biện minh nổi cho số gigabyte thêm ra'),
            B('It depends on regeneration needs: the original often dominates storage, so keep it while your pipeline evolves or promote the largest variant once stable', 'Tuỳ vào nhu cầu sinh lại ảnh: bản gốc thường chiếm phần lớn dung lượng, nên giữ khi pipeline còn đổi hoặc đưa biến thể lớn nhất làm nguồn khi đã ổn định'),
          ],
          correct: 3,
          explanation: EX(
            'The lesson\'s own numbers make the size point concrete: a 5.24 MB original against 2.14 MB for all thirteen derived objects put together, so the original is about 70% of storage for that upload (roughly doubling or tripling total bytes). And the lesson\'s framing is a question rather than an absolute rule — "many discover they never opened it in three years" — so the answer has to name the deciding condition: keep originals if your image pipeline still evolves and will regenerate variants, or drop them and promote the largest variant as source of truth if it is stable. Option A states only one side ("always keep") and ignores the storage trade-off. Option C introduces split retention policies that break whenever a free user upgrades.',
            'Chính những con số của bài học làm ý về dung lượng thành cụ thể: bản gốc 5,24 MB so với 2,14 MB cho cả mười ba object dẫn xuất cộng lại, nên bản gốc chiếm chừng 70% dung lượng của lượt tải ấy. Cách bài học đặt vấn đề là một câu hỏi cân nhắc chứ không phải luật tuyệt đối — "nhiều nhóm nhận ra suốt ba năm chưa từng mở bản gốc" — nên câu trả lời cần gọi đúng điều kiện quyết định: giữ bản gốc nếu pipeline xử lý ảnh còn thay đổi và cần sinh lại biến thể, còn nếu đã ổn định thì bỏ bản gốc và đưa biến thể lớn nhất lên làm nguồn sự thật. Lựa chọn A chỉ nêu một vế ("luôn giữ") mà bỏ qua phần chi phí lưu trữ. Lựa chọn C tách hai chính sách lưu giữ cho cùng một loại dữ liệu nên sẽ vướng khi người dùng miễn phí nâng cấp.',
          ),
        }),

        mcq({
          prompt: B(
            'Choose TWO true statements about the five billing line items in Lesson 7.1.',
            'Chọn HAI phát biểu ĐÚNG về năm dòng hoá đơn ở bài 7.1.',
          ),
          options: [
            B('On a read-heavy public app serving files directly from S3, internet egress ($0.09/GB) often becomes the single largest line on the bill', 'Với một ứng dụng công khai đọc nhiều phục vụ file thẳng từ S3, egress internet (0,09 $/GB) thường trở thành dòng lớn nhất trên hoá đơn'),
            B('Class A operations cost over ten times Class B on both R2 and S3 (12.5×), making a <code>ListObjects</code> loop where <code>HeadObject</code> fits a classic silent cost', 'Thao tác Class A đắt hơn mười lần Class B trên cả R2 lẫn S3 (12,5×), khiến vòng lặp <code>ListObjects</code> thay cho <code>HeadObject</code> thành chi phí âm thầm kinh điển'),
            B('Infrastructure fees such as cross-region replication and VPC endpoint hours are always bundled into the storage rate and never billed separately', 'Các khoản phí hạ tầng như nhân bản chéo vùng hay giờ chạy VPC endpoint luôn được gộp vào đơn giá lưu trữ và không bao giờ tính riêng'),
            B('Storage is the line item that most often explains a sudden 3× jump in a monthly bill, so it should always be the first line inspected after a spike', 'Lưu trữ là dòng hay giải thích nhất cho một cú nhảy gấp 3 lần đột ngột trên hoá đơn tháng, nên luôn là dòng đầu tiên cần kiểm sau đợt tăng vọt'),
          ],
          correct: [0, 1],
          explanation: EX(
            'Both true statements reflect the published pricing model in Lesson 7.1: on S3, internet egress ($0.09/GB) quickly dwarfs storage ($0.023/GB) on read-heavy public workloads, and the published Class A vs Class B ratio is exactly 12.5× on both providers ($4.50 vs $0.36 per million on R2; $5.00 vs $0.40 per million on S3). Option D inverts the chapter\'s central advice: storage grows gradually and predictably, while Class A from a runaway listing or mass regeneration is what triples a bill overnight. Option C denies the fifth line item — replication, KMS calls, VPC endpoint hours, and log delivery are separate charges that stay invisible until turned on.',
            'Cả hai phát biểu đúng đều phản ánh bảng giá công bố ở bài 7.1: trên S3, egress internet (0,09 $/GB) nhanh chóng lấn át lưu trữ (0,023 $/GB) với các ứng dụng công khai đọc nhiều, và tỉ lệ giá Class A so với Class B là đúng 12,5 lần trên cả hai nhà cung cấp (4,50 $ so với 0,36 $/triệu trên R2; 5,00 $ so với 0,40 $/triệu trên S3). Lựa chọn D lộn ngược lời khuyên trung tâm của chương: lưu trữ tăng chậm và dễ đoán, còn Class A từ vòng lặp liệt kê chạy loạn hay đợt sinh lại hàng loạt mới là thứ nhân ba hoá đơn qua một đêm. Lựa chọn C phủ nhận dòng thứ năm — nhân bản, lệnh KMS, giờ chạy VPC endpoint và giao log đều là các khoản riêng thường bị quên cho tới khi bật lên.',
          ),
        }),

        // ── 2 câu lập trình ─────────────────────────────────────────────
        codeQ({
          points: 5,
          prompt: B(
            '<p><b>Q31 — Work out what a lifecycle configuration will actually do (chapter 6).</b> Reading a rule set and predicting its effect is the review step that catches the deletions nobody intended. Implement it.</p>' +
            '<ul>' +
            '<li><code>quyTacThang(quyTac, key)</code> — of all the rules that apply to <code>key</code>, return the one that decides it, or <code>null</code>. A rule applies when its <code>Status</code> is <code>&quot;Enabled&quot;</code>, it has a <code>Days</code> field, and the key <b>starts with</b> its <code>Prefix</code> (a plain string test — no path semantics). <b>Rules do not stack: the smallest Days wins.</b></li>' +
            '<li><code>xuLyObject(quyTac, o)</code> — with <code>o = { key, tuoi }</code> where <code>tuoi</code> is the age in days, return one line:<br>no rule → <code>&quot;&lt;key&gt; -&gt; GIU LAI&quot;</code>; age at or past the limit → <code>&quot;&lt;key&gt; -&gt; XOA (&lt;ID&gt;, &lt;Days&gt; ngay)&quot;</code>; otherwise <code>&quot;&lt;key&gt; -&gt; con &lt;N&gt; ngay (&lt;ID&gt;)&quot;</code> where N is the days remaining.</li>' +
            '<li><code>xuLyDangDo(quyTac, u)</code> — the same for an incomplete multipart upload, matched only against rules that carry <code>AbortDays</code>, with <code>&quot;-&gt; HUY (&lt;ID&gt;)&quot;</code> in place of XOA and the same <code>&quot;-&gt; con &lt;N&gt; ngay (&lt;ID&gt;)&quot;</code> otherwise. An upload is a different kind of thing from an object: an expiry rule must not touch it, and an abort rule must not touch an object.</li>' +
            '</ul>' +
            '<p>Three of the eight objects in the data exist to catch a specific mistake, and one of the rules is there because somebody forgot a trailing slash. Keep the given data and the printing loop exactly as they are.</p>',

            '<p><b>Câu 31 — Suy ra một bộ cấu hình lifecycle THẬT SỰ sẽ làm gì (chương 6).</b> Đọc một tập rule rồi đoán trước hiệu lực của nó chính là bước review bắt được những lượt xoá không ai định làm. Hãy cài đặt nó.</p>' +
            '<ul>' +
            '<li><code>quyTacThang(quyTac, key)</code> — trong tất cả các rule áp được vào <code>key</code>, trả về cái quyết định, hoặc <code>null</code>. Một rule áp được khi <code>Status</code> của nó là <code>&quot;Enabled&quot;</code>, nó có trường <code>Days</code>, và key <b>bắt đầu bằng</b> <code>Prefix</code> của nó (phép so chuỗi thuần — không có ngữ nghĩa đường dẫn). <b>Các rule không cộng dồn: Days nhỏ nhất thắng.</b></li>' +
            '<li><code>xuLyObject(quyTac, o)</code> — với <code>o = { key, tuoi }</code> trong đó <code>tuoi</code> là số ngày tuổi, trả về một dòng:<br>không rule nào → <code>&quot;&lt;key&gt; -&gt; GIU LAI&quot;</code>; tuổi bằng hoặc quá hạn → <code>&quot;&lt;key&gt; -&gt; XOA (&lt;ID&gt;, &lt;Days&gt; ngay)&quot;</code>; còn lại <code>&quot;&lt;key&gt; -&gt; con &lt;N&gt; ngay (&lt;ID&gt;)&quot;</code> với N là số ngày còn lại.</li>' +
            '<li><code>xuLyDangDo(quyTac, u)</code> — y như vậy cho một lượt multipart chưa hoàn tất, chỉ đối chiếu với những rule có <code>AbortDays</code>, dùng <code>&quot;-&gt; HUY (&lt;ID&gt;)&quot;</code> thay cho XOA và vẫn <code>&quot;-&gt; con &lt;N&gt; ngay (&lt;ID&gt;)&quot;</code> ở trường hợp còn lại. Một lượt tải lên là một loại thứ khác với một object: rule hết hạn không được đụng vào nó, và rule abort không được đụng vào một object.</li>' +
            '</ul>' +
            '<p>Ba trong tám object của phần dữ liệu có mặt để bắt một lỗi cụ thể, và một trong các rule nằm đó vì có người quên một dấu gạch chéo cuối. Giữ nguyên phần dữ liệu cho sẵn và vòng lặp in kết quả.</p>',
          ),
          language: 'javascript',
          starterCode:
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'const QUY_TAC = [\n' +
            "  { ID: 'abort-mpu',  Status: 'Enabled',  Prefix: '',            AbortDays: 7 },\n" +
            "  { ID: 'bao-cao',    Status: 'Enabled',  Prefix: 'bao-cao/',    Days: 30 },\n" +
            "  { ID: 'thieu-gach', Status: 'Enabled',  Prefix: 'bao-cao',     Days: 90 },\n" +
            "  { ID: 'tmp',        Status: 'Enabled',  Prefix: 'tmp-24h/',    Days: 1 },\n" +
            "  { ID: 'logs-cu',    Status: 'Disabled', Prefix: 'logs/',       Days: 14 },\n" +
            "  { ID: 'dat-lai-mk', Status: 'Enabled',  Prefix: 'auth/reset/', Days: 1 },\n" +
            '];\n' +
            'const KHO = [\n' +
            "  { key: 'bao-cao/thang-5.csv',      tuoi: 45 },\n" +
            "  { key: 'bao-cao/hom-nay.csv',      tuoi: 2 },\n" +
            "  { key: 'bao-cao-nam/tong-hop.csv', tuoi: 500 },\n" +
            "  { key: 'bao-cao.csv',              tuoi: 100 },\n" +
            "  { key: 'tmp-24h/xem-truoc.png',    tuoi: 3 },\n" +
            "  { key: 'logs/2026-01.jsonl',       tuoi: 200 },\n" +
            "  { key: 'auth/reset/abc.pdf',       tuoi: 1 },\n" +
            "  { key: 'users/42/avatar.jpg',      tuoi: 900 },\n" +
            '];\n' +
            'const DANG_DO = [\n' +
            "  { key: 'users/42/phim.mp4', tuoi: 9 },\n" +
            "  { key: 'users/7/phim.mp4',  tuoi: 2 },\n" +
            '];\n\n' +
            '// ── VIẾT LỜI GIẢI CỦA BẠN Ở ĐÂY ────────────────────────────────────────\n' +
            'function quyTacThang(quyTac, key) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            'function xuLyObject(quyTac, o) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            'function xuLyDangDo(quyTac, u) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'for (const o of KHO) console.log(xuLyObject(QUY_TAC, o));\n' +
            "for (const u of DANG_DO) console.log('[dang do] ' + xuLyDangDo(QUY_TAC, u));\n",
          expectedOutput:
            'bao-cao/thang-5.csv -> XOA (bao-cao, 30 ngay)\n' +
            'bao-cao/hom-nay.csv -> con 28 ngay (bao-cao)\n' +
            'bao-cao-nam/tong-hop.csv -> XOA (thieu-gach, 90 ngay)\n' +
            'bao-cao.csv -> XOA (thieu-gach, 90 ngay)\n' +
            'tmp-24h/xem-truoc.png -> XOA (tmp, 1 ngay)\n' +
            'logs/2026-01.jsonl -> GIU LAI\n' +
            'auth/reset/abc.pdf -> XOA (dat-lai-mk, 1 ngay)\n' +
            'users/42/avatar.jpg -> GIU LAI\n' +
            '[dang do] users/42/phim.mp4 -> HUY (abort-mpu)\n' +
            '[dang do] users/7/phim.mp4 -> con 5 ngay (abort-mpu)',
          sampleSolution:
            'function quyTacThang(quyTac, key) {\n' +
            '  const khop = quyTac.filter((r) =>\n' +
            "    r.Status === 'Enabled' && r.Days !== undefined && key.startsWith(r.Prefix));\n" +
            '  if (khop.length === 0) return null;\n' +
            '  // Không cộng dồn: hạn NGẮN NHẤT thắng, không phải rule khai trước.\n' +
            '  return khop.reduce((a, b) => (b.Days < a.Days ? b : a));\n' +
            '}\n\n' +
            'function xuLyObject(quyTac, o) {\n' +
            '  const r = quyTacThang(quyTac, o.key);\n' +
            "  if (!r) return o.key + ' -> GIU LAI';\n" +
            "  if (o.tuoi >= r.Days) return o.key + ' -> XOA (' + r.ID + ', ' + r.Days + ' ngay)';\n" +
            "  return o.key + ' -> con ' + (r.Days - o.tuoi) + ' ngay (' + r.ID + ')';\n" +
            '}\n\n' +
            'function xuLyDangDo(quyTac, u) {\n' +
            '  const r = quyTac.find((x) =>\n' +
            "    x.Status === 'Enabled' && x.AbortDays !== undefined && u.key.startsWith(x.Prefix));\n" +
            "  if (!r) return u.key + ' -> GIU LAI';\n" +
            "  if (u.tuoi >= r.AbortDays) return u.key + ' -> HUY (' + r.ID + ')';\n" +
            "  return u.key + ' -> con ' + (r.AbortDays - u.tuoi) + ' ngay (' + r.ID + ')';\n" +
            '}\n',
        }),

        codeQ({
          points: 5,
          prompt: B(
            '<p><b>Q32 — Turn a usage record into a bill, and say which line is driving it (chapter 7).</b> "Which provider is cheaper" is not a property of the provider, it is a property of the workload. Compute it.</p>' +
            '<ul>' +
            '<li><code>hoaDon(gia, d)</code> — return <code>{ luuTru, classA, classB, egress, tong, chuDao }</code>. Storage is <code>gb × gia.luuTru</code>; the two operation lines are <b>per million</b>, so divide the counts by 1,000,000 first; egress is <code>egressGb × gia.egress</code>. Round the four line items and the total with the given <code>lam()</code>, but <b>compute <code>tong</code> from the unrounded values</b>. <code>chuDao</code> is the name of the largest line: <code>&quot;luuTru&quot;</code>, <code>&quot;classA&quot;</code>, <code>&quot;classB&quot;</code> or <code>&quot;egress&quot;</code> — on a tie, the one that comes first in that order.</li>' +
            '<li><code>soSanh(d)</code> — return <code>{ r2, s3, tiSo, khuyenNghi }</code>. <code>tiSo</code> is the S3 total divided by the R2 total, rounded, or <code>null</code> if the R2 total is 0. <code>khuyenNghi</code> is <code>&quot;R2&quot;</code> when <code>tiSo</code> is at least 1.3, otherwise <code>&quot;HOA&quot;</code> — because a difference under 30% does not justify a migration.</li>' +
            '<li><code>listTrongVongLap(soFile)</code> — the cost on R2 of answering "does this key exist" once per file, two ways: <code>{ list, head, lang }</code>, where <code>list</code> charges a Class A per file, <code>head</code> charges a Class B, and <code>lang</code> is how many times more the listing costs.</li>' +
            '</ul>' +
            '<p>The four workloads are chosen so the dominant line is different in each, and one of them is a case where the two providers are close enough that moving is not worth it. Keep the given data and the printing loop exactly as they are.</p>',

            '<p><b>Câu 32 — Biến một bản ghi sử dụng thành một hoá đơn, và nói xem dòng nào đang đẩy nó (chương 7).</b> "Nhà cung cấp nào rẻ hơn" không phải tính chất của nhà cung cấp, nó là tính chất của tải công việc. Hãy tính ra.</p>' +
            '<ul>' +
            '<li><code>hoaDon(gia, d)</code> — trả về <code>{ luuTru, classA, classB, egress, tong, chuDao }</code>. Lưu trữ là <code>gb × gia.luuTru</code>; hai dòng thao tác tính <b>theo triệu</b> nên chia số lượng cho 1.000.000 trước; egress là <code>egressGb × gia.egress</code>. Làm tròn bốn dòng và cả tổng bằng hàm <code>lam()</code> cho sẵn, nhưng <b>tính <code>tong</code> từ các giá trị CHƯA làm tròn</b>. <code>chuDao</code> là tên dòng lớn nhất: <code>&quot;luuTru&quot;</code>, <code>&quot;classA&quot;</code>, <code>&quot;classB&quot;</code> hoặc <code>&quot;egress&quot;</code> — bằng nhau thì lấy cái đứng trước trong thứ tự ấy.</li>' +
            '<li><code>soSanh(d)</code> — trả về <code>{ r2, s3, tiSo, khuyenNghi }</code>. <code>tiSo</code> là tổng của S3 chia tổng của R2, đã làm tròn, hoặc <code>null</code> nếu tổng R2 bằng 0. <code>khuyenNghi</code> là <code>&quot;R2&quot;</code> khi <code>tiSo</code> từ 1,3 trở lên, không thì <code>&quot;HOA&quot;</code> — vì chênh lệch dưới 30% không biện minh nổi cho một cuộc migration.</li>' +
            '<li><code>listTrongVongLap(soFile)</code> — chi phí trên R2 để trả lời "key này có tồn tại không" một lần cho mỗi file, theo hai cách: <code>{ list, head, lang }</code>, trong đó <code>list</code> tính một Class A mỗi file, <code>head</code> tính một Class B, và <code>lang</code> là lượt liệt kê đắt gấp mấy lần.</li>' +
            '</ul>' +
            '<p>Bốn tải công việc được chọn sao cho dòng chủ đạo mỗi cái một khác, và một trong số đó là ca mà hai nhà cung cấp gần nhau tới mức chuyển đi không đáng. Giữ nguyên phần dữ liệu cho sẵn và vòng lặp in kết quả.</p>',
          ),
          language: 'javascript',
          starterCode:
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'const BANG_GIA = {\n' +
            '  R2: { luuTru: 0.015, classA: 4.50, classB: 0.36, egress: 0.00 },\n' +
            '  S3: { luuTru: 0.023, classA: 5.00, classB: 0.40, egress: 0.09 },\n' +
            '};\n' +
            'const CA = [\n' +
            "  { ten: 'app nho',   gb: 250,  classA: 45000,   classB: 6200000,   egressGb: 820 },\n" +
            "  { ten: 'kho anh',   gb: 1000, classA: 2800000, classB: 240000000, egressGb: 10000 },\n" +
            "  { ten: 'noi bo',    gb: 4000, classA: 120000,  classB: 900000,    egressGb: 0 },\n" +
            "  { ten: 'ghi nhieu', gb: 20,   classA: 9000000, classB: 50000,     egressGb: 5 },\n" +
            '];\n' +
            'const lam = (x) => Math.round(x * 100) / 100;\n\n' +
            '// ── VIẾT LỜI GIẢI CỦA BẠN Ở ĐÂY ────────────────────────────────────────\n' +
            'function hoaDon(gia, d) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            'function soSanh(d) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            'function listTrongVongLap(soFile) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'for (const d of CA) {\n' +
            '  const k = soSanh(d);\n' +
            "  console.log(d.ten + ' | R2 ' + k.r2.tong + ' (' + k.r2.chuDao + ')'\n" +
            "    + ' | S3 ' + k.s3.tong + ' (' + k.s3.chuDao + ')'\n" +
            "    + ' | ti so ' + k.tiSo + ' -> ' + k.khuyenNghi);\n" +
            '}\n' +
            'console.log(JSON.stringify(hoaDon(BANG_GIA.S3, CA[0])));\n' +
            'console.log(JSON.stringify(hoaDon(BANG_GIA.R2, CA[0])));\n' +
            'console.log(JSON.stringify(listTrongVongLap(50000)));\n',
          expectedOutput:
            'app nho | R2 6.18 (luuTru) | S3 82.26 (egress) | ti so 13.31 -> R2\n' +
            'kho anh | R2 114 (classB) | S3 1033 (egress) | ti so 9.06 -> R2\n' +
            'noi bo | R2 60.86 (luuTru) | S3 92.96 (luuTru) | ti so 1.53 -> R2\n' +
            'ghi nhieu | R2 40.82 (classA) | S3 45.93 (classA) | ti so 1.13 -> HOA\n' +
            '{"luuTru":5.75,"classA":0.22,"classB":2.48,"egress":73.8,"tong":82.26,"chuDao":"egress"}\n' +
            '{"luuTru":3.75,"classA":0.2,"classB":2.23,"egress":0,"tong":6.18,"chuDao":"luuTru"}\n' +
            '{"list":0.23,"head":0.02,"lang":12.5}',
          sampleSolution:
            'function hoaDon(gia, d) {\n' +
            '  const dong = {\n' +
            '    luuTru: d.gb * gia.luuTru,\n' +
            '    classA: (d.classA / 1e6) * gia.classA,\n' +
            '    classB: (d.classB / 1e6) * gia.classB,\n' +
            '    egress: d.egressGb * gia.egress,\n' +
            '  };\n' +
            '  // Tổng tính TRƯỚC khi làm tròn, nếu không bốn lần làm tròn sẽ trôi.\n' +
            '  const tong = dong.luuTru + dong.classA + dong.classB + dong.egress;\n' +
            "  let chuDao = 'luuTru';\n" +
            '  for (const k of Object.keys(dong)) if (dong[k] > dong[chuDao]) chuDao = k;\n' +
            '  return {\n' +
            '    luuTru: lam(dong.luuTru), classA: lam(dong.classA),\n' +
            '    classB: lam(dong.classB), egress: lam(dong.egress),\n' +
            '    tong: lam(tong), chuDao,\n' +
            '  };\n' +
            '}\n\n' +
            'function soSanh(d) {\n' +
            '  const r2 = hoaDon(BANG_GIA.R2, d);\n' +
            '  const s3 = hoaDon(BANG_GIA.S3, d);\n' +
            '  const tiSo = r2.tong === 0 ? null : lam(s3.tong / r2.tong);\n' +
            '  return {\n' +
            '    r2, s3, tiSo,\n' +
            "    khuyenNghi: tiSo !== null && tiSo >= 1.3 ? 'R2' : 'HOA',\n" +
            '  };\n' +
            '}\n\n' +
            'function listTrongVongLap(soFile) {\n' +
            '  const a = (soFile / 1e6) * BANG_GIA.R2.classA;   // LIST = Class A\n' +
            '  const b = (soFile / 1e6) * BANG_GIA.R2.classB;   // HEAD = Class B\n' +
            '  return { list: lam(a), head: lam(b), lang: lam(a / b) };\n' +
            '}\n',
        }),
      ],
    },
  ],
};
