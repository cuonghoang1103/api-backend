/** Giảng theo slide — bài 6.3 (deck nst-06-3, 21 slide). EN = giải thích súc tích; VI = tiếng Việt tự nhiên cho người mới. */
import { walkNst } from '../_slides.mjs';

export default walkNst(
  'nst-06-3',
  'TypeORM in Nest: the JPA-like option',
  'TypeORM trong Nest: lựa chọn trông giống JPA',
  [
    [
      1,
      'TypeORM in Nest: the JPA-like option',
      `<p>Lesson 6.3 covers TypeORM inside NestJS — the ORM you are most likely to meet in existing Nest codebases at work, and the one that feels right at home if you have used Spring Data JPA or Hibernate. Every command and SQL output in this deck was run for real against PostgreSQL.</p>`,
      `<p>Bài 6.3 đi trọn phần cốt lõi của <strong>TypeORM</strong> trong NestJS — công cụ ORM (ánh xạ đối tượng sang bảng cơ sở dữ liệu) mà bạn rất hay gặp ở các dự án Nest có sẵn tại công ty, đặc biệt quen thuộc nếu bạn từng học Spring Data JPA hay Hibernate. Mọi lệnh và câu SQL trong bộ slide này đều được chạy thật trên PostgreSQL.</p>`,
    ],
    [
      2,
      'What you will get from this lesson',
      `<p>Four takeaways: how to wire TypeORM into Nest modules, how transactions work through <code>EntityManager</code>, why <code>synchronize: true</code> destroys data silently, and how to run safe migrations with a startup guard. The table maps familiar JPA annotations to TypeORM one-to-one so Spring developers can orient themselves immediately.</p>`,
      `<p>Bốn điều cốt lõi bạn sẽ nắm: cách nối TypeORM vào các module Nest, cách chạy transaction qua <code>EntityManager</code>, vì sao <code>synchronize: true</code> phá dữ liệu trong im lặng, và cách dùng migration an toàn kèm lớp chặn lúc khởi động. Bảng dưới ánh xạ thẳng các khái niệm Spring / JPA sang TypeORM để ai từng học Java làm quen ngay lập tức.</p>`,
    ],
    [
      3,
      'Everyday analogy: a builder who reads your drawing',
      `<p>Picture <code>synchronize: true</code> as a builder who walks in every morning, compares the house to today's drawing, and fixes every mismatch on the spot without asking. Moving a window is harmless, but changing oak flooring to pine makes him rip out the oak — furniture and all. A <strong>migration</strong> is the same builder handing you a written work order first so you can inspect it and change it to an in-place refinish.</p>`,
      `<p>Hãy tưởng tượng <code>synchronize: true</code> như ông thợ sáng nào cũng tới, so ngôi nhà với bản vẽ hôm nay rồi tự sửa mọi chỗ lệch ngay tại chỗ mà không hỏi ai. Dời cái cửa sổ thì không sao, nhưng đổi sàn gỗ sồi thành gỗ thông thì ông lột cả sàn lẫn đồ đạc. Còn <strong>migration</strong> là chính ông thợ đó đưa bạn tờ lệnh công việc trước để bạn xem và sửa thành phương án giữ nguyên đồ đạc.</p>`,
    ],
    [
      4,
      'How TypeORM fits into a NestJS application',
      `<p>Requests flow down four clean layers: your Nest service injects a <code>Repository&lt;T&gt;</code> or <code>DataSource</code>, the repository or <code>EntityManager</code> borrows a connection from the single app-wide <code>DataSource</code>, and PostgreSQL executes the SQL. Even though the API resembles JPA rather than Prisma, every Chapter 6 discipline — one connection pool, fail fast, short transactions, database constraints — stays identical.</p>`,
      `<p>Luồng xử lý đi qua bốn tầng rõ ràng: service trong Nest tiêm (inject) <code>Repository&lt;T&gt;</code> hoặc <code>DataSource</code>, tầng repository và <code>EntityManager</code> mượn kết nối từ một <code>DataSource</code> duy nhất của cả ứng dụng, rồi PostgreSQL thực thi SQL thật. Dù API giống JPA thay vì Prisma, các nguyên tắc của Chương 6 — một pool kết nối, hỏng sớm, transaction ngắn, ràng buộc đặt trong DB — vẫn y hệt.</p>`,
    ],
    [
      5,
      'Step 1a: Entities — classes + decorators = tables',
      `<p>Just like JPA, an entity is a TypeScript class decorated with <code>@Entity</code> and <code>@Column</code>. The diagram shows the <code>rooms</code> to <code>bookings</code> one-to-many schema created from our two classes. Notice the two environment switches on <code>Room</code>: <code>DOI_TEN</code> renames <code>capacity</code> to <code>seats</code>, and <code>DOI_KIEU</code> changes <code>floor</code> from <code>integer</code> to <code>smallint</code> so we can test real schema edits shortly.</p>`,
      `<p>Giống hệt JPA, một <strong>entity</strong> là lớp TypeScript gắn decorator <code>@Entity</code> và <code>@Column</code> để ánh xạ thành bảng. Sơ đồ ERD cho thấy quan hệ 1–nhiều giữa <code>rooms</code> và <code>bookings</code>. Chú ý hai biến môi trường <code>DOI_TEN</code> (đổi tên cột <code>capacity</code> thành <code>seats</code>) và <code>DOI_KIEU</code> (đổi kiểu <code>floor</code> từ <code>integer</code> sang <code>smallint</code>) — ta dùng chúng để mô phỏng các lần sửa bảng thật ở những slide sau.</p>`,
    ],
    [
      6,
      'Step 1b: The Booking entity & relations',
      `<p><code>Booking</code> owns the foreign key side of the relation with <code>@ManyToOne</code> and <code>{ nullable: false }</code>, creating a non-null <code>roomId</code> column referencing <code>rooms.id</code>. Two built-in decorators save boilerplate: <code>@VersionColumn()</code> mirrors JPA's <code>@Version</code> for optimistic locking (Lesson 6.5), and <code>@CreateDateColumn({ type: 'timestamptz' })</code> stores a timezone-aware creation timestamp automatically.</p>`,
      `<p>Lớp <code>Booking</code> giữ phía khoá ngoại bằng <code>@ManyToOne</code> kèm <code>{ nullable: false }</code>, tạo ra cột <code>roomId</code> bắt buộc trỏ về <code>rooms.id</code>. Hai decorator có sẵn rất tiện: <code>@VersionColumn()</code> tương đương <code>@Version</code> của JPA cho khoá lạc quan (Bài 6.5), còn <code>@CreateDateColumn({ type: 'timestamptz' })</code> tự ghi thời điểm tạo có kèm múi giờ.</p>`,
    ],
    [
      7,
      'Step 2a: Wiring TypeORM into Nest',
      `<p>Three calls connect TypeORM to Nest's dependency injection container: <code>TypeOrmModule.forRootAsync()</code> in <code>AppModule</code> creates the single <code>DataSource</code> (using <code>ConfigService</code> in real apps), <code>TypeOrmModule.forFeature([Room, Booking])</code> registers repository tokens inside <code>RoomsModule</code>, and <code>@InjectRepository(Room)</code> injects <code>Repository&lt;Room&gt;</code> into <code>RoomsService</code>. Notice <code>synchronize: true</code> is turned on here strictly for the upcoming experiment.</p>`,
      `<p>Ba bước nối TypeORM vào hệ thống DI (tiêm phụ thuộc) của Nest: <code>TypeOrmModule.forRootAsync()</code> ở <code>AppModule</code> tạo một <code>DataSource</code> chung cho toàn ứng dụng (dự án thật lấy URL qua <code>ConfigService</code>), <code>TypeOrmModule.forFeature([Room, Booking])</code> đăng ký các token repository trong <code>RoomsModule</code>, và <code>@InjectRepository(Room)</code> tiêm <code>Repository&lt;Room&gt;</code> vào service. Cờ <code>synchronize: true</code> ở đây chỉ bật tạm để chạy thí nghiệm phía sau.</p>`,
    ],
    [
      8,
      'What happens when you forget forFeature?',
      `<p>If a module provides <code>BookingsService</code> without importing <code>TypeOrmModule.forFeature([Booking])</code>, Nest fails at startup with <code>UnknownDependenciesException</code>. Look closely at the error text: it names the exact missing token, <code>"BookingRepository"</code> at index <code>[0]</code>. Whenever you see <code>EntityNameRepository</code> missing in a Nest boot error, check that module's <code>forFeature([...])</code> array first.</p>`,
      `<p>Nếu một module khai báo <code>BookingsService</code> mà quên import <code>TypeOrmModule.forFeature([Booking])</code>, Nest sẽ báo lỗi ngay lúc khởi động với <code>UnknownDependenciesException</code>. Đọc kỹ thông báo lỗi: nó chỉ đích danh token bị thiếu là <code>"BookingRepository"</code> ở vị trí <code>[0]</code>. Mỗi lần gặp lỗi thiếu <code>&lt;TênEntity&gt;Repository</code>, chỗ đầu tiên cần kiểm tra là mảng <code>forFeature</code> của module đó.</p>`,
    ],
    [
      9,
      'Step 2b: Transactions with EntityManager',
      `<p>To run multiple queries atomically across entities, inject <code>DataSource</code> and call <code>this.ds.transaction(async (m) =&gt; …)</code>. With <code>SQL=1</code>, the real terminal output shows <code>START TRANSACTION</code>, the <code>SELECT</code> on <code>rooms</code>, the <code>INSERT</code> into <code>bookings</code> returning <code>id</code> and <code>version 1</code>, and finally <code>COMMIT</code>. Loading relations on reads uses <code>relations: { room: true }</code>.</p>`,
      `<p>Để chạy nhiều truy vấn gộp thành một khối nguyên tử (transaction) qua nhiều bảng, bạn tiêm <code>DataSource</code> và gọi <code>this.ds.transaction(async (m) =&gt; …)</code>. Khi bật <code>SQL=1</code>, log chạy thật hiện rõ <code>START TRANSACTION</code>, câu <code>SELECT</code> tìm phòng, câu <code>INSERT</code> tạo booking với <code>version 1</code>, rồi <code>COMMIT</code>. Khi đọc kèm bảng liên quan, bạn truyền <code>relations: { room: true }</code>.</p>`,
    ],
    [
      10,
      'Trap: calling this.bookings inside ds.transaction',
      `<p>Inside the transaction callback, the parameter <code>m</code> is an <code>EntityManager</code> pinned to that transaction's database connection. If you accidentally call <code>this.bookings.save()</code> instead of <code>m.save()</code>, TypeORM grabs a different connection from the pool — so that write commits immediately even if the transaction later rolls back. It is the exact same leak as calling <code>PrismaService</code> inside <code>$transaction</code> in Lesson 6.2; teams wanting Spring-style <code>@Transactional</code> can add the <code>nestjs-cls</code> TypeORM adapter.</p>`,
      `<p>Bên trong callback của transaction, tham số <code>m</code> là <code>EntityManager</code> gắn chặt với đúng kết nối của transaction đó. Nếu bạn sơ ý gọi <code>this.bookings.save()</code> thay vì <code>m.save()</code>, TypeORM lấy một kết nối khác từ pool — thế là lệnh ghi đó tự commit luôn dù transaction phía ngoài bị rollback. Đây là lỗi rò rỉ y hệt <code>PrismaService</code> ở Bài 6.2; nếu muốn viết kiểu <code>@Transactional</code> như Spring, bạn có thể dùng <code>nestjs-cls</code> kèm adapter TypeORM.</p>`,
    ],
    [
      11,
      'Experiment: synchronize: true on live data',
      `<p>Watch what happened across three real runs with <code>synchronize: true</code>. Run 1 created the tables and seeded rooms on floors 3 and 2. Run 2 renamed <code>capacity</code> to <code>seats</code> — and contrary to old folklore, TypeORM 1.1 actually detected the rename and kept all data; always measure instead of repeating rumors. Then Run 3 changed <code>floor</code> from <code>integer</code> to <code>smallint</code>: both floors silently turned into <strong>0</strong>, with no error, no warning, and exit code 0.</p>`,
      `<p>Hãy xem ba lần chạy thật với <code>synchronize: true</code>. Lần 1 tạo bảng và nạp hai phòng tầng 3 và tầng 2. Lần 2 đổi tên cột <code>capacity</code> thành <code>seats</code> — khác với lời đồn cũ, TypeORM 1.1 nhận ra đổi tên và chạy <code>RENAME</code> nên giữ nguyên dữ liệu; hãy luôn đo thật thay vì truyền miệng. Nhưng tới Lần 3, chỉ đổi kiểu <code>floor</code> từ <code>integer</code> sang <code>smallint</code>: cả hai tầng âm thầm biến thành <strong>0</strong>, không lỗi, không cảnh báo, mã thoát 0.</p>`,
    ],
    [
      12,
      'Behind Run 3: why floor silently became 0',
      `<p>Turning on <code>SQL=1</code> exposes the crime scene: on a column type change, <code>synchronize</code> executed <code>ALTER TABLE "rooms" DROP COLUMN "floor"</code> followed by <code>ADD "floor" smallint NOT NULL DEFAULT '0'</code>. PostgreSQL can convert the column in place without losing a single value, but <code>synchronize</code> simply does not try. Just like Hibernate's <code>ddl-auto=update</code>, the rule is absolute: throw-away local databases only, migrations everywhere else.</p>`,
      `<p>Bật <code>SQL=1</code> là thấy ngay thủ phạm: khi đổi kiểu cột, <code>synchronize</code> chạy thẳng <code>DROP COLUMN "floor"</code> rồi <code>ADD "floor" smallint NOT NULL DEFAULT '0'</code>. PostgreSQL hoàn toàn đổi kiểu tại chỗ được mà không mất dữ liệu, nhưng <code>synchronize</code> đơn giản là không thử. Giống <code>ddl-auto=update</code> của Hibernate, luật bất di bất dịch là: chỉ bật trên DB cục bộ vứt đi được, còn staging và production bắt buộc dùng migration.</p>`,
    ],
    [
      13,
      'Step 3a: Migrations with the TypeORM CLI',
      `<p>The TypeORM CLI needs a standalone <code>data-source.ts</code> exporting a <code>DataSource</code> with <code>synchronize: false</code> and the compiled <code>migrations</code> glob. Running <code>npx typeorm migration:run</code> creates a <code>"migrations"</code> tracking table, executes every pending migration in order, and inserts its timestamp and name so the same migration never runs twice.</p>`,
      `<p>CLI của TypeORM cần một tệp <code>data-source.ts</code> xuất ra <code>DataSource</code> với <code>synchronize: false</code> và đường dẫn tới thư mục <code>migrations</code> đã biên dịch. Khi chạy <code>npx typeorm migration:run</code>, TypeORM tạo bảng <code>"migrations"</code> để ghi nhật ký, chạy lần lượt các migration chưa áp dụng rồi lưu tên và mốc thời gian vào đó để mỗi migration chỉ chạy đúng một lần.</p>`,
    ],
    [
      14,
      'Step 3b: Review generated migration drafts',
      `<p>Now watch the same <code>floor</code> type change through <code>migration:generate</code>. Inspecting the generated TypeScript file with <code>grep query</code> reveals the exact same destructive <code>DROP COLUMN</code> and <code>ADD</code> statements that <code>synchronize</code> ran. The crucial difference is the workflow: because the SQL sits in a file before execution, a human reviewer catches it and fixes it before it ever touches data.</p>`,
      `<p>Giờ thử đúng thay đổi kiểu <code>floor</code> đó qua lệnh <code>migration:generate</code>. Dùng <code>grep query</code> xem tệp sinh ra, ta thấy bộ sinh vẫn tạo đúng cặp lệnh phá huỷ <code>DROP COLUMN</code> + <code>ADD</code> như <code>synchronize</code>. Điểm khác biệt sống còn nằm ở quy trình: câu SQL giờ nằm trong một tệp để con người đọc, phát hiện và sửa trước khi chạm vào dữ liệu thật.</p>`,
    ],
    [
      15,
      'Rewriting the draft — floors 3 and 2 survive',
      `<p>Replace the generated <code>DROP + ADD</code> with an in-place <code>ALTER TABLE "rooms" ALTER COLUMN "floor" TYPE smallint</code> in <code>up()</code> and the reverse in <code>down()</code>. After running <code>migration:run</code>, querying PostgreSQL directly with <code>psql</code> confirms both rows kept floors <strong>3</strong> and <strong>2</strong> while their column type became <code>smallint</code>. Treat every generated migration as a draft — the developer who commits it owns every SQL statement inside.</p>`,
      `<p>Ta sửa tay cặp <code>DROP + ADD</code> thành lệnh đổi kiểu tại chỗ <code>ALTER TABLE "rooms" ALTER COLUMN "floor" TYPE smallint</code> trong <code>up()</code> và đảo ngược trong <code>down()</code>. Sau khi chạy <code>migration:run</code>, kiểm tra lại bằng <code>psql</code> thấy tầng <strong>3</strong> và <strong>2</strong> còn nguyên trong khi kiểu đã đổi sang <code>smallint</code>. Hãy nhớ: migration máy sinh ra chỉ là bản nháp, người commit chịu trách nhiệm từng câu lệnh bên trong.</p>`,
    ],
    [
      16,
      'Prisma 7 vs TypeORM 1.1',
      `<p>Comparing Prisma 7 and TypeORM 1.1 side by side: Prisma uses its own <code>schema.prisma</code> language, returns plain objects typed per query, and stores SQL migrations; TypeORM uses TypeScript entity classes with decorators, returns class instances, integrates via the official <code>@nestjs/typeorm</code> package, and feels like JPA. Both are solid choices — pick one with your team on a greenfield app, or learn whichever an existing codebase already uses.</p>`,
      `<p>Đặt Prisma 7 và TypeORM 1.1 cạnh nhau: Prisma dùng ngôn ngữ lược đồ riêng <code>schema.prisma</code>, trả về object thuần có kiểu tính theo từng câu <code>select</code> và tạo tệp SQL; còn TypeORM dùng lớp TypeScript gắn decorator, trả về thể hiện lớp entity, có gói tích hợp chính thức <code>@nestjs/typeorm</code> và cho cảm giác giống JPA. Cả hai đều ổn — dự án mới thì thống nhất với nhóm, dự án cũ dùng gì thì học cái đó.</p>`,
    ],
    [
      17,
      'Real incident: GitLab.com, 31 January 2017',
      `<p>Late at night while debugging a replication issue on January 31, 2017, a GitLab engineer accidentally deleted the data directory of the primary database thinking it was the secondary. Roughly six hours of live data — around 5,000 projects, 5,000 comments, and 700 new user accounts — were lost because none of their five backup or replication mechanisms could restore directly; recovery relied on a manual snapshot taken six hours earlier. The real lesson is not "type carefully" — it is that production database changes must be reviewed, rehearsed on a copy, and reversible.</p>`,
      `<p>Đêm khuya ngày 31/01/2017, khi xử lý lỗi sao chép dữ liệu trên GitLab.com, một kỹ sư xoá nhầm thư mục dữ liệu của DB chính vì tưởng đó là DB phụ. Khoảng 6 giờ dữ liệu thật — chừng 5.000 dự án, 5.000 bình luận và 700 tài khoản mới — bị mất vì cả năm cơ chế sao lưu và sao chép đều không khôi phục trực tiếp được; họ phải hồi lại từ một bản snapshot tạo tay trước đó 6 tiếng. Bài học không phải là "gõ cẩn thận hơn", mà là mọi thay đổi DB production phải được review, tập trước trên bản sao, và đảo ngược được.</p>`,
    ],
    [
      18,
      'On the job: day-one audit & key terms',
      `<p>When you join a legacy NestJS project on day one, immediately search the codebase for <code>synchronize</code>. If it is hardcoded to <code>true</code> or driven by an environment variable that could evaluate to <code>true</code> in staging, raise the issue right away and generate a baseline migration from the live schema before anyone touches an entity. The table on the right summarizes the six core TypeORM terms you should be able to explain cleanly in code reviews and interviews.</p>`,
      `<p>Ngày đầu nhận một dự án NestJS có sẵn, việc đầu tiên là tìm toàn bộ chữ <code>synchronize</code> trong mã nguồn. Nếu thấy nó đang là <code>true</code> hoặc đọc biến môi trường có nguy cơ bật <code>true</code> ở staging, hãy báo ngay và tạo một migration nền (baseline) từ lược đồ hiện tại trước khi ai đó sửa entity. Bảng bên phải tóm gọn sáu thuật ngữ TypeORM cốt lõi bạn cần nắm chắc khi review mã hay đi phỏng vấn.</p>`,
    ],
    [
      19,
      'Exercise & solution: fail fast on pending migrations',
      `<p>With <code>synchronize: false</code>, a new deploy could boot against a database that has not run the latest migrations yet. Implementing <code>OnApplicationBootstrap</code> and calling <code>await this.ds.showMigrations()</code> lets Nest refuse to start with exit code 1 whenever pending migrations remain, and boot cleanly once <code>typeorm migration:run</code> completes. Avoid setting <code>migrationsRun: true</code> in production: multiple replicas starting simultaneously would race to migrate — run migrations as a deliberate separate deploy step instead.</p>`,
      `<p>Khi tắt <code>synchronize: false</code>, bản triển khai mới có thể khởi động trên DB chưa kịp chạy migration mới nhất. Bằng cách hiện thực <code>OnApplicationBootstrap</code> và kiểm tra <code>await this.ds.showMigrations()</code>, ứng dụng sẽ từ chối khởi động với mã thoát 1 nếu còn migration chưa chạy, và chỉ khởi động sạch sau khi <code>typeorm migration:run</code> xong. Tránh dùng <code>migrationsRun: true</code> ở production vì nhiều bản sao khởi động cùng lúc sẽ tranh nhau chạy migration — hãy tách thành một bước triển khai riêng.</p>`,
    ],
    [
      20,
      'Check yourself',
      `<p>Pause and answer these three interview-style questions aloud before reading the green box: why <code>synchronize: true</code> is banned in production even when renames work, how <code>forRootAsync</code> differs from <code>forFeature</code>, and why calling <code>this.bookings.save()</code> inside <code>ds.transaction</code> leaks outside the transaction.</p>`,
      `<p>Dừng lại và tự trả lời ba câu hỏi kiểu phỏng vấn này trước khi đọc hộp xanh: vì sao vẫn cấm <code>synchronize: true</code> ở production dù đổi tên cột giữ được dữ liệu, <code>forRootAsync</code> khác <code>forFeature</code> ở điểm nào, và vì sao gọi <code>this.bookings.save()</code> bên trong <code>ds.transaction</code> lại rò rỉ ra ngoài transaction.</p>`,
    ],
    [
      21,
      'Summary',
      `<p>To wrap up: TypeORM brings a JPA-style entity, repository, and <code>EntityManager</code> workflow to NestJS. Wire <code>forRootAsync</code> once and <code>forFeature</code> per module, always use the callback's manager inside transactions, never leave <code>synchronize: true</code> outside disposable local databases, and treat every generated migration as a draft you review before running. Next up is Lesson 6.4.</p>`,
      `<p>Tóm lại: TypeORM mang phong cách entity, repository và <code>EntityManager</code> quen thuộc từ JPA vào NestJS. Nhớ nối <code>forRootAsync</code> một lần và <code>forFeature</code> theo từng module, luôn dùng tham số <code>m</code> bên trong transaction, tuyệt đối không để <code>synchronize: true</code> ngoài DB cục bộ vứt đi được, và luôn xem migration sinh tự động là bản nháp cần review trước khi chạy. Hẹn gặp bạn ở Bài 6.4.</p>`,
    ],
  ],
);
