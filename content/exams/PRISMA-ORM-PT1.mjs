/**
 * Prisma ORM — Progress Test 1 (chương s00–s04).
 *
 * Đề tự soạn, bám sát `content/courses/prisma-orm/s00-intro` … `s04-doc-ghi`.
 * 30 câu trắc nghiệm + 2 câu lập trình làm ngay trong phòng thi.
 *
 * ⚠️ MỌI đoạn log truy vấn, mọi mã lỗi P####, mọi khối DDL và mọi con số trong
 * đề này đều được ĐO THẬT trong một dự án Prisma nháp NGOÀI kho api-backend:
 *
 *     prisma 6.19.3 · @prisma/client 6.19.3 · Node v22.21.0 · darwin-arm64
 *     PostgreSQL 16.14 (Debian) trong Docker, container riêng, cổng riêng
 *     (đối chiếu thêm với prisma 5.22.0 ở những chỗ hai bản khác nhau)
 *
 * Lược đồ của kho api-backend KHÔNG bị đụng tới: không `migrate`, không
 * `db push`, không `generate` nào trỏ vào `prisma/schema.prisma` của kho này.
 *
 * ────────────────────────────────────────────────────────────────────────────
 * ⚠️ BẢY CHỖ MÁY KHÁC GIÁO TRÌNH (đo 10/09/2026 trên 6.19.3) — ĐỀ THEO MÁY
 * ────────────────────────────────────────────────────────────────────────────
 *
 * 1. `connect: { id: 1 }` KHÔNG phải "một câu lệnh, không cần tra cứu".
 *    Bài 3.1 in ra hai khối SQL và chú thích "B: cũng một câu lệnh — connect
 *    theo khoá chính không cần tra cứu", rồi bẫy phía dưới nói connect theo
 *    trường unique KHÁC mới tốn thêm một câu. Đo thật: cả hai dạng đều ra
 *    ĐÚNG MỘT hình — BEGIN · SELECT khoá cha · INSERT · SELECT kết quả ·
 *    COMMIT. Chỉ ghi thẳng scalar `authorId: 1` mới là một câu lệnh trần,
 *    không giao dịch. Câu 18 hỏi đúng chỗ này.
 *
 * 2. `onDelete: SetNull` trên quan hệ BẮT BUỘC KHÔNG bị từ chối. Bài 3.2 nói
 *    "trên quan hệ bắt buộc thì Prisma từ chối lược đồ". Đo thật:
 *    `prisma validate` chỉ in một `Prisma schema warning:` rồi vẫn kết luận
 *    "The schema … is valid 🚀", và `migrate diff` sinh ra
 *    `ON DELETE SET NULL` trên một cột `NOT NULL`. Quả bom nổ lúc CHẠY, ở
 *    PostgreSQL: `ERROR: null value in column "pid" … violates not-null
 *    constraint` (SQLSTATE 23502). Câu 19.
 *
 * 3. `_count` trong `include` là MỘT câu lệnh, và nó là LEFT JOIN với một
 *    truy vấn con đã GROUP BY — không phải truy vấn con tương quan, cũng
 *    không phải một câu lệnh riêng. Bài 4.2 in ra một log năm câu lệnh trong
 *    đó `_count` là câu thứ năm, và bài 4.1 mô tả nó là "correlated
 *    subquery". Đo thật: `include: { _count: … }` một mình = 1 câu lệnh, và
 *    ghép chung với `include: { posts: true }` vẫn chỉ 2. Câu 24.
 *
 * 4. `JSON.stringify` một `Prisma.Decimal` KHÔNG ra `{"s":1,"e":-1,…}`.
 *    Bẫy ở bài 2.1 nói vậy. Đo thật trên 6.19.3, cả Decimal tự dựng lẫn
 *    Decimal đọc từ cột `numeric(12,2)`: nó ra một CHUỖI JSON — `"0.1"` —
 *    vì lớp Decimal có `toJSON`. Cái bẫy thật vẫn còn nguyên nhưng nằm chỗ
 *    khác: `price + 1` cho `"0.11"` (nối chuỗi). Câu 11.
 *
 * 5. `String[]` không kèm `@default([])` sinh ra một cột **cho phép NULL và
 *    KHÔNG có default**. Bài 2.1 nói "danh sách rỗng lưu là `{}`, không bao
 *    giờ NULL, nên trường danh sách không bao giờ optional". Đo thật:
 *    `"tags" TEXT[],` — nullable, trống default; `prisma.quirk.create({data:{}})`
 *    thậm chí không gửi cột đó đi, nên hàng nằm lại với SQL NULL; và
 *    Prisma Client vẫn ĐỌC RA `[]`. Câu 12.
 *
 * 6. Đọc-rồi-ghi 100 lời gọi song song kết thúc ở **1**, không phải 23. Bài
 *    4.4 in `doc-roi-write: 23`. Đo thật ba lượt liền, kết quả ổn định:
 *    read-then-write = 1, increment = 100. Cả 100 lượt đọc xong trước khi lượt
 *    ghi đầu tiên hạ cánh, nên chúng cùng ghi 1. Câu 25.
 *
 * 7. Ghi lồng `update` KHÔNG được kẹp thêm `AND "author_id" = $3` vào câu
 *    UPDATE. Bài 4.4 nói thế. Đo thật: hàng rào là một câu `SELECT` RIÊNG
 *    (`WHERE (Post.id = $1 …) AND Post."authorId" IN ($2)`) chạy trước, còn
 *    câu `UPDATE` chỉ mang điều kiện theo `id`. Tính an toàn vẫn còn, nhưng
 *    nó nằm ở phép đọc chứ không nằm trong mệnh đề WHERE. Câu 26.
 *
 * Ba chỗ nhỏ hơn, chỉ ghi lại chứ không ra đề: (a) khối một dòng kiểu
 * `model User { id Int @id }` — giáo trình viết vài lần — KHÔNG phải PSL hợp
 * lệ, máy trả "This line is invalid. It does not start with any known Prisma
 * schema keyword."; (b) lỗi tên model bắt đầu bằng số nay là "The name of a
 * Model must not start with a number.", không phải "The model name must start
 * with a letter." như bài 2.1 chép; (c) `connectOrCreate` trên 6.19.3 chèn
 * hàng CHA trước, rồi mỗi thẻ một `SELECT` riêng và mỗi thẻ một `INSERT` vào
 * bảng nối — không gộp `IN` và không gộp nhiều dòng như log ở bài 4.3.
 *
 * ────────────────────────────────────────────────────────────────────────────
 * Cân vị trí đáp án (đếm bằng lệnh dưới đây):
 *     { '0': 8, '1': 7, '2': 8, '3': 7 }   → A 8 · B 7 · C 8 · D 7
 *
 *   node -e "import('./content/exams/PRISMA-ORM-PT1.mjs').then(m=>{const d={};m.default.exams[0].questions.filter(q=>!q.language).forEach(q=>q.correctIndexes.forEach(c=>d[c]=(d[c]||0)+1));console.log(d)})"
 * ────────────────────────────────────────────────────────────────────────────
 *
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/PRISMA-ORM-PT1.mjs --apply
 */
import { B, EX, code, c, RUBRIC_CODE, ptInstructions, mcq, codeQ } from './_lib/prisma-exam-kit.mjs';

