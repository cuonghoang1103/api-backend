export default {
  title: "19.8 — 🧪 Lab 19: you are handed a strange, broken project|||19.8 — 🧪 Lab 19: bạn được giao một dự án lạ đang hỏng",
  slug: "lnx-19-8-lab",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Thực hành tổng hợp Chương 19 bằng cách tự dựng dự án don-hang hỏng 5 lỗi khác nhau, chẩn đoán và sửa hoàn toàn trên terminal kèm nhật ký gỡ lỗi, chấm tự động bằng cham.sh trên cả Mac lẫn Linux và đối chiếu git diff thật.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 19 · Lesson 19.8 · Hands-on Lab &amp; Project Milestone</span>
<h2>You are handed an unfamiliar, broken project — rescue it from the terminal alone</h2>
<p class="lead">Imagine your first week at an internship or on-call shift: a teammate leaves suddenly and hands you a small Node.js order service called <code>don-hang</code> over SSH, with no VS Code and no mouse. Five distinct failures across five different layers are keeping it broken — your mission is to diagnose, log, and fix every single one using only the terminal until <code>cham.sh</code> turns 5/5 green.</p>

<div class="callout ok"><p>↪ Built on Chapters 3, 5, 6, 8, and 9 plus <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-1-du-an-la">19.1</a>–<a href="/courses/linux-bash/learn?lessonSlug=lnx-19-7-psql">19.7</a>, and complements <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-1-quy-trinh">Debugging Methodically 1.1 (the debugging loop)</a> and <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-5-lab">Lab 1.5 (five small bugs with a debugging log)</a>. You will combine repo orientation (<a href="/courses/linux-bash/learn?lessonSlug=lnx-19-1-du-an-la">19.1</a>), terminal editing (<a href="/courses/linux-bash/learn?lessonSlug=lnx-19-2-nano-vim">19.2</a>), the edit-test-diff loop (<a href="/courses/linux-bash/learn?lessonSlug=lnx-19-3-vong-sua-thu">19.3</a>), busy ports &amp; environment variables (<a href="/courses/linux-bash/learn?lessonSlug=lnx-19-4-chay-du-an">19.4</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-5-3-tin-hieu">5.3</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-8-3-bien-moi-truong-bi-mat">8.3</a>), exit codes &amp; pipelines (<a href="/courses/linux-bash/learn?lessonSlug=lnx-19-5-ket-qua-dai">19.5</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-6-4-ma-thoat-dieu-kien">6.4</a>), and API verification with <code>curl</code> + <code>jq</code> (<a href="/courses/linux-bash/learn?lessonSlug=lnx-19-6-curl-jq">19.6</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-2-curl">9.2</a>). On Windows, run everything inside Git Bash or WSL2 (see <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-3-windows-wsl2">Lesson 15.3</a>).</p></div>

<h3>Context and mission: your first handoff ticket</h3>
<p>In real engineering teams, nobody hands you a clean, green repository. When a colleague steps out or a service misbehaves on a staging VPS, bugs rarely stay inside one JavaScript file: a calculation fails a unit test, an old background process holds the TCP port like someone who forgot to return a meeting-room key, a hidden <code>.env</code> file is missing after cloning, an API route returns the wrong HTTP status code, and the smoke-test script quietly swallows its own failure exit code — like a fire alarm whose siren wire was cut while smoke fills the room.</p>
<p>In this lab, you receive a self-contained Node.js project named <strong><code>don-hang</code></strong> (zero <code>npm install</code> required — pure <code>node:http</code> and <code>node:test</code>). It starts with <strong>exactly five bugs across five distinct layers</strong>, plus a cross-platform grader script <code>cham.sh</code> that runs identically on macOS and Linux. Right after setup, <code>cham.sh</code> reports <code>0/5</code> and exits with code <code>1</code>. It only turns <code>5/5</code> green and exits with code <code>0</code> when all five bugs are genuinely fixed.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Business logic layer — src/pricing.js</div><div class="lz-nsub">A calculation mistake breaks a unit test in <code>test/pricing.test.js</code> while the no-discount happy path still passes.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Process &amp; port layer — TCP 127.0.0.1:21540</div><div class="lz-nsub">A leftover background worker (<code>scripts/tien-trinh-cu.mjs</code>) occupies port <code>21540</code>, causing <code>EADDRINUSE</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Environment config layer — .env &amp; src/config.js</div><div class="lz-nsub">Required variable <code>ORDER_API_KEY</code> is missing because <code>.env</code> is gitignored and has not been created from <code>.env.example</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">HTTP contract layer — src/server.js</div><div class="lz-nsub"><code>POST /orders</code> creates the order JSON correctly yet responds with the wrong HTTP status code compared to <code>README.md</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Automation script layer — scripts/kiem-nhanh.sh</div><div class="lz-nsub">The smoke test pipes output through <code>tee smoke.log</code> without <code>pipefail</code>, swallowing failures and exiting with code <code>0</code>.</div></div></div>
</div>

<h4>Numbered requirements</h4>
<ol>
  <li><strong>Terminal only</strong>: do not open VS Code, Finder, or a browser. Navigate, inspect, edit, test, and verify strictly from your terminal inside <code>~/thu-linux/don-hang</code>.</li>
  <li><strong>Run the baseline grader first</strong>: run <code>bash cham.sh</code> immediately after creating the project to confirm it starts at <code>0/5</code> red.</li>
  <li><strong>Keep a debugging log</strong>: for every bug, write a short entry in <code>nhat-ky-go-loi.md</code> following the exact triad <strong>Guess → Run → Observe</strong> (<em>đoán gì, gõ gì, thấy gì</em>) before editing anything.</li>
  <li><strong>Fix one bug at a time</strong>: after each fix, verify with the specific tool (<code>npm test</code>, <code>lsof</code>/<code>ss</code>, <code>curl</code> + <code>jq</code>, exit code check), inspect <code>git diff</code>, and re-run <code>bash cham.sh</code> to watch the score climb <code>1/5 → 2/5 → 3/5 → 4/5 → 5/5</code>.</li>
  <li><strong>Stay safe and clean</strong>: never edit <code>cham.sh</code> or weaken <code>test/pricing.test.js</code>; inspect the PID with <code>ps</code> before stopping it politely with <code>kill</code> (not <code>kill -9</code> first); keep <code>.env</code> out of Git tracking.</li>
</ol>

<h3>Step 0: Generate the broken don-hang project and cham.sh grader</h3>
<p>You need Node.js 20 or newer, <code>git</code>, <code>curl</code> and <code>jq</code>; check with <code>node -v; git --version; curl --version; jq --version</code> (on Fedora: <code>sudo dnf install nodejs git curl jq</code>). On zsh, type <code>setopt interactivecomments</code> first. Then copy the whole block below and run it once. If you already have a <code>don-hang</code> folder, the first line renames it instead of deleting it. The block builds <code>~/thu-linux/don-hang</code>, initializes a Git repository with one clean baseline commit, creates the Mac/Linux-compatible grader <code>cham.sh</code>, and starts the leftover worker on <code>127.0.0.1:21540</code> with a 30-minute auto-exit safety timer so it never stays behind forever. <strong>If you work longer than 30 minutes, or close that terminal window, check 2/5 may turn green by itself.</strong> To bring the busy port back, run <code>node scripts/tien-trinh-cu.mjs &gt;/dev/null 2&gt;&amp;1 &amp;</code> inside <code>~/thu-linux/don-hang</code>. Notice why <code>cham.sh</code> works identically on macOS (<code>/bin/bash</code> 3.2, BSD tools) and Linux (bash 5, GNU tools): it probes port <code>21540</code> using Node's built-in <code>node:net</code> instead of OS-specific flags, uses only portable bash 3.2 syntax, and cleans up every temporary server inside a <code>trap cleanup EXIT</code> handler.</p>

<pre><code class="language-bash">[ ! -e ~/thu-linux/don-hang ] || mv ~/thu-linux/don-hang ~/thu-linux/don-hang.cu-$(date +%H%M%S)
mkdir -p ~/thu-linux/don-hang/src ~/thu-linux/don-hang/test ~/thu-linux/don-hang/scripts
cd ~/thu-linux/don-hang
git init -q -b main
git config user.name "Cuong Dev"
git config user.email "cuong@example.local"

cat &gt; .gitignore &lt;&lt;'EOF'
node_modules/
.env
*.log
EOF

cat &gt; .env.example &lt;&lt;'EOF'
PORT=21540
ORDER_API_KEY=khoa-don-hang-noi-bo-2026
VAT_RATE=0.10
EOF

cat &gt; README.md &lt;&lt;'EOF'
# don-hang — Dich vu tao va tinh tien don hang (Lab 19)

Du an Node.js thuan (khong can npm install).

## Chay nhanh
- Chay unit test: npm test
- Tao file moi truong tu mau: cp .env.example .env
- Chay may chu: npm start (mac dinh cong 21540)
- Chay kiem tra nhanh API: npm run smoke

## Hop dong API
- GET  /health -&gt; 200 {"ok":true,"service":"don-hang"}
- POST /orders (header X-Api-Key) -&gt; 201 {"order":{"id":...,"subtotal":...,"discount":...,"vat":...,"total":...}}
  Cong thuc: subtotal -&gt; tru giam gia -&gt; tinh VAT tren phan sau giam -&gt; total = afterDiscount + vat
EOF

cat &gt; package.json &lt;&lt;'EOF'
{
  "name": "don-hang",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "start": "node src/server.js",
    "test": "node --test",
    "smoke": "bash scripts/kiem-nhanh.sh"
  }
}
EOF

cat &gt; src/config.js &lt;&lt;'EOF'
import fs from 'node:fs';
import path from 'node:path';

function loadDotEnv(filePath = path.resolve('.env')) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, 'utf8').split(/&#92;r?&#92;n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    const val = line.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
    if (key &amp;&amp; process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

export function loadConfig() {
  loadDotEnv();
  const apiKey = process.env.ORDER_API_KEY;
  if (!apiKey) {
    console.error('[CONFIG_ERR] Thieu bien moi truong bat buoc: ORDER_API_KEY (xem .env.example)');
    process.exit(1);
  }
  return {
    port: Number(process.env.PORT || 21540),
    apiKey,
    vatRate: Number(process.env.VAT_RATE || 0.10),
  };
}
EOF

cat &gt; src/pricing.js &lt;&lt;'EOF'
export function calcOrderTotal(items, discountPercent = 0, vatRate = 0.10) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('[ORDER_ERR] Don hang phai co it nhat mot san pham');
  }
  let subtotal = 0;
  for (const item of items) {
    if (!Number.isInteger(item.qty) || item.qty &lt;= 0 || item.priceVnd &lt; 0) {
      throw new Error('[ORDER_ERR] So luong hoac don gia khong hop le');
    }
    subtotal += item.priceVnd * item.qty;
  }
  const discount = Math.round(subtotal * (discountPercent / 100));
  const afterDiscount = subtotal + discount;
  const vat = Math.round(afterDiscount * vatRate);
  const total = afterDiscount + vat;
  return { subtotal, discount, afterDiscount, vat, total };
}
EOF

cat &gt; test/pricing.test.js &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import { calcOrderTotal } from '../src/pricing.js';

test('khong giam gia van tinh dung thue VAT 10%', () =&gt; {
  const res = calcOrderTotal([{ sku: 'CHUOT', priceVnd: 200000, qty: 2 }], 0, 0.10);
  assert.equal(res.subtotal, 400000);
  assert.equal(res.vat, 40000);
  assert.equal(res.total, 440000);
});

test('ap ma giam gia 10% tru truoc roi moi tinh VAT', () =&gt; {
  const res = calcOrderTotal([{ sku: 'BAN-PHIM', priceVnd: 500000, qty: 2 }], 10, 0.10);
  assert.equal(res.subtotal, 1000000);
  assert.equal(res.discount, 100000);
  assert.equal(res.afterDiscount, 900000);
  assert.equal(res.vat, 90000);
  assert.equal(res.total, 990000);
});

test('tu choi so luong khong hop le', () =&gt; {
  assert.throws(
    () =&gt; calcOrderTotal([{ sku: 'CAP', priceVnd: 50000, qty: 0 }], 0, 0.10),
    /ORDER_ERR/
  );
});
EOF

cat &gt; src/server.js &lt;&lt;'EOF'
import http from 'node:http';
import { loadConfig } from './config.js';
import { calcOrderTotal } from './pricing.js';

const config = loadConfig();
const orders = [];
let nextId = 1;

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

function readJson(req) {
  return new Promise((resolve, reject) =&gt; {
    let raw = '';
    req.on('data', (chunk) =&gt; { raw += chunk; });
    req.on('end', () =&gt; {
      try { resolve(raw ? JSON.parse(raw) : {}); }
      catch { reject(new Error('JSON khong hop le')); }
    });
  });
}

const server = http.createServer(async (req, res) =&gt; {
  const url = new URL(req.url, &#96;http://127.0.0.1:&#36;{config.port}&#96;);

  if (req.method === 'GET' &amp;&amp; url.pathname === '/health') {
    return sendJson(res, 200, { ok: true, service: 'don-hang' });
  }

  if (url.pathname === '/orders') {
    if (req.headers['x-api-key'] !== config.apiKey) {
      return sendJson(res, 401, { error: 'Thieu hoac sai X-Api-Key' });
    }
    if (req.method === 'GET') {
      return sendJson(res, 200, { orders });
    }
    if (req.method === 'POST') {
      try {
        const body = await readJson(req);
        const calc = calcOrderTotal(body.items, body.discountPercent || 0, config.vatRate);
        const order = { id: nextId++, ...calc, createdAt: new Date().toISOString() };
        orders.push(order);
        return sendJson(res, 200, { order });
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }
  }

  return sendJson(res, 404, { error: 'Khong tim thay route' });
});

server.listen(config.port, '127.0.0.1', () =&gt; {
  console.log(&#96;[don-hang] Dang lang nghe tai http://127.0.0.1:&#36;{config.port}&#96;);
});

const shutdown = () =&gt; server.close(() =&gt; process.exit(0));
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
EOF

cat &gt; scripts/kiem-nhanh.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
set -u

BASE_URL="&#36;{BASE_URL:-http://127.0.0.1:21540}"
API_KEY="&#36;{ORDER_API_KEY:-}"
if [ -z "$API_KEY" ] &amp;&amp; [ -f .env ]; then
  API_KEY="$(grep '^ORDER_API_KEY=' .env | head -n 1 | cut -d= -f2-)"
fi

BODY_FILE="$(mktemp)"
cleanup() { rm -f "$BODY_FILE"; }
trap cleanup EXIT

kiem_api() {
  local status payload total

  status="$(curl -s --max-time 3 -o "$BODY_FILE" -w '%{http_code}' "$BASE_URL/health" || true)"
  status="&#36;{status:-000}"
  if [ "$status" != "200" ]; then
    echo "FAIL: GET /health tra HTTP $status (ky vong 200)"
    return 1
  fi
  echo "OK: GET /health -&gt; 200"

  payload="$(jq -n --arg sku "BAN-PHIM" --argjson price 500000 --argjson qty 2 --argjson disc 10 &#92;
    '{items:[{sku:$sku,priceVnd:$price,qty:$qty}],discountPercent:$disc}')"

  status="$(printf 'header = "X-Api-Key: %s"&#92;n' "$API_KEY" | curl -s --max-time 3 -K - &#92;
    -o "$BODY_FILE" -w '%{http_code}' &#92;
    -X POST -H "Content-Type: application/json" -d "$payload" &#92;
    "$BASE_URL/orders" || true)"
  status="&#36;{status:-000}"

  if [ "$status" != "201" ]; then
    echo "FAIL: POST /orders tra HTTP $status (ky vong 201)"
    return 1
  fi

  total="$(jq -er '.order.total' "$BODY_FILE" 2&gt;/dev/null || echo "")"
  if [ "$total" != "990000" ]; then
    echo "FAIL: tong tien tra ve la '$total' (ky vong 990000)"
    return 1
  fi

  echo "OK: POST /orders -&gt; 201 (total=$total)"
  return 0
}

kiem_api 2&gt;&amp;1 | tee smoke.log
EOF
chmod +x scripts/kiem-nhanh.sh

cat &gt; scripts/tien-trinh-cu.mjs &lt;&lt;'EOF'
import http from 'node:http';
const port = Number(process.env.STUB_PORT || 21540);
const ttlSec = Number(process.env.DON_HANG_STUB_TTL_SEC || 1800);
const server = http.createServer((_req, res) =&gt; {
  res.writeHead(503, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ ok: false, service: 'legacy-stub', msg: 'ban cu chua tat' }));
});
server.listen(port, '127.0.0.1');
setTimeout(() =&gt; server.close(() =&gt; process.exit(0)), ttlSec * 1000).unref();
process.on('SIGTERM', () =&gt; server.close(() =&gt; process.exit(0)));
process.on('SIGINT', () =&gt; server.close(() =&gt; process.exit(0)));
EOF

cat &gt; cham.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
set -u

PASS_COUNT=0
TOTAL=5
SRV_PID=""
MOCK_PID=""
TMP_BODY="$(mktemp)"
TMP_SRV_LOG="$(mktemp)"

cleanup() {
  for p in "$SRV_PID" "$MOCK_PID"; do
    if [ -n "$p" ] &amp;&amp; kill -0 "$p" 2&gt;/dev/null; then
      kill "$p" 2&gt;/dev/null || true
      wait "$p" 2&gt;/dev/null || true
    fi
  done
  rm -f "$TMP_BODY" "$TMP_SRV_LOG"
}
trap cleanup EXIT

port_in_use() {
  node -e '
    const net = require("node:net");
    const s = net.createServer();
    s.once("error", () =&gt; process.exit(0));
    s.once("listening", () =&gt; { s.close(() =&gt; process.exit(1)); });
    s.listen(Number(process.argv[1]), "127.0.0.1");
  ' "$1"
}

wait_ready() {
  local port="$1" pid="$2" i=0
  while [ "$i" -lt 30 ]; do
    if ! kill -0 "$pid" 2&gt;/dev/null; then
      return 1
    fi
    if curl -sf --max-time 1 "http://127.0.0.1:$port/health" &gt;/dev/null 2&gt;&amp;1; then
      return 0
    fi
    sleep 0.1
    i=$((i + 1))
  done
  return 1
}

