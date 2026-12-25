/**
 * Prisma ORM — Progress Test 3 (chương s09–s12).
 *
 * Đề tự soạn, bám sát `content/courses/prisma-orm/s09-hieu-nang` … `s12-chan-doan`.
 * 30 câu trắc nghiệm + 2 câu lập trình làm ngay trong phòng thi.
 *
 * ⚠️ MỌI log truy vấn, mọi mã lỗi, mọi giá trị trả về và mọi thông báo trong đề
 * này đều được ĐO THẬT trong một dự án Prisma nháp NGOÀI kho api-backend:
 *
 *     prisma 6.19.3 · @prisma/client 6.19.3 · Node v22.21.0 · darwin-arm64
 *     PostgreSQL 16.14 (Debian) trong Docker, container riêng, cổng riêng
 *
 * Lược đồ của kho api-backend KHÔNG bị đụng tới: không `migrate`, không
 * `db push`, không `generate` nào trỏ vào `prisma/schema.prisma` của kho này.
 *
 * ────────────────────────────────────────────────────────────────────────────
 * ⚠️ SÁU CHỖ MÁY KHÁC GIÁO TRÌNH (đo 10/09/2026 trên 6.19.3) — ĐỀ THEO MÁY
 * ────────────────────────────────────────────────────────────────────────────
 *
 * 1. `$executeRaw` trên một câu `SELECT` KHÔNG trả về 0. Bẫy ở bài 10.1 nói nó
 *    "đưa cho bạn số 0 — vì SELECT không tác động hàng nào". Đo thật với bảng
 *    có 2 hàng: `await p.$executeRaw\`SELECT id FROM "Post"\`` trả về **2**.
 *    PostgreSQL đặt số hàng vào command tag của cả `SELECT`, và Prisma báo lại
 *    đúng con số đó. Cái bẫy vẫn còn thật — bạn nhận một CON SỐ chứ không phải
 *    các hàng — nhưng con số ấy không phải 0. Câu 9.
 *
 * 2. `reltuples` trả về **-1** trên một bảng chưa từng `ANALYZE`. Bài 9.5 giới
 *    thiệu nó như một ước lượng có sẵn, "nhanh gấp 10.000 lần, lệch 0,06%". Đo
 *    thật: bảng mới ⇒ `-1`; chạy `ANALYZE "Post"` ⇒ `2` (đúng); chèn thêm 5
 *    hàng ⇒ vẫn `2` trong khi `count()` là `7`. Nghĩa là mẹo này có HAI kiểu
 *    hỏng, không phải một. Câu 7.
 *
 * 3. `PrismaClientInitializationError` KHÔNG mang mã lỗi. Bài 12.2 dựng cả một
 *    bảng quanh `P1000`/`P1001`/`P1003`. Đo thật ba ca (sai mật khẩu, sai cổng,
 *    thiếu database): lớp lỗi có thuộc tính `errorCode` nhưng nó là
 *    `undefined`, và `code` thì không tồn tại. Danh sách thuộc tính đầy đủ là
 *    `["stack","message","clientVersion","errorCode","retryable","name"]`. Chỉ
 *    có CÂU CHỮ phân biệt được ba ca. So với `PrismaClientKnownRequestError`,
 *    thứ có `code: 'P2025'` đàng hoàng. Câu 24.
 *    ⚠️ Đính chính 12/11/2026 (đo lại khi soạn video Ch12, bài 12.2 đã sửa
 *    theo): ĐÚNG với truy vấn đầu tiên (kết nối lười). Gọi rõ
 *    `await prisma.$connect()` thì `errorCode` CÓ P1000/P1001/P1003. Câu 24 nay
 *    ghi rõ "truy vấn đầu tiên, không gọi $connect()" và lời giải nêu cả hai.
 *
 * 4. `relationLoadStrategy` VẪN nằm sau cờ xem trước `relationJoins` trên
 *    6.19.3 — không bật thì `PrismaClientValidationError: Unknown argument
 *    \`relationLoadStrategy\``. `$metrics` cũng thế: `\`metrics\` preview
 *    feature must be enabled in order to access metrics API`. Bài 9.2 và 12.4
 *    có nhắc tới cờ, nhưng đề nêu lại vì đây là chỗ người ta chép mã rồi ngạc
 *    nhiên. Câu 1 và câu 29.
 *
 * 5. Truy vấn thô hỏng thì về dưới dạng `PrismaClientKnownRequestError` mã
 *    **P2010**, còn SQLSTATE của PostgreSQL (`42P01`) nằm bên trong câu chữ:
 *    `Raw query failed. Code: \`42P01\`. Message: \`relation "post" does not
 *    exist\``. Hai tầng mã, và tầng ngoài giống nhau cho mọi lỗi SQL thô.
 *
 * 6. Một BÍ DANH không đặt trong ngoặc kép bị PostgreSQL gập về chữ thường, nên
 *    khoá trong object JavaScript trả về là `viewcount` chứ không phải
 *    `viewCount`. Bài 10.2 nói điều này về định danh; đo thật thì nó áp cả cho
 *    khoá của kết quả. Câu 10.
 *
 * ────────────────────────────────────────────────────────────────────────────
 * Cân vị trí đáp án (đếm bằng lệnh dưới đây):
 *     { '0': 8, '1': 8, '2': 8, '3': 7 }   → A 8 · B 8 · C 8 · D 7
 *     (31 ô đáp án chứ không phải 30, vì một câu là dạng "chọn HAI")
 *
 *   node -e "import('./content/exams/PRISMA-ORM-PT3.mjs').then(m=>{const d={};m.default.exams[0].questions.filter(q=>!q.language).forEach(q=>q.correctIndexes.forEach(c=>d[c]=(d[c]||0)+1));console.log(d)})"
 * ────────────────────────────────────────────────────────────────────────────
 *
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/PRISMA-ORM-PT3.mjs --apply
 *
 * ⚠️ ĐÍNH CHÍNH 12/11/2026 (đối chiếu bài web Ch9–12 đã sửa theo chạy thật,
 *    Prisma 6.19.3 · PostgreSQL 16.14):
 *    • Câu `migrate diff`: cờ `--to-database-url` KHÔNG tồn tại ở 6.19.3
 *      ("unknown or unexpected option") ⇒ `--to-url`; dạng `--from-migrations`
 *      bắt buộc `--shadow-database-url` (thiếu ⇒ "You must pass the
 *      --shadow-database-url…", không tự tạo DB) — đo trên CSDL tạm: chỉ mục
 *      thêm tay ⇒ dạng 1 in CREATE INDEX, dạng 2 in DROP INDEX, `migrate
 *      status` vẫn "up to date". Phương án nhiễu về shadow viết lại cho sai rõ.
 *      Câu lập trình Q32: lệnh mẫu đổi sang `--to-url … --shadow-database-url`.
 *    • Câu `npm prune` (Ch11): viết lại — đo 11.2: prune GIỮ CLI (peerOptional
 *      của @prisma/client), "could not determine executable" là bịa.
 *    • Câu 502: phép kiểm phải CHỜ `$connect()` (đo 11.1: `new PrismaClient()`
 *      đứng một mình in "không lỗi" rồi thoát 1).
 *    • Câu 24 (InitializationError): ghi rõ "truy vấn đầu, kết nối lười";
 *      `$connect()` tường minh thì CÓ errorCode P1000/P1001/P1003 (bài 12.2).
 *    • Câu `$metrics`: thêm cảnh báo preview `metrics` DEPRECATED (bài 12.4).
 */
import { B, EX, code, c, RUBRIC_CODE, ptInstructions, mcq, codeQ } from './_lib/prisma-exam-kit.mjs';

