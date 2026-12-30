/**
 * Object Storage — Progress Test 3 (Chương 8 → Chương 10).
 *
 * Đề tự soạn, bám sát `content/courses/object-storage/s08-migration.mjs`,
 * `s09-chan-doan.mjs` và `s10-on-thi.mjs`. 30 câu trắc nghiệm + 2 câu lập trình
 * làm ngay trong phòng thi.
 *
 * ⚠️ Mọi mã lỗi và mọi ETag trong đề này đều LẤY TỪ MỘT MÁY CHỦ S3-COMPATIBLE
 * SỐNG, dựng riêng cho đề bằng Docker:
 *
 *   MinIO           RELEASE.2025-09-07T16-13-09Z (go1.24.6, linux/arm64)
 *   @aws-sdk/client-s3            3.1071.0
 *   @aws-sdk/s3-request-presigner 3.1071.0
 *   Node v22.21.0, darwin-arm64, Docker Engine 29.5.3
 *   docker run -d --name ospt-minio -p 59300:9000 minio/minio server /data
 *
 * ⛔ KHÔNG chạm tới bucket R2 thật của dự án — không đọc `.env`, không dùng khoá
 * thật, không gọi một byte nào tới Cloudflare, không SSH vào đâu cả. Container
 * nháp đã `docker rm -f` sau khi đo xong.
 *
 * ⛔ KHÔNG câu nào trong đề dựa vào một phép đo THỜI GIAN hay THÔNG LƯỢNG do
 * tôi tự chạy: máy đang tải nặng nên mọi con số kiểu đó sẽ vô nghĩa. Các câu về
 * độ trễ (q22–q26) dùng đúng những con số GIÁO TRÌNH đã công bố và hỏi cách ĐỌC
 * chúng, không hỏi một phép đo mới nào.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * ⚠️ MỘT CHỖ MÁY KHÁC GIÁO TRÌNH — ĐỀ THEO MÁY, VÀ ĐÂY LÀ CHỖ QUAN TRỌNG NHẤT
 * ─────────────────────────────────────────────────────────────────────────────
 *
 *  • Bài 9.1 xếp LỆCH ĐỒNG HỒ thành "CAUSE 1" nằm dưới nhánh
 *    `SignatureDoesNotMatch`, và câu quiz 9.3 Q1 nói thẳng: thấy
 *    `<Code>SignatureDoesNotMatch</Code>` thì bước đầu tiên là đi kiểm
 *    `date -u`. Đo thật thì lệch đồng hồ CÓ MÃ LỖI RIÊNG. Ký tay một request
 *    SigV4 dạng header với `x-amz-date` lệch dần:
 *
 *        lệch   0 phút  -> 200 OK
 *        lệch -10 phút  -> 200 OK
 *        lệch -20 phút  -> 403 RequestTimeTooSkewed
 *        lệch +20 phút  -> 403 RequestTimeTooSkewed
 *        lệch  -2 ngày  -> 403 RequestTimeTooSkewed
 *          message: The difference between the request time and the server's
 *                   time is too large.
 *
 *    Nghĩa là: (a) trong cửa sổ 15 phút thì lệch KHÔNG gây lỗi gì cả, (b) ngoài
 *    cửa sổ ấy thì máy chủ nói thẳng ra là lệch giờ chứ không nói
 *    `SignatureDoesNotMatch`. Đi kiểm NTP khi thấy `SignatureDoesNotMatch` là
 *    đi nhầm hướng — thứ nên kiểm là secret và những gì client đã sửa sau khi
 *    ký. Câu 15 hỏi đúng chỗ này.
 *
 *    Với presigned URL thì lệch đồng hồ lại hiện ra dưới dạng thứ ba, cũng đo
 *    thật: ký ở mốc 20 phút QUÁ KHỨ với `expiresIn: 600` cho
 *    `403 AccessDenied "Request has expired"`, còn ký ở mốc 20 phút TƯƠNG LAI
 *    cho `403 AccessDenied "Request is not valid yet"`. Ba triệu chứng, một
 *    nguyên nhân.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * ⚠️ NHỮNG CHỖ CHỈ DỰA VÀO TÀI LIỆU, CHƯA ĐO ĐƯỢC
 * ─────────────────────────────────────────────────────────────────────────────
 *   – TOÀN BỘ chương 8 (câu 1–12): Super Slurper, Sippy, chính sách IAM của
 *     AWS, ba con số thông lượng migration, trần ~5.500 GET/s theo prefix của
 *     S3, và chuyện R2 không có versioning. Không có cách nào dựng lại một
 *     dịch vụ migration của Cloudflare trong một container nháp. Đề hỏi CƠ CHẾ
 *     và SỐ HỌC trên chính những con số giáo trình công bố.
 *   – Độ dài secret key (40 ký tự AWS, 64 ký tự R2 — câu 18): theo giáo trình.
 *   – Mọi con số độ trễ và thông lượng (câu 22–26): theo giáo trình, KHÔNG đo
 *     lại, vì máy dựng đề đang chạy nhiều việc khác.
 *   – Bảng giá R2/S3 (câu 5, 11, 29): giá công bố trong bài 2.1 và 7.1.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * Phân bố câu theo chương:
 *   Chương 8 — migration S3 → R2           12 câu   (q1–q12)
 *   Chương 9 — sách công thức chẩn đoán    12 câu   (q13–q24)
 *   Chương 10 — cái sống qua đo lường       6 câu   (q25–q30)
 *                                          ─────
 *                                          30 câu trắc nghiệm + 2 câu lập trình
 *
 * Phân bố vị trí đáp án — A 8 · B 8 · C 8 · D 8, tổng 32 ô chứ không phải 30:
 * câu 24 và câu 29 là câu "chọn HAI" nên mỗi câu góp hai ô. Đếm lại bằng:
 *   node -e "import('./content/exams/OBJECT-STORAGE-PT3.mjs').then(m=>{const d={};m.default.exams[0].questions.filter(q=>!q.language).forEach(q=>q.correctIndexes.forEach(c=>d[c]=(d[c]||0)+1));console.log(d)})"
 *
 * Hai câu lập trình chạy được bằng Node thuần, không cần mạng, không cần
 * `node_modules`. Bộ mã lỗi trong câu 31 và các ETag trong câu 32 đều là những
 * chuỗi ĐO THẬT ở trên, không có chuỗi nào bịa ra.
 *
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/OBJECT-STORAGE-PT3.mjs --apply
 */
import { B, EX, code, c, RUBRIC_CODE, ptInstructions, mcq, codeQ } from './_lib/objectstorage-exam-kit.mjs';

