export default {
  title: "19.7 — A database from the terminal: psql|||19.7 — Cơ sở dữ liệu từ terminal: psql",
  slug: "lnx-19-7-psql",
  type: 'LESSON',
  isFreePreview: true,
  description: "Kết nối PostgreSQL an toàn từ terminal bằng psql và ~/.pgpass, dùng các lệnh gạch chéo ngược, đọc dấu nhắc thiếu dấu chấm phẩy, thử sửa trong giao dịch và chế độ chỉ đọc, chạy psql trong script với biến an toàn và xuất CSV bằng \\copy.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 19 · Lesson 19.7 · Working in a real project</span>
<h2>Talk to PostgreSQL safely from the terminal with psql</h2>
<p class="lead">Graphical tools like DBeaver, pgAdmin, or Prisma Studio are pleasant on your laptop, but the moment you SSH into a VPS, inspect a Docker container, or write a deploy script, all you have is a blinking terminal cursor. This lesson teaches you to treat <code>psql</code> as a sharp, safe command-line tool: connect without leaking passwords, inspect any unfamiliar database with backslash commands, guard every check with read-only mode and transactions, pass variables safely inside scripts, and export clean CSVs straight to your machine.</p>

<h3>Why psql — and setting up your local gio_hang practice database</h3>
<p>Think of a GUI database viewer like driving a car into a warehouse with a big map on the dashboard: comfortable at home, useless when the only entrance on a production server is a narrow SSH doorway. <code>psql</code> is the keypad built right next to the warehouse door. It ships with every PostgreSQL installation and every official Postgres Docker image, works over slow SSH links without a mouse, and plugs straight into Bash pipelines and CI scripts.</p>

<div class="callout ok"><p>↪ For SQL syntax itself (<code>JOIN</code>, <code>GROUP BY</code>, indexes, transactions, schema design, and backups), use the dedicated <a href="/courses/postgresql">PostgreSQL course</a> — starting with <a href="/courses/postgresql/learn?lessonSlug=postgresql-0-3-cai-dat">Lesson 0.3 — Installing PostgreSQL &amp; meeting psql</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-4-4-update-delete">Lesson 4.4 — Safe UPDATE &amp; DELETE</a>, and <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-1-giao-dich">Lesson 11.1 — Transactions</a>. This lesson focuses strictly on <strong>using <code>psql</code> as a terminal tool</strong> inside a real project.</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Connect safely</span><span class="lz-d">Use <code>-h -p -U -d</code> or a URI plus <code>~/.pgpass</code> (mode <code>600</code>) — never put a password on the command line.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Explore fast</span><span class="lz-d">Use backslash commands (<code>&#92;l</code>, <code>&#92;c</code>, <code>&#92;dt</code>, <code>&#92;d</code>, <code>&#92;x</code>, <code>&#92;timing</code>) to map tables, keys, and query speed in seconds.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Guard every change</span><span class="lz-d">Start read-only (<code>default_transaction_read_only = on</code>), check with <code>SELECT</code> first, and rehearse writes inside <code>BEGIN; ... ROLLBACK;</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Script &amp; export</span><span class="lz-d">Automate cleanly with <code>psql -X -v ON_ERROR_STOP=1 -At</code>, <code>-f</code> with <code>:'var'</code>, and client-side CSV via <code>&#92;copy</code>.</span></div>
</div>

<p>The sample is still the shopping cart, now with a database behind it, in a folder of its own: <code>~/thu-linux/gio-hang-7</code>. On zsh, type <code>setopt interactivecomments</code> first. Then create a tiny SQL setup file in <code>~/thu-linux/gio-hang-7/sql/khoi-tao-gio-hang.sql</code> so every command in this lesson runs against the same two tables: <code>san_pham</code> (products) and <code>ma_giam_gia</code> (coupons). On Windows, run these commands inside Git Bash or WSL2 — see <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-3-windows-wsl2">Lesson 15.3 — Windows: WSL2, Git Bash, and CRLF</a>.</p>

<pre><code class="language-bash"><span class="tok-comment"># Create the sample SQL schema and seed data inside ~/thu-linux/gio-hang-7</span>
mkdir -p ~/thu-linux/gio-hang-7/sql
cd ~/thu-linux/gio-hang-7

cat &gt; sql/khoi-tao-gio-hang.sql &lt;&lt;'EOF'
CREATE TABLE san_pham (
  id         SERIAL PRIMARY KEY,
  sku        TEXT NOT NULL UNIQUE,
  ten        TEXT NOT NULL,
  danh_muc   TEXT NOT NULL,
  gia_vnd    INTEGER NOT NULL CHECK (gia_vnd &gt;= 0),
  ton_kho    INTEGER NOT NULL DEFAULT 0 CHECK (ton_kho &gt;= 0),
  mo_ta      TEXT NOT NULL DEFAULT ''
);

CREATE TABLE ma_giam_gia (
  ma         TEXT PRIMARY KEY,
  phan_tram  INTEGER NOT NULL CHECK (phan_tram BETWEEN 1 AND 90),
  het_han    DATE NOT NULL
);

INSERT INTO san_pham (sku, ten, danh_muc, gia_vnd, ton_kho, mo_ta) VALUES
  ('BP-CO-87',   'Ban phim co TKL, switch nau', 'ban-phim', 1290000, 14, '87 phim, keycap PBT double-shot, cong USB-C thao roi'),
  ('CH-KD-01',   'Chuot khong day nhe 58g', 'chuot',     690000, 22, 'Cam bien quang hoc 16000 DPI, pin sac dung 60 gio'),
  ('LOT-CH-XL',  'Lot chuot vai co lon XL', 'phu-kien',  180000, 45, 'Kich thuoc 900x400x4mm, vien may chong tua vai'),
  ('CAP-USBC-2', 'Cap USB-C boc du 2m',     'phu-kien',  150000, 60, 'Ho tro sac nhanh 100W va truyen du lieu'),
  ('MH-27-2K',   'Man hinh 27 inch QHD',    'man-hinh', 5490000,  6, 'Tam nen IPS 100Hz, chan de xoay doc cho lap trinh');

INSERT INTO ma_giam_gia (ma, phan_tram, het_han) VALUES
  ('GIAM10', 10, '2027-06-30'),
  ('SVFPTU', 15, '2027-12-31');
EOF</code></pre>

<p>To follow along on your own machine, pick whichever PostgreSQL setup you already have — local install or a throwaway Docker container:</p>

<pre><code class="language-bash"><span class="tok-comment"># Option A on macOS (PostgreSQL from Homebrew)</span>
createdb gio_hang

<span class="tok-comment"># Option A on Linux: once only, create a database role with the same name as you</span>
sudo -u postgres createuser --createdb "$USER"
createdb gio_hang

<span class="tok-comment"># Option B: temporary Docker PostgreSQL on port 5432 (disappears when stopped)</span>
docker run --rm --name pg-thu &#92;
  -e POSTGRES_USER=giohang_app &#92;
  -e POSTGRES_PASSWORD=matkhau_lab_khong_dung_that &#92;
  -e POSTGRES_DB=gio_hang &#92;
  -p 127.0.0.1:5432:5432 -d postgres:16</code></pre>
<p>Run only the part for your setup, not the whole block. The tables come later, with <code>&#92;i</code>.</p>
<p><strong>Quick note for Linux &amp; Docker users:</strong> on default Debian, Ubuntu, and Fedora installations, PostgreSQL uses <code>peer</code> authentication on the local Unix socket and has not yet created a role matching your Linux username — so plain <code>createdb gio_hang</code> fails immediately with <code>role "&lt;user&gt;" does not exist</code>. That is what <code>createuser</code> fixes: it adds a role with your name, and after that every command works without <code>sudo</code>. (Running everything as <code>sudo -u postgres psql</code> looks simpler, but the <code>postgres</code> account usually cannot read or write files in your home folder, so <code>-f</code> and <code>&#92;copy</code> would fail with <code>Permission denied</code>.) If you chose <strong>Option B (Docker)</strong>, the container already creates <code>gio_hang</code> for role <code>giohang_app</code> and has no local Unix socket on your host, so always connect over TCP with <code>-h 127.0.0.1 -U giohang_app</code>.</p>
<p><strong>Swap the connection flags as you go.</strong> The commands below talk to a small PostgreSQL 14.19 server started just for this lesson, so they say <code>-h 127.0.0.1 -p 21540 -U postgres</code>. Yours is different:</p>
<ul>
<li>Option A (Mac or Linux): delete those three flags and keep the rest, for example <code>psql -X -d gio_hang</code>.</li>
<li>Option B (Docker): use <code>-h 127.0.0.1 -p 5432 -U giohang_app</code> instead, and type the password when asked.</li>
</ul>
<p>The two <code>.pgpass</code> blocks need a role with a password, so only Option B can run them; with Option A, just read their output.</p>

<h3>Connecting cleanly: -h -p -U -d, connection URIs, and ~/.pgpass</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/linux-bash/learn?lessonSlug=lnx-8-3-bien-moi-truong-bi-mat">Lesson 8.3 — Environment variables in practice, and where secrets go</a>: any secret typed as a command-line argument is visible to every user on the machine through <code>ps aux</code>, stays behind in shell history, and environment variables inherit to child processes and show up in <code>/proc/&lt;PID&gt;/environ</code>. We will not repeat the full secret-storage ladder here; instead we apply it directly to how <code>psql</code> authenticates safely.</p></div>

<p>Every connection to PostgreSQL needs four coordinates — host, port, username, and database name — and you can pass them either as explicit short flags or as a single connection URI:</p>

<table>
<thead>
<tr><th>Flag</th><th>Stands for</th><th>Default if omitted</th><th>Example</th></tr>
</thead>
<tbody>
<tr><td><code>-h</code></td><td><code>--host</code></td><td>Local Unix socket (not TCP)</td><td><code>-h 127.0.0.1</code></td></tr>
<tr><td><code>-p</code></td><td><code>--port</code></td><td><code>5432</code></td><td><code>-p 5432</code></td></tr>
<tr><td><code>-U</code></td><td><code>--username</code></td><td>Your current OS username</td><td><code>-U giohang_app</code></td></tr>
<tr><td><code>-d</code></td><td><code>--dbname</code></td><td>Same as the username</td><td><code>-d gio_hang</code></td></tr>
<tr><td><code>-w</code></td><td><code>--no-password</code></td><td>Prompt interactively if needed</td><td>Fail immediately in scripts instead of hanging</td></tr>
<tr><td><code>-W</code></td><td><code>--password</code></td><td>Only prompt when server asks</td><td>Force a hidden password prompt before connecting</td></tr>
</tbody>
</table>

<p><strong>macOS vs Linux connection difference:</strong> on macOS with Homebrew PostgreSQL, the default database superuser usually matches your macOS username and accepts local socket connections without a password (so plain <code>psql postgres</code> works right away). On Debian, Ubuntu, and Fedora Linux, the default PostgreSQL package uses <code>peer</code> authentication on the local Unix socket — meaning the server checks your Linux OS user, so it lets you in when a role with your name exists. Adding <code>-h 127.0.0.1</code> switches to TCP, where Debian and Ubuntu ask for a database password. Fedora is often set to <code>ident</code> there and refuses the password until someone edits <code>pg_hba.conf</code>.</p>

<p><strong>Security angle — why you must NEVER put a password on the command line:</strong> typing <code>psql "postgresql://giohang_app:MySecret@127.0.0.1:5432/gio_hang"</code> looks convenient, but it fails three ways at once. First, your shell writes that exact line in plain text to <code>~/.zsh_history</code> or <code>~/.bash_history</code>. Second, while <code>psql</code> is running, any other account on a shared VPS can run <code>ps aux</code> and read the entire URI including the password. Third, passing <code>PGPASSWORD=...</code> in an exported shell variable leaks it to every child process you start in that terminal. Even for one-off commands, never embed a password in the URI.</p>

<p>The built-in PostgreSQL solution is <code>~/.pgpass</code> — a private password file that <code>libpq</code> (the underlying library used by <code>psql</code>, <code>pg_dump</code>, and many drivers) reads automatically. Each line has exactly five colon-separated fields:</p>

<pre><code class="language-text">hostname:port:database:username:password</code></pre>

<p>You can put <code>*</code> in any of the first four fields as a wildcard (for example <code>127.0.0.1:5432:*:giohang_app:secret</code>). PostgreSQL enforces a strict security rule: if <code>~/.pgpass</code> is readable by group or others (anything looser than <code>0600</code>), <code>psql</code> prints a warning and <strong>refuses to read it</strong>. Watch that real check in action (using <code>PGPASSFILE</code> pointing to a demo file so we never touch your real <code>~/.pgpass</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Create a demo .pgpass file with loose permissions (644)</span>
cat &gt; ./pgpass_thu &lt;&lt;EOF
127.0.0.1:21540:gio_hang:giohang_app:matkhau_lab_khong_dung_that
EOF
chmod 644 ./pgpass_thu
ls -l ./pgpass_thu | awk '{print $1, $NF}'

<span class="tok-comment"># -w tells psql never to prompt interactively — so it fails right away if pgpass is ignored</span>
PGPASSFILE="./pgpass_thu" psql -w -h 127.0.0.1 -p 21540 -U giohang_app -d gio_hang &#92;
  -c "SELECT current_user, current_database();"
echo "ma_thoat_quyen_644=$?"</code></pre>
<div class="out">-rw-r--r--@ ./pgpass_thu
WARNING: password file "./pgpass_thu" has group or world access; permissions should be u=rw (0600) or less
psql: error: connection to server at "127.0.0.1", port 21540 failed: fe_sendauth: no password supplied
ma_thoat_quyen_644=2</div>

<p>Read those three lines carefully: <code>psql</code> spotted <code>-rw-r--r--</code>, refused to trust the file, and exited with code <code>2</code> (connection failure). Now tighten permissions to <code>600</code> (owner read/write only) and connect both with flags and with a <strong>password-free URI</strong>:</p>

<pre><code class="language-bash"><span class="tok-comment"># 2. Tighten permissions to 600 and connect with -h -p -U -d</span>
chmod 600 ./pgpass_thu
ls -l ./pgpass_thu | awk '{print $1, $NF}'
PGPASSFILE="./pgpass_thu" psql -w -h 127.0.0.1 -p 21540 -U giohang_app -d gio_hang &#92;
  -c "SELECT current_user, current_database();"

<span class="tok-comment"># 3. Connect with a connection URI — notice NO password in the URI!</span>
PGPASSFILE="./pgpass_thu" psql -w "postgresql://giohang_app@127.0.0.1:21540/gio_hang" &#92;
  -c "SELECT current_user, current_database(), inet_server_port() AS port;"</code></pre>
<div class="out">-rw-------@ ./pgpass_thu
 current_user | current_database 
--------------+------------------
 giohang_app  | gio_hang
(1 row)

 current_user | current_database | port  
--------------+------------------+-------
 giohang_app  | gio_hang         | 21540
(1 row)</div>

<p>On your own machine, create the file with the right permissions before adding lines, and only if you do not have one yet: <code>[ -e ~/.pgpass ] || install -m 600 /dev/null ~/.pgpass</code>. Without that check, <code>install</code> would wipe an existing <code>~/.pgpass</code> and every password in it. And if you prefer typing a one-off password by hand for a sensitive database, simply omit it from the URI and let <code>psql</code> prompt you silently (with echo turned off) — nothing enters shell history or <code>ps aux</code>.</p>

<h3>Backslash meta-commands: exploring a database in seconds</h3>
<p>When you open an unfamiliar database, you should not have to memorize queries against <code>pg_catalog</code> or <code>information_schema</code>. <code>psql</code> gives you short <strong>backslash meta-commands</strong> (commands starting with <code>&#92;</code>). They are interpreted by <code>psql</code> itself — <em>not</em> sent verbatim as SQL — which is why they do <strong>not</strong> end with a semicolon <code>;</code>.</p>

<table>
<thead>
<tr><th>Command</th><th>What it does</th><th>When you reach for it</th></tr>
</thead>
<tbody>
<tr><td><code>&#92;l</code></td><td>List all databases on the server (<code>&#92;l+</code> adds disk sizes)</td><td>First minute after connecting: check which DB names exist.</td></tr>
<tr><td><code>&#92;c ten_db</code></td><td>Connect / switch to another database (optional second arg: user)</td><td>Jump from default <code>postgres</code> DB into <code>gio_hang</code> without quitting.</td></tr>
<tr><td><code>&#92;dt</code></td><td>Display tables in the current schema (<code>&#92;dt+</code> adds row size; <code>&#92;dt *.*</code> shows all schemas)</td><td>See every table in the project at a glance.</td></tr>
<tr><td><code>&#92;d ten_bang</code></td><td>Describe one table: columns, types, defaults, indexes, constraints (<code>&#92;d+</code> adds comments/size)</td><td>Verify whether a migration added the column, index, or <code>CHECK</code> rule you expected.</td></tr>
<tr><td><code>&#92;x</code></td><td>Toggle expanded (vertical) display (<code>&#92;x auto</code> switches automatically for wide rows)</td><td>When a table has 15 columns or long descriptions that wrap into unreadable soup.</td></tr>
<tr><td><code>&#92;timing</code></td><td>Toggle execution timer (prints <code>Time: ... ms</code> after every query)</td><td>Quickly feel whether a query takes 0.7 ms or 900 ms.</td></tr>
<tr><td><code>&#92;e</code></td><td>Open the current/last query buffer in <code>$EDITOR</code> (nano or vim — see <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-2-nano-vim">Lesson 19.2</a>)</td><td>Editing a multi-line SQL query cleanly instead of fighting arrow keys.</td></tr>
<tr><td><code>&#92;i tep.sql</code></td><td>Include and execute a local SQL file</td><td>Loading schema/seed scripts or running a saved report query.</td></tr>
<tr><td><code>&#92;conninfo</code></td><td>Print active database, user, host, and port</td><td>Sanity-check that you are on local/staging — not production!</td></tr>
<tr><td><code>&#92;?</code></td><td>Open the full cheat sheet of backslash commands (in <code>less</code> — press <code>/</code> to search, <code>q</code> to close)</td><td>When you forgot a letter (for SQL syntax help, use <code>&#92;h SELECT</code>).</td></tr>
<tr><td><code>&#92;q</code></td><td>Quit <code>psql</code> cleanly (same as <code>Ctrl+D</code>)</td><td>Leaving the session when finished.</td></tr>
</tbody>
</table>

<p>Let us run the core exploration commands live against our real <code>gio_hang</code> database. First, list all databases with <code>&#92;l</code>, then switch into <code>gio_hang</code> with <code>&#92;c</code>, load our SQL file with <code>&#92;i</code>, list tables with <code>&#92;dt</code>, and inspect <code>san_pham</code> with <code>&#92;d san_pham</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. List databases on the server</span>
psql -X -h 127.0.0.1 -p 21540 -U postgres -d postgres -c "&#92;l"</code></pre>
<div class="out">                             List of databases
   Name    |  Owner   | Encoding | Collate | Ctype |   Access privileges   
-----------+----------+----------+---------+-------+-----------------------
 gio_hang  | postgres | UTF8     | C       | C     | 
 postgres  | postgres | UTF8     | C       | C     | 
 template0 | postgres | UTF8     | C       | C     | =c/postgres          +
           |          |          |         |       | postgres=CTc/postgres
 template1 | postgres | UTF8     | C       | C     | =c/postgres          +
           |          |          |         |       | postgres=CTc/postgres
(4 rows)</div>

<pre><code class="language-bash"><span class="tok-comment"># 2. Switch to gio_hang (&#92;c), run seed file (&#92;i), list tables (&#92;dt), inspect san_pham (&#92;d)</span>
psql -X -h 127.0.0.1 -p 21540 -U postgres -d postgres -v ON_ERROR_STOP=1 &lt;&lt;'PSQL'
&#92;c gio_hang
&#92;i sql/khoi-tao-gio-hang.sql
&#92;dt
&#92;d san_pham
PSQL</code></pre>
<div class="out">You are now connected to database "gio_hang" as user "postgres".
CREATE TABLE
CREATE TABLE
INSERT 0 5
INSERT 0 2
            List of relations
 Schema |    Name     | Type  |  Owner   
--------+-------------+-------+----------
 public | ma_giam_gia | table | postgres
 public | san_pham    | table | postgres
(2 rows)

                             Table "public.san_pham"
  Column  |  Type   | Collation | Nullable |               Default                
----------+---------+-----------+----------+--------------------------------------
 id       | integer |           | not null | nextval('san_pham_id_seq'::regclass)
 sku      | text    |           | not null | 
 ten      | text    |           | not null | 
 danh_muc | text    |           | not null | 
 gia_vnd  | integer |           | not null | 
 ton_kho  | integer |           | not null | 0
 mo_ta    | text    |           | not null | ''::text
Indexes:
    "san_pham_pkey" PRIMARY KEY, btree (id)
    "san_pham_sku_key" UNIQUE CONSTRAINT, btree (sku)
Check constraints:
    "san_pham_gia_vnd_check" CHECK (gia_vnd &gt;= 0)
    "san_pham_ton_kho_check" CHECK (ton_kho &gt;= 0)</div>

<p>Read that <code>&#92;d san_pham</code> block from bottom to top as well as top to bottom: in half a second you know every column type, which columns forbid <code>NULL</code>, the auto-increment sequence behind <code>SERIAL</code>, both B-tree indexes (<code>san_pham_pkey</code> and <code>san_pham_sku_key</code>), and the two <code>CHECK</code> rules that reject negative prices or negative stock. No ORM file or GUI needed.</p>

<p>Now watch how <code>&#92;x</code> (expanded vertical display) makes a wide row with a long <code>mo_ta</code> description readable on a narrow terminal, and how <code>&#92;timing on</code> prints real elapsed time right below the result, followed by <code>&#92;conninfo</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># 3. Toggle vertical display (&#92;x) and timing (&#92;timing) on a wide row</span>
psql -X -h 127.0.0.1 -p 21540 -U postgres -d gio_hang -v ON_ERROR_STOP=1 &lt;&lt;'PSQL'
&#92;x
&#92;timing on
SELECT id, sku, ten, gia_vnd, ton_kho, mo_ta FROM san_pham WHERE sku = 'BP-CO-87';
&#92;x
&#92;timing off
PSQL

<span class="tok-comment"># 4. Confirm exactly where you are connected</span>
psql -X -h 127.0.0.1 -p 21540 -U postgres -d gio_hang -c "&#92;conninfo"</code></pre>
<div class="out">Expanded display is on.
Timing is on.
-[ RECORD 1 ]-------------------------------------------------
id      | 1
sku     | BP-CO-87
ten     | Ban phim co TKL, switch nau
gia_vnd | 1290000
ton_kho | 14
mo_ta   | 87 phim, keycap PBT double-shot, cong USB-C thao roi

Time: 0.649 ms
Expanded display is off.
Timing is off.
You are connected to database "gio_hang" as user "postgres" on host "127.0.0.1" at port "21540".</div>
<p><em>(Single run measured on the Mac this lesson was written on: macOS arm64, PostgreSQL 14.19 — exact milliseconds vary by machine and cache state.)</em></p>

<p><strong>How interactive <code>&#92;e</code> and <code>&#92;?</code> behave on screen:</strong> when you type <code>&#92;e</code> inside an interactive <code>psql</code> session, <code>psql</code> opens your last executed query in whatever editor is set in <code>$PSQL_EDITOR</code> or <code>$EDITOR</code> (for example <code>nano</code> or <code>vim</code> from <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-2-nano-vim">Lesson 19.2</a>). You edit the SQL freely across multiple lines, save and close the editor, and <code>psql</code> executes it automatically if it ends with <code>;</code> (if you change your mind and want to cancel, delete the contents before saving, or quit without saving). When you type <code>&#92;?</code>, <code>psql</code> opens its full built-in meta-command reference inside your pager (<code>less</code> from <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-1-du-an-la">Lesson 19.1</a>): press <code>/copy</code> + Enter to jump straight to <code>&#92;copy</code>, and press <code>q</code> to return to the prompt.</p>

<h3>Reading the psql prompt: when a missing ; flips =# into -#</h3>
<p>Every beginner hits this exact moment on their first day in <code>psql</code>: you type <code>SELECT * FROM san_pham</code>, press Enter, and... nothing comes back! You press Enter again — still nothing! You think the database froze.</p>
<p>Nothing froze. Because SQL statements can span dozens of lines, <code>psql</code> never sends a SQL statement to the server until it sees a terminating <strong>semicolon <code>;</code></strong> (or <code>&#92;g</code>). And <code>psql</code> tells you what it is waiting for by changing the two characters at the end of your prompt:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">gio_hang=#</span><span class="lz-v"><strong>Ready (superuser).</strong> The query buffer is empty and waiting for a brand-new command. (<code>#</code> means superuser; a regular non-superuser role sees <code>gio_hang=&gt;</code>.)</span></div>
<div class="lz-layer"><span class="lz-k">gio_hang-#</span><span class="lz-v"><strong>Waiting for <code>;</code>.</strong> The <code>=</code> turned into <code>-</code>! You already typed part of a SQL statement without a closing semicolon. Type <code>;</code> and press Enter to run it, or press <code>Ctrl+C</code> / type <code>&#92;r</code> (reset buffer) to cancel.</span></div>
<div class="lz-layer"><span class="lz-k">gio_hang'#</span><span class="lz-v"><strong>Unclosed single quote.</strong> You opened a string like <code>'BP-CO-87</code> and forgot the closing <code>'</code>. Even typing <code>;</code> will not run yet because the semicolon is still inside the string! Close the quote or hit <code>Ctrl+C</code>. (<code>&#92;r</code> does nothing here: it is still text inside the string.)</span></div>
<div class="lz-layer"><span class="lz-k">gio_hang(#</span><span class="lz-v"><strong>Unclosed parenthesis.</strong> You opened <code>(</code> and haven't closed <code>)</code> yet.</span></div>
<div class="lz-layer"><span class="lz-k">gio_hang=*#</span><span class="lz-v"><strong>Inside an open transaction</strong> (after <code>BEGIN;</code>). Every change is still uncommitted until you type <code>COMMIT;</code> or <code>ROLLBACK;</code>. If an error occurs inside the transaction, it flips to <code>gio_hang=!#</code> — nothing can run until you <code>ROLLBACK;</code>.</span></div>
</div>

<p>Once you learn to glance at that single character before <code>#</code> or <code>&gt;</code>, you will never feel "stuck in psql" again: <code>=</code> means fresh prompt, <code>-</code> means "add a semicolon or hit <code>Ctrl+C</code>", and <code>'</code> or <code>(</code> tells you which punctuation you forgot to close.</p>

<h3>Safe querying and editing: read-only first, SELECT before UPDATE, BEGIN…ROLLBACK</h3>
<p>Treating a live database casually is like working on live electrical wiring without flipping the breaker. Build three automatic habits in <code>psql</code> so a slip of the finger can never wipe a table:</p>

<h4>Habit 1 — Default to read-only whenever you only want to look</h4>
<p>Before running investigative queries on staging or production, flip on PostgreSQL's built-in safety latch: <code>SET default_transaction_read_only = on;</code>. Even better, set it right at connection time via <code>PGOPTIONS</code> so you cannot forget after connecting — you can even define a shell alias like <code>alias psql-ro="PGOPTIONS='-c default_transaction_read_only=on' psql"</code> in <code>~/.zshrc</code> or <code>~/.bashrc</code>. While read-only is active, <code>SELECT</code> runs normally, and any accidental <code>UPDATE</code>, <code>DELETE</code>, or <code>DROP</code> is blocked by the server itself. It is a guard against slips, not a permission: anyone in that session can switch it off with one <code>SET</code>. For people or AI agents who should never write, ask for a separate role that only has <code>SELECT</code>.</p>

<pre><code class="language-bash"><span class="tok-comment"># Open psql with read-only mode forced from the very first millisecond</span>
PGOPTIONS='-c default_transaction_read_only=on' &#92;
  psql -X -h 127.0.0.1 -p 21540 -U postgres -d gio_hang &lt;&lt;'PSQL'
SHOW default_transaction_read_only;
SELECT sku, gia_vnd FROM san_pham WHERE danh_muc = 'phu-kien' ORDER BY sku;
UPDATE san_pham SET gia_vnd = 0;
PSQL</code></pre>
<div class="out"> default_transaction_read_only 
-------------------------------
 on
(1 row)

    sku     | gia_vnd 
------------+---------
 CAP-USBC-2 |  150000
 LOT-CH-XL  |  180000
(2 rows)

ERROR:  cannot execute UPDATE in a read-only transaction</div>

<p>Look at that final line: <code>ERROR: cannot execute UPDATE in a read-only transaction</code>. Even an <code>UPDATE</code> missing a <code>WHERE</code> clause bounces off harmlessly. (Inside an existing session, typing <code>SET default_transaction_read_only = on;</code> activates the exact same protection for every statement that follows.)</p>

<h4>Habit 2 &amp; 3 — SELECT with the same WHERE first, then dry-run inside BEGIN; … ROLLBACK;</h4>
<p>When you genuinely need to modify data (say discounting every accessory in <code>danh_muc = 'phu-kien'</code> by 30,000 VND), never write <code>UPDATE</code> or <code>DELETE</code> cold. Follow a strict three-step rehearsal:</p>
<ol>
<li>Run a <code>SELECT</code> with the <strong>exact same <code>WHERE</code> clause</strong> to confirm which rows — and how many rows — match.</li>
<li>Wrap your <code>UPDATE</code> or <code>DELETE</code> inside <code>BEGIN; ... RETURNING ...; ROLLBACK;</code>. Check the affected row count (<code>UPDATE 2</code>, not <code>UPDATE 5</code> or <code>UPDATE 50000</code>!) and inspect the new values printed by <code>RETURNING</code>. Because you ended with <code>ROLLBACK;</code>, nothing actually changed on disk.</li>
<li>Only after the dry-run matches your expectation 100%, run <code>BEGIN; ... COMMIT;</code> and immediately close the transaction.</li>
</ol>

<pre><code class="language-bash"><span class="tok-comment"># Step 1: SELECT with the exact WHERE condition first</span>
psql -X -h 127.0.0.1 -p 21540 -U postgres -d gio_hang -v ON_ERROR_STOP=1 &lt;&lt;'PSQL'
SELECT sku, ten, gia_vnd FROM san_pham WHERE danh_muc = 'phu-kien' ORDER BY sku;
PSQL

<span class="tok-comment"># Step 2: Dry-run inside BEGIN ... ROLLBACK with RETURNING, then confirm data is untouched</span>
psql -X -h 127.0.0.1 -p 21540 -U postgres -d gio_hang -v ON_ERROR_STOP=1 &lt;&lt;'PSQL'
BEGIN;
UPDATE san_pham
   SET gia_vnd = gia_vnd - 30000
 WHERE danh_muc = 'phu-kien'
 RETURNING sku, gia_vnd AS gia_sau_giam;
ROLLBACK;
SELECT sku, gia_vnd AS gia_hien_tai FROM san_pham WHERE danh_muc = 'phu-kien' ORDER BY sku;
PSQL

<span class="tok-comment"># Step 3: Row count is verified (UPDATE 2) -> run for real and COMMIT immediately</span>
psql -X -h 127.0.0.1 -p 21540 -U postgres -d gio_hang -v ON_ERROR_STOP=1 &lt;&lt;'PSQL'
BEGIN;
UPDATE san_pham
   SET gia_vnd = gia_vnd - 30000
 WHERE danh_muc = 'phu-kien'
 RETURNING sku, gia_vnd AS gia_moi;
COMMIT;
SELECT sku, gia_vnd AS gia_sau_commit FROM san_pham WHERE danh_muc = 'phu-kien' ORDER BY sku;
PSQL</code></pre>
<div class="out">    sku     |           ten           | gia_vnd 
------------+-------------------------+---------
 CAP-USBC-2 | Cap USB-C boc du 2m     |  150000
 LOT-CH-XL  | Lot chuot vai co lon XL |  180000
(2 rows)

BEGIN
    sku     | gia_sau_giam 
------------+--------------
 LOT-CH-XL  |       150000
 CAP-USBC-2 |       120000
(2 rows)

UPDATE 2
ROLLBACK
    sku     | gia_hien_tai 
------------+--------------
 CAP-USBC-2 |       150000
 LOT-CH-XL  |       180000
(2 rows)

BEGIN
    sku     | gia_moi 
------------+---------
 LOT-CH-XL  |  150000
 CAP-USBC-2 |  120000
(2 rows)

UPDATE 2
COMMIT
    sku     | gia_sau_commit 
------------+----------------
 CAP-USBC-2 |         120000
 LOT-CH-XL  |         150000
(2 rows)</div>

<p><strong>What if you open <code>BEGIN;</code> and then walk away for coffee?</strong> Do <em>not</em> leave an interactive transaction open on a shared database! An uncommitted <code>UPDATE</code> holds row locks that freeze any application request touching those rows, and even a read-only open transaction stays <code>idle in transaction</code> and blocks PostgreSQL's <code>VACUUM</code> cleanup across the database (see <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-7-4-khoa">Debugging Methodically — Lesson 7.4: Locks, deadlocks, and "idle in transaction"</a>). Type <code>ROLLBACK;</code> or <code>COMMIT;</code> within seconds, not minutes.</p>

<h3>Using psql inside scripts: -X, ON_ERROR_STOP=1, -At, -f, and safe :'var'</h3>
<p>Interactive <code>psql</code> prints pretty ASCII tables for human eyes and ignores errors so you can keep typing. Inside a Bash script, CI pipeline, or cron job, both of those defaults are dangerous: ASCII borders break shell variables, and ignoring SQL errors lets a deploy script report success after a broken migration!</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>-X</code> (<code>--no-psqlrc</code>)</div><div class="lz-nsub">Ignores <code>~/.psqlrc</code> so personal settings like <code>&#92;timing on</code> or <code>&#92;x on</code> never pollute script output.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>-v ON_ERROR_STOP=1</code></div><div class="lz-nsub">Stops on the very first SQL error and returns exit code <code>3</code> instead of continuing silently and exiting <code>0</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>-A -t</code> (<code>-At</code>)</div><div class="lz-nsub"><code>-A</code> (<code>--no-align</code>) removes borders/padding; <code>-t</code> (<code>--tuples-only</code>) drops column headers and <code>(N rows)</code> footer so stdout is pure data.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>-f tep.sql</code> + <code>-v bien=...</code> + <code>:'bien'</code></div><div class="lz-nsub">Passes shell values into SQL safely with single-quote escaping (<code>:'bien'</code>) — never concatenate shell variables into SQL strings!</div></div></div>
</div>

<p>Let us prove all four behaviors live against PostgreSQL 14.19. First, watch what happens when a developer has <code>&#92;timing on</code> in their personal <code>.psqlrc</code> and runs a script without <code>-X</code> versus with <code>-X -v ON_ERROR_STOP=1 -At -c</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Simulate a personal ~/.psqlrc that turns on &#92;timing</span>
cat &gt; ./psqlrc_ca_nhan &lt;&lt;'RC'
&#92;timing on
RC

<span class="tok-comment"># WITHOUT -X: personal .psqlrc injects "Timing is on." and "Time: ... ms" into stdout!</span>
PSQLRC="./psqlrc_ca_nhan" psql -h 127.0.0.1 -p 21540 -U postgres -d gio_hang &#92;
  -At -c "SELECT count(*) FROM san_pham;"

<span class="tok-comment"># WITH -X -v ON_ERROR_STOP=1 -At -c: clean scalar value ready for a bash variable</span>
so_sp=$(PSQLRC="./psqlrc_ca_nhan" psql -X -v ON_ERROR_STOP=1 -At &#92;
  -h 127.0.0.1 -p 21540 -U postgres -d gio_hang &#92;
  -c "SELECT count(*) FROM san_pham;")
echo "so_sp=$so_sp"</code></pre>
<div class="out">Timing is on.
5
Time: 0.723 ms
so_sp=5</div>
<p><em>(Single run measured on the Mac this lesson was written on: macOS arm64, PostgreSQL 14.19 — exact timing varies.)</em></p>

<p>Next, watch the <code>ON_ERROR_STOP=1</code> difference on a 2-statement file <code>co-loi.sql</code> where line 1 queries a table that does not exist:</p>

<pre><code class="language-bash">cat &gt; ./co-loi.sql &lt;&lt;'SQL'
SELECT * FROM bang_khong_ton_tai;
SELECT 'lenh_sau_van_chay' AS ket_qua;
SQL

<span class="tok-comment"># Default psql: prints the error, STILL executes line 2, and exits with 0!</span>
psql -X -h 127.0.0.1 -p 21540 -U postgres -d gio_hang -f ./co-loi.sql
echo "ma_thoat_mac_dinh=$?"

<span class="tok-comment"># With -v ON_ERROR_STOP=1: halts on line 1, skips line 2, and exits with 3</span>
psql -X -v ON_ERROR_STOP=1 -h 127.0.0.1 -p 21540 -U postgres -d gio_hang -f ./co-loi.sql
echo "ma_thoat_co_ON_ERROR_STOP=$?"</code></pre>
<div class="out">psql:./co-loi.sql:1: ERROR:  relation "bang_khong_ton_tai" does not exist
LINE 1: SELECT * FROM bang_khong_ton_tai;
                      ^
      ket_qua      
-------------------
 lenh_sau_van_chay
(1 row)

ma_thoat_mac_dinh=0
psql:./co-loi.sql:1: ERROR:  relation "bang_khong_ton_tai" does not exist
LINE 1: SELECT * FROM bang_khong_ton_tai;
                      ^
ma_thoat_co_ON_ERROR_STOP=3</div>

<p>Look at <code>ma_thoat_mac_dinh=0</code> — that is why omitting <code>-v ON_ERROR_STOP=1</code> in a deploy script causes silent disasters even when <code>set -e</code> is enabled in Bash! With <code>-v ON_ERROR_STOP=1</code>, <code>psql</code> immediately aborts and returns exit code <code>3</code> so <code>set -e</code> or <code>&amp;&amp;</code> stops the pipeline right there.</p>

<p>Now comes a crucial <code>psql</code> rule that trips up even experienced engineers: <strong>the <code>-c</code> flag does NOT expand <code>psql</code> variables (<code>:bien</code> / <code>:'bien'</code>)</strong>. Whenever you pass variables via <code>-v bien=gia_tri</code>, you must feed the SQL via <code>-f tep.sql</code> or standard input (heredoc <code>&lt;&lt;'SQL'</code>). And inside the SQL file, choose the quoting syntax carefully:</p>

<table>
<thead>
<tr><th>Syntax in SQL</th><th>How psql substitutes it</th><th>When to use</th></tr>
</thead>
<tbody>
<tr><td><code>:'bien'</code></td><td>Escapes single quotes and wraps in <code>'...'</code> (SQL string literal)</td><td><strong>Default choice for every data value</strong> (SKU, email, status, date) — blocks SQL injection.</td></tr>
<tr><td><code>:"ten_bang"</code></td><td>Escapes double quotes and wraps in <code>"..."</code> (SQL identifier)</td><td>Dynamic table or column names.</td></tr>
<tr><td><code>:bien</code></td><td>Raw, unescaped text paste</td><td><strong>Avoid for untrusted input</strong> — only for hardcoded SQL keywords/numbers you control completely.</td></tr>
</tbody>
</table>

<p><strong>Security / hacker angle — blocking SQL injection in shell scripts:</strong> suppose an admin script runs <code>psql -c "SELECT * FROM san_pham WHERE sku = '$1';"</code> (raw Bash interpolation) or uses unquoted <code>:sku</code>. If an attacker or a dirty CSV row supplies <code>' OR '1'='1</code> (or <code>'; DROP TABLE san_pham; --</code>), your script executes their injected SQL with full database privileges! Now watch <code>-c</code> failing to expand <code>:'sku'</code>, followed by <code>-f tim-san-pham.sql</code> working cleanly for a real SKU and safely neutralizing an injection payload:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Proof: -c does NOT expand :'sku' (PostgreSQL receives literal :'sku' and rejects it)</span>
psql -X -v ON_ERROR_STOP=1 -v sku='BP-CO-87' &#92;
  -h 127.0.0.1 -p 21540 -U postgres -d gio_hang &#92;
  -c "SELECT sku, gia_vnd FROM san_pham WHERE sku = :'sku';"
echo "ma_thoat_dung_c_voi_bien=$?"

<span class="tok-comment"># 2. Put the parameterized SQL in a file (-f) using :'sku'</span>
cat &gt; ./tim-san-pham.sql &lt;&lt;'SQL'
SELECT sku, ten, gia_vnd, ton_kho
  FROM san_pham
 WHERE sku = :'sku';
SQL

<span class="tok-comment"># -F $'&#92;t' separates columns with tabs for easy shell parsing</span>
psql -X -v ON_ERROR_STOP=1 -At -F $'&#92;t' -v sku='BP-CO-87' &#92;
  -h 127.0.0.1 -p 21540 -U postgres -d gio_hang -f ./tim-san-pham.sql

<span class="tok-comment"># 3. Attack test: pass SQL injection payload into -v sku — :'sku' treats it as plain text!</span>
nhap_la="' OR '1'='1"
ket_qua_an_toan=$(psql -X -v ON_ERROR_STOP=1 -At -v sku="$nhap_la" &#92;
  -h 127.0.0.1 -p 21540 -U postgres -d gio_hang -f ./tim-san-pham.sql)
echo "so_dong_tra_ve_khi_tiem_sql=$(printf '%s' "$ket_qua_an_toan" | grep -c . || true)"</code></pre>
<div class="out">ERROR:  syntax error at or near ":"
LINE 1: SELECT sku, gia_vnd FROM san_pham WHERE sku = :'sku';
                                                      ^
ma_thoat_dung_c_voi_bien=1
BP-CO-87	Ban phim co TKL, switch nau	1290000	14
so_dong_tra_ve_khi_tiem_sql=0</div>

<p>With <code>:'sku'</code>, PostgreSQL looked for a product whose literal SKU is the string <code>' OR '1'='1</code>, found <code>0</code> rows, and never executed a single injected clause.</p>

<h3>Exporting and importing CSV cleanly with &#92;copy</h3>
<p>Every backend developer eventually gets a message: "Can you export the current inventory table to a CSV for the business team?" Newcomers often try two broken shortcuts: either <code>psql -At -F ','</code> (which breaks the moment a product name contains a comma!) or the SQL command <code>COPY (...) TO '/tmp/out.csv'</code> (which tries to write on the <strong>database server's</strong> disk as the <code>postgres</code> OS user and usually fails with <code>permission denied</code> — or saves the file on the remote VPS instead of your laptop!).</p>

<p>The right tool is the <code>psql</code> meta-command <strong><code>&#92;copy</code></strong> (lowercase, with a leading backslash). <code>&#92;copy</code> streams rows over your network connection and writes the CSV file directly on <strong>your local client machine</strong> using your normal user permissions, and automatically escapes commas and quotes according to the CSV standard (RFC 4180). Watch <code>&#92;copy</code> export our <code>san_pham</code> table — where <code>BP-CO-87</code> has a comma in its name (<code>Ban phim co TKL, switch nau</code>) and the two accessories reflect the 30,000 VND discount committed earlier (<code>120000</code> and <code>150000</code>) — stream CSV to <code>STDOUT</code>, and import two new rows back from a CSV file:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Export query results to a local CSV file with header row</span>
psql -X -v ON_ERROR_STOP=1 -h 127.0.0.1 -p 21540 -U postgres -d gio_hang &#92;
  -c "&#92;copy (SELECT sku, ten, danh_muc, gia_vnd, ton_kho FROM san_pham ORDER BY sku) TO 'bao-cao-ton-kho.csv' WITH (FORMAT csv, HEADER true)"

cat bao-cao-ton-kho.csv

<span class="tok-comment"># 2. Stream CSV directly to STDOUT (easy to pipe into head, wc, awk, or gzip)</span>
psql -X -v ON_ERROR_STOP=1 -h 127.0.0.1 -p 21540 -U postgres -d gio_hang &#92;
  -c "&#92;copy (SELECT sku, gia_vnd, ton_kho FROM san_pham WHERE ton_kho &lt; 20 ORDER BY ton_kho) TO STDOUT WITH (FORMAT csv, HEADER true)"</code></pre>
<div class="out">COPY 5
sku,ten,danh_muc,gia_vnd,ton_kho
BP-CO-87,"Ban phim co TKL, switch nau",ban-phim,1290000,14
CAP-USBC-2,Cap USB-C boc du 2m,phu-kien,120000,60
CH-KD-01,Chuot khong day nhe 58g,chuot,690000,22
LOT-CH-XL,Lot chuot vai co lon XL,phu-kien,150000,45
MH-27-2K,Man hinh 27 inch QHD,man-hinh,5490000,6
sku,gia_vnd,ton_kho
MH-27-2K,5490000,6
BP-CO-87,1290000,14</div>

<p>Notice line 2 of the CSV: <code>BP-CO-87,"Ban phim co TKL, switch nau",ban-phim,1290000,14</code>. Because the product name contained a comma, <code>&#92;copy</code> automatically wrapped it in double quotes so spreadsheets keep all five columns aligned. Importing a CSV back into a table works the same way with <code>FROM</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># 3. Import a local CSV file into san_pham using &#92;copy ... FROM</span>
cat &gt; nhap-them.csv &lt;&lt;'CSV'
sku,ten,danh_muc,gia_vnd,ton_kho
HUB-USBC-7,"Hub USB-C 7 cong, co HDMI",phu-kien,450000,18
GIA-DO-LT,"Gia do laptop nhom gap gon",phu-kien,290000,30
CSV

psql -X -v ON_ERROR_STOP=1 -h 127.0.0.1 -p 21540 -U postgres -d gio_hang &lt;&lt;'PSQL'
&#92;copy san_pham (sku, ten, danh_muc, gia_vnd, ton_kho) FROM 'nhap-them.csv' WITH (FORMAT csv, HEADER true)
SELECT sku, ten, gia_vnd, ton_kho FROM san_pham WHERE sku IN ('HUB-USBC-7', 'GIA-DO-LT') ORDER BY sku;
PSQL</code></pre>
<div class="out">COPY 2
    sku     |            ten             | gia_vnd | ton_kho 
------------+----------------------------+---------+---------
 GIA-DO-LT  | Gia do laptop nhom gap gon |  290000 |      30
 HUB-USBC-7 | Hub USB-C 7 cong, co HDMI  |  450000 |      18
(2 rows)</div>

<p>Note one syntax quirk of <code>&#92;copy</code>: because it is a backslash meta-command, the entire <code>&#92;copy ...</code> command must stay on <strong>one single line</strong> (no line breaks inside the SQL query inside parentheses) and takes no trailing semicolon. And remember: <code>&#92;copy</code> is for exchanging table data as CSV — for full database backups including schemas, indexes, and constraints, use <code>pg_dump</code> (see <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-1-pg-dump">PostgreSQL — Lesson 15.1: Logical backups with pg_dump</a>).</p>

<h3>Two traps that catch people off guard in psql</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — Running <code>psql -f</code> in a script without <code>-v ON_ERROR_STOP=1</code> (or putting <code>:var</code> inside <code>-c</code>).</strong> By default, <code>psql -f migrate.sql</code> treats a failed SQL statement like an interactive typo: it prints an error, keeps running the rest of the file, and exits with <code>0</code>. Your CI or deploy script sees exit code <code>0</code> and ships broken code on top of a half-migrated database. Always combine <code>psql -X -v ON_ERROR_STOP=1</code> in every script, and remember that <code>-c</code> ignores <code>:var</code> substitution — pass variables only to <code>-f</code> or standard input, wrapped as <code>:'var'</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Opening a live database with write permissions on, or forgetting an open <code>BEGIN;</code>.</strong> Typing <code>DELETE FROM san_pham;</code> without a <code>WHERE</code> clause — or forgetting you were connected to production instead of staging — happens in half a second. Start every inspection session with <code>PGOPTIONS='-c default_transaction_read_only=on'</code> (or <code>SET default_transaction_read_only = on;</code>) and check <code>&#92;conninfo</code>. When you do open <code>BEGIN;</code> to rehearse a change, finish with <code>ROLLBACK;</code> or <code>COMMIT;</code> immediately — leaving a terminal sitting at <code>=*#</code> holds locks and blocks <code>VACUUM</code>.</p></div>

<h3>Quick reference: want to do X &rarr; type Y</h3>
<table>
<thead>
<tr><th>What you want to do...</th><th>Command to type</th></tr>
</thead>
<tbody>
<tr><td>Connect with host, port, user, and database</td><td><code>psql -h 127.0.0.1 -p 5432 -U giohang_app -d gio_hang</code></td></tr>
<tr><td>Connect with a URI (password read from <code>~/.pgpass</code>)</td><td><code>psql "postgresql://giohang_app@127.0.0.1:5432/gio_hang"</code></td></tr>
<tr><td>Lock down <code>~/.pgpass</code> so <code>psql</code> accepts it</td><td><code>chmod 600 ~/.pgpass</code> (line format: <code>host:port:db:user:pass</code>)</td></tr>
<tr><td>Connect in read-only safety mode from the start</td><td><code>PGOPTIONS='-c default_transaction_read_only=on' psql -d gio_hang</code></td></tr>
<tr><td>Turn on read-only mode inside an open session</td><td><code>SET default_transaction_read_only = on;</code></td></tr>
<tr><td>List databases / switch DB / list tables / inspect a table</td><td><code>&#92;l</code> · <code>&#92;c gio_hang</code> · <code>&#92;dt</code> · <code>&#92;d san_pham</code></td></tr>
<tr><td>Toggle vertical view / query timer / edit in <code>$EDITOR</code></td><td><code>&#92;x</code> · <code>&#92;timing</code> · <code>&#92;e</code></td></tr>
<tr><td>Run a local SQL file / open help / quit</td><td><code>&#92;i tep.sql</code> · <code>&#92;?</code> · <code>&#92;q</code></td></tr>
<tr><td>Escape a stuck <code>-#</code> or <code>'#</code> prompt without running</td><td>Press <code>Ctrl+C</code></td></tr>
<tr><td>Rehearse an <code>UPDATE</code>/<code>DELETE</code> safely before committing</td><td><code>SELECT</code> same <code>WHERE</code> first &rarr; <code>BEGIN; UPDATE ... RETURNING ...; ROLLBACK;</code></td></tr>
<tr><td>Get one clean scalar value inside a Bash script</td><td><code>psql -X -v ON_ERROR_STOP=1 -At -c "SELECT count(*) FROM san_pham;"</code></td></tr>
<tr><td>Pass a shell value safely into a SQL script file</td><td><code>psql -X -v ON_ERROR_STOP=1 -v sku="$val" -f query.sql</code> (use <code>:'sku'</code> inside SQL)</td></tr>
<tr><td>Export query results to a local CSV file with headers</td><td><code>&#92;copy (SELECT ...) TO 'out.csv' WITH (FORMAT csv, HEADER true)</code></td></tr>
</tbody>
</table>

<h3>How it works at a company</h3>
<p>On a real engineering team — whether during an OJT internship at FPT Software or operating a Node.js/Spring Boot backend in production — you rarely have direct public port 5432 open to your laptop. Instead, you SSH to a bastion/VPS or run <code>docker compose exec postgres psql -U app -d app</code> right on the server (keeping TTY allocated so interactive line editing, arrow history, and the <code>less</code> pager for <code>&#92;?</code> work properly; only add <code>-T</code> to disable TTY when running non-interactive scripts or piping over SSH), where <code>psql</code> is your only database window. Experienced engineers keep a read-only alias for inspecting bugs, always verify <code>&#92;conninfo</code> before running anything, export ad-hoc CSVs for QA or product managers via <code>&#92;copy ... TO STDOUT</code> piped over SSH, and never merge a shell script calling <code>psql</code> unless it includes <code>-X -v ON_ERROR_STOP=1</code> and <code>:'var'</code> quoting.</p>

<div class="note-ct">
<p><strong>Real incidents on cuongthai.com:</strong> on <strong>03/07/2026</strong>, two automatic deploy workflows triggered on push to <code>main</code> raced each other, leaving the feed returning HTTP 500 because the database schema lagged behind the newly deployed backend image. In a situation like that, connecting via read-only <code>psql</code> and running <code>&#92;dt</code> and <code>&#92;d ten_bang</code> shows within ten seconds whether the expected table or column from a Prisma migration actually exists (see <a href="/courses/postgresql/learn?lessonSlug=postgresql-16-1-prisma-migration">PostgreSQL — Lesson 16.1: Prisma and migrations from the database side</a>). And the <strong>10/10/2026</strong> incident — where local dev/test ran against real production credentials and left 98 test files on the production bucket plus sent real emails — carries the exact same lesson for databases: check <code>&#92;conninfo</code> and keep <code>default_transaction_read_only = on</code> whenever you inspect anything beyond your own laptop.</p>
</div>

<h3>AI agents run this exact same loop</h3>
<p>When a terminal AI agent like CuongMini CLI or Claude Code debugs a backend issue or checks whether a migration landed, it should use the non-interactive flags you just learned: <code>psql -X -v ON_ERROR_STOP=1 -At</code> to pull clean counts or schema definitions via <code>&#92;d</code> without ASCII borders wasting tokens. Good agent workflows also enforce read-only inspection first and dry-run data fixes inside <code>BEGIN; ... ROLLBACK;</code> before ever asking you to approve a write. Because you now know every flag and prompt rule, you can immediately spot and block an unsafe agent command — such as raw shell string interpolation instead of <code>:'var'</code>, a missing <code>ON_ERROR_STOP=1</code>, or a write query run without a transaction.</p>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>OJT / Fresher — "Why shouldn't you run <code>psql postgresql://user:secret@host:5432/db</code> on a shared Linux server, and what should you use instead?"</strong><br>
<em>Sample answer:</em> Command-line arguments are readable by every local user via <code>ps aux</code> and are saved in plain text in shell history (<code>~/.bash_history</code> / <code>~/.zsh_history</code>). Instead, omit the password from the URI and store it in <code>~/.pgpass</code> with strict <code>chmod 600</code> permissions (format <code>host:port:db:user:pass</code>), or let <code>psql</code> prompt interactively.<br>
<em>Follow-up:</em> What happens if <code>~/.pgpass</code> accidentally has permissions <code>644</code>? (<code>psql</code> prints a warning about group/world access and refuses to read the file, failing authentication when non-interactive.)</li>
<li><strong>Junior — "Your CI script runs <code>psql -f seed.sql &amp;&amp; npm test</code>. Line 1 of <code>seed.sql</code> threw a PostgreSQL error, yet <code>npm test</code> still ran. Why, and how do you fix it?"</strong><br>
<em>Sample answer:</em> By default, <code>psql</code> prints SQL errors, keeps executing remaining statements in <code>-f</code>, and returns exit code <code>0</code>. Add <code>-v ON_ERROR_STOP=1</code> so <code>psql</code> aborts immediately on the first error with exit code <code>3</code>, and add <code>-X</code> so any local <code>~/.psqlrc</code> cannot alter output or behavior.<br>
<em>Follow-up:</em> If you need to pass a shell variable into that SQL safely, why won't <code>psql -v sku="$1" -c "SELECT ... WHERE sku = :'sku'"</code> work? (<code>-c</code> does not perform <code>psql</code> variable substitution; you must use <code>-f file.sql</code> or stdin, and quote values as <code>:'sku'</code> to prevent SQL injection.)</li>
<li><strong>Mid / DevOps — "You have to investigate a billing discrepancy on a live PostgreSQL database over SSH, fix 2 rows, and send a CSV audit of the affected rows to Finance. Walk me through your terminal steps."</strong><br>
<em>Sample answer:</em> First connect with <code>PGOPTIONS='-c default_transaction_read_only=on' psql ...</code>, verify host/DB with <code>&#92;conninfo</code>, inspect schema with <code>&#92;d</code>, and run <code>SELECT</code> with the exact <code>WHERE</code> clause to confirm only the 2 target rows match. Reconnect in a write session, rehearse inside <code>BEGIN; UPDATE ... RETURNING ...; ROLLBACK;</code> to verify <code>UPDATE 2</code> and exact output values, then execute <code>BEGIN; UPDATE ... RETURNING ...; COMMIT;</code> promptly so no locks linger. Finally export the audit with client-side <code>&#92;copy (SELECT ...) TO 'audit.csv' WITH (FORMAT csv, HEADER true)</code>.<br>
<em>Follow-up:</em> Why use <code>&#92;copy</code> instead of SQL <code>COPY ... TO '/tmp/audit.csv'</code>? (SQL <code>COPY</code> runs on the database server filesystem as user <code>postgres</code> and requires server privileges, whereas <code>&#92;copy</code> writes directly to the client machine as your user and properly escapes commas/quotes.)</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p><strong>Scenario:</strong> You just joined the <code>gio-hang</code> project and need to audit product prices, test a discount safely without touching real data until verified, write a small lookup script that resists SQL injection, and hand QA a CSV inventory report.</p>
<p><strong>Connection flags note:</strong> if you set up PostgreSQL with <strong>Option B (Docker)</strong>, add <code>-h 127.0.0.1 -U giohang_app</code> to every <code>psql</code> command in steps 1–5 (entering the container password or storing it in <code>~/.pgpass</code> with mode <code>600</code>). With Option A, type the commands as they are.</p>
<ol>
<li>Create <code>~/thu-linux/gio-hang-7/sql/khoi-tao-gio-hang.sql</code> from the setup block above, create a local database <code>gio_hang</code> (using Option A local PostgreSQL or Option B Docker), and load it inside <code>psql -d gio_hang</code> with <code>&#92;i sql/khoi-tao-gio-hang.sql</code> (skip <code>&#92;i</code> if you already loaded it while following the lesson; a second run stops at <code>relation "san_pham" already exists</code>). Verify the tables and constraints with <code>&#92;dt</code>, <code>&#92;d san_pham</code>, <code>&#92;x</code>, and <code>&#92;timing</code>.</li>
<li>Reconnect in read-only mode using <code>PGOPTIONS='-c default_transaction_read_only=on' psql -d gio_hang</code> (with <code>-h 127.0.0.1 -U giohang_app</code> on Docker). Check with <code>SHOW default_transaction_read_only;</code> that it says <code>on</code>. (If you ever go through <code>sudo</code>, it strips <code>PGOPTIONS</code> by default and the guard silently disappears, so this check matters.) Then intentionally try <code>UPDATE san_pham SET gia_vnd = 0;</code> to see PostgreSQL block it.</li>
<li>Open a normal session (<code>psql -d gio_hang</code>), run <code>SELECT sku, gia_vnd FROM san_pham WHERE danh_muc = 'phu-kien';</code>, then rehearse a 30,000 VND discount inside <code>BEGIN; UPDATE ... RETURNING ...; ROLLBACK;</code> and verify the prices did not change.</li>
<li>Create <code>tim-san-pham.sql</code> using <code>WHERE sku = :'sku';</code>, run it with <code>psql -X -v ON_ERROR_STOP=1 -At -d gio_hang -v sku='BP-CO-87' -f tim-san-pham.sql</code> (adding <code>-h 127.0.0.1 -U giohang_app</code> on Docker), and test passing <code>-v sku="' OR '1'='1"</code> to confirm it returns <code>0</code> rows.</li>
<li>Export all products sorted by SKU to <code>bao-cao-ton-kho.csv</code> inside <code>psql -d gio_hang</code> using <code>&#92;copy (SELECT sku, ten, danh_muc, gia_vnd, ton_kho FROM san_pham ORDER BY sku) TO 'bao-cao-ton-kho.csv' WITH (FORMAT csv, HEADER true)</code> and inspect the file with <code>cat bao-cao-ton-kho.csv</code>.</li>
</ol>
<p><strong>Done when:</strong> read-only mode rejects <code>UPDATE</code> with <code>cannot execute UPDATE in a read-only transaction</code>; the <code>BEGIN; ... ROLLBACK;</code> rehearsal leaves original prices intact; the SQL-injection test returns <code>0</code> rows; and <code>bao-cao-ton-kho.csv</code> has a header row plus 5 product rows (7 if you also imported the two extra items) with <code>"Ban phim co TKL, switch nau"</code> properly wrapped in double quotes.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">psql</span><span class="v">PostgreSQL's official interactive and scriptable command-line client.</span></div>
<div class="kv"><span class="k">~/.pgpass</span><span class="v">Private credential file (<code>host:port:db:user:pass</code>) that <code>psql</code> reads only when its permissions are <code>0600</code>.</span></div>
<div class="kv"><span class="k">Meta-command (&#92;l, &#92;dt, &#92;d, &#92;copy)</span><span class="v">A backslash command handled directly by <code>psql</code> itself, without needing a trailing semicolon.</span></div>
<div class="kv"><span class="k">default_transaction_read_only</span><span class="v">Session setting that blocks every write statement (<code>INSERT</code>/<code>UPDATE</code>/<code>DELETE</code>/<code>DROP</code>) until turned off.</span></div>
<div class="kv"><span class="k">ON_ERROR_STOP=1</span><span class="v"><code>psql</code> variable that stops script execution immediately on the first SQL error and returns exit code <code>3</code>.</span></div>
<div class="kv"><span class="k">:'var' quoting</span><span class="v"><code>psql</code> variable substitution that escapes single quotes into a safe SQL string literal (works in <code>-f</code>/stdin, not <code>-c</code>).</span></div>
<div class="kv"><span class="k">&#92;copy vs COPY</span><span class="v"><code>&#92;copy</code> reads/writes files on your local client machine; SQL <code>COPY</code> reads/writes files on the database server.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Connect to PostgreSQL with <code>-h -p -U -d</code> or a password-free URI plus <code>~/.pgpass</code> (mode <code>600</code>) — never pass passwords on the command line where <code>ps aux</code> and shell history expose them.</li>
<li>Explore any unfamiliar database in seconds with backslash meta-commands: <code>&#92;l</code>, <code>&#92;c</code>, <code>&#92;dt</code>, <code>&#92;d table</code>, <code>&#92;x</code>, <code>&#92;timing</code>, <code>&#92;e</code>, <code>&#92;i</code>, <code>&#92;conninfo</code>, <code>&#92;?</code>, and <code>&#92;q</code>.</li>
<li>Watch the prompt suffix: <code>=#</code> means ready, <code>-#</code> means you forgot a semicolon <code>;</code>, <code>'#</code> means an unclosed quote — press <code>Ctrl+C</code> anytime to reset cleanly.</li>
<li>Protect real data in three layers: connect read-only first (<code>PGOPTIONS='-c default_transaction_read_only=on'</code> or <code>SET default_transaction_read_only = on;</code>), run <code>SELECT</code> with the same <code>WHERE</code> first, and dry-run writes inside <code>BEGIN; ... ROLLBACK;</code> before ever committing.</li>
<li>In every Bash script or CI step, use <code>psql -X -v ON_ERROR_STOP=1 -At</code> and pass dynamic values via <code>-f file.sql -v name="$val"</code> using <code>:'name'</code> (never <code>-c</code> with <code>:var</code> and never raw string concatenation).</li>
<li>Use client-side <code>&#92;copy (...) TO 'file.csv' WITH (FORMAT csv, HEADER true)</code> for clean RFC 4180 CSV exports — next, put every terminal skill from Chapter 19 together in <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-8-lab">Lesson 19.8 — 🧪 Lab 19: you are handed a strange, broken project</a>.</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/app-psql.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Official PostgreSQL Documentation — psql</span><span class="lc-sub">Complete reference for connection flags, backslash meta-commands, variables, <code>ON_ERROR_STOP</code>, and prompt codes.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/libpq-pgpass.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Official PostgreSQL Documentation — The Password File (.pgpass)</span><span class="lc-sub">Exact file format, wildcard rules, escaping colons/backslashes, and the <code>0600</code> permission requirement.</span></span>
</a>
<a class="link-card" href="https://www.gnu.org/software/bash/manual/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GNU Bash Reference Manual</span><span class="lc-sub">Reference for heredocs, exit codes, command substitution, and safe quoting when wrapping <code>psql</code> in shell scripts.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 19 · Bài 19.7 · Làm việc trong dự án thật</span>
<h2>Nói chuyện an toàn với PostgreSQL ngay từ terminal bằng psql</h2>
<p class="lead">Những công cụ có giao diện như DBeaver, pgAdmin hay Prisma Studio rất tiện trên máy cá nhân, nhưng ngay khi bạn SSH lên VPS, chui vào container Docker hoặc viết script deploy, thứ duy nhất bạn có là một con trỏ nhấp nháy trên terminal. Bài này dạy bạn dùng <code>psql</code> như một công cụ dòng lệnh sắc gọn và an toàn: nối vào CSDL không lộ mật khẩu, khám phá CSDL lạ bằng lệnh gạch chéo ngược, bọc mọi thao tác bằng chế độ chỉ đọc và giao dịch, truyền biến an toàn trong script, và xuất tệp CSV sạch thẳng về máy mình.</p>

<h3>Vì sao cần psql — và tạo CSDL mẫu gio_hang trên máy bạn</h3>
<p>Hãy tưởng tượng công cụ đồ hoạ (DBeaver, pgAdmin) giống như lái ô tô vào kho hàng có bản đồ to trên màn hình: ở nhà thì sướng, nhưng khi lên máy chủ production chỉ có một cánh cửa SSH hẹp thì ô tô không chui lọt. <code>psql</code> chính là bàn phím gắn ngay cửa kho: cài sẵn cùng mọi bản PostgreSQL và mọi ảnh Docker Postgres chính thức, chạy mượt qua SSH mạng chậm không cần chuột, và nối thẳng được vào ống dẫn Bash hay quy trình CI/CD.</p>

<div class="callout ok"><p>↪ Với bản thân ngôn ngữ SQL (<code>JOIN</code>, <code>GROUP BY</code>, chỉ mục, giao dịch, thiết kế lược đồ và sao lưu), hãy học sâu ở khoá <a href="/courses/postgresql">PostgreSQL</a> — bắt đầu từ <a href="/courses/postgresql/learn?lessonSlug=postgresql-0-3-cai-dat">Bài 0.3 — Cài đặt PostgreSQL &amp; làm quen psql</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-4-4-update-delete">Bài 4.4 — UPDATE &amp; DELETE an toàn</a> và <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-1-giao-dich">Bài 11.1 — Giao dịch</a>. Bài này tập trung trọn vẹn vào <strong>dùng <code>psql</code> như một công cụ terminal</strong> trong dự án thật.</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Kết nối an toàn</span><span class="lz-d">Dùng <code>-h -p -U -d</code> hoặc chuỗi URI kết hợp <code>~/.pgpass</code> (quyền <code>600</code>) — tuyệt đối không gõ mật khẩu trên dòng lệnh.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Khám phá nhanh</span><span class="lz-d">Dùng lệnh gạch chéo ngược (<code>&#92;l</code>, <code>&#92;c</code>, <code>&#92;dt</code>, <code>&#92;d</code>, <code>&#92;x</code>, <code>&#92;timing</code>) để nắm bảng, khoá và tốc độ câu hỏi trong vài giây.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Rào an toàn trước khi đổi</span><span class="lz-d">Mở chế độ chỉ đọc (<code>default_transaction_read_only = on</code>), <code>SELECT</code> kiểm trước, rồi thử sửa trong <code>BEGIN; ... ROLLBACK;</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Dùng trong script &amp; xuất CSV</span><span class="lz-d">Tự động hoá gọn bằng <code>psql -X -v ON_ERROR_STOP=1 -At</code>, <code>-f</code> với <code>:'bien'</code> và xuất CSV về máy bằng <code>&#92;copy</code>.</span></div>
</div>

<p>Dự án mẫu vẫn là giỏ hàng, lần này có thêm cơ sở dữ liệu phía sau, nằm trong thư mục riêng <code>~/thu-linux/gio-hang-7</code>. Dùng zsh thì gõ <code>setopt interactivecomments</code> trước, rồi tự tạo tệp SQL khởi tạo <code>~/thu-linux/gio-hang-7/sql/khoi-tao-gio-hang.sql</code> gồm đúng hai bảng quen thuộc: <code>san_pham</code> và <code>ma_giam_gia</code>. Trên Windows, hãy chạy trong Git Bash hoặc WSL2 — xem <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-3-windows-wsl2">Bài 15.3 — Windows: WSL2, Git Bash, và lỗi CRLF</a>.</p>

<pre><code class="language-bash"><span class="tok-comment"># Tạo tệp lược đồ và dữ liệu mẫu ngay trong ~/thu-linux/gio-hang-7</span>
mkdir -p ~/thu-linux/gio-hang-7/sql
cd ~/thu-linux/gio-hang-7

cat &gt; sql/khoi-tao-gio-hang.sql &lt;&lt;'EOF'
CREATE TABLE san_pham (
  id         SERIAL PRIMARY KEY,
  sku        TEXT NOT NULL UNIQUE,
  ten        TEXT NOT NULL,
  danh_muc   TEXT NOT NULL,
  gia_vnd    INTEGER NOT NULL CHECK (gia_vnd &gt;= 0),
  ton_kho    INTEGER NOT NULL DEFAULT 0 CHECK (ton_kho &gt;= 0),
  mo_ta      TEXT NOT NULL DEFAULT ''
);

CREATE TABLE ma_giam_gia (
  ma         TEXT PRIMARY KEY,
  phan_tram  INTEGER NOT NULL CHECK (phan_tram BETWEEN 1 AND 90),
  het_han    DATE NOT NULL
);

INSERT INTO san_pham (sku, ten, danh_muc, gia_vnd, ton_kho, mo_ta) VALUES
  ('BP-CO-87',   'Ban phim co TKL, switch nau', 'ban-phim', 1290000, 14, '87 phim, keycap PBT double-shot, cong USB-C thao roi'),
  ('CH-KD-01',   'Chuot khong day nhe 58g', 'chuot',     690000, 22, 'Cam bien quang hoc 16000 DPI, pin sac dung 60 gio'),
  ('LOT-CH-XL',  'Lot chuot vai co lon XL', 'phu-kien',  180000, 45, 'Kich thuoc 900x400x4mm, vien may chong tua vai'),
  ('CAP-USBC-2', 'Cap USB-C boc du 2m',     'phu-kien',  150000, 60, 'Ho tro sac nhanh 100W va truyen du lieu'),
  ('MH-27-2K',   'Man hinh 27 inch QHD',    'man-hinh', 5490000,  6, 'Tam nen IPS 100Hz, chan de xoay doc cho lap trinh');

INSERT INTO ma_giam_gia (ma, phan_tram, het_han) VALUES
  ('GIAM10', 10, '2027-06-30'),
  ('SVFPTU', 15, '2027-12-31');
EOF</code></pre>

<p>Để gõ thử theo trên máy của bạn, chọn một trong hai cách sẵn có — dùng PostgreSQL cài sẵn trên máy hoặc bật một container Docker dùng xong xoá:</p>

<pre><code class="language-bash"><span class="tok-comment"># Cách A trên macOS (PostgreSQL cài bằng Homebrew)</span>
createdb gio_hang

<span class="tok-comment"># Cách A trên Linux: chỉ làm một lần, tạo role CSDL trùng tên với bạn</span>
sudo -u postgres createuser --createdb "$USER"
createdb gio_hang

<span class="tok-comment"># Cách B: bật PostgreSQL tạm bằng Docker ở cổng 5432 (dừng là tự xoá)</span>
docker run --rm --name pg-thu &#92;
  -e POSTGRES_USER=giohang_app &#92;
  -e POSTGRES_PASSWORD=matkhau_lab_khong_dung_that &#92;
  -e POSTGRES_DB=gio_hang &#92;
  -p 127.0.0.1:5432:5432 -d postgres:16</code></pre>
<p>Chỉ chạy đúng phần dành cho máy bạn, đừng dán cả khối. Hai bảng sẽ được nạp sau, bằng <code>&#92;i</code>.</p>
<p><strong>Lưu ý nhanh cho người dùng Linux &amp; Docker:</strong> trên bản cài PostgreSQL mặc định của Debian, Ubuntu và Fedora, máy chủ dùng xác thực <code>peer</code> trên Unix socket và chưa có sẵn role trùng tên tài khoản Linux của bạn — nên gõ thẳng <code>createdb gio_hang</code> sẽ lỗi ngay <code>role "&lt;ten-user&gt;" does not exist</code>. Lệnh <code>createuser</code> ở trên giải quyết đúng chỗ đó: nó thêm một role trùng tên bạn, từ đấy mọi lệnh chạy không cần <code>sudo</code>. (Chạy tất cả bằng <code>sudo -u postgres psql</code> trông gọn hơn, nhưng tài khoản <code>postgres</code> thường không đọc ghi được tệp trong thư mục nhà của bạn, nên <code>-f</code> và <code>&#92;copy</code> sẽ báo <code>Permission denied</code>.) Còn nếu bạn chọn <strong>Cách B (Docker)</strong>, container đã tự tạo sẵn CSDL <code>gio_hang</code> với tài khoản <code>giohang_app</code> và không có Unix socket trên máy thật, nên luôn nối qua TCP kèm <code>-h 127.0.0.1 -U giohang_app</code>.</p>
<p><strong>Nhớ đổi cờ kết nối khi gõ theo.</strong> Các lệnh bên dưới nối vào một máy chủ PostgreSQL 14.19 nhỏ dựng riêng cho bài này, nên có <code>-h 127.0.0.1 -p 21540 -U postgres</code>. Máy bạn thì khác:</p>
<ul>
<li>Cách A (Mac hoặc Linux): bỏ ba cờ đó, giữ phần còn lại, ví dụ <code>psql -X -d gio_hang</code>.</li>
<li>Cách B (Docker): thay bằng <code>-h 127.0.0.1 -p 5432 -U giohang_app</code>, rồi gõ mật khẩu khi được hỏi.</li>
</ul>
<p>Hai khối về <code>.pgpass</code> cần một role có mật khẩu nên chỉ Cách B chạy được; dùng Cách A thì bạn đọc output là đủ.</p>

<h3>Kết nối đúng cách: -h -p -U -d, chuỗi kết nối và ~/.pgpass</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-8-3-bien-moi-truong-bi-mat">Bài 8.3 — Biến môi trường trong thực tế, và bí mật thì đặt ở đâu</a>: mọi bí mật truyền làm đối số dòng lệnh đều bị mọi người dùng trên máy đọc được qua <code>ps aux</code>, lưu lại trong lịch sử gõ lệnh, còn biến môi trường thì bị tiến trình con kế thừa và hiện trong <code>/proc/&lt;PID&gt;/environ</code>. Ta không nhắc lại toàn bộ bậc thang lưu bí mật ở đây mà áp thẳng vào cách <code>psql</code> đăng nhập an toàn.</p></div>

<p>Mỗi lần nối vào PostgreSQL cần bốn toạ độ — máy chủ (<em>host</em>), cổng (<em>port</em>), tên đăng nhập (<em>username</em>) và tên CSDL (<em>database name</em>) — truyền bằng bốn cờ ngắn hoặc một chuỗi kết nối URI:</p>

<table>
<thead>
<tr><th>Cờ</th><th>Viết tắt của</th><th>Mặc định nếu bỏ trống</th><th>Ví dụ</th></tr>
</thead>
<tbody>
<tr><td><code>-h</code></td><td><code>--host</code> (máy chủ)</td><td>Unix socket cục bộ (không qua TCP)</td><td><code>-h 127.0.0.1</code></td></tr>
<tr><td><code>-p</code></td><td><code>--port</code> (cổng)</td><td><code>5432</code></td><td><code>-p 5432</code></td></tr>
<tr><td><code>-U</code></td><td><code>--username</code> (tài khoản)</td><td>Tên tài khoản hệ điều hành hiện tại</td><td><code>-U giohang_app</code></td></tr>
<tr><td><code>-d</code></td><td><code>--dbname</code> (tên CSDL)</td><td>Trùng tên tài khoản</td><td><code>-d gio_hang</code></td></tr>
<tr><td><code>-w</code></td><td><code>--no-password</code> (không hỏi mật khẩu)</td><td>Hỏi tay nếu máy chủ yêu cầu</td><td>Dùng trong script để lỗi ngay thay vì treo chờ nhập</td></tr>
<tr><td><code>-W</code></td><td><code>--password</code> (ép hỏi mật khẩu)</td><td>Chỉ hỏi khi máy chủ đòi</td><td>Ép hiện lời nhắc nhập mật khẩu ẩn trước khi nối</td></tr>
</tbody>
</table>

<p><strong>Khác nhau giữa macOS và Linux khi nối cục bộ:</strong> trên macOS cài PostgreSQL bằng Homebrew, tài khoản siêu cấp mặc định thường trùng tên user macOS và cho nối cục bộ không cần mật khẩu (gõ <code>psql postgres</code> là vào ngay). Còn trên Linux (Debian, Ubuntu, Fedora), bản cài mặc định dùng xác thực <code>peer</code> (so tên tài khoản hệ điều hành) trên Unix socket — nên chỉ cần có role trùng tên bạn là vào được. Thêm <code>-h 127.0.0.1</code> là chuyển sang nối qua TCP: Debian và Ubuntu sẽ hỏi mật khẩu CSDL, còn Fedora thường để sẵn kiểu <code>ident</code> và từ chối mật khẩu cho tới khi có người sửa <code>pg_hba.conf</code>.</p>

<p><strong>Góc bảo mật — vì sao TUYỆT ĐỐI KHÔNG gõ mật khẩu trên dòng lệnh:</strong> gõ <code>psql "postgresql://giohang_app:MatKhauThat@127.0.0.1:5432/gio_hang"</code> nhìn có vẻ nhanh nhưng hở sườn ba chỗ liền. Một, shell ghi nguyên dòng chữ trần vào tệp lịch sử <code>~/.zsh_history</code> hoặc <code>~/.bash_history</code>. Hai, trong suốt lúc <code>psql</code> chạy, bất kỳ tài khoản nào khác trên máy chủ dùng chung chỉ cần gõ <code>ps aux</code> là đọc trọn mật khẩu. Ba, đặt <code>export PGPASSWORD=...</code> trong shell sẽ truyền mật khẩu sang mọi tiến trình con bạn mở sau đó. Kể cả lúc dùng chuỗi URI, hãy bỏ hẳn phần <code>:matkhau</code> đi.</p>

<p>Cách chuẩn tích hợp sẵn trong PostgreSQL là tệp <strong><code>~/.pgpass</code></strong> — tệp mật khẩu riêng mà thư viện <code>libpq</code> (dùng chung cho <code>psql</code>, <code>pg_dump</code> và nhiều driver) tự đọc ngầm. Mỗi dòng gồm đúng năm trường ngăn cách bằng dấu hai chấm:</p>

<pre><code class="language-text">hostname:port:database:username:password</code></pre>

<p>Bạn có thể dùng dấu <code>*</code> làm ký tự đại diện ở bốn trường đầu (ví dụ <code>127.0.0.1:5432:*:giohang_app:matkhau</code>). PostgreSQL có một chốt an toàn cực gắt: nếu quyền của <code>~/.pgpass</code> cho phép nhóm hoặc người khác đọc (bất cứ gì rộng hơn <code>0600</code>), <code>psql</code> sẽ in cảnh báo và <strong>từ chối đọc tệp</strong>. Xem kết quả chạy thật ngay dưới đây (dùng biến <code>PGPASSFILE</code> trỏ tệp nháp để không đụng vào <code>~/.pgpass</code> thật của bạn):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Tạo tệp .pgpass mẫu với quyền 644 (ai trên máy cũng đọc được -> sai quyền)</span>
cat &gt; ./pgpass_thu &lt;&lt;EOF
127.0.0.1:21540:gio_hang:giohang_app:matkhau_lab_khong_dung_that
EOF
chmod 644 ./pgpass_thu
ls -l ./pgpass_thu | awk '{print $1, $NF}'

<span class="tok-comment"># Cờ -w bảo psql đừng dừng chờ gõ mật khẩu -> báo lỗi ngay nếu pgpass bị bỏ qua</span>
PGPASSFILE="./pgpass_thu" psql -w -h 127.0.0.1 -p 21540 -U giohang_app -d gio_hang &#92;
  -c "SELECT current_user, current_database();"
echo "ma_thoat_quyen_644=$?"</code></pre>
<div class="out">-rw-r--r--@ ./pgpass_thu
WARNING: password file "./pgpass_thu" has group or world access; permissions should be u=rw (0600) or less
psql: error: connection to server at "127.0.0.1", port 21540 failed: fe_sendauth: no password supplied
ma_thoat_quyen_644=2</div>

<p>Đọc kỹ ba dòng máy vừa in: <code>psql</code> thấy quyền <code>-rw-r--r--</code>, lập tức cảnh báo, bỏ qua tệp mật khẩu và thoát với mã <code>2</code> (lỗi kết nối). Giờ siết quyền về đúng <code>600</code> (chỉ chủ sở hữu được đọc/ghi) rồi nối thử bằng cả hai kiểu — cờ rời và chuỗi URI <strong>không chứa mật khẩu</strong>:</p>

<pre><code class="language-bash"><span class="tok-comment"># 2. Siết quyền về 600 rồi nối bằng các cờ -h -p -U -d</span>
chmod 600 ./pgpass_thu
ls -l ./pgpass_thu | awk '{print $1, $NF}'
PGPASSFILE="./pgpass_thu" psql -w -h 127.0.0.1 -p 21540 -U giohang_app -d gio_hang &#92;
  -c "SELECT current_user, current_database();"

<span class="tok-comment"># 3. Nối bằng chuỗi kết nối URI — để ý KHÔNG ghi mật khẩu trong URI!</span>
PGPASSFILE="./pgpass_thu" psql -w "postgresql://giohang_app@127.0.0.1:21540/gio_hang" &#92;
  -c "SELECT current_user, current_database(), inet_server_port() AS port;"</code></pre>
<div class="out">-rw-------@ ./pgpass_thu
 current_user | current_database 
--------------+------------------
 giohang_app  | gio_hang
(1 row)

 current_user | current_database | port  
--------------+------------------+-------
 giohang_app  | gio_hang         | 21540
(1 row)</div>

<p>Trên máy thật của bạn, hãy tạo tệp với đúng quyền trước khi thêm dòng, và chỉ tạo khi chưa có: <code>[ -e ~/.pgpass ] || install -m 600 /dev/null ~/.pgpass</code>. Thiếu phần kiểm tra đó, <code>install</code> sẽ xoá trắng tệp <code>~/.pgpass</code> đang có cùng mọi mật khẩu trong đó. Còn khi chỉ cần vào gấp một CSDL nhạy cảm một lần duy nhất, cứ bỏ trống mật khẩu trong URI rồi để <code>psql</code> tự hỏi ẩn trên màn hình — không gì rơi vào lịch sử lệnh hay <code>ps aux</code>.</p>

<h3>Lệnh gạch chéo ngược: khám phá CSDL mà không phải thuộc bảng hệ thống</h3>
<p>Khi bước vào một CSDL chưa từng thấy, bạn không cần nhớ nổi câu SQL dài chục dòng hỏi vào <code>pg_catalog</code> hay <code>information_schema</code>. <code>psql</code> có bộ <strong>lệnh gạch chéo ngược</strong> (<em>meta-command</em> — bắt đầu bằng dấu <code>&#92;</code>). Chúng do chính <code>psql</code> hiểu và dịch hộ, nên <strong>không cần dấu chấm phẩy <code>;</code></strong> ở cuối.</p>

<table>
<thead>
<tr><th>Lệnh</th><th>Làm gì</th><th>Dùng lúc nào</th></tr>
</thead>
<tbody>
<tr><td><code>&#92;l</code></td><td>Liệt kê mọi CSDL trên máy chủ (<code>&#92;l+</code> thêm dung lượng đĩa)</td><td>Phút đầu nối vào: xem tên các CSDL đang có.</td></tr>
<tr><td><code>&#92;c ten_db</code></td><td>Đổi kết nối (<em>connect</em>) sang CSDL khác (có thể kèm tên user thứ hai)</td><td>Chuyển từ CSDL mặc định <code>postgres</code> sang <code>gio_hang</code> khỏi thoát rồi vào lại.</td></tr>
<tr><td><code>&#92;dt</code></td><td>Liệt kê bảng (<em>display tables</em>) trong schema hiện tại (<code>&#92;dt+</code> thêm dung lượng; <code>&#92;dt *.*</code> xem mọi schema)</td><td>Nhìn toàn bộ các bảng của dự án trong một nháy mắt.</td></tr>
<tr><td><code>&#92;d ten_bang</code></td><td>Mô tả (<em>describe</em>) một bảng: cột, kiểu, giá trị mặc định, chỉ mục, ràng buộc (<code>&#92;d+</code> thêm ghi chú/dung lượng)</td><td>Kiểm tra xem migration đã tạo đúng cột, chỉ mục hay <code>CHECK</code> chưa.</td></tr>
<tr><td><code>&#92;x</code></td><td>Bật/tắt chế độ hiển thị dọc (<em>expanded display</em>; <code>&#92;x auto</code> tự xoay dọc khi bảng quá rộng)</td><td>Khi bảng có 15 cột hoặc cột mô tả dài bị gãy dòng khó đọc.</td></tr>
<tr><td><code>&#92;timing</code></td><td>Bật/tắt đồng hồ đo thời gian chạy từng câu hỏi (in <code>Time: ... ms</code>)</td><td>Cảm nhận nhanh câu truy vấn mất 0,7 ms hay 900 ms.</td></tr>
<tr><td><code>&#92;e</code></td><td>Mở câu truy vấn gần nhất trong trình soạn thảo <code>$EDITOR</code> (nano hoặc vim — xem <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-2-nano-vim">Bài 19.2</a>)</td><td>Sửa câu SQL nhiều dòng cho đỡ khổ bấm phím mũi tên.</td></tr>
<tr><td><code>&#92;i tep.sql</code></td><td>Nạp và chạy (<em>include</em>) một tệp SQL trên máy mình</td><td>Chạy tệp khởi tạo bảng, tệp dữ liệu mẫu hoặc báo cáo lưu sẵn.</td></tr>
<tr><td><code>&#92;conninfo</code></td><td>In thông tin kết nối hiện tại: tên CSDL, user, host và cổng</td><td>Tự nhắc mình đang ở máy nhà/staging chứ không phải production!</td></tr>
<tr><td><code>&#92;?</code></td><td>Mở bảng tra cứu toàn bộ lệnh gạch chéo ngược (bên trong <code>less</code> — bấm <code>/</code> để tìm, <code>q</code> để đóng)</td><td>Lúc quên mất chữ cái (muốn tra cú pháp SQL thì gõ <code>&#92;h SELECT</code>).</td></tr>
<tr><td><code>&#92;q</code></td><td>Thoát (<em>quit</em>) khỏi <code>psql</code> sạch sẽ (hoặc bấm <code>Ctrl+D</code>)</td><td>Rời phiên làm việc khi xong việc.</td></tr>
</tbody>
</table>

<p>Chạy thật các lệnh khám phá này trên CSDL <code>gio_hang</code>. Trước hết liệt kê các CSDL bằng <code>&#92;l</code>, sau đó chuyển sang <code>gio_hang</code> bằng <code>&#92;c</code>, nạp tệp khởi tạo bằng <code>&#92;i</code>, xem danh sách bảng bằng <code>&#92;dt</code> và soi cấu trúc bảng <code>san_pham</code> bằng <code>&#92;d san_pham</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Liệt kê toàn bộ CSDL đang có trên máy chủ</span>
psql -X -h 127.0.0.1 -p 21540 -U postgres -d postgres -c "&#92;l"</code></pre>
<div class="out">                             List of databases
   Name    |  Owner   | Encoding | Collate | Ctype |   Access privileges   
-----------+----------+----------+---------+-------+-----------------------
 gio_hang  | postgres | UTF8     | C       | C     | 
 postgres  | postgres | UTF8     | C       | C     | 
 template0 | postgres | UTF8     | C       | C     | =c/postgres          +
           |          |          |         |       | postgres=CTc/postgres
 template1 | postgres | UTF8     | C       | C     | =c/postgres          +
           |          |          |         |       | postgres=CTc/postgres
(4 rows)</div>

<pre><code class="language-bash"><span class="tok-comment"># 2. Chuyển sang gio_hang (&#92;c), nạp tệp SQL (&#92;i), xem bảng (&#92;dt) và soi cấu trúc (&#92;d)</span>
psql -X -h 127.0.0.1 -p 21540 -U postgres -d postgres -v ON_ERROR_STOP=1 &lt;&lt;'PSQL'
&#92;c gio_hang
&#92;i sql/khoi-tao-gio-hang.sql
&#92;dt
&#92;d san_pham
PSQL</code></pre>
<div class="out">You are now connected to database "gio_hang" as user "postgres".
CREATE TABLE
CREATE TABLE
INSERT 0 5
INSERT 0 2
            List of relations
 Schema |    Name     | Type  |  Owner   
--------+-------------+-------+----------
 public | ma_giam_gia | table | postgres
 public | san_pham    | table | postgres
(2 rows)

                             Table "public.san_pham"
  Column  |  Type   | Collation | Nullable |               Default                
----------+---------+-----------+----------+--------------------------------------
 id       | integer |           | not null | nextval('san_pham_id_seq'::regclass)
 sku      | text    |           | not null | 
 ten      | text    |           | not null | 
 danh_muc | text    |           | not null | 
 gia_vnd  | integer |           | not null | 
 ton_kho  | integer |           | not null | 0
 mo_ta    | text    |           | not null | ''::text
Indexes:
    "san_pham_pkey" PRIMARY KEY, btree (id)
    "san_pham_sku_key" UNIQUE CONSTRAINT, btree (sku)
Check constraints:
    "san_pham_gia_vnd_check" CHECK (gia_vnd &gt;= 0)
    "san_pham_ton_kho_check" CHECK (ton_kho &gt;= 0)</div>

<p>Đọc kỹ khối <code>&#92;d san_pham</code> từ trên xuống lẫn dưới lên: chỉ mất một giây bạn biết đủ kiểu từng cột, cột nào cấm <code>NULL</code>, bộ đếm tự tăng đứng sau <code>SERIAL</code>, cả hai chỉ mục B-tree (<code>san_pham_pkey</code> và <code>san_pham_sku_key</code>), cùng hai ràng buộc <code>CHECK</code> chặn giá âm và tồn kho âm — không cần mở tệp ORM hay công cụ đồ hoạ nào.</p>

<p>Giờ xem cách <code>&#92;x</code> (xoay dọc) biến một dòng dữ liệu có cột <code>mo_ta</code> dài thành từng cặp tên–giá trị cực dễ đọc trên màn hình hẹp, kèm <code>&#92;timing on</code> đo thời gian chạy thật và <code>&#92;conninfo</code> chốt vị trí kết nối:</p>

<pre><code class="language-bash"><span class="tok-comment"># 3. Bật chế độ dọc (&#92;x) và đo thời gian (&#92;timing) trên một dòng rộng</span>
psql -X -h 127.0.0.1 -p 21540 -U postgres -d gio_hang -v ON_ERROR_STOP=1 &lt;&lt;'PSQL'
&#92;x
&#92;timing on
SELECT id, sku, ten, gia_vnd, ton_kho, mo_ta FROM san_pham WHERE sku = 'BP-CO-87';
&#92;x
&#92;timing off
PSQL

<span class="tok-comment"># 4. Kiểm tra chắc chắn mình đang nối vào máy nào, CSDL nào</span>
psql -X -h 127.0.0.1 -p 21540 -U postgres -d gio_hang -c "&#92;conninfo"</code></pre>
<div class="out">Expanded display is on.
Timing is on.
-[ RECORD 1 ]-------------------------------------------------
id      | 1
sku     | BP-CO-87
ten     | Ban phim co TKL, switch nau
gia_vnd | 1290000
ton_kho | 14
mo_ta   | 87 phim, keycap PBT double-shot, cong USB-C thao roi

Time: 0.649 ms
Expanded display is off.
Timing is off.
You are connected to database "gio_hang" as user "postgres" on host "127.0.0.1" at port "21540".</div>
<p><em>(Một lần chạy đo trên máy viết bài này: macOS arm64, PostgreSQL 14.19 — máy bạn và trạng thái bộ nhớ đệm sẽ cho con số khác.)</em></p>

<p><strong>Cách <code>&#92;e</code> và <code>&#92;?</code> hoạt động khi gõ tay tương tác:</strong> khi bạn gõ <code>&#92;e</code> trong phiên <code>psql</code>, nó mở câu SQL gần nhất bằng trình soạn thảo khai báo ở biến <code>$PSQL_EDITOR</code> hoặc <code>$EDITOR</code> (chính là <code>nano</code> hay <code>vim</code> bạn đã chọn ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-2-nano-vim">Bài 19.2</a>). Bạn sửa thoải mái trên nhiều dòng, lưu rồi đóng trình soạn thảo, và <code>psql</code> tự chạy ngay nếu câu kết thúc bằng <code>;</code> (muốn huỷ không chạy thì xoá hết chữ trước khi lưu, hoặc thoát không lưu). Còn khi gõ <code>&#92;?</code>, <code>psql</code> mở danh sách đầy đủ lệnh gạch chéo ngược trong trình xem trang <code>less</code> (từ <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-1-du-an-la">Bài 19.1</a>): bấm <code>/copy</code> rồi Enter để nhảy thẳng tới mục <code>&#92;copy</code>, xong bấm <code>q</code> để quay về dấu nhắc.</p>

<h3>Đọc dấu nhắc psql: thiếu dấu ; là =# đổi thành -#</h3>
<p>Gần như ai mới vào <code>psql</code> cũng dính đúng một cú hoảng giống nhau: gõ <code>SELECT * FROM san_pham</code>, bấm Enter... rồi chẳng thấy gì hiện ra! Bấm Enter thêm hai cái nữa — vẫn im phăng phắc! Bạn tưởng CSDL bị treo.</p>
<p>Chẳng có gì treo cả. Vì một câu SQL có thể viết trải dài nhiều dòng, <code>psql</code> chỉ gửi câu lệnh lên máy chủ khi gặp <strong>dấu chấm phẩy <code>;</code></strong> (hoặc <code>&#92;g</code>). Và chính dấu nhắc ở đầu dòng luôn báo cho bạn biết nó đang chờ thứ gì:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">gio_hang=#</span><span class="lz-v"><strong>Sẵn sàng (tài khoản siêu cấp).</strong> Bộ đệm câu lệnh đang trống, chờ một lệnh mới tinh. (<code>#</code> là superuser; tài khoản thường thấy dấu <code>gio_hang=&gt;</code>.)</span></div>
<div class="lz-layer"><span class="lz-k">gio_hang-#</span><span class="lz-v"><strong>Đang chờ dấu <code>;</code>.</strong> Dấu <code>=</code> đã đổi thành <code>-</code>! Bạn vừa gõ dở một câu SQL mà thiếu dấu chấm phẩy cuối. Gõ thêm <code>;</code> rồi Enter để chạy, hoặc bấm <code>Ctrl+C</code> / gõ <code>&#92;r</code> (<em>reset</em> — xoá bộ đệm) để huỷ.</span></div>
<div class="lz-layer"><span class="lz-k">gio_hang'#</span><span class="lz-v"><strong>Thiếu dấu nháy đơn đóng.</strong> Bạn lỡ mở chuỗi <code>'BP-CO-87</code> mà quên dấu <code>'</code> đóng. Lúc này gõ <code>;</code> cũng chưa chạy vì dấu <code>;</code> vẫn nằm trong chuỗi! Đóng nốt <code>'</code> hoặc bấm <code>Ctrl+C</code>. (Gõ <code>&#92;r</code> ở đây không có tác dụng, vì nó vẫn là chữ nằm trong chuỗi.)</span></div>
<div class="lz-layer"><span class="lz-k">gio_hang(#</span><span class="lz-v"><strong>Thiếu dấu ngoặc tròn đóng.</strong> Bạn mở <code>(</code> mà chưa đóng <code>)</code>.</span></div>
<div class="lz-layer"><span class="lz-k">gio_hang=*#</span><span class="lz-v"><strong>Đang ở trong một giao dịch mở</strong> (sau <code>BEGIN;</code>). Mọi thay đổi chưa lưu vĩnh viễn cho tới khi bạn gõ <code>COMMIT;</code> hoặc <code>ROLLBACK;</code>. Nếu có lỗi giữa chừng trong giao dịch, dấu nhắc chuyển thành <code>gio_hang=!#</code> — mọi lệnh sau đều bị từ chối cho tới khi bạn <code>ROLLBACK;</code>.</span></div>
</div>

<p>Chỉ cần quen mắt liếc đúng ký tự đứng trước <code>#</code> hoặc <code>&gt;</code>, bạn sẽ không bao giờ bị "kẹt trong psql" nữa: <code>=</code> là sạch sẽ sẵn sàng, <code>-</code> là "thiếu dấu <code>;</code> kìa", còn <code>'</code> hay <code>(</code> chỉ thẳng dấu câu bạn quên đóng.</p>

<h3>Hỏi và sửa dữ liệu an toàn: chỉ đọc trước đã, SELECT trước khi sửa, thử bằng BEGIN…ROLLBACK</h3>
<p>Chọc thẳng vào một CSDL đang chạy mà không bật rào bảo vệ giống như sửa ổ điện sống mà không gạt cầu dao. Hãy rèn ba thói quen tự động trong <code>psql</code> để một cú gõ trượt tay không bao giờ xoá nhầm bảng dữ liệu:</p>

<h4>Thói quen 1 — Chỉ đọc trước đã khi chỉ cần xem dữ liệu</h4>
<p>Mỗi lần vào staging hoặc production để tra lỗi, hãy bật chốt an toàn có sẵn của PostgreSQL: <code>SET default_transaction_read_only = on;</code>. Ngon hơn nữa, ép nó ngay từ lúc nối bằng biến <code>PGOPTIONS</code> để khỏi bao giờ quên — bạn có thể đặt luôn alias <code>alias psql-ro="PGOPTIONS='-c default_transaction_read_only=on' psql"</code> trong <code>~/.zshrc</code> hoặc <code>~/.bashrc</code>. Khi bật chế độ chỉ đọc, <code>SELECT</code> chạy bình thường, còn mọi lệnh ghi lỡ tay (<code>UPDATE</code>, <code>DELETE</code>, <code>DROP</code>) đều bị chính máy chủ chặn đứng. Đây là chốt chống lỡ tay, không phải phân quyền: ai đang ở trong phiên đó cũng tắt được bằng một lệnh <code>SET</code>. Với người hay AI agent không bao giờ được ghi, hãy xin một role riêng chỉ có quyền <code>SELECT</code>.</p>

<pre><code class="language-bash"><span class="tok-comment"># Mở psql với chốt chỉ đọc bật ngay từ mili-giây đầu tiên</span>
PGOPTIONS='-c default_transaction_read_only=on' &#92;
  psql -X -h 127.0.0.1 -p 21540 -U postgres -d gio_hang &lt;&lt;'PSQL'
SHOW default_transaction_read_only;
SELECT sku, gia_vnd FROM san_pham WHERE danh_muc = 'phu-kien' ORDER BY sku;
UPDATE san_pham SET gia_vnd = 0;
PSQL</code></pre>
<div class="out"> default_transaction_read_only 
-------------------------------
 on
(1 row)

    sku     | gia_vnd 
------------+---------
 CAP-USBC-2 |  150000
 LOT-CH-XL  |  180000
(2 rows)

ERROR:  cannot execute UPDATE in a read-only transaction</div>

<p>Nhìn dòng cuối: <code>ERROR: cannot execute UPDATE in a read-only transaction</code>. Ngay cả một lệnh <code>UPDATE</code> quên luôn mệnh đề <code>WHERE</code> cũng bị bật ngược lại, không làm sứt mẻ một dòng nào. (Trong một phiên đã mở sẵn, gõ <code>SET default_transaction_read_only = on;</code> cũng bật đúng lớp khiên này cho mọi câu lệnh về sau.)</p>

<h4>Thói quen 2 &amp; 3 — SELECT cùng điều kiện WHERE trước, rồi thử trong BEGIN; … ROLLBACK;</h4>
<p>Khi thật sự cần sửa dữ liệu (ví dụ giảm 30.000đ cho toàn bộ mặt hàng thuộc <code>danh_muc = 'phu-kien'</code>), đừng bao giờ gõ thẳng <code>UPDATE</code> hay <code>DELETE</code>. Làm đúng quy trình diễn tập ba bước:</p>
<ol>
<li>Chạy <code>SELECT</code> với <strong>y hệt điều kiện <code>WHERE</code></strong> để nhìn tận mắt đúng những dòng nào — và bao nhiêu dòng — sẽ bị ảnh hưởng.</li>
<li>Bọc lệnh <code>UPDATE</code>/<code>DELETE</code> trong <code>BEGIN; ... RETURNING ...; ROLLBACK;</code>. Soi thật kỹ số dòng bị đổi (<code>UPDATE 2</code> chứ không phải <code>UPDATE 5</code> hay <code>UPDATE 50000</code>!) và giá trị mới mà <code>RETURNING</code> in ra. Vì kết thúc bằng <code>ROLLBACK;</code>, đĩa cứng vẫn nguyên vẹn chưa hề đổi.</li>
<li>Chỉ sau khi bản chạy thử khớp 100% dự tính, mới chạy <code>BEGIN; ... COMMIT;</code> và chốt giao dịch ngay.</li>
</ol>

<pre><code class="language-bash"><span class="tok-comment"># Bước 1: SELECT đúng điều kiện WHERE trước</span>
psql -X -h 127.0.0.1 -p 21540 -U postgres -d gio_hang -v ON_ERROR_STOP=1 &lt;&lt;'PSQL'
SELECT sku, ten, gia_vnd FROM san_pham WHERE danh_muc = 'phu-kien' ORDER BY sku;
PSQL

<span class="tok-comment"># Bước 2: Chạy thử trong BEGIN ... ROLLBACK kèm RETURNING, rồi kiểm chứng dữ liệu còn nguyên</span>
psql -X -h 127.0.0.1 -p 21540 -U postgres -d gio_hang -v ON_ERROR_STOP=1 &lt;&lt;'PSQL'
BEGIN;
UPDATE san_pham
   SET gia_vnd = gia_vnd - 30000
 WHERE danh_muc = 'phu-kien'
 RETURNING sku, gia_vnd AS gia_sau_giam;
ROLLBACK;
SELECT sku, gia_vnd AS gia_hien_tai FROM san_pham WHERE danh_muc = 'phu-kien' ORDER BY sku;
PSQL

<span class="tok-comment"># Bước 3: Chắc chắn đúng 2 dòng (UPDATE 2) -&gt; chạy thật và COMMIT ngay lập tức</span>
psql -X -h 127.0.0.1 -p 21540 -U postgres -d gio_hang -v ON_ERROR_STOP=1 &lt;&lt;'PSQL'
BEGIN;
UPDATE san_pham
   SET gia_vnd = gia_vnd - 30000
 WHERE danh_muc = 'phu-kien'
 RETURNING sku, gia_vnd AS gia_moi;
COMMIT;
SELECT sku, gia_vnd AS gia_sau_commit FROM san_pham WHERE danh_muc = 'phu-kien' ORDER BY sku;
PSQL</code></pre>
<div class="out">    sku     |           ten           | gia_vnd 
------------+-------------------------+---------
 CAP-USBC-2 | Cap USB-C boc du 2m     |  150000
 LOT-CH-XL  | Lot chuot vai co lon XL |  180000
(2 rows)

BEGIN
    sku     | gia_sau_giam 
------------+--------------
 LOT-CH-XL  |       150000
 CAP-USBC-2 |       120000
(2 rows)

UPDATE 2
ROLLBACK
    sku     | gia_hien_tai 
------------+--------------
 CAP-USBC-2 |       150000
 LOT-CH-XL  |       180000
(2 rows)

BEGIN
    sku     | gia_moi 
------------+---------
 LOT-CH-XL  |  150000
 CAP-USBC-2 |  120000
(2 rows)

UPDATE 2
COMMIT
    sku     | gia_sau_commit 
------------+----------------
 CAP-USBC-2 |         120000
 LOT-CH-XL  |         150000
(2 rows)</div>

<p><strong>Nếu gõ <code>BEGIN;</code> xong rồi bỏ máy đi pha cà phê thì sao?</strong> Tuyệt đối <em>đừng</em> để một giao dịch mở treo lơ lửng trên CSDL dùng chung! Một câu <code>UPDATE</code> chưa <code>COMMIT</code>/<code>ROLLBACK</code> sẽ giữ khoá dòng làm treo mọi request từ ứng dụng đụng tới dòng đó, còn ngay cả giao dịch chỉ đọc mở lâu cũng rơi vào trạng thái <code>idle in transaction</code> (rỗi trong giao dịch) và chặn <code>VACUUM</code> dọn rác trên cả CSDL (xem <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-7-4-khoa">Debug có phương pháp — Bài 7.4: Khoá và deadlock, "idle in transaction"</a>). Luôn chốt <code>ROLLBACK;</code> hoặc <code>COMMIT;</code> trong vài giây.</p>

<h3>Dùng psql trong script: -X, ON_ERROR_STOP=1, -At, -f và biến an toàn :'bien'</h3>
<p>Chế độ gõ tay của <code>psql</code> vẽ khung bảng đẹp cho mắt người và tự bỏ qua lỗi để bạn gõ tiếp. Nhưng khi nhét <code>psql</code> vào script Bash, pipeline CI hay cron job, cả hai mặc định đó đều thành tai hoạ: viền bảng phá nát biến shell, còn việc lờ đi lỗi SQL làm script deploy báo "xanh" dù migration đã gãy giữa đường!</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>-X</code> (<code>--no-psqlrc</code>)</div><div class="lz-nsub">Bỏ qua tệp cấu hình cá nhân <code>~/.psqlrc</code> để các tuỳ chỉnh như <code>&#92;timing on</code> hay <code>&#92;x on</code> không làm bẩn kết quả script.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>-v ON_ERROR_STOP=1</code></div><div class="lz-nsub">Dừng ngay ở lỗi SQL đầu tiên và trả mã thoát <code>3</code> thay vì chạy tiếp lặng lẽ rồi thoát <code>0</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>-A -t</code> (<code>-At</code>)</div><div class="lz-nsub"><code>-A</code> (<code>--no-align</code>) bỏ căn lề/viền; <code>-t</code> (<code>--tuples-only</code>) bỏ tiêu đề cột và dòng <code>(N rows)</code> để stdout chỉ còn dữ liệu thuần.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>-f tep.sql</code> + <code>-v bien=...</code> + <code>:'bien'</code></div><div class="lz-nsub">Truyền giá trị từ shell vào SQL có bọc nháy đơn an toàn (<code>:'bien'</code>) — không bao giờ ghép thẳng chuỗi shell vào SQL!</div></div></div>
</div>

<p>Ta chạy kiểm chứng từng món một trên PostgreSQL 14.19. Trước hết, xem chuyện gì xảy ra khi một đồng nghiệp có sẵn <code>&#92;timing on</code> trong <code>~/.psqlrc</code> mà script lại quên cờ <code>-X</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Giả lập một ~/.psqlrc cá nhân có bật &#92;timing</span>
cat &gt; ./psqlrc_ca_nhan &lt;&lt;'RC'
&#92;timing on
RC

<span class="tok-comment"># KHÔNG có -X: .psqlrc cá nhân chèn "Timing is on." và "Time: ... ms" làm hỏng stdout!</span>
PSQLRC="./psqlrc_ca_nhan" psql -h 127.0.0.1 -p 21540 -U postgres -d gio_hang &#92;
  -At -c "SELECT count(*) FROM san_pham;"

<span class="tok-comment"># CÓ -X -v ON_ERROR_STOP=1 -At -c: chỉ còn đúng con số sạch để gán vào biến bash</span>
so_sp=$(PSQLRC="./psqlrc_ca_nhan" psql -X -v ON_ERROR_STOP=1 -At &#92;
  -h 127.0.0.1 -p 21540 -U postgres -d gio_hang &#92;
  -c "SELECT count(*) FROM san_pham;")
echo "so_sp=$so_sp"</code></pre>
<div class="out">Timing is on.
5
Time: 0.723 ms
so_sp=5</div>
<p><em>(Một lần chạy đo trên máy viết bài này: macOS arm64, PostgreSQL 14.19 — thời gian mili-giây sẽ khác trên máy bạn.)</em></p>

<p>Tiếp theo, xem tận mắt sức nặng của <code>-v ON_ERROR_STOP=1</code> trên tệp <code>co-loi.sql</code> gồm 2 câu lệnh, trong đó dòng 1 truy vấn một bảng không tồn tại:</p>

<pre><code class="language-bash">cat &gt; ./co-loi.sql &lt;&lt;'SQL'
SELECT * FROM bang_khong_ton_tai;
SELECT 'lenh_sau_van_chay' AS ket_qua;
SQL

<span class="tok-comment"># Mặc định: báo lỗi dòng 1, VẪN chạy tiếp dòng 2, và trả mã thoát 0!</span>
psql -X -h 127.0.0.1 -p 21540 -U postgres -d gio_hang -f ./co-loi.sql
echo "ma_thoat_mac_dinh=$?"

<span class="tok-comment"># Thêm -v ON_ERROR_STOP=1: dừng phắt ở dòng 1, bỏ dòng 2, trả mã thoát 3</span>
psql -X -v ON_ERROR_STOP=1 -h 127.0.0.1 -p 21540 -U postgres -d gio_hang -f ./co-loi.sql
echo "ma_thoat_co_ON_ERROR_STOP=$?"</code></pre>
<div class="out">psql:./co-loi.sql:1: ERROR:  relation "bang_khong_ton_tai" does not exist
LINE 1: SELECT * FROM bang_khong_ton_tai;
                      ^
      ket_qua      
-------------------
 lenh_sau_van_chay
(1 row)

ma_thoat_mac_dinh=0
psql:./co-loi.sql:1: ERROR:  relation "bang_khong_ton_tai" does not exist
LINE 1: SELECT * FROM bang_khong_ton_tai;
                      ^
ma_thoat_co_ON_ERROR_STOP=3</div>

<p>Nhìn dòng <code>ma_thoat_mac_dinh=0</code> — đó là lý do thiếu <code>-v ON_ERROR_STOP=1</code> trong script deploy sẽ làm ngay cả <code>set -e</code> của Bash cũng không hay biết CSDL vừa lỗi! Khi có <code>-v ON_ERROR_STOP=1</code>, <code>psql</code> dừng ngay và trả mã thoát <code>3</code> để <code>set -e</code> hoặc <code>&amp;&amp;</code> chặn quy trình lập tức.</p>

<p>Và đây là một quy tắc cực kỳ dễ vấp của <code>psql</code>: <strong>cờ <code>-c</code> KHÔNG thay thế biến <code>:bien</code> / <code>:'bien'</code></strong>. Hễ truyền biến qua <code>-v bien=gia_tri</code>, bạn bắt buộc phải chạy SQL qua <code>-f tep.sql</code> hoặc đầu vào chuẩn (heredoc <code>&lt;&lt;'SQL'</code>). Trong tệp SQL, chọn đúng một trong ba cách viết biến:</p>

<table>
<thead>
<tr><th>Cách viết trong SQL</th><th>psql thay thế ra sao</th><th>Khi nào dùng</th></tr>
</thead>
<tbody>
<tr><td><code>:'bien'</code></td><td>Thoát mọi dấu nháy đơn bên trong rồi bọc <code>'...'</code> (chuỗi SQL chuẩn)</td><td><strong>Lựa chọn mặc định cho mọi giá trị dữ liệu</strong> (SKU, email, trạng thái, ngày) — chống tiêm SQL.</td></tr>
<tr><td><code>:"ten_bang"</code></td><td>Thoát dấu nháy kép rồi bọc <code>"..."</code> (định danh SQL)</td><td>Khi cần truyền động tên bảng hoặc tên cột.</td></tr>
<tr><td><code>:bien</code></td><td>Dán thô nguyên văn, không bọc nháy</td><td><strong>Tránh dùng với dữ liệu bên ngoài</strong> — chỉ dùng cho từ khoá/con số cố định bạn kiểm soát hoàn toàn.</td></tr>
</tbody>
</table>

<p><strong>Góc bảo mật — chặn tiêm SQL (<em>SQL injection</em>) ngay trong script shell:</strong> nếu một script vận hành viết <code>psql -c "SELECT * FROM san_pham WHERE sku = '$1';"</code> (ghép thẳng biến shell vào chuỗi SQL) hoặc dùng <code>:sku</code> trần, chỉ cần kẻ tấn công — hay một dòng CSV lạ — đưa vào chuỗi <code>' OR '1'='1</code> (hoặc <code>'; DROP TABLE san_pham; --</code>) là script chạy luôn lệnh độc với trọn quyền CSDL! Xem kết quả chạy thật khi thử <code>-c</code> với <code>:'sku'</code>, rồi chuyển sang <code>-f tim-san-pham.sql</code> và bắn thử chuỗi tiêm SQL:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Chứng minh: -c KHÔNG thay :'sku' (PostgreSQL nhận nguyên chữ :'sku' và báo lỗi cú pháp)</span>
psql -X -v ON_ERROR_STOP=1 -v sku='BP-CO-87' &#92;
  -h 127.0.0.1 -p 21540 -U postgres -d gio_hang &#92;
  -c "SELECT sku, gia_vnd FROM san_pham WHERE sku = :'sku';"
echo "ma_thoat_dung_c_voi_bien=$?"

<span class="tok-comment"># 2. Đặt câu SQL có tham số :'sku' vào tệp (-f)</span>
cat &gt; ./tim-san-pham.sql &lt;&lt;'SQL'
SELECT sku, ten, gia_vnd, ton_kho
  FROM san_pham
 WHERE sku = :'sku';
SQL

<span class="tok-comment"># -F $'&#92;t' ngăn cột bằng dấu tab để vòng lặp shell dễ cắt</span>
psql -X -v ON_ERROR_STOP=1 -At -F $'&#92;t' -v sku='BP-CO-87' &#92;
  -h 127.0.0.1 -p 21540 -U postgres -d gio_hang -f ./tim-san-pham.sql

<span class="tok-comment"># 3. Thử tiêm SQL vào -v sku -&gt; :'sku' biến toàn bộ thành chuỗi tìm kiếm vô hại!</span>
nhap_la="' OR '1'='1"
ket_qua_an_toan=$(psql -X -v ON_ERROR_STOP=1 -At -v sku="$nhap_la" &#92;
  -h 127.0.0.1 -p 21540 -U postgres -d gio_hang -f ./tim-san-pham.sql)
echo "so_dong_tra_ve_khi_tiem_sql=$(printf '%s' "$ket_qua_an_toan" | grep -c . || true)"</code></pre>
<div class="out">ERROR:  syntax error at or near ":"
LINE 1: SELECT sku, gia_vnd FROM san_pham WHERE sku = :'sku';
                                                      ^
ma_thoat_dung_c_voi_bien=1
BP-CO-87	Ban phim co TKL, switch nau	1290000	14
so_dong_tra_ve_khi_tiem_sql=0</div>

<p>Nhờ <code>:'sku'</code>, PostgreSQL đi tìm đúng sản phẩm có mã SKU là chuỗi chữ <code>' OR '1'='1</code>, trả về <code>0</code> dòng và tuyệt đối không chạy bất kỳ mệnh đề tiêm chèn nào.</p>

<h3>Xuất và nhập CSV sạch sẽ bằng &#92;copy</h3>
<p>Đi làm kiểu gì cũng có ngày PM hoặc QA nhắn: "Xuất giúp mình danh sách tồn kho ra tệp CSV để mở Excel kiểm tra nhé!". Người mới hay vấp hai cách làm hỏng: dùng <code>psql -At -F ','</code> (vỡ cột ngay khi tên sản phẩm có dấu phẩy!) hoặc dùng lệnh SQL <code>COPY (...) TO '/tmp/out.csv'</code> (chạy trên đĩa của <strong>máy chủ CSDL</strong> dưới quyền user <code>postgres</code> nên thường báo <code>permission denied</code>, hoặc tệp lại nằm tít trên VPS thay vì máy mình!).</p>

<p>Đồ nghề đúng là lệnh gạch chéo ngược <strong><code>&#92;copy</code></strong> (viết thường, có dấu gạch chéo ngược ở đầu). <code>&#92;copy</code> kéo dữ liệu qua kết nối mạng rồi ghi tệp CSV thẳng xuống <strong>máy trạm của bạn</strong> bằng quyền user bình thường của bạn, đồng thời tự bọc ngoặc kép chuẩn CSV (RFC 4180) cho mọi ô có chứa dấu phẩy hay ngoặc kép. Xem chạy thật trên bảng <code>san_pham</code> — với sản phẩm <code>BP-CO-87</code> có dấu phẩy trong tên (<code>Ban phim co TKL, switch nau</code>) và hai món phụ kiện đã mang giá mới sau khi <code>COMMIT</code> đợt giảm 30.000đ ở mục trên (<code>120000</code> và <code>150000</code>) — xuất ra <code>STDOUT</code> để nối ống, và nhập ngược CSV vào bảng:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Xuất kết quả truy vấn ra tệp CSV trên máy mình kèm dòng tiêu đề cột</span>
psql -X -v ON_ERROR_STOP=1 -h 127.0.0.1 -p 21540 -U postgres -d gio_hang &#92;
  -c "&#92;copy (SELECT sku, ten, danh_muc, gia_vnd, ton_kho FROM san_pham ORDER BY sku) TO 'bao-cao-ton-kho.csv' WITH (FORMAT csv, HEADER true)"

cat bao-cao-ton-kho.csv

<span class="tok-comment"># 2. Xuất CSV thẳng ra STDOUT để nối ống sang head, wc, awk hoặc gzip</span>
psql -X -v ON_ERROR_STOP=1 -h 127.0.0.1 -p 21540 -U postgres -d gio_hang &#92;
  -c "&#92;copy (SELECT sku, gia_vnd, ton_kho FROM san_pham WHERE ton_kho &lt; 20 ORDER BY ton_kho) TO STDOUT WITH (FORMAT csv, HEADER true)"</code></pre>
<div class="out">COPY 5
sku,ten,danh_muc,gia_vnd,ton_kho
BP-CO-87,"Ban phim co TKL, switch nau",ban-phim,1290000,14
CAP-USBC-2,Cap USB-C boc du 2m,phu-kien,120000,60
CH-KD-01,Chuot khong day nhe 58g,chuot,690000,22
LOT-CH-XL,Lot chuot vai co lon XL,phu-kien,150000,45
MH-27-2K,Man hinh 27 inch QHD,man-hinh,5490000,6
sku,gia_vnd,ton_kho
MH-27-2K,5490000,6
BP-CO-87,1290000,14</div>

<p>Để ý dòng 2 của tệp CSV: <code>BP-CO-87,"Ban phim co TKL, switch nau",ban-phim,1290000,14</code>. Vì tên sản phẩm có dấu phẩy, <code>&#92;copy</code> tự bọc nó trong dấu ngoặc kép để mở bằng Excel hay Google Sheets không hề lệch cột. Chiều ngược lại — nhập tệp CSV vào bảng — cũng gọn y như vậy với <code>FROM</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># 3. Nhập tệp CSV trên máy mình vào bảng san_pham bằng &#92;copy ... FROM</span>
cat &gt; nhap-them.csv &lt;&lt;'CSV'
sku,ten,danh_muc,gia_vnd,ton_kho
HUB-USBC-7,"Hub USB-C 7 cong, co HDMI",phu-kien,450000,18
GIA-DO-LT,"Gia do laptop nhom gap gon",phu-kien,290000,30
CSV

psql -X -v ON_ERROR_STOP=1 -h 127.0.0.1 -p 21540 -U postgres -d gio_hang &lt;&lt;'PSQL'
&#92;copy san_pham (sku, ten, danh_muc, gia_vnd, ton_kho) FROM 'nhap-them.csv' WITH (FORMAT csv, HEADER true)
SELECT sku, ten, gia_vnd, ton_kho FROM san_pham WHERE sku IN ('HUB-USBC-7', 'GIA-DO-LT') ORDER BY sku;
PSQL</code></pre>
<div class="out">COPY 2
    sku     |            ten             | gia_vnd | ton_kho 
------------+----------------------------+---------+---------
 GIA-DO-LT  | Gia do laptop nhom gap gon |  290000 |      30
 HUB-USBC-7 | Hub USB-C 7 cong, co HDMI  |  450000 |      18
(2 rows)</div>

<p>Ghi nhớ một điểm nhỏ về cú pháp: vì <code>&#92;copy</code> là lệnh gạch chéo ngược, toàn bộ lệnh <code>&#92;copy ...</code> phải nằm trên <strong>một dòng duy nhất</strong> (không ngắt dòng bên trong ngoặc tròn của câu <code>SELECT</code>) và không cần dấu chấm phẩy cuối. Và nhớ phân biệt mục đích: <code>&#92;copy</code> dùng để trao đổi dữ liệu bảng dạng CSV, còn sao lưu trọn bộ CSDL gồm cả lược đồ, chỉ mục và ràng buộc thì dùng <code>pg_dump</code> (xem <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-1-pg-dump">PostgreSQL — Bài 15.1: Sao lưu logic bằng pg_dump</a>).</p>

<h3>Hai cái bẫy hay gặp nhất khi dùng psql</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chạy <code>psql -f</code> trong script mà quên <code>-v ON_ERROR_STOP=1</code> (hoặc nhét <code>:bien</code> vào <code>-c</code>).</strong> Mặc định, <code>psql -f migrate.sql</code> xử lý lỗi SQL giống như lúc bạn gõ nhầm bằng tay: in thông báo lỗi, chạy tiếp các dòng còn lại rồi trả mã thoát <code>0</code>. Pipeline CI hay script deploy tưởng mọi thứ ổn và đẩy bản mã mới lên một CSDL hỏng nửa chừng. Luôn gắn cặp <code>psql -X -v ON_ERROR_STOP=1</code> trong mọi script, và nhớ <code>-c</code> không thay biến <code>:bien</code> — chỉ truyền biến cho <code>-f</code> hoặc stdin kèm bọc <code>:'bien'</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Vào CSDL thật mà không bật chỉ đọc, hoặc mở <code>BEGIN;</code> rồi để quên.</strong> Gõ nhầm <code>DELETE FROM san_pham;</code> thiếu <code>WHERE</code> — hoặc tưởng mình đang ở staging mà thật ra đang nối production — chỉ mất nửa giây để gây sự cố. Luôn mở phiên tra cứu bằng <code>PGOPTIONS='-c default_transaction_read_only=on'</code> (hoặc <code>SET default_transaction_read_only = on;</code>) và gõ <code>&#92;conninfo</code> kiểm tra. Khi mở <code>BEGIN;</code> để thử sửa, hãy chốt <code>ROLLBACK;</code> hoặc <code>COMMIT;</code> ngay lập tức — để màn hình đứng ở <code>=*#</code> sẽ giữ khoá dòng và chặn <code>VACUUM</code>.</p></div>

<h3>Bảng tra nhanh: muốn làm gì thì gõ gì</h3>
<table>
<thead>
<tr><th>Muốn làm gì...</th><th>Thì gõ lệnh này</th></tr>
</thead>
<tbody>
<tr><td>Nối vào CSDL bằng host, cổng, user và tên DB</td><td><code>psql -h 127.0.0.1 -p 5432 -U giohang_app -d gio_hang</code></td></tr>
<tr><td>Nối bằng chuỗi URI (mật khẩu lấy từ <code>~/.pgpass</code>)</td><td><code>psql "postgresql://giohang_app@127.0.0.1:5432/gio_hang"</code></td></tr>
<tr><td>Khoá quyền <code>~/.pgpass</code> để <code>psql</code> chịu đọc</td><td><code>chmod 600 ~/.pgpass</code> (định dạng: <code>host:port:db:user:pass</code>)</td></tr>
<tr><td>Nối ở chế độ chỉ đọc ngay từ đầu</td><td><code>PGOPTIONS='-c default_transaction_read_only=on' psql -d gio_hang</code></td></tr>
<tr><td>Bật chế độ chỉ đọc trong phiên đang mở</td><td><code>SET default_transaction_read_only = on;</code></td></tr>
<tr><td>Xem danh sách DB / đổi DB / xem bảng / soi cấu trúc bảng</td><td><code>&#92;l</code> · <code>&#92;c gio_hang</code> · <code>&#92;dt</code> · <code>&#92;d san_pham</code></td></tr>
<tr><td>Bật xoay dọc / đo thời gian chạy / sửa câu SQL trong <code>$EDITOR</code></td><td><code>&#92;x</code> · <code>&#92;timing</code> · <code>&#92;e</code></td></tr>
<tr><td>Chạy tệp SQL / mở trợ giúp / thoát <code>psql</code></td><td><code>&#92;i tep.sql</code> · <code>&#92;?</code> · <code>&#92;q</code></td></tr>
<tr><td>Thoát khỏi dấu nhắc bị kẹt <code>-#</code> hay <code>'#</code> mà không chạy</td><td>Bấm <code>Ctrl+C</code></td></tr>
<tr><td>Thử <code>UPDATE</code>/<code>DELETE</code> an toàn trước khi đổi thật</td><td><code>SELECT</code> cùng <code>WHERE</code> trước &rarr; <code>BEGIN; UPDATE ... RETURNING ...; ROLLBACK;</code></td></tr>
<tr><td>Lấy đúng một giá trị sạch trong script Bash</td><td><code>psql -X -v ON_ERROR_STOP=1 -At -c "SELECT count(*) FROM san_pham;"</code></td></tr>
<tr><td>Truyền biến shell an toàn vào tệp SQL</td><td><code>psql -X -v ON_ERROR_STOP=1 -v sku="$val" -f query.sql</code> (trong SQL viết <code>:'sku'</code>)</td></tr>
<tr><td>Xuất kết quả truy vấn ra tệp CSV trên máy mình kèm tiêu đề</td><td><code>&#92;copy (SELECT ...) TO 'out.csv' WITH (FORMAT csv, HEADER true)</code></td></tr>
</tbody>
</table>

<h3>Ở công ty làm thế nào</h3>
<p>Khi đi thực tập OJT ở FPT Software hoặc làm backend Node.js/Spring Boot ở công ty, cổng 5432 của CSDL thật gần như không bao giờ mở công khai ra Internet cho DBeaver trên laptop bạn chọc thẳng vào. Bạn sẽ SSH vào máy nhảy (bastion) hoặc VPS rồi chạy <code>docker compose exec postgres psql -U app -d app</code> (giữ cấp phát TTY cho phiên tương tác để dùng được chỉnh sửa dòng, lịch sử phím mũi tên và trình xem <code>less</code> của <code>&#92;?</code>; chỉ thêm cờ <code>-T</code> để tắt TTY khi chạy script không tương tác hoặc nối ống qua SSH) — lúc đó <code>psql</code> là cánh cửa duy nhất. Kỹ sư giàu kinh nghiệm luôn tạo sẵn alias chỉ đọc khi điều tra lỗi, nhìn <code>&#92;conninfo</code> trước khi bấm Enter, xuất báo cáo CSV cho QA/PM bằng <code>&#92;copy ... TO STDOUT</code> qua đường SSH, và luôn kiểm tra review xem mọi script gọi <code>psql</code> đã có đủ <code>-X -v ON_ERROR_STOP=1</code> và bọc biến <code>:'bien'</code> hay chưa.</p>

<div class="note-ct">
<p><strong>Sự cố thật trên cuongthai.com:</strong> ngày <strong>03/07/2026</strong>, hai quy trình deploy tự chạy khi push lên <code>main</code> đua nhau khiến trang feed trả lỗi HTTP 500 vì lược đồ CSDL đi sau ảnh backend mới. Gặp tình huống đó, vào <code>psql</code> ở chế độ chỉ đọc rồi gõ <code>&#92;dt</code> và <code>&#92;d ten_bang</code> cho bạn biết ngay trong mười giây xem bảng hay cột mới từ migration Prisma đã thực sự tồn tại chưa (xem thêm <a href="/courses/postgresql/learn?lessonSlug=postgresql-16-1-prisma-migration">PostgreSQL — Bài 16.1: Prisma và migration nhìn từ phía CSDL</a>). Còn sự cố ngày <strong>10/10/2026</strong> — khi chạy dev/test ở máy cá nhân nhưng dính khoá thật làm rác test lọt lên production (98 tệp trên R2) và gửi email thật ra ngoài — nhắc đúng một kỷ luật sống còn cho cả CSDL: luôn kiểm <code>&#92;conninfo</code> và mặc định bật <code>default_transaction_read_only = on</code> mỗi khi nối vào bất kỳ môi trường nào ngoài máy cá nhân.</p>
</div>

<h3>AI agent cũng làm đúng vòng này</h3>
<p>Khi một tác nhân AI trên terminal như CuongMini CLI hay Claude Code kiểm tra lỗi dữ liệu hay xem migration đã chạy chưa, nó nên dùng đúng bộ cờ không tương tác bạn vừa học: <code>psql -X -v ON_ERROR_STOP=1 -At</code> để lấy con số gọn sạch hoặc gọi <code>&#92;d</code> đọc cấu trúc bảng mà không tốn token cho viền khung ASCII. Quy trình AI chuẩn cũng luôn kiểm ở chế độ chỉ đọc trước và chạy thử trong <code>BEGIN; ... ROLLBACK;</code> trước khi đề xuất lệnh ghi thật. Nắm chắc bài này giúp bạn đọc duyệt được ngay mọi lệnh <code>psql</code> mà AI đề xuất — bắt tại trận nếu AI ghép thẳng chuỗi biến thay vì dùng <code>:'bien'</code>, quên <code>ON_ERROR_STOP=1</code>, hay định chạy <code>UPDATE</code> trần không bọc giao dịch.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>Mức OJT / Fresher — "Vì sao không nên gõ <code>psql postgresql://user:secret@host:5432/db</code> trên máy chủ Linux dùng chung, và thay bằng cách nào?"</strong><br>
<em>Trả lời mẫu:</em> Đối số dòng lệnh bị mọi user cục bộ đọc thấy qua <code>ps aux</code> và còn lưu nguyên văn trong lịch sử lệnh (<code>~/.bash_history</code> / <code>~/.zsh_history</code>). Thay vào đó, bỏ mật khẩu khỏi URI và lưu trong <code>~/.pgpass</code> đặt quyền <code>chmod 600</code> (định dạng <code>host:port:db:user:pass</code>), hoặc để <code>psql</code> hiện lời nhắc nhập ẩn.<br>
<em>Câu hỏi đào sâu:</em> Nếu <code>~/.pgpass</code> lỡ để quyền <code>644</code> thì <code>psql</code> xử lý thế nào? (<code>psql</code> in cảnh báo về quyền nhóm/cộng đồng rồi từ chối đọc tệp, khiến kết nối không tương tác thất bại ngay.)</li>
<li><strong>Mức Junior — "Script CI chạy <code>psql -f seed.sql &amp;&amp; npm test</code>. Dòng 1 của <code>seed.sql</code> báo lỗi SQL nhưng <code>npm test</code> vẫn chạy luôn. Tại sao và sửa thế nào?"</strong><br>
<em>Trả lời mẫu:</em> Mặc định <code>psql</code> chỉ in lỗi, chạy tiếp các câu sau trong <code>-f</code> và trả mã thoát <code>0</code>. Cần thêm <code>-v ON_ERROR_STOP=1</code> để <code>psql</code> dừng ngay ở lỗi đầu tiên với mã thoát <code>3</code>, kèm <code>-X</code> để <code>~/.psqlrc</code> cá nhân không làm lệch đầu ra hay hành vi.<br>
<em>Câu hỏi đào sâu:</em> Khi muốn truyền biến shell vào câu SQL đó một cách an toàn, vì sao viết <code>psql -v sku="$1" -c "SELECT ... WHERE sku = :'sku'"</code> lại báo lỗi cú pháp? (Cờ <code>-c</code> không thay thế biến <code>psql</code>; phải đưa SQL qua <code>-f tep.sql</code> hoặc stdin, và bọc giá trị bằng <code>:'sku'</code> để chống SQL injection.)</li>
<li><strong>Mức Mid / DevOps — "Bạn cần tra một lỗi lệch tiền trên PostgreSQL production qua SSH, sửa đúng 2 dòng rồi xuất tệp CSV đối soát gửi bộ phận Kế toán. Trình bày từng bước an toàn trên terminal."</strong><br>
<em>Trả lời mẫu:</em> Nối vào trước bằng <code>PGOPTIONS='-c default_transaction_read_only=on' psql ...</code>, kiểm <code>&#92;conninfo</code>, soi bảng bằng <code>&#92;d</code> và chạy <code>SELECT</code> với đúng điều kiện <code>WHERE</code> xác nhận khớp đúng 2 dòng. Sang phiên ghi, chạy thử <code>BEGIN; UPDATE ... RETURNING ...; ROLLBACK;</code> kiểm đúng <code>UPDATE 2</code> và giá trị mới, rồi mới chạy <code>BEGIN; UPDATE ... RETURNING ...; COMMIT;</code> đóng giao dịch ngay để không giữ khoá. Cuối cùng xuất tệp bằng <code>&#92;copy (SELECT ...) TO 'doi-soat.csv' WITH (FORMAT csv, HEADER true)</code>.<br>
<em>Câu hỏi đào sâu:</em> Vì sao dùng <code>&#92;copy</code> thay vì lệnh SQL <code>COPY ... TO '/tmp/doi-soat.csv'</code>? (SQL <code>COPY</code> chạy trên đĩa của máy chủ CSDL dưới quyền user <code>postgres</code> và cần quyền đặc biệt, còn <code>&#92;copy</code> ghi thẳng tệp về máy trạm dưới quyền user hiện tại và tự bọc ngoặc kép chuẩn CSV.)</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p><strong>Tình huống:</strong> Bạn vừa nhận dự án <code>gio-hang</code> và cần kiểm tra giá sản phẩm, diễn tập giảm giá an toàn mà chưa làm đổi dữ liệu thật, viết một tệp tra cứu SQL chống tiêm SQL, rồi xuất báo cáo tồn kho CSV cho QA.</p>
<p><strong>Lưu ý cờ kết nối:</strong> nếu bạn dựng PostgreSQL bằng <strong>Cách B (Docker)</strong>, hãy thêm <code>-h 127.0.0.1 -U giohang_app</code> vào mọi lệnh <code>psql</code> ở các bước 1–5 (nhập mật khẩu của container hoặc lưu vào <code>~/.pgpass</code> quyền <code>600</code>). Dùng Cách A thì gõ y nguyên các lệnh.</p>
<ol>
<li>Tạo tệp <code>~/thu-linux/gio-hang-7/sql/khoi-tao-gio-hang.sql</code> từ đoạn lệnh đầu bài, tạo CSDL <code>gio_hang</code> (theo Cách A PostgreSQL trên máy hoặc Cách B Docker), rồi nạp dữ liệu trong <code>psql -d gio_hang</code> bằng <code>&#92;i sql/khoi-tao-gio-hang.sql</code> (bỏ qua <code>&#92;i</code> nếu bạn đã nạp lúc gõ theo bài; nạp lần hai sẽ báo <code>relation "san_pham" already exists</code>). Dùng lần lượt <code>&#92;dt</code>, <code>&#92;d san_pham</code>, <code>&#92;x</code> và <code>&#92;timing</code> để kiểm tra bảng và ràng buộc.</li>
<li>Nối lại bằng chế độ chỉ đọc <code>PGOPTIONS='-c default_transaction_read_only=on' psql -d gio_hang</code> (thêm <code>-h 127.0.0.1 -U giohang_app</code> nếu dùng Docker). Gõ <code>SHOW default_transaction_read_only;</code> để chắc nó đang là <code>on</code>. (Nếu có lúc bạn đi qua <code>sudo</code>, mặc định <code>sudo</code> xoá mất <code>PGOPTIONS</code> và chốt này lặng lẽ biến mất, nên bước kiểm tra này đáng làm.) Sau đó cố tình thử <code>UPDATE san_pham SET gia_vnd = 0;</code> để tận mắt thấy PostgreSQL chặn lại.</li>
<li>Mở phiên thường (<code>psql -d gio_hang</code>), chạy <code>SELECT sku, gia_vnd FROM san_pham WHERE danh_muc = 'phu-kien';</code>, sau đó diễn tập giảm 30.000đ trong <code>BEGIN; UPDATE ... RETURNING ...; ROLLBACK;</code> rồi kiểm tra giá vẫn giữ nguyên.</li>
<li>Tạo tệp <code>tim-san-pham.sql</code> dùng <code>WHERE sku = :'sku';</code>, chạy bằng <code>psql -X -v ON_ERROR_STOP=1 -At -d gio_hang -v sku='BP-CO-87' -f tim-san-pham.sql</code> (thêm <code>-h 127.0.0.1 -U giohang_app</code> nếu dùng Docker), rồi thử truyền <code>-v sku="' OR '1'='1"</code> để xác nhận máy trả về <code>0</code> dòng.</li>
<li>Xuất toàn bộ sản phẩm sắp theo mã SKU ra tệp <code>bao-cao-ton-kho.csv</code> trong <code>psql -d gio_hang</code> bằng <code>&#92;copy (SELECT sku, ten, danh_muc, gia_vnd, ton_kho FROM san_pham ORDER BY sku) TO 'bao-cao-ton-kho.csv' WITH (FORMAT csv, HEADER true)</code> và kiểm tra nội dung bằng <code>cat bao-cao-ton-kho.csv</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> chế độ chỉ đọc chặn <code>UPDATE</code> bằng lỗi <code>cannot execute UPDATE in a read-only transaction</code>; bước thử <code>BEGIN; ... ROLLBACK;</code> không làm đổi giá gốc; bài thử tiêm SQL trả về <code>0</code> dòng; và <code>bao-cao-ton-kho.csv</code> có đủ dòng tiêu đề cộng 5 dòng sản phẩm (7 dòng nếu bạn đã nhập thêm hai món ở trên), trong đó <code>"Ban phim co TKL, switch nau"</code> được bọc ngoặc kép đúng chuẩn CSV.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">psql (trình khách dòng lệnh PostgreSQL)</span><span class="v">Công cụ terminal chính thức của PostgreSQL, dùng được cả khi gõ tay lẫn chạy tự động trong script.</span></div>
<div class="kv"><span class="k">~/.pgpass (tệp mật khẩu riêng)</span><span class="v">Tệp lưu thông tin đăng nhập (<code>host:port:db:user:pass</code>) mà <code>psql</code> chỉ chịu đọc khi quyền là <code>0600</code>.</span></div>
<div class="kv"><span class="k">Meta-command (lệnh gạch chéo ngược)</span><span class="v">Các lệnh bắt đầu bằng <code>&#92;</code> như <code>&#92;l</code>, <code>&#92;dt</code>, <code>&#92;d</code>, <code>&#92;copy</code> do chính <code>psql</code> xử lý, không cần dấu <code>;</code>.</span></div>
<div class="kv"><span class="k">default_transaction_read_only (chế độ chỉ đọc mặc định)</span><span class="v">Thiết lập phiên chặn mọi lệnh ghi (<code>INSERT</code>/<code>UPDATE</code>/<code>DELETE</code>/<code>DROP</code>) để tra cứu an toàn.</span></div>
<div class="kv"><span class="k">ON_ERROR_STOP=1 (dừng ngay khi có lỗi)</span><span class="v">Biến <code>psql</code> ép dừng script ở lỗi SQL đầu tiên và trả mã thoát <code>3</code> thay vì nuốt lỗi thoát <code>0</code>.</span></div>
<div class="kv"><span class="k">:'bien' (bọc nháy biến an toàn)</span><span class="v">Cú pháp thay biến của <code>psql</code> tự thoát dấu nháy đơn thành chuỗi SQL hợp lệ (dùng với <code>-f</code>/stdin, không dùng với <code>-c</code>).</span></div>
<div class="kv"><span class="k">&#92;copy vs COPY (sao chép phía khách vs phía máy chủ)</span><span class="v"><code>&#92;copy</code> đọc/ghi tệp trên máy trạm của bạn; lệnh SQL <code>COPY</code> đọc/ghi trên đĩa của máy chủ CSDL.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Kết nối PostgreSQL bằng <code>-h -p -U -d</code> hoặc chuỗi URI không mật khẩu đi cùng <code>~/.pgpass</code> (quyền <code>600</code>) — không bao giờ gõ mật khẩu trên dòng lệnh để tránh lộ qua <code>ps aux</code> và lịch sử lệnh.</li>
<li>Khám phá nhanh mọi CSDL lạ bằng lệnh gạch chéo ngược: <code>&#92;l</code>, <code>&#92;c</code>, <code>&#92;dt</code>, <code>&#92;d ten_bang</code>, <code>&#92;x</code>, <code>&#92;timing</code>, <code>&#92;e</code>, <code>&#92;i</code>, <code>&#92;conninfo</code>, <code>&#92;?</code> và <code>&#92;q</code>.</li>
<li>Để ý dấu nhắc: <code>=#</code> là sẵn sàng, <code>-#</code> là bạn đang thiếu dấu chấm phẩy <code>;</code>, <code>'#</code> là quên đóng nháy đơn — bấm <code>Ctrl+C</code> bất cứ lúc nào để huỷ sạch bộ đệm.</li>
<li>Bảo vệ dữ liệu thật bằng ba lớp: bật chỉ đọc trước (<code>PGOPTIONS='-c default_transaction_read_only=on'</code> hoặc <code>SET default_transaction_read_only = on;</code>), <code>SELECT</code> cùng điều kiện <code>WHERE</code> trước, và thử trong <code>BEGIN; ... ROLLBACK;</code> rồi mới <code>COMMIT</code>.</li>
<li>Trong mọi script Bash hay bước CI, luôn dùng <code>psql -X -v ON_ERROR_STOP=1 -At</code> và truyền biến qua <code>-f tep.sql -v ten="$val"</code> kèm <code>:'ten'</code> (không dùng <code>-c</code> với <code>:bien</code>, không ghép chuỗi thẳng vào SQL).</li>
<li>Xuất CSV chuẩn RFC 4180 thẳng về máy mình bằng <code>&#92;copy (...) TO 'tep.csv' WITH (FORMAT csv, HEADER true)</code> — sang bài tiếp theo <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-8-lab">Bài 19.8 — 🧪 Lab 19: bạn được giao một dự án lạ đang hỏng</a> để ghép trọn bộ kỹ năng Chương 19 vào một ca sửa lỗi thực chiến.</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/app-psql.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL — psql</span><span class="lc-sub">Tra cứu đầy đủ mọi cờ kết nối, lệnh gạch chéo ngược, biến, <code>ON_ERROR_STOP</code> và ký hiệu dấu nhắc.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/libpq-pgpass.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL — Tệp mật khẩu (.pgpass)</span><span class="lc-sub">Định dạng 5 trường, quy tắc dấu <code>*</code>, cách thoát dấu hai chấm và yêu cầu quyền <code>0600</code>.</span></span>
</a>
<a class="link-card" href="https://www.gnu.org/software/bash/manual/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức GNU Bash Reference Manual</span><span class="lc-sub">Tra cứu chuẩn về heredoc, mã thoát, thay thế lệnh và bọc nháy an toàn khi gọi <code>psql</code> trong script.</span></span>
</a>
</div>
`,
};