export default {
  course: { slug: 'prisma-orm' },
  exams: [
    {
      kind: 'FE',
      code: 'PT3',
      source: 'SAMPLE',
      sortOrder: 3,
      title: B(
        'Progress Test 3 — Chapters 9–12 (performance, raw SQL, shipping, diagnosis)',
        'Kiểm tra tiến độ 3 — Chương 9–12 (hiệu năng, SQL thô, đưa lên production, chẩn đoán)',
      ),
      description: B(
        'The last third of the Prisma course: measuring before changing anything, N+1 in all its forms, indexes your queries can actually use, the escape hatches into raw SQL, getting an image that runs, and diagnosing an incident from the error codes. 30 multiple-choice questions plus 2 coding questions you write here in the exam room. Every log line, error object and return value came from running the command against PostgreSQL 16.14 with Prisma 6.19.3.',
        'Một phần ba cuối của khoá Prisma: đo trước khi sửa, N+1 ở đủ mọi dạng, những chỉ mục truy vấn của bạn thật sự dùng được, các cửa thoát hiểm sang SQL thô, dựng được một ảnh chạy nổi, và chẩn đoán một sự cố từ mã lỗi. 30 câu trắc nghiệm và 2 câu lập trình viết ngay trong phòng thi. Mọi dòng log, mọi đối tượng lỗi và mọi giá trị trả về đều lấy từ việc chạy thật trên PostgreSQL 16.14 với Prisma 6.19.3.',
      ),
      durationMinutes: 75,
      totalPoints: 10,
      passMark: 4,
      shuffleQuestions: false,
      shuffleOptions: false,
      isPublished: true,
      instructions: ptInstructions(3, '9–12'),
      questions: [
        // ── Chương 9 — Hiệu năng ────────────────────────────────────────
        mcq({
          prompt: B(
            'A team copies a <code>relationLoadStrategy</code> example from the chapter into a codebase whose generator block has no <code>previewFeatures</code>. On Prisma 6.19.3 this happens:' + code(
              "await prisma.post.findMany({ include: { author: true }, relationLoadStrategy: 'join' });",
            ) + code(
              'PrismaClientValidationError: Unknown argument `relationLoadStrategy`.\n' +
              'Available options are marked with ?.',
            ) + 'What is going on, and how should the strategy be chosen once it works?',
            'Một nhóm chép ví dụ <code>relationLoadStrategy</code> từ giáo trình vào một kho mã có khối generator không khai <code>previewFeatures</code> nào. Trên Prisma 6.19.3 thì thế này:' + code(
              "await prisma.post.findMany({ include: { author: true }, relationLoadStrategy: 'join' });",
            ) + code(
              'PrismaClientValidationError: Unknown argument `relationLoadStrategy`.\n' +
              'Available options are marked with ?.',
            ) + 'Chuyện gì đang xảy ra, và khi nó chạy được rồi thì nên chọn chiến lược thế nào?',
          ),
          options: [
            B(
              'The argument only exists on <code>findUnique</code> and <code>findFirst</code>; on <code>findMany</code>, Prisma infers the loading strategy from the <code>include</code> shape and blocks per-query overrides',
              'Tham số đó chỉ tồn tại trên <code>findUnique</code> và <code>findFirst</code>; với <code>findMany</code>, Prisma tự suy chiến lược nạp từ hình dạng <code>include</code> và chặn ghi đè theo từng truy vấn',
            ),
            B(
              'The feature was removed in Prisma 6; the supported replacement is a raw <code>LATERAL</code> join via <code>$queryRaw</code>, so the example is using a deprecated Prisma 5 option',
              'Tính năng này đã bị gỡ ở Prisma 6; cách thay thế chính thức là viết phép nối <code>LATERAL</code> thô qua <code>$queryRaw</code>, nên ví dụ kia đang dùng một tuỳ chọn cũ của Prisma 5',
            ),
            B(
              'The strategy can only be configured once on the <code>datasource</code> block in <code>schema.prisma</code>; passing it on an individual query is what triggers the validation error',
              'Chiến lược chỉ đặt được một lần trong khối <code>datasource</code> của <code>schema.prisma</code>; truyền nó trực tiếp vào từng truy vấn riêng lẻ mới là thứ gây ra lỗi validation kia',
            ),
            B(
              'Enable <code>previewFeatures = ["relationJoins"]</code> and regenerate, then measure per query — <code>join</code> cuts round trips but hurts on wide parent rows or deep nesting',
              'Bật <code>previewFeatures = ["relationJoins"]</code> rồi generate lại và đo từng truy vấn — <code>join</code> giảm lượt đi về nhưng chậm khi hàng cha rộng hoặc lồng sâu',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Measured on 6.19.3: without the preview flag the argument is not in the generated types at all, so it is a validation error rather than a silent no-op — which is the good outcome. The part worth internalising is what happens after you enable it. <code>join</code> collapses several statements into one <code>LATERAL</code> query, so it wins wherever a round trip is expensive; but a lateral join REPEATS the parent row for every child, so forty posts with a 6 KB body and five comments each send that body five times. Measured on this shape, <code>query</code> took 48 ms and <code>join</code> took 213 ms — the opposite of the narrow case, where <code>join</code> won 19 ms to 31 ms. There is a global default and setting it is the mistake: the right answer differs per query, and the only way to know is to run both against real data.',
            'Đo trên 6.19.3: không bật cờ xem trước thì tham số ấy hoàn toàn không có trong các kiểu sinh ra, nên nó là một lỗi validation chứ không phải một cú im lặng chẳng làm gì — và đó là kết cục tốt. Phần đáng thấm là chuyện xảy ra SAU khi bật. <code>join</code> gộp nhiều câu lệnh thành một truy vấn <code>LATERAL</code>, nên nó thắng ở đâu mà một lượt đi về là đắt; nhưng một phép nối lateral LẶP LẠI hàng cha cho từng hàng con, nên bốn mươi bài viết có thân bài 6 KB kèm năm bình luận mỗi bài sẽ gửi cái thân bài ấy năm lần. Đo trên đúng hình dạng đó, <code>query</code> mất 48 ms còn <code>join</code> mất 213 ms — ngược hẳn với ca hàng cha hẹp, nơi <code>join</code> thắng 19 ms so với 31 ms. Có một mặc định toàn cục, và đặt nó là sai lầm: câu trả lời đúng khác nhau theo từng truy vấn, và cách duy nhất để biết là chạy cả hai trên dữ liệu thật.',
          ),
        }),

        mcq({
          prompt: B(
            '<code>posts</code> holds 40 posts, and <code>demBinhLuan(id)</code> runs <code>prisma.comment.count({ where: { postId: id } })</code>. Both snippets return the same data. Which statement is right?' + code(
              '// A — sequential\n' +
              'for (const b of posts) b.count = await demBinhLuan(b.id);\n\n' +
              '// B — concurrent\n' +
              'await Promise.all(posts.map(async (b) => { b.count = await demBinhLuan(b.id); }));',
            ),
            '<code>posts</code> chứa 40 bài viết, còn <code>demBinhLuan(id)</code> chạy <code>prisma.comment.count({ where: { postId: id } })</code>. Cả hai đoạn mã trả về cùng dữ liệu. Phát biểu nào ĐÚNG?' + code(
              '// A — tuần tự\n' +
              'for (const b of posts) b.count = await demBinhLuan(b.id);\n\n' +
              '// B — song song\n' +
              'await Promise.all(posts.map(async (b) => { b.count = await demBinhLuan(b.id); }));',
            ),
          ),
          options: [
            B(
              'B is the fix: forty concurrent count queries finish in a fraction of the sequential time, and PostgreSQL handles forty parallel counts far better than a sequential loop',
              'B là cách vá: bốn mươi truy vấn đếm chạy song song xong nhanh hơn rất nhiều so với chạy tuần tự, và PostgreSQL xử lý bốn mươi lệnh đếm song song tốt hơn một vòng lặp tuần tự',
            ),
            B(
              'B is not a fix: it still fires 40 queries, saturating the pool up to <code>connection_limit</code> and queuing other requests under load — fix both with <code>_count</code> on the parent query',
              'B không vá được: vẫn bắn 40 truy vấn, chiếm kín pool tới trần <code>connection_limit</code> và bắt phần còn lại xếp hàng khi có tải — vá cả hai bằng <code>_count</code> ở truy vấn cha',
            ),
            B(
              'They have the same database and pool cost; the only real difference is that A preserves the array order of <code>posts</code> while B mutates elements out of order',
              'Hai cách tốn cùng chi phí cơ sở dữ liệu và pool; khác biệt duy nhất là A giữ đúng thứ tự mảng <code>posts</code> còn B ghi đè phần tử lệch thứ tự',
            ),
            B(
              'Only A is an N+1 problem; Prisma detects identical queries launched inside a single <code>Promise.all</code> tick and automatically batches them into one <code>IN</code> query',
              'Chỉ A là lỗi N+1; Prisma nhận ra các truy vấn giống hệt nhau được gọi trong cùng một nhịp <code>Promise.all</code> rồi tự gộp thành một truy vấn <code>IN</code> duy nhất',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Both are the same N+1; <code>Promise.all</code> only changes how it feels. Forty sequential 14 ms queries take 560 ms and look obviously wrong. Forty concurrent ones finish much faster in isolation and look fine — while saturating the connection pool up to <code>connection_limit</code> (defaulting to roughly <code>num_cpus * 2 + 1</code>) and queuing the remaining queries behind them, so under fifty concurrent users the pool backs up and starts throwing <code>P2024</code> timeouts. That is why the metric is QUERIES PER REQUEST and not milliseconds: latency hides the problem and load exposes it, and the two measurements disagree exactly when it matters. Prisma batches relations it loads through an <code>include</code> (and automatic batching applies to <code>findUnique</code>, not <code>count</code>), so nothing collapses these forty calls. This is form 2 of four; form 4 is the nastiest, because the service method and the caller are both reasonable in isolation and the N+1 exists only in the combination — which is the argument for a query-count assertion in a test rather than a code review rule.',
            'Cả hai đều là cùng một N+1; <code>Promise.all</code> chỉ đổi cảm giác. Bốn mươi truy vấn tuần tự 14 ms mất 560 ms và trông sai rành rành. Bốn mươi truy vấn chạy song song xong nhanh hơn nhiều khi đo một mình và trông có vẻ ổn — nhưng lại chiếm kín connection pool tới trần <code>connection_limit</code> (mặc định khoảng <code>số_nhân * 2 + 1</code>) và đẩy số truy vấn còn lại vào hàng đợi, nên khi có năm mươi người dùng đồng thời thì pool bị nghẽn và bắt đầu ném lỗi hết giờ <code>P2024</code>. Đó là lý do thước đo là SỐ TRUY VẤN MỖI REQUEST chứ không phải mili giây: độ trễ giấu vấn đề đi còn tải làm nó lộ ra, và hai phép đo bất đồng đúng vào lúc điều đó quan trọng. Prisma gộp lô cho những quan hệ nó nạp qua <code>include</code> (và cơ chế tự gộp chỉ áp cho <code>findUnique</code>, không áp cho <code>count</code>), nên chẳng có gì gộp bốn mươi lời gọi này lại. Đây là dạng 2 trong bốn dạng; dạng 4 mới hiểm nhất, vì phương thức service và chỗ gọi nó đều hợp lý khi nhìn riêng, và cái N+1 chỉ tồn tại trong sự kết hợp — đó chính là lý lẽ cho một phép khẳng định số-truy-vấn trong test thay vì một luật review mã.',
          ),
        }),

        mcq({
          prompt: B(
            'A page renders twenty user cards. The query log shows four statements, all batched correctly:' + code(
              'SELECT ... FROM "users"    LIMIT $1                        -- 20 users\n' +
              'SELECT ... FROM "posts"    WHERE "author_id" IN ($1…$20)   -- 200 posts\n' +
              'SELECT ... FROM "comments" WHERE "post_id"  IN ($1…$200)   -- 4,182 comments\n' +
              'SELECT ... FROM "users"    WHERE "id"       IN ($1…$1204)  -- 1,204 authors\n\n' +
              '4 queries · 1,284 ms · 5,606 rows transferred',
            ) + 'What is the diagnosis?',
            'Một trang hiển thị hai mươi thẻ người dùng. Log truy vấn cho thấy bốn câu lệnh, đều gộp lô đúng cách:' + code(
              'SELECT ... FROM "users"    LIMIT $1                        -- 20 người dùng\n' +
              'SELECT ... FROM "posts"    WHERE "author_id" IN ($1…$20)   -- 200 bài viết\n' +
              'SELECT ... FROM "comments" WHERE "post_id"  IN ($1…$200)   -- 4.182 bình luận\n' +
              'SELECT ... FROM "users"    WHERE "id"       IN ($1…$1204)  -- 1.204 tác giả\n\n' +
              '4 truy vấn · 1.284 ms · 5.606 hàng được chuyển',
            ) + 'Chẩn đoán là gì?',
          ),
          options: [
            B(
              'It IS a disguised N+1: the fourth statement queries <code>users</code> again, meaning the relation loader looped back onto itself and you need to drop the nested <code>author</code> include to break the cycle',
              'Đây LÀ một N+1 nguỵ trang: câu lệnh thứ tư lại truy vấn bảng <code>users</code>, nghĩa là bộ nạp quan hệ đã vòng ngược về chính nó và bạn cần bỏ include <code>author</code> lồng bên trong để cắt vòng lặp',
            ),
            B(
              'The <code>IN</code> list is the bottleneck: 1,204 bind parameters exceed what PostgreSQL can plan cheaply, so chunking the ids into batches of 100 and running separate queries fixes the latency',
              'Danh sách <code>IN</code> là nút thắt: 1.204 tham số ràng buộc vượt quá ngưỡng PostgreSQL lập kế hoạch rẻ, nên chia nhỏ id thành từng lô 100 rồi chạy tách truy vấn sẽ giải quyết độ trễ',
            ),
            B(
              'Four batched queries is already optimal for this nesting depth; 1,284 ms only indicates a missing index on <code>posts.author_id</code> or <code>comments.post_id</code>, not an over-fetching problem',
              'Bốn truy vấn gộp lô đã là tối ưu cho độ sâu lồng này; 1.284 ms chỉ cho thấy thiếu chỉ mục trên <code>posts.author_id</code> hoặc <code>comments.post_id</code> chứ không phải lỗi nạp thừa dữ liệu',
            ),
            B(
              'Not an N+1 — batching worked, yet nested includes multiplied the rows transferred; ask for LESS (<code>select</code> card fields, <code>take: 3</code> on posts, <code>_count</code> for comments)',
              'Không phải N+1 — gộp lô chạy đúng, nhưng lồng quan hệ nhân vọt số hàng chuyển về; hãy xin ÍT ĐI (<code>select</code> cột cần, <code>take: 3</code> bài, <code>_count</code> bình luận)',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Prisma batched perfectly — one statement per relation level, each with an <code>IN</code> — and the page is still slow, because twenty users became two hundred posts became four thousand comments became twelve hundred authors. The query count says nothing about this, which is why ROWS TRANSFERRED is the third number to watch alongside queries-per-request and total query time. The rewrite is to fetch what twenty cards render: <code>select</code> the three or four columns the card shows, <code>take: 3</code> on the posts, <code>_count</code> for the comments instead of the comment rows. Measured on the same data that is 2 queries, 24 ms, 80 rows. Note also what a bigger <code>IN</code> list is NOT: a planner problem at this size. It becomes one past a few hundred ids only in the sense that a temporary table or a join is then cheaper, and PostgreSQL\'s hard cap is 65,535 bind parameters.',
            'Prisma đã gộp lô hoàn hảo — mỗi tầng quan hệ một câu lệnh, mỗi câu một mệnh đề <code>IN</code> — mà trang vẫn chậm, vì hai mươi người dùng thành hai trăm bài viết thành bốn nghìn bình luận thành một nghìn hai trăm tác giả. Số truy vấn chẳng nói gì về chuyện đó, và vì thế SỐ HÀNG ĐƯỢC CHUYỂN là con số thứ ba cần theo dõi bên cạnh số-truy-vấn-mỗi-request và tổng thời gian truy vấn. Bản viết lại là nạp đúng thứ hai mươi cái thẻ hiển thị: <code>select</code> ba bốn cột mà thẻ hiện, <code>take: 3</code> cho bài viết, <code>_count</code> cho bình luận thay vì các hàng bình luận. Đo trên cùng dữ liệu thì còn 2 truy vấn, 24 ms, 80 hàng. Cũng để ý một danh sách <code>IN</code> to hơn thì KHÔNG phải là: một vấn đề của bộ lập kế hoạch ở cỡ này. Nó chỉ thành vấn đề khi vượt vài trăm id, theo nghĩa lúc ấy một bảng tạm hay một phép nối sẽ rẻ hơn, còn trần cứng của PostgreSQL là 65.535 tham số ràng buộc.',
          ),
        }),

        mcq({
          prompt: B(
            'Two indexes over the same two columns were measured against three queries:' + code(
              'CREATE INDEX "idx_ab" ON "posts" ("author_id", "published_at");\n' +
              'CREATE INDEX "idx_ba" ON "posts" ("published_at", "author_id");',
            ) + code(
              "A  WHERE author_id = 42 ORDER BY published_at DESC   idx_ab: Index Scan 0.09 ms   idx_ba: Seq Scan 184 ms\n" +
              "B  WHERE published_at > '2026-08-01'                 idx_ab: Seq Scan  191 ms    idx_ba: Index Scan 2.1 ms\n" +
              'C  WHERE author_id = 42                              idx_ab: Index Scan 0.06 ms   idx_ba: Seq Scan 188 ms',
            ) + 'Which rule explains all three rows?',
            'Hai chỉ mục trên cùng hai cột được đo với ba truy vấn:' + code(
              'CREATE INDEX "idx_ab" ON "posts" ("author_id", "published_at");\n' +
              'CREATE INDEX "idx_ba" ON "posts" ("published_at", "author_id");',
            ) + code(
              "A  WHERE author_id = 42 ORDER BY published_at DESC   idx_ab: Index Scan 0,09 ms   idx_ba: Seq Scan 184 ms\n" +
              "B  WHERE published_at > '2026-08-01'                 idx_ab: Seq Scan  191 ms    idx_ba: Index Scan 2,1 ms\n" +
              'C  WHERE author_id = 42                              idx_ab: Index Scan 0,06 ms   idx_ba: Seq Scan 188 ms',
            ) + 'Luật nào giải thích được cả ba dòng?',
          ),
          options: [
            B(
              'PostgreSQL only uses a B-tree index whose column list matches the query\'s <code>WHERE</code> and <code>ORDER BY</code> clauses in full, which is why each query works on just one index',
              'PostgreSQL chỉ dùng chỉ mục B-tree có danh sách cột khớp trọn vẹn với cả mệnh đề <code>WHERE</code> và <code>ORDER BY</code> của truy vấn, nên mỗi truy vấn chỉ ăn đúng một chỉ mục',
            ),
            B(
              'Both indexes cover the same two columns identically; the Seq Scans happen only because table statistics are stale, and running <code>ANALYZE</code> makes all six cells fast',
              'Hai chỉ mục phủ cùng hai cột như nhau; các lần Seq Scan chỉ xảy ra vì thống kê bảng đã cũ, và chạy <code>ANALYZE</code> sẽ làm cả sáu ô đều chạy nhanh bằng chỉ mục',
            ),
            B(
              'A composite index supports direct seeks on its PREFIXES — <code>(a, b)</code> seeks <code>a</code> and <code>(a, b)</code>, not <code>b</code> alone — so put equality columns first and range or sort columns last',
              'Chỉ mục phức hợp cho phép nhảy trực tiếp theo các TIỀN TỐ — <code>(a, b)</code> nhảy được trên <code>a</code> và <code>(a, b)</code> chứ không nhảy thẳng trên riêng <code>b</code> — nên đặt cột bằng trước, cột khoảng hay sắp xếp sau cùng',
            ),
            B(
              'Sort direction decides the plan: <code>idx_ab</code> serves query A only because <code>ORDER BY … DESC</code> aligns with descending leaf order, and declaring both indexes <code>DESC</code> makes them interchangeable',
              'Chiều sắp xếp quyết định kế hoạch: <code>idx_ab</code> chạy với truy vấn A chỉ vì <code>ORDER BY … DESC</code> khớp thứ tự lá giảm dần, và khai cả hai chỉ mục <code>DESC</code> thì chúng thay thế cho nhau được',
            ),
          ],
          correct: 2,
          explanation: EX(
            'The prefix rule is the heart of composite index design. <code>(author_id, published_at)</code> is sorted by author first, so seeking to author 42 lands on a contiguous block already ordered by <code>published_at</code> — serving both the filter and the sort with no <code>Sort</code> node. <code>(published_at, author_id)</code> cannot seek directly to an author because the leading column is unconstrained (PostgreSQL could only scan across the index or rely on skip scan in PG 18+ when the leading column has very few distinct values, which timestamps do not). Row C shows the prefix payoff: one well-ordered composite index often replaces separate single-column indexes on its leading column. Two refinements: put equality columns first (most selective first) and the range or sort column last, because once a range appears, later columns can only filter, not seek. And while PostgreSQL can scan a B-tree backwards, mixed directions like <code>ORDER BY a ASC, b DESC</code> require matching directions in the index — <code>@@index([authorId, publishedAt(sort: Desc)])</code> in Prisma.',
            'Luật tiền tố là cốt lõi của thiết kế chỉ mục phức hợp. <code>(author_id, published_at)</code> được sắp theo tác giả trước, nên nhảy tới tác giả 42 là rơi ngay vào một khối liền mạch đã sắp theo <code>published_at</code> — phục vụ cả bộ lọc lẫn phép sắp mà không cần nút <code>Sort</code>. <code>(published_at, author_id)</code> không thể nhảy thẳng tới một tác giả vì cột dẫn đầu không bị ràng buộc (PostgreSQL cùng lắm chỉ có thể quét toàn chỉ mục, hoặc dùng skip scan từ PG 18+ khi cột dẫn đầu có rất ít giá trị phân biệt, điều không đúng với mốc thời gian). Dòng C cho thấy lợi ích của tiền tố: một chỉ mục phức hợp xếp đúng thứ tự thường thay thế được chỉ mục một cột trên cột dẫn đầu. Hai điểm tinh chỉnh: đặt cột so sánh bằng lên trước (lọc mạnh hơn trước) và cột khoảng hay sắp xếp sau cùng, vì một khi xuất hiện khoảng thì các cột sau chỉ lọc chứ không nhảy được. Và tuy PostgreSQL đọc ngược B-tree được, chiều trộn lẫn như <code>ORDER BY a ASC, b DESC</code> cần khai đúng chiều trong chỉ mục — <code>@@index([authorId, publishedAt(sort: Desc)])</code> trong Prisma.',
          ),
        }),

        mcq({
          prompt: B(
            'A hot list page selects three columns over a table that already has an index on <code>(author_id, published, published_at)</code>. Two plans were captured, before and after one index change:' + code(
              'await prisma.post.findMany({\n' +
              '  where:  { authorId: 42, published: true },\n' +
              '  select: { id: true, title: true, publishedAt: true },\n' +
              '  take:   20,\n' +
              '});',
            ) + code(
              'before:  Index Scan using posts_tac_gia_dang on posts (rows=20)\n' +
              '           Buffers: shared hit=24\n\n' +
              'after:   Index Only Scan using posts_bang_liet_ke on posts (rows=20)\n' +
              '           Heap Fetches: 0\n' +
              '           Buffers: shared hit=4',
            ) + 'What changed, and what does it cost?',
            'Một trang danh sách chạy nhiều chọn ba cột trên bảng vốn đã có chỉ mục trên <code>(author_id, published, published_at)</code>. Hai kế hoạch được ghi lại, trước và sau đúng một thay đổi chỉ mục:' + code(
              'await prisma.post.findMany({\n' +
              '  where:  { authorId: 42, published: true },\n' +
              '  select: { id: true, title: true, publishedAt: true },\n' +
              '  take:   20,\n' +
              '});',
            ) + code(
              'trước:  Index Scan using posts_tac_gia_dang on posts (rows=20)\n' +
              '          Buffers: shared hit=24\n\n' +
              'sau:    Index Only Scan using posts_bang_liet_ke on posts (rows=20)\n' +
              '          Heap Fetches: 0\n' +
              '          Buffers: shared hit=4',
            ) + 'Cái gì đã đổi, và nó tốn gì?',
          ),
          options: [
            B(
              'The <code>select</code> was narrowed to three scalar columns so PostgreSQL reads fewer bytes per row from the heap; the index definition stayed identical and write overhead did not change',
              'Phần <code>select</code> đã được thu gọn xuống ba cột vô hướng nên PostgreSQL đọc ít byte hơn mỗi hàng từ heap; định nghĩa chỉ mục giữ nguyên và chi phí ghi không hề thay đổi',
            ),
            B(
              'Running <code>VACUUM</code> refreshed the visibility map, which alone converted the existing <code>Index Scan</code> into an <code>Index Only Scan</code> with <code>Heap Fetches: 0</code> without touching the index',
              'Chạy <code>VACUUM</code> làm mới bản đồ hiển thị, và riêng việc đó đã biến <code>Index Scan</code> cũ thành <code>Index Only Scan</code> với <code>Heap Fetches: 0</code> mà không cần sửa chỉ mục',
            ),
            B(
              '<code>INCLUDE ("id", "title")</code> was added so the index covers all needed columns without heap reads — at the cost of a bigger index, slower writes, and a fresh visibility map',
              'Thêm <code>INCLUDE ("id", "title")</code> giúp chỉ mục phủ đủ mọi cột cần thiết mà không đọc heap — đổi lại chỉ mục lớn hơn, ghi chậm hơn và cần bản đồ hiển thị mới',
            ),
            B(
              'Rebuilding the index with <code>REINDEX INDEX CONCURRENTLY</code> removed dead leaf entries and bloat, allowing PostgreSQL to skip heap lookups and switch from <code>Index Scan</code> to <code>Index Only Scan</code>',
              'Dựng lại chỉ mục bằng <code>REINDEX INDEX CONCURRENTLY</code> đã dọn các mục lá chết và phần phình, cho phép PostgreSQL bỏ qua tra cứu heap và chuyển từ <code>Index Scan</code> sang <code>Index Only Scan</code>',
            ),
          ],
          correct: 2,
          explanation: EX(
            'An ordinary <code>Index Scan</code> on <code>(author_id, published, published_at)</code> finds twenty matching entries and then reads twenty table rows to fetch <code>id</code> and <code>title</code> — that is the 24 buffers. Adding <code>INCLUDE ("id", "title")</code> (with <code>author_id</code>, <code>published</code>, and <code>published_at</code> already in the key, or with <code>WHERE published = true</code> in a partial index) stores the remaining columns in the index leaf pages WITHOUT making them part of the search key, so the index answers the entire query without touching the heap. <code>Heap Fetches: 0</code> proves it. Two honest caveats: the index is bigger and every write maintains it, so reserve this for genuinely hot queries; and <code>Heap Fetches</code> creeps above zero on a heavily written table when autovacuum falls behind and the visibility map goes stale, quietly degrading the plan back toward the "before" cost.',
            'Một <code>Index Scan</code> thường trên <code>(author_id, published, published_at)</code> tìm hai mươi mục khớp rồi đọc thêm hai mươi hàng của bảng để lấy <code>id</code> và <code>title</code> — đó chính là 24 buffer. Thêm <code>INCLUDE ("id", "title")</code> (khi <code>author_id</code>, <code>published</code>, <code>published_at</code> đã nằm trong khoá, hoặc khi dùng chỉ mục một phần <code>WHERE published = true</code>) lưu các cột còn lại trong trang lá chỉ mục MÀ KHÔNG đưa chúng vào khoá tìm kiếm, nên chỉ mục trả lời trọn truy vấn mà không đụng tới heap. <code>Heap Fetches: 0</code> chứng minh điều đó. Hai điểm cần nhớ: chỉ mục to hơn và mọi phép ghi đều phải cập nhật nó, nên chỉ dành cho truy vấn thật sự nóng; và <code>Heap Fetches</code> sẽ tăng lên trên bảng ghi nhiều khi autovacuum theo không kịp làm bản đồ hiển thị cũ đi, khiến kế hoạch âm thầm tụt về chi phí như lúc trước.',
          ),
        }),

        mcq({
          prompt: B(
            'This query is run against production:' + code(
              'SELECT s.relname, s.indexrelname, s.idx_scan, pg_size_pretty(pg_relation_size(s.indexrelid))\n' +
              'FROM pg_stat_user_indexes s JOIN pg_index i ON i.indexrelid = s.indexrelid\n' +
              'WHERE s.idx_scan < 50 AND NOT i.indisunique AND NOT i.indisprimary\n' +
              'ORDER BY pg_relation_size(s.indexrelid) DESC;',
            ) + code(
              ' posts         | posts_views_idx         |  0 | 84 MB\n' +
              ' comments      | comments_created_at_idx |  3 | 41 MB',
            ) + 'What should you check before acting, and why does an unused index matter?',
            'Truy vấn sau được chạy trên production:' + code(
              'SELECT s.relname, s.indexrelname, s.idx_scan, pg_size_pretty(pg_relation_size(s.indexrelid))\n' +
              'FROM pg_stat_user_indexes s JOIN pg_index i ON i.indexrelid = s.indexrelid\n' +
              'WHERE s.idx_scan < 50 AND NOT i.indisunique AND NOT i.indisprimary\n' +
              'ORDER BY pg_relation_size(s.indexrelid) DESC;',
            ) + code(
              ' posts         | posts_views_idx         |  0 | 84 MB\n' +
              ' comments      | comments_created_at_idx |  3 | 41 MB',
            ) + 'Cần kiểm gì trước khi hành động, và một chỉ mục không ai dùng thì có gì đáng nói?',
          ),
          options: [
            B(
              'Check <code>stats_reset</code> first — zero over two hours means nothing, over two months is telling. Unused indexes waste disk and write throughput; drop with <code>DROP INDEX CONCURRENTLY</code> as the sole statement in a migration',
              'Kiểm <code>stats_reset</code> trước — số không sau hai giờ chưa nói lên gì, sau hai tháng mới đáng tin. Chỉ mục thừa tốn đĩa và tốc độ ghi; hãy xoá bằng <code>DROP INDEX CONCURRENTLY</code> làm câu lệnh duy nhất trong một migration',
            ),
            B(
              'Check whether the indexed columns are nullable — PostgreSQL skips NULL rows in B-tree indexes, so a near-zero <code>idx_scan</code> on a mostly-NULL column is expected and the index should stay in place',
              'Kiểm xem các cột đánh chỉ mục có cho phép null không — PostgreSQL bỏ qua hàng NULL trong chỉ mục B-tree, nên <code>idx_scan</code> gần bằng không trên cột nhiều NULL là bình thường và nên giữ lại',
            ),
            B(
              'Nothing to check: any non-unique index with zero scans is dead weight, and the safest fix is running plain <code>DROP INDEX</code> straight in <code>psql</code> so the write path stops paying maintenance overhead immediately',
              'Chẳng cần kiểm gì: mọi chỉ mục không unique có số lần quét bằng không đều là gánh nặng chết, và cách vá nhanh gọn là chạy thẳng <code>DROP INDEX</code> trong <code>psql</code> để đường ghi ngừng trả phí duy trì ngay lập tức',
            ),
            B(
              'Check whether unique and primary indexes were accidentally included — this query missed them, and a unique index with zero scans is the real bug because it means the uniqueness constraint is never enforced',
              'Kiểm xem truy vấn có vô tình giữ lại chỉ mục unique và khoá chính không — câu này quên lọc chúng, và chỉ mục unique có số lần quét bằng không mới là lỗi thật vì nó nghĩa là ràng buộc duy nhất chưa từng được ép',
            ),
          ],
          correct: 0,
          explanation: EX(
            'The counter is cumulative since the last statistics reset, so the first question is how long it has been counting — <code>SELECT stats_reset FROM pg_stat_database WHERE datname = current_database()</code> (and whether any monthly or quarterly report relies on the index). Everything else follows. An index is not free: every insert and update maintains it, it occupies disk and shared buffers, and it gives the planner one more candidate to weigh on every query — eighty-four megabytes that no query ever touches is pure loss. Note what the query deliberately excludes: unique and primary indexes exist to enforce constraints, not just serve reads, so a unique index with zero scans is still doing its job. And drop it in a migration — specifically using <code>DROP INDEX CONCURRENTLY</code> as the ONLY statement in that migration file, because PostgreSQL wraps multi-statement migration files in an implicit transaction and rejects <code>CONCURRENTLY</code> inside one. Dropping by hand on production leaves drift that <code>migrate diff</code> will flag and gives fresh environments a different query plan.',
            'Bộ đếm này tích luỹ kể từ lần reset thống kê gần nhất, nên câu hỏi đầu tiên là nó đã đếm được bao lâu rồi — <code>SELECT stats_reset FROM pg_stat_database WHERE datname = current_database()</code> (và kiểm xem có báo cáo định kỳ theo tháng hay quý nào dùng chỉ mục đó không). Mọi thứ khác theo sau đó. Một chỉ mục không hề miễn phí: mọi lần insert và update đều phải duy trì nó, nó chiếm đĩa và bộ đệm, đồng thời bắt bộ lập kế hoạch cân nhắc thêm một ứng viên ở mỗi truy vấn — tám mươi tư megabyte chưa truy vấn nào đụng tới là lỗ ròng. Để ý thứ truy vấn cố tình loại ra: chỉ mục unique và khoá chính tồn tại để ép ràng buộc chứ không chỉ phục vụ đọc, nên một chỉ mục unique có số lần quét bằng không vẫn đang làm đúng việc của nó. Và hãy xoá trong một migration — cụ thể là đặt <code>DROP INDEX CONCURRENTLY</code> làm câu lệnh DUY NHẤT trong tệp migration đó, vì PostgreSQL bọc tệp nhiều câu lệnh trong một giao dịch ngầm và từ chối <code>CONCURRENTLY</code> bên trong giao dịch. Xoá bằng tay trên production sẽ tạo trôi dạt khiến <code>migrate diff</code> báo lỗi và làm môi trường dựng mới nhận kế hoạch truy vấn khác.',
          ),
        }),

        mcq({
          prompt: B(
            'A header shows a total row count, and <code>count()</code> takes 1.2 seconds. Someone replaces it with the planner\'s estimate. This was measured on Prisma 6.19.3 against a freshly created table:' + code(
              "SELECT reltuples::bigint::int AS est FROM pg_class WHERE oid = '\"Post\"'::regclass;",
            ) + code(
              'right after creating the table & inserting 2 rows  ->  est = -1  (count() = 2)\n' +
              'after ANALYZE "Post"                               ->  est =  2  (count() = 2)\n' +
              'after inserting 5 more rows                        ->  est =  2  (count() = 7)',
            ) + 'What are the two failure modes of this trick?',
            'Một thanh tiêu đề hiển thị tổng số hàng, và <code>count()</code> mất 1,2 giây. Ai đó thay nó bằng ước lượng của bộ lập kế hoạch. Đo thật trên Prisma 6.19.3 với một bảng vừa tạo:' + code(
              "SELECT reltuples::bigint::int AS est FROM pg_class WHERE oid = '\"Post\"'::regclass;",
            ) + code(
              'ngay sau khi tạo bảng và chèn 2 hàng   ->  est = -1     (count() = 2)\n' +
              'sau  ANALYZE "Post"                    ->  est =  2     (count() = 2)\n' +
              'sau  khi chèn thêm 5 hàng              ->  est =  2     (count() = 7)',
            ) + 'Mẹo này có hai kiểu hỏng nào?',
          ),
          options: [
            B(
              'It rounds every result to the nearest thousand, and it counts dead tuples alongside live ones — so the displayed total always reads noticeably high on any table with frequent updates',
              'Nó làm tròn mọi kết quả tới hàng nghìn, và nó đếm cả tuple chết lẫn tuple sống — nên con số hiển thị lúc nào cũng cao hơn rõ rệt trên bảng có nhiều cập nhật',
            ),
            B(
              'Reading <code>pg_class</code> requires PostgreSQL superuser rights in production, and the value is unusable on partitioned tables because PostgreSQL stores zero on the parent relation',
              'Đọc <code>pg_class</code> đòi quyền superuser của PostgreSQL trên production, và giá trị này vô dụng trên bảng phân mảnh vì PostgreSQL luôn lưu số không ở quan hệ cha',
            ),
            B(
              'It cannot accept a <code>WHERE</code> clause, so its only drawback is answering a whole-table question — the number itself stays current because PostgreSQL increments <code>reltuples</code> on every insert',
              'Nó không nhận mệnh đề <code>WHERE</code> nào, nên nhược điểm duy nhất là chỉ đếm cả bảng — còn bản thân con số thì luôn mới vì PostgreSQL tự cộng dồn <code>reltuples</code> ở mỗi lần chèn',
            ),
            B(
              'It returns <code>-1</code> until first analysed or vacuumed, then stays a snapshot refreshed only by <code>ANALYZE</code>, <code>VACUUM</code>, autovacuum, or DDL like <code>CREATE INDEX</code>',
              'Nó trả <code>-1</code> tới khi được phân tích hay vacuum lần đầu, rồi giữ nguyên như ảnh chụp chỉ đổi khi có <code>ANALYZE</code>, <code>VACUUM</code>, autovacuum hay <code>CREATE INDEX</code>',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Measured, and the lesson presents only the happy path. The <code>-1</code> is PostgreSQL saying "I have no idea" — it is the documented sentinel for a relation that has never been analysed or vacuumed, and a header rendering it says <em>-1 posts</em>. The staleness is the second half: after five inserts the estimate was still 2 while <code>count()</code> said 7, because <code>reltuples</code> is only updated by <code>ANALYZE</code>, <code>VACUUM</code>, autovacuum, and certain DDL commands such as <code>CREATE INDEX</code> — never on ordinary inserts or deletes. On a table with steady write traffic autovacuum keeps it within a fraction of a percent, which is why the trick is genuinely good there; after a bulk load you must run <code>ANALYZE</code> yourself. The judgement to carry: an exact <code>count()</code> with a <code>where</code> an index covers is cheap and correct, because it counts index entries; an exact count of a whole large table is always a full scan, and a human reading "1,247,891" cannot tell it from "about 1.2 million". And when the UI only needs "is there a next page", ask for <code>take: size + 1</code> and count nothing.',
            'Đo thật, và bài học chỉ trình bày đường vui. Con số <code>-1</code> là PostgreSQL nói "tôi chịu" — đó là giá trị đánh dấu được ghi trong tài liệu cho một quan hệ chưa từng được phân tích hay vacuum, và một thanh tiêu đề hiển thị nó sẽ ghi <em>-1 bài viết</em>. Chuyện cũ kỹ là nửa thứ hai: sau năm lần chèn, ước lượng vẫn là 2 trong khi <code>count()</code> nói 7, vì <code>reltuples</code> chỉ được cập nhật bởi <code>ANALYZE</code>, <code>VACUUM</code>, autovacuum và một số lệnh DDL như <code>CREATE INDEX</code> — không bao giờ cập nhật theo từng lệnh chèn hay xoá thường. Trên một bảng có lưu lượng ghi đều đặn thì autovacuum giữ nó lệch trong một phần nhỏ của một phần trăm, và đó là lý do mẹo này thật sự tốt ở đó; còn sau một lượt nạp hàng loạt thì bạn phải tự chạy <code>ANALYZE</code>. Phán đoán cần mang theo: một lời <code>count()</code> chính xác kèm một <code>where</code> có chỉ mục phủ thì rẻ và đúng, vì nó đếm các mục trong chỉ mục; còn đếm chính xác trọn một bảng lớn thì luôn là một lần quét toàn bộ, và một con người đọc "1.247.891" chẳng phân biệt nổi nó với "khoảng 1,2 triệu". Còn khi giao diện chỉ cần biết "có trang sau không" thì hãy xin <code>take: size + 1</code> và đừng đếm gì cả.',
          ),
        }),

        mcq({
          prompt: B(
            'Four slow queries are proposed for indexing. Which one WOULD an index fix?',
            'Bốn truy vấn chậm được đề xuất đánh chỉ mục. Cái nào chỉ mục CÓ vá được?',
          ),
          options: [
            B(
              '<code>where: { published: true }</code> on a table where 95% of rows are published — adding a B-tree index stops the planner from falling back to a full sequential scan',
              '<code>where: { published: true }</code> trên một bảng mà 95% số hàng đã đăng — thêm chỉ mục B-tree sẽ ngăn bộ lập kế hoạch rơi về quét tuần tự toàn bảng',
            ),
            B(
              '<code>skip: 200000, take: 20</code> on an ordered list — adding a descending composite index lets PostgreSQL jump straight past the first 200,000 rows in O(log n)',
              '<code>skip: 200000, take: 20</code> trên danh sách có sắp xếp — thêm chỉ mục phức hợp giảm dần giúp PostgreSQL nhảy thẳng qua 200.000 hàng đầu trong thời gian O(log n)',
            ),
            B(
              '<code>where: { authorId: 42, published: true }, orderBy: { publishedAt: \'desc\' }</code> on a table of over 400,000 rows showing <code>Seq Scan</code>, <code>Rows Removed by Filter: 411798</code>, and a <code>Sort</code> node',
              '<code>where: { authorId: 42, published: true }, orderBy: { publishedAt: \'desc\' }</code> trên bảng hơn 400.000 hàng có kế hoạch <code>Seq Scan</code>, <code>Rows Removed by Filter: 411798</code> và nút <code>Sort</code>',
            ),
            B(
              '<code>prisma.post.count()</code> with no filter on a 1.2M-row table — a covering index on the primary key turns it into an instant metadata lookup instead of a full scan',
              '<code>prisma.post.count()</code> không lọc gì trên bảng 1,2 triệu hàng — một chỉ mục phủ trên khoá chính biến nó thành tra cứu siêu dữ liệu tức thì thay vì quét toàn bảng',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Three of these are the queries no index can save, and recognising them saves you from adding indexes that cost writes and help nothing. A large <code>OFFSET</code> uses the index perfectly and still walks and discards two hundred thousand entries — it is an algorithmic problem, and the fix is a cursor. <code>COUNT(*)</code> on a whole table is always a full scan because PostgreSQL stores no row count; cache it or estimate it. And a filter matching 95% of rows is one the planner correctly refuses to use an index for, because reading 95% of a table through an index is slower than reading it directly — that is not a problem to fix. The third option is the real one, and the plan says so: <code>Rows Removed by Filter</code> in the hundreds of thousands plus a <code>Sort</code> node is exactly the signature of a missing composite index. <code>(author_id, published, published_at DESC)</code> removes both, and measured on that shape it went from 184 ms to 0.118 ms.',
            'Ba trong bốn cái này là những truy vấn không chỉ mục nào cứu nổi, và nhận ra chúng giúp bạn khỏi thêm những chỉ mục tốn phí ghi mà chẳng đỡ được gì. Một <code>OFFSET</code> lớn dùng chỉ mục hoàn hảo và vẫn đi bộ rồi vứt bỏ hai trăm nghìn mục — đó là vấn đề thuật toán, và cách vá là một con trỏ. <code>COUNT(*)</code> trọn bảng thì luôn là một lần quét toàn bộ vì PostgreSQL không lưu số hàng; hãy lưu đệm hoặc ước lượng. Còn một bộ lọc khớp 95% số hàng là thứ mà bộ lập kế hoạch từ chối dùng chỉ mục một cách ĐÚNG ĐẮN, vì đọc 95% một cái bảng thông qua chỉ mục thì chậm hơn đọc thẳng — đó không phải vấn đề cần sửa. Lựa chọn thứ ba mới là cái thật, và kế hoạch nói rõ điều đó: <code>Rows Removed by Filter</code> lên tới hàng trăm nghìn cộng thêm một nút <code>Sort</code> chính là dấu vân tay của một chỉ mục phức hợp còn thiếu. <code>(author_id, published, published_at DESC)</code> gỡ được cả hai, và đo trên đúng hình dạng ấy thì nó đi từ 184 ms xuống 0,118 ms.',
          ),
        }),

        // ── Chương 10 — SQL thô và extension ────────────────────────────
        mcq({
          prompt: B(
            'A table holds exactly two rows. This was run on Prisma 6.19.3 and the output is copied verbatim:' + code(
              'const n = await prisma.$executeRaw`SELECT id FROM "Post"`;\n' +
              "console.log(n, typeof n);",
            ) + code(
              '2 number',
            ) + 'What does that tell you about <code>$executeRaw</code>?',
            'Một bảng có đúng hai hàng. Đoạn sau chạy trên Prisma 6.19.3 và kết quả chép nguyên văn:' + code(
              'const n = await prisma.$executeRaw`SELECT id FROM "Post"`;\n' +
              "console.log(n, typeof n);",
            ) + code(
              '2 number',
            ) + 'Điều đó cho bạn biết gì về <code>$executeRaw</code>?',
          ),
          options: [
            B(
              'It returns the rows when the statement is a <code>SELECT</code> and a count otherwise, so <code>2</code> is the array length; indexing works normally and <code>typeof</code> only looks odd because Prisma boxes the result',
              'Nó trả về các hàng khi câu lệnh là <code>SELECT</code> và trả số đếm cho các lệnh khác, nên <code>2</code> là độ dài mảng; truy cập theo chỉ số vẫn chạy bình thường và <code>typeof</code> gây nhầm do Prisma bọc kết quả',
            ),
            B(
              'It always returns <code>0</code> for a <code>SELECT</code> because reads modify no rows; the <code>2</code> here is left over from a prior write on the same pooled connection, which is a known command-tag quirk',
              'Nó luôn trả về <code>0</code> cho câu <code>SELECT</code> vì phép đọc không sửa hàng nào; số <code>2</code> ở đây bị sót từ một lệnh ghi trước đó trên cùng kết nối trong pool, một điểm kỳ quặc đã biết của command tag',
            ),
            B(
              'It rejects <code>SELECT</code> statements outright and <code>2</code> is an internal status code meaning "wrong statement kind"; the query never reached PostgreSQL and nothing was executed',
              'Nó từ chối thẳng câu <code>SELECT</code> và số <code>2</code> là mã trạng thái nội bộ báo "sai loại câu lệnh"; truy vấn chưa hề gửi tới PostgreSQL và không có gì được thực thi',
            ),
            B(
              'It always returns a NUMBER, never rows — PostgreSQL put <code>2</code> in the <code>SELECT</code> command tag, not <code>0</code>; use <code>$queryRaw</code> for reads, since an upstream <code>any</code> hides this until runtime',
              'Nó luôn trả CON SỐ chứ không trả hàng — PostgreSQL ghi <code>2</code> vào command tag của <code>SELECT</code> thay vì <code>0</code>; dùng <code>$queryRaw</code> để đọc, tránh để <code>any</code> giấu lỗi tới lúc chạy',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Measured: two rows in the table, and <code>$executeRaw</code> returned <code>2</code>. The lesson says the value is <code>0</code> "because <code>SELECT</code> affects no rows", and that is not what PostgreSQL does — it puts the row count in the command tag for a <code>SELECT</code> too, and Prisma reports it faithfully. The trap the lesson is pointing at survives the correction and is worth keeping: the return type is <code>Promise&lt;number&gt;</code>, so you got a number where you wanted rows. TypeScript catches it the moment you index into the result; if anything upstream is <code>any</code>, it fails at runtime somewhere else entirely. The four functions divide on two axes: tagged template (safe) versus string argument (<code>Unsafe</code>), and rows (<code>$queryRaw</code>) versus affected count (<code>$executeRaw</code>).',
            'Đo thật: bảng có hai hàng, và <code>$executeRaw</code> trả về <code>2</code>. Bài học nói giá trị đó là <code>0</code> "vì <code>SELECT</code> không tác động hàng nào", mà đó không phải thứ PostgreSQL làm — nó đặt số hàng vào command tag của cả một câu <code>SELECT</code>, và Prisma báo lại đúng con số ấy. Cái bẫy mà bài học muốn chỉ ra thì vẫn còn nguyên sau khi sửa và vẫn đáng giữ: kiểu trả về là <code>Promise&lt;number&gt;</code>, nên bạn nhận một con số ở chỗ bạn muốn các hàng. TypeScript bắt được ngay khi bạn truy cập theo chỉ số vào kết quả; còn nếu có chỗ nào phía trên là <code>any</code> thì nó hỏng lúc chạy ở một nơi hoàn toàn khác. Bốn hàm chia theo hai trục: thẻ mẫu (an toàn) so với tham số chuỗi (<code>Unsafe</code>), và các hàng (<code>$queryRaw</code>) so với số hàng bị tác động (<code>$executeRaw</code>).',
          ),
        }),

        mcq({
          prompt: B(
            'Four raw statements were run on Prisma 6.19.3 and the results are copied verbatim:' + code(
              'SELECT id FROM Post LIMIT 1\n' +
              '   -> P2010: Raw query failed. Code: `42P01`.\n' +
              '      Message: `relation "post" does not exist`\n\n' +
              'SELECT id FROM "Post" LIMIT 1        -> [{"id":1}]\n' +
              'SELECT views AS viewCount   FROM "Post" LIMIT 1 -> [{"viewcount":300}]\n' +
              'SELECT views AS "viewCount" FROM "Post" LIMIT 1 -> [{"viewCount":300}]',
            ) + 'Which two conclusions follow? (choose TWO)',
            'Bốn câu lệnh thô chạy trên Prisma 6.19.3 và kết quả chép nguyên văn:' + code(
              'SELECT id FROM Post LIMIT 1\n' +
              '   -> P2010: Raw query failed. Code: `42P01`.\n' +
              '      Message: `relation "post" does not exist`\n\n' +
              'SELECT id FROM "Post" LIMIT 1        -> [{"id":1}]\n' +
              'SELECT views AS viewCount   FROM "Post" LIMIT 1 -> [{"viewcount":300}]\n' +
              'SELECT views AS "viewCount" FROM "Post" LIMIT 1 -> [{"viewCount":300}]',
            ) + 'Hai kết luận nào theo sau? (chọn HAI)',
          ),
          options: [
            B(
              'PostgreSQL folds unquoted identifiers to lowercase — including aliases, so the JavaScript key becomes <code>viewcount</code> unless you quote the alias',
              'PostgreSQL gập mọi định danh không ngoặc kép về chữ thường — kể cả bí danh, nên khoá JavaScript thành <code>viewcount</code> trừ khi bạn đặt ngoặc kép',
            ),
            B(
              'Failed raw queries arrive as <code>PrismaClientKnownRequestError</code> with code <code>P2010</code>, while the PostgreSQL SQLSTATE (<code>42P01</code>) sits inside the message',
              'Truy vấn thô hỏng về dưới dạng <code>PrismaClientKnownRequestError</code> mã <code>P2010</code>, còn SQLSTATE của PostgreSQL (<code>42P01</code>) nằm bên trong thông báo',
            ),
            B(
              'Prisma automatically lowercases table names during migrations, which is why unquoted <code>Post</code> fails and why models need <code>@@map</code> for camelCase names',
              'Prisma tự động hạ chữ thường tên bảng khi migrate, đó là lý do viết <code>Post</code> không ngoặc kép bị lỗi và model cần <code>@@map</code> cho tên kiểu camelCase',
            ),
            B(
              'The alias casing difference is a Prisma JSON-serialization quirk; running the exact same unquoted query directly in <code>psql</code> keeps the column header as <code>viewCount</code>',
              'Khác biệt hoa thường của bí danh là cách tuần tự hoá JSON của Prisma; chạy đúng câu truy vấn không ngoặc kép đó trong <code>psql</code> vẫn giữ nguyên tên cột là <code>viewCount</code>',
            ),
          ],
          correct: [0, 1],
          explanation: EX(
            'Raw SQL speaks the DATABASE\'s vocabulary, and PostgreSQL case-folds anything you do not quote. Prisma creates tables with quoted, case-preserving names, so <code>FROM Post</code> looks for a table called <code>post</code> and fails — and the same rule silently changes the shape of your result when it hits an alias, which is the half people do not expect. Two habits follow: quote every identifier in raw SQL, and quote the alias when you want the field name your TypeScript is expecting (<code>SELECT avatar_url AS "avatarUrl"</code>). The error layering is worth knowing separately: <code>P2010</code> is the outer Prisma code for "the raw query failed", identical for a missing table, a syntax error and a constraint violation, so the useful information is the SQLSTATE and the message text — which is a good reason not to key application logic off <code>e.code</code> for raw queries.',
            'SQL thô nói bằng từ vựng của CƠ SỞ DỮ LIỆU, và PostgreSQL gập chữ hoa chữ thường của mọi thứ bạn không đặt trong ngoặc kép. Prisma tạo bảng với tên có ngoặc kép, giữ nguyên chữ hoa, nên <code>FROM Post</code> đi tìm một cái bảng tên <code>post</code> và không thấy — và cùng cái luật ấy âm thầm đổi hình dạng kết quả của bạn khi nó chạm vào một bí danh, đó là nửa mà người ta không ngờ tới. Hai thói quen theo sau: đặt ngoặc kép cho mọi định danh trong SQL thô, và đặt ngoặc kép cho bí danh khi bạn muốn đúng tên trường mà TypeScript đang chờ (<code>SELECT avatar_url AS "avatarUrl"</code>). Chuyện lỗi xếp hai tầng thì đáng biết riêng: <code>P2010</code> là mã Prisma ở tầng ngoài cho "truy vấn thô hỏng", giống hệt nhau dù là thiếu bảng, sai cú pháp hay vi phạm ràng buộc, nên thông tin hữu ích nằm ở SQLSTATE và câu chữ — một lý do tốt để đừng đặt logic ứng dụng lên <code>e.code</code> với các truy vấn thô.',
          ),
        }),

        mcq({
          prompt: B(
            'A listing builds its filters from optional request parameters and lets the caller choose the sort column:' + code(
              "const parts = [Prisma.sql`\"deletedAt\" IS NULL`];\n" +
              "if (q)   parts.push(Prisma.sql`content ILIKE ${'%' + q + '%'}`);\n" +
              'if (uid) parts.push(Prisma.sql`"authorId" = ${uid}`);\n\n' +
              'await prisma.$queryRaw`\n' +
              '  SELECT id, content FROM "SocialPost"\n' +
              '  WHERE ${Prisma.join(parts, \' AND \')}\n' +
              '  ORDER BY ${cot} DESC\n' +
              '  LIMIT ${gioiHan}`;',
            ) + 'Which line is the bug, and what is the fix?',
            'Một trang danh sách dựng bộ lọc từ các tham số request tuỳ chọn và cho bên gọi chọn cột sắp xếp:' + code(
              "const parts = [Prisma.sql`\"deletedAt\" IS NULL`];\n" +
              "if (q)   parts.push(Prisma.sql`content ILIKE ${'%' + q + '%'}`);\n" +
              'if (uid) parts.push(Prisma.sql`"authorId" = ${uid}`);\n\n' +
              'await prisma.$queryRaw`\n' +
              '  SELECT id, content FROM "SocialPost"\n' +
              '  WHERE ${Prisma.join(parts, \' AND \')}\n' +
              '  ORDER BY ${cot} DESC\n' +
              '  LIMIT ${gioiHan}`;',
            ) + 'Dòng nào là lỗi, và cách vá là gì?',
          ),
          options: [
            B(
              '<code>Prisma.join</code> — the separator string is spliced as raw SQL text, so any caller-supplied value in <code>parts</code> loses parameterization unless wrapped with <code>Prisma.raw</code> from an allowlist',
              '<code>Prisma.join</code> — chuỗi ngăn cách được ghép như văn bản SQL thô, nên giá trị người dùng trong <code>parts</code> mất tham số hoá trừ khi đi qua <code>Prisma.raw</code> từ một danh sách trắng',
            ),
            B(
              'The <code>ILIKE</code> line — building <code>\'%\' + q + \'%\'</code> in JavaScript concatenates user input before Prisma sees it, bypassing bind parameters and opening an injection hole',
              'Dòng <code>ILIKE</code> — ghép <code>\'%\' + q + \'%\'</code> bằng JavaScript là nối dữ liệu người dùng trước khi Prisma nhận, làm vượt qua tham số ràng buộc và mở ra lỗ hổng tiêm SQL',
            ),
            B(
              '<code>LIMIT ${gioiHan}</code> — PostgreSQL only accepts an integer literal after <code>LIMIT</code>, so sending <code>LIMIT $3</code> as a bind parameter fails immediately with a syntax error',
              '<code>LIMIT ${gioiHan}</code> — PostgreSQL chỉ nhận hằng số nguyên sau <code>LIMIT</code>, nên gửi <code>LIMIT $3</code> làm tham số ràng buộc sẽ hỏng ngay với lỗi cú pháp',
            ),
            B(
              '<code>ORDER BY ${cot}</code> — identifiers cannot be bind parameters, so PostgreSQL sorts by a constant string silently; allowlist column names and pass via <code>Prisma.raw</code>',
              '<code>ORDER BY ${cot}</code> — định danh không thể là tham số ràng buộc nên PostgreSQL âm thầm sắp theo chuỗi hằng; hãy duyệt danh sách trắng rồi truyền qua <code>Prisma.raw</code>',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Measured: the emitted SQL is <code>ORDER BY $1 DESC</code>, with the column name shipped as a bind VALUE. PostgreSQL accepts it, sorts every row by the same constant, and returns rows in an order nobody chose — no error anywhere, which is why this survives review and gets reported as "the sort is just not working". Bind parameters carry values; table names, column names, <code>ASC</code>/<code>DESC</code> and anything else that is SQL grammar are text, and the only safe way in is <code>Prisma.raw</code> fed from a whitelist you wrote: <code>const cot = ({ moi: \'"createdAt"\', ten: \'"title"\' })[req.query.sort] ?? \'"createdAt"\'</code>. The rest of the snippet is correct and worth copying: <code>Prisma.sql</code> fragments carry their own parameters and <code>Prisma.join</code> renumbers them for you, so you never write <code>$1</code>, <code>$2</code> by hand; the <code>%…%</code> wrapper is part of the VALUE and stays parameterised; and <code>LIMIT</code> genuinely does accept a bind parameter.',
            'Đo thật: SQL phát ra là <code>ORDER BY $1 DESC</code>, với tên cột được gửi đi như một GIÁ TRỊ ràng buộc. PostgreSQL nhận, sắp mọi hàng theo cùng một hằng số, và trả về các hàng theo một thứ tự chẳng ai chọn — không có lỗi nào cả, và đó là lý do chuyện này sống sót qua review rồi được báo cáo là "cái sắp xếp không ăn". Tham số ràng buộc mang GIÁ TRỊ; còn tên bảng, tên cột, <code>ASC</code>/<code>DESC</code> và mọi thứ khác thuộc về ngữ pháp SQL đều là văn bản, và đường vào an toàn duy nhất là <code>Prisma.raw</code> được nuôi bằng một danh sách trắng do bạn viết: <code>const cot = ({ moi: \'"createdAt"\', ten: \'"title"\' })[req.query.sort] ?? \'"createdAt"\'</code>. Phần còn lại của đoạn mã thì đúng và đáng chép lại: các mảnh <code>Prisma.sql</code> tự mang tham số của chúng và <code>Prisma.join</code> đánh số lại giúp bạn, nên bạn không bao giờ phải tự viết <code>$1</code>, <code>$2</code>; phần bọc <code>%…%</code> là một phần của GIÁ TRỊ nên vẫn được tham số hoá; và <code>LIMIT</code> thì đúng là nhận được tham số ràng buộc.',
          ),
        }),

        mcq({
          prompt: B(
            'A migration renames <code>avatarUrl</code> to <code>anhDaiDien</code>, and <code>prisma generate</code> runs before the build. <code>User</code> below is a hand-written interface that still declares <code>avatarUrl</code>. Which snippet still compiles, and what happens at run time?' + code(
              '// A — the builder\n' +
              'const a = await prisma.user.findMany({ select: { avatarUrl: true } });\n\n' +
              '// B — raw, with a hand-written type parameter\n' +
              'interface User { id: number; avatarUrl: string | null }\n' +
              'const b = await prisma.$queryRaw<User[]>`SELECT id FROM users`;\n' +
              'console.log(b[0].avatarUrl);',
            ),
            'Một migration đổi tên <code>avatarUrl</code> thành <code>anhDaiDien</code>, và <code>prisma generate</code> chạy trước lúc build. <code>User</code> bên dưới là một interface viết tay vẫn còn khai báo <code>avatarUrl</code>. Đoạn nào vẫn biên dịch được, và lúc chạy thì sao?' + code(
              '// A — trình dựng truy vấn\n' +
              'const a = await prisma.user.findMany({ select: { avatarUrl: true } });\n\n' +
              '// B — thô, kèm một tham số kiểu viết tay\n' +
              'interface User { id: number; avatarUrl: string | null }\n' +
              'const b = await prisma.$queryRaw<User[]>`SELECT id FROM users`;\n' +
              'console.log(b[0].avatarUrl);',
            ),
          ),
          options: [
            B(
              'A fails to compile and B compiles fine — <code>&lt;User[]&gt;</code> is an unchecked type assertion, so B returns only <code>id</code> and logs <code>undefined</code>',
              'A lỗi biên dịch còn B vẫn biên dịch — <code>&lt;User[]&gt;</code> chỉ là ép kiểu không được kiểm tra, nên B chỉ trả về <code>id</code> và in ra <code>undefined</code>',
            ),
            B(
              'Both fail to compile: during <code>tsc</code>, Prisma\'s generated types parse the SQL template inside <code>$queryRaw</code> and flag columns missing from the schema',
              'Cả hai đều lỗi biên dịch: trong lúc chạy <code>tsc</code>, kiểu sinh ra của Prisma phân tích chuỗi SQL trong <code>$queryRaw</code> và báo đỏ những cột không còn trong lược đồ',
            ),
            B(
              'Both compile cleanly: the query builder accepts unknown <code>select</code> keys at compile time and throws <code>P2009</code> at runtime, matching the raw query behavior',
              'Cả hai đều biên dịch trơn tru: trình dựng truy vấn chấp nhận khoá <code>select</code> lạ lúc biên dịch rồi ném <code>P2009</code> lúc chạy, y hệt cách xử lý ở truy vấn thô',
            ),
            B(
              'A compiles because old generated types stay cached, while B fails to compile because <code>$queryRaw&lt;User[]&gt;</code> narrows the return type to columns named in <code>SELECT</code>',
              'A vẫn biên dịch vì kiểu sinh ra cũ còn trong cache, còn B lỗi biên dịch vì <code>$queryRaw&lt;User[]&gt;</code> tự thu hẹp kiểu trả về đúng theo các cột có trong <code>SELECT</code>',
            ),
          ],
          correct: 0,
          explanation: EX(
            'The builder derives its return type from the argument you passed against the regenerated schema types, so a renamed column turns every one of those call sites red on the next build — that is the whole value proposition of the tool, and it works. The raw path has no such mechanism: the signature is <code>$queryRaw&lt;T = unknown&gt;(...)</code>, and <code>T</code> is whatever you typed. Because <code>User</code> here is a hand-written row interface (common for raw queries) and the compiler cannot read the SQL string, TypeScript believes <code>&lt;User[]&gt;</code> even though the column was renamed and wasn\'t even selected, so the drift lands in production as <code>undefined</code> on a field the type promised. (Even if you used Prisma\'s regenerated model type, <code>$queryRaw</code> still wouldn\'t verify that the SQL actually selects the fields on that type.) Two fixes. Validate at the boundary with a schema — one <code>z.object</code> per raw query, which converts a stack trace at <code>res.json</code> into a named-column error at the query. Or use TypedSQL: a <code>.sql</code> file that Prisma reads at generate time and derives the type from the real database, which is the only version where the raw path gets the same guarantee as the builder. The judgement worth adopting: if the shape appears in a function\'s return type, validate it; if it dies inside the function that made the query, a cast is honest enough.',
            'Trình dựng truy vấn suy ra kiểu trả về từ chính tham số bạn truyền vào đối chiếu với kiểu lược đồ vừa sinh lại, nên một cột bị đổi tên sẽ làm mọi chỗ gọi như thế đỏ lên ở lần build kế tiếp — đó là toàn bộ giá trị công cụ này hứa hẹn, và nó hoạt động. Đường thô thì không có cơ chế nào như thế: chữ ký hàm là <code>$queryRaw&lt;T = unknown&gt;(...)</code>, và <code>T</code> là bất cứ thứ gì bạn gõ vào. Vì <code>User</code> ở đây là một interface viết tay cho hàng kết quả (rất hay gặp ở truy vấn thô) và trình biên dịch không đọc được chuỗi SQL, TypeScript vẫn tin <code>&lt;User[]&gt;</code> dù cột đó đã đổi tên và thậm chí không nằm trong <code>SELECT</code>, nên sự trôi dạt hạ cánh xuống production dưới dạng <code>undefined</code> ở một trường mà cái kiểu đã hứa. (Kể cả khi dùng kiểu model do Prisma sinh lại, <code>$queryRaw</code> vẫn không kiểm tra xem câu SQL có thật sự chọn đủ các trường của kiểu đó hay không.) Hai cách vá. Kiểm ở biên bằng một lược đồ — mỗi truy vấn thô một <code>z.object</code>, thứ biến một vết ngăn xếp ở <code>res.json</code> thành một lỗi gọi đúng tên cột ngay tại truy vấn. Hoặc dùng TypedSQL: một tệp <code>.sql</code> mà Prisma đọc lúc generate rồi suy ra kiểu từ chính cơ sở dữ liệu thật — bản duy nhất mà đường thô có được cùng một bảo đảm như trình dựng. Phán đoán đáng theo: nếu hình dạng ấy xuất hiện trong KIỂU TRẢ VỀ của một hàm thì hãy kiểm nó; còn nếu nó chết ngay bên trong hàm đã tạo ra truy vấn thì một phép ép kiểu là đủ thành thật.',
          ),
        }),

        mcq({
          prompt: B(
            'A reporting route reads a <code>numeric(12,2) NOT NULL</code> price sum and a <code>count(*)</code> through <code>$queryRaw</code>, adds a flat fee, and sends JSON. Which pair of fixes is right?' + code(
              'const rows = await prisma.$queryRaw`\n' +
              '  SELECT "authorId", count(*) AS so_bai, sum(price) AS tong\n' +
              '  FROM "Order" GROUP BY "authorId"`;\n' +
              'res.json(rows.map((r) => ({ ...r, withFee: r.tong + 100 })));',
            ),
            'Một route báo cáo đọc tổng cột giá <code>numeric(12,2) NOT NULL</code> và <code>count(*)</code> qua <code>$queryRaw</code>, cộng thêm một khoản phí cố định rồi trả JSON. Cặp cách vá nào ĐÚNG?' + code(
              'const rows = await prisma.$queryRaw`\n' +
              '  SELECT "authorId", count(*) AS so_bai, sum(price) AS tong\n' +
              '  FROM "Order" GROUP BY "authorId"`;\n' +
              'res.json(rows.map((r) => ({ ...r, withFee: r.tong + 100 })));',
            ),
          ),
          options: [
            B(
              'Cast both columns with <code>::text</code> in SQL so both arrive as strings — that is the only wire format <code>JSON.stringify</code> supports for <code>bigint</code> and <code>Decimal</code> values',
              'Ép kiểu cả hai cột bằng <code>::text</code> trong SQL để về dạng chuỗi — đó là định dạng duy nhất <code>JSON.stringify</code> hỗ trợ cho cả <code>bigint</code> và <code>Decimal</code>',
            ),
            B(
              'No changes needed: Prisma\'s raw query deserializer converts PostgreSQL <code>bigint</code> and <code>numeric</code> columns into plain JavaScript numbers automatically, just like the query builder',
              'Không cần sửa gì: bộ giải tuần tự truy vấn thô của Prisma tự chuyển cả <code>bigint</code> lẫn <code>numeric</code> của PostgreSQL thành số JavaScript thường, y hệt trình dựng truy vấn',
            ),
            B(
              'Cast both columns with <code>::float8</code> in SQL — 64-bit floating point avoids <code>BigInt</code> serialization crashes and is the standard representation for monetary totals in JavaScript',
              'Ép kiểu cả hai cột bằng <code>::float8</code> trong SQL — dấu phẩy động 64-bit tránh lỗi tuần tự hoá <code>BigInt</code> và là cách biểu diễn tiêu chuẩn cho tổng tiền trong JavaScript',
            ),
            B(
              'Cast <code>count(*)::int</code> in SQL so <code>res.json</code> doesn\'t crash on a <code>bigint</code>, and use <code>Decimal</code> methods (like <code>.plus(100)</code>) instead of <code>+</code> so money isn\'t string-concatenated',
              'Ép kiểu <code>count(*)::int</code> trong SQL để <code>res.json</code> khỏi chết vì <code>bigint</code>, và dùng phương thức <code>Decimal</code> (như <code>.plus(100)</code>) thay cho dấu <code>+</code> để tiền khỏi bị nối chuỗi',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Measured on 6.19.3: <code>count(*)</code> comes back as <code>typeof \'bigint\'</code> and <code>count(*)::int</code> as <code>typeof \'number\'</code>. The BigInt one is loud — <code>JSON.stringify</code> throws — and the Decimal one is silent, which makes it the expensive half: <code>r.tong + 100</code> is a string concatenation because JavaScript falls back to string when either side is a <code>Decimal</code> object, so <code>249000 + 100</code> becomes <code>\'249000100\'</code>, a plausible number wrong by a factor of a thousand, and it reaches an invoice before anyone notices. Decimal arithmetic in JavaScript uses methods — <code>.plus()</code>, <code>.times()</code>, <code>.toFixed(2)</code> — rather than <code>+</code>. For the count, cast <code>count(*)::int</code> in SQL rather than calling <code>Number(r.so_bai)</code> in JavaScript for the same reason you set a default in the schema rather than at every call site: manual conversion must be repeated everywhere and will be forgotten at one place. <code>::float8</code> is the wrong fix for money — it reintroduces the binary-floating-point error the <code>numeric</code> column existed to avoid.',
            'Đo trên 6.19.3: <code>count(*)</code> về với <code>typeof \'bigint\'</code> còn <code>count(*)::int</code> về với <code>typeof \'number\'</code>. Cái BigInt thì ồn ào — <code>JSON.stringify</code> ném lỗi — còn cái Decimal thì im lặng, và chính vì thế nó là nửa tốn kém: <code>r.tong + 100</code> là một phép nối chuỗi vì JavaScript rơi về chuỗi khi một trong hai vế là đối tượng <code>Decimal</code>, nên <code>249000 + 100</code> thành <code>\'249000100\'</code> — một con số trông hợp lý mà sai gấp một nghìn lần, và nó tới được hoá đơn trước khi có ai nhận ra. Số học của Decimal trong JavaScript dùng phương thức — <code>.plus()</code>, <code>.times()</code>, <code>.toFixed(2)</code> — chứ không dùng dấu <code>+</code>. Với bộ đếm, hãy ép kiểu <code>count(*)::int</code> trong SQL thay vì gọi <code>Number(r.so_bai)</code> ở JavaScript, cùng lý do bạn đặt mặc định trong lược đồ thay vì ở từng chỗ gọi: chuyển đổi thủ công phải lặp lại ở khắp nơi và sẽ bị quên ở đúng một chỗ. <code>::float8</code> là cách vá sai cho tiền — nó mang trả lại đúng cái sai số dấu phẩy động nhị phân mà cột <code>numeric</code> sinh ra để tránh.',
          ),
        }),

        mcq({
          prompt: B(
            'Using Prisma\'s default query strategy (without <code>relationJoins</code>), you need "the three most recent posts for each of these fifty authors" with the per-author limit enforced in the database in ONE SQL query — without loading every author\'s full post history into memory. Which option works, and why?',
            'Dùng chiến lược truy vấn mặc định của Prisma (không bật <code>relationJoins</code>), bạn cần lấy "ba bài viết mới nhất của mỗi người trong năm mươi tác giả này" với giới hạn theo từng tác giả được cắt ngay trong cơ sở dữ liệu bằng MỘT câu SQL — không tải toàn bộ lịch sử bài viết vào bộ nhớ. Cách nào đạt được, và vì sao?',
          ),
          options: [
            B(
              '<code>findMany({ where: { authorId: { in: ids } }, take: 150, orderBy: { publishedAt: \'desc\' } })</code> — 150 rows is 50 × 3, so PostgreSQL returns three posts per author in a single query',
              '<code>findMany({ where: { authorId: { in: ids } }, take: 150, orderBy: { publishedAt: \'desc\' } })</code> — 150 hàng đúng bằng 50 × 3, nên PostgreSQL trả về mỗi tác giả ba bài trong một truy vấn',
            ),
            B(
              '<code>include: { posts: { take: 3, orderBy: … } }</code> on the fifty authors — Prisma pushes a per-author <code>LIMIT 3</code> down into one batched <code>IN</code> SQL query so excess posts are never loaded',
              '<code>include: { posts: { take: 3, orderBy: … } }</code> trên năm mươi tác giả — Prisma đẩy <code>LIMIT 3</code> theo từng tác giả xuống một câu SQL <code>IN</code> gộp lô để không bao giờ tải các bài thừa',
            ),
            B(
              '<code>CROSS JOIN LATERAL</code> in <code>$queryRaw</code>: runs a <code>LIMIT 3</code> subquery per author in one SQL statement, using <code>@@index([authorId, publishedAt(sort: Desc)])</code> to avoid a full sort',
              '<code>CROSS JOIN LATERAL</code> trong <code>$queryRaw</code>: chạy truy vấn con <code>LIMIT 3</code> theo từng tác giả trong một câu SQL, tận dụng <code>@@index([authorId, publishedAt(sort: Desc)])</code> để khỏi sắp lại',
            ),
            B(
              '<code>groupBy({ by: [\'authorId\'], take: 3, orderBy: { publishedAt: \'desc\' } })</code> — grouping by author with <code>take: 3</code> keeps the top three post rows inside each author group',
              '<code>groupBy({ by: [\'authorId\'], take: 3, orderBy: { publishedAt: \'desc\' } })</code> — gom nhóm theo tác giả kèm <code>take: 3</code> sẽ giữ lại ba bài viết mới nhất bên trong từng nhóm tác giả',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Top-N per group with the limit pushed into the database is where the default Prisma query builder hits its ceiling. Option one returns the 150 most recent posts overall — one prolific author can supply all 150. Option two DOES return the right logical result (at most 3 posts per author), which is why it trips people up: under Prisma\'s default <code>query</code> strategy on 6.19.3, Prisma cannot express a per-parent <code>LIMIT</code> in a plain <code>WHERE authorId IN (...)</code> statement, so it fetches ALL matching posts for all fifty authors and slices to three per author in engine memory. <code>groupBy</code> aggregates groups rather than returning top-N rows per group (its <code>take</code> limits the number of groups). <code>CROSS JOIN LATERAL</code> solves it cleanly in one SQL statement: the subquery executes per outer author row inside PostgreSQL (on the same page cache, with no extra network round trips), and with <code>@@index([authorId, publishedAt(sort: Desc)])</code> each author lookup stops after three index entries instead of sorting that author\'s entire history. An alternative is <code>row_number() OVER (PARTITION BY …)</code> filtered to <code>rn &lt;= 3</code>, which is also correct in SQL though usually slower when an index lets <code>LATERAL</code> stop early.',
            'Top-N mỗi nhóm với giới hạn đẩy xuống cơ sở dữ liệu là chỗ trình dựng truy vấn mặc định của Prisma đụng trần. Lựa chọn một trả về 150 bài mới nhất TÍNH CHUNG — một tác giả viết nhiều có thể chiếm trọn cả 150 bài. Lựa chọn hai CÓ trả về đúng kết quả logic (tối đa 3 bài mỗi tác giả), đó là chỗ dễ đánh lừa: với chiến lược <code>query</code> mặc định trên Prisma 6.19.3, Prisma không thể diễn đạt <code>LIMIT</code> theo từng cha trong một câu <code>WHERE authorId IN (...)</code> thông thường, nên nó tải TOÀN BỘ bài viết khớp của cả năm mươi tác giả rồi mới cắt lấy 3 bài mỗi người trong bộ nhớ của engine. <code>groupBy</code> chỉ gom nhóm tổng hợp chứ không trả về top-N hàng mỗi nhóm (<code>take</code> của nó giới hạn số nhóm). <code>CROSS JOIN LATERAL</code> giải quyết gọn trong một câu SQL: truy vấn con chạy cho từng hàng tác giả ngay bên trong PostgreSQL (trên cùng page cache, không thêm lượt đi về qua mạng), và với <code>@@index([authorId, publishedAt(sort: Desc)])</code> mỗi tác giả chỉ đọc ba mục đầu của chỉ mục thay vì sắp toàn bộ lịch sử. Một cách khác là <code>row_number() OVER (PARTITION BY …)</code> lọc <code>rn &lt;= 3</code>, cũng đúng về SQL nhưng thường chậm hơn khi có chỉ mục cho phép <code>LATERAL</code> dừng sớm.',
          ),
        }),

        mcq({
          prompt: B(
            'A comment subtree starting at comment <code>$1</code> is fetched with a recursive CTE. Two conditions in the recursive term act as guards. Which statement describes them correctly?' + code(
              'WITH RECURSIVE tree AS (\n' +
              '  SELECT id, content, "parentId", 0 AS do_sau, ARRAY[id] AS path\n' +
              '  FROM "Comment" WHERE id = $1\n' +
              '  UNION ALL\n' +
              '  SELECT c.id, c.content, c."parentId", tree.do_sau + 1, tree.path || c.id\n' +
              '  FROM "Comment" c JOIN tree ON c."parentId" = tree.id\n' +
              '  WHERE tree.do_sau < 10 AND NOT c.id = ANY(tree.path)\n' +
              ')\n' +
              'SELECT * FROM tree ORDER BY path;',
            ),
            'Một cây con bình luận bắt đầu từ bình luận <code>$1</code> được nạp bằng một CTE đệ quy. Hai điều kiện ở nhánh đệ quy đóng vai trò chốt bảo vệ. Mô tả nào ĐÚNG?' + code(
              'WITH RECURSIVE tree AS (\n' +
              '  SELECT id, content, "parentId", 0 AS do_sau, ARRAY[id] AS path\n' +
              '  FROM "Comment" WHERE id = $1\n' +
              '  UNION ALL\n' +
              '  SELECT c.id, c.content, c."parentId", tree.do_sau + 1, tree.path || c.id\n' +
              '  FROM "Comment" c JOIN tree ON c."parentId" = tree.id\n' +
              '  WHERE tree.do_sau < 10 AND NOT c.id = ANY(tree.path)\n' +
              ')\n' +
              'SELECT * FROM tree ORDER BY path;',
            ),
          ),
          options: [
            B(
              '<code>do_sau &lt; 10</code> caps nesting depth, while <code>NOT c.id = ANY(tree.path)</code> halts a cycle on the first repeated node instead of duplicating it up to depth 10; <code>path</code> also gives display order',
              '<code>do_sau &lt; 10</code> giới hạn độ sâu lồng, còn <code>NOT c.id = ANY(tree.path)</code> dừng vòng lặp ngay ở nút lặp lại đầu tiên thay vì lặp tới độ sâu 10; <code>path</code> đồng thời cho thứ tự hiển thị',
            ),
            B(
              'Both checks are pure performance hints — a recursive CTE cannot loop forever on bad data, because <code>UNION ALL</code> automatically stops whenever PostgreSQL encounters a row id it already emitted',
              'Cả hai điều kiện chỉ là gợi ý tối ưu — một CTE đệ quy không thể lặp vô hạn khi dữ liệu hỏng, vì <code>UNION ALL</code> tự dừng ngay khi PostgreSQL gặp lại một id hàng đã xuất ra trước đó',
            ),
            B(
              '<code>ARRAY[id]</code> and the <code>||</code> concatenation operator are what trigger recursion in PostgreSQL; omitting the <code>path</code> column turns the CTE into a non-recursive query that stops at depth 0',
              '<code>ARRAY[id]</code> và toán tử nối <code>||</code> mới là thứ kích hoạt đệ quy trong PostgreSQL; bỏ cột <code>path</code> đi sẽ biến CTE thành truy vấn không đệ quy và chỉ dừng ở độ sâu 0',
            ),
            B(
              'PostgreSQL requires an explicit numeric depth bound inside every <code>WITH RECURSIVE</code> query — omitting <code>do_sau &lt; 10</code> fails with a syntax error, while the <code>path</code> array is optional',
              'PostgreSQL bắt buộc phải có một chốt độ sâu dạng số trong mọi truy vấn <code>WITH RECURSIVE</code> — bỏ <code>do_sau &lt; 10</code> sẽ gặp lỗi cú pháp, còn mảng <code>path</code> mới là phần tuỳ chọn',
            ),
          ],
          correct: 0,
          explanation: EX(
            'A recursive CTE with no guard runs until the connection dies or the disk fills with temp files whenever the starting node sits inside or leads into a cycle — for instance a row whose <code>parentId</code> points to one of its own descendants after a bad import or merge (note that starting from <code>WHERE id = $1</code> can enter a corrupted cycle, unlike starting strictly from <code>parentId IS NULL</code> where every node has a single parent). <code>UNION ALL</code> does not deduplicate visited nodes, so a cycle generates rows indefinitely. The two guards play complementary roles: <code>do_sau &lt; 10</code> caps maximum recursion depth (guaranteeing the query stops at level 10 even on very deep chains or cycles), while <code>NOT c.id = ANY(tree.path)</code> detects a cycle and cuts that branch immediately on the first repeated id rather than looping around the cycle and emitting duplicate rows until depth 10. Both are cheap, and the path array pays for itself twice more: <code>ORDER BY path</code> puts rows in tree display order and <code>do_sau</code> gives the indentation level.',
            'Một CTE đệ quy không có chốt sẽ chạy tới khi kết nối chết hoặc đĩa đầy tệp tạm mỗi khi nút bắt đầu nằm trong hoặc dẫn vào một vòng lặp — chẳng hạn một hàng có <code>parentId</code> trỏ vào con cháu của chính nó sau một lượt nhập hay gộp lỗi (lưu ý rằng bắt đầu từ <code>WHERE id = $1</code> có thể đi vào vòng lặp hỏng, khác với neo cứng <code>parentId IS NULL</code> trên cây đơn cha). <code>UNION ALL</code> không loại trùng các nút đã đi qua, nên vòng lặp sinh hàng mới mãi mãi. Hai lớp chốt bổ sung cho nhau: <code>do_sau &lt; 10</code> chặn độ sâu đệ quy tối đa (đảm bảo truy vấn dừng ở tầng 10 kể cả trên chuỗi quá sâu hay vòng lặp), còn <code>NOT c.id = ANY(tree.path)</code> phát hiện vòng lặp và cắt nhánh ngay ở id lặp lại đầu tiên thay vì quay vòng sinh hàng trùng cho đến tận độ sâu 10. Cả hai đều rất nhẹ, và mảng path còn lợi thêm hai lần: <code>ORDER BY path</code> xếp hàng đúng thứ tự hiển thị cây và <code>do_sau</code> cho sẵn mức thụt lề.',
          ),
        }),

        mcq({
          prompt: B(
            'A nightly job merges 4,096 daily-stat rows. Which statement is true about the two implementations?' + code(
              '// A — a loop of upserts\n' +
              'for (const r of rows) await prisma.dailyStat.upsert({\n' +
              '  where: { uk_ngay: { key: r.key, day: r.day } },\n' +
              '  create: r, update: { count: { increment: r.count } },\n' +
              '});',
            ) + code(
              '-- B — one statement\n' +
              'INSERT INTO "DailyStat" (key, day, count, updated_at)\n' +
              'SELECT * FROM unnest($1::text[], $2::date[], $3::int[], $4::timestamptz[])\n' +
              'ON CONFLICT (key, day) DO UPDATE\n' +
              '  SET count = "DailyStat".count + EXCLUDED.count,\n' +
              '      updated_at = GREATEST("DailyStat".updated_at, EXCLUDED.updated_at)\n' +
              '  WHERE EXCLUDED.updated_at > "DailyStat".updated_at;',
            ),
            'Một job ban đêm gộp 4.096 hàng thống kê ngày. Phát biểu nào ĐÚNG về hai cách cài đặt?' + code(
              '// A — một vòng lặp upsert\n' +
              'for (const r of rows) await prisma.dailyStat.upsert({\n' +
              '  where: { uk_ngay: { key: r.key, day: r.day } },\n' +
              '  create: r, update: { count: { increment: r.count } },\n' +
              '});',
            ) + code(
              '-- B — một câu lệnh\n' +
              'INSERT INTO "DailyStat" (key, day, count, updated_at)\n' +
              'SELECT * FROM unnest($1::text[], $2::date[], $3::int[], $4::timestamptz[])\n' +
              'ON CONFLICT (key, day) DO UPDATE\n' +
              '  SET count = "DailyStat".count + EXCLUDED.count,\n' +
              '      updated_at = GREATEST("DailyStat".updated_at, EXCLUDED.updated_at)\n' +
              '  WHERE EXCLUDED.updated_at > "DailyStat".updated_at;',
            ),
          ),
          options: [
            B(
              'B is only a speed win: Prisma\'s <code>upsert</code> also exposes <code>EXCLUDED</code> and conflict <code>WHERE</code> predicates in its <code>update</code> block, so A expresses the same merge 4,096 round trips slower',
              'B chỉ thắng về tốc độ: <code>upsert</code> của Prisma cũng cho dùng <code>EXCLUDED</code> và mệnh đề <code>WHERE</code> xung đột trong khối <code>update</code>, nên A diễn đạt cùng phép gộp chỉ chậm hơn 4.096 lượt đi về',
            ),
            B(
              'A is safer because Prisma\'s <code>upsert</code> is atomic while a raw <code>ON CONFLICT</code> is not, so B can lose concurrent increments unless wrapped in a <code>Serializable</code> transaction with retries',
              'A an toàn hơn vì <code>upsert</code> của Prisma là nguyên tử còn <code>ON CONFLICT</code> viết tay thì không, nên B có thể mất lần tăng đồng thời trừ khi bọc trong giao dịch <code>Serializable</code> kèm thử lại',
            ),
            B(
              'B reads incoming rows via <code>EXCLUDED</code> and existing rows via the table name, skipping stale updates with <code>WHERE</code>, while <code>unnest</code> sends 4,096 rows in four parameters (under the 65,535 cap)',
              'B đọc hàng mới qua <code>EXCLUDED</code> cùng hàng cũ qua tên bảng rồi bỏ qua bản cũ bằng <code>WHERE</code>, còn <code>unnest</code> chở 4.096 hàng trong bốn tham số — gọn dưới trần 65.535 tham số',
            ),
            B(
              'B fails at runtime: <code>ON CONFLICT (key, day)</code> only works when those columns form the PRIMARY key; a composite <code>@@unique</code> constraint is rejected unless promoted to the table\'s primary key',
              'B hỏng lúc chạy: <code>ON CONFLICT (key, day)</code> chỉ chạy khi cặp cột đó là KHOÁ CHÍNH; ràng buộc <code>@@unique</code> phức hợp bị từ chối trừ khi nâng cặp cột ấy thành khoá chính của bảng',
            ),
          ],
          correct: 2,
          explanation: EX(
            '<code>upsert</code> can say "if it exists set it to this", and its <code>update</code> block genuinely supports <code>increment</code> — but it can only see the EXISTING row. <code>EXCLUDED</code> is the pseudo-table holding the row that would have been inserted, and reading both sides is what "merge" means: add the incoming count to the stored one, keep the later timestamp, and skip the whole update when the incoming row is stale. Last-write-wins is a choice, and the <code>WHERE</code> on the conflict action is where you override it. The <code>unnest</code> detail is the practical one: four array parameters carry four thousand rows, where a <code>VALUES</code> list of the same size would be sixteen thousand bind parameters and a large multiple of that would hit PostgreSQL\'s 65,535 cap. <code>ON CONFLICT</code> does accept any unique index as its target, and it needs one — without a matching constraint PostgreSQL raises <em>there is no unique or exclusion constraint matching the ON CONFLICT specification</em>, which at least fails loudly.',
            '<code>upsert</code> nói được "nếu đã có thì đặt thành thế này", và khối <code>update</code> của nó đúng là hỗ trợ <code>increment</code> — nhưng nó chỉ nhìn thấy hàng ĐANG CÓ. <code>EXCLUDED</code> là bảng giả chứa hàng lẽ ra đã được chèn vào, và đọc được cả hai phía chính là ý nghĩa của chữ "gộp": cộng con số đến vào con số đã lưu, giữ lại dấu thời gian muộn hơn, và bỏ qua toàn bộ phép cập nhật khi hàng đến đã cũ. "Ai ghi sau thì thắng" là một LỰA CHỌN, và mệnh đề <code>WHERE</code> gắn vào hành động xung đột là chỗ bạn ghi đè nó. Chi tiết <code>unnest</code> mới là phần thực dụng: bốn tham số mảng chở bốn nghìn hàng, trong khi một danh sách <code>VALUES</code> cùng cỡ sẽ là mười sáu nghìn tham số ràng buộc, và một bội số lớn của nó sẽ đụng trần 65.535 của PostgreSQL. <code>ON CONFLICT</code> nhận bất kỳ chỉ mục duy nhất nào làm đích, và nó CẦN một cái — không có ràng buộc khớp thì PostgreSQL ném <em>there is no unique or exclusion constraint matching the ON CONFLICT specification</em>, ít nhất cũng là hỏng to tiếng.',
          ),
        }),

        // ── Chương 11 — Đưa lên production ──────────────────────────────
        mcq({
          prompt: B(
            'A three-stage image is built on <code>node:22-alpine</code> with npm 10 and Prisma 6.19.3. <code>prisma</code> is listed under <code>devDependencies</code>, and the build stage ends like this:' + code(
              'RUN npx prisma generate\n' +
              'RUN npm run build\n' +
              'RUN npm prune --omit=dev\n\n' +
              '# later, inside the FINISHED image\n' +
              '$ npx --no-install prisma migrate deploy\n' +
              '$ npm explain prisma',
            ) + 'What did the measurement show, and what is the right takeaway?',
            'Một ảnh ba tầng được dựng trên <code>node:22-alpine</code> với npm 10 và Prisma 6.19.3. <code>prisma</code> nằm trong <code>devDependencies</code>, và tầng build kết thúc thế này:' + code(
              'RUN npx prisma generate\n' +
              'RUN npm run build\n' +
              'RUN npm prune --omit=dev\n\n' +
              '# sau đó, bên trong ẢNH ĐÃ DỰNG XONG\n' +
              '$ npx --no-install prisma migrate deploy\n' +
              '$ npm explain prisma',
            ) + 'Phép đo cho thấy gì, và bài học đúng là gì?',
          ),
          options: [
            B(
              '<code>migrate deploy</code> succeeded because <code>@prisma/client</code> lists <code>prisma</code> as <code>peerOptional</code>, so npm kept the CLI (plus <code>typescript</code>); always verify with <code>npm explain prisma</code> and decide explicitly where the CLI lives',
              '<code>migrate deploy</code> vẫn chạy vì <code>@prisma/client</code> khai <code>prisma</code> là <code>peerOptional</code> nên npm giữ lại CLI (cùng <code>typescript</code>); hãy kiểm bằng <code>npm explain prisma</code> rồi chủ động quyết định CLI nằm ở đâu',
            ),
            B(
              '<code>npx</code> failed with <em>could not determine executable to run</em> because <code>npm prune --omit=dev</code> strips every package listed in <code>devDependencies</code>, leaving only one fix: move <code>prisma</code> into <code>dependencies</code>',
              '<code>npx</code> chết với <em>could not determine executable to run</em> vì <code>npm prune --omit=dev</code> gỡ sạch mọi gói trong <code>devDependencies</code>, chỉ còn một cách vá duy nhất: chuyển <code>prisma</code> sang <code>dependencies</code>',
            ),
            B(
              'The container failed with <em>@prisma/client did not initialize yet</em> because running <code>npm prune</code> after <code>prisma generate</code> wipes <code>node_modules/.prisma/client</code> alongside the CLI, so pruning must run BEFORE generate',
              'Container chết với <em>@prisma/client did not initialize yet</em> vì chạy <code>npm prune</code> sau <code>prisma generate</code> xoá luôn <code>node_modules/.prisma/client</code> cùng với CLI, nên bắt buộc phải prune TRƯỚC khi generate',
            ),
            B(
              'It only worked due to Docker layer caching: Docker reused the unpruned <code>node_modules</code> layer from an earlier build, and rebuilding the exact same Dockerfile with <code>--no-cache</code> fails with <em>could not determine executable to run</em>',
              'Nó chỉ chạy được nhờ cache tầng của Docker: Docker tái dùng tầng <code>node_modules</code> chưa prune từ lần dựng trước, và dựng lại đúng Dockerfile ấy với <code>--no-cache</code> sẽ chết với <em>could not determine executable to run</em>',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Measured (Lesson 11.2): <code>migrate deploy</code> applied <code>20261112000000_init</code>, and <code>npm explain prisma</code> printed both <code>dev prisma@"6.19.3" from the root project</code> and <code>peerOptional prisma@"*" from @prisma/client@6.19.3</code> — the optional peer is what kept it, with <code>node_modules/prisma</code> at 65.1M and <code>typescript</code> at 22.9M. Many guides say <code>--omit=dev</code> removes the CLI and <code>npx prisma</code> then fails; here it did not, and other npm versions or lockfiles may behave differently, so the only safe stance is to look. What IS stable is the order: <code>prune</code> removes PACKAGES, not the generated output in <code>node_modules/.prisma/client</code>, so generate-then-prune keeps the client. Then pick where the CLI lives, once: keep <code>prisma</code> in <code>dependencies</code> explicitly (simplest for a single-container VPS deploy whose image runs <code>migrate deploy</code>), keep a separate stage that still has dev dependencies and migrate from there, or run migrations in CI before the swap. Two places running <code>migrate deploy</code> concurrently race for the advisory lock and make the deploy log ambiguous about whether the schema is current.',
            'Đo thật (Bài 11.2): <code>migrate deploy</code> áp được <code>20261112000000_init</code>, và <code>npm explain prisma</code> in ra cả <code>dev prisma@"6.19.3" from the root project</code> lẫn <code>peerOptional prisma@"*" from @prisma/client@6.19.3</code> — chính peer tuỳ chọn ấy giữ nó lại, với <code>node_modules/prisma</code> nặng 65.1M và <code>typescript</code> 22.9M. Nhiều hướng dẫn nói <code>--omit=dev</code> gỡ CLI rồi <code>npx prisma</code> chết; ở đây thì không, mà phiên bản npm hay lockfile khác có thể cư xử khác, nên thái độ an toàn duy nhất là NHÌN. Thứ ỔN ĐỊNH là thứ tự: <code>prune</code> gỡ GÓI chứ không gỡ đầu ra đã sinh trong <code>node_modules/.prisma/client</code>, nên generate rồi mới prune thì client còn nguyên. Sau đó chọn CLI nằm ở đâu, một lần dứt khoát: ghi rõ <code>prisma</code> trong <code>dependencies</code> (đơn giản nhất cho deploy một container trên VPS mà ảnh tự chạy <code>migrate deploy</code>), giữ một tầng riêng vẫn còn dev dependencies rồi migrate từ đó, hoặc chạy migration trong CI trước khi tráo. Hai chỗ cùng chạy <code>migrate deploy</code> một lúc thì tranh nhau advisory lock và làm log deploy trở nên mập mờ về việc lược đồ đã mới hay chưa.',
          ),
        }),

        mcq({
          prompt: B(
            'A deploy to an Alpine container went green at every step, then the API returned 502 in a restart loop with <code>Error loading shared library</code> from the Prisma query engine. Which pre-push check in the build script would have caught it before shipping — and why?',
            'Một lần deploy lên container Alpine xanh ở mọi bước rồi API trả 502 trong vòng khởi động lại với lỗi <code>Error loading shared library</code> từ query engine của Prisma. Phép kiểm trước khi push nào thêm vào script build sẽ bắt được lỗi này trước khi đẩy ảnh — và vì sao?',
          ),
          options: [
            B(
              'A smoke test that curls the health endpoint after the container swap and fails on a non-200 — it is the only check that exercises the real container, since build-time checks can never detect a runtime engine failure',
              'Một smoke test curl vào endpoint health sau khi tráo container và báo lỗi nếu không nhận 200 — đó là phép kiểm duy nhất đụng container thật, vì kiểm lúc build không bao giờ phát hiện được lỗi engine lúc chạy',
            ),
            B(
              'A <code>docker run</code> on the FINISHED image that instantiates PrismaClient and AWAITS <code>$connect()</code>, passing only on "Can\'t reach database server" — proving the engine binary, libc, and OpenSSL all loaded without needing a database',
              'Một lệnh <code>docker run</code> trên ẢNH ĐÃ DỰNG XONG khởi tạo PrismaClient và CHỜ <code>$connect()</code>, chỉ cho qua khi báo "Can\'t reach database server" — chứng minh engine, libc và OpenSSL đều nạp được mà không cần cơ sở dữ liệu',
            ),
            B(
              'Comparing the image digest before and after <code>docker push</code>, and again against the digest reported after the swap — any mismatch proves the wrong <code>Dockerfile</code> ran or a stale cached layer was reused',
              'So mã băm ảnh trước và sau <code>docker push</code>, rồi so tiếp với mã băm máy chủ báo sau khi tráo — bất kỳ chỗ lệch nào cũng chứng minh đã dùng nhầm <code>Dockerfile</code> hoặc tái dùng một tầng cache cũ',
            ),
            B(
              'Running <code>npx prisma validate</code> inside the finished image — it loads the generated client package and verifies that the embedded schema and the Rust query engine binary match the container\'s libc',
              'Chạy <code>npx prisma validate</code> bên trong ảnh đã dựng xong — nó nạp gói client đã sinh và kiểm tra rằng lược đồ nhúng bên trong cùng nhị phân query engine Rust khớp với thư viện libc của container',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Build, push and swap are all green because none of them loads the Rust engine: the registry accepts any image, and <code>docker compose up -d</code> returning success means STARTING succeeded, not running. The first time the client actually talks to the engine is where the platform mismatch surfaces — <em>Error loading shared library ld-linux-x86-64.so.2</em> — and the restart policy then hides it behind a loop while the deploy log says success. Doing that inside the finished image reproduces exactly that moment, with no database and no network — but only if the check WAITS. Measured on 6.19.3 (Lesson 11.1): <code>new PrismaClient()</code> on its own returned and printed "no error", then the engine load failed in the background and the process exited 1; a script that only constructs the client can report success. Awaiting <code>$connect()</code> puts the failure where the script can test it, and against an absent database "Can\'t reach database server" is the healthy answer, because it means the engine loaded. A health-endpoint smoke test after the swap also catches it, but only after the old container is already gone; the point of a pre-push gate is to fail the deploy instead of the site. <code>prisma validate</code> reads the schema file and never touches the engine binary, so it passes on a broken image. And the specific trigger is worth naming: <code>docker build .</code> means <code>-f Dockerfile</code> whatever compose says, so a repository with <code>Dockerfile</code>, <code>Dockerfile.backend</code> and <code>frontend/Dockerfile</code> will happily build a plausible image from the wrong recipe.',
            'Build, push và tráo đều xanh vì không bước nào trong đó NẠP engine Rust: registry nhận mọi ảnh, còn <code>docker compose up -d</code> trả về thành công nghĩa là KHỞI ĐỘNG thành công chứ không phải đang chạy. Lần đầu client thật sự nói chuyện với engine mới là chỗ lệch nền tảng lộ ra — <em>Error loading shared library ld-linux-x86-64.so.2</em> — rồi chính sách restart giấu nó sau một vòng lặp trong khi log deploy nói thành công. Làm việc đó bên trong ảnh đã hoàn thiện là tái hiện đúng khoảnh khắc ấy, không cần cơ sở dữ liệu và không cần mạng — nhưng chỉ khi phép kiểm biết CHỜ. Đo trên 6.19.3 (Bài 11.1): <code>new PrismaClient()</code> đứng một mình trả về và in "không lỗi", rồi engine nạp hỏng ở phía sau và tiến trình thoát mã 1; một script chỉ dựng client có thể báo thành công. Chờ <code>$connect()</code> đặt cú hỏng vào đúng chỗ script kiểm được, và khi không có database thì "Can\'t reach database server" là câu trả lời KHOẺ, vì nó nghĩa là engine đã nạp được. Một smoke test vào endpoint health sau khi tráo cũng bắt được, nhưng chỉ sau khi container cũ đã biến mất rồi; ý nghĩa của một chốt chặn trước khi đẩy là làm HỎNG LẦN DEPLOY thay vì làm hỏng cái web. <code>prisma validate</code> đọc tệp lược đồ và không bao giờ đụng tới engine nhị phân, nên nó xanh trên một ảnh hỏng. Và cái ngòi nổ cụ thể thì đáng gọi tên: <code>docker build .</code> nghĩa là <code>-f Dockerfile</code> bất kể compose nói gì, nên một kho có cả <code>Dockerfile</code>, <code>Dockerfile.backend</code> và <code>frontend/Dockerfile</code> sẽ vui vẻ dựng một ảnh trông rất hợp lý từ đúng cái công thức sai.',
          ),
        }),

        mcq({
          prompt: B(
            'A deploy is not atomic: for two seconds to two minutes, old containers and new containers both serve traffic. Which pair of consequences is right?',
            'Một lần deploy không phải nguyên tử: trong khoảng hai giây tới hai phút, container cũ và container mới cùng phục vụ. Cặp hệ quả nào ĐÚNG?',
          ),
          options: [
            B(
              'Swap containers first, then run <code>migrate deploy</code> — that way old code stays on its matching schema until replaced, and new code immediately triggers the migration on startup',
              'Tráo container trước rồi mới chạy <code>migrate deploy</code> — nhờ đó mã cũ luôn chạy trên lược đồ khớp với nó tới lúc bị thay, còn mã mới lập tức kích hoạt migration khi khởi động',
            ),
            B(
              'Migrate first, gate the swap on <code>migrate status</code>, keep migrations backward-compatible with old code, and never trigger two production-changing workflows from the same event',
              'Migrate trước, chặn bước tráo bằng <code>migrate status</code>, giữ migration tương thích ngược với mã cũ, và không bao giờ kích hoạt hai workflow thay đổi production từ cùng một sự kiện',
            ),
            B(
              'That overlap window only happens during rolling updates — configuring a blue-green swap switches traffic atomically at the load balancer, so schema compatibility between versions is unnecessary',
              'Cửa sổ chồng lấn ấy chỉ xảy ra khi tung bản cuốn chiếu — cấu hình tráo kiểu blue-green chuyển lưu lượng tức thì ở load balancer nên không cần tương thích lược đồ giữa hai phiên bản',
            ),
            B(
              'Run <code>prisma migrate deploy</code> inside the container entrypoint so code and schema can never drift — each starting replica applies whatever migrations it needs before serving requests',
              'Chạy <code>prisma migrate deploy</code> ngay trong entrypoint của container để mã và lược đồ không bao giờ lệch — mỗi bản sao tự áp những migration nó cần trước khi phục vụ request',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Migrate-then-swap is the right default because the resulting window — old code against a new schema — is one you can design for: make every migration additive, and old code simply ignores what it does not know about. Swap-then-migrate gives you new code querying columns that do not exist yet, which fails immediately and totally rather than on a conditional path. The entrypoint option is the worst of the three: scale to three replicas and three containers run <code>migrate deploy</code> at once, Prisma\'s advisory lock stops them corrupting each other but two of them then WAIT, and a slow migration becomes three failed health checks and a rollback. And the "same event" clause is the one this codebase learned the hard way: on 3 July 2026 two workflows both ran on every push to <code>main</code>, one swapping the container and one still applying migrations, and the feed returned 500 while the schema lagged the image. The structural fix was to make both manual-dispatch only, so deploying is a script you run rather than a side effect of pushing.',
            'Migrate-rồi-tráo là mặc định đúng vì cái cửa sổ nó tạo ra — mã cũ chạy trên lược đồ mới — là thứ bạn thiết kế được: hãy làm cho mọi migration đều là bổ sung, và mã cũ đơn giản là bỏ qua thứ nó không biết. Tráo-rồi-migrate cho bạn mã mới đi truy vấn những cột chưa tồn tại, và nó hỏng ngay lập tức và hỏng toàn bộ chứ không phải hỏng trên một nhánh có điều kiện. Lựa chọn entrypoint là tệ nhất trong ba: nhân lên ba bản sao là ba container cùng chạy <code>migrate deploy</code>, advisory lock của Prisma ngăn chúng phá nhau nhưng hai cái còn lại phải CHỜ, và một migration chậm biến thành ba lần health check trượt cộng một lần lùi bản. Còn mệnh đề "cùng một sự kiện" là điều kho mã này học bằng cách khó: ngày 03/07/2026 hai workflow cùng chạy ở mỗi lần push lên <code>main</code>, một cái tráo container còn một cái vẫn đang áp migration, và bảng tin trả 500 trong lúc lược đồ chạy sau cái ảnh. Cách vá mang tính cấu trúc là chuyển cả hai sang chỉ-chạy-tay, để việc deploy là một script bạn chạy chứ không phải một tác dụng phụ của việc push.',
          ),
        }),

        mcq({
          prompt: B(
            'A migration file with two statements fails on deploy:' + code(
              'ALTER TABLE "SocialPost" ADD COLUMN "score" INTEGER NOT NULL DEFAULT 0;\n' +
              'CREATE INDEX CONCURRENTLY "socialpost_author_created_idx"\n' +
              '  ON "SocialPost" ("authorId", "createdAt" DESC);',
            ) + code(
              'ERROR: CREATE INDEX CONCURRENTLY cannot run inside a transaction block',
            ) + 'Why did it fail, and what is the right way to handle it on a large table?',
            'Một tệp migration chứa hai câu lệnh thì hỏng lúc deploy:' + code(
              'ALTER TABLE "SocialPost" ADD COLUMN "score" INTEGER NOT NULL DEFAULT 0;\n' +
              'CREATE INDEX CONCURRENTLY "socialpost_author_created_idx"\n' +
              '  ON "SocialPost" ("authorId", "createdAt" DESC);',
            ) + code(
              'ERROR: CREATE INDEX CONCURRENTLY cannot run inside a transaction block',
            ) + 'Vì sao nó hỏng, và cách xử lý đúng trên một bảng lớn là gì?',
          ),
          options: [
            B(
              'Run <code>CREATE INDEX CONCURRENTLY</code> directly on production and leave it out of <code>prisma/migrations/</code> — Prisma only tracks tables and columns in migration history, so a hand-created index never causes drift or plan differences',
              'Chạy thẳng <code>CREATE INDEX CONCURRENTLY</code> trên production rồi bỏ nó ra khỏi <code>prisma/migrations/</code> — Prisma chỉ theo dõi bảng và cột trong lịch sử migration, nên chỉ mục tạo tay không gây trôi dạt hay lệch kế hoạch truy vấn',
            ),
            B(
              'Prisma does not support <code>CONCURRENTLY</code> and does not need to: declaring <code>@@index</code> in <code>schema.prisma</code> makes the PostgreSQL migration generator emit a non-blocking concurrent index build automatically by default',
              'Prisma không hỗ trợ <code>CONCURRENTLY</code> và cũng không cần: khai <code>@@index</code> trong <code>schema.prisma</code> làm bộ sinh migration trên PostgreSQL tự động phát ra lệnh dựng chỉ mục concurrent không chặn ghi theo mặc định',
            ),
            B(
              'Add <code>COMMIT;</code> as the first line of the same migration file so PostgreSQL closes the implicit transaction block before reaching <code>CREATE INDEX CONCURRENTLY</code> — that is the documented pattern for mixing DDL with concurrent index builds',
              'Thêm <code>COMMIT;</code> làm dòng đầu tiên của chính tệp migration đó để PostgreSQL đóng khối giao dịch ngầm trước khi tới <code>CREATE INDEX CONCURRENTLY</code> — đó là mẫu chính thức để ghép chung DDL với lệnh dựng chỉ mục concurrent',
            ),
            B(
              'PostgreSQL wraps multi-statement migration files in an implicit transaction, rejecting <code>CONCURRENTLY</code>; isolate it in its own single-statement migration — or run it by hand and mark it with <code>migrate resolve --applied</code>',
              'PostgreSQL bọc tệp migration nhiều câu lệnh trong giao dịch ngầm nên từ chối <code>CONCURRENTLY</code>; tách nó thành migration một câu duy nhất — hoặc chạy tay rồi đánh dấu bằng <code>migrate resolve --applied</code>',
            ),
          ],
          correct: 3,
          explanation: EX(
            'On PostgreSQL, Prisma sends a migration file through the simple-query protocol without wrapping a single statement in an explicit transaction: a migration file containing ONLY one <code>CREATE INDEX CONCURRENTLY</code> statement actually deploys cleanly on Prisma 6.19.3. The moment the file has TWO or more statements (even <code>COMMIT; CREATE INDEX CONCURRENTLY …;</code>), PostgreSQL treats the multi-statement string as non-top-level inside an implicit transaction block and rejects <code>CONCURRENTLY</code> with SQLSTATE <code>25001</code>. On a large table, you have two sound options that keep the index in migration history: split <code>CREATE INDEX CONCURRENTLY</code> into its own single-statement migration folder, OR — when you want to monitor a long build outside the deploy window — run the statement by hand on production, verify the index is valid, then add the matching migration and mark it with <code>migrate resolve --applied</code> as a planned runbook step. Either way, the index MUST end up in <code>prisma/migrations/</code>: an index created only on prod is drift, giving CI and fresh environments different query plans. Meanwhile, <code>@@index</code> in Prisma emits a plain blocking <code>CREATE INDEX</code> (fine on smaller tables, but blocks writes for tens of seconds on multi-million-row tables).',
            'Trên PostgreSQL, Prisma gửi tệp migration qua giao thức simple-query mà không bọc một câu lệnh đơn trong giao dịch tường minh: tệp migration chỉ chứa DUY NHẤT một câu <code>CREATE INDEX CONCURRENTLY</code> thật ra deploy thành công trên Prisma 6.19.3. Ngay khi tệp có từ HAI câu lệnh trở lên (kể cả viết <code>COMMIT; CREATE INDEX CONCURRENTLY …;</code>), PostgreSQL xem chuỗi nhiều câu lệnh đó là không ở mức cao nhất, bọc trong giao dịch ngầm và từ chối <code>CONCURRENTLY</code> với mã <code>25001</code>. Trên bảng lớn, có hai cách đúng đều giữ được chỉ mục trong lịch sử migration: tách <code>CREATE INDEX CONCURRENTLY</code> ra làm câu lệnh duy nhất trong một thư mục migration riêng, HOẶC — khi muốn chủ động theo dõi quá trình dựng kéo dài ngoài cửa sổ deploy — chạy tay trên production, kiểm tra chỉ mục hợp lệ rồi thêm migration khớp và đánh dấu bằng <code>migrate resolve --applied</code> theo đúng runbook. Dù theo cách nào, chỉ mục vẫn PHẢI nằm trong <code>prisma/migrations/</code>: chỉ mục chỉ có trên prod là trôi dạt, khiến CI và môi trường mới dựng nhận kế hoạch truy vấn khác. Còn <code>@@index</code> trong Prisma luôn sinh câu <code>CREATE INDEX</code> thường có chặn ghi (ổn với bảng nhỏ, nhưng sẽ chặn ghi hàng chục giây trên bảng hàng triệu hàng).',
          ),
        }),

        mcq({
          prompt: B(
            'Two lines are added to the top of a migration that touches a busy table. What do they buy?' + code(
              "SET lock_timeout = '3s';\n" +
              "SET statement_timeout = '30s';\n\n" +
              'ALTER TABLE "SocialPost" ADD COLUMN "score" INTEGER NOT NULL DEFAULT 0;',
            ),
            'Hai dòng được thêm lên đầu một migration đụng vào một bảng đang bận. Chúng mua được gì?' + code(
              "SET lock_timeout = '3s';\n" +
              "SET statement_timeout = '30s';\n\n" +
              'ALTER TABLE "SocialPost" ADD COLUMN "score" INTEGER NOT NULL DEFAULT 0;',
            ),
          ),
          options: [
            B(
              'Nothing useful here — adding a column with a constant default has been instant since PostgreSQL 11, so the <code>ALTER TABLE</code> takes no exclusive table lock and cannot block traffic',
              'Chẳng thêm lợi ích gì ở đây — thêm cột có mặc định hằng số đã tức thì từ PostgreSQL 11, nên câu <code>ALTER TABLE</code> không cần khoá độc quyền trên bảng và không thể chặn lưu lượng',
            ),
            B(
              'They cap how long the <code>ALTER</code> itself may rewrite rows — because adding a <code>NOT NULL DEFAULT 0</code> column rewrites every page of a large table, <code>statement_timeout</code> prevents disk exhaustion',
              'Chúng giới hạn thời gian câu <code>ALTER</code> tự viết lại dữ liệu — vì thêm cột <code>NOT NULL DEFAULT 0</code> phải viết lại từng trang của bảng lớn, <code>statement_timeout</code> ngăn đầy đĩa',
            ),
            B(
              'They turn a site outage into a failed migration: while <code>ALTER</code> waits for <code>ACCESS EXCLUSIVE</code> behind a slow query, every new <code>SELECT</code> queues behind it unless <code>lock_timeout</code> aborts it',
              'Chúng biến cú sập web thành migration hỏng: lúc <code>ALTER</code> chờ <code>ACCESS EXCLUSIVE</code> sau truy vấn chậm, mọi <code>SELECT</code> mới xếp hàng sau nó trừ khi <code>lock_timeout</code> cắt sớm',
            ),
            B(
              'They enable automatic retries in <code>migrate deploy</code>: when <code>lock_timeout</code> fires, PostgreSQL returns a retryable code and Prisma re-runs the migration file up to three times automatically',
              'Chúng bật cơ chế tự thử lại trong <code>migrate deploy</code>: khi <code>lock_timeout</code> nổ, PostgreSQL trả mã thử-lại-được và Prisma tự chạy lại tệp migration tối đa ba lần',
            ),
          ],
          correct: 2,
          explanation: EX(
            'The counter-intuitive part is that the <code>ALTER</code> is instant and still causes an outage. Adding a column with a constant default is metadata-only since PostgreSQL 11 — no table rewrite, milliseconds at any size. But it still needs <code>ACCESS EXCLUSIVE</code>, and if a long-running report is holding a weaker lock on the table, the <code>ALTER</code> waits politely — and every query that arrives after it queues behind the <code>ALTER</code>, not behind the report. Forty seconds of a slow query becomes forty seconds with no reads at all. <code>lock_timeout</code> makes the <code>ALTER</code> give up after three seconds with <em>canceling statement due to lock timeout</em>: the migration fails, the website is untouched, and you re-run it at a quiet moment. Nothing retries automatically — that is deliberate, because a retry loop against a held lock is the same outage with more steps. Worth pairing with the list of what actually rewrites a table: changing a column type, adding <code>NOT NULL</code> to an existing column, and adding a unique constraint or a foreign key, all of which scan the whole table under a lock.',
            'Chỗ phản trực giác là câu <code>ALTER</code> tức thì mà vẫn gây ra một cú sập. Thêm một cột với mặc định hằng số chỉ đụng siêu dữ liệu kể từ PostgreSQL 11 — không viết lại bảng, tính bằng mili giây với mọi cỡ. Nhưng nó vẫn cần <code>ACCESS EXCLUSIVE</code>, và nếu một báo cáo chạy lâu đang giữ một khoá yếu hơn trên bảng thì câu <code>ALTER</code> lịch sự đứng chờ — rồi mọi truy vấn tới sau nó đều xếp hàng phía sau CÂU ALTER chứ không phải phía sau cái báo cáo. Bốn mươi giây của một truy vấn chậm biến thành bốn mươi giây không đọc được gì cả. <code>lock_timeout</code> làm câu <code>ALTER</code> bỏ cuộc sau ba giây với <em>canceling statement due to lock timeout</em>: migration hỏng, website không suy suyển, và bạn chạy lại vào lúc vắng. Không có gì tự thử lại cả — điều đó là cố ý, vì một vòng thử lại đâm vào một cái khoá đang bị giữ chính là cùng cú sập ấy với nhiều bước hơn. Đáng ghép kèm danh sách những thứ THẬT SỰ viết lại bảng: đổi kiểu cột, thêm <code>NOT NULL</code> vào một cột đã có, và thêm một ràng buộc duy nhất hay một khoá ngoại — tất cả đều quét cả bảng dưới một cái khoá.',
          ),
        }),

        mcq({
          prompt: B(
            'Three scripts touch data outside the application: a seed, a data migration and a backfill. Which description matches all three?',
            'Ba loại script đụng vào dữ liệu ngoài ứng dụng: một tệp seed, một data migration và một script nạp bù. Mô tả nào khớp cả ba?',
          ),
          options: [
            B(
              'A seed is idempotent (<code>upsert</code>, fixed ids); a data migration runs once with a record; a backfill runs batched, resumable, with <code>--dry-run</code>',
              'Seed phải chạy lại được (<code>upsert</code>, id cố định); data migration chạy một lần có ghi nhận; backfill chạy theo lô, nối lại được và có <code>--dry-run</code>',
            ),
            B(
              'All three belong inside <code>prisma/migrations/</code> so <code>_prisma_migrations</code> tracks every seed, one-off data transform, and long-running backfill in one history',
              'Cả ba đều nên đặt trong <code>prisma/migrations/</code> để bảng <code>_prisma_migrations</code> ghi nhận trọn vẹn mọi seed, biến đổi dữ liệu và nạp bù chạy lâu trong một lịch sử',
            ),
            B(
              'They differ only in batch size: the same script with a larger <code>take</code> becomes a backfill, and Prisma executes all three automatically through <code>prisma db seed</code>',
              'Chúng chỉ khác kích thước lô: cùng một script tăng <code>take</code> lên là thành nạp bù, và Prisma tự động chạy cả ba thông qua lệnh <code>prisma db seed</code> trong mọi trường hợp',
            ),
            B(
              'A seed runs once at first deploy and must NOT be idempotent — wrapping inserts in <code>upsert</code> hides duplicate-key errors when reference rows already exist on production',
              'Một tệp seed chỉ chạy một lần ở lần deploy đầu và KHÔNG được idempotent — bọc lệnh chèn bằng <code>upsert</code> sẽ che mất lỗi trùng khoá khi dữ liệu tham chiếu đã có sẵn trên prod',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Three jobs with three different lifetimes, and conflating them is how a "seed" wipes production. A seed establishes reference data and gets run again — after a reset, on a new developer\'s machine, by <code>migrate dev</code> automatically — so it must be idempotent: <code>upsert</code> with stable ids rather than <code>create</code>. A data migration is a one-off transformation whose whole risk is running twice, so it needs a record that it ran; a small one belongs in the migration SQL, where <code>_prisma_migrations</code> is that record. A backfill is a data migration too large to sit inside a deploy: it holds locks and blocks the release, so it moves to a script that processes in batches of about a thousand, can resume where it stopped, and can be run with <code>--dry-run</code> first. The split to remember is that <strong>the migration changes the SHAPE and a script moves the DATA</strong> — add the nullable column in milliseconds, fill it over an hour while the site stays up, and add the <code>NOT NULL</code> in a later migration once the script has finished.',
            'Ba việc với ba vòng đời khác nhau, và gộp chúng lại là cách một tệp "seed" xoá sạch production. Một tệp seed thiết lập dữ liệu tham chiếu và SẼ được chạy lại — sau một lần reset, trên máy một lập trình viên mới, hoặc do <code>migrate dev</code> tự chạy — nên nó phải idempotent: dùng <code>upsert</code> với id ổn định thay vì <code>create</code>. Một data migration là một phép biến đổi một lần mà toàn bộ rủi ro nằm ở việc chạy hai lần, nên nó cần một bản ghi rằng nó đã chạy; cái nhỏ thì thuộc về chính SQL của migration, nơi <code>_prisma_migrations</code> chính là bản ghi ấy. Một script nạp bù là một data migration quá lớn để nằm trong một lần deploy: nó giữ khoá và chặn bản phát hành, nên nó dời ra thành một script xử lý theo lô khoảng một nghìn, nối lại được từ chỗ dừng, và chạy được với <code>--dry-run</code> trước. Chỗ phân chia cần nhớ là <strong>migration đổi HÌNH DẠNG còn script chuyển DỮ LIỆU</strong> — thêm cột cho phép null trong vài mili giây, đổ đầy nó trong một giờ trong lúc web vẫn chạy, rồi thêm <code>NOT NULL</code> ở một migration sau khi script đã xong.',
          ),
        }),

        mcq({
          prompt: B(
            'A team reads about <code>prisma generate --no-engine</code> and considers adopting it for a long-running container on a VPS whose database is in the same datacentre. What should they conclude?' + code(
              'npx prisma generate --no-engine\n' +
              '✔ Generated Prisma Client (engine=none)\n' +
              'node_modules/.prisma/client/  ->  4.1 MB   (no .node binary)',
            ),
            'Một nhóm đọc về <code>prisma generate --no-engine</code> và cân nhắc dùng nó cho một container chạy dài trên VPS, với cơ sở dữ liệu nằm cùng trung tâm dữ liệu. Họ nên kết luận gì?' + code(
              'npx prisma generate --no-engine\n' +
              '✔ Generated Prisma Client (engine=none)\n' +
              'node_modules/.prisma/client/  ->  4.1 MB   (không còn tệp .node)',
            ),
          ),
          options: [
            B(
              'Adopt it: dropping the 18 MB Rust binary eliminates libc and OpenSSL mismatch crashes while keeping direct TCP connections from the container straight to PostgreSQL',
              'Nên dùng: bỏ đi nhị phân Rust 18 MB vừa loại bỏ hẳn lỗi lệch libc và OpenSSL vừa giữ được kết nối TCP trực tiếp từ container thẳng tới PostgreSQL',
            ),
            B(
              'Skip it: an engineless client sends queries over HTTP to a hosted proxy, adding a network hop and vendor to solve serverless pooling limits a VPS container does not have',
              'Không nên dùng: client không engine gọi HTTP qua proxy thuê ngoài, thêm chặng mạng và nhà cung cấp để giải bài toán pool serverless mà container VPS không gặp',
            ),
            B(
              'Adopt it only on Alpine images: <code>--no-engine</code> is Prisma\'s recommended way to run natively on musl Linux, while <code>binaryTargets</code> is a legacy fallback for older images',
              'Chỉ nên dùng trên ảnh Alpine: <code>--no-engine</code> là cách chính thức của Prisma để chạy trên musl Linux, còn <code>binaryTargets</code> chỉ là cách dự phòng cũ cho các ảnh đời trước',
            ),
            B(
              'It makes no operational difference: when the <code>.node</code> engine is absent, Prisma downloads the matching binary automatically on container startup, shifting only where the 18 MB is paid',
              'Không khác gì khi vận hành: khi thiếu tệp engine <code>.node</code>, Prisma sẽ tự tải đúng bản nhị phân lúc container khởi động, nên cờ này chỉ đổi thời điểm phải trả 18 MB',
            ),
          ],
          correct: 1,
          explanation: EX(
            'The flag exists for Prisma Accelerate and the Data Proxy, where the point is that hundreds of short-lived function instances cannot each hold a pool against a hundred-connection database — the platform owns the engine and the pool, and the client talks HTTP to it. On a container with a database next door that is a network hop, a vendor in the data path and restrictions on <code>$queryRaw</code>, in exchange for solving a problem you do not have. The size argument is real and small: 18 MB out of a Node image that is 180 MB compressed matters on a serverless bundle with a 50 MB limit and is irrelevant on a long-running container. And nothing is downloaded at start — the engine is put in place by <code>prisma generate</code> at build time, which is exactly why <code>binaryTargets</code> has to name the platform the image will run on. Note also the Prisma 6 <code>prisma-client</code> generator, which emits into your source tree with ESM output: it changes where the JavaScript lands, not what the Rust binary needs.',
            'Cái cờ này sinh ra cho Prisma Accelerate và Data Proxy, nơi vấn đề là hàng trăm thực thể hàm sống ngắn không thể mỗi cái giữ một pool đối diện một cơ sở dữ liệu chỉ có một trăm kết nối — nền tảng sở hữu engine và pool, còn client nói HTTP tới nó. Trên một container có cơ sở dữ liệu nằm ngay cạnh thì đó là một chặng mạng, một nhà cung cấp nằm trong đường đi của dữ liệu, và những hạn chế với <code>$queryRaw</code>, đổi lại là giải một bài toán bạn không có. Lý lẽ về dung lượng thì có thật nhưng nhỏ: 18 MB trong một ảnh Node nén lại còn 180 MB thì đáng kể với một gói serverless giới hạn 50 MB và chẳng liên quan gì với một container chạy dài. Và không có gì được tải về lúc khởi động cả — engine được <code>prisma generate</code> đặt vào lúc build, và đó chính xác là lý do <code>binaryTargets</code> phải gọi tên đúng nền tảng mà cái ảnh sẽ chạy trên đó. Cũng để ý bộ sinh <code>prisma-client</code> của Prisma 6, thứ phát mã vào cây nguồn của bạn với đầu ra ESM: nó đổi chỗ JavaScript hạ cánh, chứ không đổi thứ mà cái nhị phân Rust cần.',
          ),
        }),

        // ── Chương 12 — Chẩn đoán ───────────────────────────────────────
        mcq({
          prompt: B(
            'Three connection failures were provoked on Prisma 6.19.3 — each surfacing on the app\'s first query, with no explicit <code>$connect()</code> (lazy connect) — and the caught error was inspected. The output is copied verbatim:' + code(
              'wrong password   -> PrismaClientInitializationError | code=undefined | errorCode=undefined\n' +
              'wrong port       -> PrismaClientInitializationError | code=undefined | errorCode=undefined\n' +
              'missing database -> PrismaClientInitializationError | code=undefined | errorCode=undefined\n\n' +
              'Object.getOwnPropertyNames(e)\n' +
              '  -> ["stack","message","clientVersion","errorCode","retryable","name"]\n\n' +
              '// for comparison, findUniqueOrThrow on a missing row:\n' +
              '  -> ["stack","message","code","meta","clientVersion","batchRequestIdx","name"]  code=P2025',
            ) + 'What does an error handler have to do with this class of failure?',
            'Ba cú hỏng kết nối được cố tình gây ra trên Prisma 6.19.3 — mỗi cú lộ ra ở truy vấn đầu tiên của ứng dụng, không gọi <code>$connect()</code> rõ ràng (kết nối lười) — rồi soi đối tượng lỗi bắt được. Kết quả chép nguyên văn:' + code(
              'sai mật khẩu     -> PrismaClientInitializationError | code=undefined | errorCode=undefined\n' +
              'sai cổng         -> PrismaClientInitializationError | code=undefined | errorCode=undefined\n' +
              'thiếu database   -> PrismaClientInitializationError | code=undefined | errorCode=undefined\n\n' +
              'Object.getOwnPropertyNames(e)\n' +
              '  -> ["stack","message","clientVersion","errorCode","retryable","name"]\n\n' +
              '// để đối chiếu, findUniqueOrThrow trên một hàng không tồn tại:\n' +
              '  -> ["stack","message","code","meta","clientVersion","batchRequestIdx","name"]  code=P2025',
            ) + 'Một error handler phải làm gì với lớp hỏng hóc này?',
          ),
          options: [
            B(
              'Branch on <code>e.errorCode</code> instead of <code>e.code</code> — that property is populated with <code>P1000</code>, <code>P1001</code>, or <code>P1003</code> even on lazy-connect query failures',
              'Rẽ nhánh theo <code>e.errorCode</code> thay vì <code>e.code</code> — thuộc tính này luôn mang <code>P1000</code>, <code>P1001</code> hay <code>P1003</code> kể cả khi lỗi xảy ra ở truy vấn kết nối lười',
            ),
            B(
              'Match <code>instanceof Prisma.PrismaClientInitializationError</code> as a connection/setup failure — here <code>errorCode</code> is <code>undefined</code>, so log <code>e.message</code> to tell the causes apart',
              'Bắt qua <code>instanceof Prisma.PrismaClientInitializationError</code> như lỗi kết nối/cấu hình — <code>errorCode</code> là <code>undefined</code> nên phải log <code>e.message</code> để phân biệt',
            ),
            B(
              'Catch it as <code>PrismaClientKnownRequestError</code>, which is its parent class in Prisma 6, and inspect <code>e.code</code> and <code>e.meta</code> from there to classify the connection failure',
              'Bắt nó dưới dạng <code>PrismaClientKnownRequestError</code> — lớp cha của nó ở Prisma 6 — rồi đọc <code>e.code</code> và <code>e.meta</code> từ đó để phân loại cú hỏng kết nối',
            ),
            B(
              'Retry it automatically: the <code>retryable</code> property is present on the error instance, so the handler should back off and reconnect rather than logging or classifying the cause',
              'Tự động thử lại: thuộc tính <code>retryable</code> có mặt trên đối tượng lỗi, nên handler chỉ cần lùi lại rồi kết nối lại thay vì ghi log hay phân loại nguyên nhân',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Measured, and it undercuts the chapter\'s own advice of "read the error code, not the sentence" for exactly the class where you most want a code. <code>PrismaClientKnownRequestError</code> is well behaved — <code>code: \'P2025\'</code>, a populated <code>meta</code>, and a clean branch in your handler. <code>PrismaClientInitializationError</code> declares an <code>errorCode</code> property and leaves it <code>undefined</code> for all three causes; <code>code</code> does not exist at all, and <code>retryable</code> is undefined too. It is also not a subclass of <code>KnownRequestError</code> — the prototype chain is <code>PrismaClientInitializationError &lt;- Error</code>. So the practical handling is: narrow by CLASS, log the full message because it is the only thing carrying the distinction (<em>Please make sure to provide valid database credentials</em> / <em>Please make sure your database server is running at `localhost:55999`</em> / <em>Database `khongco` does not exist</em>), and treat the whole class as a connection or configuration failure (alerting ops / returning 503, or failing fast at boot with an explicit <code>$connect()</code>) rather than a per-request query bug. One measured nuance (Lesson 12.2): the same three failures raised by an explicit <code>await prisma.$connect()</code> at startup DO carry <code>errorCode</code> P1000 / P1001 / P1003 — a good reason to connect explicitly at boot, but not something a handler for lazy-connect failures can rely on, which is why "branch on <code>e.errorCode</code>" fails here. The wider lesson: verify what an error object actually carries before writing a branch on it — <code>Object.getOwnPropertyNames(e)</code> takes two seconds.',
            'Đo thật, và nó phản lại chính lời khuyên của chương — "đọc mã lỗi, đừng đọc câu chữ" — đúng ở cái lớp mà bạn khao khát một mã nhất. <code>PrismaClientKnownRequestError</code> thì ngoan: <code>code: \'P2025\'</code>, một <code>meta</code> có nội dung, và một nhánh gọn gàng trong handler của bạn. <code>PrismaClientInitializationError</code> thì khai một thuộc tính <code>errorCode</code> rồi để nó <code>undefined</code> với cả ba nguyên nhân; <code>code</code> hoàn toàn không tồn tại, và <code>retryable</code> cũng undefined. Nó cũng không phải lớp con của <code>KnownRequestError</code> — chuỗi prototype là <code>PrismaClientInitializationError &lt;- Error</code>. Nên cách xử lý thực tế là: thu hẹp theo LỚP, ghi log trọn câu chữ vì đó là thứ duy nhất mang sự phân biệt (<em>Please make sure to provide valid database credentials</em> / <em>Please make sure your database server is running at `localhost:55999`</em> / <em>Database `khongco` does not exist</em>), và coi cả lớp ấy là lỗi kết nối hoặc cấu hình (cảnh báo vận hành / trả 503, hoặc kết nối tường minh bằng <code>$connect()</code> để dừng sớm lúc khởi động) chứ không phải lỗi truy vấn của từng request. Một sắc thái đo được (Bài 12.2): cũng ba cú hỏng ấy mà do một lời <code>await prisma.$connect()</code> tường minh lúc khởi động gây ra thì CÓ mang <code>errorCode</code> P1000 / P1001 / P1003 — một lý do tốt để kết nối rõ ràng lúc boot, nhưng không phải thứ mà handler cho các cú hỏng kết nối lười dựa vào được, và đó là lý do "rẽ nhánh theo <code>e.errorCode</code>" hỏng ở đây. Bài học rộng hơn: hãy KIỂM xem một đối tượng lỗi thật sự mang gì trước khi viết một nhánh dựa trên nó — <code>Object.getOwnPropertyNames(e)</code> mất hai giây.',
          ),
        }),

        mcq({
          prompt: B(
            'An API that has been stable for weeks suddenly starts failing ("the API is broken"), with a mix of 500s, timeouts, and some routes still returning 200. Before chasing individual errors, what is the FIRST question, and what triage order follows?',
            'Một API đã chạy ổn hàng tuần bỗng dưng hỏng ("cái API chết rồi"), lẫn lộn lỗi 500, hết giờ, trong khi vài route vẫn trả 200. Trước khi đuổi theo từng lỗi lẻ, câu hỏi ĐẦU TIÊN là gì và thứ tự phân loại tiếp theo ra sao?',
          ),
          options: [
            B(
              'First: count error codes over the last fifteen minutes and fix whichever code appears most often — the loudest code is always the root cause, so checking recent deploys or container state first just wastes time',
              'Trước hết: đếm mã lỗi trong mười lăm phút gần nhất rồi sửa đúng cái mã xuất hiện nhiều nhất — mã ồn ào nhất luôn là nguyên nhân gốc, nên kiểm tra deploy gần đây hay trạng thái container trước chỉ mất giờ',
            ),
            B(
              'First: what CHANGED (<code>git log</code>, container age, <code>migrate status</code>); then check process health, DB reachability, schema state, slow vs failing, and blast radius',
              'Trước hết: cái gì vừa THAY ĐỔI (<code>git log</code>, thời gian tạo container, <code>migrate status</code>); rồi mới kiểm tiến trình, kết nối DB, lược đồ, chậm hay hỏng, và phạm vi ảnh hưởng',
            ),
            B(
              'First: restart the container immediately to restore traffic, then investigate from the logs left behind — availability comes before diagnosis, and the log driver already persisted all diagnostic state',
              'Trước hết: khởi động lại container ngay để khôi phục dịch vụ, rồi mới điều tra từ log còn lại — ưu tiên mở lại dịch vụ trước chẩn đoán, và trình điều khiển log đã lưu sẵn mọi trạng thái cần thiết',
            ),
            B(
              'First: inspect the connection pool via <code>$metrics</code> and <code>pg_stat_activity</code>, because <code>P2024</code> is the most frequent Prisma production error and pool exhaustion sits upstream of nearly every other symptom',
              'Trước hết: soi connection pool bằng <code>$metrics</code> và <code>pg_stat_activity</code>, vì <code>P2024</code> là lỗi Prisma phổ biến nhất trên production và cạn pool nằm ở thượng nguồn của gần như mọi triệu chứng khác',
            ),
          ],
          correct: 1,
          explanation: EX(
            'A database that has been fine for weeks does not spontaneously break; something moved — a deploy, a migration, a config change, a volume crossing a threshold, a certificate expiring. Three commands establish what, and they eliminate most of the search space before you have formed a theory. Grouping logs by error frequency and fixing the loudest code fails in real incidents because cascading symptoms drown out the root cause (one <code>P1001</code> or pending migration triggers hundreds of downstream timeouts or <code>P2024</code>s) — and a crash-looping container or silent slowdown may emit no useful error code at all. The ordered triage after "what changed?" separates incidents that look identical to users: a container in <code>Restarting</code> is an engine problem, a failed <code>SELECT 1</code> separates Prisma from the network from PostgreSQL, pending migrations explain why some routes return 200 while others 500, and SLOW versus FAILING splits two different investigations. Restarting first is the expensive mistake: it clears connection state, in-memory metrics, and stuck queries, only for the incident to return hours later. Capture first, restart second.',
            'Một cơ sở dữ liệu đã chạy tốt hàng tuần thì không tự dưng hỏng; có thứ gì đó đã dịch chuyển — một lần deploy, một migration, một thay đổi cấu hình, một volume vượt ngưỡng, một chứng chỉ hết hạn. Ba câu lệnh xác lập được thứ đó và loại bỏ phần lớn không gian tìm kiếm trước khi bạn kịp dựng giả thuyết. Gom log theo tần suất rồi sửa mã ồn ào nhất hay dẫn sai đường trong sự cố thật, vì triệu chứng dây chuyền luôn lấn át nguyên nhân gốc (một cú <code>P1001</code> hay một migration chưa áp đẻ ra hàng trăm lỗi hết giờ hoặc <code>P2024</code>) — chưa kể container đang vòng khởi động lại hoặc hệ thống chỉ chậm đi có thể chẳng phát ra mã lỗi hữu ích nào. Quy trình phân loại có thứ tự sau câu "gì vừa đổi?" tách bạch các sự cố trông giống hệt nhau với người dùng: container đang <code>Restarting</code> là lỗi engine, lệnh <code>SELECT 1</code> hỏng tách Prisma khỏi mạng khỏi PostgreSQL, migration đang chờ giải thích vì sao vài route trả 200 còn vài route trả 500, và CHẬM so với HỎNG dẫn sang hai hướng điều tra khác nhau. Khởi động lại trước là sai lầm tốn kém vì nó xoá sạch trạng thái kết nối, số đo bộ nhớ và truy vấn đang kẹt, rồi sự cố tái diễn vài giờ sau đó. Ghi lại trước, khởi động lại sau.',
          ),
        }),

        mcq({
          prompt: B(
            'Three <code>migrate diff</code> invocations (Prisma 6.19.3) answer three different questions. Which mapping is right?' + code(
              '1  --from-migrations ./prisma/migrations  --to-url "$DATABASE_URL"  --shadow-database-url "$SHADOW_URL"\n' +
              '2  --from-schema-datasource prisma/schema.prisma --to-schema-datamodel prisma/schema.prisma\n' +
              '3  --from-migrations ./prisma/migrations  --to-schema-datamodel prisma/schema.prisma  --shadow-database-url "$SHADOW_URL"',
            ),
            'Ba cách gọi <code>migrate diff</code> (Prisma 6.19.3) trả lời ba câu hỏi khác nhau. Ánh xạ nào ĐÚNG?' + code(
              '1  --from-migrations ./prisma/migrations  --to-url "$DATABASE_URL"  --shadow-database-url "$SHADOW_URL"\n' +
              '2  --from-schema-datasource prisma/schema.prisma --to-schema-datamodel prisma/schema.prisma\n' +
              '3  --from-migrations ./prisma/migrations  --to-schema-datamodel prisma/schema.prisma  --shadow-database-url "$SHADOW_URL"',
            ),
          ),
          options: [
            B(
              '1 = history vs live DB (manual prod edits); 2 = live DB vs <code>schema.prisma</code>; 3 = history vs schema (previewing the next migration SQL). 1 and 3 replay into the shadow DB you pass, all three only READ the target, and output turns <code>from</code> into <code>to</code>',
              '1 = lịch sử với DB thật (sửa tay trên prod); 2 = DB thật với <code>schema.prisma</code>; 3 = lịch sử với lược đồ (xem trước SQL của migration mới). 1 và 3 phát lại vào shadow DB bạn cấp, cả ba chỉ ĐỌC đích, và SQL biến <code>from</code> thành <code>to</code>',
            ),
            B(
              'All three answer the same drift question via different inputs; the only difference is cost, and form 2 is fastest because <code>--from-schema-datasource</code> reads the local <code>schema.prisma</code> file without opening a database connection at all',
              'Cả ba trả lời cùng câu hỏi trôi dạt bằng ba nguồn vào khác nhau; chỉ khác chi phí, và dạng 2 nhanh nhất vì <code>--from-schema-datasource</code> chỉ đọc tệp <code>schema.prisma</code> cục bộ chứ không mở kết nối tới cơ sở dữ liệu',
            ),
            B(
              '1 and 3 automatically create a temporary shadow database on the production server, so they require a production role with <code>CREATE DATABASE</code> and risk leaving a stray database behind; only form 2 is safe to run during an incident',
              '1 và 3 tự động tạo một shadow database tạm ngay trên máy chủ production, nên đòi hỏi tài khoản production có quyền <code>CREATE DATABASE</code> và dễ để lại database rác; chỉ có dạng 2 là an toàn để chạy trong lúc sự cố',
            ),
            B(
              'The emitted SQL always transforms the <code>to</code> state back into the <code>from</code> state, so all three commands must be read in reverse — meaning an empty diff is ambiguous rather than clean, and you must swap arguments to inspect real drift',
              'Đoạn SQL phát ra luôn biến trạng thái <code>to</code> ngược về trạng thái <code>from</code>, nên cả ba lệnh đều phải đọc ngược lại — nghĩa là kết quả rỗng thì mập mờ chứ không hẳn sạch, và bạn phải đảo hai tham số mới thấy trôi dạt thật',
            ),
          ],
          correct: 0,
          explanation: EX(
            '<code>migrate diff</code> is the tool that makes the rest of diagnosis possible, and its whole power is that <code>--from</code> and <code>--to</code> are independent. Reading the output the right way round matters: it is the SQL that would turn the FROM state into the TO state, so form 2 printing <code>DROP INDEX "posts_title_trgm"</code> means the database HAS an index your schema does not — and running that SQL would delete a deliberate hand-written addition. Empty output is the answer you want in forms 1 and 2. Measured on 6.19.3 with one index added by hand: form 1 printed <code>CREATE INDEX "tay_idx"</code>, form 2 printed <code>DROP INDEX "tay_idx"</code> — and <code>migrate status</code> still said "Database schema is up to date!", because it compares migration names, not schemas. Three practical notes. Forms 1 and 3 do NOT create a shadow database for you: without <code>--shadow-database-url</code> they stop with "You must pass the --shadow-database-url if you want to diff a migrations directory", and the URL you pass gets overwritten — point it at a throwaway database, never at production. The flag for a live database is <code>--to-url</code> / <code>--from-url</code>; <code>--to-database-url</code>, which older notes still show, is rejected by 6.19.3 as "unknown or unexpected option". Form 1 is the one to reach for when you suspect somebody changed production by hand, and it only reads the target, so it is safe mid-incident — as are <code>migrate status</code>, <code>validate</code>, <code>$metrics</code> and every <code>pg_stat</code> view. The three that are NOT safe are <code>db pull</code> (rewrites your schema file, losing <code>@map</code> names it cannot infer, relation labels and comments), <code>studio</code> (edits production rows with two clicks over an unauthenticated local server), and anything that applies a migration.',
            '<code>migrate diff</code> là công cụ làm cho phần còn lại của việc chẩn đoán trở nên khả thi, và toàn bộ sức mạnh của nó nằm ở chỗ <code>--from</code> và <code>--to</code> độc lập với nhau. Đọc kết quả đúng chiều là quan trọng: đó là đoạn SQL biến trạng thái FROM thành trạng thái TO, nên dạng 2 mà in ra <code>DROP INDEX "posts_title_trgm"</code> thì nghĩa là cơ sở dữ liệu ĐANG CÓ một chỉ mục mà lược đồ của bạn không có — và chạy đoạn SQL ấy sẽ xoá mất một thứ được thêm bằng tay có chủ đích. Kết quả rỗng là câu trả lời bạn muốn ở dạng 1 và dạng 2. Đo trên 6.19.3 với một chỉ mục thêm bằng tay: dạng 1 in <code>CREATE INDEX "tay_idx"</code>, dạng 2 in <code>DROP INDEX "tay_idx"</code> — còn <code>migrate status</code> vẫn nói "Database schema is up to date!", vì nó so TÊN migration chứ không so lược đồ. Ba ghi chú thực tế. Dạng 1 và 3 KHÔNG tự tạo shadow database cho bạn: thiếu <code>--shadow-database-url</code> thì chúng dừng với "You must pass the --shadow-database-url if you want to diff a migrations directory", và URL bạn đưa vào sẽ bị ghi đè — hãy trỏ nó vào một database dùng-một-lần, đừng bao giờ trỏ vào production. Cờ cho một database đang chạy là <code>--to-url</code> / <code>--from-url</code>; <code>--to-database-url</code> mà ghi chép cũ vẫn chép thì 6.19.3 từ chối với "unknown or unexpected option". Dạng 1 là cái để với tới khi bạn nghi có người sửa production bằng tay, và nó chỉ ĐỌC đích nên an toàn giữa lúc sự cố — cũng như <code>migrate status</code>, <code>validate</code>, <code>$metrics</code> và mọi khung nhìn <code>pg_stat</code>. Ba thứ KHÔNG an toàn là <code>db pull</code> (viết đè tệp lược đồ của bạn, làm mất các tên <code>@map</code> nó không suy ra được, nhãn quan hệ và chú thích), <code>studio</code> (sửa hàng trên production bằng hai cú bấm qua một máy chủ web cục bộ không xác thực), và bất cứ thứ gì áp một migration.',
          ),
        }),

        mcq({
          prompt: B(
            'Two snapshots are taken during an incident. Which one answers a question the other cannot?' + code(
              '-- A\n' +
              'SELECT pid, state, now() - state_change AS lau, left(query, 60)\n' +
              'FROM pg_stat_activity WHERE state != \'idle\' ORDER BY lau DESC;\n\n' +
              '-- B\n' +
              'SELECT bi.pid, left(bi.query,40) AS bi_chan, ch.pid AS ke_chan, left(ch.query,40)\n' +
              'FROM pg_stat_activity bi\n' +
              'JOIN LATERAL unnest(pg_blocking_pids(bi.pid)) AS b(pid) ON true\n' +
              'JOIN pg_stat_activity ch ON ch.pid = b.pid\n' +
              'WHERE cardinality(pg_blocking_pids(bi.pid)) > 0;',
            ),
            'Hai ảnh chụp được lấy trong lúc sự cố. Cái nào trả lời được một câu hỏi mà cái kia không trả lời nổi?' + code(
              '-- A\n' +
              'SELECT pid, state, now() - state_change AS lau, left(query, 60)\n' +
              'FROM pg_stat_activity WHERE state != \'idle\' ORDER BY lau DESC;\n\n' +
              '-- B\n' +
              'SELECT bi.pid, left(bi.query,40) AS bi_chan, ch.pid AS ke_chan, left(ch.query,40)\n' +
              'FROM pg_stat_activity bi\n' +
              'JOIN LATERAL unnest(pg_blocking_pids(bi.pid)) AS b(pid) ON true\n' +
              'JOIN pg_stat_activity ch ON ch.pid = b.pid\n' +
              'WHERE cardinality(pg_blocking_pids(bi.pid)) > 0;',
            ),
          ),
          options: [
            B(
              'Snapshot A, because it captures <code>idle in transaction</code> sessions while B explicitly excludes them, making A the only query that can spot the holder behind a <code>P2024</code> pool timeout',
              'Ảnh chụp A, vì nó giữ lại các phiên <code>idle in transaction</code> trong khi B loại chúng ra, nên chỉ A mới tìm được phiên giữ kết nối đằng sau lỗi hết giờ pool <code>P2024</code>',
            ),
            B(
              'Neither — B simply joins <code>pg_stat_activity</code> back to itself, returning a subset of the same sessions, so anything B reveals can already be inferred by sorting A carefully',
              'Chẳng cái nào — B chỉ nối <code>pg_stat_activity</code> với chính nó để trả về tập con của cùng các phiên ấy, nên mọi thứ B chỉ ra đều suy được khi sắp xếp kỹ kết quả của A',
            ),
            B(
              'Snapshot B — <code>pg_blocking_pids</code> shows WHO is blocking whom, which A cannot, revealing an <code>ALTER TABLE</code> waiting on a slow <code>SELECT</code> while newer reads queue behind the <code>ALTER</code>',
              'Ảnh chụp B — <code>pg_blocking_pids</code> chỉ rõ AI đang chặn ai, điều A không làm được, lộ ra câu <code>ALTER TABLE</code> chờ <code>SELECT</code> chậm trong khi mọi lệnh đọc mới xếp hàng sau <code>ALTER</code>',
            ),
            B(
              'Snapshot B, because it is the only snapshot that sees through a connection pooler: <code>pg_stat_activity</code> collapses pooled clients into one row while <code>pg_blocking_pids</code> maps them to real backends',
              'Ảnh chụp B, vì nó là ảnh chụp duy nhất nhìn xuyên qua connection pooler: <code>pg_stat_activity</code> gộp các client dùng pool vào một hàng còn <code>pg_blocking_pids</code> ánh xạ chúng ra backend thật',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Both read the same view; the difference is the join. <code>pg_stat_activity</code> alone gives you a list of what is running and for how long, which is enough to spot an <code>idle in transaction</code> session holding connections — the usual cause of <code>P2024</code>, and the reason twenty-eight of them is never a pool-SIZE problem. What it cannot show is the dependency: <code>pg_blocking_pids(pid)</code> returns the processes actually blocking a given one, and joining back gives you both statements side by side. That matters most for the lock-queue case, where the blocked statement and the ultimate cause are different queries and the damage is done by a third party — everything arriving after a waiting <code>ALTER TABLE</code> queues behind the <code>ALTER</code>, including plain reads. Four views cover most incidents: <code>pg_stat_activity</code> for who is connected, <code>pg_blocking_pids</code> for who blocks whom, <code>pg_stat_user_tables</code> for what is being scanned instead of indexed, and <code>pg_stat_statements</code> for what is slow cumulatively. All four are read-only.',
            'Cả hai đều đọc cùng một khung nhìn; khác biệt nằm ở phép nối. Riêng <code>pg_stat_activity</code> cho bạn danh sách những gì đang chạy và chạy bao lâu, đủ để phát hiện một phiên <code>idle in transaction</code> đang giữ kết nối — nguyên nhân quen thuộc của <code>P2024</code>, và là lý do hai mươi tám cái như thế không bao giờ là vấn đề KÍCH THƯỚC pool. Thứ nó không chỉ ra được là quan hệ phụ thuộc: <code>pg_blocking_pids(pid)</code> trả về những tiến trình thật sự đang chặn một tiến trình cho trước, và nối ngược lại thì bạn có cả hai câu lệnh nằm cạnh nhau. Điều đó quan trọng nhất ở ca hàng đợi khoá, nơi câu lệnh bị chặn và nguyên nhân cuối cùng là hai truy vấn khác nhau còn thiệt hại thì do một bên thứ ba gây ra — mọi thứ tới sau một câu <code>ALTER TABLE</code> đang chờ đều xếp hàng sau CÂU ALTER, kể cả những phép đọc trơn. Bốn khung nhìn phủ được phần lớn sự cố: <code>pg_stat_activity</code> cho biết ai đang kết nối, <code>pg_blocking_pids</code> cho biết ai chặn ai, <code>pg_stat_user_tables</code> cho biết bảng nào đang bị quét thay vì dùng chỉ mục, và <code>pg_stat_statements</code> cho biết cái gì chậm khi cộng dồn. Cả bốn đều chỉ đọc.',
          ),
        }),

        mcq({
          prompt: B(
            'No errors anywhere. Latency is normal. Users report that soft-deleted posts are showing up in search results and that an invoice total displays <code>249000100</code> instead of <code>249100</code>. Which reading is right?',
            'Không lỗi ở đâu cả. Độ trễ bình thường. Người dùng báo rằng bài đã xoá mềm vẫn hiện trong kết quả tìm kiếm, và một hoá đơn hiển thị tổng <code>249000100</code> thay vì <code>249100</code>. Cách đọc nào ĐÚNG?',
          ),
          options: [
            B(
              'Silent wrong-answer bugs with classic Prisma causes: raw SQL bypasses a soft-delete extension, and <code>Decimal + number</code> silently concatenates strings instead of adding — neither throws an error',
              'Lỗi trả sai kết quả âm thầm ứng với hai cái bẫy Prisma quen thuộc: SQL thô đi vòng qua extension xoá mềm, còn <code>Decimal + number</code> nối chuỗi âm thầm thay vì cộng số — không cái nào ném lỗi',
            ),
            B(
              'Both symptoms indicate table corruption from a partially applied migration that skipped constraints; run <code>migrate diff --from-migrations</code> against production and expect missing schema objects',
              'Cả hai triệu chứng cho thấy dữ liệu bị hỏng do một migration áp dở đã bỏ sót ràng buộc; hãy chạy <code>migrate diff --from-migrations</code> trên production và chờ thấy các đối tượng lược đồ bị thiếu',
            ),
            B(
              'Green error rates and normal latency mean the query layer is healthy and both tickets are likely client-side caching or user error; wait for exact browser reproduction steps before inspecting server code',
              'Tỷ lệ lỗi xanh và độ trễ bình thường nghĩa là tầng truy vấn khoẻ mạnh và hai phản hồi kia nhiều khả năng do cache trình duyệt hoặc người dùng nhầm; hãy chờ các bước tái hiện trước khi xem mã server',
            ),
            B(
              'Both are UTC/timezone mismatches: the soft-delete filter compares <code>deletedAt</code> against a local-time string, while the invoice total sums line items across a midnight UTC day boundary',
              'Cả hai đều là lệch múi giờ UTC: bộ lọc xoá mềm so <code>deletedAt</code> với chuỗi giờ địa phương, còn tổng hoá đơn cộng gộp các dòng hàng vắt qua ranh giới nửa đêm UTC',
            ),
          ],
          correct: 0,
          explanation: EX(
            'This is the silent wrong-answer failure mode (failure shape 7 in the chapter) that people miss because every monitoring signal is green. Its members are worth keeping as a checklist. WRONG ROWS: a soft-delete or tenant filter enforced by a <code>query</code> extension does not reach <code>$queryRaw</code>, and does not reach a nested read on another model inside an <code>include</code> either. WRONG NUMBERS: <code>Decimal</code> plus a number concatenates because JavaScript falls back to string when either side is an object — turning <code>Decimal(249000) + 100</code> into <code>\'249000100\'</code> instead of <code>249100</code> without throwing — while <code>count(*)</code> from a raw query is a <code>bigint</code> that throws only at <code>res.json</code>. WRONG TIMES: everything is UTC in the database and <code>Date</code> is UTC in JavaScript, so "off by seven hours" is a formatting layer, never a Prisma bug. SLOW BUT NOT BROKEN: chapter 9, and the instruction is to measure rather than tune the pool. And "it was working yesterday" sends you back to question zero — the absence of an error is not the absence of a deploy.',
            'Đây là kiểu hỏng trả sai kết quả âm thầm (hình dạng hỏng hóc thứ 7 trong giáo trình) mà người ta dễ bỏ sót vì mọi tín hiệu giám sát đều xanh. Các trường hợp của nó đáng giữ làm danh sách kiểm. SAI HÀNG: một bộ lọc xoá mềm hay lọc theo khách thuê do extension <code>query</code> ép buộc thì không với tới <code>$queryRaw</code>, và cũng không với tới phép đọc lồng trên model khác bên trong một <code>include</code>. SAI SỐ: <code>Decimal</code> cộng một số sẽ thành nối chuỗi vì JavaScript rơi về chuỗi khi một vế là object — biến <code>Decimal(249000) + 100</code> thành <code>\'249000100\'</code> thay vì <code>249100</code> mà không ném lỗi — còn <code>count(*)</code> từ truy vấn thô là <code>bigint</code> chỉ ném lỗi ở <code>res.json</code>. SAI GIỜ: mọi thứ trong cơ sở dữ liệu là UTC và <code>Date</code> trong JavaScript cũng là UTC, nên "lệch bảy tiếng" là chuyện của tầng định dạng chứ không phải lỗi Prisma. CHẬM CHỨ KHÔNG HỎNG: chương 9, hãy ĐO chứ đừng đi chỉnh pool. Còn "hôm qua nó vẫn chạy" đẩy bạn về câu hỏi số không — không có lỗi không đồng nghĩa với không có lần deploy nào.',
          ),
        }),

        mcq({
          prompt: B(
            'A team wires up monitoring. On Prisma 6.19.3 the first attempt fails:' + code(
              'const m = await prisma.$metrics.json();',
            ) + code(
              'PrismaClientValidationError: `metrics` preview feature must be enabled\n' +
              'in order to access metrics API',
            ) + 'Once it works, which single number is the one to alert on, and where does the endpoint belong?',
            'Một nhóm dựng phần giám sát. Trên Prisma 6.19.3 lần thử đầu tiên hỏng:' + code(
              'const m = await prisma.$metrics.json();',
            ) + code(
              'PrismaClientValidationError: `metrics` preview feature must be enabled\n' +
              'in order to access metrics API',
            ) + 'Khi nó chạy được rồi, con số DUY NHẤT nào đáng đặt cảnh báo, và cái endpoint ấy thuộc về đâu?',
          ),
          options: [
            B(
              '<code>prisma_pool_connections_open</code>, alerted when it reaches <code>connection_limit</code> — every open connection is actively running a query, so hitting the limit defines saturation; expose <code>/metrics</code> publicly for external uptime probers',
              '<code>prisma_pool_connections_open</code>, cảnh báo khi chạm <code>connection_limit</code> — mỗi kết nối mở đều đang chạy truy vấn nên chạm trần là bão hoà; mở công khai <code>/metrics</code> để bộ dò bên ngoài đọc được',
            ),
            B(
              '<code>prisma_client_queries_total</code>, alerted whenever it jumps above a multiple of the seven-day moving average — that is the earliest threshold-free signal and catches new N+1 regressions without exposing sensitive endpoint metadata',
              '<code>prisma_client_queries_total</code>, cảnh báo khi vọt quá bội số của trung bình trượt bảy ngày — đó là tín hiệu sớm nhất không cần ngưỡng cố định và bắt được lỗi N+1 mới mà không lo lộ thông tin hạ tầng',
            ),
            B(
              'Enable <code>previewFeatures = ["metrics"]</code> and regenerate; alert when <code>prisma_client_queries_wait</code> stays above zero for five minutes, and keep <code>/metrics</code> internal-only',
              'Bật <code>previewFeatures = ["metrics"]</code> rồi generate lại; cảnh báo khi <code>prisma_client_queries_wait</code> lớn hơn không suốt năm phút, và chỉ buộc <code>/metrics</code> trong mạng nội bộ',
            ),
            B(
              'The <code>$metrics</code> API requires a paid Prisma Accelerate plan, so self-hosted apps must scrape <code>pg_stat_activity</code> from a sidecar and alert whenever <code>active</code> exceeds half of <code>max_connections</code>',
              'API <code>$metrics</code> đòi gói trả phí Prisma Accelerate, nên ứng dụng tự vận hành phải quét <code>pg_stat_activity</code> từ sidecar và cảnh báo mỗi khi số phiên <code>active</code> vượt một nửa <code>max_connections</code>',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Measured: the preview flag is still required on 6.19.3, and the error says so plainly. Measured too (Lesson 12.4): once it is on, <code>prisma validate</code> warns <em>Preview feature "metrics" is deprecated. It will be removed in a future version of Prisma.</em> It still works, but plan a second source for the same panels — your own counters around the client, OpenTelemetry, and <code>pg_stat_activity</code> for connection state. Of the gauges it then exposes, <code>prisma_client_queries_wait</code> is the one worth waking someone for, precisely because its healthy value is exactly zero — there is no baseline to learn and no seasonal variation, so a sustained positive number is unambiguous and it fires before users notice. <code>connections_open</code> at the limit is normal for a warm pool and says nothing on its own; a query counter needs a baseline and a multiple, which makes it a good panel and a noisy alert. The endpoint placement is not a detail: the histogram and counters are harmless individually and together they describe your traffic shape and your infrastructure to anyone who can reach the URL. Bind it to the compose network or put it behind the admin middleware, never on the public hostname. And the boring panel that prevents the worst outage is disk free on the database volume — a database that fills its disk does not degrade, it stops.',
            'Đo thật: cờ xem trước vẫn còn bắt buộc trên 6.19.3, và thông báo lỗi nói thẳng ra thế. Cũng đo thật (Bài 12.4): bật nó lên thì <code>prisma validate</code> cảnh báo <em>Preview feature "metrics" is deprecated. It will be removed in a future version of Prisma.</em> Nó vẫn chạy, nhưng hãy chuẩn bị nguồn thứ hai cho cùng những bảng đồ thị ấy — bộ đếm tự viết quanh client, OpenTelemetry, và <code>pg_stat_activity</code> cho trạng thái kết nối. Trong đám gauge nó phơi ra sau đó, <code>prisma_client_queries_wait</code> là cái đáng đánh thức người ta dậy, chính vì giá trị khoẻ mạnh của nó đúng bằng không — không có đường nền nào phải học và không có biến động theo mùa, nên một con số dương kéo dài là rõ ràng không mập mờ và nó nổ TRƯỚC khi người dùng nhận ra. <code>connections_open</code> chạm trần là chuyện bình thường với một pool đã ấm và tự nó chẳng nói gì; còn một bộ đếm truy vấn thì cần đường nền và một hệ số, khiến nó là một bảng đồ thị tốt và một cảnh báo ồn ào. Chỗ đặt endpoint không phải chuyện vặt: cái histogram và mấy bộ đếm thì riêng lẻ vô hại, gộp lại chúng mô tả hình dạng lưu lượng và hạ tầng của bạn cho bất cứ ai với tới được cái URL. Hãy buộc nó vào mạng compose hoặc đặt sau middleware của khu quản trị, đừng bao giờ đặt trên hostname công khai. Còn cái bảng đồ thị chán nhất mà ngăn được cú sập tệ nhất là dung lượng đĩa trống của volume cơ sở dữ liệu — một cơ sở dữ liệu đầy đĩa thì không suy giảm dần, nó DỪNG.',
          ),
        }),

        mcq({
          prompt: B(
            'During an incident the on-call engineer is about to run <code>docker restart</code>. What is the argument for capturing first, and what is the minimum to capture?',
            'Giữa lúc sự cố, người trực chuẩn bị chạy <code>docker restart</code>. Lý lẽ cho việc ghi lại trước là gì, và tối thiểu phải ghi lại những gì?',
          ),
          options: [
            B(
              'Capture nothing — restarting is completely reversible and the container log driver already persists all connection and query diagnostics, so restoring service immediately loses no evidence',
              'Không cần ghi gì — khởi động lại hoàn toàn đảo ngược được và trình điều khiển log của container đã lưu sẵn toàn bộ chẩn đoán kết nối lẫn truy vấn, nên khôi phục ngay không mất bằng chứng',
            ),
            B(
              'Restarting wipes pool state, stuck queries, and in-memory metrics while only masking the root cause temporarily — spend 30 seconds capturing <code>pg_stat_activity</code>, the last 100 log lines, and pool gauges first',
              'Khởi động lại xoá sạch trạng thái pool, truy vấn đang kẹt và số đo trong bộ nhớ mà chỉ che lỗi tạm thời — hãy dành 30 giây chụp <code>pg_stat_activity</code>, 100 dòng log cuối và các gauge của pool trước',
            ),
            B(
              'Capture first only when the container is stuck in <code>Restarting</code>, since that is the only state that drops diagnostic data; a running container preserves pool gauges and active queries in the log driver',
              'Chỉ cần ghi lại trước khi container kẹt ở trạng thái <code>Restarting</code> vì chỉ trạng thái đó mới làm mất dữ liệu; container đang chạy luôn lưu sẵn gauge pool và truy vấn sống trong trình điều khiển log',
            ),
            B(
              'Take a full <code>pg_dump</code> before restarting the app container, because an abrupt container restart can leave a migration half-applied and a logical dump is the only way to compare schema state later',
              'Chụp một bản <code>pg_dump</code> đầy đủ trước khi khởi động lại container ứng dụng, vì khởi động lại đột ngột có thể để lại migration áp dở và bản dump là cách duy nhất để đối chiếu lược đồ về sau',
            ),
          ],
          correct: 1,
          explanation: EX(
            'The reason this is hard to follow is that restarting genuinely works often enough. That is exactly the trap: the incident ends, nobody knows why it started, and it returns with the same amount of information as the first time. The evidence a restart destroys is the evidence that would have named the cause — which connection was holding a transaction open, which query was stuck, how many requests were queued, what the pool gauges read. Thirty seconds of capture costs nothing when the restart works and is the entire difference when it does not. Pair it with the habit of writing a three-line timeline as you go (<em>13:41 container restarted · 13:41 P1001 begins · 13:47 postgres OOM in dmesg</em>) — the cause is often visible before you finish writing it, and the post-mortem is already half done. A full <code>pg_dump</code> is the wrong tool: it is slow, it loads the database you are already worried about, and a restart does not change committed data.',
            'Lý do điều này khó tuân thủ là vì khởi động lại thật sự có tác dụng đủ thường xuyên. Đó chính là cái bẫy: sự cố kết thúc, chẳng ai biết vì sao nó bắt đầu, và nó quay lại với đúng chừng ấy thông tin như lần đầu. Đám bằng chứng mà một lần khởi động lại phá huỷ chính là đám bằng chứng lẽ ra đã gọi tên nguyên nhân — kết nối nào đang giữ một giao dịch mở, truy vấn nào đang kẹt, bao nhiêu request đang xếp hàng, các gauge của pool đọc ra bao nhiêu. Ba mươi giây ghi lại chẳng tốn gì khi việc khởi động lại có tác dụng, và là toàn bộ khác biệt khi nó không có tác dụng. Hãy ghép nó với thói quen viết một dòng thời gian ba dòng ngay khi làm (<em>13:41 container khởi động lại · 13:41 P1001 bắt đầu · 13:47 postgres OOM trong dmesg</em>) — nguyên nhân thường hiện ra trước khi bạn viết xong, và bản mổ xẻ hậu sự cố thì đã xong một nửa. Một bản <code>pg_dump</code> đầy đủ là công cụ sai: nó chậm, nó chất tải lên chính cái cơ sở dữ liệu bạn đang lo lắng, và một lần khởi động lại thì không đổi được dữ liệu đã commit.',
          ),
        }),

        // ── 2 câu lập trình ─────────────────────────────────────────────
        codeQ({
          points: 5,
          prompt: B(
            '<p><b>Q31 — Rank a query log and name the problem (chapter 9).</b> A request was captured with <code>$on(\'query\')</code>. Implement three functions that turn that log into a diagnosis.</p>' +
            '<ul>' +
            '<li><code>normalise(sql)</code> — replace every <code>$1</code>, <code>$2</code>, <code>$99</code> placeholder with <code>?</code>, collapse each run of whitespace to a single space, and trim. Without this, forty-two statements that differ only in their placeholder numbers and spacing look like forty-two different queries and no pattern is visible.</li>' +
            '<li><code>rank(log)</code> — group by the normalised shape into <code>{ shape, count, total, max }</code> and sort by <code>total</code> DESCENDING, breaking ties by <code>count</code> descending and then by <code>shape</code> ascending.</li>' +
            '<li><code>diagnose(row)</code> — <code>\'n+1\'</code> when the row ran at least 10 times AND its slowest run was under 50 ms; <code>\'slow-query\'</code> when it ran at most 3 times AND its slowest run was 100 ms or more; otherwise <code>\'ok\'</code>.</li>' +
            '<li><code>report(log)</code> — <code>{ queries, totalMs, top, worstByMax, worstByTotal }</code>. <code>queries</code> is the number of log entries and <code>totalMs</code> the sum of their durations. <code>top</code> is the first three ranked rows as <code>{ count, total, max, verdict }</code>. <code>worstByMax</code> and <code>worstByTotal</code> are the first 40 characters of the shape that wins on each measure — and the whole point of the exercise is that they are not the same query.</li>' +
            '</ul>' +
            '<p>Keep the given data and the printing block exactly as they are, and do not require anything.</p>',

            '<p><b>Câu 31 — Xếp hạng một log truy vấn và gọi tên vấn đề (chương 9).</b> Một request được ghi lại bằng <code>$on(\'query\')</code>. Hãy cài đặt ba hàm biến cái log ấy thành một chẩn đoán.</p>' +
            '<ul>' +
            '<li><code>normalise(sql)</code> — thay mọi chỗ giữ chỗ <code>$1</code>, <code>$2</code>, <code>$99</code> bằng <code>?</code>, gộp mỗi dãy khoảng trắng thành một dấu cách, rồi cắt hai đầu. Không có bước này thì bốn mươi hai câu lệnh chỉ khác nhau ở số hiệu chỗ giữ chỗ và khoảng trắng sẽ trông như bốn mươi hai truy vấn khác nhau và chẳng thấy quy luật nào.</li>' +
            '<li><code>rank(log)</code> — gom nhóm theo hình dạng đã chuẩn hoá thành <code>{ shape, count, total, max }</code> rồi sắp theo <code>total</code> GIẢM DẦN, trùng thì phân định bằng <code>count</code> giảm dần rồi tới <code>shape</code> tăng dần.</li>' +
            '<li><code>diagnose(row)</code> — <code>\'n+1\'</code> khi dòng đó chạy ít nhất 10 lần VÀ lần chậm nhất dưới 50 ms; <code>\'slow-query\'</code> khi nó chạy nhiều nhất 3 lần VÀ lần chậm nhất từ 100 ms trở lên; còn lại là <code>\'ok\'</code>.</li>' +
            '<li><code>report(log)</code> — <code>{ queries, totalMs, top, worstByMax, worstByTotal }</code>. <code>queries</code> là số mục trong log và <code>totalMs</code> là tổng thời lượng của chúng. <code>top</code> là ba dòng đầu sau khi xếp hạng, dạng <code>{ count, total, max, verdict }</code>. <code>worstByMax</code> và <code>worstByTotal</code> là 40 ký tự đầu của hình dạng thắng ở mỗi thước đo — và toàn bộ ý nghĩa của bài này là chúng KHÔNG phải cùng một truy vấn.</li>' +
            '</ul>' +
            '<p>Giữ nguyên phần dữ liệu cho sẵn và khối in kết quả, và không require thư viện nào.</p>',
          ),
          language: 'javascript',
          starterCode:
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'const MS_USER = [14, 9, 11, 8, 12, 10, 13, 7, 14, 12, 10, 9, 11, 13, 8, 12, 10, 14, 9, 11,\n' +
            '                 13, 7, 12, 10, 14, 8, 11, 9, 13, 12, 10, 14, 7, 11, 9, 12, 13, 8, 10, 14, 11];\n' +
            'const LOG = [\n' +
            '  { sql: \'SELECT "id","title" FROM "Post"    WHERE "published" = $1 OFFSET $2\', ms: 311 },\n' +
            '  ...MS_USER.map((ms) => ({ sql: \'SELECT "id", "email"  FROM "User"  WHERE "id" = $1 LIMIT $2 OFFSET $3\', ms })),\n' +
            '  { sql: \'SELECT COUNT(*) FROM "Post" WHERE "published" = $1\', ms: 38 },\n' +
            '  { sql: \'SELECT "id","body" FROM "Comment" WHERE "postId" IN ($1,$2,$3)\', ms: 61 },\n' +
            '  { sql: \'SELECT "id", "email" FROM "User" WHERE "id" = $7 LIMIT $8 OFFSET $9\', ms: 9 },\n' +
            "  { sql: 'COMMIT', ms: 1 },\n" +
            '];\n\n' +
            '// ── VIẾT LỜI GIẢI CỦA BẠN Ở ĐÂY ────────────────────────────────────────\n' +
            'function normalise(sql) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            'function rank(log) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            'function diagnose(row) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            'function report(log) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'for (const r of rank(LOG)) {\n' +
            "  console.log(String(r.count).padStart(2) + ' x  total=' + String(r.total).padStart(4)\n" +
            "    + '  max=' + String(r.max).padStart(3) + '  ' + diagnose(r).padEnd(10) + '  ' + r.shape.slice(0, 52));\n" +
            '}\n' +
            'console.log(JSON.stringify(report(LOG)));\n',
          expectedOutput:
            '42 x  total= 454  max= 14  n+1         SELECT "id", "email" FROM "User" WHERE "id" = ? LIMI\n' +
            ' 1 x  total= 311  max=311  slow-query  SELECT "id","title" FROM "Post" WHERE "published" = \n' +
            ' 1 x  total=  61  max= 61  ok          SELECT "id","body" FROM "Comment" WHERE "postId" IN \n' +
            ' 1 x  total=  38  max= 38  ok          SELECT COUNT(*) FROM "Post" WHERE "published" = ?\n' +
            ' 1 x  total=   1  max=  1  ok          COMMIT\n' +
            '{"queries":46,"totalMs":865,"top":[{"count":42,"total":454,"max":14,"verdict":"n+1"},{"count":1,"total":311,"max":311,"verdict":"slow-query"},{"count":1,"total":61,"max":61,"verdict":"ok"}],"worstByMax":"SELECT \\"id\\",\\"title\\" FROM \\"Post\\" WHERE \\"p","worstByTotal":"SELECT \\"id\\", \\"email\\" FROM \\"User\\" WHERE \\""}',
          sampleSolution:
            'function normalise(sql) {\n' +
            "  return sql.replace(/\\$\\d+/g, '?').replace(/\\s+/g, ' ').trim();\n" +
            '}\n\n' +
            'function rank(log) {\n' +
            '  const g = new Map();\n' +
            '  for (const q of log) {\n' +
            '    const shape = normalise(q.sql);\n' +
            '    const n = g.get(shape) ?? { shape, count: 0, total: 0, max: 0 };\n' +
            '    n.count++; n.total += q.ms; n.max = Math.max(n.max, q.ms);\n' +
            '    g.set(shape, n);\n' +
            '  }\n' +
            '  return [...g.values()].sort((a, b) =>\n' +
            '    b.total - a.total || b.count - a.count || (a.shape < b.shape ? -1 : a.shape > b.shape ? 1 : 0));\n' +
            '}\n\n' +
            'function diagnose(row) {\n' +
            "  if (row.count >= 10 && row.max < 50) return 'n+1';        // nhiều lần, mỗi lần nhanh\n" +
            "  if (row.count <= 3 && row.max >= 100) return 'slow-query'; // ít lần, mỗi lần chậm\n" +
            "  return 'ok';\n" +
            '}\n\n' +
            'function report(log) {\n' +
            '  const rows = rank(log);\n' +
            '  return {\n' +
            '    queries: log.length,\n' +
            '    totalMs: log.reduce((s, q) => s + q.ms, 0),\n' +
            '    top: rows.slice(0, 3).map((r) => ({ count: r.count, total: r.total, max: r.max, verdict: diagnose(r) })),\n' +
            '    worstByMax: rows.slice().sort((a, b) => b.max - a.max)[0].shape.slice(0, 40),\n' +
            '    worstByTotal: rows[0].shape.slice(0, 40),\n' +
            '  };\n' +
            '}\n',
        }),

        codeQ({
          points: 5,
          prompt: B(
            '<p><b>Q32 — Triage an incident from a snapshot (chapter 12).</b> Implement <code>triage(s)</code> and <code>safeCommands(list)</code>, the ordered triage from the first five minutes turned into code.</p>' +
            '<ul>' +
            '<li><code>alive</code> — <code>false</code> when <code>s.container</code> starts with <code>\'Restarting\'</code>, otherwise <code>true</code>.</li>' +
            '<li><code>first</code> — the code of the EARLIEST log line that has one, comparing the <code>t</code> strings. <b>The log is given unsorted and the loudest code is usually not the first one</b>; lines with <code>code: null</code> never count. <code>null</code> when no line has a code.</li>' +
            '<li><code>counts</code> — how many coded lines there are per code, as an object.</li>' +
            '<li><code>verdict</code>, in this order: not alive → <code>\'engine\'</code>; no coded line → <code>\'not-failing\'</code>; <code>P1000</code>/<code>P1001</code>/<code>P1003</code> → <code>\'connectivity\'</code>; <code>P3009</code>/<code>P3018</code> → <code>\'migration\'</code>; <code>P2024</code> → <code>\'held-connections\'</code> when <code>s.idleInTransaction >= 10</code> and <code>\'pool-size\'</code> otherwise; <code>P2034</code>/<code>P2028</code> → <code>\'contention\'</code>; anything else → <code>\'data\'</code>. Only <code>first</code> decides, never the most frequent code.</li>' +
            '<li><code>safeCommands(list)</code> — the commands that only READ. A command is unsafe when it starts with any of <code>prisma db pull</code>, <code>prisma studio</code>, <code>prisma migrate deploy</code>, <code>prisma migrate reset</code>, <code>prisma db push</code> or <code>prisma migrate resolve</code>.</li>' +
            '</ul>' +
            '<p><code>triage</code> returns <code>{ alive, first, counts, verdict }</code>. Keep the given data and the printing block exactly as they are.</p>',

            '<p><b>Câu 32 — Phân loại một sự cố từ một ảnh chụp (chương 12).</b> Hãy cài đặt <code>triage(s)</code> và <code>safeCommands(list)</code> — quy trình phân loại có thứ tự của năm phút đầu, viết thành mã.</p>' +
            '<ul>' +
            '<li><code>alive</code> — <code>false</code> khi <code>s.container</code> bắt đầu bằng <code>\'Restarting\'</code>, ngược lại là <code>true</code>.</li>' +
            '<li><code>first</code> — mã của dòng log SỚM NHẤT có mang mã, so sánh theo chuỗi <code>t</code>. <b>Log được cho không sắp thứ tự và cái mã ồn ào nhất thường không phải cái đầu tiên</b>; những dòng có <code>code: null</code> không bao giờ được tính. Trả <code>null</code> khi không dòng nào có mã.</li>' +
            '<li><code>counts</code> — có bao nhiêu dòng mang mã ứng với mỗi mã, dưới dạng một object.</li>' +
            '<li><code>verdict</code>, xét theo đúng thứ tự này: không còn sống → <code>\'engine\'</code>; không có dòng nào mang mã → <code>\'not-failing\'</code>; <code>P1000</code>/<code>P1001</code>/<code>P1003</code> → <code>\'connectivity\'</code>; <code>P3009</code>/<code>P3018</code> → <code>\'migration\'</code>; <code>P2024</code> → <code>\'held-connections\'</code> khi <code>s.idleInTransaction >= 10</code> và <code>\'pool-size\'</code> nếu không; <code>P2034</code>/<code>P2028</code> → <code>\'contention\'</code>; còn lại → <code>\'data\'</code>. Chỉ <code>first</code> quyết định, không bao giờ là cái mã xuất hiện nhiều nhất.</li>' +
            '<li><code>safeCommands(list)</code> — những lệnh chỉ ĐỌC. Một lệnh là không an toàn khi nó bắt đầu bằng một trong <code>prisma db pull</code>, <code>prisma studio</code>, <code>prisma migrate deploy</code>, <code>prisma migrate reset</code>, <code>prisma db push</code> hoặc <code>prisma migrate resolve</code>.</li>' +
            '</ul>' +
            '<p><code>triage</code> trả về <code>{ alive, first, counts, verdict }</code>. Giữ nguyên phần dữ liệu cho sẵn và khối in kết quả.</p>',
          ),
          language: 'javascript',
          starterCode:
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'const LENH = [\n' +
            "  'prisma migrate status',\n" +
            "  'prisma migrate diff --from-migrations ./prisma/migrations --to-url $DATABASE_URL --shadow-database-url $SHADOW_URL',\n" +
            "  'prisma validate',\n" +
            "  'prisma db pull',\n" +
            "  'prisma studio',\n" +
            "  'prisma migrate deploy',\n" +
            "  'prisma migrate reset',\n" +
            "  'prisma db push',\n" +
            '  \'psql -c "SELECT state, count(*) FROM pg_stat_activity GROUP BY state"\',\n' +
            "  'prisma migrate resolve --applied 20260823_them_cot',\n" +
            '];\n\n' +
            'const SNAPSHOTS = [\n' +
            "  { name: 'A', container: 'Restarting (1) 3 seconds ago', idleInTransaction: 0, log: [\n" +
            "      { t: '13:41:09', code: 'P2024' }, { t: '13:41:07', code: null },\n" +
            "      { t: '13:41:08', code: 'P2024' } ] },\n" +
            "  { name: 'B', container: 'Up 6 days', idleInTransaction: 28, log: [\n" +
            "      { t: '09:14:31', code: 'P2024' }, { t: '09:14:02', code: 'P2024' },\n" +
            "      { t: '09:15:44', code: 'P2024' } ] },\n" +
            "  { name: 'C', container: 'Up 6 days', idleInTransaction: 1, log: [\n" +
            "      { t: '22:03:12', code: 'P2024' }, { t: '22:03:01', code: 'P2024' } ] },\n" +
            "  { name: 'D', container: 'Up 4 minutes', idleInTransaction: 2, log: [\n" +
            "      { t: '13:41:19', code: 'P2024' }, { t: '13:41:11', code: 'P1001' },\n" +
            "      { t: '13:41:44', code: 'P2024' }, { t: '13:41:22', code: 'P2024' } ] },\n" +
            "  { name: 'E', container: 'Up 2 hours', idleInTransaction: 0, log: [\n" +
            "      { t: '07:00:04', code: 'P3009' }, { t: '07:00:09', code: 'P2025' } ] },\n" +
            "  { name: 'F', container: 'Up 9 days', idleInTransaction: 0, log: [\n" +
            "      { t: '18:22:41', code: 'P2034' }, { t: '18:22:47', code: 'P2034' } ] },\n" +
            "  { name: 'G', container: 'Up 9 days', idleInTransaction: 0, log: [\n" +
            "      { t: '11:02:03', code: 'P2002' }, { t: '11:02:31', code: 'P2025' } ] },\n" +
            "  { name: 'H', container: 'Up 9 days', idleInTransaction: 0, log: [\n" +
            "      { t: '11:02:03', code: null }, { t: '11:02:31', code: null } ] },\n" +
            '];\n\n' +
            '// ── VIẾT LỜI GIẢI CỦA BẠN Ở ĐÂY ────────────────────────────────────────\n' +
            'function triage(s) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            'function safeCommands(list) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'for (const s of SNAPSHOTS) {\n' +
            '  const r = triage(s);\n' +
            "  console.log(s.name + ' alive=' + r.alive + ' first=' + r.first\n" +
            "    + ' counts=' + JSON.stringify(r.counts) + ' verdict=' + r.verdict);\n" +
            '}\n' +
            "console.log('safe=' + JSON.stringify(safeCommands(LENH).map((c) => c.split(' ').slice(0, 3).join(' '))));\n",
          expectedOutput:
            'A alive=false first=P2024 counts={"P2024":2} verdict=engine\n' +
            'B alive=true first=P2024 counts={"P2024":3} verdict=held-connections\n' +
            'C alive=true first=P2024 counts={"P2024":2} verdict=pool-size\n' +
            'D alive=true first=P1001 counts={"P1001":1,"P2024":3} verdict=connectivity\n' +
            'E alive=true first=P3009 counts={"P3009":1,"P2025":1} verdict=migration\n' +
            'F alive=true first=P2034 counts={"P2034":2} verdict=contention\n' +
            'G alive=true first=P2002 counts={"P2002":1,"P2025":1} verdict=data\n' +
            'H alive=true first=null counts={} verdict=not-failing\n' +
            'safe=["prisma migrate status","prisma migrate diff","prisma validate","psql -c \\"SELECT"]',
          sampleSolution:
            "const DOI_TRANG_THAI = ['prisma db pull', 'prisma studio', 'prisma migrate deploy',\n" +
            "  'prisma migrate reset', 'prisma db push', 'prisma migrate resolve'];\n\n" +
            'function triage(s) {\n' +
            "  const alive = !s.container.startsWith('Restarting');\n\n" +
            '  // Đọc lỗi ĐẦU TIÊN, không phải lỗi to nhất: sắp theo thời gian rồi lấy cái đầu.\n' +
            '  const coded = s.log.filter((l) => l.code).sort((a, b) => (a.t < b.t ? -1 : a.t > b.t ? 1 : 0));\n' +
            '  const first = coded.length ? coded[0].code : null;\n\n' +
            '  const counts = {};\n' +
            '  for (const l of coded) counts[l.code] = (counts[l.code] ?? 0) + 1;\n\n' +
            '  let verdict;\n' +
            "  if (!alive) verdict = 'engine';\n" +
            "  else if (first === null) verdict = 'not-failing';\n" +
            "  else if (first === 'P1000' || first === 'P1001' || first === 'P1003') verdict = 'connectivity';\n" +
            "  else if (first === 'P3009' || first === 'P3018') verdict = 'migration';\n" +
            "  else if (first === 'P2024') verdict = s.idleInTransaction >= 10 ? 'held-connections' : 'pool-size';\n" +
            "  else if (first === 'P2034' || first === 'P2028') verdict = 'contention';\n" +
            "  else verdict = 'data';\n\n" +
            '  return { alive, first, counts, verdict };\n' +
            '}\n\n' +
            'function safeCommands(list) {\n' +
            '  return list.filter((c) => !DOI_TRANG_THAI.some((d) => c.startsWith(d)));\n' +
            '}\n',
        }),
      ],
    },
  ],
};
