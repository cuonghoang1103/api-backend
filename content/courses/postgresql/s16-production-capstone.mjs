/**
 * PostgreSQL — Chương 16: Production & capstone (Giai đoạn 4 — Trên production).
 * Prisma ↔ SQL: model → bảng, @relation → khoá ngoại, migrate deploy vs migrate dev ·
 * lược đồ THẬT của cuongthai.com đo lại 26/10/2026 (agent c16): 17.382 dòng, 602 model, 57 enum,
 * 236 migration, 807 @@index, 1.075 @relation, 241 khoá ngoại trỏ vào users, User 287 trường ·
 * (bản 26/08: 8.164 dòng, 277 model, 117 migration — giữ trong thân bài làm mốc lớn dần) ·
 * bug P3006 KIỂM CHỨNG tận file: migration 20260706130000 dòng 48-49 đặt TRÙNG TÊN
 * một UNIQUE constraint và một INDEX ⇒ không replay được trên shadow DB ·
 * checklist production · capstone chẩn đoán.
 * LUẬT: < > trong code/out → &lt; &gt;; & → &amp;; backtick → &#96;; ${ → \${.
 * Khối .out LUÔN đóng </div> (KHÔNG </code></pre>).
 */
import G161 from './giang/pg-16-1.mjs';
import G162 from './giang/pg-16-2.mjs';
import G163 from './giang/pg-16-3.mjs';
import G164 from './giang/pg-16-4.mjs';

const REF = '?ref=%2Fcourses%2Fpostgresql%2Flearn&reflabel=PostgreSQL';

