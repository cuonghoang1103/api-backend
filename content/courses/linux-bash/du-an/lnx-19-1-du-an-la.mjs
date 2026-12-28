export default {
  title: "19.1 — Walking into an unfamiliar project: rg, fd, git grep and less|||19.1 — Vào một dự án lạ: rg, fd, git grep và less",
  slug: "lnx-19-1-du-an-la",
  type: 'LESSON',
  isFreePreview: true,
  description: "Năm phút đầu đọc một dự án lạ bằng terminal, tìm chữ và tên tệp bằng rg, fd, git grep, git log -S, đọc tệp dài bằng less và lần từ dòng chữ trên màn hình tới dòng mã.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 19 · Lesson 19.1 · Working inside a real project</span>
<h2>Walk into any unfamiliar project and find your bearings in five minutes</h2>
<p class="lead">Opening an unfamiliar codebase in a terminal without VS Code or a mouse can feel like stepping into a dark warehouse. With a five-minute inspection routine and four search-and-read tools — <code>rg</code>, <code>fd</code>, <code>git grep</code>, and <code>less</code> — you can map the repository, trace any on-screen error straight to its source line, and inspect its history without getting buried in <code>node_modules</code>.</p>

<h3>Welcome to Chapter 19: working inside a real project from the terminal</h3>
<p>Chapters 1 through 8 taught you individual Linux and shell building blocks: files, pipes, text filters, permissions, processes, variables, and environment settings. Chapter 19 puts those pieces together into the exact workflow you use every day as a backend developer — entering a codebase you did not write, reading and editing files without a GUI, running tests, starting servers, filtering long build logs, calling APIs with <code>curl</code> and <code>jq</code>, and querying PostgreSQL with <code>psql</code>.</p>
<p>You can start this chapter right after finishing <strong>Chapters 3, 5, 6, and 8</strong> (only Lesson 19.9 additionally expects Chapter 9 networking). The ten lessons form one continuous chain:</p>
<ul>
<li><strong>19.1 (this lesson)</strong>: orient yourself in an unfamiliar repo and locate code fast (<code>rg</code>, <code>fd</code>, <code>git grep</code>, <code>git log -S</code>, <code>less</code>).</li>
<li><a href="/courses/linux-bash/learn?lessonSlug=lnx-19-2-nano-vim">19.2</a>: edit files safely in the terminal with <code>nano</code> and just enough <code>vim</code>.</li>
<li><a href="/courses/linux-bash/learn?lessonSlug=lnx-19-3-vong-sua-thu">19.3</a>: work in a tight loop — small edit, single test, read error, inspect <code>git diff</code>.</li>
<li><a href="/courses/linux-bash/learn?lessonSlug=lnx-19-4-chay-du-an">19.4</a>: run projects (<code>npm</code>, <code>mvn</code>), pass environment variables, free busy ports, manage background servers.</li>
<li><a href="/courses/linux-bash/learn?lessonSlug=lnx-19-5-ket-qua-dai">19.5</a>: tame long output — find the first error, save logs with <code>tee</code> without losing exit codes, read stack traces.</li>
<li><a href="/courses/linux-bash/learn?lessonSlug=lnx-19-6-curl-jq">19.6</a>: test APIs and parse or build JSON safely using <code>curl</code> + <code>jq</code>.</li>
<li><a href="/courses/linux-bash/learn?lessonSlug=lnx-19-7-psql">19.7</a>: inspect and query PostgreSQL straight from the terminal with <code>psql</code>.</li>
<li><a href="/courses/linux-bash/learn?lessonSlug=lnx-19-8-lab">19.8</a>: Lab 19 — rescue a broken, unfamiliar project using only the terminal.</li>
<li><strong>19.9 — Lab: one keyboard, many machines</strong> (coming later, after Chapter 9): apply the workflow across real remote machines.</li>
<li><a href="/courses/linux-bash/learn?lessonSlug=lnx-19-10-quiz">19.10</a>: Chapter 19 quiz to lock everything in.</li>
</ul>

<div class="callout ok"><p>↪ Previously covered in <a href="/courses/linux-bash/learn?lessonSlug=lnx-2-3-find">Lesson 2.3 (find)</a> and <a href="/courses/linux-bash/learn?lessonSlug=lnx-3-3-grep-regex">Lesson 3.3 (grep &amp; regex)</a>: how <code>find</code> evaluates paths, tests, <code>-prune</code>, and <code>-exec</code>, plus <code>grep</code>'s three regex dialects and core flags. This lesson does not repeat those fundamentals — instead, it focuses on navigating a <strong>real Git codebase</strong>: the five-minute onboarding routine, <code>rg</code>, <code>fd</code>, <code>git grep</code>, <code>git log -S</code>, reading long files with <code>less</code>, and tracing user-visible text directly to the code that produced it.</p></div>

<h3>Create the gio-hang sample project to follow along</h3>
<p>All of Chapter 19 uses the same story: a tiny Node.js project called <strong><code>gio-hang</code></strong> (shopping cart). Each lesson builds its own small copy in its own folder (<code>gio-hang</code> here, <code>gio-hang-2</code> in Lesson 19.2, and so on), so you can start at any lesson and nothing gets overwritten. This one is a shopping-cart API built only with Node's own <code>node:http</code> and <code>node:test</code>, so there is no <code>npm install</code> to run. Run the block below <strong>once</strong>; to start again, first run <code>mv ~/thu-linux/gio-hang ~/thu-linux/gio-hang-cu</code>. It creates <code>~/thu-linux/gio-hang</code> with a four-commit Git history plus realistic ignored files (<code>.env</code>, <code>dist/</code>, <code>node_modules/</code>, <code>debug.log</code>):</p>
<div class="callout warn"><p><strong>On zsh (the Mac default), type this line first:</strong> <code>setopt interactivecomments</code>. When you type at the prompt, zsh does not treat <code>#</code> as a comment by default. Pasting a line such as <code># find text (-n)</code> gives <code>zsh: no matches found: (-n)</code>, and a comment that contains an apostrophe leaves zsh waiting at <code>quote&gt;</code> (press <code>Ctrl-C</code> to leave). The option lasts only for the current window, so type it again in a new one (<a href="/courses/linux-bash/learn?lessonSlug=lnx-0-3-cai-dat">Lesson 0.3</a> shows how to keep it on). Bash does not need this step.</p></div>
<pre><code class="language-bash">mkdir -p ~/thu-linux/gio-hang/src ~/thu-linux/gio-hang/test ~/thu-linux/gio-hang/docs
mkdir -p ~/thu-linux/gio-hang/dist ~/thu-linux/gio-hang/node_modules/fake-logger
cd ~/thu-linux/gio-hang
git init -q -b main
git config user.name "Cuong Dev"
git config user.email "cuong@example.local"

cat &gt; .gitignore &lt;&lt;'EOF'
node_modules/
dist/
.env
*.log
EOF

cat &gt; .env.example &lt;&lt;'EOF'
PORT=21510
CURRENCY=VND
SHIPPING_FLAT_VND=30000
EOF

cat &gt; .editorconfig &lt;&lt;'EOF'
root = true
[*]
indent_style = space
indent_size = 2
EOF

cat &gt; README.md &lt;&lt;'EOF'
# gio-hang — API giỏ hàng mẫu (Chương 19 Linux &amp; Bash)

Dự án Node.js thuần (không cần cài gói ngoài) dùng cho các bài Chương 19.

## Chạy nhanh
- Chạy test: npm test
- Chạy máy chủ: npm start (mặc định cổng 21510, đổi bằng PORT=...)
EOF

cat &gt; package.json &lt;&lt;'EOF'
{
  "name": "gio-hang",
  "version": "1.2.0",
  "type": "module",
  "scripts": {
    "start": "node src/server.js",
    "test": "node --test"
  }
}
EOF

cat &gt; src/messages.js &lt;&lt;'EOF'
export const MESSAGES = {
  INVALID_QTY: '[CART_ERR] Số lượng phải là số nguyên dương',
  PROMO_INVALID: '[CART_ERR] Mã giảm giá không hợp lệ hoặc đã hết hạn',
  ITEM_NOT_FOUND: '[CART_ERR] Không tìm thấy sản phẩm trong giỏ',
};
EOF

cat &gt; src/cart.js &lt;&lt;'EOF'
import { MESSAGES } from './messages.js';

export const PROMO_RATES = {
  TET2026: 0.15,
  FREESHIP10: 0.10,
};

export function createCart() {
  return { items: [], promoCode: null };
}

export function addItem(cart, sku, priceVnd, qty = 1) {
  if (!Number.isInteger(qty) || qty &lt;= 0) {
    throw new Error(MESSAGES.INVALID_QTY);
  }
  const existing = cart.items.find((it) =&gt; it.sku === sku);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.items.push({ sku, priceVnd, qty });
  }
  return cart;
}

export function applyPromo(cart, rawCode) {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!Object.hasOwn(PROMO_RATES, code)) {
    throw new Error(MESSAGES.PROMO_INVALID);
  }
  cart.promoCode = code;
  return cart;
}

export function calcTotal(cart, shippingFlatVnd = 30000) {
  const subtotal = cart.items.reduce((sum, it) =&gt; sum + it.priceVnd * it.qty, 0);
  const rate = cart.promoCode ? (PROMO_RATES[cart.promoCode] || 0) : 0;
  const discount = Math.round(subtotal * rate);
  const shipping = subtotal &gt; 0 ? shippingFlatVnd : 0;
  return { subtotal, discount, shipping, total: subtotal - discount + shipping };
}
EOF

cat &gt; src/server.js &lt;&lt;'EOF'
import http from 'node:http';
import { createCart, addItem, applyPromo, calcTotal } from './cart.js';

// Hardcoded demo token removed in a later commit (never hardcode real secrets)
const LEGACY_INTERNAL_TOKEN = 'DEMO_TOKEN_OLD_999';
const PORT = Number(process.env.PORT || 21510);
const SHIPPING_FLAT_VND = Number(process.env.SHIPPING_FLAT_VND || 30000);

const cart = createCart();

function sendJson(res, status, data) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

export function createServer() {
  return http.createServer((req, res) =&gt; {
    if (req.method === 'GET' &amp;&amp; req.url === '/health') {
      return sendJson(res, 200, { ok: true, service: 'gio-hang' });
    }
    if (req.method === 'GET' &amp;&amp; req.url === '/api/cart') {
      return sendJson(res, 200, {
        ...cart,
        summary: calcTotal(cart, SHIPPING_FLAT_VND),
        hasLegacyToken: Boolean(LEGACY_INTERNAL_TOKEN),
      });
    }
    return sendJson(res, 404, { error: 'Route not found' });
  });
}

if (import.meta.url === 'file://' + process.argv[1]) {
  createServer().listen(PORT, '127.0.0.1', () =&gt; {
    console.log('gio-hang listening on http://127.0.0.1:' + PORT);
  });
}
EOF

cat &gt; test/cart.test.js &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import { createCart, addItem, applyPromo, calcTotal } from '../src/cart.js';

test('adds items and calculates total with shipping', () =&gt; {
  const cart = createCart();
  addItem(cart, 'AO-THUN-01', 150000, 2);
  const res = calcTotal(cart, 30000);
  assert.equal(res.subtotal, 300000);
  assert.equal(res.total, 330000);
});

test('applies valid promo code', () =&gt; {
  const cart = createCart();
  addItem(cart, 'MU-LUOI-02', 200000, 1);
  applyPromo(cart, 'FREESHIP10');
  const res = calcTotal(cart, 30000);
  assert.equal(res.discount, 20000);
  assert.equal(res.total, 210000);
});
EOF

cat &gt; docs/changelog.txt &lt;&lt;'EOF'
# Nhật ký phát hành gio-hang (dùng để tập đọc tệp dài bằng less)
2026-10-01 v1.0.0  Khởi tạo khung API giỏ hàng với node:http và node:test
2026-10-03 v1.0.1  Thêm route GET /health kiểm tra sống
2026-10-05 v1.0.2  Thêm hàm calcTotal tính tạm tính và phí giao hàng cố định
2026-10-08 v1.0.3  Gom chuỗi thông báo lỗi người dùng về src/messages.js
2026-10-12 v1.1.0  Thêm hỗ trợ mã giảm giá applyPromo cho đơn hàng
2026-10-15 v1.1.1  Sửa lỗi cộng dồn số lượng khi thêm trùng mã SKU
2026-10-18 v1.1.2  Chuẩn hoá mã giảm giá về chữ in hoa và cắt khoảng trắng
2026-10-20 v1.1.3  Bổ sung kiểm tra số lượng phải là số nguyên dương
2026-10-25 v1.1.4  Đọc cổng PORT và phí giao hàng SHIPPING_FLAT_VND từ biến môi trường
2026-11-01 v1.2.0  Giới hạn tối đa 20 sản phẩm mỗi giỏ hàng để tránh đơn bất thường
2026-11-05 v1.2.1  Gỡ token cứng cũ khỏi src/server.js để không lộ cấu hình nội bộ
2026-11-10 v1.2.2  Ngừng áp dụng mã khuyến mãi dịp Tết sau khi hết chiến dịch
EOF
for i in $(seq 13 60); do
  printf '2026-11-%02d note   Ghi chú vận hành số %02d — kiểm tra tải giỏ hàng lúc cao điểm với dòng dài để thử cờ less -S khi không muốn tự xuống dòng&#92;n' "$(( (i % 28) + 1 ))" "$i" &gt;&gt; docs/changelog.txt
done

git add . &amp;&amp; git commit -q -m "init: scaffold gio-hang cart API"

# Commit 2: add 20-item limit
cat &gt; src/messages.js &lt;&lt;'EOF'
export const MESSAGES = {
  INVALID_QTY: '[CART_ERR] Số lượng phải là số nguyên dương',
  MAX_ITEMS_EXCEEDED: '[CART_ERR] Giỏ hàng vượt quá 20 sản phẩm',
  PROMO_INVALID: '[CART_ERR] Mã giảm giá không hợp lệ hoặc đã hết hạn',
  ITEM_NOT_FOUND: '[CART_ERR] Không tìm thấy sản phẩm trong giỏ',
};
EOF

cat &gt; src/cart.js &lt;&lt;'EOF'
import { MESSAGES } from './messages.js';

export const MAX_ITEMS = 20;

export const PROMO_RATES = {
  TET2026: 0.15,
  FREESHIP10: 0.10,
};

export function createCart() {
  return { items: [], promoCode: null };
}

export function addItem(cart, sku, priceVnd, qty = 1) {
  if (!Number.isInteger(qty) || qty &lt;= 0) {
    throw new Error(MESSAGES.INVALID_QTY);
  }
  const currentCount = cart.items.reduce((sum, it) =&gt; sum + it.qty, 0);
  if (currentCount + qty &gt; MAX_ITEMS) {
    throw new Error(MESSAGES.MAX_ITEMS_EXCEEDED);
  }
  const existing = cart.items.find((it) =&gt; it.sku === sku);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.items.push({ sku, priceVnd, qty });
  }
  return cart;
}

export function applyPromo(cart, rawCode) {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!Object.hasOwn(PROMO_RATES, code)) {
    throw new Error(MESSAGES.PROMO_INVALID);
  }
  cart.promoCode = code;
  return cart;
}

export function calcTotal(cart, shippingFlatVnd = 30000) {
  const subtotal = cart.items.reduce((sum, it) =&gt; sum + it.priceVnd * it.qty, 0);
  const rate = cart.promoCode ? (PROMO_RATES[cart.promoCode] || 0) : 0;
  const discount = Math.round(subtotal * rate);
  const shipping = subtotal &gt; 0 ? shippingFlatVnd : 0;
  return { subtotal, discount, shipping, total: subtotal - discount + shipping };
}
EOF

cat &gt;&gt; test/cart.test.js &lt;&lt;'EOF'

test('rejects adding more than MAX_ITEMS items', () =&gt; {
  const cart = createCart();
  addItem(cart, 'AO-THUN-01', 150000, 15);
  assert.throws(() =&gt; addItem(cart, 'MU-LUOI-02', 200000, 6), /Giỏ hàng vượt quá 20 sản phẩm/);
});
EOF

git add src/messages.js src/cart.js test/cart.test.js
git commit -q -m "feat: enforce 20-item cart limit with clear error message"

# Commit 3: remove hardcoded token from src/server.js
cat &gt; src/server.js &lt;&lt;'EOF'
import http from 'node:http';
import { createCart, addItem, applyPromo, calcTotal } from './cart.js';

const PORT = Number(process.env.PORT || 21510);
const SHIPPING_FLAT_VND = Number(process.env.SHIPPING_FLAT_VND || 30000);

const cart = createCart();

function sendJson(res, status, data) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

export function createServer() {
  return http.createServer((req, res) =&gt; {
    if (req.method === 'GET' &amp;&amp; req.url === '/health') {
      return sendJson(res, 200, { ok: true, service: 'gio-hang' });
    }
    if (req.method === 'GET' &amp;&amp; req.url === '/api/cart') {
      return sendJson(res, 200, {
        ...cart,
        summary: calcTotal(cart, SHIPPING_FLAT_VND),
      });
    }
    return sendJson(res, 404, { error: 'Route not found' });
  });
}

if (import.meta.url === 'file://' + process.argv[1]) {
  createServer().listen(PORT, '127.0.0.1', () =&gt; {
    console.log('gio-hang listening on http://127.0.0.1:' + PORT);
  });
}
EOF

git add src/server.js &amp;&amp; git commit -q -m "chore: remove hardcoded legacy token from server.js"

# Commit 4: retire expired TET2026 promo code
sed -i.bak '/TET2026/d' src/cart.js &amp;&amp; rm -f src/cart.js.bak
git add src/cart.js &amp;&amp; git commit -q -m "fix: retire expired TET2026 promo code"

# Ignored files you always meet in a real repo
cat &gt; .env &lt;&lt;'EOF'
PORT=21510
CURRENCY=VND
SHIPPING_FLAT_VND=25000
EOF

cat &gt; dist/bundle.js &lt;&lt;'EOF'
// Auto-generated build output — ignored by .gitignore
function applyPromo(c, code) { return c; }
const SHIPPING_FLAT_VND = 30000;
EOF

cat &gt; node_modules/fake-logger/index.js &lt;&lt;'EOF'
// Simulated third-party package — ignored by .gitignore
export function logPromo(code) { return 'applyPromo:' + code; }
EOF

cat &gt; debug.log &lt;&lt;'EOF'
2026-11-10 17:01:02 INFO applyPromo called for FREESHIP10
2026-11-10 17:01:05 WARN applyPromo rejected TET2026
EOF</code></pre>
<p><em>Note on Windows:</em> on Windows, run all commands in this chapter inside Git Bash or WSL2 — see <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-3-windows-wsl2">Lesson 15.3</a>.</p>