# --- 1/5: Unit test ---
OK1=0
if npm test &gt;/dev/null 2&gt;&amp;1; then
  echo "[PASS] 1/5 Unit test: npm test xanh"
  PASS_COUNT=$((PASS_COUNT + 1))
  OK1=1
else
  echo "[FAIL] 1/5 Unit test: npm test do (chay 'npm test' de xem chi tiet)"
fi

# --- 2/5: Port 21540 must be free ---
OK2=0
if port_in_use 21540; then
  echo "[FAIL] 2/5 Cong 21540: dang bi tien trinh khac chiem (dung lsof hoac ss de kiem tra)"
else
  echo "[PASS] 2/5 Cong 21540: da trong, san sang khoi dong may chu"
  PASS_COUNT=$((PASS_COUNT + 1))
  OK2=1
fi

# --- 3/5: Environment variable (.env + ORDER_API_KEY, not tracked in Git) ---
OK3=0
if git ls-files --error-unmatch .env &gt;/dev/null 2&gt;&amp;1; then
  echo "[FAIL] 3/5 Bien moi truong: tep .env dang bi theo doi trong Git (hay go khoi Git)"
elif node -e "import('./src/config.js').then((m) =&gt; { const c = m.loadConfig(); if (!c.apiKey) process.exit(1); }).catch(() =&gt; process.exit(1))" &gt;/dev/null 2&gt;&amp;1; then
  echo "[PASS] 3/5 Bien moi truong: ORDER_API_KEY hop le va .env khong nam trong Git"
  PASS_COUNT=$((PASS_COUNT + 1))
  OK3=1
else
  echo "[FAIL] 3/5 Bien moi truong: thieu ORDER_API_KEY (kiem tra tep .env tu .env.example)"
fi

# --- 4/5: API contract (POST /orders returns 201, missing key returns 401) ---
OK4=0
if [ "$OK2" -eq 1 ] &amp;&amp; [ "$OK3" -eq 1 ]; then
  API_PORT=21540
  CHECK_KEY="$(grep '^ORDER_API_KEY=' .env | head -n 1 | cut -d= -f2-)"
  node src/server.js &gt;"$TMP_SRV_LOG" 2&gt;&amp;1 &amp;
  SRV_PID=$!
else
  API_PORT=21541
  CHECK_KEY="khoa-cham-tam-2026"
  PORT="$API_PORT" ORDER_API_KEY="$CHECK_KEY" VAT_RATE="0.10" node src/server.js &gt;"$TMP_SRV_LOG" 2&gt;&amp;1 &amp;
  SRV_PID=$!
fi

if wait_ready "$API_PORT" "$SRV_PID"; then
  payload='{"items":[{"sku":"BAN-PHIM","priceVnd":500000,"qty":2}],"discountPercent":10}'
  unauth_code="$(curl -s --max-time 3 -o "$TMP_BODY" -w '%{http_code}' &#92;
    -X POST -H "Content-Type: application/json" -d "$payload" &#92;
    "http://127.0.0.1:$API_PORT/orders" || true)"
  unauth_code="&#36;{unauth_code:-000}"
  create_code="$(printf 'header = "X-Api-Key: %s"&#92;n' "$CHECK_KEY" | curl -s --max-time 3 -K - &#92;
    -o "$TMP_BODY" -w '%{http_code}' &#92;
    -X POST -H "Content-Type: application/json" -d "$payload" &#92;
    "http://127.0.0.1:$API_PORT/orders" || true)"
  create_code="&#36;{create_code:-000}"
  has_id="$(jq -er '.order.id' "$TMP_BODY" 2&gt;/dev/null || echo "")"

  if [ "$unauth_code" != "401" ]; then
    echo "[FAIL] 4/5 Hop dong API: POST /orders khong co X-Api-Key tra HTTP $unauth_code (ky vong 401)"
  elif [ "$create_code" != "201" ] || [ -z "$has_id" ]; then
    echo "[FAIL] 4/5 Hop dong API: POST /orders tra HTTP $create_code (ky vong 201)"
  else
    echo "[PASS] 4/5 Hop dong API: POST /orders tra HTTP 201 (va chan 401 khi thieu key)"
    PASS_COUNT=$((PASS_COUNT + 1))
    OK4=1
  fi
else
  echo "[FAIL] 4/5 Hop dong API: khong khoi dong duoc may chu kiem tra"
fi

# --- 5/5: Smoke script must propagate non-zero exit code on failure ---
BASE_URL="http://127.0.0.1:21549" ORDER_API_KEY="key-gia" bash scripts/kiem-nhanh.sh &gt;/dev/null 2&gt;&amp;1
rc_fail=$?
if [ "$rc_fail" -eq 0 ]; then
  echo "[FAIL] 5/5 Script kiem nhanh: scripts/kiem-nhanh.sh nuot ma thoat (van thoat 0 khi API hong)"
