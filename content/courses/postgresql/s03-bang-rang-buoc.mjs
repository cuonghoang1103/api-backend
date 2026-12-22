/**
 * PostgreSQL — Chương 3: Bảng, ràng buộc & thiết kế lược đồ.
 * PRIMARY KEY (đơn/tổ hợp) · FOREIGN KEY + ON DELETE CASCADE/RESTRICT/SET NULL ·
 * NOT NULL/DEFAULT/UNIQUE/CHECK/generated columns · ALTER TABLE · chuẩn hoá nhẹ.
 * Output chạy thật PG 15.4 (schema ch3 trong DB pgcourse).
 * LUẬT: < > trong code → &lt; &gt; (so sánh >= <=); & → &amp;;
 * backtick → &#96;; ${ → \${.
 */
import { NHAN_LUOT } from './_slides.mjs';
import G031 from './giang/pg-03-1.mjs';
import G032 from './giang/pg-03-2.mjs';
import G033 from './giang/pg-03-3.mjs';
import G034 from './giang/pg-03-4.mjs';

const REF = '?ref=%2Fcourses%2Fpostgresql%2Flearn&reflabel=PostgreSQL';

export default {
  title: 'Chapter 3 — Tables, constraints & schema design|||Chương 3 — Bảng, ràng buộc & thiết kế lược đồ',
  description: 'Khoá chính và khoá ngoại, ràng buộc toàn vẹn tham chiếu (ON DELETE CASCADE/RESTRICT/SET NULL), NOT NULL/DEFAULT/UNIQUE/CHECK, cột sinh, ALTER TABLE và vì sao chuẩn hoá giữ dữ liệu đúng.',
  lessons: [
    /* ─────────────────────────── 3.1 ─────────────────────────── */
    {
      title: '3.1 — Primary keys: the identity of a row|||3.1 — Khoá chính: danh tính của một dòng',
      slug: 'postgresql-3-1-khoa-chinh',
      type: 'LESSON',
      isFreePreview: true,
      description: 'Khoá chính là gì, khoá thay thế (surrogate) vs khoá tự nhiên, và khoá chính tổ hợp cho bảng nối.',
      content: `${NHAN_LUOT}${G031}
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.1</span>
<h2>Every row needs a name — the primary key</h2>
<p class="lead">A table without a primary key is a bag of rows you can't reliably point at. The primary key is the column (or columns) that uniquely names each row — the thing a foreign key, an <code>UPDATE</code>, or your app uses to say "this exact row and no other". Get it right and the rest of schema design falls into place.</p>

<h3>What a PRIMARY KEY actually guarantees</h3>
<p>Declaring <code>PRIMARY KEY</code> bundles two promises the database enforces on every insert and update: the value is <strong>UNIQUE</strong> (no two rows share it) and <strong>NOT NULL</strong> (every row has one). It also silently builds an index on that column, so lookups by key are fast. Watch both promises being enforced:</p>
<pre><code class="language-sql">CREATE TABLE tag (
  slug  text PRIMARY KEY,
  label text NOT NULL
);
INSERT INTO tag VALUES ('sql','SQL'), ('db','Database');

INSERT INTO tag VALUES ('sql','Structured Query Language');  <span class="tok-comment">-- duplicate key</span>
INSERT INTO tag (label) VALUES ('No slug');                   <span class="tok-comment">-- missing key</span></code></pre>
<div class="out">ERROR:  duplicate key value violates unique constraint "tag_pkey"
DETAIL:  Key (slug)=(sql) already exists.
ERROR:  null value in column "slug" of relation "tag" violates not-null constraint
DETAIL:  Failing row contains (null, No slug).</div>
<p>Both bad rows are rejected before they can exist. That rejection is the point: the key is a rule the data can never break, not a convention you hope everyone follows.</p>

<h3>Surrogate vs natural keys</h3>
<p>There are two philosophies for choosing the key column:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Surrogate key</span><span class="v">A meaningless auto-generated id — <code>bigint GENERATED ALWAYS AS IDENTITY</code>. It has no business meaning, never changes, and is small and fast. The default choice for almost every table.</span></div>
  <div class="kv"><span class="k">Natural key</span><span class="v">An existing real-world identifier that is already unique — a country's <code>ISO code</code>, a user's <code>email</code>, the <code>slug</code> above. Fewer columns, but risky if that "unique" value ever changes or turns out not to be unique.</span></div>
</div>
<p>The practical rule: <strong>use a surrogate <code>bigint</code> identity key by default</strong>. Real-world identifiers have a habit of changing (people change email, countries get renamed) — and changing a primary key means updating every foreign key that points at it. A surrogate id never changes, so it's the stable anchor. Use a natural key only for genuinely immutable, genuinely unique small tables (a lookup of currency codes, say).</p>

<h3>Composite primary keys — one key from several columns</h3>
<p>Sometimes the identity of a row is a <em>combination</em>. The classic case is a join table linking two things — say, which tags are on which notes. Neither column alone is unique (a note has many tags, a tag is on many notes), but the <em>pair</em> is:</p>
<pre><code class="language-sql">CREATE TABLE note_tag (
  note_id  bigint,
  tag_slug text,
  PRIMARY KEY (note_id, tag_slug)   <span class="tok-comment">-- the pair must be unique</span>
);
INSERT INTO note_tag VALUES (1,'sql'), (1,'db'), (2,'sql');
INSERT INTO note_tag VALUES (1,'sql');   <span class="tok-comment">-- this exact pair already exists</span></code></pre>
<div class="out">ERROR:  duplicate key value violates unique constraint "note_tag_pkey"
DETAIL:  Key (note_id, tag_slug)=(1, sql) already exists.</div>
<p>The pair <code>(1, 'sql')</code> can appear only once, which is exactly right — a note can't be tagged "sql" twice. Note 1 can still have both <code>sql</code> and <code>db</code>, and tag <code>sql</code> can be on both notes 1 and 2. The composite key models "a note has many tags and a tag is on many notes" (a many-to-many) with zero duplicate rows.</p>
<div class="callout ok">Rule of thumb: <strong>surrogate <code>bigint</code> identity PK for entity tables</strong> (users, notes, products), <strong>composite PK for pure join tables</strong> (note_tag, enrollment). You'll rarely go wrong with those two defaults.</div>
<div class="note-ct">Every entity table on this site uses a <code>bigint</code> identity primary key — users, notes, courses, messages. The many-to-many links (a note shared with several recipients, a lesson belonging to a section) use exactly the join-table-with-composite-key shape above. When you see <code>@@id([a, b])</code> or <code>@@unique([a, b])</code> in the Prisma schema, that's this lesson.</div>
<h3>What a primary key promises</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Unique and never NULL</span><span class="lz-d">Two constraints in one declaration. It is the row's identity, and an identity that can be missing is not one.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">It creates an index automatically</span><span class="lz-d">You never need to add one on the primary key — PostgreSQL already did, which is why lookups by id are fast from the first row.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">It is what foreign keys point at</span><span class="lz-d">Every relationship in the schema is built on it. Change a primary key value and every child row must change with it — which is the argument for surrogate keys.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Surrogate by default, natural by exception</span><span class="lz-d">A generated id has no business meaning and therefore never needs to change. A natural key (an email, an ISBN) means one business change rewrites half your tables.</span></div>
</div>
<div class="pitfall"><p><strong>Trap — using an email address as the primary key.</strong> It is unique, it is never NULL, and it reads well in a foreign key — every argument for it is true. Then a user changes their email, and that single edit must cascade through every table that referenced them, inside one transaction, while the application is running. Worse, the old value may still be sitting in logs, exports and other systems that now point at nothing. Generate the key, put a <code>UNIQUE</code> constraint on the email, and let the identity stay still while the attributes change.</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Practice: build a join table and watch the composite key reject duplicates</span><span class="lc-sub">The Code Lab track lets you feel the difference between one key and a pair.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.1</span>
<h2>Mỗi dòng cần một cái tên — khoá chính</h2>
<p class="lead">Một bảng không có khoá chính là một túi các dòng mà bạn không thể chỉ vào một cách chắc chắn. Khoá chính là cột (hoặc các cột) đặt tên duy nhất cho từng dòng — thứ mà một khoá ngoại, một <code>UPDATE</code>, hay app của bạn dùng để nói "đúng dòng này chứ không phải dòng nào khác". Làm đúng nó thì phần còn lại của thiết kế lược đồ tự vào chỗ.</p>

<h3>PRIMARY KEY thật sự bảo đảm điều gì</h3>
<p>Khai báo <code>PRIMARY KEY</code> gói lại hai lời hứa mà cơ sở dữ liệu cưỡng chế trên mọi lần chèn và cập nhật: giá trị là <strong>UNIQUE</strong> (không hai dòng nào trùng nó) và <strong>NOT NULL</strong> (mọi dòng đều có). Nó cũng âm thầm dựng một chỉ mục trên cột đó, nên tra cứu theo khoá rất nhanh. Xem cả hai lời hứa được cưỡng chế:</p>
<pre><code class="language-sql">CREATE TABLE tag (
  slug  text PRIMARY KEY,
  label text NOT NULL
);
INSERT INTO tag VALUES ('sql','SQL'), ('db','Database');

INSERT INTO tag VALUES ('sql','Structured Query Language');  <span class="tok-comment">-- khoá trùng</span>
INSERT INTO tag (label) VALUES ('No slug');                   <span class="tok-comment">-- thiếu khoá</span></code></pre>
<div class="out">ERROR:  duplicate key value violates unique constraint "tag_pkey"
DETAIL:  Key (slug)=(sql) already exists.
ERROR:  null value in column "slug" of relation "tag" violates not-null constraint
DETAIL:  Failing row contains (null, No slug).</div>
<p>Cả hai dòng xấu bị từ chối trước khi kịp tồn tại. Sự từ chối đó chính là điểm mấu chốt: khoá là một luật mà dữ liệu không bao giờ phá được, không phải một quy ước mà bạn mong mọi người tuân theo.</p>

<h3>Khoá thay thế (surrogate) vs khoá tự nhiên</h3>
<p>Có hai trường phái chọn cột khoá:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Khoá thay thế (surrogate)</span><span class="v">Một id tự sinh vô nghĩa — <code>bigint GENERATED ALWAYS AS IDENTITY</code>. Nó không mang ý nghĩa nghiệp vụ, không bao giờ đổi, nhỏ và nhanh. Lựa chọn mặc định cho gần như mọi bảng.</span></div>
  <div class="kv"><span class="k">Khoá tự nhiên</span><span class="v">Một định danh đời thực đã sẵn duy nhất — <code>mã ISO</code> của một quốc gia, <code>email</code> của user, cái <code>slug</code> ở trên. Ít cột hơn, nhưng rủi ro nếu giá trị "duy nhất" đó có ngày thay đổi hoặc hoá ra không duy nhất.</span></div>
</div>
<p>Luật thực dụng: <strong>mặc định dùng khoá thay thế <code>bigint</code> identity</strong>. Định danh đời thực hay có thói quen thay đổi (người ta đổi email, quốc gia bị đổi tên) — và đổi một khoá chính nghĩa là phải cập nhật mọi khoá ngoại trỏ vào nó. Một id thay thế không bao giờ đổi, nên nó là cái neo ổn định. Chỉ dùng khoá tự nhiên cho các bảng nhỏ thật sự bất biến, thật sự duy nhất (ví dụ một bảng tra mã tiền tệ).</p>

<h3>Khoá chính tổ hợp — một khoá từ nhiều cột</h3>
<p>Đôi khi danh tính của một dòng là một <em>tổ hợp</em>. Trường hợp kinh điển là một bảng nối liên kết hai thứ — ví dụ tag nào nằm trên note nào. Không cột nào một mình là duy nhất (một note có nhiều tag, một tag nằm trên nhiều note), nhưng <em>cặp</em> thì duy nhất:</p>
<pre><code class="language-sql">CREATE TABLE note_tag (
  note_id  bigint,
  tag_slug text,
  PRIMARY KEY (note_id, tag_slug)   <span class="tok-comment">-- cặp phải duy nhất</span>
);
INSERT INTO note_tag VALUES (1,'sql'), (1,'db'), (2,'sql');
INSERT INTO note_tag VALUES (1,'sql');   <span class="tok-comment">-- đúng cặp này đã tồn tại</span></code></pre>
<div class="out">ERROR:  duplicate key value violates unique constraint "note_tag_pkey"
DETAIL:  Key (note_id, tag_slug)=(1, sql) already exists.</div>
<p>Cặp <code>(1, 'sql')</code> chỉ xuất hiện được một lần, đúng y ý — một note không thể bị gắn tag "sql" hai lần. Note 1 vẫn có thể có cả <code>sql</code> lẫn <code>db</code>, và tag <code>sql</code> vẫn có thể nằm trên cả note 1 và 2. Khoá tổ hợp mô hình hoá "một note có nhiều tag và một tag nằm trên nhiều note" (một quan hệ nhiều-nhiều) với không dòng trùng nào.</p>
<div class="callout ok">Quy tắc bỏ túi: <strong>PK thay thế <code>bigint</code> identity cho bảng thực thể</strong> (users, notes, products), <strong>PK tổ hợp cho bảng nối thuần</strong> (note_tag, enrollment). Bạn hiếm khi sai với hai mặc định đó.</div>
<div class="note-ct">Mọi bảng thực thể trên trang này dùng khoá chính <code>bigint</code> identity — users, notes, courses, messages. Các liên kết nhiều-nhiều (một note chia sẻ cho vài người nhận, một bài học thuộc một chương) dùng đúng dạng bảng-nối-khoá-tổ-hợp ở trên. Khi bạn thấy <code>@@id([a, b])</code> hay <code>@@unique([a, b])</code> trong lược đồ Prisma, đó chính là bài này.</div>
<h3>Một khoá chính hứa hẹn điều gì</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Duy nhất và KHÔNG BAO GIỜ NULL</span><span class="lz-d">Hai ràng buộc trong một lời khai. Nó là DANH TÍNH của dòng, và một danh tính có thể vắng mặt thì không phải danh tính.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Nó TỰ tạo một chỉ mục</span><span class="lz-d">Bạn không bao giờ cần thêm chỉ mục cho khoá chính — PostgreSQL đã làm rồi, và đó là lý do tra theo id nhanh ngay từ dòng đầu tiên.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Nó là thứ mà khoá ngoại TRỎ VÀO</span><span class="lz-d">Mọi quan hệ trong lược đồ đều dựng trên nó. Đổi giá trị một khoá chính là mọi dòng con phải đổi theo — chính là lý lẽ cho khoá thay thế.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Mặc định khoá thay thế, ngoại lệ mới dùng khoá tự nhiên</span><span class="lz-d">Một id sinh ra không mang nghĩa nghiệp vụ nào nên không bao giờ cần đổi. Một khoá tự nhiên (email, mã ISBN) nghĩa là MỘT thay đổi nghiệp vụ viết lại nửa số bảng của bạn.</span></div>
</div>
<div class="pitfall"><p><strong>Bẫy — dùng địa chỉ email làm khoá chính.</strong> Nó duy nhất, nó không bao giờ NULL, và nó đọc rất xuôi trong một khoá ngoại — mọi lý lẽ ủng hộ nó đều ĐÚNG. Rồi một người dùng đổi email, và đúng một thao tác sửa ấy phải lan qua MỌI bảng từng tham chiếu tới họ, bên trong MỘT giao dịch, trong lúc ứng dụng đang chạy. Tệ hơn, giá trị cũ có thể vẫn còn nằm trong log, trong các bản xuất và trong những hệ thống khác — giờ trỏ vào hư không. Hãy SINH ra khoá, đặt ràng buộc <code>UNIQUE</code> lên email, và để danh tính đứng yên trong khi các thuộc tính thay đổi.</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Thực hành: dựng một bảng nối và xem khoá tổ hợp từ chối dòng trùng</span><span class="lc-sub">Track Code Lab cho bạn cảm nhận khác biệt giữa một khoá và một cặp.</span></span>
</a>
</div>
`,
    },

    /* ─────────────────────────── 3.2 ─────────────────────────── */
    {
      title: '3.2 — Foreign keys & referential integrity|||3.2 — Khoá ngoại & toàn vẹn tham chiếu',
      slug: 'postgresql-3-2-khoa-ngoai',
      type: 'LESSON',
      isFreePreview: true,
      description: 'Khoá ngoại chặn dòng mồ côi, và ba hành vi ON DELETE: RESTRICT (mặc định), CASCADE, SET NULL — với output thật.',
      content: `${NHAN_LUOT}${G032}
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.2</span>
<h2>Foreign keys — the database keeps your data honest</h2>
<p class="lead">A foreign key says "this column must point at a real row in another table". It's what stops a note from belonging to a user who doesn't exist, and what decides what happens to the notes when that user <em>is</em> deleted. This is the constraint that turns a pile of tables into a coherent, self-consistent schema.</p>

<h3>The orphan it prevents</h3>
<p>Set up a parent <code>u_r</code> (users) and a child <code>n_r</code> (notes) whose <code>user_id</code> references it. The <code>REFERENCES</code> clause is the foreign key:</p>
<pre><code class="language-sql">CREATE TABLE u_r (id int PRIMARY KEY, name text NOT NULL);
INSERT INTO u_r VALUES (1,'Cuong'),(2,'Lan');

CREATE TABLE n_r (
  id      int PRIMARY KEY,
  user_id int NOT NULL REFERENCES u_r(id),   <span class="tok-comment">-- must be a real u_r.id</span>
  title   text
);
INSERT INTO n_r VALUES (1,1,'a'),(2,1,'b'),(3,2,'c');
INSERT INTO n_r VALUES (4,999,'orphan');   <span class="tok-comment">-- user 999 doesn't exist</span></code></pre>
<div class="out">ERROR:  insert or update on table "n_r" violates foreign key constraint "n_r_user_id_fkey"
DETAIL:  Key (user_id)=(999) is not present in table "u_r".</div>
<p>There is no user 999, so the note can't be created. Without this constraint you'd eventually accumulate "orphan" rows pointing at nothing — and every query that joins them would silently drop rows or crash. The foreign key makes that class of bug impossible.</p>

<h3>The real decision: what happens on DELETE?</h3>
<p>The interesting question is what Postgres does when you delete a parent row that still has children. You choose the behaviour with <code>ON DELETE</code>. There are three you'll actually use.</p>

<h4>1. RESTRICT / NO ACTION — the safe default</h4>
<p>If you write no <code>ON DELETE</code> clause (as in <code>n_r</code> above), the default is to <strong>refuse</strong> the delete while children still reference the parent:</p>
<pre><code class="language-sql">DELETE FROM u_r WHERE id=1;   <span class="tok-comment">-- user 1 still has notes 1 and 2</span></code></pre>
<div class="out">ERROR:  update or delete on table "u_r" violates foreign key constraint "n_r_user_id_fkey" on table "n_r"
DETAIL:  Key (id)=(1) is still referenced from table "n_r".</div>
<p>This protects you: you can't accidentally delete a user and leave their notes dangling. To delete the user you must first deal with the notes. Safe, explicit, and the right default for most relationships.</p>

<h4>2. CASCADE — delete the children too</h4>
<p>Sometimes children have no meaning without the parent — comments on a post, items in a shopping cart. <code>ON DELETE CASCADE</code> says "when the parent goes, take the children with it":</p>
<pre><code class="language-sql">CREATE TABLE n_c (
  id      int PRIMARY KEY,
  user_id int NOT NULL REFERENCES u_c(id) ON DELETE CASCADE,
  title   text
);
INSERT INTO n_c VALUES (1,1,'a'),(2,1,'b'),(3,2,'c');
DELETE FROM u_c WHERE id=1;    <span class="tok-comment">-- deletes user 1 AND notes 1, 2</span>
SELECT * FROM n_c ORDER BY id;</code></pre>
<div class="out"> id | user_id | title
----+---------+-------
  3 |       2 | c
(1 row)</div>
<p>Deleting user 1 automatically removed their notes 1 and 2; only note 3 (user 2's) survives. Powerful, but handle with care — <code>CASCADE</code> can delete far more than you expect if the chain is deep. Use it only when the child genuinely cannot outlive the parent.</p>

<h4>3. SET NULL — keep the children, forget the link</h4>
<p>Sometimes the child should survive but lose its reference — a note whose author left, an order whose (optional) coupon was removed. <code>ON DELETE SET NULL</code> nulls the foreign key column instead (so it must be nullable):</p>
<pre><code class="language-sql">CREATE TABLE n_s (
  id        int PRIMARY KEY,
  author_id int REFERENCES u_s(id) ON DELETE SET NULL,   <span class="tok-comment">-- nullable</span>
  title     text
);
INSERT INTO n_s VALUES (1,1,'a'),(2,1,'b'),(3,2,'c');
DELETE FROM u_s WHERE id=1;
SELECT * FROM n_s ORDER BY id;</code></pre>
<div class="out"> id | author_id | title
----+-----------+-------
  1 |           | a
  2 |           | b
  3 |         2 | c
(3 rows)</div>
<p>Notes 1 and 2 are still here — their <code>author_id</code> is now <code>NULL</code> (an empty cell), meaning "author unknown / deleted". Note 3 keeps its author. Nothing was destroyed; only the broken link was cleared.</p>
<div class="callout ok">Choosing: <strong>RESTRICT</strong> (the default) when the parent shouldn't vanish while it has children — the safest choice. <strong>CASCADE</strong> when children are meaningless alone (comments, cart items). <strong>SET NULL</strong> when children outlive the link (posts by a deleted author). When unsure, keep the default — it fails loudly instead of quietly destroying data.</div>
<div class="note-ct">This site uses all three. A message belongs to a thread with <code>CASCADE</code> — delete the thread and its messages go too. A note's optional shares use <code>SET NULL</code>-style handling so a note survives a recipient leaving. And most core links stay on the RESTRICT default, so you can't nuke a user and silently strand half the app's data.</div>
<h3>Choosing an ON DELETE action</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-lname">NO ACTION / RESTRICT</span><span class="lz-lnote">The default. Refuses the delete while children exist. Right when the child is valuable — you want an error, not a silent disappearance.</span></div>
<div class="lz-layer"><span class="lz-lname">CASCADE</span><span class="lz-lnote">Deletes the children too. Right when the child cannot exist alone — an order line without its order. Dangerous everywhere else, because one delete can remove far more than the person expected.</span></div>
<div class="lz-layer"><span class="lz-lname">SET NULL</span><span class="lz-lnote">Keeps the child and clears the link. Right for optional relationships — a post whose category was deleted is still a post.</span></div>
<div class="lz-layer"><span class="lz-lname">the missing index</span><span class="lz-lnote">PostgreSQL indexes the parent side automatically and <em>not</em> the child's foreign-key column. Deleting a parent then scans the whole child table to check — the most common cause of a slow delete.</span></div>
</div>
<div class="pitfall"><p><strong>Trap — <code>ON DELETE CASCADE</code> chosen for convenience.</strong> It removes the annoying error during development and quietly builds a chain: deleting one user cascades to their orders, which cascades to order lines, which cascades to shipment records. Someone deletes a test account in the admin panel two years later and takes out forty thousand rows across nine tables, in one transaction, with no confirmation step. Use <code>CASCADE</code> only where the child is genuinely a part of the parent, and prefer soft-delete (a <code>deleted_at</code> column) for anything a human might click.</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Practice: watch CASCADE, RESTRICT and SET NULL behave differently on the same delete</span><span class="lc-sub">The Code Lab track runs all three side by side.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.2</span>
<h2>Khoá ngoại — cơ sở dữ liệu giữ dữ liệu của bạn trung thực</h2>
<p class="lead">Một khoá ngoại nói "cột này phải trỏ tới một dòng có thật ở bảng khác". Nó chặn một note thuộc về một user không tồn tại, và quyết định điều gì xảy ra với các note khi user đó <em>bị</em> xoá. Đây là ràng buộc biến một đống bảng rời thành một lược đồ mạch lạc, tự nhất quán.</p>

<h3>Dòng mồ côi mà nó ngăn</h3>
<p>Dựng một bảng cha <code>u_r</code> (users) và một bảng con <code>n_r</code> (notes) có <code>user_id</code> tham chiếu nó. Mệnh đề <code>REFERENCES</code> chính là khoá ngoại:</p>
<pre><code class="language-sql">CREATE TABLE u_r (id int PRIMARY KEY, name text NOT NULL);
INSERT INTO u_r VALUES (1,'Cuong'),(2,'Lan');

CREATE TABLE n_r (
  id      int PRIMARY KEY,
  user_id int NOT NULL REFERENCES u_r(id),   <span class="tok-comment">-- phải là một u_r.id có thật</span>
  title   text
);
INSERT INTO n_r VALUES (1,1,'a'),(2,1,'b'),(3,2,'c');
INSERT INTO n_r VALUES (4,999,'orphan');   <span class="tok-comment">-- user 999 không tồn tại</span></code></pre>
<div class="out">ERROR:  insert or update on table "n_r" violates foreign key constraint "n_r_user_id_fkey"
DETAIL:  Key (user_id)=(999) is not present in table "u_r".</div>
<p>Không có user 999, nên note không thể được tạo. Không có ràng buộc này, rốt cuộc bạn sẽ tích luỹ các dòng "mồ côi" trỏ vào hư không — và mọi truy vấn join chúng sẽ âm thầm rớt dòng hoặc lỗi. Khoá ngoại khiến loại bug đó thành bất khả.</p>

<h3>Quyết định thật: điều gì xảy ra khi DELETE?</h3>
<p>Câu hỏi thú vị là Postgres làm gì khi bạn xoá một dòng cha mà nó vẫn còn con. Bạn chọn hành vi bằng <code>ON DELETE</code>. Có ba cái bạn thật sự dùng.</p>

<h4>1. RESTRICT / NO ACTION — mặc định an toàn</h4>
<p>Nếu bạn không viết mệnh đề <code>ON DELETE</code> nào (như <code>n_r</code> ở trên), mặc định là <strong>từ chối</strong> việc xoá khi con vẫn còn tham chiếu cha:</p>
<pre><code class="language-sql">DELETE FROM u_r WHERE id=1;   <span class="tok-comment">-- user 1 vẫn còn note 1 và 2</span></code></pre>
<div class="out">ERROR:  update or delete on table "u_r" violates foreign key constraint "n_r_user_id_fkey" on table "n_r"
DETAIL:  Key (id)=(1) is still referenced from table "n_r".</div>
<p>Điều này bảo vệ bạn: bạn không thể vô tình xoá một user và để các note của họ lơ lửng. Muốn xoá user thì trước hết phải xử lý các note. An toàn, tường minh, và là mặc định đúng cho đa số quan hệ.</p>

<h4>2. CASCADE — xoá cả con luôn</h4>
<p>Đôi khi con chẳng có ý nghĩa gì khi thiếu cha — bình luận trên một bài đăng, món trong một giỏ hàng. <code>ON DELETE CASCADE</code> nói "khi cha đi, kéo con theo cùng":</p>
<pre><code class="language-sql">CREATE TABLE n_c (
  id      int PRIMARY KEY,
  user_id int NOT NULL REFERENCES u_c(id) ON DELETE CASCADE,
  title   text
);
INSERT INTO n_c VALUES (1,1,'a'),(2,1,'b'),(3,2,'c');
DELETE FROM u_c WHERE id=1;    <span class="tok-comment">-- xoá user 1 VÀ note 1, 2</span>
SELECT * FROM n_c ORDER BY id;</code></pre>
<div class="out"> id | user_id | title
----+---------+-------
  3 |       2 | c
(1 row)</div>
<p>Xoá user 1 tự động gỡ các note 1 và 2 của họ; chỉ note 3 (của user 2) sống sót. Mạnh, nhưng phải cẩn thận — <code>CASCADE</code> có thể xoá nhiều hơn bạn tưởng rất nhiều nếu chuỗi sâu. Chỉ dùng khi con thật sự không thể sống lâu hơn cha.</p>

<h4>3. SET NULL — giữ con, quên liên kết</h4>
<p>Đôi khi con nên sống sót nhưng mất tham chiếu — một note mà tác giả đã rời đi, một đơn hàng mà mã giảm giá (tuỳ chọn) bị gỡ. <code>ON DELETE SET NULL</code> đặt cột khoá ngoại thành null thay vì xoá (nên cột phải cho phép null):</p>
<pre><code class="language-sql">CREATE TABLE n_s (
  id        int PRIMARY KEY,
  author_id int REFERENCES u_s(id) ON DELETE SET NULL,   <span class="tok-comment">-- cho phép null</span>
  title     text
);
INSERT INTO n_s VALUES (1,1,'a'),(2,1,'b'),(3,2,'c');
DELETE FROM u_s WHERE id=1;
SELECT * FROM n_s ORDER BY id;</code></pre>
<div class="out"> id | author_id | title
----+-----------+-------
  1 |           | a
  2 |           | b
  3 |         2 | c
(3 rows)</div>
<p>Note 1 và 2 vẫn còn đây — <code>author_id</code> của chúng giờ là <code>NULL</code> (ô trống), nghĩa là "tác giả không rõ / đã xoá". Note 3 giữ tác giả. Không gì bị phá huỷ; chỉ liên kết đã gãy được dọn đi.</p>
<div class="callout ok">Cách chọn: <strong>RESTRICT</strong> (mặc định) khi cha không nên biến mất trong lúc còn con — lựa chọn an toàn nhất. <strong>CASCADE</strong> khi con vô nghĩa nếu đứng một mình (bình luận, món trong giỏ). <strong>SET NULL</strong> khi con sống lâu hơn liên kết (bài đăng của một tác giả đã xoá). Khi phân vân, giữ mặc định — nó báo lỗi to tiếng thay vì âm thầm phá dữ liệu.</div>
<div class="note-ct">Trang này dùng cả ba. Một tin nhắn thuộc về một cuộc trò chuyện với <code>CASCADE</code> — xoá cuộc trò chuyện thì tin nhắn đi theo. Các lượt chia sẻ (tuỳ chọn) của một note dùng cách xử lý kiểu <code>SET NULL</code> để note sống sót khi một người nhận rời đi. Và đa số liên kết cốt lõi ở nguyên mặc định RESTRICT, nên bạn không thể xoá phăng một user và âm thầm bỏ rơi nửa số dữ liệu của app.</div>
<h3>Chọn hành động ON DELETE</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-lname">NO ACTION / RESTRICT</span><span class="lz-lnote">Mặc định. Từ chối cú xoá khi vẫn còn dòng con. Đúng khi dòng con có giá trị — bạn muốn một LỖI, không muốn một sự biến mất im lặng.</span></div>
<div class="lz-layer"><span class="lz-lname">CASCADE</span><span class="lz-lnote">Xoá luôn các dòng con. Đúng khi dòng con không thể tồn tại một mình — một dòng hàng không có đơn hàng của nó. Nguy hiểm ở mọi chỗ khác, vì MỘT cú xoá có thể gỡ đi nhiều hơn hẳn điều người ta trông đợi.</span></div>
<div class="lz-layer"><span class="lz-lname">SET NULL</span><span class="lz-lnote">Giữ dòng con và xoá mối liên kết. Đúng cho quan hệ TUỲ CHỌN — một bài viết bị xoá danh mục thì vẫn là một bài viết.</span></div>
<div class="lz-layer"><span class="lz-lname">cái chỉ mục bị thiếu</span><span class="lz-lnote">PostgreSQL tự đánh chỉ mục phía CHA và KHÔNG đánh cho cột khoá ngoại phía CON. Xoá một dòng cha khi ấy phải quét TRỌN bảng con để kiểm — nguyên nhân phổ biến nhất của một cú xoá chậm.</span></div>
</div>
<div class="pitfall"><p><strong>Bẫy — chọn <code>ON DELETE CASCADE</code> cho TIỆN.</strong> Nó dẹp đi cái lỗi phiền phức lúc phát triển và lặng lẽ dựng lên một chuỗi: xoá một user lan sang các đơn hàng của họ, lan tiếp sang các dòng hàng, lan tiếp sang các bản ghi vận chuyển. Hai năm sau có người xoá một tài khoản test trong trang quản trị và cuốn theo bốn mươi nghìn dòng trên chín bảng, trong MỘT giao dịch, không có bước xác nhận nào. Chỉ dùng <code>CASCADE</code> ở chỗ dòng con thật sự là một BỘ PHẬN của dòng cha, và ưu tiên xoá mềm (một cột <code>deleted_at</code>) cho bất cứ thứ gì con người có thể bấm vào.</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Thực hành: xem CASCADE, RESTRICT và SET NULL hành xử khác nhau trên cùng một lệnh xoá</span><span class="lc-sub">Track Code Lab chạy cả ba cạnh nhau.</span></span>
</a>
</div>
`,
    },

    /* ─────────────────────────── 3.3 ─────────────────────────── */
    {
      title: '3.3 — Column constraints: NOT NULL, DEFAULT, UNIQUE, CHECK & generated columns|||3.3 — Ràng buộc cột: NOT NULL, DEFAULT, UNIQUE, CHECK & cột sinh',
      slug: 'postgresql-3-3-rang-buoc-cot',
      type: 'LESSON',
      isFreePreview: true,
      description: 'Bốn ràng buộc cột giữ dữ liệu đúng, cột sinh (generated) tính giá trị tự động, và unique tổ hợp có tên.',
      content: `${NHAN_LUOT}${G033}
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.3</span>
<h2>Constraints — the rules that make bad data impossible</h2>
<p class="lead">Keys and foreign keys handle identity and relationships. The remaining constraints handle everything else about what a valid row looks like: which columns are required, what defaults fill in, what must be unique, and what values are simply not allowed. Each one is a bug you'll never have to write app code to catch.</p>

<h3>NOT NULL and DEFAULT — required, and pre-filled</h3>
<p><code>NOT NULL</code> means the column must have a value; <code>DEFAULT</code> supplies one when the insert doesn't. Together they make "every product has a price, and a new one starts at 0% discount" a database fact, not an app hope. Here's a table that uses every constraint at once — read it, then we'll break it deliberately:</p>
<pre><code class="language-sql">CREATE TABLE product (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  sku          text NOT NULL UNIQUE,
  name         text NOT NULL,
  price        numeric(12,2) NOT NULL CHECK (price &gt;= 0),
  discount_pct int NOT NULL DEFAULT 0 CHECK (discount_pct BETWEEN 0 AND 100),
  final_price  numeric(12,2) GENERATED ALWAYS AS (round(price * (100 - discount_pct) / 100, 2)) STORED,
  created_at   timestamptz NOT NULL DEFAULT now()
);
INSERT INTO product (sku, name, price, discount_pct) VALUES ('A1','Keyboard',100,10);
INSERT INTO product (sku, name, price)               VALUES ('A2','Mouse',49.99);
SELECT sku, name, price, discount_pct, final_price FROM product ORDER BY id;</code></pre>
<div class="out"> sku |   name   | price  | discount_pct | final_price
-----+----------+--------+--------------+-------------
 A1  | Keyboard | 100.00 |           10 |       90.00
 A2  | Mouse    |  49.99 |            0 |       49.99
(2 rows)</div>
<p>Row A2 never mentioned <code>discount_pct</code> — the <code>DEFAULT 0</code> filled it. And <code>final_price</code> was never inserted at all; it's a <strong>generated column</strong>, computed from the others. More on that below.</p>

<h3>UNIQUE and CHECK — the rules enforced on every write</h3>
<p>Now watch each constraint reject a bad row. <code>UNIQUE</code> stops a duplicate <code>sku</code>; <code>CHECK</code> stops values outside an allowed range; <code>NOT NULL</code> stops a missing required field:</p>
<pre><code class="language-sql">INSERT INTO product (sku, name, price) VALUES ('A1','Dup SKU',10);          <span class="tok-comment">-- UNIQUE</span>
INSERT INTO product (sku, name, price) VALUES ('A3','Bad price',-5);         <span class="tok-comment">-- CHECK price</span>
INSERT INTO product (sku, name, price, discount_pct) VALUES ('A4','x',10,150); <span class="tok-comment">-- CHECK range</span>
INSERT INTO product (sku, name) VALUES ('A5','No price');                    <span class="tok-comment">-- NOT NULL</span></code></pre>
<div class="out">ERROR:  duplicate key value violates unique constraint "product_sku_key"
DETAIL:  Key (sku)=(A1) already exists.
ERROR:  new row for relation "product" violates check constraint "product_price_check"
ERROR:  new row for relation "product" violates check constraint "product_discount_pct_check"
ERROR:  null value in column "price" of relation "product" violates not-null constraint</div>
<p>Four different bad rows, four rejections — and not one line of application code was needed. This is the deep idea of a relational database: the rules live <em>with the data</em>, so every path that writes (your API, a migration, a manual <code>psql</code> session, a future service you haven't written yet) is held to the same standard.</p>

<h3>Generated columns — computed, never out of sync</h3>
<p><code>final_price</code> above is <code>GENERATED ALWAYS AS (...) STORED</code>. The database computes it from <code>price</code> and <code>discount_pct</code> and keeps it current automatically — you can't write to it, and it can never drift from its inputs:</p>
<pre><code class="language-sql">INSERT INTO product (sku, name, price, final_price) VALUES ('A6','x',10,5);</code></pre>
<div class="out">ERROR:  cannot insert a non-DEFAULT value into column "final_price"
DETAIL:  Column "final_price" is a generated column.</div>
<p>That rejection is the feature. If <code>final_price</code> were an ordinary column you set by hand, someone would eventually update <code>price</code> and forget to recompute it — and now your data lies. A generated column makes that impossible: change <code>price</code> or <code>discount_pct</code> and <code>final_price</code> updates itself.</p>

<h3>Composite UNIQUE — and why the name matters</h3>
<p>Like a primary key, <code>UNIQUE</code> can span several columns: the <em>combination</em> must be unique even if each column repeats. Give it an explicit name so you can refer to it later:</p>
<pre><code class="language-sql">CREATE TABLE enrollment (
  student_id  int NOT NULL,
  course_id   int NOT NULL,
  enrolled_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_enrollment UNIQUE (student_id, course_id)
);
INSERT INTO enrollment (student_id, course_id) VALUES (1,10),(1,20),(2,10);
INSERT INTO enrollment (student_id, course_id) VALUES (1,10);   <span class="tok-comment">-- same pair again</span></code></pre>
<div class="out">ERROR:  duplicate key value violates unique constraint "uq_enrollment"
DETAIL:  Key (student_id, course_id)=(1, 10) already exists.</div>
<p>Student 1 can enrol in courses 10 and 20, and course 10 can hold students 1 and 2 — but student 1 can't enrol in course 10 twice. One student, one course, one enrolment.</p>
<div class="pitfall"><p><strong>Named-constraint trap (from this project's history):</strong> when you name a composite unique constraint yourself, the ORM's upsert must use <em>that name</em>, not the default one Postgres would have generated. In Prisma, <code>@@unique([studentId, courseId], name: "uq_enrollment")</code> means you write <code>where: { uq_enrollment: { studentId, courseId } }</code> — not the auto-generated <code>studentId_courseId</code> key. Using the wrong one is a real bug that has bitten this codebase before.</p></div>
<div class="note-ct">This site leans on constraints everywhere: prices and balances are <code>numeric NOT NULL CHECK (... &gt;= 0)</code>; a "note shared with a recipient" is a composite <code>UNIQUE</code> (you can't share the same note with the same person twice) using a named constraint <code>uk_note_subject_share</code>; and slugs are <code>UNIQUE</code> so two courses can't collide on a URL. Every one of those is a bug the app never has to guard against — the database refuses it.</div>
<h3>Where a rule should live</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">In the database</span><span class="lz-d">Constraints hold against every writer — your API, a migration script, a colleague in psql, a job written next year. This is the only layer with that property.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">In the application</span><span class="lz-d">Good error messages and rules that need context the database lacks. Necessary, but it protects only the paths that go through your code.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Both, deliberately</span><span class="lz-d">Validate in the app for the user's sake, constrain in the database for the data's sake. The duplication is the point, not an oversight.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">NOT NULL is the cheapest one</span><span class="lz-d">It costs nothing, catches an entire class of bug, and is far harder to add later once NULLs are already in the table.</span></div>
</div>
<div class="pitfall"><p><strong>Trap — leaving columns nullable "for flexibility".</strong> Every nullable column doubles the states your code must handle, and the compiler cannot help: <code>user.name</code> being possibly NULL means every display, every comparison and every concatenation needs a guard, forever. Worse, the flexibility is an illusion — a column that should never be empty and is nullable will eventually contain NULLs written by a partial import or a bug, and then you cannot add <code>NOT NULL</code> without cleaning data first. Make columns <code>NOT NULL</code> by default and justify each exception.</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Practice: break each constraint and read the error it throws</span><span class="lc-sub">The Code Lab track turns every rejection above into a hands-on exercise.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-rang-buoc-sql" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">You met this in DBI202 — lesson 5.3: Constraints in SQL Server &amp; ALTER TABLE</span><span class="lc-sub">If you took DBI202 on Academy, this part will feel familiar. Same: turning data rules into constraints so bad data cannot enter, and naming constraints clearly. Different: DBI202 works on SQL Server, this course on PostgreSQL. In this lesson we add: generated columns (computed, never out of sync), composite UNIQUE and why the name matters, where a rule should live. If you have not taken DBI202, no problem — this lesson stands on its own from the start.</span></span>
  <span class="lc-cta">OPEN DBI202 LESSON →</span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.3</span>
<h2>Ràng buộc — các luật khiến dữ liệu xấu thành bất khả</h2>
<p class="lead">Khoá và khoá ngoại lo danh tính và quan hệ. Các ràng buộc còn lại lo mọi thứ khác về hình hài một dòng hợp lệ: cột nào bắt buộc, mặc định điền gì, cái gì phải duy nhất, và giá trị nào đơn giản là không được phép. Mỗi cái là một bug mà bạn sẽ không bao giờ phải viết mã app để bắt.</p>

<h3>NOT NULL và DEFAULT — bắt buộc, và điền sẵn</h3>
<p><code>NOT NULL</code> nghĩa là cột phải có giá trị; <code>DEFAULT</code> cấp một giá trị khi lệnh chèn không đưa. Cùng nhau, chúng biến "mọi sản phẩm đều có giá, và một sản phẩm mới bắt đầu với giảm giá 0%" thành một sự thật của cơ sở dữ liệu, không phải một hy vọng của app. Đây là một bảng dùng mọi ràng buộc cùng lúc — đọc nó, rồi ta sẽ cố tình phá:</p>
<pre><code class="language-sql">CREATE TABLE product (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  sku          text NOT NULL UNIQUE,
  name         text NOT NULL,
  price        numeric(12,2) NOT NULL CHECK (price &gt;= 0),
  discount_pct int NOT NULL DEFAULT 0 CHECK (discount_pct BETWEEN 0 AND 100),
  final_price  numeric(12,2) GENERATED ALWAYS AS (round(price * (100 - discount_pct) / 100, 2)) STORED,
  created_at   timestamptz NOT NULL DEFAULT now()
);
INSERT INTO product (sku, name, price, discount_pct) VALUES ('A1','Keyboard',100,10);
INSERT INTO product (sku, name, price)               VALUES ('A2','Mouse',49.99);
SELECT sku, name, price, discount_pct, final_price FROM product ORDER BY id;</code></pre>
<div class="out"> sku |   name   | price  | discount_pct | final_price
-----+----------+--------+--------------+-------------
 A1  | Keyboard | 100.00 |           10 |       90.00
 A2  | Mouse    |  49.99 |            0 |       49.99
(2 rows)</div>
<p>Dòng A2 không hề nhắc tới <code>discount_pct</code> — <code>DEFAULT 0</code> đã điền. Và <code>final_price</code> chưa hề được chèn; nó là một <strong>cột sinh (generated)</strong>, tính từ các cột khác. Sẽ nói thêm bên dưới.</p>

<h3>UNIQUE và CHECK — luật được cưỡng chế trên mọi lần ghi</h3>
<p>Giờ xem từng ràng buộc từ chối một dòng xấu. <code>UNIQUE</code> chặn một <code>sku</code> trùng; <code>CHECK</code> chặn giá trị ngoài khoảng cho phép; <code>NOT NULL</code> chặn một trường bắt buộc bị thiếu:</p>
<pre><code class="language-sql">INSERT INTO product (sku, name, price) VALUES ('A1','Dup SKU',10);          <span class="tok-comment">-- UNIQUE</span>
INSERT INTO product (sku, name, price) VALUES ('A3','Bad price',-5);         <span class="tok-comment">-- CHECK giá</span>
INSERT INTO product (sku, name, price, discount_pct) VALUES ('A4','x',10,150); <span class="tok-comment">-- CHECK khoảng</span>
INSERT INTO product (sku, name) VALUES ('A5','No price');                    <span class="tok-comment">-- NOT NULL</span></code></pre>
<div class="out">ERROR:  duplicate key value violates unique constraint "product_sku_key"
DETAIL:  Key (sku)=(A1) already exists.
ERROR:  new row for relation "product" violates check constraint "product_price_check"
ERROR:  new row for relation "product" violates check constraint "product_discount_pct_check"
ERROR:  null value in column "price" of relation "product" violates not-null constraint</div>
<p>Bốn dòng xấu khác nhau, bốn lần từ chối — mà không cần một dòng mã ứng dụng nào. Đây là ý tưởng sâu của một cơ sở dữ liệu quan hệ: luật sống <em>cùng dữ liệu</em>, nên mọi đường ghi (API của bạn, một migration, một phiên <code>psql</code> thủ công, một service tương lai bạn chưa viết) đều bị giữ theo cùng một chuẩn.</p>

<h3>Cột sinh — tính tự động, không bao giờ lệch</h3>
<p><code>final_price</code> ở trên là <code>GENERATED ALWAYS AS (...) STORED</code>. Cơ sở dữ liệu tính nó từ <code>price</code> và <code>discount_pct</code> và tự giữ nó luôn đúng — bạn không thể ghi vào nó, và nó không bao giờ lệch khỏi đầu vào:</p>
<pre><code class="language-sql">INSERT INTO product (sku, name, price, final_price) VALUES ('A6','x',10,5);</code></pre>
<div class="out">ERROR:  cannot insert a non-DEFAULT value into column "final_price"
DETAIL:  Column "final_price" is a generated column.</div>
<p>Sự từ chối đó chính là tính năng. Nếu <code>final_price</code> là một cột thường bạn tự đặt bằng tay, rốt cuộc sẽ có người cập nhật <code>price</code> mà quên tính lại nó — và giờ dữ liệu của bạn nói dối. Cột sinh khiến điều đó thành bất khả: đổi <code>price</code> hay <code>discount_pct</code> thì <code>final_price</code> tự cập nhật.</p>

<h3>UNIQUE tổ hợp — và vì sao cái tên quan trọng</h3>
<p>Như khoá chính, <code>UNIQUE</code> có thể trải nhiều cột: <em>tổ hợp</em> phải duy nhất kể cả khi từng cột lặp lại. Hãy đặt cho nó một cái tên tường minh để bạn có thể tham chiếu sau này:</p>
<pre><code class="language-sql">CREATE TABLE enrollment (
  student_id  int NOT NULL,
  course_id   int NOT NULL,
  enrolled_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_enrollment UNIQUE (student_id, course_id)
);
INSERT INTO enrollment (student_id, course_id) VALUES (1,10),(1,20),(2,10);
INSERT INTO enrollment (student_id, course_id) VALUES (1,10);   <span class="tok-comment">-- lại đúng cặp đó</span></code></pre>
<div class="out">ERROR:  duplicate key value violates unique constraint "uq_enrollment"
DETAIL:  Key (student_id, course_id)=(1, 10) already exists.</div>
<p>Sinh viên 1 có thể ghi danh khoá 10 và 20, và khoá 10 có thể chứa sinh viên 1 và 2 — nhưng sinh viên 1 không thể ghi danh khoá 10 hai lần. Một sinh viên, một khoá, một lượt ghi danh.</p>
<div class="pitfall"><p><strong>Bẫy ràng buộc có tên (từ lịch sử chính dự án này):</strong> khi bạn tự đặt tên một ràng buộc unique tổ hợp, lệnh upsert của ORM phải dùng <em>đúng tên đó</em>, không phải tên mặc định mà Postgres tự sinh. Trong Prisma, <code>@@unique([studentId, courseId], name: "uq_enrollment")</code> nghĩa là bạn viết <code>where: { uq_enrollment: { studentId, courseId } }</code> — không phải khoá tự sinh <code>studentId_courseId</code>. Dùng nhầm cái là một bug thật đã từng cắn codebase này.</p></div>
<div class="note-ct">Trang này dựa vào ràng buộc ở khắp nơi: giá và số dư là <code>numeric NOT NULL CHECK (... &gt;= 0)</code>; một "note chia sẻ cho một người nhận" là một <code>UNIQUE</code> tổ hợp (bạn không thể chia sẻ cùng một note cho cùng một người hai lần) dùng ràng buộc có tên <code>uk_note_subject_share</code>; và các slug là <code>UNIQUE</code> nên hai khoá học không đụng nhau trên một URL. Mỗi cái trong số đó là một bug mà app không bao giờ phải canh chừng — cơ sở dữ liệu từ chối nó.</div>
<h3>Một luật nên sống ở đâu</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Trong cơ sở dữ liệu</span><span class="lz-d">Ràng buộc có hiệu lực với MỌI bên ghi — API của bạn, một script migration, một đồng nghiệp gõ psql, một job viết vào năm sau. Đây là tầng DUY NHẤT có tính chất ấy.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Trong ứng dụng</span><span class="lz-d">Thông báo lỗi tử tế và những luật cần bối cảnh mà cơ sở dữ liệu không có. Cần thiết, nhưng nó chỉ bảo vệ những con đường ĐI QUA mã của bạn.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Cả hai, một cách CÓ CHỦ Ý</span><span class="lz-d">Kiểm ở app vì người dùng, ràng buộc ở cơ sở dữ liệu vì dữ liệu. Sự trùng lặp ấy chính là CHỦ ĐÍCH, không phải sơ suất.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">NOT NULL là thứ rẻ nhất</span><span class="lz-d">Không tốn gì, bắt được cả một họ lỗi, và khó thêm về sau hơn HẲN một khi bảng đã có NULL trong đó.</span></div>
</div>
<div class="pitfall"><p><strong>Bẫy — để cột cho phép NULL "cho linh hoạt".</strong> Mỗi cột nullable nhân đôi số trạng thái mà mã của bạn phải xử lý, và trình biên dịch không giúp được: <code>user.name</code> có thể NULL nghĩa là mọi lần hiển thị, mọi phép so sánh và mọi lần nối chuỗi đều cần một lớp chắn, mãi mãi. Tệ hơn, sự linh hoạt ấy là ẢO — một cột lẽ ra không bao giờ được rỗng mà lại nullable thì rốt cuộc sẽ chứa NULL do một lần nhập liệu dở dang hoặc một con bug ghi vào, và khi ấy bạn không thêm được <code>NOT NULL</code> nếu chưa dọn dữ liệu. Hãy mặc định <code>NOT NULL</code> cho các cột và BIỆN MINH cho từng ngoại lệ.</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Thực hành: phá từng ràng buộc và đọc lỗi nó ném ra</span><span class="lc-sub">Track Code Lab biến mọi lần từ chối ở trên thành bài tập thực hành.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-rang-buoc-sql" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Bạn đã học phần này ở DBI202 — bài 5.3: Ràng buộc trong SQL Server &amp; ALTER TABLE</span><span class="lc-sub">Nếu bạn đã học môn DBI202 ở Academy thì phần này không còn lạ. Giống: viết luật dữ liệu thành ràng buộc để dữ liệu sai không thể vào bảng, và đặt tên ràng buộc cho rõ. Khác: DBI202 làm trên SQL Server, khoá này làm trên PostgreSQL. Ở bài này mình học thêm: cột sinh (tính tự động, không bao giờ lệch), UNIQUE tổ hợp và vì sao cái tên quan trọng, luật nên sống ở đâu. Chưa học DBI202 cũng không sao — bài này tự đủ từ đầu.</span></span>
  <span class="lc-cta">MỞ BÀI DBI202 →</span>
</a>
</div>
`,
    },

    /* ─────────────────────────── 3.4 ─────────────────────────── */
    {
      title: '3.4 — Evolving a schema: ALTER TABLE & normalization|||3.4 — Tiến hoá lược đồ: ALTER TABLE & chuẩn hoá',
      slug: 'postgresql-3-4-alter-chuan-hoa',
      type: 'LESSON',
      isFreePreview: true,
      description: 'Thay đổi bảng đang chạy an toàn với ALTER TABLE, và vì sao chuẩn hoá (mỗi sự thật một chỗ) diệt tận gốc bug dữ liệu lệch.',
      content: `${NHAN_LUOT}${G034}
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.4</span>
<h2>Schemas change — do it safely, and design so you change less</h2>
<p class="lead">No schema is right forever. New columns appear, rules tighten, tables split. This lesson covers the two halves of that reality: <code>ALTER TABLE</code> for changing a live table without losing data, and normalization — the design principle that stops the same fact living in two places, which is where "the data doesn't add up" bugs come from.</p>

<h3>ALTER TABLE — changing a table that already has rows</h3>
<p>You rarely design a table once and never touch it. <code>ALTER TABLE</code> adds columns, tightens rules, and adds constraints — but on a table with existing rows, some changes need care. Adding a nullable column is free; adding a <code>NOT NULL</code> column needs a <code>DEFAULT</code> to fill the rows already there:</p>
<pre><code class="language-sql">CREATE TABLE contact (id int PRIMARY KEY, name text);
INSERT INTO contact VALUES (1,'Cuong'),(2,'Lan');

ALTER TABLE contact ADD COLUMN email text;                          <span class="tok-comment">-- ok: nullable</span>
ALTER TABLE contact ADD COLUMN status text NOT NULL DEFAULT 'active'; <span class="tok-comment">-- ok: default fills rows</span>
ALTER TABLE contact ADD COLUMN phone text NOT NULL;                  <span class="tok-comment">-- no default → fails</span></code></pre>
<div class="out">ERROR:  column "phone" of relation "contact" contains null values</div>
<p>The third one fails because the two existing rows would have a <code>NULL</code> phone, which the new <code>NOT NULL</code> rule forbids. The fix in a real migration: add it nullable, backfill values, <em>then</em> tighten to <code>NOT NULL</code>. The other alters succeeded — and you can also tighten an existing column and add constraints after the fact:</p>
<pre><code class="language-sql">ALTER TABLE contact ALTER COLUMN name SET NOT NULL;
ALTER TABLE contact ADD CONSTRAINT contact_status_chk CHECK (status IN ('active','archived'));
SELECT * FROM contact ORDER BY id;</code></pre>
<div class="out"> id | name  | email | status
----+-------+-------+--------
  1 | Cuong |       | active
  2 | Lan   |       | active
(2 rows)</div>
<p>Both rows got <code>status = 'active'</code> from the default, <code>email</code> is empty (NULL), and <code>name</code> is now required going forward. In practice you almost never type these by hand — an ORM like Prisma generates them as <em>migrations</em>. But a migration <strong>is</strong> a stack of <code>ALTER TABLE</code> statements, and knowing that is why migration errors stop being mysterious.</p>

<h3>Normalization — one fact, one place</h3>
<p>Here's the design idea that prevents a whole category of bugs. Suppose you store orders like this, repeating the customer's city on every order line:</p>
<pre><code class="language-sql">CREATE TABLE orders_bad (
  order_id      int PRIMARY KEY,
  customer_name text,
  customer_city text,
  product       text,
  amount        numeric(12,2)
);
INSERT INTO orders_bad VALUES
 (1,'Cuong','Hanoi','Keyboard',100),
 (2,'Cuong','Hanoi','Mouse',50),
 (3,'Lan','Danang','Monitor',300);</code></pre>
<p>Cuong's city ("Hanoi") is now stored twice. When he moves, you must update <em>every</em> row — and the day someone updates only one is the day your data starts lying:</p>
<pre><code class="language-sql">UPDATE orders_bad SET customer_city='Saigon' WHERE order_id=1;   <span class="tok-comment">-- forgot order 2!</span>
SELECT * FROM orders_bad WHERE customer_name='Cuong' ORDER BY order_id;</code></pre>
<div class="out"> order_id | customer_name | customer_city | product  | amount
----------+---------------+---------------+----------+--------
        1 | Cuong         | Saigon        | Keyboard | 100.00
        2 | Cuong         | Hanoi         | Mouse    |  50.00
(2 rows)</div>
<p>The same person now lives in two cities. This is an <strong>update anomaly</strong>, and it's the direct result of storing one fact (Cuong's city) in many places. The fix is <strong>normalization</strong>: give each fact exactly one home. Customer facts go in a <code>customer</code> table; orders just <em>reference</em> the customer by a foreign key:</p>
<pre><code class="language-sql">CREATE TABLE customer (
  id   int PRIMARY KEY,
  name text NOT NULL,
  city text
);
CREATE TABLE orders (
  id          int PRIMARY KEY,
  customer_id int NOT NULL REFERENCES customer(id),
  product     text NOT NULL,
  amount      numeric(12,2) NOT NULL CHECK (amount &gt;= 0)
);
INSERT INTO customer VALUES (1,'Cuong','Hanoi'),(2,'Lan','Danang');
INSERT INTO orders VALUES (1,1,'Keyboard',100),(2,1,'Mouse',50),(3,2,'Monitor',300);

UPDATE customer SET city='Saigon' WHERE id=1;    <span class="tok-comment">-- one row, and it's done</span>
SELECT o.id, c.name, c.city, o.product, o.amount
FROM orders o JOIN customer c ON c.id = o.customer_id
ORDER BY o.id;</code></pre>
<div class="out"> id | name  |  city  | product  | amount
----+-------+--------+----------+--------
  1 | Cuong | Saigon | Keyboard | 100.00
  2 | Cuong | Saigon | Mouse    |  50.00
  3 | Lan   | Danang | Monitor  | 300.00
(3 rows)</div>
<p>Now Cuong's city lives in exactly one row. Updating it once fixes <em>both</em> of his orders automatically, and it's impossible for him to be in two cities at once. That's the whole payoff of normalization: <strong>store each fact once, reference it everywhere else.</strong> The join (Chapter 5) reassembles the full picture on demand.</p>
<div class="callout ok">The practical rule: if you find yourself copying the same value into many rows, that value probably belongs in its own table, referenced by a foreign key. Don't over-do it — some duplication is fine for read-heavy reporting — but "a person's city stored on every order" is the classic sign you should split. When in doubt, normalize; de-normalize later only with a measured reason.</div>
<div class="note-ct">This site's schema is normalized exactly this way. A course's title lives once on the course row; its lessons reference it by <code>course_id</code>. A user's name lives once on the user row; every note, message, and comment references the user by id, not by copying the name. That's why renaming yourself updates everywhere at once — there's only ever one copy to change.</div>
<h3>Which ALTER locks the table</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-lname">Instant (metadata only)</span><span class="lz-lnote">Adding a nullable column, adding a column with a constant default (PG 11+), dropping a column, renaming. Milliseconds regardless of table size.</span></div>
<div class="lz-layer"><span class="lz-lname">Rewrites the whole table</span><span class="lz-lnote">Changing a column's type, adding a column with a volatile default. On ten million rows this holds an exclusive lock for minutes — an outage, not a migration.</span></div>
<div class="lz-layer"><span class="lz-lname">Scans but does not rewrite</span><span class="lz-lnote">Adding <code>NOT NULL</code> or a <code>CHECK</code>. Faster, still an exclusive lock. Add the constraint <code>NOT VALID</code> first, then <code>VALIDATE</code> separately — that second step takes a weaker lock.</span></div>
<div class="lz-layer"><span class="lz-lname">The lock queue</span><span class="lz-lnote">An <code>ALTER</code> waiting for a lock blocks every query that arrives after it. One slow migration can stall reads that would otherwise have been fine.</span></div>
</div>
<div class="pitfall"><p><strong>Trap — testing a migration on a table with a thousand rows.</strong> Every <code>ALTER</code> is instant on development data, so the plan looks safe and the timing you measured is meaningless. The same statement on the production table takes a lock proportional to its size, and the failure mode is not a slow deploy — it is every request timing out while the migration waits. Before shipping a schema change, check the row count on production, look up whether that operation rewrites, and set <code>lock_timeout</code> so a blocked migration fails fast instead of taking the site down with it.</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Practice: reproduce the update anomaly, then normalize it away</span><span class="lc-sub">The Code Lab track makes the "data doesn't add up" bug and its fix concrete.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-rang-buoc-sql" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">You met this in DBI202 — lesson 5.3: Constraints in SQL Server &amp; ALTER TABLE</span><span class="lc-sub">If you took DBI202 on Academy, this part will feel familiar. Same: changing a table that already has rows with ALTER TABLE. Different: DBI202 works on SQL Server, this course on PostgreSQL. In this lesson we add: which ALTER locks the table and how to do it safely, designing so you change less. If you have not taken DBI202, no problem — this lesson stands on its own from the start.</span></span>
  <span class="lc-cta">OPEN DBI202 LESSON →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-chuan-hoa-vi-du" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">You met this in DBI202 — lesson 4.4: One table, normalised 1NF → BCNF step by step</span><span class="lc-sub">If you took DBI202 on Academy, this part will feel familiar. Same: one fact lives in exactly one place. Different: Academy normalises rigorously by functional dependencies up to BCNF for the exam; Courses treats normalisation as part of designing and changing a schema. In this lesson we add: normalisation alongside ALTER TABLE on tables that already hold data, and the payoff of normalisation being JOIN (lesson 5.1). If you have not taken DBI202, no problem — this lesson stands on its own from the start.</span></span>
  <span class="lc-cta">OPEN DBI202 LESSON →</span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.4</span>
<h2>Lược đồ thay đổi — làm cho an toàn, và thiết kế sao cho ít phải đổi</h2>
<p class="lead">Không lược đồ nào đúng mãi mãi. Cột mới xuất hiện, luật siết lại, bảng tách ra. Bài này bao hai nửa của thực tế đó: <code>ALTER TABLE</code> để đổi một bảng đang chạy mà không mất dữ liệu, và chuẩn hoá — nguyên tắc thiết kế chặn cùng một sự thật sống ở hai nơi, nơi các bug "dữ liệu không khớp" sinh ra.</p>

<h3>ALTER TABLE — đổi một bảng đã có dòng</h3>
<p>Bạn hiếm khi thiết kế một bảng một lần rồi không đụng tới nữa. <code>ALTER TABLE</code> thêm cột, siết luật, và thêm ràng buộc — nhưng trên một bảng đã có dòng, vài thay đổi cần cẩn thận. Thêm một cột cho phép null thì miễn phí; thêm một cột <code>NOT NULL</code> cần một <code>DEFAULT</code> để điền cho các dòng đã có:</p>
<pre><code class="language-sql">CREATE TABLE contact (id int PRIMARY KEY, name text);
INSERT INTO contact VALUES (1,'Cuong'),(2,'Lan');

ALTER TABLE contact ADD COLUMN email text;                          <span class="tok-comment">-- ổn: cho phép null</span>
ALTER TABLE contact ADD COLUMN status text NOT NULL DEFAULT 'active'; <span class="tok-comment">-- ổn: default điền dòng</span>
ALTER TABLE contact ADD COLUMN phone text NOT NULL;                  <span class="tok-comment">-- không default → lỗi</span></code></pre>
<div class="out">ERROR:  column "phone" of relation "contact" contains null values</div>
<p>Cái thứ ba lỗi vì hai dòng đang có sẽ có <code>phone</code> là <code>NULL</code>, điều mà luật <code>NOT NULL</code> mới cấm. Cách sửa trong một migration thật: thêm nó cho phép null, đổ dữ liệu vào, <em>rồi mới</em> siết thành <code>NOT NULL</code>. Các lệnh alter khác thành công — và bạn cũng có thể siết một cột đang có và thêm ràng buộc về sau:</p>
<pre><code class="language-sql">ALTER TABLE contact ALTER COLUMN name SET NOT NULL;
ALTER TABLE contact ADD CONSTRAINT contact_status_chk CHECK (status IN ('active','archived'));
SELECT * FROM contact ORDER BY id;</code></pre>
<div class="out"> id | name  | email | status
----+-------+-------+--------
  1 | Cuong |       | active
  2 | Lan   |       | active
(2 rows)</div>
<p>Cả hai dòng nhận <code>status = 'active'</code> từ mặc định, <code>email</code> trống (NULL), và <code>name</code> giờ bắt buộc từ nay về sau. Thực tế bạn gần như không bao giờ gõ những dòng này bằng tay — một ORM như Prisma sinh chúng dưới dạng <em>migration</em>. Nhưng một migration <strong>chính là</strong> một chồng lệnh <code>ALTER TABLE</code>, và biết điều đó là lý do lỗi migration thôi bí ẩn.</p>

<h3>Chuẩn hoá — một sự thật, một chỗ</h3>
<p>Đây là ý tưởng thiết kế ngăn cả một loại bug. Giả sử bạn lưu đơn hàng thế này, lặp lại thành phố của khách trên mọi dòng đơn:</p>
<pre><code class="language-sql">CREATE TABLE orders_bad (
  order_id      int PRIMARY KEY,
  customer_name text,
  customer_city text,
  product       text,
  amount        numeric(12,2)
);
INSERT INTO orders_bad VALUES
 (1,'Cuong','Hanoi','Keyboard',100),
 (2,'Cuong','Hanoi','Mouse',50),
 (3,'Lan','Danang','Monitor',300);</code></pre>
<p>Thành phố của Cuong ("Hanoi") giờ được lưu hai lần. Khi anh ấy chuyển đi, bạn phải cập nhật <em>mọi</em> dòng — và cái ngày ai đó chỉ cập nhật một dòng là cái ngày dữ liệu của bạn bắt đầu nói dối:</p>
<pre><code class="language-sql">UPDATE orders_bad SET customer_city='Saigon' WHERE order_id=1;   <span class="tok-comment">-- quên đơn 2!</span>
SELECT * FROM orders_bad WHERE customer_name='Cuong' ORDER BY order_id;</code></pre>
<div class="out"> order_id | customer_name | customer_city | product  | amount
----------+---------------+---------------+----------+--------
        1 | Cuong         | Saigon        | Keyboard | 100.00
        2 | Cuong         | Hanoi         | Mouse    |  50.00
(2 rows)</div>
<p>Cùng một người giờ sống ở hai thành phố. Đây là một <strong>dị thường cập nhật (update anomaly)</strong>, và nó là hệ quả trực tiếp của việc lưu một sự thật (thành phố của Cuong) ở nhiều nơi. Cách sửa là <strong>chuẩn hoá</strong>: cho mỗi sự thật đúng một mái nhà. Sự thật về khách hàng vào một bảng <code>customer</code>; đơn hàng chỉ <em>tham chiếu</em> khách qua một khoá ngoại:</p>
<pre><code class="language-sql">CREATE TABLE customer (
  id   int PRIMARY KEY,
  name text NOT NULL,
  city text
);
CREATE TABLE orders (
  id          int PRIMARY KEY,
  customer_id int NOT NULL REFERENCES customer(id),
  product     text NOT NULL,
  amount      numeric(12,2) NOT NULL CHECK (amount &gt;= 0)
);
INSERT INTO customer VALUES (1,'Cuong','Hanoi'),(2,'Lan','Danang');
INSERT INTO orders VALUES (1,1,'Keyboard',100),(2,1,'Mouse',50),(3,2,'Monitor',300);

UPDATE customer SET city='Saigon' WHERE id=1;    <span class="tok-comment">-- một dòng, và xong</span>
SELECT o.id, c.name, c.city, o.product, o.amount
FROM orders o JOIN customer c ON c.id = o.customer_id
ORDER BY o.id;</code></pre>
<div class="out"> id | name  |  city  | product  | amount
----+-------+--------+----------+--------
  1 | Cuong | Saigon | Keyboard | 100.00
  2 | Cuong | Saigon | Mouse    |  50.00
  3 | Lan   | Danang | Monitor  | 300.00
(3 rows)</div>
<p>Giờ thành phố của Cuong sống ở đúng một dòng. Cập nhật nó một lần tự sửa <em>cả hai</em> đơn của anh ấy, và không thể nào anh ấy ở hai thành phố cùng lúc. Đó là toàn bộ phần thưởng của chuẩn hoá: <strong>lưu mỗi sự thật một lần, tham chiếu nó ở mọi nơi khác.</strong> Phép join (Chương 5) ráp lại bức tranh đầy đủ khi cần.</p>
<div class="callout ok">Luật thực dụng: nếu bạn thấy mình chép cùng một giá trị vào nhiều dòng, giá trị đó có lẽ thuộc về một bảng riêng của nó, được tham chiếu qua khoá ngoại. Đừng làm quá — một chút lặp lại là ổn cho báo cáo đọc-nhiều — nhưng "thành phố của một người lưu trên mọi đơn hàng" là dấu hiệu kinh điển cho thấy nên tách. Khi phân vân, hãy chuẩn hoá; phi-chuẩn hoá về sau chỉ khi có lý do đo đạc được.</div>
<div class="note-ct">Lược đồ của trang này được chuẩn hoá đúng theo cách này. Tiêu đề một khoá học sống một lần trên dòng khoá học; các bài học tham chiếu nó qua <code>course_id</code>. Tên một user sống một lần trên dòng user; mọi note, tin nhắn, và bình luận tham chiếu user qua id, không phải chép tên. Đó là lý do đổi tên chính bạn thì cập nhật khắp nơi cùng lúc — chỉ có đúng một bản để đổi.</div>
<h3>Lệnh ALTER nào KHOÁ bảng</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-lname">Tức thì (chỉ đụng metadata)</span><span class="lz-lnote">Thêm một cột nullable, thêm cột có giá trị mặc định là HẰNG (PG 11+), bỏ một cột, đổi tên. Tính bằng mili-giây bất kể bảng to cỡ nào.</span></div>
<div class="lz-layer"><span class="lz-lname">Viết lại TRỌN bảng</span><span class="lz-lnote">Đổi kiểu của một cột, thêm cột có mặc định không tất định. Trên mười triệu dòng, việc này giữ khoá độc quyền hàng PHÚT — một sự cố, không phải một cú migration.</span></div>
<div class="lz-layer"><span class="lz-lname">Quét nhưng không viết lại</span><span class="lz-lnote">Thêm <code>NOT NULL</code> hoặc một <code>CHECK</code>. Nhanh hơn, vẫn là khoá độc quyền. Hãy thêm ràng buộc dạng <code>NOT VALID</code> trước, rồi <code>VALIDATE</code> riêng — bước thứ hai lấy khoá NHẸ hơn.</span></div>
<div class="lz-layer"><span class="lz-lname">Hàng đợi khoá</span><span class="lz-lnote">Một lệnh <code>ALTER</code> đang CHỜ khoá sẽ chặn MỌI truy vấn đến sau nó. Một cú migration chậm đủ sức làm nghẽn cả những lượt đọc lẽ ra hoàn toàn ổn.</span></div>
</div>
<div class="pitfall"><p><strong>Bẫy — thử migration trên một bảng có một nghìn dòng.</strong> Mọi lệnh <code>ALTER</code> đều tức thì trên dữ liệu phát triển, nên kế hoạch trông an toàn và con số bạn đo được thì vô nghĩa. Cùng câu lệnh ấy trên bảng production lấy một cái khoá TỈ LỆ với kích thước bảng, và kiểu hỏng không phải là một cú deploy chậm — mà là MỌI request hết giờ trong lúc migration còn đang chờ. Trước khi đẩy một thay đổi lược đồ, hãy kiểm số dòng trên production, tra xem thao tác ấy có viết lại bảng không, và đặt <code>lock_timeout</code> để một cú migration bị chặn hỏng SỚM thay vì kéo cả trang web xuống theo.</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Thực hành: tái hiện dị thường cập nhật, rồi chuẩn hoá cho nó biến mất</span><span class="lc-sub">Track Code Lab làm bug "dữ liệu không khớp" và cách sửa nó thành cụ thể.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-rang-buoc-sql" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Bạn đã học phần này ở DBI202 — bài 5.3: Ràng buộc trong SQL Server &amp; ALTER TABLE</span><span class="lc-sub">Nếu bạn đã học môn DBI202 ở Academy thì phần này không còn lạ. Giống: sửa một bảng đã có dữ liệu bằng ALTER TABLE. Khác: DBI202 làm trên SQL Server, khoá này làm trên PostgreSQL. Ở bài này mình học thêm: lệnh ALTER nào khoá bảng và cách làm cho an toàn, thiết kế sao cho ít phải đổi. Chưa học DBI202 cũng không sao — bài này tự đủ từ đầu.</span></span>
  <span class="lc-cta">MỞ BÀI DBI202 →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-chuan-hoa-vi-du" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Bạn đã học phần này ở DBI202 — bài 4.4: Một bảng, chuẩn hoá 1NF → BCNF từng bước</span><span class="lc-sub">Nếu bạn đã học môn DBI202 ở Academy thì phần này không còn lạ. Giống: một sự thật chỉ nằm ở một chỗ. Khác: Academy chuẩn hoá chặt chẽ theo phụ thuộc hàm đến BCNF cho đề thi; Courses nhìn chuẩn hoá như một phần của việc thiết kế và đổi lược đồ. Ở bài này mình học thêm: chuẩn hoá đi cùng ALTER TABLE trên bảng đã có dữ liệu, và phần thưởng của chuẩn hoá là JOIN (bài 5.1). Chưa học DBI202 cũng không sao — bài này tự đủ từ đầu.</span></span>
  <span class="lc-cta">MỞ BÀI DBI202 →</span>
</a>
</div>
`,
    },

    /* ─────────────────────────── 3.5 Quiz ─────────────────────────── */
    {
      title: '3.5 — Chapter 3 quiz|||3.5 — Kiểm tra Chương 3',
      slug: 'postgresql-3-5-quiz',
      type: 'QUIZ',
      isFreePreview: true,
      description: 'Tám câu về khoá chính, khoá ngoại & ON DELETE, ràng buộc cột, cột sinh, ALTER TABLE và chuẩn hoá.',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Quiz</span>
<h2>Check what stuck</h2>
<p class="lead">Eight questions on keys, foreign keys, constraints and schema design. Answer from memory; the questions follow the lesson order.</p>
<div class="callout ok">Aim for 7/8. The two that matter most in real work: the three ON DELETE behaviours (3.2) and spotting an update anomaly (3.4). Those decide whether your data stays consistent as it grows.</div>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì</h2>
<p class="lead">Tám câu về khoá, khoá ngoại, ràng buộc và thiết kế lược đồ. Trả lời bằng trí nhớ; các câu theo thứ tự bài.</p>
<div class="callout ok">Hãy nhắm 7/8. Hai câu quan trọng nhất trong việc thật: ba hành vi ON DELETE (3.2) và nhận ra một dị thường cập nhật (3.4). Chúng quyết định dữ liệu của bạn có nhất quán khi lớn lên hay không.</div>
</div>
`,
      quiz: {
        timeLimitSeconds: 720,
        questions: [
          {
            question: 'A PRIMARY KEY guarantees a column is?|||PRIMARY KEY bảo đảm một cột thì?',
            options: [
              'Both `UNIQUE` and allowed to hold `NULL` values|||Vừa `UNIQUE` vừa cho phép chứa giá trị `NULL`',
              'Both `UNIQUE` and `NOT NULL` across every row|||Vừa `UNIQUE` vừa `NOT NULL` cho mọi dòng ghi',
              'Both `NOT NULL` and set via `DEFAULT` values|||Vừa `NOT NULL` vừa có sẵn giá trị `DEFAULT`',
              'Both `UNIQUE` and linked as a `FOREIGN KEY`|||Vừa `UNIQUE` vừa là một cột `FOREIGN KEY`',
            ],
            correctIndex: 1,
            explanation: 'A `PRIMARY KEY` enforces both `UNIQUE` (no duplicate values) and `NOT NULL` (every row must have a value), and PostgreSQL automatically creates a B-tree index on it for fast lookups. Allowing `NULL` is how a standalone `UNIQUE` constraint behaves, not a primary key. A primary key does not supply a `DEFAULT` value unless you also declare `IDENTITY` or `DEFAULT`, and it identifies rows in its own table rather than acting as a `FOREIGN KEY` to another table.|||`PRIMARY KEY` cưỡng chế đồng thời `UNIQUE` (không trùng giá trị) và `NOT NULL` (mọi dòng đều phải có giá trị), đồng thời PostgreSQL tự tạo một chỉ mục B-tree trên cột đó để tra cứu nhanh. Cho phép `NULL` là hành vi của ràng buộc `UNIQUE` đứng riêng, không phải khoá chính. Khoá chính không tự cấp giá trị `DEFAULT` nếu bạn không khai báo thêm `IDENTITY` hoặc `DEFAULT`, và nó nhận diện dòng trong chính bảng này chứ không phải `FOREIGN KEY` trỏ sang bảng khác.',
            points: 1,
          },
          {
            question: 'What is the recommended default choice for a table\'s primary key?|||Lựa chọn mặc định được khuyên cho khoá chính của một bảng là gì?',
            options: [
              'A natural `text` key like `email` with business meaning|||Khoá tự nhiên kiểu `text` như `email` của người dùng',
              'A surrogate `bigint` key using `IDENTITY` numbering|||Khoá thay thế kiểu `bigint` tự sinh bằng `IDENTITY`',
              'A manual `text` key typed as a random string by hand|||Khoá kiểu `text` gồm chuỗi ngẫu nhiên tự chọn bằng tay',
              'A frequently queried `text` column used in `WHERE`|||Cột kiểu `text` hay được truy vấn nhất ở `WHERE`',
            ],
            correctIndex: 1,
            explanation: 'A surrogate `bigint` `IDENTITY` key is compact, auto-generated, and carries no business meaning, so it stays stable while other attributes change. A natural key like `email` can change over time, forcing updates across every referencing foreign key (put `UNIQUE` on `email` instead). A hand-picked random string invites typos and duplicates, and a frequently queried column belongs in an index rather than a primary key since its values may repeat or change.|||Khoá thay thế `bigint` `IDENTITY` gọn nhẹ, do cơ sở dữ liệu tự phát và không mang nghĩa nghiệp vụ, nên giữ ổn định khi các cột khác thay đổi. Khoá tự nhiên như `email` có thể đổi về sau, buộc phải cập nhật mọi khoá ngoại trỏ vào nó (thay vào đó hãy đặt `UNIQUE` lên `email`). Chuỗi ngẫu nhiên nhập tay dễ sai sót và trùng lặp, còn cột hay được lọc trong `WHERE` nên đánh chỉ mục thay vì làm khoá chính vì giá trị có thể trùng hoặc đổi.',
            points: 1,
          },
          {
            question: 'A foreign key with no ON DELETE clause, when you delete a parent that still has children, will?|||Một khoá ngoại không có mệnh đề ON DELETE, khi bạn xoá một cha vẫn còn con, sẽ?',
            options: [
              'Cascade the `DELETE` and automatically remove child rows|||Thực hiện `DELETE` và tự động xoá những dòng con phụ thuộc',
              'Refuse the `DELETE` when child rows reference that row|||Từ chối `DELETE` và báo lỗi khi có dòng con đang trỏ tới',
              'Run the `DELETE` and clear each child foreign key|||Chạy `DELETE` và đặt trống cột khoá ngoại trên dòng con',
              'Run the `DELETE` and leave the child rows orphaned|||Chạy `DELETE` và âm thầm bỏ mặc các dòng con bị mồ côi',
            ],
            correctIndex: 1,
            explanation: 'Without an `ON DELETE` clause, PostgreSQL defaults to `NO ACTION` (behaving like `RESTRICT` in daily use), which refuses the `DELETE` with a foreign key error whenever child rows still reference that parent. Removing child rows requires `ON DELETE CASCADE`, and clearing the child foreign key to `NULL` requires `ON DELETE SET NULL`. Foreign keys exist specifically to prevent silent orphan rows, so the database will not allow them.|||Khi không có mệnh đề `ON DELETE`, PostgreSQL mặc định dùng `NO ACTION` (hằng ngày cư xử như `RESTRICT`), nên sẽ từ chối lệnh `DELETE` và báo lỗi khoá ngoại nếu vẫn còn dòng con trỏ tới cha. Muốn xoá kèm các dòng con phải khai báo `ON DELETE CASCADE`, còn muốn đặt cột khoá ngoại của con thành `NULL` phải dùng `ON DELETE SET NULL`. Khoá ngoại sinh ra để chặn dòng mồ côi, nên cơ sở dữ liệu không âm thầm bỏ mặc các dòng con.',
            points: 1,
          },
          {
            question: 'You want a note to survive its author being deleted, but lose the author link. Use?|||Bạn muốn một note sống sót khi tác giả bị xoá, nhưng mất liên kết tác giả. Dùng?',
            options: [
              'A foreign key defined with `ON DELETE CASCADE`|||Khoá ngoại dùng mệnh đề `ON DELETE CASCADE`',
              'A foreign key declared with `ON DELETE SET NULL`|||Khoá ngoại dùng mệnh đề `ON DELETE SET NULL`',
              'A foreign key defined with `ON DELETE RESTRICT`|||Khoá ngoại có mệnh đề `ON DELETE RESTRICT`',
              'A foreign key defined with `ON UPDATE SET NULL`|||Khoá ngoại có mệnh đề `ON UPDATE SET NULL`',
            ],
            correctIndex: 1,
            explanation: '`ON DELETE SET NULL` keeps the child note rows when the author is deleted and clears their foreign key column to `NULL`, provided that column allows `NULL` (no `NOT NULL` constraint). `ON DELETE CASCADE` would delete the notes along with the author, while `ON DELETE RESTRICT` would block deleting the author while notes still exist. `ON UPDATE SET NULL` reacts to updates on the parent key value, not to deleting the parent row.|||`ON DELETE SET NULL` giữ lại các dòng note khi tác giả bị xoá và đặt cột khoá ngoại của chúng thành `NULL`, với điều kiện cột đó cho phép `NULL` (không gắn `NOT NULL`). `ON DELETE CASCADE` sẽ xoá luôn các note cùng tác giả, còn `ON DELETE RESTRICT` sẽ chặn việc xoá tác giả khi vẫn còn note. `ON UPDATE SET NULL` xử lý khi khoá của dòng cha bị cập nhật giá trị, không xử lý việc xoá dòng cha.',
            points: 1,
          },
          {
            question: 'Which constraint stops price from ever being negative?|||Ràng buộc nào chặn price khỏi bao giờ âm?',
            options: [
              'A `NOT NULL` constraint on the `price` column|||Ràng buộc `NOT NULL` khai báo cho cột `price`',
              'A `CHECK (price >= 0)` constraint on `price`|||Ràng buộc `CHECK (price >= 0)` trên `price`',
              'A `UNIQUE (price)` constraint on the table|||Ràng buộc `UNIQUE (price)` đặt ở mức bảng',
              'A `DEFAULT 0` clause set on the `price` column|||Mệnh đề `DEFAULT 0` khai báo cho cột `price`',
            ],
            correctIndex: 1,
            explanation: '`CHECK (price >= 0)` rejects any insert or update where `price` is negative (combine it with `NOT NULL` if you also want to disallow `NULL`, since `CHECK` lets `NULL` pass). `NOT NULL` blocks missing values but still permits negative numbers. `UNIQUE (price)` stops duplicate prices across rows rather than enforcing a range, and `DEFAULT 0` fills in `0` when `price` is omitted on insert—it does not stop someone from inserting `-5`.|||`CHECK (price >= 0)` từ chối mọi lệnh chèn hoặc cập nhật có `price` âm (kết hợp thêm `NOT NULL` nếu muốn cấm cả `NULL`, vì `CHECK` cho qua giá trị `NULL`). `NOT NULL` chỉ chặn giá trị bị thiếu chứ vẫn cho phép số âm. `UNIQUE (price)` chặn các dòng trùng giá thay vì kiểm tra miền giá trị, còn `DEFAULT 0` chỉ điền `0` khi câu `INSERT` không truyền `price` chứ không ngăn người dùng chèn trực tiếp `-5`.',
            points: 1,
          },
          {
            question: 'A GENERATED ALWAYS AS (...) STORED column?|||Một cột GENERATED ALWAYS AS (...) STORED thì?',
            options: [
              'Requires you to pass a manual value during each insert|||Đòi hỏi người dùng phải truyền giá trị thủ công khi chèn',
              'Is computed by PostgreSQL and rejects direct writes|||Được cơ sở dữ liệu tính tự động và chặn ghi trực tiếp',
              'Recomputes its value when you run a separate refresh step|||Được tính lại mỗi khi bạn chạy một lệnh làm mới riêng biệt',
              'Stores a copy that can drift out of sync with its inputs|||Lưu bản sao giá trị và có thể lệch dần khỏi các cột đầu vào',
            ],
            correctIndex: 1,
            explanation: 'A `GENERATED ALWAYS AS (...) STORED` column is calculated automatically from its source columns on insert and update, and PostgreSQL rejects direct writes to it so the stored result stays accurate. You do not supply values manually on insert, nor do you run a separate refresh command. Because PostgreSQL recalculates the column whenever its input columns change, it cannot drift out of sync with them.|||Cột `GENERATED ALWAYS AS (...) STORED` được PostgreSQL tính tự động từ các cột đầu vào mỗi khi chèn hoặc cập nhật, và chặn mọi thao tác ghi trực tiếp để kết quả lưu lại đúng với công thức. Bạn không cần truyền giá trị thủ công khi chèn cũng không phải chạy lệnh làm mới riêng. Vì cơ sở dữ liệu tự tính lại ngay khi các cột đầu vào thay đổi, cột này không bị lệch khỏi dữ liệu gốc.',
            points: 1,
          },
          {
            question: 'Adding a NOT NULL column to a table that already has rows requires?|||Thêm một cột NOT NULL vào một bảng đã có dòng đòi hỏi?',
            options: [
              'No extra step because existing rows receive a blank `NULL`|||Không cần thêm bước nào vì dòng cũ tự nhận `NULL` tạm',
              'A `DEFAULT` value or backfilling existing rows first|||Một `DEFAULT` hoặc điền bù dữ liệu cho dòng cũ trước',
              'Running `DROP TABLE` and recreating the table from scratch|||Chạy `DROP TABLE` để xoá bảng và tạo lại toàn bộ từ đầu',
              'Dropping the `PRIMARY KEY` before altering that table|||Gỡ bỏ `PRIMARY KEY` đang có trước khi sửa cấu trúc bảng',
            ],
            correctIndex: 1,
            explanation: 'Existing rows would otherwise get `NULL` in the new column, violating `NOT NULL` immediately. Supplying a `DEFAULT` fills existing rows (instant for constant defaults since PostgreSQL 11), or you can add the column as nullable, backfill values, and then run `SET NOT NULL`. Running `ADD COLUMN ... NOT NULL` alone fails with a null-value error, and you do not need to drop the table or remove its `PRIMARY KEY`.|||Nếu không có giá trị cho các dòng đang tồn tại, chúng sẽ nhận `NULL` ở cột mới và lập tức vi phạm `NOT NULL`. Bạn cần khai báo `DEFAULT` để điền cho dòng cũ (tức thì với hằng số từ PostgreSQL 11), hoặc thêm cột cho phép `NULL`, điền bù dữ liệu rồi mới chạy `SET NOT NULL`. Chạy thẳng `ADD COLUMN ... NOT NULL` sẽ báo lỗi chứa giá trị null, và bạn không cần `DROP TABLE` hay gỡ `PRIMARY KEY`.',
            points: 1,
          },
          {
            question: 'Storing a customer\'s city on every order row, so one update can leave rows disagreeing, is called?|||Lưu thành phố của khách trên mọi dòng đơn hàng, khiến một lần cập nhật có thể để các dòng bất đồng, gọi là?',
            options: [
              'A table join mismatch across related records|||Phép join ghép lệch giữa các bản ghi liên quan',
              'An update anomaly from repeating the same fact|||Dị thường cập nhật do chép lặp cùng một sự thật',
              'A foreign key violation during a table update|||Vi phạm khoá ngoại khi cập nhật bảng liên kết',
              'A generated column drift from stale inputs|||Cột sinh bị lệch khi đầu vào có một thay đổi',
            ],
            correctIndex: 1,
            explanation: 'Duplicating a customer\'s city across order rows causes an update anomaly: updating one row leaves others showing the old city. The fix is normalization—store the city once in a `customer` table and reference it by foreign key, then use a join when reading. A join combines tables at query time rather than causing conflicting writes, a foreign key violation rejects invalid links instead of silently disagreeing, and generated columns automatically recompute from their inputs.|||Chép lặp thành phố của khách lên mọi dòng đơn hàng gây ra dị thường cập nhật: sửa một dòng sẽ khiến các dòng khác vẫn giữ thành phố cũ. Cách sửa là chuẩn hoá: lưu thành phố đúng một lần trong bảng `customer`, đơn hàng trỏ tới qua khoá ngoại, rồi dùng phép join khi đọc. Phép join chỉ ghép dữ liệu lúc truy vấn chứ không gây ghi lệch, vi phạm khoá ngoại từ chối liên kết sai chứ không tạo dữ liệu bất đồng, còn cột sinh tự tính lại khi đầu vào đổi.',
            points: 1,
          },
        ],
      },
    },
  ],
};
