export default {
  title: "19.6 — JSON and APIs: curl together with jq|||19.6 — JSON và API: curl đi cùng jq",
  slug: "lnx-19-6-curl-jq",
  type: 'LESSON',
  isFreePreview: true,
  description: "Gọi đủ GET/POST/PATCH/DELETE trên API mẫu, tách mã trạng thái khỏi thân, dùng jq từ đầu để lọc và tạo JSON an toàn, gửi Bearer token không lộ trong lịch sử, và viết script smoke test API in PASS/FAIL.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 19 · Lesson 19.6 · Working inside a real project</span>
<h2>Test APIs, slice JSON, and build a smoke test with curl and jq</h2>
<p class="lead">Every backend you work on — Express, NestJS, or Spring Boot — speaks HTTP and JSON. Postman is handy on your laptop, yet it disappears the moment you SSH into a staging VPS, debug inside a container, or wire a post-deploy check into CI. Pairing <code>curl</code> with <code>jq</code> lets you call every route, separate status codes from bodies, filter nested JSON, construct safe payloads without broken quotes, protect your Bearer token, and automate an API smoke test in one script.</p>

<div class="callout ok"><p>↪ Previously covered in <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-2-curl">Lesson 9.2 (curl: the flags that matter)</a>: the core script flags <code>-sSfL</code>, <code>-v</code> for inspecting TLS and headers, <code>-w</code> timing breakdowns, timeouts, and curl exit codes (6, 7, 22, 28). This lesson does not repeat those basics — instead, it focuses on <strong>working with JSON APIs</strong>: CRUD calls against our sample project, separating HTTP status from the response body, <code>--fail-with-body</code>, learning <code>jq</code> from zero, building injection-proof JSON with <code>jq -n --arg</code>, keeping tokens out of shell history and <code>ps</code>, and shipping a real <code>PASS</code>/<code>FAIL</code> smoke test.</p></div>

<h3>Set up the gio-hang API server to run every command live</h3>
<p>The sample is still the shopping cart from <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-1-du-an-la">Lesson 19.1</a>, in a folder of its own (on zsh, type <code>setopt interactivecomments</code> first; the block below creates everything from scratch in <code>~/thu-linux/gio-hang-6</code> with zero <code>npm install</code> needed). Here we give <code>src/server.js</code> a full cart CRUD API plus a demo Bearer login endpoint on <code>127.0.0.1:21526</code>:</p>
<ul>
<li><code>GET /health</code> — health check (200)</li>
<li><code>POST /api/auth/login</code> — exchanges demo credentials for a Bearer token (200 / 401)</li>
<li><code>GET /api/cart</code> — reads current cart items and computed summary (200)</li>
<li><code>POST /api/cart/items</code>, <code>PATCH /api/cart/items/:sku</code>, <code>DELETE /api/cart/items/:sku</code> — protected write routes requiring <code>Authorization: Bearer …</code> (201 / 200 / 400 / 401 / 404 / 409)</li>
</ul>

<pre><code class="language-bash"><span class="tok-comment"># Create ~/thu-linux/gio-hang-6 with a self-contained Node.js CRUD API</span>
mkdir -p ~/thu-linux/gio-hang-6/src ~/thu-linux/gio-hang-6/scripts
cd ~/thu-linux/gio-hang-6

cat &gt; package.json &lt;&lt;'EOF'
{
  "name": "gio-hang",
  "version": "1.6.0",
  "type": "module",
  "scripts": {
    "start": "node src/server.js"
  }
}
EOF

cat &gt; src/server.js &lt;&lt;'EOF'
import http from 'node:http';

const PORT = Number(process.env.PORT || 21526);
const DEMO_USER = process.env.DEMO_USER || 'cuong';
const DEMO_PASS = process.env.DEMO_PASS || 'demo-pass';
const DEMO_TOKEN = process.env.DEMO_TOKEN || 'gh_tok_demo_94f2a1';
const PROMO_RATES = { FREESHIP10: 0.10 };
const SHIPPING_FLAT_VND = 30000;

const cart = {
  currency: 'VND',
  promoCode: 'FREESHIP10',
  items: [
    { sku: 'AO-THUN-01', name: 'Áo thun cotton', category: 'ao', priceVnd: 150000, qty: 2, note: 'Size L' },
    { sku: 'MU-LUOI-02', name: 'Mũ lưỡi trai', category: 'phu-kien', priceVnd: 120000, qty: 1, note: '' },
    { sku: 'BALO-03', name: 'Balo laptop 15 inch', category: 'phu-kien', priceVnd: 450000, qty: 1, note: 'Chống nước' },
  ],
};

function calcSummary() {
  const itemCount = cart.items.reduce((s, it) =&gt; s + it.qty, 0);
  const subtotal = cart.items.reduce((s, it) =&gt; s + it.priceVnd * it.qty, 0);
  const rate = cart.promoCode ? (PROMO_RATES[cart.promoCode] || 0) : 0;
  const discount = Math.round(subtotal * rate);
  const shipping = subtotal &gt; 0 ? SHIPPING_FLAT_VND : 0;
  return { itemCount, subtotal, discount, shipping, total: subtotal - discount + shipping };
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(body),
  });
  res.end(body);
}

function readJson(req) {
  return new Promise((resolve, reject) =&gt; {
    let raw = '';
    req.on('data', (chunk) =&gt; { raw += chunk; });
    req.on('end', () =&gt; {
      if (!raw.trim()) return resolve({});
      try { resolve(JSON.parse(raw)); } catch { reject(new Error('INVALID_JSON')); }
    });
    req.on('error', reject);
  });
}

function isAuthorized(req) {
  return req.headers.authorization === 'Bearer ' + DEMO_TOKEN;
}

http.createServer(async (req, res) =&gt; {
  const path = new URL(req.url, 'http://127.0.0.1:' + PORT).pathname;

  if (req.method === 'GET' &amp;&amp; path === '/health') {
    return sendJson(res, 200, { ok: true, service: 'gio-hang', version: '1.6.0' });
  }
  if (req.method === 'POST' &amp;&amp; path === '/api/auth/login') {
    try {
      const b = await readJson(req);
      if (b.username === DEMO_USER &amp;&amp; b.password === DEMO_PASS) {
        return sendJson(res, 200, { token: DEMO_TOKEN, user: DEMO_USER, role: 'customer' });
      }
      return sendJson(res, 401, { error: 'INVALID_CREDENTIALS', message: 'Sai tài khoản hoặc mật khẩu' });
    } catch {
      return sendJson(res, 400, { error: 'INVALID_JSON', message: 'Thân yêu cầu không phải JSON hợp lệ' });
    }
  }
  if (req.method === 'GET' &amp;&amp; path === '/api/cart') {
    return sendJson(res, 200, { ...cart, summary: calcSummary() });
  }
  if (req.method === 'POST' &amp;&amp; path === '/api/cart/items') {
    if (!isAuthorized(req)) return sendJson(res, 401, { error: 'UNAUTHORIZED', message: 'Thiếu hoặc sai Bearer token' });
    let b;
    try { b = await readJson(req); } catch { return sendJson(res, 400, { error: 'INVALID_JSON', message: 'Thân yêu cầu không phải JSON hợp lệ' }); }
    const { sku, name, category = 'khac', priceVnd, qty = 1, note = '' } = b;
    if (typeof sku !== 'string' || !sku.trim() || typeof name !== 'string' || !name.trim() ||
        !Number.isInteger(priceVnd) || priceVnd &lt;= 0 || !Number.isInteger(qty) || qty &lt;= 0) {
      return sendJson(res, 400, { error: 'INVALID_PAYLOAD', message: 'Thiếu sku/name hoặc priceVnd/qty không phải số nguyên dương' });
    }
    if (cart.items.some((it) =&gt; it.sku === sku)) {
      return sendJson(res, 409, { error: 'DUPLICATE_SKU', message: 'Sản phẩm đã có trong giỏ, dùng PATCH để đổi số lượng' });
    }
    const item = { sku: sku.trim(), name: name.trim(), category: String(category), priceVnd, qty, note: String(note) };
    cart.items.push(item);
    return sendJson(res, 201, { created: true, item, summary: calcSummary() });
  }
  const m = path.match(/^&#92;/api&#92;/cart&#92;/items&#92;/([A-Za-z0-9_-]+)$/);
  if (m) {
    const sku = m[1];
    if (!isAuthorized(req)) return sendJson(res, 401, { error: 'UNAUTHORIZED', message: 'Thiếu hoặc sai Bearer token' });
    const idx = cart.items.findIndex((it) =&gt; it.sku === sku);
    if (idx === -1) return sendJson(res, 404, { error: 'ITEM_NOT_FOUND', message: 'Không tìm thấy sản phẩm ' + sku + ' trong giỏ' });
    if (req.method === 'PATCH') {
      let b;
      try { b = await readJson(req); } catch { return sendJson(res, 400, { error: 'INVALID_JSON', message: 'Thân yêu cầu không phải JSON hợp lệ' }); }
      if (b.qty !== undefined) {
        if (!Number.isInteger(b.qty) || b.qty &lt;= 0) return sendJson(res, 400, { error: 'INVALID_QTY', message: 'Số lượng phải là số nguyên dương' });
        cart.items[idx].qty = b.qty;
      }
      if (b.note !== undefined) cart.items[idx].note = String(b.note);
      return sendJson(res, 200, { updated: true, item: cart.items[idx], summary: calcSummary() });
    }
    if (req.method === 'DELETE') {
      cart.items.splice(idx, 1);
      return sendJson(res, 200, { deleted: true, sku, remaining: cart.items.length });
    }
  }
  return sendJson(res, 404, { error: 'ROUTE_NOT_FOUND', message: 'Không tồn tại route ' + req.method + ' ' + path });
}).listen(PORT, '127.0.0.1', () =&gt; {
  console.log('gio-hang listening on http://127.0.0.1:' + PORT);
});
EOF

<span class="tok-comment"># Start the server in the background (stop later with: kill "$SRV_PID")</span>
npm start &gt; server.log 2&gt;&amp;1 &amp;
SRV_PID=$!
BASE="http://127.0.0.1:21526"</code></pre>
<p><em>Note on platforms:</em> macOS ships <code>curl 8.7.1</code> and recent macOS releases include <code>jq</code> (<code>jq-1.7.1-apple</code> on the Mac this lesson was written on; otherwise run <code>brew install jq</code>). On Fedora, if <code>jq --version</code> says it is missing, run <code>sudo dnf install jq</code>; on Debian/Ubuntu, <code>sudo apt install jq</code>. On Windows, run everything inside Git Bash or WSL2 — see <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-3-windows-wsl2">Lesson 15.3</a>. (How to manage background servers and busy ports cleanly was covered in <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-4-chay-du-an">Lesson 19.4</a>.)</p>

<h3>Calling APIs and separating the HTTP status code from the JSON body</h3>
<p>Think of an HTTP response like a parcel arriving at your door: the <strong>status code</strong> (<code>200</code>, <code>201</code>, <code>400</code>, <code>401</code>, <code>404</code>) is the delivery stamp on the outside of the box, and the <strong>JSON body</strong> is the item inside. When you test an API from the terminal, you usually need to inspect <em>both</em> — without mixing the stamp into the JSON so <code>jq</code> does not choke on it.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Build safe JSON</span><span class="lz-d">Use <code>jq -n --arg</code> instead of gluing quotes in bash so special characters never break the payload.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Send via curl</span><span class="lz-d">Pick method (<code>GET</code>/<code>POST</code>/<code>PATCH</code>/<code>DELETE</code>), set <code>Content-Type</code>, pass token safely without leaking it.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Split status &amp; body</span><span class="lz-d">Write body with <code>-o body.json</code> and print only <code>-w '%{http_code}'</code> to stdout — or use <code>-i</code> / <code>--fail-with-body</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Slice or assert</span><span class="lz-d">Inspect fields with <code>jq</code>, extract raw strings with <code>-r</code>, or assert contract with <code>jq -e</code> to get exit code 0/1.</span></div>
</div>

<h4>1. Quick human view (<code>-i</code>) vs clean script split (<code>-s -o body.json -w '%{http_code}'</code>)</h4>
<p>The flag <strong><code>-i</code></strong> (<em>include</em>) prints the HTTP status line and response headers right above the body — perfect when you are eyeballing an endpoint by hand. In a script, however, headers above JSON would make <code>jq</code> fail to parse. Instead, save the body into a file with <strong><code>-o</code></strong> (<em>output</em>) and print only the status code with <strong><code>-w '%{http_code}'</code></strong> (<em>write-out</em>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Quick human check: -i includes status line + headers + body</span>
curl -si "$BASE/health"

<span class="tok-comment"># Script pattern: save body to a file, capture ONLY the HTTP code into a variable</span>
CODE=$(curl -s -o body.json -w '%{http_code}' "$BASE/health")
echo "HTTP status: $CODE"
cat body.json</code></pre>
<div class="out">HTTP/1.1 200 OK
content-type: application/json; charset=utf-8
content-length: 50
Date: Mon, 28 Dec 2026 03:24:33 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"ok":true,"service":"gio-hang","version":"1.6.0"}</div>
<div class="out">HTTP status: 200
{"ok":true,"service":"gio-hang","version":"1.6.0"}</div>
<p><em>(Run on the Mac this lesson was written on: macOS arm64, curl 8.7.1, Node 26.8.1 — the <code>Date</code> header will match your current clock.)</em> Look at the first lines of <code>-i</code>: <code>HTTP/1.1 200 OK</code> and <code>content-type: application/json; charset=utf-8</code> confirm the server actually returned JSON, not an HTML nginx error page. And with <code>-o body.json -w '%{http_code}'</code>, <code>$CODE</code> holds strictly <code>200</code> while <code>body.json</code> stays 100% pure JSON ready for <code>jq</code>.</p>

<p>Before trying the protected write routes in steps 2 and 3 below, log in once to store a Bearer token in <code>$TOKEN</code> (later in this lesson you will learn why <code>jq -r</code> matters and how to capture and pass tokens properly without exposing them on the command line):</p>

<pre><code class="language-bash"><span class="tok-comment"># Log in once to assign $TOKEN for the POST/PATCH/DELETE calls below</span>
TOKEN=$(curl -sS -X POST "$BASE/api/auth/login" &#92;
  -H 'Content-Type: application/json' &#92;
  -d '{"username":"cuong","password":"demo-pass"}' | jq -r '.token')</code></pre>

<h4>2. Why <code>--fail-with-body</code> beats <code>-f</code> when debugging JSON APIs</h4>
<p>In Lesson 9.2 you learned <code>-f</code> (<em>fail</em>) so <code>curl</code> exits <code>22</code> on HTTP 4xx/5xx. There is a major catch when working with REST APIs: <strong><code>-f</code> throws away the entire response body</strong>! When Express or Spring Boot rejects your request with HTTP <code>400</code> or <code>422</code>, the exact validation reason lives inside that JSON body. Use <strong><code>--fail-with-body</code></strong> (available since curl 7.76 — included on macOS curl 8.7.1 and modern Linux distros) to get the best of both worlds: <code>curl</code> still exits <code>22</code> so scripts stop, <em>and</em> it prints the JSON error payload so you immediately see what failed:</p>

<pre><code class="language-bash"><span class="tok-comment"># -sSf hides the JSON explanation on HTTP 400</span>
curl -sSf -X POST "$BASE/api/cart/items" &#92;
  -H "Authorization: Bearer $TOKEN" &#92;
  -H 'Content-Type: application/json' &#92;
  -d '{"sku":"TEST-01","name":"Áo thử","priceVnd":100000,"qty":-5}' || echo "exit=$?"

<span class="tok-comment"># --fail-with-body exits 22 AND preserves the JSON error body</span>
curl -sS --fail-with-body -X POST "$BASE/api/cart/items" &#92;
  -H "Authorization: Bearer $TOKEN" &#92;
  -H 'Content-Type: application/json' &#92;
  -d '{"sku":"TEST-01","name":"Áo thử","priceVnd":100000,"qty":-5}' || { rc=$?; echo ""; echo "exit=$rc"; }</code></pre>
<div class="out">curl: (22) The requested URL returned error: 400
exit=22</div>
<div class="out">curl: (22) The requested URL returned error: 400
{"error":"INVALID_PAYLOAD","message":"Thiếu sku/name hoặc priceVnd/qty không phải số nguyên dương"}
exit=22</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Debugging a 400/422 API error with <code>curl -sSf</code> leaves you blind.</strong> Plain <code>-f</code> tells you <code>error: 400</code> and deletes the body explaining <em>which field</em> failed validation. Switch to <code>--fail-with-body</code> when calling JSON APIs interactively or in CI logs (note: curl prints the error message to stderr and the JSON body to stdout). On very old Linux servers with curl &lt; 7.76 where <code>--fail-with-body</code> does not exist, fall back to the <code>-s -o body.json -w '%{http_code}'</code> pattern above — it works on every version of curl.</p></div>

<h4>3. Full CRUD cycle on <code>gio-hang</code>: POST, PATCH, DELETE</h4>
<p>Watch all three write methods in action (<code>-X</code> = <em>request</em> method, <code>-H</code> = <em>header</em>, <code>-d</code> = <em>data</em> body; for what 201, 200, 404, and 409 mean in API design, see <a href="/courses/api-design/learn?lessonSlug=api-1-3-status">API Design Lesson 1.3</a>):</p>