export default {
  title: 'Chapter 16 — PostgreSQL in production & capstone|||Chương 16 — PostgreSQL trên production & capstone',
  description: 'Ghép mọi thứ lại. Prisma ánh xạ sang đúng những khái niệm bạn vừa học ra sao, một lược đồ production thật 602 model trông thế nào và đọc nó kiểu gì, một checklist trước khi đưa cơ sở dữ liệu ra đời thật, và một bài capstone chẩn đoán dùng tới cả mười lăm chương trước.',
  lessons: [
    /* ─────────────────────────── 16.1 ─────────────────────────── */
    {
      title: '16.1 — Prisma and migrations, seen from the database|||16.1 — Prisma và migration, nhìn từ phía cơ sở dữ liệu',
      slug: 'postgresql-16-1-prisma-migration',
      type: 'LESSON',
      isFreePreview: true,
      description: 'Mỗi khái niệm Prisma tương ứng với cái gì trong SQL bạn đã học, khác biệt sống còn giữa migrate dev và migrate deploy, shadow database là gì — và một bug shadow DB có thật trong chính kho mã này, kiểm chứng tới từng dòng.',
      content: `${G161}
<div class="ml-en">
<span class="eyebrow">Chapter 16 · Lesson 16.1 · Phase 4 — In production</span>
<h2>The ORM is not a different database</h2>
<p class="lead">Most of the code that talks to this database goes through Prisma, and it is easy to treat the ORM as its own world. It is not. Every Prisma concept is a thin naming layer over something from the previous fifteen chapters, and the moment something goes wrong you will be reading SQL again — so the mapping is worth holding explicitly.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-lname"><code>model User { }</code></span><span class="lz-lnote">A <code>CREATE TABLE</code> (Chapter 3). <code>@@map("users")</code> sets the real table name when it differs from the model name.</span></div>
<div class="lz-layer"><span class="lz-lname"><code>@id</code> / <code>@unique</code></span><span class="lz-lnote"><code>PRIMARY KEY</code> and <code>UNIQUE</code> — and each brings a B-tree index with it (Chapter 9), which is why lookups by them are already fast.</span></div>
<div class="lz-layer"><span class="lz-lname"><code>@relation</code></span><span class="lz-lnote">A <code>FOREIGN KEY</code> plus the join Prisma will write for you. <code>include</code> becomes a <code>JOIN</code> or a second query; <code>onDelete: Cascade</code> is <code>ON DELETE CASCADE</code>.</span></div>
<div class="lz-layer"><span class="lz-lname"><code>@@index([a, b])</code></span><span class="lz-lnote">A composite index — and column order matters exactly as it did in Chapter 9. Prisma will not tell you the order is wrong; <code>EXPLAIN</code> will.</span></div>
<div class="lz-layer"><span class="lz-lname"><code>$transaction</code></span><span class="lz-lnote"><code>BEGIN … COMMIT</code> from Chapter 11, with the same isolation levels and the same need for a retry loop if you raise them.</span></div>
<div class="lz-layer"><span class="lz-lname"><code>prisma migrate</code></span><span class="lz-lnote">Generated SQL files, applied in order and recorded in a <code>_prisma_migrations</code> table. Nothing magic — you can read every one of them.</span></div>
</div>

<h3>migrate dev vs migrate deploy — never confuse these</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t"><code>prisma migrate dev</code></span><span class="lz-d">Development only. Compares your schema to the migration history, generates a new migration, applies it — and to do the comparison safely it builds a <strong>shadow database</strong>: a scratch database where it replays every migration from scratch. It may also offer to reset your database, which is why it must never point at production.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t"><code>prisma migrate deploy</code></span><span class="lz-d">Production. Applies pending migrations in order and nothing else. No shadow database, no generation, no reset, no prompts. This is what runs on deploy.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t"><code>prisma db push</code></span><span class="lz-d">Pushes the schema straight to the database with <strong>no migration file</strong>. Fine for a scratch prototype; on production it destroys the history that <code>migrate deploy</code> depends on.</span></div>
</div>

<h3>A real shadow-database failure, in this repository</h3>
<p>The shadow database replays <em>every</em> migration from the beginning, which means a migration that was accepted once but is not replayable will break <code>migrate dev</code> forever after. That is not hypothetical here. Migration <code>20260706130000_add_music_and_profile</code>, lines 48–49:</p>
<pre><code class="language-sql"><span class="tok-keyword">ALTER TABLE</span> <span class="tok-string">"post_music"</span> <span class="tok-keyword">ADD CONSTRAINT</span> <span class="tok-string">"post_music_post_id_key"</span> <span class="tok-keyword">UNIQUE</span> (<span class="tok-string">"post_id"</span>);
<span class="tok-keyword">CREATE INDEX</span> <span class="tok-string">"post_music_post_id_key"</span> <span class="tok-keyword">ON</span> <span class="tok-string">"post_music"</span>(<span class="tok-string">"post_id"</span>);</code></pre>
<p>A <code>UNIQUE</code> constraint creates an index behind it, using the constraint's name. The next line then tries to create a <em>second</em> index with the <strong>same name</strong>. On a fresh shadow database that is a name collision and the replay fails with <code>P3006</code>.</p>
<p>Why is production unaffected? Not because the sequence was ever valid — on PostgreSQL these two lines fail <em>every</em> time (error <code>42P07</code>; replayed for real on PostgreSQL 16.15). Production has the migration <em>recorded as applied</em> in <code>_prisma_migrations</code>, however it got there, so <code>migrate deploy</code> never runs it again. The shadow database, which always starts from zero, hits it — and so does <em>any</em> empty database: replaying all 236 migrations of this site into an empty PostgreSQL 16 with <code>migrate deploy</code> applied 25, stopped at #26 with <code>P3018</code>, and never reached the other 210. The history cannot build a new database; a new server, CI or disaster recovery has to start from a dump (Chapter 15).</p>
<div class="callout warn">The fix is <strong>not</strong> to edit that file. It is already applied on production, and rewriting an applied migration means the recorded checksum no longer matches what is in the history — the exact drift that Chapter 15's recovery story depends on not having. The working practice in this repository is to hand-write new migration SQL under <code>prisma/migrations/&lt;timestamp&gt;_&lt;name&gt;/migration.sql</code> and apply it with <code>prisma migrate deploy</code>, which needs no shadow database. Verify there is no drift afterwards with <code>prisma migrate diff</code> — empty output means the schema and the database agree.</div>

<h3>When a migration fails on deploy</h3>
<p>Prisma marks it failed and refuses to continue, which is correct: a half-applied schema change must not be papered over. The temptation is <code>prisma migrate resolve --applied</code> to make the error go away. Do not — it tells Prisma the migration succeeded, and if it only partly ran, the schema and the history now disagree in a way nothing will detect until a later migration fails for reasons that make no sense.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Read the actual error</span><span class="lz-d">Which statement failed, and did the ones before it commit? A migration wrapped in one transaction rolled back cleanly (11.1); one with multiple statements outside a transaction may not have. Measured with Prisma 5.22 on PostgreSQL: it sends the whole <code>migration.sql</code> as one script, which PostgreSQL runs as one implicit transaction — after the failure at #26 the table <code>songs</code>, created earlier in the same file, did not exist. Files that open their own <code>BEGIN</code>/<code>COMMIT</code> (Prisma's enum changes do) split that transaction, so check them statement by statement.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Inspect the real schema</span><span class="lz-d"><code>\\d table_name</code> in psql. Does the column exist? The index? Compare against what the migration intended.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Then decide, deliberately</span><span class="lz-d">Only once you know what state the database is actually in. <code>prisma migrate diff --from-url "$DATABASE_URL" --to-schema-datamodel prisma/schema.prisma --script</code> prints the difference as SQL — no shadow database needed. (There is no <code>--to-database-url</code> in Prisma 5.22: the flags are <code>--from-url</code>/<code>--to-url</code>. The <code>--from-migrations</code> variant needs a shadow database, which P3006 breaks in this repository.)</span></div>
</div>
<div class="pitfall"><p><strong>Trap — a migration that is instant on your laptop and an outage on production.</strong> <code>ALTER TABLE … ADD COLUMN … NOT NULL DEFAULT 'x'</code> is fast on a thousand rows and, on older PostgreSQL, rewrote the entire table under an <code>ACCESS EXCLUSIVE</code> lock on a million. Modern versions optimise the constant-default case, but the general shape of the risk stands: <code>ALTER TABLE</code> takes a lock that blocks <em>everything</em>, and if it queues behind one long-running query, every request arriving after it queues too — so a migration that takes 200 ms of work can still cause minutes of downtime while it waits. Measured on PostgreSQL 17.11: with one transaction left open for 8 s, an <code>ALTER TABLE … ADD COLUMN</code> waited 7.0 s and a one-row <code>SELECT</code> arriving after it waited 6.0 s; with <code>SET lock_timeout = '2s'</code> the ALTER failed after 2.0 s (<code>canceling statement due to lock timeout</code>) and the same <code>SELECT</code> waited 0.97 s. On 1,000,000 rows a constant default took 0.566 ms, while <code>DEFAULT gen_random_uuid()</code> rewrote the table in 1.2 s. Set a short <code>lock_timeout</code> before DDL so the migration fails fast instead of blocking the site, add indexes with <code>CREATE INDEX CONCURRENTLY</code> (which Prisma will not generate for you — hand-write it), and test the migration against a copy with production-sized data, never against your empty dev database.</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Practice: read a generated migration and predict the lock it takes</span><span class="lc-sub">The Code Lab track walks the Prisma ↔ SQL mapping with real files.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/nodejs/learn?lessonSlug=nodejs-7-2-luoc-do-va-migration" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Applied in Node.js — lesson 7.2 — The schema, and migrations that survive production</span><span class="lc-sub">The Node.js course uses this inside a real API, through Prisma. Same: what migrate dev and migrate deploy do, the _prisma_migrations history table, and what to do when a migration fails. There you add: writing the Notes schema field by field, drift found by migrate diff with a shadow database and fixed as a real migration, a P3018 ⇒ P3009 drill and the three-step recovery, Prisma 7.10 changes (migrate dev no longer generates the client). This lesson adds what that one does not: the Prisma ↔ SQL map from the database side, a real P3006 in this website's history, locks and lock_timeout when changing a live table.</span></span>
  <span class="lc-cta">OPEN NODE.JS LESSON →</span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 16 · Bài 16.1 · Giai đoạn 4 — Trên production</span>
<h2>ORM KHÔNG phải một cơ sở dữ liệu khác</h2>
<p class="lead">Phần lớn mã nói chuyện với cơ sở dữ liệu này đều đi qua Prisma, và rất dễ coi ORM như một thế giới riêng. KHÔNG phải vậy. Mọi khái niệm của Prisma đều là một lớp đặt tên mỏng phủ lên thứ gì đó trong mười lăm chương vừa rồi, và ngay khi có chuyện gì hỏng thì bạn sẽ lại đọc SQL — nên cái bản đồ ánh xạ này đáng để nắm cho rõ.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-lname"><code>model User { }</code></span><span class="lz-lnote">Một câu <code>CREATE TABLE</code> (Chương 3). <code>@@map("users")</code> đặt tên bảng THẬT khi nó khác tên model.</span></div>
<div class="lz-layer"><span class="lz-lname"><code>@id</code> / <code>@unique</code></span><span class="lz-lnote"><code>PRIMARY KEY</code> và <code>UNIQUE</code> — và mỗi cái đều KÉO THEO một chỉ mục B-tree (Chương 9), đó là lý do tra cứu theo chúng vốn đã nhanh.</span></div>
<div class="lz-layer"><span class="lz-lname"><code>@relation</code></span><span class="lz-lnote">Một <code>FOREIGN KEY</code> cộng với phép join mà Prisma sẽ viết giùm bạn. <code>include</code> trở thành một <code>JOIN</code> hoặc một truy vấn thứ hai; <code>onDelete: Cascade</code> chính là <code>ON DELETE CASCADE</code>.</span></div>
<div class="lz-layer"><span class="lz-lname"><code>@@index([a, b])</code></span><span class="lz-lnote">Một chỉ mục tổ hợp — và THỨ TỰ CỘT quan trọng y hệt như ở Chương 9. Prisma sẽ KHÔNG nói cho bạn biết thứ tự sai; <code>EXPLAIN</code> thì có.</span></div>
<div class="lz-layer"><span class="lz-lname"><code>$transaction</code></span><span class="lz-lnote"><code>BEGIN … COMMIT</code> từ Chương 11, với cùng các mức cô lập và cùng nhu cầu phải có vòng thử lại nếu bạn nâng mức lên.</span></div>
<div class="lz-layer"><span class="lz-lname"><code>prisma migrate</code></span><span class="lz-lnote">Các file SQL được sinh ra, áp theo thứ tự và ghi lại trong một bảng <code>_prisma_migrations</code>. Không có gì phép thuật — bạn đọc được từng cái một.</span></div>
</div>

<h3>migrate dev và migrate deploy — đừng bao giờ nhầm hai cái này</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t"><code>prisma migrate dev</code></span><span class="lz-d">CHỈ dùng khi phát triển. Nó so lược đồ của bạn với lịch sử migration, sinh ra một migration mới, áp nó — và để so sánh một cách an toàn, nó dựng một <strong>SHADOW DATABASE</strong>: một cơ sở dữ liệu nháp nơi nó phát lại MỌI migration từ đầu. Nó cũng có thể đề nghị RESET cơ sở dữ liệu của bạn, và đó là lý do nó KHÔNG BAO GIỜ được trỏ vào production.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t"><code>prisma migrate deploy</code></span><span class="lz-d">Production. Áp các migration đang chờ theo thứ tự và không làm gì khác. Không shadow database, không sinh mới, không reset, không hỏi han. Đây là thứ chạy khi deploy.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t"><code>prisma db push</code></span><span class="lz-d">Đẩy thẳng lược đồ vào cơ sở dữ liệu mà <strong>KHÔNG tạo file migration</strong>. Ổn với một bản mẫu nháp; trên production nó PHÁ HUỶ chính cái lịch sử mà <code>migrate deploy</code> dựa vào.</span></div>
</div>

<h3>Một sự cố shadow database CÓ THẬT, ngay trong kho mã này</h3>
<p>Shadow database phát lại <em>MỌI</em> migration từ đầu, nghĩa là một migration từng được chấp nhận MỘT LẦN nhưng không phát lại được sẽ làm hỏng <code>migrate dev</code> mãi mãi về sau. Ở đây điều đó không hề giả định. Migration <code>20260706130000_add_music_and_profile</code>, dòng 48–49:</p>
<pre><code class="language-sql"><span class="tok-keyword">ALTER TABLE</span> <span class="tok-string">"post_music"</span> <span class="tok-keyword">ADD CONSTRAINT</span> <span class="tok-string">"post_music_post_id_key"</span> <span class="tok-keyword">UNIQUE</span> (<span class="tok-string">"post_id"</span>);
<span class="tok-keyword">CREATE INDEX</span> <span class="tok-string">"post_music_post_id_key"</span> <span class="tok-keyword">ON</span> <span class="tok-string">"post_music"</span>(<span class="tok-string">"post_id"</span>);</code></pre>
<p>Một ràng buộc <code>UNIQUE</code> tự tạo một chỉ mục phía sau nó, LẤY ĐÚNG TÊN của ràng buộc. Dòng kế tiếp sau đó lại cố tạo một chỉ mục <em>THỨ HAI</em> với <strong>CÙNG CÁI TÊN</strong>. Trên một shadow database sạch, đó là một vụ đụng tên và lượt phát lại hỏng với mã <code>P3006</code>.</p>
<p>Vậy vì sao production không hề hấn gì? KHÔNG phải vì trình tự ấy từng hợp lệ — trên PostgreSQL hai dòng này hỏng ở <em>MỌI</em> lần chạy (lỗi <code>42P07</code>; đã phát lại thật trên PostgreSQL 16.15). Production có migration này <em>ĐƯỢC GHI NHẬN LÀ ĐÃ ÁP</em> trong <code>_prisma_migrations</code>, bằng con đường nào đi nữa, nên <code>migrate deploy</code> không bao giờ chạy lại nó. Shadow database, thứ luôn bắt đầu từ số không, đâm vào nó — và MỌI database rỗng cũng vậy: phát lại cả 236 migration của trang này vào một PostgreSQL 16 rỗng bằng <code>migrate deploy</code> thì áp được 25, dừng ở #26 với <code>P3018</code>, và 210 cái còn lại không bao giờ tới lượt. Lịch sử migration không dựng nổi một database mới; máy chủ mới, CI hay khôi phục thảm hoạ phải bắt đầu từ bản dump (Chương 15).</p>
<div class="callout warn">Cách sửa <strong>KHÔNG</strong> phải là sửa cái file đó. Nó đã được áp trên production rồi, và viết lại một migration đã áp nghĩa là mã băm đã ghi không còn khớp với thứ nằm trong lịch sử — đúng cái kiểu trôi dạt mà câu chuyện khôi phục ở Chương 15 dựa trên việc KHÔNG có. Cách làm việc trong kho mã này là VIẾT TAY SQL cho migration mới ở <code>prisma/migrations/&lt;timestamp&gt;_&lt;name&gt;/migration.sql</code> rồi áp bằng <code>prisma migrate deploy</code>, thứ không cần shadow database. Sau đó kiểm rằng không có trôi dạt bằng <code>prisma migrate diff</code> — output rỗng nghĩa là lược đồ và cơ sở dữ liệu đang khớp nhau.</div>

<h3>Khi một migration hỏng lúc deploy</h3>
<p>Prisma đánh dấu nó là thất bại và từ chối đi tiếp, và như thế là ĐÚNG: một thay đổi lược đồ áp được một nửa thì không được phép lấp liếm. Cám dỗ ở đây là <code>prisma migrate resolve --applied</code> để làm cái lỗi biến mất. ĐỪNG — nó nói với Prisma rằng migration đã thành công, và nếu nó chỉ chạy được một phần thì lược đồ và lịch sử giờ mâu thuẫn với nhau theo một kiểu mà chẳng có gì phát hiện ra, cho tới khi một migration về sau hỏng vì những lý do vô nghĩa.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Đọc lỗi THẬT</span><span class="lz-d">Câu lệnh nào hỏng, và những câu trước nó đã commit chưa? Một migration bọc trong MỘT giao dịch thì đã lùi lại sạch sẽ (11.1); một cái có nhiều câu lệnh nằm ngoài giao dịch thì có thể không. Đo thật với Prisma 5.22 trên PostgreSQL: nó gửi cả <code>migration.sql</code> thành một script, PostgreSQL chạy script đó trong MỘT giao dịch ngầm — sau khi hỏng ở #26, bảng <code>songs</code> mà chính file đó tạo ở phía trên không hề tồn tại. File nào tự mở <code>BEGIN</code>/<code>COMMIT</code> riêng (migration đổi enum của Prisma có làm vậy) sẽ chia giao dịch ấy ra, nên phải kiểm từng câu.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Soi lược đồ thật</span><span class="lz-d"><code>\\d ten_bang</code> trong psql. Cột đó có tồn tại không? Chỉ mục thì sao? Đối chiếu với thứ mà migration ĐỊNH làm.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">RỒI mới quyết định, một cách có chủ đích</span><span class="lz-d">Chỉ sau khi bạn biết cơ sở dữ liệu ĐANG THẬT SỰ ở trạng thái nào. <code>prisma migrate diff --from-url "$DATABASE_URL" --to-schema-datamodel prisma/schema.prisma --script</code> in ra phần chênh lệch dưới dạng SQL — không cần shadow database. (Prisma 5.22 KHÔNG có cờ <code>--to-database-url</code>: cờ đúng là <code>--from-url</code>/<code>--to-url</code>. Kiểu <code>--from-migrations</code> cần shadow database, thứ mà P3006 đã làm hỏng trong kho mã này.)</span></div>
</div>
<div class="pitfall"><p><strong>Bẫy — một migration tức thì trên laptop của bạn và là một sự cố trên production.</strong> Câu <code>ALTER TABLE … ADD COLUMN … NOT NULL DEFAULT 'x'</code> chạy nhanh với một nghìn dòng và, ở các bản PostgreSQL cũ, VIẾT LẠI CẢ BẢNG dưới khoá <code>ACCESS EXCLUSIVE</code> khi có một triệu dòng. Các bản hiện đại đã tối ưu trường hợp default hằng số, nhưng HÌNH DẠNG chung của rủi ro vẫn nguyên: <code>ALTER TABLE</code> lấy một cái khoá chặn <em>MỌI THỨ</em>, và nếu nó xếp hàng sau một truy vấn chạy dài thì mọi request tới sau nó CŨNG xếp hàng — nên một migration chỉ tốn 200 ms công việc vẫn có thể gây ra nhiều PHÚT chết trang trong lúc nó chờ. Đo thật trên PostgreSQL 17.11: một giao dịch bị bỏ ngỏ 8 giây làm <code>ALTER TABLE … ADD COLUMN</code> chờ 7,0 giây, và một câu <code>SELECT</code> một dòng tới sau nó chờ 6,0 giây; có <code>SET lock_timeout = '2s'</code> thì ALTER hỏng sau 2,0 giây (<code>canceling statement due to lock timeout</code>) và cũng câu <code>SELECT</code> đó chỉ chờ 0,97 giây. Trên 1.000.000 dòng, default hằng số mất 0,566 ms, còn <code>DEFAULT gen_random_uuid()</code> viết lại cả bảng trong 1,2 giây. Hãy đặt một <code>lock_timeout</code> ngắn trước khi chạy DDL để migration hỏng NHANH thay vì làm nghẽn trang, hãy tạo chỉ mục bằng <code>CREATE INDEX CONCURRENTLY</code> (thứ mà Prisma sẽ không sinh giùm bạn — phải viết tay), và hãy thử migration trên một bản sao có dữ liệu CỠ PRODUCTION, đừng bao giờ thử trên cơ sở dữ liệu dev rỗng của bạn.</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Thực hành: đọc một migration được sinh ra và đoán trước cái khoá nó sẽ lấy</span><span class="lc-sub">Nhánh Code Lab đi qua bản đồ ánh xạ Prisma ↔ SQL bằng file thật.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/nodejs/learn?lessonSlug=nodejs-7-2-luoc-do-va-migration" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Áp vào Node.js — bài 7.2 — Lược đồ, và migration sống sót được trên production</span><span class="lc-sub">Khoá Node.js dùng đúng phần này trong một API thật, qua Prisma. Giống: migrate dev và migrate deploy làm gì, bảng lịch sử _prisma_migrations, và làm gì khi một migration hỏng. Ở đó học thêm: viết lược đồ Notes từng trường, drift tìm bằng migrate diff với cơ sở dữ liệu bóng rồi sửa thành migration thật, diễn tập P3018 ⇒ P3009 và cách gỡ ba bước, thay đổi của Prisma 7.10 (migrate dev không còn sinh client). Bài này có thứ bài kia không có: bản đồ Prisma ↔ SQL nhìn từ phía cơ sở dữ liệu, một lỗi P3006 thật trong lịch sử của website này, khoá và lock_timeout khi đổi một bảng đang chạy.</span></span>
  <span class="lc-cta">MỞ BÀI NODE.JS →</span>
</a>
</div>
`,
    },

    /* ─────────────────────────── 16.2 ─────────────────────────── */
    {
      title: '16.2 — Reading a real production schema|||16.2 — Đọc một lược đồ production thật',
      slug: 'postgresql-16-2-luoc-do-that',
      type: 'LESSON',
      description: 'Lược đồ đang chạy cuongthai.com, đo tại chỗ 26/10/2026: 17.382 dòng, 602 model, 57 enum, 236 migration, 807 @@index, 1.075 @relation — 241 khoá ngoại trỏ vào users, model User có 287 trường. Cách tiếp cận một lược đồ lớn mà không bị nó nuốt chửng.',
      content: `${G162}
<div class="ml-en">
<span class="eyebrow">Chapter 16 · Lesson 16.2 · Phase 4 — In production</span>
<h2>What fifteen chapters looks like at scale</h2>
<p class="lead">Every example so far has had three tables and five rows, because that is how you learn a concept. Real schemas are not like that, and the jump is disorienting the first time. This lesson measures the actual schema behind this site so the scale stops being abstract.</p>

<h3>The numbers, counted today (26 October 2026)</h3>
<div class="out">dòng schema.prisma : 17382
số model           : 602
số enum            : 57
số migration       : 236
số @@index         : 807
số @@unique        : 229
số @relation       : 1075</div>
<p>602 models storing every user, post, message, note, course and lesson on the site — including the one you are reading. Built into PostgreSQL 16 they become 603 tables (PostGIS adds <code>spatial_ref_sys</code>), 1,751 indexes, 873 foreign keys and 57 enum types. 236 migrations is 236 deliberate changes, each one recorded and ordered.</p>
<div class="callout ok">Chapter 0 of this course quotes <strong>248 tables, 95 migrations, 6,980 lines</strong>. Those numbers were true when that chapter was written; the counts above were taken today. The first version of this lesson (26 August) counted 277 models, 117 migrations, 8,164 lines; git history of <code>schema.prisma</code> shows 122 models on 1 July, 248 on 1 August, 278 on 1 September, 365 on 1 October and 602 today. <strong>354 new models and 141 new migrations since Chapter 0's count</strong> — which is the most useful thing on this page. A schema is not a thing you design once. It is a thing that grows for as long as the product does, which is exactly why migrations, and not <code>db push</code>, are the mechanism.</div>

<h3>The gravitational centre</h3>
<p>Count, in the catalog of the built database, how many foreign keys point at each table (<code>SELECT confrelid::regclass, count(*) FROM pg_constraint WHERE contype = 'f' GROUP BY 1 ORDER BY 2 DESC</code>) and one stands out enormously:</p>
<div class="out">   bang_dich   | so_khoa_ngoai_tro_toi
---------------+-----------------------
 users         |                   241
 work_projects |                   115
 work_issues   |                    38
 languages     |                    15
 work_spaces   |                    15
 work_classes  |                    13</div>
<p><strong>241 foreign keys point at <code>users</code></strong> — more than twice the next table — and the <code>User</code> model has 287 fields, 241 of them relations. That is not a mistake, and it is not unusual. In almost any application with accounts, the user table is where everything eventually points: posts, comments, messages, notes, courses, sessions, uploads, settings. It is the schema's centre of gravity, and it tells you something practical: <strong>almost every interesting query in this system joins to <code>User</code></strong>, so its primary key is the hottest index in the database, and any migration that locks it (16.1) blocks nearly everything.</p>

<h3>How to approach a schema you did not write</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Do not read it top to bottom</span><span class="lz-d">17,382 lines in file order teaches you nothing. Start from a feature you can see in the product and find its table.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Follow the foreign keys outward</span><span class="lz-d">From one table, read only its relations. Two hops covers a feature; you almost never need more. This is the same skill as reading a query plan inside-out (Chapter 10).</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Let the indexes tell you the access patterns</span><span class="lz-d">807 <code>@@index</code> declarations are 807 statements about how this data is <em>read</em>. An index on <code>[userId, createdAt]</code> says "list a user's things, newest first" — the query is visible in the index even before you find the code.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Read migrations for the history</span><span class="lz-d">The schema shows the present; the 236 migrations show how it got here and, in their names, why. When a column looks strange, the migration that added it usually explains it.</span></div>
</div>

<h3>Useful queries against a live database</h3>
<pre><code class="language-sql"><span class="tok-comment">-- bảng lớn nhất theo dung lượng</span>
<span class="tok-keyword">SELECT</span> relname, pg_size_pretty(pg_total_relation_size(relid)) <span class="tok-keyword">AS</span> tong
<span class="tok-keyword">FROM</span> pg_stat_user_tables <span class="tok-keyword">ORDER BY</span> pg_total_relation_size(relid) <span class="tok-keyword">DESC</span> <span class="tok-keyword">LIMIT</span> 10;

<span class="tok-comment">-- bảng nào bị đọc nhiều nhất, và bằng chỉ mục hay quét tuần tự</span>
<span class="tok-keyword">SELECT</span> relname, seq_scan, idx_scan, n_live_tup
<span class="tok-keyword">FROM</span> pg_stat_user_tables <span class="tok-keyword">ORDER BY</span> seq_scan <span class="tok-keyword">DESC</span> <span class="tok-keyword">LIMIT</span> 10;</code></pre>
<p>The second one is the highest-value query in this lesson. A table with a large <code>n_live_tup</code>, a high <code>seq_scan</code> and a low <code>idx_scan</code> is being read by scanning it end to end — a missing index (Chapter 9), findable without reading a single line of application code. Measured on a copy of this schema with fake data (50,000 songs, 200 views of “songs I uploaded”): <code>songs</code> showed <code>seq_scan</code> 201, 10,050,000 tuples read, <code>idx_scan</code> 0; the plan read 711 pages per request, and after <code>CREATE INDEX CONCURRENTLY … (uploaded_by_id, created_at DESC)</code> it read 22. Not every missing index shows up as <code>seq_scan</code>, though: a lookup on <code>notes.subject_id</code> used an index that starts with <code>user_id</code> and read all 240 of its pages for 100 rows — <code>EXPLAIN (ANALYZE, BUFFERS)</code> shows it.</p>
<div class="callout warn"><code>pg_total_relation_size</code> includes indexes and TOAST; <code>pg_relation_size</code> is the table alone. With 807 <code>@@index</code> declarations (1,751 indexes in the built database) the difference is not small — on the replica with fake data, <code>notes</code> was 41 MB in total but 24 MB of table — and "the table is huge" sometimes turns out to mean "the indexes on it are huge" — a different problem with a different fix.</div>
<div class="pitfall"><p><strong>Trap — reading a schema and assuming the data matches it.</strong> The schema describes what the code <em>can</em> create from now on. The data was created by every version of the code that ever ran, plus migrations, plus manual fixes, plus imports — and it remembers all of them. A column marked <code>NOT NULL</code> today may sit above rows that predate the constraint being enforced the way you assume; two tables that "cannot" hold the same slug may hold it, because a merge copied rows into a new table without removing the old ones. This is not theoretical: on this very site, a reasoning-from-the-code conclusion that two URL spaces could not collide was <strong>wrong</strong>, and one <code>curl</code> against production would have shown both returning 200. <strong>Code tells you what is possible; only the data tells you what is true.</strong> When the question is about state, query the state. A second example sits in this repository today: <code>schema.prisma</code> names the <code>Song</code> columns <code>audioUrl</code>, <code>coverImage</code>, <code>isActive</code> with no <code>@map</code>, while the migration that created <code>songs</code> wrote <code>"audio_url"</code>, <code>"cover_image"</code>, <code>"is_active"</code>. Two files, two answers — which one production has is a question for <code>\\d songs</code> on the real database, not for reading.</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Practice: find the missing index in a schema you have never seen</span><span class="lc-sub">The Code Lab track uses the seq_scan query on a realistic schema.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 16 · Bài 16.2 · Giai đoạn 4 — Trên production</span>
<h2>Mười lăm chương trông ra sao khi ở quy mô thật</h2>
<p class="lead">Mọi ví dụ tới giờ đều có ba cái bảng và năm cái dòng, vì đó là cách người ta học một khái niệm. Lược đồ thật thì không như vậy, và cú nhảy ấy gây choáng váng ở lần đầu. Bài này ĐO lược đồ thật đang đứng sau trang này, để cái quy mô đó thôi trừu tượng.</p>

<h3>Các con số, đếm hôm nay (26/10/2026)</h3>
<div class="out">dòng schema.prisma : 17382
số model           : 602
số enum            : 57
số migration       : 236
số @@index         : 807
số @@unique        : 229
số @relation       : 1075</div>
<p>602 model lưu mọi user, bài đăng, tin nhắn, ghi chú, khoá học và bài học trên trang — kể cả cái bài bạn đang đọc. Dựng vào PostgreSQL 16, chúng thành 603 bảng (PostGIS thêm <code>spatial_ref_sys</code>), 1.751 chỉ mục, 873 khoá ngoại và 57 kiểu enum. 236 migration là 236 thay đổi CÓ CHỦ ĐÍCH, mỗi cái đều được ghi lại và có thứ tự.</p>
<div class="callout ok">Chương 0 của chính khoá này ghi <strong>248 bảng, 95 migration, 6.980 dòng</strong>. Những con số đó ĐÚNG vào lúc chương ấy được viết; các con số ở trên được đếm HÔM NAY. Bản đầu của bài này (26/08) đếm được 277 model, 117 migration, 8.164 dòng; lịch sử git của <code>schema.prisma</code> cho thấy 122 model ngày 1/7, 248 ngày 1/8, 278 ngày 1/9, 365 ngày 1/10 và 602 hôm nay. <strong>354 model mới và 141 migration mới kể từ lúc Chương 0 đếm</strong> — và đây mới là điều hữu ích nhất trên trang này. Lược đồ KHÔNG phải thứ bạn thiết kế một lần. Nó là thứ LỚN LÊN chừng nào sản phẩm còn lớn, và đó chính xác là lý do cơ chế phải là migration chứ không phải <code>db push</code>.</div>

<h3>Tâm trọng lực</h3>
<p>Đếm trong catalog của database đã dựng xem mỗi bảng có bao nhiêu khoá ngoại trỏ tới (<code>SELECT confrelid::regclass, count(*) FROM pg_constraint WHERE contype = 'f' GROUP BY 1 ORDER BY 2 DESC</code>) thì có một cái nổi bật đến mức áp đảo:</p>
<div class="out">   bang_dich   | so_khoa_ngoai_tro_toi
---------------+-----------------------
 users         |                   241
 work_projects |                   115
 work_issues   |                    38
 languages     |                    15
 work_spaces   |                    15
 work_classes  |                    13</div>
<p><strong>241 khoá ngoại trỏ vào <code>users</code></strong> — hơn gấp đôi bảng đứng kế — và model <code>User</code> có 287 trường, trong đó 241 trường là quan hệ. Đó không phải sai sót, và cũng chẳng có gì bất thường. Ở gần như mọi ứng dụng có tài khoản, bảng user là nơi rốt cuộc mọi thứ đều trỏ về: bài đăng, bình luận, tin nhắn, ghi chú, khoá học, phiên đăng nhập, tệp tải lên, thiết lập. Nó là tâm trọng lực của lược đồ, và nó nói cho bạn một điều rất thực dụng: <strong>gần như MỌI truy vấn đáng chú ý trong hệ thống này đều join tới <code>User</code></strong>, nên khoá chính của nó là chỉ mục NÓNG NHẤT trong cả cơ sở dữ liệu, và bất kỳ migration nào khoá nó lại (16.1) đều chặn gần như mọi thứ.</p>

<h3>Tiếp cận một lược đồ mà bạn không viết ra thì làm thế nào</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">ĐỪNG đọc từ trên xuống dưới</span><span class="lz-d">17.382 dòng theo thứ tự file chẳng dạy bạn điều gì. Hãy bắt đầu từ một TÍNH NĂNG bạn nhìn thấy trong sản phẩm rồi đi tìm cái bảng của nó.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Đi theo khoá ngoại RA NGOÀI</span><span class="lz-d">Từ một cái bảng, chỉ đọc các quan hệ của nó. Hai bước nhảy là đủ phủ một tính năng; bạn gần như không bao giờ cần hơn. Đây cũng chính là kỹ năng đọc một plan truy vấn từ trong ra (Chương 10).</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Để các chỉ mục kể cho bạn nghe về cách dữ liệu bị ĐỌC</span><span class="lz-d">807 khai báo <code>@@index</code> là 807 lời phát biểu về cách dữ liệu này được <em>ĐỌC</em>. Một chỉ mục trên <code>[userId, createdAt]</code> nói rằng "liệt kê các thứ của một user, mới nhất trước" — truy vấn ấy hiện ra ngay trong chỉ mục, trước cả khi bạn tìm thấy đoạn mã.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Đọc migration để biết LỊCH SỬ</span><span class="lz-d">Lược đồ cho thấy HIỆN TẠI; 236 migration cho thấy nó đã tới đây bằng cách nào và, qua tên của chúng, VÌ SAO. Khi một cái cột trông kỳ lạ, cái migration đã thêm nó vào thường giải thích được.</span></div>
</div>

<h3>Vài truy vấn hữu ích chạy trên cơ sở dữ liệu đang sống</h3>
<pre><code class="language-sql"><span class="tok-comment">-- bảng lớn nhất theo dung lượng</span>
<span class="tok-keyword">SELECT</span> relname, pg_size_pretty(pg_total_relation_size(relid)) <span class="tok-keyword">AS</span> tong
<span class="tok-keyword">FROM</span> pg_stat_user_tables <span class="tok-keyword">ORDER BY</span> pg_total_relation_size(relid) <span class="tok-keyword">DESC</span> <span class="tok-keyword">LIMIT</span> 10;

<span class="tok-comment">-- bảng nào bị đọc nhiều nhất, và bằng chỉ mục hay quét tuần tự</span>
<span class="tok-keyword">SELECT</span> relname, seq_scan, idx_scan, n_live_tup
<span class="tok-keyword">FROM</span> pg_stat_user_tables <span class="tok-keyword">ORDER BY</span> seq_scan <span class="tok-keyword">DESC</span> <span class="tok-keyword">LIMIT</span> 10;</code></pre>
<p>Câu thứ hai là truy vấn ĐÁNG GIÁ NHẤT trong bài này. Một cái bảng có <code>n_live_tup</code> lớn, <code>seq_scan</code> cao và <code>idx_scan</code> thấp nghĩa là nó đang bị đọc bằng cách quét từ đầu tới cuối — một chỉ mục còn THIẾU (Chương 9), tìm ra được mà không cần đọc một dòng mã ứng dụng nào. Đo trên một bản sao của lược đồ này với dữ liệu giả (50.000 bài hát, 200 lượt xem trang “bài hát tôi tải lên”): <code>songs</code> có <code>seq_scan</code> 201, đọc 10.050.000 dòng, <code>idx_scan</code> 0; mỗi request đọc 711 trang, và sau <code>CREATE INDEX CONCURRENTLY … (uploaded_by_id, created_at DESC)</code> chỉ còn 22. Nhưng không phải chỉ mục thiếu nào cũng lộ ra ở <code>seq_scan</code>: tra <code>notes.subject_id</code> dùng một chỉ mục bắt đầu bằng <code>user_id</code> và đọc cả 240 trang của nó cho 100 dòng — <code>EXPLAIN (ANALYZE, BUFFERS)</code> cho thấy điều đó.</p>
<div class="callout warn"><code>pg_total_relation_size</code> bao gồm cả chỉ mục và TOAST; <code>pg_relation_size</code> chỉ tính riêng bảng. Với 807 khai báo <code>@@index</code> (1.751 chỉ mục trong database đã dựng) thì khác biệt không hề nhỏ — trên bản sao có dữ liệu giả, <code>notes</code> tổng cộng 41 MB nhưng riêng bảng chỉ 24 MB — và "cái bảng này khổng lồ" đôi khi hoá ra lại nghĩa là "các chỉ mục trên nó khổng lồ" — một vấn đề KHÁC với một cách sửa KHÁC.</div>
<div class="pitfall"><p><strong>Bẫy — đọc lược đồ rồi cho rằng DỮ LIỆU khớp với nó.</strong> Lược đồ mô tả những gì mã <em>CÓ THỂ</em> tạo ra KỂ TỪ BÂY GIỜ. Còn dữ liệu thì được tạo ra bởi MỌI phiên bản mã từng chạy, cộng với migration, cộng với các lần sửa tay, cộng với các đợt nhập liệu — và nó NHỚ hết. Một cột hôm nay mang <code>NOT NULL</code> có thể đang nằm trên những dòng có từ trước khi ràng buộc ấy được thực thi theo cách bạn tưởng; hai cái bảng "KHÔNG THỂ" chứa cùng một slug thì lại có thể đang chứa, vì một cuộc gộp đã chép các dòng sang bảng mới mà không xoá bảng cũ đi. Điều này không hề lý thuyết: trên chính trang này, một kết luận suy-từ-mã rằng hai không gian URL không thể trùng nhau đã <strong>SAI</strong>, và chỉ một lệnh <code>curl</code> vào production là đã cho thấy cả hai đều trả 200. <strong>Mã nói cho bạn điều gì là KHẢ DĨ; chỉ có dữ liệu mới nói điều gì là THẬT.</strong> Khi câu hỏi là về trạng thái, hãy đi hỏi trạng thái. Một ví dụ thứ hai nằm ngay trong kho mã hôm nay: <code>schema.prisma</code> đặt tên các cột của <code>Song</code> là <code>audioUrl</code>, <code>coverImage</code>, <code>isActive</code> mà không có <code>@map</code>, trong khi migration tạo bảng <code>songs</code> lại viết <code>"audio_url"</code>, <code>"cover_image"</code>, <code>"is_active"</code>. Hai file, hai câu trả lời — production thật sự có cột nào là câu hỏi dành cho <code>\\d songs</code> trên database thật, không phải cho việc đọc.</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Thực hành: tìm chỉ mục còn thiếu trong một lược đồ bạn chưa từng thấy</span><span class="lc-sub">Nhánh Code Lab dùng truy vấn seq_scan trên một lược đồ sát thực tế.</span></span>
</a>
</div>
`,
    },

    /* ─────────────────────────── 16.3 ─────────────────────────── */
    {
      title: '16.3 — The production checklist|||16.3 — Checklist trước khi ra production',
      slug: 'postgresql-16-3-checklist',
      type: 'LESSON',
      description: 'Danh sách rút ra từ mười lăm chương trước: sao lưu đã khôi phục thử chưa, pool đã tính chưa, quan trắc đã bật TRƯỚC khi cần chưa, autovacuum đã chỉnh theo bảng nóng chưa, và những cái khoá nào có thể làm chết trang lúc migration.',
      content: `${G163}
<div class="ml-en">
<span class="eyebrow">Chapter 16 · Lesson 16.3 · Phase 4 — In production</span>
<h2>What to check before real users arrive</h2>
<p class="lead">Nothing here is new. Every item is a chapter you have already read, restated as something you can verify in an afternoon. The reason to have it as a list is that these failures do not announce themselves — each one is invisible until the day it is total.</p>

<h3>1 · Backups you have actually restored</h3>
<pre><code class="language-sql">pg_restore -d scratch_db backup.dump &amp;&amp; psql -d scratch_db -c <span class="tok-string">"SELECT count(*) FROM users;"</span></code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">A dump runs on a schedule, and its exit status is checked</span><span class="lz-d">A cron job writing zero-byte files reports success forever (15.1).</span></div>
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">Backups live on different storage from the database</span><span class="lz-d">Same disk means one failure loses both.</span></div>
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">A restore has been rehearsed, end to end, with a row count compared</span><span class="lz-d">Until then you have a file, not a backup.</span></div>
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">You know your worst case in minutes</span><span class="lz-d">Nightly dump alone = up to 24 hours. If that is unacceptable, WAL archiving (15.2) is the answer.</span></div>
</div>

<h3>2 · Connections that add up</h3>
<pre><code class="language-sql"><span class="tok-keyword">SELECT</span> count(*), (<span class="tok-keyword">SELECT</span> setting <span class="tok-keyword">FROM</span> pg_settings <span class="tok-keyword">WHERE</span> name=<span class="tok-string">'max_connections'</span>)
<span class="tok-keyword">FROM</span> pg_stat_activity;</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">(processes × pool) &lt; <code>max_connections</code>, with headroom</span><span class="lz-d">Count every process — web, workers, cron, migrations, exporters, your psql (14.1).</span></div>
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">Pool sized to the server, not to hope</span><span class="lz-d">≈ (cores × 2) + disks. Raising <code>max_connections</code> is not the fix.</span></div>
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t"><code>idle_in_transaction_session_timeout</code> is set</span><span class="lz-d">One forgotten <code>BEGIN</code> blocks vacuum across the whole database (11.1, 14.3).</span></div>
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">If PgBouncer: transaction mode, <code>pgbouncer=true</code>, direct URL for migrations</span><span class="lz-d">And app pools shrunk to match (14.2).</span></div>
</div>

<h3>3 · Observability switched on before you need it</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t"><code>shared_preload_libraries = 'pg_stat_statements'</code></span><span class="lz-d">Needs a restart, so it cannot be added during the incident (14.4).</span></div>
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t"><code>log_min_duration_statement</code> and <code>log_lock_waits</code></span><span class="lz-d">Cheap, set-and-forget, and unanswerable afterwards without them.</span></div>
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">Alarms on: connection %, oldest transaction, dead-tuple ratio, <code>age(datfrozenxid)</code>, cache hit ratio</span><span class="lz-d">The five from 14.4. Wraparound in particular is boring for years and then an outage.</span></div>
</div>

<h3>4 · Vacuum keeping up</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">Autovacuum tuned per table on the two or three that churn</span><span class="lz-d">The 20% default threshold is far too loose for a large hot table (14.3).</span></div>
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">No replication slot with <code>active = f</code> and a growing size</span><span class="lz-d">It fills the disk and blocks vacuum simultaneously (15.2).</span></div>
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">A retention policy implemented as <code>DROP PARTITION</code>, not <code>DELETE</code></span><span class="lz-d">Measured 19× faster and leaves no bloat behind (15.4).</span></div>
</div>

<h3>5 · Migrations that cannot take the site down</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">A short <code>lock_timeout</code> before DDL</span><span class="lz-d">So a migration fails fast instead of queueing every request behind it (16.1).</span></div>
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">New indexes use <code>CREATE INDEX CONCURRENTLY</code></span><span class="lz-d">Hand-written; the ORM will not generate it.</span></div>
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">Tested against production-sized data</span><span class="lz-d">An empty dev database proves the syntax and nothing else.</span></div>
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t"><code>migrate deploy</code> on production; never <code>migrate dev</code>, never <code>db push</code></span><span class="lz-d">And never auto-resolve a failed migration.</span></div>
</div>

<h3>6 · Correctness under concurrency</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">No read-modify-write on a shared counter or balance</span><span class="lz-d">Use one atomic statement. The lost update (11.4) is silent and costs data.</span></div>
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">Multi-row locks acquired in a consistent order</span><span class="lz-d">The whole fix for deadlocks (11.4).</span></div>
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">If <code>SERIALIZABLE</code> is used anywhere, a retry loop catches <code>40001</code></span><span class="lz-d">Without it you have made the system fail under load, not made it correct (11.3).</span></div>
</div>
<div class="callout warn"><p><strong>Prisma 5.22: the retry test must catch three shapes.</strong> A retry loop that only checks <code>P2034</code> misses real deadlocks. Measured in Lab 9: inside an interactive transaction using the model API, a deadlock (40P01) arrives as <code>PrismaClientUnknownRequestError</code> with <strong>no <code>code</code></strong> (<code>P2034</code> — “write conflict or a deadlock” — is what serialization conflicts get), and a <code>lock_timeout</code> error (55P03) carries no code either. With <code>$queryRaw</code> the error is <code>P2010</code> and the SQLSTATE sits in <code>meta.code</code> (<code>40001</code> or <code>40P01</code>). Retry on all of them:</p><pre><code class="language-ts">function nenThuLai(e: unknown): boolean {
  const x = e as { code?: string; meta?: { code?: string }; message?: string };
  if (x.code === 'P2034') return true;                                   // model API: serialization / write conflict
  if (x.code === 'P2010') return ['40001', '40P01'].includes(x.meta?.code ?? ''); // $queryRaw: SQLSTATE in meta.code
  return /code: "(40001|40P01)"|deadlock detected/.test(x.message ?? ''); // model API deadlock: UnknownRequestError, no code — SQLSTATE only in the text
}</code></pre><p>Lab 9 measured this on real PostgreSQL 17.</p></div>
<h3>7 · Timeouts and least privilege on the application role</h3>
<pre><code class="language-sql">ALTER ROLE ctshop_app SET statement_timeout = '5s';
ALTER ROLE ctshop_app SET idle_in_transaction_session_timeout = '30s';
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO ctshop_app;</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">Timeouts are set on the role the app logs in with</span><span class="lz-d">Measured on PostgreSQL 17.11: <code>SET statement_timeout = '1s'; SELECT pg_sleep(2);</code> → <code>ERROR: canceling statement due to statement timeout</code>; a session that ran <code>BEGIN</code> and then sat idle past <code>idle_in_transaction_session_timeout</code> got <code>FATAL: terminating connection due to idle-in-transaction timeout</code>. On the production image both default to 0 (off).</span></div>
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">The app role is not the owner of the schema</span><span class="lz-d">Logged in as <code>ctshop_app</code>: SELECT and INSERT work, while <code>DROP TABLE orders</code> → <code>must be owner of table orders</code>, <code>TRUNCATE customer</code> → <code>permission denied</code>. Migrations run as a separate owner role.</span></div>
</div>

<h3>8 · The host: disk and shared memory</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">Free disk on the data volume is alarmed well before it runs out</span><span class="lz-d">On this site, Docker build cache grew to 7.6 GB on the same disk as PostgreSQL and a deploy died with <code>no space left on device</code> (18 Aug 2026); builds moved off the server and a weekly cleanup job now guards that disk.</span></div>
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">The container has enough <code>/dev/shm</code></span><span class="lz-d">With Docker's default 64 MB, a parallel <code>CREATE INDEX … USING hnsw</code> failed with <code>could not resize shared memory segment … No space left on device</code> (16.2). Set <code>shm_size</code> for the database container.</span></div>
</div>

<h3>The whole list as one script</h3>
<p>Every item above is a query. Put them in one file and run it on a schedule. Run against a database built from this site's real schema on the production PostgreSQL 16 image, with its default configuration:</p>
<div class="out">                  muc                   |   gia_tri    | dat
----------------------------------------+--------------+-----
 1 kết nối đang dùng / max              | 1 / 100      | ✓
 2 giao dịch già nhất                   | không có     | ✓
 3 idle_in_transaction_session_timeout  | 0            | ✗
 4 statement_timeout (máy chủ / role)   | 0 / chưa đặt | ✗
 5 pg_stat_statements đã nạp            | (trống)      | ✗
 6 log_min_duration_statement (ms)      | -1           | ✗
 7 log_lock_waits                       | off          | ✗
 8 khoá ngoại không có chỉ mục          | 187          | ✗
 9 bảng có &gt; 20% dòng chết              | 0            | ✓
 10 replication slot bỏ rơi             | 0            | ✓
 11 age(datfrozenxid) lớn nhất          | 4618         | ✓
 12 chỉ mục INVALID (CONCURRENTLY hỏng) | 0            | ✓</div>
<p>Four settings, one role setting and a restart turned items 3–7 green. Item 8 stays red on purpose: each foreign key needs a decision based on how its parent rows are deleted and how big the table is, not a blind loop of <code>CREATE INDEX</code>. The <code>docker-compose.yml</code> of this repository sets ten <code>-c</code> tuning flags for the database container; <code>shared_preload_libraries</code>, <code>log_min_duration_statement</code> and <code>log_lock_waits</code> are not among them, which is worth checking on the real server with <code>SHOW</code>.</p>
<div class="callout ok">If you do only four of these, do these four: <strong>rehearse a restore, count your connections, enable <code>pg_stat_statements</code>, and remove every read-modify-write.</strong> They cover the four failures that most reliably take a small production database down, and none of them takes more than an afternoon.</div>
<div class="pitfall"><p><strong>Trap — treating this as a launch checklist rather than a recurring one.</strong> Every item here decays. The pool arithmetic was correct until someone added a worker; the backup worked until a credential rotated; autovacuum kept up until the table grew ten times; the restore rehearsal passed in March and the schema gained an extension in June. A checklist run once tells you about the system as it was on the day you ran it, and the most dangerous state is the one where everything was verified long enough ago that everyone remembers it being verified. Put the whole list on a calendar — quarterly is enough for most of it, and the restore rehearsal deserves to be automated so it is not a thing anyone has to remember.</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Practice: run the whole checklist against a database and record what fails</span><span class="lc-sub">The Code Lab track ships every query above as a single script.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 16 · Bài 16.3 · Giai đoạn 4 — Trên production</span>
<h2>Cần kiểm gì trước khi người dùng thật kéo tới</h2>
<p class="lead">Không có gì ở đây là mới. Mỗi mục đều là một chương bạn đã đọc rồi, chỉ được phát biểu lại thành thứ bạn kiểm chứng được trong một buổi chiều. Lý do phải có nó dưới dạng DANH SÁCH là vì những kiểu hỏng này KHÔNG tự thông báo — mỗi cái đều vô hình cho tới ngày nó thành toàn phần.</p>

<h3>1 · Sao lưu mà bạn ĐÃ THẬT SỰ khôi phục thử</h3>
<pre><code class="language-sql">pg_restore -d scratch_db backup.dump &amp;&amp; psql -d scratch_db -c <span class="tok-string">"SELECT count(*) FROM users;"</span></code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">Có một lượt dump chạy theo lịch, và mã thoát của nó ĐƯỢC KIỂM</span><span class="lz-d">Một job cron ghi ra file 0 byte sẽ báo thành công mãi mãi (15.1).</span></div>
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">Bản sao lưu nằm ở chỗ lưu trữ KHÁC với cơ sở dữ liệu</span><span class="lz-d">Cùng một đĩa nghĩa là một sự cố mất cả hai.</span></div>
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">Đã DIỄN TẬP một lượt khôi phục, từ đầu tới cuối, có đối chiếu số dòng</span><span class="lz-d">Tới trước lúc đó thì bạn có một cái FILE, không phải một bản sao lưu.</span></div>
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">Bạn biết trường hợp xấu nhất của mình là bao nhiêu PHÚT</span><span class="lz-d">Chỉ dump hằng đêm = tới 24 giờ. Nếu không chấp nhận được thì lưu trữ WAL (15.2) là câu trả lời.</span></div>
</div>

<h3>2 · Kết nối cộng lại phải lọt</h3>
<pre><code class="language-sql"><span class="tok-keyword">SELECT</span> count(*), (<span class="tok-keyword">SELECT</span> setting <span class="tok-keyword">FROM</span> pg_settings <span class="tok-keyword">WHERE</span> name=<span class="tok-string">'max_connections'</span>)
<span class="tok-keyword">FROM</span> pg_stat_activity;</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">(số tiến trình × pool) &lt; <code>max_connections</code>, còn dư chỗ</span><span class="lz-d">Đếm MỌI tiến trình — web, worker, cron, migration, exporter, cái psql của bạn (14.1).</span></div>
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">Pool chỉnh theo MÁY CHỦ, không phải theo hy vọng</span><span class="lz-d">≈ (số nhân × 2) + số đĩa. Tăng <code>max_connections</code> KHÔNG phải cách sửa.</span></div>
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">Đã đặt <code>idle_in_transaction_session_timeout</code></span><span class="lz-d">Một lệnh <code>BEGIN</code> bị quên sẽ chặn vacuum trên TOÀN BỘ cơ sở dữ liệu (11.1, 14.3).</span></div>
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">Nếu dùng PgBouncer: chế độ transaction, <code>pgbouncer=true</code>, URL trực tiếp cho migration</span><span class="lz-d">Và pool phía app đã được thu nhỏ cho khớp (14.2).</span></div>
</div>

<h3>3 · Quan trắc bật TRƯỚC khi bạn cần tới</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t"><code>shared_preload_libraries = 'pg_stat_statements'</code></span><span class="lz-d">Cần khởi động lại, nên KHÔNG thể thêm vào giữa lúc sự cố (14.4).</span></div>
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t"><code>log_min_duration_statement</code> và <code>log_lock_waits</code></span><span class="lz-d">Rẻ, bật-rồi-quên, và không có chúng thì sau đó không trả lời được gì.</span></div>
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">Cảnh báo cho: % kết nối, giao dịch già nhất, tỉ lệ dead tuple, <code>age(datfrozenxid)</code>, tỉ lệ trúng cache</span><span class="lz-d">Năm cái ở 14.4. Riêng wraparound thì nhàm chán suốt nhiều năm rồi thành một sự cố.</span></div>
</div>

<h3>4 · Vacuum theo kịp</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">Autovacuum đã chỉnh theo TỪNG BẢNG cho hai ba cái biến động nhiều</span><span class="lz-d">Ngưỡng mặc định 20% là quá lỏng với một bảng lớn và nóng (14.3).</span></div>
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">Không có replication slot nào <code>active = f</code> mà kích thước đang tăng</span><span class="lz-d">Nó làm đầy đĩa VÀ chặn vacuum cùng lúc (15.2).</span></div>
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">Chính sách lưu giữ được cài đặt bằng <code>DROP PARTITION</code>, không phải <code>DELETE</code></span><span class="lz-d">Đo được nhanh gấp 19 lần và không để lại bloat (15.4).</span></div>
</div>

<h3>5 · Migration không thể làm chết trang</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">Một <code>lock_timeout</code> ngắn đặt trước DDL</span><span class="lz-d">Để migration hỏng NHANH thay vì bắt mọi request xếp hàng sau nó (16.1).</span></div>
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">Chỉ mục mới dùng <code>CREATE INDEX CONCURRENTLY</code></span><span class="lz-d">Viết tay; ORM sẽ không sinh nó ra giùm bạn.</span></div>
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">Đã thử trên dữ liệu CỠ PRODUCTION</span><span class="lz-d">Một cơ sở dữ liệu dev rỗng chỉ chứng minh được cú pháp, ngoài ra không gì cả.</span></div>
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t"><code>migrate deploy</code> trên production; không bao giờ <code>migrate dev</code>, không bao giờ <code>db push</code></span><span class="lz-d">Và không bao giờ tự-động-resolve một migration đã hỏng.</span></div>
</div>

<h3>6 · Đúng đắn khi có đồng thời</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">Không có chỗ nào đọc-sửa-ghi trên một bộ đếm hay số dư dùng chung</span><span class="lz-d">Hãy dùng MỘT câu lệnh nguyên tử. Lost update (11.4) thì ÂM THẦM và làm mất dữ liệu.</span></div>
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">Khoá nhiều dòng thì lấy theo một THỨ TỰ nhất quán</span><span class="lz-d">Đó là toàn bộ cách sửa deadlock (11.4).</span></div>
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">Nếu có dùng <code>SERIALIZABLE</code> ở đâu đó, phải có vòng thử lại bắt <code>40001</code></span><span class="lz-d">Không có nó thì bạn đã làm hệ thống HỎNG khi tải cao, chứ không làm nó đúng (11.3).</span></div>
</div>
<div class="callout warn"><p><strong>Prisma 5.22: hàm kiểm tra thử lại phải bắt ba dạng lỗi.</strong> Vòng thử lại chỉ kiểm <code>P2034</code> sẽ bỏ lọt deadlock thật. Lab 9 đo thật: trong interactive transaction dùng API model, deadlock (40P01) ra <code>PrismaClientUnknownRequestError</code> <strong>KHÔNG có <code>code</code></strong> (<code>P2034</code> — “write conflict or a deadlock” — là mã xung đột serialization nhận được), còn lỗi <code>lock_timeout</code> (55P03) cũng không mã. Với <code>$queryRaw</code> lỗi là <code>P2010</code> và SQLSTATE nằm ở <code>meta.code</code> (<code>40001</code> hoặc <code>40P01</code>). Hãy thử lại với cả ba:</p><pre><code class="language-ts">function nenThuLai(e: unknown): boolean {
  const x = e as { code?: string; meta?: { code?: string }; message?: string };
  if (x.code === 'P2034') return true;                                   // model API: serialization / write conflict
  if (x.code === 'P2010') return ['40001', '40P01'].includes(x.meta?.code ?? ''); // $queryRaw: SQLSTATE in meta.code
  return /code: "(40001|40P01)"|deadlock detected/.test(x.message ?? ''); // model API deadlock: UnknownRequestError, no code — SQLSTATE only in the text
}</code></pre><p>Lab 9 đã đo điều này trên PostgreSQL 17 thật.</p></div>
<h3>7 · Timeout và quyền tối thiểu trên role của ứng dụng</h3>
<pre><code class="language-sql">ALTER ROLE ctshop_app SET statement_timeout = '5s';
ALTER ROLE ctshop_app SET idle_in_transaction_session_timeout = '30s';
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO ctshop_app;</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">Timeout được đặt trên role mà ứng dụng đăng nhập</span><span class="lz-d">Đo trên PostgreSQL 17.11: <code>SET statement_timeout = '1s'; SELECT pg_sleep(2);</code> → <code>ERROR: canceling statement due to statement timeout</code>; một phiên chạy <code>BEGIN</code> rồi ngồi im quá <code>idle_in_transaction_session_timeout</code> thì nhận <code>FATAL: terminating connection due to idle-in-transaction timeout</code>. Trên ảnh production cả hai mặc định là 0 (tắt).</span></div>
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">Role của ứng dụng KHÔNG sở hữu lược đồ</span><span class="lz-d">Đăng nhập bằng <code>ctshop_app</code>: SELECT và INSERT chạy được, còn <code>DROP TABLE orders</code> → <code>must be owner of table orders</code>, <code>TRUNCATE customer</code> → <code>permission denied</code>. Migration chạy bằng một role chủ sở hữu riêng.</span></div>
</div>

<h3>8 · Máy chủ: đĩa và bộ nhớ chung</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">Dung lượng trống của ổ dữ liệu có cảnh báo từ sớm</span><span class="lz-d">Trên chính trang này, cache build của Docker phình tới 7,6 GB trên đúng cái đĩa chứa PostgreSQL và một lần deploy chết với <code>no space left on device</code> (18/08/2026); việc build đã dời khỏi máy chủ và một job dọn dẹp hằng tuần giờ canh cái đĩa đó.</span></div>
<div class="lz-step"><span class="lz-k">☐</span><span class="lz-t">Container có đủ <code>/dev/shm</code></span><span class="lz-d">Với 64 MB mặc định của Docker, một lệnh <code>CREATE INDEX … USING hnsw</code> chạy song song đã hỏng với <code>could not resize shared memory segment … No space left on device</code> (16.2). Hãy đặt <code>shm_size</code> cho container database.</span></div>
</div>

<h3>Cả danh sách thành một script</h3>
<p>Mọi mục ở trên đều là một truy vấn. Gom chúng vào một file và chạy theo lịch. Chạy trên một database dựng từ lược đồ thật của trang này, bằng ảnh PostgreSQL 16 của production với cấu hình mặc định:</p>
<div class="out">                  muc                   |   gia_tri    | dat
----------------------------------------+--------------+-----
 1 kết nối đang dùng / max              | 1 / 100      | ✓
 2 giao dịch già nhất                   | không có     | ✓
 3 idle_in_transaction_session_timeout  | 0            | ✗
 4 statement_timeout (máy chủ / role)   | 0 / chưa đặt | ✗
 5 pg_stat_statements đã nạp            | (trống)      | ✗
 6 log_min_duration_statement (ms)      | -1           | ✗
 7 log_lock_waits                       | off          | ✗
 8 khoá ngoại không có chỉ mục          | 187          | ✗
 9 bảng có &gt; 20% dòng chết              | 0            | ✓
 10 replication slot bỏ rơi             | 0            | ✓
 11 age(datfrozenxid) lớn nhất          | 4618         | ✓
 12 chỉ mục INVALID (CONCURRENTLY hỏng) | 0            | ✓</div>
<p>Bốn thiết lập, một thiết lập cho role và một lần khởi động lại đã biến mục 3–7 thành xanh. Mục 8 cố ý để đỏ: mỗi khoá ngoại cần một quyết định dựa trên cách dòng cha bị xoá và cỡ của bảng, không phải một vòng lặp <code>CREATE INDEX</code> mù quáng. File <code>docker-compose.yml</code> của kho mã này đặt mười cờ <code>-c</code> tinh chỉnh cho container database; <code>shared_preload_libraries</code>, <code>log_min_duration_statement</code> và <code>log_lock_waits</code> không nằm trong số đó — đáng kiểm lại trên máy chủ thật bằng <code>SHOW</code>.</p>
<div class="callout ok">Nếu chỉ làm được bốn mục, hãy làm bốn mục này: <strong>diễn tập một lượt khôi phục, đếm số kết nối, bật <code>pg_stat_statements</code>, và gỡ sạch mọi chỗ đọc-sửa-ghi.</strong> Chúng phủ đúng bốn kiểu hỏng thường xuyên hạ gục một cơ sở dữ liệu production nhỏ nhất, và không cái nào tốn quá một buổi chiều.</div>
<div class="pitfall"><p><strong>Bẫy — coi đây là checklist RA MẮT thay vì checklist ĐỊNH KỲ.</strong> Mọi mục ở đây đều PHÂN RÃ theo thời gian. Phép tính pool vốn đúng, cho tới khi có người thêm một worker; bản sao lưu vốn chạy, cho tới khi một cái khoá được xoay vòng; autovacuum vốn theo kịp, cho tới khi cái bảng lớn lên mười lần; lượt diễn tập khôi phục vốn đạt hồi tháng Ba, rồi tháng Sáu lược đồ nhận thêm một extension. Một checklist chạy MỘT LẦN chỉ kể cho bạn về hệ thống của đúng cái ngày bạn chạy nó, và trạng thái nguy hiểm nhất là trạng thái mà mọi thứ đã được kiểm chứng đủ lâu để ai cũng NHỚ RẰNG nó từng được kiểm chứng. Hãy đặt cả danh sách này lên lịch — hằng quý là đủ cho phần lớn các mục, và riêng lượt diễn tập khôi phục thì xứng đáng được TỰ ĐỘNG HOÁ để nó không còn là thứ ai đó phải nhớ.</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Thực hành: chạy cả checklist trên một cơ sở dữ liệu và ghi lại cái nào trượt</span><span class="lc-sub">Nhánh Code Lab kèm sẵn mọi truy vấn ở trên gói trong một script.</span></span>
</a>
</div>
`,
    },

    /* ─────────────────────────── 16.4 ─────────────────────────── */
    {
      title: '16.4 — Capstone: diagnose four real failures|||16.4 — Capstone: chẩn đoán bốn sự cố có thật',
      slug: 'postgresql-16-4-capstone',
      type: 'LESSON',
      description: 'Bốn tình huống, mỗi cái là một sự cố production có thật với triệu chứng gây hiểu lầm. Với mỗi cái: bạn chạy truy vấn nào trước, bạn suy ra gì, và bạn sửa thế nào — dùng tới cả mười lăm chương trước.',
      content: `${G164}
<div class="ml-en">
<span class="eyebrow">Chapter 16 · Lesson 16.4 · Phase 4 — In production</span>
<h2>Four pagers, four investigations</h2>
<p class="lead">The course ends the way the work actually arrives: with a symptom, not a diagnosis. Read each scenario, decide what you would run <em>first</em>, then read on. The skill being tested is not recall — it is knowing which of fifteen chapters this particular symptom belongs to.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Capture state before you change anything</span><span class="lz-d"><code>pg_stat_activity</code>, the top of <code>pg_stat_statements</code>, connection counts by application. Sixty seconds, and it is the only chance you get.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Ask "right now" before "over time"</span><span class="lz-d"><code>pg_stat_activity</code> answers what is happening this second — a stuck transaction, a lock wait, a connection flood. Most incidents end here.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Then ask what has been expensive</span><span class="lz-d"><code>pg_stat_statements</code> ordered by <code>total_exec_time</code>. This finds the slow-burn problems the live view cannot show.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Only now open EXPLAIN</span><span class="lz-d">Once you know <em>which</em> query, <code>EXPLAIN ANALYZE</code> tells you why. Starting here is how people spend an hour optimising a query that was never the problem.</span></div>
<div class="lz-step"><span class="lz-k">→</span><span class="lz-t">Restart last, never first</span><span class="lz-d">It often restores service and always destroys the evidence — so the cause survives and returns with nothing left to diagnose.</span></div>
</div>
<h3>Case 1 — "The site got slow this afternoon and nothing was deployed"</h3>
<p><strong>Symptom.</strong> Response times tripled over about an hour. No deploy, no traffic spike, no error rate change. One table's queries are notably worse than the rest.</p>
<p><strong>First query.</strong> Not <code>EXPLAIN</code>. Run this:</p>
<pre><code class="language-sql"><span class="tok-keyword">SELECT</span> pid, now()-xact_start <span class="tok-keyword">AS</span> tuoi, state, left(query,60)
<span class="tok-keyword">FROM</span> pg_stat_activity <span class="tok-keyword">WHERE</span> xact_start <span class="tok-keyword">IS NOT NULL</span> <span class="tok-keyword">ORDER BY</span> tuoi <span class="tok-keyword">DESC</span>;</code></pre>
<p><strong>What you are looking for.</strong> A session in <code>idle in transaction</code> hours old, with a value in <code>backend_xid</code> (it has written data) or <code>backend_xmin</code> (it holds a snapshot). Either one stops <code>VACUUM</code> from removing any newer dead row version — <em>anywhere in the database</em> (11.1, 14.3). The hot table accumulates dead tuples, every scan reads more pages, and queries degrade gradually with no change to the code. Confirm with the dead-tuple ratio from 14.3. Reproduced on a copy of this site's schema (PostgreSQL 16.15): with one session idle in a transaction, <code>VACUUM (VERBOSE)</code> reported <code>40000 are dead but not yet removable</code> with a removable cutoff equal to that session's <code>backend_xmin</code>; after <code>pg_terminate_backend</code>, the same VACUUM reported <code>40000 removed</code>.</p>
<p><strong>Fix.</strong> <code>pg_terminate_backend(pid)</code> — not <code>pg_cancel_backend</code>, which cancels a <em>running query</em> and does nothing to a session that is idle in a transaction (measured: it returned <code>t</code> and the session stayed <code>idle in transaction</code>) — then <code>VACUUM</code> the affected table. Then set <code>idle_in_transaction_session_timeout</code> so it cannot recur, and find the application path that opens a transaction and forgets it.</p>
<div class="callout warn">The misleading part is that the slow table is often <em>not</em> the one the stuck transaction touched. That is why "which query is slow" is the wrong first question here — the cause is global, the symptom is local.</div>

<h3>Case 2 — "Users say their balance is wrong, but no errors anywhere"</h3>
<p><strong>Symptom.</strong> Occasional, unreproducible, always <em>less</em> than it should be. No exceptions in the logs. Every transaction reported success.</p>
<p><strong>First move.</strong> Do not query the database. Read the code path that writes the balance, and look for this shape:</p>
<pre><code class="language-sql"><span class="tok-keyword">const</span> row = <span class="tok-keyword">await</span> db.query(<span class="tok-string">'SELECT balance FROM accounts WHERE id=$1'</span>, [id]);
<span class="tok-keyword">const</span> moi = row.balance - amount;                       <span class="tok-comment">// ← tính ở đây</span>
<span class="tok-keyword">await</span> db.query(<span class="tok-string">'UPDATE accounts SET balance=$1 WHERE id=$2'</span>, [moi, id]);</code></pre>
<p><strong>What it is.</strong> A lost update (11.4). Two concurrent requests both read the old value; the second overwrites the first's result. Measured in that lesson: 100 − 10 − 20 finished at <strong>80.00</strong> instead of 70.00, with both transactions reporting success. It is silent by construction, which is why the logs are clean.</p>
<p><strong>Fix.</strong> One atomic statement — <code>UPDATE accounts SET balance = balance - $1 WHERE id = $2</code> — which measured correctly at 70.00 with no locking code at all. Where the new value genuinely cannot be arithmetic on the old, <code>SELECT … FOR UPDATE</code> first.</p>

<h3>Case 3 — "Deploys started failing: 'too many clients already'"</h3>
<p><strong>Symptom.</strong> The application works, but migrations during deploy fail to connect. Later, under load, user requests start failing too.</p>
<p><strong>First query.</strong> Count and attribute:</p>
<pre><code class="language-sql"><span class="tok-keyword">SELECT</span> usename, application_name, count(*)
<span class="tok-keyword">FROM</span> pg_stat_activity <span class="tok-keyword">GROUP BY</span> 1,2 <span class="tok-keyword">ORDER BY</span> 3 <span class="tok-keyword">DESC</span>;</code></pre>
<p><strong>What it is.</strong> The multiplication from 14.1. Someone added a worker container, and (processes × pool) crossed <code>max_connections</code>. Measured on a real server: connection 101 failed with exactly <code>sorry, too many clients already</code>. Migrations fail first because they connect last.</p>
<p><strong>Fix.</strong> Shrink the pools so the product fits with headroom, or introduce PgBouncer in transaction mode <em>and</em> shrink the pools anyway (14.2). Do <strong>not</strong> raise <code>max_connections</code> — on a small VPS that trades a clean refusal for the OOM killer.</p>

<h3>Case 4 — "A user reports a change they saved is missing, then it appears"</h3>
<p><strong>Symptom.</strong> Intermittent. Save, redirect, the change is not there; refresh a moment later and it is. Only since read replicas were introduced.</p>
<p><strong>First query.</strong> On the primary:</p>
<pre><code class="language-sql"><span class="tok-keyword">SELECT</span> state, sync_state, pg_wal_lsn_diff(sent_lsn, replay_lsn) <span class="tok-keyword">AS</span> byte_tre
<span class="tok-keyword">FROM</span> pg_stat_replication;</code></pre>
<p><strong>What it is.</strong> Async replication lag (15.3). The write went to the primary; the redirect's read was routed to a replica that had not replayed it yet. Nothing is broken — <code>sync_state = async</code> means the primary commits without waiting, which is the default and usually correct.</p>
<p><strong>Fix.</strong> Route reads that follow a write within the same user action to the primary. Reserve replicas for genuinely independent reads — reports, dashboards, <code>pg_dump</code>.</p>

<div class="callout ok"><strong>The pattern across all four.</strong> Each symptom pointed somewhere other than its cause: a slow table caused by an idle session, wrong data with no errors, failing deploys caused by an unrelated new container, a bug that is actually correct configuration. In each case the first useful action was <em>a query against the database's own statistics</em> — not a guess, not a code review, not a restart. That habit is the real output of this course.</div>
<h3>After the cases: the brief for Lab 9</h3>
<p>Lab 9 wires a Node.js + Prisma application to the CT Shop database and asks you to apply the whole course to it. A first look, run for real on a copy of CT Shop: <code>npx prisma db pull</code> introspected 8 models (and warned that Prisma Client cannot see the CHECK constraints — the database stays the guard); a <code>findMany</code> on <code>orders</code> by <code>customer_id</code> used the index from the 16.3 exercise; and a monthly revenue report had to be written as SQL through <code>$queryRaw</code>, because Prisma has no <code>date_trunc</code>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Schema &amp; migrations</span><span class="lz-d">db pull, then every change as a migration file applied with <code>migrate deploy</code> by an owner role; <code>migrate diff</code> ends empty.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Connections</span><span class="lz-d">A pool size you can justify: processes × pool &lt; <code>max_connections</code> with headroom.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Checkout</span><span class="lz-d">Order, items and stock in one transaction, no read-modify-write, correct under two concurrent buyers.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Report &amp; operations</span><span class="lz-d">The revenue report with an index and <code>EXPLAIN (ANALYZE, BUFFERS)</code> before/after; app role vs owner role, timeouts on the role, the checklist script run and explained, and a restore drill.</span></div>
</div>
<div class="pitfall"><p><strong>Trap — the restart that destroys the evidence.</strong> Under pressure, restarting the database "to clear something up" is enormously tempting, and it often does restore service — which is precisely the problem. It kills the stuck transaction in case 1, drops the leaked connections in case 3, and takes the contents of <code>pg_stat_activity</code> with it. The symptom disappears, the cause survives untouched, and it returns next week with no evidence left about the first occurrence. Before restarting anything, spend sixty seconds capturing state: <code>pg_stat_activity</code>, the top of <code>pg_stat_statements</code>, connection counts by application. Paste it somewhere. Then restart if you must. An outage you can explain afterwards is worth far more than one you merely survived.</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Practice: reproduce all four scenarios, then diagnose them from the statistics alone</span><span class="lc-sub">The Code Lab track sets up each failure so you can practise the investigation.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 16 · Bài 16.4 · Giai đoạn 4 — Trên production</span>
<h2>Bốn cuộc gọi báo động, bốn cuộc điều tra</h2>
<p class="lead">Khoá học kết thúc đúng theo cách công việc thật ập tới: bằng một TRIỆU CHỨNG, không phải một chẩn đoán. Đọc từng tình huống, quyết xem bạn sẽ chạy cái gì <em>ĐẦU TIÊN</em>, rồi mới đọc tiếp. Kỹ năng đang được kiểm tra không phải trí nhớ — mà là biết cái triệu chứng CỤ THỂ này thuộc về chương nào trong mười lăm chương.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Chụp lại trạng thái TRƯỚC khi đổi bất cứ thứ gì</span><span class="lz-d"><code>pg_stat_activity</code>, phần đầu của <code>pg_stat_statements</code>, số kết nối theo từng ứng dụng. Sáu mươi giây, và đó là cơ hội DUY NHẤT bạn có.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Hỏi "ngay lúc này" trước khi hỏi "theo thời gian"</span><span class="lz-d"><code>pg_stat_activity</code> trả lời chuyện gì đang xảy ra ở giây này — một giao dịch kẹt, một lượt chờ khoá, một cơn lũ kết nối. Phần lớn sự cố kết thúc ngay ở đây.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Rồi mới hỏi cái gì đã ĐẮT</span><span class="lz-d"><code>pg_stat_statements</code> sắp theo <code>total_exec_time</code>. Cái này tìm ra những vấn đề cháy-âm-ỉ mà khung nhìn trực tiếp không cho thấy.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Tới GIỜ mới mở EXPLAIN</span><span class="lz-d">Khi đã biết truy vấn NÀO, <code>EXPLAIN ANALYZE</code> nói cho bạn biết VÌ SAO. Bắt đầu từ đây chính là cách người ta tiêu một tiếng đi tối ưu một truy vấn vốn chưa từng là vấn đề.</span></div>
<div class="lz-step"><span class="lz-k">→</span><span class="lz-t">Khởi động lại SAU CÙNG, không bao giờ đầu tiên</span><span class="lz-d">Nó thường khôi phục dịch vụ và LUÔN xoá sạch bằng chứng — nên nguyên nhân sống sót rồi quay lại mà không còn gì để chẩn đoán.</span></div>
</div>
<h3>Ca 1 — "Trang chậm hẳn từ chiều nay mà không ai deploy gì cả"</h3>
<p><strong>Triệu chứng.</strong> Thời gian phản hồi tăng gấp ba trong khoảng một tiếng. Không deploy, không tăng lưu lượng, tỉ lệ lỗi không đổi. Truy vấn của MỘT bảng tệ hơn hẳn phần còn lại.</p>
<p><strong>Truy vấn đầu tiên.</strong> KHÔNG phải <code>EXPLAIN</code>. Hãy chạy cái này:</p>
<pre><code class="language-sql"><span class="tok-keyword">SELECT</span> pid, now()-xact_start <span class="tok-keyword">AS</span> tuoi, state, left(query,60)
<span class="tok-keyword">FROM</span> pg_stat_activity <span class="tok-keyword">WHERE</span> xact_start <span class="tok-keyword">IS NOT NULL</span> <span class="tok-keyword">ORDER BY</span> tuoi <span class="tok-keyword">DESC</span>;</code></pre>
<p><strong>Bạn đang tìm gì.</strong> Một phiên ở trạng thái <code>idle in transaction</code> già hàng tiếng, có giá trị ở <code>backend_xid</code> (đã ghi dữ liệu) hoặc <code>backend_xmin</code> (đang giữ ảnh chụp). Chỉ cần một trong hai là <code>VACUUM</code> không gỡ nổi phiên bản dòng chết nào mới hơn — <em>ở BẤT KỲ ĐÂU trong cơ sở dữ liệu</em> (11.1, 14.3). Cái bảng nóng tích dead tuple, mỗi lượt quét đọc nhiều trang hơn, và truy vấn suy giảm DẦN DẦN mà mã không hề đổi. Xác nhận bằng tỉ lệ dead tuple ở 14.3. Tái hiện trên một bản sao lược đồ của trang này (PostgreSQL 16.15): có một phiên ngồi im trong giao dịch, <code>VACUUM (VERBOSE)</code> báo <code>40000 are dead but not yet removable</code> với mốc removable cutoff đúng bằng <code>backend_xmin</code> của phiên đó; sau <code>pg_terminate_backend</code>, cùng lệnh VACUUM báo <code>40000 removed</code>.</p>
<p><strong>Cách sửa.</strong> <code>pg_terminate_backend(pid)</code> — KHÔNG phải <code>pg_cancel_backend</code>, thứ chỉ huỷ một <em>câu đang chạy</em> và không làm gì được một phiên đang ngồi im trong giao dịch (đo thật: nó trả về <code>t</code> mà phiên vẫn <code>idle in transaction</code>) — rồi <code>VACUUM</code> cái bảng bị ảnh hưởng. Sau đó đặt <code>idle_in_transaction_session_timeout</code> để nó không tái diễn, và đi tìm cái nhánh mã mở một giao dịch rồi quên nó.</p>
<div class="callout warn">Phần gây hiểu lầm là: cái bảng chậm thường KHÔNG phải cái bảng mà giao dịch bị kẹt đã chạm vào. Đó là lý do "truy vấn nào chậm" là câu hỏi đầu tiên SAI ở đây — nguyên nhân thì TOÀN CỤC, triệu chứng thì CỤC BỘ.</div>

<h3>Ca 2 — "Người dùng báo số dư sai, mà không có lỗi ở đâu cả"</h3>
<p><strong>Triệu chứng.</strong> Thi thoảng, không tái hiện được, và LUÔN <em>ÍT HƠN</em> mức đáng lẽ phải có. Không ngoại lệ nào trong log. Mọi giao dịch đều báo thành công.</p>
<p><strong>Nước đi đầu tiên.</strong> ĐỪNG truy vấn cơ sở dữ liệu. Hãy đọc nhánh mã ghi số dư, và tìm cái HÌNH DẠNG này:</p>
<pre><code class="language-sql"><span class="tok-keyword">const</span> row = <span class="tok-keyword">await</span> db.query(<span class="tok-string">'SELECT balance FROM accounts WHERE id=$1'</span>, [id]);
<span class="tok-keyword">const</span> moi = row.balance - amount;                       <span class="tok-comment">// ← tính ở đây</span>
<span class="tok-keyword">await</span> db.query(<span class="tok-string">'UPDATE accounts SET balance=$1 WHERE id=$2'</span>, [moi, id]);</code></pre>
<p><strong>Nó là gì.</strong> Một lost update (11.4). Hai request đồng thời cùng đọc giá trị cũ; cái thứ hai ghi đè lên kết quả của cái thứ nhất. Đo trong bài đó: 100 − 10 − 20 kết thúc ở <strong>80.00</strong> thay vì 70.00, mà cả hai giao dịch đều báo thành công. Nó ÂM THẦM do chính cấu trúc của nó, và đó là lý do log sạch bong.</p>
<p><strong>Cách sửa.</strong> Một câu lệnh nguyên tử — <code>UPDATE accounts SET balance = balance - $1 WHERE id = $2</code> — thứ đã đo được ĐÚNG 70.00 mà không cần một dòng mã khoá nào. Chỗ nào giá trị mới thật sự không diễn đạt được bằng phép tính trên giá trị cũ thì dùng <code>SELECT … FOR UPDATE</code> trước.</p>

<h3>Ca 3 — "Deploy bắt đầu hỏng: 'too many clients already'"</h3>
<p><strong>Triệu chứng.</strong> Ứng dụng vẫn chạy, nhưng migration lúc deploy không kết nối nổi. Về sau, khi tải cao, request của người dùng cũng bắt đầu hỏng.</p>
<p><strong>Truy vấn đầu tiên.</strong> Đếm và quy trách nhiệm:</p>
<pre><code class="language-sql"><span class="tok-keyword">SELECT</span> usename, application_name, count(*)
<span class="tok-keyword">FROM</span> pg_stat_activity <span class="tok-keyword">GROUP BY</span> 1,2 <span class="tok-keyword">ORDER BY</span> 3 <span class="tok-keyword">DESC</span>;</code></pre>
<p><strong>Nó là gì.</strong> Phép nhân ở bài 14.1. Ai đó vừa thêm một container worker, và (số tiến trình × pool) đã vượt qua <code>max_connections</code>. Đo trên một máy chủ thật: kết nối thứ 101 hỏng với đúng dòng <code>sorry, too many clients already</code>. Migration hỏng trước tiên vì nó kết nối SAU CÙNG.</p>
<p><strong>Cách sửa.</strong> Thu nhỏ các pool cho tích số lọt xuống và còn dư, hoặc đưa PgBouncer vào ở chế độ transaction <em>VÀ</em> dù sao cũng vẫn phải thu nhỏ pool (14.2). <strong>ĐỪNG</strong> tăng <code>max_connections</code> — trên một VPS nhỏ, làm thế là đổi một lời từ chối sạch sẽ lấy OOM killer.</p>

<h3>Ca 4 — "Người dùng báo thay đổi họ vừa lưu bị mất, rồi lát sau nó hiện ra"</h3>
<p><strong>Triệu chứng.</strong> Chập chờn. Lưu, chuyển trang, thay đổi không có; tải lại một lúc sau thì nó có. Chỉ xảy ra kể từ khi đưa read replica vào.</p>
<p><strong>Truy vấn đầu tiên.</strong> Trên primary:</p>
<pre><code class="language-sql"><span class="tok-keyword">SELECT</span> state, sync_state, pg_wal_lsn_diff(sent_lsn, replay_lsn) <span class="tok-keyword">AS</span> byte_tre
<span class="tok-keyword">FROM</span> pg_stat_replication;</code></pre>
<p><strong>Nó là gì.</strong> Độ trễ nhân bản bất đồng bộ (15.3). Lệnh ghi đi vào primary; lệnh đọc của cú chuyển trang lại bị định tuyến sang một bản sao chưa kịp phát lại nó. KHÔNG có gì hỏng cả — <code>sync_state = async</code> nghĩa là primary commit mà không chờ, đó là mặc định và thường là đúng.</p>
<p><strong>Cách sửa.</strong> Định tuyến những lệnh đọc đi SAU một lệnh ghi trong CÙNG một hành động của người dùng về primary. Để dành bản sao cho những lệnh đọc thật sự độc lập — báo cáo, bảng điều khiển, <code>pg_dump</code>.</p>

<div class="callout ok"><strong>Cái mẫu chung của cả bốn ca.</strong> Mỗi triệu chứng đều chỉ về một chỗ KHÁC với nguyên nhân của nó: một cái bảng chậm do một phiên đang NGỒI KHÔNG, dữ liệu sai mà không lỗi, deploy hỏng do một container mới chẳng liên quan, và một "con bug" hoá ra là cấu hình đúng. Ở mỗi ca, hành động hữu ích đầu tiên đều là <em>một truy vấn vào chính thống kê của cơ sở dữ liệu</em> — không phải một phỏng đoán, không phải một buổi review mã, không phải một cú khởi động lại. Cái THÓI QUEN đó mới là sản phẩm thật sự của khoá học này.</div>
<h3>Sau bốn ca: đề bài cho Lab 9</h3>
<p>Lab 9 nối một ứng dụng Node.js + Prisma vào database CT Shop và yêu cầu bạn áp cả khoá vào nó. Xem trước, chạy thật trên một bản sao CT Shop: <code>npx prisma db pull</code> đọc ra 8 model (và cảnh báo rằng Prisma Client không thấy được các ràng buộc CHECK — database vẫn là người gác cổng); một lệnh <code>findMany</code> trên <code>orders</code> theo <code>customer_id</code> dùng đúng chỉ mục bạn tạo ở bài tập 16.3; còn báo cáo doanh thu theo tháng phải viết bằng SQL qua <code>$queryRaw</code>, vì Prisma không có <code>date_trunc</code>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Lược đồ &amp; migration</span><span class="lz-d">db pull, rồi mọi thay đổi là một file migration áp bằng <code>migrate deploy</code> với role chủ sở hữu; <code>migrate diff</code> cuối cùng rỗng.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Kết nối</span><span class="lz-d">Một cỡ pool bạn giải thích được: số tiến trình × pool &lt; <code>max_connections</code> và còn dư.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Thanh toán</span><span class="lz-d">Đơn, dòng đơn và tồn kho trong MỘT giao dịch, không đọc-sửa-ghi, đúng khi hai người mua cùng lúc.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Báo cáo &amp; vận hành</span><span class="lz-d">Báo cáo doanh thu có chỉ mục và <code>EXPLAIN (ANALYZE, BUFFERS)</code> trước/sau; role ứng dụng tách khỏi role chủ sở hữu, timeout trên role, chạy và giải thích script checklist, và một lần diễn tập khôi phục.</span></div>
</div>
<div class="pitfall"><p><strong>Bẫy — cú khởi động lại XOÁ SẠCH bằng chứng.</strong> Dưới áp lực, việc khởi động lại cơ sở dữ liệu "cho nó thông thoáng" là cám dỗ khổng lồ, và nó THƯỜNG khôi phục được dịch vụ — mà đó chính là vấn đề. Nó giết cái giao dịch bị kẹt ở ca 1, thả các kết nối bị rò ở ca 3, và mang theo luôn toàn bộ nội dung của <code>pg_stat_activity</code>. Triệu chứng biến mất, nguyên nhân sống sót nguyên vẹn, và nó quay lại vào tuần sau mà không còn bằng chứng nào về lần đầu tiên. Trước khi khởi động lại bất cứ thứ gì, hãy bỏ ra SÁU MƯƠI GIÂY chụp lại trạng thái: <code>pg_stat_activity</code>, phần đầu của <code>pg_stat_statements</code>, số kết nối theo từng ứng dụng. Dán nó vào đâu đó. RỒI hãy khởi động lại nếu buộc phải. Một sự cố mà sau đó bạn GIẢI THÍCH được thì đáng giá hơn nhiều một sự cố mà bạn chỉ đơn thuần sống sót qua.</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Thực hành: tái hiện cả bốn tình huống, rồi chẩn đoán chúng chỉ bằng thống kê</span><span class="lc-sub">Nhánh Code Lab dựng sẵn từng sự cố để bạn luyện cuộc điều tra.</span></span>
</a>
</div>
`,
    },

    /* ─────────────────────────── 16.5 ─────────────────────────── */
    {
      title: '16.5 — Chapter 16 quiz|||16.5 — Kiểm tra Chương 16',
      slug: 'postgresql-16-5-quiz',
      type: 'QUIZ',
      isFreePreview: true,
      description: 'Tám câu tổng kết: ánh xạ Prisma sang SQL, migrate dev vs deploy, shadow database, đọc lược đồ lớn, và chẩn đoán bốn sự cố production.',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 16 · Quiz · End of course</span>
<h2>The last eight questions</h2>
<p class="lead">These draw on the whole course, not just this chapter. If a question feels like it belongs to Chapter 11 or 14, that is deliberate — production problems do not respect chapter boundaries.</p>
<div class="callout ok">You have reached the end. 16 chapters, from why PostgreSQL exists to diagnosing a live incident. The one habit worth keeping above all the syntax: when something is wrong, <strong>ask the database</strong> — <code>pg_stat_activity</code>, <code>pg_stat_statements</code>, <code>EXPLAIN ANALYZE</code> — before you guess.</div>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 16 · Kiểm tra · Kết thúc khoá</span>
<h2>Tám câu cuối cùng</h2>
<p class="lead">Những câu này rút từ CẢ khoá học, không riêng chương này. Nếu một câu có cảm giác thuộc về Chương 11 hay 14 thì đó là CỐ Ý — vấn đề trên production không tôn trọng ranh giới chương.</p>
<div class="callout ok">Bạn đã tới cuối. 16 chương, từ chuyện vì sao PostgreSQL tồn tại tới việc chẩn đoán một sự cố đang diễn ra. Thói quen duy nhất đáng giữ hơn mọi cú pháp: khi có gì đó sai, hãy <strong>ĐI HỎI CƠ SỞ DỮ LIỆU</strong> — <code>pg_stat_activity</code>, <code>pg_stat_statements</code>, <code>EXPLAIN ANALYZE</code> — trước khi phỏng đoán.</div>
</div>
`,
      quiz: {
        timeLimitSeconds: 720,
        questions: [
          {
            question: 'In Prisma, what does @@index([userId, createdAt]) become, and what still matters about it?|||Trong Prisma, @@index([userId, createdAt]) trở thành cái gì, và điều gì vẫn quan trọng ở nó?',
            options: [
              'Two separate B-tree indexes on the columns, where listing order has no effect on queries|||Hai chỉ mục B-tree tách riêng cho hai cột, và thứ tự liệt kê không ảnh hưởng đến truy vấn',
              'One composite B-tree index on both columns, where column order governs which queries use it|||Một chỉ mục B-tree tổ hợp trên hai cột, và thứ tự cột quyết định truy vấn nào sử dụng được nó',
              'One unique constraint on the column pair, where duplicate pairs are rejected on insert|||Một ràng buộc unique trên cặp cột đó, và các cặp giá trị trùng lặp sẽ bị từ chối khi chèn',
              'One metadata hint inside Prisma Client, where field order sets the default sort direction|||Một siêu dữ liệu trong Prisma Client, và thứ tự trường đặt chiều sắp xếp mặc định cho ORM',
            ],
            correctIndex: 1,
            explanation: '`@@index([userId, createdAt])` compiles to a single composite B-tree index in PostgreSQL, where leading column order decides which filters and sorts can use it; Prisma will not warn if the order is wrong, so you verify with `EXPLAIN`. It does not create two separate indexes, nor a `UNIQUE` constraint (that requires `@@unique`), and it is a real database index rather than client-side metadata.|||`@@index([userId, createdAt])` tạo một chỉ mục B-tree tổ hợp duy nhất trong PostgreSQL, và thứ tự cột dẫn đầu quyết định truy vấn lọc hay sắp xếp nào dùng được nó; Prisma sẽ không cảnh báo nếu thứ tự sai mà cần kiểm bằng `EXPLAIN`. Khai báo này không tạo hai chỉ mục riêng, không tạo ràng buộc unique (việc đó dùng `@@unique`), và là chỉ mục thật trong database chứ không phải siêu dữ liệu phía Prisma Client.',
            points: 1,
          },
          {
            question: 'Why must prisma migrate dev never point at production?|||Vì sao prisma migrate dev không bao giờ được trỏ vào production?',
            options: [
              'It holds exclusive locks on every table while comparing the schema against the database|||Nó giữ khoá độc quyền trên mọi bảng trong suốt lúc đối chiếu lược đồ với cơ sở dữ liệu',
              'It replays migrations in a shadow database to diff changes and can prompt to reset the database|||Nó phát lại lịch sử migration trên một shadow database và có thể đề nghị reset cơ sở dữ liệu',
              'It requires a superuser role to edit PostgreSQL system catalog tables directly during updates|||Nó yêu cầu quyền superuser để chỉnh sửa trực tiếp các bảng catalog hệ thống của PostgreSQL',
              'It pushes schema edits straight to the database without creating or tracking migration files|||Nó đẩy thẳng thay đổi lược đồ vào cơ sở dữ liệu mà không sinh hay ghi nhận tệp migration',
            ],
            correctIndex: 1,
            explanation: '`prisma migrate dev` creates a shadow database to replay every migration from scratch for diffing and may offer to reset the target database, which is unsafe on production; production deploys should run `prisma migrate deploy` to apply pending migrations only. It does not hold exclusive locks across every table during diffing, does not require superuser to edit system catalogs, and unlike `prisma db push` it does generate and track migration files.|||`prisma migrate dev` dựng một shadow database để phát lại toàn bộ migration từ đầu khi so sánh và có thể đề nghị reset cơ sở dữ liệu, nên không được dùng trên production; thay vào đó hãy chạy `prisma migrate deploy` để áp các migration đang chờ. Lệnh này không khoá độc quyền toàn bộ bảng lúc đối chiếu, không đòi superuser để sửa bảng catalog, và khác với `prisma db push`, nó vẫn sinh và theo dõi tệp migration.',
            points: 1,
          },
          {
            question: 'A migration adds a UNIQUE constraint named "x" and then a plain index also named "x". Production already records it as applied. What breaks, and what must you NOT do?|||Một migration thêm ràng buộc UNIQUE tên "x" rồi thêm một index thường CŨNG tên "x". Production đã ghi nhận nó là đã áp. Cái gì hỏng, và bạn KHÔNG được làm gì?',
            options: [
              'Production queries break with duplicate index errors, and you must not run `ANALYZE` on that table|||Truy vấn production hỏng vì trùng chỉ mục, và bạn không được chạy `ANALYZE` trên bảng đích đó',
              'Shadow database replay breaks `migrate dev`, and you must not edit the applied migration file|||Phát lại shadow database làm hỏng `migrate dev`, và bạn không được sửa tệp migration đã áp',
              'Future `migrate deploy` runs stop on production, and you must not keep the applied migration in git|||Lần `migrate deploy` sau dừng ở production, và bạn không được giữ tệp migration đã áp trong git',
              'The `_prisma_migrations` table fails on deploy, and you must not run `migrate deploy` again|||Bảng `_prisma_migrations` hỏng khi deploy, và bạn không được chạy `migrate deploy` nữa',
            ],
            correctIndex: 1,
            explanation: 'In PostgreSQL, a `UNIQUE` constraint creates an index in the same namespace, so adding a plain index named `x` fails (`42P07`) on any clean run. When production already marked that file applied in `_prisma_migrations` (e.g., after manual intervention), `migrate deploy` skips it, while a clean shadow database replay hits `P3006` and breaks `migrate dev`. Do not edit or remove the applied file or its checksum and history will drift; hand-write new SQL and run `migrate deploy`. Production queries, future `migrate deploy` runs, and `_prisma_migrations` keep working because applied files are skipped.|||Trong PostgreSQL, ràng buộc `UNIQUE` tự tạo chỉ mục dùng chung không gian tên trong schema, nên thêm chỉ mục thường cùng tên `x` sẽ lỗi trùng tên (`42P07`) ở mọi lần chạy sạch. Khi production đã ghi nhận tệp đó trong `_prisma_migrations` (ví dụ sau can thiệp thủ công), `migrate deploy` sẽ bỏ qua, còn shadow database phát lại từ đầu sẽ gặp `P3006` làm hỏng `migrate dev`. Đừng sửa hay xoá tệp đã áp vì sẽ làm lệch checksum; hãy viết tay SQL mới rồi chạy `migrate deploy`. Truy vấn production, các lần `migrate deploy` sau và bảng `_prisma_migrations` không hỏng vì tệp đã áp không chạy lại.',
            points: 1,
          },
          {
            question: 'In this site\'s real schema 241 foreign keys point at users and the User model has 287 fields. What is the practical consequence?|||Trong lược đồ thật của trang này, 241 khoá ngoại trỏ vào users và model User có 287 trường. Hệ quả thực dụng là gì?',
            options: [
              'The schema violates normalization rules, so `users` must be split into smaller tables to stay valid|||Lược đồ đang vi phạm quy tắc chuẩn hoá, nên bảng `users` phải tách nhỏ ngay để tránh hỏng dữ liệu',
              'Its primary key is the hottest index, and any migration locking `users` blocks nearly everything|||Khoá chính của `users` là chỉ mục nóng nhất, và migration khoá bảng này sẽ chặn gần như mọi thứ',
              'Every insert into `users` scans all 241 child tables to check foreign key links before writing|||Mỗi lệnh chèn vào `users` phải quét cả 241 bảng con để kiểm tra ràng buộc khoá ngoại hợp lệ',
              'PostgreSQL auto-creates 241 indexes on `users`, causing heavy write overhead and disk bloat|||PostgreSQL tự tạo thêm 241 chỉ mục trên `users`, làm chậm ghi và tăng mạnh dung lượng đĩa',
            ],
            correctIndex: 1,
            explanation: 'With 241 foreign keys pointing to `users`, it is the schema\'s center of gravity: most queries join to it, its primary key is the hottest index, and any migration that locks `users` blocks nearly all traffic. Having many tables reference `users` is normal in account-based apps rather than a normalization bug. Inserting into `users` does not scan child tables (deletes or key updates do), and PostgreSQL does not auto-create indexes for foreign keys.|||Với 241 khoá ngoại trỏ tới `users`, đây là tâm trọng lực của lược đồ: hầu hết truy vấn đều join vào nó, khoá chính của nó là chỉ mục nóng nhất, và mọi migration khoá bảng `users` đều chặn gần như toàn bộ hệ thống. Nhiều bảng tham chiếu tới `users` là bình thường ở ứng dụng có tài khoản, không phải lỗi chuẩn hoá. Chèn dòng mới vào `users` không phải quét bảng con (chỉ khi xoá hoặc đổi khoá chính mới kiểm tra), và PostgreSQL không tự tạo chỉ mục cho khoá ngoại.',
            points: 1,
          },
          {
            question: 'A table has high n_live_tup, high seq_scan and low idx_scan. What does that tell you?|||Một bảng có n_live_tup cao, seq_scan cao và idx_scan thấp. Điều đó nói lên gì?',
            options: [
              'Queries are running well because sequential reads avoid random disk seeks on large tables|||Bảng đang tối ưu tốt vì quét tuần tự giúp tránh đọc ngẫu nhiên trên bảng có kích thước lớn',
              'Queries are scanning the table end to end, pointing to a likely missing index on it|||Bảng đang bị quét tuần tự từ đầu tới cuối, nhiều khả năng đang thiếu chỉ mục phù hợp',
              'Autovacuum has fallen behind, causing dead rows to disable existing B-tree indexes|||Autovacuum đang bị kẹt, khiến các dòng chết tích tụ làm vô hiệu các chỉ mục sẵn có',
              'The table exceeded single-partition limits, so the planner skips B-tree indexes|||Bảng đã vượt cỡ một phân vùng nên bộ lập kế hoạch không dùng được chỉ mục B-tree',
            ],
            correctIndex: 1,
            explanation: 'High `n_live_tup` combined with high `seq_scan` and low `idx_scan` in `pg_stat_user_tables` means a large table is repeatedly read end to end, strongly indicating a missing index that you can spot without reading application code. Sequential scans are not optimal for selective lookups on large tables, `n_live_tup` counts live rows rather than dead rows from stalled autovacuum, and B-tree indexes work on large unpartitioned tables without hitting a partition limit.|||`n_live_tup` lớn đi kèm `seq_scan` cao và `idx_scan` thấp trong `pg_stat_user_tables` cho thấy một bảng lớn liên tục bị quét từ đầu tới cuối, là dấu hiệu rõ của việc thiếu chỉ mục mà không cần đọc mã ứng dụng. Quét tuần tự không tối ưu cho truy vấn lọc trên bảng lớn, `n_live_tup` đếm dòng sống chứ không phải dòng chết do autovacuum kẹt, và chỉ mục B-tree vẫn dùng bình thường trên bảng lớn mà không cần phân vùng.',
            points: 1,
          },
          {
            question: 'The site slowed over an hour with no deploy, and one table degraded most. What do you run FIRST?|||Trang chậm dần trong một tiếng mà không ai deploy, và một bảng tệ nhất. Bạn chạy cái gì ĐẦU TIÊN?',
            options: [
              'Run `EXPLAIN ANALYZE` on queries hitting that table to inspect their execution plans|||Chạy `EXPLAIN ANALYZE` trên các truy vấn của bảng chậm để xem kế hoạch thực thi mới',
              'Query `pg_stat_activity` ordered by transaction age to spot stuck open sessions|||Truy vấn `pg_stat_activity` sắp theo tuổi giao dịch để tìm phiên đang mở kẹt lâu',
              'Restart the PostgreSQL service to clear stuck state and restore normal speed|||Khởi động lại dịch vụ PostgreSQL để xoá trạng thái kẹt và khôi phục tốc độ',
              'Run `CREATE INDEX CONCURRENTLY` on that slow table to cut down scanned heap pages|||Chạy `CREATE INDEX CONCURRENTLY` trên bảng chậm đó để giảm số trang dữ liệu phải đọc',
            ],
            correctIndex: 1,
            explanation: 'Query `pg_stat_activity` ordered by transaction age first: a long `idle in transaction` session that has written data (`backend_xid`) or holds a snapshot (`backend_xmin`) stops `VACUUM` from removing newer dead rows across the database, so a global cause produces local bloat on the hottest table. Running `EXPLAIN ANALYZE` or `CREATE INDEX CONCURRENTLY` on that table chases the local symptom without clearing the blocked vacuum, and restarting PostgreSQL wipes `pg_stat_activity` evidence before you find the root cause.|||Hãy truy vấn `pg_stat_activity` sắp theo tuổi giao dịch trước tiên: một phiên `idle in transaction` kéo dài mà đã ghi dữ liệu (`backend_xid`) hoặc đang giữ ảnh chụp (`backend_xmin`) sẽ khiến `VACUUM` không dọn được dòng chết mới hơn trên toàn cơ sở dữ liệu, làm bảng nóng nhất tích tụ dòng chết và chậm dần dù nguyên nhân là toàn cục. Chạy `EXPLAIN ANALYZE` hay `CREATE INDEX CONCURRENTLY` chỉ xử lý triệu chứng cục bộ mà không gỡ nút chặn `VACUUM`, còn khởi động lại PostgreSQL sẽ xoá sạch bằng chứng trong `pg_stat_activity`.',
            points: 1,
          },
          {
            question: 'Balances are occasionally too low, with no errors and every transaction reporting success. Where do you look?|||Số dư thi thoảng bị thiếu, không có lỗi nào và mọi giao dịch đều báo thành công. Bạn nhìn vào đâu?',
            options: [
              'Table stats in `pg_stat_user_tables`, checking if dead tuples distort stored balances|||Thống kê `pg_stat_user_tables`, kiểm tra dòng chết chưa dọn làm lệch số dư đã lưu',
              'Application code, checking for `SELECT` then `UPDATE` causing silent lost updates|||Mã ứng dụng, kiểm tra mẫu `SELECT` rồi `UPDATE` gây lỗi lost update âm thầm',
              'Storage logs and `data_checksums`, checking for silent disk corruption of row balances|||Nhật ký đĩa và `data_checksums`, kiểm tra lỗi hỏng đĩa âm thầm làm sai số dư bảng',
              'Database isolation settings, checking whether all sessions should use `SERIALIZABLE`|||Cấu hình mức cô lập mặc định, kiểm tra việc chuyển toàn bộ phiên sang `SERIALIZABLE`',
            ],
            correctIndex: 1,
            explanation: 'Occasional silently low balances with successful transactions point to a lost update in application code caused by a `SELECT`-then-`UPDATE` pattern with a computed value; fix it with a single atomic statement like `UPDATE accounts SET balance = balance - $1 WHERE id = $2` (or `SELECT ... FOR UPDATE`). Dead tuples in `pg_stat_user_tables` cause bloat and slowness, not wrong balances under MVCC; disk corruption typically triggers checksum or I/O errors; and switching every session to `SERIALIZABLE` without `40001` retry loops causes failures under load.|||Số dư thi thoảng bị thiếu dù mọi giao dịch đều báo thành công là dấu hiệu điển hình của lost update trong mã ứng dụng do mẫu `SELECT` rồi `UPDATE` bằng giá trị tự tính; hãy sửa bằng một câu lệnh nguyên tử như `UPDATE accounts SET balance = balance - $1 WHERE id = $2` (hoặc `SELECT ... FOR UPDATE`). Dòng chết trong `pg_stat_user_tables` chỉ gây phình bảng và chậm chứ không làm sai số dư nhờ MVCC; hỏng đĩa thường phát sinh lỗi checksum hoặc I/O; còn chuyển hết sang `SERIALIZABLE` mà thiếu vòng thử lại `40001` sẽ gây lỗi khi tải cao.',
            points: 1,
          },
          {
            question: 'Before restarting a database mid-incident, what should you always do first, and why?|||Trước khi khởi động lại một cơ sở dữ liệu giữa lúc sự cố, luôn phải làm gì trước, và vì sao?',
            options: [
              'Restart right away without capturing metrics, because `log_lock_waits` already keeps the cause|||Khởi động lại ngay mà không dừng thu thập số liệu, vì `log_lock_waits` đã lưu sẵn nguyên nhân',
              'Snapshot `pg_stat_activity` and `pg_stat_statements`, because a restart wipes live state|||Chụp `pg_stat_activity` và `pg_stat_statements`, vì khởi động lại xoá trạng thái sống',
              'Run `VACUUM FULL` on the slowest tables first, because bloated heap files stall server startup|||Chạy `VACUUM FULL` trên các bảng đang chậm trước, vì bảng phình to làm kẹt lúc khởi động lại',
              'Raise `max_connections` in the config file first, because reconnecting apps flood the old limit|||Tăng `max_connections` trong tệp cấu hình trước, vì ứng dụng kết nối lại sẽ tràn giới hạn cũ',
            ],
            correctIndex: 1,
            explanation: 'Spend about 60 seconds capturing `pg_stat_activity`, top `pg_stat_statements`, and connection counts by app before restarting. A restart clears live session state like `pg_stat_activity` and active locks, while `pg_stat_statements` is preserved on a clean restart when `pg_stat_statements.save = on` (default) but lost on a crash, `immediate` shutdown, or `save = off`. `log_lock_waits` alone misses live session snapshots, `VACUUM FULL` takes an `ACCESS EXCLUSIVE` lock that worsens outages, and raising `max_connections` blindly risks OOM.|||Hãy dành khoảng 60 giây chụp `pg_stat_activity`, nhóm đầu `pg_stat_statements` và số kết nối theo ứng dụng trước khi khởi động lại. Khởi động lại xoá trạng thái phiên sống như `pg_stat_activity` và các khoá đang giữ; riêng `pg_stat_statements` vẫn được lưu qua lần khởi động lại bình thường khi `pg_stat_statements.save = on` (mặc định) nhưng sẽ mất nếu crash, tắt `immediate` hoặc `save = off`. Riêng `log_lock_waits` không giữ ảnh chụp phiên đang chạy, `VACUUM FULL` lấy khoá `ACCESS EXCLUSIVE` làm sự cố nặng hơn, còn tăng `max_connections` mù quáng dễ gây OOM.',
            points: 1,
          },
        ],
      },
    },
  ],
};
