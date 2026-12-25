/**
 * Prisma ORM — Progress Test 2 (chương s05–s08).
 *
 * Đề tự soạn, bám sát `content/courses/prisma-orm/s05-truy-van` … `s08-he-kieu`.
 * 30 câu trắc nghiệm + 2 câu lập trình làm ngay trong phòng thi.
 *
 * ⚠️ MỌI đoạn log truy vấn, mọi mã lỗi P####, mọi transcript migration và mọi
 * con số trong đề này đều được ĐO THẬT trong một dự án Prisma nháp NGOÀI kho
 * api-backend:
 *
 *     prisma 6.19.3 · @prisma/client 6.19.3 · Node v22.21.0 · darwin-arm64
 *     PostgreSQL 16.14 (Debian) trong Docker, container riêng, cổng riêng
 *
 * Lược đồ của kho api-backend KHÔNG bị đụng tới: không `migrate`, không
 * `db push`, không `generate` nào trỏ vào `prisma/schema.prisma` của kho này.
 *
 * ────────────────────────────────────────────────────────────────────────────
 * ⚠️ BẢY CHỖ MÁY KHÁC GIÁO TRÌNH (đo 10/09/2026 trên 6.19.3) — ĐỀ THEO MÁY
 * ────────────────────────────────────────────────────────────────────────────
 *
 * 1. `distinct` KHÔNG sinh ra `DISTINCT ON`. Bài 5.4 nói "trên PostgreSQL: một
 *    `DISTINCT ON` thật, chạy trong cơ sở dữ liệu" và nói nó "đòi các cột
 *    distinct phải đứng đầu `orderBy` — luật của PostgreSQL chứ không phải của
 *    Prisma, và thông báo lỗi nói thẳng ra thế". Đo thật cả ba vế đều sai: câu
 *    SQL KHÔNG có chữ `DISTINCT` nào; một `orderBy` không mở đầu bằng cột
 *    distinct chạy bình thường, KHÔNG lỗi, chỉ đổi hàng nào sống sót; và
 *    `distinct` kèm `take: 1` gửi xuống một câu SELECT **không có LIMIT**.
 *    Engine lọc trùng trong bộ nhớ rồi mới cắt. Câu 4.
 *
 * 2. `where: { profile: { is: null } }` là LEFT JOIN, không phải `NOT EXISTS`.
 *    Bài 5.2 in ra khối `NOT EXISTS (SELECT 1 FROM "profiles" …)`. Đo thật:
 *    `FROM "User" LEFT JOIN "Profile" AS "j0" ON … WHERE ("j0"."userId" IS
 *    NULL)`. Còn `some`/`none` thì đúng là `EXISTS`/`NOT EXISTS`. Câu 3.
 *
 * 3. `count()` và `aggregate()` bọc một truy vấn con. Bài 5.4 (và 4.1) in dạng
 *    phẳng `SELECT COUNT(*), SUM(…) FROM "posts" WHERE …`. Đo thật:
 *    `SELECT COUNT(*) AS "_count$_all", SUM("views") … FROM (SELECT "views"
 *    FROM "public"."Post" WHERE 1=1 OFFSET $1) AS "sub"` — lớp bọc tồn tại để
 *    `take`/`skip` áp được. Câu 5.
 *
 * 4. Mức cô lập KHÔNG đi kèm `BEGIN`. Bài 7.2 in `BEGIN ISOLATION LEVEL
 *    SERIALIZABLE`. Đo thật: hai câu lệnh rời — `BEGIN` rồi
 *    `SET TRANSACTION ISOLATION LEVEL SERIALIZABLE`. Câu 18.
 *
 * 5. `$transaction([ mộtPhépĐọc ])` KHÔNG có `BEGIN`/`COMMIT` nào cả, và
 *    `isolationLevel` bạn truyền vào bị BỎ QUA IM LẶNG. Đo thật, cả bốn ca:
 *    một phép đọc → chỉ một `SELECT`; hai phép đọc → `BEGIN`/`COMMIT`; một
 *    phép GHI → `BEGIN`/`COMMIT`; một phép đọc kèm `Serializable` → vẫn chỉ
 *    một `SELECT`. Bài 7.1 mô tả dạng mảng là "một `BEGIN`, một `COMMIT`".
 *    Câu 17.
 *
 * 6. `P2034` về tay bạn với `meta: {}`. Bài 7.2 in
 *    `meta: { code: '40001', message: 'could not serialize access …' }`. Đo
 *    thật trên 6.19.3, ba lượt: `meta` rỗng, SQLSTATE không có ở đâu trong
 *    đối tượng lỗi. Câu 18 (cùng câu với mục 4).
 *
 * 7. `migrate deploy` và `migrate status` KHÔNG kiểm checksum. Bài 6.1 nói sửa
 *    một migration đã áp dụng "làm chết mọi lần deploy sau đó". Đo thật: thêm
 *    một dòng chú thích vào tệp đã áp dụng ⇒ sha256 lệch hẳn với cột
 *    `checksum`, vậy mà `migrate deploy` vẫn áp migration mới bình thường và
 *    `migrate status` vẫn in "Database schema is up to date!". Thứ bắt được
 *    nó là `migrate dev`: "The migration `X` was modified after it was
 *    applied. We need to reset the "public" schema … All data will be lost."
 *    Câu 12.
 *
 * Hai chỗ nhỏ hơn, chỉ ghi lại chứ không ra đề: (a) một migration chết giữa
 * chừng trên PostgreSQL để lại `applied_steps_count = 0` và KHÔNG có thay đổi
 * lược đồ nào — DDL nằm trong một giao dịch nên câu lệnh đã chạy cũng bị cuộn
 * lại; bài 6.1 mô tả con số ấy là "phần áp dụng dở đi được tới đâu"; (b) có
 * đồng thời `.env` ở thư mục hiện tại và ở thư mục cha thì CLI KHÔNG "âm thầm
 * cho một cái thắng" như bài 0.2 nói, mà dừng hẳn với `Error: There is a
 * conflict between env var in ../.env and .env`.
 *
 * ────────────────────────────────────────────────────────────────────────────
 * Cân vị trí đáp án (đếm bằng lệnh dưới đây):
 *     { '0': 9, '1': 9, '2': 8, '3': 8 }   → A 9 · B 9 · C 8 · D 8
 *     (34 ô đáp án chứ không phải 30, vì bốn câu là dạng "chọn HAI")
 *
 *   node -e "import('./content/exams/PRISMA-ORM-PT2.mjs').then(m=>{const d={};m.default.exams[0].questions.filter(q=>!q.language).forEach(q=>q.correctIndexes.forEach(c=>d[c]=(d[c]||0)+1));console.log(d)})"
 * ────────────────────────────────────────────────────────────────────────────
 *
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/PRISMA-ORM-PT2.mjs --apply
 *
 * ⚠️ ĐÍNH CHÍNH 12/11/2026 (đối chiếu bài web 7.3 + 12.2, Prisma 6.19.3):
 *    câu khoá chết chuyển tiền KHÔNG ra `P2034`. Đo: deadlock giữa hai phép
 *    ghi ORM trong giao dịch tương tác ⇒ `PrismaClientUnknownRequestError`
 *    không mã, 40P01 chỉ nằm trong thông báo; deadlock trên `$queryRaw … FOR
 *    UPDATE` ⇒ `P2010` + `meta.code = "40P01"`. P2034 chỉ còn là lỗi tuần tự
 *    hoá (40001, `meta` rỗng). Đề + phương án nhiễu + lời giải sửa theo.
 */
import { B, EX, code, c, RUBRIC_CODE, ptInstructions, mcq, codeQ } from './_lib/prisma-exam-kit.mjs';