<pre><code class="language-bash"><span class="tok-comment"># POST: create a new item -&gt; 201 Created</span>
CODE=$(curl -s -o body.json -w '%{http_code}' -X POST "$BASE/api/cart/items" &#92;
  -H "Authorization: Bearer $TOKEN" &#92;
  -H 'Content-Type: application/json' &#92;
  -d '{"sku":"QUAN-JEAN-04","name":"Quần jean xanh","category":"quan","priceVnd":350000,"qty":1,"note":"Ống suông"}')
echo "status=$CODE"; jq '.' body.json

<span class="tok-comment"># PATCH: update only qty and note -&gt; 200 OK</span>
CODE=$(curl -s -o body.json -w '%{http_code}' -X PATCH "$BASE/api/cart/items/QUAN-JEAN-04" &#92;
  -H "Authorization: Bearer $TOKEN" &#92;
  -H 'Content-Type: application/json' &#92;
  -d '{"qty":3,"note":"Đổi sang size 32"}')
echo "status=$CODE"; jq '{updated, sku: .item.sku, qty: .item.qty, note: .item.note, total: .summary.total}' body.json

<span class="tok-comment"># DELETE: remove the item -&gt; 200 OK; calling DELETE a second time -&gt; 404 Not Found</span>
CODE=$(curl -s -o body.json -w '%{http_code}' -X DELETE "$BASE/api/cart/items/QUAN-JEAN-04" &#92;
  -H "Authorization: Bearer $TOKEN")
echo "status=$CODE"; jq '.' body.json</code></pre>
<div class="out">status=201
{
  "created": true,
  "item": {
    "sku": "QUAN-JEAN-04",
    "name": "Quần jean xanh",
    "category": "quan",
    "priceVnd": 350000,
    "qty": 1,
    "note": "Ống suông"
  },
  "summary": {
    "itemCount": 5,
    "subtotal": 1220000,
    "discount": 122000,
    "shipping": 30000,
    "total": 1128000
  }
}</div>
<div class="out">status=200
{
  "updated": true,
  "sku": "QUAN-JEAN-04",
  "qty": 3,
  "note": "Đổi sang size 32",
  "total": 1758000
}</div>
<div class="out">status=200
{
  "deleted": true,
  "sku": "QUAN-JEAN-04",
  "remaining": 3
}</div>
<p>Calling <code>DELETE</code> on the same SKU a second time immediately returns <code>404</code>:</p>
<div class="out">status=404
{
  "error": "ITEM_NOT_FOUND",
  "message": "Không tìm thấy sản phẩm QUAN-JEAN-04 trong giỏ"
}</div>

<h3>Learning jq from zero: slice, filter, transform, and assert JSON</h3>
<p>Trying to extract fields from JSON with <code>grep</code>, <code>sed</code>, or <code>awk</code> is like eating soup with a fork: the moment a server removes spaces, changes key order, or puts a comma inside a product name, your regex breaks. <strong><code>jq</code></strong> is a dedicated command-line JSON processor — think of it as <code>sed</code> and <code>awk</code> that actually understand JSON objects, arrays, numbers, booleans, and escape sequences.</p>
<p>Every <code>jq</code> expression works like a mini Unix pipeline inside single quotes (<code>'…'</code>) where data flows from left to right through <code>|</code>:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Input &amp; inspect</span><span class="lz-v"><code>.</code> pretty-prints the whole object · <code>keys</code> lists all field names · <code>.a.b</code> drills into nested fields.</span></div>
<div class="lz-layer"><span class="lz-k">2. Unwrap arrays</span><span class="lz-v"><code>.items[]</code> splits an array into a stream of individual items · <code>.items | length</code> counts elements.</span></div>
<div class="lz-layer"><span class="lz-k">3. Filter &amp; reshape</span><span class="lz-v"><code>select(.priceVnd &gt;= 150000)</code> keeps matching items · <code>map(…)</code> transforms every item and keeps it as an array · <code>sort_by(.priceVnd)</code> sorts.</span></div>
<div class="lz-layer"><span class="lz-k">4. Output &amp; scripts</span><span class="lz-v"><code>-r</code> strips JSON quotes for shell variables · <code>@tsv</code> outputs tab-separated columns · <code>--arg</code> injects shell vars safely · <code>-e</code> turns the result into exit code 0 or 1.</span></div>
</div>

<h4>Step 1 — Pretty-print (<code>.</code>), inspect keys (<code>keys</code>), drill down (<code>.a.b</code>), and strip quotes (<code>-r</code>)</h4>
<p>First save <code>GET /api/cart</code> once into <code>cart.json</code> so you can experiment without hammering the server (in daily work you can also pipe directly: <code>curl -sS "$BASE/api/cart" | jq '.'</code>):</p>
<pre><code class="language-bash">curl -sS "$BASE/api/cart" &gt; cart.json

<span class="tok-comment"># 1. Pretty-print single-line API output</span>
jq '.' cart.json

<span class="tok-comment"># 2. Discover top-level keys of an unfamiliar JSON response</span>
jq 'keys' cart.json

<span class="tok-comment"># 3. Access nested fields (.a.b) and compare normal output vs -r (raw)</span>
jq '.summary.total' cart.json
jq '.promoCode' cart.json
jq -r '.promoCode' cart.json</code></pre>
<div class="out">{
  "currency": "VND",
  "promoCode": "FREESHIP10",
  "items": [
    {
      "sku": "AO-THUN-01",
      "name": "Áo thun cotton",
      "category": "ao",
      "priceVnd": 150000,
      "qty": 2,
      "note": "Size L"
    },
    {
      "sku": "MU-LUOI-02",
      "name": "Mũ lưỡi trai",
      "category": "phu-kien",
      "priceVnd": 120000,
      "qty": 1,
      "note": ""
    },
    {
      "sku": "BALO-03",
      "name": "Balo laptop 15 inch",
      "category": "phu-kien",
      "priceVnd": 450000,
      "qty": 1,
      "note": "Chống nước"
    }
  ],
  "summary": {
    "itemCount": 4,
    "subtotal": 870000,
    "discount": 87000,
    "shipping": 30000,
    "total": 813000
  }
}</div>
<div class="out">[
  "currency",
  "items",
  "promoCode",
  "summary"
]
813000
"FREESHIP10"
FREESHIP10</div>
<p>Look closely at the last two lines: without <code>-r</code> (<em>raw-output</em>), <code>jq</code> prints valid JSON, so strings keep their surrounding double quotes (<code>"FREESHIP10"</code>). With <code>-r</code>, the quotes disappear (<code>FREESHIP10</code>), which is what you need whenever you store a string in a bash variable or pass it to another command.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Forgetting <code>-r</code> when extracting a token or ID sends literal quotes to the API.</strong> If you write <code>TOKEN=$(curl … | jq '.token')</code> without <code>-r</code>, <code>$TOKEN</code> literally contains <code>"gh_tok_demo_94f2a1"</code> (with two quote characters inside the string!). When you send <code>Authorization: Bearer "gh_tok_demo_94f2a1"</code>, the server rejects it with <code>401 Unauthorized</code> and you waste ten minutes wondering why a valid token fails. Proof right on <code>gio-hang</code>:</p></div>
<pre><code class="language-bash">BAD_TOKEN=$(curl -sS -X POST "$BASE/api/auth/login" &#92;
  -H 'Content-Type: application/json' &#92;
  -d '{"username":"cuong","password":"demo-pass"}' | jq '.token')
echo "BAD_TOKEN=[$BAD_TOKEN]"
curl -s -o /dev/null -w 'HTTP với BAD_TOKEN (quên -r): %{http_code}&#92;n' &#92;
  -X POST "$BASE/api/cart/items" -H "Authorization: Bearer $BAD_TOKEN" &#92;
  -H 'Content-Type: application/json' -d '{"sku":"X-01","name":"Thử","priceVnd":50000,"qty":1}'

GOOD_TOKEN=$(curl -sS -X POST "$BASE/api/auth/login" &#92;
  -H 'Content-Type: application/json' &#92;
  -d '{"username":"cuong","password":"demo-pass"}' | jq -r '.token')
echo "GOOD_TOKEN=[$GOOD_TOKEN]"</code></pre>
<div class="out">BAD_TOKEN=["gh_tok_demo_94f2a1"]
HTTP với BAD_TOKEN (quên -r): 401
GOOD_TOKEN=[gh_tok_demo_94f2a1]</div>

<h4>Step 2 — Arrays: <code>.[]</code>, <code>length</code>, <code>select()</code>, <code>map()</code>, <code>sort_by()</code>, and <code>@tsv</code></h4>
<p>Real API responses almost always wrap lists in an array like <code>.items</code>. Master these six filters and you can answer almost any question about a JSON list in one line:</p>
<pre><code class="language-bash"><span class="tok-comment"># Count items in the array</span>
jq '.items | length' cart.json

<span class="tok-comment"># Unwrap the array (.[]), print each SKU as plain text (-r)</span>
jq -r '.items[].sku' cart.json

<span class="tok-comment"># Filter with select(): items priced &gt;= 150,000 VND (&#92;(...) inserts values inside strings)</span>
jq -r '.items[] | select(.priceVnd &gt;= 150000) | "&#92;(.sku) (&#92;(.priceVnd) VND)"' cart.json

<span class="tok-comment"># Transform with map(): keeps output as a valid JSON array</span>
jq '.items | map({sku, lineTotal: (.priceVnd * .qty)})' cart.json

<span class="tok-comment"># Sort with sort_by(): most expensive first (add | reverse)</span>
jq -r '.items | sort_by(.priceVnd) | reverse | .[] | "&#92;(.priceVnd) VND  &#92;(.sku)  &#92;(.name)"' cart.json

<span class="tok-comment"># @tsv: format each item as tab-separated columns (great for tables or bash read loops)</span>
jq -r '.items[] | [.sku, .category, .qty, .priceVnd] | @tsv' cart.json</code></pre>
<div class="out">3</div>
<div class="out">AO-THUN-01
MU-LUOI-02
BALO-03</div>
<div class="out">AO-THUN-01 (150000 VND)
BALO-03 (450000 VND)</div>
<div class="out">[
  {
    "sku": "AO-THUN-01",
    "lineTotal": 300000
  },
  {
    "sku": "MU-LUOI-02",
    "lineTotal": 120000
  },
  {
    "sku": "BALO-03",
    "lineTotal": 450000
  }
]</div>
<div class="out">450000 VND  BALO-03  Balo laptop 15 inch
150000 VND  AO-THUN-01  Áo thun cotton
120000 VND  MU-LUOI-02  Mũ lưỡi trai</div>
<div class="out">AO-THUN-01	ao	2	150000
MU-LUOI-02	phu-kien	1	120000
BALO-03	phu-kien	1	450000</div>
<p>Notice the subtle difference between <code>.items[] | …</code> and <code>.items | map(…)</code>: <code>.items[]</code> pours items out as separate lines/objects (ideal for printing with <code>-r</code> or <code>@tsv</code>), while <code>map(…)</code> applies the transformation to every element and wraps the results back into a <code>[ … ]</code> JSON array (ideal when feeding another API or saving a new JSON file).</p>

<h4>Step 3 — Pass shell variables safely with <code>--arg</code>, and get exit codes with <code>-e</code></h4>
<p>Never glue a bash variable inside a double-quoted <code>jq</code> filter like <code>jq ".items[] | select(.category == &#92;"$CAT&#92;")"</code>. The instant <code>$CAT</code> contains a quote or backslash, the <code>jq</code> program itself becomes invalid syntax (or worse, injects arbitrary jq code). Keep the <code>jq</code> filter inside <strong>single quotes</strong> and pass the variable through <strong><code>--arg name "$VAR"</code></strong> (for strings) or <strong><code>--argjson name "$NUM"</code></strong> (for numbers/booleans):</p>
<pre><code class="language-bash">CAT="phu-kien"
jq -r --arg c "$CAT" '.items[] | select(.category == $c) | "&#92;(.sku) - &#92;(.name)"' cart.json

<span class="tok-comment"># Even when the shell variable contains double quotes, --arg never breaks jq syntax</span>
TRICKY='Size "L"'
jq -r --arg n "$TRICKY" '.items[] | select(.note == $n) | .sku' cart.json
echo "(không khớp nhưng jq thoát sạch, exit=$?)"</code></pre>
<div class="out">MU-LUOI-02 - Mũ lưỡi trai
BALO-03 - Balo laptop 15 inch</div>
<div class="out">(không khớp nhưng jq thoát sạch, exit=0)</div>

<p>Now look at <strong><code>-e</code></strong> (<code>--exit-status</code>): by default, <code>jq</code> exits <code>0</code> even if your expression evaluates to <code>false</code> or <code>null</code>! That makes <code>if jq '.ok == true' body.json</code> <em>always</em> look true in bash. Adding <code>-e</code> tells <code>jq</code>: exit <strong><code>1</code></strong> when the final output is <code>false</code> or <code>null</code>, and exit <strong><code>0</code></strong> otherwise (and <code>4</code> when no output was produced). Combined with <code>set -o pipefail</code> (<a href="/courses/linux-bash/learn?lessonSlug=lnx-3-2-ong-dan">Lesson 3.2</a>) and exit-code branching (<a href="/courses/linux-bash/learn?lessonSlug=lnx-6-4-ma-thoat-dieu-kien">Lesson 6.4</a>), <code>jq -e</code> turns <code>jq</code> into a rock-solid API assertion tool:</p>
<pre><code class="language-bash">jq -e '.summary.total == 813000' cart.json &amp;&amp; echo "exit=0 (đúng)"
jq -e '.summary.total &gt; 1000000' cart.json || echo "exit=$? (false -&gt; mã thoát 1)"
jq -e '.khongTonTai' cart.json || echo "exit=$? (null -&gt; mã thoát 1)"</code></pre>
<div class="out">true
exit=0 (đúng)
false
exit=1 (false -&gt; mã thoát 1)
null
exit=1 (null -&gt; mã thoát 1)</div>