<h3>The first five minutes in an unfamiliar project</h3>
<p>When someone hands you a brand-new repository on day one of an internship or an incident, resist the urge to dive straight into random files under <code>src/</code>. Think of it like walking onto a construction site: first you read the site map posted at the gate before stepping into individual rooms. Five quick commands give you almost everything you need to know:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">ls -la</span><span class="lz-d">See the root layout, including hidden dotfiles (<code>.env</code>, <code>.gitignore</code>, <code>.git</code>) and config files that identify the tech stack.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">git status &amp; git log</span><span class="lz-d">Check which branch you are on, whether uncommitted edits exist, and what teammates changed in the last 10 commits.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">README.md</span><span class="lz-d">Read how the authors intended you to set up, configure, and run the service (even if slightly outdated, it reveals conventions).</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">package.json / pom.xml</span><span class="lz-d">Read the project's ID card: language runtime, dependencies, and exact commands to start, build, and test.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Run existing tests</span><span class="lz-d">Establish a baseline before editing anything so you know whether a failure is yours or was already broken.</span></div>
</div>

<p>Run the first-five-minutes sequence inside <code>gio-hang</code>:</p>
<pre><code class="language-bash">ls -la
git status
git log --oneline -10
cat README.md
cat package.json
node --test</code></pre>
<div class="out">total 56
drwxr-xr-x@ 15 admin  wheel  480 Dec 28 10:07 .
drwxr-xr-x@  3 admin  wheel   96 Dec 28 10:07 ..
-rw-r--r--@  1 admin  wheel   53 Dec 28 10:07 .editorconfig
-rw-r--r--@  1 admin  wheel   48 Dec 28 10:07 .env
-rw-r--r--@  1 admin  wheel   48 Dec 28 10:07 .env.example
drwxr-xr-x@ 12 admin  wheel  384 Dec 28 10:07 .git
-rw-r--r--@  1 admin  wheel   31 Dec 28 10:07 .gitignore
-rw-r--r--@  1 admin  wheel  111 Dec 28 10:07 debug.log
drwxr-xr-x@  3 admin  wheel   96 Dec 28 10:07 dist
drwxr-xr-x@  3 admin  wheel   96 Dec 28 10:07 docs
drwxr-xr-x@  3 admin  wheel   96 Dec 28 10:07 node_modules
-rw-r--r--@  1 admin  wheel  148 Dec 28 10:07 package.json
-rw-r--r--@  1 admin  wheel  280 Dec 28 10:07 README.md
drwxr-xr-x@  5 admin  wheel  160 Dec 28 10:07 src
drwxr-xr-x@  3 admin  wheel   96 Dec 28 10:07 test
On branch main
nothing to commit, working tree clean
2b055a1 fix: retire expired TET2026 promo code
3829f49 chore: remove hardcoded legacy token from server.js
3e4796d feat: enforce 20-item cart limit with clear error message
ad2dffd init: scaffold gio-hang cart API
# gio-hang — API giỏ hàng mẫu (Chương 19 Linux &amp; Bash)

Dự án Node.js thuần (không cần cài gói ngoài) dùng cho các bài Chương 19.