export default {
  course: { slug: 'object-storage' },
  exams: [
    {
      kind: 'FE',
      code: 'PT3',
      source: 'SAMPLE',
      sortOrder: 3,
      title: B(
        'Progress Test 3 — Chapters 8 to 10 (migration, the diagnosis cookbook, what survived measurement)',
        'Kiểm tra tiến độ 3 — Chương 8 đến 10 (migration, sách công thức chẩn đoán, cái sống qua đo lường)',
      ),
      description: B(
        'The last third of the Object Storage course: moving a live bucket to another provider without downtime, proving the move actually worked, reading a 403 and a latency histogram for what they really say, and telling a rule apart from a measurement that happened to hold once. 30 multiple-choice questions plus 2 coding questions you write here in the exam room.',
        'Một phần ba cuối của khoá Object Storage: chuyển một bucket đang sống sang nhà cung cấp khác mà không gián đoạn, chứng minh cuộc chuyển ấy thật sự thành công, đọc một cái 403 và một biểu đồ độ trễ đúng như chúng nói, và phân biệt một quy luật với một phép đo tình cờ đúng một lần. 30 câu trắc nghiệm và 2 câu lập trình viết ngay trong phòng thi.',
      ),
      durationMinutes: 75,
      totalPoints: 10,
      passMark: 4,
      shuffleQuestions: false,
      shuffleOptions: false,
      isPublished: true,
      instructions: ptInstructions(3, '8–10'),
      questions: [
        // ── Chương 8 — migration S3 → R2 ────────────────────────────────
        mcq({
          prompt: B(
            'Three completed migrations from Lesson 8.1:' + code(
              'A)    47 GB,   220,000 objects (avg 210 KB) -> 1h 42m\n' +
              'B)   2.8 TB, 4,100,000 objects (avg 715 KB) -> 22h 18m\n' +
              'C)  14.6 TB,    61,000 objects (avg 240 MB) -> 3d 07h',
            ) + 'A new source bucket holds 900 GB in 6 million objects. Which estimate follows from these figures?',
            'Ba cuộc migration đã hoàn tất, lấy từ bài 8.1:' + code(
              'A)    47 GB,   220.000 object (TB 210 KB) -> 1h 42m\n' +
              'B)   2,8 TB, 4.100.000 object (TB 715 KB) -> 22h 18m\n' +
              'C)  14,6 TB,     61.000 object (TB 240 MB) -> 3d 07h',
            ) + 'Một bucket nguồn mới chứa 900 GB trong 6 triệu object. Ước lượng nào rút ra được từ các con số trên?',
          ),
          options: [
            B('About seven hours, by scaling case B on bytes: 900 GB is roughly a third of 2.8 TB, and case B averaged 3.0 TB a day over 22 hours', 'Khoảng bảy giờ, nếu nhân theo dung lượng ca B: 900 GB bằng chừng một phần ba của 2,8 TB, mà ca B đạt trung bình 3,0 TB mỗi ngày'),
            B('About five hours, scaling case C by bytes: 900 GB is one-sixteenth of 14.6 TB at 4.4 TB/day', 'Khoảng năm giờ, tính theo dung lượng ca C: 900 GB bằng một phần mười sáu của 14,6 TB ở mức 4,4 TB/ngày'),
            B('More than a day: object count sets the ceiling, and 6 million objects exceeds case B\'s 4.1 million despite far fewer bytes', 'Hơn một ngày: số object mới là trần tốc độ, và 6 triệu object vượt mức 4,1 triệu của ca B dù tổng byte chỉ bằng một phần ba'),
            B('Impossible to estimate from these three runs, because migration throughput depends solely on the source region and none of the cases names one', 'Không ước lượng được từ ba ca trên, vì thông lượng migration phụ thuộc hoàn toàn vào region của bucket nguồn mà không ca nào nêu rõ'),
          ],
          correct: 2,
          explanation: EX(
            'The three cases show why per-object overhead (LIST, GET, PUT) dominates small-object migrations rather than total bytes: case C moved 14.6 TB in only 61,000 large objects at 4.4 TB/day (~770 objects/hour), whereas case B moved 2.8 TB (about three times 900 GB) in 4.1 million smaller objects at ~184,000 objects/hour, and case A moved 47 GB in 220,000 small objects at ~660 GB/day (~130,000 objects/hour). Scaling the new 900 GB bucket by bytes from C or B suggests only 5–7 hours, but its 6 million small objects (~150 KB average) exceed case B\'s count: at 184k objects/hour that takes ~33 hours (and ~46 hours at 130k/hour), plus 20–30% headroom for source rate limits — safely over a day.',
            'Ba ca cho thấy chi phí trên mỗi object (LIST, GET, PUT) mới là thứ chi phối khi migration gồm nhiều object nhỏ, chứ không phải tổng byte: ca C chuyển 14,6 TB trong chỉ 61.000 object lớn với tốc độ 4,4 TB/ngày (~770 object/giờ), còn ca B chuyển 2,8 TB (gấp chừng ba lần 900 GB) trong 4,1 triệu object nhỏ hơn ở mức ~184.000 object/giờ, và ca A chuyển 47 GB trong 220.000 object nhỏ ở mức ~660 GB/ngày (~130.000 object/giờ). Nếu nhân theo tổng byte từ ca C hay ca B thì chỉ ra 5–7 giờ, nhưng 6 triệu object nhỏ (~150 KB/object) lại vượt số object của ca B: ở tốc độ 184 nghìn object/giờ phải mất ~33 giờ (và ~46 giờ ở mức 130 nghìn/giờ), chưa kể 20–30% dự phòng cho giới hạn tốc độ phía nguồn — chắc chắn hơn một ngày.',
          ),
        }),

        mcq({
          prompt: B(
            'A managed copier reports "4,132,881 objects copied, 0 errors" against a bucket that used S3 versioning and had a bucket policy granting one prefix to a partner account. What did NOT travel?',
            'Một công cụ chép có quản lý báo "4.132.881 object copied, 0 errors" trên một bucket vốn bật versioning của S3 và có một bucket policy cấp quyền một tiền tố cho tài khoản đối tác. Cái gì KHÔNG đi theo?',
          ),
          options: [
            B('Nothing important: object metadata, ACLs and bucket policies all copy, and R2 stores prior versions under the same key with a version id', 'Không có gì quan trọng: metadata object, ACL và bucket policy đều được chép, còn R2 lưu các phiên bản cũ dưới cùng key kèm một version id'),
            B('The Cache-Control and Content-Type headers, which have to be reapplied afterwards with a copy-onto-itself pass, though the custom metadata does travel', 'Các header Cache-Control và Content-Type, phải áp lại sau bằng một lượt copy đè lên chính nó, còn metadata tuỳ biến thì có đi theo'),
            B('Only the versioning history, because access primitives are portable across S3-compatible providers and get recreated automatically from the source policy document', 'Chỉ có lịch sử phiên bản, vì các nguyên hàm về quyền truy cập di chuyển được giữa các nhà cung cấp S3-compatible và được dựng lại tự động từ tài liệu chính sách của nguồn'),
            B('The access primitives and the version history: ACLs, bucket policies and replication rules are not copied, and since R2 has no versioning only the latest version of each key lands', 'Các nguyên hàm về quyền và lịch sử phiên bản: ACL, bucket policy và quy tắc nhân bản đều không được chép, và vì R2 không có versioning nên chỉ bản mới nhất của mỗi key sang được'),
          ],
          correct: 3,
          explanation: EX(
            'Lesson 8.1 lists what does and does not travel, and the split is principled: bytes and per-object metadata copy (ETag, Content-Type, Content-Encoding, Cache-Control and <code>x-amz-meta-*</code> all come across), while anything that describes WHO MAY DO WHAT does not, because R2\'s access model is different — tokens with scopes rather than IAM principals and bucket policy documents. The versioning half is the one that loses data rather than configuration: prior versions are simply not represented at the destination, so if the source relied on versioning as its undo history, that history has to be exported separately before the source bucket is deleted.',
            'Bài 8.1 liệt kê thứ gì đi theo và thứ gì không, và ranh giới ấy có nguyên tắc: số byte và metadata theo từng object thì được chép (ETag, Content-Type, Content-Encoding, Cache-Control và <code>x-amz-meta-*</code> đều sang), còn mọi thứ mô tả AI ĐƯỢC LÀM GÌ thì không, vì mô hình quyền của R2 khác hẳn — token có phạm vi chứ không phải chủ thể IAM và tài liệu bucket policy. Nửa về versioning mới là nửa làm mất DỮ LIỆU chứ không phải mất cấu hình: các phiên bản cũ đơn giản là không được biểu diễn ở đích, nên nếu nguồn từng dựa vào versioning làm lịch sử hoàn tác thì phải xuất riêng lịch sử ấy ra trước khi xoá bucket nguồn.',
          ),
        }),

        mcq({
          prompt: B(
            'The copier offers two overwrite policies: <b>Skip if exists</b> and <b>Overwrite always</b>. A first run died halfway; meanwhile the app\'s dual-write has been writing updates to both the source (primary) and destination, and some existing keys were re-uploaded on the source. Which policy for the re-run, and why?',
            'Công cụ chép cho hai lựa chọn ghi đè: <b>Skip if exists</b> và <b>Overwrite always</b>. Lượt chạy đầu chết giữa chừng; trong lúc đó lượt ghi kép của ứng dụng vẫn ghi cập nhật vào cả nguồn (chính) lẫn đích, và vài key cũ đã được tải đè ở nguồn. Chọn chính sách nào cho lượt chạy lại, và vì sao?',
          ),
          options: [
            B('Skip if exists, because whenever a destination bucket is non-empty, skipping existing keys is always the safest default against accidental data loss', 'Skip if exists, vì hễ bucket đích không rỗng thì bỏ qua các key đã có luôn là lựa chọn mặc định an toàn nhất để tránh làm mất dữ liệu ngoài ý muốn'),
            B('Skip if exists, because any object written during dual-write is guaranteed to be newer than the source, so overwriting it would roll the destination back', 'Skip if exists, vì mọi object ghi qua luồng ghi kép chắc chắn mới hơn dữ liệu ở nguồn, nên ghi đè lên chúng sẽ kéo trạng thái ở đích lùi lại bản cũ'),
            B('Neither: wipe the destination bucket first, then re-run with Skip if exists, which is cheaper and avoids any possibility of stale objects', 'Không cái nào: xoá sạch bucket đích trước rồi chạy lại với Skip if exists, vừa rẻ hơn vừa loại bỏ hoàn toàn nguy cơ còn sót object cũ'),
            B('Overwrite always, accepting extra Class A writes: on a non-empty destination, Skip can permanently keep stale copies of keys re-uploaded on the source', 'Overwrite always, chấp nhận thêm chi phí Class A: với đích không rỗng, Skip có thể giữ mãi bản cũ của những key đã được tải lại ở phía nguồn'),
          ],
          correct: 3,
          explanation: EX(
            'Lesson 8.1 splits it on whether the destination is empty: with an empty destination Skip makes a resume free, while with a non-empty destination Skip can leave a genuinely stale copy of a re-uploaded key untouched forever. Because dual-write updates the source as primary and mirrors to the destination, the source stays authoritative — overwriting pushes the destination to converge toward the source rather than rolling it back. Note that Overwrite always still does not by itself guarantee an exact match against concurrent live writes happening during the copy (which is why post-copy reconciliation is still needed), but unlike Skip it replaces stale keys instead of preserving them. Wiping the destination first opens a window where readers get 404s, which is worse than paying for extra Class A writes.',
            'Bài 8.1 chia đôi đúng theo việc đích có rỗng hay không: với đích rỗng thì Skip giúp chạy tiếp miễn phí, còn với đích không rỗng thì Skip có thể để sót mãi bản cũ của một key đã được tải lại ở nguồn. Vì ghi kép ghi vào nguồn làm chính rồi nhân sang đích nên nguồn vẫn là bên có thẩm quyền — ghi đè giúp đích hội tụ về phía nguồn chứ không phải kéo lùi. Lưu ý rằng Overwrite always vẫn không tự bảo đảm khớp tuyệt đối nếu còn ghi đồng thời trong lúc đang chép (vì thế vẫn cần bước đối soát sau cùng), nhưng khác với Skip, nó thay thế các bản cũ thay vì bỏ qua chúng mãi mãi. Xoá sạch đích trước lại mở ra khoảng thời gian người đọc dính 404, tệ hơn hẳn việc trả thêm chi phí Class A.',
          ),
        }),

        mcq({
          prompt: B(
            'The IAM policy for the migration is being written. Which shape does Lesson 8.1 give, and why does the resource list have two entries?' + code(
              '"Action": ["s3:GetObject", "s3:ListBucket"],\n' +
              '"Resource": [\n' +
              '  "arn:aws:s3:::my-source-bucket",\n' +
              '  "arn:aws:s3:::my-source-bucket/*"\n' +
              ']',
            ),
            'Chính sách IAM cho cuộc migration đang được viết. Bài 8.1 cho hình dạng nào, và vì sao danh sách resource lại có hai mục?' + code(
              '"Action": ["s3:GetObject", "s3:ListBucket"],\n' +
              '"Resource": [\n' +
              '  "arn:aws:s3:::my-source-bucket",\n' +
              '  "arn:aws:s3:::my-source-bucket/*"\n' +
              ']',
            ),
          ),
          options: [
            B('The second entry is redundant defensive syntax; a single bucket ARN already covers every object inside it, and the wildcard form is kept only for older policy parsers', 'Mục thứ hai là cú pháp phòng thủ thừa; một ARN bucket đơn lẻ đã phủ mọi object bên trong nó, dạng có dấu sao chỉ được giữ lại cho những bộ phân tích chính sách đời cũ'),
            B('They target different resource levels: <code>ListBucket</code> acts on the bucket ARN while <code>GetObject</code> acts on object ARNs underneath it', 'Hai mục ứng với hai cấp resource: <code>ListBucket</code> tác động lên ARN của bucket, còn <code>GetObject</code> tác động lên ARN các object bên trong'),
            B('The first entry grants permission to create the destination bucket, and the second grants read access to source objects', 'Mục đầu cấp quyền tạo bucket đích khi khởi chạy, còn mục sau cấp quyền đọc các object trong bucket nguồn'),
            B('AWS evaluates the shorter ARN for GET requests and the longer wildcard ARN for HEAD requests, and the copier must send both during a migration', 'AWS xét ARN ngắn hơn cho các request GET và ARN có dấu sao cho các request HEAD, mà công cụ chép phải gửi cả hai loại này trong suốt quá trình'),
          ],
          correct: 1,
          explanation: EX(
            'This is a small, exact fact that costs an afternoon when you get it wrong, and it generalises past migration: bucket-level actions and object-level actions take different ARNs, so a policy is not "one resource with two spellings". The failure it produces is characteristic — the copier starts, lists nothing, and reports zero objects with no error, or lists everything and then fails on every read. The lesson pairs this with a second discipline worth keeping: generate a MIGRATION-SPECIFIC key rather than reusing the application\'s, so revoking it when the job finishes touches nothing else.',
            'Đây là một sự thật nhỏ và chính xác, sai nó thì mất cả buổi chiều, và nó tổng quát ra ngoài phạm vi migration: các hành động ở cấp bucket và ở cấp object nhận những ARN khác nhau, nên một chính sách không phải là "một resource viết theo hai kiểu". Kiểu hỏng nó sinh ra rất đặc trưng — công cụ chép khởi động, không liệt kê được gì, rồi báo không object nào mà chẳng có lỗi nào; hoặc liệt kê được hết rồi hỏng ở mọi lượt đọc. Bài học ghép chuyện này với một kỷ luật thứ hai đáng giữ: hãy sinh một khoá RIÊNG CHO MIGRATION chứ đừng dùng lại khoá của ứng dụng, để lúc job xong mà thu hồi nó thì không đụng tới thứ gì khác.',
          ),
        }),

        mcq({
          prompt: B(
            'A team budgets for moving 2.8 TB from S3 to R2. Using the published rates ($0.09/GB S3 egress, $0.0004 per thousand S3 GET requests, and no charge for the copier itself), which line items should appear in the plan?',
            'Một nhóm lập ngân sách để chuyển 2,8 TB từ S3 sang R2. Dùng bảng giá công bố (0,09 $/GB egress của S3, 0,0004 $ cho mỗi nghìn request GET của S3, và công cụ chép thì không tính tiền), kế hoạch nên có những dòng nào?',
          ),
          options: [
            B('Nothing beyond storage: the copier is free and R2 charges zero ingress, so migrating data out of S3 incurs no transfer or request charges', 'Không tốn thêm gì ngoài lưu trữ: công cụ chép miễn phí và R2 không tính phí chiều vào, nên kéo dữ liệu khỏi S3 không phát sinh phí truyền hay request'),
            B('Double storage for the overlap period only, because bulk transfer between major cloud providers is settled through peering rather than billed to customers', 'Chỉ tốn tiền lưu trữ gấp đôi trong giai đoạn chồng lấn, vì việc truyền dữ liệu lớn giữa hai đám mây lớn được bù trừ qua peering chứ không tính vào hoá đơn'),
            B('A Cloudflare ingress charge of roughly $252–$258, since the receiving provider bills for cross-cloud transfers', 'Một khoản phí chiều vào của Cloudflare khoảng 252–258 $, vì bên nhận tính tiền cho lượt truyền liên đám mây'),
            B('A one-time AWS egress charge of ~$252–$258, plus AWS S3 GET/LIST request charges, plus ongoing R2 storage (and overlap storage)', 'Khoản phí egress một lần phía AWS khoảng 252–258 $, cộng phí request GET/LIST trên S3, cộng lưu trữ R2 về sau (và lưu trữ giai đoạn chồng lấn)'),
          ],
          correct: 3,
          explanation: EX(
            'The egress math is straightforward: 2.8 TB × $0.09/GB is $252.00 using decimal GB (2,800 GB) or $258.05 using binary GiB (2,867.2 GiB) paid to AWS, and $0 ingress to Cloudflare. Lesson 10.1 files "migrating S3 to R2 costs nothing" in Column C for precisely this reason: the copier is free, the data leaving AWS is not. The line people forget is per-object request fees: listing and reading millions of objects generates S3 GET and LIST requests on AWS ("Class B" is Cloudflare R2\'s term, not AWS\'s), plus R2 Class A writes and double storage during the overlap window.',
            'Phép tính egress rất thẳng: 2,8 TB × 0,09 $/GB là 252,00 $ theo đơn vị thập phân (2.800 GB) hoặc 258,05 $ theo đơn vị nhị phân (2.867,2 GiB) trả cho AWS, còn Cloudflare thu 0 $ chiều vào. Bài 10.1 xếp câu "chuyển S3 sang R2 không tốn gì" vào Cột C đúng vì lý do này: công cụ chép miễn phí, còn dữ liệu rời khỏi AWS thì không. Dòng người ta hay quên là phí request theo từng object: liệt kê và đọc hàng triệu object sinh ra các request GET và LIST trên S3 phía AWS ("Class B" là thuật ngữ của Cloudflare R2, không phải của AWS), cộng thêm phí ghi Class A trên R2 và tiền lưu trữ gấp đôi trong giai đoạn chạy song song.',
          ),
        }),

        mcq({
          prompt: B(
            'Midway through migrating a large S3 bucket that uses default SSE-S3 (no KMS) and stores millions of objects under one flat prefix, the copier dashboard shows a subset of keys stuck in "retrying" and throughput drops sharply. What is the cause, and what can actually be done?',
            'Giữa chừng cuộc migration một bucket S3 lớn dùng mã hoá mặc định SSE-S3 (không dùng KMS) và chứa hàng triệu object dưới một tiền tố phẳng duy nhất, bảng điều khiển báo nhiều key kẹt ở "retrying" và thông lượng tụt mạnh. Nguyên nhân là gì, và thật ra làm được gì?',
          ),
          options: [
            B('The destination is throttling ingest because a single R2 bucket has a low fixed write ceiling, so splitting the destination into several buckets by prefix and pointing the copier at them restores the expected rate', 'Đích đang bóp chiều vào vì một bucket R2 đơn lẻ có trần ghi cố định thấp, nên chia đích ra nhiều bucket theo tiền tố rồi chĩa công cụ chép sang chúng sẽ khôi phục tốc độ mong đợi'),
            B('A transient network partition between the two providers, which the retry counter is faithfully reporting; pausing the migration for an hour and resuming it afterwards almost always clears the condition without any change', 'Một sự cố chia cắt mạng tạm thời giữa hai nhà cung cấp mà bộ đếm thử lại đang phản ánh; tạm dừng cuộc migration một tiếng rồi chạy lại sau đó gần như lúc nào cũng hết mà không cần đổi gì'),
            B('Source-side S3 per-prefix throttling (~5,500 GET/s per partitioned prefix): there is no copier knob to bypass it — spread prefixes, ask AWS Support to pre-partition ahead of a huge run, or wait out the backoff', 'Bóp tốc độ theo tiền tố ở S3 nguồn (~5.500 GET/s mỗi phân vùng): không có nút nào trong công cụ để vượt trần — chỉ có cách trải tiền tố, nhờ AWS phân vùng trước, hoặc chờ tự lùi'),
            B('Default SSE-S3 encryption requires a separate KMS decrypt call per object read, so the copier is queueing behind the AWS KMS request-per-second limit rather than the S3 storage tier', 'Mã hoá SSE-S3 mặc định đòi một lời gọi giải mã KMS riêng cho mỗi lượt đọc object, nên công cụ chép đang xếp hàng chờ giới hạn request mỗi giây của AWS KMS chứ không phải tầng S3'),
          ],
          correct: 2,
          explanation: EX(
            'S3 scales request capacity per partitioned prefix (around 5,500 GET/HEAD/s per partitioned prefix), and a single flat prefix can hit that ceiling and trigger 503 SlowDown retries while S3 partitions it. Crucially, this is an architectural partitioning behavior rather than a service quota you can raise by ticket: there is no setting inside the copier to bypass it — you can spread keys across prefixes, ask AWS Support to pre-partition ahead of a huge run, or simply let the copier back off and wait it out. The KMS option is ruled out here because default SSE-S3 does not call AWS KMS at all (KMS decryption errors or KMS throttling only apply to SSE-KMS objects).',
            'S3 mở rộng năng lực request theo từng phân vùng tiền tố (khoảng 5.500 GET/HEAD/s mỗi phân vùng), nên một tiền tố phẳng duy nhất có thể chạm trần và sinh các lượt thử lại 503 SlowDown trong lúc S3 tách phân vùng. Quan trọng là đây là giới hạn kiến trúc phân vùng chứ không phải một quota xin nâng bằng ticket được: bên trong công cụ chép không có nút nào để vượt trần — bạn chỉ có thể trải key ra nhiều tiền tố, liên hệ AWS Support để phân vùng trước cho đợt chạy rất lớn, hoặc để công cụ tự lùi rồi chờ qua. Phương án KMS bị loại ở đây vì SSE-S3 mặc định hoàn toàn không gọi AWS KMS (lỗi giải mã hay bóp tốc độ KMS chỉ xảy ra với object dùng SSE-KMS).',
          ),
        }),

        mcq({
          prompt: B(
            'Halfway through a 22-hour migration someone accidentally removes <code>s3:GetObject</code> from the migration user\'s IAM policy (leaving the access key active). Every object starts failing with <code>AccessDenied</code>. What is the right recovery?',
            'Giữa một cuộc migration 22 tiếng, có người lỡ gỡ quyền <code>s3:GetObject</code> khỏi chính sách IAM của tài khoản migration (vẫn giữ nguyên khoá truy cập). Mọi object bắt đầu lỗi <code>AccessDenied</code>. Cách khôi phục đúng là gì?',
          ),
          options: [
            B('Restore read permission on the migration policy, then resume or re-run with Skip if exists — no need to wipe the destination or start from zero', 'Khôi phục quyền đọc trên chính sách migration rồi cho chạy tiếp hoặc chạy lại với Skip if exists — không cần xoá đích hay chép lại từ đầu'),
            B('Restore the permission and re-copy the entire bucket from scratch with Overwrite always, because a mid-run policy error leaves every prior object in an untrusted state', 'Khôi phục quyền rồi chép lại toàn bộ bucket từ đầu với Overwrite always, vì lỗi chính sách giữa chừng khiến mọi object đã chép trước đó không còn đáng tin'),
            B('Delete the destination bucket and start over, because objects copied before the policy edit become unreadable at the destination', 'Xoá bucket đích rồi làm lại từ đầu, vì các object đã chép dưới một chính sách sau đó bị sửa sẽ không còn đọc được ở phía đích'),
            B('Do nothing: the copier caches its IAM authorization at job startup, so a mid-run policy edit cannot cause these errors and you should look at rate limits instead', 'Không cần làm gì: công cụ chép đã lưu đệm quyền IAM lúc khởi chạy, nên việc sửa chính sách giữa chừng không thể gây lỗi này và bạn nên kiểm giới hạn tốc độ'),
          ],
          correct: 0,
          explanation: EX(
            'Removing <code>s3:GetObject</code> from the active user\'s policy causes <code>AccessDenied</code> on every subsequent read, while objects already copied to R2 remain intact and readable. Restoring the missing permission lets you resume or start a follow-up run with <code>Skip if exists</code> (when the destination holds only this migration\'s keys) without wiping the bucket or re-copying from zero. Note the related distinction: if someone instead rotates or deletes the AWS access key itself, S3 returns <code>InvalidAccessKeyId</code> rather than <code>AccessDenied</code>, restoring a policy will not revive a deleted key, and you must supply a new key to a new job — which is why Lesson 8.1 argues for a migration-specific key and policy that nobody else touches.',
            'Việc gỡ <code>s3:GetObject</code> khỏi chính sách của tài khoản đang hoạt động sẽ gây <code>AccessDenied</code> ở mọi lượt đọc kế tiếp, trong khi các object đã chép sang R2 vẫn nguyên vẹn và đọc bình thường. Khôi phục lại quyền đọc cho phép bạn chạy tiếp hoặc tạo lượt chạy nối tiếp với <code>Skip if exists</code> (khi đích chỉ chứa dữ liệu của đợt migration này) mà không phải xoá bucket hay chép lại từ đầu. Lưu ý thêm trường hợp gần giống: nếu ai đó luân chuyển hoặc xoá chính khoá truy cập AWS, S3 sẽ trả <code>InvalidAccessKeyId</code> chứ không phải <code>AccessDenied</code>, khôi phục quyền không làm khoá cũ sống lại và bạn phải cấp khoá mới cho job mới — đó là lý do bài 8.1 yêu cầu tạo khoá và chính sách riêng cho migration mà không ai khác đụng tới.',
          ),
        }),

        mcq({
          prompt: B(
            'In the three-phase cutover of Lesson 8.2, reads flip to the new bucket in Phase 2 while writes stay primary on the old one until Phase 3. Why that order?',
            'Trong cuộc chuyển đổi ba giai đoạn ở bài 8.2, việc ĐỌC chuyển sang bucket mới ở giai đoạn 2 còn việc GHI vẫn lấy bucket cũ làm chính cho tới giai đoạn 3. Vì sao lại theo thứ tự đó?',
          ),
          options: [
            B('Users notice broken reads within seconds, so you validate reads first while the old bucket stays the authoritative write target for a fast rollback', 'Người dùng thấy lỗi đọc chỉ sau vài giây, nên kiểm việc đọc trước trong lúc bucket cũ vẫn là nơi ghi chính để quay lui nhanh gọn'),
            B('Writes to the new bucket cannot succeed until every historical object has been copied, so write cutover is technically blocked until backfill finishes', 'Lượt ghi vào bucket mới không thể thành công cho tới khi mọi object lịch sử đã được chép xong, nên về kỹ thuật việc ghi bị chặn suốt lượt nạp nền'),
            B('Reads are cheaper per request than writes, so any bug caught during the read cutover costs less on the monthly bill than the same bug during writes', 'Đọc rẻ hơn ghi tính theo từng request, nên lỗi xảy ra ở giai đoạn chuyển đọc tốn ít tiền hoá đơn hơn đúng lỗi ấy ở giai đoạn chuyển ghi'),
            B('The read-fallback depends on the old bucket being the write primary to know which key to fetch on a miss, and that link only ends in Phase 3', 'Lượt đọc dự phòng cần bucket cũ làm nơi ghi chính mới biết key nào để lấy khi trượt, đến giai đoạn 3 mới bỏ được'),
          ],
          correct: 0,
          explanation: EX(
            'Lesson 8.2 puts it plainly — users notice broken reads faster than broken writes — and the phase ordering is built to keep the safety net in place while you take the visible risk. In Phase 2 reads go to R2 first and fall back to S3 on a miss, while S3 remains the authoritative write target, so a serious problem is one deploy away from being undone. Option B inverts the point of the read-fallback: writes to the new bucket have been happening since Phase 1 through the dual-write, and the whole reason the fallback exists is that the backfill is NOT complete. Option C compares the wrong quantity — the risk here is user-visible breakage, not the per-request rate.',
            'Bài 8.2 nói thẳng — người dùng nhận ra lượt đọc hỏng nhanh hơn lượt ghi hỏng — và thứ tự các giai đoạn được dựng lên để giữ tấm lưới an toàn còn nguyên trong lúc bạn nhận lấy rủi ro nhìn thấy được. Ở giai đoạn 2, việc đọc đi vào R2 trước rồi quay về S3 khi trượt, còn S3 vẫn là đích ghi có thẩm quyền, nên một vấn đề nghiêm trọng chỉ cách việc được gỡ bỏ đúng một lượt triển khai. Lựa chọn B lộn ngược ý nghĩa của lượt đọc dự phòng: việc ghi vào bucket mới đã diễn ra từ giai đoạn 1 qua lượt ghi kép, và toàn bộ lý do lượt dự phòng tồn tại chính là vì lượt nạp nền CHƯA xong. Lựa chọn C so nhầm đại lượng — rủi ro ở đây là chuyện hỏng mà người dùng nhìn thấy, không phải đơn giá mỗi request.',
          ),
        }),

        mcq({
          prompt: B(
            'Lesson 8.2 works through this sequence during a dual-write:' + code(
              't =  0 ms: Client A writes "photo.jpg" v1;  30 ms later Client B writes v2.\n' +
              'A -> S3 put v1  (400 ms, completes at 400 ms)\n' +
              'A -> R2 put v1  (fire-and-forget, completes at 600 ms)\n' +
              'B -> S3 put v2  (400 ms, completes at 430 ms)\n' +
              'B -> R2 put v2  (fire-and-forget, completes at 630 ms)',
            ) + 'What is the hazard in this dual-write pattern, and how does Lesson 8.2 handle it?',
            'Bài 8.2 đi qua trình tự sau trong lúc ghi kép:' + code(
              't =  0 ms: Client A ghi "photo.jpg" v1;  30 ms sau Client B ghi v2.\n' +
              'A -> S3 put v1  (400 ms, xong o moc 400 ms)\n' +
              'A -> R2 put v1  (ban di quen, xong o moc 600 ms)\n' +
              'B -> S3 put v2  (400 ms, xong o moc 430 ms)\n' +
              'B -> R2 put v2  (ban di quen, xong o moc 630 ms)',
            ) + 'Mối nguy trong kiểu ghi kép này là gì, và bài 8.2 xử lý nó ra sao?',
          ),
          options: [
            B('There is no ordering hazard here: because Client A starts before Client B, the two R2 requests are guaranteed to land in the same order and leave both buckets on v2', 'Không có nguy cơ đảo thứ tự: vì Client A bắt đầu trước Client B nên hai request vào R2 chắc chắn hoàn tất đúng thứ tự và để cả hai bucket cùng dừng ở v2'),
            B('The fire-and-forget call is the bug; awaiting both S3 and R2 writes with <code>Promise.all</code> prevents divergence without risking upload availability', 'Lỗi nằm ở lối bắn đi quên; chờ cả hai lượt ghi S3 và R2 bằng <code>Promise.all</code> sẽ chặn mọi lệch dữ liệu mà không ảnh hưởng độ sẵn sàng khi tải lên'),
            B('Unordered secondary writes can finish out of order (S3 on v2, R2 on v1), so buckets diverge silently; reconcile ETags on recent keys and re-copy mismatches', 'Hai lượt ghi phụ không bị ràng buộc thứ tự có thể xong ngược nhau (S3 giữ v2, R2 giữ v1); hãy đối soát ETag các key mới sửa rồi chép lại các key lệch'),
            B('R2 lags S3 by 200 ms, so readers in that window see stale bytes; inserting a fixed 500 ms sleep before the read-fallback eliminates the race', 'R2 chậm hơn S3 200 ms nên người đọc trong cửa sổ đó thấy dữ liệu cũ; chèn thêm 500 ms chờ trước lượt đọc dự phòng là xử lý dứt điểm'),
          ],
          correct: 2,
          explanation: EX(
            'The trace shown is the lucky run where R2 happens to finish in order (600 ms then 630 ms) — just 35 ms of jitter on A\'s R2 request flips the arrival order so S3 ends on v2 while R2 ends on v1, and nothing logs the divergence. Option B is the fix Lesson 8.2 rejects: <code>Promise.all</code> couples user upload availability to the secondary bucket, so a brief R2 blip turns uploads into 500s. Lesson 8.2 instead accepts the rare concurrent-overwrite race during dual-write and repairs it with a post-backfill reconciliation pass that compares ETags on recently modified keys and re-copies any mismatches.',
            'Vệt nêu trong đề chỉ là lượt chạy may mắn khi R2 tình cờ hoàn tất đúng thứ tự (600 ms rồi 630 ms) — chỉ cần trễ thêm 35 ms ở request R2 của A là thứ tự đảo ngược khiến S3 giữ v2 còn R2 giữ v1, mà chẳng có log nào báo lệch. Lựa chọn B là cách sửa mà bài 8.2 bác bỏ: <code>Promise.all</code> buộc độ sẵn sàng của lượt tải lên vào bucket phụ, nên một trục trặc ngắn ở R2 sẽ biến các lượt tải lên thành lỗi 500. Bài 8.2 thay vào đó chấp nhận cuộc đua ghi đè hiếm gặp này trong lúc ghi kép rồi xử lý bằng một lượt đối soát sau nạp nền: so ETag các key vừa sửa gần đây và chép lại những key bị lệch.',
          ),
        }),

        mcq({
          prompt: B(
            'The Phase 2 read path is written like this:' + code(
              'try {\n' +
              '  return await readFrom(r2, key);\n' +
              '} catch (err) {\n' +
              "  if (err.name !== 'NoSuchKey') throw err;\n" +
              '  return await readFrom(s3, key);\n' +
              '}',
            ) + 'A reviewer proposes deleting the <code>if</code> so that ANY error falls back to S3, "to be safe". What breaks?',
            'Đường đọc ở giai đoạn 2 được viết như sau:' + code(
              'try {\n' +
              '  return await readFrom(r2, key);\n' +
              '} catch (err) {\n' +
              "  if (err.name !== 'NoSuchKey') throw err;\n" +
              '  return await readFrom(s3, key);\n' +
              '}',
            ) + 'Một người review đề xuất bỏ câu <code>if</code> đi để MỌI lỗi đều quay về S3, "cho chắc". Cái gì hỏng?',
          ),
          options: [
            B('Nothing breaks: falling back on every error is strictly safer, costing only a few extra reads from S3 whenever the destination has a brief blip', 'Không gì hỏng cả: quay về S3 ở mọi lỗi luôn an toàn hơn, chỉ tốn thêm vài lượt đọc từ S3 mỗi khi phía đích gặp trục trặc ngắn'),
            B('The fallback begins serving objects that were intentionally deleted from the destination, quietly resurrecting content that a delete call already removed', 'Lượt dự phòng sẽ phục vụ lại các object đã bị cố ý xoá khỏi đích, âm thầm làm sống lại nội dung mà lệnh xoá trước đó đã gỡ bỏ'),
            B('Auth, signature, or timeout errors on R2 get masked as "not migrated yet", inflating misses and hiding a broken destination until you delete S3', 'Lỗi token, chữ ký hay timeout ở R2 bị nuốt thành "chưa migrate", làm tăng chỉ số trượt và che giấu cái đích đang hỏng tới lúc xoá S3'),
            B('The <code>NoSuchKey</code> check stops opportunistic backfill from re-uploading keys that already exist, so removing it doubles Phase 2 write costs', 'Phép kiểm <code>NoSuchKey</code> ngăn lượt nạp nền cơ hội tải lại những key vốn đã tồn tại ở đích, nên bỏ nó đi sẽ nhân đôi chi phí ghi của giai đoạn 2'),
          ],
          correct: 2,
          explanation: EX(
            'The narrow filter is what makes the miss metric mean something. Lesson 8.2 uses <code>storage.r2_miss</code> as the go/no-go signal for Phase 3 — you move on when it is stable under 0.01% for 48 hours — and that only works if a miss means "this key is not on the destination yet". Broaden the catch and the counter starts including "the destination is refusing us", which is a completely different problem with the same shape, and the fallback hides it perfectly because every user request still succeeds. This is the general form of a fallback hazard: a fallback that catches too much converts an outage into a metric nobody reads.',
            'Cái bộ lọc hẹp ấy chính là thứ làm cho chỉ số trượt có ý nghĩa. Bài 8.2 dùng <code>storage.r2_miss</code> làm tín hiệu đi hay dừng cho giai đoạn 3 — bạn đi tiếp khi nó ổn định dưới 0,01% suốt 48 giờ — và điều đó chỉ đúng nếu một lượt trượt nghĩa là "key này chưa có ở đích". Nới rộng câu catch ra thì bộ đếm bắt đầu gộp cả nghĩa "bên đích đang từ chối chúng ta", một vấn đề hoàn toàn khác nhưng cùng hình dạng, và lượt dự phòng che nó đi hoàn hảo vì mọi request của người dùng vẫn thành công. Đây là dạng tổng quát của mối nguy từ một lượt dự phòng: một lượt dự phòng bắt quá nhiều thứ sẽ biến một sự cố ngừng dịch vụ thành một chỉ số không ai đọc.',
          ),
        }),

        mcq({
          prompt: B(
            'The verification script in Lesson 8.3 compares ETags across 4.1 million keys by calling HeadObject on both sides. Someone objects that this is too expensive to run on every migration. At published list rates ($0.0004 per 1,000 GET/HEAD requests on S3 and $0.36 per million Class B operations on R2), what does it actually cost, and why is that the design?',
            'Script kiểm chứng ở bài 8.3 so ETag trên 4,1 triệu key bằng cách gọi HeadObject ở cả hai phía. Có người phản đối rằng chạy vậy cho mọi cuộc migration thì quá tốn. Theo bảng giá công bố (0,0004 $ mỗi 1.000 request GET/HEAD trên S3 và 0,36 $ mỗi triệu thao tác Class B trên R2), nó thật sự tốn bao nhiêu, và vì sao lại thiết kế như vậy?',
          ),
          options: [
            B('Roughly $3 in total — HeadObject is a cheap metadata-only read with no body transfer — which is why Layer 1 checks 100% of keys instead of sampling', 'Tổng cộng khoảng 3 $ — HeadObject chỉ là lượt đọc metadata giá rẻ không truyền thân dữ liệu — nên lớp 1 kiểm toàn bộ 100% key thay vì lấy mẫu'),
            B('Roughly $37 in total, because HeadObject is billed at the Class A / PUT operation rate on both sides right after a bulk write', 'Tổng cộng khoảng 37 $, vì HeadObject bị tính theo đơn giá thao tác Class A / PUT ở cả hai phía ngay sau một đợt ghi hàng loạt'),
            B('Roughly $370 plus egress, because reading an ETag fetches the object header block and bills as a partial download on S3', 'Khoảng 370 $ cộng thêm egress, vì đọc ETag buộc phải tải khối header của object và bị tính như một lượt tải xuống một phần'),
            B('Nothing at all, because HeadObject is completely free without limits on both providers, so the same check can run hourly forever', 'Không tốn đồng nào, vì HeadObject hoàn toàn miễn phí không giới hạn trên cả hai nhà cung cấp, nên có thể chạy định kỳ mỗi giờ mãi mãi'),
          ],
          correct: 0,
          explanation: EX(
            'At published list rates (before any free tier): 4.1 million HeadObject calls cost $1.64 on S3 (4,100 × $0.0004) plus $1.48 on R2 (4.1 × $0.36 Class B) — about $3.12 total for a definitive list of every missing or mismatched key. That low price is the argument: there is no reason to sample at Layer 1, so Layer 1 covers 100% of keys while the heavier byte-hashing in Layer 2 runs on a few hundred stratified objects. HeadObject returns headers with no body, so there is no transfer and no egress.',
            'Theo bảng giá công bố (chưa tính gói miễn phí): 4,1 triệu lượt HeadObject tốn 1,64 $ trên S3 (4.100 × 0,0004 $) cộng 1,48 $ trên R2 (4,1 × 0,36 $ cho Class B) — tổng cộng khoảng 3,12 $ cho danh sách đầy đủ mọi key thiếu hay lệch. Chính mức giá rất thấp này là lý lẽ thiết kế: không cần lấy mẫu ở lớp 1, nên lớp 1 phủ toàn bộ 100% key còn phần băm từng byte nặng hơn ở lớp 2 chạy trên vài trăm object phân tầng. HeadObject chỉ trả header không kèm thân nên không tốn băng thông và không phát sinh egress.',
          ),
        }),

        mcq({
          prompt: B(
            'Layer 2 of the verification is a byte-hash comparison on a SAMPLE. Lesson 8.3 insists the sample be stratified by object size rather than drawn uniformly at random. Why?',
            'Lớp 2 của lượt kiểm chứng là phép so mã băm từng byte trên một MẪU. Bài 8.3 nhất định đòi mẫu phải phân tầng theo kích thước object chứ không lấy ngẫu nhiên đều. Vì sao?',
          ),
          options: [
            B('Hashing large objects is slow, so stratifying caps total check runtime while ensuring the verification touches every size band at least once', 'Băm các object lớn chạy chậm, nên phân tầng là cách giới hạn tổng thời gian chạy phép kiểm mà vẫn kịp chạm tới mọi dải kích thước'),
            B('A uniform sample is dominated by small objects and can miss corruption that only hits large multipart uploads', 'Mẫu ngẫu nhiên đều bị các object nhỏ áp đảo nên dễ bỏ sót lỗi hỏng chỉ xảy ra với các object lớn tải lên dạng multipart'),
            B('The destination bills by object size tier, so a stratified sample produces a more accurate forecast of post-migration monthly storage charges', 'Đích tính tiền theo từng bậc kích thước object, nên mẫu phân tầng giúp dự báo chính xác hơn hoá đơn lưu trữ hằng tháng sau migration'),
            B('Uniform random sampling repeatedly picks the same hot keys across runs, so stratifying is what makes two consecutive checks independent', 'Lấy mẫu ngẫu nhiên đều dễ chọn lặp lại cùng những key nóng qua các lượt chạy, nên phân tầng giúp hai lượt kiểm liên tiếp độc lập nhau'),
          ],
          correct: 1,
          explanation: EX(
            'The reasoning is about where failures cluster, not about runtime. Object sizes in a real bucket span orders of magnitude with most of the count at the small end, so a uniform sample of 500 might contain no object over 50 MB at all — and the large objects are the multipart ones, which are the case with the most machinery between the source bytes and the destination bytes. The lesson\'s strata make the point concrete: 200 tiny, 200 small, 100 medium, 50 large. The same argument applies to prefixes as well as sizes, because failures cluster by upload path — the code that wrote a group of keys is what they have in common.',
            'Lý lẽ ở đây là về chỗ các lỗi tụ lại, không phải về thời gian chạy. Kích thước object trong một bucket thật trải qua nhiều bậc độ lớn với phần lớn số lượng nằm ở đầu nhỏ, nên một mẫu lấy đều 500 cái có thể không chứa nổi một object nào trên 50 MB — mà những object lớn chính là những object multipart, tức là ca có nhiều bộ máy nhất nằm giữa số byte ở nguồn và số byte ở đích. Các tầng của bài học làm ý này thành cụ thể: 200 rất nhỏ, 200 nhỏ, 100 vừa, 50 lớn. Lý lẽ ấy áp cho tiền tố cũng đúng như áp cho kích thước, vì lỗi tụ theo đường tải lên — đoạn mã đã ghi ra một nhóm key mới là thứ chúng có chung.',
          ),
        }),

        // ── Chương 9 — sách công thức chẩn đoán ─────────────────────────
        mcq({
          prompt: B(
            'A SigV4 request is signed by hand with the timestamp shifted, and sent to a live endpoint. Measured:' + code(
              'x-amz-date shifted   0 min  -> 200 OK\n' +
              'x-amz-date shifted -10 min  -> 200 OK\n' +
              'x-amz-date shifted -20 min  -> 403 RequestTimeTooSkewed\n' +
              'x-amz-date shifted +20 min  -> 403 RequestTimeTooSkewed\n' +
              '  message: The difference between the request time and the\n' +
              "           server's time is too large.",
            ) + 'A container is returning intermittent <code>SignatureDoesNotMatch</code>. What does this measurement say about checking the clock first?',
            'Một request SigV4 được ký tay với mốc thời gian dịch đi, rồi gửi tới một máy chủ đang sống. Đo thật:' + code(
              'x-amz-date dich   0 phut  -> 200 OK\n' +
              'x-amz-date dich -10 phut  -> 200 OK\n' +
              'x-amz-date dich -20 phut  -> 403 RequestTimeTooSkewed\n' +
              'x-amz-date dich +20 phut  -> 403 RequestTimeTooSkewed\n' +
              '  message: The difference between the request time and the\n' +
              "           server's time is too large.",
            ) + 'Một container đang trả <code>SignatureDoesNotMatch</code> lúc được lúc không. Phép đo này nói gì về việc đi kiểm đồng hồ trước tiên?',
          ),
          options: [
            B('Checking the clock first is right: clock skew is the top cause of intermittent signature failures, and the 403 above confirms it even if error codes vary', 'Kiểm đồng hồ trước là đúng: lệch giờ là nguyên nhân hàng đầu của lỗi chữ ký chập chờn, và mã 403 ở trên xác nhận cơ chế ấy dù tên mã khác nhau'),
            B('The measurement does not apply because production uses presigned URLs, which skip timestamp validation completely', 'Phép đo này không áp dụng vì nó ký qua header, trong khi production dùng presigned URL vốn không hề kiểm tra mốc thời gian'),
            B('The real tolerance window is 20 minutes rather than 15, so the documented limit is wrong and any drift under 20 minutes is completely harmless', 'Cửa sổ dung sai thật sự là 20 phút chứ không phải 15, nên tài liệu ghi sai và mọi mức lệch dưới 20 phút đều hoàn toàn vô hại'),
            B('Clock skew has its own error code (<code>RequestTimeTooSkewed</code>), so <code>SignatureDoesNotMatch</code> points at the secret or post-signing changes instead', 'Lệch giờ có mã lỗi riêng (<code>RequestTimeTooSkewed</code>), nên thấy <code>SignatureDoesNotMatch</code> hãy kiểm secret hoặc thay đổi sau khi ký thay vì đồng hồ'),
          ],
          correct: 3,
          explanation: EX(
            'This measurement contradicts Lesson 9.1, which files clock skew as "CAUSE 1" under the <code>SignatureDoesNotMatch</code> branch, and the chapter quiz repeats it. The server distinguishes the two conditions itself: inside the 15-minute tolerance a skewed clock produces no error at all, and outside it the response is <code>RequestTimeTooSkewed</code> with a message that names the problem. So the advice inverts — when you actually see <code>SignatureDoesNotMatch</code>, the productive checks are the secret (length and trailing whitespace) and whatever the client altered after the URL was signed. The claim about presigned URLs is wrong on the facts: a presigned URL carries the timestamp in <code>X-Amz-Date</code>, and the same skew shows up as <code>AccessDenied</code> with either "Request has expired" or "Request is not valid yet" depending on direction — a third symptom of one cause.',
            'Phép đo này mâu thuẫn với bài 9.1, nơi xếp lệch đồng hồ thành "CAUSE 1" dưới nhánh <code>SignatureDoesNotMatch</code>, và bài kiểm tra của chương cũng lặp lại như vậy. Chính máy chủ phân biệt hai tình huống ấy: trong ngưỡng dung sai 15 phút thì đồng hồ lệch không gây ra lỗi nào cả, còn ngoài ngưỡng thì phản hồi là <code>RequestTimeTooSkewed</code> kèm một câu gọi thẳng tên vấn đề. Nên lời khuyên bị lộn ngược — khi bạn thật sự nhìn thấy <code>SignatureDoesNotMatch</code> thì thứ đáng kiểm là cái secret (độ dài và khoảng trắng thừa ở cuối) cùng những gì client đã sửa sau khi URL được ký. Phương án nói về presigned URL sai về sự kiện: một presigned URL mang mốc thời gian trong <code>X-Amz-Date</code>, và cùng mức lệch ấy hiện ra thành <code>AccessDenied</code> kèm "Request has expired" hoặc "Request is not valid yet" tuỳ chiều — triệu chứng thứ ba của cùng một nguyên nhân.',
          ),
        }),

        mcq({
          prompt: B(
            'Two clients differ only in their credentials. Measured against the same object:' + code(
              'access key id that does not exist -> 403 InvalidAccessKeyId\n' +
              '  "The Access Key Id you provided does not exist in our records."\n\n' +
              'correct key id, wrong secret      -> 403 SignatureDoesNotMatch\n' +
              '  "The request signature we calculated does not match the\n' +
              '   signature you provided."',
            ) + 'Why is the distinction worth memorising?',
            'Hai client chỉ khác nhau ở thông tin xác thực. Đo thật trên cùng một object:' + code(
              'access key id khong ton tai -> 403 InvalidAccessKeyId\n' +
              '  "The Access Key Id you provided does not exist in our records."\n\n' +
              'key id dung, secret sai     -> 403 SignatureDoesNotMatch\n' +
              '  "The request signature we calculated does not match the\n' +
              '   signature you provided."',
            ) + 'Vì sao sự phân biệt này đáng thuộc lòng?',
          ),
          options: [
            B('They represent the same failure under two legacy code names, so both should go through one retry-with-refreshed-credentials handler', 'Hai mã lỗi chỉ là hai tên gọi lịch sử của cùng một sự cố, nên cả hai đều nên đi chung một luồng thử lại sau khi làm mới thông tin xác thực'),
            B('<code>InvalidAccessKeyId</code> means the key id is unknown or revoked; <code>SignatureDoesNotMatch</code> means the id matched but the secret or signing failed', '<code>InvalidAccessKeyId</code> báo key id không tồn tại hoặc đã bị thu hồi, còn <code>SignatureDoesNotMatch</code> báo id khớp nhưng secret hoặc chữ ký bị sai'),
            B('<code>InvalidAccessKeyId</code> is thrown locally by the SDK before sending any request, whereas <code>SignatureDoesNotMatch</code> is returned by the storage server', '<code>InvalidAccessKeyId</code> do SDK ném cục bộ trước khi gửi request ra mạng, còn <code>SignatureDoesNotMatch</code> mới là mã do máy chủ lưu trữ trả về'),
            B('Only <code>SignatureDoesNotMatch</code> can be fixed by retrying; <code>InvalidAccessKeyId</code> signals a permanent bucket block that only provider support can clear', 'Chỉ <code>SignatureDoesNotMatch</code> mới tự hết khi thử lại; <code>InvalidAccessKeyId</code> báo lệnh chặn vĩnh viễn ở cấp bucket mà chỉ bộ phận hỗ trợ mới gỡ được'),
          ],
          correct: 1,
          explanation: EX(
            'Both were measured with the same client code and only the credentials swapped, so the two codes really do separate two different halves of the same secret pair. The practical value is that they point at different places: an id the server has never seen is a deployment question (which value did this container actually load, and was the token revoked?), while a signature mismatch on a recognised id is a value question — Lesson 9.1 suggests printing the LENGTH and first four characters, never the key, and notes that a real secret is 40 characters on AWS and 64 on R2, so an off-by-one length is the whole story. Neither is retryable in the sense option D means; a retry with the same wrong credential fails identically forever.',
            'Cả hai đều được đo bằng cùng đoạn mã client và chỉ đổi thông tin xác thực, nên hai mã lỗi ấy thật sự tách được hai nửa khác nhau của cùng một cặp bí mật. Giá trị thực tế là chúng chỉ vào hai chỗ khác nhau: một cái id mà máy chủ chưa từng thấy là câu hỏi về triển khai (container này thật ra đã nạp giá trị nào, và token có bị thu hồi không?), còn một cái chữ ký lệch trên một id được nhận ra là câu hỏi về giá trị — bài 9.1 gợi ý in ra ĐỘ DÀI và bốn ký tự đầu, tuyệt đối không in cả khoá, và ghi rằng một secret thật dài 40 ký tự trên AWS và 64 trên R2, nên lệch một ký tự độ dài là đã đủ cả câu chuyện. Không cái nào "thử lại được" theo nghĩa của lựa chọn D; thử lại với đúng cái thông tin xác thực sai ấy sẽ hỏng y hệt mãi mãi.',
          ),
        }),

        mcq({
          prompt: B(
            'Two 404s from the same client in the same minute. Measured:' + code(
              'GetObject Bucket="pt-lab" Key="khong-co.txt"\n' +
              '  -> 404 NoSuchKey "The specified key does not exist."\n\n' +
              'GetObject Bucket="khong-co-bucket-nay" Key="a"\n' +
              '  -> 404 NoSuchBucket "The specified bucket does not exist"',
            ) + 'Which pair of first moves matches the two codes?',
            'Hai cái 404 từ cùng một client trong cùng một phút. Đo thật:' + code(
              'GetObject Bucket="pt-lab" Key="khong-co.txt"\n' +
              '  -> 404 NoSuchKey "The specified key does not exist."\n\n' +
              'GetObject Bucket="khong-co-bucket-nay" Key="a"\n' +
              '  -> 404 NoSuchBucket "The specified bucket does not exist"',
            ) + 'Cặp hành động đầu tiên nào khớp với hai mã lỗi ấy?',
          ),
          options: [
            B('Both report the same problem at different levels, so one generic handler that logs the URL and returns 404 to users is enough for either', 'Cả hai báo cùng một lỗi ở hai mức chi tiết khác nhau, nên một hàm xử lý chung trả 404 cho người dùng là đủ'),
            B('<code>NoSuchKey</code> points at your data (database key vs bucket), while <code>NoSuchBucket</code> points at bad config (bucket name or endpoint) affecting all requests', '<code>NoSuchKey</code> chỉ về dữ liệu (key CSDL lệch bucket), còn <code>NoSuchBucket</code> chỉ về cấu hình (tên bucket hay endpoint) ảnh hưởng mọi request'),
            B('<code>NoSuchKey</code> points at configuration because a wrong env prefix yields missing keys, while <code>NoSuchBucket</code> points at stale bucket names stored per row', '<code>NoSuchKey</code> chỉ về cấu hình vì tiền tố sai sinh ra key không tồn tại, còn <code>NoSuchBucket</code> chỉ về dữ liệu vì tên bucket cũ lưu theo từng hàng'),
            B('<code>NoSuchBucket</code> is usually a disguised permissions error when a caller lacks list rights, so the first move for both codes is widening the token scope', '<code>NoSuchBucket</code> thường là lỗi quyền đội lốt khi người gọi thiếu quyền liệt kê bucket, nên bước đầu tiên cho cả hai mã lỗi là nới rộng phạm vi token'),
          ],
          correct: 1,
          explanation: EX(
            'The two codes differ in blast radius, which is what makes them worth separating. A missing key is one row out of sync between your database and the bucket, and Lesson 6.3 already named it — orphan B, the loud direction, one broken image. A missing bucket is every request from that process, so if you are seeing it at all, the deploy loaded the wrong environment or someone typed the endpoint by hand. Option D describes real behaviour on AWS S3 for CROSS-ACCOUNT access, where a deliberate design choice hides existence from callers with no permission — but it does not apply here, since these two responses came from a client that was fully authorised, and reaching for a wider token would be the wrong instinct in both cases.',
            'Hai mã lỗi khác nhau ở bán kính ảnh hưởng, và chính điều đó làm chúng đáng tách bạch. Một key thiếu là một hàng lệch nhịp giữa cơ sở dữ liệu và bucket, và bài 6.3 đã gọi tên rồi — mồ côi kiểu B, chiều ồn ào, một tấm ảnh hỏng. Một bucket thiếu là MỌI request từ tiến trình ấy, nên nếu bạn nhìn thấy nó thì lượt triển khai đã nạp nhầm bộ biến môi trường hoặc ai đó gõ tay cái endpoint. Lựa chọn D mô tả một hành vi có thật trên AWS S3 với truy cập CHÉO TÀI KHOẢN, nơi người ta cố ý giấu sự tồn tại khỏi những người gọi không có quyền — nhưng nó không áp vào đây, vì hai phản hồi này đến từ một client có đủ quyền, và với tay sang một token rộng hơn là bản năng sai ở cả hai ca.',
          ),
        }),

        mcq({
          prompt: B(
            'Lesson 9.1 suggests this as a debugging step when a signature fails:' + code(
              "node -e 'console.log(process.env.R2_SECRET_ACCESS_KEY?.slice(0,4),\n" +
              "                     process.env.R2_SECRET_ACCESS_KEY?.length)'",
            ) + 'What two properties make this a good diagnostic, and what is the expected length?',
            'Bài 9.1 gợi ý bước gỡ lỗi sau khi một chữ ký hỏng:' + code(
              "node -e 'console.log(process.env.R2_SECRET_ACCESS_KEY?.slice(0,4),\n" +
              "                     process.env.R2_SECRET_ACCESS_KEY?.length)'",
            ) + 'Hai tính chất nào làm nó thành một phép chẩn đoán tốt, và độ dài mong đợi là bao nhiêu?',
          ),
          options: [
            B('It runs inside the container and prints the complete secret so you can compare it visually; the expected length is 40 characters on both AWS and R2', 'Nó chạy trong container và in trọn bộ secret để bạn tự đối chiếu bằng mắt; độ dài mong đợi là 40 ký tự cho cả AWS lẫn R2'),
            B('It checks the signing algorithm rather than the key, which fails far more often; secret length does not matter because SigV4 accepts any size', 'Nó kiểm thuật toán ký thay vì khoá, mà đó mới là lỗi hay gặp hơn; độ dài không quan trọng vì SigV4 chấp nhận secret dài bao nhiêu cũng được'),
            B('It compares the container\'s value directly against the provider dashboard to prove they match; secret length varies by token type and cannot be checked', 'Nó đối chiếu trực tiếp giá trị trong container với bảng điều khiển nhà cung cấp; độ dài secret thay đổi theo loại token nên không kiểm theo độ dài được'),
            B('It inspects what the process actually loaded and catches truncation/padding without printing the full secret; expect 40 chars (AWS) or 64 (R2)', 'Nó kiểm giá trị tiến trình thật sự nạp và bắt lỗi cụt hay thừa khoảng trắng mà không in cả secret; độ dài đúng là 40 (AWS) hoặc 64 (R2)'),
          ],
          correct: 3,
          explanation: EX(
            'The first property is the transferable one and it recurs throughout this repo\'s history: reading a config FILE tells you what someone intended, while asking the process tells you what it got — after the deploy, the container image, the shell quoting and any layer in between have had their turn. The second is the discipline that makes it safe to run in a shared terminal. Lesson 9.1 gives the lengths (40 on AWS, 64 on R2) and its own comment is worth quoting: "Not 39. Not 41. Anything off-length is the whole story." A trailing newline picked up by a copy-paste is the classic cause, and it is invisible in every editor.',
            'Tính chất thứ nhất mới là thứ mang đi được và nó tái diễn suốt lịch sử của kho này: đọc một FILE cấu hình cho biết ai đó ĐỊNH làm gì, còn hỏi chính tiến trình thì biết nó NHẬN ĐƯỢC gì — sau khi lượt triển khai, ảnh container, cách shell bọc dấu nháy và mọi tầng nằm giữa đã lần lượt nhúng tay vào. Tính chất thứ hai là kỷ luật làm cho nó chạy được an toàn trong một terminal dùng chung. Bài 9.1 cho các con số độ dài (40 trên AWS, 64 trên R2) và chính lời chú của nó đáng trích: "Không phải 39. Không phải 41. Lệch độ dài là đã đủ cả câu chuyện." Một ký tự xuống dòng dính theo lúc chép dán là nguyên nhân kinh điển, và nó vô hình trong mọi trình soạn thảo.',
          ),
        }),

        mcq({
          prompt: B(
            'Lesson 9.1\'s Layer A lists region mismatch as a cause of signature failure. A team migrating from S3 to R2 asks whether they still need to worry about it. What is the accurate answer?',
            'Lớp A của bài 9.1 liệt kê lệch region là một nguyên nhân gây hỏng chữ ký. Một nhóm đang chuyển từ S3 sang R2 hỏi họ còn phải lo về nó không. Câu trả lời chính xác là gì?',
          ),
          options: [
            B('Yes, per bucket just like S3: every R2 bucket is pinned to a fixed AWS-style region, so each client must look up every bucket\'s region before signing', 'Có, theo từng bucket y như S3: mỗi bucket R2 gắn cứng với một region kiểu AWS, nên client phải tra đúng region của từng bucket trước khi ký'),
            B('Not between R2 buckets once you set <code>auto</code> (or alias <code>us-east-1</code>), though leaving an old S3 region like <code>ap-southeast-1</code> still fails', 'Không lệch giữa các bucket R2 khi đặt <code>auto</code> (hoặc bí danh <code>us-east-1</code>), nhưng giữ lại region S3 cũ như <code>ap-southeast-1</code> vẫn lỗi'),
            B('No, because the latest SigV4 revision removed the region string from the signing key derivation, so neither S3 nor R2 checks region anymore', 'Không, vì phiên bản SigV4 mới đã bỏ hẳn trường region khỏi bước dẫn xuất khoá ký, nên cả S3 lẫn R2 đều không còn kiểm chuỗi region nữa'),
            B('Yes, because the region string determines which R2 endpoint the SDK connects to, so a wrong region routes requests to a bucket in another account', 'Có, vì chuỗi region quyết định SDK kết nối tới endpoint R2 nào, nên đặt sai region sẽ đẩy request sang nhầm bucket ở một tài khoản khác'),
          ],
          correct: 1,
          explanation: EX(
            'SigV4 folds the region into the credential scope (<code>&lt;date&gt;/&lt;region&gt;/s3/aws4_request</code>) that both sides use to derive the signing key. On S3 each bucket belongs to a specific region (checkable with <code>aws s3api get-bucket-location</code>), so client/bucket mismatches break signing. On R2 there is no per-bucket AWS region to match once you set <code>region: &quot;auto&quot;</code> (R2 also accepts the <code>us-east-1</code> alias), <b>however</b> R2 still validates the region string and rejects arbitrary leftover AWS regions like <code>ap-southeast-1</code> or <code>eu-west-1</code> during migration. On R2 the account endpoint is configured explicitly, so the region never routes requests to another account.',
            'SigV4 đưa region vào phạm vi thông tin xác thực (<code>&lt;ngày&gt;/&lt;region&gt;/s3/aws4_request</code>) mà cả hai phía dùng để dẫn xuất khoá ký. Trên S3 mỗi bucket gắn với một region riêng (kiểm bằng <code>aws s3api get-bucket-location</code>), nên lệch giữa client và bucket sẽ hỏng chữ ký. Trên R2 không có chuyện lệch region giữa các bucket khi bạn đặt <code>region: &quot;auto&quot;</code> (R2 cũng nhận bí danh <code>us-east-1</code>), <b>nhưng</b> R2 vẫn kiểm chuỗi region và từ chối các giá trị AWS cũ còn sót lại như <code>ap-southeast-1</code> hay <code>eu-west-1</code> trong lúc migrate. Trên R2 endpoint tài khoản được cấu hình tường minh, nên region không bao giờ định tuyến nhầm sang tài khoản khác.',
          ),
        }),

        mcq({
          prompt: B(
            'A token\'s IAM policy allows <code>s3:GetObject</code> on <code>arn:aws:s3:::media/*</code>, and the caller still gets <code>403 AccessDenied</code> on <code>media/rieng-tu/x.pdf</code>. The signature verified. Where does Lesson 9.1 send you, and what rule decides it?',
            'Chính sách IAM của một token cho phép <code>s3:GetObject</code> trên <code>arn:aws:s3:::media/*</code>, mà người gọi vẫn nhận <code>403 AccessDenied</code> ở <code>media/rieng-tu/x.pdf</code>. Chữ ký thì hợp lệ. Bài 9.1 đưa bạn tới đâu, và quy tắc nào quyết định?',
          ),
          options: [
            B('To the client\'s retry logic: an AccessDenied with a valid signature is transient and clears on its own, so the fix is a backoff rather than a policy change', 'Tới phần logic thử lại của client: một cái AccessDenied kèm chữ ký hợp lệ là tạm thời và tự hết, nên cách sửa là một khoảng lùi chứ không phải đổi chính sách'),
            B('To the token\'s own scope only: an IAM Allow is the final word on S3-compatible services, so the policy shown must not be the one actually attached', 'Chỉ tới phạm vi của chính token: một lệnh Allow của IAM là lời cuối trên các dịch vụ S3-compatible, nên chính sách được đưa ra hẳn không phải chính sách đang thật sự gắn vào'),
            B('To the bucket policy, because an explicit Deny there overrides an IAM Allow — the verified signature means this is Layer B (authorization), not Layer A', 'Tới bucket policy, vì một lệnh Deny tường minh ở đó đè lên lệnh Allow của IAM — chữ ký đã hợp lệ nghĩa là máy chủ biết bạn là ai và đang từ chối ở Lớp B'),
            B('To the object ACL, since an object written by another principal keeps that principal as owner and no bucket-level policy can grant access to it', 'Tới ACL của object, vì một object do chủ thể khác ghi vẫn giữ chủ thể ấy làm chủ sở hữu và không bucket policy nào cấp quyền vào nó được'),
          ],
          correct: 2,
          explanation: EX(
            'The two-question triage in Lesson 9.1 splits on exactly this: a signature-family code (<code>SignatureDoesNotMatch</code>, <code>InvalidAccessKeyId</code>) is Layer A and about identity, while a plain <code>AccessDenied</code> is Layer B and about authorisation — the server agrees who you are. Within Layer B the deciding rule is that an explicit Deny beats any Allow, wherever the Allow came from, so a bucket policy with a <code>Deny</code> on a prefix silently overrides a permissive IAM policy and no amount of widening the token helps. The lesson gives <code>aws iam simulate-principal-policy</code> for the exact action and resource, which names the statement that decided it; on R2 the equivalent is reading the token\'s scope in the dashboard.',
            'Phép phân loại hai câu hỏi ở bài 9.1 chia đôi đúng chỗ này: một mã lỗi thuộc họ chữ ký (<code>SignatureDoesNotMatch</code>, <code>InvalidAccessKeyId</code>) là Lớp A và nói về danh tính, còn một cái <code>AccessDenied</code> trơn là Lớp B và nói về cấp quyền — máy chủ đồng ý bạn là ai. Trong Lớp B thì quy tắc quyết định là một lệnh Deny tường minh thắng mọi lệnh Allow, bất kể lệnh Allow ấy đến từ đâu, nên một bucket policy có <code>Deny</code> trên một tiền tố sẽ âm thầm đè lên một chính sách IAM rộng rãi và nới token bao nhiêu cũng vô ích. Bài học cho lệnh <code>aws iam simulate-principal-policy</code> với đúng hành động và đúng resource, nó gọi tên được cái mệnh đề đã quyết; trên R2 thì thứ tương đương là đọc phạm vi của token trên bảng điều khiển.',
          ),
        }),

        mcq({
          prompt: B(
            'Lesson 9.1 warns about three "not really 403" near-misses — responses whose HTTP status is NOT 403, yet they often send teams down the 403 debugging path. Which set matches?',
            'Bài 9.1 cảnh báo về ba ca "suýt là 403" — những phản hồi có mã HTTP KHÔNG phải 403 nhưng hay đánh lừa đội ngũ đi gỡ lỗi 403. Bộ nào đúng?',
          ),
          options: [
            B('A 400 carrying an auth/signature XML code (e.g., bad query params); a 200 PUT whose object then cannot be found because the key or bucket is not the one you think; and a 404 NoSuchBucket that a browser or UI labels "access denied"', 'Một mã 400 mang mã lỗi chữ ký/quyền trong XML; một lệnh PUT trả 200 nhưng đọc lại không thấy object vì key hoặc bucket không phải cái bạn tưởng; và mã 404 NoSuchBucket bị giao diện hay trình duyệt báo chung là "access denied"'),
            B('A 401 returned when an S3 read arrives unsigned; a 429 raised when a caller exceeds the per-prefix request rate; and a 500 emitted during a provider outage, all three of which the client should retry with exponential backoff', 'Một mã 401 trả về khi lượt đọc S3 gửi đi mà không có chữ ký; một mã 429 khi vượt trần request theo tiền tố; và một mã 500 trong sự cố nhà cung cấp — cả ba đều nên được client thử lại kèm khoảng lùi luỹ thừa'),
            B('A 403 returned by an IAM Deny on a prefix; a 403 injected by a CDN WAF rule before the request reaches storage; and a 403 raised by a corporate proxy firewall — all three of which are genuine HTTP 403 responses', 'Một mã 403 do lệnh IAM Deny trên tiền tố; một mã 403 do luật WAF của CDN chèn vào trước khi tới kho lưu trữ; và một mã 403 do tường lửa proxy nội bộ trả về — cả ba đều là phản hồi HTTP 403 thật sự'),
            B('A 412 returned when an If-Match precondition fails against the stored ETag; a 416 returned when a Range header asks past the end of the object; and a 409 returned on a bucket-creation conflict', 'Một mã 412 khi điều kiện If-Match không khớp ETag đã lưu; một mã 416 khi header Range vượt quá cuối object; và một mã 409 khi xung đột thao tác tạo bucket'),
          ],
          correct: 0,
          explanation: EX(
            'All three in the first set are non-403 HTTP status codes that commonly mislead teams into debugging a 403: a 400 with a signature/auth XML code (including a presigned PUT URL used with GET returning <b>400</b> with <code>&lt;Code&gt;AccessDenied&lt;/Code&gt;</code>), a 200 PUT whose object is then missing (S3 since December 2020 and R2 are both strongly consistent for read-after-write, so waiting does not help: check the key and the bucket name), and a 404 <code>NoSuchBucket</code> summarized by a browser or tool as "access denied" until you read the XML body. The other sets do not match: S3 returns 403 rather than 401 for unsigned requests (and 401/403 should not be retried blindly); the third set lists literal HTTP 403s rather than non-403 near-misses; and 412/416/409 are precondition, range, and conflict errors.',
            'Cả ba ca ở bộ đầu đều có mã HTTP không phải 403 nhưng dễ đẩy đội ngũ vào hướng gỡ lỗi 403: một mã 400 mang mã lỗi chữ ký/quyền trong XML (chẳng hạn presigned PUT URL gọi bằng GET trả về <b>400</b> kèm <code>&lt;Code&gt;AccessDenied&lt;/Code&gt;</code>), một lệnh PUT trả 200 nhưng đọc lại không thấy object (S3 từ tháng 12/2020 và R2 đều nhất quán mạnh khi đọc sau ghi, nên chờ thêm không giúp gì: hãy kiểm key và tên bucket), và mã 404 <code>NoSuchBucket</code> bị trình duyệt hay công cụ tóm tắt thành "access denied" cho tới khi đọc khối XML. Các bộ còn lại sai: S3 trả 403 chứ không trả 401 cho request không ký (và không nên thử lại mù quáng lỗi xác thực); bộ thứ ba liệt kê các mã HTTP 403 thật sự; còn 412/416/409 là các lỗi điều kiện tiên quyết, dải byte và xung đột.',
          ),
        }),

        mcq({
          prompt: B(
            'Lesson 9.2 breaks a healthy GET into steps. Which step does connection reuse (keep-alive) remove, and which does it not touch?',
            'Bài 9.2 chia một lượt GET khoẻ mạnh thành các bước. Việc dùng lại kết nối (keep-alive) bỏ được bước nào, và không đụng được vào bước nào?',
          ),
          options: [
            B('It removes the server processing time, because a warm connection lets the storage layer keep the object metadata cached; the transfer time is unaffected', 'Nó bỏ được thời gian máy chủ xử lý, vì một kết nối đang nóng cho phép tầng lưu trữ giữ sẵn metadata của object trong cache; thời gian truyền thì không đổi'),
            B('It removes the signature computation, which is the largest client-side cost; the network steps are unaffected because they happen at the OS level', 'Nó bỏ được phần tính chữ ký, vốn là chi phí lớn nhất phía client; các bước mạng thì không đổi vì chúng diễn ra ở tầng hệ điều hành'),
            B('It skips DNS lookup, TCP handshake, and TLS handshake, while server processing and byte transfer still run on every GET', 'Nó bỏ qua tra DNS, bắt tay TCP và bắt tay TLS, còn thời gian máy chủ xử lý và truyền byte thì vẫn diễn ra ở mỗi lượt GET'),
            B('It removes nothing on its own — keep-alive only avoids the cost of closing the socket, and the saving appears solely under very high concurrency', 'Tự nó không bỏ được gì — keep-alive chỉ tránh được chi phí đóng socket, và khoản tiết kiệm chỉ hiện ra khi mức đồng thời rất cao')
          ],
          correct: 2,
          explanation: EX(
            'The lesson\'s breakdown gives DNS at 1-5 ms, TCP at 5-15, TLS at 20-40, signature computation at 1-3, and server processing at 10-40 — so the handshakes dominate the fixed per-connection cost, and skipping them brings a hot GET to roughly 20-50 ms instead of 40-100 ms. That is the whole reason Lesson 9.2 says to hoist the client to module scope: a new <code>S3Client</code> per request builds a new connection pool that is thrown away after one use. The signature-computation option names a real step but the wrong size — signing is a few HMAC operations, low milliseconds, and it happens per request whether or not the connection is reused. These figures are the course\'s published ones and are not re-measured here.',
            'Bảng chia của bài học cho DNS 1-5 ms, TCP 5-15, TLS 20-40, tính chữ ký 1-3, và máy chủ xử lý 10-40 — nên các lượt bắt tay chiếm phần lớn chi phí cố định của mỗi kết nối, và bỏ qua chúng giúp một lượt GET nóng rơi vào chừng 20-50 ms thay vì 40-100 ms. Đó chính là toàn bộ lý do bài 9.2 bảo hãy nâng client lên phạm vi module: một <code>S3Client</code> mới cho mỗi request sẽ dựng một bể kết nối mới rồi vứt đi sau đúng một lần dùng. Phương án nói về tính chữ ký gọi tên một bước có thật nhưng sai độ lớn — ký là vài phép HMAC, cỡ vài mili-giây, và nó diễn ra ở mỗi request bất kể kết nối có được dùng lại hay không. Các con số này là con số công bố của khoá học và không được đo lại ở đây.',
          ),
        }),

        mcq({
          prompt: B(
            'A video page is slow, and the Network tab shows the same video URL appearing more than 200 times. Lesson 9.2 gives two fixes. What is happening, and what are they?',
            'Một trang video chậm, và tab Network cho thấy cùng một URL video xuất hiện hơn 200 lần. Bài 9.2 cho hai cách sửa. Chuyện gì đang xảy ra, và hai cách ấy là gì?',
          ),
          options: [
            B('The player is retrying a failing request; the fixes are to raise the timeout and to add exponential backoff so the retries stop hammering the origin', 'Trình phát đang thử lại một request hỏng; hai cách sửa là nâng thời gian chờ và thêm khoảng lùi luỹ thừa để các lượt thử lại thôi nện vào gốc'),
            B('The browser is re-downloading the whole file for each seek because the object has no Cache-Control; the fixes are to set a long max-age and to enable immutable', 'Trình duyệt tải lại cả file cho mỗi lần tua vì object không có Cache-Control; hai cách sửa là đặt max-age dài và bật immutable'),
            B('The CDN is refusing to cache the video because it exceeds the maximum cacheable object size; the fixes are to split the file into segments or to buy a larger plan', 'CDN từ chối cache video vì nó vượt quá kích thước object tối đa cache được; hai cách sửa là cắt file thành các đoạn hoặc mua gói lớn hơn'),
            B('The player is fetching tiny byte ranges, each a separate GET to origin; raise the player\'s chunk size or put a CDN in front to cache ranges', 'Trình phát tải từng dải byte nhỏ, mỗi dải là một GET về gốc; hãy tăng cỡ khối tải của trình phát hoặc đặt CDN phía trước để cache các dải'),
          ],
          correct: 3,
          explanation: EX(
            'Range requests are how every video player works, and they are normally invisible; the failure appears when the chunk size is small (some default to 32 KB) and every chunk becomes an origin round trip, so latency scales with the number of ranges rather than total bytes. The shape of the evidence is what identifies it: one URL, hundreds of entries, each with a <code>206</code> and its own <code>Content-Range</code>. The Cache-Control / seek option describes a real and different problem — without caching, seeks refetch — but the symptom here is many small requests rather than a few large ones. It is worth connecting this back to Chapter 0: a ranged GET is served straight from storage, so every range is a real operation on the bucket, and hundreds per view is a Class B line as well as a latency problem.',
            'Request theo dải là cách mọi trình phát video hoạt động, và bình thường chúng vô hình; kiểu hỏng chỉ hiện ra khi cỡ khối nhỏ (vài trình phát mặc định 32 KB) và mỗi khối thành một lượt chạy về tới gốc, khiến độ trễ tỉ lệ với số dải chứ không phải tổng byte. Hình dạng của bằng chứng chính là thứ nhận diện nó: một URL, hàng trăm dòng, mỗi dòng một mã <code>206</code> kèm <code>Content-Range</code> riêng. Phương án về Cache-Control và tua video mô tả một vấn đề có thật và khác — không cache thì mỗi lần tua sẽ tải lại — nhưng triệu chứng ở đây là rất nhiều request nhỏ chứ không phải vài request lớn. Đáng nối chuyện này ngược về chương 0: một lệnh GET có Range được phục vụ thẳng từ kho, nên mỗi dải là một thao tác thật lên bucket, và hàng trăm dải mỗi lượt xem là một dòng Class B chứ không chỉ là chuyện độ trễ.',
          ),
        }),

        mcq({
          prompt: B(
            'Lesson 9.2 lists a "hot prefix" as one of five latency causes. What is it, and how does it differ between S3 and R2?',
            'Bài 9.2 liệt kê "tiền tố nóng" là một trong năm nguyên nhân gây độ trễ. Nó là gì, và nó khác nhau ra sao giữa S3 và R2?',
          ),
          options: [
            B('A prefix whose objects are cached at the edge while others are not, so the difference is a CDN artefact and disappears once the cache is warm on both providers', 'Một tiền tố mà các object của nó được cache ở biên còn những cái khác thì không, nên khác biệt chỉ là hiệu ứng của CDN và biến mất khi cache đã nóng ở cả hai bên'),
            B('S3 partitions capacity per prefix, so sudden load on one prefix throttles until split (spread keys across prefixes); R2 avoids per-prefix partitioning', 'S3 chia năng lực theo tiền tố nên tải dồn vào một tiền tố bị bóp tới khi tách phân vùng (trải key nhiều tiền tố); R2 không chia tải theo tiền tố'),
            B('A prefix holding more objects than the listing limit, so requests to it must paginate internally and pay for extra round trips', 'Một tiền tố chứa nhiều object hơn giới hạn của lượt liệt kê, nên các request vào nó phải phân trang nội bộ và trả thêm các lượt đi về'),
            B('A prefix under a lifecycle rule, because the background sweep locks the range while it evaluates, which serialises reads on both providers equally', 'Một tiền tố đang chịu một lifecycle rule, vì lượt quét nền khoá dải ấy lại trong lúc đánh giá, khiến các lượt đọc bị tuần tự hoá như nhau ở cả hai bên'),
          ],
          correct: 1,
          explanation: EX(
            'The mechanism is partition splitting: S3 spreads a bucket across partitions by key prefix, and a prefix that suddenly gets ten times its usual traffic is throttled for the window it takes to split, which shows up as a few hundred milliseconds to a few seconds on that key range while everything else is fine. The distinguishing test in the lesson follows from that — try a completely different prefix; if it is fast, the prefix is the bottleneck. Spread keys across multiple prefixes (for example by tenant or entity ID; note that date-only prefixes like <code>YYYY-MM-DD/</code> actually concentrate current traffic onto today\'s prefix instead of spreading it). The old hash-prefix trick (<code>sha256(key).slice(0,4) + &quot;/&quot; + key</code>) is largely obsolete since S3 added auto-scaling, and R2 does not use per-prefix partitioning at all, so a similar latency pattern on R2 usually points to one of the other four causes.',
            'Cơ chế là chuyện tách phân vùng: S3 trải một bucket ra nhiều phân vùng theo tiền tố key, và một tiền tố đột ngột nhận gấp mười lần lưu lượng thường ngày sẽ bị bóp trong khoảng thời gian nó cần để tách ra, hiện lên thành vài trăm mili-giây tới vài giây trên đúng dải key ấy trong khi mọi thứ khác vẫn bình thường. Phép kiểm phân biệt trong bài học đi ra từ đó — thử một tiền tố hoàn toàn khác; nếu nó nhanh thì tiền tố chính là chỗ nghẽn. Cách xử lý là trải key ra nhiều tiền tố (ví dụ theo ID người dùng hay tenant; lưu ý đặt tiền tố chỉ theo ngày như <code>YYYY-MM-DD/</code> thật ra lại dồn toàn bộ tải hiện tại vào tiền tố hôm nay chứ không trải tải). Mẹo tiền tố băm ngày xưa (<code>sha256(key).slice(0,4) + &quot;/&quot; + key</code>) phần lớn đã lỗi thời từ khi S3 thêm tự mở rộng, còn R2 thì hoàn toàn không chia tải theo tiền tố nên hình thái độ trễ tương tự trên R2 thường do một trong bốn nguyên nhân còn lại.',
          ),
        }),

        mcq({
          prompt: B(
            'A bug report says "storage is slow: the first image after a quiet period takes over a second". The endpoint runs on a serverless function that has been idle for five minutes. Lesson 9.2 files this under a trap. Which, and what is the fix?',
            'Một phiếu báo lỗi ghi "kho lưu trữ chậm: tấm ảnh đầu tiên sau một quãng vắng mất hơn một giây". Endpoint chạy trên một hàm serverless đã nằm không năm phút. Bài 9.2 xếp chuyện này vào một cái bẫy. Bẫy nào, và cách sửa là gì?',
          ),
          options: [
            B('Blaming storage for a serverless cold start: the idle runtime takes hundreds of milliseconds to boot before reaching the bucket; use provisioned concurrency', 'Đổ lỗi cho kho lưu trữ vì khởi động nguội hàm serverless: runtime mất hàng trăm ms mới gọi tới bucket; hãy dùng provisioned concurrency'),
            B('A hot prefix whose partition was scaled back down during the quiet period, forcing S3 to re-split on the first hit; fix it by spreading keys across prefixes', 'Một tiền tố nóng bị thu nhỏ phân vùng trong quãng vắng nên S3 phải tách lại ở request đầu tiên; cách sửa là trải các key ra nhiều tiền tố hơn'),
            B('A cold CDN cache that evicted the image after five minutes of inactivity, forcing an origin fetch on the first request; fix it by raising max-age', 'Cache CDN nguội đã đẩy tấm ảnh ra sau năm phút không ai xem nên request đầu phải về gốc; cách sửa là nâng giá trị max-age dài hơn'),
            B('An expired DNS TTL that cleared the container\'s resolver cache during the idle window, delaying the lookup; fix it by pinning the endpoint IP', 'DNS TTL hết hạn làm trống cache phân giải trong quãng vắng khiến lượt tra tên miền bị trễ; cách sửa là ghim cứng IP của endpoint trong container'),
          ],
          correct: 0,
          explanation: EX(
            'The lesson names this trap directly, and the tell is the timescale: a cold GET including DNS, TCP and TLS is 40-100 ms, whereas an idle serverless runtime takes 200-800 ms (or more) to boot before it reaches the bucket at all. The user experiences one number and attributes it to the last component they can name. The related-but-different cause is worth keeping separate: a new <code>S3Client</code> per invocation adds the handshake on every request even when the function is warm, and that one IS fixed in the storage code. A DNS lookup does re-resolve after a TTL, but at 1-5 ms it cannot explain a second either.',
            'Bài học gọi thẳng tên cái bẫy này, và dấu hiệu nhận biết là thang thời gian: một lượt GET nguội tính cả DNS, TCP và TLS là 40-100 ms, trong khi một runtime serverless nằm không mất 200-800 ms (hoặc hơn) để khởi động trước khi chạm tới bucket. Người dùng trải nghiệm một con số duy nhất rồi quy nó cho cái thành phần cuối cùng mà họ gọi được tên. Nguyên nhân họ hàng nhưng khác biệt thì đáng giữ riêng: một <code>S3Client</code> mới ở mỗi lượt gọi sẽ thêm lượt bắt tay vào mọi request kể cả khi hàm đang nóng, và cái đó thì ĐÚNG là sửa trong mã lưu trữ. Một lượt tra DNS có phân giải lại sau khi TTL hết, nhưng ở mức 1-5 ms thì nó cũng không giải thích nổi một giây.',
          ),
        }),

        mcq({
          prompt: B(
            'Choose TWO habits that Lesson 9.1 argues for when triaging a storage error.',
            'Chọn HAI thói quen mà bài 9.1 khuyến khích khi phân loại một lỗi lưu trữ.',
          ),
          options: [
            B('Read the XML body, not just the status line — the <code>Code</code> and <code>Message</code> fields carry the answer for most cases, and the browser console shows only a summary that can disagree with them', 'Đọc khối XML chứ không chỉ đọc dòng trạng thái — hai trường <code>Code</code> và <code>Message</code> mang câu trả lời cho phần lớn các ca, còn console của trình duyệt chỉ hiện một bản tóm tắt có thể mâu thuẫn với chúng'),
            B('Restart the process first, because most intermittent storage errors clear on a fresh connection pool and this costs less time than reading logs', 'Khởi động lại tiến trình trước đã, vì đa số lỗi lưu trữ chập chờn tự hết khi có một bể kết nối mới, và cách này tốn ít thời gian hơn đọc log'),
            B('On a signature error, re-issue the request with <code>curl -v</code> and, when the server includes <code>StringToSign</code> and <code>CanonicalRequest</code>, diff them against what the client signed', 'Khi gặp lỗi chữ ký, phát lại request bằng <code>curl -v</code> và khi máy chủ trả về <code>StringToSign</code> cùng <code>CanonicalRequest</code>, đối chiếu chúng với bản client đã ký'),
            B('Widen the token scope temporarily to confirm the problem is permissions; if the request then succeeds, leave the wider scope in place until the root cause is found', 'Nới tạm phạm vi token để xác nhận vấn đề là quyền; nếu request thành công thì cứ để nguyên phạm vi rộng ấy cho tới khi tìm ra nguyên nhân gốc'),
          ],
          correct: [0, 2],
          explanation: EX(
            'Both come from the lesson\'s "one line of curl that answers 80% of 403s" section. The first is the theme of the whole chapter: six distinct problems share one status code, and only the body separates them. The second is the strongest tool available for a <code>SignatureDoesNotMatch</code> failure on servers that return <code>StringToSign</code> and <code>CanonicalRequest</code> (AWS S3 does; not every S3-compatible server includes both) — diff the server\'s view against yours and the mismatch is right there, usually an unsigned header or differently encoded path. Option B is the trap the lesson names about clock skew: restarting changes nothing when every container on the host has the same wrong time. Option D is a real diagnostic move ruined by its second half — a temporary widening left in place is how a bucket ends up permissive for a year.',
            'Cả hai đều lấy từ mục "một dòng curl trả lời 80% các cái 403" của bài học. Cái đầu là chủ đề của cả chương: sáu vấn đề riêng biệt dùng chung một mã trạng thái, và chỉ có phần thân mới tách được chúng. Cái sau là công cụ mạnh nhất khi gặp lỗi <code>SignatureDoesNotMatch</code> trên những máy chủ có trả <code>StringToSign</code> và <code>CanonicalRequest</code> (AWS S3 có trả, còn không phải dịch vụ S3-compatible nào cũng trả đủ cả hai) — đem so bản của máy chủ với bản của bạn là chỗ lệch lộ ra ngay, thường là một header chưa ký hoặc đường dẫn mã hoá khác đi. Lựa chọn B là cái bẫy bài học gọi tên khi nói về lệch đồng hồ: khởi động lại chẳng đổi được gì khi mọi container trên máy đều mang cùng một giờ sai. Lựa chọn D là một động tác chẩn đoán có thật nhưng bị nửa sau phá hỏng — một lần nới tạm rồi để nguyên chính là cách một bucket rộng cửa suốt cả năm.',
          ),
        }),

        // ── Chương 10 — cái sống qua đo lường ───────────────────────────
        mcq({
          prompt: B(
            'Lesson 10.1 sorts claims into three columns: A (always true), B (true only where measured) and C (an intuition measurement contradicts). Sort these three:' + code(
              '1. Any header listed in X-Amz-SignedHeaders must match the signed value, or SigV4 rejects it\n' +
              '2. R2 is about 61x cheaper than S3\n' +
              '3. The cheapest storage class always wins',
            ),
            'Bài 10.1 xếp các khẳng định vào ba cột: A (luôn đúng), B (chỉ đúng ở nơi đã đo) và C (một trực giác bị phép đo bác bỏ). Hãy xếp ba khẳng định sau:' + code(
              '1. Moi header trong X-Amz-SignedHeaders phai khop dung gia tri da ky, khong thi SigV4 tu choi\n' +
              '2. R2 re hon S3 khoang 61 lan\n' +
              '3. Lop luu tru re nhat luon thang',
            ),
          ),
          options: [
            B('1 in A, 2 in B, 3 in C', '1 vào A, 2 vào B, 3 vào C'),
            B('1 in B, 2 in A, 3 in C', '1 vào B, 2 vào A, 3 vào C'),
            B('1 in A, 2 in C, 3 in B', '1 vào A, 2 vào C, 3 vào B'),
            B('1 in C, 2 in B, 3 in A', '1 vào C, 2 vào B, 3 vào A'),
          ],
          correct: 0,
          explanation: EX(
            'Claim 1 is a SigV4 protocol rule — regardless of which headers an SDK chooses to sign, any header included in <code>X-Amz-SignedHeaders</code> must arrive with the exact signed value or verification fails — so it holds in every S3-compatible project (Column A). Claim 2 is a workload-specific calculation: for 1 TB stored and 10 TB of monthly egress at published storage and egress rates (excluding operations), S3 is ~$923 ($23 + $900) versus ~$15 on R2 (~61.5x); change the workload and the ratio collapses toward ~1.5x (Column B). Claim 3 is the intuition contradicted when egress, retrieval, or operation fees outweigh per-GB storage (Column C).',
            'Khẳng định 1 là quy tắc giao thức SigV4 — bất kể SDK chọn ký những header nào, mọi header nằm trong <code>X-Amz-SignedHeaders</code> đều phải khớp đúng giá trị đã ký nếu không máy chủ sẽ từ chối — nên nó đúng ở mọi dự án S3-compatible (Cột A). Khẳng định 2 là con số phụ thuộc tải công việc: với 1 TB lưu trữ và 10 TB egress mỗi tháng theo giá niêm yết lưu trữ và egress (chưa tính phí thao tác), S3 tốn ~923 $ (23 $ + 900 $) so với ~15 $ trên R2 (~61,5 lần); đổi tải công việc là tỉ lệ co về ~1,5 lần (Cột B). Khẳng định 3 là trực giác sai khi phí egress, truy xuất hoặc thao tác lấn át đơn giá lưu trữ mỗi GB (Cột C).',
          ),
        }),

        mcq({
          prompt: B(
            'A design document contains the sentence "multipart upload is faster". Lesson 10.1 would call that a Column B claim quoted as if it were Column A. What condition has been dropped, and what happens without it?',
            'Một tài liệu thiết kế có câu "multipart upload nhanh hơn". Bài 10.1 sẽ gọi đó là một khẳng định Cột B bị trích như thể nó là Cột A. Điều kiện nào đã bị đánh rơi, và không có nó thì chuyện gì xảy ra?',
          ),
          options: [
            B('The condition is a fast network; on a slow link multipart is slower because each part carries its own request overhead and the parts contend for bandwidth', 'Điều kiện là một đường mạng nhanh; trên đường chậm thì multipart chậm hơn vì mỗi phần mang theo phần chi phí request riêng và các phần tranh nhau băng thông'),
            B('A size threshold (~100 MB): below it, a single PUT beats multipart\'s three-call overhead, so the claim reverses on most small files', 'Ngưỡng kích thước (~100 MB): dưới mức đó một lệnh PUT đơn thắng vì multipart tốn ba lượt gọi API, nên khẳng định đảo chiều ở file nhỏ'),
            B('The condition is that the destination supports parallel part uploads; some S3-compatible services serialise them internally and the speedup disappears', 'Điều kiện là bên đích hỗ trợ tải các phần song song; vài dịch vụ S3-compatible tuần tự hoá chúng ở bên trong và phần nhanh hơn ấy biến mất'),
            B('No condition has been dropped: multipart is faster at every size, and the only reason not to use it everywhere is the extra code', 'Không điều kiện nào bị đánh rơi cả: multipart nhanh hơn ở mọi kích thước, và lý do duy nhất để không dùng nó ở mọi nơi là phần mã phải viết thêm'),
          ],
          correct: 1,
          explanation: EX(
            'Lesson 1.3 states the threshold and the trap in the same breath: a single PUT below 100 MB, multipart at 100 MB and above, because three round trips for a 2 MB file is slower than one. The Chapter 10 point is about the SHAPE of the error rather than the number — a claim that holds above a threshold, quoted without the threshold, becomes advice that is wrong for the common case. The same shape produces "R2 is cheaper" (true when egress dominates) and "listing is cheap" (true for hundreds of keys). Carry the condition with the claim, or the claim quietly changes meaning.',
            'Bài 1.3 nêu ngưỡng và cái bẫy trong cùng một hơi: một lệnh PUT đơn cho dưới 100 MB, multipart cho từ 100 MB trở lên, vì ba lượt đi về cho một file 2 MB thì chậm hơn một lượt. Ý của chương 10 nằm ở HÌNH DẠNG của sai lầm chứ không nằm ở con số — một khẳng định chỉ đúng trên một ngưỡng, khi bị trích mà bỏ mất cái ngưỡng ấy, sẽ thành lời khuyên sai cho đúng trường hợp phổ biến. Cùng hình dạng ấy sinh ra "R2 rẻ hơn" (đúng khi egress chiếm chủ đạo) và "liệt kê thì rẻ" (đúng với vài trăm key). Hãy mang theo điều kiện cùng với khẳng định, không thì khẳng định lặng lẽ đổi nghĩa.',
          ),
        }),

        mcq({
          prompt: B(
            'Lesson 10.1 warns against treating "operation fees are negligible next to storage and egress" as a universal rule. Under which workload does that assumption fail hardest, and what habit replaces it?',
            'Bài 10.1 cảnh báo về việc coi câu "phí thao tác không đáng gì so với lưu trữ và egress" là quy luật chung. Giả định đó sai nặng nhất với tải công việc nào, và thói quen nào thay thế nó?',
          ),
          options: [
            B('A cold archive written once and read once a year, where storage is almost the entire bill; replace it by always picking the cheapest per-GB storage tier before checking access patterns', 'Một kho lưu trữ lạnh ghi một lần và đọc mỗi năm một lượt, nơi lưu trữ gần như chiếm trọn hoá đơn; thay bằng việc luôn chọn lớp lưu trữ rẻ nhất mỗi GB trước khi xem mẫu truy cập'),
            B('An uncached S3 media bucket serving 10 TB of egress from 1 TB of files, where egress dominates; replace it by choosing providers solely on the per-GB egress rate', 'Một bucket media trên S3 không qua cache phục vụ 10 TB egress từ 1 TB dữ liệu, nơi egress áp đảo; thay bằng việc chọn nhà cung cấp chỉ dựa vào đơn giá egress mỗi GB'),
            B('A CDN-fronted static site with a 95% cache hit ratio and rare deploys, where origin calls are minimal; replace it by budgeting only for CDN bandwidth and ignoring storage', 'Một trang tĩnh có CDN với tỉ lệ trúng cache 95% và ít triển khai, nơi lượng gọi về gốc rất nhỏ; thay bằng việc chỉ dự toán băng thông CDN và bỏ qua phần lưu trữ'),
            B('A write-heavy workload where Class A ops dominate (e.g., 10M PUTs ≈ $45 vs 100 GB stored ≈ $1.50 on R2); replace it by identifying which of the five billing lines your workload drives first', 'Một tải công việc nặng ghi nơi thao tác Class A áp đảo (vd 10 triệu PUT ≈ 45 $ so với 100 GB lưu trữ ≈ 1,50 $ trên R2); thay bằng việc xác định tải của bạn đẩy dòng hoá đơn nào trước khi tối ưu'),
          ],
          correct: 3,
          explanation: EX(
            'The numbers come from Lesson 10.2: on R2, 10 million Class A PUTs a month cost $45 ($4.50/million) while 100 GB of storage costs $1.50 ($0.015/GB) — thirty times more on operations than on stored bytes (on S3 the ratio is similar: $50 for 10M PUTs vs $2.30 for 100 GB). Treating "operations are negligible" as a universal rule fails hardest on write-heavy or high-request workloads, whereas it actually holds on cold archives, uncached egress-heavy media buckets, and rare-deploy CDN static sites. The replacement habit is to name which of the five billing line items (storage, Class A, Class B, egress, retrieval/lifecycle) your workload drives before optimizing.',
            'Các con số lấy từ bài 10.2: trên R2, 10 triệu lệnh PUT Class A mỗi tháng tốn 45 $ (4,50 $/triệu) trong khi 100 GB lưu trữ chỉ tốn 1,50 $ (0,015 $/GB) — tiền thao tác gấp ba mươi lần tiền dung lượng (trên S3 tỉ lệ cũng tương tự: 50 $ cho 10 triệu PUT so với 2,30 $ cho 100 GB). Coi "phí thao tác không đáng gì" là quy luật chung sai nặng nhất ở tải nặng ghi hoặc nhiều request, còn với kho lưu trữ lạnh, bucket media nặng egress không cache hay trang tĩnh sau CDN ít deploy thì phí thao tác quả thật rất nhỏ. Thói quen thay thế là xác định rõ tải công việc của bạn đẩy dòng hoá đơn nào trong năm dòng (lưu trữ, Class A, Class B, egress, truy xuất/lifecycle) trước khi tối ưu.',
          ),
        }),

        mcq({
          prompt: B(
            'Two write-ups of the same verification run. Which is a usable claim, and why?' + code(
              'A: "The migration finished successfully."\n' +
              'B: "All 4,132,881 ETags were compared; 1,834 matched in size but\n' +
              '    had single-part vs multipart ETag formats (not verifiable by\n' +
              '    ETag alone), 412 keys were missing, and 171 had same-format\n' +
              '    ETag mismatches. The 583 confirmed problems were re-copied;\n' +
              '    550 objects across four size bands were then byte-compared\n' +
              '    and all matched."',
            ),
            'Hai bản viết lại cùng một lượt kiểm chứng. Bản nào là một khẳng định dùng được, và vì sao?' + code(
              'A: "Cuoc migration da hoan tat thanh cong."\n' +
              'B: "Da so toan bo 4.132.881 ETag; 1.834 key khop kich thuoc nhung\n' +
              '    khac dinh dang single-part voi multipart (khong chung minh\n' +
              '    duoc bang ETag don thuan), 412 key thieu han, va 171 key lech\n' +
              '    ETag cung dinh dang. 583 loi xac nhan da duoc chep lai; sau do\n' +
              '    550 object trai bon dai kich thuoc duoc so tung byte va deu khop."',
            ),
          ),
          options: [
            B('Write-up A, because an executive status report should stay brief and leave verification methodology in an appendix nobody opens', 'Bản A, vì một báo cáo trạng thái nên ngắn gọn và đẩy chi tiết phương pháp kiểm chứng vào phụ lục không ai mở ra đọc'),
            B('Write-up B, because it states scope, findings, and actions — letting a reader see what was checked and what remains unproven', 'Bản B, vì nó nêu rõ phạm vi kiểm, phát hiện và xử lý — giúp người đọc thấy rõ điều gì đã được kiểm và điều gì chưa chứng minh'),
            B('Neither write-up: only the migration tool\'s own final summary can confirm success, since it alone tracked every key it listed', 'Không bản nào: chỉ báo cáo tổng kết của chính công cụ migration mới xác nhận được kết quả, vì chỉ nó theo dõi mọi key đã liệt kê'),
            B('Write-up B, solely because it cites large counts — a report packed with numbers is more credible regardless of what they measure', 'Bản B, chỉ vì nó trích nhiều con số lớn — một báo cáo có nhiều số liệu luôn đáng tin hơn bất kể những con số ấy thật ra đo cái gì'),
          ],
          correct: 1,
          explanation: EX(
            'Lesson 8.3 ends with this exact contrast — "All 412,000 ETags matched; 300 objects byte-compared across six size bands" is a verifiable claim, while "the migration finished" is not — and Lesson 10.1 turns it into the habit of carrying conditions alongside results. Notice how write-up B explicitly discloses its own limits: the 1,834 single-part vs multipart keys could not be proven byte-identical by ETag alone, and the byte comparison covered 550 stratified objects out of four million. Write-up A gives a reader nothing to check or challenge. Numbers are only evidence when you know what was counted and what was not.',
            'Bài 8.3 kết thúc bằng đúng sự tương phản này — "Đã so 412.000 ETag và tất cả đều khớp; 300 object được so từng byte trải sáu dải kích thước" là một khẳng định kiểm chứng được, còn "cuộc migration đã xong" thì không — và bài 10.1 biến nó thành thói quen mang theo điều kiện cùng với kết quả. Chú ý bản B nói thẳng luôn giới hạn của chính nó: 1.834 key khác định dạng single-part/multipart không thể chứng minh giống từng byte chỉ bằng so ETag, và phần so từng byte phủ 550 object phân tầng trên tổng số hơn bốn triệu. Bản A không đưa ra gì để kiểm hay phản biện. Con số chỉ là bằng chứng khi bạn biết rõ điều gì đã được đo và điều gì chưa.',
          ),
        }),

        mcq({
          prompt: B(
            'Choose TWO figures from this course that Lesson 10.1 places in Column B — true where they were measured, and to be re-measured on your own system before you rely on them.',
            'Chọn HAI con số trong khoá này mà bài 10.1 xếp vào Cột B — đúng ở nơi chúng được đo, và phải đo lại trên hệ thống của chính bạn trước khi dựa vào chúng.',
          ),
          options: [
            B('The roughly 61x gap between R2 and S3, calculated for 1 TB stored and 10 TB of monthly egress at list storage and egress rates', 'Khoảng cách chừng 61 lần giữa R2 và S3, tính cho tải 1 TB lưu trữ và 10 TB egress mỗi tháng theo giá niêm yết lưu trữ và egress'),
            B('That a browser blocks a cross-origin PUT before the request is sent unless the bucket returns CORS headers allowing it', 'Rằng trình duyệt chặn một lệnh PUT khác nguồn trước cả khi request được gửi đi, trừ khi bucket trả về các header CORS cho phép'),
            B('The roughly 95% cache hit ratio quoted for this repo\'s immutable assets', 'Tỉ lệ trúng cache chừng 95% được nêu cho các tài nguyên bất biến của kho này'),
            B('That an incomplete multipart upload keeps costing storage and is invisible to an object listing', 'Rằng một lượt multipart chưa hoàn tất vẫn tiếp tục tốn tiền lưu trữ và vô hình với một lượt liệt kê object'),
          ],
          correct: [0, 2],
          explanation: EX(
            'Options B and D are protocol facts — they follow from how CORS and multipart work, so they hold in any S3-compatible project and Lesson 10.1 lists both in Column A. The two correct answers are workload-specific figures under particular conditions: for 1 TB stored and 10 TB egress at list storage/egress rates (excluding operation fees), S3 is ~$923 ($23 + $900) vs ~$15 on R2 (~61.5x), which collapses toward ~1.5x when there is no egress; and a cache hit ratio is a property of your traffic pattern, Cache-Control headers, and URL scheme. Neither is wrong; both stop being true the moment you move to a different workload.',
            'Lựa chọn B và D là những sự thật của giao thức — chúng đi ra từ cách CORS và multipart vận hành, nên đúng ở mọi dự án S3-compatible, và bài 10.1 xếp cả hai vào Cột A. Hai đáp án đúng là những con số gắn với điều kiện cụ thể: với 1 TB lưu trữ và 10 TB egress theo giá niêm yết lưu trữ/egress (chưa tính phí thao tác), S3 tốn ~923 $ (23 $ + 900 $) so với ~15 $ trên R2 (~61,5 lần) và co lại về ~1,5 lần khi không có egress; còn tỉ lệ trúng cache phụ thuộc vào hình thái lưu lượng, header Cache-Control và cách đặt URL. Không cái nào sai; cả hai đều thôi đúng ngay khi đổi sang tải công việc khác.',
          ),
        }),

        mcq({
          prompt: B(
            'A new bucket is being created for a new product. Everything on this list can be added later:' + code(
              '- one API token per workload\n' +
              '- a lifecycle rule aborting incomplete multipart uploads\n' +
              '- a budget alert, a Class A rate alarm and request logging\n' +
              '- a CORS policy with explicit origins and MaxAgeSeconds\n' +
              '- Cache-Control set at upload time\n' +
              '- a key naming scheme, with keys tracked in the database',
            ) + 'Which one is the exception — cheap on day one and expensive to retrofit — and why?',
            'Một bucket mới đang được tạo cho một sản phẩm mới. Mọi thứ trong danh sách này đều thêm sau được:' + code(
              '- moi workload mot API token\n' +
              '- mot lifecycle rule huy cac luot multipart bo do\n' +
              '- mot canh bao ngan sach, mot canh bao toc do Class A va ghi log request\n' +
              '- mot chinh sach CORS voi origin tuong minh va MaxAgeSeconds\n' +
              '- Cache-Control dat ngay luc tai len\n' +
              '- mot lo dat ten key, va key duoc theo doi trong co so du lieu',
            ) + 'Cái nào là ngoại lệ — rẻ ở ngày đầu và đắt khi phải làm lại — và vì sao?',
          ),
          options: [
            B('The lifecycle rule, because storage already leaked during the period before it existed and those bytes cannot be recovered retroactively', 'Cái lifecycle rule, vì dung lượng đã rò trong quãng thời gian trước khi nó tồn tại và số byte ấy không thu hồi ngược lại được'),
            B('The per-workload tokens, because a token cannot be scoped after it has been issued and every workload would have to be redeployed simultaneously', 'Bộ token theo từng workload, vì một token không giới hạn phạm vi lại được sau khi đã cấp, và mọi workload sẽ phải triển khai lại cùng lúc'),
            B('The CORS policy, because browsers cache preflight responses indefinitely once a policy has been served, so a later correction never reaches existing users', 'Cái chính sách CORS, vì trình duyệt cache phản hồi preflight vô thời hạn khi một chính sách đã được phục vụ, nên một lượt sửa về sau không bao giờ tới được người dùng hiện có'),
            B('The key naming scheme, because keys cannot be renamed — changing the layout later requires copying and deleting every object while breaking stored URLs and caches', 'Lối đặt tên key, vì key không đổi tên được — đổi cấu trúc về sau phải copy rồi xoá từng object, làm gãy mọi URL đã lưu, bản cache và liên kết ngoài'),
          ],
          correct: 3,
          explanation: EX(
            'This is Difference 1 from Lesson 0.1 arriving as a planning consequence: the namespace is flat and immutable per key, so "rename a folder" is copy plus delete of everything under it, and the cost scales with the data you have accumulated. Everything else on the list is a configuration change plus a deploy — a lifecycle rule added in month six still cleans up the parts already leaked, tokens can be reissued one workload at a time, and a CORS policy takes effect within minutes (browsers cap preflight caching at hours, not indefinitely). The practical form of getting it right on day one is the convention this repo uses — <code>&lt;resource&gt;/&lt;id&gt;/&lt;subtype&gt;/&lt;filename&gt;</code> — plus a database row per object so nothing ever has to be found by listing.',
            'Đây là Khác biệt 1 của bài 0.1 hiện ra dưới dạng một hệ quả về mặt lập kế hoạch: không gian tên là phẳng và bất biến theo từng key, nên "đổi tên một thư mục" là copy cộng xoá toàn bộ thứ nằm dưới, và chi phí ấy lớn dần theo lượng dữ liệu bạn đã tích lại. Mọi thứ còn lại trong danh sách chỉ là một thay đổi cấu hình cộng một lượt triển khai — một lifecycle rule thêm vào tháng thứ sáu vẫn dọn được những phần đã rò, token cấp lại được từng workload một, và một chính sách CORS có hiệu lực trong vài phút (trình duyệt chốt việc cache preflight ở mức vài giờ, không phải vô thời hạn). Hình thức thực tế của việc làm đúng ngay ngày đầu chính là quy ước kho này đang dùng — <code>&lt;tài nguyên&gt;/&lt;id&gt;/&lt;loại con&gt;/&lt;tên file&gt;</code> — cộng với một hàng trong cơ sở dữ liệu cho mỗi object, để không bao giờ phải đi tìm thứ gì bằng cách liệt kê.',
          ),
        }),

        // ── 2 câu lập trình ─────────────────────────────────────────────
        codeQ({
          points: 5,
          prompt: B(
            '<p><b>Q31 — Turn a storage error into a next action (chapter 9).</b> Eleven real responses, eleven different fixes. Implement <code>chanDoan(v)</code>, which takes <code>{ status, code, message, kyTruoc }</code> — <code>kyTruoc</code> is <code>true</code> when the request came from a presigned URL — and returns <code>[ma, viec]</code>: a cause code and one line of action.</p>' +
            '<p>The codes, and what separates each from its neighbour:</p>' +
            '<ul>' +
            '<li><code>HEAD_KHONG_THAN</code> — status 404 and <b>no</b> <code>code</code> at all. A HEAD response has no body, so there is nothing for the SDK to parse; trust <code>err.name</code> instead.</li>' +
            '<li><code>SAI_KEY</code> (<code>NoSuchKey</code>) versus <code>SAI_BUCKET</code> (<code>NoSuchBucket</code>) — one row out of sync, versus every request from this process.</li>' +
            '<li><code>KHOA_CHET</code> (<code>InvalidAccessKeyId</code>) — the id is unknown, so the credential is gone. Versus <code>SAI_BI_MAT</code> (<code>SignatureDoesNotMatch</code> on a NON-presigned request) — the id is fine and the secret half is wrong.</li>' +
            '<li><code>SUA_SAU_KHI_KY</code> — <code>SignatureDoesNotMatch</code> on a presigned request: something changed between signing and use.</li>' +
            '<li><code>LECH_DONG_HO</code> (<code>RequestTimeTooSkewed</code>) — the server names the clock itself.</li>' +
            '<li><code>HET_HAN</code> and <code>CHUA_HIEU_LUC</code> — both arrive as <code>AccessDenied</code>, and only the message separates them: <code>Request has expired</code> versus <code>Request is not valid yet</code>.</li>' +
            '<li><code>CHINH_SACH_TU_CHOI</code> — any other <code>AccessDenied</code>: authenticated, and refused.</li>' +
            '<li><code>URL_HONG</code> (<code>AuthorizationQueryParametersError</code>) — a signed query string was edited by hand.</li>' +
            '<li><code>KHONG_RO</code> — anything else.</li>' +
            '</ul>' +
            '<p>Order your checks so the specific cases are decided before the general ones; two of the eleven are <code>AccessDenied</code> that must NOT fall into the policy branch. Every code string above came from a live S3-compatible server. Keep the given data and the printing loop exactly as they are, and match the action lines byte for byte.</p>',

            '<p><b>Câu 31 — Biến một lỗi lưu trữ thành một hành động kế tiếp (chương 9).</b> Mười một phản hồi thật, mười một cách sửa khác nhau. Hãy cài đặt <code>chanDoan(v)</code>, nhận <code>{ status, code, message, kyTruoc }</code> — <code>kyTruoc</code> bằng <code>true</code> khi request đến từ một presigned URL — và trả về <code>[ma, viec]</code>: một mã nguyên nhân và một dòng việc phải làm.</p>' +
            '<p>Các mã, và cái phân biệt từng cái với cái bên cạnh:</p>' +
            '<ul>' +
            '<li><code>HEAD_KHONG_THAN</code> — status 404 và <b>không có</b> <code>code</code> nào cả. Một phản hồi HEAD không có thân nên SDK chẳng có gì để phân giải; hãy tin <code>err.name</code> thay vào đó.</li>' +
            '<li><code>SAI_KEY</code> (<code>NoSuchKey</code>) so với <code>SAI_BUCKET</code> (<code>NoSuchBucket</code>) — một hàng lệch nhịp, so với mọi request từ tiến trình này.</li>' +
            '<li><code>KHOA_CHET</code> (<code>InvalidAccessKeyId</code>) — cái id không được biết tới, tức thông tin xác thực đã biến mất. So với <code>SAI_BI_MAT</code> (<code>SignatureDoesNotMatch</code> trên một request KHÔNG ký sẵn) — id thì ổn còn nửa secret đang sai.</li>' +
            '<li><code>SUA_SAU_KHI_KY</code> — <code>SignatureDoesNotMatch</code> trên một request đã ký sẵn: có gì đó đổi giữa lúc ký và lúc dùng.</li>' +
            '<li><code>LECH_DONG_HO</code> (<code>RequestTimeTooSkewed</code>) — máy chủ tự gọi tên cái đồng hồ ra.</li>' +
            '<li><code>HET_HAN</code> và <code>CHUA_HIEU_LUC</code> — cả hai đều đến dưới dạng <code>AccessDenied</code>, và chỉ có message phân biệt: <code>Request has expired</code> so với <code>Request is not valid yet</code>.</li>' +
            '<li><code>CHINH_SACH_TU_CHOI</code> — mọi <code>AccessDenied</code> còn lại: đã xác thực, và bị từ chối.</li>' +
            '<li><code>URL_HONG</code> (<code>AuthorizationQueryParametersError</code>) — một chuỗi truy vấn đã ký bị sửa tay.</li>' +
            '<li><code>KHONG_RO</code> — mọi thứ khác.</li>' +
            '</ul>' +
            '<p>Hãy xếp thứ tự các phép kiểm sao cho ca cụ thể được quyết trước ca tổng quát; hai trong mười một ca là <code>AccessDenied</code> mà KHÔNG được rơi vào nhánh chính sách. Mọi chuỗi mã lỗi ở trên đều lấy từ một máy chủ S3-compatible đang sống. Giữ nguyên phần dữ liệu cho sẵn và vòng lặp in kết quả, và khớp các dòng việc phải làm từng byte.</p>',
          ),
          language: 'javascript',
          starterCode:
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'const VU = [\n' +
            "  { ten: 'A', status: 403, code: 'InvalidAccessKeyId',    message: 'The Access Key Id you provided does not exist in our records.', kyTruoc: false },\n" +
            "  { ten: 'B', status: 403, code: 'SignatureDoesNotMatch', message: 'The request signature we calculated does not match.', kyTruoc: false },\n" +
            "  { ten: 'C', status: 403, code: 'RequestTimeTooSkewed',  message: 'The difference between the request time and the server time is too large.', kyTruoc: false },\n" +
            "  { ten: 'D', status: 403, code: 'AccessDenied',          message: 'Request has expired', kyTruoc: true },\n" +
            "  { ten: 'E', status: 403, code: 'AccessDenied',          message: 'Request is not valid yet', kyTruoc: true },\n" +
            "  { ten: 'F', status: 403, code: 'SignatureDoesNotMatch', message: 'The request signature we calculated does not match.', kyTruoc: true },\n" +
            "  { ten: 'G', status: 403, code: 'AccessDenied',          message: 'Access Denied.', kyTruoc: false },\n" +
            "  { ten: 'H', status: 404, code: 'NoSuchKey',             message: 'The specified key does not exist.', kyTruoc: false },\n" +
            "  { ten: 'I', status: 404, code: 'NoSuchBucket',          message: 'The specified bucket does not exist', kyTruoc: false },\n" +
            "  { ten: 'J', status: 404, code: undefined,               message: 'UnknownError', kyTruoc: false },\n" +
            "  { ten: 'K', status: 400, code: 'AuthorizationQueryParametersError', message: 'X-Amz-Expires must be specified', kyTruoc: true },\n" +
            '];\n\n' +
            '// ── VIẾT LỜI GIẢI CỦA BẠN Ở ĐÂY ────────────────────────────────────────\n' +
            'function chanDoan(v) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'for (const v of VU) {\n' +
            '  const [ma, viec] = chanDoan(v);\n' +
            "  console.log(v.ten + ' ' + v.status + ' ' + (v.code ?? '(khong co Code)') + ' -> ' + ma + ' :: ' + viec);\n" +
            '}\n',
          expectedOutput:
            'A 403 InvalidAccessKeyId -> KHOA_CHET :: Khoa da bi thu hoi hoac go sai, cap khoa moi va trien khai lai\n' +
            'B 403 SignatureDoesNotMatch -> SAI_BI_MAT :: Secret sai hoac thieu ky tu, in do dai secret roi so voi khoa that\n' +
            'C 403 RequestTimeTooSkewed -> LECH_DONG_HO :: Dong bo NTP tren may goi, SigV4 chi cho lech 15 phut\n' +
            'D 403 AccessDenied -> HET_HAN :: Cap URL moi ngay truoc khi dung, dung cache URL da ky\n' +
            'E 403 AccessDenied -> CHUA_HIEU_LUC :: Dong ho may KY chay nhanh hon may chu, dong bo NTP tren may cap URL\n' +
            'F 403 SignatureDoesNotMatch -> SUA_SAU_KHI_KY :: Client gui khac luc ky, gui dung header va tham so da ky\n' +
            'G 403 AccessDenied -> CHINH_SACH_TU_CHOI :: Da xac thuc nhung bi tu choi, soi bucket policy va pham vi token\n' +
            'H 404 NoSuchKey -> SAI_KEY :: Doi chieu key trong CSDL voi key thuc te trong bucket\n' +
            'I 404 NoSuchBucket -> SAI_BUCKET :: Kiem ten bucket va endpoint trong bien moi truong\n' +
            'J 404 (khong co Code) -> HEAD_KHONG_THAN :: Doi sang GetObject de doc truong Code, hoac tin err.name = NotFound\n' +
            'K 400 AuthorizationQueryParametersError -> URL_HONG :: URL da ky bi cat bot tham so, dung sua tay chuoi truy van',
          sampleSolution:
            'function chanDoan(v) {\n' +
            '  // HEAD không có thân ⇒ không có Code để đọc. Phải xét TRƯỚC mọi nhánh theo code.\n' +
            '  if (v.status === 404 && v.code === undefined) {\n' +
            "    return ['HEAD_KHONG_THAN', 'Doi sang GetObject de doc truong Code, hoac tin err.name = NotFound'];\n" +
            '  }\n' +
            "  if (v.code === 'NoSuchKey') {\n" +
            "    return ['SAI_KEY', 'Doi chieu key trong CSDL voi key thuc te trong bucket'];\n" +
            '  }\n' +
            "  if (v.code === 'NoSuchBucket') {\n" +
            "    return ['SAI_BUCKET', 'Kiem ten bucket va endpoint trong bien moi truong'];\n" +
            '  }\n' +
            "  if (v.code === 'InvalidAccessKeyId') {\n" +
            "    return ['KHOA_CHET', 'Khoa da bi thu hoi hoac go sai, cap khoa moi va trien khai lai'];\n" +
            '  }\n' +
            "  if (v.code === 'RequestTimeTooSkewed') {\n" +
            "    return ['LECH_DONG_HO', 'Dong bo NTP tren may goi, SigV4 chi cho lech 15 phut'];\n" +
            '  }\n' +
            "  if (v.code === 'AuthorizationQueryParametersError') {\n" +
            "    return ['URL_HONG', 'URL da ky bi cat bot tham so, dung sua tay chuoi truy van'];\n" +
            '  }\n' +
            "  if (v.code === 'SignatureDoesNotMatch') {\n" +
            '    return v.kyTruoc\n' +
            "      ? ['SUA_SAU_KHI_KY', 'Client gui khac luc ky, gui dung header va tham so da ky']\n" +
            "      : ['SAI_BI_MAT', 'Secret sai hoac thieu ky tu, in do dai secret roi so voi khoa that'];\n" +
            '  }\n' +
            "  if (v.code === 'AccessDenied') {\n" +
            '    // Hai ca này KHÔNG phải chuyện chính sách — chỉ message tách được chúng.\n' +
            "    if (v.message === 'Request has expired') {\n" +
            "      return ['HET_HAN', 'Cap URL moi ngay truoc khi dung, dung cache URL da ky'];\n" +
            '    }\n' +
            "    if (v.message === 'Request is not valid yet') {\n" +
            "      return ['CHUA_HIEU_LUC', 'Dong ho may KY chay nhanh hon may chu, dong bo NTP tren may cap URL'];\n" +
            '    }\n' +
            "    return ['CHINH_SACH_TU_CHOI', 'Da xac thuc nhung bi tu choi, soi bucket policy va pham vi token'];\n" +
            '  }\n' +
            "  return ['KHONG_RO', 'Ghi lai nguyen van than XML roi phan loai lai'];\n" +
            '}\n',
        }),

        codeQ({
          points: 5,
          prompt: B(
            '<p><b>Q32 — Reconcile a migration and decide whether the source can be deleted (chapter 8).</b> Write <code>doiSoat</code>, <code>tongKet</code> and <code>xoaNguonDuoc</code> over two inventories.</p>' +
            '<p><code>doiSoat(nguon, dich, moc)</code> returns an array of <code>[key, loai]</code> pairs, sorted by key, classifying every key on either side:</p>' +
            '<ul>' +
            '<li><code>OK</code> — present on both with identical ETags.</li>' +
            '<li><code>MP-DIFF</code> — the ETags differ, exactly one of them carries a <code>-N</code> suffix, and the sizes are EQUAL. One side stored the bytes as multipart and the other as a single part, so the ETags cannot match by construction. Informational.</li>' +
            '<li><code>ETAG</code> — the ETags differ for any other reason, including a multipart-versus-single difference whose sizes do NOT agree. A real problem.</li>' +
            '<li><code>MISSING</code> — on the source, absent from the destination, and last modified at or before <code>moc</code>.</li>' +
            '<li><code>MOI_HON_MOC</code> — the same, but modified AFTER <code>moc</code>: the copier snapshotted the key list when it started, so anything written later was never in its work list. Not a copier defect, and still a reason not to delete anything.</li>' +
            '<li><code>EXTRA</code> — on the destination only.</li>' +
            '</ul>' +
            '<p><code>tongKet(ket)</code> returns a count per category as a plain object, in first-appearance order. <code>xoaNguonDuoc(ket)</code> returns <code>&quot;DUOC — ...&quot;</code> when no <code>MISSING</code>, <code>ETAG</code> or <code>MOI_HON_MOC</code> remains, otherwise <code>&quot;CHUA — con &lt;N&gt; key phai xu ly: &lt;keys, comma-separated&gt;&quot;</code>. <code>MP-DIFF</code> and <code>EXTRA</code> do not block.</p>' +
            '<p>Every ETag in the data was produced by a live S3-compatible server: <code>anh/1.jpg</code> really is the same 8 MiB uploaded two ways. Keep the given data and the printing block exactly as they are.</p>',

            '<p><b>Câu 32 — Đối soát một cuộc migration và quyết xem có xoá nguồn được chưa (chương 8).</b> Hãy viết <code>doiSoat</code>, <code>tongKet</code> và <code>xoaNguonDuoc</code> trên hai bản kê.</p>' +
            '<p><code>doiSoat(nguon, dich, moc)</code> trả về một mảng các cặp <code>[key, loai]</code>, sắp theo key, phân loại mọi key ở cả hai phía:</p>' +
            '<ul>' +
            '<li><code>OK</code> — có ở cả hai với ETag y hệt.</li>' +
            '<li><code>MP-DIFF</code> — ETag khác nhau, đúng MỘT bên mang hậu tố <code>-N</code>, và kích thước BẰNG nhau. Một bên lưu số byte ấy dạng multipart còn bên kia dạng một phần, nên ETag không thể khớp theo đúng cách nó được dựng ra. Chỉ mang tính thông tin.</li>' +
            '<li><code>ETAG</code> — ETag khác nhau vì bất kỳ lý do nào khác, kể cả chuyện multipart so với một phần mà kích thước KHÔNG khớp. Đây là vấn đề thật.</li>' +
            '<li><code>MISSING</code> — có ở nguồn, vắng ở đích, và sửa lần cuối vào lúc bằng hoặc trước <code>moc</code>.</li>' +
            '<li><code>MOI_HON_MOC</code> — y như trên nhưng sửa SAU <code>moc</code>: công cụ chép chụp lại danh sách key lúc nó bắt đầu, nên thứ gì ghi sau đó chưa từng nằm trong hàng đợi của nó. Không phải lỗi của công cụ, mà vẫn là lý do đừng xoá gì cả.</li>' +
            '<li><code>EXTRA</code> — chỉ có ở đích.</li>' +
            '</ul>' +
            '<p><code>tongKet(ket)</code> trả về số lượng theo từng loại dưới dạng một object thường, theo thứ tự xuất hiện lần đầu. <code>xoaNguonDuoc(ket)</code> trả về <code>&quot;DUOC — ...&quot;</code> khi không còn <code>MISSING</code>, <code>ETAG</code> hay <code>MOI_HON_MOC</code> nào, không thì <code>&quot;CHUA — con &lt;N&gt; key phai xu ly: &lt;các key, ngăn bằng dấu phẩy&gt;&quot;</code>. <code>MP-DIFF</code> và <code>EXTRA</code> không chặn.</p>' +
            '<p>Mọi ETag trong phần dữ liệu đều do một máy chủ S3-compatible sống sinh ra: <code>anh/1.jpg</code> thật sự là cùng 8 MiB được tải lên theo hai cách. Giữ nguyên phần dữ liệu cho sẵn và khối in kết quả.</p>',
          ),
          language: 'javascript',
          starterCode:
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            "const MOC = '2026-09-01T00:00:00Z';\n" +
            'const NGUON = [\n' +
            "  { key: 'anh/1.jpg', etag: '\"61461f70bad6ef02b0419218f2b668e2\"',   size: 8388608,  doi: '2026-08-01T10:00:00Z' },\n" +
            "  { key: 'anh/2.jpg', etag: '\"eacd2737fa049d51213f10cdc5732ece-3\"', size: 12582912, doi: '2026-08-02T10:00:00Z' },\n" +
            "  { key: 'anh/3.jpg', etag: '\"816d87a2afb9612558a638b9d6f45da1\"',   size: 9,        doi: '2026-08-03T10:00:00Z' },\n" +
            "  { key: 'anh/4.jpg', etag: '\"bf23ea50d77ee96ece2b71f7d905bfe8\"',   size: 8,        doi: '2026-08-04T10:00:00Z' },\n" +
            "  { key: 'anh/5.jpg', etag: '\"d41d8cd98f00b204e9800998ecf8427e\"',   size: 0,        doi: '2026-08-05T10:00:00Z' },\n" +
            "  { key: 'anh/6.jpg', etag: '\"908bd5403409b52b81c97beaa3320dbf-2\"', size: 6291456,  doi: '2026-09-03T10:00:00Z' },\n" +
            '];\n' +
            'const DICH = [\n' +
            "  { key: 'anh/1.jpg',    etag: '\"7fed252542c616b849b9bad8e04e4d44-2\"', size: 8388608 },\n" +
            "  { key: 'anh/2.jpg',    etag: '\"eacd2737fa049d51213f10cdc5732ece-3\"', size: 12582912 },\n" +
            "  { key: 'anh/3.jpg',    etag: '\"62779858262432b238005e27d389b376-1\"', size: 2097152 },\n" +
            "  { key: 'anh/5.jpg',    etag: '\"d41d8cd98f00b204e9800998ecf8427e\"',   size: 0 },\n" +
            "  { key: 'cu/bo-di.bin', etag: '\"9dd4e461268c8034f5c8564e155c67a6\"',   size: 5 },\n" +
            '];\n\n' +
            '// ── VIẾT LỜI GIẢI CỦA BẠN Ở ĐÂY ────────────────────────────────────────\n' +
            'function doiSoat(nguon, dich, moc) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            'function tongKet(ket) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            'function xoaNguonDuoc(ket) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'const ket = doiSoat(NGUON, DICH, MOC);\n' +
            "for (const [k, l] of ket) console.log(l + '\\t' + k);\n" +
            'console.log(JSON.stringify(tongKet(ket)));\n' +
            'console.log(xoaNguonDuoc(ket));\n',
          expectedOutput:
            'MP-DIFF\tanh/1.jpg\n' +
            'OK\tanh/2.jpg\n' +
            'ETAG\tanh/3.jpg\n' +
            'MISSING\tanh/4.jpg\n' +
            'OK\tanh/5.jpg\n' +
            'MOI_HON_MOC\tanh/6.jpg\n' +
            'EXTRA\tcu/bo-di.bin\n' +
            '{"MP-DIFF":1,"OK":2,"ETAG":1,"MISSING":1,"MOI_HON_MOC":1,"EXTRA":1}\n' +
            'CHUA — con 3 key phai xu ly: anh/3.jpg, anh/4.jpg, anh/6.jpg',
          sampleSolution:
            "const ghep = (o) => o.etag.includes('-');   // hậu tố -N ⇒ ghép từ nhiều phần\n\n" +
            'function doiSoat(nguon, dich, moc) {\n' +
            '  const bangDich = new Map(dich.map((o) => [o.key, o]));\n' +
            '  const ket = [];\n' +
            '  for (const s of nguon) {\n' +
            '    const d = bangDich.get(s.key);\n' +
            "    if (!d) { ket.push([s.key, s.doi > moc ? 'MOI_HON_MOC' : 'MISSING']); continue; }\n" +
            "    if (d.etag === s.etag) { ket.push([s.key, 'OK']); continue; }\n" +
            '    // Khác thuật toán ETag KHÔNG suy ra khác byte — nhưng chỉ khi kích thước khớp.\n' +
            '    if (ghep(s) !== ghep(d) && s.size === d.size) {\n' +
            "      ket.push([s.key, 'MP-DIFF']);\n" +
            '    } else {\n' +
            "      ket.push([s.key, 'ETAG']);\n" +
            '    }\n' +
            '  }\n' +
            '  const bangNguon = new Set(nguon.map((o) => o.key));\n' +
            "  for (const d of dich) if (!bangNguon.has(d.key)) ket.push([d.key, 'EXTRA']);\n" +
            '  ket.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));\n' +
            '  return ket;\n' +
            '}\n\n' +
            'function tongKet(ket) {\n' +
            '  const dem = {};\n' +
            '  for (const [, loai] of ket) dem[loai] = (dem[loai] ?? 0) + 1;\n' +
            '  return dem;\n' +
            '}\n\n' +
            'function xoaNguonDuoc(ket) {\n' +
            "  const chan = ket.filter(([, l]) => l === 'MISSING' || l === 'ETAG' || l === 'MOI_HON_MOC');\n" +
            '  return chan.length === 0\n' +
            "    ? 'DUOC — moi key deu khop hoac chi khac cach ghep'\n" +
            "    : 'CHUA — con ' + chan.length + ' key phai xu ly: ' + chan.map(([k]) => k).join(', ');\n" +
            '}\n',
        }),
      ],
    },
  ],
};