export default {
  course: { slug: 'prisma-orm' },
  exams: [
    {
      kind: 'FE',
      code: 'PT2',
      source: 'SAMPLE',
      sortOrder: 2,
      title: B(
        'Progress Test 2 — Chapters 5–8 (querying deeply, migrations, transactions, the type system)',
        'Kiểm tra tiến độ 2 — Chương 5–8 (truy vấn sâu, migration, giao dịch, hệ kiểu)',
      ),
      description: B(
        'The middle third of the Prisma course: every filter operator and what it costs, pagination that survives a large table, migrations from the _prisma_migrations table upwards, transactions and concurrency, and the generated type system. 30 multiple-choice questions plus 2 coding questions you write here in the exam room. Every query log, error code and migration transcript came from running the command against PostgreSQL 16.14 with Prisma 6.19.3.',
        'Một phần ba giữa của khoá Prisma: đủ bộ toán tử lọc và cái giá của từng cái, phân trang sống được trên bảng lớn, migration nhìn từ bảng _prisma_migrations trở lên, giao dịch và tranh chấp, và hệ kiểu được sinh ra. 30 câu trắc nghiệm và 2 câu lập trình viết ngay trong phòng thi. Mọi log truy vấn, mọi mã lỗi và mọi đoạn chạy migration đều lấy từ việc chạy thật trên PostgreSQL 16.14 với Prisma 6.19.3.',
      ),
      durationMinutes: 75,
      totalPoints: 10,
      passMark: 4,
      shuffleQuestions: false,
      shuffleOptions: false,
      isPublished: true,
      instructions: ptInstructions(2, '5–8'),
      questions: [
        // ── Chương 5 — Truy vấn sâu ─────────────────────────────────────
        mcq({
          prompt: B(
            'These four filters were logged on Prisma 6.19.3, and the SQL is copied verbatim:' + code(
              "{ title: { contains: 'ris' } }                        -> \"title\"::text LIKE $1\n" +
              "{ title: { startsWith: 'Pri' } }                      -> \"title\"::text LIKE $1\n" +
              "{ title: { contains: 'ris', mode: 'insensitive' } }   -> \"title\" ILIKE $1\n" +
              '{ id: { in: [] } }                                   -> WHERE 1=0',
            ) + 'Which reading is correct?',
            'Bốn bộ lọc sau được ghi log trên Prisma 6.19.3, SQL chép nguyên văn:' + code(
              "{ title: { contains: 'ris' } }                        -> \"title\"::text LIKE $1\n" +
              "{ title: { startsWith: 'Pri' } }                      -> \"title\"::text LIKE $1\n" +
              "{ title: { contains: 'ris', mode: 'insensitive' } }   -> \"title\" ILIKE $1\n" +
              '{ id: { in: [] } }                                   -> WHERE 1=0',
            ) + 'Cách đọc nào ĐÚNG?',
          ),
          options: [
            B(
              'All four can use a standard B-tree on <code>title</code>: PostgreSQL optimizes both <code>LIKE</code> and <code>ILIKE</code> with range scans, and <code>WHERE 1=0</code> lets the planner skip the table scan',
              'Cả bốn đều dùng được B-tree thường trên <code>title</code>: PostgreSQL tối ưu cả <code>LIKE</code> lẫn <code>ILIKE</code> bằng quét khoảng, còn <code>WHERE 1=0</code> giúp bộ lập kế hoạch bỏ hẳn lần quét bảng',
            ),
            B(
              'An empty <code>in</code> array is stripped from the query, so the filter matches every row — which is why passing an empty <code>.map()</code> result causes the classic "delete wiped the table" bug',
              'Mảng <code>in</code> rỗng bị gỡ khỏi truy vấn nên bộ lọc khớp mọi hàng — đó là lý do truyền kết quả <code>.map()</code> rỗng gây ra lỗi kinh điển "lệnh xoá dọn sạch cả bảng"',
            ),
            B(
              'The <code>::text</code> cast means Prisma treats a non-string column as text; changing the schema field to <code>@db.VarChar</code> removes the cast and makes a B-tree usable',
              'Phần ép kiểu <code>::text</code> cho thấy Prisma đang ép một cột khác kiểu thành text; đổi trường trong lược đồ sang <code>@db.VarChar</code> sẽ bỏ ép kiểu đó và giúp dùng được B-tree',
            ),
            B(
              'Only <code>startsWith</code> (<code>Pri%</code>) can use a B-tree (with <code>C</code> collation or <code>text_pattern_ops</code>); <code>ILIKE</code> skips plain B-trees; empty <code>in</code> compiles to <code>WHERE 1=0</code> and returns zero rows',
              'Chỉ <code>startsWith</code> (<code>Pri%</code>) dùng được B-tree (khi có collation <code>C</code> hoặc <code>text_pattern_ops</code>); <code>ILIKE</code> bỏ qua B-tree thường; <code>in</code> rỗng thành <code>WHERE 1=0</code> và trả về 0 hàng',
            ),
          ],
          correct: 3,
          explanation: EX(
            '<code>contains</code> and <code>startsWith</code> emit the same <code>LIKE</code> operator and differ only in the bound parameter (<code>%ris%</code> vs <code>Pri%</code>); wildcard placement decides everything. <code>LIKE \'Pri%\'</code> is a prefix, which a B-tree can range-scan only if the column/database uses <code>C</code> collation or the index uses <code>text_pattern_ops</code> (a default <code>@@index</code> on a non-<code>C</code> locale will not serve <code>LIKE</code>); <code>LIKE \'%ris%\'</code> has a leading wildcard and must scan every row. <code>ILIKE</code> is worse still — measured, it does not even carry the <code>::text</code> cast, and no ordinary B-tree serves it. The fix for both is a GIN trigram index (<code>pg_trgm</code>), two lines in a hand-written migration and no change to the Prisma code at all. And note the empty <code>in</code>: <code>WHERE 1=0</code> is correct SQL for "none of these", and it is a common source of "my filter returns zero rows" when the array came from a <code>.map()</code> over an empty list.',
            '<code>contains</code> và <code>startsWith</code> phát ra cùng một toán tử <code>LIKE</code> và chỉ khác ở tham số (<code>%ris%</code> so với <code>Pri%</code>); chỗ đặt ký tự đại diện mới quyết định tất cả. <code>LIKE \'Pri%\'</code> là tiền tố, B-tree chỉ quét khoảng được khi cột/database dùng collation <code>C</code> hoặc chỉ mục khai báo <code>text_pattern_ops</code> (một <code>@@index</code> mặc định trên locale khác <code>C</code> sẽ không phục vụ <code>LIKE</code>); còn <code>LIKE \'%ris%\'</code> có ký tự đại diện đứng đầu nên phải soi từng hàng. <code>ILIKE</code> còn tệ hơn — đo thật, nó thậm chí không mang phần ép kiểu <code>::text</code>, và chẳng B-tree thường nào phục vụ nổi. Cách vá cho cả hai là chỉ mục GIN trigram (<code>pg_trgm</code>): hai dòng trong migration viết tay và không đổi một chữ nào trong mã Prisma. Và để ý <code>in</code> rỗng: <code>WHERE 1=0</code> là SQL đúng cho "không cái nào trong số này", và nó là nguồn quen thuộc của "bộ lọc trả về không hàng nào" khi mảng đến từ một <code>.map()</code> trên danh sách rỗng.',
          ),
        }),

        mcq({
          prompt: B(
            'A listing must show posts tagged with BOTH <code>nodejs</code> AND <code>prisma</code>. Two filters were run on Prisma 6.19.3 against three posts — one carrying both tags, one only <code>nodejs</code>, one only <code>prisma</code>:' + code(
              "A  where: { tags: { some: { name: { in: ['nodejs', 'prisma'] } } } }\n" +
              "     -> EXISTS(SELECT \"t0\".\"A\" FROM \"_PostTags\" AS \"t0\"\n" +
              '                INNER JOIN "Tag" AS "j0" ON ("j0"."id") = ("t0"."B")\n' +
              '                WHERE ("j0"."name" IN ($1,$2) AND ("Post"."id") = ("t0"."A") ...))\n' +
              '     -> ["p1","p2","p3"]\n\n' +
              "B  where: { AND: ['nodejs', 'prisma'].map((name) => ({ tags: { some: { name } } })) }\n" +
              '     -> EXISTS(... "j0"."name" = $1 ...) AND EXISTS(... "j1"."name" = $2 ...)\n' +
              '     -> ["p1"]',
            ) + 'Which reading is correct?',
            'Một trang danh sách phải hiện những bài mang CẢ thẻ <code>nodejs</code> LẪN thẻ <code>prisma</code>. Hai bộ lọc được chạy trên Prisma 6.19.3 với ba bài viết — một bài mang cả hai thẻ, một bài chỉ có <code>nodejs</code>, một bài chỉ có <code>prisma</code>:' + code(
              "A  where: { tags: { some: { name: { in: ['nodejs', 'prisma'] } } } }\n" +
              "     -> EXISTS(SELECT \"t0\".\"A\" FROM \"_PostTags\" AS \"t0\"\n" +
              '                INNER JOIN "Tag" AS "j0" ON ("j0"."id") = ("t0"."B")\n' +
              '                WHERE ("j0"."name" IN ($1,$2) AND ("Post"."id") = ("t0"."A") ...))\n' +
              '     -> ["p1","p2","p3"]\n\n' +
              "B  where: { AND: ['nodejs', 'prisma'].map((name) => ({ tags: { some: { name } } })) }\n" +
              '     -> EXISTS(... "j0"."name" = $1 ...) AND EXISTS(... "j1"."name" = $2 ...)\n' +
              '     -> ["p1"]',
            ) + 'Cách đọc nào ĐÚNG?',
          ),
          options: [
            B(
              'A is right and the three results show it: <code>some</code> with an <code>in</code> list checks that a post has every listed tag, and all three rows match because each carries at least one of them',
              'A đúng và ba kết quả kia chứng minh điều đó: <code>some</code> kèm danh sách <code>in</code> kiểm tra bài có đủ mọi thẻ trong danh sách, và cả ba hàng khớp vì mỗi bài có ít nhất một thẻ',
            ),
            B(
              'A checks "has ANY tag" via one <code>EXISTS</code> with <code>IN</code>; B checks "has ALL tags" by ANDing one <code>some</code> (one <code>EXISTS</code>) per required tag, scaling to any count',
              'A hỏi "có BẤT KỲ thẻ nào" qua một <code>EXISTS</code> với <code>IN</code>; B hỏi "có ĐỦ MỌI thẻ" bằng cách nối AND mỗi thẻ một <code>some</code> (một <code>EXISTS</code>), mở rộng cho số thẻ bất kỳ',
            ),
            B(
              'Both express the same filter and B is merely slower: two correlated <code>EXISTS</code> subqueries repeat the work one <code>IN</code> list already did, and the extra rows come from duplicate links in <code>_PostTags</code>',
              'Cả hai diễn đạt cùng một bộ lọc và B chỉ chậm hơn: hai truy vấn con <code>EXISTS</code> tương quan lặp lại việc một danh sách <code>IN</code> đã làm, còn các hàng thừa là do liên kết trùng trong <code>_PostTags</code>',
            ),
            B(
              'Neither works: "has both tags" cannot be written with relation filters on a many-to-many, so you must run <code>groupBy</code> on <code>_PostTags</code> with <code>having: { _count: { gte: 2 } }</code>',
              'Cả hai đều sai: "có đủ hai thẻ" không viết được bằng bộ lọc quan hệ trên nhiều–nhiều, nên phải dùng <code>groupBy</code> trên bảng nối <code>_PostTags</code> kèm <code>having: { _count: { gte: 2 } }</code>',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Read the SQL rather than the JavaScript and the difference is unambiguous. A produces ONE <code>EXISTS</code> whose inner condition is <code>name IN ($1,$2)</code> — satisfied by a single link to either tag, which is why all three posts match. B produces one <code>EXISTS</code> per required tag, joined by <code>AND</code>, so only the post with both links survives. Reading A as "has both" is the natural misreading, because the JavaScript looks like it names two tags and the SQL looks like it mentions both — and the bug is silent, because A returns MORE rows rather than none. The shape in B generalises to any number of required tags and is the standard way to express set containment against a many-to-many. Worth knowing the alternative: if the tags live in a <code>String[]</code> column rather than a table, the same requirement is one operator — <code>{ tags: { hasEvery: [\'nodejs\', \'prisma\'] } }</code>, which compiles to the array containment operator <code>@&gt;</code> and needs <code>@@index([tags], type: Gin)</code> to be anything other than a sequential scan. That is a real argument for the array column when tags are simple strings and nothing needs to reference a tag as a row.',
            'Hãy đọc SQL thay vì đọc JavaScript thì khác biệt hiện ra rành rành. A sinh ra MỘT <code>EXISTS</code> với điều kiện bên trong là <code>name IN ($1,$2)</code> — chỉ cần một liên kết tới một trong hai thẻ là thoả, và đó là lý do cả ba bài đều khớp. B sinh ra mỗi thẻ bắt buộc một <code>EXISTS</code>, nối bằng <code>AND</code>, nên chỉ bài có cả hai liên kết sống sót. Đọc A thành "có cả hai" là cách hiểu nhầm rất tự nhiên, vì đoạn JavaScript trông như đang nêu tên hai thẻ và đoạn SQL trông như có nhắc tới cả hai — và cái lỗi này im lặng, bởi A trả về NHIỀU hàng hơn chứ không phải không hàng nào. Hình dạng ở B khái quát được cho số thẻ bắt buộc bất kỳ và là cách chuẩn để diễn đạt phép bao hàm tập hợp trên một quan hệ nhiều–nhiều. Đáng biết cả lựa chọn thay thế: nếu các thẻ nằm trong một cột <code>String[]</code> thay vì một cái bảng thì cùng yêu cầu ấy chỉ là một toán tử — <code>{ tags: { hasEvery: [\'nodejs\', \'prisma\'] } }</code>, biên dịch thành toán tử bao hàm mảng <code>@&gt;</code> và cần <code>@@index([tags], type: Gin)</code> thì mới khác được một lần quét tuần tự. Đó là một lý lẽ thật cho cột mảng khi thẻ chỉ là chuỗi đơn giản và không có gì cần tham chiếu tới một cái thẻ như một hàng.',
          ),
        }),

        mcq({
          prompt: B(
            'Two relation filters were logged side by side on Prisma 6.19.3:' + code(
              '// where: { posts: { some: { published: true } } }\n' +
              'SELECT ... FROM "public"."User" WHERE EXISTS(\n' +
              '  SELECT "t0"."authorId" FROM "public"."Post" AS "t0" WHERE (...))\n\n' +
              '// where: { profile: { is: null } }\n' +
              'SELECT ... FROM "public"."User"\n' +
              '  LEFT JOIN "public"."Profile" AS "j0" ON ("j0"."userId") = ("public"."User"."id")\n' +
              '  WHERE ("j0"."userId" IS NULL)',
            ) + 'What does the difference tell you?',
            'Hai bộ lọc theo quan hệ được ghi log cạnh nhau trên Prisma 6.19.3:' + code(
              '// where: { posts: { some: { published: true } } }\n' +
              'SELECT ... FROM "public"."User" WHERE EXISTS(\n' +
              '  SELECT "t0"."authorId" FROM "public"."Post" AS "t0" WHERE (...))\n\n' +
              '// where: { profile: { is: null } }\n' +
              'SELECT ... FROM "public"."User"\n' +
              '  LEFT JOIN "public"."Profile" AS "j0" ON ("j0"."userId") = ("public"."User"."id")\n' +
              '  WHERE ("j0"."userId" IS NULL)',
            ) + 'Khác biệt đó nói lên điều gì?',
          ),
          options: [
            B(
              'The <code>LEFT JOIN</code> means <code>is: null</code> already loads each user\'s <code>Profile</code> row into memory, making it the pricier filter while making a follow-up <code>include</code> free',
              '<code>LEFT JOIN</code> nghĩa là <code>is: null</code> đã nạp sẵn các hàng <code>Profile</code> vào bộ nhớ, khiến nó đắt hơn nhưng bù lại làm phần <code>include</code> theo sau trở nên miễn phí',
            ),
            B(
              'Both queries run correlated subqueries under the hood; the <code>LEFT JOIN</code> is just how Prisma\'s query logger formats a <code>NOT EXISTS</code> on a one-to-one relation',
              'Cả hai đều chạy truy vấn con tương quan bên dưới; <code>LEFT JOIN</code> chỉ là cách bộ ghi log của Prisma trình bày một <code>NOT EXISTS</code> trên quan hệ một–một',
            ),
            B(
              'To-many filters (<code>some</code>/<code>every</code>/<code>none</code>) emit <code>EXISTS</code>/<code>NOT EXISTS</code>, while to-one <code>is</code> emits a <code>LEFT JOIN</code>; both still need a foreign-key index',
              'Lọc phía nhiều (<code>some</code>/<code>every</code>/<code>none</code>) sinh <code>EXISTS</code>/<code>NOT EXISTS</code>, còn <code>is</code> phía một sinh <code>LEFT JOIN</code>; cả hai đều cần chỉ mục trên khoá ngoại',
            ),
            B(
              'Because both filters already inspect the related tables in SQL, they return the matched child rows too and behave like an <code>include</code> with a nested <code>where</code>',
              'Vì cả hai bộ lọc đều đã soi các bảng liên quan trong SQL, chúng trả luôn các hàng con khớp điều kiện và hoạt động như một <code>include</code> kèm <code>where</code> lồng bên trong',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Measured, and the lesson prints <code>NOT EXISTS</code> for the second one — 6.19.3 emits a <code>LEFT JOIN</code> instead. The practical points survive either shape. Neither filter loads any related data: they narrow the parent list, and if you also want the rows you add <code>include</code> or <code>select</code> separately, which costs its own statement. Both need <code>@@index</code> on the referencing column, because a correlated <code>EXISTS</code> and a <code>LEFT JOIN</code> are equally miserable without one — and a three-level relation filter is three of them stacked, which is where <code>EXPLAIN ANALYZE</code> stops being optional. The habit is to read the log rather than predict it: the shape Prisma chooses is a version detail, and the index requirement is not.',
            'Đo thật, và bài học in ra <code>NOT EXISTS</code> cho cái thứ hai — 6.19.3 phát ra một <code>LEFT JOIN</code> thay vào đó. Những điểm thực tế thì đúng với cả hai hình dạng. Không bộ lọc nào nạp dữ liệu liên quan cả: chúng thu hẹp danh sách cha, còn muốn có luôn các hàng thì bạn thêm <code>include</code> hay <code>select</code> riêng, và nó tốn câu lệnh của nó. Cả hai đều cần <code>@@index</code> trên cột tham chiếu, vì một <code>EXISTS</code> tương quan và một <code>LEFT JOIN</code> đều khốn khổ như nhau khi thiếu nó — và một bộ lọc quan hệ ba tầng là ba cái như thế chồng lên nhau, đó là chỗ <code>EXPLAIN ANALYZE</code> hết còn là tuỳ chọn. Thói quen đúng là ĐỌC LOG chứ đừng đoán: hình dạng Prisma chọn là chi tiết theo phiên bản, còn yêu cầu về chỉ mục thì không.',
          ),
        }),

        mcq({
          prompt: B(
            'This was run on Prisma 6.19.3 against seven posts belonging to two authors, and all three lines are copied verbatim:' + code(
              "await p.post.findMany({ distinct: ['authorId'], orderBy: [{ authorId: 'asc' }, { views: 'desc' }] })\n" +
              '  -> [{ id: 1, authorId: 1, views: 300 }, { id: 3, authorId: 2, views: 50 }]\n\n' +
              "await p.post.findMany({ distinct: ['authorId'], orderBy: [{ views: 'asc' }] })\n" +
              '  -> [{ id: 2, authorId: 1, views: 10 }, { id: 3, authorId: 2, views: 50 }]      // no error\n\n' +
              "await p.post.findMany({ distinct: ['authorId'], take: 1, orderBy: { id: 'asc' } })\n" +
              '  -> SQL: SELECT "id", ... FROM "public"."Post" WHERE 1=1 ORDER BY "id" ASC OFFSET $1',
            ) + 'What do those three results establish?',
            'Đoạn sau chạy trên Prisma 6.19.3 với bảy bài viết thuộc hai tác giả, cả ba dòng đều chép nguyên văn:' + code(
              "await p.post.findMany({ distinct: ['authorId'], orderBy: [{ authorId: 'asc' }, { views: 'desc' }] })\n" +
              '  -> [{ id: 1, authorId: 1, views: 300 }, { id: 3, authorId: 2, views: 50 }]\n\n' +
              "await p.post.findMany({ distinct: ['authorId'], orderBy: [{ views: 'asc' }] })\n" +
              '  -> [{ id: 2, authorId: 1, views: 10 }, { id: 3, authorId: 2, views: 50 }]      // không lỗi\n\n' +
              "await p.post.findMany({ distinct: ['authorId'], take: 1, orderBy: { id: 'asc' } })\n" +
              '  -> SQL: SELECT "id", ... FROM "public"."Post" WHERE 1=1 ORDER BY "id" ASC OFFSET $1',
            ) + 'Ba kết quả đó xác lập điều gì?',
          ),
          options: [
            B(
              'The SQL has no <code>DISTINCT</code> and no <code>LIMIT</code> even with <code>take: 1</code> — Prisma deduplicates in memory after fetching rows, and never enforces the PostgreSQL <code>orderBy</code> rule',
              'SQL không có <code>DISTINCT</code> lẫn <code>LIMIT</code> dù đã <code>take: 1</code> — Prisma lọc trùng trong bộ nhớ sau khi kéo dữ liệu về, và không áp luật <code>orderBy</code> của PostgreSQL',
            ),
            B(
              'The second call proves <code>distinct</code> silently ignores <code>orderBy</code> whenever the distinct column is missing from it, which is why a different row came back',
              'Lời gọi thứ hai chứng minh <code>distinct</code> âm thầm bỏ qua <code>orderBy</code> khi cột distinct không nằm trong đó, nên một hàng khác mới được trả về',
            ),
            B(
              'PostgreSQL still executes <code>DISTINCT ON ("authorId")</code> internally; the missing <code>LIMIT</code> is a planner optimization because <code>DISTINCT ON</code> stops at one row per group',
              'PostgreSQL vẫn chạy <code>DISTINCT ON ("authorId")</code> bên dưới; việc thiếu <code>LIMIT</code> là tối ưu của bộ lập kế hoạch vì <code>DISTINCT ON</code> vốn chỉ giữ một hàng mỗi nhóm',
            ),
            B(
              'The second call should have errored and its success is a client bug; always put distinct columns first in <code>orderBy</code> because PostgreSQL requires that order for <code>distinct</code>',
              'Lời gọi thứ hai lẽ ra phải báo lỗi và việc nó chạy được là lỗi của client; luôn phải đặt cột distinct lên đầu <code>orderBy</code> vì PostgreSQL bắt buộc thứ tự đó cho <code>distinct</code>',
            ),
          ],
          correct: 0,
          explanation: EX(
            'The lesson says <code>distinct</code> becomes a real <code>DISTINCT ON</code> executed in the database, and that PostgreSQL requires the distinct columns to lead the <code>orderBy</code>. Measured on 6.19.3, all of that is false: the statement contains no <code>DISTINCT</code>, an <code>orderBy</code> that does not lead with <code>authorId</code> runs without complaint (it simply changes which row survives — the FIRST one in the given order wins), and <code>take: 1</code> did not become a <code>LIMIT</code>, because the engine cannot apply the limit until after de-duplication. The consequence is the one that matters on a large table: <code>distinct</code> shapes the result and does not reduce the work. When you need one row per group cheaply, write <code>DISTINCT ON</code> yourself in <code>$queryRaw</code>, or group and join.',
            'Bài học nói <code>distinct</code> thành một <code>DISTINCT ON</code> thật, chạy trong cơ sở dữ liệu, và rằng PostgreSQL bắt các cột distinct phải mở đầu <code>orderBy</code>. Đo trên 6.19.3 thì toàn bộ chỗ đó sai: câu lệnh không có chữ <code>DISTINCT</code> nào, một <code>orderBy</code> không mở đầu bằng <code>authorId</code> chạy êm không kêu ca (nó chỉ đổi hàng nào sống sót — hàng ĐẦU TIÊN theo thứ tự đã cho thắng), và <code>take: 1</code> không hề thành <code>LIMIT</code>, vì engine chưa cắt được trước khi lọc trùng xong. Hệ quả đáng nói trên một bảng lớn là: <code>distinct</code> nắn hình kết quả chứ không giảm khối lượng công việc. Khi bạn cần một hàng cho mỗi nhóm mà phải rẻ, hãy tự viết <code>DISTINCT ON</code> trong <code>$queryRaw</code>, hoặc gom nhóm rồi nối.',
          ),
        }),

        mcq({
          prompt: B(
            'A dashboard runs this against a filter that matches no rows, on Prisma 6.19.3:' + code(
              "const k = await prisma.post.aggregate({\n" +
              '  where: { id: -1 },\n' +
              '  _sum: { views: true }, _avg: { views: true }, _count: { _all: true },\n' +
              '});\n' +
              'console.log(JSON.stringify(k));',
            ) + code(
              'SELECT SUM("views") AS "_sum$views", AVG("views") AS "_avg$views", COUNT(*) AS "_count$_all"\n' +
              'FROM (SELECT "public"."Post"."views", "public"."Post"."id"\n' +
              '      FROM "public"."Post" WHERE "public"."Post"."id" = $1 OFFSET $2) AS "sub"\n\n' +
              '{"_sum":{"views":null},"_avg":{"views":null},"_count":{"_all":0}}',
            ) + 'Which two statements follow? (choose TWO)',
            'Một bảng điều khiển chạy đoạn sau với một bộ lọc không khớp hàng nào, trên Prisma 6.19.3:' + code(
              "const k = await prisma.post.aggregate({\n" +
              '  where: { id: -1 },\n' +
              '  _sum: { views: true }, _avg: { views: true }, _count: { _all: true },\n' +
              '});\n' +
              'console.log(JSON.stringify(k));',
            ) + code(
              'SELECT SUM("views") AS "_sum$views", AVG("views") AS "_avg$views", COUNT(*) AS "_count$_all"\n' +
              'FROM (SELECT "public"."Post"."views", "public"."Post"."id"\n' +
              '      FROM "public"."Post" WHERE "public"."Post"."id" = $1 OFFSET $2) AS "sub"\n\n' +
              '{"_sum":{"views":null},"_avg":{"views":null},"_count":{"_all":0}}',
            ) + 'Hai phát biểu nào đúng theo sau? (chọn HAI)',
          ),
          options: [
            B(
              '<code>_sum</code> and <code>_avg</code> return <code>null</code>, not <code>0</code> — SQL <code>SUM</code> and <code>AVG</code> over zero rows are <code>NULL</code> and Prisma passes them through, so callers expecting a number need <code>?? 0</code>',
              '<code>_sum</code> và <code>_avg</code> trả về <code>null</code> chứ không phải <code>0</code> — <code>SUM</code> và <code>AVG</code> trên tập rỗng là <code>NULL</code> trong SQL và Prisma giữ nguyên, nên nơi cần số phải dùng <code>?? 0</code>',
            ),
            B(
              'All three aggregates run inside PostgreSQL in a single SQL query (one pass over the matched rows), avoiding extra round-trips and repeated scans from separate calls',
              'Cả ba phép tổng hợp đều chạy trong PostgreSQL chỉ với một câu SQL (một lượt duyệt các hàng khớp), tránh nhiều vòng gọi mạng và việc quét lặp lại từ các lời gọi riêng',
            ),
            B(
              '<code>_count._all</code> is also <code>null</code> here and the <code>0</code> in the output came from Prisma normalizing it in JavaScript',
              '<code>_count._all</code> ở đây cũng là <code>null</code> và số <code>0</code> trong kết quả là do Prisma chuẩn hoá lại trong JavaScript',
            ),
            B(
              'The wrapping subquery means the aggregate runs in the query engine rather than in PostgreSQL, so it transfers every matching row first',
              'Truy vấn con bọc ngoài nghĩa là phép tổng hợp chạy trong engine truy vấn chứ không phải trong PostgreSQL, nên nó chuyển hết các hàng khớp về trước',
            ),
          ],
          correct: [0, 1],
          explanation: EX(
            'Two things worth carrying away. First, the <code>null</code>: <code>SUM</code> and <code>AVG</code> over zero rows are <code>NULL</code> by the SQL standard, while <code>COUNT</code> is <code>0</code> — so a revenue tile that renders <code>_sum.total</code> shows nothing rather than zero on a quiet day unless the consumer defaults it with <code>?? 0</code>. Second, the shape: all three aggregates are computed inside PostgreSQL in one SQL statement, avoiding extra round-trips and repeated table scans when the metrics share the same filter (note that an individual indexed <code>findFirst</code> for a min/max can still be cheap on its own). The wrapping subquery is not a sign of client-side work — it exists so that <code>take</code>, <code>skip</code> and <code>cursor</code> can narrow the input before the aggregate runs, which is why an <code>OFFSET</code> appears even when you passed neither. The same wrapper shows up on a plain <code>count()</code>, where the lesson prints the flat <code>SELECT COUNT(*) FROM "users"</code> form.',
            'Hai điều đáng mang theo. Một, cái <code>null</code>: <code>SUM</code> và <code>AVG</code> trên không hàng nào là <code>NULL</code> theo chuẩn SQL, còn <code>COUNT</code> là <code>0</code> — nên một ô doanh thu hiển thị <code>_sum.total</code> sẽ trống trơn chứ không phải bằng không vào ngày vắng khách trừ khi phía tiêu thụ đặt mặc định <code>?? 0</code>. Hai, hình dạng: cả ba phép tổng hợp được tính trong PostgreSQL chỉ trong một câu SQL, tránh thêm vòng gọi mạng và quét bảng lặp lại khi các chỉ số dùng chung một bộ lọc (lưu ý một lệnh <code>findFirst</code> riêng theo chỉ mục để lấy min/max vẫn có thể rẻ). Truy vấn con bọc ngoài không phải dấu hiệu tính phía client — nó tồn tại để <code>take</code>, <code>skip</code> và <code>cursor</code> thu hẹp đầu vào trước khi phép tổng hợp chạy, nên có một <code>OFFSET</code> dù bạn không truyền. Cùng lớp bọc ấy hiện ra ở <code>count()</code> trần, chỗ mà bài học in dạng phẳng <code>SELECT COUNT(*) FROM "users"</code>.',
          ),
        }),

        mcq({
          prompt: B(
            'Two versions of "authors whose posts average more than 100 views" were written:' + code(
              "A  groupBy({ by: ['authorId'], where: { views: { gt: 100 } }, _avg: { views: true } })\n" +
              "B  groupBy({ by: ['authorId'], having: { views: { _avg: { gt: 100 } } }, _avg: { views: true } })",
            ) + 'and B emitted:' + code(
              'SELECT COUNT(*) AS "_count$_all", AVG("views") AS "_avg$views", "authorId"\n' +
              'FROM "public"."Post" WHERE 1=1 GROUP BY "public"."Post"."authorId"\n' +
              'HAVING AVG("public"."Post"."views") > $1 ORDER BY "authorId" ASC',
            ) + 'Which describes the difference?',
            'Hai phiên bản của "những tác giả có bài viết trung bình hơn 100 lượt xem":' + code(
              "A  groupBy({ by: ['authorId'], where: { views: { gt: 100 } }, _avg: { views: true } })\n" +
              "B  groupBy({ by: ['authorId'], having: { views: { _avg: { gt: 100 } } }, _avg: { views: true } })",
            ) + 'và B phát ra:' + code(
              'SELECT COUNT(*) AS "_count$_all", AVG("views") AS "_avg$views", "authorId"\n' +
              'FROM "public"."Post" WHERE 1=1 GROUP BY "public"."Post"."authorId"\n' +
              'HAVING AVG("public"."Post"."views") > $1 ORDER BY "authorId" ASC',
            ) + 'Phát biểu nào mô tả đúng khác biệt?',
          ),
          options: [
            B(
              'Both queries return the same authors, and B is just more verbose — Prisma automatically rewrites a <code>where</code> filter on an aggregated column into a SQL <code>HAVING</code> clause',
              'Cả hai truy vấn trả về cùng tập tác giả, B chỉ viết dài hơn — Prisma tự động viết lại bộ lọc <code>where</code> trên cột có tổng hợp thành mệnh đề <code>HAVING</code> trong SQL',
            ),
            B(
              'A is the right choice: Prisma evaluates <code>having</code> inside the query engine after fetching every group, so B cannot use indexes and returns the same result much more slowly',
              'A mới đúng: Prisma tính <code>having</code> trong engine truy vấn sau khi kéo toàn bộ các nhóm về, nên B không tận dụng được chỉ mục và trả về cùng kết quả nhưng chậm hơn nhiều',
            ),
            B(
              'B is right; A filters rows BEFORE grouping, dropping posts under 100 views first — so A averages only each author\'s popular posts, inflating almost everyone over 100',
              'B mới đúng; A lọc hàng TRƯỚC khi gom nhóm, bỏ các bài dưới 100 lượt xem — nên A chỉ tính trung bình bài đông khách, đẩy hầu hết tác giả vượt 100',
            ),
            B(
              'Neither works as written: Prisma\'s <code>groupBy</code> cannot filter on aggregate values like <code>_avg</code> at all, so this requires a <code>$queryRaw</code> query with <code>HAVING</code>',
              'Cả hai đều không chạy: <code>groupBy</code> của Prisma hoàn toàn không lọc được theo giá trị tổng hợp như <code>_avg</code>, nên bài toán này bắt buộc phải viết <code>$queryRaw</code> có <code>HAVING</code>',
            ),
          ],
          correct: 2,
          explanation: EX(
            '<code>where</code> filters ROWS before grouping; <code>having</code> filters GROUPS after. A means "consider only posts over 100 views, then average them", which is a confidently wrong report rather than an error — every author with a single popular post qualifies. B means "consider all posts, keep the authors whose average exceeds 100", which is the question that was asked. Both run entirely in PostgreSQL. Worth knowing alongside: <code>groupBy</code> cannot group by an expression (<code>date_trunc(\'month\', …)</code>), cannot group across a relation, has no window functions, and produces no row for a period with no data — so a thirty-day chart silently arrives with twenty-six bars. All four of those are where a dashboard query leaves Prisma for <code>$queryRaw</code>.',
            '<code>where</code> lọc HÀNG trước khi gom nhóm; <code>having</code> lọc NHÓM sau khi gom. A nghĩa là "chỉ xét những bài trên 100 lượt xem rồi lấy trung bình", tức một báo cáo sai một cách tự tin chứ không phải một lỗi — mọi tác giả có đúng một bài đông khách đều lọt. B nghĩa là "xét mọi bài, giữ lại tác giả nào có trung bình vượt 100", đúng câu hỏi đã đặt ra. Cả hai đều chạy trọn vẹn trong PostgreSQL. Đáng biết kèm theo: <code>groupBy</code> không gom nhóm theo biểu thức được (<code>date_trunc(\'month\', …)</code>), không gom nhóm xuyên quan hệ được, không có hàm cửa sổ, và không sinh ra hàng nào cho một kỳ không có dữ liệu — nên một biểu đồ ba mươi ngày âm thầm về với hai mươi sáu cột. Cả bốn chỗ đó là nơi một truy vấn bảng điều khiển rời Prisma để sang <code>$queryRaw</code>.',
          ),
        }),

        mcq({
          prompt: B(
            'A feed is ordered by <code>publishedAt</code> descending. Which pair of <code>orderBy</code> problems is real?' + code(
              "orderBy: { publishedAt: 'desc' }",
            ),
            'Một bảng tin sắp xếp theo <code>publishedAt</code> giảm dần. Cặp vấn đề nào của <code>orderBy</code> là có thật?' + code(
              "orderBy: { publishedAt: 'desc' }",
            ),
          ),
          options: [
            B(
              'Prisma always appends the primary key as an implicit tiebreaker, so the only issue is null placement — and Prisma\'s <code>nulls</code> option is not supported on PostgreSQL',
              'Prisma luôn tự gắn khoá chính làm khoá phân định ngầm, nên vấn đề thật duy nhất là vị trí giá trị null — mà tuỳ chọn <code>nulls</code> của Prisma lại không chạy trên PostgreSQL',
            ),
            B(
              'JavaScript object key order is undefined across runtimes, so passing a single-key object is unreliable; you must wrap even one sort key in an array',
              'Thứ tự khoá trong object JavaScript không được bảo đảm giữa các runtime, nên truyền object một khoá là thiếu tin cậy; ngay cả một khoá sắp xếp cũng bắt buộc phải bọc trong mảng',
            ),
            B(
              'Sorting by a nullable column forces PostgreSQL into a sequential scan even with an index on <code>publishedAt</code>, so you must make the column <code>NOT NULL</code> before paginating',
              'Sắp xếp theo một cột cho phép null ép PostgreSQL phải quét tuần tự dù đã có chỉ mục trên <code>publishedAt</code>, nên phải đổi cột sang <code>NOT NULL</code> trước khi phân trang',
            ),
            B(
              'Tied timestamps have unstable page order without a unique tiebreaker (like <code>id</code>), and PostgreSQL sorts <code>NULL</code>s FIRST on <code>DESC</code> unless you set <code>nulls: \'last\'</code>',
              'Các hàng trùng dấu thời gian không có thứ tự phân trang ổn định nếu thiếu khoá phụ duy nhất (như <code>id</code>), và PostgreSQL đẩy <code>NULL</code> lên ĐẦU khi <code>DESC</code> nếu không ghi <code>nulls: \'last\'</code>',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Two independent problems, both quiet. The tiebreaker one is the expensive half: without a unique last key — e.g. <code>[{ publishedAt: { sort: \'desc\', nulls: \'last\' } }, { id: \'desc\' }]</code> — two rows with the same timestamp can swap places between two queries, so an offset page boundary repeats one row and skips another, and it is invisible until the data has enough ties. Cursor pagination has the same requirement from the other end, since whatever you cursor on must be the LAST key in the <code>orderBy</code> or the sort order and the cursor disagree. The nulls one is a display bug rather than a correctness bug, and it surprises people because PostgreSQL treats <code>NULL</code> as larger than everything: <code>DESC</code> puts them first (pushing drafts to the top of the feed), <code>ASC</code> puts them last, which is the opposite of the usual intention. Object key order does happen to be preserved in practice, but an array states the priority explicitly instead of relying on it.',
            'Hai vấn đề độc lập, cả hai đều lặng lẽ. Chuyện khoá phân định là nửa tốn kém: thiếu một khoá cuối duy nhất — như <code>[{ publishedAt: { sort: \'desc\', nulls: \'last\' } }, { id: \'desc\' }]</code> — hai hàng cùng dấu thời gian có thể đổi chỗ giữa hai lần truy vấn, khiến ranh giới trang theo offset lặp lại một hàng và bỏ sót một hàng khác, và nó vô hình cho tới khi dữ liệu đủ nhiều chỗ trùng. Phân trang bằng con trỏ cũng đòi hỏi y hệt từ đầu bên kia, vì thứ bạn dùng làm con trỏ phải là khoá CUỐI trong <code>orderBy</code>, không thì thứ tự sắp xếp và con trỏ nói khác nhau. Chuyện null là lỗi hiển thị chứ không phải lỗi đúng sai, và nó làm người ta ngạc nhiên vì PostgreSQL coi <code>NULL</code> lớn hơn mọi thứ: <code>DESC</code> đẩy chúng lên đầu (đẩy bài nháp lên đầu bảng tin), <code>ASC</code> đẩy xuống cuối — ngược với ý định thông thường. Thứ tự khoá trong object trên thực tế có được giữ, nhưng một mảng thì NÓI RÕ thứ tự ưu tiên thay vì trông chờ vào nó.',
          ),
        }),

        mcq({
          prompt: B(
            'A search box uses <code>contains</code> with <code>mode: \'insensitive\'</code> over <code>title</code> and <code>body</code>, and it has become slow. The team is deciding what to do. Which sequence is right?',
            'Một ô tìm kiếm dùng <code>contains</code> kèm <code>mode: \'insensitive\'</code> trên <code>title</code> và <code>body</code>, và nó đã chậm. Nhóm đang cân nhắc phải làm gì. Trình tự nào ĐÚNG?',
          ),
          options: [
            B(
              'Migrate to a dedicated search engine immediately: PostgreSQL cannot index leading-wildcard substring searches at all, so any schema-level step is wasted work',
              'Chuyển ngay sang máy tìm kiếm chuyên dụng: PostgreSQL hoàn toàn không đánh chỉ mục được phép tìm chuỗi con có wildcard ở đầu, nên mọi bước trung gian đều vô ích',
            ),
            B(
              'Enable Prisma\'s preview <code>fullTextSearch</code> and use <code>{ title: { search: … } }</code> — it compiles to <code>to_tsquery</code> against a stored column and index, fixing performance in one line',
              'Bật tính năng xem trước <code>fullTextSearch</code> của Prisma rồi dùng <code>{ title: { search: … } }</code> — nó biên dịch thành <code>to_tsquery</code> trên một cột lưu sẵn có chỉ mục, vá gọn hiệu năng trong một dòng',
            ),
            B(
              'Add <code>@@index([title])</code> and <code>@@index([body])</code> in <code>schema.prisma</code>; PostgreSQL\'s planner will then serve <code>ILIKE \'%…%\'</code> directly from those B-tree indexes',
              'Thêm <code>@@index([title])</code> và <code>@@index([body])</code> trong <code>schema.prisma</code>; bộ lập kế hoạch PostgreSQL khi đó sẽ phục vụ <code>ILIKE \'%…%\'</code> trực tiếp từ hai chỉ mục B-tree đó',
            ),
            B(
              'Enable <code>pg_trgm</code> and add a GIN trigram index so the existing Prisma <code>ILIKE</code> query uses an index; only switch to <code>$queryRaw</code> for fuzzy <code>%</code> matching or ranked <code>tsvector</code>',
              'Bật <code>pg_trgm</code> và thêm chỉ mục GIN trigram để câu <code>ILIKE</code> cũ của Prisma chạy qua chỉ mục; chỉ chuyển sang <code>$queryRaw</code> khi cần khớp mờ <code>%</code> hoặc xếp hạng bằng <code>tsvector</code>',
            ),
          ],
          correct: 3,
          explanation: EX(
            'The trigram index is the highest effort-to-benefit step in the whole chapter: run <code>CREATE EXTENSION IF NOT EXISTS pg_trgm;</code> and create a GIN <code>gin_trgm_ops</code> index in a hand-written migration, and the existing Prisma <code>ILIKE \'%…%\'</code> query becomes index-backed with no application code changes. Note that <code>ILIKE</code> still only does exact substring matching — a trigram index speeds it up, but if you actually want typo-tolerant (fuzzy) matching, you must query with <code>pg_trgm</code>\'s <code>%</code> operator or <code>similarity()</code> via <code>$queryRaw</code>. Similarly, when you need RANKING — a title hit outscoring a body hit — add a generated <code>tsvector</code> column with a GIN index and query it with <code>setweight</code>, <code>ts_rank</code> and <code>websearch_to_tsquery</code> through <code>$queryRaw</code>. A plain B-tree cannot serve a leading wildcard at all, and Prisma\'s preview <code>search</code> operator computes <code>to_tsvector</code> on the fly with NO stored column and no index, so it does not solve the performance problem. A separate search engine is justified by requirements — facets, synonyms, cross-corpus typo tolerance — not by row count.',
            'Chỉ mục trigram là bước có tỷ lệ công sức trên lợi ích cao nhất trong cả chương: chạy <code>CREATE EXTENSION IF NOT EXISTS pg_trgm;</code> và tạo chỉ mục GIN <code>gin_trgm_ops</code> trong một migration viết tay là câu truy vấn <code>ILIKE \'%…%\'</code> cũ của Prisma được chỉ mục đỡ ngay mà không cần đổi mã ứng dụng. Lưu ý rằng <code>ILIKE</code> vẫn chỉ khớp chuỗi con chính xác — chỉ mục trigram chỉ tăng tốc cho nó; nếu thật sự cần khớp mờ (chịu gõ sai), bạn phải chuyển sang toán tử <code>%</code> hoặc <code>similarity()</code> của <code>pg_trgm</code> qua <code>$queryRaw</code>. Tương tự, khi cần XẾP HẠNG — cú trúng ở tiêu đề hơn điểm cú trúng ở thân bài — hãy thêm cột <code>tsvector</code> sinh tự động kèm chỉ mục GIN và truy vấn bằng <code>setweight</code>, <code>ts_rank</code> và <code>websearch_to_tsquery</code> qua <code>$queryRaw</code>. B-tree thường không phục vụ được ký tự đại diện đứng đầu, còn toán tử <code>search</code> xem trước của Prisma tính <code>to_tsvector</code> tại chỗ mà KHÔNG có cột lưu sẵn hay chỉ mục, nên không giải quyết vấn đề hiệu năng. Một máy tìm kiếm riêng được biện minh bằng YÊU CẦU — bộ lọc theo mặt, từ đồng nghĩa, chịu gõ sai trên toàn kho — chứ không phải bằng số hàng.',
          ),
        }),

        // ── Chương 6 — Migration ────────────────────────────────────────
        mcq({
          prompt: B(
            'A migrations folder looks like this:' + code(
              'prisma/migrations/\n' +
              '  0_init/migration.sql\n' +
              '  20260622_add_message_reply_support/migration.sql\n' +
              '  20260706130000_add_music_and_profile/migration.sql\n' +
              '  migration_lock.toml',
            ) + 'Which two statements are correct? (choose TWO)',
            'Một thư mục migration trông như thế này:' + code(
              'prisma/migrations/\n' +
              '  0_init/migration.sql\n' +
              '  20260622_add_message_reply_support/migration.sql\n' +
              '  20260706130000_add_music_and_profile/migration.sql\n' +
              '  migration_lock.toml',
            ) + 'Hai phát biểu nào ĐÚNG? (chọn HAI)',
          ),
          options: [
            B(
              'Migrations run in lexicographic order of the folder name, which is why <code>0_init</code> comes first and why the timestamp prefix exists at all — the order is a property of the NAME, not of the file dates',
              'Migration chạy theo thứ tự từ điển của tên thư mục, và đó là lý do <code>0_init</code> đứng trước, cũng là lý do tồn tại phần tiền tố dấu thời gian — thứ tự là thuộc tính của cái TÊN chứ không phải của ngày tháng của tệp',
            ),
            B(
              '<code>migration_lock.toml</code> records the provider the SQL was written for, so switching provider errors instead of silently generating MySQL SQL against PostgreSQL; commit it and never edit it',
              '<code>migration_lock.toml</code> ghi lại provider mà đám SQL này được viết cho, nên đổi provider sẽ báo lỗi thay vì âm thầm sinh SQL của MySQL để chạy trên PostgreSQL; hãy commit nó và đừng bao giờ sửa',
            ),
            B(
              'Each folder may hold several <code>.sql</code> files, which Prisma concatenates in alphabetical order before applying',
              'Mỗi thư mục có thể chứa nhiều tệp <code>.sql</code>, Prisma nối chúng theo thứ tự bảng chữ cái rồi mới áp dụng',
            ),
            B(
              '<code>migration_lock.toml</code> is a per-machine advisory lock that stops two developers applying migrations at once; it is gitignored',
              '<code>migration_lock.toml</code> là một khoá tư vấn theo từng máy, ngăn hai lập trình viên cùng áp migration một lúc; nó nằm trong gitignore',
            ),
          ],
          correct: [0, 1],
          explanation: EX(
            'The folder name is the identity and the ordering, which is why the format is <code>&lt;timestamp&gt;_&lt;name&gt;</code>: for that shape, lexicographic and chronological agree. <code>0_init</code> sorting first is not a special case — <code>0</code> simply sorts before <code>2</code>, and that is exactly why a baseline is named that way. Each folder holds exactly one <code>migration.sql</code>. All of it is committed, because migrations are source code: reviewed in a pull request, versioned, and the way a new developer builds a database that matches production. And the row-level detail that decides everything else in this chapter lives in <code>_prisma_migrations</code>: <code>migration_name</code>, <code>checksum</code>, <code>finished_at</code>, <code>rolled_back_at</code> and <code>applied_steps_count</code>.',
            'Tên thư mục vừa là định danh vừa là thứ tự, và đó là lý do khuôn tên là <code>&lt;dấu thời gian&gt;_&lt;tên&gt;</code>: với khuôn ấy, thứ tự từ điển trùng với thứ tự thời gian. Việc <code>0_init</code> đứng đầu không phải một ngoại lệ — <code>0</code> đơn giản là đứng trước <code>2</code>, và đó chính là lý do một bản nền được đặt tên như thế. Mỗi thư mục chứa đúng một tệp <code>migration.sql</code>. Tất cả đều được commit, vì migration là mã nguồn: được review trong pull request, được đánh phiên bản, và là cách một lập trình viên mới dựng ra một cơ sở dữ liệu khớp với production. Còn phần chi tiết mức hàng quyết định mọi thứ còn lại trong chương này thì nằm ở <code>_prisma_migrations</code>: <code>migration_name</code>, <code>checksum</code>, <code>finished_at</code>, <code>rolled_back_at</code> và <code>applied_steps_count</code>.',
          ),
        }),

        mcq({
          prompt: B(
            'A production deploy runs as a database user that has full rights inside one database and cannot <code>CREATE DATABASE</code>. <code>migrate deploy</code> works there; <code>migrate dev</code> fails with <code>P3014</code>. Why?',
            'Một lần deploy production chạy bằng một tài khoản cơ sở dữ liệu có toàn quyền bên trong một database và KHÔNG có quyền <code>CREATE DATABASE</code>. <code>migrate deploy</code> chạy được ở đó; <code>migrate dev</code> hỏng với <code>P3014</code>. Vì sao?',
          ),
          options: [
            B(
              '<code>migrate dev</code> creates a throwaway shadow database to replay and diff history; <code>migrate deploy</code> uses no shadow DB, never prompts, and only runs pending SQL',
              '<code>migrate dev</code> tạo một shadow database dùng một lần để phát lại và so lịch sử; <code>migrate deploy</code> không tạo shadow database, không hỏi và chỉ áp các tệp còn chờ',
            ),
            B(
              '<code>migrate deploy</code> runs each migration file outside a transaction, which needs fewer database privileges than the transactional DDL path that <code>migrate dev</code> requires',
              '<code>migrate deploy</code> chạy mỗi tệp migration bên ngoài giao dịch, đòi ít quyền cơ sở dữ liệu hơn so với luồng DDL trong giao dịch mà <code>migrate dev</code> bắt buộc phải dùng',
            ),
            B(
              '<code>migrate deploy</code> does not execute DDL against user tables — it only marks existing migrations applied in <code>_prisma_migrations</code>, so it needs write access to one table',
              '<code>migrate deploy</code> không chạy DDL lên các bảng dữ liệu — nó chỉ ghi nhận migration đã áp trong <code>_prisma_migrations</code>, nên chỉ cần quyền ghi trên đúng một bảng đó',
            ),
            B(
              '<code>migrate dev</code> needs <code>CREATE DATABASE</code> to acquire a server-wide advisory lock blocking concurrent deploys; <code>migrate deploy</code> omits that lock to work on managed hosts',
              '<code>migrate dev</code> cần quyền <code>CREATE DATABASE</code> để lấy khoá tư vấn toàn máy chủ nhằm chặn deploy song song; <code>migrate deploy</code> bỏ qua khoá đó để chạy được trên dịch vụ thuê',
            ),
          ],
          correct: 0,
          explanation: EX(
            'The shadow database is the difference. <code>migrate dev</code> creates one, replays every migration from <code>0_init</code> into it — which verifies the history is REPLAYABLE, so a fresh developer or a clean CI database can build the schema from scratch — then diffs it against your schema to generate the new migration, and against the real database to detect drift. All of that needs <code>CREATE DATABASE</code>, which managed providers correctly refuse; the fix is <code>shadowDatabaseUrl</code> pointing at a second empty database you created yourself. <code>migrate deploy</code> does none of it, which is exactly why it is the production command: no shadow, no prompts, no generated files, and a non-zero exit code your pipeline can gate on. It is also the escape hatch — it applies a hand-written migration that <code>migrate dev</code> would refuse to generate.',
            'Shadow database chính là khác biệt. <code>migrate dev</code> tạo một cái, phát lại mọi migration từ <code>0_init</code> vào đó — việc này xác nhận lịch sử PHÁT LẠI ĐƯỢC, tức một lập trình viên mới hay một cơ sở dữ liệu CI sạch có thể dựng lược đồ từ đầu — rồi so nó với lược đồ của bạn để sinh migration mới, và so với cơ sở dữ liệu thật để phát hiện trôi dạt. Tất cả những việc đó cần <code>CREATE DATABASE</code>, thứ mà các nhà cung cấp quản lý từ chối một cách đúng đắn; cách vá là <code>shadowDatabaseUrl</code> trỏ vào một database rỗng thứ hai do chính bạn tạo. <code>migrate deploy</code> không làm gì trong số đó, và đó đúng là lý do nó là lệnh của production: không shadow, không hỏi han, không sinh tệp, và một mã thoát khác không để đường ống của bạn chặn lại. Nó cũng là lối thoát hiểm — nó áp được một migration viết tay mà <code>migrate dev</code> sẽ từ chối sinh ra.',
          ),
        }),

        mcq({
          prompt: B(
            'A hosted database needs a shadow database, so a developer copies a connection string from the dashboard into <code>SHADOW_DATABASE_URL</code>. What must that URL point at, and why?',
            'Một cơ sở dữ liệu thuê cần shadow database, nên một lập trình viên chép một chuỗi kết nối từ trang quản trị vào <code>SHADOW_DATABASE_URL</code>. URL đó phải trỏ vào đâu, và vì sao?',
          ),
          options: [
            B(
              'The same database as <code>DATABASE_URL</code> — Prisma isolates the replay in a separate temporary PostgreSQL schema inside it, so one connection string is enough',
              'Cùng một database với <code>DATABASE_URL</code> — Prisma tự cách ly lượt phát lại trong một schema PostgreSQL tạm bên trong đó, nên chỉ cần một chuỗi kết nối',
            ),
            B(
              'A read replica of production, so Prisma can verify the migration replay against realistic schema state without adding write load to the primary',
              'Một bản sao chỉ đọc của production, để Prisma kiểm lượt phát lại trên trạng thái thực tế mà không tạo thêm tải ghi lên máy chủ chính',
            ),
            B(
              'A disposable database: <code>migrate dev</code> drops and resets every table in it on each run, so pointing it at staging wipes staging without warning',
              'Một database dùng xong bỏ: <code>migrate dev</code> xoá mọi bảng trong đó ở mỗi lần chạy, nên trỏ nhầm vào staging sẽ xoá sạch staging không báo trước',
            ),
            B(
              'Any empty database — if tables appear in it later, Prisma detects the existing data and refuses to reset, which guards against pointing it at a real environment',
              'Bất kỳ database rỗng nào — nếu về sau nó có bảng, Prisma sẽ phát hiện dữ liệu đang có và từ chối reset, giúp tránh trỏ nhầm vào một môi trường thật',
            ),
          ],
          correct: 2,
          explanation: EX(
            'The shadow database is reset by design. That is not a warning buried in the docs, it is the documented behaviour, and there is no guard: Prisma cannot know that the database you named is your staging environment. The failure bites hardest on a hosted provider, where the two connection strings are copied from the same dashboard page and differ by one character. Two habits make it safe: point it at a database whose name says it is disposable, and keep it in a local <code>.env</code> only, never in a deployed environment — <code>migrate deploy</code> never uses one, so production has no reason to know the URL exists. The same "read the target before the destructive command" discipline applies to <code>migrate reset</code>, whose one-keystroke prompt is the only thing between you and replaying 118 migrations onto an empty production database.',
            'Shadow database bị reset theo THIẾT KẾ. Đó không phải một cảnh báo giấu trong tài liệu, đó là hành vi được ghi rõ, và không có lớp bảo vệ nào: Prisma không thể biết cái database bạn nêu tên chính là môi trường staging của bạn. Cú này cắn đau nhất ở nhà cung cấp thuê, nơi hai chuỗi kết nối được chép từ cùng một trang quản trị và chỉ khác nhau một ký tự. Hai thói quen làm nó an toàn: trỏ vào một database mà cái tên đã nói lên rằng nó dùng xong vứt, và chỉ giữ nó trong <code>.env</code> ở máy, không bao giờ đưa vào môi trường đã triển khai — <code>migrate deploy</code> không bao giờ dùng tới nó, nên production chẳng có lý do gì phải biết URL ấy tồn tại. Cũng kỷ luật "đọc cái đích trước khi gõ lệnh phá huỷ" ấy áp cho <code>migrate reset</code>, mà lời nhắc một phím của nó là thứ duy nhất đứng giữa bạn và việc phát lại 118 migration lên một cơ sở dữ liệu production trống rỗng.',
          ),
        }),

        mcq({
          prompt: B(
            'A comment line was appended to a migration that had already been applied. Then, on Prisma 6.19.3, three commands were run and the output is copied verbatim:' + code(
              '$ shasum -a 256 prisma/migrations/20260101000000_init/migration.sql\n' +
              '83458e1fb05666bef5dd4617130ad16f2e7d23ab276b39a95bb88a8db3269241\n' +
              '$ psql -c "SELECT checksum FROM _prisma_migrations WHERE migration_name = \'20260101000000_init\'"\n' +
              'bda7426d079503c17a180976a6368dd0916da4c6f093fc7b47f1a9a891bca82d\n\n' +
              '$ npx prisma migrate deploy   -> Applying migration `20260102000000_add_body` … successfully applied.\n' +
              '$ npx prisma migrate status   -> Database schema is up to date!\n' +
              '$ npx prisma migrate dev      -> The migration `20260101000000_init` was modified after it\n' +
              '                                 was applied. We need to reset the "public" schema …\n' +
              '                                 All data will be lost.',
            ) + 'What does that establish?',
            'Một dòng chú thích được thêm vào cuối một migration ĐÃ ÁP DỤNG. Sau đó, trên Prisma 6.19.3, ba lệnh được chạy và kết quả chép nguyên văn:' + code(
              '$ shasum -a 256 prisma/migrations/20260101000000_init/migration.sql\n' +
              '83458e1fb05666bef5dd4617130ad16f2e7d23ab276b39a95bb88a8db3269241\n' +
              '$ psql -c "SELECT checksum FROM _prisma_migrations WHERE migration_name = \'20260101000000_init\'"\n' +
              'bda7426d079503c17a180976a6368dd0916da4c6f093fc7b47f1a9a891bca82d\n\n' +
              '$ npx prisma migrate deploy   -> Applying migration `20260102000000_add_body` … successfully applied.\n' +
              '$ npx prisma migrate status   -> Database schema is up to date!\n' +
              '$ npx prisma migrate dev      -> The migration `20260101000000_init` was modified after it\n' +
              '                                 was applied. We need to reset the "public" schema …\n' +
              '                                 All data will be lost.',
            ) + 'Điều đó xác lập được gì?',
          ),
          options: [
            B(
              'The values differ because <code>checksum</code> hashes the resulting schema state rather than the SQL file, so appending a comment cannot invalidate it and nothing is wrong',
              'Hai giá trị khác nhau vì <code>checksum</code> băm trạng thái lược đồ kết quả chứ không băm tệp SQL, nên thêm dòng chú thích không làm lệch nó và ở đây không có gì sai',
            ),
            B(
              '<code>migrate deploy</code> succeeded because it re-hashed the edited SQL file and updated the stored <code>checksum</code> column, which is why <code>status</code> then looked clean',
              '<code>migrate deploy</code> chạy được vì nó tự băm lại tệp SQL đã sửa rồi cập nhật cột <code>checksum</code> đã lưu, nên ngay sau đó <code>status</code> báo sạch',
            ),
            B(
              '<code>migrate dev</code> is reporting schema drift rather than a checksum mismatch — the real cause is the column from the second migration, and re-running <code>deploy</code> fixes it',
              '<code>migrate dev</code> đang báo trôi dạt lược đồ chứ không phải lệch checksum — nguyên nhân thật là cái cột do migration thứ hai thêm vào, và chạy lại <code>deploy</code> là hết',
            ),
            B(
              'Neither <code>migrate deploy</code> nor <code>migrate status</code> checks stored hashes — only <code>migrate dev</code> detects the edit and demands a full reset instead of repairing it',
              'Cả <code>migrate deploy</code> lẫn <code>migrate status</code> đều không so mã băm đã lưu — chỉ <code>migrate dev</code> phát hiện tệp bị sửa và đòi reset toàn bộ thay vì tự vá',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Measured end to end, and the lesson\'s claim that editing an applied migration "breaks every future deploy" is not what 6.19.3 does. <code>migrate deploy</code> reads the folder, reads which names are already in <code>_prisma_migrations</code>, and applies the rest — it never compares a hash. <code>migrate status</code> is equally quiet. The check lives in <code>migrate dev</code>, because that is the command that replays the history into a shadow database, and it does not offer to fix anything: it asks to reset. Two consequences worth holding together. The rule "never edit an applied migration" is still right, and its justification is that the recorded history stops describing what actually ran — a correctness argument, not a "the pipeline will stop you" argument. And a green <code>migrate status</code> proves only that no name is pending; it is not evidence that the files and the database agree.',
            'Đo đủ từ đầu đến cuối, và lời khẳng định của bài học rằng sửa một migration đã áp dụng "làm chết mọi lần deploy sau đó" không phải thứ 6.19.3 làm. <code>migrate deploy</code> đọc thư mục, đọc xem những tên nào đã có trong <code>_prisma_migrations</code>, rồi áp phần còn lại — nó không hề so một mã băm nào. <code>migrate status</code> cũng lặng thinh y vậy. Phép kiểm nằm ở <code>migrate dev</code>, vì đó là lệnh phát lại lịch sử vào một shadow database, và nó không đề nghị sửa gì cả: nó đòi reset. Hai hệ quả nên nhớ chung với nhau. Luật "đừng bao giờ sửa một migration đã áp dụng" vẫn đúng, và lý lẽ của nó là lịch sử được ghi lại thôi không còn mô tả thứ đã thật sự chạy — một lập luận về tính đúng đắn, chứ không phải lập luận "đường ống sẽ chặn bạn lại". Và một <code>migrate status</code> xanh chỉ chứng minh rằng không có cái tên nào đang chờ; nó không phải bằng chứng rằng các tệp và cơ sở dữ liệu đồng ý với nhau.',
          ),
        }),

        mcq({
          prompt: B(
            'A field is renamed in the schema and the generated migration is read before committing:' + code(
              'model User {\n' +
              '- fullName String? @map("full_name")\n' +
              '+ fullName String? @map("ho_ten")\n' +
              '}',
            ) + code(
              'ALTER TABLE "users" DROP COLUMN "full_name";\n' +
              'ALTER TABLE "users" ADD COLUMN     "ho_ten" TEXT;',
            ) + 'What is happening, and what should the file say instead?',
            'Một trường được đổi tên trong lược đồ và migration sinh ra được đọc trước khi commit:' + code(
              'model User {\n' +
              '- fullName String? @map("full_name")\n' +
              '+ fullName String? @map("ho_ten")\n' +
              '}',
            ) + code(
              'ALTER TABLE "users" DROP COLUMN "full_name";\n' +
              'ALTER TABLE "users" ADD COLUMN     "ho_ten" TEXT;',
            ) + 'Chuyện gì đang xảy ra, và tệp đó lẽ ra phải viết gì?',
          ),
          options: [
            B(
              'Prisma diffs states and treats a rename as drop-plus-add, wiping all data in that column; replace both lines with <code>ALTER TABLE "users" RENAME COLUMN "full_name" TO "ho_ten";</code>',
              'Prisma so hai trạng thái nên coi đổi tên là xoá rồi thêm, làm mất sạch dữ liệu cột đó; hãy thay cả hai dòng bằng <code>ALTER TABLE "users" RENAME COLUMN "full_name" TO "ho_ten";</code>',
            ),
            B(
              'The generated SQL is safe: when PostgreSQL executes a <code>DROP COLUMN</code> followed immediately by an <code>ADD COLUMN</code> of the same type in one transaction, it preserves the data',
              'SQL sinh ra là an toàn: khi PostgreSQL chạy <code>DROP COLUMN</code> đi liền ngay sau bằng <code>ADD COLUMN</code> cùng kiểu trong cùng một giao dịch, nó tự giữ lại dữ liệu',
            ),
            B(
              'Changing <code>@map</code> only renames the property in the generated Prisma Client, so this migration is unnecessary — delete the folder and run <code>prisma generate</code>',
              'Đổi <code>@map</code> chỉ đổi tên thuộc tính trong Prisma Client sinh ra, nên migration này hoàn toàn thừa — hãy xoá thư mục đi rồi chạy lại <code>prisma generate</code>',
            ),
            B(
              'Prisma detected the rename and chose two statements deliberately because <code>RENAME COLUMN</code> takes an <code>ACCESS EXCLUSIVE</code> lock, whereas <code>DROP</code> and <code>ADD</code> avoid it',
              'Prisma nhận ra phép đổi tên và cố ý phát ra hai câu lệnh vì <code>RENAME COLUMN</code> giữ khoá <code>ACCESS EXCLUSIVE</code>, còn cặp <code>DROP</code> và <code>ADD</code> thì tránh được khoá đó',
            ),
          ],
          correct: 0,
          explanation: EX(
            'The generator has no way to know a rename happened — it sees a before state and an after state, and the minimal SQL between them is a drop and an add. On a development database with test data this is invisible; on production it is silent, permanent data loss and the migration reports success. The habit that catches it is mechanical: read every generated migration before committing and search it for <code>DROP</code>. <code>migrate dev</code> does warn in its interactive prompt, but a warning in a wall of green output is a warning nobody reads, and in a pipeline nobody sees it at all. Note also that <code>RENAME COLUMN</code> is metadata-only and instant at any table size — the two-step version is the one that rewrites data.',
            'Bộ sinh mã không có cách nào biết là đã có một phép đổi tên — nó thấy một trạng thái trước và một trạng thái sau, và đoạn SQL tối thiểu giữa hai cái đó là một lệnh xoá cộng một lệnh thêm. Trên một cơ sở dữ liệu phát triển với dữ liệu thử thì chuyện này vô hình; trên production nó là mất dữ liệu vĩnh viễn trong im lặng, và migration vẫn báo thành công. Thói quen bắt được nó thì máy móc thôi: đọc mọi migration sinh ra trước khi commit và tìm chữ <code>DROP</code> trong đó. <code>migrate dev</code> có cảnh báo trong lời nhắc tương tác, nhưng một cảnh báo nằm giữa một bức tường chữ xanh là một cảnh báo không ai đọc, còn trong một đường ống thì chẳng ai thấy nó bao giờ. Cũng để ý rằng <code>RENAME COLUMN</code> chỉ đụng siêu dữ liệu và tức thì với mọi cỡ bảng — chính bản hai bước mới là bản viết lại dữ liệu.',
          ),
        }),

        mcq({
          prompt: B(
            'A migration with two statements was deployed to PostgreSQL 16.14 and the second one failed. Afterwards, this was measured:' + code(
              '-- migration.sql\n' +
              'ALTER TABLE "Note" ADD COLUMN "note" TEXT;\n' +
              'ALTER TABLE "Note" ADD CONSTRAINT "note_total_nonneg" CHECK ("total" >= 0);',
            ) + code(
              'Error: P3018 … Database error code: 23514\n' +
              'ERROR: check constraint "note_total_nonneg" of relation "Note" is violated by some row\n\n' +
              'SELECT migration_name, applied_steps_count FROM _prisma_migrations;\n' +
              ' 20260102000000_bad  |  0\n\n' +
              '\\d "Note"   ->  id | title | total          (no "note" column)',
            ) + 'What state is the database in?',
            'Một migration hai câu lệnh được deploy lên PostgreSQL 16.14 và câu thứ hai hỏng. Sau đó đo được:' + code(
              '-- migration.sql\n' +
              'ALTER TABLE "Note" ADD COLUMN "note" TEXT;\n' +
              'ALTER TABLE "Note" ADD CONSTRAINT "note_total_nonneg" CHECK ("total" >= 0);',
            ) + code(
              'Error: P3018 … Database error code: 23514\n' +
              'ERROR: check constraint "note_total_nonneg" of relation "Note" is violated by some row\n\n' +
              'SELECT migration_name, applied_steps_count FROM _prisma_migrations;\n' +
              ' 20260102000000_bad  |  0\n\n' +
              '\\d "Note"   ->  id | title | total          (không có cột "note")',
            ) + 'Cơ sở dữ liệu đang ở trạng thái nào?',
          ),
          options: [
            B(
              'Half-migrated: the <code>note</code> column was created on disk but stays hidden from <code>\\d</code> until the failed migration is resolved, so you must drop that column manually first',
              'Áp dụng dở dang: cột <code>note</code> đã được tạo trên đĩa nhưng bị <code>\\d</code> ẩn đi cho tới khi migration hỏng được xử lý, nên trước hết phải xoá cột đó bằng tay',
            ),
            B(
              'The schema is unchanged — PostgreSQL rolled back the whole file (confirmed by <code>\\d</code> having no <code>note</code> column), but the failed row blocks future deploys with <code>P3009</code>',
              'Lược đồ vẫn nguyên vẹn — PostgreSQL đã cuộn lại cả tệp (bằng chứng là <code>\\d</code> không có cột <code>note</code>), nhưng hàng hỏng sẽ chặn mọi lần deploy sau bằng <code>P3009</code>',
            ),
            B(
              'PostgreSQL created the constraint as <code>NOT VALID</code> and only its scan failed, so both the <code>note</code> column and the constraint are already present and need no cleanup',
              'PostgreSQL đã tạo ràng buộc ở dạng <code>NOT VALID</code> và chỉ bước quét kiểm tra bị lỗi, nên cả cột <code>note</code> lẫn ràng buộc đều đã nằm trong bảng và không cần dọn',
            ),
            B(
              'The next <code>migrate deploy</code> will automatically retry the migration from scratch, because <code>applied_steps_count = 0</code> tells Prisma it never started',
              'Lần <code>migrate deploy</code> tiếp theo sẽ tự động chạy lại migration từ đầu, vì <code>applied_steps_count = 0</code> báo cho Prisma biết nó chưa từng bắt đầu',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Measured, and it is better news than it looks. PostgreSQL wraps each migration file in a transaction (transactional DDL), so a failure at statement two rolls back statement one with it — the real proof is <code>\\d "Note"</code> showing no <code>note</code> column. Do not rely on <code>applied_steps_count = 0</code> by itself as proof of a full rollback: Prisma can leave it at <code>0</code> whenever a migration script fails, even on a database without transactional DDL (like MySQL) where an earlier statement already committed on disk. What is blocked here is the RECORD: a row with <code>finished_at</code> and <code>rolled_back_at</code> both <code>NULL</code> is a failed migration, and every subsequent <code>migrate deploy</code> refuses with <code>P3009</code> until someone resolves it. The protocol is: inspect the actual schema and <code>logs</code>, decide forward or back, do any manual cleanup needed, and only then mark the row — because <code>migrate resolve</code> changes the record and nothing else.',
            'Đo thật, và nó là tin tốt hơn vẻ ngoài. PostgreSQL bọc mỗi tệp migration trong một giao dịch (DDL có giao dịch), nên cú hỏng ở câu thứ hai kéo theo việc cuộn lại cả câu thứ nhất — bằng chứng thật là <code>\\d "Note"</code> không có cột <code>note</code>. Đừng chỉ dựa vào <code>applied_steps_count = 0</code> để kết luận đã cuộn sạch: Prisma có thể để giá trị <code>0</code> mỗi khi tệp migration hỏng, ngay cả trên hệ quản trị không có DDL trong giao dịch (như MySQL) nơi câu lệnh đầu đã tự commit trên đĩa. Thứ bị chặn ở đây là phần GHI NHẬN: một hàng có cả <code>finished_at</code> lẫn <code>rolled_back_at</code> đều <code>NULL</code> là một migration hỏng, và mọi lần <code>migrate deploy</code> sau đều từ chối với <code>P3009</code> cho tới khi có người xử lý. Quy trình là: kiểm tra lược đồ thực tế và <code>logs</code>, quyết đi tới hay lùi lại, dọn dẹp bằng tay nếu cần, rồi mới đánh dấu cái hàng — vì <code>migrate resolve</code> chỉ đổi phần ghi nhận chứ không đổi gì khác.',
          ),
        }),

        mcq({
          prompt: B(
            'Two <code>migrate resolve</code> forms are available after a failure. Which pair of descriptions is right?' + code(
              'npx prisma migrate resolve --rolled-back 20260823071500_them_rang_buoc\n' +
              'npx prisma migrate resolve --applied     0_init',
            ),
            'Sau một lần hỏng có hai dạng <code>migrate resolve</code>. Cặp mô tả nào ĐÚNG?' + code(
              'npx prisma migrate resolve --rolled-back 20260823071500_them_rang_buoc\n' +
              'npx prisma migrate resolve --applied     0_init',
            ),
          ),
          options: [
            B(
              '<code>--rolled-back</code> automatically runs reverse DDL for every applied statement; <code>--applied</code> re-executes the SQL file and records it, which is how a baseline is created',
              '<code>--rolled-back</code> tự chạy DDL đảo ngược cho mọi câu lệnh đã áp; <code>--applied</code> chạy lại tệp SQL rồi ghi nhận, và đó là cách tạo một bản nền',
            ),
            B(
              'Both restore the database from Prisma\'s most recent automatic schema snapshot; they differ only in whether the migration gets retried on the next deploy',
              'Cả hai đều khôi phục cơ sở dữ liệu từ ảnh chụp lược đồ tự động gần nhất của Prisma; chúng chỉ khác nhau ở chỗ lần deploy sau có thử lại migration hay không',
            ),
            B(
              '<code>--rolled-back</code> marks the failed row rolled back so it becomes pending again; <code>--applied</code> records the migration as finished in <code>_prisma_migrations</code> without running SQL',
              '<code>--rolled-back</code> đánh dấu hàng hỏng là đã cuộn lại để migration về trạng thái chờ; <code>--applied</code> ghi nhận migration đã áp trong <code>_prisma_migrations</code> mà không chạy SQL',
            ),
            B(
              '<code>--rolled-back</code> deletes the failed row from <code>_prisma_migrations</code>; <code>--applied</code> works only on a migration never attempted before and errors on a failed one',
              '<code>--rolled-back</code> xoá hẳn hàng hỏng khỏi <code>_prisma_migrations</code>; <code>--applied</code> chỉ chạy được với migration chưa từng thử trước đó và báo lỗi nếu đã hỏng',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Both forms change the RECORD in <code>_prisma_migrations</code> and never execute or undo your SQL — that is the whole point and the whole danger. <code>--rolled-back</code> sets <code>rolled_back_at</code> on the failed row so deploys can resume and the migration is pending again; <code>--applied</code> inserts a new finished row into <code>_prisma_migrations</code> (and marks any prior failed row with <code>rolled_back_at</code>) without running <code>migration.sql</code>. Marking a migration rolled back without actually undoing its applied statements tells the deploy system a comforting lie: deploys resume, the next migration computes its diff from a state that does not exist, and the corruption compounds. This is why the CuongThai repository forbids auto-resolving a failed migration and requires the exact error, the partial-application status and a proposed fix to be reported to a human first. <code>--applied</code>\'s harmless use is baselining: <code>db pull</code> an existing database, rename by hand, generate <code>0_init</code> with <code>migrate diff --from-empty</code>, then mark it applied — in EVERY environment, because miss one and the next deploy there tries to <code>CREATE TABLE</code> on tables that already exist.',
            'Cả hai dạng đều chỉ đổi phần GHI NHẬN trong <code>_prisma_migrations</code> chứ không bao giờ chạy hay đảo ngược SQL — đó vừa là toàn bộ ý nghĩa vừa là toàn bộ mối nguy. <code>--rolled-back</code> ghi <code>rolled_back_at</code> lên hàng hỏng để deploy chạy tiếp và migration quay về trạng thái chờ; <code>--applied</code> chèn một hàng đã hoàn tất mới vào <code>_prisma_migrations</code> (và đánh dấu <code>rolled_back_at</code> cho hàng hỏng cũ nếu có) mà không chạy <code>migration.sql</code>. Đánh dấu một migration là đã cuộn lại mà thực tế không gỡ những câu lệnh nó đã áp là nói cho hệ thống deploy một lời nói dối dễ chịu: deploy chạy tiếp, migration kế tiếp tính hiệu số từ một trạng thái không tồn tại, và sự hỏng hóc chồng lên nhau. Đó là lý do kho CuongThai cấm tự động resolve một migration hỏng và bắt buộc phải báo cho người thật đúng thông báo lỗi, tình trạng áp dụng dở dang và một đề xuất sửa. Chỗ dùng vô hại của <code>--applied</code> là dựng nền: <code>db pull</code> một cơ sở dữ liệu có sẵn, đổi tên bằng tay, sinh <code>0_init</code> bằng <code>migrate diff --from-empty</code>, rồi đánh dấu đã áp — ở MỌI môi trường, vì sót một cái là lần deploy sau ở đó sẽ thử <code>CREATE TABLE</code> lên những bảng đã tồn tại.',
          ),
        }),

        mcq({
          prompt: B(
            'A column is being removed. Which plan is correct, and what does each statement cost?',
            'Một cột đang bị gỡ bỏ. Kế hoạch nào ĐÚNG, và mỗi câu lệnh tốn gì?',
          ),
          options: [
            B(
              'A single deploy is safe as long as the migration runs BEFORE the new containers start — that exact ordering guarantees no request can hit the removed column',
              'Một lần deploy là đủ an toàn miễn migration chạy TRƯỚC khi các container mới khởi động — đúng thứ tự đó bảo đảm không request nào đụng phải cột đã xoá',
            ),
            B(
              'Three deploys — stop reading it, stop writing it, then drop it — where <code>DROP COLUMN</code> is the risky step because PostgreSQL has to rewrite the whole table',
              'Ba lần deploy — ngừng đọc, ngừng ghi rồi mới xoá — trong đó <code>DROP COLUMN</code> là bước nguy hiểm nhất vì PostgreSQL buộc phải viết lại toàn bộ bảng',
            ),
            B(
              'Expand–contract across releases: ship code that stops reading and writing the column first, then run <code>DROP COLUMN</code> later (metadata-only and instant) once old containers are gone',
              'Nới–thu qua hai bản phát hành: đưa mã ngừng đọc/ghi cột lên trước, rồi mới chạy <code>DROP COLUMN</code> (tức thì, chỉ sửa siêu dữ liệu) khi container cũ đã tắt',
            ),
            B(
              'Two deploys, and the second must run <code>VACUUM FULL</code>, because until it does the dropped column still occupies its bytes and any old container reading it gets stale data rather than an error',
              'Hai lần deploy, và lần thứ hai phải chạy <code>VACUUM FULL</code>, vì tới khi đó cột đã xoá vẫn chiếm chỗ và container cũ nào đọc nó sẽ nhận dữ liệu cũ chứ không phải một lỗi',
            ),
          ],
          correct: 2,
          explanation: EX(
            'The window is the rolling deploy itself: between "migration applied" and "old containers stopped", requests are still being served by code that selects the column, and every one of them throws. On a two-minute rollout that is two minutes of 500s. Expand–contract removes the window by making the destructive step happen when nothing deployed refers to the column any more (and leaving days between steps keeps a code-only rollback possible), and the same pattern covers renaming, tightening a constraint, adding <code>NOT NULL</code> and removing an enum value. On the cost side the intuition is often backwards: <code>DROP COLUMN</code>, <code>ADD COLUMN</code> nullable, <code>ADD COLUMN</code> with a constant default and <code>RENAME</code> are all metadata-only and take milliseconds at any size; the expensive ones are changing a column type, adding <code>NOT NULL</code> to an existing column, and <code>CREATE INDEX</code> without <code>CONCURRENTLY</code> — and a statement waiting for a lock blocks everything queued behind it, including reads that would have been fine.',
            'Cái khe nguy hiểm chính là lần cuốn chiếu: giữa "migration đã áp" và "container cũ đã dừng", vẫn có request được phục vụ bởi đoạn mã đang chọn cái cột ấy, và mỗi request như thế đều ném lỗi. Với một lần tung bản hai phút thì đó là hai phút toàn 500. Nới–thu xoá bỏ cái khe đó bằng cách để bước phá huỷ xảy ra khi chẳng còn bản đã triển khai nào nhắc tới cột ấy nữa (và để cách vài ngày giữa hai bước giúp việc lùi bản chỉ-bằng-mã vẫn khả thi), và cùng khuôn đó áp cho đổi tên, siết một ràng buộc, thêm <code>NOT NULL</code> và gỡ một giá trị enum. Về phía chi phí thì trực giác thường ngược: <code>DROP COLUMN</code>, <code>ADD COLUMN</code> cho phép null, <code>ADD COLUMN</code> với mặc định hằng số và <code>RENAME</code> đều chỉ đụng siêu dữ liệu và mất vài mili giây với mọi cỡ bảng; những cái đắt là đổi kiểu cột, thêm <code>NOT NULL</code> vào một cột đã có, và <code>CREATE INDEX</code> không kèm <code>CONCURRENTLY</code> — và một câu lệnh đang chờ khoá thì chặn mọi thứ xếp hàng phía sau nó, kể cả những phép đọc vốn chẳng sao cả.',
          ),
        }),

        // ── Chương 7 — Giao dịch và tranh chấp ──────────────────────────
        mcq({
          prompt: B(
            'Four <code>$transaction</code> calls were logged on Prisma 6.19.3. The right-hand column is the exact list of statements each one sent:' + code(
              '$transaction([ count() ])                              -> ["SELECT"]\n' +
              '$transaction([ count(), count() ])                     -> ["BEGIN","SELECT","SELECT","COMMIT"]\n' +
              '$transaction([ updateMany(...) ])                      -> ["BEGIN","UPDATE","COMMIT"]\n' +
              '$transaction([ count() ], { isolationLevel: Serializable })\n' +
              '                                                       -> ["SELECT"]',
            ) + 'What follows?',
            'Bốn lời gọi <code>$transaction</code> được ghi log trên Prisma 6.19.3. Cột bên phải là danh sách chính xác các câu lệnh mỗi cái đã gửi đi:' + code(
              '$transaction([ count() ])                              -> ["SELECT"]\n' +
              '$transaction([ count(), count() ])                     -> ["BEGIN","SELECT","SELECT","COMMIT"]\n' +
              '$transaction([ updateMany(...) ])                      -> ["BEGIN","UPDATE","COMMIT"]\n' +
              '$transaction([ count() ], { isolationLevel: Serializable })\n' +
              '                                                       -> ["SELECT"]',
            ) + 'Kết luận là gì?',
          ),
          options: [
            B(
              'The logger hides <code>BEGIN</code> and <code>COMMIT</code> for single-statement transactions; all four calls still executed inside a real transaction at the requested level',
              'Bộ ghi log ẩn <code>BEGIN</code> và <code>COMMIT</code> với giao dịch một câu lệnh; cả bốn lời gọi vẫn chạy trong giao dịch thật ở đúng mức cô lập đã xin',
            ),
            B(
              'Reads never open a PostgreSQL transaction in Prisma; line two shows <code>BEGIN</code> only because two statements need to pin one pool connection',
              'Phép đọc không bao giờ mở giao dịch PostgreSQL trong Prisma; dòng thứ hai có <code>BEGIN</code> chỉ vì hai câu lệnh cần giữ chung một kết nối',
            ),
            B(
              'The array form never opens a transaction; the <code>BEGIN</code> on lines two and three comes from the individual write and count operations, each of which is its own implicit transaction',
              'Dạng mảng không bao giờ mở giao dịch; chữ <code>BEGIN</code> ở dòng hai và ba đến từ từng thao tác ghi và đếm riêng lẻ, mỗi cái là một giao dịch ngầm của chính nó',
            ),
            B(
              'A single-read array is sent bare with no transaction — so on line four, the <code>isolationLevel</code> you requested was silently ignored because no <code>BEGIN</code> ever ran',
              'Mảng chỉ có một phép đọc được gửi trần không mở giao dịch — nên ở dòng bốn, <code>isolationLevel</code> bạn xin bị bỏ qua trong im lặng vì không hề có <code>BEGIN</code>',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Measured, all four. Two reads get <code>BEGIN</code>/<code>COMMIT</code>, and so does a single write — but a single read is sent bare, because one statement is already atomic and consistent with itself. That optimisation is harmless right up to the fourth line, where it quietly removes a guarantee you explicitly asked for: no transaction means no <code>SET TRANSACTION ISOLATION LEVEL</code>, so a snapshot you were relying on does not exist. It matters least for a lone <code>count</code> and most for the habit — never assume an option took effect because the call accepted it. The general rule holds: the array form gives all-or-nothing plus ONE consistent snapshot across the queries, which is why a six-number dashboard belongs in it; what it cannot do is use the result of query one to decide query two, and that is the only reason to reach for the interactive form.',
            'Đo cả bốn. Hai phép đọc thì có <code>BEGIN</code>/<code>COMMIT</code>, một phép ghi đơn lẻ cũng có — nhưng một phép ĐỌC đơn lẻ thì được gửi trần, vì một câu lệnh vốn đã nguyên tử và nhất quán với chính nó. Cái tối ưu ấy vô hại cho tới đúng dòng thứ tư, chỗ nó lặng lẽ gỡ mất một bảo đảm mà bạn đã xin tường minh: không có giao dịch thì không có <code>SET TRANSACTION ISOLATION LEVEL</code>, nên cái ảnh chụp bạn đang trông cậy không hề tồn tại. Chuyện đó ít quan trọng nhất với một lời <code>count</code> lẻ và quan trọng nhất ở chỗ thói quen — đừng bao giờ cho rằng một tuỳ chọn đã có hiệu lực chỉ vì lời gọi chấp nhận nó. Luật chung vẫn đúng: dạng mảng cho bạn được-ăn-cả-ngã-về-không cộng MỘT ảnh chụp nhất quán trải khắp các truy vấn, và đó là lý do một bảng điều khiển sáu con số thuộc về nó; thứ nó không làm được là dùng kết quả truy vấn một để quyết truy vấn hai, và đó là lý do duy nhất để với sang dạng tương tác.',
          ),
        }),

        mcq({
          prompt: B(
            'A Serializable transaction was set up and the log and the error were captured on Prisma 6.19.3:' + code(
              'prisma:query BEGIN\n' +
              'prisma:query SET TRANSACTION ISOLATION LEVEL SERIALIZABLE\n' +
              'prisma:query SELECT ...\n' +
              'prisma:query COMMIT',
            ) + code(
              '// three concurrent attempts to promote an admin (started at 0, limit 1)\n' +
              "['P2034', 'ok', 'P2034']    -> admins = 1\n\n" +
              'PrismaClientKnownRequestError\n' +
              "  code: 'P2034'\n" +
              '  meta: {}',
            ) + 'Which two statements are supported by that evidence? (choose TWO)',
            'Một giao dịch Serializable được dựng lên, và log cùng lỗi được ghi lại trên Prisma 6.19.3:' + code(
              'prisma:query BEGIN\n' +
              'prisma:query SET TRANSACTION ISOLATION LEVEL SERIALIZABLE\n' +
              'prisma:query SELECT ...\n' +
              'prisma:query COMMIT',
            ) + code(
              '// ba lượt song song cùng phong admin (bắt đầu từ 0, giới hạn là 1)\n' +
              "['P2034', 'ok', 'P2034']    -> admins = 1\n\n" +
              'PrismaClientKnownRequestError\n' +
              "  code: 'P2034'\n" +
              '  meta: {}',
            ) + 'Hai phát biểu nào được chứng cứ đó chống lưng? (chọn HAI)',
          ),
          options: [
            B(
              'The isolation level is a SEPARATE statement after <code>BEGIN</code>, not part of it — so anything that skips the <code>BEGIN</code> also skips the level',
              'Mức cô lập là một câu lệnh RIÊNG đứng sau <code>BEGIN</code> chứ không nằm trong nó — nên thứ gì bỏ qua <code>BEGIN</code> thì cũng bỏ qua luôn mức cô lập',
            ),
            B(
              'Serializable does not make the conflicting transactions succeed — it aborts them with <code>P2034</code>, so the code MUST retry, and a serializable transaction without a bounded, jittered retry wrapper is not safer than the default, just differently broken',
              'Serializable không làm cho các giao dịch xung đột cùng thành công — nó huỷ chúng với <code>P2034</code>, nên mã BẮT BUỘC phải thử lại, và một giao dịch serializable mà không có lớp bọc thử-lại có giới hạn và có nhiễu ngẫu nhiên thì không an toàn hơn mặc định, chỉ là hỏng theo kiểu khác',
            ),
            B(
              'The <code>meta</code> object carries the PostgreSQL SQLSTATE, so a handler can branch on <code>40001</code> versus <code>40P01</code> to tell a serialization failure from a deadlock',
              'Đối tượng <code>meta</code> mang theo SQLSTATE của PostgreSQL, nên một handler có thể rẽ nhánh theo <code>40001</code> so với <code>40P01</code> để phân biệt lỗi tuần tự hoá với khoá chết',
            ),
            B(
              'Two of three aborting proves the isolation level was too strong for this workload; <code>RepeatableRead</code> would have preserved the rule with no failures',
              'Hai trên ba bị huỷ chứng tỏ mức cô lập quá mạnh với tải này; <code>RepeatableRead</code> hẳn đã giữ được luật mà không có cú hỏng nào',
            ),
          ],
          correct: [0, 1],
          explanation: EX(
            'Two measured details and one myth. The level arrives as its own <code>SET TRANSACTION ISOLATION LEVEL</code> line rather than as <code>BEGIN ISOLATION LEVEL …</code> — worth knowing because it makes the previous question\'s failure mode concrete. And <code>meta</code> is EMPTY on 6.19.3: the SQLSTATE is not there at all, so a handler cannot read <code>40001</code> or <code>40P01</code> out of <code>meta</code>. <code>P2034</code> signals a transaction write conflict / serialization failure, and the right response is to retry with exponential backoff and jitter (without randomness two transactions that just conflicted retry at the same instant and conflict again), bound the attempts at about five, retry only conflict errors, and make sure the transaction is idempotent since it will run more than once. <code>RepeatableRead</code> would NOT have preserved the rule — write skew is exactly the phenomenon it still permits.',
            'Hai chi tiết đo được và một chuyện hoang đường. Mức cô lập tới dưới dạng một dòng <code>SET TRANSACTION ISOLATION LEVEL</code> riêng chứ không phải <code>BEGIN ISOLATION LEVEL …</code> — đáng biết vì nó làm cho kiểu hỏng ở câu trước trở nên cụ thể. Và <code>meta</code> RỖNG trên 6.19.3: không hề có SQLSTATE nào ở đó, nên handler không thể đọc <code>40001</code> hay <code>40P01</code> từ <code>meta</code>. <code>P2034</code> báo lỗi xung đột ghi / tuần tự hoá giao dịch, và cách phản ứng đúng là thử lại với lùi theo cấp số nhân và nhiễu ngẫu nhiên (thiếu phần ngẫu nhiên thì hai giao dịch vừa đụng nhau sẽ thử lại đúng cùng một khoảnh khắc rồi lại đụng nhau), giới hạn khoảng năm lần, chỉ thử lại với các lỗi xung đột, và bảo đảm giao dịch idempotent vì nó sẽ chạy nhiều hơn một lần. <code>RepeatableRead</code> thì KHÔNG giữ nổi cái luật ấy — lệch ghi đúng là hiện tượng mà nó vẫn cho lọt.',
          ),
        }),

        mcq({
          prompt: B(
            'An endpoint creates an order and then charges a payment gateway. Under a burst of concurrent orders on a 10-connection pool when the gateway slows down (~2–4s), ordinary queries across the app fail with <code>P2024</code> (and queued transactions with <code>P2028</code>):' + code(
              'await prisma.$transaction(async (tx) => {\n' +
              '  const order = await tx.order.create({ data: { … } });\n' +
              "  const res = await fetch('https://gateway/charge', { … });   // ~2–4s\n" +
              '  await tx.order.update({ where: { id: order.id }, data: { txCode: res.id } });\n' +
              '});',
            ) + 'What is the fix, and what does it cost?',
            'Một endpoint tạo đơn hàng rồi gọi cổng thanh toán. Khi có đợt đơn song song vượt quá pool 10 kết nối lúc cổng thanh toán chậm (~2–4s), các truy vấn thường khắp ứng dụng bắt đầu lỗi <code>P2024</code> (và giao dịch chờ lỗi <code>P2028</code>):' + code(
              'await prisma.$transaction(async (tx) => {\n' +
              '  const order = await tx.order.create({ data: { … } });\n' +
              "  const res = await fetch('https://gateway/charge', { … });   // ~2–4s\n" +
              '  await tx.order.update({ where: { id: order.id }, data: { txCode: res.id } });\n' +
              '});',
            ) + 'Cách vá là gì, và nó tốn gì?',
          ),
          options: [
            B(
              'Raise <code>timeout</code> and <code>maxWait</code> so each transaction has room for the gateway call; holding connections longer is acceptable because checkout traffic is relatively rare',
              'Nâng <code>timeout</code> và <code>maxWait</code> để mỗi giao dịch đủ chỗ cho cổng thanh toán; giữ kết nối lâu hơn vẫn ổn vì lưu lượng thanh toán tương đối thưa',
            ),
            B(
              'Move <code>fetch</code> between two short transactions: create as <code>CHO_THANH_TOAN</code>, charge without holding a connection, then update — trading atomicity for recoverability',
              'Đưa <code>fetch</code> ra giữa hai giao dịch ngắn: tạo đơn <code>CHO_THANH_TOAN</code>, thu tiền khi không giữ kết nối rồi cập nhật — đổi tính nguyên tử lấy trạng thái cứu được',
            ),
            B(
              'Increase <code>connection_limit</code> to match peak checkout concurrency; <code>P2024</code> is purely a pool-sizing problem and keeping the gateway call inside the transaction is fine',
              'Tăng <code>connection_limit</code> lên bằng mức đơn song song lúc cao điểm; <code>P2024</code> thuần tuý là vấn đề cỡ pool và giữ lời gọi cổng thanh toán trong giao dịch thì không sao',
            ),
            B(
              'Switch from the interactive transaction to the array form, which sends all three operations in one batch so the gateway call no longer sits between two SQL queries',
              'Chuyển từ giao dịch tương tác sang dạng mảng để gửi cả ba thao tác cùng một lượt, nhờ đó lời gọi cổng thanh toán không còn kẹt giữa hai câu SQL',
            ),
          ],
          correct: 1,
          explanation: EX(
            'A transaction holds one pool connection from <code>BEGIN</code> to <code>COMMIT</code>, including while your JavaScript is waiting on an external HTTP call. When a burst of slow gateway calls pins all ten connections, every other route queues behind them: waiting transactions hit <code>maxWait</code> (<code>P2028</code>) and ordinary queries waiting past <code>pool_timeout</code> fail with <code>P2024</code> — the error says the pool is exhausted and the cause is a design decision, not pool size. Raising the pool only moves the wall; raising timeouts lets each request hold a connection even longer, which is the opposite of the fix. The rule is that a transaction should contain database work and nothing else: no HTTP, no file I/O, no <code>await</code> on anything you cannot see the SQL for. And notice which ordering was chosen: create-then-charge leaves an unpaid order, which is visible and cleanable by a scheduled job; charge-then-create leaves money taken with no record if the process dies in between. When atomicity is impossible, "which inconsistency can I recover from" is the real design question. The array form does not help, because it cannot contain a <code>fetch</code> at all.',
            'Một giao dịch giữ một kết nối của pool từ <code>BEGIN</code> tới <code>COMMIT</code>, kể cả trong lúc JavaScript của bạn đang chờ một lời gọi HTTP ra ngoài. Khi một đợt gọi cổng thanh toán chậm ghim trọn cả mười kết nối, mọi tuyến đường khác phải xếp hàng phía sau: giao dịch chờ chạm <code>maxWait</code> (<code>P2028</code>) còn các truy vấn thường chờ quá <code>pool_timeout</code> thì hỏng với <code>P2024</code> — thông báo nói pool cạn, còn nguyên nhân là một quyết định thiết kế chứ không phải kích thước pool. Tăng pool chỉ dời bức tường đi; tăng timeout để mỗi request giữ kết nối còn lâu hơn, tức ngược hẳn với cách vá. Luật là: một giao dịch chỉ nên chứa công việc cơ sở dữ liệu và không gì khác — không HTTP, không I/O tệp, không <code>await</code> lên bất cứ thứ gì bạn không nhìn thấy SQL của nó. Và để ý thứ tự đã chọn: tạo-rồi-thu để lại một đơn chưa trả tiền, thứ nhìn thấy được và dọn được bằng job định kỳ; thu-rồi-tạo để lại tiền đã lấy mà không có dấu vết nếu tiến trình chết ở giữa. Khi tính nguyên tử là bất khả, "tôi cứu được kiểu bất nhất nào" mới là câu hỏi thiết kế thật. Dạng mảng không giúp được, vì nó không chứa nổi một lời <code>fetch</code>.',
          ),
        }),

        mcq({
          prompt: B(
            'Three timeouts govern a Prisma transaction. Which mapping is right?' + code(
              'DATABASE_URL="...?pool_timeout=10"\n' +
              'await prisma.$transaction(async (tx) => { … }, { maxWait: 2000, timeout: 5000 });',
            ),
            'Ba cái timeout chi phối một giao dịch Prisma. Ánh xạ nào ĐÚNG?' + code(
              'DATABASE_URL="...?pool_timeout=10"\n' +
              'await prisma.$transaction(async (tx) => { … }, { maxWait: 2000, timeout: 5000 });',
            ),
          ),
          options: [
            B(
              '<code>pool_timeout</code> limits waiting for a free connection (<code>P2024</code>); <code>maxWait</code> limits waiting before <code>BEGIN</code> (<code>P2028</code>, nothing ran); <code>timeout</code> limits the callback after <code>BEGIN</code> (<code>P2028</code>, rolled back)',
              '<code>pool_timeout</code> giới hạn chờ kết nối rảnh (<code>P2024</code>); <code>maxWait</code> giới hạn chờ trước <code>BEGIN</code> (<code>P2028</code>, chưa chạy gì); <code>timeout</code> giới hạn callback sau <code>BEGIN</code> (<code>P2028</code>, có cuộn lại)',
            ),
            B(
              'All three raise <code>P2028</code> and differ only in the message they carry, so the shortest of the three is always the one that fires and the other two are effectively decoration; <code>P2024</code> is a separate, unrelated error meaning the database itself refused the connection',
              'Cả ba đều ném <code>P2028</code> và chỉ khác nhau ở câu chữ mang theo, nên cái ngắn nhất trong ba cái bao giờ cũng là cái nổ còn hai cái kia thực chất chỉ để trang trí; <code>P2024</code> là một lỗi riêng không liên quan, nghĩa là chính cơ sở dữ liệu đã từ chối kết nối',
            ),
            B(
              '<code>maxWait</code> bounds the whole transaction from <code>BEGIN</code> to <code>COMMIT</code> while <code>timeout</code> bounds each individual statement inside it, which is why <code>timeout</code> must always be set smaller than <code>maxWait</code> or the outer bound can never be reached',
              '<code>maxWait</code> giới hạn cả giao dịch từ <code>BEGIN</code> tới <code>COMMIT</code> còn <code>timeout</code> giới hạn từng câu lệnh bên trong, và đó là lý do <code>timeout</code> luôn phải đặt nhỏ hơn <code>maxWait</code>, không thì cái giới hạn ngoài chẳng bao giờ chạm tới được',
            ),
            B(
              '<code>pool_timeout</code> and <code>maxWait</code> are the same setting written two ways — one on the URL and one in code, with the URL winning — and <code>timeout</code> is simply Prisma\'s name for the PostgreSQL <code>statement_timeout</code> it sets on the session',
              '<code>pool_timeout</code> và <code>maxWait</code> là cùng một thiết lập viết theo hai cách — một trên URL và một trong mã, và URL thắng — còn <code>timeout</code> đơn giản là tên Prisma đặt cho <code>statement_timeout</code> của PostgreSQL mà nó gán lên phiên',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Two different codes, and telling them apart tells you where to look. <code>P2024</code> means the pool had nothing free, which is almost always a transaction holding a connection while doing something that is not a query. <code>P2028</code> means a transaction deadline — and which of the two deadlines fired matters, because <code>maxWait</code> expiring means nothing ran at all, while <code>timeout</code> expiring means a rollback. There is a fourth, server-side: PostgreSQL <code>statement_timeout</code>, off by default and worth setting on the database user as the backstop that stops one runaway query from holding locks indefinitely. When a bulk import hits the 5-second <code>timeout</code>, the tempting fix is <code>timeout: 600000</code> — and it creates a ten-minute transaction holding a connection, accumulating locks, growing the WAL, blocking autovacuum, and discarding ten minutes of work if minute nine fails. Batch it instead: if raising a timeout would fix it, batching would fix it better.',
            'Hai mã lỗi khác nhau, và phân biệt được chúng là biết phải đi soi đâu. <code>P2024</code> nghĩa là pool không còn cái nào rảnh, mà chuyện đó hầu như luôn là một giao dịch đang giữ kết nối trong lúc làm một việc không phải truy vấn. <code>P2028</code> nghĩa là một hạn chót của giao dịch — và hạn nào trong hai hạn đã nổ thì có ý nghĩa, vì <code>maxWait</code> hết giờ nghĩa là chưa có gì chạy cả, còn <code>timeout</code> hết giờ nghĩa là đã có một lần cuộn lại. Còn cái thứ tư nằm ở phía máy chủ: <code>statement_timeout</code> của PostgreSQL, mặc định tắt và đáng đặt lên tài khoản cơ sở dữ liệu như một lưới chặn cuối, ngăn một truy vấn chạy loạn giữ khoá vô thời hạn. Khi một lượt nhập hàng loạt đụng cái <code>timeout</code> 5 giây, cách vá hấp dẫn là <code>timeout: 600000</code> — và nó đẻ ra một giao dịch mười phút giữ một kết nối, tích khoá, phình WAL, chặn autovacuum, rồi vứt bỏ mười phút công sức nếu phút thứ chín hỏng. Hãy chia lô thay vì thế: nếu nâng một timeout mà sửa được thì chia lô còn sửa tốt hơn.',
          ),
        }),

        mcq({
          prompt: B(
            'A document editor must not let one person silently overwrite another. Which implementation does that, and why does it need no lock?' + code(
              'model Document {\n' +
              '  id      Int    @id @default(autoincrement())\n' +
              '  body    String\n' +
              '  version Int    @default(0)\n' +
              '}',
            ),
            'Một trình soạn tài liệu không được để người này âm thầm ghi đè người kia. Cách cài đặt nào làm được, và vì sao nó không cần khoá nào?' + code(
              'model Document {\n' +
              '  id      Int    @id @default(autoincrement())\n' +
              '  body    String\n' +
              '  version Int    @default(0)\n' +
              '}',
            ),
          ),
          options: [
            B(
              'A <code>Serializable</code> transaction that reads the version, compares it and writes — the isolation level is what detects the collision, and the retry wrapper reports it to the user',
              'Một giao dịch <code>Serializable</code> đọc version, so sánh rồi mới ghi — chính mức cô lập phát hiện va chạm, và lớp bọc thử lại sẽ báo cho người dùng biết',
            ),
            B(
              '<code>updateMany({ where: { id, version: knownVersion }, data: { body, version: { increment: 1 } } })</code> and treat <code>count === 0</code> as a conflict — atomic, with no lock held',
              '<code>updateMany({ where: { id, version: knownVersion }, data: { body, version: { increment: 1 } } })</code> rồi coi <code>count === 0</code> là va chạm — nguyên tử, không giữ khoá',
            ),
            B(
              'A <code>SELECT … FOR UPDATE</code> taken when the editor is opened and released on save, so the second person is told the document is locked before they waste any effort',
              'Một lệnh <code>SELECT … FOR UPDATE</code> lấy ngay lúc mở trình soạn thảo và nhả ra lúc lưu, để người thứ hai biết tài liệu đang bị khoá trước khi phí công soạn',
            ),
            B(
              '<code>update({ where: { id }, data: { body, version: { increment: 1 } } })</code> — the atomic <code>increment</code> is what makes concurrent saves safe, and <code>P2025</code> signals the collision',
              '<code>update({ where: { id }, data: { body, version: { increment: 1 } } })</code> — chính toán tử nguyên tử <code>increment</code> làm cho các lần lưu song song an toàn, và <code>P2025</code> báo hiệu va chạm',
            ),
          ],
          correct: 1,
          explanation: EX(
            'This is optimistic concurrency, and the shape is the same guarded-transition trick as everywhere else: put the precondition in the <code>where</code> so the check and the write cannot be separated. Both users edit freely for as long as they like; the collision is DETECTED at save time rather than PREVENTED at read time, which is the only workable model when editing lasts minutes. <code>count === 0</code> means someone else wrote first, and the loser is told rather than silently overwritten — that last part is the entire value, because without it B\'s save destroys A\'s work and nobody finds out until a paragraph is missing. A pessimistic lock held across a human editing session is the wrong tool: it blocks the second person for as long as the first one leaves the tab open. And option four is the trap — <code>increment</code> is atomic and still overwrites <code>body</code> unconditionally, because nothing in that <code>where</code> mentions what the writer last saw. The same pattern works without an extra column by matching on <code>updatedAt</code>.',
            'Đây là điều khiển đồng thời lạc quan, và hình dạng của nó vẫn là mẹo chuyển-trạng-thái-có-canh-gác quen thuộc: đặt điều kiện tiên quyết vào <code>where</code> để phép kiểm và phép ghi không tách rời được. Cả hai người tha hồ sửa bao lâu tuỳ ý; va chạm được PHÁT HIỆN lúc lưu chứ không phải NGĂN CHẶN lúc đọc — và đó là mô hình duy nhất chạy được khi việc soạn thảo kéo dài hàng phút. <code>count === 0</code> nghĩa là người khác đã ghi trước, và kẻ thua được BÁO cho biết thay vì bị ghi đè im lặng — chính cái vế cuối ấy mới là toàn bộ giá trị, vì thiếu nó thì cú lưu của B xoá sạch công của A và chẳng ai hay cho tới khi thiếu mất một đoạn. Một khoá bi quan giữ suốt một phiên soạn thảo của con người là công cụ sai: nó chặn người thứ hai đúng bằng khoảng thời gian người thứ nhất để mở cái tab. Còn lựa chọn thứ tư là cái bẫy — <code>increment</code> nguyên tử thật nhưng vẫn ghi đè <code>body</code> vô điều kiện, vì chẳng có gì trong cái <code>where</code> ấy nhắc tới thứ người ghi nhìn thấy lần cuối. Cùng khuôn đó chạy được mà không cần cột phụ, bằng cách khớp theo <code>updatedAt</code>.',
          ),
        }),

        mcq({
          prompt: B(
            'A withdrawal endpoint is wrapped in a bounded retry. Why is that still not safe, and what closes the gap?' + code(
              'await retry(() => prisma.$transaction(async (tx) => {\n' +
              '  await tx.account.update({ where: { id: 1 }, data: { balance: { decrement: 100 } } });\n' +
              '  await tx.transaction.create({ data: { accountId: 1, amount: 100 } });\n' +
              '}));',
            ),
            'Một endpoint rút tiền được bọc trong một vòng thử lại có giới hạn. Vì sao nó vẫn chưa an toàn, và cái gì bịt được lỗ hổng?' + code(
              'await retry(() => prisma.$transaction(async (tx) => {\n' +
              '  await tx.account.update({ where: { id: 1 }, data: { balance: { decrement: 100 } } });\n' +
              '  await tx.transaction.create({ data: { accountId: 1, amount: 100 } });\n' +
              '}));',
            ),
          ),
          options: [
            B(
              'Because <code>decrement</code> is not atomic across two statements; raising the interactive transaction to <code>Serializable</code> makes the withdrawal pair safe with no extra key',
              'Vì <code>decrement</code> không nguyên tử khi trải qua hai câu lệnh; nâng giao dịch tương tác lên mức <code>Serializable</code> sẽ làm cặp lệnh rút tiền an toàn mà không cần thêm khoá',
            ),
            B(
              'The retry wrapper cannot inspect Prisma error codes like <code>P2034</code>, so it never runs; once the wrapper catches <code>P2034</code>, the withdrawal endpoint is safe',
              'Lớp bọc thử lại không đọc được mã lỗi Prisma như <code>P2034</code> nên chẳng bao giờ chạy; chỉ cần lớp bọc bắt thêm <code>P2034</code> là endpoint rút tiền sẽ an toàn',
            ),
            B(
              'It is already safe — a committed transaction cannot run twice because Prisma caches each transaction ID internally and rejects any duplicate submission',
              'Nó đã an toàn sẵn — một giao dịch đã commit không thể chạy hai lần vì Prisma tự lưu đệm mã giao dịch ở bên trong và từ chối mọi yêu cầu gửi trùng',
            ),
            B(
              'If the response drops after <code>COMMIT</code>, retrying debits twice; insert a caller-created <code>@unique</code> idempotency key in the transaction and return the old record on <code>P2002</code>',
              'Nếu phản hồi rớt sau <code>COMMIT</code>, thử lại sẽ trừ tiền hai lần; chèn một khoá idempotent <code>@unique</code> do bên gọi tạo trong giao dịch và trả bản ghi cũ khi gặp <code>P2002</code>',
            ),
          ],
          correct: 3,
          explanation: EX(
            'A transaction guarantees atomicity AT THE DATABASE and says nothing about whether the caller found out. A dropped connection after <code>COMMIT</code> is ordinary network behaviour, and any operation a retry might re-run needs a way to recognise that it already happened. The three details that make an idempotency key work: the key comes from the CALLER, generated once before the first attempt and reused for every retry (a server-generated key would differ each time and defeat the whole mechanism); the enforcement is a <code>@unique</code> column rather than a <code>findUnique</code> before the insert, because the check-then-insert version races; and the duplicate branch RETURNS the original record rather than an error, since the caller asked for the operation to happen and it happened. Add a scheduled cleanup — keys are only useful for the retry window, hours rather than years. The related pattern for effects that must follow a commit is the outbox: record the intent in the same transaction and act on it from a worker, trading exactly-once for at-least-once.',
            'Một giao dịch bảo đảm tính nguyên tử Ở PHÍA CƠ SỞ DỮ LIỆU và không nói gì về việc bên gọi có biết hay không. Một kết nối rớt sau <code>COMMIT</code> là hành vi mạng bình thường, và mọi thao tác mà một lần thử lại có thể chạy lại đều cần một cách nhận ra rằng nó đã xảy ra rồi. Ba chi tiết làm cho một khoá idempotent hoạt động: khoá đến từ BÊN GỌI, sinh một lần trước lần thử đầu tiên và dùng lại cho mọi lần thử lại (một khoá do máy chủ sinh sẽ khác nhau mỗi lần và phá tan cả cơ chế); phần ép buộc là một cột <code>@unique</code> chứ không phải một lời <code>findUnique</code> đứng trước phép chèn, vì bản kiểm-rồi-chèn có đua; và nhánh trùng thì TRẢ VỀ bản ghi gốc chứ không phải một lỗi, bởi bên gọi xin cho thao tác ấy xảy ra và nó đã xảy ra. Nhớ thêm một job dọn định kỳ — khoá chỉ hữu ích trong cửa sổ thử lại, tính bằng giờ chứ không phải bằng năm. Khuôn họ hàng cho những tác động phải xảy ra SAU khi commit là outbox: ghi ý định trong cùng giao dịch rồi để một worker thực thi, đổi "đúng một lần" lấy "ít nhất một lần".',
          ),
        }),

        mcq({
          prompt: B(
            'Two transfers run at the same moment, each an interactive <code>$transaction</code> of two <code>update</code>s. One dies — not with <code>P2034</code>, but with a <code>PrismaClientUnknownRequestError</code> that has no <code>code</code> at all; the only clue is <code>40P01</code> / <code>deadlock detected</code> inside its message (Prisma 6.19.3), and the same line in the PostgreSQL log:' + code(
              'transfer(1, 2, 100)   // updates account 1, then account 2\n' +
              'transfer(2, 1,  50)   // updates account 2, then account 1',
            ) + 'What is the fix, and how should you think about the failure?',
            'Hai lệnh chuyển tiền chạy cùng lúc, mỗi lệnh là một <code>$transaction</code> tương tác gồm hai lần <code>update</code>. Một cái chết — không phải với <code>P2034</code>, mà với một <code>PrismaClientUnknownRequestError</code> chẳng có <code>code</code> nào; manh mối duy nhất là <code>40P01</code> / <code>deadlock detected</code> nằm trong thông báo lỗi (Prisma 6.19.3), và đúng dòng ấy trong log PostgreSQL:' + code(
              'transfer(1, 2, 100)   // cập nhật tài khoản 1, rồi tài khoản 2\n' +
              'transfer(2, 1,  50)   // cập nhật tài khoản 2, rồi tài khoản 1',
            ) + 'Cách vá là gì, và nên nghĩ về cú hỏng này thế nào?',
          ),
          options: [
            B(
              'Raise the transaction <code>timeout</code>: both transfers are simply waiting on each other, and with enough time PostgreSQL lets the earlier one commit and the second proceed',
              'Nâng <code>timeout</code> giao dịch lên: hai lệnh chuyển tiền chỉ đang chờ nhau, và khi đủ thời gian PostgreSQL sẽ để lệnh tới trước commit rồi lệnh sau chạy tiếp',
            ),
            B(
              'Add an explicit <code>SELECT … FOR UPDATE</code> before each <code>update</code> — plain <code>update</code> statements acquire no row locks, so without explicit locking the two transactions cannot serialize',
              'Thêm <code>SELECT … FOR UPDATE</code> tường minh trước mỗi <code>update</code> — lệnh <code>update</code> thường không lấy khoá hàng nào, nên thiếu khoá tường minh hai giao dịch không tự sắp thứ tự được',
            ),
            B(
              'Lock rows in a consistent order (update the lower <code>id</code> first) to fix the design smell — each <code>update</code> already locks its row — and keep retries as a fallback',
              'Lấy khoá hàng theo một thứ tự cố định (cập nhật <code>id</code> nhỏ trước) để sửa tận gốc lỗi thiết kế — mỗi <code>update</code> vốn đã khoá hàng — và giữ lớp bọc thử lại làm lưới dự phòng',
            ),
            B(
              'Switch to <code>Serializable</code> isolation, which detects the circular dependency before either transaction blocks and prevents deadlocks from happening at all',
              'Chuyển sang mức cô lập <code>Serializable</code> để PostgreSQL phát hiện vòng phụ thuộc trước khi giao dịch nào bị chặn và loại bỏ hoàn toàn khoá chết',
            ),
          ],
          correct: 2,
          explanation: EX(
            'PostgreSQL detects the cycle in about a second and kills one transaction, so a deadlock is survivable — which is exactly why it gets treated as noise and retried forever instead of fixed. Sorting the ids before acquiring any lock costs nothing and removes the entire class: <code>const [a, b] = [from, to].sort((x, y) =&gt; x - y)</code>, then one <code>SELECT id FROM … WHERE id IN (a, b) ORDER BY id FOR UPDATE</code>. Apply the same rule to tables, not just rows. (The deadlock in the prompt needed no <code>FOR UPDATE</code> at all: each <code>update</code> holds its row lock until <code>COMMIT</code>, and two of them taken in opposite orders are exactly the cycle.) Note that <code>Serializable</code> does not prevent deadlocks — it adds a second reason to abort. And the two reasons do NOT arrive under one code, measured on 6.19.3: a serialization failure is <code>P2034</code>, but a deadlock between ORM writes is a code-less <code>PrismaClientUnknownRequestError</code> (40P01 only in the message), and a deadlock on a <code>$queryRaw … FOR UPDATE</code> is <code>P2010</code> with <code>meta.code = "40P01"</code> (Lesson 7.3). So the retry wrapper you keep must recognise <code>40P01</code>, not just <code>e.code === \'P2034\'</code> — otherwise it never retries this failure. And the test that proves a transfer implementation is right is not a unit test of one transfer: run two hundred concurrent ones between twenty accounts and check that the sum of all balances is unchanged. Conservation is the only invariant that fails on the naive code.',
            'PostgreSQL phát hiện vòng lặp trong khoảng một giây rồi giết một giao dịch, nên khoá chết là thứ sống sót được — và chính vì thế nó hay bị coi là nhiễu rồi thử lại mãi thay vì được sửa. Sắp hai id trước khi lấy bất cứ khoá nào chẳng tốn gì và xoá sạch cả lớp lỗi ấy: <code>const [a, b] = [from, to].sort((x, y) =&gt; x - y)</code>, rồi một câu <code>SELECT id FROM … WHERE id IN (a, b) ORDER BY id FOR UPDATE</code>. Áp cùng luật ấy cho bảng chứ không chỉ cho hàng. (Khoá chết trong đề chẳng cần <code>FOR UPDATE</code> nào: mỗi lần <code>update</code> giữ khoá hàng của nó tới tận <code>COMMIT</code>, và hai lần như thế lấy theo hai thứ tự ngược nhau chính là cái vòng.) Để ý rằng <code>Serializable</code> KHÔNG ngăn được khoá chết — nó thêm một lý do thứ hai để huỷ. Và hai lý do ấy KHÔNG về chung một mã, đo trên 6.19.3: lỗi tuần tự hoá là <code>P2034</code>, còn khoá chết giữa các phép ghi ORM là một <code>PrismaClientUnknownRequestError</code> không mã (40P01 chỉ nằm trong thông báo), và khoá chết trên <code>$queryRaw … FOR UPDATE</code> là <code>P2010</code> kèm <code>meta.code = "40P01"</code> (Bài 7.3). Nên lớp bọc thử lại mà bạn giữ phải nhận ra <code>40P01</code>, chứ không chỉ <code>e.code === \'P2034\'</code> — không thì nó chẳng bao giờ thử lại cú hỏng này. Và phép thử chứng minh một cài đặt chuyển tiền là đúng không phải một unit test cho một lần chuyển: hãy chạy hai trăm lần chuyển song song giữa hai mươi tài khoản rồi kiểm rằng tổng mọi số dư không đổi. Bảo toàn là bất biến duy nhất mà bản ngây thơ trượt.',
          ),
        }),

        mcq({
          prompt: B(
            'Ten worker processes drain a job table. The naive version has every worker pick the same row. Which change fixes it, and what is still missing afterwards?',
            'Mười tiến trình worker cùng rút việc từ một bảng job. Bản ngây thơ khiến mọi worker chọn trúng cùng một hàng. Thay đổi nào vá được, và sau đó vẫn còn thiếu gì?',
          ),
          options: [
            B(
              'Use <code>SELECT … FOR UPDATE SKIP LOCKED LIMIT 1</code> in a transaction so workers skip locked rows, plus a reclaim job with an <code>attempts</code> cap to recover crashed workers\' jobs',
              'Dùng <code>SELECT … FOR UPDATE SKIP LOCKED LIMIT 1</code> trong giao dịch để bỏ qua hàng bị khoá, kèm job thu hồi có giới hạn <code>attempts</code> cho các worker bị chết',
            ),
            B(
              'Use <code>SELECT … FOR UPDATE NOWAIT</code> so each worker fails fast on a locked row and grabs the next one; no recovery query is needed because a dead worker releases its row lock',
              'Dùng <code>SELECT … FOR UPDATE NOWAIT</code> để worker hỏng ngay khi gặp hàng bị khoá rồi nhảy sang hàng kế; không cần truy vấn thu hồi vì worker chết thì tự nhả khoá hàng',
            ),
            B(
              'Wrap the pick-and-mark pair in a <code>Serializable</code> transaction so nine of the ten workers abort with <code>P2034</code> and retry onto the next unlocked job automatically',
              'Bọc cặp chọn-và-đánh-dấu trong một giao dịch <code>Serializable</code> để chín trên mười worker huỷ với <code>P2034</code> rồi tự động thử lại sang hàng chưa khoá kế tiếp',
            ),
            B(
              'Call <code>pg_try_advisory_lock(jobId)</code> per row — it avoids row-level lock overhead entirely and releases automatically as soon as the transaction commits',
              'Gọi <code>pg_try_advisory_lock(jobId)</code> cho từng hàng — vừa tránh hoàn toàn chi phí khoá hàng, vừa tự động nhả ngay khi giao dịch commit',
            ),
          ],
          correct: 0,
          explanation: EX(
            '<code>SKIP LOCKED</code> is four words and it is the standard PostgreSQL job queue: the database hands each worker the first row nobody else has locked, with no Redis and no broker. Measured with three workers over two jobs, the answers were two distinct ids and one <code>null</code> — exactly right. The half people forget is recovery: <code>SKIP LOCKED</code> hands jobs out correctly and nothing hands them back when the process holding one is killed, so a timed <code>updateMany</code> that returns rows stuck in <code>DANG_CHAY</code> past a deadline is what turns a working queue into a reliable one, and the <code>attempts &lt; 3</code> bound is what stops a job that crashes its worker from doing it forever. <code>NOWAIT</code> raises an error instead of skipping, which makes the worker loop noisy rather than useful. And advisory locks solve a different problem — protecting a PROCESS rather than a row, like "only one instance may run this import" — where the session form is tied to a connection the pool may not hand you back, so prefer the <code>_xact_</code> variant.',
            '<code>SKIP LOCKED</code> gọn trong bốn chữ và nó là hàng đợi việc chuẩn của PostgreSQL: cơ sở dữ liệu đưa cho mỗi worker hàng đầu tiên chưa ai khoá, không cần Redis, không cần broker. Đo với ba worker trên hai việc, kết quả là hai id khác nhau và một <code>null</code> — đúng y như vậy. Cái nửa người ta hay quên là phần phục hồi: <code>SKIP LOCKED</code> phát việc ra đúng nhưng chẳng có gì nhận việc về khi tiến trình đang giữ nó bị giết, nên một lời <code>updateMany</code> chạy theo giờ để trả những việc kẹt ở <code>DANG_CHAY</code> quá hạn về hàng chờ mới là thứ biến một hàng đợi chạy được thành một hàng đợi tin được, còn cái chốt <code>attempts &lt; 3</code> mới là thứ ngăn một việc chuyên làm sập worker lặp lại mãi mãi. <code>NOWAIT</code> ném lỗi thay vì bỏ qua, khiến vòng lặp worker ồn ào chứ không hữu ích. Còn advisory lock giải một bài toán khác — bảo vệ một TIẾN TRÌNH chứ không phải một hàng, kiểu "chỉ một bản được chạy lượt nhập này" — nơi dạng theo phiên bị buộc vào một kết nối mà pool có thể không trả lại cho bạn, nên hãy ưu tiên biến thể <code>_xact_</code>.',
          ),
        }),

        // ── Chương 8 — Hệ kiểu ──────────────────────────────────────────
        mcq({
          prompt: B(
            'A multi-tenant application scopes model queries with a <code>$allModels.$allOperations</code> <code>query</code> extension. This was measured on Prisma 6.19.3, where the hook logs its own line before calling <code>query(args)</code>:' + code(
              'await p.user.findMany();               -> [hook] User.findMany\n' +
              '                                          SELECT "id","email",... FROM "public"."User" ...\n\n' +
              'await p.$queryRawUnsafe(\'SELECT id FROM "User"\');\n' +
              '                                       -> SELECT id FROM "User"       (no [hook] line)',
            ) + 'What does that mean for the tenant filter?',
            'Một ứng dụng đa khách thuê giới hạn các truy vấn model bằng extension <code>query</code> đặt ở <code>$allModels.$allOperations</code>. Đo trên Prisma 6.19.3, trong đó hook tự ghi một dòng trước khi gọi <code>query(args)</code>:' + code(
              'await p.user.findMany();               -> [hook] User.findMany\n' +
              '                                          SELECT "id","email",... FROM "public"."User" ...\n\n' +
              'await p.$queryRawUnsafe(\'SELECT id FROM "User"\');\n' +
              '                                       -> SELECT id FROM "User"       (không có dòng [hook])',
            ) + 'Điều đó có nghĩa gì với bộ lọc theo khách thuê?',
          ),
          options: [
            B(
              'Raw queries are intercepted too; the missing <code>[hook]</code> line only means Prisma\'s query logger emits raw calls on a separate path, so the tenant filter still applied',
              'Truy vấn thô vẫn bị chặn; việc thiếu dòng <code>[hook]</code> chỉ do bộ ghi log của Prisma in truy vấn thô qua một nhánh riêng, nên bộ lọc theo khách thuê vẫn đã được áp',
            ),
            B(
              'Only model read operations can be intercepted, so the fix is to inject the tenant column into <code>data</code> through a <code>result</code> extension instead of a <code>query</code> extension',
              'Chỉ các phép đọc trên model mới chặn được, nên cách vá là chèn cột khách thuê vào <code>data</code> bằng một extension <code>result</code> thay vì dùng extension <code>query</code>',
            ),
            B(
              'You can close the gap by registering the same tenant hook with <code>$use</code> middleware too, because Prisma\'s middleware layer still intercepts raw SQL and adds <code>WHERE</code> clauses',
              'Có thể bịt lỗ hổng bằng cách đăng ký thêm cùng hook khách thuê đó qua middleware <code>$use</code>, vì tầng middleware của Prisma vẫn chặn SQL thô và tự chèn mệnh đề <code>WHERE</code>',
            ),
            B(
              'It is a safety net, not a security boundary: <code>$allModels</code> misses raw queries, and even top-level <code>query</code> hooks cannot safely rewrite arbitrary SQL — use RLS or separate schemas/DBs',
              'Nó là tấm lưới đỡ chứ không phải ranh giới bảo mật: <code>$allModels</code> bỏ sót truy vấn thô, mà hook <code>query</code> cấp cao nhất cũng không viết lại SQL tuỳ ý an toàn được — hãy dùng RLS hoặc tách schema/DB',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Measured: a <code>$allModels.$allOperations</code> hook fires for <code>findMany</code> and never for raw calls. A top-level <code>query.$allOperations</code> (or <code>query.$queryRawUnsafe</code>) hook CAN observe raw queries, but it only sees raw SQL text and parameters — it still cannot safely parse and inject a tenant predicate into arbitrary SQL (joins, CTEs, subqueries), nor catch any helper that captured the un-extended base client. (And <code>$use</code> middleware was removed in Prisma 6.14+, so it is not available at all on 6.19.3.) That is the honest boundary of the mechanism: every invariant a <code>query</code> extension enforces (tenant scoping, soft-delete filtering, normalizing an email to lowercase) must be repeated carefully in raw queries, and real tenant isolation belongs in PostgreSQL row-level security, a schema per tenant, or a database per tenant. Two more limits worth holding: an extension cannot add a field to the database, and a <code>result</code> computed field cannot be filtered on — measured, <code>where: { display: … }</code> fails with <code>PrismaClientValidationError: Unknown argument \'display\'</code>, because the value is computed in JavaScript after the rows arrive. What extensions ARE great at is making the ordinary model path safe by default.',
            'Đo thật: hook đặt ở <code>$allModels.$allOperations</code> chạy với <code>findMany</code> và không chạy với truy vấn thô. Hook <code>query.$allOperations</code> (hoặc <code>query.$queryRawUnsafe</code>) đặt ở cấp cao nhất CÓ THỂ quan sát truy vấn thô, nhưng nó chỉ thấy chuỗi SQL và tham số — vẫn không thể phân tích và chèn điều kiện khách thuê an toàn vào SQL tuỳ ý (JOIN, CTE, truy vấn con), cũng không chặn được hàm trợ giúp nào giữ client gốc chưa mở rộng. (Còn middleware <code>$use</code> đã bị gỡ từ Prisma 6.14+, nên hoàn toàn không tồn tại trên 6.19.3.) Đó là ranh giới thành thật của cơ chế: mọi bất biến mà extension <code>query</code> áp đặt (giới hạn khách thuê, lọc xoá mềm, chuẩn hoá email) đều phải tự lặp lại cẩn thận trong SQL thô, còn cô lập khách thuê thật sự cần PostgreSQL row-level security, tách schema hoặc tách database cho từng khách thuê. Hai giới hạn nữa nên nhớ: extension không thêm cột vào cơ sở dữ liệu, và trường tính sẵn của <code>result</code> không lọc theo được — đo thật, <code>where: { display: … }</code> lỗi <code>PrismaClientValidationError: Unknown argument \'display\'</code> vì giá trị chỉ tính bằng JavaScript sau khi hàng đã về. Thứ extension làm rất tốt là biến con đường ORM thông thường thành an toàn theo mặc định.',
          ),
        }),

        mcq({
          prompt: B(
            'An Express error handler must map Prisma failures to statuses. Which mapping is right?',
            'Một error handler của Express phải ánh xạ các cú hỏng của Prisma sang mã trạng thái. Ánh xạ nào ĐÚNG?',
          ),
          options: [
            B(
              'Catch every error the same way and read <code>e.code</code>: <code>P2002</code> → 409, <code>P2025</code> → 404, and any error with no <code>code</code> → 500, which covers all four Prisma error classes with one branch',
              'Bắt mọi lỗi như nhau rồi đọc thẳng <code>e.code</code>: <code>P2002</code> → 409, <code>P2025</code> → 404, và lỗi nào không có <code>code</code> → 500 — một nhánh phủ gọn cả bốn lớp lỗi của Prisma',
            ),
            B(
              '<code>PrismaClientValidationError</code> represents bad user input and always maps to 400; <code>PrismaClientKnownRequestError</code> represents an internal DB failure and always maps to 500',
              '<code>PrismaClientValidationError</code> đại diện cho dữ liệu người dùng sai và luôn ánh xạ sang 400; <code>PrismaClientKnownRequestError</code> là lỗi nội bộ của DB và luôn ánh xạ sang 500',
            ),
            B(
              'Branch on <code>PrismaClientKnownRequestError</code>\'s <code>code</code>/<code>meta</code> (<code>P2002</code> → 409, <code>P2003</code> → 400, <code>P2025</code> → 404); treat <code>PrismaClientValidationError</code> (malformed query args / missing boundary check) as 500',
              'Rẽ nhánh theo <code>code</code>/<code>meta</code> của <code>PrismaClientKnownRequestError</code> (<code>P2002</code> → 409, <code>P2003</code> → 400, <code>P2025</code> → 404); coi <code>PrismaClientValidationError</code> (sai tham số truy vấn / thiếu kiểm đầu vào) là 500',
            ),
            B(
              '<code>PrismaClientInitializationError</code> should be caught per request and retried, since it means the pool briefly had no connection; only <code>PrismaClientRustPanicError</code> justifies a 500',
              '<code>PrismaClientInitializationError</code> nên được bắt ở từng request rồi thử lại, vì nó nghĩa là pool tạm thời hết kết nối; chỉ <code>PrismaClientRustPanicError</code> mới xứng đáng một mã 500',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Four classes, four meanings. <code>KnownRequestError</code> is "the database said no, with a code" — that is where <code>P2002</code>, <code>P2003</code>, <code>P2025</code>, <code>P2024</code>, <code>P2028</code> and <code>P2034</code> live, and <code>meta</code> (such as <code>meta.target</code> on <code>P2002</code>) lets you point the user at the right form field instead of showing "something went wrong". <code>ValidationError</code> is "your query object was malformed" — an unknown field, <code>select</code> and <code>include</code> at the same level, or unvalidated bad types passed straight into Prisma. Because user input belongs validated at the HTTP boundary (returning 400 before touching Prisma), a <code>ValidationError</code> reaching the database layer indicates a bug in your server code and should return 500 rather than leaking Prisma details as a 400. <code>InitializationError</code> is fatal at boot: bad URL, unreachable database, an engine built for another platform. <code>RustPanicError</code> means the engine crashed and the client must be restarted. And the trap in option one: without <code>instanceof</code>, TypeScript will not let you read <code>.code</code>, so people write <code>(e as any).code</code> — and then an unrelated Node <code>ENOENT</code> or an Axios error with its own <code>code</code> matches the branch and returns 409 to a very confused user.',
            'Bốn lớp, bốn ý nghĩa. <code>KnownRequestError</code> là "cơ sở dữ liệu nói không, kèm một mã" — đó là chỗ trú của <code>P2002</code>, <code>P2003</code>, <code>P2025</code>, <code>P2024</code>, <code>P2028</code> và <code>P2034</code>, còn <code>meta</code> (như <code>meta.target</code> của <code>P2002</code>) cho phép bạn chỉ đúng ô nhập cho người dùng thay vì hiện "đã có lỗi xảy ra". <code>ValidationError</code> là "đối tượng truy vấn sai cấu trúc" — trường không tồn tại, <code>select</code> và <code>include</code> ở cùng một tầng, hoặc dữ liệu chưa kiểm kiểu bị đẩy thẳng vào Prisma. Vì dữ liệu người dùng phải được kiểm ngay ở biên HTTP (trả 400 trước khi chạm Prisma), một <code>ValidationError</code> lọt xuống tầng cơ sở dữ liệu là dấu hiệu lỗi trong mã máy chủ và nên trả 500 thay vì coi là 400. <code>InitializationError</code> là chí tử ngay lúc khởi động: URL sai, không với tới cơ sở dữ liệu, một engine dựng cho nền tảng khác. <code>RustPanicError</code> nghĩa là engine sập và client phải khởi động lại. Còn cái bẫy ở lựa chọn một: không có <code>instanceof</code> thì TypeScript không cho bạn đọc <code>.code</code>, thế là người ta viết <code>(e as any).code</code> — rồi một lỗi <code>ENOENT</code> của Node hay một lỗi Axios có <code>code</code> riêng lọt trúng nhánh ấy và trả 409 cho một người dùng cực kỳ hoang mang.',
          ),
        }),

        mcq({
          prompt: B(
            'A codebase has these five declarations. Which one is the mistake, and what is the test that finds them all?' + code(
              "1  interface User { id: number; email: string; fullName: string | null }\n" +
              "2  type Role = 'USER' | 'ADMIN'\n" +
              '3  async function findPost(where: Prisma.PostWhereInput) { … }\n' +
              '4  const CreateUserBody = z.object({ email: z.string().email(), password: z.string().min(8) })\n' +
              '5  type DbClient = Omit<PrismaClient, \'$connect\' | \'$disconnect\' | \'$transaction\' | \'$extends\'>',
            ),
            'Một kho mã có năm khai báo sau. Cái nào là sai lầm, và phép thử nào tìm ra hết chúng?' + code(
              "1  interface User { id: number; email: string; fullName: string | null }\n" +
              "2  type Role = 'USER' | 'ADMIN'\n" +
              '3  async function findPost(where: Prisma.PostWhereInput) { … }\n' +
              '4  const CreateUserBody = z.object({ email: z.string().email(), password: z.string().min(8) })\n' +
              '5  type DbClient = Omit<PrismaClient, \'$connect\' | \'$disconnect\' | \'$transaction\' | \'$extends\'>',
            ),
          ),
          options: [
            B(
              'Only 4 — a Zod schema duplicates the Prisma model, so the HTTP request body should be typed directly as <code>Prisma.UserCreateInput</code> to prevent schema drift',
              'Chỉ có 4 — lược đồ Zod trùng lặp với model Prisma, nên thân request HTTP nên khai kiểu trực tiếp bằng <code>Prisma.UserCreateInput</code> để hai bên không bị trôi dạt',
            ),
            B(
              'Only 5 — using <code>Omit</code> on <code>PrismaClient</code> is brittle across releases, so helpers should accept the full <code>PrismaClient</code> and receive the outer client instance',
              'Chỉ có 5 — dùng <code>Omit</code> trên <code>PrismaClient</code> rất mong manh qua các phiên bản, nên hàm trợ giúp nên nhận trọn <code>PrismaClient</code> và dùng client bên ngoài',
            ),
            B(
              '1 and 2 — both hand-copy generated Prisma types; rename a column or enum value and rebuild — any consumer that still compiles uses a hand-written type',
              '1 và 2 — cả hai đều chép tay kiểu Prisma sinh sẵn; đổi tên cột hay giá trị enum rồi build lại — chỗ nào đọc nó vẫn biên dịch được là dùng kiểu viết tay',
            ),
            B(
              '3 and 5 — importing generated <code>Prisma</code> namespace types couples the service layer to the ORM, so both should accept plain objects mapped manually in the service',
              '3 và 5 — nhập các kiểu từ namespace <code>Prisma</code> sinh sẵn làm tầng service dính chặt vào ORM, nên cả hai nên nhận object thuần rồi tự ánh xạ trong service',
            ),
          ],
          correct: 2,
          explanation: EX(
            'The golden rule is one sentence: never hand-write a type the generator already produces. Declaration 1 is the interface that lives in <code>types/</code> in every codebase and that nobody updates when a column becomes nullable — <code>import type { User } from \'@prisma/client\'</code> instead. Declaration 2 is worse, because an enum union is both a type and a set of runtime values, and a hand-copy is internally consistent so nothing can flag the disagreement with the schema. Three and five are correct uses: <code>Prisma.PostWhereInput</code> gives a caller-supplied filter full autocomplete and full checking where the alternative is <code>any</code>, and the <code>DbClient</code> alias is what lets a helper accept either the client or a transaction client — put it in a shared file on day one, because writing the <code>Omit</code> at each call site is how people end up typing the parameter as <code>any</code> and reintroducing the escaped-transaction bug. Four is correct too: an API contract is a genuinely separate thing from a database row and needs runtime validation anyway.',
            'Luật vàng gói trong một câu: đừng bao giờ viết tay một kiểu mà bộ sinh mã đã tạo ra. Khai báo 1 chính là cái interface nằm trong <code>types/</code> ở mọi kho mã và chẳng ai cập nhật khi một cột trở thành cho phép null — hãy <code>import type { User } from \'@prisma/client\'</code> thay vào đó. Khai báo 2 còn tệ hơn, vì một union enum vừa là kiểu vừa là một tập giá trị lúc chạy, và một bản chép tay thì tự nhất quán với chính nó nên chẳng gì đánh dấu được chỗ nó bất đồng với lược đồ. Ba và năm là những cách dùng ĐÚNG: <code>Prisma.PostWhereInput</code> cho một bộ lọc do bên gọi truyền vào đủ gợi ý và đủ kiểm tra, trong khi lựa chọn thay thế là <code>any</code>; còn bí danh <code>DbClient</code> là thứ cho phép một hàm trợ giúp nhận hoặc client hoặc client giao dịch — hãy đặt nó vào một tệp dùng chung ngay ngày đầu, vì viết cái <code>Omit</code> ở từng chỗ gọi chính là cách người ta đi tới việc khai tham số là <code>any</code> rồi mang cái lỗi thoát-giao-dịch quay lại. Bốn cũng đúng: một hợp đồng API thật sự là một thứ khác với một hàng trong bảng, và nó cần kiểm tra lúc chạy dù thế nào.',
          ),
        }),

        mcq({
          prompt: B(
            'After an enum value was renamed, every check in CI passed, yet <code>prisma db seed</code> broke in production. Two things together caused it. Which two? (choose TWO)' + code(
              "// prisma/seed.ts\n" +
              "type ContentType = 'VLOG' | 'ARTICLE' | 'CODE' | 'TUTORIAL';\n\n" +
              '// tsconfig.json\n' +
              '{ "compilerOptions": { "rootDir": "./src" }, "exclude": ["prisma"] }',
            ),
            'Sau khi một giá trị enum được đổi tên, mọi phép kiểm trong CI đều qua nhưng <code>prisma db seed</code> lại vỡ trên production. Có hai nguyên nhân kết hợp với nhau. Hai nguyên nhân nào? (chọn HAI)' + code(
              "// prisma/seed.ts\n" +
              "type ContentType = 'VLOG' | 'ARTICLE' | 'CODE' | 'TUTORIAL';\n\n" +
              '// tsconfig.json\n' +
              '{ "compilerOptions": { "rootDir": "./src" }, "exclude": ["prisma"] }',
            ),
          ),
          options: [
            B(
              'The union was hand-copied, so the file stayed internally consistent even in the editor — a type only catches a mismatch when it comes from the generated schema',
              'Cái union được chép tay nên tệp vẫn tự nhất quán ngay cả trong trình soạn thảo — một kiểu chỉ bắt được sự lệch pha khi nó xuất phát từ lược đồ sinh sẵn',
            ),
            B(
              '<code>"exclude": ["prisma"]</code> (kept out because of <code>rootDir: "./src"</code>) meant <code>tsc --noEmit</code> never type-checked <code>prisma/seed.ts</code>, so CI would miss errors in it even if it imported the generated type',
              '<code>"exclude": ["prisma"]</code> (tách ra vì <code>rootDir: "./src"</code>) khiến <code>tsc --noEmit</code> chưa hề kiểm kiểu <code>prisma/seed.ts</code>, nên CI vẫn bỏ lọt lỗi trong tệp đó ngay cả khi có import kiểu sinh sẵn',
            ),
            B(
              '<code>prisma generate</code> was not re-run after the schema change, so the client still exported the old union and the seed matched it',
              '<code>prisma generate</code> chưa được chạy lại sau khi đổi lược đồ, nên client vẫn xuất ra union cũ và tệp seed khớp với nó',
            ),
            B(
              'The migration renamed the enum type but left existing rows holding the old value, so the seed collided with data rather than with the schema',
              'Migration đã đổi tên kiểu enum nhưng để lại những hàng cũ vẫn giữ giá trị cũ, nên tệp seed đụng với DỮ LIỆU chứ không phải với lược đồ',
            ),
          ],
          correct: [0, 1],
          explanation: EX(
            'Either problem alone is easier to catch: a hand-copied type in a type-checked file still flags mismatches wherever it meets Prisma calls, and importing the generated type in an unchecked file still lights up in the editor. Both together create a file that is TypeScript in name only: <code>"exclude": ["prisma"]</code> kept <code>tsc --noEmit</code> from ever checking <code>prisma/seed.ts</code> (and <code>rootDir: "./src"</code> prevented simply adding <code>prisma/**</code> to the main <code>tsconfig.json</code>), while the hand-copied union hid the drift from the editor too. Because seeds are rarely run in tests or daily dev once the database exists, its first run after the rename was against production. The two fixes are: <code>import type { ContentType } from \'@prisma/client\'</code>, and a separate <code>tsconfig.seed.json</code> wired into CI (<code>npm run typecheck:seed</code>) — plus running <code>npx prisma db seed</code> for real whenever an enum or model changes. The general lesson: compare <code>npx tsc --noEmit --listFiles</code> against all <code>*.ts</code> files in the repo — seeds, backfills and one-off scripts are the files most often excluded from type-checking.',
            'Mỗi vấn đề đứng riêng còn dễ phát hiện hơn: một kiểu chép tay trong tệp được kiểm kiểu vẫn báo lệch ngay khi chạm vào lời gọi Prisma, còn import kiểu sinh sẵn trong tệp bị loại khỏi <code>tsc</code> vẫn báo đỏ trong trình soạn thảo. Hai cái cộng lại tạo ra một tệp chỉ mang danh TypeScript: <code>"exclude": ["prisma"]</code> khiến <code>tsc --noEmit</code> chưa hề kiểm kiểu <code>prisma/seed.ts</code> (và <code>rootDir: "./src"</code> cản việc thêm thẳng <code>prisma/**</code> vào <code>tsconfig.json</code> chính), trong khi cái union chép tay giấu luôn sự lệch pha ngay trong trình soạn thảo. Vì tệp seed hiếm khi chạy trong bộ test hay khi code hằng ngày sau khi đã có DB, lần chạy đầu tiên sau khi đổi tên lại rơi đúng vào production. Hai cách vá là: <code>import type { ContentType } from \'@prisma/client\'</code> và thêm một <code>tsconfig.seed.json</code> riêng đưa vào CI (<code>npm run typecheck:seed</code>) — cộng thêm chạy thật <code>npx prisma db seed</code> mỗi khi đổi enum hay model. Bài học chung: đối chiếu <code>npx tsc --noEmit --listFiles</code> với toàn bộ tệp <code>*.ts</code> trong kho — seed, backfill và script dùng một lần luôn là những tệp hay bị bỏ sót khỏi kiểm kiểu nhất.',
          ),
        }),

        mcq({
          prompt: B(
            'A <code>settings Json?</code> column is written two ways and read back with raw SQL:' + code(
              'await prisma.user.update({ where: { id: 1 }, data: { settings: Prisma.DbNull } });\n' +
              'await prisma.user.update({ where: { id: 2 }, data: { settings: Prisma.JsonNull } });',
            ) + code(
              'SELECT id, settings, settings IS NULL AS la_sql_null FROM users WHERE id IN (1,2);\n' +
              ' 1 | null   | true\n' +
              ' 2 | \'null\' | false',
            ) + 'What is the third sentinel Prisma provides for <code>Json?</code>, and when does the distinction bite?',
            'Một cột <code>settings Json?</code> được ghi theo hai cách rồi đọc lại bằng SQL thô:' + code(
              'await prisma.user.update({ where: { id: 1 }, data: { settings: Prisma.DbNull } });\n' +
              'await prisma.user.update({ where: { id: 2 }, data: { settings: Prisma.JsonNull } });',
            ) + code(
              'SELECT id, settings, settings IS NULL AS la_sql_null FROM users WHERE id IN (1,2);\n' +
              ' 1 | null   | true\n' +
              ' 2 | \'null\' | false',
            ) + 'Hằng số đánh dấu thứ ba mà Prisma cung cấp cho <code>Json?</code> là gì, và sự phân biệt này gây rắc rối lúc nào?',
          ),
          options: [
            B(
              'Plain <code>null</code>, which is a shorthand for <code>Prisma.DbNull</code> in both <code>data</code> and <code>where</code>, so the sentinel distinction only matters when writing raw SQL',
              '<code>null</code> trần, vốn là cách viết tắt cho <code>Prisma.DbNull</code> ở cả <code>data</code> lẫn <code>where</code>, nên sự phân biệt các hằng số chỉ có ý nghĩa khi viết SQL thô',
            ),
            B(
              '<code>undefined</code>, which writes the JSON literal <code>null</code> into the column; the distinction only bites on MySQL because PostgreSQL merges SQL <code>NULL</code> and JSON <code>null</code>',
              '<code>undefined</code>, thứ ghi thẳng giá trị JSON <code>null</code> vào cột; sự phân biệt chỉ gây rắc rối trên MySQL vì PostgreSQL gộp chung SQL <code>NULL</code> với JSON <code>null</code>',
            ),
            B(
              '<code>Prisma.AnyNull</code>, which is the only sentinel accepted in <code>data</code>; <code>DbNull</code> and <code>JsonNull</code> are filter-only values and cannot be passed to writes',
              '<code>Prisma.AnyNull</code>, là hằng số duy nhất được nhận trong <code>data</code>; <code>DbNull</code> và <code>JsonNull</code> chỉ là giá trị phía bộ lọc và không truyền vào phép ghi được',
            ),
            B(
              '<code>Prisma.AnyNull</code>, usable only in <code>where</code> filters to match both SQL <code>NULL</code> and JSON <code>null</code> — needed when counting "users with no settings", since plain <code>null</code> is rejected',
              '<code>Prisma.AnyNull</code>, chỉ dùng trong bộ lọc <code>where</code> để khớp cả SQL <code>NULL</code> lẫn JSON <code>null</code> — cần khi đếm "người dùng chưa có thiết lập", vì <code>null</code> trần bị từ chối',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Prisma provides three distinct sentinels for nullable <code>Json?</code> columns because PostgreSQL distinguishes SQL <code>NULL</code> from the JSON value <code>null</code>. <code>Prisma.DbNull</code> writes or matches SQL <code>NULL</code> (<code>settings IS NULL</code> is true). <code>Prisma.JsonNull</code> writes or matches the JSON literal <code>null</code> (<code>settings IS NULL</code> is false, while <code>jsonb_typeof(settings) = \'null\'</code>). <code>Prisma.AnyNull</code> is filter-only (usable in <code>where</code>, never in <code>data</code>) and matches EITHER one — critical when a report counts "users with no settings" and rows contain a mix of both. Passing a plain <code>null</code> to a <code>Json?</code> column in either <code>data</code> or <code>where</code> throws a <code>PrismaClientValidationError</code> (unlike ordinary nullable scalar columns where <code>where: { name: null }</code> compiles to <code>IS NULL</code>). And remember: in Prisma filters it is <code>undefined</code> — not <code>null</code> — that omits a condition.',
            'Prisma cung cấp ba hằng số phân biệt cho cột <code>Json?</code> vì PostgreSQL phân biệt SQL <code>NULL</code> với giá trị JSON <code>null</code>. <code>Prisma.DbNull</code> ghi hoặc khớp SQL <code>NULL</code> (<code>settings IS NULL</code> đúng). <code>Prisma.JsonNull</code> ghi hoặc khớp giá trị JSON <code>null</code> (<code>settings IS NULL</code> sai, còn <code>jsonb_typeof(settings) = \'null\'</code>). <code>Prisma.AnyNull</code> chỉ dùng ở phía bộ lọc (trong <code>where</code>, không bao giờ trong <code>data</code>) và khớp CẢ HAI — rất quan trọng khi báo cáo đếm "người dùng chưa có thiết lập" mà dữ liệu lẫn cả hai dạng. Truyền <code>null</code> trần vào cột <code>Json?</code> ở cả <code>data</code> lẫn <code>where</code> đều ném <code>PrismaClientValidationError</code> (khác với cột vô hướng thường nơi <code>where: { name: null }</code> sinh <code>IS NULL</code>). Và nhớ rằng trong bộ lọc Prisma, chính <code>undefined</code> — chứ không phải <code>null</code> — mới là thứ bỏ qua điều kiện.',
          ),
        }),

        mcq({
          prompt: B(
            'A 112-model schema makes the editor lag. <code>tsc --noEmit --diagnostics</code> reports <code>Instantiations: 4,128,092</code> and <code>Check time: 18.42s</code>. Extracting ONE deeply nested inline <code>include</code> into a named type took it to 2,914,773 and 13.11s. Which explanation and next step are right?',
            'Một lược đồ 112 model làm trình soạn thảo ì. <code>tsc --noEmit --diagnostics</code> báo <code>Instantiations: 4.128.092</code> và <code>Check time: 18,42s</code>. Rút MỘT khối <code>include</code> lồng sâu viết tại chỗ ra thành một kiểu có tên đã kéo hai con số xuống 2.914.773 và 13,11s. Lời giải thích và bước tiếp theo nào ĐÚNG?',
          ),
          options: [
            B(
              'The generated <code>index.d.ts</code> is simply too large to parse, so the fix is <code>skipLibCheck</code> and, past that, splitting the schema into two clients — naming a type only moves the cost around',
              'Tệp <code>index.d.ts</code> sinh ra đơn giản là quá lớn để phân tích, nên cách vá là <code>skipLibCheck</code> và xa hơn nữa là tách lược đồ thành hai client — đặt tên cho một kiểu chỉ dời chi phí đi chỗ khác',
            ),
            B(
              'Inline nested <code>include</code> literals force TypeScript to repeatedly expand heavy conditional <code>GetPayload</code> types instead of reusing a named alias; profile with <code>--generateTrace</code>, extract the hottest types, and re-measure',
              'Các khối <code>include</code> lồng sâu viết tại chỗ ép TypeScript liên tục khai triển các kiểu điều kiện <code>GetPayload</code> nặng thay vì dùng lại kiểu có tên; hãy đo bằng <code>--generateTrace</code>, tách các kiểu tốn nhất rồi đo lại',
            ),
            B(
              'The number fell because the extracted type is used in fewer places, so the correct next step is to reduce how often each query type is referenced — typing the shared results as <code>any</code> at the boundaries is the standard approach',
              'Con số giảm vì cái kiểu được rút ra nay được dùng ở ít chỗ hơn, nên bước tiếp theo đúng là giảm số lần mỗi kiểu truy vấn bị tham chiếu — khai các kết quả dùng chung là <code>any</code> ở các biên là cách làm tiêu chuẩn',
            ),
            B(
              '<code>Instantiations</code> counts how many rows the queries return, so the drop means the extracted query now fetches less; the next step is to narrow every <code>select</code> until the number stops falling',
              '<code>Instantiations</code> đếm số hàng mà các truy vấn trả về, nên con số giảm nghĩa là truy vấn được rút ra nay nạp ít hơn; bước tiếp theo là thu hẹp mọi <code>select</code> cho tới khi con số thôi giảm',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Prisma\'s result types are computed with deep conditional generics: while TypeScript caches instantiations for identical type arguments, inline nested <code>include</code> object literals and unannotated function return types create distinct anonymous shapes that force repeated expansion and structural comparison of <code>GetPayload</code> types across call sites. Extracting the shape with <code>satisfies Prisma.PostInclude</code> plus a named <code>Prisma.PostGetPayload&lt;{ include: typeof … }&gt;</code> alias lets TypeScript reuse one resolved type and short-circuit checks — measured here as a 29% drop in instantiations from ONE extraction. <code>Instantiations</code> is the number to watch, and <code>--generateTrace</code> shows the widest bars to target first, whereas folklore tweaks (importing types individually, adding <code>import type</code> everywhere, turning off <code>strict</code>) measure as noise. Two habits complete the picture: annotate exported function return types so callers stop re-inferring them, and turn on <code>incremental</code> with a stable <code>tsBuildInfoFile</code>. Avoid the option-three trap: typing results as <code>any</code> gives instant relief only by throwing away real type checks.',
            'Các kiểu kết quả của Prisma được tính bằng các generic điều kiện lồng sâu: dù TypeScript có cache instantiation cho cùng tham số kiểu, những khối <code>include</code> viết tại chỗ và hàm không khai kiểu trả về tạo ra nhiều hình dạng ẩn danh khác nhau, ép bộ kiểm tra liên tục khai triển và so sánh cấu trúc các kiểu <code>GetPayload</code> nặng qua các chỗ gọi. Tách hình dạng đó ra bằng <code>satisfies Prisma.PostInclude</code> kèm bí danh <code>Prisma.PostGetPayload&lt;{ include: typeof … }&gt;</code> giúp TypeScript dùng lại một kiểu đã tính và rút gọn phép so sánh — ở đây giảm 29% số instantiation chỉ từ MỘT lần rút. <code>Instantiations</code> là con số đáng theo dõi, và <code>--generateTrace</code> chỉ ra vài chỗ tốn nhất để xử lý trước, trong khi các mẹo truyền miệng (nhập từng kiểu riêng, thêm <code>import type</code> khắp nơi, tắt <code>strict</code>) đo ra chỉ là nhiễu. Hai thói quen nữa hoàn tất bức tranh: khai rõ kiểu trả về cho các hàm export để bên gọi không phải suy diễn lại, và bật <code>incremental</code> với <code>tsBuildInfoFile</code> cố định. Tránh cái bẫy ở lựa chọn ba: khai kết quả là <code>any</code> chỉ giảm đau tức thì bằng cách vứt bỏ phép kiểm kiểu thật.',
          ),
        }),

        // ── 2 câu lập trình ─────────────────────────────────────────────
        codeQ({
          points: 5,
          prompt: B(
            '<p><b>Q31 — Cursor pagination, including the edges (chapter 5).</b> Implement <code>page(rows, args)</code>, reproducing on plain data exactly what Prisma Client does with <code>orderBy</code>, <code>cursor</code>, <code>take</code> and <code>skip</code>. Every rule below was measured against PostgreSQL, including the ones that look wrong.</p>' +
            '<ul>' +
            '<li>Sort the rows by <code>id</code> in the <code>orderBy</code> direction. Call that list L.</li>' +
            '<li><b>The cursor row is INCLUDED by default.</b> <code>skip</code> is how many rows to move away from it, in the direction of travel. A cursor whose id is not in L returns an empty page — not an error.</li>' +
            '<li><code>take</code> is positive to walk FORWARD from the cursor and negative to walk BACKWARD to it. With no cursor, a positive <code>take</code> starts at the first row of L and a negative one ends at the last row of L.</li>' +
            '<li>A negative <code>take</code> still returns its rows in L\'s order — the direction of travel changes, the sort does not.</li>' +
            '<li><code>take</code> is the <b>over-fetch</b> value: the page size is <code>|take| - 1</code>. Ask the list for <code>|take|</code> rows; if you get that many there is a next page, so drop the extra one — the one furthest along the direction of travel — and set <code>hasMore</code>.</li>' +
            '<li>Return <code>{ ids, nextCursor, hasMore }</code>. <code>nextCursor</code> is the id to pass back for the next call in the direction of travel — the LAST id when <code>take</code> is positive, the FIRST when it is negative — and <code>null</code> whenever <code>hasMore</code> is false.</li>' +
            '</ul>' +
            '<p>Keep the given data and the printing loop exactly as they are, and do not require anything.</p>',

            '<p><b>Câu 31 — Phân trang bằng con trỏ, kể cả các ca biên (chương 5).</b> Hãy cài đặt <code>page(rows, args)</code>, tái hiện trên dữ liệu thuần đúng thứ Prisma Client làm với <code>orderBy</code>, <code>cursor</code>, <code>take</code> và <code>skip</code>. Mọi luật dưới đây đều đã đo thật trên PostgreSQL, kể cả những cái trông có vẻ sai.</p>' +
            '<ul>' +
            '<li>Sắp các hàng theo <code>id</code> theo chiều của <code>orderBy</code>. Gọi danh sách đó là L.</li>' +
            '<li><b>Hàng con trỏ được TÍNH VÀO theo mặc định.</b> <code>skip</code> là số hàng cần rời khỏi nó, theo chiều đang đi. Một con trỏ có id không nằm trong L thì trả về một trang rỗng — không phải một lỗi.</li>' +
            '<li><code>take</code> dương là đi TỚI kể từ con trỏ, âm là đi LÙI về phía con trỏ. Không có con trỏ thì <code>take</code> dương bắt đầu ở hàng đầu tiên của L, còn <code>take</code> âm kết thúc ở hàng cuối cùng của L.</li>' +
            '<li><code>take</code> âm vẫn trả các hàng theo thứ tự của L — chiều đi thay đổi, còn thứ tự sắp xếp thì không.</li>' +
            '<li><code>take</code> là giá trị <b>lấy dư</b>: cỡ trang là <code>|take| - 1</code>. Hãy xin danh sách <code>|take|</code> hàng; nếu lấy đủ chừng ấy thì còn trang sau, hãy bỏ hàng dư — hàng nằm xa nhất theo chiều đang đi — rồi đặt <code>hasMore</code>.</li>' +
            '<li>Trả về <code>{ ids, nextCursor, hasMore }</code>. <code>nextCursor</code> là id để truyền lại cho lời gọi kế tiếp theo chiều đang đi — id CUỐI khi <code>take</code> dương, id ĐẦU khi <code>take</code> âm — và là <code>null</code> mỗi khi <code>hasMore</code> bằng false.</li>' +
            '</ul>' +
            '<p>Giữ nguyên phần dữ liệu cho sẵn và vòng lặp in kết quả, và không require thư viện nào.</p>',
          ),
          language: 'javascript',
          starterCode:
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'const ROWS = [\n' +
            "  { id: 1, title: 'T1' }, { id: 2, title: 'T2' }, { id: 3, title: 'T3' },\n" +
            "  { id: 4, title: 'T4' }, { id: 5, title: 'T5' }, { id: 6, title: 'T6' },\n" +
            "  { id: 7, title: 'T7' },\n" +
            '];\n\n' +
            '// ── VIẾT LỜI GIẢI CỦA BẠN Ở ĐÂY ────────────────────────────────────────\n' +
            'function page(rows, args) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'const CASES = [\n' +
            "  { orderBy: 'asc',  take: 4 },\n" +
            "  { orderBy: 'asc',  take: 4, cursor: 3 },\n" +
            "  { orderBy: 'asc',  take: 4, cursor: 3, skip: 1 },\n" +
            "  { orderBy: 'asc',  take: 4, cursor: 5, skip: 1 },\n" +
            "  { orderBy: 'asc',  take: 4, cursor: 7, skip: 1 },\n" +
            "  { orderBy: 'asc',  take: 4, cursor: 99 },\n" +
            "  { orderBy: 'asc',  take: -4, cursor: 3 },\n" +
            "  { orderBy: 'asc',  take: -4, cursor: 3, skip: 1 },\n" +
            "  { orderBy: 'asc',  take: -4 },\n" +
            "  { orderBy: 'desc', take: 4 },\n" +
            "  { orderBy: 'desc', take: 4, cursor: 5, skip: 1 },\n" +
            "  { orderBy: 'desc', take: -4, cursor: 5, skip: 1 },\n" +
            "  { orderBy: 'desc', take: -4 },\n" +
            "  { orderBy: 'asc',  take: 4, skip: 2 },\n" +
            '];\n' +
            "for (const c of CASES) console.log(JSON.stringify(c) + ' => ' + JSON.stringify(page(ROWS, c)));\n",
          expectedOutput:
            '{"orderBy":"asc","take":4} => {"ids":[1,2,3],"nextCursor":3,"hasMore":true}\n' +
            '{"orderBy":"asc","take":4,"cursor":3} => {"ids":[3,4,5],"nextCursor":5,"hasMore":true}\n' +
            '{"orderBy":"asc","take":4,"cursor":3,"skip":1} => {"ids":[4,5,6],"nextCursor":6,"hasMore":true}\n' +
            '{"orderBy":"asc","take":4,"cursor":5,"skip":1} => {"ids":[6,7],"nextCursor":null,"hasMore":false}\n' +
            '{"orderBy":"asc","take":4,"cursor":7,"skip":1} => {"ids":[],"nextCursor":null,"hasMore":false}\n' +
            '{"orderBy":"asc","take":4,"cursor":99} => {"ids":[],"nextCursor":null,"hasMore":false}\n' +
            '{"orderBy":"asc","take":-4,"cursor":3} => {"ids":[1,2,3],"nextCursor":null,"hasMore":false}\n' +
            '{"orderBy":"asc","take":-4,"cursor":3,"skip":1} => {"ids":[1,2],"nextCursor":null,"hasMore":false}\n' +
            '{"orderBy":"asc","take":-4} => {"ids":[5,6,7],"nextCursor":5,"hasMore":true}\n' +
            '{"orderBy":"desc","take":4} => {"ids":[7,6,5],"nextCursor":5,"hasMore":true}\n' +
            '{"orderBy":"desc","take":4,"cursor":5,"skip":1} => {"ids":[4,3,2],"nextCursor":2,"hasMore":true}\n' +
            '{"orderBy":"desc","take":-4,"cursor":5,"skip":1} => {"ids":[7,6],"nextCursor":null,"hasMore":false}\n' +
            '{"orderBy":"desc","take":-4} => {"ids":[3,2,1],"nextCursor":3,"hasMore":true}\n' +
            '{"orderBy":"asc","take":4,"skip":2} => {"ids":[3,4,5],"nextCursor":5,"hasMore":true}',
          sampleSolution:
            'function page(rows, args) {\n' +
            "  const { orderBy = 'asc', cursor, take, skip = 0 } = args;\n" +
            "  const L = [...rows].sort((a, b) => (orderBy === 'asc' ? a.id - b.id : b.id - a.id));\n\n" +
            '  let i;\n' +
            '  if (cursor === undefined) {\n' +
            '    i = take >= 0 ? 0 : L.length - 1;          // không con trỏ: đầu hoặc cuối L\n' +
            '  } else {\n' +
            '    i = L.findIndex((r) => r.id === cursor);\n' +
            '    if (i < 0) return { ids: [], nextCursor: null, hasMore: false };\n' +
            '  }\n\n' +
            '  const n = Math.abs(take);\n' +
            '  const window = take >= 0\n' +
            '    ? L.slice(i + skip, i + skip + n)\n' +
            '    : L.slice(Math.max(0, i - skip - n + 1), Math.max(0, i - skip + 1));\n\n' +
            '  const wanted = n - 1;                        // take là giá trị LẤY DƯ\n' +
            '  const hasMore = window.length > wanted;\n' +
            '  const items = hasMore\n' +
            '    ? (take >= 0 ? window.slice(0, wanted) : window.slice(1))\n' +
            '    : window;\n\n' +
            '  const edge = take >= 0 ? items[items.length - 1] : items[0];\n' +
            '  return {\n' +
            '    ids: items.map((r) => r.id),\n' +
            '    nextCursor: hasMore && edge ? edge.id : null,\n' +
            '    hasMore,\n' +
            '  };\n' +
            '}\n',
        }),

        codeQ({
          points: 5,
          prompt: B(
            '<p><b>Q32 — What <code>migrate status</code>, <code>deploy</code> and <code>resolve</code> actually do (chapter 6).</b> Implement <code>run(disk, db0, script)</code>, a model of Prisma\'s migration engine over a folder on disk and the <code>_prisma_migrations</code> table. Every rule below was measured on Prisma 6.19.3 against PostgreSQL 16.14.</p>' +
            '<ul>' +
            '<li>Migrations run in <b>lexicographic order of the folder name</b>, not in the order they appear in <code>DISK</code>.</li>' +
            '<li>A migration is <b>applied</b> when some row for its name has <code>finishedAt</code>; <b>failed</b> when a row has neither <code>finishedAt</code> nor <code>rolledBackAt</code>; <b>pending</b> when it is on disk and not applied.</li>' +
            '<li><b>Neither <code>status</code> nor <code>deploy</code> compares the checksum</b> — a row whose stored checksum disagrees with the file is simply never mentioned.</li>' +
            '<li><code>status</code> → <code>\'failed:&lt;name&gt;\'</code> if any migration is failed, else <code>\'pending:&lt;names joined by commas&gt;\'</code>, else <code>\'up-to-date\'</code>.</li>' +
            '<li><code>deploy</code> → <code>\'P3009:&lt;name&gt;\'</code> if any migration is failed, and NOTHING is applied. Otherwise apply the pending ones in order; a migration whose SQL contains <code>-- FAIL</code> stops the run. <b>PostgreSQL wraps each file in a transaction, so a failed file applies nothing</b>: append a row with <code>appliedStepsCount: 0</code>, <code>finishedAt: null</code>, <code>rolledBackAt: null</code>. A successful one appends a row with <code>finishedAt: \'t\'</code> and <code>appliedStepsCount</code> = the number of non-blank lines in its SQL. The result string is <code>\'applied(a,b)\'</code>, or <code>\'P3018:&lt;name&gt;(a,b)\'</code> when it stopped, where <code>a,b</code> are the names that DID apply this run — <code>()</code> when none did. With nothing pending, <code>\'no-pending\'</code>.</li>' +
            '<li><code>resolve --rolled-back &lt;name&gt;</code> → sets <code>rolledBackAt</code> on the LAST row for that name and returns <code>\'rolled-back:&lt;name&gt;\'</code>; if there is no such row or it is already applied, <code>\'nothing-to-roll-back\'</code>. It undoes nothing, and the migration becomes pending again.</li>' +
            '<li><code>resolve --applied &lt;name&gt;</code> → if the LAST row for that name is failed, set its <code>finishedAt</code>; otherwise append a new row with <code>finishedAt: \'t\'</code>, <code>checksum: \'baseline\'</code> and <code>appliedStepsCount: 0</code>. It never runs the SQL. Returns <code>\'applied:&lt;name&gt;\'</code>.</li>' +
            '</ul>' +
            '<p>Return <code>{ out, table }</code>: <code>out</code> is the result strings in order, and <code>table</code> is one <code>&lt;name&gt;=&lt;state&gt;/&lt;appliedStepsCount&gt;</code> entry per row in insertion order, with state <code>applied</code>, <code>rolled-back</code> or <code>failed</code>. Keep the given data and the printing block exactly as they are.</p>',

            '<p><b>Câu 32 — <code>migrate status</code>, <code>deploy</code> và <code>resolve</code> thật sự làm gì (chương 6).</b> Hãy cài đặt <code>run(disk, db0, script)</code> — một mô hình của engine migration Prisma trên một thư mục đĩa và bảng <code>_prisma_migrations</code>. Mọi luật dưới đây đều đo thật trên Prisma 6.19.3 với PostgreSQL 16.14.</p>' +
            '<ul>' +
            '<li>Migration chạy theo <b>thứ tự từ điển của tên thư mục</b>, không phải thứ tự chúng xuất hiện trong <code>DISK</code>.</li>' +
            '<li>Một migration là <b>đã áp</b> khi có một hàng mang tên nó và có <code>finishedAt</code>; là <b>hỏng</b> khi có một hàng không có cả <code>finishedAt</code> lẫn <code>rolledBackAt</code>; là <b>đang chờ</b> khi nó có trên đĩa và chưa được áp.</li>' +
            '<li><b>Cả <code>status</code> lẫn <code>deploy</code> đều KHÔNG so checksum</b> — một hàng có checksum lưu sẵn lệch với tệp thì đơn giản là không bao giờ được nhắc tới.</li>' +
            '<li><code>status</code> → <code>\'failed:&lt;tên&gt;\'</code> nếu có migration nào hỏng, không thì <code>\'pending:&lt;các tên nối bằng dấu phẩy&gt;\'</code>, không nữa thì <code>\'up-to-date\'</code>.</li>' +
            '<li><code>deploy</code> → <code>\'P3009:&lt;tên&gt;\'</code> nếu có migration nào hỏng, và KHÔNG áp gì cả. Còn không thì áp lần lượt các cái đang chờ; migration nào có <code>-- FAIL</code> trong SQL thì làm dừng lượt chạy. <b>PostgreSQL bọc mỗi tệp trong một giao dịch nên một tệp hỏng thì không áp được gì</b>: hãy thêm một hàng với <code>appliedStepsCount: 0</code>, <code>finishedAt: null</code>, <code>rolledBackAt: null</code>. Cái thành công thì thêm một hàng với <code>finishedAt: \'t\'</code> và <code>appliedStepsCount</code> bằng số dòng khác rỗng trong SQL của nó. Chuỗi kết quả là <code>\'applied(a,b)\'</code>, hoặc <code>\'P3018:&lt;tên&gt;(a,b)\'</code> khi nó dừng lại, với <code>a,b</code> là những tên ĐÃ áp được trong lượt này — <code>()</code> khi không có cái nào. Không có gì chờ thì <code>\'no-pending\'</code>.</li>' +
            '<li><code>resolve --rolled-back &lt;tên&gt;</code> → đặt <code>rolledBackAt</code> lên hàng CUỐI CÙNG mang tên đó rồi trả <code>\'rolled-back:&lt;tên&gt;\'</code>; nếu không có hàng nào như thế hoặc nó đã áp rồi thì trả <code>\'nothing-to-roll-back\'</code>. Nó không gỡ bỏ gì cả, và migration ấy quay lại trạng thái đang chờ.</li>' +
            '<li><code>resolve --applied &lt;tên&gt;</code> → nếu hàng CUỐI CÙNG mang tên đó đang hỏng thì đặt <code>finishedAt</code> cho nó; không thì thêm một hàng mới với <code>finishedAt: \'t\'</code>, <code>checksum: \'baseline\'</code> và <code>appliedStepsCount: 0</code>. Nó KHÔNG BAO GIỜ chạy đoạn SQL. Trả về <code>\'applied:&lt;tên&gt;\'</code>.</li>' +
            '</ul>' +
            '<p>Trả về <code>{ out, table }</code>: <code>out</code> là các chuỗi kết quả theo thứ tự, còn <code>table</code> là mỗi hàng một mục <code>&lt;tên&gt;=&lt;trạng thái&gt;/&lt;appliedStepsCount&gt;</code> theo thứ tự chèn, với trạng thái là <code>applied</code>, <code>rolled-back</code> hoặc <code>failed</code>. Giữ nguyên phần dữ liệu cho sẵn và khối in kết quả.</p>',
          ),
          language: 'javascript',
          starterCode:
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            "const hash = (s) => { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 1000003; return 'c' + h; };\n\n" +
            'const DISK = [\n' +
            "  { name: '20260104000000_add_slug',  sql: 'ALTER TABLE \"Note\" ADD \"slug\";' },\n" +
            "  { name: '0_init',                   sql: 'CREATE TABLE \"Note\";' },\n" +
            "  { name: '20260103000000_bad_check', sql: 'ALTER TABLE \"Note\" ADD \"note\";\\nALTER TABLE \"Note\" ADD CHECK; -- FAIL 23514' },\n" +
            "  { name: '20260102000000_add_body',  sql: 'ALTER TABLE \"Note\" ADD \"body\";' },\n" +
            '];\n\n' +
            '// Bảng _prisma_migrations lúc bắt đầu. Chú ý checksum của 0_init: tệp trên đĩa\n' +
            '// đã bị SỬA sau khi áp dụng, nên nó KHÔNG khớp giá trị lưu ở đây.\n' +
            'const DB0 = [\n' +
            "  { name: '0_init', checksum: 'c999999', finishedAt: 't0', rolledBackAt: null, appliedStepsCount: 1 },\n" +
            '];\n\n' +
            'const SCRIPT = [\n' +
            "  ['status'],\n" +
            "  ['deploy'],\n" +
            "  ['status'],\n" +
            "  ['deploy'],\n" +
            "  ['resolve', '--rolled-back', '20260103000000_bad_check'],\n" +
            "  ['deploy'],\n" +
            "  ['resolve', '--applied', '20260103000000_bad_check'],\n" +
            "  ['deploy'],\n" +
            "  ['status'],\n" +
            "  ['resolve', '--applied', '20260105000000_khong_co_tren_dia'],\n" +
            "  ['status'],\n" +
            '];\n\n' +
            '// ── VIẾT LỜI GIẢI CỦA BẠN Ở ĐÂY ────────────────────────────────────────\n' +
            'function run(disk, db0, script) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'const { out, table } = run(DISK, DB0, SCRIPT);\n' +
            "SCRIPT.forEach((c, i) => console.log(String(i + 1).padStart(2, '0') + ' ' + c.join(' ') + ' -> ' + out[i]));\n" +
            "console.log('table=' + JSON.stringify(table));\n",
          expectedOutput:
            '01 status -> pending:20260102000000_add_body,20260103000000_bad_check,20260104000000_add_slug\n' +
            '02 deploy -> P3018:20260103000000_bad_check(20260102000000_add_body)\n' +
            '03 status -> failed:20260103000000_bad_check\n' +
            '04 deploy -> P3009:20260103000000_bad_check\n' +
            '05 resolve --rolled-back 20260103000000_bad_check -> rolled-back:20260103000000_bad_check\n' +
            '06 deploy -> P3018:20260103000000_bad_check()\n' +
            '07 resolve --applied 20260103000000_bad_check -> applied:20260103000000_bad_check\n' +
            '08 deploy -> applied(20260104000000_add_slug)\n' +
            '09 status -> up-to-date\n' +
            '10 resolve --applied 20260105000000_khong_co_tren_dia -> applied:20260105000000_khong_co_tren_dia\n' +
            '11 status -> up-to-date\n' +
            'table=["0_init=applied/1","20260102000000_add_body=applied/1","20260103000000_bad_check=rolled-back/0","20260103000000_bad_check=applied/0","20260104000000_add_slug=applied/1","20260105000000_khong_co_tren_dia=applied/0"]',
          sampleSolution:
            'function run(disk, db0, script) {\n' +
            '  const db = db0.map((r) => ({ ...r }));\n' +
            '  const out = [];\n' +
            '  const order = [...disk].sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));\n\n' +
            '  const failedRow = () => db.find((r) => r.finishedAt === null && r.rolledBackAt === null);\n' +
            '  const isApplied = (name) => db.some((r) => r.name === name && r.finishedAt !== null);\n' +
            '  const pending = () => order.filter((m) => !isApplied(m.name));\n\n' +
            '  for (const [cmd, a, b] of script) {\n' +
            "    if (cmd === 'status') {\n" +
            "      const f = failedRow();\n" +
            "      if (f) { out.push('failed:' + f.name); continue; }\n" +
            '      const p = pending();\n' +
            "      out.push(p.length ? 'pending:' + p.map((m) => m.name).join(',') : 'up-to-date');\n" +
            '      continue;\n' +
            '    }\n\n' +
            "    if (cmd === 'deploy') {\n" +
            '      const f = failedRow();\n' +
            "      if (f) { out.push('P3009:' + f.name); continue; }   // checksum KHÔNG được kiểm\n" +
            '      const p = pending();\n' +
            "      if (!p.length) { out.push('no-pending'); continue; }\n" +
            '      let stopped = null;\n' +
            '      const done = [];\n' +
            '      for (const m of p) {\n' +
            "        if (m.sql.includes('-- FAIL')) {\n" +
            '          // DDL trong một giao dịch: hỏng thì KHÔNG bước nào áp được.\n' +
            '          db.push({ name: m.name, checksum: hash(m.sql), finishedAt: null, rolledBackAt: null, appliedStepsCount: 0 });\n' +
            '          stopped = m.name;\n' +
            '          break;\n' +
            '        }\n' +
            '        db.push({\n' +
            "          name: m.name, checksum: hash(m.sql), finishedAt: 't', rolledBackAt: null,\n" +
            "          appliedStepsCount: m.sql.split('\\n').filter((l) => l.trim()).length,\n" +
            '        });\n' +
            '        done.push(m.name);\n' +
            '      }\n' +
            "      out.push((stopped ? 'P3018:' + stopped : 'applied') + '(' + done.join(',') + ')');\n" +
            '      continue;\n' +
            '    }\n\n' +
            "    if (cmd === 'resolve') {\n" +
            '      const row = [...db].reverse().find((r) => r.name === b);\n' +
            "      if (a === '--rolled-back') {\n" +
            "        if (!row || row.finishedAt !== null) { out.push('nothing-to-roll-back'); continue; }\n" +
            "        row.rolledBackAt = 't';                 // chỉ đổi GHI NHẬN, không gỡ gì\n" +
            "        out.push('rolled-back:' + b);\n" +
            '        continue;\n' +
            '      }\n' +
            "      if (row && row.finishedAt === null && row.rolledBackAt === null) row.finishedAt = 't';\n" +
            "      else db.push({ name: b, checksum: 'baseline', finishedAt: 't', rolledBackAt: null, appliedStepsCount: 0 });\n" +
            "      out.push('applied:' + b);\n" +
            '      continue;\n' +
            '    }\n' +
            '  }\n\n' +
            '  const table = db.map((r) =>\n' +
            "    r.name + '=' + (r.finishedAt !== null ? 'applied' : r.rolledBackAt !== null ? 'rolled-back' : 'failed')\n" +
            "    + '/' + r.appliedStepsCount);\n" +
            '  return { out, table };\n' +
            '}\n',
        }),
      ],
    },
  ],
};