## Chạy nhanh
- Chạy test: npm test
- Chạy máy chủ: npm start (mặc định cổng 21510, đổi bằng PORT=...)
{
  "name": "gio-hang",
  "version": "1.2.0",
  "type": "module",
  "scripts": {
    "start": "node src/server.js",
    "test": "node --test"
  }
}
✔ adds items and calculates total with shipping (0.509125ms)
✔ applies valid promo code (0.091458ms)
✔ rejects adding more than MAX_ITEMS items (0.219625ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 73.457792</div>
<p><em>(Run on the Mac this lesson was written on: macOS arm64, Node 26.8.1 — usernames, timestamps, commit hashes, and test durations will differ on your machine.)</em></p>
<p>Look at what you read in 30 seconds without opening a single source file: <code>ls -la</code> (<code>-l</code> = long format, <code>-a</code> = all files including hidden dotfiles starting with <code>.</code>) reveals <code>package.json</code>, <code>.env.example</code>, <code>src/</code>, and <code>test/</code>. <code>git status</code> confirms a clean <code>main</code> branch. <code>git log --oneline -10</code> shows the last ten commits in one line each — immediately telling you the most recent changes touched the 20-item limit and the retired <code>TET2026</code> promo code. And <code>package.json</code> tells you this is an ES module Node.js service (<code>"type": "module"</code>) whose entry point is <code>src/server.js</code> and whose test suite runs via <code>node --test</code>.</p>
<p>What if the project is Java / Spring Boot instead of Node.js? The root file changes, not the habit: look for <strong><code>pom.xml</code></strong> (Maven) or <strong><code>build.gradle</code></strong> (Gradle). Inside <code>pom.xml</code>, check <code>&lt;java.version&gt;</code> or <code>&lt;maven.compiler.release&gt;</code>, <code>&lt;parent&gt;</code> (Spring Boot version), and <code>&lt;dependencies&gt;</code> (web, JPA, PostgreSQL, Redis). You immediately know the runtime and build tool before reading a single <code>.java</code> file. For a deeper guide on mapping large legacy repositories, see <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-2-1-ban-do-thu-muc">Legacy Code Lesson 2.1</a>.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Root ID card</span><span class="lz-v"><code>README.md</code>, <code>package.json</code> (Node.js) or <code>pom.xml</code> (Java/Maven), <code>Dockerfile</code>, <code>docker-compose.yml</code> — tells you what the project is and how to run it.</span></div>
<div class="lz-layer"><span class="lz-k">Source code</span><span class="lz-v"><code>src/</code> (or <code>src/main/java/</code> in Spring Boot) — routes, controllers, services, business rules, and user-facing messages.</span></div>
<div class="lz-layer"><span class="lz-k">Automated tests</span><span class="lz-v"><code>test/</code> or <code>src/test/</code> — living examples of how functions are called and what outputs are expected.</span></div>
<div class="lz-layer"><span class="lz-k">Hidden &amp; ignored</span><span class="lz-v"><code>.env</code>, <code>.github/</code>, <code>node_modules/</code>, <code>dist/</code>, <code>target/</code>, <code>*.log</code> — config, dependencies, and build artifacts skipped by <code>rg</code> and <code>git grep</code> by default.</span></div>
<div class="lz-layer"><span class="lz-k">Git history</span><span class="lz-v"><code>.git/</code> — every past commit, diff, and deleted line; searchable with <code>git log -S</code> even after code is removed.</span></div>
</div>

<div class="note-ct">On <strong>cuongthai.com</strong>, the repository combines a Next.js frontend, an Express + TypeScript backend, Prisma schema for PostgreSQL, Redis, nginx config, and Docker Compose files. Walking into that repo for the first time with <code>ls -la</code> and reading <code>package.json</code> scripts plus <code>docker-compose.yml</code> tells you the whole architecture in minutes.</div>

<h3>Searching text inside a codebase: rg (ripgrep) vs grep -rn</h3>
<p>Think of searching a repository like digging through a massive office filing cabinet for one invoice number. Plain <code>grep -rn</code> opens <em>every single drawer</em> — including the recycling bin (<code>dist/</code>), the archive room (<code>.git/</code>), and fifty boxes of vendor catalogs nobody wrote (<code>node_modules/</code>). <strong><code>rg</code> (ripgrep)</strong> is a modern search tool built specifically for codebases. It is dramatically faster and cleaner for four concrete reasons:</p>
<ol>
<li><strong>Automatic <code>.gitignore</code> awareness</strong>: skips <code>node_modules/</code>, <code>dist/</code>, <code>target/</code>, and <code>*.log</code> without typing long <code>--exclude-dir</code> flags.</li>
<li><strong>Skips hidden files and binary files</strong> by default, so it never dumps gibberish from images or compiled binaries onto your terminal.</li>
<li><strong>Recursive and line-numbered by default</strong>: typing <code>rg applyPromo</code> automatically searches the current directory tree and prints file names with line numbers.</li>
<li><strong>Multi-threaded</strong>: searches directories across CPU cores in parallel.</li>
</ol>

<p>Here are the <code>rg</code> flags you will use every single day — memorize the English word behind each letter so you never have to guess:</p>
<table>
<thead><tr><th>Flag</th><th>Stands for</th><th>What it does</th><th>Example</th></tr></thead>
<tbody>
<tr><td><code>-n</code></td><td>line <strong>n</strong>umber</td><td>Show line numbers (default when output goes to terminal; add explicitly in pipes)</td><td><code>rg -n "applyPromo"</code></td></tr>
<tr><td><code>-i</code></td><td><strong>i</strong>gnore case</td><td>Match uppercase and lowercase alike</td><td><code>rg -i "max_items"</code></td></tr>
<tr><td><code>-w</code></td><td><strong>w</strong>ord regexp</td><td>Match whole word only (<code>cart</code> will not match <code>createCart</code>)</td><td><code>rg -w "cart" src/</code></td></tr>
<tr><td><code>-F</code></td><td><strong>F</strong>ixed strings</td><td>Treat pattern as literal text — disable regex special characters like <code>.</code> <code>[</code> <code>(</code></td><td><code>rg -F "[CART_ERR]"</code></td></tr>
<tr><td><code>-l</code></td><td>files with matches (<strong>l</strong>ist)</td><td>Print only matching file paths, not the lines</td><td><code>rg -l "applyPromo"</code></td></tr>
<tr><td><code>-g</code></td><td><strong>g</strong>lob</td><td>Include or exclude file patterns (prefix <code>!</code> to exclude)</td><td><code>rg -g '*.js' -g '!*.test.js' "MAX_ITEMS"</code></td></tr>
<tr><td><code>-t</code></td><td><strong>t</strong>ype</td><td>Filter by built-in file type (<code>js</code>, <code>ts</code>, <code>java</code>, <code>json</code>, <code>md</code>)</td><td><code>rg -t js "applyPromo"</code></td></tr>
<tr><td><code>-C N</code></td><td><strong>C</strong>ontext</td><td>Show <code>N</code> lines before AND after each match</td><td><code>rg -C 2 "PROMO_INVALID"</code></td></tr>
<tr><td><code>-A N</code> / <code>-B N</code></td><td><strong>A</strong>fter / <strong>B</strong>efore</td><td>Show <code>N</code> lines after / before each match</td><td><code>rg -B 1 -A 3 "MAX_ITEMS"</code></td></tr>
<tr><td><code>--hidden</code></td><td>hidden files</td><td>Also search dotfiles like <code>.env.example</code> and <code>.github/workflows/</code></td><td><code>rg --hidden "PORT"</code></td></tr>
<tr><td><code>-u</code> / <code>-uu</code> / <code>-uuu</code></td><td><strong>u</strong>nrestricted</td><td>Peel back ignore rules layer by layer: <code>-u</code> ignores <code>.gitignore</code>; <code>-uu</code> adds hidden files; <code>-uuu</code> adds binary files</td><td><code>rg -uu "SHIPPING_FLAT_VND"</code></td></tr>
</tbody>
</table>

<p>Common daily <code>rg</code> commands on <code>gio-hang</code>:</p>
<pre><code class="language-bash"># Search recursively, skipping node_modules, dist, .env, debug.log automatically
rg -n "applyPromo"

# Whole word inside JS files only, excluding tests
rg -w -g '*.js' -g '!*.test.js' "cart"

# Literal string containing brackets (no regex surprises)
rg -F "[CART_ERR]"

# Peel back .gitignore + hidden filters to also inspect .env
rg -uu "SHIPPING_FLAT_VND"</code></pre>
<p>Neither macOS nor Linux ships with <code>rg</code>. Install it with <code>brew install ripgrep</code> on macOS, <code>sudo dnf install ripgrep</code> on Fedora, or <code>sudo apt install ripgrep</code> on Debian/Ubuntu. Here is the first command and the last one, run on <code>gio-hang</code>:</p>
<pre><code class="language-bash">rg --sort path -n "applyPromo" .
rg --sort path -n -uu "SHIPPING_FLAT_VND" .</code></pre>
<div class="out">./docs/changelog.txt:6:2026-10-12 v1.1.0  Thêm hỗ trợ mã giảm giá applyPromo cho đơn hàng
./src/cart.js:30:export function applyPromo(cart, rawCode) {
./src/server.js:2:import { createCart, addItem, applyPromo, calcTotal } from './cart.js';
./test/cart.test.js:3:import { createCart, addItem, applyPromo, calcTotal } from '../src/cart.js';
./test/cart.test.js:16:  applyPromo(cart, 'FREESHIP10');
./.env:3:SHIPPING_FLAT_VND=25000
./.env.example:3:SHIPPING_FLAT_VND=30000
./dist/bundle.js:3:const SHIPPING_FLAT_VND = 30000;
./docs/changelog.txt:10:2026-10-25 v1.1.4  Đọc cổng PORT và phí giao hàng SHIPPING_FLAT_VND từ biến môi trường
./src/server.js:5:const SHIPPING_FLAT_VND = Number(process.env.SHIPPING_FLAT_VND || 30000);
./src/server.js:22:        summary: calcTotal(cart, SHIPPING_FLAT_VND),</div>
<p>The first five lines come from <code>applyPromo</code>: only real source files. The six lines after them come from <code>-uu</code>, and now <code>.env</code> and <code>dist/bundle.js</code> show up as well. Two small things: <code>--sort path</code> only keeps the order stable (without it, the files come out in whatever order the threads finish), and the <code>.</code> means "start here". At the prompt you may leave the <code>.</code> out, and <code>rg</code> then prints each file name once as a heading. Inside a script, always write it: without a path <code>rg</code> may wait for input from the pipe and seem to hang.</p>

<p>Now see with your own eyes why plain <code>grep -rn</code> buries you in noise compared to a repo-aware search like <code>git grep</code> (which applies the same clean filtering philosophy as <code>rg</code>):</p>
<pre><code class="language-bash">grep -rn "applyPromo" .
git grep -n "applyPromo"</code></pre>
<div class="out">./test/cart.test.js:3:import { createCart, addItem, applyPromo, calcTotal } from '../src/cart.js';
./test/cart.test.js:16:  applyPromo(cart, 'FREESHIP10');
./dist/bundle.js:2:function applyPromo(c, code) { return c; }
./node_modules/fake-logger/index.js:2:export function logPromo(code) { return 'applyPromo:' + code; }
./docs/changelog.txt:6:2026-10-12 v1.1.0  Thêm hỗ trợ mã giảm giá applyPromo cho đơn hàng
./debug.log:1:2026-11-10 17:01:02 INFO applyPromo called for FREESHIP10
./debug.log:2:2026-11-10 17:01:05 WARN applyPromo rejected TET2026
./src/cart.js:30:export function applyPromo(cart, rawCode) {
./src/server.js:2:import { createCart, addItem, applyPromo, calcTotal } from './cart.js';</div>
<p>Look at the <code>grep -rn</code> output above: even in our tiny toy repo, it already dragged in <code>dist/bundle.js</code>, <code>node_modules/fake-logger/index.js</code>, and <code>debug.log</code>. In a real Next.js or Spring Boot repository, <code>node_modules/</code> or <code>target/</code> can hold tens of thousands of files, and the real matches drown in them. Now compare that with <code>git grep -n "applyPromo"</code> on the exact same folder:</p>
<div class="out">docs/changelog.txt:6:2026-10-12 v1.1.0  Thêm hỗ trợ mã giảm giá applyPromo cho đơn hàng
src/cart.js:30:export function applyPromo(cart, rawCode) {
src/server.js:2:import { createCart, addItem, applyPromo, calcTotal } from './cart.js';
test/cart.test.js:3:import { createCart, addItem, applyPromo, calcTotal } from '../src/cart.js';
test/cart.test.js:16:  applyPromo(cart, 'FREESHIP10');</div>
<p>Zero build artifacts, zero <code>node_modules</code>, zero log noise — only the files your team actually maintains.</p>

<h3>Finding filenames: fd, find and the rg --files trick</h3>
<p>Sometimes you do not want to search <em>inside</em> files — you just want to find a file by name (like "where is the cart test file?" or "list every <code>.js</code> source file"). Classic <code>find</code> works everywhere, as you learned in <a href="/courses/linux-bash/learn?lessonSlug=lnx-2-3-find">Lesson 2.3</a>, but its syntax is verbose and by default it crawls straight into <code>node_modules/</code>, <code>dist/</code>, and <code>.git/</code>.</p>
<p><strong><code>fd</code></strong> is to <code>find</code> what <code>rg</code> is to <code>grep</code>: simple syntax, parallel, smart-case by default (case-insensitive unless your pattern contains an uppercase letter), and automatically respects <code>.gitignore</code> while skipping hidden files.</p>
<pre><code class="language-bash"># Find any file or folder whose name contains "cart"
fd cart

# Find only files (-t f) with extension .js (-e js)
fd -t f -e js

# Include hidden files (-H) and gitignored files (-I)
fd -HI env</code></pre>
<p><em>(These <code>fd</code> commands were not run for this lesson: <code>fd</code> is not preinstalled on macOS or Fedora. Install with <code>brew install fd</code> on macOS, <code>sudo dnf install fd-find</code> on Fedora, or <code>sudo apt install fd-find</code> on Debian/Ubuntu — note the classic Debian/Ubuntu quirk: the installed command is named <strong><code>fdfind</code></strong>, not <code>fd</code>. The same searches are run for real right below using <code>find</code> and <code>git ls-files</code>.)</em></p>

<p><strong>What if a server or teammate's machine does not have <code>fd</code>?</strong> You have two clean fallbacks that still respect <code>.gitignore</code>:</p>
<ul>
<li>If <code>rg</code> is installed: <code>rg --files | rg cart</code> (or <code>rg --files -g '*cart*'</code>). <code>rg --files</code> lists every file <code>rg</code> would search — already respecting <code>.gitignore</code>!</li>
<li>If only <code>git</code> is installed: <code>git ls-files '*cart*'</code> lists tracked files matching the pattern instantly.</li>
<li>If neither is available (a bare container outside Git): fall back to <code>find</code> with <code>-prune</code> (and remember on macOS BSD <code>find</code>, you MUST always pass the starting path <code>.</code> first).</li>
</ul>

<p>Compare raw <code>find</code>, pruned <code>find</code>, and <code>git ls-files</code> on <code>gio-hang</code>:</p>
<pre><code class="language-bash">find . -name '*.js' | sort
find . &#92;( -name .git -o -name node_modules -o -name dist &#92;) -prune -o -name '*.js' -print | sort
git ls-files '*cart*'</code></pre>
<div class="out">./dist/bundle.js
./node_modules/fake-logger/index.js
./src/cart.js
./src/messages.js
./src/server.js
./test/cart.test.js</div>
<p>Raw <code>find</code> pulled in <code>dist/bundle.js</code> and <code>node_modules/fake-logger/index.js</code>. With <code>-prune</code> or <code>git ls-files</code>, you get only real project files:</p>
<div class="out">./src/cart.js
./src/messages.js
./src/server.js
./test/cart.test.js</div>
<div class="out">src/cart.js
test/cart.test.js</div>

<h3>When rg is not installed: git grep and history search with git log -S</h3>
<p>On production VPS servers, CI runners, or freshly provisioned company laptops, <code>rg</code> and <code>fd</code> are often missing. Yet <strong><code>git</code> is almost always installed</strong>. That makes <code>git grep</code> your reliable zero-install backup inside any Git repository.</p>
<p><code>git grep</code> shares nearly the same daily flags as <code>grep</code> and <code>rg</code> — and adds one superpower neither has: it can search an <strong>older commit</strong> directly without switching branches!</p>
<pre><code class="language-bash"># Case-insensitive search (-i) with line numbers (-n)
git grep -n -i "max_items"

# Whole word (-w) restricted to src/
git grep -n -w "cart" src/

# List only matching file names (-l)
git grep -l "applyPromo"

# Show 2 lines of context (-C 2) around a match
git grep -n -C 2 "PROMO_INVALID" src/cart.js

# Search one commit back (HEAD~1) without checking it out!
git grep -n "TET2026" HEAD~1</code></pre>
<div class="out">src/cart.js:3:export const MAX_ITEMS = 20;
src/cart.js:18:  if (currentCount + qty &gt; MAX_ITEMS) {
src/cart.js:19:    throw new Error(MESSAGES.MAX_ITEMS_EXCEEDED);
src/messages.js:3:  MAX_ITEMS_EXCEEDED: '[CART_ERR] Giỏ hàng vượt quá 20 sản phẩm',
test/cart.test.js:22:test('rejects adding more than MAX_ITEMS items', () =&gt; {</div>
<p>Look at <code>git grep -n -C 2 "PROMO_INVALID" src/cart.js</code> and <code>git grep -n "TET2026" HEAD~1</code>:</p>
<div class="out">src/cart.js-31-  const code = String(rawCode || '').trim().toUpperCase();
src/cart.js-32-  if (!Object.hasOwn(PROMO_RATES, code)) {
src/cart.js:33:    throw new Error(MESSAGES.PROMO_INVALID);
src/cart.js-34-  }
src/cart.js-35-  cart.promoCode = code;</div>
<div class="out">HEAD~1:src/cart.js:6:  TET2026: 0.15,</div>
<p>Notice the subtle visual cue in the context output: the matching line uses a colon (<code>src/cart.js:33:</code>), while surrounding context lines use a hyphen (<code>src/cart.js-31-</code>). That makes your eye jump straight to the exact hit.</p>

<h4>Digging into Git history with <code>git log -S</code> (the pickaxe)</h4>
<p>Now imagine a customer writes to support: <em>"Yesterday promo code <code>TET2026</code> worked, today it says invalid!"</em> You search the current codebase and find nothing. Did the code ever exist, or who removed it and why? That is what <strong><code>git log -S "&lt;string&gt;"</code></strong> (nicknamed the <em>pickaxe</em> — like an archaeologist's pickaxe digging through layers of soil) is built for: it finds every commit where the count of that exact string increased or decreased.</p>
<pre><code class="language-bash">git grep -n "TET2026" || echo "(không thấy trong mã hiện tại, mã thoát $?)"
git log -S "TET2026" --oneline
git log -S "TET2026" -p -n 1</code></pre>
<div class="out">(không thấy trong mã hiện tại, mã thoát 1)
2b055a1 fix: retire expired TET2026 promo code
ad2dffd init: scaffold gio-hang cart API
commit 2b055a114148a01c3613e803148cbd1f98782eae
Author: Cuong Dev &lt;cuong@example.local&gt;
Date:   Tue Nov 10 16:40:00 2026 +0700

    fix: retire expired TET2026 promo code

diff --git a/src/cart.js b/src/cart.js
index 2c1e7b0..48e45c3 100644
--- a/src/cart.js
+++ b/src/cart.js
@@ -3,7 +3,6 @@ import { MESSAGES } from './messages.js';
 export const MAX_ITEMS = 20;
 
 export const PROMO_RATES = {
-  TET2026: 0.15,
   FREESHIP10: 0.10,
 };</div>
<p>In two seconds you have the complete answer: <code>TET2026</code> was not a bug — commit <code>2b055a1</code> intentionally retired it after the campaign ended. (Want to go deeper into Git archaeology? Read <a href="/courses/git/learn?lessonSlug=git-2-3-blame-va-pickaxe">Git Lesson 2.3: blame &amp; pickaxe</a>.)</p>

<div class="callout warn"><p><strong>Security angle — attackers use <code>git log -S</code> too.</strong> Suppose a teammate accidentally commits an API token or database password into <code>src/server.js</code>, notices five minutes later, deletes that line, and pushes a second commit. Searching the current code finds nothing — yet the secret is <em>still sitting in plain text inside Git history</em>. Automated scanners crawl public repositories specifically hunting deleted secrets in past commits. Verify this on our demo token <code>DEMO_TOKEN_OLD_999</code>:</p></div>
<pre><code class="language-bash">git grep "DEMO_TOKEN_OLD_999" || echo "(không thấy trong mã hiện tại)"
git log -S "DEMO_TOKEN_OLD_999" --oneline</code></pre>
<div class="out">(không thấy trong mã hiện tại)
3829f49 chore: remove hardcoded legacy token from server.js
ad2dffd init: scaffold gio-hang cart API</div>
<p><strong>The rule at work:</strong> if a real password, R2 key, or API token ever touches a Git commit that gets pushed, deleting the line in a new commit does <strong>not</strong> protect you. You must immediately <strong>rotate/revoke the leaked credential</strong> (and scrub history if needed, though rotation always comes first).</p>

<h3>Reading long files without flooding your screen: less</h3>
<p>Once <code>rg</code> or <code>git grep</code> points you to a 600-line file or a 200 MB log file, do <strong>not</strong> run <code>cat</code> — <code>cat</code> dumps the entire file at once and scrolls the top right off your screen. Open it with <strong><code>less</code></strong> (a <em>pager</em> — a program that shows one screenful at a time without loading the whole file into RAM upfront).</p>
<p>Start <code>less</code> with the right flags for the job:</p>
<table>
<thead><tr><th>Command</th><th>Flag meaning</th><th>When to use it</th></tr></thead>
<tbody>
<tr><td><code>less -N docs/changelog.txt</code></td><td><code>-N</code> = line <strong>N</strong>umbers</td><td>Reading source code or logs when you need exact line numbers to quote to teammates</td></tr>
<tr><td><code>less -S docs/changelog.txt</code></td><td><code>-S</code> = chop long lines (<strong>S</strong>ingle line, no wrap)</td><td>Reading wide tables, SQL outputs, or long log lines — scroll left/right with arrow keys instead of tangled wrapped lines</td></tr>
<tr><td><code>rg --color=always "cart" | less -R</code></td><td><code>-R</code> = <strong>R</strong>aw color escape codes</td><td>Piping colored output from <code>rg</code> or <code>git diff --color=always</code> into <code>less</code> so colors render cleanly instead of garbled <code>[31m</code> codes</td></tr>
<tr><td><code>less +F debug.log</code></td><td><code>+F</code> = <strong>F</strong>ollow (like <code>tail -f</code>)</td><td>Watching a live log file grow; press <code>Ctrl-C</code> to pause and search backward with <code>?</code>, then press <code>F</code> to resume following!</td></tr>
</tbody>
</table>

<p>Inside <code>less</code>, it is an interactive full-screen viewer (so we describe each keypress below rather than capturing static terminal output). Only eight keys cover almost everything you will ever need:</p>
<table>
<thead><tr><th>Key</th><th>Action</th><th>Memory aid</th></tr></thead>
<tbody>
<tr><td><code>Space</code> / <code>b</code></td><td>Page down / Page <strong>b</strong>ack up</td><td>Spacebar = next page; <code>b</code> = back</td></tr>
<tr><td><code>g</code> / <code>G</code></td><td>Jump to very top / very bottom of file</td><td>lowercase <code>g</code> = top; SHIFT+<code>G</code> = bottom</td></tr>
<tr><td><code>/pattern</code> + Enter</td><td>Search <strong>forward</strong> for <code>pattern</code></td><td>Same forward slash used in <code>vim</code> and <code>man</code></td></tr>
<tr><td><code>?pattern</code> + Enter</td><td>Search <strong>backward</strong> (upward) — huge for reading logs from the bottom up</td><td>Question mark searches upward</td></tr>
<tr><td><code>n</code> / <code>N</code></td><td>Jump to <strong>n</strong>ext match / previous match (opposite direction)</td><td><code>n</code> = next; SHIFT+<code>N</code> = reverse</td></tr>
<tr><td><code>q</code></td><td><strong>Q</strong>uit back to the shell prompt</td><td>Never panic with <code>Ctrl-Z</code>; just press <code>q</code></td></tr>
</tbody>
</table>

<p>Try opening <code>docs/changelog.txt</code> on your own machine with <code>less -NS docs/changelog.txt</code>: you will see line numbers on the left (similar to what <code>nl -ba docs/changelog.txt | head -n 5</code> prints below) and long lines neatly un-wrapped so you can scroll sideways with the right-arrow key, type <code>/v1.2</code> + Enter to jump straight to version 1.2, press <code>n</code> to cycle matches, <code>G</code> for the bottom, <code>g</code> for the top, and <code>q</code> to exit:</p>
<pre><code class="language-bash">nl -ba docs/changelog.txt | head -n 5</code></pre>
<div class="out">     1	# Nhật ký phát hành gio-hang (dùng để tập đọc tệp dài bằng less)
     2	2026-10-01 v1.0.0  Khởi tạo khung API giỏ hàng với node:http và node:test
     3	2026-10-03 v1.0.1  Thêm route GET /health kiểm tra sống
     4	2026-10-05 v1.0.2  Thêm hàm calcTotal tính tạm tính và phí giao hàng cố định
     5	2026-10-08 v1.0.3  Gom chuỗi thông báo lỗi người dùng về src/messages.js</div>

<h3>Tracing a visible screen message to the exact line of code</h3>
<p>This is the single skill that makes a junior developer feel like a magician on day one. A tester sends you a screenshot showing an error banner: <em>"Giỏ hàng vượt quá 20 sản phẩm"</em> — and asks whether the business limit can be raised to 30. You have never read this repo before. How do you find the exact rule in under 30 seconds?</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Search the exact visible text with -F</div><div class="lz-nsub">Run <code>rg -F "Giỏ hàng vượt quá 20 sản phẩm"</code> (or <code>git grep -n -F ...</code>). Usually lands in a message catalog, translation file, or UI component.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Grab the constant or key name, search with -w</div><div class="lz-nsub">Copy the identifier (<code>MAX_ITEMS_EXCEEDED</code>) and run <code>rg -w "MAX_ITEMS_EXCEEDED"</code> to jump from the text catalog to the business logic that throws it.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Read surrounding context with -C or less -N</div><div class="lz-nsub">Inspect 4–10 lines around the hit to see the exact condition (<code>currentCount + qty &gt; MAX_ITEMS</code>) and locate where <code>MAX_ITEMS</code> is defined.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Check history with git log -S before changing</div><div class="lz-nsub">Before editing a limit, check why it was set to 20 — there might be a ticket, abuse issue, or test verifying that exact number.</div></div></div>
</div>

<p>Watch all three live search hops on <code>gio-hang</code>:</p>
<pre><code class="language-bash"># Hop 1: find the user-visible string literally (-F)
git grep -n -F "Giỏ hàng vượt quá 20 sản phẩm"

# Hop 2: follow the constant name (-w = whole word)
git grep -n -w "MAX_ITEMS_EXCEEDED"

# Hop 3: inspect 4 lines of context around the throw
git grep -n -C 4 "MAX_ITEMS_EXCEEDED" src/cart.js</code></pre>
<div class="out">src/messages.js:3:  MAX_ITEMS_EXCEEDED: '[CART_ERR] Giỏ hàng vượt quá 20 sản phẩm',
test/cart.test.js:25:  assert.throws(() =&gt; addItem(cart, 'MU-LUOI-02', 200000, 6), /Giỏ hàng vượt quá 20 sản phẩm/);</div>
<div class="out">src/cart.js:19:    throw new Error(MESSAGES.MAX_ITEMS_EXCEEDED);
src/messages.js:3:  MAX_ITEMS_EXCEEDED: '[CART_ERR] Giỏ hàng vượt quá 20 sản phẩm',</div>
<div class="out">src/cart.js-15-    throw new Error(MESSAGES.INVALID_QTY);
src/cart.js-16-  }
src/cart.js-17-  const currentCount = cart.items.reduce((sum, it) =&gt; sum + it.qty, 0);
src/cart.js-18-  if (currentCount + qty &gt; MAX_ITEMS) {
src/cart.js:19:    throw new Error(MESSAGES.MAX_ITEMS_EXCEEDED);
src/cart.js-20-  }
src/cart.js-21-  const existing = cart.items.find((it) =&gt; it.sku === sku);
src/cart.js-22-  if (existing) {
src/cart.js-23-    existing.qty += qty;</div>
<p>Three commands, zero guessing: Hop 1 showed you BOTH the message catalog (<code>src/messages.js:3</code>) and the unit test asserting it (<code>test/cart.test.js:25</code>). Hop 2 pointed straight to <code>src/cart.js:19</code>. Hop 3 revealed the exact condition on line 18 (<code>currentCount + qty &gt; MAX_ITEMS</code>), so you know every single place you would need to update if the business limit changes.</p>

<h4>Three classic search traps (and how to spot them fast)</h4>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I searched everywhere and it returned nothing!" (because <code>.gitignore</code> or hidden files hid it).</strong> Both <code>rg</code> and <code>git grep</code> skip ignored files like <code>.env</code>, <code>dist/</code>, and <code>*.log</code>, and <code>rg</code> skips dotfiles like <code>.github/workflows/deploy.yml</code>. On <code>gio-hang</code>, running <code>git grep -n "SHIPPING_FLAT_VND"</code> shows <code>.env.example</code> (30000) and completely misses <code>.env</code> (where the local override is 25000!). When you suspect a value lives in a config or generated file, add <code>rg --hidden</code> (for dotfiles like <code>.github/</code>), <code>rg -uu</code> (for dotfiles + gitignored files like <code>.env</code>), or query the file directly with <code>grep -n "SHIPPING_FLAT_VND" .env</code>. One more case, only for <code>git grep</code>: it reads tracked files, so a file you just created and have not <code>git add</code>-ed yet stays invisible. Add <code>--untracked</code> to see it.</p></div>

<pre><code class="language-bash"># git grep skips .env because .env is in .gitignore
git grep -n "SHIPPING_FLAT_VND"
# Check .env explicitly (or use: rg -uu "SHIPPING_FLAT_VND")
grep -n "SHIPPING_FLAT_VND" .env</code></pre>
<div class="out">.env.example:3:SHIPPING_FLAT_VND=30000
docs/changelog.txt:10:2026-10-25 v1.1.4  Đọc cổng PORT và phí giao hàng SHIPPING_FLAT_VND từ biến môi trường
src/server.js:5:const SHIPPING_FLAT_VND = Number(process.env.SHIPPING_FLAT_VND || 30000);
src/server.js:22:        summary: calcTotal(cart, SHIPPING_FLAT_VND),
3:SHIPPING_FLAT_VND=25000</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Missing matches due to letter case, or wrong matches due to regex special characters.</strong> First, <code>rg</code>, <code>grep</code>, and <code>git grep</code> are all case-sensitive by default: searching <code>"max_items"</code> misses <code>MAX_ITEMS</code> completely unless you pass <code>-i</code> (or <code>rg -S</code> for smart-case). Second, characters like <code>.</code>, <code>[</code>, <code>]</code>, <code>(</code>, <code>)</code>, <code>?</code>, <code>+</code>, and <code>$</code> have special regex meaning! Searching <code>"[CART_ERR]"</code> without <code>-F</code> tells the engine "match any single letter from <code>C, A, R, T, _, E</code>" — so it falsely matches line 1 (<code>export const MESSAGES = {</code>)! Whenever you paste an error string, IP address (<code>127.0.0.1</code>), or function call (<code>addItem(cart</code>), <strong>always add <code>-F</code></strong> (fixed string).</p></div>

<pre><code class="language-bash"># Case trap: fails without -i, succeeds with -i
git grep -n "max_items" || echo "(không khớp vì khác hoa/thường, mã thoát $?)"
git grep -n -i "max_items"

# Regex bracket trap: without -F it matches line 1; with -F it matches ONLY literal [CART_ERR]
git grep -n "[CART_ERR]" src/messages.js | head -n 2
git grep -n -F "[CART_ERR]" src/messages.js</code></pre>
<div class="out">(không khớp vì khác hoa/thường, mã thoát 1)
src/cart.js:3:export const MAX_ITEMS = 20;
src/cart.js:18:  if (currentCount + qty &gt; MAX_ITEMS) {
src/cart.js:19:    throw new Error(MESSAGES.MAX_ITEMS_EXCEEDED);
src/messages.js:3:  MAX_ITEMS_EXCEEDED: '[CART_ERR] Giỏ hàng vượt quá 20 sản phẩm',
test/cart.test.js:22:test('rejects adding more than MAX_ITEMS items', () =&gt; {</div>
<div class="out">src/messages.js:1:export const MESSAGES = {
src/messages.js:2:  INVALID_QTY: '[CART_ERR] Số lượng phải là số nguyên dương',
src/messages.js:2:  INVALID_QTY: '[CART_ERR] Số lượng phải là số nguyên dương',
src/messages.js:3:  MAX_ITEMS_EXCEEDED: '[CART_ERR] Giỏ hàng vượt quá 20 sản phẩm',
src/messages.js:4:  PROMO_INVALID: '[CART_ERR] Mã giảm giá không hợp lệ hoặc đã hết hạn',
src/messages.js:5:  ITEM_NOT_FOUND: '[CART_ERR] Không tìm thấy sản phẩm trong giỏ',</div>

<h3>Quick reference: want to … then type …</h3>
<table>
<thead><tr><th>When you want to…</th><th>Type this</th><th>If <code>rg</code>/<code>fd</code> is not installed</th></tr></thead>
<tbody>
<tr><td>See root layout + hidden files</td><td><code>ls -la</code></td><td>Same everywhere</td></tr>
<tr><td>See recent commits cleanly</td><td><code>git log --oneline -10</code></td><td>Same everywhere</td></tr>
<tr><td>Search text in source code</td><td><code>rg -n "applyPromo"</code></td><td><code>git grep -n "applyPromo"</code></td></tr>
<tr><td>Search exact literal text with <code>[ ] . ( )</code></td><td><code>rg -F "[CART_ERR]"</code></td><td><code>git grep -n -F "[CART_ERR]"</code></td></tr>
<tr><td>Search ignoring uppercase/lowercase</td><td><code>rg -i "max_items"</code></td><td><code>git grep -n -i "max_items"</code></td></tr>
<tr><td>Search whole word only</td><td><code>rg -w "cart" src/</code></td><td><code>git grep -n -w "cart" src/</code></td></tr>
<tr><td>Search including dotfiles &amp; <code>.env</code></td><td><code>rg -uu "SHIPPING_FLAT_VND"</code></td><td><code>grep -n "SHIPPING_FLAT_VND" .env</code></td></tr>
<tr><td>See 3 lines around each hit</td><td><code>rg -C 3 "PROMO_INVALID"</code></td><td><code>git grep -n -C 3 "PROMO_INVALID"</code></td></tr>
<tr><td>Find files by filename</td><td><code>fd cart</code> (Ubuntu: <code>fdfind cart</code>)</td><td><code>rg --files | rg cart</code> or <code>git ls-files '*cart*'</code></td></tr>
<tr><td>Find which commit added/deleted a string</td><td><code>git log -S "TET2026" --oneline</code></td><td>Built into Git</td></tr>
<tr><td>Read a long file with line numbers, no wrap</td><td><code>less -NS docs/changelog.txt</code></td><td>Built into macOS &amp; Linux</td></tr>
<tr><td>Follow a live log and still search upward</td><td><code>less +F debug.log</code></td><td><code>Ctrl-C</code> to search, <code>F</code> to resume</td></tr>
</tbody>
</table>

<h3>How teams do this at work</h3>
<ul>
<li><strong>Day one on a new service:</strong> senior engineers do not open 40 tabs in an IDE. They clone the repo, run the five-minute routine (<code>ls -la</code>, <code>git log --oneline -10</code>, <code>package.json</code> / <code>pom.xml</code>, tests), and trace one real endpoint from route definition to database query using <code>rg</code>.</li>
<li><strong>Debugging on a server or colleague's machine with no GUI:</strong> when you SSH into a staging VPS or pair over someone else's terminal, VS Code's Ctrl+Shift+F does not exist. Knowing <code>git grep</code>, <code>rg</code>, and <code>less</code> means you never freeze up. A real case from cuongthai.com: on 02/07/2026 <code>/api/v1/gifs</code> returned 404 in production because the server was running an old, half-finished build without that route. With a case like this, the first question to ask with <code>git grep</code> is: does the route exist in the code? If it does, the next suspect is the build that is running, not the code.</li>
<li><strong>Asking teammates for help properly:</strong> instead of messaging "cart limit seems broken, where is it?", paste the exact file path, line number, and commit hash from your search: <em>"Checked <code>src/cart.js:18</code> at commit <code>2b055a1</code> — <code>MAX_ITEMS</code> is 20, which throws <code>MESSAGES.MAX_ITEMS_EXCEEDED</code>. Should we raise it to 30?"</em> Seniors can answer that in 10 seconds.</li>
</ul>

<h3>AI agents follow this exact same loop</h3>
<p>When you watch coding agents like Claude Code or CuongMini CLI work inside a repository, they do not magically "know" your entire codebase at once — they run the exact loop you just learned. First they list files (like <code>fd</code> / <code>rg --files</code>) and check <code>package.json</code> or <code>git status</code>, then they run targeted <code>rg</code> or <code>git grep</code> searches for an error string or symbol, then they read only a small slice of lines around the match (just like <code>rg -C</code> or <code>less -N</code>) to form a hypothesis. Because you now know every flag and trap (like <code>.gitignore</code> hiding <code>.env</code> or missing <code>-i</code>), you can read an agent's tool log, immediately spot when it searched the wrong pattern, and steer it instead of blindly trusting its guess.</p>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>Intern / Fresher:</strong> <em>"Why do developers prefer <code>rg</code> or <code>git grep</code> over plain <code>grep -rn .</code> in a Node.js or Java repo?"</em><br><strong>Sample answer:</strong> Plain <code>grep -rn .</code> searches everything including <code>node_modules/</code>, <code>dist/</code>, <code>target/</code>, <code>.git/</code>, and binary files, which is slow and floods the output with noise. <code>rg</code> and <code>git grep</code> respect <code>.gitignore</code> (or tracked files) and skip binaries by default, so you only see real source code.<br><strong>Follow-up:</strong> <em>"What if the value you need IS inside <code>.env</code>, which is listed in <code>.gitignore</code>?"</em> — Pass <code>rg -uu</code> (unrestricted twice: ignore <code>.gitignore</code> + include hidden files) or run <code>grep</code> directly on <code>.env</code>.</li>
<li><strong>Junior:</strong> <em>"A customer reports a UI error message you have never seen before in a 200-file repository, and you only have an SSH terminal. Walk me through how you find the code behind it."</em><br><strong>Sample answer:</strong> Search the exact visible string with <code>-F</code> (<code>rg -F</code> or <code>git grep -n -F</code>) so punctuation is not treated as regex. If that lands in a translation/messages file, take the key name and search again with <code>-w</code> to find every caller, then inspect surrounding lines with <code>-C</code> or <code>less -N</code>.<br><strong>Follow-up:</strong> <em>"What if the string is dynamically assembled or no longer exists in the latest code?"</em> — Search a stable static substring (or error code prefix like <code>[CART_ERR]</code>), and if it was deleted recently, run <code>git log -S "&lt;string&gt;" -p</code> to find the commit that removed it.</li>
<li><strong>Middle:</strong> <em>"A developer accidentally committed an API key, realized it ten minutes later, deleted the line in a second commit, and pushed. Is the secret safe? How would you verify?"</em><br><strong>Sample answer:</strong> No — Git stores full history, so anyone with clone access can retrieve the deleted line in seconds using <code>git log -S "&lt;key_prefix&gt;" -p</code>. Deleting the line does not revoke access; the first mandatory action is rotating/revoking the credential at the provider immediately, then cleaning history if needed.<br><strong>Follow-up:</strong> <em>"How do you prevent this from reaching the repo in the first place?"</em> — Keep secrets in gitignored <code>.env</code> files (commit only <code>.env.example</code> with placeholders) and enable secret scanning / pre-commit checks.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Create <code>~/thu-linux/gio-hang</code> using the setup block above, <code>cd ~/thu-linux/gio-hang</code>, and run the five-minute check (<code>ls -la</code>, <code>git status</code>, <code>git log --oneline -10</code>, <code>node --test</code>).</li>
<li>Compare <code>grep -rn "SHIPPING_FLAT_VND" .</code> against <code>git grep -n "SHIPPING_FLAT_VND"</code> (and <code>rg -n "SHIPPING_FLAT_VND"</code> if you have <code>rg</code> installed). Note which two files appear in <code>grep -rn</code> that <code>git grep</code> hides (<code>dist/bundle.js</code> and <code>.env</code>).</li>
<li>Pretend a tester reports the exact message <code>"[CART_ERR] Mã giảm giá không hợp lệ hoặc đã hết hạn"</code>. Trace it in three terminal commands (no editor) to the exact line in <code>src/cart.js</code> that throws it, then use <code>git log -S "TET2026" -p -n 1</code> to prove why code <code>TET2026</code> triggers that error today.</li>
<li>Open <code>docs/changelog.txt</code> with <code>less -NS docs/changelog.txt</code>. Inside <code>less</code>, jump to the bottom (<code>G</code>), search upward for <code>v1.1</code> (<code>?v1.1</code> + Enter), press <code>n</code> twice to walk older releases, press <code>g</code> to return to line 1, and exit cleanly with <code>q</code>.</li>
<li>Check whether <code>fd</code> (or <code>fdfind</code> on Ubuntu) is installed on your machine using <code>command -v fd fdfind rg</code>. If <code>fd</code> is absent, list all files containing <code>cart</code> in their filename using <code>git ls-files '*cart*'</code> (or <code>rg --files | rg cart</code>).</li>
</ol>
<p><strong>Done when:</strong> <code>node --test</code> passes all 3 tests; your trace prints <code>src/cart.js:33: throw new Error(MESSAGES.PROMO_INVALID);</code>; <code>git log -S "TET2026" -p -n 1</code> displays commit message <code>fix: retire expired TET2026 promo code</code> with <code>-  TET2026: 0.15,</code>; and <code>git ls-files '*cart*'</code> returns exactly <code>src/cart.js</code> and <code>test/cart.test.js</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">ripgrep (rg)</span><span class="v">Fast, parallel recursive text searcher that automatically skips <code>.gitignore</code> entries, hidden files, and binary files.</span></div>
<div class="kv"><span class="k">fd (fdfind)</span><span class="v">Modern filename finder with simple syntax and automatic <code>.gitignore</code> awareness; packaged as <code>fdfind</code> on Debian/Ubuntu.</span></div>
<div class="kv"><span class="k">git grep</span><span class="v">Built-in Git text search that scans only tracked files and can even search historical commits like <code>HEAD~1</code>.</span></div>
<div class="kv"><span class="k">Pickaxe (git log -S)</span><span class="v">Git history search that finds commits which added or removed a given string, even if it no longer exists in current files.</span></div>
<div class="kv"><span class="k">Pager (less)</span><span class="v">Interactive viewer that displays long files one screen at a time with line numbers (<code>-N</code>), no-wrap (<code>-S</code>), colors (<code>-R</code>), and live follow (<code>+F</code>).</span></div>
<div class="kv"><span class="k">Fixed string (-F)</span><span class="v">Search mode that treats every character literally so regex symbols like <code>.</code>, <code>[</code>, and <code>(</code> cannot misbehave.</span></div>
<div class="kv"><span class="k">Dotfile / hidden file</span><span class="v">Any file or folder whose name starts with a dot (<code>.env</code>, <code>.gitignore</code>, <code>.github</code>), hidden by default from plain <code>ls</code> and <code>rg</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Start every unfamiliar repo with five minutes of orientation — <code>ls -la</code>, <code>git status</code>, <code>git log --oneline -10</code>, <code>README.md</code>, <code>package.json</code>/<code>pom.xml</code>, and existing tests — before opening random source files.</li>
<li>Use <code>rg</code> for codebase text search (and <code>git grep</code> when <code>rg</code> is unavailable) so <code>node_modules/</code>, <code>dist/</code>, and binaries do not drown out real matches.</li>
<li>Use <code>fd</code> for filenames — or <code>rg --files | rg name</code> / <code>git ls-files '*name*'</code> when <code>fd</code> is not installed.</li>
<li>When a string vanished from current code (or you are auditing leaked secrets), dig through Git history with <code>git log -S "&lt;string&gt;" -p</code>.</li>
<li>Read long files with <code>less -NS</code> (and <code>-R</code> for colored pipes, <code>+F</code> for live logs); navigate with <code>/</code>, <code>?</code>, <code>n</code>, <code>N</code>, <code>g</code>, <code>G</code>, and <code>q</code>.</li>
<li>When a search returns nothing or weird lines, check the three traps immediately: ignored/hidden files (<code>--hidden</code> / <code>-uu</code>), letter case (<code>-i</code>), and regex characters (<code>-F</code>).</li>
</ul>

<a class="link-card" href="https://github.com/BurntSushi/ripgrep" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ripgrep (rg) — Official Repository &amp; User Guide</span><span class="lc-sub">Installation steps for macOS/Linux/Windows, ignore-file rules, and why ripgrep stays fast on huge repositories.</span></span>
</a>
<a class="link-card" href="https://github.com/sharkdp/fd" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">fd — Official Repository &amp; Reference</span><span class="lc-sub">Full flag reference, extension filters, and Debian/Ubuntu <code>fdfind</code> alias instructions.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/docs/git-grep" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Git Documentation — git-grep</span><span class="lc-sub">Official manual for searching tracked trees, pathspecs, context lines, and older commits without extra tools.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 19 · Bài 19.1 · Làm việc trong dự án thật</span>
<h2>Bước vào bất kỳ dự án lạ nào và nắm đường đi nước bước trong năm phút</h2>
<p class="lead">Mở một kho mã (repository) xa lạ trong terminal mà không có VS Code hay chuột nghe như bước vào một nhà kho tắt đèn. Chỉ cần đúng nhịp kiểm tra năm phút đầu cùng bốn công cụ tìm và đọc — <code>rg</code>, <code>fd</code>, <code>git grep</code> và <code>less</code> — bạn sẽ vẽ được bản đồ dự án, lần thẳng từ một dòng lỗi trên màn hình tới đúng dòng mã sinh ra nó, và tra được lịch sử mà không bị chôn vùi trong <code>node_modules</code>.</p>

<h3>Chào mừng tới Chương 19: làm việc trong dự án thật bằng terminal</h3>
<p>Các chương 1 đến 8 đã dạy bạn từng mảnh ghép riêng lẻ của Linux và shell (trình thông dịch dòng lệnh): tệp, ống dẫn (pipe), bộ lọc văn bản, quyền, tiến trình, biến và môi trường. Chương 19 ghép tất cả mảnh đó lại thành đúng vòng làm việc hằng ngày của lập trình viên backend: bước vào dự án không phải do mình viết, đọc và sửa tệp không cần chuột, chạy test, bật máy chủ, lọc log build dài hàng nghìn dòng, gọi API bằng <code>curl</code> + <code>jq</code>, và hỏi thẳng PostgreSQL bằng <code>psql</code>.</p>
<p>Bạn có thể học chương này ngay sau khi xong <strong>Chương 3, 5, 6 và 8</strong> (riêng Bài 19.9 cần thêm Chương 9 về mạng). Mười bài trong chương nối nhau thành một mạch liền:</p>
<ul>
<li><strong>19.1 (bài này)</strong>: năm phút đầu vào dự án lạ và tìm mã nhanh (<code>rg</code>, <code>fd</code>, <code>git grep</code>, <code>git log -S</code>, <code>less</code>).</li>
<li><a href="/courses/linux-bash/learn?lessonSlug=lnx-19-2-nano-vim">19.2</a>: sửa tệp an toàn không cần chuột bằng <code>nano</code> và <code>vim</code> vừa đủ dùng.</li>
<li><a href="/courses/linux-bash/learn?lessonSlug=lnx-19-3-vong-sua-thu">19.3</a>: vòng làm việc sửa nhỏ — chạy đúng một test — đọc lỗi — xem <code>git diff</code>.</li>
<li><a href="/courses/linux-bash/learn?lessonSlug=lnx-19-4-chay-du-an">19.4</a>: chạy dự án (<code>npm</code>, <code>mvn</code>), truyền biến môi trường, xử lý cổng bị chiếm và máy chủ chạy nền.</li>
<li><a href="/courses/linux-bash/learn?lessonSlug=lnx-19-5-ket-qua-dai">19.5</a>: đọc kết quả dài — tìm lỗi đầu tiên, lưu log bằng <code>tee</code> không mất mã thoát, đọc stack trace (vệt gọi hàm lỗi).</li>
<li><a href="/courses/linux-bash/learn?lessonSlug=lnx-19-6-curl-jq">19.6</a>: thử API và đọc/tạo JSON an toàn bằng <code>curl</code> đi cùng <code>jq</code>.</li>
<li><a href="/courses/linux-bash/learn?lessonSlug=lnx-19-7-psql">19.7</a>: làm việc với cơ sở dữ liệu PostgreSQL ngay trong terminal bằng <code>psql</code>.</li>
<li><a href="/courses/linux-bash/learn?lessonSlug=lnx-19-8-lab">19.8</a>: Lab 19 — nhận một dự án lạ đang hỏng năm chỗ và tự sửa chỉ bằng terminal.</li>
<li><strong>19.9 — Lab: một bàn phím, nhiều máy</strong> (sẽ thêm sau, cần Chương 9): áp dụng cả vòng làm việc lên nhiều máy thật qua mạng.</li>
<li><a href="/courses/linux-bash/learn?lessonSlug=lnx-19-10-quiz">19.10</a>: kiểm tra cuối Chương 19 để chốt kiến thức.</li>
</ul>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-2-3-find">Bài 2.3 (find)</a> và <a href="/courses/linux-bash/learn?lessonSlug=lnx-3-3-grep-regex">Bài 3.3 (grep &amp; regex)</a>: cấu trúc đường dẫn/phép thử/hành động của <code>find</code> (<code>-name</code>, <code>-type</code>, <code>-prune</code>, <code>-exec</code>) cùng ba phương ngữ biểu thức chính quy và các cờ cốt lõi của <code>grep</code>. Bài này không giảng lại phần đó, mà đi sâu vào cách làm việc trong <strong>một dự án mã nguồn Git thật</strong>: trình tự năm phút đầu, <code>rg</code>, <code>fd</code>, <code>git grep</code>, <code>git log -S</code>, đọc tệp dài bằng <code>less</code>, và cách lần ngược từ một chữ thấy trên màn hình về đúng dòng mã sinh ra nó.</p></div>

<h3>Dựng dự án mẫu gio-hang để chạy thử cùng bài</h3>
<p>Cả Chương 19 dùng chung một câu chuyện: dự án Node.js nhỏ tên là <strong><code>gio-hang</code></strong>. Mỗi bài dựng một bản nhỏ riêng trong thư mục riêng (bài này là <code>gio-hang</code>, Bài 19.2 là <code>gio-hang-2</code>, cứ thế tiếp), nên bạn bắt đầu từ bài nào cũng được và không bài nào ghi đè bài nào. Bản ở bài này là một API giỏ hàng viết thuần bằng mô-đun có sẵn của Node (<code>node:http</code> và <code>node:test</code>), <strong>không cần chạy <code>npm install</code></strong>. Bạn chép đoạn lệnh sau và chạy <strong>đúng một lần</strong>; muốn làm lại từ đầu thì gõ trước <code>mv ~/thu-linux/gio-hang ~/thu-linux/gio-hang-cu</code>. Nó tạo <code>~/thu-linux/gio-hang</code> kèm 4 commit lịch sử Git và các tệp bị bỏ qua giống hệt dự án thật (<code>.env</code>, <code>dist/</code>, <code>node_modules/</code>, <code>debug.log</code>):</p>
<div class="callout warn"><p><strong>Dùng zsh trên Mac thì gõ dòng này trước:</strong> <code>setopt interactivecomments</code>. Khi gõ tay, zsh mặc định không coi dấu <code>#</code> là chú thích. Bạn dán một dòng như <code># tìm chữ (-n)</code> là gặp lỗi <code>zsh: no matches found: (-n)</code>, còn chú thích có dấu nháy đơn thì zsh đứng chờ ở <code>quote&gt;</code> (bấm <code>Ctrl-C</code> để thoát). Lệnh <code>setopt</code> này chỉ có tác dụng trong cửa sổ đang mở, nên mở cửa sổ mới thì gõ lại (<a href="/courses/linux-bash/learn?lessonSlug=lnx-0-3-cai-dat">Bài 0.3</a> có nói cách bật sẵn). Bash không cần bước này.</p></div>
<pre><code class="language-bash">mkdir -p ~/thu-linux/gio-hang/src ~/thu-linux/gio-hang/test ~/thu-linux/gio-hang/docs
mkdir -p ~/thu-linux/gio-hang/dist ~/thu-linux/gio-hang/node_modules/fake-logger
cd ~/thu-linux/gio-hang
git init -q -b main
git config user.name "Cuong Dev"
git config user.email "cuong@example.local"

cat &gt; .gitignore &lt;&lt;'EOF'
node_modules/
dist/
.env
*.log
EOF

cat &gt; .env.example &lt;&lt;'EOF'
PORT=21510
CURRENCY=VND
SHIPPING_FLAT_VND=30000
EOF

cat &gt; .editorconfig &lt;&lt;'EOF'
root = true
[*]
indent_style = space
indent_size = 2
EOF

cat &gt; README.md &lt;&lt;'EOF'
# gio-hang — API giỏ hàng mẫu (Chương 19 Linux &amp; Bash)

Dự án Node.js thuần (không cần cài gói ngoài) dùng cho các bài Chương 19.

## Chạy nhanh
- Chạy test: npm test
- Chạy máy chủ: npm start (mặc định cổng 21510, đổi bằng PORT=...)
EOF

cat &gt; package.json &lt;&lt;'EOF'
{
  "name": "gio-hang",
  "version": "1.2.0",
  "type": "module",
  "scripts": {
    "start": "node src/server.js",
    "test": "node --test"
  }
}
EOF

cat &gt; src/messages.js &lt;&lt;'EOF'
export const MESSAGES = {
  INVALID_QTY: '[CART_ERR] Số lượng phải là số nguyên dương',
  PROMO_INVALID: '[CART_ERR] Mã giảm giá không hợp lệ hoặc đã hết hạn',
  ITEM_NOT_FOUND: '[CART_ERR] Không tìm thấy sản phẩm trong giỏ',
};
EOF

cat &gt; src/cart.js &lt;&lt;'EOF'
import { MESSAGES } from './messages.js';

export const PROMO_RATES = {
  TET2026: 0.15,
  FREESHIP10: 0.10,
};

export function createCart() {
  return { items: [], promoCode: null };
}

export function addItem(cart, sku, priceVnd, qty = 1) {
  if (!Number.isInteger(qty) || qty &lt;= 0) {
    throw new Error(MESSAGES.INVALID_QTY);
  }
  const existing = cart.items.find((it) =&gt; it.sku === sku);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.items.push({ sku, priceVnd, qty });
  }
  return cart;
}

export function applyPromo(cart, rawCode) {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!Object.hasOwn(PROMO_RATES, code)) {
    throw new Error(MESSAGES.PROMO_INVALID);
  }
  cart.promoCode = code;
  return cart;
}

export function calcTotal(cart, shippingFlatVnd = 30000) {
  const subtotal = cart.items.reduce((sum, it) =&gt; sum + it.priceVnd * it.qty, 0);
  const rate = cart.promoCode ? (PROMO_RATES[cart.promoCode] || 0) : 0;
  const discount = Math.round(subtotal * rate);
  const shipping = subtotal &gt; 0 ? shippingFlatVnd : 0;
  return { subtotal, discount, shipping, total: subtotal - discount + shipping };
}
EOF

cat &gt; src/server.js &lt;&lt;'EOF'
import http from 'node:http';
import { createCart, addItem, applyPromo, calcTotal } from './cart.js';

// Minh hoạ token giả bị viết cứng rồi xoá ở commit sau (đừng làm thế này với khoá thật)
const LEGACY_INTERNAL_TOKEN = 'DEMO_TOKEN_OLD_999';
const PORT = Number(process.env.PORT || 21510);
const SHIPPING_FLAT_VND = Number(process.env.SHIPPING_FLAT_VND || 30000);

const cart = createCart();

function sendJson(res, status, data) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

export function createServer() {
  return http.createServer((req, res) =&gt; {
    if (req.method === 'GET' &amp;&amp; req.url === '/health') {
      return sendJson(res, 200, { ok: true, service: 'gio-hang' });
    }
    if (req.method === 'GET' &amp;&amp; req.url === '/api/cart') {
      return sendJson(res, 200, {
        ...cart,
        summary: calcTotal(cart, SHIPPING_FLAT_VND),
        hasLegacyToken: Boolean(LEGACY_INTERNAL_TOKEN),
      });
    }
    return sendJson(res, 404, { error: 'Route not found' });
  });
}

if (import.meta.url === 'file://' + process.argv[1]) {
  createServer().listen(PORT, '127.0.0.1', () =&gt; {
    console.log('gio-hang listening on http://127.0.0.1:' + PORT);
  });
}
EOF

cat &gt; test/cart.test.js &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import { createCart, addItem, applyPromo, calcTotal } from '../src/cart.js';

test('adds items and calculates total with shipping', () =&gt; {
  const cart = createCart();
  addItem(cart, 'AO-THUN-01', 150000, 2);
  const res = calcTotal(cart, 30000);
  assert.equal(res.subtotal, 300000);
  assert.equal(res.total, 330000);
});

test('applies valid promo code', () =&gt; {
  const cart = createCart();
  addItem(cart, 'MU-LUOI-02', 200000, 1);
  applyPromo(cart, 'FREESHIP10');
  const res = calcTotal(cart, 30000);
  assert.equal(res.discount, 20000);
  assert.equal(res.total, 210000);
});
EOF

cat &gt; docs/changelog.txt &lt;&lt;'EOF'
# Nhật ký phát hành gio-hang (dùng để tập đọc tệp dài bằng less)
2026-10-01 v1.0.0  Khởi tạo khung API giỏ hàng với node:http và node:test
2026-10-03 v1.0.1  Thêm route GET /health kiểm tra sống
2026-10-05 v1.0.2  Thêm hàm calcTotal tính tạm tính và phí giao hàng cố định
2026-10-08 v1.0.3  Gom chuỗi thông báo lỗi người dùng về src/messages.js
2026-10-12 v1.1.0  Thêm hỗ trợ mã giảm giá applyPromo cho đơn hàng
2026-10-15 v1.1.1  Sửa lỗi cộng dồn số lượng khi thêm trùng mã SKU
2026-10-18 v1.1.2  Chuẩn hoá mã giảm giá về chữ in hoa và cắt khoảng trắng
2026-10-20 v1.1.3  Bổ sung kiểm tra số lượng phải là số nguyên dương
2026-10-25 v1.1.4  Đọc cổng PORT và phí giao hàng SHIPPING_FLAT_VND từ biến môi trường
2026-11-01 v1.2.0  Giới hạn tối đa 20 sản phẩm mỗi giỏ hàng để tránh đơn bất thường
2026-11-05 v1.2.1  Gỡ token cứng cũ khỏi src/server.js để không lộ cấu hình nội bộ
2026-11-10 v1.2.2  Ngừng áp dụng mã khuyến mãi dịp Tết sau khi hết chiến dịch
EOF
for i in $(seq 13 60); do
  printf '2026-11-%02d note   Ghi chú vận hành số %02d — kiểm tra tải giỏ hàng lúc cao điểm với dòng dài để thử cờ less -S khi không muốn tự xuống dòng&#92;n' "$(( (i % 28) + 1 ))" "$i" &gt;&gt; docs/changelog.txt
done

git add . &amp;&amp; git commit -q -m "init: scaffold gio-hang cart API"

# Commit 2: thêm giới hạn 20 sản phẩm mỗi giỏ
cat &gt; src/messages.js &lt;&lt;'EOF'
export const MESSAGES = {
  INVALID_QTY: '[CART_ERR] Số lượng phải là số nguyên dương',
  MAX_ITEMS_EXCEEDED: '[CART_ERR] Giỏ hàng vượt quá 20 sản phẩm',
  PROMO_INVALID: '[CART_ERR] Mã giảm giá không hợp lệ hoặc đã hết hạn',
  ITEM_NOT_FOUND: '[CART_ERR] Không tìm thấy sản phẩm trong giỏ',
};
EOF

cat &gt; src/cart.js &lt;&lt;'EOF'
import { MESSAGES } from './messages.js';

export const MAX_ITEMS = 20;

export const PROMO_RATES = {
  TET2026: 0.15,
  FREESHIP10: 0.10,
};

export function createCart() {
  return { items: [], promoCode: null };
}

export function addItem(cart, sku, priceVnd, qty = 1) {
  if (!Number.isInteger(qty) || qty &lt;= 0) {
    throw new Error(MESSAGES.INVALID_QTY);
  }
  const currentCount = cart.items.reduce((sum, it) =&gt; sum + it.qty, 0);
  if (currentCount + qty &gt; MAX_ITEMS) {
    throw new Error(MESSAGES.MAX_ITEMS_EXCEEDED);
  }
  const existing = cart.items.find((it) =&gt; it.sku === sku);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.items.push({ sku, priceVnd, qty });
  }
  return cart;
}

export function applyPromo(cart, rawCode) {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!Object.hasOwn(PROMO_RATES, code)) {
    throw new Error(MESSAGES.PROMO_INVALID);
  }
  cart.promoCode = code;
  return cart;
}

export function calcTotal(cart, shippingFlatVnd = 30000) {
  const subtotal = cart.items.reduce((sum, it) =&gt; sum + it.priceVnd * it.qty, 0);
  const rate = cart.promoCode ? (PROMO_RATES[cart.promoCode] || 0) : 0;
  const discount = Math.round(subtotal * rate);
  const shipping = subtotal &gt; 0 ? shippingFlatVnd : 0;
  return { subtotal, discount, shipping, total: subtotal - discount + shipping };
}
EOF

cat &gt;&gt; test/cart.test.js &lt;&lt;'EOF'

test('rejects adding more than MAX_ITEMS items', () =&gt; {
  const cart = createCart();
  addItem(cart, 'AO-THUN-01', 150000, 15);
  assert.throws(() =&gt; addItem(cart, 'MU-LUOI-02', 200000, 6), /Giỏ hàng vượt quá 20 sản phẩm/);
});
EOF

git add src/messages.js src/cart.js test/cart.test.js
git commit -q -m "feat: enforce 20-item cart limit with clear error message"

# Commit 3: gỡ token cứng khỏi src/server.js
cat &gt; src/server.js &lt;&lt;'EOF'
import http from 'node:http';
import { createCart, addItem, applyPromo, calcTotal } from './cart.js';

const PORT = Number(process.env.PORT || 21510);
const SHIPPING_FLAT_VND = Number(process.env.SHIPPING_FLAT_VND || 30000);

const cart = createCart();

function sendJson(res, status, data) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

export function createServer() {
  return http.createServer((req, res) =&gt; {
    if (req.method === 'GET' &amp;&amp; req.url === '/health') {
      return sendJson(res, 200, { ok: true, service: 'gio-hang' });
    }
    if (req.method === 'GET' &amp;&amp; req.url === '/api/cart') {
      return sendJson(res, 200, {
        ...cart,
        summary: calcTotal(cart, SHIPPING_FLAT_VND),
      });
    }
    return sendJson(res, 404, { error: 'Route not found' });
  });
}

if (import.meta.url === 'file://' + process.argv[1]) {
  createServer().listen(PORT, '127.0.0.1', () =&gt; {
    console.log('gio-hang listening on http://127.0.0.1:' + PORT);
  });
}
EOF

git add src/server.js &amp;&amp; git commit -q -m "chore: remove hardcoded legacy token from server.js"

# Commit 4: ngừng mã khuyến mãi TET2026 đã hết hạn
sed -i.bak '/TET2026/d' src/cart.js &amp;&amp; rm -f src/cart.js.bak
git add src/cart.js &amp;&amp; git commit -q -m "fix: retire expired TET2026 promo code"

# Các tệp bị .gitignore bỏ qua giống hệt dự án ngoài đời
cat &gt; .env &lt;&lt;'EOF'
PORT=21510
CURRENCY=VND
SHIPPING_FLAT_VND=25000
EOF

cat &gt; dist/bundle.js &lt;&lt;'EOF'
// Tệp build sinh tự động — nằm trong .gitignore
function applyPromo(c, code) { return c; }
const SHIPPING_FLAT_VND = 30000;
EOF

cat &gt; node_modules/fake-logger/index.js &lt;&lt;'EOF'
// Thư viện ngoài giả lập — nằm trong .gitignore
export function logPromo(code) { return 'applyPromo:' + code; }
EOF

cat &gt; debug.log &lt;&lt;'EOF'
2026-11-10 17:01:02 INFO applyPromo called for FREESHIP10
2026-11-10 17:01:05 WARN applyPromo rejected TET2026
EOF</code></pre>
<p><em>Lưu ý cho máy Windows:</em> trên Windows dùng Git Bash hoặc WSL2 — xem <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-3-windows-wsl2">Bài 15.3</a>.</p>

<h3>Năm phút đầu trong một dự án lạ</h3>
<p>Ngày đầu đi thực tập (OJT) hoặc khi nhận một kho mã hoàn toàn mới, phản xạ sai phổ biến nhất là nhảy thẳng vào thư mục <code>src/</code> rồi mở đại từng tệp đọc mò. Hãy coi kho mã như một công trường xây dựng: trước khi bước vào từng phòng, bạn đứng ở cổng đọc tấm sơ đồ tổng thể trước đã. Năm bước gọn sau tốn chưa tới năm phút nhưng cho bạn toàn cảnh dự án:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">ls -la</span><span class="lz-d">Nhìn toàn bộ thư mục gốc, kể cả tệp ẩn bắt đầu bằng dấu chấm (<code>.env</code>, <code>.gitignore</code>, <code>.git</code>) và tệp cấu hình cho biết ngôn ngữ dự án.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">git status &amp; git log</span><span class="lz-d">Xem đang đứng ở nhánh (branch) nào, có phần sửa dở chưa lưu không, và 10 commit gần nhất đồng đội vừa động vào đâu.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đọc README.md</span><span class="lz-d">Xem tác giả hướng dẫn dựng môi trường, đặt biến môi trường và chạy dịch vụ thế nào (dù hơi cũ vẫn lộ quy ước của đội).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">package.json / pom.xml</span><span class="lz-d">Đọc "chứng minh thư" của dự án: chạy bằng Node hay Java, dùng thư viện gì, gõ lệnh gì để khởi động và chạy test.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Chạy thử bộ test có sẵn</span><span class="lz-d">Lấy mốc ban đầu trước khi sửa bất cứ dòng nào — để biết lỗi là do mình gây ra hay vốn đã hỏng từ trước.</span></div>
</div>

<p>Chạy ngay năm bước đó trong thư mục <code>gio-hang</code>:</p>
<pre><code class="language-bash">ls -la
git status
git log --oneline -10
cat README.md
cat package.json
node --test</code></pre>
<div class="out">total 56
drwxr-xr-x@ 15 admin  wheel  480 Dec 28 10:07 .
drwxr-xr-x@  3 admin  wheel   96 Dec 28 10:07 ..
-rw-r--r--@  1 admin  wheel   53 Dec 28 10:07 .editorconfig
-rw-r--r--@  1 admin  wheel   48 Dec 28 10:07 .env
-rw-r--r--@  1 admin  wheel   48 Dec 28 10:07 .env.example
drwxr-xr-x@ 12 admin  wheel  384 Dec 28 10:07 .git
-rw-r--r--@  1 admin  wheel   31 Dec 28 10:07 .gitignore
-rw-r--r--@  1 admin  wheel  111 Dec 28 10:07 debug.log
drwxr-xr-x@  3 admin  wheel   96 Dec 28 10:07 dist
drwxr-xr-x@  3 admin  wheel   96 Dec 28 10:07 docs
drwxr-xr-x@  3 admin  wheel   96 Dec 28 10:07 node_modules
-rw-r--r--@  1 admin  wheel  148 Dec 28 10:07 package.json
-rw-r--r--@  1 admin  wheel  280 Dec 28 10:07 README.md
drwxr-xr-x@  5 admin  wheel  160 Dec 28 10:07 src
drwxr-xr-x@  3 admin  wheel   96 Dec 28 10:07 test
On branch main
nothing to commit, working tree clean
2b055a1 fix: retire expired TET2026 promo code
3829f49 chore: remove hardcoded legacy token from server.js
3e4796d feat: enforce 20-item cart limit with clear error message
ad2dffd init: scaffold gio-hang cart API
# gio-hang — API giỏ hàng mẫu (Chương 19 Linux &amp; Bash)

Dự án Node.js thuần (không cần cài gói ngoài) dùng cho các bài Chương 19.

## Chạy nhanh
- Chạy test: npm test
- Chạy máy chủ: npm start (mặc định cổng 21510, đổi bằng PORT=...)
{
  "name": "gio-hang",
  "version": "1.2.0",
  "type": "module",
  "scripts": {
    "start": "node src/server.js",
    "test": "node --test"
  }
}
✔ adds items and calculates total with shipping (0.509125ms)
✔ applies valid promo code (0.091458ms)
✔ rejects adding more than MAX_ITEMS items (0.219625ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 73.457792</div>
<p><em>(Đo và chạy thật trên máy Mac viết bài này, Node 26.8.1 — tên người dùng, ngày giờ, mã commit và mili-giây chạy test trên máy bạn sẽ khác.)</em></p>
<p>Đọc từng dòng kết quả trên — bạn chưa mở một dòng mã nguồn nào mà đã nắm gần hết bộ khung: <code>ls -la</code> (<code>-l</code> = <em>long</em>, hiện chi tiết; <code>-a</code> = <em>all</em>, hiện cả tệp ẩn bắt đầu bằng dấu <code>.</code>) cho thấy ngay có <code>package.json</code>, <code>.env.example</code>, <code>src/</code> và <code>test/</code>. <code>git status</code> xác nhận nhánh <code>main</code> sạch sẽ. <code>git log --oneline -10</code> (in gọn 10 commit gần nhất, mỗi commit một dòng) báo ngay dự án vừa giới hạn giỏ 20 món và vừa tắt mã <code>TET2026</code>. Cuối cùng, <code>package.json</code> cho biết đây là dự án Node.js dùng chuẩn ES module (<code>"type": "module"</code>), điểm chạy chính là <code>src/server.js</code> và bộ test chạy bằng <code>node --test</code> — cả 3 bài test đều xanh.</p>
<p>Nếu dự án bạn nhận là <strong>Spring Boot / Java</strong> thì sao? Quy trình năm phút không đổi, chỉ đổi tệp "chứng minh thư": bạn tìm <strong><code>pom.xml</code></strong> (Maven) hoặc <strong><code>build.gradle</code></strong> (Gradle). Mở <code>pom.xml</code> ra, nhìn vào thẻ <code>&lt;java.version&gt;</code> (hoặc <code>&lt;maven.compiler.release&gt;</code>), thẻ <code>&lt;parent&gt;</code> (phiên bản Spring Boot) và khối <code>&lt;dependencies&gt;</code> (có web, JPA, PostgreSQL hay Redis không) là biết ngay dự án cần JDK bản nào và kết nối tới đâu. Nếu muốn học sâu hơn cách vẽ bản đồ một dự án cũ cỡ lớn, xem thêm <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-2-1-ban-do-thu-muc">Bài 2.1 khoá Đọc code cũ &amp; Refactor</a>.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tệp nhận diện ở gốc</span><span class="lz-v"><code>README.md</code>, <code>package.json</code> (Node.js) hoặc <code>pom.xml</code> (Java/Maven), <code>Dockerfile</code>, <code>docker-compose.yml</code> — cho biết dự án chạy bằng gì và lệnh khởi động.</span></div>
<div class="lz-layer"><span class="lz-k">Mã nguồn chính</span><span class="lz-v"><code>src/</code> (hoặc <code>src/main/java/</code> ở Spring Boot) — nơi đặt route, controller, service, luật nghiệp vụ và chuỗi thông báo.</span></div>
<div class="lz-layer"><span class="lz-k">Kiểm thử tự động</span><span class="lz-v"><code>test/</code> hoặc <code>src/test/</code> — ví dụ sống cho biết hàm được gọi ra sao và đầu ra mong đợi là gì.</span></div>
<div class="lz-layer"><span class="lz-k">Tệp ẩn &amp; bị bỏ qua</span><span class="lz-v"><code>.env</code>, <code>.github/</code>, <code>node_modules/</code>, <code>dist/</code>, <code>target/</code>, <code>*.log</code> — cấu hình cục bộ, thư viện ngoài và tệp build mà <code>rg</code>/<code>git grep</code> tự động bỏ qua.</span></div>
<div class="lz-layer"><span class="lz-k">Lịch sử Git</span><span class="lz-v"><code>.git/</code> — lưu mọi commit, mọi diff và cả những dòng đã bị xoá; tra ngược được bằng <code>git log -S</code>.</span></div>
</div>

<div class="note-ct">Trên chính kho mã <strong>cuongthai.com</strong>, một dự án có cả frontend Next.js, backend Express + TypeScript, lược đồ Prisma cho PostgreSQL, Redis, cấu hình nginx và Docker Compose. Bước vào kho đó lần đầu chỉ cần <code>ls -la</code>, đọc khối <code>scripts</code> trong <code>package.json</code> và <code>docker-compose.yml</code> là bạn hiểu ngay các mảnh nối với nhau thế nào.</div>

<h3>Tìm chữ trong mã nguồn: rg (ripgrep) so với grep -rn</h3>
<p>Hãy tưởng tượng tìm một đoạn mã giống như lục cả tủ hồ sơ công ty để kiếm đúng một số hoá đơn. Lệnh <code>grep -rn</code> truyền thống mở tung <em>mọi ngăn tủ</em> — lôi cả thùng rác (<code>dist/</code>), kho lưu trữ nội bộ (<code>.git/</code>) và năm mươi thùng ca-ta-lô của nhà cung cấp (<code>node_modules/</code>). Ngược lại, <strong><code>rg</code> (ripgrep)</strong> được viết riêng cho việc tìm chữ trong kho mã, và nhanh hơn rất nhiều nhờ bốn điểm mặc định thông minh:</p>
<ol>
<li><strong>Tự tôn trọng <code>.gitignore</code></strong>: tự động bỏ qua <code>node_modules/</code>, <code>dist/</code>, <code>target/</code>, <code>*.log</code> mà bạn không phải gõ dài dòng <code>--exclude-dir</code>.</li>
<li><strong>Tự bỏ qua tệp ẩn và tệp nhị phân</strong> (binary — ảnh, tệp nén, tệp thực thi): không bao giờ phun ký tự rác làm loạn màn hình terminal.</li>
<li><strong>Mặc định tìm đệ quy và hiện số dòng</strong>: chỉ cần gõ <code>rg applyPromo</code> là nó tự quét cả cây thư mục hiện tại và in rõ tên tệp kèm số dòng.</li>
<li><strong>Chạy đa luồng song song</strong>: tận dụng nhiều nhân CPU cùng lúc nên kho mã hàng trăm nghìn dòng vẫn ra kết quả trong nháy mắt.</li>
</ol>

<p>Dưới đây là toàn bộ các cờ của <code>rg</code> bạn sẽ dùng hằng ngày — học kèm từ tiếng Anh gốc để nhìn chữ cái là nhớ ngay nghĩa:</p>
<table>
<thead><tr><th>Cờ</th><th>Viết tắt của</th><th>Tác dụng</th><th>Ví dụ</th></tr></thead>
<tbody>
<tr><td><code>-n</code></td><td>line <strong>n</strong>umber (số dòng)</td><td>Hiện số dòng (mặc định có khi in ra màn hình; nên ghi rõ khi dẫn qua ống)</td><td><code>rg -n "applyPromo"</code></td></tr>
<tr><td><code>-i</code></td><td><strong>i</strong>gnore case (bỏ qua hoa/thường)</td><td>Khớp cả chữ HOA lẫn chữ thường</td><td><code>rg -i "max_items"</code></td></tr>
<tr><td><code>-w</code></td><td><strong>w</strong>ord (nguyên từ)</td><td>Chỉ khớp trọn một từ (<code>cart</code> không khớp dính <code>createCart</code>)</td><td><code>rg -w "cart" src/</code></td></tr>
<tr><td><code>-F</code></td><td><strong>F</strong>ixed strings (chuỗi cố định)</td><td>Tìm nguyên văn từng ký tự, tắt hẳn biểu thức chính quy (<code>.</code>, <code>[</code>, <code>(</code> thành chữ thường)</td><td><code>rg -F "[CART_ERR]"</code></td></tr>
<tr><td><code>-l</code></td><td>files with matches (<strong>l</strong>ist — liệt kê)</td><td>Chỉ in tên các tệp có khớp, không in nội dung dòng</td><td><code>rg -l "applyPromo"</code></td></tr>
<tr><td><code>-g</code></td><td><strong>g</strong>lob (mẫu tên tệp)</td><td>Lọc theo mẫu tên tệp (thêm dấu <code>!</code> đằng trước để loại trừ)</td><td><code>rg -g '*.js' -g '!*.test.js' "MAX_ITEMS"</code></td></tr>
<tr><td><code>-t</code></td><td><strong>t</strong>ype (loại tệp)</td><td>Lọc nhanh theo ngôn ngữ (<code>js</code>, <code>ts</code>, <code>java</code>, <code>json</code>, <code>md</code>)</td><td><code>rg -t js "applyPromo"</code></td></tr>
<tr><td><code>-C N</code></td><td><strong>C</strong>ontext (ngữ cảnh)</td><td>Hiện thêm <code>N</code> dòng TRƯỚC và <code>N</code> dòng SAU dòng khớp</td><td><code>rg -C 2 "PROMO_INVALID"</code></td></tr>
<tr><td><code>-A N</code> / <code>-B N</code></td><td><strong>A</strong>fter (sau) / <strong>B</strong>efore (trước)</td><td>Hiện thêm <code>N</code> dòng sau / trước dòng khớp</td><td><code>rg -B 1 -A 3 "MAX_ITEMS"</code></td></tr>
<tr><td><code>--hidden</code></td><td>hidden (tệp ẩn)</td><td>Tìm thêm trong các tệp/thư mục bắt đầu bằng dấu chấm (<code>.env.example</code>, <code>.github/</code>)</td><td><code>rg --hidden "PORT"</code></td></tr>
<tr><td><code>-u</code> / <code>-uu</code> / <code>-uuu</code></td><td><strong>u</strong>nrestricted (gỡ giới hạn)</td><td>Gỡ từng lớp lọc: <code>-u</code> bỏ qua luật <code>.gitignore</code>; <code>-uu</code> thêm cả tệp ẩn; <code>-uuu</code> thêm cả tệp nhị phân</td><td><code>rg -uu "SHIPPING_FLAT_VND"</code></td></tr>
</tbody>
</table>

<p>Các lệnh <code>rg</code> hay dùng nhất trên dự án <code>gio-hang</code>:</p>
<pre><code class="language-bash"># Tìm đệ quy, tự bỏ qua node_modules, dist, .env, debug.log
rg -n "applyPromo"

# Tìm nguyên từ trong tệp .js nhưng loại trừ tệp test
rg -w -g '*.js' -g '!*.test.js' "cart"

# Tìm chuỗi nguyên văn có dấu ngoặc vuông (không bị regex làm sai)
rg -F "[CART_ERR]"

# Gỡ lớp lọc .gitignore + tệp ẩn để soi luôn cả tệp .env
rg -uu "SHIPPING_FLAT_VND"</code></pre>
<p>macOS và Linux đều không có sẵn <code>rg</code>. Cài bằng <code>brew install ripgrep</code> trên macOS, <code>sudo dnf install ripgrep</code> trên Fedora, hoặc <code>sudo apt install ripgrep</code> trên Debian/Ubuntu. Đây là lệnh đầu và lệnh cuối, chạy thật trên <code>gio-hang</code>:</p>
<pre><code class="language-bash">rg --sort path -n "applyPromo" .
rg --sort path -n -uu "SHIPPING_FLAT_VND" .</code></pre>
<div class="out">./docs/changelog.txt:6:2026-10-12 v1.1.0  Thêm hỗ trợ mã giảm giá applyPromo cho đơn hàng
./src/cart.js:30:export function applyPromo(cart, rawCode) {
./src/server.js:2:import { createCart, addItem, applyPromo, calcTotal } from './cart.js';
./test/cart.test.js:3:import { createCart, addItem, applyPromo, calcTotal } from '../src/cart.js';
./test/cart.test.js:16:  applyPromo(cart, 'FREESHIP10');
./.env:3:SHIPPING_FLAT_VND=25000
./.env.example:3:SHIPPING_FLAT_VND=30000
./dist/bundle.js:3:const SHIPPING_FLAT_VND = 30000;
./docs/changelog.txt:10:2026-10-25 v1.1.4  Đọc cổng PORT và phí giao hàng SHIPPING_FLAT_VND từ biến môi trường
./src/server.js:5:const SHIPPING_FLAT_VND = Number(process.env.SHIPPING_FLAT_VND || 30000);
./src/server.js:22:        summary: calcTotal(cart, SHIPPING_FLAT_VND),</div>
<p>Năm dòng đầu là của <code>applyPromo</code>: chỉ có mã nguồn thật. Sáu dòng sau là của <code>-uu</code>, và lần này <code>.env</code> cùng <code>dist/bundle.js</code> cũng hiện ra. Hai điều nhỏ: <code>--sort path</code> chỉ để thứ tự luôn giống nhau (không có nó thì luồng nào xong trước in trước), còn dấu <code>.</code> nghĩa là "bắt đầu từ đây". Gõ tay thì bỏ dấu <code>.</code> cũng được, khi đó <code>rg</code> in tên tệp một lần làm tiêu đề rồi mới tới các dòng. Trong script thì luôn ghi nó: thiếu đường dẫn, <code>rg</code> có thể đứng chờ dữ liệu từ ống dẫn và trông như bị treo.</p>

<p>Giờ hãy nhìn tận mắt sự khác biệt giữa <code>grep -rn</code> (lục tung mọi thứ) và một công cụ hiểu kho mã như <code>git grep</code> (cùng triết lý lọc sạch như <code>rg</code>):</p>
<pre><code class="language-bash">grep -rn "applyPromo" .
git grep -n "applyPromo"</code></pre>
<div class="out">./test/cart.test.js:3:import { createCart, addItem, applyPromo, calcTotal } from '../src/cart.js';
./test/cart.test.js:16:  applyPromo(cart, 'FREESHIP10');
./dist/bundle.js:2:function applyPromo(c, code) { return c; }
./node_modules/fake-logger/index.js:2:export function logPromo(code) { return 'applyPromo:' + code; }
./docs/changelog.txt:6:2026-10-12 v1.1.0  Thêm hỗ trợ mã giảm giá applyPromo cho đơn hàng
./debug.log:1:2026-11-10 17:01:02 INFO applyPromo called for FREESHIP10
./debug.log:2:2026-11-10 17:01:05 WARN applyPromo rejected TET2026
./src/cart.js:30:export function applyPromo(cart, rawCode) {
./src/server.js:2:import { createCart, addItem, applyPromo, calcTotal } from './cart.js';</div>
<p>Đọc đầu ra của <code>grep -rn</code> ở trên: dự án mẫu mới tí hon mà đã dính ngay ba nguồn nhiễu là <code>dist/bundle.js</code>, <code>node_modules/fake-logger/index.js</code> và <code>debug.log</code>. Sang một dự án Next.js hay Spring Boot thật, <code>node_modules/</code> hay <code>target/</code> chứa hàng chục nghìn tệp sẽ làm màn hình trôi kín rác. So sánh với <code>git grep -n "applyPromo"</code> trên đúng thư mục đó:</p>
<div class="out">docs/changelog.txt:6:2026-10-12 v1.1.0  Thêm hỗ trợ mã giảm giá applyPromo cho đơn hàng
src/cart.js:30:export function applyPromo(cart, rawCode) {
src/server.js:2:import { createCart, addItem, applyPromo, calcTotal } from './cart.js';
test/cart.test.js:3:import { createCart, addItem, applyPromo, calcTotal } from '../src/cart.js';
test/cart.test.js:16:  applyPromo(cart, 'FREESHIP10');</div>
<p>Không một dòng rác nào từ tệp build, thư viện ngoài hay log chạy thử — chỉ còn đúng mã nguồn đội bạn đang bảo trì.</p>

<h3>Tìm tên tệp: fd, find và mẹo rg --files</h3>
<p>Nhiều lúc bạn không cần tìm chữ <em>bên trong</em> tệp, mà chỉ muốn hỏi: "tệp test giỏ hàng nằm ở thư mục nào?" hay "liệt kê mọi tệp <code>.js</code> trong dự án". Lệnh <code>find</code> có mặt trên mọi máy (bạn đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-2-3-find">Bài 2.3</a>), nhưng cú pháp dài dòng và mặc định chui thẳng vào <code>node_modules/</code>, <code>dist/</code> và <code>.git/</code>.</p>
<p><strong><code>fd</code></strong> là bản đời mới thay cho <code>find</code> — giống y cách <code>rg</code> thay cho <code>grep</code>: gõ cực ngắn, chạy song song, tự hiểu chữ hoa/thường thông minh (<em>smart case</em>: gõ thường thì tìm cả hoa lẫn thường, có chữ HOA thì mới phân biệt), và tự tôn trọng <code>.gitignore</code> lẫn bỏ qua tệp ẩn.</p>
<pre><code class="language-bash"># Tìm mọi tệp hoặc thư mục có tên chứa "cart"
fd cart

# Chỉ tìm tệp thường (-t f) có đuôi .js (-e js)
fd -t f -e js

# Hiện thêm tệp ẩn (-H: hidden) và tệp bị .gitignore bỏ qua (-I: no-ignore)
fd -HI env</code></pre>
<p><em>(Đoạn lệnh <code>fd</code> này chưa được chạy trong bài, vì macOS lẫn Fedora đều không có sẵn <code>fd</code>. Khi cần cài: trên macOS gõ <code>brew install fd</code>, trên Fedora gõ <code>sudo dnf install fd-find</code>, trên Debian/Ubuntu gõ <code>sudo apt install fd-find</code> — lưu ý điểm khác nhau kinh điển trên Debian/Ubuntu: tên lệnh cài ra là <strong><code>fdfind</code></strong> chứ không phải <code>fd</code>. Hành vi tìm tên tệp tương đương trên <code>gio-hang</code> đã chạy thật bằng <code>find</code> và <code>git ls-files</code> ngay dưới đây.)</em></p>

<p><strong>Nếu máy chủ hoặc máy đồng nghiệp chưa cài <code>fd</code> thì sao?</strong> Bạn có ngay ba phương án dự phòng rất gọn:</p>
<ul>
<li>Nếu máy có sẵn <code>rg</code>: gõ <strong><code>rg --files | rg cart</code></strong> (hoặc <code>rg --files -g '*cart*'</code>). Cờ <code>--files</code> bảo <code>rg</code> chỉ liệt kê danh sách đường dẫn tệp (đã lọc sẵn <code>.gitignore</code>) rồi đưa qua ống cho <code>rg</code> lọc tên!</li>
<li>Nếu đang trong kho Git: gõ <strong><code>git ls-files '*cart*'</code></strong> — tức thì và chỉ trả về các tệp được Git theo dõi.</li>
<li>Nếu máy trần không có cả <code>rg</code> lẫn <code>git</code>: quay lại <code>find</code> kèm <code>-prune</code> (nhớ khác biệt macOS so với Linux: <code>find</code> bản BSD trên macOS <strong>bắt buộc</strong> ghi rõ đường dẫn bắt đầu <code>.</code> ngay sau chữ <code>find</code>).</li>
</ul>

<p>Chạy thật để so sánh <code>find</code> trần, <code>find</code> có <code>-prune</code> và <code>git ls-files</code> trên <code>gio-hang</code>:</p>
<pre><code class="language-bash">find . -name '*.js' | sort
find . &#92;( -name .git -o -name node_modules -o -name dist &#92;) -prune -o -name '*.js' -print | sort
git ls-files '*cart*'</code></pre>
<div class="out">./dist/bundle.js
./node_modules/fake-logger/index.js
./src/cart.js
./src/messages.js
./src/server.js
./test/cart.test.js</div>
<p><code>find</code> trần lôi luôn <code>dist/bundle.js</code> và <code>node_modules/fake-logger/index.js</code>. Thêm <code>-prune</code> hoặc dùng <code>git ls-files</code> thì gọn sạch ngay:</p>
<div class="out">./src/cart.js
./src/messages.js
./src/server.js
./test/cart.test.js</div>
<div class="out">src/cart.js
test/cart.test.js</div>

<h3>Khi máy không có rg: git grep và tìm trong lịch sử bằng git log -S</h3>
<p>Trên VPS sản xuất, máy chạy CI hoặc máy công ty vừa cấp, chuyện không có sẵn <code>rg</code> và <code>fd</code> là chuyện thường. Nhưng <strong><code>git</code> thì gần như máy lập trình nào cũng có</strong>. Nhờ vậy, <code>git grep</code> là phương án dự phòng chắc chắn trong mọi kho Git.</p>
<p><code>git grep</code> dùng gần như y hệt bộ cờ của <code>grep</code> và <code>rg</code> — lại có thêm một khả năng mà cả hai công cụ kia không có: tìm thẳng chữ bên trong một <strong>commit cũ</strong> mà không cần chuyển nhánh!</p>
<pre><code class="language-bash"># Tìm không phân biệt hoa/thường (-i), có số dòng (-n)
git grep -n -i "max_items"

# Tìm nguyên từ (-w) chỉ trong thư mục src/
git grep -n -w "cart" src/

# Chỉ liệt kê tên tệp có khớp (-l)
git grep -l "applyPromo"

# Hiện thêm 2 dòng ngữ cảnh trước và sau (-C 2)
git grep -n -C 2 "PROMO_INVALID" src/cart.js

# Tìm trong commit trước đó 1 bước (HEAD~1) mà không cần checkout!
git grep -n "TET2026" HEAD~1</code></pre>
<div class="out">src/cart.js:3:export const MAX_ITEMS = 20;
src/cart.js:18:  if (currentCount + qty &gt; MAX_ITEMS) {
src/cart.js:19:    throw new Error(MESSAGES.MAX_ITEMS_EXCEEDED);
src/messages.js:3:  MAX_ITEMS_EXCEEDED: '[CART_ERR] Giỏ hàng vượt quá 20 sản phẩm',
test/cart.test.js:22:test('rejects adding more than MAX_ITEMS items', () =&gt; {</div>
<p>Xem kết quả của <code>git grep -n -C 2 "PROMO_INVALID" src/cart.js</code> và <code>git grep -n "TET2026" HEAD~1</code>:</p>
<div class="out">src/cart.js-31-  const code = String(rawCode || '').trim().toUpperCase();
src/cart.js-32-  if (!Object.hasOwn(PROMO_RATES, code)) {
src/cart.js:33:    throw new Error(MESSAGES.PROMO_INVALID);
src/cart.js-34-  }
src/cart.js-35-  cart.promoCode = code;</div>
<div class="out">HEAD~1:src/cart.js:6:  TET2026: 0.15,</div>
<p>Hãy để ý chi tiết nhỏ nhưng rất tinh tế ở khối ngữ cảnh: dòng khớp thật dùng dấu hai chấm (<code>src/cart.js:33:</code>), còn các dòng ngữ cảnh xung quanh dùng dấu gạch nối (<code>src/cart.js-31-</code>) — mắt bạn liếc một giây là bắt đúng dòng cần tìm.</p>

<h4>Đào lịch sử Git bằng <code>git log -S</code> (cái cuốc chim — pickaxe)</h4>
<p>Giả sử khách hàng nhắn lên nhóm hỗ trợ: <em>"Hôm qua nhập mã giảm giá <code>TET2026</code> còn giảm 15%, hôm nay báo mã không hợp lệ!"</em> Bạn tìm khắp mã nguồn hiện tại không thấy chữ <code>TET2026</code> đâu cả. Nếu không biết tra lịch sử, bạn dễ kết luận nhầm là "mã này chưa bao giờ tồn tại". Lệnh <strong><code>git log -S "&lt;chuỗi&gt;"</code></strong> (thường gọi là <em>pickaxe</em> — cái cuốc chim đào khảo cổ) tìm mọi commit mà số lần xuất hiện của chuỗi đó tăng lên hoặc giảm đi — tức là tìm đúng commit đã <strong>thêm</strong> hoặc <strong>xoá</strong> nó:</p>
<pre><code class="language-bash">git grep -n "TET2026" || echo "(không thấy trong mã hiện tại, mã thoát $?)"
git log -S "TET2026" --oneline
git log -S "TET2026" -p -n 1</code></pre>
<div class="out">(không thấy trong mã hiện tại, mã thoát 1)
2b055a1 fix: retire expired TET2026 promo code
ad2dffd init: scaffold gio-hang cart API
commit 2b055a114148a01c3613e803148cbd1f98782eae
Author: Cuong Dev &lt;cuong@example.local&gt;
Date:   Tue Nov 10 16:40:00 2026 +0700

    fix: retire expired TET2026 promo code

diff --git a/src/cart.js b/src/cart.js
index 2c1e7b0..48e45c3 100644
--- a/src/cart.js
+++ b/src/cart.js
@@ -3,7 +3,6 @@ import { MESSAGES } from './messages.js';
 export const MAX_ITEMS = 20;
 
 export const PROMO_RATES = {
-  TET2026: 0.15,
   FREESHIP10: 0.10,
 };</div>
<p>Dòng diff có dấu trừ là <code>-  TET2026: 0.15,</code>. Vậy là bạn trả lời được ngay cho đội vận hành: không phải lỗi code, mà commit <code>2b055a1</code> đã chủ động gỡ mã Tết khi hết chiến dịch. (Muốn học sâu hơn cách tra dấu vết commit, xem <a href="/courses/git/learn?lessonSlug=git-2-3-blame-va-pickaxe">Bài 2.3 khoá Git: blame và cái cuốc chim</a>.)</p>

<div class="callout warn"><p><strong>Góc bảo mật — kẻ xấu cũng dùng <code>git log -S</code>.</strong> Nếu một thành viên lỡ tay commit mật khẩu cơ sở dữ liệu hay khoá API vào <code>src/server.js</code>, năm phút sau phát hiện ra rồi xoá dòng đó đi và tạo commit mới để đẩy lên GitHub: tìm trong mã hiện tại sẽ không thấy gì, nhưng <em>khoá đó vẫn nằm nguyên trong lịch sử Git</em>. Bot quét kho công khai chuyên đào lịch sử commit kiểu này để trộm khoá. Hãy kiểm chứng ngay trên token mẫu <code>DEMO_TOKEN_OLD_999</code> trong dự án của ta:</p></div>
<pre><code class="language-bash">git grep "DEMO_TOKEN_OLD_999" || echo "(không thấy trong mã hiện tại)"
git log -S "DEMO_TOKEN_OLD_999" --oneline</code></pre>
<div class="out">(không thấy trong mã hiện tại)
3829f49 chore: remove hardcoded legacy token from server.js
ad2dffd init: scaffold gio-hang cart API</div>
<p><strong>Nguyên tắc khi đi làm:</strong> một khi mật khẩu, khoá R2 hay API token thật đã lọt vào một commit và bị đẩy ra ngoài, xoá dòng đó ở commit sau là <strong>chưa đủ</strong> — việc đầu tiên bắt buộc phải làm là <strong>thu hồi và cấp lại khoá mới (rotate)</strong> ngay lập tức.</p>

<h3>Đọc tệp dài không ngập màn hình: less</h3>
<p>Khi <code>rg</code> hay <code>git grep</code> chỉ ra một tệp mã 600 dòng hoặc tệp log nặng hàng trăm MB, tuyệt đối đừng gõ <code>cat</code> — <code>cat</code> xả cả tệp ra một lượt làm trôi tuột phần đầu. Hãy mở nó bằng <strong><code>less</code></strong> — một <em>pager</em> (trình đọc theo trang) mở từng màn hình một mà không cần nạp hết cả tệp vào RAM ngay lập tức.</p>
<p>Bốn cờ khởi chạy của <code>less</code> đáng nhớ nhất:</p>
<table>
<thead><tr><th>Lệnh</th><th>Ý nghĩa cờ</th><th>Khi nào dùng</th></tr></thead>
<tbody>
<tr><td><code>less -N docs/changelog.txt</code></td><td><code>-N</code> = line <strong>N</strong>umbers (đánh số dòng)</td><td>Đọc mã nguồn hoặc log khi cần chỉ đúng số dòng cho đồng đội</td></tr>
<tr><td><code>less -S docs/changelog.txt</code></td><td><code>-S</code> = chop long lines (không tự bẻ xuống dòng)</td><td>Đọc bảng rộng, log dài hoặc đầu ra SQL — bấm mũi tên trái/phải để trượt ngang thay vì bị gãy dòng rối mắt</td></tr>
<tr><td><code>rg --color=always "cart" | less -R</code></td><td><code>-R</code> = <strong>R</strong>aw color (giữ mã màu ANSI)</td><td>Khi dẫn đầu ra có màu từ <code>rg</code> hay <code>git diff --color=always</code> sang <code>less</code> để vẫn thấy màu thay vì hiện rác kiểu <code>[31m</code></td></tr>
<tr><td><code>less +F debug.log</code></td><td><code>+F</code> = <strong>F</strong>ollow (theo đuôi như <code>tail -f</code>)</td><td>Xem log đang chảy trực tiếp; lợi hại hơn <code>tail -f</code> ở chỗ bạn bấm <code>Ctrl-C</code> để tạm dừng và tìm ngược lên bằng <code>?</code>, xong bấm <code>F</code> để theo dõi tiếp!</td></tr>
</tbody>
</table>

<p>Vì <code>less</code> là chương trình tương tác chiếm toàn màn hình terminal (không phải lệnh in tĩnh ra luồng chuẩn), dưới đây là 8 phím bấm bạn dùng hằng ngày bên trong <code>less</code>:</p>
<table>
<thead><tr><th>Phím bấm</th><th>Tác dụng</th><th>Mẹo nhớ nhanh</th></tr></thead>
<tbody>
<tr><td><code>Space</code> / <code>b</code></td><td>Lật xuống 1 trang / Lật ngược lên 1 trang (<strong>b</strong>ack)</td><td>Phím cách = trang kế; <code>b</code> = lùi lại</td></tr>
<tr><td><code>g</code> / <code>G</code></td><td>Nhảy lên dòng đầu tiên / Nhảy xuống dòng cuối cùng</td><td><code>g</code> thường = đầu tệp; <code>G</code> HOA = cuối tệp</td></tr>
<tr><td><code>/từ_khoá</code> + Enter</td><td>Tìm <strong>xuôi</strong> xuống dưới</td><td>Cùng dấu <code>/</code> như trong <code>vim</code> và trang <code>man</code></td></tr>
<tr><td><code>?từ_khoá</code> + Enter</td><td>Tìm <strong>ngược</strong> lên trên — cực hay khi mở log ở cuối rồi dò ngược</td><td>Dấu hỏi chấm tìm ngược lên</td></tr>
<tr><td><code>n</code> / <code>N</code></td><td>Nhảy tới kết quả <strong>tiếp theo</strong> (<strong>n</strong>ext) / kết quả <strong>trước đó</strong></td><td><code>n</code> = đi tiếp; <code>N</code> HOA = quay ngược chiều tìm</td></tr>
<tr><td><code>q</code></td><td><strong>Q</strong>uit — thoát sạch về dấu nhắc shell</td><td>Đừng bấm nhầm <code>Ctrl-Z</code> (treo ngầm); luôn bấm <code>q</code></td></tr>
</tbody>
</table>

<p>Bạn hãy tự mở trên máy mình bằng lệnh <code>less -NS docs/changelog.txt</code>: bên trái sẽ có cột số dòng (tương tự cấu trúc 5 dòng đầu do <code>nl -ba docs/changelog.txt | head -n 5</code> in dưới đây), các dòng vận hành dài ở phía dưới không bị gãy xuống dòng để bạn trượt ngang bằng phím mũi tên phải; gõ <code>/v1.2</code> rồi Enter để nhảy thẳng tới phiên bản 1.2, bấm <code>n</code> qua kết quả tiếp theo, <code>G</code> xuống đáy, <code>g</code> về dòng 1, và <code>q</code> để thoát:</p>
<pre><code class="language-bash">nl -ba docs/changelog.txt | head -n 5</code></pre>
<div class="out">     1	# Nhật ký phát hành gio-hang (dùng để tập đọc tệp dài bằng less)
     2	2026-10-01 v1.0.0  Khởi tạo khung API giỏ hàng với node:http và node:test
     3	2026-10-03 v1.0.1  Thêm route GET /health kiểm tra sống
     4	2026-10-05 v1.0.2  Thêm hàm calcTotal tính tạm tính và phí giao hàng cố định
     5	2026-10-08 v1.0.3  Gom chuỗi thông báo lỗi người dùng về src/messages.js</div>

<h3>Lần theo một dòng chữ trên màn hình tới đúng dòng mã</h3>
<p>Đây là kỹ năng thực chiến khiến một thực tập sinh trông chuyên nghiệp ngay tuần đầu đi làm. Giả sử một bạn kiểm thử viên (tester) gửi ảnh chụp màn hình báo lỗi: <em>"Giỏ hàng vượt quá 20 sản phẩm"</em> và hỏi có đổi hạn mức lên 30 được không. Bạn chưa từng đọc dự án này bao giờ — làm sao tìm đúng chỗ trong chưa tới 30 giây?</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tìm nguyên văn dòng chữ trên màn hình bằng -F</div><div class="lz-nsub">Gõ <code>rg -F "Giỏ hàng vượt quá 20 sản phẩm"</code> (hoặc <code>git grep -n -F ...</code>). Thường sẽ rơi đúng vào tệp danh mục thông báo, tệp dịch ngôn ngữ hoặc giao diện.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Lấy tên hằng/khoá rồi tìm ngược bằng -w</div><div class="lz-nsub">Chép tên định danh (<code>MAX_ITEMS_EXCEEDED</code>) và chạy <code>rg -w "MAX_ITEMS_EXCEEDED"</code> để nhảy từ bảng chữ sang đúng hàm nghiệp vụ đang ném lỗi đó.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đọc ngữ cảnh xung quanh bằng -C hoặc less -N</div><div class="lz-nsub">Đọc 4–10 dòng quanh chỗ khớp để thấy điều kiện gốc (<code>currentCount + qty &gt; MAX_ITEMS</code>) và biết hằng <code>MAX_ITEMS</code> khai báo ở đâu.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Soi lịch sử bằng git log -S trước khi sửa</div><div class="lz-nsub">Trước khi đổi con số 20, xem commit cũ đặt số 20 vì lý do gì — có thể dính yêu cầu nghiệp vụ chống spam đơn hoặc test tự động đang kiểm đúng số đó.</div></div></div>
</div>

<p>Chạy thật cả ba bước lần dấu trên <code>gio-hang</code>:</p>
<pre><code class="language-bash"># Bước 1: tìm nguyên văn dòng chữ khách thấy (-F)
git grep -n -F "Giỏ hàng vượt quá 20 sản phẩm"

# Bước 2: lần theo tên hằng MAX_ITEMS_EXCEEDED (-w = nguyên từ)
git grep -n -w "MAX_ITEMS_EXCEEDED"

# Bước 3: xem 4 dòng ngữ cảnh quanh dòng ném lỗi
git grep -n -C 4 "MAX_ITEMS_EXCEEDED" src/cart.js</code></pre>
<div class="out">src/messages.js:3:  MAX_ITEMS_EXCEEDED: '[CART_ERR] Giỏ hàng vượt quá 20 sản phẩm',
test/cart.test.js:25:  assert.throws(() =&gt; addItem(cart, 'MU-LUOI-02', 200000, 6), /Giỏ hàng vượt quá 20 sản phẩm/);</div>
<div class="out">src/cart.js:19:    throw new Error(MESSAGES.MAX_ITEMS_EXCEEDED);
src/messages.js:3:  MAX_ITEMS_EXCEEDED: '[CART_ERR] Giỏ hàng vượt quá 20 sản phẩm',</div>
<div class="out">src/cart.js-15-    throw new Error(MESSAGES.INVALID_QTY);
src/cart.js-16-  }
src/cart.js-17-  const currentCount = cart.items.reduce((sum, it) =&gt; sum + it.qty, 0);
src/cart.js-18-  if (currentCount + qty &gt; MAX_ITEMS) {
src/cart.js:19:    throw new Error(MESSAGES.MAX_ITEMS_EXCEEDED);
src/cart.js-20-  }
src/cart.js-21-  const existing = cart.items.find((it) =&gt; it.sku === sku);
src/cart.js-22-  if (existing) {
src/cart.js-23-    existing.qty += qty;</div>
<p>Đúng ba lệnh, không đoán mò một giây nào: bước 1 lộ ra luôn cả tệp thông báo (<code>src/messages.js:3</code>) lẫn bài test đang kiểm câu đó (<code>test/cart.test.js:25</code>); bước 2 dẫn thẳng tới <code>src/cart.js:19</code>; bước 3 mở ra điều kiện ở dòng 18 (<code>currentCount + qty &gt; MAX_ITEMS</code>). Bạn biết trọn bộ các chỗ cần cập nhật nếu nghiệp vụ đổi giới hạn.</p>

<h4>Ba cái bẫy kinh điển khiến bạn "tìm hoài không thấy"</h4>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tìm không ra kết quả vì tệp bị <code>.gitignore</code> bỏ qua hoặc là tệp ẩn.</strong> Cả <code>rg</code> lẫn <code>git grep</code> đều mặc định bỏ qua tệp trong <code>.gitignore</code> (như <code>.env</code>, <code>dist/</code>, <code>*.log</code>), còn <code>rg</code> bỏ qua luôn tệp/thư mục ẩn như <code>.github/workflows/deploy.yml</code>. Trên <code>gio-hang</code>, chạy <code>git grep -n "SHIPPING_FLAT_VND"</code> chỉ thấy <code>.env.example</code> ghi 30000 mà <em>bỏ sót hoàn toàn</em> tệp <code>.env</code> cục bộ đang đặt 25000! Hễ nghi giá trị nằm ở tệp cấu hình hoặc tệp ẩn, thêm <code>rg --hidden</code> (quét cả tệp ẩn), <code>rg -uu</code> (gỡ cả <code>.gitignore</code> lẫn tệp ẩn), hoặc tìm thẳng vào tệp đó bằng <code>grep -n "SHIPPING_FLAT_VND" .env</code>. Còn một trường hợp chỉ riêng <code>git grep</code> có: nó chỉ đọc tệp Git đang theo dõi, nên tệp bạn vừa tạo mà chưa <code>git add</code> thì không hiện. Thêm <code>--untracked</code> để thấy.</p></div>

<pre><code class="language-bash"># git grep bỏ qua .env vì .env nằm trong .gitignore
git grep -n "SHIPPING_FLAT_VND"
# Soi thẳng tệp .env (hoặc dùng: rg -uu "SHIPPING_FLAT_VND")
grep -n "SHIPPING_FLAT_VND" .env</code></pre>
<div class="out">.env.example:3:SHIPPING_FLAT_VND=30000
docs/changelog.txt:10:2026-10-25 v1.1.4  Đọc cổng PORT và phí giao hàng SHIPPING_FLAT_VND từ biến môi trường
src/server.js:5:const SHIPPING_FLAT_VND = Number(process.env.SHIPPING_FLAT_VND || 30000);
src/server.js:22:        summary: calcTotal(cart, SHIPPING_FLAT_VND),
3:SHIPPING_FLAT_VND=25000</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Sót kết quả vì phân biệt chữ HOA/thường, hoặc ra kết quả sai vì ký tự đặc biệt của biểu thức chính quy (regex).</strong> Thứ nhất, <code>rg</code>, <code>grep</code> và <code>git grep</code> mặc định đều phân biệt HOA/thường: gõ <code>"max_items"</code> sẽ ra trống trơn dù trong mã có <code>MAX_ITEMS</code> — hãy thêm <code>-i</code> (hoặc <code>rg -S</code> cho chế độ thông minh <em>smart-case</em>). Thứ hai, các ký tự như <code>.</code>, <code>[</code>, <code>]</code>, <code>(</code>, <code>)</code>, <code>?</code>, <code>+</code>, <code>$</code> đều có nghĩa đặc biệt trong regex! Gõ <code>"[CART_ERR]"</code> mà quên <code>-F</code> sẽ khiến máy hiểu là "khớp bất kỳ 1 chữ cái nào trong tập <code>C, A, R, T, _, E</code>" — kết quả là nó báo khớp nhầm ngay dòng 1 (<code>export const MESSAGES = {</code>)! Mẹo nhớ: hễ dán câu lỗi, địa chỉ IP (<code>127.0.0.1</code>) hay lời gọi hàm (<code>addItem(cart</code>), <strong>luôn gắn thêm <code>-F</code></strong>.</p></div>

<pre><code class="language-bash"># Bẫy hoa/thường: không -i thì ra rỗng (mã thoát 1), có -i thì ra đủ
git grep -n "max_items" || echo "(không khớp vì khác hoa/thường, mã thoát $?)"
git grep -n -i "max_items"

# Bẫy ngoặc vuông regex: thiếu -F thì khớp nhầm dòng 1; thêm -F mới khớp đúng [CART_ERR]
git grep -n "[CART_ERR]" src/messages.js | head -n 2
git grep -n -F "[CART_ERR]" src/messages.js</code></pre>
<div class="out">(không khớp vì khác hoa/thường, mã thoát 1)
src/cart.js:3:export const MAX_ITEMS = 20;
src/cart.js:18:  if (currentCount + qty &gt; MAX_ITEMS) {
src/cart.js:19:    throw new Error(MESSAGES.MAX_ITEMS_EXCEEDED);
src/messages.js:3:  MAX_ITEMS_EXCEEDED: '[CART_ERR] Giỏ hàng vượt quá 20 sản phẩm',
test/cart.test.js:22:test('rejects adding more than MAX_ITEMS items', () =&gt; {</div>
<div class="out">src/messages.js:1:export const MESSAGES = {
src/messages.js:2:  INVALID_QTY: '[CART_ERR] Số lượng phải là số nguyên dương',
src/messages.js:2:  INVALID_QTY: '[CART_ERR] Số lượng phải là số nguyên dương',
src/messages.js:3:  MAX_ITEMS_EXCEEDED: '[CART_ERR] Giỏ hàng vượt quá 20 sản phẩm',
src/messages.js:4:  PROMO_INVALID: '[CART_ERR] Mã giảm giá không hợp lệ hoặc đã hết hạn',
src/messages.js:5:  ITEM_NOT_FOUND: '[CART_ERR] Không tìm thấy sản phẩm trong giỏ',</div>

<h3>Bảng tra nhanh: muốn … thì gõ …</h3>
<table>
<thead><tr><th>Muốn làm gì…</th><th>Thì gõ lệnh này</th><th>Khi máy chưa cài <code>rg</code> / <code>fd</code></th></tr></thead>
<tbody>
<tr><td>Nhìn thư mục gốc kèm tệp ẩn</td><td><code>ls -la</code></td><td>Giống nhau mọi máy</td></tr>
<tr><td>Xem nhanh 10 commit gần nhất</td><td><code>git log --oneline -10</code></td><td>Giống nhau mọi máy</td></tr>
<tr><td>Tìm chữ trong mã nguồn</td><td><code>rg -n "applyPromo"</code></td><td><code>git grep -n "applyPromo"</code></td></tr>
<tr><td>Tìm chuỗi nguyên văn có <code>[ ] . ( )</code></td><td><code>rg -F "[CART_ERR]"</code></td><td><code>git grep -n -F "[CART_ERR]"</code></td></tr>
<tr><td>Tìm bỏ qua chữ HOA/thường</td><td><code>rg -i "max_items"</code></td><td><code>git grep -n -i "max_items"</code></td></tr>
<tr><td>Tìm nguyên một từ</td><td><code>rg -w "cart" src/</code></td><td><code>git grep -n -w "cart" src/</code></td></tr>
<tr><td>Tìm luôn cả tệp ẩn và <code>.env</code></td><td><code>rg -uu "SHIPPING_FLAT_VND"</code></td><td><code>grep -n "SHIPPING_FLAT_VND" .env</code></td></tr>
<tr><td>Xem thêm 3 dòng trước và sau</td><td><code>rg -C 3 "PROMO_INVALID"</code></td><td><code>git grep -n -C 3 "PROMO_INVALID"</code></td></tr>
<tr><td>Tìm theo tên tệp</td><td><code>fd cart</code> (Ubuntu: <code>fdfind cart</code>)</td><td><code>rg --files | rg cart</code> hoặc <code>git ls-files '*cart*'</code></td></tr>
<tr><td>Tìm commit đã thêm/xoá một chuỗi</td><td><code>git log -S "TET2026" --oneline</code></td><td>Có sẵn trong Git</td></tr>
<tr><td>Đọc tệp dài có số dòng, không bẻ dòng</td><td><code>less -NS docs/changelog.txt</code></td><td>Có sẵn trên macOS và Linux</td></tr>
<tr><td>Theo dõi log sống mà vẫn tìm ngược được</td><td><code>less +F debug.log</code></td><td>Bấm <code>Ctrl-C</code> để tìm, <code>F</code> để chạy tiếp</td></tr>
</tbody>
</table>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Ngày đầu nhận dự án mới (onboarding):</strong> kỹ sư có kinh nghiệm không mở 40 tab trên IDE để đọc từ đầu tới cuối. Họ clone kho về, làm đúng năm bước đầu (<code>ls -la</code>, <code>git log --oneline -10</code>, đọc <code>package.json</code> / <code>pom.xml</code>, chạy thử test), rồi chọn một API cụ thể lần xuyên từ route tới hàm xử lý bằng <code>rg</code>.</li>
<li><strong>Sửa lỗi trên máy đồng nghiệp hoặc VPS không có chuột:</strong> lúc SSH vào máy chủ hay ngồi cạnh máy người khác, không có phím tắt tìm kiếm của VS Code. Thuộc tay <code>git grep</code>, <code>rg</code> và <code>less</code> giúp bạn không bị khựng lại. Chuyện thật trên cuongthai.com: ngày 02/07/2026, <code>/api/v1/gifs</code> trả 404 trên production vì máy chủ đang chạy một bản build cũ, dựng dở, không có route đó. Gặp chuyện như vậy, câu đầu tiên nên hỏi bằng <code>git grep</code> là: route này có trong mã không? Có mà vẫn 404 thì nghi bản đang chạy trước, đừng vội nghi mã.</li>
<li><strong>Gửi câu hỏi cho người khác sao cho họ giúp được ngay:</strong> đừng nhắn chung chung "em thấy giới hạn giỏ hàng bị chặn, nó ở đâu ạ?". Hãy dán đúng đường dẫn tệp, số dòng và mã commit vừa tìm được: <em>"Em xem ở <code>src/cart.js:18</code> tại commit <code>2b055a1</code> thấy <code>MAX_ITEMS</code> đang là 20 và ném <code>MESSAGES.MAX_ITEMS_EXCEEDED</code>. Anh/chị xác nhận giúp em có tăng lên 30 không ạ?"</em> — đồng đội trả lời được trong 10 giây.</li>
</ul>

<h3>AI agent cũng làm đúng vòng này</h3>
<p>Khi bạn nhìn các AI agent lập trình như Claude Code hay CuongMini CLI xử lý một dự án lạ, chúng không hề "nhớ sẵn" cả kho mã trong đầu — chúng chạy đúng vòng lặp bạn vừa học. Đầu tiên agent liệt kê tệp (giống <code>fd</code> / <code>rg --files</code>) và đọc <code>package.json</code> hay <code>git status</code>, tiếp theo gõ lệnh tìm chữ (<code>rg</code> hoặc <code>git grep</code>) cho chuỗi lỗi hoặc tên hàm, rồi chỉ đọc đúng vài chục dòng quanh chỗ khớp (giống <code>rg -C</code> hay <code>less -N</code>) để đặt giả thuyết. Hiểu rõ từng cờ và ba cái bẫy (như <code>.gitignore</code> che mất <code>.env</code> hay thiếu <code>-i</code>) giúp bạn đọc được nhật ký chạy lệnh của agent, nhận ra ngay lúc nào AI tìm sót và tự kiểm chứng lại thay vì tin mù.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>Mức Thực tập / Fresher:</strong> <em>"Vì sao khi tìm chữ trong dự án Node.js hoặc Java người ta hay dùng <code>rg</code> hay <code>git grep</code> thay vì <code>grep -rn .</code>?"</em><br><strong>Trả lời mẫu:</strong> <code>grep -rn .</code> quét sạch mọi thư mục kể cả <code>node_modules/</code>, <code>dist/</code>, <code>target/</code>, <code>.git/</code> và tệp nhị phân nên vừa chậm vừa tràn ngập kết quả nhiễu. <code>rg</code> và <code>git grep</code> mặc định bỏ qua tệp trong <code>.gitignore</code> (hoặc chỉ quét tệp Git theo dõi) và tránh tệp nhị phân, giúp chỉ hiện đúng mã nguồn của dự án.<br><strong>Câu hỏi đào sâu:</strong> <em>"Thế nếu thứ bạn cần tìm lại nằm đúng trong tệp <code>.env</code> bị <code>.gitignore</code> bỏ qua thì xử lý sao?"</em> — Dùng <code>rg -uu</code> (gỡ lọc <code>.gitignore</code> và quét thêm tệp ẩn) hoặc chạy <code>grep</code> trực tiếp vào tệp <code>.env</code>.</li>
<li><strong>Mức Junior:</strong> <em>"Khách hàng báo một câu lỗi giao diện bạn chưa từng thấy trong dự án có 200 tệp, mà bạn chỉ có đúng cửa sổ terminal SSH. Bạn làm từng bước thế nào để tìm ra dòng mã?"</em><br><strong>Trả lời mẫu:</strong> Tìm nguyên văn câu lỗi bằng <code>-F</code> (<code>rg -F</code> hoặc <code>git grep -n -F</code>) để dấu chấm/ngoặc không bị hiểu thành regex. Nếu kết quả dẫn vào tệp danh mục thông báo/đa ngôn ngữ, lấy tên khoá hằng đó tìm tiếp bằng <code>-w</code> để tới đúng hàm đang ném lỗi, rồi đọc xung quanh bằng <code>-C</code> hoặc <code>less -N</code>.<br><strong>Câu hỏi đào sâu:</strong> <em>"Nếu câu lỗi bị ghép chuỗi động hoặc đã bị xoá khỏi bản mới nhất thì sao?"</em> — Tìm một đoạn tĩnh ngắn hơn (hoặc mã lỗi tiền tố như <code>[CART_ERR]</code>); nếu nghi đã bị xoá thì dùng <code>git log -S "&lt;chuỗi&gt;" -p</code> để truy ra commit đã gỡ nó.</li>
<li><strong>Mức Middle:</strong> <em>"Một lập trình viên lỡ commit khoá API lên repo, 10 phút sau phát hiện ra liền xoá dòng đó ở commit thứ hai rồi push lên. Khoá đó đã an toàn chưa? Bạn kiểm tra bằng cách nào?"</em><br><strong>Trả lời mẫu:</strong> Chưa an toàn — lịch sử Git vẫn lưu nguyên commit cũ, bất kỳ ai clone được repo đều lôi ra lại trong vài giây bằng <code>git log -S "&lt;tiền_tố_khoá&gt;" -p</code>. Xoá dòng trong commit mới không có tác dụng bảo vệ; bước bắt buộc đầu tiên là thu hồi và đổi khoá mới (rotate) ngay trên dịch vụ cung cấp, sau đó mới tính chuyện dọn lịch sử nếu cần.<br><strong>Câu hỏi đào sâu:</strong> <em>"Làm sao chặn lỗi này ngay từ đầu?"</em> — Luôn giữ bí mật trong <code>.env</code> nằm ở <code>.gitignore</code> (chỉ commit <code>.env.example</code> mẫu không chứa giá trị thật) và bật công cụ quét bí mật trước khi commit/push.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy đoạn lệnh dựng dự án <code>~/thu-linux/gio-hang</code> ở đầu bài, <code>cd ~/thu-linux/gio-hang</code> rồi thực hiện đủ năm bước đầu (<code>ls -la</code>, <code>git status</code>, <code>git log --oneline -10</code>, <code>node --test</code>).</li>
<li>So sánh trực tiếp <code>grep -rn "SHIPPING_FLAT_VND" .</code> với <code>git grep -n "SHIPPING_FLAT_VND"</code> (và <code>rg -n "SHIPPING_FLAT_VND"</code> nếu máy bạn có cài <code>rg</code>). Ghi ra hai tệp mà <code>grep -rn</code> nhìn thấy còn <code>git grep</code> bỏ qua (<code>dist/bundle.js</code> và <code>.env</code>).</li>
<li>Giả sử kiểm thử viên báo câu lỗi <code>"[CART_ERR] Mã giảm giá không hợp lệ hoặc đã hết hạn"</code>. Chỉ dùng đúng 3 lệnh terminal (không mở trình soạn thảo) để lần tới đúng dòng trong <code>src/cart.js</code> ném lỗi đó, rồi dùng <code>git log -S "TET2026" -p -n 1</code> để chứng minh vì sao hôm nay nhập <code>TET2026</code> lại rơi vào lỗi này.</li>
<li>Mở <code>docs/changelog.txt</code> bằng <code>less -NS docs/changelog.txt</code>. Bên trong <code>less</code>: bấm <code>G</code> xuống cuối tệp, gõ <code>?v1.1</code> rồi Enter để tìm ngược lên, bấm <code>n</code> hai lần để đi qua các bản 1.1 cũ hơn, bấm <code>g</code> quay về dòng 1, rồi bấm <code>q</code> thoát ra.</li>
<li>Kiểm tra xem máy bạn đã có <code>fd</code> (hoặc <code>fdfind</code> trên Ubuntu) và <code>rg</code> chưa bằng <code>command -v fd fdfind rg</code>. Nếu chưa có <code>fd</code>, liệt kê mọi tệp có chữ <code>cart</code> trong tên bằng <code>git ls-files '*cart*'</code> (hoặc <code>rg --files | rg cart</code>).</li>
</ol>
<p><strong>Đạt khi:</strong> <code>node --test</code> báo <code>pass 3</code>, <code>fail 0</code>; bước lần dấu in đúng dòng <code>src/cart.js:33: throw new Error(MESSAGES.PROMO_INVALID);</code>; lệnh <code>git log -S "TET2026" -p -n 1</code> hiện commit <code>fix: retire expired TET2026 promo code</code> với dòng <code>-  TET2026: 0.15,</code>; và <code>git ls-files '*cart*'</code> trả về đúng hai tệp <code>src/cart.js</code> và <code>test/cart.test.js</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">ripgrep — rg (tìm chữ siêu nhanh)</span><span class="v">Công cụ tìm văn bản song song viết riêng cho kho mã, tự động bỏ qua <code>.gitignore</code>, tệp ẩn và tệp nhị phân.</span></div>
<div class="kv"><span class="k">fd / fdfind (tìm tên tệp đời mới)</span><span class="v">Công cụ tìm tên tệp cú pháp gọn, tự tôn trọng <code>.gitignore</code>; trên Debian/Ubuntu gói <code>fd-find</code> tạo lệnh tên <code>fdfind</code>.</span></div>
<div class="kv"><span class="k">git grep (tìm chữ có sẵn trong Git)</span><span class="v">Lệnh tìm kiếm tích hợp sẵn trong Git, chỉ quét tệp được theo dõi và có thể tìm cả trong commit cũ như <code>HEAD~1</code>.</span></div>
<div class="kv"><span class="k">Pickaxe — git log -S (cuốc chim lịch sử)</span><span class="v">Cách tìm commit đã từng thêm hoặc xoá một chuỗi văn bản, kể cả khi chuỗi đó không còn trong mã hiện tại.</span></div>
<div class="kv"><span class="k">Pager — less (trình đọc theo trang)</span><span class="v">Trình xem tệp dài từng màn hình một mà không làm tràn terminal; hỗ trợ đánh số dòng (<code>-N</code>), không bẻ dòng (<code>-S</code>), giữ màu (<code>-R</code>) và theo dõi sống (<code>+F</code>).</span></div>
<div class="kv"><span class="k">Fixed string — -F (chuỗi cố định nguyên văn)</span><span class="v">Chế độ tắt biểu thức chính quy để mọi ký tự như <code>.</code>, <code>[</code>, <code>(</code> được tìm đúng như chữ thường.</span></div>
<div class="kv"><span class="k">Dotfile (tệp ẩn bắt đầu bằng dấu chấm)</span><span class="v">Các tệp/thư mục như <code>.env</code>, <code>.gitignore</code>, <code>.github</code> bị ẩn mặc định khỏi <code>ls</code> thường và <code>rg</code> nếu không thêm <code>-a</code> hay <code>--hidden</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Mỗi lần vào dự án lạ, luôn dành năm phút đầu cho <code>ls -la</code>, <code>git status</code>, <code>git log --oneline -10</code>, <code>README.md</code>, <code>package.json</code>/<code>pom.xml</code> và chạy thử test trước khi mở đại tệp trong <code>src/</code>.</li>
<li>Dùng <code>rg</code> (hoặc <code>git grep</code> khi máy chưa cài <code>rg</code>) thay cho <code>grep -rn .</code> để không bị chôn vùi trong <code>node_modules/</code>, <code>dist/</code> và tệp nhị phân.</li>
<li>Dùng <code>fd</code> để tìm tên tệp; khi chưa cài <code>fd</code> thì thay ngay bằng <code>rg --files | rg tên</code> hoặc <code>git ls-files '*tên*'</code>.</li>
<li>Khi một chuỗi đã biến mất khỏi mã hiện tại — hoặc cần kiểm xem bí mật từng lọt vào repo chưa — đào lịch sử bằng <code>git log -S "&lt;chuỗi&gt;" -p</code>.</li>
<li>Đọc tệp dài bằng <code>less -NS</code> (thêm <code>-R</code> khi nhận màu từ ống, <code>+F</code> khi theo dõi log sống) và thuộc 8 phím <code>/</code>, <code>?</code>, <code>n</code>, <code>N</code>, <code>g</code>, <code>G</code>, <code>Space</code>/<code>b</code>, <code>q</code>.</li>
<li>Hễ tìm ra trống trơn hoặc khớp kỳ quặc, kiểm ngay ba cái bẫy: bị <code>.gitignore</code>/tệp ẩn che (<code>--hidden</code> / <code>-uu</code>), khác chữ HOA/thường (<code>-i</code>), và dính ký tự regex (<code>-F</code>).</li>
</ul>

<a class="link-card" href="https://github.com/BurntSushi/ripgrep" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ripgrep (rg) — Trang chính thức &amp; Hướng dẫn sử dụng</span><span class="lc-sub">Cách cài trên macOS/Linux/Windows, luật đọc tệp bỏ qua .gitignore và giải thích vì sao rg nhanh trên kho mã lớn.</span></span>
</a>
<a class="link-card" href="https://github.com/sharkdp/fd" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">fd — Trang chính thức &amp; Bảng cờ đầy đủ</span><span class="lc-sub">Tài liệu lọc đuôi tệp, loại tệp và hướng dẫn đặt bí danh cho lệnh fdfind trên Debian/Ubuntu.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/docs/git-grep" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Git chính thức — git-grep</span><span class="lc-sub">Tra cứu mọi tuỳ chọn tìm kiếm trên cây tệp Git, lọc theo đường dẫn và tìm ngược trong các commit cũ.</span></span>
</a>
</div>
`,
};