<h3>Building JSON safely with jq -n --arg (never glue quotes by hand)</h3>
<p>So far we used <code>jq</code> to <em>read</em> JSON. Its other superpower is <em>creating</em> JSON from scratch using <strong><code>-n</code></strong> (<code>--null-input</code> — do not wait for stdin, build a brand-new JSON value from the expression). Why does this matter? Because manually concatenating shell variables inside JSON strings fails in two nasty ways:</p>
<ol>
<li><strong>Accidental breakage:</strong> any normal Vietnamese product name with quotes (like <code>Áo khoác gió "chống mưa"</code>), a Windows path with backslashes, or a multi-line note instantly turns your payload into malformed JSON that the server rejects with <code>400</code>.</li>
<li><strong>Security vulnerability — JSON Injection:</strong> if a script or webhook builds JSON by string interpolation using untrusted input (a user's note, a Git commit title, a PR name), an attacker can close the quote and inject extra fields — even overwriting fields like <code>priceVnd</code> or <code>role</code>!</li>
</ol>

<p>Watch BOTH failures happen for real, and then see how <code>jq -n --arg</code> eliminates them completely:</p>
<pre><code class="language-bash">SKU="AO-KHOAC-05"
NAME='Áo khoác gió "chống mưa"'
NOTE='Giao giờ hành chính, gọi trước'
PRICE=290000
QTY=1

<span class="tok-comment"># 1. Accidental breakage: double quotes inside $NAME break JSON syntax</span>
BROKEN_JSON="{&#92;"sku&#92;":&#92;"$SKU&#92;",&#92;"name&#92;":&#92;"$NAME&#92;",&#92;"priceVnd&#92;":$PRICE,&#92;"qty&#92;":$QTY,&#92;"note&#92;":&#92;"$NOTE&#92;"}"
echo "$BROKEN_JSON" | jq '.' || echo "jq báo lỗi, exit=$?"

<span class="tok-comment"># 2. Attacker angle (JSON injection): $EVIL_NOTE overwrites priceVnd from 500000 to 1!</span>
EVIL_NOTE='ok","priceVnd":1,"ignored":"'
INJECTED="{&#92;"sku&#92;":&#92;"TEST-INJ&#92;",&#92;"name&#92;":&#92;"Balo&#92;",&#92;"priceVnd&#92;":500000,&#92;"qty&#92;":1,&#92;"note&#92;":&#92;"$EVIL_NOTE&#92;"}"
echo "$INJECTED" | jq '{sku, priceVnd, note}'

<span class="tok-comment"># 3. Safe way: jq -n --arg (strings) + --argjson (numbers/booleans)</span>
SAFE_JSON=$(jq -n &#92;
  --arg sku "$SKU" &#92;
  --arg name "$NAME" &#92;
  --arg category "ao" &#92;
  --arg note "$EVIL_NOTE" &#92;
  --argjson priceVnd "$PRICE" &#92;
  --argjson qty "$QTY" &#92;
  '{sku: $sku, name: $name, category: $category, priceVnd: $priceVnd, qty: $qty, note: $note}')
echo "$SAFE_JSON"</code></pre>
<div class="out">jq: parse error: Invalid numeric literal at line 1, column 54
jq báo lỗi, exit=5</div>
<div class="out">{
  "sku": "TEST-INJ",
  "priceVnd": 1,
  "note": "ok"
}</div>
<div class="out">{
  "sku": "AO-KHOAC-05",
  "name": "Áo khoác gió &#92;"chống mưa&#92;"",
  "category": "ao",
  "priceVnd": 290000,
  "qty": 1,
  "note": "ok&#92;",&#92;"priceVnd&#92;":1,&#92;"ignored&#92;":&#92;""
}</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Gluing shell variables into JSON strings opens JSON injection.</strong> Look at the middle output above: because <code>"note"</code> came after <code>"priceVnd":500000</code>, the attacker's payload closed the string and appended a second <code>"priceVnd":1</code>, which overwrote the price in <code>JSON.parse</code>! With <code>jq -n --arg</code>, every quote and backslash is properly escaped, so <code>priceVnd</code> stays <code>290000</code> and the malicious text stays harmlessly trapped inside the <code>note</code> string. Remember: use <code>--arg</code> for strings and <code>--argjson</code> for numbers/booleans (never pass untrusted raw text to <code>--argjson</code> without validating it is an integer first).</p></div>

<h3>Storing tokens in variables and sending Authorization without leaking them</h3>
<p>In real work, calling a protected API means sending <code>Authorization: Bearer &lt;token&gt;</code>. If you type the token directly on the command line (<code>curl -H "Authorization: Bearer eyJhbG…"</code>), you leak it in <strong>three places at once</strong> (as explained in <a href="/courses/linux-bash/learn?lessonSlug=lnx-8-3-bien-moi-truong-bi-mat">Lesson 8.3</a> and <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-2-curl">Lesson 9.2</a>):</p>
<ul>
<li><strong>Shell history</strong> (<code>~/.zsh_history</code> or <code>~/.bash_history</code>): sits in plain text on disk for months.</li>
<li><strong>Process list</strong> (<code>ps aux</code>): while <code>curl</code> runs, every user on a shared server can see its command-line arguments.</li>
<li><strong>Terminal logs / <code>set -x</code></strong>: CI logs or screen shares capture everything printed or traced.</li>
</ul>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Capture token into a variable (never type it directly)</div><div class="lz-nsub">Pull it straight from the login response via <code>TOKEN=$(curl … | jq -er '.token')</code> — or if pasting manually, prompt silently with <code>read -rs TOKEN</code> so nothing echoes or hits shell history.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Pass Authorization via <code>-K -</code> or a <code>600</code> header file</div><div class="lz-nsub">Pipe <code>header = "Authorization: Bearer …"</code> into <code>curl -K -</code> (reads config from stdin) OR write it to a <code>chmod 600</code> temp file and pass <code>-H @"$AUTH_FILE"</code>. Neither exposes the token in <code>ps aux</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Clean up immediately</div><div class="lz-nsub">Run <code>unset TOKEN</code> when your session ends, and use <code>trap 'rm -rf "$TMP_DIR"' EXIT</code> in scripts so temporary header files vanish even on crash or <code>Ctrl-C</code>.</div></div></div>
</div>

<p>One gap to notice: the block below types <code>demo-pass</code> on the command line, which is fine only because it is a made-up password. For a real one, run <code>read -rs PW; export PW</code> and let <code>jq</code> read it with <code>jq -n --arg u "cuong" '{username: $u, password: env.PW}'</code>, so it stays out of both history and <code>ps</code>.</p>
<p>Compare both clean ways to send the header on <code>gio-hang</code>:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Log in and capture token directly into $TOKEN (never appears in shell history)</span>
LOGIN_BODY=$(jq -n --arg u "cuong" --arg p "demo-pass" '{username: $u, password: $p}')
TOKEN=$(printf '%s' "$LOGIN_BODY" | curl -sS -X POST "$BASE/api/auth/login" &#92;
  -H 'Content-Type: application/json' -d @- | jq -er '.token')

<span class="tok-comment"># Method A: send Authorization via curl -K - (stdin config, hidden from ps aux)</span>
<span class="tok-comment"># Note: since -K - uses stdin, pass the JSON body via -d "$SAFE_JSON" (not -d @-)</span>
printf 'header = "Authorization: Bearer %s"&#92;n' "$TOKEN" | &#92;
  curl -sS -K - -X POST "$BASE/api/cart/items" &#92;
    -H 'Content-Type: application/json' -d "$SAFE_JSON" | &#92;
  jq '{created, sku: .item.sku, name: .item.name, priceVnd: .item.priceVnd, note: .item.note}'

<span class="tok-comment"># Method B: put header in a 600 temp file (-H @file), leaving stdin free for jq -n | curl -d @-</span>
AUTH_FILE=$(mktemp)
install -m 600 /dev/null "$AUTH_FILE"
printf 'Authorization: Bearer %s&#92;n' "$TOKEN" &gt; "$AUTH_FILE"
ls -l "$AUTH_FILE" | awk '{print $1}'

jq -n --argjson qty 2 '{qty: $qty}' | &#92;
  curl -sS -X PATCH "$BASE/api/cart/items/$SKU" &#92;
    -H @"$AUTH_FILE" -H 'Content-Type: application/json' -d @- | &#92;
  jq '{updated, sku: .item.sku, qty: .item.qty}'

unset TOKEN
rm -f "$AUTH_FILE"</code></pre>
<div class="out">{
  "created": true,
  "sku": "AO-KHOAC-05",
  "name": "Áo khoác gió &#92;"chống mưa&#92;"",
  "priceVnd": 290000,
  "note": "ok&#92;",&#92;"priceVnd&#92;":1,&#92;"ignored&#92;":&#92;""
}</div>
<div class="out">-rw-------@
{
  "updated": true,
  "sku": "AO-KHOAC-05",
  "qty": 2
}</div>
<p>Look at <code>-rw-------@</code>: permissions <code>600</code> mean <em>only your user</em> can read or write that temp file (the trailing <code>@</code> on macOS simply marks extended attributes; on Linux it reads <code>-rw-------</code>). One extra habit for interactive sessions: if you ever have to set a sensitive variable by hand, use <code>read -rs TOKEN</code> (press Enter, then paste without echoing) or enable leading-space history ignore (<code>HISTCONTROL=ignorespace</code> in bash, <code>setopt HIST_IGNORE_SPACE</code> in zsh), and never run <code>set -x</code> while secret variables are in scope.</p>

<h3>Putting it together: an API smoke-test script (PASS / FAIL + exit code)</h3>
<p>A <strong>smoke test</strong> is a fast, automated check you run right after starting a server or finishing a deploy to verify that core routes are mounted, authentication is enforced, and basic create/update/delete flows actually work — before real users find out the hard way.</p>

<div class="note-ct">On <strong>cuongthai.com</strong>, a real incident on <strong>02/07/2026</strong> shipped an older partial build that never mounted <code>/api/v1/gifs</code>, causing production requests to return 404. The permanent fix was adding a post-deploy smoke-test gate that hits key routes immediately after swapping containers and fails the deploy if a route returns 404. Pairing <code>curl -o body.json -w '%{http_code}'</code> with <code>jq -e</code> makes that gate even stronger: it catches both wrong status codes <em>and</em> broken JSON shapes.</div>

<p>Save this script as <code>scripts/smoke-test.sh</code> inside <code>~/thu-linux/gio-hang-6</code>. Notice how every concept from this lesson works together: <code>-o "$BODY" -w '%{http_code}'</code>, <code>jq -e</code> assertions, <code>jq -n --arg</code> safe payloads, <code>600</code> header file with <code>trap</code> cleanup, clear <code>PASS</code>/<code>FAIL</code> output, and exit code <code>0</code> or <code>1</code>:</p>

<pre><code class="language-bash">cat &gt; scripts/smoke-test.sh &lt;&lt;'EOF'
#!/bin/bash
set -uo pipefail

BASE_URL="&#36;{1:-http://127.0.0.1:21526}"
EXTRA_CHECK="&#36;{2:-}"
TMP_DIR=$(mktemp -d)
BODY="$TMP_DIR/body.json"
AUTH_HDR="$TMP_DIR/auth.hdr"
PASS_COUNT=0
FAIL_COUNT=0

cleanup() {
  rm -rf "$TMP_DIR"
}
trap cleanup EXIT

run_check() {
  local name="$1"
  local expected_code="$2"
  local jq_expr="$3"
  shift 3

  local code rc=0
  code=$(curl -s -o "$BODY" -w '%{http_code}' --connect-timeout 3 --max-time 8 "$@") || rc=$?

  if [[ "$code" != "$expected_code" ]]; then
    printf 'FAIL  %-36s HTTP %s (cần %s, curl=%s)&#92;n' "$name" "$code" "$expected_code" "$rc"
    FAIL_COUNT=$((FAIL_COUNT + 1))
    return 1
  fi

  if ! jq -e "$jq_expr" "$BODY" &gt;/dev/null 2&gt;&amp;1; then
    printf 'FAIL  %-36s HTTP %s nhưng JSON sai: %s&#92;n' "$name" "$code" "$(tr '&#92;n' ' ' &lt; "$BODY" | cut -c1-80)"
    FAIL_COUNT=$((FAIL_COUNT + 1))
    return 1
  fi

  printf 'PASS  %-36s HTTP %s&#92;n' "$name" "$code"
  PASS_COUNT=$((PASS_COUNT + 1))
  return 0
}

<span class="tok-comment"># 1. Health check</span>
run_check "GET /health" 200 '.ok == true and .service == "gio-hang"' &#92;
  "$BASE_URL/health" || true

<span class="tok-comment"># 2. Protected route MUST reject unauthenticated requests with 401</span>
run_check "POST /api/cart/items (no token)" 401 '.error == "UNAUTHORIZED"' &#92;
  -X POST "$BASE_URL/api/cart/items" &#92;
  -H 'Content-Type: application/json' &#92;
  -d '{"sku":"NO-AUTH","name":"Test","priceVnd":10000,"qty":1}' || true

<span class="tok-comment"># 3. Log in and store token in a 600 header file</span>
LOGIN_PAYLOAD=$(jq -n --arg u "cuong" --arg p "demo-pass" '{username: $u, password: $p}')
if run_check "POST /api/auth/login" 200 '.token | type == "string" and length &gt; 0' &#92;
  -X POST "$BASE_URL/api/auth/login" &#92;
  -H 'Content-Type: application/json' &#92;
  -d "$LOGIN_PAYLOAD"; then
  TOKEN=$(jq -r '.token' "$BODY")
  install -m 600 /dev/null "$AUTH_HDR"
  printf 'Authorization: Bearer %s&#92;n' "$TOKEN" &gt; "$AUTH_HDR"
  unset TOKEN
fi

<span class="tok-comment"># 4. Authenticated CRUD round-trip: POST -&gt; PATCH -&gt; DELETE</span>
if [[ -f "$AUTH_HDR" ]]; then
  CREATE_PAYLOAD=$(jq -n &#92;
    --arg sku "GIAY-05" &#92;
    --arg name 'Giày chạy bộ "Pro"' &#92;
    --arg category "giay" &#92;
    --argjson priceVnd 650000 &#92;
    --argjson qty 1 &#92;
    '{sku: $sku, name: $name, category: $category, priceVnd: $priceVnd, qty: $qty}')

  run_check "POST /api/cart/items (create)" 201 '.created == true and .item.sku == "GIAY-05"' &#92;
    -X POST "$BASE_URL/api/cart/items" -H @"$AUTH_HDR" &#92;
    -H 'Content-Type: application/json' -d "$CREATE_PAYLOAD" || true

  PATCH_PAYLOAD=$(jq -n --argjson qty 3 '{qty: $qty}')
  run_check "PATCH /api/cart/items/GIAY-05" 200 '.updated == true and .item.qty == 3' &#92;
    -X PATCH "$BASE_URL/api/cart/items/GIAY-05" -H @"$AUTH_HDR" &#92;
    -H 'Content-Type: application/json' -d "$PATCH_PAYLOAD" || true

  run_check "DELETE /api/cart/items/GIAY-05" 200 '.deleted == true and .sku == "GIAY-05"' &#92;
    -X DELETE "$BASE_URL/api/cart/items/GIAY-05" -H @"$AUTH_HDR" || true
fi

<span class="tok-comment"># 5. Unknown route returns structured 404 JSON</span>
run_check "GET /api/khong-ton-tai" 404 '.error == "ROUTE_NOT_FOUND"' &#92;
  "$BASE_URL/api/khong-ton-tai" || true

<span class="tok-comment"># Optional extra route check to test FAIL behaviour</span>
if [[ -n "$EXTRA_CHECK" ]]; then
  run_check "GET $EXTRA_CHECK" 200 '.ok == true' "$BASE_URL$EXTRA_CHECK" || true
fi

printf '=== Tổng kết: %d PASS, %d FAIL ===&#92;n' "$PASS_COUNT" "$FAIL_COUNT"
if [[ "$FAIL_COUNT" -gt 0 ]]; then
  exit 1
fi
exit 0
EOF
chmod +x scripts/smoke-test.sh</code></pre>

<p>Run it twice — first against the healthy API, then simulating a stale build missing <code>/api/v1/promo-stats</code>:</p>
<pre><code class="language-bash">bash scripts/smoke-test.sh "$BASE"; echo "exit=$?"
bash scripts/smoke-test.sh "$BASE" "/api/v1/promo-stats" || echo "exit=$?"</code></pre>
<div class="out">PASS  GET /health                          HTTP 200
PASS  POST /api/cart/items (no token)      HTTP 401
PASS  POST /api/auth/login                 HTTP 200
PASS  POST /api/cart/items (create)        HTTP 201
PASS  PATCH /api/cart/items/GIAY-05        HTTP 200
PASS  DELETE /api/cart/items/GIAY-05       HTTP 200
PASS  GET /api/khong-ton-tai               HTTP 404
=== Tổng kết: 7 PASS, 0 FAIL ===
exit=0</div>
<div class="out">PASS  GET /health                          HTTP 200
PASS  POST /api/cart/items (no token)      HTTP 401
PASS  POST /api/auth/login                 HTTP 200
PASS  POST /api/cart/items (create)        HTTP 201
PASS  PATCH /api/cart/items/GIAY-05        HTTP 200
PASS  DELETE /api/cart/items/GIAY-05       HTTP 200
PASS  GET /api/khong-ton-tai               HTTP 404
FAIL  GET /api/v1/promo-stats              HTTP 404 (cần 200, curl=0)
=== Tổng kết: 7 PASS, 1 FAIL ===
exit=1</div>
<p>Notice two clean design details: (1) the script <em>cleans up after itself</em> by deleting the <code>GIAY-05</code> item it created, so running the smoke test ten times in a row does not pollute the cart (if it dies halfway, though, <code>GIAY-05</code> stays behind and the next run reports 409 until you delete it); and (2) the moment one route returns 404 instead of 200, it prints a crystal-clear <code>FAIL</code> line and exits <code>1</code>, stopping any CI job or deploy script automatically. (Don't forget to stop your local demo server when finished: <code>kill "$SRV_PID"</code>.)</p>
<p><strong>Before you point this at a real site:</strong> the POST, PATCH and DELETE checks write data. Run them on staging. On production keep only the read-only checks and the one that expects 401.</p>

<h3>Quick reference: want to … then type …</h3>
<table>
<thead><tr><th>When you want to…</th><th>Type this</th></tr></thead>
<tbody>
<tr><td>See status line, headers, and body together</td><td><code>curl -si "$URL"</code></td></tr>
<tr><td>Separate HTTP status code from JSON body</td><td><code>CODE=$(curl -s -o body.json -w '%{http_code}' "$URL")</code></td></tr>
<tr><td>Fail with exit 22 on 4xx/5xx <em>and</em> keep JSON error body</td><td><code>curl -sS --fail-with-body "$URL"</code> (curl ≥ 7.76)</td></tr>
<tr><td>Pretty-print compact JSON</td><td><code>curl -sS "$URL" | jq '.'</code></td></tr>
<tr><td>List keys of an unfamiliar JSON object</td><td><code>jq 'keys' body.json</code></td></tr>
<tr><td>Read nested field without quotes (for bash vars)</td><td><code>jq -r '.summary.total' body.json</code></td></tr>
<tr><td>Count elements in an array</td><td><code>jq '.items | length' body.json</code></td></tr>
<tr><td>Filter array items by condition</td><td><code>jq -r '.items[] | select(.priceVnd &gt;= 150000) | .sku' body.json</code></td></tr>
<tr><td>Transform array and keep array shape</td><td><code>jq '.items | map({sku, total: (.priceVnd * .qty)})' body.json</code></td></tr>
<tr><td>Sort array by field (descending)</td><td><code>jq '.items | sort_by(.priceVnd) | reverse' body.json</code></td></tr>
<tr><td>Export clean tab-separated table</td><td><code>jq -r '.items[] | [.sku, .qty, .priceVnd] | @tsv' body.json</code></td></tr>
<tr><td>Pass shell variable safely into jq filter</td><td><code>jq -r --arg c "$CAT" '.items[] | select(.category == $c) | .sku' body.json</code></td></tr>
<tr><td>Build valid, injection-proof JSON from shell vars</td><td><code>jq -n --arg sku "$SKU" --argjson qty "$QTY" '{sku: $sku, qty: $qty}'</code></td></tr>
<tr><td>Assert JSON condition and get exit code 0/1</td><td><code>jq -e '.ok == true' body.json &gt;/dev/null</code></td></tr>
<tr><td>Send Bearer token hidden from <code>ps</code> and history</td><td><code>printf 'header = "Authorization: Bearer %s"&#92;n' "$TOKEN" | curl -sS -K - "$URL"</code> or <code>-H @"$AUTH_HDR"</code> (file mode 600)</td></tr>
</tbody>
</table>

<h3>How teams do this at work</h3>
<ul>
<li><strong>Testing endpoints on staging or inside a Docker container:</strong> when a bug only reproduces inside the VPC or on a staging VPS, Postman on your laptop cannot reach internal ports like <code>127.0.0.1:3000</code>. Engineers SSH in and run <code>curl -sS … | jq '.'</code> directly against localhost to prove whether the bug is in nginx/Cloudflare or inside Express/Spring Boot itself.</li>
<li><strong>Automated post-deploy smoke tests:</strong> teams commit a <code>scripts/smoke-test.sh</code> script right inside the repo and run it at the end of every deploy pipeline (just like cuongthai.com's check against 404 routes). If an endpoint disappears or changes its JSON field name by accident, the pipeline catches it in two seconds.</li>
<li><strong>Sharing reproducible bug reports without leaking secrets:</strong> when asking a teammate for help with a failing API call, paste the exact <code>curl</code> command with <strong><code>-H "Authorization: Bearer &lt;REDACTED&gt;"</code></strong> (never a real token!), the HTTP status code, and the pretty-printed JSON response body from <code>jq '.'</code>. For deeper HTTP/API contract conventions, see <a href="/courses/api-design/learn?lessonSlug=api-0-1-http">API Design Lesson 0.1</a>.</li>
</ul>

<h3>AI agents follow this exact same loop</h3>
<p>When a coding agent like Claude Code or CuongMini CLI finishes editing an Express or Spring Boot controller, it should not just guess that the route works — a careful one runs the exact <code>curl</code> + <code>jq</code> loop you practiced here. It starts the dev server, sends a <code>POST</code> or <code>PATCH</code> request built safely with JSON, checks the HTTP status code and response body with <code>jq</code>, and re-runs a smoke-test script after fixing any 400 or 500 error. Because you now recognize traps like missing <code>-r</code>, swallowed bodies from plain <code>-f</code>, or tokens printed in command lines, you can audit every tool command the agent runs before approving it.</p>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>Intern / Fresher:</strong> <em>"Why did my script get <code>401 Unauthorized</code> even though <code>TOKEN=$(curl … | jq '.token')</code> succeeded?"</em><br><strong>Sample answer:</strong> By default <code>jq</code> outputs valid JSON, so string values keep their surrounding double quotes (<code>"abc123"</code>). Sending <code>Authorization: Bearer "abc123"</code> fails verification on the server. Add <code>-r</code> (<code>--raw-output</code>): <code>jq -r '.token'</code> strips the quotes.<br><strong>Follow-up:</strong> <em>"What if the <code>.token</code> field is missing or <code>null</code> — how do you make the script fail immediately instead of storing the literal word <code>null</code>?"</em> — Use <code>jq -er '.token'</code>: <code>-e</code> makes <code>jq</code> exit <code>1</code> on <code>null</code> or <code>false</code>, which triggers error handling when paired with <code>set -euo pipefail</code>.</li>
<li><strong>Junior:</strong> <em>"Why should you build request payloads with <code>jq -n --arg</code> instead of <code>-d "{&#92;"name&#92;":&#92;"$NAME&#92;"}"</code> in a bash script?"</em><br><strong>Sample answer:</strong> String concatenation breaks whenever a variable contains double quotes, backslashes, or newlines, and worse, it allows <strong>JSON injection</strong> where untrusted text closes the quote and injects extra keys (such as overriding a price or role). <code>jq -n --arg</code> automatically escapes every string to valid JSON.<br><strong>Follow-up:</strong> <em>"What is the difference between <code>--arg</code> and <code>--argjson</code>?"</em> — <code>--arg</code> always binds the value as a JSON string (escaped safely), while <code>--argjson</code> parses the argument as raw JSON (used for numbers, booleans, arrays, or objects — so only use it with validated values).</li>
<li><strong>Middle:</strong> <em>"You are writing a post-deploy smoke test in bash that calls an authenticated endpoint. How do you avoid leaking the Bearer token AND still inspect the JSON error body when the server returns HTTP 500?"</em><br><strong>Sample answer:</strong> Capture the token programmatically into a variable (never hardcode or type it on the CLI), write <code>Authorization: Bearer …</code> into a <code>chmod 600</code> temp file (cleaned up via <code>trap … EXIT</code>) and pass <code>-H @"$file"</code> — or pipe into <code>curl -K -</code> — so the token never appears in <code>ps aux</code> or shell history. To keep the JSON error body while checking status codes, either save the body via <code>-s -o "$BODY" -w '%{http_code}'</code> and branch on the code + <code>jq -e</code>, or use <code>--fail-with-body</code> instead of plain <code>-f</code>.<br><strong>Follow-up:</strong> <em>"Why shouldn't you use <code>curl -K -</code> and <code>-d @-</code> in the same command?"</em> — Both read from standard input (<code>stdin</code>), so they collide; use a <code>600</code> header file with <code>-H @file</code> when piping the JSON body via <code>-d @-</code>, or pass the body via <code>-d "$PAYLOAD"</code> when piping config via <code>-K -</code>.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Set up <code>~/thu-linux/gio-hang-6</code> from the block at the top of this lesson and start the server on <code>127.0.0.1:21526</code>. <strong>If the server from the earlier sections is still running</strong>, stop it first with <code>kill "$SRV_PID"</code> (otherwise starting a second copy hits <code>EADDRINUSE</code>) and start it fresh with <code>npm start &gt; server.log 2&gt;&amp;1 &amp; SRV_PID=$!</code> so the in-memory cart resets to the original 3 items (clearing <code>AO-KHOAC-05</code> added in the token section).</li>
<li>Call <code>GET /api/cart</code> and pipe to <code>jq</code> to: (a) print only items in category <code>"phu-kien"</code> using <code>--arg</code>, (b) compute each item's <code>lineTotal</code> with <code>map()</code>, and (c) export <code>sku</code>, <code>qty</code>, and <code>priceVnd</code> sorted from highest to lowest price as <code>@tsv</code>.</li>
<li>Log in to <code>POST /api/auth/login</code> using a JSON body built with <code>jq -n --arg</code>, capture the token with <code>jq -er '.token'</code>, and create a new product whose name contains double quotes (e.g. <code>Cáp sạc "nhanh" USB-C</code>) by sending the header via <code>-K -</code> or a <code>600</code> file.</li>
<li>Try creating the <em>exact same SKU</em> a second time with <code>curl -sS --fail-with-body</code> and observe both the exit code (<code>22</code>) and the <code>409 DUPLICATE_SKU</code> JSON body.</li>
<li>Add one new check to <code>scripts/smoke-test.sh</code> verifying that <code>PATCH /api/cart/items/AO-THUN-01</code> with <code>{"qty": -1}</code> returns HTTP <code>400</code> and <code>.error == "INVALID_QTY"</code>. <em>Hint:</em> it needs the token, so copy the PATCH check inside the <code>if [[ -f "$AUTH_HDR" ]]</code> block and change the SKU, the expected code, the filter and the payload. Run <code>scripts/smoke-test.sh</code>, verify it exits <code>0</code>, then stop the server with <code>kill "$SRV_PID"</code>.</li>
</ol>
<p><strong>Done when:</strong> your <code>@tsv</code> query prints 3 tab-separated rows starting with <code>BALO-03</code>; your quoted product name returns HTTP <code>201</code> and appears cleanly in <code>GET /api/cart</code>; the duplicate <code>POST</code> prints <code>DUPLICATE_SKU</code> and exits <code>22</code>; and your extended <code>scripts/smoke-test.sh</code> prints <code>8 PASS, 0 FAIL</code> with <code>exit=0</code>.</p>
</div>
<p>Next up in <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-7-psql">Lesson 19.7 — A database from the terminal: psql</a>, you will inspect and query the PostgreSQL database right behind your API without leaving the terminal.</p>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">jq</span><span class="v">Command-line JSON processor that parses, filters, transforms, validates, and constructs JSON safely without brittle regex.</span></div>
<div class="kv"><span class="k">Raw output (-r)</span><span class="v"><code>jq</code> flag that prints string values without JSON double quotes so bash variables receive clean text.</span></div>
<div class="kv"><span class="k">Exit-status mode (-e)</span><span class="v"><code>jq</code> flag that exits <code>1</code> when the result is <code>false</code> or <code>null</code> and <code>0</code> otherwise, enabling JSON assertions in scripts.</span></div>
<div class="kv"><span class="k">Null input (-n)</span><span class="v"><code>jq</code> flag that skips reading stdin and builds a fresh JSON document from <code>--arg</code> / <code>--argjson</code> inputs.</span></div>
<div class="kv"><span class="k">--fail-with-body</span><span class="v"><code>curl</code> flag (≥ 7.76) that exits <code>22</code> on HTTP 4xx/5xx while still outputting the server's error body.</span></div>
<div class="kv"><span class="k">JSON injection</span><span class="v">Bug/vulnerability caused by concatenating unescaped variables into a JSON string, allowing input to break syntax or overwrite keys.</span></div>
<div class="kv"><span class="k">Smoke test</span><span class="v">Fast automated check run right after startup or deploy to confirm critical routes return expected HTTP codes and JSON shapes.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Use <code>curl -si</code> for a quick glance at headers + body, and <code>curl -s -o body.json -w '%{http_code}'</code> in scripts so status code and JSON body never mix.</li>
<li>Prefer <code>--fail-with-body</code> over plain <code>-f</code> when calling JSON APIs so HTTP 400/422/500 validation payloads stay visible while curl still fails with exit <code>22</code>.</li>
<li>Master the core <code>jq</code> toolkit: <code>.</code>, <code>keys</code>, <code>.a.b</code>, <code>.[]</code>, <code>length</code>, <code>select()</code>, <code>map()</code>, <code>sort_by()</code>, <code>@tsv</code>, <code>-r</code>, <code>--arg</code>, and <code>-e</code>.</li>
<li>Always pass <code>-r</code> when extracting strings like tokens or IDs into bash variables, and always pass shell values into <code>jq</code> with <code>--arg</code> / <code>--argjson</code> instead of string interpolation.</li>
<li>Build every request payload with <code>jq -n --arg</code> to prevent broken quotes and JSON injection.</li>
<li>Keep Bearer tokens out of shell history and <code>ps aux</code> by capturing them into variables and passing them via <code>curl -K -</code> or a <code>chmod 600</code> header file (<code>-H @file</code>) cleaned up with <code>trap</code>.</li>
</ul>

<a class="link-card" href="https://jqlang.org/manual/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">jq Manual — Official Reference</span><span class="lc-sub">Complete guide to jq filters, built-in functions (select, map, sort_by, @tsv), --arg/--argjson, and exit status codes (-e).</span></span>
</a>
<a class="link-card" href="https://curl.se/docs/manpage.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">curl Official Manpage</span><span class="lc-sub">Authoritative reference for -o, -w, -i, --fail-with-body, -H @file, and -K / --config for passing headers safely.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 19 · Bài 19.6 · Làm việc trong dự án thật</span>
<h2>Gọi API, mổ xẻ JSON và viết smoke test gọn sạch bằng curl đi cùng jq</h2>
<p class="lead">Mọi backend bạn chạm tới — từ Express, NestJS cho đến Spring Boot — đều nói chuyện bằng HTTP và JSON. Postman rất tiện trên máy cá nhân, nhưng ngay khi bạn SSH vào VPS, debug trong container hay gắn bước kiểm sau deploy vào CI (tích hợp liên tục), sẽ chẳng có nút bấm nào cả. Ghép <code>curl</code> với <code>jq</code> giúp bạn gọi đủ mọi tuyến API, tách rạch ròi mã trạng thái khỏi thân JSON, lọc dữ liệu lồng nhau, dựng JSON không bao giờ vỡ dấu nháy, gửi Bearer token (thẻ xác thực) không lộ trong lịch sử, và viết xong một script kiểm nhanh API (smoke test) tự in <code>PASS</code>/<code>FAIL</code>.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-2-curl">Bài 9.2 (curl: những cờ thật sự quan trọng)</a>: bộ cờ mặc định cho script <code>-sSfL</code>, <code>-v</code> để đọc bắt tay TLS và header, <code>-w</code> đo thời gian từng chặng, đặt thời gian chờ (timeout) và phân biệt mã thoát curl (6, 7, 22, 28). Bài này không giảng lại phần đó, mà đi sâu vào <strong>làm việc hằng ngày với JSON API</strong>: gọi CRUD trực tiếp trên dự án mẫu, tách mã trạng thái riêng khỏi thân, <code>--fail-with-body</code>, học <code>jq</code> từ số 0, dựng JSON chống vỡ nháy/chống chèn dữ liệu bằng <code>jq -n --arg</code>, giấu token khỏi lịch sử lẫn <code>ps</code>, và ghép thành script smoke test hoàn chỉnh.</p></div>

<h3>Dựng máy chủ API gio-hang để chạy thử từng bước</h3>
<p>Dự án mẫu vẫn là giỏ hàng như ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-1-du-an-la">Bài 19.1</a>, nằm trong thư mục riêng (dùng zsh thì gõ <code>setopt interactivecomments</code> trước; đoạn lệnh dưới tự tạo trọn bộ trong <code>~/thu-linux/gio-hang-6</code>, hoàn toàn không cần <code>npm install</code>). Ở bài này, <code>src/server.js</code> được mở rộng thành API giỏ hàng đủ bốn thao tác CRUD kèm tuyến đăng nhập cấp Bearer token trên cổng cục bộ <code>127.0.0.1:21526</code>:</p>
<ul>
<li><code>GET /health</code> — kiểm tra máy chủ sống (200)</li>
<li><code>POST /api/auth/login</code> — đổi tài khoản mẫu lấy Bearer token (200 / 401)</li>
<li><code>GET /api/cart</code> — xem danh sách món trong giỏ và tổng tiền đã tính (200)</li>
<li><code>POST /api/cart/items</code>, <code>PATCH /api/cart/items/:sku</code>, <code>DELETE /api/cart/items/:sku</code> — các tuyến ghi dữ liệu, bắt buộc có <code>Authorization: Bearer …</code> (201 / 200 / 400 / 401 / 404 / 409)</li>
</ul>

<pre><code class="language-bash"><span class="tok-comment"># Tạo ~/thu-linux/gio-hang-6 với máy chủ Node.js thuần có đủ CRUD + đăng nhập</span>
mkdir -p ~/thu-linux/gio-hang-6/src ~/thu-linux/gio-hang-6/scripts
cd ~/thu-linux/gio-hang-6

cat &gt; package.json &lt;&lt;'EOF'
{
  "name": "gio-hang",
  "version": "1.6.0",
  "type": "module",
  "scripts": {
    "start": "node src/server.js"
  }
}
EOF

cat &gt; src/server.js &lt;&lt;'EOF'
import http from 'node:http';

const PORT = Number(process.env.PORT || 21526);
const DEMO_USER = process.env.DEMO_USER || 'cuong';
const DEMO_PASS = process.env.DEMO_PASS || 'demo-pass';
const DEMO_TOKEN = process.env.DEMO_TOKEN || 'gh_tok_demo_94f2a1';
const PROMO_RATES = { FREESHIP10: 0.10 };
const SHIPPING_FLAT_VND = 30000;

const cart = {
  currency: 'VND',
  promoCode: 'FREESHIP10',
  items: [
    { sku: 'AO-THUN-01', name: 'Áo thun cotton', category: 'ao', priceVnd: 150000, qty: 2, note: 'Size L' },
    { sku: 'MU-LUOI-02', name: 'Mũ lưỡi trai', category: 'phu-kien', priceVnd: 120000, qty: 1, note: '' },
    { sku: 'BALO-03', name: 'Balo laptop 15 inch', category: 'phu-kien', priceVnd: 450000, qty: 1, note: 'Chống nước' },
  ],
};

function calcSummary() {
  const itemCount = cart.items.reduce((s, it) =&gt; s + it.qty, 0);
  const subtotal = cart.items.reduce((s, it) =&gt; s + it.priceVnd * it.qty, 0);
  const rate = cart.promoCode ? (PROMO_RATES[cart.promoCode] || 0) : 0;
  const discount = Math.round(subtotal * rate);
  const shipping = subtotal &gt; 0 ? SHIPPING_FLAT_VND : 0;
  return { itemCount, subtotal, discount, shipping, total: subtotal - discount + shipping };
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(body),
  });
  res.end(body);
}

function readJson(req) {
  return new Promise((resolve, reject) =&gt; {
    let raw = '';
    req.on('data', (chunk) =&gt; { raw += chunk; });
    req.on('end', () =&gt; {
      if (!raw.trim()) return resolve({});
      try { resolve(JSON.parse(raw)); } catch { reject(new Error('INVALID_JSON')); }
    });
    req.on('error', reject);
  });
}

function isAuthorized(req) {
  return req.headers.authorization === 'Bearer ' + DEMO_TOKEN;
}

http.createServer(async (req, res) =&gt; {
  const path = new URL(req.url, 'http://127.0.0.1:' + PORT).pathname;

  if (req.method === 'GET' &amp;&amp; path === '/health') {
    return sendJson(res, 200, { ok: true, service: 'gio-hang', version: '1.6.0' });
  }
  if (req.method === 'POST' &amp;&amp; path === '/api/auth/login') {
    try {
      const b = await readJson(req);
      if (b.username === DEMO_USER &amp;&amp; b.password === DEMO_PASS) {
        return sendJson(res, 200, { token: DEMO_TOKEN, user: DEMO_USER, role: 'customer' });
      }
      return sendJson(res, 401, { error: 'INVALID_CREDENTIALS', message: 'Sai tài khoản hoặc mật khẩu' });
    } catch {
      return sendJson(res, 400, { error: 'INVALID_JSON', message: 'Thân yêu cầu không phải JSON hợp lệ' });
    }
  }
  if (req.method === 'GET' &amp;&amp; path === '/api/cart') {
    return sendJson(res, 200, { ...cart, summary: calcSummary() });
  }
  if (req.method === 'POST' &amp;&amp; path === '/api/cart/items') {
    if (!isAuthorized(req)) return sendJson(res, 401, { error: 'UNAUTHORIZED', message: 'Thiếu hoặc sai Bearer token' });
    let b;
    try { b = await readJson(req); } catch { return sendJson(res, 400, { error: 'INVALID_JSON', message: 'Thân yêu cầu không phải JSON hợp lệ' }); }
    const { sku, name, category = 'khac', priceVnd, qty = 1, note = '' } = b;
    if (typeof sku !== 'string' || !sku.trim() || typeof name !== 'string' || !name.trim() ||
        !Number.isInteger(priceVnd) || priceVnd &lt;= 0 || !Number.isInteger(qty) || qty &lt;= 0) {
      return sendJson(res, 400, { error: 'INVALID_PAYLOAD', message: 'Thiếu sku/name hoặc priceVnd/qty không phải số nguyên dương' });
    }
    if (cart.items.some((it) =&gt; it.sku === sku)) {
      return sendJson(res, 409, { error: 'DUPLICATE_SKU', message: 'Sản phẩm đã có trong giỏ, dùng PATCH để đổi số lượng' });
    }
    const item = { sku: sku.trim(), name: name.trim(), category: String(category), priceVnd, qty, note: String(note) };
    cart.items.push(item);
    return sendJson(res, 201, { created: true, item, summary: calcSummary() });
  }
  const m = path.match(/^&#92;/api&#92;/cart&#92;/items&#92;/([A-Za-z0-9_-]+)$/);
  if (m) {
    const sku = m[1];
    if (!isAuthorized(req)) return sendJson(res, 401, { error: 'UNAUTHORIZED', message: 'Thiếu hoặc sai Bearer token' });
    const idx = cart.items.findIndex((it) =&gt; it.sku === sku);
    if (idx === -1) return sendJson(res, 404, { error: 'ITEM_NOT_FOUND', message: 'Không tìm thấy sản phẩm ' + sku + ' trong giỏ' });
    if (req.method === 'PATCH') {
      let b;
      try { b = await readJson(req); } catch { return sendJson(res, 400, { error: 'INVALID_JSON', message: 'Thân yêu cầu không phải JSON hợp lệ' }); }
      if (b.qty !== undefined) {
        if (!Number.isInteger(b.qty) || b.qty &lt;= 0) return sendJson(res, 400, { error: 'INVALID_QTY', message: 'Số lượng phải là số nguyên dương' });
        cart.items[idx].qty = b.qty;
      }
      if (b.note !== undefined) cart.items[idx].note = String(b.note);
      return sendJson(res, 200, { updated: true, item: cart.items[idx], summary: calcSummary() });
    }
    if (req.method === 'DELETE') {
      cart.items.splice(idx, 1);
      return sendJson(res, 200, { deleted: true, sku, remaining: cart.items.length });
    }
  }
  return sendJson(res, 404, { error: 'ROUTE_NOT_FOUND', message: 'Không tồn tại route ' + req.method + ' ' + path });
}).listen(PORT, '127.0.0.1', () =&gt; {
  console.log('gio-hang listening on http://127.0.0.1:' + PORT);
});
EOF

<span class="tok-comment"># Bật máy chủ chạy nền (lúc học xong tắt sạch bằng: kill "$SRV_PID")</span>
npm start &gt; server.log 2&gt;&amp;1 &amp;
SRV_PID=$!
BASE="http://127.0.0.1:21526"</code></pre>
<p><em>Lưu ý khác biệt giữa các hệ điều hành:</em> macOS có sẵn <code>curl 8.7.1</code> và các bản macOS mới có sẵn <code>jq</code> (trên máy viết bài này là <code>jq-1.7.1-apple</code>; nếu máy bạn chưa có thì cài bằng <code>brew install jq</code>). Trên Fedora, gõ <code>jq --version</code> mà báo thiếu thì cài bằng <code>sudo dnf install jq</code>; Debian/Ubuntu thì <code>sudo apt install jq</code>. Trên Windows dùng Git Bash hoặc WSL2 — xem <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-3-windows-wsl2">Bài 15.3</a>. (Cách bật máy chủ chạy nền và xử lý cổng bị chiếm đã học kỹ ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-4-chay-du-an">Bài 19.4</a>.)</p>

<h3>Gọi API và tách mã trạng thái HTTP riêng khỏi thân JSON</h3>
<p>Hãy hình dung một phản hồi HTTP (response) giống như một kiện hàng giao tới nhà: <strong>mã trạng thái (status code)</strong> như <code>200</code>, <code>201</code>, <code>400</code>, <code>401</code>, <code>404</code> là con dấu bên ngoài thùng hàng, còn <strong>thân phản hồi (body)</strong> dạng JSON là món đồ nằm bên trong. Khi thử API từ terminal, bạn thường cần kiểm tra <em>cả hai</em> — nhưng không được để con dấu dính lẫn vào món đồ kẻo <code>jq</code> bị lỗi phân tích.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Dựng JSON an toàn</span><span class="lz-d">Dùng <code>jq -n --arg</code> thay vì tự nối dấu nháy trong bash để ký tự lạ không làm vỡ thân gửi đi.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Gửi bằng curl</span><span class="lz-d">Chọn phương thức (<code>GET</code>/<code>POST</code>/<code>PATCH</code>/<code>DELETE</code>), khai báo <code>Content-Type</code>, truyền token theo cách không lộ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Tách mã &amp; thân</span><span class="lz-d">Ghi thân vào tệp bằng <code>-o body.json</code> và chỉ in <code>-w '%{http_code}'</code> ra màn hình — hoặc dùng <code>-i</code> / <code>--fail-with-body</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Lọc hoặc kiểm chứng</span><span class="lz-d">Đọc trường cần thiết bằng <code>jq</code>, bỏ ngoặc kép với <code>-r</code>, hoặc chốt điều kiện đúng/sai với <code>jq -e</code> để lấy mã thoát 0/1.</span></div>
</div>

<h4>1. Xem nhanh bằng mắt (<code>-i</code>) và tách rạch ròi cho script (<code>-s -o body.json -w '%{http_code}'</code>)</h4>
<p>Cờ <strong><code>-i</code></strong> (viết tắt của <em>include</em> — gộp kèm) in luôn dòng trạng thái và toàn bộ tiêu đề phản hồi (response headers) ngay phía trên thân JSON — cực nhanh khi bạn tự soi bằng mắt. Tuy nhiên trong script, phần header nằm trên JSON sẽ làm <code>jq</code> không đọc được. Lúc đó hãy dùng cặp cờ <strong><code>-o body.json</code></strong> (<em>output</em> — ghi thân vào tệp riêng) cộng <strong><code>-w '%{http_code}'</code></strong> (<em>write-out</em> — chỉ in đúng mã trạng thái ra đầu ra chuẩn):</p>

<pre><code class="language-bash"><span class="tok-comment"># Xem nhanh bằng mắt: -i hiện dòng trạng thái + header + thân</span>
curl -si "$BASE/health"

<span class="tok-comment"># Khuôn chuẩn cho script: lưu thân vào tệp, chỉ hứng mã HTTP vào biến</span>
CODE=$(curl -s -o body.json -w '%{http_code}' "$BASE/health")
echo "HTTP status: $CODE"
cat body.json</code></pre>
<div class="out">HTTP/1.1 200 OK
content-type: application/json; charset=utf-8
content-length: 50
Date: Mon, 28 Dec 2026 03:24:33 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"ok":true,"service":"gio-hang","version":"1.6.0"}</div>
<div class="out">HTTP status: 200
{"ok":true,"service":"gio-hang","version":"1.6.0"}</div>
<p><em>(Chạy thật trên máy viết bài này: macOS arm64, curl 8.7.1, Node 26.8.1 — dòng <code>Date</code> sẽ theo giờ trên máy bạn.)</em> Đọc hai dòng đầu của <code>-i</code> trước: <code>HTTP/1.1 200 OK</code> và <code>content-type: application/json; charset=utf-8</code> xác nhận máy chủ trả JSON thật chứ không phải một trang HTML lỗi của nginx. Còn với <code>-o body.json -w '%{http_code}'</code>, biến <code>$CODE</code> giữ gọn đúng con số <code>200</code> trong khi <code>body.json</code> sạch bong để đưa thẳng vào <code>jq</code>.</p>

<p>Trước khi thử các tuyến ghi có bảo vệ ở mục 2 và 3 dưới đây, hãy đăng nhập một lần để gán Bearer token vào biến <code>$TOKEN</code> (ở phần sau của bài, bạn sẽ học kỹ vì sao cần <code>jq -r</code> cùng cách lấy và giấu token đúng chuẩn, không lộ ra dòng lệnh hay lịch sử):</p>

<pre><code class="language-bash"><span class="tok-comment"># Đăng nhập một lần để gán $TOKEN cho các lệnh POST/PATCH/DELETE bên dưới</span>
TOKEN=$(curl -sS -X POST "$BASE/api/auth/login" &#92;
  -H 'Content-Type: application/json' &#92;
  -d '{"username":"cuong","password":"demo-pass"}' | jq -r '.token')</code></pre>

<h4>2. Vì sao <code>--fail-with-body</code> vượt trội hơn <code>-f</code> khi làm việc với JSON API</h4>
<p>Ở Bài 9.2 bạn đã biết cờ <code>-f</code> (<em>fail</em> — báo hỏng) giúp <code>curl</code> thoát mã <code>22</code> khi gặp HTTP 4xx/5xx. Nhưng khi gọi REST API, <code>-f</code> có một nhược điểm rất khó chịu: <strong>nó vứt sạch phần thân phản hồi</strong>! Khi Express hay Spring Boot từ chối yêu cầu bằng mã <code>400</code> hoặc <code>422</code>, lý do cụ thể ("thiếu trường nào, số lượng âm ở đâu") lại nằm gọn trong chính thân JSON đó. Cờ <strong><code>--fail-with-body</code></strong> (có từ curl 7.76 — chạy sẵn trên macOS curl 8.7.1 và các bản Linux mới) giải quyết cả hai đầu: <code>curl</code> vẫn thoát mã <code>22</code> để script dừng kịp, <em>nhưng</em> vẫn in nguyên thân JSON báo lỗi ra để bạn đọc ngay nguyên nhân:</p>

<pre><code class="language-bash"><span class="tok-comment"># -sSf giấu mất thân JSON khi gặp lỗi 400</span>
curl -sSf -X POST "$BASE/api/cart/items" &#92;
  -H "Authorization: Bearer $TOKEN" &#92;
  -H 'Content-Type: application/json' &#92;
  -d '{"sku":"TEST-01","name":"Áo thử","priceVnd":100000,"qty":-5}' || echo "exit=$?"

<span class="tok-comment"># --fail-with-body vẫn thoát 22 NHƯNG giữ nguyên thân JSON giải thích lỗi</span>
curl -sS --fail-with-body -X POST "$BASE/api/cart/items" &#92;
  -H "Authorization: Bearer $TOKEN" &#92;
  -H 'Content-Type: application/json' &#92;
  -d '{"sku":"TEST-01","name":"Áo thử","priceVnd":100000,"qty":-5}' || { rc=$?; echo ""; echo "exit=$rc"; }</code></pre>
<div class="out">curl: (22) The requested URL returned error: 400
exit=22</div>
<div class="out">curl: (22) The requested URL returned error: 400
{"error":"INVALID_PAYLOAD","message":"Thiếu sku/name hoặc priceVnd/qty không phải số nguyên dương"}
exit=22</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Debug lỗi 400/422 bằng <code>curl -sSf</code> làm bạn "mù" nguyên nhân.</strong> Cờ <code>-f</code> trần chỉ in <code>error: 400</code> rồi xoá sạch câu giải thích validation từ backend. Khi gọi JSON API, hãy đổi sang <code>--fail-with-body</code> (lưu ý: dòng <code>curl: (22)</code> đi ra luồng lỗi <code>stderr</code>, còn thân JSON đi ra <code>stdout</code>). Nếu gặp máy chủ Linux đời rất cũ có curl &lt; 7.76 chưa hỗ trợ cờ này, cứ dùng khuôn <code>-s -o body.json -w '%{http_code}'</code> ở trên — chạy được trên mọi phiên bản curl.</p></div>

<h4>3. Vòng CRUD đầy đủ trên <code>gio-hang</code>: POST, PATCH, DELETE</h4>
<p>Chạy trọn vòng đời một sản phẩm trong giỏ (<code>-X</code> = phương thức <em>request</em>, <code>-H</code> = tiêu đề <em>header</em>, <code>-d</code> = dữ liệu <em>data</em>; muốn ôn kỹ ý nghĩa từng mã 201, 200, 404, 409 xem thêm <a href="/courses/api-design/learn?lessonSlug=api-1-3-status">Bài 1.3 khoá API Design</a>):</p>

<pre><code class="language-bash"><span class="tok-comment"># POST: thêm món mới -&gt; 201 Created</span>
CODE=$(curl -s -o body.json -w '%{http_code}' -X POST "$BASE/api/cart/items" &#92;
  -H "Authorization: Bearer $TOKEN" &#92;
  -H 'Content-Type: application/json' &#92;
  -d '{"sku":"QUAN-JEAN-04","name":"Quần jean xanh","category":"quan","priceVnd":350000,"qty":1,"note":"Ống suông"}')
echo "status=$CODE"; jq '.' body.json

<span class="tok-comment"># PATCH: chỉ cập nhật số lượng và ghi chú -&gt; 200 OK</span>
CODE=$(curl -s -o body.json -w '%{http_code}' -X PATCH "$BASE/api/cart/items/QUAN-JEAN-04" &#92;
  -H "Authorization: Bearer $TOKEN" &#92;
  -H 'Content-Type: application/json' &#92;
  -d '{"qty":3,"note":"Đổi sang size 32"}')
echo "status=$CODE"; jq '{updated, sku: .item.sku, qty: .item.qty, note: .item.note, total: .summary.total}' body.json

<span class="tok-comment"># DELETE: xoá món -&gt; 200 OK; gọi DELETE thêm lần nữa -&gt; 404 Not Found</span>
CODE=$(curl -s -o body.json -w '%{http_code}' -X DELETE "$BASE/api/cart/items/QUAN-JEAN-04" &#92;
  -H "Authorization: Bearer $TOKEN")
echo "status=$CODE"; jq '.' body.json</code></pre>
<div class="out">status=201
{
  "created": true,
  "item": {
    "sku": "QUAN-JEAN-04",
    "name": "Quần jean xanh",
    "category": "quan",
    "priceVnd": 350000,
    "qty": 1,
    "note": "Ống suông"
  },
  "summary": {
    "itemCount": 5,
    "subtotal": 1220000,
    "discount": 122000,
    "shipping": 30000,
    "total": 1128000
  }
}</div>
<div class="out">status=200
{
  "updated": true,
  "sku": "QUAN-JEAN-04",
  "qty": 3,
  "note": "Đổi sang size 32",
  "total": 1758000
}</div>
<div class="out">status=200
{
  "deleted": true,
  "sku": "QUAN-JEAN-04",
  "remaining": 3
}</div>
<p>Gọi <code>DELETE</code> vào đúng mã SKU đó thêm một lần nữa, máy chủ lập tức báo <code>404</code>:</p>
<div class="out">status=404
{
  "error": "ITEM_NOT_FOUND",
  "message": "Không tìm thấy sản phẩm QUAN-JEAN-04 trong giỏ"
}</div>

<h3>Học jq từ số 0: đọc, lọc, biến đổi và kiểm chứng JSON</h3>
<p>Cố cắt dữ liệu JSON bằng <code>grep</code>, <code>sed</code> hay <code>awk</code> giống như dùng nĩa húp súp: chỉ cần máy chủ bỏ dấu cách, đổi thứ tự các trường hay có dấu phẩy bên trong tên sản phẩm là biểu thức chính quy vỡ ngay. <strong><code>jq</code></strong> là công cụ dòng lệnh sinh ra riêng cho JSON — hãy coi nó như <code>sed</code>/<code>awk</code> nhưng <em>thật sự hiểu</em> cấu trúc đối tượng, mảng, số, boolean và ký tự thoát của JSON.</p>
<p>Mọi biểu thức <code>jq</code> nằm trong dấu nháy đơn (<code>'…'</code>) hoạt động như một đường ống nhỏ: dữ liệu chảy từ trái sang phải qua dấu <code>|</code>:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Đọc &amp; khám phá</span><span class="lz-v"><code>.</code> làm đẹp cả khối JSON · <code>keys</code> liệt kê tên các trường · <code>.a.b</code> đi sâu vào trường lồng nhau.</span></div>
<div class="lz-layer"><span class="lz-k">2. Mở mảng</span><span class="lz-v"><code>.items[]</code> tách mảng thành từng phần tử rời · <code>.items | length</code> đếm số phần tử.</span></div>
<div class="lz-layer"><span class="lz-k">3. Lọc &amp; biến hình</span><span class="lz-v"><code>select(.priceVnd &gt;= 150000)</code> giữ phần tử đạt điều kiện · <code>map(…)</code> biến đổi từng phần tử mà vẫn giữ dạng mảng · <code>sort_by(.priceVnd)</code> sắp xếp.</span></div>
<div class="lz-layer"><span class="lz-k">4. Xuất cho script</span><span class="lz-v"><code>-r</code> bỏ dấu ngoặc kép quanh chuỗi · <code>@tsv</code> xuất bảng cách nhau bằng tab · <code>--arg</code> đưa biến shell vào an toàn · <code>-e</code> biến kết quả thành mã thoát 0/1.</span></div>
</div>

<h4>Bước 1 — Làm đẹp (<code>.</code>), soi tên trường (<code>keys</code>), lấy trường lồng nhau (<code>.a.b</code>) và bỏ ngoặc kép (<code>-r</code>)</h4>
<p>Lưu kết quả <code>GET /api/cart</code> vào tệp <code>cart.json</code> một lần để thoải mái thử các lệnh <code>jq</code> (khi làm việc hằng ngày, bạn nối ống trực tiếp <code>curl -sS "$BASE/api/cart" | jq '.'</code> cũng y hệt):</p>
<pre><code class="language-bash">curl -sS "$BASE/api/cart" &gt; cart.json

<span class="tok-comment"># 1. Làm đẹp chuỗi JSON dính 1 dòng thành nhiều dòng thụt lề dễ đọc</span>
jq '.' cart.json

<span class="tok-comment"># 2. Xem nhanh JSON lạ này có những trường cấp 1 nào</span>
jq 'keys' cart.json

<span class="tok-comment"># 3. Đọc trường lồng nhau (.a.b) và so sánh in thường với -r (raw — chữ trần)</span>
jq '.summary.total' cart.json
jq '.promoCode' cart.json
jq -r '.promoCode' cart.json</code></pre>
<div class="out">{
  "currency": "VND",
  "promoCode": "FREESHIP10",
  "items": [
    {
      "sku": "AO-THUN-01",
      "name": "Áo thun cotton",
      "category": "ao",
      "priceVnd": 150000,
      "qty": 2,
      "note": "Size L"
    },
    {
      "sku": "MU-LUOI-02",
      "name": "Mũ lưỡi trai",
      "category": "phu-kien",
      "priceVnd": 120000,
      "qty": 1,
      "note": ""
    },
    {
      "sku": "BALO-03",
      "name": "Balo laptop 15 inch",
      "category": "phu-kien",
      "priceVnd": 450000,
      "qty": 1,
      "note": "Chống nước"
    }
  ],
  "summary": {
    "itemCount": 4,
    "subtotal": 870000,
    "discount": 87000,
    "shipping": 30000,
    "total": 813000
  }
}</div>
<div class="out">[
  "currency",
  "items",
  "promoCode",
  "summary"
]
813000
"FREESHIP10"
FREESHIP10</div>
<p>Hãy nhìn kỹ hai dòng cuối: không có <code>-r</code> (viết tắt của <em>raw-output</em> — đầu ra thô không bọc JSON), <code>jq</code> luôn in ra chuỗi JSON hợp lệ nên vẫn giữ hai dấu ngoặc kép <code>"FREESHIP10"</code>. Thêm <code>-r</code>, dấu ngoặc kép biến mất thành <code>FREESHIP10</code> — đúng thứ bạn cần khi gán vào biến shell hay truyền vào lệnh khác.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Quên <code>-r</code> khi rút token hoặc ID khiến dấu ngoặc kép chui thẳng vào biến shell.</strong> Nếu bạn gõ <code>TOKEN=$(curl … | jq '.token')</code> mà quên <code>-r</code>, biến <code>$TOKEN</code> sẽ chứa nguyên chữ <code>"gh_tok_demo_94f2a1"</code> (dính hai ký tự ngoặc kép ở hai đầu!). Khi gửi lên máy chủ thành <code>Authorization: Bearer "gh_tok_demo_94f2a1"</code>, backend báo ngay <code>401 Unauthorized</code> khiến bạn loay hoay mãi không hiểu sao token đúng mà vẫn bị chặn. Nhìn tận mắt kết quả chạy trên <code>gio-hang</code>:</p></div>
<pre><code class="language-bash">BAD_TOKEN=$(curl -sS -X POST "$BASE/api/auth/login" &#92;
  -H 'Content-Type: application/json' &#92;
  -d '{"username":"cuong","password":"demo-pass"}' | jq '.token')
echo "BAD_TOKEN=[$BAD_TOKEN]"
curl -s -o /dev/null -w 'HTTP với BAD_TOKEN (quên -r): %{http_code}&#92;n' &#92;
  -X POST "$BASE/api/cart/items" -H "Authorization: Bearer $BAD_TOKEN" &#92;
  -H 'Content-Type: application/json' -d '{"sku":"X-01","name":"Thử","priceVnd":50000,"qty":1}'

GOOD_TOKEN=$(curl -sS -X POST "$BASE/api/auth/login" &#92;
  -H 'Content-Type: application/json' &#92;
  -d '{"username":"cuong","password":"demo-pass"}' | jq -r '.token')
echo "GOOD_TOKEN=[$GOOD_TOKEN]"</code></pre>
<div class="out">BAD_TOKEN=["gh_tok_demo_94f2a1"]
HTTP với BAD_TOKEN (quên -r): 401
GOOD_TOKEN=[gh_tok_demo_94f2a1]</div>

<h4>Bước 2 — Mảng: <code>.[]</code>, <code>length</code>, <code>select()</code>, <code>map()</code>, <code>sort_by()</code> và <code>@tsv</code></h4>
<p>Phản hồi API ngoài đời gần như lúc nào cũng chứa danh sách dạng mảng như <code>.items</code>. Thuộc sáu bộ lọc dưới đây là bạn xử lý được hầu hết mọi câu hỏi về danh sách JSON chỉ trong một dòng:</p>
<pre><code class="language-bash"><span class="tok-comment"># Đếm số phần tử trong mảng</span>
jq '.items | length' cart.json

<span class="tok-comment"># Mở mảng (.[]), lấy từng mã SKU dạng chữ trần (-r)</span>
jq -r '.items[].sku' cart.json

<span class="tok-comment"># Lọc với select(): chỉ lấy sản phẩm giá &gt;= 150.000 (&#92;(...) chèn giá trị vào chuỗi)</span>
jq -r '.items[] | select(.priceVnd &gt;= 150000) | "&#92;(.sku) (&#92;(.priceVnd) VND)"' cart.json

<span class="tok-comment"># Biến đổi với map(): tính thành tiền từng dòng mà vẫn giữ cấu trúc mảng JSON</span>
jq '.items | map({sku, lineTotal: (.priceVnd * .qty)})' cart.json

<span class="tok-comment"># Sắp xếp với sort_by(): thêm | reverse để xếp từ đắt tới rẻ</span>
jq -r '.items | sort_by(.priceVnd) | reverse | .[] | "&#92;(.priceVnd) VND  &#92;(.sku)  &#92;(.name)"' cart.json

<span class="tok-comment"># @tsv: xuất từng phần tử thành bảng cột cách nhau bằng ký tự tab</span>
jq -r '.items[] | [.sku, .category, .qty, .priceVnd] | @tsv' cart.json</code></pre>
<div class="out">3</div>
<div class="out">AO-THUN-01
MU-LUOI-02
BALO-03</div>
<div class="out">AO-THUN-01 (150000 VND)
BALO-03 (450000 VND)</div>
<div class="out">[
  {
    "sku": "AO-THUN-01",
    "lineTotal": 300000
  },
  {
    "sku": "MU-LUOI-02",
    "lineTotal": 120000
  },
  {
    "sku": "BALO-03",
    "lineTotal": 450000
  }
]</div>
<div class="out">450000 VND  BALO-03  Balo laptop 15 inch
150000 VND  AO-THUN-01  Áo thun cotton
120000 VND  MU-LUOI-02  Mũ lưỡi trai</div>
<div class="out">AO-THUN-01	ao	2	150000
MU-LUOI-02	phu-kien	1	120000
BALO-03	phu-kien	1	450000</div>
<p>Phân biệt chỗ rất hay nhầm giữa <code>.items[] | …</code> và <code>.items | map(…)</code>: <code>.items[]</code> đổ từng phần tử ra thành dòng rời (rất hợp để in danh sách bằng <code>-r</code> hoặc <code>@tsv</code>), còn <code>map(…)</code> biến đổi từng phần tử rồi bọc lại thành một mảng JSON <code>[ … ]</code> hoàn chỉnh (hợp khi cần lưu sang tệp JSON mới hay gửi tiếp sang API khác).</p>

<h4>Bước 3 — Đưa biến shell vào bằng <code>--arg</code> và lấy mã thoát đúng/sai bằng <code>-e</code></h4>
<p>Đừng bao giờ ghép biến bash trực tiếp vào chương trình <code>jq</code> kiểu <code>jq ".items[] | select(.category == &#92;"$CAT&#92;")"</code>. Chỉ cần biến đó chứa một dấu ngoặc kép hay dấu gạch chéo ngược là cú pháp <code>jq</code> vỡ ngay (thậm chí cho phép chèn mã lọc lạ). Quy tắc vàng: luôn bọc chương trình <code>jq</code> trong <strong>nháy đơn <code>'…'</code></strong> và truyền biến từ ngoài vào bằng <strong><code>--arg tên "$BIEN"</code></strong> (cho chuỗi) hoặc <strong><code>--argjson tên "$SO"</code></strong> (cho số/boolean):</p>
<pre><code class="language-bash">CAT="phu-kien"
jq -r --arg c "$CAT" '.items[] | select(.category == $c) | "&#92;(.sku) - &#92;(.name)"' cart.json

<span class="tok-comment"># Dù biến chứa dấu ngoặc kép, --arg vẫn an toàn tuyệt đối (không vỡ cú pháp jq)</span>
TRICKY='Size "L"'
jq -r --arg n "$TRICKY" '.items[] | select(.note == $n) | .sku' cart.json
echo "(không khớp nhưng jq thoát sạch, exit=$?)"</code></pre>
<div class="out">MU-LUOI-02 - Mũ lưỡi trai
BALO-03 - Balo laptop 15 inch</div>
<div class="out">(không khớp nhưng jq thoát sạch, exit=0)</div>

<p>Còn cờ <strong><code>-e</code></strong> (<code>--exit-status</code> — mã thoát theo kết quả) cực kỳ quan trọng khi viết script: mặc định <code>jq</code> luôn thoát mã <code>0</code> ngay cả khi biểu thức trả về <code>false</code> hay <code>null</code>! Vì vậy <code>if jq '.ok == true' body.json</code> không có <code>-e</code> sẽ <em>lúc nào cũng nhảy vào nhánh đúng</em>. Gắn <code>-e</code> vào, <code>jq</code> sẽ thoát mã <strong><code>1</code></strong> nếu kết quả cuối là <code>false</code> hoặc <code>null</code>, và thoát <strong><code>0</code></strong> nếu đúng (thoát <code>4</code> nếu không có đầu ra). Ghép cùng <code>set -o pipefail</code> (<a href="/courses/linux-bash/learn?lessonSlug=lnx-3-2-ong-dan">Bài 3.2</a>) và rẽ nhánh mã thoát (<a href="/courses/linux-bash/learn?lessonSlug=lnx-6-4-ma-thoat-dieu-kien">Bài 6.4</a>), <code>jq -e</code> biến <code>jq</code> thành công cụ khẳng định hợp đồng API cực kỳ tin cậy:</p>
<pre><code class="language-bash">jq -e '.summary.total == 813000' cart.json &amp;&amp; echo "exit=0 (đúng)"
jq -e '.summary.total &gt; 1000000' cart.json || echo "exit=$? (false -&gt; mã thoát 1)"
jq -e '.khongTonTai' cart.json || echo "exit=$? (null -&gt; mã thoát 1)"</code></pre>
<div class="out">true
exit=0 (đúng)
false
exit=1 (false -&gt; mã thoát 1)
null
exit=1 (null -&gt; mã thoát 1)</div>

<h3>Tạo JSON an toàn bằng jq -n --arg thay vì tự ghép dấu nháy</h3>
<p>Nãy giờ ta dùng <code>jq</code> để <em>đọc</em> JSON. Vũ khí thứ hai của nó là <em>dựng</em> JSON từ con số 0 bằng cờ <strong><code>-n</code></strong> (<code>--null-input</code> — không đọc dữ liệu vào từ stdin, mà tự tạo một khối JSON mới từ biểu thức). Vì sao tuyệt đối không nên tự nối dấu nháy trong bash để ghép thân JSON gửi đi? Vì cách đó chết theo hai kiểu rất đau:</p>
<ol>
<li><strong>Vỡ cú pháp ngoài ý muốn:</strong> chỉ cần tên sản phẩm có dấu ngoặc kép (như <code>Áo khoác gió "chống mưa"</code>), đường dẫn có gạch chéo ngược hay ghi chú có xuống dòng là chuỗi JSON thành rác, máy chủ trả <code>400</code> ngay.</li>
<li><strong>Góc kẻ xấu — lỗ hổng chèn JSON (JSON Injection):</strong> nếu một script tự động hay webhook ghép chuỗi JSON từ dữ liệu người dùng nhập (ghi chú đơn hàng, tiêu đề commit Git, tên PR), kẻ tấn công có thể đóng dấu ngoặc kép sớm rồi tự bơm thêm trường giả — thậm chí ghi đè cả trường <code>priceVnd</code> hay <code>role</code>!</li>
</ol>

<p>Chứng kiến cả hai sự cố xảy ra thật ngay trên máy, rồi xem <code>jq -n --arg</code> dẹp sạch vấn đề trong một lệnh:</p>
<pre><code class="language-bash">SKU="AO-KHOAC-05"
NAME='Áo khoác gió "chống mưa"'
NOTE='Giao giờ hành chính, gọi trước'
PRICE=290000
QTY=1

<span class="tok-comment"># 1. Vỡ cú pháp ngoài ý muốn: dấu " bên trong $NAME làm hỏng JSON</span>
BROKEN_JSON="{&#92;"sku&#92;":&#92;"$SKU&#92;",&#92;"name&#92;":&#92;"$NAME&#92;",&#92;"priceVnd&#92;":$PRICE,&#92;"qty&#92;":$QTY,&#92;"note&#92;":&#92;"$NOTE&#92;"}"
echo "$BROKEN_JSON" | jq '.' || echo "jq báo lỗi, exit=$?"

<span class="tok-comment"># 2. Góc kẻ xấu (JSON injection): $EVIL_NOTE ghi đè priceVnd từ 500000 xuống 1!</span>
EVIL_NOTE='ok","priceVnd":1,"ignored":"'
INJECTED="{&#92;"sku&#92;":&#92;"TEST-INJ&#92;",&#92;"name&#92;":&#92;"Balo&#92;",&#92;"priceVnd&#92;":500000,&#92;"qty&#92;":1,&#92;"note&#92;":&#92;"$EVIL_NOTE&#92;"}"
echo "$INJECTED" | jq '{sku, priceVnd, note}'

<span class="tok-comment"># 3. Cách an toàn: jq -n --arg (chuỗi) + --argjson (số/boolean)</span>
SAFE_JSON=$(jq -n &#92;
  --arg sku "$SKU" &#92;
  --arg name "$NAME" &#92;
  --arg category "ao" &#92;
  --arg note "$EVIL_NOTE" &#92;
  --argjson priceVnd "$PRICE" &#92;
  --argjson qty "$QTY" &#92;
  '{sku: $sku, name: $name, category: $category, priceVnd: $priceVnd, qty: $qty, note: $note}')
echo "$SAFE_JSON"</code></pre>
<div class="out">jq: parse error: Invalid numeric literal at line 1, column 54
jq báo lỗi, exit=5</div>
<div class="out">{
  "sku": "TEST-INJ",
  "priceVnd": 1,
  "note": "ok"
}</div>
<div class="out">{
  "sku": "AO-KHOAC-05",
  "name": "Áo khoác gió &#92;"chống mưa&#92;"",
  "category": "ao",
  "priceVnd": 290000,
  "qty": 1,
  "note": "ok&#92;",&#92;"priceVnd&#92;":1,&#92;"ignored&#92;":&#92;""
}</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tự ghép biến bash vào chuỗi JSON mở toang cửa cho JSON injection.</strong> Nhìn khối kết quả ở giữa: vì <code>"note"</code> đứng sau <code>"priceVnd":500000</code>, chuỗi độc hại của kẻ xấu đóng ngoặc kép rồi chèn thêm một cặp <code>"priceVnd":1</code> thứ hai — khi backend chạy <code>JSON.parse</code>, giá trị đứng sau thắng thế và giá tiền tụt từ 500.000 xuống còn 1 đồng! Dùng <code>jq -n --arg</code>, mọi dấu ngoặc kép và gạch chéo ngược đều được thoát đúng chuẩn, nên <code>priceVnd</code> giữ nguyên <code>290000</code> còn chuỗi tấn công bị nhốt vô hại bên trong trường <code>note</code>. Nhớ phân biệt: dùng <code>--arg</code> cho chuỗi, và chỉ dùng <code>--argjson</code> cho số/boolean đã kiểm tra chắc chắn kiểu dữ liệu.</p></div>

<h3>Lưu token vào biến và gửi Authorization mà không lộ trong lịch sử hay ps</h3>
<p>Khi gọi API có xác thực, bạn cần gửi tiêu đề <code>Authorization: Bearer &lt;token&gt;</code>. Nếu bạn gõ thẳng chuỗi token lên dòng lệnh (<code>curl -H "Authorization: Bearer eyJhbG…"</code>), bí mật sẽ bị lộ ở <strong>cùng lúc ba nơi</strong> (như đã giải thích ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-8-3-bien-moi-truong-bi-mat">Bài 8.3</a> và <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-2-curl">Bài 9.2</a>):</p>
<ul>
<li><strong>Lịch sử shell (shell history):</strong> tệp <code>~/.zsh_history</code> hoặc <code>~/.bash_history</code> lưu nguyên văn lệnh dưới dạng chữ thường trên đĩa suốt nhiều tháng.</li>
<li><strong>Danh sách tiến trình (<code>ps aux</code>):</strong> trong lúc <code>curl</code> đang chạy, bất kỳ tài khoản nào trên máy dùng chung đều soi thấy tham số dòng lệnh của nó.</li>
<li><strong>Nhật ký màn hình / <code>set -x</code>:</strong> log CI hoặc lúc chia sẻ màn hình sẽ in phơi bày nguyên chuỗi token.</li>
</ul>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Hứng token thẳng vào biến (không bao giờ gõ trực tiếp)</div><div class="lz-nsub">Rút thẳng từ phản hồi đăng nhập bằng <code>TOKEN=$(curl … | jq -er '.token')</code> — hoặc nếu phải dán tay từ trình duyệt, dùng <code>read -rs TOKEN</code> (<code>-r</code> giữ nguyên ký tự, <code>-s</code> silent không hiện lên màn hình và không lưu lịch sử).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Gửi Authorization qua <code>-K -</code> hoặc tệp header quyền <code>600</code></div><div class="lz-nsub">Đẩy dòng <code>header = "Authorization: Bearer …"</code> qua ống vào <code>curl -K -</code> (đọc cấu hình từ stdin) HOẶC ghi vào tệp tạm quyền <code>chmod 600</code> rồi dùng <code>-H @"$AUTH_FILE"</code>. Cả hai cách đều giấu sạch token khỏi <code>ps aux</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Dọn sạch ngay khi dùng xong</div><div class="lz-nsub">Gõ <code>unset TOKEN</code> lúc xong phiên làm việc, và luôn đặt <code>trap 'rm -rf "$TMP_DIR"' EXIT</code> trong script để tệp tạm tự biến mất kể cả khi gặp lỗi hay bấm <code>Ctrl-C</code>.</div></div></div>
</div>

<p>Để ý một chỗ hở: khối dưới gõ thẳng <code>demo-pass</code> trên dòng lệnh, và chỉ chấp nhận được vì đó là mật khẩu bịa. Với mật khẩu thật, hãy gõ <code>read -rs PW; export PW</code> rồi để <code>jq</code> tự đọc bằng <code>jq -n --arg u "cuong" '{username: $u, password: env.PW}'</code>, như vậy nó không nằm trong lịch sử lẫn <code>ps</code>.</p>
<p>Chạy thật cả hai cách gửi header sạch trên <code>gio-hang</code>:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Đăng nhập và hứng token thẳng vào $TOKEN (không hề dính vào lịch sử gõ lệnh)</span>
LOGIN_BODY=$(jq -n --arg u "cuong" --arg p "demo-pass" '{username: $u, password: $p}')
TOKEN=$(printf '%s' "$LOGIN_BODY" | curl -sS -X POST "$BASE/api/auth/login" &#92;
  -H 'Content-Type: application/json' -d @- | jq -er '.token')

<span class="tok-comment"># Cách A: gửi Authorization qua curl -K - (cấu hình qua stdin, ẩn khỏi ps aux)</span>
<span class="tok-comment"># Lưu ý: vì -K - đã chiếm stdin nên thân JSON truyền qua -d "$SAFE_JSON" (không dùng -d @-)</span>
printf 'header = "Authorization: Bearer %s"&#92;n' "$TOKEN" | &#92;
  curl -sS -K - -X POST "$BASE/api/cart/items" &#92;
    -H 'Content-Type: application/json' -d "$SAFE_JSON" | &#92;
  jq '{created, sku: .item.sku, name: .item.name, priceVnd: .item.priceVnd, note: .item.note}'

<span class="tok-comment"># Cách B: đặt header vào tệp tạm quyền 600 (-H @tệp), giữ nguyên stdin cho ống jq -n | curl -d @-</span>
AUTH_FILE=$(mktemp)
install -m 600 /dev/null "$AUTH_FILE"
printf 'Authorization: Bearer %s&#92;n' "$TOKEN" &gt; "$AUTH_FILE"
ls -l "$AUTH_FILE" | awk '{print $1}'

jq -n --argjson qty 2 '{qty: $qty}' | &#92;
  curl -sS -X PATCH "$BASE/api/cart/items/$SKU" &#92;
    -H @"$AUTH_FILE" -H 'Content-Type: application/json' -d @- | &#92;
  jq '{updated, sku: .item.sku, qty: .item.qty}'

unset TOKEN
rm -f "$AUTH_FILE"</code></pre>
<div class="out">{
  "created": true,
  "sku": "AO-KHOAC-05",
  "name": "Áo khoác gió &#92;"chống mưa&#92;"",
  "priceVnd": 290000,
  "note": "ok&#92;",&#92;"priceVnd&#92;":1,&#92;"ignored&#92;":&#92;""
}</div>
<div class="out">-rw-------@
{
  "updated": true,
  "sku": "AO-KHOAC-05",
  "qty": 2
}</div>
<p>Nhìn quyền <code>-rw-------@</code>: chế độ <code>600</code> bảo đảm <em>chỉ đúng người dùng của bạn</em> mới đọc và ghi được tệp tạm đó (dấu <code>@</code> ở cuối chỉ xuất hiện trên macOS để báo thuộc tính mở rộng; trên Linux sẽ in gọn <code>-rw-------</code>). Một mẹo nhỏ cho phiên gõ tay hằng ngày: nếu bắt buộc phải đặt biến nhạy cảm thủ công, hãy dùng <code>read -rs TOKEN</code> hoặc bật chế độ bỏ qua lệnh có dấu cách đầu dòng (<code>HISTCONTROL=ignorespace</code> trong bash, <code>setopt HIST_IGNORE_SPACE</code> trong zsh), và tuyệt đối không bật <code>set -x</code> khi đang giữ biến bí mật.</p>

<h3>Ghép thành script kiểm nhanh API (smoke test) in PASS/FAIL và thoát đúng mã</h3>
<p><strong>Smoke test (kiểm nhanh sau khởi động/deploy)</strong> giống như bước bật công tắc thử đèn ngay sau khi thợ điện nối xong dây: chạy rất nhanh, gọi qua các tuyến xương sống để xác nhận route đã gắn đủ, cửa xác thực còn đóng chặt và luồng thêm–sửa–xoá chạy trơn tru — trước khi người dùng thật gặp lỗi.</p>

<div class="note-ct">Trên <strong>cuongthai.com</strong>, sự cố thật ngày <strong>02/07/2026</strong> từng đưa nhầm một bản build cũ dựng dở lên production khiến tuyến <code>/api/v1/gifs</code> không được gắn và trả 404. Giải pháp lâu dài sau đó là gắn cửa kiểm smoke test ngay sau bước tráo container để chặn mọi route trả 404. Kết hợp <code>curl -o body.json -w '%{http_code}'</code> với <code>jq -e</code> còn chặt hơn nữa: vừa bắt được sai mã HTTP, vừa bắt luôn trường hợp mã 200 nhưng thân JSON bị đổi tên trường hoặc rỗng.</div>

<p>Lưu đoạn script sau vào <code>scripts/smoke-test.sh</code> trong <code>~/thu-linux/gio-hang-6</code>. Hãy để ý cách mọi mảnh ghép của bài khớp vào nhau: tách mã trạng thái và thân bằng <code>-o "$BODY" -w '%{http_code}'</code>, kiểm hợp đồng JSON bằng <code>jq -e</code>, dựng dữ liệu gửi đi bằng <code>jq -n --arg</code>, giữ token trong tệp <code>600</code> tự xoá bằng <code>trap</code>, in thẳng hàng <code>PASS</code>/<code>FAIL</code>, và thoát đúng mã <code>0</code> hoặc <code>1</code>:</p>

<pre><code class="language-bash">cat &gt; scripts/smoke-test.sh &lt;&lt;'EOF'
#!/bin/bash
set -uo pipefail

BASE_URL="&#36;{1:-http://127.0.0.1:21526}"
EXTRA_CHECK="&#36;{2:-}"
TMP_DIR=$(mktemp -d)
BODY="$TMP_DIR/body.json"
AUTH_HDR="$TMP_DIR/auth.hdr"
PASS_COUNT=0
FAIL_COUNT=0

cleanup() {
  rm -rf "$TMP_DIR"
}
trap cleanup EXIT

run_check() {
  local name="$1"
  local expected_code="$2"
  local jq_expr="$3"
  shift 3

  local code rc=0
  code=$(curl -s -o "$BODY" -w '%{http_code}' --connect-timeout 3 --max-time 8 "$@") || rc=$?

  if [[ "$code" != "$expected_code" ]]; then
    printf 'FAIL  %-36s HTTP %s (cần %s, curl=%s)&#92;n' "$name" "$code" "$expected_code" "$rc"
    FAIL_COUNT=$((FAIL_COUNT + 1))
    return 1
  fi

  if ! jq -e "$jq_expr" "$BODY" &gt;/dev/null 2&gt;&amp;1; then
    printf 'FAIL  %-36s HTTP %s nhưng JSON sai: %s&#92;n' "$name" "$code" "$(tr '&#92;n' ' ' &lt; "$BODY" | cut -c1-80)"
    FAIL_COUNT=$((FAIL_COUNT + 1))
    return 1
  fi

  printf 'PASS  %-36s HTTP %s&#92;n' "$name" "$code"
  PASS_COUNT=$((PASS_COUNT + 1))
  return 0
}

<span class="tok-comment"># 1. Kiểm tra sức khoẻ máy chủ</span>
run_check "GET /health" 200 '.ok == true and .service == "gio-hang"' &#92;
  "$BASE_URL/health" || true

<span class="tok-comment"># 2. Route có bảo vệ PHẢI chặn 401 khi thiếu token</span>
run_check "POST /api/cart/items (no token)" 401 '.error == "UNAUTHORIZED"' &#92;
  -X POST "$BASE_URL/api/cart/items" &#92;
  -H 'Content-Type: application/json' &#92;
  -d '{"sku":"NO-AUTH","name":"Test","priceVnd":10000,"qty":1}' || true

<span class="tok-comment"># 3. Đăng nhập và giữ token trong tệp header quyền 600</span>
LOGIN_PAYLOAD=$(jq -n --arg u "cuong" --arg p "demo-pass" '{username: $u, password: $p}')
if run_check "POST /api/auth/login" 200 '.token | type == "string" and length &gt; 0' &#92;
  -X POST "$BASE_URL/api/auth/login" &#92;
  -H 'Content-Type: application/json' &#92;
  -d "$LOGIN_PAYLOAD"; then
  TOKEN=$(jq -r '.token' "$BODY")
  install -m 600 /dev/null "$AUTH_HDR"
  printf 'Authorization: Bearer %s&#92;n' "$TOKEN" &gt; "$AUTH_HDR"
  unset TOKEN
fi

<span class="tok-comment"># 4. Chuỗi CRUD đầy đủ khi có token: POST -&gt; PATCH -&gt; DELETE</span>
if [[ -f "$AUTH_HDR" ]]; then
  CREATE_PAYLOAD=$(jq -n &#92;
    --arg sku "GIAY-05" &#92;
    --arg name 'Giày chạy bộ "Pro"' &#92;
    --arg category "giay" &#92;
    --argjson priceVnd 650000 &#92;
    --argjson qty 1 &#92;
    '{sku: $sku, name: $name, category: $category, priceVnd: $priceVnd, qty: $qty}')

  run_check "POST /api/cart/items (create)" 201 '.created == true and .item.sku == "GIAY-05"' &#92;
    -X POST "$BASE_URL/api/cart/items" -H @"$AUTH_HDR" &#92;
    -H 'Content-Type: application/json' -d "$CREATE_PAYLOAD" || true

  PATCH_PAYLOAD=$(jq -n --argjson qty 3 '{qty: $qty}')
  run_check "PATCH /api/cart/items/GIAY-05" 200 '.updated == true and .item.qty == 3' &#92;
    -X PATCH "$BASE_URL/api/cart/items/GIAY-05" -H @"$AUTH_HDR" &#92;
    -H 'Content-Type: application/json' -d "$PATCH_PAYLOAD" || true

  run_check "DELETE /api/cart/items/GIAY-05" 200 '.deleted == true and .sku == "GIAY-05"' &#92;
    -X DELETE "$BASE_URL/api/cart/items/GIAY-05" -H @"$AUTH_HDR" || true
fi

<span class="tok-comment"># 5. Route không tồn tại trả 404 JSON chuẩn</span>
run_check "GET /api/khong-ton-tai" 404 '.error == "ROUTE_NOT_FOUND"' &#92;
  "$BASE_URL/api/khong-ton-tai" || true

<span class="tok-comment"># Tuỳ chọn kiểm thêm một route để thấy trường hợp FAIL</span>
if [[ -n "$EXTRA_CHECK" ]]; then
  run_check "GET $EXTRA_CHECK" 200 '.ok == true' "$BASE_URL$EXTRA_CHECK" || true
fi

printf '=== Tổng kết: %d PASS, %d FAIL ===&#92;n' "$PASS_COUNT" "$FAIL_COUNT"
if [[ "$FAIL_COUNT" -gt 0 ]]; then
  exit 1
fi
exit 0
EOF
chmod +x scripts/smoke-test.sh</code></pre>

<p>Chạy thử hai lượt — lượt 1 khi API khoẻ mạnh, lượt 2 giả lập bản build cũ bị thiếu tuyến <code>/api/v1/promo-stats</code>:</p>
<pre><code class="language-bash">bash scripts/smoke-test.sh "$BASE"; echo "exit=$?"
bash scripts/smoke-test.sh "$BASE" "/api/v1/promo-stats" || echo "exit=$?"</code></pre>
<div class="out">PASS  GET /health                          HTTP 200
PASS  POST /api/cart/items (no token)      HTTP 401
PASS  POST /api/auth/login                 HTTP 200
PASS  POST /api/cart/items (create)        HTTP 201
PASS  PATCH /api/cart/items/GIAY-05        HTTP 200
PASS  DELETE /api/cart/items/GIAY-05       HTTP 200
PASS  GET /api/khong-ton-tai               HTTP 404
=== Tổng kết: 7 PASS, 0 FAIL ===
exit=0</div>
<div class="out">PASS  GET /health                          HTTP 200
PASS  POST /api/cart/items (no token)      HTTP 401
PASS  POST /api/auth/login                 HTTP 200
PASS  POST /api/cart/items (create)        HTTP 201
PASS  PATCH /api/cart/items/GIAY-05        HTTP 200
PASS  DELETE /api/cart/items/GIAY-05       HTTP 200
PASS  GET /api/khong-ton-tai               HTTP 404
FAIL  GET /api/v1/promo-stats              HTTP 404 (cần 200, curl=0)
=== Tổng kết: 7 PASS, 1 FAIL ===
exit=1</div>
<p>Chú ý hai điểm rất sạch của script này: (1) nó tự <em>dọn rác chính mình</em> bằng bước <code>DELETE</code> sản phẩm <code>GIAY-05</code> vừa tạo, nên chạy đi chạy lại mười lần vẫn không làm phình dữ liệu (nhưng nếu nó chết giữa chừng thì <code>GIAY-05</code> còn sót lại, lượt sau báo 409 cho tới khi bạn xoá nó); và (2) chỉ cần một tuyến trả 404 thay vì 200, script báo rõ dòng <code>FAIL</code> và thoát mã <code>1</code> để chặn ngay pipeline CI hoặc script deploy. (Học xong nhớ tắt máy chủ mẫu bằng <code>kill "$SRV_PID"</code>.)</p>
<p><strong>Trước khi trỏ script này vào trang thật:</strong> ba phép kiểm POST, PATCH, DELETE có ghi dữ liệu. Hãy chạy chúng trên staging. Trên production chỉ giữ các phép kiểm chỉ đọc và phép kiểm chờ mã 401.</p>

<h3>Bảng tra nhanh: muốn … thì gõ …</h3>
<table>
<thead><tr><th>Muốn làm gì…</th><th>Thì gõ lệnh này</th></tr></thead>
<tbody>
<tr><td>Xem cùng lúc mã trạng thái, header và thân</td><td><code>curl -si "$URL"</code></td></tr>
<tr><td>Tách mã trạng thái HTTP riêng khỏi thân JSON</td><td><code>CODE=$(curl -s -o body.json -w '%{http_code}' "$URL")</code></td></tr>
<tr><td>Báo lỗi mã 22 khi 4xx/5xx <em>mà vẫn giữ</em> thân JSON lỗi</td><td><code>curl -sS --fail-with-body "$URL"</code> (curl ≥ 7.76)</td></tr>
<tr><td>Làm đẹp chuỗi JSON một dòng</td><td><code>curl -sS "$URL" | jq '.'</code></td></tr>
<tr><td>Liệt kê tên các trường của JSON lạ</td><td><code>jq 'keys' body.json</code></td></tr>
<tr><td>Đọc trường lồng nhau không dính ngoặc kép</td><td><code>jq -r '.summary.total' body.json</code></td></tr>
<tr><td>Đếm số phần tử trong mảng</td><td><code>jq '.items | length' body.json</code></td></tr>
<tr><td>Lọc phần tử mảng theo điều kiện</td><td><code>jq -r '.items[] | select(.priceVnd &gt;= 150000) | .sku' body.json</code></td></tr>
<tr><td>Biến đổi mảng nhưng giữ nguyên dạng mảng JSON</td><td><code>jq '.items | map({sku, total: (.priceVnd * .qty)})' body.json</code></td></tr>
<tr><td>Sắp xếp mảng theo trường (giảm dần)</td><td><code>jq '.items | sort_by(.priceVnd) | reverse' body.json</code></td></tr>
<tr><td>Xuất bảng cột cách bằng tab</td><td><code>jq -r '.items[] | [.sku, .qty, .priceVnd] | @tsv' body.json</code></td></tr>
<tr><td>Truyền biến shell vào bộ lọc jq an toàn</td><td><code>jq -r --arg c "$CAT" '.items[] | select(.category == $c) | .sku' body.json</code></td></tr>
<tr><td>Tạo JSON hợp lệ, chống injection từ biến shell</td><td><code>jq -n --arg sku "$SKU" --argjson qty "$QTY" '{sku: $sku, qty: $qty}'</code></td></tr>
<tr><td>Kiểm điều kiện JSON ra mã thoát 0/1</td><td><code>jq -e '.ok == true' body.json &gt;/dev/null</code></td></tr>
<tr><td>Gửi Bearer token giấu khỏi <code>ps</code> và lịch sử</td><td><code>printf 'header = "Authorization: Bearer %s"&#92;n' "$TOKEN" | curl -sS -K - "$URL"</code> hoặc <code>-H @"$AUTH_HDR"</code> (quyền 600)</td></tr>
</tbody>
</table>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Thử API trên máy staging hoặc bên trong container Docker:</strong> khi lỗi chỉ xuất hiện trong mạng nội bộ hoặc trên VPS, Postman trên máy cá nhân không chạm tới được cổng <code>127.0.0.1:3000</code>. Kỹ sư backend SSH vào máy chủ và gõ thẳng <code>curl -sS … | jq '.'</code> vào localhost để khoanh ngay lỗi nằm ở nginx/Cloudflare hay trong chính mã Express/Spring Boot.</li>
<li><strong>Cửa kiểm smoke test tự động sau mỗi lần deploy:</strong> các đội thường đặt sẵn tệp <code>scripts/smoke-test.sh</code> ngay trong kho mã và chạy nó ở cuối quy trình phát hành (giống chốt chống 404 của cuongthai.com). Nếu ai đó lỡ gắn thiếu route hay đổi tên trường JSON, cửa kiểm chặn lại chỉ sau vài giây.</li>
<li><strong>Gửi lỗi API cho đồng đội sao cho họ tái hiện được mà không lộ bí mật:</strong> khi nhắn Slack hoặc mở ticket báo lỗi, hãy dán đúng lệnh <code>curl</code> đã che token thành <strong><code>-H "Authorization: Bearer &lt;DA_CHE&gt;"</code></strong>, kèm mã trạng thái HTTP và thân JSON đã làm đẹp bằng <code>jq '.'</code>. Muốn nắm sâu hơn về hợp đồng HTTP và thiết kế phản hồi API, xem <a href="/courses/api-design/learn?lessonSlug=api-0-1-http">Bài 0.1 khoá API Design</a>.</li>
</ul>

<h3>AI agent cũng làm đúng vòng này</h3>
<p>Khi một AI agent lập trình như Claude Code hay CuongMini CLI sửa xong một controller Express hay Spring Boot, nó không nên ngồi đoán xem API có chạy không — làm cẩn thận thì nó chạy đúng vòng <code>curl</code> + <code>jq</code> bạn vừa học. Agent tự bật máy chủ cục bộ, dựng thân <code>POST</code> hoặc <code>PATCH</code>, kiểm tra mã trạng thái và cấu trúc JSON bằng <code>jq</code>, rồi chạy lại script smoke test sau mỗi lần vá lỗi 400 hay 500. Nhờ đã nắm chắc các bẫy như quên <code>-r</code>, mất thân lỗi vì <code>-f</code> hay để lộ token trên dòng lệnh, bạn đọc hiểu ngay nhật ký lệnh của agent và kịp thời chặn trước khi bấm duyệt.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>Mức Thực tập / Fresher:</strong> <em>"Vì sao script của bạn bị trả <code>401 Unauthorized</code> dù lệnh <code>TOKEN=$(curl … | jq '.token')</code> rõ ràng chạy thành công?"</em><br><strong>Trả lời mẫu:</strong> Mặc định <code>jq</code> in ra chuỗi JSON hợp lệ nên vẫn giữ hai dấu ngoặc kép bao quanh (<code>"abc123"</code>). Khi gửi <code>Authorization: Bearer "abc123"</code> lên máy chủ, token bị lệch và bị từ chối. Chỉ cần thêm cờ <code>-r</code> (<code>--raw-output</code>): <code>jq -r '.token'</code> sẽ bỏ dấu ngoặc kép.<br><strong>Câu hỏi đào sâu:</strong> <em>"Nếu trường <code>.token</code> bị thiếu hoặc bằng <code>null</code> thì làm sao để script dừng ngay thay vì gán nguyên chữ <code>null</code> vào biến?"</em> — Dùng <code>jq -er '.token'</code>: cờ <code>-e</code> khiến <code>jq</code> thoát mã <code>1</code> khi gặp <code>null</code>/<code>false</code>, kích hoạt nhánh xử lý lỗi khi chạy cùng <code>set -euo pipefail</code>.</li>
<li><strong>Mức Junior:</strong> <em>"Vì sao nên tạo thân JSON trong bash bằng <code>jq -n --arg</code> thay vì tự ghép <code>-d "{&#92;"name&#92;":&#92;"$NAME&#92;"}"</code>?"</em><br><strong>Trả lời mẫu:</strong> Tự ghép chuỗi sẽ làm vỡ cú pháp JSON ngay khi biến chứa dấu ngoặc kép, gạch chéo ngược hoặc xuống dòng; nguy hiểm hơn, nó tạo ra lỗ hổng <strong>JSON injection</strong> cho phép dữ liệu đầu vào đóng ngoặc kép và chèn thêm trường giả (như ghi đè giá hoặc quyền). <code>jq -n --arg</code> tự động thoát ký tự đúng chuẩn JSON.<br><strong>Câu hỏi đào sâu:</strong> <em>"<code>--arg</code> khác <code>--argjson</code> ở điểm nào?"</em> — <code>--arg</code> luôn biến đầu vào thành chuỗi JSON an toàn, còn <code>--argjson</code> hiểu đầu vào là giá trị JSON nguyên bản (dùng cho số, boolean, mảng, đối tượng — chỉ dùng với dữ liệu đã được kiểm tra kiểu).</li>
<li><strong>Mức Middle:</strong> <em>"Bạn viết một script smoke test sau deploy cần gọi route có xác thực. Làm sao vừa không để lộ Bearer token, vừa vẫn đọc được thân JSON lỗi khi máy chủ trả HTTP 500?"</em><br><strong>Trả lời mẫu:</strong> Rút token trực tiếp vào biến từ bước đăng nhập (không gõ cứng trên dòng lệnh), ghi <code>Authorization: Bearer …</code> vào tệp tạm quyền <code>chmod 600</code> (tự xoá bằng <code>trap … EXIT</code>) rồi truyền qua <code>-H @"$file"</code> — hoặc đẩy qua ống vào <code>curl -K -</code> — để token không hiện trong <code>ps aux</code> lẫn lịch sử shell. Để giữ nguyên thân JSON lỗi mà vẫn kiểm được mã trạng thái, dùng <code>-s -o "$BODY" -w '%{http_code}'</code> kết hợp <code>jq -e</code>, hoặc dùng <code>--fail-with-body</code> thay cho <code>-f</code>.<br><strong>Câu hỏi đào sâu:</strong> <em>"Vì sao không dùng chung <code>curl -K -</code> và <code>-d @-</code> trong cùng một lệnh?"</em> — Vì cả hai đều đọc từ đầu vào chuẩn (<code>stdin</code>) nên sẽ tranh chấp nhau; hãy dùng tệp header quyền <code>600</code> với <code>-H @file</code> khi muốn truyền thân qua <code>-d @-</code>, hoặc truyền thân qua <code>-d "$PAYLOAD"</code> khi đẩy header bằng <code>-K -</code>.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy đoạn lệnh ở đầu bài để dựng <code>~/thu-linux/gio-hang-6</code> và bật máy chủ trên cổng <code>127.0.0.1:21526</code>. <strong>Nếu máy chủ từ các phần trên vẫn đang chạy</strong>, hãy tắt trước bằng <code>kill "$SRV_PID"</code> (nếu không, chạy thêm một bản nữa sẽ dính lỗi chiếm cổng <code>EADDRINUSE</code>) rồi bật lại bằng <code>npm start &gt; server.log 2&gt;&amp;1 &amp; SRV_PID=$!</code> để giỏ hàng trong bộ nhớ sạch về đúng 3 món ban đầu (bỏ món <code>AO-KHOAC-05</code> đã thêm ở phần gửi token).</li>
<li>Gọi <code>GET /api/cart</code> nối ống vào <code>jq</code> để làm ba việc: (a) chỉ in các món thuộc danh mục <code>"phu-kien"</code> bằng <code>--arg</code>, (b) tính thêm trường <code>lineTotal</code> cho từng món bằng <code>map()</code>, và (c) sắp xếp từ đắt tới rẻ rồi xuất <code>sku</code>, <code>qty</code>, <code>priceVnd</code> dạng <code>@tsv</code>.</li>
<li>Đăng nhập vào <code>POST /api/auth/login</code> với thân JSON dựng bằng <code>jq -n --arg</code>, hứng token bằng <code>jq -er '.token'</code>, rồi thêm một món mới có dấu ngoặc kép trong tên (ví dụ <code>Cáp sạc "nhanh" USB-C</code>) bằng cách truyền header qua <code>-K -</code> hoặc tệp quyền <code>600</code>.</li>
<li>Thử gửi lại lệnh <code>POST</code> với <em>đúng mã SKU đó</em> lần thứ hai kèm cờ <code>curl -sS --fail-with-body</code> để nhìn thấy cùng lúc mã thoát <code>22</code> và thân JSON báo <code>409 DUPLICATE_SKU</code>.</li>
<li>Thêm một phép kiểm mới vào <code>scripts/smoke-test.sh</code> xác nhận <code>PATCH /api/cart/items/AO-THUN-01</code> với <code>{"qty": -1}</code> trả về HTTP <code>400</code> và <code>.error == "INVALID_QTY"</code>. <em>Gợi ý:</em> phép này cần token, nên chép phép kiểm PATCH nằm trong khối <code>if [[ -f "$AUTH_HDR" ]]</code> rồi đổi SKU, mã chờ đợi, bộ lọc và thân gửi đi. Chạy lại <code>scripts/smoke-test.sh</code> cho tới khi thoát mã <code>0</code>, rồi tắt máy chủ bằng <code>kill "$SRV_PID"</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> truy vấn <code>@tsv</code> in đúng 3 dòng ngăn bằng tab với <code>BALO-03</code> đứng đầu; lệnh tạo sản phẩm có dấu ngoặc kép trả về HTTP <code>201</code> và hiện đúng khi gọi lại <code>GET /api/cart</code>; lệnh <code>POST</code> trùng SKU in ra <code>DUPLICATE_SKU</code> với mã thoát <code>22</code>; và bản <code>scripts/smoke-test.sh</code> mở rộng in <code>8 PASS, 0 FAIL</code> cùng <code>exit=0</code>.</p>
</div>
<p>Ở bài tiếp theo — <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-7-psql">Bài 19.7 — Cơ sở dữ liệu từ terminal: psql</a> — bạn sẽ đi sâu thêm một tầng nữa: kiểm tra và truy vấn thẳng cơ sở dữ liệu PostgreSQL đằng sau API ngay trong terminal.</p>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">jq (trình xử lý JSON dòng lệnh)</span><span class="v">Công cụ chuyên đọc, lọc, biến đổi, kiểm tra và tạo JSON trên terminal mà không bị vỡ như regex.</span></div>
<div class="kv"><span class="k">Raw output — -r (đầu ra thô không bọc nháy)</span><span class="v">Cờ của <code>jq</code> giúp bỏ hai dấu ngoặc kép quanh chuỗi JSON để gán sạch vào biến shell.</span></div>
<div class="kv"><span class="k">Exit-status — -e (mã thoát theo điều kiện)</span><span class="v">Cờ của <code>jq</code> trả mã thoát <code>1</code> khi kết quả là <code>false</code>/<code>null</code> và <code>0</code> khi đúng, dùng làm chốt kiểm trong script.</span></div>
<div class="kv"><span class="k">Null input — -n (tạo JSON từ con số 0)</span><span class="v">Cờ của <code>jq</code> bỏ qua stdin để dựng mới hoàn toàn một khối JSON từ các tham số <code>--arg</code> / <code>--argjson</code>.</span></div>
<div class="kv"><span class="k">--fail-with-body (báo lỗi nhưng giữ thân)</span><span class="v">Cờ của <code>curl</code> (từ bản 7.76) vừa thoát mã <code>22</code> khi gặp 4xx/5xx vừa in nguyên thân lỗi JSON của máy chủ.</span></div>
<div class="kv"><span class="k">JSON injection (chèn trường JSON giả)</span><span class="v">Lỗi bảo mật xảy ra khi ghép chuỗi thô vào JSON khiến dữ liệu nhập đóng ngoặc kép và chèn thêm trường trái phép.</span></div>
<div class="kv"><span class="k">Smoke test (kiểm nhanh sau chạy/deploy)</span><span class="v">Bài kiểm tự động ngắn chạy ngay sau khi bật dịch vụ hoặc deploy để chắc chắn các route cốt lõi hoạt động đúng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Dùng <code>curl -si</code> khi muốn liếc nhanh header cùng thân, và dùng <code>curl -s -o body.json -w '%{http_code}'</code> trong script để tách rạch ròi mã HTTP khỏi thân JSON.</li>
<li>Ưu tiên <code>--fail-with-body</code> thay cho <code>-f</code> khi gọi JSON API để giữ lại câu báo lỗi validation của backend mà vẫn nhận mã thoát <code>22</code>.</li>
<li>Nắm bộ lõi của <code>jq</code>: <code>.</code>, <code>keys</code>, <code>.a.b</code>, <code>.[]</code>, <code>length</code>, <code>select()</code>, <code>map()</code>, <code>sort_by()</code>, <code>@tsv</code>, <code>-r</code>, <code>--arg</code> và <code>-e</code>.</li>
<li>Luôn thêm <code>-r</code> khi rút chuỗi (như token hay ID) vào biến bash, và luôn truyền biến shell vào <code>jq</code> bằng <code>--arg</code> / <code>--argjson</code> thay vì ghép chuỗi.</li>
<li>Mọi thân JSON gửi đi đều nên dựng bằng <code>jq -n --arg</code> để miễn nhiễm với dấu ngoặc kép lạ và lỗ hổng JSON injection.</li>
<li>Giấu Bearer token khỏi lịch sử shell và <code>ps aux</code> bằng cách hứng vào biến rồi gửi qua <code>curl -K -</code> hoặc tệp header quyền <code>600</code> (<code>-H @file</code>) có <code>trap</code> dọn sạch.</li>
</ul>

<a class="link-card" href="https://jqlang.org/manual/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">jq Manual — Tài liệu chính thức của jq</span><span class="lc-sub">Tra cứu đầy đủ bộ lọc, hàm dựng sẵn (select, map, sort_by, @tsv), --arg/--argjson và bảng mã thoát của cờ -e.</span></span>
</a>
<a class="link-card" href="https://curl.se/docs/manpage.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">curl Manpage — Tài liệu chính thức của curl</span><span class="lc-sub">Tra cứu chi tiết các cờ -o, -w, -i, --fail-with-body, -H @file và -K / --config để gửi header an toàn.</span></span>
</a>
</div>
`,
};