export default {
  course: { slug: 'prisma-orm' },
  exams: [
    {
      kind: 'FE',
      code: 'PT1',
      source: 'SAMPLE',
      sortOrder: 1,
      title: B(
        'Progress Test 1 — Chapters 0–4 (setup, what an ORM is, the schema language, relations, reading and writing)',
        'Kiểm tra tiến độ 1 — Chương 0–4 (cài đặt, ORM là gì, ngôn ngữ lược đồ, quan hệ, đọc và ghi)',
      ),
      description: B(
        'The first third of the Prisma course: getting connected, what the generated client actually is, the whole schema language, every relation kind, and the client CRUD API. 30 multiple-choice questions plus 2 coding questions you write here in the exam room. Every query log and every error code in this paper came from running the command against PostgreSQL 16.14 with Prisma 6.19.3.',
        'Một phần ba đầu của khoá Prisma: nối được vào cơ sở dữ liệu, client sinh ra thật ra là cái gì, toàn bộ ngôn ngữ lược đồ, mọi kiểu quan hệ, và API CRUD của client. 30 câu trắc nghiệm và 2 câu lập trình viết ngay trong phòng thi. Mọi log truy vấn và mọi mã lỗi trong đề đều lấy từ việc chạy thật trên PostgreSQL 16.14 với Prisma 6.19.3.',
      ),
      durationMinutes: 75,
      totalPoints: 10,
      passMark: 4,
      shuffleQuestions: false,
      shuffleOptions: false,
      isPublished: true,
      instructions: ptInstructions(1, '0–4'),
      questions: [
        // ── Chương 0 — Cài đặt ──────────────────────────────────────────
        mcq({
          prompt: B(
            'Your PostgreSQL user is <code>student</code> and the password is <code>p@ss/w0rd</code>. Which <code>DATABASE_URL</code> connects, and why do the others not?' + code(
              'postgresql://student:p@ss/w0rd@localhost:5432/hocprisma?schema=public',
            ),
            'Người dùng PostgreSQL của bạn là <code>student</code>, mật khẩu là <code>p@ss/w0rd</code>. <code>DATABASE_URL</code> nào nối được, và vì sao những cái còn lại thì không?' + code(
              'postgresql://student:p@ss/w0rd@localhost:5432/hocprisma?schema=public',
            ),
          ),
          options: [
            B(
              'Percent-encode both reserved characters (<code>student:p%40ss%2Fw0rd</code>): unescaped <code>/</code> ends the authority early and <code>@</code> turns <code>ss</code> into the host',
              'Mã hoá phần trăm cả hai ký tự dành riêng (<code>student:p%40ss%2Fw0rd</code>): để nguyên thì <code>/</code> cắt sớm phần authority và <code>@</code> đẩy <code>ss</code> thành tên host',
            ),
            B(
              'Wrap the password in double quotes inside the URL (<code>student:&quot;p@ss/w0rd&quot;@localhost</code>), which is the standard quoting escape understood by URL and PostgreSQL connection-string parsers',
              'Bọc mật khẩu trong ngoặc kép ngay trong URL (<code>student:&quot;p@ss/w0rd&quot;@localhost</code>) — đó là cú pháp thoát tiêu chuẩn mà cả bộ phân tích URL lẫn chuỗi kết nối PostgreSQL đều hiểu',
            ),
            B(
              'Leave the URL unchanged: Prisma parses <code>DATABASE_URL</code> with its own scanner that treats everything between <code>//</code> and the final <code>@localhost</code> as credentials',
              'Cứ để nguyên URL: Prisma đọc <code>DATABASE_URL</code> bằng bộ quét riêng, coi toàn bộ đoạn giữa dấu <code>//</code> và dấu <code>@localhost</code> cuối cùng là thông tin đăng nhập',
            ),
            B(
              'Move the password into a separate <code>DATABASE_PASSWORD</code> env var and read it with a second <code>env()</code> in <code>datasource</code>',
              'Tách mật khẩu sang biến <code>DATABASE_PASSWORD</code> riêng rồi đọc bằng lời gọi <code>env()</code> thứ hai trong <code>datasource</code>',
            ),
          ],
          correct: 0,
          explanation: EX(
            'A connection string is a URL, and <code>@</code> <code>:</code> <code>/</code> <code>?</code> <code>#</code> are structural delimiters in it. Here the unescaped <code>/</code> ends the authority section right after <code>ss</code>, so both standard URL parsers and PostgreSQL\'s <code>libpq</code> treat <code>p</code> as the password, <code>ss</code> as the host, and <code>/w0rd@localhost:5432/hocprisma</code> as the path — surfacing as an unresolvable host or authentication error instead of pointing at a malformed URL. There is no quoting syntax in a URL; percent-encoding is the only mechanism, and <code>encodeURIComponent(password)</code> in a Node REPL is the fastest way to get it right. A <code>datasource</code> block accepts exactly one <code>env()</code> for <code>url</code>, so splitting the password out is not an option either.',
            'Chuỗi kết nối là một URL, và <code>@</code> <code>:</code> <code>/</code> <code>?</code> <code>#</code> là những ký tự phân tách cấu trúc trong đó. Ở đây dấu <code>/</code> chưa mã hoá kết thúc phần authority ngay sau <code>ss</code>, nên cả bộ phân tích URL tiêu chuẩn lẫn <code>libpq</code> của PostgreSQL đều đọc <code>p</code> làm mật khẩu, <code>ss</code> làm host, còn <code>/w0rd@localhost:5432/hocprisma</code> thành đường dẫn — lỗi hiện ra dưới dạng không phân giải được host hoặc sai xác thực thay vì chỉ ra URL bị méo. URL không có cú pháp bọc ngoặc; mã hoá phần trăm là cơ chế duy nhất, và <code>encodeURIComponent(mật_khẩu)</code> trong một REPL Node là cách nhanh nhất để lấy đúng. Khối <code>datasource</code> cũng chỉ nhận đúng một <code>env()</code> cho <code>url</code>, nên tách mật khẩu ra biến riêng cũng không phải một lựa chọn.',
          ),
        }),

        mcq({
          prompt: B(
            'A Dockerfile runs <code>npm ci --ignore-scripts</code> to make the build reproducible, copies the source, builds, and ships. The image starts, and the first query throws:' + code(
              "PrismaClientInitializationError:\n" +
              '@prisma/client did not initialize yet. Please run "prisma generate" and try to import it again.',
            ) + 'What did <code>--ignore-scripts</code> break?',
            'Một Dockerfile chạy <code>npm ci --ignore-scripts</code> cho bản dựng lặp lại được, chép mã nguồn, build rồi phát hành. Ảnh khởi động, và truy vấn đầu tiên ném:' + code(
              "PrismaClientInitializationError:\n" +
              '@prisma/client did not initialize yet. Please run "prisma generate" and try to import it again.',
            ) + '<code>--ignore-scripts</code> đã làm hỏng cái gì?',
          ),
          options: [
            B(
              'It skipped downloading the query engine binary during install, so the generated models exist but cannot open a database connection until the engine is fetched on first startup',
              'Nó bỏ qua bước tải tệp nhị phân của engine truy vấn lúc cài đặt, nên các model sinh ra vẫn đủ nhưng không mở nổi kết nối tới cơ sở dữ liệu cho tới lần khởi động đầu tiên',
            ),
            B(
              'It skipped the <code>postinstall</code> hook that runs <code>prisma generate</code>, leaving <code>@prisma/client</code> as an empty shim — run <code>npx prisma generate</code> after copying the schema',
              'Nó bỏ qua hook <code>postinstall</code> chạy <code>prisma generate</code>, để lại <code>@prisma/client</code> chỉ là lớp vỏ rỗng — cần chạy <code>npx prisma generate</code> sau khi chép lược đồ vào ảnh',
            ),
            B(
              'It skipped copying <code>schema.prisma</code> into <code>node_modules</code>, so the client has no schema at runtime to build SQL',
              'Nó bỏ qua bước chép <code>schema.prisma</code> vào <code>node_modules</code>, nên lúc chạy client không có lược đồ để dựng SQL',
            ),
            B(
              'Nothing in Prisma — that message appears whenever <code>DATABASE_URL</code> is unset at container startup, while <code>--ignore-scripts</code> only affects packages compiling native C++ addons',
              'Không hỏng gì ở Prisma — thông báo đó hiện ra khi thiếu <code>DATABASE_URL</code> lúc container khởi động, còn <code>--ignore-scripts</code> chỉ ảnh hưởng các gói phải biên dịch addon C++',
            ),
          ],
          correct: 1,
          explanation: EX(
            'The package you install from npm contains no models at all. <code>prisma generate</code> writes them into <code>node_modules/.prisma/client</code>, and <code>@prisma/client</code> is a thin shim that re-exports whatever is there. Normally a <code>postinstall</code> hook runs <code>generate</code> for you on every <code>npm ci</code>, which is exactly the hook <code>--ignore-scripts</code> turns off. Note the ordering trap in the fix: <code>RUN npx prisma generate</code> must come AFTER the layer that copies <code>prisma/schema.prisma</code>, otherwise the CLI has nothing to read and fails with "Could not find Prisma Schema".',
            'Gói bạn cài từ npm không hề chứa model nào. <code>prisma generate</code> mới viết chúng vào <code>node_modules/.prisma/client</code>, còn <code>@prisma/client</code> chỉ là một lớp mỏng xuất lại thứ nằm ở đó. Bình thường một hook <code>postinstall</code> chạy <code>generate</code> giúp bạn sau mỗi lần <code>npm ci</code>, và đó đúng là cái hook mà <code>--ignore-scripts</code> tắt đi. Để ý cái bẫy thứ tự khi sửa: dòng <code>RUN npx prisma generate</code> phải nằm SAU lớp chép <code>prisma/schema.prisma</code> vào, không thì CLI chẳng có gì để đọc và chết với "Could not find Prisma Schema".',
          ),
        }),

        mcq({
          prompt: B(
            'On Prisma 6 with the default query engine (no driver adapter), six Node containers each construct a <code>new PrismaClient()</code> in four different modules, on 8-core hosts, against PostgreSQL with <code>max_connections = 100</code>. No <code>connection_limit</code> is set. Which two statements are correct? (choose TWO)',
            'Trên Prisma 6 dùng query engine mặc định (không dùng driver adapter), sáu container Node, mỗi cái dựng một <code>new PrismaClient()</code> trong bốn module khác nhau, trên máy 8 nhân, nối tới PostgreSQL có <code>max_connections = 100</code>. Không đặt <code>connection_limit</code>. Hai phát biểu nào ĐÚNG? (chọn HAI)',
          ),
          options: [
            B(
              'Each <code>PrismaClient</code> instance owns its own pool, making 24 pools total; with the default <code>num_cpus * 2 + 1</code> limit, the combined ceiling far exceeds <code>max_connections</code>',
              'Mỗi thực thể <code>PrismaClient</code> giữ một pool riêng nên tổng là 24 pool; với mặc định <code>num_cpus * 2 + 1</code> mỗi pool, trần tổng cộng vượt rất xa <code>max_connections</code>',
            ),
            B(
              'The connection pool lives inside the query engine rather than in your JavaScript code, and <code>connection_limit</code> is configured as a URL query parameter rather than a constructor option',
              'Pool kết nối nằm bên trong engine truy vấn thay vì trong mã JavaScript của bạn, và <code>connection_limit</code> được cấu hình qua tham số trên URL chứ không phải tuỳ chọn của hàm dựng',
            ),
            B(
              'Prisma detects sibling instances inside the same Node process and merges them into one shared pool, so only the six containers multiply the connection ceiling',
              'Prisma phát hiện các thực thể anh em trong cùng tiến trình Node rồi gộp chúng vào một pool chung, nên chỉ có sáu container nhân số kết nối tối đa lên',
            ),
            B(
              'Waiting past <code>pool_timeout</code> for a free connection raises <code>P1001</code>, the same initialization error code thrown when the database host is unreachable over the network',
              'Chờ quá <code>pool_timeout</code> mà không có kết nối rảnh sẽ ném mã <code>P1001</code>, đúng mã lỗi khởi tạo bạn nhận được khi không với tới được máy chủ cơ sở dữ liệu qua mạng',
            ),
          ],
          correct: [0, 1],
          explanation: EX(
            'Two facts do the work here. First, a pool belongs to an instance, not to a process: four modules each doing <code>new PrismaClient()</code> is four pools inside one container, and <code>8 * 2 + 1 = 17</code> connections each is 68 per container before you have served a single request. Nothing merges them — export ONE instance from ONE module. Second, with Prisma 6\'s default query engine (without a driver adapter), the pool lives in the engine and you tune it in the connection string (<code>?connection_limit=10&amp;pool_timeout=20</code>) rather than in the constructor. The timeout code is <code>P2024</code> ("Timed out fetching a new connection from the connection pool"); <code>P1001</code> is the network one, and telling them apart decides whether you look at the database or at your own slow queries. With a driver adapter (or in Prisma 7), the pool moves to the JS driver.',
            'Hai sự thật quyết định câu này. Một, pool thuộc về THỰC THỂ chứ không thuộc về tiến trình: bốn module cùng gọi <code>new PrismaClient()</code> là bốn pool trong một container, và <code>8 * 2 + 1 = 17</code> kết nối mỗi cái thành 68 kết nối một container trước khi phục vụ được lấy một request. Chẳng có gì gộp chúng lại — hãy xuất ĐÚNG MỘT thực thể từ ĐÚNG MỘT module. Hai, với query engine mặc định của Prisma 6 (không dùng driver adapter), pool nằm trong engine và bạn chỉnh nó qua chuỗi kết nối (<code>?connection_limit=10&amp;pool_timeout=20</code>) chứ không phải trong hàm dựng. Mã lỗi hết giờ chờ là <code>P2024</code> ("Timed out fetching a new connection from the connection pool"); <code>P1001</code> mới là mã của mạng, và phân biệt được hai cái quyết định bạn đi soi cơ sở dữ liệu hay đi soi truy vấn chậm của chính mình. Khi dùng driver adapter (hoặc ở Prisma 7), pool chuyển sang phía driver JS.',
          ),
        }),

        mcq({
          prompt: B(
            'This ran with <code>log: [&quot;query&quot;]</code> on Prisma 6.19.3, and the six lines below are what it printed, in order:' + code(
              "await prisma.user.create({\n" +
              "  data: { email: 'chi@x.com', posts: { create: [{ slug: 'q1', title: 'Q1' },\n" +
              "                                             { slug: 'q2', title: 'Q2' }] } },\n" +
              '  include: { posts: true },\n' +
              '});',
            ) + code(
              'BEGIN\n' +
              'INSERT INTO "public"."User" ("email","role") VALUES ($1,...) RETURNING "public"."User"."id"\n' +
              'INSERT INTO "public"."Post" (...) VALUES ($1,$2,$3,$4,$5,$6), ($7,$8,$9,$10,$11,$12)\n' +
              'SELECT ... FROM "public"."User" WHERE "public"."User"."id" = $1 LIMIT $2 OFFSET $3\n' +
              'SELECT ... FROM "public"."Post" WHERE "public"."Post"."authorId" IN ($1) OFFSET $2\n' +
              'COMMIT',
            ) + 'Which reading of that log is correct?',
            'Đoạn sau chạy với <code>log: [&quot;query&quot;]</code> trên Prisma 6.19.3, và sáu dòng dưới đây là những gì nó in ra, theo đúng thứ tự:' + code(
              "await prisma.user.create({\n" +
              "  data: { email: 'chi@x.com', posts: { create: [{ slug: 'q1', title: 'Q1' },\n" +
              "                                             { slug: 'q2', title: 'Q2' }] } },\n" +
              '  include: { posts: true },\n' +
              '});',
            ) + code(
              'BEGIN\n' +
              'INSERT INTO "public"."User" ("email","role") VALUES ($1,...) RETURNING "public"."User"."id"\n' +
              'INSERT INTO "public"."Post" (...) VALUES ($1,$2,$3,$4,$5,$6), ($7,$8,$9,$10,$11,$12)\n' +
              'SELECT ... FROM "public"."User" WHERE "public"."User"."id" = $1 LIMIT $2 OFFSET $3\n' +
              'SELECT ... FROM "public"."Post" WHERE "public"."Post"."authorId" IN ($1) OFFSET $2\n' +
              'COMMIT',
            ) + 'Cách đọc log nào ĐÚNG?',
          ),
          options: [
            B(
              'Both trailing <code>SELECT</code>s — including the <code>Post</code> query — are Prisma re-reading defaults and foreign keys, so all six lines would still run even if you dropped <code>include</code>',
              'Cả hai lệnh <code>SELECT</code> cuối — gồm cả truy vấn bảng <code>Post</code> — là Prisma đọc lại mặc định và khoá ngoại, nên cả sáu dòng vẫn chạy nguyên kể cả khi bạn bỏ <code>include</code>',
            ),
            B(
              'The multi-row <code>INSERT</code> proves Prisma merged two separate top-level <code>create</code> calls automatically; nested writes always emit one <code>INSERT</code> statement per child row',
              'Lệnh <code>INSERT</code> nhiều dòng chứng tỏ Prisma tự gộp hai lời gọi <code>create</code> độc lập; bản thân thao tác ghi lồng luôn phát ra một lệnh <code>INSERT</code> riêng cho mỗi hàng con',
            ),
            B(
              '<code>BEGIN</code> and <code>COMMIT</code> are printed by the query logger around every client call for grouping, so they do not imply atomicity — a failed post still leaves the user committed',
              '<code>BEGIN</code> và <code>COMMIT</code> do bộ ghi log tự in bọc quanh mọi lời gọi để gom nhóm nên không đảm bảo tính nguyên tử — một bài viết lỗi vẫn để lại người dùng đã commit',
            ),
            B(
              'Sibling posts batch into one multi-row <code>INSERT</code>, the <code>Post</code> <code>SELECT</code> is added for <code>include</code> (while <code>User</code> is re-read for its columns), and the transaction rolls back everything if a post fails',
              'Hai bài viết cùng tầng gộp thành một <code>INSERT</code> nhiều dòng, <code>SELECT</code> trên <code>Post</code> có mặt nhờ <code>include</code> (còn <code>User</code> được đọc lại đủ cột), và giao dịch cuộn sạch nếu một bài lỗi',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Copied verbatim from the run. Three things to take away. Siblings at one level are batched into a single multi-row <code>INSERT</code>; LEVELS are sequential, because each level needs the parent id the level above just returned. Notice that <code>INSERT INTO "User"</code> only uses <code>RETURNING "id"</code>, so Prisma still runs the trailing <code>SELECT</code> on <code>User</code> to return all parent columns even without <code>include</code>; only the <code>SELECT</code> on <code>Post</code> is added because of <code>include: { posts: true }</code> (dropping <code>include</code> removes that one query). And the transaction is real: Prisma wraps any nested write in <code>BEGIN</code>/<code>COMMIT</code> so there is no state where the user exists without the posts. Compare with a bare <code>prisma.post.create({ data: { slug, title, authorId: 1 } })</code>, which is one naked <code>INSERT</code> with no transaction at all.',
            'Chép nguyên văn từ lượt chạy thật. Ba điều đáng nhớ. Anh em ở cùng một tầng được gộp thành một lệnh <code>INSERT</code> nhiều dòng; còn các TẦNG thì tuần tự, vì mỗi tầng cần id cha mà tầng trên vừa trả về. Để ý rằng <code>INSERT INTO "User"</code> chỉ có <code>RETURNING "id"</code>, nên Prisma vẫn chạy lệnh <code>SELECT</code> đọc lại đủ cột của hàng <code>User</code> kể cả khi không có <code>include</code>; chỉ lệnh <code>SELECT</code> trên <code>Post</code> là được thêm vào vì <code>include: { posts: true }</code> (bỏ <code>include</code> chỉ bớt đúng truy vấn đó). Còn giao dịch thì có thật: Prisma bọc mọi phép ghi lồng trong <code>BEGIN</code>/<code>COMMIT</code> nên không tồn tại trạng thái người dùng có mà bài viết không. Đối chiếu với một lời gọi trần <code>prisma.post.create({ data: { slug, title, authorId: 1 } })</code>: nó là đúng một lệnh <code>INSERT</code> trơ, không giao dịch nào cả.',
          ),
        }),

        mcq({
          prompt: B(
            'A page is slow. With query events enabled (<code>emit: &apos;event&apos;</code>), <code>prisma.$on(&apos;query&apos;, ...)</code> logs:' + code(
              '{\n' +
              '  query: \'SELECT ... FROM "public"."Post" WHERE "public"."Post"."title"::text LIKE $1 OFFSET $2\',\n' +
              '  params: \'["%prisma%",0]\',\n' +
              '  duration: 412\n' +
              '}',
            ) + 'What does this query log tell you, and what does it NOT tell you?',
            'Một trang chạy chậm. Khi bật sự kiện truy vấn (<code>emit: &apos;event&apos;</code>), <code>prisma.$on(&apos;query&apos;, ...)</code> ghi lại:' + code(
              '{\n' +
              '  query: \'SELECT ... FROM "public"."Post" WHERE "public"."Post"."title"::text LIKE $1 OFFSET $2\',\n' +
              '  params: \'["%prisma%",0]\',\n' +
              '  duration: 412\n' +
              '}',
            ) + 'Log truy vấn này cho bạn biết gì, và KHÔNG cho bạn biết gì?',
          ),
          options: [
            B(
              'It reveals the execution plan too: the <code>::text</code> cast in the SQL means PostgreSQL\'s planner rejected every index on <code>title</code> and forced a type-conversion scan',
              'Nó hé lộ luôn kế hoạch thực thi: phần ép kiểu <code>::text</code> trong SQL cho thấy bộ lập kế hoạch của PostgreSQL đã loại mọi chỉ mục trên <code>title</code> để quét ép kiểu',
            ),
            B(
              'The <code>duration</code> field is measured on the PostgreSQL server itself, so 412 ms is pure query-execution time with network round-trip and pool wait already stripped out',
              'Trường <code>duration</code> được đo ngay trên máy chủ PostgreSQL, nên 412 ms là thời gian thực thi thuần tuý, đã loại trừ độ trễ mạng lẫn thời gian chờ trong pool',
            ),
            B(
              'It gives SQL, bind parameters, and duration, never the execution plan — substitute the parameters and run <code>EXPLAIN ANALYZE</code> in psql to confirm a sequential scan',
              'Nó cho câu SQL, tham số ràng buộc và thời lượng, không bao giờ cho kế hoạch thực thi — hãy thay tham số rồi chạy <code>EXPLAIN ANALYZE</code> trong psql để kiểm chứng quét tuần tự',
            ),
            B(
              'Nothing actionable from Prisma — <code>emit: &apos;event&apos;</code> only dumps the internal JSON-RPC envelope, so the SQL text above must have been captured from PostgreSQL\'s own statement log',
              'Chẳng có thông tin hữu ích nào từ Prisma — <code>emit: &apos;event&apos;</code> chỉ in gói tin JSON-RPC nội bộ, nên chuỗi SQL ở trên chắc chắn lấy từ log câu lệnh của chính PostgreSQL',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Plain <code>log: ["query"]</code> to stdout prints only the SQL; switching to <code>emit: "event"</code> exposes <code>query</code>, <code>params</code>, and <code>duration</code> (round-trip time in milliseconds). Why it was slow is PostgreSQL\'s answer to give, and the loop that fixes Prisma performance is always the same: take the SQL out of the log, put the real parameter values back, run <code>EXPLAIN ANALYZE</code>, change the schema, measure again. Here the shape of the statement already tells you the likely verdict — <code>contains</code> compiles to <code>LIKE \'%…%\'</code>, a leading wildcard no B-tree index can serve, so this was always going to be a scan until someone adds a trigram index. Also worth internalising from the same line: values travel as <code>$1</code>, never concatenated, which is why Prisma Client queries are structurally immune to SQL injection.',
            '<code>log: ["query"]</code> dạng stdout chỉ in mỗi câu SQL; chuyển sang <code>emit: "event"</code> mới mở ra <code>query</code>, <code>params</code> và <code>duration</code> (thời gian đi về tính bằng mili-giây). Còn VÌ SAO chậm là câu trả lời của PostgreSQL, và vòng lặp sửa hiệu năng Prisma bao giờ cũng thế: lấy câu SQL ra khỏi log, thay giá trị tham số thật vào, chạy <code>EXPLAIN ANALYZE</code>, sửa lược đồ, đo lại. Ở đây chính hình dạng câu lệnh đã hé lộ kết luận — <code>contains</code> biên dịch thành <code>LIKE \'%…%\'</code>, một ký tự đại diện đứng đầu mà không chỉ mục B-tree nào phục vụ nổi, nên nó vốn dĩ sẽ là một lần quét cho tới khi ai đó thêm chỉ mục trigram. Cũng đáng thuộc từ chính dòng đó: giá trị đi vào dưới dạng <code>$1</code>, không bao giờ nối chuỗi, và đó là lý do truy vấn qua Prisma Client miễn nhiễm về mặt cấu trúc với SQL injection.',
          ),
        }),

        // ── Chương 1 — ORM là gì thật sự ────────────────────────────────
        mcq({
          prompt: B(
            'A schema has 40 models. Which single change makes the generated <code>index.d.ts</code> grow fastest, and why?',
            'Một lược đồ có 40 model. Thay đổi ĐƠN LẺ nào làm <code>index.d.ts</code> sinh ra phình nhanh nhất, và vì sao?',
          ),
          options: [
            B(
              'Adding an enum, because each enum value becomes its own exported type plus a dedicated filter and order-by input on every model that references it',
              'Thêm một enum, vì mỗi giá trị enum thành một kiểu xuất riêng cộng thêm một bộ lọc và input sắp xếp riêng trên mọi model có tham chiếu tới nó',
            ),
            B(
              'Adding a scalar field, because it is duplicated across roughly twenty Args types per model and the generated count multiplies by all 40 models',
              'Thêm một trường vô hướng, vì nó bị nhân bản trong khoảng hai chục kiểu Args mỗi model và số lượng kiểu sinh ra nhân lên theo toàn bộ 40 model',
            ),
            B(
              'Adding a relation, because both models gain cross-referencing relation filters, ordering inputs, and nested create/update/upsert inputs',
              'Thêm một quan hệ, vì cả hai model đều mọc thêm bộ lọc quan hệ, input sắp xếp và các input create/update/upsert lồng nhau trỏ chéo vào nhau',
            ),
            B(
              'Adding an <code>@@index</code>, because each indexed column combination gets added to <code>WhereUniqueInput</code> on that model and every model joining to it',
              'Thêm một <code>@@index</code>, vì mỗi tổ hợp cột đánh chỉ mục đều được đưa vào <code>WhereUniqueInput</code> của model đó và mọi model nối tới nó',
            ),
          ],
          correct: 2,
          explanation: EX(
            'A field is nearly free and a model is linear — about thirty new types and one new delegate. A relation is the superlinear one: <code>UserWhereInput</code> gains a <code>PostListRelationFilter</code>, <code>PostWhereInput</code> gains a <code>UserRelationFilter</code>, both gain nested write inputs (<code>PostCreateNestedManyWithoutAuthorInput</code>, <code>PostUncheckedUpdateManyWithoutAuthorInput</code>, and so on), and those inputs reference each other. This is why a densely connected schema pushes <code>index.d.ts</code> past a megabyte and makes hovering a query in your editor take seconds — <code>tsc</code> is evaluating deeply nested conditional types on demand. An <code>@@index</code> changes no type at all; it only changes the DDL.',
            'Thêm một trường thì gần như miễn phí, thêm một model thì tuyến tính — khoảng ba chục kiểu mới và một delegate mới. Thêm một quan hệ mới là cái siêu tuyến tính: <code>UserWhereInput</code> mọc thêm <code>PostListRelationFilter</code>, <code>PostWhereInput</code> mọc thêm <code>UserRelationFilter</code>, cả hai mọc thêm các input ghi lồng nhau (<code>PostCreateNestedManyWithoutAuthorInput</code>, <code>PostUncheckedUpdateManyWithoutAuthorInput</code>…), và những input đó lại trỏ vào nhau. Đó là lý do một lược đồ nối chằng chịt đẩy <code>index.d.ts</code> vượt một megabyte và làm việc rê chuột lên một truy vấn trong trình soạn thảo mất vài giây — <code>tsc</code> đang tính các kiểu điều kiện lồng sâu theo yêu cầu. Còn <code>@@index</code> thì không đổi một kiểu nào cả; nó chỉ đổi DDL.',
          ),
        }),

        mcq({
          prompt: B(
            'Inside the generated client, the payload type for a model looks like this:' + code(
              'export type $UserPayload<ExtArgs ...> = {\n' +
              '  name: "User"\n' +
              '  objects: { posts: Prisma.$PostPayload<ExtArgs>[] }\n' +
              '  scalars: $Extensions.GetPayloadResult<{\n' +
              '    id: number\n' +
              '    email: string\n' +
              '    fullName: string | null\n' +
              '  }, ExtArgs["result"]["user"]>\n' +
              '  composites: {}\n' +
              '}',
            ) + 'What is the practical meaning of the split between <code>objects</code> and <code>scalars</code>?',
            'Bên trong client sinh ra, kiểu payload của một model trông như thế này:' + code(
              'export type $UserPayload<ExtArgs ...> = {\n' +
              '  name: "User"\n' +
              '  objects: { posts: Prisma.$PostPayload<ExtArgs>[] }\n' +
              '  scalars: $Extensions.GetPayloadResult<{\n' +
              '    id: number\n' +
              '    email: string\n' +
              '    fullName: string | null\n' +
              '  }, ExtArgs["result"]["user"]>\n' +
              '  composites: {}\n' +
              '}',
            ) + 'Việc tách <code>objects</code> khỏi <code>scalars</code> có ý nghĩa thực tế gì?',
          ),
          options: [
            B(
              'It maps to <code>include</code> vs. <code>select</code>: relations live in <code>objects</code> (fetched via <code>include</code> or nested <code>select</code>), while columns live in <code>scalars</code> (returned by default)',
              'Nó tương ứng ranh giới <code>include</code> và <code>select</code>: quan hệ nằm trong <code>objects</code> (lấy qua <code>include</code> hay <code>select</code> lồng), còn cột nằm trong <code>scalars</code> (mặc định trả về)',
            ),
            B(
              'It mirrors the physical database layout: <code>scalars</code> lists columns stored on this table while <code>objects</code> lists columns stored on the separate join table Prisma creates',
              'Nó phản chiếu bố cục vật lý dưới cơ sở dữ liệu: <code>scalars</code> liệt kê các cột lưu trên bảng này, còn <code>objects</code> liệt kê các cột trên bảng nối riêng mà Prisma tạo ra',
            ),
            B(
              'It splits JSON-safe primitives from rich wrapper types that require manual conversion — <code>objects</code> holds <code>Decimal</code>, <code>BigInt</code>, <code>DateTime</code>, and <code>Bytes</code>',
              'Nó tách các kiểu nguyên thuỷ an toàn cho JSON khỏi những lớp bọc cần chuyển đổi tay — <code>objects</code> chứa <code>Decimal</code>, <code>BigInt</code>, <code>DateTime</code> và <code>Bytes</code>',
            ),
            B(
              'It marks which fields use lazy-loading proxies: reading any property under <code>objects</code> automatically fires a background query the first time your code accesses it',
              'Nó đánh dấu trường nào dùng proxy nạp lười: đọc bất kỳ thuộc tính nào trong <code>objects</code> sẽ tự động bắn một truy vấn nền ngay lần đầu mã của bạn chạm vào nó',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Two buckets, two arguments. <code>scalars</code> is what a bare <code>findMany()</code> gives you and what <code>select</code> narrows; <code>objects</code> is what <code>include</code> adds. Every confusing type error Prisma produces is a mismatch in one of those two — a relation named where a scalar was expected, or the reverse. And the fourth option is the one worth rejecting loudly: Prisma has no lazy loading at all. An un-included relation is plain <code>undefined</code>, and reading it crashes instead of quietly issuing a query per iteration, which is precisely why N+1 is harder to write here by accident than in an ORM with proxies.',
            'Hai cái rổ, hai tham số. <code>scalars</code> là thứ một lời gọi <code>findMany()</code> trần đưa cho bạn và là thứ <code>select</code> thu hẹp; <code>objects</code> là thứ <code>include</code> thêm vào. Mọi lỗi kiểu khó hiểu của Prisma đều là một chỗ lệch trong hai cái rổ đó — gọi tên một quan hệ ở chỗ đang chờ một trường vô hướng, hoặc ngược lại. Còn lựa chọn thứ tư là cái đáng bác bỏ to tiếng nhất: Prisma KHÔNG có nạp lười. Một quan hệ chưa include là <code>undefined</code> trơn, và đọc nó thì chết ngay thay vì âm thầm bắn một truy vấn mỗi vòng lặp — đó chính là lý do ở đây khó lỡ tay viết ra N+1 hơn so với một ORM dùng proxy.',
          ),
        }),

        mcq({
          prompt: B(
            'An application runs on Supabase. <code>DATABASE_URL</code> points at the pooler on port 6543, and <code>npx prisma migrate deploy</code> in CI fails while the application itself works fine. Which datasource setting fixes it, and what does it do?',
            'Một ứng dụng chạy trên Supabase. <code>DATABASE_URL</code> trỏ vào pooler ở cổng 6543, và <code>npx prisma migrate deploy</code> trong CI thì hỏng trong khi bản thân ứng dụng vẫn chạy tốt. Thiết lập nào trong <code>datasource</code> sửa được, và nó làm gì?',
          ),
          options: [
            B(
              '<code>shadowDatabaseUrl</code> — a disposable database where <code>migrate deploy</code> replays every migration; the pooler cannot host one, so pointing it elsewhere fixes CI',
              '<code>shadowDatabaseUrl</code> — một cơ sở dữ liệu nháp để <code>migrate deploy</code> phát lại mọi migration; pooler không chứa nổi nó nên trỏ sang chỗ khác là CI chạy thông',
            ),
            B(
              '<code>relationMode = &quot;prisma&quot;</code> — emulated relations drop the DDL statements that a transaction pooler blocks',
              '<code>relationMode = &quot;prisma&quot;</code> — quan hệ mô phỏng bỏ bớt phần DDL mà pooler giao dịch từ chối chạy',
            ),
            B(
              '<code>directUrl</code> — an un-pooled connection used by the CLI instead of <code>url</code>, since migrations need session-level features that transaction pooling breaks',
              '<code>directUrl</code> — một kết nối trực tiếp không qua pool để CLI dùng thay cho <code>url</code>, vì migration cần tính năng mức phiên mà pooler giao dịch không hỗ trợ',
            ),
            B(
              '<code>engineType = &quot;binary&quot;</code> — running the query engine as a separate OS process lets it open a dedicated session and bypass the connection pooler automatically',
              '<code>engineType = &quot;binary&quot;</code> — chạy engine truy vấn như tiến trình hệ điều hành riêng giúp nó tự mở một phiên độc lập và đi vòng qua pooler hoàn toàn',
            ),
          ],
          correct: 2,
          explanation: EX(
            'A pooler in transaction mode hands you a different backend connection per statement, which is fine for ordinary queries and fatal for DDL, advisory locks and anything else that assumes a session. <code>directUrl</code> exists exactly for this: the CLI (<code>migrate</code>, <code>db pull</code>, <code>studio</code>) uses it, your application keeps using <code>url</code> and keeps the pooling it needs — which on serverless is the whole point. <code>shadowDatabaseUrl</code> is a different job (<code>migrate dev</code> needs a scratch database to diff against, and <code>migrate deploy</code> never uses one), and neither of the last two options has anything to do with the pooler.',
            'Một pooler chạy chế độ giao dịch đưa cho bạn một kết nối nền khác nhau ở mỗi câu lệnh — ổn với truy vấn thường và chí tử với DDL, advisory lock và mọi thứ giả định có một phiên. <code>directUrl</code> sinh ra đúng cho việc này: CLI (<code>migrate</code>, <code>db pull</code>, <code>studio</code>) dùng nó, còn ứng dụng của bạn vẫn dùng <code>url</code> và vẫn giữ được pool nó cần — thứ mà trên serverless mới là toàn bộ lý do tồn tại. <code>shadowDatabaseUrl</code> là việc khác (<code>migrate dev</code> cần một cơ sở dữ liệu nháp để so, còn <code>migrate deploy</code> không bao giờ dùng tới), và hai lựa chọn cuối chẳng liên quan gì tới pooler.',
          ),
        }),

        mcq({
          prompt: B(
            'A team moves to a database that forbids foreign keys and sets <code>relationMode = &quot;prisma&quot;</code>. Which consequence is easiest to overlook?',
            'Một nhóm chuyển sang cơ sở dữ liệu cấm khoá ngoại và đặt <code>relationMode = &quot;prisma&quot;</code>. Hậu quả nào dễ bị bỏ sót nhất?',
          ),
          options: [
            B(
              'Without foreign keys, the database creates no automatic index on the referencing side, so missing an explicit <code>@@index</code> turns joins and emulated cascades into sequential scans',
              'Không có khoá ngoại, cơ sở dữ liệu không tự tạo chỉ mục ở phía tham chiếu, nên thiếu <code>@@index</code> tường minh sẽ biến phép nối và cascade mô phỏng thành quét tuần tự',
            ),
            B(
              '<code>onDelete: Cascade</code> stops validating in the schema, so every relation must drop referential actions and delete child rows manually before <code>prisma generate</code> succeeds',
              '<code>onDelete: Cascade</code> hết hợp lệ trong lược đồ, nên mọi quan hệ phải bỏ hết hành vi tham chiếu và tự xoá hàng con bằng tay thì <code>prisma generate</code> mới chạy được',
            ),
            B(
              'The generated client roughly doubles in size because Prisma emits two separate runtime code paths per relation: one for native foreign keys and one for emulated checks',
              'Client sinh ra phình gấp đôi vì Prisma phát ra hai nhánh mã chạy riêng cho mỗi quan hệ: một nhánh dùng khoá ngoại thật và một nhánh chạy phép kiểm mô phỏng',
            ),
            B(
              'Nested writes lose transaction wrapping completely, so every level of a nested <code>create</code> or <code>update</code> commits immediately on its own even if a deeper child fails',
              'Các phép ghi lồng nhau mất hẳn lớp bọc giao dịch, nên mỗi tầng trong lời gọi <code>create</code> hay <code>update</code> lồng tự commit riêng dù một hàng con sâu hơn bị lỗi',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Emulation has three costs and only two of them are obvious. Correctness: anything writing outside Prisma — a psql session, an admin tool, a Python job — can create orphans freely and nothing notices. Speed: a write that touches a relation gains a read first. The one people miss is indexing. With real constraints the database at least gives you a unique index on the referenced side and PostgreSQL will not let you drop it; with emulation there is no constraint, so nothing is created on your behalf and the emulated cascade delete has to find children by scanning. <code>onDelete</code> keeps compiling — the query engine simply performs the action itself with extra statements instead of handing it to the database.',
            'Mô phỏng có ba cái giá và chỉ hai cái là hiển nhiên. Tính đúng đắn: mọi thứ ghi vào ngoài Prisma — một phiên psql, một công cụ quản trị, một job Python — đều tha hồ tạo hàng mồ côi và chẳng gì nhận ra. Tốc độ: mỗi phép ghi đụng tới quan hệ đều mọc thêm một phép đọc đứng trước. Cái người ta hay sót là chỉ mục. Có ràng buộc thật thì cơ sở dữ liệu ít nhất cũng cho bạn một chỉ mục duy nhất ở phía được tham chiếu và PostgreSQL không cho bạn xoá nó; mô phỏng thì không có ràng buộc nào, nên chẳng ai tạo giúp bạn cái gì và phần xoá dây chuyền mô phỏng phải đi quét mới tìm ra con. <code>onDelete</code> vẫn biên dịch bình thường — engine truy vấn chỉ đơn giản tự thực hiện hành vi đó bằng thêm vài câu lệnh thay vì giao cho cơ sở dữ liệu.',
          ),
        }),

        mcq({
          prompt: B(
            'You inherit a ten-year-old MySQL database and run <code>npx prisma db pull</code>. It succeeds and writes 61 models. Which two things will introspection NOT have captured? (choose TWO)',
            'Bạn tiếp quản một cơ sở dữ liệu MySQL mười năm tuổi và chạy <code>npx prisma db pull</code>. Nó chạy xong và viết ra 61 model. Hai thứ nào phép nội soi sẽ KHÔNG bắt được? (chọn HAI)',
          ),
          options: [
            B(
              'Relations that were never backed by a foreign key constraint — they introspect as plain scalar columns, and you must wire up <code>@relation</code> yourself',
              'Quan hệ chưa từng có ràng buộc khoá ngoại — phép nội soi chỉ thấy các cột vô hướng độc lập, và bạn phải tự khai báo lại <code>@relation</code>',
            ),
            B(
              'Triggers, check constraints, row-level security policies, and stored procedures — they keep running in the database while remaining invisible to Prisma',
              'Trigger, ràng buộc CHECK, chính sách bảo mật mức hàng và thủ tục lưu sẵn — chúng vẫn chạy trong cơ sở dữ liệu nhưng hoàn toàn vô hình với Prisma',
            ),
            B(
              'Composite primary keys spanning multiple columns, which Prisma\'s schema language cannot express and therefore comments out as models marked <code>@@ignore</code>',
              'Khoá chính phức hợp trải trên nhiều cột — ngôn ngữ lược đồ của Prisma không biểu diễn được nên tự động đánh dấu cả model là <code>@@ignore</code>',
            ),
            B(
              'Column default values, which are stripped on the first pull because introspection cannot distinguish database-level defaults from application defaults',
              'Giá trị mặc định của cột, vốn luôn bị xoá trắng ở lần pull đầu vì bộ nội soi không phân biệt được mặc định của cơ sở dữ liệu với mặc định của ứng dụng',
            ),
          ],
          correct: [0, 1],
          explanation: EX(
            'Introspection reads only what the database ENCODES as structure. A foreign key constraint is structure, so the relation appears; a convention that "<code>user_id</code> means users.id" is not, so it does not — and legacy MySQL is full of the second kind. Everything procedural — triggers, checks, RLS, functions, partial and expression indexes — is invisible to the model even though it is very much alive in the database, which matters most on the day a migration rewrites a table and takes those objects with it. Composite keys are expressible (<code>@@id([a, b])</code>) and column defaults are read correctly; the model marked <code>@@ignore</code> is the one with no primary key at all, since Prisma Client cannot address a row it cannot identify.',
            'Nội soi chỉ đọc được thứ mà cơ sở dữ liệu MÃ HOÁ thành cấu trúc. Ràng buộc khoá ngoại là cấu trúc nên quan hệ hiện ra; còn quy ước "<code>user_id</code> nghĩa là users.id" thì không, nên nó không hiện — và MySQL đời cũ đầy loại thứ hai. Mọi thứ mang tính thủ tục — trigger, CHECK, RLS, hàm, chỉ mục một phần và chỉ mục biểu thức — đều vô hình với model dù chúng sống rất khoẻ trong cơ sở dữ liệu, và điều đó quan trọng nhất vào cái ngày một migration viết lại bảng và cuốn theo luôn những đối tượng ấy. Khoá phức hợp thì diễn đạt được (<code>@@id([a, b])</code>) và giá trị mặc định của cột thì đọc đúng; model bị đánh dấu <code>@@ignore</code> là model KHÔNG có khoá chính nào cả, vì Prisma Client không địa chỉ hoá được một hàng nó không định danh nổi.',
          ),
        }),

        // ── Chương 2 — Ngôn ngữ lược đồ ─────────────────────────────────
        mcq({
          prompt: B(
            'A column is <code>amount Decimal @db.Decimal(12, 2)</code> holding <code>0.10</code>. This was run on Prisma 6.19.3 and the output is copied verbatim:' + code(
              'const row = await prisma.quirk.findUniqueOrThrow({ where: { id: 1 } });\n' +
              "console.log(JSON.stringify({ a: row.amount }));\n" +
              'console.log(row.amount + 1);\n' +
              'console.log(row.amount.plus(1).toFixed(2));',
            ) + code(
              '{"a":"0.1"}\n' +
              '0.11\n' +
              '1.10',
            ) + 'Which explanation matches that output?',
            'Một cột là <code>amount Decimal @db.Decimal(12, 2)</code> đang giữ <code>0.10</code>. Đoạn sau chạy trên Prisma 6.19.3 và kết quả được chép nguyên văn:' + code(
              'const row = await prisma.quirk.findUniqueOrThrow({ where: { id: 1 } });\n' +
              "console.log(JSON.stringify({ a: row.amount }));\n" +
              'console.log(row.amount + 1);\n' +
              'console.log(row.amount.plus(1).toFixed(2));',
            ) + code(
              '{"a":"0.1"}\n' +
              '0.11\n' +
              '1.10',
            ) + 'Lời giải thích nào khớp với kết quả đó?',
          ),
          options: [
            B(
              'The column came back as a plain JavaScript <code>number</code>, so <code>JSON.stringify</code> quoted it to preserve exact base-10 digits while <code>+ 1</code> hit binary floating-point rounding',
              'Giá trị trở về là <code>number</code> thuần của JavaScript, nên <code>JSON.stringify</code> đặt nó trong ngoặc kép để giữ chính xác chữ số thập phân còn <code>+ 1</code> dính sai số dấu phẩy động',
            ),
            B(
              'Prisma serialises every <code>Decimal</code> as its internal object <code>{"s":1,"e":-1,"d":[1]}</code>; a JSON string appeared above only because <code>@db.Decimal(12, 2)</code> forces string output',
              'Prisma tuần tự hoá mọi <code>Decimal</code> thành object nội bộ <code>{"s":1,"e":-1,"d":[1]}</code>; chuỗi JSON ở trên chỉ xuất hiện vì <code>@db.Decimal(12, 2)</code> ép xuất dạng chuỗi',
            ),
            B(
              'The <code>0.11</code> on line two is exact base-10 arithmetic — <code>Prisma.Decimal</code> overloads JavaScript\'s <code>+</code> operator, and <code>.plus()</code> is only an alias kept for chaining',
              '<code>0.11</code> ở dòng thứ hai là phép tính thập phân chính xác — <code>Prisma.Decimal</code> nạp chồng toán tử <code>+</code> của JavaScript, còn <code>.plus()</code> chỉ là bí danh giữ lại để nối chuỗi lệnh',
            ),
            B(
              '<code>Prisma.Decimal</code> defines <code>toJSON</code>, so it serialises as a JSON string instead of its internals; the trap is line two, where <code>+</code> concatenates strings on an object',
              '<code>Prisma.Decimal</code> có sẵn <code>toJSON</code> nên tuần tự hoá thành chuỗi JSON thay vì phần ruột; cái bẫy nằm ở dòng hai, nơi <code>+</code> nối chuỗi vì giá trị là object chứ không phải số',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Measured on 6.19.3, for a <code>Decimal</code> read from PostgreSQL and for one built by hand: <code>JSON.stringify</code> gives a quoted string (<code>"0.1"</code>, because <code>decimal.js</code> drops trailing fractional zeros). That is good news — a client receives <code>"0.1"</code> and not a bag of internals — but it also means the value is a STRING on the wire, so a frontend doing arithmetic on it needs its own conversion. The line that actually costs money is <code>row.amount + 1</code>: JavaScript has no operator overloading, so <code>+</code> falls back to string concatenation and you get <code>"0.11"</code>, which looks like a plausible price. Use <code>.plus()</code>, <code>.times()</code>, <code>.toFixed(2)</code>, and <code>.toNumber()</code> only where you accept the precision loss. <code>BigInt</code> behaves differently again: <code>JSON.stringify</code> throws outright rather than serialising wrongly.',
            'Đo trên 6.19.3, với cả <code>Decimal</code> đọc từ PostgreSQL lẫn <code>Decimal</code> tự dựng: <code>JSON.stringify</code> cho ra một chuỗi có ngoặc kép (<code>"0.1"</code>, vì <code>decimal.js</code> bỏ số 0 cuối phần thập phân). Đó là tin tốt — client nhận được <code>"0.1"</code> chứ không phải một mớ ruột gan — nhưng cũng có nghĩa giá trị đi trên dây là một CHUỖI, nên frontend nào tính toán trên nó thì phải tự chuyển đổi. Dòng thật sự tốn tiền là <code>row.amount + 1</code>: JavaScript không có nạp chồng toán tử, nên <code>+</code> rơi về nối chuỗi và bạn nhận <code>"0.11"</code> — trông y như một cái giá hợp lý. Hãy dùng <code>.plus()</code>, <code>.times()</code>, <code>.toFixed(2)</code>, và chỉ dùng <code>.toNumber()</code> ở chỗ bạn chấp nhận mất độ chính xác. <code>BigInt</code> lại cư xử khác nữa: <code>JSON.stringify</code> ném lỗi thẳng chứ không tuần tự hoá sai.',
          ),
        }),

        mcq({
          prompt: B(
            'A model declares <code>tags String[]</code> with no <code>@default</code>. On Prisma 6.19.3 the generated DDL, a row inserted by <code>prisma.quirk.create({ data: {} })</code>, and a row inserted by plain SQL were all inspected:' + code(
              '-- migrate diff\n' +
              '"tags" TEXT[],\n\n' +
              '-- \\d "Quirk"  ->  tags | text[] | nullable | (no default)\n\n' +
              'SELECT id, tags IS NULL AS tags_null FROM "Quirk";\n' +
              ' id | tags_null\n' +
              '----+-----------\n' +
              '  1 | t\n' +
              ' 99 | t',
            ) + 'and yet <code>prisma.quirk.findUnique(...)</code> returns <code>{ id: 99, tags: [] }</code>. What is going on?',
            'Một model khai <code>tags String[]</code> không kèm <code>@default</code>. Trên Prisma 6.19.3, DDL sinh ra, một hàng do <code>prisma.quirk.create({ data: {} })</code> chèn và một hàng do SQL trần chèn đều được soi:' + code(
              '-- migrate diff\n' +
              '"tags" TEXT[],\n\n' +
              '-- \\d "Quirk"  ->  tags | text[] | nullable | (không có default)\n\n' +
              'SELECT id, tags IS NULL AS tags_null FROM "Quirk";\n' +
              ' id | tags_null\n' +
              '----+-----------\n' +
              '  1 | t\n' +
              ' 99 | t',
            ) + 'vậy mà <code>prisma.quirk.findUnique(...)</code> lại trả về <code>{ id: 99, tags: [] }</code>. Chuyện gì đang xảy ra?',
          ),
          options: [
            B(
              'The <code>IS NULL</code> output is misleading: PostgreSQL treats an empty <code>{}</code> array as equal to <code>NULL</code> in boolean predicates, so both rows actually store <code>{}</code>',
              'Kết quả <code>IS NULL</code> gây hiểu nhầm: PostgreSQL coi mảng rỗng <code>{}</code> tương đương <code>NULL</code> trong phép kiểm boolean, nên cả hai hàng thật ra đều đang lưu <code>{}</code>',
            ),
            B(
              'A list field is never nullable in Prisma, so <code>create({ data: {} })</code> wrote <code>{}</code> and the <code>t</code> rows above reflect PostgreSQL\'s display of an uninitialised array header',
              'Trường danh sách trong Prisma không bao giờ cho phép NULL, nên <code>create({ data: {} })</code> đã ghi <code>{}</code> và các dòng <code>t</code> ở trên chỉ là cách PostgreSQL hiện mảng chưa cấp phát',
            ),
            B(
              'The column is really <code>NULL</code> and Prisma maps it to <code>[]</code> on read — add <code>@default([])</code> so non-Prisma readers also see <code>{}</code>',
              'Cột thật sự đang là <code>NULL</code> và Prisma đổi nó thành <code>[]</code> lúc đọc — hãy thêm <code>@default([])</code> để mọi trình đọc ngoài Prisma cũng thấy <code>{}</code>',
            ),
            B(
              'Prisma Client caches array values per model in memory and returned the empty <code>[]</code> it previously wrote during <code>create({ data: {} })</code> earlier in the same Node process',
              'Prisma Client lưu đệm giá trị mảng theo từng model trong bộ nhớ rồi trả về mảng rỗng <code>[]</code> nó đã ghi ở lệnh <code>create({ data: {} })</code> trước đó trong cùng tiến trình Node',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Measured, and it surprises most people: without <code>@default([])</code> the column is nullable with no default, and <code>create({ data: {} })</code> does not even mention it in the <code>INSERT</code>, so the row lands with SQL <code>NULL</code>. Prisma hides that on the way back out, which is why nobody notices from JavaScript. Everyone else notices: <code>array_length(tags, 1)</code> is <code>NULL</code>, <code>cardinality(tags)</code> is <code>NULL</code>, <code>unnest</code> produces no rows, a report counting non-empty tag lists gets a different answer than the app, and <code>tags @&gt; ARRAY[\'x\']</code> is <code>NULL</code> rather than false. Declare <code>@default([])</code> and the DDL becomes <code>DEFAULT ARRAY[]::text[]</code> so every writer, Prisma or not, produces the same shape.',
            'Đo thật, và nó ngược với điều nhiều người tin: không có <code>@default([])</code> thì cột cho phép NULL và không có default, còn <code>create({ data: {} })</code> thậm chí không nhắc tới nó trong câu <code>INSERT</code>, nên hàng nằm lại với SQL <code>NULL</code>. Prisma giấu chuyện đó lúc đọc ra, nên nhìn từ JavaScript không ai thấy. Mọi người khác thì thấy: <code>array_length(tags, 1)</code> ra <code>NULL</code>, <code>cardinality(tags)</code> ra <code>NULL</code>, <code>unnest</code> không sinh hàng nào, một báo cáo đếm số danh sách thẻ khác rỗng cho ra con số khác với ứng dụng, và <code>tags @&gt; ARRAY[\'x\']</code> trả <code>NULL</code> chứ không phải false. Khai <code>@default([])</code> thì DDL thành <code>DEFAULT ARRAY[]::text[]</code>, và mọi người ghi — Prisma hay không — đều cho ra cùng một hình dạng.',
          ),
        }),

        mcq({
          prompt: B(
            'Two versions of the same model were written, and the query below compiles against exactly one of them:' + code(
              'model A { …  @@unique([subjectId, recipientId], name: "uk_share") }\n' +
              'model B { …  @@unique([subjectId, recipientId], map: "uk_share")  }',
            ) + code(
              'where: { subjectId_recipientId: { subjectId: 3, recipientId: 9 } }',
            ) + 'Which model does it compile against, and what did the other argument change?',
            'Hai phiên bản của cùng một model được viết ra, và truy vấn dưới đây biên dịch được với đúng một trong hai:' + code(
              'model A { …  @@unique([subjectId, recipientId], name: "uk_share") }\n' +
              'model B { …  @@unique([subjectId, recipientId], map: "uk_share")  }',
            ) + code(
              'where: { subjectId_recipientId: { subjectId: 3, recipientId: 9 } }',
            ) + 'Nó biên dịch với model nào, và tham số còn lại đã đổi cái gì?',
          ),
          options: [
            B(
              'Model A — <code>name:</code> is metadata for schema documentation only and never affects client types, whereas <code>map:</code> renames both the SQL constraint and the generated query key',
              'Model A — <code>name:</code> chỉ là siêu dữ liệu tài liệu và không đụng tới kiểu sinh ra, trong khi <code>map:</code> đổi tên cả ràng buộc SQL lẫn khoá truy vấn trong client',
            ),
            B(
              'Both models — compound unique query keys are always concatenated from the field names, and <code>name:</code> vs. <code>map:</code> only controls whether the label appears in <code>\\d</code>',
              'Cả hai model — khoá truy vấn unique phức hợp luôn ghép từ tên các trường, còn <code>name:</code> hay <code>map:</code> chỉ quyết định nhãn ràng buộc có hiện trong <code>\\d</code> hay không',
            ),
            B(
              'Neither model — a compound unique must be queried with <code>where: { AND: [{ subjectId: 3 }, { recipientId: 9 }] }</code>, because both <code>name:</code> and <code>map:</code> are database-only',
              'Không model nào — unique phức hợp bắt buộc truy vấn bằng <code>where: { AND: [{ subjectId: 3 }, { recipientId: 9 }] }</code>, vì cả <code>name:</code> lẫn <code>map:</code> chỉ có tác dụng dưới cơ sở dữ liệu',
            ),
            B(
              'Model B — <code>map:</code> only renames the DB constraint and keeps <code>subjectId_recipientId</code>, whereas <code>name:</code> replaces the client key with <code>uk_share</code>',
              'Model B — <code>map:</code> chỉ đổi tên ràng buộc dưới DB và giữ nguyên <code>subjectId_recipientId</code>, còn <code>name:</code> thay hẳn khoá client thành <code>uk_share</code>',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Two arguments, two jobs, and mixing them up produces a TypeScript error that reads like nonsense — the field names are right there in your object, and the compiler insists the property does not exist on the input type. <code>name:</code> renames the KEY you query by. <code>map:</code> renames the CONSTRAINT in the database, which is what you want when adopting a schema with house naming conventions or when the generated name would pass PostgreSQL\'s 63-character identifier limit. This exact mistake is in the CuongThai repository\'s known-error log for 2026-06-29, on the <code>NoteSubjectShare</code> model. The same distinction applies to <code>@relation</code>: <code>name:</code> disambiguates two relations between the same pair of models, <code>map:</code> names the foreign key constraint.',
            'Hai tham số, hai nhiệm vụ, và lẫn lộn chúng đẻ ra một lỗi TypeScript đọc lên như vô nghĩa — tên các trường sờ sờ trong object của bạn, còn trình biên dịch cứ khăng khăng thuộc tính đó không tồn tại trong kiểu input. <code>name:</code> đổi KHOÁ mà bạn dùng để truy vấn. <code>map:</code> đổi tên RÀNG BUỘC dưới cơ sở dữ liệu — thứ bạn cần khi tiếp quản một lược đồ có quy ước đặt tên riêng, hoặc khi tên sinh ra sẽ vượt giới hạn 63 ký tự cho định danh của PostgreSQL. Đúng cái lỗi này nằm trong nhật ký lỗi đã biết của kho CuongThai ngày 29/06/2026, ở model <code>NoteSubjectShare</code>. Cùng một sự phân biệt ấy áp cho <code>@relation</code>: <code>name:</code> phân định hai quan hệ giữa cùng một cặp model, còn <code>map:</code> đặt tên cho ràng buộc khoá ngoại.',
          ),
        }),

        mcq({
          prompt: B(
            'A <code>title</code> column is <code>TEXT</code> and holds rows up to 240 characters. Someone decides 20 is enough and writes <code>title String @db.VarChar(20)</code>. What happens, and what was the reasoning error?',
            'Cột <code>title</code> đang là <code>TEXT</code> và chứa những hàng dài tới 240 ký tự. Ai đó quyết định 20 là đủ và viết <code>title String @db.VarChar(20)</code>. Chuyện gì xảy ra, và sai lầm trong lập luận là gì?',
          ),
          options: [
            B(
              'PostgreSQL silently truncates values longer than 20 characters and the migration succeeds, which is why narrowing a populated column always requires a backup beforehand',
              'PostgreSQL tự cắt cụt âm thầm mọi giá trị dài quá 20 ký tự và migration chạy trót lọt, nên thu hẹp một cột đã có dữ liệu bao giờ cũng phải sao lưu trước',
            ),
            B(
              'The migration succeeds immediately because <code>@db.VarChar</code> only narrows the generated TypeScript type; the SQL column stays <code>TEXT</code> and Prisma checks length on writes',
              'Migration thành công ngay vì <code>@db.VarChar</code> chỉ thu hẹp kiểu TypeScript sinh ra; cột SQL vẫn giữ nguyên là <code>TEXT</code> và Prisma tự kiểm độ dài lúc ghi',
            ),
            B(
              'PostgreSQL rejects it with <code>22001 value too long</code>, leaving rows intact — and in PostgreSQL <code>VARCHAR(n)</code> is a length constraint, not faster or smaller than <code>TEXT</code>',
              'PostgreSQL từ chối với lỗi <code>22001 value too long</code> và giữ nguyên dữ liệu — và trong PostgreSQL, <code>VARCHAR(n)</code> chỉ là ràng buộc độ dài, không nhanh hay gọn hơn <code>TEXT</code>',
            ),
            B(
              'It succeeds and shrinks the table, because <code>VARCHAR(20)</code> packs 20 inline bytes while <code>TEXT</code> moves rows to TOAST',
              'Nó thành công và thu nhỏ bảng, vì <code>VARCHAR(20)</code> xếp gọn 20 byte tại chỗ còn <code>TEXT</code> luôn đẩy sang bảng TOAST',
            ),
          ],
          correct: 2,
          explanation: EX(
            'This is Prisma behaving well: it warns before generating the migration, and if you proceed the database refuses rather than truncating, so the migration fails and no data is lost. Widening is always safe and instant; narrowing needs a plan — <code>SELECT max(length(title)) FROM posts</code> first, decide what happens to the rows that do not fit, and write those steps into the migration by hand before applying it. The deeper point is the motive: people add <code>@db.VarChar(n)</code> hoping for speed, and in PostgreSQL there is none to gain. Add it when the limit is a real business rule you want the database to enforce, and remember that the limit itself now needs a migration to change.',
            'Đây là Prisma cư xử tử tế: nó cảnh báo trước khi sinh migration, và nếu bạn vẫn tiến tới thì cơ sở dữ liệu từ chối chứ không cắt cụt, nên migration hỏng và không mất dữ liệu nào. Nới rộng thì luôn an toàn và tức thì; thu hẹp thì cần một kế hoạch — chạy <code>SELECT max(length(title)) FROM posts</code> trước, quyết xem những hàng không vừa sẽ ra sao, rồi viết các bước ấy vào migration bằng tay trước khi áp. Điểm sâu hơn nằm ở động cơ: người ta thêm <code>@db.VarChar(n)</code> để mong nhanh hơn, mà trong PostgreSQL thì chẳng nhanh hơn tí nào. Chỉ thêm nó khi giới hạn ấy là một luật nghiệp vụ thật mà bạn muốn cơ sở dữ liệu ép, và nhớ rằng bản thân cái giới hạn từ nay muốn đổi lại phải có một migration.',
          ),
        }),

        mcq({
          prompt: B(
            'One <code>Date</code> was written to two columns — a plain <code>DateTime</code> and a <code>DateTime @db.Timestamptz(3)</code> — then read back in two psql sessions:' + code(
              "const t = new Date('2026-08-23T10:00:00+07:00');   -- 03:00 UTC\n\n" +
              "SET TIME ZONE 'UTC';           noTz -> 2026-08-23 03:00:00     withTz -> 2026-08-23 03:00:00+00\n" +
              "SET TIME ZONE 'Asia/Bangkok';  noTz -> 2026-08-23 03:00:00     withTz -> 2026-08-23 10:00:00+07",
            ) + 'What does that prove, and when does the plain column actually hurt?',
            'Một <code>Date</code> được ghi vào hai cột — một <code>DateTime</code> trần và một <code>DateTime @db.Timestamptz(3)</code> — rồi đọc lại trong hai phiên psql:' + code(
              "const t = new Date('2026-08-23T10:00:00+07:00');   -- 03:00 UTC\n\n" +
              "SET TIME ZONE 'UTC';           noTz -> 2026-08-23 03:00:00     withTz -> 2026-08-23 03:00:00+00\n" +
              "SET TIME ZONE 'Asia/Bangkok';  noTz -> 2026-08-23 03:00:00     withTz -> 2026-08-23 10:00:00+07",
            ) + 'Điều đó chứng minh gì, và cột trần thật sự gây hại lúc nào?',
          ),
          options: [
            B(
              'The plain column permanently corrupted the instant, so Prisma reads back a shifted timestamp in JavaScript and every round trip through the ORM is already off by seven hours',
              'Cột trần đã làm sai lệch vĩnh viễn thời điểm gốc, nên Prisma đọc ngược ra một mốc giờ khác trong JavaScript và mọi lượt đi về qua ORM đều đã lệch sẵn bảy tiếng',
            ),
            B(
              'The plain column stores a zoneless wall-clock reading; Prisma round-trips it in UTC fine, so bugs surface only when psql, BI tools, or raw SQL read it in another zone',
              'Cột trần chỉ lưu giờ đồng hồ không múi giờ; đi qua Prisma theo UTC vẫn đúng, nên lỗi chỉ nổ khi psql, công cụ BI hay SQL thô đọc nó ở múi giờ khác',
            ),
            B(
              '<code>TIMESTAMPTZ</code> persists the original <code>+07</code> timezone offset beside the value so Bangkok renders it, whereas the plain column has nowhere to store that offset',
              '<code>TIMESTAMPTZ</code> lưu kèm độ lệch múi giờ <code>+07</code> gốc bên cạnh giá trị để phiên Bangkok hiển thị lại được, còn cột trần thì không có chỗ nào cất độ lệch đó',
            ),
            B(
              'Nothing functional: both columns store the exact same UTC instant internally, and the output difference is purely a psql formatting quirk with no effect on queries or reports',
              'Chẳng có khác biệt chức năng nào: cả hai cột đều lưu cùng một thời điểm UTC bên trong, còn kết quả in ra khác nhau chỉ là mẹo định dạng của psql, không ảnh hưởng truy vấn',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Read <code>noTz</code> twice: it prints <code>03:00</code> in both sessions, because it is a pair of numbers with no idea what zone they belong to. <code>withTz</code> prints the correct local rendering of the same instant in each session, because PostgreSQL knows. Note what <code>TIMESTAMPTZ</code> does NOT do — it does not store an offset; it normalises to UTC and renders in the session zone, which is why the third option is wrong even though it sounds right. Through Prisma alone the plain column behaves, and that is exactly what makes it dangerous: the bug is dormant until the first report, the first analytics job or the first hand-written migration, and by then the data is years deep. Use <code>@db.Timestamptz(3)</code> for anything that is a moment, <code>@db.Date</code> for a calendar date, and reserve the plain form for a genuine wall-clock time like "the shop opens at 09:00".',
            'Đọc <code>noTz</code> hai lần: nó in <code>03:00</code> ở cả hai phiên, vì nó là một cặp con số chẳng biết mình thuộc múi giờ nào. <code>withTz</code> in ra đúng cách hiển thị địa phương của cùng một thời điểm ở mỗi phiên, vì PostgreSQL biết. Để ý thứ <code>TIMESTAMPTZ</code> KHÔNG làm — nó không lưu độ lệch; nó chuẩn hoá về UTC rồi hiển thị theo múi giờ của phiên, và đó là lý do lựa chọn thứ ba sai dù nghe rất xuôi tai. Chỉ đi qua Prisma thì cột trần vẫn ngoan, và chính điều đó làm nó nguy hiểm: lỗi nằm im cho tới bản báo cáo đầu tiên, job phân tích đầu tiên hay migration viết tay đầu tiên, mà tới lúc ấy dữ liệu đã dày mấy năm. Dùng <code>@db.Timestamptz(3)</code> cho mọi thứ là một thời điểm, <code>@db.Date</code> cho một ngày lịch, và để dành dạng trần cho một giờ đồng hồ treo tường thật sự như "cửa hàng mở lúc 09:00".',
          ),
        }),

        mcq({
          prompt: B(
            'An enum value must be renamed from <code>DA_GIAO</code> to <code>HOAN_TAT</code> during a zero-downtime rolling deploy, while old and new app instances run side by side and production rows still hold <code>DA_GIAO</code>. Renaming it in the schema and running <code>migrate dev</code> produced this:' + code(
              'BEGIN;\n' +
              'CREATE TYPE "OrderStatus_new" AS ENUM (\'MOI\', \'DANG_XU_LY\', \'HOAN_TAT\', \'DA_HUY\');\n' +
              'ALTER TABLE "Order" ALTER COLUMN "trangThai" DROP DEFAULT;\n' +
              'ALTER TABLE "Order" ALTER COLUMN "trangThai" TYPE "OrderStatus_new"\n' +
              '  USING ("trangThai"::text::"OrderStatus_new");\n' +
              'ALTER TYPE "OrderStatus" RENAME TO "OrderStatus_old";\n' +
              'ALTER TYPE "OrderStatus_new" RENAME TO "OrderStatus";\n' +
              'DROP TYPE "OrderStatus_old";\n' +
              'COMMIT;',
            ) + 'What is the safe way to ship this?',
            'Cần đổi tên một giá trị enum từ <code>DA_GIAO</code> sang <code>HOAN_TAT</code> trong một đợt phát hành cuốn chiếu không gián đoạn, khi mã cũ và mới chạy song song còn các hàng trên production vẫn đang giữ <code>DA_GIAO</code>. Đổi tên trong lược đồ rồi chạy <code>migrate dev</code> cho ra thế này:' + code(
              'BEGIN;\n' +
              'CREATE TYPE "OrderStatus_new" AS ENUM (\'MOI\', \'DANG_XU_LY\', \'HOAN_TAT\', \'DA_HUY\');\n' +
              'ALTER TABLE "Order" ALTER COLUMN "trangThai" DROP DEFAULT;\n' +
              'ALTER TABLE "Order" ALTER COLUMN "trangThai" TYPE "OrderStatus_new"\n' +
              '  USING ("trangThai"::text::"OrderStatus_new");\n' +
              'ALTER TYPE "OrderStatus" RENAME TO "OrderStatus_old";\n' +
              'ALTER TYPE "OrderStatus_new" RENAME TO "OrderStatus";\n' +
              'DROP TYPE "OrderStatus_old";\n' +
              'COMMIT;',
            ) + 'Cách phát hành an toàn là gì?',
          ),
          options: [
            B(
              'Ship it off-peak: the <code>USING</code> cast rewrites <code>DA_GIAO</code> to <code>HOAN_TAT</code>, leaving only the table lock as a risk',
              'Phát hành ngoài giờ cao điểm: phép ép <code>USING</code> tự đổi <code>DA_GIAO</code> sang <code>HOAN_TAT</code>, chỉ rủi ro mỗi khoá bảng',
            ),
            B(
              'Expand then contract: add <code>HOAN_TAT</code> first, deploy code and backfill <code>DA_GIAO</code> rows, then drop <code>DA_GIAO</code> in a second migration — the cast fails on old rows',
              'Nở rồi co: thêm <code>HOAN_TAT</code> trước, phát hành mã và đổ lại các hàng <code>DA_GIAO</code>, rồi mới bỏ <code>DA_GIAO</code> ở migration thứ hai — vì phép ép trên chết ngay trên hàng cũ',
            ),
            B(
              'Replace the block with <code>ALTER TYPE "OrderStatus" RENAME VALUE \'DA_GIAO\' TO \'HOAN_TAT\'</code> — it renames atomically in place so old and new app instances keep running without errors',
              'Thay cả khối bằng <code>ALTER TYPE "OrderStatus" RENAME VALUE \'DA_GIAO\' TO \'HOAN_TAT\'</code> — nó đổi tên nguyên tử tại chỗ nên cả bản ứng dụng cũ và mới đều chạy song song không lỗi',
            ),
            B(
              'Run <code>prisma db push</code> against production instead, which updates the PostgreSQL enum in place and remaps existing rows by their ordinal index rather than by text label',
              'Chạy <code>prisma db push</code> lên production thay thế — nó cập nhật enum PostgreSQL tại chỗ và ánh xạ lại các hàng cũ theo chỉ số thứ tự thay vì theo nhãn chữ',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Read the <code>USING</code> clause: it casts the old value to <code>text</code> and then into the new type. A row holding <code>DA_GIAO</code> has no target in the new enum, so the cast raises <code>invalid input value for enum</code> and the whole transaction rolls back — on production, mid-deploy. Meanwhile, <code>ALTER TYPE "OrderStatus" RENAME VALUE \'DA_GIAO\' TO \'HOAN_TAT\'</code> is valid PostgreSQL SQL and avoids rewriting rows during a downtime window, but during a zero-downtime rolling deploy it immediately breaks every still-running old instance reading or writing <code>DA_GIAO</code>. Expand then contract is the general safe pattern: add <code>HOAN_TAT</code> (a cheap <code>ALTER TYPE … ADD VALUE</code>), deploy code and backfill existing rows while both values exist, then remove <code>DA_GIAO</code> in a second deploy. And never hand-copy a union the generator already produces, or a rename type-checks against itself and breaks production.',
            'Đọc kỹ mệnh đề <code>USING</code>: nó ép giá trị cũ sang <code>text</code> rồi sang kiểu mới. Một hàng còn giữ <code>DA_GIAO</code> thì chẳng có đích nào trong enum mới, nên phép ép ném <code>invalid input value for enum</code> và cả giao dịch cuộn lại — trên production, giữa lúc deploy. Trong khi đó, <code>ALTER TYPE "OrderStatus" RENAME VALUE \'DA_GIAO\' TO \'HOAN_TAT\'</code> là câu lệnh PostgreSQL hợp lệ và không phải viết lại bảng nếu chấp nhận dừng hệ thống, nhưng trong phát hành cuốn chiếu không gián đoạn nó làm hỏng ngay mọi thực thể mã cũ đang chạy song song còn đọc/ghi <code>DA_GIAO</code>. Nở-rồi-co là khuôn an toàn chung: thêm <code>HOAN_TAT</code> (một câu <code>ALTER TYPE … ADD VALUE</code> rất nhẹ), cập nhật mã và đổ lại dữ liệu khi cả hai giá trị cùng tồn tại, rồi mới gỡ <code>DA_GIAO</code> ở lần deploy thứ hai. Và đừng bao giờ chép tay một union mà bộ sinh mã đã tạo sẵn, không thì một lần đổi tên sẽ tự kiểm với chính nó rồi làm vỡ production.',
          ),
        }),

        mcq({
          prompt: B(
            'A model needs a pgvector column, which Prisma cannot model:' + code(
              'model Diadiem {\n' +
              '  id     Int         @id @default(autoincrement())\n' +
              '  name   String\n' +
              '  vector Unsupported("vector(1536)")\n' +
              '}',
            ) + 'What is the consequence of declaring that field as REQUIRED?',
            'Một model cần một cột pgvector, thứ Prisma không mô hình hoá được:' + code(
              'model Diadiem {\n' +
              '  id     Int         @id @default(autoincrement())\n' +
              '  name   String\n' +
              '  vector Unsupported("vector(1536)")\n' +
              '}',
            ) + 'Khai trường đó là BẮT BUỘC dẫn tới hậu quả gì?',
          ),
          options: [
            B(
              'Prisma maps it to an opaque <code>Bytes</code>-like property on the model, so <code>create()</code> still compiles and writes work as long as you encode the raw binary vector yourself',
              'Prisma ánh xạ nó thành một thuộc tính kiểu <code>Bytes</code> mù trên model, nên <code>create()</code> vẫn biên dịch và ghi được miễn là bạn tự mã hoá phần nhị phân của vector',
            ),
            B(
              '<code>prisma validate</code> rejects the schema — every <code>Unsupported</code> field must be optional or carry a <code>@default</code>',
              '<code>prisma validate</code> báo lỗi ngay — mọi trường <code>Unsupported</code> bắt buộc phải optional hoặc có <code>@default</code>',
            ),
            B(
              'The migration creates the column, but the field is omitted from Prisma Client, so <code>create()</code> cannot supply it — inserts must use <code>$executeRaw</code>',
              'Migration tạo đúng cột, nhưng trường đó vắng mặt trong Prisma Client nên <code>create()</code> không truyền giá trị được — buộc phải chèn bằng <code>$executeRaw</code>',
            ),
            B(
              'Nothing changes for <code>create()</code>: Prisma automatically fills any required <code>Unsupported</code> column with the PostgreSQL type\'s zero value, inserting an all-zero vector',
              'Không có gì đổi với <code>create()</code>: Prisma tự điền vào cột <code>Unsupported</code> bắt buộc bằng giá trị không của kiểu PostgreSQL, tức chèn sẵn một vector toàn số không',
            ),
          ],
          correct: 2,
          explanation: EX(
            '<code>Unsupported</code> tells the migration engine what SQL type to create and tells the client to look away. The column is fully usable by PostgreSQL and by raw SQL; it simply does not exist as a field. Combine that with <code>NOT NULL</code> and every <code>create()</code> is missing a required column, so the whole model can only be written through <code>$executeRaw</code>. Three ways out: make it optional, give it a database default with <code>@default(dbgenerated(…))</code>, or accept that inserts are raw. This is the honest boundary of the tool rather than a defect — PostGIS geometry, pgvector embeddings, <code>tsvector</code> full-text and range types all live here, and the CuongThai database uses exactly this pattern for its embeddings.',
            '<code>Unsupported</code> nói cho engine migration biết phải tạo kiểu SQL nào, và nói cho client biết hãy ngoảnh đi. Cột đó PostgreSQL và SQL thô dùng được đầy đủ; nó chỉ không tồn tại dưới dạng một trường. Ghép thêm <code>NOT NULL</code> vào là mọi lời gọi <code>create()</code> đều thiếu một cột bắt buộc, nên cả model chỉ ghi được qua <code>$executeRaw</code>. Ba đường ra: cho nó optional, cho nó một mặc định phía cơ sở dữ liệu bằng <code>@default(dbgenerated(…))</code>, hoặc chấp nhận rằng phép chèn là SQL thô. Đây là ranh giới thành thật của công cụ chứ không phải một khiếm khuyết — hình học PostGIS, vector nhúng pgvector, toàn văn <code>tsvector</code> và các kiểu khoảng đều nằm ở đây, và cơ sở dữ liệu CuongThai dùng đúng khuôn này cho phần vector nhúng của nó.',
          ),
        }),

        // ── Chương 3 — Quan hệ ──────────────────────────────────────────
        mcq({
          prompt: B(
            'Three ways to attach a new post to author 1 were each run once on Prisma 6.19.3 with query logging on, and the statements were counted:' + code(
              "A  prisma.post.create({ data: { slug, title, authorId: 1 } })\n" +
              "B  prisma.post.create({ data: { slug, title, author: { connect: { id: 1 } } } })\n" +
              "C  prisma.post.create({ data: { slug, title, author: { connect: { email: 'an@x.com' } } } })",
            ) + 'Which row matches the measurement?',
            'Ba cách gắn một bài viết mới vào tác giả số 1, mỗi cách chạy một lần trên Prisma 6.19.3 với log truy vấn bật, rồi đếm số câu lệnh:' + code(
              "A  prisma.post.create({ data: { slug, title, authorId: 1 } })\n" +
              "B  prisma.post.create({ data: { slug, title, author: { connect: { id: 1 } } } })\n" +
              "C  prisma.post.create({ data: { slug, title, author: { connect: { email: 'an@x.com' } } } })",
            ) + 'Dòng nào khớp với số đo?',
          ),
          options: [
            B(
              'Both A and B emit one bare <code>INSERT</code> because the primary key is already the foreign key value; only C needs a lookup query and therefore opens a transaction',
              'Cả A và B đều phát ra một <code>INSERT</code> trần vì khoá chính chính là giá trị khoá ngoại; chỉ C mới cần truy vấn tra cứu nên mới mở giao dịch',
            ),
            B(
              'All three emit identical SQL, because Prisma rewrites scalar <code>authorId</code> into <code>connect</code> before calling the engine',
              'Cả ba phát ra SQL giống hệt nhau, vì Prisma tự đổi <code>authorId</code> thành <code>connect</code> trước khi gửi xuống engine',
            ),
            B(
              'Call A is unsafe: writing the scalar <code>authorId</code> directly bypasses the relation constraint, so an invalid id creates an orphan row that only fails on later joins',
              'Cách A không an toàn: ghi thẳng trường vô hướng <code>authorId</code> sẽ bỏ qua ràng buộc quan hệ, nên một id sai sẽ tạo hàng mồ côi chỉ lộ ra ở các phép nối sau',
            ),
            B(
              'Call A is one bare <code>INSERT</code>; B and C share the same transaction (<code>SELECT</code> parent, <code>INSERT</code>, <code>SELECT</code> result) because <code>connect</code> always checks the parent',
              'Cách A là một <code>INSERT</code> trần; B và C cùng chung một giao dịch (<code>SELECT</code> cha, <code>INSERT</code>, <code>SELECT</code> kết quả) vì <code>connect</code> luôn kiểm tra hàng cha trước',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Measured on 6.19.3, and it contradicts a claim you will read in many posts: that connect-by-primary-key writes straight into the <code>INSERT</code> with no lookup. It does not: <code>connect</code> always confirms the parent exists first, so B and C cost the same five log lines. That matters in a loop — five hundred imports written with <code>connect</code> pay five hundred extra round trips for a check the foreign key constraint would have done for free. If you already hold the id, pass the scalar. And claiming A bypasses the constraint is wrong for the very reason A stays safe: <code>author_id</code> carries a <code>REFERENCES</code> constraint, so a bad value is rejected by PostgreSQL and reaches you as <code>P2003</code>, not as an orphan.',
            'Đo trên 6.19.3, và nó ngược với điều nhiều bài viết nói, rằng connect theo khoá chính ghi thẳng vào <code>INSERT</code> mà không cần tra cứu. Không hề: <code>connect</code> luôn xác nhận hàng cha có tồn tại trước, nên B và C cùng tốn đúng năm dòng log. Chuyện đó có ý nghĩa trong một vòng lặp — năm trăm lần nhập viết bằng <code>connect</code> phải trả năm trăm lượt đi về thêm cho một phép kiểm mà ràng buộc khoá ngoại vốn làm giúp miễn phí. Có sẵn id thì cứ truyền thẳng trường vô hướng. Còn nhận định rằng A bỏ qua ràng buộc thì sai đúng vì cái lý do khiến A vẫn an toàn: cột <code>author_id</code> mang một ràng buộc <code>REFERENCES</code>, nên giá trị sai bị PostgreSQL từ chối và tới tay bạn dưới dạng <code>P2003</code> chứ không phải một hàng mồ côi.',
          ),
        }),

        mcq({
          prompt: B(
            'A required relation is given <code>onDelete: SetNull</code>. On Prisma 6.19.3 this is what happened, end to end:' + code(
              'authorId Int\n' +
              'author   User @relation(fields: [authorId], references: [id], onDelete: SetNull)',
            ) + code(
              '$ npx prisma validate\n' +
              'Prisma schema warning:\n' +
              '- The `onDelete` referential action of a relation should not be set to `SetNull`\n' +
              '  when a referenced field is required. ...\n' +
              'The schema at prisma/schema.prisma is valid 🚀\n\n' +
              '-- migrate diff\n' +
              'ALTER TABLE "Post" ADD CONSTRAINT "Post_authorId_fkey" FOREIGN KEY ("authorId")\n' +
              '  REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;',
            ) + 'When does this blow up?',
            'Một quan hệ bắt buộc được gán <code>onDelete: SetNull</code>. Trên Prisma 6.19.3, đây là toàn bộ diễn biến:' + code(
              'authorId Int\n' +
              'author   User @relation(fields: [authorId], references: [id], onDelete: SetNull)',
            ) + code(
              '$ npx prisma validate\n' +
              'Prisma schema warning:\n' +
              '- The `onDelete` referential action of a relation should not be set to `SetNull`\n' +
              '  when a referenced field is required. ...\n' +
              'The schema at prisma/schema.prisma is valid 🚀\n\n' +
              '-- migrate diff\n' +
              'ALTER TABLE "Post" ADD CONSTRAINT "Post_authorId_fkey" FOREIGN KEY ("authorId")\n' +
              '  REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;',
            ) + 'Nó nổ vào lúc nào?',
          ),
          options: [
            B(
              'At migration time: PostgreSQL rejects defining <code>ON DELETE SET NULL</code> on a <code>NOT NULL</code> column, so the deploy aborts before any broken constraint is created',
              'Ngay lúc chạy migration: PostgreSQL từ chối tạo <code>ON DELETE SET NULL</code> trên một cột <code>NOT NULL</code>, nên bản deploy dừng lại trước khi ràng buộc xấu kịp được cài',
            ),
            B(
              'Never in practice: PostgreSQL downgrades <code>SET NULL</code> on a <code>NOT NULL</code> column to <code>RESTRICT</code>, hence only a warning',
              'Thực tế không bao giờ nổ: PostgreSQL hạ <code>SET NULL</code> trên cột <code>NOT NULL</code> thành <code>RESTRICT</code> nên chỉ cảnh báo',
            ),
            B(
              'On the first query that reads a post, because Prisma Client detects the mismatched nullability on the foreign key column and throws a runtime validation error',
              'Ngay ở truy vấn đầu tiên đọc một bài viết, vì Prisma Client phát hiện sự lệch kiểu nullable trên cột khoá ngoại và ném ra lỗi kiểm tra dữ liệu lúc chạy',
            ),
            B(
              'When deleting a parent that still has children: PostgreSQL runs <code>SET "authorId" = NULL</code> and crashes at runtime with a <code>NOT NULL</code> constraint violation',
              'Khi xoá một hàng cha vẫn còn con: PostgreSQL chạy <code>SET "authorId" = NULL</code> rồi chết lúc chạy với lỗi vi phạm ràng buộc <code>NOT NULL</code> trên cột đó',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Measured end to end, and the lesson\'s claim that Prisma rejects this schema is simply not what 6.19.3 does — it warns and passes. The constraint is created happily, because PostgreSQL only checks the referential action when it FIRES. Reproduced with plain SQL: two tables, a <code>NOT NULL</code> child column with <code>ON DELETE SET NULL</code>, one parent row deleted, and you get <code>ERROR: null value in column "pid" of relation "ch" violates not-null constraint</code> with <code>CONTEXT: SQL statement "UPDATE ONLY ... SET "pid" = NULL"</code>. The general lesson is worth more than the specific one: a warning your deploy scrolls past can be a runtime bomb, and "the schema validates" is not the same claim as "the schema is right". Either make the relation optional or pick <code>Restrict</code>, <code>Cascade</code> or <code>SetDefault</code>.',
            'Đo đủ từ đầu đến cuối, và lời khẳng định của bài học rằng Prisma từ chối lược đồ này đơn giản không phải thứ 6.19.3 làm — nó cảnh báo rồi cho qua. Ràng buộc được tạo ngon lành, vì PostgreSQL chỉ kiểm hành vi tham chiếu vào lúc nó KÍCH HOẠT. Dựng lại bằng SQL trần: hai bảng, một cột con <code>NOT NULL</code> kèm <code>ON DELETE SET NULL</code>, xoá một hàng cha, và bạn nhận <code>ERROR: null value in column "pid" of relation "ch" violates not-null constraint</code> kèm <code>CONTEXT: SQL statement "UPDATE ONLY ... SET "pid" = NULL"</code>. Bài học chung đáng giá hơn bài học riêng: một cảnh báo mà lần deploy của bạn lướt qua có thể là một quả bom hẹn giờ, và "lược đồ hợp lệ" không phải cùng một lời khẳng định với "lược đồ đúng". Hoặc cho quan hệ thành optional, hoặc chọn <code>Restrict</code>, <code>Cascade</code> hay <code>SetDefault</code>.',
          ),
        }),

        mcq({
          prompt: B(
            'A <code>Post</code> ↔ <code>Tag</code> many-to-many is currently implicit (<code>tags Tag[]</code> and <code>posts Post[]</code>, no join model). The product now wants to record WHO attached each tag and WHEN, and the analytics team wants "the twenty most used tags this month". What has to change, and what does the change buy?',
            'Quan hệ nhiều–nhiều <code>Post</code> ↔ <code>Tag</code> hiện đang là dạng ẩn (<code>tags Tag[]</code> và <code>posts Post[]</code>, không có model nối). Sản phẩm giờ muốn ghi lại AI gắn thẻ và gắn LÚC NÀO, còn nhóm phân tích muốn "hai mươi thẻ được dùng nhiều nhất tháng này". Phải đổi gì, và đổi rồi được gì?',
          ),
          options: [
            B(
              'Switch to an explicit join model to gain a client delegate (<code>groupBy</code>, <code>createMany</code>), extra columns, and per-side <code>onDelete</code> instead of fixed dual cascades',
              'Đổi sang model nối tường minh để có delegate (<code>groupBy</code>, <code>createMany</code>), thêm cột phụ và đặt <code>onDelete</code> riêng từng phía thay vì luôn cascade hai chiều',
            ),
            B(
              'Nothing has to change: extra metadata columns can be passed through <code>@relation</code> arguments on the implicit table, and Prisma exposes it directly as <code>prisma.postToTag</code>',
              'Không cần đổi sang model mới: các cột phụ truyền được qua tham số <code>@relation</code> trên bảng ẩn, và Prisma mở sẵn delegate cho bảng nối đó dưới tên <code>prisma.postToTag</code>',
            ),
            B(
              'Keep the relation implicit and add a companion model pointing at the hidden join table\'s <code>A</code> and <code>B</code> columns, which is why Prisma documents that naming rule',
              'Cứ giữ quan hệ ẩn rồi thêm một model đi kèm trỏ thẳng vào hai cột <code>A</code> và <code>B</code> của bảng nối ẩn — quy ước đặt tên của Prisma sinh ra chính cho việc này',
            ),
            B(
              'Switch to <code>relationMode = &quot;prisma&quot;</code>, which exposes every implicit join table as a model in the generated client',
              'Đặt <code>relationMode = &quot;prisma&quot;</code> để bộ sinh hiện thực hoá mọi bảng nối ẩn thành model truy vấn được trong client',
            ),
          ],
          correct: 0,
          explanation: EX(
            'The implicit table is exactly two integer columns, <code>A</code> and <code>B</code>, named after the two models in alphabetical order, with the pair as the primary key and <code>ON DELETE CASCADE</code> on both sides that you cannot configure. It has no id, no timestamps, no delegate in the client, and no way to be referenced by a third table. The moment the link itself carries information — when, by whom, a quantity, a sort order, a grade — or the moment you want to query the link rather than the endpoints, implicit is finished. Converting later is a real migration with a data copy, and its highest-risk line is the <code>INSERT ... SELECT "B", "A"</code>: the columns are swapped because <code>A</code> is the alphabetically first model, and getting it backwards silently pairs everything with the wrong partner while both counts still match. Which is why the honest advice is to start explicit unless you are certain.',
            'Bảng ẩn đúng là hai cột số nguyên, <code>A</code> và <code>B</code>, đặt theo hai model xếp theo bảng chữ cái, lấy cặp làm khoá chính và mang <code>ON DELETE CASCADE</code> ở cả hai phía mà bạn không chỉnh được. Nó không có id, không có mốc thời gian, không có delegate trong client, và không có cách nào để một bảng thứ ba trỏ vào. Ngay khi bản thân cái liên kết mang thông tin — lúc nào, ai gắn, số lượng bao nhiêu, thứ tự nào, điểm mấy — hoặc ngay khi bạn muốn truy vấn chính cái liên kết thay vì hai đầu, dạng ẩn hết đường. Chuyển đổi về sau là một migration thật có chép dữ liệu, và dòng rủi ro nhất của nó là <code>INSERT ... SELECT "B", "A"</code>: hai cột bị đảo vì <code>A</code> là model đứng trước theo bảng chữ cái, và làm ngược là ghép âm thầm mọi thứ với sai đối tác trong khi hai con số đếm vẫn khớp nhau. Chính vì thế lời khuyên thành thật là cứ tường minh ngay từ đầu trừ khi bạn chắc chắn.',
          ),
        }),

        mcq({
          prompt: B(
            'A comment tree is modelled as a self-relation:' + code(
              'model Comment {\n' +
              '  id       Int       @id @default(autoincrement())\n' +
              '  parentId Int?      @map("parent_id")\n' +
              '  parent   Comment?  @relation("TraLoi", fields: [parentId], references: [id])\n' +
              '  replies  Comment[] @relation("TraLoi")\n' +
              '}',
            ) + 'Why is the <code>"TraLoi"</code> name mandatory here, and why must <code>parentId</code> be optional?',
            'Một cây bình luận được mô hình hoá bằng tự quan hệ:' + code(
              'model Comment {\n' +
              '  id       Int       @id @default(autoincrement())\n' +
              '  parentId Int?      @map("parent_id")\n' +
              '  parent   Comment?  @relation("TraLoi", fields: [parentId], references: [id])\n' +
              '  replies  Comment[] @relation("TraLoi")\n' +
              '}',
            ) + 'Vì sao cái tên <code>"TraLoi"</code> ở đây là bắt buộc, và vì sao <code>parentId</code> phải optional?',
          ),
          options: [
            B(
              'Both fields point to <code>Comment</code>, so the shared name pairs them — and root comments have no parent, so a required <code>parentId</code> would block normal root inserts',
              'Cả hai trường đều trỏ tới <code>Comment</code> nên tên chung giúp ghép cặp chúng — và bình luận gốc không có cha, nên <code>parentId</code> bắt buộc sẽ chặn việc chèn bình luận gốc bình thường',
            ),
            B(
              '<code>"TraLoi"</code> names the SQL foreign key constraint, while <code>parentId</code> is optional only so deleting a parent nulls replies',
              '<code>"TraLoi"</code> đặt tên ràng buộc khoá ngoại SQL, còn <code>parentId</code> optional chỉ để khi xoá cha thì gán null các trả lời',
            ),
            B(
              'The name instructs Prisma Client to generate a recursive <code>include</code> across arbitrary tree depths, and optional <code>parentId</code> provides the stopping sentinel for recursion',
              'Cái tên báo cho Prisma Client sinh ra <code>include</code> đệ quy xuyên mọi độ sâu của cây, còn <code>parentId</code> optional đóng vai trò giá trị dừng cho vòng đệ quy đó',
            ),
            B(
              'Neither is strictly required — running <code>prisma format</code> automatically infers both the relation pairing and the column optionality from the conventional names <code>parent</code> and <code>replies</code>',
              'Cả hai đều không bắt buộc — chạy <code>prisma format</code> sẽ tự suy ra cả phép ghép cặp quan hệ lẫn tính optional của cột dựa vào tên quen thuộc <code>parent</code> và <code>replies</code>',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Drop the name and validation says <em>Ambiguous relation detected. The fields … both refer to <code>Comment</code>. Please provide different relation names</em>. And a root comment has no parent, so <code>parentId</code> must allow <code>NULL</code> (otherwise every row would have to reference an existing row or hack a self-referencing cycle). The same name argument disambiguates two models joined more than once — a post with an author and a reviewer, where the point of separating them is that they get different policies: <code>Restrict</code> on the author so deleting a user cannot silently erase their posts, <code>SetNull</code> on the reviewer so it merely clears the field. Two other things worth carrying out of this model: index <code>parentId</code>, because "the replies to this comment" is the query the whole feature is built on and it is a sequential scan without it; and remember that no amount of nested <code>include</code> reaches the bottom of a tree — each level is one more hand-written level and one more statement, and the level after your last one is simply missing, with no error.',
            'Bỏ cái tên đi thì validate nói <em>Ambiguous relation detected. The fields … both refer to <code>Comment</code>. Please provide different relation names</em>. Còn bình luận gốc thì không có cha nên <code>parentId</code> phải cho phép <code>NULL</code> (nếu bắt buộc, mọi hàng đều phải trỏ vào một hàng có sẵn hoặc tự tham chiếu vòng). Cũng tham số tên ấy phân định hai model nối nhau nhiều hơn một lần — một bài viết có tác giả và có người duyệt, mà cái hay của việc tách chúng ra chính là mỗi cái được một chính sách riêng: <code>Restrict</code> cho tác giả để xoá một người dùng không âm thầm xoá sạch bài họ viết, <code>SetNull</code> cho người duyệt để nó chỉ xoá trắng cái trường ấy. Hai điều nữa đáng mang theo từ model này: hãy đánh chỉ mục <code>parentId</code>, vì "các trả lời của bình luận này" là truy vấn mà cả tính năng dựng lên trên đó, và thiếu nó là quét tuần tự; và nhớ rằng lồng <code>include</code> bao nhiêu tầng cũng không chạm được đáy cây — mỗi tầng là một tầng viết tay và một câu lệnh nữa, còn tầng ngay sau tầng cuối cùng của bạn thì đơn giản là biến mất, không lỗi nào cả.',
          ),
        }),

        mcq({
          prompt: B(
            'A one-to-one is declared with the key on the wrong side:' + code(
              'model User {\n' +
              '  id        Int     @id @default(autoincrement())\n' +
              '  profileId Int     @unique\n' +
              '  profile   Profile @relation(fields: [profileId], references: [id])\n' +
              '}',
            ) + 'What does that cost, and what is the rule for choosing?',
            'Một quan hệ một–một được khai với khoá đặt nhầm phía:' + code(
              'model User {\n' +
              '  id        Int     @id @default(autoincrement())\n' +
              '  profileId Int     @unique\n' +
              '  profile   Profile @relation(fields: [profileId], references: [id])\n' +
              '}',
            ) + 'Cái đó tốn gì, và luật để chọn là gì?',
          ),
          options: [
            B(
              'It forces an extra join on every profile read; the rule is to place the foreign key on whichever model is queried most frequently so the main page needs only one statement',
              'Nó ép phát sinh thêm một phép nối ở mỗi lần đọc hồ sơ; luật là đặt khoá ngoại lên model nào được truy vấn nhiều nhất để trang chính chỉ cần một câu lệnh',
            ),
            B(
              'It costs nothing at the database level because <code>@unique</code> makes both sides symmetric, and <code>prisma format</code> automatically moves the key to <code>Profile</code> on the next run',
              'Nó không tốn gì ở mức cơ sở dữ liệu vì <code>@unique</code> làm hai phía đối xứng, và <code>prisma format</code> sẽ tự động dời khoá ngoại sang <code>Profile</code> ở lần chạy tiếp theo',
            ),
            B(
              'Creating a <code>User</code> now requires creating a <code>Profile</code> first; put the key on the optional, later-created, or rarer side to avoid a mostly-<code>NULL</code> column',
              'Tạo <code>User</code> giờ buộc phải tạo <code>Profile</code> trước; hãy đặt khoá ở phía tuỳ chọn, sinh ra sau hoặc hiếm hơn để tránh một cột phần lớn là <code>NULL</code>',
            ),
            B(
              'It degrades to many-to-one, because PostgreSQL forbids unique foreign keys on a parent table and drops <code>@unique</code>',
              'Nó hạ thành nhiều–một, vì PostgreSQL cấm khoá ngoại unique trên bảng cha và tự bỏ ràng buộc <code>@unique</code>',
            ),
          ],
          correct: 2,
          explanation: EX(
            'A one-to-one is a one-to-many with a <code>@unique</code> on the foreign key — that is the whole mechanism, and it explains the rest. Whichever side carries <code>fields:</code> owns the column, and whichever side owns the column has to exist SECOND. Put it on <code>User</code> and <code>prisma.user.create({ data: { email } })</code> stops compiling with <em>Property \'profile\' is missing in type … but required in type \'UserCreateInput\'</em>, so every registration invents an empty profile. Three rules that all point the same way: the key goes on the optional side, on the side created later, and on the smaller side — ten million users with forty thousand subscriptions means <code>Subscription.userId</code>, never <code>User.subscriptionId</code>. Fixing it later is a real migration with a backfill, which is why it is worth five minutes now.',
            'Một quan hệ một–một là một quan hệ một–nhiều cộng thêm <code>@unique</code> trên khoá ngoại — cơ chế chỉ có thế, và nó giải thích tất cả phần còn lại. Phía nào mang <code>fields:</code> thì phía đó sở hữu cột, và phía nào sở hữu cột thì phía đó phải tồn tại SAU. Đặt nó lên <code>User</code> là <code>prisma.user.create({ data: { email } })</code> hết biên dịch được với <em>Property \'profile\' is missing in type … but required in type \'UserCreateInput\'</em>, thế là mỗi lần đăng ký lại phải bịa ra một hồ sơ rỗng. Ba luật cùng chỉ về một hướng: khoá đi về phía tuỳ chọn, về phía sinh ra sau, và về phía nhỏ hơn — mười triệu người dùng với bốn mươi nghìn gói đăng ký nghĩa là <code>Subscription.userId</code>, không bao giờ là <code>User.subscriptionId</code>. Sửa về sau là một migration thật có bước đổ lại dữ liệu, nên nó đáng năm phút suy nghĩ ngay bây giờ.',
          ),
        }),

        mcq({
          prompt: B(
            'A team wants "every user must have a profile and every profile must have a user", so both relation fields are declared required. <code>prisma validate</code> answers:' + code(
              'error: Error parsing attribute "@relation": The relation field `profile` on Model `User`\n' +
              "is required. This is not valid because it's not possible to enforce this constraint on\n" +
              'the database level. Please change the field type from `Profile` to `Profile?` to fix this.',
            ) + 'Why can\'t a standard foreign-key schema enforce this, and what is the way forward?',
            'Một nhóm muốn "mỗi người dùng phải có một hồ sơ và mỗi hồ sơ phải có một người dùng", nên khai cả hai trường quan hệ là bắt buộc. <code>prisma validate</code> trả lời:' + code(
              'error: Error parsing attribute "@relation": The relation field `profile` on Model `User`\n' +
              "is required. This is not valid because it's not possible to enforce this constraint on\n" +
              'the database level. Please change the field type from `Profile` to `Profile?` to fix this.',
            ) + 'Vì sao lược đồ khoá ngoại thông thường không ép được điều này, và hướng đi tiếp là gì?',
          ),
          options: [
            B(
              'Because a mandatory one-to-one requires a composite primary key spanning columns from both tables at once, which PostgreSQL has no DDL syntax to declare',
              'Vì quan hệ một–một bắt buộc cần một khoá chính phức hợp trải qua các cột của cả hai bảng cùng lúc, thứ mà PostgreSQL không có cú pháp DDL nào để khai báo',
            ),
            B(
              'Because the generated TypeScript types become infinitely recursive; adding a shared <code>@relation(name:)</code> on both sides breaks the cycle and lets validation pass',
              'Vì các kiểu TypeScript sinh ra bị đệ quy vô hạn; chỉ cần thêm chung một <code>@relation(name:)</code> ở cả hai phía là phá được vòng lặp và vượt qua bước validate',
            ),
            B(
              'It works as soon as you switch to <code>relationMode = &quot;prisma&quot;</code>, letting the query engine validate both required directions itself instead of relying on SQL constraints',
              'Ép được ngay khi bạn chuyển sang <code>relationMode = &quot;prisma&quot;</code>, để engine truy vấn tự kiểm cả hai chiều bắt buộc thay vì dựa vào ràng buộc SQL',
            ),
            B(
              'A 1:1 has one FK, and standard immediate FKs cannot insert either row first — so the back-relation must be optional; enforce the rule in app code or merge the tables',
              'Quan hệ 1–1 chỉ có một khoá ngoại, còn khoá ngoại tức thời không chèn hàng nào trước được — nên phía ngược phải optional; hãy ép trong mã ứng dụng hoặc gộp bảng',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Prisma models a one-to-one with a single foreign key on one side (so the back-relation table has no column pointing back), and even with two mutual foreign keys, standard immediate constraints create a chicken-and-egg insert problem: inserting the user needs a profile id, and inserting the profile needs a user id. PostgreSQL can only do this with <code>DEFERRABLE INITIALLY DEFERRED</code> foreign keys inside a transaction, which Prisma does not model, so it requires the back-relation side to be optional. Two practical consequences. First, the guarantee has to move into your service layer — create both together in one nested write and never let a bare user be created elsewhere. Second, it is often the wrong question: if a profile is truly mandatory and always read with the user, those are three columns that belong on <code>users</code>, and the split was buying nothing. Split a table when the extra data is rare, is large, or has a different lifecycle — not to keep the model tidy.',
            'Prisma mô hình hoá quan hệ một–một bằng đúng một khoá ngoại ở một phía (nên bảng còn lại không có cột trỏ ngược), và kể cả khi tạo hai khoá ngoại trỏ qua lại, ràng buộc tức thời thông thường vẫn tạo ra bài toán con gà quả trứng lúc chèn: muốn chèn người dùng thì cần id hồ sơ, muốn chèn hồ sơ thì cần id người dùng. PostgreSQL chỉ ép được hai chiều bằng khoá ngoại <code>DEFERRABLE INITIALLY DEFERRED</code> bên trong một giao dịch — cơ chế mà Prisma không mô hình hoá, nên Prisma bắt phía quan hệ ngược phải optional. Hai hệ quả thực tế. Một, sự đảm bảo ấy phải dời vào tầng service — tạo cả hai cùng lúc bằng một phép ghi lồng, và đừng để chỗ nào khác tạo ra một người dùng trơ trọi. Hai, đó thường là một câu hỏi sai: nếu hồ sơ đúng là bắt buộc và luôn được đọc kèm người dùng thì đó là ba cột thuộc về bảng <code>users</code>, và việc tách bảng chẳng mua được gì. Hãy tách bảng khi phần dữ liệu thêm là hiếm, là lớn, hoặc có vòng đời khác — chứ không phải để cho model trông gọn.',
          ),
        }),

        // ── Chương 4 — Đọc và ghi ───────────────────────────────────────
        mcq({
          prompt: B(
            'Three calls were logged on Prisma 6.19.3 and the statements counted:' + code(
              'A  user.findMany({ include: { posts: true } })                         -> 2 statements\n' +
              'B  user.findMany({ include: { _count: { select: { posts: true } } } }) -> 1 statement\n' +
              'C  user.findMany({ include: { posts: true,\n' +
              '                              _count: { select: { posts: true } } } }) -> 2 statements',
            ) + 'and the single statement of B was:' + code(
              'SELECT "User"."id", ..., COALESCE("aggr_selection_0_Post"."_aggr_count_posts", 0) AS "_aggr_count_posts"\n' +
              'FROM "public"."User"\n' +
              'LEFT JOIN (SELECT "Post"."authorId", COUNT(*) AS "_aggr_count_posts"\n' +
              '           FROM "public"."Post" WHERE 1=1 GROUP BY "Post"."authorId") AS "aggr_selection_0_Post"\n' +
              '  ON ("User"."id" = "aggr_selection_0_Post"."authorId") WHERE 1=1 OFFSET $1',
            ) + 'What follows from that?',
            'Ba lời gọi được ghi log trên Prisma 6.19.3 và đếm số câu lệnh:' + code(
              'A  user.findMany({ include: { posts: true } })                         -> 2 câu lệnh\n' +
              'B  user.findMany({ include: { _count: { select: { posts: true } } } }) -> 1 câu lệnh\n' +
              'C  user.findMany({ include: { posts: true,\n' +
              '                              _count: { select: { posts: true } } } }) -> 2 câu lệnh',
            ) + 'và câu lệnh duy nhất của B là:' + code(
              'SELECT "User"."id", ..., COALESCE("aggr_selection_0_Post"."_aggr_count_posts", 0) AS "_aggr_count_posts"\n' +
              'FROM "public"."User"\n' +
              'LEFT JOIN (SELECT "Post"."authorId", COUNT(*) AS "_aggr_count_posts"\n' +
              '           FROM "public"."Post" WHERE 1=1 GROUP BY "Post"."authorId") AS "aggr_selection_0_Post"\n' +
              '  ON ("User"."id" = "aggr_selection_0_Post"."authorId") WHERE 1=1 OFFSET $1',
            ) + 'Kết luận nào rút ra được?',
          ),
          options: [
            B(
              '<code>_count</code> adds no extra query — it folds into the parent <code>SELECT</code> as a grouped <code>LEFT JOIN</code>, sending one integer instead of all child rows',
              '<code>_count</code> không tốn thêm câu lệnh — nó gộp vào chính <code>SELECT</code> của cha bằng một <code>LEFT JOIN</code> gom nhóm, chỉ gửi một con số thay vì cả loạt hàng con',
            ),
            B(
              '<code>_count</code> runs as a second standalone query after parent rows return, which is why call C needs two statements — one for users and one for the counts',
              '<code>_count</code> chạy như một câu lệnh riêng sau khi các hàng cha trả về, và đó là lý do lời gọi C cần hai câu lệnh — một cho người dùng và một cho phần đếm',
            ),
            B(
              'Because it uses a <code>LEFT JOIN</code>, Prisma still materialises every child row internally; the only gain over <code>posts.length</code> is a smaller JavaScript payload',
              'Vì dùng <code>LEFT JOIN</code> nên Prisma vẫn phải nạp toàn bộ hàng con bên trong; chỗ tiết kiệm so với <code>posts.length</code> chỉ là gói dữ liệu JavaScript nhỏ hơn',
            ),
            B(
              'Because <code>_count</code> is folded into a join rather than its own query, it accepts no <code>where</code> filter — counting published posts still requires <code>prisma.post.count</code>',
              'Vì <code>_count</code> gộp vào phép nối chứ không phải truy vấn riêng nên không nhận bộ lọc <code>where</code> — muốn đếm bài đã đăng vẫn phải gọi <code>prisma.post.count</code>',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Measured, and it is better than the lesson claims. B is genuinely one round trip, and C is two only because <code>posts: true</code> brought its own SELECT — the count rode along in the first one. The comparison that matters is against <code>include: { posts: true }</code> followed by <code>.length</code>, which fetches every child row to arrive at a number: on a user with 4,000 posts that is the whole request. And <code>_count</code> does take a filter — <code>_count: { select: { posts: { where: { published: true } } } }</code> measured as one statement too, with the <code>WHERE</code> moving inside the grouped subquery. The habit to build is counting statements in the log rather than reasoning about them from the call shape.',
            'Đo thật, và nó còn tốt hơn lời bài học nói. B đúng là một lượt đi về, còn C thành hai chỉ vì <code>posts: true</code> kéo theo câu SELECT riêng của nó — con số đếm đã đi ké câu đầu tiên. Phép so sánh đáng giá là so với <code>include: { posts: true }</code> rồi <code>.length</code>, thứ nạp về mọi hàng con chỉ để ra một con số: với một người dùng có 4.000 bài viết thì đó là cả cái request. Và <code>_count</code> nhận được bộ lọc — <code>_count: { select: { posts: { where: { published: true } } } }</code> đo ra cũng đúng một câu lệnh, với mệnh đề <code>WHERE</code> chui vào bên trong truy vấn con đã gom nhóm. Thói quen cần rèn là ĐẾM CÂU LỆNH trong log chứ đừng suy đoán từ hình dạng lời gọi.',
          ),
        }),

        mcq({
          prompt: B(
            'This was run three times on Prisma 6.19.3 against PostgreSQL, and the two numbers were identical on all three runs:' + code(
              'await prisma.post.update({ where: { id: 1 }, data: { views: 0 } });\n' +
              'await Promise.all(Array.from({ length: 100 }, async () => {\n' +
              '  const r = await prisma.post.findUniqueOrThrow({ where: { id: 1 } });\n' +
              '  await prisma.post.update({ where: { id: 1 }, data: { views: r.views + 1 } });\n' +
              '}));                                                    // -> views = ???\n\n' +
              'await prisma.post.update({ where: { id: 1 }, data: { views: 0 } });\n' +
              'await Promise.all(Array.from({ length: 100 }, () =>\n' +
              '  prisma.post.update({ where: { id: 1 }, data: { views: { increment: 1 } } })));\n' +
              '                                                        // -> views = ???',
            ) + 'What were the two numbers, and why?',
            'Đoạn sau chạy ba lượt trên Prisma 6.19.3 với PostgreSQL, và hai con số giống hệt nhau ở cả ba lượt:' + code(
              'await prisma.post.update({ where: { id: 1 }, data: { views: 0 } });\n' +
              'await Promise.all(Array.from({ length: 100 }, async () => {\n' +
              '  const r = await prisma.post.findUniqueOrThrow({ where: { id: 1 } });\n' +
              '  await prisma.post.update({ where: { id: 1 }, data: { views: r.views + 1 } });\n' +
              '}));                                                    // -> views = ???\n\n' +
              'await prisma.post.update({ where: { id: 1 }, data: { views: 0 } });\n' +
              'await Promise.all(Array.from({ length: 100 }, () =>\n' +
              '  prisma.post.update({ where: { id: 1 }, data: { views: { increment: 1 } } })));\n' +
              '                                                        // -> views = ???',
            ) + 'Hai con số là bao nhiêu, và vì sao?',
          ),
          options: [
            B(
              '99 and 100 — read-then-write loses just one update, because PostgreSQL serialises the rest after the first collision',
              '99 và 100 — đọc-rồi-ghi chỉ mất một lượt, vì PostgreSQL tự tuần tự hoá phần còn lại sau lần va chạm đầu tiên',
            ),
            B(
              '1 and 100 — all 100 reads see 0 before any write commits and each writes 1, whereas <code>increment</code> runs <code>views = views + $1</code> under a row lock in PostgreSQL',
              '1 và 100 — cả 100 lượt đọc đều thấy 0 trước khi lượt ghi đầu commit nên đều ghi 1, còn <code>increment</code> chạy <code>views = views + $1</code> dưới khoá hàng trong PostgreSQL',
            ),
            B(
              '100 and 100 — Prisma queues concurrent updates to the same primary key inside its connection pool, so read-then-write stays safe while sharing one client',
              '100 và 100 — Prisma xếp hàng các phép cập nhật đồng thời vào cùng khoá chính ngay trong connection pool, nên đọc-rồi-ghi vẫn an toàn khi dùng chung một client',
            ),
            B(
              '1 and 1 — <code>increment</code> is purely client-side sugar that still reads and sends an absolute value, so reliable counters always require a <code>Serializable</code> transaction',
              '1 và 1 — <code>increment</code> chỉ là đường cú pháp phía client vẫn đọc ra rồi gửi giá trị tuyệt đối, nên bộ đếm chính xác luôn đòi một giao dịch <code>Serializable</code>',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Measured three times, identical every time. The lesson prints 23 for the first number, but 1 is what a hundred genuinely parallel clients produce: <code>Promise.all</code> starts all hundred reads before any write returns, so every one of them sees 0. That is worse than losing "most" increments — it is losing 99 of 100 and leaving a plausible-looking value behind. The atomic version emits <code>UPDATE "Post" SET "views" = ("Post"."views" + $1) WHERE ...</code>, and the arithmetic never leaves the database, so the order the hundred statements arrive in does not matter. The rule that covers the whole family: any field derived from its OWN previous value — a counter, a balance, a stock level, a retry count — must use an atomic operator or an explicit transaction, and it will look perfect in development where you are the only user.',
            'Đo ba lượt, lượt nào cũng như lượt nào. Bài học in ra 23 cho con số đầu, nhưng 1 mới là thứ một trăm client song song thật sự tạo ra: <code>Promise.all</code> khởi động cả trăm lượt đọc trước khi có lượt ghi nào trả về, nên cả trăm đều thấy 0. Chuyện đó còn tệ hơn "mất phần lớn" — nó mất 99 trên 100 và để lại một con số trông rất có lý. Bản nguyên tử phát ra <code>UPDATE "Post" SET "views" = ("Post"."views" + $1) WHERE ...</code>, và phép tính không bao giờ rời khỏi cơ sở dữ liệu, nên thứ tự một trăm câu lệnh ập tới không còn quan trọng. Luật bao trùm cả họ này: mọi trường suy ra từ CHÍNH giá trị cũ của nó — một bộ đếm, một số dư, một mức tồn kho, một số lần thử lại — đều phải dùng toán tử nguyên tử hoặc một giao dịch tường minh, và nó sẽ trông hoàn hảo trên máy phát triển nơi bạn là người dùng duy nhất.',
          ),
        }),

        mcq({
          prompt: B(
            'A nested update was logged on Prisma 6.19.3:' + code(
              'await prisma.user.update({\n' +
              "  where: { id: 1 },\n" +
              "  data: { posts: { update: { where: { id: 1 }, data: { title: 'X' } } } },\n" +
              '});',
            ) + code(
              'BEGIN\n' +
              'SELECT "User"... WHERE ("User"."id" = $1 AND 1=1) LIMIT $2 OFFSET $3\n' +
              'SELECT "Post"."id", "Post"."authorId" FROM "Post"\n' +
              '  WHERE (("Post"."id" = $1 AND 1=1) AND "Post"."authorId" IN ($2)) OFFSET $3\n' +
              'UPDATE "Post" SET "title" = $1 WHERE ("Post"."id" = $2 AND ("Post"."id" = $3 AND 1=1)) RETURNING "Post"."id"\n' +
              'SELECT "User"... WHERE "User"."id" = $1 LIMIT $2 OFFSET $3\n' +
              'COMMIT',
            ) + 'Where is the guarantee that you cannot edit somebody else\'s post through this call?',
            'Một phép ghi lồng được ghi log trên Prisma 6.19.3:' + code(
              'await prisma.user.update({\n' +
              "  where: { id: 1 },\n" +
              "  data: { posts: { update: { where: { id: 1 }, data: { title: 'X' } } } },\n" +
              '});',
            ) + code(
              'BEGIN\n' +
              'SELECT "User"... WHERE ("User"."id" = $1 AND 1=1) LIMIT $2 OFFSET $3\n' +
              'SELECT "Post"."id", "Post"."authorId" FROM "Post"\n' +
              '  WHERE (("Post"."id" = $1 AND 1=1) AND "Post"."authorId" IN ($2)) OFFSET $3\n' +
              'UPDATE "Post" SET "title" = $1 WHERE ("Post"."id" = $2 AND ("Post"."id" = $3 AND 1=1)) RETURNING "Post"."id"\n' +
              'SELECT "User"... WHERE "User"."id" = $1 LIMIT $2 OFFSET $3\n' +
              'COMMIT',
            ) + 'Sự đảm bảo rằng bạn không sửa được bài của người khác qua lời gọi này nằm ở đâu?',
          ),
          options: [
            B(
              'In the <code>UPDATE</code> statement itself, because Prisma appends <code>AND "authorId" = $3</code> to its <code>WHERE</code> clause so the write can never touch another author\'s post',
              'Trong chính câu <code>UPDATE</code>, vì Prisma kẹp thêm <code>AND "authorId" = $3</code> vào mệnh đề <code>WHERE</code> nên phép ghi không thể đụng tới bài của tác giả khác',
            ),
            B(
              'In the separate <code>SELECT</code> on <code>Post</code> (<code>"authorId" IN ($2)</code>), which throws <code>P2025</code> on a miss, while the <code>UPDATE</code> itself filters only by <code>id</code>',
              'Ở lệnh <code>SELECT</code> riêng trên <code>Post</code> (<code>"authorId" IN ($2)</code>) sẽ ném <code>P2025</code> nếu trượt, còn bản thân câu <code>UPDATE</code> chỉ lọc theo <code>id</code>',
            ),
            B(
              'In the <code>BEGIN</code>/<code>COMMIT</code> wrapper alone: selecting the parent locks its row, and PostgreSQL blocks any update to a child owned by a different parent inside it',
              'Ở riêng cặp <code>BEGIN</code>/<code>COMMIT</code>: đọc hàng cha là đã khoá nó lại, và PostgreSQL tự chặn mọi lệnh cập nhật vào hàng con thuộc cha khác bên trong giao dịch',
            ),
            B(
              'There is no ownership check — a nested <code>update</code> compiles to the same write as a top-level <code>prisma.post.update</code>, so you must verify ownership in JavaScript first',
              'Không có bước kiểm quyền sở hữu nào — một <code>update</code> lồng biên dịch giống hệt <code>prisma.post.update</code> cấp cao nhất, nên bạn phải tự kiểm quyền trong JavaScript trước',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Read the <code>SELECT</code> on <code>Post</code>: <code>WHERE (("Post"."id" = $1 …) AND "Post"."authorId" IN ($2))</code>. That is the ownership check, and it is a separate read. If it matches nothing, the operation fails with <code>P2025</code> and the transaction rolls back; if it matches, the following <code>UPDATE</code> addresses the row by <code>id</code> alone. Notice the caveat too: under PostgreSQL\'s default <code>READ COMMITTED</code> isolation, that plain <code>SELECT</code> does not lock the row, so a concurrent change to <code>authorId</code> between the read and the <code>UPDATE</code> is not even blocked by the transaction. Five statements for one conceptual edit is also the honest price of nesting; a top-level <code>prisma.post.updateMany({ where: { id, authorId }, data })</code> checks both predicates inside a single <code>UPDATE</code> under the row lock, at the cost of returning a count instead of the row.',
            'Đọc lệnh <code>SELECT</code> trên bảng <code>Post</code>: <code>WHERE (("Post"."id" = $1 …) AND "Post"."authorId" IN ($2))</code>. Đó chính là phép kiểm quyền sở hữu, và nó là một phép ĐỌC riêng. Nếu nó không khớp gì, thao tác chết với <code>P2025</code> và giao dịch cuộn lại; nếu khớp, câu <code>UPDATE</code> phía sau chỉ địa chỉ hàng theo <code>id</code>. Cũng cần lưu ý: ở mức cô lập mặc định <code>READ COMMITTED</code> của PostgreSQL, câu <code>SELECT</code> thường này không khoá hàng, nên bản thân giao dịch vẫn không chặn được trường hợp có giao dịch khác đổi <code>authorId</code> xen giữa lúc đọc và lúc <code>UPDATE</code>. Năm câu lệnh cho một phép sửa về mặt khái niệm cũng là cái giá thành thật của việc lồng; một lời gọi cấp cao nhất <code>prisma.post.updateMany({ where: { id, authorId }, data })</code> kiểm cả hai điều kiện ngay trong một câu <code>UPDATE</code> dưới khoá hàng, đổi lại là trả về một con số đếm chứ không phải hàng.',
          ),
        }),

        mcq({
          prompt: B(
            'An import writes 5,000 users, each with 3 posts. Which statement about <code>createMany</code> is correct?',
            'Một lượt nhập ghi 5.000 người dùng, mỗi người 3 bài viết. Phát biểu nào về <code>createMany</code> là ĐÚNG?',
          ),
          options: [
            B(
              'It cannot apply schema <code>@default</code> values during bulk inserts, so every column with a default must be populated explicitly in each object of the input array',
              'Nó không áp được các giá trị <code>@default</code> trong lược đồ khi chèn hàng loạt, nên mọi cột có mặc định đều phải điền tường minh trong từng phần tử của mảng đầu vào',
            ),
            B(
              'It cannot execute inside <code>$transaction</code>, because Prisma treats a multi-row <code>INSERT</code> as an implicit transaction and rejects nesting it inside another one',
              'Nó không chạy được bên trong <code>$transaction</code>, vì Prisma coi lệnh <code>INSERT</code> nhiều dòng là giao dịch ngầm sẵn rồi và từ chối lồng nó vào giao dịch khác',
            ),
            B(
              'It caps batches at 1,000 rows per call, so larger imports must be chunked manually before using <code>skipDuplicates</code>',
              'Nó giới hạn cứng 1.000 hàng mỗi lời gọi, nên lượt nhập lớn phải tự chia lô tay trước khi dùng <code>skipDuplicates</code>',
            ),
            B(
              'It supports no nested relation writes and returns only <code>{ count }</code>, so you use <code>createManyAndReturn</code> to get new parent ids before inserting children',
              'Nó không hỗ trợ ghi lồng quan hệ và chỉ trả về <code>{ count }</code>, nên bạn cần <code>createManyAndReturn</code> để lấy các id cha mới sinh trước khi chèn hàng con',
            ),
          ],
          correct: 3,
          explanation: EX(
            'The two limits are relations and return values, and both are worked around by the same shape: <code>createManyAndReturn</code> the parents selecting <code>{ id, email }</code>, build a <code>Map</code> from a natural key to the new id, then <code>createMany</code> the children with the foreign keys filled in. Two statements instead of five thousand transactions. Schema defaults are applied normally, and it does run inside <code>$transaction</code> — measured, <code>createMany</code> is itself wrapped in <code>BEGIN</code>/<code>COMMIT</code>. There is no 1,000-row cap either; Prisma chunks internally because PostgreSQL caps a statement at 65,535 bind parameters. Worth knowing alongside: <code>skipDuplicates: true</code> appends <code>ON CONFLICT DO NOTHING</code>, so a colliding row is skipped instead of rolling back the whole batch — measured, inserting two tags where one already existed returned <code>{ count: 1 }</code>.',
            'Hai giới hạn là quan hệ và giá trị trả về, và cả hai được vòng qua bằng cùng một hình dạng: <code>createManyAndReturn</code> các hàng cha với <code>select: { id, email }</code>, dựng một <code>Map</code> từ một khoá tự nhiên sang id mới, rồi <code>createMany</code> các hàng con với khoá ngoại đã điền sẵn. Hai câu lệnh thay cho năm nghìn giao dịch. Giá trị mặc định trong lược đồ vẫn được áp bình thường, và nó CHẠY được bên trong <code>$transaction</code> — đo thật, bản thân <code>createMany</code> đã được bọc trong <code>BEGIN</code>/<code>COMMIT</code>. Cũng không có trần 1.000 hàng nào; Prisma tự cắt lô bên trong vì PostgreSQL giới hạn một câu lệnh ở 65.535 tham số ràng buộc. Đáng biết kèm theo: <code>skipDuplicates: true</code> gắn thêm <code>ON CONFLICT DO NOTHING</code>, nên một hàng đụng độ bị bỏ qua thay vì cuộn lại cả lô — đo thật, chèn hai thẻ mà một cái đã tồn tại thì trả về <code>{ count: 1 }</code>.',
          ),
        }),

        mcq({
          prompt: B(
            'Two ways of saying "make sure this row exists" were each run twenty times in parallel, from a clean table, on Prisma 6.19.3:' + code(
              "A  prisma.tag.upsert({ where: { name: 'up' },\n" +
              "                       update: { name: 'up' }, create: { name: 'up' } })\n" +
              '   -> {"ok":20}     rows in table: 1\n\n' +
              "B  prisma.post.create({ data: { ..., tags: { connectOrCreate:\n" +
              "       [{ where: { name: 'race' }, create: { name: 'race' } }] } } })\n" +
              '   -> {"P2002":19,"ok":1}   rows in table: 1',
            ) + 'Why does one hold and the other not?',
            'Hai cách nói "bảo đảm hàng này tồn tại", mỗi cách chạy hai mươi lần song song từ một bảng sạch, trên Prisma 6.19.3:' + code(
              "A  prisma.tag.upsert({ where: { name: 'up' },\n" +
              "                       update: { name: 'up' }, create: { name: 'up' } })\n" +
              '   -> {"ok":20}     số hàng trong bảng: 1\n\n' +
              "B  prisma.post.create({ data: { ..., tags: { connectOrCreate:\n" +
              "       [{ where: { name: 'race' }, create: { name: 'race' } }] } } })\n" +
              '   -> {"P2002":19,"ok":1}   số hàng trong bảng: 1',
            ) + 'Vì sao một cái đứng vững còn cái kia thì không?',
          ),
          options: [
            B(
              'Call A holds because <code>upsert</code> acquires a table-level exclusive lock until commit, whereas <code>connectOrCreate</code> takes no locks at all to stay non-blocking',
              'Cách A đứng vững vì <code>upsert</code> lấy khoá độc quyền trên toàn bảng cho tới khi commit, còn <code>connectOrCreate</code> không lấy khoá nào để tránh chặn nhau',
            ),
            B(
              'Call B failed because a unique constraint on <code>Tag.name</code> conflicts with many-to-many join inserts; dropping that constraint lets all twenty calls succeed cleanly',
              'Cách B hỏng vì ràng buộc duy nhất trên <code>Tag.name</code> xung đột với phép chèn bảng nối nhiều–nhiều; bỏ ràng buộc đó đi thì cả hai mươi lượt đều chạy thông',
            ),
            B(
              'Call A compiles to one native <code>ON CONFLICT DO UPDATE</code>, whereas B reads then inserts, so 19 of 20 lose the race with <code>P2002</code>',
              'Cách A biên dịch thành một lệnh gốc <code>ON CONFLICT DO UPDATE</code>, còn B đọc rồi mới chèn nên 19 trên 20 lượt thua cuộc đua và nhận <code>P2002</code>',
            ),
            B(
              'Both approaches are equally race-safe; the nineteen <code>P2002</code> errors came from exhausting the connection pool when twenty parallel requests hit the engine together',
              'Cả hai cách đều an toàn trước tranh chấp như nhau; mười chín lỗi <code>P2002</code> xuất phát từ việc cạn connection pool khi hai mươi request ập vào engine cùng lúc',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Read the two logs and the difference is visible without any theory. <code>upsert</code> with a single unique field in <code>where</code> and no nested writes compiles to one <code>ON CONFLICT DO UPDATE</code>, and one statement cannot race with itself. <code>connectOrCreate</code> is read-then-decide-then-write, so it is a race by construction — the constraint saved the DATA (one row, not twenty) but nineteen requests still failed. That is acceptable in a low-traffic admin flow and not acceptable on a hot path: catch <code>P2002</code> and retry once, or pre-create your tag vocabulary. And know that <code>upsert</code> itself falls back to the racy shape when it cannot use the native form — measured, an upsert carrying a nested <code>create</code> logged <code>BEGIN</code>, a <code>SELECT</code>, then the inserts. Read the log to find out which one you got.',
            'Đọc hai đoạn log là thấy khác biệt mà chẳng cần lý thuyết nào. <code>upsert</code> với một trường unique đơn trong <code>where</code> và không có phép ghi lồng thì biên dịch thành một câu <code>ON CONFLICT DO UPDATE</code>, và một câu lệnh thì không thể tự đua với chính nó. Còn <code>connectOrCreate</code> là đọc-rồi-quyết-rồi-ghi, nên nó là một cuộc đua ngay từ trong cấu tạo — ràng buộc đã cứu DỮ LIỆU (một hàng chứ không phải hai mươi) nhưng mười chín request vẫn hỏng. Điều đó chấp nhận được ở một luồng quản trị ít lưu lượng và không chấp nhận được ở một đường nóng: hãy bắt <code>P2002</code> và thử lại một lần, hoặc tạo sẵn bộ từ vựng thẻ. Và hãy biết rằng chính <code>upsert</code> cũng rơi về hình dạng có đua khi nó không dùng được dạng gốc — đo thật, một lời gọi upsert mang theo <code>create</code> lồng đã ghi log <code>BEGIN</code>, một <code>SELECT</code>, rồi mới tới các lệnh chèn. Hãy đọc log để biết bạn nhận được cái nào.',
          ),
        }),

        mcq({
          prompt: B(
            'Two guarded state transitions, run on Prisma 6.19.3, with the logged SQL and the return value:' + code(
              "const r = await prisma.post.updateMany({\n" +
              '  where: { id: 2, published: false },\n' +
              '  data:  { published: true },\n' +
              '});',
            ) + code(
              'BEGIN\n' +
              'UPDATE "Post" SET "published" = $1 WHERE ("Post"."id" = $2 AND "Post"."published" = $3)\n' +
              'COMMIT\n' +
              'first call  -> { count: 1 }\n' +
              'second call -> { count: 0 }',
            ) + 'What makes this pattern better than reading the row and branching in JavaScript?',
            'Hai phép chuyển trạng thái có canh gác, chạy trên Prisma 6.19.3, kèm SQL trong log và giá trị trả về:' + code(
              "const r = await prisma.post.updateMany({\n" +
              '  where: { id: 2, published: false },\n' +
              '  data:  { published: true },\n' +
              '});',
            ) + code(
              'BEGIN\n' +
              'UPDATE "Post" SET "published" = $1 WHERE ("Post"."id" = $2 AND "Post"."published" = $3)\n' +
              'COMMIT\n' +
              'lời gọi thứ nhất -> { count: 1 }\n' +
              'lời gọi thứ hai  -> { count: 0 }',
            ) + 'Điều gì làm khuôn này tốt hơn việc đọc hàng ra rồi rẽ nhánh trong JavaScript?',
          ),
          options: [
            B(
              'It throws <code>P2025</code> when the guard fails, letting an Express error middleware return 409 without inspecting the result',
              'Nó ném <code>P2025</code> khi điều kiện sai, giúp middleware lỗi của Express trả về 409 mà không cần đọc kết quả',
            ),
            B(
              'It upgrades automatically to <code>Serializable</code> isolation because <code>updateMany</code> opens its own transaction, which is what prevents concurrent requests from interleaving',
              'Nó tự nâng lên mức cô lập <code>Serializable</code> vì <code>updateMany</code> tự mở giao dịch riêng, và đó là thứ ngăn các request đồng thời chen vào giữa',
            ),
            B(
              'It returns the updated row directly, allowing the route handler to diff the before and after fields and verify whether the state transition really took place',
              'Nó trả về trực tiếp hàng vừa cập nhật, giúp route handler so sánh các trường trước và sau rồi xác nhận xem phép chuyển trạng thái có thật sự xảy ra không',
            ),
            B(
              'Check and update happen in one statement so nothing interleaves; <code>count === 0</code> cleanly signals a failed guard, just like <code>stock: { gt: 0 }</code>',
              'Phép kiểm và phép ghi gộp trong một câu lệnh nên không gì chen vào được; <code>count === 0</code> báo rõ điều kiện trượt, hệt như canh kho bằng <code>stock: { gt: 0 }</code>',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Putting the precondition in the <code>where</code> collapses "check" and "act" into a single statement, which is the cheapest correct answer to a whole class of race conditions. Note the two traps that come with it. <code>updateMany</code> never throws for a miss — <code>{ count: 0 }</code> is a normal answer, so a handler that reports success must inspect the count itself; this is the mirror image of <code>update</code>, which throws <code>P2025</code>, and it is exactly why people reach for <code>updateMany</code> "to avoid the exception" and then never notice their update stopped working. And it returns a count, not rows: use <code>updateManyAndReturn</code> when you need the rows back, which measured as one <code>UPDATE … RETURNING</code>.',
            'Đặt điều kiện tiên quyết vào <code>where</code> là gộp "kiểm" và "làm" thành một câu lệnh duy nhất — câu trả lời đúng rẻ nhất cho cả một họ tình huống tranh chấp. Nhưng để ý hai cái bẫy đi kèm. <code>updateMany</code> không bao giờ ném lỗi khi trượt — <code>{ count: 0 }</code> là một câu trả lời bình thường, nên handler nào báo thành công thì phải tự soi con số đếm; đây là hình ảnh soi gương của <code>update</code>, thứ ném <code>P2025</code>, và đó chính là lý do người ta tìm tới <code>updateMany</code> "cho khỏi bị ngoại lệ" rồi chẳng bao giờ nhận ra bản cập nhật của mình đã ngừng chạy. Và nó trả về một con số đếm chứ không phải các hàng: cần hàng thì dùng <code>updateManyAndReturn</code>, thứ đo ra là một câu <code>UPDATE … RETURNING</code>.',
          ),
        }),

        mcq({
          prompt: B(
            'Two ways to keep a password hash out of API responses:' + code(
              "const prisma = new PrismaClient({ omit: { user: { password: true } } });\n" +
              '// ... and at the one place that needs it:\n' +
              'const forLogin = await prisma.user.findUnique({ where: { email }, omit: { password: false } });',
            ) + code(
              'const safe = await prisma.user.findMany({\n' +
              '  select: { id: true, email: true, fullName: true, avatarUrl: true, bio: true },\n' +
              '});',
            ) + 'Which comparison is correct?',
            'Hai cách giữ một chuỗi băm mật khẩu khỏi lọt vào phản hồi API:' + code(
              "const prisma = new PrismaClient({ omit: { user: { password: true } } });\n" +
              '// ... và ở đúng một chỗ cần tới nó:\n' +
              'const forLogin = await prisma.user.findUnique({ where: { email }, omit: { password: false } });',
            ) + code(
              'const safe = await prisma.user.findMany({\n' +
              '  select: { id: true, email: true, fullName: true, avatarUrl: true, bio: true },\n' +
              '});',
            ) + 'So sánh nào ĐÚNG?',
          ),
          options: [
            B(
              'The <code>select</code> list is safer because <code>omit</code> strips fields inside Prisma Client after fetching the row, so only <code>select</code> keeps the hash off the database wire',
              'Danh sách <code>select</code> an toàn hơn vì <code>omit</code> chỉ lọc bớt trường trong Prisma Client sau khi hàng đã về, nên chỉ <code>select</code> mới giữ chuỗi băm khỏi đường truyền',
            ),
            B(
              'Global <code>omit</code> makes safe output the default with a visible opt-in and auto-includes new columns, whereas every <code>select</code> list must be updated as columns are added',
              '<code>omit</code> toàn cục biến đầu ra an toàn thành mặc định kèm ngoại lệ rõ ràng và tự nhận cột mới, còn danh sách <code>select</code> phải sửa tay mỗi khi thêm cột',
            ),
            B(
              'They are interchangeable and can be combined at one query level to pick fields with <code>select</code> while omitting another',
              'Hai cách thay nhau được và kết hợp chung ở cùng một tầng để chọn cột bằng <code>select</code> kèm bỏ một trường khác',
            ),
            B(
              '<code>omit: { password: false }</code> is ignored at runtime — once a field is omitted globally it cannot be re-enabled, so login requires constructing a second client',
              '<code>omit: { password: false }</code> bị bỏ qua lúc chạy — một khi trường đã bị omit toàn cục thì không bật lại được, nên luồng đăng nhập buộc phải tạo client thứ hai',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Measured: with a global omit in place, <code>findFirst()</code> returned the row without the column, and <code>omit: { name: false }</code> at one call site brought it back — the opt-in works, and the logged SQL selects the column only in that second case. The argument for it is not that <code>select</code> is unsafe; it is that <code>select</code> is a whitelist you must maintain forever, and the failure mode is a field added six months later that nobody remembers to exclude. Default-safe with a visible exception is the better shape. One rule to remember: <code>omit</code> and <code>select</code> are mutually exclusive at one level, exactly like <code>include</code> and <code>select</code>, and combining them is a runtime error — <em>Please either use <code>omit</code> or <code>select</code>, but not both at the same time.</em>',
            'Đo thật: với omit toàn cục đang bật, <code>findFirst()</code> trả về hàng thiếu cột đó, và <code>omit: { name: false }</code> ở một chỗ gọi thì kéo nó về — phép bật lại có tác dụng, và SQL trong log chỉ chọn cột đó ở đúng trường hợp thứ hai. Lý lẽ ủng hộ nó không phải là <code>select</code> mất an toàn; mà là <code>select</code> là một danh sách trắng bạn phải nuôi mãi mãi, và kiểu hỏng của nó là một trường thêm vào sáu tháng sau mà chẳng ai nhớ phải loại ra. Mặc định an toàn kèm một ngoại lệ nhìn thấy được là hình dạng tốt hơn. Một luật cần nhớ: <code>omit</code> và <code>select</code> loại trừ nhau ở cùng một tầng, y hệt <code>include</code> với <code>select</code>, và dùng chung là một lỗi lúc chạy — <em>Please either use <code>omit</code> or <code>select</code>, but not both at the same time.</em>',
          ),
        }),

        // ── 2 câu lập trình ─────────────────────────────────────────────
        codeQ({
          points: 5,
          prompt: B(
            '<p><b>Q31 — Rebuild what <code>include</code> returns, and count the statements (chapters 1 and 4).</b> Three flat arrays stand in for three tables. Implement two functions that reproduce, on plain data, what Prisma Client does with <code>include</code>, <code>select</code> and <code>_count</code>.</p>' +
            '<ul>' +
            '<li><code>plan(spec)</code> — the tables Prisma would query, <b>one entry per statement</b>, in the order the statements are issued. The root model is always first. Every relation reached through <code>include</code> or <code>select</code> adds one entry, walked in declaration order and recursing into a relation as soon as you reach it. <b><code>_count</code> adds no entry at all</b> — it is folded into its parent statement as a join.</li>' +
            '<li><code>build(spec)</code> — the array of rows, shaped exactly as asked. Under <code>include</code>, a row has <b>every scalar</b> of the model plus the named relations. Under <code>select</code>, a row has <b>only the named keys</b>. A relation named with <code>true</code> means "all of its scalars, no relations of its own". <code>_count</code> becomes <code>{ _count: { &lt;relation&gt;: N } }</code>, where N is the number of children.</li>' +
            '</ul>' +
            '<p>Keys must appear in the order they are declared in the spec (for <code>select</code>) or scalars-then-relations (for <code>include</code>) — the printing loop compares JSON text, so key order matters. <code>REL</code> maps a relation name to its child table and the foreign-key column, and every foreign key points at the parent\'s <code>id</code>. Keep the given data and the printing loop exactly as they are, and do not require anything.</p>',

            '<p><b>Câu 31 — Dựng lại thứ <code>include</code> trả về, và đếm số câu lệnh (chương 1 và 4).</b> Ba mảng phẳng đóng vai ba cái bảng. Hãy cài đặt hai hàm tái hiện, trên dữ liệu thuần, đúng thứ Prisma Client làm với <code>include</code>, <code>select</code> và <code>_count</code>.</p>' +
            '<ul>' +
            '<li><code>plan(spec)</code> — danh sách bảng mà Prisma sẽ truy vấn, <b>mỗi câu lệnh một mục</b>, theo đúng thứ tự các câu lệnh được gửi đi. Model gốc luôn đứng đầu. Mỗi quan hệ với tới qua <code>include</code> hay <code>select</code> thêm một mục, duyệt theo thứ tự khai báo và đệ quy vào một quan hệ ngay khi chạm tới nó. <b><code>_count</code> KHÔNG thêm mục nào</b> — nó được gộp vào câu lệnh của cha dưới dạng một phép nối.</li>' +
            '<li><code>build(spec)</code> — mảng các hàng, nắn đúng hình dạng được xin. Dưới <code>include</code>, một hàng có <b>mọi trường vô hướng</b> của model cộng thêm các quan hệ được gọi tên. Dưới <code>select</code>, một hàng <b>chỉ có những khoá được gọi tên</b>. Một quan hệ nêu bằng <code>true</code> nghĩa là "mọi trường vô hướng của nó, không kèm quan hệ nào của riêng nó". <code>_count</code> thành <code>{ _count: { &lt;tên quan hệ&gt;: N } }</code>, với N là số hàng con.</li>' +
            '</ul>' +
            '<p>Các khoá phải xuất hiện theo đúng thứ tự khai báo trong spec (với <code>select</code>) hoặc vô-hướng-rồi-quan-hệ (với <code>include</code>) — vòng lặp in so sánh văn bản JSON nên thứ tự khoá có ý nghĩa. <code>REL</code> ánh xạ tên quan hệ sang bảng con và cột khoá ngoại, và mọi khoá ngoại đều trỏ vào <code>id</code> của cha. Giữ nguyên phần dữ liệu cho sẵn và vòng lặp in kết quả, và không require thư viện nào.</p>',
          ),
          language: 'javascript',
          starterCode:
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'const DB = {\n' +
            '  User: [\n' +
            "    { id: 1, email: 'an@x.com',   name: 'An'   },\n" +
            "    { id: 2, email: 'binh@x.com', name: 'Binh' },\n" +
            "    { id: 3, email: 'chi@x.com',  name: null   },\n" +
            '  ],\n' +
            '  Post: [\n' +
            "    { id: 10, title: 'A', authorId: 1 },\n" +
            "    { id: 11, title: 'B', authorId: 1 },\n" +
            "    { id: 12, title: 'C', authorId: 2 },\n" +
            '  ],\n' +
            '  Comment: [\n' +
            "    { id: 100, body: 'x', postId: 10 },\n" +
            "    { id: 101, body: 'y', postId: 12 },\n" +
            '  ],\n' +
            '};\n' +
            'const REL = {\n' +
            "  posts:    { model: 'Post',    fk: 'authorId' },\n" +
            "  comments: { model: 'Comment', fk: 'postId'   },\n" +
            '};\n\n' +
            '// ── VIẾT LỜI GIẢI CỦA BẠN Ở ĐÂY ────────────────────────────────────────\n' +
            'function plan(spec) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            'function build(spec) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'const SPECS = [\n' +
            "  ['bare',         { model: 'User' }],\n" +
            "  ['inc-posts',    { model: 'User', include: { posts: true } }],\n" +
            "  ['inc-2-levels', { model: 'User', include: { posts: { include: { comments: true } } } }],\n" +
            "  ['count-only',   { model: 'User', include: { _count: { select: { posts: true } } } }],\n" +
            "  ['inc+count',    { model: 'User', include: { posts: true, _count: { select: { posts: true } } } }],\n" +
            "  ['sel-nested',   { model: 'User', select: { id: true, posts: { select: { title: true } } } }],\n" +
            "  ['sel-scalars',  { model: 'User', select: { id: true, email: true } }],\n" +
            "  ['from-post',    { model: 'Post', include: { comments: true } }],\n" +
            '];\n' +
            'for (const [name, spec] of SPECS) {\n' +
            "  console.log(name + ' -> ' + JSON.stringify(plan(spec)));\n" +
            "  console.log('   ' + JSON.stringify(build(spec)));\n" +
            '}\n',
          expectedOutput:
            'bare -> ["User"]\n' +
            '   [{"id":1,"email":"an@x.com","name":"An"},{"id":2,"email":"binh@x.com","name":"Binh"},{"id":3,"email":"chi@x.com","name":null}]\n' +
            'inc-posts -> ["User","Post"]\n' +
            '   [{"id":1,"email":"an@x.com","name":"An","posts":[{"id":10,"title":"A","authorId":1},{"id":11,"title":"B","authorId":1}]},{"id":2,"email":"binh@x.com","name":"Binh","posts":[{"id":12,"title":"C","authorId":2}]},{"id":3,"email":"chi@x.com","name":null,"posts":[]}]\n' +
            'inc-2-levels -> ["User","Post","Comment"]\n' +
            '   [{"id":1,"email":"an@x.com","name":"An","posts":[{"id":10,"title":"A","authorId":1,"comments":[{"id":100,"body":"x","postId":10}]},{"id":11,"title":"B","authorId":1,"comments":[]}]},{"id":2,"email":"binh@x.com","name":"Binh","posts":[{"id":12,"title":"C","authorId":2,"comments":[{"id":101,"body":"y","postId":12}]}]},{"id":3,"email":"chi@x.com","name":null,"posts":[]}]\n' +
            'count-only -> ["User"]\n' +
            '   [{"id":1,"email":"an@x.com","name":"An","_count":{"posts":2}},{"id":2,"email":"binh@x.com","name":"Binh","_count":{"posts":1}},{"id":3,"email":"chi@x.com","name":null,"_count":{"posts":0}}]\n' +
            'inc+count -> ["User","Post"]\n' +
            '   [{"id":1,"email":"an@x.com","name":"An","posts":[{"id":10,"title":"A","authorId":1},{"id":11,"title":"B","authorId":1}],"_count":{"posts":2}},{"id":2,"email":"binh@x.com","name":"Binh","posts":[{"id":12,"title":"C","authorId":2}],"_count":{"posts":1}},{"id":3,"email":"chi@x.com","name":null,"posts":[],"_count":{"posts":0}}]\n' +
            'sel-nested -> ["User","Post"]\n' +
            '   [{"id":1,"posts":[{"title":"A"},{"title":"B"}]},{"id":2,"posts":[{"title":"C"}]},{"id":3,"posts":[]}]\n' +
            'sel-scalars -> ["User"]\n' +
            '   [{"id":1,"email":"an@x.com"},{"id":2,"email":"binh@x.com"},{"id":3,"email":"chi@x.com"}]\n' +
            'from-post -> ["Post","Comment"]\n' +
            '   [{"id":10,"title":"A","authorId":1,"comments":[{"id":100,"body":"x","postId":10}]},{"id":11,"title":"B","authorId":1,"comments":[]},{"id":12,"title":"C","authorId":2,"comments":[{"id":101,"body":"y","postId":12}]}]',
          sampleSolution:
            'function plan(spec) {\n' +
            '  const out = [spec.model];\n' +
            '  const walk = (node) => {\n' +
            '    const kids = node.include ?? node.select ?? {};\n' +
            '    for (const [key, val] of Object.entries(kids)) {\n' +
            "      if (key === '_count' || !REL[key]) continue;   // _count là JOIN, không phải câu lệnh\n" +
            '      out.push(REL[key].model);\n' +
            "      if (val && typeof val === 'object') walk({ model: REL[key].model, ...val });\n" +
            '    }\n' +
            '  };\n' +
            '  walk(spec);\n' +
            '  return out;\n' +
            '}\n\n' +
            'function build(spec) {\n' +
            '  const shape = (model, row, node) => {\n' +
            '    const kids = node.include ?? node.select ?? {};\n' +
            '    const res = {};\n' +
            '    if (node.select) {\n' +
            '      for (const [k, v] of Object.entries(kids)) {\n' +
            "        if (k === '_count' || REL[k] || !v) continue;\n" +
            '        res[k] = row[k];\n' +
            '      }\n' +
            '    } else {\n' +
            '      for (const k of Object.keys(row)) res[k] = row[k];   // include: mọi cột\n' +
            '    }\n' +
            '    for (const [key, val] of Object.entries(kids)) {\n' +
            "      if (key === '_count') {\n" +
            '        res._count = {};\n' +
            '        for (const [rk, on] of Object.entries(val.select ?? {})) {\n' +
            '          if (!on || !REL[rk]) continue;\n' +
            '          res._count[rk] = DB[REL[rk].model].filter((c) => c[REL[rk].fk] === row.id).length;\n' +
            '        }\n' +
            '        continue;\n' +
            '      }\n' +
            '      if (!REL[key]) continue;\n' +
            '      const { model: cm, fk } = REL[key];\n' +
            "      const sub = val && typeof val === 'object' ? val : {};\n" +
            '      res[key] = DB[cm].filter((c) => c[fk] === row.id).map((c) => shape(cm, c, sub));\n' +
            '    }\n' +
            '    return res;\n' +
            '  };\n' +
            '  return DB[spec.model].map((r) => shape(spec.model, r, spec));\n' +
            '}\n',
        }),

        codeQ({
          points: 5,
          prompt: B(
            '<p><b>Q32 — Which error code does each call produce? (chapters 3 and 4).</b> Implement <code>run(ops)</code>, a model of Prisma Client\'s find / write semantics over three tables, and return what each operation answers.</p>' +
            '<p>Every op is a tuple. The results, as strings:</p>' +
            '<ul>' +
            '<li><code>[\'create\', model, row]</code> — <code>\'ok\'</code>. If any unique field already holds that value, <code>\'P2002:&lt;field&gt;\'</code>; <code>id</code> counts as unique and is checked FIRST, then the fields of <code>uniques</code> in order. If the model has a foreign key whose parent row does not exist, <code>\'P2003\'</code>. <b>A uniqueness violation is reported even when the foreign key is also bad</b> — measured, that is what PostgreSQL does.</li>' +
            '<li><code>[\'findUnique\', model, id]</code> — <code>\'row\'</code> or <code>\'null\'</code>.</li>' +
            '<li><code>[\'findUniqueOrThrow\', model, id]</code> — <code>\'row\'</code> or <code>\'P2025\'</code>.</li>' +
            '<li><code>[\'update\', model, id]</code> — <code>\'ok\'</code> or <code>\'P2025\'</code>.</li>' +
            '<li><code>[\'updateMany\', model, ids]</code> — <code>\'count=N\'</code>, N being how many of those ids exist. Never throws.</li>' +
            '<li><code>[\'delete\', model, id]</code> — <code>\'P2025\'</code> if the row is absent. Otherwise apply the referential actions: a child relation declared <code>Restrict</code> that still has rows gives <code>\'P2003\'</code> and nothing is removed; one declared <code>Cascade</code> removes its children first, recursively. Then <code>\'ok\'</code>.</li>' +
            '<li><code>[\'deleteMany\', model, ids]</code> — <code>\'count=N\'</code>, N being how many rows were actually removed. Never throws; ids that are absent simply do not count.</li>' +
            '<li><code>[\'upsert\', model, field, value]</code> — <code>\'updated\'</code> if a row already has that value in that field, otherwise <code>\'created\'</code> (give the new row <code>id</code> = one more than the largest id currently in that table, or 1 when it is empty).</li>' +
            '</ul>' +
            '<p>Return <code>{ out, sizes }</code>: <code>out</code> is the array of result strings in order, and <code>sizes</code> is <code>{ User, Post, Comment }</code> with the final row count of each. Start from three empty tables. Keep the given data and the printing block exactly as they are.</p>',

            '<p><b>Câu 32 — Mỗi lời gọi đẻ ra mã lỗi nào? (chương 3 và 4).</b> Hãy cài đặt <code>run(ops)</code> — một mô hình ngữ nghĩa đọc/ghi của Prisma Client trên ba bảng — và trả về câu trả lời của từng thao tác.</p>' +
            '<p>Mỗi thao tác là một tuple. Kết quả, dưới dạng chuỗi:</p>' +
            '<ul>' +
            '<li><code>[\'create\', model, row]</code> — <code>\'ok\'</code>. Nếu một trường unique nào đó đã giữ giá trị ấy thì <code>\'P2002:&lt;tên trường&gt;\'</code>; <code>id</code> cũng tính là unique và được kiểm TRƯỚC, rồi mới tới các trường trong <code>uniques</code> theo thứ tự. Nếu model có khoá ngoại mà hàng cha không tồn tại thì <code>\'P2003\'</code>. <b>Vi phạm tính duy nhất được báo kể cả khi khoá ngoại cũng sai</b> — đo thật, PostgreSQL làm đúng như vậy.</li>' +
            '<li><code>[\'findUnique\', model, id]</code> — <code>\'row\'</code> hoặc <code>\'null\'</code>.</li>' +
            '<li><code>[\'findUniqueOrThrow\', model, id]</code> — <code>\'row\'</code> hoặc <code>\'P2025\'</code>.</li>' +
            '<li><code>[\'update\', model, id]</code> — <code>\'ok\'</code> hoặc <code>\'P2025\'</code>.</li>' +
            '<li><code>[\'updateMany\', model, ids]</code> — <code>\'count=N\'</code>, N là số id trong danh sách đang tồn tại. Không bao giờ ném lỗi.</li>' +
            '<li><code>[\'delete\', model, id]</code> — <code>\'P2025\'</code> nếu hàng không có. Còn không thì áp các hành vi tham chiếu: một quan hệ con khai <code>Restrict</code> mà vẫn còn hàng thì trả <code>\'P2003\'</code> và không xoá gì cả; quan hệ khai <code>Cascade</code> thì xoá con trước, đệ quy. Xong thì <code>\'ok\'</code>.</li>' +
            '<li><code>[\'deleteMany\', model, ids]</code> — <code>\'count=N\'</code>, N là số hàng thật sự bị xoá. Không bao giờ ném lỗi; id nào không có thì đơn giản là không được tính.</li>' +
            '<li><code>[\'upsert\', model, field, value]</code> — <code>\'updated\'</code> nếu đã có hàng mang giá trị ấy ở trường ấy, không thì <code>\'created\'</code> (cấp cho hàng mới <code>id</code> bằng id lớn nhất hiện có trong bảng cộng một, hoặc 1 khi bảng rỗng).</li>' +
            '</ul>' +
            '<p>Trả về <code>{ out, sizes }</code>: <code>out</code> là mảng chuỗi kết quả theo đúng thứ tự, còn <code>sizes</code> là <code>{ User, Post, Comment }</code> với số hàng cuối cùng của từng bảng. Bắt đầu từ ba bảng rỗng. Giữ nguyên phần dữ liệu cho sẵn và khối in kết quả.</p>',
          ),
          language: 'javascript',
          starterCode:
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'const SCHEMA = {\n' +
            "  User:    { uniques: ['email'] },\n" +
            "  Post:    { uniques: ['slug'], fk: { column: 'authorId', parent: 'User', onDelete: 'Restrict' } },\n" +
            "  Comment: { uniques: [],       fk: { column: 'postId',   parent: 'Post', onDelete: 'Cascade'  } },\n" +
            '};\n' +
            'const OPS = [\n' +
            "  ['create',            'User',    { id: 1,   email: 'an@x.com' }],\n" +
            "  ['create',            'User',    { id: 2,   email: 'an@x.com' }],\n" +
            "  ['create',            'User',    { id: 2,   email: 'binh@x.com' }],\n" +
            "  ['create',            'Post',    { id: 10,  slug: 'p1', authorId: 1 }],\n" +
            "  ['create',            'Post',    { id: 11,  slug: 'p1', authorId: 2 }],\n" +
            "  ['create',            'Post',    { id: 11,  slug: 'p2', authorId: 9 }],\n" +
            "  ['create',            'Post',    { id: 11,  slug: 'p2', authorId: 2 }],\n" +
            "  ['create',            'Comment', { id: 100, postId: 10 }],\n" +
            "  ['create',            'Comment', { id: 101, postId: 10 }],\n" +
            "  ['findUnique',        'User',    9],\n" +
            "  ['findUniqueOrThrow', 'User',    9],\n" +
            "  ['update',            'User',    9],\n" +
            "  ['update',            'User',    1],\n" +
            "  ['updateMany',        'User',    [7, 8, 9]],\n" +
            "  ['updateMany',        'User',    [1, 2, 9]],\n" +
            "  ['delete',            'User',    1],\n" +
            "  ['delete',            'Post',    10],\n" +
            "  ['delete',            'User',    1],\n" +
            "  ['delete',            'Post',    10],\n" +
            "  ['deleteMany',        'Comment', [100, 101]],\n" +
            "  ['upsert',            'User',    'email', 'binh@x.com'],\n" +
            "  ['upsert',            'User',    'email', 'chi@x.com'],\n" +
            '];\n\n' +
            '// ── VIẾT LỜI GIẢI CỦA BẠN Ở ĐÂY ────────────────────────────────────────\n' +
            'function run(ops) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'const { out, sizes } = run(OPS);\n' +
            "OPS.forEach((o, i) => console.log(String(i + 1).padStart(2, '0') + ' ' + o[0] + ' ' + o[1] + ' -> ' + out[i]));\n" +
            "console.log('sizes=' + JSON.stringify(sizes));\n",
          expectedOutput:
            '01 create User -> ok\n' +
            '02 create User -> P2002:email\n' +
            '03 create User -> ok\n' +
            '04 create Post -> ok\n' +
            '05 create Post -> P2002:slug\n' +
            '06 create Post -> P2003\n' +
            '07 create Post -> ok\n' +
            '08 create Comment -> ok\n' +
            '09 create Comment -> ok\n' +
            '10 findUnique User -> null\n' +
            '11 findUniqueOrThrow User -> P2025\n' +
            '12 update User -> P2025\n' +
            '13 update User -> ok\n' +
            '14 updateMany User -> count=0\n' +
            '15 updateMany User -> count=2\n' +
            '16 delete User -> P2003\n' +
            '17 delete Post -> ok\n' +
            '18 delete User -> ok\n' +
            '19 delete Post -> P2025\n' +
            '20 deleteMany Comment -> count=0\n' +
            '21 upsert User -> updated\n' +
            '22 upsert User -> created\n' +
            'sizes={"User":2,"Post":1,"Comment":0}',
          sampleSolution:
            'function run(ops) {\n' +
            '  const db = { User: [], Post: [], Comment: [] };\n' +
            '  const out = [];\n\n' +
            '  const find = (m, id) => db[m].find((r) => r.id === id);\n' +
            '  const dupField = (m, row) =>\n' +
            "    SCHEMA[m].uniques.find((f) => db[m].some((r) => r[f] === row[f])) ?? null;\n" +
            '  const children = (m, id) =>\n' +
            '    Object.entries(SCHEMA)\n' +
            '      .filter(([, s]) => s.fk && s.fk.parent === m)\n' +
            '      .map(([cm, s]) => [cm, s, db[cm].filter((r) => r[s.fk.column] === id)]);\n\n' +
            '  // Trả về mã lỗi nếu bị chặn, null nếu xoá xong.\n' +
            '  const removeRow = (m, id) => {\n' +
            '    for (const [cm, s, kids] of children(m, id)) {\n' +
            '      if (!kids.length) continue;\n' +
            "      if (s.fk.onDelete === 'Restrict') return 'P2003';\n" +
            '      for (const k of kids) { const r = removeRow(cm, k.id); if (r) return r; }\n' +
            '    }\n' +
            '    db[m] = db[m].filter((r) => r.id !== id);\n' +
            '    return null;\n' +
            '  };\n\n' +
            '  for (const [op, model, a, b] of ops) {\n' +
            "    if (op === 'create') {\n" +
            "      if (find(model, a.id)) { out.push('P2002:id'); continue; }\n" +
            '      const dup = dupField(model, a);\n' +
            "      if (dup) { out.push('P2002:' + dup); continue; }   // unique thắng FK\n" +
            '      const fk = SCHEMA[model].fk;\n' +
            "      if (fk && !find(fk.parent, a[fk.column])) { out.push('P2003'); continue; }\n" +
            '      db[model].push({ ...a });\n' +
            "      out.push('ok');\n" +
            '      continue;\n' +
            '    }\n' +
            "    if (op === 'findUnique')        { out.push(find(model, a) ? 'row' : 'null'); continue; }\n" +
            "    if (op === 'findUniqueOrThrow') { out.push(find(model, a) ? 'row' : 'P2025'); continue; }\n" +
            "    if (op === 'update')            { out.push(find(model, a) ? 'ok' : 'P2025'); continue; }\n" +
            "    if (op === 'updateMany')        { out.push('count=' + a.filter((id) => find(model, id)).length); continue; }\n" +
            "    if (op === 'delete') {\n" +
            "      if (!find(model, a)) { out.push('P2025'); continue; }\n" +
            "      out.push(removeRow(model, a) ?? 'ok');\n" +
            '      continue;\n' +
            '    }\n' +
            "    if (op === 'deleteMany') {\n" +
            '      let n = 0;\n' +
            '      for (const id of a) { if (find(model, id) && !removeRow(model, id)) n++; }\n' +
            "      out.push('count=' + n);\n" +
            '      continue;\n' +
            '    }\n' +
            "    if (op === 'upsert') {\n" +
            '      const hit = db[model].find((r) => r[a] === b);\n' +
            "      if (hit) { out.push('updated'); continue; }\n" +
            '      db[model].push({ id: Math.max(0, ...db[model].map((r) => r.id)) + 1, [a]: b });\n' +
            "      out.push('created');\n" +
            '      continue;\n' +
            '    }\n' +
            '  }\n' +
            '  return { out, sizes: Object.fromEntries(Object.entries(db).map(([m, r]) => [m, r.length])) };\n' +
            '}\n',
        }),
      ],
    },
  ],
};