else
  if [ "$OK1" -eq 1 ] &amp;&amp; [ "$OK4" -eq 1 ]; then
    BASE_URL="http://127.0.0.1:$API_PORT" ORDER_API_KEY="$CHECK_KEY" bash scripts/kiem-nhanh.sh &gt;/dev/null 2&gt;&amp;1
    rc_ok=$?
  else
    node -e '
      const http = require("node:http");
      const s = http.createServer((req, res) =&gt; {
        if (req.url === "/health") { res.writeHead(200, {"Content-Type":"application/json"}); res.end("{&#92;"ok&#92;":true}"); return; }
        res.writeHead(201, {"Content-Type":"application/json"});
        res.end("{&#92;"order&#92;":{&#92;"id&#92;":1,&#92;"total&#92;":990000}}");
      });
      s.listen(21548, "127.0.0.1");
      setTimeout(() =&gt; s.close(() =&gt; process.exit(0)), 5000).unref();
    ' &gt;/dev/null 2&gt;&amp;1 &amp;
    MOCK_PID=$!
    wait_ready 21548 "$MOCK_PID" || true
    BASE_URL="http://127.0.0.1:21548" ORDER_API_KEY="key-gia" bash scripts/kiem-nhanh.sh &gt;/dev/null 2&gt;&amp;1
    rc_ok=$?
  fi

  if [ "$rc_ok" -eq 0 ]; then
    echo "[PASS] 5/5 Script kiem nhanh: tra ma khac 0 khi API hong va ma 0 khi API dung"
    PASS_COUNT=$((PASS_COUNT + 1))
  else
    echo "[FAIL] 5/5 Script kiem nhanh: thoat ma $rc_ok khi API dung (ky vong 0)"
  fi
fi

echo "---"
echo "Ket qua: $PASS_COUNT/$TOTAL dat"
if [ "$PASS_COUNT" -eq "$TOTAL" ]; then
  echo "Trang thai: TAT CA XANH — Hoan thanh Lab 19!"
  exit 0
else
  echo "Trang thai: CHUA DAT — Con $((TOTAL - PASS_COUNT)) loi can sua"
  exit 1
fi
EOF
chmod +x cham.sh

git add .gitignore .env.example README.md package.json src test scripts cham.sh
git commit -q -m "init: ban giao du an don-hang (dang hong 5 loi)"

# Start the leftover worker occupying port 21540 (auto-exits after 30 minutes for safety)
node scripts/tien-trinh-cu.mjs &gt;/dev/null 2&gt;&amp;1 &amp;
sleep 0.3
echo "Da tao xong du an don-hang tai: $(pwd)"</code></pre>

<p>Now run your five-minute orientation and the baseline grader to see where the project stands:</p>

<pre><code class="language-bash">ls -la
git log --oneline -5
bash cham.sh || echo "MA_THOAT_CHAM=$?"</code></pre>

<div class="out">drwxr-xr-x@ .
drwxr-xr-x@ ..
-rw-r--r--@ .env.example
drwxr-xr-x@ .git
-rw-r--r--@ .gitignore
-rwxr-xr-x@ cham.sh
-rw-r--r--@ package.json
-rw-r--r--@ README.md
drwxr-xr-x@ scripts
drwxr-xr-x@ src
drwxr-xr-x@ test
9227ee7 init: ban giao du an don-hang (dang hong 5 loi)
[FAIL] 1/5 Unit test: npm test do (chay 'npm test' de xem chi tiet)
[FAIL] 2/5 Cong 21540: dang bi tien trinh khac chiem (dung lsof hoac ss de kiem tra)
[FAIL] 3/5 Bien moi truong: thieu ORDER_API_KEY (kiem tra tep .env tu .env.example)
[FAIL] 4/5 Hop dong API: POST /orders tra HTTP 200 (ky vong 201)
[FAIL] 5/5 Script kiem nhanh: scripts/kiem-nhanh.sh nuot ma thoat (van thoat 0 khi API hong)
---
Ket qua: 0/5 dat
Trang thai: CHUA DAT — Con 5 loi can sua
MA_THOAT_CHAM=1</div>

<p><em>Real output from a Mac with Node 26.8.1; the size, owner and date columns of <code>ls</code> are cut to keep it short. Your commit hash and the <code>@</code> extended-attribute mark in <code>ls -la</code> (macOS only; Linux omits <code>@</code>) will differ, while the <code>0/5</code> result and exit code <code>1</code> will match identically.</em></p>

<p>Notice how <code>cham.sh</code> isolates all five layers so you can fix bugs in any order and immediately verify each fix:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Check 5/5 · Script</span><span class="lz-v">Runs <code>scripts/kiem-nhanh.sh</code> against dead port <code>21549</code> (must exit non-zero) and against a healthy API (must exit <code>0</code>)</span></div>
  <div class="lz-layer"><span class="lz-k">Check 4/5 · HTTP API</span><span class="lz-v">Boots <code>src/server.js</code>, checks missing key returns <code>401</code> and valid <code>POST /orders</code> returns <code>201</code> with an order ID</span></div>
  <div class="lz-layer"><span class="lz-k">Check 3/5 · Config</span><span class="lz-v">Verifies <code>.env</code> is NOT tracked in Git and <code>loadConfig()</code> loads <code>ORDER_API_KEY</code> without exiting</span></div>
  <div class="lz-layer"><span class="lz-k">Check 2/5 · TCP Port</span><span class="lz-v">Uses <code>node:net</code> to confirm <code>127.0.0.1:21540</code> is free of stray processes</span></div>
  <div class="lz-layer"><span class="lz-k">Check 1/5 · Unit Test</span><span class="lz-v">Runs <code>npm test</code> (<code>node --test</code>) and requires exit code <code>0</code></span></div>
</div>

<h3>Rules of engagement and the debugging log: Guess → Run → Observe</h3>
<p>Before you touch a single line of code, create a plain text log file named <code>nhat-ky-go-loi.md</code> in <code>~/thu-linux/don-hang</code> (remember to keep it untracked or add it only after checking <code>git status</code>). Every time you investigate a failure, follow the six-step terminal loop below:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read first error</span><span class="lz-d">Pick one red check from <code>cham.sh</code> and read its first concrete failure line.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Write your guess</span><span class="lz-d">State one falsifiable hypothesis before running commands.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Run one command</span><span class="lz-d">Execute a read-only inspection command (<code>npm test</code>, <code>lsof</code>, <code>git grep</code>, <code>curl</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Record observation</span><span class="lz-d">Paste the exact line you saw — expected vs actual, PID, HTTP code, or exit code.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Apply minimal fix</span><span class="lz-d">Change only the one root cause (one code line, one process stop, or one config file).</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Re-grade &amp; diff</span><span class="lz-d">Run <code>git diff</code> and <code>bash cham.sh</code> to confirm the score moved up cleanly.</span></div>
</div>

<p>Use this exact template for <code>nhat-ky-go-loi.md</code> (five short blocks, one per bug):</p>

<pre><code class="language-text"># Nhat ky go loi — don-hang (Lab 19)

## Loi 1: Unit test do
- Doan gi: (vi du: ham calcOrderTotal trong src/pricing.js tinh sai phan giam gia)
- Go gi: npm test ; git grep -n "afterDiscount" src/
- Thay gi: (dan dong actual/expected va so dong code)
- Da sua gi: (1 cau + tom tat git diff)
- Kiem lai: bash cham.sh -&gt; 1/5 PASS

## Loi 2: Cong 21540 bi chiem
- Doan gi: ...
- Go gi: ...
- Thay gi: ...
- Da sua gi: ...
- Kiem lai: ...</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — fixing all five bugs at once before re-running cham.sh.</strong> If you edit three files, copy <code>.env</code>, and kill a process in one burst without checking in between, a typo in <code>src/server.js</code> can break both Check 4 and Check 5 and leave you wondering which edit caused it. Fix one layer, check <code>git diff</code>, and re-run <code>bash cham.sh</code> after each single bug.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — running git add . blindly or firing kill -9 without checking ps.</strong> Two real-world security and operations disasters hide in this lab. First, if someone removes <code>.env</code> from <code>.gitignore</code> or forces <code>git add -f .env</code>, <code>ORDER_API_KEY</code> enters Git history forever — bots scan public GitHub repos for leaked keys within minutes. Second, firing <code>kill -9 &lt;PID&gt;</code> without running <code>ps -p &lt;PID&gt;</code> first can terminate a database or your own SSH session without letting it flush buffers. Always inspect with <code>ps</code> and send a polite <code>kill &lt;PID&gt;</code> (<code>SIGTERM</code>) first.</p></div>

<h3>Three-tier hints (read only when stuck)</h3>
<p>Try diagnosing each failure yourself first. Stop at Tier 1 if a nudge is enough; only read Tier 2 or Tier 3 for the specific bug blocking you.</p>

<h4>Tier 1 — Direction to think (no commands yet)</h4>
<div class="callout warn">
<ul>
  <li><strong>Bug 1 (unit test)</strong>: Look at why the <code>0%</code> discount test passes while the <code>10%</code> discount test produces a number <em>larger</em> than the subtotal instead of smaller.</li>
  <li><strong>Bug 2 (busy port)</strong>: Treat port <code>21540</code> like an occupied meeting room — find out <em>which</em> process owns it and verify its command line before politely asking it to exit.</li>
  <li><strong>Bug 3 (environment variable)</strong>: Run <code>ls -la</code> to notice hidden files starting with a dot; compare <code>.env.example</code> with what <code>src/config.js</code> expects.</li>
  <li><strong>Bug 4 (HTTP status)</strong>: Read the API contract in <code>README.md</code>, call <code>POST /orders</code> yourself capturing the status code separately from the JSON body, and locate where <code>src/server.js</code> sends that response.</li>
  <li><strong>Bug 5 (swallowed exit code)</strong>: Read the last line of <code>scripts/kiem-nhanh.sh</code>. In bash, which command in a pipeline determines the pipeline's exit code by default?</li>
</ul>
</div>

<h4>Tier 2 — Exact diagnostic commands (macOS vs Linux)</h4>
<table>
  <thead><tr><th>Bug</th><th>Diagnostic command</th><th>macOS vs Linux difference</th></tr></thead>
  <tbody>
    <tr><td>1 · Unit test</td><td><code>npm test</code> then <code>git grep -n "afterDiscount" src/</code></td><td>Identical on both macOS and Linux (<code>-n</code> = line number).</td></tr>
    <tr><td>2 · Busy port</td><td>macOS: <code>lsof -nP -iTCP:21540 -sTCP:LISTEN</code><br>Linux: <code>ss -ltnp 'sport = :21540'</code><br>Then: <code>ps -p &lt;PID&gt; -o pid,ppid,user,command</code></td><td>macOS has no <code>ss</code>; use <code>lsof</code> (<code>-n</code> no DNS lookup, <code>-P</code> numeric ports, <code>-iTCP</code> TCP socket, <code>-sTCP:LISTEN</code> listening state). Linux has both <code>ss</code> (<code>-l</code> listening, <code>-t</code> TCP, <code>-n</code> numeric, <code>-p</code> process) and <code>lsof</code>.</td></tr>
    <tr><td>3 · Env var</td><td><code>node src/server.js</code> · <code>ls -la</code> · <code>cat .env.example</code></td><td>Identical; remember <code>ls -a</code> shows dotfiles starting with <code>.</code>.</td></tr>
    <tr><td>4 · HTTP status</td><td>Start server, call <code>POST /orders</code> with <code>curl -s -K - -o body.json -w '%{http_code}&#92;n'</code> and inspect <code>jq . body.json</code></td><td>Identical (<code>-s</code> silent, <code>-K -</code> read header config from stdin so the API key stays out of <code>ps</code>, <code>-o</code> save body, <code>-w</code> write-out format).</td></tr>
    <tr><td>5 · Exit code</td><td><code>BASE_URL="http://127.0.0.1:21549" bash scripts/kiem-nhanh.sh; echo "MA_THOAT=$?"</code></td><td>Identical in bash 3.2 (macOS) and bash 5 (Linux). Remember: in interactive <code>zsh</code> on macOS, pipeline statuses live in <code>$pipestatus[1]</code>, whereas inside bash scripts use <code>set -o pipefail</code> or <code>&#36;{PIPESTATUS[0]}</code>.</td></tr>
  </tbody>
</table>

<h4>Tier 3 — Right next to the line to change</h4>
<div class="callout ok">
<ul>
  <li><strong>Bug 1</strong>: Open <code>src/pricing.js</code> around line 13 (<code>nano src/pricing.js</code> or <code>vim +13 src/pricing.js</code>) — check the arithmetic sign on <code>afterDiscount</code>.</li>
  <li><strong>Bug 2</strong>: Once <code>ps -p &lt;PID&gt;</code> confirms the owner is <code>node scripts/tien-trinh-cu.mjs</code>, send <code>kill &lt;PID&gt;</code> and verify the port listener disappears.</li>
  <li><strong>Bug 3</strong>: Copy the template with <code>cp .env.example .env</code> and confirm <code>git status --short</code> does NOT list <code>.env</code>.</li>
  <li><strong>Bug 4</strong>: Run <code>git grep -n "sendJson" src/server.js</code> and inspect line 49 inside the <code>POST /orders</code> handler.</li>
  <li><strong>Bug 5</strong>: Look at line 2 of <code>scripts/kiem-nhanh.sh</code> (<code>set -u</code>). Adding <code>-o pipefail</code> makes <code>kiem_api 2&gt;&amp;1 | tee smoke.log</code> fail whenever <code>kiem_api</code> returns non-zero.</li>
</ul>
</div>

<h3>Quick reference: what you want to do vs what to type</h3>
<table>
  <thead><tr><th>What you want to do</th><th>Command to type</th><th>Key flags &amp; Mac/Linux notes</th></tr></thead>
  <tbody>
    <tr><td>See hidden files &amp; latest commits</td><td><code>ls -la &amp;&amp; git log --oneline -5</code></td><td><code>-l</code> long list, <code>-a</code> all (including <code>.env</code>, <code>.gitignore</code>).</td></tr>
    <tr><td>Run all tests or one test by name</td><td><code>npm test</code> or <code>node --test --test-name-pattern="giam gia"</code></td><td>Built into Node.js; zero extra packages.</td></tr>
    <tr><td>Search code inside Git repo</td><td><code>git grep -n "sendJson" src/</code></td><td><code>-n</code> prints line numbers; ignores <code>.gitignore</code> automatically.</td></tr>
    <tr><td>Edit a file in terminal</td><td><code>nano src/pricing.js</code> or <code>vim +13 src/pricing.js</code></td><td>On macOS, <code>/usr/bin/nano</code> is <code>pico</code> (no GNU <code>-l</code> flag); on Fedora Linux, GNU <code>nano</code> supports <code>-l</code>.</td></tr>
    <tr><td>Find who holds port 21540</td><td>Mac: <code>lsof -nP -iTCP:21540 -sTCP:LISTEN</code><br>Linux: <code>ss -ltnp 'sport = :21540'</code></td><td>Always follow with <code>ps -p &lt;PID&gt; -o pid,ppid,user,command</code> before killing.</td></tr>
    <tr><td>Stop a process politely</td><td><code>kill &lt;PID&gt;</code></td><td>Sends <code>SIGTERM</code> (15); never start with <code>kill -9</code>.</td></tr>
    <tr><td>Test API status + JSON safely</td><td><code>printf 'header = "X-Api-Key: %s"&#92;n' "$KEY" | curl -s -K - -o body.json -w '%{http_code}&#92;n' ...</code></td><td><code>-K -</code> keeps secrets off the command line and out of <code>ps</code>; pipe <code>body.json</code> into <code>jq .</code>.</td></tr>
    <tr><td>Inspect exact code changes</td><td><code>git diff</code> · <code>git diff --stat</code> · <code>git status --short</code></td><td>Confirms only intended lines changed and <code>.env</code> is not tracked.</td></tr>
    <tr><td>Undo a botched edit on one file</td><td><code>git restore src/pricing.js</code></td><td>Warning: discards unstaged edits permanently; use <code>git stash</code> if you want to keep a backup.</td></tr>
    <tr><td>Run full lab grader</td><td><code>bash cham.sh</code></td><td>Works identically on macOS bash 3.2 and Linux bash 5.</td></tr>
  </tbody>
</table>

<h3>Self-grading rubric (10 points total)</h3>
<table>
  <thead><tr><th>Criterion</th><th>How to verify</th><th>Points</th></tr></thead>
  <tbody>
    <tr><td>All 5 grader checks pass</td><td><code>bash cham.sh</code> outputs <code>Ket qua: 5/5 dat</code> and exits with code <code>0</code> (<code>echo $?</code> prints <code>0</code>).</td><td>4</td></tr>
    <tr><td>Complete terminal debugging log</td><td><code>nhat-ky-go-loi.md</code> has all 5 bugs documented with Guess / Run / Observe / Fix / Verify before editing.</td><td>2</td></tr>
    <tr><td>Minimal, clean <code>git diff</code></td><td><code>git diff --stat</code> touches only <code>src/pricing.js</code>, <code>src/server.js</code>, and <code>scripts/kiem-nhanh.sh</code>; <code>cham.sh</code> and <code>test/pricing.test.js</code> remain untouched.</td><td>2</td></tr>
    <tr><td>Operational &amp; security hygiene</td><td>Verified PID via <code>ps</code> before polite <code>kill</code>; <code>.env</code> exists locally and is NOT tracked by Git (<code>git ls-files .env</code> is empty).</td><td>2</td></tr>
  </tbody>
</table>

<h3>✅ Reference solution (read only after trying)</h3>
<p>Walk through each of the five fixes below and compare your debugging log and <code>git diff</code> against the real outputs captured on the Mac this lesson was written on (arm64, Node 26.8.1, git 2.51.1, curl 8.7.1, jq 1.7.1-apple).</p>

<h4>Bug 1 — Failing unit test due to wrong calculation (<code>src/pricing.js</code>)</h4>
<p><strong>Log entry:</strong> <em>Guess</em>: discount is added instead of subtracted because the 0% test passes while the 10% test fails. <em>Run</em>: <code>npm test</code> and <code>git grep -n "afterDiscount" src/</code>.</p>

<pre><code class="language-bash">npm test</code></pre>

<div class="out">&gt; don-hang@1.0.0 test
&gt; node --test

✔ khong giam gia van tinh dung thue VAT 10% (0.41275ms)
✖ ap ma giam gia 10% tru truoc roi moi tinh VAT (0.495208ms)
✔ tu choi so luong khong hop le (0.186916ms)
ℹ tests 3
ℹ suites 0
ℹ pass 2
ℹ fail 1
ℹ duration_ms 64.521417

✖ failing tests:

test at test/pricing.test.js:12:1
✖ ap ma giam gia 10% tru truoc roi moi tinh VAT (0.495208ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
  + actual - expected

  + 1100000
  - 900000</div>

<p>Read the <code>+ actual</code> (<code>1100000</code>) and <code>- expected</code> (<code>900000</code>) lines immediately: on a <code>1,000,000</code> VND subtotal with a <code>100,000</code> VND discount, the code returned <code>1,000,000 + 100,000</code> instead of <code>1,000,000 - 100,000</code>. Locate line 13, edit <code>+</code> to <code>-</code> in <code>nano src/pricing.js</code> (or <code>vim</code>), inspect the diff, and re-run <code>npm test</code>:</p>

<pre><code class="language-bash">git grep -n "afterDiscount" src/
# Edit line 13 in src/pricing.js: change subtotal + discount to subtotal - discount
git diff src/pricing.js
npm test</code></pre>

<div class="out">src/pricing.js:13:  const afterDiscount = subtotal + discount;
src/pricing.js:14:  const vat = Math.round(afterDiscount * vatRate);
src/pricing.js:15:  const total = afterDiscount + vat;
src/pricing.js:16:  return { subtotal, discount, afterDiscount, vat, total };
diff --git a/src/pricing.js b/src/pricing.js
index 2831351..ca5404d 100644
--- a/src/pricing.js
+++ b/src/pricing.js
@@ -10,7 +10,7 @@ export function calcOrderTotal(items, discountPercent = 0, vatRate = 0.10) {
     subtotal += item.priceVnd * item.qty;
   }
   const discount = Math.round(subtotal * (discountPercent / 100));
-  const afterDiscount = subtotal + discount;
+  const afterDiscount = subtotal - discount;
   const vat = Math.round(afterDiscount * vatRate);
   const total = afterDiscount + vat;
   return { subtotal, discount, afterDiscount, vat, total };

&gt; don-hang@1.0.0 test
&gt; node --test

✔ khong giam gia van tinh dung thue VAT 10% (0.412334ms)
✔ ap ma giam gia 10% tru truoc roi moi tinh VAT (0.072875ms)
✔ tu choi so luong khong hop le (0.192ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ duration_ms 66.4485</div>

<h4>Bug 2 — Busy port <code>21540</code> (<code>EADDRINUSE</code>)</h4>
<p><strong>Log entry:</strong> <em>Guess</em>: another process is already listening on <code>127.0.0.1:21540</code>. <em>Run</em>: try starting with a temporary key to see the exact error, inspect port <code>21540</code>, check the owner with <code>ps</code>, then send polite <code>kill</code>. (On Linux, replace the <code>lsof</code> line with <code>ss -ltnp 'sport = :21540'</code> — not run here because macOS does not ship <code>ss</code>; the <code>lsof</code> output below shows the exact equivalent.)</p>

<pre><code class="language-bash">ORDER_API_KEY=tam-2026 node src/server.js
lsof -nP -iTCP:21540 -sTCP:LISTEN
# Replace 3203 with the PID you see on your machine:
ps -p 3203 -o pid,ppid,user,command
kill 3203
lsof -nP -iTCP:21540 -sTCP:LISTEN || echo "(cong 21540 da trong)"</code></pre>

<div class="out">node:events:505
    throw er; // Unhandled 'error' event
    ^

Error: listen EADDRINUSE: address already in use 127.0.0.1:21540
    at Server.setupListenHandle [as _listen2] (node:net:2328:16)
COMMAND  PID  USER   FD   TYPE             DEVICE SIZE/OFF NODE NAME
node    3203 admin   15u  IPv4 0x8854b0563b43e1cf      0t0  TCP 127.0.0.1:21540 (LISTEN)
  PID  PPID USER  COMMAND
 3203  3172 admin node scripts/tien-trinh-cu.mjs
(cong 21540 da trong)</div>

<p>Notice that Bug 2 produces <strong>no <code>git diff</code></strong>: the codebase was fine — the problem lived in the operating system's running process table. In real operations, checking <code>ps</code> first saved you from killing an unrelated service, and sending plain <code>kill &lt;PID&gt;</code> (<code>SIGTERM</code>) let <code>tien-trinh-cu.mjs</code> run its clean shutdown handler.</p>

<h4>Bug 3 — Missing environment variable (<code>ORDER_API_KEY</code> / <code>.env</code>)</h4>
<p><strong>Log entry:</strong> <em>Guess</em>: <code>.env</code> was not created after cloning because <code>.gitignore</code> excludes it. <em>Run</em>: start <code>node src/server.js</code> to read the exact config error, copy <code>.env.example</code> to <code>.env</code>, and verify with <code>git status --short</code> that <code>.env</code> stays ignored.</p>

<pre><code class="language-bash">node src/server.js || echo "MA_THOAT_SERVER=$?"
cp .env.example .env
git status --short</code></pre>

<div class="out">[CONFIG_ERR] Thieu bien moi truong bat buoc: ORDER_API_KEY (xem .env.example)
MA_THOAT_SERVER=1
 M src/pricing.js</div>

<p>Like Bug 2, Bug 3 produces <strong>no <code>git diff</code></strong> — and that is intentional. <code>git status --short</code> does not list <code>.env</code> (you will also see <code>?? nhat-ky-go-loi.md</code>, your own log, which is fine), proving <code>.env</code> is safely ignored by <code>.gitignore</code> while now supplying <code>PORT</code>, <code>ORDER_API_KEY</code>, and <code>VAT_RATE</code> to <code>src/config.js</code>.</p>

<h4>Bug 4 — API returns wrong HTTP status code (<code>200</code> instead of <code>201</code> in <code>src/server.js</code>)</h4>
<p><strong>Log entry:</strong> <em>Guess</em>: <code>POST /orders</code> responds with <code>200</code> instead of <code>201 Created</code> as documented in <code>README.md</code>. <em>Run</em>: boot the server briefly in the background, call <code>POST /orders</code> keeping <code>X-Api-Key</code> out of command-line arguments via <code>curl -K -</code>, read the HTTP status separately from the JSON body, stop the server, locate <code>sendJson</code> in <code>src/server.js</code>, edit <code>200</code> to <code>201</code>, and verify the diff.</p>

<pre><code class="language-bash">node src/server.js &gt;may-chu.log 2&gt;&amp;1 &amp;
APP_PID=$!
sleep 0.3
API_KEY="$(grep '^ORDER_API_KEY=' .env | cut -d= -f2-)"
printf 'header = "X-Api-Key: %s"&#92;n' "$API_KEY" | curl -s -K - &#92;
  -o body.json -w 'HTTP_CODE=%{http_code}&#92;n' &#92;
  -X POST -H "Content-Type: application/json" &#92;
  -d '{"items":[{"sku":"BAN-PHIM","priceVnd":500000,"qty":2}],"discountPercent":10}' &#92;
  http://127.0.0.1:21540/orders
jq . body.json
kill "$APP_PID" &amp;&amp; wait "$APP_PID" 2&gt;/dev/null || true
rm -f body.json may-chu.log

git grep -n "sendJson" src/server.js
# Edit line 49 in src/server.js: change 200 to 201
git diff src/server.js</code></pre>

<div class="out">HTTP_CODE=200
{
  "order": {
    "id": 1,
    "subtotal": 1000000,
    "discount": 100000,
    "afterDiscount": 900000,
    "vat": 90000,
    "total": 990000,
    "createdAt": "2026-12-28T03:53:31.989Z"
  }
}
src/server.js:9:function sendJson(res, status, data) {
src/server.js:33:    return sendJson(res, 200, { ok: true, service: 'don-hang' });
src/server.js:38:      return sendJson(res, 401, { error: 'Thieu hoac sai X-Api-Key' });
src/server.js:41:      return sendJson(res, 200, { orders });
src/server.js:49:        return sendJson(res, 200, { order });
src/server.js:51:        return sendJson(res, 400, { error: err.message });
src/server.js:56:  return sendJson(res, 404, { error: 'Khong tim thay route' });
diff --git a/src/server.js b/src/server.js
index a3e37d7..22f73a6 100644
--- a/src/server.js
+++ b/src/server.js
@@ -46,7 +46,7 @@ const server = http.createServer(async (req, res) =&gt; {
         const calc = calcOrderTotal(body.items, body.discountPercent || 0, config.vatRate);
         const order = { id: nextId++, ...calc, createdAt: new Date().toISOString() };
         orders.push(order);
-        return sendJson(res, 200, { order });
+        return sendJson(res, 201, { order });
       } catch (err) {
         return sendJson(res, 400, { error: err.message });
       }</div>

<p>Look at how clean that diagnosis is: the JSON calculation is already right (<code>total: 990000</code> because Bug 1 is fixed), and <code>HTTP_CODE=200</code> immediately proves the contract mismatch on line 49.</p>

<h4>Bug 5 — Smoke script swallows its exit code (<code>scripts/kiem-nhanh.sh</code>)</h4>
<p><strong>Log entry:</strong> <em>Guess</em>: <code>kiem_api 2&gt;&amp;1 | tee smoke.log</code> returns <code>tee</code>'s exit code (<code>0</code>) because <code>pipefail</code> is off. <em>Run</em>: point <code>scripts/kiem-nhanh.sh</code> at unused port <code>21549</code> and print <code>$?</code> right after:</p>

<pre><code class="language-bash">BASE_URL="http://127.0.0.1:21549" bash scripts/kiem-nhanh.sh
echo "MA_THOAT_SMOKE=$?"</code></pre>

<div class="out">FAIL: GET /health tra HTTP 000 (ky vong 200)
MA_THOAT_SMOKE=0</div>

<p>There is the silent killer: the screen clearly prints <code>FAIL</code>, yet <code>MA_THOAT_SMOKE=0</code> tells CI/CD "everything passed, go ahead and deploy!" Edit line 2 of <code>scripts/kiem-nhanh.sh</code> from <code>set -u</code> to <code>set -uo pipefail</code>, verify the diff, re-test against dead port <code>21549</code>, and run the final <code>bash cham.sh</code> plus <code>git diff --stat</code>:</p>

<pre><code class="language-bash"># Edit line 2 in scripts/kiem-nhanh.sh: set -u -&gt; set -uo pipefail
git diff scripts/kiem-nhanh.sh
BASE_URL="http://127.0.0.1:21549" bash scripts/kiem-nhanh.sh || echo "MA_THOAT_SAU_SUA=$?"
bash cham.sh
echo "MA_THOAT_CHAM_CUOI=$?"
git diff --stat
git status --short</code></pre>

<div class="out">diff --git a/scripts/kiem-nhanh.sh b/scripts/kiem-nhanh.sh
index 3cd74a5..d852d88 100755
--- a/scripts/kiem-nhanh.sh
+++ b/scripts/kiem-nhanh.sh
@@ -1,5 +1,5 @@
 #!/usr/bin/env bash
-set -u
+set -uo pipefail
 
 BASE_URL="&#36;{BASE_URL:-http://127.0.0.1:21540}"
 API_KEY="&#36;{ORDER_API_KEY:-}"
FAIL: GET /health tra HTTP 000 (ky vong 200)
MA_THOAT_SAU_SUA=1
[PASS] 1/5 Unit test: npm test xanh
[PASS] 2/5 Cong 21540: da trong, san sang khoi dong may chu
[PASS] 3/5 Bien moi truong: ORDER_API_KEY hop le va .env khong nam trong Git
[PASS] 4/5 Hop dong API: POST /orders tra HTTP 201 (va chan 401 khi thieu key)
[PASS] 5/5 Script kiem nhanh: tra ma khac 0 khi API hong va ma 0 khi API dung
---
Ket qua: 5/5 dat
Trang thai: TAT CA XANH — Hoan thanh Lab 19!
MA_THOAT_CHAM_CUOI=0
 scripts/kiem-nhanh.sh | 2 +-
 src/pricing.js        | 2 +-
 src/server.js         | 2 +-
 3 files changed, 3 insertions(+), 3 deletions(-)
 M scripts/kiem-nhanh.sh
 M src/pricing.js
 M src/server.js</div>

<p><strong>Security &amp; reliability angle:</strong> why is a smoke script that swallows exit codes so dangerous in production? In a CI/CD pipeline, if an attacker or a broken build silently disables an authentication check or drops a route, a script without <code>set -o pipefail</code> still returns <code>0</code> and waves the broken release straight into production. On <strong>cuongthai.com</strong>, a real incident on <strong>02/07/2026</strong> happened when an old build ran without mounting <code>/api/v1/gifs</code> (returning 404), which led directly to adding a post-deploy smoke test that blocks 404s; and on <strong>18/08/2026</strong>, building with the wrong Dockerfile (Alpine/musl for a glibc Prisma engine) produced a green build and green swap while the backend crashed in a loop with 502 errors for about seven minutes — proving that "green build" means nothing without a real, exit-code-honest runtime check.</p>

<h3>🚀 Stretch challenges</h3>
<ul>
  <li><strong>Guard edge-case discounts</strong>: add unit tests in <code>test/pricing.test.js</code> for <code>discountPercent = 100</code>, negative discounts, and discounts above <code>100</code>, then validate them in <code>src/pricing.js</code> so an order can never have a negative total.</li>
  <li><strong>Atomic commits via <code>git add -p</code></strong>: split your three code fixes into three separate, crisp commits (one for pricing, one for HTTP 201, one for <code>pipefail</code>) using the workflow from <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-3-vong-sua-thu">Lesson 19.3</a>.</li>
  <li><strong>Harden the smoke test for auth regressions</strong>: extend <code>scripts/kiem-nhanh.sh</code> so it also sends a request with a wrong <code>X-Api-Key</code> and fails if the server does not return HTTP <code>401</code>.</li>
</ul>

<h3>🛠 Chapter 19 project milestone</h3>
<p>Now apply the entire Chapter 19 terminal toolkit to your own ongoing project (for example, your team's <strong>LabFlow</strong> capstone project — lab room booking, equipment lending, IoT telemetry, and AI assistant — or any Node.js/Spring Boot service you are building for OJT).</p>
<ol>
  <li><strong>Terminal onboarding section in <code>README.md</code></strong>: walk through your own repo using only <code>ls -la</code>, <code>git log --oneline -10</code>, and <code>rg</code>/<code>git grep</code>, and add a "Run from terminal" section listing exact commands for tests, <code>.env.example</code> setup, starting the app, and checking its port on both macOS and Linux.</li>
  <li><strong>Exit-code-honest <code>scripts/smoke-test.sh</code></strong>: write a portable bash script with <code>set -uo pipefail</code>, <code>curl -K -</code> (no secrets in <code>ps</code>), and <code>jq -e</code> that checks at least two live endpoints (one public health route and one authenticated route) and logs via <code>tee</code> without swallowing failures.</li>
  <li><strong>Read-only database sanity check (if using PostgreSQL)</strong>: add a non-interactive check using <code>psql -X -v ON_ERROR_STOP=1</code> with <code>SET default_transaction_read_only = on</code> (from <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-7-psql">Lesson 19.7</a>) to verify core tables and seed row counts without risking writes.</li>
  <li><strong>One clean bug-report drill</strong>: intentionally trigger one local error in a scratch branch, capture the command, tool versions, and 20 lines around the first error with any secrets masked as <code>[REDACTED]</code> (<a href="/courses/linux-bash/learn?lessonSlug=lnx-19-5-ket-qua-dai">Lesson 19.5</a>), then revert cleanly with <code>git restore</code>.</li>
</ol>
<div class="callout ok"><p><strong>🎯 Done when:</strong> your project repo has a working <code>scripts/smoke-test.sh</code> that exits <code>0</code> when your app is healthy and non-zero when a route or status code breaks, <code>git status</code> never tracks <code>.env</code>, and you can reproduce the entire setup-test-smoke sequence using only the terminal.</p></div>

<h3>How this works on the job</h3>
<p>On your first week at an internship (such as FPT Software) or when SSHing into a staging VPS, you rarely write greenfield code. Most tickets start with a repo you have never seen, a broken build or failing test, a stale process holding port 3000 or 8080, and a teammate asking "can you check why staging is red?" Keeping a short "Guess → Run → Observe" log lets you hand off exact evidence if you escalate, instead of saying "I tried a bunch of stuff and it still fails."</p>

<div class="note-ct"><p><strong>Real lessons from cuongthai.com:</strong> Every bug category in this lab maps to real operational rules learned on <code>cuongthai.com</code>. After the <strong>02/07/2026</strong> incident (an old build missing <code>/api/v1/gifs</code> returned 404), post-deploy smoke tests became mandatory. After <strong>18/08/2026</strong> (wrong Alpine/musl Dockerfile caused a 7-minute 502 outage despite a green build), runtime checks before swapping became mandatory. And after <strong>10/10/2026</strong> (running local dev/tests with production R2 and email credentials left 98 test files on the production bucket and sent bounced emails), strict environment separation and never committing or mixing live secrets became non-negotiable.</p></div>

<p>Up next in Chapter 19: <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-9-mot-ban-phim-nhieu-may">19.9 — One keyboard, many machines</a>, then <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-10-quiz">19.10 — Chapter 19 quiz</a>.</p>

<h3>Asking an AI agent to follow the same loop</h3>
<p>If you hand a broken repository like <code>don-hang</code> to an AI coding agent (such as CuongMini CLI or Claude Code), ask it to follow the same loop: run <code>bash cham.sh</code>, read the first failing line, form a guess, search with <code>rg</code> or <code>git grep</code>, check the port or <code>.env</code>, make one small edit, look at <code>git diff</code>, and run <code>bash cham.sh</code> again. An agent does not always do this by itself, and it can be wrong. Because you have done the loop by hand, you can read what it did and notice if it tries to bypass a check by editing <code>cham.sh</code>, accidentally stages <code>.env</code>, or misreads a busy-port error as a code bug.</p>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>Fresher / OJT level:</strong> <em>"On day one, you clone a Node.js service, run <code>npm start</code>, and hit missing environment variables plus <code>EADDRINUSE</code>. Walk me through your terminal steps."</em><br>
  <strong>Sample answer:</strong> Check <code>ls -la</code> and <code>.env.example</code> to create a local <code>.env</code> while verifying <code>.env</code> stays in <code>.gitignore</code>. For <code>EADDRINUSE</code>, find the listening PID with <code>lsof -nP -iTCP:&lt;port&gt; -sTCP:LISTEN</code> on macOS or <code>ss -ltnp 'sport = :&lt;port&gt;'</code> on Linux, inspect its command with <code>ps -p &lt;PID&gt; -o pid,ppid,user,command</code> to ensure it is safe to stop, send <code>kill &lt;PID&gt;</code> (<code>SIGTERM</code>), and verify the port is free before restarting.<br>
  <strong>Follow-up probe:</strong> <em>"Why not jump straight to <code>kill -9</code>?"</em> (Because <code>SIGKILL</code> cannot be caught: the process cannot close sockets, flush logs, or release locks cleanly — and if you misread the PID, you get zero safety net.)</li>
  <li><strong>Junior–Middle level:</strong> <em>"Our CI job runs <code>npm run smoke 2&gt;&amp;1 | tee smoke.log</code>. The log prints <code>FAIL</code>, yet GitHub Actions marks the step green. Why, and how do you fix it?"</em><br>
  <strong>Sample answer:</strong> Without <code>set -o pipefail</code>, bash uses the exit code of the rightmost command in a pipeline — here <code>tee</code>, which succeeds with <code>0</code> even when <code>npm run smoke</code> exits <code>1</code>. Enable <code>set -o pipefail</code> (or inspect <code>&#36;{PIPESTATUS[0]}</code> in bash; in interactive <code>zsh</code> it is <code>$pipestatus[1]</code>). On GitHub Actions, writing <code>shell: bash</code> on the step also turns <code>pipefail</code> on; the default shell does not.<br>
  <strong>Follow-up probe:</strong> <em>"If the script already has <code>set -e</code> at the top, doesn't that catch the failure?"</em> (No — <code>set -e</code> only reacts to the pipeline's final exit status, which is still <code>0</code> from <code>tee</code> unless <code>pipefail</code> is also set.)</li>
  <li><strong>Senior / Operations level:</strong> <em>"<code>POST /orders</code> returns HTTP <code>200</code> with valid order JSON instead of <code>201</code>. Customers can still place orders — why care enough to block deploys with a smoke test?"</em><br>
  <strong>Sample answer:</strong> Strict HTTP clients, API gateways, monitoring alerts, and partner integrations assert <code>201 Created</code> on resource creation; silently drifting from the documented contract breaks downstream automation and hides regressions. A smoke test checking both status code and JSON contract catches contract drift before traffic hits production.<br>
  <strong>Follow-up probe:</strong> <em>"How do you keep a smoke-test script working identically on developers' macOS laptops and Linux CI runners?"</em> (Stick to bash 3.2-safe syntax, avoid GNU-only flags like <code>grep -P</code> or <code>sed -i</code> differences, use portable probes like <code>curl -w</code> + <code>jq -e</code> or <code>node:net</code>, and test on both OSes.)</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run the Step 0 setup block again. Your old folder, with its log, is renamed to <code>don-hang.cu-…</code>, so all five bugs and the port-holding worker are freshly active.</li>
  <li>Close or scroll away from the Reference Solution section. Start a clean <code>nhat-ky-go-loi.md</code> file and record <strong>Guess → Run → Observe</strong> for every single bug before editing.</li>
  <li>Fix all five bugs one by one using only terminal commands, running <code>bash cham.sh</code> after each fix and inspecting <code>git diff</code> for every code change.</li>
  <li>Verify that <code>git diff --stat</code> touches only <code>src/pricing.js</code>, <code>src/server.js</code>, and <code>scripts/kiem-nhanh.sh</code>, and that <code>git ls-files .env</code> prints nothing.</li>
</ol>
<p><strong>Done when:</strong> <code>bash cham.sh</code> prints <code>Ket qua: 5/5 dat</code> and <code>Trang thai: TAT CA XANH — Hoan thanh Lab 19!</code> with exit code <code>0</code>, and your <code>nhat-ky-go-loi.md</code> documents all five bugs without peeking at the solution.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">EADDRINUSE</span><span class="v">Error when a server tries to bind a TCP port already occupied by another listening process.</span></div>
  <div class="kv"><span class="k">SIGTERM</span><span class="v">Polite termination signal (default of <code>kill &lt;PID&gt;</code>) allowing a process to clean up before exiting.</span></div>
  <div class="kv"><span class="k">pipefail</span><span class="v">Bash option (<code>set -o pipefail</code>) making a pipeline return a non-zero exit code if any command inside it fails.</span></div>
  <div class="kv"><span class="k">Smoke test</span><span class="v">Fast automated check hitting core live endpoints to verify a service boots and honors its basic contract.</span></div>
  <div class="kv"><span class="k">HTTP 201 Created</span><span class="v">Status code confirming a <code>POST</code> request successfully created a new resource.</span></div>
  <div class="kv"><span class="k">Unified diff</span><span class="v">Line-by-line patch view produced by <code>git diff</code> showing removed (<code>-</code>) and added (<code>+</code>) lines with context.</span></div>
  <div class="kv"><span class="k">Debugging log</span><span class="v">Structured record of hypothesis, command run, and observed output kept during diagnosis.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Real broken projects fail across multiple layers — source logic, running processes, hidden environment config, HTTP contracts, and shell scripts — not just inside one code file.</li>
  <li>Always establish a reproducible baseline first (<code>ls -la</code>, <code>git log</code>, <code>bash cham.sh</code>) and write down "Guess → Run → Observe" before changing anything.</li>
  <li>Fix one bug at a time, inspect <code>git diff</code>, and re-run the grader so you always know which change caused which result.</li>
  <li>Never kill a port-holding PID blindly (inspect with <code>lsof</code>/<code>ss</code> and <code>ps</code>, then send polite <code>SIGTERM</code>), and never track <code>.env</code> in Git.</li>
  <li>Always enable <code>set -o pipefail</code> when piping test or smoke output through <code>tee</code>, otherwise your script quietly swallows failures with exit code <code>0</code>.</li>
  <li>Portable scripts that respect macOS bash 3.2 and BSD/GNU differences run cleanly both on your laptop and on Linux CI/VPS servers.</li>
</ul>

<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Node.js Test Runner (node:test)</span><span class="lc-sub">Official reference for running unit tests, filtering by name, and reading assertion output with zero external packages.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/docs/git-diff" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">Git Documentation — git-diff</span><span class="lc-sub">Official manual for inspecting unstaged, staged, and stat summaries so every terminal fix stays minimal and auditable.</span></span>
</a>
<a class="link-card" href="https://www.gnu.org/software/bash/manual/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">GNU Bash Reference Manual</span><span class="lc-sub">Authoritative documentation for set -u, set -o pipefail, PIPESTATUS, traps, and writing exit-code-safe shell scripts.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 19 · Bài 19.8 · Lab thực hành &amp; Mốc dự án</span>
<h2>Bạn được giao một dự án lạ đang hỏng — cứu nó hoàn toàn bằng terminal</h2>
<p class="lead">Hãy tưởng tượng tuần đầu đi thực tập (OJT) hoặc trực sự cố: đồng nghiệp nghỉ đột xuất và bàn giao một dịch vụ tính tiền đơn hàng bằng Node.js tên là <code>don-hang</code> qua SSH, không có VS Code và không có chuột. Năm lỗi thuộc năm loại hoàn toàn khác nhau đang làm hệ thống gãy — nhiệm vụ của bạn là tự chẩn đoán, ghi nhật ký và sửa sạch từng lỗi chỉ bằng terminal cho tới khi <code>cham.sh</code> xanh đủ 5/5.</p>

<div class="callout ok"><p>↪ Đã học ở Chương 3, 5, 6, 8, 9 cùng chuỗi bài <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-1-du-an-la">19.1</a>–<a href="/courses/linux-bash/learn?lessonSlug=lnx-19-7-psql">19.7</a>, và nối mạch với <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-1-quy-trinh">Gỡ lỗi có phương pháp 1.1 (vòng lặp gỡ lỗi)</a> và <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-5-lab">Lab 1.5 (năm lỗi nhỏ kèm nhật ký)</a>. Bài Lab này không giảng lại từng lệnh rời rạc mà buộc bạn ghép trọn bộ: định vị repo (<a href="/courses/linux-bash/learn?lessonSlug=lnx-19-1-du-an-la">19.1</a>), sửa tệp không chuột (<a href="/courses/linux-bash/learn?lessonSlug=lnx-19-2-nano-vim">19.2</a>), vòng sửa–test–diff (<a href="/courses/linux-bash/learn?lessonSlug=lnx-19-3-vong-sua-thu">19.3</a>), cổng bị chiếm và biến môi trường (<a href="/courses/linux-bash/learn?lessonSlug=lnx-19-4-chay-du-an">19.4</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-5-3-tin-hieu">5.3</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-8-3-bien-moi-truong-bi-mat">8.3</a>), mã thoát trong ống dẫn (<a href="/courses/linux-bash/learn?lessonSlug=lnx-19-5-ket-qua-dai">19.5</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-6-4-ma-thoat-dieu-kien">6.4</a>), và kiểm API bằng <code>curl</code> + <code>jq</code> (<a href="/courses/linux-bash/learn?lessonSlug=lnx-19-6-curl-jq">19.6</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-2-curl">9.2</a>). Trên Windows, chạy trong Git Bash hoặc WSL2 (xem <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-3-windows-wsl2">Bài 15.3</a>).</p></div>

<h3>Bối cảnh &amp; nhiệm vụ như đi làm thật</h3>
<p>Ngoài đời khi nhận việc ở công ty, hiếm khi ai đưa cho bạn một kho mã nguồn sạch bóng, chạy lên xanh ngay từ phút đầu. Thường thì lỗi nằm rải rác ở đủ mọi tầng: một công thức tính tiền bị sai làm đỏ unit test (kiểm thử đơn vị), một tiến trình cũ quên tắt đang ngồi giữ cổng mạng y như phòng họp đã có người chiếm chìa, tệp cấu hình ẩn <code>.env</code> chưa tạo sau khi clone repo, một tuyến API (đầu mối giao tiếp) trả sai mã trạng thái HTTP, và tệp script chạy thử (smoke test — bài kiểm khói nhanh) lại nuốt mất mã thoát hỏng — giống như chuông báo cháy bị cắt dây loa trong khi khói vẫn bốc lên mù mịt.</p>
<p>Trong bài Lab này, bạn sẽ tự dựng một dự án Node.js thuần tên là <strong><code>don-hang</code></strong> (không cần chạy <code>npm install</code> — chỉ dùng <code>node:http</code> và <code>node:test</code> có sẵn). Dự án có <strong>đúng 5 lỗi thuộc 5 loại khác nhau</strong>, đi kèm script chấm tự động <code>cham.sh</code> chạy được trên cả macOS lẫn Linux. Lúc mới dựng xong, <code>cham.sh</code> báo đỏ <code>0/5</code> và thoát mã <code>1</code>; nó chỉ báo xanh <code>5/5</code> và thoát mã <code>0</code> khi bạn sửa đủ cả 5 lỗi.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tầng logic nghiệp vụ — src/pricing.js</div><div class="lz-nsub">Tính sai phép trừ giảm giá khiến một test trong <code>test/pricing.test.js</code> báo đỏ, trong khi test không giảm giá vẫn xanh.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tầng tiến trình &amp; cổng mạng — TCP 127.0.0.1:21540</div><div class="lz-nsub">Một tiến trình chạy nền cũ (<code>scripts/tien-trinh-cu.mjs</code>) đang chiếm sẵn cổng <code>21540</code>, gây lỗi <code>EADDRINUSE</code> (địa chỉ đã được dùng).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tầng biến môi trường — .env &amp; src/config.js</div><div class="lz-nsub">Thiếu biến bắt buộc <code>ORDER_API_KEY</code> vì tệp <code>.env</code> bị <code>.gitignore</code> bỏ qua và chưa được tạo từ <code>.env.example</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tầng hợp đồng HTTP — src/server.js</div><div class="lz-nsub">Tuyến <code>POST /orders</code> tạo đúng JSON đơn hàng nhưng trả sai mã trạng thái HTTP so với đặc tả trong <code>README.md</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Tầng script kiểm thử — scripts/kiem-nhanh.sh</div><div class="lz-nsub">Script đẩy đầu ra qua ống dẫn <code>| tee smoke.log</code> mà thiếu <code>pipefail</code>, nên nuốt mã lỗi và vẫn thoát mã <code>0</code> dù API hỏng.</div></div></div>
</div>

<h4>Yêu cầu đánh số</h4>
<ol>
  <li><strong>Chỉ dùng terminal</strong>: không mở VS Code, Finder hay trình duyệt. Mọi thao tác đọc mã, tìm kiếm, sửa tệp, chạy thử và kiểm kết quả đều thực hiện trong terminal tại <code>~/thu-linux/don-hang</code>.</li>
  <li><strong>Chạy bộ chấm trước tiên</strong>: ngay sau khi dựng dự án, chạy <code>bash cham.sh</code> để nhìn tận mắt trạng thái ban đầu <code>0/5</code> đỏ.</li>
  <li><strong>Ghi nhật ký gỡ lỗi đầy đủ</strong>: với từng lỗi, viết một mục ngắn vào <code>nhat-ky-go-loi.md</code> theo đúng nhịp <strong>Đoán gì → Gõ gì → Thấy gì</strong> trước khi sửa bất kỳ dòng mã nào.</li>
  <li><strong>Sửa từng lỗi một</strong>: sửa xong một lỗi là kiểm ngay bằng lệnh chuyên dụng (<code>npm test</code>, <code>lsof</code>/<code>ss</code>, <code>curl</code> + <code>jq</code>, kiểm <code>$?</code>), xem lại <code>git diff</code>, rồi chạy <code>bash cham.sh</code> để thấy điểm leo từng nấc <code>1/5 → 2/5 → 3/5 → 4/5 → 5/5</code>.</li>
  <li><strong>Giữ an toàn và sạch sẽ</strong>: không sửa gian <code>cham.sh</code> hay làm yếu <code>test/pricing.test.js</code>; luôn kiểm tra PID bằng <code>ps</code> trước khi tắt lịch sự bằng <code>kill</code> (không phang <code>kill -9</code> ngay); tuyệt đối không đưa <code>.env</code> vào Git.</li>
</ol>

<h3>Bước 0: Tạo dự án mẫu don-hang (đang hỏng 5 lỗi) và script chấm cham.sh</h3>
<p>Bạn cần Node.js 20 trở lên, <code>git</code>, <code>curl</code> và <code>jq</code>; kiểm bằng <code>node -v; git --version; curl --version; jq --version</code> (trên Fedora: <code>sudo dnf install nodejs git curl jq</code>). Dùng zsh thì gõ <code>setopt interactivecomments</code> trước. Rồi chép trọn đoạn bên dưới và chạy một lần. Nếu đã có sẵn thư mục <code>don-hang</code>, dòng đầu sẽ đổi tên thư mục cũ chứ không xoá. Đoạn lệnh tự tạo <code>~/thu-linux/don-hang</code>, khởi tạo Git với một commit bàn giao sạch, tạo script chấm <code>cham.sh</code> và bật sẵn tiến trình chiếm cổng <code>127.0.0.1:21540</code> có hẹn giờ tự tắt sau 30 phút để không nằm lại mãi trên máy. <strong>Nếu bạn làm quá 30 phút, hoặc đóng cửa sổ terminal đó, mốc 2/5 có thể tự xanh dù bạn chưa sửa gì.</strong> Muốn dựng lại lỗi cổng bận, chạy <code>node scripts/tien-trinh-cu.mjs &gt;/dev/null 2&gt;&amp;1 &amp;</code> trong <code>~/thu-linux/don-hang</code>. Lý do <code>cham.sh</code> chạy trơn tru trên cả <strong>macOS</strong> (<code>/bin/bash</code> 3.2, bộ lệnh BSD) lẫn <strong>Linux</strong> (bash 5, bộ lệnh GNU): nó kiểm cổng bằng <code>node:net</code> thay vì lệ thuộc cờ riêng của <code>lsof</code> hay <code>ss</code>, không dùng cú pháp chỉ có ở bash 4+, và luôn dọn sạch máy chủ tạm trong hàm <code>trap cleanup EXIT</code>.</p>

<pre><code class="language-bash">[ ! -e ~/thu-linux/don-hang ] || mv ~/thu-linux/don-hang ~/thu-linux/don-hang.cu-$(date +%H%M%S)
mkdir -p ~/thu-linux/don-hang/src ~/thu-linux/don-hang/test ~/thu-linux/don-hang/scripts
cd ~/thu-linux/don-hang
git init -q -b main
git config user.name "Cuong Dev"
git config user.email "cuong@example.local"

cat &gt; .gitignore &lt;&lt;'EOF'
node_modules/
.env
*.log
EOF

cat &gt; .env.example &lt;&lt;'EOF'
PORT=21540
ORDER_API_KEY=khoa-don-hang-noi-bo-2026
VAT_RATE=0.10
EOF

cat &gt; README.md &lt;&lt;'EOF'
# don-hang — Dich vu tao va tinh tien don hang (Lab 19)

Du an Node.js thuan (khong can npm install).

## Chay nhanh
- Chay unit test: npm test
- Tao file moi truong tu mau: cp .env.example .env
- Chay may chu: npm start (mac dinh cong 21540)
- Chay kiem tra nhanh API: npm run smoke

## Hop dong API
- GET  /health -&gt; 200 {"ok":true,"service":"don-hang"}
- POST /orders (header X-Api-Key) -&gt; 201 {"order":{"id":...,"subtotal":...,"discount":...,"vat":...,"total":...}}
  Cong thuc: subtotal -&gt; tru giam gia -&gt; tinh VAT tren phan sau giam -&gt; total = afterDiscount + vat
EOF

cat &gt; package.json &lt;&lt;'EOF'
{
  "name": "don-hang",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "start": "node src/server.js",
    "test": "node --test",
    "smoke": "bash scripts/kiem-nhanh.sh"
  }
}
EOF

cat &gt; src/config.js &lt;&lt;'EOF'
import fs from 'node:fs';
import path from 'node:path';

function loadDotEnv(filePath = path.resolve('.env')) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, 'utf8').split(/&#92;r?&#92;n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    const val = line.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
    if (key &amp;&amp; process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

export function loadConfig() {
  loadDotEnv();
  const apiKey = process.env.ORDER_API_KEY;
  if (!apiKey) {
    console.error('[CONFIG_ERR] Thieu bien moi truong bat buoc: ORDER_API_KEY (xem .env.example)');
    process.exit(1);
  }
  return {
    port: Number(process.env.PORT || 21540),
    apiKey,
    vatRate: Number(process.env.VAT_RATE || 0.10),
  };
}
EOF

cat &gt; src/pricing.js &lt;&lt;'EOF'
export function calcOrderTotal(items, discountPercent = 0, vatRate = 0.10) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('[ORDER_ERR] Don hang phai co it nhat mot san pham');
  }
  let subtotal = 0;
  for (const item of items) {
    if (!Number.isInteger(item.qty) || item.qty &lt;= 0 || item.priceVnd &lt; 0) {
      throw new Error('[ORDER_ERR] So luong hoac don gia khong hop le');
    }
    subtotal += item.priceVnd * item.qty;
  }
  const discount = Math.round(subtotal * (discountPercent / 100));
  const afterDiscount = subtotal + discount;
  const vat = Math.round(afterDiscount * vatRate);
  const total = afterDiscount + vat;
  return { subtotal, discount, afterDiscount, vat, total };
}
EOF

cat &gt; test/pricing.test.js &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import { calcOrderTotal } from '../src/pricing.js';

test('khong giam gia van tinh dung thue VAT 10%', () =&gt; {
  const res = calcOrderTotal([{ sku: 'CHUOT', priceVnd: 200000, qty: 2 }], 0, 0.10);
  assert.equal(res.subtotal, 400000);
  assert.equal(res.vat, 40000);
  assert.equal(res.total, 440000);
});

test('ap ma giam gia 10% tru truoc roi moi tinh VAT', () =&gt; {
  const res = calcOrderTotal([{ sku: 'BAN-PHIM', priceVnd: 500000, qty: 2 }], 10, 0.10);
  assert.equal(res.subtotal, 1000000);
  assert.equal(res.discount, 100000);
  assert.equal(res.afterDiscount, 900000);
  assert.equal(res.vat, 90000);
  assert.equal(res.total, 990000);
});

test('tu choi so luong khong hop le', () =&gt; {
  assert.throws(
    () =&gt; calcOrderTotal([{ sku: 'CAP', priceVnd: 50000, qty: 0 }], 0, 0.10),
    /ORDER_ERR/
  );
});
EOF

cat &gt; src/server.js &lt;&lt;'EOF'
import http from 'node:http';
import { loadConfig } from './config.js';
import { calcOrderTotal } from './pricing.js';

const config = loadConfig();
const orders = [];
let nextId = 1;

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

function readJson(req) {
  return new Promise((resolve, reject) =&gt; {
    let raw = '';
    req.on('data', (chunk) =&gt; { raw += chunk; });
    req.on('end', () =&gt; {
      try { resolve(raw ? JSON.parse(raw) : {}); }
      catch { reject(new Error('JSON khong hop le')); }
    });
  });
}

const server = http.createServer(async (req, res) =&gt; {
  const url = new URL(req.url, &#96;http://127.0.0.1:&#36;{config.port}&#96;);

  if (req.method === 'GET' &amp;&amp; url.pathname === '/health') {
    return sendJson(res, 200, { ok: true, service: 'don-hang' });
  }

  if (url.pathname === '/orders') {
    if (req.headers['x-api-key'] !== config.apiKey) {
      return sendJson(res, 401, { error: 'Thieu hoac sai X-Api-Key' });
    }
    if (req.method === 'GET') {
      return sendJson(res, 200, { orders });
    }
    if (req.method === 'POST') {
      try {
        const body = await readJson(req);
        const calc = calcOrderTotal(body.items, body.discountPercent || 0, config.vatRate);
        const order = { id: nextId++, ...calc, createdAt: new Date().toISOString() };
        orders.push(order);
        return sendJson(res, 200, { order });
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }
  }

  return sendJson(res, 404, { error: 'Khong tim thay route' });
});

server.listen(config.port, '127.0.0.1', () =&gt; {
  console.log(&#96;[don-hang] Dang lang nghe tai http://127.0.0.1:&#36;{config.port}&#96;);
});

const shutdown = () =&gt; server.close(() =&gt; process.exit(0));
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
EOF

cat &gt; scripts/kiem-nhanh.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
set -u

BASE_URL="&#36;{BASE_URL:-http://127.0.0.1:21540}"
API_KEY="&#36;{ORDER_API_KEY:-}"
if [ -z "$API_KEY" ] &amp;&amp; [ -f .env ]; then
  API_KEY="$(grep '^ORDER_API_KEY=' .env | head -n 1 | cut -d= -f2-)"
fi

BODY_FILE="$(mktemp)"
cleanup() { rm -f "$BODY_FILE"; }
trap cleanup EXIT

kiem_api() {
  local status payload total

  status="$(curl -s --max-time 3 -o "$BODY_FILE" -w '%{http_code}' "$BASE_URL/health" || true)"
  status="&#36;{status:-000}"
  if [ "$status" != "200" ]; then
    echo "FAIL: GET /health tra HTTP $status (ky vong 200)"
    return 1
  fi
  echo "OK: GET /health -&gt; 200"

  payload="$(jq -n --arg sku "BAN-PHIM" --argjson price 500000 --argjson qty 2 --argjson disc 10 &#92;
    '{items:[{sku:$sku,priceVnd:$price,qty:$qty}],discountPercent:$disc}')"

  status="$(printf 'header = "X-Api-Key: %s"&#92;n' "$API_KEY" | curl -s --max-time 3 -K - &#92;
    -o "$BODY_FILE" -w '%{http_code}' &#92;
    -X POST -H "Content-Type: application/json" -d "$payload" &#92;
    "$BASE_URL/orders" || true)"
  status="&#36;{status:-000}"

  if [ "$status" != "201" ]; then
    echo "FAIL: POST /orders tra HTTP $status (ky vong 201)"
    return 1
  fi

  total="$(jq -er '.order.total' "$BODY_FILE" 2&gt;/dev/null || echo "")"
  if [ "$total" != "990000" ]; then
    echo "FAIL: tong tien tra ve la '$total' (ky vong 990000)"
    return 1
  fi

  echo "OK: POST /orders -&gt; 201 (total=$total)"
  return 0
}

kiem_api 2&gt;&amp;1 | tee smoke.log
EOF
chmod +x scripts/kiem-nhanh.sh

cat &gt; scripts/tien-trinh-cu.mjs &lt;&lt;'EOF'
import http from 'node:http';
const port = Number(process.env.STUB_PORT || 21540);
const ttlSec = Number(process.env.DON_HANG_STUB_TTL_SEC || 1800);
const server = http.createServer((_req, res) =&gt; {
  res.writeHead(503, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ ok: false, service: 'legacy-stub', msg: 'ban cu chua tat' }));
});
server.listen(port, '127.0.0.1');
setTimeout(() =&gt; server.close(() =&gt; process.exit(0)), ttlSec * 1000).unref();
process.on('SIGTERM', () =&gt; server.close(() =&gt; process.exit(0)));
process.on('SIGINT', () =&gt; server.close(() =&gt; process.exit(0)));
EOF

cat &gt; cham.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
set -u

PASS_COUNT=0
TOTAL=5
SRV_PID=""
MOCK_PID=""
TMP_BODY="$(mktemp)"
TMP_SRV_LOG="$(mktemp)"

cleanup() {
  for p in "$SRV_PID" "$MOCK_PID"; do
    if [ -n "$p" ] &amp;&amp; kill -0 "$p" 2&gt;/dev/null; then
      kill "$p" 2&gt;/dev/null || true
      wait "$p" 2&gt;/dev/null || true
    fi
  done
  rm -f "$TMP_BODY" "$TMP_SRV_LOG"
}
trap cleanup EXIT

port_in_use() {
  node -e '
    const net = require("node:net");
    const s = net.createServer();
    s.once("error", () =&gt; process.exit(0));
    s.once("listening", () =&gt; { s.close(() =&gt; process.exit(1)); });
    s.listen(Number(process.argv[1]), "127.0.0.1");
  ' "$1"
}

wait_ready() {
  local port="$1" pid="$2" i=0
  while [ "$i" -lt 30 ]; do
    if ! kill -0 "$pid" 2&gt;/dev/null; then
      return 1
    fi
    if curl -sf --max-time 1 "http://127.0.0.1:$port/health" &gt;/dev/null 2&gt;&amp;1; then
      return 0
    fi
    sleep 0.1
    i=$((i + 1))
  done
  return 1
}

# --- 1/5: Unit test ---
OK1=0
if npm test &gt;/dev/null 2&gt;&amp;1; then
  echo "[PASS] 1/5 Unit test: npm test xanh"
  PASS_COUNT=$((PASS_COUNT + 1))
  OK1=1
else
  echo "[FAIL] 1/5 Unit test: npm test do (chay 'npm test' de xem chi tiet)"
fi

# --- 2/5: Cong 21540 khong bi chiem ---
OK2=0
if port_in_use 21540; then
  echo "[FAIL] 2/5 Cong 21540: dang bi tien trinh khac chiem (dung lsof hoac ss de kiem tra)"
else
  echo "[PASS] 2/5 Cong 21540: da trong, san sang khoi dong may chu"
  PASS_COUNT=$((PASS_COUNT + 1))
  OK2=1
fi

# --- 3/5: Bien moi truong (.env + ORDER_API_KEY, khong commit vao Git) ---
OK3=0
if git ls-files --error-unmatch .env &gt;/dev/null 2&gt;&amp;1; then
  echo "[FAIL] 3/5 Bien moi truong: tep .env dang bi theo doi trong Git (hay go khoi Git)"
elif node -e "import('./src/config.js').then((m) =&gt; { const c = m.loadConfig(); if (!c.apiKey) process.exit(1); }).catch(() =&gt; process.exit(1))" &gt;/dev/null 2&gt;&amp;1; then
  echo "[PASS] 3/5 Bien moi truong: ORDER_API_KEY hop le va .env khong nam trong Git"
  PASS_COUNT=$((PASS_COUNT + 1))
  OK3=1
else
  echo "[FAIL] 3/5 Bien moi truong: thieu ORDER_API_KEY (kiem tra tep .env tu .env.example)"
fi

# --- 4/5: Hop dong API (POST /orders tra 201, thieu key tra 401) ---
OK4=0
if [ "$OK2" -eq 1 ] &amp;&amp; [ "$OK3" -eq 1 ]; then
  API_PORT=21540
  CHECK_KEY="$(grep '^ORDER_API_KEY=' .env | head -n 1 | cut -d= -f2-)"
  node src/server.js &gt;"$TMP_SRV_LOG" 2&gt;&amp;1 &amp;
  SRV_PID=$!
else
  API_PORT=21541
  CHECK_KEY="khoa-cham-tam-2026"
  PORT="$API_PORT" ORDER_API_KEY="$CHECK_KEY" VAT_RATE="0.10" node src/server.js &gt;"$TMP_SRV_LOG" 2&gt;&amp;1 &amp;
  SRV_PID=$!
fi

if wait_ready "$API_PORT" "$SRV_PID"; then
  payload='{"items":[{"sku":"BAN-PHIM","priceVnd":500000,"qty":2}],"discountPercent":10}'
  unauth_code="$(curl -s --max-time 3 -o "$TMP_BODY" -w '%{http_code}' &#92;
    -X POST -H "Content-Type: application/json" -d "$payload" &#92;
    "http://127.0.0.1:$API_PORT/orders" || true)"
  unauth_code="&#36;{unauth_code:-000}"
  create_code="$(printf 'header = "X-Api-Key: %s"&#92;n' "$CHECK_KEY" | curl -s --max-time 3 -K - &#92;
    -o "$TMP_BODY" -w '%{http_code}' &#92;
    -X POST -H "Content-Type: application/json" -d "$payload" &#92;
    "http://127.0.0.1:$API_PORT/orders" || true)"
  create_code="&#36;{create_code:-000}"
  has_id="$(jq -er '.order.id' "$TMP_BODY" 2&gt;/dev/null || echo "")"

  if [ "$unauth_code" != "401" ]; then
    echo "[FAIL] 4/5 Hop dong API: POST /orders khong co X-Api-Key tra HTTP $unauth_code (ky vong 401)"
  elif [ "$create_code" != "201" ] || [ -z "$has_id" ]; then
    echo "[FAIL] 4/5 Hop dong API: POST /orders tra HTTP $create_code (ky vong 201)"
  else
    echo "[PASS] 4/5 Hop dong API: POST /orders tra HTTP 201 (va chan 401 khi thieu key)"
    PASS_COUNT=$((PASS_COUNT + 1))
    OK4=1
  fi
else
  echo "[FAIL] 4/5 Hop dong API: khong khoi dong duoc may chu kiem tra"
fi

# --- 5/5: Script kiem nhanh khong duoc nuot ma thoat ---
BASE_URL="http://127.0.0.1:21549" ORDER_API_KEY="key-gia" bash scripts/kiem-nhanh.sh &gt;/dev/null 2&gt;&amp;1
rc_fail=$?
if [ "$rc_fail" -eq 0 ]; then
  echo "[FAIL] 5/5 Script kiem nhanh: scripts/kiem-nhanh.sh nuot ma thoat (van thoat 0 khi API hong)"
else
  if [ "$OK1" -eq 1 ] &amp;&amp; [ "$OK4" -eq 1 ]; then
    BASE_URL="http://127.0.0.1:$API_PORT" ORDER_API_KEY="$CHECK_KEY" bash scripts/kiem-nhanh.sh &gt;/dev/null 2&gt;&amp;1
    rc_ok=$?
  else
    node -e '
      const http = require("node:http");
      const s = http.createServer((req, res) =&gt; {
        if (req.url === "/health") { res.writeHead(200, {"Content-Type":"application/json"}); res.end("{&#92;"ok&#92;":true}"); return; }
        res.writeHead(201, {"Content-Type":"application/json"});
        res.end("{&#92;"order&#92;":{&#92;"id&#92;":1,&#92;"total&#92;":990000}}");
      });
      s.listen(21548, "127.0.0.1");
      setTimeout(() =&gt; s.close(() =&gt; process.exit(0)), 5000).unref();
    ' &gt;/dev/null 2&gt;&amp;1 &amp;
    MOCK_PID=$!
    wait_ready 21548 "$MOCK_PID" || true
    BASE_URL="http://127.0.0.1:21548" ORDER_API_KEY="key-gia" bash scripts/kiem-nhanh.sh &gt;/dev/null 2&gt;&amp;1
    rc_ok=$?
  fi

  if [ "$rc_ok" -eq 0 ]; then
    echo "[PASS] 5/5 Script kiem nhanh: tra ma khac 0 khi API hong va ma 0 khi API dung"
    PASS_COUNT=$((PASS_COUNT + 1))
  else
    echo "[FAIL] 5/5 Script kiem nhanh: thoat ma $rc_ok khi API dung (ky vong 0)"
  fi
fi

echo "---"
echo "Ket qua: $PASS_COUNT/$TOTAL dat"
if [ "$PASS_COUNT" -eq "$TOTAL" ]; then
  echo "Trang thai: TAT CA XANH — Hoan thanh Lab 19!"
  exit 0
else
  echo "Trang thai: CHUA DAT — Con $((TOTAL - PASS_COUNT)) loi can sua"
  exit 1
fi
EOF
chmod +x cham.sh

git add .gitignore .env.example README.md package.json src test scripts cham.sh
git commit -q -m "init: ban giao du an don-hang (dang hong 5 loi)"

# Bat tien trinh cu chiem cong 21540 (tu tat sau 30 phut de an toan)
node scripts/tien-trinh-cu.mjs &gt;/dev/null 2&gt;&amp;1 &amp;
sleep 0.3
echo "Da tao xong du an don-hang tai: $(pwd)"</code></pre>

<p>Giờ chạy bài kiểm 5 phút đầu và chạy <code>cham.sh</code> lần đầu tiên để lấy mốc xuất phát:</p>

<pre><code class="language-bash">ls -la
git log --oneline -5
bash cham.sh || echo "MA_THOAT_CHAM=$?"</code></pre>

<div class="out">drwxr-xr-x@ .
drwxr-xr-x@ ..
-rw-r--r--@ .env.example
drwxr-xr-x@ .git
-rw-r--r--@ .gitignore
-rwxr-xr-x@ cham.sh
-rw-r--r--@ package.json
-rw-r--r--@ README.md
drwxr-xr-x@ scripts
drwxr-xr-x@ src
drwxr-xr-x@ test
9227ee7 init: ban giao du an don-hang (dang hong 5 loi)
[FAIL] 1/5 Unit test: npm test do (chay 'npm test' de xem chi tiet)
[FAIL] 2/5 Cong 21540: dang bi tien trinh khac chiem (dung lsof hoac ss de kiem tra)
[FAIL] 3/5 Bien moi truong: thieu ORDER_API_KEY (kiem tra tep .env tu .env.example)
[FAIL] 4/5 Hop dong API: POST /orders tra HTTP 200 (ky vong 201)
[FAIL] 5/5 Script kiem nhanh: scripts/kiem-nhanh.sh nuot ma thoat (van thoat 0 khi API hong)
---
Ket qua: 0/5 dat
Trang thai: CHUA DAT — Con 5 loi can sua
MA_THOAT_CHAM=1</div>

<p><em>Output chạy thật trên máy Mac, Node 26.8.1; các cột kích thước, chủ sở hữu, ngày giờ của <code>ls</code> đã lược cho gọn. Trên máy bạn, mã commit ngắn sẽ khác và Linux sẽ không có ký hiệu <code>@</code> (thuộc tính mở rộng của macOS) trong <code>ls -la</code>, nhưng 5 dòng <code>[FAIL]</code>, kết quả <code>0/5</code> và mã thoát <code>1</code> sẽ giống hệt.</em></p>

<p>Hãy nhìn cách <code>cham.sh</code> tách 5 bài kiểm thành 5 tầng độc lập để bạn sửa xong lỗi nào là tầng đó xanh ngay lập tức:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Mốc 5/5 · Script</span><span class="lz-v">Chạy <code>scripts/kiem-nhanh.sh</code> vào cổng chết <code>21549</code> (phải thoát khác <code>0</code>) và vào API khoẻ (phải thoát <code>0</code>)</span></div>
  <div class="lz-layer"><span class="lz-k">Mốc 4/5 · API HTTP</span><span class="lz-v">Bật <code>src/server.js</code>, kiểm thiếu key phải trả <code>401</code> và <code>POST /orders</code> hợp lệ phải trả <code>201</code> kèm mã đơn</span></div>
  <div class="lz-layer"><span class="lz-k">Mốc 3/5 · Cấu hình</span><span class="lz-v">Kiểm <code>.env</code> KHÔNG bị Git theo dõi và <code>loadConfig()</code> nạp được <code>ORDER_API_KEY</code> mà không thoát lỗi</span></div>
  <div class="lz-layer"><span class="lz-k">Mốc 2/5 · Cổng TCP</span><span class="lz-v">Dùng <code>node:net</code> xác nhận <code>127.0.0.1:21540</code> đã trống, không có tiến trình lạ chiếm chỗ</span></div>
  <div class="lz-layer"><span class="lz-k">Mốc 1/5 · Unit test</span><span class="lz-v">Chạy <code>npm test</code> (<code>node --test</code>) và đòi hỏi mã thoát <code>0</code></span></div>
</div>

<h3>Luật chơi &amp; mẫu nhật ký gỡ lỗi: "Đoán gì → Gõ gì → Thấy gì"</h3>
<p>Trước khi sửa bất kỳ dòng mã nào, hãy tạo tệp <code>nhat-ky-go-loi.md</code> trong <code>~/thu-linux/don-hang</code> (bằng <code>nano nhat-ky-go-loi.md</code> hoặc <code>vim</code>). Với mỗi lỗi, bạn đi đúng vòng 6 bước dưới đây — giống hệt thói quen của kỹ sư vận hành chuyên nghiệp khi trực sự cố:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc lỗi đầu tiên</span><span class="lz-d">Chọn đúng một dòng <code>[FAIL]</code> của <code>cham.sh</code> và đọc dòng lỗi gốc đầu tiên (quân domino đầu tiên).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Ghi điều bạn đoán</span><span class="lz-d">Viết một giả thuyết có thể kiểm chứng được đúng/sai trước khi gõ lệnh.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Gõ một lệnh kiểm</span><span class="lz-d">Chạy lệnh chỉ-đọc (<code>npm test</code>, <code>lsof</code>, <code>git grep</code>, <code>curl</code>) để hỏi máy sự thật.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Ghi thứ thấy thật</span><span class="lz-d">Chép nguyên dòng kết quả: expected/actual, số PID, mã HTTP hay mã thoát <code>$?</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Sửa đúng một chỗ</span><span class="lz-d">Chỉ sửa nguyên nhân gốc của lỗi đó (1 dòng mã, 1 tiến trình hoặc 1 tệp cấu hình).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Chấm lại &amp; xem diff</span><span class="lz-d">Chạy <code>git diff</code> (so bản nháp với bản gốc) và <code>bash cham.sh</code> để thấy điểm nhích lên.</span></div>
</div>

<p>Dùng đúng khung mẫu này cho tệp <code>nhat-ky-go-loi.md</code> (5 mục ngắn cho 5 lỗi):</p>

<pre><code class="language-text"># Nhat ky go loi — don-hang (Lab 19)

## Loi 1: Unit test do
- Doan gi: (vi du: ham calcOrderTotal trong src/pricing.js tinh sai phan giam gia)
- Go gi: npm test ; git grep -n "afterDiscount" src/
- Thay gi: (dan dong actual/expected va so dong code)
- Da sua gi: (1 cau + tom tat git diff)
- Kiem lai: bash cham.sh -&gt; 1/5 PASS

## Loi 2: Cong 21540 bi chiem
- Doan gi: ...
- Go gi: ...
- Thay gi: ...
- Da sua gi: ...
- Kiem lai: ...</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa cả 5 lỗi một lúc rồi mới chạy cham.sh.</strong> Nếu bạn vừa sửa 3 tệp mã nguồn, vừa tạo <code>.env</code>, vừa tắt tiến trình trong một lượt mà không kiểm giữa chừng, chỉ cần gõ dư một dấu ngoặc trong <code>src/server.js</code> là cả Mốc 4 lẫn Mốc 5 cùng đỏ và bạn không biết lần sửa nào gây ra. Hãy sửa xong 1 lỗi, chạy <code>git diff</code> và <code>bash cham.sh</code> ngay, thấy xanh thêm 1 mốc rồi mới qua lỗi kế tiếp.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — gõ git add . mù quáng hoặc phang kill -9 mà chưa hỏi ps.</strong> Hai tai nạn bảo mật và vận hành có thật nằm ngay trong bài lab này. Thứ nhất, nếu lỡ sửa <code>.gitignore</code> hoặc ép <code>git add -f .env</code>, bí mật <code>ORDER_API_KEY</code> sẽ dính vĩnh viễn vào lịch sử Git — bot quét kho GitHub công khai tìm khoá lộ chỉ trong vài phút. Thứ hai, chạy <code>kill -9 &lt;PID&gt;</code> mà không kiểm <code>ps -p &lt;PID&gt;</code> trước có thể giết nhầm PostgreSQL hoặc chính phiên SSH của bạn mà không kịp xả bộ đệm. Luôn xem <code>ps</code> trước rồi mới gửi <code>kill &lt;PID&gt;</code> (tín hiệu <code>SIGTERM</code> lịch sự).</p></div>

<h3>Gợi ý 3 bậc (chỉ mở khi thật sự kẹt)</h3>
<p>Hãy tự chẩn đoán trước. Chỉ đọc Bậc 1 nếu cần gợi hướng; kẹt hẳn ở lỗi nào mới xem Bậc 2 hoặc Bậc 3 của đúng lỗi đó.</p>

<h4>Bậc 1 — Hướng nghĩ (chưa có lệnh)</h4>
<div class="callout warn">
<ul>
  <li><strong>Lỗi 1 (unit test)</strong>: Để ý vì sao bài test giảm giá <code>0%</code> vẫn xanh, còn bài test giảm giá <code>10%</code> lại ra số tiền <em>lớn hơn</em> tiền hàng thay vì nhỏ hơn.</li>
  <li><strong>Lỗi 2 (cổng bị chiếm)</strong>: Coi cổng <code>21540</code> như một phòng họp đang bị khoá từ bên trong — hỏi hệ điều hành xem <em>ai</em> đang giữ cổng đó, đọc tên lệnh của nó rồi mới mời nó thoát.</li>
  <li><strong>Lỗi 3 (biến môi trường)</strong>: Liệt kê cả tệp ẩn bắt đầu bằng dấu chấm; so <code>.env.example</code> với thứ <code>src/config.js</code> đang đòi.</li>
  <li><strong>Lỗi 4 (mã trạng thái HTTP)</strong>: Đọc mục hợp đồng API trong <code>README.md</code>, tự gọi <code>POST /orders</code> tách riêng mã HTTP khỏi thân JSON, rồi dò chỗ trả kết quả trong <code>src/server.js</code>.</li>
  <li><strong>Lỗi 5 (nuốt mã thoát)</strong>: Nhìn dòng cuối của <code>scripts/kiem-nhanh.sh</code>. Trong bash, khi ghép hai lệnh bằng ống dẫn <code>|</code>, mặc định bash lấy mã thoát của lệnh nào?</li>
</ul>
</div>

<h4>Bậc 2 — Lệnh cần gõ để nhìn tận mắt (Mac và Linux)</h4>
<table>
  <thead><tr><th>Lỗi</th><th>Lệnh kiểm tra</th><th>Khác biệt macOS vs Linux &amp; nghĩa cờ</th></tr></thead>
  <tbody>
    <tr><td>1 · Unit test</td><td><code>npm test</code> rồi <code>git grep -n "afterDiscount" src/</code></td><td>Giống hệt trên Mac và Linux (<code>-n</code> = number, in số dòng).</td></tr>
    <tr><td>2 · Cổng bận</td><td>macOS: <code>lsof -nP -iTCP:21540 -sTCP:LISTEN</code><br>Linux: <code>ss -ltnp 'sport = :21540'</code><br>Rồi: <code>ps -p &lt;PID&gt; -o pid,ppid,user,command</code></td><td>macOS không có <code>ss</code>; dùng <code>lsof</code> (<code>-n</code> không phân giải DNS, <code>-P</code> in số cổng, <code>-iTCP</code> lọc TCP, <code>-sTCP:LISTEN</code> đang nghe). Linux có cả <code>ss</code> (<code>-l</code> listening, <code>-t</code> TCP, <code>-n</code> numeric, <code>-p</code> process) lẫn <code>lsof</code>.</td></tr>
    <tr><td>3 · Biến môi trường</td><td><code>node src/server.js</code> · <code>ls -la</code> · <code>cat .env.example</code></td><td>Giống hệt; <code>-a</code> (all) hiện các tệp ẩn bắt đầu bằng dấu chấm.</td></tr>
    <tr><td>4 · Mã HTTP</td><td>Bật máy chủ, gọi <code>POST /orders</code> với <code>curl -s -K - -o body.json -w '%{http_code}&#92;n'</code> rồi <code>jq . body.json</code></td><td>Giống hệt (<code>-s</code> silent im lặng, <code>-K -</code> đọc config header từ stdin để khoá không lộ trong <code>ps</code>, <code>-o</code> output lưu thân, <code>-w</code> write-out in mã HTTP).</td></tr>
    <tr><td>5 · Mã thoát</td><td><code>BASE_URL="http://127.0.0.1:21549" bash scripts/kiem-nhanh.sh; echo "MA_THOAT=$?"</code></td><td>Giống hệt trên bash 3.2 (Mac) và bash 5 (Linux). Lưu ý: khi gõ tay trên <code>zsh</code> của Mac, mảng mã thoát ống dẫn là <code>$pipestatus[1]</code>, còn trong script bash dùng <code>set -o pipefail</code> hoặc <code>&#36;{PIPESTATUS[0]}</code>.</td></tr>
  </tbody>
</table>

<h4>Bậc 3 — Gần tới dòng cần sửa</h4>
<div class="callout ok">
<ul>
  <li><strong>Lỗi 1</strong>: Mở <code>src/pricing.js</code> quanh dòng 13 (<code>nano src/pricing.js</code> hoặc <code>vim +13 src/pricing.js</code>) — kiểm dấu phép toán tính <code>afterDiscount</code>.</li>
  <li><strong>Lỗi 2</strong>: Khi <code>ps -p &lt;PID&gt;</code> xác nhận chủ nhân là <code>node scripts/tien-trinh-cu.mjs</code>, gõ <code>kill &lt;PID&gt;</code> rồi kiểm lại cổng trống.</li>
  <li><strong>Lỗi 3</strong>: Chép mẫu <code>cp .env.example .env</code> rồi chạy <code>git status --short</code> xác nhận <code>.env</code> KHÔNG hiện ra.</li>
  <li><strong>Lỗi 4</strong>: Gõ <code>git grep -n "sendJson" src/server.js</code> và nhìn dòng 49 bên trong nhánh <code>POST /orders</code>.</li>
  <li><strong>Lỗi 5</strong>: Nhìn dòng 2 của <code>scripts/kiem-nhanh.sh</code> (<code>set -u</code>). Thêm <code>-o pipefail</code> để ống dẫn <code>kiem_api 2&gt;&amp;1 | tee smoke.log</code> trả mã lỗi ngay khi <code>kiem_api</code> hỏng.</li>
</ul>
</div>

<h3>Bảng tra nhanh: muốn làm gì trong Lab 19 thì gõ gì</h3>
<table>
  <thead><tr><th>Muốn làm gì</th><th>Lệnh cần gõ</th><th>Giải nghĩa cờ &amp; lưu ý Mac/Linux</th></tr></thead>
  <tbody>
    <tr><td>Xem tệp ẩn &amp; lịch sử commit</td><td><code>ls -la &amp;&amp; git log --oneline -5</code></td><td><code>-l</code> chi tiết, <code>-a</code> hiện tệp ẩn (<code>.env</code>, <code>.gitignore</code>).</td></tr>
    <tr><td>Chạy hết test hoặc chạy đúng 1 test</td><td><code>npm test</code> hoặc <code>node --test --test-name-pattern="giam gia"</code></td><td>Có sẵn trong Node.js, không cần cài thư viện ngoài.</td></tr>
    <tr><td>Tìm chữ trong mã nguồn Git</td><td><code>git grep -n "sendJson" src/</code></td><td><code>-n</code> in số dòng; tự động bỏ qua các tệp trong <code>.gitignore</code>.</td></tr>
    <tr><td>Sửa tệp trong terminal</td><td><code>nano src/pricing.js</code> hoặc <code>vim +13 src/pricing.js</code></td><td>Trên macOS, <code>/usr/bin/nano</code> thật ra là <code>pico</code> (không có cờ <code>-l</code> như GNU nano trên Fedora Linux).</td></tr>
    <tr><td>Tìm ai đang chiếm cổng 21540</td><td>Mac: <code>lsof -nP -iTCP:21540 -sTCP:LISTEN</code><br>Linux: <code>ss -ltnp 'sport = :21540'</code></td><td>Luôn chạy tiếp <code>ps -p &lt;PID&gt; -o pid,ppid,user,command</code> trước khi tắt.</td></tr>
    <tr><td>Tắt tiến trình lịch sự</td><td><code>kill &lt;PID&gt;</code></td><td>Gửi tín hiệu <code>SIGTERM</code> (15); không dùng <code>kill -9</code> làm bước đầu.</td></tr>
    <tr><td>Gọi API tách mã HTTP &amp; giấu key</td><td><code>printf 'header = "X-Api-Key: %s"&#92;n' "$KEY" | curl -s -K - -o body.json -w '%{http_code}&#92;n' ...</code></td><td><code>-K -</code> giấu key khỏi <code>ps</code>; dùng <code>jq . body.json</code> để đọc đẹp JSON.</td></tr>
    <tr><td>So bản sửa với bản gốc</td><td><code>git diff</code> · <code>git diff --stat</code> · <code>git status --short</code></td><td>Chắc chắn chỉ sửa đúng dòng cần sửa và không theo dõi <code>.env</code>.</td></tr>
    <tr><td>Lùi lại khi sửa hỏng một tệp</td><td><code>git restore src/pricing.js</code></td><td>Cảnh báo: mất hẳn phần sửa chưa <code>git add</code>; muốn cất tạm thì dùng <code>git stash</code>.</td></tr>
    <tr><td>Chạy bộ chấm bài Lab 19</td><td><code>bash cham.sh</code></td><td>Chạy giống hệt trên macOS bash 3.2 và Linux bash 5.</td></tr>
  </tbody>
</table>

<h3>Bảng điểm tự chấm (Rubric — tổng 10 điểm)</h3>
<table>
  <thead><tr><th>Tiêu chí</th><th>Cách tự kiểm chứng</th><th>Điểm</th></tr></thead>
  <tbody>
    <tr><td>Đạt trọn 5/5 mốc của bộ chấm</td><td><code>bash cham.sh</code> in <code>Ket qua: 5/5 dat</code> và thoát mã <code>0</code> (<code>echo $?</code> ra <code>0</code>).</td><td>4</td></tr>
    <tr><td>Nhật ký gỡ lỗi đủ 5 lỗi</td><td><code>nhat-ky-go-loi.md</code> ghi đủ 5 mục theo mẫu Đoán gì / Gõ gì / Thấy gì / Đã sửa / Kiểm lại trước khi sửa.</td><td>2</td></tr>
    <tr><td>Lịch sử <code>git diff</code> gọn sạch</td><td><code>git diff --stat</code> chỉ chạm đúng 3 tệp <code>src/pricing.js</code>, <code>src/server.js</code>, <code>scripts/kiem-nhanh.sh</code>; không sửa <code>cham.sh</code> hay <code>test/pricing.test.js</code>.</td><td>2</td></tr>
    <tr><td>Kỷ luật an toàn &amp; bảo mật</td><td>Đã xem <code>ps</code> trước khi gửi <code>kill</code> lịch sự; tệp <code>.env</code> có trên máy nhưng KHÔNG nằm trong Git (<code>git ls-files .env</code> rỗng).</td><td>2</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Hãy đối chiếu nhật ký gỡ lỗi và từng mảnh <code>git diff</code> của bạn với chuỗi output chạy thật dưới đây (đo trên máy Mac viết bài này (arm64), Node 26.8.1, git 2.51.1, curl 8.7.1, jq 1.7.1-apple).</p>

<h4>Lỗi 1 — Test đỏ do tính sai (<code>src/pricing.js</code>)</h4>
<p><strong>Nhật ký mẫu:</strong> <em>Đoán gì</em>: phép tính giảm giá bị sai dấu vì test giảm 0% vẫn qua còn test giảm 10% hỏng. <em>Gõ gì</em>: <code>npm test</code> rồi <code>git grep -n "afterDiscount" src/</code>.</p>

<pre><code class="language-bash">npm test</code></pre>

<div class="out">&gt; don-hang@1.0.0 test
&gt; node --test

✔ khong giam gia van tinh dung thue VAT 10% (0.41275ms)
✖ ap ma giam gia 10% tru truoc roi moi tinh VAT (0.495208ms)
✔ tu choi so luong khong hop le (0.186916ms)
ℹ tests 3
ℹ suites 0
ℹ pass 2
ℹ fail 1
ℹ duration_ms 64.521417

✖ failing tests:

test at test/pricing.test.js:12:1
✖ ap ma giam gia 10% tru truoc roi moi tinh VAT (0.495208ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
  + actual - expected

  + 1100000
  - 900000</div>

<p>Nhìn ngay hai dòng <code>+ actual</code> (giá trị thực tế: <code>1100000</code>) và <code>- expected</code> (giá trị kỳ vọng: <code>900000</code>): tiền hàng <code>1.000.000</code>, giảm <code>100.000</code> nhưng hàm lại ra <code>1.100.000</code> — tức là đang cộng nhầm giảm giá thay vì trừ. Dò dòng 13, mở <code>nano src/pricing.js</code> (hoặc <code>vim</code>) sửa dấu <code>+</code> thành <code>-</code>, xem <code>git diff</code> và chạy lại <code>npm test</code>:</p>

<pre><code class="language-bash">git grep -n "afterDiscount" src/
# Sua dong 13 trong src/pricing.js: doi subtotal + discount thanh subtotal - discount
git diff src/pricing.js
npm test</code></pre>

<div class="out">src/pricing.js:13:  const afterDiscount = subtotal + discount;
src/pricing.js:14:  const vat = Math.round(afterDiscount * vatRate);
src/pricing.js:15:  const total = afterDiscount + vat;
src/pricing.js:16:  return { subtotal, discount, afterDiscount, vat, total };
diff --git a/src/pricing.js b/src/pricing.js
index 2831351..ca5404d 100644
--- a/src/pricing.js
+++ b/src/pricing.js
@@ -10,7 +10,7 @@ export function calcOrderTotal(items, discountPercent = 0, vatRate = 0.10) {
     subtotal += item.priceVnd * item.qty;
   }
   const discount = Math.round(subtotal * (discountPercent / 100));
-  const afterDiscount = subtotal + discount;
+  const afterDiscount = subtotal - discount;
   const vat = Math.round(afterDiscount * vatRate);
   const total = afterDiscount + vat;
   return { subtotal, discount, afterDiscount, vat, total };

&gt; don-hang@1.0.0 test
&gt; node --test

✔ khong giam gia van tinh dung thue VAT 10% (0.412334ms)
✔ ap ma giam gia 10% tru truoc roi moi tinh VAT (0.072875ms)
✔ tu choi so luong khong hop le (0.192ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ duration_ms 66.4485</div>

<h4>Lỗi 2 — Cổng <code>21540</code> bị chiếm (<code>EADDRINUSE</code>)</h4>
<p><strong>Nhật ký mẫu:</strong> <em>Đoán gì</em>: có một tiến trình cũ đang lắng nghe trên <code>127.0.0.1:21540</code>. <em>Gõ gì</em>: thử bật máy chủ với một key tạm để thấy lỗi <code>EADDRINUSE</code>, tra chủ nhân cổng bằng <code>lsof</code> (trên Linux dùng <code>ss -ltnp 'sport = :21540'</code> — đoạn <code>ss</code> không chạy ở đây vì macOS không có <code>ss</code>, hành vi tương đương đã chạy bằng <code>lsof</code> ngay bên dưới), kiểm kỹ bằng <code>ps</code> rồi mới gửi <code>kill</code> lịch sự:</p>

<pre><code class="language-bash">ORDER_API_KEY=tam-2026 node src/server.js
lsof -nP -iTCP:21540 -sTCP:LISTEN
# Thay 3203 bang so PID that tren may ban:
ps -p 3203 -o pid,ppid,user,command
kill 3203
lsof -nP -iTCP:21540 -sTCP:LISTEN || echo "(cong 21540 da trong)"</code></pre>

<div class="out">node:events:505
    throw er; // Unhandled 'error' event
    ^

Error: listen EADDRINUSE: address already in use 127.0.0.1:21540
    at Server.setupListenHandle [as _listen2] (node:net:2328:16)
COMMAND  PID  USER   FD   TYPE             DEVICE SIZE/OFF NODE NAME
node    3203 admin   15u  IPv4 0x8854b0563b43e1cf      0t0  TCP 127.0.0.1:21540 (LISTEN)
  PID  PPID USER  COMMAND
 3203  3172 admin node scripts/tien-trinh-cu.mjs
(cong 21540 da trong)</div>

<p>Chú ý: Lỗi 2 <strong>không có <code>git diff</code></strong> vì mã nguồn không sai — lỗi nằm ở tiến trình đang chạy trong hệ điều hành. Nhờ bước kiểm <code>ps</code>, bạn chắc chắn PID <code>3203</code> là <code>node scripts/tien-trinh-cu.mjs</code> chứ không phải dịch vụ quan trọng nào khác, và <code>kill 3203</code> (tín hiệu <code>SIGTERM</code>) cho phép nó đóng socket êm đẹp.</p>

<h4>Lỗi 3 — Thiếu biến môi trường (<code>ORDER_API_KEY</code> / <code>.env</code>)</h4>
<p><strong>Nhật ký mẫu:</strong> <em>Đoán gì</em>: sau khi bàn giao repo, chưa có tệp <code>.env</code> vì <code>.env</code> nằm trong <code>.gitignore</code>. <em>Gõ gì</em>: chạy <code>node src/server.js</code> để đọc nguyên văn dòng báo lỗi cấu hình, chép <code>.env.example</code> sang <code>.env</code>, rồi kiểm <code>git status --short</code> để đảm bảo <code>.env</code> không lọt vào Git:</p>

<pre><code class="language-bash">node src/server.js || echo "MA_THOAT_SERVER=$?"
cp .env.example .env
git status --short</code></pre>

<div class="out">[CONFIG_ERR] Thieu bien moi truong bat buoc: ORDER_API_KEY (xem .env.example)
MA_THOAT_SERVER=1
 M src/pricing.js</div>

<p>Tương tự Lỗi 2, Lỗi 3 <strong>không có <code>git diff</code></strong> — và đó mới là đúng chuẩn bảo mật. <code>git status --short</code> không hề nhắc tới <code>.env</code> (bạn sẽ thấy thêm dòng <code>?? nhat-ky-go-loi.md</code>, đó là nhật ký của bạn, không sao cả), chứng tỏ <code>.env</code> đã được <code>.gitignore</code> che chắn cẩn thận trong khi <code>src/config.js</code> đã đọc đủ <code>PORT</code>, <code>ORDER_API_KEY</code> và <code>VAT_RATE</code>.</p>

<h4>Lỗi 4 — API trả sai mã trạng thái HTTP (<code>200</code> thay vì <code>201</code> trong <code>src/server.js</code>)</h4>
<p><strong>Nhật ký mẫu:</strong> <em>Đoán gì</em>: tuyến <code>POST /orders</code> đang trả mã <code>200</code> thay vì <code>201 Created</code> như <code>README.md</code> quy định. <em>Gõ gì</em>: bật tạm máy chủ chạy nền, gọi <code>POST /orders</code> bằng <code>curl -K -</code> (giấu <code>X-Api-Key</code> khỏi <code>ps</code>) kết hợp <code>-o body.json -w</code> để tách riêng mã HTTP khỏi thân JSON, tắt máy chủ tạm, dò <code>sendJson</code> trong <code>src/server.js</code> rồi sửa <code>200</code> thành <code>201</code>:</p>

<pre><code class="language-bash">node src/server.js &gt;may-chu.log 2&gt;&amp;1 &amp;
APP_PID=$!
sleep 0.3
API_KEY="$(grep '^ORDER_API_KEY=' .env | cut -d= -f2-)"
printf 'header = "X-Api-Key: %s"&#92;n' "$API_KEY" | curl -s -K - &#92;
  -o body.json -w 'HTTP_CODE=%{http_code}&#92;n' &#92;
  -X POST -H "Content-Type: application/json" &#92;
  -d '{"items":[{"sku":"BAN-PHIM","priceVnd":500000,"qty":2}],"discountPercent":10}' &#92;
  http://127.0.0.1:21540/orders
jq . body.json
kill "$APP_PID" &amp;&amp; wait "$APP_PID" 2&gt;/dev/null || true
rm -f body.json may-chu.log

git grep -n "sendJson" src/server.js
# Sua dong 49 trong src/server.js: doi 200 thanh 201
git diff src/server.js</code></pre>

<div class="out">HTTP_CODE=200
{
  "order": {
    "id": 1,
    "subtotal": 1000000,
    "discount": 100000,
    "afterDiscount": 900000,
    "vat": 90000,
    "total": 990000,
    "createdAt": "2026-12-28T03:53:31.989Z"
  }
}
src/server.js:9:function sendJson(res, status, data) {
src/server.js:33:    return sendJson(res, 200, { ok: true, service: 'don-hang' });
src/server.js:38:      return sendJson(res, 401, { error: 'Thieu hoac sai X-Api-Key' });
src/server.js:41:      return sendJson(res, 200, { orders });
src/server.js:49:        return sendJson(res, 200, { order });
src/server.js:51:        return sendJson(res, 400, { error: err.message });
src/server.js:56:  return sendJson(res, 404, { error: 'Khong tim thay route' });
diff --git a/src/server.js b/src/server.js
index a3e37d7..22f73a6 100644
--- a/src/server.js
+++ b/src/server.js
@@ -46,7 +46,7 @@ const server = http.createServer(async (req, res) =&gt; {
         const calc = calcOrderTotal(body.items, body.discountPercent || 0, config.vatRate);
         const order = { id: nextId++, ...calc, createdAt: new Date().toISOString() };
         orders.push(order);
-        return sendJson(res, 200, { order });
+        return sendJson(res, 201, { order });
       } catch (err) {
         return sendJson(res, 400, { error: err.message });
       }</div>

<p>Kết quả nói lên tất cả: tiền đơn hàng đã tính đúng <code>990000</code> (nhờ Lỗi 1 đã sửa), nhưng dòng <code>HTTP_CODE=200</code> chỉ thẳng vào dòng 49 của <code>src/server.js</code>.</p>

<h4>Lỗi 5 — Script chạy thử nuốt mã thoát (<code>scripts/kiem-nhanh.sh</code>)</h4>
<p><strong>Nhật ký mẫu:</strong> <em>Đoán gì</em>: dòng <code>kiem_api 2&gt;&amp;1 | tee smoke.log</code> đang trả mã thoát của <code>tee</code> (<code>0</code>) vì thiếu <code>pipefail</code>. <em>Gõ gì</em>: trỏ <code>scripts/kiem-nhanh.sh</code> vào cổng chết <code>21549</code> rồi in ngay <code>$?</code>:</p>

<pre><code class="language-bash">BASE_URL="http://127.0.0.1:21549" bash scripts/kiem-nhanh.sh
echo "MA_THOAT_SMOKE=$?"</code></pre>

<div class="out">FAIL: GET /health tra HTTP 000 (ky vong 200)
MA_THOAT_SMOKE=0</div>

<p>Đó chính là cái bẫy im lặng nguy hiểm nhất trong tự động hoá: màn hình in rành rành chữ <code>FAIL</code> nhưng <code>MA_THOAT_SMOKE=0</code> lại báo cho CI/CD rằng "mọi thứ đều ổn, cho lên production đi!" Sửa dòng 2 của <code>scripts/kiem-nhanh.sh</code> từ <code>set -u</code> thành <code>set -uo pipefail</code>, xem <code>git diff</code>, thử lại với cổng chết <code>21549</code>, rồi chạy <code>bash cham.sh</code> và <code>git diff --stat</code>:</p>

<pre><code class="language-bash"># Sua dong 2 trong scripts/kiem-nhanh.sh: set -u -&gt; set -uo pipefail
git diff scripts/kiem-nhanh.sh
BASE_URL="http://127.0.0.1:21549" bash scripts/kiem-nhanh.sh || echo "MA_THOAT_SAU_SUA=$?"
bash cham.sh
echo "MA_THOAT_CHAM_CUOI=$?"
git diff --stat
git status --short</code></pre>

<div class="out">diff --git a/scripts/kiem-nhanh.sh b/scripts/kiem-nhanh.sh
index 3cd74a5..d852d88 100755
--- a/scripts/kiem-nhanh.sh
+++ b/scripts/kiem-nhanh.sh
@@ -1,5 +1,5 @@
 #!/usr/bin/env bash
-set -u
+set -uo pipefail
 
 BASE_URL="&#36;{BASE_URL:-http://127.0.0.1:21540}"
 API_KEY="&#36;{ORDER_API_KEY:-}"
FAIL: GET /health tra HTTP 000 (ky vong 200)
MA_THOAT_SAU_SUA=1
[PASS] 1/5 Unit test: npm test xanh
[PASS] 2/5 Cong 21540: da trong, san sang khoi dong may chu
[PASS] 3/5 Bien moi truong: ORDER_API_KEY hop le va .env khong nam trong Git
[PASS] 4/5 Hop dong API: POST /orders tra HTTP 201 (va chan 401 khi thieu key)
[PASS] 5/5 Script kiem nhanh: tra ma khac 0 khi API hong va ma 0 khi API dung
---
Ket qua: 5/5 dat
Trang thai: TAT CA XANH — Hoan thanh Lab 19!
MA_THOAT_CHAM_CUOI=0
 scripts/kiem-nhanh.sh | 2 +-
 src/pricing.js        | 2 +-
 src/server.js         | 2 +-
 3 files changed, 3 insertions(+), 3 deletions(-)
 M scripts/kiem-nhanh.sh
 M src/pricing.js
 M src/server.js</div>

<p><strong>Góc bảo mật &amp; độ tin cậy:</strong> vì sao một script kiểm thử nuốt mã thoát lại là lỗ hổng chí mạng trong quy trình triển khai (CI/CD)? Nếu một bản dựng hỏng vô tình làm mất lớp kiểm tra xác thực hoặc quên gắn tuyến API quan trọng, script không có <code>set -o pipefail</code> vẫn trả mã <code>0</code> và mở cửa cho bản lỗi trôi thẳng lên production. Trên chính <strong>cuongthai.com</strong>, sự cố thật ngày <strong>02/07/2026</strong> xảy ra khi bản dựng cũ không gắn tuyến <code>/api/v1/gifs</code> gây lỗi 404 — kéo theo quyết định thêm smoke-test chặn 404 ngay sau deploy; còn ngày <strong>18/08/2026</strong>, dựng nhầm Dockerfile nền Alpine/musl cho engine Prisma bản glibc khiến build xanh, đẩy xanh, tráo xanh nhưng backend khởi động lại vô tận làm API chết 502 khoảng bảy phút — bài học nhớ đời rằng "build xanh chưa chắc ảnh chạy được" nếu thiếu cửa kiểm runtime trung thực về mã thoát.</p>

<h3>🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Chặn mã giảm giá biên</strong>: viết thêm test trong <code>test/pricing.test.js</code> cho <code>discountPercent = 100</code>, số âm và số lớn hơn <code>100</code>, rồi bổ sung kiểm tra trong <code>src/pricing.js</code> để tổng đơn không bao giờ âm tiền.</li>
  <li><strong>Tách 3 commit nguyên tử bằng <code>git add -p</code></strong>: chia 3 thay đổi mã nguồn thành 3 commit nhỏ nói đúng từng việc theo đúng nhịp của <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-3-vong-sua-thu">Bài 19.3</a>.</li>
  <li><strong>Bịt lỗ hổng xác thực trong smoke test</strong>: mở rộng <code>scripts/kiem-nhanh.sh</code> gửi thêm một request cố tình sai <code>X-Api-Key</code> và bắt buộc trả đúng HTTP <code>401</code> (nếu lỡ trả <code>200</code> hay <code>500</code> thì phải báo <code>FAIL</code> và thoát mã <code>1</code>).</li>
</ul>

<h3>🛠 Mốc dự án Chương 19</h3>
<p>Bây giờ hãy mang trọn bộ kỹ năng Chương 19 (từ 19.1 tới 19.7) áp thẳng vào dự án thật bạn đang làm — ví dụ đề tài đồ án nhóm <strong>LabFlow</strong> (đặt phòng lab, mượn thiết bị, thu dữ liệu IoT, trợ lý AI) hoặc dịch vụ Node.js/Spring Boot bạn chuẩn bị cho kỳ OJT:</p>
<ol>
  <li><strong>Mục "Chạy bằng terminal" trong <code>README.md</code></strong>: tự đi qua chu trình 5 phút đầu trên repo dự án của bạn chỉ bằng <code>ls -la</code>, <code>git log --oneline -10</code> và <code>rg</code>/<code>git grep</code>, rồi viết đủ lệnh chạy test, tạo <code>.env</code> từ <code>.env.example</code>, khởi động dịch vụ và kiểm tra cổng bận trên cả Mac lẫn Linux.</li>
  <li><strong>Script <code>scripts/smoke-test.sh</code> trung thực mã thoát</strong>: viết script bash có <code>set -uo pipefail</code>, dùng <code>curl -K -</code> (giấu token/API key khỏi <code>ps</code>) kết hợp <code>jq -e</code> để kiểm ít nhất 2 tuyến thật (1 tuyến công khai như <code>/health</code> và 1 tuyến có xác thực), ghi log qua <code>tee</code> mà không nuốt lỗi.</li>
  <li><strong>Kiểm cơ sở dữ liệu chế độ chỉ đọc (nếu dùng PostgreSQL)</strong>: thêm 1 lệnh <code>psql -X -v ON_ERROR_STOP=1</code> bật <code>SET default_transaction_read_only = on</code> (như <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-7-psql">Bài 19.7</a>) để đếm số bảng và bản ghi cốt lõi sau khi seed mà không lo ghi nhầm.</li>
  <li><strong>Diễn tập gửi 1 báo lỗi chuẩn</strong>: cố tình gây 1 lỗi nhỏ trên nhánh nháp, gom đúng lệnh đã gõ, phiên bản công cụ và 20 dòng quanh lỗi đầu tiên đã che mọi bí mật bằng <code>[REDACTED]</code> (<a href="/courses/linux-bash/learn?lessonSlug=lnx-19-5-ket-qua-dai">Bài 19.5</a>), rồi hoàn tác sạch bằng <code>git restore</code>.</li>
</ol>
<div class="callout ok"><p><strong>🎯 Đạt khi:</strong> dự án của bạn có tệp <code>scripts/smoke-test.sh</code> thoát <code>0</code> khi dịch vụ khoẻ và thoát khác <code>0</code> khi cố tình làm hỏng một route/mã trạng thái, <code>git status</code> không bao giờ theo dõi <code>.env</code>, và bạn chạy trơn từ đầu tới cuối chỉ bằng bàn phím trong terminal.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Tuần đầu đi thực tập ở FPT Software hoặc lần đầu SSH vào VPS staging không có giao diện đồ hoạ, hiếm khi bạn được viết dự án mới tinh từ trang giấy trắng. Hầu hết đầu việc bắt đầu từ một kho mã lạ, một test đang đỏ, một tiến trình dev cũ đang giữ cổng 3000 hay 8080, và câu hỏi của đồng đội: "Em xem giúp anh sao nhánh này build mãi không qua?" Thói quen ghi nhanh nhật ký "Đoán gì → Gõ gì → Thấy gì" giúp bạn gửi đúng bằng chứng nếu cần nhờ anh chị cấp trên hỗ trợ, thay vì câu nói mù mờ "em thử đủ kiểu rồi mà vẫn lỗi."</p>

<div class="note-ct"><p><strong>Bài học thật từ cuongthai.com:</strong> Cả 5 nhóm lỗi trong bài Lab này đều gắn với kỷ luật vận hành rút ra từ sự cố thật trên <code>cuongthai.com</code>. Sau sự cố ngày <strong>02/07/2026</strong> (bản build cũ không gắn tuyến <code>/api/v1/gifs</code> gây 404), cửa kiểm smoke-test sau deploy trở thành bắt buộc. Sau sự cố ngày <strong>18/08/2026</strong> (dựng nhầm Dockerfile nền Alpine/musl cho Prisma bản glibc gây 502 khoảng bảy phút dù build xanh), bước kiểm runtime trước khi tráo container trở thành bắt buộc. Và sau sự cố ngày <strong>10/10/2026</strong> (chạy test/dev cục bộ bằng khoá R2 và email thật để lại 98 tệp rác trên bucket production và hàng chục thư bị trả về), kỷ luật tách môi trường hộp cát và không bao giờ trộn hay commit bí mật thật được siết chặt tuyệt đối.</p></div>

<p>Chặng tiếp theo của Chương 19: <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-9-mot-ban-phim-nhieu-may">19.9 — Một bàn phím, nhiều máy</a>, rồi tới <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-10-quiz">19.10 — Kiểm tra Chương 19</a>.</p>

<h3>Giao cho AI agent thì bảo nó đi đúng vòng này</h3>
<p>Khi bạn giao một kho mã đang hỏng như <code>don-hang</code> cho một trợ lý AI dòng lệnh (như CuongMini CLI hay Claude Code), hãy yêu cầu nó đi đúng vòng này: chạy <code>bash cham.sh</code>, đọc dòng lỗi đầu tiên, đặt giả thuyết, tìm bằng <code>rg</code> hoặc <code>git grep</code>, kiểm tra cổng hay tệp <code>.env</code>, sửa gọn một chỗ, xem lại <code>git diff</code> rồi chạy lại <code>bash cham.sh</code>. Không phải lúc nào AI cũng tự làm vậy, và nó có thể sai. Vì bạn đã tự tay đi trọn vòng, bạn đọc được nó vừa làm gì và nhận ra nếu nó định đi đường tắt sửa bộ chấm <code>cham.sh</code>, lỡ đưa <code>.env</code> vào git, hay hiểu nhầm lỗi cổng bận thành lỗi mã nguồn.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Mức mới vào nghề / OJT:</strong> <em>"Ngày đầu nhận repo Node.js mới, em chạy <code>npm start</code> thì gặp lỗi thiếu biến môi trường và lỗi <code>EADDRINUSE</code>. Em xử lý từng bước trên terminal ra sao?"</em><br>
  <strong>Trả lời mẫu:</strong> Xem <code>ls -la</code> và <code>.env.example</code> để tạo <code>.env</code> cục bộ, đồng thời kiểm <code>git status</code> đảm bảo <code>.env</code> nằm trong <code>.gitignore</code>. Với <code>EADDRINUSE</code>, tìm PID đang giữ cổng bằng <code>lsof -nP -iTCP:&lt;cổng&gt; -sTCP:LISTEN</code> trên macOS hoặc <code>ss -ltnp 'sport = :&lt;cổng&gt;'</code> trên Linux, chạy <code>ps -p &lt;PID&gt; -o pid,ppid,user,command</code> để xác nhận đúng tiến trình an toàn mới gửi <code>kill &lt;PID&gt;</code> (<code>SIGTERM</code>), kiểm cổng trống rồi mới bật lại.<br>
  <strong>Câu hỏi đào sâu:</strong> <em>"Sao không gõ thẳng <code>kill -9</code> cho nhanh?"</em> (Vì <code>SIGKILL</code> giết ngang không cho tiến trình đóng socket, xả log hay nhả khoá; nếu nhìn nhầm PID thì không còn cơ hội dừng an toàn.)</li>
  <li><strong>Mức trung cấp (Junior–Middle):</strong> <em>"Bước CI của đội chạy <code>npm run smoke 2&gt;&amp;1 | tee smoke.log</code>. Log in đầy chữ <code>FAIL</code> nhưng GitHub Actions vẫn báo xanh. Tại sao và sửa thế nào?"</em><br>
  <strong>Trả lời mẫu:</strong> Nếu không bật <code>set -o pipefail</code>, bash chỉ lấy mã thoát của lệnh đứng cuối ống dẫn — ở đây là <code>tee</code> luôn trả <code>0</code> dù <code>npm run smoke</code> trả <code>1</code>. Cách sửa là bật <code>set -o pipefail</code> (hoặc kiểm mảng <code>&#36;{PIPESTATUS[0]}</code> trong bash; trên <code>zsh</code> tương tác là <code>$pipestatus[1]</code>). Riêng GitHub Actions, ghi rõ <code>shell: bash</code> ở bước đó cũng bật sẵn <code>pipefail</code>; để mặc định thì không có.<br>
  <strong>Câu hỏi đào sâu:</strong> <em>"Nếu đầu script đã có <code>set -e</code> mà quên <code>set -o pipefail</code> thì có bắt được không?"</em> (Không — <code>set -e</code> chỉ nhìn mã thoát cuối cùng của cả ống dẫn, mà mã đó vẫn là <code>0</code> từ <code>tee</code> nếu thiếu <code>pipefail</code>.)</li>
  <li><strong>Mức nâng cao (Senior / Vận hành):</strong> <em>"Tuyến <code>POST /orders</code> trả HTTP <code>200</code> kèm đúng JSON đơn hàng thay vì <code>201</code>. Người dùng cuối vẫn đặt được hàng — vì sao đội vận hành vẫn coi đó là lỗi cần chặn bằng smoke test?"</em><br>
  <strong>Trả lời mẫu:</strong> Nhiều client chặt chẽ, cổng API, cảnh báo giám sát và đối tác tích hợp kiểm đúng mã <code>201 Created</code> khi tạo tài nguyên; để hợp đồng API trôi lệch âm thầm sẽ làm vỡ tự động hoá phía sau và che giấu lỗi hồi quy. Smoke test kiểm đồng thời cả mã HTTP lẫn cấu trúc JSON giúp chặn sai lệch trước khi lưu lượng thật chạm vào.<br>
  <strong>Câu hỏi đào sâu:</strong> <em>"Làm sao viết script kiểm nhanh chạy được y hệt trên máy Mac của lập trình viên và runner Linux trên CI?"</em> (Dùng cú pháp tương thích bash 3.2, tránh cờ riêng của GNU như <code>grep -P</code> hay khác biệt <code>sed -i</code>, dùng công cụ đa nền tảng như <code>curl -w</code> + <code>jq -e</code> hoặc <code>node:net</code>, và kiểm thử trên cả hai hệ điều hành.)</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy lại đoạn lệnh Bước 0. Thư mục cũ cùng nhật ký của bạn được đổi tên thành <code>don-hang.cu-…</code>, còn bạn có bản mới tinh với cả 5 lỗi và tiến trình chiếm cổng.</li>
  <li>Cuộn qua khỏi mục Lời giải tham khảo (không nhìn đáp án). Tạo tệp <code>nhat-ky-go-loi.md</code> mới và ghi đủ <strong>Đoán gì → Gõ gì → Thấy gì</strong> cho từng lỗi trước khi sửa.</li>
  <li>Tự tay sửa từng lỗi một hoàn toàn trên terminal, sau mỗi lỗi chạy <code>bash cham.sh</code> và soi <code>git diff</code> để thấy điểm tăng dần từ <code>0/5</code> lên <code>5/5</code>.</li>
  <li>Kiểm lại lần cuối rằng <code>git diff --stat</code> chỉ sửa đúng 3 tệp <code>src/pricing.js</code>, <code>src/server.js</code>, <code>scripts/kiem-nhanh.sh</code> và <code>git ls-files .env</code> không in gì.</li>
</ol>
<p><strong>Đạt khi:</strong> <code>bash cham.sh</code> in <code>Ket qua: 5/5 dat</code> và <code>Trang thai: TAT CA XANH — Hoan thanh Lab 19!</code> với mã thoát <code>0</code>, đồng thời tệp <code>nhat-ky-go-loi.md</code> ghi đủ 5 lỗi không cần mở lời giải.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">EADDRINUSE (Địa chỉ/cổng đã bị chiếm)</span><span class="v">Lỗi hệ điều hành trả về khi máy chủ định mở một cổng TCP đã có tiến trình khác lắng nghe.</span></div>
  <div class="kv"><span class="k">SIGTERM (Tín hiệu kết thúc lịch sự)</span><span class="v">Tín hiệu mặc định của lệnh <code>kill &lt;PID&gt;</code>, cho phép tiến trình dọn dẹp trước khi tắt.</span></div>
  <div class="kv"><span class="k">pipefail (Truyền lỗi qua ống dẫn)</span><span class="v">Tuỳ chọn bash (<code>set -o pipefail</code>) làm cả ống dẫn trả mã lỗi nếu bất kỳ lệnh nào bên trong thất bại.</span></div>
  <div class="kv"><span class="k">Smoke test (Kiểm khói nhanh)</span><span class="v">Bài kiểm tự động gọn nhẹ gọi vào các tuyến sống cốt lõi để xác nhận dịch vụ bật lên và giữ đúng hợp đồng.</span></div>
  <div class="kv"><span class="k">HTTP 201 Created (Đã tạo mới)</span><span class="v">Mã trạng thái chuẩn xác nhận yêu cầu <code>POST</code> đã tạo thành công một tài nguyên mới.</span></div>
  <div class="kv"><span class="k">Unified diff (Bản so gộp)</span><span class="v">Định dạng hiển thị thay đổi từng dòng của <code>git diff</code> với dấu <code>-</code> (xoá) và <code>+</code> (thêm) kèm vài dòng ngữ cảnh.</span></div>
  <div class="kv"><span class="k">Debugging log (Nhật ký gỡ lỗi)</span><span class="v">Ghi chép ngắn theo cấu trúc "đoán gì, gõ gì, thấy gì" giúp gỡ lỗi có phương pháp và dễ bàn giao.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Dự án hỏng ngoài thực tế hiếm khi chỉ sai ở một dòng mã nguồn — lỗi có thể nằm ở logic, tiến trình chiếm cổng, tệp <code>.env</code> ẩn, hợp đồng HTTP hoặc script tự động hoá.</li>
  <li>Luôn lấy mốc ban đầu trước (<code>ls -la</code>, <code>git log</code>, <code>bash cham.sh</code>) và ghi rõ "Đoán gì → Gõ gì → Thấy gì" trước khi đụng tay sửa.</li>
  <li>Sửa đúng một lỗi mỗi lượt, soi <code>git diff</code> và chạy lại bộ chấm để biết chính xác thay đổi nào làm bài kiểm chuyển xanh.</li>
  <li>Không bao giờ tắt tiến trình chiếm cổng một cách mù quáng (soi bằng <code>lsof</code>/<code>ss</code> và <code>ps</code> rồi gửi <code>SIGTERM</code>) và tuyệt đối không đưa <code>.env</code> vào Git.</li>
  <li>Luôn bật <code>set -o pipefail</code> khi đưa đầu ra script kiểm thử qua <code>| tee</code>, nếu không script sẽ nuốt mã lỗi và đánh lừa CI/CD bằng mã thoát <code>0</code>.</li>
  <li>Viết script tương thích bash 3.2 và tránh cờ lệ thuộc riêng BSD/GNU giúp công cụ chạy nhất quán từ máy Mac cá nhân lên máy chủ Linux.</li>
</ul>

<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js Test Runner (node:test)</span><span class="lc-sub">Tham khảo cách chạy unit test, lọc đúng một bài test và đọc lỗi assert ngay bằng Node.js thuần.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/docs/git-diff" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Git — git-diff</span><span class="lc-sub">Hướng dẫn đọc bản so từng dòng, thống kê --stat và kiểm soát chính xác mọi thay đổi từ terminal.</span></span>
</a>
<a class="link-card" href="https://www.gnu.org/software/bash/manual/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức GNU Bash Manual</span><span class="lc-sub">Nguồn chuẩn cho set -u, set -o pipefail, PIPESTATUS, trap và kỹ thuật viết script không nuốt mã thoát.</span></span>
</a>
</div>
`,
};
